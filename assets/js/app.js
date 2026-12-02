/*!
 * Pantheon Military Infobox Editor — app.js
 * User interface: toolbar, content / style / library / wikitext panes,
 * live preview, modals, keyboard shortcuts, autosave.
 * Powered by Pantheon Team.
 */
(function (W) {
  'use strict';
  const t = (k, v) => W.i18n.t(k, v);
  const Fd = W.fields, Lib = W.library;
  const esc = (s) => W.wiki.esc(s);

  /* ================================================================== *
   * State
   * ================================================================== */
  let P = null;                         // current project
  const hist = new W.History(150);
  const ui = {
    tab: 'content', libTab: 'flags', libSel: null, flagQuery: '',
    target: null,                       // {rowId, itemId}: image slot waiting for a library pick
    lastField: null,                    // {id, start, end}: where library flags get inserted
    zoom: 1, context: true, showEmpty: false, exportScale: 2, exportBg: 'transparent', dragId: null,
    b: {                                // library builder settings
      flag: { pattern: 'h3', c1: '#1f3f8f', c2: '#ffffff', c3: '#b22222', charge: 'star', chargeColor: '#d4a017', chargeSize: 34, chargePos: 'center' },
      roundel: { rings: 3, c1: '#1f3f8f', c2: '#ffffff', c3: '#b22222', c4: '#d4a017', charge: 'none', chargeColor: '#ffffff' },
      shield: { division: 'chevron', c1: '#1f3f8f', c2: '#d4a017', charge: 'swords', chargeColor: '#ffffff', chargeSize: 46, border: '#1a1a1a' },
      patch: { shape: 'shield', bg: '#4b5320', border: '#d4a017', text: '1', textColor: '#ffffff', charge: 'star', chargeColor: '#d4a017' },
      nato: { affiliation: 'friend', fn: 'infantry', echelon: 'battalion', designation: '', hq: false, mono: false }
    }
  };
  const $ = (sel, root) => (root || document).querySelector(sel);

  /* ================================================================== *
   * Tiny DOM helper & icons
   * ================================================================== */
  function h(tag, attrs) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'value' || k === 'checked' || k === 'selected' || k === 'disabled' || k === 'multiple') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (let i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(x => append(el, x)); return; }
    el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  const ICONS = {
    new: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M12 12v6M9 15h6',
    open: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    save: 'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 3v6h8M7 21v-7h10v7',
    undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3', redo: 'M15 14l5-5-5-5M20 9H9a5 5 0 0 0 0 10h3',
    export: 'M12 3v12M7 10l5 5 5-5M5 21h14', help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z', globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
    eye: 'M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    eyeOff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c7 0 11 7 11 7a18 18 0 0 1-3.2 4.2M6.6 6.6A18 18 0 0 0 1 12s4 7 11 7a10 10 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2',
    copy: 'M8 8h12v12H8zM16 8V4H4v12h4', up: 'M12 19V5M5 12l7-7 7 7', down: 'M12 5v14M19 12l-7 7-7-7',
    trash: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14', grip: 'M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01',
    plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', x: 'M6 6l12 12M18 6L6 18', image: 'M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
    upload: 'M12 21V9M7 14l5-5 5 5M5 3h14', book: 'M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM20 17H6',
    link: 'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1',
    list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
    check: 'M5 12l5 5L20 7', br: 'M20 6v6a3 3 0 0 1-3 3H5M9 11l-4 4 4 4', ref: 'M7 4h6M10 4v8M5 16h14M8 20h8'
  };
  function icon(name, size) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', size || 16); s.setAttribute('height', size || 16);
    s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'ico');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', ICONS[name] || ''); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', name === 'grip' ? '3' : '2'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
    s.appendChild(p); return s;
  }
  const iconBtn = (name, title, onclick, extra) => h('button', Object.assign({ type: 'button', class: 'icon-btn', title, 'aria-label': title, onclick }, extra || {}), icon(name));

  /* ================================================================== *
   * Change pipeline: mutate → history → autosave → preview
   * ================================================================== */
  let previewQueued = false, saveTimer = null;
  function schedulePreview() {
    if (previewQueued) return;
    previewQueued = true;
    requestAnimationFrame(() => { previewQueued = false; renderPreview(); if (ui.tab === 'wikitext') updateWikitext(); });
  }
  function autosave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { if (W.storage.saveProject(P) === 'full') toast(t('msg.storage'), 'warn', 6000); }, 500);
  }
  function commit(key) { hist.push(P, key); updateUndo(); autosave(); schedulePreview(); }
  function mutate(fn, key, rerender) { fn(P); commit(key); if (rerender) renderPane(); }
  function replaceProject(np, keepHistory) {
    P = Fd.normalize(np);
    if (keepHistory) hist.push(P); else hist.reset(P);
    ui.target = null; ui.lastField = null;
    updateUndo(); autosave(); renderPane(); renderPreview();
  }
  function undo() { const s = hist.undo(); if (s) { P = s; afterTimeTravel(); } }
  function redo() { const s = hist.redo(); if (s) { P = s; afterTimeTravel(); } }
  function afterTimeTravel() { updateUndo(); autosave(); renderPane(); renderPreview(); }
  function updateUndo() {
    const u = $('#btn-undo'), r = $('#btn-redo');
    if (u) u.disabled = !hist.canUndo();
    if (r) r.disabled = !hist.canRedo();
  }
  const findRow = (id) => P.rows.find(r => r.id === id);

  /* ================================================================== *
   * Toasts & modals
   * ================================================================== */
  function toast(msg, kind, ms) {
    const box = $('#toasts');
    const el = h('div', { class: 'toast ' + (kind || ''), role: 'status' }, msg);
    box.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, ms || 2600);
  }
  function modal(title, body, footer, cls) {
    closeModal();
    const close = () => closeModal();
    const dlg = h('div', { class: 'modal ' + (cls || ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('div', { class: 'modal-head' }, h('h2', null, title), iconBtn('x', t('close'), close)),
      h('div', { class: 'modal-body' }, body),
      footer ? h('div', { class: 'modal-foot' }, footer) : null);
    const back = h('div', { class: 'modal-back', onclick: (e) => { if (e.target === back) close(); } }, dlg);
    $('#modal-root').appendChild(back);
    const f = dlg.querySelector('button.primary, input, select, button');
    if (f) setTimeout(() => f.focus(), 30);
    return dlg;
  }
  function closeModal() { $('#modal-root').innerHTML = ''; }

  /* ================================================================== *
   * Shell
   * ================================================================== */
  function buildShell() {
    const app = $('#app');
    app.innerHTML = '';
    const langSel = h('select', { class: 'lang-select', title: t('tb.lang'), 'aria-label': t('tb.lang'), onchange: (e) => switchLang(e.target.value) },
      W.i18n.LANGS.map(l => h('option', { value: l.code, selected: l.code === W.i18n.lang }, l.name)));
    const tb = (id, ic, label, tip, fn) => h('button', { type: 'button', id, class: 'tb-btn', title: tip, onclick: fn }, icon(ic, 17), h('span', null, label));
    app.appendChild(h('header', { class: 'topbar' },
      h('div', { class: 'brand' },
        h('span', { class: 'logo', html: '<svg viewBox="0 0 40 46" width="30" height="34" aria-hidden="true"><path d="M3 3h34v19c0 12-8 19-17 22C11 41 3 34 3 22z" fill="#1f3f8f" stroke="#d4a017" stroke-width="3"/><polygon points="20,9 23.3,18.6 33.4,18.7 25.3,24.7 28.3,34.3 20,28.5 11.7,34.3 14.7,24.7 6.6,18.7 16.7,18.6" fill="#d4a017"/></svg>' }),
        h('div', null, h('h1', null, t('app.name')), h('p', null, t('app.tagline')))),
      h('nav', { class: 'toolbar', 'aria-label': 'Toolbar' },
        tb('btn-new', 'new', t('tb.new'), t('tip.new'), openNewModal),
        tb('btn-open', 'open', t('tb.open'), t('tip.open'), () => $('#file-open').click()),
        tb('btn-save', 'save', t('tb.save'), t('tip.save'), saveJson),
        h('span', { class: 'tb-sep' }),
        tb('btn-undo', 'undo', t('tb.undo'), t('tip.undo'), undo),
        tb('btn-redo', 'redo', t('tb.redo'), t('tip.redo'), redo),
        h('span', { class: 'tb-sep' }),
        h('button', { type: 'button', id: 'btn-export', class: 'tb-btn primary', title: t('tip.export'), onclick: openExportModal }, icon('export', 17), h('span', null, t('tb.export'))),
        h('span', { class: 'tb-sep' }),
        h('label', { class: 'lang-wrap' }, icon('globe', 16), langSel),
        iconBtn('moon', t('tb.dark'), toggleDark, { id: 'btn-dark' }),
        iconBtn('help', t('tb.help'), openHelp, { id: 'btn-help' }))));

    const tabs = ['content', 'style', 'library', 'wikitext'];
    app.appendChild(h('main', { class: 'workspace' },
      h('aside', { class: 'editor', 'aria-label': t('tab.content') },
        h('div', { class: 'tabs', role: 'tablist' }, tabs.map(k => h('button', {
          type: 'button', role: 'tab', class: 'tab' + (ui.tab === k ? ' active' : ''), 'data-tab': k,
          'aria-selected': ui.tab === k ? 'true' : 'false', onclick: () => setTab(k)
        }, t('tab.' + k)))),
        h('div', { class: 'pane', id: 'pane' })),
      h('section', { class: 'preview', 'aria-label': t('pv.title') },
        h('div', { class: 'preview-bar' },
          h('strong', null, t('pv.title')),
          h('div', { class: 'pv-tools' },
            h('label', { class: 'chk' }, h('input', { type: 'checkbox', id: 'chk-empty', checked: ui.showEmpty, onchange: (e) => { ui.showEmpty = e.target.checked; W.storage.setPref('showEmpty', ui.showEmpty); renderPreview(); } }), t('pv.showEmpty')),
            h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: ui.context, onchange: (e) => { ui.context = e.target.checked; W.storage.setPref('context', ui.context); renderPreview(); } }), t('pv.context')),
            h('span', { class: 'zoom' },
              iconBtn('minus', t('pv.zoom') + ' −', () => setZoom(ui.zoom - 0.1)),
              h('span', { id: 'zoom-val' }, Math.round(ui.zoom * 100) + '%'),
              iconBtn('plus', t('pv.zoom') + ' +', () => setZoom(ui.zoom + 0.1))))),
        h('div', { class: 'preview-scroll', id: 'preview-scroll' },
          h('style', { id: 'infobox-style' }),
          h('div', { class: 'wiki-page', id: 'wiki-page', onclick: onPreviewClick })),
        h('p', { class: 'pv-hint' }, t('pv.clickHint')))));

    app.appendChild(h('input', { type: 'file', id: 'file-open', accept: '.json,application/json', hidden: true, onchange: onOpenFile }));
  }

  function setTab(k) {
    ui.tab = k;
    document.querySelectorAll('.tab').forEach(b => { const on = b.dataset.tab === k; b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    renderPane();
  }
  function setZoom(z) {
    ui.zoom = Math.max(0.5, Math.min(2, Math.round(z * 10) / 10));
    $('#zoom-val').textContent = Math.round(ui.zoom * 100) + '%';
    $('#wiki-page').style.zoom = ui.zoom;
    W.storage.setPref('zoom', ui.zoom);
  }
  function setShowEmpty(on) {
    ui.showEmpty = !!on; W.storage.setPref('showEmpty', ui.showEmpty);
    const c = $('#chk-empty'); if (c) c.checked = ui.showEmpty;
    renderPreview();
  }
  function toggleDark() {
    const dark = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    W.storage.setPref('dark', dark);
  }
  function switchLang(code) {
    W.storage.saveProject(P);
    const file = location.protocol === 'file:' ? 'index.html' : '';
    location.href = '../' + code + '/' + file;
  }

  /* ================================================================== *
   * Preview
   * ================================================================== */
  function renderPreview() {
    $('#infobox-style').textContent = W.render.css(P.style, '.wiki-page .wbm-infobox');
    const page = $('#wiki-page');
    const box = W.render.box(P, { resolve: W.assets.resolve, preview: true, rowIds: true, showEmpty: ui.showEmpty });
    page.className = 'wiki-page skin-' + P.style.skin + ' float-' + P.style.float + (ui.context ? '' : ' bare') + (P.style.theme === 'night' ? ' night' : '');
    page.style.zoom = ui.zoom;
    if (!ui.context) { page.innerHTML = box; return; }
    const name = (P.title || '').trim() || t('untitled');
    const sentence = t('pv.sentence', { name: `<b>${W.wiki.inline(name)}</b>`, desc: esc(t('desc.' + P.orgType)) });
    const bars = (n, seed) => Array.from({ length: n }, (_, i) => `<span class="ph" style="width:${[96, 88, 92, 79, 94, 85, 60][(i + seed) % 7]}%"></span>`).join('');
    page.innerHTML =
      `<div class="wiki-title">${W.wiki.inline(name)}</div>` +
      `<div class="wiki-tagline">${esc(t('pv.tagline'))}</div>` +
      (P.status === 'fictional' ? `<div class="wiki-hatnote">${esc(t('pv.fictional'))}</div>` : '') +
      `<div class="wiki-body">${box}<p>${sentence}</p><div class="ph-block">${bars(6, 0)}</div><div class="ph-block">${bars(5, 3)}</div><div class="ph-block">${bars(7, 1)}</div></div>`;
  }
  function onPreviewClick(e) {
    const a = e.target.closest('a');
    if (a && a.getAttribute('href') === '#') e.preventDefault();
    const tr = e.target.closest('[data-row]');
    if (!tr) return;
    focusRow(tr.getAttribute('data-row'));
  }
  function focusRow(id) {
    if (ui.tab !== 'content') setTab('content');
    requestAnimationFrame(() => {
      const el = id === '__title' ? $('#f-title') : document.querySelector(`.row-card[data-id="${CSS.escape(id)}"]`);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const card = el.closest('.row-card') || el;
      card.classList.add('flash'); setTimeout(() => card.classList.remove('flash'), 1200);
      const f = id === '__title' ? el : el.querySelector('textarea, input[type=text]');
      if (f) f.focus({ preventScroll: true });
    });
  }

  /* ================================================================== *
   * Panes
   * ================================================================== */
  function renderPane() {
    const pane = $('#pane');
    const scroll = pane.scrollTop;
    pane.innerHTML = '';
    if (ui.tab === 'content') append(pane, paneContent());
    else if (ui.tab === 'style') append(pane, paneStyle());
    else if (ui.tab === 'library') append(pane, paneLibrary());
    else append(pane, paneWikitext());
    pane.scrollTop = scroll;
  }

  /* ---------- small form builders ---------- */
  const field = (label, control, hint, cls) => h('label', { class: 'field ' + (cls || '') }, h('span', { class: 'field-label' }, label), control, hint ? h('small', { class: 'hint' }, hint) : null);
  const section = (title, ...children) => h('section', { class: 'card' }, h('h3', null, title), ...children);
  function select(options, value, onchange, attrs) {
    return h('select', Object.assign({ onchange: (e) => onchange(e.target.value) }, attrs || {}),
      options.map(o => Array.isArray(o) ? h('option', { value: o[0], selected: String(o[0]) === String(value) }, o[1]) : h('option', { value: o, selected: o === value }, o)));
  }
  /** Track caret position of value inputs so library flags can be inserted later. */
  function trackCaret(el, id) {
    const upd = () => { ui.lastField = { id, start: el.selectionStart, end: el.selectionEnd }; };
    ['focus', 'keyup', 'click', 'select', 'input'].forEach(ev => el.addEventListener(ev, upd));
    el.dataset.fieldId = id;
  }
  function autosize(el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight + 2, 420) + 'px'; }
  function textInput(value, oninput, attrs) {
    return h('input', Object.assign({ type: 'text', value: value || '', oninput: (e) => oninput(e.target.value) }, attrs || {}));
  }
  function textArea(value, oninput, attrs) {
    const ta = h('textarea', Object.assign({ rows: 1, value: value || '', spellcheck: 'true' }, attrs || {}));
    ta.addEventListener('input', () => { autosize(ta); oninput(ta.value); });
    requestAnimationFrame(() => autosize(ta));
    return ta;
  }
  /** Mini formatting toolbar for a textarea. */
  function fmtBar(ta) {
    const fire = () => ta.dispatchEvent(new Event('input', { bubbles: true }));
    const wrap = (a, b, ph) => {
      const s = ta.selectionStart, e = ta.selectionEnd; const sel = ta.value.slice(s, e) || ph;
      ta.setRangeText(a + sel + b, s, e, 'end');
      ta.setSelectionRange(s + a.length, s + a.length + sel.length); ta.focus(); fire();
    };
    const list = () => {
      const s = ta.selectionStart, e = ta.selectionEnd;
      const ls = ta.value.lastIndexOf('\n', s - 1) + 1;
      const block = ta.value.slice(ls, e) || 'item';
      const out = block.split('\n').map(l => l.startsWith('* ') ? l : '* ' + l).join('\n');
      ta.setRangeText(out, ls, Math.max(e, ls), 'end'); ta.focus(); fire();
    };
    const b = (ic, label, fn, txt) => h('button', { type: 'button', class: 'fmt-btn', title: label, 'aria-label': label, onmousedown: (e) => e.preventDefault(), onclick: fn }, txt ? h('b', null, txt) : icon(ic, 14));
    return h('div', { class: 'fmt-bar' },
      b(null, t('fmt.bold'), () => wrap("'''", "'''", ''), 'B'),
      b(null, t('fmt.italic'), () => wrap("''", "''", ''), 'I'),
      b('link', t('fmt.link'), () => wrap('[[', ']]', '')),
      b('list', t('fmt.list'), list),
      b('br', t('fmt.br'), () => wrap('', '<br>', '')),
      b('ref', t('fmt.ref'), () => wrap('<ref>', '</ref>', '')),
      b('flag', t('fmt.flag'), () => { ui.lastField = { id: ta.dataset.fieldId, start: ta.selectionStart, end: ta.selectionEnd }; ui.libTab = 'flags'; setTab('library'); }));
  }

  /* ---------------------------- Content ----------------------------- */
  function paneContent() {
    const general = section(t('sec.general'),
      h('div', { class: 'grid2' },
        field(t('f.orgType'), select(Fd.ORG_TYPES.map(k => [k, t('org.' + k)]), P.orgType, v => mutate(p => { p.orgType = v; }, null))),
        field(t('f.status'), select(['current', 'historical', 'fictional'].map(k => [k, t('status.' + k)]), P.status, v => mutate(p => { p.status = v; }, null)))),
      field(t('f.title'), (() => { const i = textInput(P.title, v => { P.title = v; commit('title'); }, { id: 'f-title' }); trackCaret(i, '__title'); return i; })()),
      field(t('f.nativeName'), (() => { const i = textInput(P.nativeName, v => { P.nativeName = v; commit('native'); }, { id: 'f-native' }); trackCaret(i, '__native'); return i; })()));

    const list = h('div', { class: 'rows', id: 'rows' });
    if (!P.rows.length) list.appendChild(h('p', { class: 'empty' }, t('row.empty')));
    P.rows.forEach((r, i) => list.appendChild(rowCard(r, i)));

    const used = new Set(P.rows.map(r => r.key).filter(Boolean));
    const fieldPicker = h('select', {
      class: 'add-field', 'aria-label': t('add.field'),
      onchange: (e) => { const k = e.target.value; if (!k) return; addRow(k === 'dates' ? Fd.mk.dates() : Fd.mk.field(k)); }
    }, h('option', { value: '' }, t('add.field')),
    Fd.FIELD_KEYS.map(k => [k, t('lbl.' + k)]).sort((a, b) => a[1].localeCompare(b[1], W.i18n.lang))
      .map(([k, l]) => h('option', { value: k }, (used.has(k) ? '✓ ' : '') + l)));
    const addBtn = (label, fn) => h('button', { type: 'button', class: 'btn small', onclick: fn }, icon('plus', 13), label);
    const adder = h('div', { class: 'adder' }, fieldPicker,
      addBtn(t('add.custom'), () => addRow(Fd.mk.field(null))),
      addBtn(t('add.header'), () => addRow(Fd.mk.header(null, ''))),
      addBtn(t('add.image'), () => addRow(Fd.mk.image(null))),
      addBtn(t('add.text'), () => addRow(Fd.mk.text())),
      addBtn(t('add.commander'), () => addRow(Fd.mk.commander('commander'))),
      addBtn(t('add.dates'), () => addRow(Fd.mk.dates())));
    return [general, section(t('sec.rows'), h('p', { class: 'hint' }, t('row.emptyHint')), list, adder)];
  }

  function addRow(row) {
    mutate(p => { p.rows.push(row); }, null, true);
    focusRow(row.id);
  }

  function rowCard(r, idx) {
    const typeKey = r.type === 'field' && !r.key ? 'custom' : r.type;
    const head = h('span', { class: 'row-title' }, W.render.labelOf(r) || t('rt.' + typeKey));
    const setTitle = () => { head.textContent = W.render.labelOf(r) || t('rt.' + typeKey); };
    const upd = (fn, key) => { fn(r); commit(r.id + ':' + key); };
    const card = h('div', { class: 'row-card t-' + r.type + (r.hidden ? ' is-hidden' : ''), 'data-id': r.id });

    const grip = h('span', { class: 'grip', title: t('row.drag'), onmousedown: () => { card.draggable = true; }, ontouchstart: () => { card.draggable = true; } }, icon('grip', 14));
    card.addEventListener('dragstart', (e) => { ui.dragId = r.id; card.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', r.id); } catch (er) { /* */ } });
    card.addEventListener('dragend', () => { card.draggable = false; card.classList.remove('dragging'); document.querySelectorAll('.drop-before,.drop-after').forEach(x => x.classList.remove('drop-before', 'drop-after')); ui.dragId = null; });
    card.addEventListener('dragover', (e) => {
      if (!ui.dragId || ui.dragId === r.id) return;
      e.preventDefault();
      const rc = card.getBoundingClientRect(); const after = e.clientY > rc.top + rc.height / 2;
      card.classList.toggle('drop-after', after); card.classList.toggle('drop-before', !after);
    });
    card.addEventListener('dragleave', () => card.classList.remove('drop-before', 'drop-after'));
    card.addEventListener('drop', (e) => {
      e.preventDefault();
      const from = ui.dragId; if (!from || from === r.id) return;
      const after = card.classList.contains('drop-after');
      mutate(p => {
        const fi = p.rows.findIndex(x => x.id === from); const [moved] = p.rows.splice(fi, 1);
        let ti = p.rows.findIndex(x => x.id === r.id); if (after) ti++;
        p.rows.splice(ti, 0, moved);
      }, null, true);
    });

    const move = (d) => mutate(p => { const i = p.rows.indexOf(findRowIn(p, r.id)); const j = i + d; if (j < 0 || j >= p.rows.length) return; const [x] = p.rows.splice(i, 1); p.rows.splice(j, 0, x); }, null, true);
    const actions = h('div', { class: 'row-actions' },
      iconBtn(r.hidden ? 'eyeOff' : 'eye', r.hidden ? t('row.show') : t('row.hide'), () => mutate(p => { findRowIn(p, r.id).hidden = !r.hidden; }, null, true)),
      iconBtn('copy', t('row.duplicate'), () => mutate(p => { const i = p.rows.findIndex(x => x.id === r.id); const c = JSON.parse(JSON.stringify(r)); c.id = Fd.uid(); (c.items || []).forEach(it => { it.id = Fd.uid('i'); }); p.rows.splice(i + 1, 0, c); }, null, true)),
      iconBtn('up', t('row.up'), () => move(-1), { disabled: idx === 0 }),
      iconBtn('down', t('row.down'), () => move(1), { disabled: idx === P.rows.length - 1 }),
      iconBtn('trash', t('row.remove'), () => mutate(p => { p.rows = p.rows.filter(x => x.id !== r.id); }, null, true), { class: 'icon-btn danger' }));
    card.appendChild(h('div', { class: 'row-head' }, grip, h('span', { class: 'badge b-' + typeKey }, t('rt.' + typeKey)), head, actions));

    const body = h('div', { class: 'row-body' });
    const labelInput = (placeholder) => textInput(r.label, v => { r.label = v; setTitle(); upd(() => {}, 'label'); }, { placeholder, 'aria-label': t('row.label') });

    if (r.type === 'header') {
      body.appendChild(field(t('row.headerText'), labelInput(r.key ? t('row.defaultLabel', { label: W.render.defaultLabelOf(r) }) : t('row.headerText'))));
    } else if (r.type === 'text') {
      const ta = textArea(r.value, v => upd(x => { x.value = v; }, 'value'), { placeholder: t('row.textValue'), 'aria-label': t('row.textValue') });
      trackCaret(ta, r.id);
      body.appendChild(h('div', { class: 'val' }, fmtBar(ta), ta));
    } else if (r.type === 'dates') {
      const presentChk = h('input', { type: 'checkbox', checked: !!r.present });
      const endIn = textInput(r.end, v => upd(x => { x.end = v; }, 'end'), { disabled: !!r.present, 'aria-label': t('dates.end') });
      presentChk.addEventListener('change', () => { r.present = presentChk.checked; endIn.disabled = r.present; commit(null); });
      body.appendChild(h('div', { class: 'grid-lv' },
        field(t('row.label'), labelInput(t('row.defaultLabel', { label: W.render.defaultLabelOf(r) || t('lbl.dates') }))),
        h('div', { class: 'grid3' },
          field(t('dates.start'), textInput(r.start, v => upd(x => { x.start = v; }, 'start'), { placeholder: '1942' })),
          field(t('dates.end'), endIn),
          h('label', { class: 'chk present' }, presentChk, t('dates.present')))));
    } else if (r.type === 'image') {
      body.appendChild(imageEditor(r, labelInput));
    } else { // field / commander
      const ph = r.key || r.type === 'commander' ? t('row.defaultLabel', { label: W.render.defaultLabelOf(r) }) : t('row.customLabel');
      const lab = h('div', { class: 'lab' }, labelInput(ph));
      if (r.type === 'commander') {
        lab.appendChild(select(Fd.COMMANDER_LABELS.map(k => [k, t('lbl.' + k)]), r.dl || 'commander',
          v => { r.dl = v; setTitle(); commit(null); renderPane(); }, { class: 'dl-select', title: t('row.labelPreset'), 'aria-label': t('row.labelPreset') }));
      }
      const ta = textArea(r.value, v => upd(x => { x.value = v; }, 'value'), { placeholder: t('row.value'), 'aria-label': t('row.value') });
      trackCaret(ta, r.id);
      body.appendChild(h('div', { class: 'grid-lv' }, lab, h('div', { class: 'val' }, fmtBar(ta), ta)));
    }
    card.appendChild(body);
    return card;
  }
  const findRowIn = (p, id) => p.rows.find(x => x.id === id);

  /* ---------- image row editor ---------- */
  function imageEditor(r, labelInput) {
    const wrap = h('div', { class: 'img-editor' });
    wrap.appendChild(field(t('img.labelOpt'), labelInput(r.key ? t('row.defaultLabel', { label: W.render.defaultLabelOf(r) }) : t('img.labelOpt'))));
    (r.items || []).forEach((it) => {
      const src = W.render.imageSrc(it, W.assets.resolve);
      const thumb = h('div', { class: 'thumb' }, src ? h('img', { src, alt: '' }) : h('span', null, t('img.none')));
      const refreshThumb = () => { const s = W.render.imageSrc(it, W.assets.resolve); thumb.innerHTML = ''; append(thumb, s ? h('img', { src: s, alt: '' }) : h('span', null, t('img.none'))); };
      const upd = (fn, key) => { fn(it); commit(r.id + ':' + it.id + ':' + key); };
      const fileIn = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: (e) => { const f = e.target.files[0]; if (f) readUpload(f).then(id => { it.src = 'asset:' + id; if (!it.file) it.file = f.name; commit(null); renderPane(); }).catch(() => toast(t('msg.uploadFail', { name: f.name }), 'warn')); } });
      const urlIn = textInput(/^asset:|^data:/.test(it.src) ? '' : it.src, v => { upd(x => { x.src = v.trim(); }, 'src'); refreshThumb(); },
        { placeholder: /^asset:/.test(it.src) ? '⟨' + ((W.assets.get(it.src.slice(6)) || {}).name || 'upload') + '⟩' : (/^data:/.test(it.src) ? '⟨' + t('lib.flags').toLowerCase() + ' / SVG⟩' : 'https://…'), 'aria-label': t('img.url') });
      const item = h('div', { class: 'img-item' + (ui.target && ui.target.itemId === it.id ? ' targeted' : '') },
        thumb,
        h('div', { class: 'img-fields' },
          h('div', { class: 'img-src' }, urlIn,
            h('button', { type: 'button', class: 'btn small', onclick: () => fileIn.click() }, icon('upload', 13), t('img.upload')),
            h('button', { type: 'button', class: 'btn small', onclick: () => { ui.target = { rowId: r.id, itemId: it.id }; setTab('library'); toast(t('img.pickTarget')); } }, icon('book', 13), t('img.fromLib')),
            fileIn),
          h('div', { class: 'grid3' },
            field(t('img.width'), h('input', { type: 'number', min: 10, max: 1000, value: it.width || '', placeholder: t('img.auto'), oninput: (e) => upd(x => { x.width = +e.target.value || 0; }, 'w') })),
            field(t('img.file'), textInput(it.file, v => { upd(x => { x.file = v; }, 'file'); if (!it.src) refreshThumb(); }, { placeholder: 'File.svg', title: t('img.fileHint') }), null, 'span2')),
          h('div', { class: 'grid2' },
            field(t('img.caption'), textInput(it.caption, v => upd(x => { x.caption = v; }, 'cap'))),
            field(t('img.alt'), textInput(it.alt, v => upd(x => { x.alt = v; }, 'alt'))))),
        r.items.length > 1 ? iconBtn('x', t('img.removeItem'), () => mutate(p => { const rr = findRowIn(p, r.id); rr.items = rr.items.filter(x => x.id !== it.id); }, null, true), { class: 'icon-btn danger' }) : null);
      wrap.appendChild(item);
    });
    wrap.appendChild(h('div', { class: 'img-row-foot' },
      h('button', { type: 'button', class: 'btn small', onclick: () => mutate(p => { findRowIn(p, r.id).items.push(Fd.imageItem()); }, null, true) }, icon('plus', 13), t('img.addItem')),
      field(t('img.rowCaption'), textInput(r.caption, v => { r.caption = v; commit(r.id + ':caption'); }))));
    return wrap;
  }

  /** Read an uploaded image (downscaling very large rasters) → asset id. */
  function readUpload(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onerror = reject;
      fr.onload = () => {
        const data = fr.result;
        if (/svg|gif/.test(file.type)) { resolve(W.assets.add(file.name, data)); return; }
        const img = new Image();
        img.onload = () => {
          const max = 1600, k = Math.min(1, max / Math.max(img.width, img.height));
          if (k >= 1) { resolve(W.assets.add(file.name, data)); return; }
          const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resolve(W.assets.add(file.name, c.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.9)));
        };
        img.onerror = reject;
        img.src = data;
      };
      fr.readAsDataURL(file);
    });
  }

  /* ----------------------------- Style ------------------------------ */
  function paneStyle() {
    const s = P.style;
    const set = (k, v, rerender) => { P.style[k] = v; commit('style.' + k); if (rerender) renderPane(); };
    const range = (k, min, max, step) => {
      const num = h('input', { type: 'number', min, max, step: step || 1, value: s[k], class: 'num' });
      const rg = h('input', { type: 'range', min, max, step: step || 1, value: s[k] });
      rg.addEventListener('input', () => { num.value = rg.value; set(k, +rg.value); });
      num.addEventListener('input', () => { if (num.value !== '') { rg.value = num.value; set(k, +num.value); } });
      return h('div', { class: 'range' }, rg, num);
    };
    const color = (k, nullable) => {
      const val = s[k] || '';
      const isHex = /^#[0-9a-f]{6}$/i.test(val);
      const picker = h('input', { type: 'color', value: isHex ? val : '#ffffff', disabled: nullable && !val });
      const text = h('input', { type: 'text', class: 'hex', value: val, placeholder: nullable ? t('st.none') : '#000000', spellcheck: 'false' });
      picker.addEventListener('input', () => { text.value = picker.value; if (none) none.checked = false; set(k, picker.value); });
      text.addEventListener('input', () => { const v = text.value.trim(); if (/^#[0-9a-f]{6}$/i.test(v)) picker.value = v; if (none) none.checked = !v; picker.disabled = !!(nullable && !v); set(k, v); });
      let none = null;
      if (nullable) {
        none = h('input', { type: 'checkbox', checked: !val, title: t('st.none') });
        none.addEventListener('change', () => { if (none.checked) { text.value = ''; picker.disabled = true; set(k, ''); } else { picker.disabled = false; text.value = picker.value; set(k, picker.value); } });
      }
      return h('div', { class: 'color' }, picker, text, nullable ? h('label', { class: 'chk mini' }, none, t('st.none')) : null);
    };
    const check = (k, label) => h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: !!s[k], onchange: (e) => set(k, e.target.checked) }), label);
    const align = (k, withJustify) => select(['left', 'center', 'right'].concat(withJustify ? ['justify'] : []).map(a => [a, t('al.' + a)]), s[k], v => set(k, v));

    const themes = h('div', { class: 'themes' }, Object.keys(Fd.THEMES).map(k => {
      const th = Fd.THEMES[k];
      return h('button', {
        type: 'button', class: 'theme' + (s.theme === k ? ' active' : ''), title: t('theme.' + k),
        onclick: () => mutate(p => { Object.assign(p.style, Fd.THEMES[k], { theme: k }); if (!Fd.THEMES[k].linkColor) p.style.linkColor = Fd.SKIN_LINK[p.style.skin]; }, null, true)
      },
      h('span', { class: 'sw', style: { background: th.boxBg, borderColor: th.border } },
        h('span', { style: { background: th.titleBg || th.boxBg } }), h('span', { style: { background: th.headerBg } }), h('span', { style: { background: th.boxBg } })),
      h('span', { class: 'tn' }, t('theme.' + k)));
    }));
    const skin = h('div', { class: 'seg' }, ['vector2022', 'classic'].map(k => h('button', {
      type: 'button', class: s.skin === k ? 'active' : '',
      onclick: () => mutate(p => {
        const prev = Fd.SKIN_LINK[p.style.skin];
        p.style.skin = k;
        if (!p.style.linkColor || p.style.linkColor === prev) p.style.linkColor = Fd.SKIN_LINK[k];
      }, null, true)
    }, t('skin.' + k))));

    return [
      section(t('st.themes'), themes, field(t('st.skin'), skin)),
      section(t('st.layout'),
        field(t('st.width'), range('width', 160, 640)),
        field(t('st.float'), select(['right', 'left', 'none'].map(k => [k, t('float.' + k)]), s.float, v => set('float', v)))),
      section(t('st.colors'), h('div', { class: 'colors' },
        [['boxBg', 1], ['border'], ['titleBg', 1], ['titleText'], ['headerBg', 1], ['headerText'], ['labelBg', 1], ['labelText'],
          ['dataText'], ['linkColor'], ['captionText']].map(([k, n]) => field(t('st.' + k), color(k, !!n))))),
      section(t('st.typography'),
        field(t('st.font'), select(Object.keys(Fd.FONT_STACKS).concat('custom').map(k => [k, t('font.' + k)]), s.font, v => set('font', v, true))),
        s.font === 'custom' ? field(t('st.customFont'), textInput(s.customFont, v => set('customFont', v), { placeholder: '"Noto Sans", Arial, sans-serif' })) : null,
        field(t('st.fontSize'), range('fontSize', 60, 150)),
        field(t('st.titleSize'), range('titleSize', 80, 220)),
        field(t('st.lineHeight'), range('lineHeight', 1, 2.4, 0.05)),
        check('labelBold', t('st.labelBold')), check('nativeInTitle', t('st.nativeInTitle'))),
      section(t('st.align'), h('div', { class: 'grid2' },
        field(t('st.titleAlign'), align('titleAlign')), field(t('st.headerAlign'), align('headerAlign')),
        field(t('st.labelAlign'), align('labelAlign')), field(t('st.dataAlign'), align('dataAlign', true))),
        field(t('st.labelWidth'), range('labelWidth', 0, 70))),
      section(t('st.box'),
        field(t('st.borderWidth'), range('borderWidth', 0, 8)), field(t('st.spacing'), range('spacing', 0, 12)),
        field(t('st.padding'), range('padding', 0, 20)), field(t('st.radius'), range('radius', 0, 24)), check('shadow', t('st.shadow'))),
      section(t('st.images'),
        field(t('st.imgWidth'), range('imgWidth', 40, 560)), check('imgBorder', t('st.imgBorder')),
        field(t('st.imgBorderColor'), color('imgBorderColor')), field(t('st.imgBg'), color('imgBg', true)),
        field(t('st.imgPadding'), range('imgPadding', 0, 20))),
      h('button', { type: 'button', class: 'btn', onclick: () => { mutate(p => { p.style = Object.assign({}, Fd.DEFAULT_STYLE); }, null, true); toast(t('msg.reset')); } }, t('st.reset'))
    ];
  }

  /* ---------------------------- Library ----------------------------- */
  function paneLibrary() {
    const tabs = ['flags', 'flagMaker', 'roundels', 'shield', 'patch', 'nato', 'uploads'];
    const sub = h('div', { class: 'subtabs' }, tabs.map(k => h('button', {
      type: 'button', class: ui.libTab === k ? 'active' : '', onclick: () => { ui.libTab = k; ui.libSel = null; renderPane(); }
    }, t('lib.' + k))));
    const body = h('div', { class: 'lib-body' });
    const bar = h('div', { class: 'lib-actions', id: 'lib-actions' });
    const builder = {
      flagMaker: () => builderUI('flag', [
        ['pattern', Lib.FLAG_PATTERNS.map(k => [k, t('pat.' + k)])], ['c1', 'color'], ['c2', 'color'], ['c3', 'color'],
        ['charge', Lib.CHARGE_KEYS.map(k => [k, t('ch.' + k)])], ['chargeColor', 'color'], ['chargeSize', [10, 70]],
        ['chargePos', [['center', t('pos.center')], ['hoist', t('pos.hoist')]]]], Lib.makeFlag, 'flagMaker'),
      shield: () => builderUI('shield', [
        ['division', Lib.DIVISIONS.map(k => [k, t('div.' + k)])], ['c1', 'color'], ['c2', 'color'],
        ['charge', Lib.CHARGE_KEYS.map(k => [k, t('ch.' + k)])], ['chargeColor', 'color'], ['chargeSize', [16, 80]], ['border', 'color']], Lib.makeShield, 'shield'),
      patch: () => builderUI('patch', [
        ['shape', Lib.PATCH_SHAPES.map(k => [k, t('shape.' + k)])], ['bg', 'color'], ['border', 'color'], ['text', 'text'], ['textColor', 'color'],
        ['charge', Lib.CHARGE_KEYS.map(k => [k, t('ch.' + k)])], ['chargeColor', 'color']], Lib.makePatch, 'patch'),
      nato: () => builderUI('nato', [
        ['affiliation', Lib.AFFILIATIONS.map(k => [k, t('aff.' + k)])], ['fn', Lib.NATO_FUNCTIONS.map(k => [k, t('fn.' + k)])],
        ['echelon', Lib.ECHELONS.map(k => [k, t('ech.' + k)])], ['designation', 'text'], ['hq', 'bool'], ['mono', 'bool']], Lib.makeNato, 'nato')
    };
    if (ui.libTab === 'flags') body.appendChild(flagsUI());
    else if (ui.libTab === 'roundels') body.appendChild(roundelsUI());
    else if (ui.libTab === 'uploads') body.appendChild(uploadsUI());
    else body.appendChild(builder[ui.libTab]());
    requestAnimationFrame(renderLibActions);
    return [sub, body, bar];
  }

  function tile(item, active) {
    return h('button', {
      type: 'button', class: 'tile' + (active ? ' active' : ''), title: item.name,
      onclick: (e) => {
        ui.libSel = item;
        document.querySelectorAll('.tile.active').forEach(x => x.classList.remove('active'));
        e.currentTarget.classList.add('active');
        renderLibActions();
      }
    }, h('span', { class: 'tile-img' }, h('img', { src: item.thumb || item.src, alt: '', loading: 'lazy' })), h('span', { class: 'tile-name' }, item.name, item.simp ? h('em', null, ' (' + t('lib.simplified') + ')') : null));
  }

  function flagsUI() {
    const lang = W.i18n.lang;
    const items = Lib.FLAGS.map(f => ({ kind: 'flag', flag: f, src: f.src, name: Lib.flagName(f, lang), file: Lib.flagFile(f), simp: f.simp }))
      .sort((a, b) => a.name.localeCompare(b.name, lang));
    const grid = h('div', { class: 'tiles flags' });
    const fill = () => {
      grid.innerHTML = '';
      const q = ui.flagQuery.trim().toLowerCase();
      items.filter(i => !q || i.name.toLowerCase().includes(q) || i.flag.code.toLowerCase().includes(q))
        .forEach(i => grid.appendChild(tile(i, ui.libSel && ui.libSel.flag === i.flag)));
    };
    fill();
    return h('div', null, h('input', { type: 'search', class: 'search', placeholder: t('lib.search'), value: ui.flagQuery, oninput: (e) => { ui.flagQuery = e.target.value; fill(); } }), grid);
  }

  function roundelsUI() {
    const lang = W.i18n.lang;
    const grid = h('div', { class: 'tiles' }, Lib.ROUNDELS.map(r => tile({
      kind: 'roundel', src: r.src, name: r.id.length === 2 ? (Lib.regionName(r.id, lang) || r.id) : t('rd.' + r.id), file: ''
    }, ui.libSel && ui.libSel.src === r.src)));
    return h('div', null, grid, h('h4', { class: 'lib-h' }, t('lib.custom')),
      builderUI('roundel', [['rings', [[2, '2'], [3, '3'], [4, '4']]], ['c1', 'color'], ['c2', 'color'], ['c3', 'color'], ['c4', 'color'],
        ['charge', Lib.CHARGE_KEYS.map(k => [k, t('ch.' + k)])], ['chargeColor', 'color']], Lib.makeRoundel, 'roundelCustom', true));
  }

  /** Generic builder UI: controls on the left, live preview on the right. */
  function builderUI(key, controls, make, kind, noAutoSelect) {
    const st = ui.b[key];
    const prevBox = h('div', { class: 'b-preview' });
    const labelFor = (k) => ({
      pattern: t('lib.pattern'), division: t('lib.division'), shape: t('lib.shape'), charge: t('lib.charge'),
      chargeColor: t('lib.chargeColor'), chargeSize: t('lib.chargeSize'), chargePos: t('lib.chargePos'), border: t('lib.borderColor'),
      bg: t('lib.background'), text: t('lib.text'), textColor: t('lib.textColor'), rings: t('lib.rings'),
      affiliation: t('nato.affiliation'), fn: t('nato.function'), echelon: t('nato.echelon'), designation: t('nato.designation'),
      hq: t('nato.hq'), mono: t('nato.mono')
    }[k] || t('lib.color', { n: k.replace(/\D/g, '') }));
    const refresh = (pick) => {
      const svg = make(st);
      const src = Lib.toDataUrl(svg);
      prevBox.innerHTML = ''; prevBox.appendChild(h('img', { src, alt: '' }));
      const item = { kind, src, name: t('lib.' + (key === 'flag' ? 'flagMaker' : key === 'roundel' ? 'roundels' : key)), file: '' };
      if (pick || (ui.libSel && ui.libSel.kind === kind)) { ui.libSel = item; renderLibActions(); }
    };
    prevBox.addEventListener('click', () => refresh(true));
    const ctrls = h('div', { class: 'b-controls' }, controls.map(([k, type]) => {
      let c;
      if (type === 'color') {
        c = h('input', { type: 'color', value: st[k], oninput: (e) => { st[k] = e.target.value; refresh(true); } });
      } else if (type === 'text') {
        c = h('input', { type: 'text', value: st[k] || '', maxlength: 24, oninput: (e) => { st[k] = e.target.value; refresh(true); } });
      } else if (type === 'bool') {
        return h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: !!st[k], onchange: (e) => { st[k] = e.target.checked; refresh(true); } }), labelFor(k));
      } else if (Array.isArray(type) && typeof type[0] === 'number') {
        c = h('input', { type: 'range', min: type[0], max: type[1], value: st[k], oninput: (e) => { st[k] = +e.target.value; refresh(true); } });
      } else {
        c = select(type, st[k], v => { st[k] = isNaN(+v) || v === '' ? v : (typeof st[k] === 'number' ? +v : v); refresh(true); });
      }
      return field(labelFor(k), c, null, type === 'color' ? 'f-color' : '');
    }));
    refresh(!noAutoSelect);
    return h('div', { class: 'builder' }, ctrls, prevBox);
  }

  function uploadsUI() {
    const input = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: async (e) => {
      for (const f of Array.from(e.target.files)) { try { await readUpload(f); } catch (er) { toast(t('msg.uploadFail', { name: f.name }), 'warn'); } }
      autosave(); renderPane();
    } });
    const list = W.assets.list();
    const grid = h('div', { class: 'tiles' }, list.map(a => {
      const item = { kind: 'upload', src: 'asset:' + a.id, thumb: a.src, name: a.name, file: a.name, assetId: a.id };
      const tl = tile(item, ui.libSel && ui.libSel.assetId === a.id);
      return h('div', { class: 'tile-wrap' }, tl, iconBtn('trash', t('lib.delete'), () => { W.assets.remove(a.id); if (ui.libSel && ui.libSel.assetId === a.id) ui.libSel = null; autosave(); renderPane(); renderPreview(); }, { class: 'icon-btn danger tile-del' }));
    }));
    return h('div', null,
      h('button', { type: 'button', class: 'btn primary', onclick: () => input.click() }, icon('upload', 15), t('lib.uploadBtn')), input,
      h('p', { class: 'hint' }, t('lib.uploadHint')),
      list.length ? grid : h('p', { class: 'empty' }, t('lib.empty')));
  }

  /** Sticky action bar at the bottom of the library. */
  function renderLibActions() {
    const bar = $('#lib-actions');
    if (!bar) return;
    bar.innerHTML = '';
    const sel = ui.libSel;
    if (!sel) { bar.appendChild(h('span', { class: 'hint' }, t('lib.pickFirst'))); return; }
    const imgItem = () => ({ src: sel.src, file: sel.file || '', alt: sel.kind === 'flag' ? sel.name : '' });
    const btn = (label, fn, primary) => h('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), onclick: fn }, label);
    bar.appendChild(h('div', { class: 'sel' }, h('img', { src: sel.thumb || W.assets.resolve(sel.src), alt: '' }), h('span', null, t('lib.selected') + ' ', h('b', null, sel.name))));
    const btns = h('div', { class: 'sel-btns' });
    if (ui.target) btns.appendChild(btn(t('lib.useTarget'), () => useInTarget(imgItem()), true));
    btns.appendChild(btn(t('lib.useMain'), () => useAsMain(imgItem()), !ui.target));
    btns.appendChild(btn(t('lib.addRow'), () => addImageRow(imgItem())));
    if (sel.kind === 'flag') {
      const arg = Lib.flagTemplateArg(sel.flag);
      btns.appendChild(btn(t('lib.insertFlag'), () => insertText(`{{flag|${arg}}}`)));
      btns.appendChild(btn(t('lib.insertFlagicon'), () => insertText(`{{flagicon|${arg}}}`)));
    }
    bar.appendChild(btns);
  }

  function useAsMain(item) {
    mutate(p => {
      let row = p.rows.find(r => r.type === 'image' && !W.render.labelOf(r).trim());
      if (!row) { row = Fd.mk.image(null); p.rows.unshift(row); }
      Object.assign(row.items[0], item);
    }, null);
    toast(t('msg.added'));
  }
  function addImageRow(item) {
    const row = Fd.mk.image(null, item.src, { file: item.file, alt: item.alt });
    mutate(p => { p.rows.push(row); }, null);
    toast(t('msg.added'));
  }
  function useInTarget(item) {
    const tg = ui.target; ui.target = null;
    mutate(p => { const r = findRowIn(p, tg.rowId); const it = r && r.items.find(x => x.id === tg.itemId); if (it) Object.assign(it, item); }, null);
    setTab('content'); focusRow(tg.rowId);
  }
  /** Insert text where the caret was in the last focused value field. */
  function insertText(text) {
    const lf = ui.lastField;
    if (!lf) { toast(t('msg.noField'), 'warn'); return; }
    const get = () => lf.id === '__title' ? P.title : lf.id === '__native' ? P.nativeName : (findRow(lf.id) || {}).value;
    const cur = get();
    if (cur == null) { toast(t('msg.noField'), 'warn'); return; }
    const s = Math.min(lf.start == null ? cur.length : lf.start, cur.length), e = Math.min(lf.end == null ? s : lf.end, cur.length);
    const next = cur.slice(0, s) + text + cur.slice(e);
    mutate(p => {
      if (lf.id === '__title') p.title = next; else if (lf.id === '__native') p.nativeName = next; else findRowIn(p, lf.id).value = next;
    }, null);
    lf.start = lf.end = s + text.length;
    toast(t('msg.inserted') + ': ' + text);
  }

  /* ---------------------------- Wikitext ---------------------------- */
  function paneWikitext() {
    const auto = W.wikitext.resolveFormat(P, 'auto');
    const opts = [['auto', t('wt.auto', { fmt: t('wt.tpl.' + auto).split(' — ')[0] })]].concat(W.wikitext.FORMATS.map(f => [f, t('wt.tpl.' + f)]));
    const out = h('textarea', { id: 'wt-out', class: 'code', readonly: true, spellcheck: 'false', 'aria-label': t('tab.wikitext') });
    const note = h('div', { id: 'wt-note' });
    const pane = [
      section(t('tab.wikitext'),
        field(t('wt.format'), select(opts, P.wikiFormat || 'auto', v => { mutate(p => { p.wikiFormat = v; }, null); updateWikitext(); })),
        out,
        h('div', { class: 'btn-row' },
          h('button', { type: 'button', class: 'btn primary', onclick: copyWikitext }, icon('copy', 15), t('wt.copy')),
          h('button', { type: 'button', class: 'btn', onclick: () => W.exporter.download(W.exporter.slug(P.title) + '.wiki.txt', $('#wt-out').value) }, icon('export', 15), t('wt.download'))),
        note,
        h('p', { class: 'hint' }, t('wt.imgNote')),
        h('p', { class: 'hint' }, t('wt.flagNote')))
    ];
    requestAnimationFrame(updateWikitext);
    return pane;
  }
  function updateWikitext() {
    const out = $('#wt-out'); if (!out) return;
    const res = W.wikitext.generate(P, P.wikiFormat || 'auto');
    out.value = res.text;
    out.style.height = Math.min(560, Math.max(200, res.text.split('\n').length * 17 + 20)) + 'px';
    const note = $('#wt-note');
    note.innerHTML = '';
    if (res.unmapped) note.appendChild(h('p', { class: 'note warn' }, t('wt.unmapped', { n: res.unmapped })));
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((res, rej) => {
      const ta = h('textarea', { value: text, style: { position: 'fixed', left: '-9999px' } });
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? res() : rej(new Error('copy')); } catch (e) { rej(e); } finally { ta.remove(); }
    });
  }
  function copyWikitext() { copyText($('#wt-out').value).then(() => toast(t('wt.copied'))).catch(() => { $('#wt-out').select(); }); }

  /* ================================================================== *
   * Modals: new, export, help
   * ================================================================== */
  function openNewModal() {
    let chosen = P.orgType || 'unit';
    const grid = h('div', { class: 'tpl-grid', role: 'radiogroup' }, Fd.ORG_TYPES.map(k => h('button', {
      type: 'button', role: 'radio', class: 'tpl' + (k === chosen ? ' active' : ''), 'aria-checked': k === chosen ? 'true' : 'false',
      onclick: (e) => { chosen = k; grid.querySelectorAll('.tpl').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-checked', 'false'); }); e.currentTarget.classList.add('active'); e.currentTarget.setAttribute('aria-checked', 'true'); },
      ondblclick: () => create()
    }, h('b', null, t('org.' + k)), h('small', null, t('orgdesc.' + k)))));
    const create = () => {
      const np = Fd.newProject(chosen);
      np.style = Object.assign({}, P.style);
      closeModal(); replaceProject(np, true); setTab('content');
    };
    const fromArticle = (id, withData) => {
      closeModal(); replaceProject(W.articles.build(id, withData), true);
      if (!withData) setShowEmpty(true);
      setTab('content');
    };
    const dateFmt = (() => { try { return new Intl.DateTimeFormat(W.i18n.lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(W.articles.SNAPSHOT + 'T12:00:00Z')); } catch (e) { return W.articles.SNAPSHOT; } })();
    const arts = h('div', { class: 'art-grid' }, W.articles.ARTICLES.map(a => h('div', { class: 'art' + (a.parent ? ' child' : '') },
      h('div', { class: 'art-head' },
        h('b', null, t('art.' + a.id)),
        h('a', { href: a.url, target: '_blank', rel: 'noopener', class: 'icon-btn', title: t('new.openArticle'), 'aria-label': t('new.openArticle') }, icon('link', 14))),
      h('small', null, t('org.' + a.orgType) + ' · ' + a.years),
      h('div', { class: 'art-btns' },
        h('button', { type: 'button', class: 'btn small', onclick: () => fromArticle(a.id, false) }, t('new.structure')),
        h('button', { type: 'button', class: 'btn small primary', onclick: () => fromArticle(a.id, true) }, t('new.withData'))))));
    modal(t('new.title'), [h('p', { class: 'hint' }, t('new.pick')), grid,
      h('h4', { class: 'lib-h' }, t('new.articles')), h('p', { class: 'hint' }, t('new.articlesHint', { date: dateFmt })), arts,
      h('p', { class: 'hint' }, t('new.undoHint'))], [
      h('button', { type: 'button', class: 'btn', onclick: () => { closeModal(); replaceProject(demoProject(), true); setTab('content'); } }, t('new.example')),
      h('span', { class: 'grow' }),
      h('button', { type: 'button', class: 'btn', onclick: closeModal }, t('new.cancel')),
      h('button', { type: 'button', class: 'btn primary', onclick: create }, t('new.create'))
    ], 'wide');
  }

  function openExportModal() {
    const name = W.exporter.slug(P.title);
    const run = async (btn, fn) => {
      const old = btn.innerHTML; btn.disabled = true; btn.textContent = t('ex.working');
      try { await fn(); } catch (e) { console.error(e); toast(t('ex.fail', { msg: e.message || e }), 'warn', 6000); }
      finally { btn.disabled = false; btn.innerHTML = old; }
    };
    const warnDropped = (n) => { if (n) toast(t('ex.cors', { n }), 'warn', 7000); };
    const bgSel = select([['transparent', t('ex.bgTransparent')], ['#ffffff', t('ex.bgWhite')]], ui.exportBg, v => { ui.exportBg = v; });
    const scaleSel = select([[1, '1×'], [2, '2×'], [3, '3×'], [4, '4×']], ui.exportScale, v => { ui.exportScale = +v; });
    const card = (title, desc, extra, fn) => {
      const b = h('button', { type: 'button', class: 'btn primary' }, icon('export', 15), t('ex.download'));
      b.addEventListener('click', () => run(b, fn));
      return h('div', { class: 'ex-card' }, h('div', null, h('b', null, title), h('small', null, desc), extra), b);
    };
    modal(t('ex.title'), h('div', { class: 'ex-list' },
      card(t('ex.png'), t('ex.pngDesc'), h('div', { class: 'ex-opts' }, field(t('ex.scale'), scaleSel), field(t('ex.bg'), bgSel)), async () => {
        const r = await W.exporter.png(P, { scale: ui.exportScale, background: ui.exportBg });
        W.exporter.download(name + '.png', r.blob); warnDropped(r.dropped); toast(t('ex.done', { name: name + '.png' }));
      }),
      card(t('ex.svg'), t('ex.svgDesc'), null, async () => {
        const r = await W.exporter.svgString(P, { background: ui.exportBg });
        W.exporter.download(name + '.svg', r.svg, 'image/svg+xml'); warnDropped(r.dropped); toast(t('ex.done', { name: name + '.svg' }));
      }),
      card(t('ex.html'), t('ex.htmlDesc'), null, async () => { W.exporter.download(name + '.html', W.exporter.html(P), 'text/html;charset=utf-8'); toast(t('ex.done', { name: name + '.html' })); }),
      card(t('ex.wikitext'), t('ex.wikitextDesc'), null, async () => { W.exporter.download(name + '.wiki.txt', W.wikitext.generate(P, P.wikiFormat).text); toast(t('ex.done', { name: name + '.wiki.txt' })); }),
      card(t('ex.json'), t('ex.jsonDesc'), null, async () => saveJson())
    ), null, 'wide');
  }

  function openHelp() {
    modal(t('help.title'), [
      h('h4', null, t('help.syntax')), h('ul', { class: 'help-list', html: t('help.syntaxBody') }),
      h('h4', null, t('help.shortcuts')), h('ul', { class: 'help-list', html: t('help.shortcutsBody') }),
      h('h4', null, t('help.about')), h('p', null, t('help.aboutBody')),
      h('p', { class: 'hint' }, 'Powered by Pantheon Team')
    ]);
  }

  /* ================================================================== *
   * Open / save
   * ================================================================== */
  function saveJson() {
    const name = W.exporter.slug(P.title) + '.milbox.json';
    W.exporter.download(name, W.exporter.json(P), 'application/json');
    toast(t('msg.saved', { name }));
  }
  function onOpenFile(e) {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const data = JSON.parse(fr.result);
        if (!data || !Array.isArray(data.rows)) throw new Error('invalid');
        if (data.assets) Object.keys(data.assets).forEach(k => { const a = data.assets[k]; if (a && a.src) { const nid = W.assets.add(a.name, a.src); if (nid !== k) remapAsset(data, k, nid); } });
        delete data.assets; delete data.savedAt;
        replaceProject(data, true);
        toast(t('msg.loaded'));
      } catch (er) { toast(t('msg.invalid'), 'warn'); }
    };
    fr.readAsText(f);
  }
  function remapAsset(data, from, to) {
    data.rows.forEach(r => (r.items || []).forEach(it => { if (it.src === 'asset:' + from) it.src = 'asset:' + to; }));
  }

  /* ================================================================== *
   * Demo project (localized)
   * ================================================================== */
  function demoProject() {
    const p = Fd.newProject('unit');
    p.status = 'fictional';
    p.title = t('demo.title');
    p.nativeName = "''Brigata Aeria Prima «Aurora»''";
    const set = (key, v) => { const r = p.rows.find(x => x.key === key && x.type !== 'image'); if (r) r.value = v; };
    const dates = p.rows.find(r => r.type === 'dates'); dates.start = '1957'; dates.present = true;
    set('country', t('demo.country')); set('branch', t('demo.branch')); set('type', t('demo.type')); set('role', t('demo.role'));
    set('size', t('demo.size')); set('command_structure', t('demo.command')); set('garrison', t('demo.garrison'));
    set('nickname', t('demo.nickname')); set('motto', "''Ex tenebris lux''"); set('colors', t('demo.colors'));
    set('march', t('demo.march')); set('equipment', t('demo.equipment')); set('battles', t('demo.battles'));
    set('decorations', t('demo.decorations')); set('notable_commanders', t('demo.notable'));
    const cmd = p.rows.find(r => r.type === 'commander'); cmd.value = t('demo.commander');
    const main = p.rows[0];
    main.items[0].src = Lib.toDataUrl(Lib.makeShield({ division: 'chevron', c1: '#800000', c2: '#D4A017', charge: 'parachute', chargeColor: '#ffffff', chargeSize: 44, border: '#2b1a00' }));
    main.items[0].width = 150; main.caption = t('demo.caption');
    const ins = p.rows.find(r => r.type === 'image' && r.key === 'identification_symbol');
    ins.label = t('demo.patch');
    ins.items[0].src = Lib.toDataUrl(Lib.makePatch({ shape: 'circle', bg: '#800000', border: '#D4A017', text: 'I', textColor: '#ffffff', charge: 'wings', chargeColor: '#D4A017' }));
    ins.items[0].width = 70;
    const sym = Fd.mk.image(null, Lib.toDataUrl(Lib.makeNato({ affiliation: 'friend', fn: 'airborne', echelon: 'brigade' })), { width: 80 });
    sym.label = t('demo.symbol');
    p.rows.push(sym);
    return p;
  }

  /* ================================================================== *
   * Keyboard shortcuts
   * ================================================================== */
  function onKey(e) {
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === 'Escape' && $('#modal-root').children.length) { closeModal(); return; }
    if (!mod) return;
    const k = e.key.toLowerCase();
    const inText = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName) && document.activeElement.type !== 'checkbox' && document.activeElement.type !== 'range';
    if (k === 's') { e.preventDefault(); saveJson(); }
    else if (k === 'o') { e.preventDefault(); $('#file-open').click(); }
    else if (k === 'e') { e.preventDefault(); openExportModal(); }
    else if (!inText && k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (!inText && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
  }

  /* ================================================================== *
   * Boot
   * ================================================================== */
  function boot() {
    const lang = document.documentElement.getAttribute('data-lang') || 'en';
    W.i18n.setLang(lang);
    const prefs = W.storage.prefs();
    const dark = prefs.dark != null ? prefs.dark : (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    if (prefs.zoom) ui.zoom = prefs.zoom;
    if (prefs.context === false) ui.context = false;
    if (prefs.showEmpty) ui.showEmpty = true;
    document.title = t('app.name') + ' — Pantheon';

    buildShell();
    const saved = W.storage.loadProject();
    let restored = false;
    if (saved && Array.isArray(saved.rows)) { P = Fd.normalize(saved); restored = true; }
    else P = Fd.normalize(demoProject());
    hist.reset(P);
    updateUndo();
    renderPane();
    renderPreview();
    if (restored) toast(t('msg.restored'));
    document.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', () => W.storage.saveProject(P));
  }

  W.app = { boot, get project() { return P; }, undo, redo, insertText, demoProject };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window.WBM = window.WBM || {});
