# Idées en attente — Touchdown Canada

## Aperçus personnalisés quand on partage un lien (proposé le 14 déc. 2026)
Générer une image d'aperçu (og:image, 1200x630) pour chaque équipe et chaque joueur, au style du site :
logo ou pastille de l'équipe, nom, stats principales de la saison.
But : quand un parent, un joueur ou un podcast partage une page sur Facebook, X, Messenger ou par texto,
l'aperçu est propre et donne envie de cliquer (bouche-à-oreille).
À faire : script de génération des images au build (ou une fois par mise à jour des données),
puis passer l'image à page(..., image=...) dans deploy.py.

## Logos manquants (16 cégeps)
c-andre-grasset c-lennoxville c-garneau c-notre-dame c-saint-jean c-vanier c-vieux-montreal c-ahuntsic
c-saint-lambert c-lanaudiere c-chicoutimi c-jonquiere c-la-pocatiere c-merici c-rimouski c-thetford
Pour en ajouter : logos/<id>.png (128x128, fond transparent) + ajouter l'id dans LOGOS de patches-logos.json.
