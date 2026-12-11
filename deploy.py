"""Construit le dossier du site prêt à héberger, avec des pages lisibles par Google.

site/
  index.html                accueil (FR) — en/index.html : accueil anglais
  en/player/<id>/, en/team/<id>/  pages anglaises (hreflang)
  (liens explorables vers toutes les équipes)
  joueur/<id>/index.html    une page par joueur (contenu pré-rendu + application)
  equipe/<id>/index.html    une page par équipe
  assets/app.css, app.js    styles et code partagés par toutes les pages
  data/core.json            données chargées par l'application
  data/box/<équipe>.json    feuilles de match, chargées au besoin
  sitemap.xml, robots.txt, _headers, 404.html, LISEZMOI.txt
"""
import hashlib, json, os, re, shutil, sys, gzip, html as H

OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/tdc/site'
SITE = os.environ.get('TDC_URL', 'https://touchdowncanada.com').rstrip('/')
HERE = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(HERE, 'data.json'), encoding='utf-8'))
# corrections.json : petites corrections appliquées par-dessus les données, sans toucher data.json
#   {"joueurs": {"<id>": {"n": "Nom", "pos": "QB", "no": "12", "img": "https://...", ...}}}
_cf = os.path.join(HERE, 'corrections.json')
if os.path.exists(_cf):
    _corr = json.load(open(_cf, encoding='utf-8')).get('joueurs', {})
    for _p in data['players']:
        if _p['id'] in _corr:
            _p.update(_corr[_p['id']])
    print('corrections appliquées :', len(_corr))
TEAMS, LEAGUES, PLAYERS, GAMES = data['teams'], data['leagues'], data['players'], data['games']
LANGS = [l for l in os.environ.get('TDC_LANGS', 'fr').split(',') if l in ('fr', 'en')]
BOTH = len(LANGS) == 2
SEASON = data['meta'].get('season', 2026)
BUILT = data['meta']['built'][:10]

if os.path.exists(OUT):
    shutil.rmtree(OUT)
for d in ('data/box', 'assets', 'joueur', 'equipe'):
    os.makedirs(os.path.join(OUT, d))

def wjson(obj, path):
    s = json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
    open(path, 'w', encoding='utf-8').write(s)
    return len(s.encode()), len(gzip.compress(s.encode()))

# ---------------------------------------------------------------- données
box = data.pop('box', {})
gby = {g['id']: g for g in GAMES}
data['boxIds'] = sorted(box)
core = wjson(data, os.path.join(OUT, 'data', 'core.json'))
per_team = {}
for gid, b in box.items():
    g = gby.get(gid)
    if g:
        for t in (g['v'], g['h']):
            per_team.setdefault(t, {})[gid] = b
for t, v in per_team.items():
    wjson(v, os.path.join(OUT, 'data', 'box', f'{t}.json'))

# ---------------------------------------------------------------- coquille commune
tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
brand = open(os.path.join(HERE, 'brand.html'), encoding='utf-8').read()
tpl = tpl.replace('__BRAND__', brand).replace('__DATA__', '')
css = re.search(r'<style>(.*?)</style>', tpl, re.S).group(1)
scripts = re.findall(r'<script>(.*?)</script>', tpl, re.S)
js = scripts[-1]
css += '\n.seo .card{margin-bottom:14px}.seo .page-hero{margin-bottom:14px}.seo h2{font-size:18px;margin:0 0 10px}.seo ul{margin:0;padding-left:18px;line-height:1.8}'
open(os.path.join(OUT, 'assets', 'app.css'), 'w', encoding='utf-8').write(css)
head_fonts = re.search(r'(<link rel="preconnect".*?rel="stylesheet">)', tpl, re.S).group(1)
body_top = re.search(r'<body>(.*?)<main id="app"></main>', tpl, re.S).group(1)
body_top = body_top.replace('href="#', 'href="/#')
# pages légères : l'en-tête (logo, menu, recherche) et la police sont ajoutés par app.js / app.css
font_url = re.search(r'href="(https://fonts.googleapis.com/css2[^"]+)"', head_fonts).group(1)
css = f'@import url("{font_url}");\n' + css
open(os.path.join(OUT, 'assets', 'app.css'), 'w', encoding='utf-8').write(css)
_dv = hashlib.md5(open(os.path.join(OUT, 'data', 'core.json'), 'rb').read()).hexdigest()[:10]
js = js.replace("fetch('/data/core.json')", "fetch('/data/core.json?v=" + _dv + "')").replace("fetch('/data/box/'+team+'.json')", "fetch('/data/box/'+team+'.json?v=" + _dv + "')")
js = 'if(!document.getElementById("nav"))document.body.insertAdjacentHTML("afterbegin",' + json.dumps(body_top, ensure_ascii=False) + ');\n' + js
open(os.path.join(OUT, 'assets', 'app.js'), 'w', encoding='utf-8').write(js)
shutil.copy(os.path.join(HERE, 'og-image.png'), os.path.join(OUT, 'assets', 'og-image.png'))
for _f in ('favicon.svg', 'favicon.ico', 'apple-touch-icon.png'):
    shutil.copy(os.path.join(HERE, _f), os.path.join(OUT, _f))
VER = str(abs(hash(css + js)) % 10**8)

e = lambda s: H.escape(str(s if s is not None else ''), quote=True)

# chemins par langue : le français garde les adresses déjà indexées, l'anglais vit sous /en/
P = {'fr': {'player': '/joueur/', 'team': '/equipe/', 'home': '/'},
     'en': {'player': '/en/player/', 'team': '/en/team/', 'home': '/en/'}}
NAV_EN = [('>Accueil<', '>Home<'), ('>Résultats<', '>Scores<'), ('>Classements<', '>Standings<'), ('>Statistiques<', '>Stats<'),
          ('>Équipes<', '>Teams<'), ('>Comparateur<', '>Compare<'), ('Rechercher un joueur ou une équipe…', 'Search for a player or team…'),
          ('aria-label="Rechercher"', 'aria-label="Search"'), ('title="English" lang="en">EN<', 'title="Français" lang="fr">FR<')]
body_en = body_top
for a_, b_ in NAV_EN:
    body_en = body_en.replace(a_, b_)

def page(lang, path, alt, title, desc, main, jsonld=None, image=None, ogtype='website'):
    """path : adresse de cette page; alt : {'fr': chemin, 'en': chemin} pour les liens hreflang."""
    url = SITE + path
    meta = [
        f'<title>{e(title)}</title>',
        '<meta name="google-site-verification" content="PSZIOYa9Fdad-26zc0XCtDJpV2uCxbiXB2bs3PjDOyQ" />',
        f'<meta name="description" content="{e(desc)}">',
        f'<link rel="canonical" href="{e(url)}">',
        f'<meta property="og:site_name" content="Touchdown Canada">',
        f'<meta property="og:locale" content="{"en_CA" if lang == "en" else "fr_CA"}">',
        f'<meta property="og:type" content="{ogtype}">',
        f'<meta property="og:title" content="{e(title)}">',
        f'<meta property="og:description" content="{e(desc)}">',
        f'<meta property="og:url" content="{e(url)}">',
        f'<meta name="twitter:card" content="{"summary" if image else "summary_large_image"}">',
    ]
    if BOTH:
        meta += [f'<link rel="alternate" hreflang="fr-CA" href="{e(SITE + alt["fr"])}">',
                 f'<link rel="alternate" hreflang="en-CA" href="{e(SITE + alt["en"])}">',
                 f'<link rel="alternate" hreflang="x-default" href="{e(SITE + alt["fr"])}">']
    meta.append(f'<meta property="og:image" content="{e(image or SITE + "/assets/og-image.png")}">')
    if not image:
        meta += ['<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">']
    if jsonld:
        meta.append('<script type="application/ld+json">' + json.dumps(jsonld, ensure_ascii=False).replace('</', '<\\/') + '</script>')
    doc = (f'<!DOCTYPE html>\n<html lang="{"en-CA" if lang == "en" else "fr-CA"}">\n<head>\n<meta charset="utf-8">\n'
           '<meta name="viewport" content="width=device-width, initial-scale=1">\n' + '\n'.join(meta) + '\n'
           + '<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<meta name="theme-color" content="#0f2340">\n' + f'<link rel="stylesheet" href="/assets/app.css?v={VER}">\n</head>\n<body>'
           + f'<main id="app"><div class="seo">{main}</div></main>\n<footer id="foot"></footer>\n'
           f'<script src="/assets/app.js?v={VER}" defer></script>\n</body>\n</html>\n')
    full = os.path.join(OUT, path.strip('/'), 'index.html') if path != '/' else os.path.join(OUT, 'index.html')
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w', encoding='utf-8').write(doc)
    return len(doc.encode())

# ---------------------------------------------------------------- libellés
TXT = {
 'fr': dict(
    POS={'QB': 'Quart-arrière', 'RB': 'Porteur de ballon', 'REC': 'Receveur', 'TE': 'Ailier rapproché', 'OL': 'Ligne offensive',
         'DL': 'Ligne défensive', 'LB': 'Secondeur', 'DB': 'Demi défensif', 'K': 'Botteur', 'P': 'Dégageur',
         'KP': 'Botteur / dégageur', 'LS': 'Centre-arrière', 'ATH': 'Athlète', 'DEF': 'Défensive'},
    PHN={'reg': 'Saison régulière', 'po': 'Séries', 'pre': 'Présaison'},
    CATS=[('Passe', [('pa_c', 'Complétées'), ('pa_a', 'Tentées'), ('pa_y', 'Verges'), ('pa_td', 'TD'), ('pa_int', 'INT')]),
          ('Course', [('ru_a', 'Courses'), ('ru_y', 'Verges'), ('ru_td', 'TD')]),
          ('Réception', [('re_n', 'Réceptions'), ('re_y', 'Verges'), ('re_td', 'TD')]),
          ('Défense', [('d_tot', 'Plaqués'), ('d_tfl', 'Pour perte'), ('d_sk', 'Sacs'), ('d_int', 'INT'), ('d_pd', 'Rabattues')]),
          ('Bottés', [('k_fgm', 'Placements'), ('k_fga', 'Tentés'), ('k_patm', 'Convertis'), ('p_n', 'Dégagements'), ('p_y', 'Verges')]),
          ('Retours', [('kr_n', 'Ret. botté'), ('kr_y', 'Verges'), ('pr_n', 'Ret. dégagement'), ('pr_y', 'Verges')])],
    KEY=[('pa_y', 'verges par la passe'), ('ru_y', 'verges au sol'), ('re_y', 'verges sur réception'), ('d_tot', 'plaqués'),
         ('d_sk', 'sacs'), ('d_int', 'interceptions'), ('pa_td', 'passes de touché'), ('ru_td', 'touchés au sol'),
         ('re_td', 'touchés sur réception'), ('k_fgm', 'placements réussis'), ('pts', 'points')],
    LEAD=[('pa_y', 'verges par la passe'), ('ru_y', 'verges au sol'), ('re_y', 'verges sur réception'), ('d_tot', 'plaqués')],
    MOIS=["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
    bio=['Position', 'Numéro', 'Taille', 'Poids', 'Année', 'Ville natale', 'Provenance'], colon=' :',
    pdesc=lambda p, pos, t, lg: f"{p['n']}" + (f", {pos.lower()}" if pos else '') + (f" #{p['no']}" if p.get('no') else '') + f" des {t['name']} ({lg}).",
    pseason=lambda keys: f" Saison {SEASON} : " + ', '.join(keys) + '.', pnone=f" Fiche et statistiques {SEASON}.",
    ptitle=lambda p, t: f"{p['n']} — {t['name']} · Statistiques {SEASON} | Touchdown Canada",
    phase='Phase', nostats=lambda n: f'Aucune statistique publiée pour {n} en {SEASON}.', profil='Profil',
    fullroster=lambda n: f'Alignement complet des {n}', job='Joueur de football', sport='Football canadien',
    tdesc=lambda t, lg, rec, n: f"{t['name']} ({lg}) : fiche {rec} en saison régulière {SEASON}, alignement de {n} joueurs, résultats et meneurs statistiques.",
    ttitle=lambda t: f"{t['name']} — Football {SEASON} : alignement, résultats, statistiques | Touchdown Canada",
    tsub=lambda rec, pf, pa: f'Saison régulière {SEASON} : {rec} · {pf} points pour, {pa} contre',
    leaders=f'Meneurs {SEASON}', games=f'Matchs {SEASON}', thead=['Date', 'Adversaire', 'Pointage', 'Phase'], roster='Alignement',
    rhead=['Joueur', 'Position'], allteams='Toutes les équipes sur Touchdown Canada',
    hh1='Le football canadien, <span>en un seul endroit</span>',
    hp=f'Universitaire (U SPORTS) et collégial québécois (RSEQ) : joueurs, équipes, résultats et statistiques de la saison {SEASON}.',
    htitle=f'Touchdown Canada — Football universitaire et collégial | Statistiques {SEASON}',
    hdesc=f'Toutes les statistiques du football universitaire canadien (U SPORTS : RSEQ, OUA, Canada West, AUS) et collégial québécois (RSEQ D1, D2, D3) : joueurs, équipes, résultats, classements {SEASON}.',
    hld='Statistiques du football universitaire canadien (U SPORTS) et collégial québécois (RSEQ).',
    other='English version', po={},
    lg={}),
 'en': dict(
    POS={'QB': 'Quarterback', 'RB': 'Running back', 'REC': 'Receiver', 'TE': 'Tight end', 'OL': 'Offensive line',
         'DL': 'Defensive line', 'LB': 'Linebacker', 'DB': 'Defensive back', 'K': 'Kicker', 'P': 'Punter',
         'KP': 'Kicker / punter', 'LS': 'Long snapper', 'ATH': 'Athlete', 'DEF': 'Defence'},
    PHN={'reg': 'Regular season', 'po': 'Playoffs', 'pre': 'Preseason'},
    CATS=[('Passing', [('pa_c', 'Completions'), ('pa_a', 'Attempts'), ('pa_y', 'Yards'), ('pa_td', 'TD'), ('pa_int', 'INT')]),
          ('Rushing', [('ru_a', 'Carries'), ('ru_y', 'Yards'), ('ru_td', 'TD')]),
          ('Receiving', [('re_n', 'Receptions'), ('re_y', 'Yards'), ('re_td', 'TD')]),
          ('Defence', [('d_tot', 'Tackles'), ('d_tfl', 'TFL'), ('d_sk', 'Sacks'), ('d_int', 'INT'), ('d_pd', 'PD')]),
          ('Kicking', [('k_fgm', 'FG made'), ('k_fga', 'FG att.'), ('k_patm', 'PAT'), ('p_n', 'Punts'), ('p_y', 'Yards')]),
          ('Returns', [('kr_n', 'Kick ret.'), ('kr_y', 'Yards'), ('pr_n', 'Punt ret.'), ('pr_y', 'Yards')])],
    KEY=[('pa_y', 'passing yards'), ('ru_y', 'rushing yards'), ('re_y', 'receiving yards'), ('d_tot', 'tackles'),
         ('d_sk', 'sacks'), ('d_int', 'interceptions'), ('pa_td', 'touchdown passes'), ('ru_td', 'rushing touchdowns'),
         ('re_td', 'receiving touchdowns'), ('k_fgm', 'field goals'), ('pts', 'points')],
    LEAD=[('pa_y', 'passing yards'), ('ru_y', 'rushing yards'), ('re_y', 'receiving yards'), ('d_tot', 'tackles')],
    MOIS=['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'],
    bio=['Position', 'Number', 'Height', 'Weight', 'Year', 'Hometown', 'Previous team'], colon=':',
    pdesc=lambda p, pos, t, lg: f"{p['n']}" + (f", {pos.lower()}" if pos else '') + (f" #{p['no']}" if p.get('no') else '') + f", {t['name']} ({lg}).",
    pseason=lambda keys: f" {SEASON} season: " + ', '.join(keys) + '.', pnone=f" Profile and {SEASON} stats.",
    ptitle=lambda p, t: f"{p['n']} — {t['name']} · {SEASON} stats | Touchdown Canada",
    phase='Phase', nostats=lambda n: f'No stats published for {n} in {SEASON}.', profil='Profile',
    fullroster=lambda n: f'Full {n} roster', job='Football player', sport='Canadian football',
    tdesc=lambda t, lg, rec, n: f"{t['name']} ({lg}): {rec} in the {SEASON} regular season, {n}-player roster, scores and stat leaders.",
    ttitle=lambda t: f"{t['name']} — {SEASON} football: roster, scores, stats | Touchdown Canada",
    tsub=lambda rec, pf, pa: f'{SEASON} regular season: {rec} · {pf} points for, {pa} against',
    leaders=f'{SEASON} leaders', games=f'{SEASON} games', thead=['Date', 'Opponent', 'Score', 'Phase'], roster='Roster',
    rhead=['Player', 'Position'], allteams='All teams on Touchdown Canada',
    hh1='Canadian football, <span>all in one place</span>',
    hp=f'University (U SPORTS) and Quebec college (RSEQ) football: players, teams, scores and stats for the {SEASON} season.',
    htitle=f'Touchdown Canada — Canadian university & college football | {SEASON} stats',
    hdesc=f'Every stat from Canadian university football (U SPORTS: RSEQ, OUA, Canada West, AUS) and Quebec college football (RSEQ D1, D2, D3): players, teams, scores, {SEASON} standings.',
    hld='Stats for Canadian university football (U SPORTS) and Quebec college football (RSEQ).',
    other='Version française',
    po={'Demi-finale': 'Semifinal', 'Finale': 'Final', 'Quart de finale': 'Quarterfinal', 'Demi-finale nationale': 'National semifinal',
        'Coupe Vanier': 'Vanier Cup', 'Présaison': 'Preseason', 'Séries': 'Playoffs', 'Hors conférence': 'Non-conference'},
    lg={'Collégial — Division 1': 'Quebec College — Division 1', 'Collégial — Division 2': 'Quebec College — Division 2',
        'Collégial — Division 3 · Sud-Ouest': 'Quebec College — Division 3 · South-West',
        'Collégial — Division 3 · Nord-Est': 'Quebec College — Division 3 · North-East',
        'Collégial — Division 3 · Séries provinciales': 'Quebec College — Division 3 · Provincial playoffs'}),
}
num_ = {'fr': lambda v: (f'{v:,.1f}' if isinstance(v, float) and not v.is_integer() else f'{int(v):,}').replace(',', ' '),
        'en': lambda v: (f'{v:,.1f}' if isinstance(v, float) and not v.is_integer() else f'{int(v):,}')}

def phases(p):
    ph = dict(p.get('ph') or {})
    if not ph and p.get('s'):
        ph = {'reg': p['s']}
    return {k: v for k, v in ph.items() if v}

roster = {}
for p in PLAYERS:
    roster.setdefault(p['t'], []).append(p)

def record(team):
    w = l = n = pf = pa = 0
    for g in GAMES:
        if g.get('ph') != 'reg' or g.get('vs') is None or team not in (g['v'], g['h']):
            continue
        me, op = (g['vs'], g['hs']) if g['v'] == team else (g['hs'], g['vs'])
        pf += me; pa += op
        w += me > op; l += me < op; n += me == op
    return w, l, n, pf, pa

urls = []
size = 0
for LANG in LANGS:
    X = TXT[LANG]; PP = P[LANG]; num = num_[LANG]; POS = X['POS']; PHN = X['PHN']
    lg_label = lambda lg: X['lg'].get((LEAGUES.get(lg) or {}).get('label', 'U SPORTS'), (LEAGUES.get(lg) or {}).get('label', 'U SPORTS'))
    ddate = (lambda d: f'{X["MOIS"][int(d[5:7])-1]} {int(d[8:10])}, {d[:4]}') if LANG == 'en' else (lambda d: f'{int(d[8:10])} {X["MOIS"][int(d[5:7])-1]} {d[:4]}')
    tlink = lambda t: f'<a class="tlink" href="{PP["team"]}{t}/" style="--tc:{(TEAMS[t].get("c") or ["#0f2340"])[0]}">{e(TEAMS[t]["short"])}</a>'
    alt = lambda kind, i: {'fr': f"{P['fr'][kind]}{i}/", 'en': f"{P['en'][kind]}{i}/"}
    other_link = lambda kind, i: '' if not BOTH else f' · <a href="{P["en" if LANG == "fr" else "fr"][kind]}{i}/" hreflang="{"en" if LANG == "fr" else "fr"}">{X["other"]}</a>'
    urls.append((PP['home'], 1.0))

    # ------------------------------------------------------------ pages joueurs
    for p in PLAYERS:
        t = TEAMS[p['t']]
        ph = phases(p)
        pos = POS.get(p.get('pos', ''), '')
        reg = ph.get('reg') or {}
        keys = [f'{num(reg[k])} {lbl}' for k, lbl in X['KEY'] if reg.get(k)][:3]
        desc = X['pdesc'](p, pos, t, lg_label(t['lg'])) + (X['pseason'](keys) if keys else X['pnone'])
        title = X['ptitle'](p, t)
        wt = (p.get('wt', '') + ' lb') if p.get('wt') and 'lb' not in str(p.get('wt')) else p.get('wt')
        bio = list(zip(X['bio'], [pos, f"#{p['no']}" if p.get('no') else '', p.get('ht'), wt, p.get('yr'), p.get('home'), p.get('prev')]))
        biohtml = ' · '.join(f'<b>{e(k)}{X["colon"]}</b> {e(v)}' for k, v in bio if v)
        tables = ''
        for cat, cols in X['CATS']:
            rows = [(PHN[k], v) for k, v in ph.items() if k in PHN and any(v.get(c) for c, _ in cols)]
            if not rows:
                continue
            tables += (f'<div class="card"><h2>{e(cat)}</h2><div class="tablewrap"><table><thead><tr><th>{X["phase"]}</th>'
                       + ''.join(f'<th class="num">{e(l)}</th>' for _, l in cols) + '</tr></thead><tbody>'
                       + ''.join('<tr><td>' + e(n) + '</td>' + ''.join(f'<td class="num">{num(v.get(c, 0))}</td>' for c, _ in cols) + '</tr>' for n, v in rows)
                       + '</tbody></table></div></div>')
        if not tables:
            tables = f'<div class="card empty">{e(X["nostats"](p["n"]))}</div>'
        main = (f'<div class="page-hero"><div><div class="eyebrow">{e(lg_label(t["lg"]))}</div>'
                f'<h1>{e(p["n"])}{(" #" + e(p["no"])) if p.get("no") else ""}</h1>'
                f'<div class="sub"><a href="{PP["team"]}{p["t"]}/" style="color:#fff">{e(t["name"])}</a>{(" · " + e(pos)) if pos else ""}</div></div></div>'
                + (f'<div class="card"><h2>{X["profil"]}</h2><p>{biohtml}</p></div>' if biohtml else '')
                + tables
                + f'<p class="muted small"><a href="{PP["team"]}{p["t"]}/">{e(X["fullroster"](t["name"]))}</a> · <a href="{PP["home"]}">Touchdown Canada</a>{other_link("player" if LANG == "en" else "player", p["id"])}</p>')
        ld = {'@context': 'https://schema.org', '@type': 'Person', 'name': p['n'], 'url': f"{SITE}{PP['player']}{p['id']}/",
              'jobTitle': f"{X['job']} — {pos}" if pos else X['job'],
              'memberOf': {'@type': 'SportsTeam', 'name': t['name'], 'sport': X['sport'], 'url': f"{SITE}{PP['team']}{p['t']}/"}}
        if p.get('img'):
            ld['image'] = p['img']
        if p.get('home'):
            ld['homeLocation'] = {'@type': 'Place', 'name': p['home']}
        size += page(LANG, f"{PP['player']}{p['id']}/", alt('player', p['id']), title, desc, main, ld, p.get('img'), 'profile')
        urls.append((f"{PP['player']}{p['id']}/", 0.6 if ph else 0.3))

    # ------------------------------------------------------------ pages équipes
    for tid, t in TEAMS.items():
        w, l, n, pf, pa = record(tid)
        rec = f'{w}-{l}' + (f'-{n}' if n else '')
        R = sorted(roster.get(tid, []), key=lambda p: (int(p['no']) if str(p.get('no', '')).isdigit() else 999, p['n']))
        sch = sorted([g for g in GAMES if tid in (g['v'], g['h'])], key=lambda g: g['d'])
        leaders = []
        for k, lbl in X['LEAD']:
            best = max(R, key=lambda p: (phases(p).get('reg') or {}).get(k, 0), default=None)
            v = (phases(best).get('reg') or {}).get(k, 0) if best else 0
            if v:
                leaders.append((best, v, lbl))
        desc = X['tdesc'](t, lg_label(t['lg']), rec, len(R))
        title = X['ttitle'](t)
        games_html = ''.join(
            f'<tr><td>{ddate(g["d"])}</td><td>{"vs" if g["h"] == tid else "@"} {tlink(g["v"] if g["h"] == tid else g["h"])}</td>'
            f'<td class="num">{(str(g["vs"]) + "-" + str(g["hs"])) if g.get("vs") is not None else "—"}</td><td>{e(X["po"].get(g.get("po"), g.get("po")) or PHN.get(g.get("ph"), ""))}</td></tr>'
            for g in sch)
        ros_html = ''.join(
            f'<tr><td class="num">{e(p.get("no", ""))}</td><td><a class="plink" href="{PP["player"]}{p["id"]}/">{e(p["n"])}</a></td>'
            f'<td>{e(POS.get(p.get("pos", ""), ""))}</td></tr>' for p in R)
        lead_html = ''.join(f'<li><a class="plink" href="{PP["player"]}{p["id"]}/">{e(p["n"])}</a>{X["colon"]} {num(v)} {e(lbl)}</li>' for p, v, lbl in leaders)
        th = X['thead']
        main = (f'<div class="page-hero"><div><div class="eyebrow">{e(lg_label(t["lg"]))}</div><h1>{e(t["name"])}</h1>'
                f'<div class="sub">{X["tsub"](rec, pf, pa)}</div></div></div>'
                + (f'<div class="card"><h2>{X["leaders"]}</h2><ul>{lead_html}</ul></div>' if lead_html else '')
                + f'<div class="card"><h2>{X["games"]}</h2><div class="tablewrap"><table><thead><tr><th>{th[0]}</th><th>{th[1]}</th><th class="num">{th[2]}</th><th>{th[3]}</th></tr></thead><tbody>{games_html}</tbody></table></div></div>'
                + f'<div class="card"><h2>{X["roster"]}</h2><div class="tablewrap"><table><thead><tr><th class="num">#</th><th>{X["rhead"][0]}</th><th>{X["rhead"][1]}</th></tr></thead><tbody>{ros_html}</tbody></table></div></div>'
                + f'<p class="muted small"><a href="{PP["home"]}">{X["allteams"]}</a>{other_link("team", tid)}</p>')
        ld = {'@context': 'https://schema.org', '@type': 'SportsTeam', 'name': t['name'], 'sport': X['sport'],
              'url': f"{SITE}{PP['team']}{tid}/", 'memberOf': {'@type': 'SportsOrganization', 'name': lg_label(t['lg'])}}
        size += page(LANG, f"{PP['team']}{tid}/", alt('team', tid), title, desc, main, ld)
        urls.append((f"{PP['team']}{tid}/", 0.8))

    # ------------------------------------------------------------ accueil
    groups = {}
    for tid, t in sorted(TEAMS.items(), key=lambda x: x[1]['short']):
        groups.setdefault(t['lg'], []).append(tid)
    home_main = (f'<div class="welcome"><h1>{X["hh1"]}</h1><p>{X["hp"]}</p></div>'
                 + ''.join(f'<div class="card"><h2>{e(lg_label(lg))}</h2><ul>' + ''.join(
                     f'<li><a class="tlink" href="{PP["team"]}{tid}/">{e(TEAMS[tid]["name"])}</a></li>' for tid in L) + '</ul></div>'
                     for lg, L in groups.items())
                 + (f'<p class="muted small"><a href="{P["en" if LANG == "fr" else "fr"]["home"]}" hreflang="{"en" if LANG == "fr" else "fr"}">{X["other"]}</a></p>' if BOTH else ''))
    home_ld = {'@context': 'https://schema.org', '@type': 'WebSite', 'name': 'Touchdown Canada', 'url': SITE + PP['home'],
               'inLanguage': 'en-CA' if LANG == 'en' else 'fr-CA', 'description': X['hld']}
    page(LANG, PP['home'], {'fr': '/', 'en': '/en/'}, X['htitle'], X['hdesc'], home_main, home_ld)

# ---------------------------------------------------------------- page À propos
about_main = ('<div class="card"><h1>À propos de Touchdown Canada</h1><p>Touchdown Canada réunit le football universitaire canadien (U SPORTS : RSEQ, OUA, Canada West, AUS) '
              'et le football collégial québécois (RSEQ D1, D2, D3). Site gratuit et indépendant.</p><h2>Sources</h2><p>Feuilles de match et statistiques officielles du RSEQ, '
              'statistiques des sites athlétiques universitaires (U SPORTS), alignements et photos des sites des équipes.</p><h2>Corrections et retrait de photos</h2>'
              '<p>Écrivez à <a href="mailto:info@touchdowncanada.com">info@touchdowncanada.com</a>.</p></div>')
page('fr', '/a-propos/', {'fr': '/a-propos/', 'en': '/a-propos/'}, 'À propos, sources et corrections | Touchdown Canada',
     'Touchdown Canada : sources des données, corrections et retrait de photos. Football universitaire canadien et collégial québécois.', about_main)
urls.append(('/a-propos/', 0.4))

# ---------------------------------------------------------------- sitemap, robots, divers
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
sm += [f'<url><loc>{SITE}{u}</loc><lastmod>{BUILT}</lastmod><priority>{pr}</priority></url>' for u, pr in urls]
sm.append('</urlset>')
open(os.path.join(OUT, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(sm) + '\n')
None if BOTH else open(os.path.join(OUT, '_redirects'), 'w').write('/en  /?lang=en  302\n/en/*  /?lang=en  302\n')
open(os.path.join(OUT, 'robots.txt'), 'w').write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n")
open(os.path.join(OUT, '_headers'), 'w').write(
    "/*\n  X-Content-Type-Options: nosniff\n"
    "/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n"
    "/data/*\n  Cache-Control: public, max-age=3600\n")
open(os.path.join(OUT, '404.html'), 'w', encoding='utf-8').write(
    '<!DOCTYPE html><html lang="fr-CA"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    '<title>Page introuvable / Page not found | Touchdown Canada</title><meta name="robots" content="noindex">'
    '<body style="font-family:system-ui;padding:40px;text-align:center"><h1>Page introuvable</h1><p lang="en">Page not found</p>'
    '<p><a href="/">Retour à Touchdown Canada</a> · <a href="/en/" lang="en">Back to Touchdown Canada</a></p></body></html>')
shutil.copy(os.path.join(HERE, 'LISEZMOI_site.txt'), os.path.join(OUT, 'LISEZMOI.txt')) if os.path.exists(os.path.join(HERE, 'LISEZMOI_site.txt')) else None

kb = lambda n: f'{n/1024:.0f} Ko'
print('core.json', kb(core[0]), '(compressé', kb(core[1]) + ')')
print('pages', len(urls), 'total', kb(size), '| app.js', kb(len(js.encode())), '| app.css', kb(len(css.encode())))
