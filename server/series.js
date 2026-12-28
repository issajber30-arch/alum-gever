'use strict';
// Owner routes for series (private profile systems + deductions) and client quotes. Contract: site/SERIES.md.
const crypto = require('crypto');
const express = require('express');
const { HttpError, bad, isObj, str, num, int } = require('./validate');

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
const notFound = () => { throw new HttpError(404, 'not_found'); };
const found = r => (r.rowCount ? r : notFound());
const oneOf = (v, list) => (list.includes(v) ? v : bad());
const bool = (v, d) => (v === undefined ? d : typeof v === 'boolean' ? v : bad());
const opt = (v, d, fn) => (v === undefined ? d : fn(v));
const arr = (v, min, max, fn) => (Array.isArray(v) && v.length >= min && v.length <= max ? v.map(fn) : bad());
const KINDS = ['sliding', 'casement', 'fixed', 'door', 'tilt', 'shower'], QKINDS = [...KINDS, 'shutter', 'special'];
const PER = ['1', '2', '3', '4', 'n', '2n', 'n-1'], TRACKS = [2, 2.5, 3, 4, 5];
const SID = /^s-[a-z0-9-]{1,40}$/, KEY = /^[a-z0-9-]{8,64}$/, CODE = /^[A-Za-z0-9 ./-]{1,20}$/;
const sstr = (v, min, max) => str(v, min, max); // plain text, stored literally

const dim = d => { if (!isObj(d)) bad(); return { base: oneOf(d.base, ['W', 'H']), mode: oneOf(d.mode, ['sub', 'subdiv', 'divsub']), ded: num(d.ded, -1000, 1000) }; };

function seriesIn(b) {
  if (!isObj(b)) bad();
  const kind = oneOf(b.kind, KINDS);
  const tracks = kind === 'sliding' ? oneOf(b.tracks, TRACKS) : b.tracks === null || b.tracks === undefined ? null : bad();
  const panels = arr(b.panels, 1, 8, v => int(v, 1, 8));
  if (new Set(panels).size !== panels.length) bad();
  const profiles = opt(b.profiles, [], v => arr(v, 0, 60, p => {
    if (!isObj(p)) bad();
    const code = sstr(p.code, 1, 20);
    if (!CODE.test(code)) bad();
    return { code, name: sstr(p.name, 1, 60), barLen: opt(p.barLen, 6000, v2 => num(v2, 1000, 7500)),
      img: p.img === undefined || p.img === null ? null : KEY.test(p.img) ? p.img : bad(), public: bool(p.public, false) };
  }));
  if (new Set(profiles.map(p => p.code)).size !== profiles.length) bad();
  return {
    name: sstr(b.name, 1, 40), supplier: opt(b.supplier, '', v => sstr(v, 0, 60)), kind, tracks, panels: panels.sort((x, y) => x - y), verified: bool(b.verified, false), profiles,
    parts: arr(b.parts, 1, 40, p => {
      if (!isObj(p)) bad();
      return { name: sstr(p.name, 1, 80), code: opt(p.code, '', v => sstr(v, 0, 20)), base: oneOf(p.base, ['W', 'H']), mode: oneOf(p.mode, ['sub', 'subdiv', 'divsub']),
        ded: num(p.ded, -1000, 1000), per: oneOf(p.per, PER), angle: oneOf(p.angle, ['45', '90']) };
    }),
    glass: opt(b.glass, [], v => arr(v, 0, 10, g => { if (!isObj(g)) bad(); return { name: sstr(g.name, 1, 80), w: dim(g.w), h: dim(g.h), per: oneOf(g.per, PER) }; })),
    hardware: opt(b.hardware, [], v => arr(v, 0, 20, h => { if (!isObj(h)) bad(); return { name: sstr(h.name, 1, 80), qty: num(h.qty, 0, 1e5), per: oneOf(h.per, ['1', 'n']), unit: oneOf(h.unit, ['pcs', 'm']) }; })),
    notes: opt(b.notes, '', v => sstr(v, 0, 1000)),
  };
}

function quoteIn(b) {
  if (!isObj(b)) bad();
  const c = isObj(b.client) ? b.client : b.client === undefined ? {} : bad();
  const mm = (v, min, max) => (v === null ? null : num(v, min, max));
  return {
    lang: oneOf(b.lang, ['he', 'ar', 'en']),
    client: { name: opt(c.name, '', v => sstr(v, 0, 120)), phone: opt(c.phone, '', v => sstr(v, 0, 30)), address: opt(c.address, '', v => sstr(v, 0, 200)) },
    title: opt(b.title, '', v => sstr(v, 0, 80)), subtitle: opt(b.subtitle, '', v => sstr(v, 0, 80)), color: opt(b.color, '', v => sstr(v, 0, 80)), notes: opt(b.notes, '', v => sstr(v, 0, 1000)),
    terms: opt(b.terms, [], v => arr(v, 0, 20, t => sstr(t, 0, 300))),
    showPrices: bool(b.showPrices, true), vatPct: opt(b.vatPct, 18, v => num(v, 0, 50)),
    lines: arr(b.lines, 1, 60, l => {
      if (!isObj(l)) bad();
      const kind = oneOf(l.kind, QKINDS);
      return {
        loc: opt(l.loc, '', v => sstr(v, 0, 120)), itemNo: opt(l.itemNo, '', v => sstr(v, 0, 10)),
        seriesId: l.seriesId === null || l.seriesId === undefined ? null : SID.test(l.seriesId) ? l.seriesId : bad(), seriesName: opt(l.seriesName, '', v => sstr(v, 0, 60)),
        kind, panels: opt(l.panels, 1, v => int(v, 1, 8)), tracks: l.tracks === null || l.tracks === undefined ? null : oneOf(l.tracks, TRACKS),
        fixedBottom: opt(l.fixedBottom, 0, v => num(v, 0, 20000)),
        w: kind === 'special' ? opt(l.w, null, v => mm(v, 0, 20000)) : num(l.w, 1, 20000), h: kind === 'special' ? opt(l.h, null, v => mm(v, 0, 20000)) : num(l.h, 1, 20000),
        box: opt(l.box, 0, v => num(v, 0, 5000)), net: bool(l.net, false), meeting: bool(l.meeting, false), glass: opt(l.glass, '', v => sstr(v, 0, 120)),
        shutter: opt(l.shutter, '', v => sstr(v, 0, 120)), motor: bool(l.motor, false), boxType: opt(l.boxType, '', v => sstr(v, 0, 60)),
        desc: opt(l.desc, '', v => sstr(v, 0, 600)), qty: int(l.qty, 1, 999), price: num(l.price ?? 0, 0, 1e7),
      };
    }),
  };
}

// calendar year in Israel, so a quote written at 00:30 on 1 Jan gets the new year
const jerusalemYear = ms => Number(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric' }).format(ms));

module.exports = function seriesRoutes({ db }) {
  const r = express.Router(), q = db.q;
  r.use(express.json({ limit: '256kb' })); // the global 32 KB parser skips these paths (index.js)
  const now = req => (req.app.locals.now || Date.now)();
  const sOut = row => ({ ...row.data, id: row.id });
  const qOut = row => ({ id: row.id, number: row.number, status: row.status, created_at: row.created_at, updated_at: row.updated_at, ...row.data });
  const sid = req => (SID.test(req.params.id) ? req.params.id : notFound());
  const qid = req => (/^\d{1,9}$/.test(req.params.id) ? Number(req.params.id) : notFound());

  r.get('/series', wrap(async (req, res) => {
    res.json({ series: (await q('SELECT id, data FROM series ORDER BY updated_at DESC, id')).rows.map(sOut) });
  }));
  r.post('/series', wrap(async (req, res) => {
    const d = seriesIn(req.body), id = 's-' + crypto.randomBytes(8).toString('hex');
    await q('INSERT INTO series (id, data, updated_at) VALUES ($1,$2,$3)', [id, JSON.stringify(d), new Date()]);
    res.status(201).json({ ...d, id });
  }));
  r.get('/series/:id', wrap(async (req, res) => res.json(sOut(found(await q('SELECT id, data FROM series WHERE id=$1', [sid(req)])).rows[0]))));
  r.put('/series/:id', wrap(async (req, res) => {
    const d = seriesIn(req.body), id = sid(req);
    found(await q('UPDATE series SET data=$1, updated_at=$2 WHERE id=$3', [JSON.stringify(d), new Date(), id]));
    res.json({ ...d, id });
  }));
  r.delete('/series/:id', wrap(async (req, res) => {
    found(await q('DELETE FROM series WHERE id=$1', [sid(req)]));
    res.json({ ok: true });
  }));

  // same rule as the PDF: sum(qty × price), plus VAT, to the agora; null when the quote hides prices
  const quoteTotal = d => d.showPrices === false ? null : Math.round(d.lines.reduce((t, l) => t + (+l.qty || 0) * (+l.price || 0), 0) * (1 + (+d.vatPct || 0) / 100) * 100) / 100;
  r.get('/quotes', wrap(async (req, res) => {
    const { rows } = await q('SELECT id, number, status, data, created_at, updated_at FROM quotes ORDER BY created_at DESC, id DESC');
    res.json({ quotes: rows.map(x => ({ id: x.id, number: x.number, status: x.status, client: x.data.client.name, lang: x.data.lang, lines: x.data.lines.length, total: quoteTotal(x.data), created_at: x.created_at, updated_at: x.updated_at })) });
  }));
  r.post('/quotes', wrap(async (req, res) => {
    const d = quoteIn(req.body), year = jerusalemYear(now(req));
    // atomic per-year counter: concurrent creates each get their own n; UNIQUE(number) is the backstop
    const n = (await q('INSERT INTO quote_counters (year, n) VALUES ($1, 1) ON CONFLICT (year) DO UPDATE SET n = quote_counters.n + 1 RETURNING n', [year])).rows[0].n;
    const number = year + '-' + String(n).padStart(4, '0');
    const { rows } = await q('INSERT INTO quotes (number, year, data, status, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,$5) RETURNING *', [number, year, JSON.stringify(d), 'draft', new Date(now(req))]);
    res.status(201).json(qOut(rows[0]));
  }));
  r.get('/quotes/:id', wrap(async (req, res) => res.json(qOut(found(await q('SELECT * FROM quotes WHERE id=$1', [qid(req)])).rows[0]))));
  r.put('/quotes/:id', wrap(async (req, res) => {
    const d = quoteIn(req.body), id = qid(req);
    const status = req.body.status === undefined ? null : oneOf(req.body.status, ['draft', 'sent', 'approved']);
    const { rows } = found(await q('UPDATE quotes SET data=$1, status=COALESCE($2, status), updated_at=$3 WHERE id=$4 RETURNING *', [JSON.stringify(d), status, new Date(), id]));
    res.json(qOut(rows[0]));
  }));
  r.patch('/quotes/:id/status', wrap(async (req, res) => {
    if (!isObj(req.body)) bad();
    const status = oneOf(req.body.status, ['draft', 'sent', 'approved']);
    found(await q('UPDATE quotes SET status=$1, updated_at=$2 WHERE id=$3', [status, new Date(), qid(req)]));
    res.json({ ok: true });
  }));
  r.delete('/quotes/:id', wrap(async (req, res) => {
    found(await q('DELETE FROM quotes WHERE id=$1', [qid(req)]));
    res.json({ ok: true });
  }));
  return r;
};
