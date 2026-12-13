// The drafts in lab-faces.js: 0 to 9, and a time as it would stand on a
// screen, in any theme and with the shades coloured in different ways.
import { SETS } from '/demo/lab-faces.js'
import { OSLO, THEMES, isTheme, mix, lighten, contrast } from '/src/palette.js'

const params = new URLSearchParams(location.search)
let themeName = isTheme(params.get('farge')) ? params.get('farge') : 'blue'

/** Ways to colour the shapes, all in shades of the digits' own colour. */
const TONES = {
  mosaikk: { title: 'Nyanser på måfå', tone: (c) => shuffled(c) },
  toning: { title: 'Toning ovenfra', tone: (c, h, pal) => pal.ramp[[0, 1, 1, 2, 3][Math.min(4, Math.floor(((c.y + c.size / 2) / h) * 5))]] },
}
/** A shade by place. */
const shuffled = (c) => ['ink', 's1', 'ink', 's2', 'hi', 'ink', 's1'][hash(c.x, c.y) % 7]

let behind = params.get('bak') === '1'
// What the big line shows: a time, or any digits to look at closely
const big = /^[0-9:]{1,8}$/.test(params.get('tekst') ?? '') ? params.get('tekst') : '23:59'
// A picture for slides: one set (`sett`), filling the window, without the controls
const picture = params.get('bilde') === '1'
const only = SETS.find((set) => set.id === params.get('sett'))
if (picture) document.documentElement.classList.add('lab-picture')
let toneName = Object.hasOwn(TONES, params.get('nyanse')) ? params.get('nyanse') : 'mosaikk'

/** A small hash of a place, the same in every digit, so a module keeps its shade when the digit changes. */
function hash(x, y) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return Math.floor(Math.abs(n - Math.trunc(n)) * 1000)
}

/**
 * Shades chosen by hand where the ones worked out below are too few:
 * - red and yellow: greys, black made lighter towards white (as the manual shows black with its greys), so the black
 *   digits get some play; the lightest still reads on red
 * - light blue and light green: the dark colour of the family made lighter towards white, in three steps up to 28 %
 *   (more turns dark blue grey and lilac). The strong colours (blue, green) were tried: on the light background they
 *   all but vanish
 */
const greys = { s1: lighten(OSLO.black, 15), hi: lighten(OSLO.black, 22), s2: lighten(OSLO.black, 30), ramp: ['ink', 's1', 'hi', 's2'] }
const darks = (dark) => ({ s1: lighten(dark, 12), hi: lighten(dark, 20), s2: lighten(dark, 28), ramp: ['ink', 's1', 'hi', 's2'] })
const SHADES = { red: greys, yellow: greys, lightBlue: darks(OSLO.darkBlue), lightGreen: darks(OSLO.darkGreen) }

/** The theme's colours, and shades of its ink: weaker turns towards the background, and its second ink. */
function colours(name) {
  const t = THEMES[name]
  if (SHADES[name]) return { bg: t.bg, colon: t.colon, ink: t.ink, ...SHADES[name] }
  const pal = { bg: t.bg, colon: t.colon, ink: t.ink, hi: t.inks[1], s1: mix(t.ink, t.bg, 22), s2: mix(t.ink, t.bg, 40) }
  // For the toning: the shades from the one that stands out most against the background to the one that stands out least
  // On a dark background the second ink is the family's lighter colour and leads; on a light one it is turned towards white,
  // not towards the background, and would slip in another hue, so there the ramp is the ink towards the background only
  const dark = contrast(t.bg, '#ffffff') > contrast(t.bg, '#000000')
  pal.s3 = mix(t.ink, t.bg, 55)
  pal.ramp = (dark ? ['hi', 'ink', 's1', 's2'] : ['ink', 's1', 's2', 's3']).sort((a, b) => contrast(pal[b], pal.bg) - contrast(pal[a], pal.bg))
  return pal
}

const NS = 'http://www.w3.org/2000/svg'
const el = (name, attrs) => {
  const node = document.createElementNS(NS, name)
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v)
  return node
}

function shapeEl(c, fill) {
  const { x, y, size: s } = c
  if (c.shape === 'circle') return el('circle', { cx: x + s / 2, cy: y + s / 2, r: s / 2, fill })
  if (c.shape === 'square') return el('rect', { x, y, width: s, height: s, fill })
  // An angle lacking its top right quarter, turned
  const h = s / 2
  return el('path', { d: `M${x} ${y}h${h}v${h}h${h}v${h}h${-s}z`, fill, transform: `rotate(${c.turn * 90} ${x + h} ${y + h})` })
}

/** The digit in Oslo Sans, where the fit put it, as a faint outline under the shapes. */
function typeBehind(set, d, pal) {
  const { dx, dy, sx } = set.place(d)
  // Measured at a hundred times the size, for precision
  const ctx = document.createElement('canvas').getContext('2d')
  const size = set.h / 0.75
  ctx.font = `${set.weight} ${size * 100}px "Oslo Sans"`
  const b = ctx.measureText(String(d))
  const inkW = (b.actualBoundingBoxLeft + b.actualBoundingBoxRight) / 100
  const x = (set.w - inkW * sx) / 2 + (b.actualBoundingBoxLeft / 100) * sx + dx
  const t = el('text', { x: 0, y: 0, transform: `translate(${x} ${set.h + dy}) scale(${sx} 1)`, 'font-size': size, 'font-family': 'Oslo Sans', 'font-weight': set.weight, fill: 'none', stroke: pal.colon, 'stroke-width': 0.12 })
  t.textContent = String(d)
  return t
}

/** A line of characters (digits and ':') as SVG, `m` pixels to a module. */
function line(set, text, pal, m) {
  const gap = Math.max(1, Math.round(set.w / 3))
  const chars = [...text]
  const dot = set.dot ?? Math.max(1, Math.round(set.h / 6))
  const widthOf = (ch) => (ch === ':' ? dot : set.w)
  const across = chars.reduce((sum, ch, i) => sum + widthOf(ch) + (i ? gap : 0), 0)
  const svg = el('svg', { viewBox: `0 0 ${across} ${set.h}`, width: across * m, height: set.h * m, 'aria-hidden': 'true' })
  let x0 = 0
  for (const ch of chars) {
    const g = el('g', { transform: `translate(${x0} 0)` })
    if (ch === ':') {
      const d = widthOf(ch)
      const high = Math.floor((set.h - d) / 3)
      for (const y of [high, set.h - d - high]) g.append(shapeEl({ x: 0, y, size: d, shape: 'square' }, pal.colon))
    } else {
      if (behind && set.place) g.append(typeBehind(set, Number(ch), pal))
      const cells = set.digit(Number(ch))
      for (const c of cells) g.append(shapeEl(c, pal[TONES[toneName].tone(c, set.h, pal)]))
      if (behind && set.place) g.append(g.querySelector('text'))
    }
    svg.append(g)
    x0 += widthOf(ch) + gap
  }
  return svg
}

function buttons(holder, entries, current, choose) {
  holder.replaceChildren(...entries.map(([id, title]) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = `pkt-btn pkt-btn--xsmall ${id === current ? 'pkt-btn--primary' : 'pkt-btn--secondary'}`
    b.setAttribute('aria-pressed', String(id === current))
    b.innerHTML = `<span class="pkt-btn__text">${title}</span>`
    b.addEventListener('click', () => choose(id))
    return b
  }))
}

function remember() {
  const q = new URLSearchParams({ farge: themeName, nyanse: toneName, bak: behind ? '1' : '0', ...(big === '23:59' ? {} : { tekst: big }), ...(picture ? { bilde: '1', sett: (only ?? SETS[0]).id } : {}) })
  history.replaceState(null, '', `/nye-siffer?${q}`)
  draw()
}

function draw() {
  buttons(document.getElementById('themes'), Object.entries(THEMES).map(([id, t]) => [id, t.title]), themeName, (id) => { themeName = id; remember() })
  buttons(document.getElementById('behind'), [['0', 'Bare formene'], ['1', 'Vis Oslo Sans oppå']], behind ? '1' : '0', (id) => { behind = id === '1'; remember() })
  buttons(document.getElementById('tones'), Object.entries(TONES).map(([id, t]) => [id, t.title]), toneName, (id) => { toneName = id; remember() })
  const pal = colours(themeName)
  const sets = document.getElementById('sets')
  const width = picture ? innerWidth * 0.84 : Math.min(sets.clientWidth, 1280) - 48
  sets.replaceChildren(...(picture ? [only ?? SETS[0]] : SETS).map((set, i) => {
    const fig = document.createElement('figure')
    fig.className = 'digits-set'
    const panel = document.createElement('div')
    panel.className = 'lab-panel'
    panel.style.setProperty('--bg', pal.bg)
    const gap = Math.max(1, Math.round(set.w / 3))
    const chars = [...big]
    const colons = chars.filter((ch) => ch === ':').length
    const across = (chars.length - colons) * set.w + (chars.length - 1) * gap + colons * Math.max(1, Math.round(set.h / 6))
    // In a picture both lines fit the window's height too: the digits a fifth of it, the time as big as is left
    const small = Math.floor(Math.min(width / (10 * set.w + 9 * gap), picture ? (innerHeight * 0.2) / set.h : Infinity))
    const large = Math.floor(Math.min((width * Math.min(1, 0.155 * chars.length)) / across, picture ? (innerHeight * 0.66 - small * set.h) / set.h : Infinity))
    panel.append(line(set, '0123456789', pal, small))
    panel.append(line(set, big, pal, large))
    const cap = document.createElement('figcaption')
    cap.className = 'pkt-txt-16'
    cap.innerHTML = '<strong></strong><span></span>'
    cap.querySelector('strong').textContent = `${i + 1}. ${set.title}`
    cap.querySelector('span').textContent = set.how
    fig.append(panel, cap)
    return fig
  }))
}

document.fonts.load('500 100px "Oslo Sans"').then(() => document.fonts.ready).then(draw)
let timer
addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(draw, 150) })
