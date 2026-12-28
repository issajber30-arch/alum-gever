'use strict';
const crypto = require('crypto');
const { HttpError, bad, isObj } = require('./validate');

const COOKIE = 'jr_s';
const SESSION_MS = 30 * 24 * 3600e3;
const MIN = 60e3, DAY = 24 * 3600e3;

// 05x / 9725x / +9725x / 009725x -> +9725x; anything else -> null
function normPhone(raw) {
  if (typeof raw !== 'string') return null;
  let s = raw.replace(/[\s\-().]/g, '');
  if (s.startsWith('00')) s = '+' + s.slice(2);
  else if (/^0\d/.test(s)) s = '+972' + s.slice(1);
  else if (s.startsWith('972')) s = '+' + s;
  return /^\+9725\d{8}$/.test(s) ? s : null;
}

const env = () => process.env;
const configured = () => {
  const e = env();
  const creds = e.TWILIO_AUTH_TOKEN || (e.TWILIO_API_KEY_SID && e.TWILIO_API_KEY_SECRET); // auth token, or a revocable API key (preferred)
  return !!(e.TWILIO_ACCOUNT_SID && creds && e.TWILIO_VERIFY_SID && e.OWNER_PHONE && (e.SESSION_SECRET || '').length >= 32);
};
const isOwnerPhone = n => !!n && n === (normPhone(env().OWNER_PHONE) || env().OWNER_PHONE);
// HMAC keyed by SESSION_SECRET: a DB leak alone cannot be turned into a cookie
const hashId = id => crypto.createHmac('sha256', env().SESSION_SECRET || '').update(id).digest('hex');

function getCookie(req) {
  const m = /(?:^|;\s*)jr_s=([A-Za-z0-9_-]{20,64})/.exec(req.headers.cookie || '');
  return m && m[1];
}
const setCookie = (res, value, maxAgeSec) =>
  res.setHeader('set-cookie', `${COOKIE}=${value}; Max-Age=${maxAgeSec}; Path=/; HttpOnly; SameSite=Strict${process.env.NODE_ENV === 'test' ? '' : '; Secure'}`);

module.exports = function auth({ db, twilio }) {
  const client = () => twilio || (twilio = env().TWILIO_API_KEY_SID && env().TWILIO_API_KEY_SECRET
    ? require('twilio')(env().TWILIO_API_KEY_SID, env().TWILIO_API_KEY_SECRET, { accountSid: env().TWILIO_ACCOUNT_SID })
    : require('twilio')(env().TWILIO_ACCOUNT_SID, env().TWILIO_AUTH_TOKEN));
  const verifySvc = () => client().verify.v2.services(env().TWILIO_VERIFY_SID);
  const count = async (kind, subject, since) =>
    Number((await db.q('SELECT count(*) AS n FROM auth_attempts WHERE kind=$1 AND subject=$2 AND at>$3', [kind, subject, new Date(since)])).rows[0].n);
  const record = (kind, subject) => db.q('INSERT INTO auth_attempts (kind, subject, at) VALUES ($1,$2,$3)', [kind, subject, new Date()]);

  async function sessionValid(req) {
    const id = getCookie(req);
    if (!id) return false;
    const { rows } = await db.q('SELECT 1 FROM sessions WHERE id_hash=$1 AND expires_at>$2', [hashId(id), new Date()]);
    return rows.length > 0;
  }

  // Owner-only gate for /api/owner/*. Writes also need x-jr: 1 (CSRF, on top of SameSite=Strict).
  async function requireOwner(req, res, next) {
    try {
      if (!(await sessionValid(req))) return next(new HttpError(401, 'unauthorized'));
      if (!['GET', 'HEAD'].includes(req.method) && req.headers['x-jr'] !== '1') return next(new HttpError(403, 'forbidden'));
      next();
    } catch (e) { next(e); }
  }

  async function me(req, res) { res.json({ owner: await sessionValid(req), configured: configured() }); }

  async function start(req, res) {
    if (!configured()) throw new HttpError(503, 'not_configured');
    const b = isObj(req.body) ? req.body : {};
    if (typeof b.phone !== 'string' || b.phone.length > 40 || !['sms', 'whatsapp'].includes(b.channel)) bad();
    const phone = normPhone(b.phone);
    const subjects = [phone || 'raw:' + b.phone.slice(0, 30), 'ip:' + req.ip]; // limit both, owner or not: no oracle
    const now = Date.now();
    for (const s of subjects) {
      if ((await count('start', s, now - 15 * MIN)) >= 3 || (await count('start', s, now - DAY)) >= 10) throw new HttpError(429, 'rate_limited');
    }
    for (const s of subjects) await record('start', s);
    if (isOwnerPhone(phone)) {
      try { await verifySvc().verifications.create({ to: phone, channel: b.channel }); }
      catch (e) { console.error('twilio start failed:', e.code || e.message); } // never reveal to the caller
    }
    res.json({ sent: true });
  }

  async function verify(req, res) {
    if (!configured()) throw new HttpError(503, 'not_configured');
    const b = isObj(req.body) ? req.body : {};
    if (typeof b.phone !== 'string' || b.phone.length > 40 || typeof b.code !== 'string' || b.code.length > 10) bad();
    const phone = normPhone(b.phone);
    // lock per phone+IP (a stranger can't lock the owner out from his own phone); hard cap per phone per day against distributed guessing
    const who = phone || 'raw:' + b.phone.slice(0, 30), key = who + '|ip:' + req.ip;
    if ((await count('bad_code', key, Date.now() - 15 * MIN)) >= 5 || (await count('bad_code_day', who, Date.now() - DAY)) >= 30) throw new HttpError(429, 'locked');

    let ok = false;
    if (isOwnerPhone(phone) && /^\d{4,10}$/.test(b.code)) {
      try { ok = (await verifySvc().verificationChecks.create({ to: phone, code: b.code })).status === 'approved'; }
      catch (e) { console.error('twilio check failed:', e.code || e.message); }
    }
    if (!ok) {
      await record('bad_code', key); await record('bad_code_day', who);
      const locked = (await count('bad_code', key, Date.now() - 15 * MIN)) >= 5; // 5th wrong code locks immediately
      throw locked ? new HttpError(429, 'locked') : new HttpError(401, 'bad_code');
    }
    await db.q('DELETE FROM auth_attempts WHERE kind=$1 AND subject=$2', ['bad_code', key]);
    const id = crypto.randomBytes(32).toString('base64url');
    await db.q('DELETE FROM sessions WHERE expires_at<$1', [new Date()]);
    await db.q('INSERT INTO sessions (id_hash, expires_at) VALUES ($1,$2)', [hashId(id), new Date(Date.now() + SESSION_MS)]);
    setCookie(res, id, SESSION_MS / 1000);
    res.json({ owner: true });
  }

  async function logout(req, res) {
    const id = getCookie(req);
    if (id) await db.q('DELETE FROM sessions WHERE id_hash=$1', [hashId(id)]);
    setCookie(res, '', 0);
    res.json({ ok: true });
  }

  return { requireOwner, me, start, verify, logout };
};
module.exports.normPhone = normPhone;
