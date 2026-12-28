"""Compares the engine's bar count with the exact optimum (branch and bound) for groups of up to 14 pieces.
Run after tests/dump.js, same input file."""
import json, sys, math
from functools import lru_cache
def optimum(items, cap):
    items = sorted(items, reverse=True); best = [len(items)]
    def go(i, bins):
        if len(bins) >= best[0]: return
        if i == len(items): best[0] = len(bins); return
        seen = set()
        for j in range(len(bins)):
            if bins[j] >= items[i] and bins[j] not in seen:
                seen.add(bins[j]); bins[j] -= items[i]; go(i + 1, bins); bins[j] += items[i]
        bins.append(cap - items[i]); go(i + 1, bins); bins.pop()
    go(0, []); return best[0]
same = worse = 0; extra = []
for line in open(sys.argv[1]):
    d = json.loads(line)
    if not d['res']['ok']: continue
    o = d['opt']; room = o['barLen'] - 2 * o['trim']
    ang = {(c['profile'], c['len']): c['angle'] for c in d['res']['cuts']}
    for g in d['plan']:
        pieces = [x['len'] + o['kerf'] * (math.sqrt(2) if ang[(g['profile'], x['len'])] == '45/45' else 1) for b in g['bars'] for x in b['pieces']]
        if not pieces or len(pieces) > 14: continue
        opt = optimum([round(p, 6) for p in pieces], room)
        if len(g['bars']) == opt: same += 1
        else: worse += 1; extra.append(len(g['bars']) - opt)
print(f'groups checked {same + worse}: optimal {same}, more bars than needed {worse}' + (f' (max +{max(extra)})' if extra else ''))
