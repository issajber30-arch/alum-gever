'use strict';
const { loadCatalog } = require('./db');

const itemOut = r => ({ id: r.id, cat: r.cat, code: r.code, name: r.name, desc: r.descr, dims: r.dims, barLen: r.bar_len === null ? null : Number(r.bar_len),
  price: r.price === null ? null : Number(r.price), img: r.img, draw: r.draw, system: r.system, verified: r.verified, sort: r.sort });

// catalog.js defaults overridden by owner values from systems_params
async function paramsWithOverrides(db) {
  const out = {};
  for (const s of loadCatalog().systems) out[s.id] = Object.fromEntries(s.params.map(p => [p.key, p.value]));
  for (const r of (await db.q('SELECT system_id, key, value FROM systems_params')).rows) {
    if (out[r.system_id] && r.key in out[r.system_id]) out[r.system_id][r.key] = Number(r.value);
  }
  return out;
}
module.exports = { itemOut, paramsWithOverrides };
