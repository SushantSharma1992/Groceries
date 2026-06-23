# Groceries UI — conventions

A small set of **decoupled, prop-driven leaf components** lifted from a grocery
PWA (cart + purchase history). They are presentational: every interaction is a
prop callback, no app state or context is required to render them.

## Styling model

Styling is **global CSS classes** (not CSS Modules / CSS-in-JS), shipped in
`_ds_bundle.css` (the inlined app stylesheet) and reachable via `styles.css`.
Components emit fixed class names; you style by composing them, not by passing
`className`. Design tokens live on `:root`:

| Token | Value | Use |
|---|---|---|
| `--primary-color` | `#189ab4` | primary actions (buttons), accents |
| `--primary-color-light` | `#75e6da` | hover / lighter fills |
| `--secondary-color` / `--secondary-color-light` | `#d4f1f4` | surfaces, chips |
| `--dark` | `black` | text |
| `--button-radius` | `4rem` | pill buttons |
| `--z-level1`…`--z-level5`, `--add-toplevel-plane` | `1`…`5`, `1000` | stacking |

Font is **Quicksand** (Google Fonts, imported by the bundle), weight 300 base.

## Composition

These are leaves, not pages — drop them inside the app's layout containers:

- `SearchResults` → wrap in `<div class="search_container">` (it renders
  `.search_result_item` rows).
- `OptionItem` → wrap in `<div class="options_container">`; pass `image` as a
  node styled with `.option_image`.
- `Item` → renders its own `.itemContainer` row (edit/delete buttons inside).
- `Rates` / `RatesList` → inline price views; `Rates` renders `.center
  .space_between`, `RatesList` a `.grid_3`.
- `Button` → full-width `.primary_button`; `Adder`/`Subtractor` → small
  `.item-button` (`+` / `-`); `ItemQuantityChanger` pairs them in `.item-right`.

Reusable layout helpers in the bundle: `.center`, `.direction_column`,
`.flex-row`, `.space_between`, `.full-width`, `.grid_3`.

## Regenerating inputs (re-sync)

`node .design-sync/build.mjs` rebuilds `.design-sync/.cache/` (the prebundled
component entry + the inlined `styles.css` the converter ships). Run it before
the converter on any re-sync.
