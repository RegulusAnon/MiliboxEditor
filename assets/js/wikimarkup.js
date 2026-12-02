/*!
 * Pantheon Military Infobox Editor — wikimarkup.js
 * A small, safe subset of MediaWiki markup rendered to HTML for the preview.
 * Everything is HTML-escaped first; only whitelisted constructs become markup.
 * Powered by Pantheon Team.
 */
(function (W) {
  'use strict';

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const FILE_NS = /^(file|image|arquivo|ficheiro|imagem|archivo|imagen|fichier|файл|изображение)\s*:/i;
  const CAT_NS = /^(category|categoria|categoría|catégorie|категория)\s*:/i;

  /** Commons URL for a bare file name (used when an image has no URL but has a wiki file name). */
  function commonsUrl(file, width) {
    const name = String(file).replace(FILE_NS, '').trim().replace(/ /g, '_');
    if (!name) return '';
    return 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(name) + (width ? '?width=' + Math.round(width * 2) : '');
  }

  /** Split template/link parameters on "|" while respecting nested [[ ]] and {{ }}. */
  function splitParams(s) {
    const out = []; let depthL = 0, depthT = 0, cur = '';
    for (let i = 0; i < s.length; i++) {
      const two = s.substr(i, 2);
      if (two === '[[') { depthL++; cur += two; i++; continue; }
      if (two === ']]') { depthL = Math.max(0, depthL - 1); cur += two; i++; continue; }
      if (two === '{{') { depthT++; cur += two; i++; continue; }
      if (two === '}}') { depthT = Math.max(0, depthT - 1); cur += two; i++; continue; }
      if (s[i] === '|' && !depthL && !depthT) { out.push(cur); cur = ''; continue; }
      cur += s[i];
    }
    out.push(cur);
    return out;
  }

  /** Allow a few harmless CSS properties inside <span style="...">. */
  function safeStyle(css) {
    return String(css).split(';').map(d => d.trim()).filter(d => {
      if (!d || /url\s*\(|expression|javascript:|\\|@import|behavior/i.test(d)) return false;
      return /^(color|background(-color)?|font-(size|weight|style|family|variant)|text-(decoration|transform|align)|border(-[a-z]+)?|padding|margin|white-space|letter-spacing|vertical-align|display)\s*:/i.test(d);
    }).join(';');
  }

  /* ------------------------------------------------------------------ */
  function Renderer(ctx) {
    this.ctx = ctx || {};
    this.slots = [];
    this.refN = ctx && ctx.refCounter ? ctx.refCounter : { n: 0 };
  }
  Renderer.prototype.slot = function (html) { this.slots.push(html); return '\u0001' + (this.slots.length - 1) + '\u0002'; };
  Renderer.prototype.restore = function (s) {
    let prev;
    do { prev = s; s = s.replace(/\u0001(\d+)\u0002/g, (m, i) => this.slots[+i]); } while (s !== prev);
    return s;
  };

  /** Render one template call (inner text without the braces). */
  Renderer.prototype.template = function (inner) {
    const parts = splitParams(inner);
    const name = parts[0].trim().toLowerCase().replace(/_/g, ' ');
    const args = parts.slice(1);
    const pos = args.filter(a => !/^\s*[\w-]+\s*=/.test(a)).map(a => a.trim());
    const named = {}; args.forEach(a => { const m = /^\s*([\w-]+)\s*=([\s\S]*)$/.exec(a); if (m) named[m[1].toLowerCase()] = m[2].trim(); });
    const lib = W.library, lang = (W.i18n && W.i18n.lang) || 'en';
    const inl = (s) => this.inline(s);
    const flagImg = (f) => `<span class="ib-flagicon"><img src="${f.src}" alt="" width="23" class="ib-flag" style="width:23px;height:auto"></span>`;

    switch (name) {
      case '!': return '|';
      case '=': return '=';
      case 'nbsp': case '\\': return '&nbsp;';
      case 'ndash': case 'snd': case 'spaced ndash': return '&nbsp;– ';
      case 'mdash': return '—';
      case 'small': return `<small>${inl(pos[0] || '')}</small>`;
      case 'big': case 'large': return `<span style="font-size:120%">${inl(pos[0] || '')}</span>`;
      case 'nowrap': case 'nobr': return `<span style="white-space:nowrap">${inl(pos[0] || '')}</span>`;
      case 'lang': case 'langx': return `<span lang="${esc(pos[0] || '')}">${inl(pos[1] || '')}</span>`;
      case 'native name': case 'native phrase': return `<i lang="${esc(pos[0] || '')}">${inl(pos[1] || '')}</i>`;
      case 'ubl': case 'unbulleted list': case 'plainlist': case 'plain list':
        return pos.filter(Boolean).map(inl).join('<br>');
      case 'hlist': return pos.filter(Boolean).map(inl).join(' · ');
      case 'bulleted list': case 'blist': return '<ul>' + pos.filter(Boolean).map(a => '<li>' + inl(a) + '</li>').join('') + '</ul>';
      case 'color box': case 'colour box': case 'colorbox': {
        const c = safeStyle('background:' + (pos[0] || '#ccc'));
        return `<span class="ib-colorbox" style="${c}">&nbsp;</span>${pos[1] ? '&nbsp;' + inl(pos[1]) : ''}`;
      }
      case 'start date': case 'end date': case 'start date and age': case 'birth date': {
        const [y, m, d] = pos.map(n => parseInt(n, 10));
        if (!y) return '';
        try {
          const opts = d ? { year: 'numeric', month: 'long', day: 'numeric' } : m ? { year: 'numeric', month: 'long' } : { year: 'numeric' };
          return esc(new Intl.DateTimeFormat(lang, opts).format(new Date(Date.UTC(y, (m || 1) - 1, d || 1))).replace(/ г\.$/, ''));
        } catch (e) { return esc(pos.join('-')); }
      }
      case 'flag': case 'flagcountry': case 'flagu': case 'flag country': case 'army': case 'navy': case 'air force': {
        const f = lib && lib.findFlag(pos[0]);
        if (!f) return `<span class="ib-tpl">{{${esc(inner)}}}</span>`;
        return flagImg(f) + '&nbsp;<a href="#" class="ib-link" title="' + esc(lib.flagName(f, lang)) + '">' + esc(lib.flagName(f, lang)) + '</a>';
      }
      case 'flagicon': case 'flagdeco': case 'flag icon': {
        const f = lib && lib.findFlag(pos[0]);
        return f ? flagImg(f) : `<span class="ib-tpl">{{${esc(inner)}}}</span>`;
      }
      case 'url': {
        const u = pos[0] || ''; const href = /^https?:\/\//.test(u) ? u : 'https://' + u;
        return `<a class="ib-ext" href="${esc(href)}" target="_blank" rel="noopener nofollow">${esc(pos[1] || u.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>`;
      }
      case 'efn': case 'sfn': case 'refn': case 'r': this.refN.n++; return `<sup class="ib-ref">[${this.refN.n}]</sup>`;
      case 'citation needed': case 'cn': case 'fact': return '<sup class="ib-ref"><i>[?]</i></sup>';
      default:
        return `<span class="ib-tpl" title="Template">{{${esc(inner)}}}</span>`;
    }
  };

  /** Inline markup (no lists). Returns HTML. */
  Renderer.prototype.inline = function (src) {
    let s = String(src == null ? '' : src);
    // <ref>…</ref> and <ref …/> → footnote markers
    s = s.replace(/<ref\b[^>]*\/>/gi, () => this.slot(`<sup class="ib-ref">[${++this.refN.n}]</sup>`));
    s = s.replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi, () => this.slot(`<sup class="ib-ref">[${++this.refN.n}]</sup>`));
    s = s.replace(/<!--[\s\S]*?-->/g, '');
    // Templates — innermost first
    let guard = 0;
    while (/\{\{[^{}]*\}\}/.test(s) && guard++ < 200) {
      s = s.replace(/\{\{([^{}]*)\}\}/g, (m, inner) => this.slot(this.template(inner)));
    }
    // Wiki links (before escaping so we can split safely)
    s = s.replace(/\[\[([^\[\]]+)\]\]([a-zà-ÿа-яё]*)/gi, (m, inner, trail) => {
      const parts = splitParams(inner);
      const target = parts[0].trim();
      if (CAT_NS.test(target)) return '';
      if (FILE_NS.test(target)) {
        let width = 0, alt = '';
        parts.slice(1).forEach(p => { const px = /^(\d+)(?:x\d+)?px$/.exec(p.trim()); if (px) width = +px[1]; const a = /^alt=(.*)$/.exec(p.trim()); if (a) alt = a[1]; });
        const url = commonsUrl(target, width || 220);
        return this.slot(`<img src="${esc(url)}" alt="${esc(alt)}" class="ib-commons" style="${width ? 'width:' + width + 'px;' : ''}max-width:100%;height:auto;vertical-align:middle">`);
      }
      let text = parts.length > 1 ? parts.slice(1).join('|') : target.replace(/^:/, '');
      if (parts.length > 1 && text.trim() === '') text = target.replace(/\s*\([^)]*\)\s*$/, '').replace(/^[^:]+:/, '');
      return this.slot(`<a href="#" class="ib-link" title="${esc(target.replace(/^:/, ''))}">${this.inline(text)}${esc(trail)}</a>`);
    });
    // External links
    s = s.replace(/\[(https?:\/\/[^\s\]]+)(?:\s+([^\]]*))?\]/g, (m, url, text) => {
      const label = text ? this.inline(text) : `[${++this.refN.ext || (this.refN.ext = 1)}]`;
      return this.slot(`<a class="ib-ext" href="${esc(url)}" target="_blank" rel="noopener nofollow">${label}</a>`);
    });
    s = esc(s);
    // Whitelisted inline HTML tags
    s = s.replace(/&lt;br\s*\/?&gt;/gi, '<br>');
    s = s.replace(/&lt;(\/?)(small|big|sup|sub|s|u|b|i|em|strong|code|del|ins|abbr)&gt;/gi, '<$1$2>');
    s = s.replace(/&lt;span style=&quot;([^&]*?)&quot;&gt;/gi, (m, css) => `<span style="${esc(safeStyle(css.replace(/&amp;/g, '&')))}">`);
    s = s.replace(/&lt;\/span&gt;/gi, '</span>');
    // Bold / italic
    s = s.replace(/'''''(.+?)'''''/g, '<b><i>$1</i></b>')
      .replace(/'''(.+?)'''/g, '<b>$1</b>')
      .replace(/''(.+?)''/g, '<i>$1</i>');
    return this.restore(s);
  };

  /** Block markup: lines, bullet/numbered lists. Newlines become <br>. */
  Renderer.prototype.block = function (src) {
    const lines = String(src == null ? '' : src).replace(/\r\n?/g, '\n').split('\n');
    const out = []; let list = null, textBuf = [];
    const flushText = () => { if (textBuf.length) { out.push(textBuf.join('<br>')); textBuf = []; } };
    const flushList = () => { if (list) { out.push(`<${list.tag}>` + list.items.map(i => `<li${i.depth > 1 ? ` style="margin-left:${(i.depth - 1) * 1.2}em"` : ''}>${i.html}</li>`).join('') + `</${list.tag}>`); list = null; } };
    lines.forEach(line => {
      const m = /^([*#]+)\s*(.*)$/.exec(line);
      if (m) {
        flushText();
        const tag = m[1][0] === '*' ? 'ul' : 'ol';
        if (!list || list.tag !== tag) { flushList(); list = { tag, items: [] }; }
        list.items.push({ depth: m[1].length, html: this.inline(m[2]) });
      } else {
        flushList();
        if (line.trim() !== '' || textBuf.length) textBuf.push(this.inline(line));
      }
    });
    flushList(); flushText();
    return out.join('');
  };

  W.wiki = {
    esc, splitParams, commonsUrl, FILE_NS,
    /** Render block-level wiki markup to safe HTML. */
    render(src, ctx) { return new Renderer(ctx).block(src); },
    /** Render inline wiki markup (titles). */
    inline(src, ctx) { return new Renderer(ctx).inline(src); }
  };
})(window.WBM = window.WBM || {});
