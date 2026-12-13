# Applique patches.json avant la construction du site (Netlify).
# Chaque correctif : {"note": "...", "old": "texte à remplacer", "new": "nouveau texte", "file": "template.html" (par défaut) ou "deploy.py"}
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
import glob
pfs = sorted(glob.glob(os.path.join(here, 'patches*.json')), key=lambda f: (os.path.basename(f) != 'patches.json', f))
if pfs:
    cache = {}
    for p in [q for f in pfs for q in json.load(open(f, encoding='utf-8'))]:
        fn = os.path.join(here, p.get('file', 'template.html'))
        if fn not in cache:
            cache[fn] = open(fn, encoding='utf-8').read()
        t = cache[fn]
        if p['old'] in t:
            cache[fn] = t.replace(p['old'], p['new'], 1); print('correctif appliqué :', p.get('note', ''))
        elif p['new'] in t:
            print('déjà intégré :', p.get('note', ''))
        else:
            sys.exit('correctif introuvable : ' + p.get('note', ''))
    for fn, t in cache.items():
        open(fn, 'w', encoding='utf-8').write(t)

# couleurs.json : couleurs d'équipes, fusionnées dans corrections.json (section « equipes »)
cf = os.path.join(here, 'couleurs.json')
if os.path.exists(cf):
    cols = {k: v for k, v in json.load(open(cf, encoding='utf-8')).items() if not k.startswith('_')}
    corr_f = os.path.join(here, 'corrections.json')
    corr = json.load(open(corr_f, encoding='utf-8')) if os.path.exists(corr_f) else {}
    eq = corr.setdefault('equipes', {})
    for t, c in cols.items():
        eq.setdefault(t, {})['c'] = c
    json.dump(corr, open(corr_f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('couleurs appliquées :', len(cols), 'équipes')
