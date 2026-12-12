/**
 * The Oslo colours and their shades, and the colour themes the counter
 * comes in. The ten brand colours are Punkt's `--pkt-color-brand-*-1000`.
 * Shades are made in the usual way: a colour
 * mixed towards white (lighten) or black (darken) in steps of 10 %.
 *
 * A shade is never a colour of its own. It is only a weaker turn of a main
 * colour that is already there: the background a little lighter for a card
 * or an unlit module, a second ink a little weaker than the first, the
 * greys between black and white. The design manual allows this for its six
 * strongest colours (dark blue, blue, dark green, green, yellow, red), down
 * to 50 %, always towards white.
 *
 * One thing here goes further than the manual: on the light backgrounds
 * (light beige, light blue, light green, white) `quiet` and `quieter` are
 * the background a little darker. The manual has no shade of a light
 * colour, and a card or an unlit module needs one.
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

/** A colour mixed `percent` of the way to white. */
export function lighten(hex, percent) {
  return toHex(channels(hex).map((v) => v + ((255 - v) * percent) / 100))
}

/** A colour mixed `percent` of the way to black. */
export function darken(hex, percent) {
  return toHex(channels(hex).map((v) => v * (1 - percent / 100)))
}

/**
 * A theme is one background and the colours that go with it. Which colours
 * go together is not made up here: each theme is one of the combinations
 * the design manual shows as going well together
 * (designmanual.oslo.kommune.no/farger, «fargekombinasjoner som harmonerer
 * godt»): the blues with each other and the beiges, the greens likewise,
 * red and yellow with the beiges and black, black with greys. Colours from
 * different families are not mixed.
 *
 * - `bg`: the background of the whole counter.
 * - `ink`: the main colour of the digits.
 * - `inks`: colours a digit may have; all are easy to read on `bg`
 *   (`inks[0]` is `ink`). They are colours of the theme's family, or where
 *   none of those can be read on the background, the main one a little
 *   weaker. Use them when a variant wants several colours.
 * - `colon`: the colour of the dots between hours, minutes and seconds.
 *   Never the digits' own. First choice is another of the family's own
 *   colours (the third blue on a blue theme, light beige on red); only
 *   where the family has none, as in black and white, a weaker shade of
 *   the digits' colour. It is chosen to go with the digits, not for its
 *   contrast, and on some themes it is fainter than the digits.
 * - `accents`: colours of the family for decoration only. Not all of them
 *   are readable on `bg`, so never draw a digit in them.
 * - `quiet`, `quieter`: shades of `bg`, one and two steps away from it. For
 *   things that should be there without shouting: an unlit module, the
 *   card behind a digit, the back of a flap.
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
    inks: [OSLO.blue, OSLO.lightBlue, OSLO.lightBeige],
    colon: OSLO.lightBlue,
    accents: [OSLO.lightBeige, OSLO.darkBeige, OSLO.lightBlue, OSLO.blue],
    quiet: lighten(OSLO.darkBlue, 10),
    quieter: lighten(OSLO.darkBlue, 20),
    text: OSLO.lightBlue,
    logo: 'lightBlue',
  },
  green: {
    title: 'Grønn',
    bg: OSLO.darkGreen,
    ink: OSLO.green,
    inks: [OSLO.green, OSLO.lightGreen, OSLO.lightBeige],
    colon: OSLO.lightGreen,
    accents: [OSLO.lightBeige, OSLO.darkBeige, OSLO.lightGreen, OSLO.green],
    quiet: lighten(OSLO.darkGreen, 10),
    quieter: lighten(OSLO.darkGreen, 20),
    text: OSLO.lightGreen,
    logo: 'lightGreen',
  },
  // Light beige with dark blue, and red and yellow about it
  beige: {
    title: 'Beige',
    bg: OSLO.lightBeige,
    ink: OSLO.darkBlue,
    inks: [OSLO.darkBlue, lighten(OSLO.darkBlue, 20), OSLO.darkBlue],
    colon: OSLO.red,
    accents: [OSLO.red, OSLO.yellow, OSLO.darkBeige],
    quiet: darken(OSLO.lightBeige, 10),
    quieter: darken(OSLO.lightBeige, 20),
    text: OSLO.darkBlue,
    logo: 'darkBlue',
  },
  // Red and yellow go with the beiges and with black, not with the blues
  red: {
    title: 'Rød',
    bg: OSLO.red,
    ink: OSLO.black,
    inks: [OSLO.black, lighten(OSLO.black, 15), OSLO.black],
    colon: OSLO.lightBeige,
    accents: [OSLO.lightBeige, OSLO.darkBeige],
    quiet: lighten(OSLO.red, 20),
    quieter: lighten(OSLO.red, 40),
    text: OSLO.black,
    logo: 'black',
  },
  yellow: {
    title: 'Gul',
    bg: OSLO.yellow,
    ink: OSLO.black,
    inks: [OSLO.black, lighten(OSLO.black, 20), OSLO.black],
    colon: OSLO.lightBeige,
    accents: [OSLO.lightBeige, OSLO.darkBeige],
    quiet: lighten(OSLO.yellow, 20),
    quieter: lighten(OSLO.yellow, 40),
    text: OSLO.black,
    logo: 'black',
  },
  lightBlue: {
    title: 'Lyseblå',
    bg: OSLO.lightBlue,
    ink: OSLO.darkBlue,
    inks: [OSLO.darkBlue, lighten(OSLO.darkBlue, 20), OSLO.darkBlue],
    colon: OSLO.blue,
    accents: [OSLO.blue, OSLO.darkBlue],
    quiet: darken(OSLO.lightBlue, 10),
    quieter: darken(OSLO.lightBlue, 20),
    text: OSLO.darkBlue,
    logo: 'darkBlue',
  },
  lightGreen: {
    title: 'Lysegrønn',
    bg: OSLO.lightGreen,
    ink: OSLO.darkGreen,
    inks: [OSLO.darkGreen, lighten(OSLO.darkGreen, 20), OSLO.darkGreen],
    colon: OSLO.green,
    accents: [OSLO.green, OSLO.darkGreen],
    quiet: darken(OSLO.lightGreen, 10),
    quieter: darken(OSLO.lightGreen, 20),
    text: OSLO.darkGreen,
    logo: 'darkGreen',
  },
  // Black and white, with the greys between them
  black: {
    title: 'Svart',
    bg: OSLO.black,
    ink: OSLO.white,
    inks: [OSLO.white, lighten(OSLO.black, 80), lighten(OSLO.black, 55)],
    colon: lighten(OSLO.black, 55),
    accents: [OSLO.white, lighten(OSLO.black, 70), lighten(OSLO.black, 50), lighten(OSLO.black, 30)],
    quiet: lighten(OSLO.black, 10),
    quieter: lighten(OSLO.black, 20),
    text: OSLO.white,
    logo: 'white',
  },
  white: {
    title: 'Hvit',
    bg: OSLO.white,
    ink: OSLO.black,
    inks: [OSLO.black, lighten(OSLO.black, 20), lighten(OSLO.black, 35)],
    colon: lighten(OSLO.black, 35),
    accents: [OSLO.black, lighten(OSLO.black, 30), lighten(OSLO.black, 55), lighten(OSLO.black, 75)],
    quiet: darken(OSLO.white, 10),
    quieter: darken(OSLO.white, 20),
    text: OSLO.black,
    logo: 'black',
  },
}

export const DEFAULT_THEME = 'blue'

export const themeOf = (name) => THEMES[name] || THEMES[DEFAULT_THEME]

/**
 * The six stripes of the rainbow flag, for the faces that are drawn in
 * them. These are the flag's own colours, not Oslo's, and they are shown
 * as they are on whatever background the theme has. Only on a dark
 * background are they lifted (RAINBOW_ON_DARK): there the flag's own blue
 * and purple could not be told from the background at all.
 */
export const RAINBOW = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#750787']

const luminance = (hex) => {
  const [r, g, b] = channels(hex).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** The contrast between two colours, from 1 (none) to 21, as WCAG counts it. */
export function contrast(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}

/** A colour moved away from a background, 10 % at a time, until it has the contrast shapes need (3:1). */
export function readable(colour, bg) {
  const shade = luminance(bg) < 0.25 ? lighten : darken
  for (let percent = 0; percent <= 90; percent += 10) {
    if (contrast(shade(colour, percent), bg) >= 3) return shade(colour, percent)
  }
  return shade(colour, 90)
}

/** The rainbow on a dark background: each stripe as light as it must be to show against Oslo's dark blue. */
export const RAINBOW_ON_DARK = RAINBOW.map((colour) => readable(colour, OSLO.darkBlue))

/**
 * The colour a tone has in a theme. A face names the tones of its cells
 * (faces.js): 'ink', 'ink2', 'ink3', 'colon', 'quiet', 'quieter', and 'r0'
 * to 'r5' for the stripes of the rainbow.
 */
export function toneColour(theme, tone = 'ink') {
  if (tone[0] === 'r') return (luminance(theme.bg) < 0.1 ? RAINBOW_ON_DARK : RAINBOW)[Number(tone.slice(1)) % RAINBOW.length]
  if (tone === 'ink2') return theme.inks[1] || theme.ink
  if (tone === 'ink3') return theme.inks[2] || theme.ink
  return theme[tone] || theme.ink
}
