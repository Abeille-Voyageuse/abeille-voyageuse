# L’Abeille Voyageuse — version séparée

## Structure
- `index.html` : structure HTML et contenu du site.
- `css/style.css` : styles extraits du fichier HTML d’origine.
- `js/` : scripts généraux du site.
- `js/jeux/` : scripts des jeux.
- `js/calendrier/` : scripts des cases du calendrier.

## Important
- Le dossier `pj/` n’est volontairement pas inclus dans cette archive : conserve celui qui existe déjà à la racine de ton dépôt GitHub.
- Les chemins des pièces jointes e-Miel qui pointent vers `pj/` doivent rester inchangés.
- Les scripts sont conservés en JavaScript classique (pas en modules) et chargés avec `defer`, dans leur ordre d’origine.
- `index.html` doit rester à la racine du dépôt GitHub pour GitHub Pages.

## Import dans GitHub
1. Décompresse cette archive.
2. Envoie son contenu directement à la racine de ton dépôt, au même niveau que le dossier `pj/` déjà présent.
3. Remplace les anciens fichiers `index.html` et les éventuels fichiers `css/` et `js/` correspondants par ceux de cette archive.
4. Ne supprime pas le dossier `pj/`.
5. Attends le déploiement GitHub Pages, puis teste le site, notamment les e-Miels et l’ouverture de leurs PDF.
