"""Outils communs de la récolte : téléchargement poli, identifiants, fichiers."""
import json, os, re, time, unicodedata, urllib.request, urllib.error, gzip

UA = 'Mozilla/5.0 (compatible; TouchdownCanadaBot/1.0; +https://touchdowncanada.com)'
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_dernier = [0.0]


class Refus(Exception):
    """Le site refuse l'accès (403, 401) : on ne contourne pas."""


def telecharger(url, delai=1.0, essais=3, binaire=False):
    """GET poli : une requête par `delai` secondes, 3 essais sur erreur réseau ou 5xx.
    Un 403/401 lève Refus tout de suite (pas de nouvel essai, pas de contournement)."""
    for n in range(essais):
        attente = _dernier[0] + delai - time.time()
        if attente > 0:
            time.sleep(attente)
        _dernier[0] = time.time()
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Encoding': 'gzip',
                                                       'Accept-Language': 'fr-CA,fr;q=0.9,en;q=0.8'})
            with urllib.request.urlopen(req, timeout=90) as r:
                corps = r.read()
                if r.headers.get('Content-Encoding') == 'gzip':
                    corps = gzip.decompress(corps)
            return corps if binaire else corps.decode('utf-8', 'replace')
        except urllib.error.HTTPError as e:
            if e.code in (401, 403):
                raise Refus(f'{e.code} {url}')
            if e.code < 500 or n == essais - 1:
                raise
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if n == essais - 1:
                raise
        time.sleep(5 * (n + 1))


def telecharger_json(url, **k):
    return json.loads(telecharger(url, **k))


def sans_accents(s):
    return ''.join(c for c in unicodedata.normalize('NFKD', s) if not unicodedata.combining(c))


def slug(s):
    s = sans_accents(str(s)).lower()      # l'apostrophe devient un trait d'union, comme en 2026
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def nom_propre(prenom, nom):
    """« Aiden », « Buteau » -> « Aiden Buteau » (espaces superflus retirés)."""
    return re.sub(r'\s+', ' ', f'{prenom or ""} {nom or ""}').strip()


def lire_json(chemin, defaut=None):
    try:
        with open(chemin, encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return defaut


def ecrire_json(chemin, obj, compact=False):
    os.makedirs(os.path.dirname(chemin) or '.', exist_ok=True)
    tmp = chemin + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        if compact:
            json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
        else:
            json.dump(obj, f, ensure_ascii=False, indent=1)
    os.replace(tmp, chemin)


def points(s):
    """Points marqués : 6 par TD + transformations (1) + 3 par placement + simples + 2 par transformation de 2 points."""
    td = sum(s.get(k, 0) for k in ('ru_td', 're_td', 'pr_td', 'kr_td', 'd_td'))
    return 6 * td + s.get('k_patm', 0) + 3 * s.get('k_fgm', 0) + s.get('k_s', 0) + 2 * s.get('pt2', 0)


def additionner(dst, src):
    """Additionne des lignes de stats ; les « longues » (_lg) prennent le maximum."""
    for k, v in src.items():
        if not isinstance(v, (int, float)):
            continue
        if k.endswith('_lg'):
            dst[k] = max(dst.get(k, v), v)
        else:
            dst[k] = round(dst.get(k, 0) + v, 1) if isinstance(v, float) or isinstance(dst.get(k), float) else dst.get(k, 0) + v
    return dst
