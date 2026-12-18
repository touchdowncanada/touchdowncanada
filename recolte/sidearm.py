"""Source Sidearm (sites officiels des universités : Canada Ouest, OUA…).

- Calendrier : https://<site>/sports/football/schedule/<saison>  -> liens /sports/football/stats/<saison>/<adv>/boxscore/<id>
- Feuille    : https://<site>/sports/football/stats/<saison>/<adv>/boxscore/<id>
- Alignement : https://<site>/sports/football/roster/<saison>   -> rp_id, nom complet, numéro, position…
Les cases des tableaux portent un attribut data-label : on lit par étiquette, pas par position.
"""
import html as H
import re
from .commun import slug, sans_accents

# (suffixe de légende, étiquette) -> clé du site
COLONNES = {
    'Passing': {'Cmp.': 'pa_c', 'Att.': 'pa_a', 'Yds.': 'pa_y', 'TD': 'pa_td', 'INT': 'pa_int', 'Int.': 'pa_int', 'Long': 'pa_lg'},
    'Rushing': {'Att.': 'ru_a', 'Net': 'ru_y', 'TD': 'ru_td', 'Lg.': 'ru_lg', 'Long': 'ru_lg'},
    'Receiving': {'Rec.': 're_n', 'No.': 're_n', 'Yds.': 're_y', 'TD': 're_td', 'Long': 're_lg', 'Lg.': 're_lg'},
    'Individual Defensive Statistics': {'Solo': 'd_solo', 'Ast': 'd_ast', 'Tot': 'd_tot', 'TFL': 'd_tfl', 'Sacks': 'd_sk',
                                        'INT': 'd_int', 'BrUp': 'd_pd', 'FF': 'd_ff', 'FR-Yds': 'd_fr'},
    'Punting': {'Punts': 'p_n', 'Yds.': 'p_y', 'Long': 'p_lg'},
    'All Returns': {'Punt: #': 'pr_n', 'Punt: Yds.': 'pr_y', 'KO: #': 'kr_n', 'KO: Yds.': 'kr_y'},
    'Kickoffs': {'No.': 'ko_n', 'Yds.': 'ko_y'},
}


def _txt(x):
    return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', x or ''))).strip()


def _nombre(v):
    v = (v or '').strip()
    if v in ('', '-', '--'):
        return 0
    try:
        f = float(v)
    except ValueError:
        return None
    return int(f) if f == int(f) else f


def _tables(page):
    """[(légende, corps HTML du tableau)] dans l'ordre de la page."""
    out = []
    for m in re.finditer(r'<table[^>]*>(.*?)</table>', page, flags=re.S):
        t = m.group(1)
        c = re.search(r'<caption[^>]*>(.*?)</caption>', t, flags=re.S)
        out.append((_txt(c.group(1)) if c else '', t))
    return out


def _lignes(t):
    """Lignes du tbody : (nom affiché, rp_id ou None, [(étiquette, valeur)])."""
    corps = t.split('<tbody>', 1)[-1].split('</tbody>', 1)[0]
    out = []
    for tr in re.findall(r'<tr[^>]*>(.*?)</tr>', corps, flags=re.S):
        cellules = re.findall(r'data-label="([^"]*)"[^>]*>(.*?)</td>', tr, flags=re.S)
        premier = re.split(r'<td[^>]*data-label', tr, 1)[0]
        lien = re.search(r'rp_id=(\d+)[^>]*>(.*?)</a>', premier, flags=re.S)
        nom = _txt(lien.group(2)) if lien else _txt(premier)
        if not nom or nom.lower().startswith(('totals', 'total', 'team')):
            continue
        out.append((nom, lien.group(1) if lien else None, [(e.strip(), _txt(v)) for e, v in cellules]))
    return out


def lire_feuille(page):
    """Feuille Sidearm -> {'abr': [abr_vis, abr_dom], 'noms': [...], 'q', 'sc', 'ts', 'cotes': {0|1: {clé_joueur: …}}}"""
    tabs = _tables(page)
    res = {'q': [], 'sc': [], 'ts': [], 'abr': [], 'noms': [], 'joueurs': [{}, {}]}
    for cap, t in tabs:
        if cap == 'Team Score By Quarter':
            for tr in re.findall(r'<tr[^>]*>(.*?)</tr>', t.split('<tbody>', 1)[-1], flags=re.S):
                tds = re.findall(r'<td[^>]*>(.*?)</td>', tr, flags=re.S)
                if not tds:
                    continue
                sp = re.findall(r'<span[^>]*>(.*?)</span>', tds[0], flags=re.S)
                sp = [_txt(x) for x in sp if _txt(x)]
                res['abr'].append(sp[-2] if len(sp) >= 2 else _txt(tds[0]))
                res['noms'].append(sp[-1] if sp else _txt(tds[0]))
                res['q'].append([_nombre(_txt(x)) or 0 for x in tds[1:]])
        elif cap == 'Scoring Summary':
            for tr in re.findall(r'<tr[^>]*>(.*?)</tr>', t.split('<tbody>', 1)[-1], flags=re.S):
                c = [_txt(x) for x in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>', tr, flags=re.S)]
                if len(c) >= 6 and c[3]:
                    res['sc'].append([c[1], c[2], c[3], c[4], c[5]])
        elif cap == 'Team Statistics':
            for tr in re.findall(r'<tr[^>]*>(.*?)</tr>', t.split('<tbody>', 1)[-1], flags=re.S):
                c = [_txt(x) for x in re.findall(r'<td[^>]*>(.*?)</td>', tr, flags=re.S)]
                if len(c) == 3:
                    res['ts'].append([c[0]] + [re.sub(r'(?<=\d)\s*-\s*(?=\d)', '-', v) for v in c[1:]])
    # stats individuelles
    for cap, t in tabs:
        m = re.match(r'(.+?) - (.+)$', cap)
        if not m:
            continue
        qui, quoi = m.group(1).strip(), m.group(2).strip()
        cote = _cote(qui, res)
        if cote is None:
            continue
        if quoi in COLONNES:
            for nom, rp, cellules in _lignes(t):
                s = _ligne(quoi, cellules)
                if s:
                    _ajouter(res['joueurs'][cote], nom, rp, s)
        elif quoi == 'Field Goals':
            for nom, rp, cellules in _lignes(t):
                d = dict(cellules)
                s = {'k_fga': 1}
                if (d.get('Result') or '').upper().startswith('GOOD'):
                    s['k_fgm'] = 1
                    s['k_lg'] = _nombre(d.get('Yds.')) or 0
                _ajouter(res['joueurs'][cote], nom, rp, s)
        elif quoi == 'PATs':
            for nom, rp, cellules in _lignes(t):
                if len(cellules) >= 2:
                    a, f = _nombre(cellules[0][1]) or 0, _nombre(cellules[1][1]) or 0
                    if a or f:
                        _ajouter(res['joueurs'][cote], nom, rp, {'k_pata': a, 'k_patm': f})
    # visiteur / local : en-têtes « away-team » / « home-team » du tableau des stats d'équipe
    vis = re.search(r'<th[^>]*id="away-team"[^>]*>(.*?)</th>', page)
    if vis and len(res['abr']) == 2 and _txt(vis.group(1)) == res['abr'][1] and res['abr'][0] != res['abr'][1]:
        for k in ('q', 'abr', 'noms', 'joueurs'):
            res[k].reverse()
        res['sc'] = [[a, b, c, h, v] for a, b, c, v, h in res['sc']]
        res['ts'] = [[l, h, v] for l, v, h in res['ts']]
    _jeux_du_sommaire(res)
    return res


RETOUR = re.compile(r'^(?P<qui>.+?) (?P<y>-?\d+) yd (?P<t>punt return|kickoff return|kick return|interception return|fumble return|blocked punt return|blocked field goal return|missed field goal return)', re.I)
DEUX = re.compile(r'\((?P<qui>[^()]+?) (?:rush|pass from [^()]+?)\)')


def _trouver(cote, nom):
    """Joueur d'un côté de la feuille d'après un nom du sommaire (complet ou abrégé)."""
    cible = slug(nom)
    for j in cote.values():
        if slug(j['nom']) == cible:
            return j
    noms = [j['nom'] for j in cote.values()]
    n = resoudre(nom, noms)
    if n:
        return next(j for j in cote.values() if j['nom'] == n)
    for j in cote.values():                 # la feuille abrège, le sommaire donne le nom complet
        if resoudre(j['nom'], [nom]):
            return j
    return None


def _jeux_du_sommaire(res):
    """TD sur retour (pr_td, kr_td, d_td) et transformations de 2 points (pt2), absents des tableaux Sidearm."""
    for qtr, clock, jeu, *_ in res['sc']:
        m = re.match(r'^\s*([^-]+?)\s+-\s+(.*)$', jeu or '')
        if not m:
            continue
        cote = _cote(m.group(1).strip(), res)
        if cote is None:
            continue
        texte = m.group(2)
        r = RETOUR.match(texte)
        if r:
            t = r.group('t').lower()
            cle = 'pr_td' if t.startswith('punt') else 'kr_td' if t.startswith('kick') else 'd_td'
            j = _trouver(res['joueurs'][cote], r.group('qui'))
            if j:
                j['s'][cle] = j['s'].get(cle, 0) + 1
        for d in DEUX.finditer(texte):
            if 'failed' in d.group(0).lower():
                continue
            j = _trouver(res['joueurs'][cote], d.group('qui'))
            if j:
                j['s']['pt2'] = j['s'].get('pt2', 0) + 1


def _cote(qui, res):
    """« ALB » ou « Alberta » -> 0 (visiteur) ou 1 (local)."""
    for i, (a, n) in enumerate(zip(res['abr'], res['noms'])):
        if qui in (a, n) or sans_accents(qui).lower() == sans_accents(n).lower():
            return i
    return None


def _ligne(quoi, cellules):
    carte = COLONNES[quoi]
    s = {}
    for etiq, val in cellules:
        cle = carte.get(etiq) or carte.get(etiq.rstrip('.') + '.') or carte.get(etiq.rstrip('.'))
        if not cle:
            continue
        if etiq == 'FR-Yds' and '/' in val:
            val = val.split('/')[0]               # « 1/12 » : recouvrements / verges
        v = _nombre(val)
        if v is None:                     # « 1-30 », « 0.5/1 » : colonnes combinées, ignorées
            continue
        if etiq == 'INT' and quoi == 'Individual Defensive Statistics':
            s[cle] = v            # deux colonnes INT : la dernière (nombre) l'emporte
            continue
        if v:
            s[cle] = v
    if quoi == 'Individual Defensive Statistics' and (s.get('d_solo') or s.get('d_ast')):
        s['d_tot'] = plaques_totaux(s.get('d_solo', 0), s.get('d_ast', 0))
    return {k: v for k, v in s.items() if v}


def plaques_totaux(solo, ast):
    """Règle du RSEQ et d'U SPORTS : une plaque assistée vaut ½ (certains sites Sidearm comptent 1)."""
    t = solo + ast / 2
    return int(t) if t == int(t) else t


def _ajouter(cote, nom, rp, s):
    cle = rp or 'nom:' + nom
    j = cote.setdefault(cle, {'nom': nom, 'rp': rp, 's': {}})
    for k, v in s.items():
        if k.endswith('_lg'):
            j['s'][k] = max(j['s'].get(k, 0), v)
        else:
            j['s'][k] = j['s'].get(k, 0) + v


def lire_alignement(page, origine=''):
    """Page d'alignement Sidearm -> {rp_id: {'n', 'no', 'pos', 'ht', 'wt', 'yr', 'home', 'prev', 'bio', 'img'}}."""
    out = {}
    for m in re.finditer(r'<li[^>]*class="[^"]*sidearm-roster-player[^"]*"[^>]*>(.*?)</li>\s*(?=<li|</ul)', page, flags=re.S):
        b = m.group(1)
        lien = re.search(r'href="(/sports/football/roster/[^"]+/(\d+))"', b)
        if not lien:
            continue
        rp = lien.group(2)
        nom = re.search(r'<h3[^>]*>\s*<a[^>]*>(.*?)</a>', b, flags=re.S) or re.search(r'aria-label="([^"]+?) - ', b)

        def champ(c):
            x = re.search(r'class="[^"]*sidearm-roster-player-' + c + r'[^"]*"[^>]*>(.*?)</(?:span|div)>', b, flags=re.S)
            return _txt(x.group(1)) if x else ''
        ht = champ('height')
        h = re.match(r"(\d+)\s*'\s*(\d+)", ht)
        out[rp] = {'n': _txt(nom.group(1)) if nom else '', 'no': champ('jersey-number'),
                   'pos': (champ('position-long-short') or champ('position')).replace('/', ''),
                   'ht': f'{h.group(1)}-{h.group(2)}' if h else ht, 'wt': champ('weight').replace('lbs', '').strip(),
                   'yr': champ('academic-year'), 'home': champ('hometown'),
                   'prev': champ('highschool') or champ('previous-school'), 'bio': origine + lien.group(1)}
    # photos : bloc JSON-LD (image + rp_id)
    for img, rp in re.findall(r'"image":\{"@type":"ImageObject","url":"([^"]+)"[^}]*\},"name":"[^"]*",[^}]*?"url":"[^"]*rp_id=(\d+)"', page):
        if rp in out:
            out[rp]['img'] = img
    return out


def resoudre(nom_affiche, noms_complets):
    """Rapproche un nom de feuille (« C. Veilleux », « K. Rednour-Bruc » tronqué) d'un nom complet de l'alignement.
    Retourne le nom complet si un seul candidat correspond, sinon None."""
    cible = slug(nom_affiche)
    for n in noms_complets:
        if slug(n) == cible:
            return n
    m = re.match(r'^\s*([A-Za-zÀ-ÿ])[a-zà-ÿ]*\.?\s+(.+)$', nom_affiche)
    if not m:
        return None
    ini, nom = sans_accents(m.group(1)).lower(), slug(m.group(2))
    cands = [n for n in noms_complets
             if slug(n).startswith(ini) and any('-'.join(slug(n).split('-')[k:]).startswith(nom)
                                                for k in range(1, len(slug(n).split('-'))))]
    if len(cands) > 1:                      # « Alex. Benoit » : le début du prénom départage
        pre = slug(nom_affiche).split('-')[0]
        cands = [n for n in cands if slug(n).startswith(pre)] or cands
    return cands[0] if len(cands) == 1 else None


def resoudre_large(nom_affiche, noms_complets):
    """Dernier recours : même premier prénom et même dernier mot du nom (« Jonathan Claudy Saincyr »
    -> « Jonathan Saincyr »), un seul candidat."""
    t = slug(nom_affiche).split('-')
    if len(t) < 2:
        return None
    cands = [n for n in noms_complets if slug(n).split('-')[0] == t[0] and slug(n).split('-')[-1] == t[-1]]
    return cands[0] if len(cands) == 1 else None


def liens_feuilles(page, saison):
    """Calendrier Sidearm -> liens uniques vers les feuilles de match de la saison."""
    vus, out = set(), []
    for l in re.findall(r'href="(/sports/football/stats/' + re.escape(str(saison)) + r'[^"]*/boxscore/\d+)"', page):
        if l not in vus:
            vus.add(l)
            out.append(l)
    return out


