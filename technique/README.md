# Technique · fiche du Smilodon

Ce dossier contient la fiche et ses ressources. Les pages à la racine ne font que rediriger les iframes du forum et conservent leurs paramètres.

| Élément | Fichier ou dossier |
| --- | --- |
| Fiche numérique | [fiche-smilodon-v19.html](fiche-smilodon-v19.html) |
| Lecteur et intégration | [lecteur.html](lecteur.html) · [lecteur-integration.js](lecteur-integration.js) |
| Huit poses de Dame Fortune | [assets/fortune/](assets/fortune/) |
| Patte qui reçoit les pièces | [assets/smilodon/](assets/smilodon/) |
| Musique | [Seigneur aux Crocs d’Or (MP3)](seigneur-aux-crocs-d-or-320kbps.mp3) |
| Ressources visuelles d’origine | [Dame Fortune](dame-fortune.webp) · [portrait](smilodon-portrait.png) · [décor](smilodon-decor.png) |
| Feuille de style historique | [PresSmilodon.css](PresSmilodon.css) |

La fiche contient ses styles et scripts d’interaction, les sons d’effet et le motif de chaîne. Les mains et la musique restent des ressources séparées. La piste audio locale est prioritaire ; les URL distantes sont des secours.

## Cinématique du lecteur

Le [clip « Avez-vous fini ? »](assets/clips/scene-avez-vous-fini.mp4) dure 8 s et ne contient aucune piste audio. Le repère de départ (191,643 s) correspond au calage de l’audio du fichier d’origine sur le MP3 publié. Le lecteur garde la main sur le temps : pause, reprise et seek se reportent sur l’image, et le clip se fond dans les 0,70 dernières secondes. Aucun téléchargement du clip n’est lancé avant l’approche du repère.

La barre de lecture règle la position dans le morceau séparément du volume. Le repère « ◆ 3:11 » place le lecteur au début de la scène, sans modifier l’état lecture/pause.

Dans la fiche, le clip apparaît sous la roue sans déplacer le texte. Si le forum utilise le lecteur flottant dans une iframe étroite, la fiche héberge l’image et se cale sur le lecteur flottant, sans lancer un deuxième son.

## Prévisualiser ou modifier

Depuis la racine du dépôt, lancez `python -m http.server 8000`, puis ouvrez `http://localhost:8000/technique/fiche-smilodon-v19.html`. Il n’y a pas de compilation.

Pour reprendre les champs dans l’éditeur hors ligne, importez le HTML actuel depuis ce dossier. Déposez le nouvel export dans `technique/`, pas à la racine.

## Biffures et corrections manuscrites

Dans le HTML de la fiche, entourer ce que Vahresh a rayé avec `smf-biffure`.
La rature reprend l’encre des annotations et laisse le mot d’origine lisible.
Une correction visible, un peu décalée dans l’interligne, s’obtient avec
`smf-biffure-interligne` et un `<ins>`. Elle ne change ni la taille du texte
courant ni l’interligne. C’est le style utilisé sur le titre d’Ishtar.

```html
<span class="smf-biffure"><del>ancien mot</del></span>
<span class="smf-biffure smf-biffure-interligne"><del>ancien mot</del><ins>nouveau mot</ins></span>
```

Utiliser des corrections courtes et vérifier les passages avec plusieurs
ratures voisines sur mobile. Pour une note plus longue qui doit réserver
sa propre place dans la ligne, enlever `smf-biffure-interligne`. Le style
`smf-biffure--compacte` reste disponible pour un titre qui réserve déjà
un espace au-dessus du mot.

## Vérifier avant une mise en ligne

- `python technique/verifier_fiche.py` vérifie les dépendances statiques.
- Tester la fiche et le lecteur par leurs anciennes URL, puis les mains, le ramassage, les sons et le retour du mini-jeu. La récompense se déclenche dès 35 pièces.
- Avec Playwright pour Python et Chromium installés, `python technique/tests/test_fortune.py` vérifie le départ au premier geste, le chrono et le retour à la roue dans une iframe de 320 px.
- Vérifier le redimensionnement de l’iframe sur ordinateur et mobile.
