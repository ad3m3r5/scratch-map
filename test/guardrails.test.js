import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

import { listBackups, writeBackup } from '../utils/backup.js';
import { isPlausibleYear, yearRangeMessage } from '../utils/years.js';

test('years outside 1900 through the current year plus ten are rejected', () => {
  assert.equal(isPlausibleYear('2019', new Date('2026-06-01T00:00:00Z'), 'UTC'), true);
  assert.equal(isPlausibleYear('1899', new Date('2026-06-01T00:00:00Z'), 'UTC'), false);
  assert.equal(isPlausibleYear('2037', new Date('2026-06-01T00:00:00Z'), 'UTC'), false);
  assert.equal(isPlausibleYear('02019', new Date('2026-06-01T00:00:00Z'), 'UTC'), false);
  assert.match(yearRangeMessage(new Date('2026-06-01T00:00:00Z'), 'UTC'), /1900 and 2036/);
});

test('backups rotate down to BACKUP_KEEP', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'scratch-bak-'));
  const dbFile = path.join(dir, 'db.json');
  await writeFile(dbFile, '{"version":"1.2"}\n');
  for (let i = 0; i < 4; i += 1) {
    await writeFile(dbFile, `{"n":${i}}\n`);
    writeBackup(dbFile, { keep: 2 });
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  const kept = listBackups(dbFile);
  assert.equal(kept.length, 2);
  assert.match(await readFile(kept[0], 'utf8'), /"n":3/);
});

test('the map popup asks before a country is removed', () => {
  const source = readFileSync(new URL('../public/js/scratch.js', import.meta.url), 'utf8');
  assert.match(source, /Remove this country\? The saved year and photo link will be deleted\./);
  assert.match(source, /if \(keepScratched === false\)/);
});
