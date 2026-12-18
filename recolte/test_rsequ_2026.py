"""Test : refaire les 27 matchs universitaires RSEQ 2026 depuis la compilation officielle (StatCrew XML)
et comparer à data.json. Résultats : sortie/test-rsequ-2026.md (+ sortie/rsequ-2026.json)."""
import collections, json, os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from recolte.rsequ import Compilation
from recolte import statcrew
from recolte.commun import RACINE, lire_json, ecrire_json, slug

t0 = time.time()
D = lire_json(os.path.join(RACINE, 'data.json'))
G = {g['id']: g for g in D['games'] if g['lg'] == 'U-RSEQ' or g['id'].startswith('rsequ-')}
rapport = []


def r(l=''):
    rapport.append(l)
    print(l, flush=True)


r('# Test RSEQ universitaire 2026 — compilation officielle (StatCrew XML)\n')
c = Compilation(2026)
S = c.saison_json()
fichiers = list(dict.fromkeys(re.findall(r'"([^"]+\.xml)"', json.dumps(S))))
r(f'Matchs listés : {len(fichiers)} — clés du fichier de saison : {list(S)}')

ok_q = ok_l = diff_l = vides = 0
ex, boites, pas_au_site = [], {}, []
for f in fichiers:
    gid = 'rsequ-' + os.path.basename(f)[:-4]
    x = statcrew.lire(c.lire(f))
    g = G.get(gid)
    if not g:
        pas_au_site.append(gid)
        continue
    L = {}
    for i, tid in enumerate((g['v'], g['h'])):
        L[tid] = [[f'{tid}-{slug(j["nom"])}', j['nom'], j['s']] for j in x['joueurs'][i]]
    boites[gid] = {'src': 'rseq-u', 'q': x['q'], 'sc': [], 'ts': [], 'L': L}
    old = D['box'].get(gid)
    if not old:
        continue
    ok_q += x['q'] == old['q']
    for tid in L:
        sans = lambda s: {k: v for k, v in s.items() if k not in ('pts', 'ko_n', 'ko_y', 'pt2')}
        A = [sans(row[2]) for row in L[tid]]
        B = [sans(row[2]) for row in old['L'].get(tid, [])]
        A = [a for a in A if a]
        vides += sum(1 for b in B if not b)
        B = [b for b in B if b]
        for a in A:
            if a in B:
                B.remove(a)
                ok_l += 1
            else:
                diff_l += 1
                if len(ex) < 25:
                    ex.append(f'{gid} {tid} nous={a}')
        for b in B:
            if len(ex) < 25:
                ex.append(f'{gid} {tid} site seulement={b}')
r(f'\n- feuilles lues : {len(boites)} ; pointage par quart identique : {ok_q}\n'
  f'- lignes de joueurs identiques : **{ok_l}**, différentes : **{diff_l}** (lignes « points seulement » au site : {vides})')
r(f'- fichiers sans match au site : {pas_au_site}\n- matchs au site sans fichier : {sorted(set(G) - set(boites))}')
for e in ex:
    r('  - ' + e)
r(f'\nDurée : {time.time() - t0:.0f} s')
os.makedirs(os.path.join(RACINE, 'sortie'), exist_ok=True)
open(os.path.join(RACINE, 'sortie', 'test-rsequ-2026.md'), 'w', encoding='utf-8').write('\n'.join(rapport) + '\n')
ecrire_json(os.path.join(RACINE, 'sortie', 'rsequ-2026.json'), {'box': boites, 'saison': S}, compact=True)
