/*!
 * Pantheon Military Infobox Editor — articles.js
 * Starting templates modelled on real English Wikipedia infoboxes:
 * same rows, labels and order. Each can be created as "structure only"
 * (empty values) or "with data" (values from the article, snapshot below).
 * Data are English Wikipedia content (CC BY-SA 4.0) — check the article
 * for later changes and keep the attribution if you republish.
 * Powered by Pantheon Team.
 */
(function (W) {
  'use strict';
  const Fd = W.fields;
  const SNAPSHOT = '2026-12-02';

  /* Row helpers: `d` = with data? Values are dropped in structure mode. */
  function kit(d) {
    const v = (x) => (d ? x || '' : '');
    return {
      F: (key, val, extra) => Object.assign(Fd.mk.field(key, v(val)), extra || {}),
      D: (start, end, present, extra) => Object.assign(Fd.mk.dates(v(start), v(end), d ? !!present : false), extra || {}),
      H: (key) => Fd.mk.header(key),
      C: (dl, val, extra) => Object.assign(Fd.mk.commander(dl, v(val)), extra || {}),
      /** Commander with a literal (non-translatable) label such as "OKM". */
      CL: (label, val) => Object.assign(Fd.mk.commander('commander', v(val)), { label }),
      T: (val) => Fd.mk.text(v(val)),
      /** Image slot. o: {key, lk, caption, src (data mode only), width, items:[{caption}]} */
      I: (o) => {
        o = o || {};
        const row = Fd.mk.image(o.key || null, d && o.src ? o.src : '', { width: o.width || 0 });
        if (o.lk) row.lk = o.lk;
        row.caption = o.caption || '';
        if (o.items) row.items = o.items.map(it => Object.assign(Fd.imageItem(), { caption: it.caption || '' }));
        return row;
      }
    };
  }
  const list = (...a) => a.map(x => '* ' + x).join('\n');
  const lines = (...a) => a.join('\n');

  const ARTICLES = [
    /* ----------------------------- M23 ----------------------------- */
    {
      id: 'm23', url: 'https://en.wikipedia.org/wiki/March_23_Movement', orgType: 'insurgent', status: 'current', years: '2012–',
      rows: (d) => { const { F, D, I } = kit(d); return [
        I({ caption: 'Logo of the March 23 Movement' }),
        F('leaders', lines('[[Bertrand Bisimwa]] (president)', '[[Sultani Makenga]] (military chief)', '[[Jean-Marie Runiga Lugerero]] (former president)')),
        F('spokesperson', 'Lawrence Kanyuka'),
        D('6 May 2012', '', true, { lk: 'dates_active' }),
        F('area', lines('[[Democratic Republic of the Congo]]', '(primarily [[North Kivu]])'), { lk: 'active_regions' }),
        F('ideology', lines('Pro-[[Tutsi]]', 'Pro-[[Rwanda]]')),
        F('status_org', 'Active')
      ]; }
    },
    /* ----------------------- Armed Forces of Ukraine ----------------------- */
    {
      id: 'afu', url: 'https://en.wikipedia.org/wiki/Armed_Forces_of_Ukraine', orgType: 'armed_forces', status: 'current', years: '1991–',
      rows: (d) => { const { F, H, C, I } = kit(d); return [
        I({ caption: 'Ensign of the Armed Forces of Ukraine' }),
        F('founded', "29 March 1917<br><small>(as the Army of the [[Ukrainian People's Republic]])</small>"),
        F('current_form', '6 December 1991'),
        F('branches', list('[[Ukrainian Ground Forces|Ground Forces]]', '[[Ukrainian Marine Corps|Marine Corps]]', '[[Ukrainian Navy|Navy]]',
          '[[Ukrainian Air Force|Air Force]]', '[[Ukrainian Air Assault Forces|Air Assault Forces]]', '[[Special Operations Forces (Ukraine)|Special Operations Forces]]',
          'Unmanned Systems Forces', '[[Territorial Defense Forces (Ukraine)|Territorial Defence Forces]]', 'Medical Forces', 'Support Forces',
          'Logistics Forces', 'Communications and Cybersecurity Troops')),
        F('headquarters', 'Ministry of Defence Building, Povitrianykh Syl Avenue, [[Kyiv]]'),
        F('website', '[https://www.mil.gov.ua www.mil.gov.ua]'),
        H('h_leadership'),
        C('supreme_commander_in_chief', '[[President of Ukraine|President]] [[Volodymyr Zelenskyy]]'),
        C('acting_defence_minister', 'Yevhenii Khmara'),
        C('commander_in_chief', '[[Major general|Maj. Gen.]] Mykhailo Drapatyi'),
        C('deputy_commander_in_chief', '[[Colonel|Col.]] Artem Martynenko'),
        H('h_personnel'),
        F('age', '18 (routine male conscription only, excluding martial law)'),
        F('conscription', '25 (minimum age)'),
        F('active_personnel', '900,000 (2025)'),
        F('reserve', '4,000,000'),
        H('h_expenditure'),
        F('budget', '$120 billion (₴5 trillion, 2026), plus foreign aid'),
        F('percent_gdp', '31.1% (2025)'),
        H('h_industry'),
        F('domestic_suppliers', '[[Ukrainian Defense Industry]]'),
        F('foreign_suppliers', lines("'''Current:''' about 70 countries and organizations, including {{flagicon|USA}} [[United States]], {{flagicon|GBR}} [[United Kingdom]], {{flagicon|DEU}} [[Germany]], {{flagicon|POL}} [[Poland]], {{flagicon|EU}} [[European Union]] and {{flagicon|NATO}} [[NATO]] ''(full list in the article)''",
          "'''Former:''' [[Belarus]], {{flagicon|RUS}} [[Russia]]")),
        H('h_related'),
        F('history', lines('[[Russo-Ukrainian War]] (2014–present)', '[[War in Donbas]] (2014–2022)')),
        F('ranks', '[[Military ranks of Ukraine]]')
      ]; }
    },
    /* --------------------------------- IRGC --------------------------------- */
    {
      id: 'irgc', url: 'https://en.wikipedia.org/wiki/Islamic_Revolutionary_Guard_Corps', orgType: 'armed_forces', status: 'current', years: '1979–',
      rows: (d) => { const { F, H, C, I } = kit(d); return [
        I({ caption: 'Seal of the IRGC' }),
        I({ caption: 'Official flag (left) and ceremonial flag (right)', items: [{}, {}] }),
        F('motto', "Quranic verse ([[Al-Anfal|8:60]]): ''“Prepare against them what you believers can of military power”''"),
        F('founded', '5 May 1979'),
        F('ideology', list('[[Conservatism]]', '[[Khomeinism]]', '[[Shia Islamism]]', '[[Theocracy]]')),
        F('branches', list('[[Islamic Revolutionary Guard Corps Ground Forces|Ground Forces]]', '[[Islamic Revolutionary Guard Corps Aerospace Force|Aerospace Force]]',
          '[[Islamic Revolutionary Guard Corps Navy|Navy]]', '[[Quds Force]]', '[[Basij]]')),
        F('headquarters', '[[Tehran]], Iran'),
        F('website', '[https://sepahnews.ir sepahnews.ir]'),
        H('h_leadership'),
        C('commander_in_chief', '[[Major general|Maj. Gen.]] [[Ahmad Vahidi]]'),
        C('deputy_commander_in_chief', '[[Major general|Maj. Gen.]] Mostafa Izadi'),
        H('h_personnel'),
        F('conscription', '≈ 50,000 (2019), recruited mostly from active [[Basij]] members'),
        F('active_personnel', '≈ 150,000 (2025)'),
        H('h_expenditure'),
        F('budget', '$6.96 billion (2020)'),
        H('h_related'),
        F('history', lines('[[Iran–Iraq War]]', '[[Syrian civil war]]', '[[Twelve-Day War]]', "''(full list in the article)''")),
        F('ranks', "''Rank table (see article)''")
      ]; }
    },
    /* ------------------------------- Red Army ------------------------------- */
    {
      id: 'red_army', url: 'https://en.wikipedia.org/wiki/Red_Army', orgType: 'unit', status: 'historical', years: '1918–1946',
      rows: (d) => { const { F, D, H, C, I } = kit(d); return [
        I({ caption: 'Red Army headgear insignia' }),
        D('28 January 1918', '25 February 1946', false),
        F('country', lines('[[Russian Soviet Federative Socialist Republic|Russian SFSR]] (1918–1922)', '[[Soviet Union]] (1922–1946)')),
        F('type', '[[Army]] and [[air force]]'),
        F('role', '[[Land warfare]]'),
        F('size', lines('6,437,755 ([[Russian Civil War]])', '34,476,700 ([[World War II]])')),
        F('battles', list('[[World War I]] (Feb–Mar 1918)', '[[Russian Civil War]] (1917–23)', '[[Polish–Soviet War]] (1918–21)',
          'Mongolia intervention (1921–24)', '[[August Uprising]] (1924)', 'Urtatagai conflict (1925–1926)',
          'Red Army intervention in Afghanistan (1929)', '[[Sino-Soviet conflict (1929)|Sino-Soviet conflict]] (1929)',
          'Red Army intervention in Afghanistan (1930)', 'Xinjiang invasion (1934)', 'First Japanese War (1932–39)',
          '[[Winter War]] (1939–1940)', '[[Continuation War]] (1941–1944)', '[[World War II]] (1939–45)')),
        H('h_commanders'),
        C('chief_of_staff', "''See list''")
      ]; }
    },
    /* ------------------------------- Wehrmacht ------------------------------- */
    {
      id: 'wehrmacht', url: 'https://en.wikipedia.org/wiki/Wehrmacht', orgType: 'armed_forces', status: 'historical', years: '1935–1946',
      rows: (d) => { const { F, H, C, I } = kit(d); return [
        I({ lk: 'emblem', caption: 'Balkenkreuz', src: W.library.toDataUrl(W.library.makeBalkenkreuz()), width: 70 }),
        I({ lk: 'war_ensign', caption: 'Reichskriegsflagge' }),
        F('motto', "''Gott mit uns''<br>(“God is with us”)"),
        F('founded', '16 March 1935'),
        F('disbanded', '20 August 1946'),
        F('branches', list('[[German Army (1935–1945)|Heer]] (army)', '[[Kriegsmarine]] (navy)', '[[Luftwaffe]] (air force)')),
        F('headquarters', 'Maybach II, [[Wünsdorf]]'),
        H('h_leadership'),
        C('supreme_commander', lines('[[Adolf Hitler]] (first)', '[[Karl Dönitz]] (last)'), { lsfx: ' (1935–1945)' }),
        C('commander_in_chief', lines('[[Adolf Hitler]] (first)', '[[Werner von Blomberg]] (last)'), { lsfx: ' (1935–1938)' }),
        C('war_minister', lines('[[Werner von Blomberg]] (first)', '[[Karl Dönitz]] (last)'), { lsfx: ' (1935–1938, 1945)' }),
        C('okw_chief', lines('[[Wilhelm Keitel]] (first)', '[[Alfred Jodl]] (last)'), { lsfx: ' (1938–1945)' }),
        H('h_personnel'),
        F('age', '18–45'),
        F('conscription', '1–2 years, national service'),
        F('active_personnel', '≈ 18.2 million (total served)'),
        H('h_expenditure'),
        F('budget', lines('19 billion [[Reichsmark|RM]] (1939)', '89 billion RM (1944)')),
        F('percent_gdp', lines('25% (1939)', '75% (1944)')),
        H('h_industry'),
        F('domestic_suppliers', list('[[Alkett]]', '[[Auto Union]]', '[[Blohm+Voss]]', '[[BMW]]', '[[Daimler-Benz]]', '[[Dornier Flugzeugwerke|Dornier]]',
          '[[Focke-Wulf]]', '[[Heinkel]]', '[[Henschel & Son]]', '[[Junkers]]', '[[Krupp]]', '[[MAN SE]]', '[[Messerschmitt]]', '[[Opel]]', '[[Porsche]]')),
        F('foreign_suppliers', list('[[Kingdom of Hungary (1920–1946)|Kingdom of Hungary]]', 'Spanish Republic', 'Kingdom of Sweden', 'Swiss Confederation')),
        F('exports', '245 million RM (1939)'),
        H('h_related'),
        F('history', '[[Germany during World War II]]'),
        F('ranks', '[[German Army (1935–1945)|Heer]], [[Kriegsmarine]], [[Luftwaffe]]')
      ]; }
    },
    /* --------------------------- Heer (German Army) --------------------------- */
    {
      id: 'heer', url: 'https://en.wikipedia.org/wiki/Wehrmacht_Heer', orgType: 'unit', status: 'historical', years: '1935–1946', parent: 'wehrmacht',
      rows: (d) => { const { F, H, C, I } = kit(d); return [
        I({ caption: 'Helmet decal used by the German Army in the mid-1940s' }),
        F('founded', '1935'),
        F('disbanded', 'August 1946'),
        F('country', '[[Nazi Germany|Germany]]'),
        F('allegiance', '[[Adolf Hitler]]'),
        F('type', '[[Army]]'),
        F('size', 'Total served: 13,600,000'),
        F('command_structure', '[[Wehrmacht]]'),
        F('headquarters', 'Maybach I, [[Wünsdorf]]'),
        F('equipment', "''List of army equipment''"),
        F('battles', list('[[Spanish Civil War]] (1936–1939)', '[[World War II]] (1939–1945)')),
        H('h_commanders'),
        C('supreme_commander_in_chief', '[[Adolf Hitler]]'),
        C('army_cinc', "''See list''"),
        C('chief_of_staff', "''See list''"),
        H('h_insignia'),
        I({ key: 'identification_symbol' })
      ]; }
    },
    /* ------------------------------ Kriegsmarine ------------------------------ */
    {
      id: 'kriegsmarine', url: 'https://en.wikipedia.org/wiki/Kriegsmarine', orgType: 'unit', status: 'historical', years: '1935–1945', parent: 'wehrmacht',
      rows: (d) => { const { F, H, CL, I } = kit(d); return [
        I({ caption: 'Helmet decal of the Kriegsmarine' }),
        F('founded', '21 May 1935'),
        F('disbanded', '20 September 1945'),
        F('country', '[[Nazi Germany|Germany]]'),
        F('allegiance', '[[Adolf Hitler]]'),
        F('branch', '[[Wehrmacht]]'),
        F('type', '[[Navy]]'),
        F('size', lines('810,000 (peak, 1944)', '1,500,000 (total, 1939–45)')),
        F('command_structure', '[[Wehrmacht]]'),
        F('battles', list('[[Spanish Civil War]] (1936–1939)', '[[World War II]] (1939–1945)')),
        H('h_commanders'),
        CL('OKM', "''See list''"),
        F('notable_commanders', lines('[[Erich Raeder]]', '[[Karl Dönitz]]')),
        H('h_insignia'),
        I({ key: 'identification_symbol' })
      ]; }
    },
    /* -------------------------------- Luftwaffe -------------------------------- */
    {
      id: 'luftwaffe', url: 'https://en.wikipedia.org/wiki/Luftwaffe', orgType: 'unit', status: 'historical', years: '1935–1946', parent: 'wehrmacht',
      rows: (d) => { const { F, H, C, CL, I, T } = kit(d); return [
        I({ caption: 'Emblem of the Luftwaffe in silver' }),
        F('founded', '1935'),
        F('disbanded', '1946'),
        F('country', '[[Nazi Germany|Germany]]'),
        F('allegiance', '[[Adolf Hitler]]'),
        F('type', '[[Air force]]'),
        F('role', '[[Aerial warfare]]'),
        F('size', lines('Aircraft: 119,871 (total production)', 'Personnel: 3,400,000 (total in service at any one time, 1939–45)')),
        F('command_structure', '[[Wehrmacht]]'),
        F('battles', list('[[Spanish Civil War]] (1936–1939)', '[[World War II]] (1939–1945)')),
        H('h_commanders'),
        CL('OKL', "''See list''"),
        C('inspector_fighters', "''See list''"),
        C('inspector_bombers', "''See list''"),
        F('notable_commanders', lines('[[Hermann Göring]]', '[[Albert Kesselring]]', '[[Robert Ritter von Greim|Robert R. von Greim]]')),
        H('h_insignia'),
        I({ key: 'identification_symbol' }),
        H('h_aircraft'),
        T("''List of German WWII planes''")
      ]; }
    },
    /* ----------------------- National Revolutionary Army ----------------------- */
    {
      id: 'nra', url: 'https://en.wikipedia.org/wiki/National_Revolutionary_Army', orgType: 'unit', status: 'historical', years: '1924–1947',
      native: '國民革命軍',
      rows: (d) => { const { F, D, H, I } = kit(d); return [
        I({ caption: 'Flag of the National Revolutionary Army' }),
        D('June 1924', 'December 1947', false),
        F('country', '[[Republic of China (1912–1949)|China]]'),
        F('allegiance', '[[Kuomintang]]'),
        F('branch', lines('Ground forces', 'Military police', 'Air force', 'Air defense troops', 'Limited naval component')),
        F('type', 'Standing military'),
        F('role', 'Ground and aerial warfare'),
        F('size', '≈ 14,000,000'),
        F('command_structure', 'Chinese Nationalist military'),
        F('headquarters', lines('[[Guangzhou]] (1924–1928)', '[[Nanjing]] (1928–1937, 1946–1947)', '[[Chongqing]] (1937–1946)')),
        F('ideology', list('[[Three Principles of the People]]', 'Chinese and ROC nationalism', '[[Anti-imperialism]]',
          'Majority: [[conservatism]], Chiangism, [[anti-communism]]', 'De jure (1939–1945): [[anti-fascism]], anti-Japanese sentiment')),
        F('political_position', '[[Right-wing politics|Right-wing]]'),
        F('battles', list('[[Northern Expedition]]', '[[Chinese Civil War]]', '[[Central Plains War]]', '[[Sino-Soviet conflict (1929)|1929 Sino-Soviet conflict]]',
          'Sino-Mongolian border conflict', '[[Second Sino-Japanese War]]', '[[Pacific War]]')),
        H('h_commanders'),
        F('notable_commanders', list('[[Chiang Kai-shek]]', '[[Zhang Xueliang]]', '[[Sun Li-jen]]', '[[Zhang Lingfu]]', '[[Yan Xishan]]',
          '[[Feng Yuxiang]]', '[[Li Zongren]]', '[[He Yingqin]]', '[[Bai Chongxi]]')),
        H('h_insignia'),
        I({ lk: 'flag' })
      ]; }
    },
    /* ------------------------------- Wagner Group ------------------------------- */
    {
      id: 'wagner', url: 'https://en.wikipedia.org/wiki/Wagner_Group', orgType: 'paramilitary', status: 'current', years: '2014–',
      rows: (d) => { const { F, D, C, I } = kit(d); return [
        I({}),
        F('other_name', lines('Wagnerites', 'Wagners', 'Musicians', 'Orchestra')),
        C('leader', 'Pavel Prigozhin'),
        F('military_leader', 'Anton Yelizarov'),
        F('founders', lines('[[Yevgeny Prigozhin]] †', '[[Dmitry Utkin]] †')),
        F('ruling_body', 'Council of Commanders'),
        F('notable_leaders', list('[[Yevgeny Prigozhin]] †', '[[Dmitry Utkin]] †', 'Cpt. Anton Yelizarov', 'Col. Konstantin Pikalov',
          'Col. [[Andrei Troshev]]', 'Valery Chekalov †', 'Col. Gen. [[Mikhail Mizintsev]]')),
        D('2014', '', true, { lk: 'dates_active' }),
        F('headquarters', 'PMC Wagner Center, [[Saint Petersburg]], Russia'),
        F('size', lines('250 (2014)', '1,000 (March 2016)', '6,000 (December 2017)', '8,000 (April 2022)', '50,000+ (December 2022)', '85,000 (2023)', '5,000 (2024)')),
        F('command_structure', '[[National Guard of Russia]] (since 2023)'),
        F('battles', list('[[Annexation of Crimea by the Russian Federation|Crimean crisis]]', '[[War in Donbas]] (2014–2022)',
          '[[Syrian civil war]]', '[[South Sudanese Civil War]]', '[[Central African Republic Civil War|CAR Civil War]]',
          '[[Second Libyan Civil War]]', '[[Sudanese Revolution]]', '[[Venezuelan presidential crisis]]',
          '[[Insurgency in Cabo Delgado]]', '[[Mali War]]', '[[Russian invasion of Ukraine]]', '[[Sudanese civil war (2023–present)]]',
          '[[Wagner Group rebellion]]', "[[Lord's Resistance Army insurgency]]", "''(detailed list in the article)''"), { lk: 'wars' })
      ]; }
    }
  ];

  /** Build a project from an article template. */
  function build(id, withData) {
    const a = ARTICLES.find(x => x.id === id);
    if (!a) return null;
    const p = Fd.newProject(a.orgType);
    p.rows = a.rows(!!withData);
    p.status = a.status;
    p.title = withData ? W.i18n.t('art.' + a.id) : '';
    p.nativeName = withData && a.native ? a.native : '';
    p.style = Object.assign({}, Fd.DEFAULT_STYLE);
    p.source = { article: a.url, snapshot: SNAPSHOT, withData: !!withData };
    return p;
  }

  W.articles = { ARTICLES, SNAPSHOT, build };
})(window.WBM = window.WBM || {});
