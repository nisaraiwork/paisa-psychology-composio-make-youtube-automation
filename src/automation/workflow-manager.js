'use strict';
// Flow: generate -> validate -> PENDING_APPROVAL -> (human) approve -> render -> QC -> (human watches) -> upload PRIVATE+scheduled.
// Nothing is ever uploaded public. Nothing is uploaded without APPROVED status AND an explicit --watched flag.
const fs = require('node:fs');
const path = require('node:path');
const reg = require('./register');
const { validateScript } = require('../ai/content-validator');
const { publishAtUtc } = require('../../config/schedule');

const STATUS = {
  PENDING: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  SCHEDULED: 'SCHEDULED',
  FAILED: 'FAILED',
};

async function generate({ date, generator } = {}) {
  if (!date) throw new Error('date required (YYYY-MM-DD, PKT day)');
  const gen = generator || require('../ai/script-generator').generateScripts;
  const existing = reg.load().rows;
  const items = await gen({ recentTopics: existing.slice(-30).map((r) => r.topic) });
  const created = [], rejected = [];
  for (const item of items) {
    const pool = [...existing, ...created];
    const v = validateScript(item, pool);
    if (!v.ok) { rejected.push({ slot: item && item.slot, errors: v.errors }); reg.log('validate', 'REJECTED', v.errors.join('; ')); continue; }
    const row = {
      id: `${date}-${item.slot}`, date, slot: item.slot, topic: item.topic, title: item.title,
      script: item.script, description: item.description, hashtags: item.hashtags,
      status: STATUS.PENDING, videoPath: '', videoId: '', videoUrl: '', notes: '',
    };
    reg.addRow(row);
    created.push(row);
    reg.log('generate', 'PENDING_APPROVAL', row.id);
  }
  return { created, rejected };
}

function setApproval(id, approved) {
  const row = reg.getRow(id);
  if (row.status !== STATUS.PENDING) throw new Error(`${id} is ${row.status}, only PENDING_APPROVAL can be changed`);
  const out = reg.updateRow(id, { status: approved ? STATUS.APPROVED : STATUS.REJECTED });
  reg.log(approved ? 'approve' : 'reject', 'OK', id);
  return out;
}

async function renderRow(id, audioPath, { renderer, verifier } = {}) {
  const row = reg.getRow(id);
  if (row.status !== STATUS.APPROVED) throw new Error(`${id} must be APPROVED before render`);
  const r = renderer || require('../video/ffmpeg-renderer').render;
  const v = verifier || require('../video/ffmpeg-renderer').verifyVideo;
  const outPath = path.join('output', `${id}.mp4`);
  await r({ audioPath, script: row.script, outPath });
  const qc = await v(outPath);
  if (!qc.ok) {
    reg.updateRow(id, { notes: `QC failed: ${qc.errors.join('; ')}` });
    reg.log('render', 'QC_FAILED', qc.errors.join('; '));
    throw new Error(`QC failed: ${qc.errors.join('; ')}`);
  }
  reg.updateRow(id, { videoPath: outPath, notes: 'rendered, QC passed - WATCH IT before upload' });
  reg.log('render', 'OK', id);
  return { outPath, qc };
}

async function uploadRow(id, { watched = false, uploader, verifier, qc } = {}) {
  const row = reg.getRow(id);
  if (row.status !== STATUS.APPROVED) throw new Error(`${id} is ${row.status}; upload needs APPROVED`);
  if (!watched) throw new Error('Refusing upload: pass --watched after you personally watched the rendered video');
  if (!row.videoPath || !fs.existsSync(row.videoPath)) throw new Error('No rendered video file for this row');
  const check = await (qc || require('../video/ffmpeg-renderer').verifyVideo)(row.videoPath);
  if (!check.ok) throw new Error(`QC failed: ${check.errors.join('; ')}`);
  const publishAt = publishAtUtc(row.date, row.slot);
  const yt = require('../youtube/youtube-client');
  const up = uploader || yt.uploadPrivateScheduled;
  const ver = verifier || yt.verifyUpload;
  try {
    const res = await up({
      filePath: row.videoPath, title: row.title,
      description: `${row.description}\n\n${(row.hashtags || []).join(' ')}`, tags: [], publishAt,
    });
    if (!res || !res.videoId) throw new Error('No video ID returned');
    const confirmed = await ver(res.videoId);
    if (!confirmed.ok) throw new Error(`Verification failed: ${JSON.stringify(confirmed)}`);
    const out = reg.updateRow(id, {
      status: STATUS.SCHEDULED, videoId: res.videoId,
      videoUrl: `https://youtu.be/${res.videoId}`, notes: `private, publishAt ${publishAt}`,
    });
    reg.log('upload', 'SCHEDULED', res.videoId);
    return out;
  } catch (e) {
    reg.updateRow(id, { status: STATUS.FAILED, notes: String(e.message).slice(0, 300) });
    reg.log('upload', 'FAILED', e.message);
    throw e;
  }
}

function report() {
  const rows = reg.load().rows;
  const fmt = (r) => `- ${r.title || r.id} [${r.status}]${r.videoUrl ? ' ' + r.videoUrl : ''}`;
  const completed = rows.filter((r) => r.status === STATUS.SCHEDULED && r.videoId);
  const failed = rows.filter((r) => r.status === STATUS.FAILED);
  const pending = rows.filter((r) => [STATUS.PENDING, STATUS.APPROVED].includes(r.status));
  return [
    `COMPLETED (verified on YouTube, scheduled private): ${completed.length}`, ...completed.map(fmt),
    `FAILED: ${failed.length}`, ...failed.map(fmt),
    `PENDING: ${pending.length}`, ...pending.map(fmt),
  ].join('\n');
}

function flags(argv) {
  const f = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      const next = argv[i + 1];
      f[k] = next && !next.startsWith('--') ? (i++, next) : true;
    }
  }
  return f;
}

async function main() {
  try { require('dotenv').config(); } catch (_) { /* dotenv optional */ }
  const [cmd, arg] = process.argv.slice(2);
  const f = flags(process.argv.slice(2));
  if (cmd === 'generate') console.log(JSON.stringify(await generate({ date: arg }), null, 2));
  else if (cmd === 'approve') console.log(setApproval(arg, true));
  else if (cmd === 'reject') console.log(setApproval(arg, false));
  else if (cmd === 'render') console.log(await renderRow(arg, f.audio));
  else if (cmd === 'upload') console.log(await uploadRow(arg, { watched: f.watched === true }));
  else if (cmd === 'report') console.log(report());
  else console.log('Usage: generate <YYYY-MM-DD> | approve <id> | reject <id> | render <id> --audio file | upload <id> --watched | report');
}

if (require.main === module) main().catch((e) => { console.error('ERROR:', e.message); process.exit(1); });

module.exports = { generate, setApproval, renderRow, uploadRow, report, STATUS };
