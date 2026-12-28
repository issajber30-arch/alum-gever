// Dumps engine results for a grid of inputs as JSON lines, for tests/verify_math.py
global.window = globalThis; const d = __dirname + '/../site/'; require(d + 'catalog.js'); require(d + 'engine.js');
const E = AGEngine, C = AG_CATALOG; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const out = [];
for (const s of C.systems) for (const n of s.panels) for (let k = 0; k < 700; k++) {
  const w = k < 600 ? 200 + Math.floor(rnd() * 6800) : [1, 50, 299, 6000, 9999, 12000, 100, 600, 1234, 2000][k % 10] + (k % 3);
  const h = k < 600 ? 200 + Math.floor(rnd() * 3800) : [1, 80, 2000, 5999, 400, 1800, 2500, 333, 4000, 150][k % 10];
  const params = {}; if (k % 2) for (const p of s.params) params[p.key] = p.min + Math.floor(rnd() * (p.max - p.min + 1));
  const qty = 1 + Math.floor(rnd() * 4), opt = { barLen: [6000, 6500, 5800, 3000][k % 4], kerf: [0, 3, 4, 5][k % 4], trim: [0, 10, 20, 50][(k >> 2) % 4] };
  const p = {}; for (const q of s.params) p[q.key] = q.key in params ? params[q.key] : q.value;
  const res = E.calc({ systemId: s.id, w, h, qty, panels: n, params });
  const plan = res.ok ? E.optimize(res.cuts, opt) : null;
  const pr = res.ok ? E.price(res, plan, { barPrice: 87.5, glassPerM2: 213, hardware: 40, labour: 300, marginPct: 15, vatPct: 18 }) : null;
  out.push(JSON.stringify({ sys: s.id, kind: s.kind, n, w, h, qty, p, opt, res, plan, pr }));
}
console.log(out.join('\n'));
