# Applique patches.json avant la construction du site (Netlify).
# Chaque correctif : {"note": "...", "old": "texte à remplacer", "new": "nouveau texte", "file": "template.html" (par défaut) ou "deploy.py"}
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
pf = os.path.join(here, 'patches.json')
if os.path.exists(pf):
    cache = {}
    for p in json.load(open(pf, encoding='utf-8')):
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
