/**
 * The engine: what the counter shows right now, and when that changes next.
 * It knows nothing about how the value is drawn.
 *
 * One number is the whole state. In mode `time` it is seconds, in mode
 * `count` it is the count. It moves in one of three ways:
 *
 * - by the clock on the wall, towards a moment (`to`), away from one
 *   (`since`), or as the time of day (`clock`);
 * - by itself, one `step` every `interval` seconds, while it runs;
 * - by hand, with set() and add().
 *
 * The value is always worked out from a clock, never by counting ticks, so
 * a tab that has slept wakes up showing the right number.
 */

const UNIT_SECONDS = { d: 86400, h: 3600, m: 60, s: 1 }

/**
 * @typedef {object} Config
 * @property {'time'|'count'} mode
 * @property {'down'|'up'} direction
 * @property {number} value - Where it starts: seconds or a count
 * @property {number|null} to - A moment to count down to (ms since 1970)
 * @property {number|null} since - A moment to count up from (ms since 1970)
 * @property {boolean} clock - Show the time of day: seconds since midnight, here
 * @property {string} units - Mode `time`: which of d, h, m and s to show
 * @property {number} step - How much one tick changes the value
 * @property {number|null} interval - Seconds between ticks; null: only by hand
 * @property {number|null} end - The value it stops at
 * @property {boolean} paused - Start without running
 * @property {number} digits - Mode `count`: the fewest digits to show (7 as 007)
 * @property {boolean} anchored - Worked out by normalise(): it follows the
 *   clock on the wall (`to`, `since` or `clock`), so it cannot be started,
 *   paused or set
 */

/** Fills in what a config leaves out, and tidies what it has. */
export function normalise(raw = {}) {
  const mode = raw.mode === 'count' ? 'count' : 'time'
  const direction = raw.direction === 'up' ? 'up' : 'down'
  const number = (v, fallback) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? fallback : Number(v))
  const moment = (v) => {
    if (v === null || v === undefined || v === '') return null
    const ms = typeof v === 'number' ? v : Date.parse(v)
    return Number.isFinite(ms) ? ms : null
  }
  const clock = mode === 'time' && Boolean(raw.clock)
  // A clock has no days: hours, minutes and seconds, or the first two
  let units = [...(clock ? 'hms' : 'dhms')].filter((u) => String(raw.units || 'hms').includes(u)).join('') || 'hms'
  if (clock && units[0] !== 'h') units = 'hms'
  const to = mode === 'time' && !clock ? moment(raw.to) : null
  const since = mode === 'time' && !clock && to === null ? moment(raw.since) : null
  // In mode time one tick is the smallest unit shown; a count ticks only
  // when it has been given an interval.
  const quantum = UNIT_SECONDS[units.at(-1)]
  const step = mode === 'time' ? quantum : Math.max(1, Math.abs(number(raw.step, 1)))
  const interval = mode === 'time' ? quantum : number(raw.interval, null)
  const anchored = clock || to !== null || since !== null
  const down = !clock && (to !== null || (since === null && direction === 'down'))
  const end = clock ? null : number(raw.end, down ? 0 : null)
  return {
    mode, direction: down ? 'down' : 'up', units, to, since, clock, step,
    interval: interval && interval > 0 ? interval : null,
    // With nothing said, a countdown is five minutes
    value: Math.max(0, number(raw.value, mode === 'time' && down ? 300 : 0)),
    end, anchored, paused: Boolean(raw.paused), digits: Math.max(1, number(raw.digits, 1)),
  }
}

/**
 * The clocks an engine reads, and how it waits. `now` is milliseconds on a
 * clock that only goes forward, for what the engine times itself; `wall` is
 * the clock on the wall (ms since 1970), for moments and the time of day.
 * The tests give an engine clocks of their own, which they move by hand.
 */
const SYSTEM_CLOCK = {
  now: () => performance.now(),
  wall: () => Date.now(),
  later: (fn, ms) => setTimeout(fn, ms),
  cancel: (id) => clearTimeout(id),
}

/**
 * @param {object} raw - See Config; anything left out gets its default
 * @param {object} listeners
 * @param {(state: {value: number, previous: number, running: boolean, done: boolean}) => void} listeners.change
 * @param {() => void} listeners.done
 * @param {object} [clock] - See SYSTEM_CLOCK, which it is when left out
 */
export function createEngine(raw, { change, done }, clock = SYSTEM_CLOCK) {
  const config = normalise(raw)
  const sign = config.direction === 'down' ? -1 : 1
  const { now, wall } = clock

  // A value that runs by itself is `base` plus what has ticked since `started`.
  let base = config.value
  let started = null
  let shown = null
  let finished = false
  let timer = null

  const periodMs = config.interval ? config.interval * 1000 : null

  function clamp(value) {
    let v = Math.max(0, value)
    if (config.end !== null) v = sign < 0 ? Math.max(config.end, v) : Math.min(config.end, v)
    return v
  }

  /** Milliseconds since midnight, by the clock on the wall where this runs. */
  const sinceMidnight = () => {
    const date = new Date(wall())
    return ((date.getHours() * 60 + date.getMinutes()) * 60 + date.getSeconds()) * 1000 + date.getMilliseconds()
  }

  /** The value at this moment. */
  function read() {
    if (config.clock) return Math.floor(sinceMidnight() / (config.step * 1000)) * config.step
    if (config.to !== null) {
      const left = Math.max(0, config.to - wall())
      return clamp(Math.ceil(left / (config.step * 1000)) * config.step)
    }
    if (config.since !== null) {
      const gone = Math.max(0, wall() - config.since)
      return clamp(Math.floor(gone / (config.step * 1000)) * config.step)
    }
    if (started === null || !periodMs) return clamp(base)
    return clamp(base + sign * config.step * Math.floor((now() - started) / periodMs))
  }

  /** Milliseconds until the value changes by itself, or null if it won't. */
  function untilNext() {
    if (finished) return null
    const stepMs = config.step * 1000
    if (config.clock) return stepMs - (sinceMidnight() % stepMs)
    if (config.to !== null) {
      const left = config.to - wall()
      if (left <= 0) return null
      // The value is the ceiling, so it changes when `left` passes a whole step
      return left - (Math.ceil(left / stepMs) - 1) * stepMs
    }
    if (config.since !== null) {
      const gone = wall() - config.since
      return gone < 0 ? -gone : stepMs - (gone % stepMs)
    }
    if (started === null || !periodMs) return null
    return periodMs - ((now() - started) % periodMs)
  }

  const running = () => !finished && (config.anchored || (started !== null && Boolean(periodMs)))

  function schedule() {
    clock.cancel(timer)
    const wait = untilNext()
    if (wait === null) return
    // A couple of milliseconds late rather than early: early would read the
    // old value. And never longer than a timer can wait (some 24 days)
    timer = clock.later(tick, Math.min(wait + 4, 2 ** 31 - 1))
  }

  function tick() {
    publish()
    schedule()
  }

  /** Tells the listeners, if what is shown has changed. */
  function publish(force = false) {
    const value = read()
    const previous = shown
    if (value === previous && !force) return
    shown = value
    const atEnd = config.end !== null && value === config.end
    if (atEnd) {
      // Nothing runs past its end. A clock of its own stops there, so
      // add() and start() can set it going again.
      if (config.anchored) finished = true
      else {
        base = value
        started = null
      }
    }
    change(state(previous ?? value))
    if (atEnd && previous !== null && previous !== value) done()
  }

  function state(previous = shown) {
    return { value: shown, previous, running: running(), done: config.end !== null && shown === config.end }
  }

  /** Lets go of the running clock, keeping what it has reached. */
  function settle() {
    base = read()
    if (started !== null) started = now()
  }

  const api = {
    config,
    state,
    get running() { return running() },
    /** Starts, or carries on after a pause. Counting by the wall clock always runs. */
    start() {
      if (config.anchored || !periodMs || started !== null) return
      if (config.end !== null && clamp(base) === config.end) return
      started = now()
      publish(true)
      schedule()
    },
    pause() {
      if (config.anchored || started === null) return
      base = read()
      started = null
      clock.cancel(timer)
      publish(true)
    },
    /** Back to the start value, standing still. */
    reset() {
      if (config.anchored) return
      base = config.value
      started = null
      shown = null
      clock.cancel(timer)
      publish(true)
    },
    /** Sets the value. A running counter carries on from it. */
    set(value) {
      if (config.anchored || !Number.isFinite(value)) return
      base = Math.max(0, value)
      if (started !== null) started = now()
      publish()
      schedule()
    },
    /** Changes the value by `amount`, which may be negative. */
    add(amount) {
      if (config.anchored || !Number.isFinite(amount)) return
      settle()
      api.set(read() + amount)
    },
    /** Reads the clock again: after the tab has slept, or the system clock has moved. */
    sync() {
      publish()
      schedule()
    },
    destroy() {
      clock.cancel(timer)
    },
  }

  // The first value is ready at once; the element asks for it with state()
  shown = read()
  if (config.anchored) {
    finished = config.end !== null && shown === config.end
    schedule()
  } else if (!config.paused) {
    if (periodMs && !(config.end !== null && shown === config.end)) {
      started = now()
      schedule()
    }
  }
  return api
}
