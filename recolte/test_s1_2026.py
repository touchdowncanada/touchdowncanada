"""Test : refaire toute la saison collégiale 2026 à partir de S1 et comparer
1) chaque feuille de match à celle de data.json ;
2) nos totaux (addition des matchs) aux totaux officiels de la ligue ;
3) nos totaux aux totaux affichés sur le site (data.json).
Résultats : sortie/test-s1-2026.md (+ sortie/s1-2026.json)."""
import collections, json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from recolte import s1
from recolte.commun import RACINE, lire_json, ecrire_json, additionner, points

LIGUES_2026 = {  # code du site -> LeagueId S1 (année scolaire 2026-2027)
    'C-D1': '357ee497-0d4f-4152-a7a4-b3a6a2c3cf8f',
    'C-D2': 'e0cda4d1-7f2b-43fa-bf3d-b68166903237',
    'C-D3-SO': 'be17a08f-052f-4337-8936-013aeef9718c',
    'C-D3-NE': '717b5738-88ea-4949-a696-839be500ea98',
}
OUT = os.path.join(RACINE, 'sortie')
t0 = time.time()
D = lire_json(os.path.join(RACINE, 'data.json'))
G_site = [g for g in D['games'] if g['lg'].startswith('C-')]
rapport, pb = [], collections.Counter()


def r(ligne=''):
    rapport.append(ligne)
    print(ligne, flush=True)


r('# Test S1 — saison collégiale 2026 refaite depuis l’API du RSEQ\n')

# 1. Ligues et correspondance des équipes (date + pointage contre data.json)
ligues, equipes, matchs = {}, {}, []
for code, lid in LIGUES_2026.items():
    L = s1.ligue(lid)
    ligues[code] = L
    ms = s1.matchs_de_ligue(L)
    for m in ms:
        m['lg'] = code
        for g in G_site:
            if g['d'] == m['d'] and g['vs'] == m['vs'] and g['hs'] == m['hs']:
                equipes.setdefault(m['v'], g['v'])
                equipes.setdefault(m['h'], g['h'])
    matchs += ms
    r(f'- {code} : {L.get("LeagueName")} — {len(ms)} matchs '
      f'({collections.Counter(m["ph"] for m in ms)}), {len(L.get("Teams") or [])} équipes, '
      f'{len(L.get("LeagueFootballStats") or [])} joueurs aux totaux officiels')
noms = {t['TeamId']: t['TeamName'] for L in ligues.values() for t in L.get('Teams') or []}
manq = [noms.get(t, t) for t in noms if t not in equipes]
r(f'\nÉquipes associées : {len(equipes)} / {len(noms)}' + (f' — sans correspondance : {manq}' if manq else ''))
r('\n' + json.dumps({noms.get(k, k): v for k, v in equipes.items()}, ensure_ascii=False))

# 2. Feuilles de match
J = s1.Joueurs()
boites, presences, jeux = {}, collections.defaultdict(dict), []
dejavu = set()
for m in matchs:
    if m['gid'] in dejavu or not s1.joue(m) or not m['stats']:
        continue
    dejavu.add(m['gid'])
    if m['v'] not in equipes or m['h'] not in equipes:
        pb['match avec équipe inconnue'] += 1
        continue
    F = s1.feuille(m['gid'])
    b, pres = s1.convertir_feuille(F, equipes, J, m)
    gid = s1.id_match(m['gid'])
    boites[gid] = b
    presences[gid] = pres
    jeux.append({'id': gid, 'lg': m['lg'], 'd': m['d'], 'v': equipes[m['v']], 'h': equipes[m['h']], 'vs': m['vs'],
                 'hs': m['hs'], 'po': m['po'], 'site': m['site'], 'src': 'rseq', 'box': 1, 'ph': m['ph']})
r(f'\nFeuilles récoltées : {len(boites)} ({collections.Counter(j["ph"] for j in jeux)}) en {time.time() - t0:.0f} s')

# 3. Comparaison des feuilles avec data.json
ok = diff_n = absent = 0
exemples = []
site_ids = {g['id'] for g in G_site}
for gid, b in boites.items():
    old = D['box'].get(gid)
    if not old:
        absent += 1
        continue
    pareil = True
    for t in set(b['L']) | set(old['L']):
        A = {x[0]: x[2] for x in b['L'].get(t, [])}
        B = {x[0]: x[2] for x in old['L'].get(t, [])}
        for k in set(A) | set(B):
            if A.get(k) != B.get(k):
                pareil = False
                if len(exemples) < 25:
                    exemples.append(f'{gid} {t} {k} : S1={A.get(k)} site={B.get(k)}')
    ok += pareil
    diff_n += not pareil
nouveaux = sorted(j['id'] + ' ' + j['ph'] + ' ' + j['po'] for j in jeux if j['id'] not in D['box'])
r(f'\n## Feuilles de match\n- identiques au site : **{ok}**\n- différentes : **{diff_n}**\n'
  f'- absentes du site (nouvelles) : **{absent}** {nouveaux[:20]}')
manquants = sorted(g for g in D['box'] if D['box'][g]['src'] == 'rseq-c' and g not in boites)
r(f'- au site mais pas récoltées : **{len(manquants)}** {manquants[:20]}')
for e in exemples:
    r('  - ' + e)

# 4. Totaux : addition des matchs vs totaux officiels de la ligue
tot = collections.defaultdict(lambda: collections.defaultdict(dict))   # pid -> phase -> stats
gp = collections.defaultdict(collections.Counter)
ph_de = {j['id']: j['ph'] for j in jeux}
for gid, b in boites.items():
    for t, rows in b['L'].items():
        for pid, nom, s in rows:
            additionner(tot[pid][ph_de[gid]], s)
    for pid in presences[gid]:
        gp[pid][ph_de[gid]] += 1

ecarts, verif = [], 0
for code, L in ligues.items():
    for aid, o in s1.totaux_officiels(L).items():
        pid = J.par_athlete.get(aid)
        if not o['s']:
            continue
        verif += 1
        nous = dict(tot[pid]['reg']) if pid else {}
        if nous != o['s']:
            ecarts.append((code, pid or aid, o['nom'], {k: (nous.get(k), o['s'].get(k))
                                                         for k in set(nous) | set(o['s']) if nous.get(k) != o['s'].get(k)}))
r(f'\n## Nos totaux (saison régulière) vs totaux officiels du RSEQ\n- joueurs vérifiés : {verif}\n'
  f'- identiques : **{verif - len(ecarts)}**\n- écarts : **{len(ecarts)}**')
for e in ecarts[:30]:
    r(f'  - {e[0]} {e[1]} ({e[2]}) : {e[3]}')

# 5. Nos totaux vs data.json (ce qu'affiche le site)
P = {p['id']: p for p in D['players'] if p.get('src') == 'rseq-c'}
pareil = diffs = gp_ok = gp_ko = 0
ex = []
for pid, p in P.items():
    nous = dict(tot[pid]['reg']) if pid in tot else {}
    if nous:
        nous['pts'] = points(nous)
        if not nous['pts']:
            del nous['pts']
    site = dict(p.get('s') or {})
    if nous == site:
        pareil += 1
    elif nous or site:
        diffs += 1
        if len(ex) < 15:
            ex.append(f'{pid} : nous={nous} site={site}')
    g_site = ((p.get('ph') or {}).get('reg') or {}).get('gp')
    if g_site is not None:
        if g_site == gp[pid]['reg']:
            gp_ok += 1
        else:
            gp_ko += 1
r(f'\n## Nos totaux vs ce qu’affiche le site (data.json)\n- identiques : **{pareil}**\n- différents : **{diffs}**')
for e in ex:
    r('  - ' + e)
r(f'- matchs joués (gp, présences) identiques : {gp_ok}, différents : {gp_ko}')
nouveaux_j = sorted(set(J.par_athlete.values()) - set(P))
r(f'- joueurs récoltés absents du site : {len(nouveaux_j)} {nouveaux_j[:15]}')
r(f'\nDurée totale : {time.time() - t0:.0f} s')

os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'test-s1-2026.md'), 'w', encoding='utf-8').write('\n'.join(rapport) + '\n')
ecrire_json(os.path.join(OUT, 's1-2026.json'), {'games': jeux, 'box': boites, 'athletes': J.par_athlete,
                                                'equipes': equipes}, compact=True)
