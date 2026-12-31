# Vahresh et sa servante · Quatre pièces

[Voir la signature animée](https://delta-delete.github.io/Smilodon/Signature/)

Les quatre pièces correspondent aux RP en cours, de gauche à droite. Une pièce libre réagit au clic. Une pièce associée à un RP ouvre le sujet dans un nouvel onglet. Les noms sont accessibles aux lecteurs d’écran et restent invisibles dans la scène.

## Changer les liens

Dans l’Atelier compatible avec les quatre pièces, ouvrir **Signature**, choisir une pièce, renseigner l’adresse HTTPS du sujet puis publier la signature. Le nom du RP est facultatif. Pour libérer une pièce, effacer son nom et son adresse.

Pour une modification directe, éditer uniquement les valeurs de `titre` et de `url` dans la ligne `const rps =` de [index.html](index.html). Garder les quatre objets sur cette même ligne, dans le même ordre de clés. Une pièce libre s’écrit `{"titre":"","url":""}`.

## Intégration dans Dùralas

L’adresse de la signature reste la même. Une iframe déjà installée continue de fonctionner.

```html
<iframe src="https://delta-delete.github.io/Smilodon/Signature/" title="Vahresh · Quatre pièces" loading="lazy" scrolling="no" style="display:block;width:100%;max-width:440px;height:228px;border:0;margin:0 auto"></iframe>
```
