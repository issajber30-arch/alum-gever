/* Client quote (כתב כמויות / הצעת מחיר): A4 HTML pages, PDF blob and WhatsApp/share.
   window.AGQuote = { html(quote, ctx), pdf(quote, ctx), share(blob, quote, ctx) }
   ctx = { lang, logoSrc, business:{name,phone}, elevation(spec,opts), series:[{id,name,profiles:[{code,name,img,public}]}] }
   Every piece of text goes through esc(); drawings and photos are <img>, never inline markup from users. */
(function () {
  'use strict';
  const BASE = (document.currentScript && document.currentScript.src || location.href).replace(/[^/]*$/, '');
  const PW = 794, PH = 1123, PAD_T = 30, PAD_B = 46, INNER = PW - 72;
  const ACCENT = '#1b5e7e';
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nl = v => esc(v).replace(/\r?\n/g, '<br>');
  const DICT = {
    he: { title: 'כתב כמויות לעבודות אלומיניום', sub: 'בקשה להצעת מחיר', subP: 'הצעת מחיר', no: 'מס׳', loc: 'מס׳ פרט / מיקום', series: 'סדרה', desc: 'תאור', h: 'גובה', w: 'רוחב', cmU: 'ס״מ', qty: 'כמות', unit: 'מחיר ליחידה', total: 'סה״כ', page: (x, y) => `עמוד ${x} מתוך ${y}`, client: 'לקוח', num: 'מספר', date: 'תאריך', sum: 'סכום ביניים', vat: 'מע״מ', grand: 'סה״כ לתשלום', profiles: 'פרופילים', terms: 'הערות:', sign: 'אישור הלקוח:', name: 'שם', sig: 'חתימה', dt: 'תאריך', cur: '₪', fname: 'הצעת-מחיר-', share: 'הצעת מחיר', locale: 'he-IL' },
    ar: { title: 'جدول كميات لأعمال الألمنيوم', sub: 'طلب عرض سعر', subP: 'عرض سعر', no: 'رقم', loc: 'رقم البند / الموقع', series: 'السلسلة', desc: 'الوصف', h: 'الارتفاع', w: 'العرض', cmU: 'سم', qty: 'الكمية', unit: 'سعر الوحدة', total: 'المجموع', page: (x, y) => `صفحة ${x} من ${y}`, client: 'الزبون', num: 'الرقم', date: 'التاريخ', sum: 'المجموع الفرعي', vat: 'ضريبة القيمة المضافة', grand: 'الإجمالي المستحق', profiles: 'القطاعات', terms: 'ملاحظات:', sign: 'موافقة الزبون:', name: 'الاسم', sig: 'التوقيع', dt: 'التاريخ', cur: '₪', fname: 'عرض-سعر-', share: 'عرض سعر', locale: 'ar' },
    en: { title: 'Bill of Quantities – Aluminium Works', sub: 'Request for quotation', subP: 'Quotation', no: 'No.', loc: 'Item no. / Location', series: 'Series', desc: 'Description', h: 'Height', w: 'Width', cmU: 'cm', qty: 'Qty', unit: 'Unit price', total: 'Total', page: (x, y) => `Page ${x} of ${y}`, client: 'Client', num: 'No.', date: 'Date', sum: 'Subtotal', vat: 'VAT', grand: 'Total due', profiles: 'Profiles', terms: 'Notes:', sign: 'Client approval:', name: 'Name', sig: 'Signature', dt: 'Date', cur: '₪', fname: 'quote-', share: 'Quotation', locale: 'en-IL' }
  };
  const cmv = v => +(Number(v) / 10).toFixed(1);
  const safeNum = v => { v = Number(v); return Number.isFinite(v) ? v : 0; };
  const VB = /viewBox="0 0 ([\d.]+) ([\d.]+)"/;
  const svgImg = (svg, wpx) => { // drawings go in as <img data:>: robust for html2canvas, and no markup is ever inlined
    const m = svg ? svg.match(VB) : null;
    if (!m) return '';
    const r = m[2] / m[1], hpx = Math.min(200, Math.round(wpx * r)); wpx = Math.round(hpx / r); // tall drawings are capped in height
    const sized = svg.replace('<svg ', `<svg width="${wpx}" height="${hpx}" `); // explicit size: html2canvas ignores viewBox-only images
    return `<img class="aq-draw" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized)}" width="${wpx}" height="${hpx}" alt="">`;
  };
  const PLACE_URI = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><path d="M8 8H52V20H36V40H52V52H8V40H24V20H8Z" fill="#eee" stroke="#555" stroke-width="1.5"/></svg>');
  const mediaSrc = key => /^[\w.-]{1,80}$/.test(String(key || '')) ? `/media/${key}-w640` : '';

  function usedProfiles(quote, ctx) {
    const lines = quote.lines || [], ids = new Set(lines.map(l => l.seriesId).filter(Boolean)), names = new Set(lines.map(l => l.seriesName).filter(Boolean));
    const out = [], seen = new Set();
    const add = (series, p) => { const k = series + '|' + p.code + '|' + p.name; if (!seen.has(k)) { seen.add(k); out.push({ series, code: p.code, name: p.name, img: p.img }); } };
    (ctx.series || []).filter(s => ids.has(s.id)).forEach(s => (s.profiles || []).filter(p => p.public === true).forEach(p => add(s.name, p)));
    (ctx.profiles || []).filter(p => names.has(p.series)).forEach(p => add(p.series, p));
    return out;
  }

  const CSS = `.aq-page{position:relative;box-sizing:border-box;width:${PW}px;height:${PH}px;padding:${PAD_T}px 36px ${PAD_B}px;background:#fff;color:#000;font:12px/1.4 Arial,"Arial Hebrew","Noto Sans Hebrew",sans-serif;overflow:hidden;page-break-after:always}
.aq-page *{box-sizing:border-box}.aq-pn{position:absolute;top:12px;left:36px;direction:ltr;font-size:11px}
.aq-strip{display:flex;align-items:center;gap:10px;padding-bottom:6px;border-bottom:2px solid ${ACCENT}}.aq-strip img{width:34px;height:34px;object-fit:contain}
.aq-bn{font-weight:700;font-size:14px}.aq-bp{font-size:11px;direction:ltr;unicode-bidi:embed}.aq-meta{margin-inline-start:auto;text-align:end;font-size:11px}
.aq-t{text-align:center;font-size:22px;font-weight:700;margin:10px 0 2px}.aq-s{text-align:center;font-size:15px;font-weight:700;margin-bottom:6px}
.aq-l{text-align:center;font-size:12px;margin:2px 0}.aq-cl{text-align:center;font-size:12px;margin:3px 0;font-weight:700}
.aq-tab{width:${INNER}px;border-collapse:collapse;table-layout:fixed;margin-top:8px}.aq-tab th,.aq-tab td{border:1px solid #000;padding:5px;vertical-align:top;text-align:start}
.aq-tab th{font-weight:700;font-size:11px;background:#f4f4f4;color:#111}.aq-tab td.c,.aq-tab th.c{text-align:center}.aq-tab td.n{direction:ltr;text-align:center}.aq-tab td.pl{padding:0}
.aq-in{display:flex}.aq-in div{padding:5px}.aq-in .a{width:78px;font-weight:700}.aq-in .b{width:92px;font-weight:700}.aq-draw{display:block;margin:2px auto 6px}.aq-d{white-space:pre-line}
.aq-blk{margin-top:10px;width:${INNER}px}.aq-h{font-weight:700;font-size:13px;color:${ACCENT};margin-bottom:5px;border-bottom:1px solid #000;padding-bottom:2px}
.aq-pg{display:flex;gap:8px}.aq-pc{width:${Math.floor((INNER - 32) / 5)}px;border:1px solid #bbb;padding:4px;text-align:center;font-size:10px;line-height:1.25}
.aq-pc img{display:block;width:100%;height:62px;object-fit:contain;margin-bottom:3px}.aq-pc b{display:block;direction:ltr}
.aq-tot{margin-inline-start:auto;width:250px;border-collapse:collapse}.aq-tot td{padding:3px 6px;border-bottom:1px solid #000}.aq-tot tr.g td{font-weight:700;font-size:14px;border-bottom:2px solid ${ACCENT};color:${ACCENT}}.aq-tot td:last-child{text-align:end;direction:ltr}
.aq-term{margin:2px 0;font-size:11.5px;padding-inline-start:18px;text-indent:-18px}.aq-sig{margin-top:22px;font-size:13px;font-weight:700;white-space:pre}
.aq-ft{position:absolute;bottom:16px;left:36px;right:36px;text-align:center;font-size:10px;border-top:1px solid #000;padding-top:4px}`;

  function ctxOf(quote, ctx) {
    ctx = ctx || {};
    const lang = DICT[ctx.lang || quote.lang] ? (ctx.lang || quote.lang) : 'he';
    return { ...ctx, lang, D: DICT[lang], dir: lang === 'en' ? 'ltr' : 'rtl', biz: { name: '', phone: '', ...(ctx.business || {}) } };
  }
  const fmt = (c, v) => new Intl.NumberFormat(c.D.locale, { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(v);

  function head(q, c, pageNo, pages) {
    const D = c.D, cl = q.client || {}, date = (() => { const d = new Date(q.date || q.createdAt || Date.now()); return isNaN(d) ? '' : d.toLocaleDateString('en-GB'); })();
    const cline = [cl.name, cl.phone, cl.address].filter(Boolean).map(esc).join(' &nbsp;|&nbsp; ');
    return `<div class="aq-pn">${pageNo} / ${pages}</div>
<div class="aq-strip">${c.logoSrc ? `<img src="${esc(c.logoSrc)}" alt="">` : ''}<div><div class="aq-bn">${esc(c.biz.name)}</div><div class="aq-bp">${esc(c.biz.phone)}</div>${c.biz.email ? `<div class="aq-bp" dir="ltr">${esc(c.biz.email)}</div>` : ''}</div><div class="aq-meta">${q.number ? `${esc(D.num)}: <b dir="ltr">${esc(q.number)}</b><br>` : ''}${esc(D.date)}: <span dir="ltr">${esc(date)}</span></div></div>
<div class="aq-t">${esc(q.title || D.title)}</div><div class="aq-s">${esc(q.subtitle || (q.showPrices ? D.subP : D.sub))}</div>
${cline ? `<div class="aq-cl">${esc(D.client)}: ${cline}</div>` : ''}${q.color ? `<div class="aq-l">${esc(q.color)}</div>` : ''}${q.notes ? `<div class="aq-l">${esc(q.notes)}</div>` : ''}`;
  }
  const colgroup = q => `<colgroup><col style="width:26px"><col style="width:78px"><col style="width:92px"><col><col style="width:44px"><col style="width:44px"><col style="width:38px">${q.showPrices ? '<col style="width:62px"><col style="width:72px">' : ''}</colgroup>`;
  const thead = (q, c) => { const D = c.D; return `<thead><tr><th class="c">${esc(D.no)}</th><th>${esc(D.loc)}</th><th>${esc(D.series)}</th><th>${esc(D.desc)}</th><th class="c">${esc(D.h)}<br>${esc(D.cmU)}</th><th class="c">${esc(D.w)}<br>${esc(D.cmU)}</th><th class="c">${esc(D.qty)}</th>${q.showPrices ? `<th class="c">${esc(D.unit)}<br>${D.cur}</th><th class="c">${esc(D.total)}<br>${D.cur}</th>` : ''}</tr></thead>`; };
  const specOf = l => ({ kind: l.kind, panels: l.panels, tracks: l.tracks, w: l.w, h: l.h, box: l.box, net: l.net, meeting: l.meeting, fixedBottom: l.fixedBottom });
  const drawing = (c, l) => l.kind === 'special' || l.w == null || l.h == null || typeof c.elevation !== 'function' ? '' : c.elevation(specOf(l), { unit: 'cm', lang: c.lang });
  function row(q, c, l, i) {
    const size = l.kind !== 'special' && l.w != null && l.h != null, qty = safeNum(l.qty), price = safeNum(l.price);
    return `<tr class="aq-row"><td class="n">${i + 1}</td><td class="pl" colspan="2"><div class="aq-in"><div class="a">${esc(l.itemNo || i + 1)}<br><span style="font-weight:400">${nl(l.loc)}</span></div><div class="b">${esc(l.seriesName)}</div></div>${svgImg(drawing(c, l), 164)}</td>
<td class="aq-d">${esc(l.desc)}</td><td class="n">${size ? `${cmv(l.h)}${l.box > 0 ? `<br>+${cmv(l.box)}` : ''}` : ''}</td><td class="n">${size ? cmv(l.w) : ''}</td><td class="n">${esc(qty)}</td>${q.showPrices ? `<td class="n">${fmt(c, price)}</td><td class="n">${fmt(c, qty * price)}</td>` : ''}</tr>`;
  }
  function blocks(q, c) {
    const D = c.D, out = [], lines = q.lines || [];
    const sub = lines.reduce((a, l) => a + safeNum(l.qty) * safeNum(l.price), 0), vp = safeNum(q.vatPct), vat = Math.round(sub * vp) / 100, tot = sub + vat;
    const prof = usedProfiles(q, c), per = 5;
    for (let i = 0; i < prof.length; i += per) {
      const cells = prof.slice(i, i + per).map(p => `<div class="aq-pc"><img src="${esc(mediaSrc(p.img) || PLACE_URI)}" alt=""><b>${esc(p.code)}</b>${esc(p.name)}<br>${esc(p.series)}</div>`).join('');
      out.push(`<div class="aq-blk">${i ? '' : `<div class="aq-h">${esc(D.profiles)}</div>`}<div class="aq-pg">${cells}</div></div>`);
    }
    if (q.showPrices) out.push(`<div class="aq-blk"><table class="aq-tot"><tr><td>${esc(D.sum)}</td><td>${fmt(c, sub)} ${D.cur}</td></tr><tr><td>${esc(D.vat)} ${esc(vp)}%</td><td>${fmt(c, vat)} ${D.cur}</td></tr><tr class="g"><td>${esc(D.grand)}</td><td>${fmt(c, tot)} ${D.cur}</td></tr></table></div>`);
    (q.terms || []).forEach((tx, i) => out.push(`<div class="aq-blk" style="margin-top:${i ? 0 : 10}px">${i ? '' : `<div class="aq-h">${esc(D.terms)}</div>`}<div class="aq-term">${i + 1}. ${nl(tx)}</div></div>`));
    out.push(`<div class="aq-blk"><div class="aq-sig">${esc(D.sign)}  ${esc(D.name)} ________   ${esc(D.sig)} ________   ${esc(D.dt)} ________</div></div>`);
    return out;
  }
  function pageHtml(q, c, rows, blks, i, n) {
    return `<div class="aq-page" dir="${c.dir}" lang="${c.lang}">${head(q, c, i, n)}${rows.length ? `<table class="aq-tab">${colgroup(q)}${thead(q, c)}<tbody>${rows.join('')}</tbody></table>` : ''}${blks.join('')}</div>`;
  }
  /* greedy: an item never splits; a page holding table rows has less room (table header) */
  function paginate(items, availRows, availBlk) {
    const pages = [{ rows: [], blks: [], used: 0 }];
    for (const it of items) {
      let p = pages.at(-1);
      const cap = (p.rows.length || it.row ? availRows : availBlk) - 4;
      if (p.used + it.h > cap && (p.rows.length || p.blks.length)) { p = { rows: [], blks: [], used: 0 }; pages.push(p); }
      (it.row ? p.rows : p.blks).push(it.row || it.blk); p.used += it.h;
    }
    return pages;
  }
  function build(q, c, heights, availRows, availBlk) {
    const items = (q.lines || []).map((l, i) => ({ row: row(q, c, l, i) }));
    blocks(q, c).forEach(b => items.push({ blk: b }));
    items.forEach((it, i) => { it.h = heights[i]; });
    const pages = paginate(items, availRows, availBlk);
    return pages.map((p, i) => pageHtml(q, c, p.rows, p.blks, i + 1, pages.length));
  }
  function estimate(q, c) {
    const hs = (q.lines || []).map(l => {
      const m = drawing(c, l).match(VB), d = String(l.desc || '');
      return Math.max(m ? Math.min(200, 164 * m[2] / m[1]) + 50 : 70, (Math.ceil(d.length / 34) + d.split('\n').length) * 16 + 12);
    });
    return hs.concat(blocks(q, c).map(() => 80));
  }

  function html(quote, ctx) {
    const q = quote || {}, c = ctxOf(q, ctx);
    return `<style>${CSS}</style>` + build(q, c, estimate(q, c), PH - PAD_T - PAD_B - 220, PH - PAD_T - PAD_B - 150).join('');
  }

  const loaded = {};
  const loadLib = (file, global) => loaded[file] || (loaded[file] = new Promise((res, rej) => {
    if (window[global]) return res(window[global]);
    const s = document.createElement('script'); s.src = BASE + file;
    s.onload = () => (window[global] ? res(window[global]) : rej(new Error('library missing: ' + global)));
    s.onerror = () => { delete loaded[file]; rej(new Error('cannot load ' + file)); };
    document.head.appendChild(s);
  }));

  async function pdf(quote, ctx) {
    const q = quote || {}, c = ctxOf(q, ctx);
    const [h2c, jp] = await Promise.all([loadLib('vendor/html2canvas/html2canvas.min.js', 'html2canvas'), loadLib('vendor/jspdf/jspdf.umd.min.js', 'jspdf')]);
    const host = document.createElement('div');
    host.style.cssText = `position:fixed;left:-${PW + 200}px;top:0;width:${PW}px;pointer-events:none`;
    host.setAttribute('aria-hidden', 'true');
    document.body.appendChild(host);
    const put = s => { host.replaceChildren(); host.insertAdjacentHTML('beforeend', s); }; // s is built only from esc()'d text
    try {
      // a photo that fails to load (deleted/missing media) falls back to the neutral section icon
      const waitImgs = el => Promise.all([...el.querySelectorAll('img')].map(i => new Promise(r => {
        const bad = () => { if (i.src === PLACE_URI) return r(); i.onerror = r; i.onload = r; i.src = PLACE_URI; };
        if (i.complete) return i.naturalWidth ? r() : bad();
        i.onload = r; i.onerror = bad;
      })));
      // probe: real heights of rows, blocks and the repeated header, at the real page width
      const lines = q.lines || [], bl = blocks(q, c);
      put(`<style>${CSS}</style><div class="aq-page" dir="${c.dir}" style="height:auto">${head(q, c, 1, 1)}<table class="aq-tab" id="aq-pt">${colgroup(q)}${thead(q, c)}<tbody>${lines.map((l, i) => row(q, c, l, i)).join('')}</tbody></table><div id="aq-pb">${bl.join('')}</div></div>`);
      await waitImgs(host);
      const page = host.querySelector('.aq-page'), tab = host.querySelector('#aq-pt'), top = a => a.getBoundingClientRect().top;
      const tabTop = top(tab) - top(page), theadH = tab.tHead.getBoundingClientRect().height;
      const heights = [...tab.tBodies[0].rows].map(r => r.getBoundingClientRect().height).concat([...host.querySelector('#aq-pb').children].map(b => b.getBoundingClientRect().height + parseFloat(getComputedStyle(b).marginTop)));
      const body = PH - PAD_B;
      const pages = build(q, c, heights, body - tabTop - theadH, body - (tabTop - 8));
      put(`<style>${CSS}</style>` + pages.join(''));
      await waitImgs(host);
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const doc = new jp.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
      const els = [...host.querySelectorAll('.aq-page')];
      for (let i = 0; i < els.length; i++) {
        const cv = await h2c(els[i], { scale: 2, backgroundColor: '#fff', useCORS: true, logging: false, width: PW, height: PH, windowWidth: PW });
        if (i) doc.addPage('a4', 'portrait');
        doc.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297);
      }
      return doc.output('blob');
    } finally { host.remove(); }
  }

  async function share(blob, quote, ctx) {
    const q = quote || {}, c = ctxOf(q, ctx), D = c.D, num = String(q.number || '').replace(/[^\w-]/g, '');
    const name = `${D.fname}${num || 'draft'}.pdf`, file = new File([blob], name, { type: 'application/pdf' });
    const text = `${D.share} ${num} - ${c.biz.name}`.trim();
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: `${D.share} ${num}`.trim(), text }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
    }
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    let d = String((q.client && q.client.phone) || '').replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = '972' + d.slice(1);
    window.open(`https://wa.me/${d}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    return 'downloaded';
  }

  window.AGQuote = { html, pdf, share };
})();
