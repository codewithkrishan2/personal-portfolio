/**
 * Tightens each illustration's viewBox to the artwork's real bounds.
 *
 * Both libraries export onto a fixed 1024x768 canvas with the figure sitting
 * wherever the artist placed it, so the SVG box is mostly empty space. That
 * makes them impossible to align: a figure given `width: 12rem` renders maybe
 * 6rem of visible art, offset unpredictably, which read as a floating gap next
 * to the contact button.
 *
 * Bounds come from a real browser via getBBox() rather than by parsing path
 * data, because getBBox accounts for curve extrema, transforms and nested
 * groups. The background rect is already removed by the fetch step, so the
 * measurement sees only the figure.
 *
 * Idempotent: re-cropping an already-cropped file is a no-op within rounding,
 * since the bounds are measured from the geometry, not from the viewBox.
 *
 * Usage: node scripts/crop-illustrations.mjs
 */
import { chromium } from 'playwright'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const sets = ['doodles', 'peeps']
/** A little air so strokes at the edge are not shaved by the viewBox. */
const PAD = 0.015

const browser = await chromium.launch()
const page = await browser.newPage()
await page.setContent('<div id="host"></div>')

let changed = 0
for (const set of sets) {
  const dir = path.join(root, 'assets/illustrations', set)
  let files
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith('.svg'))
  } catch {
    continue
  }

  for (const file of files) {
    const full = path.join(dir, file)
    let svg = await readFile(full, 'utf8')

    // Decorative figures: a <title> would be announced if the element ever
    // became visible to assistive tech, and it carries the Sketch layer name.
    svg = svg.replace(/<title>[\s\S]*?<\/title>/g, '')

    const box = await page.evaluate((markup) => {
      const host = document.getElementById('host')
      host.innerHTML = markup
      const el = host.querySelector('svg')
      if (!el) return null
      // Needs layout before getBBox returns anything meaningful.
      el.setAttribute('width', '1000')
      const b = el.getBBox()
      return { x: b.x, y: b.y, width: b.width, height: b.height }
    }, svg)

    if (!box || !box.width || !box.height) {
      console.warn(`  ${set}/${file}: no measurable geometry, left alone`)
      continue
    }

    const px = box.width * PAD
    const py = box.height * PAD
    const vb = [
      (box.x - px).toFixed(1),
      (box.y - py).toFixed(1),
      (box.width + px * 2).toFixed(1),
      (box.height + py * 2).toFixed(1),
    ].join(' ')

    const before = svg.match(/viewBox="([^"]*)"/)?.[1]
    svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${vb}"`)
    // width was only added for measurement; it must not persist.
    svg = svg.replace(/\s(width|height)="1000"/g, '')
    await writeFile(full, svg)
    changed++
    if (before !== vb) {
      const ratio = ((box.width * box.height) / (1024 * 768)) * 100
      console.log(`  ${(set + '/' + file).padEnd(34)} ${before} -> ${vb}  (art fills ${ratio.toFixed(0)}% of old canvas)`)
    }
  }
}

await browser.close()
console.log(`\n${changed} files cropped`)
