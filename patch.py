# Applique patches.json à template.html avant la construction du site (Netlify).
# Chaque correctif : {"note": "...", "old": "texte à remplacer", "new": "nouveau texte"}
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
pf, tf = os.path.join(here, 'patches.json'), os.path.join(here, 'template.html')
if os.path.exists(pf):
    t = open(tf, encoding='utf-8').read()
    for p in json.load(open(pf, encoding='utf-8')):
        if p['old'] in t:
            t = t.replace(p['old'], p['new'], 1); print('correctif appliqué :', p.get('note', ''))
        elif p['new'] in t:
            print('déjà intégré :', p.get('note', ''))
        else:
            sys.exit('correctif introuvable : ' + p.get('note', ''))
    open(tf, 'w', encoding='utf-8').write(t)
