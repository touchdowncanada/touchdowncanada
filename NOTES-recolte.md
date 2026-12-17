# Récolte automatique des statistiques — notes de travail

Branche : `recolte-2027` (partie de `a-publier`). Rien ici n'est en ligne avant la fusion dans `main`.

## Décisions de Charles-Olivier (17 déc. 2026)
- La saison 2026 est **conservée** (archive + totaux de carrière).
- Mise en ligne **automatique** ; signaler les anomalies.
- Visites du lundi au vendredi ; publication **en deux temps** possible :
  l'universitaire dès qu'il est complet, puis le collégial quand il l'est.
- AUS (Acadia, Mount Allison, Saint Mary's, StFX) : **reporté** (sites PrestoSports bloqués aux robots).
- Approbation donnée pour les modifications de workflow et les actions bloquées par le mode auto, dans ce projet.

## Outils
- `.github/workflows/travail.yml` : à chaque poussée dans `recolte-2027` touchant `ci/`, `recolte/` ou `sonde/urls.txt`,
  exécute `ci/etapes.txt` (une commande par ligne) et dépose `sortie/` dans la branche ([skip netlify]).
- `.github/workflows/recolte.yml` : horaire lun–ven (12h23, 16h23, 20h23 UTC + 0h23 UTC mar–sam), lance `ci/recolte.sh`
  (**à écrire**). Actif seulement une fois dans `main`.
- Le connecteur GitHub de Claude **ne peut pas** écrire dans `.github/workflows/`.
- Le poste de travail de Claude n'a pas accès aux sites : tout test réseau passe par `travail.yml`.
- Tous les commits automatiques portent `[skip netlify]`, sauf la publication voulue.
- Gros fichiers : `push_files` accepte `sha256:<hex>:<chemin local>` comme contenu.

## Sources
| Source | Accès robot | Contenu |
|---|---|---|
| **S1 RSEQ** `s1.rseq.ca/api/LeagueApi/GetLeagueDiffusion/?leagueId=…` | ✅ JSON | Matchs (pré/saison/séries), classement, **totaux officiels** (`LeagueFootballStats`) |
| **S1 RSEQ** `s1.rseq.ca/api/GameApi/GetGameDiffusion/?gameId=…` | ✅ JSON | Feuille : `{Visiting,Home}TeamFootballStats` (une ligne complète par joueur), présences. Numéro -1 = absent |
| Sidearm (17 sites d'universités) | ✅ HTML (robots.txt autorise /sports/) | Calendrier, feuilles `/sports/football/stats/<saison>/<adv>/boxscore/<id>`, alignements (+ photos en JSON-LD) |
| **Compilation RSEQ universitaire** (vercel.app → `matchs-<saison>.json` + un XML StatCrew par match) | ✅ | Appartient au RSEQ ; **usage autorisé par Charles-Olivier** (17 déc.). Lue comme le fait la page (config publique de commun.js) |
| usports.ca, oua.ca, sites PrestoSports (AUS, Carleton, Ottawa) | ❌ 403 | Ne pas contourner |
| rseq-stats.ca | ❌ 403 | Inutile : S1 donne tout |

Ligues collégiales 2026-2027 (S1) : D1 `357ee497-0d4f-4152-a7a4-b3a6a2c3cf8f`, D2 `e0cda4d1-7f2b-43fa-bf3d-b68166903237`,
D3 Sud-Ouest `be17a08f-052f-4337-8936-013aeef9718c`, D3 Nord-Est `717b5738-88ea-4949-a696-839be500ea98`.
Les séries (y compris le Bol d'Or D3) sont dans `PostSeasonGames` de ces ligues. Les identifiants changent chaque année scolaire.

## Résultats des tests sur 2026
**S1 (collégial)** — `recolte/s1.py`, `recolte/test_s1_2026.py`
- 129/129 feuilles de saison identiques à data.json ; **+18 feuilles de séries** (absentes en 2026).
- Totaux : 1428/1445 identiques aux totaux officiels. Écarts = zéros à retirer après addition (à faire)
  + retard du RSEQ dans ses totaux pour Outaouais–Victoriaville (24 oct.) et Victoriaville–Drummondville (31 oct.).
  → nos additions sont plus justes ; ces cas doivent être signalés comme anomalies.
- `gp` (matchs joués) = nombre de feuilles où le joueur a une ligne de stats (100 % identique au site).
- Identifiants : `<équipe>-<slug(prénom nom)>`, l'apostrophe devient un trait d'union (comme en 2026).

**Sidearm (universités)** — `recolte/sidearm.py`, `recolte/test_sidearm_2026.py`
- 92 matchs récoltés ; 5307 lignes de joueurs identiques ; identifiants identiques à 100 % quand les stats concordent.
- Règle adoptée : **plaqués totaux = solos + ½ assistés** (règle RSEQ/U SPORTS ; certains sites Sidearm comptent 1).
- Même match sur deux sites : versions parfois différentes (ex. Calgary–Alberta 31 oct.) → **prendre le site de l'équipe locale**.
- Feuilles à l'ordre visiteur/local inversé : gérées (tests). Match des étoiles (Team West/East) : ignorer.
- Saskatchewan : alignement non lu (adresse ou gabarit différent) → à vérifier.
- Matchs RSEQ avec Bishop's/McGill : couverts par Sidearm (noms complets ; la compilation 2026 utilisait des initiales → doublons).

**RSEQ universitaire (compilation StatCrew)** — `recolte/rsequ.py`, `recolte/statcrew.py`, `recolte/test_rsequ_2026.py`
- 27/27 matchs (saison + séries), pointages par quart identiques ; **1735/1745 lignes de joueurs identiques**.
- Écarts : simples (rouges, `k_s`) à tirer du jeu par jeu (<scores>/<plays>), et une distance de placement
  (la compilation recalcule la distance sur terrain canadien : voir `lirePlacements` dans commun.js).
- Noms complets dans le XML → identifiants `<équipe>-<prénom-nom>` (en 2026 : initiales, ex. `montreal-a-carmosino`).
  → prévoir une correspondance 2026 → 2027 (numéro + équipe + nom) et des redirections 301.
- Transformations de 2 points : clé `pt2` (comptée dans les points).

**Non couverts** : 17 matchs AUS + Carleton–Ottawa (PrestoSports bloqué) — reporté. Le lecteur StatCrew servira si l'accès est obtenu.

## À faire (dans l'ordre)
1. S1 : retirer les zéros après addition ; anomalie si nos totaux ≠ totaux officiels.
2. Sidearm : préférer le site local ; Saskatchewan ; identifiants des joueurs non résolus (créer `<équipe>-<slug(nom affiché)>`).
3. RSEQ universitaire : simples (k_s) et distance des placements ; correspondance des identifiants 2026.
4. `recolte/hebdo.py` + `ci/recolte.sh` : récolte incrémentale (matchs des 14 derniers jours), état dans `recolte/etat/`,
   complétude par niveau (universitaire / collégial), publication en deux temps (commit dans `main` sans [skip netlify]),
   anomalies → issue GitHub (gh issue create, GH_TOKEN fourni par le workflow).
5. Multi-saisons dans le site (2026 en archive, totaux de carrière) : data par saison, sélecteur de saison.
6. Configuration 2027 : identifiants des ligues S1 (juillet), sites Sidearm (adresses 2027).

## État au 17 décembre 2026 — saison 2026 rejouée par le programme hebdomadaire
- Matchs : 273/273 retrouvés. Classements identiques au site pour les 4 divisions collégiales et U-RSEQ, U-CW, U-AUS. U-OUA : seul l'écart Waterloo–Guelph (26 sept.) subsiste.
- Waterloo–Guelph (26 sept.) : le site de Guelph donne 25-44, celui de Waterloo 22-47. Le programme le signale maintenant en anomalie dès que les sites des deux équipes ne concordent pas.
- Identifiants : les noms des feuilles (« Brown, Darrien », « C. Rednour-Bruc », « Ch. Levesque ») sont rapprochés des fiches déjà publiées. L'identifiant existant est conservé, et en 2027 ceux de 2026 seront repris (saisons/2026.json). Il reste 38 nouveaux identifiants sur 4 637, contre 213 avant.
- Joueurs U : 1 767 identiques et 355 qui ne diffèrent que par la règle ½ ou les matchs joués. Les 344 autres viennent surtout d'écarts entre sources (site 2026 importé d'ailleurs, feuilles Sidearm).
- Séries collégiales : S1 ne publie que le pointage, sans statistiques individuelles. Les séries D3 sont regroupées sous C-D3, et la finale D3 porte le nom « Bol d'Or » (config).
- Matchs AUS conservés tels quels (aucune source).
- Domicile/visiteur : 3 matchs OUA 2026 étaient inversés dans le site. Ils sont corrigés par patches-orientation.json (a-publier).
- À faire : sélecteur de saison et totaux de carrière (avant août 2027) ; config 2027 en juillet (ligues S1, dates).
