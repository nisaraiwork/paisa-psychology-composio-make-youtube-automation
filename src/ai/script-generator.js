'use strict';
function buildPrompt(recentTopics) {
  return `You are the script writer for "Paisa Psychology" YouTube Shorts.
Topics: Money Psychology, Wealth Mindset, Financial Education, Business Psychology, Behavioral Economics.

Write 3 ORIGINAL Shorts scripts (slots: "7AM", "2PM", "7PM" PKT).
Rules:
- 120-140 words each (about 45-55 seconds spoken).
- Hook in the first sentence (max 15 words). Story + one clear lesson + one question at the end.
- Simple Roman Urdu + English mix. No copied text. No income guarantees. No fake claims.
- Do NOT repeat these recent topics: ${JSON.stringify(recentTopics)}

Return ONLY a JSON array, no other text:
[{"slot":"7AM","topic":"","title":"","script":"","hashtags":["#shorts","#moneypsychology"],"description":""}]`;
}

function parseJsonArray(text) {
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  if (start === -1 || end === -1) throw new Error('Model did not return a JSON array');
  const arr = JSON.parse(text.slice(start, end + 1));
  if (!Array.isArray(arr)) throw new Error('Parsed value is not an array');
  return arr;
}

async function generateScripts({ recentTopics = [] } = {}) {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY is not set');
  const Anthropic = require('@anthropic-ai/sdk');
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const res = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
    max_tokens: 3000,
    messages: [{ role: 'user', content: buildPrompt(recentTopics) }],
  });
  const text = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return parseJsonArray(text);
}

module.exports = { generateScripts, buildPrompt, parseJsonArray };
