/* AR preview. window.AGAR = { supported(), open(item,{w,h,colorHex}), preload(), build(item,opts) }.
   Builds a real-size parametric model (mm -> metres, origin bottom centre, facing +Z), then:
   iOS -> USDZ + AR Quick Look; Android -> GLB + <model-viewer ar>; desktop -> 3D orbit dialog.
   three.js and model-viewer are vendored in vendor/ and only loaded on first use. */
(() => {
  const BASE = new URL('vendor/', document.currentScript.src).href, MM = 1e-3;
  const WALL = new Set(['sliding', 'slidedoor', 'casement', 'tilt', 'fixed', 'facade', 'kitchen', 'screen', 'shutter']);
  const DEF = { sliding: [1500, 1200], slidedoor: [2400, 2100], casement: [1000, 1200], tilt: [600, 900], fixed: [1000, 1000], door: [900, 2100], soliddoor: [900, 2100],
    'shower-front': [1200, 2000], 'shower-corner': [1000, 2000], 'shower-walkin': [900, 2000], pergola: [3000, 2600], railing: [3000, 1000], shutter: [1200, 1400],
    screen: [800, 1000], facade: [3000, 3000], kitchen: [1800, 1200], handle: [160, 30], roller: [100, 50], seal: [1000, 10] };
  const T9 = { he: { close: 'סגירה', ar: 'הצג במרחב שלך', hint: 'פתחו את האתר בטלפון כדי לראות את המוצר בגודל אמיתי בחדר שלכם.', noxr: 'תצוגת AR בגודל אמיתי דורשת Chrome עם ARCore (WebXR). אפשר להסתובב סביב הדגם כאן.', err: 'לא ניתן לטעון את תצוגת ה־AR.' },
    ar: { close: 'إغلاق', ar: 'اعرض في مساحتك', hint: 'افتح الموقع على الهاتف لرؤية المنتج بحجمه الحقيقي في غرفتك.', noxr: 'يتطلب عرض الواقع المعزز بالحجم الحقيقي متصفح Chrome مع ARCore (WebXR). يمكنك تدوير النموذج هنا.', err: 'تعذر تحميل عرض الواقع المعزز.' },
    en: { close: 'Close', ar: 'View in your space', hint: 'Open this site on your phone to see the product at real size in your room.', noxr: 'Real-size AR needs Chrome with ARCore (WebXR). You can still orbit the model here.', err: 'Could not load the AR preview.' } };
  const tr = k => (T9[(document.documentElement.lang || 'en').slice(0, 2)] || T9.en)[k];

  const supported = () => {
    const ios = !!document.createElement('a').relList?.supports?.('ar'), android = /Android/i.test(navigator.userAgent);
    return { ios, android, desktop: !ios && !android };
  };

  let lib = null;
  const load = () => lib || (lib = Promise.all([import(BASE + 'three/three.module.min.js'), import(BASE + 'three/exporters/GLTFExporter.js'), import(BASE + 'three/exporters/USDZExporter.js')])
    .then(([T, g, u]) => ({ T, GLTFExporter: g.GLTFExporter, USDZExporter: u.USDZExporter })).catch(e => { lib = null; throw e; }));
  let mvLoad = null;
  const loadMV = () => mvLoad || (mvLoad = import(BASE + 'model-viewer/model-viewer.min.js').catch(e => { mvLoad = null; throw e; }));
  const preload = () => (supported().ios ? load() : Promise.all([load(), loadMV()])).then(() => {});

  /* ---- parametric model. All inputs mm; box(name, mat, x0,y0,z0, w,h,d) fills [x0,x0+w]x[y0,y0+h]x[z0,z0+d] ---- */
  function model(T, item, o) {
    const key = item?.draw || 'fixed', [dw, dh] = DEF[key] || [1000, 1000], cl = v => Math.min(20000, Math.max(50, Math.round(+v) || 0));
    const isProfile = key.startsWith('profile-');
    const W = cl(o.w || dw), H = cl(o.h || (isProfile ? 1000 : dh));
    const hex = /^#[0-9a-f]{6}$/i.test(o.colorHex || '') ? o.colorHex : '#9ea4a9';
    const metal = new T.MeshStandardMaterial({ color: hex, metalness: 0.6, roughness: 0.35 });
    const glass = new T.MeshPhysicalMaterial({ color: 0xdfeef5, metalness: 0, roughness: 0.05, transmission: 1, ior: 1.5, thickness: 0.01, transparent: true, opacity: 0.3 });
    const mesh = new T.MeshStandardMaterial({ color: 0x59626a, metalness: 0.2, roughness: 0.8, transparent: true, opacity: 0.35 });
    const g = new T.Group(); g.name = 'AGAR-' + key;
    const box = (name, mat, x, y, z, w, h, d, rx = 0) => {
      if (w <= 0 || h <= 0 || d <= 0) return;
      const m = new T.Mesh(new T.BoxGeometry(w * MM, h * MM, d * MM), mat); m.name = name;
      m.position.set((x + w / 2) * MM, (y + h / 2) * MM, (z + d / 2) * MM); m.rotation.x = rx; g.add(m);
    };
    const frame = (p, x, y, w, h, t, z, d) => { // butt-jointed rectangle, left/right full height
      box(p + '-left', metal, x, y, z, t, h, d); box(p + '-right', metal, x + w - t, y, z, t, h, d);
      box(p + '-top', metal, x + t, y + h - t, z, w - 2 * t, t, d); box(p + '-bottom', metal, x + t, y, z, w - 2 * t, t, d);
    };
    const pane = (x, y, w, h, zc, th = 6) => box('glass', glass, x, y, zc - th / 2, w, h, th);
    const sash = (n, x, y, w, h, t, zc, d) => { frame('sash' + n, x, y, w, h, t, zc - d / 2, d); pane(x + t, y + t, w - 2 * t, h - 2 * t, zc); };
    const hx = -W / 2;
    const handle = (x, y) => box('handle', metal, x, y, 18, 20, 120, 25);
    const windowFrame = (t = 45) => frame('frame', hx, 0, W, H, t, -35, 70);
    const casement = n => { windowFrame(); const t = 45, iw = (W - 2 * t) / n; for (let i = 0; i < n; i++) sash(i, hx + t + i * iw, t, iw, H - 2 * t, 40, 0, 40); };

    if (isProfile) {
      const loops = typeof poly === 'function' && typeof SECTION === 'object' && SECTION[key] ? poly(SECTION[key]) : null;
      let geo;
      if (loops) { // draw.js sections are 84x~80 units, read as mm; y points down so flip it
        const sh = new T.Shape(loops[0].map(([x, y]) => new T.Vector2(x * MM, -y * MM)));
        sh.holes = loops.slice(1).map(l => new T.Path(l.map(([x, y]) => new T.Vector2(x * MM, -y * MM))));
        geo = new T.ExtrudeGeometry(sh, { depth: H * MM, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); geo.translate(-42 * MM, 0, 0);
      } else geo = new T.BoxGeometry(84 * MM, H * MM, 60 * MM).translate(0, H * MM / 2, 30 * MM); // shortcut: generic box when draw.js sections are missing
      const m = new T.Mesh(geo, metal); m.name = 'frame-profile'; g.add(m);
    } else switch (key) {
      case 'sliding': case 'slidedoor': {
        windowFrame(); const n = key === 'sliding' ? 2 : 3, t = 45, ov = 50, sw = (W - 2 * t + ov * (n - 1)) / n;
        for (let i = 0; i < n; i++) sash(i, hx + t + i * (sw - ov), t, sw, H - 2 * t, 35, i % 2 ? -15 : 15, 30);
        break;
      }
      case 'casement': casement(2); break;
      case 'tilt': casement(1); break;
      case 'door': case 'soliddoor': {
        frame('frame', hx, 0, W, H, 60, -35, 70);
        if (key === 'door') sash(0, hx + 60, 0, W - 120, H - 60, 70, 0, 40); else box('panel', metal, hx + 60, 0, -20, W - 120, H - 60, 40);
        handle(W / 2 - 60 - 60, H / 2 - 60); break;
      }
      case 'shower-front': {
        frame('frame', hx, 0, W, H, 25, -12, 25); const iw = W - 50, pw = (iw + 40) / 2;
        for (let i = 0; i < 2; i++) box('glass', glass, hx + 25 + i * (pw - 40), 20, i ? -14 : 4, pw, H - 50, 8);
        break;
      }
      case 'shower-corner': {
        const D = Math.min(W, 900);
        box('glass', glass, hx + 25, 20, -4, W - 25, H - 45, 8); box('glass', glass, W / 2 - 8, 20, -D + 25, 8, H - 45, D - 25);
        box('frame-top-x', metal, hx, H - 25, -12, W, 25, 25); box('frame-top-z', metal, W / 2 - 25, H - 25, -D, 25, 25, D - 25);
        box('frame-post-left', metal, hx, 0, -12, 25, H, 25); box('frame-post-corner', metal, W / 2 - 25, 0, -12, 25, H, 25); box('frame-post-back', metal, W / 2 - 25, 0, -D, 25, H, 25);
        box('frame-bottom', metal, hx, 0, -12, W, 20, 25); break;
      }
      case 'shower-walkin': {
        box('glass', glass, hx + 20, 20, -4, W - 20, H - 20, 8); box('frame-left', metal, hx, 0, -12, 20, H, 25);
        box('frame-bottom', metal, hx, 0, -12, W, 20, 25); box('frame-support', metal, W / 2 - 20, H - 30, -Math.min(W, 450), 20, 30, Math.min(W, 450)); break;
      }
      case 'pergola': {
        const D = 3000, P = 90;
        for (const x of [hx, W / 2 - P]) for (const z of [-D / 2, D / 2 - P]) box('frame-post', metal, x, 0, z, P, H - 120, P);
        for (const z of [-D / 2, D / 2 - P]) box('frame-beam', metal, hx, H - 120, z, W, 120, P);
        const n = Math.floor((D - 2 * P) / 180); for (let i = 0; i < n; i++) box('louvre', metal, hx + P, H - 100, -D / 2 + P + 10 + i * 180, W - 2 * P, 18, 150, 0.45);
        break;
      }
      case 'railing': {
        const n = Math.max(1, Math.ceil(W / 1200)), P = 50;
        for (let i = 0; i <= n; i++) box('frame-post', metal, hx + i * (W - P) / n, 0, -P / 2, P, H - 40, P);
        box('frame-handrail', metal, hx, H - 40, -P / 2, W, 40, P); box('frame-base', metal, hx, 0, -P / 2, W, 100, P);
        for (let i = 0; i < n; i++) box('glass', glass, hx + P + i * (W - P) / n + 10, 100, -6, (W - P) / n - P - 20, H - 40 - 100 - 20, 12);
        break;
      }
      case 'shutter': {
        const bx = Math.min(250, H * 0.2); box('frame-box', metal, hx, H - bx, -75, W, bx, 150);
        box('frame-guide-left', metal, hx, 0, -20, 40, H - bx, 40); box('frame-guide-right', metal, W / 2 - 40, 0, -20, 40, H - bx, 40);
        const n = Math.floor((H - bx) / 40); for (let i = 0; i < n; i++) box('slat', metal, hx + 40, i * 40 + 2, -7, W - 80, 36, 14);
        break;
      }
      case 'screen': frame('frame', hx, 0, W, H, 35, -17, 35); box('screen-mesh', mesh, hx + 35, 35, -1, W - 70, H - 70, 2); break;
      case 'facade': {
        const c = Math.max(1, Math.round(W / 1000)), r = Math.max(1, Math.round(H / 1200)), t = 50, cw = (W - t) / c, ch = (H - t) / r;
        for (let i = 0; i <= c; i++) box('frame-mullion', metal, hx + i * cw, 0, -50, t, H, 100);
        for (let j = 0; j <= r; j++) box('frame-transom', metal, hx + t, j * ch, -50, W - 2 * t, t, 100);
        for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) pane(hx + i * cw + t, j * ch + t, cw - t, ch - t, 0, 8);
        break;
      }
      case 'kitchen': {
        windowFrame(); const sy = H * 0.45; box('panel', metal, hx + 45, 45, -20, W - 90, sy - 45, 40); sash(0, hx + 45, sy, W - 90, H - 45 - sy, 35, 0, 40); break;
      }
      case 'handle': case 'roller': case 'seal': box('frame-body', metal, hx, 0, 0, W, H, Math.min(W, H, 40)); break;
      default: windowFrame(); pane(hx + 45, 45, W - 90, H - 90, 0, 8); // fixed
    }
    return { group: g, wall: WALL.has(key), key };
  }

  async function build(item, o = {}, want = { glb: true, usdz: true }) {
    const L = await load(), { group, wall, key } = model(L.T, item, o), out = { group, wall, key };
    const scene = new L.T.Scene(); scene.add(group);
    if (want.glb) out.glb = new Blob([await new L.GLTFExporter().parseAsync(scene, { binary: true })], { type: 'model/gltf-binary' });
    if (want.usdz) out.usdz = new Blob([await new L.USDZExporter().parseAsync(scene, { quickLookCompatible: true, ar: { anchoring: { type: 'plane' }, planeAnchoring: { alignment: wall ? 'vertical' : 'horizontal' } } })], { type: 'model/vnd.usdz+zip' });
    return out;
  }

  /* ---- UI ---- */
  let dlg = null;
  const el = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt) e.textContent = txt; return e; };
  function closeDlg() { if (!dlg) return; const d = dlg; dlg = null; if (d.open) d.close(); d.remove(); URL.revokeObjectURL(d._url); }
  async function viewer(b, name, platform) {
    await loadMV(); closeDlg();
    const d = dlg = el('dialog', 'position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#101214;color:#fff;font:15px system-ui,sans-serif;z-index:2147483000');
    d.setAttribute('aria-label', name || 'AR'); d._url = URL.createObjectURL(b.glb);
    const mv = document.createElement('model-viewer');
    mv.style.cssText = 'width:100%;height:100%;background:#101214;--poster-color:transparent';
    for (const [k, v] of Object.entries({ src: d._url, alt: name || 'AR', 'camera-controls': '', 'touch-action': 'pan-y', 'shadow-intensity': '1', 'environment-image': 'neutral', 'auto-rotate': '', ar: '', 'ar-modes': 'webxr scene-viewer quick-look', 'ar-placement': b.wall ? 'wall' : 'floor' })) mv.setAttribute(k, v);
    const bar = el('div', 'position:absolute;inset:auto 0 0 0;display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;padding:16px 16px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(0,0,0,.7))');
    const note = el('p', 'margin:0;flex-basis:100%;text-align:center;max-width:46em;margin-inline:auto'); note.setAttribute('role', 'status');
    const btn = (txt, fn) => { const x = el('button', 'min-height:48px;padding:0 22px;border:0;border-radius:24px;background:#fff;color:#111;font:inherit;font-weight:700;cursor:pointer', txt); x.type = 'button'; x.onclick = fn; return x; };
    const close = btn(tr('close'), closeDlg); close.style.cssText += ';position:absolute;top:calc(12px + env(safe-area-inset-top));inset-inline-end:12px;z-index:2';
    if (platform.desktop) note.textContent = tr('hint');
    else {
      const ar = btn(tr('ar'), () => mv.activateAR()); bar.append(ar);
      // Scene Viewer cannot read blob: URLs, so without WebXR there is no real AR on Android
      Promise.resolve(navigator.xr?.isSessionSupported?.('immersive-ar')).catch(() => false).then(ok => { if (!ok) { ar.hidden = true; note.textContent = tr('noxr'); } });
    }
    bar.append(note); d.append(mv, bar, close); d.addEventListener('close', () => dlg === d && closeDlg()); document.body.append(d); d.showModal();
    d.addEventListener('keydown', e => e.key === 'Escape' && closeDlg());
    return { mode: 'viewer', dialog: d, viewer: mv };
  }

  async function open(item, o = {}) {
    const p = supported(), name = item?.name?.[['he', 'ar', 'en'].indexOf((document.documentElement.lang || 'he').slice(0, 2))] || item?.he || '';
    if (p.ios) {
      const b = await build(item, o, { usdz: true }), url = URL.createObjectURL(b.usdz);
      const a = el('a', 'position:fixed;left:-9999px'), img = new Image(); img.alt = ''; img.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; // Quick Look needs an <img> child
      a.rel = 'ar'; a.href = url; a.append(img); document.body.append(a); a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 60000);
      return { mode: 'quicklook', link: a, usdz: b.usdz };
    }
    return viewer(await build(item, o, { glb: true }), name, p);
  }

  window.AGAR = { supported, open, preload, build, close: closeDlg };
})();
