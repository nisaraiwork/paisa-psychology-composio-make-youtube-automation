'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { publishAtUtc } = require('../config/schedule');

test('PKT to UTC conversion', () => {
  assert.equal(publishAtUtc('2026-12-22', '7AM'), '2026-12-22T02:00:00.000Z');
  assert.equal(publishAtUtc('2026-12-22', '2PM'), '2026-12-22T09:00:00.000Z');
  assert.equal(publishAtUtc('2026-12-22', '7PM'), '2026-12-22T14:00:00.000Z');
});
test('bad slot / date throws', () => {
  assert.throws(() => publishAtUtc('2026-12-22', 'X'));
  assert.throws(() => publishAtUtc('22-12-2026', '7AM'));
});
