/**
 * Captures a section at several scroll positions, to check scroll-linked
 * behaviour (sticky columns, reveals firing one at a time).
 *
 * Usage: node scripts/shot-scroll.mjs <section-id> <steps> [width] [theme]
 */
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const [id = 'services', steps = '4', width = '1440', theme = 'dark'] = process.argv.slice(2)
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
const page = await browser.newPage({ viewport: { width: +width, height: 900 } })
await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'load' })
if (theme === 'light') {
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'))
}
await page.waitForTimeout(400)

const box = await page.evaluate((sel) => {
  const el = document.querySelector(sel)
  const r = el.getBoundingClientRect()
  return { top: r.top + scrollY, height: r.height }
}, `#${id}`)
console.log(`#${id} height: ${Math.round(box.height)}px`)

await mkdir(join(root, 'assets/previews'), { recursive: true })
const n = +steps
for (let i = 0; i < n; i++) {
  const y = box.top - 70 + (box.height / n) * i
  await page.evaluate((v) => scrollTo(0, v), y)
  await page.waitForTimeout(1500)
  await page.screenshot({ path: join(root, 'assets/previews', `scroll-${id}-${i + 1}.png`) })
}

await browser.close()
server.close()
console.log(`${n} frames written`)
