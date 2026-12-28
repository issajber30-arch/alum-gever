// node phone.js <outdir> [stills "sceneIdx:u,..."]   Site screen footage for the iPhone demo: 440x956 CSS px @3x, deterministic per-frame.
// Taps = soft white touch circle + ripple, then a REAL touchscreen tap; drags show a finger trail while main/#sheet/#reel scroll.
// Local site: python3 -m http.server 8160 -b 127.0.0.1 -d site
const { chromium } = require('playwright'), fs = require('fs');
const [, , out, stills] = process.argv;
const FPS = 30, BAR = 60 / 122 * 4, URL = 'http://127.0.0.1:8160/', DSF = +process.env.DSF || 3;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, clamp = x => Math.max(0, Math.min(1, x));
const lerp = (a, b, k) => a + (b - a) * k;

const PAGE = `(() => {
  window.__ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
  let t0; window.__seek = (t, intro) => { if (intro && window.__s0 === undefined) t0 = 0; window.__s0 = 1; for (const a of document.getAnimations()) {
      if (!(a.timeline instanceof DocumentTimeline)) continue;
      if (a.__t0 === undefined) a.__t0 = t0 === undefined ? t : t0;
      try { a.pause(); a.currentTime = Math.max(0, (t - a.__t0) * 1000); } catch (e) {} } };
  window.__done = () => { for (const a of document.getAnimations()) if (a.timeline instanceof DocumentTimeline) { a.__t0 = -1e6; try { a.finish() } catch (e) {} } };
  const s = document.createElement('style'); s.textContent = \`
    * { cursor: none !important; caret-color: transparent !important; -webkit-tap-highlight-color: transparent !important }
    .reel-track, .chips.reel-track { scroll-snap-type: none !important; scroll-behavior: auto !important }
    html, main, #sheet { scroll-behavior: auto !important } #toast { display: none !important }
    header { padding-top: 46px !important }            /* room for the phone status bar (drawn later, in HyperFrames) */
    #nav { bottom: 22px !important }                   /* room for the home indicator */
    #fg { position: fixed; inset: auto; margin: 0; padding: 0; border: 0; background: none; overflow: visible; width: 0; height: 0; pointer-events: none }
    #fg i { position: fixed; left: 0; top: 0; width: 60px; height: 60px; margin: -30px 0 0 -30px; border-radius: 50%; pointer-events: none; opacity: 0 }
    #fg .f { background: radial-gradient(circle, rgba(255,255,255,.62), rgba(255,255,255,.34) 70%); border: 1.5px solid rgba(255,255,255,.85); box-shadow: 0 0 22px rgba(255,255,255,.28), 0 2px 10px rgba(0,0,0,.35) }
    #fg .r { border: 3px solid rgba(255,255,255,.75) }
    #fg .t { width: 26px; height: 26px; margin: -13px 0 0 -13px; background: rgba(255,255,255,.4) }
  \`;
  document.head.appendChild(s);
  const fg = document.createElement('div'); fg.id = 'fg'; fg.setAttribute('popover', 'manual');
  for (const c of ['r', 't', 't', 't', 't', 't', 't', 'f']) { const i = document.createElement('i'); i.className = c; fg.appendChild(i); }
  document.body.appendChild(fg);
  window.__fg = S => {
    try { fg.hidePopover(); } catch (e) {} fg.showPopover();                 // re-show: stays above any open <dialog>
    const [r, ...rest] = fg.children, f = rest.pop(), tr = rest;
    const put = (n, x, y, sc, o) => { n.style.opacity = o; n.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + sc + ')' };
    put(f, S.x || 0, S.y || 0, S.sc || 1, S.a || 0);
    put(r, S.x || 0, S.y || 0, S.rs || 1, S.ro || 0);
    tr.forEach((n, i) => { const p = (S.trail || [])[i]; p ? put(n, p[0], p[1], 1 - i * .1, p[2]) : put(n, 0, 0, 1, 0) });
  };
})()`;

const rectOf = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, sel);
const sheetItemY = p => p.evaluate(() => { const m = document.querySelector('main'), b = [...document.querySelectorAll('button.item')].find(b => /הזזה/.test(b.textContent)) || document.querySelector('button.item');
  b.setAttribute('data-win', 1); return m.scrollTop + b.getBoundingClientRect().top - 330 });
const scrollMain = (p, y) => p.evaluate(y => { document.querySelector('main').scrollTop = y }, y);
const reelTo = (p, f) => p.evaluate(f => { const r = document.querySelector('#reel'); if (!r) return; r.scrollLeft = -(r.scrollWidth - r.clientWidth) * f }, f);
const typeInto = (p, id, txt, u) => p.evaluate(([id, txt, u]) => { const e = document.getElementById(id); if (!e) return; const v = txt.slice(0, Math.round(txt.length * Math.max(0, Math.min(1, u)))); if (e.value !== v) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })) } }, [id, txt, u]);
const vids = p => p.evaluate(async () => { for (const v of document.querySelectorAll('video')) { v.muted = true; v.pause(); if (!v.duration) continue; const to = 0.4; if (Math.abs(v.currentTime - to) < .001) continue; await new Promise(r => { v.onseeked = r; v.currentTime = to; setTimeout(r, 500) }) } });

// ---- scenes: ev = taps {t, sel, noclick} and drags {t0, t1, from, to, apply(p, e)}; frame = state function
let Y1;                                                                // catalogue scroll that brings the sliding window card into view
const SC = [
  { key: 'hero', bars: 2, hash: '', intro: true, ev: [
      { t: 1.0, sel: '[data-a=prof][data-v=profile-sash]' }, { t: 1.8, sel: '[data-a=fin][data-v=bronze]' }, { t: 3.35, sel: 'main a.btn.main[href="#catalog"]' }] },
  { key: 'catalog', bars: 3, hash: 'catalog', ev: [
      { t0: .5, t1: 2.3, from: [330, 540], to: [90, 540], apply: (p, e) => reelTo(p, .62 * e) },
      { t0: 3.0, t1: 5.0, from: [220, 760], to: [220, 380], apply: (p, e) => scrollMain(p, Y1 * e) }] },
  { key: 'sheet', bars: 3, hash: 'catalog', pre: p => scrollMain(p, Y1), ev: [
      { t: .5, sel: 'button.item[data-win]' }, { t: 1.55, sel: '#sheet [data-a=color][data-v=ral9016]' }, { t: 2.3, sel: '#sheet [data-a=color][data-v=ral9006]' },
      { t0: 3.0, t1: 4.3, from: [220, 720], to: [220, 420], apply: (p, e) => p.evaluate(e => { const s = document.querySelector('#sheet'); s.scrollTop = (s.scrollHeight - s.clientHeight) * e }, e) }] },
  { key: 'colors', bars: 2, hash: 'colors', pre: async p => { await p.evaluate(() => { let n = 0; for (const e of document.querySelectorAll('.sw')) { const r = e.getBoundingClientRect(); if (r.top > 170 && r.bottom < 760 && n < 3) { e.setAttribute('data-pk', n++) } } }) }, ev: [
      { t: .8, sel: '.sw[data-pk="0"]' }, { t: 1.65, sel: '.sw[data-pk="2"]' }, { t: 2.5, sel: '.sw[data-pk="1"]' }] },
  { key: 'measure', bars: 3, hash: 'measure', pre: p => p.evaluate(() => { for (const id of ['mw', 'mh']) { const e = document.getElementById(id); e.value = ''; e.dispatchEvent(new Event('input', { bubbles: true })) } }), ev: [
      { t: .5, sel: '#mw' }, { t: 2.1, sel: '#mh' }],
    async frame(p, u, t) { await typeInto(p, 'mw', '200', (t - .85) / .75); await typeInto(p, 'mh', '180', (t - 2.45) / .75) } },
  { key: 'choice', bars: 2, hash: 'choice', pre: async p => { await choicePrep(p) }, ev: [
      { t: .4, sel: '#who-name' }, { t: 1.9, sel: '#who-phone' }, { t: 3.3, sel: '#wa', noclick: true }],
    async frame(p, u, t) { await typeInto(p, 'who-name', 'דוד לוי', (t - .75) / .9); await typeInto(p, 'who-phone', '0501234567', (t - 2.25) / .9);
      const k = clamp((t - 2.9) / .5), pulse = t > 2.9 ? .5 + .5 * Math.sin((t - 2.9) * 9) : 0;
      await p.evaluate(([k, pu]) => { const w = document.getElementById('wa'); if (!w) return; w.style.transition = 'none'; w.style.transform = 'scale(' + (1 + .035 * k) + ')'; w.style.boxShadow = '0 0 0 ' + (3 * k) + 'px #fff, 0 0 ' + (34 * k * (.6 + .4 * pu)) + 'px rgba(232,93,4,' + k * .9 + ')' }, [k, pulse]) } },
  { key: 'end', bars: 2, end: true },
];
const CUM = [0]; SC.forEach(s => CUM.push(CUM[CUM.length - 1] + s.bars));
SC.forEach((s, i) => { s.n = Math.round(CUM[i + 1] * BAR * FPS) - Math.round(CUM[i] * BAR * FPS); s.secs = s.n / FPS });

async function choicePrep(p) { // add one item to "הבחירה שלי" through the real UI, then open the page
  await p.evaluate(() => { location.hash = 'catalog' }); await p.waitForTimeout(500);
  await p.evaluate(() => { const b = [...document.querySelectorAll('button.item')].find(b => /הזזה/.test(b.textContent)) || document.querySelector('button.item'); b.click() }); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('#sheet [data-a=pick]').click()); await p.waitForTimeout(300);
  await p.evaluate(() => { document.getElementById('sheet').close(); location.hash = 'choice' }); await p.waitForTimeout(900);
  await p.evaluate(() => { __done(); const m = document.querySelector('main'); m.scrollTop = 0; const w = document.getElementById('wa'); const r = w.getBoundingClientRect(); m.scrollTop = Math.max(0, r.bottom - 780) });
}

const endCard = (p, t) => p.evaluate(t => {
  let e = document.getElementById('end');
  if (!e) {
    const mk = (cls, tag = 'div', txt = '') => { const n = document.createElement(tag); n.className = cls; n.textContent = txt; return n };
    e = mk(''); e.id = 'end';
    const lg = mk('lg'); for (const c of document.querySelector('#mark').childNodes) lg.appendChild(c.cloneNode(true));
    e.append(mk('g'), lg, mk('', 'h2', 'אלום גבר'), mk('s', 'p', 'כל סוגי עבודות האלומיניום'), mk('tel', 'div', '052-232-3241'), mk('wa', 'div', 'שלחו הודעה בוואטסאפ'));
    const st = document.createElement('style');
    st.textContent = `#end{position:fixed;inset:0;z-index:99990;background:#0E1012;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;direction:rtl;text-align:center;font-family:"IBM Plex Sans Hebrew","Geist",sans-serif;color:#F4F5F6;overflow:hidden}
    #end .g{position:absolute;inset:0;background:radial-gradient(70% 40% at 50% 42%,rgba(232,93,4,.24),transparent 70%),repeating-linear-gradient(90deg,rgba(255,255,255,.03) 0 1px,transparent 1px 22px),repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 22px)}
    #end>*{position:relative}#end .lg svg{width:190px;height:auto;display:block;filter:drop-shadow(0 0 26px rgba(232,93,4,.4))}
    #end h2{margin:6px 0 0;font:600 52px/1.05 "IBM Plex Sans Hebrew",sans-serif}#end .s{margin:0;font:500 20px/1.3 "IBM Plex Sans Hebrew",sans-serif;color:#c9cdd1}
    #end .tel{margin-top:16px;direction:ltr;font:500 36px/1 "Geist Mono","Geist",monospace;color:#E85D04;letter-spacing:.04em}
    #end .wa{margin-top:10px;padding:13px 24px;border-radius:12px;background:#E85D04;color:#0E1012;font:600 21px/1.2 "IBM Plex Sans Hebrew",sans-serif}`;
    document.head.appendChild(st); document.body.appendChild(e);
  }
  const k = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), ez = x => 1 - Math.pow(1 - x, 3);
  const set = (sel, a, b, dy = 24) => { const n = e.querySelector(sel), v = ez(k(a, b)); n.style.opacity = v; n.style.transform = `translateY(${(1 - v) * dy}px)` };
  set('.lg', 0, .5); set('h2', .15, .65); set('.s', .3, .8); set('.tel', .5, 1.0); set('.wa', .7, 1.2);
}, t);

// finger state for time t (taps fire the real touch once)
async function touch(p, ev, t) {
  const S = { a: 0, sc: 1, ro: 0, rs: 1, trail: [] };
  for (const e of ev) {
    if (e.sel) {
      if (t < e.t - .4 || t > e.t + .6) continue;
      if (!e.pos || t < e.t) e.pos = (await rectOf(p, e.sel)) || e.pos; if (!e.pos) continue;
      const [x, y] = e.pos; S.x = x; S.y = y;
      if (t < e.t) { const k = ease(clamp((t - (e.t - .4)) / .3)); S.a = k; S.sc = lerp(1.35, 1, k) * (t > e.t - .1 ? lerp(1, .82, (t - e.t + .1) / .1) : 1) }
      else { if (!e.fired) { e.fired = 1; if (!e.noclick) await p.touchscreen.tap(x, y) }
        const k = clamp((t - e.t) / .5); S.a = 1 - clamp((t - e.t) / .28); S.sc = lerp(.82, 1, clamp((t - e.t) / .2)); S.rs = lerp(.5, 2.6, 1 - Math.pow(1 - k, 3)); S.ro = (1 - k) * .9 }
    } else {
      const k = (tt) => ease(clamp((tt - e.t0) / (e.t1 - e.t0))), pos = tt => [lerp(e.from[0], e.to[0], k(tt)), lerp(e.from[1], e.to[1], k(tt))];
      if (t < e.t0 - .25 || t > e.t1 + .3) continue;
      const a = clamp((t - (e.t0 - .25)) / .2) * (1 - clamp((t - e.t1) / .25)); [S.x, S.y] = pos(clamp(t, e.t0, e.t1)); S.a = a; S.sc = .92;
      for (let i = 1; i <= 6; i++) { const q = pos(clamp(t - i * .045, e.t0, e.t1)); S.trail.push([q[0], q[1], a * .5 * (1 - i / 7)]) }
      await e.apply(p, k(t));
    }
  }
  await p.evaluate(S => __fg(S), S);
}

async function runScene(b, si, frames, only) {
  const sc = SC[si], ev = (sc.ev || []).map(e => ({ ...e }));
  const c = await b.newContext({ viewport: { width: 440, height: 956 }, deviceScaleFactor: DSF, isMobile: true, hasTouch: true, reducedMotion: 'no-preference', locale: 'he-IL',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  if (!sc.intro) await c.addInitScript(() => { try { sessionStorage.jrIntro = 1 } catch (e) {} });
  const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.route(/\/api\//, r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await p.goto(URL + (sc.hash ? '#' + sc.hash : ''), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready); await p.evaluate(PAGE);
  if (!sc.intro) {
    await p.evaluate(() => document.querySelector('[data-a=lang][data-v=he]')?.click());
    await p.waitForTimeout(1200); await p.evaluate(() => __done());
    Y1 = await (async () => { await p.evaluate(() => { location.hash = 'catalog' }); await p.waitForTimeout(500); return sheetItemY(p) })();
    await p.evaluate(h => { location.hash = h; document.querySelector('main').scrollTop = 0 }, sc.hash); await p.waitForTimeout(700); await p.evaluate(() => __done());
    if (sc.pre) await sc.pre(p);
  } else await p.waitForTimeout(300);
  for (const f of frames) {
    const t = f / FPS, u = f / sc.n;
    if (sc.end) await endCard(p, t);
    else { if (sc.frame) await sc.frame(p, u, t); await touch(p, ev, t); if (sc.frame) await sc.frame(p, u, t) }
    await p.evaluate(([t, i]) => __seek(t, i), [t + (sc.intro ? .3 : 0), !!sc.intro]);
    if (only !== undefined && f !== only) continue;
    await vids(p);
    await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await p.screenshot({ path: `${out}/${String(si).padStart(2, '0')}_${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 95 });
  }
  await c.close();
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), jobs = [];
  if (stills) for (const s of stills.split(',')) { const [si, u] = s.split(':').map(Number); const f = Math.min(SC[si].n - 1, Math.round(u * SC[si].n)); jobs.push([si, Array.from({ length: f + 1 }, (_, i) => i), f]) }
  else SC.forEach((s, si) => jobs.push([si, Array.from({ length: s.n }, (_, i) => i)]));
  jobs.sort((a, z) => z[1].length - a[1].length);
  let i = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (i < jobs.length) { const j = jobs[i++]; await runScene(b, j[0], j[1], j[2]); console.log('scene', j[0], 'done') } }));
  await b.close(); console.log('frames', SC.map(s => s.key + ':' + s.n).join(' '), 'total', SC.reduce((a, s) => a + s.n, 0));
})();
