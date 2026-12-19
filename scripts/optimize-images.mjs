/**
 * Build-time image optimisation.
 *
 * The static export has no image server, so `next/image` cannot optimise on
 * the fly. Everything is pre-processed here instead: resized to the dimensions
 * it is actually displayed at and re-encoded as WebP.
 *
 * Idempotent: safe to re-run. Reads originals from assets/originals (moving
 * them out of public/ on first run, so the export only ships optimised files)
 * and writes optimised output to public/img.
 *
 * Usage: npm run optimize:images
 */
import { mkdir, rename, stat, access } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve(import.meta.dirname, '..')
const pub = path.join(root, 'public')
const originals = path.join(root, 'assets', 'originals')
const tmp = path.join(root, '.tmp-img')
const out = path.join(pub, 'img')

/**
 * [source, destination, width, height|null, fit]
 *
 * Deliberately short. Three sets of assets were removed from the site and must
 * not be regenerated here:
 *   - the old hero photo, services photo and scroll chevron (the cinematic
 *     hero replaced that layout);
 *   - the star/planet/mountain parallax layers (section transitions are now
 *     CSS washes and surface banding);
 *   - the technology logo strip and the Unsplash project placeholders (skills
 *     are text chips, and projects without a real screenshot render a
 *     generated panel instead of stock photography).
 *
 * giftstore.webp stays because it is a genuine screenshot of the running
 * marketplace, which is the one project image worth having.
 */
const JOBS = [
  ['kksg.png', 'about.webp', 820, null, 'inside'],
  ['favicon.png', 'cursor.webp', 64, 64, 'cover'],
  ['giftstore.png', 'projects/giftstore.webp', 1200, 750, 'cover'],
]

/** No raster logos are shipped any more. */
const LOGOS = []

async function exists(p) {
  try {
    await access(p)
    return true
  } catch {
    return false
  }
}

/** Move every original out of public/ once, so public/ holds only shipped assets. */
async function stashOriginals() {
  await mkdir(originals, { recursive: true })
  const wanted = new Set([...JOBS.map(([src]) => src), ...LOGOS].filter((s) => !s.startsWith('@tmp/')))
  for (const name of wanted) {
    const inPublic = path.join(pub, name)
    const stashed = path.join(originals, name)
    if (existsSync(inPublic) && !existsSync(stashed)) {
      await rename(inPublic, stashed)
    }
  }
}

function resolveSource(src) {
  if (src.startsWith('@tmp/')) return path.join(tmp, src.slice(5))
  const stashed = path.join(originals, src)
  return existsSync(stashed) ? stashed : path.join(pub, src)
}

async function run() {
  await stashOriginals()
  await mkdir(out, { recursive: true })
  await mkdir(path.join(out, 'parallax'), { recursive: true })
  await mkdir(path.join(out, 'projects'), { recursive: true })
  await mkdir(path.join(out, 'skills'), { recursive: true })

  let saved = 0
  const rows = []

  for (const [src, dest, w, h, fit] of JOBS) {
    const from = resolveSource(src)
    if (!(await exists(from))) {
      console.warn(`  skip (missing source): ${src}`)
      continue
    }
    const to = path.join(out, dest)
    const before = (await stat(from)).size
    await sharp(from)
      .resize({ width: w, height: h ?? undefined, fit, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 })
      .toFile(to)
    const after = (await stat(to)).size
    saved += before - after
    rows.push([dest, before, after])
  }

  for (const name of LOGOS) {
    const from = resolveSource(name)
    if (!(await exists(from))) {
      console.warn(`  skip (missing logo): ${name}`)
      continue
    }
    const dest = `skills/${name.replace(/\.(png|webp|jpg)$/, '')}.webp`
    const to = path.join(out, dest)
    const before = (await stat(from)).size
    await sharp(from)
      .resize({ width: 160, height: 160, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .webp({ quality: 85, effort: 5 })
      .toFile(to)
    const after = (await stat(to)).size
    saved += before - after
    rows.push([dest, before, after])
  }

  const kb = (n) => `${(n / 1024).toFixed(1)} kB`
  console.log('\n  optimised asset               before      after')
  console.log('  ' + '-'.repeat(52))
  for (const [name, before, after] of rows) {
    console.log(`  ${name.padEnd(30)}${kb(before).padStart(9)}${kb(after).padStart(11)}`)
  }
  console.log('  ' + '-'.repeat(52))
  console.log(`  ${rows.length} files, ${kb(saved)} saved\n`)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
