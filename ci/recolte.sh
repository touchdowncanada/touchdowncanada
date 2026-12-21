#!/usr/bin/env bash
# Lancé par .github/workflows/recolte.yml (lundi au vendredi, sur main).
# 1) récolte ; 2) enregistre l'état ; 3) publie si un niveau est prêt (site reconstruit et déposé sur GitHub Pages) ;
# 4) anomalies => avis GitHub (une issue par semaine, complétée à chaque passage).
set -u
mkdir -p sortie
python3 recolte/hebdo.py 2>&1 | tee sortie/journal-recolte.txt
code=${PIPESTATUS[0]}

git config user.name "touchdowncanada-bot"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"

publier=$(python3 -c "import json;print(json.load(open('sortie/publication.json')).get('publier', False))" 2>/dev/null || echo False)
message=$(python3 -c "import json;print(json.load(open('sortie/publication.json')).get('message', ''))" 2>/dev/null || echo "")
semaine=$(python3 -c "import json;print(json.load(open('sortie/publication.json')).get('semaine', ''))" 2>/dev/null || echo "")

git add recolte/etat saisons data.json 2>/dev/null || true
if ! git diff --cached --quiet; then
  if [ "$publier" = "True" ]; then
    git commit -q -m "$message"
  else
    git commit -q -m "Récolte : mise à jour de l'état [skip netlify]"
  fi
  git pull -q --rebase && git push -q || echo "::warning::push impossible"
fi
if [ "$publier" = "True" ]; then
  bash ci/publier_pages.sh main || printf '\n- **Erreur** : la publication sur GitHub Pages a échoué. Voir le journal de l’exécution.\n' >> sortie/anomalies.md
fi

if [ "$code" != "0" ]; then
  printf '\n- **Erreur** : la récolte s’est arrêtée (code %s). Voir le journal de l’exécution.\n' "$code" >> sortie/anomalies.md
fi
if [ -s sortie/anomalies.md ]; then
  titre="Anomalies de récolte — semaine du ${semaine:-inconnue}"
  num=$(gh issue list --state open --search "\"$titre\" in:title" --json number --jq '.[0].number' 2>/dev/null || true)
  if [ -n "$num" ]; then
    gh issue comment "$num" --body-file sortie/anomalies.md || true
  else
    gh issue create --title "$titre" --body-file sortie/anomalies.md || true
  fi
fi
exit 0
