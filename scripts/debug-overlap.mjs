/**
 * Audits every GSAP-animated element on the page for a stuck end state.
 *
 * Scrolls the whole page at reading pace, then settles and reports any
 * animated node left with a residual transform or an opacity below 1, plus
 * any pair of siblings whose boxes overlap.
 *
 * Usage: node scripts/debug-overlap.mjs [url]
 */
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

/*
  The static server runs in-process. Backgrounding `python3 -m http.server`
  from a tool call did not survive the shell exiting, and owning the server
  here means the script has no external setup step.
*/
const ROOT = new URL('../out/', import.meta.url).pathname
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
}

const server = createServer(async (req, res) => {
  try {
    let p = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^(\.\.[/\\])+/, '')
    if (p.endsWith('/')) p += 'index.html'
    let file = join(ROOT, p)
    let body
    try {
      body = await readFile(file)
    } catch {
      file = join(ROOT, p + '.html')
      body = await readFile(file)
    }
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' })
    res.end(body)
  } catch {
    res.writeHead(404).end('not found')
  }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const url = process.argv[2] || `http://127.0.0.1:${server.address().port}/`

/** Collects every element GSAP touches, by the same selectors AnimScope uses. */
const collect = () => {
  const set = new Set()
  document.querySelectorAll('[data-anim]').forEach((el) => set.add(el))
  document.querySelectorAll('[data-stagger]').forEach((box) => {
    const sel = box.getAttribute('data-stagger')
    if (sel) box.querySelectorAll(sel).forEach((el) => set.add(el))
  })
  document.querySelectorAll('[data-count], [data-parallax]').forEach((el) => set.add(el))

  const stuck = []
  set.forEach((el) => {
    const cs = getComputedStyle(el)
    const t = cs.transform
    const isIdentity = t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)'
    // Parallax is scroll-linked, so a residual transform there is expected.
    if (el.hasAttribute('data-parallax')) return
    if (!isIdentity || +cs.opacity < 0.995) {
      stuck.push({
        sel:
          el.tagName.toLowerCase() +
          (el.className && typeof el.className === 'string'
            ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.')
            : ''),
        section: el.closest('section[id]')?.id || '(none)',
        text: (el.textContent || '').trim().slice(0, 30),
        opacity: +cs.opacity,
        transform: t,
      })
    }
  })
  return stuck
}

const overlaps = () => {
  const bad = []
  document.querySelectorAll('[data-stagger]').forEach((box) => {
    const sel = box.getAttribute('data-stagger')
    if (!sel) return
    const kids = [...box.querySelectorAll(sel)]
    // Only meaningful for block-flow siblings, so skip wrapped flex rows.
    for (let i = 0; i < kids.length - 1; i++) {
      const a = kids[i].getBoundingClientRect()
      const b = kids[i + 1].getBoundingClientRect()
      if (a.left === b.left && b.top < a.bottom - 1) {
        bad.push({
          section: kids[i].closest('section[id]')?.id || '(none)',
          a: (kids[i].textContent || '').trim().slice(0, 28),
          b: (kids[i + 1].textContent || '').trim().slice(0, 28),
          px: Math.round(a.bottom - b.top),
        })
      }
    }
  })
  return bad
}

const browser = await chromium.launch()
const page = await browser.newPage({
  viewport: { width: 1280, height: 720 },
  reducedMotion: process.env.REDUCED ? 'reduce' : 'no-preference',
})
if (process.env.REDUCED) console.log('(prefers-reduced-motion: reduce)\n')
await page.goto(url, { waitUntil: 'load' })
await page.waitForTimeout(1200)

const height = await page.evaluate(() => document.body.scrollHeight)
const seen = new Map()

for (let y = 0; y < height; y += 140) {
  await page.evaluate((v) => scrollTo(0, v), y)
  await page.waitForTimeout(80)
  for (const o of await page.evaluate(overlaps)) {
    const key = `${o.section}|${o.a}|${o.b}`
    if (!seen.has(key) || seen.get(key).px < o.px) seen.set(key, o)
  }
}

console.log(`=== OVERLAPPING TEXT (${seen.size} distinct) ===`)
for (const o of seen.values()) {
  console.log(`  [${o.section}] "${o.a}" over "${o.b}" — up to ${o.px}px`)
}

// Settle: go to the bottom, wait out every animation, then walk back up.
await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
await page.waitForTimeout(2000)
for (let y = height; y > 0; y -= 400) {
  await page.evaluate((v) => scrollTo(0, v), y)
  await page.waitForTimeout(120)
}
await page.waitForTimeout(2000)

const stuck = await page.evaluate(collect)
console.log(`\n=== STUCK END STATES (${stuck.length}) ===`)
const byTransform = {}
stuck.forEach((s) => {
  const k = `${s.section} :: ${s.transform} :: opacity ${s.opacity}`
  byTransform[k] = (byTransform[k] || []).concat(s.text)
})
Object.entries(byTransform).forEach(([k, texts]) => {
  console.log(`  ${k}`)
  texts.slice(0, 4).forEach((t) => console.log(`      "${t}"`))
  if (texts.length > 4) console.log(`      ... ${texts.length - 4} more`)
})

/*
  Regression guard for the fix itself: clearProps has to hand transform back
  to CSS, otherwise an inline transform outranks the stylesheet and the hover
  lift silently stops working.
*/
const chip = page.locator('#skills .chip-hover').first()
await chip.scrollIntoViewIfNeeded()
await page.waitForTimeout(900)
const before = await chip.evaluate((el) => getComputedStyle(el).transform)
await chip.hover()
await page.waitForTimeout(400)
const after = await chip.evaluate((el) => getComputedStyle(el).transform)
console.log(`\n=== HOVER STILL WORKS ===`)
console.log(`  rest:  ${before}`)
console.log(`  hover: ${after}`)
if (process.env.REDUCED) {
  // globals.css zeroes the hover transform under reduced motion on purpose,
  // so "no lift" is the pass condition here, not a regression.
  console.log(`  lift suppressed as intended: ${after === 'none' ? 'YES' : 'NO — unexpected'}`)
} else {
  console.log(`  lift applied: ${before !== after ? 'YES' : 'NO — regression'}`)
  console.log(`  transform returned to CSS: ${before === 'none' ? 'YES' : 'NO — inline left behind'}`)
}

await browser.close()
server.close()
