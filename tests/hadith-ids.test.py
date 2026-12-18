# Audit H01/T12: jede Hadith-Zeile ist über (Sammlung, Buch, Nummer, Nr. im Buch) eindeutig auflösbar,
# Suchindex und Tageshadith verweisen genau auf einen Datensatz. Aufruf: python3 -I tests/hadith-ids.test.py modules/hadith/data
import json, os, sys, collections
D = sys.argv[1]; rows = {}; total = 0
for c in ('bukhari', 'muslim'):
    for f in os.listdir(f'{D}/{c}'):
        b = int(f[:-5]); rows[(c, b)] = json.load(open(f'{D}/{c}/{f}')); total += len(rows[(c, b)])
keys = collections.Counter((c, b, r[0], r[1]) for (c, b), rs in rows.items() for r in rs)
assert all(v == 1 for v in keys.values()), 'mehrdeutige Schlüssel'
groups = [(c, b, n) for (c, b), rs in rows.items() for n, v in collections.Counter(r[0] for r in rs).items() if v > 1]
assert len(groups) == 25, len(groups)
for c in ('bukhari', 'muslim'):
    s = json.load(open(f'{D}/search-{c}.json'))
    for n, b, en, i in s:
        hit = [r for r in rows[(c, b)] if r[0] == n and r[1] == i]
        assert len(hit) == 1 and (hit[0][2] or '').startswith(en[:100]), (c, b, n, i)
d = json.load(open(f'{D}/daily.json'))
for h in d:
    hit = [r for r in rows[(h['c'], h['b'])] if r[0] == h['n'] and r[1] == h['i']]
    assert len(hit) == 1 and hit[0][2] == h['en'], h['n']
# Beispiel aus dem Audit: Bukhari Buch 19 Nr. 1132 = zwei verschiedene Texte (Nr. im Buch 12 und 13)
x = [r for r in rows[('bukhari', 19)] if r[0] == '1132']
assert [r[1] for r in x] == [12, 13] and x[0][2] != x[1][2]
print(f'hadith-ids: {total} Datensätze eindeutig, 25 Kollisionsgruppen getrennt, Suchindex und Tageshadith ok')
