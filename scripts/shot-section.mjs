/**
 * Screenshots the top of one section, at a real scroll position, so a
 * placement can be judged without capturing the whole page.
 *
 * Usage: node scripts/shot-section.mjs <section-id> [theme] [outName]
 */
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const [id = 'services', theme = 'dark', outName] = process.argv.slice(2)
const root = new URL('../', import.meta.url).pathname
const ROOT = join(root, 'out')
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
}
const server = createServer(async (req, res) => {
  try {
    let p = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^(\.\.[/\\])+/, '')
    if (p.endsWith('/')) p += 'index.html'
    let f = join(ROOT, p)
    let body
    try {
      body = await readFile(f)
    } catch {
      f = join(ROOT, p + '.html')
      body = await readFile(f)
    }
    res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' })
    res.end(body)
  } catch {
    res.writeHead(404).end('x')
  }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

/*
  The theme has to be seeded before the document runs. next-themes reads
  localStorage in a blocking script and re-asserts it on hydration, so setting
  the attribute after load gets overwritten and the screenshot comes back dark.
*/
if (theme === 'light') {
  await page.addInitScript(() => localStorage.setItem('theme', 'light'))
}
await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'load' })
await page.waitForTimeout(500)
const applied = await page.evaluate(() => ({
  attr: document.documentElement.getAttribute('data-theme'),
  cls: document.documentElement.className,
}))
console.log(`theme requested: ${theme} | applied:`, applied)

// Scroll so the section's top edge sits just under the sticky header.
await page.evaluate((sel) => {
  const el = document.querySelector(sel)
  scrollTo(0, el.getBoundingClientRect().top + scrollY - 70)
}, `#${id}`)
await page.waitForTimeout(1800)

await mkdir(join(root, 'assets/previews'), { recursive: true })
const out = join(root, 'assets/previews', `${outName || `section-${id}-${theme}`}.png`)
await page.screenshot({ path: out })
await browser.close()
server.close()
console.log(out)
