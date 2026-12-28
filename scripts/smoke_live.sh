#!/usr/bin/env bash
# Read-only smoke test of the live site (plus one tagged test lead). Usage: bash scripts/smoke_live.sh [base-url]
B=${1:-https://jr-aluminium.up.railway.app}
pass=0; fail=0
check() { if [ "$2" = "$3" ]; then echo "PASS  $1 ($3)"; pass=$((pass+1)); else echo "FAIL  $1 (want $2, got $3)"; fail=$((fail+1)); fi; }
code() { curl -s -m 15 -o /dev/null -w "%{http_code}" "$@"; }
# owner side switched off on the server (OWNER_LOGIN=off): login redirects home, owner/auth API answers 404
OFF=$(curl -s -m 15 $B/api/auth/me | grep -q '"enabled":false' && echo 1 || echo 0)
if [ $OFF = 1 ]; then LOGIN=302; OWN=404; START=404; echo "(owner login is switched off)"; else LOGIN=200; OWN=401; START=200; fi
check "health"                    200 "$(code $B/health)"
check "home page"                 200 "$(code $B/)"
check "login page"                $LOGIN "$(code $B/login)"
check "catalogue api"             200 "$(code $B/api/catalog)"
check "gallery api"               200 "$(code $B/api/gallery)"
check "engine.js"                 200 "$(code $B/engine.js)"
check "work photo"                200 "$(code $B/assets/work/work-1-w640.webp)"
check "owner api needs login"     $OWN "$(code $B/api/owner/leads)"
check "owner write needs login"   $OWN "$(code -X POST -H 'x-jr: 1' -H 'content-type: application/json' -d '{}' $B/api/owner/jobs)"
check "forged session cookie"     $OWN "$(code -b 'jr_s=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' $B/api/owner/leads)"
check "media traversal"           404 "$(code --path-as-is "$B/media/../../etc/passwd")"
check "media encoded traversal"   404 "$(code "$B/media/..%2f..%2fserver%2fauth.js")"
check "static traversal"          404 "$(code --path-as-is "$B/../server/auth.js")"
check "server source hidden"      404 "$(code $B/server/auth.js)"
check "package.json hidden"       404 "$(code $B/package.json)"
check "unknown api"               404 "$(code $B/api/nope)"
check "bad json lead"             400 "$(code -X POST -H 'content-type: application/json' -d '{bad' $B/api/leads)"
check "sql-ish lead rejected"     400 "$(code -X POST -H 'content-type: application/json' -d "{\"name\":\"x' OR 1=1 --\",\"phone\":\"1; DROP TABLE leads\",\"lang\":\"he\",\"lines\":[],\"website\":\"\"}" $B/api/leads)"
check "huge body rejected"        413 "$(head -c 40000 /dev/zero | tr '\0' a | sed 's/^/{"name":"/;s/$/"}/' | curl -s -m 15 -o /dev/null -w '%{http_code}' -X POST -H 'content-type: application/json' --data-binary @- $B/api/leads)"
check "auth start non-owner"      $START "$(code -X POST -H 'content-type: application/json' -d '{"phone":"0500000001","channel":"sms"}' $B/api/auth/start)"
h=$(curl -sI -m 15 $B/)
for k in content-security-policy strict-transport-security x-frame-options referrer-policy x-content-type-options; do
  echo "$h" | grep -qi "^$k:" && check "header $k" yes yes || check "header $k" yes no
done
echo "$h" | grep -qi "unsafe-eval" && check "no unsafe-eval" yes no || check "no unsafe-eval" yes yes
curl -s -m 15 $B/api/catalog | python3 -c "import json,sys;d=json.load(sys.stdin);print('PASS' if len(d['items'])>=27 else 'FAIL','catalogue items',len(d['items']))"
echo "---- $pass passed, $fail failed"
[ $fail -eq 0 ]
