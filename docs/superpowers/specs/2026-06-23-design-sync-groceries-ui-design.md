# Curated design-sync of Groceries UI — Design

Date: 2026-06-23
Status: Approved (pending spec review)

## Goal

Expose a curated subset of the Groceries app's prop-driven UI components to
claude.ai/design via design-sync's **package shape**, so Claude's design agent
builds on-brand UIs from the app's real components (mapping 1:1 to shippable
code). **No app code changes.**

This is Approach A ("in-place curation"): no new package, no copies. A
`.design-sync/` config selects the already-decoupled components from their
existing source and points the converter at a consolidated stylesheet.

## Why this scope

The repo is a Create React App PWA, not a component library. Most components
are app screens wired to a single global `ItemContext` + `localStorage`
(`Total`, `Cart*`, `Product*`, the `Search` wrappers, history/cart bits) and
do not render meaningfully in isolation. A grep for `useContext(ItemContext)`
identifies them; they are explicitly out of scope.

The remaining leaf components are pure functions of props and render
standalone. Those are what we sync.

## Components exposed (10)

All take plain props/children — no context, no localStorage.

| Component | Source | Props |
|---|---|---|
| `Button` | `src/Components/Button.js` | `onClick`, `children` |
| `Adder` | `src/Components/Adder.js` | `onClick` |
| `Subtractor` | `src/Components/Subtractor.js` | `onClick` |
| `ItemQuantityChanger` | `src/Components/ItemQuantityChanger.js` | `increment`, `decrement` |
| `Delete` | `src/Components/Delete.js` | `deleteFunc` |
| `Item` | `src/Components/Item.js` | `editItem`, `deleteItem`, `children` |
| `Rates` | `src/Components/Rates.js` | `item`, `quantity` |
| `RatesList` | `src/Components/RatesList.js` | `item` |
| `OptionItem` | `src/Components/OptionItem.js` | `description`, `image`, `onClick`, `hiddenElement` |
| `SearchResults` | `src/Components/SearchResults.js` | `items`, `onClickAction` |

Transitive (bundled, not separately exposed):
- `Item` → `SlideForOption` (swipe gesture, pure `useRef` + children), `Delete`.
- `ItemQuantityChanger` → `Adder`, `Subtractor`.
- `Rates` → `getPrice`, `RatesList` → `getMiliUnit` (pure helpers in
  `src/Utils/ItemUtils.js`).

`Rates`/`RatesList` require an `item` shaped like the data model
(`{ weight, unit, rates: [{ quantity, price }] }`). Previews and prompt
examples supply a representative sample.

## Styling

All component styling is global classes in a single file, `src/App.css` (607
lines). Design tokens are CSS custom properties currently scoped to `.App`:
`--primary-color: #189ab4`, `--primary-color-light: #75e6da`,
`--secondary-color`, `--secondary-color-light`, `--z-level1..5`,
`--add-toplevel-plane`, `--button-radius`. Font family is `Quicksand`.

The consolidated `styles.css` (see below) `@import`s `App.css` and re-declares
those tokens on `:root`, so a rendered component is styled without needing to
be wrapped in an `.App` element. Rendered designs receive only the transitive
`@import` closure of `styles.css`, so `App.css` must be reachable from it.

Open item for implementation: confirm the `Quicksand` font is actually
reachable by previews (check `src/index.css` / `public/index.html` for how it
is loaded). If it is loaded via a `<link>` the app provides but the closure
does not, add an `@import url(...)` (or a `fonts/` entry) to `styles.css` so
previews use the real font instead of a fallback.

## New files (all under `.design-sync/`)

1. **`.design-sync/config.json`**
   - `shape: "package"`
   - `componentSrcMap`: the 10 components → their `src/Components/*.js` paths
   - styles entry → `.design-sync/styles.css`
   - `readmeHeader` → `.design-sync/conventions.md`
   - `projectId`: recorded when the Claude Design project is created during
     the run (the pin; see §Run)
   - Exact converter key names (e.g. styles entry / tokens glob) are confirmed
     against the non-storybook sub-skill at implementation time;
     `grep -r ASSUMPTION .ds-sync/*.mjs .ds-sync/lib/*.mjs` lists the overrides.

2. **`.design-sync/styles.css`**
   ```css
   @import "../src/App.css";
   :root {
     --primary-color-light: #75e6da;
     --primary-color: #189ab4;
     --secondary-color-light: #d4f1f4;
     --secondary-color: #d4f1f4;
     --dark: black;
     --z-level1: 1; --z-level2: 2; --z-level3: 3; --z-level4: 4; --z-level5: 5;
     --add-toplevel-plane: 1000;
     --button-radius: 4rem;
   }
   ```
   (Font `@import` added here if the open item above requires it.)

3. **`.design-sync/conventions.md`** — prepended to the generated README and
   inlined into the design agent's system prompt. Must enumerate, in terms the
   agent can act on without guessing:
   - the global-class vocabulary it should use: layout
     (`center`, `space_between`, `direction_column`, `full-width`,
     `flex-row`), buttons (`primary_button`, `item-button`, `add`, `subtract`,
     `leftButton`, `rightButton`), rows (`itemContainer`, `option_row`,
     `search_result_item`), and `price`, `grid_3`
   - that all styling lives in `App.css` (point the agent at the bound copy)
   - the `var(--*)` token names above
   - one short idiomatic build snippet adapted from a verified preview
   - Validation: every class, token, and component named in this file must
     exist in the built artifacts before commit (grep against the compiled
     stylesheet; check component names against the emitted
     `components/<group>/<Name>/` dirs and the bundle text).

## Run (design-sync execution)

Driven by the non-storybook sub-skill after the files above exist:

- First-time sync (no prior `projectId`): create a new Claude Design project,
  record its `projectId` in `.design-sync/config.json` immediately (before any
  upload), then incremental path — one upfront approval, components upload as
  they pass grading.
- Converter (`package-build.mjs`) installs with the repo's package manager
  (`package-lock.json` → `npm ci`), bundles each component from source via
  esbuild, emits `ds-bundle/`.
- Previews authored from real usage (`Options.js` for `OptionItem`,
  `Cart`/`Product` rows for `Item`/`Rates`) and graded on the absolute rubric.

## Verification

- `package-validate.mjs` exits clean.
- Every component preview graded before upload.
- `conventions.md` validation pass: every name in it resolves in the build.

## Out of scope

- Refactoring any `ItemContext`-bound component into the library.
- Building or publishing a standalone npm package (that was Approach B,
  declined).
- Any change to app runtime code, routing, or state.
