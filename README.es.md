# Editor de fichas militares — Pantheon

[Português](README.md) · [English](README.en.md) · **Español** · [Français](README.fr.md) · [Русский](README.ru.md)

Editor visual de **fichas (infoboxes) al estilo de Wikipedia** (Vector 2022 o clásico) dedicado a **organizaciones
militares**: fuerzas armadas nacionales, unidades (regimientos, divisiones, brigadas, batallones…), milicias, grupos
paramilitares, insurgencias/guerrillas y grupos armados ficticios — actuales, históricos o de ficción.

Funciona **100 % en el navegador** (HTML + CSS + JavaScript puro, sin dependencias ni backend) y se puede publicar
directamente en **GitHub Pages**. Funciona sin conexión: incluso puedes abrir `index.html` directamente desde el disco (`file://`).

### 🔗 Úsalo en línea: **[regulusanon.github.io/MiliboxEditor](https://regulusanon.github.io/MiliboxEditor/)**

Directo a cada idioma: [Português](https://regulusanon.github.io/MiliboxEditor/pt/) ·
[English](https://regulusanon.github.io/MiliboxEditor/en/) ·
[Español](https://regulusanon.github.io/MiliboxEditor/es/) ·
[Français](https://regulusanon.github.io/MiliboxEditor/fr/) ·
[Русский](https://regulusanon.github.io/MiliboxEditor/ru/)

> Powered by Pantheon Team

---

## Funciones

| Área | Qué hace |
|---|---|
| **Plantillas** | Fuerzas armadas nacionales (`{{Infobox national military}}`), Unidad militar (`{{Infobox military unit}}`), Milicia, Paramilitar, Insurgente/guerrilla (`{{Infobox war faction}}`), Ficticio y En blanco. Incluye un proyecto de ejemplo. |
| **Plantillas de artículos reales** | 10 plantillas que copian las filas, etiquetas y orden de las fichas de la Wikipedia en inglés: March 23 Movement (M23), Armed Forces of Ukraine, Islamic Revolutionary Guard Corps, Red Army, Wehrmacht y sus ramas (Heer, Kriegsmarine, Luftwaffe), National Revolutionary Army y Wagner Group. Cada una se puede crear como **solo la estructura** (campos vacíos, ideal para otra organización) o **con los datos del artículo** (captura del 2 dic. 2026). |
| **Contenido** | Nombre, nombre original, imágenes (URL, subida o biblioteca; varias por fila, una al lado de otra), periodo (inicio/fin/"hasta el presente"), disolución, país, fidelidad, rama, tipo, función, tamaño, estructura de mando, acuartelamiento, apodo, lema, colores, marcha, mascota, equipo, batallas, condecoraciones, honores de batalla, varios comandantes, encabezados, texto libre y **cualquier campo personalizado**. Reordenar (arrastrar o flechas), duplicar, ocultar, eliminar. |
| **Marcado wiki** | `[[Enlace]]`, `'''negrita'''`, `''cursiva''`, listas `*`/`#`, `{{flag|BRA}}`, `{{flagicon|FRA}}`, `{{color box|#800000}}`, `{{ubl|…}}`, `{{small|…}}`, `{{start date|…}}`, `<ref>` y `[[File:…]]` de Commons. |
| **Estilo** | 8 temas (incluidos el militar predeterminado de Wikipedia y el modo nocturno), apariencia Vector 2022 / clásica, ancho, posición en el artículo, todos los colores (fondo, borde, título, encabezados, etiquetas, datos, enlaces, pies de imagen), fuente, tamaños, interlineado, alineaciones, ancho de la columna de etiquetas, borde/espaciado/esquinas/sombra y estilo de las imágenes. |
| **Biblioteca** | 59 banderas en SVG (países + ONU, UE, OTAN), creador de banderas, escarapelas (con creador), escudos de armas, parches/distintivos y **símbolos militares OTAN (APP-6)** con afiliación, función, escalón y cuartel general. Subida de imágenes propias. Todo se genera localmente, sin internet. |
| **Exportación** | PNG (solo la ficha, 1×–4×, fondo transparente o blanco), SVG, HTML independiente con CSS incrustado, wikitexto y JSON del proyecto. |
| **Wikitexto** | `{{Infobox military unit}}`, `{{Infobox national military}}`, `{{Infobox war faction}}`, `{{Ficha de unidad militar}}` (es), `{{Infobox}}` genérica (conserva los estilos) y **tabla wiki universal** (funciona en cualquier Wikipedia/idioma, con las etiquetas en el idioma elegido). |
| **Flujo de trabajo** | Deshacer/rehacer, nuevo, abrir/guardar JSON, guardado automático en el navegador, clic en la vista previa para editar la fila, atajos de teclado, modo oscuro, diseño adaptable. |
| **Idiomas** | Português (Brasil), English, Español, Français, Русский — toda la interfaz **y** las etiquetas de la ficha/wikitexto. |

---

## Estructura de carpetas

```
/
├── index.html            ← página raíz: detecta el idioma del navegador y redirige
├── .nojekyll             ← hace que GitHub Pages sirva los archivos sin procesarlos con Jekyll
├── pt/index.html         ← versión en portugués
├── en/index.html         ← versión en inglés
├── es/index.html         ← versión en español
├── fr/index.html         ← versión en francés
├── ru/index.html         ← versión en ruso
├── assets/
│   ├── css/app.css       ← interfaz del editor + página de vista previa
│   ├── img/favicon.svg
│   └── js/
│       ├── i18n.js       ← TODAS las traducciones (interfaz + etiquetas de la ficha)
│       ├── fields.js     ← catálogo de campos, plantillas, temas, mapas de parámetros wiki
│       ├── library.js    ← banderas, escarapelas, escudos, parches, símbolos OTAN (SVG)
│       ├── wikimarkup.js ← renderizador seguro de marcado wiki para la vista previa
│       ├── render.js     ← HTML + CSS de la ficha (usado en la vista previa y en las exportaciones)
│       ├── wikitext.js   ← generación de wikitexto
│       ├── store.js      ← imágenes subidas, deshacer/rehacer, guardado automático
│       ├── export.js     ← PNG, SVG, HTML, JSON
│       ├── articles.js   ← plantillas basadas en artículos reales de Wikipedia
│       └── app.js        ← interfaz
└── tools/build-pages.py  ← regenera /pt/ /en/ /es/ /fr/ /ru/ y el index.html raíz
```

Las cinco páginas de idioma son idénticas salvo por el atributo `data-lang`; toda la traducción viene de
`assets/js/i18n.js`. El selector de idioma de la barra superior lleva a la carpeta correspondiente (`../en/`, `../ru/` …)
y el proyecto abierto se conserva (queda guardado en el navegador).

---

### Probar en local
Abre `es/index.html` con doble clic, o sirve la carpeta:
```bash
python3 -m http.server 8000   # luego abre http://localhost:8000/
```

---

## Personalizar

- **Traducciones / nuevo idioma:** copia el bloque `D.en` de `assets/js/i18n.js`, tradúcelo, añade el idioma a `LANGS`
  (en el mismo archivo) y a `LANGS` de `tools/build-pages.py`, y ejecuta `python3 tools/build-pages.py`.
- **Nuevos campos estándar:** añade la clave a `FIELD_KEYS` (`fields.js`) y la etiqueta `lbl.<clave>` en cada idioma.
- **Nuevas plantillas:** añade una función a `PRESETS` (`fields.js`) y los textos `org.*`, `orgdesc.*`, `desc.*`.
- **Nuevas plantillas basadas en artículos:** añade un elemento a `ARTICLES` (`articles.js`) usando los atajos
  `F` (campo), `D` (periodo), `H` (encabezado), `C`/`CL` (comandante), `I` (imagen) y `T` (texto), y el nombre en
  `art.<id>` en `i18n.js`. `lk` cambia la etiqueta predeterminada de un campo (p. ej., "Batallas" mostrado como "Guerras")
  manteniendo el mapeo del wikitexto; `lsfx` añade un sufijo fijo a la etiqueta, como " (1935–1945)".
- **Nuevas banderas:** usa `addFlag(...)` en `library.js` (código ISO alfa-3, el mismo que acepta `{{flag|...}}`).
- **Pie de página:** el texto `Powered by Pantheon Team` está en el HTML de cada página (generado por
  `tools/build-pages.py`), así que siempre aparece, incluso si JavaScript falla.
- Al cambiar CSS/JS, aumenta `VERSION` en `tools/build-pages.py` y regenera las páginas para evitar cachés antiguas.

---

## Observaciones

- **Plantillas "con los datos del artículo":** los valores provienen de la Wikipedia en inglés (licencia CC BY-SA 4.0)
  y reflejan los artículos a 2 de diciembre de 2026 — cargos, efectivos y presupuestos cambian, así que consulta el
  artículo antes de usarlos. Si republicas el contenido, mantén la atribución a Wikipedia. Los valores quedan en
  inglés en todas las versiones de idioma; las etiquetas se traducen.
- **Imágenes de las plantillas de artículos:** no se copiaron los nombres exactos de los archivos de Commons, así que
  cada imagen aparece en la vista previa como "Hueco para imagen" con el pie original. Sube la imagen o indica el
  nombre del archivo de Commons. La excepción es el emblema de la Wehrmacht (Balkenkreuz), generado por la biblioteca.
- **Imágenes en el wikitexto:** Wikipedia solo acepta archivos que existan en Wikimedia Commons (o en la propia wiki).
  Rellena el "Nombre del archivo en la wiki" de cada imagen. Si la URL está vacía y hay un nombre de archivo,
  la vista previa carga la imagen desde Commons (requiere internet).
- **Imágenes externas en la exportación PNG/SVG:** solo se incluyen si el servidor de origen permite CORS (Commons lo
  permite). Las imágenes subidas y las de la biblioteca siempre se incluyen.
- **SVG exportado:** usa `<foreignObject>` (HTML dentro de SVG). Se abre perfectamente en navegadores; editores
  vectoriales como Inkscape pueden no mostrar ese contenido — para ellos, mejor el PNG a 3× o 4×.
- Las banderas con emblemas complejos (Brasil, España, México, Portugal, etc.) son **versiones simplificadas** y están
  marcadas como tales en la biblioteca.
- Parámetros de plantillas: los mapas de `{{Infobox military unit}}`, `{{Infobox national military}}`,
  `{{Infobox war faction}}` y `{{Ficha de unidad militar}}` cubren los parámetros principales; las filas sin
  parámetro equivalente van a comentarios `<!-- -->`. La **tabla wiki universal** lo conserva todo.
