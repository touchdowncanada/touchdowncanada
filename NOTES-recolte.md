# Récolte automatique des statistiques — notes de travail

Branche : `recolte-2027` (partie de `a-publier`). Rien ici n'est en ligne avant la fusion dans `main`.

## Décisions de Charles-Olivier (17 déc. 2026)
- La saison 2026 est **conservée** (archive + totaux de carrière).
- Mise en ligne **automatique** ; signaler les anomalies.
- Visites du lundi au jeudi (et vendredi en rattrapage) ; publication **en deux temps** possible :
  l'universitaire dès qu'il est complet, puis le collégial quand il l'est.

## Outils
- `.github/workflows/travail.yml` : à chaque poussée dans `recolte-2027` touchant `ci/`, `recolte/` ou `sonde/urls.txt`,
  exécute `ci/etapes.txt` (une commande par ligne) et dépose `sortie/` dans la branche ([skip netlify]).
- `.github/workflows/recolte.yml` : horaire lun–ven (12h23, 16h23, 20h23 UTC + 0h23 UTC mar–sam), lance `ci/recolte.sh`.
  Actif seulement une fois dans `main`.
- Le connecteur GitHub de Claude **ne peut pas** écrire dans `.github/workflows/` : toute modification de workflow
  passe par Charles-Olivier (ou son approbation explicite).
- Le poste de travail de Claude n'a pas accès aux sites : tout test réseau passe par `travail.yml`.
- Tous les commits automatiques portent `[skip netlify]`, sauf la publication hebdomadaire voulue.

## Sources (résultat des sondes)
| Source | Accès robot | Contenu |
|---|---|---|
| **S1 RSEQ** `s1.rseq.ca/api/LeagueApi/GetLeagueDiffusion/?leagueId=…` | ✅ JSON | Matchs (saison/séries), classement, **totaux officiels par joueur** (`LeagueFootballStats`) |
| **S1 RSEQ** `s1.rseq.ca/api/GameApi/GetGameDiffusion/?gameId=…` | ✅ JSON | Feuille de match : `VisitingTeamFootball{Qb,Rb,Wr,Def,Punt,Koff,PKick,PuntReturn,KoffReturn}Stats`, présences (alignement) |
| Sidearm (sites des universités, ex. bearsandpandas.ca) | ✅ HTML (robots.txt autorise /sports/) | Calendrier, feuilles de match `/sports/football/stats/<saison>/<adversaire>/boxscore/<id>`, alignements |
| Compilation RSEQ universitaire (vercel.app) | ✅ | Lit des XML de matchs dans un stockage Supabase public (à confirmer avant usage) |
| **usports.ca** | ❌ 403 aux robots | Ne pas contourner (le mode auto l'a refusé, à raison). Équipes touchées en 2026 : Acadia, Mount Allison, Saint Mary's, StFX, Carleton, Ottawa, Windsor |
| rseq-stats.ca | ❌ 403 | Inutile : S1 donne tout |

Ligue collégiale D1 2026-2027 : `357ee497-0d4f-4152-a7a4-b3a6a2c3cf8f` (32 matchs réguliers + 5 séries, 8 équipes).
Les identifiants de ligue changent chaque année scolaire : les trouver en juillet (pages de diffusion RSEQ).

## À faire
1. Identifiants des ligues D2, D3 (2026) ; module S1 (calendrier + feuilles + contrôle contre les totaux officiels).
2. Module Sidearm (Canada Ouest, OUA sur Sidearm).
3. Universitaire RSEQ : trouver la source officielle (S1 ou compilation).
4. Équipes sans source accessible (usports.ca bloqué) : sites des équipes, ou demander l'accès à U SPORTS.
5. Calcul des totaux à partir des matchs, numéros de semaine, publication en deux temps, signalement (issue GitHub).
6. Test : refaire 2026 et comparer à `data.json`.
7. Multi-saisons (2026 en archive).
