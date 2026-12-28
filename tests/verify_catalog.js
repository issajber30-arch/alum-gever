// Catalogue integrity: every item, category, colour and system is complete and consistent.
// Run: node tests/verify_catalog.js   (exit 1 on any problem)
global.window = globalThis;
const d = __dirname + '/../site/';
require(d + 'catalog.js'); require(d + 'engine.js');
const fs = require('fs'), vm = require('vm');
// draw.js defines top-level consts; evaluate it in a sandbox to read DRAW/SECTION keys
const sb = {}; vm.createContext(sb); vm.runInContext(fs.readFileSync(d + 'draw.js', 'utf8') + ';this.K={draw:Object.keys(DRAW),section:Object.keys(SECTION)};this.D=draw;', sb);
const C = AG_CATALOG, E = AGEngine, bad = [];
const fail = (where, msg) => bad.push(`${where}: ${msg}`);
const he = /[\u0590-\u05FF]/, ar = /[\u0600-\u06FF]/, en = /^[\x20-\x7E’–—×]+$/;
const tri = (where, t) => {
  if (!Array.isArray(t) || t.length !== 3) return fail(where, 'needs [he, ar, en]');
  t.forEach((s, i) => { if (typeof s !== 'string' || !s.trim()) fail(where, `empty text #${i}`); else if (s !== s.trim() || /\s{2,}/.test(s)) fail(where, `stray spaces in "${s}"`); });
  if (!he.test(t[0]) || ar.test(t[0])) fail(where, `Hebrew text wrong: "${t[0]}"`);
  if (!ar.test(t[1]) || he.test(t[1])) fail(where, `Arabic text wrong: "${t[1]}"`);
  if (!en.test(t[2])) fail(where, `English text wrong: "${t[2]}"`);
};
// categories
const cats = new Set();
for (const c of C.categories) { if (cats.has(c.id)) fail('category ' + c.id, 'duplicate id'); cats.add(c.id); tri('category ' + c.id, c.name); }
// systems
const sys = new Map();
for (const s of C.systems) {
  const w = 'system ' + s.id;
  if (sys.has(s.id)) fail(w, 'duplicate id'); sys.set(s.id, s);
  tri(w, s.name);
  if (!['sliding', 'casement', 'fixed', 'shower'].includes(s.kind)) fail(w, 'unknown kind ' + s.kind);
  if (!s.panels.includes(s.defaultPanels)) fail(w, 'defaultPanels not allowed');
  if (!sb.K.draw.includes(s.draw)) fail(w, 'no drawing ' + s.draw);
  const keys = new Set();
  for (const p of s.params) {
    if (keys.has(p.key)) fail(w, 'duplicate param ' + p.key); keys.add(p.key);
    if (!(Number.isFinite(p.min) && Number.isFinite(p.max) && p.min <= p.value && p.value <= p.max)) fail(w, `param ${p.key} default ${p.value} outside [${p.min}, ${p.max}]`);
    if (!p.he || !he.test(p.he)) fail(w, `param ${p.key} has no Hebrew label`);
  }
  // the defaults must produce a valid unit at common sizes, for every allowed panel count
  for (const n of s.panels) for (const [ww, hh] of [[1000, 1000], [2000, 1800], [3000, 2400]]) {
    const r = E.calc({ systemId: s.id, w: ww, h: hh, qty: 1, panels: n });
    if (!r.ok) fail(w, `defaults fail at ${ww}x${hh} ${n} panels: ${r.errors.join('; ')}`);
  }
}
// items
const ids = new Set();
for (const it of C.items) {
  const w = 'item ' + it.id;
  if (ids.has(it.id)) fail(w, 'duplicate id'); ids.add(it.id);
  if (!/^[a-z0-9-]+$/.test(it.id)) fail(w, 'id not lowercase-dash');
  if (!cats.has(it.cat)) fail(w, 'unknown category ' + it.cat);
  if (!sb.K.draw.includes(it.draw) && !sb.K.section.includes(it.draw)) fail(w, 'no drawing ' + it.draw);
  tri(w + ' name', it.name); tri(w + ' desc', it.desc);
  if (it.system != null && !sys.has(it.system)) fail(w, 'unknown system ' + it.system);
  if (it.verified !== false && it.verified !== true) fail(w, 'verified must be boolean');
  if (it.verified === false && (it.code || it.barLen)) fail(w, 'sample item carries a code/bar length that looks real');
  if (it.barLen != null && !(it.barLen >= 1000 && it.barLen <= 7500)) fail(w, 'bar length out of range');
  try { const svg = sb.D(it.draw, '#383E42'); if (!/^<svg[\s\S]*<\/svg>$/.test(svg) || /NaN|undefined/.test(svg)) fail(w, 'drawing output broken'); } catch (e) { fail(w, 'drawing throws ' + e.message); }
}
// colours
const ral = new Set();
for (const c of C.colors) {
  const w = 'colour ' + (c.ral || c.id);
  if (!/^#[0-9A-Fa-f]{6}$/.test(c.hex)) fail(w, 'bad hex ' + c.hex);
  if (c.ral) { if (ral.has(c.ral)) fail(w, 'duplicate RAL'); ral.add(c.ral); if (!/^\d{4}$/.test(c.ral)) fail(w, 'RAL not 4 digits'); }
}
// wording consistency the review asked for
const all = JSON.stringify(C);
for (const old of ['برواز زجاج', 'كابينة حمّام', 'كبائن حمّام', 'نافذة قلّاب ومفصلي', 'بمقبض ألمنيوم', 'מדויקת'])
  if (all.includes(old)) fail('wording', `old term still present: ${old}`);
console.log(`categories ${C.categories.length}, systems ${C.systems.length}, items ${C.items.length}, colours ${C.colors.length}`);
if (bad.length) { console.log(bad.join('\n')); console.log(`FAIL ${bad.length}`); process.exit(1); }
console.log('catalogue OK');
