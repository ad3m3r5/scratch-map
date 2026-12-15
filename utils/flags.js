import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// SVG flags for world-map ISO codes, vendored from flag-icons 7.8.0 (MIT).
// See public/images/flags/LICENSE. Any other code falls back to a badge.
const flagDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/images/flags');

export const flagCodes = new Set(
  fs.readdirSync(flagDir)
    .filter((name) => name.endsWith('.svg'))
    .map((name) => name.slice(0, -4))
);

export function flagSrc(code) {
  const id = String(code || '').trim().toLowerCase();
  if (!/^[a-z]{2}$/.test(id) || !flagCodes.has(id)) return '';
  return `/images/flags/${id}.svg`;
}
