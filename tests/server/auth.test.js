'use strict';
const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { setup, login, OWNER, CODE } = require('./helpers');
const { normPhone } = require('../../server/auth');

let t;
beforeEach(async () => { t = await setup(); });
const start = (phone, channel = 'sms', ip) => { const r = t.api.post('/api/auth/start'); if (ip) r.set('x-forwarded-for', ip); return r.send({ phone, channel }); };

test('normPhone variants', () => {
  for (const p of ['0501234567', '050-123-4567', '972501234567', '+972501234567', '00972501234567', ' +972 50 123 4567 ']) assert.equal(normPhone(p), OWNER, p);
  for (const p of ['0301234567', '12345', '', null, '+1 555 123 4567', '05012345678']) assert.equal(normPhone(p), null, String(p));
});

test('me: no session, configured flag', async () => {
  assert.deepEqual((await t.api.get('/api/auth/me').expect(200)).body, { owner: false, configured: true });
  const t2 = await setup({ env: {} });
  assert.deepEqual((await t2.api.get('/api/auth/me')).body, { owner: false, configured: false });
  assert.equal((await t2.api.post('/api/auth/start').send({ phone: OWNER, channel: 'sms' })).status, 503);
  assert.equal((await t2.api.post('/api/auth/verify').send({ phone: OWNER, code: CODE })).status, 503);
});

test('start for owner sends via Twilio (any format, both channels)', async () => {
  await start('0501234567', 'whatsapp').expect(200, { sent: true });
  assert.deepEqual(t.twilio.sent, [{ to: OWNER, channel: 'whatsapp' }]);
});

test('start for a non-owner answers the same and sends nothing', async () => {
  const r = await start('0529999999').expect(200);
  assert.deepEqual(r.body, { sent: true });
  await start('garbage').expect(200, { sent: true });
  assert.equal(t.twilio.sent.length, 0);
});

test('start validates input', async () => {
  await start(OWNER, 'email').expect(400);
  await t.api.post('/api/auth/start').send({}).expect(400);
  await t.api.post('/api/auth/start').send({ phone: 5, channel: 'sms' }).expect(400);
});

test('start rate limit: 3 per 15 min per phone, 10/day per IP', async () => {
  for (let i = 0; i < 3; i++) await start(OWNER, 'sms', '1.1.1.1').expect(200);
  assert.equal((await start(OWNER, 'sms', '2.2.2.2')).body.error, 'rate_limited'); // same phone, other IP
  assert.equal(t.twilio.sent.length, 3);
  // per IP: distinct phones from one IP hit the same 3/15 min limit
  const t2 = await setup();
  const go = i => t2.api.post('/api/auth/start').set('x-forwarded-for', '3.3.3.3').send({ phone: `05299990${String(i).padStart(2, '0')}`, channel: 'sms' });
  for (let i = 0; i < 3; i++) await go(i).expect(200);
  await go(3).expect(429);
  // daily cap: 10 older attempts (outside 15 min) block the next one
  const t3 = await setup();
  const old = new Date(Date.now() - 3600e3);
  for (let i = 0; i < 10; i++) await t3.db.q("INSERT INTO auth_attempts (kind, subject, at) VALUES ('start', 'ip:4.4.4.4', $1)", [old]);
  await t3.api.post('/api/auth/start').set('x-forwarded-for', '4.4.4.4').send({ phone: OWNER, channel: 'sms' }).expect(429);
});

test('verify: right code gives HttpOnly SameSite=Strict cookie; /me sees it; logout revokes', async () => {
  const r = await t.api.post('/api/auth/verify').send({ phone: '0501234567', code: CODE }).expect(200);
  assert.deepEqual(r.body, { owner: true });
  const sc = r.headers['set-cookie'][0];
  assert.match(sc, /^jr_s=[A-Za-z0-9_-]{43};/);
  assert.match(sc, /HttpOnly/); assert.match(sc, /SameSite=Strict/); assert.match(sc, /Path=\//); assert.match(sc, /Max-Age=2592000/);
  const cookie = sc.split(';')[0];
  // DB stores a hash, never the raw id
  const { rows } = await t.db.q('SELECT * FROM sessions');
  assert.equal(rows.length, 1);
  assert.ok(!cookie.includes(rows[0].id_hash) && rows[0].id_hash.length === 64);
  assert.equal((await t.api.get('/api/auth/me').set('Cookie', cookie)).body.owner, true);
  await t.api.post('/api/auth/logout').set('Cookie', cookie).expect(200);
  assert.equal((await t.api.get('/api/auth/me').set('Cookie', cookie)).body.owner, false);
});

test('Secure flag is set outside test env', async () => {
  process.env.NODE_ENV = 'production';
  try { const r = await t.api.post('/api/auth/verify').send({ phone: OWNER, code: CODE }); assert.match(r.headers['set-cookie'][0], /; Secure/); }
  finally { process.env.NODE_ENV = 'test'; }
});

test('verify: wrong code 401, non-owner never succeeds, 5th wrong locks 15 min (even for the right code)', async () => {
  const v = (phone, code) => t.api.post('/api/auth/verify').send({ phone, code });
  assert.equal((await v('0529999999', CODE)).status, 401); // non-owner with the "right" code
  for (let i = 0; i < 4; i++) assert.deepEqual((await v(OWNER, '000000')).body, { error: 'bad_code' });
  const fifth = await v(OWNER, '000000');
  assert.equal(fifth.status, 429); assert.equal(fifth.body.error, 'locked');
  const locked = await v(OWNER, CODE);
  assert.equal(locked.status, 429);
  assert.equal(locked.headers['set-cookie'], undefined);
  // a stranger's wrong guesses don't lock the owner out on his own device (other IP)
  const other = await t.api.post('/api/auth/verify').set('x-forwarded-for', '9.9.9.9').send({ phone: OWNER, code: CODE });
  assert.equal(other.status, 200);
  // lock lifts once the attempts are older than 15 min
  await t.db.q('UPDATE auth_attempts SET at=$1', [new Date(Date.now() - 16 * 60e3)]);
  await v(OWNER, CODE).expect(200);
});

test('verify validates input shape', async () => {
  await t.api.post('/api/auth/verify').send({ phone: OWNER }).expect(400);
  await t.api.post('/api/auth/verify').send({ phone: OWNER, code: { $ne: 1 } }).expect(400);
  assert.equal((await t.api.post('/api/auth/verify').send({ phone: OWNER, code: 'abc; DROP' })).status, 401);
});

test('lockout survives a restart (state lives in Postgres)', async () => {
  for (let i = 0; i < 5; i++) await t.api.post('/api/auth/verify').send({ phone: OWNER, code: '000000' });
  const { createApp } = require('../../server/index');
  const app2 = require('supertest')(createApp({ db: t.db, twilio: t.twilio, s3: t.s3 }));
  assert.equal((await app2.post('/api/auth/verify').send({ phone: OWNER, code: CODE })).status, 429);
});

test('owner routes: 401 without cookie / bad cookie, 403 without x-jr on writes', async () => {
  for (const [m, u] of [['get', '/api/owner/leads'], ['get', '/api/owner/jobs'], ['get', '/api/owner/items'], ['get', '/api/owner/gallery'], ['put', '/api/owner/params/sliding'], ['delete', '/api/owner/items/x'], ['post', '/api/owner/gallery']]) {
    assert.equal((await t.api[m](u)).status, 401, u);
    assert.equal((await t.api[m](u).set('Cookie', 'jr_s=' + 'a'.repeat(43)).set('x-jr', '1')).status, 401, u + ' forged');
  }
  const cookie = await login(t.api);
  await t.api.get('/api/owner/leads').set('Cookie', cookie).expect(200);
  for (const [m, u] of [['post', '/api/owner/jobs'], ['put', '/api/owner/params/sliding'], ['patch', '/api/owner/leads/1'], ['delete', '/api/owner/items/seal'], ['post', '/api/owner/gallery']]) {
    const r = await t.api[m](u).set('Cookie', cookie).send({});
    assert.equal(r.status, 403, u);
  }
  assert.equal((await t.api.delete('/api/owner/items/seal').set('Cookie', cookie).set('x-jr', '0')).status, 403);
  // expired session is rejected
  await t.db.q('UPDATE sessions SET expires_at=$1', [new Date(Date.now() - 1000)]);
  await t.api.get('/api/owner/leads').set('Cookie', cookie).expect(401);
});

test('verify: 30 wrong codes a day for one phone lock it from every IP', async () => {
  for (let i = 0; i < 30; i++) await t.api.post('/api/auth/verify').set('x-forwarded-for', `7.7.${i}.1`).send({ phone: OWNER, code: '000000' });
  const r = await t.api.post('/api/auth/verify').set('x-forwarded-for', '8.8.8.8').send({ phone: OWNER, code: CODE });
  assert.equal(r.status, 429); assert.equal(r.body.error, 'locked');
});

test('configured with an API key instead of the auth token', async () => {
  const saved = process.env.TWILIO_AUTH_TOKEN;
  delete process.env.TWILIO_AUTH_TOKEN;
  try {
    assert.equal((await t.api.get('/api/auth/me')).body.configured, false);
    process.env.TWILIO_API_KEY_SID = 'SKfake'; process.env.TWILIO_API_KEY_SECRET = 'fake';
    assert.equal((await t.api.get('/api/auth/me')).body.configured, true);
  } finally { process.env.TWILIO_AUTH_TOKEN = saved; delete process.env.TWILIO_API_KEY_SID; delete process.env.TWILIO_API_KEY_SECRET; }
});
