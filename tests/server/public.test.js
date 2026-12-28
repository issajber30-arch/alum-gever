'use strict';
const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { setup, lead } = require('./helpers');

let t;
beforeEach(async () => { t = await setup(); });

test('health, security headers, static index', async () => {
  const h = await t.api.get('/health').expect(200);
  assert.deepEqual(h.body, { ok: true });
  assert.match(h.headers['content-security-policy'], /default-src 'self'/);
  assert.match(h.headers['content-security-policy'], /frame-ancestors 'none'/);
  assert.equal(h.headers['x-powered-by'], undefined);
  const idx = await t.api.get('/').expect(200);
  assert.match(idx.text, /<html/i);
  await t.api.get('/CONTRACT.md').expect(404);
});

test('catalog: seeded, published only, params default + override', async () => {
  const c = (await t.api.get('/api/catalog').expect(200)).body;
  assert.equal(c.items.length, 27);
  assert.equal(c.items[0].id, 'win-slide');
  assert.equal(c.items[0].price, null);
  assert.equal(c.params.sliding.gap, 5);
  await t.db.q("UPDATE items SET published=false WHERE id='seal'");
  await t.db.q("INSERT INTO systems_params VALUES ('sliding','gap',7)");
  const c2 = (await t.api.get('/api/catalog')).body;
  assert.equal(c2.items.length, 26);
  assert.equal(c2.params.sliding.gap, 7);
  assert.match((await t.api.get('/api/catalog')).headers['cache-control'], /max-age=60/);
});

test('gallery lists published only', async () => {
  await t.db.q("INSERT INTO gallery (key,w,h,caption,sort,published) VALUES ('aaaaaaaa',10,10,'[\"a\",\"b\",\"c\"]',1,true),('bbbbbbbb',10,10,'[\"\",\"\",\"\"]',2,false)");
  const g = (await t.api.get('/api/gallery').expect(200)).body.photos;
  assert.equal(g.length, 1);
  assert.deepEqual(Object.keys(g[0]).sort(), ['caption', 'h', 'id', 'key', 'sort', 'w']);
});

test('lead: happy path stores it', async () => {
  const r = await t.api.post('/api/leads').send(lead()).expect(201);
  assert.ok(r.body.id > 0);
  const row = (await t.db.q('SELECT * FROM leads')).rows[0];
  assert.equal(row.status, 'new');
  assert.equal(row.lines[0].price, 1500.5);
});

test('lead: validation failures', async () => {
  const bads = [lead({ name: '' }), lead({ name: 'x'.repeat(81) }), lead({ phone: '123' }), lead({ phone: 'abc-defg-hij' }), lead({ phone: '1'.repeat(21) }),
    lead({ lang: 'fr' }), lead({ note: 'x'.repeat(1001) }), lead({ lines: [] }), lead({ lines: Array(51).fill({ qty: 1 }) }),
    lead({ lines: [{ qty: 0 }] }), lead({ lines: [{ qty: 1000 }] }), lead({ lines: [{ qty: 1.5 }] }), lead({ lines: [{ qty: 1, w: -1 }] }), lead({ lines: ['x'] }), { name: 'a' }];
  let n = 0;
  for (const b of bads) assert.equal((await t.api.post('/api/leads').set('x-forwarded-for', '10.0.0.' + n++).send(b)).body.error, 'invalid', JSON.stringify(b).slice(0, 80));
  assert.equal((await t.db.q('SELECT count(*) AS n FROM leads')).rows[0].n, 0);
  // wrong content type -> still a clean 400
  await t.api.post('/api/leads').set('x-forwarded-for', '10.0.1.1').set('content-type', 'text/plain').send('hi').expect(400);
});

test('lead: boundary values pass', async () => {
  await t.api.post('/api/leads').send(lead({ name: 'x'.repeat(80), phone: '1234567', note: '', lines: [{ qty: 999 }] })).expect(201);
  await t.api.post('/api/leads').send(lead({ phone: '+'.padEnd(20, '1'), note: 'n'.repeat(1000), lines: Array(50).fill({ qty: 1 }) })).expect(201);
});

test('lead: honeypot returns 201 and stores nothing', async () => {
  await t.api.post('/api/leads').send(lead({ website: 'http://spam' })).expect(201);
  assert.equal((await t.db.q('SELECT count(*) AS n FROM leads')).rows[0].n, 0);
});

test('lead: body over 32 KB -> 413, bad JSON -> 400', async () => {
  assert.equal((await t.api.post('/api/leads').send(lead({ note: 'x'.repeat(40000) }))).status, 413);
  const r = await t.api.post('/api/leads').set('content-type', 'application/json').send('{bad');
  assert.equal(r.status, 400);
  assert.equal(r.body.error, 'invalid_json');
});

test('lead: rate limit 5 per hour per IP', async () => {
  for (let i = 0; i < 5; i++) await t.api.post('/api/leads').send(lead()).expect(201);
  const r = await t.api.post('/api/leads').send(lead()).expect(429);
  assert.equal(r.body.error, 'rate_limited');
  // another IP (via trusted proxy header) is unaffected
  await t.api.post('/api/leads').set('x-forwarded-for', '9.9.9.9').send(lead()).expect(201);
});

test('SQL injection strings are stored literally', async () => {
  const evil = "x'); DROP TABLE leads;--";
  await t.api.post('/api/leads').send(lead({ name: evil, note: "' OR 1=1 --" })).expect(201);
  const row = (await t.db.q('SELECT * FROM leads')).rows[0];
  assert.equal(row.name, evil);
  assert.equal(row.note, "' OR 1=1 --");
  assert.equal((await t.api.get('/api/catalog').expect(200)).body.items.length, 27);
});

test('unknown api route -> json 404; errors never leak stacks', async () => {
  const r = await t.api.get('/api/nope').expect(404);
  assert.deepEqual(r.body, { error: 'not_found' });
  const orig = console.error; console.error = () => {};
  await t.db.q('DROP TABLE items');
  const e = await t.api.get('/api/catalog').expect(500);
  console.error = orig;
  assert.deepEqual(e.body, { error: 'server_error' });
});

test('AR vendor modules are served as JS and CSP allows blob: model fetches', async () => {
  for (const f of ['ar.js', 'vendor/three/three.module.min.js', 'vendor/three/exporters/USDZExporter.js', 'vendor/model-viewer/model-viewer.min.js']) {
    const r = await t.api.get('/' + f).expect(200);
    assert.match(r.headers['content-type'], /javascript/);
  }
  const csp = (await t.api.get('/health')).headers['content-security-policy'];
  assert.match(csp, /connect-src 'self' blob:/);
  assert.doesNotMatch(csp, /unsafe-eval|wasm-unsafe-eval|cdn/);
});

test('/login serves the site page', async () => {
  const r = await t.api.get('/login').expect(200);
  assert.match(r.headers['content-type'], /html/);
});

test('OWNER_LOGIN=off hides the owner side: /login, codes and owner API', async () => {
  process.env.OWNER_LOGIN = 'off';
  try {
    const r = await t.api.get('/login').expect(302); assert.equal(r.headers.location, '/');
    assert.deepEqual((await t.api.get('/api/auth/me')).body, { owner: false, configured: false, enabled: false });
    await t.api.post('/api/auth/start').send({ phone: '0501234567', channel: 'sms' }).expect(404);
    await t.api.post('/api/auth/verify').send({ phone: '0501234567', code: '123456' }).expect(404);
    await t.api.get('/api/owner/leads').expect(404);
    assert.equal(t.twilio.sent.length, 0);
    await t.api.get('/api/catalog').expect(200);
  } finally { delete process.env.OWNER_LOGIN; }
  await t.api.get('/login').expect(200);
});
