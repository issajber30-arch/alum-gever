# JR Aluminium · אלום גבר

One site for two audiences, in Hebrew, Arabic and English:

- **Clients:** catalogue, 215 RAL colours with live preview, "Our work" gallery, AR preview at real size, photo measuring, cut list, and a request that goes to the owner and to WhatsApp.
- **Owner (מוחמד גבר):** `/login` with a phone code. After that he gets a landing page with live counts, a requests inbox, saved jobs with cut lists, catalogue and price editing, and a gallery manager.

Live: https://jr-aluminium.up.railway.app (the planned domain is jr-aluminium.co.il, not bought yet).

## Layout

| Path | What it is |
|---|---|
| `site/` | Front end, plain HTML/CSS/JS, no build step. `engine.js` has the cutting, bar and price maths. `catalog.js` holds the seed data and system deductions. `ar.js` builds the 3D/AR models. `vendor/` holds three.js 0.171.0 and model-viewer 4.0.0. |
| `server/` | Express API with Postgres, an S3 bucket for photos and Twilio Verify for the owner login. Read `server/API.md` (the contract) and `server/README.md` (env vars). |
| `tests/` | Engine, catalogue, server, AR and UI tests, the e2e run and the Python maths verifiers. |
| `scripts/smoke_live.sh` | Read-only checks against the live site. |
| `video/` | Sources for the marketing videos. The music is original, synthesised by `music.py`. |

## Checks (run before every push; pushing to `main` deploys to Railway)

```
npm run verify          # catalogue integrity + engine tests + 396k independent maths checks + optimal bar count
npm run test:server     # API, auth, uploads (pg-mem + stubs)
node tests/ar.test.js   # 81 AR model builds, sizes within 1%
node tests/ui.js        # 3 languages x phone/tablet/desktop: no errors, overflow or untranslated text
node tests/e2e.js       # real app in Chromium: journey, on-screen numbers = engine, hostile input inert, owner flow
bash scripts/smoke_live.sh
```

## Known limits

- **Sample data:** the catalogue items and profile deductions are sample values, marked "דוגמה". Cuts only match real profiles after the supplier's deductions are entered (owner area → catalogue → deductions). Cut and check one unit before a full job.
- **Photo measuring:** estimates from a photo with an A4 sheet in it. The likely error is shown on screen. Always confirm with a tape.
- **Twilio:** the account is on the trial plan, so codes only reach verified numbers until it is upgraded.
- **Not tested on real devices:** AR on iPhone and Android, iOS Safari layout and the SMS login.
