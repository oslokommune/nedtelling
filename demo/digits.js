// Shows every face in src/faces.js: the digits 0 to 9 in a row, as big as
// the panel allows.
import { FACES, closestPair } from '/src/faces.js'
import { THEMES, isTheme } from '/src/palette.js'
import { drawFace } from '/src/face-preview.js'

const sets = document.getElementById('sets')
const themes = document.getElementById('themes')
let themeName = new URLSearchParams(location.search).get('farge')
if (!isTheme(themeName)) themeName = 'blue'

/** The air a panel has on each side of its row of digits, twice: its padding in digits.css. */
const PANEL_AIR = 48

function draw() {
  themes.replaceChildren(...Object.entries(THEMES).map(([id, t]) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = `pkt-btn pkt-btn--xsmall ${id === themeName ? 'pkt-btn--primary' : 'pkt-btn--secondary'}`
    button.setAttribute('aria-pressed', String(id === themeName))
    button.innerHTML = `<span class="pkt-btn__text">${t.title}</span>`
    button.addEventListener('click', () => {
      themeName = id
      history.replaceState(null, '', id === 'blue' ? '/siffer' : `/siffer?farge=${id}`)
      draw()
    })
    return button
  }))

  sets.replaceChildren(...FACES.map((face, index) => {
    const figure = document.createElement('figure')
    figure.className = 'digits-set'
    figure.innerHTML = '<div class="digits-panel"><div class="digits-row" aria-hidden="true"></div></div><figcaption class="pkt-txt-16"><strong></strong><span></span><span class="digits-close"></span></figcaption>'
    figure.querySelector('.digits-panel').style.setProperty('--bg', THEMES[themeName].bg)
    figure.querySelector('strong').textContent = `${index + 1}. ${face.title}`
    figure.querySelector('span').textContent = face.how
    // A face in plain type has no modules to count
    const close = closestPair(face)
    if (close) figure.querySelector('.digits-close').textContent = `Likest: ${close.a} og ${close.b}, som skiller seg i ${close.differ} av ${close.of} moduler.`
    else figure.querySelector('.digits-close').remove()
    return figure
  }))

  // Sized after the panels are in the page, from the room they got
  FACES.forEach((face, index) => {
    const row = sets.children[index].querySelector('.digits-row')
    drawFace(row, face, THEMES[themeName], { width: row.parentElement.clientWidth - PANEL_AIR })
  })
}

// The face in plain type is measured in Oslo Sans, so it waits for the font
document.fonts.ready.then(draw)
let timer
addEventListener('resize', () => {
  clearTimeout(timer)
  timer = setTimeout(draw, 150)
})
