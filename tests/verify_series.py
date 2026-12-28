"""Independent check of AGEngine.calcSeries in exact Fraction arithmetic.
Run: node tests/dump_series.js > /tmp/s.jsonl && python3 tests/verify_series.py /tmp/s.jsonl"""
import json, sys, math
from fractions import Fraction as F
from collections import Counter

fails, checked, notes = Counter(), Counter(), Counter()
def check(name, ok, ctx=None):
    checked[name] += 1
    if not ok:
        fails[name] += 1
        if fails[name] <= 3: print('FAIL', name, ctx)

def per(p, n): return {'1': 1, '2': 2, '3': 3, '4': 4, 'n': n, '2n': 2 * n, 'n-1': n - 1}[p]
def length(row, W, H, n):
    b = F(W if row['base'] == 'W' else H); d = F(row['ded']).limit_denominator(10**6)
    return {'sub': b - d, 'subdiv': (b - d) / n, 'divsub': b / n - d}[row['mode']]

cases = 0
for line in open(sys.argv[1]):
    d = json.loads(line); s, i, r = d['series'], d['inp'], d['res']; cases += 1
    n, qty = i['panels'], i['qty']; W, H = i['w'], i['h']
    ctx = {'series': s['id'], 'inp': i}
    errs = []
    if n not in s['panels'] or not (isinstance(qty, int) and 1 <= qty <= 999): errs.append('input')
    else:
        for p in s['parts']:
            if per(p['per'], n) >= 1 and not (1 <= length(p, W, H, n) <= 20000): errs.append(p['name'])
        for g in s['glass']:
            if per(g['per'], n) >= 1 and not (1 <= length(g['w'], W, H, n) <= 20000 and 1 <= length(g['h'], W, H, n) <= 20000): errs.append(g['name'])
    check('ok iff no invalid length / input', r['ok'] == (not errs), {**ctx, 'errs': errs, 'got': r['errors']})
    if not r['ok']:
        check('errors reported, nothing returned', len(r['errors']) > 0 and not r['cuts'] and not r['glass'] and not r['hardware'], ctx); notes['rejected'] += 1; continue
    notes['ok'] += 1
    want = [(p, per(p['per'], n)) for p in s['parts'] if per(p['per'], n) >= 1]
    check('one cut line per part row with count >= 1', len(r['cuts']) == len(want), ctx)
    for c, (p, cnt) in zip(r['cuts'], want):
        L = length(p, W, H, n)
        check('cut len = floor(exact L)', c['len'] == math.floor(L), {**ctx, 'got': c['len'], 'L': str(L)})
        check('cut qty = per x qty', c['qty'] == cnt * qty, ctx)
        check('cut angle', c['angle'] == p['angle'] + '/' + p['angle'], ctx)
        check('cut profile = code or name, he = name', c['profile'] == (p['code'] or p['name']) and c['he'] == p['name'], ctx)
        check('cut never longer than exact, < 1mm shorter', 0 < c['len'] <= L and L - c['len'] < 1, ctx)
    gw = [g for g in s['glass'] if per(g['per'], n) >= 1]
    check('one glass line per row with count >= 1', len(r['glass']) == len(gw), ctx)
    for x, g in zip(r['glass'], gw):
        c = per(g['per'], n); a, b = math.floor(length(g['w'], W, H, n)), math.floor(length(g['h'], W, H, n))
        check('glass w/h = floor(exact)', x['w'] == a and x['h'] == b, ctx)
        check('glass qty and area', x['qty'] == c * qty and abs(x['area'] - a * b * c * qty / 1e6) < 1e-9, ctx)
    check('area = w*h*qty', abs(r['area'] - W * H * qty / 1e6) < 1e-6, ctx)
    check('outer = opening', r['outer'] == {'w': W, 'h': H}, ctx)
    check('warning iff unverified', (len(r['warnings']) == 1) == (not s['verified']), ctx)
    check('hardware line per row', len(r['hardware']) == len(s['hardware']), ctx)
    for x, h in zip(r['hardware'], s['hardware']):
        c = F(h['qty']).limit_denominator(1000) * (n if h['per'] == 'n' else 1) * qty
        check('hardware qty', abs(x['qty'] - float(c)) <= 0.0501 if h['unit'] == 'm' else abs(x['qty'] - float(c)) < 1e-9, {**ctx, 'got': x, 'want': float(c)})
    o = d['opt']; got, need = Counter(), Counter()
    pl = {q['code']: q for q in s['profiles']}
    for c in r['cuts']:
        need[(c['profile'], c['len'], c['angle'])] += c['qty']
        q = pl.get(c['profile'])
        check('cut carries its profile barLen only when code matches', ('barLen' in c) == bool(q) and (not q or c['barLen'] == q['barLen']), ctx)
    for gp in d['plan']:
        q = pl.get(gp['profile']); bl = q['barLen'] if q else o['barLen']; room = bl - 2 * o['trim']
        check('plan uses the profile bar length', gp['barLen'] == bl, ctx)
        for b in gp['bars']:
            k = sum(o['kerf'] * (math.sqrt(2) if x['angle'] == '45/45' else 1) for x in b['pieces'])
            check('bar not overfilled', sum(x['len'] for x in b['pieces']) + k <= room + 1e-6, ctx)
            for x in b['pieces']: got[(gp['profile'], x['len'], x['angle'])] += 1
        for x in gp['unplaced']: got[(gp['profile'], x['len'], x['angle'])] += 1
    check('every piece planned exactly once', got == need, ctx)

print(f"\n{sum(checked.values())} checks over {cases} cases; accepted {notes['ok']}, rejected {notes['rejected']}")
for name in sorted(checked): print(('FAIL ' if fails[name] else 'ok   ') + f"{name}: {checked[name] - fails[name]}/{checked[name]}")
sys.exit(1 if fails else 0)
