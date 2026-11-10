import json, sys, collections
d = sys.argv[1]; seeds = [11, 22, 33]
qs = {q['id']: q for q in json.load(open(f'{d}/questions.json'))}
per = collections.defaultdict(list); crit = collections.defaultdict(lambda: collections.defaultdict(list)); guess = collections.Counter()
for s in seeds:
    key = json.load(open(f'{d}/key-{s}.json'))
    for v in json.load(open(f'{d}/judge-{s}.json')):
        k = key[v['id']]
        w = 'tie' if v['winner'] == 'tie' else k[v['winner']]
        per[v['id']].append((w, v.get('margin'), v.get('reason', '')))
        for side in 'XY':
            for c, x in v['scores'][side].items(): crit[k[side]][c].append(x)
        g = v.get('guess_specialized')
        guess['unsure' if g not in ('X', 'Y') else ('right' if k[g] == 'sauce' else 'wrong')] += 1
tot = collections.Counter(); clear = 0; rows = []
for i in sorted(per):
    votes = per[i]; c = collections.Counter(w for w, _, _ in votes)
    maj = 'sauce' if c['sauce'] >= 2 else 'baseline' if c['baseline'] >= 2 else 'split'
    tot[maj] += 1
    if maj == 'sauce' and sum(1 for w, m, _ in votes if w == 'sauce' and m == 'clear') >= 2: clear += 1
    rows.append((i, qs[i]['bucket'], qs[i]['mentor'], maj, ' '.join(f'{w[0]}{(m or "")[0:1]}' for w, m, _ in votes)))
for r in rows: print(*r)
print('majority:', dict(tot), '| sauce clear-majority wins:', clear)
allv = collections.Counter(w for v in per.values() for w, _, _ in v); print('all judge votes:', dict(allv))
for arm in ('sauce', 'baseline'): print(arm, {c: round(sum(x)/len(x), 2) for c, x in crit[arm].items()})
print('blinding guess:', dict(guess))
b = collections.defaultdict(collections.Counter)
for i, bucket, _, maj, _ in rows: b[bucket][maj] += 1
for k, v in b.items(): print(k, dict(v))
