'use strict';

// The Google Apps Script web app that stores ratings, comments and play counts.
// Leave it empty and the site still works, just without those three features.
const API_URL = 'https://script.google.com/macros/s/AKfycbzUb3ezESJ0Jm14rdYRSixYGE1Gkgkkc-eC7MBJI-bmbCksjJ8jE_cFX5SjOFEdw7U-HA/exec';
const SITE_URL = 'https://sites.google.com/view/cool-stuff-123';

// To add a game, copy one of these blocks and fill it in.
const GAMES = [
  {
    id: 'ward-13',
    title: 'Ward 13',
    url: 'https://gohnfranklin.github.io/ward-13/',
    page: 'ward-13',
    cover: 'img/ward13.jpg',
    accent: '#e03131',
    tags: ['Horror', 'Shooter', 'Co-op'],
    badge: 'New',
    featured: true,
    added: '2026-12-15',
    version: 'v1',
    engine: 'Three.js 3D',
    aspect: '16 / 9',
    tagline: 'Find the missing posters and survive in WARD 13.',
    about: 'The hospital closed in 1994. Something never left. You wake on the third floor, and the only way out is the front door on the ground floor. Find all ten MISSING posters, then escape through the green EXIT to unlock Level 2: the caves.',
    features: ['Two levels: the hospital and the caves', 'Hide in lockers and crouch to stay silent', 'Shop for weapons with the coins you find', 'Co-op: host a room and play with friends'],
    controls: [['W A S D', 'Move'], ['Mouse / Arrows', 'Look around'], ['Shift', 'Sprint (loud)'], ['C', 'Crouch (quiet)'], ['G', 'Enter or leave a locker'], ['F', 'Flashlight'], ['E / Click', 'Fire'], ['1 – 4', 'Switch weapon'], ['R', 'Reload'], ['B', 'Shop'], ['T / G', 'Take a poster'], ['M', 'Lock the mouse'], ['Esc', 'Pause']]
  },
  {
    id: 'tclark-is-watching',
    title: 'TClark is Watching',
    url: 'https://gohnfranklin.github.io/',
    page: 'tclark-is-watching',
    cover: 'img/tclark.jpg',
    accent: '#3d7bff',
    tags: ['Stealth', 'Arcade'],
    badge: 'v2 update',
    featured: true,
    added: '2026-12-15',
    version: 'v2',
    engine: 'Unity',
    aspect: '16 / 10',
    tagline: 'Avoid being caught by TClark while playing popular Google games in class.',
    about: 'Class is in session and TClark is watching. Play games behind his back, rack up points, and get back to work before he turns around. Get caught and you take a strike.',
    features: ['Easy, Normal and Hard difficulty', '500 points to win', '3 strikes and you are out', 'Leaderboard'],
    controls: [['Mouse', 'Click to play the games and get back to work'], ['🎧', 'Headphones recommended: listen for him coming']]
  },
  {
    id: 'five-nights-at-tclarks',
    title: "Five Nights at TClark's",
    url: 'https://gohnfranklin.github.io/five-nights-at-t-clarks/',
    page: 'five-nights-at-tclarks',
    cover: 'img/fnaf.jpg',
    accent: '#ff3b3b',
    tags: ['Horror', 'Survival', 'Strategy'],
    featured: true,
    badge: 'v1.2.2 update',
    added: '2026-12-12',
    updated: '2026-12-16',
    version: 'v1.2.2',
    engine: 'HTML5',
    aspect: '16 / 9',
    tagline: 'Manage your power and survive TClark and friends hunting you down.',
    about: 'Your night security shift starts now. Watch the cameras, work the doors and lights, and make the power last until 6 AM. TClark, Tack, Kelly and Bonomi are on the move.',
    features: ['Five nights to survive, plus an ending video', 'Custom Night unlocks after Night 5', 'Seven security cameras, doors and lights', 'Saves your progress, with export and import'],
    controls: [['A / D', 'Close the left / right door'], ['Q / E', 'Left / right light'], ['Space', 'Open or close the cameras'], ['← / →', 'Switch camera'], ['1 – 7', 'Jump straight to a camera'], ['F', 'Fullscreen'], ['Mouse', 'Red buttons: doors. White buttons: lights']]
  }
];

// Newest first. Shown in the "Updates" section on the home page.
const UPDATES = [
  { date: '2026-12-16', game: 'five-nights-at-tclarks', title: "Five Nights at TClark's v1.2.2", text: 'Custom Night, an ending video after Night 5, number keys for cameras and a new threat: Bonomi.' },
  { date: '2026-12-16', title: 'The Arcade is open', text: 'A brand new home for every game, with search, ratings, comments, favorites and one-click fullscreen.' },
  { date: '2026-12-15', game: 'ward-13', title: 'Ward 13 launches', text: 'A 3D hospital horror game with weapons, a shop, a second level in the caves and online co-op.' },
  { date: '2026-12-15', game: 'tclark-is-watching', title: 'TClark is Watching v2', text: 'The new version, made in Unity, with Easy, Normal and Hard modes and a leaderboard.' },
  { date: '2026-12-12', game: 'five-nights-at-tclarks', title: "Five Nights at TClark's launches", text: 'Survive five nights of security duty while TClark and friends roam the school.' }
];

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = id => GAMES.find(g => g.id === id);
const store = {
  get(k, d) { try { const v = localStorage.getItem('arcade.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('arcade.' + k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
};
const voter = store.get('voter') || (() => { const v = 'v' + Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('voter', v); return v; })();
const fmt = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'k' : String(n);
const daysSince = d => (Date.now() - new Date(d + 'T00:00:00').getTime()) / 864e5;

let stats = {};
let statsLoaded = false;
let site = { visits: 0, visitors: 0 };
let latest = [];
const view = { q: '', tag: 'All', sort: store.get('sort', 'popular'), favOnly: false };
let favs = new Set(store.get('favs', []));
let heroIndex = 0, heroTimer = null;

function s(id) { return stats[id] || { sum: 0, count: 0, plays: 0, comments: 0 }; }
function avg(id) { const x = s(id); return x.count ? x.sum / x.count : 0; }
function starsHtml(a) {
  let h = '<span class="stars" aria-label="' + a.toFixed(1) + ' out of 5 stars">';
  for (let i = 1; i <= 5; i++) h += '<span class="' + (a >= i - 0.25 ? 'f' : '') + '">★</span>';
  return h + '</span>';
}
function timeAgo(t) {
  const sec = (Date.now() - t) / 1000;
  if (sec < 60) return 'just now';
  if (sec < 3600) return Math.floor(sec / 60) + 'm ago';
  if (sec < 86400) return Math.floor(sec / 3600) + 'h ago';
  if (sec < 604800) return Math.floor(sec / 86400) + 'd ago';
  return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}
function colorFor(name) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return 'hsl(' + h + ' 65% 45%)';
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2600);
}
const ICON = {
  play: '<svg viewBox="0 0 24 24" width="26" height="26"><path fill="#fff" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>',
  full: '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M4 4h6v2H6v4H4V4Zm10 0h6v6h-2V6h-4V4ZM4 14h2v4h4v2H4v-6Zm14 0h2v6h-6v-2h4v-4Z"/></svg>',
  theater: '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M3 5h18v14H3V5Zm2 2v10h14V7H5Z"/></svg>',
  reload: '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 4a8 8 0 0 1 7.4 5H17v2h6V5h-2v2.3A10 10 0 1 0 22 12h-2a8 8 0 1 1-8-8Z"/></svg>',
  share: '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7l-6.7 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1Z"/></svg>'
};

/* ---------- backend ---------- */
async function apiGet(params) {
  const r = await fetch(API_URL + '?' + new URLSearchParams(params));
  return r.json();
}
async function apiPost(body) {
  const r = await fetch(API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ voter }, body)) });
  return r.json();
}
// Takes in a server reply (every reply carries the latest numbers).
function absorb(d) {
  if (!d || !d.ok) return;
  if (d.stats) { stats = d.stats; statsLoaded = true; }
  if (d.site) site = d.site;
  if (d.latest) latest = d.latest;
}
// Counts this visit once per browser session, then loads all the numbers.
async function loadStats() {
  if (!API_URL) return;
  try {
    let counted = false;
    try { counted = !!sessionStorage.getItem('arcade.visit'); } catch (e) { /* ignore */ }
    let d;
    if (counted) d = await apiGet({ action: 'stats' });
    else {
      d = await apiPost({ action: 'visit', first: !store.get('visited', false) });
      if (d.ok) { store.set('visited', true); try { sessionStorage.setItem('arcade.visit', '1'); } catch (e) { /* ignore */ } }
    }
    absorb(d);
    refreshNumbers();
  } catch (e) { /* offline: numbers stay hidden */ }
}
function refreshNumbers() {
  const g = currentGame();
  if (g) { renderRating(g); renderInfo(g); updateCommentCount(g); }
  else { renderStats(); renderGrid(); renderHero(); renderLatest(); }
  renderFootCounter();
}
function renderFootCounter() {
  const el = $('#footVisits');
  if (el && statsLoaded) el.innerHTML = `<span class="live-dot"></span> ${site.visits.toLocaleString()} visits · ${site.visitors.toLocaleString()} unique visitors`;
}

/* ---------- favorites & recent ---------- */
function toggleFav(id) {
  favs.has(id) ? favs.delete(id) : favs.add(id);
  store.set('favs', [...favs]);
  updateFavCount();
  toast(favs.has(id) ? 'Added to favorites ♥' : 'Removed from favorites');
}
function updateFavCount() {
  $('#favCount').textContent = favs.size;
  $('#favToggle').setAttribute('aria-pressed', String(view.favOnly));
}
function addRecent(id) {
  const r = store.get('recent', []).filter(x => x.id !== id);
  r.unshift({ id, t: Date.now() });
  store.set('recent', r.slice(0, 8));
}

/* ---------- routing ---------- */
function currentGame() {
  const m = location.hash.match(/^#\/game\/([\w-]+)/);
  return m ? byId(m[1]) : null;
}
function route() {
  closeTheater();
  clearInterval(heroTimer);
  const g = currentGame();
  if (g) renderGame(g); else renderHome();
  window.scrollTo(0, 0);
}
function goHome() { if (location.hash) location.hash = ''; else route(); }

/* ---------- home ---------- */
function filtered() {
  const q = view.q.trim().toLowerCase();
  let list = GAMES.filter(g =>
    (view.tag === 'All' || g.tags.includes(view.tag)) &&
    (!view.favOnly || favs.has(g.id)) &&
    (!q || (g.title + ' ' + g.tagline + ' ' + g.tags.join(' ') + ' ' + g.engine).toLowerCase().includes(q)));
  const by = {
    popular: (a, b) => s(b.id).plays - s(a.id).plays || b.added.localeCompare(a.added),
    rated: (a, b) => avg(b.id) - avg(a.id) || s(b.id).count - s(a.id).count,
    newest: (a, b) => (b.updated || b.added).localeCompare(a.updated || a.added),
    discussed: (a, b) => s(b.id).comments - s(a.id).comments,
    az: (a, b) => a.title.localeCompare(b.title)
  };
  return list.sort(by[view.sort] || by.popular);
}

function renderHome() {
  const tags = ['All', ...new Set(GAMES.flatMap(g => g.tags))];
  const recent = store.get('recent', []).map(r => Object.assign({}, r, { g: byId(r.id) })).filter(r => r.g);
  app.innerHTML = `
    <section class="hero" id="hero"></section>
    <div class="stats" id="stats"></div>
    ${recent.length ? `
      <div class="section-head"><h2>Jump back in</h2><span class="muted">Recently played on this device</span></div>
      <div class="recent">${recent.map(r => `
        <a href="#/game/${r.g.id}"><img src="${r.g.cover}" alt=""><span><b>${esc(r.g.title)}</b><small>Played ${timeAgo(r.t)}</small></span></a>`).join('')}
      </div>` : ''}
    <div class="section-head" id="browse"><h2>All games</h2><span class="muted" id="count"></span></div>
    <div class="filters">
      <div class="chips" role="group" aria-label="Filter by genre">
        ${tags.map(t => `<button class="chip" type="button" data-tag="${esc(t)}" aria-pressed="${view.tag === t}">${esc(t)}<span class="n">${t === 'All' ? GAMES.length : GAMES.filter(g => g.tags.includes(t)).length}</span></button>`).join('')}
      </div>
      <label class="sort">Sort by
        <select id="sort">
          <option value="popular">Most played</option>
          <option value="rated">Top rated</option>
          <option value="newest">Newest</option>
          <option value="discussed">Most comments</option>
          <option value="az">A to Z</option>
        </select>
      </label>
    </div>
    <div class="grid" id="grid"></div>

    <section class="perks">
      <div class="perk"><span class="perk-ico">⚡</span><b>No downloads</b><p>Every game runs right in your browser. Click and play.</p></div>
      <div class="perk"><span class="perk-ico">⛶</span><b>One-click fullscreen</b><p>Hit Fullscreen and the game fills your whole screen.</p></div>
      <div class="perk"><span class="perk-ico">★</span><b>Rate and review</b><p>Give games stars and tell everyone what you thought.</p></div>
      <div class="perk"><span class="perk-ico">♥</span><b>Save favorites</b><p>Heart a game to keep it one tap away.</p></div>
    </section>

    <div class="two-col">
      <section>
        <div class="section-head"><h2>Latest comments</h2><span class="muted">From the community</span></div>
        <div class="feed" id="latest"></div>
      </section>
      <section>
        <div class="section-head"><h2>Updates</h2><span class="muted">What's new</span></div>
        <ol class="timeline">${UPDATES.map(u => {
          const g = u.game && byId(u.game);
          return `<li><time>${new Date(u.date + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time>
            <div><b>${g ? `<a href="#/game/${g.id}">${esc(u.title)}</a>` : esc(u.title)}</b><p>${esc(u.text)}</p></div></li>`;
        }).join('')}</ol>
      </section>
    </div>`;
  $('#sort').value = view.sort;
  $('#sort').onchange = e => { view.sort = e.target.value; store.set('sort', view.sort); renderGrid(); };
  $$('.chip').forEach(c => c.onclick = () => {
    view.tag = c.dataset.tag;
    $$('.chip').forEach(x => x.setAttribute('aria-pressed', String(x === c)));
    renderGrid();
  });
  renderHero();
  renderStats();
  renderGrid();
  renderLatest();
  const featured = GAMES.filter(g => g.featured);
  if (featured.length > 1) heroTimer = setInterval(() => { if (!$('#hero:hover')) { heroIndex = (heroIndex + 1) % featured.length; renderHero(); } }, 8000);
}

function renderHero() {
  const hero = $('#hero');
  if (!hero) return;
  const featured = GAMES.filter(g => g.featured);
  const g = featured[heroIndex % featured.length];
  const x = s(g.id);
  hero.style.setProperty('--accent', g.accent);
  hero.innerHTML = `
    <div class="hero-bg" style="background-image:url('${g.cover}')"></div>
    <div>
      <span class="eyebrow"><span class="dot"></span>${g.badge ? esc(g.badge) : 'Featured'}</span>
      <h1>${esc(g.title)}</h1>
      <p class="tagline">${esc(g.tagline)}</p>
      <div class="hero-meta">
        ${statsLoaded && x.count ? `<span>${starsHtml(avg(g.id))} <b>${avg(g.id).toFixed(1)}</b> (${x.count})</span>` : ''}
        ${statsLoaded ? `<span>▶ ${fmt(x.plays)} plays</span>` : ''}
        <span>${g.tags.map(esc).join(' · ')}</span>
      </div>
      <div class="row">
        <a class="btn primary big" href="#/game/${g.id}">${ICON.play} Play now</a>
        <button class="btn big icon ${favs.has(g.id) ? 'on' : ''}" type="button" data-fav="${g.id}" title="Favorite">♥</button>
      </div>
    </div>
    <a class="hero-art" href="#/game/${g.id}" aria-label="Play ${esc(g.title)}"><img src="${g.cover}" alt=""></a>
    ${featured.length > 1 ? `<div class="hero-dots">${featured.map((f, i) => `<button type="button" aria-label="Show ${esc(f.title)}" aria-current="${f === g}" data-hero="${i}"></button>`).join('')}</div>` : ''}`;
  $$('[data-hero]', hero).forEach(b => b.onclick = () => { heroIndex = +b.dataset.hero; renderHero(); });
}

function renderStats() {
  const el = $('#stats');
  if (!el) return;
  const t = GAMES.reduce((a, g) => { const x = s(g.id); a.p += x.plays; a.r += x.count; a.c += x.comments; return a; }, { p: 0, r: 0, c: 0 });
  const tiles = [['👁', site.visits, 'Site visits'], ['▶', t.p, 'Games played'], ['★', t.r, 'Ratings'], ['💬', t.c, 'Comments']];
  el.innerHTML = tiles.map(([ico, n, label]) =>
    `<div class="stat"><span class="stat-ico">${ico}</span><b data-count="${statsLoaded ? n : ''}">${statsLoaded ? '0' : '—'}</b><span>${label}</span></div>`).join('');
  if (statsLoaded) countUp(el);
}
// Animates numbers from 0 up to their value.
function countUp(root) {
  $$('[data-count]', root).forEach(b => {
    const end = +b.dataset.count, t0 = performance.now(), dur = 900;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      b.textContent = Math.round(end * e).toLocaleString();
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

function renderLatest() {
  const el = $('#latest');
  if (!el) return;
  if (!API_URL) { el.innerHTML = '<p class="note panel">Comments are almost ready. Check back soon!</p>'; return; }
  if (!statsLoaded) { el.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>'; return; }
  const items = latest.filter(c => byId(c.game));
  el.innerHTML = items.length ? items.map(c => {
    const g = byId(c.game);
    return `<a class="feed-item" href="#/game/${g.id}">
      <img src="${g.cover}" alt="">
      <div><div class="who"><b>${esc(c.name)}</b> <span class="muted">on ${esc(g.title)} · ${timeAgo(c.time)}</span></div><p>${esc(c.text)}</p></div>
    </a>`;
  }).join('') : '<p class="note panel">No comments yet. Open a game and be the first!</p>';
}

function renderGrid() {
  const grid = $('#grid');
  if (!grid) return;
  const list = filtered();
  const showingAll = !view.q && view.tag === 'All' && !view.favOnly;
  $('#count').textContent = list.length + (list.length === 1 ? ' game' : ' games') + (view.q ? ` matching “${view.q}”` : '');
  if (!list.length) {
    grid.innerHTML = `<div class="empty" style="grid-column:1/-1"><b>No games found</b>${view.favOnly ? 'Tap the ♥ on a game to add it to your favorites.' : 'Try another search or genre.'}</div>`;
    return;
  }
  grid.innerHTML = list.map((g, i) => {
    const x = s(g.id), a = avg(g.id);
    const isNew = daysSince(g.added) <= 14;
    return `
      <div class="card-wrap" style="position:relative;--accent:${g.accent}">
        <a class="card" href="#/game/${g.id}" style="animation-delay:${i * 50}ms">
          <div class="thumb">
            <img src="${g.cover}" alt="" loading="lazy">
            <div class="badges">${g.badge ? `<span class="badge">${esc(g.badge)}</span>` : isNew ? '<span class="badge alt">New</span>' : ''}</div>
            <div class="play-hover"><span>${ICON.play}</span></div>
          </div>
          <div class="card-body">
            <h3>${esc(g.title)}</h3>
            <p>${esc(g.tagline)}</p>
            <div class="tags">${g.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
            <div class="card-meta">
              <span class="stars-sm">★ ${statsLoaded && x.count ? a.toFixed(1) : '–'}</span>
              <span>▶ ${statsLoaded ? fmt(x.plays) : '–'}</span>
              <span>💬 ${statsLoaded ? fmt(x.comments) : '–'}</span>
            </div>
          </div>
        </a>
        <button class="fav-btn ${favs.has(g.id) ? 'on' : ''}" type="button" data-fav="${g.id}" aria-label="Favorite ${esc(g.title)}">♥</button>
      </div>`;
  }).join('') + (showingAll ? `
      <div class="card soon"><div><div class="plus">+</div><b>More games coming soon</b>New games get added here. Check back!</div></div>` : '');
}

/* ---------- game page ---------- */
function renderGame(g) {
  document.title = g.title + ' · Cool Stuff 123 Arcade';
  const others = GAMES.filter(o => o !== g);
  app.innerHTML = `
    <a class="back" href="#">← All games</a>
    <div class="game-layout" style="--accent:${g.accent}">
      <section>
        <div class="player" id="player" style="aspect-ratio:${g.aspect}">
          <button class="splash" id="splash" type="button">
            <div class="splash-bg" style="background-image:url('${g.cover}')"></div>
            <div class="splash-inner">
              <img src="${g.cover}" alt="">
              <span class="splash-play">${ICON.play} Play ${esc(g.title)}</span>
              <small>Loads right here. Use Fullscreen for the best experience.</small>
            </div>
          </button>
        </div>
        <button class="theater-close" id="theaterClose" type="button">✕ Exit theater (Esc)</button>
        <div class="player-bar">
          <div>
            <h1>${esc(g.title)}</h1>
            <div class="sub">${g.tags.map(esc).join(' · ')} · ${esc(g.engine)} · ${esc(g.version)}</div>
          </div>
          <div class="row">
            <button class="btn primary small" type="button" id="fsBtn" title="Opens the game in its own tab so it can fill your screen">${ICON.full} Fullscreen</button>
            <button class="btn small" type="button" id="theaterBtn" title="Fill this page with the game">${ICON.theater} Theater</button>
            <button class="btn small icon" type="button" id="reloadBtn" title="Restart the game">${ICON.reload}</button>
            <button class="btn small icon ${favs.has(g.id) ? 'on' : ''}" type="button" data-fav="${g.id}" title="Favorite">♥</button>
            <button class="btn small icon" type="button" id="shareBtn" title="Share">${ICON.share}</button>
          </div>
        </div>
        <div id="shareSlot"></div>
        <div class="panel" style="margin-top:12px">
          <h2>About this game</h2>
          <p class="about">${esc(g.about)}</p>
          <ul class="feature-list">${g.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        </div>
        <div class="panel">
          <h2>How to play</h2>
          <dl class="controls">${g.controls.map(([k, v]) => `<dt><kbd>${esc(k)}</kbd></dt><dd>${esc(v)}</dd>`).join('')}</dl>
        </div>
        <div class="panel" id="commentsPanel">
          <h2>Comments <span class="muted" id="commentCount"></span></h2>
          <div id="commentsBody"></div>
        </div>
      </section>
      <aside>
        <div class="panel" id="ratingPanel"></div>
        <div class="panel"><h3>Game info</h3><dl class="info" id="info"></dl></div>
        ${others.length ? `<div class="panel"><h3>More games</h3><div class="more">${others.map(o => `
          <a href="#/game/${o.id}"><img src="${o.cover}" alt=""><span><b>${esc(o.title)}</b><small>${o.tags.map(esc).join(' · ')}</small></span></a>`).join('')}</div></div>` : ''}
      </aside>
    </div>`;

  $('#splash').onclick = () => startGame(g);
  $('#fsBtn').onclick = () => { window.open(g.url + '?fs=1', '_blank'); countPlay(g); };
  $('#theaterBtn').onclick = () => { if (!$('#player iframe')) startGame(g); openTheater(); };
  $('#theaterClose').onclick = closeTheater;
  $('#reloadBtn').onclick = () => { const f = $('#player iframe'); if (f) { f.src = f.src; toast('Game restarted'); } else startGame(g); };
  $('#shareBtn').onclick = () => share(g);
  renderRating(g);
  renderInfo(g);
  renderComments(g);
}

function startGame(g) {
  const p = $('#player');
  if (!p || $('iframe', p)) return;
  p.innerHTML = `<iframe src="${g.url}" title="${esc(g.title)}" allow="autoplay; fullscreen; gamepad" allowfullscreen></iframe>`;
  $('iframe', p).focus();
  addRecent(g.id);
  countPlay(g);
}
function countPlay(g) {
  const key = 'played.' + g.id;
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (e) { /* ignore */ }
  if (!API_URL) return;
  apiPost({ action: 'play', game: g.id }).then(d => { if (d.ok) { absorb(d); renderInfo(g); } }).catch(() => {});
}
function openTheater() { $('#player').classList.add('theater'); document.body.classList.add('in-theater'); }
function closeTheater() { const p = $('#player'); if (p) p.classList.remove('theater'); document.body.classList.remove('in-theater'); }

function share(g) {
  const link = SITE_URL + '/' + g.page;
  const slot = $('#shareSlot');
  slot.innerHTML = `<div class="share-box"><input readonly value="${esc(link)}" aria-label="Link to this game"><button class="btn small" type="button" id="copyBtn">Copy</button></div>`;
  const input = $('input', slot);
  input.select();
  $('#copyBtn').onclick = async () => {
    input.select();
    try { await navigator.clipboard.writeText(link); toast('Link copied'); }
    catch (e) { toast(document.execCommand && document.execCommand('copy') ? 'Link copied' : 'Press Ctrl+C to copy'); }
  };
}

function renderRating(g) {
  const el = $('#ratingPanel');
  if (!el) return;
  const x = s(g.id), a = avg(g.id), mine = store.get('rated.' + g.id, 0);
  if (!API_URL) { el.innerHTML = '<h3>Rating</h3><p class="note">Ratings are almost ready. Check back soon!</p>'; return; }
  el.innerHTML = `
    <h3>Rating</h3>
    <div class="rating-big">
      <span class="num">${x.count ? a.toFixed(1) : '–'}</span>
      <div>${starsHtml(a)}<div class="muted" style="font-size:13px">${statsLoaded ? (x.count ? x.count + (x.count === 1 ? ' rating' : ' ratings') : 'No ratings yet') : 'Loading…'}</div></div>
    </div>
    <div class="rate-me">
      <p>${mine ? 'Your rating (tap to change)' : 'Rate this game'}</p>
      <div class="star-input" role="radiogroup" aria-label="Your rating">
        ${[5, 4, 3, 2, 1].map(n => `<button type="button" data-star="${n}" class="${mine >= n ? 'on' : ''}" aria-label="${n} star${n > 1 ? 's' : ''}">★</button>`).join('')}
      </div>
    </div>`;
  $$('[data-star]', el).forEach(b => b.onclick = async () => {
    const n = +b.dataset.star;
    store.set('rated.' + g.id, n);
    $$('[data-star]', el).forEach(x => x.classList.toggle('on', +x.dataset.star <= n));
    try {
      const d = await apiPost({ action: 'rate', game: g.id, stars: n });
      if (!d.ok) throw new Error(d.error);
      absorb(d);
      renderRating(g);
      toast('Thanks for rating! ' + '★'.repeat(n));
    } catch (e) { toast('Could not save your rating. Try again.'); }
  });
}

function renderInfo(g) {
  const el = $('#info');
  if (!el) return;
  const x = s(g.id);
  el.innerHTML = `
    <dt>Genre</dt><dd>${g.tags.map(esc).join(', ')}</dd>
    <dt>Plays</dt><dd>${statsLoaded ? fmt(x.plays) : '–'}</dd>
    <dt>Version</dt><dd>${esc(g.version)}</dd>
    <dt>Made with</dt><dd>${esc(g.engine)}</dd>
    <dt>Added</dt><dd>${new Date(g.added + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</dd>`;
}

function updateCommentCount(g) {
  const el = $('#commentCount');
  if (el && statsLoaded) el.textContent = '(' + s(g.id).comments + ')';
}

async function renderComments(g) {
  const body = $('#commentsBody');
  if (!API_URL) { body.innerHTML = '<p class="note">Comments are almost ready. Check back soon!</p>'; return; }
  body.innerHTML = `
    <form class="comment-form" id="commentForm">
      <input id="cName" maxlength="24" placeholder="Your name (optional)" autocomplete="nickname">
      <textarea id="cText" maxlength="400" placeholder="What did you think of ${esc(g.title)}?" required></textarea>
      <div class="form-foot"><small id="cLeft">400 characters left · Be nice</small><button class="btn primary small" type="submit" id="cSend">Post comment</button></div>
    </form>
    <div class="comment-list" id="commentList"><div class="skeleton"></div><div class="skeleton"></div></div>`;
  $('#cName').value = store.get('name', '');
  $('#cText').oninput = e => { $('#cLeft').textContent = (400 - e.target.value.length) + ' characters left · Be nice'; };
  $('#commentForm').onsubmit = async e => {
    e.preventDefault();
    const name = $('#cName').value.trim(), text = $('#cText').value.trim();
    if (!text) return;
    store.set('name', name);
    const btn = $('#cSend');
    btn.disabled = true; btn.textContent = 'Posting…';
    try {
      const d = await apiPost({ action: 'comment', game: g.id, name, text });
      if (!d.ok) throw new Error(d.error || 'Could not post');
      absorb(d);
      $('#cText').value = ''; $('#cLeft').textContent = '400 characters left · Be nice';
      comments.unshift({ name: name || 'Anonymous', text, time: Date.now() });
      drawComments();
      updateCommentCount(g);
      toast('Comment posted!');
    } catch (err) { toast(err.message && err.message !== 'Failed to fetch' ? err.message : 'Could not post. Try again.'); }
    btn.disabled = false; btn.textContent = 'Post comment';
  };
  let comments = [];
  const drawComments = () => {
    const list = $('#commentList');
    if (!list) return;
    list.innerHTML = comments.length ? comments.map(c => `
      <div class="comment">
        <div class="avatar" style="background:${colorFor(c.name)}">${esc(c.name.charAt(0).toUpperCase())}</div>
        <div><div class="who"><b>${esc(c.name)}</b><small>${timeAgo(c.time)}</small></div><p>${esc(c.text)}</p></div>
      </div>`).join('') : '<p class="note">No comments yet. Be the first!</p>';
  };
  try {
    const d = await apiGet({ action: 'comments', game: g.id });
    if (currentGame() !== g) return;
    comments = d.comments || [];
    drawComments();
    if (statsLoaded) updateCommentCount(g);
  } catch (e) { $('#commentList').innerHTML = '<p class="note">Comments could not load right now.</p>'; }
}

/* ---------- global events ---------- */
document.addEventListener('click', e => {
  const f = e.target.closest('[data-fav]');
  if (f) {
    e.preventDefault();
    toggleFav(f.dataset.fav);
    $$(`[data-fav="${f.dataset.fav}"]`).forEach(b => b.classList.toggle('on', favs.has(f.dataset.fav)));
    if (view.favOnly) renderGrid();
    return;
  }
  if (e.target.closest('[data-home]')) { e.preventDefault(); view.favOnly = false; updateFavCount(); goHome(); }
});
$('#search').addEventListener('input', e => {
  view.q = e.target.value;
  if (currentGame()) { location.hash = ''; return; }
  renderGrid();
});
$('#search').addEventListener('keydown', e => {
  if (e.key === 'Enter') { const b = $('#browse'); if (b) b.scrollIntoView({ behavior: 'smooth' }); }
});
$('#favToggle').onclick = () => {
  view.favOnly = !view.favOnly;
  updateFavCount();
  if (currentGame()) location.hash = ''; else renderGrid();
  if (view.favOnly) setTimeout(() => { const b = $('#browse'); if (b) b.scrollIntoView({ behavior: 'smooth' }); }, 50);
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeTheater();
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $('#search').focus(); }
});
window.addEventListener('hashchange', () => { document.title = 'Cool Stuff 123 Arcade'; route(); });

/* ---------- start ---------- */
const startId = new URLSearchParams(location.search).get('game');
if (startId && byId(startId) && !location.hash) history.replaceState(null, '', '#/game/' + startId);
updateFavCount();
route();
loadStats();
