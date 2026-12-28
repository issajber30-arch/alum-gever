'use strict';
// Owner routes (mounted under /api/owner behind requireOwner).
const crypto = require('crypto');
const express = require('express');
const { HttpError, bad, isObj, str, num, int, money, tri, KEY_RE, optNull } = require('./validate');
const { loadCatalog } = require('./db');
const { itemOut } = require('./items');

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
const notFound = () => { throw new HttpError(404, 'not_found'); };
const pid = req => (/^\d{1,9}$/.test(req.params.id) ? Number(req.params.id) : notFound());
const found = r => (r.rowCount ? r : notFound());
const STATUS = ['new', 'contacted', 'won', 'lost'];
const photoOut = r => ({ id: r.id, key: r.key, w: r.w, h: r.h, caption: r.caption, sort: r.sort, published: r.published });
const bool = (v, dflt) => (v === undefined ? dflt : typeof v === 'boolean' ? v : bad());

function jobIn(b) {
  if (!isObj(b) || !isObj(b.inputs) || !isObj(b.plan) || !isObj(b.quote)) bad();
  const i = b.inputs;
  // bar settings: a bar length, or { barLen, kerf, trim } so a reopened job cuts with the same saw blade and end trim
  const barOf = v => v == null ? null : typeof v === 'number' ? num(v, 0, 1e5) : isObj(v) ? { barLen: num(v.barLen, 100, 20000), kerf: num(v.kerf ?? 0, 0, 20), trim: num(v.trim ?? 0, 0, 500) } : bad();
  const scalar = v => (v === null || ['string', 'number', 'boolean'].includes(typeof v) ? v : bad());
  if (!isObj(i.params) || Object.values(i.params).some(v => typeof v !== 'number' || !Number.isFinite(v))) bad();
  return {
    title: str(b.title, 1, 120), client: b.client === undefined ? '' : str(b.client, 0, 120),
    data: { inputs: { sys: str(i.sys, 1, 64), w: num(i.w, 0, 1e6), h: num(i.h, 0, 1e6), panels: num(i.panels, 0, 100), qty: num(i.qty, 0, 1e5), params: i.params, bar: barOf(i.bar), color: scalar(i.color ?? null) },
      plan: b.plan, quote: b.quote, notes: b.notes === undefined ? '' : str(b.notes, 0, 4000) },
  };
}

function itemIn(b) {
  if (!isObj(b)) bad();
  return [
    str(b.cat, 1, 40), optNull(b.code, v => str(v, 1, 64)), JSON.stringify(tri(b.name, 200, true)), JSON.stringify(tri(b.desc, 2000)),
    optNull(b.dims, v => str(v, 1, 64)), optNull(b.barLen, v => num(v, 0, 1e5)), optNull(b.price, money),
    optNull(b.img, v => (KEY_RE.test(v) ? v : bad())), str(b.draw, 1, 40), optNull(b.system, v => str(v, 1, 40)),
    bool(b.verified, false), bool(b.published, true), b.sort === undefined ? 0 : int(b.sort, -1e6, 1e6),
  ];
}
const ITEM_COLS = ['cat', 'code', 'name', 'descr', 'dims', 'bar_len', 'price', 'img', 'draw', 'system', 'verified', 'published', 'sort'];

module.exports = function owner({ db, media }) {
  const r = express.Router();
  const q = db.q;
  r.use(require('./series')({ db }));

  // leads
  r.get('/leads', wrap(async (req, res) => {
    const { status } = req.query;
    if (status !== undefined && !STATUS.includes(status)) bad();
    const { rows } = status
      ? await q('SELECT * FROM leads WHERE status=$1 ORDER BY created_at DESC, id DESC', [status])
      : await q('SELECT * FROM leads ORDER BY created_at DESC, id DESC');
    res.json({ leads: rows.map(l => ({ id: l.id, name: l.name, phone: l.phone, note: l.note, lang: l.lang, lines: l.lines, status: l.status, created_at: l.created_at })) });
  }));
  r.patch('/leads/:id', wrap(async (req, res) => {
    if (!isObj(req.body) || !STATUS.includes(req.body.status)) bad();
    found(await q('UPDATE leads SET status=$1 WHERE id=$2', [req.body.status, pid(req)]));
    res.json({ ok: true });
  }));

  // jobs
  r.get('/jobs', wrap(async (req, res) => {
    res.json({ jobs: (await q('SELECT id, title, client, updated_at FROM jobs ORDER BY updated_at DESC, id DESC')).rows });
  }));
  r.get('/jobs/:id', wrap(async (req, res) => {
    const j = found(await q('SELECT * FROM jobs WHERE id=$1', [pid(req)])).rows[0];
    res.json({ id: j.id, title: j.title, client: j.client, ...j.data });
  }));
  r.post('/jobs', wrap(async (req, res) => {
    const j = jobIn(req.body);
    const { rows } = await q('INSERT INTO jobs (title, client, data, updated_at) VALUES ($1,$2,$3,$4) RETURNING id', [j.title, j.client, JSON.stringify(j.data), new Date()]);
    res.status(201).json({ id: rows[0].id });
  }));
  r.put('/jobs/:id', wrap(async (req, res) => {
    const j = jobIn(req.body);
    found(await q('UPDATE jobs SET title=$1, client=$2, data=$3, updated_at=$4 WHERE id=$5', [j.title, j.client, JSON.stringify(j.data), new Date(), pid(req)]));
    res.json({ ok: true });
  }));
  r.delete('/jobs/:id', wrap(async (req, res) => {
    found(await q('DELETE FROM jobs WHERE id=$1', [pid(req)]));
    res.json({ ok: true });
  }));

  // items
  r.get('/items', wrap(async (req, res) => {
    const { rows } = await q('SELECT * FROM items ORDER BY sort, id');
    res.json({ items: rows.map(x => ({ ...itemOut(x), published: x.published })) });
  }));
  r.post('/items', wrap(async (req, res) => {
    const id = isObj(req.body) && req.body.id !== undefined ? str(req.body.id, 1, 64) : 'item-' + crypto.randomBytes(6).toString('hex');
    if (!/^[A-Za-z0-9_-]+$/.test(id)) bad();
    const vals = itemIn(req.body);
    if ((await q('SELECT 1 FROM items WHERE id=$1', [id])).rowCount) throw new HttpError(409, 'exists');
    await q(`INSERT INTO items (${ITEM_COLS.join(', ')}, id) VALUES (${ITEM_COLS.map((_, i) => '$' + (i + 1)).join(', ')}, $${ITEM_COLS.length + 1})`, [...vals, id]);
    res.status(201).json({ id });
  }));
  r.put('/items/:id', wrap(async (req, res) => {
    const vals = itemIn(req.body);
    found(await q(`UPDATE items SET ${ITEM_COLS.map((c, i) => `${c}=$${i + 1}`).join(', ')} WHERE id=$${ITEM_COLS.length + 1}`, [...vals, req.params.id]));
    res.json({ id: req.params.id });
  }));
  r.delete('/items/:id', wrap(async (req, res) => {
    found(await q('DELETE FROM items WHERE id=$1', [req.params.id]));
    res.json({ ok: true });
  }));

  // system params: only keys defined in catalog.js, inside min/max
  r.put('/params/:systemId', wrap(async (req, res) => {
    const sys = loadCatalog().systems.find(s => s.id === req.params.systemId) || notFound();
    const entries = isObj(req.body) ? Object.entries(req.body) : [];
    if (!entries.length) bad();
    const rows = entries.map(([k, v]) => {
      const p = sys.params.find(x => x.key === k);
      return p ? [k, num(v, p.min, p.max)] : bad();
    });
    for (const [k, v] of rows) await q('INSERT INTO systems_params (system_id, key, value) VALUES ($1,$2,$3) ON CONFLICT (system_id, key) DO UPDATE SET value=EXCLUDED.value', [sys.id, k, v]);
    res.json({ ok: true });
  }));

  // gallery
  r.get('/gallery', wrap(async (req, res) => {
    res.json({ photos: (await q('SELECT * FROM gallery ORDER BY sort, id')).rows.map(photoOut) });
  }));
  r.post('/gallery', media.upload, wrap(async (req, res) => {
    let caption = ['', '', ''];
    if (req.body.caption !== undefined) { try { caption = tri(JSON.parse(req.body.caption), 300); } catch { bad(); } }
    const p = await media.storePhoto(req.file.buffer);
    const { rows } = await q('INSERT INTO gallery (key, w, h, caption, sort) VALUES ($1,$2,$3,$4,(SELECT COALESCE(MAX(sort),0)+1 FROM gallery)) RETURNING *', [p.key, p.w, p.h, JSON.stringify(caption)]);
    res.status(201).json(photoOut(rows[0]));
  }));
  r.patch('/gallery/:id', wrap(async (req, res) => {
    const b = req.body;
    if (!isObj(b)) bad();
    const sets = [], vals = [];
    const add = (col, v) => { vals.push(v); sets.push(`${col}=$${vals.length}`); }; // col is always a literal below
    if (b.caption !== undefined) add('caption', JSON.stringify(tri(b.caption, 300)));
    if (b.sort !== undefined) add('sort', int(b.sort, -1e6, 1e6));
    if (b.published !== undefined) add('published', bool(b.published));
    if (!sets.length) bad();
    vals.push(pid(req));
    found(await q(`UPDATE gallery SET ${sets.join(', ')} WHERE id=$${vals.length}`, vals));
    res.json({ ok: true });
  }));
  r.delete('/gallery/:id', wrap(async (req, res) => {
    const { rows } = found(await q('DELETE FROM gallery WHERE id=$1 RETURNING key', [pid(req)]));
    await media.removePhoto(rows[0].key);
    res.json({ ok: true });
  }));
  r.post('/upload-item-photo', media.upload, wrap(async (req, res) => {
    res.status(201).json({ key: (await media.storePhoto(req.file.buffer)).key });
  }));

  return r;
};
