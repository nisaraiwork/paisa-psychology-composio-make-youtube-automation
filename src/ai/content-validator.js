'use strict';
// Strict quality gate. Anything failing here never reaches human approval.
const BANNED = [
  /guarantee/i,
  /get rich quick/i,
  /double your money/i,
  /100\s*%\s*(profit|return)/i,
  /risk[- ]?free/i,
  /overnight millionaire/i,
];

function words(t) {
  return String(t || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
}
function jaccard(a, b) {
  const A = new Set(a), B = new Set(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / (A.size + B.size - inter);
}

function validateScript(item, existing = []) {
  const errors = [];
  for (const f of ['slot', 'topic', 'title', 'script', 'description']) {
    if (!item || typeof item[f] !== 'string' || !item[f].trim()) errors.push(`missing field: ${f}`);
  }
  if (errors.length) return { ok: false, errors };

  const wc = words(item.script).length;
  if (wc < 100 || wc > 170) errors.push(`script length ${wc} words (allowed 100-170)`);
  if (item.title.length > 100) errors.push('title longer than 100 characters');
  const firstSentence = item.script.split(/(?<=[.!?؟])\s+/)[0] || '';
  if (words(firstSentence).length > 18) errors.push('hook (first sentence) too long, max 18 words');
  if (!Array.isArray(item.hashtags) || !item.hashtags.map((h) => String(h).toLowerCase()).includes('#shorts')) {
    errors.push('hashtags must include #shorts');
  }
  for (const re of BANNED) {
    if (re.test(item.script) || re.test(item.title) || re.test(item.description)) {
      errors.push(`banned claim matched: ${re}`);
    }
  }
  const topicWords = words(`${item.topic} ${item.title}`);
  const scriptWords = words(item.script);
  for (const e of existing) {
    if (jaccard(topicWords, words(`${e.topic} ${e.title}`)) >= 0.6) {
      errors.push(`duplicate topic/title of ${e.id || 'existing row'}`);
      break;
    }
    if (e.script && jaccard(scriptWords, words(e.script)) >= 0.7) {
      errors.push(`script too similar to ${e.id || 'existing row'}`);
      break;
    }
  }
  return { ok: errors.length === 0, errors };
}

module.exports = { validateScript, words, jaccard };
