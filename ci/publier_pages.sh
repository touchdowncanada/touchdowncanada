#!/usr/bin/env bash
# Construit le site à partir d'une branche (main par défaut) et le dépose dans la branche gh-pages (GitHub Pages).
set -euo pipefail
SRC="${1:-main}"
WS="$(pwd)"
H="$(git config --local --get http.https://github.com/.extraheader || true)"
URL="$(git remote get-url origin)"
rm -rf /tmp/src /tmp/site
git fetch -q origin "$SRC"
git worktree add -f /tmp/src FETCH_HEAD
cd /tmp/src
if [ -f requirements.txt ]; then python3 -m pip install -q -r requirements.txt; fi
python3 patch.py > /tmp/patch.log
TDC_LANGS=fr,en python3 deploy.py /tmp/site | tail -3
echo "touchdowncanada.com" > /tmp/site/CNAME
touch /tmp/site/.nojekyll
cd /tmp/site
git init -q
git checkout -q -b gh-pages
git add -A
git -c user.name="touchdowncanada-bot" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -qm "Site publié depuis $SRC ($(git -C /tmp/src log -1 --format=%h))"
git -c http.https://github.com/.extraheader="$H" push -qf "$URL" gh-pages
echo "gh-pages publié : $(find /tmp/site -type f | wc -l) fichiers depuis $SRC"
cd "$WS"; git worktree remove -f /tmp/src || true
