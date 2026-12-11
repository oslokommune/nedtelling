// The app: one counter that fills the window, with everything that can be
// set in the page itself. A bar with the controls comes when the mouse
// moves, a key is pressed or the screen is touched, and goes away again;
// the settings are a panel beside the counter.
//
// What is chosen is kept after the # of the address (and in the browser's
// storage), so a link or a reload shows the same counter again:
//   #teller=ned&start=900&tittel=Pause
//
// tools/build-app.mjs makes one file of this page: dist/nedtelling.html.
import { OsloCounter } from '../src/oslo-counter.js'
import { FACES } from '../src/faces.js'
import { THEMES } from '../src/palette.js'
import { drawFace } from '../src/face-preview.js'

const $ = (id) => document.getElementById(id)
const counter = $('counter')
const bar = $('bar')
const panel = $('panel')
const variants = OsloCounter.variants

/** How long nothing is touched before the bar goes away. */
const IDLE_MS = 3000
const STORE = 'nedtelling'

/** The kinds of counter, and what a count starts with when its kind is chosen. */
const TYPES = {
  ned: { title: 'Nedtelling' },
  opp: { title: 'Stoppeklokke' },
  til: { title: 'Nedtelling til et tidspunkt' },
  'tall-ned': { title: 'Teller', count: 10, interval: '1' },
  'tall-opp': { title: 'Teller', count: 0, interval: '' },
}
const UNITS = [
  ['', 'Automatisk'], ['dhms', 'Dager, timer, minutter, sekunder'], ['hms', 'Timer, minutter, sekunder'], ['ms', 'Minutter, sekunder'],
  ['s', 'Sekunder'], ['dhm', 'Dager, timer, minutter'], ['hm', 'Timer, minutter'], ['m', 'Minutter'], ['d', 'Dager'],
]
const PADDINGS = [['0', 'Ingen'], ['5', 'Litt'], ['10', 'Middels'], ['20', 'Mye'], ['30', 'Veldig mye']]
const INTERVALS = [['', 'Nei, bare med knappene'], ['1', 'Hvert sekund'], ['2', 'Hvert 2. sekund'], ['5', 'Hvert 5. sekund'], ['10', 'Hvert 10. sekund'], ['60', 'Hvert minutt']]
const PRESETS = [[60, '1 min'], [300, '5 min'], [600, '10 min'], [900, '15 min'], [1800, '30 min'], [3600, '1 time']]

const pad = (n) => String(n).padStart(2, '0')
/** Midnight at the next turn of the year, as a datetime-local value. */
const nextNewYear = () => `${new Date().getFullYear() + 1}-01-01T00:00`
const has = (choices, value) => choices.some(([id]) => id === value)

/** What is chosen, from the text after the # of an address. Anything missing or wrong is the default. */
function read(text) {
  const q = new URLSearchParams(text)
  const type = TYPES[q.get('teller')] ? q.get('teller') : 'ned'
  const number = (fallback) => (q.has('start') && Number.isFinite(Number(q.get('start'))) ? Math.max(0, Math.round(Number(q.get('start')))) : fallback)
  const tempo = q.get('tempo') === '0' ? '' : q.get('tempo')
  return {
    variant: variants.some((v) => v.id === q.get('bevegelse')) ? q.get('bevegelse') : variants[0].id,
    // '' is the variant's own face
    face: FACES.some((face) => face.id === q.get('siffer')) ? q.get('siffer') : '',
    theme: THEMES[q.get('farge')] ? q.get('farge') : 'blue',
    padding: has(PADDINGS, q.get('luft')) ? q.get('luft') : '0',
    type,
    // '' is the units that suit what is counted
    units: has(UNITS, q.get('viser')) ? q.get('viser') : '',
    seconds: type === 'ned' ? number(300) : 300,
    count: TYPES[type].count === undefined ? 0 : number(TYPES[type].count),
    to: Number.isFinite(Date.parse(q.get('til'))) ? q.get('til') : nextNewYear(),
    interval: q.has('tempo') && has(INTERVALS, tempo) ? tempo : TYPES[type].interval ?? '',
    heading: q.get('tittel') || '',
    subheading: q.get('undertittel') || '',
    logo: q.get('logo') === '1',
    labels: q.get('benevning') === '1',
    calm: q.get('rolig') === '1',
    keys: q.get('taster') !== '0',
    // meny=0 opens the counter with nothing over it, for a screen nobody sits at
    menu: q.get('meny') !== '0',
  }
}

/** The text after the #: only what is not the default, so a plain counter has a plain address. */
function write() {
  const q = new URLSearchParams()
  const count = isCount()
  if (state.type !== 'ned') q.set('teller', state.type)
  if (state.type === 'ned' && state.seconds !== 300) q.set('start', state.seconds)
  if (count && state.count !== TYPES[state.type].count) q.set('start', state.count)
  if (state.type === 'til' && state.to !== nextNewYear()) q.set('til', state.to)
  if (count && state.interval !== TYPES[state.type].interval) q.set('tempo', state.interval || '0')
  if (!count && state.units) q.set('viser', state.units)
  if (state.variant !== variants[0].id) q.set('bevegelse', state.variant)
  if (state.face) q.set('siffer', state.face)
  if (state.theme !== 'blue') q.set('farge', state.theme)
  if (state.padding !== '0') q.set('luft', state.padding)
  if (state.heading) q.set('tittel', state.heading)
  if (state.subheading) q.set('undertittel', state.subheading)
  if (state.logo) q.set('logo', '1')
  if (state.labels) q.set('benevning', '1')
  if (state.calm) q.set('rolig', '1')
  if (!state.keys) q.set('taster', '0')
  if (!state.menu) q.set('meny', '0')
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
const saved = fromAddress ? null : store.get()
let state = read(fromAddress ? location.hash.slice(1) : saved || '')

const isCount = () => state.type.startsWith('tall')
const isDown = () => state.type === 'ned' || state.type === 'tall-ned'
/** A counter that can be started and stopped: not one that follows the clock, or only moves by hand. */
const canRun = () => state.type !== 'til' && !(isCount() && !state.interval)
/** At zero after counting down: starting it again starts from the top. */
const atEnd = () => isDown() && counter.value === 0

/** The units that suit what is counted, when none are chosen: no hours for ten minutes. */
function unitsFor() {
  if (state.units) return state.units
  if (state.type === 'ned') return state.seconds >= 3600 ? 'hms' : 'ms'
  if (state.type === 'til') return Date.parse(state.to) - Date.now() >= 86400e3 ? 'dhms' : 'hms'
  return 'hms'
}

/** The attributes the counter gets for what is chosen. */
function attributes() {
  const look = {
    variant: state.variant, face: state.face || null, theme: state.theme, padding: state.padding === '0' ? null : state.padding,
    heading: state.heading || null, subheading: state.subheading || null,
    logo: state.logo ? '' : null, labels: state.labels ? '' : null, calm: state.calm ? '' : null,
  }
  if (state.type === 'til') return { ...look, mode: 'time', to: state.to, units: unitsFor() }
  if (isCount()) return { ...look, mode: 'count', direction: isDown() ? 'down' : 'up', value: state.count, interval: state.interval || null }
  return { ...look, mode: 'time', direction: isDown() ? 'down' : 'up', value: isDown() ? state.seconds : 0, units: unitsFor() }
}

// The panel, in Punkt's markup for form fields. Everything here is fixed
// text; what people type never goes through innerHTML.

const field = (id, label, control) => `
<div class="pkt-inputwrapper pkt-inputwrapper--small"><div class="pkt-inputwrapper__fieldset">
  <label class="pkt-inputwrapper__label" for="${id}" id="${id}-label">${label}</label>${control}
</div></div>`

const textField = (id, label, attributes = 'type="text"') => `<div class="pkt-textinput">${field(id, label, `
  <div class="pkt-input__container pkt-input__container--small">
    <input class="pkt-input pkt-input--small" id="${id}" autocomplete="off" aria-labelledby="${id}-label" ${attributes}>
  </div>`)}</div>`

const selectField = (id, label, options) => `<div class="pkt-select">${field(id, label, `
  <select class="pkt-input pkt-input--small" id="${id}">${options.map(([value, text]) => `<option value="${value}">${text}</option>`).join('')}</select>`)}</div>`

const radios = (name, legend, options) => `
<div class="pkt-inputwrapper pkt-inputwrapper--small"><fieldset class="pkt-inputwrapper__fieldset">
  <legend class="pkt-inputwrapper__legend" id="${name}-label">${legend}</legend>
  <div class="pkt-inputwrapper__options app-options">${options.map(([value, text]) => `
    <div class="pkt-input-check"><div class="pkt-input-check__input pkt-input-check__input--tile">
      <input id="${name}-${value}" type="radio" name="${name}" value="${value}" class="pkt-input-check__input-checkbox" aria-labelledby="${name}-${value}-check-label">
      <label class="pkt-input-check__input-label" for="${name}-${value}"><span id="${name}-${value}-check-label">${text}</span></label>
    </div></div>`).join('')}
  </div>
</fieldset></div>`

const checkbox = (id, label, help = '') => `
<div class="pkt-input-check"><div class="pkt-input-check__input">
  <input role="checkbox" class="pkt-input-check__input-checkbox" type="checkbox" id="${id}" aria-labelledby="${id}-check-label"${help ? ` aria-describedby="${id}-check-helptext"` : ''}>
  <label class="pkt-input-check__input-label pkt-input-check__input-label--right" for="${id}"><span id="${id}-check-label">${label}</span>
    ${help ? `<div id="${id}-check-helptext" class="pkt-input-check__input-helptext">${help}</div>` : ''}</label>
</div></div>`

const button = (id, text, extra = '') => `<button class="pkt-btn pkt-btn--small pkt-btn--secondary" type="button" id="${id}" ${extra}><span class="pkt-btn__text">${text}</span></button>`

const swatch = (theme) => `<span class="app-swatch" style="--bg:${theme.bg};--ink:${theme.ink}"></span>${theme.title}`

panel.innerHTML = `
<div class="app-panel-head">
  <h2 class="pkt-txt-24-medium" id="panel-title" tabindex="-1">Innstillinger</h2>
  ${button('close', 'Lukk')}
</div>

<section class="app-section" aria-labelledby="count-title">
  <h3 class="pkt-txt-18-medium" id="count-title">Teller</h3>
  ${radios('type', 'Hva skal telles?', [['ned', 'Nedtelling'], ['opp', 'Stoppeklokke'], ['til', 'Til et tidspunkt'], ['tall', 'Antall']])}
  <div class="app-row" data-for="ned" role="group" aria-label="Hvor lenge?">
    ${textField('hours', 'Timer', 'type="number" min="0" step="1" inputmode="numeric"')}
    ${textField('minutes', 'Minutter', 'type="number" min="0" step="1" inputmode="numeric"')}
    ${textField('seconds', 'Sekunder', 'type="number" min="0" step="1" inputmode="numeric"')}
  </div>
  <div class="app-buttons" data-for="ned" role="group" aria-label="Vanlige tider">
    ${PRESETS.map(([seconds, text]) => button('', text, `data-seconds="${seconds}"`)).join('')}
  </div>
  <div data-for="til">${textField('to', 'Når?', 'type="datetime-local"')}</div>
  <div data-for="tall-ned tall-opp">${radios('direction', 'Hvilken vei?', [['tall-opp', 'Opp'], ['tall-ned', 'Ned']])}</div>
  <div data-for="tall-ned tall-opp">${textField('count', 'Starter på', 'type="number" min="0" step="1" inputmode="numeric"')}</div>
  <div data-for="tall-ned tall-opp">${selectField('interval', 'Teller av seg selv', INTERVALS)}</div>
  <div data-for="ned opp til">${selectField('units', 'Viser', UNITS)}</div>
</section>

<section class="app-section" aria-labelledby="look-title">
  <h3 class="pkt-txt-18-medium" id="look-title">Utseende</h3>
  ${radios('variant', 'Bevegelse', variants.map((variant) => [variant.id, variant.title]))}
  ${radios('theme', 'Farge', Object.entries(THEMES).map(([id, theme]) => [id, swatch(theme)]))}
  <div class="pkt-inputwrapper pkt-inputwrapper--small"><div class="pkt-inputwrapper__fieldset" role="group" aria-labelledby="faces-label">
    <span class="pkt-inputwrapper__label" id="faces-label">Siffer</span>
    <div class="app-faces" id="faces"></div>
    <div class="app-buttons">${button('faces-toggle', '', 'aria-expanded="false" aria-controls="faces"')}</div>
  </div></div>
  ${selectField('padding', 'Luft rundt sifrene', PADDINGS)}
  ${checkbox('calm', 'Rolig visning', 'Sifrene bytter uten animasjon.')}
</section>

<section class="app-section" aria-labelledby="text-title">
  <h3 class="pkt-txt-18-medium" id="text-title">Tekst og logo</h3>
  ${textField('heading', 'Overskrift')}
  ${textField('subheading', 'Undertittel')}
  ${checkbox('logo', 'Vis Oslo-logoen')}
  <div data-for="ned opp til">${checkbox('labels', 'Vis benevning under sifrene', 'Dager, timer, minutter og sekunder.')}</div>
</section>

<section class="app-section" aria-labelledby="more-title">
  <h3 class="pkt-txt-18-medium" id="more-title">Annet</h3>
  ${checkbox('keys', 'Bruk hurtigtaster', 'Mellomrom starter og stopper. F er fullskjerm.')}
  <div class="app-buttons" id="share">${button('copy', 'Kopier lenke til denne telleren')}</div>
  <p class="app-note pkt-txt-14" id="copied" role="status"></p>
  <p class="app-note pkt-txt-14">Menyen kommer når du flytter musa, trykker på skjermen eller bruker tastaturet. Dobbeltklikk på telleren gir fullskjerm.</p>
</section>`

/** Whether all the faces are shown in the settings, or only the one in use. */
let allFaces = false

/** The face in use: the one chosen if the variant can draw it, or else the variant's own. */
function faceInUse() {
  const usable = OsloCounter.facesFor(state.variant).some((face) => face.id === state.face)
  return usable ? state.face : OsloCounter.defaultFace(state.variant)
}

/** The faces as buttons with their digits on them, in the colours in use; those the variant cannot draw are greyed. */
function showFaces() {
  const theme = THEMES[state.theme]
  const usable = OsloCounter.facesFor(state.variant).map((face) => face.id)
  const current = faceInUse()
  const shown = FACES.filter((face) => allFaces || face.id === current)
  const key = [state.theme, state.variant, current, allFaces, panel.clientWidth].join(' ')
  $('faces-toggle').firstElementChild.textContent = allFaces ? 'Skjul de andre' : 'Velg et annet siffer'
  $('faces-toggle').setAttribute('aria-expanded', String(allFaces))
  if ($('faces').dataset.key === key) return
  $('faces').dataset.key = key
  $('faces').dataset.all = String(allFaces)
  const focused = document.activeElement?.dataset.face
  $('faces').replaceChildren(...shown.map((face) => {
    const el = document.createElement('button')
    el.type = 'button'
    el.className = 'app-face pkt-txt-14'
    el.dataset.face = face.id
    el.disabled = !usable.includes(face.id)
    el.setAttribute('aria-pressed', String(face.id === current))
    el.innerHTML = '<span class="app-face-panel"><span aria-hidden="true"></span></span><span></span>'
    el.firstElementChild.style.setProperty('--bg', theme.bg)
    el.lastElementChild.textContent = el.disabled ? `${face.title} (ikke med denne bevegelsen)` : face.title
    return el
  }))
  // Drawn once they are in the page, from the width they got
  shown.forEach((face, i) => {
    const box = $('faces').children[i].firstElementChild
    drawFace(box.firstElementChild, face, theme, { width: box.clientWidth - 24, height: box.clientHeight - 24, perRow: allFaces ? 5 : 10 })
  })
  // The button that was pressed is a new element now; the focus goes with it
  if (focused) $('faces').querySelector(`[data-face="${focused}"]`)?.focus()
}

const setValue = (id, value) => {
  if ($(id).value !== String(value)) $(id).value = value
}
const setRadio = (name, value) => {
  const radio = panel.querySelector(`input[name="${name}"][value="${value}"]`)
  if (radio) radio.checked = true
}

/** Puts what is chosen on the counter, in the address and in the settings. */
function apply() {
  const wanted = attributes()
  for (const name of ['variant', 'face', 'theme', 'padding', 'heading', 'subheading', 'logo', 'labels', 'calm', 'mode', 'direction', 'value', 'to', 'units', 'interval']) {
    if (wanted[name] === null || wanted[name] === undefined) counter.removeAttribute(name)
    else if (counter.getAttribute(name) !== String(wanted[name])) counter.setAttribute(name, wanted[name])
  }
  document.documentElement.style.setProperty('--app-bg', THEMES[state.theme].bg)
  document.title = state.heading || TYPES[state.type].title

  const address = write()
  store.set(address)
  try {
    history.replaceState(null, '', address ? '#' + address : location.pathname + location.search)
  } catch {
    // Some browsers will not rewrite the address of a file on a disk
    location.hash = address
  }

  for (const group of panel.querySelectorAll('[data-for]')) group.hidden = !group.dataset.for.split(' ').includes(state.type)
  setRadio('type', isCount() ? 'tall' : state.type)
  setRadio('direction', state.type)
  setRadio('variant', state.variant)
  setRadio('theme', state.theme)
  // The fields of a time are left alone while they hold the same time written another way (90 minutes)
  const typed = (Number($('hours').value) || 0) * 3600 + (Number($('minutes').value) || 0) * 60 + (Number($('seconds').value) || 0)
  if (typed !== state.seconds || !$('minutes').value) {
    setValue('hours', Math.floor(state.seconds / 3600))
    setValue('minutes', Math.floor(state.seconds / 60) % 60)
    setValue('seconds', state.seconds % 60)
  }
  setValue('to', state.to)
  setValue('count', state.count)
  setValue('interval', state.interval)
  setValue('units', state.units)
  setValue('padding', state.padding)
  setValue('heading', state.heading)
  setValue('subheading', state.subheading)
  for (const name of ['logo', 'labels', 'calm', 'keys']) $(name).checked = state[name]
  if (!panel.hidden) showFaces()

  $('run').hidden = state.type === 'til'
  $('toggle').hidden = !canRun()
  $('adjust').hidden = state.type === 'til'
  const [less, more] = isCount() ? [['−1', 'Én mindre'], ['+1', 'Én mer']] : [['−1 min', 'Ett minutt mindre'], ['+1 min', 'Ett minutt mer']]
  for (const [id, [text, name]] of [['less', less], ['more', more]]) {
    $(id).firstElementChild.textContent = text
    $(id).setAttribute('aria-label', name)
  }
  showRunning()
}

function change(changes) {
  Object.assign(state, changes)
  apply()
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

panel.addEventListener('change', ({ target }) => {
  const whole = () => Math.max(0, Math.round(Number(target.value) || 0))
  if (target.name === 'type') {
    const type = target.value === 'tall' ? 'tall-opp' : target.value
    change({ type, ...(TYPES[type].count === undefined ? {} : { count: TYPES[type].count, interval: TYPES[type].interval }) })
  } else if (target.name === 'direction') change({ type: target.value, count: TYPES[target.value].count, interval: TYPES[target.value].interval })
  else if (target.name === 'variant') change({ variant: target.value })
  else if (target.name === 'theme') change({ theme: target.value })
  else if (['hours', 'minutes', 'seconds'].includes(target.id)) {
    change({ seconds: (Number($('hours').value) || 0) * 3600 + (Number($('minutes').value) || 0) * 60 + (Number($('seconds').value) || 0) })
  } else if (target.id === 'to') change({ to: target.value || nextNewYear() })
  else if (target.id === 'count') change({ count: whole() })
  else if (['interval', 'units', 'padding'].includes(target.id)) change({ [target.id]: target.value })
  else if (['logo', 'labels', 'calm', 'keys'].includes(target.id)) change({ [target.id]: target.checked })
  else if (target.id === 'heading' || target.id === 'subheading') change({ [target.id]: target.value.trim() })
})
// A heading shows while it is typed
panel.addEventListener('input', ({ target }) => {
  if (target.id === 'heading' || target.id === 'subheading') change({ [target.id]: target.value })
})
panel.addEventListener('click', ({ target }) => {
  const el = target.closest('button')
  if (!el) return
  if (el.dataset.seconds) change({ seconds: Number(el.dataset.seconds) })
  else if (el.dataset.face) change({ face: el.dataset.face })
  else if (el.id === 'faces-toggle') {
    allFaces = !allFaces
    showFaces()
  } else if (el.id === 'close') openPanel(false)
  else if (el.id === 'copy') {
    navigator.clipboard.writeText(location.href).then(() => ($('copied').textContent = 'Lenken er kopiert.'), () => ($('copied').textContent = 'Fikk ikke kopiert. Kopier adressen i adressefeltet i stedet.'))
  }
})

/** Opens or closes the settings. The counter makes room for them, so every change shows at once. */
function openPanel(open, { focus = true } = {}) {
  panel.hidden = !open
  document.body.classList.toggle('has-panel', open)
  $('settings').setAttribute('aria-expanded', String(open))
  $('copied').textContent = ''
  if (open) showFaces()
  if (focus) (open ? $('panel-title') : $('settings')).focus()
  wake()
}

// The bar

$('toggle').addEventListener('click', toggle)
$('reset').addEventListener('click', () => {
  counter.reset()
  showRunning()
})
$('less').addEventListener('click', () => counter.add(isCount() ? -1 : -60))
$('more').addEventListener('click', () => counter.add(isCount() ? 1 : 60))
$('settings').addEventListener('click', () => openPanel(panel.hidden))
counter.addEventListener('counter-change', showRunning)

// Fullscreen. A page may only ask for it when somebody has just clicked
// or pressed a key, which is what happens here.
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen?.().catch(() => {})
}
$('full').hidden = !document.fullscreenEnabled
$('full').addEventListener('click', fullscreen)
$('stage').addEventListener('dblclick', (event) => {
  if (!event.target.closest('.app-bar')) fullscreen()
})
document.addEventListener('fullscreenchange', () => {
  $('full').firstElementChild.textContent = document.fullscreenElement ? 'Avslutt fullskjerm' : 'Fullskjerm'
  wake()
})

// A screen showing a counter that runs should not go to sleep
let lock = null
let asking = false
async function keepAwake() {
  if (!navigator.wakeLock || asking) return
  const wanted = counter.running && !document.hidden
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
}
document.addEventListener('visibilitychange', keepAwake)

// The bar goes away when nothing has been touched for a while, and comes
// back with the mouse, a key or a finger. It stays while the counter waits
// to be started, while the settings are open, and while it is in use.
let idleTimer = 0
let hovering = false
let lastPoint = ''

function wake() {
  document.body.classList.remove('is-idle')
  clearTimeout(idleTimer)
  idleTimer = setTimeout(rest, IDLE_MS)
}

function rest() {
  const focused = bar.contains(document.activeElement) && document.activeElement.matches(':focus-visible')
  const waiting = canRun() && !counter.running && !atEnd()
  if (!panel.hidden || hovering || focused || waiting) return
  document.body.classList.add('is-idle')
}

addEventListener('pointermove', (event) => {
  // The browser also sends a move when something has moved under a mouse that lies still
  const point = event.clientX + ',' + event.clientY
  if (point === lastPoint) return
  lastPoint = point
  wake()
})
addEventListener('pointerdown', wake)
addEventListener('focusin', wake)
addEventListener('focusout', wake)
bar.addEventListener('pointerenter', () => (hovering = true))
bar.addEventListener('pointerleave', () => {
  hovering = false
  wake()
})

addEventListener('keydown', (event) => {
  wake()
  if (event.key === 'Escape' && !panel.hidden) return openPanel(false)
  if (!state.keys || event.metaKey || event.ctrlKey || event.altKey || event.target.closest('input, select, textarea, button, a')) return
  if (event.key === ' ') toggle()
  else if (event.key.toLowerCase() === 'f') fullscreen()
  else return
  event.preventDefault()
})

// Another link pasted into the same tab
addEventListener('hashchange', () => {
  state = read(location.hash.slice(1))
  apply()
  if (!state.menu) document.body.classList.add('is-idle')
})

// A link to a file on a disk only works on that disk
$('share').hidden = !location.protocol.startsWith('http')
bar.hidden = false
apply()
// The first time, the settings are open: that is where one starts
if (!state.menu) document.body.classList.add('is-idle')
else if (!fromAddress && saved === null) openPanel(true, { focus: false })
else wake()
