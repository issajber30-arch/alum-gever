/* Cutting, bar optimisation, pricing and photo measuring. Pure functions, all lengths in mm. */
(function (root) {
  'use strict';
  const r = Math.round;
  const sys = id => (root.AG_CATALOG.systems || []).find(s => s.id === id);

  function calc(o) {
    const s = sys(o.systemId), errors = [], warnings = [];
    const w = r(+o.w), h = r(+o.h), qty = o.qty === undefined || o.qty === '' ? 1 : Math.floor(+o.qty);
    const n = +o.panels || (s && s.defaultPanels) || 1;
    const out = { ok: false, errors, warnings, cuts: [], glass: [], hardware: [], panels: [], outer: { w: 0, h: 0 }, area: 0 };
    if (!s) { errors.push('לא נבחרה מערכת'); return out; }
    if (!(w > 0) || !(h > 0)) { errors.push('יש להזין רוחב וגובה'); return out; }
    if (w > 20000 || h > 20000) { errors.push('המידה גדולה מדי (עד 20 מטר)'); return out; }
    if (!(qty >= 1) || qty > 999) { errors.push('הכמות חייבת להיות 1 לפחות'); return out; }
    if (s.panels.indexOf(n) < 0) { errors.push('מספר הכנפיים לא מתאים למערכת'); return out; }
    const p = {};
    for (const d of s.params) {
      const raw = o.params && o.params[d.key];
      p[d.key] = raw === undefined || raw === null || raw === '' ? d.value : +raw;
      if (!Number.isFinite(p[d.key])) { errors.push('ערך לא תקין: ' + d.he); return out; }
    }
    if (!s.verified) warnings.push('מידות ההורדה הן ערכי דוגמה. יש לעדכן לפי דף היצרן ולבדוק על יחידה אחת לפני חיתוך.');

    const W = w - 2 * p.gap, H = h - (s.kind === 'shower' ? p.gap : 2 * p.gap);
    const cut = (profile, he, len, count, angle, pos) =>
      out.cuts.push({ id: profile + '-' + pos + '-' + out.cuts.length, profile, he, len: Math.floor(len + 1e-9), qty: count * qty, angle, pos }); // round down: a piece is never longer than calculated
    const pane = (he, gw, gh, count) =>
      out.glass.push({ he, w: Math.floor(gw), h: Math.floor(gh), qty: count * qty, area: Math.floor(gw) * Math.floor(gh) / 1e6 * count * qty });
    const hw = (he, count, unit) => out.hardware.push({ he, qty: unit === 'מ׳' ? r(count * qty * 10) / 10 : count * qty, unit: unit || 'יח׳' });
    out.outer = { w: W, h: H };

    if (s.kind === 'sliding') {
      cut('frame', 'משקוף עליון', W, 1, '45/45', 'top');
      cut('frame', 'משקוף תחתון', W, 1, '45/45', 'bottom');
      cut('frame', 'משקוף צד', H, 2, '45/45', 'side');
      const iw = W - 2 * p.frame, ih = H - 2 * p.frame;
      // n sashes cover the clear width; each meeting point overlaps. Four sashes meet head-on in the middle.
      const meets = n === 4 ? 2 : n - 1;
      const sw = (iw + meets * p.overlap) / n, sh = ih - p.sashH;
      if (!(p.rebate > 0 && p.rebate < p.sash)) { errors.push('כניסת הזכוכית חייבת להיות גדולה מ־0 וקטנה מרוחב פרופיל הכנף'); return out; }
      cut('sash', 'כנף אופקי', sw, 2 * n, '45/45', 'sash-h');
      cut('sash', 'כנף אנכי', sh, 2 * n, '45/45', 'sash-v');
      pane('זכוכית כנף', sw - 2 * p.sash + 2 * p.rebate, sh - 2 * p.sash + 2 * p.rebate, n);
      let x = p.frame;
      for (let i = 0; i < n; i++) {
        out.panels.push({ x: r(x), y: r(p.frame), w: r(sw), h: r(ih), opens: (n === 4 ? i % 2 === 0 : i < n / 2) ? 'right' : 'left' });
        x += sw - (n === 4 && i === 1 ? 0 : p.overlap);
      }
      hw('גלגלים', 2 * n); hw('ידית / סגר', n === 4 ? 1 : n - 1);
      hw('מברשת איטום', r((2 * n * (sw + sh)) / 100) / 10, 'מ׳');
      if (n === 4) warnings.push('בהזזה ב־4 כנפיים יש לאשר מול ספק הפרופילים את פרופיל המפגש האמצעי ואת מספר הידיות.');
      if (sh > 0 && sw / sh > 1.5) warnings.push('הכנף רחבה ביחס לגובה. כדאי לבדוק מגבלות יצרן.');
    } else if (s.kind === 'casement' || s.kind === 'fixed') {
      cut('frame', 'משקוף אופקי', W, 2, '45/45', 'top');
      cut('frame', 'משקוף אנכי', H, 2, '45/45', 'side');
      const iw = (W - 2 * p.frame - (n - 1) * p.mullion) / n, ih = H - 2 * p.frame;
      if (n > 1) cut('mullion', 'חלוקה אנכית', ih, n - 1, '90/90', 'mid');
      const fixed = s.kind === 'fixed';
      const sw = iw + (fixed ? 0 : 2 * p.sashLap), sh = ih + (fixed ? 0 : 2 * p.sashLap);
      if (!fixed) {
        cut('sash', 'כנף אופקי', sw, 2 * n, '45/45', 'sash-h');
        cut('sash', 'כנף אנכי', sh, 2 * n, '45/45', 'sash-v');
      }
      // Pocket PW x PH is the clear opening. Beads (butt joints) frame it: horizontals run the full PW, verticals fit between them (PH - 2*bead),
      // so the four beads close the pocket exactly. Sight opening = pocket - 2*bead; glass = sight + 2*rebate sits under the bead, so it fits the pocket only if rebate < bead.
      const PW = fixed ? iw : sw - 2 * p.sash, PH = fixed ? ih : sh - 2 * p.sash, iW = PW - 2 * p.bead, iH = PH - 2 * p.bead;
      if (!(p.rebate > 0 && p.rebate < p.bead)) { errors.push('כניסת הזכוכית חייבת להיות גדולה מ־0 וקטנה מגובה סרגל הזיגוג'); return out; }
      cut('bead', 'סרגל זיגוג אופקי', PW, 2 * n, '90/90', 'sash-h');
      cut('bead', 'סרגל זיגוג אנכי', PH - 2 * p.bead, 2 * n, '90/90', 'sash-v');
      pane(fixed ? 'זכוכית קבועה' : 'זכוכית כנף', iW + 2 * p.rebate, iH + 2 * p.rebate, n);
      for (let i = 0; i < n; i++) out.panels.push({ x: r(p.frame + i * (iw + p.mullion)), y: r(p.frame), w: r(iw), h: r(ih), opens: fixed ? 'fixed' : i % 2 ? 'right' : 'left' });
      if (!fixed) { hw('צירים', (sh > 1400 ? 3 : 2) * n); hw('ידית', n); }
      hw('גומי איטום', r(2 * n * (PW + PH) / 100) / 10, 'מ׳');
    } else if (s.kind === 'shower') {
      // Panels hang between two wall channels; the glass is cut square.
      cut('wall', 'פרופיל קיר', H, 2, '90/90', 'side');
      cut('track', 'מסילה עליונה', W - 2 * p.wall, 1, '90/90', 'top');
      cut('sill', 'סף תחתון', W - 2 * p.wall, 1, '90/90', 'bottom');
      const iw = W - 2 * p.wall, gw = (iw + (n - 1) * p.overlap) / n, gh = H - p.top - p.bottom;
      pane('זכוכית מחוסמת', gw + 2 * p.bite / n, gh, n); // glass only: bite goes into the wall profiles, tracks unchanged
      for (let i = 0; i < n; i++) out.panels.push({ x: r(p.wall + i * (gw - p.overlap)), y: r(p.top), w: r(gw), h: r(gh), opens: i === 0 && n > 1 ? 'fixed' : 'left' });
      const moving = Math.max(1, n - 1);
      hw('גלגלים', 2 * moving); hw('ידית', moving); hw('פס איטום', r(gh * n / 100) / 10, 'מ׳');
      warnings.push('זכוכית מחוסמת אינה ניתנת לחיתוך אחרי החיסום. יש לאשר מידה סופית לפני הזמנה.');
    } else { errors.push('סוג מערכת לא נתמך'); return out; }

    if (out.cuts.some(c => !(c.len > 0)) || out.glass.some(g => !(g.w > 0 && g.h > 0))) {
      errors.push('הפתח קטן מדי למערכת הזאת'); out.cuts = []; out.glass = []; out.hardware = []; out.panels = []; return out;
    }
    out.area = w * h * qty / 1e6; out.ok = true;
    return out;
  }


  /* Owner's own series (site/SERIES.md): every row of the series becomes one cut / glass / hardware line. */
  const S_KINDS = ['sliding', 'casement', 'fixed', 'door', 'tilt', 'shower'], S_PER = ['1', '2', '3', '4', 'n', '2n', 'n-1'], S_MODE = ['sub', 'subdiv', 'divsub'];
  function calcSeries(series, o) {
    const errors = [], warnings = [];
    const out = { ok: false, errors, warnings, cuts: [], glass: [], hardware: [], panels: [], outer: { w: 0, h: 0 }, area: 0 };
    const fail = m => { errors.push(m); return out; };
    const isO = v => v !== null && typeof v === 'object' && !Array.isArray(v);
    const A = (v, max) => (Array.isArray(v) && v.length <= max ? v : null);
    if (!isO(series) || !isO(o)) return fail('סדרה לא תקינה');
    const parts = A(series.parts, 40), glass = A(series.glass === undefined ? [] : series.glass, 10), hw = A(series.hardware === undefined ? [] : series.hardware, 20);
    const allowed = Array.isArray(series.panels) ? series.panels : null;
    if (!parts || !parts.length || !glass || !hw || !allowed || allowed.length > 8 || S_KINDS.indexOf(series.kind) < 0) return fail('סדרה לא תקינה');
    const w = +o.w, h = +o.h, n = +o.panels, qty = +o.qty;
    if (typeof o.w === 'boolean' || typeof o.h === 'boolean' || !(w >= 1 && w <= 20000) || !(h >= 1 && h <= 20000)) return fail('המידה חייבת להיות בין 1 ל־20000 מ״מ');
    if (!Number.isInteger(qty) || qty < 1 || qty > 999) return fail('הכמות חייבת להיות מספר שלם בין 1 ל־999');
    if (!Number.isInteger(n) || allowed.indexOf(n) < 0) return fail('מספר הכנפיים לא מתאים לסדרה');
    const base = { W: w, H: h };
    const cnt = per => ({ '1': 1, '2': 2, '3': 3, '4': 4, n, '2n': 2 * n, 'n-1': n - 1 })[per];
    // length of one row in mm (exact formula, floored by the caller); null = bad row
    const len = (row, who) => {
      const b = row && base[row.base], d = row && row.ded;
      if (b === undefined || S_MODE.indexOf(row.mode) < 0 || typeof d !== 'number' || !(d >= -1000 && d <= 1000)) { errors.push('שורה לא תקינה: ' + who); return null; }
      const L = row.mode === 'sub' ? b - d : row.mode === 'subdiv' ? (b - d) / n : b / n - d;
      // under 1 mm would floor to a zero-length piece
      if (!(L >= 1 && L <= 20000)) { errors.push('אורך לא תקין (' + (Number.isFinite(L) ? Math.floor(L) : 'NaN') + ') בשורה: ' + who); return null; }
      return Math.floor(L + 1e-9);
    };
    const nm = (x, i, what) => (isO(x) && typeof x.name === 'string' && x.name ? x.name : (errors.push(what + ' ' + (i + 1) + ': שם חסר'), ''));
    const profs = Array.isArray(series.profiles) ? series.profiles.filter(isO) : [];
    parts.forEach((x, i) => {
      const he = nm(x, i, 'פרופיל');
      if (!isO(x) || !he) return;
      const c = cnt(x.per);
      if (c === undefined || (x.angle !== '45' && x.angle !== '90')) { errors.push('שורה לא תקינה: ' + he); return; }
      if (c < 1) return;
      const L = len(x, he);
      if (L === null) return;
      const profile = (typeof x.code === 'string' && x.code) || he;
      const cut = { id: profile + '-p' + i + '-' + out.cuts.length, profile, he, len: L, qty: c * qty, angle: x.angle + '/' + x.angle, pos: 'p' + i };
      const pf = x.code && profs.find(q => q.code === x.code);
      if (pf) { cut.profileName = pf.name; if (pf.barLen >= 1000 && pf.barLen <= 7500) cut.barLen = pf.barLen; }
      out.cuts.push(cut);
    });
    glass.forEach((x, i) => {
      const he = nm(x, i, 'זכוכית');
      if (!isO(x) || !he) return;
      const c = cnt(x.per);
      if (c === undefined) { errors.push('שורה לא תקינה: ' + he); return; }
      if (c < 1) return;
      const gw = len(x.w, he), gh = len(x.h, he);
      if (gw === null || gh === null) return;
      out.glass.push({ he, w: gw, h: gh, qty: c * qty, area: gw * gh / 1e6 * c * qty });
    });
    hw.forEach((x, i) => {
      const he = nm(x, i, 'פריט');
      if (!isO(x) || !he) return;
      if ((x.per !== '1' && x.per !== 'n') || (x.unit !== 'pcs' && x.unit !== 'm') || !(typeof x.qty === 'number' && x.qty >= 0 && x.qty <= 1e5)) { errors.push('שורה לא תקינה: ' + he); return; }
      const c = x.qty * (x.per === 'n' ? n : 1) * qty;
      out.hardware.push({ he, qty: x.unit === 'm' ? r(c * 10) / 10 : c, unit: x.unit === 'm' ? 'מ׳' : 'יח׳' });
    });
    if (errors.length) { out.cuts = []; out.glass = []; out.hardware = []; return out; }
    if (series.verified !== true) warnings.push('סדרה לא מאומתת: יש לחתוך יחידה אחת ולבדוק לפני עבודה מלאה.');
    out.outer = { w, h }; out.area = w * h * qty / 1e6; out.ok = true;
    return out;
  }

  /* First-fit decreasing and best-fit decreasing; keeps whichever needs fewer bars. */
  function optimize(cuts, o) {
    // trim = what is cut off each bar end, its own saw cut included; then every piece costs one saw cut
    const kerf = +o.kerf || 0, trim = +o.trim || 0, groups = {};
    const kf = x => kerf * (x.angle === '45/45' ? Math.SQRT2 : 1); // a 45° saw cut removes kerf*sqrt2 along the bar
    for (const c of cuts) {
      const g = groups[c.profile] || (groups[c.profile] = { he: c.profile === 'wall' ? 'קיר' : c.he.split(' ')[0], list: [] });
      if (c.barLen > 0 && !g.barLen) g.barLen = c.barLen; // per-profile stock length (series profiles); o.barLen is the default
      for (let i = 0; i < c.qty; i++) g.list.push({ id: c.id, len: c.len, angle: c.angle });
    }
    return Object.keys(groups).map(profile => {
      const L = groups[profile].barLen || +o.barLen, bad = !(L > 0 && kerf >= 0 && trim >= 0 && L - 2 * trim > 0), room = bad ? 0 : L - 2 * trim;
      const list = groups[profile].list.sort((a, b) => b.len - a.len);
      const unplaced = list.filter(x => bad || x.len + kf(x) > room), fit = bad ? [] : list.filter(x => x.len + kf(x) <= room);
      const pack = best => {
        const bars = [];
        for (const x of fit) {
          let to = null, tight = Infinity;
          for (const b of bars) {
            const left = room - b.sum - b.kerf - x.len - kf(x); // saw cuts already on this bar count too
            if (left < 0) continue;
            if (!best) { to = b; break; }
            if (left < tight) { to = b; tight = left; }
          }
          if (!to) bars.push(to = { pieces: [], sum: 0, kerf: 0 });
          to.pieces.push(x); to.sum += x.len; to.kerf += kf(x);
        }
        return bars;
      };
      // exact minimum for small groups (branch and bound, capped), heuristics otherwise
      const exact = h => {
        if (fit.length > 14 || fit.length < 2) return null;
        let best = h.length, sol = null, steps = 0;
        const go = (i, bins) => {
          if (++steps > 2e5 || bins.length >= best) return;
          if (i === fit.length) { best = bins.length; sol = bins.map(q => ({ pieces: q.pieces.slice(), sum: q.sum, kerf: q.kerf })); return; }
          const x = fit[i], need = x.len + kf(x), seen = new Set();
          for (const q of bins) {
            const free = room - q.sum - q.kerf;
            if (free < need || seen.has(free)) continue;
            seen.add(free); q.pieces.push(x); q.sum += x.len; q.kerf += kf(x); go(i + 1, bins); q.pieces.pop(); q.sum -= x.len; q.kerf -= kf(x);
          }
          bins.push({ pieces: [x], sum: x.len, kerf: kf(x) }); go(i + 1, bins); bins.pop();
        };
        go(0, []); return sol;
      };
      const a = pack(false), b0 = pack(true), h = b0.length < a.length ? b0 : a, b = exact(h) || h, bars = b.map(q => ({ pieces: q.pieces, used: q.sum, waste: L - q.sum, left: r((room - q.sum - q.kerf) * 10) / 10 }));
      const used = bars.reduce((t, q) => t + q.used, 0);
      return { profile, he: groups[profile].he, barLen: L, bars, unplaced, totalWastePct: bars.length ? r((1 - used / (bars.length * L)) * 1000) / 10 : 0 };
    });
  }

  /* pieces longer than the bar, for the UI warning: [{profile, he, id, len}] */
  function unplaced(plan) { return plan.flatMap(g => g.unplaced.map(x => ({ profile: g.profile, he: g.he, id: x.id, len: x.len }))); }
  function price(res, plan, o) {
    const v = k => +o[k] || 0;
    const miss = unplaced(plan);
    if (miss.length) return { incomplete: true, unplaced: miss, materials: null, labour: null, margin: null, net: null, vat: null, total: null };
    const bars = plan.reduce((t, g) => t + g.bars.length, 0), m2 = res.glass.reduce((t, g) => t + g.area, 0);
    const materials = bars * v('barPrice') + m2 * v('glassPerM2') + v('hardware'), labour = v('labour');
    const margin = (materials + labour) * v('marginPct') / 100, net = materials + labour + margin, vat = net * v('vatPct') / 100;
    const c = x => r(x * 100) / 100;
    return { materials: c(materials), labour: c(labour), margin: c(margin), net: c(net), vat: c(vat), total: c(net + vat) };
  }

  function solve(A, b) {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
      if (Math.abs(A[p][i]) < 1e-10) return null;
      [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
      for (let j = i + 1; j < n; j++) {
        const f = A[j][i] / A[i][i];
        for (let k = i; k < n; k++) A[j][k] -= f * A[i][k];
        b[j] -= f * b[i];
      }
    }
    for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) b[i] -= A[i][k] * b[k]; b[i] /= A[i][i]; }
    return b;
  }
  /* map unit square -> image points (pixels already normalised) */
  function quadH(q) {
    const to = [[0, 0], [1, 0], [1, 1], [0, 1]], A = [], b = [];
    q.forEach((p, i) => { const [u, v] = to[i]; A.push([u, v, 1, 0, 0, 0, -p.x * u, -p.x * v]); b.push(p.x); A.push([0, 0, 0, u, v, 1, -p.y * u, -p.y * v]); b.push(p.y); });
    return solve(A, b);
  }
  /* The opening is taken as a true rectangle: its own four corners fix the perspective, and the
     lens fixes its proportions. The small reference is then needed for scale only, which is far
     steadier than stretching the perspective of a small sheet across a whole window. */
  function project(o, f) {
    const cx = o.imgW / 2, cy = o.imgH / 2, d = Math.hypot(o.imgW, o.imgH), nrm = p => ({ x: (p.x - cx) / d, y: (p.y - cy) / d });
    const m = quadH(o.target.map(nrm)); if (!m) return null;
    const len = (a, b, c) => Math.hypot(a / f, b / f, c), aspect = len(m[0], m[3], m[6]) / len(m[1], m[4], m[7]);
    const P = [];
    for (const r0 of o.ref) {
      const p = nrm(r0), q = solve([[m[0] - p.x * m[6], m[1] - p.x * m[7]], [m[3] - p.y * m[6], m[4] - p.y * m[7]]], [p.x - m[2], p.y - m[5]]);
      if (!q || m[6] * q[0] + m[7] * q[1] + 1 <= 1e-6) return null;
      P.push([q[0] * aspect, q[1]]);
    }
    const dd = (i, j) => Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]);
    const sw = o.refW / ((dd(0, 1) + dd(3, 2)) / 2), sh = o.refH / ((dd(0, 3) + dd(1, 2)) / 2), scale = (sw * o.refW + sh * o.refH) / (o.refW + o.refH);
    return { w: aspect * scale, h: scale, mismatch: Math.abs(sw / sh - 1) };
  }
  function convex(q) {
    const c = q.map((a, i) => { const b = q[(i + 1) % 4], d = q[(i + 2) % 4]; return (b.x - a.x) * (d.y - b.y) - (b.y - a.y) * (d.x - b.x); });
    return c.every(v => v > 1) ;
  }
  function measurePhoto(o) {
    const bad = m => ({ ok: false, w: 0, h: 0, errMm: 0, errors: [m] });
    if (!(o.refW > 0 && o.refH > 0) || !convex(o.ref) || !convex(o.target)) return bad('סמנו את הפינות לפי הסדר, בלי להצליב קווים');
    const F = 0.6; // phone main camera, focal length over image diagonal
    const m = project(o, F), steep = 'הזווית חדה מדי. צלמו שוב, ישר מול הפתח';
    if (!m) return bad(steep);
    if (m.mismatch > 0.08) return bad('הדף והפתח לא מסתדרים יחד. בדקו את הפינות ושהדף שטוח במישור הפתח');
    // error: each marked corner may be 1.5 px off, and the lens is only roughly known
    let e2 = 0; const add = (q, k) => { e2 += (k * Math.max(Math.abs(q.w - m.w), Math.abs(q.h - m.h))) ** 2; };
    for (const key of ['ref', 'target']) for (let i = 0; i < 4; i++) for (const ax of ['x', 'y']) {
      const t = { ...o, ref: o.ref.map(p => ({ ...p })), target: o.target.map(p => ({ ...p })) };
      t[key][i][ax] += 1;
      const q = project(t, F); if (!q) return bad(steep); add(q, 1.5);
    }
    const q = project(o, F * 1.15); if (q) add(q, 1);
    return { ok: true, w: r(m.w), h: r(m.h), errMm: Math.max(5, Math.ceil(2 * Math.sqrt(e2))), errors: [] };
  }
  root.AGEngine = { calc, calcSeries, optimize, price, unplaced, measurePhoto };
})(typeof window !== 'undefined' ? window : globalThis);
