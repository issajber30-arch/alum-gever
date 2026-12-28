'use strict';
const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const { setup, login, as, lead, jpeg } = require('./helpers');

let t, o;
beforeEach(async () => { t = await setup(); o = as(t.api, await login(t.api)); });

const item = (o = {}) => ({ id: 'my-item-1', cat: 'windows', code: 'W1', name: ['א', 'ب', 'a'], desc: ['', '', ''], dims: null, barLen: 6000, price: 199.999, img: null, draw: 'sliding', verified: true, published: true, sort: 5, ...o });
const job = (o = {}) => ({ title: 'Kitchen window', client: 'Dana', inputs: { sys: 'sliding', w: 1200, h: 1000, panels: 2, qty: 1, params: { gap: 5 }, bar: 6000, color: 'ral9016' }, plan: { cuts: [] }, quote: { total: 1 }, notes: 'n', ...o });

test('leads: list newest first, filter, patch status', async () => {
  await t.api.post('/api/leads').send(lead({ name: 'A' }));
  await t.api.post('/api/leads').send(lead({ name: 'B' }));
  const l = (await o.get('/api/owner/leads').expect(200)).body.leads;
  assert.deepEqual(l.map(x => x.name), ['B', 'A']);
  assert.ok(l[0].created_at && l[0].status === 'new');
  await o.write('patch', '/api/owner/leads/' + l[0].id).send({ status: 'won' }).expect(200, { ok: true });
  assert.equal((await o.get('/api/owner/leads?status=won')).body.leads.length, 1);
  assert.equal((await o.get('/api/owner/leads?status=new')).body.leads[0].name, 'A');
  await o.get('/api/owner/leads?status=bogus').expect(400);
  await o.write('patch', '/api/owner/leads/' + l[0].id).send({ status: 'bogus' }).expect(400);
  await o.write('patch', '/api/owner/leads/9999').send({ status: 'won' }).expect(404);
  await o.write('patch', '/api/owner/leads/abc').send({ status: 'won' }).expect(404);
});

test('jobs: full CRUD', async () => {
  const id = (await o.write('post', '/api/owner/jobs').send(job()).expect(201)).body.id;
  assert.deepEqual((await o.get('/api/owner/jobs')).body.jobs.map(j => [j.id, j.title, j.client]), [[id, 'Kitchen window', 'Dana']]);
  const got = (await o.get('/api/owner/jobs/' + id).expect(200)).body;
  assert.equal(got.inputs.w, 1200); assert.equal(got.notes, 'n'); assert.deepEqual(got.plan, { cuts: [] });
  await o.write('put', '/api/owner/jobs/' + id).send(job({ title: 'New' })).expect(200, { ok: true });
  assert.equal((await o.get('/api/owner/jobs/' + id)).body.title, 'New');
  await o.write('delete', '/api/owner/jobs/' + id).expect(200, { ok: true });
  await o.get('/api/owner/jobs/' + id).expect(404);
  await o.write('delete', '/api/owner/jobs/' + id).expect(404);
});

test('jobs: validation', async () => {
  for (const b of [job({ title: '' }), job({ title: 'x'.repeat(121) }), job({ client: 'x'.repeat(121) }), job({ notes: 'x'.repeat(4001) }), job({ plan: 'no' }), job({ inputs: null }),
    job({ inputs: { ...job().inputs, w: 'wide' } }), job({ inputs: { ...job().inputs, params: { gap: 'x' } } }), job({ inputs: { ...job().inputs, color: {} } })]) {
    await o.write('post', '/api/owner/jobs').send(b).expect(400);
  }
});

test('items: list all, create, update, delete; catalog reflects publish flag; price rounded', async () => {
  assert.equal((await o.get('/api/owner/items')).body.items.length, 27);
  await o.write('post', '/api/owner/items').send(item()).expect(201, { id: 'my-item-1' });
  await o.write('post', '/api/owner/items').send(item()).expect(409);
  const mine = (await o.get('/api/owner/items')).body.items.find(i => i.id === 'my-item-1');
  assert.equal(mine.price, 200); assert.equal(mine.published, true);
  assert.equal((await t.api.get('/api/catalog')).body.items.length, 28);
  await o.write('put', '/api/owner/items/my-item-1').send(item({ published: false, price: null })).expect(200, { id: 'my-item-1' });
  assert.equal((await t.api.get('/api/catalog')).body.items.length, 27);
  await o.write('delete', '/api/owner/items/my-item-1').expect(200, { ok: true });
  await o.write('delete', '/api/owner/items/my-item-1').expect(404);
  await o.write('put', '/api/owner/items/nope').send(item()).expect(404);
  const gen = await o.write('post', '/api/owner/items').send({ ...item(), id: undefined }).expect(201);
  assert.match(gen.body.id, /^item-[0-9a-f]{12}$/);
});

test('items: validation + SQL injection stored literally', async () => {
  for (const b of [item({ cat: '' }), item({ name: ['a'] }), item({ name: ['', '', ''] }), item({ price: -1 }), item({ price: 'x' }), item({ img: '../x' }), item({ id: 'bad id!' }), item({ verified: 'yes' }), item({ barLen: 1e9 })]) {
    await o.write('post', '/api/owner/items').send(b).expect(400);
  }
  const evil = "'); DROP TABLE items;--";
  await o.write('post', '/api/owner/items').send(item({ id: 'evil-1', name: [evil, evil, evil], code: evil })).expect(201);
  const got = (await o.get('/api/owner/items')).body.items;
  assert.equal(got.length, 28);
  assert.equal(got.find(i => i.id === 'evil-1').code, evil);
});

test('params: valid write shows in catalog; unknown key / out of range / unknown system rejected', async () => {
  await o.write('put', '/api/owner/params/sliding').send({ gap: 7.5, frame: 60 }).expect(200, { ok: true });
  await o.write('put', '/api/owner/params/sliding').send({ gap: 8 }).expect(200);
  const p = (await t.api.get('/api/catalog')).body.params.sliding;
  assert.equal(p.gap, 8); assert.equal(p.frame, 60); assert.equal(p.sash, 55);
  await o.write('put', '/api/owner/params/sliding').send({ gap: 31 }).expect(400); // max 30
  await o.write('put', '/api/owner/params/sliding').send({ gap: -1 }).expect(400);
  await o.write('put', '/api/owner/params/sliding').send({ gap: 30, frame: 9 }).expect(400); // atomic: nothing saved
  assert.equal((await t.api.get('/api/catalog')).body.params.sliding.gap, 8);
  await o.write('put', '/api/owner/params/sliding').send({ gap: 30 }).expect(200); // boundary
  await o.write('put', '/api/owner/params/sliding').send({ gap: '5' }).expect(400);
  await o.write('put', '/api/owner/params/sliding').send({ gap: null }).expect(400);
  await o.write('put', '/api/owner/params/sliding').send({ bogus: 1 }).expect(400);
  await o.write('put', '/api/owner/params/sliding').send({ __proto__x: 1, "'; DROP": 1 }).expect(400);
  await o.write('put', '/api/owner/params/sliding').send({}).expect(400);
  await o.write('put', '/api/owner/params/nosuch').send({ gap: 1 }).expect(404);
  await o.write('put', '/api/owner/params/shower').send({ wall: 25, gap: 3 }).expect(200);
});

test('gallery: upload resizes to 3 webp sizes, strips EXIF, rotates; list/patch/delete', async () => {
  const buf = await jpeg(200, 100, { orientation: 6, exif: { IFD0: { Copyright: 'SECRET-OWNER' } } });
  assert.ok((await sharp(buf).metadata()).exif, 'fixture has EXIF');
  const r = await o.write('post', '/api/owner/gallery').field('caption', JSON.stringify(['ש', 'ع', 'cap'])).attach('photo', buf, 'a.jpg').expect(201);
  assert.deepEqual([r.body.w, r.body.h], [100, 200]); // rotated by EXIF
  assert.deepEqual(r.body.caption, ['ש', 'ع', 'cap']);
  assert.match(r.body.key, /^[a-z0-9]{24}$/);
  for (const w of [640, 1280, 2560]) {
    const out = t.s3.store.get(`${r.body.key}-w${w}`);
    const m = await sharp(out).metadata();
    assert.equal(m.format, 'webp'); assert.equal(m.exif, undefined); assert.equal(m.icc, undefined);
    assert.ok(!out.includes('SECRET-OWNER'));
    assert.deepEqual([m.width, m.height], [100, 200]); // never upscaled
  }
  const pub = (await t.api.get('/api/gallery')).body.photos;
  assert.equal(pub.length, 1);
  const media = await t.api.get(`/media/${r.body.key}-w640`).expect(200);
  assert.equal(media.headers['content-type'], 'image/webp');
  assert.equal(media.headers['cache-control'], 'public, max-age=31536000, immutable');
  await t.api.get(`/media/${r.body.key}`).expect(200); // bare key = 1280
  await o.write('patch', '/api/owner/gallery/' + r.body.id).send({ published: false, sort: 9, caption: ['', '', 'x'] }).expect(200, { ok: true });
  assert.equal((await t.api.get('/api/gallery')).body.photos.length, 0);
  const all = (await o.get('/api/owner/gallery')).body.photos;
  assert.deepEqual([all[0].published, all[0].sort, all[0].caption[2]], [false, 9, 'x']);
  await o.write('patch', '/api/owner/gallery/' + r.body.id).send({}).expect(400);
  await o.write('patch', '/api/owner/gallery/' + r.body.id).send({ sort: 'a' }).expect(400);
  await o.write('delete', '/api/owner/gallery/' + r.body.id).expect(200);
  assert.equal(t.s3.store.size, 0);
  await o.write('delete', '/api/owner/gallery/' + r.body.id).expect(404);
});

test('upload: big image is downscaled to 2560 max', async () => {
  const r = await o.write('post', '/api/owner/gallery').attach('photo', await jpeg(3000, 1500), 'big.jpg').expect(201);
  assert.deepEqual([r.body.w, r.body.h], [2560, 1280]);
});

test('upload rejects non-images, empty, missing, oversize, bad caption', async () => {
  const post = () => o.write('post', '/api/owner/gallery');
  assert.equal((await post().attach('photo', Buffer.from('<?php echo 1; ?>'), 'x.jpg')).status, 415);
  assert.equal((await post().attach('photo', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'), 'x.svg')).body.error, 'bad_image');
  assert.equal((await post().attach('photo', Buffer.alloc(0), 'e.jpg')).status, 415);
  assert.equal((await post().field('caption', '{}')).body.error, 'no_photo');
  const big = await post().attach('photo', Buffer.alloc(15 * 1024 * 1024 + 1, 1), 'big.jpg');
  assert.equal(big.status, 413); assert.equal(big.body.error, 'too_large');
  assert.equal((await post().field('caption', 'not json').attach('photo', await jpeg(), 'a.jpg')).status, 400);
  assert.equal((await post().field('caption', '["a"]').attach('photo', await jpeg(), 'a.jpg')).status, 400);
  assert.equal(t.s3.store.size, 0);
  assert.equal((await o.get('/api/owner/gallery')).body.photos.length, 0);
});

test('upload-item-photo returns a usable key', async () => {
  const r = await o.write('post', '/api/owner/upload-item-photo').attach('photo', await jpeg(), 'a.jpg').expect(201);
  assert.match(r.body.key, /^[a-z0-9]{24}$/);
  await t.api.get('/media/' + r.body.key + '-w1280').expect(200);
  await o.write('post', '/api/owner/items').send(item({ img: r.body.key })).expect(201);
});

test('media: bad keys and traversal -> 404, never reach the bucket', async () => {
  let calls = 0; const send = t.s3.send; t.s3.send = async c => { calls++; return send(c); };
  for (const k of ['../etc/passwd', '%2e%2e', '%2e%2e%2f%2e%2e%2fetc', '..%2f..%2fx', 'short', 'UPPERCASE-KEY1', 'abcdefgh.webp', 'a'.repeat(70), 'abcdefgh%00', '%2e%2e%5c', 'abcdefgh/../x']) {
    assert.equal((await t.api.get('/media/' + k)).status, 404, k);
  }
  await t.api.get('/media/' + 'abcdefgh1234-w640').expect(404); // valid shape, no such object
  await t.api.get('/media/abcdefgh-w999').expect(404); // shaped like a plain key, no such object
  assert.equal(calls, 2);
});

test('jobs keep blade width and end trim; bad bar settings rejected', async () => {
  const inp = b => ({ sys: 's-7000', w: 2000, h: 1800, panels: 2, qty: 1, params: {}, bar: b, color: 'ral9016' });
  const id = (await o.write('post', '/api/owner/jobs').send(job({ inputs: inp({ barLen: 6500, kerf: 3.5, trim: 15 }) })).expect(201)).body.id;
  assert.deepEqual((await o.get('/api/owner/jobs/' + id)).body.inputs.bar, { barLen: 6500, kerf: 3.5, trim: 15 });
  await o.write('post', '/api/owner/jobs').send(job({ inputs: inp({ barLen: 6500, kerf: 99, trim: 15 }) })).expect(400);
  await o.write('post', '/api/owner/jobs').send(job({ inputs: inp(['x']) })).expect(400);
});
