'use strict';

// QT_COUPONS_JSON is a private Render setting, never part of the public feed.
// Each entry has code, percent, optional enabled and optional startAt/endAt.
// Dates without an explicit UTC offset use Vietnam time. The end is exclusive.
function timestamp(value, fallback) {
  if (value == null) return fallback;
  if (typeof value !== 'string') throw Error('Invalid schedule');
  const match = /^(\d{4}-\d\d-\d\d)T([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?(Z|[+-]\d\d:\d\d)?$/.exec(value);
  if (!match || new Date(match[1]).toISOString().slice(0,10) !== match[1]) throw Error('Invalid schedule');
  const ms = Date.parse(match[3] ? value : value + '+07:00');
  if (!Number.isFinite(ms)) throw Error('Invalid schedule');
  return ms;
}
function normalize(code) {
  if (typeof code !== 'string') return null;
  const value = code.trim().toUpperCase();
  return /^[A-Z0-9_-]{3,32}$/.test(value) ? value : null;
}
function loadCoupons(raw = '[]') {
  const codes = new Map();
  const entries = JSON.parse(raw);
  if (!Array.isArray(entries)) throw Error('Expected an array');
  for (const entry of entries) {
    const code = normalize(entry?.code);
    if (!code || codes.has(code) || !Number.isInteger(entry.percent) || entry.percent < 1 || entry.percent > 100 ||
        (entry.enabled != null && typeof entry.enabled !== 'boolean')) throw Error('Invalid coupon');
    const start = timestamp(entry.startAt, -Infinity);
    const end = timestamp(entry.endAt, Infinity);
    if (start >= end) throw Error('Empty schedule');
    codes.set(code, {start, end, enabled:entry.enabled !== false, percent:entry.percent});
  }
  return (input, now = Date.now()) => {
    const code = normalize(input);
    if (!code) return null;
    const row = codes.get(code);
    if (!row?.enabled || now < row.start || now >= row.end) return {valid:false};
    return {valid:true, code, percent:row.percent, expiresAt:Number.isFinite(row.end) ? row.end : null};
  };
}
module.exports = {loadCoupons};
