#!/usr/bin/env bash
# Lancé par .github/workflows/travail.yml sur la branche recolte-2027.
# Chaque étape écrit ses résultats dans sortie/ (déposés ensuite dans la branche).
set -u
mkdir -p sortie
if [ -f ci/etapes.txt ]; then
  while read -r cmd; do
    [ -z "$cmd" ] && continue
    case "$cmd" in \#*) continue;; esac
    echo "=== $cmd"
    bash -c "$cmd" 2>&1 | tee -a sortie/journal.txt
  done < ci/etapes.txt
fi
