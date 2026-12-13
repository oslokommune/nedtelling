/**
 * Variant «Rulleteller»: a mechanical counter. Every digit is a wheel with
 * the digits 0 to 9 on it, and a new value rolls the wheel round to it:
 * downwards when the value falls, upwards when it rises, and on past 9 to 0
 * without winding back. A long jump rolls past several digits, faster the
 * further it has to go.
 *
 * The wheels show in the whole height of the counter: the digits above and
 * below the row are there in a quiet shade, and only the row itself is in
 * ink. A wheel is drawn twice for that, in the same place and moving
 * together: once quiet, in full height, and once in ink, seen only through
 * a window the size of a digit. The window's edges lie on module
 * boundaries, so a shape changes colour as it rolls through, and is never
 * cut at rest.
 *
 * A digit on a wheel is one SVG with a path for each colour the face uses
 * (or the character itself, in a face of plain type), so a wheel is a
 * handful of elements and a roll moves two of them.
 */

import { faceSpec, BEHIND } from '../faces.js'
import { toneColour } from '../palette.js'
import { TYPE_WEIGHT, TONING_STOPS } from '../shapes.js'

const SVG = 'http://www.w3.org/2000/svg'
/** Glyphs beyond the ones in sight, each way: a whole turn of the wheel. */
const TURN = 10
const STEP_MS = 440
const JUMP_MS = 700
/** One step ends with a little overshoot, like a wheel falling into its notch. */
const STEP_EASING = 'cubic-bezier(0.3, 1.35, 0.6, 1)'
const JUMP_EASING = 'cubic-bezier(0.2, 0.8, 0.2, 1)'
const SPIN_MS = 320
const LAND_MS = 900
/** Starts at the speed of the spin (LAND_MS / SPIN_MS), so the wheel slows without a jerk. */
const LAND_EASING = 'cubic-bezier(0.25, 0.7, 0.3, 1.04)'

const css = `
.rl-band { position: absolute; left: 0; top: 0; will-change: translate; }
.rl-window { position: absolute; overflow: hidden; }
.rl-glyph { position: absolute; left: 0; display: block; height: calc(var(--rl-h) * var(--m)); overflow: visible; }
.rl-glyph text { font: ${TYPE_WEIGHT} 1px "Oslo Sans", system-ui, sans-serif; text-anchor: middle; }
.rl-quiet .rl-part { fill: var(--quiet); }
.rl-back { display: none; }
/* The finale gives a whole wheel one colour, over the colours of its parts */
.rl-wild .rl-part:not(.rl-back) { fill: var(--rl-wild) !important; }
`

const mod = (n, m) => ((n % m) + m) % m

/** The outline of an angle that lacks its top right quarter, turned by quarters about its centre, `size` modules across. */
function anglePoints(turn, size = 1) {
  let points = [[0, 0], [0.5, 0], [0.5, 0.5], [1, 0.5], [1, 1], [0, 1]]
  for (let i = 0; i < turn; i++) points = points.map(([x, y]) => [1 - y, x])
  return points.map(([x, y]) => [x * size, y * size])
}

/** The tones a face draws in, over all its characters: one path for each in every glyph. */
const toneCache = new Map()
function tonesOf(face) {
  if (!toneCache.has(face.id)) toneCache.set(face.id, [...new Set([...'0123456789:'].flatMap((char) => face.glyph(char).map((cell) => cell.tone)))])
  return toneCache.get(face.id)
}

/** A glyph as path data, one module to a unit: the path of each tone, by tone. */
const pathCache = new Map()
function pathsOf(face, char) {
  const id = face.id + ' ' + char
  if (pathCache.has(id)) return pathCache.get(id)
  const paths = {}
  for (const cell of face.glyph(char)) {
    // A shape smaller than its module keeps to the middle of it; a big one covers `size` modules from its top left
    const r = (cell.scale * cell.size) / 2
    const cx = cell.x + cell.size / 2, cy = cell.y + cell.size / 2
    let d
    if (cell.shape === 'circle') d = `M${cx} ${cy - r}a${r} ${r} 0 1 0 0 ${2 * r}a${r} ${r} 0 1 0 0 ${-2 * r}z`
    else if (cell.shape === 'square') d = `M${cx - r} ${cy - r}h${2 * r}v${2 * r}h${-2 * r}z`
    else d = 'M' + anglePoints(cell.turn, cell.size).map(([x, y]) => `${cell.x + x} ${cell.y + y}`).join('L') + 'z'
    paths[cell.tone] = (paths[cell.tone] || '') + d
  }
  pathCache.set(id, paths)
  return paths
}

function create({ root, theme, calm, face }) {
  const tones = face.text ? ['ink'] : tonesOf(face)
  /** One per slot id. */
  let wheels = new Map()
  let grid = null
  /** Modules from one digit on a wheel to the next; render() works it out from the face. */
  let pitch = 0

  /** A strip of glyphs, one for every step from `first` to `last`; step 0 is the one in the row. */
  function makeBand(first, last, cell, className) {
    const el = document.createElement('div')
    el.className = 'rl-band ' + className
    const inked = className === 'rl-ink'
    const glyphs = []
    for (let step = first; step <= last; step++) {
      const svg = document.createElementNS(SVG, 'svg')
      svg.setAttribute('class', 'rl-glyph')
      svg.setAttribute('viewBox', `0 0 ${cell.w} ${cell.h}`)
      svg.style.top = `calc(${step * pitch} * var(--m))`
      svg.style.width = `calc(${cell.w} * var(--m))`
      // One part for each tone; in plain type the one part is the character
      const parts = tones.map((tone) => {
        const part = document.createElementNS(SVG, face.text ? 'text' : 'path')
        // What lies behind a digit (an unlit segment) is left out on a wheel: the other numbers are backdrop enough
        part.setAttribute('class', tone === BEHIND ? 'rl-part rl-back' : 'rl-part')
        // The quiet wheel is all one shade (see the styles); the one in ink has the face's colours
        if (inked) part.style.fill = toneColour(theme, tone)
        if (face.text) {
          // In the middle of the box, on the baseline that centres a digit (see makeText in shapes.js)
          part.setAttribute('x', cell.w / 2)
          part.setAttribute('y', (face.h + 0.75 * face.fontSize) / 2)
          part.style.fontSize = face.fontSize + 'px'
        }
        return part
      })
      svg.append(...parts)
      el.append(svg)
      glyphs.push({ step, parts, char: null })
    }
    return { el, glyphs, inked }
  }

  /** Writes the digits on a wheel, so the one it stands at is in the row. */
  function dress(wheel) {
    for (const band of wheel.bands) {
      for (const glyph of band.glyphs) {
        const char = wheel.colon ? ':' : mod(wheel.at + glyph.step, 10)
        if (glyph.char === char) continue
        glyph.char = char
        if (face.text) {
          glyph.parts[0].textContent = char
          // Plain type in the rainbow's colours, or toned, is striped (the stripes are made in render())
          if (band.inked) glyph.parts[0].style.fill = wheel.colon ? toneColour(theme, 'colon') : face.rainbow || face.toning ? 'url(#rl-stripes)' : toneColour(theme, 'ink')
          continue
        }
        const paths = pathsOf(face, char)
        glyph.parts.forEach((part, i) => part.setAttribute('d', paths[tones[i]] || ''))
      }
    }
  }

  /** How far a rolling wheel is from where it will stop, in modules (read from the screen, which has it in pixels). */
  function offsetOf(wheel) {
    if (!wheel.rolling.length || wheel.rolling[0].playState !== 'running') return 0
    const [, y] = getComputedStyle(wheel.bands[0].el).translate.split(' ')
    return (parseFloat(y) || 0) / grid.m
  }

  function stop(wheel) {
    for (const animation of wheel.rolling) animation.cancel()
    wheel.rolling = []
    // Back to its own colours, should the finale be what was stopped
    wheel.window.classList.remove('rl-wild')
  }

  /** Rolls a wheel to rest from `from` modules away (above the row when negative). */
  function roll(wheel, from, timing) {
    stop(wheel)
    const frames = [{ translate: `0 calc(${from} * var(--m))` }, { translate: '0 0' }]
    wheel.rolling = wheel.bands.map((band) => band.el.animate(frames, { fill: 'backwards', ...timing }))
    return wheel.rolling
  }

  /** Turns a wheel to a digit: `direction` 1 rolls it upwards, towards higher digits. */
  function turnTo(wheel, value, direction) {
    const steps = direction > 0 ? mod(value - wheel.at, 10) : -mod(wheel.at - value, 10)
    if (!steps) return
    if (calm) {
      wheel.at = value
      return dress(wheel)
    }
    // Still rolling from the last value: carry on from where the wheel is
    const behind = offsetOf(wheel)
    stop(wheel)
    wheel.at = value
    dress(wheel)
    const limit = TURN * pitch
    const from = Math.max(-limit, Math.min(limit, behind + steps * pitch))
    const single = Math.abs(steps) === 1 && !behind
    roll(wheel, from, {
      duration: single ? STEP_MS : Math.min(JUMP_MS, STEP_MS + Math.abs(from / pitch) * 40),
      easing: single ? STEP_EASING : JUMP_EASING,
    })
  }

  return {
    render(newGrid, slots, { entrance }) {
      for (const wheel of wheels.values()) stop(wheel)
      root.replaceChildren()
      grid = newGrid
      wheels = new Map()

      // With labels, the digits on a wheel stand further apart, and the label sits between them
      const height = grid.spec.digitH
      // Air between the numbers on a wheel: enough that the row is one row, not the middle of a wall
      pitch = height + (grid.labels.length ? grid.spec.labelH : 0) + Math.max(2, Math.round(face.h * 0.3))
      root.style.setProperty('--rl-h', height)

      const quiet = document.createDocumentFragment()
      const ink = document.createDocumentFragment()
      grid.cells.forEach((cell, i) => {
        const wheel = { colon: cell.slot.kind === 'sep', at: cell.slot.value || 0, bands: [], rolling: [], window: null }
        // The colon doesn't turn, so it needs no more glyphs than are seen
        const extra = wheel.colon ? 0 : TURN
        // One glyph more than fits, each way, so the wheel reaches the grid's edges
        const above = Math.ceil((cell.y + 1) / pitch)
        const below = Math.ceil((grid.rows - cell.y - height + 1) / pitch)
        const quietBand = makeBand(-above - extra, below + extra, cell, 'rl-quiet')
        quietBand.el.style.left = `calc(${cell.x} * var(--m))`
        quietBand.el.style.top = `calc(${cell.y} * var(--m))`
        quiet.append(quietBand.el)
        wheel.bands.push(quietBand)
        wheel.window = document.createElement('div')
        wheel.window.className = 'rl-window'
        wheel.window.style.cssText = `left:calc(${cell.x} * var(--m));top:calc(${cell.y} * var(--m));width:calc(${cell.w} * var(--m));height:calc(${cell.h} * var(--m))`
        const band = makeBand(-extra, extra, cell, 'rl-ink')
        wheel.window.append(band.el)
        ink.append(wheel.window)
        wheel.bands.push(band)
        dress(wheel)
        wheels.set(cell.slot.id, wheel)
        // The entrance: every wheel rolls one turn and stops, from the left
        if (entrance && !wheel.colon) roll(wheel, -TURN * pitch, { duration: 700 + i * 70, delay: i * 50, easing: JUMP_EASING })
      })
      // All the quiet wheels lie under all the windows
      root.append(quiet, ink)
      if (face.text && (face.rainbow || face.toning)) {
        // Stripes over the height of a digit (0.75 em), in the measures of a glyph (one module to a unit): the rainbow's seven, or the toning's four
        const top = (face.h - 0.75 * face.fontSize) / 2
        const bands = face.rainbow ? [0, 1, 2, 3, 4, 5, 6].map((n) => [`r${n}`, n / 7, (n + 1) / 7]) : TONING_STOPS.map(([n, from, to]) => [`t${n}`, from, to])
        const stops = bands.flatMap(([name, from, to]) => [from, to].map((at) => `<stop offset="${at}" style="stop-color: var(--${name})"/>`)).join('')
        root.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="rl-stripes" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${top}" y2="${top + 0.75 * face.fontSize}">${stops}</linearGradient></defs></svg>`)
      }
    },

    update(slots, { direction }) {
      for (const slot of slots) {
        const wheel = wheels.get(slot.id)
        if (wheel && !wheel.colon) turnTo(wheel, slot.value, direction)
      }
    },

    /** The end: all the wheels spin, each in a colour of its own, and stop one after the other. */
    done() {
      if (calm) return
      const turn = -TURN * pitch
      let order = 0
      for (const wheel of wheels.values()) {
        if (wheel.colon) continue
        const colour = theme.inks[(order + 1) % theme.inks.length]
        stop(wheel)
        wheel.window.style.setProperty('--rl-wild', colour)
        wheel.window.classList.add('rl-wild')
        const spin = wheel.bands.map((band) => band.el.animate([{ translate: `0 calc(${turn} * var(--m))` }, { translate: '0 0' }], { duration: SPIN_MS, iterations: 2 + order }))
        wheel.rolling = spin
        spin[0].finished.then(() => {
          // Something else has taken over the wheel
          if (wheel.rolling !== spin) return
          roll(wheel, -TURN * pitch, { duration: LAND_MS, easing: LAND_EASING })
        }, () => {})
        order++
      }
    },

    destroy() {
      for (const wheel of wheels.values()) stop(wheel)
      root.replaceChildren()
    },
  }
}

export default {
  id: 'roll',
  title: 'Rulleteller',
  // The face it draws when none is asked for, and that it can draw plain type
  face: 'steps',
  text: true,
  spec: (face) => faceSpec(face),
  css,
  create,
}
