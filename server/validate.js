'use strict';
// Input validation helpers. Every failure throws HttpError -> {error: code}.
class HttpError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}
const bad = (code = 'invalid') => { throw new HttpError(400, code); };

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v, min, max) => {
  if (typeof v !== 'string') return bad();
  const s = v.trim();
  return s.length >= min && s.length <= max ? s : bad();
};
const num = (v, min, max) => (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : bad());
const int = (v, min, max) => (Number.isInteger(num(v, min, max)) ? v : bad());
const money = v => Math.round(num(v, 0, 1e9) * 100) / 100;
// [he, ar, en] text; needOne = at least one non-empty entry
const tri = (v, max, needOne) => {
  if (!Array.isArray(v) || v.length !== 3) return bad();
  const out = v.map(s => str(s, 0, max));
  return needOne && !out.some(Boolean) ? bad() : out;
};
const KEY_RE = /^[a-z0-9-]{8,64}$/;
const optNull = (v, fn) => (v === null || v === undefined ? null : fn(v));

module.exports = { HttpError, bad, isObj, str, num, int, money, tri, KEY_RE, optNull };
