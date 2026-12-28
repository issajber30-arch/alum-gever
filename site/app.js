{
const C = AG_CATALOG, E = AGEngine, $ = s => document.querySelector(s), PHONE = '0522323241', KEY = 'alum-gever-1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const def = { lang: 'he', color: 'ral7016', cat: 'all', fam: 'pop', cq: '', unit: 'cm', ref: 'a4', refW: 21, refH: 29.7,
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

const ICON = { catalog: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', colors: '<path d="M4 4h6v13a3 3 0 0 1-6 0zM10 8l4-4 5 5-9 9M10 20h10v-6h-4"/>', measure: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8M8 10v4M16 10v4"/>', cut: '<path d="M3 15h18v5H3zM7 15v2M11 15v3M15 15v2M19 15v2M4 11 15 4l2 3-9 4z"/>', choice: '<path d="M5 3h14v18H5zM8.5 9l2 2 4-4M9 16h6"/>' };
const NAV = [['catalog', 'קטלוג'], ['colors', 'צבעים'], ['measure', 'מדידה'], ['cut', 'חיתוך'], ['choice', 'הבחירה שלי']];
const view = () => { const h = location.hash.slice(1); return h === 'home' || NAV.some(x => x[0] === h) ? h : 'home'; };

function shell() {
  document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'en' ? 'ltr' : 'rtl';
  $('#mark').innerHTML = monogram(true);
  $('#nav').innerHTML = NAV.map(([id, l]) => `<a href="#${id}" ${view() === id ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg><span>${t(l)}</span>${id === 'choice' && S.list.length ? `<em>${S.list.length}</em>` : ''}</a>`).join('');
  $('#search').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><span>${t('חיפוש דגם, צבע, פרופיל או מידה')}</span>`;
  $('#lang').innerHTML = [['he', 'עב', 'עברית'], ['ar', 'عر', 'العربية'], ['en', 'EN', 'English']].map(([k, l, full]) => `<button data-a="lang" data-v="${k}" aria-label="${full}" aria-pressed="${S.lang === k}">${l}</button>`).join('');
}
const dots = () => `<div class="dots" role="group" aria-label="${t('צבע')}">${[...new Set([...POP, S.color])].map(id => { const c = C.colors.find(x => x.id === id); return c ? `<button type="button" data-a="color" data-v="${esc(id)}" aria-label="RAL ${esc(c.ral)} ${esc(nm(c.name))}" aria-pressed="${id === S.color}"><i class="${c.metallic ? 'metal' : ''}" style="background-color:${esc(c.hex)}"></i></button>` : ''; }).join('')}</div>`;

const V = {};
V.home = () => `<section class="hero"><div class="say"><div class="mono">${monogram()}</div><h1>${t('כל סוגי עבודות האלומיניום')}</h1><p>${t('בוחרים דגם וצבע, מודדים את הפתח ומקבלים רשימת חיתוך מפורטת.')}</p>
  <div class="row"><a class="btn main" href="#catalog">${t('לקטלוג')}</a><a class="btn" href="#cut">${t('חישוב חיתוך')}</a></div>${dots()}</div><div class="pic" id="rack">${rack(color().hex)}</div></section>
  <section class="steps">${[['catalog', 'בוחרים דגם', 'חלונות, דלתות, מקלחונים ופרופילים'], ['colors', 'בוחרים צבע', 'מניפת RAL מלאה עם תצוגה חיה'], ['measure', 'מודדים', 'בסרט מדידה או מתמונה באייפון'], ['cut', 'חותכים', 'אורך כל חלק וכמה חומר לקנות']].map(([id, a, b]) => `<a href="#${id}"><h2>${t(a)}</h2><small>${t(b)}</small></a>`).join('')}</section>
  <footer><b>${t('אלום גבר')}</b><a href="tel:${PHONE}">${ltr(PHONE)}</a></footer>`;

const art = it => it.img ? `<img src="${esc(it.img)}" alt="" loading="lazy">` : draw(it.draw, color().hex);
V.catalog = () => `<div class="wrap"><h1>${t('קטלוג')}</h1>
  <div class="chips">${[{ id: 'all', name: null }, ...C.categories].map(c => `<button data-a="cat" data-v="${esc(c.id)}" aria-pressed="${S.cat === c.id}">${c.name ? esc(nm(c.name)) : t('הכול')}</button>`).join('')}</div><div class="row"><small>${t('צבע')}: <span id="cname">${colorName(color())}</span></small></div><div class="grid" id="items"></div></div>`;
function items() {
  const r = C.items.filter(i => S.cat === 'all' || i.cat === S.cat);
  $('#items').innerHTML = r.map(i => `<button class="item" data-a="open" data-v="${esc(i.id)}"><span class="art">${art(i)}</span><div><b>${esc(nm(i.name))}</b><small class="d">${esc(nm(i.desc))}</small> ${i.code ? `<small>${ltr(esc(i.code))}</small>` : ''}${i.verified ? '' : `<span class="tag">${t('דוגמה')}</span>`}</div></button>`).join('') || `<p>${t('לא נמצאו תוצאות')}</p>`;
}
let openId = null;
function sheet(id) {
  const i = C.items.find(x => x.id === id); if (!i) return; openId = id;
  $('#sheet').innerHTML = `<div class="det"><div class="art">${art(i)}</div><div class="txt"><h2>${esc(nm(i.name))}</h2><p>${esc(nm(i.desc))}</p>${[['מק״ט', i.code], ['מידות', i.dims], ['אורך מוט', i.barLen && i.barLen + ' mm']].filter(x => x[1]).map(x => `<p><small>${t(x[0])}</small> ${ltr(esc(x[1]))}</p>`).join('')}
  <div><small>${t('צבע')}: ${colorName(color())}</small>${dots()}<a class="link" href="#colors" data-a="shut">${t('כל הצבעים')}</a></div>
  <button class="btn main" data-a="pick">${t('זה מוצא חן בעיניי')}</button>${i.system ? `<button class="btn" data-a="calcthis">${t('חישוב חיתוך לדגם הזה')}</button>` : ''}<button class="link" data-a="shut">${t('סגירה')}</button></div></div>`;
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
V.choice = () => `<div class="wrap"><h1>${t('הבחירה שלי')}</h1>${S.list.length ? `<div id="lines" class="wrap" style="padding:0;margin:0">${S.list.map((x, i) => { const it = C.items.find(k => k.id === x.item), s = C.systems.find(k => k.id === x.sys), c = C.colors.find(k => k.id === x.color) || color(); return `<div class="line"><div class="art">${draw(it ? it.draw : s ? s.draw : 'fixed', c.hex)}</div><div><b>${esc(label(x))}</b><br><small><i class="chip" style="background:${c.hex}"></i> ${colorName(c)}</small><div class="fields">${field('w-' + i, `${t('רוחב')} (${t('ס״מ')})`, x.w ? cm(x.w) : '')}${field('h-' + i, `${t('גובה')} (${t('ס״מ')})`, x.h ? cm(x.h) : '')}${field('q-' + i, t('כמות'), x.qty)}</div></div><button class="link" data-a="del" data-v="${i}">${t('הסרה')}</button></div>`; }).join('')}</div>
  <div class="two" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))"><div class="panel"><h2>${t('שליחה לאלום גבר')}</h2><label>${t('שם')}<input id="who-name" autocomplete="name" value="${esc(S.who.name)}"></label><label>${t('טלפון')}<input id="who-phone" type="tel" dir="ltr" autocomplete="tel" value="${esc(S.who.phone)}"></label><label>${t('הערות')}<textarea id="who-note" rows="2">${esc(S.who.note)}</textarea></label><a class="btn main" id="wa" target="_blank" rel="noopener">${t('שליחה בוואטסאפ')}</a><button class="btn" data-a="copylist">${t('העתקת הטקסט')}</button><small>${t('טלפון')}: ${ltr(PHONE)}</small></div>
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
const after = { catalog: items, colors: wall, cut: cutOut, measure: photoOut, choice: choiceOut };
let shown = null;
function render(top) { const o = {}; if (!top && shown === view()) document.querySelectorAll('#main details[id]').forEach(d => o[d.id] = d.open); shell(); $('#main').innerHTML = V[view()](); shown = view(); for (const id in o) { const d = $('#' + id); if (d) d.open = o[id]; } after[view()]?.(); if (top) $('#main').scrollTop = 0; }
async function copy(s) { try { await navigator.clipboard.writeText(s); toast(t('הועתק')); } catch { toast(t('ההעתקה נחסמה בדפדפן')); } }
const act = {
  search: openFind, shutfind: () => $('#finder').close(), goitem: v => { $('#finder').close(); sheet(v); }, gocolor: v => { S.color = v; S.cq = ''; S.fam = C.colors.find(c => c.id === v).fam; go('colors'); },
  gopage: v => { const [p, d] = v.split(','); go(p); if (d) setTimeout(() => { const e = $('#' + d); if (e) { e.open = true; e.scrollIntoView(); } }, 80); },
  gosize: v => { const [w, h] = v.split('x'); S.cut.w = Math.round(w * 10); S.cut.h = Math.round(h * 10); go('cut'); },
  lang: v => { S.lang = v; render(); }, cat: v => { S.cat = v; press('cat', v); items(); }, fam: v => { S.fam = v; S.cq = ''; $('#cq').value = ''; press('fam', v); wall(); },
  color: v => { S.color = v; if ($('#sheet').open) sheet(openId); const w = view(); if (w === 'home') { $('#rack').innerHTML = rack(color().hex); } if (w === 'colors') wall(); else if (w === 'cut') cutOut(); else if (w === 'catalog') { items(); $('#cname').innerHTML = colorName(color()); } press('color', v); },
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
addEventListener('hashchange', () => { if ($('#sheet').open) $('#sheet').close(); render(true); });
const hot = window.claude?.hot; hot?.snapshot?.(() => S);
const boot = d => { merge(d); render(true); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
