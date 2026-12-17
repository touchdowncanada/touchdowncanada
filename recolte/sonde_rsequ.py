"""Sonde : liste des matchs universitaires RSEQ et des fichiers XML -> sortie/rsequ/.
Arguments : noms de fichiers XML à télécharger (par défaut les deux premiers)."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from recolte.rsequ import Compilation
from recolte.commun import RACINE

OUT = os.path.join(RACINE, 'sortie', 'rsequ')
os.makedirs(OUT, exist_ok=True)
c = Compilation(2026)
brut = c.lire('matchs-2026.json')
open(os.path.join(OUT, 'matchs-2026.json'), 'w', encoding='utf-8').write(brut)
xmls = list(dict.fromkeys(re.findall(r'"([^"]+\.xml)"', brut)))
print('fichiers XML listés :', len(xmls), xmls[:5])
for f in (sys.argv[1:] or xmls[:2]):
    open(os.path.join(OUT, os.path.basename(f)), 'w', encoding='utf-8').write(c.lire(f))
print('ok')
