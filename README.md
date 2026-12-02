# Editor de Infobox Militar — Pantheon

Editor visual de **infoboxes no estilo Wikipédia** (Vector 2022 ou clássico) dedicado a **organizações militares**:
forças armadas nacionais, unidades (regimentos, divisões, brigadas, batalhões…), milícias, grupos paramilitares,
insurgências/guerrilhas e grupos armados fictícios — atuais, históricos ou de ficção.

Roda **100% no navegador** (HTML + CSS + JavaScript puro, sem dependências, sem backend) e pode ser publicado
diretamente no **GitHub Pages**. Funciona offline: dá até para abrir o `index.html` direto do disco (`file://`).

> Powered by Pantheon Team

---

## Recursos

| Área | O que faz |
|---|---|
| **Modelos** | Forças armadas nacionais (`{{Infobox national military}}`), Unidade militar (`{{Infobox military unit}}`), Milícia, Paramilitar, Insurgente/guerrilha (`{{Infobox war faction}}`), Fictício e Em branco. Inclui um projeto de exemplo. |
| **Modelos de artigos reais** | 10 modelos que copiam linhas, rótulos e ordem das infoboxes da Wikipédia em inglês: March 23 Movement (M23), Armed Forces of Ukraine, Islamic Revolutionary Guard Corps, Red Army, Wehrmacht e seus ramos (Heer, Kriegsmarine, Luftwaffe), National Revolutionary Army e Wagner Group. Cada um pode ser criado como **só a estrutura** (campos vazios, ideal para outra organização) ou **com os dados do artigo** (retrato de 2 dez. 2026). |
| **Conteúdo** | Nome, nome nativo, imagens (URL, envio ou biblioteca; várias por linha, lado a lado), período (início/fim/"até o presente"), dissolução, país, lealdade, ramo, tipo, função, efetivo, estrutura de comando, guarnição, apelido, lema, cores, marcha, mascote, equipamento, batalhas, condecorações, honras de batalha, vários comandantes, cabeçalhos, texto livre e **qualquer campo personalizado**. Reordenar (arrastar ou setas), duplicar, ocultar, remover. |
| **Marcação wiki** | `[[Link]]`, `'''negrito'''`, `''itálico''`, listas `*`/`#`, `{{flag|BRA}}`, `{{flagicon|FRA}}`, `{{color box|#800000}}`, `{{ubl|…}}`, `{{small|…}}`, `{{start date|…}}`, `<ref>` e `[[File:…]]` do Commons. |
| **Estilo** | 8 temas (incluindo o padrão militar da Wikipédia e o modo noturno), skin Vector 2022 / clássica, largura, posição no artigo, todas as cores (fundo, borda, título, cabeçalhos, rótulos, dados, links, legendas), fonte, tamanhos, altura de linha, alinhamentos, largura da coluna de rótulos, borda/espaçamento/cantos/sombra e estilo das imagens. |
| **Biblioteca** | 59 bandeiras em SVG (países + ONU, UE, OTAN), criador de bandeiras, cocares (com criador), brasões, distintivos/emblemas e **símbolos militares OTAN (APP-6)** com afiliação, função, escalão e QG. Envio de imagens próprias. Tudo gerado localmente, sem internet. |
| **Exportação** | PNG (só a caixa, 1×–4×, fundo transparente ou branco), SVG, HTML independente com CSS embutido, Wikitexto e JSON do projeto. |
| **Wikitexto** | `{{Infobox military unit}}`, `{{Infobox national military}}`, `{{Infobox war faction}}`, `{{Ficha de unidad militar}}` (es), `{{Infobox}}` genérica (mantém os estilos) e **tabela wiki universal** (funciona em qualquer Wikipédia/idioma, com os rótulos no idioma escolhido). |
| **Fluxo** | Desfazer/refazer, novo, abrir/salvar JSON, salvamento automático no navegador, clique na prévia para editar a linha, atalhos de teclado, modo escuro, layout responsivo. |
| **Idiomas** | Português (Brasil), English, Español, Français, Русский — interface inteira **e** rótulos da infobox/wikitexto. |

---

## Estrutura de pastas

```
/
├── index.html            ← página raiz: detecta o idioma do navegador e redireciona
├── .nojekyll             ← faz o GitHub Pages servir os arquivos sem processar com Jekyll
├── pt/index.html         ← versão em português
├── en/index.html         ← versão em inglês
├── es/index.html         ← versão em espanhol
├── fr/index.html         ← versão em francês
├── ru/index.html         ← versão em russo
├── assets/
│   ├── css/app.css       ← interface do editor + página de prévia
│   ├── img/favicon.svg
│   └── js/
│       ├── i18n.js       ← TODAS as traduções (interface + rótulos da infobox)
│       ├── fields.js     ← catálogo de campos, modelos, temas, mapas de parâmetros wiki
│       ├── library.js    ← bandeiras, cocares, brasões, distintivos, símbolos OTAN (SVG)
│       ├── wikimarkup.js ← renderizador seguro de marcação wiki para a prévia
│       ├── render.js     ← HTML + CSS da infobox (usado na prévia e nas exportações)
│       ├── wikitext.js   ← geração de wikitexto
│       ├── store.js      ← imagens enviadas, desfazer/refazer, salvamento automático
│       ├── export.js     ← PNG, SVG, HTML, JSON
│       ├── articles.js   ← modelos baseados em artigos reais da Wikipédia
│       └── app.js        ← interface
└── tools/build-pages.py  ← regenera /pt/ /en/ /es/ /fr/ /ru/ e o index.html raiz
```

As cinco páginas de idioma são idênticas, exceto pelo atributo `data-lang`; toda a tradução vem de `assets/js/i18n.js`.
O seletor de idioma na barra superior leva à pasta correspondente (`../en/`, `../ru/` …) e o projeto aberto vai junto
(fica salvo no navegador).

---

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (ex.: `milbox-editor`).
2. Envie **o conteúdo desta pasta** para a raiz do repositório (o `index.html` raiz deve ficar na raiz):
   ```bash
   cd milbox
   git init
   git add .
   git commit -m "Editor de Infobox Militar"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/milbox-editor.git
   git push -u origin main
   ```
   (Ou use **Add file → Upload files** no site do GitHub e arraste todos os arquivos e pastas.)
3. No repositório: **Settings → Pages → Build and deployment → Source: “Deploy from a branch”**,
   branch **`main`**, pasta **`/ (root)`** → **Save**.
4. Em 1–2 minutos o site estará em `https://SEU-USUARIO.github.io/milbox-editor/`:
   - `…/milbox-editor/` → redireciona para o idioma do navegador (padrão: português)
   - `…/milbox-editor/pt/`, `/en/`, `/es/`, `/fr/`, `/ru/` → cada versão direto
   - `…/milbox-editor/?stay` → mostra a página de escolha de idioma sem redirecionar

Todos os caminhos são relativos, então funciona igualmente em `usuario.github.io/repositorio/`, em domínio próprio
ou em qualquer hospedagem estática (Netlify, Cloudflare Pages, servidor próprio).

### Testar localmente
Abra `pt/index.html` com dois cliques, ou sirva a pasta:
```bash
python3 -m http.server 8000   # depois acesse http://localhost:8000/
```

---

## Personalizar

- **Traduções / novo idioma:** copie o bloco `D.en` em `assets/js/i18n.js`, traduza, adicione o idioma em `LANGS`
  (no mesmo arquivo) e em `LANGS` de `tools/build-pages.py`, e rode `python3 tools/build-pages.py`.
- **Novos campos padrão:** adicione a chave em `FIELD_KEYS` (`fields.js`) e o rótulo `lbl.<chave>` em cada idioma.
- **Novos modelos:** acrescente uma função em `PRESETS` (`fields.js`) e os textos `org.*`, `orgdesc.*`, `desc.*`.
- **Novos modelos baseados em artigos:** acrescente um item em `ARTICLES` (`articles.js`) usando os atalhos
  `F` (campo), `D` (período), `H` (cabeçalho), `C`/`CL` (comandante), `I` (imagem) e `T` (texto), e o nome em `art.<id>`
  no `i18n.js`. `lk` troca o rótulo padrão de um campo (ex.: “Batalhas” exibido como “Guerras”) mantendo o mapeamento
  do wikitexto; `lsfx` acrescenta um sufixo fixo ao rótulo, como “ (1935–1945)”.
- **Novas bandeiras:** use `addFlag(...)` em `library.js` (código ISO alfa-3, o mesmo aceito por `{{flag|...}}`).
- **Rodapé:** o texto `Powered by Pantheon Team` está no HTML de cada página (gerado por `tools/build-pages.py`),
  então aparece sempre, mesmo se o JavaScript falhar.
- Ao mudar CSS/JS, aumente `VERSION` em `tools/build-pages.py` e regenere as páginas para evitar cache antigo.

---

## Observações

- **Modelos “com os dados do artigo”:** os valores vêm da Wikipédia em inglês (licença CC BY-SA 4.0) e refletem
  os artigos em 2 de dezembro de 2026 — cargos, efetivos e orçamentos mudam, então confira o artigo antes de usar.
  Se republicar o conteúdo, mantenha a atribuição à Wikipédia. Os valores ficam em inglês em todas as versões de
  idioma; os rótulos são traduzidos.
- **Imagens dos modelos de artigos:** os nomes exatos dos arquivos do Commons não foram copiados, então cada imagem
  aparece na prévia como “Espaço para imagem” com a legenda original. Envie a imagem ou informe o nome do arquivo do
  Commons. A exceção é o emblema da Wehrmacht (Balkenkreuz), gerado pela biblioteca.

- **Imagens no wikitexto:** a Wikipédia só aceita arquivos que existam no Wikimedia Commons (ou na própria wiki).
  Preencha o campo “Nome do arquivo na wiki” de cada imagem. Se a URL ficar vazia e houver um nome de arquivo,
  a prévia carrega a imagem do Commons (requer internet).
- **Imagens externas na exportação PNG/SVG:** só entram se o servidor de origem permitir CORS (o Commons permite).
  Imagens enviadas e as da biblioteca sempre entram.
- **SVG exportado:** usa `<foreignObject>` (HTML dentro do SVG). Abre perfeitamente em navegadores; editores
  vetoriais como o Inkscape podem não exibir esse conteúdo — para isso, prefira o PNG em 3× ou 4×.
- Bandeiras com emblemas complexos (Brasil, Espanha, México, Portugal etc.) são **versões simplificadas** e estão
  marcadas como tal na biblioteca.
- Parâmetros de predefinições: os mapas de `{{Infobox military unit}}`, `{{Infobox national military}}`,
  `{{Infobox war faction}}` e `{{Ficha de unidad militar}}` cobrem os parâmetros principais; linhas sem
  parâmetro equivalente vão para comentários `<!-- -->`. A **tabela wiki universal** preserva tudo.
