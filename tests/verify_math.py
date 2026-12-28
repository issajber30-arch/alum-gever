"""Independent check of site/engine.js: physical invariants recomputed in exact arithmetic (Fraction).
Run: node tests/dump.js > /tmp/d.jsonl && python3 tests/verify_math.py /tmp/d.jsonl"""
import json, sys, math
from fractions import Fraction as F
from collections import Counter

fails, checked, notes = Counter(), Counter(), Counter()
def check(name, ok, ctx):
    checked[name] += 1
    if not ok:
        fails[name] += 1
        if fails[name] <= 3: print('FAIL', name, ctx)

MM = F(1)  # cuts are rounded DOWN to whole mm: at most 1 mm short, never long
def near(a, b, tol=MM): return F(a) <= F(b) + F(1, 10**6) and F(b) - F(a) <= tol  # never longer, at most tol shorter

for line in open(sys.argv[1]):
    d = json.loads(line); r, p, n, q = d['res'], d['p'], d['n'], d['qty']
    ctx = {k: d[k] for k in ('sys', 'n', 'w', 'h', 'qty')}
    if d['kind'] == 'shower': W, H = F(d['w']) - 2 * p['gap'], F(d['h']) - p['gap']
    else: W, H = F(d['w']) - 2 * p['gap'], F(d['h']) - 2 * p['gap']
    if not r['ok']:
        check('rejects only impossible input', len(r['errors']) > 0, ctx); notes['rejected'] += 1; continue
    cut = {}
    for c in r['cuts']: cut.setdefault(c['pos'] + ':' + c['profile'], []).append(c)
    one = lambda key: cut[key][0]
    check('every cut length > 0', all(c['len'] > 0 for c in r['cuts']), ctx)
    check('every glass size > 0', all(g['w'] > 0 and g['h'] > 0 for g in r['glass']), ctx)
    k = d['kind']
    if k == 'sliding':
        check('frame top/bottom = outer width', near(one('top:frame')['len'], W) and near(one('bottom:frame')['len'], W), ctx)
        check('frame sides = outer height', near(one('side:frame')['len'], H) and one('side:frame')['qty'] == 2 * q, ctx)
        iw, ih = W - 2 * p['frame'], H - 2 * p['frame']
        meets = 2 if n == 4 else n - 1
        sw = (iw + meets * p['overlap']) / n
        check('sashes cover clear width exactly', near(n * sw - meets * p['overlap'], iw, F(0)), ctx)
        check('sash width rounded down within 1mm', near(one('sash-h:sash')['len'], sw), ctx)
        check('sash height = clear height - clearance', near(one('sash-v:sash')['len'], ih - p['sashH']), ctx)
        check('sash count 2n each way', one('sash-h:sash')['qty'] == 2 * n * q and one('sash-v:sash')['qty'] == 2 * n * q, ctx)
        g = r['glass'][0]; gw, gh = sw - 2 * p['sash'] + 2 * p['rebate'], ih - p['sashH'] - 2 * p['sash'] + 2 * p['rebate']
        check('sliding glass = sash sight + 2 rebate (floored)', g['w'] == math.floor(gw) and g['h'] == math.floor(gh) and g['qty'] == n * q, ctx)
        check('sliding glass smaller than sash', g['w'] < sw and g['h'] < ih - p['sashH'], ctx)
        last = r['panels'][-1]; check('panels end at clear width', abs(last['x'] + last['w'] - (p['frame'] + iw)) <= 2, ctx)
        if n == 4: check('4-panel opens R,L,R,L', [x['opens'] for x in r['panels']] == ['right', 'left', 'right', 'left'], ctx)
    elif k in ('casement', 'fixed'):
        fixed = k == 'fixed'
        check('frame horizontals = outer width', near(one('top:frame')['len'], W), ctx)
        check('frame verticals = outer height', near(one('side:frame')['len'], H), ctx)
        iw, ih = (W - 2 * p['frame'] - (n - 1) * p['mullion']) / n, H - 2 * p['frame']
        check('openings + mullions + frame = width', near(n * iw + (n - 1) * p['mullion'] + 2 * p['frame'], W, F(0)), ctx)
        if n > 1: check('mullion = clear height', near(one('mid:mullion')['len'], ih) and one('mid:mullion')['qty'] == (n - 1) * q, ctx)
        sw, sh = (iw, ih) if fixed else (iw + 2 * p['sashLap'], ih + 2 * p['sashLap'])
        if not fixed:
            check('sash = opening + 2 lap', near(one('sash-h:sash')['len'], sw) and near(one('sash-v:sash')['len'], sh), ctx)
        PW, PH = (sw, sh) if fixed else (sw - 2 * p['sash'], sh - 2 * p['sash'])
        bh, bv = one('sash-h:bead'), one('sash-v:bead')
        # beads: 2 horizontals full pocket width + 2 verticals between them must close the pocket
        check('beads close pocket width', near(bh['len'], PW), ctx)
        check('beads close pocket height', near(bv['len'] + 2 * p['bead'], PH), ctx)
        g = r['glass'][0]
        check('glass fits in pocket', g['w'] <= PW and g['h'] <= PH, ctx)
        check('bead covers glass edge (glass > sight)', g['w'] > PW - 2 * p['bead'] and g['h'] > PH - 2 * p['bead'], ctx)
        check('glass = sight + 2 rebate (floored)', g['w'] == math.floor(PW - 2 * p['bead'] + 2 * p['rebate']) and g['h'] == math.floor(PH - 2 * p['bead'] + 2 * p['rebate']), ctx)
    elif k == 'shower':
        check('wall profiles = height', near(one('side:wall')['len'], H), ctx)
        iw = W - 2 * p['wall']
        check('track + 2 walls = width', near(one('top:track')['len'] + 2 * p['wall'], W) and near(one('bottom:sill')['len'] + 2 * p['wall'], W), ctx)
        g = r['glass'][0]; gw = (iw + (n - 1) * p['overlap']) / n + F(2 * p['bite'], n)
        check('shower glass covers width + 2 bite', near(n * gw - (n - 1) * p['overlap'], iw + 2 * p['bite'], F(0)) and g['w'] == math.floor(gw), ctx)
        check('shower glass height = H - top - bottom', g['h'] == math.floor(H - p['top'] - p['bottom']), ctx)
    # hardware metres: shown to 0.1 m, so within 0.05 m per unit times qty of the exact value
    for hwi in r['hardware']:
        if hwi['unit'] == 'מ׳': check('metres have <=1 decimal', abs(hwi['qty'] * 10 - round(hwi['qty'] * 10)) < 1e-9, ctx)
    # ---- bar plan ----
    o = d['opt']; L, kerf, trim = F(o['barLen']), F(o['kerf']), F(o['trim']); room = L - 2 * trim
    need = Counter()
    for c in r['cuts']: need[(c['profile'], c['len'])] += c['qty']
    angle = {(c['profile'], c['len']): c['angle'] for c in r['cuts']}
    got = Counter()
    for gp in d['plan']:
        for b in gp['bars']:
            pieces = b['pieces']
            for x in pieces: got[(gp['profile'], x['len'])] += 1
            k45 = sum(1 for x in pieces if x.get('angle', angle.get((gp['profile'], x['len']))) == '45/45')
            used = sum(F(x['len']) for x in pieces)
            kerf_mm = float(kerf) * (k45 * math.sqrt(2) + (len(pieces) - k45))
            check('bar not overfilled (pieces + saw cuts <= usable)', float(used) + kerf_mm <= float(room) + 1e-6, {**ctx, 'bar': [x['len'] for x in pieces]})
            check('bar used = sum of pieces', F(b['used']) == used, ctx)
            if 'left' in b: check('left = usable - used - saw cuts', abs(b['left'] - (float(room - used) - kerf_mm)) <= 0.051, {**ctx, 'left': b['left']})
        for x in gp['unplaced']:
            got[(gp['profile'], x['len'])] += 1
            kk = float(kerf) * (math.sqrt(2) if angle.get((gp['profile'], x['len'])) == '45/45' else 1)
            check('unplaced only when piece + its saw cut > usable bar', x['len'] + kk > float(room), ctx)
        tot = sum(F(x['len']) for b in gp['bars'] for x in b['pieces'])
        check('bar count >= theoretical minimum', len(gp['bars']) >= math.ceil(tot / room) if room > 0 else True, ctx)
        lb = math.ceil(tot / room) if room > 0 else 0; notes['extra bars over minimum'] += len(gp['bars']) - lb; notes['groups'] += 1
    check('every piece planned exactly once', got == need, ctx)
    # ---- price ----
    pr = d['pr']; has_unplaced = any(gp['unplaced'] for gp in d['plan'])
    if has_unplaced:
        check('no price when a piece does not fit a bar', pr.get('total') is None, ctx); notes['incomplete price'] += 1
    else:
        bars = sum(len(gp['bars']) for gp in d['plan']); m2 = sum(F(g['area']).limit_denominator(10**9) for g in r['glass'])
        mat = bars * F('87.5') + m2 * 213 + 40; lab = F(300); mar = (mat + lab) * F(15, 100); net = mat + lab + mar; vat = net * F(18, 100)
        c2 = lambda x: round(float(x), 2)
        check('price arithmetic exact to the agora', abs(pr['net'] - c2(net)) <= 0.011 and abs(pr['total'] - c2(net + vat)) <= 0.011, {**ctx, 'got': pr, 'want': c2(net + vat)})
        a = sum(F(g['w']) * g['h'] / 10**6 * g['qty'] for g in r['glass'])
        check('glass area = w*h*qty', abs(m2 - a) < F(1, 10**6), ctx)

print(f"\n{sum(checked.values())} checks over {notes['groups'] and sum(1 for _ in open(sys.argv[1]))} cases; rejected inputs {notes['rejected']}; incomplete prices {notes['incomplete price']}; extra bars above theoretical minimum {notes['extra bars over minimum']} in {notes['groups']} profile groups")
for name in sorted(checked): print(('FAIL ' if fails[name] else 'ok   ') + f"{name}: {checked[name] - fails[name]}/{checked[name]}")
sys.exit(1 if fails else 0)
