// Post-build: inject the page markup into #root in dist/index.html so the
// content is present in the static HTML (crawlable / fast first paint).
// React still mounts on load and takes over interactivity.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const base = process.env.VITE_MEDIA_BASE
const MEDIA = base ? base.replace(/\/?$/, '/') : ''

const page = readFileSync(join(root, 'src/page.html'), 'utf8').replaceAll('%MEDIA%', MEDIA)
const indexPath = join(root, 'dist/index.html')
let html = readFileSync(indexPath, 'utf8')

if (!html.includes('<div id="root"></div>')) {
  console.error('prerender: <div id="root"></div> not found in dist/index.html')
  process.exit(1)
}
html = html.replace('<div id="root"></div>', `<div id="root"><div>${page}</div></div>`)
writeFileSync(indexPath, html)
console.log(`prerender: injected ${page.length} chars of content into #root`)
