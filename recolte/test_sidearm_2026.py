"""Test : refaire la saison universitaire 2026 depuis les sites Sidearm des équipes et comparer à data.json.
Résultats : sortie/test-sidearm-2026.md (+ sortie/sidearm-2026.json)."""
import collections, json, os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from recolte import sidearm
from recolte.commun import RACINE, lire_json, ecrire_json, telecharger, Refus, slug

SAISON = 2026
OUT = os.path.join(RACINE, 'sortie')
t0 = time.time()
D = lire_json(os.path.join(RACINE, 'data.json'))
T = D['teams']
G_u = [g for g in D['games'] if g['lg'].startswith('U-')]
rapport, pb = [], collections.Counter()


def r(l=''):
    rapport.append(l)
    print(l, flush=True)


r(f'# Test Sidearm — saison universitaire {SAISON} refaite depuis les sites des équipes\n')
sites = {k: t['src'] for k, t in T.items() if isinstance(t.get('src'), dict) and t['src'].get('origin')}
r(f'Sites Sidearm connus : {len(sites)} — {sorted(sites)}\n')

# 1. Alignements et liens de feuilles
alignements, liens = {}, []
for tid, src in sorted(sites.items()):
    o = src['origin']
    try:
        page = telecharger(src.get('roster') or f'{o}/sports/football/roster/{SAISON}')
        alignements[tid] = sidearm.lire_alignement(page, o)
    except Exception as e:
        pb[f'alignement {tid}: {e!r}'[:120]] += 1
        alignements[tid] = {}
    try:
        cal = telecharger(f'{o}/sports/football/schedule/{SAISON}')
        ls = sidearm.liens_feuilles(cal, SAISON)
        liens += [(tid, o + l) for l in ls]
    except Exception as e:
        pb[f'calendrier {tid}: {e!r}'[:120]] += 1
        ls = []
    r(f'- {tid} : {len(alignements[tid])} joueurs à l’alignement, {len(ls)} feuilles au calendrier')

# 2. Feuilles de match -> rapprochement avec les matchs de data.json (date + pointage)
noms_equipes = collections.defaultdict(collections.Counter)   # nom Sidearm -> id du site
feuilles = {}
for tid, url in liens:
    try:
        page = telecharger(url)
    except Refus as e:
        pb[f'refus {e}'] += 1
        continue
    except Exception as e:
        pb[f'erreur {url}: {e!r}'[:140]] += 1
        continue
    f = sidearm.lire_feuille(page)
    m = re.search(r'on (\d{1,2})/(\d{1,2})/(\d{4})', page[:5000])
    if not m or len(f['q']) != 2:
        pb['feuille illisible'] += 1
        continue
    d = f'{m.group(3)}-{int(m.group(1)):02d}-{int(m.group(2)):02d}'
    vs, hs = f['q'][0][-1], f['q'][1][-1]
    cands = [g for g in G_u if g['d'] == d and g['vs'] == vs and g['hs'] == hs]
    inverse = False
    if not cands:
        cands = [g for g in G_u if g['d'] == d and g['vs'] == hs and g['hs'] == vs]
        inverse = bool(cands)
        if inverse:
            f['q'].reverse(); f['abr'].reverse(); f['noms'].reverse(); f['joueurs'].reverse()
            f['sc'] = [[a, b, c, h, v] for a, b, c, v, h in f['sc']]
            f['ts'] = [[l, h, v] for l, v, h in f['ts']]
    if len(cands) != 1:
        pb[f'feuille sans match correspondant ({d} {f["noms"]} {vs}-{hs})'] += 1
        continue
    g = cands[0]
    noms_equipes[f['noms'][0]][g['v']] += 1
    noms_equipes[f['noms'][1]][g['h']] += 1
    if g['id'] in feuilles:
        feuilles[g['id']]['doublons'] += 1
        continue
    feuilles[g['id']] = {'g': g, 'f': f, 'url': url, 'site': tid, 'doublons': 0}
r(f'\nFeuilles lues : {len(feuilles)} matchs distincts (sur {len(liens)} liens) en {time.time() - t0:.0f} s')

# 3. Identifiants des joueurs et comparaison
connus = collections.defaultdict(list)          # équipe -> noms complets connus
for tid, A in alignements.items():
    connus[tid] += [a['n'] for a in A.values()]
for p in D['players']:
    connus[p['t']].append(p['n'])


def pid_de(tid, j):
    if j['rp'] and j['rp'] in alignements.get(tid, {}):
        return f'{tid}-{slug(alignements[tid][j["rp"]]["n"])}'
    n = sidearm.resoudre(j['nom'], list(dict.fromkeys(connus[tid])))
    return f'{tid}-{slug(n or j["nom"])}' if n else ''


ident = collections.Counter()
c_q = c_sc = c_ts = c_j = c_jd = 0
ex = []
boites = {}
for gid, x in feuilles.items():
    g, f = x['g'], x['f']
    L = {}
    for cote, tid in ((0, g['v']), (1, g['h'])):
        L[tid] = [[pid_de(tid, j), j['nom'], j['s']] for j in f['joueurs'][cote].values()]
    b = {'src': 'sidearm', 'site': x['site'], 'q': f['q'], 'sc': f['sc'], 'ts': f['ts'], 'L': L}
    boites[gid] = b
    old = D['box'].get(gid)
    if not old:
        pb['feuille nouvelle (absente du site)'] += 1
        continue
    c_q += b['q'] == old['q']
    c_sc += b['sc'] == old['sc']
    c_ts += b['ts'] == old['ts']
    for tid in L:
        A = {(row[0] or row[1]): row for row in L[tid]}
        B = {(row[0] or row[1]): row for row in old['L'].get(tid, [])}
        for nom in set(A) | set(B):
            a, o = A.get(nom), B.get(nom)
            if o and o[2].get('d_tot') is not None and (o[2].get('d_solo') or o[2].get('d_ast')):
                o = [o[0], o[1], dict(o[2], d_tot=sidearm.plaques_totaux(o[2].get('d_solo', 0), o[2].get('d_ast', 0)))]
            if a and o and a[2] == o[2]:
                c_j += 1
                ident['même id' if a[0] == o[0] else ('id vide chez nous' if not a[0] else 'id différent')] += 1
                if a[0] != o[0] and len(ex) < 40:
                    ex.append(f'id {gid} {nom}: nous={a[0]!r} site={o[0]!r}')
            else:
                c_jd += 1
                if len(ex) < 40:
                    ex.append(f'stats {gid} {tid} {nom}: nous={a and a[2]} site={o and o[2]}')
n_cmp = sum(1 for gid in boites if gid in D['box'])
r(f'\n## Comparaison avec data.json ({n_cmp} feuilles en commun)\n'
  f'- pointage par quart identique : {c_q}\n- sommaire des points identique : {c_sc}\n- stats d’équipe identiques : {c_ts}\n'
  f'- lignes de joueurs identiques : **{c_j}**, différentes : **{c_jd}**\n- identifiants : {dict(ident)}')
for e in ex:
    r('  - ' + e)

# 4. Couverture : matchs universitaires 2026 sans feuille récoltée
sans = [g for g in G_u if g['id'] not in boites]
par_src = collections.Counter((D['box'].get(g['id']) or {}).get('src', 'aucune') for g in sans)
r(f'\n## Couverture\n- matchs universitaires au site : {len(G_u)}\n- avec feuille Sidearm récoltée : {len(boites)}\n'
  f'- sans feuille Sidearm : {len(sans)} — source au site : {dict(par_src)}')
for g in sans:
    r(f'  - {g["id"]} ({g["lg"]}, {g.get("po") or g["ph"]}) source 2026 : {(D["box"].get(g["id"]) or {}).get("src", "aucune")}')
r('\n## Noms d’équipes Sidearm\n' + json.dumps({k: dict(v) for k, v in noms_equipes.items()}, ensure_ascii=False))
r('\n## Problèmes\n' + '\n'.join(f'- {k} ×{v}' for k, v in pb.most_common()))
r(f'\nDurée : {time.time() - t0:.0f} s')
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'test-sidearm-2026.md'), 'w', encoding='utf-8').write('\n'.join(rapport) + '\n')
ecrire_json(os.path.join(OUT, 'sidearm-2026.json'), {'box': boites, 'alignements': alignements,
                                                     'noms_equipes': {k: dict(v) for k, v in noms_equipes.items()}}, compact=True)
