# Illustration provenance

These files are derived from two CC0 (public domain) libraries by Pablo Stanley:

- Open Doodles — https://www.opendoodles.com/ (`assets/illustrations/doodles/`)
- Open Peeps — https://openpeeps.com/ (`assets/illustrations/peeps/`)

CC0 permits commercial use, modification and redistribution with no
attribution requirement. This file records provenance as a courtesy, not
because the licence demands it.

## Processing applied

By `scripts/fetch-illustrations.mjs`:

- optimised with svgo — coordinate precision reduced to whole units, editor
  metadata stripped, `width`/`height` removed so CSS controls size
- the figure colour `#000000` replaced with `currentColor`
- the highlight colour replaced with `var(--c-accent)`

By `scripts/crop-illustrations.mjs`:

- `viewBox` tightened to the artwork's measured bounds, so a figure given a
  width renders at that width instead of floating inside empty canvas

The recolouring is why these are inlined by `components/Doodle.tsx` rather than
served through `<img>`. An SVG loaded via `<img>` is an isolated document and
cannot see the page's custom properties, so `var(--c-accent)` would not resolve
and `currentColor` would fall back to black — invisible on the dark theme.

## Workflow

```
npm run illustrations          # fetch + crop the browsable Doodles library
npm run illustrations -- --peeps   # also fetch Open Peeps (see note below)
npm run illustrations:sheet    # render a contact sheet to assets/previews/
npm run illustrations:prune    # report assets no component references
npm run illustrations:prune -- --delete   # and remove them
```

Fetch pulls the full library so figures can be compared on a contact sheet
before choosing; prune then removes whatever was not used. Prune derives usage
by scanning `app/`, `components/` and `lib/` for `<Doodle name="..." />`, and
refuses to run if it finds a computed `name` it cannot resolve statically.

Nothing here ships in `public/`. Only the figures a component actually
references reach the build, inlined into the HTML.

## Note on Open Peeps

Open Peeps is opt-in behind `--peeps`. Those figures are single-tone black and
white with no second colour to carry the accent, so on the dark theme they
render as flat silhouettes and several are nearly invisible. None are currently
used.

## Currently used

| Figure | Where |
| --- | --- |
| `clumsy` | `app/not-found.tsx` — dropped papers, for the 404 page |
