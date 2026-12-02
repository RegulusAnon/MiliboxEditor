/*!
 * Pantheon Military Infobox Editor — wikitext.js
 * Converts a project into wikitext:
 *   - real Wikipedia templates ({{Infobox military unit}}, {{Infobox national military}},
 *     {{Infobox war faction}}, {{Ficha de unidad militar}})
 *   - generic {{Infobox}} (Module:Infobox) keeping every style
 *   - universal wiki table — works on any MediaWiki in any language
 * Powered by Pantheon Team.
 */
(function (W) {
  'use strict';
  const R = () => W.render;

  /** Newlines → <br />, keeping list lines (* / #) on their own lines. */
  function toWikiValue(v) {
    const lines = String(v || '').replace(/\r\n?/g, '\n').split('\n').filter(l => l.trim() !== '');
    let out = '', prev = null;
    lines.forEach(line => {
      const isList = /^[*#]/.test(line);
      if (isList) out += '\n' + line;
      else if (prev === 'text') out += '<br />' + line;
      else out += (prev === 'list' ? '\n' : '') + line;
      prev = isList ? 'list' : 'text';
    });
    return out;
  }

  /** Replace "|" outside [[…]] and {{…}} (inside a template parameter or a table cell). */
  function escapePipes(s, rep) {
    let out = '', dl = 0, dt = 0;
    for (let i = 0; i < s.length; i++) {
      const two = s.substr(i, 2);
      if (two === '[[') { dl++; out += two; i++; continue; }
      if (two === ']]') { dl = Math.max(0, dl - 1); out += two; i++; continue; }
      if (two === '{{') { dt++; out += two; i++; continue; }
      if (two === '}}') { dt = Math.max(0, dt - 1); out += two; i++; continue; }
      out += (s[i] === '|' && !dl && !dt) ? rep : s[i];
    }
    return out;
  }

  /** Best-guess wiki file name for an image item. */
  function fileName(item) {
    if (item.file && item.file.trim()) return item.file.trim().replace(W.wiki.FILE_NS, '');
    const src = item.src || '';
    let m = /upload\.wikimedia\.org\/wikipedia\/[^/]+\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/i.exec(src) ||
      /\/wiki\/(?:File|Image|Ficheiro|Arquivo|Archivo|Fichier|Файл):([^?#]+)/i.exec(src) ||
      /Special:FilePath\/([^?#]+)/i.exec(src);
    if (m) { try { return decodeURIComponent(m[1]).replace(/_/g, ' '); } catch (e) { return m[1].replace(/_/g, ' '); } }
    if (/^asset:/.test(src) && W.assets) { const a = W.assets.get(src.slice(6)); if (a && a.name) return a.name; }
    if (/^data:image\/svg/.test(src)) return 'Example.svg';
    const tail = /\/([^/?#]+\.(?:png|jpe?g|gif|svg|webp))(?:[?#]|$)/i.exec(src);
    return tail ? decodeURIComponent(tail[1]) : 'Example.png';
  }
  const hasImg = (it) => !!((it.src && it.src.trim()) || (it.file && it.file.trim()));

  function fileLink(item, defW) {
    const w = +item.width || defW;
    return `[[File:${fileName(item)}|${w}px${item.alt ? '|alt=' + item.alt : ''}]]`;
  }

  function cleanComment(s) { return String(s).replace(/\n/g, ' / ').replace(/--/g, '—'); }

  /* ------------------------------------------------------------------ *
   * Real Wikipedia templates
   * ------------------------------------------------------------------ */
  function templateText(p, key) {
    const t = W.i18n.t, T = W.fields.WIKI_TEMPLATES[key];
    const params = [], used = new Set(), unmapped = [];
    const put = (k, v) => {
      if (v == null || String(v).trim() === '' || !k) return false;
      if (used.has(k)) return false;
      used.add(k); params.push([k, v]); return true;
    };
    put(T.title, p.title);
    put(T.native, p.nativeName);
    const defW = +p.style.imgWidth || 200;
    let imgN = 0, symN = 0, cmdN = 0;
    const leaders = [];

    p.rows.forEach(r => {
      if (r.hidden || r.type === 'header') return;
      const label = R().labelOf(r);
      if (r.type === 'image') {
        const items = (r.items || []).filter(hasImg);
        if (!items.length) return;
        const it = items[0];
        if (!label.trim()) {
          const slot = imgN === 0 ? T.image : imgN === 1 ? T.image2 : null;
          if (slot) {
            imgN++;
            put(slot.p, fileName(it));
            if (slot.size && it.width) put(slot.size, it.width + 'px');
            if (slot.alt) put(slot.alt, it.alt);
            put(slot.caption, (r.caption || it.caption || '').trim());
            items.slice(1).forEach(x => unmapped.push([t('rt.image'), fileLink(x, defW)]));
            return;
          }
        }
        if (T.symbols && symN < T.symbols.max) {
          const n = symN + 1;
          const k = n === 1 ? T.symbols.first : [T.symbols.p.replace('{n}', n), T.symbols.label.replace('{n}', n)];
          symN++;
          put(k[0], items.map(x => fileLink(x, +x.width || 100)).join(' '));
          put(k[1], label);
          return;
        }
        unmapped.push([label || t('rt.image'), items.map(x => fileLink(x, defW)).join(' ')]);
        return;
      }
      const value = R().rowValue(r);
      if (!String(value).trim()) return;
      if (r.type === 'text') { unmapped.push(['', value]); return; }
      if (r.type === 'commander') {
        if (T.commanders && cmdN < T.commanders.max) {
          cmdN++;
          put(T.commanders.p.replace('{n}', cmdN), value);
          if (T.commanders.label) put(T.commanders.label.replace('{n}', cmdN), label);
          else unmapped.push([label + ' (' + T.commanders.p.replace('{n}', cmdN) + ')', value]);
          return;
        }
        if (T.commanderSlots && T.commanderSlots[cmdN]) {
          const slot = T.commanderSlots[cmdN++];
          put(slot[0], value); put(slot[1], label);
          return;
        }
        if (T.commandersInto) { leaders.push(label ? `${value} (${label})` : value); return; }
        unmapped.push([label, value]);
        return;
      }
      const m = r.key && T.map[r.key];
      if (m) {
        const k = typeof m === 'string' ? m : m.p;
        if (put(k, value)) {
          if (typeof m === 'object' && m.label && ((r.label || '').trim() || r.lk)) put(m.label, label);
          return;
        }
      }
      unmapped.push([label, value]);
    });
    if (leaders.length) {
      const k = T.commandersInto;
      const idx = params.findIndex(x => x[0] === k);
      const joined = leaders.join('\n');
      if (idx >= 0) params[idx][1] += '\n' + joined; else put(k, joined);
    }

    const width = Math.max(...params.map(x => x[0].length), 4);
    let out = '{{' + T.name + '\n';
    params.forEach(([k, v]) => {
      const val = escapePipes(toWikiValue(v), '{{!}}');
      out += `| ${k.padEnd(width)} = ${val.startsWith('\n') ? val : val}\n`;
    });
    if (unmapped.length) {
      out += `<!-- ${t('wt.unmappedComment')}: -->\n`;
      unmapped.forEach(([k, v]) => { out += `<!-- ${cleanComment(k ? k + ': ' + v : v)} -->\n`; });
    }
    out += '}}';
    return { text: out, unmapped: unmapped.length };
  }

  /* ------------------------------------------------------------------ *
   * Shared style strings (generic + table)
   * ------------------------------------------------------------------ */
  function styles(s) {
    const F = W.fields.FONT_STACKS;
    const font = s.font === 'system' ? '' : (s.font === 'custom' ? s.customFont : F[s.font]);
    const j = (arr) => arr.filter(Boolean).join('; ') + ';';
    return {
      body: j([`width:${s.width}px`, `border:${s.borderWidth}px solid ${s.border}`, `border-spacing:${s.spacing}px`,
        s.boxBg ? `background:${s.boxBg}` : 'background:transparent', `color:${s.dataText}`, `padding:${s.padding}px`,
        +s.fontSize !== 88 ? `font-size:${s.fontSize}%` : '', +s.lineHeight !== 1.5 ? `line-height:${s.lineHeight}` : '',
        font ? `font-family:${font.replace(/"/g, "'")}` : '', s.radius ? `border-radius:${s.radius}px` : '',
        s.shadow ? 'box-shadow:0 3px 10px rgba(0,0,0,.2)' : '',
        s.float === 'left' ? 'float:left; clear:left; margin:0.5em 1em 0.5em 0' : s.float === 'none' ? 'float:none; margin:0.5em auto' : '']),
      above: j([s.titleBg ? `background:${s.titleBg}` : '', `color:${s.titleText}`, `text-align:${s.titleAlign}`,
        +s.titleSize !== 125 ? `font-size:${s.titleSize}%` : '']),
      header: j([s.headerBg ? `background:${s.headerBg}` : '', `color:${s.headerText}`, `text-align:${s.headerAlign}`]),
      label: j([`color:${s.labelText}`, `text-align:${s.labelAlign}`, s.labelBold ? '' : 'font-weight:normal',
        s.labelBg ? `background:${s.labelBg}` : '', +s.labelWidth ? `width:${s.labelWidth}%` : '', 'padding-right:0.6em']),
      data: j([`color:${s.dataText}`, s.dataAlign !== 'left' ? `text-align:${s.dataAlign}` : '']),
      linkNote: s.linkColor
    };
  }

  function imageRowWiki(r, s) {
    const items = (r.items || []).filter(hasImg);
    const labelled = !!R().labelOf(r).trim();
    const defW = labelled ? Math.min(+s.imgWidth || 200, 100) : (+s.imgWidth || 200);
    const n = items.length;
    let v = items.map(it => {
      const w = +it.width || (n > 1 ? Math.floor((defW - 6 * (n - 1)) / n) : defW);
      return fileLink(Object.assign({}, it, { width: w }), w) + (it.caption ? `<br /><small>${it.caption}</small>` : '');
    }).join(' ');
    if ((r.caption || '').trim()) v += `<br />${r.caption}`;
    return v;
  }

  /* ------------------------------------------------------------------ *
   * Generic {{Infobox}}
   * ------------------------------------------------------------------ */
  function genericText(p) {
    const s = p.style, st = styles(s), lines = [];
    const add = (k, v) => { if (v != null && String(v).trim() !== '') lines.push([k, v]); };
    add('bodystyle', st.body);
    add('abovestyle', st.above);
    const native = (p.nativeName || '').trim();
    add('above', (p.title || '') + (native && s.nativeInTitle ? `<br /><span style="font-size:80%; font-weight:normal;">${native}</span>` : ''));
    if (native && !s.nativeInTitle) add('subheader', native);
    add('headerstyle', st.header);
    add('labelstyle', st.label);
    add('datastyle', st.data);
    let n = 0;
    p.rows.forEach(r => {
      if (r.hidden) return;
      const label = R().labelOf(r);
      if (r.type === 'header') { if (label.trim()) add('header' + (++n), label); return; }
      if (r.type === 'image') {
        if (!(r.items || []).some(hasImg)) return;
        n++;
        if (label.trim()) add('label' + n, label);
        add('data' + n, imageRowWiki(r, s));
        return;
      }
      const v = R().rowValue(r);
      if (!String(v).trim()) return;
      n++;
      if (r.type !== 'text' && label.trim()) add('label' + n, label);
      add('data' + n, v);
    });
    const width = Math.max(...lines.map(x => x[0].length));
    return {
      text: '{{Infobox\n' + lines.map(([k, v]) => `| ${k.padEnd(width)} = ${escapePipes(toWikiValue(v), '{{!}}')}`).join('\n') + '\n}}',
      unmapped: 0
    };
  }

  /* ------------------------------------------------------------------ *
   * Universal wiki table
   * ------------------------------------------------------------------ */
  function tableText(p) {
    const s = p.style, st = styles(s), out = [];
    const cell = (v) => { const w = escapePipes(toWikiValue(v), '&#124;'); return w.startsWith('\n') ? w : ' ' + w; };
    out.push(`{| class="infobox" style="${st.body} float:${s.float === 'left' ? 'left' : s.float === 'none' ? 'none' : 'right'};"`);
    const native = (p.nativeName || '').trim();
    if ((p.title || '').trim() || native) {
      out.push('|-');
      out.push(`! colspan="2" style="${st.above} font-weight:bold; padding:0.25em;" |` + cell((p.title || '') +
        (native && s.nativeInTitle ? `<br /><span style="font-size:80%; font-weight:normal;">${native}</span>` : '')));
      if (native && !s.nativeInTitle) { out.push('|-'); out.push(`| colspan="2" style="text-align:center; font-weight:bold;" |` + cell(native)); }
    }
    p.rows.forEach(r => {
      if (r.hidden) return;
      const label = R().labelOf(r);
      if (r.type === 'header') {
        if (!label.trim()) return;
        out.push('|-'); out.push(`! colspan="2" style="${st.header}" |` + cell(label)); return;
      }
      if (r.type === 'image') {
        if (!(r.items || []).some(hasImg)) return;
        out.push('|-');
        if (label.trim()) { out.push(`! scope="row" style="${st.label}" |` + cell(label)); out.push(`| style="${st.data}" |` + cell(imageRowWiki(r, s))); }
        else out.push(`| colspan="2" style="text-align:center;" |` + cell(imageRowWiki(r, s)));
        return;
      }
      const v = R().rowValue(r);
      if (!String(v).trim()) return;
      out.push('|-');
      if (r.type === 'text' || !label.trim()) out.push(`| colspan="2" style="text-align:center; ${st.data}" |` + cell(v));
      else { out.push(`! scope="row" style="${st.label}" |` + cell(label)); out.push(`| style="${st.data}" |` + cell(v)); }
    });
    out.push('|}');
    return { text: out.join('\n'), unmapped: 0 };
  }

  /* ------------------------------------------------------------------ */
  /** Resolve "auto" into a concrete format for the project + UI language. */
  function resolveFormat(p, fmt) {
    if (fmt && fmt !== 'auto') return fmt;
    const lang = W.i18n.lang;
    const byType = W.fields.WIKI_DEFAULT[p.orgType] || 'table';
    if (lang === 'en') return byType;
    if (lang === 'es' && byType === 'unit') return 'es_unit';
    return 'table';
  }

  function generate(p, fmt) {
    const f = resolveFormat(p, fmt);
    if (f === 'generic') return Object.assign({ format: f }, genericText(p));
    if (f === 'table') return Object.assign({ format: f }, tableText(p));
    return Object.assign({ format: f }, templateText(p, f));
  }

  W.wikitext = { generate, resolveFormat, toWikiValue, escapePipes, fileName, FORMATS: ['unit', 'national', 'faction', 'es_unit', 'generic', 'table'] };
})(window.WBM = window.WBM || {});
