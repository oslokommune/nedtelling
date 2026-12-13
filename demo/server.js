// The app and the demo pages, served from this folder's parent. No dependencies:
//   node demo/server.js          → http://localhost:5199
//   PORT=8080 HOST=0.0.0.0 node demo/server.js   (to reach it from a phone)
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(import.meta.url), '../..')
const port = Number(process.env.PORT) || 5199
const host = process.env.HOST || 'localhost'

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.md': 'text/plain; charset=utf-8',
}

/** The pages, by their address. */
const PAGES = {
  '/': 'app/index.html',
  // The app as one file, as `npm run build` made it
  '/fil': 'dist/nedtelling.html',
  '/uten-js': 'demo/no-js.html',
  '/eksempler': 'demo/examples.html',
  '/siffer': 'demo/digits.html',
  '/nye-siffer': 'demo/lab.html',
}

// Punkt's CSS refers to its fonts as "../fonts/…", so they share a folder here
const MOUNTS = [
  ['/punkt/css/', 'node_modules/@oslokommune/punkt-css/dist/css/'],
  ['/punkt/fonts/', 'node_modules/@oslokommune/punkt-assets/dist/fonts/'],
  ['/src/', 'src/'],
  ['/app/', 'app/'],
  ['/demo/', 'demo/'],
]

/** The file an address stands for, or null: a page, or a file inside one of the folders that are served. */
function fileFor(path) {
  if (Object.hasOwn(PAGES, path)) return resolve(root, PAGES[path])
  for (const [prefix, folder] of MOUNTS) {
    if (!path.startsWith(prefix)) continue
    const inside = resolve(root, folder)
    const file = resolve(inside, path.slice(prefix.length))
    // Nothing outside the folder, whatever the address says («../»)
    return file.startsWith(inside + sep) ? file : null
  }
  return null
}

createServer(async (request, response) => {
  let path
  try {
    path = decodeURIComponent(new URL(request.url, 'http://x').pathname)
  } catch {
    // An address that cannot be read («/%»)
    return response.writeHead(400).end('Ugyldig adresse')
  }
  // The demo pages have no icon; browsers ask all the same
  if (path === '/favicon.ico') return response.writeHead(204).end()
  const file = fileFor(path)
  try {
    if (!file) throw new Error('No such page')
    const body = await readFile(file)
    // Never cached: the demo is for trying out changes
    response.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body)
  } catch {
    response.writeHead(404).end('Fant ikke ' + path)
  }
}).listen(port, host, () => {
  console.log(`Appen: http://${host}:${port}  (som én fil: /fil, i bokser: /eksempler, alle sifre: /siffer, utkast til nye sifre: /nye-siffer, uten JavaScript: /uten-js)`)
})
