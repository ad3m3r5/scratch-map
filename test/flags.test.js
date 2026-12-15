import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { flagSrc } from '../utils/flags.js';

test('every world-map country has a flag file', () => {
  const world = JSON.parse(readFileSync(new URL('../utils/codes/world.json', import.meta.url), 'utf8'));
  const missing = Object.keys(world).filter((code) => flagSrc(code) !== `/images/flags/${code.toLowerCase()}.svg`);
  assert.deepEqual(missing, []);
});

test('an unknown code does not invent a flag', () => {
  assert.equal(flagSrc('ZZ'), '');
  assert.equal(flagSrc(''), '');
});
