/**
 * From a value to what is shown: a row of slots, most of them digits.
 *
 * A slot is `{ kind, id, value, unit }`:
 * - `kind: 'digit'`: one digit, `value` 0 to 9.
 * - `kind: 'sep'`: the colon between two units of time.
 * - `kind: 'gap'`: a little air between thousands in a long count.
 *
 * `id` names the place, counted from the right within its unit (`s0` is
 * the ones of the seconds, `n3` the thousands of a count), so a digit keeps
 * its id when the number grows a digit on the left.
 *
 * Slots that belong together form a group (one unit of time, or the whole
 * count). The layout puts them all in one row.
 */

const UNIT_SECONDS = { d: 86400, h: 3600, m: 60, s: 1 }
const UNIT_NAMES = { d: 'day', h: 'hour', m: 'minute', s: 'second' }
/** In Norwegian people say «dager», where the language data says «døgn»: [one, several]. */
const DAYS = { nb: ['dag', 'dager'], no: ['dag', 'dager'], nn: ['dag', 'dagar'] }
const daysIn = (lang) => DAYS[String(lang).slice(0, 2)]

/** The parts of a time: `{ d: 1, h: 2, m: 5, s: 30 }` for the units asked for. */
export function timeParts(seconds, units) {
  const parts = {}
  let rest = Math.max(0, Math.round(seconds))
  for (const unit of units) {
    // The first unit takes everything above it: 100 hours is 100, not 4
    parts[unit] = Math.floor(rest / UNIT_SECONDS[unit])
    rest -= parts[unit] * UNIT_SECONDS[unit]
  }
  return parts
}

/**
 * @param {number} value
 * @param {{mode: string, units: string, digits: number}} config
 * @param {Record<string, number>} widest - The most digits each group has
 *   had; kept by the caller, so a number that shrinks keeps its width
 *   (10, 09, 08) and the digits stay where they are.
 * @returns {{slots: object[], groups: object[]}}
 */
export function toSlots(value, config, widest) {
  const slots = []
  const groups = []
  const digitsOf = (number, unit, least) => {
    const width = Math.max(least, String(number).length, widest[unit] || 0)
    widest[unit] = width
    const text = String(number).padStart(width, '0')
    return [...text].map((ch, i) => ({ kind: 'digit', id: unit + (width - 1 - i), value: Number(ch), unit }))
  }
  if (config.mode === 'count') {
    const digits = digitsOf(Math.round(value), 'n', config.digits)
    const group = { unit: 'n', slots: [] }
    digits.forEach((digit, i) => {
      const fromRight = digits.length - i
      if (i > 0 && digits.length > 4 && fromRight % 3 === 0) group.slots.push({ kind: 'gap', id: 'gap' + fromRight, unit: 'n' })
      group.slots.push(digit)
    })
    groups.push(group)
  } else {
    const parts = timeParts(value, config.units)
    ;[...config.units].forEach((unit, i) => {
      const group = { unit, slots: [] }
      if (i > 0) group.before = { kind: 'sep', id: 'sep-' + unit, unit }
      group.slots.push(...digitsOf(parts[unit], unit, unit === 'd' ? 1 : 2))
      groups.push(group)
    })
  }
  for (const group of groups) {
    if (group.before) slots.push(group.before)
    slots.push(...group.slots)
  }
  return { slots, groups }
}

/** The value as a sentence, for those who don't see the shapes: «2 timer, 5 minutter og 30 sekunder», or for a clock «13:05». */
export function toText(value, config, lang = 'nb') {
  try {
    if (config.mode === 'count') return new Intl.NumberFormat(lang).format(Math.round(value))
    if (config.clock) {
      // A time of day is read as one: «13:05», not «13 timer og 5 minutter»
      const at = new Date(2000, 0, 1, 0, 0, value)
      // The seconds are said only when there are some: on the hour it is «13:00»
      return new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', second: config.units.includes('s') && value % 60 ? '2-digit' : undefined }).format(at)
    }
    const parts = timeParts(value, config.units)
    // Only the units there is something of: «5 minutter», not «5 minutter og 0 sekunder». Nothing at all is «0 sekunder».
    const some = [...config.units].filter((unit) => parts[unit] > 0)
    const texts = (some.length ? some : [config.units.at(-1)])
      .map((unit) => (unit === 'd' && daysIn(lang)
        ? `${new Intl.NumberFormat(lang).format(parts.d)} ${daysIn(lang)[parts.d === 1 ? 0 : 1]}`
        : new Intl.NumberFormat(lang, { style: 'unit', unit: UNIT_NAMES[unit], unitDisplay: 'long' }).format(parts[unit])))
    return new Intl.ListFormat(lang, { type: 'conjunction' }).format(texts)
  } catch {
    return String(value)
  }
}

/**
 * Whether a change of value is worth saying aloud to those who don't see
 * the counter. A screen reader that read every second would never stop, so
 * only these are said:
 *
 * - a value set by hand (a jump, or a count that only moves by hand);
 * - time: every hour, every ten minutes of the last hour, every minute of
 *   the last ten, and counting down also 30 and 10 seconds and the last five;
 * - a clock: every whole hour;
 * - a count that runs by itself: every tenth, and the last five before its
 *   end. One that ticks every ten seconds or slower says every value.
 *
 * @returns {false|'value'|'short'} 'short' is the bare number, for the last
 *   seconds, where a whole sentence would not be finished before the next
 */
export function milestone(value, previous, config) {
  if (previous === null || previous === undefined || value === previous) return false
  // A clock says the time on the hour, and nothing between
  if (config.clock) return value % 3600 === 0 ? 'value' : false
  if (Math.abs(value - previous) > config.step) return 'value'
  if (config.mode === 'count') {
    if (!config.interval || config.interval >= 10) return 'value'
    const left = config.end === null ? Infinity : Math.abs(value - config.end)
    return left <= 5 || Math.round(value) % 10 === 0 ? 'value' : false
  }
  if (config.direction === 'down') {
    if (value > 0 && value <= 5) return 'short'
    if (value === 30 || value === 10) return 'value'
  }
  if (value % 3600 === 0) return 'value'
  if (value < 3600 && value % 600 === 0) return 'value'
  return value <= 600 && value % 60 === 0 ? 'value' : false
}

/** The name of a unit, as a label under its digits: «timer», «minutter». */
export function unitLabel(unit, lang = 'nb', display = 'long') {
  if (!UNIT_NAMES[unit]) return ''
  if (unit === 'd' && daysIn(lang) && display === 'long') return daysIn(lang)[1]
  try {
    // Formats 2, to get the plural, and keeps what isn't the number
    return new Intl.NumberFormat(lang, { style: 'unit', unit: UNIT_NAMES[unit], unitDisplay: display })
      .formatToParts(2).filter((part) => part.type === 'unit').map((part) => part.value).join('').trim()
  } catch {
    return unit
  }
}

/** The value as plain digits, «02:05:30», for the fallback text. */
export function toPlain(slots) {
  return slots.map((slot) => (slot.kind === 'digit' ? slot.value : slot.kind === 'sep' ? ':' : ' ')).join('')
}
