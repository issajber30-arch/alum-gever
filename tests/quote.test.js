'use strict';
// Quote module: elevation() SVGs, AGQuote.html/pdf/share under the real CSP; saves tests/shots/quote-p1.png and quote.pdf.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const { CSP } = require('../server/index');
const ROOT = path.resolve(__dirname, '..', 'site') + path.sep, SHOTS = path.join(__dirname, 'shots');
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', jpg: 'image/jpeg', svg: 'image/svg+xml' };
const PROF = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 76"><path d="M0 0H84V56H0ZM8 8V48H76V8Z" fill-rule="evenodd" fill="#999"/></svg>';
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const hdr = t => ({ 'content-type': t + ';charset=utf-8', 'content-security-policy': CSP, 'x-content-type-options': 'nosniff' });
  if (u === '/_t.html') { r.writeHead(200, hdr('text/html')); return r.end('<!doctype html><meta charset="utf-8"><body><script src="/draw.js"></script><script src="/quote.js"></script></body>'); }
  if (u.startsWith('/media/')) { r.writeHead(200, hdr('image/svg+xml')); return r.end(PROF); }
  const f = path.resolve(ROOT, u.slice(1));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, hdr(MIME[f.split('.').pop()] || 'application/octet-stream')); r.end(fs.readFileSync(f));
});
let fail = 0;
const check = (ok, msg) => { console.log(ok ? 'ok  ' : 'FAIL', msg); if (!ok) fail++; };

const L = (o) => ({ loc: 'סלון', seriesName: '7100', kind: 'sliding', panels: 2, tracks: 2, w: 2000, h: 2200, box: 0, qty: 1, price: 1000, desc: 'דלת הזזה\nזכוכית טריפלקס שקוף 4+4', ...o });
const QUOTE = {
  number: '2027-0012', lang: 'he', title: 'כתב כמויות לעבודות אלומיניום', subtitle: 'בקשה להצעת מחיר', color: 'צבע איירון - גוון לבחירה',
  notes: 'כל המידות בסנטימטרים. תוספת 30 בגובה היא עבור ארגז התריס.', showPrices: true, vatPct: 18,
  client: { name: 'דני כהן', phone: '052-111-2233', address: 'הרצליה' },
  terms: ['המחירים כוללים מדידה, ייצור, הובלה והרכבה', 'תוקף ההצעה 14 יום'],
  lines: [
    L({ loc: 'סלון\nקומה א׳', panels: 4, tracks: 2, w: 4300, h: 2300, box: 300, net: true, meeting: true, qty: 1, price: 18500, desc: 'דלת הזזה 4 כנפיים נושק+רשת 7100\nזכוכית טריפלקס שקוף 4+4\nתריס גלילה - תריס אור F.IRON 61\nעם מנוע\nכולל ארגז סמוי OPEN ART' }),
    L({ loc: 'כניסה', seriesName: '4100', kind: 'door', panels: 1, w: 900, h: 2400, box: 300, price: 6200, desc: 'דלת כנף אחת; פתיחה פנימה + מונובלוק' }),
    L({ loc: 'חדר שינה', seriesName: '4100', kind: 'tilt', panels: 1, w: 900, h: 1400, fixedBottom: 500, price: 2400, desc: '<script>window.__pwn=1</script> דריי קיפ <img src=x onerror=window.__pwn=2>' }),
    L({ loc: 'מטבח', kind: 'casement', panels: 2, w: 1200, h: 1000, price: 2800 }),
    L({ loc: 'מדרגות', kind: 'fixed', panels: 1, w: 800, h: 2000, price: 1500 }),
    L({ loc: 'חדרים\nרטובים\nקרקע', seriesName: 'מקלחון', kind: 'shower', panels: 2, w: 1000, h: 2000, price: 3200 }),
    L({ loc: 'מרפסת', seriesName: 'תריס הזזה', kind: 'shutter', panels: 3, w: 3000, h: 2400, price: 5200 }),
    L({ loc: 'פס עליון', kind: 'fixed', panels: 2, w: 6000, h: 1000, price: 1100 }),
    L({ loc: 'כללי', seriesName: 'כללי', kind: 'special', w: null, h: null, price: 4000, desc: 'מערכת בית חכם' })
  ]
};
const SERIES = [{ id: 's-7100', name: '7100', profiles: [{ code: '7101', name: 'משקוף', img: 'prof1', public: true }, { code: '7102', name: 'כנף', img: 'prof2', public: true }, { code: '7103', name: 'מסילה', img: null, public: true }, { code: '9999', name: 'פרטי', img: null, public: false }] }];
QUOTE.lines.forEach(l => { if (l.seriesName === '7100') l.seriesId = 's-7100'; });

(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch();
  const ctxB = await b.newContext({ viewport: { width: 1000, height: 1200 }, acceptDownloads: true });
  const p = await ctxB.newPage(), errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message));
  p.on('console', m => m.type() === 'error' && errs.push('console ' + m.text()));
  p.on('response', r => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
  await p.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/_t.html`);

  // 1. elevation per kind
  const cases = [
    [{ kind: 'sliding', panels: 4, tracks: 2, w: 4300, h: 2300, box: 300, net: true, meeting: true }, ['430', '230 + 30', 'מסילות']],
    [{ kind: 'sliding', panels: 2, tracks: 3, w: 1800, h: 2100 }, ['180', '210']],
    [{ kind: 'casement', panels: 2, w: 1200, h: 1000 }, ['120', '100']],
    [{ kind: 'tilt', panels: 1, w: 900, h: 1400, fixedBottom: 500 }, ['90', '140']],
    [{ kind: 'fixed', panels: 1, w: 800, h: 2000 }, ['קבוע', '80', '200']],
    [{ kind: 'door', panels: 2, w: 1800, h: 2400, box: 300 }, ['180', '240 + 30']],
    [{ kind: 'shower', panels: 2, w: 1000, h: 2000 }, ['100', '200']],
    [{ kind: 'shutter', panels: 3, w: 3000, h: 2400 }, ['300', '240']],
    [{ kind: 'door', panels: 1, w: 900, h: 2400, box: 300 }, ['90', '240 + 30']],
    [{ kind: 'sliding', panels: 2, w: 6000, h: 1000 }, ['600', '100']],
    [{ kind: 'fixed', panels: 1, w: 6000, h: 1000, box: 0 }, ['600']],
    [{ kind: 'sliding', panels: 3, w: 4300, h: 2300, box: 300, net: '<x>' }, ['430']],
    [{ kind: 'fixed', w: 0, h: -5, panels: 99 }, []],
    [{ kind: '<script>', w: 'abc', h: NaN }, []]
  ];
  for (const [spec, labels] of cases) {
    const svg = await p.evaluate(s => elevation(s, { unit: 'cm', lang: 'he' }), spec);
    const doc = await p.evaluate(s => { const d = new DOMParser().parseFromString(s, 'image/svg+xml'); return { err: !!d.querySelector('parsererror'), root: d.documentElement.nodeName, vb: d.documentElement.getAttribute('viewBox'), scripts: d.querySelectorAll('script,foreignObject,image,use').length, ext: /href=|http(?!:\/\/www\.w3\.org)/.test(s), texts: [...d.querySelectorAll('text')].map(t => t.textContent) }; }, svg);
    const tag = JSON.stringify(spec).slice(0, 70);
    check(!doc.err && doc.root === 'svg' && !!doc.vb && !doc.scripts && !doc.ext, `valid self-contained svg ${tag}`);
    labels.forEach(lb => check(doc.texts.some(t => t.includes(lb)), `label "${lb}" ${tag}`));
  }
  check(await p.evaluate(() => elevation({ kind: 'special' }) === ''), 'special -> empty string');
  check(!(await p.evaluate(() => elevation({ kind: 'sliding', w: 1000, h: 1000, tracks: '<b>x</b>' }))).includes('<b>'), 'tracks text escaped');

  // 2. html(), pdf(), share
  const ctx = { lang: 'he', logoSrc: 'assets/logo.jpg', business: { name: 'אלום גבר', phone: '052-232-3241' }, series: SERIES };
  await p.evaluate(([q, c]) => { window.Q = q; window.C = { ...c, elevation: window.elevation }; }, [QUOTE, ctx]);
  const html = await p.evaluate(() => AGQuote.html(Q, C));
  check(!/<script/i.test(html) && !html.includes('<img src=x') && html.includes('&lt;script&gt;'), 'html(): script text in desc is escaped');
  check(!html.includes('9999'), 'html(): non-public profile not shown');
  await p.evaluate(h => { document.body.insertAdjacentHTML('beforeend', '<div id="prev">' + h + '</div>'); }, html);
  await p.waitForFunction(() => [...document.images].every(i => i.complete));
  check(await p.evaluate(() => window.__pwn === undefined), 'no injected script ran');
  check(await p.evaluate(() => document.body.textContent.includes('<script>window.__pwn=1</script>')), 'script text visible as text');
  await (await p.$('#prev .aq-page')).screenshot({ path: path.join(SHOTS, 'quote-p1.png') });
  const pagesHtml = await p.evaluate(() => document.querySelectorAll('#prev .aq-page').length);
  check(pagesHtml >= 2, `html() pages: ${pagesHtml}`);
  await p.evaluate(() => document.getElementById('prev').remove());

  const t0 = Date.now();
  const b64 = await p.evaluate(async () => { const blob = await AGQuote.pdf(Q, C); const u = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); });
  const pdf = Buffer.from(b64, 'base64');
  fs.writeFileSync(path.join(SHOTS, 'quote.pdf'), pdf);
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  check(pdf.subarray(0, 5).toString() === '%PDF-', `pdf() starts with %PDF (${pdf.length} bytes, ${Date.now() - t0} ms)`);
  check(pages >= 2, `pdf pages: ${pages}`);
  // pull the page images (JPEG streams) out of the PDF so the layout can be checked by eye
  let n = 0, i = 0; const jp = [];
  while ((i = pdf.indexOf(Buffer.from([0xff, 0xd8, 0xff]), i)) >= 0) { const e = pdf.indexOf(Buffer.from([0xff, 0xd9]), i); jp.push(pdf.subarray(i, e + 2)); i = e + 2; }
  jp.forEach((j, k) => fs.writeFileSync(path.join(SHOTS, `quote-pdf-p${k + 1}.jpg`), j));
  check(jp.length === pages, `one JPEG per page (${jp.length})`);
  check(await p.evaluate(() => !document.querySelector('.aq-page')), 'offscreen host removed');
  check((await p.evaluate(() => [...document.scripts].map(s => s.src.split('/').slice(-3).join('/')))).some(s => s.includes('jspdf')), 'libs lazy-loaded from same origin');

  // share fallback: download + wa.me
  await p.evaluate(() => { window.__open = []; window.open = (u) => window.__open.push(u); });
  const dl = p.waitForEvent('download');
  const res = await p.evaluate(async () => { const blob = new Blob(['%PDF-x'], { type: 'application/pdf' }); Object.defineProperty(navigator, 'canShare', { value: () => false, configurable: true }); return AGQuote.share(blob, Q, C); });
  const d = await dl;
  check(res === 'downloaded' && d.suggestedFilename() === 'הצעת-מחיר-2027-0012.pdf', `share fallback downloads ${d.suggestedFilename()}`);
  const wa = await p.evaluate(() => window.__open[0]);
  check(/^https:\/\/wa\.me\/972521112233\?text=/.test(wa), `wa.me link ${wa}`);
  // share with Web Share API
  const sh = await p.evaluate(async () => { let got; Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true }); navigator.share = async d => { got = { n: d.files[0].name, t: d.files[0].type, title: d.title }; }; const r = await AGQuote.share(new Blob(['x']), Q, C); return { r, got }; });
  check(sh.r === 'shared' && sh.got.n === 'הצעת-מחיר-2027-0012.pdf' && sh.got.t === 'application/pdf', 'navigator.share gets the PDF file');

  // other languages + empty quote do not throw
  for (const lang of ['ar', 'en']) check(await p.evaluate(l => AGQuote.html({ ...Q, lang: l }, { ...C, lang: l }).includes('aq-page'), lang), `html() ${lang}`);
  check(await p.evaluate(() => AGQuote.html({ lines: [] }, {}).includes('aq-page')), 'html() with an empty quote');
  check(await p.evaluate(() => AGQuote.pdf({ lines: [{ kind: 'special', qty: 1 }] }, {}).then(b => b.size > 500)), 'pdf() with a minimal quote');

  const csp = await p.evaluate(() => window.__csp);
  check(csp.length === 0, 'no CSP violations ' + JSON.stringify(csp));
  check(errs.length === 0, 'no page errors / 4xx ' + JSON.stringify(errs));
  await b.close(); srv.close();
  console.log(fail ? `\n${fail} FAILED` : '\nall passed'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
