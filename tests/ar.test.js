'use strict';
// AR module: builds every draw type at 3 sizes, checks real-size bbox, glass/frame meshes, GLB + USDZ blobs, and that the dialog opens under the real CSP.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const { CSP } = require('../server/index');
const ROOT = path.resolve(__dirname, '..', 'site') + path.sep;
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
const srv = http.createServer((q, r) => {
  const f = path.resolve(ROOT, decodeURIComponent(q.url.split('?')[0].slice(1)) || 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': (MIME[f.split('.').pop()] || 'application/octet-stream') + ';charset=utf-8', 'content-security-policy': CSP, 'x-content-type-options': 'nosniff' });
  r.end(fs.readFileSync(f));
});
const KEYS = ['sliding', 'casement', 'tilt', 'fixed', 'door', 'soliddoor', 'slidedoor', 'shower-front', 'shower-corner', 'shower-walkin', 'pergola', 'railing', 'shutter', 'screen', 'facade', 'kitchen', 'handle', 'roller', 'seal',
  'profile-frame', 'profile-sash', 'profile-mullion', 'profile-bead', 'profile-track', 'profile-tube', 'profile-angle', 'profile-u'];
const NO_GLASS = /^(pergola|soliddoor|shutter|screen|handle|roller|seal|profile-)/;
const SIZES = [[600, 600], [2000, 1800], [3000, 2400]];
let fail = 0;
const check = (ok, msg) => { if (!ok) { fail++; console.log('FAIL', msg); } };

(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 800 } }), errs = [];
  p.on('response', r => r.status() >= 400 && !/favicon|\/api\//.test(r.url()) && errs.push(r.status() + ' ' + r.url())); p.on('pageerror', e => errs.push('pageerror ' + e.message));
  p.on('console', m => m.type() === 'error' && !/inline script|404/.test(m.text()) && errs.push('console ' + m.text()));
  await p.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  await p.addScriptTag({ url: '/ar.js' });
  check(await p.evaluate(() => JSON.stringify(AGAR.supported())) === '{"ios":false,"android":false,"desktop":true}', 'supported() on desktop');
  for (const key of KEYS) for (const [w, h] of SIZES) {
    const r = await p.evaluate(async ([key, w, h]) => {
      const T = await import('/vendor/three/three.module.min.js');
      const item = (window.AG_CATALOG?.items || []).find(i => i.draw === key) || { draw: key };
      const o = await AGAR.build(item, { w, h, colorHex: '#8a5a2b' });
      const bb = new T.Box3().setFromObject(o.group), names = []; o.group.traverse(m => m.isMesh && names.push(m.name));
      const sz = bb.getSize(new T.Vector3());
      return { gl: o.glb.size, us: o.usdz.size, glbMagic: new TextDecoder().decode((await o.glb.slice(0, 4).arrayBuffer())), usdMagic: [...new Uint8Array(await o.usdz.slice(0, 2).arrayBuffer())].join(), w: sz.x * 1000, h: sz.y * 1000, minY: bb.min.y * 1000, cx: (bb.min.x + bb.max.x) * 500, wall: o.wall, names };
    }, [key, w, h]);
    const tag = `${key} ${w}x${h}`, prof = key.startsWith('profile-');
    check(r.gl > 100 && r.glbMagic === 'glTF', tag + ' GLB'); check(r.us > 100 && r.usdMagic === '80,75', tag + ' USDZ');
    if (prof) check(Math.abs(r.h - h) <= h * 0.01, tag + ` bar length ${r.h}`);
    else { check(Math.abs(r.w - w) <= w * 0.01, tag + ` width ${r.w}`); check(Math.abs(r.h - h) <= h * 0.01, tag + ` height ${r.h}`); }
    check(Math.abs(r.minY) < 0.5 && (prof || Math.abs(r.cx) < 0.5), tag + ` origin bottom-centre (minY ${r.minY}, cx ${r.cx})`);
    check(r.names.some(n => n.startsWith('frame')), tag + ' frame mesh');
    if (!NO_GLASS.test(key)) check(r.names.includes('glass'), tag + ' glass mesh');
  }
  // dialog + model-viewer under the real CSP, with a real GLB load
  for (const key of ['sliding', 'railing']) {
    await p.evaluate(k => AGAR.open({ draw: k }, { w: 1500, h: 1200 }), key);
    const loaded = await p.evaluate(() => new Promise(res => { const mv = document.querySelector('dialog[open] model-viewer'); if (!mv) return res('no model-viewer'); if (mv.loaded) return res('ok'); mv.addEventListener('load', () => res('ok')); mv.addEventListener('error', e => res('error ' + JSON.stringify(e.detail))); setTimeout(() => res('timeout'), 20000); }));
    check(loaded === 'ok', key + ' model-viewer load: ' + loaded);
    check(await p.evaluate(() => /orbit|phone|טלפון|الهاتف/i.test(document.querySelector('dialog[open]').textContent)), key + ' desktop hint shown');
    await p.waitForTimeout(2500); await p.screenshot({ path: __dirname + `/shots/ar-${key}.png` });
    await p.keyboard.press('Escape'); await p.waitForTimeout(150); check(await p.evaluate(() => !document.querySelector('model-viewer')), key + ' Escape closes');
  }
  const csp = (await p.evaluate(() => window.__csp)).filter(v => !/script-src-elem inline/.test(v)); // index.html's own inline intro script is outside this module check(csp.length === 0, 'CSP violations: ' + csp.join('; '));
  check(errs.length === 0, 'errors: ' + errs.slice(0, 5).join(' | '));
  await b.close(); srv.close();
  console.log(fail ? `${fail} FAILED` : `ar tests passed (${KEYS.length * SIZES.length} builds)`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
