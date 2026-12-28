'use strict';
process.env.NODE_ENV = 'test';
const { newDb } = require('pg-mem');
const request = require('supertest');
const sharp = require('sharp');
const { createDb } = require('../../server/db');
const { createApp } = require('../../server/index');

const OWNER = '+972501234567';
const CODE = '123456';
const FAKE_ENV = { OWNER_PHONE: OWNER, TWILIO_ACCOUNT_SID: 'ACfake', TWILIO_AUTH_TOKEN: 'fake', TWILIO_VERIFY_SID: 'VAfake',
  SESSION_SECRET: 'x'.repeat(40), BUCKET: 'fake-bucket' };

// Twilio stub: records sends, approves only CODE
function fakeTwilio() {
  const sent = [];
  const svc = { verifications: { create: async a => { sent.push(a); return { status: 'pending' }; } },
    verificationChecks: { create: async a => ({ status: a.code === CODE ? 'approved' : 'pending' }) } };
  return { sent, verify: { v2: { services: () => svc } } };
}
// S3 stub: in-memory bucket
function fakeS3() {
  const store = new Map();
  return { store, send: async cmd => {
    const { Key, Body } = cmd.input;
    switch (cmd.constructor.name) {
      case 'PutObjectCommand': store.set(Key, Buffer.from(Body)); return {};
      case 'DeleteObjectCommand': store.delete(Key); return {};
      case 'GetObjectCommand': {
        if (!store.has(Key)) throw Object.assign(new Error('nf'), { name: 'NoSuchKey' });
        return { Body: require('stream').Readable.from([store.get(Key)]) };
      }
      default: throw new Error('unexpected ' + cmd.constructor.name);
    }
  } };
}

async function setup({ env = FAKE_ENV } = {}) {
  for (const k of Object.keys(FAKE_ENV)) delete process.env[k];
  Object.assign(process.env, env);
  const { Pool } = newDb().adapters.createPg();
  const db = createDb(new Pool());
  await db.migrate();
  const twilio = fakeTwilio(), s3 = fakeS3();
  const app = createApp({ db, twilio, s3 });
  return { app, db, twilio, s3, api: request(app) };
}

async function login(api) {
  const r = await api.post('/api/auth/verify').send({ phone: OWNER, code: CODE });
  return r.headers['set-cookie'][0].split(';')[0];
}
// request builders that carry the owner cookie and the CSRF header
const as = (api, cookie) => ({
  get: u => api.get(u).set('Cookie', cookie),
  write: (m, u) => api[m](u).set('Cookie', cookie).set('x-jr', '1'),
});

const lead = (o = {}) => ({ name: 'Dana', phone: '050-123 4567', note: 'hi', lang: 'he', lines: [{ item: 'win-slide', sys: 'sliding', color: 'ral9016', w: 1200, h: 1000, qty: 2, price: 1500.5 }], website: '', ...o });
const jpeg = (w = 200, h = 100, meta) => sharp({ create: { width: w, height: h, channels: 3, background: '#c33' } }).jpeg().withMetadata(meta).toBuffer();

module.exports = { setup, login, as, lead, jpeg, OWNER, CODE, FAKE_ENV };
