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
import { Script } from 'node:vm'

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

/**
 * Splits CSS into its statements at one level: style rules and at-rules,
 * each `{ head, body }` (`body` null for a statement without a block).
 */
function statements(css) {
  const out = []
  let depth = 0, start = 0, open = -1
  for (let i = 0; i < css.length; i++) {
    const ch = css[i]
    if (ch === '{') {
      if (depth++ === 0) open = i
    } else if (ch === '}') {
      if (--depth === 0) {
        out.push({ head: css.slice(start, open).trim(), body: css.slice(open + 1, i) })
        start = i + 1
      }
    } else if (ch === ';' && depth === 0) {
      out.push({ head: css.slice(start, i).trim(), body: null })
      start = i + 1
    }
  }
  return out
}

/** Splits a selector list at the commas that are not inside brackets. */
function selectorsOf(list) {
  const out = []
  let depth = 0, start = 0
  for (let i = 0; i < list.length; i++) {
    if ('(['.includes(list[i])) depth++
    else if (')]'.includes(list[i])) depth--
    else if (list[i] === ',' && depth === 0) {
      out.push(list.slice(start, i))
      start = i + 1
    }
  }
  return [...out, list.slice(start)]
}

/**
 * Punkt's stylesheet with only the rules this page can use: those whose
 * selectors name no Punkt class the page lacks, and no Punkt element. The
 * whole sheet is four hundred kilobytes, and the page uses a tenth of it.
 * A class inside :not() need not be there for the rule to count; a rule
 * with :is() or :where() is kept as it is, to be on the safe side.
 */
function prune(css, used) {
  const keeps = (selector) => {
    if (/:(is|where)\(/.test(selector)) return true
    const needed = selector.replace(/:not\([^)]*\)/g, '')
    if (/(^|[\s>+~(])pkt-[a-z]/.test(needed)) return false
    return (needed.match(/\.pkt-[\w-]+/g) || []).every((name) => used.has(name.slice(1)))
  }
  const walk = (text) => statements(text).map(({ head, body }) => {
    if (body === null) return head.startsWith('@charset') || head.startsWith('@import') ? '' : head + ';'
    if (head.startsWith('@font-face')) return ''
    if (/^@(media|supports|layer|container)/.test(head)) {
      const inner = walk(body)
      return inner ? `${head}{${inner}}` : ''
    }
    if (head.startsWith('@')) return `${head}{${body}}`
    const kept = selectorsOf(head).filter(keeps)
    return kept.length ? `${kept.join(',')}{${body}}` : ''
  }).join('')
  let out = walk(css)
  // Keyframes nothing asks for any more
  out = statements(out).map(({ head, body }) => {
    const name = head.match(/^@(?:-webkit-)?keyframes\s+([\w-]+)/)?.[1]
    if (body === null) return head + ';'
    return name && !new RegExp(`animation[^;}]*\\b${name}\\b`).test(out) ? '' : `${head}{${body}}`
  }).join('')
  return out
}

/**
 * A script without its comments and its indentation: every block that
 * begins a line with a slash and a star (those of the script, and those of
 * the styles it carries in its strings), every line that is only a line
 * comment, and the spaces at the start of each line. The source files keep
 * theirs; the file people download has no use for them. (Names are not
 * shortened: that takes a real minifier, and this repo has no dependencies.)
 */
function bare(script) {
  // A comment that ends in the middle of a line would take what follows it along
  const mixed = script.match(/^[ \t]*\/\*(?:(?!\*\/)[\s\S])*\*\/[ \t]*\S.*$/m)
  if (mixed) fail(`bare() i tools/build-app.mjs tåler ikke kode etter en kommentar på samme linje: «${mixed[0].split('\n').at(-1).trim()}»`)
  return script
    .replace(/^[ \t]*\/\*[\s\S]*?\*\/[ \t]*\n/gm, '')
    .replace(/^[ \t]*\/\/.*\n/gm, '')
    // Indentation and empty lines: the strings that span lines are styles and markup, where they mean nothing
    .replace(/^[ \t]+/gm, '')
    .replace(/\n{2,}/g, '\n')
}

const script = bare(await bundle(file('app/app.js')))
// It must still be a script: stripping is done with patterns, not by reading the language
try {
  new Script(script)
} catch (error) {
  fail(`skriptet ble ugyldig da kommentarene ble tatt ut: ${error.message}`)
}
const markup = await text('app/index.html')

// The Punkt classes the page and its script use
const used = new Set((markup + script).match(/pkt-[\w-]+/g))
const punkt = prune(await text('node_modules/@oslokommune/punkt-css/dist/css/pkt.min.css'), used)
const own = [punkt, await text('src/oslo-counter.css'), await text('app/app.css')].join('\n')

// Oslo Sans, in the weights the styles and the script ask for. Punkt's own
// @font-face rules point to files beside it; these replace them.
const NAMES = { 300: 'Light', 400: 'Regular', 500: 'Medium', 700: 'Bold' }
const asked = new Set(['400', ...[...(own + script).matchAll(/font(?:-weight)?:[^;}]*?\b([1-9]00)\b/g)].map((match) => match[1]), ...[...script.matchAll(/TYPE_WEIGHT = (\d+)/g)].map((match) => match[1])])
const weights = Object.keys(NAMES).filter((weight) => asked.has(weight) || own.includes(`font-weight:${weight}`))
const fonts = await Promise.all(weights.map(async (weight) => {
  const data = await readFile(file(`node_modules/@oslokommune/punkt-assets/dist/fonts/OsloSans-${NAMES[weight]}.woff2`))
  return `@font-face{font-display:swap;font-family:Oslo Sans;font-style:normal;font-weight:${weight};src:url(data:font/woff2;base64,${data.toString('base64')}) format("woff2")}`
}))
const styles = [...fonts, own].join('\n')

// The icon, inside the file like everything else
const icon = `data:image/svg+xml;base64,${Buffer.from(await text('app/icon.svg')).toString('base64')}`

// A script ends at the first "</script" in it, wherever that stands
const inline = script.replaceAll('</script', '<\\/script')

const { version } = JSON.parse(await text('package.json'))
let links = 0
const page = markup
  .replace('<!doctype html>', () => `<!doctype html>\n<!-- Nedtelling ${version}. Laget av tools/build-app.mjs fra app/ og src/: endre der, ikke her. -->`)
  // The first style sheet becomes all of them; the other links and the script tag go
  .replace(/^\s*<link rel="stylesheet" href="[^"]+">\n/gm, () => (links++ ? '' : `<style>\n${styles}\n</style>\n`))
  .replace(/^\s*<script type="module" src="[^"]+"><\/script>\n/m, '')
  .replace('</body>', () => `<script>\n${inline}</script>\n</body>`)
  .replace('<link rel="icon" href="/app/icon.svg"', () => `<link rel="icon" href="${icon}"`)

// Nothing in the file may point out of it
const outside = [...styles.matchAll(/url\(\s*["']?(?!data:|#)([^)"']+)/g)].map((match) => match[1])
if (outside.length) fail(`stilene peker ut av filen: ${[...new Set(outside)].join(', ')}`)
if (links !== 3 || !page.includes(inline) || /<(link|script)\s[^>]*(href|src)="(?!data:)/.test(page.replace(inline, ''))) fail('app/index.html har lenker eller skript som ikke ble bygget inn')

await mkdir(file('dist'), { recursive: true })
await writeFile(file('dist/nedtelling.html'), page)
const clock = new Date().toLocaleTimeString('nb-NO')
const seconds = ((Date.now() - started) / 1000).toLocaleString('nb-NO', { maximumFractionDigits: 1 })
const kB = (textOrBytes) => Math.round(Buffer.byteLength(textOrBytes) / 1024)
console.log(`✓ ${clock}  Bygg  dist/nedtelling.html · ${kB(page)} kB (skrift ${kB(fonts.join(''))}, stiler ${kB(own)}, skript ${kB(inline)}) · ${seconds} s`)
