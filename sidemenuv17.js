(function() {
  // ---------------------------------------------------------------
  // Collections that only exist as links to other sites. Payhip needs
  // a (possibly empty) collection so the item shows up in the menu;
  // clicking it, picking it in the mobile dropdown or opening its URL
  // sends the visitor to the address below instead.
  // ---------------------------------------------------------------
  const externalLinks = {
    'premade-thumbnails': 'https://thumbnails.bysawr.com',
    'thumbnail-maker':    'https://thumbnails.bysawr.com/maker',
  };
  const externalFor = href => {
    const m = String(href || '').match(/\/collection\/([^/?#]+)/);
    return m ? externalLinks[m[1]] : undefined;
  };
  // Direct visits to the collection page
  const direct = externalFor(location.pathname);
  if (direct) location.replace(direct);
  // Clicks in the sidebar (not on the expand/collapse chevron)
  document.addEventListener('click', function (e) {
    const a = e.target.closest && e.target.closest('a[href*="/collection/"]');
    if (!a || e.target.closest('.chevron-wrapper')) return;
    const url = externalFor(a.getAttribute('href'));
    if (!url) return;
    e.preventDefault();
    e.stopPropagation();
    window.location.href = url;
  }, true);
  // Mobile collection dropdown
  document.addEventListener('change', function (e) {
    const sel = e.target;
    if (!sel.classList || !sel.classList.contains('js-collection-mobile-select')) return;
    const url = externalFor(sel.value);
    if (!url) return;
    e.preventDefault();
    e.stopPropagation();
    window.location.href = url;
  }, true);

  document.addEventListener("DOMContentLoaded", function() {
    const wrapper = document.querySelector('.collection-vertical-wrapper');
    if (!wrapper) return;

    const list = wrapper.querySelector('ul');
    if (!list) return;

    // Inject the CSS this script depends on. Lives here instead of in
    // the Payhip custom CSS so renaming this file for cache busting
    // never breaks it.
    if (!document.getElementById('sidemenu-anim-style')) {
      const animStyle = document.createElement('style');
      animStyle.id = 'sidemenu-anim-style';
      animStyle.textContent = [
        '.collection-vertical-wrapper li[data-slug][data-slug] {',
        '  overflow: hidden;',
        '  max-height: 64px;',
        '  opacity: 1;',
        '  transition: max-height 0.25s ease, opacity 0.2s ease;',
        '}',
        '.collection-vertical-wrapper li[data-slug][data-slug].sm-hidden {',
        '  max-height: 0 !important;',
        '  opacity: 0 !important;',
        '  pointer-events: none;',
        '}',
        '.chevron-wrapper .chevron { transition: transform 0.25s ease; }',
        '.chevron-wrapper[data-expanded="true"] .chevron { transform: rotate(180deg); }',
        '.sm-no-results {',
        '  padding: 16px;',
        '  font-size: 0.85em;',
        '  color: #6b7280;',
        '  background: white;',
        '  border-left: 1px solid #e0e0e0;',
        '  border-right: 1px solid #e0e0e0;',
        '  display: none;',
        '}',
        // Light blue hover
        '.collection-vertical-wrapper li a:hover {',
        '  background-color: var(--primary-100, #cde5ff) !important;',
        '}',
        // Light blue on the current page link
        '.collection-vertical-wrapper ul li a.active {',
        '  background-color: var(--primary-100, #cde5ff) !important;',
        '  outline: none !important;',
        '  border-left: none !important;',
        '  box-shadow: none !important;',
        '}',
        // No dark pressed state: kill :active/:focus styling, the
        // mobile tap-highlight, and text selection inside the menu
        // (selecting the label text is what looked like a dark flash).
        // Keyboard focus ring on the chevron itself is kept.
        '.collection-vertical-wrapper li a:active,',
        '.collection-vertical-wrapper li a:focus,',
        '.collection-vertical-wrapper li a:focus-within {',
        '  background-color: transparent !important;',
        '  outline: none !important;',
        '  border-left: none !important;',
        '  box-shadow: none !important;',
        '}',
        '.collection-vertical-wrapper li a:hover:active,',
        '.collection-vertical-wrapper li a.active:hover {',
        '  background-color: var(--primary-100, #cde5ff) !important;',
        '}',
        // The base theme has "a { transition: 0.2s }" (ALL properties).
        // That makes any transient state (like the theme\'s dark
        // :active outline) fade out visibly instead of disappearing
        // instantly. Only the background is allowed to animate.
        '.collection-vertical-wrapper li a {',
        '  transition: background-color 0.2s ease !important;',
        '  outline: none !important;',
        '  box-shadow: none !important;',
        '  -webkit-tap-highlight-color: transparent;',
        '  -webkit-user-select: none;',
        '  user-select: none;',
        '}',
        '.collection-vertical-wrapper li a::selection,',
        '.collection-vertical-wrapper li a *::selection {',
        '  background: transparent;',
        '}',
        // The chevron is mouse/touch only: never focusable, never any
        // focus ring or press flash, nothing animates except the arrow.
        '.chevron-wrapper,',
        '.chevron-wrapper:hover,',
        '.chevron-wrapper:focus,',
        '.chevron-wrapper:focus-visible,',
        '.chevron-wrapper:focus-within,',
        '.chevron-wrapper:active {',
        '  outline: none !important;',
        '  box-shadow: none !important;',
        '  border: none !important;',
        '  -webkit-tap-highlight-color: transparent;',
        '  -webkit-user-select: none;',
        '  user-select: none;',
        '}',
        // Game titles (children of Call of Duty) in bold so the levels
        // below them (weapon classes / weapons) are easy to tell apart.
        '.collection-vertical-wrapper li[data-slug][data-slug][data-game] {',
        '  font-weight: 600 !important;',
        '  line-height: 1.2em !important;',
        '}',
      ].join('\n');
      document.head.appendChild(animStyle);
    }

    // Create search input
    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.placeholder = 'Search collections...';
    searchInput.style.padding = '16px';
    searchInput.style.width = '100%';
    searchInput.style.borderLeft = '1px solid #e0e0e0';
    searchInput.style.borderBottom = '1px solid #e0e0e0';
    searchInput.style.borderRight = '1px solid #e0e0e0';
    wrapper.insertBefore(searchInput, list);

    // "No results" message (shown when a search matches nothing)
    const noResults = document.createElement('div');
    noResults.className = 'sm-no-results';
    noResults.textContent = 'No collections found';
    wrapper.insertBefore(noResults, list);

    // ---------------------------------------------------------------
    // THE MENU TREE — the single source of truth.
    // A node is either 'slug' or ['slug', [children]].
    //
    // A node may reference a collection that does not exist in Payhip
    // yet (e.g. 'mw2-sniper-rifles'). Then its children are shown
    // directly under the grandparent instead. The moment you create
    // that collection in Payhip, everything nests under it
    // automatically — no changes needed here.
    //
    // AUTO-NESTING: a collection whose slug starts with a known slug
    // plus "-" nests under it automatically (longest prefix wins), so
    // "mw4-sniper-rifles-signal50" lands under MW4 > Sniper Rifles.
    // The aliasPrefixes map extends this to short game prefixes, so
    // "mw2-assault-rifles" lands under Modern Warfare 2 even though
    // its slug is "modern-warfare-2". Unknown slugs with no matching
    // prefix go to the bottom of the menu.
    // ---------------------------------------------------------------
    const tree = [
      'all',
      'most-popular',
      'premade-thumbnails',   // "Thumbnails" -> thumbnails.bysawr.com (see externalLinks)
      'thumbnail-maker',      // "Thumbnail Maker" -> thumbnails.bysawr.com/maker
      'premade-cutouts',      // "Cutouts"
      ['graphics', ['templates', 'psds', 'renders-pngs', 'layer-styles', 'hand-packs', 'textures-backgrounds']],
      ['editing', ['preset-packs', 'mogrt-templates', 'subtitle-packs', 'sound-effects', 'green-screen', 'transitions', 'backgrounds-loops']],
      ['animations', [
        ['youtube',   ['subscribe', 'leave-a-like', 'notification-bell']],
        ['twitch',    ['twitch-follow', 'twitch-subscribe']],
        ['kick',      ['kick-follow', 'kick-subscribe']],
        ['tiktok',    ['tiktok-follow', 'tiktok-like']],
        ['instagram', ['instagram-follow', 'instagram-like']],
        ['twitter',   ['x-follow', 'x-like']],
        ['facebook',  ['facebook-follow', 'facebook-like']],
      ]],
      ['streaming', ['live-follow', 'stream-alerts-popups', 'emotes']], // "Live Now", "Stream Graphics", "Emotes"
      // Games, alphabetical
      'among-us',
      // Apex Legends: weapon types as in the game, one collection per weapon under each.
      ['apex-legends', [
        ['apex-legends-assault-rifles', ['apex-legends-r-301', 'apex-legends-flatline', 'apex-legends-havoc', 'apex-legends-hemlok', 'apex-legends-nemesis']],
        ['apex-legends-smgs', ['apex-legends-r-99', 'apex-legends-car-smg', 'apex-legends-alternator', 'apex-legends-prowler', 'apex-legends-volt']],
        ['apex-legends-shotguns', ['apex-legends-peacekeeper', 'apex-legends-mastiff', 'apex-legends-eva-8', 'apex-legends-mozambique']],
        ['apex-legends-lmgs', ['apex-legends-spitfire', 'apex-legends-devotion', 'apex-legends-l-star', 'apex-legends-rampage']],
        ['apex-legends-marksman-rifles', ['apex-legends-g7-scout', 'apex-legends-30-30-repeater', 'apex-legends-triple-take', 'apex-legends-bocek-bow']],
        ['apex-legends-sniper-rifles', ['apex-legends-kraber', 'apex-legends-sentinel', 'apex-legends-longbow', 'apex-legends-charge-rifle']],
        ['apex-legends-pistols', ['apex-legends-wingman', 'apex-legends-re-45', 'apex-legends-p2020']],
      ]],
      'battlefield-6',
      ['call-of-duty', [
        // Weapon categories always follow the same order:
        // Assault Rifles, Battle Rifles, SMGs, Shotguns, LMGs, Marksman Rifles,
        // Sniper Rifles, Secondaries, Launchers, Melee, Misc.
        ['mw4', ['mw4-assault-rifles', 'mw4-smgs', 'mw4-shotguns', 'mw4-lmgs', 'mw4-marksman-rifles', ['mw4-sniper-rifles', ['mw4-signal-50', 'mw4-kg-7-vulcan', 'mw4-mosin-nagant', 'mw4-astaroth-57']], 'mw4-secondaries', 'mw4-misc']], // 2026
        ['black-ops-7', ['bo7-assault-rifles', 'bo7-smgs', 'bo7-shotguns', 'bo7-lmgs', ['bo7-sniper-rifles', ['bo7-vs-recon', 'bo7-xr-3-ion', 'bo7-shadow-sk', 'bo7-hawker-hx', 'bo7-strider-300']], 'bo7-secondaries', 'bo7-misc']], // 2025
        ['black-ops-6', ['bo6-assault-rifles', 'bo6-smgs', 'bo6-shotguns', 'bo6-lmgs', ['bo6-sniper-rifles', ['bo6-lr-762', 'bo6-svd', 'bo6-lw3a1-frostline', 'bo6-amr-mod-4', 'bo6-hdr']], 'bo6-handguns', 'bo6-launchers', 'bo6-melee-weapons']], // 2024
        ['mwiii', [                                                                    // 2023
          'mwiii-assault-rifles', 'mwiii-battle-rifles', 'smgs', 'mwiii-shotguns', 'mwiii-lmgs', 'mwiii-marksman-rifles',
          ['mwiii-sniper-rifles', ['katt-amr', 'longbow', 'kv-inhibitor', 'xrk-stalker', 'signal50', 'mcpr-300', 'victus-xmr', 'sp-x-80', 'la-b-300', 'fjx-imperium']],
          'mwiii-secondaries',
        ]],
        ['mwii', ['mwii-assault-rifles', 'mwii-smgs', 'mwii-marksman-rifles', ['mwii-sniper-rifles', ['mwii-signal-50', 'mwii-mcpr-300', 'mwii-la-b-300', 'mwii-fjx-imperium', 'mwii-victus-xmr', 'mwii-sp-x-80', 'mwii-carrack-300']]]], // 2022
        ['vanguard', [['vanguard-sniper-rifles', ['vanguard-kar98k', 'vanguard-3-line-rifle']]]],                                       // 2021
        ['cold-war', [['cold-war-sniper-rifles', ['cold-war-lw3-tundra', 'cold-war-pellington-703', 'cold-war-swiss-k31', 'cold-war-zrg-20mm']]]],                                       // 2020
        ['mw2019', [['mw2019-sniper-rifles', ['mw2019-ax-50']]]],                                           // 2019
        ['bo4', [['bo4-sniper-rifles', ['bo4-koshka', 'bo4-paladin']]]],                                                 // 2018
        ['ww2', [['ww2-sniper-rifles', ['ww2-kar98k', 'ww2-m1903', 'ww2-ptrs-41', 'ww2-type-38', 'ww2-m36', 'ww2-lever-action', 'ww2-lee-enfield', 'ww2-karabin', 'ww2-de-lisle', 'ww2-3-line-rifle']]]],                                                 // 2017
        ['mwr', [['mwr-sniper-rifles', ['mwr-s-tac', 'mwr-m40a3']]]],                                                 // 2016
        ['iw', [['iw-sniper-rifles', ['iw-kbs-longbow', 'iw-widowmaker', 'iw-trek-50', 'iw-tf-141', 'iw-proteus', 'iw-ebr-800', 'iw-dmr-1']]]],                                                   // 2016
        ['black-ops-3', [                                                              // 2015
          ['bo3-sniper-rifles', ['svg', 'locus', 'bo3-drakon', 'bo3-p-06', 'bo3-dragoon', 'bo3-rsa-interdiction', 'bo3-dbsr-50']],
        ]],
        ['aw', [['aw-sniper-rifles', ['aw-mors', 'aw-svo', 'aw-lynx', 'aw-lever-action']]]],                                                   // 2014
        ['ghosts', [                                                                   // 2013
          'ghosts-assault-rifles',
          ['ghosts-sniper-rifles', ['usr', 'lynx', 'l115', 'ghosts-vks']],
        ]],
        ['black-ops-2', [                                                              // 2012
          ['bo2-assault-rifles', ['bo2-an-94', 'bo2-fal-osw', 'bo2-m27', 'bo2-m8a1', 'bo2-mtar', 'bo2-scar-h', 'bo2-smr', 'bo2-swat-556', 'bo2-type-25', 'bo2-fal', 'bo2-galil', 'bo2-m16']],
          ['bo2-smgs', ['bo2-chicom-cqb', 'bo2-mp7', 'bo2-msmc', 'bo2-pdw-57', 'bo2-peacekeeper', 'bo2-skorpion-evo', 'bo2-vector-k10', 'bo2-ak-74u', 'bo2-mp5']],
          ['bo2-shotguns', ['bo2-ksg', 'bo2-m1216', 'bo2-remington-870-mcs', 'bo2-s12', 'bo2-olympia']],
          ['bo2-lmgs', ['bo2-hamr', 'bo2-lsat', 'bo2-mk-48']],
          ['bo2-sniper-rifles', ['svu-as', 'dsr50', 'ballista', 'xpr-50', 'bo2-barrett-50cal', 'bo2-barrett-m82a1', 'bo2-storm-psr']],
          ['bo2-secondaries', ['bo2-b23r', 'bo2-executioner', 'bo2-five-seven', 'bo2-kap-40', 'bo2-tac-45']],
        ]],
        ['modern-warfare-3', [                                                         // 2011
          ['mw3-sniper-rifles', ['barrett-50cal-mw3', 'l118a', 'as50', 'rsass', 'dragunov', 'msr']],
        ]],
        ['black-ops-1', [                                                              // 2010
          'bo1-assault-rifles',
          ['bo1-sniper-rifles', ['dragunov-bo1', 'wa2000-bo1', 'l96a1', 'psg-1']],
        ]],
        ['modern-warfare-2', [                                                         // 2009
          ['mw2-assault-rifles', ['mw2-acr', 'mw2-ak-47', 'mw2-f2000', 'mw2-fal', 'mw2-famas', 'mw2-m16a4', 'mw2-m4a1', 'mw2-scar-h', 'mw2-tar-21']],
          ['mw2-smgs', ['mw2-mini-uzi', 'mw2-mp5k', 'mw2-p90', 'mw2-ump45', 'mw2-vector']],
          ['mw2-shotguns', ['mw2-aa-12', 'mw2-m1014', 'mw2-spas-12', 'mw2-striker']],
          ['mw2-lmgs', ['mw2-aug-hbar', 'mw2-l86-lsw', 'mw2-m240', 'mw2-mg4', 'mw2-rpd']],
          ['mw2-sniper-rifles', ['intervention', 'barrett-50cal', 'wa2000', 'm21-ebr']],
          ['mw2-secondaries', ['mw2-g18', 'mw2-m93-raffica', 'mw2-pp2000', 'mw2-tmp']],
          'mw2-misc',
        ]],
        ['world-at-war', [['waw-sniper-rifles', ['waw-kar98k', 'waw-ptrs-41', 'waw-mosin-nagant', 'waw-springfield', 'waw-arisaka']]]],                                        // 2008
        ['cod-4', [                                                                    // 2007
          ['cod4-sniper-rifles', ['m40a3', 'r700', 'cod4-barrett-50cal', 'cod4-m21', 'cod4-dragunov']],
        ]],
        ['zombies', [
          ['blundergat', ['ray-gun', 'thundergun', 'wunderwaffe']],                    // "Wonder Weapons"
        ]],
        'call-of-duty-mobile',
        'map-screenshot-packs',
        'callsigns',
        'cod-bundles',
        'hmw',
      ]],
      // Counter Strike: weapon types as in the game, one collection per weapon under each.
      ['counter-strike', [
        ['counter-strike-pistols', ['counter-strike-glock-18', 'counter-strike-usp-s', 'counter-strike-p2000', 'counter-strike-p250', 'counter-strike-five-seven', 'counter-strike-tec-9', 'counter-strike-cz75-auto', 'counter-strike-dual-berettas', 'counter-strike-desert-eagle', 'counter-strike-r8-revolver']],
        ['counter-strike-smgs', ['counter-strike-mac-10', 'counter-strike-mp9', 'counter-strike-mp7', 'counter-strike-mp5-sd', 'counter-strike-ump-45', 'counter-strike-p90', 'counter-strike-pp-bizon']],
        ['counter-strike-rifles', ['counter-strike-ak-47', 'counter-strike-m4a4', 'counter-strike-m4a1-s', 'counter-strike-galil-ar', 'counter-strike-famas', 'counter-strike-aug', 'counter-strike-sg-553']],
        ['counter-strike-sniper-rifles', ['counter-strike-awp', 'counter-strike-ssg-08', 'counter-strike-scar-20', 'counter-strike-g3sg1']],
        ['counter-strike-shotguns', ['counter-strike-nova', 'counter-strike-xm1014', 'counter-strike-mag-7', 'counter-strike-sawed-off']],
        ['counter-strike-machine-guns', ['counter-strike-m249', 'counter-strike-negev']],
        ['counter-strike-other', ['counter-strike-zeus-x27']], // Zeus, logos, maps, item packs
      ]],
      'false-front',
      'fortnite',
      'grand-theft-auto',
      'marvel-rivals',
      'minecraft',
      ['roblox', [
        ['roblox-laststrike', ['roblox-laststrike-dsr50', 'roblox-laststrike-ballista', 'roblox-laststrike-barrett-50cal', 'roblox-laststrike-l96a1', 'roblox-laststrike-intervention']], // "Last Strike"
      ]],
      'rocket-league',
      'splitgate-2',
      'the-finals',
      // Valorant: one collection per weapon. Rifles, SMGs, Shotguns, LMGs, Sniper Rifles, Sidearms, Melee.
      ['valorant', ['valorant-vandal', 'valorant-phantom', 'valorant-bulldog', 'valorant-guardian', 'valorant-warden', 'valorant-spectre', 'valorant-stinger', 'valorant-bucky', 'valorant-judge', 'valorant-ares', 'valorant-odin', 'valorant-marshal', 'valorant-outlaw', 'valorant-operator', 'valorant-classic', 'valorant-shorty', 'valorant-frenzy', 'valorant-ghost', 'valorant-bandit', 'valorant-sheriff', 'valorant-melee']],
      // Other
      'collabs',
      'free',
      'logos',
    ];

    // Short prefixes -> the game they belong to, for auto-nesting of
    // future collections like "mw2-assault-rifles" or "waw-ptrs41".
    const aliasPrefixes = {
      'mw2':    'modern-warfare-2',
      'mw3':    'modern-warfare-3',
      'bo1':    'black-ops-1',
      'bo2':    'black-ops-2',
      'bo3':    'black-ops-3',
      'waw':    'world-at-war',
      'codm':   'call-of-duty-mobile',
      'cod4':   'cod-4',
    };

    // Top-level items that get the bold "main category" styling
    const boldSlugs = [
      'all', 'most-popular', 'premade-thumbnails', 'thumbnail-maker', 'premade-cutouts', 'graphics', 'editing',
      'animations', 'streaming', 'among-us', 'apex-legends', 'battlefield-6', 'call-of-duty',
      'counter-strike', 'false-front', 'fortnite', 'grand-theft-auto', 'marvel-rivals', 'minecraft',
      'roblox', 'rocket-league', 'splitgate-2', 'the-finals', 'valorant', 'collabs', 'free', 'logos',
    ];

    // ---- Flatten the tree into lookup maps ----
    const parentOf = {};   // slug -> parent slug per the tree
    const flatOrder = [];  // DFS order

    (function walk(nodes, parent) {
      nodes.forEach(node => {
        const slug = Array.isArray(node) ? node[0] : node;
        const kids = Array.isArray(node) ? node[1] : null;
        flatOrder.push(slug);
        if (parent) parentOf[slug] = parent;
        if (kids) walk(kids, slug);
      });
    })(tree, null);

    // Map slug -> <li> element
    const itemsBySlug = {};
    Array.from(list.children).forEach(li => {
      const link = li.querySelector('a');
      if (!link) return;
      const slug = link.getAttribute('href').replace(/\/+$/, '').split('/').pop();
      itemsBySlug[slug] = li;
      li.dataset.slug = slug;
    });

    // ---- Auto-nesting of unknown slugs ----
    const inTree = new Set(flatOrder);
    const prefixCandidates = flatOrder.slice().sort((a, b) => b.length - a.length);
    const aliasCandidates = Object.keys(aliasPrefixes).sort((a, b) => b.length - a.length);
    Object.keys(itemsBySlug).forEach(slug => {
      if (inTree.has(slug)) return;
      let parent = prefixCandidates.find(p => slug.indexOf(p + '-') === 0);
      if (!parent) {
        const alias = aliasCandidates.find(a => slug.indexOf(a + '-') === 0);
        if (alias) parent = aliasPrefixes[alias];
      }
      if (!parent || !inTree.has(parent)) return; // -> bottom of the menu
      parentOf[slug] = parent;
      flatOrder.push(slug);
      inTree.add(slug);
    });

    // ---- Effective structure: skip tree nodes that have no Payhip
    // collection yet. Their children are promoted to the nearest
    // existing ancestor until the collection is created. ----
    const eParent = {};    // slug -> nearest existing ancestor (or null)
    const eChildren = {};  // slug -> [existing child slugs, in order]
    const eDepth = {};     // slug -> effective depth
    const eRoots = [];

    flatOrder.forEach(slug => {
      if (!itemsBySlug[slug]) return;
      let p = parentOf[slug];
      while (p && !itemsBySlug[p]) p = parentOf[p];
      eParent[slug] = p || null;
      if (p) {
        eDepth[slug] = eDepth[p] + 1;
        (eChildren[p] = eChildren[p] || []).push(slug);
      } else {
        eDepth[slug] = 0;
        eRoots.push(slug);
      }
    });

    // Tag visual levels from effective depth
    Object.keys(eDepth).forEach(slug => {
      const li = itemsBySlug[slug];
      const depth = eDepth[slug];
      if (depth === 0 && boldSlugs.includes(slug)) li.dataset.level = '1';
      else if (depth === 2)                        li.dataset.level = '2';
      else if (depth >= 3)                         li.dataset.level = '3';
      // Bold game titles under Call of Duty
      if (eParent[slug] === 'call-of-duty') li.setAttribute('data-game', '');
    });

    // ---- Reorder the DOM: depth-first through the effective tree ----
    function appendSubtree(slug) {
      list.appendChild(itemsBySlug[slug]);
      (eChildren[slug] || []).forEach(appendSubtree);
    }
    eRoots.forEach(appendSubtree);

    // Slugs with no prefix match go to the bottom of the menu.
    Object.keys(itemsBySlug).forEach(slug => {
      if (eDepth[slug] === undefined) list.appendChild(itemsBySlug[slug]);
    });

    // ---- Visibility helpers (class-based so CSS can animate) ----
    function hideItem(slug) {
      const li = itemsBySlug[slug];
      if (li) li.classList.add('sm-hidden');
    }
    function showItem(slug) {
      const li = itemsBySlug[slug];
      if (li) li.classList.remove('sm-hidden');
    }
    function setExpanded(slug, expanded) {
      const li = itemsBySlug[slug];
      const cw = li && li.querySelector('.chevron-wrapper');
      if (!cw) return;
      cw.setAttribute('data-expanded', expanded ? 'true' : 'false');
      cw.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    }

    // Recursively hide a node's whole subtree and reset its chevrons
    function collapseSubtree(slug) {
      (eChildren[slug] || []).forEach(child => {
        hideItem(child);
        collapseSubtree(child);
      });
      setExpanded(slug, false);
    }

    function collapseAll() {
      eRoots.forEach(collapseSubtree);
    }

    function addChevronAndToggle(parentSlug) {
      const parentLi = itemsBySlug[parentSlug];
      if (!parentLi) return;
      const parentLink = parentLi.querySelector('a');
      if (parentLink.querySelector('.chevron-wrapper')) return;

      const chevronWrapper = document.createElement('div');
      chevronWrapper.className = 'chevron-wrapper';
      chevronWrapper.style.flexShrink = '0';
      chevronWrapper.style.marginLeft = 'auto';
      chevronWrapper.style.display = 'flex';
      chevronWrapper.style.alignItems = 'center';
      chevronWrapper.style.justifyContent = 'center';
      chevronWrapper.style.padding = '0.5em';
      chevronWrapper.style.cursor = 'pointer';
      chevronWrapper.style.borderRadius = '9999px';
      chevronWrapper.setAttribute('role', 'button');
      chevronWrapper.setAttribute('aria-label', 'Toggle subcategories');
      chevronWrapper.setAttribute('aria-expanded', 'false');
      chevronWrapper.setAttribute('data-expanded', 'false');

      const chevron = document.createElement('span');
      chevron.className = 'chevron';
      chevron.innerHTML = '<iconify-icon icon="tabler:chevron-down" width="1.5em" height="1.5em" style="color: #a4a2ab;"></iconify-icon>';

      chevronWrapper.appendChild(chevron);
      parentLink.appendChild(chevronWrapper);
      parentLink.style.display = 'flex';
      parentLink.style.alignItems = 'center';

      chevronWrapper.addEventListener('mouseenter', () => {
        chevronWrapper.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
      });
      chevronWrapper.addEventListener('mouseleave', () => {
        chevronWrapper.style.backgroundColor = 'transparent';
      });

      function toggle(event) {
        event.preventDefault();
        event.stopPropagation();
        const isExpanded = chevronWrapper.getAttribute('data-expanded') === 'true';

        if (eDepth[parentSlug] === 0) {
          // Accordion behaviour between top-level categories
          collapseAll();
          if (!isExpanded) {
            eChildren[parentSlug].forEach(showItem);
            setExpanded(parentSlug, true);
          }
        } else if (isExpanded) {
          collapseSubtree(parentSlug);
        } else {
          eChildren[parentSlug].forEach(showItem);
          setExpanded(parentSlug, true);
        }
      }

      // The chevron is not focusable: a press must never move focus
      // anywhere (that's what caused the brief dark ring/edge flash).
      chevronWrapper.addEventListener('mousedown', function(event) {
        event.preventDefault();
      });
      chevronWrapper.addEventListener('touchstart', function() {
        if (document.activeElement) document.activeElement.blur();
      }, { passive: true });

      chevronWrapper.addEventListener('click', toggle);
    }

    Object.keys(eChildren).forEach(addChevronAndToggle);

    function showDefault() {
      Object.keys(itemsBySlug).forEach(slug => {
        if (eParent[slug]) hideItem(slug);
        else showItem(slug);
      });
      collapseAll();
      noResults.style.display = 'none';
      expandForCurrentPage();
    }

    // Auto-expand the category tree for the collection page you're on,
    // and scroll it into view inside the sidebar.
    function expandForCurrentPage() {
      const current = location.pathname.replace(/\/+$/, '').split('/').pop();
      if (!itemsBySlug[current] || eDepth[current] === undefined) return;

      let ancestor = eParent[current];
      while (ancestor) {
        eChildren[ancestor].forEach(showItem);
        showItem(ancestor);
        setExpanded(ancestor, true);
        ancestor = eParent[ancestor];
      }
      // If the current page itself has subcategories, open them too
      if (eChildren[current]) {
        eChildren[current].forEach(showItem);
        setExpanded(current, true);
      }

      const li = itemsBySlug[current];
      if (li && list.scrollHeight > list.clientHeight) {
        list.scrollTop = Math.max(0, li.offsetTop - list.offsetTop - 120);
      }
    }

    showDefault();

    // Search filtering with parent visibility (walks all ancestor levels)
    searchInput.addEventListener('input', function() {
      const searchTerm = this.value.toLowerCase().trim();

      if (searchTerm === '') {
        showDefault();
        return;
      }

      Object.keys(itemsBySlug).forEach(slug => {
        hideItem(slug);
        setExpanded(slug, false);
      });

      let matches = 0;
      Object.keys(itemsBySlug).forEach(slug => {
        const li = itemsBySlug[slug];
        if (!li.textContent.toLowerCase().includes(searchTerm)) return;

        matches++;
        showItem(slug);
        // Show and expand every ancestor so the match is visible in context
        let parent = eParent[slug];
        while (parent) {
          showItem(parent);
          setExpanded(parent, true);
          parent = eParent[parent];
        }
      });

      noResults.style.display = matches === 0 ? 'block' : 'none';
    });

    // Escape clears the search
    searchInput.addEventListener('keydown', function(event) {
      if (event.key === 'Escape') {
        this.value = '';
        showDefault();
      }
    });

  });
})();
