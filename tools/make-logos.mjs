// Writes src/logos.js from the official Oslo logo files of the design
// manual (designmanual.oslo.kommune.no/oslologo), one for each colour theme.
//   node tools/make-logos.mjs <folder with oslo-logo-*.svg>
// The files have air round the drawing built in; the drawing itself is the
// same box in all of them, and that is what is kept.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const folder = process.argv[2]
const DRAWING = '78.6 78.6 300 154'
// The light logos are the negative drawing, with a thinner stroke; each file is used as it is
const FILES = { lightBlue: ['lyseblaa', '#b3f5ff'], lightGreen: ['lysegronn', '#c7f6c9'], darkBlue: ['morkeblaa', '#2a2859'], darkGreen: ['morkegronn', '#034b45'], black: ['sort', '#000'], white: ['hvit', '#fff'] }

const logos = {}
for (const [name, [file, fill]] of Object.entries(FILES)) {
  const svg = readFileSync(join(folder, `oslo-logo-${file}.svg`), 'utf8')
  const paths = [...svg.matchAll(/<(path|polygon|rect|circle)\b[^>]*>/g)].map((match) => match[0].replace(/\sclass="[^"]*"/, ''))
  logos[name] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${DRAWING}" fill="${fill}" role="img" aria-label="Oslo">${paths.join('')}</svg>`
}

writeFileSync(new URL('../src/logos.js', import.meta.url), `/**
 * The Oslo logo, in the colours the design manual allows on each of the
 * counter's backgrounds. Made by tools/make-logos.mjs from the official
 * files; don't edit the drawings by hand.
 */
export const LOGOS = ${JSON.stringify(logos, null, 2)}
`)
console.log(Object.entries(logos).map(([name, svg]) => `${name}: ${svg.length} tegn`).join('\n'))
