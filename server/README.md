# JR Aluminium server

Express 4 + Postgres + Railway Bucket + Twilio Verify. Serves `site/` and the API in `API.md`.

## Env vars (Railway variables only, never in git)
| Var | Purpose |
|---|---|
| `DATABASE_URL` | Postgres (Railway reference variable) |
| `SESSION_SECRET` | ≥ 32 chars; keys the HMAC of session ids |
| `OWNER_PHONE` | owner's number, E.164 (`+9725…`); the only number a code is ever sent to |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SID` | Twilio Verify v2 service. Any missing → `configured:false`, auth returns 503 |
| `BUCKET`, `BUCKET_ENDPOINT`, `BUCKET_ACCESS_KEY_ID`, `BUCKET_SECRET_ACCESS_KEY`, `BUCKET_REGION` | Railway Bucket credentials (region `auto`) |
| `PORT` | set by Railway |

## Run locally
```
npm install
export DATABASE_URL=postgres://… SESSION_SECRET=$(openssl rand -hex 32) OWNER_PHONE=+9725… # + Twilio and bucket vars
npm start            # http://localhost:3000 (tables are created and the catalogue seeded on boot)
npm run test:server  # no Postgres/Docker/Twilio/S3 needed (pg-mem + stubs)
```
Without `NODE_ENV=test` the session cookie is `Secure`, so owner login needs HTTPS (or a browser that treats localhost as secure).

## On Railway
Nixpacks detects Node and runs `npm start`. Add the Postgres plugin and a Bucket, reference their variables into this service, set the rest by hand. `/health` is the health check. Run **one replica**: the lead rate limit is in memory (auth limits are in Postgres). `server/migrations.sql` is idempotent and runs on every boot; items are seeded from `site/catalog.js` only when the table is empty.
