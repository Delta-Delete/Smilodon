# En route · Signature de Vahresh

[Aperçu du billet](https://delta-delete.github.io/Smilodon/Signature/)

Le billet a quatre arrêts. Un arrêt ne s’active que s’il contient **un titre et l’URL complète du sujet RP**. Les autres restent gris, sans lien.

## Ajouter ou modifier un RP

1. Sur GitHub, ouvrir [index.html](index.html) dans le dossier `Signature/`, puis cliquer sur le crayon pour modifier le fichier.
2. Chercher `const rps` (Ctrl+F). Les lignes **01 à 04** correspondent aux quatre points, de gauche à droite.
3. Remplir `titre` et `url` à l’emplacement voulu. Par exemple, pour le premier arrêt :

   ```js
   { titre: "Piste des Swen’jah", url: "https://www.lemondededuralas.org/t1234-exemple" }, // 01
   ```

   Remplacer l’URL d’exemple par **le vrai lien HTTPS**. Garder les guillemets et la virgule. Un libellé court reste plus lisible sur mobile ; le titre complet peut rester dans le sujet lui-même.
4. Enregistrer la modification sur `main` et attendre le déploiement GitHub Pages avant de recharger le forum.

Pour retirer un RP, vider simplement ses deux valeurs : `{ titre: "", url: "" }`. Pour réordonner les RP, déplacer leurs titres **avec** leurs URLs en gardant les quatre emplacements. Il n’y a rien à modifier dans le dessin ou l’animation.

## Sur Dùralas

L’iframe pointe toujours vers la même page. **Inutile de la remplacer** quand on change les RPs. Si l’ancienne version s’affiche encore, ouvrir l’aperçu direct ci-dessus et rafraîchir la page une fois que Pages a fini de se déployer.

```html
<iframe src="https://delta-delete.github.io/Smilodon/Signature/" title="En route · Signature de Vahresh" loading="lazy" scrolling="no" style="display:block;width:100%;max-width:440px;height:228px;border:0;margin:0 auto"></iframe>
```
