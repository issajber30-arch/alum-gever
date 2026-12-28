// node gen.js  ->  writes the two HyperFrames projects: iphone-demo (vertical 2160x3840) and iphone-demo-wide (3840x2160)
// Layout is authored in a 1080x1920 / 1920x1080 "design" stage and scaled x2 for the 4K canvas. Footage = assets/screen.mp4 (440x956 css @3x).
const fs = require('fs'), path = require('path');
const B = 60 / 122 * 4, C = [0, 2, 5, 8, 10, 13, 15, 17].map(x => +(x * B).toFixed(4)), DUR = +(17 * B).toFixed(3);
const CAPS = [['קטלוג מלא בשלוש שפות', .2, C[1] - .15], ['העבודות של מוחמד', C[1] + .15, C[2] - .15], ['שרטוט טכני ו-AR', C[2] + .15, C[3] - .15],
  ['כל דגם, בכל צבע', C[3] + .15, C[4] - .15], ['מודדים ושולחים בוואטסאפ', C[4] + .15, C[6] - .15]];

const V = { id: 'v', W: 1080, H: 1920, cx: 540, cy: 985, k: 1.22, endMove: 'tl.fromTo("#mv",{scale:1,y:0,immediateRender:false},{scale:.56,y:-465,duration:.9,ease:"power3.inOut"},' + C[6] + ');',
  css: `
  .cap{position:absolute;left:0;right:0;top:264px;display:flex;justify-content:center}
  .pill{display:flex;align-items:center;gap:16px;direction:rtl;white-space:nowrap;font:600 40px/1.2 "IBM Plex Sans Hebrew",sans-serif;color:#F4F5F6;background:rgba(14,16,18,.82);border:1px solid rgba(244,245,246,.16);padding:12px 28px;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.5)}
  .pill i{width:6px;align-self:stretch;background:#E85D04;border-radius:3px;box-shadow:0 0 16px #E85D04}
  .idx{display:none}
  .end{position:absolute;left:0;right:0;top:880px;display:flex;flex-direction:column;align-items:center;text-align:center}
  .end img{width:230px;display:block;margin-bottom:22px}.end .nm{font:600 92px/1.05 "IBM Plex Sans Hebrew",sans-serif;color:#F4F5F6}
  .end .tel{margin-top:22px;font:500 66px/1 "Geist Mono",monospace;color:#E85D04;letter-spacing:.03em;direction:ltr}
  .end .ml{margin-top:26px;font:500 38px/1 "Geist Mono",monospace;color:#d9dcdf;direction:ltr}.end .url{margin-top:16px;font:500 34px/1 "Geist Mono",monospace;color:#8b9096;direction:ltr}` };
const Wd = { id: 'w', W: 1920, H: 1080, cx: 520, cy: 540, k: .96, endMove: '',
  css: `
  .cap{position:absolute;left:960px;right:120px;top:0;bottom:0;display:flex;align-items:center;justify-content:flex-end}
  .pill{direction:rtl;text-align:right;font:600 104px/1.12 "IBM Plex Sans Hebrew",sans-serif;color:#F4F5F6;position:relative;padding-right:44px;max-width:820px}
  .pill i{position:absolute;right:0;top:8px;bottom:8px;width:8px;background:#E85D04;border-radius:4px;box-shadow:0 0 22px #E85D04}
  .idx{position:absolute;left:960px;right:120px;top:300px;text-align:right;font:500 30px "Geist Mono",monospace;color:#E85D04;letter-spacing:.12em;direction:ltr}
  .end{position:absolute;left:960px;right:0;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  .end img{width:300px;display:block;margin-bottom:30px}.end .nm{font:600 124px/1.05 "IBM Plex Sans Hebrew",sans-serif;color:#F4F5F6}
  .end .tel{margin-top:30px;font:500 84px/1 "Geist Mono",monospace;color:#E85D04;letter-spacing:.03em;direction:ltr}
  .end .ml{margin-top:30px;font:500 46px/1 "Geist Mono",monospace;color:#d9dcdf;direction:ltr}.end .url{margin-top:18px;font:500 40px/1 "Geist Mono",monospace;color:#8b9096;direction:ltr}` };

const f = n => +n.toFixed(3);
function build(L) {
  const px = L.cx - 232, py = L.cy - 490, cap = (c, i) => `
      <div id="cap${i}" class="clip cap" data-start="${f(c[1])}" data-duration="${f(c[2] - c[1])}" data-track-index="3"><div class="pill"><i></i><span>${c[0]}</span></div></div>`;
  const idx = (c, i) => L.id === 'w' ? `
      <div id="idx${i}" class="clip idx" data-start="${f(c[1])}" data-duration="${f(c[2] - c[1])}" data-track-index="4">0${i + 1} / 05</div>` : '';
  const E = (t) => f(C[6] + t);
  return `<!doctype html>
<html lang="he" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${L.W * 2}, height=${L.H * 2}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      @font-face{font-family:"IBM Plex Sans Hebrew";font-weight:500;src:url("assets/fonts/plex500.ttf")}
      @font-face{font-family:"IBM Plex Sans Hebrew";font-weight:600;src:url("assets/fonts/plex600.ttf")}
      @font-face{font-family:"Geist Mono";font-weight:500;src:url("assets/fonts/geistmono500.ttf")}
      *{margin:0;padding:0;box-sizing:border-box}
      html,body{width:${L.W * 2}px;height:${L.H * 2}px;overflow:hidden;background:#0E1012}
      #root{position:relative;width:${L.W * 2}px;height:${L.H * 2}px;overflow:hidden;background:#0E1012}
      #stage{position:absolute;left:0;top:0;width:${L.W}px;height:${L.H}px;transform:scale(2);transform-origin:0 0}
      .fill{position:absolute;inset:0}
      #bg{background:linear-gradient(180deg,#0E1012,#15181b 60%,#0E1012)}
      #grid{background:repeating-linear-gradient(90deg,rgba(255,255,255,.022) 0 1px,transparent 1px 54px),repeating-linear-gradient(0deg,rgba(255,255,255,.022) 0 1px,transparent 1px 54px);-webkit-mask-image:radial-gradient(60% 60% at ${L.cx}px ${L.cy}px,#000,transparent 80%);mask-image:radial-gradient(60% 60% at ${L.cx}px ${L.cy}px,#000,transparent 80%)}
      #glow{opacity:.8;background:radial-gradient(${L.W > L.H ? 520 : 640}px ${L.W > L.H ? 520 : 760}px at ${L.cx}px ${L.cy}px,rgba(232,93,4,.20),rgba(232,93,4,.07) 45%,transparent 72%)}
      #vig{background:radial-gradient(90% 80% at 50% 50%,transparent 55%,rgba(0,0,0,.5))}
      #ph{position:absolute;width:464px;height:980px;left:${px}px;top:${py}px;transform:scale(${L.k})}
      .body{position:absolute;inset:0;border-radius:70px;background:linear-gradient(135deg,#aeb1b5 0%,#6f7277 16%,#bcbfc3 36%,#7a7d82 58%,#5c5f64 80%,#9fa2a6 100%);box-shadow:0 80px 150px rgba(0,0,0,.7),0 0 100px rgba(232,93,4,.12),inset 0 0 0 1px rgba(255,255,255,.38),inset 0 0 8px 1px rgba(0,0,0,.45)}
      .bezel{position:absolute;inset:5px;border-radius:65px;background:#040405;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)}
      .btn{position:absolute;width:4px;border-radius:2px;background:linear-gradient(90deg,#5d6065,#a9acb0)}
      .screen{position:absolute;left:12px;top:12px;width:440px;height:956px;border-radius:56px;overflow:hidden;background:#0E1012}
      #scr{position:absolute;left:0;top:0;width:440px;height:956px;display:block}
      #flash{position:absolute;inset:0;background:#fff;opacity:0}
      .glare{position:absolute;inset:0;background:linear-gradient(112deg,rgba(255,255,255,.10) 0%,rgba(255,255,255,.02) 28%,transparent 42%)}
      .sb{position:absolute;left:0;top:0;width:440px;height:46px;color:#fff;font:600 17px/1 Inter,sans-serif}
      .sb .tm{position:absolute;left:38px;top:16px;letter-spacing:.2px}.sb svg{position:absolute;top:17px}
      .isl{position:absolute;left:157px;top:11px;width:126px;height:36px;border-radius:18px;background:#000}
      .isl b{position:absolute;right:14px;top:11px;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#1b2a4a,#05070d 70%);box-shadow:0 0 0 1.5px #0a0a0c}
      .home{position:absolute;left:148px;bottom:8px;width:144px;height:5px;border-radius:3px;background:rgba(255,255,255,.92)}${L.css}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="${L.W * 2}" data-height="${L.H * 2}">
      <div id="stage">
        <div id="bg" class="fill"></div><div id="grid" class="fill"></div><div id="glow" class="fill"></div>
        <div id="mv" class="fill" style="transform-origin:${L.cx}px ${L.cy}px"><div id="cam" class="fill" style="transform-origin:${L.cx}px ${L.cy}px"><div id="punch" class="fill" style="transform-origin:${L.cx}px ${L.cy}px">
          <div id="ph">
            <div class="body"></div><div class="bezel"></div>
            <i class="btn" style="left:-3px;top:150px;height:34px"></i><i class="btn" style="left:-3px;top:215px;height:64px"></i><i class="btn" style="left:-3px;top:295px;height:64px"></i><i class="btn" style="right:-3px;top:250px;height:104px;background:linear-gradient(270deg,#5d6065,#a9acb0)"></i>
            <div class="screen">
              <video id="scr" class="clip" src="assets/screen.mp4" muted playsinline data-start="0" data-duration="${DUR}" data-track-index="1"></video>
              <div id="flash"></div><div class="glare"></div>
              <div class="sb" data-layout-ignore><span class="tm">9:41</span>
                <svg style="right:78px" width="19" height="12" viewBox="0 0 19 12" fill="#fff"><rect x="0" y="8" width="3.4" height="4" rx="1"/><rect x="5.2" y="5.5" width="3.4" height="6.5" rx="1"/><rect x="10.4" y="3" width="3.4" height="9" rx="1"/><rect x="15.6" y="0" width="3.4" height="12" rx="1"/></svg>
                <svg style="right:53px" width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M1.5 4.2a10 10 0 0 1 14 0"/><path d="M4.2 7a6 6 0 0 1 8.6 0"/><circle cx="8.5" cy="10" r="1.2" fill="#fff" stroke="none"/></svg>
                <svg style="right:18px" width="30" height="13" viewBox="0 0 30 13"><rect x=".5" y=".5" width="25" height="12" rx="3.6" fill="none" stroke="#fff" stroke-opacity=".5"/><rect x="2" y="2" width="22" height="9" rx="2.3" fill="#fff"/><path d="M27.3 4.5v4a2 2 0 0 0 0-4z" fill="#fff" fill-opacity=".55"/></svg>
              </div>
              <div class="isl"><b></b></div><div class="home"></div>
            </div>
          </div>
        </div></div></div>${CAPS.map(cap).join('')}${CAPS.map(idx).join('')}
        <div id="end" class="clip end" data-start="${E(0)}" data-duration="${f(DUR - C[6])}" data-track-index="6">
          <img id="e-logo" src="assets/logo.svg" alt="AG" /><div id="e-nm" class="nm">אלום גבר</div><div id="e-tel" class="tel">052-232-3241</div><div id="e-ml" class="ml">M7md99radwan@gmail.com</div><div id="e-url" class="url">jr-aluminium.up.railway.app</div>
        </div>
        <div id="vig" class="fill"></div>
      </div>
      <audio id="music" src="assets/music.wav" data-start="0" data-duration="${DUR}" data-track-index="7" data-volume="1"></audio>
    </div>
    <script>
      const C = ${JSON.stringify(C)}, tl = gsap.timeline({ paused: true });
      // camera: one slow eased push + tilt per scene (screen stays <= 1.04x, so the 3x capture is never upscaled)
      const TILT = [[-3, 2.2], [2.5, -2], [-2.5, 2], [2.2, -2.4], [-2.4, 2.4], [2.4, -1.5], [-1.5, 0]];
      for (let i = 0; i < 7; i++) {
        const a = C[i], b = i < 6 ? C[i + 1] : ${DUR};
        tl.set("#cam", { scale: 1.0, rotationY: TILT[i][0], rotationX: i % 2 ? 1.2 : -1.2, y: 8, transformPerspective: 2600 }, a)
          .to("#cam", { scale: 1.032, rotationY: TILT[i][1], rotationX: i % 2 ? -1 : 1, y: -8, duration: b - a, ease: "sine.inOut" }, a);
      }
      // beat-synced cuts: punch + soft flash + glow pulse on every scene boundary
      for (let i = 1; i < 7; i++) { const c = C[i];
        tl.fromTo("#punch", { scale: 1, immediateRender: false }, { scale: 1.022, duration: .1, ease: "power2.out" }, c - .1).to("#punch", { scale: 1, duration: .55, ease: "power3.out" }, c)
          .fromTo("#flash", { opacity: 0, immediateRender: false }, { opacity: .26, duration: .1, ease: "power1.in" }, c - .1).to("#flash", { opacity: 0, duration: .26, ease: "power2.out" }, c)
          .fromTo("#glow", { opacity: .8, immediateRender: false }, { opacity: 1, duration: .1 }, c - .1).to("#glow", { opacity: .8, duration: .7, ease: "power2.out" }, c); }
      ${L.endMove}
      // captions
      ${CAPS.map((c, i) => `tl.fromTo("#cap${i} .pill", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .38, ease: "power3.out" }, ${f(c[1])}).to("#cap${i} .pill", { opacity: 0, y: -12, duration: .26, ease: "power2.in" }, ${f(c[2] - .27)});` + (L.id === 'w' ? `
      tl.fromTo("#idx${i}", { opacity: 0 }, { opacity: 1, duration: .3 }, ${f(c[1])}).to("#idx${i}", { opacity: 0, duration: .22 }, ${f(c[2] - .25)});` : '')).join('\n      ')}
      // end card outside the phone, staggered on the beat
      ${['e-logo', 'e-nm', 'e-tel', 'e-ml', 'e-url'].map((id, i) => `tl.fromTo("#${id}", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .5, ease: "power3.out" }, ${f(C[6] + .65 + i * B / 8)});`).join('\n      ')}
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}
for (const [dir, L] of [['iphone-demo', V], ['iphone-demo-wide', Wd]]) {
  const d = path.join(__dirname, dir); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'index.html'), build(L));
}
console.log('written; C =', C.join(' '), 'DUR', DUR);
