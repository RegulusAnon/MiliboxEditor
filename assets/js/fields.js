/*!
 * Pantheon Military Infobox Editor — fields.js
 * Field catalogue, starting templates (presets), visual themes, default style
 * and the parameter maps used to generate Wikipedia template wikitext.
 * Powered by Pantheon Team.
 */
(function (W) {
  'use strict';

  /* ------------------------------------------------------------------ *
   * Helpers
   * ------------------------------------------------------------------ */
  let counter = 0;
  /** Short unique id for rows / image items. */
  function uid(prefix) {
    counter = (counter + 1) % 1e6;
    return (prefix || 'r') + Date.now().toString(36) + counter.toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /* ------------------------------------------------------------------ *
   * Field catalogue — every "standard" field the user can add.
   * The label of each key lives in i18n under "lbl.<key>".
   * ------------------------------------------------------------------ */
  const FIELD_KEYS = [
    'dates', 'founded', 'current_form', 'disbanded',
    'country', 'allegiance', 'branch', 'branches', 'type', 'role', 'specialization', 'size',
    'command_structure', 'garrison', 'headquarters', 'area',
    'ideology', 'leaders', 'political_wing',
    'nickname', 'patron', 'motto', 'colors', 'march', 'mascot',
    'equipment', 'battles', 'anniversaries', 'decorations', 'battle_honours',
    'allies', 'opponents', 'designation', 'predecessor', 'successor', 'universe',
    'spokesperson', 'status_org', 'other_name', 'military_leader', 'founders', 'ruling_body', 'notable_leaders',
    'political_position', 'exports',
    'age', 'conscription', 'active_personnel', 'reserve', 'deployed',
    'budget', 'percent_gdp', 'domestic_suppliers', 'foreign_suppliers',
    'history', 'ranks', 'notable_commanders', 'website'
  ];

  /** Default label keys available for commander rows. */
  const COMMANDER_LABELS = [
    'commander', 'current_commander', 'ceremonial_chief', 'commander_in_chief', 'supreme_commander_in_chief',
    'supreme_commander', 'deputy_commander_in_chief', 'defence_minister', 'acting_defence_minister', 'war_minister',
    'chief_of_staff', 'okw_chief', 'army_cinc', 'inspector_fighters', 'inspector_bombers', 'leader'
  ];

  /** Header label keys. */
  const HEADER_KEYS = ['h_commanders', 'h_insignia', 'h_leadership', 'h_personnel',
    'h_expenditure', 'h_industry', 'h_related', 'h_history', 'h_aircraft'];

  /* ------------------------------------------------------------------ *
   * Row factories
   * ------------------------------------------------------------------ */
  const mk = {
    field: (key, value) => ({ id: uid(), type: 'field', key: key || null, label: '', value: value || '' }),
    dates: (start, end, present) => ({ id: uid(), type: 'dates', key: 'dates', label: '', start: start || '', end: end || '', present: present !== false }),
    header: (key, label) => ({ id: uid(), type: 'header', key: key || null, label: label || '' }),
    commander: (dl, value) => ({ id: uid(), type: 'commander', key: 'commander', dl: dl || 'commander', label: '', value: value || '' }),
    text: (value) => ({ id: uid(), type: 'text', key: null, label: '', value: value || '' }),
    image: (key, src, extra) => ({
      id: uid(), type: 'image', key: key || null, label: '', caption: '',
      items: [Object.assign(imageItem(src), extra || {})]
    })
  };
  function imageItem(src) {
    return { id: uid('i'), src: src || '', width: 0, file: '', alt: '', caption: '' };
  }

  /* ------------------------------------------------------------------ *
   * Starting templates — based on the real Wikipedia infoboxes.
   * ------------------------------------------------------------------ */
  const F = (k) => mk.field(k), H = (k) => mk.header(k), C = (k) => mk.commander(k), I = (k) => mk.image(k);
  const PRESETS = {
    // {{Infobox national military}}
    armed_forces: () => [I(), I(), F('motto'), F('founded'), F('current_form'), F('disbanded'), F('branches'),
      F('headquarters'), F('website'), H('h_leadership'), C('commander_in_chief'), C('defence_minister'),
      C('chief_of_staff'), H('h_personnel'), F('age'), F('conscription'), F('active_personnel'), F('reserve'),
      F('deployed'), H('h_expenditure'), F('budget'), F('percent_gdp'), H('h_industry'),
      F('domestic_suppliers'), F('foreign_suppliers'), H('h_related'), F('history'), F('ranks')],
    // {{Infobox military unit}}
    unit: () => [I(), mk.dates(), F('disbanded'), F('country'), F('allegiance'), F('branch'), F('type'), F('role'),
      F('size'), F('command_structure'), F('garrison'), F('nickname'), F('patron'), F('motto'), F('colors'),
      F('march'), F('mascot'), F('equipment'), F('battles'), F('anniversaries'), F('decorations'),
      F('battle_honours'), F('website'), H('h_commanders'), C('current_commander'), C('ceremonial_chief'),
      F('notable_commanders'), H('h_insignia'), I('identification_symbol')],
    // Militia — {{Infobox war faction}}-like
    militia: () => [I(), mk.dates(), F('disbanded'), F('country'), F('allegiance'), F('type'), F('role'), F('size'),
      F('command_structure'), F('headquarters'), F('area'), F('ideology'), F('equipment'), F('allies'),
      F('opponents'), F('battles'), H('h_commanders'), C('leader'), F('notable_commanders')],
    // Paramilitary
    paramilitary: () => [I(), mk.dates(), F('disbanded'), F('country'), F('allegiance'), F('type'), F('role'),
      F('size'), F('command_structure'), F('headquarters'), F('nickname'), F('motto'), F('colors'),
      F('equipment'), F('battles'), H('h_commanders'), C('commander'), F('notable_commanders'),
      H('h_insignia'), I('identification_symbol')],
    // Insurgent / guerrilla — {{Infobox war faction}}
    insurgent: () => [I(), mk.dates(), F('disbanded'), F('ideology'), F('leaders'), F('headquarters'), F('area'),
      F('size'), F('command_structure'), F('political_wing'), F('allies'), F('opponents'), F('battles'),
      F('designation'), F('predecessor'), F('successor')],
    // Fictional armed group
    fictional: () => [I(), F('universe'), mk.dates(), F('country'), F('allegiance'), F('branch'), F('type'), F('role'),
      F('size'), F('command_structure'), F('garrison'), F('nickname'), F('motto'), F('colors'), F('equipment'),
      F('battles'), H('h_commanders'), C('commander'), F('notable_commanders'), H('h_insignia'),
      I('identification_symbol')],
    empty: () => []
  };
  const ORG_TYPES = ['armed_forces', 'unit', 'militia', 'paramilitary', 'insurgent', 'fictional', 'empty'];

  /* ------------------------------------------------------------------ *
   * Visual themes & default style
   * ------------------------------------------------------------------ */
  const FONT_STACKS = {
    system: 'sans-serif',
    arial: 'Arial, Helvetica, "Liberation Sans", sans-serif',
    verdana: 'Verdana, Geneva, "DejaVu Sans", sans-serif',
    georgia: 'Georgia, "DejaVu Serif", serif',
    times: '"Linux Libertine", "Linux Libertine O", Georgia, "Times New Roman", Times, serif',
    mono: 'Menlo, Consolas, "DejaVu Sans Mono", "Liberation Mono", monospace'
  };

  const THEMES = {
    wiki_mil:   { boxBg: '#f8f9fa', border: '#a2a9b1', titleBg: '#b0c4de', titleText: '#202122', headerBg: '#dcdcdc', headerText: '#202122', labelBg: '', labelText: '#202122', dataText: '#202122', captionText: '#202122' },
    wiki_plain: { boxBg: '#f8f9fa', border: '#a2a9b1', titleBg: '', titleText: '#202122', headerBg: '#eaecf0', headerText: '#202122', labelBg: '', labelText: '#202122', dataText: '#202122', captionText: '#202122' },
    army:       { boxBg: '#f7f8f2', border: '#8a9473', titleBg: '#4b5320', titleText: '#ffffff', headerBg: '#c8cfb4', headerText: '#1f2410', labelBg: '', labelText: '#1f2410', dataText: '#202122', captionText: '#3a3f2b' },
    navy:       { boxBg: '#f6f8fc', border: '#7d8db3', titleBg: '#0b1f5c', titleText: '#ffffff', headerBg: '#c9d3e8', headerText: '#0b1f5c', labelBg: '', labelText: '#0b1f5c', dataText: '#202122', captionText: '#33415f' },
    air:        { boxBg: '#f5f9fc', border: '#8fb3cc', titleBg: '#5d8aa8', titleText: '#ffffff', headerBg: '#d6e6f2', headerText: '#173a52', labelBg: '', labelText: '#173a52', dataText: '#202122', captionText: '#2f4b5e' },
    insurgent:  { boxBg: '#faf6f6', border: '#b39191', titleBg: '#7a1212', titleText: '#ffffff', headerBg: '#e8c9c9', headerText: '#4a0b0b', labelBg: '', labelText: '#3b1010', dataText: '#202122', captionText: '#4a2a2a' },
    ceremonial: { boxBg: '#fffdf6', border: '#c9a227', titleBg: '#c9a227', titleText: '#1a1405', headerBg: '#f0e6c8', headerText: '#3d300a', labelBg: '', labelText: '#3d300a', dataText: '#202122', captionText: '#4d4220' },
    night:      { boxBg: '#202122', border: '#54595d', titleBg: '#33415e', titleText: '#eaecf0', headerBg: '#2c3038', headerText: '#eaecf0', labelBg: '', labelText: '#eaecf0', dataText: '#eaecf0', captionText: '#c8ccd1', linkColor: '#88a3e8' }
  };

  const SKIN_LINK = { vector2022: '#3366cc', classic: '#0645ad' };

  const DEFAULT_STYLE = Object.assign({
    theme: 'wiki_mil', skin: 'vector2022', width: 272, float: 'right',
    linkColor: SKIN_LINK.vector2022,
    font: 'system', customFont: '', fontSize: 88, titleSize: 125, lineHeight: 1.5,
    labelBold: true, nativeInTitle: true,
    titleAlign: 'center', headerAlign: 'center', labelAlign: 'left', dataAlign: 'left', labelWidth: 0,
    borderWidth: 1, spacing: 3, padding: 3, radius: 0, shadow: false,
    imgWidth: 200, imgBorder: false, imgBorderColor: '#a2a9b1', imgBg: '', imgPadding: 2
  }, THEMES.wiki_mil);

  /* ------------------------------------------------------------------ *
   * Wikipedia template maps (wikitext export)
   * map:  field key -> param, or {p, label} where `label` is the param that
   *       receives a customised label.
   * ------------------------------------------------------------------ */
  const WIKI_TEMPLATES = {
    unit: {
      name: 'Infobox military unit', title: 'unit_name', native: 'native_name',
      image: { p: 'image', size: 'image_size', alt: 'alt', caption: 'caption' },
      map: {
        dates: 'dates', disbanded: 'disbanded', country: 'country', allegiance: 'allegiance', branch: 'branch',
        type: 'type', role: 'role', specialization: 'specialization', size: 'size',
        command_structure: 'command_structure', garrison: { p: 'garrison', label: 'garrison_label' },
        headquarters: { p: 'garrison', label: 'garrison_label' }, nickname: 'nickname', patron: 'patron',
        motto: 'motto', colors: { p: 'colors', label: 'colors_label' }, march: 'march', mascot: 'mascot',
        equipment: { p: 'equipment', label: 'equipment_label' }, battles: { p: 'battles', label: 'battles_label' },
        anniversaries: 'anniversaries', decorations: 'decorations',
        battle_honours: { p: 'battle_honours', label: 'battle_honours_label' }, website: 'website',
        notable_commanders: 'notable_commanders'
      },
      commanders: { p: 'commander{n}', label: 'commander{n}_label', max: 9 },
      symbols: { first: ['identification_symbol', 'identification_symbol_label'], p: 'identification_symbol_{n}', label: 'identification_symbol_{n}_label', max: 5 }
    },
    national: {
      name: 'Infobox national military', title: 'name', native: 'native_name',
      image: { p: 'image', size: 'image_size', alt: 'alt', caption: 'caption' },
      image2: { p: 'image2', size: 'image_size2', alt: 'alt2', caption: 'caption2' },
      map: {
        motto: 'motto', founded: 'founded', dates: 'founded', current_form: 'current_form', disbanded: 'disbanded',
        branches: 'branches', headquarters: 'headquarters', website: 'website', age: 'age',
        conscription: 'conscription', active_personnel: 'active', reserve: 'reserve', deployed: 'deployed',
        budget: 'amount', percent_gdp: 'percent_GDP', domestic_suppliers: 'domestic_suppliers',
        foreign_suppliers: 'foreign_suppliers', history: 'history', ranks: 'ranks'
      },
      commanderSlots: [['commander-in-chief', 'commander-in-chief_title'], ['minister', 'minister_title'], ['commander', 'commander_title']]
    },
    faction: {
      name: 'Infobox war faction', title: 'name', native: 'native_name',
      image: { p: 'image', caption: 'caption' },
      map: {
        dates: 'active', ideology: 'ideology', leaders: 'leaders', headquarters: 'headquarters',
        garrison: 'headquarters', area: 'area', size: 'size', command_structure: 'partof',
        allies: 'allies', opponents: 'opponents', battles: 'battles', website: 'website'
      },
      commandersInto: 'leaders'
    },
    es_unit: {
      name: 'Ficha de unidad militar', title: 'nombre', native: 'nombre original',
      image: { p: 'imagen', size: 'tamaño imagen', caption: 'pie imagen' },
      map: {
        dates: 'fechas', country: 'país', allegiance: 'fidelidad', branch: 'rama', type: 'tipo',
        role: 'función', specialization: 'especialización', size: 'tamaño',
        command_structure: 'estructura mando', garrison: { p: 'acuartelamiento', label: 'etiqueta_acuartelamiento' },
        equipment: { p: 'equipo', label: 'etiqueta_equipo' }, disbanded: 'disuelta'
      },
      commanders: { p: 'comandante{n}', max: 4 }
    }
  };
  /** Default wikitext template per organisation type. */
  const WIKI_DEFAULT = { armed_forces: 'national', unit: 'unit', fictional: 'unit', militia: 'faction', paramilitary: 'faction', insurgent: 'faction', empty: 'table' };

  /* ------------------------------------------------------------------ *
   * Project model
   * ------------------------------------------------------------------ */
  function newProject(orgType) {
    const type = PRESETS[orgType] ? orgType : 'unit';
    return {
      app: 'pantheon-milbox', version: 1,
      orgType: type, status: type === 'fictional' ? 'fictional' : 'current',
      title: '', nativeName: '',
      rows: PRESETS[type](),
      style: Object.assign({}, DEFAULT_STYLE),
      wikiFormat: 'auto'
    };
  }

  /** Fill missing properties of a loaded project so older files keep working. */
  function normalize(p) {
    const base = newProject('empty');
    const out = Object.assign({}, base, p || {});
    out.style = Object.assign({}, DEFAULT_STYLE, (p && p.style) || {});
    out.rows = Array.isArray(out.rows) ? out.rows.filter(r => r && r.type).map(r => {
      const row = Object.assign({ id: uid(), label: '' }, r);
      if (row.type === 'image') {
        row.items = (Array.isArray(row.items) && row.items.length ? row.items : [imageItem()])
          .map(it => Object.assign(imageItem(), it, { id: it.id || uid('i') }));
        if (row.caption == null) row.caption = '';
      }
      if (row.type === 'dates') { ['start', 'end'].forEach(k => { if (row[k] == null) row[k] = ''; }); if (row.present == null) row.present = false; }
      if (row.value == null && /field|commander|text/.test(row.type)) row.value = '';
      return row;
    }) : [];
    if (!PRESETS[out.orgType]) out.orgType = 'unit';
    return out;
  }

  W.fields = {
    uid, mk, imageItem, FIELD_KEYS, COMMANDER_LABELS, HEADER_KEYS, PRESETS, ORG_TYPES,
    THEMES, FONT_STACKS, SKIN_LINK, DEFAULT_STYLE, WIKI_TEMPLATES, WIKI_DEFAULT,
    newProject, normalize
  };
})(window.WBM = window.WBM || {});
