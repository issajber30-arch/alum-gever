# JR Aluminium API (contract between server/ and site/)

Same origin as the site. JSON in/out (`content-type: application/json`) except uploads (multipart) and media (image bytes).
Errors: `{ "error": "<code>" }` with HTTP status. Codes are stable English slugs; the UI translates them.
Text fields are 3-language arrays `[he, ar, en]` like catalog.js. Lengths in mm, money in ILS (number, 2 decimals).
All server data is untrusted text in the UI: render with `esc()` or `textContent`.

## Public
| Method | Path | Body / query | Returns |
|---|---|---|---|
| GET | /health | | `{ ok: true }` |
| GET | /api/catalog | | `{ items: Item[], params: { [systemId]: { [key]: number } }, profiles: { series, supplier, code, name, img }[] }` (profiles = series profiles with `public: true` only; never parts, deductions, glass or hardware) — only published items; params override catalog.js defaults. Cache 60 s. |
| GET | /api/gallery | | `{ photos: Photo[] }` published, by sort |
| GET | /media/:key | | image (webp), `cache-control: public, max-age=31536000, immutable`. key = `[a-z0-9-]{8,64}` + optional `-w640|-w1280|-w2560` |
| POST | /api/leads | `Lead` | `201 { id }`. Rate limit 5/IP/hour, 30/IP/day. Honeypot field `website` must be empty (else 201 and dropped). Max body 32 KB. |

`Item` = `{ id, cat, code, name:[3], desc:[3], dims, barLen, price, img, draw, verified, sort }` (same shape as catalog.js items + price, img = media key or null).
`Photo` = `{ id, key, w, h, caption:[3], sort }`. Sizes available: 640, 1280, 2560 (`/media/<key>-w640`).
`Lead` = `{ name (1–80), phone (7–20 digits/+/-/space), note (0–1000), lang ('he'|'ar'|'en'), lines: [{ item?, sys?, color?, w?, h?, qty (1–999), price? }] (1–50), website: '' }`.

## Owner auth (phone code)
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | /api/auth/me | | `{ owner: bool, configured: bool }` (configured=false when Twilio vars missing) |
| POST | /api/auth/start | `{ phone, channel: 'sms'|'whatsapp' }` | always `200 { sent: true }` (nothing is sent unless phone == OWNER_PHONE). 3/15 min, 10/day per phone and per IP → `429 { error:'rate_limited' }`. `503 not_configured`. |
| POST | /api/auth/verify | `{ phone, code }` | `200 { owner:true }` + cookie `jr_s` (HttpOnly, Secure, SameSite=Strict, 30 d). Wrong → `401 bad_code`; 5 wrong → `429 locked` 15 min. |
| POST | /api/auth/logout | | `200`, session revoked |

## Owner (cookie required, else `401 unauthorized`; state-changing requests must send header `x-jr: 1`, else `403`)
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | /api/owner/leads?status= | | `{ leads: (Lead & { id, status, created_at })[] }` newest first |
| PATCH | /api/owner/leads/:id | `{ status: 'new'|'contacted'|'won'|'lost' }` | `{ ok }` |
| GET | /api/owner/jobs | | `{ jobs: { id, title, client, updated_at }[] }` |
| GET | /api/owner/jobs/:id | | `Job` |
| POST | /api/owner/jobs | `Job` without id | `201 { id }` |
| PUT | /api/owner/jobs/:id | `Job` | `{ ok }` |
| DELETE | /api/owner/jobs/:id | | `{ ok }` |
| GET | /api/owner/items | | all items incl. unpublished `{ items: (Item & {published})[] }` |
| POST/PUT/DELETE | /api/owner/items[/:id] | `Item & {published}` | `{ id }` / `{ ok }` |
| PUT | /api/owner/params/:systemId | `{ [key]: number }` (keys must exist in catalog.js system params, within min/max) | `{ ok }` |
| GET | /api/owner/gallery | | all photos incl. hidden |
| POST | /api/owner/gallery | multipart `photo` (jpeg/png/webp/heic, ≤ 15 MB) + `caption` JSON | `201 Photo` (resized to 640/1280/2560 webp, EXIF/GPS removed) |
| PATCH | /api/owner/gallery/:id | `{ caption?, sort?, published? }` | `{ ok }` |
| DELETE | /api/owner/gallery/:id | | `{ ok }` |
| POST | /api/owner/upload-item-photo | multipart `photo` | `201 { key }` |

`Job` = `{ id, title (1–120), client (0–120), inputs: {sys, w, h, panels, qty, params, bar, color}, plan: object, quote: object, notes (0–4000) }`.

## Env (Railway variables only, never in git)
`DATABASE_URL`, `SESSION_SECRET` (≥32 bytes), `OWNER_PHONE` (E.164), `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SID`, `BUCKET` / `BUCKET_ENDPOINT` / `BUCKET_ACCESS_KEY_ID` / `BUCKET_SECRET_ACCESS_KEY` / `BUCKET_REGION`, `PORT`.
