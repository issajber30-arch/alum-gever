{
const C = AG_CATALOG, E = AGEngine, $ = s => document.querySelector(s), PHONE = '0522323241', EMAIL = 'M7md99radwan@gmail.com', KEY = 'alum-gever-1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const def = { lang: 'he', color: 'ral7016', cat: 'all', csys: 'all', fam: 'pop', cq: '', unit: 'cm', ref: 'a4', refW: 21, refH: 29.7,
  cut: { sys: 'sliding', w: 2000, h: 1800, panels: 2, qty: 1 }, params: {}, bar: { barLen: 6000, kerf: 4, trim: 20 }, prices: { vatPct: 18 }, done: {}, list: [], who: { name: '', phone: '', note: '' }, tape: { w: '', h: '' }, msr: false };
let S = structuredClone(def);
const merge = d => { if (d && typeof d === 'object') for (const k in def) if (typeof d[k] === typeof def[k]) S[k] = Array.isArray(def[k]) || typeof def[k] !== 'object' ? d[k] : { ...def[k], ...d[k] }; };
try { merge(JSON.parse(localStorage.getItem(KEY))); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
if (!C.systems.some(s => s.id === S.cut.sys) && !/^s-[a-z0-9-]{1,40}$/.test(S.cut.sys)) S.cut = { ...def.cut }; // s-…: one of his series, checked once they load

const L = () => ({ he: 0, ar: 1, en: 2 })[S.lang] ?? 0;
const t = s => { const i = L(); return i ? (I18N[s] || [])[i - 1] || s : s; };
const nm = a => a[L()] || a[0];
const color = () => C.colors.find(c => c.id === S.color) || C.colors.find(c => c.ral === '7016');
const colorName = c => `${esc(nm(c.name))} <bdi dir="ltr">RAL ${esc(c.ral)}</bdi>`;
const ltr = s => `<bdi dir="ltr">${s}</bdi>`;
const n1 = v => String(Math.round(v * 10) / 10);
const cm = mm => n1(mm / 10), show = mm => S.unit === 'cm' ? cm(mm) : String(Math.round(mm));
const U = () => t(S.unit === 'cm' ? 'ס״מ' : 'מ״מ');
const money = v => ltr('₪' + Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }));
const POP = ['ral9016', 'ral9001', 'ral9006', 'ral9007', 'ral7016', 'ral9005', 'ral8017', 'ral1013'];

let undo = null, timer;
function toast(msg, fn) { undo = fn || null; $('#toast').innerHTML = `<span>${msg}</span>${fn ? `<button data-a="undo">${t('ביטול')}</button>` : ''}`; $('#toast').classList.add('on'); clearTimeout(timer); timer = setTimeout(() => $('#toast').classList.remove('on'), fn ? 7000 : 2600); }

const ICON = { catalog: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', colors: '<path d="M4 4h6v13a3 3 0 0 1-6 0zM10 8l4-4 5 5-9 9M10 20h10v-6h-4"/>', measure: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8M8 10v4M16 10v4"/>', cut: '<path d="M3 15h18v5H3zM7 15v2M11 15v3M15 15v2M19 15v2M4 11 15 4l2 3-9 4z"/>', choice: '<path d="M5 3h14v18H5zM8.5 9l2 2 4-4M9 16h6"/>', gallery: '<path d="M3.5 5h17v14h-17zM3.5 15.5l5-4.5 4 3.5 3-2.5 5 4"/><circle cx="15.5" cy="9" r="1.4"/>' };
const NAV = [['catalog', 'קטלוג'], ['gallery', 'עבודות'], ['colors', 'צבעים'], ['measure', 'מדידה'], ['choice', 'הבחירה שלי']];
const view = () => { const h = location.hash.slice(1); if (!h && location.pathname === '/login' || /^owner\/(home|leads|jobs|items|photos|series|quotes)$/.test(h)) return 'owner'; return h === 'home' || h === 'owner' || h === 'cut' || NAV.some(x => x[0] === h) ? h : 'home'; };

function shell() {
  document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'en' ? 'ltr' : 'rtl';
  $('#mark').innerHTML = monogram(true);
  const OI = { home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', leads: '<path d="M4 5h16v11H9l-5 4z"/>', quotes: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>', series: '<path d="M4 5h16v4H4zM7 9v10M17 9v10M4 19h16"/>', cut: ICON.cut, catalog: ICON.catalog };
  const oTab = view() === 'owner' ? (location.hash.split('/')[1] || own.tab) : '';
  if (own.me?.owner) $('#nav').innerHTML = [['home', '#owner/home', 'ראשי'], ['leads', '#owner/leads', 'פניות'], ['quotes', '#owner/quotes', 'הצעות'], ['series', '#owner/series', 'סדרות'], ['cut', '#cut', 'חיתוך'], ['catalog', '#catalog', 'קטלוג']].map(([k, href, l]) => `<a class="n-o" href="${href}" ${(k === 'catalog' || k === 'cut' ? view() === k : oTab === k) ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${OI[k]}</svg><span>${t(l)}</span>${k === 'leads' && own.leads?.some(x => x.status === 'new') ? `<em>${own.leads.filter(x => x.status === 'new').length}</em>` : ''}</a>`).join('');
  else $('#nav').innerHTML = NAV.map(([id, l]) => `<a class="n-${id}" href="#${id}" ${view() === id ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg><span>${t(l)}</span>${id === 'choice' && S.list.length ? `<em>${S.list.length}</em>` : ''}</a>`).join('') + `<button class="dock-s" data-a="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><span>${t('חיפוש')}</span></button>`;
  $('#search').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><span>${t('חיפוש דגם, צבע, פרופיל או מידה')}</span><kbd>/</kbd>`;
  $('#acct').innerHTML = own.me?.owner ? `<button class="out" data-a="ologout" aria-label="${t('יציאה')}" title="${t('יציאה')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9"/></svg></button>` : '';
  $('#lang').innerHTML = [['he', 'עב', 'עברית'], ['ar', 'عر', 'العربية'], ['en', 'EN', 'English']].map(([k, l, full]) => `<button data-a="lang" data-v="${k}" aria-label="${full}" aria-pressed="${S.lang === k}">${l}</button>`).join('');
}
const dots = () => `<div class="dots" role="group" aria-label="${t('צבע')}">${[...new Set([...POP, S.color])].map(id => { const c = C.colors.find(x => x.id === id); return c ? `<button type="button" data-a="color" data-v="${esc(id)}" aria-label="RAL ${esc(c.ral)} ${esc(nm(c.name))}" aria-pressed="${id === S.color}"><i class="${c.metallic ? 'metal' : ''}" style="background-color:${esc(c.hex)}"></i></button>` : ''; }).join('')}</div>`;

const V = {};
/* blueprint stage: a 2D section from draw.js, tinted with the finish. Dimensions are placeholders: we do not invent supplier data. */
const FIN = [['ral', null, 'גוון RAL', .55], ['clear', '#c4c8cb', 'אנודייז טבעי', .9], ['champ', '#c8b18a', 'שמפניה', .8], ['bronze', '#6f5039', 'ברונזה', .6], ['black', '#222326', 'שחור מט', .12], ['brushed', '#b2b6b9', 'מוברש', .7]];
const PROFS = ['profile-frame', 'profile-sash', 'profile-track'];
let prof = PROFS[0], fin = 'ral';
const finHex = id => id === 'ral' ? color().hex : FIN.find(f => f[0] === id)[1];
const TW = { 'profile-frame': 8, 'profile-sash': 8, 'profile-track': 8 }; // wall t read off the draw.js sections (drawing units)
const SHORT = { 'profile-frame': 'משקוף', 'profile-sash': 'כנף', 'profile-track': 'מסילה' };
function stage() {
  const d = SECTION[prof], pts = poly(d).flat(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const VW = 200, VH = 140, k = Math.min(.62 * VW / w, .62 * VH / h), sw = w * k, sh = h * k, ox = (VW - sw) / 2 - 8, oy = (VH - sh) / 2 - 6, c = finHex(fin), g = 'fin' + ++stageN;
  const grid = (step, cls) => { let p = ''; for (let x = step; x < VW; x += step) p += `M${x} 0V${VH}`; for (let y = step; y < VH; y += step) p += `M0 ${y}H${VW}`; return `<path class="${cls}" d="${p}"/>`; };
  const f1 = v => v.toFixed(1), bx = ox + sw, by = oy + sh, tw = (TW[prof] || 8) * k, mark = (x, y) => `<path class="reg" d="M${x - 4} ${y}H${x + 4}M${x} ${y - 4}V${y + 4}"/>`;
  return `<div class="bp x"><div class="top"><small>${t('חתך פרופיל')} // <bdi dir="ltr">${esc(prof.replace('profile-', '').toUpperCase())}</bdi></small><small><bdi dir="ltr">${esc(fin === 'ral' ? 'RAL ' + color().ral : t(FIN.find(f => f[0] === fin)[2]))}</bdi></small></div>
  <svg class="sec" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${esc(t(SHORT[prof]))}"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(c, .4)}"/><stop offset=".42" stop-color="${c}"/><stop offset=".58" stop-color="${shade(c, .18)}"/><stop offset="1" stop-color="${shade(c, -.4)}"/></linearGradient></defs>
  ${grid(5, 'g-min')}${grid(25, 'g-maj')}${mark(6, 6)}${mark(VW - 6, 6)}${mark(6, VH - 6)}${mark(VW - 6, VH - 6)}
  <g class="sect"><g transform="translate(${ox - x0 * k} ${oy - y0 * k}) scale(${k})"><path d="${d}" fill="url(#${g})" fill-rule="evenodd" class="body"/><path d="${d}" class="ol" pathLength="1" vector-effect="non-scaling-stroke"/></g></g>
  <path class="dim" pathLength="1" d="M${ox} ${by + 9}H${bx}M${ox} ${by + 5}v8M${bx} ${by + 5}v8"/><text class="dimt" x="${ox + sw / 2}" y="${by + 15.5}" text-anchor="middle">W ${f1(w)}</text>
  <path class="dim" pathLength="1" d="M${bx + 9} ${oy}V${by}M${bx + 5} ${oy}h8M${bx + 5} ${by}h8"/><text class="dimt" x="${bx + 12}" y="${oy + sh / 2 + 1.5}">H ${f1(h)}</text>
  <path class="dim" pathLength="1" d="M${ox} ${oy + sh * .55}h${tw}M${ox + tw / 2} ${oy + sh * .55}l-14 14h-10"/><text class="dimt" x="${ox + tw / 2 - 25}" y="${oy + sh * .55 + 12.5}" text-anchor="end">t ${f1(TW[prof] || 8)}</text></svg>
  <small class="illus">${t('מידות להמחשה בלבד, ביחידות שרטוט. מידות אמיתיות לפי קטלוג הספק.')}</small>
  <div class="seg" role="group" aria-label="${t('חתך פרופיל')}">${PROFS.map(k2 => `<button type="button" data-a="prof" data-v="${k2}" aria-pressed="${k2 === prof}">${t(SHORT[k2])}</button>`).join('')}</div>
  <div class="fins" role="group" aria-label="${t('גימור')}">${FIN.map(([id, , l]) => `<button type="button" data-a="fin" data-v="${id}" aria-pressed="${id === fin}" aria-label="${esc(id === 'ral' ? 'RAL ' + color().ral : t(l))}"><i class="metal" style="background-color:${esc(finHex(id))}"></i><span>${id === 'ral' ? ltr('RAL ' + esc(color().ral)) : t(l)}</span></button>`).join('')}</div>${fin === 'ral' ? dots() : ''}</div>`;
}
let stageN = 0;
const simSec = () => `<div class="sec-h"><div class="head" style="border:0;padding:0"><p class="kicker">${t('גימור ואור')}</p><h2>${t('איך כל גימור מחזיר אור')}</h2></div></div><p class="lead">${t('גררו את האור על פני הגימורים כדי לראות איך כל משטח מחזיר אור.')}</p>
  <div class="sim" id="sim">${FIN.map(([id, , l, gl]) => `<div class="fz ${id === 'brushed' ? 'br' : ''}" data-f="${id}" style="--c:${esc(finHex(id))};--g:${gl}"><span>${id === 'ral' ? ltr('RAL ' + esc(color().ral)) : t(l)}</span></div>`).join('')}</div>
  <label>${t('מיקום האור')}<input id="lx" type="range" min="0" max="100" value="35"></label>`;
const foot = () => `<footer><a class="fb" href="#home"><span>${monogram(true)}</span><span><b>${t('אלום גבר')}</b><small>JR Aluminium</small></span></a><nav aria-label="${t('יצירת קשר')}"><a href="tel:${PHONE}">${ltr(PHONE)}</a> · <a href="mailto:${EMAIL}">${ltr(EMAIL)}</a><a href="https://wa.me/${intl(PHONE)}" target="_blank" rel="noopener">WhatsApp</a><a href="#gallery">${t('העבודות שלנו')}</a>${own.me?.enabled === false ? '' : `<a class="quiet" href="#owner">${t('כניסת בעל העסק')}</a>`}</nav></footer>`;
V.home = () => `<section class="hero"><div class="say"><div class="wmark" aria-hidden="true">${monogram(true)}</div><p class="kicker">${t('מערכות אלומיניום // סטודיו מפרט דיגיטלי')}</p><h1>${t('עבודות אלומיניום בדיוק של מילימטר.')}</h1><p class="vp">${t('חלונות, דלתות, מקלחונים ופרגולות בתכנון, ייצור והתקנה של מוחמד גבר. בוחרים דגם וגוון, מודדים, ושולחים בקשה להצעת מחיר.')}</p>
  <div class="row"><a class="btn main" href="#catalog">${t('לגלות את הקטלוג')}</a><a class="btn" href="#measure">${t('מדידה')}</a></div></div><div class="stage-wrap" id="stage">${stage()}</div>
  <dl class="proof"><div><dt>AR</dt><dd>${t('תצוגה בגודל אמיתי בחלל שלכם')}</dd></div><div><dt>${C.colors.length}</dt><dd>${t('גווני RAL')}</dd></div><div><dt>3</dt><dd>${t('שפות: עברית, ערבית, אנגלית')}</dd></div></dl></section>
  <section class="paths"><div class="path"><div><p class="kicker">${t('ללקוחות')}</p><h2>${t('בוחרים, רואים בצבע, שולחים')}</h2><p>${t('קטלוג, מניפת RAL ותצוגה חיה. בוחרים מה שאוהבים ושולחים בקשה בוואטסאפ.')}</p><div class="row"><a class="btn main" href="#catalog">${t('לקטלוג')}</a><a class="link" href="#choice">${t('הבחירה שלי')}</a></div></div><span class="art">${draw('sliding', color().hex)}</span></div>
  <div class="path"><div><p class="kicker">${t('מדידה')}</p><h2>${t('מודדים ושולחים בקשה')}</h2><p>${t('מודדים את הפתח בסרט מדידה או מתמונה, בוחרים דגם ושולחים לנו בוואטסאפ. מוחמד חוזר עם הצעת מחיר מסודרת.')}</p><div class="row"><a class="btn alu" href="#measure">${t('מדידה מתמונה')}</a><a class="link" href="#choice">${t('שליחת בקשה')}</a></div></div><span class="art">${draw('profile-frame', color().hex)}</span></div></section>
  <section class="sec">${simSec()}</section>
  <section class="sec"><div class="sec-h"><div class="head" style="border:0;padding:0"><p class="kicker">${t('פרויקטים שהושלמו')}</p><h2>${t('העבודות שלנו')}</h2></div><a class="link" href="#gallery">${t('לכל העבודות')}</a></div><div id="tease" class="tease"></div></section>
  <section class="steps">${[['catalog', 'בוחרים דגם', 'חלונות, דלתות, מקלחונים ופרופילים'], ['colors', 'בוחרים צבע', 'מניפת RAL מלאה עם תצוגה חיה'], ['measure', 'מודדים', 'בסרט מדידה או מתמונה באייפון'], ['choice', 'שולחים בקשה', 'ומקבלים הצעת מחיר מסודרת']].map(([id, a, b], i) => `<a href="#${id}"><span>0${i + 1}</span><h2>${t(a)}</h2><small>${t(b)}</small></a>`).join('')}</section>`;

/* ---- server: same origin, JSON, 8 s timeout. Never throws. ---- */
async function api(path, o = {}) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), o.timeout || 8000), m = o.method || 'GET', form = o.body instanceof FormData;
  try {
    const r = await fetch(path, { method: m, credentials: 'same-origin', signal: ac.signal, keepalive: !!o.keepalive, headers: { ...(m !== 'GET' && { 'x-jr': '1' }), ...(o.body && !form && { 'content-type': 'application/json' }) }, body: o.body && !form ? JSON.stringify(o.body) : o.body });
    const data = /json/.test(r.headers.get('content-type') || '') ? await r.json().catch(() => null) : null;
    return r.ok ? { ok: true, status: r.status, data } : { ok: false, status: r.status, data, error: data?.error || 'http_' + r.status };
  } catch (e) { return { ok: false, status: 0, data: null, error: e.name === 'AbortError' ? 'timeout' : 'offline' }; } finally { clearTimeout(tm); }
}
const okKey = k => typeof k === 'string' && /^[a-z0-9-]{8,64}$/.test(k);
const media = (k, w) => `/media/${k}-w${w}`;
const pic = (k, sizes, w, h, alt = '') => okKey(k) ? `<img src="${media(k, 640)}" srcset="${[640, 1280, 2560].map(x => `${media(k, x)} ${x}w`).join(', ')}" sizes="${sizes}" ${+w > 0 && +h > 0 ? `width="${+w}" height="${+h}"` : ''} alt="${esc(alt)}" loading="lazy" decoding="async">` : '';
const tx = a => Array.isArray(a) ? String(a[L()] || a[0] || '') : '';
const art = it => okKey(it.img) ? pic(it.img, '(max-width:700px) 50vw, 25vw', 0, 0, nm(it.name)) : draw(it.draw, color().hex);
const reelTrack = ps => ps.map((p, i) => tile(p, i, '(max-width:767px) 62vw, 16rem', i === 0)).join('');
const reel = () => `<section class="reel x" aria-labelledby="reel-h"><div class="sec-h"><div><p class="kicker">${t('פרויקטים שהושלמו')} // <bdi dir="ltr">${String(WORK.length).padStart(2, '0')}+</bdi></p><h2 id="reel-h">${t('העבודות שלנו')}</h2><p class="muted">${t('עבודות אמיתיות שמוחמד גבר תכנן, ייצר והתקין.')}</p></div><a class="btn" href="#gallery">${t('לכל העבודות')} →</a></div><div class="chips reel-track" id="reel">${reelTrack(gal?.photos || WORK)}</div></section>`;
const FILTER_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
V.catalog = () => `<div class="wrap"><div class="head"><p class="kicker">${t('קטלוג')} // <bdi dir="ltr" id="cnt"></bdi></p><h1>${t('קטלוג')}</h1></div>${reel()}<div class="catl"><aside class="rail" id="rail" aria-label="${t('סינון')}"><div class="row rail-x" style="justify-content:space-between"><h2>${t('סינון')}</h2><button class="btn sm" data-a="filters">${t('הצגת תוצאות')}</button></div>
  <details open><summary><h3>${t('קטגוריה')}</h3></summary><div class="opts">${[{ id: 'all', name: null }, ...C.categories].map(c => `<button data-a="cat" data-v="${esc(c.id)}" aria-pressed="${S.cat === c.id}"><b>${c.name ? esc(nm(c.name)) : t('הכול')}</b><i></i><span>${String(c.id === 'all' ? C.items.length : C.items.filter(i => i.cat === c.id).length).padStart(2, '0')}</span></button>`).join('')}</div></details>
  <details open><summary><h3>${t('מערכת')}</h3></summary><div class="opts">${[{ id: 'all', name: null }, ...C.systems].map(x => `<button data-a="csys" data-v="${esc(x.id)}" aria-pressed="${S.csys === x.id}"><b>${x.name ? esc(nm(x.name)) : t('כל המערכות')}</b><i></i><span>${String(x.id === 'all' ? C.items.length : C.items.filter(i => i.system === x.id).length).padStart(2, '0')}</span></button>`).join('')}</div></details>
  <details open><summary><h3>${t('צבע')}</h3></summary><small id="cname">${colorName(color())}</small>${dots()}<a class="link" href="#colors">${t('כל הצבעים')}</a></details></aside>
  <div class="grid" id="items"></div></div><section class="profs" id="profs" hidden></section><button class="fab" data-a="filters">${FILTER_ICON}${t('סינון')}</button></div>`;
const ownerMode = () => !!own.me?.owner;
function items() {
  if (ownerMode()) return ownerItems();
  const r = C.items.filter(i => (S.cat === 'all' || i.cat === S.cat) && (S.csys === 'all' || i.system === S.csys)); if ($('#cnt')) $('#cnt').textContent = String(r.length).padStart(2, '0') + ' / ' + String(C.items.length).padStart(2, '0');
  const seen = new Set(); // the first item of each category is the featured 2x2 tile
  $('#items').innerHTML = r.map(i => { const feat = !seen.has(i.cat) && seen.add(i.cat), sy = C.systems.find(x => x.id === i.system), spec = [sy && nm(sy.name), sy && sy.panels.join('/') + ' ' + t('כנפיים'), !i.verified && t('דוגמה')].filter(Boolean);
    return `<button class="item x${feat ? ' feat' : ''}" data-a="open" data-v="${esc(i.id)}"><span class="art">${art(i)}<span class="cal">${esc(i.code || nm(C.categories.find(c => c.id === i.cat)?.name || ['']))}</span></span><div><b>${esc(nm(i.name))}</b><small class="d">${esc(nm(i.desc))}</small>${i.code ? `<small>${ltr(esc(i.code))}</small>` : ''}${spec.length ? `<span class="tag">${spec.map(esc).join(' · ')}</span>` : ''}</div></button>`; }).join('') || `<p>${t('לא נמצאו תוצאות')}</p>`;
}
function ownerItems() {
  if (!own.items) { oget('/api/owner/items', 'items', d => d?.items).then(ok => ok && view() === 'catalog' && ownerItems()); }
  const rows = itemRows().map((r, n) => ({ ...r, n })).filter(({ i }) => (S.cat === 'all' || i.cat === S.cat) && (S.csys === 'all' || i.system === S.csys));
  if ($('#cnt')) $('#cnt').textContent = String(rows.length).padStart(2, '0') + ' / ' + String(itemRows().length).padStart(2, '0');
  $('#items').innerHTML = `<p class="note" style="grid-column:1/-1">${t('מצב בעלים: שינויים נשמרים לכל הלקוחות.')} <a href="#owner">${t('לדף הבית של הבעלים')}</a></p>` + rows.map(({ i, on, n }) => { const img = own.imgs[i.id] || i.img; return `<div class="oitem x${on && i.published === false ? ' off' : ''}"><button class="item" data-a="open" data-v="${esc(i.id)}"><span class="art">${okKey(img) ? pic(img, '(max-width:700px) 40vw, 25vw') : draw(i.draw, color().hex)}</span><div><b>${esc(nm(i.name))}</b><span class="tag">${on ? (i.published === false ? t('מוסתר') : t('מוצג')) : t('עוד לא בשרת')}</span></div></button>
    <div class="oedit"><label><span class="vh">${t('מחיר')}</span><input id="oi-p-${n}" type="number" inputmode="decimal" min="0" step="any" value="${+i.price > 0 ? +i.price : ''}" placeholder="₪ ${t('מחיר')}"></label><label class="toggle"><input id="oi-v-${n}" type="checkbox" ${!on || i.published !== false ? 'checked' : ''}>${t('מוצג')}</label><label class="btn sm" title="${t('תמונת פריט')}">${t('תמונה')}<input id="oi-f-${n}" class="vh" type="file" accept="image/*"></label><button class="btn sm main" data-a="oisave" data-v="${n}">${t('שמירה')}</button></div></div>`; }).join('');
}
let openId = null;
const DKIND = { sliding: 'sliding', casement: 'casement', tilt: 'tilt', fixed: 'fixed', door: 'door', 'shower-front': 'shower', 'shower-corner': 'shower', 'shower-walkin': 'shower', shutter: 'shutter' };
/* AR comes from ar.js (window.AGAR, built separately): the button shows only where AR Quick Look / Scene Viewer / WebXR is supported */
const AR_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:1.2rem;height:1.2rem;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linejoin:round"><path d="M12 3 4 7.5v9L12 21l8-4.5v-9zM4 7.5 12 12l8-4.5M12 12v9"/></svg>';
const arOk = () => { try { const x = window.AGAR?.supported?.(); return !!(x && (x.ios || x.android)); } catch { return false; } };
const arBtn = (a, v, hint = true) => !window.AGAR ? '' : arOk() ? `<button class="btn" data-a="${a}" data-v="${esc(v)}">${AR_ICON}${t('צפייה בחלל שלכם (AR)')}</button>` : hint ? `<small class="muted row" style="gap:.4rem">${AR_ICON}${t('פתחו את הדף בטלפון כדי לצפות ב־AR')}</small>` : '';
async function arOpen(item, w, h, hex) {
  try {
    const r = await window.AGAR.open(item, { w, h, colorHex: hex }), box = $('#arlink');
    // iOS: the async USDZ export can lose the tap's user gesture, so Quick Look may not open; offer a real link for a second tap
    if (r?.mode === 'quicklook' && r.usdz && box) { const u = URL.createObjectURL(r.usdz), a = document.createElement('a'), im = new Image(); im.alt = ''; im.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; a.rel = 'ar'; a.href = u; a.className = 'btn main'; a.append(im, document.createTextNode(t('הקישו לצפייה ב־AR'))); box.replaceChildren(a); setTimeout(() => URL.revokeObjectURL(u), 120000); }
  } catch { toast(t('AR לא זמין במכשיר הזה')); }
}
for (const ev of ['pointerdown', 'pointerover']) document.addEventListener(ev, e => { if (e.target.closest?.('[data-a=ar],[data-a=ojar]')) window.AGAR?.preload?.(); }, { passive: true });
function sheet(id) {
  const i = C.items.find(x => x.id === id); if (!i) return; openId = id;
  const ek = DKIND[i.draw], sy = C.systems.find(x => x.id === i.system), el = ek && elevOk() ? (() => { try { return elevation({ kind: ek, panels: i.id === 'door-glass' ? 1 : sy?.defaultPanels || (ek === 'door' ? 1 : 2), tracks: ek === 'sliding' ? 2 : null, w: S.cut.w, h: S.cut.h }, { unit: 'cm', lang: S.lang }); } catch { return ''; } })() : '';
  $('#sheet').innerHTML = `<div class="det"><div class="dart"><div class="art">${art(i)}</div>${el ? `<figure class="elev">${el}<figcaption>${t(S.msr ? 'שרטוט טכני במידה שמדדתם' : 'שרטוט טכני, מידה לדוגמה')} ${ltr(cm(S.cut.w) + ' × ' + cm(S.cut.h))} ${t('ס״מ')}</figcaption></figure>` : ''}</div><div class="txt"><h2>${esc(nm(i.name))}</h2><p>${esc(nm(i.desc))}</p>${[['מק״ט', i.code], ['מידות', i.dims], ['אורך מוט', i.barLen && i.barLen + ' mm']].filter(x => x[1]).map(x => `<p><small>${t(x[0])}</small> ${ltr(esc(x[1]))}</p>`).join('')}${+i.price > 0 ? `<p class="price"><small>${t('החל מ־')}</small> ${money(i.price)}</p>` : ''}
  <div><small>${t('צבע')}: ${colorName(color())}</small>${dots()}<a class="link" href="#colors" data-a="shut">${t('כל הצבעים')}</a></div>
  <button class="btn main" data-a="pick">${t('זה מוצא חן בעיניי')}</button>${arBtn('ar', i.id)}<div id="arlink"></div>${i.system && ownerMode() ? `<button class="btn" data-a="calcthis">${t('חישוב חיתוך לדגם הזה')}</button>` : ''}<button class="link" data-a="shut">${t('סגירה')}</button></div></div>`;
  if (!$('#sheet').open) $('#sheet').showModal();
}

V.colors = () => `<div class="wrap colors"><h1>${t('צבעים')}</h1><div class="two"><div class="panel stick" id="prev"></div><div class="wrap" style="padding:0;margin:0"><input id="cq" type="search" value="${esc(S.cq)}" placeholder="${t('חיפוש לפי מספר RAL או שם')}" aria-label="${t('חיפוש לפי מספר RAL או שם')}">
  <div class="chips">${[['pop', t('נפוצים')], ...Object.entries(Object.fromEntries(C.colors.map(c => [c.fam, nm(c.family)])))].sort((a, b) => a[0] === 'pop' ? -1 : b[0] === 'pop' ? 1 : a[0] - b[0]).map(([k, l]) => `<button data-a="fam" data-v="${esc(k)}" aria-pressed="${S.fam === k}">${esc(l)}</button>`).join('')}</div><div class="wall" id="wall"></div><small>${t('הגוון במסך הוא המחשה. יש לאשר צבע מול מניפת RAL אמיתית.')}</small></div></div></div>`;
function wall() {
  const q = S.cq.trim().toLowerCase();
  $('#wall').innerHTML = C.colors.filter(c => q ? (c.ral + ' ' + c.name.join(' ')).toLowerCase().includes(q) : S.fam === 'pop' ? c.popular : c.fam === S.fam).map(c => `<button class="sw" data-a="color" data-v="${esc(c.id)}" aria-pressed="${c.id === S.color}"><i class="${c.metallic ? 'metal' : ''}" style="background-color:${esc(c.hex)}"></i><span><b>${ltr(esc(c.ral))}</b><br>${esc(nm(c.name))}</span></button>`).join('') || `<p>${t('לא נמצאו תוצאות')}</p>`;
  $('#prev').innerHTML = `<div class="art">${draw('sliding', color().hex)}</div><div class="art">${draw('shower-front', color().hex)}</div><div><h2>${colorName(color())}</h2><a class="link" href="#catalog">${t('לראות את הקטלוג בצבע הזה')}</a></div>`;
}

/* ---- cutting ---- */
const sysOf = () => C.systems.find(s => s.id === S.cut.sys) || C.systems[0];
const pv = (s, k) => { const d = s.params.find(p => p.key === k), v = (S.params[s.id] || {})[k]; return v ?? (d ? d.value : 0); };
const field = (id, l, v, attr = '') => `<label>${l}<input id="${id}" type="number" inputmode="decimal" min="0" step="any" value="${esc(v)}" ${attr}></label>`;
V.cut = () => { const my = mySeries(S.cut.sys), s = my || sysOf(), ps = my ? my.panels : s.panels; return `<div class="wrap"><h1>${t('חישוב חיתוך')}</h1><div class="two"><form class="panel stick" id="cutform">
  <label>${t('סדרה')}<select id="sys">${own.series?.length ? `<optgroup label="${t('הסדרות שלי')}">${own.series.map(x => `<option value="${esc(x.id)}" ${x.id === S.cut.sys ? 'selected' : ''}>${esc(x.name)}${x.supplier ? ' · ' + esc(x.supplier) : ''}${x.verified ? '' : ' · ' + t('לא מאומת')}</option>`).join('')}</optgroup>` : ''}<optgroup label="${t('דוגמאות')}">${C.systems.map(x => `<option value="${esc(x.id)}" ${!my && x.id === s.id ? 'selected' : ''}>${esc(nm(x.name))} · ${t('דוגמה')}</option>`).join('')}</optgroup></select></label>
  ${own.series?.length ? '' : `<a class="link" href="#owner/series">${t('להוסיף סדרה עם ההורדות שלך')}</a>`}
  <div class="row" style="justify-content:space-between"><h3>${t('מידת הפתח')}</h3><div class="chips">${['cm', 'mm'].map(u => `<button type="button" data-a="unit" data-v="${u}" aria-pressed="${S.unit === u}">${t(u === 'cm' ? 'ס״מ' : 'מ״מ')}</button>`).join('')}</div></div>
  <div class="pair"><label>${t('רוחב')}<input class="big" id="cw" type="number" inputmode="decimal" step="any" value="${S.cut.w ? show(S.cut.w) : ''}"></label><label>${t('גובה')}<input class="big" id="ch" type="number" inputmode="decimal" step="any" value="${S.cut.h ? show(S.cut.h) : ''}"></label></div>
  <a class="btn" href="#measure">${t('מדידה מתמונה')}</a>
  <div class="pair"><label>${t('מספר כנפיים')}<select id="panels">${ps.map(n => `<option ${n === S.cut.panels ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${field('qty', t('כמות יחידות'), S.cut.qty, 'step="1"')}</div>
  <div>${dots()}</div></form><div class="wrap" id="out" style="padding:0;margin:0"></div></div>
  <details class="panel" id="settings"><summary>${t('הגדרות סדנה: מוט, מסור והורדות')}</summary><p><small>${t('כל המידות כאן במילימטרים. ההגדרות נשמרות במכשיר הזה.')}</small></p><div class="grid">${field('b-barLen', t('אורך מוט'), S.bar.barLen)}${field('b-kerf', t('עובי להב'), S.bar.kerf)}${field('b-trim', t('יישור קצה מוט לכל צד'), S.bar.trim)}${my ? '' : s.params.map(p => field('p-' + p.key, esc(nm(p.name)), pv(s, p.key))).join('')}</div><button class="link" data-a="reset">${t('חזרה לערכי ההתחלה')}</button></details>
  <details class="panel" id="cost"><summary>${t('חישוב מחיר')}</summary><div class="grid">${[['barPrice', 'מחיר למוט (₪)'], ['glassPerM2', 'מחיר זכוכית למ״ר (₪)'], ['hardware', 'פרזול (₪)'], ['labour', 'עבודה והתקנה (₪)'], ['marginPct', 'רווח (%)'], ['vatPct', 'מע״מ (%)']].map(([k, l]) => field('c-' + k, t(l), S.prices[k])).join('')}</div><div id="costout"></div></details></div>`; };
let last = null;
const he1 = s => { const i = s.indexOf(': '); return i > 0 ? t(s.slice(0, i)) + ': ' + t(s.slice(i + 2)) : t(s); };
function compute() {
  const my = mySeries(S.cut.sys);
  if (my) { const r = E.calcSeries(my, { w: S.cut.w, h: S.cut.h, panels: S.cut.panels, qty: S.cut.qty }); return last = { s: { ...my, name: [my.name], params: [] }, my, r, plan: r.ok ? E.optimize(r.cuts, S.bar) : [] }; }
  const s = sysOf(), r = E.calc({ systemId: s.id, w: S.cut.w, h: S.cut.h, panels: S.cut.panels, qty: S.cut.qty, params: S.params[s.id] });
  return last = { s, r, plan: r.ok ? E.optimize(r.cuts, S.bar) : [] };
}
const sig = () => JSON.stringify([S.cut, S.params[S.cut.sys], S.bar]);
function cutOut() {
  const { s, my, r, plan } = compute(), out = $('#out');
  if (!r.ok) { out.innerHTML = `<p class="err" role="alert">${r.errors.map(e => esc(he1(e))).join('<br>')}</p>`; $('#costout').innerHTML = ''; return; }
  if (S.done.sig !== sig()) S.done = { sig: sig(), ids: [] };
  const bars = plan.reduce((a, g) => a + g.bars.length, 0), need = r.cuts.reduce((a, c) => a + c.len * c.qty, 0), pcs = r.cuts.reduce((a, c) => a + c.qty, 0), bad = E.unplaced(plan);
  const frameT = pv(s, 'frame') || pv(s, 'wall'), m = v => ltr(n1(v / 1000));
  out.innerHTML = `${bad.length ? `<p class="err" role="alert">${t('יש חלקים ארוכים מהמוט. צריך מוט ארוך יותר.')} ${bad.map(b => `${esc(t(b.he))} ${ltr(show(b.len))}`).join(', ')} ${U()}</p>` : ''}
  <div class="sum"><div><b>${bars}</b><span>${t('מוטות לקנות')}, ${ltr(n1(S.bar.barLen / 1000))} ${t('מ׳')}</span></div><div><b>${m(need)}</b><span>${t('מטר פרופיל נחתך')}</span></div><div><b>${pcs}</b><span>${t('חלקים לחיתוך')}</span></div><div><b>${ltr(n1(r.glass.reduce((a, g) => a + g.area, 0)))}</b><span>${t('מ״ר זכוכית')}</span></div></div>
  ${r.warnings.length ? `<div class="note">${r.warnings.map(w => `<p>${esc(he1(w))}</p>`).join('')}</div>` : ''}
  ${my ? `<div class="panel"><figure class="elev">${elevOf({ kind: my.kind, panels: S.cut.panels, tracks: my.tracks, w: S.cut.w, h: S.cut.h })}</figure><small>${t('מידת הפתח')} (${t('ס״מ')})</small></div>` : `<div class="panel unit">${unitSvg(r, { kind: s.kind, frame: frameT, sash: pv(s, 'sash') }, color().hex, { w: show(r.outer.w), h: show(r.outer.h), alt: esc(nm(s.name)) })}<small>${t('מידה חיצונית של המשקוף, אחרי מרווח התקנה')} (${U()})</small></div>`}
  <div class="panel"><h2>${t('רשימת חיתוך')}</h2><table><thead><tr><th>${t('נחתך')}</th><th>${t('חלק')}</th><th>${t('אורך')} (${U()})</th><th>${t('כמות')}</th><th>${t('זווית')}</th></tr></thead><tbody>${r.cuts.map(c => { const d = S.done.ids.includes(c.id); return `<tr class="${d ? 'done' : ''}"><td><input type="checkbox" data-tick="${c.id}" ${d ? 'checked' : ''} aria-label="${t('נחתך')}: ${esc(t(c.he))}"></td><td>${esc(t(c.he))}${my && c.profile !== c.he ? ` <small>${ltr(esc(c.profile))}</small>` : ''}</td><td><b>${ltr(show(c.len))}</b></td><td><b>${ltr('×' + c.qty)}</b></td><td>${ltr(c.angle === '45/45' ? '45°' : '90°')}</td></tr>`; }).join('')}</tbody></table></div>
  <div class="panel">${matHtml(plan, v => ltr(show(v)), U())}</div>
  <div class="two" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))"><div class="panel"><h2>${t('זכוכית')}</h2><table>${r.glass.map(g => `<tr><td>${esc(t(g.he))}</td><td><b>${ltr(show(g.w) + ' × ' + show(g.h))}</b></td><td>${ltr('×' + g.qty)}</td></tr>`).join('')}</table></div><div class="panel"><h2>${t('פרזול')}</h2><table>${r.hardware.map(g => `<tr><td>${esc(t(g.he))}</td><td><b>${ltr(g.qty)}</b> ${t(g.unit)}</td></tr>`).join('')}</table></div></div>
  <div class="row"><button class="btn main" data-a="addunit">${t('הוספה לבחירה שלי')}</button><button class="btn" data-a="copycut">${t('העתקת רשימת החיתוך')}</button></div>`;
  costOut();
}
const group = bars => { const m = new Map(); for (const b of bars) { const k = b.pieces.map(p => p.len).join(); m.has(k) ? m.get(k).k++ : m.set(k, { b, k: 1 }); } return [...m.values()]; };
const cost = () => E.price(last.r, last.plan, S.prices);
function costOut() { const c = cost(); $('#costout').innerHTML = c.incomplete || c.total == null ? `<p class="err" role="alert">${t('חלק מהחלקים ארוכים מהמוט. אין מחיר עד לתיקון.')}</p>` : c.net > 0 ? `<table>${[['חומרים', c.materials], ['עבודה', c.labour], ['רווח', c.margin], ['מע״מ', c.vat]].map(x => `<tr><td>${t(x[0])}</td><td>${money(x[1])}</td></tr>`).join('')}</table><p class="total">${t('סה״כ')} ${money(c.total)}</p>` : `<p><small>${t('הזינו את המחירים שלכם כדי לקבל סכום.')}</small></p>`; }
const cutText = () => { const { s, r, plan } = last; return [t('אלום גבר'), `${nm(s.name)} ${show(S.cut.w)}×${show(S.cut.h)} ${U()} ×${S.cut.qty}`, '', t('רשימת חיתוך') + ':', ...r.cuts.map(c => `${t(c.he)}: ${show(c.len)} ${U()} ×${c.qty} (${c.angle === '45/45' ? '45°' : '90°'})`), ...(E.unplaced(last.plan).length ? ['', t('חלק מהחלקים ארוכים מהמוט. אין מחיר עד לתיקון.') + ' ' + E.unplaced(last.plan).map(b => `${t(b.he)} ${show(b.len)} ${U()}`).join(', ')] : []), '', t('חומר לקנות') + ':', ...plan.map(g => `${t('פרופיל')} ${t(g.he)}: ${g.bars.length} ${t('מוטות')} × ${n1(g.barLen / 1000)} ${t('מ׳')}`), '', t('זכוכית') + ':', ...r.glass.map(g => `${show(g.w)}×${show(g.h)} ${U()} ×${g.qty}`), ...(s.verified ? [] : ['', t(r.warnings[0])])].join('\n'); };

/* ---- photo measuring ---- */
const REFS = { a4: [210, 297], a3: [297, 420] };
let ph = null;
const refMm = () => REFS[S.ref] || [S.refW * 10, S.refH * 10];
V.measure = () => `<div class="wrap"><h1>${t('מדידת הפתח')}</h1><div class="two"><div class="wrap" style="padding:0;margin:0"><form class="panel" id="manual"><h2>${t('מידה בסרט מדידה')}</h2><p><small>${t('מודדים רוחב וגובה בשלוש נקודות ורושמים את המידה הקטנה.')}</small></p><div class="pair"><label>${t('רוחב')} (${t('ס״מ')})<input class="big" id="mw" type="number" inputmode="decimal" step="any" value="${esc(S.tape.w !== '' ? S.tape.w : cm(S.cut.w))}"></label><label>${t('גובה')} (${t('ס״מ')})<input class="big" id="mh" type="number" inputmode="decimal" step="any" value="${esc(S.tape.h !== '' ? S.tape.h : cm(S.cut.h))}"></label></div><button class="btn main">${t(ownerMode() ? 'המשך לחיתוך' : 'שמירת המידה ובחירת דגם')}</button></form>
  <div class="panel"><h2>${t('מדידה מתמונה')}</h2><p>${t('מדביקים דף A4 שטוח במישור הפתח, עומדים ישר מולו ומצלמים. גוררים את הפינות אל הדף ואל הפתח.')}</p><label>${t('מה צילמתם ליד הפתח?')}<select id="ref">${[['a4', t('דף') + ' A4'], ['a3', t('דף') + ' A3'], ['own', t('מלבן במידה ידועה')]].map(([k, l]) => `<option value="${k}" ${S.ref === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  ${S.ref === 'own' ? `<div class="pair">${field('refW', t('רוחב') + ` (${t('ס״מ')})`, S.refW)}${field('refH', t('גובה') + ` (${t('ס״מ')})`, S.refH)}</div>` : ''}
  <div class="pair"><button class="btn main" data-a="camera">${t('צילום')}</button><button class="btn" data-a="library">${t('בחירת תמונה')}</button></div><button class="link" data-a="demo">${t('לנסות עם תמונה לדוגמה')}</button><input id="cam" type="file" accept="image/*" capture="environment" hidden><input id="lib" type="file" accept="image/*" hidden><small>${t('התמונה נשארת במכשיר ולא נשלחת.')}</small></div></div>
  <div class="panel" id="photo"></div></div></div>`;
const refKey = '#ffd400', openKey = '#2f6bff';
function photoOut() {
  const box = $('#photo');
  if (!ph) { box.innerHTML = `<div class="art">${draw('fixed', color().hex)}</div><p>${t('כאן תופיע התמונה עם הפינות לסימון.')}</p>`; return; }
  box.innerHTML = `<div class="row"><span><i class="key" style="background:${refKey}"></i>${t('פינות הדף')}</span><span><i class="key" style="background:${openKey}"></i>${t('פינות הפתח')}</span></div><div class="stage"><svg viewBox="0 0 ${ph.cv.width} ${ph.cv.height}"></svg><canvas id="loupe" width="272" height="272"></canvas></div><div id="mres" style="min-height:9rem"></div>`;
  ph.cv.className = 'photo'; $('.stage').prepend(ph.cv); handles(); measured();
}
function handles() {
  const svg = $('.stage svg'); if (!svg) return; const k = ph.cv.width / (ph.cv.clientWidth || 600);
  const set = (key, col) => `<path data-p="${key}" fill="${col}33" stroke="${col}" stroke-width="${2.5 * k}"/>` + ph[key].map((p, i) => `<g class="h" data-h="${key}-${i}" tabindex="0" role="button" aria-label="${t(key === 'ref' ? 'פינות הדף' : 'פינות הפתח')} ${i + 1}"><circle r="${24 * k}" fill="transparent"/><circle r="${9 * k}" fill="${col}55" stroke="#fff" stroke-width="${2.5 * k}"/><circle r="${1.8 * k}" fill="#fff"/></g>`).join('');
  svg.innerHTML = set('target', openKey) + set('ref', refKey); place();
}
function place() { for (const key of ['ref', 'target']) { $(`[data-p=${key}]`).setAttribute('d', 'M' + ph[key].map(p => p.x + ' ' + p.y).join('L') + 'Z'); ph[key].forEach((p, i) => $(`[data-h=${key}-${i}]`).setAttribute('transform', `translate(${p.x} ${p.y})`)); } }
function measured() {
  const [refW, refH] = refMm(), r = E.measurePhoto({ ref: ph.ref, target: ph.target, refW, refH, imgW: ph.cv.width, imgH: ph.cv.height }); ph.res = r;
  $('#mres').innerHTML = r.ok ? `<p class="total">${ltr(cm(r.w) + ' × ' + cm(r.h))} ${t('ס״מ')}</p><p>${t('סטייה אפשרית')}: ${ltr('±' + cm(r.errMm))} ${t('ס״מ')}</p><p class="note">${t('זו הערכה בלבד. לפני חיתוך חובה לאמת בסרט מדידה.')}</p><button class="btn" data-a="usephoto">${t('מילוי המידה לבדיקה')}</button>` : `<p class="err">${r.errors.map(t).join('')}</p>`;
}
function loupe(p) {
  const l = $('#loupe'); if (!p) { l.style.display = 'none'; return; }
  const c = l.getContext('2d'), k = ph.cv.width / ph.cv.clientWidth, s = 34 * k; l.style.display = 'block';
  l.style.left = p.x < ph.cv.width / 2 ? 'auto' : '.5rem'; l.style.right = p.x < ph.cv.width / 2 ? '.5rem' : 'auto';
  c.fillStyle = '#111'; c.fillRect(0, 0, 272, 272); c.drawImage(ph.cv, p.x - s / 2, p.y - s / 2, s, s, 0, 0, 272, 272);
  for (const [w, col] of [[5, '#000'], [2, '#fff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(136, 90); c.lineTo(136, 182); c.moveTo(90, 136); c.lineTo(182, 136); c.stroke(); }
}
function setPhoto(cv, ref, target) {
  const w = cv.width, h = cv.height, q = (a, b, c, d) => [{ x: a * w, y: b * h }, { x: c * w, y: b * h }, { x: c * w, y: d * h }, { x: a * w, y: d * h }];
  ph = { cv, ref: ref || q(.42, .4, .58, .6), target: target || q(.12, .12, .88, .88) }; photoOut(); $('#photo').scrollIntoView({ block: 'start' });
}
async function readPhoto(f) {
  const url = URL.createObjectURL(f), im = new Image();
  try { im.src = url; await im.decode(); const k = Math.min(1, 4032 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas'); cv.width = im.naturalWidth * k; cv.height = im.naturalHeight * k; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); if (view() === 'measure') setPhoto(cv); }
  catch { toast(t('לא הצלחנו לפתוח את התמונה. נסו תמונה אחרת.')); } finally { URL.revokeObjectURL(url); }
}
function demo() {
  S.ref = 'a4'; save(); render();
  const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = 2000; cv.height = 1600;
  const f = .6 * Math.hypot(2000, 1600), a = .16, b = -.05; // camera turned a little to the side
  const P = (x, y) => { x -= 1000; y -= 900; const z1 = x * Math.sin(a), x1 = x * Math.cos(a), y2 = y * Math.cos(b) - z1 * Math.sin(b), z = 2150 + y * Math.sin(b) + z1 * Math.cos(b); return { x: 1000 + f * x1 / z, y: 800 + f * y2 / z }; };
  const quad = (x, y, w, h, f) => { const p = [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)]; c.fillStyle = f; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.fill(); return p; };
  const g = c.createLinearGradient(0, 0, 2000, 1600); g.addColorStop(0, '#d9d4ca'); g.addColorStop(1, '#a7a197'); c.fillStyle = g; c.fillRect(0, 0, 2000, 1600);
  for (let y = -200; y < 2200; y += 200) for (let x = -500 + (y / 200 % 2) * 200; x < 2700; x += 400) quad(x + 4, y + 4, 392, 192, '#c9c3b8');
  const target = quad(0, 0, 2000, 1800, '#a9cbd8'); quad(0, 1250, 2000, 550, '#8d9b86'); quad(0, 0, 2000, 40, '#6f6a62'); quad(0, 0, 40, 1800, '#857f76'); quad(900, 40, 60, 1760, '#8a7355');
  setPhoto(cv, quad(960, 750, 210, 297, '#fff'), target);
}

/* ---- choices ---- */
const priced = () => S.list.some(x => +x.price > 0);
V.choice = () => `<div class="wrap"><div class="print-only"><b>${t('אלום גבר')} · JR Aluminium</b> · ${ltr(PHONE)} · ${ltr(EMAIL)} · ${ltr(new Date().toLocaleDateString('en-GB'))}</div><div class="head"><p class="kicker">${t('מפרט')} // <bdi dir="ltr">${String(S.list.length).padStart(2, '0')}</bdi></p><h1>${t('הבחירה שלי')}</h1></div>${S.list.length ? `<div id="lines" class="wrap" style="padding:0;margin:0">${S.list.map((x, i) => { const it = C.items.find(k => k.id === x.item), s = C.systems.find(k => k.id === x.sys), c = C.colors.find(k => k.id === x.color) || color(); return `<div class="line"><div class="art">${draw(it ? it.draw : s ? s.draw : 'fixed', c.hex)}</div><div><b>${esc(label(x))}</b><br><small><i class="chip" style="background:${c.hex}"></i> ${colorName(c)}</small><div class="fields">${field('w-' + i, `${t('רוחב')} (${t('ס״מ')})`, x.w ? cm(x.w) : '')}${field('h-' + i, `${t('גובה')} (${t('ס״מ')})`, x.h ? cm(x.h) : '')}${field('q-' + i, t('כמות'), x.qty)}</div></div><button class="link" data-a="del" data-v="${i}">${t('הסרה')}</button></div>`; }).join('')}</div>
  <div class="two" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))"><div class="panel"><h2>${t('שליחה לאלום גבר')}</h2><label>${t('שם')}<input id="who-name" autocomplete="name" maxlength="80" value="${esc(S.who.name)}"></label><label>${t('טלפון')}<input id="who-phone" type="tel" dir="ltr" autocomplete="tel" maxlength="20" value="${esc(S.who.phone)}"></label><label>${t('הערות')}<textarea id="who-note" rows="2" maxlength="1000">${esc(S.who.note)}</textarea></label><input id="hp" class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><a class="btn main" id="wa" target="_blank" rel="noopener">${t('בקשת הצעת מחיר')} · WhatsApp</a><button class="btn" data-a="print">${t('ייצוא מפרט PDF')}</button><button class="btn" data-a="copylist">${t('העתקת הטקסט')}</button><small>${t('טלפון')}: ${ltr(PHONE)}</small></div>
  <details class="panel" id="quote" ${priced() ? 'open' : ''}><summary>${t('הצעת מחיר (לבעל העסק)')}</summary>${S.list.map((x, i) => field('pr-' + i, `${esc(label(x))}, ${t('מחיר ליחידה לפני מע״מ (₪)')}`, x.price)).join('')}<p class="total" id="qt"></p><a class="btn" id="wac" target="_blank" rel="noopener">${t('שליחת ההצעה ללקוח בוואטסאפ')}</a><small>${t('נשלחת למספר הטלפון שמופיע בטופס.')}</small></details></div>` : `<div class="panel"><p>${t('עוד לא בחרתם דגם. עברו לקטלוג, בחרו צבע ולחצו "זה מוצא חן בעיניי".')}</p><div><a class="btn main" href="#catalog">${t('לקטלוג')}</a></div></div>`}</div>`;
const label = x => { const i = C.items.find(k => k.id === x.item), s = C.systems.find(k => k.id === x.sys), my = mySeries(x.sys); return i ? nm(i.name) : s ? nm(s.name) : my ? `${my.name} · ${kindL(my.kind)}` : '-'; };
const totals = () => { const net = S.list.reduce((a, x) => a + (+x.price || 0) * (+x.qty || 0), 0), vat = net * (+S.prices.vatPct || 0) / 100; return { net, vat, total: net + vat }; };
function listText(prices) {
  const c2 = v => '₪' + v.toLocaleString('en-US', { maximumFractionDigits: 2 }), T = totals();
  return [prices ? t('הצעת מחיר') + ' - ' + t('אלום גבר') : t('שלום, אלה הדגמים שבחרתי:'), ...S.list.map((x, i) => { const c = C.colors.find(k => k.id === x.color) || color(); return `${i + 1}. ${label(x)}, RAL ${c.ral} ${nm(c.name)}${x.w && x.h ? `, ${cm(x.w)}×${cm(x.h)} ${t('ס״מ')}` : ''}, ×${x.qty}${prices && +x.price ? ', ' + c2(x.price * x.qty) : ''}`; }), ...(prices ? ['', `${t('לפני מע״מ')}: ${c2(T.net)}`, `${t('מע״מ')} ${+S.prices.vatPct || 0}%: ${c2(T.vat)}`, `${t('סה״כ')}: ${c2(T.total)}`] : []), '', S.who.name && `${t('שם')}: ${S.who.name}`, !prices && S.who.phone && `${t('טלפון')}: ${S.who.phone}`, S.who.note && `${t('הערות')}: ${S.who.note}`].filter(x => x || x === '').join('\n').trim();
}
const intl = p => { let d = String(p).replace(/\D/g, '').replace(/^00/, ''); if (d.startsWith('972')) d = d.slice(3).replace(/^0/, ''); else d = d.replace(/^0/, ''); return '972' + d; };
function choiceOut() {
  if (!S.list.length) return; const p = intl(S.who.phone), ok = p.length > 8 && priced();
  $('#wa').href = `https://wa.me/${intl(PHONE)}?text=${encodeURIComponent(listText(false))}`;
  $('#qt').innerHTML = priced() ? `${t('סה״כ כולל מע״מ')} ${money(totals().total)}` : ''; const w = $('#wac'); w.setAttribute('aria-disabled', !ok); ok ? w.href = `https://wa.me/${p}?text=${encodeURIComponent(listText(true))}` : w.removeAttribute('href');
}

/* ---- search everything ---- */
const PAGES = [['measure', 'מדידת הפתח'], ['measure', 'מדידה מתמונה'], ['cut', 'חישוב חיתוך'], ['cut', 'רשימת חיתוך'], ['cut', 'חומר לקנות'], ['cut', 'חישוב מחיר', 'cost'], ['cut', 'הגדרות סדנה: מוט, מסור והורדות', 'settings'], ['colors', 'צבעים'], ['catalog', 'קטלוג'], ['choice', 'הבחירה שלי'], ['choice', 'הצעת מחיר']];
const norm = s => String(s).toLowerCase().replace(/[\u0591-\u05c7\u064b-\u0652״׳"']/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
function find(q) {
  const size = q.match(/^\s*(\d+(?:\.\d+)?)\s*[x×*\/ ]\s*(\d+(?:\.\d+)?)\s*$/i), w = norm(q).split(/\s+/).filter(Boolean), hit = s => { s = norm(s); return w.every(x => s.includes(x)); }, out = [];
  if (size) out.push({ a: 'gosize', v: size[1] + 'x' + size[2], i: `<svg viewBox="0 0 24 24">${ICON[ownerMode() ? 'cut' : 'measure']}</svg>`, l: `${t(ownerMode() ? 'חישוב חיתוך' : 'מדידה')} ${ltr(size[1] + ' × ' + size[2])} ${t('ס״מ')}` });
  if (!w.length) return C.items.slice(0, 6).map(asItem);
  const page = PAGES.filter(p => (p[0] !== 'cut' || ownerMode()) && hit([p[1], ...(I18N[p[1]] || [])].join(' '))).map(p => ({ a: 'gopage', v: p[0] + ',' + (p[2] || ''), i: `<svg viewBox="0 0 24 24">${ICON[p[0]]}</svg>`, l: t(p[1]) }));
  const it = C.items.filter(i => hit([...i.name, ...i.desc, i.code || '', ...C.categories.find(c => c.id === i.cat).name].join(' '))).slice(0, 30).map(asItem);
  const co = C.colors.filter(c => hit('ral ral' + c.ral + ' ' + c.ral + ' ' + [...c.name, ...c.family].join(' '))).slice(0, 24).map(c => ({ a: 'gocolor', v: c.id, i: `<i style="background:${c.hex}"></i>`, l: colorName(c) }));
  return [...out, ...it, ...page, ...co];
}
const asItem = i => ({ a: 'goitem', v: i.id, i: draw(i.draw, color().hex), l: esc(nm(i.name)) });
function found() { const r = find($('#find').value); $('#hits').innerHTML = r.map(x => `<button data-a="${x.a}" data-v="${esc(x.v)}"><span>${x.i}</span>${x.l}</button>`).join('') || `<p>${t('לא נמצאו תוצאות')}</p>`; }
function openFind() { $('#finder').innerHTML = `<div class="ftop"><input id="find" type="search" autocomplete="off" placeholder="${t('חיפוש דגם, צבע, פרופיל או מידה')}" aria-label="${t('חיפוש')}"><button class="link" data-a="shutfind">${t('סגירה')}</button></div><div id="hits"></div>`; $('#finder').showModal(); $('#find').focus(); found(); }
const go = v => { $('#finder').close(); view() === v ? render(true) : location.hash = v; };

/* ---- wiring ---- */
const after = { home: () => teaseOut(), catalog: () => { items(); profsOut(); loadGal().then(g => { if (view() === 'catalog' && $('#reel') && g.photos.length > WORK.length) $('#reel').innerHTML = reelTrack(g.photos); }); }, gallery: () => galOut(), owner: () => ownerOut(), colors: wall, cut: cutOut, measure: photoOut, choice: choiceOut };
let shown = null;
let meP = null;
const meLoad = () => meP ||= api('/api/auth/me').then(r => { own.me = r.ok && r.data ? r.data : { down: true }; meP = null; });
function render(top) {
  if (view() === 'owner') { // owner side switched off on the server: no login screen at all
    if (!own.me) return void meLoad().then(() => render(top));
    if (own.me.enabled === false) return void location.replace('#home');
  }
  if (view() === 'cut') {
    if (!own.me) return void meLoad().then(() => render(top));
    if (!ownerMode()) return void location.replace('#measure');
    if (!own.series) return void sload().then(ok => { own.series ||= []; if (view() === 'cut') render(top); });
  }
  document.body.classList.remove('auth'); const o = {}; if (!top && shown === view()) document.querySelectorAll('#main details[id]').forEach(d => o[d.id] = d.open); shell(); $('#main').dataset.v = view(); $('#main').innerHTML = V[view()]() + foot(); reveal(); shown = view(); for (const id in o) { const d = $('#' + id); if (d) d.open = o[id]; } after[view()]?.(); if (top) $('#main').scrollTop = 0; }
async function copy(s) { try { await navigator.clipboard.writeText(s); toast(t('הועתק')); } catch { toast(t('ההעתקה נחסמה בדפדפן')); } }
const act = {
  search: openFind, shutfind: () => $('#finder').close(), goitem: v => { $('#finder').close(); sheet(v); }, gocolor: v => { S.color = v; S.cq = ''; S.fam = C.colors.find(c => c.id === v).fam; go('colors'); },
  gopage: v => { const [p, d] = v.split(','); go(p); if (d) setTimeout(() => { const e = $('#' + d); if (e) { e.open = true; e.scrollIntoView(); } }, 80); },
  gosize: v => { const [w, h] = v.split('x'); S.cut.w = Math.round(w * 10); S.cut.h = Math.round(h * 10); if (ownerMode()) return go('cut'); S.tape = { w, h }; go('measure'); },
  lang: v => { S.lang = v; render(); }, cat: v => { S.cat = v; press('cat', v); items(); }, csys: v => { S.csys = v; press('csys', v); items(); }, filters: () => $('#rail')?.classList.toggle('open'),
  prof: v => { prof = v; $('#stage').innerHTML = stage(); }, fin: v => { fin = v; $('#stage').innerHTML = stage(); }, print: () => print(), fam: v => { S.fam = v; S.cq = ''; $('#cq').value = ''; press('fam', v); wall(); },
  color: v => { S.color = v; if ($('#sheet').open) sheet(openId); const w = view(); if (w === 'home') { $('#stage').innerHTML = stage(); const z = $('#sim [data-f=ral]'); if (z) { z.style.setProperty('--c', color().hex); z.querySelector('span').innerHTML = ltr('RAL ' + esc(color().ral)); } } if (w === 'colors') wall(); else if (w === 'cut') cutOut(); else if (w === 'catalog') { items(); $('#cname').innerHTML = colorName(color()); } press('color', v); },
  open: v => sheet(v), shut: () => $('#sheet').close(),
  pick: () => { S.list.push({ item: openId, color: S.color, qty: 1, ...(S.msr && { w: S.cut.w, h: S.cut.h }) }); $('#sheet').close(); shell(); toast(t('נוסף לבחירה שלי')); },
  calcthis: () => { const i = C.items.find(x => x.id === openId); setSys(i.system); if (i.id === 'door-glass') S.cut.panels = 1; $('#sheet').close(); location.hash = 'cut'; },
  unit: v => { S.unit = v; render(); }, undo: () => { undo?.(); undo = null; $('#toast').classList.remove('on'); save(); render(); },
  reset: () => { const sid = S.cut.sys, p = S.params[sid], b = S.bar; delete S.params[sid]; S.bar = { ...def.bar }; render(); $('#settings').open = true; toast(t('ההגדרות אופסו'), () => { p ? S.params[sid] = p : delete S.params[sid]; S.bar = b; }); },
  addunit: () => { const c = cost(), q = S.cut.qty; S.list.push({ sys: S.cut.sys, color: S.color, w: S.cut.w, h: S.cut.h, qty: q, price: !c.incomplete && c.net > 0 ? Math.round(c.net / q * 100) / 100 : '' }); shell(); toast(t('נוסף לבחירה שלי')); },
  copycut: () => copy(cutText()), copylist: () => copy(listText(false)),
  del: v => { const [x] = S.list.splice(+v, 1); render(); toast(t('הוסר מהרשימה'), () => S.list.splice(+v, 0, x)); },
  camera: () => $('#cam').click(), library: () => $('#lib').click(), demo,
  usephoto: () => { $('#mw').value = S.tape.w = cm(ph.res.w); $('#mh').value = S.tape.h = cm(ph.res.h); $('#manual').scrollIntoView({ block: 'start' }); $('#mw').focus({ preventScroll: true }); }
};
const press = (a, v) => document.querySelectorAll(`[data-a=${a}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
function setSys(id) { const s = mySeries(id) || C.systems.find(x => x.id === id); if (!s) return; S.cut.sys = id; if (!s.panels.includes(S.cut.panels)) S.cut.panels = s.defaultPanels || s.panels[0]; }
document.addEventListener('click', e => { if (e.target.tagName === 'DIALOG') return e.target.close(); const b = e.target.closest('[data-a]'); if (b) { act[b.dataset.a](b.dataset.v); save(); } });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'manual') { const w = +$('#mw').value * 10, h = +$('#mh').value * 10; if (w > 0 && h > 0 && w <= 200000 && h <= 200000) { S.cut.w = Math.round(w); S.cut.h = Math.round(h); S.tape = { w: '', h: '' }; S.msr = true; save(); if (ownerMode()) location.hash = 'cut'; else { location.hash = 'catalog'; toast(t('המידה נשמרה. פתחו דגם כדי לראות שרטוט במידה שלכם.')); } } else toast(t('יש להזין רוחב וגובה')); } });
document.addEventListener('input', e => {
  const { id, value: v, files } = e.target, k = id.slice(id.indexOf('-') + 1), num = v === '' ? '' : Math.max(0, +v), mm = x => Math.round(x * (S.unit === 'cm' ? 10 : 1));
  if (e.target.dataset.tick) { const d = S.done.ids, i = d.indexOf(e.target.dataset.tick); i < 0 ? d.push(e.target.dataset.tick) : d.splice(i, 1); e.target.closest('tr').classList.toggle('done', i < 0); }
  else if (id === 'cam' || id === 'lib') { if (files[0]) readPhoto(files[0]); e.target.value = ''; return; }
  else if (id === 'find') found(); else if (id === 'cq') { S.cq = v; wall(); }
  else if (id === 'sys') { setSys(v); save(); return render(); }
  else if (id === 'cw' || id === 'ch') { S.cut[id[1]] = mm(num); cutOut(); }
  else if (id === 'panels') { S.cut.panels = +v; cutOut(); } else if (id === 'qty') { S.cut.qty = Math.floor(num) || 1; cutOut(); }
  else if (id.startsWith('b-')) { S.bar[k] = num === '' ? def.bar[k] : num; cutOut(); }
  else if (id.startsWith('p-')) { (S.params[S.cut.sys] ||= {})[k] = num === '' ? null : num; cutOut(); }
  else if (id.startsWith('c-')) { S.prices[k] = num; costOut(); }
  else if (id === 'ref') { S.ref = v; save(); return render(); } else if (id === 'refW' || id === 'refH') { S[id] = num || 0; if (ph) measured(); }
  else if (id === 'mw' || id === 'mh') S.tape[id[1]] = v;
  else if (id.startsWith('who-')) { S.who[k] = v; choiceOut(); }
  else if (/^(w|h|q|pr)-\d+$/.test(id)) { const x = S.list[+k], f = id.split('-')[0]; if (f === 'q') x.qty = Math.floor(num) || 1; else if (f === 'pr') x.price = num; else { x[f] = num ? Math.round(num * 10) : ''; x.price = ''; const pe = $('#pr-' + k); if (pe) pe.value = ''; } choiceOut(); }
  save();
});
let drag = null;
const at = e => { const r = ph.cv.getBoundingClientRect(), k = ph.cv.width / r.width; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };
const move = (key, i, x, y) => { ph[key][i] = { x: Math.min(ph.cv.width, Math.max(0, x)), y: Math.min(ph.cv.height, Math.max(0, y)) }; place(); measured(); };
document.addEventListener('pointerdown', e => { const h = e.target.closest?.('[data-h]'); if (!h || drag) return; const [key, i] = h.dataset.h.split('-'), p = at(e), q = ph[key][i]; drag = { id: e.pointerId, key, i, dx: q.x - p.x, dy: q.y - p.y }; h.setPointerCapture(e.pointerId); loupe(q); });
document.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const p = at(e); move(drag.key, drag.i, p.x + drag.dx, p.y + drag.dy); loupe(ph[drag.key][drag.i]); });
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, e => { if (drag && e.pointerId === drag.id) { drag = null; loupe(null); } });
document.addEventListener('keydown', e => { if (e.target.id === 'find' && e.key === 'Enter') { e.preventDefault(); $('#hits button')?.click(); return; } if ((e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.key === 'k' && (e.ctrlKey || e.metaKey)) && !document.querySelector('dialog[open]')) { e.preventDefault(); openFind(); return; } const h = e.target.closest?.('[data-h]'), d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (h && d) { e.preventDefault(); const [key, i] = h.dataset.h.split('-'), q = ph[key][i]; move(key, i, q.x + d[0], q.y + d[1]); } });
addEventListener('resize', () => { if (view() === 'measure' && ph && !drag) handles(); });
addEventListener('hashchange', () => { for (const d of ['#sheet', '#lb']) if ($(d).open) $(d).close(); render(true); });
/* ---- our work (gallery) ---- */
/* built-in photos of Mohammad's finished work (site/assets/work), shown before the owner's uploads from /api/gallery */
const WORK = [['חלון משולש בגג', 'نافذة مثلّثة في السقف', 'Triangular gable window'], ['פרגולת אלומיניום לבנה עם רפפות', 'برجولة ألمنيوم بيضاء بشرائح', 'White aluminium louvre pergola'], ['מרפסת עם מעקה זכוכית וקירוי', 'شرفة بدرابزين زجاج وسقف', 'Balcony with glass railing and roof'], ['קירות זכוכית הזזה בסלון', 'جدران زجاج سحّاب في الصالون', 'Sliding glass walls, living room'], ['גגון כניסה ומעקה', 'مظلّة مدخل ودرابزين', 'Entrance canopy and railing']].map((caption, i) => ({ key: 'work-' + (i + 1), local: true, w: 1280, h: 1707, caption }));
WORK.unshift({ key: 'work-video', local: true, video: true, w: 576, h: 1024, caption: ['חיפוי זכוכית ומעקה לגג עץ', 'تزجيج ودرابزين لسقف خشبي', 'Glazing and railing for a timber roof'] });
/* tiles play muted only while on screen and never under reduced motion; the lightbox gets real controls */
const vio = 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches ? new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .35 }) : null;
let vq = 0; const vids = () => { if (!vio || vq) return; vq = requestAnimationFrame(() => { vq = 0; document.querySelectorAll('video[data-auto]:not([data-io])').forEach(v => { v.dataset.io = 1; vio.observe(v); }); }); };
if (vio) new MutationObserver(vids).observe($('#main'), { childList: true, subtree: true });
let gal = null, lbi = 0;
async function loadGal() {
  if (gal) return gal;
  const r = await api('/api/gallery'), ph = r.ok && Array.isArray(r.data?.photos) ? r.data.photos.filter(p => p && okKey(p.key)) : [];
  return r.ok ? gal = { ok: true, photos: [...WORK, ...ph] } : { ok: false, photos: WORK }; // failures are not cached, so the next visit retries
}
const ppic = (p, sizes, eager, full) => p.video ? `<video src="assets/work/${p.key}.mp4" poster="assets/work/${p.key}-poster.webp" width="${p.w}" height="${p.h}" muted playsinline ${full ? 'controls autoplay' : 'loop preload="metadata" data-auto'} aria-label="${esc(tx(p.caption))}"></video>` : p.local ? `<img src="assets/work/${p.key}-w640.webp" srcset="${[640, 1280, 2000].map(x => `assets/work/${p.key}-w${x}.webp ${x}w`).join(', ')}" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(tx(p.caption))}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : eager ? pic(p.key, sizes, p.w, p.h, tx(p.caption)).replace('loading="lazy"', '') : pic(p.key, sizes, p.w, p.h, tx(p.caption));
const emptyGal = ok => `<div class="empty"><div class="mono">${monogram(true)}</div><h2>${t(ok ? 'הגלריה בדרך' : 'הגלריה לא זמינה כרגע')}</h2><p>${t('תמונות של עבודות שהושלמו יופיעו כאן בקרוב. בינתיים אפשר לעיין בקטלוג.')}</p><a class="btn" href="#catalog">${t('לקטלוג')}</a></div>`;
const tile = (p, i, sizes, eager) => `<button class="ph${p.video ? ' vid' : ''}" data-a="lb" data-v="${i}" aria-label="${esc(tx(p.caption) || t('תמונה') + ' ' + (i + 1))}">${ppic(p, sizes, eager)}${tx(p.caption) ? `<span>${esc(tx(p.caption))}</span>` : ''}</button>`;
V.gallery = () => `<div class="wrap"><div class="head"><p class="kicker">${t('פרויקטים שהושלמו')}</p><h1>${t('העבודות שלנו')}</h1><p class="lead">${t('חלונות, דלתות, מקלחונים ופרגולות שמוחמד גבר תכנן, ייצר והתקין.')}</p></div><div id="gal" aria-busy="true"><p class="muted">${t('טוען…')}</p></div>
  <div class="panel" style="grid-template-columns:minmax(0,1fr) auto;align-items:center"><div><p class="kicker">${t('בעל העסק')}</p><h2>${t('מוחמד גבר')}</h2><small>${t('מתכנן, מייצר ומתקין בעצמו כל עבודה.')}</small></div><a class="btn main" href="https://wa.me/${intl(PHONE)}" target="_blank" rel="noopener">WhatsApp</a><a class="btn" href="tel:${PHONE}">${ltr('052-232-3241')}</a><a class="btn" href="mailto:${EMAIL}">${t('אימייל')}</a></div></div>`;
async function galOut() {
  const g = await loadGal(), box = $('#gal'); if (!box || view() !== 'gallery') return;
  box.removeAttribute('aria-busy'); box.className = g.photos.length ? 'masonry' : '';
  box.innerHTML = g.photos.length ? g.photos.map((p, i) => tile(p, i, '(max-width:1100px) 50vw, 33vw')).join('') : emptyGal(g.ok);
}
async function teaseOut() {
  const g = await loadGal(), box = $('#tease'); if (!box || view() !== 'home') return;
  box.innerHTML = g.photos.length ? g.photos.slice(0, 4).map((p, i) => tile(p, i, '(max-width:900px) 50vw, 25vw')).join('') : `<div style="grid-column:1/-1">${emptyGal(g.ok)}</div>`;
}
async function lightbox(i) {
  const ps = (await loadGal()).photos, n = ps.length; // reload if an owner edit cleared the cache, so indexes match if (!n) return; lbi = (i + n) % n; const p = ps[lbi];
  $('#lb').innerHTML = `<figure>${ppic(p, '100vw', true, true)}</figure><div class="bar2"><button data-a="lbgo" data-v="-1" aria-label="${t('הקודמת')}">${S.lang === 'en' ? '‹' : '›'}</button><button data-a="lbgo" data-v="1" aria-label="${t('הבאה')}">${S.lang === 'en' ? '›' : '‹'}</button><p>${esc(tx(p.caption))}</p><small>${lbi + 1} / ${n}</small><button data-a="lbshut" aria-label="${t('סגירה')}">×</button></div>`;
  if (!$('#lb').open) $('#lb').showModal();
}
$('#lb').addEventListener('close', () => $('#lb video')?.pause());
let swipe = null;
document.addEventListener('keydown', e => { if (!$('#lb').open) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) lightbox(lbi + (S.lang === 'en' ? d : -d)); });
document.addEventListener('pointerdown', e => { if (e.target.closest?.('#lb figure')) swipe = e.clientX; });
document.addEventListener('pointerup', e => { if (swipe == null) return; const d = e.clientX - swipe; swipe = null; if (Math.abs(d) > 50) lightbox(lbi + ((d < 0) === (S.lang === 'en') ? 1 : -1)); });

/* ---- client request: saved on the server when it is up; WhatsApp opens either way ---- */
let leadSent = '';
function sendLead() {
  const name = S.who.name.trim().slice(0, 80), phone = S.who.phone.trim();
  if (!name || !/^[\d+\- ]{7,20}$/.test(phone) || !S.list.length || $('#hp')?.value) return;
  const n = v => +v > 0 ? Math.round(+v) : undefined;
  const lead = { name, phone, note: S.who.note.slice(0, 1000), lang: S.lang, website: '', lines: S.list.slice(0, 50).map(x => ({ item: x.item || undefined, sys: x.sys || undefined, color: x.color || undefined, w: n(x.w), h: n(x.h), qty: Math.min(999, Math.max(1, Math.floor(+x.qty) || 1)), price: +x.price > 0 ? Math.round(x.price * 100) / 100 : undefined })) };
  const sig = JSON.stringify(lead); if (sig === leadSent) return; leadSent = sig;
  api('/api/leads', { method: 'POST', body: lead, keepalive: true }).then(r => r.ok ? toast(t('הבקשה נשמרה אצלנו. נחזור אליכם.')) : leadSent = '');
}
document.addEventListener('click', e => { if (e.target.closest?.('#wa')) sendLead(); });

/* ---- owner tools (#owner) ---- */
const own = { me: null, step: 'phone', phone: '', ch: 'whatsapp', tab: 'home', f: 'all', until: 0, tick: 0, leads: null, jobs: null, items: null, photos: null, psys: C.systems[0].id, msg: '', imgs: Object.create(null) };
const safeDraw = k => typeof k === 'string' && (Object.hasOwn(SECTION, k) || Object.hasOwn(DRAW, k)) ? k : 'fixed'; // server text never picks a prototype key
const BASE = C.items.slice(); // catalog.js items, before the server list replaces them
const ERR = { invalid: 'חלק מהשדות לא תקינים.', invalid_json: 'חלק מהשדות לא תקינים.', unauthorized: 'פג תוקף הכניסה. יש להיכנס שוב.', forbidden: 'הבקשה נחסמה. רעננו את הדף ונסו שוב.', not_found: 'הפריט כבר לא קיים.', exists: 'פריט עם המזהה הזה כבר קיים.', too_large: 'הקובץ גדול מדי.', bad_image: 'סוג התמונה לא נתמך.', no_photo: 'לא נבחרה תמונה.', rate_limited: 'יותר מדי ניסיונות. נסו שוב בעוד כמה דקות.', locked: 'יותר מדי קודים שגויים. נסו שוב בעוד 15 דקות.', bad_code: 'הקוד שגוי. נסו שוב.', not_configured: 'שליחת קודים עוד לא הוגדרה בשרת.', server_error: 'תקלה בשרת. נסו שוב בעוד רגע.', timeout: 'השרת לא ענה בזמן. נסו שוב.', offline: 'אין חיבור לשרת.' };
const errMsg = e => t(ERR[e] || 'משהו השתבש. נסו שוב.');
const ST = [['new', 'חדשה'], ['contacted', 'נוצר קשר'], ['won', 'נסגרה'], ['lost', 'לא רלוונטית']];
const TABS = [['home', 'ראשי'], ['leads', 'פניות'], ['quotes', 'הצעות מחיר'], ['series', 'סדרות והורדות'], ['jobs', 'עבודות שמורות'], ['items', 'קטלוג ומחירים'], ['photos', 'גלריה']];
const when = d => { const x = new Date(d); return d && !isNaN(x) ? x.toLocaleString(['he-IL', 'ar', 'en-GB'][L()], { dateStyle: 'short', timeStyle: 'short' }) : ''; };
const enc = id => encodeURIComponent(String(id));
V.owner = () => `<div class="wrap owner"><div class="head"><p class="kicker">JR Aluminium</p><h1>${t(own.me?.owner ? 'שלום מוחמד' : 'כלי בעל העסק')}</h1></div><div id="own" class="wrap" style="padding:0;margin:0;width:100%" aria-live="polite"><p class="muted">${t('טוען…')}</p></div></div>`;
async function ownerOut() {
  const ht = view() === 'owner' && location.hash.split('/')[1]; if (ht) own.tab = ht;
  if (!own.me) await meLoad();
  if (view() !== 'owner') return; const box = $('#own'), m = own.me;
  $('#main h1').textContent = t(m.owner ? 'שלום מוחמד' : 'כלי בעל העסק');
  document.body.classList.toggle('auth', !m.owner); clearInterval(own.tick);
  const shell2 = inner => `<div class="login"><div class="lmono">${monogram()}</div><p class="kicker">JR Aluminium // ${t('אלום גבר')}</p>${inner}<a class="link" href="#home">${t('חזרה לאתר')}</a></div>`;
  if (m.down || !m.configured && !m.owner) { box.innerHTML = shell2(`<h1>${t(m.down ? 'השרת לא זמין' : 'כניסה בקוד עוד לא הוגדרה')}</h1><p class="muted">${t(m.down ? 'אפשר להמשיך לעבוד בקטלוג ובחישוב החיתוך. הכלים של בעל העסק יחזרו כשהשרת יעלה.' : 'צריך להגדיר בשרת את שירות שליחת הקודים ואת מספר הטלפון של בעל העסק.')}</p><button class="btn" data-a="oretry">${t('לנסות שוב')}</button>`); return; }
  if (!m.owner) {
    box.innerHTML = shell2(`<h1>${t('כניסת בעלים')}</h1><form class="panel x" id="ologin" novalidate>${own.step === 'phone'
      ? `<p class="muted">${t('נשלח קוד חד־פעמי לטלפון של בעל העסק.')}</p><label>${t('מספר טלפון')}<input id="o-phone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" maxlength="20" placeholder="05X-XXXXXXX" enterkeyhint="send" value="${esc(own.phone)}" required></label><div class="seg" role="group" aria-label="${t('איך לשלוח את הקוד?')}">${[['sms', 'SMS'], ['whatsapp', 'WhatsApp']].map(([k, l]) => `<button type="button" data-a="och" data-v="${k}" aria-pressed="${own.ch === k}">${l}</button>`).join('')}</div><button class="btn main">${t('שליחת קוד')}</button>`
      : `<p class="muted">${t('שלחנו קוד בן 6 ספרות אל')} ${ltr(esc(own.phone))}</p><label>${t('הקוד שקיבלתם')}<input id="o-code" class="big code" inputmode="numeric" autocomplete="one-time-code" maxlength="14" dir="ltr" enterkeyhint="go" placeholder="••••••" required></label><button class="btn main">${t('כניסה')}</button><div class="row" style="justify-content:space-between"><button type="button" class="link" data-a="oresend" id="oresend"></button><button type="button" class="link" data-a="oback">${t('מספר אחר')}</button></div>`}
      <p id="oerr" role="alert" class="${own.msg ? 'err' : ''}">${esc(own.msg)}</p></form>`);
    if (own.step === 'code') { const tick = () => { const left = Math.ceil((own.until - Date.now()) / 1000), b = $('#oresend'); if (!b) return clearInterval(own.tick); b.disabled = left > 0; b.textContent = left > 0 ? `${t('שליחה חוזרת בעוד')} ${left} ${t('שניות')}` : t('שליחת קוד חדש'); }; tick(); own.tick = setInterval(tick, 1000); $('#o-code').focus(); }
    else $('#o-phone').focus({ preventScroll: true });
    return;
  }
  box.innerHTML = `<div class="tabs row" style="justify-content:space-between"><div class="chips" role="tablist">${TABS.map(([k, l]) => `<button role="tab" data-a="otab" data-v="${k}" aria-pressed="${own.tab === k}" aria-selected="${own.tab === k}">${t(l)}</button>`).join('')}</div></div><div id="otab"><p class="muted">${t('טוען…')}</p></div>`;
  tabOut();
}
async function oget(path, key, pick) {
  if (own[key]) return true; const r = await api(path);
  if (r.status === 401) { own.me.owner = false; ownerOut(); toast(errMsg('unauthorized')); return false; }
  if (!r.ok) { if ($('#otab')) $('#otab').innerHTML = `<p class="err">${errMsg(r.error)}</p>`; return false; }
  own[key] = pick(r.data) || []; return true;
}
async function owrite(path, method, body, opt = {}) {
  const r = await api(path, { method, body, ...opt });
  if (r.status === 401) { own.me.owner = false; ownerOut(); }
  if (!r.ok) toast(errMsg(r.error)); return r;
}
const GAL = d => Array.isArray(d) ? d : d?.photos;
async function homeOut() {
  await Promise.all([oget('/api/owner/leads', 'leads', d => d?.leads), oget('/api/owner/jobs', 'jobs', d => d?.jobs), oget('/api/owner/gallery', 'photos', GAL), oget('/api/owner/items', 'items', d => d?.items)]);
  if (own.tab !== 'home' || !$('#otab') || !own.me?.owner) return;
  const n = a => a ? String(a.length).padStart(2, '0') : '—', rows = itemRows(), pub = rows.filter(r => r.on && r.i.published !== false).length, fresh = own.leads?.filter(l => l.status === 'new' || !l.status);
  const tile = (tab, num, label, sub) => `<button class="otile x" data-a="otab" data-v="${tab}"><span class="num">${num}</span><b>${t(label)}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
  $('#otab').innerHTML = `<section class="ohero x"><p class="kicker">${ltr(esc(new Date().toLocaleDateString(['he-IL', 'ar', 'en-GB'][L()], { weekday: 'long', day: 'numeric', month: 'long' })))}</p><h2>${t('מה עושים היום?')}</h2><p class="muted">${t('הקטלוג במצב בעלים: מחירים, הצגה ותמונות נערכים ישר על הכרטיסים.')}</p><a class="btn main big-cta" href="#catalog">${t('לקטלוג')} →</a></section>
  <div class="otiles">${tile('leads', n(fresh), 'פניות חדשות', own.leads ? `${own.leads.length} ${t('בסך הכול')}` : '')}${tile('jobs', n(own.jobs), 'עבודות שמורות')}${tile('photos', n(own.photos), 'תמונות בגלריה')}${tile('items', `${String(pub).padStart(2, '0')}<i>/${String(rows.length).padStart(2, '0')}</i>`, 'פריטים בקטלוג', t('מוצגים / סה״כ'))}</div>
  <div class="oquick"><button class="btn main" data-a="qnew">${t('הצעת מחיר חדשה')}</button><a class="btn" href="#cut">${t('רשימת חיתוך חדשה')}</a><button class="btn" data-a="otab" data-v="series">${t('סדרות והורדות')}</button><label class="btn upl">${t('העלאת תמונות עבודה')}<input id="ophotos" class="vh" type="file" accept="image/*" multiple></label><p class="muted" id="oup"></p></div>`;
}
async function tabOut() {
  const T = own.tab;
  if (T === 'home') return homeOut();
  if (T === 'leads' && await oget('/api/owner/leads', 'leads', d => d?.leads)) leadsOut();
  if (T === 'jobs' && await oget('/api/owner/jobs', 'jobs', d => d?.jobs)) jobsOut();
  if (T === 'items' && await oget('/api/owner/items', 'items', d => d?.items)) itemsOut();
  if (T === 'series' && await sload()) seriesOut();
  if (T === 'quotes' && await oget('/api/owner/quotes', 'quotes', d => d?.quotes) && await sload()) quotesOut();
  if (T === 'photos' && await oget('/api/owner/gallery', 'photos', d => Array.isArray(d) ? d : d?.photos)) photosOut();
}
const lineTxt = x => { const c = C.colors.find(k => k.id === x.color); return [label(x), c && 'RAL ' + c.ral, +x.w && +x.h && `${cm(x.w)}×${cm(x.h)} ${t('ס״מ')}`, '×' + (+x.qty || 1)].filter(Boolean).join(' · '); };
function leadsOut() {
  if (own.tab !== 'leads' || !$('#otab')) return; const L0 = own.leads, list = L0.filter(l => own.f === 'all' || l.status === own.f);
  $('#otab').innerHTML = `<div class="chips" role="group">${[['all', 'הכול'], ...ST].map(([k, l]) => `<button data-a="ofilter" data-v="${k}" aria-pressed="${own.f === k}">${t(l)}<span>${k === 'all' ? L0.length : L0.filter(x => x.status === k).length}</span></button>`).join('')}</div>
  <div class="cards" style="margin-top:var(--s4)">${list.map(l => { const tel = String(l.phone || '').replace(/[^\d+]/g, ''), st = ST.some(s => s[0] === l.status) ? l.status : 'new'; return `<article class="card"><div class="top"><b>${esc(l.name)}</b><span class="st ${st}">${t(ST.find(s => s[0] === st)[1])}</span><small>${esc(when(l.created_at))}</small></div><small>${ltr(esc(l.phone))}</small>
  ${Array.isArray(l.lines) ? `<ul style="margin:0;padding-inline-start:1.2rem">${l.lines.map(x => `<li>${esc(lineTxt(x || {}))}</li>`).join('')}</ul>` : ''}${l.note ? `<p class="note">${esc(l.note)}</p>` : ''}
  <div class="row"><a class="btn sm main" href="tel:${esc(tel)}">${t('התקשרות')}</a><a class="btn sm" href="https://wa.me/${intl(tel)}" target="_blank" rel="noopener">WhatsApp</a></div>
  <div class="chips" role="group" aria-label="${t('סטטוס')}">${ST.map(([k, lab]) => `<button data-a="ostatus" data-v="${esc(l.id)}|${k}" aria-pressed="${st === k}">${t(lab)}</button>`).join('')}</div></article>`; }).join('') || `<div class="empty"><h2>${t('אין פניות כאן')}</h2><p>${t('בקשות שלקוחות שולחים מהאתר יופיעו כאן.')}</p></div>`}</div>`;
}
function jobsOut() {
  if (own.tab !== 'jobs' || !$('#otab')) return; const { s, r } = compute();
  $('#otab').innerHTML = `<div class="two" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr))"><form class="panel" id="ojob"><h2>${t('שמירת החישוב הנוכחי')}</h2><p class="muted">${esc(nm(s.name))} · ${ltr(show(S.cut.w) + ' × ' + show(S.cut.h))} ${U()} · ${ltr('×' + S.cut.qty)}</p>${r.ok ? '' : `<p class="err">${r.errors.map(he1).join('<br>')}</p>`}
  <label>${t('שם העבודה')}<input id="oj-title" maxlength="120" required></label><label>${t('לקוח')}<input id="oj-client" maxlength="120"></label><label>${t('הערות')}<textarea id="oj-notes" rows="2" maxlength="4000"></textarea></label><button class="btn main" ${r.ok ? '' : 'disabled'}>${t('שמירת עבודה')}</button><a class="link" href="#cut">${t('לשנות את החישוב')}</a></form>
  <div class="panel"><h2>${t('עבודות שמורות')}</h2><div id="arlink"></div><div>${own.jobs.map(j => `<div class="orow" style="grid-template-columns:minmax(0,1fr) auto auto auto"><div><b>${esc(j.title)}</b><br><small>${esc(j.client)} ${esc(when(j.updated_at))}</small></div><button class="btn sm" data-a="ojopen" data-v="${esc(j.id)}">${t('פתיחה')}</button>${arBtn('ojar', j.id, false)}<button class="link" data-a="ojdel" data-v="${esc(j.id)}">${t('מחיקה')}</button></div>`).join('') || `<p class="muted">${t('עוד אין עבודות שמורות.')}</p>`}</div></div></div>`;
}
const itemRows = () => { const srv = new Map((own.items || []).filter(i => i && typeof i.id === 'string' && Array.isArray(i.name)).map(i => [i.id, { ...i, draw: safeDraw(i.draw), name: i.name.map(String) }])); return [...srv.values(), ...BASE.filter(i => !srv.has(i.id))].map(i => ({ i, on: srv.has(i.id) })); };
function itemsOut() {
  if (own.tab !== 'items' || !$('#otab')) return; const rows = itemRows(), s = C.systems.find(x => x.id === own.psys) || C.systems[0];
  $('#otab').innerHTML = `<div class="panel"><div class="sec-h"><h2>${t('פריטים ומחירים')}</h2><input id="oiq" type="search" placeholder="${t('חיפוש')}" aria-label="${t('חיפוש')}" style="max-width:18rem"></div><p class="muted">${t('מחיר ליחידה לפני מע״מ. פריט מוסתר לא יופיע ללקוחות.')}</p>
  <div id="oitems">${rows.map(({ i, on }, n) => { const img = own.imgs[i.id] || i.img; return `<div class="orow" data-q="${esc(norm(i.name.join(' ')))}"><label class="art" style="cursor:pointer" title="${t('תמונת פריט')}">${okKey(img) ? pic(img, '4.5rem') : draw(i.draw, color().hex)}<input id="oi-f-${n}" class="vh" type="file" accept="image/*" aria-label="${t('תמונת פריט')}"></label><div><b>${esc(nm(i.name))}</b><br><small>${esc(nm(C.categories.find(c => c.id === i.cat)?.name || ['']))}${on ? '' : ' · ' + t('עוד לא בשרת')}</small></div><label><span class="vh">${t('מחיר')}</span><input id="oi-p-${n}" type="number" inputmode="decimal" min="0" step="any" value="${+i.price > 0 ? +i.price : ''}" placeholder="₪"></label><label class="toggle"><input id="oi-v-${n}" type="checkbox" ${!on || i.published !== false ? 'checked' : ''}>${t('מוצג')}</label><button class="btn sm" data-a="oisave" data-v="${n}">${t('שמירה')}</button></div>`; }).join('')}</div></div>
  <form class="panel" id="oparams"><h2>${t('הורדות פרופיל לפי מערכת')}</h2><p class="muted">${t('מילימטרים. משמש את חישוב החיתוך של כל המכשירים.')}</p><label>${t('מערכת')}<select id="osys">${C.systems.map(x => `<option value="${esc(x.id)}" ${x.id === s.id ? 'selected' : ''}>${esc(nm(x.name))}</option>`).join('')}</select></label>
  <div class="grid">${s.params.map(p => `<label>${esc(nm(p.name))} <small>${ltr(p.min + '–' + p.max)}</small><input id="op-${esc(p.key)}" type="number" inputmode="decimal" min="${p.min}" max="${p.max}" step="any" value="${p.value}" required></label>`).join('')}</div><button class="btn main">${t('שמירת ההורדות')}</button></form>`;
}
function photosOut() {
  if (own.tab !== 'photos' || !$('#otab')) return; const ps = own.photos;
  $('#otab').innerHTML = `<div class="panel"><div class="sec-h"><h2>${t('גלריית העבודות')}</h2><label class="btn main upl">${t('הוספת תמונות')}<input id="ophotos" class="vh" type="file" accept="image/*" multiple></label></div><p class="muted" id="oup">${t('אפשר לבחור כמה תמונות מהגלריה בטלפון. מיקום ופרטי מצלמה נמחקים בשרת.')}</p>
  <div>${ps.map((p, i) => `<div class="prow"><div>${pic(p.key, '7rem', p.w, p.h) || '<img alt="">'}${p.published === false ? `<span class="tag">${t('מוסתר')}</span>` : ''}</div><div style="display:grid;gap:var(--s2)"><div class="caps">${['עברית', 'العربية', 'English'].map((l, k) => `<label>${l}<input id="og-${i}-${k}" maxlength="200" dir="${k === 2 ? 'ltr' : 'rtl'}" value="${esc((Array.isArray(p.caption) && p.caption[k]) || '')}"></label>`).join('')}</div>
  <div class="row"><label class="toggle"><input id="ogp-${i}" type="checkbox" ${p.published !== false ? 'checked' : ''}>${t('מוצג באתר')}</label><button class="btn sm" data-a="ogsave" data-v="${i}">${t('שמירה')}</button><button class="btn sm" data-a="ogmove" data-v="${i}|-1" aria-label="${t('למעלה')}" ${i ? '' : 'disabled'}>↑</button><button class="btn sm" data-a="ogmove" data-v="${i}|1" aria-label="${t('למטה')}" ${i < ps.length - 1 ? '' : 'disabled'}>↓</button><button class="link" data-a="ogdel" data-v="${i}">${t('מחיקה')}</button></div></div></div>`).join('') || `<div class="empty"><h2>${t('עוד אין תמונות')}</h2><p>${t('צלמו עבודה גמורה והעלו אותה מכאן.')}</p></div>`}</div></div>`;
}
/* the server takes jpeg/png/webp only: anything else (HEIC from iPhone) is redrawn to JPEG, max 4000 px */
async function asUpload(f) {
  if (/^image\/(jpeg|png|webp)$/.test(f.type)) return f;
  const url = URL.createObjectURL(f), im = new Image();
  try { im.src = url; await im.decode(); const k = Math.min(1, 4000 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .9)); return b && new File([b], 'photo.jpg', { type: 'image/jpeg' }); }
  catch { return null; } finally { URL.revokeObjectURL(url); }
}
async function upload(files) {
  let skipped = 0; if (!own.photos && !(await oget('/api/owner/gallery', 'photos', d => Array.isArray(d) ? d : d?.photos))) return;
  for (const [k, f0] of files.entries()) {
    const el = $('#oup'); if (el) el.textContent = `${t('מעלה')} ${k + 1} / ${files.length}…`;
    const f = f0.size <= 15e6 ? await asUpload(f0) : null; if (!f || f.size > 15e6) { skipped++; continue; }
    const fd = new FormData(); fd.append('photo', f); fd.append('caption', JSON.stringify(['', '', '']));
    const r = await owrite('/api/owner/gallery', 'POST', fd, { timeout: 120000 });
    if (!r.ok) break; if (r.data && okKey(r.data.key)) own.photos.push(r.data);
  }
  if (skipped) toast(t('חלק מהקבצים דולגו: רק תמונות עד 15MB.'));
  gal = null; if (own.tab === 'home') { own.tab = 'photos'; ownerOut(); } else photosOut();
}
/* call after sload(): a job may use one of his series (sys "s-…"); { gone: true } when that series was deleted */
const sanitizeJob = j => {
  const x = j?.inputs, my = typeof x?.sys === 'string' && /^s-[a-z0-9-]{1,40}$/.test(x.sys), s = my ? mySeries(x.sys) : C.systems.find(k => k.id === x?.sys), num = (v, lo, hi) => v !== null && v !== '' && Number.isFinite(+v) && +v >= lo && +v <= hi ? +v : null;
  if (!s) return my ? { gone: true } : null;
  const w = num(x.w, 1, 20000), h = num(x.h, 1, 20000); if (!w || !h) return null;
  const params = {}; for (const p of s.params || []) { const v = num(x.params?.[p.key], p.min, p.max); if (v != null) params[p.key] = v; }
  return { cut: { sys: s.id, w: Math.round(w), h: Math.round(h), panels: s.panels.includes(+x.panels) ? +x.panels : s.defaultPanels || s.panels[0], qty: Math.floor(num(x.qty, 1, 999) || 1) }, params, bar: { barLen: num(typeof x.bar === 'object' ? x.bar?.barLen : x.bar, 100, 20000) || def.bar.barLen, kerf: num(x.bar?.kerf, 0, 20) ?? def.bar.kerf, trim: num(x.bar?.trim, 0, 500) ?? def.bar.trim }, color: C.colors.some(c => c.id === x.color) ? x.color : S.color };
};
Object.assign(act, {
  ar: v => { const i = C.items.find(x => x.id === v); if (!i) return; const own2 = i.system && i.system === S.cut.sys; arOpen(i, own2 ? S.cut.w : 1200, own2 ? S.cut.h : 1400, color().hex); },
  ojar: async id => {
    const r = await api(`/api/owner/jobs/${enc(id)}`); if (r.ok) await sload(); const j = r.ok && sanitizeJob(r.data); if (j?.gone) return toast(t('הסדרה של העבודה הזאת נמחקה.')); if (!j) return toast(errMsg(r.error));
    const my = mySeries(j.cut.sys), s2 = my || C.systems.find(x => x.id === j.cut.sys), kind = s2.kind, draw = { shower: 'shower-front' }[kind] || kind;
    // his series has no 3D model of its own: use a catalogue item of the same kind, else a generic one
    const it = (my ? C.items.find(i => C.systems.find(k => k.id === i.system)?.kind === kind) || C.items.find(i => DKIND[i.draw] === kind) : C.items.find(i => i.system === s2.id)) || { id: s2.id, cat: 'windows', name: my ? [my.name, my.name, my.name] : s2.name, desc: ['', '', ''], draw, system: my ? null : s2.id };
    arOpen(it, j.cut.w, j.cut.h, (C.colors.find(c => c.id === j.color) || color()).hex);
  },
  lb: v => lightbox(+v), lbgo: v => lightbox(lbi + +v), lbshut: () => $('#lb').close(),
  oresend: async () => { if (Date.now() < own.until) return; const r = await api('/api/auth/start', { method: 'POST', body: { phone: own.phone, channel: own.ch } }); own.msg = r.ok ? '' : errMsg(r.error); if (r.ok) { own.until = Date.now() + 60000; toast(t('קוד חדש נשלח')); } ownerOut(); },
  oretry: () => { own.me = null; render(); }, och: v => { own.ch = v; press('och', v); }, oback: () => { own.step = 'phone'; own.msg = ''; ownerOut(); },
  otab: v => { own.tab = v; history.replaceState(null, '', '#owner/' + v); ownerOut(); shell(); }, ofilter: v => { own.f = v; leadsOut(); },
  ologout: async () => { await api('/api/auth/logout', { method: 'POST' }); Object.assign(own, { me: null, step: 'phone', leads: null, jobs: null, items: null, photos: null, series: null, quotes: null, sed: null, qed: null, sdirty: false, qdirty: false }); render(); },
  ostatus: async v => { const [id, st] = v.split('|'), l = own.leads.find(x => String(x.id) === id); if (!l || l.status === st) return; const old = l.status; l.status = st; leadsOut(); if (!(await owrite(`/api/owner/leads/${enc(id)}`, 'PATCH', { status: st })).ok) { l.status = old; leadsOut(); } },
  ojopen: async id => { const r = await api(`/api/owner/jobs/${enc(id)}`); if (r.ok) await sload(); const j = r.ok && sanitizeJob(r.data); if (j?.gone) return toast(t('הסדרה של העבודה הזאת נמחקה.')); if (!j) return toast(errMsg(r.error)); S.cut = j.cut; if (!mySeries(j.cut.sys)) S.params[j.cut.sys] = j.params; S.bar = j.bar; S.color = j.color; save(); location.hash = 'cut'; toast(t('העבודה נפתחה')); },
  ojdel: async id => { if (!confirm(t('למחוק את העבודה?'))) return; if ((await owrite(`/api/owner/jobs/${enc(id)}`, 'DELETE')).ok) { own.jobs = own.jobs.filter(j => String(j.id) !== id); jobsOut(); } },
  oisave: async v => {
    const { i, on } = itemRows()[+v], pr = $('#oi-p-' + v).value, img = own.imgs[i.id] || i.img;
    const body = { id: i.id, cat: i.cat, code: i.code ?? null, name: i.name, desc: i.desc, dims: i.dims ?? null, barLen: i.barLen ?? null, price: pr === '' ? null : Math.round(Math.max(0, +pr) * 100) / 100, img: okKey(img) ? img : null, draw: i.draw, system: i.system ?? null, verified: !!i.verified, sort: Number.isFinite(+i.sort) && i.sort !== null ? +i.sort : +v, published: $('#oi-v-' + v).checked };
    if ((await owrite(on ? `/api/owner/items/${enc(i.id)}` : '/api/owner/items', on ? 'PUT' : 'POST', body)).ok) { own.items = [...(own.items || []).filter(x => x.id !== i.id), body]; delete own.imgs[i.id]; toast(t('נשמר')); view() === 'catalog' ? ownerItems() : itemsOut(); }
  },
  ogsave: async v => { const p = own.photos[+v], caption = [0, 1, 2].map(k => $(`#og-${v}-${k}`).value.trim().slice(0, 200)), published = $('#ogp-' + v).checked; if ((await owrite(`/api/owner/gallery/${enc(p.id)}`, 'PATCH', { caption, published })).ok) { Object.assign(p, { caption, published }); gal = null; toast(t('נשמר')); photosOut(); } },
  ogmove: async v => { const [i, d] = v.split('|').map(Number), ps = own.photos, j = i + d; if (j < 0 || j >= ps.length) return; [ps[i], ps[j]] = [ps[j], ps[i]]; photosOut(); for (const [k, p] of ps.entries()) if (p.sort !== k + 1) { p.sort = k + 1; await owrite(`/api/owner/gallery/${enc(p.id)}`, 'PATCH', { sort: k + 1 }); } gal = null; },
  ogdel: async v => { const p = own.photos[+v]; if (!confirm(t('למחוק את התמונה לצמיתות?'))) return; if ((await owrite(`/api/owner/gallery/${enc(p.id)}`, 'DELETE')).ok) { own.photos.splice(+v, 1); gal = null; photosOut(); } }
});
document.addEventListener('change', async e => {
  const id = e.target.id;
  if (id === 'ophotos') { const f = [...e.target.files]; e.target.value = ''; if (f.length) upload(f); }
  else if (id === 'osys') { own.psys = e.target.value; itemsOut(); }
  else if (/^oi-f-\d+$/.test(id)) { const n = +id.slice(5), f = e.target.files[0] && await asUpload(e.target.files[0]); e.target.value = ''; if (!f || f.size > 15e6) return toast(errMsg('bad_image')); const fd = new FormData(); fd.append('photo', f); const r = await owrite('/api/owner/upload-item-photo', 'POST', fd, { timeout: 120000 }); if (r.ok && okKey(r.data?.key)) { own.imgs[itemRows()[n].i.id] = r.data.key; view() === 'catalog' ? ownerItems() : itemsOut(); toast(t('התמונה עלתה. לחצו שמירה.')); } }
});
document.addEventListener('submit', async e => {
  const id = e.target.id;
  if (id === 'ologin') {
    own.msg = ''; const b = e.target.querySelector('.btn.main'); b.disabled = true;
    if (own.step === 'phone') { own.phone = $('#o-phone').value.trim(); if (!/^[\d+\- ]{7,20}$/.test(own.phone)) own.msg = t('מספר טלפון לא תקין'); else { const r = await api('/api/auth/start', { method: 'POST', body: { phone: own.phone, channel: own.ch } }); if (r.ok) { own.step = 'code'; own.until = Date.now() + 60000; } else own.msg = errMsg(r.error); } }
    else { const r = await api('/api/auth/verify', { method: 'POST', body: { phone: own.phone, code: $('#o-code').value.replace(/\D/g, '') } }); if (r.ok && r.data?.owner) { own.me = { ...own.me, owner: true }; own.step = 'phone'; own.tab = 'home'; history.replaceState(null, '', '#owner/home'); render(); return; } else own.msg = errMsg(r.error); }
    ownerOut();
  } else if (id === 'ojob') {
    const { r, plan } = compute(); if (!r.ok) return;
    const body = { title: $('#oj-title').value.trim().slice(0, 120), client: $('#oj-client').value.trim().slice(0, 120), notes: $('#oj-notes').value.slice(0, 4000), inputs: { ...S.cut, params: mySeries(S.cut.sys) ? {} : S.params[S.cut.sys] || {}, bar: { barLen: +S.bar.barLen || def.bar.barLen, kerf: +S.bar.kerf || 0, trim: +S.bar.trim || 0 }, color: S.color } /* bar keeps blade width and end trim */, plan: { groups: plan }, quote: cost() };
    if (!body.title) return; const q = await owrite('/api/owner/jobs', 'POST', body);
    if (q.ok) { own.jobs = [{ id: q.data?.id, title: body.title, client: body.client, updated_at: new Date().toISOString() }, ...own.jobs]; toast(t('העבודה נשמרה')); jobsOut(); }
  } else if (id === 'oparams') {
    const s = C.systems.find(x => x.id === own.psys) || C.systems[0], body = {};
    for (const p of s.params) { const v = +$('#op-' + p.key).value; if (!(v >= p.min && v <= p.max)) return toast(`${nm(p.name)}: ${p.min}–${p.max}`); body[p.key] = v; }
    if ((await owrite(`/api/owner/params/${enc(s.id)}`, 'PUT', body)).ok) { for (const p of s.params) p.value = body[p.key]; toast(t('נשמר')); }
  }
});
document.addEventListener('input', e => { if (e.target.id === 'o-code') { const d = e.target.value.replace(/\D/g, '').slice(0, 6); if (d !== e.target.value) e.target.value = d; if (d.length === 6) $('#ologin').requestSubmit(); return; } if (e.target.id === 'oiq') { const q = norm(e.target.value.trim()); document.querySelectorAll('#oitems .orow').forEach(r => r.hidden = !!q && !r.dataset.q.includes(q)); } });

/* ---- owner: series & deductions (#owner/series) and client quotes (#owner/quotes). Data contract: SERIES.md ---- */
const SKINDS = [['sliding', 'הזזה'], ['casement', 'ציר'], ['fixed', 'קבוע'], ['door', 'דלת'], ['tilt', 'דריי-קיפ'], ['shower', 'מקלחון']];
const QKINDS = [...SKINDS, ['shutter', 'תריס'], ['special', 'מיוחד']];
const TRK = [2, 2.5, 3, 4, 5], PERS = ['1', '2', '3', '4', 'n', '2n', 'n-1'];
const MODES = [['sub', 'מידה פחות הורדה'], ['subdiv', 'מורידים ואז מחלקים לכנפיים'], ['divsub', 'מחלקים לכנפיים ואז מורידים']];
const kindL = k => t((QKINDS.find(x => x[0] === k) || ['', 'מיוחד'])[1]);
const sload = () => oget('/api/owner/series', 'series', d => d?.series);
const mySeries = id => typeof id === 'string' && (own.series || []).find(x => x.id === id);
const getP = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const setP = (o, p, v) => { const ks = p.split('.'), k = ks.pop(), x = ks.reduce((a, j) => a?.[j], o); if (x && typeof x === 'object') x[k] = v; };
/* sample rows translated from the catalog.js sample systems at their default values (exact for the first panel count only). Placeholders until he types his own numbers. */
const TPL = {
  sliding: { panels: [2, 3, 4], parts: [['משקוף עליון', 'W', 'sub', 10, '1', '45'], ['משקוף תחתון', 'W', 'sub', 10, '1', '45'], ['משקוף צד', 'H', 'sub', 10, '2', '45'], ['כנף אופקי', 'W', 'subdiv', 50, '2n', '45'], ['כנף אנכי', 'H', 'sub', 110, '2n', '45']], glass: [['זכוכית כנף', ['W', 'divsub', 115], ['H', 'sub', 200], 'n']], hw: [['גלגלים', 2, 'n', 'pcs'], ['ידית / סגר', 1, '1', 'pcs']] },
  casement: { panels: [1, 2, 3], parts: [['משקוף אופקי', 'W', 'sub', 10, '2', '45'], ['משקוף אנכי', 'H', 'sub', 10, '2', '45'], ['חלוקה אנכית', 'H', 'sub', 110, 'n-1', '90'], ['כנף אופקי', 'W', 'subdiv', 94, '2n', '45'], ['כנף אנכי', 'H', 'sub', 94, '2n', '45'], ['סרגל זיגוג אופקי', 'W', 'subdiv', 214, '2n', '90'], ['סרגל זיגוג אנכי', 'H', 'sub', 254, '2n', '90']], glass: [['זכוכית כנף', ['W', 'subdiv', 234], ['H', 'sub', 234], 'n']], hw: [['צירים', 2, 'n', 'pcs'], ['ידית', 1, 'n', 'pcs']] },
  fixed: { panels: [1, 2, 3], parts: [['משקוף אופקי', 'W', 'sub', 10, '2', '45'], ['משקוף אנכי', 'H', 'sub', 10, '2', '45'], ['חלוקה אנכית', 'H', 'sub', 110, 'n-1', '90'], ['סרגל זיגוג אופקי', 'W', 'subdiv', 110, '2n', '90'], ['סרגל זיגוג אנכי', 'H', 'sub', 150, '2n', '90']], glass: [['זכוכית קבועה', ['W', 'subdiv', 130], ['H', 'sub', 130], 'n']], hw: [] },
  shower: { panels: [2, 3], parts: [['פרופיל קיר', 'H', 'sub', 3, '2', '90'], ['מסילה עליונה', 'W', 'sub', 56, '1', '90'], ['סף תחתון', 'W', 'sub', 56, '1', '90']], glass: [['זכוכית מחוסמת', ['W', 'subdiv', -4], ['H', 'sub', 63], 'n']], hw: [['גלגלים', 2, '1', 'pcs'], ['ידית', 1, '1', 'pcs']] }
};
TPL.door = TPL.tilt = TPL.casement;
const newPart = () => ({ name: '', code: '', base: 'W', mode: 'sub', ded: 0, per: '1', angle: '45' });
const newSeries = () => ({ name: '', supplier: '', kind: 'sliding', tracks: 2, panels: [2], verified: false, profiles: [], parts: [newPart()], glass: [], hardware: [], notes: '' });
const cntOf = (per, n) => ({ 1: 1, 2: 2, 3: 3, 4: 4, n, '2n': 2 * n, 'n-1': n - 1 })[per];
/* one row's formula in his terms with the test opening plugged in; same rule as AGEngine.calcSeries (floor: a piece is never longer) */
function fmla(row, W, H, n) {
  const b = row.base === 'H' ? H : W, d = +row.ded || 0, sg = d < 0 ? '+' : '−', a = Math.abs(d), B = row.base === 'H' ? 'H' : 'W';
  const L = row.mode === 'subdiv' ? (b - d) / n : row.mode === 'divsub' ? b / n - d : b - d;
  const f = (x, nn) => row.mode === 'subdiv' ? `(${x} ${sg} ${a}) ÷ ${nn}` : row.mode === 'divsub' ? `${x} ÷ ${nn} ${sg} ${a}` : `${x} ${sg} ${a}`;
  return { L: Math.floor(L + 1e-9), sym: f(B, 'n'), num: f(b, n) };
}
const sTest = () => { const s = own.sed, st = own.stest; if (!s.panels.includes(st.n)) st.n = s.panels[0] || 1; return st; };
function partF(row) {
  const { w, h, n } = sTest(), f = fmla(row, w, h, n), c = cntOf(row.per, n), bad = !(f.L >= 1 && f.L <= 20000);
  return `<span class="fx${bad ? ' bad' : ''}" dir="ltr"><span>${esc(f.sym)}</span><span>→ ${esc(f.num)} =</span><b>${bad ? '—' : f.L}</b><small>${t('מ״מ')}</small><span>${c > 0 ? '×' + c : `<small>${t('לא נחתך')}</small>`}</span></span>`;
}
function glassF(g) {
  const { w, h, n } = sTest(), a = fmla(g.w, w, h, n), b = fmla(g.h, w, h, n), c = cntOf(g.per, n), bad = !(a.L >= 1 && b.L >= 1);
  return `<span class="fx${bad ? ' bad' : ''}" dir="ltr"><b>${bad ? '—' : a.L + ' × ' + b.L}</b><small>${t('מ״מ')}</small><span>×${Math.max(0, c)}</span></span>`;
}
const opts = (list, v) => list.map(([k, l]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${l}</option>`).join('');
const fld = (l, attrs, cls = '') => `<label class="${cls}">${l}<input ${attrs}></label>`;
const P = (b, p, ty, v, extra = '') => `data-b="${b}" data-p="${esc(p)}" data-t="${ty}" value="${esc(v ?? '')}" ${extra}`;
const perOpts = v => opts(PERS.map(k => [k, k === 'n-1' ? 'n−1' : k]), v);
const dimRow = (g, i, k) => `<div class="drow"><span>${t(k === 'w' ? 'רוחב זכוכית' : 'גובה זכוכית')}</span><select data-b="sed" data-p="glass.${i}.${k}.base" data-t="s" aria-label="${t('מידת בסיס')}">${opts([['W', 'W'], ['H', 'H']], g[k].base)}</select><select data-b="sed" data-p="glass.${i}.${k}.mode" data-t="s" aria-label="${t('חישוב')}">${opts(MODES.map(([m, l]) => [m, t(l)]), g[k].mode)}</select><input type="number" inputmode="decimal" step="any" ${P('sed', `glass.${i}.${k}.ded`, 'n', g[k].ded)} aria-label="${t('הורדה (מ״מ)')}"></div>`;

function seriesOut() {
  if (own.tab !== 'series' || !$('#otab')) return;
  if (own.sed) return sedOut();
  const L0 = own.series;
  $('#otab').innerHTML = `<div class="sec-h"><div><h2>${t('סדרות והורדות')}</h2><p class="muted">${t('הפרופילים וההורדות שלך לכל סדרה. משמש את רשימת החיתוך ואת הצעות המחיר. רק הפרופילים שסימנת כציבוריים מוצגים ללקוחות.')}</p></div><button class="btn main" data-a="snew">+ ${t('סדרה חדשה')}</button></div>
  <div class="cards scards">${L0.map(s => `<button class="card scard x" data-a="sopen" data-v="${esc(s.id)}"><div class="top"><b class="mono">${esc(s.name)}</b>${s.verified ? `<span class="st ok">${t('מאומת')}</span>` : `<span class="st new">${t('לא מאומת')}</span>`}</div><small>${[s.supplier && esc(s.supplier), kindL(s.kind), s.kind === 'sliding' && s.tracks ? ltr(esc(s.tracks)) + ' ' + t('מסילות') : '', ltr(esc((s.panels || []).join('/'))) + ' ' + t('כנפיים')].filter(Boolean).join(' · ')}</small><small>${ltr(String((s.profiles || []).length))} ${t('פרופילים')} · ${ltr(String((s.parts || []).length))} ${t('חלקים')}</small></button>`).join('') || `<div class="empty"><h2>${t('עוד אין סדרות')}</h2><p>${t('הוסף סדרה, למשל 7000 או 1700, עם הפרופילים וההורדות שלך.')}</p><button class="btn main" data-a="snew">+ ${t('סדרה חדשה')}</button></div>`}</div>`;
}
function sedOut() {
  const s = own.sed, st = sTest(), codes = s.profiles.map(p => p.code).filter(Boolean), sl = s.kind === 'sliding';
  $('#otab').innerHTML = `<div class="sed">
  <div class="sec-h"><button class="link" data-a="sback">← ${t('כל הסדרות')}</button><button class="btn main" data-a="ssave">${t('שמירת הסדרה')}</button></div>
  ${s.tpl ? `<p class="note">${t('הוכנסו שורות מתבנית לדוגמה. אלה לא המספרים שלך: החלף כל הורדה במספר מהקטלוג של הספק לפני עבודה.')}</p>` : ''}
  <section class="panel"><h2>${t('פרטי הסדרה')}</h2><div class="pair">${fld(t('שם הסדרה'), `${P('sed', 'name', 's', s.name)} maxlength="40" placeholder="7000" dir="auto"`)}${fld(t('ספק'), `${P('sed', 'supplier', 's', s.supplier)} maxlength="60" dir="auto"`)}</div>
  <div class="fgrp"><small>${t('סוג')}</small><div class="chips" role="group">${SKINDS.map(([k, l]) => `<button type="button" data-a="skind" data-v="${k}" aria-pressed="${s.kind === k}">${t(l)}</button>`).join('')}</div></div>
  ${sl ? `<div class="fgrp"><small>${t('מסילות')}</small><div class="chips" role="group">${TRK.map(k => `<button type="button" data-a="strk" data-v="${k}" aria-pressed="${s.tracks === k}">${ltr(k === 2.5 ? '2½' : k)}</button>`).join('')}</div></div>` : ''}
  <div class="fgrp"><small>${t('מספר כנפיים אפשרי')}</small><div class="chips" role="group">${[1, 2, 3, 4, 5, 6, 7, 8].map(k => `<button type="button" data-a="span" data-v="${k}" aria-pressed="${s.panels.includes(k)}">${ltr(k)}</button>`).join('')}</div></div>
  <div class="row"><button class="btn sm" data-a="stpl">${t('להתחיל מתבנית')}</button><small>${t('ממלא שורות לדוגמה מאותו סוג. להחליף במספרים שלך.')}</small></div></section>

  <section class="panel"><div class="sec-h"><h2>${t('פרופילים')}</h2><button class="btn sm" data-a="sadd" data-v="profiles">+ ${t('פרופיל')}</button></div><p class="muted">${t('מק״ט, שם ואורך מוט. תמונת חתך וסימון "ציבורי" מציגים את הפרופיל בקטלוג ובהצעות המחיר.')}</p>
  <div class="srows">${s.profiles.map((p, i) => `<div class="srow prof"><label class="pimg" title="${t('תמונת חתך')}">${okKey(p.img) ? pic(p.img, '5rem') : draw('profile-frame', '#9aa0a5')}<span class="vh">${t('תמונת חתך')}</span><input id="sp-f-${i}" class="vh" type="file" accept="image/*"></label>
    ${fld(t('מק״ט'), `${P('sed', `profiles.${i}.code`, 's', p.code)} maxlength="20" dir="ltr" class="mono"`)}${fld(t('שם'), `${P('sed', `profiles.${i}.name`, 's', p.name)} maxlength="60" dir="auto"`)}${fld(t('אורך מוט (מ׳)'), `type="number" inputmode="decimal" step="0.1" min="1" max="7.5" ${P('sed', `profiles.${i}.barLen`, 'm', p.barLen ? p.barLen / 1000 : '')} class="mono"`)}
    <label class="toggle"><input type="checkbox" data-b="sed" data-p="profiles.${i}.public" data-t="b" ${p.public ? 'checked' : ''}>${t('ציבורי')}</label><button class="link danger" data-a="sdel" data-v="profiles|${i}">${t('מחיקה')}</button></div>`).join('') || `<p class="muted">${t('עוד אין פרופילים בסדרה.')}</p>`}</div></section>

  <section class="panel"><div class="sec-h"><h2>${t('חלקים והורדות')}</h2><button class="btn sm" data-a="sadd" data-v="parts">+ ${t('חלק')}</button></div>
  <div class="stest"><b>${t('פתח לבדיקה')}</b><label>${t('רוחב')} (${t('ס״מ')})<input type="number" inputmode="decimal" step="any" id="st-w" value="${cm(st.w)}" class="mono"></label><label>${t('גובה')} (${t('ס״מ')})<input type="number" inputmode="decimal" step="any" id="st-h" value="${cm(st.h)}" class="mono"></label><label>${t('כנפיים')} (n)<select id="st-n">${s.panels.map(k => `<option ${k === st.n ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div>
  <details class="howto"><summary>${t('איך כותבים הורדה?')}</summary><ul><li>${t('מידה פחות הורדה: אורך = מידה − הורדה. למשל משקוף: W − 10.')}</li><li>${t('מורידים ואז מחלקים: אורך = (מידה − הורדה) ÷ מספר כנפיים.')}</li><li>${t('מחלקים ואז מורידים: אורך = מידה ÷ מספר כנפיים − הורדה.')}</li><li>${t('הורדה שלילית מוסיפה למידה. W ו־H הם מידות הפתח כפי שנמדדו.')}</li></ul></details>
  <div class="srows">${s.parts.map((p, i) => `<div class="srow part"><div class="sgrid">${fld(t('שם החלק'), `${P('sed', `parts.${i}.name`, 's', p.name)} maxlength="80" dir="auto"`, 'wide')}
    <label>${t('פרופיל')}<select data-b="sed" data-p="parts.${i}.code" data-t="s">${opts([['', '—'], ...codes.map(c => [c, esc(c)])], p.code)}${p.code && !codes.includes(p.code) ? `<option selected value="${esc(p.code)}">${esc(p.code)}</option>` : ''}</select></label>
    <label>${t('מידת בסיס')}<select data-b="sed" data-p="parts.${i}.base" data-t="s">${opts([['W', t('רוחב') + ' W'], ['H', t('גובה') + ' H']], p.base)}</select></label>
    <label class="wide">${t('חישוב')}<select data-b="sed" data-p="parts.${i}.mode" data-t="s">${opts(MODES.map(([m, l]) => [m, t(l)]), p.mode)}</select></label>
    ${fld(t('הורדה (מ״מ)'), `type="number" inputmode="decimal" step="any" ${P('sed', `parts.${i}.ded`, 'n', p.ded)} class="mono"`)}
    <label>${t('יחידות')}<select data-b="sed" data-p="parts.${i}.per" data-t="s">${perOpts(p.per)}</select></label>
    <label>${t('זווית')}<select data-b="sed" data-p="parts.${i}.angle" data-t="s">${opts([['45', '45°'], ['90', '90°']], p.angle)}</select></label></div>
    <div class="srow-f"><output id="sf-p-${i}">${partF(p)}</output><button class="link danger" data-a="sdel" data-v="parts|${i}">${t('מחיקה')}</button></div></div>`).join('')}</div></section>

  <section class="panel"><div class="sec-h"><h2>${t('זכוכית')}</h2><button class="btn sm" data-a="sadd" data-v="glass">+ ${t('זכוכית')}</button></div>
  <div class="srows">${s.glass.map((g, i) => `<div class="srow"><div class="sgrid">${fld(t('שם'), `${P('sed', `glass.${i}.name`, 's', g.name)} maxlength="80" dir="auto"`, 'wide')}<label>${t('יחידות')}<select data-b="sed" data-p="glass.${i}.per" data-t="s">${perOpts(g.per)}</select></label></div>${dimRow(g, i, 'w')}${dimRow(g, i, 'h')}
    <div class="srow-f"><output id="sf-g-${i}">${glassF(g)}</output><button class="link danger" data-a="sdel" data-v="glass|${i}">${t('מחיקה')}</button></div></div>`).join('') || `<p class="muted">${t('אין שורות זכוכית.')}</p>`}</div></section>

  <section class="panel"><div class="sec-h"><h2>${t('פרזול')}</h2><button class="btn sm" data-a="sadd" data-v="hardware">+ ${t('פריט')}</button></div>
  <div class="srows">${s.hardware.map((h, i) => `<div class="srow"><div class="sgrid">${fld(t('שם'), `${P('sed', `hardware.${i}.name`, 's', h.name)} maxlength="80" dir="auto"`, 'wide')}${fld(t('כמות'), `type="number" inputmode="decimal" step="any" min="0" ${P('sed', `hardware.${i}.qty`, 'n', h.qty)} class="mono"`)}<label>${t('לכל')}<select data-b="sed" data-p="hardware.${i}.per" data-t="s">${opts([['1', t('יחידה')], ['n', t('כנף')]], h.per)}</select></label><label>${t('יחידת מידה')}<select data-b="sed" data-p="hardware.${i}.unit" data-t="s">${opts([['pcs', t('יח׳')], ['m', t('מ׳')]], h.unit)}</select></label></div><div class="srow-f"><span></span><button class="link danger" data-a="sdel" data-v="hardware|${i}">${t('מחיקה')}</button></div></div>`).join('') || `<p class="muted">${t('אין פרזול.')}</p>`}</div></section>

  <section class="panel"><label>${t('הערות')}<textarea rows="3" maxlength="1000" data-b="sed" data-p="notes" data-t="s" dir="auto">${esc(s.notes)}</textarea></label>
  <label class="toggle"><input type="checkbox" data-b="sed" data-p="verified" data-t="b" ${s.verified ? 'checked' : ''}>${t('נבדק על יחידה אמיתית')}</label><small>${t('כל עוד לא סומן, רשימת החיתוך תציג אזהרה.')}</small>
  <div class="row" style="justify-content:space-between"><button class="btn main" data-a="ssave">${t('שמירת הסדרה')}</button>${s.id ? `<button class="link danger" data-a="sdelete">${t('מחיקת הסדרה')}</button>` : ''}</div></section></div>`;
}
function sCodes() {
  const codes = own.sed.profiles.map(p => p.code).filter(Boolean);
  document.querySelectorAll('.sed select[data-p$=".code"]').forEach(sel => { const v = getP(own.sed, sel.dataset.p) || ''; sel.innerHTML = opts([['', '—'], ...codes.map(c => [c, esc(c)])], v) + (v && !codes.includes(v) ? `<option selected value="${esc(v)}">${esc(v)}</option>` : ''); });
}
function sedLive() {
  const s = own.sed; if (!s || !$('.sed')) return;
  s.parts.forEach((p, i) => { const o = $('#sf-p-' + i); if (o) o.innerHTML = partF(p); });
  s.glass.forEach((g, i) => { const o = $('#sf-g-' + i); if (o) o.innerHTML = glassF(g); });
}
/* clear messages before the server's generic "invalid" */
function sCheck(s) {
  if (!String(s.name).trim()) return t('חסר שם לסדרה.');
  if (!s.panels.length) return t('יש לבחור לפחות מספר כנפיים אחד.');
  const codes = s.profiles.map(p => String(p.code).trim());
  if (s.profiles.some(p => !String(p.name).trim()) || codes.some(c => !/^[A-Za-z0-9 ./-]{1,20}$/.test(c))) return t('לכל פרופיל צריך מק״ט (אותיות לועזיות, ספרות, נקודה, מקף) ושם.');
  if (new Set(codes).size !== codes.length) return t('יש מק״ט כפול בפרופילים.');
  if (s.profiles.some(p => !(p.barLen >= 1000 && p.barLen <= 7500))) return t('אורך מוט בין 1 ל־7.5 מ׳.');
  const ded = d => typeof d === 'number' && d >= -1000 && d <= 1000;
  if (!s.parts.length || s.parts.some(p => !String(p.name).trim() || !ded(p.ded))) return t('לכל חלק צריך שם והורדה בין −1000 ל־1000 מ״מ.');
  if (s.glass.some(g => !String(g.name).trim() || !ded(g.w.ded) || !ded(g.h.ded))) return t('לכל שורת זכוכית צריך שם והורדות תקינות.');
  if (s.hardware.some(h => !String(h.name).trim() || !(h.qty >= 0))) return t('לכל פריט פרזול צריך שם וכמות.');
  return '';
}
const sBody = s => ({ name: s.name.trim(), supplier: String(s.supplier || '').trim(), kind: s.kind, tracks: s.kind === 'sliding' ? s.tracks || 2 : null, panels: s.panels, verified: !!s.verified,
  profiles: s.profiles.map(p => ({ code: String(p.code).trim(), name: String(p.name).trim(), barLen: p.barLen, img: okKey(p.img) ? p.img : null, public: !!p.public })),
  parts: s.parts.map(p => ({ ...p, name: p.name.trim(), code: p.code || '' })), glass: s.glass, hardware: s.hardware, notes: String(s.notes || '') });
const sEdit = s => { own.sed = structuredClone(s); own.sdirty = false; own.stest = { w: 2000, h: 1800, n: s.panels?.[0] || 1 }; };
const leave = k => !own[k] || confirm(t('יש שינויים שלא נשמרו. לצאת בלי לשמור?'));

/* ---- quotes ---- */
const QD = {
  he: { title: 'כתב כמויות לעבודות אלומיניום', sub: ['בקשה להצעת מחיר', 'הצעת מחיר'], notes: 'כל המידות בסנטימטרים. תוספת 30 בגובה היא עבור ארגז התריס.', color: 'צבע איירון - גוון לבחירה',
    terms: ['המחירים כוללים מדידה, ייצור, הובלה, הרכבה וזגוג', 'הרכבת המוצרים בגמר עבודות צבע, סיוד, טיח חוץ ופנים', 'חשמל, אמצעי הרמה ושטח אחסון, יועמדו לרשותנו ע״י המזמין', 'המחירים צמודים לעליית מחירי האלומיניום', 'המחירים כוללים משקופים עיוורים', 'המחירים אינם כוללים עבודות מנוף במידת הצורך'],
    glass: ['טריפלקס שקוף 4+4', 'טריפלקס חלבית 4+4', 'מחוסמת 6', 'בידודית'], shutter: 'תריס גלילה - תריס אור F.IRON 61' },
  ar: { title: 'جدول كميات لأعمال الألمنيوم', sub: ['طلب عرض سعر', 'عرض سعر'], notes: 'كل المقاسات بالسنتيمتر. إضافة 30 في الارتفاع هي لعلبة الأباجور.', color: 'لون أيرون - درجة حسب الاختيار',
    terms: ['الأسعار تشمل القياس، التصنيع، النقل، التركيب والتزجيج', 'التركيب بعد انتهاء أعمال الدهان والتبييض واللياسة الخارجية والداخلية', 'الكهرباء ووسائل الرفع ومساحة التخزين يوفّرها صاحب العمل', 'الأسعار مرتبطة بارتفاع أسعار الألمنيوم', 'الأسعار تشمل الحلوق العمياء', 'الأسعار لا تشمل أعمال الرافعة عند الحاجة'],
    glass: ['تريبلكس شفاف 4+4', 'تريبلكس حليبي 4+4', 'مقسّى 6', 'زجاج عازل (دبل)'], shutter: 'أباجور لفّ - F.IRON 61' },
  en: { title: 'Bill of quantities: aluminium works', sub: ['Request for quotation', 'Quotation'], notes: 'All sizes in centimetres. The extra 30 in height is for the roller-shutter box.', color: 'Iron colour - shade to choose',
    terms: ['Prices include measuring, manufacture, delivery, installation and glazing', 'Installation after painting, whitewash and inside and outside plaster are finished', 'Electricity, lifting equipment and storage space are provided by the client', 'Prices are linked to rises in the price of aluminium', 'Prices include sub-frames (blind frames)', 'Prices do not include crane work if needed'],
    glass: ['Clear laminated 4+4', 'Frosted laminated 4+4', 'Tempered 6', 'Double glazed'], shutter: 'Roller shutter - F.IRON 61' }
};
const DW = {
  he: { sliding: h => h >= 2000 ? 'דלת הזזה' : 'חלון הזזה', casement: () => 'חלון ציר', tilt: () => 'חלון דריי-קיפ', fixed: () => 'חלון קבוע', door: () => 'דלת', shower: () => 'מקלחון', shutter: () => 'תריס הזזה', special: () => 'מוצר מיוחד',
    one: 'כנף אחת', many: n => n + ' כנפיים', parts: n => n + ' חלקים', meet: ' נושק', net: '+רשת', tracks: n => n + ' מסילות', glass: 'זכוכית ', motor: 'עם מנוע', box: 'כולל ארגז סמוי ', fb: n => 'קבוע תחתון ' + n + ' ס״מ' },
  ar: { sliding: h => h >= 2000 ? 'باب سحّاب' : 'شباك سحّاب', casement: () => 'شباك مفصلي', tilt: () => 'شباك قلّاب (دريكيب)', fixed: () => 'شباك ثابت', door: () => 'باب', shower: () => 'كابينة دوش', shutter: () => 'أباجور سحّاب', special: () => 'منتج خاص',
    one: 'درفة واحدة', many: n => n + ' درف', parts: n => n + ' أقسام', meet: ' تلاقي', net: '+شبك', tracks: n => n + ' مسارات', glass: 'زجاج ', motor: 'مع موتور', box: 'يشمل علبة مخفية ', fb: n => 'ثابت سفلي ' + n + ' سم' },
  en: { sliding: h => h >= 2000 ? 'Sliding door' : 'Sliding window', casement: () => 'Casement window', tilt: () => 'Tilt & turn window', fixed: () => 'Fixed window', door: () => 'Door', shower: () => 'Shower', shutter: () => 'Sliding shutter', special: () => 'Special item',
    one: '1 panel', many: n => n + ' panels', parts: n => n + ' sections', meet: ' interlock', net: ' + net', tracks: n => n + ' tracks', glass: 'Glass: ', motor: 'With motor', box: 'Hidden box ', fb: n => 'Fixed bottom ' + n + ' cm' }
};
/* description in his style (the owner's example): name + panels + meeting/net + series, then glass, shutter, motor, box */
function genDesc(l, lang) {
  const D = DW[lang] || DW.he, n = +l.panels || 1, k = QKINDS.some(x => x[0] === l.kind) ? l.kind : 'special', sl = ['sliding', 'shutter'].includes(k);
  const pn = ['special', 'shower'].includes(k) ? '' : k === 'fixed' ? (n > 1 ? D.parts(n) : '') : n === 1 ? D.one : D.many(n);
  const first = [D[k](+l.h || 0), pn].filter(Boolean).join(' ') + (l.meeting && sl ? D.meet : '') + (l.net && sl ? D.net : '') + (l.seriesName ? ' ' + String(l.seriesName).trim() : '') + (sl && l.tracks > 2 ? ', ' + D.tracks(l.tracks) : '');
  const g = String(l.glass || '').trim(), bt = String(l.boxType || '').trim();
  return [first, +l.fixedBottom > 0 && ['casement', 'tilt'].includes(k) ? D.fb(cm(l.fixedBottom)) : '', g && (g.startsWith(D.glass.trim()) ? g : D.glass + g), String(l.shutter || '').trim(), l.motor ? D.motor : '', bt && D.box + bt].filter(Boolean).join('\n').slice(0, 600);
}
const newLine = i => ({ loc: '', itemNo: String(i + 1), seriesId: null, seriesName: '', kind: 'sliding', panels: 2, tracks: 2, fixedBottom: 0, w: null, h: null, box: 0, net: false, meeting: false, glass: '', shutter: '', motor: false, boxType: '', desc: '', qty: 1, price: 0 });
function newQuote() {
  const lang = S.lang, d = QD[lang] || QD.he;
  return { lang, status: 'draft', client: { name: '', phone: '', address: '' }, title: d.title, subtitle: d.sub[0], color: '', notes: d.notes, terms: [...d.terms], showPrices: true, vatPct: +S.prices.vatPct || 18, lines: [newLine(0)] };
}
const qEdit = q => { own.qed = q; q.lines.forEach(l => { l._ed = !!l.desc && l.desc !== genDesc(l, q.lang); }); own.qdirty = false; own.qcut = false; };
const qTotals = q => { const net = q.lines.reduce((a, l) => a + (+l.price || 0) * (+l.qty || 0), 0), vat = net * (+q.vatPct || 0) / 100; return { net, vat, total: net + vat }; };
const QST = [['draft', 'טיוטה'], ['sent', 'נשלח'], ['approved', 'אושר']];
const stChip = s => `<span class="st q-${QST.some(x => x[0] === s) ? s : 'draft'}">${t((QST.find(x => x[0] === s) || QST[0])[1])}</span>`;
const elevOk = () => typeof elevation === 'function';
const elevOf = (l, lang) => { try { return elevOk() && l.kind !== 'special' && +l.w > 0 && +l.h > 0 ? elevation({ kind: l.kind, panels: +l.panels || 1, tracks: l.tracks, w: +l.w, h: +l.h, box: +l.box || 0, net: !!l.net, meeting: !!l.meeting, fixedBottom: +l.fixedBottom || 0 }, { unit: 'cm', lang: lang || S.lang }) : ''; } catch { return ''; } };
/* context for quote.js: business header, his series (public profiles) and media URLs */
const qctx = () => ({ business: { name: (own.qed?.lang === 'en' ? '' : 'אלום גבר · ') + 'JR Aluminium', phone: PHONE, email: EMAIL }, logoSrc: 'assets/logo.jpg', series: own.series || [], profiles: C.profiles || [], media: k => okKey(k) ? media(k, 640) : '', elevation: elevOk() ? elevation : null, lang: own.qed?.lang || S.lang });

function quotesOut() {
  if (own.tab !== 'quotes' || !$('#otab')) return;
  if (own.qed) return qedOut();
  const L0 = own.quotes;
  $('#otab').innerHTML = `<div class="sec-h"><div><h2>${t('הצעות מחיר')}</h2><p class="muted">${t('כתב כמויות ללקוח עם שרטוט לכל פריט. נשלח כ־PDF בוואטסאפ.')}</p></div><button class="btn main" data-a="qnew">+ ${t('הצעה חדשה')}</button></div>
  <div class="cards">${L0.map(q => `<article class="card qcard"><div class="top"><b class="mono">${ltr(esc(q.number))}</b>${stChip(q.status)}<small>${esc(when(q.created_at))}</small></div><b>${esc(q.client) || `<span class="muted">${t('ללא שם לקוח')}</span>`}</b><small>${ltr(String(+q.lines || 0))} ${t('פריטים')}</small>${q.total != null && Number.isFinite(+q.total) ? `<b class="qsum">${money(q.total)}</b>` : ''}
  <div class="row"><button class="btn sm main" data-a="qopen" data-v="${esc(q.id)}">${t('פתיחה')}</button><div class="chips" role="group" aria-label="${t('סטטוס')}">${QST.map(([k, l]) => `<button data-a="qstatus" data-v="${esc(q.id)}|${k}" aria-pressed="${q.status === k}">${t(l)}</button>`).join('')}</div></div></article>`).join('') || `<div class="empty"><h2>${t('עוד אין הצעות מחיר')}</h2><p>${t('צור הצעה חדשה, הוסף פריטים במידות, ושלח ללקוח PDF.')}</p><button class="btn main" data-a="qnew">+ ${t('הצעה חדשה')}</button></div>`}</div>`;
}
function qLine(l, i, q) {
  const D = QD[q.lang] || QD.he, sl = ['sliding', 'shutter'].includes(l.kind), sp = l.kind === 'special', n = q.lines.length;
  return `<article class="qline" id="ql-${i}"><div class="qbar"><span class="qn mono">${ltr(String(i + 1).padStart(2, '0'))}</span><div class="row"><button class="btn sm" data-a="qmove" data-v="${i}|-1" aria-label="${t('למעלה')}" ${i ? '' : 'disabled'}>↑</button><button class="btn sm" data-a="qmove" data-v="${i}|1" aria-label="${t('למטה')}" ${i < n - 1 ? '' : 'disabled'}>↓</button><button class="btn sm" data-a="qdup" data-v="${i}">${t('שכפול')}</button><button class="link danger" data-a="qldel" data-v="${i}">${t('מחיקה')}</button></div></div>
  <div class="qcols"><div class="qf">
    <div class="sgrid">${fld(t('מס׳ פרט'), `${P('qed', `lines.${i}.itemNo`, 's', l.itemNo)} maxlength="10" class="mono"`)}${(own.series || []).length ? `<label>${t('הסדרה שלי')}<select id="qser-${i}">${opts([['', t('אחר / טקסט חופשי')], ...own.series.map(x => [x.id, esc(x.name)])], mySeries(l.seriesId) ? l.seriesId : '')}</select></label>` : ''}${fld(t('סדרה (במסמך)'), `${P('qed', `lines.${i}.seriesName`, 's', l.seriesName)} list="qser" maxlength="60" dir="auto" placeholder="7100"`)}
    <label class="wide">${t('מיקום')}<textarea rows="2" maxlength="120" data-b="qed" data-p="lines.${i}.loc" data-t="s" dir="auto">${esc(l.loc)}</textarea></label></div>
    ${mySeries(l.seriesId) ? `<small class="ok-t">✓ ${t('סדרה שלך: נכנסת לרשימת החיתוך')}</small>` : ''}
    <div class="chips" role="group" aria-label="${t('סוג')}">${QKINDS.map(([k, lb]) => `<button type="button" data-a="qkind" data-v="${i}|${k}" aria-pressed="${l.kind === k}">${t(lb)}</button>`).join('')}</div>
    ${sp ? '' : `<div class="sgrid">${fld(`${t('רוחב')} (${t('ס״מ')})`, `type="number" inputmode="decimal" step="any" min="0" ${P('qed', `lines.${i}.w`, 'cm', l.w ? cm(l.w) : '')} class="big"`)}${fld(`${t('גובה')} (${t('ס״מ')})`, `type="number" inputmode="decimal" step="any" min="0" ${P('qed', `lines.${i}.h`, 'cm', l.h ? cm(l.h) : '')} class="big"`)}
    <label>${t('כנפיים')}<select data-b="qed" data-p="lines.${i}.panels" data-t="n">${[1, 2, 3, 4, 5, 6, 7, 8].map(k => `<option ${k === +l.panels ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
    ${sl ? `<label>${t('מסילות')}<select data-b="qed" data-p="lines.${i}.tracks" data-t="n">${opts([['', '—'], ...TRK.map(k => [k, k === 2.5 ? '2½' : k])], l.tracks ?? '')}</select></label>` : ['casement', 'tilt'].includes(l.kind) ? fld(`${t('קבוע תחתון')} (${t('ס״מ')})`, `type="number" inputmode="decimal" step="any" min="0" ${P('qed', `lines.${i}.fixedBottom`, 'cm', l.fixedBottom ? cm(l.fixedBottom) : '')}`) : ''}</div>
    <div class="qbox"><small>${t('ארגז תריס (תוספת לגובה)')}</small><div class="chips" role="group">${[0, 300].map(b => `<button type="button" data-a="qbox" data-v="${i}|${b}" aria-pressed="${+l.box === b}">${b ? ltr('+30') : t('בלי')}</button>`).join('')}</div><input type="number" inputmode="decimal" step="any" min="0" ${P('qed', `lines.${i}.box`, 'cm', l.box ? cm(l.box) : '')} aria-label="${t('ארגז תריס (תוספת לגובה)')} (${t('ס״מ')})" class="mono"></div>`}
    <div class="row qtog">${sl ? `<label class="toggle"><input type="checkbox" data-b="qed" data-p="lines.${i}.net" data-t="b" ${l.net ? 'checked' : ''}>${t('רשת')}</label><label class="toggle"><input type="checkbox" data-b="qed" data-p="lines.${i}.meeting" data-t="b" ${l.meeting ? 'checked' : ''}>${t('נושק')}</label>` : ''}<label class="toggle"><input type="checkbox" data-b="qed" data-p="lines.${i}.motor" data-t="b" ${l.motor ? 'checked' : ''}>${t('מנוע')}</label></div>
    <div class="fgrp"><small>${t('זכוכית')}</small><div class="chips" role="group">${D.glass.map(g => `<button type="button" data-a="qglass" data-v="${i}|${esc(g)}" aria-pressed="${l.glass === g}">${esc(g)}</button>`).join('')}</div><input ${P('qed', `lines.${i}.glass`, 's', l.glass)} maxlength="120" dir="auto" aria-label="${t('זכוכית')}" placeholder="${t('או לכתוב סוג אחר')}"></div>
    <div class="sgrid">${fld(t('תריס'), `${P('qed', `lines.${i}.shutter`, 's', l.shutter)} list="qshut" maxlength="120" dir="auto"`, 'wide')}${fld(t('ארגז סמוי'), `${P('qed', `lines.${i}.boxType`, 's', l.boxType)} maxlength="60" dir="auto" placeholder="OPEN ART"`, 'wide')}</div>
  </div><div class="qside">
    <figure class="elev" id="qd-${i}">${elevOf(l, q.lang) || `<figcaption class="muted">${t(sp ? 'פריט מיוחד: בלי שרטוט ובלי מידות.' : elevOk() ? 'הכנס רוחב וגובה כדי לראות שרטוט.' : 'השרטוט עוד לא זמין.')}</figcaption>`}</figure>
    <label>${t('תאור')}<textarea id="qdesc-${i}" rows="5" maxlength="600" data-b="qed" data-p="lines.${i}.desc" data-t="s" dir="auto">${esc(l.desc || genDesc(l, q.lang))}</textarea></label><button class="link" data-a="qregen" data-v="${i}">↻ ${t('לכתוב מחדש מהאפשרויות')}</button>
    <div class="sgrid">${fld(t('כמות'), `type="number" inputmode="numeric" step="1" min="1" max="999" ${P('qed', `lines.${i}.qty`, 'n', l.qty)} class="mono"`)}${fld(`${t('מחיר ליחידה')} (₪)`, `type="number" inputmode="decimal" step="any" min="0" ${P('qed', `lines.${i}.price`, 'n', l.price || '')} class="mono"`)}</div>
    <p class="qlt">${t('סה״כ שורה')} <b id="qlt-${i}">${money((+l.price || 0) * (+l.qty || 0))}</b></p></div></div></article>`;
}
function qedOut() {
  const q = own.qed, D = QD[q.lang] || QD.he, T = qTotals(q), my = own.series || [];
  $('#otab').innerHTML = `<div class="qed"><datalist id="qser"><option value="${esc(t('תריס הזזה'))}"><option value="${esc(t('כללי'))}"></datalist><datalist id="qshut"><option value="${esc(D.shutter)}"></datalist>
  <div class="row"><button class="link" data-a="qback">← ${t('כל ההצעות')}</button>${q.number ? `<b class="mono">${ltr(esc(q.number))}</b>${stChip(q.status)}` : `<span class="st">${t('לא נשמרה')}</span>`}</div>
  <div class="qtop"><button class="btn main" data-a="qsave">${t('שמירה')}</button><button class="btn" data-a="qprev">${t('תצוגה מקדימה')}</button><button class="btn" data-a="qpdf">PDF</button><button class="btn wa" data-a="qwa">${t('שליחה בוואטסאפ')}</button></div>
  <p id="qprog" class="muted" role="status"></p>
  ${q.id ? `<div class="chips" role="group" aria-label="${t('סטטוס')}">${QST.map(([k, l]) => `<button data-a="qstatus" data-v="${esc(q.id)}|${k}" aria-pressed="${q.status === k}">${t(l)}</button>`).join('')}</div>` : ''}
  <section class="panel"><h2>${t('כותרת ולקוח')}</h2>
  <div class="fgrp"><small>${t('שפת המסמך')}</small><div class="chips" role="group">${[['he', 'עברית'], ['ar', 'العربية'], ['en', 'English']].map(([k, l]) => `<button type="button" data-a="qlang" data-v="${k}" aria-pressed="${q.lang === k}">${l}</button>`).join('')}</div></div>
  <div class="sgrid">${fld(t('כותרת'), `${P('qed', 'title', 's', q.title)} maxlength="80" dir="auto"`, 'wide')}<div class="wide fgrp"><small>${t('כותרת משנה')}</small><div class="chips" role="group">${D.sub.map(s2 => `<button type="button" data-a="qsub" data-v="${esc(s2)}" aria-pressed="${q.subtitle === s2}">${esc(s2)}</button>`).join('')}</div><input ${P('qed', 'subtitle', 's', q.subtitle)} maxlength="80" dir="auto" aria-label="${t('כותרת משנה')}"></div>
  ${fld(t('שם הלקוח'), `${P('qed', 'client.name', 's', q.client.name)} maxlength="120" dir="auto" autocomplete="off"`)}${fld(t('טלפון'), `${P('qed', 'client.phone', 's', q.client.phone)} type="tel" maxlength="30" dir="ltr" autocomplete="off"`)}${fld(t('כתובת'), `${P('qed', 'client.address', 's', q.client.address)} maxlength="200" dir="auto"`, 'wide')}
  ${fld(t('שורת צבע'), `${P('qed', 'color', 's', q.color)} maxlength="80" dir="auto" placeholder="${esc(D.color)}"`, 'wide')}<label class="wide">${t('הערה מעל הטבלה')}<textarea rows="2" maxlength="1000" data-b="qed" data-p="notes" data-t="s" dir="auto">${esc(q.notes)}</textarea></label></div></section>
  <div class="qlines">${q.lines.map((l, i) => qLine(l, i, q)).join('')}</div>
  <button class="btn addl" data-a="qadd" ${q.lines.length >= 60 ? 'disabled' : ''}>+ ${t('הוספת פריט')}</button>
  <section class="panel"><h2>${t('מחירים והערות')}</h2><div class="row"><label class="toggle"><input type="checkbox" data-b="qed" data-p="showPrices" data-t="b" ${q.showPrices ? 'checked' : ''}>${t('להציג מחירים במסמך')}</label>${fld(`${t('מע״מ')} (%)`, `type="number" inputmode="decimal" step="any" min="0" max="50" ${P('qed', 'vatPct', 'n', q.vatPct)} class="mono"`, 'vat')}</div>
  <div id="qtot" class="qtot">${qTotHtml(T, q)}</div>
  <label>${t('הערות בסוף המסמך (שורה לכל הערה)')}<textarea rows="7" maxlength="6200" data-b="qed" data-p="terms" data-t="lines" dir="auto">${esc(q.terms.join('\n'))}</textarea></label></section>
  <section class="panel ownonly"><div class="sec-h"><div><h2>${t('רשימת חיתוך להצעה')}</h2><p class="muted">${t('רק לך. לא נכנס ל־PDF. מחשב כל שורה שיש לה סדרה שלך.')}</p></div><button class="btn" data-a="qcut">${t('חישוב')}</button></div><div id="qcutout"></div></section></div>`;
  if (own.qcut) qCutOut();
}
const qTotHtml = (T, q) => `<div><span>${t('לפני מע״מ')}</span><b>${money(T.net)}</b></div><div><span>${t('מע״מ')} ${ltr((+q.vatPct || 0) + '%')}</span><b>${money(T.vat)}</b></div><div class="tot"><span>${t('סה״כ')}</span><b>${money(T.total)}</b></div>`;
function qLive(p, el) {
  const q = own.qed, m = p.match(/^lines\.(\d+)\.(\w+)$/);
  if (m) {
    const i = +m[1], l = q.lines[i], f = m[2];
    if (!l) return;
    if (f === 'desc') l._ed = true;
    if (!l._ed && f !== 'desc') { l.desc = genDesc(l, q.lang); const d = $('#qdesc-' + i); if (d && d !== el) d.value = l.desc; }
    if (['w', 'h', 'box', 'panels', 'tracks', 'net', 'meeting', 'fixedBottom'].includes(f)) { const d = $('#qd-' + i), sv = elevOf(l, q.lang); if (d && sv) d.innerHTML = sv; }
    const lt = $('#qlt-' + i); if (lt) lt.innerHTML = money((+l.price || 0) * (+l.qty || 0));
  }
  const tt = $('#qtot'); if (tt) tt.innerHTML = qTotHtml(qTotals(q), q);
}
function qCheck(q) {
  for (const [i, l] of q.lines.entries()) {
    const no = (l.itemNo || i + 1) + ': ';
    if (l.kind !== 'special' && !(l.w >= 1 && l.w <= 20000 && l.h >= 1 && l.h <= 20000)) return no + t('חסר רוחב או גובה (עד 2000 ס״מ).');
    if (!(Number.isInteger(+l.qty) && l.qty >= 1 && l.qty <= 999)) return no + t('כמות בין 1 ל־999.');
    if (!(+l.price >= 0 && +l.price <= 1e7)) return no + t('מחיר לא תקין.');
  }
  if (!(+q.vatPct >= 0 && +q.vatPct <= 50)) return t('מע״מ בין 0 ל־50.');
  if (q.terms.filter(x => x.trim()).length > 20 || q.terms.some(x => x.length > 300)) return t('עד 20 הערות, עד 300 תווים כל אחת.');
  return '';
}
const qBody = q => ({ lang: q.lang, client: { name: q.client.name.trim(), phone: q.client.phone.trim(), address: q.client.address.trim() }, title: q.title.trim(), subtitle: q.subtitle.trim(), color: q.color.trim(), notes: q.notes,
  terms: q.terms.map(x => x.trim()).filter(Boolean), showPrices: !!q.showPrices, vatPct: +q.vatPct || 0,
  lines: q.lines.map(({ _ed, ...l }) => ({ ...l, seriesId: mySeries(l.seriesId) ? l.seriesId : null, panels: +l.panels || 1, tracks: TRK.includes(+l.tracks) ? +l.tracks : null, w: l.kind === 'special' ? (+l.w > 0 ? +l.w : null) : +l.w, h: l.kind === 'special' ? (+l.h > 0 ? +l.h : null) : +l.h, box: +l.box || 0, fixedBottom: +l.fixedBottom || 0, qty: +l.qty, price: Math.round((+l.price || 0) * 100) / 100, desc: (l.desc || genDesc(l, q.lang)).slice(0, 600) })) });
async function qsave() {
  const q = own.qed, msg = qCheck(q); if (msg) { toast(esc(msg)); return false; }
  const r = await owrite(q.id ? `/api/owner/quotes/${enc(q.id)}` : '/api/owner/quotes', q.id ? 'PUT' : 'POST', qBody(q));
  if (!r.ok) return false;
  const d = r.data || {}; Object.assign(q, { id: d.id ?? q.id, number: d.number ?? q.number, status: d.status ?? q.status, created_at: d.created_at ?? q.created_at }); own.qdirty = false; own.quotes = null;
  toast(t('נשמר')); return true;
}
const qProg = s => { const p = $('#qprog'); if (p) p.textContent = s; };
const qDoc = () => { const q = own.qed; return { ...qBody(q), id: q.id, number: q.number, status: q.status, created_at: q.created_at }; };
async function qPdf() {
  if (!window.AGQuote) { toast(t('יצירת PDF עוד לא זמינה.')); return null; }
  if ((own.qdirty || !own.qed.id) && !(await qsave())) return null;
  qedOut(); qProg(t('מכין PDF…'));
  try { await sload(); return await window.AGQuote.pdf(qDoc(), qctx()); } catch { toast(t('לא הצלחנו ליצור PDF. נסה שוב.')); return null; } finally { qProg(''); }
}
async function qStatus(id, st) {
  const r = await owrite(`/api/owner/quotes/${enc(id)}/status`, 'PATCH', { status: st }); if (!r.ok) return;
  const x = (own.quotes || []).find(k => String(k.id) === String(id)); if (x) x.status = st;
  if (own.qed && String(own.qed.id) === String(id)) own.qed.status = st;
  if (own.tab === 'quotes') own.qed ? qedOut() : quotesOut();
}
/* owner-only cut list for the whole quote: every line with one of his series -> calcSeries -> one optimize() over all lines (same profile shares bars) */
function qCutOut() {
  const q = own.qed, box = $('#qcutout'); if (!box) return;
  const cuts = [], glass = [], hw = [], errs = [], warn = new Set();
  q.lines.forEach((l, i) => {
    const s = mySeries(l.seriesId), tag = l.itemNo || String(i + 1); if (!s || l.kind === 'special') return;
    const r = E.calcSeries(s, { w: +l.w, h: +l.h, panels: +l.panels, qty: +l.qty || 1 });
    if (!r.ok) { errs.push(`${tag} (${s.name}): ${r.errors.map(he1).join(', ')}`); return; }
    r.warnings.forEach(w => warn.add(`${s.name}: ${he1(w)}`));
    r.cuts.forEach(c => cuts.push({ ...c, id: i + '-' + c.id, tag }));
    r.glass.forEach(g => glass.push({ ...g, tag })); r.hardware.forEach(h => hw.push({ ...h, tag }));
  });
  if (!cuts.length && !errs.length) { box.innerHTML = `<p class="muted">${t('אין שורות עם סדרה שלך. בחר בשדה "הסדרה שלי" אחת מהסדרות ששמרת.')}</p>`; return; }
  const plan = cuts.length ? E.optimize(cuts, S.bar) : [], bad = E.unplaced(plan), mm = v => ltr(Math.round(v));
  box.innerHTML = `${errs.length ? `<p class="err" role="alert">${errs.map(esc).join('<br>')}</p>` : ''}${bad.length ? `<p class="err" role="alert">${t('יש חלקים ארוכים מהמוט. צריך מוט ארוך יותר.')}</p>` : ''}${warn.size ? `<div class="note">${[...warn].map(w => `<p>${esc(w)}</p>`).join('')}</div>` : ''}
  <div class="sum"><div><b>${plan.reduce((a, g) => a + g.bars.length, 0)}</b><span>${t('מוטות לקנות')}</span></div><div><b>${ltr(n1(cuts.reduce((a, c) => a + c.len * c.qty, 0) / 1000))}</b><span>${t('מטר פרופיל נחתך')}</span></div><div><b>${cuts.reduce((a, c) => a + c.qty, 0)}</b><span>${t('חלקים לחיתוך')}</span></div><div><b>${ltr(n1(glass.reduce((a, g) => a + g.area, 0)))}</b><span>${t('מ״ר זכוכית')}</span></div></div>
  <div class="scroll"><table><thead><tr><th>${t('פרט')}</th><th>${t('חלק')}</th><th>${t('פרופיל')}</th><th>${t('אורך')} (${t('מ״מ')})</th><th>${t('כמות')}</th><th>${t('זווית')}</th></tr></thead><tbody>${cuts.map(c => `<tr><td>${ltr(esc(c.tag))}</td><td>${esc(c.he)}</td><td>${c.profile !== c.he ? ltr(esc(c.profile)) : '—'}</td><td><b>${mm(c.len)}</b></td><td><b>${ltr('×' + c.qty)}</b></td><td>${ltr(c.angle === '45/45' ? '45°' : '90°')}</td></tr>`).join('')}</tbody></table></div>
  ${matHtml(plan, mm, t('מ״מ'))}
  <div class="two" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))"><div><h3>${t('זכוכית')}</h3><table>${glass.map(g => `<tr><td>${ltr(esc(g.tag))}</td><td>${esc(g.he)}</td><td><b>${ltr(g.w + ' × ' + g.h)}</b></td><td>${ltr('×' + g.qty)}</td></tr>`).join('')}</table></div><div><h3>${t('פרזול')}</h3><table>${hw.map(h => `<tr><td>${ltr(esc(h.tag))}</td><td>${esc(h.he)}</td><td><b>${ltr(h.qty)}</b> ${t(h.unit)}</td></tr>`).join('')}</table></div></div>`;
}
/* materials + how to cut each bar; shared by the cut screen and the quote cut list */
const profLabel = g => { const pf = (own.series || []).flatMap(s => s.profiles || []).find(p => p.code === g.profile); return pf ? `${ltr(esc(g.profile))} · ${esc(pf.name)}` : `${t('פרופיל')} ${esc(t(g.he))}`; };
const matHtml = (plan, fmt, u = '') => `<div><h3>${t('חומר לקנות')}</h3><table><thead><tr><th>${t('פרופיל')}</th><th>${t('מוט')}</th><th>${t('מוטות')}</th><th>${t('פחת')}</th></tr></thead><tbody>${plan.map(g => `<tr><td>${profLabel(g)}</td><td>${ltr(n1(g.barLen / 1000))} ${t('מ׳')}</td><td><b>${g.bars.length}</b></td><td>${ltr(g.totalWastePct + '%')}</td></tr>`).join('')}</tbody></table></div>
  <div><h3>${t('איך לחתוך כל מוט')}</h3>${plan.map(g => `<div><small>${profLabel(g)}</small>${group(g.bars).map(({ b, k }) => `<div class="bar"><small>${ltr('×' + k)} · ${t('נשאר')} ${fmt(b.left ?? b.waste)} ${u}</small><div class="stock">${b.pieces.map(p => `<i style="width:${p.len / g.barLen * 100}%">${p.len / g.barLen > .07 ? fmt(p.len) : ''}</i>`).join('')}</div></div>`).join('')}</div>`).join('')}</div>`;

Object.assign(act, {
  snew: () => { sEdit(newSeries()); seriesOut(); $('#main').scrollTop = 0; },
  sopen: v => { const s = mySeries(v); if (!s) return; sEdit({ ...newSeries(), ...s }); seriesOut(); $('#main').scrollTop = 0; },
  sback: () => { if (!leave('sdirty')) return; own.sed = null; own.sdirty = false; seriesOut(); },
  skind: v => { const s = own.sed; s.kind = v; s.tracks = v === 'sliding' ? s.tracks || 2 : null; own.sdirty = true; sedOut(); },
  strk: v => { own.sed.tracks = +v; own.sdirty = true; sedOut(); },
  span: v => { const s = own.sed, k = +v, i = s.panels.indexOf(k); if (i < 0) s.panels.push(k); else if (s.panels.length > 1) s.panels.splice(i, 1); s.panels.sort((a, b) => a - b); own.sdirty = true; sedOut(); },
  stpl: () => {
    const s = own.sed, T = TPL[s.kind]; if (!T || (s.parts.some(p => p.name) && !confirm(t('להחליף את החלקים, הזכוכית והפרזול בשורות מהתבנית?')))) return;
    s.parts = T.parts.map(([name, base, mode, ded, per, angle]) => ({ name: t(name), code: '', base, mode, ded, per, angle }));
    s.glass = T.glass.map(([name, w, h, per]) => ({ name: t(name), w: { base: w[0], mode: w[1], ded: w[2] }, h: { base: h[0], mode: h[1], ded: h[2] }, per }));
    s.hardware = T.hw.map(([name, qty, per, unit]) => ({ name: t(name), qty, per, unit })); s.panels = [...T.panels]; s.tpl = true; s.verified = false; own.sdirty = true; sedOut();
  },
  sadd: v => { const s = own.sed; if (v === 'profiles' && s.profiles.length < 60) s.profiles.push({ code: '', name: '', barLen: 6000, img: null, public: false }); if (v === 'parts' && s.parts.length < 40) s.parts.push(newPart()); if (v === 'glass' && s.glass.length < 10) s.glass.push({ name: '', w: { base: 'W', mode: 'subdiv', ded: 0 }, h: { base: 'H', mode: 'sub', ded: 0 }, per: 'n' }); if (v === 'hardware' && s.hardware.length < 20) s.hardware.push({ name: '', qty: 1, per: '1', unit: 'pcs' }); own.sdirty = true; sedOut(); },
  sdel: v => { const [k, i] = v.split('|'), a = own.sed[k]; if (!['profiles', 'parts', 'glass', 'hardware'].includes(k) || (k === 'parts' && a.length < 2)) return; a.splice(+i, 1); own.sdirty = true; sedOut(); },
  ssave: async () => {
    const s = own.sed, msg = sCheck(s); if (msg) return toast(esc(msg));
    const r = await owrite(s.id ? `/api/owner/series/${enc(s.id)}` : '/api/owner/series', s.id ? 'PUT' : 'POST', sBody(s));
    if (!r.ok) return; s.id = r.data?.id || s.id; delete s.tpl; own.sdirty = false; own.series = null; await sload(); toast(t('נשמר')); seriesOut();
  },
  sdelete: async () => { const s = own.sed; if (!s?.id || !confirm(t('למחוק את הסדרה לצמיתות? הצעות מחיר קיימות לא יימחקו.'))) return; if ((await owrite(`/api/owner/series/${enc(s.id)}`, 'DELETE')).ok) { own.series = (own.series || []).filter(x => x.id !== s.id); own.sed = null; own.sdirty = false; toast(t('נמחק')); seriesOut(); } },
  qnew: async () => { await sload(); qEdit(newQuote()); own.qdirty = true; if (own.tab !== 'quotes') { act.otab('quotes'); return; } quotesOut(); $('#main').scrollTop = 0; },
  qopen: async v => {
    const r = await api(`/api/owner/quotes/${enc(v)}`); if (!r.ok || !r.data || !Array.isArray(r.data.lines)) return toast(errMsg(r.error)); await sload(); const d = r.data;
    qEdit({ ...newQuote(), ...d, client: { name: '', phone: '', address: '', ...d.client }, terms: Array.isArray(d.terms) ? d.terms : [], lines: d.lines.map((l, i) => ({ ...newLine(i), ...l })) }); quotesOut(); $('#main').scrollTop = 0;
  },
  qback: () => { if (!leave('qdirty')) return; own.qed = null; own.qdirty = false; oget('/api/owner/quotes', 'quotes', d => d?.quotes).then(ok => ok && quotesOut()); },
  qadd: () => { const q = own.qed; if (q.lines.length >= 60) return; const prev = q.lines[q.lines.length - 1], l = newLine(q.lines.length); if (prev) Object.assign(l, { seriesId: prev.seriesId, seriesName: prev.seriesName, kind: prev.kind, tracks: prev.tracks, glass: prev.glass, shutter: prev.shutter, box: prev.box }); q.lines.push(l); own.qdirty = true; qedOut(); $('#ql-' + (q.lines.length - 1))?.scrollIntoView({ block: 'start' }); },
  qdup: v => { const q = own.qed; if (q.lines.length >= 60) return; const c = structuredClone(q.lines[+v]); c.itemNo = String(q.lines.length + 1); q.lines.splice(+v + 1, 0, c); own.qdirty = true; qedOut(); $('#ql-' + (+v + 1))?.scrollIntoView({ block: 'start' }); },
  qmove: v => { const [i, d] = v.split('|').map(Number), a = own.qed.lines, j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; own.qdirty = true; qedOut(); $('#ql-' + j)?.scrollIntoView({ block: 'nearest' }); },
  qldel: v => { const a = own.qed.lines; if (a.length < 2) return toast(t('בהצעה צריך לפחות פריט אחד.')); if (!confirm(t('למחוק את הפריט?'))) return; a.splice(+v, 1); own.qdirty = true; qedOut(); },
  qkind: v => { const [i, k] = v.split('|'), l = own.qed.lines[+i]; l.kind = k; if (mySeries(l.seriesId)?.kind !== k) l.seriesId = null; /* his series' deductions fit its own kind only */ if (!l._ed) l.desc = genDesc(l, own.qed.lang); own.qdirty = true; qedOut(); },
  qbox: v => { const [i, b] = v.split('|'), l = own.qed.lines[+i]; l.box = +b; own.qdirty = true; qedOut(); },
  qglass: v => { const k = v.indexOf('|'), l = own.qed.lines[+v.slice(0, k)]; l.glass = v.slice(k + 1); if (!l._ed) l.desc = genDesc(l, own.qed.lang); own.qdirty = true; qedOut(); },
  qregen: v => { const l = own.qed.lines[+v]; l.desc = genDesc(l, own.qed.lang); l._ed = false; own.qdirty = true; const d = $('#qdesc-' + v); if (d) d.value = l.desc; },
  qsub: v => { own.qed.subtitle = v; own.qdirty = true; qedOut(); },
  qlang: v => {
    const q = own.qed, a = QD[q.lang] || QD.he, b = QD[v]; if (!b || v === q.lang) return;
    if (q.title === a.title) q.title = b.title; const si = a.sub.indexOf(q.subtitle); if (si >= 0) q.subtitle = b.sub[si]; if (q.notes === a.notes) q.notes = b.notes; if (q.terms.join('\n') === a.terms.join('\n')) q.terms = [...b.terms];
    q.lang = v; q.lines.forEach(l => { if (!l._ed) l.desc = genDesc(l, v); }); own.qdirty = true; qedOut();
  },
  qsave: async () => { if (await qsave()) qedOut(); },
  qstatus: v => { const [id, st] = v.split('|'); qStatus(id, st); },
  qprev: async () => {
    if (!window.AGQuote) return toast(t('תצוגה מקדימה עוד לא זמינה.'));
    const msg = qCheck(own.qed); if (msg) return toast(esc(msg)); await sload();
    let html = ''; try { html = window.AGQuote.html(qDoc(), qctx()); } catch { return toast(t('לא הצלחנו להכין תצוגה מקדימה.')); }
    $('#sheet').innerHTML = `<div class="qprev"><div class="qprev-bar"><b>${t('תצוגה מקדימה')}</b><button class="link" data-a="shut">${t('סגירה')}</button></div><div class="qpaper">${html}</div></div>`; if (!$('#sheet').open) $('#sheet').showModal();
    const k = Math.min(1, ($('.qpaper').clientWidth - 24) / 794); document.querySelectorAll('.qpaper .aq-page').forEach(pg => { pg.style.zoom = k; }); // A4 pages (794 px) fit the phone
  },
  qpdf: async () => { const b = await qPdf(); if (!b) return; const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = `quote-${own.qed.number || 'draft'}.pdf`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); },
  qwa: async () => {
    const b = await qPdf(); if (!b) return; qProg(t('פותח שליחה…'));
    try { const how = await window.AGQuote.share(b, qDoc(), qctx()); if (how !== 'cancelled' && own.qed?.status === 'draft' && own.qed.id) await qStatus(own.qed.id, 'sent'); } catch (e) { if (e?.name !== 'AbortError') toast(t('השליחה לא הושלמה.')); } finally { qProg(''); }
  },
  qcut: async () => { await sload(); own.qcut = true; qCutOut(); $('#qcutout')?.scrollIntoView({ block: 'start' }); }
});
/* one binder for both editors: data-b = own.sed | own.qed, data-p = path written by our own templates, data-t = value type */
document.addEventListener('input', e => {
  const el = e.target, b = el.dataset?.b; if (!(b === 'sed' || b === 'qed') || !own[b]) return;
  const ty = el.dataset.t, v = el.type === 'checkbox' ? el.checked : el.value;
  const val = ty === 'b' ? !!v : ty === 's' ? v : ty === 'lines' ? v.split('\n') : v === '' ? (ty === 'n' ? null : 0) : ty === 'cm' ? Math.round(+v * 10) : ty === 'm' ? Math.round(+v * 1000) : +v;
  setP(own[b], el.dataset.p, val);
  if (b === 'sed') { own.sdirty = true; sedLive(); if (/^profiles\.\d+\.code$/.test(el.dataset.p)) sCodes(); } else { own.qdirty = true; qLive(el.dataset.p, el); }
});
document.addEventListener('input', e => {
  const id = e.target.id; if (!/^st-[whn]$/.test(id) || !own.sed) return;
  const v = +e.target.value; if (id === 'st-n') own.stest.n = v; else if (v > 0) own.stest[id[3]] = Math.round(v * 10); sedLive();
});
document.addEventListener('change', async e => {
  const el = e.target, id = el.id;
  if (/^qser-\d+$/.test(id)) { // picking one of his series sets the type, tracks and panels from it
    const i = +id.slice(5), l = own.qed?.lines[i], s = mySeries(el.value); if (!l) return;
    l.seriesId = s ? s.id : null; if (s) { l.seriesName = s.name; l.kind = s.kind; if (s.kind === 'sliding') l.tracks = s.tracks; if (!s.panels.includes(+l.panels)) l.panels = s.panels[0]; }
    if (!l._ed) l.desc = genDesc(l, own.qed.lang); own.qdirty = true; qedOut(); $('#' + id)?.focus();
  }
  if (/^sp-f-\d+$/.test(id)) {
    const i = +id.slice(5), f = el.files[0] && await asUpload(el.files[0]); el.value = ''; if (!f || f.size > 15e6) return toast(errMsg('bad_image'));
    const fd = new FormData(); fd.append('photo', f); toast(t('מעלה…'));
    const r = await owrite('/api/owner/upload-item-photo', 'POST', fd, { timeout: 120000 });
    if (r.ok && okKey(r.data?.key) && own.sed?.profiles[i]) { own.sed.profiles[i].img = r.data.key; own.sdirty = true; sedOut(); toast(t('התמונה עלתה. לחצו שמירה.')); }
  }
});
addEventListener('beforeunload', e => { if (own.sdirty && own.sed || own.qdirty && own.qed) e.preventDefault(); });

/* ---- public profiles (from /api/catalog `profiles`): public:true rows only, never deductions ---- */
let pser = 'all';
function profsOut() {
  const box = $('#profs'), ps = C.profiles || []; if (!box) return;
  if (!ps.length) { box.hidden = true; return; }
  const sers = [...new Set(ps.map(p => p.series))], list = ps.filter(p => pser === 'all' || p.series === pser);
  box.hidden = false;
  box.innerHTML = `<div class="sec-h"><div><p class="kicker">${t('פרופילים')} // <bdi dir="ltr">${String(ps.length).padStart(2, '0')}</bdi></p><h2>${t('הפרופילים שאנחנו עובדים איתם')}</h2></div></div>
  ${sers.length > 1 ? `<div class="chips" role="group" aria-label="${t('סדרה')}">${[['all', t('כל הסדרות')], ...sers.map(s => [s, esc(s)])].map(([k, l]) => `<button data-a="pser" data-v="${esc(k)}" aria-pressed="${pser === k}">${l}</button>`).join('')}</div>` : ''}
  <div class="pgrid">${list.map(p => `<article class="pcard x"><span class="art">${okKey(p.img) ? pic(p.img, '(max-width:700px) 45vw, 16rem', 0, 0, p.name) : draw('profile-frame', '#aeb3b7')}</span><div><b class="mono">${ltr(esc(p.code))}</b><span>${esc(p.name)}</span><small>${[p.series, p.supplier].filter(Boolean).map(esc).join(' · ')}</small></div></article>`).join('')}</div>`;
}
act.pser = v => { pser = v; profsOut(); };

/* server catalogue (published items + deduction overrides) replaces catalog.js data when it answers */
function applyCatalog(d) {
  let ch = false;
  const items = Array.isArray(d?.items) ? d.items.filter(i => i && typeof i.id === 'string' && Array.isArray(i.name) && C.categories.some(c => c.id === i.cat)) : [];
  if (items.length) { C.items = items.map(i => ({ ...i, draw: safeDraw(i.draw), name: i.name.map(String), desc: Array.isArray(i.desc) ? i.desc : ['', '', ''], system: C.systems.some(s => s.id === i.system) ? i.system : BASE.find(x => x.id === i.id)?.system || null, verified: !!i.verified })); ch = true; }
  for (const [sid, kv] of Object.entries(d?.params || {})) { const s = C.systems.find(x => x.id === sid); if (s && kv) for (const p of s.params) { const v = kv[p.key]; if (typeof v === 'number' && v >= p.min && v <= p.max && v !== p.value) { p.value = v; ch = true; } } }
  if (Array.isArray(d?.profiles)) { C.profiles = d.profiles.filter(p => p && typeof p.code === 'string' && typeof p.name === 'string').slice(0, 600).map(p => ({ code: p.code, name: p.name, series: String(p.series ?? ''), supplier: String(p.supplier ?? ''), img: okKey(p.img) ? p.img : null })); if (C.profiles.length) ch = true; }
  return ch;
}


/* ---- scroll response: CSS scroll timelines where supported; otherwise IntersectionObserver + a passive progress listener.
   Content is never hidden before this runs: the hiding class (html.io) is added here, and only with motion allowed. ---- */
const RVSEL = 'main .panel,main .item,main .ph,main .card,main .line,main .head,main .sum,main .orow,main .prow,main .bar,main .empty,main .path,main .steps a,main .sw';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, cssScroll = CSS.supports?.('animation-timeline: view()');
const io = !calm && !cssScroll && 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root: $('#main'), rootMargin: '0px 0px -8% 0px' }) : null;
let rvq = 0;
function reveal() { if (!io || rvq) return; rvq = requestAnimationFrame(() => { rvq = 0; document.querySelectorAll(RVSEL).forEach(el => { if (!el.dataset.rv) { el.dataset.rv = 1; io.observe(el); } }); }); }
if (io) { document.documentElement.classList.add('io'); new MutationObserver(reveal).observe($('#main'), { childList: true, subtree: true }); }
if (!calm && !cssScroll) { let pq = 0; $('#main').addEventListener('scroll', () => { if (!pq) pq = requestAnimationFrame(() => { pq = 0; const m = $('#main'), k = m.scrollTop / Math.max(1, m.scrollHeight - m.clientHeight); $('#prog').style.transform = `scaleX(${k})`; }); }, { passive: true }); }
/* cursor sheen on catalogue cards (mouse only); light position on the finish simulator */
document.addEventListener('pointermove', e => { const c = e.pointerType === 'mouse' && e.target.closest?.('.item,.ph,.path,.card,.bp'); if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); } const sim = e.target.closest?.('#sim'); if (sim && (e.pointerType === 'mouse' || e.buttons)) { const r = sim.getBoundingClientRect(), k = Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * 100); sim.style.setProperty('--lx', k + '%'); if ($('#lx')) $('#lx').value = k; } }, { passive: true });
document.addEventListener('input', e => { if (e.target.id === 'lx') $('#sim')?.style.setProperty('--lx', e.target.value + '%'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#rail')?.classList.contains('open')) $('#rail').classList.remove('open'); });
const hot = window.claude?.hot; hot?.snapshot?.(() => S);
const boot = d => { merge(d); render(true); meLoad().then(() => { if (ownerMode() && !document.querySelector('dialog[open]')) render(); }); api('/api/catalog').then(r => { if (r.ok && applyCatalog(r.data) && !document.querySelector('dialog[open]')) render(); }); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
