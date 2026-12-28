// Dumps calcSeries results for random series/openings as JSON lines, for tests/verify_series.py
global.window = globalThis; require(__dirname + '/../site/engine.js');
const E = AGEngine; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const KINDS = ['sliding', 'casement', 'fixed', 'door', 'tilt', 'shower'], PER = ['1', '2', '3', '4', 'n', '2n', 'n-1'], MODE = ['sub', 'subdiv', 'divsub'];
const ded = () => (rnd() < .15 ? pick([-1000, 1000, 0]) : ri(-300, 700) + (rnd() < .3 ? [0, .5, .25][ri(0, 2)] : 0));
const dim = () => ({ base: pick(['W', 'H']), mode: pick(MODE), ded: ded() });
const out = [];
for (let k = 0; k < 4000; k++) {
  const kind = pick(KINDS), panels = [...new Set(Array.from({ length: ri(1, 8) }, () => ri(1, 8)))].sort((a, b) => a - b);
  const series = { id: 's-' + k, name: 'S' + k, supplier: '', kind, tracks: kind === 'sliding' ? pick([2, 2.5, 3, 4, 5]) : null, panels, verified: rnd() < .5,
    parts: Array.from({ length: ri(1, 12) }, (_, i) => ({ name: 'p' + i, code: rnd() < .5 ? 'c' + ri(1, 5) : '', ...dim(), per: pick(PER), angle: pick(['45', '90']) })),
    glass: Array.from({ length: ri(0, 4) }, (_, i) => ({ name: 'g' + i, w: dim(), h: dim(), per: pick(PER) })),
    profiles: ['c1', 'c2', 'c3'].map(code => ({ code, name: 'P' + code, barLen: pick([3000, 5800, 6000, 7500]), img: null, public: rnd() < .5 })).slice(0, ri(0, 3)),
    hardware: Array.from({ length: ri(0, 4) }, (_, i) => ({ name: 'h' + i, qty: pick([1, 2, 4, 0.5, 2.3]), per: pick(['1', 'n']), unit: pick(['pcs', 'm']) })), notes: '' };
  const big = rnd() < .1;
  const inp = { w: big ? ri(15000, 20000) : ri(300, 7000), h: big ? ri(15000, 20000) : ri(300, 4000), panels: rnd() < .9 ? pick(panels) : ri(1, 9), qty: rnd() < .95 ? ri(1, 6) : pick([0, 1000, 1.5]) };
  const res = E.calcSeries(series, inp), opt = { barLen: pick([6000, 6500, 3000]), kerf: pick([0, 3, 5]), trim: pick([0, 10, 50]) };
  out.push(JSON.stringify({ series, inp, res, opt, plan: res.ok ? E.optimize(res.cuts, opt) : null }));
}
console.log(out.join('\n'));
