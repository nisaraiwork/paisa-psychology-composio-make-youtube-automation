'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { validateScript } = require('../src/ai/content-validator');

const words = (n) => Array.from({ length: n }, (_, i) => `lafz${i}`).join(' ');
const good = () => ({
  slot: '7AM', topic: 'loss aversion', title: 'Nuksan ka dar paisa kyun rokta hai',
  script: `Paisa kharch karte waqt dar kyun lagta hai. ${words(120)}.`,
  hashtags: ['#shorts', '#moneypsychology'], description: 'Loss aversion explained.',
});

test('good script passes', () => assert.equal(validateScript(good()).ok, true));
test('too short fails', () => {
  const r = validateScript({ ...good(), script: 'Chota script.' });
  assert.equal(r.ok, false);
});
test('banned claim fails', () => {
  const r = validateScript({ ...good(), description: 'Guaranteed profit, risk-free' });
  assert.equal(r.ok, false);
});
test('missing #shorts fails', () => assert.equal(validateScript({ ...good(), hashtags: ['#money'] }).ok, false));
test('duplicate topic fails', () => {
  const r = validateScript(good(), [{ id: 'old', topic: 'loss aversion', title: 'Nuksan ka dar paisa kyun rokta hai', script: '' }]);
  assert.equal(r.ok, false);
});
