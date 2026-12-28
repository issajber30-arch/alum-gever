// node frames.js <tour|story> <outdir> [stills "sceneIdx:u,..."]  Deterministic frame renderer (Playwright, local site on :8140)
// Each scene = fresh context. Time-based animations are paused+seeked per frame; scroll-driven ones follow main.scrollTop (main is the scroller).
const { chromium } = require('playwright'), fs = require('fs');
const [, , mode, out, stills] = process.argv;
const FPS = 30, BAR = 60 / 122 * 4, URL = 'http://127.0.0.1:8140/';
const TALL = mode === 'story';
const VP = TALL ? { width: 540, height: 960 } : { width: 1920, height: 1080 }, DSF = 2;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, clamp = x => Math.max(0, Math.min(1, x));
const HE = { hero: 'כל סוגי עבודות האלומיניום', reel: 'העבודות של מוחמד', catalog: 'קטלוג מלא, בשלוש שפות', sheet: 'כל דגם, בכל צבע',
  colors: '215 גווני RAL', cut: 'רשימת חיתוך מדויקת למילימטר', choice: 'בחרו ושלחו בוואטסאפ' };
const css = TALL ? { BOT: 200, GAP: 14, FS: 28, PY: 14, PX: 22 } : { BOT: 54, GAP: 18, FS: 40, PY: 18, PX: 34 };

const PAGE = `(() => {
  window.__ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
  let t0; window.__seek = (t, intro) => { if (intro && window.__s0 === undefined) t0 = 0; window.__s0 = 1; for (const a of document.getAnimations()) {
      if (!(a.timeline instanceof DocumentTimeline)) continue;
      if (a.__t0 === undefined) a.__t0 = t0 === undefined ? t : t0;
      try { a.pause(); a.currentTime = Math.max(0, (t - a.__t0) * 1000); } catch (e) {} } };
  window.__done = () => { for (const a of document.getAnimations()) if (a.timeline instanceof DocumentTimeline) { a.__t0 = -1e6; try { a.finish() } catch (e) {} } };
  window.__scroll = y => { document.querySelector('main').scrollTop = y };
  window.__cap = (txt, o) => {
    let c = document.getElementById('cap');
    if (!c) { c = document.createElement('div'); c.id = 'cap'; document.body.appendChild(c); }
    if (c.dataset.t !== String(txt)) { c.dataset.t = txt; c.innerHTML = '<i></i><span></span>'; c.lastChild.textContent = txt; }
    c.style.opacity = txt ? o : 0; c.style.transform = 'translate(-50%,' + (1 - o) * 14 + 'px)';
  };
  const s = document.createElement('style'); s.textContent = \`
    * { cursor: none !important; caret-color: transparent !important }
    .reel-track, .chips.reel-track { scroll-snap-type: none !important; scroll-behavior: auto !important }
    html, main { scroll-behavior: auto !important } #toast { display: none !important }
    #cap { position: fixed; z-index: 99999; left: 50%; ${TALL ? 'top: 140px' : 'bottom: ' + css.BOT + 'px'}; display: flex; align-items: center; gap: ${css.GAP}px; direction: rtl; white-space: nowrap;
      font: 600 ${css.FS}px/1.2 "IBM Plex Sans Hebrew", "Geist", system-ui, sans-serif; color: #F4F5F6; background: rgba(14,16,18,.88); border: 1px solid rgba(244,245,246,.14);
      padding: ${css.PY}px ${css.PX}px; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,.55); backdrop-filter: blur(8px); opacity: 0 }
    #cap i { width: 5px; align-self: stretch; background: #E85D04; border-radius: 3px; box-shadow: 0 0 14px #E85D04 }
  \`;
  document.head.appendChild(s);
})()`;

const clickSel = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); return !!e }, sel);
const reelTo = (p, f) => p.evaluate(f => { const r = document.querySelector('#reel'); if (!r) return; r.scrollLeft = -(r.scrollWidth - r.clientWidth) * f }, f);
const sheetOpen = p => p.evaluate(() => { const b = [...document.querySelectorAll('button.item')].find(b => /הזזה/.test(b.textContent)) || document.querySelector('button.item'); b.click() });
const scrollMax = (p, f) => p.evaluate(f => { const m = document.querySelector('main'); __scroll(f * (m.scrollHeight - m.clientHeight)) }, f);
const once = (p, k, cond, fn) => cond && !p['__' + k] ? (p['__' + k] = 1, fn()) : null;
const vids = p => p.evaluate(async t => { for (const v of document.querySelectorAll('video')) { v.muted = true; v.pause(); if (!v.duration) continue; const to = t % v.duration; if (Math.abs(v.currentTime - to) < .001) continue; await new Promise(r => { v.onseeked = r; v.currentTime = to; setTimeout(r, 500) }) } }, 0);

const endCard = (p, t) => p.evaluate(([t, tall]) => {
  let e = document.getElementById('end');
  if (!e) {
    e = document.createElement('div'); e.id = 'end';
    e.innerHTML = '<div class="g"></div><div class="lg">' + document.querySelector('#mark').innerHTML + '</div><h2>אלום גבר</h2><p class="s">כל סוגי עבודות האלומיניום</p><div class="tel">052-232-3241</div><div class="wa"></div><div class="u">jr-aluminium.up.railway.app</div>';
    const st = document.createElement('style');
    st.textContent = `#end{position:fixed;inset:0;z-index:99990;background:#0E1012;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${tall ? 14 : 20}px;direction:rtl;text-align:center;font-family:"IBM Plex Sans Hebrew","Geist",sans-serif;color:#F4F5F6;overflow:hidden}
    #end .g{position:absolute;inset:0;background:radial-gradient(60% 50% at 50% 42%,rgba(232,93,4,.22),transparent 70%),repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0 1px,transparent 1px ${tall ? 27 : 48}px),repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px ${tall ? 27 : 48}px)}
    #end>*{position:relative}#end .lg svg{width:${tall ? 200 : 300}px;height:auto;display:block;filter:drop-shadow(0 0 30px rgba(232,93,4,.35))}
    #end h2{margin:${tall ? 6 : 10}px 0 0;font:600 ${tall ? 56 : 92}px/1.05 "IBM Plex Sans Hebrew",sans-serif}
    #end .s{margin:0;font:500 ${tall ? 24 : 38}px/1.3 "IBM Plex Sans Hebrew",sans-serif;color:#c9cdd1}
    #end .tel{margin-top:${tall ? 16 : 24}px;direction:ltr;font:500 ${tall ? 46 : 78}px/1 "Geist Mono","Geist",monospace;color:#E85D04;letter-spacing:.04em}
    #end .wa{display:${tall ? 'block' : 'none'};margin-top:10px;padding:14px 26px;border-radius:12px;background:#E85D04;color:#0E1012;font:600 26px/1.2 "IBM Plex Sans Hebrew",sans-serif}
    #end .u{margin-top:${tall ? 8 : 14}px;direction:ltr;font:400 ${tall ? 18 : 30}px "Geist Mono","Geist",monospace;color:#8b9096}`;
    document.head.appendChild(st);
    if (tall) e.querySelector('.wa').textContent = 'שלחו הודעה בוואטסאפ';
    document.body.appendChild(e);
  }
  const k = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), ez = x => 1 - Math.pow(1 - x, 3);
  const set = (sel, a, b, dy = 24) => { const n = e.querySelector(sel), v = ez(k(a, b)); n.style.opacity = v; n.style.transform = `translateY(${(1 - v) * dy}px)` };
  set('.lg', 0, .5); set('h2', .15, .65); set('.s', .3, .8); set('.tel', .5, 1.0); set('.wa', .7, 1.2); set('.u', .8, 1.3, 14);
  const c = document.getElementById('cap'); if (c) c.style.opacity = 0;
}, [t, TALL]);

const H = BAR / 2;
const TOUR = [
  { key: 'hero', secs: 4 * BAR, hash: '', intro: true, cap: HE.hero, async frame(p, u, t) {
      await p.evaluate(([u, t]) => { __scroll(__ease(Math.max(0, (u - .12) / .88)) * innerHeight * .5); }, [u, t]);
      await once(p, 'p1', t > 2.0, () => clickSel(p, '[data-a=prof][data-v=profile-sash]'));
      await once(p, 'p2', t > 3.9, async () => { await clickSel(p, '[data-a=prof][data-v=profile-track]'); await clickSel(p, '[data-a=fin][data-v=bronze]') });
    } },
  { key: 'catalog', secs: 3 * BAR, hash: 'catalog', cap: HE.reel, async frame(p, u) { await reelTo(p, ease(clamp(u / .72))); await p.evaluate(v => __scroll(v * 640), ease(clamp((u - .72) / .28))) } },
  { key: 'sheet', secs: 2 * BAR, hash: 'catalog', cap: HE.sheet, pre: p => p.evaluate(() => __scroll(640)), async frame(p, u) {
      await once(p, 'o', u >= .12, () => sheetOpen(p));
      await once(p, 'c1', u >= .55, () => clickSel(p, '#sheet [data-a=color][data-v=ral9016]'));
      await once(p, 'c2', u >= .8, () => clickSel(p, '#sheet [data-a=color][data-v=ral8017]'));
    } },
  { key: 'colors', secs: 2 * BAR, hash: 'colors', cap: HE.colors, async frame(p, u) {
      for (const [k, v] of [[.25, 'ral3005'], [.5, 'ral5010'], [.75, 'ral6005']]) await once(p, v, u >= k, () => clickSel(p, `.sw[data-v=${v}]`)) } },
  { key: 'cut', secs: 3 * BAR, hash: 'cut', cap: HE.cut, async frame(p, u) { await scrollMax(p, .8 * ease(clamp((u - .18) / .72))) } },
  { key: 'choice', secs: 1 * BAR, hash: 'choice', cap: HE.choice, pre: async p => { await choicePrep(p) }, async frame(p, u) { // customer types a name + phone (deterministic, per-frame)
      await p.evaluate(u => { const f = (id, txt, a, b) => { const e = document.getElementById(id); if (!e) return; const v = txt.slice(0, Math.round(txt.length * Math.max(0, Math.min(1, (u - a) / (b - a))))); if (e.value !== v) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })) } }; __scroll(0); f('who-name', 'דוד לוי', .08, .45); f('who-phone', '0501234567', .4, .85) }, u) } },
  { key: 'end', secs: 2 * BAR, end: true },
];
const STORY = [
  { key: 'hero', secs: 3 * H, hash: '', cap: null, async frame(p, u) { await p.evaluate(v => __scroll(v * 90), ease(u)) } },
  { key: 'reel', secs: 4 * H, hash: 'catalog', cap: HE.reel, async frame(p, u) { await reelTo(p, ease(u)) } },
  { key: 'sheet', secs: 4 * H, hash: 'catalog', cap: HE.sheet, pre: p => p.evaluate(() => __scroll(470)), async frame(p, u) {
      if (!p.__o) await p.evaluate(v => __scroll(470 + v * 260), ease(clamp(u / .45)));
      await once(p, 'o', u >= .5, () => sheetOpen(p));
      await once(p, 'c1', u >= .8, () => clickSel(p, '#sheet [data-a=color][data-v=ral9016]'));
    } },
  { key: 'cut', secs: 3 * H, hash: 'cut', cap: HE.cut, async frame(p, u) { await scrollMax(p, .5 * ease(u)) } },
  { key: 'end', secs: 4 * H, end: true },
];
async function choicePrep(p) { // add one item to "הבחירה שלי" through the real UI, then open it
  await p.evaluate(() => { location.hash = 'catalog' }); await p.waitForTimeout(500);
  await sheetOpen(p); await p.waitForTimeout(300); await clickSel(p, '#sheet [data-a=pick]'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.getElementById('sheet').close(); location.hash = 'choice' }); await p.waitForTimeout(900); await p.evaluate(() => { __done(); __scroll(0) });
}
const SCENES = TALL ? STORY : TOUR; SCENES.forEach(s => s.n = Math.round(s.secs * FPS));

async function runScene(b, si, frames) {
  const sc = SCENES[si];
  const c = await b.newContext({ viewport: VP, deviceScaleFactor: DSF, reducedMotion: 'no-preference', locale: 'he-IL' });
  if (!sc.intro) await c.addInitScript(() => { try { sessionStorage.jrIntro = 1 } catch (e) {} });
  const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.route(/\/api\//, r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await p.goto(URL + (sc.hash ? '#' + sc.hash : ''), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(PAGE);
  if (TALL) await p.addStyleTag({ content: 'header{height:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important;border:0!important}.fab{display:none!important}main{padding-top:125px!important;padding-bottom:170px!important}dialog#sheet{margin-bottom:170px!important;max-height:640px!important}' });
  if (!sc.intro) {
    await p.evaluate(() => document.querySelector('[data-a=lang][data-v=he]')?.click());
    await p.waitForTimeout(1200); await p.evaluate(() => __done());
    if (sc.pre) await sc.pre(p);
  } else await p.waitForTimeout(300);
  for (const f of frames) {
    const t = f / FPS, u = f / sc.n;
    if (sc.end) await endCard(p, t);
    else { await sc.frame(p, u, t); await p.evaluate(([txt, o]) => __cap(txt, o), [sc.cap || '', clamp(Math.min(u * sc.secs / .35, (1 - u) * sc.secs / .25))]); }
    await p.evaluate(([t, i]) => __seek(t, i), [t + (sc.intro ? .3 : 0), !!sc.intro]);
    await vids(p);
    await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await p.screenshot({ path: `${out}/${String(si).padStart(2, '0')}_${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  await c.close();
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), jobs = [];
  if (stills) for (const s of stills.split(',')) { const [si, u] = s.split(':').map(Number); jobs.push([si, [Math.min(SCENES[si].n - 1, Math.round(u * SCENES[si].n))]]) }
  else SCENES.forEach((s, si) => jobs.push([si, Array.from({ length: s.n }, (_, i) => i)]));
  jobs.sort((a, z) => z[1].length - a[1].length);
  let i = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (i < jobs.length) { const j = jobs[i++]; await runScene(b, j[0], j[1]); console.log('scene', j[0], 'done') } }));
  await b.close(); console.log('frames', SCENES.map(s => s.key + ':' + s.n).join(' '));
})();
