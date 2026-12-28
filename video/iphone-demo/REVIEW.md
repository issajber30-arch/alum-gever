# Review (iphone-demo, vertical 2160x3840; iphone-demo-wide is the same film at 3840x2160)
Built by `video/gen.js` (writes both index.html files); footage by `video/phone.js` -> `assets/screen.mp4` (real site, 440x956 css @3x, 1320x2868). Delivery: `video/deliver.sh`.
- Calls: phone mockup drawn in CSS (no trademarks); camera = one eased push+tilt per scene (screen <= 1.032x, never upscaled past capture), beat-synced punch + soft flash + glow pulse on each cut (bar 1.967 s); end card on the phone, then phone shrinks and outside info staggers in.
- Measured: `check` ok, 0 errors; `snapshot --review` beats + seams looked at; renders 1004 frames @30fps; footage/cuts on bars 2/5/8/10/13/15/17.
- Fixed from review: end-card text overlapping the big phone (outside info now waits for the shrink), caption overlapping phone top, `line_unread` on the URL, cam baseline warning (tl.set), status-bar text-floor (data-layout-ignore).
- Kept on purpose: `nested_structure_needs_subcomposition` (single-file project, easier to hand-edit), `outside_safe_zone` on end-card contact lines (platform-UI heuristic, they sit above the bottom 340 px zone by eye), caption at y=264 (spec: out of top 250 px).
- Weakest: first 0.4 s is the site's own intro splash (near-empty first frame); measure scene holds ~2 s after typing.
- Not checked: audio heard by a human; real-device playback.
