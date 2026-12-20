'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { render, verifyVideo, buildSrt } = require('../src/video/ffmpeg-renderer');

const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0;

test('buildSrt produces timed lines', () => {
  const s = buildSrt('Pehla jumla yahan hai. Doosra jumla bhi hai.', 10);
  assert.match(s, /00:00:00,000 -->/);
  assert.match(s, /Doosra/);
});

test('renders 1080x1920 video that passes QC', { skip: !hasFfmpeg }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-r-'));
  const audio = path.join(dir, 'a.wav');
  spawnSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=5', audio]);
  const out = path.join(dir, 'o.mp4');
  await render({ audioPath: audio, script: 'Yeh ek test hai. Paisa psychology ka subtitle check.', outPath: out });
  const qc = await verifyVideo(out);
  assert.equal(qc.ok, true, JSON.stringify(qc));
  assert.equal(qc.width, 1080);
  assert.equal(qc.height, 1920);
});

test('QC fails for wrong size', { skip: !hasFfmpeg }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-r-'));
  const out = path.join(dir, 'bad.mp4');
  spawnSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'color=c=red:s=640x360:d=2', '-pix_fmt', 'yuv420p', out]);
  const qc = await verifyVideo(out);
  assert.equal(qc.ok, false);
});
