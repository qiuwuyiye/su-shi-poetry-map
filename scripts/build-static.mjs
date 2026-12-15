import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'dist');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const rootFiles = [
  'index.html',
  'styles.css',
  'data.js',
  'poem-interpreter.js',
  'poet-biographies.js',
  'historical-contexts.js',
  'enriched-poems.json',
];

for (const file of rootFiles) {
  cpSync(resolve(root, file), resolve(out, file));
}

// Copy Su Shi chronicle data into a non-hidden directory (static CDNs often skip dot-folders like .source/).
const chronicleTarget = resolve(out, 'vendor/su-shi-chronicle');
mkdirSync(chronicleTarget, { recursive: true });
for (const file of ['poems.js', 'places.js']) {
  const subPath = resolve(root, '.source/su-shi-chronicle/src/data', file);
  const vendorPath = resolve(root, 'vendor/su-shi-chronicle', file);
  const src = existsSync(subPath) ? subPath : vendorPath;
  if (!existsSync(src)) {
    throw new Error(`Missing Su Shi chronicle data file: ${file}`);
  }
  cpSync(src, resolve(chronicleTarget, file));
}

// Rewrite .source import path inside built map-app-v2.js so static hosts never need dot-directories.
const appJs = readFileSync(resolve(root, 'map-app-v2.js'), 'utf8').replaceAll(
  './.source/su-shi-chronicle/src/data/',
  './vendor/su-shi-chronicle/'
);
writeFileSync(resolve(out, 'map-app-v2.js'), appJs);

// Copy poem illustrations to both assets/poems and generated-assets for static URL compatibility.
cpSync(resolve(root, 'assets/poems'), resolve(out, 'assets/poems'), { recursive: true });
cpSync(resolve(root, 'assets/poems'), resolve(out, 'generated-assets'), { recursive: true });

// Copy Leaflet dist assets.
const leafletSrc = resolve(root, 'node_modules/leaflet/dist');
if (!existsSync(leafletSrc)) {
  throw new Error('Missing node_modules/leaflet/dist — run npm ci first.');
}
cpSync(leafletSrc, resolve(out, 'node_modules/leaflet/dist'), { recursive: true });

console.log(`Built static Su Shi Poetry Map → ${out}`);
