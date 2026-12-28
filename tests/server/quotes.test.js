'use strict';
const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { setup, login, as } = require('./helpers');

let t, o;
beforeEach(async () => { t = await setup(); t.app.locals.now = () => Date.parse('2027-03-01T10:00:00Z'); o = as(t.api, await login(t.api)); });

const line = (x = {}) => ({ loc: 'סלון\nקרקע', itemNo: '1', seriesId: null, seriesName: '7100', kind: 'sliding', panels: 4, tracks: 2, fixedBottom: 0, w: 4300, h: 2300, box: 300, net: true, meeting: true,
  glass: 'טריפלקס', shutter: 'תריס', motor: true, boxType: 'OPEN ART', desc: 'x', qty: 1, price: 1500, ...x });
const quote = (x = {}) => ({ lang: 'he', client: { name: 'דנה', phone: '050', address: 'תל אביב' }, title: 'כתב כמויות', subtitle: 'הצעת מחיר', color: 'RAL 7016', notes: 'n', terms: ['א', 'ב'], showPrices: true, vatPct: 18, lines: [line()], ...x });
const post = b => o.write('post', '/api/owner/quotes').send(b);

test('quotes: CRUD happy path + status', async () => {
  const c = (await post(quote()).expect(201)).body;
  assert.equal(c.number, '2027-0001'); assert.equal(c.status, 'draft'); assert.equal(c.lines[0].loc, 'סלון\nקרקע');
  assert.deepEqual((await o.get('/api/owner/quotes/' + c.id).expect(200)).body.lines, c.lines);
  const l = (await o.get('/api/owner/quotes')).body.quotes; assert.equal(l.length, 1); assert.equal(l[0].client, 'דנה');
  const u = (await o.write('put', '/api/owner/quotes/' + c.id).send(quote({ color: 'כחול' })).expect(200)).body;
  assert.equal(u.color, 'כחול'); assert.equal(u.number, c.number); assert.equal(u.status, 'draft');
  await o.write('patch', '/api/owner/quotes/' + c.id + '/status').send({ status: 'sent' }).expect(200);
  assert.equal((await o.get('/api/owner/quotes/' + c.id)).body.status, 'sent');
  await o.write('patch', '/api/owner/quotes/' + c.id + '/status').send({ status: 'won' }).expect(400);
  await o.write('delete', '/api/owner/quotes/' + c.id).expect(200);
  await o.get('/api/owner/quotes/' + c.id).expect(404);
  await o.write('patch', '/api/owner/quotes/999/status').send({ status: 'sent' }).expect(404);
});

test('quotes: auth', async () => {
  await t.api.get('/api/owner/quotes').expect(401);
  await t.api.post('/api/owner/quotes').send(quote()).expect(401);
  await t.api.post('/api/owner/quotes').set('Cookie', (await t.api.post('/api/auth/verify').send({ phone: '+972501234567', code: '123456' })).headers['set-cookie'][0].split(';')[0]).send(quote()).expect(403);
});

test('quotes: numbering sequential, never reused, resets per Jerusalem year', async () => {
  assert.equal((await post(quote()).expect(201)).body.number, '2027-0001');
  const b = (await post(quote()).expect(201)).body; assert.equal(b.number, '2027-0002');
  await o.write('delete', '/api/owner/quotes/' + b.id).expect(200);
  assert.equal((await post(quote())).body.number, '2027-0003');
  t.app.locals.now = () => Date.parse('2027-12-31T22:30:00Z'); // 00:30 on 1 Jan 2028 in Jerusalem
  assert.equal((await post(quote())).body.number, '2028-0001');
  t.app.locals.now = () => Date.parse('2027-12-31T21:30:00Z'); // still 31 Dec
  assert.equal((await post(quote())).body.number, '2027-0004');
});

test('quotes: concurrent creates get unique numbers', async () => {
  const rs = await Promise.all(Array.from({ length: 12 }, () => post(quote())));
  rs.forEach(r => assert.equal(r.status, 201));
  const nums = rs.map(r => r.body.number);
  assert.equal(new Set(nums).size, 12);
  assert.deepEqual([...nums].sort(), Array.from({ length: 12 }, (_, i) => '2027-' + String(i + 1).padStart(4, '0')));
});

test('quotes: validation rejects', async () => {
  const L = line(), many = n => Array(n).fill(L);
  for (const x of [quote({ lang: 'fr' }), quote({ lines: [] }), quote({ lines: many(61) }), quote({ vatPct: 51 }), quote({ vatPct: -1 }), quote({ vatPct: NaN }), quote({ notes: 'x'.repeat(1001) }),
    quote({ title: 'x'.repeat(81) }), quote({ color: 'x'.repeat(81) }), quote({ terms: Array(21).fill('a') }), quote({ terms: ['x'.repeat(301)] }), quote({ client: { name: 'x'.repeat(121) } }), quote({ client: { phone: 'x'.repeat(31) } }),
    quote({ client: { address: 'x'.repeat(201) } }), quote({ showPrices: 'yes' }), quote({ lines: [line({ kind: 'roof' })] }), quote({ lines: [line({ panels: 0 })] }), quote({ lines: [line({ panels: 9 })] }),
    quote({ lines: [line({ w: 0 })] }), quote({ lines: [line({ w: null })] }), quote({ lines: [line({ h: 20001 })] }), quote({ lines: [line({ qty: 0 })] }), quote({ lines: [line({ qty: 1.5 })] }), quote({ lines: [line({ price: -1 })] }),
    quote({ lines: [line({ price: 1e8 })] }), quote({ lines: [line({ desc: 'x'.repeat(601) })] }), quote({ lines: [line({ loc: 'x'.repeat(121) })] }), quote({ lines: [line({ itemNo: 'x'.repeat(11) })] }),
    quote({ lines: [line({ seriesId: '../x' })] }), quote({ lines: [line({ tracks: 9 })] }), quote({ lines: [line({ box: 6000 })] }), quote({ lines: [line({ fixedBottom: -1 })] }), quote({ lines: [line({ price: 'abc' })] }), null, []]) {
    const r = await post(x); assert.equal(r.status, 400, JSON.stringify(x).slice(0, 150));
  }
  assert.equal((await o.get('/api/owner/quotes')).body.quotes.length, 0);
  assert.equal((await post(quote({ lines: [line({ kind: 'special', w: null, h: null })] }))).status, 201);
  assert.equal((await post(quote({ lines: [line({ kind: 'shutter', fixedBottom: 500 })] }))).status, 201);
  assert.equal((await post(quote({ lines: many(60) }))).status, 201);
});

test('quotes: unknown keys dropped, injection stored literally, big body ok', async () => {
  const inj = "'); DELETE FROM quotes;-- <img src=x onerror=alert(1)>";
  const c = (await post(quote({ evil: 1, client: { name: inj, role: 'admin' }, lines: [line({ desc: inj, hack: 1 })], number: '1999-0001', status: 'approved' })).expect(201)).body;
  assert.equal(c.evil, undefined); assert.equal(c.client.role, undefined); assert.equal(c.lines[0].hack, undefined);
  assert.equal(c.client.name, inj); assert.equal(c.lines[0].desc, inj); assert.equal(c.number, '2027-0001'); assert.equal(c.status, 'draft');
  const big = quote({ lines: Array(60).fill(line({ desc: 'ד'.repeat(600) })) });
  await post(big).expect(201);
});

test('quotes list carries the total incl. VAT, or null when prices are hidden', async () => {
  await post(quote({ lines: [line({ qty: 2, price: 1000.5 })] })).expect(201);
  await post(quote({ showPrices: false })).expect(201);
  const totals = (await o.get('/api/owner/quotes')).body.quotes.map(x => x.total);
  assert.equal(totals.filter(x => x === null).length, 1);
  assert.ok(totals.includes(2361.18)); // 2 × 1000.5 × 1.18
});
