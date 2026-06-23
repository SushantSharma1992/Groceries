# design-sync NOTES

Operator runbook for syncing the Groceries UI to claude.ai/design. Read
**Re-sync risks** before any re-run.

## What this sync is

10 decoupled, prop-driven leaf components from this CRA grocery PWA, synced
**in place** (Approach A): no separate package, no app refactor. `config.json`
selects the components from existing `src/`; `build.mjs` produces the two cache
inputs; the converter (`.ds-sync/`) emits `ds-bundle/`.

Components: Button, Adder, Subtractor, ItemQuantityChanger, Delete, Item,
Rates, RatesList, OptionItem, SearchResults.

## Build / re-sync

```
node .design-sync/build.mjs        # regenerates .design-sync/.cache/{entry.mjs, styles.css}
node .ds-sync/resync.mjs --config .design-sync/config.json --node-modules node_modules --out ds-bundle --no-render-check
```

`build.mjs` is **not** auto-run by the converter — run it first. (`buildCmd` in
config.json documents the same command for tooling that does honor it.)

## Why the moving parts exist

- **JSX-in-.js prebundle.** Components are JSX inside `.js` files (CRA
  convention). The converter's esbuild discovers only `.tsx`/`.jsx` and has no
  `.js`→jsx loader, so `build.mjs` pre-bundles `entry-src.js` → `.cache/entry.mjs`
  (plain-JS ESM, react external), fed via `cfg.entry`. This also anchors the
  package dir at the repo root (the converter walks up from the entry to the
  nearest named `package.json`).
- **componentSrcMap + dtsPropsFor.** No `.d.ts` exists, so componentSrcMap names
  the 10 components (and pins their src for enrichment) and dtsPropsFor supplies
  hand-written prop types. Keep both in sync with the component signatures.
- **CSS.** App.css is a global stylesheet that **no component JS imports**, so
  the converter's CSS scrape never sees it. `build.mjs` instead writes
  `.cache/styles.css` = Quicksand `@import` + a `:root` token block (mirrored
  from App.css's `.App {…}`, which design cards don't sit inside) + App.css
  inlined verbatim, and points `cfg.cssEntry` at it. The converter copies that
  into `_ds_bundle.css` (the esbuild pass emits no CSS, so it's copied, not
  appended — keeps the Quicksand `@import` valid at file top).

## Re-sync risks (watch-list)

- **App.css token edits.** `build.mjs` lifts `:root` tokens by regex from the
  `.App {…}` block and strips its commented-out alt palette. If you rename the
  `.App` selector, nest it, or add a second commented palette, re-check
  `.cache/styles.css` — there's a build-time guard (live `#189ab4` present, dead
  `#4942e4` absent) that will throw if extraction drifts.
- **New/renamed component classes.** conventions.md and the previews cite real
  App.css class names. Renaming a class in `src/` without updating App.css (or
  vice-versa) silently unstyles a component — the render check would catch it,
  but we skip it (below).
- **Component prop changes.** Update `dtsPropsFor` and the matching
  `.design-sync/previews/<Name>.tsx`, or the card renders stale/empty.
- **Quicksand.** Shipped as a remote `@import` ([FONT_REMOTE]); assumed served
  at runtime. No local font binary is uploaded.

## Skipped verification

Render verification was **deliberately skipped** (no Chromium/Playwright).
Builds run with `--no-render-check`; previews are never machine-rendered or
screenshot-graded. `[RENDER_SKIPPED]` is expected and non-blocking. To enable
later: install the converter's render deps and drop `--no-render-check`.
