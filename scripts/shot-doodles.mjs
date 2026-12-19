/**
 * Screenshots each illustration placement in both themes.
 *
 * Usage: node scripts/shot-doodles.mjs
 */
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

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
  '.xml': 'application/xml',
  '.txt': 'text/plain',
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
    // Serve the exported 404.html, the way a static host would, so the
    // not-found page can actually be screenshotted.
    try {
      const body = await readFile(join(ROOT, '404.html'))
      res.writeHead(404, { 'content-type': 'text/html' })
      res.end(body)
    } catch {
      res.writeHead(404).end('no 404.html in out/')
    }
  }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}`

const outDir = join(root, 'assets/previews')
await mkdir(outDir, { recursive: true })

const browser = await chromium.launch()

for (const theme of ['dark', 'light']) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  await page.goto(`${base}/`, { waitUntil: 'load' })
  if (theme === 'light') {
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'light')
      localStorage.setItem('theme', 'light')
    })
  }
  await page.waitForTimeout(600)

  for (const id of ['services', 'contact']) {
    const el = page.locator(`#${id}`)
    await el.scrollIntoViewIfNeeded()
    // Let the reveal tweens and the parallax settle before capturing.
    await page.waitForTimeout(1600)
    await el.screenshot({ path: join(outDir, `doodle-${id}-${theme}.png`) })
  }

  await page.goto(`${base}/this-page-does-not-exist`, { waitUntil: 'load' })
  if (theme === 'light') {
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'))
  }
  await page.waitForTimeout(700)
  await page.screenshot({ path: join(outDir, `doodle-404-${theme}.png`) })
  await page.close()
}

await browser.close()
server.close()
console.log(`wrote 6 screenshots to assets/previews/`)
