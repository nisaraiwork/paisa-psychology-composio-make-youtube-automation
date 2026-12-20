'use strict';
// Pakistan Standard Time = UTC+5 (no daylight saving).
const SLOTS = [
  { id: '7AM', pkt: '07:00' },
  { id: '2PM', pkt: '14:00' },
  { id: '7PM', pkt: '19:00' },
];

// date: 'YYYY-MM-DD' (PKT calendar day). Returns ISO string in UTC for YouTube publishAt.
function publishAtUtc(date, slotId) {
  const slot = SLOTS.find((s) => s.id === slotId);
  if (!slot) throw new Error(`Unknown slot: ${slotId}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error(`Bad date (use YYYY-MM-DD): ${date}`);
  const d = new Date(`${date}T${slot.pkt}:00+05:00`);
  if (Number.isNaN(d.getTime())) throw new Error(`Invalid date: ${date}`);
  return d.toISOString();
}

module.exports = { SLOTS, publishAtUtc };
