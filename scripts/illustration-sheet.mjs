/**
 * Renders a contact sheet of the fetched illustrations.
 *
 * The SVGs reference `currentColor` and `var(--c-accent)` after processing, so
 * a rasteriser like sharp cannot preview them accurately — librsvg resolves
 * neither. Rendering in a browser with the site's own tokens shows exactly
 * how each figure will sit on the real background.
 *
 * Usage: node scripts/illustration-sheet.mjs [doodles|peeps]
 */
import { chromium } from 'playwright'
import { readdir, readFile, mkdir } from 'node:fs/promises'
import path from 'node:path'

const which = process.argv[2] || 'doodles'
const root = path.resolve(import.meta.dirname, '..')
const dir = path.join(root, 'assets/illustrations', which)
const files = (await readdir(dir)).filter((f) => f.endsWith('.svg')).sort()

const cells = await Promise.all(
  files.map(async (f) => {
    const svg = await readFile(path.join(dir, f), 'utf8')
    return `<figure><div class="art">${svg}</div><figcaption>${f.replace('.svg', '')}</figcaption></figure>`
  })
)

// Tokens copied from the site's dark theme so the preview is representative.
const html = `<!doctype html><meta charset="utf-8"><style>
  :root { --c-bg:#0b0b0f; --c-accent:#f5a524; --c-text:#e8e8ee; --c-line:#24242e; }
  * { box-sizing:border-box; margin:0; }
  body { background:var(--c-bg); color:var(--c-text);
         font:13px/1.4 ui-sans-serif,system-ui,sans-serif; padding:24px; }
  .grid { display:grid; grid-template-columns:repeat(6,1fr); gap:14px; }
  figure { border:1px solid var(--c-line); border-radius:10px; padding:10px;
           background:#101017; display:flex; flex-direction:column; gap:8px; }
  .art { aspect-ratio:4/3; display:grid; place-items:center; color:var(--c-text); }
  .art svg { width:100%; height:100%; }
  figcaption { text-align:center; font-size:11px; color:#8b8b99;
               letter-spacing:.02em; }
</style><div class="grid">${cells.join('')}</div>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1500, height: 900 } })
await page.setContent(html, { waitUntil: 'load' })
await mkdir(path.join(root, 'assets/previews'), { recursive: true })
const out = path.join(root, `assets/previews/sheet-${which}.png`)
await page.locator('.grid').screenshot({ path: out })
await browser.close()
console.log(`${files.length} figures -> ${out}`)
