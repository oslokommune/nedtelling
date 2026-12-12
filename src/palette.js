/**
 * The Oslo colours and the colour themes the counter comes in, after the
 * design manual (designmanual.oslo.kommune.no/farger). The ten brand colours
 * are Punkt's `--pkt-color-brand-*-1000`; with black and white they are the
 * only colours there are.
 *
 * Shades follow the manual too: the six strongest colours (dark blue, blue,
 * dark green, green, yellow, red) may be made lighter, towards white, down
 * to 50 %. The light colours are never graded, and nothing is made darker.
 * So where a dark or strong background has a lighter shade of itself behind
 * the digits, a light background has another colour of its family there:
 * blue on light blue and green on light green (which may be made lighter
 * in turn), and dark beige on light beige. Black
 * has its greys, as in the manual's own pictures.
 */

export const OSLO = {
  darkBlue: '#2a2859',
  blue: '#6fe9ff',
  lightBlue: '#b3f5ff',
  darkGreen: '#034b45',
  green: '#43f8b6',
  lightGreen: '#c7f6c9',
  yellow: '#f9c66b',
  red: '#ff8274',
  lightBeige: '#f8f0dd',
  darkBeige: '#d0bfae',
  black: '#2c2c2c',
  white: '#ffffff',
}

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const toHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')

/** A colour mixed `percent` of the way to another. */
export function mix(hex, other, percent) {
  const to = channels(other)
  return toHex(channels(hex).map((v, i) => v + ((to[i] - v) * percent) / 100))
}

/** A colour mixed `percent` of the way to white. */
export const lighten = (hex, percent) => mix(hex, OSLO.white, percent)

/**
 * A theme is one background and the colours that go with it. Which colours
 * go together is not made up here: each theme is one of the combinations
 * the design manual shows as going well together
 * (designmanual.oslo.kommune.no/farger, «fargekombinasjoner som harmonerer
 * godt»): the blues with each other and the beiges, the greens likewise,
 * red and yellow with the beiges and black, black with greys. That family
 * is the background and the digits.
 *
 * On top of it each theme has one accent, a colour from outside the family
 * that gives it life: yellow on the dark blue and the greens, red on light
 * beige, light blue and yellow, light beige on red. The accent is for small
 * things (the colon, decoration, text where it can be read), never for the
 * digits unless it is as easy to read as they are. Red and green are not
 * put together.
 *
 * - `bg`: the background of the whole counter.
 * - `ink`: the main colour of the digits.
 * - `inks`: colours a digit may have; all are easy to read on `bg`
 *   (`inks[0]` is `ink`). They are colours of the theme's family and its
 *   accent where those can be read; otherwise the main one clearly weaker
 *   (a third weaker, so it is seen as meant), or simply the main one again:
 *   black has no weaker turn that does not look like dirt on red or yellow.
 * - `colon`: the colour of the dots between hours, minutes and seconds.
 *   Never the digits' own: the theme's accent, or in black and white a
 *   grey. It is chosen to go with the digits, not for its contrast, and on
 *   some themes it is fainter than the digits.
 * - `accents`: colours for decoration only, the accent first. Not all of
 *   them are readable on `bg`, so never draw a digit in them.
 * - `accentText`: the accent as a colour for text, for a heading and labels
 *   that should stand out (`accent` on the counter), or null where the
 *   accent cannot be read as text on the background: then the text keeps
 *   its own colour. Yellow reads well on dark blue and dark green; red on
 *   a light background, or light beige on red, does not.
 * - `quiet`, `quieter`: for things that should be there without shouting,
 *   like an unlit module or the digits above and below on a wheel. On a
 *   dark or strong background they are the background one and two steps
 *   lighter; on a light one, another colour of the family.
 * - `card`: the two colours of a card that folds: its upper half and its
 *   lower half. The upper is the lighter. Cards are always dark, as on a
 *   real board: on a dark background the background a little lighter, on a
 *   light or strong one the dark colour of the family (dark blue with the
 *   blues and beige, dark green with green, black with red, yellow and
 *   white).
 * - `onCard`: where the cards are not shades of the background: the
 *   colours the digits have on a card (`ink`, `inks`; a colour of the
 *   family other than the background's), `bg` for what the card counts as
 *   (so the rainbow is lifted as on a dark background), `back` for what a
 *   face draws behind a digit there, and `colon` where the colon between
 *   the cards would otherwise have the digits' colour.
 * - `text`: the colour of labels set in Oslo Sans.
 * - `logo`: which of the Oslo logos in logos.js goes on this background.
 *   The design manual says a light logo on a dark background and a dark one
 *   on the lighter colours; light blue only on dark blue and light green
 *   only on dark green.
 */
export const THEMES = {
  blue: {
    title: 'Blå',
    bg: OSLO.darkBlue,
    ink: OSLO.blue,
    inks: [OSLO.blue, OSLO.lightBlue, OSLO.yellow],
    colon: OSLO.yellow,
    accents: [OSLO.yellow, OSLO.lightBeige, OSLO.darkBeige],
    accentText: OSLO.yellow,
    quiet: lighten(OSLO.darkBlue, 10),
    quieter: lighten(OSLO.darkBlue, 20),
    card: [lighten(OSLO.darkBlue, 20), lighten(OSLO.darkBlue, 10)],
    text: OSLO.lightBlue,
    logo: 'lightBlue',
  },
  green: {
    title: 'Grønn',
    bg: OSLO.darkGreen,
    ink: OSLO.green,
    inks: [OSLO.green, OSLO.lightGreen, OSLO.yellow],
    colon: OSLO.yellow,
    accents: [OSLO.yellow, OSLO.lightBeige, OSLO.darkBeige],
    accentText: OSLO.yellow,
    quiet: lighten(OSLO.darkGreen, 10),
    quieter: lighten(OSLO.darkGreen, 20),
    card: [lighten(OSLO.darkGreen, 20), lighten(OSLO.darkGreen, 10)],
    text: OSLO.lightGreen,
    logo: 'lightGreen',
  },
  // Light beige with dark blue, and red and yellow about it
  beige: {
    title: 'Beige',
    bg: OSLO.lightBeige,
    ink: OSLO.darkBlue,
    inks: [OSLO.darkBlue, lighten(OSLO.darkBlue, 30), OSLO.darkBlue],
    colon: OSLO.red,
    accents: [OSLO.red, OSLO.yellow, OSLO.darkBeige],
    accentText: null,
    quiet: OSLO.darkBeige,
    quieter: OSLO.darkBeige,
    card: [lighten(OSLO.darkBlue, 10), OSLO.darkBlue],
    // Light blue on the dark blue cards: red there is hard to read. The manual shows dark blue with light blue and the beiges
    onCard: { bg: OSLO.darkBlue, ink: OSLO.lightBlue, inks: [OSLO.lightBlue, OSLO.lightBeige, OSLO.red], back: lighten(OSLO.darkBlue, 20) },
    text: OSLO.darkBlue,
    logo: 'darkBlue',
  },
  // Red and yellow go with the beiges and with black, not with the blues
  red: {
    title: 'Rød',
    bg: OSLO.red,
    ink: OSLO.black,
    inks: [OSLO.black, OSLO.black, OSLO.black],
    colon: OSLO.lightBeige,
    accents: [OSLO.lightBeige, OSLO.yellow, OSLO.darkBeige],
    accentText: null,
    quiet: lighten(OSLO.red, 20),
    quieter: lighten(OSLO.red, 40),
    card: [lighten(OSLO.black, 10), OSLO.black],
    onCard: { bg: OSLO.black, ink: OSLO.lightBeige, inks: [OSLO.lightBeige, OSLO.darkBeige, OSLO.yellow], colon: OSLO.black, back: lighten(OSLO.black, 20) },
    text: OSLO.black,
    logo: 'black',
  },
  yellow: {
    title: 'Gul',
    bg: OSLO.yellow,
    ink: OSLO.black,
    inks: [OSLO.black, OSLO.black, OSLO.black],
    colon: OSLO.red,
    accents: [OSLO.red, OSLO.lightBeige, OSLO.darkBeige],
    accentText: null,
    quiet: lighten(OSLO.yellow, 40),
    quieter: lighten(OSLO.yellow, 40),
    card: [lighten(OSLO.black, 10), OSLO.black],
    onCard: { bg: OSLO.black, ink: OSLO.lightBeige, inks: [OSLO.lightBeige, OSLO.darkBeige, OSLO.red], back: lighten(OSLO.black, 20) },
    text: OSLO.black,
    logo: 'black',
  },
  lightBlue: {
    title: 'Lyseblå',
    bg: OSLO.lightBlue,
    ink: OSLO.darkBlue,
    inks: [OSLO.darkBlue, lighten(OSLO.darkBlue, 35), OSLO.darkBlue],
    colon: OSLO.red,
    accents: [OSLO.red, OSLO.blue],
    accentText: null,
    quiet: lighten(OSLO.blue, 25),
    quieter: lighten(OSLO.blue, 15),
    card: [lighten(OSLO.darkBlue, 10), OSLO.darkBlue],
    onCard: { bg: OSLO.darkBlue, ink: OSLO.blue, inks: [OSLO.blue, OSLO.lightBlue, OSLO.red], back: lighten(OSLO.darkBlue, 20) },
    text: OSLO.darkBlue,
    logo: 'darkBlue',
  },
  lightGreen: {
    title: 'Lysegrønn',
    bg: OSLO.lightGreen,
    ink: OSLO.darkGreen,
    inks: [OSLO.darkGreen, lighten(OSLO.darkGreen, 30), OSLO.darkGreen],
    colon: OSLO.yellow,
    accents: [OSLO.yellow, OSLO.green],
    accentText: null,
    quiet: lighten(OSLO.green, 35),
    quieter: lighten(OSLO.green, 25),
    card: [lighten(OSLO.darkGreen, 10), OSLO.darkGreen],
    onCard: { bg: OSLO.darkGreen, ink: OSLO.green, inks: [OSLO.green, OSLO.lightGreen, OSLO.yellow], back: lighten(OSLO.darkGreen, 20) },
    text: OSLO.darkGreen,
    logo: 'darkGreen',
  },
  // Black and white, with the greys between them
  black: {
    title: 'Svart',
    bg: OSLO.black,
    ink: OSLO.white,
    inks: [OSLO.white, lighten(OSLO.black, 65), lighten(OSLO.black, 65)],
    colon: lighten(OSLO.black, 55),
    accents: [OSLO.white, lighten(OSLO.black, 70), lighten(OSLO.black, 50), lighten(OSLO.black, 30)],
    accentText: null,
    quiet: lighten(OSLO.black, 10),
    quieter: lighten(OSLO.black, 20),
    card: [lighten(OSLO.black, 20), lighten(OSLO.black, 10)],
    text: OSLO.white,
    logo: 'white',
  },
  white: {
    title: 'Hvit',
    bg: OSLO.white,
    ink: OSLO.black,
    inks: [OSLO.black, lighten(OSLO.black, 30), lighten(OSLO.black, 30)],
    colon: lighten(OSLO.black, 35),
    accents: [OSLO.black, lighten(OSLO.black, 30), lighten(OSLO.black, 55), lighten(OSLO.black, 75)],
    accentText: null,
    quiet: lighten(OSLO.black, 82),
    quieter: lighten(OSLO.black, 75),
    card: [lighten(OSLO.black, 10), OSLO.black],
    onCard: { bg: OSLO.black, ink: OSLO.white, inks: [OSLO.white, lighten(OSLO.black, 65), lighten(OSLO.black, 65)], back: lighten(OSLO.black, 20) },
    text: OSLO.black,
    logo: 'black',
  },
}

export const DEFAULT_THEME = 'blue'

export const themeOf = (name) => THEMES[name] || THEMES[DEFAULT_THEME]

/**
 * The colours of the rainbow, for digits that are drawn in them (rainbowOf()
 * in faces.js says which a row gets). First the seven of the rainbow: red,
 * orange, yellow, green, blue, indigo, violet; without indigo they are the
 * six stripes of the rainbow flag as it is flown today. Then the eight of
 * the first rainbow flag, from 1978: hot pink, red, orange, yellow, green,
 * turquoise, indigo, violet, in the colour codes of the Gilbert Baker
 * Foundation (gilbertbaker.com/rainbow-flag-color-meanings). They are not Oslo's colours, and they are shown
 * as they are on whatever background the theme has. The one exception is a
 * colour that could not be told from a dark background at all (indigo on
 * dark blue): it is made just light enough to be seen (seenOn()).
 */
export const RAINBOW = [
  '#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#24408e', '#750787',
  '#d6006e', '#e4002b', '#fe5000', '#ffcd00', '#00843d', '#009aa6', '#003da5', '#a634b2',
]

const luminance = (hex) => {
  const [r, g, b] = channels(hex).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** The contrast between two colours, from 1 (none) to 21, as WCAG counts it. */
export function contrast(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}

/** A colour as hue (0 to 360), saturation and lightness (0 to 1), and back. */
function toHsl(hex) {
  const [r, g, b] = channels(hex).map((v) => v / 255)
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
  const l = (max + min) / 2
  if (!d) return [0, 0, l]
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l]
}
function fromHsl(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60) % 6]
  return toHex([r, g, b].map((v) => (v + m) * 255))
}

/** The least contrast a colour of the rainbow must have against a dark background to be seen there at all. */
const SEEN = 1.6

/**
 * A colour as it is, if it can be seen against a dark background; if not,
 * made lighter, a little at a time, until it can. Only its lightness is
 * raised, and no more than it takes: the hue and the strength of the colour
 * are kept. Of the rainbow's colours it is indigo, and on some backgrounds
 * violet, that need it; the others are shown as they are.
 */
export function seenOn(colour, bg) {
  const [h, s, l] = toHsl(colour)
  for (let lighter = l; lighter < 0.95; lighter += 0.01) {
    const tried = lighter === l ? colour : fromHsl(h, s, lighter)
    if (contrast(tried, bg) >= SEEN) return tried
  }
  return fromHsl(h, s, 0.95)
}

/**
 * The colour a tone has in a theme. A face names the tones of its cells
 * (faces.js): 'ink', 'ink2', 'ink3', 'colon', 'quiet', 'quieter', and 'r0'
 * to 'r14' for the colours of the rainbow (the places in RAINBOW).
 */
export function toneColour(theme, tone = 'ink') {
  if (tone[0] === 'r') {
    const colour = RAINBOW[Number(tone.slice(1)) % RAINBOW.length]
    // As it is, except where it could not be told from a dark background
    return luminance(theme.bg) < 0.1 ? seenOn(colour, theme.bg) : colour
  }
  if (tone === 'ink2') return theme.inks[1] || theme.ink
  if (tone === 'ink3') return theme.inks[2] || theme.ink
  return theme[tone] || theme.ink
}
