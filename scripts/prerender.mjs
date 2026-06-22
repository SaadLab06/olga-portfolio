// Post-build: inject the page markup into #root in dist/index.html so the
// content is present in the static HTML (crawlable / fast first paint).
// React still mounts on load and takes over interactivity.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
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

// Inline the app CSS so it doesn't block first paint (removes a render-blocking request)
const cssMatch = html.match(/<link rel="stylesheet"[^>]*href="\.?\/?(assets\/[^"]+\.css)"[^>]*>/)
let inlinedCss = false
if (cssMatch) {
  const cssFile = join(root, 'dist', cssMatch[1])
  if (existsSync(cssFile)) {
    html = html.replace(cssMatch[0], `<style>${readFileSync(cssFile, 'utf8')}</style>`)
    inlinedCss = true
  }
}
writeFileSync(indexPath, html)
console.log(`prerender: injected ${page.length} chars into #root; css inlined: ${inlinedCss}`)
