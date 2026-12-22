// Builds the self-hosted symbol font: keeps only the glyphs the app shows.
// Usage: node scripts/subset-symbols.mjs <path to NotoSansSymbols2-Regular.ttf>
// Run by hand only, never at install or build time (see src/assets/fonts/kicker-symbols/README.md).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import subsetFont from 'subset-font';

// Keep in sync with GLYPHS in src/constants.tsx and the unicode-range in src/index.css
const SYMBOLS = '◇◈◆❖✦▲▼';

const OUTPUT = resolve(
    dirname(fileURLToPath(import.meta.url)),
    '../src/assets/fonts/kicker-symbols/kicker-symbols.woff2'
);

const [sourcePath] = process.argv.slice(2);

if (!sourcePath) {
    console.error('Usage: node scripts/subset-symbols.mjs <path to NotoSansSymbols2-Regular.ttf>');
    process.exit(1);
}

const source = await readFile(sourcePath);
const subset = await subsetFont(source, SYMBOLS, { targetFormat: 'woff2' });

await mkdir(dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, subset);

console.log(`Wrote ${OUTPUT} (${subset.length} bytes, ${[...SYMBOLS].length} symbols)`);
