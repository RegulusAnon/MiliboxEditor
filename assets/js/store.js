/*!
 * Pantheon Military Infobox Editor — store.js
 * - Asset store: uploaded images live here (outside the undo history, so
 *   large images do not bloat every snapshot). Rows reference them as "asset:<id>".
 * - Undo/redo history (JSON snapshots, typing is coalesced).
 * - Local autosave (localStorage, all calls guarded).
 * Powered by Pantheon Team.
 */
(function (W) {
  'use strict';
  const KEY_PROJECT = 'pantheon-milbox:project';
  const KEY_ASSETS = 'pantheon-milbox:assets';
  const KEY_PREFS = 'pantheon-milbox:prefs';

  /* ------------------------------ Assets ------------------------------ */
  const assets = {};
  W.assets = {
    add(name, src) {
      // De-duplicate identical uploads
      for (const id in assets) if (assets[id].src === src) return id;
      const id = 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      assets[id] = { id, name: name || 'image', src };
      return id;
    },
    get(id) { return assets[id] || null; },
    remove(id) { delete assets[id]; },
    list() { return Object.keys(assets).map(k => assets[k]); },
    /** asset:<id> → data URL, everything else unchanged. */
    resolve(src) {
      if (typeof src === 'string' && src.startsWith('asset:')) { const a = assets[src.slice(6)]; return a ? a.src : ''; }
      return src;
    },
    /** Replace all assets (used when opening a project). */
    load(map) {
      Object.keys(assets).forEach(k => delete assets[k]);
      if (map && typeof map === 'object') Object.keys(map).forEach(k => { const a = map[k]; if (a && a.src) assets[k] = { id: k, name: a.name || k, src: a.src }; });
    },
    /** Assets referenced by a project (for JSON export). */
    usedBy(project) {
      const out = {};
      (project.rows || []).forEach(r => (r.items || []).forEach(it => {
        if (typeof it.src === 'string' && it.src.startsWith('asset:')) { const a = assets[it.src.slice(6)]; if (a) out[a.id] = { name: a.name, src: a.src }; }
      }));
      return out;
    },
    all() { const out = {}; Object.keys(assets).forEach(k => { out[k] = { name: assets[k].name, src: assets[k].src }; }); return out; }
  };

  /* ------------------------------ History ----------------------------- */
  function History(limit) {
    this.limit = limit || 150;
    this.stack = []; this.index = -1; this.lastKey = null; this.lastTime = 0;
  }
  History.prototype.reset = function (state) { this.stack = [JSON.stringify(state)]; this.index = 0; this.lastKey = null; };
  /** Push a snapshot; consecutive edits with the same coalesce key within 900 ms are merged. */
  History.prototype.push = function (state, key) {
    const snap = JSON.stringify(state);
    if (snap === this.stack[this.index]) return;
    const now = Date.now();
    if (key && key === this.lastKey && now - this.lastTime < 900 && this.index === this.stack.length - 1 && this.index > 0) {
      this.stack[this.index] = snap;
    } else {
      this.stack = this.stack.slice(0, this.index + 1);
      this.stack.push(snap);
      if (this.stack.length > this.limit) this.stack.shift();
      this.index = this.stack.length - 1;
    }
    this.lastKey = key || null; this.lastTime = now;
  };
  History.prototype.canUndo = function () { return this.index > 0; };
  History.prototype.canRedo = function () { return this.index < this.stack.length - 1; };
  History.prototype.undo = function () { if (!this.canUndo()) return null; this.index--; this.lastKey = null; return JSON.parse(this.stack[this.index]); };
  History.prototype.redo = function () { if (!this.canRedo()) return null; this.index++; this.lastKey = null; return JSON.parse(this.stack[this.index]); };
  W.History = History;

  /* ------------------------------ Storage ----------------------------- */
  let storageWarned = false;
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  W.storage = {
    saveProject(p) {
      const ok = lsSet(KEY_PROJECT, JSON.stringify(p)) && lsSet(KEY_ASSETS, JSON.stringify(W.assets.all()));
      if (!ok && !storageWarned) { storageWarned = true; return 'full'; }
      if (ok) storageWarned = false;
      return ok;
    },
    loadProject() {
      const raw = lsGet(KEY_PROJECT);
      if (!raw) return null;
      try {
        const p = JSON.parse(raw);
        try { W.assets.load(JSON.parse(lsGet(KEY_ASSETS) || '{}')); } catch (e) { /* ignore */ }
        return p;
      } catch (e) { return null; }
    },
    prefs() { try { return JSON.parse(lsGet(KEY_PREFS) || '{}') || {}; } catch (e) { return {}; } },
    setPref(k, v) { const p = this.prefs(); p[k] = v; lsSet(KEY_PREFS, JSON.stringify(p)); }
  };
})(window.WBM = window.WBM || {});
