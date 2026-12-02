/*!
 * Pantheon Military Infobox Editor — export.js
 * PNG (box only), SVG, standalone HTML, wikitext and JSON exports.
 * PNG/SVG are produced natively (SVG <foreignObject> → canvas): no library needed.
 * Powered by Pantheon Team.
 */
(function (W) {
  'use strict';

  function slug(s) {
    return (String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '')
      .replace(/[^\wЀ-ӿ]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase().slice(0, 60)) || 'infobox';
  }

  function download(filename, data, mime) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }

  function blobToDataUrl(blob) {
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
  }

  /** Turn an external image URL into a data URL (needs CORS). */
  async function inlineUrl(url) {
    if (!url || url.startsWith('data:')) return url;
    const resp = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    return blobToDataUrl(await resp.blob());
  }

  function waitImages(root) {
    const imgs = Array.from(root.querySelectorAll('img'));
    return Promise.all(imgs.map(img => (img.complete && img.naturalWidth) ? Promise.resolve() :
      new Promise(res => { img.onload = img.onerror = () => res(); setTimeout(res, 4000); })));
  }

  /**
   * Render the infobox off-screen with every image inlined, and measure it.
   * @returns {Promise<{node, css, width, height, dropped, cleanup}>}
   */
  async function prepare(project) {
    const css = W.render.css(project.style, '.wbm-infobox');
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;left:-100000px;top:0;visibility:hidden;pointer-events:none;';
    host.innerHTML = `<style>${css}</style>` + W.render.box(project, { resolve: W.assets.resolve, preview: false });
    document.body.appendChild(host);
    let dropped = 0;
    const imgs = Array.from(host.querySelectorAll('img'));
    await Promise.all(imgs.map(async img => {
      const src = img.getAttribute('src') || '';
      if (src.startsWith('data:')) return;
      try { img.setAttribute('src', await inlineUrl(src)); }
      catch (e) {
        dropped++;
        const fig = img.closest('.ib-fig') || img.closest('.ib-flagicon');
        (fig || img).remove();
      }
    }));
    await waitImages(host);
    const table = host.querySelector('table');
    const rect = table.getBoundingClientRect();
    return {
      node: table, css, dropped,
      width: Math.ceil(rect.width), height: Math.ceil(rect.height),
      cleanup: () => host.remove()
    };
  }

  /** Build an SVG document that wraps the infobox HTML in <foreignObject>. */
  async function svgString(project, opts) {
    opts = opts || {};
    const prep = await prepare(project);
    try {
      const xhtml = new XMLSerializer().serializeToString(prep.node);
      const safeCss = prep.css.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const bg = opts.background && opts.background !== 'transparent' ? `<rect width="100%" height="100%" fill="${opts.background}"/>` : '';
      const w = prep.width, h = prep.height;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
        `<title>${W.library.xml(project.title || 'Infobox')}</title>${bg}` +
        `<foreignObject x="0" y="0" width="${w}" height="${h}">` +
        `<div xmlns="http://www.w3.org/1999/xhtml" style="margin:0;padding:0;width:${w}px;height:${h}px;"><style>${safeCss}</style>${xhtml}</div>` +
        `</foreignObject></svg>`;
      return { svg, width: w, height: h, dropped: prep.dropped };
    } finally { prep.cleanup(); }
  }

  function loadImage(src) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('SVG render failed')); i.src = src; });
  }

  /** PNG of the box only. */
  async function png(project, opts) {
    opts = opts || {};
    const scale = Math.max(1, Math.min(4, +opts.scale || 2));
    const out = await svgString(project, { background: opts.background });
    const img = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(out.svg));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(out.width * scale); canvas.height = Math.round(out.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    if (opts.background && opts.background !== 'transparent') { ctx.fillStyle = opts.background; ctx.fillRect(0, 0, out.width, out.height); }
    ctx.drawImage(img, 0, 0, out.width, out.height);
    // Safari sometimes needs a second paint for nested images
    await new Promise(r => setTimeout(r, 60));
    ctx.clearRect(0, 0, out.width, out.height);
    if (opts.background && opts.background !== 'transparent') ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(img, 0, 0, out.width, out.height);
    const blob = await new Promise((res, rej) => canvas.toBlob(b => (b ? res(b) : rej(new Error('canvas.toBlob'))), 'image/png'));
    return { blob, dropped: out.dropped, width: canvas.width, height: canvas.height };
  }

  /** Standalone HTML page (images from uploads are embedded). */
  function html(project) {
    const lang = (W.i18n.LANGS.find(l => l.code === W.i18n.lang) || {}).html || 'en';
    const title = W.wiki.esc(project.title || 'Infobox');
    return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<!-- Generated with the Pantheon Military Infobox Editor — Powered by Pantheon Team -->
<style>
body{margin:24px;background:#ffffff;color:#202122;font-family:sans-serif;}
${W.render.css(project.style, '.wbm-infobox')}
</style>
</head>
<body>
${W.render.box(project, { resolve: W.assets.resolve })}
</body>
</html>
`;
  }

  /** Project JSON, including the uploaded images it uses. */
  function json(project) {
    const out = Object.assign({}, project, { assets: W.assets.usedBy(project), savedAt: new Date().toISOString() });
    return JSON.stringify(out, null, 2);
  }

  W.exporter = { slug, download, svgString, png, html, json };
})(window.WBM = window.WBM || {});
