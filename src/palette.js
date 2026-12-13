/**
 * The Oslo colours and the colour themes the counter comes in, after the
 * design manual (designmanual.oslo.kommune.no/farger). The ten brand colours
 * are Punkt's `--pkt-color-brand-*-1000`; with black and white they are the
 * only colours there are.
 *
 * Shades follow the manual too: the six strongest colours (dark blue, blue,
 * dark green, green, yellow, red) may be made lighter, towards white, down
 * to 50 %. The light colours are never graded, and nothing is made darker
 * (but for the shades of blue and green digits on their dark colour: deep()).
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

/*
 * The shades of the digits (`shades` and `toning` in a theme), by the
 * manual's rule where it can be: a strong colour made lighter towards
 * white, never more than half, a light colour as it is, nothing made
 * darker, and nothing mixed with another colour. One exception, chosen by
 * eye: blue on dark blue and green on dark green (see deep()).
 */

/**
 * A strong ink on its own dark colour (blue on dark blue, green on dark
 * green): the ink a little and a good deal deeper, turned towards the dark
 * colour, and the family's light colour; the toning from the light colour
 * down through the ink. Turned towards the dark colour, the ink is darker
 * than itself, which the manual does not have: only lighter turns towards
 * white. Lighter turns made the digits pale and flat, without the depth;
 * this is named in docs/visuell-identitet.md.
 */
const deep = (ink, light, dark) => ({ shades: [mix(ink, dark, 22), mix(ink, dark, 40), light], toning: [light, ink, mix(ink, dark, 22), mix(ink, dark, 40)] })

/** A dark ink on a light background: the ink made lighter towards white in three steps (`steps`, the smallest first); the toning from the ink up to the lightest. */
const lighter = (ink, [a, b, c]) => ({ shades: [lighten(ink, a), lighten(ink, c), lighten(ink, b)], toning: [ink, lighten(ink, a), lighten(ink, b), lighten(ink, c)] })

/** White on black: the greys, lighter turns of Oslo black, as in the manual's own pictures. */
const greysOnBlack = { shades: [lighten(OSLO.black, 78), lighten(OSLO.black, 60), lighten(OSLO.black, 65)], toning: [OSLO.white, lighten(OSLO.black, 78), lighten(OSLO.black, 65), lighten(OSLO.black, 60)] }

/** Light beige on black (the cards of red and yellow): dark beige, and greys. */
const beigeOnBlack = { shades: [OSLO.darkBeige, lighten(OSLO.black, 70), lighten(OSLO.black, 55)], toning: [OSLO.lightBeige, OSLO.darkBeige, lighten(OSLO.black, 70), lighten(OSLO.black, 55)] }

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
 *   black has no weaker turn in `inks` on red or yellow (it reads as dirt
 *   there in a whole digit; greys are only in `shades`, for single shapes).
 * - `shades`: three more colours for the digits of the faces that are
 *   coloured shape by shape in shades of the ink (Komposisjon, Kuler; the
 *   tones 'sh1' to 'sh3'): never alone what makes a digit readable, so they
 *   may be fainter than `inks`. A dark ink on a light background is made
 *   lighter in steps; white on black has greys; blue on dark blue and
 *   green on dark green are turned deeper towards the dark colour, with the
 *   light colour of the family (an exception to the manual, see deep()).
 *   On red and yellow, where the digits are black, they are greys: another
 *   exception, as the manual shows red and yellow with black only (see
 *   docs/visuell-identitet.md).
 * - `toning`: four colours for a digit coloured row by row from the top
 *   (tonedOf() in faces.js; the tones 't0' to 't3'): the one that stands
 *   out most against the background first.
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
 * - `quiet`: for what should be there without shouting, like an unlit
 *   segment or the digits above and below on a wheel. On a dark or strong
 *   background it is the background one step lighter; on a light one,
 *   another colour of the family.
 * - `quietSmall`: the same for small shapes (a module at rest in «Matrise»
 *   is a third of a module), which need a step more to be seen at all.
 * - `card`: the two colours of a card that folds: its upper half and its
 *   lower half. The upper is the lighter. Cards are always dark, as on a
 *   real board: on a dark background the background a little lighter, on a
 *   light or strong one the dark colour of the family (dark blue with the
 *   blues and beige, dark green with green, black with red, yellow and
 *   white).
 * - `onCard`: where the cards are not shades of the background: the
 *   colours the digits have on a card (`ink`, `inks`, `shades`, `toning`;
 *   a colour of the family other than the background's), and `colon` where
 *   the colon between the cards would otherwise have the digits' colour. What a face
 *   draws behind a digit is on a card the card a little lighter (flap.js).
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
    quietSmall: lighten(OSLO.darkBlue, 20),
    ...deep(OSLO.blue, OSLO.lightBlue, OSLO.darkBlue),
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
    quietSmall: lighten(OSLO.darkGreen, 20),
    ...deep(OSLO.green, OSLO.lightGreen, OSLO.darkGreen),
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
    ...lighter(OSLO.darkBlue, [12, 20, 28]),
    colon: OSLO.red,
    accents: [OSLO.red, OSLO.yellow, OSLO.darkBeige],
    accentText: null,
    quiet: OSLO.darkBeige,
    quietSmall: OSLO.darkBeige,
    card: [lighten(OSLO.darkBlue, 10), OSLO.darkBlue],
    // Light blue on the dark blue cards: red there is hard to read. The manual shows dark blue with light blue and the beiges
    onCard: { ink: OSLO.lightBlue, inks: [OSLO.lightBlue, OSLO.lightBeige, OSLO.red], 
      // Light blue on the dark blue cards: blues only, the strong blue made lighter in steps, and the strong blue itself
      shades: [lighten(OSLO.blue, 30), OSLO.blue, lighten(OSLO.blue, 15)], toning: [OSLO.lightBlue, lighten(OSLO.blue, 30), lighten(OSLO.blue, 15), OSLO.blue] },
    text: OSLO.darkBlue,
    logo: 'darkBlue',
  },
  // Red and yellow go with the beiges and with black, not with the blues
  red: {
    title: 'Rød',
    bg: OSLO.red,
    ink: OSLO.black,
    inks: [OSLO.black, OSLO.black, OSLO.black],
    ...lighter(OSLO.black, [15, 22, 30]),
    colon: OSLO.lightBeige,
    accents: [OSLO.lightBeige, OSLO.yellow, OSLO.darkBeige],
    accentText: null,
    quiet: lighten(OSLO.red, 20),
    quietSmall: lighten(OSLO.red, 40),
    card: [lighten(OSLO.black, 10), OSLO.black],
    onCard: { ink: OSLO.lightBeige, inks: [OSLO.lightBeige, OSLO.darkBeige, OSLO.yellow], colon: OSLO.black, ...beigeOnBlack },
    text: OSLO.black,
    logo: 'black',
  },
  yellow: {
    title: 'Gul',
    bg: OSLO.yellow,
    ink: OSLO.black,
    inks: [OSLO.black, OSLO.black, OSLO.black],
    ...lighter(OSLO.black, [15, 22, 30]),
    colon: OSLO.red,
    accents: [OSLO.red, OSLO.lightBeige, OSLO.darkBeige],
    accentText: null,
    quiet: lighten(OSLO.yellow, 40),
    quietSmall: lighten(OSLO.yellow, 40),
    card: [lighten(OSLO.black, 10), OSLO.black],
    onCard: { ink: OSLO.lightBeige, inks: [OSLO.lightBeige, OSLO.darkBeige, OSLO.red], ...beigeOnBlack },
    text: OSLO.black,
    logo: 'black',
  },
  lightBlue: {
    title: 'Lyseblå',
    bg: OSLO.lightBlue,
    ink: OSLO.darkBlue,
    inks: [OSLO.darkBlue, lighten(OSLO.darkBlue, 35), OSLO.darkBlue],
    ...lighter(OSLO.darkBlue, [12, 20, 28]),
    colon: OSLO.red,
    accents: [OSLO.red, OSLO.blue],
    accentText: null,
    quiet: lighten(OSLO.blue, 25),
    quietSmall: lighten(OSLO.blue, 15),
    card: [lighten(OSLO.darkBlue, 10), OSLO.darkBlue],
    onCard: { ink: OSLO.blue, inks: [OSLO.blue, OSLO.lightBlue, OSLO.red], ...deep(OSLO.blue, OSLO.lightBlue, OSLO.darkBlue) },
    text: OSLO.darkBlue,
    logo: 'darkBlue',
  },
  lightGreen: {
    title: 'Lysegrønn',
    bg: OSLO.lightGreen,
    ink: OSLO.darkGreen,
    inks: [OSLO.darkGreen, lighten(OSLO.darkGreen, 30), OSLO.darkGreen],
    ...lighter(OSLO.darkGreen, [12, 20, 28]),
    colon: OSLO.yellow,
    accents: [OSLO.yellow, OSLO.green],
    accentText: null,
    quiet: lighten(OSLO.green, 35),
    quietSmall: lighten(OSLO.green, 25),
    card: [lighten(OSLO.darkGreen, 10), OSLO.darkGreen],
    onCard: { ink: OSLO.green, inks: [OSLO.green, OSLO.lightGreen, OSLO.yellow], ...deep(OSLO.green, OSLO.lightGreen, OSLO.darkGreen) },
    text: OSLO.darkGreen,
    logo: 'darkGreen',
  },
  // Black and white, with the greys between them
  black: {
    title: 'Svart',
    bg: OSLO.black,
    ink: OSLO.white,
    inks: [OSLO.white, lighten(OSLO.black, 65), lighten(OSLO.black, 65)],
    ...greysOnBlack,
    colon: lighten(OSLO.black, 55),
    accents: [OSLO.white, lighten(OSLO.black, 70), lighten(OSLO.black, 50), lighten(OSLO.black, 30)],
    accentText: null,
    quiet: lighten(OSLO.black, 10),
    quietSmall: lighten(OSLO.black, 20),
    card: [lighten(OSLO.black, 20), lighten(OSLO.black, 10)],
    text: OSLO.white,
    logo: 'white',
  },
  white: {
    title: 'Hvit',
    bg: OSLO.white,
    ink: OSLO.black,
    inks: [OSLO.black, lighten(OSLO.black, 30), lighten(OSLO.black, 30)],
    ...lighter(OSLO.black, [22, 30, 40]),
    colon: lighten(OSLO.black, 35),
    accents: [OSLO.black, lighten(OSLO.black, 30), lighten(OSLO.black, 55), lighten(OSLO.black, 75)],
    accentText: null,
    quiet: lighten(OSLO.black, 82),
    quietSmall: lighten(OSLO.black, 75),
    card: [lighten(OSLO.black, 10), OSLO.black],
    onCard: { ink: OSLO.white, inks: [OSLO.white, lighten(OSLO.black, 65), lighten(OSLO.black, 65)], ...greysOnBlack },
    text: OSLO.black,
    logo: 'black',
  },
}

export const DEFAULT_THEME = 'blue'

/** Whether there is a theme of that name. (Not `THEMES[name]`: every object has a `constructor`.) */
export const isTheme = (name) => Object.hasOwn(THEMES, String(name))

export const themeOf = (name) => THEMES[isTheme(name) ? name : DEFAULT_THEME]

/**
 * The colours of the rainbow, for digits that are drawn in them (rainbowOf()
 * in faces.js says which a row gets): red, orange, yellow, green, blue,
 * indigo, violet, in the colours the rainbow flag is printed in, and last
 * turquoise, which digits of eight rows have between green and blue. One
 * set for every height, so a tall digit and a low one are in the same
 * rainbow. They are not Oslo's colours, and they are shown exactly as they
 * are on whatever background the theme has: none of them is changed to be
 * seen better, so some are faint on some backgrounds.
 */
export const RAINBOW = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#24408e', '#750787', '#00c0c0']

const luminance = (hex) => {
  const [r, g, b] = channels(hex).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * The contrast between two colours, from 1 (none) to 21, as WCAG counts it.
 * Never a way to find colours that go together (those are the design
 * manual's): a way to check, afterwards, that what was chosen can be read.
 * The tests do, for every theme.
 */
export function contrast(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}

/**
 * The colour a tone has in a theme. A face names the tones of its cells
 * (faces.js): 'ink', 'ink2', 'ink3', 'sh1' to 'sh3' (`shades`), 'colon',
 * 'quiet', 'r0' to 'r7' for the colours of the rainbow (the places in
 * RAINBOW), and 't0' to 't3' for the toning from the top (`toning`).
 */
export function toneColour(theme, tone = 'ink') {
  // The rainbow's colours are exact, whatever the background
  if (tone[0] === 'r') return RAINBOW[Number(tone.slice(1)) % RAINBOW.length]
  if (tone === 'ink2') return theme.inks[1] || theme.ink
  if (tone === 'ink3') return theme.inks[2] || theme.ink
  if (/^sh[1-3]$/.test(tone)) return theme.shades?.[Number(tone[2]) - 1] || theme.ink
  if (/^t[0-3]$/.test(tone)) return theme.toning?.[Number(tone[1])] || theme.ink
  return theme[tone] || theme.ink
}
