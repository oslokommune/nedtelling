// The app: one counter that fills the window, and one menu, a line along
// the bottom. To the left three sheets of settings, which open over the
// line; in the middle what runs the counter (start, reset, a little more or
// less); to the right what is done with the whole of it (download, copy the
// link, fullscreen). The menu comes when the mouse moves, a key is pressed
// or the screen is touched, and goes away again.
//
// What is chosen is kept after the # of the address (and in the browser's
// storage), so a link or a reload shows the same counter again:
//   #teller=ned&start=900&tittel=Pause
//
// tools/build-app.mjs makes one file of this page: dist/nedtelling.html.
import { OsloCounter } from '../src/oslo-counter.js'
import { FACES, rainbowOf, tonedOf } from '../src/faces.js'
import { THEMES, isTheme } from '../src/palette.js'
import { drawFace } from '../src/face-preview.js'

const $ = (id) => document.getElementById(id)
const counter = $('counter')
const menu = $('menu')
const variants = OsloCounter.variants
const SHEETS = ['count', 'look', 'text']

/** How long nothing is touched before the menu goes away. */
const IDLE_MS = 2000
/** How long after a press outside the menu a change of focus is still that press, and does not bring the menu back. */
const AWAY_MS = 700
/** How long «Kopiert» stands on the button. */
const COPIED_MS = 2500
/** The air a face has round its digits on its button, across and down, in pixels. */
const PICK_AIR = { across: 24, down: 20 }
const STORE = 'nedtelling'

/** The kinds of counter, and what a count starts with when its kind is chosen. */
const TYPES = {
  ned: { title: 'Nedtelling' },
  opp: { title: 'Stoppeklokke' },
  til: { title: 'Nedtelling til et tidspunkt' },
  klokke: { title: 'Klokke' },
  'tall-ned': { title: 'Antall', count: 10, interval: '1' },
  'tall-opp': { title: 'Antall', count: 0, interval: '' },
}
const UNITS = [
  ['', 'Det som passer'], ['dhms', 'Dager, timer, minutter, sekunder'], ['hms', 'Timer, minutter, sekunder'], ['ms', 'Minutter, sekunder'],
  ['s', 'Sekunder'], ['dhm', 'Dager, timer, minutter'], ['hm', 'Timer, minutter'], ['m', 'Minutter'], ['d', 'Dager'],
]
const PADDINGS = [['0', 'Ingen'], ['5', 'Litt'], ['10', 'Middels'], ['20', 'Mye'], ['30', 'Veldig mye']]
const INTERVALS = [['', 'Nei, bare med knappene'], ['1', 'Hvert sekund'], ['2', 'Hvert 2. sekund'], ['5', 'Hvert 5. sekund'], ['10', 'Hvert 10. sekund'], ['60', 'Hvert minutt']]
/** The look of a plain address: the quiet one, digits in Oslo Sans that change without motion. */
const DEFAULT_VARIANT = 'still'
const DEFAULT_FACE = 'oslo-sans'
const PRESETS = [[60, '1 min'], [300, '5 min'], [600, '10 min'], [900, '15 min'], [1800, '30 min'], [3600, '1 time']]

/** Midnight at the next turn of the year, as a datetime-local value. */
const nextNewYear = () => `${new Date().getFullYear() + 1}-01-01T00:00`
const has = (choices, value) => choices.some(([id]) => id === value)
/** What is typed where a number goes, as a whole number that is not below zero. */
const whole = (text) => Math.max(0, Math.round(Number(text) || 0))

/** What is chosen, from the text after the # of an address. Anything missing or wrong is the default. */
function read(text) {
  const q = new URLSearchParams(text)
  // (Object.hasOwn, not TYPES[…]: every object has a `constructor`)
  const type = Object.hasOwn(TYPES, q.get('teller') || '') ? q.get('teller') : 'ned'
  const start = (fallback) => (q.has('start') && Number.isFinite(Number(q.get('start'))) ? whole(q.get('start')) : fallback)
  const tempo = q.get('tempo') === '0' ? '' : q.get('tempo')
  return {
    variant: variants.some((v) => v.id === q.get('bevegelse')) ? q.get('bevegelse') : DEFAULT_VARIANT,
    // Oslo Sans unless another is asked for; a variant that cannot draw it draws its own (faceInUse)
    face: FACES.some((face) => face.id === q.get('siffer')) ? q.get('siffer') : DEFAULT_FACE,
    // The digits' own colours, toned from the top, or the rainbow's (the rainbow when an address asks for both)
    colouring: q.get('regnbue') === '1' ? 'rainbow' : q.get('toning') === '1' ? 'toning' : 'plain',
    theme: isTheme(q.get('farge')) ? q.get('farge') : 'blue',
    padding: has(PADDINGS, q.get('luft')) ? q.get('luft') : '0',
    type,
    // '' is the units that suit what is counted
    units: has(UNITS, q.get('viser')) ? q.get('viser') : '',
    seconds: type === 'ned' ? start(300) : 300,
    count: TYPES[type].count === undefined ? 0 : start(TYPES[type].count),
    to: Number.isFinite(Date.parse(q.get('til'))) ? q.get('til') : nextNewYear(),
    interval: q.has('tempo') && has(INTERVALS, tempo) ? tempo : TYPES[type].interval ?? '',
    heading: q.get('tittel') || '',
    subheading: q.get('undertittel') || '',
    // The Oslo shapes always come with the Oslo logo as sender (the design manual), so it is there unless taken away
    logo: q.get('logo') !== '0',
    labels: q.get('benevning') === '1',
    // A link that starts the counter when it is opened (see the end of this file)
    autostart: q.get('autostart') === '1',
    calm: q.get('rolig') === '1',
    accent: q.get('aksent') === '1',
    // meny=0 opens the counter with nothing over it, for a screen nobody sits at
    menu: q.get('meny') !== '0',
  }
}

/**
 * The text after the #: every choice, so a link shows the same counter also
 * when the defaults change. Left out is only what is not a choice of its own:
 * an empty heading, the units when the app picks them, the menu and autostart
 * when they are as usual. An address without a choice gets the default (read).
 */
function write() {
  const q = new URLSearchParams()
  const flag = (on) => (on ? '1' : '0')
  q.set('teller', state.type)
  if (state.type === 'ned') q.set('start', state.seconds)
  if (isCount()) {
    q.set('start', state.count)
    q.set('tempo', state.interval || '0')
  }
  if (state.type === 'til') q.set('til', state.to)
  if (!isCount() && state.units) q.set('viser', state.units)
  q.set('bevegelse', state.variant)
  q.set('siffer', state.face)
  q.set('farge', state.theme)
  if (state.colouring === 'rainbow') q.set('regnbue', '1')
  if (state.colouring === 'toning') q.set('toning', '1')
  q.set('luft', state.padding)
  q.set('rolig', flag(state.calm))
  if (state.heading) q.set('tittel', state.heading)
  if (state.subheading) q.set('undertittel', state.subheading)
  q.set('logo', flag(state.logo))
  q.set('benevning', flag(state.labels))
  q.set('aksent', flag(state.accent))
  if (!state.menu) q.set('meny', '0')
  if (state.autostart && canRun()) q.set('autostart', '1')
  return q.toString()
}

/** The browser's storage, where it may be used; a file opened from a disk is not always allowed to. */
const store = {
  get() {
    try {
      return localStorage.getItem(STORE)
    } catch {
      return null
    }
  },
  set(text) {
    try {
      localStorage.setItem(STORE, text)
    } catch {
      // Nothing to do: the address still holds what is chosen
    }
  },
}

const fromAddress = location.hash.length > 1
/** The text after the # that this page wrote last. */
let written = null
const saved = fromAddress ? null : store.get()
let state = read(fromAddress ? location.hash.slice(1) : saved || '')

const isCount = () => state.type.startsWith('tall')
const isDown = () => state.type === 'ned' || state.type === 'tall-ned'
/** A counter that follows the clock on the wall: there is nothing to start, reset or adjust. */
const followsClock = () => state.type === 'til' || state.type === 'klokke'
/** A counter that can be started and stopped: not one that follows the clock, or only moves by hand. */
const canRun = () => !followsClock() && !(isCount() && !state.interval)
/** At zero after counting down: starting it again starts from the top. */
const atEnd = () => isDown() && counter.value === 0

/**
 * What the counter is, in a few words, for the tab and the window's title:
 * «Klokke», «Nedtelling 5:00», «Nedtelling til 9. juli 2027 kl. 15:35». With
 * a heading, the heading comes first. It says what the link was made for,
 * not the value now, so it does not change every second.
 */
function titleFor() {
  const what = (() => {
    if (state.type === 'ned') {
      const s = state.seconds
      const two = (n) => String(n).padStart(2, '0')
      const days = Math.floor(s / 86400)
      const rest = s % 86400
      const time = rest >= 3600 || days ? `${Math.floor(rest / 3600)}:${two(Math.floor(rest / 60) % 60)}:${two(rest % 60)}` : `${Math.floor(rest / 60)}:${two(rest % 60)}`
      // «3 dager», «1 dag 2:00:00»: the days, and the time of the last day if there is any
      if (days) return `Nedtelling ${days} ${days === 1 ? 'dag' : 'dager'}${rest ? ' ' + time : ''}`
      return `Nedtelling ${time}`
    }
    if (state.type === 'til') {
      const at = new Date(state.to)
      return Number.isNaN(at.getTime()) ? TYPES.til.title : `Nedtelling til ${new Intl.DateTimeFormat('nb-NO', { dateStyle: 'long', timeStyle: 'short' }).format(at)}`
    }
    if (state.type === 'tall-ned') return `Nedtelling fra ${state.count}`
    return TYPES[state.type].title
  })()
  return state.heading ? `${state.heading} – ${what}` : what
}

/** The units that suit what is counted, when none are chosen: no hours for ten minutes. */
function unitsFor() {
  // A clock shows hours and minutes, with or without seconds
  if (state.type === 'klokke') return state.units === 'hm' ? 'hm' : 'hms'
  if (state.units) return state.units
  if (state.type === 'ned') return state.seconds >= 86400 ? 'dhms' : state.seconds >= 3600 ? 'hms' : 'ms'
  if (state.type === 'til') return Date.parse(state.to) - Date.now() >= 86400e3 ? 'dhms' : 'hms'
  return 'hms'
}

/** The attributes the counter gets for what is chosen. */
function attributes() {
  const look = {
    variant: state.variant, face: state.face || null, theme: state.theme, padding: state.padding === '0' ? null : state.padding,
    heading: state.heading || null, subheading: state.subheading || null,
    logo: state.logo ? '' : null, labels: state.labels ? '' : null, calm: state.calm ? '' : null, accent: state.accent ? '' : null,
    rainbow: state.colouring === 'rainbow' ? '' : null, toning: state.colouring === 'toning' ? '' : null,
  }
  if (state.type === 'til') return { ...look, mode: 'time', to: state.to, units: unitsFor() }
  if (state.type === 'klokke') return { ...look, mode: 'time', clock: '', units: unitsFor() }
  if (isCount()) return { ...look, mode: 'count', direction: isDown() ? 'down' : 'up', value: state.count, interval: state.interval || null }
  return { ...look, mode: 'time', direction: isDown() ? 'down' : 'up', value: isDown() ? state.seconds : 0, units: unitsFor() }
}

// The sheets, in Punkt's markup for form fields. Everything here is fixed
// text; what people type never goes through innerHTML.

const field = (id, label, control) => `
<div class="pkt-inputwrapper pkt-inputwrapper--small"><div class="pkt-inputwrapper__fieldset">
  <label class="pkt-inputwrapper__label" for="${id}" id="${id}-label">${label}</label>${control}
</div></div>`

const textField = (id, label, type = 'type="text"') => `<div class="pkt-textinput">${field(id, label, `
  <div class="pkt-input__container pkt-input__container--small">
    <input class="pkt-input pkt-input--small" id="${id}" autocomplete="off" aria-labelledby="${id}-label" ${type}>
  </div>`)}</div>`

const selectField = (id, label, options) => `<div class="pkt-select">${field(id, label, `
  <select class="pkt-input pkt-input--small" id="${id}">${options.map(([value, text]) => `<option value="${value}">${text}</option>`).join('')}</select>`)}</div>`

/**
 * A group of radio tiles, two across, or three (`across`) where the words are
 * short enough; `narrow: 2` keeps it at two but on a wide screen, where three
 * across leaves room for what stands beside it (see app.css).
 */
const radios = (name, legend, options, { across = 2, narrow = across } = {}) => `
<div class="pkt-inputwrapper pkt-inputwrapper--small"><fieldset class="pkt-inputwrapper__fieldset">
  <legend class="pkt-inputwrapper__legend" id="${name}-label">${legend}</legend>
  <div class="pkt-inputwrapper__options app-options${across === 3 ? ' app-options--three' : ''}${narrow === 2 && across === 3 ? ' app-options--narrow-two' : ''}">${options.map(([value, text]) => `
    <div class="pkt-input-check"><div class="pkt-input-check__input pkt-input-check__input--tile">
      <input id="${name}-${value}" type="radio" name="${name}" value="${value}" class="pkt-input-check__input-checkbox" aria-labelledby="${name}-${value}-check-label">
      <label class="pkt-input-check__input-label" for="${name}-${value}"><span id="${name}-${value}-check-label">${text}</span></label>
    </div></div>`).join('')}
  </div>
</fieldset></div>`

const checkbox = (id, label) => `
<div class="pkt-input-check"><div class="pkt-input-check__input">
  <input role="checkbox" class="pkt-input-check__input-checkbox" type="checkbox" id="${id}" aria-labelledby="${id}-check-label">
  <label class="pkt-input-check__input-label pkt-input-check__input-label--right" for="${id}"><span id="${id}-check-label">${label}</span></label>
</div></div>`

const WHOLE_NUMBER = 'type="number" min="0" step="1" inputmode="numeric"'
/** A group of things to choose between, each a button that shows what it is (see showFaces and showThemes). */
const picks = (id, label) => `
<div class="pkt-inputwrapper pkt-inputwrapper--small"><div class="pkt-inputwrapper__fieldset" role="group" aria-labelledby="${id}-label">
  <span class="pkt-inputwrapper__label" id="${id}-label">${label}</span>
  <div class="app-picks" id="${id}"></div>
</div></div>`

$('sheet-count').innerHTML = `
${radios('type', 'Hva skal vises?', [['ned', 'Nedtelling'], ['opp', 'Stoppeklokke'], ['til', 'Til et tidspunkt'], ['tall', 'Antall'], ['klokke', 'Klokke']])}
<div class="app-fields" data-for="ned" role="group" aria-label="Hvor lenge?">
  <div class="app-row">${textField('days', 'Dager', WHOLE_NUMBER)}${textField('hours', 'Timer', WHOLE_NUMBER)}${textField('minutes', 'Minutter', WHOLE_NUMBER)}${textField('seconds', 'Sekunder', WHOLE_NUMBER)}</div>
  <div class="app-buttons" role="group" aria-label="Vanlige tider">
    ${PRESETS.map(([seconds, text]) => `<button class="pkt-btn pkt-btn--small pkt-btn--secondary" type="button" data-seconds="${seconds}"><span class="pkt-btn__text">${text}</span></button>`).join('')}
  </div>
</div>
<div class="app-mid" data-for="til">${textField('to', 'Når?', 'type="datetime-local"')}</div>
<div data-for="tall-ned tall-opp">${radios('direction', 'Hvilken vei?', [['tall-opp', 'Opp'], ['tall-ned', 'Ned']])}</div>
<div class="app-narrow" data-for="tall-ned tall-opp">${textField('count', 'Starter på', WHOLE_NUMBER)}</div>
<div class="app-mid" data-for="tall-ned tall-opp">${selectField('interval', 'Teller av seg selv', INTERVALS)}</div>
<div class="app-mid" data-for="ned opp til klokke">${selectField('units', 'Viser', UNITS)}</div>
<div class="app-wide" id="autostart-field">${checkbox('autostart', 'Start av seg selv når lenken åpnes')}</div>`

$('sheet-look').innerHTML = `
<div class="app-fields">
  ${radios('variant', 'Bevegelse', variants.map((variant) => [variant.id, variant.title]), { across: 3, narrow: 2 })}
  ${checkbox('calm', 'Rolig, uten animasjon')}
</div>
<div class="app-themes">${picks('themes', 'Farge')}</div>
<div class="app-mid">${selectField('padding', 'Luft rundt sifrene', PADDINGS)}</div>
<div class="app-wide app-fields">
  ${picks('faces', 'Siffer')}
  ${radios('colouring', 'Farger på sifrene', [['plain', 'Egne'], ['toning', 'Toning'], ['rainbow', 'Regnbue']], { across: 3 })}
</div>`

// The colours: each a button in its own colours, with the three Oslo shapes in two colours of its digits and its accent
$('themes').replaceChildren(...Object.entries(THEMES).map(([id, theme]) => {
  const el = document.createElement('button')
  el.type = 'button'
  el.className = 'app-pick'
  el.dataset.theme = id
  el.innerHTML = '<span class="app-pick-panel app-swatch" aria-hidden="true"><i></i><i></i><i></i></span><span></span>'
  el.firstElementChild.style.cssText = `--bg:${theme.bg};--ink:${theme.ink};--ink-2:${theme.inks[1]};--accent:${theme.accents[0]}`
  el.lastElementChild.textContent = theme.title
  return el
}))

$('sheet-text').innerHTML = `
<div class="app-text">${textField('heading', 'Overskrift')}</div>
<div class="app-text">${textField('subheading', 'Undertittel')}</div>
<div class="app-fields">
  ${checkbox('logo', 'Vis Oslologoen')}
  <div data-for="ned opp til">${checkbox('labels', 'Vis timer, minutter og sekunder under sifrene')}</div>
  ${checkbox('accent', 'Tekst i aksentfarge')}
  <p class="app-note pkt-txt-14" id="accent-note" hidden>Aksentfargen kan bare leses som tekst på blå og grønn bakgrunn.</p>
</div>`

/** The face in use: the one chosen if the variant can draw it, or else the variant's own. */
function faceInUse() {
  const usable = OsloCounter.facesFor(state.variant).some((face) => face.id === state.face)
  return usable ? state.face : OsloCounter.defaultFace(state.variant)
}

/** The faces as buttons with a few digits on each, in the colours in use; those the variant cannot draw are greyed. */
function showFaces() {
  const list = $('faces')
  if (!list.offsetWidth) return
  const theme = THEMES[state.theme]
  const usable = OsloCounter.facesFor(state.variant).map((face) => face.id)
  const current = faceInUse()
  const key = [state.theme, state.variant, state.colouring, list.offsetWidth].join(' ')
  if (list.dataset.key !== key) {
    list.dataset.key = key
    const focused = document.activeElement?.dataset.face
    list.replaceChildren(...FACES.map((face) => {
      const el = document.createElement('button')
      el.type = 'button'
      el.className = 'app-pick'
      el.dataset.face = face.id
      el.disabled = !usable.includes(face.id)
      el.innerHTML = '<span class="app-pick-panel"><span aria-hidden="true"></span></span><span></span>'
      el.firstElementChild.style.setProperty('--bg', theme.bg)
      el.lastElementChild.textContent = face.title
      if (el.disabled) el.title = `${face.title} kan ikke brukes med denne bevegelsen`
      return el
    }))
    // Drawn once they are in the page, from the width they got
    FACES.forEach((face, i) => {
      const box = list.children[i].firstElementChild
      drawFace(box.firstElementChild, state.colouring === 'rainbow' ? rainbowOf(face) : state.colouring === 'toning' ? tonedOf(face) : face, theme, { width: box.clientWidth - PICK_AIR.across, height: box.clientHeight - PICK_AIR.down, digits: [1, 2, 3] })
    })
    // The button that was pressed is a new element now; the focus goes with it
    if (focused) list.querySelector(`[data-face="${focused}"]`)?.focus()
  }
  for (const el of list.children) el.setAttribute('aria-pressed', String(el.dataset.face === current))
}

/** The time in the four fields of a countdown, in seconds, as it is typed. */
const typedSeconds = () => (Number($('days').value) || 0) * 86400 + (Number($('hours').value) || 0) * 3600 + (Number($('minutes').value) || 0) * 60 + (Number($('seconds').value) || 0)

const setValue = (id, value) => {
  if ($(id).value !== String(value)) $(id).value = value
}
const setRadio = (name, value) => {
  const radio = menu.querySelector(`input[name="${name}"][value="${value}"]`)
  if (radio) radio.checked = true
}

/**
 * Puts what is chosen on the counter, in the address and in the menu.
 * With `keep`, the counter carries on from where it was, running if it ran:
 * for a change in how it counts, not in what it counts from.
 */
function apply({ keep = false } = {}) {
  const was = { value: counter.value, running: counter.running }
  const wanted = attributes()
  for (const name of ['variant', 'face', 'theme', 'padding', 'heading', 'subheading', 'logo', 'labels', 'calm', 'accent', 'rainbow', 'toning', 'mode', 'direction', 'value', 'to', 'clock', 'units', 'interval']) {
    if (wanted[name] === null || wanted[name] === undefined) counter.removeAttribute(name)
    else if (counter.getAttribute(name) !== String(wanted[name])) counter.setAttribute(name, wanted[name])
  }
  if (keep && !followsClock()) {
    counter.set(was.value)
    if (was.running) counter.start()
  }
  document.documentElement.style.setProperty('--app-bg', THEMES[state.theme].bg)
  document.title = titleFor()

  const address = write()
  written = address
  store.set(address)
  try {
    history.replaceState(null, '', address ? '#' + address : location.pathname + location.search)
  } catch {
    // Some browsers will not rewrite the address of a file on a disk
    location.hash = address
  }

  for (const group of menu.querySelectorAll('[data-for]')) group.hidden = !group.dataset.for.split(' ').includes(state.type)
  // Only what can be started can start by itself; a clock and a countdown to a moment always run
  $('autostart-field').hidden = !canRun()
  // Stille has no motion to calm
  $('calm').closest('.pkt-input-check').hidden = state.variant === 'still'
  setRadio('type', isCount() ? 'tall' : state.type)
  setRadio('direction', state.type)
  setRadio('variant', state.variant)
  for (const el of $('themes').children) el.setAttribute('aria-pressed', String(el.dataset.theme === state.theme))
  // The fields of a time are left alone while they hold the same time written another way (90 minutes)
  if (typedSeconds() !== state.seconds || !$('minutes').value) {
    setValue('days', Math.floor(state.seconds / 86400))
    setValue('hours', Math.floor(state.seconds / 3600) % 24)
    setValue('minutes', Math.floor(state.seconds / 60) % 60)
    setValue('seconds', state.seconds % 60)
  }
  setValue('to', state.to)
  setValue('count', state.count)
  setValue('interval', state.interval)
  // A clock has only two ways to be shown; the other choices are for times that are counted
  const clock = state.type === 'klokke'
  for (const option of $('units').options) {
    option.hidden = option.disabled = clock ? !['hms', 'hm'].includes(option.value) : false
  }
  setValue('units', clock ? unitsFor() : state.units)
  setValue('padding', state.padding)
  setValue('heading', state.heading)
  setValue('subheading', state.subheading)
  for (const name of ['logo', 'labels', 'calm', 'accent', 'autostart']) $(name).checked = state[name]
  setRadio('colouring', state.colouring)
  // Text in the accent colour only where it can be read
  $('accent').disabled = !THEMES[state.theme].accentText
  $('accent-note').hidden = !$('accent').disabled
  showFaces()

  // A counter that follows the clock has nothing to start, reset or adjust
  $('run').hidden = followsClock()
  $('toggle').hidden = !canRun()
  const [less, more] = isCount() ? [['−1', 'Én mindre'], ['+1', 'Én mer']] : [['−1 min', 'Ett minutt mindre'], ['+1 min', 'Ett minutt mer']]
  for (const [id, [text, name]] of [['less', less], ['more', more]]) {
    $(id).firstElementChild.textContent = text
    $(id).setAttribute('aria-label', name)
  }
  showRunning()
  // Another kind of counter may be one that keeps the screen awake, or one that does not
  keepAwake()
}

function change(changes, options) {
  Object.assign(state, changes)
  apply(options)
}

let wasRunning = null

/** The start button says what it will do; the screen stays awake while the counter runs. */
function showRunning() {
  const running = counter.running
  $('toggle').firstElementChild.textContent = running ? 'Pause' : atEnd() ? 'Start på nytt' : 'Start'
  if (running === wasRunning) return
  wasRunning = running
  keepAwake()
  wake()
}

function toggle() {
  if (!canRun()) return
  if (counter.running) counter.pause()
  else {
    if (atEnd()) counter.reset()
    counter.start()
  }
  showRunning()
}

// The settings

menu.addEventListener('change', ({ target }) => {
  if (target.name === 'type') {
    const type = target.value === 'tall' ? 'tall-opp' : target.value
    // The units chosen belong to the kind that was: a clock without seconds is no reason to count without them
    change({ type, units: '', ...(TYPES[type].count === undefined ? {} : { count: TYPES[type].count, interval: TYPES[type].interval }) })
  } else if (target.name === 'direction') {
    // A count that has moved keeps its number and turns round; one still at its start gets the start of the other way
    const moved = counter.value !== state.count
    change(moved ? { type: target.value } : { type: target.value, count: TYPES[target.value].count, interval: TYPES[target.value].interval }, { keep: moved })
  }
  else if (target.name === 'variant') change({ variant: target.value })
  else if (target.name === 'colouring') change({ colouring: target.value })
  else if (['days', 'hours', 'minutes', 'seconds'].includes(target.id)) change({ seconds: whole(typedSeconds()) })
  else if (target.id === 'to') change({ to: target.value || nextNewYear() })
  else if (target.id === 'count') change({ count: whole(target.value) })
  else if (target.id === 'interval' || target.id === 'units') change({ [target.id]: target.value }, { keep: true })
  else if (target.id === 'padding') change({ padding: target.value })
  else if (['logo', 'labels', 'calm', 'accent', 'autostart'].includes(target.id)) change({ [target.id]: target.checked })
  else if (target.id === 'heading' || target.id === 'subheading') change({ [target.id]: target.value.trim() })
})
// A heading shows while it is typed
menu.addEventListener('input', ({ target }) => {
  if (target.id === 'heading' || target.id === 'subheading') change({ [target.id]: target.value })
})
menu.addEventListener('click', ({ target }) => {
  const el = target.closest('button')
  if (!el) return
  if (el.dataset.seconds) change({ seconds: Number(el.dataset.seconds) })
  else if (el.dataset.face) change({ face: el.dataset.face })
  else if (el.dataset.theme) change({ theme: el.dataset.theme })
  else if (el.id.startsWith('tab-')) openSheet(el.getAttribute('aria-expanded') === 'true' ? null : el.id.slice(4))
})

/** The sheet that is open, or null. */
const openOne = () => SHEETS.find((name) => !$('sheet-' + name).hidden) || null

/** Opens one sheet of settings and closes the others, or closes them all. The counter makes room for an open sheet. */
function openSheet(wanted) {
  for (const name of SHEETS) {
    $('sheet-' + name).hidden = name !== wanted
    $('tab-' + name).setAttribute('aria-expanded', String(name === wanted))
  }
  document.body.classList.toggle('has-sheet', Boolean(wanted))
  if (wanted === 'look') showFaces()
  wake()
}

// The counter stands over the menu while a sheet is open, however high the menu then is
new ResizeObserver(() => {
  document.documentElement.style.setProperty('--app-menu', menu.offsetHeight + 'px')
  showFaces()
}).observe(menu)

// What runs the counter

$('toggle').addEventListener('click', toggle)
$('reset').addEventListener('click', () => {
  counter.reset()
  showRunning()
})
$('less').addEventListener('click', () => counter.add(isCount() ? -1 : -60))
$('more').addEventListener('click', () => counter.add(isCount() ? 1 : 60))
counter.addEventListener('counter-change', showRunning)

// The app as one file, to keep or pass on: the link has `download`, so the
// browser saves the file instead of showing it. Served from the source
// files, that is the built file beside them; the built file is itself.
// Opened from a disk there is nothing to fetch: the file is already there.
$('download').hidden = !location.protocol.startsWith('http')
if (!document.querySelector('script[type="module"]')) $('download').href = location.pathname

// A link to a file on a disk only works on that disk, so there the button
// is left out. So it is where the browser gives no clipboard: on a page
// fetched with plain http from another machine.
$('copy').hidden = !location.protocol.startsWith('http') || !navigator.clipboard
let copiedTimer = 0
$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(location.href)
    $('said').textContent = 'Lenken er kopiert.'
    $('copy').firstElementChild.textContent = 'Kopiert'
  } catch {
    $('said').textContent = 'Fikk ikke kopiert lenken. Kopier adressen fra adressefeltet.'
  }
  clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => {
    $('copy').firstElementChild.textContent = 'Kopier lenke'
    $('said').textContent = ''
  }, COPIED_MS)
})

// Fullscreen. A page may only ask for it when somebody has just clicked
// or pressed a key, which is what happens here.
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen?.().catch(() => {})
}
$('full').hidden = !document.fullscreenEnabled
$('full').addEventListener('click', fullscreen)
// Every choice back to what a plain address gives, and the counter back to its start
$('defaults').addEventListener('click', () => {
  state = read('')
  apply()
  counter.reset()
})
$('stage').addEventListener('dblclick', fullscreen)
// Into fullscreen, the counter is what is wanted: the menu goes away at
// once, sheet and all. Out of it, the menu is there again.
document.addEventListener('fullscreenchange', () => {
  $('full').firstElementChild.textContent = document.fullscreenElement ? 'Avslutt fullskjerm' : 'Fullskjerm'
  if (document.fullscreenElement) away({ stillMouse: true })
  else wake()
})

// A screen showing a counter in use should not go to sleep. The page asks
// the system to keep the screen on (the Screen Wake Lock of the browser)
// while the counter is active: a countdown or a stopwatch while it runs, a
// countdown to a moment until it is there, and a count always, since
// somebody may press +1 at any time. A countdown or stopwatch that is not
// started, is paused or has finished lets the screen sleep.
let lock = null
let asking = false
let askAgain = false
async function keepAwake() {
  if (!navigator.wakeLock) return
  // Asked again while the last answer was on its way: look once more when it has come
  if (asking) return void (askAgain = true)
  const wanted = (isCount() || counter.running) && !document.hidden
  asking = true
  try {
    if (wanted && !lock) {
      lock = await navigator.wakeLock.request('screen')
      lock.addEventListener('release', () => (lock = null))
    } else if (!wanted && lock) await lock.release()
  } catch {
    // The browser said no (low battery, for one); the counter runs all the same
  }
  asking = false
  if (askAgain) {
    askAgain = false
    keepAwake()
  }
}
document.addEventListener('visibilitychange', keepAwake)

// The menu goes away when nothing has been touched for a while, and comes
// back with the mouse, a key or a finger. It stays while the counter waits
// to be started, while a sheet is open, and while the keyboard is in it. A
// mouse left lying on it does not keep it: one presses Start and lets go.
// It goes away at once on a press outside it, and into fullscreen.
let idleTimer = 0
let lastPoint = ''
/** The next move of the mouse is the window's, not the hand's (see away()). */
let windowMoved = false

function wake() {
  document.body.classList.remove('is-idle')
  clearTimeout(idleTimer)
  idleTimer = setTimeout(rest, IDLE_MS)
}

function rest() {
  const focused = menu.contains(document.activeElement) && document.activeElement.matches(':focus-visible')
  const waiting = canRun() && !counter.running && !atEnd()
  if (openOne() || focused || waiting) return
  document.body.classList.add('is-idle')
}

addEventListener('pointermove', (event) => {
  // The browser also sends a move when something has moved under a mouse that lies still
  const point = event.clientX + ',' + event.clientY
  if (point === lastPoint) return
  lastPoint = point
  if (windowMoved) return void (windowMoved = false)
  // The hand that pressed the menu away is still moving a little
  stir()
})
// A press outside the menu puts it away at once, sheet and all: back to
// the counter alone. With the menu away, a press brings it back.
let awayAt = 0
addEventListener('pointerdown', (event) => {
  if (menu.contains(event.target) || document.body.classList.contains('is-idle')) return wake()
  away()
})

/**
 * Puts the menu away at once, sheet and all. With `stillMouse`, the window
 * has just changed under a mouse that lies still (into fullscreen): the
 * browser then tells of a move that nobody made, and that one is let pass.
 */
function away({ stillMouse = false } = {}) {
  openSheet(null)
  clearTimeout(idleTimer)
  document.body.classList.add('is-idle')
  awayAt = performance.now()
  windowMoved = stillMouse
}
// The keyboard moving in the menu keeps it; the focus a press outside takes away does not bring it back
const stir = () => {
  if (performance.now() - awayAt > AWAY_MS) wake()
}
addEventListener('focusin', stir)
addEventListener('focusout', stir)

// Space starts and stops; Escape closes the sheet that is open
addEventListener('keydown', (event) => {
  wake()
  const open = openOne()
  if (event.key === 'Escape' && open) {
    openSheet(null)
    $('tab-' + open).focus()
  } else if (event.key === ' ' && !event.metaKey && !event.ctrlKey && !event.altKey && !event.target.closest('input, select, textarea, button, a')) {
    toggle()
    event.preventDefault()
  }
})

/**
 * A link with autostart=1 starts the counter as it is opened: a coffee
 * break that runs from the moment the link is clicked. Only from a link:
 * the choices kept from last time do not start anything by themselves.
 * Fullscreen cannot come the same way; a browser only gives it to a click
 * or a key.
 */
function startFromLink() {
  if (!state.autostart || !canRun() || counter.running) return
  if (atEnd()) counter.reset()
  counter.start()
  showRunning()
}

// Another link pasted into the same tab. (Not the address this page wrote
// itself, where it cannot rewrite it without the browser telling.)
addEventListener('hashchange', () => {
  if (location.hash.slice(1) === written) return
  state = read(location.hash.slice(1))
  apply()
  startFromLink()
  if (!state.menu) document.body.classList.add('is-idle')
})

menu.hidden = false
apply()
if (fromAddress) startFromLink()
// The first time, the first sheet is open: that is where one starts
if (!state.menu) document.body.classList.add('is-idle')
else if (!fromAddress && saved === null) openSheet('count')
else wake()
