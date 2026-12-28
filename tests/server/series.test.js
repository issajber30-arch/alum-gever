'use strict';
const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { setup, login, as } = require('./helpers');

let t, o;
beforeEach(async () => { t = await setup(); o = as(t.api, await login(t.api)); });

const series = (x = {}) => ({ name: '7000', supplier: 'קליל', kind: 'sliding', tracks: 2, panels: [3, 2], verified: false,
  profiles: [{ code: '7001', name: 'משקוף', barLen: 6000, img: null, public: true }, { code: 'SECRET-1', name: 'פנימי', barLen: 5800, img: 'abcd1234ef', public: false }],
  parts: [{ name: 'משקוף עליון', code: '7001', base: 'W', mode: 'sub', ded: 10, per: '1', angle: '45' }],
  glass: [{ name: 'כנף', w: { base: 'W', mode: 'subdiv', ded: 120 }, h: { base: 'H', mode: 'sub', ded: 140 }, per: 'n' }],
  hardware: [{ name: 'גלגלים', qty: 2, per: 'n', unit: 'pcs' }], notes: '', ...x });

test('series: CRUD happy path, id server-made, panels sorted', async () => {
  const c = (await o.write('post', '/api/owner/series').send(series()).expect(201)).body;
  assert.match(c.id, /^s-[a-z0-9-]{1,40}$/); assert.deepEqual(c.panels, [2, 3]);
  assert.deepEqual((await o.get('/api/owner/series')).body.series.map(s => s.id), [c.id]);
  assert.deepEqual((await o.get('/api/owner/series/' + c.id).expect(200)).body, c);
  const u = (await o.write('put', '/api/owner/series/' + c.id).send(series({ name: '1700', verified: true })).expect(200)).body;
  assert.equal(u.name, '1700'); assert.equal((await o.get('/api/owner/series/' + c.id)).body.verified, true);
  await o.write('delete', '/api/owner/series/' + c.id).expect(200);
  await o.get('/api/owner/series/' + c.id).expect(404);
  await o.write('delete', '/api/owner/series/' + c.id).expect(404);
  await o.write('put', '/api/owner/series/s-nope').send(series()).expect(404);
  await o.get('/api/owner/series/..%2Fx').expect(404);
});

test('series: auth (401 no cookie, 403 no x-jr)', async () => {
  await t.api.get('/api/owner/series').expect(401);
  await t.api.post('/api/owner/series').set('x-jr', '1').send(series()).expect(401);
  await t.api.post('/api/owner/series').set('Cookie', (await t.api.post('/api/auth/verify').send({ phone: '+972501234567', code: '123456' })).headers['set-cookie'][0].split(';')[0]).send(series()).expect(403);
});

test('series: validation rejects', async () => {
  const bad = async x => { const r = await o.write('post', '/api/owner/series').send(x); assert.equal(r.status, 400, JSON.stringify(x).slice(0, 120)); };
  const p0 = series().parts[0];
  for (const x of [series({ kind: 'bogus' }), series({ panels: [0] }), series({ panels: [9] }), series({ panels: [] }), series({ panels: [2, 2] }), series({ panels: [1, 2, 3, 4, 5, 6, 7, 8, 1] }),
    series({ tracks: 7 }), series({ kind: 'fixed', tracks: 2 }), series({ name: '' }), series({ name: 'x'.repeat(41) }), series({ supplier: 'x'.repeat(61) }), series({ notes: 'x'.repeat(1001) }),
    series({ parts: Array(41).fill(p0) }), series({ parts: [] }), series({ parts: [{ ...p0, ded: 5000 }] }), series({ parts: [{ ...p0, ded: '10' }] }), series({ parts: [{ ...p0, ded: null }] }),
    series({ parts: [{ ...p0, mode: 'x' }] }), series({ parts: [{ ...p0, per: '5' }] }), series({ parts: [{ ...p0, angle: '30' }] }), series({ parts: [{ ...p0, base: 'w' }] }), series({ parts: [{ ...p0, name: 'x'.repeat(81) }] }),
    series({ glass: Array(11).fill(series().glass[0]) }), series({ hardware: Array(21).fill(series().hardware[0]) }), series({ hardware: [{ name: 'x', qty: 1, per: '2', unit: 'pcs' }] }),
    series({ profiles: Array(61).fill(series().profiles[0]) }), series({ profiles: [series().profiles[0], series().profiles[0]] }), series({ profiles: [{ code: '<b>', name: 'x' }] }),
    series({ profiles: [{ code: 'A', name: 'x', barLen: 999 }] }), series({ profiles: [{ code: 'A', name: 'x', barLen: 7501 }] }), series({ profiles: [{ code: 'A', name: 'x', img: '../etc' }] }),
    [], null, 'x']) await bad(x);
  const r = await o.write('post', '/api/owner/series').set('content-type', 'application/json').send('{"name":"x","parts":[{"ded":NaN}]}');
  assert.equal(r.status, 400);
  assert.equal((await o.get('/api/owner/series')).body.series.length, 0);
});

test('series: unknown keys dropped, injection stored literally, profile defaults', async () => {
  const inj = "'; DROP TABLE series;-- <b>x</b>";
  const c = (await o.write('post', '/api/owner/series').send(series({ name: inj, evil: 1, parts: [{ ...series().parts[0], extra: 1 }], profiles: [{ code: 'A.1', name: inj }] })).expect(201)).body;
  assert.equal(c.name, inj); assert.equal(c.evil, undefined); assert.equal(c.parts[0].extra, undefined);
  assert.deepEqual(c.profiles[0], { code: 'A.1', name: inj, barLen: 6000, img: null, public: false });
  assert.equal((await o.get('/api/owner/series/' + c.id)).body.name, inj);
});

test('series: not in /api/catalog; only public profiles, no deductions leak', async () => {
  await o.write('post', '/api/owner/series').send(series()).expect(201);
  const r = (await t.api.get('/api/catalog').expect(200)).body, txt = JSON.stringify(r);
  assert.deepEqual(r.profiles, [{ series: '7000', supplier: 'קליל', code: '7001', name: 'משקוף', img: null }]);
  for (const w of ['"ded"', '"parts"', '"glass"', '"hardware"', 'subdiv', '"angle"', '"barLen"', '"verified"']) assert.ok(!JSON.stringify(r.profiles).includes(w), w);
  for (const w of ['SECRET-1', 'פנימי', 'abcd1234ef', 'משקוף עליון']) assert.ok(!txt.includes(w), w);
  assert.ok(!('series' in r));
});

test('series: 256 KB body accepted on series, 32 KB limit stays elsewhere', async () => {
  const big = series({ notes: 'x'.repeat(1000), parts: [series().parts[0]] });
  await o.write('post', '/api/owner/series').send(big).expect(201);
  await o.write('post', '/api/owner/series').send({ ...big, pad: 'x'.repeat(300 * 1024) }).expect(413);
  await o.write('post', '/api/owner/jobs').send({ pad: 'x'.repeat(40 * 1024) }).expect(413);
});
