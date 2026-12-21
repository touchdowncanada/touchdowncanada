"""Source RSEQ universitaire : la compilation officielle « Statistiques — Football universitaire RSEQ ».

Le site public (vercel.app) lit, dans son stockage, `matchs-<saison>.json` (liste des matchs) puis un fichier XML
StatCrew par match. On fait exactement les mêmes lectures que la page, avec la configuration publique que le site
publie dans commun.js (adresse du stockage, nom du dépôt, clé publique en lecture seule).
"""
import json
import re
import time
import urllib.parse
import urllib.request
from .commun import telecharger, UA

SITE = 'https://rseq-stats-universitaire-football-stats-{saison}.vercel.app'


class Compilation:
    def __init__(self, saison):
        self.saison = str(saison)
        self.site = SITE.format(saison=self.saison)
        js = telecharger(self.site + '/commun.js')
        self.url = re.search(r"SB_URL\s*=\s*'([^']+)'", js).group(1)
        self.cle = re.search(r"SB_ANON_KEY\s*=\s*'([^']+)'", js).group(1)
        self.depot = re.search(r"SB_BUCKET\s*=\s*'([^']+)'", js).group(1)

    def lire(self, fichier):
        time.sleep(1.0)                    # une requête par seconde, comme ailleurs
        url = f'{self.url}/storage/v1/object/{self.depot}/{urllib.parse.quote(fichier)}'
        req = urllib.request.Request(url, headers={'User-Agent': UA, 'apikey': self.cle,
                                                   'Authorization': f'Bearer {self.cle}'})
        with urllib.request.urlopen(req, timeout=90) as r:
            return r.read().decode('utf-8', 'replace')

    def saison_json(self):
        return json.loads(self.lire(f'matchs-{self.saison}.json'))
