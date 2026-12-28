'use strict';
// Thin pg wrapper. Pass a pool (pg-mem in tests) or let it build one from DATABASE_URL.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function loadCatalog() {
  const window = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'site', 'catalog.js'), 'utf8'), { window });
  return JSON.parse(JSON.stringify(window.AG_CATALOG)); // plain objects of this realm
}

function createDb(pool) {
  if (!pool) {
    const pg = require('pg');
    pg.types.setTypeParser(1700, parseFloat); // numeric -> number
    pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
  }
  const q = (text, params) => pool.query(text, params);

  async function migrate() {
    const sql = fs.readFileSync(path.join(__dirname, 'migrations.sql'), 'utf8');
    for (const stmt of sql.split(';').map(s => s.trim()).filter(Boolean)) await q(stmt);
    const { rows } = await q('SELECT count(*) AS n FROM items');
    if (Number(rows[0].n) > 0) return;
    const items = loadCatalog().items;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      await q(
        `INSERT INTO items (id, cat, code, name, descr, dims, bar_len, price, img, draw, system, verified, published, sort)
         VALUES ($1,$2,$3,$4,$5,$6,$7,NULL,$8,$9,$10,$11,true,$12) ON CONFLICT (id) DO NOTHING`,
        [it.id, it.cat, it.code, JSON.stringify(it.name), JSON.stringify(it.desc), it.dims, it.barLen, it.img, it.draw, it.system, !!it.verified, i]
      );
    }
  }
  return { q, migrate, end: () => pool.end() };
}

module.exports = { createDb, loadCatalog };
