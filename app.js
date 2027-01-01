'use strict';

const LS_KEY = 'miGames.userState.v1';

const SVG = {
  play: '<svg class="ic ic-fill" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
  heart: '<svg class="ic" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  star: '<svg class="ic ic-fill" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  copy: '<svg class="ic" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  check: '<svg class="ic" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
  edit: '<svg class="ic" viewBox="0 0 24 24"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
  trash: '<svg class="ic" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  chevron: '<svg class="ic" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>',
  bolt: '<svg class="ic" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  globe: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  cpu: '<svg class="ic" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>',
  plus: '<svg class="ic ic-lg" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
};

const CHROME_OPTIMIZE_ITEMS = [
  {
    id: 'chrome-hw-accel',
    cmd: 'chrome://settings/system',
    target: 'ON',
    desc: 'Ieslēdz „Use graphics acceleration when available” un pārstartē Chrome.',
  },
  {
    id: 'chrome-angle',
    cmd: 'chrome://flags/#use-angle',
    target: 'D3D11',
    desc: 'Choose ANGLE graphics backend → iestati D3D11 (stabilākais 3D dzinis uz Windows).',
  },
  {
    id: 'chrome-raster',
    cmd: 'chrome://flags/#enable-gpu-rasterization',
    target: 'Enabled',
    desc: 'GPU rasterization → Enabled (zīmē grafiku caur videokarti, nevis procesoru).',
  },
  {
    id: 'chrome-blocklist',
    cmd: 'chrome://flags/#ignore-gpu-blocklist',
    target: 'Enabled',
    desc: 'Override software rendering list → Enabled (ļauj videokartei darboties visās 3D/WebGPU spēlēs).',
  },
  {
    id: 'win-gpu-pref',
    cmd: 'ms-settings:display-advancedgraphics',
    target: 'High Perf',
    desc: 'Windows Graphics Settings (Win+R → ielīmē) → pievieno Google Chrome → High Performance.',
  },
];

const EXTRA_OPTIMIZE_CHECKS = [
  {
    id: 'nv-power',
    label: 'NVIDIA Control Panel → Program Settings → chrome.exe → Power management: Prefer maximum performance',
  },
  {
    id: 'nv-latency',
    label: 'NVIDIA Control Panel → chrome.exe → Low Latency Mode: On / Ultra · Threaded optimization: On',
  },
  {
    id: 'nv-shader',
    label: 'NVIDIA Control Panel → Global Settings → Shader Cache Size: 10 GB (daudz ātrāka AI spēļu ielāde!)',
  },
];

const CLEAN_CHROME_CMD = '"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --user-data-dir="%LOCALAPPDATA%\\Chrome-AI-Games" --disable-extensions --force-high-performance-gpu --enable-unsafe-webgpu';

let catalog = { updatedAt: '', collections: [], icons: [], platforms: [], games: [] };
let user = loadUserState();

let state = {
  tab: 'mag',
  collection: 'all',
  viewMode: localStorage.getItem('miGames.viewMode') || 'grouped',
  sort: localStorage.getItem('miGames.sort') || 'curated',
  search: '',
  model: 'all',
  mpOnly: false,
  collapsedShelves: new Set(),
  modalIcon: 'game.png',
  modalCover: null,
};

const $ = (id) => document.getElementById(id);

function loadUserState() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
    return {
      likedIds: Array.isArray(raw.likedIds) ? raw.likedIds : [],
      customGames: Array.isArray(raw.customGames) ? raw.customGames : [],
      customPlatforms: Array.isArray(raw.customPlatforms) ? raw.customPlatforms : [],
      customCollections: Array.isArray(raw.customCollections) ? raw.customCollections : [],
      optDone: raw.optDone && typeof raw.optDone === 'object' ? raw.optDone : {},
    };
  } catch {
    return { likedIds: [], customGames: [], customPlatforms: [], customCollections: [], optDone: {} };
  }
}

function saveUserState() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(user));
  } catch {
    showToast('Pārlūka atmiņa pilna — pamēģini mazāku bildi vai eksportē rezerves kopiju.');
  }
}

let toastTimer;
function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : 'https://' + trimmed;
  try {
    const u = new URL(withProto);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    return u.toString();
  } catch {
    return null;
  }
}

function guessMetaFromUrl(urlStr) {
  const u = new URL(urlStr);
  const host = u.hostname.replace(/^www\./i, '');
  const parts = u.pathname.split('/').filter(Boolean);
  const slug = parts.length ? parts[parts.length - 1] : host.split('.')[0];
  const title = decodeURIComponent(slug).replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).trim() || host;
  return { title, platform: host };
}

function modelClass(model) {
  const m = String(model || '').toLowerCase();
  if (m.includes('astra')) return 'pill-astra';
  if (m.includes('opus')) return 'pill-opus';
  if (m.includes('grok')) return 'pill-grok';
  return 'pill-other';
}

function toneClass(model) {
  const m = String(model || '').toLowerCase();
  if (m.includes('astra')) return 'tone-astra';
  if (m.includes('opus')) return 'tone-opus';
  if (m.includes('grok')) return 'tone-grok';
  return 'tone-other';
}

function readSmallCover(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) return reject(new Error('Izvēlies attēla failu.'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Neizdevās nolasīt attēlu.'));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 640;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        const webp = canvas.toDataURL('image/webp', 0.8);
        resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => resolve(reader.result);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function allGamesMerged() {
  const custom = user.customGames.map((g) => ({ ...g, isCustom: true }));
  const curated = (catalog.games || []).map((g) => ({ ...g, isCustom: false }));
  return [...custom, ...curated];
}

function allCollectionsMerged() {
  const list = [...(catalog.collections || []), ...(user.customCollections || [])];
  for (const g of user.customGames) if (g.collection) list.push(g.collection);
  return [...new Set(list.filter(Boolean))];
}

function isLiked(game) { return user.likedIds.includes(game.id); }

function toggleLike(gameId) {
  const idx = user.likedIds.indexOf(gameId);
  if (idx >= 0) {
    user.likedIds.splice(idx, 1);
    showToast('Noņemts no Maniem favorītiem');
  } else {
    user.likedIds.push(gameId);
    showToast('Pievienots Maniem favorītiem');
  }
  saveUserState();
  render();
}

function baseTabGames() {
  const all = allGamesMerged();
  if (state.tab === 'mag') return all.filter((g) => g.magFavorite);
  if (state.tab === 'mine') return all.filter((g) => isLiked(g));
  return all;
}

function sortGames(list) {
  const arr = [...list];
  if (state.sort === 'newest') arr.sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0));
  else if (state.sort === 'alpha') arr.sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), 'lv'));
  return arr;
}

function filteredGames() {
  const q = state.search.trim().toLowerCase();
  let list = baseTabGames();

  if (state.collection === '__none__') list = list.filter((g) => !g.collection);
  else if (state.collection !== 'all') list = list.filter((g) => g.collection === state.collection);

  if (state.model === 'Astra 6.3') list = list.filter((g) => (g.model || '').toLowerCase().includes('astra'));
  else if (state.model === 'Opus 5.6') list = list.filter((g) => (g.model || '').toLowerCase().includes('opus'));
  else if (state.model === 'Grok 5') list = list.filter((g) => (g.model || '').toLowerCase().includes('grok'));
  else if (state.model === 'other') list = list.filter((g) => !/astra|opus|grok/i.test(g.model || ''));
  if (state.mpOnly) list = list.filter((g) => g.multiplayer);

  if (q) {
    list = list.filter((g) =>
      [g.title, g.platform, g.model, g.collection, g.description, g.note, ...(g.tags || [])]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }
  return sortGames(list);
}

function updateOptimizeBadge() {
  const total = CHROME_OPTIMIZE_ITEMS.length + EXTRA_OPTIMIZE_CHECKS.length;
  const done = [...CHROME_OPTIMIZE_ITEMS, ...EXTRA_OPTIMIZE_CHECKS].filter((i) => user.optDone[i.id]).length;
  $('optBadge').textContent = `${done}/${total}`;
}

function renderCollectionPills() {
  const games = baseTabGames();
  const cols = allCollectionsMerged();
  const uncatCount = games.filter((g) => !g.collection).length;

  const pills = [
    `<button class="col-pill ${state.collection === 'all' ? 'active' : ''}" data-col="all">Visas <span class="col-count">${games.length}</span></button>`,
    ...cols.map((c) => {
      const cnt = games.filter((g) => g.collection === c).length;
      if (cnt === 0 && state.collection !== c) return '';
      return `<button class="col-pill ${state.collection === c ? 'active' : ''}" data-col="${esc(c)}">${esc(c)} <span class="col-count">${cnt}</span></button>`;
    }).filter(Boolean),
  ];

  if (uncatCount > 0) {
    pills.push(`<button class="col-pill ${state.collection === '__none__' ? 'active' : ''}" data-col="__none__">Citas <span class="col-count">${uncatCount}</span></button>`);
  }
  $('collectionPills').innerHTML = pills.join('');
}

function gameCardHtml(g) {
  const hasCover = Boolean(g.cover);
  const liked = isLiked(g);
  return `
    <article class="card">
      <a class="card-cover ${hasCover ? '' : toneClass(g.model)}" href="${esc(g.url)}" target="_blank" rel="noopener" title="Spēlēt ${esc(g.title)}">
        ${hasCover
          ? `<img class="card-cover-img" src="${esc(g.cover)}" alt="${esc(g.title)}" loading="lazy" /><div class="card-cover-gradient"></div>`
          : `<div class="card-cover-placeholder"><img src="icons/${esc(g.icon || 'game.png')}" alt="" /></div>`
        }
        <div class="cover-play-ring"><span>${SVG.play}</span></div>
        <div class="cover-top-left">
          <span class="pill ${modelClass(g.model)}">${esc(g.model || 'AI')}</span>
          ${g.multiplayer ? '<span class="pill pill-mp">MP</span>' : ''}
          ${g.isCustom ? '<span class="pill pill-custom">Mana</span>' : ''}
        </div>
      </a>
      <div class="cover-top-right">
        ${g.magFavorite && state.tab !== 'mag' ? `<span class="mag-star-badge" title="Mag izlases favorīts">${SVG.star} Mag</span>` : ''}
        <button class="heart-btn ${liked ? 'active' : ''}" data-like="${esc(g.id)}" title="${liked ? 'Noņemt no Maniem favorītiem' : 'Saglabāt Manos favorītos'}">${SVG.heart}</button>
      </div>

      <div class="card-body">
        <div class="card-title-row">
          <div style="min-width:0;flex:1">
            <div class="card-title" title="${esc(g.title)}">${esc(g.title)}</div>
            <div class="card-submeta">
              <span class="pill pill-plat">${esc(g.platform || 'Web')}</span>
              ${g.collection ? `<span class="pill pill-col" data-jump-col="${esc(g.collection)}">${esc(g.collection)}</span>` : ''}
            </div>
          </div>
        </div>

        ${g.note ? `<div class="card-note" title="${esc(g.note)}">${esc(g.note)}</div>` : ''}
        ${!g.note && g.description ? `<p class="card-desc">${esc(g.description)}</p>` : ''}
        ${(g.tags && g.tags.length) ? `<div class="tag-list">${g.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}

        <div class="card-footer">
          <a class="btn btn-play" href="${esc(g.url)}" target="_blank" rel="noopener">${SVG.play}<span>Spēlēt</span></a>
          <button class="btn-mini" data-copy-url="${esc(g.url)}" title="Kopēt spēles linku">${SVG.copy}</button>
          ${g.isCustom ? `<button class="btn-mini" data-edit-custom="${esc(g.id)}" title="Rediģēt">${SVG.edit}</button><button class="btn-mini btn-danger-mini" data-del-custom="${esc(g.id)}" title="Dzēst">${SVG.trash}</button>` : ''}
        </div>
      </div>
    </article>
  `;
}

function renderOptimizeTab() {
  const allChecks = [...CHROME_OPTIMIZE_ITEMS, ...EXTRA_OPTIMIZE_CHECKS];
  const doneCount = allChecks.filter((i) => user.optDone[i.id]).length;
  const pct = Math.round((doneCount / allChecks.length) * 100);

  return `
    <div class="opt-wrap">
      <section class="opt-hero">
        <div class="opt-kicker">${SVG.bolt}<span>AI Browser Gaming Optimizācija</span></div>
        <h2>Gludākas AI 3D pārlūka spēles bez lagiem</h2>
        <p>Uzspied uz jebkuras rindas, lai <b>nokopētu adresi ar 1 klikšķi</b>, ielīmē to Chrome adrešu joslā un iestati norādīto vērtību. Tavi atzīmētie soļi saglabājas šajā pārlūkā.</p>
        <div class="opt-progress-row">
          <div class="opt-bar"><div class="opt-bar-fill" style="width:${pct}%"></div></div>
          <span class="opt-progress-text">${doneCount} / ${allChecks.length} izpildīti (${pct}%)</span>
        </div>
      </section>

      <section class="opt-section">
        <div class="opt-sec-title">${SVG.globe}<span>1-klikšķa Chrome & Windows iestatījumi (uzspied, lai kopētu)</span></div>
        ${CHROME_OPTIMIZE_ITEMS.map((item) => {
          const checked = Boolean(user.optDone[item.id]);
          return `
            <div class="copy-row ${checked ? 'done' : ''}">
              <input type="checkbox" class="opt-check" data-opt-check="${esc(item.id)}" ${checked ? 'checked' : ''} title="Atzīmēt kā izdarītu" />
              <div class="copy-main" data-copy-text="${esc(item.cmd)}">
                <span class="copy-cmd">${esc(item.cmd)}</span>
                <span class="copy-desc">${esc(item.desc)}</span>
              </div>
              <button type="button" class="copy-pill" data-copy-text="${esc(item.cmd)}">${SVG.copy}<span>${esc(item.target)}</span></button>
            </div>
          `;
        }).join('')}
      </section>

      <div class="opt-grid-2">
        <section class="opt-section">
          <div class="opt-sec-title">${SVG.star}<span>Labākie pārlūki AI spēlēm</span></div>
          <ul class="opt-list">
            <li><span class="rank-tag">#1</span><span><b>Google Chrome</b> — ātrākais WebGPU / WebGL2 / WASM. Tīrs profils bez paplašinājumiem = maks. FPS.</span></li>
            <li><span class="rank-tag">#2</span><span><b>Microsoft Edge</b> — saudzīgāks RAM, ja paralēli tur daudz atvērtu ciļņu.</span></li>
            <li><span class="rank-tag">#3</span><span><b>Brave</b> — viegls un ātrs, bet uzmanies, vai <i>Shields</i> nebloķē 3D spēles skaņu vai multiplayer.</span></li>
          </ul>
        </section>

        <section class="opt-section">
          <div class="opt-sec-title">${SVG.cpu}<span>NVIDIA Control Panel → chrome.exe</span></div>
          <ul class="opt-list">
            ${EXTRA_OPTIMIZE_CHECKS.map((item) => {
              const checked = Boolean(user.optDone[item.id]);
              return `
                <li>
                  <input type="checkbox" class="opt-check" data-opt-check="${esc(item.id)}" ${checked ? 'checked' : ''} />
                  <span style="${checked ? 'text-decoration:line-through;opacity:0.7' : ''}">${esc(item.label)}</span>
                </li>
              `;
            }).join('')}
          </ul>
        </section>
      </div>

      <section class="opt-section">
        <div class="opt-sec-title">${SVG.bolt}<span>Pro triks: tīrs Chrome spēļu logs (0 paplašinājumu)</span></div>
        <div class="copy-row">
          <div class="copy-main" data-copy-text="${esc(CLEAN_CHROME_CMD)}">
            <span class="copy-cmd">${esc(CLEAN_CHROME_CMD)}</span>
            <span class="copy-desc">Ielīmē Windows saīsnē vai Win+R — atver tīru, ātru Chrome spēļu profilu bez taviem ikdienas paplašinājumiem un tabiem.</span>
          </div>
          <button type="button" class="copy-pill" data-copy-text="${esc(CLEAN_CHROME_CMD)}">${SVG.copy}<span>Kopēt</span></button>
        </div>
        <div class="opt-tip-box">
          <b>Kāpēc pirmās 30–60 sekundes reizēm raustās?</b> AI pārlūka spēles pirmajā reizē kompilē grafikas efektus (<i>shaders</i>) tieši spēles laikā. Pēc minūtes tie saglabājas kešā un nākamajās reizēs spēle iet krietni gludāk. Uz 16 GB RAM datoriem pirms spēlēšanas aizver smagos fona tabus.
        </div>
      </section>
    </div>
  `;
}

function render() {
  const all = allGamesMerged();
  $('cntMag').textContent = all.filter((g) => g.magFavorite).length;
  $('cntMine').textContent = all.filter((g) => isLiked(g)).length;
  $('cntAll').textContent = all.length;
  $('cntPlat').textContent = (catalog.platforms || []).length + user.customPlatforms.length;
  updateOptimizeBadge();

  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === state.tab));

  const isGameTab = ['mag', 'mine', 'all'].includes(state.tab);
  $('filterBar').classList.toggle('hidden', !isGameTab);
  $('shelfBar').classList.toggle('hidden', !isGameTab);
  $('mineBanner').classList.toggle('hidden', state.tab !== 'mine');
  $('sortSelect').value = state.sort;
  $('btnViewGrouped').classList.toggle('active', state.viewMode === 'grouped');
  $('btnViewGrid').classList.toggle('active', state.viewMode === 'grid');

  const main = $('mainContent');
  const empty = $('emptyState');

  if (state.tab === 'optimize') {
    empty.classList.add('hidden');
    main.innerHTML = renderOptimizeTab();
    return;
  }

  if (state.tab === 'platforms') {
    empty.classList.add('hidden');
    const plats = [
      ...(catalog.platforms || []).map((p) => ({ ...p, isCustom: false })),
      ...user.customPlatforms.map((p) => ({ ...p, isCustom: true })),
    ];
    main.innerHTML = `<div class="card-grid">` + plats.map((p) => {
      let host = p.url;
      try { host = new URL(p.url).hostname.replace(/^www\./, ''); } catch {}
      return `
        <article class="card card-plat">
          <div class="card-head">
            <div class="card-title-wrap">
              <div class="plat-icon-frame"><img src="icons/${esc(p.icon || 'compass.png')}" alt="" /></div>
              <div style="min-width:0">
                <div class="card-title">${esc(p.name)}</div>
                <div class="card-submeta">
                  <span class="pill pill-astra">${esc(p.badge || 'Platforma')}</span>
                  <span class="pill pill-plat">${esc(host)}</span>
                  ${p.isCustom ? '<span class="pill pill-custom">Mana</span>' : ''}
                </div>
              </div>
            </div>
            ${p.isCustom ? `<button class="btn-mini btn-danger-mini" data-del-plat="${esc(p.id)}" title="Noņemt">${SVG.trash}</button>` : ''}
          </div>
          <p class="card-desc">${esc(p.description)}</p>
          <div class="card-footer">
            <a class="btn btn-play" href="${esc(p.url)}" target="_blank" rel="noopener">${SVG.play}<span>Atvērt platformu</span></a>
            <button class="btn-mini" data-copy-url="${esc(p.url)}" title="Kopēt linku">${SVG.copy}</button>
          </div>
        </article>
      `;
    }).join('') + `
      <article class="card card-plat card-add-plat" id="btnAddPlatformCard">
        <div style="margin-bottom:8px">${SVG.plus}</div>
        <strong>Pievienot savu platformu</strong>
        <span style="font-size:0.81rem;margin-top:4px">Saglabāsies tavā pārlūkā</span>
      </article>
    </div>`;
    return;
  }

  renderCollectionPills();
  const games = filteredGames();
  if (!games.length) {
    main.innerHTML = '';
    empty.classList.remove('hidden');
    empty.innerHTML = state.tab === 'mine'
      ? `<h3>Tavs favorītu saraksts vēl ir tukšs</h3><p>Spied sirsniņu uz jebkuras spēles sadaļā <b>Mag Favorites</b> vai ielīmē savu spēles linku augšējā joslā.</p>`
      : `<h3>Pēc šī filtra spēles neatradās</h3><p>Pamēģini notīrīt meklētāju vai izvēlēties „Visas”.</p>`;
    return;
  }

  empty.classList.add('hidden');
  const shouldGroup = state.viewMode === 'grouped' && state.collection === 'all' && !state.search.trim();
  if (!shouldGroup) {
    main.innerHTML = `<div class="card-grid">${games.map(gameCardHtml).join('')}</div>`;
    return;
  }

  const groups = new Map();
  for (const col of allCollectionsMerged()) groups.set(col, []);
  const uncat = [];
  for (const g of games) {
    if (g.collection) {
      if (!groups.has(g.collection)) groups.set(g.collection, []);
      groups.get(g.collection).push(g);
    } else {
      uncat.push(g);
    }
  }
  if (uncat.length) groups.set('Citas spēles', uncat);

  const sections = [];
  for (const [name, list] of groups.entries()) {
    if (!list.length) continue;
    const collapsed = state.collapsedShelves.has(name);
    sections.push(`
      <section class="shelf-section ${collapsed ? 'collapsed' : ''}">
        <div class="shelf-header" data-toggle-shelf="${esc(name)}">
          <div class="shelf-header-left">
            <span class="shelf-chevron">${SVG.chevron}</span>
            <h2 class="shelf-title">${esc(name)}</h2>
            <span class="shelf-count">${list.length}</span>
          </div>
        </div>
        <div class="card-grid">${list.map(gameCardHtml).join('')}</div>
      </section>
    `);
  }
  main.innerHTML = sections.join('');
}

async function copyText(text, triggerBtn = null) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(`Nokopēts: ${text.length > 48 ? text.slice(0, 48) + '…' : text}`);
    if (triggerBtn && triggerBtn.classList.contains('copy-pill')) {
      const prev = triggerBtn.innerHTML;
      triggerBtn.classList.add('copied');
      triggerBtn.innerHTML = `${SVG.check}<span>Nokopēts</span>`;
      setTimeout(() => {
        triggerBtn.classList.remove('copied');
        triggerBtn.innerHTML = prev;
      }, 1500);
    }
  } catch {
    prompt('Nokopē šo adresi (Ctrl+C):', text);
  }
}

function openModal(id) { $(id).classList.remove('hidden'); $(id).setAttribute('aria-hidden', 'false'); }
function closeModal(id) { $(id).classList.add('hidden'); $(id).setAttribute('aria-hidden', 'true'); }

function renderIconPicker(selected) {
  state.modalIcon = selected || 'game.png';
  const icons = (catalog.icons && catalog.icons.length) ? catalog.icons : ['game.png', 'rocket.png', 'star.png', 'fire.png'];
  $('gameIconPicker').innerHTML = `
    <div style="font-size:0.78rem;color:#94a3b8;margin-bottom:7px">Ikona (ja nav pievienots ekrānuzņēmums)</div>
    <div class="icon-options">
      ${icons.map((ic) => `
        <button type="button" class="icon-opt ${ic === state.modalIcon ? 'selected' : ''}" data-pick-icon="${esc(ic)}">
          <img src="icons/${esc(ic)}" alt="" loading="lazy" />
        </button>
      `).join('')}
    </div>
  `;
}

function updateModalCoverPreview(src) {
  const img = $('fCoverPreview');
  const empty = $('fCoverEmpty');
  const rm = $('btnRemoveCover');
  if (src) {
    img.src = src; img.classList.remove('hidden'); empty.classList.add('hidden'); rm.classList.remove('hidden');
  } else {
    img.src = ''; img.classList.add('hidden'); empty.classList.remove('hidden'); rm.classList.add('hidden');
  }
}

function openGameModal(game = null, prefillUrl = '') {
  $('gameModalTitle').textContent = game ? 'Rediģēt savu spēli' : 'Pievienot savu spēli';
  $('fId').value = game?.id || '';
  $('fUrl').value = game?.url || prefillUrl || '';
  $('fTitle').value = game?.title || '';
  $('fModel').value = game?.model || 'Astra 6.3';
  $('fPlatform').value = game?.platform || '';
  $('fNote').value = game?.note || '';
  $('fMineFav').checked = game ? isLiked(game) : true;
  $('fMp').checked = Boolean(game?.multiplayer);

  const cols = allCollectionsMerged();
  const selCol = game?.collection || '';
  $('fCollection').innerHTML = [
    `<option value="">— Bez kolekcijas —</option>`,
    ...cols.map((c) => `<option value="${esc(c)}" ${c === selCol ? 'selected' : ''}>${esc(c)}</option>`),
    `<option value="__new__">+ Izveidot jaunu kolekciju…</option>`,
  ].join('');
  $('newColInlineWrap').classList.add('hidden');
  $('fNewCollection').value = '';

  state.modalCover = game?.cover || null;
  updateModalCoverPreview(state.modalCover);
  renderIconPicker(game?.icon || 'game.png');
  openModal('gameModal');
  setTimeout(() => $('fUrl').focus(), 40);
}

function saveCustomGame(andOpen = false) {
  const url = normalizeUrl($('fUrl').value);
  if (!url) return showToast('Ievadi derīgu spēles linku!');
  const guessed = guessMetaFromUrl(url);

  let collection = $('fCollection').value;
  if (collection === '__new__') {
    collection = $('fNewCollection').value.trim();
    if (collection && !user.customCollections.includes(collection)) user.customCollections.push(collection);
  }

  const existingId = $('fId').value;
  const wantLiked = $('fMineFav').checked;
  let saved;

  if (existingId) {
    saved = user.customGames.find((g) => g.id === existingId);
    if (saved) {
      saved.url = url;
      saved.title = $('fTitle').value.trim() || guessed.title;
      saved.model = $('fModel').value;
      saved.platform = $('fPlatform').value.trim() || guessed.platform;
      saved.collection = collection;
      saved.note = $('fNote').value.trim();
      saved.multiplayer = $('fMp').checked;
      saved.icon = state.modalIcon;
      saved.cover = state.modalCover;
    }
  } else {
    saved = {
      id: 'user-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      title: $('fTitle').value.trim() || guessed.title,
      url,
      model: $('fModel').value,
      platform: $('fPlatform').value.trim() || guessed.platform,
      collection,
      note: $('fNote').value.trim(),
      description: '',
      tags: [],
      multiplayer: $('fMp').checked,
      magFavorite: false,
      icon: state.modalIcon,
      cover: state.modalCover,
      createdAt: new Date().toISOString(),
    };
    user.customGames.unshift(saved);
  }

  if (saved) {
    const idx = user.likedIds.indexOf(saved.id);
    if (wantLiked && idx === -1) user.likedIds.push(saved.id);
    if (!wantLiked && idx >= 0) user.likedIds.splice(idx, 1);
  }

  saveUserState();
  closeModal('gameModal');
  if (!existingId && wantLiked) state.tab = 'mine';
  render();
  showToast(existingId ? 'Spēle atjaunināta!' : `Saglabāta: ${saved.title}`);
  if (andOpen && saved) window.open(saved.url, '_blank', 'noopener');
}

// Event Listeners
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => { state.tab = btn.dataset.tab; state.collection = 'all'; render(); });
});
$('btnGoOptimize').addEventListener('click', () => { state.tab = 'optimize'; render(); });

$('searchInput').addEventListener('input', (e) => { state.search = e.target.value; render(); });
$('modelFilter').addEventListener('change', (e) => { state.model = e.target.value; render(); });
$('btnMpFilter').addEventListener('click', () => {
  state.mpOnly = !state.mpOnly;
  $('btnMpFilter').classList.toggle('active', state.mpOnly);
  render();
});
$('sortSelect').addEventListener('change', (e) => {
  state.sort = e.target.value;
  localStorage.setItem('miGames.sort', state.sort);
  render();
});
['btnViewGrouped', 'btnViewGrid'].forEach((id) => {
  $(id).addEventListener('click', () => {
    state.viewMode = $(id).dataset.view;
    localStorage.setItem('miGames.viewMode', state.viewMode);
    render();
  });
});

$('collectionPills').addEventListener('click', (e) => {
  const pill = e.target.closest('[data-col]');
  if (pill) { state.collection = pill.dataset.col; render(); }
});

$('btnAddGame').addEventListener('click', () => openGameModal(null, $('quickUrl').value.trim()));
$('btnQuickOpen').addEventListener('click', () => {
  const url = normalizeUrl($('quickUrl').value);
  if (!url) return showToast('Ielīmē derīgu spēles linku!');
  window.open(url, '_blank', 'noopener');
});
$('btnQuickSave').addEventListener('click', () => {
  const raw = $('quickUrl').value.trim();
  if (!raw) return openGameModal();
  const url = normalizeUrl(raw);
  if (!url) return showToast('Nederīgs links!');
  const existing = allGamesMerged().find((g) => g.url.toLowerCase() === url.toLowerCase());
  if (existing) {
    if (!user.likedIds.includes(existing.id)) user.likedIds.push(existing.id);
    saveUserState();
    $('quickUrl').value = '';
    state.tab = 'mine';
    render();
    showToast(`Pievienota Manos favorītos: ${existing.title}`);
    return;
  }
  const guessed = guessMetaFromUrl(url);
  const g = {
    id: 'user-' + Date.now().toString(36),
    title: guessed.title,
    url,
    model: 'Astra 6.3',
    platform: guessed.platform,
    collection: '',
    note: '',
    description: '',
    tags: [],
    multiplayer: false,
    magFavorite: false,
    icon: 'game.png',
    cover: null,
    createdAt: new Date().toISOString(),
  };
  user.customGames.unshift(g);
  user.likedIds.push(g.id);
  saveUserState();
  $('quickUrl').value = '';
  state.tab = 'mine';
  render();
  showToast(`Saglabāta Manos favorītos: ${g.title}`);
});
$('quickUrl').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); $('btnQuickOpen').click(); }
});

$('btnExportMine').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(user, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'mi-games-mani-favoriti.json';
  a.click();
  URL.revokeObjectURL(a.href);
  showToast('Favorītu rezerves kopija lejupielādēta!');
});
$('btnImportMine').addEventListener('click', () => $('importMineFile').click());
$('importMineFile').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (Array.isArray(parsed.likedIds)) user.likedIds = [...new Set([...user.likedIds, ...parsed.likedIds])];
    if (Array.isArray(parsed.customGames)) {
      const ids = new Set(user.customGames.map((g) => g.id));
      for (const g of parsed.customGames) if (g && g.id && !ids.has(g.id)) user.customGames.push(g);
    }
    saveUserState();
    render();
    showToast('Favorīti importēti!');
  } catch { showToast('Nederīgs JSON fails.'); }
  e.target.value = '';
});

$('fCollection').addEventListener('change', (e) => {
  const isNew = e.target.value === '__new__';
  $('newColInlineWrap').classList.toggle('hidden', !isNew);
  if (isNew) $('fNewCollection').focus();
});
$('fCoverZone').addEventListener('click', () => $('fCoverFile').click());
$('btnPickCoverFile').addEventListener('click', () => $('fCoverFile').click());
$('fCoverFile').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try { state.modalCover = await readSmallCover(file); updateModalCoverPreview(state.modalCover); }
  catch (err) { showToast(err.message); }
  e.target.value = '';
});
$('btnRemoveCover').addEventListener('click', () => { state.modalCover = null; updateModalCoverPreview(null); });
document.addEventListener('paste', async (e) => {
  if ($('gameModal').classList.contains('hidden')) return;
  const imgItem = Array.from(e.clipboardData?.items || []).find((i) => i.type.startsWith('image/'));
  if (!imgItem) return;
  e.preventDefault();
  try {
    state.modalCover = await readSmallCover(imgItem.getAsFile());
    updateModalCoverPreview(state.modalCover);
    showToast('Ekrānuzņēmums ielīmēts!');
  } catch (err) { showToast(err.message); }
});

$('gameIconPicker').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-pick-icon]');
  if (btn) renderIconPicker(btn.dataset.pickIcon);
});
$('gameForm').addEventListener('submit', (e) => { e.preventDefault(); saveCustomGame(false); });
$('btnSaveAndPlay').addEventListener('click', () => saveCustomGame(true));

$('platForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const url = normalizeUrl($('pUrl').value);
  if (!url) return showToast('Ievadi derīgu saiti!');
  const guessed = guessMetaFromUrl(url);
  user.customPlatforms.push({
    id: 'uplat-' + Date.now().toString(36),
    name: $('pName').value.trim() || guessed.platform,
    url,
    badge: $('pBadge').value.trim() || 'Platforma',
    description: $('pDesc').value.trim() || 'Pievienota AI spēļu platforma.',
    icon: 'compass.png',
  });
  saveUserState();
  $('platForm').reset();
  closeModal('platModal');
  render();
  showToast('Platforma pievienota!');
});

$('mainContent').addEventListener('click', (e) => {
  const optChk = e.target.closest('[data-opt-check]');
  if (optChk) { user.optDone[optChk.dataset.optCheck] = optChk.checked; saveUserState(); render(); return; }

  const copyBtn = e.target.closest('[data-copy-text]');
  if (copyBtn) {
    const pill = copyBtn.classList.contains('copy-pill') ? copyBtn : copyBtn.closest('.copy-row')?.querySelector('.copy-pill');
    return copyText(copyBtn.dataset.copyText, pill);
  }

  const copyUrl = e.target.closest('[data-copy-url]');
  if (copyUrl) return copyText(copyUrl.dataset.copyUrl);

  const shelf = e.target.closest('[data-toggle-shelf]');
  if (shelf) {
    const name = shelf.dataset.toggleShelf;
    if (state.collapsedShelves.has(name)) state.collapsedShelves.delete(name);
    else state.collapsedShelves.add(name);
    render();
    return;
  }

  const likeBtn = e.target.closest('[data-like]');
  if (likeBtn) { e.stopPropagation(); return toggleLike(likeBtn.dataset.like); }

  const jumpCol = e.target.closest('[data-jump-col]');
  if (jumpCol) { state.collection = jumpCol.dataset.jumpCol; render(); return; }

  const editCustom = e.target.closest('[data-edit-custom]');
  if (editCustom) {
    const g = user.customGames.find((x) => x.id === editCustom.dataset.editCustom);
    if (g) openGameModal(g);
    return;
  }

  const delCustom = e.target.closest('[data-del-custom]');
  if (delCustom) {
    const g = user.customGames.find((x) => x.id === delCustom.dataset.delCustom);
    if (g && confirm(`Dzēst savu spēli "${g.title}"?`)) {
      user.customGames = user.customGames.filter((x) => x.id !== g.id);
      user.likedIds = user.likedIds.filter((id) => id !== g.id);
      saveUserState();
      render();
      showToast('Spēle dzēsta');
    }
    return;
  }

  const delPlat = e.target.closest('[data-del-plat]');
  if (delPlat) {
    if (confirm('Noņemt savu platformu?')) {
      user.customPlatforms = user.customPlatforms.filter((p) => p.id !== delPlat.dataset.delPlat);
      saveUserState();
      render();
    }
    return;
  }

  if (e.target.closest('#btnAddPlatformCard')) {
    openModal('platModal');
    setTimeout(() => $('pUrl').focus(), 40);
  }
});

document.addEventListener('click', (e) => {
  const closeTarget = e.target.closest('[data-close]');
  if (closeTarget) closeModal(closeTarget.dataset.close);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') ['gameModal', 'platModal'].forEach(closeModal);
  else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
    e.preventDefault();
    if (!['mag', 'mine', 'all'].includes(state.tab)) { state.tab = 'mag'; render(); }
    $('searchInput').focus();
  }
});

async function init() {
  try {
    const res = await fetch('data/catalog.json', { cache: 'no-cache' });
    catalog = await res.json();
    if (catalog.updatedAt) {
      const d = new Date(catalog.updatedAt);
      const dateStr = d.toLocaleDateString('lv-LV', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const favCnt = (catalog.games || []).filter((g) => g.magFavorite).length;
      $('updatedLine').textContent = `Mag izlase (${favCnt} spēles) · Atjaunots ${dateStr} · Spēlē uzreiz pārlūkā`;
    }
  } catch {
    showToast('Neizdevās ielādēt spēļu katalogu.');
  }
  render();
}

init();
