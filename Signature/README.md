Signature de Vahresh

[Aperçu du billet](https://delta-delete.github.io/Smilodon/Signature/)

Le billet a quatre arrêts (add plus avec SER/LERS). Un arrêt actif contient **un titre et l’URL complète du sujet RP**. Les autres restent inactifs.

## Ajout- modif un RP

1. Sur GitHub, [index.html](index.html) dans le dossier `Signature/`, puis sur lee crayon pour modifier le fichier.
2. `const rps`. Les lignes **01 à 04** correspondent aux quatre points
3. Remplir `titre` et `url` à l’emplacement voulu. style :
   ```js
   { titre: "Piste des Swen’jah", url: "https://www.lemondededuralas.org/t1234-exemple" }, // 01
   ```

   
4. Enregistrer la modification sur `main` et attendre le déploiement GitHub Pages avant de recharger le forum.

Pour retirer un RP, - simplement ses deux valeurs : `{ titre: "", url: "" }`. Pour réordonner les RP, -> leurs titres **avec** leurs URLs en gardant les quatre emplacements.

## Sur Dùralas

L’iframe pointe toujours vers la même page.

```html
<iframe src="https://delta-delete.github.io/Smilodon/Signature/" title="En route · Signature de Vahresh" loading="lazy" scrolling="no" style="display:block;width:100%;max-width:440px;height:228px;border:0;margin:0 auto"></iframe>
```
