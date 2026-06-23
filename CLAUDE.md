# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm start` — dev server (react-app-rewired)
- `npm run build` — production build
- `npm test` — Jest in watch mode (CRA test runner)
- `npm test -- src/App.test.js` — run a single test file
- `npm run deploy` — build + publish `build/` to GitHub Pages (`gh-pages`)

Build tooling is **react-app-rewired**, not plain CRA. `config-overrides.js` injects `WorkboxWebpackPlugin.GenerateSW` to generate the service worker — but **only when `env === 'production'`**, so the PWA service worker does not exist in dev.

## Architecture

Client-only React PWA for tracking groceries, a cart, and purchase history. No backend — **all state lives in `localStorage`**.

- **Single global store:** `src/Context/ItemsProvider.js` exposes `ItemContext` with `items`, `cartList`, `savedHistory` and their setters. Three `useEffect` hooks mirror each piece of state to `localStorage` on every change. Initial state is read from `localStorage` at module load (top of the file, before the component). Components read/write via `useContext(ItemContext)` — there is no other state-management layer.
- **localStorage keys** are centralized in `SavedData` (`src/Utils/Constants.js`): `groceries`, `cart`, `history`. Always go through this map.
- **Routing:** `src/Routes/AppRoutes.js` uses `BrowserRouter`. `Home` (bottom nav) renders on *every* route, below the active page. Paths live in `src/Routes/Urls.js` (`routerPath`); note `home` and `products` are both `/`.
- **Data model:** an item is `{ id, barcode, brand, name, weight, unit, purchaseQuantity, rates: [{quantity, price}], createdOn, updatedOn }`. `rates` is tiered pricing; `getPrice` in `src/Utils/ItemUtils.js` picks the price for the highest rate tier `<= purchaseQuantity`.
- **Import/export** (`src/Pages/Options.js`): exports the raw `groceries` localStorage JSON to a file; imports merge via `mergeProductList` (`src/Utils/Utils.js`), which dedupes by `id` and keeps whichever has the newer `updatedOn`.
- **Barcode scanning:** `src/Components/BarCodeScanner.js` wraps `@zxing/library` (`BrowserMultiFormatReader`, QR + EAN-13), accessed through `BarCodeDialog`.
- **Search:** `src/Components/Search.js` uses `fuse.js` fuzzy search over `name`/`brand`/`barcode`/`weight`.

## Notes

- `src/Utils/Constants.js` carries dead scaffolding (`defaultObject2`–`defaultObject5`, `filesToCache` with hashed bundle names) and `ItemUtils.getPrice2` / `historyUtils.js` are stubs/unused — don't assume they're wired in.
- There are two service workers: `public/service-worker.js` (manual) and the Workbox-generated one from the build. Caching paths are listed in `cacheDataPathList` (Constants.js).
