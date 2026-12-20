'use strict';
// Local register (JSON) with automatic backups and a secret-free log file.
const fs = require('node:fs');
const path = require('node:path');

const dataDir = () => process.env.DATA_DIR || path.join(process.cwd(), 'data');
const regFile = () => path.join(dataDir(), 'register.json');

function load() {
  try {
    return JSON.parse(fs.readFileSync(regFile(), 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return { rows: [] };
    throw e;
  }
}

function save(reg) {
  fs.mkdirSync(dataDir(), { recursive: true });
  if (fs.existsSync(regFile())) {
    const bdir = path.join(dataDir(), 'backups');
    fs.mkdirSync(bdir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    fs.copyFileSync(regFile(), path.join(bdir, `register-${stamp}.json`));
    const files = fs.readdirSync(bdir).sort();
    for (const f of files.slice(0, Math.max(0, files.length - 30))) fs.unlinkSync(path.join(bdir, f));
  }
  const tmp = `${regFile()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(reg, null, 2));
  fs.renameSync(tmp, regFile());
}

function log(step, result, error = '') {
  fs.mkdirSync(dataDir(), { recursive: true });
  const line = JSON.stringify({ time: new Date().toISOString(), step, result, error: String(error).slice(0, 500) });
  fs.appendFileSync(path.join(dataDir(), 'logs.jsonl'), line + '\n');
}

function addRow(row) {
  const reg = load();
  if (reg.rows.some((r) => r.id === row.id)) throw new Error(`Row already exists: ${row.id}`);
  reg.rows.push(row);
  save(reg);
  return row;
}

function getRow(id) {
  const row = load().rows.find((r) => r.id === id);
  if (!row) throw new Error(`Row not found: ${id}`);
  return row;
}

function updateRow(id, patch) {
  const reg = load();
  const i = reg.rows.findIndex((r) => r.id === id);
  if (i === -1) throw new Error(`Row not found: ${id}`);
  reg.rows[i] = { ...reg.rows[i], ...patch };
  save(reg);
  return reg.rows[i];
}

module.exports = { load, save, log, addRow, getRow, updateRow };
