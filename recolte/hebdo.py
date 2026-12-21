"""Récolte hebdomadaire des statistiques (lancée du lundi au vendredi par .github/workflows/recolte.yml).

Étapes :
1. Récolte incrémentale des trois sources (S1 collégial, compilation RSEQ universitaire, sites Sidearm) :
   matchs nouveaux + matchs des 14 derniers jours (les ligues corrigent parfois une feuille après coup).
2. Reconstruction de la saison au format du site (matchs, feuilles, joueurs avec totaux, classements).
3. Complétude de la semaine écoulée par niveau (U = universitaire, C = collégial).
4. Publication en deux temps : un niveau est publié dès que toutes ses feuilles de la semaine sont là ;
   le vendredi soir, ce qui manque est publié tel quel et signalé.
5. Anomalies -> sortie/anomalies.md (ci/recolte.sh en fait un avis GitHub).

Usage : python3 recolte/hebdo.py [--saison 2027] [--aujourdhui AAAA-MM-JJ] [--sec] [--forcer U|C]
  --sec : n'écrit rien dans data.json / saisons/ (essai).
"""
import argparse, collections, datetime as dt, json, os, re, sys, hashlib
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from recolte import s1, sidearm, statcrew
from recolte.rsequ import Compilation
from recolte.commun import (nom_propre, RACINE, lire_json, ecrire_json, telecharger, Refus, slug, sans_accents,
                            additionner, points)

FENETRE = 14          # jours re-vérifiés à chaque passage
ANOMALIES = []


def anomalie(niveau, texte):
    ANOMALIES.append((niveau, texte))
    print(f'[anomalie] {niveau} : {texte}', flush=True)


def norm(n):
    return sans_accents(str(n or '')).lower().strip()


def empreinte(o):
    return hashlib.sha1(json.dumps(o, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:12]


def lundi(d):
    return d - dt.timedelta(days=d.weekday())


# ---------------------------------------------------------------------------------------------- récolte
def recolter_s1(conf, etat, equipes, depuis):
    """Collégial : 1 appel par ligue + les feuilles nouvelles ou récentes."""
    J = s1.Joueurs(etat.setdefault('athletes', {}))
    offi = {}
    ligues = {}
    tid, div = {}, {}                             # identifiant S1 -> équipe ; équipe -> division
    for code, lid in (conf.get('s1') or {}).items():
        if not lid:
            anomalie('C', f'identifiant de ligue S1 manquant pour {code} (config)')
            continue
        try:
            ligues[code] = L = s1.ligue(lid)
        except Exception as e:
            anomalie('C', f'ligue {code} illisible : {e!r}'[:200])
            continue
        for t in L.get('Teams') or []:
            x = conf['equipes_s1'].get(norm(t['TeamName']))
            if not x:
                anomalie('C', f'équipe S1 inconnue : « {t["TeamName"]} » ({code}) — ajouter à equipes_s1')
            tid[t['TeamId']] = x
            if x:
                div[x] = code
    faits = set()
    for code, L in ligues.items():
        for m in s1.matchs_de_ligue(L):
            gid = s1.id_match(m['gid'])
            if not (tid.get(m['v']) and tid.get(m['h'])) or gid in faits:
                continue
            faits.add(gid)
            dv, dh = div.get(tid[m['v']]), div.get(tid[m['h']])
            lg = dv if dv == dh else (code.rsplit('-', 1)[0] if code.count('-') > 1 else code)
            if m['ph'] == 'po' and lg in (conf.get('series_regroupees') or {}):
                lg = conf['series_regroupees'][lg]      # ex. séries D3 : sud-ouest et nord-est réunis (C-D3)
            m['po'] = (conf.get('libelles_series') or {}).get(lg, {}).get(m['po'], m['po'])
            g = {'id': gid, 'lg': lg, 'd': m['d'], 'v': tid[m['v']], 'h': tid[m['h']], 'vs': m['vs'], 'hs': m['hs'],
                 'po': m['po'], 'site': m['site'], 'src': 'rseq', 'ph': m['ph'], 'niveau': 'C'}
            etat['matchs'][gid] = {**etat['matchs'].get(gid, {}), **g}
            if not s1.joue(m) or not m['stats']:
                continue
            if gid in etat['feuilles'] and m['d'] < depuis:
                continue
            try:
                F = s1.feuille(m['gid'])
            except Exception as e:
                anomalie('C', f'feuille {gid} illisible : {e!r}'[:200])
                continue
            b, pres = s1.convertir_feuille(F, tid, J, m)
            if not any(b['L'].values()):
                continue                          # feuille pas encore saisie
            b['pres'] = {pid: v[0] for pid, v in pres.items() if v[0] not in (None, -1)}
            etat['feuilles'][gid] = b
            etat['matchs'][gid]['box'] = 1
        offi[code] = s1.totaux_officiels(L)
        etat.setdefault('classements_s1', {})[code] = [
            {'t': tid.get(r['TeamId']), 'gp': r['GamesPlayed'], 'w': r['Wins'] + (r.get('WinsOvertime') or 0),
             'l': r['Losses'] + (r.get('LossesOvertime') or 0), 'tie': r.get('Draws') or 0, 'pf': r['PointsFor'],
             'pa': r['PointsAgaints'], 'pts': r.get('TotalPoints') or r.get('LeaguePoints') or 0, 'pos': r['Position']}
            for r in L.get('Standings') or [] if r.get('SeasonType', 1) == 1 and tid.get(r['TeamId'])]
    etat['athletes'] = J.par_athlete
    return offi


def recolter_rsequ(conf, etat, depuis):
    """Universitaire RSEQ : compilation officielle (liste de la saison + un XML par match)."""
    if not conf.get('rsequ'):
        return
    try:
        c = Compilation(conf['saison'])
        S = c.saison_json()
    except Exception as e:
        anomalie('U', f'compilation RSEQ universitaire illisible : {e!r}'[:200])
        return
    cal = {str(x.get('no')): x for x in (S.get('calendrier') or []) + (S.get('calendrier_series') or [])}
    for f in dict.fromkeys(re.findall(r'"([^"]+\.xml)"', json.dumps(S))):
        no = os.path.basename(f)[:-4].split('-', 1)[-1]
        gid = f'rsequ-{conf["saison"]}-{no}'
        info = cal.get(no) or {}
        if gid in etat['feuilles'] and (info.get('date') or '9999') < depuis:
            continue
        try:
            x = statcrew.lire(c.lire(f))
        except Exception as e:
            anomalie('U', f'feuille RSEQ {f} illisible : {e!r}'[:200])
            continue
        ids = [conf['equipes_noms'].get(norm(e[2])) or conf['equipes_noms'].get(norm(e[1])) for e in x['equipes']]
        if not all(ids):
            anomalie('U', f'équipe inconnue dans {f} : {x["equipes"]}')
            continue
        L, pres = {}, {}
        for i, tid in enumerate(ids):
            idx = index_noms(etat, tid)
            L[tid] = []
            for j in x['joueurs'][i]:
                pid, nom = identifier(tid, j['nom'], idx)
                L[tid].append([pid, nom, j['s']])
                pres[pid] = j['no']
        serie = no.upper().startswith('S')
        etat['matchs'][gid] = {'id': gid, 'lg': 'U-RSEQ', 'd': x['d'] or info.get('date', ''), 'v': ids[0], 'h': ids[1],
                               'vs': x['q'][0][-1], 'hs': x['q'][1][-1], 'po': {'quart': 'Quart de finale', 'demi': 'Demi-finale', 'finale': 'Finale'}.get(
                                   norm(info.get('ronde')), 'Séries') if serie else '',
                               'site': x['site'] or info.get('endroit', ''), 'src': 'rseq', 'box': 1,
                               'ph': 'po' if serie else 'reg', 'niveau': 'U'}
        etat['feuilles'][gid] = {'src': 'rseq-u', 'q': x['q'], 'sc': [], 'ts': [], 'L': L,
                                 'pres': pres}


def phase_univ(conf, lg, d, v, h, teams):
    """Phase d'un match universitaire Sidearm d'après les dates de la config."""
    fin = (conf.get('fin_reguliere') or {}).get(lg)
    debut = conf.get('debut_reguliere')
    if lg == 'U-NAT':
        if debut and d < debut:
            return 'pre', 'Présaison'
        return 'po', conf.get('nationaux', {}).get(d, 'Séries nationales')
    if fin and d > fin:
        return 'po', 'Séries'
    if debut and d < debut:
        return 'pre', 'Présaison'
    return 'reg', ''


def recolter_sidearm(conf, etat, teams, depuis, alignements_aussi):
    """Universités Sidearm : calendrier de chaque équipe, feuilles nouvelles ou récentes, alignements."""
    vus = etat.setdefault('liens', {})          # url -> {'gid', 'd', 'site'}
    etat.setdefault('alignements', {})
    for tid, src in sorted((conf.get('sidearm') or {}).items()):
        o = src['origin']
        if alignements_aussi or tid not in etat['alignements']:
            try:
                etat['alignements'][tid] = sidearm.lire_alignement(
                    telecharger(src.get('roster') or f'{o}/sports/football/roster/{conf["saison"]}'), o)
            except Exception as e:
                anomalie('U', f'alignement {tid} illisible : {e!r}'[:160])
        try:
            cal = telecharger(f'{o}/sports/football/schedule/{conf["saison"]}')
        except Refus as e:
            anomalie('U', f'calendrier {tid} refusé ({e})')
            continue
        except Exception as e:
            anomalie('U', f'calendrier {tid} illisible : {e!r}'[:160])
            continue
        for l in sidearm.liens_feuilles(cal, conf['saison']):
            url = o + l
            deja = vus.get(url)
            if deja and (deja.get('d') or '') < depuis:
                continue
            try:
                page = telecharger(url)
            except Exception as e:
                anomalie('U', f'feuille {url} illisible : {e!r}'[:160])
                continue
            f = sidearm.lire_feuille(page)
            m = re.search(r'on (\d{1,2})/(\d{1,2})/(\d{4})', page[:6000])
            if not m or len(f['q']) != 2 or any(norm(n) in conf.get('ignorer_noms', []) for n in f['noms']):
                vus[url] = {'gid': None, 'd': '0000'}
                continue
            d = f'{m.group(3)}-{int(m.group(1)):02d}-{int(m.group(2)):02d}'
            ids = [conf['equipes_noms'].get(norm(n)) for n in f['noms']]
            if not all(ids):
                anomalie('U', f'équipe inconnue sur {url} : {f["noms"]} — ajouter à equipes_noms')
                continue
            v, h = ids
            lgv, lgh = teams[v]['lg'], teams[h]['lg']
            lg = lgv if lgv == lgh else 'U-NAT'
            # un match RSEQ déjà fourni par la compilation officielle l'emporte
            if any(g['d'] == d and {g['v'], g['h']} == {v, h} and g['id'].startswith('rsequ-') for g in etat['matchs'].values()):
                vus[url] = {'gid': 'rsequ', 'd': d}
                continue
            gid = f'{lg}-{d}-{v}-{h}'
            ph, po = phase_univ(conf, lg, d, v, h, teams)
            local = tid == h
            ancien = etat['feuilles'].get(gid)
            vus[url] = {'gid': gid, 'd': d, 'site': tid}
            if ancien and ancien.get('site') != tid and (ancien['q'][0][-1], ancien['q'][1][-1]) != (f['q'][0][-1], f['q'][1][-1]):
                anomalie('U', f'{gid} : les sites des deux équipes ne donnent pas le même pointage final '
                              f'({ancien["q"][0][-1]}-{ancien["q"][1][-1]} contre {f["q"][0][-1]}-{f["q"][1][-1]}) — à vérifier')
            if ancien and ancien.get('local') and not local:
                continue                             # on garde la version du site de l'équipe locale
            L = {}
            for cote, t in ((0, v), (1, h)):
                idx = index_noms(etat, t)
                rows = []
                for j in f['joueurs'][cote].values():
                    if j['rp'] and t == tid and j['rp'] in etat['alignements'].get(t, {}):
                        pid, nom = identifier(t, etat['alignements'][t][j['rp']]['n'], idx)
                    else:
                        pid, nom = identifier(t, j['nom'], idx)
                    rows.append([pid, nom, j['s']])
                L[t] = rows
            etat['feuilles'][gid] = {'src': 'sidearm', 'site': tid, 'local': local, 'q': f['q'], 'sc': f['sc'],
                                     'ts': f['ts'], 'L': L}
            etat['matchs'][gid] = {'id': gid, 'lg': lg, 'd': d, 'v': v, 'h': h, 'vs': f['q'][0][-1], 'hs': f['q'][1][-1],
                                   'po': po, 'site': '', 'src': 'sidearm', 'box': 1, 'ph': ph, 'niveau': 'U'}


def index_noms(etat, t):
    """Noms connus d'une équipe -> identifiant : fiches déjà publiées (identifiants conservés), puis alignement."""
    idx = dict(etat.get('noms_connus', {}).get(t, {}))
    for a in etat.get('alignements', {}).get(t, {}).values():
        idx.setdefault(a['n'], f'{t}-{slug(a["n"])}')
    return idx


def identifier(t, brut, idx):
    """Nom tel qu'écrit sur une feuille -> (identifiant, nom). « Brown, Darrien » est remis à l'endroit ; un nom abrégé
    ou tronqué est rapproché d'un nom connu ; sinon nouvel identifiant tiré du nom."""
    nom = re.sub(r'\s+', ' ', brut or '').strip()
    if ',' in nom:
        l, f = nom.split(',', 1)
        nom = nom_propre(f.strip(), l.strip())
    cible = slug(nom)
    for n, pid in idx.items():
        if slug(n) == cible or pid == f'{t}-{cible}':
            return pid, n
    n = sidearm.resoudre(nom, list(idx)) or sidearm.resoudre_large(nom, list(idx))
    if n:
        return idx[n], n
    return f'{t}-{cible}', nom


# ---------------------------------------------------------------------------------------------- saison
PROFIL = ('pos', 'posEst', 'ht', 'wt', 'home', 'prev', 'img', 'bio', 'aka', 'short')


def reprendre_profil(f, q, meme_equipe, ancienne_equipe=None):
    """Complète la fiche f avec le profil q de la saison précédente, sans écraser ce que la saison en cours fournit.
    Même équipe : année d'études + 1 et numéro conservé en attendant les feuilles de match. Nouvelle équipe :
    l'école précédente devient l'ancienne équipe ; numéro, lien de profil et nom abrégé non repris."""
    for k in PROFIL:
        if q.get(k) and not f.get(k) and (meme_equipe or k not in ('bio', 'short', 'prev')):
            f[k] = q[k]
    if meme_equipe:
        if q.get('no') and not f.get('no'):
            f['no'] = q['no']
        if str(q.get('yr', '')).isdigit() and not f.get('yr'):
            f['yr'] = str(int(q['yr']) + 1)
    elif not f.get('prev'):
        f['prev'] = ancienne_equipe or q['t']


def lier_transferts(conf, joueurs, fiches):
    """Joueur qui change d'équipe (cégep -> université, transfert) : son identifiant change avec l'équipe. On le relie
    à sa fiche de la saison précédente pour la carte Carrière (champ « anc »). Lien automatique si le nom est unique
    dans la saison précédente et que l'ancienne équipe est confirmée (collégial -> universitaire, ou école
    précédente de l'alignement) ; sinon signalé en anomalie. Config : « transferts » {nouvel_id: ancien_id} pour
    forcer un lien, « pas_transfert » [nouvel_id] pour en refuser un."""
    prec = lire_json(os.path.join(RACINE, 'saisons', f'{conf["saison"] - 1}.json')) or {}
    if not prec.get('players'):
        return
    anc_par_id = {p['id']: p for p in prec['players']}
    anc_ids = set(anc_par_id)
    par_nom = collections.defaultdict(list)
    for p in prec['players']:
        par_nom[slug(p['n'])].append(p)
    eq = prec.get('teams') or {}
    forces, refus = conf.get('transferts', {}), set(conf.get('pas_transfert', []))
    for f in joueurs:
        pid = f['id']
        if pid in forces:
            f['anc'] = [forces[pid]]
            if forces[pid] in anc_par_id:
                q = anc_par_id[forces[pid]]
                reprendre_profil(f, q, meme_equipe=False, ancienne_equipe=(eq.get(q['t']) or {}).get('name'))
            continue
        if pid in anc_ids or pid in fiches or pid in refus:
            continue
        c = [p for p in par_nom.get(slug(f['n']), []) if p['t'] != f['t']]
        if not c:
            continue
        if len(c) == 1:
            q = c[0]
            coll_vers_univ = q['t'].startswith('c-') and not f['t'].startswith('c-')
            court = norm((eq.get(q['t']) or {}).get('short', ''))
            ecole = bool(f.get('prev') and court and court in norm(f['prev']))
            if coll_vers_univ or ecole:
                f['anc'] = [q['id']]
                reprendre_profil(f, q, meme_equipe=False, ancienne_equipe=(eq.get(q['t']) or {}).get('name'))
                continue
        anomalie('C' if f['t'].startswith('c-') else 'U',
                 f'transfert possible : {f["n"]} ({f["t"]}, {pid}) = ' + ' ou '.join(f'{q["n"]} ({q["t"]}, {q["id"]})' for q in c)
                 + ' — pour relier les carrières, ajouter à « transferts » dans la config')


def construire(conf, etat, base):
    """Saison au format de data.json, à partir de l'état (feuilles) et de la base (équipes, ligues, fiches)."""
    teams, leagues = base['teams'], base['leagues']
    fiches = {p['id']: p for p in base.get('players', [])}
    tot = collections.defaultdict(lambda: collections.defaultdict(dict))
    gp = collections.defaultdict(collections.Counter)
    noms, equipe_de, numeros, src_de = {}, {}, {}, {}
    matchs = {gid: g for gid, g in etat['matchs'].items()}
    for gid, b in etat['feuilles'].items():
        g = matchs.get(gid)
        if not g:
            continue
        for t, rows in b['L'].items():
            for pid, nom, s in rows:
                if not pid:
                    continue
                additionner(tot[pid][g['ph']], s)
                gp[pid][g['ph']] += 1
                src_de[pid] = b.get('src') if b.get('src') in ('rseq-c', 'rseq-u') else 'sidearm'
                noms.setdefault(pid, nom)
                equipe_de[pid] = t
        for pid, no in (b.get('pres') or {}).items():
            if no not in (None, '', -1, '-1'):
                numeros[pid] = str(no)
    # profils de la saison précédente : un joueur qui revient garde sa photo, sa taille, son poids, etc.
    prec = lire_json(os.path.join(RACINE, 'saisons', f'{conf["saison"] - 1}.json')) or {}
    prec_id = {p['id']: p for p in prec.get('players', [])}
    joueurs = []
    for pid in sorted(set(tot) | {p for p, f in fiches.items() if f.get('t') in teams}):
        if pid in fiches and fiches[pid].get('t') in conf.get('sans_source', []):
            joueurs.append(fiches[pid])       # équipe sans source accessible : fiche conservée telle quelle
            continue
        f = dict(fiches.get(pid) or {'id': pid, 'n': noms.get(pid, pid), 't': equipe_de.get(pid, pid.split('-')[0])})
        if pid not in fiches and pid in prec_id:
            reprendre_profil(f, prec_id[pid], meme_equipe=True)
        al = next((a for a in etat.get('alignements', {}).get(f['t'], {}).values()
                   if f'{f["t"]}-{slug(a["n"])}' == pid or slug(a['n']) == slug(f['n'])), None)
        if al:
            for k in ('no', 'pos', 'ht', 'wt', 'yr', 'home', 'prev', 'img', 'bio'):
                if al.get(k):
                    f[k] = al[k]
        if pid in numeros:
            f['no'] = numeros[pid]
        if not f.get('src') or (f['src'] == 'roster' and pid in src_de):
            f['src'] = src_de.get(pid, 'roster')
        ph = {}
        for p, s in tot[pid].items():
            s = {k: (int(v) if isinstance(v, float) and v == int(v) else v) for k, v in s.items() if v}
            ph[p] = {'gp': gp[pid][p], **s}
        total = {}
        for p in ('reg', 'po'):
            if p in ph:
                additionner(total, ph[p])
        if total:
            total = {k: (int(v) if isinstance(v, float) and v == int(v) else v) for k, v in total.items() if v}
            total = {'gp': total.pop('gp', 0), **total} if total.get('gp') else total
            if points(total):
                total['pts'] = points(total)
        f['s'] = total
        if ph:
            f['ph'] = ph
        else:
            f.pop('ph', None)
        joueurs.append(f)
    # joueurs à l'alignement officiel sans statistique encore (recrues, réservistes) : fiche avec profil seulement
    vus = {f['id'] for f in joueurs}
    for t, al in etat.get('alignements', {}).items():
        if t not in teams or t in conf.get('sans_source', []):
            continue
        idx = index_noms(etat, t)
        for a in al.values():
            pid, nom = identifier(t, a['n'], idx)
            if pid in vus:
                continue
            vus.add(pid)
            f = {'id': pid, 'n': nom, 't': t, 'src': 'roster'}
            for k in ('no', 'pos', 'ht', 'wt', 'yr', 'home', 'prev', 'img', 'bio'):
                if a.get(k):
                    f[k] = a[k]
            joueurs.append(f)
    lier_transferts(conf, joueurs, fiches)
    games = [{k: v for k, v in g.items() if k not in ('niveau', 'manuel')} for g in matchs.values()]
    box = {gid: {k: v for k, v in b.items() if k not in ('pres', 'local')} for gid, b in etat['feuilles'].items()}
    # équipes sans source accessible (AUS) : leurs matchs déjà au site sont conservés tels quels
    ss = set(conf.get('sans_source', []))
    ids = {g['id'] for g in games}
    for g in base.get('games', []):
        if g['id'] not in ids and (g.get('v') in ss or g.get('h') in ss) and str(g.get('d', '')).startswith(str(conf['saison'])):
            games.append(g)
            if g['id'] in base.get('box', {}):
                box[g['id']] = base['box'][g['id']]
    games.sort(key=lambda g: (g['d'], g['id']))
    # classements : officiels S1 pour le collégial, calculés pour l'universitaire
    stand = {}
    for code, rows in (etat.get('classements_s1') or {}).items():
        stand[code] = {'rows': rows, 'src': 'RSEQ (officiel)'}
    for lg in leagues:
        if lg in stand or not lg.startswith('U-'):
            continue
        rec = collections.defaultdict(lambda: {'gp': 0, 'w': 0, 'l': 0, 'tie': 0, 'pf': 0, 'pa': 0})
        for g in games:
            if g['lg'] != lg or g.get('ph', 'reg') != 'reg' or g.get('vs') is None or (g['vs'] or 0) + (g['hs'] or 0) == 0:
                continue
            for t, pf, pa in ((g['v'], g['vs'], g['hs']), (g['h'], g['hs'], g['vs'])):
                r = rec[t]
                r['gp'] += 1; r['pf'] += pf; r['pa'] += pa
                r['w' if pf > pa else 'l' if pf < pa else 'tie'] += 1
        rows = sorted(({'t': t, **r, 'pts': 2 * r['w'] + r['tie']} for t, r in rec.items()),
                      key=lambda r: (-r['pts'], -(r['pf'] - r['pa'])))
        for i, r in enumerate(rows):
            r['pos'] = i + 1
        if rows:
            stand[lg] = {'rows': rows, 'src': 'calculé (résultats)'}
    an = conf['saison']
    sources = {'rseq-c': 'RSEQ — diffusion officielle (s1.rseq.ca), collégial D1/D2/D3',
               'rseq-u': f'RSEQ — compilation officielle des feuilles de match universitaires {an} (saison + séries)',
               'sidearm': f'Site officiel de l’équipe — statistiques cumulatives {an}',
               'roster': 'Alignement officiel (aucune statistique enregistrée)'}
    meta = base.get('meta', {})
    return {**base, 'meta': {**meta, 'season': an, 'sources': {**sources, **meta.get('sources', {})},
                             'built': dt.datetime.now().strftime('%Y-%m-%d %H:%M')},
            'players': joueurs, 'games': games, 'standings': stand, 'box': box}


def controle_s1(etat, offi):
    """Nos additions (saison régulière) contre les totaux officiels du RSEQ."""
    tot = collections.defaultdict(dict)
    for gid, b in etat['feuilles'].items():
        g = etat['matchs'].get(gid) or {}
        if g.get('niveau') == 'C' and g.get('ph') == 'reg':
            for t, rows in b['L'].items():
                for pid, nom, s in rows:
                    additionner(tot[pid], s)
    ecarts = []
    for code, O in offi.items():
        for aid, o in O.items():
            pid = etat['athletes'].get(aid)
            nous = {k: (int(v) if isinstance(v, float) and v == int(v) else v) for k, v in tot.get(pid, {}).items() if v}
            if o['s'] and nous != o['s']:
                ecarts.append(f'{code} {pid or aid} ({o["nom"]}) : nous {nous} / RSEQ {o["s"]}')
    if ecarts:
        anomalie('C', f'{len(ecarts)} joueur(s) dont nos additions diffèrent des totaux officiels du RSEQ '
                      f'(souvent un retard du RSEQ) :\n' + '\n'.join('  - ' + e for e in ecarts[:40]))


def complet(etat, conf, niveau, debut, fin):
    """Matchs du niveau joués entre debut et fin (inclus) sans feuille."""
    manque = []
    for g in etat['matchs'].values():
        if g.get('niveau') != niveau or not (debut <= g['d'] <= fin):
            continue
        if g.get('manuel'):
            continue                          # résultat inscrit à la main (aucune feuille accessible)
        if niveau == 'C' and g.get('ph') == 'po' and conf.get('series_collegiales_sans_stats', True):
            continue                          # S1 ne publie pas de stats individuelles en séries
        if g['v'] in conf.get('sans_source', []) and g['h'] in conf.get('sans_source', []):
            continue
        if g['id'] not in etat['feuilles']:
            manque.append(g['id'])
    return manque


# ---------------------------------------------------------------------------------------------- principal
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--saison', type=int)
    ap.add_argument('--aujourdhui')
    ap.add_argument('--sec', action='store_true')
    ap.add_argument('--forcer', choices=['U', 'C', 'UC'])
    a = ap.parse_args()
    auj = dt.date.fromisoformat(a.aujourdhui) if a.aujourdhui else dt.date.today()
    saison = a.saison or (auj.year if auj.month >= 6 else auj.year - 1)
    conf = lire_json(os.path.join(RACINE, 'recolte', 'config', f'{saison}.json'))
    if not conf:
        print(f'Pas de configuration pour {saison} : rien à faire.')
        return
    # Saison affichée sur le site : 2026 reste en ligne telle quelle jusqu'au passage à 2027 (août 2027)
    if conf.get('archive') and not a.sec:
        print(f'Saison {saison} archivée : le site garde ses données telles quelles, rien à récolter.')
        return
    if conf.get('publier_a_partir_de') and auj.isoformat() < conf['publier_a_partir_de'] and not a.sec:
        print(f'Saison {saison} : récolte et publication à partir du {conf["publier_a_partir_de"]} seulement.')
        return
    chemin_etat = os.path.join(RACINE, 'recolte', 'etat', f'{saison}.json')
    etat = lire_json(chemin_etat, {'matchs': {}, 'feuilles': {}, 'athletes': {}, 'publie': {}})
    # première récolte d'une nouvelle saison : la saison affichée jusque-là est d'abord archivée (saisons/<année>.json)
    actuel = lire_json(os.path.join(RACINE, 'data.json')) or {}
    an = actuel.get('meta', {}).get('season')
    if an and an != saison and not a.sec and not os.path.exists(os.path.join(RACINE, 'saisons', f'{an}.json')):
        ecrire_json(os.path.join(RACINE, 'saisons', f'{an}.json'), actuel, compact=True)
        print(f'Saison {an} archivée dans saisons/{an}.json')
    base = lire_json(os.path.join(RACINE, 'saisons', f'{saison}.json')) or actuel
    if base.get('meta', {}).get('season') != saison:
        base = {k: base[k] for k in ('leagues', 'teams', 'status') if k in base}
        base['players'] = []
    # noms déjà connus -> identifiants conservés (saison courante, puis saison précédente pour les joueurs qui reviennent)
    etat['noms_connus'] = {}
    prec = lire_json(os.path.join(RACINE, 'saisons', f'{saison - 1}.json')) or {}
    for p in base.get('players', []) + prec.get('players', []):
        etat['noms_connus'].setdefault(p['t'], {}).setdefault(p['n'], p['id'])
    depuis = (auj - dt.timedelta(days=FENETRE)).isoformat()
    print(f'Saison {saison} — passage du {auj} ({["lun", "mar", "mer", "jeu", "ven", "sam", "dim"][auj.weekday()]}), '
          f'feuilles re-vérifiées depuis {depuis}', flush=True)

    for gid, g in (conf.get('resultats_manuels') or {}).items():
        etat['matchs'][gid] = {**g, 'id': gid, 'manuel': True, 'niveau': g.get('niveau', 'U')}
    offi = recolter_s1(conf, etat, None, depuis)
    recolter_rsequ(conf, etat, depuis)
    recolter_sidearm(conf, etat, base['teams'], depuis, alignements_aussi=auj.weekday() == 0)
    controle_s1(etat, offi)

    # semaine à publier : du lundi au dimanche précédant le passage
    sem_debut = lundi(auj) - dt.timedelta(days=7)
    sem_fin = sem_debut + dt.timedelta(days=6)
    cle = sem_debut.isoformat()
    a_publier, rapport = [], []
    for niveau, nom in (('U', 'universitaire'), ('C', 'collégial')):
        joues = [g for g in etat['matchs'].values() if g.get('niveau') == niveau
                 and sem_debut.isoformat() <= g['d'] <= sem_fin.isoformat()]
        manque = complet(etat, conf, niveau, sem_debut.isoformat(), sem_fin.isoformat())
        deja = etat['publie'].get(niveau) == cle
        vendredi_soir = auj.weekday() >= 4
        if a.forcer and niveau in a.forcer:
            a_publier.append(niveau)
        elif not deja and joues and not manque:
            a_publier.append(niveau)
        elif not deja and joues and manque and vendredi_soir:
            a_publier.append(niveau)
            anomalie(niveau, f'{len(manque)} feuille(s) de la semaine du {cle} toujours absentes vendredi : {manque}')
        rapport.append(f'- {nom} : {len(joues)} match(s) la semaine du {cle}, {len(manque)} feuille(s) manquante(s)'
                       + (', déjà publié' if deja else '') + (' → **publication**' if niveau in a_publier else ''))
    print('\n'.join(rapport), flush=True)

    os.makedirs(os.path.join(RACINE, 'sortie'), exist_ok=True)
    pub = {'publier': bool(a_publier), 'niveaux': a_publier, 'semaine': cle, 'saison': saison}
    if a_publier and not a.sec:
        saison_obj = construire(conf, etat, base)
        ecrire_json(os.path.join(RACINE, 'saisons', f'{saison}.json'), saison_obj, compact=True)
        ecrire_json(os.path.join(RACINE, 'data.json'), saison_obj, compact=True)
        for n in a_publier:
            etat['publie'][n] = cle
        noms_niv = ' et '.join({'U': 'universitaire', 'C': 'collégial'}[n] for n in a_publier)
        pub['message'] = f'Statistiques {saison} : semaine du {cle} ({noms_niv})'
    etat.pop('noms_connus', None)
    if not a.sec:
        ecrire_json(chemin_etat, etat, compact=True)
    ecrire_json(os.path.join(RACINE, 'sortie', 'publication.json'), pub)
    with open(os.path.join(RACINE, 'sortie', 'anomalies.md'), 'w', encoding='utf-8') as f:
        if ANOMALIES:
            f.write(f'# Récolte du {auj} — anomalies\n\n' + '\n'.join(rapport) + '\n\n')
            for n, t in ANOMALIES:
                f.write(f'- **{ {"U": "Universitaire", "C": "Collégial"}.get(n, n) }** : {t}\n')
    print(json.dumps(pub, ensure_ascii=False))


if __name__ == '__main__':
    main()
