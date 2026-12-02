/*!
 * Pantheon Military Infobox Editor — render.js
 * Builds the infobox HTML (Wikipedia markup structure) and its CSS.
 * The same output is used by the live preview and by every export.
 * Powered by Pantheon Team.
 */
(function (W) {
  'use strict';
  const esc = (s) => W.wiki.esc(s);

  /** Resolve the effective label of a row in the current language. */
  function labelOf(row) {
    if (row.label && row.label.trim()) return row.label;
    return defaultLabelOf(row);
  }
  /**
   * Default label in the current language. `lk` overrides the label key (e.g. a "battles"
   * row shown as "Wars"); `lsfx` is a fixed suffix such as " (1935–1945)".
   */
  function defaultLabelOf(row) {
    const t = W.i18n.t;
    let base = '';
    if (row.lk) base = t('lbl.' + row.lk);
    else if (row.type === 'commander') base = t('lbl.' + (row.dl || 'commander'));
    else if (row.key) base = t('lbl.' + row.key);
    return base ? base + (row.lsfx || '') : '';
  }

  /** "1957–present" style period. */
  function datesText(row) {
    const t = W.i18n.t;
    const a = (row.start || '').trim(), b = row.present ? t('present') : (row.end || '').trim();
    if (a && b) return a + '–' + b;
    return a || b;
  }

  /** Value of any textual row. */
  function rowValue(row) {
    if (row.type === 'dates') return datesText(row);
    return row.value || '';
  }

  /** Effective image source: URL, uploaded asset or Commons file name. */
  function imageSrc(item, resolve) {
    const raw = (item.src || '').trim();
    if (raw) return resolve ? resolve(raw) : raw;
    if (item.file && item.file.trim()) return W.wiki.commonsUrl(item.file, item.width || 220);
    return '';
  }

  /* ------------------------------------------------------------------ *
   * CSS
   * ------------------------------------------------------------------ */
  function css(s, scope) {
    scope = scope || '.wbm-infobox';
    const F = W.fields.FONT_STACKS;
    const font = s.font === 'custom' ? (s.customFont || 'sans-serif').replace(/[{};<>]/g, '') : (F[s.font] || 'sans-serif');
    const px = (n) => (+n || 0) + 'px';
    const base = 14 * (+s.fontSize || 88) / 100;
    const c = (v, fb) => (v && String(v).trim()) ? String(v).replace(/[;{}<>]/g, '') : (fb || 'transparent');
    return [
      `${scope}{box-sizing:border-box;width:${px(s.width)};border:${px(s.borderWidth)} solid ${c(s.border)};border-spacing:${px(s.spacing)};border-collapse:separate;background:${c(s.boxBg)};color:${c(s.dataText, '#202122')};padding:${px(s.padding)};font-family:${font};font-size:${base.toFixed(2)}px;line-height:${+s.lineHeight || 1.5};text-align:left;margin:0;${s.radius ? `border-radius:${px(s.radius)};` : ''}${s.shadow ? 'box-shadow:0 3px 10px rgba(0,0,0,.2);' : ''}}`,
      `${scope} th,${scope} td{vertical-align:top;padding:1px 3px;font-size:100%;}`,
      `${scope} .ib-above{background:${c(s.titleBg)};color:${c(s.titleText, '#202122')};font-size:${+s.titleSize || 125}%;font-weight:bold;text-align:${s.titleAlign};padding:0.25em 0.3em;line-height:1.3;}`,
      `${scope} .ib-native{display:block;font-size:80%;font-weight:normal;margin-top:1px;}`,
      `${scope} .ib-subheader{text-align:center;font-weight:bold;font-size:105%;}`,
      `${scope} .ib-header{background:${c(s.headerBg)};color:${c(s.headerText, '#202122')};text-align:${s.headerAlign};font-weight:bold;padding:0.1em 0.3em;}`,
      `${scope} .ib-label{font-weight:${s.labelBold ? 'bold' : 'normal'};color:${c(s.labelText, '#202122')};text-align:${s.labelAlign};padding-right:0.6em;${s.labelBg ? `background:${c(s.labelBg)};` : ''}${+s.labelWidth ? `width:${+s.labelWidth}%;` : ''}}`,
      `${scope} .ib-data{text-align:${s.dataAlign};color:${c(s.dataText, '#202122')};}`,
      `${scope} .ib-full{text-align:center;}`,
      `${scope} .ib-image{text-align:center;padding:${px(s.imgPadding)};}`,
      `${scope} .ib-data.ib-imgdata{text-align:${s.dataAlign};}`,
      `${scope} .ib-figs{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:6px;}`,
      `${scope} .ib-imgdata .ib-figs{justify-content:${s.dataAlign === 'center' ? 'center' : s.dataAlign === 'right' ? 'flex-end' : 'flex-start'};}`,
      `${scope} .ib-fig{display:inline-flex;flex-direction:column;align-items:center;max-width:100%;}`,
      `${scope} .ib-fig img{max-width:100%;height:auto;vertical-align:middle;${s.imgBorder ? `border:1px solid ${c(s.imgBorderColor, '#a2a9b1')};` : ''}${s.imgBg ? `background:${c(s.imgBg)};` : ''}}`,
      `${scope} .ib-caption{color:${c(s.captionText, '#202122')};font-size:95%;line-height:1.4;padding-top:2px;text-align:center;}`,
      `${scope} .ib-missing{display:inline-block;padding:14px 10px;border:1px dashed #a2a9b1;color:#72777d;font-size:90%;}`,
      `${scope} a{color:${c(s.linkColor, '#3366cc')};text-decoration:none;}`,
      `${scope} a:hover{text-decoration:underline;}`,
      `${scope} ul,${scope} ol{margin:0 0 0 1.3em;padding:0;}`,
      `${scope} li{margin:0 0 0.1em;}`,
      `${scope} .ib-flag{border:1px solid #c8ccd1;vertical-align:middle;margin-top:-2px;}`,
      `${scope} .ib-colorbox{display:inline-block;width:1.5em;height:1em;border:1px solid #202122;vertical-align:middle;line-height:1;}`,
      `${scope} .ib-ref{font-size:80%;line-height:1;color:${c(s.linkColor, '#3366cc')};}`,
      `${scope} .ib-tpl{font-family:monospace;font-size:90%;color:#72777d;}`,
      `${scope} .ib-placeholder{color:#a2a9b1;font-style:italic;font-weight:normal;}`
    ].join('\n');
  }

  /* ------------------------------------------------------------------ *
   * HTML
   * ------------------------------------------------------------------ */
  /**
   * @param {object} p      project
   * @param {object} opts   { resolve(src) -> url, preview: bool, rowIds: bool }
   */
  function box(p, opts) {
    opts = opts || {};
    const s = p.style, t = W.i18n.t;
    const ctx = { refCounter: { n: 0 } };
    const md = (v) => W.wiki.render(v, ctx);
    const rid = (r) => (opts.rowIds ? ` data-row="${esc(r.id)}"` : '');
    let h = '<table class="wbm-infobox"><tbody>';

    // Title + native name
    const title = (p.title || '').trim(), native = (p.nativeName || '').trim();
    if (title || native || opts.preview) {
      const tHtml = title ? W.wiki.inline(title, ctx) : (opts.preview ? `<span class="ib-placeholder">${esc(t('untitled'))}</span>` : '');
      h += `<tr${opts.rowIds ? ' data-row="__title"' : ''}><th colspan="2" class="ib-above">${tHtml}` +
        (native && s.nativeInTitle ? `<span class="ib-native">${W.wiki.inline(native, ctx)}</span>` : '') + '</th></tr>';
      if (native && !s.nativeInTitle) h += `<tr${opts.rowIds ? ' data-row="__title"' : ''}><td colspan="2" class="ib-subheader">${W.wiki.inline(native, ctx)}</td></tr>`;
    }

    p.rows.forEach(r => {
      if (r.hidden) return;
      const label = labelOf(r);
      switch (r.type) {
        case 'header':
          if (label.trim()) h += `<tr${rid(r)}><th colspan="2" class="ib-header">${W.wiki.inline(label, ctx)}</th></tr>`;
          break;
        case 'text':
          if (!(r.value || '').trim() && opts.preview && opts.showEmpty) h += `<tr${rid(r)}><td colspan="2" class="ib-data ib-full"><span class="ib-placeholder">—</span></td></tr>`;
          if ((r.value || '').trim()) h += `<tr${rid(r)}><td colspan="2" class="ib-data ib-full">${md(r.value)}</td></tr>`;
          break;
        case 'image': {
          const items = (r.items || []).filter(it => imageSrc(it, opts.resolve));
          if (!items.length) {
            // Preview only: show where an image is expected
            const hintText = (r.caption || '').trim() || ((r.items || [])[0] || {}).caption || '';
            if (opts.preview && (opts.showEmpty || label.trim() || hintText)) {
              const ph = `<span class="ib-missing">${esc(t('img.slot'))}</span>` + (hintText ? `<div class="ib-caption">${W.wiki.inline(hintText, ctx)}</div>` : '');
              if (label.trim()) h += `<tr${rid(r)}><th scope="row" class="ib-label">${W.wiki.inline(label, ctx)}</th><td class="ib-data ib-imgdata">${ph}</td></tr>`;
              else h += `<tr${rid(r)}><td colspan="2" class="ib-image">${ph}</td></tr>`;
            }
            break;
          }
          const labelled = !!label.trim();
          const n = items.length;
          const defW = labelled ? Math.min(+s.imgWidth || 200, 100) : (+s.imgWidth || 200);
          const figs = items.map(it => {
            const w = +it.width || (n > 1 ? Math.floor((defW - 6 * (n - 1)) / n) : defW);
            return `<span class="ib-fig"><img src="${esc(imageSrc(it, opts.resolve))}" alt="${esc(it.alt || '')}" width="${w}" style="width:${w}px">` +
              (it.caption && it.caption.trim() ? `<span class="ib-caption">${W.wiki.inline(it.caption, ctx)}</span>` : '') + '</span>';
          }).join('');
          const cap = (r.caption || '').trim() ? `<div class="ib-caption">${W.wiki.inline(r.caption, ctx)}</div>` : '';
          if (labelled) h += `<tr${rid(r)}><th scope="row" class="ib-label">${W.wiki.inline(label, ctx)}</th><td class="ib-data ib-imgdata"><div class="ib-figs">${figs}</div>${cap}</td></tr>`;
          else h += `<tr${rid(r)}><td colspan="2" class="ib-image"><div class="ib-figs">${figs}</div>${cap}</td></tr>`;
          break;
        }
        default: { // field, commander, dates
          const v = rowValue(r);
          if (!String(v).trim()) {
            if (opts.preview && opts.showEmpty && label.trim()) h += `<tr${rid(r)}><th scope="row" class="ib-label">${W.wiki.inline(label, ctx)}</th><td class="ib-data"><span class="ib-placeholder">—</span></td></tr>`;
            break;
          }
          if (label.trim()) h += `<tr${rid(r)}><th scope="row" class="ib-label">${W.wiki.inline(label, ctx)}</th><td class="ib-data">${md(v)}</td></tr>`;
          else h += `<tr${rid(r)}><td colspan="2" class="ib-data ib-full">${md(v)}</td></tr>`;
        }
      }
    });
    h += '</tbody></table>';
    return h;
  }

  W.render = { css, box, labelOf, defaultLabelOf, datesText, rowValue, imageSrc };
})(window.WBM = window.WBM || {});
