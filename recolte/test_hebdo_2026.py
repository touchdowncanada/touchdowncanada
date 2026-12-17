"""Test du programme hebdomadaire : récolte complète de 2026 (comme si tout était nouveau), reconstruction
de la saison et comparaison avec data.json ; simulation de la complétude semaine par semaine.
Résultats : sortie/test-hebdo-2026.md (+ sortie/saison-2026-reconstruite.json)."""
import collections, datetime as dt, json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from recolte import hebdo
from recolte.commun import RACINE, lire_json, ecrire_json

t0 = time.time()
conf = lire_json(os.path.join(RACINE, 'recolte', 'config', '2026.json'))
D = lire_json(os.path.join(RACINE, 'data.json'))
etat = {'matchs': {}, 'feuilles': {}, 'athletes': {}, 'publie': {}}
etat['noms_connus'] = {}
for p in D['players']:
    etat['noms_connus'].setdefault(p['t'], {}).setdefault(p['n'], p['id'])
for gid, g in (conf.get('resultats_manuels') or {}).items():
    etat['matchs'][gid] = {**g, 'id': gid, 'manuel': True, 'niveau': g.get('niveau', 'U')}
offi = hebdo.recolter_s1(conf, etat, None, '0000')
hebdo.recolter_rsequ(conf, etat, '0000')
hebdo.recolter_sidearm(conf, etat, D['teams'], '0000', True)
hebdo.controle_s1(etat, offi)
S = hebdo.construire(conf, etat, D)
out = []


def r(l=''):
    out.append(l)
    print(l, flush=True)


r(f'# Test du programme hebdomadaire — saison 2026 rejouée ({time.time() - t0:.0f} s)\n')
G0 = {g['id']: g for g in D['games']}
G1 = {g['id']: g for g in S['games']}
r(f'## Matchs\n- site 2026 : {len(G0)} ; reconstruits : {len(G1)} ; communs : {len(set(G0) & set(G1))}')
r(f'- au site seulement : {sorted(set(G0) - set(G1))}')
r(f'- nouveaux : {sorted(set(G1) - set(G0))}')
champ = collections.Counter()
ex = []
for gid in set(G0) & set(G1):
    for k in ('lg', 'd', 'v', 'h', 'vs', 'hs', 'ph', 'po'):
        if G0[gid].get(k) != G1[gid].get(k):
            champ[k] += 1
            if len(ex) < 15:
                ex.append(f'{gid} {k}: site={G0[gid].get(k)!r} nous={G1[gid].get(k)!r}')
r(f'- champs différents : {dict(champ)}')
for e in ex:
    r('  - ' + e)

P0 = {p['id']: p for p in D['players']}
P1 = {p['id']: p for p in S['players']}
r(f'\n## Joueurs\n- site : {len(P0)} ; reconstruits : {len(P1)} ; nouveaux identifiants : {len(set(P1) - set(P0))}')
cat = collections.Counter()
ex = []
sans = lambda s: {k: v for k, v in (s or {}).items() if k not in ('d_tot', 'gp')}
for pid in set(P0) & set(P1):
    a, b = P0[pid].get('s') or {}, P1[pid].get('s') or {}
    niv = 'C' if pid.startswith('c-') else 'U'
    if a == b:
        cat[(niv, 'identiques')] += 1
    elif sans(a) == sans(b):
        cat[(niv, 'plaqués totaux (règle ½) ou matchs joués seulement')] += 1
    elif 'po' in (P1[pid].get('ph') or {}) and 'po' not in (P0[pid].get('ph') or {}):
        cat[(niv, 'séries ajoutées')] += 1
    else:
        cat[(niv, 'autres')] += 1
        if len(ex) < 25:
            ex.append(f'{pid}: site={a} nous={b}')
for k, v in sorted(cat.items()):
    r(f'- {k[0]} {k[1]} : {v}')
for e in ex:
    r('  - ' + e)

r('\n## Classements')
for lg, st in S['standings'].items():
    a = [(x['t'], x['w'], x['l'], x['pf'], x['pa']) for x in (D['standings'].get(lg) or {}).get('rows', [])]
    b = [(x['t'], x['w'], x['l'], x['pf'], x['pa']) for x in st['rows']]
    r(f'- {lg} : {"identique" if a == b else "différent"} ({st["src"]})' + ('' if a == b else f'\n  site={a}\n  nous={b}'))

r('\n## Complétude simulée (passage du mercredi de chaque semaine)')
d = dt.date(2026, 8, 26)
while d <= dt.date(2026, 12, 2):
    deb = hebdo.lundi(d) - dt.timedelta(days=7)
    fin = deb + dt.timedelta(days=6)
    ligne = []
    for niv in ('U', 'C'):
        n = sum(1 for g in etat['matchs'].values() if g.get('niveau') == niv and deb.isoformat() <= g['d'] <= fin.isoformat())
        m = hebdo.complet(etat, conf, niv, deb.isoformat(), fin.isoformat())
        ligne.append(f'{niv} {n} matchs, {len(m)} manquants{(" " + str(m[:4])) if m else ""}')
    r(f'- semaine du {deb} : ' + ' | '.join(ligne))
    d += dt.timedelta(days=7)

r('\n## Anomalies relevées')
for n, t in hebdo.ANOMALIES:
    r(f'- {n} : {t[:600]}')
os.makedirs(os.path.join(RACINE, 'sortie'), exist_ok=True)
open(os.path.join(RACINE, 'sortie', 'test-hebdo-2026.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
ecrire_json(os.path.join(RACINE, 'sortie', 'saison-2026-reconstruite.json'), S, compact=True)
