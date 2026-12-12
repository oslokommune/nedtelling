// Makes the app one file, dist/nedtelling.html: the page in app/ with its
// script, its styles and Oslo Sans inside it. The file needs nothing else,
// so it can be opened from a disk, sent as an attachment or put on any
// web server.
//
//   npm run build
//
// No dependencies: the modules are put together by bundle() below, which
// knows only the forms of import and export this repo uses.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(import.meta.url), '../..')
const file = (path) => resolve(root, path)
const text = (path) => readFile(file(path), 'utf8')
const started = Date.now()

function fail(reason) {
  console.error(`✗ Bygg  ${reason}`)
  process.exit(1)
}

/**
 * One script of a module and all it imports. Each module becomes a
 * function that returns what it exports, run in the order they depend on
 * each other. Understands, at the start of a line:
 *
 *   import { a, b as c } from './x.js'      import d from './x.js'
 *   export const|let|function|class name    export default …
 *
 * Anything else that looks like an import or export stops the build.
 */
async function bundle(entry) {
  const seen = new Set()
  const parts = []
  const id = (path) => JSON.stringify(relative(root, path))

  async function add(path) {
    if (seen.has(path)) return
    seen.add(path)
    const needs = []
    const gives = []
    const code = (await readFile(path, 'utf8'))
      .replace(/^import\s+(\{[^}]*\}|\w+)\s+from\s+'([^']+)'\s*;?[ \t]*$/gm, (line, what, from) => {
        const other = resolve(dirname(path), from)
        needs.push(other)
        const names = what.startsWith('{') ? what.replace(/(\w+)\s+as\s+(\w+)/g, '$1: $2') : `{ default: ${what} }`
        return `const ${names} = modules[${id(other)}]`
      })
      .replace(/^export\s+(const|let|function|class)\s+(\w+)/gm, (line, kind, name) => {
        gives.push(name)
        return `${kind} ${name}`
      })
      .replace(/^export\s+default\s+/m, () => {
        gives.push('default: theDefault')
        return 'const theDefault = '
      })
    const left = code.match(/^(import|export)\b.*$/m)
    if (left) fail(`${relative(root, path)}: bundle() i tools/build-app.mjs kjenner ikke «${left[0]}»`)
    for (const other of needs) await add(other)
    parts.push(`// ${relative(root, path)}\nmodules[${id(path)}] = (() => {\n${code}\nreturn { ${gives.join(', ')} }\n})()`)
  }

  await add(entry)
  return `(() => {\n'use strict'\nconst modules = {}\n${parts.join('\n\n')}\n})()\n`
}

// The weights the page uses: light for what people type, regular and medium for the rest, bold for digits in plain type
const WEIGHTS = [[300, 'Light'], [400, 'Regular'], [500, 'Medium'], [700, 'Bold']]
const fonts = await Promise.all(WEIGHTS.map(async ([weight, name]) => {
  const data = await readFile(file(`node_modules/@oslokommune/punkt-assets/dist/fonts/OsloSans-${name}.woff2`))
  return `@font-face{font-display:swap;font-family:Oslo Sans;font-style:normal;font-weight:${weight};src:url(data:font/woff2;base64,${data.toString('base64')}) format("woff2")}`
}))

// Punkt's own @font-face rules point to files beside it; the ones above replace them
const punkt = (await text('node_modules/@oslokommune/punkt-css/dist/css/pkt.min.css')).replace(/@font-face\{[^}]*\}/g, '')
const styles = [...fonts, punkt, await text('src/oslo-counter.css'), await text('app/app.css')].join('\n')

// A script ends at the first "</script" in it, wherever that stands
const script = (await bundle(file('app/app.js'))).replaceAll('</script', '<\\/script')

const { version } = JSON.parse(await text('package.json'))
let links = 0
const page = (await text('app/index.html'))
  .replace('<!doctype html>', () => `<!doctype html>\n<!-- Nedtelling ${version}. Laget av tools/build-app.mjs fra app/ og src/: endre der, ikke her. -->`)
  // The first style sheet becomes all of them; the other links and the script tag go
  .replace(/^\s*<link rel="stylesheet" href="[^"]+">\n/gm, () => (links++ ? '' : `<style>\n${styles}\n</style>\n`))
  .replace(/^\s*<script type="module" src="[^"]+"><\/script>\n/m, '')
  .replace('</body>', () => `<script>\n${script}</script>\n</body>`)

// Nothing in the file may point out of it
const outside = [...styles.matchAll(/url\(\s*["']?(?!data:|#)([^)"']+)/g)].map((match) => match[1])
if (outside.length) fail(`stilene peker ut av filen: ${[...new Set(outside)].join(', ')}`)
if (links !== 3 || !page.includes(script) || /<(link|script)\s[^>]*(href|src)="(?!data:)/.test(page.replace(script, ''))) fail('app/index.html har lenker eller skript som ikke ble bygget inn')

await mkdir(file('dist'), { recursive: true })
await writeFile(file('dist/nedtelling.html'), page)
const clock = new Date().toLocaleTimeString('nb-NO')
const seconds = ((Date.now() - started) / 1000).toLocaleString('nb-NO', { maximumFractionDigits: 1 })
console.log(`✓ ${clock}  Bygg  dist/nedtelling.html · ${Math.round(Buffer.byteLength(page) / 1024)} kB · ${seconds} s`)
