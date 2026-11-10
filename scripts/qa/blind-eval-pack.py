# Builds blinded A/B pairs. Usage: python3 -I pack.py <eval-dir> <seed>
import json, random, sys, os, re
d, seed = sys.argv[1], int(sys.argv[2])
qs = json.load(open(f'{d}/questions.json'))
rng = random.Random(seed)
key, pairs = {}, []
def clean(t):
    t = re.sub(r'<followups>.*?</followups>', '', t, flags=re.S|re.I)
    return t.strip()
for q in qs:
    s = clean(open(f"{d}/answers/sauce/{q['id']}.md").read())
    b = clean(open(f"{d}/answers/baseline/{q['id']}.md").read())
    first = rng.choice(['sauce', 'baseline'])
    key[q['id']] = {'X': first, 'Y': 'baseline' if first == 'sauce' else 'sauce'}
    X, Y = (s, b) if first == 'sauce' else (b, s)
    pairs.append({'id': q['id'], 'question': q['question'], 'X': X, 'Y': Y,
                  'wordsX': len(X.split()), 'wordsY': len(Y.split())})
json.dump(key, open(f'{d}/key-{seed}.json', 'w'), indent=1)
json.dump(pairs, open(f'{d}/pairs-{seed}.json', 'w'), indent=1)
with open(f'{d}/pairs-{seed}.md', 'w') as f:
    for p in pairs:
        f.write(f"\n\n=============== {p['id']} ===============\nQUESTION: {p['question']}\n\n----- ANSWER X -----\n{p['X']}\n\n----- ANSWER Y -----\n{p['Y']}\n")
print(len(pairs), 'pairs')
