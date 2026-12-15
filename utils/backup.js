import fs from 'fs';
import path from 'path';

const DAY_MS = 24 * 60 * 60 * 1000;

// How many db.json.bak-* files to keep in DATA_DIR. Default 10.
export function backupKeepCount() {
  const raw = process.env.BACKUP_KEEP;
  const parsed = raw == null || raw === '' ? 10 : Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) return 10;
  return parsed;
}

export function writeBackup(dbFile, options = {}) {
  if (!dbFile || !fs.existsSync(dbFile)) return null;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  let dest = `${dbFile}.bak-${stamp}`;
  let suffix = 1;
  while (fs.existsSync(dest)) {
    dest = `${dbFile}.bak-${stamp}-${suffix}`;
    suffix += 1;
  }
  fs.copyFileSync(dbFile, dest);
  rotateBackups(dbFile, options.keep ?? backupKeepCount());
  console.info(`scratch-map: backed up ${dbFile} to ${dest}`);
  return dest;
}

export function backupIfStale(dbFile, options = {}) {
  if (!dbFile || !fs.existsSync(dbFile)) return null;
  const newest = listBackups(dbFile)[0];
  if (newest && Date.now() - fs.statSync(newest).mtimeMs < DAY_MS) return null;
  return writeBackup(dbFile, options);
}

export function rotateBackups(dbFile, keep = backupKeepCount()) {
  const files = listBackups(dbFile);
  for (const extra of files.slice(keep)) fs.rmSync(extra, { force: true });
  return files.slice(0, keep);
}

export function listBackups(dbFile) {
  const dir = path.dirname(dbFile);
  const base = `${path.basename(dbFile)}.bak-`;
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((name) => name.startsWith(base))
    .map((name) => path.join(dir, name))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
}
