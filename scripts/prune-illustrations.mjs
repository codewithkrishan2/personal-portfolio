/**
 * Deletes illustrations that no component references.
 *
 * `npm run illustrations` fetches the whole browsable library so figures can
 * be compared on a contact sheet before choosing. This removes whatever did
 * not get used, so the repo carries only the assets the site actually renders.
 *
 * Usage is derived from the source rather than from a hand-kept list, because
 * a hand-kept list silently rots the moment a placement is added or dropped —
 * which has already happened twice here.
 *
 * Dry run by default. Pass --delete to actually remove files.
 *
 *   node scripts/prune-illustrations.mjs            # report only
 *   node scripts/prune-illustrations.mjs --delete    # remove
 */
import { readdir, readFile, unlink, rmdir } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const libDir = path.join(root, 'assets/illustrations')
const SETS = ['doodles', 'peeps']
const apply = process.argv.includes('--delete')

/** Source trees that may render a <Doodle />. */
const SOURCE_DIRS = ['app', 'components', 'lib']

async function* walk(dir) {
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return
  }
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) yield* walk(full)
    else if (/\.(tsx|ts|jsx|js)$/.test(e.name)) yield full
  }
}

/**
 * Collects every (set, name) pair passed to <Doodle />.
 *
 * Matches the whole element including newlines, since these usages are
 * formatted across several lines. `set` defaults to 'doodles', mirroring the
 * component's own default.
 */
async function findUsed() {
  const used = new Set()
  const dynamic = []

  for (const dir of SOURCE_DIRS) {
    for await (const file of walk(path.join(root, dir))) {
      const src = await readFile(file, 'utf8')
      // Skip the component's own definition.
      if (file.endsWith(path.join('components', 'Doodle.tsx'))) continue

      for (const el of src.match(/<Doodle\b[\s\S]*?\/>/g) || []) {
        const name = el.match(/\bname=["']([^"']+)["']/)?.[1]
        const set = el.match(/\bset=["']([^"']+)["']/)?.[1] || 'doodles'
        if (name) {
          used.add(`${set}/${name}`)
        } else if (/\bname=\{/.test(el)) {
          // A computed name cannot be resolved here; refuse to prune blind.
          dynamic.push(path.relative(root, file))
        }
      }
    }
  }
  return { used, dynamic }
}

const { used, dynamic } = await findUsed()

if (dynamic.length) {
  console.error('Refusing to prune: <Doodle> has a computed `name` in:')
  dynamic.forEach((f) => console.error(`  ${f}`))
  console.error('Static analysis cannot tell which figures are reachable.')
  process.exit(1)
}

console.log(`referenced by the site (${used.size}):`)
;[...used].sort().forEach((u) => console.log(`  ${u}`))

let removed = 0
let keptBytes = 0
let freedBytes = 0

for (const set of SETS) {
  const dir = path.join(libDir, set)
  let files
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith('.svg'))
  } catch {
    continue
  }

  const unused = files.filter((f) => !used.has(`${set}/${f.replace(/\.svg$/, '')}`))
  const { statSync } = await import('node:fs')
  for (const f of files) {
    const size = statSync(path.join(dir, f)).size
    if (unused.includes(f)) freedBytes += size
    else keptBytes += size
  }

  console.log(`\n${set}: ${files.length} present, ${unused.length} unused`)
  if (apply) {
    for (const f of unused) {
      await unlink(path.join(dir, f))
      removed++
    }
    // Drop the directory if nothing is left in it.
    const left = await readdir(dir)
    if (left.length === 0) {
      await rmdir(dir)
      console.log(`  removed empty directory ${set}/`)
    }
  }
}

const kb = (b) => `${(b / 1024).toFixed(0)} kB`
console.log(
  `\n${apply ? `deleted ${removed} files` : 'would delete (dry run)'} — ` +
    `${kb(freedBytes)} freed, ${kb(keptBytes)} kept`
)
if (!apply) console.log('Re-run with --delete to apply.')
console.log('Restore the full library any time with: npm run illustrations')
