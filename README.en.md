# Military Infobox Editor — Pantheon

[Português](README.md) · **English** · [Español](README.es.md) · [Français](README.fr.md) · [Русский](README.ru.md)

Visual editor for **Wikipedia-style infoboxes** (Vector 2022 or classic) dedicated to **military organizations**:
national armed forces, units (regiments, divisions, brigades, battalions…), militias, paramilitary groups,
insurgencies/guerrillas and fictional armed groups — current, historical or fictional.

Runs **100% in the browser** (plain HTML + CSS + JavaScript, no dependencies, no backend) and can be published
directly on **GitHub Pages**. Works offline: you can even open `index.html` straight from disk (`file://`).

### 🔗 Use it online: **[regulusanon.github.io/MiliboxEditor](https://regulusanon.github.io/MiliboxEditor/)**

Straight to each language: [Português](https://regulusanon.github.io/MiliboxEditor/pt/) ·
[English](https://regulusanon.github.io/MiliboxEditor/en/) ·
[Español](https://regulusanon.github.io/MiliboxEditor/es/) ·
[Français](https://regulusanon.github.io/MiliboxEditor/fr/) ·
[Русский](https://regulusanon.github.io/MiliboxEditor/ru/)

> Powered by Pantheon Team

---

## Features

| Area | What it does |
|---|---|
| **Templates** | National armed forces (`{{Infobox national military}}`), Military unit (`{{Infobox military unit}}`), Militia, Paramilitary, Insurgent/guerrilla (`{{Infobox war faction}}`), Fictional and Blank. Includes an example project. |
| **Real-article templates** | 10 templates that copy the rows, labels and order of English Wikipedia infoboxes: March 23 Movement (M23), Armed Forces of Ukraine, Islamic Revolutionary Guard Corps, Red Army, Wehrmacht and its branches (Heer, Kriegsmarine, Luftwaffe), National Revolutionary Army and Wagner Group. Each can be created as **structure only** (empty fields, ideal for another organization) or **with the article data** (snapshot of 2 Dec 2026). |
| **Content** | Name, native name, images (URL, upload or library; several per row, side by side), period (start/end/"until present"), disbandment, country, allegiance, branch, type, role, size, command structure, garrison, nickname, motto, colours, march, mascot, equipment, engagements, decorations, battle honours, multiple commanders, headers, free text and **any custom field**. Reorder (drag or arrows), duplicate, hide, remove. |
| **Wiki markup** | `[[Link]]`, `'''bold'''`, `''italic''`, `*`/`#` lists, `{{flag|BRA}}`, `{{flagicon|FRA}}`, `{{color box|#800000}}`, `{{ubl|…}}`, `{{small|…}}`, `{{start date|…}}`, `<ref>` and Commons `[[File:…]]`. |
| **Style** | 8 themes (including Wikipedia's military default and night mode), Vector 2022 / classic skin, width, position in the article, every colour (background, border, title, headers, labels, data, links, captions), font, sizes, line height, alignments, label column width, border/spacing/corners/shadow and image style. |
| **Library** | 59 SVG flags (countries + UN, EU, NATO), flag maker, roundels (with a maker), coats of arms, patches/badges and **NATO military symbols (APP-6)** with affiliation, function, echelon and HQ. Upload your own images. Everything is generated locally, no internet needed. |
| **Export** | PNG (box only, 1×–4×, transparent or white background), SVG, standalone HTML with embedded CSS, wikitext and project JSON. |
| **Wikitext** | `{{Infobox military unit}}`, `{{Infobox national military}}`, `{{Infobox war faction}}`, `{{Ficha de unidad militar}}` (es), generic `{{Infobox}}` (keeps the styles) and a **universal wiki table** (works on any Wikipedia/language, with labels in the chosen language). |
| **Workflow** | Undo/redo, new, open/save JSON, autosave in the browser, click the preview to edit a row, keyboard shortcuts, dark mode, responsive layout. |
| **Languages** | Português (Brasil), English, Español, Français, Русский — the whole interface **and** the infobox/wikitext labels. |

---

## Folder structure

```
/
├── index.html            ← root page: detects the browser language and redirects
├── .nojekyll             ← makes GitHub Pages serve the files without Jekyll processing
├── pt/index.html         ← Portuguese version
├── en/index.html         ← English version
├── es/index.html         ← Spanish version
├── fr/index.html         ← French version
├── ru/index.html         ← Russian version
├── assets/
│   ├── css/app.css       ← editor interface + preview page
│   ├── img/favicon.svg
│   └── js/
│       ├── i18n.js       ← ALL translations (interface + infobox labels)
│       ├── fields.js     ← field catalogue, templates, themes, wiki parameter maps
│       ├── library.js    ← flags, roundels, coats of arms, patches, NATO symbols (SVG)
│       ├── wikimarkup.js ← safe wiki markup renderer for the preview
│       ├── render.js     ← infobox HTML + CSS (used by the preview and the exports)
│       ├── wikitext.js   ← wikitext generation
│       ├── store.js      ← uploaded images, undo/redo, autosave
│       ├── export.js     ← PNG, SVG, HTML, JSON
│       ├── articles.js   ← templates based on real Wikipedia articles
│       └── app.js        ← interface
└── tools/build-pages.py  ← regenerates /pt/ /en/ /es/ /fr/ /ru/ and the root index.html
```

The five language pages are identical except for the `data-lang` attribute; every translation comes from
`assets/js/i18n.js`. The language selector in the top bar goes to the matching folder (`../en/`, `../ru/` …) and the
open project comes along (it is saved in the browser).

---

### Run locally
Double-click `en/index.html`, or serve the folder:
```bash
python3 -m http.server 8000   # then open http://localhost:8000/
```

---

## Customizing

- **Translations / new language:** copy the `D.en` block in `assets/js/i18n.js`, translate it, add the language to
  `LANGS` (same file) and to `LANGS` in `tools/build-pages.py`, then run `python3 tools/build-pages.py`.
- **New standard fields:** add the key to `FIELD_KEYS` (`fields.js`) and the label `lbl.<key>` in every language.
- **New templates:** add a function to `PRESETS` (`fields.js`) and the `org.*`, `orgdesc.*`, `desc.*` strings.
- **New article-based templates:** add an entry to `ARTICLES` (`articles.js`) using the shortcuts
  `F` (field), `D` (period), `H` (header), `C`/`CL` (commander), `I` (image) and `T` (text), plus the name in `art.<id>`
  in `i18n.js`. `lk` swaps a field's default label (e.g. "Engagements" shown as "Wars") while keeping the wikitext
  mapping; `lsfx` appends a fixed suffix to the label, such as " (1935–1945)".
- **New flags:** use `addFlag(...)` in `library.js` (ISO alpha-3 code, the same one `{{flag|...}}` accepts).
- **Footer:** the `Powered by Pantheon Team` text is in the HTML of every page (generated by `tools/build-pages.py`),
  so it always shows, even if JavaScript fails.
- When you change CSS/JS, bump `VERSION` in `tools/build-pages.py` and regenerate the pages to avoid stale caches.

---

## Notes

- **"With the article data" templates:** the values come from English Wikipedia (CC BY-SA 4.0 licence) and reflect
  the articles on 2 December 2026 — posts, personnel figures and budgets change, so check the article before use.
  If you republish the content, keep the attribution to Wikipedia. Values stay in English in every language
  version; labels are translated.
- **Images in the article templates:** the exact Commons file names were not copied, so each image shows in the
  preview as an "Image slot" with the original caption. Upload the image or enter the Commons file name. The exception
  is the Wehrmacht emblem (Balkenkreuz), generated by the library.
- **Images in wikitext:** Wikipedia only accepts files that exist on Wikimedia Commons (or on the wiki itself).
  Fill in the "Wiki file name" of each image. If the URL is empty and there is a file name, the preview loads the
  image from Commons (internet required).
- **External images in PNG/SVG exports:** they are only included if the source server allows CORS (Commons does).
  Uploaded and library images are always included.
- **Exported SVG:** uses `<foreignObject>` (HTML inside SVG). Opens perfectly in browsers; vector editors such as
  Inkscape may not display that content — for those, prefer a 3× or 4× PNG.
- Flags with complex emblems (Brazil, Spain, Mexico, Portugal etc.) are **simplified versions** and are marked as
  such in the library.
- Template parameters: the maps for `{{Infobox military unit}}`, `{{Infobox national military}}`,
  `{{Infobox war faction}}` and `{{Ficha de unidad militar}}` cover the main parameters; rows with no matching
  parameter go into `<!-- -->` comments. The **universal wiki table** keeps everything.
