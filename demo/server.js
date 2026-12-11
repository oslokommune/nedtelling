// The app and the demo pages, served from this folder's parent. No dependencies:
//   node demo/server.js          → http://localhost:5199
//   PORT=8080 HOST=0.0.0.0 node demo/server.js   (to reach it from a phone)
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(import.meta.url), '../..')
const port = Number(process.env.PORT) || 5199
const host = process.env.HOST || 'localhost'

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.md': 'text/plain; charset=utf-8',
}

// Punkt's CSS refers to its fonts as "../fonts/…", so they share a folder here
const MOUNTS = [
  ['/punkt/css/', 'node_modules/@oslokommune/punkt-css/dist/css/'],
  ['/punkt/fonts/', 'node_modules/@oslokommune/punkt-assets/dist/fonts/'],
  ['/src/', 'src/'],
  ['/app/', 'app/'],
  ['/demo/', 'demo/'],
]

// /1 to /4 were the variants before the app had its settings; the links still work
const VARIANTS = ['flap', 'matrix', 'build', 'roll']

function fileFor(path) {
  if (path === '/') return 'app/index.html'
  // The app as one file, as `npm run build` made it
  if (path === '/fil') return 'dist/nedtelling.html'
  if (path === '/uten-js') return 'demo/no-js.html'
  if (path === '/eksempler') return 'demo/examples.html'
  if (path === '/siffer') return 'demo/digits.html'
  for (const [prefix, folder] of MOUNTS) {
    if (path.startsWith(prefix)) return folder + normalize(path.slice(prefix.length)).replace(/^(\.\.[/\\])+/, '')
  }
  return null
}

createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://x').pathname)
  // The demo pages have no icon; browsers ask all the same
  if (path === '/favicon.ico') return response.writeHead(204).end()
  const variant = VARIANTS[Number(path.slice(1)) - 1]
  if (variant) return response.writeHead(302, { Location: '/#bevegelse=' + variant }).end()
  const file = fileFor(path)
  const full = file && join(root, file)
  if (!full || !full.startsWith(root)) return response.writeHead(404).end('Fant ikke ' + path)
  try {
    const body = await readFile(full)
    // Never cached: the demo is for trying out changes
    response.writeHead(200, { 'Content-Type': TYPES[extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body)
  } catch {
    response.writeHead(404).end('Fant ikke ' + path)
  }
}).listen(port, host, () => {
  console.log(`Appen: http://${host}:${port}  (som én fil: /fil, i bokser: /eksempler, alle sifre: /siffer, uten JavaScript: /uten-js)`)
})
