/**
 * Verifies the scroll progress indicator.
 *
 * The thing most likely to be subtly wrong is tip alignment: the glowing head
 * is driven by its own tween, so it can drift away from the rail's leading
 * edge. This measures both at several scroll positions and reports the gap.
 *
 * Usage: node scripts/check-progressbar.mjs [width]
 */
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const width = +(process.argv[2] || 1440)
const root = new URL('../', import.meta.url).pathname
const ROOT = join(root, 'out')
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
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
const base = `http://127.0.0.1:${server.address().port}`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width, height: 900 } })
await page.goto(`${base}/`, { waitUntil: 'load' })
await page.waitForTimeout(800)

const probe = () =>
  page.evaluate(() => {
    const host = document.querySelector('[aria-hidden="true"].fixed.inset-x-0.top-0')
    if (!host) return null
    const [rail, tip] = host.children
    const r = rail.getBoundingClientRect()
    const t = tip.getBoundingClientRect()
    const max = document.documentElement.scrollHeight - innerHeight
    return {
      progress: +(scrollY / max).toFixed(3),
      railRight: Math.round(r.right),
      tipCentre: Math.round(t.left + t.width / 2),
      tipW: Math.round(t.width),
      tipH: Math.round(t.height),
      railH: Math.round(r.height),
      tipOpacity: +getComputedStyle(tip).opacity.slice(0, 4),
    }
  })

const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
console.log(`viewport ${width}px | scrollable ${max}px\n`)
console.log('progress  railRight  tipCentre   gap   tipOpacity')

let worst = 0
for (const frac of [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1]) {
  await page.evaluate((y) => scrollTo(0, y), max * frac)
  // Let the 0.25s scrub catch up before measuring.
  await page.waitForTimeout(700)
  const s = await probe()
  if (!s) {
    console.log('  indicator not found')
    break
  }
  const gap = s.tipCentre - s.railRight
  worst = Math.max(worst, Math.abs(gap))
  console.log(
    `  ${String(s.progress).padEnd(8)} ${String(s.railRight).padStart(8)} ${String(
      s.tipCentre
    ).padStart(10)} ${String(gap).padStart(6)}   ${s.tipOpacity}`
  )
}

const geom = await probe()
console.log(`\nrail height ${geom.railH}px | tip ${geom.tipW}x${geom.tipH}px`)
console.log(`worst tip/rail misalignment: ${worst}px`)

// Does the tip stay circular at low progress? (the squash failure mode)
await page.evaluate((y) => scrollTo(0, y), max * 0.07)
await page.waitForTimeout(700)
const low = await probe()
console.log(`tip at 7% progress: ${low.tipW}x${low.tipH}px (must stay square)`)

await mkdir(join(root, 'assets/previews'), { recursive: true })
// Zoomed capture of the indicator at mid progress for a visual check.
await page.evaluate((y) => scrollTo(0, y), max * 0.42)
await page.waitForTimeout(800)
await page.screenshot({
  path: join(root, 'assets/previews', 'progressbar.png'),
  clip: { x: 0, y: 0, width, height: 14 },
})

await browser.close()
server.close()
