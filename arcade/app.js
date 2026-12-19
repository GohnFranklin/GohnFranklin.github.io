'use strict';

// The Google Apps Script web app that stores visits, ratings, comments and play counts.
// Leave it empty and the site still works, just without those features.
const API_URL = 'https://script.google.com/macros/s/AKfycbzUb3ezESJ0Jm14rdYRSixYGE1Gkgkkc-eC7MBJI-bmbCksjJ8jE_cFX5SjOFEdw7U-HA/exec';
const SITE_URL = 'https://sites.google.com/view/cool-stuff-123';

// To add a game, copy one of these blocks and fill it in.
// The game with the newest "updated" (or "added") date is shown at the top of the home page.
const GAMES = [
  {
    id: 'tclark-smackdown',
    title: 'TClark Smackdown!',
    url: '/t-clark-smackdown/',
    page: 'tclark-smackdown',
    cover: 'img/smackdown.webp',
    tags: ['Fighting', 'Multiplayer'],
    label: 'New',
    added: '2026-12-17',
    updated: '2026-12-18',
    version: 'v1.0',
    engine: 'Unity',
    aspect: '16 / 10',
    tagline: 'Up to 4 players on one computer. Knock everyone off the stage.',
    about: 'A platform fighter made for Chromebooks. Share the keyboard or plug in gamepads, fill empty slots with CPU fighters, and smack each other around with attacks, specials, charged smash attacks, shields and dodges. Fill your meter and land a finisher for a full cinematic. Practice in Training or take on bots.',
    features: ['Up to 4 players on one computer', 'Eight fighters, including Ekene, the Carton King', 'A cinematic finisher for every fighter', 'VS Bots and Training modes', 'Smash attacks, specials, shields and air dodges', 'Keyboard, gamepad or mouse'],
    controls: [['A / D, S', 'P1: move, crouch (P2: arrows)'], ['W', 'P1: jump (P2: Up)'], ['F / G', 'P1: attack / special (P2: K / L)'], ['R + direction', 'P1: smash attack (P2: O)'], ['T', 'P1: finisher when the meter is full (P2: I)'], ['H or Left Shift', 'P1: shield / dodge (P2: ; or Right Shift)'], ['Gamepad', 'Stick to move, A jump, X attack, B special, X+B finisher'], ['Esc', 'Pause']]
  },
  {
    id: 'christopher-kart',
    title: 'Christopher Kart',
    url: '/christopher-kart-3d/',
    page: 'christopher-kart',
    cover: 'img/kart.webp',
    tags: ['Racing', 'Multiplayer'],
    label: 'New',
    added: '2026-12-17',
    version: 'v1',
    engine: 'HTML5 (3D)',
    aspect: '4 / 3',
    tagline: "Christopher High's Grand Prix. Pick a teacher, build your kart and race for first.",
    about: 'Race as Horning, Rose, Trejo, Pirnik, Zhang, Chen, TClark or Kelly across five tracks around the school, from the Front Lawn to the Gym Floor, with bridges, flyovers and loop-the-loops. Grab items, boost past the pack and win three laps.',
    features: ['8 racers and 5 tracks', 'Build your own kart', 'Items, boosts and loop-the-loops', 'Multiplayer lobby', 'RC Garage drift track'],
    controls: [['Arrows / WASD', 'Drive and steer'], ['Space / E', 'Use your item'], ['P', 'Pause'], ['N', 'Mute the music'], ['RC Garage', 'Turn hard at speed to drift']]
  },
  {
    id: 'escape-the-tclark-rooms',
    title: 'Escape the TClark Rooms',
    url: '/escape-the-tclark-rooms/',
    page: 'escape-the-tclark-rooms',
    cover: 'img/rooms.webp',
    tags: ['Horror', 'Survival', 'Multiplayer'],
    label: 'New',
    added: '2026-12-16',
    version: 'v1',
    engine: 'HTML5 (3D)',
    aspect: '16 / 9',
    tagline: 'No exit, only down. Get through four levels of endless yellow rooms with TClark on your trail.',
    about: 'Complete each level\'s objective, then find the green exit door to go deeper. Tack, TClark, Kelly and Bonomi roam the halls. They hear you sprint, chase you on sight and search where they last saw you. Hide in lockers and break line of sight.',
    features: ['4 levels, each with its own objective', 'Monster database and level select', 'Online multiplayer with a room code', 'Stamina, flashlight and hiding lockers'],
    controls: [['WASD', 'Move'], ['Shift', 'Sprint (noisy)'], ['Mouse / arrows', 'Look around'], ['E', 'Interact or hide'], ['F', 'Flashlight'], ['C', 'Crouch'], ['O', 'Settings'], ['Esc', 'Pause']]
  },
  {
    id: 'tclark-clicker',
    title: 'TClark Clicker',
    url: '/t-clark-clicker/',
    page: 'tclark-clicker',
    cover: 'img/clicker.webp',
    tags: ['Clicker', 'Idle'],
    label: 'New',
    added: '2026-12-16',
    version: 'v1',
    engine: 'HTML5',
    aspect: '16 / 10',
    tagline: 'Poke TClark for TCoins, hire his friends and build an empire.',
    about: 'Every poke earns TCoins. Spend them on Bonomi, Tack, Kelly and even more TClarks to earn TCoins every second, buy upgrades, and keep going until you open The Rift.',
    features: ['Buildings that earn TCoins while you wait', 'Upgrades and The Rift', 'Saves automatically, with export'],
    controls: [['Mouse', 'Poke TClark, buy buildings and upgrades']]
  },
  {
    id: 'tclark-is-watching',
    title: 'TClark is Watching',
    url: '/',
    page: 'tclark-is-watching',
    cover: 'img/tclark.jpg',
    tags: ['Stealth', 'Arcade'],
    label: 'v2',
    added: '2026-12-15',
    version: 'v2',
    engine: 'Unity',
    aspect: '16 / 10',
    tagline: 'Avoid being caught by TClark while playing popular Google games in class.',
    about: 'Class is in session and TClark is watching. Play games behind his back, rack up points, and get back to work before he turns around. Get caught and you take a strike.',
    features: ['Easy, Normal and Hard difficulty', '500 points to win', '3 strikes and you are out', 'Leaderboard'],
    controls: [['Mouse', 'Click to play the games and get back to work'], ['Headphones', 'Recommended: listen for him coming']]
  },
  {
    id: 'five-nights-at-tclarks',
    title: "Five Nights at TClark's",
    url: '/five-nights-at-t-clarks/',
    page: 'five-nights-at-tclarks',
    cover: 'img/fnaf.jpg',
    tags: ['Horror', 'Survival', 'Strategy'],
    label: 'v1.2.2 update',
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

// Newest first. Shown in "Updates" on the home page.
const UPDATES = [
  { date: '2026-12-18', game: 'tclark-smackdown', title: 'TClark Smackdown! update', text: 'New fighter Ekene, the Carton King, plus finishers: fill your meter, get close and press T.' },
  { date: '2026-12-17', game: 'tclark-smackdown', title: 'TClark Smackdown! is out', text: 'A platform fighter for up to 4 players on one computer, with bots and a training mode.' },
  { date: '2026-12-17', game: 'christopher-kart', title: 'Christopher Kart is out', text: 'Race teachers around Christopher High on five tracks, with items, loops and multiplayer.' },
  { date: '2026-12-16', game: 'escape-the-tclark-rooms', title: 'Escape the TClark Rooms is out', text: 'Four levels of yellow rooms, four monsters and online multiplayer.' },
  { date: '2026-12-16', game: 'tclark-clicker', title: 'TClark Clicker is out', text: 'Poke TClark, earn TCoins and hire Bonomi, Tack and Kelly.' },
  { date: '2026-12-16', game: 'five-nights-at-tclarks', title: "Five Nights at TClark's v1.2.2", text: 'Custom Night, an ending video after Night 5, number keys for cameras and a new threat: Bonomi.' },
  { date: '2026-12-15', game: 'tclark-is-watching', title: 'TClark is Watching v2', text: 'The new version, made in Unity, with Easy, Normal and Hard modes and a leaderboard.' },
  { date: '2026-12-12', game: 'five-nights-at-tclarks', title: "Five Nights at TClark's is out", text: 'Survive five nights of security duty while TClark and friends roam the school.' }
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
const plural = (n, word) => fmt(n) + ' ' + word + (n === 1 ? '' : 's');
const day = d => new Date(d + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

let stats = {};
let statsLoaded = false;
let site = { visits: 0, visitors: 0 };
let latest = [];
const view = { q: '', tag: 'All', sort: store.get('sort', 'newest'), favOnly: false };
const favs = new Set(store.get('favs', []));

function s(id) { return stats[id] || { sum: 0, count: 0, plays: 0, comments: 0 }; }
function avg(id) { const x = s(id); return x.count ? x.sum / x.count : 0; }
// Like most stores and game sites: the score only shows once a game has a few ratings,
// and "Top rated" ranks by a weighted score (IMDb-style) so one 5★ can't beat fifty 4.5★.
const MIN_RATINGS = 3;
const PLAY_FIRST = 60; // seconds of play before the stars unlock (the backend checks this too)
const hasScore = id => s(id).count >= MIN_RATINGS;
function weighted(id) {
  const all = Object.values(stats), n = all.reduce((t, x) => t + x.count, 0);
  const mean = n ? all.reduce((t, x) => t + x.sum, 0) / n : 3, x = s(id), C = 5;
  return (x.sum + C * mean) / (x.count + C);
}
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
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2400);
}
// One line of numbers for a game, e.g. "★ 4.5 · 12 plays · 3 comments".
function metaLine(g) {
  if (!statsLoaded) return '';
  const x = s(g.id), parts = [];
  if (hasScore(g.id)) parts.push('★ ' + avg(g.id).toFixed(1));
  parts.push(plural(x.plays, 'play'));
  if (x.comments) parts.push(plural(x.comments, 'comment'));
  return parts.join(' · ');
}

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
  else { renderHero(); renderGrid(); renderLatest(); }
  const el = $('#footVisits');
  if (el && statsLoaded) el.textContent = plural(site.visits, 'visit') + ' · ' + plural(site.visitors, 'visitor');
}

/* ---------- favorites ---------- */
function toggleFav(id) {
  favs.has(id) ? favs.delete(id) : favs.add(id);
  store.set('favs', [...favs]);
  updateFavCount();
  toast(favs.has(id) ? 'Added to favorites' : 'Removed from favorites');
}
function updateFavCount() {
  $('#favCount').textContent = favs.size;
  $('#favToggle').setAttribute('aria-pressed', String(view.favOnly));
}

/* ---------- routing ---------- */
function currentGame() {
  const m = location.hash.match(/^#\/game\/([\w-]+)/);
  return m ? byId(m[1]) : null;
}
function route() {
  closeTheater();
  const g = currentGame();
  document.title = g ? g.title + ' · Cool Stuff 123' : 'Cool Stuff 123';
  if (g) renderGame(g); else renderHome();
  window.scrollTo(0, 0);
}
function goHome() { if (location.hash) location.hash = ''; else route(); }

/* ---------- home ---------- */
const newest = () => GAMES.slice().sort((a, b) => (b.updated || b.added).localeCompare(a.updated || a.added))[0];

function filtered() {
  const q = view.q.trim().toLowerCase();
  const list = GAMES.filter(g =>
    (view.tag === 'All' || g.tags.includes(view.tag)) &&
    (!view.favOnly || favs.has(g.id)) &&
    (!q || (g.title + ' ' + g.tagline + ' ' + g.tags.join(' ')).toLowerCase().includes(q)));
  const by = {
    newest: (a, b) => (b.updated || b.added).localeCompare(a.updated || a.added),
    popular: (a, b) => s(b.id).plays - s(a.id).plays,
    rated: (a, b) => weighted(b.id) - weighted(a.id) || s(b.id).count - s(a.id).count,
    az: (a, b) => a.title.localeCompare(b.title)
  };
  return list.sort(by[view.sort] || by.newest);
}

function renderHome() {
  const tags = ['All', ...new Set(GAMES.flatMap(g => g.tags))];
  app.innerHTML = `
    <section class="sheet hero" id="hero"></section>

    <section class="sheet t2" id="browse">
      <div class="sheet-head"><h2>Games</h2><span class="muted" id="count"></span></div>
      <div class="filters">
        <div class="chips" role="group" aria-label="Filter by genre">
          ${tags.map(t => `<button class="chip" type="button" data-tag="${esc(t)}" aria-pressed="${view.tag === t}">${esc(t)}</button>`).join('')}
        </div>
        <select id="sort" aria-label="Sort games">
          <option value="newest">Newest</option>
          <option value="popular">Most played</option>
          <option value="rated">Top rated</option>
          <option value="az">A to Z</option>
        </select>
      </div>
      <div class="grid" id="grid"></div>
    </section>

    <div class="cols">
      <section class="sheet t3">
        <h2>Latest comments</h2>
        <div id="latest"></div>
      </section>
      <section class="sheet t4">
        <h2>Updates</h2>
        <ol class="updates">${UPDATES.map(u => {
          const g = u.game && byId(u.game);
          return `<li><time>${day(u.date)}</time><b>${g ? `<a href="#/game/${g.id}">${esc(u.title)}</a>` : esc(u.title)}</b><p>${esc(u.text)}</p></li>`;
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
  renderGrid();
  renderLatest();
}

// The top spot takes turns showing the original games.
const FEATURED = ['tclark-is-watching', 'five-nights-at-tclarks'];
const HERO_SECONDS = 7;
let heroIdx = 0, heroHover = false;
setInterval(() => {
  const hero = $('#hero');
  if (!hero || heroHover || document.hidden) return;
  hero.classList.add('fading');
  setTimeout(() => { heroIdx = (heroIdx + 1) % FEATURED.length; renderHero(); hero.classList.remove('fading'); }, 350);
}, HERO_SECONDS * 1000);
function renderHero() {
  const hero = $('#hero');
  if (!hero) return;
  hero.onmouseenter = () => { heroHover = true; };
  hero.onmouseleave = () => { heroHover = false; };
  const g = byId(FEATURED[heroIdx]) || newest();
  const dots = FEATURED.map((id, i) => `<button type="button" class="hero-dot ${i === heroIdx ? 'on' : ''}" data-hero="${i}" aria-label="Show ${esc(byId(id).title)}"></button>`).join('');
  hero.innerHTML = `
    <div class="hero-dots">${dots}</div>
    <div class="hero-text">
      ${g.label ? `<span class="label">${esc(g.label)}</span>` : ''}
      <h1>${esc(g.title)}</h1>
      <p class="tagline">${esc(g.tagline)}</p>
      <p class="about">${esc(g.about)}</p>
      <p class="meta">${[g.tags.join(', '), metaLine(g)].filter(Boolean).map(esc).join(' · ')}</p>
      <div class="row">
        <a class="btn main" href="#/game/${g.id}">Play now</a>
        <button class="btn ${favs.has(g.id) ? 'on' : ''}" type="button" data-fav="${g.id}">♥ Favorite</button>
      </div>
    </div>
    <a class="frame hero-art" href="#/game/${g.id}" aria-label="Play ${esc(g.title)}"><img src="${g.cover}" alt=""></a>`;
}

function renderGrid() {
  const grid = $('#grid');
  if (!grid) return;
  const list = filtered();
  $('#count').textContent = plural(list.length, 'game') + (view.q ? ` matching “${view.q}”` : '') + (view.favOnly ? ' in favorites' : '');
  if (!list.length) {
    grid.innerHTML = `<p class="note">${view.favOnly ? 'No favorites yet. Tap ♥ on a game to add it.' : 'No games found. Try another search.'}</p>`;
    return;
  }
  grid.innerHTML = list.map(g => `
    <div class="card">
      <a class="frame card-img" href="#/game/${g.id}"><img src="${g.cover}" alt="" loading="lazy"></a>
      ${g.label ? `<span class="label">${esc(g.label)}</span>` : ''}
      <button class="fav ${favs.has(g.id) ? 'on' : ''}" type="button" data-fav="${g.id}" aria-label="Favorite ${esc(g.title)}">♥</button>
      <a class="card-title" href="#/game/${g.id}"><h3>${esc(g.title)}</h3></a>
      <p>${esc(g.tagline)}</p>
      <div class="meta">${esc(metaLine(g))}</div>
    </div>`).join('');
}

function renderLatest() {
  const el = $('#latest');
  if (!el) return;
  if (!API_URL) { el.innerHTML = '<p class="note">Comments are coming soon.</p>'; return; }
  if (!statsLoaded) { el.innerHTML = '<p class="note">Loading…</p>'; return; }
  const items = latest.filter(c => byId(c.game));
  el.innerHTML = items.length ? items.map(c => {
    const g = byId(c.game);
    return `<a class="feed-item" href="#/game/${g.id}">
      <img class="frame" src="${g.cover}" alt="">
      <div><b>${esc(c.name)}</b> <span class="muted">on ${esc(g.title)} · ${timeAgo(c.time)}</span><p>${esc(c.text)}</p></div>
    </a>`;
  }).join('') : '<p class="note">No comments yet. Open a game and be the first.</p>';
}

/* ---------- game page ---------- */
function renderGame(g) {
  const others = GAMES.filter(o => o !== g);
  app.innerHTML = `
    <a class="back" href="#">← All games</a>
    <div class="player" id="player" style="aspect-ratio:${g.aspect}">
      <button class="splash" id="splash" type="button">
        <span class="splash-bg" style="background-image:url('${g.cover}')"></span>
        <span class="splash-inner">
          <img class="frame" src="${g.cover}" alt="">
          <span class="btn main">Play ${esc(g.title)}</span>
        </span>
      </button>
    </div>
    <button class="btn theater-close" id="theaterClose" type="button">Exit theater (Esc)</button>

    <div class="game-bar">
      <div>
        <h1>${esc(g.title)}</h1>
        <div class="sub">${g.tags.map(esc).join(', ')} · ${esc(g.engine)} · ${esc(g.version)}</div>
      </div>
      <div class="row">
        <button class="btn" type="button" id="fsBtn" title="Opens the game in its own tab so it can fill your screen">Fullscreen</button>
        <button class="btn" type="button" id="theaterBtn" title="Fill this page with the game">Theater</button>
        <button class="btn" type="button" id="reloadBtn">Restart</button>
        <button class="btn ${favs.has(g.id) ? 'on' : ''}" type="button" data-fav="${g.id}">♥ Favorite</button>
        <button class="btn" type="button" id="shareBtn">Share</button>
      </div>
    </div>
    <div id="shareSlot"></div>

    <div class="game-cols">
      <section class="sheet">
        <h2>About</h2>
        <p class="about">${esc(g.about)}</p>
        <ul class="features">${g.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        <hr>
        <h2>How to play</h2>
        <dl class="controls">${g.controls.map(([k, v]) => `<dt><kbd>${esc(k)}</kbd></dt><dd>${esc(v)}</dd>`).join('')}</dl>
      </section>
      <aside class="sheet t2">
        <div id="ratingPanel"></div>
        <hr>
        <dl class="info" id="info"></dl>
        ${others.length ? `<hr><h3>More games</h3><div class="more">${others.map(o => `
          <a href="#/game/${o.id}"><img class="frame" src="${o.cover}" alt=""><span><b>${esc(o.title)}</b><small>${o.tags.map(esc).join(', ')}</small></span></a>`).join('')}</div>` : ''}
      </aside>
    </div>

    <section class="sheet t3" id="commentsPanel">
      <h2>Comments <span class="muted" id="commentCount"></span></h2>
      <div id="commentsBody"></div>
    </section>`;

  $('#splash').onclick = () => startGame(g);
  $('#fsBtn').onclick = () => { window.open(g.url + '?fs=1', '_blank'); countPlay(g); if (!store.get('playedAt.' + g.id)) { store.set('playedAt.' + g.id, Date.now()); renderRating(g); } };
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
  countPlay(g);
  if (!store.get('playedAt.' + g.id)) { store.set('playedAt.' + g.id, Date.now()); renderRating(g); }
}
function countPlay(g) {
  const key = 'played.' + g.id;
  // The first play always reaches the server, since that is what unlocks rating.
  try { if (sessionStorage.getItem(key) && store.get('playedAt.' + g.id)) return; sessionStorage.setItem(key, '1'); } catch (e) { /* ignore */ }
  if (!API_URL) return;
  apiPost({ action: 'play', game: g.id }).then(d => { if (d.ok) { absorb(d); renderInfo(g); } }).catch(() => {});
}
function openTheater() { $('#player').classList.add('theater'); document.body.classList.add('in-theater'); }
function closeTheater() { const p = $('#player'); if (p) p.classList.remove('theater'); document.body.classList.remove('in-theater'); }

function share(g) {
  const link = SITE_URL + '/' + g.page;
  const slot = $('#shareSlot');
  slot.innerHTML = `<div class="share-box"><input readonly value="${esc(link)}" aria-label="Link to this game"><button class="btn" type="button" id="copyBtn">Copy link</button></div>`;
  const input = $('input', slot);
  input.select();
  $('#copyBtn').onclick = async () => {
    input.select();
    try { await navigator.clipboard.writeText(link); toast('Link copied'); }
    catch (e) { toast(document.execCommand && document.execCommand('copy') ? 'Link copied' : 'Press Ctrl+C to copy'); }
  };
}

// A late server reply must not draw one game's numbers onto another game's page.
const onPage = g => decodeURIComponent(location.hash) === "#/game/" + g.id;
function renderRating(g) {
  if (!onPage(g)) return;
  const el = $('#ratingPanel');
  if (!el) return;
  if (!API_URL) { el.innerHTML = '<h3>Rating</h3><p class="note">Ratings are coming soon.</p>'; return; }
  const x = s(g.id), a = avg(g.id), mine = store.get('rated.' + g.id, 0);
  el.innerHTML = `
    <h3>Rating</h3>
    <div class="rating-big">
      <span class="num">${hasScore(g.id) ? a.toFixed(1) : '–'}</span>
      <div>${starsHtml(hasScore(g.id) ? a : 0)}<div class="muted">${!statsLoaded ? 'Loading…' : hasScore(g.id) ? plural(x.count, 'rating') : x.count ? plural(x.count, 'rating') + ', score shows at ' + MIN_RATINGS : 'No ratings yet'}</div></div>
    </div>`;
  const started = store.get('playedAt.' + g.id, 0), wait = started ? Math.ceil(PLAY_FIRST - (Date.now() - started) / 1000) : PLAY_FIRST;
  if (!started || wait > 0) {
    el.insertAdjacentHTML('beforeend', `<p class="note">${started ? 'Keep playing. You can rate this game in ' + wait + 's.' : 'Play the game for a minute to rate it.'}</p>`);
    if (started) { clearTimeout(renderRating.timer); renderRating.timer = setTimeout(() => renderRating(g), Math.min(wait, 5) * 1000); }
    return;
  }
  el.insertAdjacentHTML('beforeend', `
    <p class="rate-label">${mine ? 'Your rating (tap to change)' : 'Rate this game'}</p>
    <div class="star-input" role="radiogroup" aria-label="Your rating">
      ${[5, 4, 3, 2, 1].map(n => `<button type="button" data-star="${n}" class="${mine >= n ? 'on' : ''}" aria-label="${n} star${n > 1 ? 's' : ''}">★</button>`).join('')}
    </div>`);
  $$('[data-star]', el).forEach(b => b.onclick = async () => {
    const n = +b.dataset.star;
    $$('[data-star]', el).forEach(x => x.classList.toggle('on', +x.dataset.star <= n));
    try {
      const d = await apiPost({ action: 'rate', game: g.id, stars: n });
      if (!d.ok) { toast(d.error || 'Could not save your rating. Try again.'); return renderRating(g); }
      store.set('rated.' + g.id, n);
      absorb(d);
      renderRating(g);
      toast('Thanks for rating');
    } catch (e) { toast('Could not save your rating. Try again.'); }
  });
}

function renderInfo(g) {
  if (!onPage(g)) return;
  const el = $('#info');
  if (!el) return;
  el.innerHTML = `
    <dt>Plays</dt><dd>${statsLoaded ? fmt(s(g.id).plays) : '–'}</dd>
    <dt>Version</dt><dd>${esc(g.version)}</dd>
    <dt>Made with</dt><dd>${esc(g.engine)}</dd>
    <dt>Added</dt><dd>${day(g.added)}</dd>`;
}

function updateCommentCount(g) {
  const el = $('#commentCount');
  if (el && statsLoaded) el.textContent = '(' + s(g.id).comments + ')';
}

async function renderComments(g) {
  const body = $('#commentsBody');
  if (!API_URL) { body.innerHTML = '<p class="note">Comments are coming soon.</p>'; return; }
  body.innerHTML = `
    <form class="comment-form" id="commentForm">
      <input id="cName" maxlength="24" placeholder="Your name (optional)" autocomplete="nickname">
      <textarea id="cText" maxlength="400" placeholder="What did you think of ${esc(g.title)}?" required></textarea>
      <div class="form-foot"><small id="cLeft">400 characters left</small><button class="btn main" type="submit" id="cSend">Post</button></div>
    </form>
    <div id="commentList"><p class="note">Loading…</p></div>`;
  $('#cName').value = store.get('name', '');
  $('#cText').oninput = e => { $('#cLeft').textContent = (400 - e.target.value.length) + ' characters left'; };
  let comments = [];
  const drawComments = () => {
    const list = $('#commentList');
    if (!list || !onPage(g)) return;
    list.innerHTML = comments.length ? comments.map(c => `
      <div class="comment"><b>${esc(c.name)}</b> <small>${timeAgo(c.time)}</small><p>${esc(c.text)}</p></div>`).join('')
      : '<p class="note">No comments yet. Be the first.</p>';
  };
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
      $('#cText').value = ''; $('#cLeft').textContent = '400 characters left';
      comments.unshift({ name: name || 'Anonymous', text, time: Date.now() });
      drawComments();
      updateCommentCount(g);
      toast('Comment posted');
    } catch (err) { toast(err.message && err.message !== 'Failed to fetch' ? err.message : 'Could not post. Try again.'); }
    btn.disabled = false; btn.textContent = 'Post';
  };
  try {
    const d = await apiGet({ action: 'comments', game: g.id });
    if (currentGame() !== g) return;
    comments = d.comments || [];
    drawComments();
    if (statsLoaded) updateCommentCount(g);
  } catch (e) { if (onPage(g)) $('#commentList').innerHTML = '<p class="note">Comments could not load right now.</p>'; }
}

/* ---------- global events ---------- */
document.addEventListener('click', e => {
  const dot = e.target.closest('[data-hero]');
  if (dot) { heroIdx = +dot.dataset.hero; renderHero(); return; }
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
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#search').focus(); }
});
window.addEventListener('hashchange', route);

/* ---------- start ---------- */
// Inside the Google Site, its own top bar already shows the name, so ours hides it.
if (window.self !== window.top) document.documentElement.classList.add("embedded");
const startId = new URLSearchParams(location.search).get('game');
if (startId && byId(startId) && !location.hash) history.replaceState(null, '', '#/game/' + startId);
updateFavCount();
route();
loadStats();
