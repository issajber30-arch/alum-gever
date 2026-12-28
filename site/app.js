{
const C = AG_CATALOG, E = AGEngine, $ = s => document.querySelector(s), PHONE = '0522323241', KEY = 'alum-gever-1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const def = { lang: 'he', color: 'ral7016', cat: 'all', csys: 'all', fam: 'pop', cq: '', unit: 'cm', ref: 'a4', refW: 21, refH: 29.7,
  cut: { sys: 'sliding', w: 2000, h: 1800, panels: 2, qty: 1 }, params: {}, bar: { barLen: 6000, kerf: 4, trim: 20 }, prices: { vatPct: 18 }, done: {}, list: [], who: { name: '', phone: '', note: '' }, tape: { w: '', h: '' } };
let S = structuredClone(def);
const merge = d => { if (d && typeof d === 'object') for (const k in def) if (typeof d[k] === typeof def[k]) S[k] = Array.isArray(def[k]) || typeof def[k] !== 'object' ? d[k] : { ...def[k], ...d[k] }; };
try { merge(JSON.parse(localStorage.getItem(KEY))); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
if (!C.systems.some(s => s.id === S.cut.sys)) S.cut = { ...def.cut };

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
const NAV = [['catalog', 'קטלוג'], ['gallery', 'עבודות'], ['colors', 'צבעים'], ['measure', 'מדידה'], ['cut', 'חיתוך'], ['choice', 'הבחירה שלי']];
const view = () => { const h = location.hash.slice(1); if (!h && location.pathname === '/login' || /^owner\/(home|leads|jobs|items|photos)$/.test(h)) return 'owner'; return h === 'home' || h === 'owner' || NAV.some(x => x[0] === h) ? h : 'home'; };

function shell() {
  document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'en' ? 'ltr' : 'rtl';
  $('#mark').innerHTML = monogram(true);
  const OI = { home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', leads: '<path d="M4 5h16v11H9l-5 4z"/>', jobs: ICON.choice, catalog: ICON.catalog, photos: ICON.gallery };
  const oTab = view() === 'owner' ? (location.hash.split('/')[1] || own.tab) : '';
  if (own.me?.owner) $('#nav').innerHTML = [['home', '#owner/home', 'ראשי'], ['leads', '#owner/leads', 'פניות'], ['jobs', '#owner/jobs', 'עבודות'], ['catalog', '#catalog', 'קטלוג'], ['photos', '#owner/photos', 'גלריה']].map(([k, href, l]) => `<a class="n-o" href="${href}" ${(k === 'catalog' ? view() === 'catalog' : oTab === k) ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${OI[k]}</svg><span>${t(l)}</span>${k === 'leads' && own.leads?.some(x => x.status === 'new') ? `<em>${own.leads.filter(x => x.status === 'new').length}</em>` : ''}</a>`).join('');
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
const foot = () => `<footer><a class="fb" href="#home"><span>${monogram(true)}</span><span><b>${t('אלום גבר')}</b><small>JR Aluminium</small></span></a><nav aria-label="${t('יצירת קשר')}"><a href="tel:${PHONE}">${ltr(PHONE)}</a><a href="https://wa.me/${intl(PHONE)}" target="_blank" rel="noopener">WhatsApp</a><a href="#gallery">${t('העבודות שלנו')}</a><a class="quiet" href="#owner">${t('כניסת בעל העסק')}</a></nav></footer>`;
V.home = () => `<section class="hero"><div class="say"><div class="wmark" aria-hidden="true">${monogram(true)}</div><p class="kicker">${t('מערכות אלומיניום // סטודיו מפרט דיגיטלי')}</p><h1>${t('עבודות אלומיניום בדיוק של מילימטר.')}</h1><p class="vp">${t('חלונות, דלתות, מקלחונים ופרגולות בתכנון, ייצור והתקנה של מוחמד גבר. בוחרים דגם וגוון, מודדים, ומקבלים רשימת חיתוך מפורטת.')}</p>
  <div class="row"><a class="btn main" href="#catalog">${t('לגלות את הקטלוג')}</a><a class="btn" href="#cut">${t('מדידה ורשימת חיתוך')}</a></div></div><div class="stage-wrap" id="stage">${stage()}</div>
  <dl class="proof"><div><dt>1 mm</dt><dd>${t('רזולוציית רשימת החיתוך')}</dd></div><div><dt>${C.colors.length}</dt><dd>${t('גווני RAL')}</dd></div><div><dt>3</dt><dd>${t('שפות: עברית, ערבית, אנגלית')}</dd></div></dl></section>
  <section class="paths"><div class="path"><div><p class="kicker">${t('ללקוחות')}</p><h2>${t('בוחרים, רואים בצבע, שולחים')}</h2><p>${t('קטלוג, מניפת RAL ותצוגה חיה. בוחרים מה שאוהבים ושולחים בקשה בוואטסאפ.')}</p><div class="row"><a class="btn main" href="#catalog">${t('לקטלוג')}</a><a class="link" href="#choice">${t('הבחירה שלי')}</a></div></div><span class="art">${draw('sliding', color().hex)}</span></div>
  <div class="path"><div><p class="kicker">${t('לסדנה')}</p><h2>${t('מידה, חיתוך וחומר')}</h2><p>${t('מכניסים מידה ומקבלים אורך כל חלק, מוטות לקנות ותוכנית חיתוך.')}</p><div class="row"><a class="btn alu" href="#cut">${t('חישוב חיתוך')}</a><a class="link" href="#measure">${t('מדידה מתמונה')}</a></div></div><span class="art">${draw('profile-frame', color().hex)}</span></div></section>
  <section class="sec">${simSec()}</section>
  <section class="sec"><div class="sec-h"><div class="head" style="border:0;padding:0"><p class="kicker">${t('פרויקטים שהושלמו')}</p><h2>${t('העבודות שלנו')}</h2></div><a class="link" href="#gallery">${t('לכל העבודות')}</a></div><div id="tease" class="tease"></div></section>
  <section class="steps">${[['catalog', 'בוחרים דגם', 'חלונות, דלתות, מקלחונים ופרופילים'], ['colors', 'בוחרים צבע', 'מניפת RAL מלאה עם תצוגה חיה'], ['measure', 'מודדים', 'בסרט מדידה או מתמונה באייפון'], ['cut', 'חותכים', 'אורך כל חלק וכמה חומר לקנות']].map(([id, a, b], i) => `<a href="#${id}"><span>0${i + 1}</span><h2>${t(a)}</h2><small>${t(b)}</small></a>`).join('')}</section>`;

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
  <div class="grid" id="items"></div></div><button class="fab" data-a="filters">${FILTER_ICON}${t('סינון')}</button></div>`;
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
  $('#sheet').innerHTML = `<div class="det"><div class="art">${art(i)}</div><div class="txt"><h2>${esc(nm(i.name))}</h2><p>${esc(nm(i.desc))}</p>${[['מק״ט', i.code], ['מידות', i.dims], ['אורך מוט', i.barLen && i.barLen + ' mm']].filter(x => x[1]).map(x => `<p><small>${t(x[0])}</small> ${ltr(esc(x[1]))}</p>`).join('')}${+i.price > 0 ? `<p class="price"><small>${t('החל מ־')}</small> ${money(i.price)}</p>` : ''}
  <div><small>${t('צבע')}: ${colorName(color())}</small>${dots()}<a class="link" href="#colors" data-a="shut">${t('כל הצבעים')}</a></div>
  <button class="btn main" data-a="pick">${t('זה מוצא חן בעיניי')}</button>${arBtn('ar', i.id)}<div id="arlink"></div>${i.system ? `<button class="btn" data-a="calcthis">${t('חישוב חיתוך לדגם הזה')}</button>` : ''}<button class="link" data-a="shut">${t('סגירה')}</button></div></div>`;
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
const sysOf = () => C.systems.find(s => s.id === S.cut.sys);
const pv = (s, k) => { const d = s.params.find(p => p.key === k), v = (S.params[s.id] || {})[k]; return v ?? (d ? d.value : 0); };
const field = (id, l, v, attr = '') => `<label>${l}<input id="${id}" type="number" inputmode="decimal" min="0" step="any" value="${esc(v)}" ${attr}></label>`;
V.cut = () => { const s = sysOf(); return `<div class="wrap"><h1>${t('חישוב חיתוך')}</h1><div class="two"><form class="panel stick" id="cutform">
  <label>${t('מערכת')}<select id="sys">${C.systems.map(x => `<option value="${esc(x.id)}" ${x.id === s.id ? 'selected' : ''}>${esc(nm(x.name))}</option>`).join('')}</select></label>
  <div class="row" style="justify-content:space-between"><h3>${t('מידת הפתח')}</h3><div class="chips">${['cm', 'mm'].map(u => `<button type="button" data-a="unit" data-v="${u}" aria-pressed="${S.unit === u}">${t(u === 'cm' ? 'ס״מ' : 'מ״מ')}</button>`).join('')}</div></div>
  <div class="pair"><label>${t('רוחב')}<input class="big" id="cw" type="number" inputmode="decimal" step="any" value="${S.cut.w ? show(S.cut.w) : ''}"></label><label>${t('גובה')}<input class="big" id="ch" type="number" inputmode="decimal" step="any" value="${S.cut.h ? show(S.cut.h) : ''}"></label></div>
  <a class="btn" href="#measure">${t('מדידה מתמונה')}</a>
  <div class="pair"><label>${t('מספר כנפיים')}<select id="panels">${s.panels.map(n => `<option ${n === S.cut.panels ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${field('qty', t('כמות יחידות'), S.cut.qty, 'step="1"')}</div>
  <div>${dots()}</div></form><div class="wrap" id="out" style="padding:0;margin:0"></div></div>
  <details class="panel" id="settings"><summary>${t('הגדרות סדנה: מוט, מסור והורדות')}</summary><p><small>${t('כל המידות כאן במילימטרים. ההגדרות נשמרות במכשיר הזה.')}</small></p><div class="grid">${field('b-barLen', t('אורך מוט'), S.bar.barLen)}${field('b-kerf', t('עובי להב'), S.bar.kerf)}${field('b-trim', t('יישור קצה מוט לכל צד'), S.bar.trim)}${s.params.map(p => field('p-' + p.key, esc(nm(p.name)), pv(s, p.key))).join('')}</div><button class="link" data-a="reset">${t('חזרה לערכי ההתחלה')}</button></details>
  <details class="panel" id="cost"><summary>${t('חישוב מחיר')}</summary><div class="grid">${[['barPrice', 'מחיר למוט (₪)'], ['glassPerM2', 'מחיר זכוכית למ״ר (₪)'], ['hardware', 'פרזול (₪)'], ['labour', 'עבודה והתקנה (₪)'], ['marginPct', 'רווח (%)'], ['vatPct', 'מע״מ (%)']].map(([k, l]) => field('c-' + k, t(l), S.prices[k])).join('')}</div><div id="costout"></div></details></div>`; };
let last = null;
const he1 = s => { const i = s.indexOf(': '); return i > 0 ? t(s.slice(0, i)) + ': ' + t(s.slice(i + 2)) : t(s); };
function compute() {
  const s = sysOf(), r = E.calc({ systemId: s.id, w: S.cut.w, h: S.cut.h, panels: S.cut.panels, qty: S.cut.qty, params: S.params[s.id] });
  return last = { s, r, plan: r.ok ? E.optimize(r.cuts, S.bar) : [] };
}
const sig = () => JSON.stringify([S.cut, S.params[S.cut.sys], S.bar]);
function cutOut() {
  const { s, r, plan } = compute(), out = $('#out');
  if (!r.ok) { out.innerHTML = `<p class="err" role="alert">${r.errors.map(he1).join('<br>')}</p>`; $('#costout').innerHTML = ''; return; }
  if (S.done.sig !== sig()) S.done = { sig: sig(), ids: [] };
  const bars = plan.reduce((a, g) => a + g.bars.length, 0), need = r.cuts.reduce((a, c) => a + c.len * c.qty, 0), pcs = r.cuts.reduce((a, c) => a + c.qty, 0), bad = E.unplaced(plan);
  const frameT = pv(s, 'frame') || pv(s, 'wall'), m = v => ltr(n1(v / 1000));
  out.innerHTML = `${bad.length ? `<p class="err" role="alert">${t('יש חלקים ארוכים מהמוט. צריך מוט ארוך יותר.')} ${bad.map(b => `${t(b.he)} ${ltr(show(b.len))}`).join(', ')} ${U()}</p>` : ''}
  <div class="sum"><div><b>${bars}</b><span>${t('מוטות לקנות')}, ${ltr(n1(S.bar.barLen / 1000))} ${t('מ׳')}</span></div><div><b>${m(need)}</b><span>${t('מטר פרופיל נחתך')}</span></div><div><b>${pcs}</b><span>${t('חלקים לחיתוך')}</span></div><div><b>${ltr(n1(r.glass.reduce((a, g) => a + g.area, 0)))}</b><span>${t('מ״ר זכוכית')}</span></div></div>
  ${r.warnings.length ? `<div class="note">${r.warnings.map(w => `<p>${he1(w)}</p>`).join('')}</div>` : ''}
  <div class="panel unit">${unitSvg(r, { kind: s.kind, frame: frameT, sash: pv(s, 'sash') }, color().hex, { w: show(r.outer.w), h: show(r.outer.h), alt: esc(nm(s.name)) })}<small>${t('מידה חיצונית של המשקוף, אחרי מרווח התקנה')} (${U()})</small></div>
  <div class="panel"><h2>${t('רשימת חיתוך')}</h2><table><thead><tr><th>${t('נחתך')}</th><th>${t('חלק')}</th><th>${t('אורך')} (${U()})</th><th>${t('כמות')}</th><th>${t('זווית')}</th></tr></thead><tbody>${r.cuts.map(c => { const d = S.done.ids.includes(c.id); return `<tr class="${d ? 'done' : ''}"><td><input type="checkbox" data-tick="${c.id}" ${d ? 'checked' : ''} aria-label="${t('נחתך')}: ${t(c.he)}"></td><td>${t(c.he)}</td><td><b>${ltr(show(c.len))}</b></td><td><b>${ltr('×' + c.qty)}</b></td><td>${ltr(c.angle === '45/45' ? '45°' : '90°')}</td></tr>`; }).join('')}</tbody></table></div>
  <div class="panel"><h2>${t('חומר לקנות')}</h2><table><thead><tr><th>${t('פרופיל')}</th><th>${t('מוטות')}</th><th>${t('נדרש (מ׳)')}</th><th>${t('פחת')}</th></tr></thead><tbody>${plan.map(g => `<tr><td>${t('פרופיל')} ${t(g.he)}</td><td><b>${g.bars.length}</b></td><td>${m(g.bars.reduce((a, b) => a + b.used, 0))}</td><td>${ltr(g.totalWastePct + '%')}</td></tr>`).join('')}</tbody></table></div>
  <div class="panel"><h2>${t('איך לחתוך כל מוט')}</h2>${plan.map(g => `<div><h3>${t('פרופיל')} ${t(g.he)}</h3>${group(g.bars).map(({ b, k }) => `<div class="bar"><small>${ltr('×' + k)} · ${t('נשאר')} ${ltr(show(b.left ?? b.waste))} ${U()}</small><div class="stock">${b.pieces.map(p => `<i style="width:${p.len / g.barLen * 100}%" title="${show(p.len)}">${p.len / g.barLen > .07 ? show(p.len) : ''}</i>`).join('')}</div></div>`).join('')}</div>`).join('')}</div>
  <div class="two" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))"><div class="panel"><h2>${t('זכוכית')}</h2><table>${r.glass.map(g => `<tr><td>${t(g.he)}</td><td><b>${ltr(show(g.w) + ' × ' + show(g.h))}</b></td><td>${ltr('×' + g.qty)}</td></tr>`).join('')}</table></div><div class="panel"><h2>${t('פרזול')}</h2><table>${r.hardware.map(g => `<tr><td>${t(g.he)}</td><td><b>${ltr(g.qty)}</b> ${t(g.unit)}</td></tr>`).join('')}</table></div></div>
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
V.measure = () => `<div class="wrap"><h1>${t('מדידת הפתח')}</h1><div class="two"><div class="wrap" style="padding:0;margin:0"><form class="panel" id="manual"><h2>${t('מידה בסרט מדידה')}</h2><p><small>${t('מודדים רוחב וגובה בשלוש נקודות ורושמים את המידה הקטנה.')}</small></p><div class="pair"><label>${t('רוחב')} (${t('ס״מ')})<input class="big" id="mw" type="number" inputmode="decimal" step="any" value="${esc(S.tape.w !== '' ? S.tape.w : cm(S.cut.w))}"></label><label>${t('גובה')} (${t('ס״מ')})<input class="big" id="mh" type="number" inputmode="decimal" step="any" value="${esc(S.tape.h !== '' ? S.tape.h : cm(S.cut.h))}"></label></div><button class="btn main">${t('המשך לחיתוך')}</button></form>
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
V.choice = () => `<div class="wrap"><div class="print-only"><b>${t('אלום גבר')} · JR Aluminium</b> · ${ltr(PHONE)} · ${ltr(new Date().toLocaleDateString('en-GB'))}</div><div class="head"><p class="kicker">${t('מפרט')} // <bdi dir="ltr">${String(S.list.length).padStart(2, '0')}</bdi></p><h1>${t('הבחירה שלי')}</h1></div>${S.list.length ? `<div id="lines" class="wrap" style="padding:0;margin:0">${S.list.map((x, i) => { const it = C.items.find(k => k.id === x.item), s = C.systems.find(k => k.id === x.sys), c = C.colors.find(k => k.id === x.color) || color(); return `<div class="line"><div class="art">${draw(it ? it.draw : s ? s.draw : 'fixed', c.hex)}</div><div><b>${esc(label(x))}</b><br><small><i class="chip" style="background:${c.hex}"></i> ${colorName(c)}</small><div class="fields">${field('w-' + i, `${t('רוחב')} (${t('ס״מ')})`, x.w ? cm(x.w) : '')}${field('h-' + i, `${t('גובה')} (${t('ס״מ')})`, x.h ? cm(x.h) : '')}${field('q-' + i, t('כמות'), x.qty)}</div></div><button class="link" data-a="del" data-v="${i}">${t('הסרה')}</button></div>`; }).join('')}</div>
  <div class="two" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))"><div class="panel"><h2>${t('שליחה לאלום גבר')}</h2><label>${t('שם')}<input id="who-name" autocomplete="name" maxlength="80" value="${esc(S.who.name)}"></label><label>${t('טלפון')}<input id="who-phone" type="tel" dir="ltr" autocomplete="tel" maxlength="20" value="${esc(S.who.phone)}"></label><label>${t('הערות')}<textarea id="who-note" rows="2" maxlength="1000">${esc(S.who.note)}</textarea></label><input id="hp" class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><a class="btn main" id="wa" target="_blank" rel="noopener">${t('בקשת הצעת מחיר')} · WhatsApp</a><button class="btn" data-a="print">${t('ייצוא מפרט PDF')}</button><button class="btn" data-a="copylist">${t('העתקת הטקסט')}</button><small>${t('טלפון')}: ${ltr(PHONE)}</small></div>
  <details class="panel" id="quote" ${priced() ? 'open' : ''}><summary>${t('הצעת מחיר (לבעל העסק)')}</summary>${S.list.map((x, i) => field('pr-' + i, `${esc(label(x))}, ${t('מחיר ליחידה לפני מע״מ (₪)')}`, x.price)).join('')}<p class="total" id="qt"></p><a class="btn" id="wac" target="_blank" rel="noopener">${t('שליחת ההצעה ללקוח בוואטסאפ')}</a><small>${t('נשלחת למספר הטלפון שמופיע בטופס.')}</small></details></div>` : `<div class="panel"><p>${t('עוד לא בחרתם דגם. עברו לקטלוג, בחרו צבע ולחצו "זה מוצא חן בעיניי".')}</p><div><a class="btn main" href="#catalog">${t('לקטלוג')}</a></div></div>`}</div>`;
const label = x => { const i = C.items.find(k => k.id === x.item), s = C.systems.find(k => k.id === x.sys); return i ? nm(i.name) : s ? nm(s.name) : '-'; };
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
  if (size) out.push({ a: 'gosize', v: size[1] + 'x' + size[2], i: `<svg viewBox="0 0 24 24">${ICON.cut}</svg>`, l: `${t('חישוב חיתוך')} ${ltr(size[1] + ' × ' + size[2])} ${t('ס״מ')}` });
  if (!w.length) return C.items.slice(0, 6).map(asItem);
  const page = PAGES.filter(p => hit([p[1], ...(I18N[p[1]] || [])].join(' '))).map(p => ({ a: 'gopage', v: p[0] + ',' + (p[2] || ''), i: `<svg viewBox="0 0 24 24">${ICON[p[0]]}</svg>`, l: t(p[1]) }));
  const it = C.items.filter(i => hit([...i.name, ...i.desc, i.code || '', ...C.categories.find(c => c.id === i.cat).name].join(' '))).slice(0, 30).map(asItem);
  const co = C.colors.filter(c => hit('ral ral' + c.ral + ' ' + c.ral + ' ' + [...c.name, ...c.family].join(' '))).slice(0, 24).map(c => ({ a: 'gocolor', v: c.id, i: `<i style="background:${c.hex}"></i>`, l: colorName(c) }));
  return [...out, ...it, ...page, ...co];
}
const asItem = i => ({ a: 'goitem', v: i.id, i: draw(i.draw, color().hex), l: esc(nm(i.name)) });
function found() { const r = find($('#find').value); $('#hits').innerHTML = r.map(x => `<button data-a="${x.a}" data-v="${esc(x.v)}"><span>${x.i}</span>${x.l}</button>`).join('') || `<p>${t('לא נמצאו תוצאות')}</p>`; }
function openFind() { $('#finder').innerHTML = `<div class="ftop"><input id="find" type="search" autocomplete="off" placeholder="${t('חיפוש דגם, צבע, פרופיל או מידה')}" aria-label="${t('חיפוש')}"><button class="link" data-a="shutfind">${t('סגירה')}</button></div><div id="hits"></div>`; $('#finder').showModal(); $('#find').focus(); found(); }
const go = v => { $('#finder').close(); view() === v ? render(true) : location.hash = v; };

/* ---- wiring ---- */
const after = { home: () => teaseOut(), catalog: () => { items(); loadGal().then(g => { if (view() === 'catalog' && $('#reel') && g.photos.length > WORK.length) $('#reel').innerHTML = reelTrack(g.photos); }); }, gallery: () => galOut(), owner: () => ownerOut(), colors: wall, cut: cutOut, measure: photoOut, choice: choiceOut };
let shown = null;
function render(top) { document.body.classList.remove('auth'); const o = {}; if (!top && shown === view()) document.querySelectorAll('#main details[id]').forEach(d => o[d.id] = d.open); shell(); $('#main').dataset.v = view(); $('#main').innerHTML = V[view()]() + foot(); reveal(); shown = view(); for (const id in o) { const d = $('#' + id); if (d) d.open = o[id]; } after[view()]?.(); if (top) $('#main').scrollTop = 0; }
async function copy(s) { try { await navigator.clipboard.writeText(s); toast(t('הועתק')); } catch { toast(t('ההעתקה נחסמה בדפדפן')); } }
const act = {
  search: openFind, shutfind: () => $('#finder').close(), goitem: v => { $('#finder').close(); sheet(v); }, gocolor: v => { S.color = v; S.cq = ''; S.fam = C.colors.find(c => c.id === v).fam; go('colors'); },
  gopage: v => { const [p, d] = v.split(','); go(p); if (d) setTimeout(() => { const e = $('#' + d); if (e) { e.open = true; e.scrollIntoView(); } }, 80); },
  gosize: v => { const [w, h] = v.split('x'); S.cut.w = Math.round(w * 10); S.cut.h = Math.round(h * 10); go('cut'); },
  lang: v => { S.lang = v; render(); }, cat: v => { S.cat = v; press('cat', v); items(); }, csys: v => { S.csys = v; press('csys', v); items(); }, filters: () => $('#rail')?.classList.toggle('open'),
  prof: v => { prof = v; $('#stage').innerHTML = stage(); }, fin: v => { fin = v; $('#stage').innerHTML = stage(); }, print: () => print(), fam: v => { S.fam = v; S.cq = ''; $('#cq').value = ''; press('fam', v); wall(); },
  color: v => { S.color = v; if ($('#sheet').open) sheet(openId); const w = view(); if (w === 'home') { $('#stage').innerHTML = stage(); const z = $('#sim [data-f=ral]'); if (z) { z.style.setProperty('--c', color().hex); z.querySelector('span').innerHTML = ltr('RAL ' + esc(color().ral)); } } if (w === 'colors') wall(); else if (w === 'cut') cutOut(); else if (w === 'catalog') { items(); $('#cname').innerHTML = colorName(color()); } press('color', v); },
  open: v => sheet(v), shut: () => $('#sheet').close(),
  pick: () => { S.list.push({ item: openId, color: S.color, qty: 1 }); $('#sheet').close(); shell(); toast(t('נוסף לבחירה שלי')); },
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
function setSys(id) { const s = C.systems.find(x => x.id === id); S.cut.sys = id; if (!s.panels.includes(S.cut.panels)) S.cut.panels = s.defaultPanels; }
document.addEventListener('click', e => { if (e.target.tagName === 'DIALOG') return e.target.close(); const b = e.target.closest('[data-a]'); if (b) { act[b.dataset.a](b.dataset.v); save(); } });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'manual') { const w = +$('#mw').value * 10, h = +$('#mh').value * 10; if (w > 0 && h > 0) { S.cut.w = Math.round(w); S.cut.h = Math.round(h); S.tape = { w: '', h: '' }; save(); location.hash = 'cut'; } else toast(t('יש להזין רוחב וגובה')); } });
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
  <div class="panel" style="grid-template-columns:minmax(0,1fr) auto;align-items:center"><div><p class="kicker">${t('בעל העסק')}</p><h2>${t('מוחמד גבר')}</h2><small>${t('מתכנן, מייצר ומתקין בעצמו כל עבודה.')}</small></div><a class="btn main" href="https://wa.me/${intl(PHONE)}" target="_blank" rel="noopener">WhatsApp</a></div></div>`;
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
const TABS = [['home', 'ראשי'], ['leads', 'פניות'], ['jobs', 'עבודות שמורות'], ['items', 'קטלוג ומחירים'], ['photos', 'גלריה']];
const when = d => { const x = new Date(d); return d && !isNaN(x) ? x.toLocaleString(['he-IL', 'ar', 'en-GB'][L()], { dateStyle: 'short', timeStyle: 'short' }) : ''; };
const enc = id => encodeURIComponent(String(id));
V.owner = () => `<div class="wrap owner"><div class="head"><p class="kicker">JR Aluminium</p><h1>${t(own.me?.owner ? 'שלום מוחמד' : 'כלי בעל העסק')}</h1></div><div id="own" class="wrap" style="padding:0;margin:0;width:100%" aria-live="polite"><p class="muted">${t('טוען…')}</p></div></div>`;
async function ownerOut() {
  const ht = view() === 'owner' && location.hash.split('/')[1]; if (ht) own.tab = ht;
  if (!own.me) { const r = await api('/api/auth/me'); own.me = r.ok && r.data ? r.data : { down: true }; }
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
  <div class="oquick"><a class="btn" href="#cut">${t('רשימת חיתוך חדשה')}</a><label class="btn upl">${t('העלאת תמונות עבודה')}<input id="ophotos" class="vh" type="file" accept="image/*" multiple></label><p class="muted" id="oup"></p></div>`;
}
async function tabOut() {
  const T = own.tab;
  if (T === 'home') return homeOut();
  if (T === 'leads' && await oget('/api/owner/leads', 'leads', d => d?.leads)) leadsOut();
  if (T === 'jobs' && await oget('/api/owner/jobs', 'jobs', d => d?.jobs)) jobsOut();
  if (T === 'items' && await oget('/api/owner/items', 'items', d => d?.items)) itemsOut();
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
const sanitizeJob = j => {
  const x = j?.inputs, s = C.systems.find(k => k.id === x?.sys), num = (v, lo, hi) => v !== null && v !== '' && Number.isFinite(+v) && +v >= lo && +v <= hi ? +v : null; if (!s) return null;
  const w = num(x.w, 1, 20000), h = num(x.h, 1, 20000); if (!w || !h) return null;
  const params = {}; for (const p of s.params) { const v = num(x.params?.[p.key], p.min, p.max); if (v != null) params[p.key] = v; }
  return { cut: { sys: s.id, w: Math.round(w), h: Math.round(h), panels: s.panels.includes(+x.panels) ? +x.panels : s.defaultPanels, qty: Math.floor(num(x.qty, 1, 999) || 1) }, params, bar: { barLen: num(x.bar?.barLen, 100, 20000) || def.bar.barLen, kerf: num(x.bar?.kerf, 0, 20) ?? def.bar.kerf, trim: num(x.bar?.trim, 0, 500) ?? def.bar.trim }, color: C.colors.some(c => c.id === x.color) ? x.color : S.color };
};
Object.assign(act, {
  ar: v => { const i = C.items.find(x => x.id === v); if (!i) return; const own2 = i.system && i.system === S.cut.sys; arOpen(i, own2 ? S.cut.w : 1200, own2 ? S.cut.h : 1400, color().hex); },
  ojar: async id => { const r = await api(`/api/owner/jobs/${enc(id)}`), j = r.ok && sanitizeJob(r.data); if (!j) return toast(errMsg(r.error)); const s2 = C.systems.find(x => x.id === j.cut.sys), it = C.items.find(i => i.system === s2.id) || { id: s2.id, cat: 'windows', name: s2.name, desc: ['', '', ''], draw: s2.draw, system: s2.id }; arOpen(it, j.cut.w, j.cut.h, (C.colors.find(c => c.id === j.color) || color()).hex); },
  lb: v => lightbox(+v), lbgo: v => lightbox(lbi + +v), lbshut: () => $('#lb').close(),
  oresend: async () => { if (Date.now() < own.until) return; const r = await api('/api/auth/start', { method: 'POST', body: { phone: own.phone, channel: own.ch } }); own.msg = r.ok ? '' : errMsg(r.error); if (r.ok) { own.until = Date.now() + 60000; toast(t('קוד חדש נשלח')); } ownerOut(); },
  oretry: () => { own.me = null; render(); }, och: v => { own.ch = v; press('och', v); }, oback: () => { own.step = 'phone'; own.msg = ''; ownerOut(); },
  otab: v => { own.tab = v; history.replaceState(null, '', '#owner/' + v); ownerOut(); shell(); }, ofilter: v => { own.f = v; leadsOut(); },
  ologout: async () => { await api('/api/auth/logout', { method: 'POST' }); Object.assign(own, { me: null, step: 'phone', leads: null, jobs: null, items: null, photos: null }); render(); },
  ostatus: async v => { const [id, st] = v.split('|'), l = own.leads.find(x => String(x.id) === id); if (!l || l.status === st) return; const old = l.status; l.status = st; leadsOut(); if (!(await owrite(`/api/owner/leads/${enc(id)}`, 'PATCH', { status: st })).ok) { l.status = old; leadsOut(); } },
  ojopen: async id => { const r = await api(`/api/owner/jobs/${enc(id)}`), j = r.ok && sanitizeJob(r.data); if (!j) return toast(errMsg(r.error)); S.cut = j.cut; S.params[j.cut.sys] = j.params; S.bar = j.bar; S.color = j.color; save(); location.hash = 'cut'; toast(t('העבודה נפתחה')); },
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
    const body = { title: $('#oj-title').value.trim().slice(0, 120), client: $('#oj-client').value.trim().slice(0, 120), notes: $('#oj-notes').value.slice(0, 4000), inputs: { ...S.cut, params: S.params[S.cut.sys] || {}, bar: S.bar, color: S.color }, plan, quote: cost() };
    if (!body.title) return; const q = await owrite('/api/owner/jobs', 'POST', body);
    if (q.ok) { own.jobs = [{ id: q.data?.id, title: body.title, client: body.client, updated_at: new Date().toISOString() }, ...own.jobs]; toast(t('העבודה נשמרה')); jobsOut(); }
  } else if (id === 'oparams') {
    const s = C.systems.find(x => x.id === own.psys) || C.systems[0], body = {};
    for (const p of s.params) { const v = +$('#op-' + p.key).value; if (!(v >= p.min && v <= p.max)) return toast(`${nm(p.name)}: ${p.min}–${p.max}`); body[p.key] = v; }
    if ((await owrite(`/api/owner/params/${enc(s.id)}`, 'PUT', body)).ok) { for (const p of s.params) p.value = body[p.key]; toast(t('נשמר')); }
  }
});
document.addEventListener('input', e => { if (e.target.id === 'o-code') { const d = e.target.value.replace(/\D/g, '').slice(0, 6); if (d !== e.target.value) e.target.value = d; if (d.length === 6) $('#ologin').requestSubmit(); return; } if (e.target.id === 'oiq') { const q = norm(e.target.value.trim()); document.querySelectorAll('#oitems .orow').forEach(r => r.hidden = !!q && !r.dataset.q.includes(q)); } });

/* server catalogue (published items + deduction overrides) replaces catalog.js data when it answers */
function applyCatalog(d) {
  let ch = false;
  const items = Array.isArray(d?.items) ? d.items.filter(i => i && typeof i.id === 'string' && Array.isArray(i.name) && C.categories.some(c => c.id === i.cat)) : [];
  if (items.length) { C.items = items.map(i => ({ ...i, draw: safeDraw(i.draw), name: i.name.map(String), desc: Array.isArray(i.desc) ? i.desc : ['', '', ''], system: C.systems.some(s => s.id === i.system) ? i.system : BASE.find(x => x.id === i.id)?.system || null, verified: !!i.verified })); ch = true; }
  for (const [sid, kv] of Object.entries(d?.params || {})) { const s = C.systems.find(x => x.id === sid); if (s && kv) for (const p of s.params) { const v = kv[p.key]; if (typeof v === 'number' && v >= p.min && v <= p.max && v !== p.value) { p.value = v; ch = true; } } }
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
const boot = d => { merge(d); render(true); api('/api/catalog').then(r => { if (r.ok && applyCatalog(r.data) && !document.querySelector('dialog[open]')) render(); }); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
