{
// ---------- small helpers ----------
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { } };
const norm = s => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9é]+/g, ' ').trim();
const fmt = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0') };

// ---------- fixed data from the original Trackpick ----------
const GROUP_IDS = new Set([206, 208, 209, 231, 232]);
const NEW_ALBUMS = { 51: [1674176487, 1487813603], 54: [1842729435, 1895262124], 73: [787401656], 82: [1761685117], 88: [584589830, 584597653, 584608514, 584610004, 584632299], 98: [6789244817], 200: [1867885113, 1867890087, 1517734578, 1590458296, 1619201163, 1683424173, 1741037337], 212: [1465490842, 1465484691], 213: [1109391252], 215: [478172081, 1048147208, 1876022190], 216: [1755203448, 1884258947], 219: [1437468213, 1356296103], 221: [1175097476, 1438966844, 1593255890], 224: [1489505171], 226: [1530256320] };
const NOTES = { 34: 'Trailer only · No album verified', 51: 'Black Jacket · Two Vanbur songs only', 54: 'Single + extended EP', 73: 'Eirik Suhrke · Spelunky', 82: 'Mike Klubnika · BUCKSHOT ROULETTE', 88: 'Ōkami Shirabe no Maki · Volumes 1–5', 91: 'Commits Tax Evasion · Select your game', 98: 'Denshattack! · Original Game Soundtrack', 200: 'C418 and selected updates', 212: 'Volumes 1 and 2', 215: 'Volumes 1, 3 and 5', 216: 'Volumes 1 and 2' };

// Series checklist. Items with a key have a soundtrack in data/series.txt.
const SERIES = [
  { id: 'mp', name: 'Mario Party', sections: [
    ['Mario Party · Consoles', ['Mario Party (N64)', 'Mario Party 2', 'Mario Party 3', 'Mario Party 4', 'Mario Party 5', 'Mario Party 6', 'Mario Party 7', 'Mario Party 8|mp-8', 'Mario Party 9', 'Mario Party 10', 'Super Mario Party', 'Mario Party Superstars', 'Super Mario Party Jamboree', 'Jamboree TV (Switch 2)']],
    ['Mario Party · Handhelds', ['Mario Party-e', 'Mario Party Advance', 'Mario Party DS|mp-ds', 'Mario Party: Island Tour', 'Mario Party: Star Rush', 'Mario Party: The Top 100']]] },
  { id: 'pk', name: 'Pokémon', sections: [
    ['Pokémon · Game Boy and DS', ['Red', 'Blue', 'Green', 'Yellow', 'Gold', 'Silver', 'Crystal', 'Ruby', 'Sapphire', 'Emerald', 'FireRed', 'LeafGreen', 'Diamond', 'Pearl', 'Platinum|pkmn-platinum', 'HeartGold', 'SoulSilver', 'Black|pkmn-black', 'White', 'Black 2|pkmn-black2', 'White 2']],
    ['Pokémon · 3DS and Switch', ['X', 'Y', 'Omega Ruby', 'Alpha Sapphire', 'Sun|pkmn-sun', 'Moon', 'Ultra Sun', 'Ultra Moon', 'Let’s Go, Pikachu!', 'Let’s Go, Eevee!', 'Sword', 'Shield', 'Brilliant Diamond', 'Shining Pearl', 'Legends: Arceus', 'Scarlet', 'Violet', 'Legends: Z-A']],
    ['Pokémon · Other games', ['Pokémon Snap', 'New Pokémon Snap', 'Stadium', 'Stadium 2', 'Colosseum', 'XD: Gale of Darkness', 'Battle Revolution', 'Pokémon Ranger', 'Ranger: Shadows of Almia', 'Ranger: Guardian Signs', 'Pokémon Pinball', 'Pinball: Ruby & Sapphire', 'Pokémon Trading Card Game (Game Boy)', 'Pokémon TCG Online', 'Pokémon TCG Live', 'Pokémon TCG Pocket', 'Pokémon GO|pkmn-go', 'Pokémon Masters EX', 'Pokémon UNITE', 'Pokémon Sleep', 'Pokémon Quest', 'Pokémon Shuffle', 'Pokémon Café Mix / Café ReMix', 'Pokémon Rumble', 'Pokémon Rumble Blast', 'Pokémon Rumble World', 'Pokémon Conquest', 'Pokémon Battle Trozei', 'Pokémon Puzzle League', 'Pokkén Tournament / DX', 'PokéPark Wii: Pikachu’s Adventure', 'PokéPark 2: Wonders Beyond', 'Detective Pikachu', 'Detective Pikachu Returns', 'Pokémon Champions', 'Pokémon Pokopia']]] },
  { id: 'pmd', name: 'Mystery Dungeon', sections: [
    ['Pokémon Mystery Dungeon', ['Red Rescue Team', 'Blue Rescue Team', 'Explorers of Time|pmd-time', 'Explorers of Darkness', 'Explorers of Sky', 'Gates to Infinity', 'Super Mystery Dungeon', 'Rescue Team DX', 'Adventure Squad (WiiWare)']]] },
  { id: 'fw', name: 'Fireboy and Watergirl', sections: [
    ['Fireboy and Watergirl', ['1 · The Forest Temple|fw-1', '2 · The Light Temple', '3 · The Ice Temple', '4 · The Crystal Temple', '5 · Elements', '6 · Fairy Tales', '7 · Friends']]] },
  { id: 'papa', name: 'Papa’s games', sections: [
    ['Papa’s games', ['Papa’s Pizzeria|papa-pizzeria', 'Papa’s Burgeria', 'Papa’s Taco Mia!', 'Papa’s Freezeria', 'Papa’s Pancakeria', 'Papa’s Wingeria', 'Papa’s Hot Doggeria', 'Papa’s Cupcakeria', 'Papa’s Pastaria', 'Papa’s Donuteria', 'Papa’s Cheeseria', 'Papa’s Bakeria', 'Papa’s Sushiria', 'Papa’s Scooperia', 'Papa’s Mocharia', 'Papa’s Cluckeria', 'Papa’s Paleteria', 'Papa Louie: When Pizzas Attack!', 'Papa Louie 2: When Burgers Attack!', 'Papa Louie 3: When Sundaes Attack!', 'Papa’s Pizzeria Deluxe', 'Papa’s Freezeria Deluxe', 'Papa’s Paleteria Deluxe', 'Papa Louie Pals', 'Slider Scouts']]] }
];
const SERIES_NAME = { mp: n => n.startsWith('Mario') || n.startsWith('Super') || n.startsWith('Jamboree') ? n : 'Mario Party: ' + n, pk: n => n.startsWith('Pok') || n.startsWith('Detective') ? n : 'Pokémon ' + n, pmd: n => 'Pokémon Mystery Dungeon: ' + n, fw: n => 'Fireboy and Watergirl ' + n, papa: n => n };
const SERIES_DEFAULT = ['mp|Mario Party 8', 'mp|Mario Party DS', 'pk|Platinum', 'pk|Black', 'pk|Black 2', 'pk|Sun', 'pk|Pokémon GO', 'pmd|Explorers of Time', 'fw|1 · The Forest Temple', 'papa|Papa’s Pizzeria'];

// ---------- state ----------
let votes = load('tp-votes', {});          // key -> {r, t, a, g, gid, src, v, s, e, b, p, u}
let hidden = new Set(load('tp-hidden', []));
let custom = load('tp-custom', []);        // [{id, name, tracks:[{title,v,s,e}]}]
let picked = new Set(load('tp-series', SERIES_DEFAULT));
let amCache = load('tp-am-v1', {});         // trackId -> [title, artist, preview, art, url, albumId] or 0 when missing
let albCache = load('tp-alb-v1', {});       // albumId -> [trackIds]
let albChoice = load('tp-alb-choice', {});  // gameId -> [albumIds] picked by hand
let games = [], byId = {}, seriesTracks = {};
let history = [], votesDirty = false, fySince = 0;
// Songs and games you've looked up on YouTube (imported from your watch history with a #lu= link).
let looked = load('tp-lookedup', { m: {} });
let lookedKeys = new Set(), lookedGames = new Set();
function importLooked() {
  const h = location.hash; if (!h.startsWith('#lu=')) return false;
  try {
    const b = h.slice(4).replace(/-/g, '+').replace(/_/g, '/');
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b + '==='.slice((b.length + 3) % 4)), c => c.charCodeAt(0))));
    const m = looked.m || {}; let n = 0;
    for (const [gid, ts] of Object.entries(d)) { m[gid] = [...new Set([...(m[gid] || []), ...ts])]; n += ts.length }
    looked = { m, at: Date.now() }; save('tp-lookedup', looked);
    setTimeout(() => status(`Imported ${n} YouTube videos from your history. Matching songs get a 👀 tag.`), 400);
  } catch { setTimeout(() => status('That import link didn’t work.'), 400) }
  location.replace('#games'); return true;
}
// Match the imported history titles against song titles. Runs again when Apple albums finish loading.
// Each entry is "1" (music video) or "0" (other video) plus the title with the game's name taken out.
const LU_JUNK = /\b(ost|official|soundtrack|music|bgm|extended|hq|hd|1080p|full|original|game|video game|vgm|theme|track|\d+)\b/g;
const LU_VER = /\b(version|ver|alternate|alt|beta|mix|live|steam|in|chapter|looped|normal|lineup)\b/g;
const sq = s => s.replace(/\s+/g, ' ').trim();
function computeLooked() {
  lookedKeys = new Set(); lookedGames = new Set();
  for (const [gid, es] of Object.entries(looked.m || {})) {
    const g = byId[gid]; if (!g) continue;
    if (es.some(e => e[0] === '1')) lookedGames.add(gid);
    const hs = es.map(e => [e[0] === '1', ' ' + e.slice(1) + ' ', sq(e.slice(1).replace(LU_VER, ' '))]);
    const ks = tracksOf(g).flatMap(t => t.vars || [t]).map(v => [v, sq(songKey(v.title).replace(LU_JUNK, ' '))]).filter(([, k]) => k.length >= 4);
    // For each video keep only the longest song title it matches, so "Autumn Mountain Battle" doesn't also mark "Autumn Mountain".
    for (const [mus, r, bare] of hs) {
      const hit = ks.filter(([, k]) => bare === k || (mus && r.includes(' ' + k + ' ') && (k.includes(' ') || bare.split(' ').length <= 2)));
      const best = Math.max(0, ...hit.map(([, k]) => k.length));
      for (const [v, k] of hit) if (k.length === best) lookedKeys.add(v.key);
    }
  }
}
window.tpLooked = () => [lookedKeys.size, [...lookedGames].join(','), games.flatMap(g => tracksOf(g).flatMap(t => t.vars || [t])).filter(t => lookedKeys.has(t.key)).map(t => t.game + ' — ' + t.title).join(' | ')];
const isLooked = t => t.vars ? t.vars.some(v => lookedKeys.has(v.key)) : lookedKeys.has(t.key);
let minLen = load('tp-minlen', 30);          // seconds; tracks known to be shorter are left out

// ---------- parse data files ----------
// English localized names for titles that use Japanese romanization.
const EN = [[/Naruhodou Ryuunosuke/g, 'Ryunosuke Naruhodo'], [/Naruhodou Ryuutarou/g, 'Ryutaro Naruhodo'], [/Asougi Kazuma/g, 'Kazuma Asogi'], [/Mikotoba Susato/g, 'Susato Mikotoba'], [/Natsume Souseki/g, 'Soseki Natsume'], [/Mamemomi Heita/g, 'Heita Mamemomi'], [/Dai Gyakuten Saiban/g, 'The Great Ace Attorney'], [/Gyakuten Kenji 2/g, 'Ace Attorney Investigations 2'], [/Gyakuten Kenji/g, 'Ace Attorney Investigations']];
const english = t => EN.reduce((x, [a, b]) => x.replace(a, b), t);
function parseBlocks(txt) {
  const out = {}; let cur = null, v = null;
  for (const line of txt.split('\n')) {
    if (!line) continue;
    if (line[0] === '#') { const [id, label, note] = line.slice(1).split('|'); cur = out[id] = { label, note: note || '', tracks: [] }; v = null; continue }
    if (line[0] === '@') { v = line.slice(1); continue }
    const parts = line.split('|'); let title = parts[0], t = { title };
    for (const p of parts.slice(1)) {
      if (p[0] === 'b') t.b = p.slice(1);
      else if (/^\d+(-\d+)?$/.test(p)) { const [s, e] = p.split('-'); t.s = +s; if (e) t.e = +e }
      else title += '|' + p;
    }
    t.title = english(title);
    if (!t.b) t.v = v;
    cur.tracks.push(t);
  }
  return out;
}

async function boot() {
  importLooked();
  status('Loading library…');
  const [g, c, s, f, L] = await Promise.all(['data/games.txt', 'data/catalog.txt', 'data/series.txt', 'data/full.txt', 'data/lists.txt'].map(u => fetch(u).then(r => r.ok ? r.text() : '').catch(() => '')));
  const full = parseBlocks(f);
  const cat = parseBlocks(c); seriesTracks = parseBlocks(s);
  for (const line of g.split('\n')) {
    if (!line) continue;
    const [id, name, alb, , deltas] = line.split('|'); const gid = +id;
    if (GROUP_IDS.has(gid)) continue;
    let p = 0; const amIds = (deltas || '').split(' ').filter(Boolean).map(d => (p += +d));
    // A full-length YouTube soundtrack replaces 30-second Apple Music previews.
    if (full[id]) { games.push({ id: String(gid), name, albums: NEW_ALBUMS[gid] || (+alb ? [+alb] : []), amIds, emb: full[id].tracks, label: 'YouTube', note: full[id].note === 'Full soundtrack' ? '' : full[id].note, ytFirst: true }); continue }
    const emb = cat[id];
    games.push({ id: String(gid), name, albums: NEW_ALBUMS[gid] || (+alb ? [+alb] : []), amIds, emb: emb ? emb.tracks : [], label: emb ? emb.label : '', note: (emb && emb.note) || NOTES[gid] || '' });
  }
  applyLists(L);
  buildDerived(); computeLooked();
  route();
  setTimeout(resolveLists, 1500);
  render();
  status('');
  resolveAppleIds();
}

function buildDerived() {
  games = games.filter(g => !g.series && !g.custom);
  for (const key of picked) {
    const [sid, item] = key.split('|');
    const ser = SERIES.find(x => x.id === sid); if (!ser) continue;
    const full = ser.sections.flatMap(x => x[1]).find(n => n.split('|')[0] === item); if (!full) continue;
    const dk = full.split('|')[1]; const blk = dk && seriesTracks[dk];
    games.push({ id: 's:' + sid + ':' + item, name: SERIES_NAME[sid](item), albums: [], amIds: [], emb: blk ? blk.tracks : [], label: blk ? blk.label : '', note: blk ? blk.note : 'No soundtrack yet', series: true, searchOnly: !blk });
  }
  for (const c of custom) games.push({ id: c.id, name: c.name, albums: [], amIds: [], emb: c.tracks, label: 'YouTube', note: 'Added by you', custom: true });
  attachLists();
  byId = Object.fromEntries(games.map(g => [g.id, g]));
}

// ---------- tracks ----------
function gameAlbums(g) { return albChoice[g.id] || g.albums }
// Covers, remixes, extended loops and the like are left out: only the songs as they are in the game.
const COVER_RE = /\b(covers?|(?<!official )remix(es|ed)?(?! ver)|(?<!alternate )arrange(d|ment|ments)?|arr\.|orchestrated|lo-?fi|slowed|reverb|extended (loop|mix)|\d+\s*min(ute)?s?\s+(loop|version|extended)|\d+\s*(hours?|hrs?)\b(?!,)|fan[- ]?(made|arrangement|version)|rendition|reimagined|reinterpret\w*|nightcore|sped up|sheet music|piano tutorial|synthesia|a ?cappella|played (on|by)|(version|ver\.?) by)\b|\b(piano|orchestral|orchestra|acoustic|jazz|guitar|violin|cello|harp|metal|rock|epic|lofi|synthwave|vocal)\s+(version|ver\.?|cover|arrangement|remix|rendition|take|medley)\b/i;
const isCover = (...ss) => ss.some(x => x && COVER_RE.test(x));
const coverBase = t => songKey(t.replace(/[\(\[][^)\]]*[\)\]]/g, ' ').replace(COVER_RE, ' '));
function rawTracks(g, all = false) {
  const out = [], seen = new Set();
  const push = t => { if (seen.has(t.key) || (dead.has(t.key) && !votes[t.key])) return; seen.add(t.key); if (!all && t.dur != null && t.dur < minLen && !votes[t.key]) return; out.push(t) };
  for (const t of g.emb) {
    if (t.b) push({ key: 'b:' + t.b, src: 'bc', b: t.b, title: t.title, gid: g.id, game: g.name });
    else push({ key: 'y:' + t.v + ':' + (t.s || 0), src: 'yt', v: t.v, s: t.s, e: t.e, dur: t.e != null ? t.e - (t.s || 0) : null, title: t.title, gid: g.id, game: g.name });
  }
  const ids = [...g.amIds]; for (const a of gameAlbums(g)) if (albCache[a]) ids.push(...albCache[a]);
  // When a full YouTube soundtrack exists, Apple previews only fill in songs it doesn't have.
  const ytList = g.ytFirst ? out.filter(t => t.src === 'yt').map(t => [t, [songKey(t.title), ...t.title.split(/\s+[-–—~]\s+/).map(songKey)].filter(k => k.length > 2)]) : null;
  const matchYT = k => ytList.find(([, ks]) => ks.some(y => y === k || (k.length > 5 && (y.includes(k) || k.includes(y)))));
  for (const id of ids) {
    const c = amCache[id];
    if (c && ytList) {
      const m = matchYT(songKey(c[0]));
      if (m) {
        // Keep a rating given to the Apple version of this song.
        const old = votes['a:' + id], yk = m[0].key;
        if (old && !votes[yk]) { const t = m[0]; votes[yk] = { ...old, t: t.title, a: '', src: 'yt', v: t.v, s: t.s, e: t.e, p: undefined, u: undefined }; delete votes['a:' + id]; votesDirty = true }
        continue;
      }
    }
    if (c) push({ key: 'a:' + id, src: 'am', id, title: c[0], artist: c[1], p: c[2], art: c[3], u: c[4], dur: c[6] ?? null, gid: g.id, game: g.name, album: c[7] })
  }
  // Drop covers; a rating on a cover moves to the original song when the game has it.
  const orig = new Map();
  for (const t of out) if (!isCover(t.title, t.album, t.artist)) { const k = coverBase(t.title); if (k && !orig.has(k)) orig.set(k, t) }
  for (let i = out.length - 1; i >= 0; i--) {
    const t = out[i]; if (!isCover(t.title, t.album, t.artist)) continue;
    const o = orig.get(coverBase(t.title)), v = votes[t.key];
    if (v && o && !votes[o.key]) { votes[o.key] = { ...voteFor(o, v.r), at: v.at }; delete votes[t.key]; votesDirty = true }
    if (!v || o) out.splice(i, 1);
  }
  if (votesDirty) { votesDirty = false; save('tp-votes', votes) }
  // Where each song sits in its soundtrack, 0 = first track, 1 = last (soundtracks mostly run in game order).
  for (const src of ['yt', 'bc', 'am']) { const grp = out.filter(t => t.src === src); grp.forEach((t, i) => t.pos = grp.length > 1 ? i / (grp.length - 1) : .5) }
  return out;
}
// Variations of one theme (Day/Night, seasons, phases, 8-bit and music-box versions) share a card.
const VAR_P = /\s*[\(\[]\s*((?:day|night|dusk|morning|evening|daytime|nighttime)|(?:spring|summer|autumn|fall|winter)(?:\s*[\/&,]\s*(?:spring|summer|autumn|fall|winter))*|8-bit(?: version)?|music box(?: version)?|(?:phase|part) \d+|pokémon (?:black|white))\s*[\)\]]/i;
const VAR_S = /\s*(?:-\s*)?\b((?:phase|part) \d+|8-bit version|music box version)\s*$/i;
// Near-copies of one recording (no-intro cuts, karaoke, betas…) are hidden when the original is there.
const ALT_P = /\s*[\(\[]\s*(no intro(?: version)?|karaoke|beta(?: version)?(?: \d)?|short(?: ver(?:sion|\.)?)?|japanese version|alternate(?: arrange)?|prototype|early|initial version|reversed|w\/o intro)\s*[\)\]]/i;
const ALT_S = /\s+(karaoke|japanese version)\s*$/i;
function splitVar(t) {
  let m = t.match(VAR_P); if (m) return { base: t.replace(m[0], ' ').replace(/\s+/g, ' ').trim(), label: m[1] };
  m = t.match(VAR_S); if (m) return { base: t.slice(0, m.index).trim(), label: m[1] };
  return { base: t, label: '' };
}
function altBase(t) { let m = t.match(ALT_P); if (m) return t.replace(m[0], ' ').replace(/\s+/g, ' ').trim(); m = t.match(ALT_S); return m ? t.slice(0, m.index).trim() : null }
let hideAlt = load('tp-hidealt', true);
function tracksOf(g) {
  let list = rawTracks(g);
  if (hideAlt) { const names = new Set(list.map(t => norm(t.title))); list = list.filter(t => { const b = altBase(t.title); return !(b && names.has(norm(b)) && !votes[t.key]) }) }
  const groups = new Map();
  for (const t of list) { const sv = splitVar(t.title), k = norm(sv.base); t.vlabel = sv.label; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(t) }
  const out = [], done = new Set();
  for (const t of list) {
    const k = norm(splitVar(t.title).base), mem = groups.get(k);
    if (mem.length < 2 || !mem.some(m => m.vlabel)) { out.push(t); continue }
    if (done.has(k)) continue; done.add(k);
    mem.forEach((m, i) => m.vname = m.vlabel ? m.vlabel.replace(/\b\w/g, c => c.toUpperCase()) : 'Original');
    out.push({ key: 'g:' + g.id + ':' + k, vars: mem, vi: 0, title: splitVar(mem[0].title).base, src: mem[0].src, gid: g.id, game: g.name });
  }
  return out;
}
const rated = t => t.vars ? t.vars.some(v => votes[v.key]) : !!votes[t.key];
const act = () => cur && cur.vars ? cur.vars[cur.vi] : cur;
const songKey = t => norm(t.replace(/[\(\[][^)\]]*[\)\]]/g, ' ').split(/\s+[-–—]\s+/)[0].replace(/\b(feat|ft)\b.*$/i, ''));
function needsLoad(g) { return g.amIds.some(id => !(id in amCache)) || gameAlbums(g).some(a => !albCache[a] || (!albCache[a].length && !g.triedFix)) }
function stats(g) { const t = tracksOf(g); return { n: t.length, left: t.filter(x => !rated(x)).length } }
function srcOf(g) { const s = new Set(); if (g.emb.some(t => t.b)) s.add('bc'); if (g.emb.some(t => t.v)) s.add('yt'); if (g.amIds.length || gameAlbums(g).length) s.add('am'); return s }

// ---------- Apple Music lookups (iTunes API, JSONP) ----------
let cbn = 0;
function jsonp(url) {
  return new Promise((res, rej) => {
    const cb = 'tpcb' + (++cbn), s = document.createElement('script');
    const done = () => { clearTimeout(t); delete window[cb]; s.remove() };
    const t = setTimeout(() => { done(); rej(new Error('timeout')) }, 15000);
    window[cb] = d => { done(); res(d) };
    s.onerror = () => { done(); rej(new Error('network')) };
    s.src = url + '&callback=' + cb; document.head.appendChild(s);
  });
}
const IT = 'https://itunes.apple.com/lookup?country=us';
function keepTrack(r) { amCache[r.trackId] = [r.trackName, r.artistName, r.previewUrl || '', (r.artworkUrl100 || '').replace('100x100', '600x600'), r.trackViewUrl || '', r.collectionId, r.trackTimeMillis ? Math.round(r.trackTimeMillis / 1000) : null, r.collectionName || '', (r.releaseDate || '').slice(0, 4)] }
async function lookupIds(ids) {
  for (let i = 0; i < ids.length; i += 150) {
    const part = ids.slice(i, i + 150);
    const d = await jsonp(IT + '&id=' + part.join(','));
    for (const r of d.results || []) if (r.wrapperType === 'track') keepTrack(r);
    for (const id of part) if (!(id in amCache)) amCache[id] = 0;
    save('tp-am-v1', amCache);
  }
}
async function lookupAlbum(a) {
  const d = await jsonp(IT + '&entity=song&limit=300&id=' + a);
  const ids = [];
  for (const r of d.results || []) if (r.wrapperType === 'track' && r.kind === 'song') { keepTrack(r); ids.push(r.trackId) }
  albCache[a] = ids; save('tp-alb-v1', albCache); save('tp-am-v1', amCache);
}
async function resolveAppleIds() {
  const need = [...new Set(games.flatMap(g => g.amIds.filter(id => !(id in amCache))))];
  if (!need.length) return loadAllAlbums();
  try {
    for (let i = 0; i < need.length; i += 150) {
      status('Loading Apple Music tracks… ' + Math.min(i + 150, need.length) + ' of ' + need.length);
      await lookupIds(need.slice(i, i + 150));
      render();
    }
    await loadAllAlbums();
  } catch { status('Apple Music didn’t answer. Apple tracks will load next time.') }
}
async function addLengths() {
  const old = Object.keys(amCache).filter(id => Array.isArray(amCache[id]) && amCache[id].length < 9);
  for (let i = 0; i < old.length; i += 150) {
    if (!navigator.onLine) return;
    try { const d = await jsonp(IT + '&id=' + old.slice(i, i + 150).join(',')); for (const r of d.results || []) if (r.wrapperType === 'track') keepTrack(r); save('tp-am-v1', amCache) } catch { return }
  }
  if (old.length) render();
}
async function loadAllAlbums() {
  const list = games.filter(g => needsLoad(g));
  let i = 0;
  for (const g of list) {
    if (!navigator.onLine) { status(''); return }
    status('Loading albums… ' + (++i) + ' of ' + list.length);
    await loadGame(g, true);
  }
  status('');
  addLengths(); computeLooked();
}
// Apple sometimes retires an album ID. Find the album again by name.
async function replaceAlbum(g, dead) {
  const d = await jsonp('https://itunes.apple.com/search?country=us&entity=album&limit=15&term=' + encodeURIComponent(g.name.replace(/\(.*?\)/g, '').trim()));
  const want = norm(g.name.replace(/\(.*?\)/g, ''));
  const ok = (d.results || []).filter(r => norm(r.collectionName).includes(want) && !/remix|piano|single|cover|lofi|lo-fi|orchestra|arrange/i.test(r.collectionName) && r.trackCount > 2);
  ok.sort((a, b) => (/soundtrack|ost/i.test(b.collectionName) - /soundtrack|ost/i.test(a.collectionName)) || b.trackCount - a.trackCount);
  const used = new Set(gameAlbums(g));
  const pick = ok.find(r => !used.has(r.collectionId));
  if (!pick) return false;
  albChoice[g.id] = gameAlbums(g).map(a => a === dead ? pick.collectionId : a); save('tp-alb-choice', albChoice);
  await lookupAlbum(pick.collectionId);
  return true;
}
async function loadGame(g, quiet) {
  try {
    if (!quiet) status('Loading ' + g.name + '…');
    const miss = g.amIds.filter(id => !(id in amCache)); if (miss.length) await lookupIds(miss);
    for (const a of gameAlbums(g)) if (!albCache[a]) await lookupAlbum(a);
    for (const a of [...gameAlbums(g)]) if (albCache[a] && !albCache[a].length) await replaceAlbum(g, a);
    g.triedFix = true;
    if (!quiet && !stats(g).n) { status(''); render(); return findAlbum(g) }
    if (!quiet) status('');
  } catch { status('Couldn’t reach Apple Music for ' + g.name + '. Try again in a moment.') }
  render();
}
$('#load-all').onclick = async () => {
  if (!navigator.onLine) { status('You’re offline. Albums load when you’re back online.'); return }
  const list = games.filter(g => !hidden.has(g.id) && needsLoad(g));
  let i = 0;
  for (const g of list) { status('Loading albums… ' + (++i) + ' of ' + list.length + ' · ' + g.name); await loadGame(g, true) }
  status(list.length ? 'All matched albums loaded.' : 'Everything is already loaded.');
};
function status(t) { $('#status').textContent = t }

// ---------- pixel art ----------
const PALS = [['#2b1d4f', '#f08bb4', '#5b3e8c'], ['#1c3b4f', '#7fd6e0', '#2e6c7a'], ['#4f1d2b', '#f0a36b', '#8c3e4e'], ['#1d4f2b', '#a8e07f', '#3e8c52'], ['#3b2b1c', '#e0c27f', '#7a5a2e'], ['#1d2b4f', '#b08bf0', '#3e4e8c'], ['#4f3a1d', '#f5d36b', '#8c6a3e'], ['#12313a', '#5fe0b0', '#1f6b5c']];
const thumbCache = {};
function thumb(name) {
  let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const k = h % PALS.length + ':' + (h >> 3) % 4;
  if (thumbCache[k]) return thumbCache[k];
  const [sky, glow, hill] = PALS[h % PALS.length], c = document.createElement('canvas'); c.width = c.height = 10;
  const x = c.getContext('2d');
  x.fillStyle = sky; x.fillRect(0, 0, 10, 10); x.fillStyle = glow; x.globalAlpha = .45; x.fillRect(0, 4, 10, 3); x.globalAlpha = 1;
  x.fillStyle = '#fff6d0'; const mx = 2 + (h >> 3) % 4; x.fillRect(mx, 1, 2, 2);
  x.fillStyle = hill; x.fillRect(0, 6, 10, 4); x.fillStyle = '#0d0e14';
  for (let i = 0; i < 10; i += 2) { const th = 1 + ((h >> i) & 1); x.fillRect(i, 8 - th, 1, th + 2) }
  return thumbCache[k] = c.toDataURL();
}
function drawSky() {
  const c = $('#sky'), x = c.getContext('2d'), W = c.width, H = c.height;
  const bands = ['#2a1f55', '#3b2a72', '#53368a', '#7a4596', '#b0569c', '#e07aa6', '#f4a3a8'];
  bands.forEach((b, i) => { x.fillStyle = b; x.fillRect(0, Math.floor(i * H * .62 / bands.length), W, Math.ceil(H * .62 / bands.length) + 1) });
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  x.fillStyle = '#fff'; for (let i = 0; i < 40; i++) x.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * H * .35), 1, 1);
  x.fillStyle = '#fff3b8'; for (let yy = -7; yy <= 7; yy++) for (let xx = -7; xx <= 7; xx++) if (xx * xx + yy * yy <= 49) x.fillRect(148 + xx, 22 + yy, 1, 1);
  const ridge = (base, amp, col, f) => { x.fillStyle = col; for (let i = 0; i < W; i++) { const y = Math.floor(base - amp * Math.abs(Math.sin(i * f) + Math.sin(i * f * 2.3) * .4)); x.fillRect(i, y, 1, H - y) } };
  ridge(H * .62, 9, '#6d4a9a', .045); ridge(H * .72, 7, '#4a3478', .07);
  x.fillStyle = '#2a1f4a'; for (let i = 0; i < W; i += 3) { const th = 6 + Math.floor(rnd() * 10), bx = i + Math.floor(rnd() * 2); for (let k = 0; k < th; k++) { const w = Math.max(1, Math.floor((th - k) / 3)); x.fillRect(bx - Math.floor(w / 2), H - 6 - k, w, 1) } }
  x.fillRect(0, H - 7, W, 7);
  x.fillStyle = '#1a1433'; x.fillRect(166, 30, 2, 36); x.fillRect(176, 30, 2, 36); x.fillRect(166, 46, 12, 1); x.fillRect(162, 24, 20, 7); x.fillRect(160, 31, 24, 2); x.fillRect(164, 21, 16, 3);
  x.fillStyle = '#ffd98a'; x.fillRect(165, 26, 3, 3); x.fillRect(170, 26, 3, 3); x.fillRect(175, 26, 3, 3);
  x.fillStyle = '#f08bb4'; x.fillRect(172, 15, 4, 2); x.fillStyle = '#1a1433'; x.fillRect(171, 15, 1, 6);
}

// ---------- library view ----------
function render() {
  renderList(); renderCount();
  if (view === 'swipe') renderScope();
  if (view === 'playlist') renderPlaylist();
}
function renderCount() { $('#pl-count').textContent = Object.values(votes).filter(v => v.r !== 'skip').length }
$('#q').oninput = renderList; $('#src').onchange = renderList;
function renderList() {
  const q = $('#q').value.trim().toLowerCase(), f = $('#src').value;
  const rows = [];
  let total = 0, shown = 0, trackTotal = 0;
  const order = [...games].sort((a, b) => rank(a) - rank(b));
  for (const g of order) {
    if (hidden.has(g.id)) continue; total++;
    const st = stats(g); trackTotal += st.n;
    const s = srcOf(g), nl = needsLoad(g);
    if (q && !g.name.toLowerCase().includes(q)) continue;
    if (f === 'ready' && !st.left) continue;
    if (['yt', 'bc', 'am'].includes(f) && !s.has(f)) continue;
    if (f === 'load' && !nl) continue;
    if (f === 'series' && !g.series) continue;
    if (f === 'done' && (st.left || !st.n)) continue;
    shown++;
    let meta, acts;
    if (g.searchOnly) {
      meta = '<span class="w">No soundtrack yet</span>';
      acts = `<a class="btn sm" style="text-decoration:none;display:inline-flex;align-items:center" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(g.name + ' soundtrack')}">Find</a><button class="btn sm" data-add="${esc(g.name)}">Add tracks</button>`;
    } else if (!st.n) {
      const can = gameAlbums(g).length || g.amIds.length;
      meta = can ? '<span class="w">Apple Music · Album matched</span>' : '<span class="w">' + esc(g.note || 'No album yet') + '</span>';
      if (can && g.note) meta += ' · ' + esc(g.note);
      acts = can ? `<button class="btn sm" data-load="${esc(g.id)}">Load album</button>` : `<button class="btn sm" data-find="${esc(g.id)}">Find album</button>`;
    } else {
      meta = `${st.n} track${st.n === 1 ? '' : 's'} · ${st.left ? st.left + ' left' : 'finished'}${nl ? ' · More to load' : ''}${g.note ? ' · ' + esc(g.note) : ''}`;
      acts = `${nl ? `<button class="btn sm" data-load="${esc(g.id)}">Load</button>` : ''}<button class="btn sm" data-swipe="${esc(g.id)}" ${st.left ? '' : 'disabled'}>Swipe</button>`;
    }
    rows.push(`<div class="game"><img class="thumb" src="${thumb(g.name)}" alt=""><div class="info" data-open="${esc(g.id)}" style="cursor:pointer"><div class="gname">${esc(g.name)} <span class="muted" style="font-weight:400">›</span></div><div class="gmeta">${meta}</div></div><div class="acts">${acts}<button class="btn sm" data-edit="${esc(g.id)}" aria-label="Edit ${esc(g.name)}">⋯</button></div></div>`);
  }
  $('#list').innerHTML = rows.join('') || '<div class="game"><div class="info muted">No games match.</div></div>';
  $('#g-count').textContent = total;
  $('#foot').innerHTML = `${trackTotal} tracks · Progress saved in this browser${hidden.size ? ` · <button class="link" id="unhide">Show ${hidden.size} hidden</button>` : ''}`;
  const u = $('#unhide'); if (u) u.onclick = () => { hidden.clear(); save('tp-hidden', []); renderList() };
}
function rank(g) { const st = stats(g); if (g.searchOnly) return 4; if (!st.n) return 3; if (!st.left) return 2; return 1 }
$('#list').onclick = e => {
  const o = e.target.closest('[data-open]'); if (o) { openGame(o.dataset.open); return }
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.swipe) { scope = b.dataset.swipe; save('tp-scope', scope); location.hash = 'swipe' }
  if (b.dataset.load) loadGame(byId[b.dataset.load]);
  if (b.dataset.edit) editGame(byId[b.dataset.edit]);
  if (b.dataset.find) findAlbum(byId[b.dataset.find]);
  if (b.dataset.add) addGame(b.dataset.add);
};

// ---------- dialogs ----------
const dlg = $('#dlg'), form = $('#dlg-form');
function openDlg(html, onSubmit) {
  form.innerHTML = html; dlg.showModal();
  form.onsubmit = e => { const val = e.submitter && e.submitter.value; if (val && val !== 'cancel') onSubmit(val, e) };
}
function editGame(g) {
  const st = stats(g), skips = rawTracks(g).filter(t => votes[t.key] && votes[t.key].r === 'skip').length;
  openDlg(`<h3>${esc(g.name)}</h3><p class="muted">${st.n} tracks · ${st.left} left · ${skips} skipped</p>
  <div class="row" style="justify-content:flex-start;flex-wrap:wrap">
   <button class="btn" value="skips" ${skips ? '' : 'disabled'}>Bring back skipped</button>
   <button class="btn" value="hide">Hide game</button>
   ${g.custom ? '<button class="btn" value="del">Delete game</button>' : ''}
   ${g.series ? '<button class="btn" value="unpick">Remove from library</button>' : ''}
  </div><div class="row"><button class="btn" value="cancel">Close</button></div>`, val => {
    if (val === 'skips') { for (const t of rawTracks(g)) if (votes[t.key] && votes[t.key].r === 'skip') delete votes[t.key]; save('tp-votes', votes) }
    if (val === 'hide') { hidden.add(g.id); save('tp-hidden', [...hidden]) }
    if (val === 'del') { custom = custom.filter(c => c.id !== g.id); save('tp-custom', custom); buildDerived() }
    if (val === 'unpick') { const [, sid, ...rest] = g.id.split(':'); picked.delete(sid + '|' + rest.join(':')); save('tp-series', [...picked]); buildDerived() }
    render();
  });
}
function parseTracklist(txt) {
  const rows = [];
  for (const l of txt.split('\n')) {
    const m = l.match(/(\d{1,2}(?::\d{2}){1,2})/); if (!m) continue;
    const s = m[1].split(':').map(Number).reduce((a, b) => a * 60 + b, 0);
    const t = l.replace(m[0], '').replace(/^[\s\-–—:|.)\]]+|[\s\-–—:|(\[]+$/g, '').trim();
    if (t) rows.push({ title: t, s });
  }
  rows.sort((a, b) => a.s - b.s);
  rows.forEach((r, i) => { if (rows[i + 1]) r.e = rows[i + 1].s });
  return rows;
}
function ytId(u) { const m = String(u).match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || String(u).match(/^([\w-]{11})$/); return m && m[1] }
function addGame(name = '') {
  openDlg(`<h3>Add a game</h3>
   <label for="a-name">Game name</label><input id="a-name" required value="${esc(name)}">
   <label for="a-url">YouTube link (one song, or a full soundtrack)</label><input id="a-url" placeholder="https://www.youtube.com/watch?v=…" required>
   <label for="a-list">Timestamps, optional (one per line, like “1:23 Title Theme”)</label><textarea id="a-list" placeholder="0:00 Title Theme&#10;2:14 Overworld"></textarea>
   <div class="row"><button class="btn" value="cancel" formnovalidate>Cancel</button><button class="btn go" value="ok">Add game</button></div>`, (val, e) => {
    const n = $('#a-name').value.trim(), v = ytId($('#a-url').value.trim());
    if (!n || !v) { e.preventDefault(); alertIn('#a-url', 'That doesn’t look like a YouTube link.'); return }
    const list = parseTracklist($('#a-list').value);
    const tracks = list.length ? list.map(r => ({ title: r.title, v, s: r.s, e: r.e })) : [{ title: n, v }];
    custom.push({ id: 'c:' + Date.now(), name: n, tracks }); save('tp-custom', custom);
    buildDerived(); render();
  });
}
function alertIn(sel, msg) { const el = $(sel); el.setCustomValidity(msg); el.reportValidity(); el.oninput = () => el.setCustomValidity('') }
$('#add-btn').onclick = () => addGame();
async function findAlbum(g) {
  openDlg(`<h3>Find an album for ${esc(g.name)}</h3><p class="muted" id="fa-msg">Searching Apple Music…</p><div id="fa-list"></div><div class="row"><button class="btn" value="cancel">Cancel</button></div>`, () => { });
  try {
    const d = await jsonp('https://itunes.apple.com/search?country=us&entity=album&limit=8&term=' + encodeURIComponent(g.name.replace(/\(.*?\)/g, '') + ' soundtrack'));
    const res = d.results || [];
    $('#fa-msg').textContent = res.length ? 'Pick the right album:' : 'No albums found. You can add a YouTube soundtrack instead.';
    $('#fa-list').innerHTML = res.map(r => `<button class="choice" type="button" data-a="${r.collectionId}"><img src="${esc(r.artworkUrl100 || '')}" alt=""><span><b>${esc(r.collectionName)}</b><br><span class="muted">${esc(r.artistName)} · ${r.trackCount} tracks</span></span></button>`).join('');
    $('#fa-list').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; albChoice[g.id] = [+b.dataset.a]; save('tp-alb-choice', albChoice); dlg.close(); loadGame(g) };
  } catch { $('#fa-msg').textContent = 'Couldn’t reach Apple Music. Try again in a moment.' }
}

// ---------- series checklist ----------
function renderSeries() {
  $('#sjump').innerHTML = SERIES.map(s => `<a href="#series" data-j="${s.id}">${esc(s.name)}</a>`).join('');
  $('#sboxes').innerHTML = SERIES.map(s => s.sections.map(([title, items], i) => `<div class="sbox" id="sb-${s.id}-${i}"><h3>${esc(title)}</h3><div class="sgrid">${items.map(it => { const [n, k] = it.split('|'), key = s.id + '|' + n; return `<label><input type="checkbox" data-k="${esc(key)}" ${picked.has(key) ? 'checked' : ''}>${esc(n)}${k ? '<span class="has">♪ soundtrack</span>' : ''}</label>` }).join('')}</div></div>`).join('')).join('');
  $('#s-count').textContent = picked.size + ' selected';
}
$('#sjump').onclick = e => { const a = e.target.closest('[data-j]'); if (a) { e.preventDefault(); $('#sb-' + a.dataset.j + '-0').scrollIntoView({ behavior: 'smooth' }) } };
$('#sboxes').onchange = e => { const k = e.target.dataset.k; if (!k) return; e.target.checked ? picked.add(k) : picked.delete(k); save('tp-series', [...picked]); $('#s-count').textContent = picked.size + ' selected'; buildDerived(); renderList() };

// ---------- swipe ----------
let scope = load('tp-scope', 'all'), queue = [], cur = null, order = {}, unlocked = false;
const rnd = k => order[k] ?? (order[k] = Math.random());
function renderScope() {
  const opts = games.filter(g => !hidden.has(g.id)).map(g => [g, stats(g)]).filter(([, s]) => s.left).sort((a, b) => a[0].name.localeCompare(b[0].name));
  const liked = Object.values(votes).filter(v => v.r === 'like').length;
  if (scope !== 'all' && scope !== 'foryou' && !(scope === 'looked' && lookedKeys.size) && !(scope === 'liked' && liked) && !opts.some(([g]) => g.id === scope)) scope = 'all';
  $('#scope').innerHTML = `<option value="all">All games, shuffled</option><option value="foryou" ${scope === 'foryou' ? 'selected' : ''}>✨ For you, based on your likes</option>` + (lookedKeys.size ? `<option value="looked" ${scope === 'looked' ? 'selected' : ''}>👀 Songs you’ve looked up</option>` : '') + (liked ? `<option value="liked" ${scope === 'liked' ? 'selected' : ''}>♥ Liked songs: pick your loves</option>` : '') + opts.map(([g, s]) => `<option value="${esc(g.id)}" ${g.id === scope ? 'selected' : ''}>${esc(g.name)} · ${s.left} left</option>`).join('');
}
$('#minlen').value = String(minLen);
$('#hidealt').checked = hideAlt;
$('#hidealt').onchange = () => { hideAlt = $('#hidealt').checked; save('tp-hidealt', hideAlt); renderScope(); buildQueue(); show(true); renderList() };
$('#minlen').onchange = () => { minLen = +$('#minlen').value; save('tp-minlen', minLen); renderScope(); buildQueue(); show(true); renderList() };
$('#scope').onchange = () => { scope = $('#scope').value; save('tp-scope', scope); buildQueue(); show(false) };
// Turn a saved vote back into a playable track.
function fromVote(k, v) {
  const t = { key: k, src: v.src, v: v.v, s: v.s, e: v.e, b: v.b, p: v.p, u: v.u, title: v.t, artist: v.a, game: v.g, gid: v.gid };
  if (v.src === 'am') { const c = amCache[k.slice(2)]; if (c) { t.art = c[3]; t.p = t.p || c[2]; t.u = t.u || c[4] } }
  return t;
}
// ---------- "For you": rank unrated songs by what you've liked and skipped ----------
const STOP = new Set('the and for you your with from this that are was not but all theme ost version part mix main pokemon'.split(' '));
const words = (t, game = '') => { const skip = new Set(game.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/)); return [...new Set(t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]+/g, ' ').split(' ').filter(w => w.length > 2 && !STOP.has(w) && !skip.has(w)))] };
// Composer and release year come from the game's Apple Music album, or from "Title - Composer" names.
const gameMetaCache = {};
function gameMeta(gid) {
  if (gameMetaCache[gid]) return gameMetaCache[gid];
  const g = byId[gid]; if (!g) return {};
  const ids = [...g.amIds]; for (const a of gameAlbums(g)) if (albCache[a]) ids.push(...albCache[a]);
  const cnt = {}; let year = '';
  for (const id of ids) { const c = amCache[id]; if (!c) continue; for (const n of String(c[1]).split(/\s*(?:,|&| and | x )\s*/)) if (n) cnt[n] = (cnt[n] || 0) + 1; year = year || c[8] || '' }
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]);
  return gameMetaCache[gid] = { composers: top.filter(([, n]) => n >= Math.max(2, top[0] ? top[0][1] * .3 : 0)).slice(0, 3).map(([n]) => n), year };
}
function composersOf(gid, title, artist) {
  if (artist) return String(artist).split(/\s*(?:,|&| and | x )\s*/).filter(Boolean);
  const m = String(title).match(/\s[-–]\s((?:[A-Z][\w.'’]+\s?){1,4})$/);
  if (m && !/theme|battle|version|mix|remix/i.test(m[1])) return [m[1].trim()];
  return gameMeta(gid).composers || [];
}
const POS = [[.15, 'opening tracks'], [.4, 'early-game tracks'], [.7, 'mid-game tracks'], [.9, 'late-game tracks'], [1.01, 'final tracks']];
const posBin = p => p == null ? null : POS.findIndex(([m]) => p < m);
const decade = y => y ? Math.floor(+y / 5) * 5 : null;   // five-year eras
function tasteProfile() {
  for (const k in gameMetaCache) delete gameMetaCache[k];
  const byGame = {}, wl = {}, ws = {}, likedLens = [], comp = {}, era = {}, part = {}, posOf = {};
  for (const g of games) for (const t of rawTracks(g)) posOf[t.key] = t.pos;
  let L = 0, N = 0;
  for (const [k, v] of Object.entries(votes)) {
    const up = v.r !== 'skip', g = byGame[v.gid] = byGame[v.gid] || { up: 0, n: 0 };
    g.n++; N++; if (up) { g.up += v.r === 'love' ? 1.5 : 1; L++ }
    for (const cmp of composersOf(v.gid, v.t || '', v.a)) { const c = comp[cmp] = comp[cmp] || { up: 0, n: 0, games: new Set() }; c.n++; c.games.add(v.gid); if (up) c.up += v.r === 'love' ? 1.5 : 1 }
    const pb = posBin(posOf[k]); if (pb != null) { const q = part[pb] = part[pb] || { up: 0, n: 0 }; q.n++; if (up) q.up++ }
    const d = decade(gameMeta(v.gid).year); if (d) { const e = era[d] = era[d] || { up: 0, n: 0 }; e.n++; if (up) e.up++ }
    for (const w of words(v.t || '', v.g || '')) (up ? wl : ws)[w] = ((up ? wl : ws)[w] || 0) + 1;
    if (up && v.e != null) likedLens.push(v.e - (v.s || 0));
  }
  const base = (L + 1) / (N + 3);
  const wscore = {}; for (const w of new Set([...Object.keys(wl), ...Object.keys(ws)])) { const a = wl[w] || 0, b = ws[w] || 0, n = a + b; if (n >= 2) wscore[w] = Math.log((a + 1) / (b + 1) * (N - L + 1) / (L + 1)) * n / (n + 3) }
  likedLens.sort((a, b) => a - b);
  return { byGame, base, comp, era, part, wscore, medLen: likedLens.length >= 3 ? likedLens[likedLens.length >> 1] : null, N, L };
}
function scoreTrack(t, P) {
  const a = t.vars ? t.vars[0] : t, g = P.byGame[t.gid];
  const gAff = g ? (g.up + P.base * 3) / (g.n + 3) : P.base;
  let sc = 3 * (gAff - P.base), why = '', best = 0;
  if (g && g.up >= 2 && gAff > P.base * 1.3) { why = 'You’ve liked a lot from ' + t.game; best = gAff - P.base }
  const ws = words(t.title, t.game).map(w => [w, P.wscore[w] || 0]);
  if (ws.length) { const avg = ws.reduce((x, [, v]) => x + v, 0) / ws.length; sc += avg; const top = ws.sort((x, y) => y[1] - x[1])[0]; if (top[1] > .6 && (!why || top[1] / 3 > best)) why = 'You tend to like “' + top[0] + '” tracks' }
  if (P.medLen && a.dur) sc -= .35 * Math.abs(Math.log(a.dur / P.medLen));
  // Composer: liking someone's music in one game lifts their other games.
  let cBest = null, cVal = 0;
  for (const cmp of composersOf(t.gid, a.title || t.title, a.artist)) { const c = P.comp[cmp]; if (!c || c.n < 2) continue; const aff = (c.up + P.base * 3) / (c.n + 3) - P.base; if (Math.abs(aff) > Math.abs(cVal)) { cVal = aff; cBest = { name: cmp, other: [...c.games].some(x => x !== t.gid) } } }
  if (cBest) { sc += 2.5 * cVal; if (cVal > .15 && (!why || !g || cBest.other)) why = 'You like music by ' + cBest.name }
  // Position: opening, early, mid, late or final part of the soundtrack.
  const pb = posBin(a.pos ?? t.pos), q = pb != null && P.part[pb];
  if (q && q.n >= 6) { const aff = (q.up + P.base * 3) / (q.n + 3) - P.base; sc += 1.5 * aff; if (!why && aff > .15) why = 'You tend to like ' + POS[pb][1] }
  // Era: a small nudge toward the release years you like.
  const d = decade(gameMeta(t.gid).year), e = d && P.era[d];
  if (e && e.n >= 4) { const aff = (e.up + P.base * 3) / (e.n + 3) - P.base; sc += aff; if (!why && aff > .2) why = 'You like soundtracks from around ' + d }
  if (isLooked(t)) { sc += 1.2; why = 'You’ve looked this up on YouTube' } else if (lookedGames.has(t.gid)) { sc += .4; if (!g) why = why || 'You’ve looked up music from ' + t.game }
  if (!g) why = why || 'A game you haven’t tried yet';
  t.why = why; return sc + Math.random() * .5;
}
// ---------- moods: six kinds of music, guessed from each song's title and its game's style ----------
const MOODS = [
  ['explore', 'Warm, wandering exploration music'],
  ['uplift', 'Soaring, adventurous melodies'],
  ['jazz', 'Laid-back, jazzy grooves'],
  ['quirky', 'Playful, quirky tracks'],
  ['retro', 'Chiptune and retro synth'],
  ['intimate', 'Tender, emotional pieces'],
  ['battle', 'Intense battle and chase music'],
  ['dark', 'Dark, eerie and tense'],
  ['cozy', 'Cozy, cheerful hometown tunes'],
  ['rock', 'Hard-hitting rock and metal'],
  ['ambient', 'Ambient and atmospheric'],
  ['electronic', 'Electronic and dance'],
];
// Each game's overall style, 0–3 per mood: explore, uplift, jazz, quirky, retro, intimate.
const GAME_STYLE = Object.fromEntries(`0:1 0 1 1 1 3;1:2 2 2 3 1 1;2:2 0 1 1 0 2;3:3 1 1 1 1 2;4:0 1 1 3 2 1;5:1 0 2 2 1 3;6:1 0 2 2 2 1;7:2 0 1 0 0 3;8:2 1 0 2 3 2;9:1 2 0 2 3 2;10:1 1 1 3 3 3;11:1 0 2 1 0 3;12:1 1 2 2 0 1;13:2 3 1 2 1 1;14:3 0 1 0 0 3;15:1 0 3 3 1 2;16:0 2 0 3 0 1;17:1 2 0 3 0 2;18:0 1 1 3 0 0;19:0 1 0 1 3 2;20:1 0 3 3 0 0;21:1 0 1 1 3 1;22:2 3 1 2 0 2;23:0 0 2 3 2 0;24:0 0 1 3 0 1;25:2 1 1 3 2 3;26:2 1 0 1 2 3;27:0 0 0 1 2 2;28:1 1 3 2 1 2;29:1 0 0 1 3 2;30:1 1 0 2 3 1;31:2 2 1 3 0 0;32:2 1 1 2 0 0;33:1 1 0 2 0 2;34:0 0 0 2 3 0;35:3 3 0 1 0 2;36:1 1 1 2 3 0;37:2 2 1 3 2 2;38:1 0 1 0 0 1;39:2 1 0 0 0 3;40:1 0 1 0 0 3;41:1 0 2 1 0 2;42:2 1 0 0 0 3;43:1 0 1 3 1 1;44:2 1 1 3 3 3;45:3 2 1 2 0 2;46:3 1 0 0 0 3;47:3 2 0 1 0 2;48:3 1 3 1 0 1;49:0 0 2 2 2 0;50:2 2 0 1 0 2;51:1 0 2 2 0 1;52:2 1 1 3 0 1;53:2 0 0 0 0 3;54:0 0 1 2 2 1;55:2 2 1 2 3 1;56:0 0 1 2 2 0;57:0 0 1 3 2 0;58:2 1 0 0 1 2;59:2 1 0 0 3 2;60:2 0 0 0 0 3;61:1 0 2 3 3 1;62:1 0 0 2 1 3;63:1 0 1 3 2 2;64:2 1 0 2 3 2;65:0 1 0 3 0 0;66:3 3 0 0 0 3;67:3 1 0 0 0 3;68:1 0 3 2 1 3;69:2 1 2 3 0 1;70:0 0 0 3 2 0;71:1 2 1 3 3 0;72:3 1 1 0 0 3;73:1 0 1 2 2 1;74:3 2 0 1 1 1;75:1 0 1 0 1 3;76:0 1 1 3 0 0;77:1 0 2 2 0 1;78:2 1 0 1 0 2;79:3 1 0 0 0 2;80:2 2 2 3 1 0;81:2 0 0 0 2 3;82:0 0 0 1 2 2;83:2 3 0 0 0 1;84:1 0 3 0 0 2;85:2 1 0 1 0 1;86:1 0 0 1 3 1;87:1 0 2 1 0 2;88:2 3 0 1 0 2;89:1 0 0 0 3 3;90:1 1 1 1 0 2;91:1 0 1 3 2 0;92:1 0 2 3 0 0;93:1 1 0 1 2 3;94:0 1 0 3 2 0;95:2 2 1 2 1 2;96:3 1 1 1 0 3;97:0 0 0 1 0 3;98:1 1 1 3 2 0;99:2 1 0 1 0 3;100:3 2 0 0 2 2;101:1 0 0 1 0 3;102:3 1 1 1 0 2;103:1 0 1 2 2 2;104:3 2 0 1 1 3;105:1 2 1 2 0 0;106:0 1 1 3 2 1;107:0 1 1 3 2 1;108:0 1 1 3 1 1;109:0 2 1 3 0 1;110:0 2 1 3 0 1;111:0 1 2 3 1 1;112:0 1 2 3 1 1;113:0 1 1 3 0 2;114:0 1 1 3 0 2;115:1 1 3 3 1 1;116:1 1 3 3 0 2;117:0 1 2 3 0 1;118:0 1 2 3 0 1;119:3 3 0 1 0 2;120:2 2 1 2 0 0;121:2 2 1 2 0 0;122:2 2 3 2 1 1;123:2 2 1 3 0 1;124:1 1 3 3 0 1;125:1 1 1 2 3 0;200:3 0 0 0 1 3;201:0 0 1 2 2 1;202:1 2 1 3 1 0;203:1 2 2 3 1 0;204:0 3 0 2 1 0;205:0 3 1 3 1 0;206:0 1 2 3 1 0;207:2 1 1 1 0 2;208:3 2 0 1 2 1;209:3 1 0 1 1 3;210:1 1 2 1 0 0;211:0 0 2 2 1 0;212:2 0 1 1 0 3;213:1 0 0 0 0 3;214:0 0 0 2 1 0;215:3 1 0 1 2 1;216:0 1 0 3 3 0;217:1 2 0 3 3 0;218:0 0 0 1 2 1;219:0 1 0 2 3 0;220:0 0 2 3 0 0;221:0 0 2 3 0 0;222:0 0 0 1 0 2;223:1 0 2 2 1 0;224:1 0 1 3 0 0;225:0 1 0 3 3 0;226:0 0 1 3 0 0;227:1 0 1 2 0 0;228:0 1 0 3 0 0;229:0 0 0 1 3 0;230:0 0 0 1 3 0;231:1 0 0 1 3 1;232:0 0 2 3 0 0;233:0 0 3 0 1 0;234:0 0 3 0 0 0;235:0 0 1 0 0 1;236:1 1 3 3 0 0;237:1 2 2 3 1 0;238:3 1 0 0 0 3;239:2 1 1 3 3 2`.split(';').map(x => { const [id, v] = x.split(':'); return [id, v.split(' ').map(Number)] }));
// Six more moods per game: battle, dark, cozy, rock, ambient, electronic (unlisted games get a neutral guess).
const GAME_STYLE_B = {};
Object.entries({"battle": "239:2 16:3 17:3 18:3 22:3 28:3 115:3 116:3 117:3 118:3 204:3 205:3 55:3 216:3 44:2 10:2 99:2 104:2 47:2 13:2 65:2 94:2 217:2 88:2 109:2 110:2 123:2 124:2 37:2 25:2 50:2 71:2 33:2 57:2 19:2 76:2 63:2 106:2 107:2 108:2 111:2 112:2 113:2 114:2 4:2", "dark": "239:2 0:3 5:2 62:3 63:3 99:2 82:3 97:3 213:3 101:3 40:3 89:3 68:3 25:2 44:2 10:2 27:2 93:2 103:2 11:2 28:2 87:2 39:2 7:2 29:1 30:1 15:2 66:1", "cozy": "239:2 48:3 102:3 84:3 96:3 79:3 207:3 210:3 211:3 234:3 233:3 232:3 223:3 85:3 3:2 92:2 95:2 45:2 52:2 72:2 200:2 122:2 121:2 208:2 124:1 2:3 91:2 220:2 206:2", "rock": "16:3 18:3 17:2 12:2 63:2 205:2 219:2 109:2 216:2 31:2 71:1 110:1 217:1 225:1", "ambient": "239:1 14:3 53:3 60:3 81:3 100:3 213:3 200:3 67:2 89:2 101:2 59:2 7:2 58:2 75:2 29:2 66:2 46:2 99:2 97:2 11:2 39:2 74:2 86:2 30:1 104:1", "electronic": "239:1 34:3 61:3 98:3 219:3 225:3 18:2 21:2 23:2 55:2 230:2 229:2 20:2 93:2 71:2 36:1 125:1 31:1 69:1 233:1 10:1"}).forEach(([m, row]) => { const i = ['battle', 'dark', 'cozy', 'rock', 'ambient', 'electronic'].indexOf(m); for (const x of row.split(' ')) { const [id, v] = x.split(':'); (GAME_STYLE_B[id] = GAME_STYLE_B[id] || [1, .5, 1, 0, 1, 0])[i] = +v } });
const SERIES_STYLE = { pk: [3, 2, 0, 1, 2, 1, 2, 0, 2, 0, 1, 0], pmd: [3, 1, 0, 1, 1, 3, 1, 1, 2, 0, 2, 0], mp: [0, 1, 2, 3, 1, 0, 1, 0, 2, 0, 0, 1], fw: [1, 0, 0, 1, 3, 1, 0, 1, 0, 0, 1, 1], papa: [0, 0, 2, 3, 0, 0, 0, 0, 3, 0, 0, 0] };
// Words in a song's title that point to a mood.
const MOOD_WORDS = [
  /\b(woods?|forest|field|plains?|meadow|lake|river|sea|ocean|island|beach|shore|road|path|hike|valley|village|town|hearth|garden|hills?|route|travel(l?ers?)?|wander\w*|journey|overworld|camp(fire)?|harbor|harbour|coast|desert|snow|ruins|savanna|jungle|canyon|cove|countryside|sunset|morning|afternoon|day)\b/i,
  /\b(galaxy|sky|soar\w*|flight|fly|adventure|hero(es)?|festival|star|kingdom|great|triumph\w*|victory|summit|peak|rise|hope|ascen\w*|freedom|world|main theme|title|overture|opening|finale)\b/i,
  /\b(jazz\w*|lounge|caf[eé]|bar|city|swing|groove|shop|store|hotel|casino|club|laid[- ]?back|rain|k\.?k\.?|smooth|cool|night ?life|metro|downtown|alley|cruisin'?|blues|bossa|funk\w*)\b/i,
  /\b(party|minigame|dance|prom|circus|showtime|theme of|crazy|silly|goofy|bounce|bouncy|toy|candy|cute|kitty|puppy|pizza|picnic|fun|funny|wacky|clown|parade|carnival|queens?|valentine|charge|baby park|game show|quiz)\b/i,
  /\b(8[- ]?bit|chip\w*|synth\w*|digital|cyber\w*|computer|data|program|code|pixel|arcade|retro|tile|plane|grid|machine|robot|neon|electro\w*|laser|space|cave|cavern|mimiga|bitlands?)\b/i,
  /\b(memor(y|ies)|lullaby|farewell|goodbye|home|alone|lonely|sad\w*|sorrow|tears?|brother|sister|mother|father|dream\w*|requiem|piano|quiet|ending|credits|sleep\w*|slumber\w*|reunion|regret|letter|tomorrow|mystery|myster\w*|secret|ghost|night|moon\w*|elegy|lament|promise|remember\w*|forgotten|last|still|silence|rest|grief|heart)\b/i,

  /\b(battle|boss|chase|pursuit|race|fight|vs\.?|versus|showdown|duel|clash|war|assault|siege|confrontation|encounter|attack|danger|escape|rush|frenzy|cornered|objection|turnabout|final|rival|guardian|onslaught)\b/i,
  /\b(dark\w*|shadows?|fear|horror|haunt\w*|evil|creep\w*|eerie|tension|suspense|abyss|despair|death|dead|blood|nightmare|curse\w*|demons?|hell|doom|threat|crisis|panic|madness|sinister|dread|ghosts?|corrupt\w*|void|lurk\w*|investigat\w*|interrogat\w*)\b/i,
  /\b(home|house|shop|store|caf[eé]|town|village|inn|kitchen|tea|bakery|garden|room|cottage|sunday|festival|plaza|hub|neighbou?rhood|market|farm|bedroom|school|daily|everyday)\b/i,
  /\b(rock\w*|metal|guitar|riff|shred|punk|thrash|anthem|heavy|power)\b/i,
  /\b(ambien(t|ce)|atmosphere|drone|wind|underwater|space|depths|deep|calm|still|fog|mist|ocean|stars|cosmos|nebula|echo\w*|cave|cavern|ruins|empty|silence)\b/i,
  /\b(techno|trance|rave|dance|disco|club|edm|electro\w*|bass|beats?|neon|cyber\w*|digital|synthwave|vaporwave|groove machine|dj|mix)\b/i,
];
// Songs whose mood was judged by ear (from your liked list), so your taste profile starts from real listening.
const MOOD_PIN = new Map([["A Short Flight", 0], ["Somewhere In The Woods", 0], ["Timber Hearth", 0], ["At Night", 0], ["Space Junk Road", 0], ["Lake", 0], ["Malie City", 0], ["The Quiet Frontier", 0], ["Great Plateau Tower", 0], ["Somewhere in the Woods", 0], ["Creator", 0], ["Subwoofer Lullaby", 0], ["Outer Wilds", 0], ["Gusty Garden Galaxy", 1], ["Sprawling Savanna", 1], ["The Great Sea", 1], ["Super Paper Mario", 1], ["Alps Theme", 1], ["Starjump", 1], ["Origami Castle", 1], ["Reunion: Revali", 1], ["Great Fairy Fountain", 1], ["Great Fairy's Fountain", 1], ["Beneath the Mask -Rain-", 2], ["Laid Back", 2], ["Psychic Girl", 2], ["Alligator New York City", 2], ["Lake Lamode", 2], ["K.K. Western", 2], ["Cherry Tree Times", 2], ["Ark", 2], ["World's End Valentine", 3], ["Underwater Prom Queens", 3], ["Autumn Mountain Battle", 6], ["GCN Baby Park", 3], ["Charge", 3], ["Partners ~ The Game is Afoot!", 6], ["Pursuit - Time For a Great Turnabout", 6], ["Wiggle Wigglebottom's Steamy Walking Tour", 3], ["捜査 ~核心 2007", 7], ["Syouso Hazimeteno Syouri", 3], ["Cave Story", 4], ["Mimiga Town", 4], ["Neverending Night", 4], ["The Open Plane", 4], ["The Tile Pool", 4], ["I See You Tomorrow", 4], ["Dear Little Brother...", 5], ["Memory 4", 5], ["You Can Always Come Home", 5], ["Slumbering Power", 5], ["Great Plateau", 5], ["Main Theme from \"PARANORMASIGHT\"", 5], ["The Storyteller", 5], ["My Time", 5]].map(([t, m]) => [songKey(t), m]));
function moodVec(title, gid) {
  const pin = MOOD_PIN.get(songKey(String(title || '')));
  if (pin != null) return MOODS.map((_, i) => i === pin ? .7 : .06);
  const ser = String(gid).startsWith('s:') ? SERIES_STYLE[String(gid).split(':')[1]] : null;
  const st6 = GAME_STYLE[gid] || (ser && ser.slice(0, 6)) || [1, 1, 1, 1, 1, 1];
  const st = [...st6, ...(GAME_STYLE_B[gid] || (ser && ser.slice(6)) || [1, .5, 1, 0, 1, 0])];
  const t = String(title || '');
  const v = st.map((x, i) => x / 3 + (MOOD_WORDS[i].test(t) ? 1.2 : 0));
  // Fights and chases are high-energy whatever game they're in.
  if (/\b(battle|boss|fight|chase|pursuit|vs\.?|showdown|duel|race)\b/i.test(t)) v[6] += 1.5;
  const sum = v.reduce((a, b) => a + b, 0) || 1;
  return v.map(x => x / sum);
}
const topMood = v => v.indexOf(Math.max(...v));
// Your taste: how much of what you like falls in each mood, with examples.
function moodTaste() {
  const w = MOODS.map(() => 0), ex = MOODS.map(() => []), skipW = MOODS.map(() => 0);
  let n = 0;
  for (const v of Object.values(votes)) {
    const mv = moodVec(v.t, v.gid);
    if (v.r === 'skip') { mv.forEach((x, i) => skipW[i] += x); continue }
    const k = v.r === 'love' ? 1.5 : 1; n++;
    mv.forEach((x, i) => w[i] += x * k);
    ex[topMood(mv)].push([v.r === 'love' ? 2 : 1, v.t, v.g]);
  }
  const tot = w.reduce((a, b) => a + b, 0) || 1, sTot = skipW.reduce((a, b) => a + b, 0) || 1;
  const share = w.map(x => x / tot);
  // A mood you often skip counts for a little less.
  const adj = share.map((x, i) => Math.max(0, x - .3 * (skipW[i] / sTot - 1 / MOODS.length)));
  const aTot = adj.reduce((a, b) => a + b, 0) || 1;
  return { n, raw: share, share: adj.map(x => x / aTot), ex: ex.map(e => e.sort((a, b) => b[0] - a[0]).map(x => x[1])) };
}
function forYouQueue(pool) {
  const P = tasteProfile(), like = skipIndex(), T = moodTaste();
  const scored = pool.map(t => [scoreTrack(t, P) - .7 * like(t), t]);
  // Songs are grouped by mood, and each card comes from one of the moods you like, in proportion to how much you like it,
  // so every kind of music you like keeps turning up.
  const buckets = MOODS.map(() => []);
  for (const [sc, t] of scored) {
    const mv = moodVec(t.title, t.gid), m = topMood(mv);
    const fit = T.n >= 3 ? mv.reduce((a, x, i) => a + x * T.share[i], 0) : 0;
    t.mood = m; buckets[m].push([sc + 6 * fit, t]);
  }
  buckets.forEach(b => b.sort((a, b2) => b2[0] - a[0]));
  const share = T.n >= 3 ? T.share.map(x => x < .04 ? 0 : Math.pow(x, .8)) : MOODS.map(() => 1);
  const sTot = share.reduce((a, b) => a + b, 0) || 1, target = share.map(x => x / sTot);
  const used = MOODS.map(() => 0), out = [], recent = [];
  while (out.length < 400) {
    const live = target.map((x, i) => x > 0 && buckets[i].length ? i : -1).filter(i => i >= 0);
    if (!live.length) break;
    const m = live.sort((a, b) => (target[b] * (out.length + 1) - used[b]) - (target[a] * (out.length + 1) - used[a]))[0];
    const b = buckets[m];
    let k = b.findIndex(([, t]) => !recent.includes(t.gid));
    if (out.length % 6 === 5) { const j = b.findIndex(([, t]) => !P.byGame[t.gid] && !recent.includes(t.gid)); if (j >= 0) k = j }
    if (k < 0) k = 0;
    const t = b.splice(k, 1)[0][1];
    if (T.n >= 3 && !isLooked(t)) {
      const eg = T.ex[m].filter(x => norm(x) !== norm(t.title)).slice(0, 2).map(x => '“' + x + '”');
      t.why = (eg.length ? MOODS[m][1] + ', like ' + eg.join(' and ') : 'Something different to try: ' + MOODS[m][1].toLowerCase()) + (t.why && /music by/.test(t.why) ? ' · ' + t.why : '');
    }
    out.push(t); used[m]++; recent.push(t.gid); if (recent.length > 5) recent.shift();
  }
  // Moods you haven't liked anything in yet come last, so nothing is lost.
  for (const b of buckets) for (const [, t] of b) if (out.length < 600) out.push(t);
  return out;
}
// Songs whose names match ones you skipped ("Battle OST 1" → "Battle OST 2", "Boss 1" → "Boss 2", Day → Night).
const titleBase = t => norm(String(t).replace(/[\(\[][^)\]]*[\)\]]/g, ' ').replace(/~.*$/, '').replace(/\b(\d+|i{1,3}|iv|v|ver(sion)?|remix|mix|alt(ernate)?|ost|bgm|theme|part|phase|act|vol)\b/gi, ' '));
function skipIndex() {
  const same = new Set(), any = {};
  for (const v of Object.values(votes)) if (v.r === 'skip') { const b = titleBase(v.t || ''); if (!b) continue; same.add(v.gid + '|' + b); if (b.includes(' ')) any[b] = (any[b] || 0) + 1 }
  return t => { const b = titleBase(t.title); if (!b) return 0; if (same.has(t.gid + '|' + b)) return 1; return (any[b] || 0) >= 2 ? .5 : 0 };
}
// Weighted shuffle: songs similar to skipped ones get a lower weight, so they're less likely to come up soon, not banished.
function shuffleWeighted() {
  const like = skipIndex(), w = t => { const l = like(t); return l === 1 ? .5 : l ? .75 : 1 };
  const key = t => -Math.log(1 - rnd(t.key)) / w(t);
  queue.sort((a, b) => key(a) - key(b));
}
function buildQueue() {
  if (scope === 'looked') { queue = games.filter(g => !hidden.has(g.id)).flatMap(tracksOf).filter(t => !rated(t) && isLooked(t)).sort((a, b) => rnd(a.key) - rnd(b.key)); return }
  if (scope === 'foryou') { queue = forYouQueue(games.filter(g => !hidden.has(g.id)).flatMap(tracksOf).filter(t => !rated(t))); return }
  if (scope === 'liked') { queue = Object.entries(votes).filter(([, v]) => v.r === 'like' && !v.rv).map(([k, v]) => fromVote(k, v)).sort((a, b) => rnd(a.key) - rnd(b.key)); return }
  const gs = scope === 'all' ? games.filter(g => !hidden.has(g.id)) : [byId[scope]].filter(Boolean);
  queue = gs.flatMap(tracksOf).filter(t => !rated(t));
  if (scope === 'all') shuffleWeighted();
}
function art(t) { if (t.vars) t = t.vars[t.vi || 0]; return t.src === 'yt' ? `https://i.ytimg.com/vi/${t.v}/hqdefault.jpg` : t.src === 'am' ? t.art : thumb(t.game) }
function link(t) { if (t.vars) t = t.vars[t.vi || 0]; return t.src === 'yt' ? `https://www.youtube.com/watch?v=${t.v}${t.s ? '&t=' + t.s + 's' : ''}` : t.src === 'am' ? t.u : `https://bandcamp.com/EmbeddedPlayer/track=${t.b}/size=large/tracklist=false/` }
function srcName(t) { return { yt: 'YouTube', am: 'Apple Music preview', bc: 'Bandcamp' }[t.src] }
function show(gesture) {
  $('#blocked').classList.add('hide');
  cur = queue[0] || null;
  const nxt = queue[1];
  $('#card').classList.toggle('hide', !cur); $('#empty').classList.toggle('hide', !!cur);
  $('#card-back').classList.toggle('hide', !nxt);
  if (nxt) { $('#card-back img').src = art(nxt); $('#card-back .ttl').textContent = nxt.title; $('#card-back .sub').textContent = nxt.game }
  if (!cur) {
    stopAll();
    $('#empty').innerHTML = scope === 'looked' ? 'You’ve rated every song you looked up.<br><button class="link" id="to-all">Swipe all games</button>' : scope === 'foryou' ? 'You’ve rated everything. Impressive.<br><a href="#playlist">See your playlist</a>' : scope === 'liked' ? 'You’ve been through all your liked songs.<br><a href="#playlist">See your playlist</a>' : scope === 'all' ? 'You’ve rated every loaded track.<br><a href="#games">Back to your games</a>' : 'That’s every track for this game.<br><button class="link" id="to-all">Swipe all games</button>';
    const ta = $('#to-all'); if (ta) ta.onclick = () => { scope = 'all'; save('tp-scope', scope); renderScope(); buildQueue(); show(true) };
    $('#prog').textContent = ''; return;
  }
  const a = act();
  $('#c-title').textContent = cur.title;
  $('#c-game').textContent = cur.game + (a.artist ? ' · ' + a.artist : '');
  $('#c-vars').innerHTML = cur.vars ? cur.vars.map((v, i) => `<button class="vchip ${i === cur.vi ? 'on' : ''}" data-vi="${i}">${esc(v.vname)}</button>`).join('') : '';
  $('#c-hide').classList.toggle('hide', scope === 'liked');
  const len = a.dur != null ? fmt(a.dur) : '';
  $('#c-tags').innerHTML = `<span class="tag">${srcName(a)}</span>${len ? `<span class="tag">${len}</span>` : ''}${isLooked(cur) ? '<span class="tag" style="color:var(--mint);border-color:var(--mint)">👀 You’ve looked this up</span>' : ''}${scope === 'foryou' && cur.why ? `<div style="color:var(--gold);font-size:14px;margin-top:4px">✨ ${esc(cur.why)}</div>` : ''}`;
  $('#prog').textContent = scope === 'liked' ? queue.length + (queue.length === 1 ? ' liked song' : ' liked songs') + ' left · ↑ love · → keep liked · ← remove' : queue.length + ' left' + (scope === 'all' || scope === 'foryou' || scope === 'looked' ? ' across your games' : ' in ' + cur.game);
  play(a, gesture);
}
$('#c-vars').onclick = e => {
  const b = e.target.closest('[data-vi]'); if (!b || !cur) return;
  cur.vi = +b.dataset.vi; unlocked = true;
  [...$('#c-vars').children].forEach((x, i) => x.classList.toggle('on', i === cur.vi));
  const a = act(); const len = a.dur != null ? fmt(a.dur) : '';
  $('#c-tags').innerHTML = `<span class="tag">${srcName(a)}</span>${len ? `<span class="tag">${len}</span>` : ''}`;
  play(a, true);
};

// players
let yt = null, ytReady = false, ytWant = null;
// ---- Official YouTube playlists, read on the device: video IDs from a hidden player, titles from oEmbed ----
let plCache = load('tp-pl-v1', {}), plNeed = [];
// Uploads YouTube refuses to play outside its site (a label's copyright block). They stop showing up.
let dead = new Set(load('tp-dead', []));
let ytCur = null, ytmCur = null;
// When an upload can't play here: offer to open it in YouTube, or play Apple's 30-second preview instead.
let blPreview = null;
function showBlocked(t) {
  if (view !== 'swipe' || !cur || !t || (cur.key !== t.key && !(cur.vars || []).some(v => v.key === t.key))) return;
  $('#bl-yt').href = 'https://www.youtube.com/watch?v=' + t.v + (t.s ? '&t=' + t.s : '');
  const b = $('#bl-pv'); b.disabled = true; b.textContent = 'Finding a preview…'; blPreview = null;
  $('#blocked').classList.remove('hide');
  jsonp('https://itunes.apple.com/search?country=us&entity=song&limit=10&term=' + encodeURIComponent(t.title + ' ' + t.game.replace(/\(.*?\)/g, ''))).then(d => {
    const k = songKey(t.title), r = (d.results || []).find(x => x.previewUrl && songKey(x.trackName).includes(k)) || null;
    if (r) { blPreview = r.previewUrl; b.disabled = false; b.textContent = '▶ Play 30-second preview' } else b.textContent = 'No preview found';
  }).catch(() => { b.textContent = 'No preview found' });
}
$('#bl-pv').onclick = () => { if (!blPreview) return; const a = $('#aud'); a.src = blPreview; a.play().catch(() => { }); $('#blocked').classList.add('hide') };
function markDead(t) {
  showBlocked(t); if (!t || dead.has(t.key)) return; dead.add(t.key); save('tp-dead', [...dead]); status('YouTube blocks this upload from playing here. Swipe on — it won’t show up again.') }
let LISTS = {};
function applyLists(txt) {
  let gid = null;
  for (const line of (txt || '').split('\n')) {
    if (line[0] === '#') { const [id, , note] = line.slice(1).split('|'); gid = id; LISTS[id] = { lists: [], note: note || '' }; continue }
    if (line[0] === '%' && gid) LISTS[gid].lists.push(line.slice(1).split('|')[0].trim());
  }
  attachLists();
}
function attachLists() {
  for (const gm of games) { const L = LISTS[gm.id]; if (!L) continue; if (!gm.lists) { gm.lists = L.lists; gm.ytFirst = true; gm.label = 'YouTube'; if (L.note) gm.note = L.note } fillFromLists(gm) }
}
const byIdRaw = id => games.find(x => x.id === id);
function fillFromLists(gm) {
  if (!gm.baseEmb) gm.baseEmb = gm.emb;
  const seen = new Set(), add = [];
  for (const pl of gm.lists) { const c = plCache[pl]; if (!c) continue; const ts = cleanTitles(c.items, gameKey(gm.name)); c.items.forEach(([v], i) => { if (!seen.has(v)) { seen.add(v); add.push({ v, title: english(ts[i]) }) } }) }
  if (!add.length) { gm.emb = gm.baseEmb; return }
  // The playlist replaces older single uploads of the same song; ratings move over to the playlist's copy.
  const byKey = new Map(add.map(t => [songKey(t.title), t]));
  const fuzzy = title => {
    const ks = [songKey(title), ...title.split(/\s+[-–—~:]\s+/).map(songKey)].filter(k => k.length > 4);
    let best = null, bd = 1e9;
    for (const [nk, t] of byKey) for (const k of ks) if (nk.length > 4 && (nk.includes(k) || k.includes(nk))) { const d = Math.abs(nk.length - k.length); if (d < bd) { bd = d; best = t } }
    return best;
  };
  const keep = [];
  for (const t of gm.baseEmb) {
    const ok1 = t.b ? 'b:' + t.b : 'y:' + t.v + ':' + (t.s || 0);
    const m = !t.b && (byKey.get(songKey(t.title)) || (votes[ok1] ? fuzzy(t.title) : null));
    const ok0 = t.b ? 'b:' + t.b : 'y:' + t.v + ':' + (t.s || 0);
    // Older uploads the playlist doesn't match are dropped, unless you already rated them.
    if (!m) { if (votes[ok0]) keep.push(t); continue }
    const ok = 'y:' + t.v + ':' + (t.s || 0), nk = 'y:' + m.v + ':0';
    if (votes[ok] && !votes[nk]) { votes[nk] = { ...votes[ok], v: m.v, s: undefined, e: undefined, t: m.title }; delete votes[ok]; votesDirty = true }
  }
  gm.emb = [...keep, ...add];
}
const gameKey = name => norm(name.replace(/\(.*?\)/g, '').replace(/^the legend of zelda:\s*/i, ''));
// Split an upload's title into parts and drop the parts that name the game, the uploader, track numbers or "OST".
function titleParts(t, author, key) {
  t = t.replace(/\s*[\(\[][^\)\]]*(soundtrack|\bost\b|original game|music|track\s*\d|switch|\bhq\b|\bhd\b)[^\)\]]*[\)\]]/ig, '');
  if (key) t = t.replace(/\s*[\(\[]([^\)\]]*)[\)\]]/g, (m, x) => { const n = norm(x); return n.includes(key) || (n.length > 5 && key.includes(n)) ? '' : m });
  t = t.replace(/^.*?\b(ost|soundtrack)\b\s*:\s*/i, '').replace(/\s-(\d{1,3})\s+-\s/g, ' - $1 - ');
  const parts = t.split(/\s+\|\s+|\s+[-–—]\s+/).map(x => x.trim()).filter(Boolean);
  if (parts.length < 2) return parts;
  const kept = parts.filter(x => {
    const n = norm(x);
    if (!n || /^(track|no)?\d{1,3}$/.test(n)) return false;
    if (key && n.includes(key)) return false;
    if (author && n === norm(author)) return false;
    if (/\b(soundtrack|ost)\b/i.test(x)) return false;
    return true;
  });
  // "Outer Wilds OST #02 - Outer Wilds": every part names the game, so the last part is the song.
  return kept.length ? kept : [parts.find(x => !/\b(soundtrack|ost)\b|#\d/i.test(x)) || parts[parts.length - 1]];
}
function cleanTitles(items, key) {
  const ps = items.map(([, t, au]) => { const p = titleParts(t, au, key); return p.length ? p : [t] });
  // A part that most titles share (an album name, say) is not the song's name.
  const cnt = {}; for (const p of ps) for (const x of new Set(p.map(norm))) cnt[x] = (cnt[x] || 0) + 1;
  const lim = Math.max(3, ps.length * .4);
  return ps.map((p, i) => { const k = p.filter(x => cnt[norm(x)] < lim || p.length === 1); return (k.length ? k : p).join(' - ').replace(/^\s*(#|T|No\.?\s*)?\d{1,3}\s*[.\-–:)]\s*/i, '').replace(/^\s*(#\d{1,3}|0\d{1,2}|\d{3})\s+/, '').trim() || items[i][1] });
}
async function ytTitle(v, key) {
  const u = encodeURIComponent('https://www.youtube.com/watch?v=' + v);
  for (const src of ['https://www.youtube.com/oembed?format=json&url=' + u, 'https://noembed.com/embed?url=' + u]) {
    try { const r = await fetch(src); if (!r.ok) continue; const d = await r.json(); if (d.title) return [d.title, d.author_name || ''] } catch { }
  }
  return null;
}
function playlistIds(pl) {
  return new Promise(res => {
    const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;height:200px';
    const el = document.createElement('div'); box.appendChild(el); document.body.appendChild(box);
    let done = false; const end = ids => { if (done) return; done = true; try { p.destroy() } catch { } box.remove(); res(ids) };
    let tried = false;
    const p = new YT.Player(el, { width: 200, height: 200, playerVars: { listType: 'playlist', list: pl }, events: { onError: () => { if (!tried) { tried = true; try { p.cuePlaylist({ list: pl, listType: 'playlist', index: 1 }) } catch { } } }, onReady: () => {
      let n = 0; const tick = () => { let ids = null; try { ids = p.getPlaylist() } catch { } if (ids && ids.length) return end(ids); if (++n > 40) return end([]); setTimeout(tick, 300) }; tick();
    } } });
    setTimeout(() => end([]), 20000);
  });
}
let listsBusy = false;
async function resolveLists() {
  if (listsBusy || !navigator.onLine) return;
  const todo = [...new Set(games.filter(x => x.lists).flatMap(x => x.lists))].filter(pl => !plCache[pl] || Date.now() - plCache[pl].at > (plCache[pl].fail ? 864e5 : 7 * 864e5));
  if (!todo.length) return;
  listsBusy = true; ensureYT();
  for (let i = 0; i < 100 && !(window.YT && YT.Player); i++) await new Promise(r => setTimeout(r, 200));
  if (!(window.YT && YT.Player)) { listsBusy = false; return }
  for (const [pi, pl] of todo.entries()) {
    status(`Loading full soundtracks from YouTube… ${pi + 1} of ${todo.length}`);
    const ids = await playlistIds(pl);
    if (!ids.length) { if (!plCache[pl] || !plCache[pl].items.length) { plCache[pl] = { at: Date.now(), items: [], fail: true }; save('tp-pl-v1', plCache) } continue }
    const old = new Map((plCache[pl] ? plCache[pl].items : []).map(x => [x[0], x.slice(1)]));
    const items = []; let k = 0;
    await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { while (k < ids.length) { const i = k++, v = ids[i]; const t = old.get(v) || await ytTitle(v); if (t) items[i] = [v, ...t] } }));
    plCache[pl] = { at: Date.now(), items: items.filter(Boolean) }; save('tp-pl-v1', plCache);
    buildDerived(); computeLooked();
    if (view === 'games') renderList(); if (view === 'game') renderGame();
  }
  status(''); listsBusy = false;
}
window.addEventListener('online', () => setTimeout(resolveLists, 1000));
window.onYouTubeIframeAPIReady = () => {
  yt = new YT.Player('yt', { width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, modestbranding: 1 }, events: { onReady: () => { ytReady = true; try { yt.unMute(); yt.setVolume(100) } catch { } if (ytWant) ytGo(ytWant.t, ytWant.g) }, onStateChange: e => { if (e.data === 1) { try { if (yt.isMuted()) yt.unMute() } catch { } unlocked = true; $('#tapplay').classList.add('hide') } }, onError: e => { if ([100, 101, 150].includes(e.data)) markDead(ytCur) } } });
  makeMini();
};
// The game page keeps its own player ready, so tapping ▶ can start sound right away on iPhone.
let ytm = null, ytmReady = false, ytmWant = null;
function makeMini() {
  if (ytm || !window.YT || !YT.Player) return;
  ytm = new YT.Player('mini-yt', { width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, modestbranding: 1 }, events: { onStateChange: e => { if (e.data === 1) try { if (ytm.isMuted()) ytm.unMute() } catch { } if (e.data === 0) qNext() }, onReady: () => { ytmReady = true; try { ytm.unMute(); ytm.setVolume(100) } catch { } if (ytmWant) { const w = ytmWant; ytmWant = null; ytm.loadVideoById(w) } }, onError: e => { if ([100, 101, 150].includes(e.data)) { markDead(ytmCur); $('#mini-t').textContent = 'Blocked by YouTube outside its site'; if (mq.length) setTimeout(qNext, 1500) } } } });
}
function ensureYT() { if (window.YT || document.getElementById('yt-api')) return; const s = document.createElement('script'); s.id = 'yt-api'; s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s) }
function ytGo(t, gesture) {
  ytCur = t; try { yt.unMute() } catch { }
  if (!ytReady) { ytWant = { t, g: gesture }; return }
  const o = { videoId: t.v, startSeconds: t.s || 0 }; if (t.e) o.endSeconds = t.e;
  if (gesture || unlocked) yt.loadVideoById(o); else yt.cueVideoById(o);
}
function stopAll() {
  try { yt && ytReady && yt.pauseVideo() } catch { }
  const a = $('#aud'); a.pause();
  $('#bcbox').innerHTML = '';
}
function play(t, gesture) {
  const a = $('#aud');
  $('#tapplay').classList.add('hide');
  $('#art').src = navigator.onLine ? art(t) : thumb(t.game);
  if (!navigator.onLine) {
    stopAll(); $('#ytbox').classList.add('hide'); $('#bcbox').classList.add('hide');
    $('#c-tags').innerHTML += '<span class="tag" style="color:var(--gold)">Offline · rate from memory</span>';
    return;
  }
  $('#ytbox').classList.toggle('hide', t.src !== 'yt'); $('#bcbox').classList.toggle('hide', t.src !== 'bc'); $('#zone').classList.toggle('hide', t.src === 'bc');
  if (t.src !== 'yt') { try { yt && ytReady && yt.pauseVideo() } catch { } }
  if (t.src !== 'am') a.pause();
  if (t.src !== 'bc') $('#bcbox').innerHTML = '';
  if (t.src === 'yt') { ensureYT(); ytGo(t, gesture) }
  if (t.src === 'bc') $('#bcbox').innerHTML = `<iframe title="Bandcamp player" src="https://bandcamp.com/EmbeddedPlayer/track=${encodeURIComponent(t.b)}/size=large/bgcol=1a1c26/linkcol=5fe0b0/tracklist=false/artwork=small/transparent=true/" allow="autoplay"></iframe>`;
  if (t.src === 'am') {
    if (!t.p) { a.removeAttribute('src'); return }
    a.src = t.p; a.loop = false;
    if (gesture || unlocked) a.play().then(() => unlocked = true).catch(() => $('#tapplay').classList.remove('hide'));
    else $('#tapplay').classList.remove('hide');
  }
}
$('#art').addEventListener('error', () => { const fb = cur && thumb(cur.game); if (fb && $('#art').getAttribute('src') !== fb) $('#art').src = fb });
addEventListener('online', () => { if (view === 'swipe' && cur) play(act(), false) });
addEventListener('offline', () => { if (view === 'swipe' && cur) show(false) });
// Tapping the picture or video plays or pauses, so the whole card can be swiped.
function togglePlay() {
  const a = act(); if (!a) return; let playing = false;
  try {
    if (a.src === 'yt' && yt && ytReady) { if (yt.getPlayerState() === 1) yt.pauseVideo(); else { yt.playVideo(); playing = true } }
    else if (a.src === 'am') { const au = $('#aud'); if (au.paused) { au.play().catch(() => { }); playing = true } else au.pause() }
  } catch { }
  unlocked = true; $('#tapplay').classList.add('hide');
  const pp = $('#pp'); pp.textContent = playing ? '▶' : '❚❚'; pp.style.transition = 'none'; pp.style.opacity = 1;
  requestAnimationFrame(() => { pp.style.transition = 'opacity .6s'; pp.style.opacity = 0 });
}
$('#tapplay').onclick = () => { unlocked = true; $('#tapplay').classList.add('hide'); if (cur && cur.src === 'am') $('#aud').play().catch(() => { }) };

const voteFor = (t, r) => ({ r, t: t.title, a: t.artist || '', g: t.game, gid: t.gid, src: t.src, v: t.v, s: t.s, e: t.e, b: t.b, p: t.p, u: t.u, at: Date.now() });
function rate(r) {
  if (!cur) return;
  const t = act();
  if (scope === 'liked') {
    const before = { ...votes[t.key] };
    if (r === 'like') votes[t.key].rv = 1; else { votes[t.key].r = r; delete votes[t.key].rv }
    save('tp-votes', votes); history.push({ t, before });
    fly(r); queue.shift(); unlocked = true; show(true); renderCount(); return;
  }
  votes[t.key] = voteFor(t, r);
  save('tp-votes', votes); history.push({ item: cur, key: t.key });
  fly(r);
  queue.shift(); unlocked = true;
  // "For you" re-learns from your swipes every 10 cards.
  if (scope === 'foryou' && (++fySince >= 10 || queue.length < 20)) { fySince = 0; buildQueue() }
  else if (scope === 'all' && r === 'skip') shuffleWeighted();
  show(true); renderCount();
}
function fly(r) {
  const card = $('#card'), ghost = card.cloneNode(true);
  ghost.removeAttribute('id'); ghost.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
  ghost.querySelectorAll('#ytbox,#bcbox,iframe,.tapplay').forEach(el => el.remove());
  const m = ghost.querySelector('.media'); if (m && !m.querySelector('img').getAttribute('src')) m.style.background = '#0b0c11';
  ghost.style.transform = card.style.transform; ghost.querySelector('.stamp.' + r).style.opacity = 1;
  card.style.transform = ''; card.querySelectorAll('.stamp').forEach(s => s.style.opacity = 0);
  $('#deck').appendChild(ghost);
  const to = r === 'like' ? 'translate(140%,20px) rotate(18deg)' : r === 'skip' ? 'translate(-140%,20px) rotate(-18deg)' : 'translate(0,-130%)';
  requestAnimationFrame(() => { ghost.style.transition = 'transform .32s ease-in, opacity .32s'; ghost.style.transform = to; ghost.style.opacity = 0 });
  setTimeout(() => ghost.remove(), 360);
}
function undo() {
  const h = history.pop(); if (!h) return;
  if (h.before) votes[h.t.key] = h.before; else delete votes[h.key];
  save('tp-votes', votes);
  queue.unshift(h.before ? h.t : h.item); show(true); renderCount();
}
// Hide the current game without leaving the swipe screen.
let lastHidden = null;
$('#c-hide').onclick = () => {
  if (!cur || scope === 'liked') return;
  const g = byId[cur.gid]; if (!g) return;
  hidden.add(g.id); save('tp-hidden', [...hidden]); lastHidden = g;
  if (scope === g.id) { scope = 'all'; save('tp-scope', scope) }
  renderScope(); buildQueue(); show(true);
  $('#hid-note').innerHTML = `Hid ${esc(g.name)}. <button class="link" id="unhide-one">Undo</button>`; $('#hid-note').classList.remove('hide');
  $('#unhide-one').onclick = () => { hidden.delete(lastHidden.id); save('tp-hidden', [...hidden]); $('#hid-note').classList.add('hide'); renderScope(); buildQueue(); show(true) };
};
// ---------- About this song ----------
function gameApple(g) { const ids = [...g.amIds]; for (const a of gameAlbums(g)) if (albCache[a]) ids.push(...albCache[a]); for (const id of ids) if (amCache[id]) return amCache[id]; return null }
function aboutSong() {
  if (!cur) return;
  const t = act(), g = byId[t.gid] || { name: t.game, amIds: [], albums: [] };
  const c = t.src === 'am' ? amCache[t.id] : null, ga = c || gameApple(g);
  const who = t.artist || (ga && ga[1]) || '', album = (ga && ga[7]) || '', year = (ga && ga[8]) || '';
  const v = votes[t.key], rating = v ? { like: '♥ Liked', love: '★ Loved', skip: '✕ Skipped' }[v.r] : 'Not rated yet';
  const q = encodeURIComponent, gq = g.name.replace(/\(.*?\)/g, '').trim();
  const rows = [['Game', g.name], cur.vars ? ['Version', t.vname] : null, who ? [t.src === 'am' ? 'Artist' : 'Composer', who + (t.src === 'am' ? '' : ' (from the Apple Music album)')] : null, album ? ['Album', album + (year ? ' · ' + year : '')] : null, t.dur ? ['Length', fmt(t.dur)] : null, ['Playing from', srcName(t)], ['Your rating', rating]].filter(Boolean);
  openDlg(`<h3>${esc(t.title)}</h3>
   <table style="width:100%;border-collapse:collapse;font-size:15px">${rows.map(([k, val]) => `<tr><td class="muted" style="padding:4px 12px 4px 0;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:4px 0">${esc(val)}</td></tr>`).join('')}<tr id="yt-up" class="hide"><td class="muted" style="padding:4px 12px 4px 0">Uploaded by</td><td></td></tr></table>
   <label>Learn more</label>
   <div class="row" style="justify-content:flex-start;margin-top:4px">
    <a class="btn sm" style="text-decoration:none;display:inline-flex;align-items:center" target="_blank" rel="noopener" href="https://www.google.com/search?q=${q('"' + t.title + '" ' + gq + ' soundtrack')}">Search the web</a>
    <a class="btn sm" style="text-decoration:none;display:inline-flex;align-items:center" target="_blank" rel="noopener" href="https://vgmdb.net/search?q=${q(gq)}">VGMdb</a>
    <a class="btn sm" style="text-decoration:none;display:inline-flex;align-items:center" target="_blank" rel="noopener" href="https://www.google.com/search?q=${q(gq + ' wiki ' + t.title)}">Game wiki</a>
    <a class="btn sm" style="text-decoration:none;display:inline-flex;align-items:center" target="_blank" rel="noopener" href="${esc(link(t))}">Open ${t.src === 'yt' ? 'on YouTube' : t.src === 'am' ? 'in Apple Music' : 'on Bandcamp'}</a>
   </div>
   <div class="row"><button class="btn" value="cancel">Close</button></div>`, () => { });
  if (t.src === 'yt') fetch('https://www.youtube.com/oembed?format=json&url=' + q('https://www.youtube.com/watch?v=' + t.v)).then(r => r.json()).then(d => { const r = $('#yt-up'); if (r && d.author_name) { r.lastElementChild.textContent = d.author_name + ' · “' + d.title + '”'; r.classList.remove('hide') } }).catch(() => { });
}
$('#c-info').onclick = aboutSong;
$('#b-like').onclick = () => rate('like'); $('#b-skip').onclick = () => rate('skip'); $('#b-love').onclick = () => rate('love'); $('#undo').onclick = undo;
$('#b-open').onclick = () => { if (cur) window.open(link(act()), '_blank', 'noopener') };
addEventListener('keydown', e => {
  if (view !== 'swipe' || e.target.closest('input,select,textarea') || dlg.open) return;
  if (e.key === 'ArrowRight') rate('like'); else if (e.key === 'ArrowLeft') rate('skip'); else if (e.key === 'ArrowUp') { e.preventDefault(); rate('love') } else if (e.key === 'z' || e.key === 'Z') undo();
});
// drag gestures (on the text area, so the players stay tappable)
{
  const card = $('#card'); let sx = 0, sy = 0, dx = 0, dy = 0, drag = false;
  let onZone = false;
  card.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; onZone = !!e.target.closest('#zone'); drag = true; sx = e.clientX; sy = e.clientY; dx = dy = 0; card.setPointerCapture(e.pointerId); card.style.transition = 'none' });
  card.addEventListener('pointermove', e => {
    if (!drag) return; dx = e.clientX - sx; dy = e.clientY - sy;
    card.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 18}deg)`;
    card.querySelector('.stamp.like').style.opacity = Math.max(0, Math.min(1, dx / 100));
    card.querySelector('.stamp.skip').style.opacity = Math.max(0, Math.min(1, -dx / 100));
    card.querySelector('.stamp.love').style.opacity = Math.abs(dx) < 60 ? Math.max(0, Math.min(1, -dy / 100)) : 0;
  });
  const end = () => {
    if (!drag) return; drag = false; card.style.transition = 'transform .2s';
    if (dx > 100) rate('like'); else if (dx < -100) rate('skip'); else if (dy < -100 && Math.abs(dx) < 60) rate('love');
    else { card.style.transform = ''; card.querySelectorAll('.stamp').forEach(s => s.style.opacity = 0); if (onZone && Math.hypot(dx, dy) < 10) togglePlay() }
  };
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
}

// ---------- playlist ----------
let plFilter = 'all';
$('#pl-tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; plFilter = b.dataset.f; [...$('#pl-tabs').children].forEach(x => x.classList.toggle('on', x === b)); renderPlaylist() };
function picks() { return Object.entries(votes).filter(([, v]) => v.r !== 'skip' && (plFilter === 'all' || v.r === plFilter)) }
function vlink(v) { return v.src === 'yt' ? `https://www.youtube.com/watch?v=${v.v}${v.s ? '&t=' + v.s + 's' : ''}` : v.src === 'am' ? v.u : `https://bandcamp.com/EmbeddedPlayer/track=${v.b}/size=large/tracklist=false/` }
function renderPlaylist() {
  const all = Object.values(votes).filter(v => v.r !== 'skip');
  const loved = all.filter(v => v.r === 'love').length;
  $('#pl-review').disabled = !(all.length - loved);
  $('#pl-sum').textContent = all.length ? `${all.length} tracks · ${loved} loved · ${all.length - loved} liked` : 'Nothing here yet. Swipe right or up on tracks you like.';
  const T = moodTaste();
  $('#pl-taste').classList.toggle('hide', T.n < 3);
  if (T.n >= 3) $('#pl-taste-b').innerHTML = '<p class="muted" style="font-size:13px;margin:6px 0">Guessed from song titles and each game’s style, and used by ✨ For you, which also slips in moods you haven’t tried.</p>' + MOODS.map(([, label], i) => [label, i, T.raw[i]]).sort((a, b) => b[2] - a[2]).filter(x => x[2] >= .03 && T.ex[x[1]].length).map((x, _, arr) => [x[0], x[1], x[2] / arr.reduce((a, y) => a + y[2], 0)]).map(([label, i, sh]) => `<div style="margin:8px 0"><div><b>${Math.round(sh * 100)}%</b> · ${esc(label)}</div><div class="muted" style="font-size:13px">${T.ex[i].slice(0, 4).map(esc).join(', ') || '—'}</div></div>`).join('');
  plOrder = [];
  const groups = {};
  for (const [k, v] of picks()) (groups[v.g] = groups[v.g] || []).push([k, v]);
  $('#pl-list').innerHTML = Object.keys(groups).sort().map(g => `<div class="pgroup"><h3>${esc(g)}</h3>${groups[g].sort((a, b) => (b[1].r === 'love') - (a[1].r === 'love')).map(([k, v]) => `<div class="ptrack" data-now="${esc(nowId(v))}">${playable(v) ? `<button class="plp" data-pi="${plOrder.push(k) - 1}" aria-label="Play ${esc(v.t)}">▶</button>` : ''}<span class="${v.r === 'love' ? 'star' : 'muted'}">${v.r === 'love' ? '★' : '♥'}</span><span class="t">${esc(v.t)}${v.a ? ' <span class="muted">· ' + esc(v.a) + '</span>' : ''}</span>${vlink(v) ? `<a href="${esc(vlink(v))}" target="_blank" rel="noopener">Open</a>` : ''}<button class="x" data-k="${esc(k)}" aria-label="Remove ${esc(v.t)}">×</button></div>`).join('')}</div>`).join('');
  markNow();
  // Songs cut from a longer video (start/end times) would play the whole video on YouTube, so they stay in-app only.
  // Which liked songs can go into a YouTube playlist, and why the rest can't.
  const plAll = plOrder.map(k => votes[k]), seenV = new Set(), ids = [], miss = [];
  for (const v of plAll) {
    if (v.src !== 'yt') miss.push([v, v.src === 'am' ? 'Apple Music only' : v.src === 'bc' ? 'Bandcamp only' : 'not on YouTube']);
    else if (v.s || v.e) miss.push([v, 'part of a longer video']);
    else if (seenV.has(v.v)) miss.push([v, 'same video as another song']);
    else { seenV.add(v.v); ids.push(v.v) }
  }
  const parts = [];
  for (let i = 0; i < ids.length; i += 50) parts.push(ids.slice(i, i + 50));
  $('#pl-yt').innerHTML = parts.map((p, i) => `<a class="btn sm" target="_blank" rel="noopener" href="https://www.youtube.com/watch_videos?video_ids=${p.join(',')}">Open on YouTube${parts.length > 1 ? ` (${i * 50 + 1}–${i * 50 + p.length})` : ''}</a>`).join('') + (miss.length ? `<details style="flex-basis:100%;font-size:13px"><summary class="muted">${ids.length} of ${plAll.length} songs go to YouTube · ${miss.length} can’t</summary>${miss.map(([v, why]) => `<div style="margin:4px 0">${esc(v.t)} <span class="muted">· ${esc(v.g || '')} · ${why}</span></div>`).join('')}<p class="muted">These still play here with ▶. YouTube also leaves out any video that has been deleted or made private.</p></details>` : '');
  $('#pl-play').disabled = $('#pl-shuf').disabled = !plOrder.length;
}
let plOrder = [];
const playable = v => v.src === 'yt' || v.src === 'bc' || (v.src === 'am' && v.p);
const voteTrack = k => { const v = votes[k]; return { key: k, src: v.src, v: v.v, s: v.s, e: v.e, b: v.b, p: v.p, title: v.t, game: v.g } };
function plStart(keys, i = 0) { mq = keys.map(voteTrack); qPlay(i) }
$('#pl-play').onclick = () => plStart(plOrder);
$('#pl-shuf').onclick = () => { const a = [...plOrder]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } plStart(a) };
$('#pl-list').onclick = e => { const pb = e.target.closest('[data-pi]'); if (pb) { plStart(plOrder, +pb.dataset.pi); return } const b = e.target.closest('[data-k]'); if (!b) return; delete votes[b.dataset.k]; save('tp-votes', votes); renderPlaylist(); renderCount() };
$('#pl-review').onclick = () => {
  for (const v of Object.values(votes)) delete v.rv;
  save('tp-votes', votes); scope = 'liked'; save('tp-scope', scope); location.hash = 'swipe';
};
$('#pl-copy').onclick = async () => {
  const txt = picks().map(([, v]) => `${v.r === 'love' ? '★' : '♥'} ${v.g} — ${v.t}${vlink(v) ? ' (' + vlink(v) + ')' : ''}`).sort().join('\n');
  try { await navigator.clipboard.writeText(txt); $('#pl-copy').textContent = 'Copied' } catch { $('#pl-copy').textContent = 'Copy failed' }
  setTimeout(() => $('#pl-copy').textContent = 'Copy as text', 1500);
};

// ---------- one game's song list ----------
let gameId = load('tp-gameview', null), gTracks = [], miniAud = new Audio();
function openGame(id) { gameId = id; save('tp-gameview', id); location.hash = 'game' }
function renderGame() {
  const g = byId[gameId]; if (!g) { location.hash = 'games'; return }
  ensureYT(); makeMini();
  if (needsLoad(g)) loadGame(g, true).then(() => view === 'game' && renderGame());
  gTracks = rawTracks(g, true);
  const q = $('#gq').value.trim().toLowerCase(), f = $('#gf').value;
  const n = { like: 0, love: 0, skip: 0 }; for (const t of gTracks) if (votes[t.key]) n[votes[t.key].r]++;
  $('#g-title').textContent = g.name;
  $('#g-sum').textContent = `${gTracks.length} songs · ${n.love} loved · ${n.like} liked · ${n.skip} skipped · ${gTracks.length - n.love - n.like - n.skip} unrated`;
  $('#g-list').innerHTML = gTracks.map((t, i) => {
    const r = votes[t.key] && votes[t.key].r;
    if (q && !t.title.toLowerCase().includes(q)) return '';
    if (f === 'unrated' && r) return ''; if (f === 'picked' && !(r === 'like' || r === 'love')) return ''; if (f === 'looked' && !lookedKeys.has(t.key)) return '';
    const short = t.dur != null && t.dur < minLen;
    return `<div class="song${r === 'skip' ? ' sk' : ''}" data-now="${esc(nowId(t))}"><button class="play" data-play="${i}" aria-label="Play ${esc(t.title)}">▶</button><div class="st" data-play="${i}"><div>${esc(t.title)}</div><div class="muted" style="font-size:13px">${t.dur != null ? fmt(t.dur) : ''}${short ? ' · short' : ''}${t.src === 'am' ? ' · Apple preview' : t.src === 'bc' ? ' · Bandcamp' : ''}${lookedKeys.has(t.key) ? ' · <span style="color:var(--mint)">👀 looked up</span>' : ''}</div></div>
      <div class="rb"><button data-r="love" data-i="${i}" class="${r === 'love' ? 'on love' : ''}" aria-label="Love">★</button><button data-r="like" data-i="${i}" class="${r === 'like' ? 'on like' : ''}" aria-label="Like">♥</button><button data-r="skip" data-i="${i}" class="${r === 'skip' ? 'on skip' : ''}" aria-label="Skip">✕</button></div></div>`;
  }).join('') || '<p class="muted">No songs match.</p>';
  markNow();
}
$('#gq').oninput = renderGame; $('#gf').onchange = renderGame;
$('#g-list').onclick = e => {
  const rb = e.target.closest('[data-r]');
  if (rb) {
    const t = gTracks[+rb.dataset.i], r = rb.dataset.r;
    if (votes[t.key] && votes[t.key].r === r) delete votes[t.key]; else votes[t.key] = voteFor(t, r);
    save('tp-votes', votes); renderCount(); renderGame(); return;
  }
  const p = e.target.closest('[data-play]'); if (p) miniPlay(gTracks[+p.dataset.play]);
};
let mq = [], mi = -1;
// Highlight the row of whatever is playing in the mini player.
const nowId = x => [x.src, x.v || x.b || x.p || '', x.s || 0].join('|');
function markNow() { const id = miniCur && !$('#mini').classList.contains('hide') ? nowId(miniCur) : null; document.querySelectorAll('[data-now]').forEach(el => el.classList.toggle('now', el.dataset.now === id)) }
function miniPlay(t, fromQ) {
  if (!fromQ) { mq = []; mi = -1 }
  $('#mini-nx').classList.toggle('hide', !mq.length);
  miniCur = t; ytmCur = t; $('#mini-pp').textContent = '❚❚'; $('#mini-pp').classList.toggle('hide', t.src === 'bc');
  miniAud.pause(); $('#mini').classList.remove('hide');
  $('#mini-t').innerHTML = esc(t.title) + (mq.length ? `<small>${esc(t.game || '')} · ${mi + 1} of ${mq.length}</small>` : '');
  $('#mini-ytwrap').classList.toggle('hide', t.src !== 'yt'); $('#mini-bc').innerHTML = '';
  $('#mini-media').classList.toggle('hide', t.src === 'am');
  if (t.src !== 'yt') { try { ytm && ytmReady && ytm.pauseVideo() } catch { } }
  if (t.src === 'yt') { const o = { videoId: t.v, startSeconds: t.s || 0 }; if (t.e) o.endSeconds = t.e; if (ytmReady) { try { ytm.unMute() } catch { } ytm.loadVideoById(o) } else { ytmWant = o; ensureYT(); makeMini() } }
  else if (t.src === 'bc') $('#mini-bc').innerHTML = `<iframe title="Bandcamp player" src="https://bandcamp.com/EmbeddedPlayer/track=${encodeURIComponent(t.b)}/size=small/bgcol=1a1c26/linkcol=5fe0b0/transparent=true/"></iframe>`;
  else if (t.p) { miniAud.src = t.p; miniAud.play().catch(() => { }) }
  markNow();
}
function qPlay(i) { if (i < 0 || i >= mq.length) return; mi = i; miniPlay(mq[i], true) }
function qNext() { if (mq.length && mi < mq.length - 1) qPlay(mi + 1) }
miniAud.addEventListener('ended', qNext);
$('#mini-nx').onclick = qNext;
function miniStop() { mq = []; mi = -1; miniAud.pause(); try { ytm && ytmReady && ytm.pauseVideo() } catch { } $('#mini-bc').innerHTML = ''; $('#mini').classList.add('hide'); markNow() }
$('#mini-x').onclick = miniStop;
let miniCur = null;
$('#mini-pp').onclick = () => {
  if (!miniCur) return;
  try {
    if (miniCur.src === 'yt' && ytmReady) { if (ytm.getPlayerState() === 1) { ytm.pauseVideo(); $('#mini-pp').textContent = '▶' } else { ytm.playVideo(); $('#mini-pp').textContent = '❚❚' } }
    else if (miniCur.src === 'am') { if (miniAud.paused) { miniAud.play().catch(() => { }); $('#mini-pp').textContent = '❚❚' } else { miniAud.pause(); $('#mini-pp').textContent = '▶' } }
  } catch { }
};

// ---------- routing ----------
let view = 'games';
function route() {
  const h = location.hash.slice(1), was = view; view = ['swipe', 'playlist', 'series', 'game'].includes(h) ? h : 'games';
  if (view !== was || !['game', 'playlist'].includes(view)) miniStop();
  for (const v of ['games', 'swipe', 'playlist', 'series', 'game']) $('#v-' + v).classList.toggle('hide', v !== view);
  for (const v of ['games', 'swipe', 'playlist']) $('#nav-' + v).classList.toggle('on', v === view);
  if (view !== 'swipe') stopAll();
  if (view === 'swipe') { renderScope(); buildQueue(); show(false) }
  if (view === 'playlist') renderPlaylist();
  if (view === 'series') renderSeries();
  if (view === 'game') { $('#gq').value = ''; renderGame() }
  if (view === 'games') renderList();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
drawSky();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
boot().catch(() => status('Couldn’t load the library files. Refresh to try again.'));
}
