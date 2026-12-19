/**
 * Fetches and prepares the CC0 illustration sets.
 *
 * Sources, both public domain under CC0 by Pablo Stanley:
 *   Open Doodles  https://www.opendoodles.com/   (scene-scale figures)
 *   Open Peeps    https://openpeeps.com/         (character figures)
 *
 * Three things happen to every file:
 *
 *  1. svgo, because these are Sketch exports carrying 15 digits of coordinate
 *     precision and editor metadata — reading.svg arrives at 87 kB.
 *
 *  2. Recolouring. Each doodle is two-tone: the figure is #000000 and one
 *     highlight is a fixed pink. The black becomes `currentColor` and the
 *     highlight becomes `var(--c-accent)`, so a single file renders correctly
 *     in both themes and picks up the amber accent instead of fighting it.
 *     Shipping them as-is would put pure black line art on a near-black
 *     background.
 *
 *  3. Dropping width/height while keeping viewBox, so CSS controls the size.
 *
 * Idempotent: re-running overwrites the output and re-reads nothing from it.
 *
 * Usage: node scripts/fetch-illustrations.mjs [--peeps-sheet]
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { optimize } from 'svgo'

const root = path.resolve(import.meta.dirname, '..')
/*
  The full library lands in assets/, mirroring how assets/originals works:
  only what a component actually references gets copied into public/, so the
  static export does not ship 1.6 MB of unused SVG.
*/
const outDir = path.join(root, 'assets/illustrations/doodles')
const peepsDir = path.join(root, 'assets/illustrations/peeps')

/** Open Doodles figures chosen for this site, by their source file name. */
const DOODLES = [
  'sitting-reading', // About — heads-down reading
  'reading',
  'strolling', // Contact — approachable, walking in
  'clumsy', // 404 — tripping, reads as "lost"
  'zombieing',
  'unboxing', // Services — shipping something
  'plant', // growth
  'meditating', // calm under load
  'swinging',
  'sitting',
  'float',
  'sleek',
  'loving',
  'selfie',
  'running',
  'jumping',
  'dancing',
  'ice-cream',
  'laying',
  'chilling',
  'groovy',
  'rolling',
  'petting',
  'moshing',
  'bikini',
  'ballet',
  'roller-skating',
  'dog-jump',
  'reading-side',
  'clumsy',
]

const PEEPS_BASE =
  'https://raw.githubusercontent.com/Hantuhan/peepstudio/HEAD/public/peeps/templates'

/** Resolves Open Doodles CDN URLs by reading the site's own markup. */
async function resolveDoodleUrls() {
  const pages = ['', 'illustrations', 'compositions']
  const found = new Map()
  for (const p of pages) {
    const res = await fetch(`https://www.opendoodles.com/${p}`)
    if (!res.ok) continue
    const html = await res.text()
    for (const url of html.match(/https:\/\/cdn\.prod\.website-files\.com\/[^"]*\.svg/g) || []) {
      const name = url.match(/_([a-z0-9-]+)\.svg$/)?.[1]
      if (name && !found.has(name)) found.set(name, url)
    }
  }
  return found
}

/*
  svgo v4 no longer carries removeViewBox in preset-default, so viewBox
  survives by default and must not be listed as an override — doing so is a
  hard config error. removeDimensions then strips width/height, leaving
  viewBox alone to drive scaling.

  Integer precision is deliberate and measured, not lazy. The source art is
  1024 units wide and is displayed at most ~500 px, so rounding coordinates to
  whole units is a sub-half-pixel error on screen — invisible on hand-drawn
  line work. It is also where nearly all the weight is: dropping from 1dp to
  0dp took the 404 figure from 20 kB to 6.5 kB gzip and the Services watermark
  from 10 kB to 4.4 kB. Since these are inlined into the HTML, that saving
  comes off every page load.
*/
const SVGO = {
  multipass: true,
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          cleanupNumericValues: { floatPrecision: 0 },
          convertPathData: { floatPrecision: 0 },
        },
      },
    },
    'removeDimensions',
    { name: 'removeAttrs', params: { attrs: '(data-name|class)' } },
  ],
}

/**
 * Maps the source palette onto CSS custom properties.
 *
 * Runs after svgo because svgo rewrites colours into their shortest form
 * (#000000 becomes #000), so matching has to happen on the output.
 */
function recolour(svg) {
  let out = svg
    .replace(/#000000|#000\b/gi, 'currentColor')
    .replace(/\brgb\(0,\s*0,\s*0\)/gi, 'currentColor')
  // Everything left that is still a literal colour is the highlight tone.
  out = out.replace(/(fill|stroke)="(#[0-9a-f]{3,8})"/gi, (m, prop, hex) => {
    if (/^#(fff|ffffff)$/i.test(hex)) return `${prop}="var(--c-bg)"`
    return `${prop}="var(--c-accent)"`
  })
  return out
}

async function grab(url, name, dir) {
  const res = await fetch(url)
  if (!res.ok) {
    console.warn(`  skip ${name}: HTTP ${res.status}`)
    return 0
  }
  const raw = await res.text()
  const { data } = optimize(raw, SVGO)
  const final = recolour(data)
  await writeFile(path.join(dir, `${name}.svg`), final)
  return { before: raw.length, after: final.length }
}

await mkdir(outDir, { recursive: true })
if (process.argv.includes('--peeps')) await mkdir(peepsDir, { recursive: true })

console.log('Resolving Open Doodles URLs...')
const urls = await resolveDoodleUrls()
console.log(`  ${urls.size} assets listed on opendoodles.com`)

let totalBefore = 0
let totalAfter = 0
const wanted = [...new Set(DOODLES)]
for (const name of wanted) {
  const url = urls.get(name)
  if (!url) {
    console.warn(`  missing from source: ${name}`)
    continue
  }
  const r = await grab(url, name, outDir)
  if (r) {
    totalBefore += r.before
    totalAfter += r.after
    console.log(`  ${name.padEnd(16)} ${(r.before / 1024).toFixed(0)} kB -> ${(r.after / 1024).toFixed(1)} kB`)
  }
}

/*
  Open Peeps is opt-in. Its figures are single-tone black and white with no
  second colour to pick up the accent, so against the dark theme they render
  as flat silhouettes and several of them (peep-sitting-11, for one) almost
  disappear. None were used. Fetching 48 of them by default meant a pruned
  library grew back on the next run.
*/
if (process.argv.includes('--peeps')) {
  console.log('\nOpen Peeps figures...')
  const peeps = [
    ...Array.from({ length: 30 }, (_, i) => ['standing', `peep-standing-${i + 1}`]),
    ...Array.from({ length: 18 }, (_, i) => ['sitting', `peep-sitting-${i + 1}`]),
  ]
  let peepCount = 0
  for (const [kind, name] of peeps) {
    const r = await grab(`${PEEPS_BASE}/${kind}/${name}.svg`, name, peepsDir)
    if (r) {
      peepCount++
      totalBefore += r.before
      totalAfter += r.after
    }
  }
  console.log(`  ${peepCount} figures written`)
} else {
  console.log('\nOpen Peeps skipped (pass --peeps to include them).')
}

await writeFile(
  path.join(outDir, 'SOURCE.md'),
  `# Illustration provenance

These files are derived from two CC0 (public domain) libraries by Pablo Stanley:

- Open Doodles — https://www.opendoodles.com/ (\`public/img/doodles/\`)
- Open Peeps — https://openpeeps.com/ (\`public/img/peeps/\`)

CC0 permits commercial use, modification and redistribution with no
attribution requirement. This file records provenance as a courtesy, not
because the licence demands it.

Modifications applied by \`scripts/fetch-illustrations.mjs\`:

- optimised with svgo (coordinate precision reduced to 2dp, editor metadata
  stripped, width/height removed so CSS controls size)
- the figure colour \`#000000\` replaced with \`currentColor\`
- the highlight colour replaced with \`var(--c-accent)\`

Re-fetch with \`npm run fetch:illustrations\`.
`
)

console.log(
  `\nTotal: ${(totalBefore / 1024).toFixed(0)} kB -> ${(totalAfter / 1024).toFixed(0)} kB ` +
    `(${(100 - (totalAfter / totalBefore) * 100).toFixed(0)}% smaller)`
)
