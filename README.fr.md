# Éditeur d’infobox militaire — Pantheon

[Português](README.md) · [English](README.en.md) · [Español](README.es.md) · **Français** · [Русский](README.ru.md)

Éditeur visuel d’**infobox façon Wikipédia** (Vector 2022 ou classique) consacré aux **organisations militaires** :
forces armées nationales, unités (régiments, divisions, brigades, bataillons…), milices, groupes paramilitaires,
insurrections/guérillas et groupes armés fictifs — actuels, historiques ou de fiction.

Fonctionne **à 100 % dans le navigateur** (HTML + CSS + JavaScript pur, sans dépendances ni serveur) et peut être
publié directement sur **GitHub Pages**. Fonctionne hors ligne : on peut même ouvrir `index.html` directement depuis le
disque (`file://`).

### 🔗 Utiliser en ligne : **[regulusanon.github.io/MiliboxEditor](https://regulusanon.github.io/MiliboxEditor/)**

Accès direct à chaque langue : [Português](https://regulusanon.github.io/MiliboxEditor/pt/) ·
[English](https://regulusanon.github.io/MiliboxEditor/en/) ·
[Español](https://regulusanon.github.io/MiliboxEditor/es/) ·
[Français](https://regulusanon.github.io/MiliboxEditor/fr/) ·
[Русский](https://regulusanon.github.io/MiliboxEditor/ru/)

> Powered by Pantheon Team

---

## Fonctionnalités

| Domaine | Ce qu’il fait |
|---|---|
| **Modèles** | Forces armées nationales (`{{Infobox national military}}`), Unité militaire (`{{Infobox military unit}}`), Milice, Paramilitaire, Insurgé/guérilla (`{{Infobox war faction}}`), Fictif et Vierge. Inclut un projet d’exemple. |
| **Modèles d’articles réels** | 10 modèles qui reprennent les lignes, libellés et l’ordre des infobox de Wikipédia en anglais : March 23 Movement (M23), Armed Forces of Ukraine, Islamic Revolutionary Guard Corps, Red Army, Wehrmacht et ses composantes (Heer, Kriegsmarine, Luftwaffe), National Revolutionary Army et Wagner Group. Chacun peut être créé en **structure seule** (champs vides, idéal pour une autre organisation) ou **avec les données de l’article** (instantané du 2 déc. 2026). |
| **Contenu** | Nom, nom d’origine, images (URL, import ou bibliothèque ; plusieurs par ligne, côte à côte), période (début/fin/« jusqu’à aujourd’hui »), dissolution, pays, allégeance, branche, type, rôle, effectif, structure de commandement, garnison, surnom, devise, couleurs, marche, mascotte, équipement, batailles, décorations, inscriptions au drapeau, plusieurs commandants, en-têtes, texte libre et **n’importe quel champ personnalisé**. Réordonner (glisser ou flèches), dupliquer, masquer, supprimer. |
| **Wikicode** | `[[Lien]]`, `'''gras'''`, `''italique''`, listes `*`/`#`, `{{flag|BRA}}`, `{{flagicon|FRA}}`, `{{color box|#800000}}`, `{{ubl|…}}`, `{{small|…}}`, `{{start date|…}}`, `<ref>` et `[[File:…]]` de Commons. |
| **Style** | 8 thèmes (dont le thème militaire par défaut de Wikipédia et le mode nuit), habillage Vector 2022 / classique, largeur, position dans l’article, toutes les couleurs (fond, bordure, titre, en-têtes, libellés, données, liens, légendes), police, tailles, interligne, alignements, largeur de la colonne des libellés, bordure/espacement/coins/ombre et style des images. |
| **Bibliothèque** | 59 drapeaux en SVG (pays + ONU, UE, OTAN), créateur de drapeaux, cocardes (avec créateur), blasons, insignes/écussons et **symboles militaires OTAN (APP-6)** avec affiliation, fonction, échelon et QG. Import d’images personnelles. Tout est généré localement, sans internet. |
| **Export** | PNG (l’infobox seule, 1×–4×, fond transparent ou blanc), SVG, HTML autonome avec CSS intégré, wikicode et JSON du projet. |
| **Wikicode généré** | `{{Infobox military unit}}`, `{{Infobox national military}}`, `{{Infobox war faction}}`, `{{Ficha de unidad militar}}` (es), `{{Infobox}}` générique (conserve les styles) et **tableau wiki universel** (fonctionne sur toute Wikipédia/langue, avec les libellés dans la langue choisie). |
| **Flux de travail** | Annuler/rétablir, nouveau, ouvrir/enregistrer en JSON, sauvegarde automatique dans le navigateur, clic sur l’aperçu pour modifier la ligne, raccourcis clavier, mode sombre, mise en page adaptative. |
| **Langues** | Português (Brasil), English, Español, Français, Русский — toute l’interface **et** les libellés de l’infobox/du wikicode. |

---

## Structure des dossiers

```
/
├── index.html            ← page racine : détecte la langue du navigateur et redirige
├── .nojekyll             ← fait servir les fichiers par GitHub Pages sans traitement Jekyll
├── pt/index.html         ← version portugaise
├── en/index.html         ← version anglaise
├── es/index.html         ← version espagnole
├── fr/index.html         ← version française
├── ru/index.html         ← version russe
├── assets/
│   ├── css/app.css       ← interface de l’éditeur + page d’aperçu
│   ├── img/favicon.svg
│   └── js/
│       ├── i18n.js       ← TOUTES les traductions (interface + libellés de l’infobox)
│       ├── fields.js     ← catalogue des champs, modèles, thèmes, correspondances des paramètres wiki
│       ├── library.js    ← drapeaux, cocardes, blasons, insignes, symboles OTAN (SVG)
│       ├── wikimarkup.js ← rendu sécurisé du wikicode pour l’aperçu
│       ├── render.js     ← HTML + CSS de l’infobox (utilisé par l’aperçu et les exports)
│       ├── wikitext.js   ← génération du wikicode
│       ├── store.js      ← images importées, annuler/rétablir, sauvegarde automatique
│       ├── export.js     ← PNG, SVG, HTML, JSON
│       ├── articles.js   ← modèles basés sur de vrais articles de Wikipédia
│       └── app.js        ← interface
└── tools/build-pages.py  ← régénère /pt/ /en/ /es/ /fr/ /ru/ et l’index.html racine
```

Les cinq pages de langue sont identiques, à l’exception de l’attribut `data-lang` ; toute la traduction vient de
`assets/js/i18n.js`. Le sélecteur de langue de la barre supérieure mène au dossier correspondant (`../en/`, `../ru/` …)
et le projet ouvert suit (il est enregistré dans le navigateur).

---

### Tester en local
Double-cliquez sur `fr/index.html`, ou servez le dossier :
```bash
python3 -m http.server 8000   # puis ouvrez http://localhost:8000/
```

---

## Personnaliser

- **Traductions / nouvelle langue :** copiez le bloc `D.en` de `assets/js/i18n.js`, traduisez-le, ajoutez la langue à
  `LANGS` (même fichier) et à `LANGS` dans `tools/build-pages.py`, puis lancez `python3 tools/build-pages.py`.
- **Nouveaux champs standard :** ajoutez la clé à `FIELD_KEYS` (`fields.js`) et le libellé `lbl.<clé>` dans chaque langue.
- **Nouveaux modèles :** ajoutez une fonction à `PRESETS` (`fields.js`) et les textes `org.*`, `orgdesc.*`, `desc.*`.
- **Nouveaux modèles basés sur des articles :** ajoutez une entrée à `ARTICLES` (`articles.js`) avec les raccourcis
  `F` (champ), `D` (période), `H` (en-tête), `C`/`CL` (commandant), `I` (image) et `T` (texte), ainsi que le nom dans
  `art.<id>` de `i18n.js`. `lk` remplace le libellé par défaut d’un champ (p. ex. « Batailles » affiché « Guerres ») en
  gardant la correspondance du wikicode ; `lsfx` ajoute un suffixe fixe au libellé, comme « (1935–1945) ».
- **Nouveaux drapeaux :** utilisez `addFlag(...)` dans `library.js` (code ISO alpha-3, le même que celui accepté par
  `{{flag|...}}`).
- **Pied de page :** le texte `Powered by Pantheon Team` figure dans le HTML de chaque page (généré par
  `tools/build-pages.py`), il s’affiche donc toujours, même si JavaScript échoue.
- Après une modification du CSS/JS, augmentez `VERSION` dans `tools/build-pages.py` et régénérez les pages pour éviter
  les caches périmés.

---

## Remarques

- **Modèles « avec les données de l’article » :** les valeurs viennent de Wikipédia en anglais (licence CC BY-SA 4.0)
  et reflètent les articles au 2 décembre 2026 — fonctions, effectifs et budgets évoluent, vérifiez donc l’article avant
  usage. Si vous republiez le contenu, conservez l’attribution à Wikipédia. Les valeurs restent en anglais dans toutes
  les versions linguistiques ; les libellés sont traduits.
- **Images des modèles d’articles :** les noms exacts des fichiers Commons n’ont pas été copiés ; chaque image apparaît
  donc dans l’aperçu comme « Emplacement d’image » avec la légende d’origine. Importez l’image ou indiquez le nom du
  fichier Commons. Exception : l’emblème de la Wehrmacht (Balkenkreuz), généré par la bibliothèque.
- **Images dans le wikicode :** Wikipédia n’accepte que des fichiers présents sur Wikimedia Commons (ou sur le wiki
  lui-même). Renseignez le « Nom du fichier sur le wiki » de chaque image. Si l’URL est vide et qu’un nom de fichier
  est indiqué, l’aperçu charge l’image depuis Commons (connexion requise).
- **Images externes dans les exports PNG/SVG :** elles ne sont incluses que si le serveur d’origine autorise CORS
  (Commons l’autorise). Les images importées et celles de la bibliothèque sont toujours incluses.
- **SVG exporté :** utilise `<foreignObject>` (HTML dans un SVG). S’ouvre parfaitement dans les navigateurs ; les
  éditeurs vectoriels comme Inkscape peuvent ne pas afficher ce contenu — préférez alors le PNG en 3× ou 4×.
- Les drapeaux aux emblèmes complexes (Brésil, Espagne, Mexique, Portugal, etc.) sont des **versions simplifiées** et
  sont signalés comme tels dans la bibliothèque.
- Paramètres des modèles : les correspondances de `{{Infobox military unit}}`, `{{Infobox national military}}`,
  `{{Infobox war faction}}` et `{{Ficha de unidad militar}}` couvrent les paramètres principaux ; les lignes sans
  paramètre équivalent sont placées en commentaires `<!-- -->`. Le **tableau wiki universel** conserve tout.
