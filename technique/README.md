# Technique

La fiche est une page statique. Elle n’a pas d’étape de compilation.

| Élément | Emplacement |
| --- | --- |
| Fiche intégrée au forum | [fiche-smilodon-v19.html](../fiche-smilodon-v19.html) |
| Lecteur et intégration | [lecteur.html](../lecteur.html) · [lecteur-integration.js](../lecteur-integration.js) |
| Animation de Dame Fortune | [assets/fortune/](../assets/fortune/) : huit images |
| Patte qui reçoit les pièces | [assets/smilodon/](../assets/smilodon/) |
| Musique | [Seigneur aux Crocs d’Or (MP3)](../seigneur-aux-crocs-d-or-320kbps.mp3) |
| Ressources visuelles d’origine | [dame-fortune.webp](../dame-fortune.webp) · [portrait](../smilodon-portrait.png) · [décor](../smilodon-decor.png) |
| Feuille de style historique | [PresSmilodon.css](../PresSmilodon.css) |

La V19 embarque ses styles, ses scripts de jeu, les sons d’interaction et la chaîne peinte. Les images des deux mains et le script du lecteur restent des fichiers séparés. En ouvrant un HTML seul depuis Téléchargements, ces dépendances peuvent manquer.

## Prévisualiser

Depuis la racine du dépôt :

```sh
python -m http.server 8000
```

Ouvrir `http://localhost:8000/fiche-smilodon-v19.html`. La musique conserve son URL distante : elle nécessite une connexion.

## Avant de mettre en ligne

1. Vérifier que les fichiers attendus sont présents : `python technique/verifier_fiche.py`.
2. Dans le navigateur, contrôler le portrait, les deux mains, la fermeture et la réouverture de la main de Fortune, les sons, le tas de pièces et son ramassage.
3. Vérifier le mini-jeu et le retour au récit, ainsi que l’infobulle de récompense au clavier ou au toucher. Le seuil est de 35 pièces, inclus.
4. Préserver le chemin de la fiche et de ses dépendances. Après publication, contrôler le rendu dans l’iframe Forumactif, sur ordinateur et sur mobile.
