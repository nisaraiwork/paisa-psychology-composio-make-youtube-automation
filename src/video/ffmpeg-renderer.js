'use strict';
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, opts);
    let out = '', err = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err += d));
    p.on('error', reject);
    p.on('close', (code) =>
      code === 0 ? resolve({ out, err }) : reject(new Error(`${cmd} exited ${code}: ${err.slice(-800)}`)));
  });
}

async function probeDuration(file) {
  const { out } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file]);
  const d = parseFloat(out);
  if (!Number.isFinite(d) || d <= 0) throw new Error(`Could not read duration of ${file}`);
  return d;
}

function srtTime(sec) {
  const ms = Math.round(sec * 1000);
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  const r = String(ms % 1000).padStart(3, '0');
  return `${h}:${m}:${s},${r}`;
}

// Splits script into short subtitle lines (max 6 words) timed in proportion to text length.
// NOTE: this is estimated timing. For exact word-level sync, align with a speech tool (e.g. Whisper) later.
function buildSrt(text, duration) {
  const sentences = text.split(/(?<=[.!?؟])\s+/).filter(Boolean);
  const lines = [];
  for (const s of sentences) {
    const w = s.trim().split(/\s+/);
    for (let i = 0; i < w.length; i += 6) lines.push(w.slice(i, i + 6).join(' '));
  }
  const total = lines.reduce((a, l) => a + l.length, 0) || 1;
  let t = 0;
  return lines.map((l, i) => {
    const len = (l.length / total) * duration;
    const block = `${i + 1}\n${srtTime(t)} --> ${srtTime(t + len)}\n${l}\n`;
    t += len;
    return block;
  }).join('\n');
}

async function render({ audioPath, script, outPath }) {
  if (!fs.existsSync(audioPath)) throw new Error(`Audio not found: ${audioPath}`);
  const duration = await probeDuration(audioPath);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-render-'));
  fs.writeFileSync(path.join(tmp, 'subs.srt'), buildSrt(script, duration));
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  const style = "Alignment=2,FontSize=11,Bold=1,PrimaryColour=&H00FFFFFF&,OutlineColour=&H00000000&,BorderStyle=1,Outline=2,MarginV=320";
  const vf = `drawbox=x=0:y=1680:w=1080:h=10:color=0xD4AF37@1:t=fill,subtitles=subs.srt:force_style='${style}'`;
  await run('ffmpeg', [
    '-y', '-f', 'lavfi', '-i', `color=c=0x0B1F4B:s=1080x1920:r=30:d=${duration.toFixed(2)}`,
    '-i', path.resolve(audioPath),
    '-vf', vf, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest',
    path.resolve(outPath),
  ], { cwd: tmp });
  fs.rmSync(tmp, { recursive: true, force: true });
  return { outPath: path.resolve(outPath), duration };
}

// Technical quality check: 1080x1920 portrait, <= 60s (house rule for Shorts).
async function verifyVideo(file) {
  const errors = [];
  if (!fs.existsSync(file)) return { ok: false, errors: ['file missing'] };
  const { out } = await run('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height', '-show_entries', 'format=duration', '-of', 'json', file]);
  const j = JSON.parse(out);
  const { width, height } = (j.streams && j.streams[0]) || {};
  const duration = parseFloat(j.format && j.format.duration);
  if (width !== 1080 || height !== 1920) errors.push(`size ${width}x${height}, need 1080x1920`);
  if (!(duration > 0 && duration <= 60)) errors.push(`duration ${duration}s, need 1-60s`);
  return { ok: errors.length === 0, errors, width, height, duration };
}

module.exports = { render, verifyVideo, buildSrt, probeDuration };
