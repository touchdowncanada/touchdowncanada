"""Lecteur de feuilles de match au format StatCrew XML (<fbgame>), utilisé par la compilation RSEQ universitaire
et par PrestoSports. Produit le même format que les autres sources du site."""
import re
import xml.etree.ElementTree as ET
from .commun import nom_propre


def _n(el, k):
    try:
        v = float((el.get(k) or '0').strip() or 0)
    except ValueError:
        return 0
    return int(v) if v == int(v) else v


def _demi(solo, ast):
    t = solo + ast / 2
    return int(t) if t == int(t) else t


def ligne_joueur(p):
    """<player> -> {clé: valeur} (zéros retirés). Plaqués, plaqués pour perte et sacs : solo + ½ assisté."""
    s = {}
    for el in p:
        t = el.tag
        if t == 'pass':
            s.update(pa_c=_n(el, 'comp'), pa_a=_n(el, 'att'), pa_y=_n(el, 'yds'), pa_td=_n(el, 'td'),
                     pa_int=_n(el, 'int'), pa_lg=_n(el, 'long'))
        elif t == 'rush':
            s.update(ru_a=_n(el, 'att'), ru_y=_n(el, 'yds'), ru_td=_n(el, 'td'), ru_lg=_n(el, 'long'))
        elif t == 'rcv':
            s.update(re_n=_n(el, 'no'), re_y=_n(el, 'yds'), re_td=_n(el, 'td'), re_lg=_n(el, 'long'))
        elif t == 'defense':
            so, a = _n(el, 'tackua'), _n(el, 'tacka')
            s.update(d_solo=so, d_ast=a, d_tot=_demi(so, a) if (so or a) else 0,
                     d_tfl=_demi(_n(el, 'tflua'), _n(el, 'tfla')), d_sk=_demi(_n(el, 'sackua'), _n(el, 'sacka')),
                     d_int=_n(el, 'int'), d_pd=_n(el, 'brup'), d_ff=_n(el, 'ff'), d_fr=_n(el, 'fr'))
        elif t == 'punt':
            s.update(p_n=_n(el, 'no'), p_y=_n(el, 'yds'), p_lg=_n(el, 'long'))
        elif t == 'ko':
            s.update(ko_n=_n(el, 'no'), ko_y=_n(el, 'yds'))
        elif t == 'pr':
            s.update(pr_n=_n(el, 'no'), pr_y=_n(el, 'yds'), pr_td=_n(el, 'td'))
        elif t == 'kr':
            s.update(kr_n=_n(el, 'no'), kr_y=_n(el, 'yds'), kr_td=_n(el, 'td'))
        elif t == 'ir':                      # retour d'interception : TD défensif
            s['d_td'] = s.get('d_td', 0) + _n(el, 'td')
        elif t == 'fr':
            s['d_td'] = s.get('d_td', 0) + _n(el, 'td')
        elif t == 'fg':
            s.update(k_fga=_n(el, 'att'), k_fgm=_n(el, 'made'), k_lg=_n(el, 'long'))
        elif t == 'pat':
            s.update(k_pata=_n(el, 'kickatt'), k_patm=_n(el, 'kickmade'),
                     pt2=_n(el, 'rushmade') + _n(el, 'rcvmade'))   # transformations de 2 points (au marqueur)
    if not s.get('k_fgm'):
        s.pop('k_lg', None)
    return {k: v for k, v in s.items() if v}


def lire(xml_texte):
    """XML StatCrew -> {'d', 'site', 'equipes': [(vh, id, nom, abb)], 'q': [[…], […]], 'joueurs': [[{…}], [{…}]]}
    où chaque joueur = {'nom', 'no', 'pid_src', 's'} ; ordre : visiteur puis local."""
    r = ET.fromstring(xml_texte)
    v = r.find('venue')
    d = (v.get('date') if v is not None else '') or ''
    m = re.match(r'^(\d{1,2})/(\d{1,2})/(\d{4})$', d.strip())
    if m:                                      # « 9/26/2026 » -> « 2026-09-26 »
        d = f'{m.group(3)}-{int(m.group(1)):02d}-{int(m.group(2)):02d}'
    res = {'d': d, 'site': (v.get('location') if v is not None else '') or '',
           'equipes': [], 'q': [], 'joueurs': []}
    equipes = sorted(r.findall('team'), key=lambda t: 0 if t.get('vh') == 'V' else 1)
    # simples (rouges) : entrées « 1PT » du sommaire des points, au nom du botteur
    simples = {}
    for sc in (r.find('scores') if r.find('scores') is not None else []):
        if (sc.get('type') or '').upper() == '1PT' and sc.get('scorer'):
            k = (sc.get('vh'), sc.get('scorer').strip().lower())
            simples[k] = simples.get(k, 0) + 1
    for t in equipes:
        res['equipes'].append((t.get('vh'), t.get('id'), t.get('name'), t.get('abb')))
        ls = t.find('linescore')
        q = [int(_n(l, 'score')) for l in ls.findall('lineprd')] if ls is not None else []
        res['q'].append(q + [int(_n(ls, 'score'))] if ls is not None else [])
        js = []
        for p in t.findall('player'):
            if (p.get('uni') or '').upper() == 'TM' or (p.get('name') or '').lower() == 'team':
                continue
            s = ligne_joueur(p)
            for nm in {(p.get('name') or '').strip().lower(), (p.get('shortname') or '').strip().lower()}:
                if (t.get('vh'), nm) in simples:
                    s['k_s'] = simples.pop((t.get('vh'), nm))
            if not s:
                continue
            nom = p.get('name') or ''
            if ',' in nom and not p.get('shortname'):
                l, f = nom.split(',', 1)
                nom = nom_propre(f, l)
            js.append({'nom': nom.strip(), 'no': p.get('uni'), 'pid_src': p.get('playerId'), 's': s})
        res['joueurs'].append(js)
    return res
