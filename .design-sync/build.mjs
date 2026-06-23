// design-sync build step. Run from repo root: `node .design-sync/build.mjs`.
// Two outputs, both into .design-sync/.cache/ (gitignored):
//   1. entry.mjs   — the 10 components prebundled to plain-JS ESM (react
//      external), so the converter never parses JSX-in-.js.
//   2. styles.css  — the cssEntry the converter ships as _ds_bundle.css:
//      Quicksand @import + :root tokens (App.css scopes them on .App, but
//      rendered design cards aren't inside .App) + App.css inlined verbatim.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cache = join(root, '.design-sync', '.cache');
mkdirSync(cache, { recursive: true });

// ── styles.css ────────────────────────────────────────────────────────────
const appCss = readFileSync(join(root, 'src', 'App.css'), 'utf8');
// Mirror App.css's `.App { --foo: … }` custom props onto :root so component
// classes resolve their vars outside the app shell.
const appBlock = (appCss.match(/\.App\s*\{([\s\S]*?)\}/)?.[1] ?? '')
  .replace(/\/\*[\s\S]*?\*\//g, ''); // drop the commented-out alt palette
const tokens = appBlock.split('\n').filter((l) => /^\s*--/.test(l)).join('\n');
if (!tokens) throw new Error('no --tokens found in App.css .App block');
// guard: the commented-out alt palette must not leak into :root, and the
// live primary must be present (catches comment-strip / block-match regressions).
if (tokens.includes('4942e4') || !tokens.includes('189ab4')) {
  throw new Error('App.css token extraction looks wrong:\n' + tokens);
}
const styles = [
  '@import url("https://fonts.googleapis.com/css2?family=Quicksand:wght@300..700&display=swap");',
  `:root {\n${tokens}\n}`,
  appCss,
].join('\n\n');
writeFileSync(join(cache, 'styles.css'), styles);
console.error(`  build.mjs: styles.css (${(styles.length / 1024).toFixed(0)} KB, :root tokens + App.css)`);

// ── entry.mjs ─────────────────────────────────────────────────────────────
const esbuild = createRequire(import.meta.url)(join(root, '.ds-sync', 'node_modules', 'esbuild'));
await esbuild.build({
  entryPoints: [join(root, '.design-sync', 'entry-src.js')],
  bundle: true, format: 'esm', platform: 'browser',
  external: ['react', 'react-dom'],
  loader: { '.js': 'jsx' },
  outfile: join(cache, 'entry.mjs'),
});
console.error('  build.mjs: entry.mjs (10 components, react external)');
