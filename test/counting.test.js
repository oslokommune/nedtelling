// What is counted and how it is written: the engine, the format and the
// layout. These parts need no browser. Run with `npm test`.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createEngine, normalise } from '../src/engine.js'
import { milestone, timeParts, toPlain, toSlots, toText } from '../src/format.js'
import { computeLayout, DEFAULT_SPEC } from '../src/layout.js'
import { FACES, faceSpec, rainbowOf, rainbowRows } from '../src/faces.js'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Runs an engine for a while and gives what it told its listeners. */
async function run(raw, ms, act) {
  const seen = []
  const engine = createEngine(raw, { change: (state) => seen.push(state.value), done: () => seen.push('done') })
  act?.(engine)
  await wait(ms)
  engine.destroy()
  return { seen, engine }
}

test('a count runs down to zero, says so once, and stops', async () => {
  const { seen, engine } = await run({ mode: 'count', value: 3, interval: 0.05 }, 400)
  assert.deepEqual(seen, [2, 1, 0, 'done'])
  assert.equal(engine.running, false)
})

test('a count that runs up has no end', async () => {
  const { seen, engine } = await run({ mode: 'count', direction: 'up', value: 8, interval: 0.05 }, 180)
  assert.deepEqual(seen.slice(0, 3), [9, 10, 11])
  assert.equal(engine.running, true)
})

test('a count without an interval moves only by hand, and never below zero', async () => {
  const { seen } = await run({ mode: 'count', value: 2 }, 30, (engine) => {
    engine.add(-1)
    engine.add(-1)
    engine.add(-1)
    engine.add(5)
    engine.start()
  })
  assert.deepEqual(seen, [1, 0, 'done', 5])
})

test('paused, it waits; reset takes it back to the start', async () => {
  const { seen, engine } = await run({ mode: 'count', value: 5, interval: 0.05, paused: true }, 150, (engine) => {
    setTimeout(() => engine.start(), 20)
    setTimeout(() => engine.reset(), 100)
  })
  assert.equal(seen[0], 5)
  assert.equal(seen.at(-1), 5)
  assert.equal(engine.running, false)
  assert.equal(engine.state().value, 5)
})

test('time to a moment follows the clock on the wall', async () => {
  const { engine } = await run({ to: Date.now() + 90_500 }, 10)
  assert.equal(engine.state().value, 91)
  assert.equal(engine.config.direction, 'down')
})

test('a clock shows the time of day, and has neither days nor an end', async () => {
  const { engine } = await run({ clock: true, units: 'dhm' }, 10)
  const now = new Date()
  const minutes = now.getHours() * 60 + now.getMinutes()
  assert.ok(Math.abs(engine.state().value - minutes * 60) <= 60)
  assert.equal(engine.config.units, 'hm')
  assert.equal(engine.config.end, null)
  assert.equal(engine.running, true)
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
  // Eight rows are the eight stripes of the first flag, which have places of their own in the palette
  assert.deepEqual(rainbowRows(8), [7, 8, 9, 10, 11, 12, 13, 14])
  assert.equal(new Set(rainbowRows(10)).size, 8)
  for (const face of FACES.filter((face) => !face.text)) {
    const coloured = rainbowOf(face)
    assert.equal(coloured.glyph(8).length, face.glyph(8).length)
    assert.ok(coloured.glyph(8).every((cell) => /^r\d+$/.test(cell.tone) || ['quiet', 'quieter'].includes(cell.tone)), face.id)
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
      for (const cell of cells) assert.ok(cell.x >= 0 && cell.x < face.w && cell.y >= 0 && cell.y < face.h, `${face.id} ${digit} is outside its box`)
      // Some faces draw every digit in the same modules, and tell them apart by tone
      drawn.add(cells.map((cell) => [cell.x, cell.y, cell.shape, cell.tone, cell.turn, cell.scale].join()).sort().join(' '))
    }
    assert.equal(drawn.size, 10, `${face.id} draws two digits the same`)
  }
})
