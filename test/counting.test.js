// What is counted and how it is written: the engine, the format and the
// layout. These parts need no browser. Run with `npm test`.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createEngine, normalise } from '../src/engine.js'
import { milestone, timeParts, toSlots, toText } from '../src/format.js'
import { computeLayout, DEFAULT_SPEC } from '../src/layout.js'
import { BEHIND, FACES, closestPair, faceSpec, modulesOf, rainbowOf, rainbowRows, tonedOf } from '../src/faces.js'
import { THEMES, contrast, isTheme, themeOf, toneColour } from '../src/palette.js'

/**
 * Clocks for an engine that the test moves by hand (see SYSTEM_CLOCK in
 * engine.js), so no test waits for real time. `advance` lets time pass and
 * runs the timers that fall due on the way; `sleep` lets time pass with no
 * timer run, as in a tab that has slept.
 */
function fakeClock(wallAtStart = new Date(2026, 5, 15, 13, 4, 50).getTime()) {
  let time = 0
  let ids = 0
  const timers = new Map()
  return {
    now: () => time,
    wall: () => wallAtStart + time,
    later: (fn, ms) => timers.set(++ids, { at: time + ms, fn }) && ids,
    cancel: (id) => timers.delete(id),
    advance(ms) {
      const until = time + ms
      for (;;) {
        const [id, next] = [...timers].filter(([, timer]) => timer.at <= until).sort(([, a], [, b]) => a.at - b.at)[0] || []
        if (!next) break
        timers.delete(id)
        time = next.at
        next.fn()
      }
      time = until
    },
    sleep(ms) {
      time += ms
    },
  }
}

/** An engine on clocks of its own, and what it tells its listeners. */
function run(raw) {
  const seen = []
  const clock = fakeClock()
  const engine = createEngine(raw, { change: (state) => seen.push(state.value), done: () => seen.push('done') }, clock)
  return { seen, engine, clock }
}

/** A row of slots as plain digits: «02:05:30». */
const toPlain = (slots) => slots.map((slot) => (slot.kind === 'digit' ? slot.value : slot.kind === 'sep' ? ':' : ' ')).join('')

test('a count runs down to zero, says so once, and stops', () => {
  const { seen, engine, clock } = run({ mode: 'count', value: 3, interval: 1 })
  clock.advance(10_000)
  assert.deepEqual(seen, [2, 1, 0, 'done'])
  assert.equal(engine.running, false)
})

test('a count that runs up has no end', () => {
  const { seen, engine, clock } = run({ mode: 'count', direction: 'up', value: 8, interval: 1 })
  clock.advance(3_500)
  assert.deepEqual(seen, [9, 10, 11])
  assert.equal(engine.running, true)
})

test('a count without an interval moves only by hand, and never below zero', () => {
  const { seen, engine, clock } = run({ mode: 'count', value: 2 })
  engine.add(-1)
  engine.add(-1)
  engine.add(-1)
  engine.add(5)
  engine.start()
  clock.advance(60_000)
  assert.deepEqual(seen, [1, 0, 'done', 5])
})

test('paused, it waits; pause keeps what it has reached; reset takes it back to the start', () => {
  const { seen, engine, clock } = run({ value: 300, units: 'ms', paused: true })
  clock.advance(5_000)
  assert.deepEqual(seen, [])
  // (A tick comes a few milliseconds after the second, never before it)
  engine.start()
  clock.advance(3_500)
  engine.pause()
  clock.advance(5_000)
  assert.equal(engine.state().value, 297)
  assert.equal(engine.running, false)
  engine.start()
  clock.advance(2_500)
  assert.equal(engine.state().value, 295)
  engine.reset()
  assert.equal(engine.state().value, 300)
  assert.equal(engine.running, false)
})

test('the value comes from the clock, not from counting ticks: a tab that slept wakes on the right number', () => {
  const { seen, engine, clock } = run({ value: 300, units: 'ms' })
  clock.advance(2_500)
  clock.sleep(59_500)
  engine.sync()
  assert.equal(engine.state().value, 238)
  assert.deepEqual(seen, [299, 298, 238])
  // Slept past its end: it is at the end, and says so once
  clock.sleep(600_000)
  engine.sync()
  assert.deepEqual(seen.slice(-2), [0, 'done'])
  assert.equal(engine.running, false)
})

test('time to a moment follows the clock on the wall, and stops when it is there', () => {
  const clock = fakeClock()
  const seen = []
  const engine = createEngine({ to: clock.wall() + 90_500 }, { change: (state) => seen.push(state.value), done: () => seen.push('done') }, clock)
  assert.equal(engine.state().value, 91)
  assert.equal(engine.config.direction, 'down')
  // It cannot be paused or set: the moment is where it is
  engine.pause()
  engine.set(5)
  clock.advance(600)
  assert.equal(engine.state().value, 90)
  clock.advance(120_000)
  assert.deepEqual(seen.slice(-3), [1, 0, 'done'])
  assert.equal(engine.running, false)
})

test('time since a moment counts up from it, and has no end', () => {
  const clock = fakeClock()
  const engine = createEngine({ since: clock.wall() - 65_000, units: 'ms' }, { change() {}, done() {} }, clock)
  assert.equal(engine.state().value, 65)
  assert.equal(engine.config.direction, 'up')
  clock.advance(10_500)
  assert.equal(engine.state().value, 75)
  assert.equal(engine.running, true)
  // A moment that has not come yet: it waits at zero until then
  const early = createEngine({ since: clock.wall() + 3_000 }, { change() {}, done() {} }, clock)
  assert.equal(early.state().value, 0)
  clock.advance(5_500)
  assert.equal(early.state().value, 2)
})

test('a moment that cannot be read is no moment: a countdown of five minutes', () => {
  const config = normalise({ to: 'i morgen' })
  assert.equal(config.to, null)
  assert.equal(config.value, 300)
  assert.equal(config.anchored, false)
})

test('a clock shows the time of day, and has neither days nor an end', () => {
  // The clocks start at 13:04:50
  const { seen, engine, clock } = run({ clock: true, units: 'dhm' })
  assert.equal(engine.state().value, 13 * 3600 + 4 * 60)
  assert.equal(engine.config.units, 'hm')
  assert.equal(engine.config.end, null)
  assert.equal(engine.running, true)
  // It ticks on the minute by the clock on the wall, not a minute after it was made
  clock.advance(10_500)
  assert.deepEqual(seen, [13 * 3600 + 5 * 60])
  assert.equal(toText(13 * 3600 + 5 * 60, engine.config, 'nb'), '13:05')
  assert.equal(milestone(14 * 3600, 14 * 3600 - 60, engine.config), 'value')
  assert.equal(milestone(14 * 3600 + 60, 14 * 3600, engine.config), false)
})

test('time ticks in the smallest unit shown', () => {
  assert.equal(normalise({ value: 300, units: 'hm' }).step, 60)
  assert.equal(normalise({ value: 300, units: 'hms' }).step, 1)
  assert.equal(normalise({ units: 'xyz' }).units, 'hms')
})

test('the first unit takes all that is above it', () => {
  assert.deepEqual(timeParts(360_000, 'hms'), { h: 100, m: 0, s: 0 })
  assert.deepEqual(timeParts(90_061, 'dhms'), { d: 1, h: 1, m: 1, s: 1 })
  assert.deepEqual(timeParts(125, 's'), { s: 125 })
})

test('a value becomes digits, colons and gaps with stable names', () => {
  const plain = (value, config) => toPlain(toSlots(value, config, {}).slots)
  assert.equal(plain(3725, { mode: 'time', units: 'hms' }), '01:02:05')
  assert.equal(plain(300, { mode: 'time', units: 'ms' }), '05:00')
  assert.equal(plain(1_234_567, { mode: 'count', digits: 1 }), '1 234 567')
  assert.equal(plain(7, { mode: 'count', digits: 3 }), '007')
  assert.deepEqual(toSlots(65, { mode: 'time', units: 'ms' }, {}).slots.map((slot) => slot.id), ['m1', 'm0', 'sep-s', 's1', 's0'])
})

test('a number that shrinks keeps its width', () => {
  const widest = {}
  toSlots(100, { mode: 'count', digits: 1 }, widest)
  assert.equal(toPlain(toSlots(99, { mode: 'count', digits: 1 }, widest).slots), '099')
})

test('the value as a sentence, for screen readers', () => {
  assert.equal(toText(3725, { mode: 'time', units: 'hms' }, 'nb'), '1 time, 2 minutter og 5 sekunder')
  assert.equal(toText(0, { mode: 'time', units: 'ms' }, 'nb'), '0 sekunder')
  assert.equal(toText(300, { mode: 'time', units: 'ms' }, 'nb'), '5 minutter')
  assert.equal(toText(3600, { mode: 'time', units: 'hms' }, 'nb'), '1 time')
  assert.equal(toText(42, { mode: 'count' }, 'nb'), '42')
})

test('only values worth hearing are said aloud', () => {
  const down = normalise({ value: 7200, units: 'hms' })
  const said = (value, config = down, previous = value + (config.direction === 'down' ? config.step : -config.step)) => milestone(value, previous, config)
  // Counting down time: hours, tens of minutes, the last ten minutes, 30, 10 and the last five
  assert.equal(said(3600), 'value')
  assert.equal(said(1800), 'value')
  assert.equal(said(1500), false)
  assert.equal(said(300), 'value')
  assert.equal(said(299), false)
  assert.equal(said(30), 'value')
  assert.equal(said(10), 'value')
  assert.equal(said(7), false)
  assert.equal(said(3), 'short')
  assert.equal(said(0), 'value')
  // A stopwatch has no last seconds
  const up = normalise({ direction: 'up', value: 0, units: 'hms' })
  assert.equal(said(3, up), false)
  assert.equal(said(60, up), 'value')
  // Set by hand: always said. Nothing changed: never
  assert.equal(milestone(125, 65, down), 'value')
  assert.equal(milestone(65, 65, down), false)
  assert.equal(milestone(65, null, down), false)
  // A count: by hand every value, by itself every tenth and the last five
  assert.equal(said(7, normalise({ mode: 'count', value: 9 })), 'value')
  const fast = normalise({ mode: 'count', value: 100, interval: 1 })
  assert.equal(said(57, fast), false)
  assert.equal(said(50, fast), 'value')
  assert.equal(said(4, fast), 'value')
})

test('the layout fits every face in whole modules, inside the box', () => {
  const { groups } = toSlots(3725, { mode: 'time', units: 'hms' }, {})
  for (const face of FACES) {
    for (const [width, height] of [[1920, 1080], [420, 800], [300, 150]]) {
      const grid = computeLayout(width, height, groups, { ...DEFAULT_SPEC, ...faceSpec(face) }, { labels: false, padding: 10 })
      assert.ok(Number.isInteger(grid.m) && grid.m >= 1, `${face.id} ${width}×${height}: module ${grid.m}`)
      for (const cell of grid.cells) {
        const right = grid.left + (cell.x + cell.w) * grid.m
        const bottom = grid.top + (cell.y + cell.h) * grid.m
        assert.ok(grid.left + cell.x * grid.m >= 0 && right <= width + 0.5, `${face.id} ${width}×${height}: across`)
        assert.ok(grid.top + cell.y * grid.m >= 0 && bottom <= height + 0.5, `${face.id} ${width}×${height}: down`)
      }
    }
  }
})

test('the rainbow gives every row of a digit its colour, whatever the height', () => {
  assert.deepEqual(rainbowRows(7), [0, 1, 2, 3, 4, 5, 6])
  assert.deepEqual(rainbowRows(6), [0, 1, 2, 3, 4, 6])
  assert.deepEqual(rainbowRows(5), [0, 2, 3, 4, 6])
  // Eight rows are the seven and turquoise, between green and blue
  assert.deepEqual(rainbowRows(8), [0, 1, 2, 3, 7, 4, 5, 6])
  assert.equal(new Set(rainbowRows(10)).size, 8)
  for (const face of FACES.filter((face) => !face.text)) {
    const coloured = rainbowOf(face)
    assert.equal(coloured.glyph(8).length, face.glyph(8).length)
    assert.ok(coloured.glyph(8).every((cell) => /^r\d+$/.test(cell.tone) || cell.tone === BEHIND), face.id)
    assert.deepEqual(coloured.glyph(':'), face.glyph(':'))
  }
  assert.equal(rainbowOf(FACES[0]), rainbowOf(FACES[0]))
})

test('every face draws the ten digits differently, inside its box', () => {
  for (const face of FACES.filter((face) => !face.text)) {
    const drawn = new Set()
    for (let digit = 0; digit <= 9; digit++) {
      const cells = face.glyph(digit)
      assert.ok(cells.length > 0, `${face.id} ${digit} is empty`)
      for (const cell of cells) assert.ok(cell.x >= 0 && cell.x + cell.size <= face.w && cell.y >= 0 && cell.y + cell.size <= face.h, `${face.id} ${digit} is outside its box`)
      // Some faces draw every digit in the same modules, and tell them apart by tone
      drawn.add(cells.map((cell) => [cell.x, cell.y, cell.shape, cell.tone, cell.turn, cell.scale, cell.size].join()).sort().join(' '))
    }
    assert.equal(drawn.size, 10, `${face.id} draws two digits the same`)
  }
})

test('a theme is one of those there are, and nothing else an object answers to', () => {
  assert.equal(isTheme('green'), true)
  for (const name of ['constructor', '__proto__', 'toString', '', null, undefined]) {
    assert.equal(isTheme(name), false, String(name))
    assert.equal(themeOf(name), THEMES.blue, String(name))
  }
})

// The colours are chosen from the design manual, never by their contrast.
// This checks, afterwards, that what was chosen can be read, and that the
// documentation is right about where it is faint.
test('every theme can be read: digits, their shades, text and the digits on a card', () => {
  const faintColon = []
  for (const [id, theme] of Object.entries(THEMES)) {
    const on = (colour, surface = theme.bg) => contrast(colour, surface)
    for (const ink of theme.inks) assert.ok(on(ink) >= 3, `${id}: a digit in ${ink} on ${theme.bg} is ${on(ink).toFixed(1)}:1`)
    assert.ok(on(theme.text) >= 4.5, `${id}: text`)
    if (theme.accentText) assert.ok(on(theme.accentText) >= 4.5, `${id}: text in the accent`)
    const onCard = { ...theme, ...theme.onCard }
    for (const half of theme.card) for (const ink of onCard.inks) assert.ok(on(ink, half) >= 3, `${id}: a digit in ${ink} on a card half ${half}`)
    // The shades never make a digit alone (the ink does): they need only be seen, on the background and on the cards
    for (const shade of [...theme.shades, ...theme.toning]) assert.ok(on(shade) >= 2, `${id}: a shade ${shade} on ${theme.bg} is ${on(shade).toFixed(1)}:1`)
    for (const half of theme.card) for (const shade of [...onCard.shades, ...onCard.toning]) assert.ok(on(shade, half) >= 2, `${id}: a shade ${shade} on a card half ${half}`)
    if (on(theme.colon) < 3) faintColon.push(id)
  }
  // «Brudd med den visuelle identiteten» in docs/visuell-identitet.md names these five
  assert.deepEqual(faintColon.sort(), ['beige', 'lightBlue', 'lightGreen', 'red', 'yellow'])
})

test('a big shape covers whole modules, and no shape lies on another, but a small circle in the quarter a big angle lacks', () => {
  for (const face of FACES.filter((face) => !face.text)) {
    for (let digit = 0; digit <= 9; digit++) {
      const cells = face.glyph(digit)
      const held = new Set()
      for (const cell of cells) {
        assert.ok(Number.isInteger(cell.size) && cell.size >= 1, `${face.id} ${digit}: size ${cell.size}`)
        if (cell.size > 1) assert.ok(Number.isInteger(cell.x) && Number.isInteger(cell.y), `${face.id} ${digit}: a big shape off the grid`)
        // The modules a shape fills: all it covers, but the quarter an angle lacks
        for (const part of modulesOf({ ...cell, shape: cell.shape === 'circle' ? 'square' : cell.shape })) {
          const key = part.x + ',' + part.y
          assert.ok(!held.has(key), `${face.id} ${digit}: two shapes at ${key}`)
          held.add(key)
        }
      }
    }
  }
})

test('a big shape as modules: a square is squares, an angle lacks its quarter, a circle is round at the edges', () => {
  const at = (cells) => cells.map((cell) => `${cell.x},${cell.y} ${cell.shape}${cell.shape === 'angle' ? cell.turn : ''}`).sort()
  assert.deepEqual(at(modulesOf({ x: 2, y: 4, size: 1, shape: 'circle', turn: 0 })), ['2,4 circle'])
  assert.deepEqual(at(modulesOf({ x: 0, y: 0, size: 2, shape: 'square', turn: 0 })), ['0,0 square', '0,1 square', '1,0 square', '1,1 square'])
  // Turn 1 lacks the bottom right quarter
  assert.deepEqual(at(modulesOf({ x: 0, y: 0, size: 2, shape: 'angle', turn: 1 })), ['0,0 square', '0,1 square', '1,0 square'])
  assert.deepEqual(at(modulesOf({ x: 0, y: 0, size: 2, shape: 'circle', turn: 0 })), ['0,0 angle3', '0,1 angle2', '1,0 angle0', '1,1 angle1'])
  // A circle of four is an octagon: its corners left out
  const big = modulesOf({ x: 0, y: 0, size: 4, shape: 'circle', turn: 0 })
  assert.equal(big.length, 12)
  assert.ok(!big.some((cell) => (cell.x === 0 || cell.x === 3) && (cell.y === 0 || cell.y === 3)))
})

test('the faces drawn by hand tell their digits apart', () => {
  for (const id of ['composition', 'balls']) {
    const face = FACES.find((face) => face.id === id)
    const { differ, of } = closestPair(face)
    assert.ok(differ / of > 0.3, `${id}: the closest two digits differ in ${differ} of ${of} modules`)
  }
})

test('the toning colours every shape by the fifth of the digit it stands in, strongest at the top', () => {
  for (const face of FACES.filter((face) => !face.text)) {
    const toned = tonedOf(face)
    const cells = toned.glyph(8)
    assert.equal(cells.length, face.glyph(8).length)
    assert.ok(cells.every((cell) => /^t[0-3]$/.test(cell.tone) || cell.tone === BEHIND), face.id)
    assert.deepEqual(toned.glyph(':'), face.glyph(':'))
    // The top row is the first colour, the bottom row the last
    const lit = cells.filter((cell) => cell.tone !== BEHIND)
    assert.ok(lit.filter((cell) => cell.y === 0).every((cell) => cell.tone === 't0'), face.id)
    assert.ok(lit.filter((cell) => cell.y + cell.size === face.h).every((cell) => cell.tone === 't3'), face.id)
  }
  assert.equal(tonedOf(FACES[0]), tonedOf(FACES[0]))
  // Every theme has the four colours, and the shades
  for (const theme of Object.values(THEMES)) {
    assert.equal(new Set([0, 1, 2, 3].map((n) => toneColour(theme, 't' + n))).size, 4)
    assert.equal(new Set([1, 2, 3].map((n) => toneColour(theme, 'sh' + n))).size, 3)
  }
})

