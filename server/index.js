'use strict';
const path = require('path');
const express = require('express');
const { createDb } = require('./db');
const { HttpError, bad, isObj, str, num, int } = require('./validate');
const { itemOut, paramsWithOverrides } = require('./items');

const SITE = path.join(__dirname, '..', 'site');
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; " +
  "script-src 'self'; connect-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
function headers(req, res, next) {
  res.set({ 'content-security-policy': CSP, 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'same-origin',
    'strict-transport-security': 'max-age=31536000', 'permissions-policy': 'camera=(), microphone=(), geolocation=()', 'cross-origin-opener-policy': 'same-origin' });
  next();
}

// Lead rate limit: in memory (single replica). Resets on restart; move to Postgres if scaled out.
function leadLimiter() {
  const hits = new Map();
  return ip => {
    const now = Date.now();
    if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > 864e5) hits.delete(k);
    const h = (hits.get(ip) || []).filter(t => now - t < 864e5);
    const limited = h.filter(t => now - t < 36e5).length >= 5 || h.length >= 30;
    if (!limited) h.push(now);
    hits.set(ip, h);
    return limited;
  };
}

function leadIn(b) {
  const line = l => {
    if (!isObj(l)) bad();
    const out = { qty: int(l.qty, 1, 999) };
    for (const k of ['item', 'sys', 'color']) if (l[k] !== undefined) out[k] = str(l[k], 1, 64);
    for (const k of ['w', 'h']) if (l[k] !== undefined) out[k] = num(l[k], 0, 1e6);
    if (l.price !== undefined) out.price = num(l.price, 0, 1e9);
    return out;
  };
  const phone = str(b.phone, 7, 20);
  if (!/^[0-9+\- ]+$/.test(phone)) bad();
  if (!['he', 'ar', 'en'].includes(b.lang)) bad();
  if (!Array.isArray(b.lines) || b.lines.length < 1 || b.lines.length > 50) bad();
  return { name: str(b.name, 1, 80), phone, note: b.note === undefined ? '' : str(b.note, 0, 1000), lang: b.lang, lines: b.lines.map(line) };
}

function createApp({ db, twilio, s3 }) {
  const app = express();
  const auth = require('./auth')({ db, twilio });
  const media = require('./media')({ s3 });
  const limited = leadLimiter();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(headers);
  const small = express.json({ limit: '32kb' });
  app.use((req, res, next) => (/^\/api\/owner\/(series|quotes)(\/|$)/.test(req.path) ? next() : small(req, res, next))); // those routes parse 256 KB after the owner check

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.get('/api/catalog', wrap(async (req, res) => {
    const { rows } = await db.q('SELECT * FROM items WHERE published=true ORDER BY sort, id');
    const profiles = [];
    for (const s of (await db.q('SELECT data FROM series ORDER BY updated_at, id')).rows) // public profiles only: never parts, deductions, glass or hardware
      for (const p of s.data.profiles || []) if (p.public === true) profiles.push({ series: s.data.name, supplier: s.data.supplier, code: p.code, name: p.name, img: p.img });
    res.set('cache-control', 'public, max-age=60').json({ items: rows.map(itemOut), params: await paramsWithOverrides(db), profiles });
  }));
  app.get('/api/gallery', wrap(async (req, res) => {
    const { rows } = await db.q('SELECT id, key, w, h, caption, sort FROM gallery WHERE published=true ORDER BY sort, id');
    res.json({ photos: rows });
  }));
  app.get('/media/:key', wrap(media.serve));

  app.post('/api/leads', wrap(async (req, res) => {
    if (limited(req.ip)) throw new HttpError(429, 'rate_limited');
    const b = isObj(req.body) ? req.body : bad();
    if (b.website !== undefined && b.website !== '') return res.status(201).json({ id: 0 }); // honeypot: pretend success, store nothing
    const l = leadIn(b);
    const { rows } = await db.q('INSERT INTO leads (name, phone, note, lang, lines) VALUES ($1,$2,$3,$4,$5) RETURNING id', [l.name, l.phone, l.note, l.lang, JSON.stringify(l.lines)]);
    res.status(201).json({ id: rows[0].id });
  }));

  // OWNER_LOGIN=off hides the whole owner side (login page, codes, owner API) until the owner approves it
  const loginOff = () => process.env.OWNER_LOGIN === 'off';
  const gate = (req, res, next) => loginOff() ? res.status(404).json({ error: 'not_found' }) : next();
  app.get('/api/auth/me', (req, res, next) => loginOff() ? res.json({ owner: false, configured: false, enabled: false }) : next(), wrap(auth.me));
  app.post('/api/auth/start', gate, wrap(auth.start));
  app.post('/api/auth/verify', gate, wrap(auth.verify));
  app.post('/api/auth/logout', wrap(auth.logout));
  app.use('/api/owner', gate);
  app.use('/api/owner', auth.requireOwner, require('./owner')({ db, media }));

  app.use('/api', (req, res) => res.status(404).json({ error: 'not_found' }));
  app.get('/CONTRACT.md', (req, res) => res.status(404).end());
  app.get('/login', (req, res, next) => loginOff() ? res.redirect(302, '/') : next(), (req, res) => res.sendFile(require('path').join(SITE, 'index.html'))); // owner login page, the app opens #owner
  app.use(express.static(SITE, { index: 'index.html' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.too.large') err = new HttpError(413, 'too_large');
    else if (err.type === 'entity.parse.failed') err = new HttpError(400, 'invalid_json');
    if (!(err instanceof HttpError)) { console.error(err.stack); err = new HttpError(500, 'server_error'); }
    res.status(err.status).json({ error: err.code });
  });
  return app;
}

async function main() {
  const db = createDb();
  await db.migrate();
  const port = Number(process.env.PORT) || 3000;
  createApp({ db }).listen(port, () => console.log('JR Aluminium listening on', port));
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });

module.exports = { createApp, CSP };
