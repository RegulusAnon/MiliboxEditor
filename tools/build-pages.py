#!/usr/bin/env python3
"""Generate the per-language pages (/pt/, /en/, /es/, /fr/, /ru/) and the root
language-redirect page. Run from the project root:  python3 tools/build-pages.py
Every language page is identical except for the language code: the whole UI is
translated by assets/js/i18n.js. Powered by Pantheon Team."""
import os, html

LANGS = [
    ("pt", "pt-BR", "Português (Brasil)", "Editor de Infobox Militar",
     "Crie infoboxes no estilo Wikipédia para forças armadas, unidades militares, milícias, grupos paramilitares, insurgentes e fictícios.",
     "Este aplicativo precisa de JavaScript ativado."),
    ("en", "en", "English", "Military Infobox Editor",
     "Create Wikipedia-style infoboxes for armed forces, military units, militias, paramilitary, insurgent and fictional groups.",
     "This app needs JavaScript enabled."),
    ("es", "es", "Español", "Editor de fichas militares",
     "Crea fichas al estilo de Wikipedia para fuerzas armadas, unidades militares, milicias, grupos paramilitares, insurgentes y ficticios.",
     "Esta aplicación necesita JavaScript activado."),
    ("fr", "fr", "Français", "Éditeur d’infobox militaire",
     "Créez des infobox façon Wikipédia pour forces armées, unités militaires, milices, groupes paramilitaires, insurgés et fictifs.",
     "Cette application nécessite JavaScript."),
    ("ru", "ru", "Русский", "Редактор военных карточек",
     "Создавайте карточки в стиле Википедии для вооружённых сил, воинских частей, ополчений, военизированных, повстанческих и вымышленных групп.",
     "Для работы приложения нужен JavaScript."),
]
SCRIPTS = ["i18n", "fields", "library", "wikimarkup", "render", "wikitext", "store", "export", "articles", "app"]
VERSION = "1.1.0"
FOOTER = "Powered by Pantheon Team"

def page(code, html_lang, title, desc, noscript):
    alts = "\n".join(f'<link rel="alternate" hreflang="{h}" href="../{c}/">' for c, h, *_ in LANGS)
    scripts = "\n".join(f'<script src="../assets/js/{s}.js?v={VERSION}"></script>' for s in SCRIPTS)
    return f"""<!DOCTYPE html>
<html lang="{html_lang}" data-lang="{code}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)} — Pantheon</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="../assets/img/favicon.svg" type="image/svg+xml">
{alts}
<link rel="stylesheet" href="../assets/css/app.css?v={VERSION}">
</head>
<body>
<noscript>{html.escape(noscript)}</noscript>
<div id="app"></div>
<div id="modal-root"></div>
<div id="toasts" aria-live="polite"></div>
<footer class="app-footer">{FOOTER}</footer>
{scripts}
</body>
</html>
"""

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for code, hl, name, title, desc, ns in LANGS:
    os.makedirs(os.path.join(root, code), exist_ok=True)
    with open(os.path.join(root, code, "index.html"), "w", encoding="utf-8") as f:
        f.write(page(code, hl, title, desc, ns))

links = "\n".join(f'    <li><a href="{c}/" hreflang="{h}" lang="{h}">{html.escape(n)}</a></li>' for c, h, n, *_ in LANGS)
codes = ", ".join(f'"{c}"' for c, *_ in LANGS)
index = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Military Infobox Editor — Pantheon</title>
<meta name="description" content="Wikipedia-style infobox editor for military organizations · PT · EN · ES · FR · RU">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<style>
  body{{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;
       font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:#eef1f5;color:#1d232b}}
  main{{background:#fff;border:1px solid #d8dee6;border-radius:10px;padding:28px 34px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.06)}}
  h1{{font-size:20px;margin:12px 0 4px}} p{{color:#5d6875;margin:0 0 16px}}
  ul{{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:8px;justify-content:center}}
  a{{display:block;padding:8px 14px;border:1px solid #d8dee6;border-radius:6px;color:#1f3f8f;text-decoration:none;font-weight:600}}
  a:hover{{background:#e6ecfa}}
  footer{{position:fixed;bottom:0;left:0;right:0;text-align:center;font-size:12px;color:#5d6875;padding:8px;border-top:1px solid #d8dee6;background:#fff}}
</style>
<script>
  // Redirect to the best language for this browser (falls back to Portuguese).
  (function () {{
    var supported = [{codes}];
    var file = location.protocol === "file:" ? "index.html" : "";
    var prefs = (navigator.languages || [navigator.language || "pt"]).map(function (l) {{ return String(l).slice(0, 2).toLowerCase(); }});
    var pick = "pt";
    for (var i = 0; i < prefs.length; i++) {{ if (supported.indexOf(prefs[i]) >= 0) {{ pick = prefs[i]; break; }} }}
    if (!/[?&]stay\\b/.test(location.search)) location.replace(pick + "/" + file);
  }})();
</script>
</head>
<body>
<main>
  <img src="assets/img/favicon.svg" width="44" height="50" alt="">
  <h1>Military Infobox Editor</h1>
  <p>Choose your language · Escolha o idioma · Elige el idioma · Choisissez la langue · Выберите язык</p>
  <ul>
{links}
  </ul>
</main>
<footer>{FOOTER}</footer>
</body>
</html>
"""
with open(os.path.join(root, "index.html"), "w", encoding="utf-8") as f:
    f.write(index)
open(os.path.join(root, ".nojekyll"), "w").close()
print("Pages generated:", ", ".join(c for c, *_ in LANGS))
