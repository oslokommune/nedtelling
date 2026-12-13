/**
 * Variant «Regn» (id `build`): the digits are built of the Oslo shapes, one
 * shape to a module (or to a square of them, in the faces with big shapes),
 * and the shapes come like rain. When a digit changes,
 * the pieces that no longer fit fall out and new ones fall into place from
 * above, from the ground up. Pieces that
 * fit both digits stay where they are, and an angle that only needs to
 * face another way turns. In a face of plain type the whole digit is one
 * piece.
 *
 * This is also the reference for how a variant is written: see README.md
 * in this folder.
 */

import { faceSpec, cellKey } from '../faces.js'
import { toneColour } from '../palette.js'
import { makeTile, makeText, dressTile, pulseTile, pick, SHAPES } from '../shapes.js'

const FALL_MS = 380
const DROP_MS = 420
const ROW_DELAY_MS = 45
const TURN_MS = 360
/** The longest the rows of a tall digit may spread their start over, so the change still ends in time. */
const SPREAD_MS = 200

const css = `
.t, .gt { z-index: 1; }
.leaving { z-index: 2; }
.t.rain { z-index: 0; }
/* An angle that only needs to face another way turns to it; not for those who want less motion. (:where, so the colon's own transition in shapes.js is not outweighed) */
:where(.turning) .t > i { transition: rotate ${TURN_MS}ms cubic-bezier(0.45, 0, 0.2, 1); }
`

function create({ root, theme, calm, face }) {
  /** One per slot id: where it is, what it shows, and its pieces by module. */
  let places = new Map()
  let grid = null
  let finale = []
  /** Ticks so far, for the colon's pulse. */
  let beat = 0

  root.classList.toggle('turning', !calm)
  const charOf = (slot) => (slot.kind === 'sep' ? ':' : slot.value)
  const rowDelay = Math.min(ROW_DELAY_MS, SPREAD_MS / face.h)
  const turned = (quarters) => `calc(var(--turn, 0) * 90deg + ${quarters * 90}deg)`

  /** Lowers a new piece into its module, from above the counter. */
  function drop(piece, delay) {
    const from = -(piece.y + face.h)
    piece.shape.animate(
      [
        { translate: `0 calc(${from} * var(--m))`, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
        { translate: '0 0', offset: 0.72, easing: 'ease-out' },
        { translate: '0 calc(-0.12 * var(--m))', offset: 0.86, easing: 'ease-in' },
        { translate: '0 0' },
      ],
      { duration: DROP_MS, delay, fill: 'backwards' },
    )
  }

  /** Lets a piece fall out of the counter, then takes it away. */
  function fall(piece, delay) {
    piece.el.classList.add('leaving')
    const to = grid.rows - piece.y
    // A shape tumbles a quarter on its way down; a digit in type falls straight
    const animation = piece.shape.animate(
      [{ translate: '0 0', rotate: turned(0) }, { translate: `0 calc(${to} * var(--m))`, rotate: turned(piece.look ? 1 : 0) }],
      { duration: FALL_MS, delay, easing: 'cubic-bezier(0.55, 0, 1, 0.6)', fill: 'forwards' },
    )
    animation.finished.then(() => piece.el.remove(), () => piece.el.remove())
  }

  /** In a face of plain type a character is one piece, which is swapped whole. */
  function showText(place, char, { animate, delay }) {
    const old = place.pieces.get('text')
    if (old) {
      place.pieces.delete('text')
      animate ? fall(old, delay) : old.el.remove()
    }
    // The colon's place is narrower than a digit's; its character is centred on it
    const x = char === ':' ? place.x - (face.w - place.w) / 2 : place.x
    const fresh = makeText(face, x, place.y, String(char), toneColour(theme, char === ':' ? 'colon' : 'ink'))
    root.append(fresh.el)
    place.pieces.set('text', fresh)
    if (animate) drop(fresh, delay + 80)
  }

  /** Makes a place show a character: all at once, or piece by piece. */
  function show(place, char, { animate, delay = 0 }) {
    place.char = char
    if (face.text) return showText(place, char, { animate, delay })
    const wanted = new Map(face.glyph(char).map((cell) => [cell.x + ',' + cell.y, cell]))
    const keys = new Set([...place.pieces.keys(), ...wanted.keys()])
    for (const key of keys) {
      const piece = place.pieces.get(key)
      const cell = wanted.get(key)
      const row = Number(key.split(',')[1])
      // Built from the ground up: the bottom row moves first
      const wait = delay + (place.h - 1 - row) * rowDelay
      if (piece && cell && piece.key === cellKey(cell)) continue
      if (piece && cell && piece.key === cellKey({ ...cell, turn: piece.look.turn })) {
        // The same piece facing another way: it turns, the shortest way round
        const now = ((piece.look.turn % 4) + 4) % 4
        const shortest = [cell.turn - now, cell.turn - now + 4, cell.turn - now - 4].sort((a, b) => Math.abs(a) - Math.abs(b))[0]
        dressTile(piece, { turn: piece.look.turn + shortest })
        piece.key = cellKey(cell)
        continue
      }
      if (piece) {
        place.pieces.delete(key)
        animate ? fall(piece, wait) : piece.el.remove()
      }
      if (cell) {
        const fresh = makeTile(place.x + cell.x, place.y + cell.y, { shape: cell.shape, turn: cell.turn, scale: cell.scale, size: cell.size, colour: toneColour(theme, cell.tone) })
        fresh.key = cellKey(cell)
        root.append(fresh.el)
        place.pieces.set(key, fresh)
        if (animate) drop(fresh, wait + 80)
      }
    }
  }

  return {
    render(newGrid, slots, { entrance }) {
      for (const animation of finale) animation.cancel()
      finale = []
      root.replaceChildren()
      grid = newGrid
      places = new Map()
      grid.cells.forEach((cell, i) => {
        const place = { x: cell.x, y: cell.y, w: cell.w, h: cell.h, pieces: new Map(), char: null }
        places.set(cell.slot.id, place)
        show(place, charOf(cell.slot), { animate: entrance, delay: i * 60 })
      })
    },

    update(slots) {
      beat++
      for (const slot of slots) {
        const place = places.get(slot.id)
        if (!place) continue
        if (slot.kind === 'sep') {
          // The colon's dots go calmly between square and circle, one way on each tick
          if (!calm) for (const piece of place.pieces.values()) if (piece.look) pulseTile(piece, beat)
        } else if (place.char !== charOf(slot)) show(place, charOf(slot), { animate: !calm })
      }
    },

    /**
     * The end: the whole building jumps, column by column, three times
     * over, while shapes in the accent colours rain past behind it.
     */
    done() {
      if (calm) return
      for (let i = 0; i < grid.cols * 2; i++) {
        const tile = makeTile(Math.floor(Math.random() * grid.cols), -1, { shape: pick(SHAPES), turn: Math.floor(Math.random() * 4), colour: pick(theme.accents) })
        tile.el.classList.add('rain')
        root.append(tile.el)
        const animation = tile.shape.animate(
          [{ translate: '0 0', rotate: turned(0) }, { translate: `0 calc(${grid.rows + 1} * var(--m))`, rotate: turned(2) }],
          { duration: 900 + Math.random() * 700, delay: Math.random() * 1400, easing: 'cubic-bezier(0.4, 0, 0.9, 0.7)', fill: 'both' },
        )
        animation.finished.then(() => tile.el.remove(), () => tile.el.remove())
        finale.push(animation)
      }
      for (const place of places.values()) {
        for (const piece of place.pieces.values()) {
          // A digit in type jumps without turning over
          const spin = piece.look ? 2 : 0
          finale.push(piece.shape.animate(
            [
              { translate: '0 0', rotate: turned(0), easing: 'ease-out' },
              { translate: '0 calc(-1 * var(--m))', rotate: turned(spin), easing: 'ease-in' },
              { translate: '0 0', rotate: turned(spin * 2) },
            ],
            { duration: 560, delay: (piece.x - grid.block.x) * 12, iterations: 3 },
          ))
        }
      }
    },

    destroy() {
      for (const animation of finale) animation.cancel()
      root.replaceChildren()
    },
  }
}

export default {
  id: 'build',
  title: 'Regn',
  // The face it draws when none is asked for, and that it can draw plain type
  face: 'steps',
  text: true,
  spec: (face) => faceSpec(face),
  css,
  create,
}
