"""Images d'aperçu (og:image) pour les pages d'équipes et de joueurs.

Appelé par deploy.py. Si Pillow n'est pas installé, rien n'est généré et les pages
gardent l'image générale : le site se construit quand même.
Images : <site>/og/<lang>/<equipe|joueur>/<id>.jpg (1200 x 630).
"""
import os

W, H = 1200, 630
NAVY0, NAVY1 = (11, 27, 51), (22, 54, 95)
RED = (215, 38, 61)


def build(OUT, HERE, data, langs, phases, record, num_, lg_label_fn):
    try:
        from PIL import Image, ImageDraw, ImageFont
    except Exception as ex:  # pas de Pillow : on saute
        print('og : Pillow absent, aperçus non générés', ex)
        return {}
    A = os.path.join(HERE, 'og')
    F = lambda n, s: ImageFont.truetype(os.path.join(A, f'Inter-{n}.otf'), s)
    fonts = {k: F(*k) for k in [('Black', 21), ('Bold', 11), ('Bold', 17), ('SemiBold', 24), ('Bold', 18), ('Bold', 16), ('Black', 44)]}
    big = {s: F('Black', s) for s in range(36, 61, 2)}
    crest = Image.open(os.path.join(A, 'og-crest.png')).convert('RGBA').resize((46, 46), Image.LANCZOS)
    TEAMS, LEAGUES, PLAYERS = data['teams'], data['leagues'], data['players']
    ST = data.get('standings') or {}

    # ---------- fond commun (par couleur d'accent), dessiné une fois
    base_cache = {}

    def base(accent, nstats):
        key = (accent, nstats)
        if key in base_cache:
            return base_cache[key].copy()
        S = 2
        im = Image.new('RGB', (W * S, H * S))
        xs = [int(255 * (0.55 * x / (W * S - 1))) for x in range(W * S)]
        row = Image.new('L', (W * S, 1)); row.putdata(xs); px = row.resize((W * S, H * S))
        col = Image.new('L', (1, H * S)); col.putdata([int(255 * 0.45 * y / (H * S - 1)) for y in range(H * S)]); py = col.resize((W * S, H * S))
        from PIL import ImageChops
        im = Image.composite(Image.new('RGB', im.size, NAVY1), Image.new('RGB', im.size, NAVY0), ImageChops.add(px, py))
        d = ImageDraw.Draw(im, 'RGBA')
        for x in range(118 * S, W * S, 120 * S):
            d.rectangle((x, 0, x + 2 * S, H * S), fill=(255, 255, 255, 9))
        d.rectangle((0, (H - 12) * S, W * S, H * S), fill=RED)
        d.rectangle((0, 0, 10 * S, (H - 12) * S), fill=accent)
        d.rounded_rectangle((56 * S, 140 * S, 306 * S, 390 * S), radius=28 * S, fill=(255, 255, 255))
        if nstats:
            bw = (794 - 14 * (nstats - 1)) / nstats
            for i in range(nstats):
                x0 = 350 + i * (bw + 14)
                d.rounded_rectangle((int(x0 * S), 470 * S, int((x0 + bw) * S), 568 * S), radius=18 * S,
                                    fill=(255, 255, 255, 18), outline=(255, 255, 255, 36), width=2)
        im = im.resize((W, H), Image.LANCZOS)
        base_cache[key] = im
        return im.copy()

    def spaced(d, xy, text, font, fill, sp):
        x, y = xy
        for ch in text:
            d.text((x, y), ch, font=font, fill=fill)
            x += d.textlength(ch, font=font) + sp

    def fit(d, text, maxw):
        for s in range(60, 35, -2):
            if d.textlength(text, font=big[s]) <= maxw:
                return big[s], [text]
        words = text.split(); best = None
        for i in range(1, len(words)):
            a, b = ' '.join(words[:i]), ' '.join(words[i:])
            for s in range(54, 35, -2):
                if max(d.textlength(a, font=big[s]), d.textlength(b, font=big[s])) <= maxw:
                    if not best or s > best[0]:
                        best = (s, [a, b])
                    break
        return (big[best[0]], best[1]) if best else (big[36], [text])

    def trunc(d, text, font, maxw):
        if d.textlength(text, font=font) <= maxw:
            return text
        while text and d.textlength(text + '…', font=font) > maxw:
            text = text[:-1]
        return text + '…'

    logo_cache = {}

    def logo(t):
        if t not in logo_cache:
            p = os.path.join(HERE, 'logos', f'{t}.png')
            if os.path.exists(p):
                im = Image.open(p).convert('RGBA'); im = im.resize((184, 184), Image.LANCZOS)
            else:  # pastille de repli
                T = TEAMS[t]; c = (T.get('c') or ['#0f2340'])[0]
                im = Image.new('RGBA', (184 * 2, 184 * 2), (0, 0, 0, 0)); dd = ImageDraw.Draw(im)
                dd.ellipse((0, 0, 367, 367), fill=c)
                f = F('Black', 110 if len(T.get('ab', '')) <= 3 else 86); ab = T.get('ab', '')
                dd.text((184, 184), ab, font=f, fill='#ffffff', anchor='mm'); im = im.resize((184, 184), Image.LANCZOS)
            logo_cache[t] = im
        return logo_cache[t]

    def card(team, eyebrow, name, sub, chip, stats, lang):
        T = TEAMS[team]; acc = (T.get('c') or ['#0f2340'])[0]
        im = base(acc, len(stats)); d = ImageDraw.Draw(im)
        im.paste(crest, (56, 40), crest)
        d.text((112, 42), 'TOUCHDOWN CANADA', font=fonts[('Black', 21)], fill='#ffffff')
        spaced(d, (113, 70), 'FOOTBALL UNIVERSITAIRE & COLLÉGIAL' if lang == 'fr' else 'UNIVERSITY & COLLEGE FOOTBALL', fonts[('Bold', 11)], (169, 187, 210), 2.6)
        lg = logo(team); im.paste(lg, (181 - 92, 265 - 92), lg)
        spaced(d, (350, 128), trunc(d, eyebrow.upper(), fonts[('Bold', 17)], 700), fonts[('Bold', 17)], (255, 107, 124), 2.4)
        f, lines = fit(d, name, 794)
        y = 156
        for ln in lines:
            d.text((350, y), ln, font=f, fill='#ffffff'); y += int(f.size * 1.05)
        y += 6
        d.text((350, y), trunc(d, sub, fonts[('SemiBold', 24)], 794), font=fonts[('SemiBold', 24)], fill=(201, 214, 230)); y += 44
        if chip and y < 430:
            cf = fonts[('Bold', 18)]; w = int(d.textlength(chip, font=cf)) + 34
            pill = Image.new('RGBA', (w * 2, 76), (0, 0, 0, 0)); ImageDraw.Draw(pill).rounded_rectangle((0, 0, w * 2 - 1, 75), radius=38, fill=RED)
            pill = pill.resize((w, 38), Image.LANCZOS); im.paste(pill, (350, y), pill)
            d.text((350 + 17, y + 19), chip, font=cf, fill='#ffffff', anchor='lm')
        if stats:
            bw = (794 - 14 * (len(stats) - 1)) / len(stats)
            for i, (v, l) in enumerate(stats):
                x0 = int(350 + i * (bw + 14)) + 18
                d.text((x0, 484), v, font=fonts[('Black', 44)], fill='#ffffff')
                d.text((x0, 536), trunc(d, l, fonts[('Bold', 16)], bw - 30), font=fonts[('Bold', 16)], fill=(169, 187, 210))
        d.text((56, 572), 'touchdowncanada.com', font=fonts[('Bold', 18)], fill='#ffffff')
        return im

    # ---------- textes
    TX = {
        'fr': dict(season='Saison', reg='Saison régulière', pf='Points pour', pa='Points contre', rank=lambda n: '1er' if n == 1 else f'{n}e',
                   standing=lambda r, lg: f"{r} au classement {lg}", lvl={'U': 'en U SPORTS', 'C': 'au collégial'},
                   S={'pa_y': 'Verges par la passe', 'pa_td': 'Passes de touché', 'pct': 'Passes complétées', 'ru_y': 'Verges au sol', 'ru_td': 'Touchés au sol',
                      'ypc': 'Verges par course', 're_n': 'Réceptions', 're_y': 'Verges sur réception', 're_td': 'Touchés sur réception', 'd_tot': 'Plaqués',
                      'd_sk': 'Sacs', 'd_int': 'Interceptions', 'd_tfl': 'Plaqués pour perte', 'k_fgm': 'Placements réussis', 'pts': 'Points', 'p_y': 'Verges de dégagement', 'td': 'Touchés'},
                   lead={'pa_y': 'verges par la passe', 'ru_y': 'verges au sol', 're_y': 'verges sur réception', 'd_tot': 'plaqués', 'd_sk': 'sacs', 'd_int': 'interceptions', 'td': 'touchés'}),
        'en': dict(season='Season', reg='Regular season', pf='Points for', pa='Points against',
                   rank=lambda n: f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}",
                   standing=lambda r, lg: f"{r} in {lg} standings", lvl={'U': 'in U SPORTS', 'C': 'in Quebec college'},
                   S={'pa_y': 'Passing yards', 'pa_td': 'TD passes', 'pct': 'Completion %', 'ru_y': 'Rushing yards', 'ru_td': 'Rushing TD',
                      'ypc': 'Yards per carry', 're_n': 'Receptions', 're_y': 'Receiving yards', 're_td': 'Receiving TD', 'd_tot': 'Tackles',
                      'd_sk': 'Sacks', 'd_int': 'Interceptions', 'd_tfl': 'Tackles for loss', 'k_fgm': 'Field goals', 'pts': 'Points', 'p_y': 'Punt yards', 'td': 'Touchdowns'},
                   lead={'pa_y': 'passing yards', 'ru_y': 'rushing yards', 're_y': 'receiving yards', 'd_tot': 'tackles', 'd_sk': 'sacks', 'd_int': 'interceptions', 'td': 'touchdowns'}),
    }
    POSN = {'fr': {'QB': 'Quart-arrière', 'RB': 'Porteur', 'REC': 'Receveur', 'TE': 'Ailier rapproché', 'OL': 'Ligne offensive', 'DL': 'Ligne défensive',
                   'LB': 'Secondeur', 'DB': 'Demi défensif', 'K': 'Botteur', 'P': 'Dégageur', 'KP': 'Botteur', 'LS': 'Centre-arrière', 'ATH': 'Athlète', 'DEF': 'Défensive'},
            'en': {'QB': 'Quarterback', 'RB': 'Running back', 'REC': 'Receiver', 'TE': 'Tight end', 'OL': 'Offensive line', 'DL': 'Defensive line',
                   'LB': 'Linebacker', 'DB': 'Defensive back', 'K': 'Kicker', 'P': 'Punter', 'KP': 'Kicker', 'LS': 'Long snapper', 'ATH': 'Athlete', 'DEF': 'Defence'}}
    PREF = {'QB': ['pa_y', 'pa_td', 'pct'], 'RB': ['ru_y', 'ru_td', 'ypc'], 'REC': ['re_n', 're_y', 're_td'], 'TE': ['re_n', 're_y', 're_td'],
            'DL': ['d_tot', 'd_sk', 'd_tfl'], 'LB': ['d_tot', 'd_sk', 'd_int'], 'DB': ['d_tot', 'd_int', 'd_sk'], 'DEF': ['d_tot', 'd_sk', 'd_int'],
            'K': ['k_fgm', 'pts', 'p_y'], 'P': ['p_y', 'k_fgm', 'pts'], 'KP': ['k_fgm', 'pts', 'p_y']}
    GEN = ['pa_y', 'ru_y', 're_y', 'd_tot', 'd_sk', 'd_int', 'k_fgm', 'pts', 'pa_td', 'ru_td', 're_td', 're_n']

    def td(s):
        return sum(s.get(k, 0) or 0 for k in ('ru_td', 're_td', 'kr_td', 'pr_td', 'd_td'))

    def val(s, k):
        if k == 'pct':
            return round(100 * s['pa_c'] / s['pa_a']) if s.get('pa_a', 0) >= 20 and s.get('pa_c') else 0
        if k == 'ypc':
            return round(s['ru_y'] / s['ru_a'], 1) if s.get('ru_a', 0) >= 20 and s.get('ru_y') else 0
        if k == 'td':
            return td(s)
        return s.get(k, 0) or 0

    def sig(s):  # joueurs avec un vrai rôle : seuils minimaux
        return (s.get('pa_y', 0) >= 150 or s.get('ru_y', 0) >= 100 or s.get('re_y', 0) >= 100 or s.get('d_tot', 0) >= 10
                or s.get('d_sk', 0) >= 1 or s.get('d_int', 0) >= 1 or s.get('k_fgm', 0) >= 1 or s.get('p_n', 0) >= 5)

    level = lambda t: (LEAGUES.get(TEAMS[t]['lg']) or {}).get('level', 'U')
    # rangs (top 10 par niveau) pour la pastille
    RK = {}
    for lv in ('U', 'C'):
        pool = [p for p in PLAYERS if p['t'] in TEAMS and level(p['t']) == lv]
        for k in ('pa_y', 'ru_y', 're_y', 'td', 'd_tot', 'd_sk', 'd_int'):
            top = sorted([p for p in pool if val(phases(p).get('reg') or {}, k)], key=lambda p: -val(phases(p).get('reg') or {}, k))[:10]
            for i, p in enumerate(top):
                if p['id'] not in RK or i < RK[p['id']][0]:
                    RK[p['id']] = (i, k)

    out = {}
    n = 0
    for lang in langs:
        X = TX[lang]; num = num_[lang]
        kind_t, kind_p = ('equipe', 'joueur') if lang == 'fr' else ('team', 'player')
        os.makedirs(os.path.join(OUT, 'og', lang, kind_t), exist_ok=True)
        os.makedirs(os.path.join(OUT, 'og', lang, kind_p), exist_ok=True)
        # équipes
        for tid, T in TEAMS.items():
            w, l, nn, pf, pa = record(tid)
            chip = ''
            for lg, s in ST.items():
                for r in s.get('rows') or []:
                    if r.get('t') == tid and r.get('pos'):
                        sh = (LEAGUES.get(lg) or {}).get('short', lg)
                        if lang == 'en':
                            sh = sh.replace('Nord-Est', 'North-East').replace('Sud-Ouest', 'South-West')
                        chip = X['standing'](X['rank'](r['pos']), sh)
            stats = [(f'{w}-{l}' + (f'-{nn}' if nn else ''), X['reg']), (num(pf), X['pf']), (num(pa), X['pa'])] if (w + l + nn) else []
            im = card(tid, f"{lg_label_fn(lang, T['lg'])} · {X['season']} {data['meta'].get('season', 2026)}", T['name'], ('Fiche, alignement et statistiques' if lang == 'fr' else 'Record, roster and stats'), chip, stats, lang)
            rel = f'/og/{lang}/{kind_t}/{tid}.jpg'; im.save(OUT + rel, quality=76, optimize=True, progressive=True)
            out[('team', lang, tid)] = rel; n += 1
        # joueurs avec stats
        for p in PLAYERS:
            if p['t'] not in TEAMS:
                continue
            s = phases(p).get('reg') or {}
            keys = [k for k in PREF.get(p.get('pos', ''), []) if val(s, k)]
            for k in GEN:
                if len(keys) >= 3:
                    break
                if k not in keys and val(s, k):
                    keys.append(k)
            if not keys or not sig(s):
                continue
            fmt = lambda k: (f"{val(s, k)} %" if k == 'pct' else (num(val(s, k)).replace('.', ',') if lang == 'fr' else num(val(s, k))))
            stats = [(fmt(k), X['S'][k]) for k in keys[:3]]
            T = TEAMS[p['t']]; pos = POSN[lang].get(p.get('pos', ''), '')
            eb = lg_label_fn(lang, T['lg']) + (f' · {pos}' if pos else '') + (f" #{p['no']}" if p.get('no') else '')
            sub = T['name'] + (f" · {p['home']}" if p.get('home') else '')
            chip = ''
            if p['id'] in RK:
                i, k = RK[p['id']]; chip = f"{X['rank'](i + 1)} {X['lvl'][level(p['t'])]} : {X['lead'][k]}" if lang == 'fr' else f"{X['rank'](i + 1)} {X['lvl'][level(p['t'])]}: {X['lead'][k]}"
            im = card(p['t'], eb, p['n'], sub, chip, stats, lang)
            rel = f'/og/{lang}/{kind_p}/{p["id"]}.jpg'; im.save(OUT + rel, quality=76, optimize=True, progressive=True)
            out[('player', lang, p['id'])] = rel; n += 1
    print('og : aperçus générés', n)
    return out
