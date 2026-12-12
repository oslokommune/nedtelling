/**
 * Variant «Flapp»: the departure board of a railway station. Every digit
 * stands on a card of two halves, and changes by a flap that turns about
 * the hinge between them: the old half falls away, the new one lands with a
 * small bounce. A jump flips through the digits on the way, as a real board
 * does, and the end sends the whole board running before it lands.
 *
 * A flap is turned (rotateX). Depth comes from two flat colours: the upper
 * half of a card and the lower. As on a real board the upper half of the
 * old digit falls and the lower half of the new one lands, and on its way
 * the flap goes little by little from the one colour to the other.
 *
 * A card is the digit with a module of card around it on every side, so
 * the digit stands in the very middle of its card. The hinge is in the
 * middle of the card: between two rows of modules when the digit has an
 * even number of rows, through the middle row when it has an odd number,
 * as on a real board.
 */

import { faceSpec } from '../faces.js'
import { makeTile, makeText, dressTile, pick, pulseTile } from '../shapes.js'
import { mix, toneColour } from '../palette.js'

/** A card in modules, for a face. */
const cardOf = (face) => ({ w: face.w + 2, h: face.h + 2 })

/** The tones of what lies behind a digit, not of the digit itself. */
const BACK = ['quiet', 'quieter']

/** One flip on a tick, and all the flips of a jump together. */
const TICK_MS = 440
const JUMP_MS = 640
/** The most digits a jump flips through; more than that, and some are skipped. */
const MAX_STEPS = 5
/** The share of a flip the old half uses to fall away; the new one lands in the rest. */
const LEAVE = 0.42
/** The flips the first card makes in the finale; each card after it makes four more. */
const WILD_FLIPS = 20
const WILD_MS = 100

const css = `
.card {
  position: absolute;
  left: calc(var(--cx) * var(--m));
  top: calc(var(--cy) * var(--m));
  width: calc(var(--cw) * var(--m));
  height: calc(var(--ch) * var(--m));
  perspective: calc(40 * var(--m));
}
/*
 * The fold is in the middle of the card, on a whole pixel. With a digit
 * of an odd number of modules it runs through the middle row, as on a real
 * board, and the digit stands in the very middle of its card. Each half is
 * clipped and shows its part of the digit; what it holds (.hf) is laid out
 * from the top of the card in both halves, so the parts meet at the fold.
 */
.card { --fold: calc(var(--ch) * var(--m) / 2); }
@supports (height: round(down, 1px, 1px)) { .card { --fold: round(down, calc(var(--ch) * var(--m) / 2), 1px); } }
.half { position: absolute; left: 0; width: 100%; overflow: hidden; }
.half.top { top: 0; height: var(--fold); background: var(--card-top); transform-origin: 50% 100%; }
.half.bottom { top: var(--fold); height: calc(100% - var(--fold)); background: var(--card-bottom); transform-origin: 50% 0; }
.hf { position: absolute; left: 0; top: 0; width: 100%; height: 0; }
.half.bottom > .hf { top: calc(-1 * var(--fold)); }
/* A flap in motion is a half of the card like the others, in the same colour: the upper one falling, the lower one landing */
.half.flap { z-index: 1; visibility: hidden; will-change: transform; }
.half.flap.on { visibility: visible; }
.t[hidden] { display: none; }
`

const luminance = (hex) => [1, 3, 5].reduce((sum, i, n) => sum + parseInt(hex.slice(i, i + 2), 16) * [0.2126, 0.7152, 0.0722][n], 0) / 255
/** The angle at which a flap stands straight out from the board, edge on. */
const out = (half) => (half.which === 'top' ? -90 : 90)

function create({ root, theme, calm, face }) {
  const box = cardOf(face)
  const halfH = box.h / 2
  root.style.setProperty('--cw', box.w)
  root.style.setProperty('--ch', box.h)
  /** One per digit slot, by slot id. */
  let cards = new Map()
  /** The colons' dots, and how many ticks they have pulsed. */
  let dots = []
  let beat = 0
  let extras = []

  // Light falls from above: the upper half is the lighter of the two (theme.card in palette.js)
  // On some themes the cards are dark and the digits on them light
  // (theme.onCard): there the digits have other colours on a card than on the background
  const onCard = { ...theme, back: theme.bg, ...theme.onCard }
  const [upper, lower] = theme.card
  for (let n = 0; n < 7; n++) root.style.setProperty(`--r${n}`, toneColour(onCard, 'r' + n))
  root.style.setProperty('--card-top', upper)
  root.style.setProperty('--card-bottom', lower)
  // A flap on its way has the colour of the half it leaves, and little by
  // little that of the half it comes to; standing straight out it is midway
  const midway = mix(upper, lower, 50)
  const colourOf = (half) => (half.which === 'top' ? upper : lower)
  // The colours the finale flips through, in place of the main one
  const wildInks = onCard.inks.filter((colour) => colour !== toneColour(onCard, 'colon'))

  /**
   * Half a card, with a tile for every module of the digit that lies in
   * it. The digit's first row is the card's second; the lower half starts
   * at the hinge.
   */
  function makeHalf(which, flap) {
    const el = document.createElement('div')
    el.className = `half ${which}${flap ? ' flap' : ''}`
    // What the half holds is placed as on the whole card, one module in from its edges
    const inner = document.createElement('div')
    inner.className = 'hf'
    el.append(inner)
    const half = { el, which, tiles: [], text: null, char: ' ', ink: null }
    if (face.text) {
      half.text = makeText(face, 1, 1, '', onCard.ink)
      inner.append(half.text.el)
      return half
    }
    for (let y = 0; y < face.h; y++) {
      // Only the rows that show in this half; a row the fold runs through is in both
      if (which === 'top' ? y + 1 >= halfH : y + 2 <= halfH) continue
      for (let x = 0; x < face.w; x++) {
        const tile = makeTile(x + 1, y + 1, { shape: 'square', colour: onCard.ink })
        tile.el.hidden = true
        tile.at = x + ',' + y
        inner.append(tile.el)
        half.tiles.push(tile)
      }
    }
    return half
  }

  /** Makes a half show its part of a character. `ink` is the main colour; the face's other colours stay. */
  function setHalf(half, char, ink) {
    if (half.char === char && half.ink === ink) return
    half.char = char
    half.ink = ink
    if (half.text) {
      half.text.shape.textContent = char
      half.text.shape.style.setProperty('--c', ink)
      return
    }
    const glyph = new Map(face.glyph(char).map((cell) => [cell.x + ',' + cell.y, cell]))
    // What a face draws behind a digit (an unlit segment, a small dot) is on
    // a card the background seen through it (or what the theme gives for a
    // dark card), the same on both halves: the theme's own quiet colour may
    // be the very colour of a half
    for (const tile of half.tiles) {
      const cell = glyph.get(tile.at)
      tile.el.hidden = !cell
      if (cell) dressTile(tile, { shape: cell.shape, turn: cell.turn, scale: cell.scale, colour: cell.tone === 'ink' ? ink : BACK.includes(cell.tone) ? onCard.back : toneColour(onCard, cell.tone) })
    }
  }

  function makeCard(cell) {
    const el = document.createElement('div')
    el.className = 'card'
    el.style.setProperty('--cx', cell.x)
    el.style.setProperty('--cy', cell.y)
    const card = {
      el, top: makeHalf('top'), bottom: makeHalf('bottom'), flapTop: makeHalf('top', true), flapBottom: makeHalf('bottom', true),
      char: ' ', ink: onCard.ink, target: cell.slot.value, run: 0, animations: [], timer: null,
    }
    el.append(card.top.el, card.bottom.el, card.flapTop.el, card.flapBottom.el)
    root.append(el)
    return card
  }

  /** Stops a card where it is: both halves show what it has come to, and no flap is out. */
  function settle(card) {
    for (const animation of card.animations) animation.cancel()
    card.animations = []
    setHalf(card.top, card.char, card.ink)
    setHalf(card.bottom, card.char, card.ink)
    card.flapTop.el.classList.remove('on')
    card.flapBottom.el.classList.remove('on')
  }

  /**
   * One flip. Counting down, the upper half falls towards us and the new
   * lower half lands; counting up, the lower half is lifted and the new
   * upper half lands.
   */
  function flipOnce(card, char, ink, ms, bounce) {
    // A flap always falls, whichever way the counter counts: the upper half
    // of the old digit comes down, and lands as the lower half of the new one
    const [leaving, landing, behind, covered] = [card.flapTop, card.flapBottom, card.top, card.bottom]
    setHalf(leaving, card.char, card.ink)
    setHalf(landing, char, ink)
    setHalf(behind, char, ink)
    card.char = char
    card.ink = ink
    leaving.el.classList.add('on')
    landing.el.classList.add('on')
    const turned = (degrees) => `rotateX(${degrees}deg)`
    const fall = leaving.el.animate(
      [{ transform: turned(0), backgroundColor: colourOf(leaving) }, { transform: turned(out(leaving)), backgroundColor: midway }],
      { duration: ms * LEAVE, easing: 'cubic-bezier(0.5, 0, 1, 0.7)', fill: 'forwards' },
    )
    const land = landing.el.animate(
      bounce
        ? [
            { transform: turned(out(landing)), backgroundColor: midway, easing: 'cubic-bezier(0.2, 0.6, 0.6, 1)' },
            { transform: turned(0), backgroundColor: colourOf(landing), offset: 0.62, easing: 'ease-out' },
            { transform: turned(out(landing) * 0.12), offset: 0.8, easing: 'ease-in' },
            { transform: turned(0), backgroundColor: colourOf(landing) },
          ]
        : [{ transform: turned(out(landing)), backgroundColor: midway }, { transform: turned(0), backgroundColor: colourOf(landing) }],
      { duration: ms * (1 - LEAVE), delay: ms * LEAVE, fill: 'both' },
    )
    card.animations = [fall, land]
    return land.finished.then(() => {
      setHalf(covered, char, ink)
      settle(card)
    })
  }

  /** Flips a card through some steps, `{ char, ink }`, one after another, in `ms` all together. */
  function run(card, steps, ms) {
    clearTimeout(card.timer)
    const mine = ++card.run
    settle(card)
    const each = ms / steps.length
    let i = 0
    const next = () => {
      if (mine !== card.run || i >= steps.length) return
      const step = steps[i++]
      // A flip that is cut short settles in settle(), from whoever cut it
      flipOnce(card, step.char, step.ink, each, i === steps.length).then(next, () => {})
    }
    next()
  }

  /** The digits a board passes from one digit to another, the last one included. */
  function between(from, to, direction) {
    if (typeof from !== 'number') return [to]
    const all = []
    for (let d = from; d !== to;) all.push((d = (d + direction + 10) % 10))
    if (all.length <= MAX_STEPS) return all
    return Array.from({ length: MAX_STEPS }, (_, i) => all[Math.round(((i + 1) * all.length) / MAX_STEPS) - 1])
  }

  function stop() {
    for (const card of cards.values()) {
      clearTimeout(card.timer)
      card.run++
      for (const animation of card.animations) animation.cancel()
    }
    for (const animation of extras) animation.cancel()
    extras = []
  }

  return {
    render(grid, slots, { entrance }) {
      stop()
      root.replaceChildren()
      cards = new Map()
      dots = []
      grid.cells.forEach((cell, i) => {
        if (cell.slot.kind === 'sep') {
          // The colon stands free between the cards, level with their digits
          const made = face.text
            ? [makeText(face, cell.x - (face.w - cell.w) / 2, cell.y + 1, ':', toneColour(onCard, 'colon'))]
            : face.glyph(':').map((dot) => makeTile(cell.x + dot.x, cell.y + 1 + dot.y, { shape: dot.shape, scale: dot.scale, colour: toneColour(onCard, dot.tone) }))
          for (const dot of made) {
            root.append(dot.el)
            dots.push(dot)
            if (entrance) extras.push(dot.shape.animate([{ scale: 0 }, { scale: 'var(--s, 1)' }], { duration: 300, delay: i * 70, easing: 'ease-out', fill: 'backwards' }))
          }
          return
        }
        const card = makeCard(cell)
        cards.set(cell.slot.id, card)
        if (!entrance) {
          card.char = card.target
          return settle(card)
        }
        // The board wakes up: every card flips past a couple of digits to its own
        card.timer = setTimeout(() => {
          const steps = [pick([2, 5, 8]), pick([3, 6, 9]), card.target].map((char) => ({ char, ink: onCard.ink }))
          run(card, steps, 150 * steps.length)
        }, 120 + i * 70)
      })
    },

    update(slots, { direction, jump }) {
      let changed = false
      for (const slot of slots) {
        const card = cards.get(slot.id)
        if (!card || card.target === slot.value) continue
        changed = true
        card.target = slot.value
        if (calm) {
          card.char = slot.value
          card.ink = onCard.ink
          settle(card)
          continue
        }
        clearTimeout(card.timer)
        card.run++
        settle(card)
        const digits = jump ? between(card.char, slot.value, direction) : card.char === slot.value ? [] : [slot.value]
        if (digits.length) run(card, digits.map((char) => ({ char, ink: onCard.ink })), digits.length > 1 ? JUMP_MS : TICK_MS)
      }
      // The colon's dots go calmly between square and circle, one way on each tick
      if (changed && !calm) {
        beat++
        for (const dot of dots) if (dot.look) pulseTile(dot, beat)
      }
    },

    /** The end: the board runs wild in all its colours, and the cards land one by one from the left. */
    done() {
      if (calm) return
      let i = 0
      for (const card of cards.values()) {
        const wild = Array.from({ length: WILD_FLIPS + i * 4 }, (_, n) => ({ char: (card.target + 1 + n * 3 + i) % 10, ink: pick(wildInks) }))
        const steps = [...wild.filter((step, n) => step.char !== wild[n - 1]?.char), { char: card.target, ink: onCard.ink }]
        run(card, steps, WILD_MS * steps.length)
        i++
      }
    },

    destroy() {
      stop()
      root.replaceChildren()
    },
  }
}

export default {
  id: 'flap',
  title: 'Flapp',
  // The face it draws when none is asked for, and that it can draw plain type
  face: 'steps',
  text: true,
  // Cards stand one module apart, across and down
  spec: (face) => ({ ...faceSpec(face), digitW: cardOf(face).w, digitH: cardOf(face).h, gap: 1, sepGap: 1, gapW: 1 }),
  css,
  create,
}
