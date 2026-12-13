/**
 * Variant «Matrise»: a lo-fi board of modules over the whole counter. Every
 * module holds one shape, and each shape has a job:
 *
 * - the square, small and quiet, is a module at rest;
 * - a module that is lit is part of a digit, and has the shape and colour
 *   the face gives it (whole circles in «Prikk», the face it draws when
 *   none is asked for);
 * - the angle is life: now and then a module far from the digits wakes up
 *   as an angle, turns a quarter and goes back to rest.
 *
 * When a digit changes, only the modules that differ change: each goes all
 * the way out and comes all the way in as its new shape, row by row, in
 * the direction the counter counts. The modules at rest around the digit
 * answer with a ripple, so the board has a pulse.
 */

import { faceSpec, modulesOf } from '../faces.js'
import { toneColour } from '../palette.js'
import { PULSE_MS as COLON_MS, pick } from '../shapes.js'

const OUT_MS = 130
const IN_MS = 250
/** Between two rows, and two columns, of a digit that changes. */
const ROW_DELAY_MS = 36
const COL_DELAY_MS = 10
/** How far, in modules, the ripple from a changed digit reaches. */
const RIPPLE_REACH = 6
const RIPPLE_STEP_MS = 38
const PULSE_MS = 400
/** A module at rest is this much of a whole one. */
const REST = 0.3
const SPARK_EVERY_MS = 1300

const css = `
.d {
  position: absolute;
  width: var(--m);
  height: var(--m);
  background: var(--c);
}
.d[data-shape="circle"] { border-radius: 50%; }
/* The colon's dots go calmly between square and circle (as pulseTile in shapes.js) */
.d.pulse { transition: border-radius ${COLON_MS}ms ease-in-out; }
.d[data-shape="angle"] { clip-path: polygon(0 0, 50% 0, 50% 50%, 100% 50%, 100% 100%, 0 100%); }
`

/**
 * A look is everything a module can show; `k` tells two looks apart. Two
 * looks that are alike are the same object, so they can be compared as such.
 */
const looks = new Map()
function look(shape, colour, s = 1, turn = 0) {
  const k = [shape, colour, s, turn % 4].join(' ')
  if (!looks.has(k)) looks.set(k, { shape, colour, s, turn, k })
  return looks.get(k)
}

function create({ root, theme, calm, face }) {
  const OFF = look('square', theme.quietSmall, REST)
  /** The look of a lit module: the shape and colour its cell has in the face. */
  const lit = (cell) => look(cell.shape, toneColour(theme, cell.tone), cell.scale, cell.turn)
  /** The colon swaps between the face's own dot and the other shape on every tick. */
  const colon = (cell) => look(beat % 2 ? (cell.shape === 'circle' ? 'square' : 'circle') : cell.shape, toneColour(theme, cell.tone))

  let grid = null
  /** Every module of the board, row by row. */
  let tiles = []
  /** One per slot id: its modules and the character they show. */
  let places = new Map()
  let beat = 0
  let timers = new Set()
  let sparks = null

  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id)
      fn()
    }, ms)
    timers.add(id)
  }
  const stopTimers = () => {
    for (const id of timers) clearTimeout(id)
    timers.clear()
    clearInterval(sparks)
    sparks = null
  }

  function dress(tile, next) {
    tile.look = next
    tile.el.dataset.shape = next.shape
    tile.el.style.setProperty('--c', next.colour)
    tile.el.style.scale = next.s
    tile.el.style.rotate = next.turn * 90 + 'deg'
  }

  /**
   * All the way out, change, all the way in. A module that is asked again
   * while it moves ends as the last look it was asked for.
   */
  function change(tile, next, delay = 0) {
    tile.want = next
    if (calm) return dress(tile, next)
    if (tile.busy || tile.look.k === next.k) return
    tile.busy = true
    const out = tile.el.animate([{ scale: tile.look.s }, { scale: 0 }], { duration: OUT_MS, delay, easing: 'cubic-bezier(0.5, 0, 1, 0.7)', fill: 'both' })
    out.onfinish = () => {
      dress(tile, tile.want)
      const back = tile.el.animate([{ scale: 0 }, { scale: tile.look.s }], { duration: IN_MS, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.25)' })
      out.cancel()
      back.onfinish = () => {
        tile.busy = false
        if (tile.want.k !== tile.look.k) change(tile, tile.want)
      }
    }
  }

  /** A module at rest swells and settles; it stays a square all the way. */
  function pulse(tile, delay, peak) {
    if (tile.busy || tile.look !== OFF) return
    tile.el.animate([{ scale: REST }, { scale: peak, offset: 0.4 }, { scale: REST }], { duration: PULSE_MS, delay, easing: 'ease-out' })
  }

  /** A ripple through the modules at rest, out from a point. */
  function ripple(cx, cy, reach, peak, step) {
    const x0 = Math.max(0, Math.floor(cx - reach)), x1 = Math.min(grid.cols - 1, Math.ceil(cx + reach))
    const y0 = Math.max(0, Math.floor(cy - reach)), y1 = Math.min(grid.rows - 1, Math.ceil(cy + reach))
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const tile = tiles[y * grid.cols + x]
      const distance = Math.hypot(x + 0.5 - cx, y + 0.5 - cy)
      if (tile && distance <= reach) pulse(tile, distance * step, peak)
    }
  }

  const restOf = (place, cell) => (!cell ? OFF : place.kind === 'sep' ? colon(cell) : lit(cell))

  /** Makes a place show a character. Only modules that differ change. */
  function show(place, char, { animate, direction = -1 }) {
    // A shape that covers four modules (a big dot of the colon) is here four modules of that shape;
    // a big shape of a face drawn by hand is the modules it covers, each with its part of the shape (modulesOf)
    const cells = new Map(face.glyph(char)
      .flatMap((cell) => (cell.scale > 1 ? [-0.5, 0.5].flatMap((dy) => [-0.5, 0.5].map((dx) => ({ ...cell, x: cell.x + dx, y: cell.y + dy, scale: 1 }))) : modulesOf(cell)))
      .map((cell) => [cell.x + ',' + cell.y, cell]))
    for (const tile of place.tiles) {
      const rest = restOf(place, cells.get(tile.px + ',' + tile.py))
      if (tile.rest === rest) continue
      tile.rest = rest
      // The change runs the way the counter counts: down the digit, or up it
      const row = direction < 0 ? tile.py : place.h - 1 - tile.py
      // A dot of the colon only changes its shape, and does that without going out and in
      if (place.kind === 'sep' && tile.look.s === rest.s) {
        tile.el.classList.add('pulse')
        dress(tile, (tile.want = rest))
      } else animate ? change(tile, rest, row * ROW_DELAY_MS + tile.px * COL_DELAY_MS) : dress(tile, (tile.want = rest))
    }
    place.char = char
  }

  /** A module far from the digits wakes as an angle, turns a quarter, and rests again. */
  function spark() {
    if (document.hidden || !grid) return
    for (let tries = 0; tries < 8; tries++) {
      const tile = pick(tiles)
      if (!tile || !tile.free || tile.busy || tile.look !== OFF) continue
      const turn = Math.floor(Math.random() * 4)
      change(tile, look('angle', pick(theme.accents), 1, turn))
      later(() => {
        if (tile.busy || tile.look.shape !== 'angle') return
        tile.el.animate([{ rotate: turn * 90 + 'deg' }, { rotate: (turn + 1) * 90 + 'deg' }], { duration: 520, easing: 'cubic-bezier(0.45, 0, 0.2, 1)' })
        tile.el.style.rotate = (turn + 1) * 90 + 'deg'
      }, 800)
      later(() => change(tile, tile.rest), 2100)
      return
    }
  }

  return {
    render(newGrid, slots, { entrance }) {
      stopTimers()
      root.replaceChildren()
      grid = newGrid
      const { cols, rows, block } = grid
      const cx = block.x + block.w / 2, cy = block.y + block.h / 2

      tiles = []
      const fragment = document.createDocumentFragment()
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const el = document.createElement('div')
        el.className = 'd'
        el.style.left = `calc(${x} * var(--m))`
        el.style.top = `calc(${y} * var(--m))`
        // Free modules, with a clear row between them and the digits, may wake as angles
        const free = x < block.x - 2 || x > block.x + block.w + 1 || y < block.y - 2 || y > block.y + block.h + 1
        const tile = { el, x, y, px: 0, py: 0, free, busy: false, look: OFF, want: OFF, rest: OFF }
        dress(tile, OFF)
        tiles.push(tile)
        fragment.append(el)
      }

      places = new Map()
      for (const cell of grid.cells) {
        const place = { kind: cell.slot.kind, x: cell.x, y: cell.y, w: cell.w, h: cell.h, char: null, tiles: [] }
        for (let py = 0; py < cell.h; py++) for (let px = 0; px < cell.w; px++) {
          const tile = tiles[(cell.y + py) * cols + cell.x + px]
          if (tile) place.tiles.push(Object.assign(tile, { px, py }))
        }
        places.set(cell.slot.id, place)
        show(place, cell.slot.kind === 'sep' ? ':' : cell.slot.value, { animate: false })
      }
      root.append(fragment)

      if (entrance) {
        // The board comes in from the middle and out, every module whole
        for (const tile of tiles) {
          const distance = Math.hypot(tile.x + 0.5 - cx, tile.y + 0.5 - cy)
          tile.el.animate([{ scale: 0 }, { scale: tile.look.s }], { duration: 320, delay: distance * 20, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.25)', fill: 'backwards' })
        }
      }
      if (!calm) sparks = setInterval(spark, SPARK_EVERY_MS)
    },

    update(slots, { direction, jump }) {
      // The colon keeps its shape for those who want less motion
      if (!calm) beat++
      let changed = false
      for (const slot of slots) {
        const place = places.get(slot.id)
        if (!place) continue
        const char = slot.kind === 'sep' ? ':' : slot.value
        // The colon is shown again on every tick: it swaps circle and square
        if (slot.kind !== 'sep' && place.char === char) continue
        show(place, char, { animate: !calm, direction })
        if (slot.kind === 'sep' || calm) continue
        changed = true
        if (!jump) ripple(place.x + place.w / 2, place.y + place.h / 2, RIPPLE_REACH, 0.55, RIPPLE_STEP_MS)
      }
      // A jump is felt over the whole board
      if (jump && changed && !calm) {
        const { block } = grid
        ripple(block.x + block.w / 2, block.y + block.h / 2, Math.hypot(grid.cols, grid.rows), 0.8, 16)
      }
    },

    /** The end: three rings, one of each shape, run from the middle over the whole board. */
    done() {
      if (calm || !grid) return
      stopTimers()
      const { block } = grid
      const cx = block.x + block.w / 2, cy = block.y + block.h / 2
      const rings = new Map()
      for (const tile of tiles) {
        const distance = Math.round(Math.hypot(tile.x + 0.5 - cx, tile.y + 0.5 - cy))
        if (!rings.has(distance)) rings.set(distance, [])
        rings.get(distance).push(tile)
      }
      const colours = [theme.accents[0], theme.accents[1] || theme.ink, theme.ink]
      const shapes = ['circle', 'angle', 'square']
      shapes.forEach((shape, wave) => {
        for (const [distance, ring] of rings) {
          const at = wave * 760 + distance * 34
          later(() => {
            for (const tile of ring) change(tile, look(shape, colours[wave], 1, shape === 'angle' ? (tile.x + tile.y) % 4 : 0))
          }, at)
          later(() => {
            for (const tile of ring) change(tile, tile.rest)
          }, at + 420)
        }
      })
      const last = 2 * 760 + Math.max(...rings.keys()) * 34 + 1200
      later(() => (sparks = setInterval(spark, SPARK_EVERY_MS)), last)
    },

    destroy() {
      stopTimers()
      root.replaceChildren()
      tiles = []
      places = new Map()
    },
  }
}

export default {
  id: 'matrix',
  title: 'Matrise',
  // The face it draws when none is asked for. It lights modules, so it cannot draw plain type.
  face: 'dots',
  spec: (face) => faceSpec(face),
  css,
  create,
}
