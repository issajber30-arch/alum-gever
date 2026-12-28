/* All pictures are vector, so they stay sharp on any screen. draw(key, colour) -> SVG string. */
let uid = 0;
const shade = (hex, a) => '#' + [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(a > 0 ? v + (255 - v) * a : v * (1 + a)).toString(16).padStart(2, '0'); }).join('');

function monogram(flat) {
  const g = 'm' + ++uid;
  const A = 'M324 628L566 277L722 530C745 565 775 578 805 578C845 578 868 552 868 515L868 503L778 503L742 440L930 440L930 520C930 595 875 642 800 642C745 642 700 618 668 570L562 395L408 628Z';
  const arc = 'M626 374C655 312 712 273 780 273C832 273 878 293 911 330L868 374C845 351 815 338 780 338C722 338 678 378 668 441Z';
  const leg = 'M585 440L455 628L537 628L618 497Z';
  const all = `<path d="${arc}"/><path d="${leg}"/><path d="${A}"/>`;
  const dark = flat ? '#8d949b' : '#6b7279';
  return `<svg viewBox="314 262 632 396" role="img" aria-label="AG"><defs>
  <linearGradient id="${g}a" gradientUnits="userSpaceOnUse" x1="330" y1="600" x2="930" y2="520"><stop offset="0" stop-color="#c4c6c7"/><stop offset=".3" stop-color="#f4f4f2"/><stop offset=".48" stop-color="#c9cbcc"/><stop offset=".68" stop-color="${dark}"/><stop offset="1" stop-color="${shade(dark, -.18)}"/></linearGradient>
  <linearGradient id="${g}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(dark, -.25)}"/><stop offset=".6" stop-color="${shade(dark, .12)}"/><stop offset="1" stop-color="${shade(dark, -.1)}"/></linearGradient></defs>
  ${flat ? '' : `<g fill="#000" opacity=".28" transform="translate(10 14)">${all}</g><g fill="#23272b" transform="translate(3 6)">${all}</g>`}
  <g stroke="#fff" stroke-opacity=".45" stroke-width="1.6"><path d="${arc}" fill="url(#${g}b)"/><path d="${leg}" fill="url(#${g}b)"/><path d="${A}" fill="url(#${g}a)"/></g></svg>`;
}

/* mitred frame lit from the top left */
const frameSvg = (x, y, w, h, t, c) => {
  const q = (p, f) => `<path d="M${p}Z" fill="${f}" stroke="${shade(c, -.35)}" stroke-width=".5"/>`, X = x + w, Y = y + h;
  return q(`${x} ${y}H${X}L${X - t} ${y + t}H${x + t}`, shade(c, .22)) + q(`${x} ${y}L${x + t} ${y + t}V${Y - t}L${x} ${Y}`, shade(c, .1)) + q(`${X} ${y}L${X - t} ${y + t}V${Y - t}L${X} ${Y}`, shade(c, -.12)) + q(`${x} ${Y}L${x + t} ${Y - t}H${X - t}L${X} ${Y}`, shade(c, -.22));
};
const glassSvg = (x, y, w, h, id) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/><path d="M${x + w * .12} ${y + h}L${x + w * .55} ${y}H${x + w * .75}L${x + w * .32} ${y + h}Z" fill="#fff" opacity=".28"/>`;
const sashSvg = (x, y, w, h, t, c, id) => glassSvg(x + t, y + t, w - 2 * t, h - 2 * t, id) + frameSvg(x, y, w, h, t, c);
const grip = (x, y, h) => `<rect x="${x - 2}" y="${y - h / 2}" width="4" height="${h}" rx="2" fill="#dfe2e4" stroke="#50565c" stroke-width=".7"/>`;

const SECTION = {
  'profile-frame': 'M0 0H14V30H70V14H84V74H0ZM8 38V66H34V38ZM42 38V66H76V38Z',
  'profile-sash': 'M10 0H70V12H58V24H84V80H0V24H10ZM8 32V72H36V32ZM44 32V72H76V32ZM20 8V24H46V8Z',
  'profile-mullion': 'M30 0H54V44H84V60H0V44H30ZM37 7V44H47V7Z',
  'profile-track': 'M0 20H8V52H18V4H24V52H42V4H48V52H76V20H84V76H0ZM8 60V69H76V60Z',
  'profile-bead': 'M0 0H16L58 44V70H0ZM9 14V61H49V47Z',
  'profile-tube': 'M0 0H84V56H0ZM8 8V48H76V8Z',
  'profile-angle': 'M0 0H12V64H84V76H0Z',
  'profile-u': 'M0 0H12V64H72V0H84V76H0Z'
};
const poly = d => { // the sections only use absolute M, H, V, L and Z
  const loops = []; let p = [0, 0];
  for (const [, c, n] of d.matchAll(/([MHVLZ])([^MHVLZ]*)/g)) {
    const v = n.trim().split(/[ ,]+/).map(Number);
    if (c === 'Z') continue;
    p = c === 'H' ? [v[0], p[1]] : c === 'V' ? [p[0], v[0]] : [v[0], v[1]];
    c === 'M' ? loops.push([p]) : loops.at(-1).push(p);
  }
  return loops;
};
/* A solid sweep of the section towards (dx, dy): one shaded face per visible edge. */
const extrude = (d, c, dx, dy, light = '#dcdfe0') => {
  const loops = poly(d), faces = [];
  const inside = (x, y) => loops.reduce((n, l) => n + l.filter((a, i) => { const b = l[(i + 1) % l.length]; return a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]; }).length, 0) % 2 === 1;
  loops.forEach((l, li) => l.forEach((a, i) => {
    const b = l[(i + 1) % l.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    let nx = (b[1] - a[1]) / len, ny = (a[0] - b[0]) / len; if (inside(mx + nx * .1, my + ny * .1)) { nx = -nx; ny = -ny; }
    if (nx * dx + ny * dy > .01) faces.push({ a, b, k: mx * dx + my * dy, up: -ny, hole: li > 0 });
  }));
  const f = faces.sort((p, q) => p.k - q.k).map(({ a, b, up, hole }) => { const col = shade(c, hole ? -.6 : up > .5 ? .26 : up > .1 ? .12 : -.22); return `<path d="M${a}L${b}l${dx} ${dy}L${a[0] + dx} ${a[1] + dy}Z" fill="${col}" stroke="${hole ? col : shade(c, up > .5 ? .45 : -.05)}" stroke-width=".6"/>`; }).join('');
  return `${f}<path d="${d}" fill-rule="evenodd" fill="${light}" stroke="#4d545a" stroke-width=".8"/>`;
};

const DRAW = {
  sliding: (c, g) => frameSvg(20, 20, 200, 160, 9, c) + sashSvg(28, 29, 98, 142, 9, c, g) + sashSvg(114, 29, 98, 142, 9, c, g) + grip(119, 100, 26),
  slidedoor: (c, g) => frameSvg(12, 10, 216, 180, 7, c) + sashSvg(19, 17, 72, 166, 7, c, g) + sashSvg(84, 17, 72, 166, 7, c, g) + sashSvg(149, 17, 72, 166, 7, c, g) + grip(88, 105, 34) + grip(153, 105, 34),
  casement: (c, g) => frameSvg(35, 20, 170, 160, 9, c) + `<rect x="44" y="29" width="76" height="142" fill="#bfd3dc"/>` + `<g transform="matrix(.72 .16 0 1 12 -7)">${sashSvg(44, 29, 76, 142, 9, c, g)}</g>` + sashSvg(120, 29, 76, 142, 9, c, g) + grip(124, 100, 24),
  tilt: (c, g) => frameSvg(55, 15, 130, 170, 9, c) + `<path d="M64 176L58 34H182L176 176Z" fill="${shade(c, -.1)}"/>` + `<path d="M75 165L70 46H170L165 165Z" fill="url(#${g})"/><path d="M88 165L128 46H146L108 165Z" fill="#fff" opacity=".28"/>` + grip(171, 105, 24),
  fixed: (c, g) => sashSvg(20, 20, 200, 160, 10, c, g),
  door: (c, g) => frameSvg(70, 8, 100, 184, 7, c) + sashSvg(77, 15, 86, 170, 12, c, g) + `<rect x="89" y="112" width="62" height="9" fill="${c}"/>` + grip(157, 106, 30),
  soliddoor: c => frameSvg(70, 8, 100, 184, 7, c) + `<rect x="77" y="15" width="86" height="170" fill="${c}"/>` + [40, 66, 92, 118, 144].map(y => `<path d="M77 ${y}H163" stroke="${shade(c, -.4)}" stroke-width="2"/><path d="M77 ${y + 2}H163" stroke="${shade(c, .35)}" stroke-width="1"/>`).join('') + grip(155, 104, 60),
  'shower-front': (c, g) => glassSvg(34, 18, 90, 164, g) + glassSvg(116, 18, 90, 164, g) + `<rect x="24" y="12" width="192" height="9" fill="${shade(c, .1)}"/><rect x="24" y="180" width="192" height="6" fill="${shade(c, -.15)}"/><rect x="24" y="12" width="9" height="174" fill="${c}"/><rect x="207" y="12" width="9" height="174" fill="${shade(c, -.1)}"/><path d="M116 21V180M124 21V180" stroke="#7fa0ad"/>` + grip(130, 100, 40) + [128, 194].map(x => `<circle cx="${x}" cy="17" r="5" fill="#dfe2e4" stroke="#50565c"/>`).join(''),
  'shower-corner': (c, g) => `<path d="M30 160L120 188L212 160L122 136Z" fill="#d6d4cf"/><path d="M30 20L120 38V188L30 160Z" fill="url(#${g})"/><path d="M120 38L212 20V160L120 188Z" fill="url(#${g})" opacity=".8"/><path d="M50 166L84 31L98 34L66 171Z" fill="#fff" opacity=".3"/><path d="M30 20L120 38L212 20" fill="none" stroke="${c}" stroke-width="7"/><path d="M30 160L120 188L212 160" fill="none" stroke="${shade(c, -.2)}" stroke-width="6"/><path d="M30 17V163M212 17V163M120 36V190" stroke="${c}" stroke-width="6"/>` + grip(108, 112, 38) + grip(133, 112, 38),
  'shower-walkin': (c, g) => `<path d="M20 176H220L200 190H40Z" fill="#d6d4cf"/>` + glassSvg(40, 18, 116, 160, g) + `<rect x="34" y="14" width="8" height="166" fill="${c}"/><rect x="34" y="176" width="124" height="5" fill="${shade(c, -.2)}"/><rect x="154" y="18" width="4" height="160" fill="${shade(c, .2)}"/><path d="M154 24L214 14" stroke="${c}" stroke-width="5"/>`,
  pergola: c => `<path d="M20 186H222L200 194H44Z" fill="#c9c6c0"/>` + [[36, 66, 118], [190, 66, 118], [66, 48, 120], [212, 48, 120]].map(([x, y, h], i) => `<rect x="${x}" y="${y}" width="${i < 2 ? 10 : 7}" height="${h}" fill="${shade(c, i < 2 ? .08 : -.25)}"/>`).join('') + `<path d="M28 60L62 40H222L206 60Z" fill="${shade(c, -.3)}"/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${34 + i * 19} 58L${66 + i * 18} 38h7L${43 + i * 19} 58Z" fill="${shade(c, .25)}"/>`).join('') + `<rect x="26" y="56" width="184" height="12" fill="${c}"/><path d="M26 57H210" stroke="${shade(c, .5)}"/>`,
  railing: (c, g) => [22, 88, 154].map(x => glassSvg(x + 4, 66, 58, 96, g)).join('') + [16, 82, 148, 214].map(x => `<rect x="${x}" y="54" width="9" height="124" fill="${c}"/><rect x="${x}" y="54" width="3" height="124" fill="${shade(c, .35)}"/>`).join('') + `<rect x="8" y="46" width="224" height="11" rx="4" fill="${shade(c, .12)}"/><rect x="8" y="178" width="224" height="8" fill="#b9b6b0"/>`,
  shutter: c => `<rect x="30" y="14" width="180" height="30" rx="3" fill="${shade(c, -.1)}"/><path d="M30 17H210" stroke="${shade(c, .4)}" stroke-width="2"/>` + Array.from({ length: 11 }, (_, i) => `<rect x="40" y="${44 + i * 12}" width="160" height="11.5" fill="${shade(c, .1)}"/><rect x="40" y="${52 + i * 12}" width="160" height="4" fill="${shade(c, -.3)}"/>`).join('') + `<rect x="32" y="44" width="9" height="142" fill="${shade(c, -.2)}"/><rect x="199" y="44" width="9" height="142" fill="${shade(c, -.3)}"/>`,
  screen: c => `<rect x="50" y="24" width="140" height="152" fill="#cfd6d8"/>` + Array.from({ length: 24 }, (_, i) => `<path d="M${52 + i * 6} 24V176" stroke="#59626a" stroke-width=".7"/>`).join('') + Array.from({ length: 26 }, (_, i) => `<path d="M50 ${26 + i * 6}H190" stroke="#59626a" stroke-width=".7"/>`).join('') + frameSvg(42, 16, 156, 168, 9, c) + grip(191, 100, 24),
  facade: (c, g) => [0, 1, 2].map(j => [0, 1, 2, 3].map(i => glassSvg(16 + i * 53, 12 + j * 60, 49, 56, g)).join('')).join('') + [0, 1, 2, 3, 4].map(i => `<rect x="${11 + i * 53}" y="8" width="6" height="184" fill="${c}"/><path d="M${12 + i * 53} 8V192" stroke="${shade(c, .45)}"/>`).join('') + [0, 1, 2, 3].map(i => `<rect x="11" y="${7 + i * 60}" width="218" height="5" fill="${shade(c, -.15)}"/>`).join(''),
  kitchen: (c, g) => [0, 1, 2].map(i => sashSvg(14 + i * 71, 12, 68, 64, 6, c, g)).join('') + `<rect x="10" y="102" width="220" height="8" fill="#b9b6b0"/>` + [0, 1, 2].map(i => `<rect x="${14 + i * 71}" y="112" width="68" height="72" fill="${shade(c, .06)}"/>` + frameSvg(14 + i * 71, 112, 68, 72, 5, c) + `<rect x="${32 + i * 71}" y="122" width="32" height="3" fill="#dfe2e4" stroke="#50565c" stroke-width=".5"/>`).join(''),
  handle: c => `<rect x="62" y="48" width="30" height="104" rx="8" fill="${shade(c, -.12)}"/><rect x="66" y="50" width="6" height="98" rx="3" fill="${shade(c, .35)}"/><path d="M72 92H178a11 11 0 0 1 0 22H72Z" fill="${c}"/><path d="M76 96H178" stroke="${shade(c, .5)}" stroke-width="3" stroke-linecap="round"/><circle cx="77" cy="64" r="4" fill="#60676d"/><circle cx="77" cy="138" r="4" fill="#60676d"/>`,
  roller: () => `<path d="M40 70H200V116H176L166 98H74L64 116H40Z" fill="#aeb4b8" stroke="#5a6067"/><path d="M44 74H196" stroke="#fff" stroke-width="2"/>` + [84, 156].map(x => `<circle cx="${x}" cy="122" r="30" fill="#33383d"/><circle cx="${x}" cy="122" r="21" fill="#d6dadc"/><circle cx="${x}" cy="122" r="12" fill="#8b9298"/><circle cx="${x}" cy="122" r="5" fill="#33383d"/>`).join(''),
  seal: () => `<path d="M170 100a50 50 0 1 0-50 50h100" fill="none" stroke="#1e2124" stroke-width="16"/><path d="M148 100a28 28 0 1 0-28 28" fill="none" stroke="#1e2124" stroke-width="12"/><path d="M174 100a54 54 0 1 0-54 54h100" fill="none" stroke="#6b7278" stroke-width="2"/><circle cx="220" cy="150" r="9" fill="#41474c"/><circle cx="220" cy="150" r="4" fill="#14171a"/>`
};
function draw(key, color) {
  const g = 'g' + ++uid;
  const body = SECTION[key] ? `<g transform="translate(34 96) scale(1.15)">${extrude(SECTION[key], color, 88, -68)}</g>` : (DRAW[key] || DRAW.fixed)(color, g);
  return `<svg viewBox="0 0 240 200" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#dfecf1"/><stop offset="1" stop-color="#8fb0be"/></linearGradient></defs>${body}</svg>`;
}

/* rack of extrusions for the first screen: far things first, so each length passes behind its neighbour */
function rack(color) {
  const D = [620, -330], row = (keys, base, x0) => keys.map((k, i) => {
    const h = Math.max(...poly(SECTION[k]).flat().map(p => p[1]));
    return `<g transform="translate(${x0 + i * 122} ${base - h * 1.12}) scale(1.12)">${extrude(SECTION[k], i % 2 ? shade(color, .07) : color, ...D)}</g>`;
  }).join('');
  const shelf = (y, x) => `<g transform="translate(${x} ${y})">${extrude('M0 0H800V13H0Z', '#4a5157', ...D, '#7c848a')}</g>`;
  return `<svg viewBox="0 60 800 500" preserveAspectRatio="xMinYMax slice" aria-hidden="true">${shelf(530, -8)}${row(['profile-track', 'profile-frame', 'profile-tube', 'profile-sash', 'profile-u', 'profile-mullion'], 530, 24)}${shelf(372, -8)}${row(['profile-sash', 'profile-u', 'profile-mullion', 'profile-tube', 'profile-frame', 'profile-track'], 372, 24)}</svg>`;
}

/* dimensioned drawing of a calculated unit */
function unitSvg(res, o, color, labels) {
  const g = 'g' + ++uid, W = res.outer.w, H = res.outer.h, k = 420 / Math.max(W, H * 1.25), w = W * k, h = H * k, x0 = 76, y0 = 20;
  const t = kind => Math.max(4, kind * k), shower = o.kind === 'shower';
  const panes = res.panels.map((p, i) => {
    const x = x0 + p.x * k, y = y0 + p.y * k, pw = p.w * k, ph = p.h * k, cx = x + pw / 2, cy = y + ph / 2;
    const base = o.kind === 'fixed' || shower ? glassSvg(x, y, pw, ph, g) + `<rect x="${x}" y="${y}" width="${pw}" height="${ph}" fill="none" stroke="#6f8f9c"/>` : sashSvg(x, y, pw, ph, t(o.sash), color, g);
    const a = p.opens === 'right' ? 1 : -1;
    const mark = p.opens === 'fixed' ? '' : o.kind === 'casement' ? `<path d="M${a < 0 ? x + pw : x} ${y}L${a < 0 ? x : x + pw} ${cy}L${a < 0 ? x + pw : x} ${y + ph}" fill="none" stroke="#22262a" stroke-dasharray="5 4"/>` : `<path d="M${cx - 18 * a} ${cy}H${cx + 18 * a}m${-7 * a} -6l${7 * a} 6l${-7 * a} 6" fill="none" stroke="#22262a" stroke-width="2.5"/>`;
    return base + mark;
  }).join('');
  const dim = (d, x, y, txt, rot) => `<path d="${d}" stroke="currentColor" fill="none"/><text x="${x}" y="${y}" ${rot ? `transform="rotate(-90 ${x} ${y})"` : ''} text-anchor="middle" font-size="17" font-weight="700" fill="currentColor" direction="ltr">${txt}</text>`;
  const yb = y0 + h + 22, xb = x0 - 22;
  return `<svg viewBox="0 0 ${w + 100} ${h + 66}" role="img" aria-label="${labels.alt}"><defs><linearGradient id="${g}" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#dfecf1"/><stop offset="1" stop-color="#8fb0be"/></linearGradient></defs>
  ${frameSvg(x0, y0, w, h, t(o.frame), color)}<rect x="${x0 + t(o.frame)}" y="${y0 + t(o.frame)}" width="${w - 2 * t(o.frame)}" height="${h - 2 * t(o.frame)}" fill="${shade(color, -.3)}"/>${panes}
  ${dim(`M${x0} ${yb}H${x0 + w}M${x0} ${yb - 7}v14M${x0 + w} ${yb - 7}v14`, x0 + w / 2, yb + 24, labels.w)}
  ${dim(`M${xb} ${y0}V${y0 + h}M${xb - 7} ${y0}h14M${xb - 7} ${y0 + h}h14`, xb - 12, y0 + h / 2, labels.h, true)}</svg>`;
}

/* CAD-style elevation for quotes: black on white, mm in, cm labels out. elevation(spec, opts) -> SVG string. */
function elevation(spec, opts) {
  const s = spec || {}, lang = (opts && opts.lang) || 'he', id = 'e' + ++uid;
  if (s.kind === 'special') return '';
  const num = (v, d) => { v = Number(v); return Number.isFinite(v) ? v : d; };
  const W = Math.min(Math.max(num(s.w, 1000), 1), 20000), H = Math.min(Math.max(num(s.h, 1000), 1), 20000), B = Math.min(Math.max(num(s.box, 0), 0), 5000);
  const kind = ['sliding', 'casement', 'tilt', 'fixed', 'door', 'shower', 'shutter'].includes(s.kind) ? s.kind : 'fixed';
  const n = Math.min(8, Math.max(1, Math.round(num(s.panels, kind === 'door' ? 1 : 2)))), tracks = num(s.tracks, 0);
  const L = ({ he: { tracks: 'מסילות', fixed: 'קבוע', box: 'ארגז', net: 'רשת' }, ar: { tracks: 'مسارات', fixed: 'ثابت', box: 'علبة', net: 'شبك' }, en: { tracks: 'tracks', fixed: 'Fixed', box: 'Box', net: 'Net' } })[lang] || {};
  const T = Object.assign({ tracks: 'tracks', fixed: 'Fixed', box: 'Box', net: 'Net' }, L);
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const cm = v => esc(+(v / 10).toFixed(1));
  const f = v => +v.toFixed(2);
  const k = Math.min(280 / W, 280 / (H + B)), w = W * k, h = H * k, bh = B > 0 ? Math.max(B * k, 14) : 0;
  const notes = [];
  if (kind === 'sliding' && tracks) notes.push(`${esc(tracks)} ${esc(T.tracks)}`);
  if (kind === 'sliding' && s.net) notes.push(esc(T.net));
  const ml = 40, mb = 36 + (notes.length ? 12 : 0), vbW = Math.max(ml + w + 14, 150), x0 = ml + (vbW - (ml + w + 14)) / 2, y0 = 12 + bh, vbH = y0 + h + mb;
  const IK = '#000', GL = '#e3f0f6', t = Math.min(5, w / 8, h / 8), st = Math.min(3.2, t);
  const rect = (x, y, a, b, fill, sw = 1) => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(a, 0))}" height="${f(Math.max(b, 0))}" fill="${fill}" stroke="${IK}" stroke-width="${sw}"/>`;
  const line = (x1, y1, x2, y2, sw = .7, extra = '') => `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke="${IK}" stroke-width="${sw}" fill="none" ${extra}/>`;
  const text = (x, y, sz, txt, extra = '') => `<text x="${f(x)}" y="${f(y)}" font-family="Arial,Helvetica,sans-serif" font-size="${sz}" text-anchor="middle" fill="${IK}" ${extra}>${txt}</text>`;
  const D = 'stroke-dasharray="3 2"';
  const vee = (x, y, a, b, hingeLeft) => { const ax = hingeLeft ? x : x + a, ox = hingeLeft ? x + a : x; return line(ox, y, ax, y + b / 2, .7, D) + line(ox, y + b, ax, y + b / 2, .7, D); };
  const tiltV = (x, y, a, b) => line(x, y, x + a / 2, y + b, .7, D) + line(x + a, y, x + a / 2, y + b, .7, D);
  const hatch = (x, y, a, b) => `<rect x="${f(x)}" y="${f(y)}" width="${f(a)}" height="${f(b)}" fill="url(#${id}h)" stroke="${IK}" stroke-width=".6"/>`;
  const handle = (x, y, b) => rect(x - .8, y - Math.min(8, b / 4), 1.6, Math.min(16, b / 2), IK, .3);
  const ix = x0 + t, iy = y0 + t, iw = w - 2 * t;
  let ih = h - 2 * t, body = '';
  if (kind === 'sliding' || kind === 'shutter') {
    const tb = Math.min(7, h / 8); ih = h - t - tb;
    const ov = Math.min(6, iw / (n * 4)), sw = (iw + (n - 1) * ov) / n, sx = i => ix + i * (sw - ov);
    const slats = (x, y, a, b) => rect(x + st, y + st, a - 2 * st, b - 2 * st, '#fff', .4) + Array.from({ length: Math.max(0, Math.floor((b - 2 * st) / 3.5)) }, (_, j) => line(x + st, y + st + (j + 1) * 3.5, x + a - st, y + st + (j + 1) * 3.5, .3)).join('');
    const sash = i => {
      const x = sx(i), nt = s.net && kind === 'sliding' && i === n - 1;
      const g = kind === 'shutter' ? slats(x, iy, sw, ih) : nt ? hatch(x + st, iy + st, sw - 2 * st, ih - 2 * st) : rect(x + st, iy + st, sw - 2 * st, ih - 2 * st, GL, .5);
      let o = rect(x, iy, sw, ih, '#fff', 1.1) + g;
      const mov = n === 2 ? i === 1 : n >= 3 && i >= 1 && i <= n - 2;
      if (mov) {
        const left = n === 2 ? true : i < n / 2, al = Math.min(sw * .5, 30), ay = iy + ih * .3, cx = x + sw / 2, d = left ? -1 : 1;
        o += `<g stroke="#fff" stroke-width="3" paint-order="stroke">${line(cx - d * al / 2, ay, cx + d * al / 2, ay, 1)}</g>` + line(cx - d * al / 2, ay, cx + d * al / 2, ay, 1) + `<path d="M${f(cx + d * al / 2)} ${f(ay)}l${-d * 4} -2.5v5Z" fill="${IK}"/>`;
        o += handle(n === 2 ? x + st / 2 : left ? x + sw - st / 2 : x + st / 2, iy + ih / 2, ih);
      }
      return o;
    };
    const idx = [...Array(n).keys()];
    body = idx.filter(i => i % 2 === 0).map(sash).join('') + idx.filter(i => i % 2).map(sash).join('');
    if (s.meeting && n >= 2) body += rect(ix + Math.floor(n / 2) * (sw - ov) + ov / 2 - 1.3, iy, 2.6, ih, IK, .3);
    const m = Math.min(5, Math.max(1, Math.ceil(tracks) || 2));
    body += Array.from({ length: m }, (_, j) => line(ix, y0 + h - tb + (j + 1) * tb / (m + 1), ix + iw, y0 + h - tb + (j + 1) * tb / (m + 1), .5)).join('');
  } else if (kind === 'casement' || kind === 'tilt') {
    const sw = iw / n, fb = Math.min(Math.max(num(s.fixedBottom, 0), 0), H * .7) * k, sh = ih - fb;
    if (fb > 0) body += rect(ix, iy + sh, iw, fb, '#fff', 1.1) + rect(ix + st, iy + sh + st, iw - 2 * st, fb - 2 * st, GL, .5);
    for (let i = 0; i < n; i++) {
      const x = ix + i * sw, hl = n === 1 ? true : i < n / 2;
      body += rect(x, iy, sw, sh, '#fff', 1.1) + rect(x + st, iy + st, sw - 2 * st, sh - 2 * st, GL, .5);
      body += vee(x + st, iy + st, sw - 2 * st, sh - 2 * st, hl) + (kind === 'tilt' ? tiltV(x + st, iy + st, sw - 2 * st, sh - 2 * st) : '') + handle(hl ? x + sw - st / 2 : x + st / 2, iy + sh / 2, sh);
    }
  } else if (kind === 'door') {
    const lv = Math.min(2, n), sw = iw / lv, tb = Math.min(3, t);
    ih = h - t - tb;
    for (let i = 0; i < lv; i++) {
      const x = ix + i * sw, hl = lv === 1 ? true : i === 0;
      body += rect(x, iy, sw, ih, '#fff', 1.1) + rect(x + st, iy + st, sw - 2 * st, ih - 2 * st, GL, .5) + vee(x + st, iy + st, sw - 2 * st, ih - 2 * st, hl) + handle(hl ? x + sw - st / 2 : x + st / 2, iy + ih * .55, ih);
    }
    body += rect(ix, y0 + h - tb, iw, tb, IK, .3);
  } else if (kind === 'shower') {
    const pw = 2.5, gw = (iw - 2 * pw) / n; ih = h - t;
    for (let i = 0; i < n; i++) body += rect(ix + pw + i * gw, iy, gw, ih, GL, .8);
    body += rect(ix, iy, pw, ih, '#bbb', .6) + rect(ix + iw - pw, iy, pw, ih, '#bbb', .6) + handle(ix + pw + gw * Math.ceil(n / 2) - 3, iy + ih / 2, ih);
  } else { // fixed
    const gw = iw / n;
    for (let i = 0; i < n; i++) body += rect(ix + i * gw, iy, gw, ih, GL, .6) + (gw > 36 ? text(ix + (i + .5) * gw, iy + ih / 2 + 3, 9, esc(T.fixed)) : '');
  }
  const frame = kind === 'shower' ? line(x0, y0, x0 + w, y0, 1.2) : `<rect x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="${f(h)}" fill="#fff" stroke="${IK}" stroke-width="1.6"/>`;
  const box = bh ? rect(x0, y0 - bh, w, bh, '#f0f0f0', 1.4) + Array.from({ length: Math.floor(bh / 3.5) }, (_, j) => line(x0 + 1.5, y0 - bh + (j + 1) * 3.5, x0 + w - 1.5, y0 - bh + (j + 1) * 3.5, .3)).join('') + text(x0 + w / 2, y0 - bh / 2 + 2.6, Math.min(8, bh - 4), `${esc(T.box)} ${cm(B)}`, 'paint-order="stroke" stroke="#f0f0f0" stroke-width="2"') : '';
  const tk = (x, y) => line(x - 2.5, y + 2.5, x + 2.5, y - 2.5, 1);
  const yb = y0 + h + 12, xl = x0 - 12, ytop = y0 - bh;
  const hLab = B > 0 ? `${cm(H)} + ${cm(B)}` : cm(H);
  const dims = line(x0, yb, x0 + w, yb, .6) + line(x0, y0 + h + 2, x0, yb + 4, .4) + line(x0 + w, y0 + h + 2, x0 + w, yb + 4, .4) + tk(x0, yb) + tk(x0 + w, yb) +
    text(x0 + w / 2, yb + 13, 12, cm(W), 'font-weight="700" direction="ltr"') +
    line(xl, ytop, xl, y0 + h, .6) + line(x0 - 2, ytop, xl - 4, ytop, .4) + line(x0 - 2, y0 + h, xl - 4, y0 + h, .4) + tk(xl, ytop) + tk(xl, y0 + h) +
    text(0, 0, 12, hLab, `font-weight="700" direction="ltr" transform="translate(${f(xl - 4)} ${f((ytop + y0 + h) / 2)}) rotate(-90)"`) +
    (notes.length ? text(x0 + w / 2, yb + 26, 9, notes.join(' · '), `direction="${lang === 'en' ? 'ltr' : 'rtl'}" unicode-bidi="embed"`) : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(vbW)} ${f(vbH)}" role="img" aria-label="${cm(W)} × ${cm(H)}"><defs><pattern id="${id}h" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="3" fill="#fff"/><path d="M0 0V3" stroke="#000" stroke-width=".6"/></pattern></defs><rect width="100%" height="100%" fill="#fff"/>${frame}${body}${box}${dims}</svg>`;
}
