'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-test-'));
const wf = require('../src/automation/workflow-manager');
const reg = require('../src/automation/register');

const words = (n, tag = '') => Array.from({ length: n }, (_, i) => `kalma${tag}${i}`).join(' ');
const item = (slot, topic) => ({
  slot, topic, title: `Title ${topic}`, script: `Hook jumla yahan hai. ${words(120, topic)}.`,
  hashtags: ['#shorts'], description: 'desc',
});

test('generate creates PENDING rows and rejects duplicates', async () => {
  const gen = async () => [item('7AM', 'alpha'), item('2PM', 'alpha')];
  const r = await wf.generate({ date: '2099-01-01', generator: gen });
  assert.equal(r.created.length, 1);
  assert.equal(r.rejected.length, 1);
  assert.equal(r.created[0].status, 'PENDING_APPROVAL');
});

test('upload refuses without approval', async () => {
  await assert.rejects(() => wf.uploadRow('2099-01-01-7AM', { watched: true }), /needs APPROVED/);
});

test('upload refuses without --watched even when approved', async () => {
  wf.setApproval('2099-01-01-7AM', true);
  await assert.rejects(() => wf.uploadRow('2099-01-01-7AM', { watched: false }), /--watched|watched/);
});

test('upload success is only marked after YouTube verification', async () => {
  const f = path.join(process.env.DATA_DIR, 'v.mp4');
  fs.writeFileSync(f, 'x');
  reg.updateRow('2099-01-01-7AM', { videoPath: f });
  const out = await wf.uploadRow('2099-01-01-7AM', {
    watched: true, qc: async () => ({ ok: true }),
    uploader: async () => ({ videoId: 'abc123', privacyStatus: 'private' }),
    verifier: async () => ({ ok: true, privacyStatus: 'private' }),
  });
  assert.equal(out.status, 'SCHEDULED');
  assert.equal(out.videoId, 'abc123');
});

test('failed verification marks FAILED, not SCHEDULED', async () => {
  const gen = async () => [item('7PM', 'beta')];
  await wf.generate({ date: '2099-01-02', generator: gen });
  wf.setApproval('2099-01-02-7PM', true);
  const f = path.join(process.env.DATA_DIR, 'w.mp4');
  fs.writeFileSync(f, 'x');
  reg.updateRow('2099-01-02-7PM', { videoPath: f });
  await assert.rejects(() => wf.uploadRow('2099-01-02-7PM', {
    watched: true, qc: async () => ({ ok: true }),
    uploader: async () => ({ videoId: 'zzz' }),
    verifier: async () => ({ ok: false, privacyStatus: 'public' }),
  }));
  assert.equal(reg.getRow('2099-01-02-7PM').status, 'FAILED');
});

test('report separates completed / failed / pending', () => {
  const text = wf.report();
  assert.match(text, /COMPLETED[^\n]*: 1/);
  assert.match(text, /FAILED: 1/);
});
