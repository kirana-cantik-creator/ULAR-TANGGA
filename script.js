(function () {
'use strict';
/* ===== KIRANA MAIN ULAR TANGGA - dibuat oleh KIRANA CANTIK ===== */
/* ---------- util ---------- */
const VERSION = '1.4.0';
const GAME_URL = 'https://kirana-cantik-creator.github.io/ULAR-TANGGA/';
const SHARE_TEXT = '🎲🐍 Ayo main KIRANA MAIN ULAR TANGGA! Ular tangga seru sambil belajar matematika, gratis dan bisa dimainkan offline.\n👉 ' + GAME_URL + '\nDibuat oleh KIRANA CANTIK';
const waLink = t => 'https://wa.me/?text=' + encodeURIComponent(t || SHARE_TEXT);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rndInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

/* ---------- penyimpanan lokal (localStorage, aman bila diblokir) ---------- */
const mem = {};
const store = {
  get(k, def) {
    try { const v = localStorage.getItem('kut.' + k); return v == null ? (k in mem ? mem[k] : def) : JSON.parse(v); }
    catch (e) { return k in mem ? mem[k] : def; }
  },
  set(k, v) { mem[k] = v; try { localStorage.setItem('kut.' + k, JSON.stringify(v)); } catch (e) { /* penyimpanan penuh/diblokir */ } },
  del(k) { delete mem[k]; try { localStorage.removeItem('kut.' + k); } catch (e) { } }
};

const AVATARS = ['🧕', '👧', '👦', '🧒', '👩', '👨', '🐱', '🐶', '🐰', '🦊', '🐼', '🦁', '🐯', '🐸', '🦄', '🤖', '🐵', '🐧'];
const COLORS = ['#e8264f', '#2f7df6', '#1fb04b', '#f5b400', '#8f45e8', '#ff7a1a', '#00b8c4', '#ff4fa3'];

const DEFAULT_SETTINGS = {
  questions: 'wajib',      // wajib | opsional | mati
  music: true, sound: true,
  theme: 'pelangi',
  speed: 'normal',         // lambat | normal | cepat
  difficulty: 'campuran',  // 1..4 | campuran
  time: 0,                 // detik, 0 = tanpa batas
  mode: 'klasik',
  board: 'klasik',         // model papan, lihat BOARDS
  size: 100,               // panjang papan: 100 | 200 | 300 | 500 | 1000
  pairing: 0,              // susunan tim (mode Duel Tim): 0 | 1 | 2
  count: 'cpu',            // cpu | 2 | 3 | 4
  rules: { six: true, exact: true, stay: true, snakeSave: false, ladderFail: false },
  players: [
    { name: 'Kirana', avatar: '🧕', color: COLORS[0] },
    { name: 'Rafi', avatar: '👦', color: COLORS[1] },
    { name: 'Siti', avatar: '👧', color: COLORS[2] },
    { name: 'Dika', avatar: '🧒', color: COLORS[3] }
  ]
};
function loadSettings() {
  const s = store.get('settings', null) || {};
  const d = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  const out = Object.assign(d, s);
  out.rules = Object.assign({}, DEFAULT_SETTINGS.rules, s.rules || {});
  out.players = DEFAULT_SETTINGS.players.map((p, i) => Object.assign({}, p, (s.players && s.players[i]) || {}));
  return out;
}
let S = loadSettings();
const saveSettings = () => store.set('settings', S);

const FAMILY = [
  { name: 'KIRANA', avatar: '🧕', color: COLORS[0] },
  { name: 'AYAH DENI', avatar: '👨', color: COLORS[1] },
  { name: 'IBU RURIN', avatar: '👩', color: COLORS[2] },
  { name: 'KEVIN', avatar: '👦', color: COLORS[3] }
];
const DEFAULT_FAVS = FAMILY.map(p => p.name);
function getFavs() { let f = store.get('favnames', null); if (!Array.isArray(f) || !f.length) f = DEFAULT_FAVS.slice(); return f.filter(x => typeof x === 'string' && x.trim()).slice(0, 14); }
function rememberNames(names) {
  const f = getFavs();
  names.forEach(n => { n = String(n || '').trim().slice(0, 16); if (!n || /^Pemain \d$/.test(n) || n === 'Komputer') return; if (!f.some(x => x.toLowerCase() === n.toLowerCase())) f.push(n); });
  while (f.length > 14) { const i = f.findIndex(x => !DEFAULT_FAVS.includes(x)); f.splice(i < 0 ? 0 : i, 1); }
  store.set('favnames', f);
}

const DEFAULT_STATS = () => ({ games: 0, wins: 0, correct: 0, wrong: 0, ladders: 0, snakes: 0, finishes: 0, perfect: 0, totalScore: 0, bestStreak: 0, gifts: 0, teamWins: 0, maxSize: 0, players: {}, ach: {} });
let ST = Object.assign(DEFAULT_STATS(), store.get('stats', {}));
let HIST = store.get('history', []);
const saveStats = () => store.set('stats', ST);
const saveHist = () => store.set('history', HIST);

/* ---------- tema ---------- */
const THEMES = [
  { id: 'pelangi', name: 'Pelangi', icon: '🌈', bg: 'linear-gradient(160deg,#ffd6ec,#fff3b0 35%,#c9f5c0 65%,#bfe3ff)', ink: '#3b1a5a', panel: '#ffffffee', pink: '#3b1a5a', a1: '#ff6fb5', a2: '#d6338c', board: '#ffffff', cells: ['#ffd1e8', '#fff3a8', '#bfe9ff', '#c9f5c0', '#ffd9a8', '#e0ccff'], cellInk: '#2b2140', deco: ['🌈', '⭐', '☁️', '🎲', '🌟'] },
  { id: 'pinkcute', name: 'Pink Cute', icon: '🎀', bg: 'linear-gradient(160deg,#ffe3f1,#ffc1e0 60%,#ffd9ec)', ink: '#7a1b55', panel: '#fff5faee', pink: '#7a1b55', a1: '#ff8ac6', a2: '#e23a96', board: '#fff5fa', cells: ['#ffd6ea', '#fff0f8', '#ffc2de', '#ffe4f1', '#ffb3d6', '#ffeaf5'], cellInk: '#6a1448', deco: ['🎀', '💖', '🌸', '🍓', '✨'] },
  { id: 'galaxy', name: 'Galaxy', icon: '🪐', bg: 'linear-gradient(160deg,#120a3a,#2a1370 50%,#4a1b8a)', ink: '#f1e9ff', panel: '#1e0f50f2', pink: '#f1e9ff', a1: '#9b6bff', a2: '#5a2bd6', board: '#1a0f4a', cells: ['#3b2a8a', '#2f3fa8', '#5a2a9a', '#27508f', '#43307f', '#6a3aa8'], cellInk: '#ffffff', deco: ['🪐', '⭐', '🌙', '🚀', '✨'] },
  { id: 'hutan', name: 'Hutan', icon: '🌳', bg: 'linear-gradient(160deg,#d6f7b8,#9fdc86 55%,#6bbf6a)', ink: '#17421f', panel: '#f6fff0ee', pink: '#17421f', a1: '#4fc45a', a2: '#1f8a3a', board: '#f0ffe6', cells: ['#c8f0a8', '#e9f7b0', '#a8e0a0', '#f2e3b0', '#b9e8c0', '#d9f0a0'], cellInk: '#17421f', deco: ['🌳', '🍃', '🦋', '🍄', '🐞'] },
  { id: 'laut', name: 'Laut', icon: '🌊', bg: 'linear-gradient(160deg,#c9f4ff,#7cc8f5 55%,#3a9be8)', ink: '#0b3a63', panel: '#f2fbffee', pink: '#0b3a63', a1: '#3cc0ff', a2: '#1a74d6', board: '#eafaff', cells: ['#bfeeff', '#d6f6ff', '#9fdcf6', '#c8f3e6', '#aad4ff', '#e2f9ff'], cellInk: '#0b3a63', deco: ['🐠', '🐙', '🐚', '🌊', '🐳'] },
  { id: 'kartun', name: 'Kartun', icon: '🎨', bg: 'linear-gradient(160deg,#fff3a0,#ffb86b 50%,#ff8aa8)', ink: '#4a2200', panel: '#fffbe8ee', pink: '#4a2200', a1: '#ffa63a', a2: '#e8590c', board: '#fffbe8', cells: ['#ff9aa8', '#ffe066', '#74c0fc', '#8ce99a', '#ffc078', '#da77f2'], cellInk: '#3a1a00', deco: ['🎈', '🎪', '🍭', '🦄', '⭐'] },
  { id: 'candy', name: 'Candy', icon: '🍭', bg: 'linear-gradient(160deg,#ffd6f5,#d6f0ff 50%,#fff0c8)', ink: '#7a1b6e', panel: '#fff7fdee', pink: '#7a1b6e', a1: '#ff7ad9', a2: '#b53de0', board: '#fff7fd', cells: ['#ffc2f0', '#c2f0ff', '#fff2b8', '#d7c2ff', '#c2ffd8', '#ffd0c2'], cellInk: '#5a1450', deco: ['🍭', '🍬', '🧁', '🍩', '🍦'] },
  { id: 'dark', name: 'Dark Gaming', icon: '🎮', bg: 'linear-gradient(160deg,#0c0e13,#171b25 60%,#1d2230)', ink: '#e8ecf4', panel: '#1c202cf5', pink: '#e8ecf4', a1: '#3ddc97', a2: '#148a5c', board: '#14171e', cells: ['#2a3040', '#343c50', '#262b38', '#3a4460', '#2d3446', '#3f4a66'], cellInk: '#e8ecf4', deco: ['🎮', '👾', '🕹️', '⚡', '💎'] },
  { id: 'klasik', name: 'Klasik', icon: '🏛️', bg: 'linear-gradient(160deg,#f6ecd6,#e6d3a8 60%,#d9c08c)', ink: '#3a2a12', panel: '#fffaf0f2', pink: '#3a2a12', a1: '#c9953f', a2: '#7a5518', board: '#fff8e6', cells: ['#f4e3c1', '#fff4d6', '#e9d3a8', '#fbebc8', '#ecd9b0', '#f7e8c8'], cellInk: '#3a2a12', deco: ['🎲', '♟️', '👑', '📜', '🪙'] },
  { id: 'neon', name: 'Neon', icon: '💡', bg: 'linear-gradient(160deg,#05000f,#12002e 60%,#1d0046)', ink: '#e6fff9', panel: '#0a001ef5', pink: '#e6fff9', a1: '#ff2bd6', a2: '#7a00ff', board: '#050012', cells: ['#0b1d3a', '#2a0a3a', '#06323a', '#3a0a2a', '#1a1040', '#0a3a22'], cellInk: '#7dffef', deco: ['💡', '⚡', '🔮', '✨', '💜'] }
];
const themeById = id => THEMES.find(t => t.id === id) || THEMES[0];
function applyTheme(id) {
  const t = themeById(id);
  const r = document.documentElement.style;
  r.setProperty('--bg', t.bg); r.setProperty('--ink', t.ink); r.setProperty('--panel', t.panel); r.setProperty('--panelInk', t.pink);
  r.setProperty('--a1', t.a1); r.setProperty('--a2', t.a2); r.setProperty('--boardBg', t.board); r.setProperty('--cellInk', t.cellInk); r.setProperty('--cellGlow', ['galaxy', 'dark', 'neon'].includes(t.id) ? 'rgba(0,0,0,.85)' : 'rgba(255,255,255,.9)');
  t.cells.forEach((c, i) => r.setProperty('--c' + (i + 1), c));
  document.body.dataset.theme = t.id;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', t.a2);
  // hiasan latar (ringan: 9 elemen saja)
  const bg = $('#bgdeco'); bg.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const s = document.createElement('span');
    s.textContent = t.deco[i % t.deco.length];
    s.style.left = (6 + (i * 11) % 90) + '%'; s.style.top = (5 + (i * 23) % 88) + '%';
    s.style.fontSize = (26 + (i % 4) * 10) + 'px'; s.style.animationDuration = (5 + (i % 5)) + 's'; s.style.animationDelay = (-i) + 's';
    bg.appendChild(s);
  }
}

/* ---------- kecepatan animasi ---------- */
const SPEEDS = { lambat: { step: 420, dice: 1300, pause: 700 }, normal: { step: 260, dice: 900, pause: 450 }, cepat: { step: 130, dice: 520, pause: 220 } };
const spd = () => SPEEDS[S.speed] || SPEEDS.normal;

/* ---------- audio (WebAudio, tanpa file) ---------- */
const A = { ctx: null, sfx: null, mus: null, timer: null, n: 0 };
function ac() {
  try {
    if (!A.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      A.ctx = new C();
      A.sfx = A.ctx.createGain(); A.sfx.gain.value = .55; A.sfx.connect(A.ctx.destination);
      A.mus = A.ctx.createGain(); A.mus.gain.value = .11; A.mus.connect(A.ctx.destination);
    }
    if (A.ctx.state === 'suspended') A.ctx.resume();
    return A.ctx;
  } catch (e) { return null; }
}
function tone(f, dur, type = 'sine', vol = .4, delay = 0, slideTo = null, dest = null) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || A.sfx); o.start(t); o.stop(t + dur + .05);
}
function noise(dur, vol, delay = 0) {
  const c = ac(); if (!c) return;
  const n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1800; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(A.sfx); s.start(c.currentTime + delay);
}
const SFX = {
  click: () => tone(660, .06, 'square', .12),
  dice: () => { for (let i = 0; i < 9; i++) { noise(.05, .5, i * .07); tone(300 + Math.random() * 400, .05, 'square', .12, i * .07); } },
  step: () => tone(500 + Math.random() * 90, .08, 'square', .16),
  ladder: () => [523, 659, 784, 988, 1175, 1568].forEach((f, i) => tone(f, .2, 'triangle', .35, i * .09)),
  snake: () => { tone(760, .8, 'sawtooth', .28, 0, 120); tone(380, .8, 'square', .12, .05, 70); },
  right: () => [784, 988, 1319].forEach((f, i) => tone(f, .22, 'sine', .42, i * .1)),
  wrong: () => { tone(220, .35, 'sawtooth', .3); tone(150, .45, 'sawtooth', .3, .16); },
  turn: () => { tone(660, .09, 'triangle', .25); tone(880, .12, 'triangle', .25, .09); },
  win: () => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .26, 'triangle', .4, i * .14)); tone(1568, .8, 'sine', .35, 1); }
};
const sfx = n => { if (!S.sound) return; try { SFX[n] && SFX[n](); } catch (e) { } };
const MEL = [523, 587, 659, 784, 659, 587, 523, 392, 440, 523, 587, 659, 587, 523, 440, 392, 523, 659, 784, 1047, 784, 659, 587, 523, 440, 494, 523, 587, 523, 494, 440, 392];
function startMusic() {
  if (!S.music || A.timer) return;
  if (!ac()) return;
  A.timer = setInterval(() => {
    if (!A.ctx || document.hidden) return;
    const i = A.n++ % MEL.length;
    tone(MEL[i], .26, 'triangle', .9, 0, null, A.mus);
    if (i % 4 === 0) tone(MEL[i] / 4, .5, 'sine', 1, 0, null, A.mus);
  }, 290);
}
function stopMusic() { clearInterval(A.timer); A.timer = null; }
function syncAudioButtons() {
  const gs = $('#gSound'), gm = $('#gMusic');
  if (gs) { gs.classList.toggle('off', !S.sound); gs.firstChild.textContent = S.sound ? '🔊' : '🔇'; }
  if (gm) gm.classList.toggle('off', !S.music);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopMusic(); else if (S.music && A.ctx) startMusic(); });
// browser baru mewajibkan sentuhan pertama sebelum audio boleh berbunyi
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, function first() { if (S.music) startMusic(); else ac(); }, { once: true, passive: true }));

/* ---------- BANK SOAL ---------- */
const CATS = { tambah: 'Penjumlahan', kurang: 'Pengurangan', kali: 'Perkalian', bagi: 'Pembagian', pecahan: 'Pecahan', persen: 'Persentase', cerita: 'Soal Cerita', dasar: 'Matematika Dasar', lanjut: 'Matematika Lanjutan', uang: 'Uang', waktu: 'Waktu', bangun: 'Bangun Datar', satuan: 'Satuan', logika: 'Logika', umum: 'Pengetahuan Umum' };
const CAT_KEYS = Object.keys(CATS);
const DIFFS = { 1: 'Sangat Mudah', 2: 'Mudah', 3: 'Sedang', 4: 'Sulit' };
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const lcm = (a, b) => a / gcd(a, b) * b;

function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function buildDefaultBank() { return buildBank(true); }
function buildBank(withExtra) {
  const rnd = mulberry(20260101);
  const ri = (a, b) => Math.floor(rnd() * (b - a + 1)) + a;
  const rp = arr => arr[Math.floor(rnd() * arr.length)];
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NAMES = ['Kirana', 'Rafi', 'Siti', 'Dika', 'Nadia', 'Budi', 'Ayu', 'Rendi'];
  const ITEMS = ['apel', 'permen', 'buku', 'kelereng', 'stiker', 'kue', 'balon', 'pensil'];
  const fmtRp = n => 'Rp ' + n;

  // 4 pilihan unik: 1 benar + 3 pengecoh dekat
  function numOpts(ans, fmt = String, allowNeg = false) {
    const cand = [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + 5, ans - 5, ans * 2, ans + 3, ans - 3, ans + 4, ans + 20, ans - 20, ans + 100, ans + 6, ans + 7];
    const uniq = [...new Set(cand.filter(v => v !== ans && (allowNeg || v >= 0)))];
    const wr = shuffle(uniq).slice(0, 3);
    let k = 11; while (wr.length < 3) { if (!wr.includes(ans + k) && ans + k !== ans) wr.push(ans + k); k++; }
    return { all: shuffle([ans, ...wr]).map(fmt), ans: fmt(ans) };
  }
  function frac(n, d) { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : n + '/' + d; }
  function fracOpts(n, d, wrongs) {
    const ans = frac(n, d);
    const w = [...new Set(wrongs.filter(x => x !== ans))];
    let k = 1; while (w.length < 3) { const x = frac(n + k, d + (k % 2)); if (x !== ans && !w.includes(x)) w.push(x); k++; }
    return { all: shuffle([ans, ...w.slice(0, 3)]), ans };
  }

  const G = {
    tambah(L) {
      const [a, b] = [[ri(1, 9), ri(1, 9)], [ri(10, 60), ri(10, 39)], [ri(120, 899), ri(100, 599)], [ri(1200, 8999), ri(1000, 5999)]][L - 1];
      const r = a + b; return { text: `${a} + ${b} = ?`, ...numOpts(r), exp: `${a} + ${b} = ${r}.` };
    },
    kurang(L) {
      let a, b;
      if (L === 1) { a = ri(4, 12); b = ri(1, a - 1); } else if (L === 2) { a = ri(30, 99); b = ri(10, a - 5); } else if (L === 3) { a = ri(400, 999); b = ri(100, a - 50); } else { a = ri(4000, 9999); b = ri(1000, a - 500); }
      const r = a - b; return { text: `${a} − ${b} = ?`, ...numOpts(r), exp: `${a} − ${b} = ${r}.` };
    },
    kali(L) {
      const [a, b] = [[ri(1, 5), ri(1, 5)], [ri(2, 10), ri(2, 10)], [ri(11, 25), ri(3, 9)], [ri(12, 45), ri(11, 19)]][L - 1];
      const r = a * b; return { text: `${a} × ${b} = ?`, ...numOpts(r), exp: `${a} × ${b} = ${r}.` };
    },
    bagi(L) {
      const [b, q] = [[ri(2, 5), ri(1, 5)], [ri(2, 9), ri(2, 10)], [ri(3, 12), ri(10, 30)], [ri(11, 25), ri(12, 40)]][L - 1];
      const a = b * q; return { text: `${a} ÷ ${b} = ?`, ...numOpts(q), exp: `${a} ÷ ${b} = ${q}, karena ${b} × ${q} = ${a}.` };
    },
    pecahan(L) {
      if (L === 1) {
        const k = ri(0, 1), nm = k ? 'Seperempat' : 'Setengah', d = k ? 4 : 2, N = d * ri(2, 9);
        return { text: `${nm} dari ${N} = ?`, ...numOpts(N / d), exp: `${nm} berarti dibagi ${d}: ${N} ÷ ${d} = ${N / d}.` };
      }
      if (L === 2) {
        const c = ri(4, 10), a = ri(1, c - 2), b = ri(1, c - a - 1 || 1), s = a + b;
        const o = fracOpts(s, c, [`${s}/${2 * c}`, `${s + 1}/${c}`, `${Math.max(1, s - 1)}/${c}`, `${s}/${c + 1}`].map(x => { const [n, d] = x.split('/').map(Number); return frac(n, d); }));
        return { text: `${a}/${c} + ${b}/${c} = ? (bentuk paling sederhana)`, ...o, exp: `Penyebut sama, jadi pembilang dijumlah: ${a}/${c} + ${b}/${c} = ${s}/${c} = ${frac(s, c)}.` };
      }
      if (L === 3) {
        const d = rp([2, 3, 4, 5, 6, 8, 10]), n = ri(1, d - 1), M = d * ri(2, 9), r = n * M / d;
        return { text: `${n}/${d} dari ${M} = ?`, ...numOpts(r), exp: `${M} ÷ ${d} = ${M / d}, lalu × ${n} = ${r}.` };
      }
      let b = rp([2, 3, 4, 5, 6]), d = rp([2, 3, 4, 5, 6]); while (d === b) d = rp([2, 3, 4, 5, 6]);
      const a = ri(1, b - 1), c = ri(1, d - 1), L2 = lcm(b, d), num = a * (L2 / b) + c * (L2 / d);
      const o = fracOpts(num, L2, [frac(a + c, b + d), frac(a + c, b * d), frac(num + 1, L2), frac(Math.max(1, num - 1), L2)]);
      return { text: `${a}/${b} + ${c}/${d} = ? (bentuk paling sederhana)`, ...o, exp: `Samakan penyebut menjadi ${L2}: ${a * (L2 / b)}/${L2} + ${c * (L2 / d)}/${L2} = ${num}/${L2} = ${frac(num, L2)}.` };
    },
    persen(L) {
      let p, N;
      if (L === 1) { p = rp([10, 50]); N = p === 50 ? 2 * ri(2, 25) : 10 * ri(1, 10); }
      else if (L === 2) { p = rp([10, 25, 50]); N = 20 * ri(1, 10); }
      else if (L === 3) { p = rp([15, 20, 30, 75]); N = 20 * ri(2, 15); }
      else { p = rp([35, 45, 65, 85, 90]); N = 20 * ri(5, 40); }
      const r = N * p / 100; return { text: `${p}% dari ${N} = ?`, ...numOpts(r), exp: `${p}% = ${p}/100. ${N} × ${p} ÷ 100 = ${r}.` };
    },
    cerita(L) {
      const n = rp(NAMES), it = rp(ITEMS);
      if (L === 1) { const a = ri(2, 9), b = ri(1, 9); return { text: `${n} punya ${a} ${it}. Lalu diberi ${b} lagi. Berapa ${it} ${n} sekarang?`, ...numOpts(a + b), exp: `${a} + ${b} = ${a + b} ${it}.` }; }
      if (L === 2) { const a = ri(3, 9), b = ri(3, 9); return { text: `Ada ${a} kotak. Tiap kotak berisi ${b} ${it}. Berapa jumlah ${it} semuanya?`, ...numOpts(a * b), exp: `${a} × ${b} = ${a * b} ${it}.` }; }
      if (L === 3) { const a = ri(3, 9), p = ri(2, 9) * 500; return { text: `${n} membeli ${a} ${it}, harga satuan Rp ${p}. Berapa total yang harus dibayar?`, ...numOpts(a * p, fmtRp), exp: `${a} × ${p} = ${a * p}, jadi totalnya Rp ${a * p}.` }; }
      const a = ri(2, 5), p = ri(2, 6) * 1000, m = p * a + ri(1, 10) * 1000;
      return { text: `${n} punya uang Rp ${m}. Ia membeli ${a} buku @Rp ${p}. Berapa sisa uangnya?`, ...numOpts(m - p * a, fmtRp), exp: `Belanja: ${a} × ${p} = ${p * a}. Sisa: ${m} − ${p * a} = ${m - p * a}.` };
    },
    dasar(L) {
      if (L === 1) { const s = ri(1, 10), d = ri(2, 5), seq = [0, 1, 2, 3].map(i => s + i * d); const r = s + 4 * d; return { text: `Lanjutkan pola: ${seq.join(', ')}, ... ?`, ...numOpts(r), exp: `Pola bertambah ${d} setiap kali, jadi ${seq[3]} + ${d} = ${r}.` }; }
      if (L === 2) { const set = new Set(); while (set.size < 4) set.add(ri(10, 99)); const arr = [...set], mx = Math.max(...arr); return { text: `Bilangan manakah yang paling besar?`, all: shuffle(arr.map(String)), ans: String(mx), exp: `Yang terbesar dari ${arr.join(', ')} adalah ${mx}.` }; }
      if (L === 3) { const [a, b] = rp([[2, 3], [4, 6], [3, 5], [6, 8], [4, 10], [5, 6], [8, 12], [9, 6]]); const r = lcm(a, b); return { text: `KPK dari ${a} dan ${b} = ?`, ...numOpts(r), exp: `KPK adalah kelipatan persekutuan terkecil. Kelipatan terkecil yang sama dari ${a} dan ${b} adalah ${r}.` }; }
      const [a, b] = rp([[24, 36], [48, 60], [18, 45], [56, 84], [72, 96], [45, 75]]); const r = gcd(a, b);
      return { text: `FPB dari ${a} dan ${b} = ?`, ...numOpts(r), exp: `FPB adalah faktor persekutuan terbesar. Bilangan terbesar yang membagi ${a} dan ${b} adalah ${r}.` };
    },
    lanjut(L) {
      if (L === 1) { const a = ri(2, 12); return { text: `${a}² = ?`, ...numOpts(a * a), exp: `${a}² = ${a} × ${a} = ${a * a}.` }; }
      if (L === 2) { const a = ri(3, 15); return { text: `√${a * a} = ?`, ...numOpts(a), exp: `Akar kuadrat ${a * a} adalah ${a}, karena ${a} × ${a} = ${a * a}.` }; }
      if (L === 3) { const x = ri(2, 15), m = ri(2, 6), b = ri(1, 20), c = m * x + b; return { text: `${m}x + ${b} = ${c}. Berapa nilai x?`, ...numOpts(x), exp: `${m}x = ${c} − ${b} = ${c - b}, maka x = ${c - b} ÷ ${m} = ${x}.` }; }
      const x = ri(2, 12), m = ri(4, 9), n = ri(1, m - 2), b = ri(1, (m - n) * x - 1), c = (m - n) * x - b;
      return { text: `${m}x − ${b} = ${n}x + ${c}. Berapa nilai x?`, ...numOpts(x), exp: `Pindahkan: ${m}x − ${n}x = ${c} + ${b}, maka ${m - n}x = ${c + b}, jadi x = ${x}.` };
    }
  };

  const FIXED = { 1: ['tambah', '5 + 5 = ?', 10, '5 + 5 = 10.'], 2: ['kurang', '10 − 3 = ?', 7, '10 − 3 = 7.'], 3: ['kali', '4 × 5 = ?', 20, '4 × 5 = 20 (4 dikali 5).'], 4: ['bagi', '40 ÷ 5 = ?', 8, '40 ÷ 5 = 8, karena 5 × 8 = 40.'] };
  const FACTS = [
    ['Berapa jumlah hari dalam seminggu?', '7 hari', ['5 hari', '6 hari', '8 hari'], 1],
    ['Campuran warna merah dan putih menghasilkan warna...', 'Merah muda', ['Hijau', 'Ungu', 'Cokelat'], 1],
    ['Planet tempat kita tinggal bernama...', 'Bumi', ['Mars', 'Venus', 'Jupiter'], 1],
    ['Hewan manakah yang menyusui anaknya?', 'Sapi', ['Ayam', 'Ikan', 'Katak'], 1],
    ['Alat untuk melihat waktu adalah...', 'Jam', ['Sendok', 'Sisir', 'Payung'], 1],
    ['Berapa jumlah huruf dalam abjad?', '26', ['24', '28', '30'], 1],
    ['Buah berwarna kuning dan melengkung adalah...', 'Pisang', ['Apel', 'Anggur', 'Semangka'], 1],
    ['Lambang negara Indonesia adalah...', 'Garuda Pancasila', ['Harimau', 'Singa', 'Naga'], 1],
    ['Bendera Indonesia berwarna...', 'Merah dan putih', ['Biru dan putih', 'Merah dan kuning', 'Hijau dan putih'], 1],
    ['Hewan manakah yang berkaki empat?', 'Kucing', ['Ular', 'Burung', 'Ikan'], 1],
    ['Matahari terbit dari arah...', 'Timur', ['Barat', 'Utara', 'Selatan'], 1],
    ['Anggota tubuh untuk mendengar adalah...', 'Telinga', ['Mata', 'Hidung', 'Tangan'], 1],
    ['Air yang membeku akan berubah menjadi...', 'Es', ['Uap', 'Asap', 'Embun'], 1],
    ['Berapa jumlah jari kedua tangan manusia?', '10', ['8', '12', '5'], 1],
    ['Sila pertama Pancasila berbunyi...', 'Ketuhanan Yang Maha Esa', ['Persatuan Indonesia', 'Kemanusiaan yang adil dan beradab', 'Keadilan sosial bagi seluruh rakyat Indonesia'], 1],
    ['Berapa jumlah bulan dalam setahun?', '12 bulan', ['10 bulan', '11 bulan', '13 bulan'], 1],
    ['Hari setelah hari Senin adalah...', 'Selasa', ['Rabu', 'Kamis', 'Minggu'], 1],
    ['Serangga penghasil madu adalah...', 'Lebah', ['Semut', 'Kupu-kupu', 'Nyamuk'], 1],
    ['Lawan kata dari "tinggi" adalah...', 'Rendah', ['Besar', 'Panjang', 'Jauh'], 1],
    ['Berapa rakaat salat Subuh?', '2 rakaat', ['3 rakaat', '4 rakaat', '1 rakaat'], 2],
    ['Berapa rakaat salat Magrib?', '3 rakaat', ['2 rakaat', '4 rakaat', '5 rakaat'], 2],
    ['Ibu kota provinsi Jawa Timur adalah...', 'Surabaya', ['Semarang', 'Bandung', 'Yogyakarta'], 2],
    ['Ibu kota provinsi Jawa Barat adalah...', 'Bandung', ['Surabaya', 'Semarang', 'Serang'], 2],
    ['Ibu kota provinsi Jawa Tengah adalah...', 'Semarang', ['Bandung', 'Surabaya', 'Yogyakarta'], 2],
    ['Jakarta terletak di pulau...', 'Jawa', ['Sumatra', 'Bali', 'Sulawesi'], 2],
    ['Gunung berapi aktif yang terkenal di dekat Yogyakarta adalah...', 'Merapi', ['Rinjani', 'Kerinci', 'Semeru'], 2],
    ['Proklamasi kemerdekaan Indonesia dibacakan pada...', '17 Agustus 1945', ['17 Agustus 1944', '1 Juni 1945', '28 Oktober 1928'], 2],
    ['Presiden pertama Republik Indonesia adalah...', 'Ir. Soekarno', ['Soeharto', 'B.J. Habibie', 'Abdurrahman Wahid'], 2],
    ['Pencipta lagu Indonesia Raya adalah...', 'W.R. Supratman', ['Ismail Marzuki', 'C. Simanjuntak', 'H. Mutahar'], 2],
    ['Planet yang paling dekat dengan Matahari adalah...', 'Merkurius', ['Venus', 'Bumi', 'Mars'], 2],
    ['Gas yang kita hirup untuk bernapas adalah...', 'Oksigen', ['Karbon dioksida', 'Hidrogen', 'Helium'], 2],
    ['Hewan pemakan tumbuhan disebut...', 'Herbivora', ['Karnivora', 'Omnivora', 'Insektivora'], 2],
    ['Proses tumbuhan membuat makanan dengan bantuan cahaya matahari disebut...', 'Fotosintesis', ['Respirasi', 'Evaporasi', 'Kondensasi'], 2],
    ['Rukun Islam ada berapa?', '5', ['4', '6', '7'], 2],
    ['Rukun Iman ada berapa?', '6', ['5', '7', '4'], 2],
    ['Berapa kali salat fardu dalam sehari semalam?', '5 kali', ['3 kali', '4 kali', '6 kali'], 2],
    ['Bulan puasa bagi umat Islam adalah bulan...', 'Ramadan', ['Syawal', 'Muharram', 'Rajab'], 2],
    ['Kitab suci terakhir yang diturunkan kepada Nabi Muhammad SAW adalah...', "Al-Qur'an", ['Zabur', 'Taurat', 'Injil'], 2],
    ["Surat pertama dalam Al-Qur'an adalah...", 'Al-Fatihah', ['Al-Baqarah', 'Al-Ikhlas', 'An-Nas'], 2],
    ['Nabi terakhir dalam agama Islam adalah...', 'Nabi Muhammad SAW', ['Nabi Isa AS', 'Nabi Musa AS', 'Nabi Ibrahim AS'], 2],
    ['Hewan dengan leher paling panjang adalah...', 'Jerapah', ['Gajah', 'Kuda nil', 'Unta'], 2],
    ['Alat musik tradisional dari bambu asal Jawa Barat adalah...', 'Angklung', ['Sasando', 'Tifa', 'Kolintang'], 2],
    ['Tari Pendet berasal dari daerah...', 'Bali', ['Aceh', 'Jawa Barat', 'Sumatra Utara'], 2],
    ['Rumah adat Sumatra Barat disebut...', 'Rumah Gadang', ['Joglo', 'Honai', 'Tongkonan'], 2],
    ['Mata uang negara Indonesia adalah...', 'Rupiah', ['Ringgit', 'Baht', 'Peso'], 2],
    ['Hewan khas Pulau Komodo adalah...', 'Komodo', ['Orangutan', 'Cenderawasih', 'Anoa'], 2],
    ['Ibu kota Prancis adalah...', 'Paris', ['London', 'Roma', 'Berlin'], 2],
    ['Ibu kota Jepang adalah...', 'Tokyo', ['Seoul', 'Beijing', 'Bangkok'], 2],
    ['Ibu kota provinsi Sumatra Utara adalah...', 'Medan', ['Padang', 'Palembang', 'Pekanbaru'], 3],
    ['Ibu kota provinsi Sulawesi Selatan adalah...', 'Makassar', ['Manado', 'Palu', 'Kendari'], 3],
    ['Benua terluas di dunia adalah...', 'Asia', ['Afrika', 'Eropa', 'Amerika Utara'], 3],
    ['Samudra terluas di dunia adalah...', 'Samudra Pasifik', ['Samudra Atlantik', 'Samudra Hindia', 'Samudra Arktik'], 3],
    ['Zat hijau daun disebut...', 'Klorofil', ['Hemoglobin', 'Melanin', 'Keratin'], 3],
    ['Organ tubuh yang memompa darah adalah...', 'Jantung', ['Paru-paru', 'Hati', 'Ginjal'], 3],
    ['Gas yang dihasilkan tumbuhan saat fotosintesis adalah...', 'Oksigen', ['Karbon dioksida', 'Nitrogen', 'Hidrogen'], 3],
    ['Perubahan wujud zat cair menjadi gas disebut...', 'Menguap', ['Membeku', 'Mencair', 'Mengembun'], 3],
    ['Sumpah Pemuda diikrarkan pada...', '28 Oktober 1928', ['17 Agustus 1945', '20 Mei 1908', '10 November 1945'], 3],
    ['Hari Pahlawan diperingati setiap tanggal...', '10 November', ['17 Agustus', '2 Mei', '28 Oktober'], 3],
    ['Hari Kartini diperingati setiap tanggal...', '21 April', ['2 Mei', '22 Desember', '20 Mei'], 3],
    ['Hari Pendidikan Nasional diperingati setiap tanggal...', '2 Mei', ['21 April', '20 Mei', '1 Juni'], 3],
    ['Planet terbesar di tata surya adalah...', 'Jupiter', ['Saturnus', 'Neptunus', 'Bumi'], 3],
    ['Planet yang dijuluki planet merah adalah...', 'Mars', ['Venus', 'Merkurius', 'Jupiter'], 3],
    ['Satuan gaya dalam SI adalah...', 'Newton', ['Joule', 'Watt', 'Pascal'], 3],
    ['Jumlah tulang manusia dewasa adalah...', '206', ['106', '306', '256'], 3],
    ['Air mendidih pada suhu (di permukaan laut)...', '100 °C', ['90 °C', '120 °C', '80 °C'], 3],
    ['Lawan kata (antonim) "rajin" adalah...', 'Malas', ['Pintar', 'Giat', 'Tekun'], 3],
    ['Persamaan kata (sinonim) "cantik" adalah...', 'Elok', ['Buruk', 'Jelek', 'Kotor'], 3],
    ['Penulisan kata baku yang benar adalah...', 'Apotek', ['Apotik', 'Aptek', 'Apoteck'], 3],
    ['Penulisan kata baku yang benar adalah...', 'Analisis', ['Analisa', 'Anilisis', 'Analises'], 3],
    ['Penulisan kata baku yang benar adalah...', 'Praktik', ['Praktek', 'Praktick', 'Prakthik'], 3],
    ['Ibu kota Malaysia adalah...', 'Kuala Lumpur', ['Singapura', 'Bandar Seri Begawan', 'Manila'], 3],
    ['Ibu kota Arab Saudi adalah...', 'Riyadh', ['Mekah', 'Madinah', 'Jeddah'], 3],
    ['Kiblat umat Islam, yaitu Ka\'bah, berada di kota...', 'Mekah', ['Madinah', 'Yerusalem', 'Kairo'], 3],
    ['Ibadah haji dilaksanakan pada bulan...', 'Zulhijah', ['Ramadan', 'Syawal', 'Muharram'], 3],
    ['Hari raya yang jatuh setelah bulan Ramadan adalah...', 'Idulfitri', ['Iduladha', 'Maulid Nabi', 'Isra Mikraj'], 3],
    ['Malaikat penyampai wahyu kepada para nabi adalah...', 'Jibril', ['Mikail', 'Israfil', 'Izrail'], 3],
    ['Ibu kandung Nabi Muhammad SAW bernama...', 'Aminah', ['Khadijah', 'Aisyah', 'Fatimah'], 4],
    ['Khalifah pertama setelah Rasulullah wafat adalah...', 'Abu Bakar ash-Shiddiq', ['Umar bin Khattab', 'Utsman bin Affan', 'Ali bin Abi Thalib'], 4],
    ['Jumlah nabi dan rasul yang wajib diketahui adalah...', '25', ['24', '26', '30'], 4],
    ['Rumus kimia air adalah...', 'H2O', ['CO2', 'O2', 'NaCl'], 4],
    ['Lambang unsur kimia emas adalah...', 'Au', ['Ag', 'Fe', 'Cu'], 4],
    ['Lambang unsur kimia besi adalah...', 'Fe', ['Au', 'Pb', 'Zn'], 4],
    ['Kecepatan cahaya kira-kira...', '300.000 km/detik', ['30.000 km/detik', '3.000.000 km/detik', '150.000 km/detik'], 4],
    ['Candi Buddha terbesar di dunia yang ada di Indonesia adalah...', 'Borobudur', ['Prambanan', 'Mendut', 'Sewu'], 4],
    ['Selat yang memisahkan Pulau Jawa dan Sumatra adalah...', 'Selat Sunda', ['Selat Bali', 'Selat Malaka', 'Selat Makassar'], 4],
    ['Danau terbesar di Indonesia adalah...', 'Danau Toba', ['Danau Singkarak', 'Danau Maninjau', 'Danau Poso'], 4],
    ['Puncak tertinggi di Indonesia adalah...', 'Puncak Jaya', ['Semeru', 'Kerinci', 'Rinjani'], 4],
    ['Ibu kota Australia adalah...', 'Canberra', ['Sydney', 'Melbourne', 'Perth'], 4],
    ['Mata uang negara Jepang adalah...', 'Yen', ['Won', 'Yuan', 'Baht'], 4],
    ['Satuan hambatan listrik adalah...', 'Ohm', ['Volt', 'Ampere', 'Watt'], 4],
    ['Bagian sel yang mengatur seluruh aktivitas sel adalah...', 'Inti sel', ['Vakuola', 'Mitokondria', 'Ribosom'], 4],
    ['Gas yang paling banyak di atmosfer Bumi adalah...', 'Nitrogen', ['Oksigen', 'Karbon dioksida', 'Argon'], 4],
    ['Planet yang terkenal dengan cincinnya adalah...', 'Saturnus', ['Mars', 'Venus', 'Merkurius'], 4],
    ['Teks Proklamasi diketik oleh...', 'Sayuti Melik', ['Soekarno', 'Mohammad Hatta', 'Fatmawati'], 4],
    ['Bendera Pusaka Merah Putih dijahit oleh...', 'Fatmawati', ['R.A. Kartini', 'Cut Nyak Dien', 'Dewi Sartika'], 4],
    ['Pahlawan wanita asal Aceh adalah...', 'Cut Nyak Dien', ['R.A. Kartini', 'Dewi Sartika', 'Martha Christina Tiahahu'], 4]
  ];
  function stepOpts(ans, step, fmt = String) {
    const c = [1, -1, 2, -2, 3, -3, 4, 5, -4, 6].map(k => ans + k * step).filter(v => v > 0 && v !== ans);
    const wr = shuffle([...new Set(c)]).slice(0, 3);
    return { all: shuffle([ans, ...wr]).map(fmt), ans: fmt(ans) };
  }
  const fmtT = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };
  function timeOpts(ans) {
    const c = [5, -5, 10, -10, 15, -15, 30, -30, 60, -60, 20, -20].map(k => ((ans + k) % 1440 + 1440) % 1440).filter(v => v !== ans % 1440);
    const wr = shuffle([...new Set(c)]).slice(0, 3);
    return { all: shuffle([ans % 1440, ...wr]).map(fmtT), ans: fmtT(ans) };
  }
  const PRIMES = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
  const COMPS = [21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 75, 77, 81, 85, 87, 91, 93, 95, 99];
  const X = {
    uang(L) {
      const n = rp(NAMES);
      if (L === 1) { const a = rp([1000, 2000, 5000]), b = rp([500, 1000, 2000]); return { text: `Rp ${a} + Rp ${b} = ?`, ...stepOpts(a + b, 500, fmtRp), exp: `${a} + ${b} = ${a + b}.` }; }
      if (L === 2) { const p = ri(1, 9) * 1000 + rp([0, 500]), pay = 10000; return { text: `${n} membeli permen seharga Rp ${p} dan membayar dengan uang Rp ${pay}. Berapa kembaliannya?`, ...stepOpts(pay - p, 500, fmtRp), exp: `${pay} − ${p} = ${pay - p}.` }; }
      if (L === 3) { const d = ri(2, 9) * 1000, k = ri(3, 9); return { text: `${n} menabung Rp ${d} setiap hari selama ${k} hari. Berapa tabungannya?`, ...stepOpts(d * k, 1000, fmtRp), exp: `${d} × ${k} = ${d * k}.` }; }
      const P = ri(2, 12) * 10000, p = rp([10, 20, 25, 50]), disc = P * p / 100, pay = P - disc;
      const wr = [...new Set([disc, P + disc, pay + 2500, pay - 2500, pay + 5000].filter(v => v > 0 && v !== pay))].slice(0, 3);
      return { text: `Harga sepatu Rp ${P} didiskon ${p}%. Berapa yang harus dibayar?`, all: shuffle([pay, ...wr]).map(fmtRp), ans: fmtRp(pay), exp: `Diskon = ${p}% × ${P} = ${disc}. Bayar = ${P} − ${disc} = ${pay}.` };
    },
    waktu(L) {
      if (L === 1) { const h = ri(1, 4); return { text: `${h} jam = ... menit`, ...stepOpts(h * 60, 30), exp: `1 jam = 60 menit, jadi ${h} × 60 = ${h * 60}.` }; }
      if (L === 2) { const st = ri(5, 15) * 60 + rp([0, 15, 30, 45]), add = rp([15, 30, 45, 50]); return { text: `Pukul ${fmtT(st)} ditambah ${add} menit menjadi pukul...`, ...timeOpts(st + add), exp: `${fmtT(st)} + ${add} menit = ${fmtT(st + add)}.` }; }
      if (L === 3) { const st = ri(6, 10) * 60 + rp([0, 15, 30]), d = ri(40, 190); return { text: `Kegiatan dimulai pukul ${fmtT(st)} dan selesai pukul ${fmtT(st + d)}. Berapa menit lamanya?`, ...stepOpts(d, 10), exp: `Dari ${fmtT(st)} sampai ${fmtT(st + d)} = ${d} menit.` }; }
      const st = ri(6, 14) * 60 + rp([0, 15, 30, 45]), h = ri(1, 3), m = rp([20, 30, 40, 50]);
      return { text: `Kereta berangkat pukul ${fmtT(st)} dan perjalanan ${h} jam ${m} menit. Tiba pukul...`, ...timeOpts(st + h * 60 + m), exp: `${fmtT(st)} + ${h} jam ${m} menit = ${fmtT(st + h * 60 + m)}.` };
    },
    bangun(L) {
      if (L === 1) { const s = ri(2, 12); return { text: `Keliling persegi dengan sisi ${s} cm adalah ... cm`, ...numOpts(4 * s), exp: `Keliling = 4 × ${s} = ${4 * s}.` }; }
      if (L === 2) { const p = ri(3, 15), l = ri(2, p - 1); return { text: `Luas persegi panjang dengan panjang ${p} cm dan lebar ${l} cm adalah ... cm²`, ...numOpts(p * l), exp: `Luas = ${p} × ${l} = ${p * l}.` }; }
      if (L === 3) { const a = ri(2, 12) * 2, t = ri(3, 15); return { text: `Luas segitiga dengan alas ${a} cm dan tinggi ${t} cm adalah ... cm²`, ...numOpts(a * t / 2), exp: `Luas = ½ × ${a} × ${t} = ${a * t / 2}.` }; }
      const k = ri(1, 3), r = 7 * k;
      if (ri(0, 1)) return { text: `Luas lingkaran berjari-jari ${r} cm (π = 22/7) adalah ... cm²`, ...stepOpts(154 * k * k, 22), exp: `Luas = 22/7 × ${r} × ${r} = ${154 * k * k}.` };
      return { text: `Keliling lingkaran berjari-jari ${r} cm (π = 22/7) adalah ... cm`, ...stepOpts(44 * k, 22), exp: `Keliling = 2 × 22/7 × ${r} = ${44 * k}.` };
    },
    satuan(L) {
      if (L === 1) { const k = ri(2, 9); return { text: `${k} km = ... m`, ...stepOpts(k * 1000, 100), exp: `1 km = 1.000 m, jadi ${k} km = ${k * 1000} m.` }; }
      if (L === 2) { const k = ri(1, 6), g = rp([100, 200, 250, 500]); return { text: `${k} kg ${g} g = ... g`, ...stepOpts(k * 1000 + g, 50), exp: `${k} kg = ${k * 1000} g, ditambah ${g} g = ${k * 1000 + g} g.` }; }
      if (L === 3) { const a = ri(1, 4), b = ri(10, 50); return { text: `${a} jam ${b} menit = ... menit`, ...stepOpts(a * 60 + b, 10), exp: `${a} × 60 + ${b} = ${a * 60 + b} menit.` }; }
      const k = ri(1, 9) + .5; return { text: `${String(k).replace('.', ',')} km = ... m`, ...stepOpts(k * 1000, 500), exp: `${String(k).replace('.', ',')} × 1.000 = ${k * 1000} m.` };
    },
    logika(L) {
      if (L === 1) { const ev = ri(1, 49) * 2, od = shuffle([1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 43, 45, 47, 49, 51, 53, 55]).slice(0, 3); return { text: `Manakah bilangan genap?`, all: shuffle([ev, ...od].map(String)), ans: String(ev), exp: `Bilangan genap habis dibagi 2. ${ev} ÷ 2 = ${ev / 2}.` }; }
      if (L === 2) { const s = ri(1, 6), seq = [s, s * 2, s * 4, s * 8]; return { text: `Lanjutkan pola: ${seq.join(', ')}, ... ?`, ...numOpts(s * 16), exp: `Setiap suku dikali 2, jadi ${s * 8} × 2 = ${s * 16}.` }; }
      if (L === 3) { const p = rp(PRIMES), cs = shuffle(COMPS).slice(0, 3); return { text: `Manakah yang termasuk bilangan prima?`, all: shuffle([p, ...cs].map(String)), ans: String(p), exp: `${p} hanya habis dibagi 1 dan ${p}. Bilangan lainnya punya faktor lain.` }; }
      const a = ri(2, 9), d = ri(2, 7); return { text: `Barisan ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, ... Suku ke-10 adalah...`, ...numOpts(a + 9 * d), exp: `Suku ke-10 = ${a} + 9 × ${d} = ${a + 9 * d}.` };
    }
  };
  const bank = []; let id = 1;
  for (let n = 1; n <= 100; n++) {
    for (let L = 1; L <= 4; L++) {
      let cat = CAT_KEYS[(n + 2 * L) % 9], g;
      if (L === 2 && FIXED[n]) { const f = FIXED[n]; cat = f[0]; const o = numOpts(f[2]); g = { text: f[1], all: o.all, ans: o.ans, exp: f[3] }; }
      else g = G[cat](L);
      const opts = g.all.map(String); let ai = opts.indexOf(String(g.ans));
      if (ai < 0) { opts[0] = String(g.ans); ai = 0; }
      bank.push({ id: 'q' + (id++), cell: n, cat, diff: L, text: g.text, opts, ans: ai, exp: g.exp });
    }
  }
  if (withExtra) {
    const keyOf = g => g.text + '|' + g.all.slice().sort().join('|');
    const seen = new Set(bank.map(q => q.text + '|' + q.opts.slice().sort().join('|')));
    const facts = { 1: [], 2: [], 3: [], 4: [] };
    FACTS.forEach(f => facts[f[3]].push(f)); for (const k in facts) facts[k] = shuffle(facts[k]);
    let xid = 1;
    for (let n = 1; n <= 100; n++) {
      for (let L = 1; L <= 4; L++) {
        for (let v = 0; v < 5; v++) {
          let cat = CAT_KEYS[(n * 3 + L * 5 + v * 7 + v * v) % CAT_KEYS.length], g = null;
          for (let t = 0; t < 40 && !g; t++) {
            let c = cat;
            if (c === 'umum') {
              if (!facts[L].length) { c = CAT_KEYS[(n + t) % 14]; }
              else { const f = facts[L].pop(); g = { text: f[0], all: shuffle([f[1], ...f[2]]), ans: f[1], exp: 'Jawaban yang benar: ' + f[1] + '.' }; cat = 'umum'; break; }
            }
            const cand = (G[c] || X[c])(L);
            if (!seen.has(keyOf(cand))) { g = cand; cat = c; }
            else if (t > 20) cat = CAT_KEYS[(n + t) % 14];
          }
          if (!g) continue;
          seen.add(keyOf(g));
          const opts = g.all.map(String); let ai = opts.indexOf(String(g.ans));
          if (ai < 0) { opts[0] = String(g.ans); ai = 0; }
          bank.push({ id: 'x' + (xid++), cell: n, cat, diff: L, text: g.text, opts, ans: ai, exp: g.exp });
        }
      }
    }
  }
  return bank;
}

function cleanQuestion(q, forceNewId) {
  if (!q || typeof q !== 'object') return null;
  const text = String(q.text == null ? '' : q.text).trim();
  const opts = Array.isArray(q.opts) ? q.opts.map(o => String(o == null ? '' : o).trim()) : null;
  const ans = parseInt(q.ans, 10);
  if (!text || !opts || opts.length !== 4 || opts.some(o => !o) || new Set(opts).size !== 4 || !(ans >= 0 && ans <= 3)) return null;
  let cell = parseInt(q.cell, 10); if (!(cell >= 0 && cell <= 100)) cell = 0;
  let diff = parseInt(q.diff, 10); if (!(diff >= 1 && diff <= 4)) diff = 2;
  const cat = CATS[q.cat] ? q.cat : 'dasar';
  const id = (!forceNewId && q.id) ? String(q.id) : 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return { id, cell, cat, diff, text: text.slice(0, 300), opts: opts.map(o => o.slice(0, 80)), ans, exp: String(q.exp || '').trim().slice(0, 500) };
}

let Q = (function () {
  const saved = store.get('questions', null);
  if (Array.isArray(saved) && saved.length) {
    const ok = saved.map(q => cleanQuestion(q)).filter(Boolean);
    if (ok.length) {
      if ((store.get('qver', 1) || 1) < 2) { // v1.3: tambahkan soal baru ke bank lama
        const have = new Set(ok.map(q => q.id));
        buildBank(true).filter(q => q.id[0] === 'x' && !have.has(q.id)).forEach(q => ok.push(q));
        store.set('questions', ok); store.set('qver', 2);
      }
      return ok;
    }
  }
  const b = buildDefaultBank(); store.set('questions', b); store.set('qver', 2); return b;
})();
const saveQ = () => store.set('questions', Q);

let lastQid = null;
function pickQuestion(cell, forceLevels) {
  let levels = [1, 2, 3, 4];
  if (forceLevels) levels = forceLevels;
  else if (S.difficulty !== 'campuran') levels = [parseInt(S.difficulty, 10)];
  const byLevel = arr => { const f = arr.filter(q => levels.includes(q.diff)); return f.length ? f : null; };
  if (cell > 100) cell = ((cell - 1) % 100) + 1; // papan panjang memakai ulang soal kotak 1-100
  let pool = byLevel(Q.filter(q => q.cell === cell)) || byLevel(Q.filter(q => q.cell === 0)) || byLevel(Q) || Q.filter(q => q.cell === cell);
  if (!pool || !pool.length) pool = Q;
  if (!pool.length) return null;
  const cand = pool.length > 1 ? pool.filter(q => q.id !== lastQid) : pool;
  const q = pick(cand); lastQid = q.id; return q;
}

/* ---------- util tampilan: toast, modal, konfirmasi, confetti ---------- */
function toast(msg, ms) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), ms || 2200);
}
function openModal(inner) {
  const o = document.createElement('div'); o.className = 'overlay';
  o.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + inner + '</div>';
  $('#modal-root').appendChild(o); return o;
}
function closeModal(o) { if (o && o.parentNode) o.parentNode.removeChild(o); }
function closeAllModals() { $('#modal-root').innerHTML = ''; }
function confirmBox(msg, opt = {}) {
  return new Promise(res => {
    const o = openModal(`<h3>⚠️ Konfirmasi</h3><p style="line-height:1.5;margin:6px 0 12px">${esc(msg)}</p>
      <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-r="0">${esc(opt.no || 'Batal')}</button><button class="btn ${opt.danger ? 'red' : 'green'}" data-r="1">${esc(opt.yes || 'Ya')}</button></div>`);
    o.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) { closeModal(o); res(b.dataset.r === '1'); } });
  });
}
const MASCOT_OK = ['Hebat! Kirana bangga!', 'Pintar sekali!', 'Mantap, jawabanmu benar!', 'Keren! Lanjutkan ya!'];
const MASCOT_NO = ['Tidak apa-apa, ayo semangat!', 'Belajar dari sini, pasti bisa!', 'Jangan menyerah ya!', 'Soal berikutnya pasti benar!'];
const mascot = size => `<img class="mascot hop${size ? ' ' + size : ''}" src="assets/maskot.png" alt="Maskot Kirana">`;
const cv = $('#confetti'), cx = cv.getContext('2d'); let parts = [], raf = 0;
function confetti(n = 120) {
  cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#ff4fa3', '#ffd23a', '#3ac0ff', '#58de6a', '#a56bff', '#ff8a1a', '#fff'];
  for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * innerWidth * .7, y: innerHeight * .4, vx: (Math.random() - .5) * 11, vy: -Math.random() * 13 - 3, g: .3, s: 6 + Math.random() * 7, c: pick(cols), r: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 0 });
  parts = parts.slice(-220);
  if (!raf) raf = requestAnimationFrame(confLoop);
}
function confLoop() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter(p => p.y < cv.height + 20 && p.life < 240);
  for (const p of parts) {
    p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += p.vr; p.life++;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); cx.restore();
  }
  if (parts.length) raf = requestAnimationFrame(confLoop); else { raf = 0; cx.clearRect(0, 0, cv.width, cv.height); }
}

/* ---------- papan: 100 kotak, ular, tangga ---------- */
let LADDERS = {}, SNAKES = {};
let N = 100, ROWS = 10;
let GIFTS = new Set(); // kotak hadiah (hanya papan > 100 kotak)
const PAIRINGS = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
const whoName = p => (p.members && p.members.length) ? p.members[p.mi % p.members.length] : p.name;
const teamLabel = p => p.members ? p.name + ' (' + p.members.join(' & ') + ')' : p.name; // N = jumlah kotak papan, ROWS = jumlah baris
const SIZES = [100, 200, 300, 500, 1000];
const validSize = v => SIZES.includes(+v) ? +v : 100;
const BUILTIN_BOARDS = [
  { id: 'klasik', name: 'Klasik', icon: '🎲', desc: 'Papan tradisional, seimbang antara tangga dan ular.', L: { 1: 38, 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 97 }, S: { 16: 6, 47: 26, 49: 11, 56: 53, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78 } },
  { id: 'mudah', name: 'Tangga Banyak', icon: '🪜', desc: 'Banyak tangga, ular sedikit. Cocok untuk anak kecil.', L: { 3: 22, 8: 30, 12: 33, 20: 41, 27: 48, 35: 57, 42: 63, 50: 72, 58: 79, 66: 87, 74: 92, 83: 98 }, S: { 31: 10, 55: 34, 68: 47, 89: 70, 96: 76 } },
  { id: 'pemula', name: 'Pemula', icon: '🐣', desc: 'Tangga panjang, hanya 3 ular pendek. Paling ramah.', L: { 4: 25, 9: 31, 17: 39, 28: 52, 36: 58, 46: 70, 61: 83, 75: 95 }, S: { 49: 33, 79: 60, 97: 77 } },
  { id: 'seru', name: 'Waspada Ular', icon: '🐍', desc: '14 ular mengintai! Hati-hati melangkah.', L: { 5: 27, 18: 44, 33: 56, 47: 69, 60: 83, 72: 94 }, S: { 98: 79, 95: 54, 91: 73, 86: 46, 81: 61, 77: 37, 74: 51, 66: 28, 62: 21, 55: 34, 49: 12, 40: 9, 36: 3, 26: 7 } },
  { id: 'raja', name: 'Ular Raja', icon: '👑', desc: 'Tangga dan ular sangat panjang. Naik drastis, jatuh drastis!', L: { 2: 44, 11: 49, 24: 63, 40: 85, 55: 93 }, S: { 99: 8, 96: 31, 90: 52, 82: 27, 76: 14, 71: 33 } },
  { id: 'zigzag', name: 'Zig-Zag', icon: '⚡', desc: 'Tangga dan ular berselang-seling, adil untuk semua.', L: { 6: 27, 14: 35, 25: 46, 41: 62, 53: 74, 67: 88, 78: 99 }, S: { 32: 13, 44: 22, 59: 38, 72: 51, 85: 64, 94: 75, 97: 56 } },
  { id: 'santai', name: 'Tanpa Ular', icon: '🌈', desc: 'Santai! Hanya ada tangga, tidak ada ular sama sekali.', L: { 3: 24, 7: 29, 12: 35, 19: 41, 26: 49, 33: 58, 45: 68, 52: 77, 63: 86, 71: 93 }, S: {} },
  { id: 'acak', name: 'Acak', icon: '🎰', desc: 'Papan baru yang berbeda setiap kali bermain.', L: {}, S: {} }
];
let BOARDS = BUILTIN_BOARDS;
function refreshBoards() {
  let c = [];
  try { c = (store.get('boards', []) || []).filter(b => b && typeof b.id === 'string' && typeof b.name === 'string' && b.L && b.S && validBoard(b.L, b.S)).map(b => ({ id: b.id, name: b.name.slice(0, 16), icon: '⭐', desc: 'Papan buatan sendiri.', L: b.L, S: b.S, custom: true })); } catch (e) { c = []; }
  BOARDS = BUILTIN_BOARDS.concat(c);
}
const boardById = id => BOARDS.find(b => b.id === id) || BOARDS[0];
// papan valid: tangga naik, ular turun, tidak ada ujung yang sama (tidak ada rantai), kotak 100 bebas
function validBoard(L, Sn, n = 100) {
  const used = new Set();
  for (const k in L) { const a = +k, b = L[k]; if (!(a >= 1 && b <= n - 1 && b > a) || used.has(a) || used.has(b)) return false; used.add(a); used.add(b); }
  for (const k in Sn) { const h = +k, t = Sn[k]; if (!(h <= n - 1 && t >= 2 && t < h) || used.has(h) || used.has(t)) return false; used.add(h); used.add(t); }
  return true;
}
function genRandomBoard() {
  const row = n => Math.floor((n - 1) / 10);
  for (let attempt = 0; attempt < 300; attempt++) {
    const L = {}, Sn = {}, used = new Set(), nl = rndInt(7, 9), ns = rndInt(6, 9);
    let g = 0;
    while (Object.keys(L).length < nl && g++ < 600) { const a = rndInt(2, 88), b = a + rndInt(12, 45); if (b > 98 || row(a) === row(b) || used.has(a) || used.has(b)) continue; used.add(a); used.add(b); L[a] = b; }
    g = 0;
    while (Object.keys(Sn).length < ns && g++ < 600) { const h = rndInt(14, 99), t = h - rndInt(10, 45); if (t < 2 || row(h) === row(t) || used.has(h) || used.has(t)) continue; used.add(h); used.add(t); Sn[h] = t; }
    if (Object.keys(L).length === nl && Object.keys(Sn).length === ns && validBoard(L, Sn)) return { L, S: Sn };
  }
  return { L: BOARDS[0].L, S: BOARDS[0].S };
}
refreshBoards();
// papan panjang: pola 100 kotak diulang (papan Acak: setiap 100 kotak diacak baru)
function tileBoard(L, Sn, blocks, gen) {
  const L2 = {}, S2 = {};
  for (let k = 0; k < blocks; k++) {
    let l = L, s = Sn; if (gen) { const g = genRandomBoard(); l = g.L; s = g.S; }
    for (const a in l) L2[+a + 100 * k] = l[a] + 100 * k;
    for (const h in s) S2[+h + 100 * k] = s[h] + 100 * k;
  }
  return { L: L2, S: S2 };
}
function applyBoard() {
  const m = boardById(S.board); N = validSize(S.size); ROWS = N / 10;
  let L = m.L, Sn = m.S;
  if (m.id === 'acak') { const g = tileBoard(null, null, N / 100, true); L = g.L; Sn = g.S; }
  else if (N > 100) { const g = tileBoard(L, Sn, N / 100, false); L = g.L; Sn = g.S; }
  LADDERS = Object.assign({}, L); SNAKES = Object.assign({}, Sn);
  computeGifts();
}
function computeGifts() {
  GIFTS = new Set();
  if (N <= 100) return;
  const used = new Set([...Object.keys(LADDERS).map(Number), ...Object.values(LADDERS), ...Object.keys(SNAKES).map(Number), ...Object.values(SNAKES), 1]);
  for (let g = 25; g < N - 5; g += 50) { let c = g; while (used.has(c)) c++; GIFTS.add(c); }
}
const SNAKE_COLORS = ['#2fbf4a', '#e8264f', '#8f45e8', '#ff8a1a', '#1aa3d8', '#e6b800', '#d6338c', '#16a085', '#7f8c1a', '#c0392b'];
function cellRC(n) { const i = n - 1, row = Math.floor(i / 10), col = row % 2 === 0 ? i % 10 : 9 - (i % 10); return { row, col }; }
function cellPct(n, rows = ROWS) { const { row, col } = cellRC(n); return { x: (col + .5) * 10, y: (rows - 1 - row + .5) * 100 / rows }; }
function cellVB(n, rows = ROWS) { const { row, col } = cellRC(n); return { x: (col + .5) * 100, y: (rows - 1 - row + .5) * 100 }; }
function followPawn(cell) {
  if (ROWS <= 10) return;
  const col = $('.boardcol'), bd = $('#board'); if (!col || !bd || !col.clientHeight) return;
  const top = Math.max(0, cellPct(cell).y / 100 * bd.offsetHeight - col.clientHeight / 2);
  try { col.scrollTo({ top, behavior: 'smooth' }); } catch (e) { col.scrollTop = top; }
}

function buildBoard() {
  const cells = $('#cells'); cells.innerHTML = '';
  cells.style.gridTemplate = `repeat(${ROWS},1fr)/repeat(10,1fr)`;
  $('#board').style.aspectRatio = `10/${ROWS}`; $('#deco').setAttribute('viewBox', `0 0 1000 ${ROWS * 100}`);
  $('.boardcol').classList.toggle('long', ROWS > 10);
  for (let r = 0; r < ROWS; r++) {
    const row = ROWS - 1 - r;
    for (let c = 0; c < 10; c++) {
      const n = row * 10 + (row % 2 === 0 ? c + 1 : 10 - c);
      const d = document.createElement('div');
      d.className = 'cell n' + (n % 6) + (n === 1 ? ' start' : '') + (n === N ? ' finish' : (n % 100 === 0 ? ' mile' : '')) + (GIFTS.has(n) ? ' gift' : '');
      d.textContent = n; d.dataset.n = n; cells.appendChild(d);
    }
  }
  let svg = '';
  // tangga
  Object.keys(LADDERS).forEach(k => {
    const a = cellVB(+k), b = cellVB(LADDERS[k]);
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux, w = 13;
    const s = { x: a.x + ux * 18, y: a.y + uy * 18 }, e = { x: b.x - ux * 18, y: b.y - uy * 18 }, len = L - 36, rungs = Math.max(2, Math.floor(len / 44));
    let g = `<g class="lad" id="lad-${k}">`;
    [['#6b3f12', 11], ['#e3a553', 6]].forEach(([col, sw]) => {
      g += `<line x1="${s.x + px * w}" y1="${s.y + py * w}" x2="${e.x + px * w}" y2="${e.y + py * w}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
      g += `<line x1="${s.x - px * w}" y1="${s.y - py * w}" x2="${e.x - px * w}" y2="${e.y - py * w}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
    });
    for (let i = 1; i <= rungs; i++) {
      const t = i / (rungs + 1), cx0 = s.x + (e.x - s.x) * t, cy0 = s.y + (e.y - s.y) * t;
      g += `<line x1="${cx0 + px * w}" y1="${cy0 + py * w}" x2="${cx0 - px * w}" y2="${cy0 - py * w}" stroke="#6b3f12" stroke-width="8" stroke-linecap="round"/>`;
      g += `<line x1="${cx0 + px * w}" y1="${cy0 + py * w}" x2="${cx0 - px * w}" y2="${cy0 - py * w}" stroke="#f3c07a" stroke-width="4" stroke-linecap="round"/>`;
    }
    svg += g + '</g>';
  });
  // ular
  Object.keys(SNAKES).forEach((k, idx) => {
    const H = cellVB(+k), T = cellVB(SNAKES[k]), col = SNAKE_COLORS[idx % SNAKE_COLORS.length];
    const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
    const segs = Math.max(3, Math.round(L / 110)), amp = Math.min(48, L / 6.5);
    let d = `M${H.x.toFixed(1)} ${H.y.toFixed(1)}`;
    for (let i = 0; i < segs; i++) {
      const t1 = (i + .5) / segs, t2 = (i + 1) / segs, sg = i % 2 ? 1 : -1;
      d += ` Q${(H.x + dx * t1 + px * amp * sg).toFixed(1)} ${(H.y + dy * t1 + py * amp * sg).toFixed(1)} ${(H.x + dx * t2).toFixed(1)} ${(H.y + dy * t2).toFixed(1)}`;
    }
    const hx = H.x - ux * 4, hy = H.y - uy * 4;
    svg += `<g class="snk" opacity=".94"><path id="snk-${k}" d="${d}" fill="none" stroke="#1d2b1d" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="${col}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="5" stroke-dasharray="1 22" stroke-linecap="round"/>
      <circle cx="${hx}" cy="${hy}" r="18" fill="${col}" stroke="#1d2b1d" stroke-width="5"/>
      <circle cx="${hx - ux * 6 + px * 10}" cy="${hy - uy * 6 + py * 10}" r="7" fill="#fff"/><circle cx="${hx - ux * 6 - px * 10}" cy="${hy - uy * 6 - py * 10}" r="7" fill="#fff"/>
      <circle cx="${hx - ux * 8 + px * 10}" cy="${hy - uy * 8 + py * 10}" r="3.5" fill="#111"/><circle cx="${hx - ux * 8 - px * 10}" cy="${hy - uy * 8 - py * 10}" r="3.5" fill="#111"/>
      <path d="M${hx - ux * 21} ${hy - uy * 21} L${hx - ux * 38} ${hy - uy * 38} M${hx - ux * 38} ${hy - uy * 38} l${-ux * 8 + px * 7} ${-uy * 8 + py * 7} M${hx - ux * 38} ${hy - uy * 38} l${-ux * 8 - px * 7} ${-uy * 8 - py * 7}" stroke="#e8264f" stroke-width="4" stroke-linecap="round" fill="none"/>
      <circle cx="${T.x}" cy="${T.y}" r="7" fill="${col}" stroke="#1d2b1d" stroke-width="3"/></g>`;
  });
  $('#deco').innerHTML = svg;
}

/* ---------- dadu 3D ---------- */
const FACE_ROT = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const dRot = { x: -25, y: 30 };
function buildDice() {
  const cube = $('#dice'); cube.innerHTML = '';
  for (let f = 1; f <= 6; f++) {
    const face = document.createElement('div'); face.className = 'face f' + f;
    for (let i = 1; i <= 9; i++) { const p = document.createElement('i'); if (PIPS[f].includes(i)) p.className = 'on'; face.appendChild(p); }
    cube.appendChild(face);
  }
  setDiceTransform(dRot.x, dRot.y, 0, 0);
}
function setDiceTransform(a, b, fx, fy) { $('#dice').style.transform = `rotateX(${a}deg) rotateY(${b}deg) rotateX(${fx}deg) rotateY(${fy}deg)`; }
async function rollDice() {
  const v = rndInt(1, 6), sp = gSpeed();
  sfx('dice');
  dRot.x = Math.ceil(dRot.x / 360) * 360 + 360 * rndInt(2, 3);
  dRot.y = Math.ceil(dRot.y / 360) * 360 + 360 * rndInt(2, 3);
  setDiceTransform(dRot.x, dRot.y, FACE_ROT[v][0], FACE_ROT[v][1]);
  await sleep(sp.dice + 120);
  return v;
}

/* ---------- state permainan ---------- */
let G = null, gid = 0;
const gSpeed = () => (G && G.mode === 'cepat') ? SPEEDS.cepat : spd();
const cur = () => G && G.players[G.cur];
const stale = id => !G || G.id !== id;
function setSpeedVars() { const sp = gSpeed(); const r = document.documentElement.style; r.setProperty('--stepms', sp.step + 'ms'); r.setProperty('--dicems', sp.dice + 'ms'); }

const MODES = {
  klasik: { name: 'Klasik', icon: '🎲', desc: 'Ular tangga seperti biasa. Pertanyaan mengikuti Pengaturan.' },
  matematika: { name: 'Matematika', icon: '🧮', desc: 'Pertanyaan wajib di setiap kotak. Jawaban benar bernilai poin 2×.' },
  cepat: { name: 'Cepat', icon: '⚡', desc: 'Waktu menjawab hanya 10 detik, animasi cepat, bonus poin jika menjawab cepat.' },
  tantangan: { name: 'Tantangan', icon: '🔥', desc: 'Soal sedang & sulit. Benar: maju bonus 3 kotak. Salah: kehilangan giliran berikutnya.' },
  komputer: { name: 'Melawan Komputer', icon: '🤖', desc: 'Kamu melawan komputer pintar. Soal mengikuti Pengaturan.' },
  tim: { name: 'Duel Tim', icon: '🤝', desc: '2 tim dari 4 pemain. Satu pion per tim; anggota tim bergantian melempar dan menjawab.' },
  bebas: { name: 'Bebas', icon: '🕊️', desc: 'Tanpa pertanyaan sama sekali. Murni keberuntungan!' }
};

function buildPlayers() {
  if (S.mode === 'tim') {
    const base = S.players.slice(0, 4).map((p, i) => ({ name: (p.name || '').trim().slice(0, 16) || ('Pemain ' + (i + 1)), avatar: p.avatar }));
    return (PAIRINGS[S.pairing] || PAIRINGS[0]).map((idx, i) => ({ id: i, name: 'Tim ' + 'AB'[i], members: idx.map(k => base[k].name), mi: 0, team: true, avatar: '👥', color: COLORS[i], cpu: false, pos: 1, score: 0, correct: 0, wrong: 0, streak: 0, skip: false, ladders: 0, snakes: 0 }));
  }
  const cpuGame = S.mode === 'komputer' || S.count === 'cpu';
  let list;
  if (cpuGame) list = [Object.assign({}, S.players[0], { cpu: false }), { name: 'Komputer', avatar: '🤖', color: COLORS[1], cpu: true }];
  else list = S.players.slice(0, parseInt(S.count, 10)).map(p => Object.assign({}, p, { cpu: false }));
  return list.map((p, i) => ({ id: i, name: (p.name || '').trim().slice(0, 16) || ('Pemain ' + (i + 1)), avatar: p.avatar, color: p.color, cpu: !!p.cpu, pos: 1, score: 0, correct: 0, wrong: 0, streak: 0, skip: false, ladders: 0, snakes: 0 }));
}

function startGame() {
  closeAllModals();
  const players = buildPlayers();
  let qMode = S.questions, levels = null, time = S.time;
  if (S.questions !== 'mati') {
    if (S.mode === 'bebas') qMode = 'mati';
    else if (['matematika', 'cepat', 'tantangan'].includes(S.mode)) qMode = 'wajib';
    if (S.mode === 'cepat') time = 10;
    if (S.mode === 'tantangan') { levels = [3, 4]; time = S.time || 30; }
  }
  G = { id: ++gid, players, cur: 0, mode: S.mode, qMode, levels, time, busy: false, over: false, qOpen: false, turns: 0, log: [], gt: [] };
  setSpeedVars();
  applyBoard(); G.size = N; rememberNames([].concat(...players.filter(p => !p.cpu).map(p => p.members || [p.name])));
  showScreen('game');
  buildBoard(); buildDice(); renderPawns(); renderPlayers(); renderTurn(); setControls(); syncAudioButtons();
  $('#infoLine').textContent = 'Ayo lempar dadunya!';
  $('#miniLog').textContent = `Papan ${boardById(S.board).name}${N > 100 ? ' ' + N + ' kotak' : ''} · Mode ${MODES[S.mode].name} · ${S.mode === 'tim' ? '2 tim' : players.length + ' pemain'} · ${qMode === 'mati' ? 'tanpa pertanyaan' : 'pertanyaan ' + qMode}`;
  if (S.questions === 'mati' && S.mode !== 'bebas') toast('Pertanyaan sedang dimatikan di Pengaturan');
  else toast('Giliran pertama: ' + players[0].name);
  if (S.music) startMusic();
  sfx('turn'); saveGame();
  if (cur().cpu) scheduleCpu();
}

/* ---------- simpan & lanjutkan permainan ---------- */
const SAVE_V = 1;
function saveGame() {
  if (!G || G.over) return;
  store.set('game', { v: SAVE_V, t: Date.now(), mode: G.mode, qMode: G.qMode, levels: G.levels, time: G.time, cur: G.cur, turns: G.turns, gt: G.gt || [], board: S.board, size: N, L: LADDERS, S: SNAKES,
    players: G.players.map(p => ({ id: p.id, name: p.name, avatar: p.avatar, color: p.color, cpu: p.cpu, pos: p.pos, score: p.score, correct: p.correct, wrong: p.wrong, skip: p.skip, ladders: p.ladders, snakes: p.snakes, members: p.members, mi: p.mi, team: p.team, streak: p.streak || 0 })) });
}
const clearSave = () => store.del('game');
function loadSavedGame() {
  try {
    const g = store.get('game', null);
    if (g && g.v === SAVE_V && Array.isArray(g.players) && g.players.length >= 1 && g.players.length <= 4 && g.players.every(p => p.pos >= 1 && p.pos <= validSize(g.size) && typeof p.name === 'string') && g.cur >= 0 && g.cur < g.players.length && g.L && g.S && validBoard(g.L, g.S, validSize(g.size))) return g;
  } catch (e) { }
  return null;
}
function resumeGame() {
  const g = loadSavedGame(); if (!g) { toast('Tidak ada permainan tersimpan'); return; }
  closeAllModals();
  N = validSize(g.size); ROWS = N / 10;
  LADDERS = Object.assign({}, g.L); SNAKES = Object.assign({}, g.S);
  computeGifts();
  G = { id: ++gid, size: N, gt: Array.isArray(g.gt) ? g.gt : [], players: g.players.map(p => Object.assign({}, p)), cur: g.cur, mode: g.mode, qMode: g.qMode, levels: g.levels || null, time: g.time || 0, busy: false, over: false, qOpen: false, turns: g.turns || 0, log: [] };
  setSpeedVars(); showScreen('game');
  buildBoard(); buildDice(); renderPawns(); renderPlayers(); renderTurn(); setControls(); syncAudioButtons();
  $('#infoLine').textContent = 'Permainan dilanjutkan';
  $('#miniLog').textContent = `Dilanjutkan · Mode ${(MODES[G.mode] || {}).name || G.mode} · ${G.players.length} pemain`;
  toast('▶️ Permainan dilanjutkan');
  if (S.music) startMusic();
  sfx('turn');
  if (cur().cpu) scheduleCpu();
}

function logLine(t) { if (!G) return; G.log.push(t); $('#miniLog').innerHTML = G.log.slice(-2).map(esc).join('<br>'); }

/* ---------- pion ---------- */
const pawnEl = p => $('#pawn-' + p.id);
function renderPawns() {
  const box = $('#pawns'); box.innerHTML = '';
  G.players.forEach(p => {
    const e = document.createElement('div'); e.className = 'pawn noanim'; e.id = 'pawn-' + p.id; e.style.background = p.color;
    e.innerHTML = esc(p.avatar) + '<span class="nb">' + (p.id + 1) + '</span>';
    box.appendChild(e);
  });
  layoutPawns();
  requestAnimationFrame(() => requestAnimationFrame(() => $$('.pawn').forEach(e => e.classList.remove('noanim'))));
}
function layoutPawns() {
  if (!G) return;
  const groups = {}; G.players.forEach(p => { (groups[p.pos] = groups[p.pos] || []).push(p); });
  const OFF = [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]];
  G.players.forEach(p => {
    const g = groups[p.pos], i = g.indexOf(p), c = cellPct(p.pos), o = g.length > 1 ? OFF[i % 4] : [0, 0], e = pawnEl(p);
    e.style.left = (c.x + o[0]) + '%'; e.style.top = (c.y + o[1] * 10 / ROWS) + '%';
    e.classList.toggle('act', !G.over && p === cur());
  });
}
function putPawn(p, cell) { const c = cellPct(cell), e = pawnEl(p); e.style.left = c.x + '%'; e.style.top = c.y + '%'; }
function animateAlong(p, getPt, dur) {
  const id = G && G.id;
  return new Promise(res => {
    const el = pawnEl(p); el.classList.add('noanim');
    const t0 = performance.now();
    (function f(t) {
      const k = clamp((t - t0) / dur, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, pt = getPt(e);
      el.style.left = pt.x + '%'; el.style.top = pt.y + '%';
      if (k < 1 && !stale(id)) requestAnimationFrame(f); else { el.classList.remove('noanim'); res(); }
    })(t0);
  });
}
function spark(cell, emoji) {
  const c = cellPct(cell), s = document.createElement('div'); s.className = 'spark'; s.textContent = emoji; s.style.left = c.x + '%'; s.style.top = c.y + '%';
  $('#fx').appendChild(s); setTimeout(() => s.remove(), 950);
}

/* ---------- tampilan pemain / giliran ---------- */
function playerWins(name) { return (ST.players[name] && ST.players[name].wins) || 0; }
function renderPlayers() {
  $('#players').innerHTML = G.players.map(p => `<div class="pcard${p === cur() && !G.over ? ' act' : ''}" id="pc-${p.id}" style="background:${esc(p.color)}">
    <div class="pav">${esc(p.avatar)}</div><div class="pi"><b>${esc(p.name)}</b>Kotak <span class="pp">${p.pos}</span>${p.members ? ' · ' + esc(p.members.join(' & ')) : ' · 🏆' + playerWins(p.name)}</div><div class="sc" title="Skor">⭐${p.score}</div></div>`).join('');
}
function renderTurn() {
  const p = cur(), t = $('#turnBanner');
  t.style.background = p.color;
  t.innerHTML = `<span class="tav">${esc(p.avatar)}</span><span>Giliran: ${p.members ? esc(p.name) + ' · <b>' + esc(whoName(p)) + '</b>' : '<b>' + esc(p.name) + '</b>'}${p.cpu ? ' (komputer)' : ''}</span>`;
  $$('.pcard').forEach((e, i) => e.classList.toggle('act', i === G.cur && !G.over));
  layoutPawns(); followPawn(p.pos);
}
function setControls() {
  const b = $('#rollBtn'), p = G && cur();
  const can = G && !G.busy && !G.over && !G.qOpen && p && !p.cpu;
  b.disabled = !can;
  b.textContent = (G && p && p.cpu && !G.over) ? '🤖 Komputer bermain...' : (G && G.qOpen ? '❓ Jawab dulu' : '🎲 LEMPAR DADU');
}

/* ---------- alur giliran ---------- */
function scheduleCpu() { const id = G.id; setTimeout(() => { if (!stale(id) && cur().cpu && !G.busy && !G.over) doTurn(); }, 700); }

async function doTurn() {
  if (!G || G.busy || G.over || G.qOpen) return;
  const id = G.id, p = cur();
  G.busy = true; setControls(); G.turns++;
  const roll = await rollDice(); if (stale(id)) return;
  $('#infoLine').textContent = `${whoName(p)} mendapat angka ${roll}`;
  logLine(`🎲 ${whoName(p)}: dadu ${roll}`);
  // jalur langkah (dengan aturan pantul bila harus pas 100)
  const target = p.pos + roll, path = [];
  if (target <= N) { for (let c = p.pos + 1; c <= target; c++) path.push(c); }
  else if (S.rules.exact && S.rules.stay) { /* kelebihan angka: diam di tempat */ }
  else if (S.rules.exact) { for (let c = p.pos + 1; c <= N; c++) path.push(c); for (let c = N - 1; c >= 2 * N - target; c--) path.push(c); }
  else { for (let c = p.pos + 1; c <= N; c++) path.push(c); }
  for (const c of path) { p.pos = c; putPawn(p, c); followPawn(c); sfx('step'); await sleep(gSpeed().step); if (stale(id)) return; }
  layoutPawns(); renderPlayers();
  if (p.pos >= N) { p.pos = N; await endGame(p); return; }
  if (target > N && S.rules.exact) toast(S.rules.stay ? 'Harus pas ' + N + '! Pion diam di tempat.' : 'Harus pas ' + N + '! Pion memantul balik.');

  // pertanyaan
  let qr = { asked: false };
  if (G.qMode !== 'mati') { qr = await askQuestion(p, p.pos); if (stale(id)) return; }

  // ular / tangga
  const cell = p.pos;
  if (LADDERS[cell]) {
    if (S.rules.ladderFail && qr.asked && !qr.correct) { toast('Jawaban salah, tangga gagal dinaiki!'); logLine(`❌ ${p.name} gagal naik tangga`); }
    else await climb(p, cell, LADDERS[cell]);
  } else if (SNAKES[cell]) {
    if (S.rules.snakeSave && qr.asked && qr.correct) { toast('Jawaban benar! Kamu selamat dari ular 🛡️'); logLine(`🛡️ ${p.name} selamat dari ular`); spark(cell, '🛡️'); sfx('right'); }
    else await slide(p, cell, SNAKES[cell]);
  }
  if (stale(id)) return;

  // bonus / hukuman mode tantangan
  if (G.mode === 'tantangan' && qr.asked) {
    if (qr.correct && p.pos < N - 1) {
      const to = Math.min(N - 1, p.pos + 3);
      toast('🔥 Bonus maju 3 kotak!');
      for (let c = p.pos + 1; c <= to; c++) { p.pos = c; putPawn(p, c); sfx('step'); await sleep(gSpeed().step); if (stale(id)) return; }
    } else if (!qr.correct && !qr.skipped) { p.skip = true; toast('Salah! Giliran berikutnya dilewati.'); }
  }
  if (GIFTS.has(p.pos) && !G.gt.includes(p.pos)) { await takeGift(p); if (stale(id)) return; }
  layoutPawns(); renderPlayers();
  await sleep(gSpeed().pause); if (stale(id)) return;

  G.busy = false;
  const viaGift = !!p.bonusTurn; p.bonusTurn = false;
  if ((roll === 6 && S.rules.six || viaGift) && !p.skip) { toast(viaGift ? `🎁 Giliran lagi untuk ${whoName(p)}!` : `🎉 Angka 6! ${whoName(p)} main lagi`); sfx('turn'); renderTurn(); setControls(); saveGame(); if (p.cpu) scheduleCpu(); return; }
  nextTurn();
}

function nextTurn() {
  const n = G.players.length; let guard = 0;
  { const pv = cur(); if (pv && pv.members) pv.mi = (pv.mi + 1) % pv.members.length; }
  do {
    G.cur = (G.cur + 1) % n;
    const p = cur();
    if (p.skip) { p.skip = false; toast(`${p.name} kehilangan giliran`); logLine(`⏭️ ${p.name} dilewati`); G.cur = (G.cur + 1) % n; }
    break;
  } while (++guard < 4);
  G.busy = false; renderPlayers(); renderTurn(); setControls(); sfx('turn'); saveGame();
  if (n > 1) toast(`Giliran: ${cur().members ? cur().name + ' · ' + whoName(cur()) : cur().name}`, 1400);
  if (cur().cpu) scheduleCpu();
}

async function climb(p, from, to) {
  const id = G.id, a = cellPct(from), b = cellPct(to), el = pawnEl(p);
  logLine(`🪜 ${p.name} naik tangga ${from} → ${to}`); p.ladders++; ST.ladders++; saveStats();
  sfx('ladder'); const lad = $('#lad-' + from); if (lad) { lad.classList.add('glow'); setTimeout(() => lad.classList.remove('glow'), 1900); }
  el.classList.add('climb'); spark(from, '⭐'); toast('🪜 Naik tangga! ' + from + ' → ' + to, 1800);
  await animateAlong(p, e => ({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e }), 1100 * (gSpeed().step / 260 + .4));
  if (stale(id)) return;
  p.pos = to; el.classList.remove('climb'); spark(to, '✨'); layoutPawns(); renderPlayers();
}
async function slide(p, from, to) {
  const id = G.id, path = $('#snk-' + from), el = pawnEl(p);
  logLine(`🐍 ${p.name} dimakan ular ${from} → ${to}`); p.snakes++; ST.snakes++; saveStats();
  sfx('snake'); el.classList.add('slide'); spark(from, '💥'); toast('🐍 Digigit ular! ' + from + ' → ' + to, 1800);
  const len = path.getTotalLength();
  await animateAlong(p, e => { const pt = path.getPointAtLength(e * len); return { x: pt.x / 10, y: pt.y / (ROWS * 10) }; }, 1200 * (gSpeed().step / 260 + .4));
  if (stale(id)) return;
  p.pos = to; el.classList.remove('slide'); layoutPawns(); renderPlayers();
}

async function takeGift(p) {
  const id = G.id; G.gt.push(p.pos); ST.gifts++;
  const r = rndInt(1, 3); let msg;
  if (r === 1) { p.score += 25; msg = '⭐ +25 poin'; }
  else if (r === 2) { p.bonusTurn = true; msg = '🎲 Giliran lagi!'; }
  else {
    msg = '🚀 Maju 3 kotak'; const to = Math.min(N - 1, p.pos + 3);
    for (let c = p.pos + 1; c <= to; c++) { p.pos = c; putPawn(p, c); followPawn(c); sfx('step'); await sleep(gSpeed().step); if (stale(id)) return; }
  }
  spark(p.pos, '🎁'); sfx('ladder'); toast('🎁 Kotak Hadiah! ' + msg, 2200); logLine(`🎁 ${whoName(p)} dapat hadiah: ${msg}`);
  saveStats(); checkAch(); renderPlayers(); layoutPawns();
  await sleep(gSpeed().pause + 300);
}

/* ---------- pertanyaan ---------- */
function bumpCat(name, cat, diff, ok) {
  const o = ST.players[name] = ST.players[name] || { games: 0, wins: 0, score: 0, correct: 0, wrong: 0 };
  o.cats = o.cats || {}; const a = o.cats[cat] = o.cats[cat] || [0, 0]; a[ok ? 0 : 1]++;
  o.diffs = o.diffs || {}; const d = o.diffs[diff] = o.diffs[diff] || [0, 0]; d[ok ? 0 : 1]++;
}
function bumpPlayerStat(name, key, v = 1) { const o = ST.players[name] = ST.players[name] || { games: 0, wins: 0, score: 0, correct: 0, wrong: 0 }; o[key] = (o[key] || 0) + v; }

function askQuestion(p, cell) {
  return new Promise(resolve => {
    const id = G.id, q = pickQuestion(cell, G.levels);
    if (!q) { resolve({ asked: false }); return; }
    G.qOpen = true; setControls();
    const optional = G.qMode === 'opsional';
    const o = openModal(`<div class="row sp"><h3 style="margin:0">❓ Kotak ${cell}</h3><span><span class="chip d${q.diff}">${esc(DIFFS[q.diff])}</span><span class="chip">${esc(CATS[q.cat] || '')}</span></span></div>
      <div class="row" style="margin-top:4px"><span class="pdot" style="background:${esc(p.color)}">${esc(p.avatar)}</span><b>${esc(p.members ? p.name + ' · ' + whoName(p) : p.name)}</b>${p.cpu ? ' <small>(komputer berpikir...)</small>' : ''}</div>
      ${G.time > 0 ? `<div class="timer"><i id="qTimer"></i></div>` : ''}
      <div class="qtext">${esc(q.text)}</div>
      <div class="opts">${q.opts.map((t, i) => `<button class="opt" data-i="${i}"><b>${'ABCD'[i]}</b><span>${esc(t)}</span></button>`).join('')}</div>
      <div id="qRes"></div>
      <div class="row" style="justify-content:flex-end;margin-top:6px">${optional && !p.cpu ? '<button class="btn ghost" id="qSkip">⏭️ Lewati</button>' : ''}<button class="btn green" id="qNext" hidden>Lanjut ▶</button></div>`);
    let done = false, tmr = null, t0 = Date.now();
    const finish = res => { closeModal(o); if (G) G.qOpen = false; setControls(); resolve(res); };
    const reveal = (chosen, timeout) => {
      if (done) return; done = true; clearTimeout(tmr);
      const ok = chosen === q.ans, buttons = $$('.opt', o);
      buttons.forEach(b => { b.disabled = true; const i = +b.dataset.i; if (i === q.ans) b.classList.add('right'); else if (i === chosen) b.classList.add('wrong'); });
      let pts = 0;
      if (ok) {
        pts = 10 + 5 * (q.diff - 1);
        if (G.mode === 'matematika') pts *= 2;
        if (G.mode === 'cepat' && G.time > 0 && (Date.now() - t0) < G.time * 500) pts += 5;
        p.score += pts; p.correct++; ST.correct++; p.streak = (p.streak || 0) + 1; ST.bestStreak = Math.max(ST.bestStreak || 0, p.streak); bumpPlayerStat(whoName(p), 'correct'); bumpCat(whoName(p), q.cat, q.diff, true); { const so = ST.players[whoName(p)]; so.best = Math.max(so.best || 0, p.streak); } sfx('right'); spark(cell, '⭐'); confetti(24);
      } else {
        p.score = Math.max(0, p.score - 2); p.wrong++; ST.wrong++; p.streak = 0; bumpPlayerStat(whoName(p), 'wrong'); bumpCat(whoName(p), q.cat, q.diff, false); sfx('wrong');
      }
      saveStats(); checkAch(); renderPlayers();
      $('#qRes', o).innerHTML = ok
        ? `<div class="result ok"><div class="mrow">${mascot()}<div>✅ Benar! +${pts} poin 🎉<br><i>${esc(pick(MASCOT_OK))}</i><br>${esc(q.exp || '')}</div></div></div>`
        : `<div class="result no"><div class="mrow">${mascot()}<div>${timeout ? '⏰ Waktu habis!' : '❌ Belum tepat.'} Jawaban benar: <b>${'ABCD'[q.ans]}. ${esc(q.opts[q.ans])}</b> (−2 poin)<br><i>${esc(pick(MASCOT_NO))}</i><br>${esc(q.exp || 'Coba lagi di soal berikutnya ya!')}</div></div></div>`;
      const sk = $('#qSkip', o); if (sk) sk.hidden = true;
      logLine(`${ok ? '✅' : '❌'} ${whoName(p)} ${ok ? 'benar' : 'salah'} (kotak ${cell})`);
      const res = { asked: true, correct: ok, skipped: false, timeout: !!timeout };
      if (p.cpu) setTimeout(() => { if (!stale(id)) finish(res); else closeModal(o); }, 1300 + gSpeed().pause);
      else { const nb = $('#qNext', o); nb.hidden = false; nb.onclick = () => finish(res); nb.focus(); }
    };
    o.addEventListener('click', e => {
      const b = e.target.closest('.opt'); if (b && !p.cpu && !done) { sfx('click'); reveal(+b.dataset.i, false); }
      if (e.target.closest('#qSkip') && !done) { done = true; clearTimeout(tmr); finish({ asked: true, correct: false, skipped: true }); }
    });
    if (G.time > 0) {
      const bar = $('#qTimer', o);
      requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = `width ${G.time}s linear`; bar.style.width = '0%'; }));
      tmr = setTimeout(() => { if (!p.cpu) reveal(-1, true); }, G.time * 1000);
    }
    if (p.cpu) {
      const chance = [.95, .8, .62, .42][q.diff - 1], think = 800 + Math.random() * 700;
      setTimeout(() => {
        if (stale(id) || done) { if (stale(id)) closeModal(o); return; }
        let ch = q.ans; if (Math.random() > chance) { const others = [0, 1, 2, 3].filter(i => i !== q.ans); ch = pick(others); }
        reveal(ch, false);
      }, think);
    }
  });
}

/* ---------- selesai permainan ---------- */
async function endGame(winner) {
  const id = G.id; G.over = true; G.busy = false; clearSave();
  winner.score += 150; // bonus garis finis (50) + menang (100)
  sfx('win'); confetti(180); setTimeout(() => confetti(100), 700);
  spark(N, '🏆'); renderPlayers(); renderTurn(); setControls();
  const players = G.players;
  ST.games++; ST.wins++; ST.finishes++;
  if (winner.correct >= 5 && winner.wrong === 0) ST.perfect++;
  ST.maxSize = Math.max(ST.maxSize || 0, N); if (winner.members) ST.teamWins = (ST.teamWins || 0) + 1;
  players.forEach(p => {
    (p.members || [p.name]).forEach(nm => { bumpPlayerStat(nm, 'games'); bumpPlayerStat(nm, 'score', p.score); if (p === winner) bumpPlayerStat(nm, 'wins'); });
    ST.totalScore += p.score;
  });
  // hitung kemenangan hanya sekali per permainan (ST.wins dihitung untuk pemenang)
  HIST.unshift({ t: Date.now(), mode: G.mode, size: N, winner: teamLabel(winner), turns: G.turns, players: players.map(p => ({ name: teamLabel(p), score: p.score, pos: p.pos, avatar: p.avatar })) });
  HIST = HIST.slice(0, 100);
  saveStats(); saveHist(); checkAch(); autoSync();
  await sleep(1200); if (stale(id)) return;
  const ranked = players.slice().sort((a, b) => (b === winner) - (a === winner) || b.pos - a.pos || b.score - a.score);
  const o = openModal(`<div class="winbox">${mascot('big')}<div class="trophy">🏆</div><h3 style="font-size:1.5rem;margin:4px 0">${esc(winner.avatar)} ${esc(winner.name)} MENANG!</h3>${winner.members ? `<p style="margin:0"><b>${esc(winner.members.join(' & '))}</b></p>` : ''}
    <p style="margin:2px 0 10px">Selamat! Mencapai kotak ${N} dalam ${G.turns} lemparan 🎉</p>
    ${ranked.map((p, i) => `<div class="rank" style="border-left:8px solid ${esc(p.color)}"><span class="no">${['🥇', '🥈', '🥉', '4️⃣'][i]}</span><span>${esc(p.avatar)} <b>${esc(p.name)}</b><br><small>Kotak ${p.pos} · ✅${p.correct} ❌${p.wrong}</small></span><span class="sc"><b>⭐${p.score}</b></span></div>`).join('')}
    <div class="row" style="justify-content:center;margin-top:12px"><button class="btn green" data-w="again">🔁 Main Lagi</button><button class="btn blue" data-w="menu">🏠 Menu</button></div>
    <div class="row" style="justify-content:center;margin-top:8px"><a class="btn gold small" target="_blank" rel="noopener" href="${esc(waLink('🏆 ' + teamLabel(winner) + ' menang di KIRANA MAIN ULAR TANGGA dengan skor ' + winner.score + '! Yuk coba mainkan juga 👉 ' + GAME_URL))}">💬 Bagikan hasil ke WhatsApp</a></div></div>`);
  o.addEventListener('click', e => {
    const b = e.target.closest('[data-w]'); if (!b) return;
    closeModal(o);
    if (b.dataset.w === 'again') startGame(); else { G = null; showScreen('menu'); }
  });
}

/* ---------- pencapaian ---------- */
const ACH = [
  { id: 'first', icon: '🎮', name: 'Langkah Pertama', desc: 'Selesaikan 1 permainan', ok: s => s.games >= 1 },
  { id: 'win1', icon: '🥉', name: 'Juara Pertama', desc: 'Menang 1 kali', ok: s => s.wins >= 1 },
  { id: 'win5', icon: '🥈', name: 'Juara Sejati', desc: 'Menang 5 kali', ok: s => s.wins >= 5 },
  { id: 'win10', icon: '🥇', name: 'Raja Ular Tangga', desc: 'Menang 10 kali', ok: s => s.wins >= 10 },
  { id: 'c10', icon: '🧮', name: 'Pintar Berhitung', desc: '10 jawaban benar', ok: s => s.correct >= 10 },
  { id: 'c50', icon: '🎓', name: 'Jago Matematika', desc: '50 jawaban benar', ok: s => s.correct >= 50 },
  { id: 'c200', icon: '🧠', name: 'Profesor Kirana', desc: '200 jawaban benar', ok: s => s.correct >= 200 },
  { id: 'perfect', icon: '💯', name: 'Sempurna!', desc: 'Menang dengan 5+ jawaban benar tanpa salah', ok: s => s.perfect >= 1 },
  { id: 'lad10', icon: '🪜', name: 'Pendaki Tangga', desc: 'Naik tangga 10 kali', ok: s => s.ladders >= 10 },
  { id: 'snk10', icon: '🐍', name: 'Sahabat Ular', desc: 'Digigit ular 10 kali', ok: s => s.snakes >= 10 },
  { id: 'g10', icon: '🎲', name: 'Pemain Setia', desc: 'Main 10 permainan', ok: s => s.games >= 10 },
  { id: 'sc500', icon: '⭐', name: 'Kolektor Bintang', desc: 'Kumpulkan 500 skor total', ok: s => s.totalScore >= 500 },
  { id: 'str5', icon: '🔥', name: 'Beruntun 5', desc: '5 jawaban benar berturut-turut', ok: s => s.bestStreak >= 5 },
  { id: 'str10', icon: '⚡', name: 'Beruntun 10', desc: '10 jawaban benar berturut-turut', ok: s => s.bestStreak >= 10 },
  { id: 'str20', icon: '🌟', name: 'Tak Terkalahkan', desc: '20 jawaban benar berturut-turut', ok: s => s.bestStreak >= 20 },
  { id: 'long200', icon: '🧭', name: 'Penjelajah', desc: 'Tamatkan papan 200 kotak atau lebih', ok: s => s.maxSize >= 200 },
  { id: 'long500', icon: '🏔️', name: 'Penakluk 500', desc: 'Tamatkan papan 500 kotak atau lebih', ok: s => s.maxSize >= 500 },
  { id: 'long1000', icon: '🚀', name: 'Legenda 1000', desc: 'Tamatkan papan 1000 kotak', ok: s => s.maxSize >= 1000 },
  { id: 'team1', icon: '🤝', name: 'Kompak!', desc: 'Menang di mode Duel Tim', ok: s => s.teamWins >= 1 },
  { id: 'gift5', icon: '🎁', name: 'Pemburu Hadiah', desc: 'Ambil 5 kotak hadiah', ok: s => s.gifts >= 5 },
  { id: 'gift20', icon: '🎀', name: 'Raja Hadiah', desc: 'Ambil 20 kotak hadiah', ok: s => s.gifts >= 20 }
];
const MEDALS = [{ icon: '🥉', name: 'Medali Perunggu', need: 1 }, { icon: '🥈', name: 'Medali Perak', need: 5 }, { icon: '🥇', name: 'Medali Emas', need: 10 }, { icon: '👑', name: 'Mahkota Juara', need: 25 }];
function checkAch() {
  let changed = false;
  ACH.forEach(a => { if (!ST.ach[a.id] && a.ok(ST)) { ST.ach[a.id] = Date.now(); changed = true; setTimeout(() => toast(`🏅 Achievement: ${a.name}!`, 2800), 600); } });
  if (changed) saveStats();
}
/* ---------- sinkron ke GitHub (lewat API contents, memakai token pribadi) ---------- */
const SYNC_DEF = { owner: 'kirana-cantik-creator', repo: 'ULAR-TANGGA', branch: 'main', path: 'data/kirana-ular-tangga.json', auto: false, last: '' };
const getSync = () => Object.assign({}, SYNC_DEF, store.get('sync', {}) || {});
const setSyncCfg = o => store.set('sync', o);
const getToken = () => String(store.get('ghtoken', '') || '');
const NUMKEYS = ['games', 'wins', 'correct', 'wrong', 'ladders', 'snakes', 'finishes', 'perfect', 'totalScore', 'bestStreak', 'gifts', 'teamWins', 'maxSize'];
const SYNC_SET_KEYS = ['theme', 'board', 'size', 'mode', 'count', 'difficulty', 'time', 'speed', 'questions', 'rules', 'players', 'pairing'];

function b64enc(str) { const bytes = new TextEncoder().encode(str); let bin = ''; for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192)); return btoa(bin); }
function b64dec(b64) { const bin = atob(String(b64).replace(/\s/g, '')); const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return new TextDecoder().decode(bytes); }

function syncSnapshot() {
  const base = new Map(buildDefaultBank().map(q => [q.id, q]));
  const cur = new Set(Q.map(q => q.id));
  const added = Q.filter(q => !base.has(q.id));
  const edited = Q.filter(q => base.has(q.id) && JSON.stringify(cleanQuestion(base.get(q.id))) !== JSON.stringify(q));
  const deleted = [...base.keys()].filter(id => !cur.has(id));
  const settings = {}; SYNC_SET_KEYS.forEach(k => { settings[k] = S[k]; });
  return { app: 'KIRANA MAIN ULAR TANGGA', version: VERSION, saved: new Date().toISOString(), questions: { added, edited, deleted }, boards: store.get('boards', []) || [], stats: ST, history: HIST, settings, favnames: getFavs() };
}
function mergeSnapshot(r) {
  if (!r || typeof r !== 'object') throw new Error('Isi file sinkron tidak valid');
  const rep = { q: 0, boards: 0, hist: 0 };
  if (r.questions) {
    const del = new Set(r.questions.deleted || []);
    Q = Q.filter(q => !del.has(q.id));
    const m = new Map(Q.map(q => [q.id, q]));
    [].concat(r.questions.edited || [], r.questions.added || []).forEach(x => { const c = cleanQuestion(x); if (!c) return; if (m.has(c.id)) Object.assign(m.get(c.id), c); else { Q.push(c); m.set(c.id, c); rep.q++; } });
    saveQ();
  }
  if (Array.isArray(r.boards)) {
    const lb = store.get('boards', []) || [];
    r.boards.forEach(b => { if (b && typeof b.id === 'string' && b.L && b.S && validBoard(b.L, b.S) && !lb.some(x => x.id === b.id)) { lb.push({ id: b.id, name: String(b.name || 'Papan').slice(0, 16), L: b.L, S: b.S }); rep.boards++; } });
    store.set('boards', lb.slice(0, 12)); refreshBoards();
  }
  if (r.stats && typeof r.stats === 'object') {
    NUMKEYS.forEach(k => { ST[k] = Math.max(+ST[k] || 0, +r.stats[k] || 0); });
    const rp = r.stats.players || {};
    Object.keys(rp).forEach(n => { const a = ST.players[n] = ST.players[n] || {}, b = rp[n] || {}; ['games', 'wins', 'score', 'correct', 'wrong', 'best'].forEach(k => { a[k] = Math.max(+a[k] || 0, +b[k] || 0); });
      ['cats', 'diffs'].forEach(g => { if (b[g] && typeof b[g] === 'object') { a[g] = a[g] || {}; Object.keys(b[g]).forEach(k => { const x = a[g][k] = a[g][k] || [0, 0], y = b[g][k] || []; x[0] = Math.max(x[0], +y[0] || 0); x[1] = Math.max(x[1], +y[1] || 0); }); } }); });
    ST.ach = Object.assign({}, r.stats.ach || {}, ST.ach || {});
    saveStats();
  }
  if (Array.isArray(r.history)) {
    const key = h => h.t + '|' + h.winner, have = new Set(HIST.map(key));
    r.history.forEach(h => { if (h && h.t && h.winner && !have.has(key(h))) { HIST.push(h); have.add(key(h)); rep.hist++; } });
    HIST.sort((a, b) => b.t - a.t); HIST = HIST.slice(0, 100); saveHist();
  }
  if (r.settings && typeof r.settings === 'object') {
    const s = r.settings;
    if (THEMES.some(t => t.id === s.theme)) S.theme = s.theme;
    if (BOARDS.some(b => b.id === s.board)) S.board = s.board;
    if (SIZES.includes(+s.size)) S.size = +s.size;
    if (MODES[s.mode]) S.mode = s.mode;
    if ([0, 1, 2].includes(+s.pairing)) S.pairing = +s.pairing;
    if (['cpu', '2', '3', '4'].includes(String(s.count))) S.count = String(s.count);
    if (['campuran', '1', '2', '3', '4'].includes(String(s.difficulty))) S.difficulty = String(s.difficulty);
    if (['lambat', 'normal', 'cepat'].includes(s.speed)) S.speed = s.speed;
    if (['wajib', 'opsional', 'mati'].includes(s.questions)) S.questions = s.questions;
    if ([0, 10, 20, 30, 60].includes(+s.time)) S.time = +s.time;
    if (s.rules && typeof s.rules === 'object') Object.keys(S.rules).forEach(k => { if (typeof s.rules[k] === 'boolean') S.rules[k] = s.rules[k]; });
    if (Array.isArray(s.players)) s.players.slice(0, 4).forEach((p, i) => { if (p && typeof p.name === 'string') S.players[i] = { name: p.name.slice(0, 16), avatar: AVATARS.includes(p.avatar) ? p.avatar : S.players[i].avatar, color: COLORS.includes(p.color) ? p.color : S.players[i].color }; });
    saveSettings(); applyTheme(S.theme);
  }
  if (Array.isArray(r.favnames)) rememberNames(r.favnames);
  return rep;
}

function syncErr(r, what) {
  const s = r.status, msg = r.json && r.json.message ? ' (' + r.json.message + ')' : '';
  if (s === 401) return new Error('Token ditolak/kedaluwarsa. Buat token baru.' + msg);
  if (s === 403) return new Error('Token tidak punya izin atau batas GitHub tercapai.' + msg);
  if (s === 404) return new Error(what + ' tidak ditemukan. Cek pemilik, nama repo, dan izin token (Contents: Read and write).');
  if (s === 409 || s === 422) return new Error('Data di GitHub berubah. Coba lagi.' + msg);
  return new Error('GitHub membalas ' + s + msg);
}
async function ghCall(cfg, token, method, apiPath, body) {
  let r;
  try {
    r = await fetch('https://api.github.com' + apiPath, { method, cache: 'no-store', headers: Object.assign({ Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token, 'X-GitHub-Api-Version': '2022-11-28' }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
  } catch (e) { throw new Error('Tidak bisa terhubung ke GitHub. Periksa internet.'); }
  let json = null; try { json = await r.json(); } catch (e) { }
  return { status: r.status, ok: r.ok, json };
}
const filePath = cfg => '/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo) + '/contents/' + cfg.path.split('/').map(encodeURIComponent).join('/');
function needCfg() {
  const cfg = getSync(), token = getToken();
  if (!token) throw new Error('Isi token GitHub dulu.');
  if (!cfg.owner.trim() || !cfg.repo.trim() || !cfg.path.trim()) throw new Error('Lengkapi pemilik, repo, dan nama file.');
  return { cfg, token };
}
async function syncTest() {
  const { cfg, token } = needCfg();
  const r = await ghCall(cfg, token, 'GET', '/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo));
  if (!r.ok) throw syncErr(r, 'Repo');
  const push = r.json && r.json.permissions ? (r.json.permissions.push ? ' · izin tulis ✅' : ' · ⚠️ tidak ada izin tulis') : '';
  return `Terhubung ke ${r.json.full_name} (${r.json.private ? 'privat' : 'publik'})${push}`;
}
async function syncPush() {
  const { cfg, token } = needCfg();
  const text = JSON.stringify(syncSnapshot());
  for (let attempt = 0; attempt < 2; attempt++) {
    const g = await ghCall(cfg, token, 'GET', filePath(cfg) + '?ref=' + encodeURIComponent(cfg.branch));
    if (!g.ok && g.status !== 404) throw syncErr(g, 'Repo');
    const sha = g.ok && g.json ? g.json.sha : undefined;
    const p = await ghCall(cfg, token, 'PUT', filePath(cfg), Object.assign({ message: 'Sinkron KIRANA MAIN ULAR TANGGA ' + new Date().toISOString().slice(0, 16).replace('T', ' '), content: b64enc(text), branch: cfg.branch }, sha ? { sha } : {}));
    if (p.ok) { cfg.last = new Date().toISOString(); setSyncCfg(cfg); return Math.round(text.length / 1024); }
    if (!(p.status === 409 || p.status === 422) || attempt) throw syncErr(p, 'Repo atau cabang');
  }
}
async function syncPull() {
  const { cfg, token } = needCfg();
  const g = await ghCall(cfg, token, 'GET', filePath(cfg) + '?ref=' + encodeURIComponent(cfg.branch));
  if (g.status === 404) throw new Error('File sinkron belum ada di GitHub. Tekan "Simpan ke GitHub" dulu dari perangkat yang datanya lengkap.');
  if (!g.ok) throw syncErr(g, 'File');
  let text = '';
  if (g.json && g.json.content) text = b64dec(g.json.content);
  else if (g.json && g.json.download_url) { try { text = await (await fetch(g.json.download_url + '?t=' + Date.now(), { cache: 'no-store' })).text(); } catch (e) { throw new Error('Gagal mengunduh file sinkron.'); } }
  let data; try { data = JSON.parse(text); } catch (e) { throw new Error('File sinkron di GitHub rusak (bukan JSON).'); }
  const rep = mergeSnapshot(data);
  cfg.last = new Date().toISOString(); setSyncCfg(cfg);
  return rep;
}
function autoSync() {
  try {
    const cfg = getSync(); if (!(cfg.auto && getToken())) return;
    syncPush().then(() => toast('☁️ Tersinkron ke GitHub', 1800)).catch(e => toast('☁️ Sinkron gagal: ' + e.message, 3500));
  } catch (e) { }
}

function setSyncStatus(msg, kind) { const el = $('#syncStatus'); if (!el) return; el.className = 'syncstat ' + (kind || ''); el.textContent = msg; }
function renderSync() {
  const c = getSync(), hasTok = !!getToken();
  const last = c.last ? new Date(c.last).toLocaleString('id-ID') : 'belum pernah';
  $('#b-sync').innerHTML = `<div class="card"><h3>☁️ Sinkron ke GitHub</h3>
    <p>Simpan soal buatan sendiri, papan buatan sendiri, statistik, riwayat, dan pengaturan ke file di repo GitHub-mu, lalu ambil lagi di HP lain.</p>
    <label class="f">Pemilik (akun GitHub)<input type="text" data-sync="owner" value="${esc(c.owner)}" autocapitalize="off" autocomplete="off"></label>
    <label class="f">Nama repo<input type="text" data-sync="repo" value="${esc(c.repo)}" autocapitalize="off" autocomplete="off"></label>
    <div class="grid2"><label class="f">Cabang<input type="text" data-sync="branch" value="${esc(c.branch)}" autocapitalize="off" autocomplete="off"></label>
    <label class="f">File data<input type="text" data-sync="path" value="${esc(c.path)}" autocapitalize="off" autocomplete="off"></label></div>
    <label class="f">Token GitHub ${hasTok ? '<b style="color:#1a9a4a">(tersimpan ✅)</b>' : ''}<input type="password" id="syncToken" placeholder="${hasTok ? 'Kosongkan jika tidak diganti' : 'github_pat_...'}" autocomplete="off" autocapitalize="off"></label>
    <div class="setrow"><div class="t">Sinkron otomatis<small>Simpan ke GitHub setiap permainan selesai</small></div>${sw('auto', c.auto, 'syncauto')}</div>
    <div class="grid2"><button class="btn blue small" data-sact="test">🔌 Tes Koneksi</button><button class="btn green small" data-sact="push">⬆️ Simpan ke GitHub</button>
    <button class="btn purple small" data-sact="pull">⬇️ Ambil dari GitHub</button><button class="btn red small" data-sact="deltoken">🗑️ Hapus Token</button></div>
    <div id="syncStatus" class="syncstat">Terakhir sinkron: ${esc(last)}</div></div>
    <div class="card"><h3>🔑 Cara membuat token</h3><ol class="steps"><li>Di GitHub: <b>Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token</b>.</li>
    <li><b>Repository access</b>: pilih <b>Only select repositories</b> lalu pilih repo game ini.</li>
    <li><b>Permissions → Repository → Contents</b>: pilih <b>Read and write</b>.</li><li>Buat token, salin, tempel di kolom Token di atas.</li></ol></div>
    <div class="card"><h3>🔒 Penting</h3><p>Token disimpan hanya di perangkat ini dan tidak ikut tersimpan ke file sinkron. Jangan bagikan token. Repo GitHub Pages biasanya <b>publik</b>, jadi nama pemain, skor, dan soal di file sinkron bisa dilihat orang lain.</p><p>Saat <b>Ambil</b>: soal, papan, dan riwayat digabung; statistik memakai nilai terbesar; pengaturan pemain/tema ikut dari GitHub.</p></div>`;
}
document.addEventListener('input', e => {
  const t = e.target; if (!t.dataset || !t.dataset.sync) return;
  const c = getSync(); c[t.dataset.sync] = t.value.trim(); setSyncCfg(c);
});
document.addEventListener('change', e => {
  const t = e.target; if (!t.dataset) return;
  if (t.dataset.syncauto) { const c = getSync(); c.auto = t.checked; setSyncCfg(c); toast('Tersimpan ✅', 900); }
  if (t.id === 'syncToken' && t.value.trim()) { store.set('ghtoken', t.value.trim()); t.value = ''; toast('Token tersimpan di perangkat ini', 1500); renderSync(); }
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-sact]'); if (!b) return;
  const tk = $('#syncToken'); if (tk && tk.value.trim()) { store.set('ghtoken', tk.value.trim()); tk.value = ''; }
  const act = b.dataset.sact; sfx('click');
  if (act === 'deltoken') { store.del('ghtoken'); toast('Token dihapus', 1400); renderSync(); return; }
  const btns = $$('[data-sact]'); btns.forEach(x => { x.disabled = true; });
  try {
    if (act === 'test') { setSyncStatus('Menghubungi GitHub...', ''); setSyncStatus('✅ ' + await syncTest(), 'ok'); }
    if (act === 'push') {
      if (!(await confirmBox('Simpan data perangkat ini ke GitHub? File sinkron di GitHub akan diganti.', { yes: 'Simpan' }))) return;
      setSyncStatus('Menyimpan ke GitHub...', ''); const kb = await syncPush(); setSyncStatus('✅ Tersimpan ke GitHub (' + kb + ' KB). ' + new Date().toLocaleString('id-ID'), 'ok');
    }
    if (act === 'pull') {
      if (!(await confirmBox('Ambil data dari GitHub dan gabungkan dengan data di perangkat ini?', { yes: 'Ambil' }))) return;
      setSyncStatus('Mengambil dari GitHub...', ''); const r = await syncPull();
      setSyncStatus(`✅ Selesai digabung: ${r.q} soal baru, ${r.boards} papan baru, ${r.hist} riwayat baru. ` + new Date().toLocaleString('id-ID'), 'ok');
    }
  } catch (err) { setSyncStatus('❌ ' + (err && err.message ? err.message : 'Gagal'), 'bad'); }
  finally { $$('[data-sact]').forEach(x => { x.disabled = false; }); }
});

/* ---------- navigasi ---------- */
let curScreen = 'splash';
const MENU = [
  { t: 'MULAI BERMAIN', ic: '▶️', c: 'pink main', act: 'start' },
  { t: 'Pilih Jumlah Pemain', ic: '👥', c: 'purple', go: 'players' },
  { t: 'Pengaturan Pemain', ic: '🧑‍🎤', c: 'green', go: 'pset' },
  { t: 'Pilih Mode Game', ic: '🎮', c: 'orange', go: 'mode' },
  { t: 'Pilih Model Papan', ic: '🗺️', c: 'green', go: 'boards' },
  { t: 'Pilih Tema', ic: '🎨', c: 'blue', go: 'theme' },
  { t: 'Pengelola Soal', ic: '📝', c: 'purple', go: 'editor' },
  { t: 'Sinkron GitHub', ic: '☁️', c: 'blue', go: 'sync' },
  { t: 'Statistik', ic: '📊', c: 'green', go: 'stats' },
  { t: 'Laporan Belajar', ic: '📈', c: 'blue', go: 'report' },
  { t: 'Papan Peringkat', ic: '🏆', c: 'gold', go: 'board' },
  { t: 'Pengaturan', ic: '⚙️', c: 'blue', go: 'settings' },
  { t: 'Petunjuk Permainan', ic: '📖', c: 'orange', go: 'help' },
  { t: 'Informasi Game', ic: 'ℹ️', c: 'pink', go: 'info' },
  { t: 'Bagikan ke WhatsApp', ic: '💬', c: 'green', href: true }
];
const RENDER = { report: renderReport, sync: renderSync, menu: renderMenu, players: renderPlayersScreen, pset: renderPset, mode: renderModeScreen, boards: renderBoardsScreen, bedit: renderBoardEditor, theme: renderThemeScreen, editor: renderEditor, stats: renderStats, board: renderBoardScreen, settings: renderSettings, help: renderHelp, info: renderInfo };
function showScreen(id, noPush) {
  $$('.screen').forEach(s => s.classList.toggle('on', s.id === 's-' + id));
  curScreen = id;
  if (RENDER[id]) RENDER[id]();
  window.scrollTo(0, 0);
  if (!noPush) { try { history.pushState({ s: id }, ''); } catch (e) { } }
}
async function exitGame() {
  if (!G) { showScreen('menu'); return; }
  if (G.over) { G = null; closeAllModals(); showScreen('menu'); return; }
  if (await confirmBox('Keluar ke menu? Permainan ini sudah tersimpan dan bisa dilanjutkan dari menu utama.', { yes: 'Keluar' })) { G = null; closeAllModals(); showScreen('menu'); }
}
window.addEventListener('popstate', e => {
  if (curScreen === 'game' && G && !G.over) { try { history.pushState({ s: 'game' }, ''); } catch (er) { } exitGame(); return; }
  if (curScreen === 'game') { G = null; closeAllModals(); }
  const s = (e.state && e.state.s) || 'menu';
  showScreen(s === 'game' || s === 'splash' ? 'menu' : s, true);
});

/* ---------- menu utama ---------- */
function countLabel() { return S.count === 'cpu' ? '1 pemain vs komputer' : S.count + ' pemain'; }
function renderMenu() {
  const sv = loadSavedGame();
  $('#menuGrid').innerHTML = (sv ? [{ t: 'LANJUTKAN PERMAINAN', ic: '⏯️', c: 'gold main', act: 'resume' }] : []).concat(MENU).map(m => m.href
    ? `<a class="btn ${m.c}" href="${esc(waLink())}" target="_blank" rel="noopener"><span class="ic">${m.ic}</span><span>${esc(m.t)}</span></a>`
    : `<button class="btn ${m.c}" ${m.go ? `data-go="${m.go}"` : `data-act="${m.act}"`}><span class="ic">${m.ic}</span><span>${esc(m.t)}</span></button>`).join('');
  $('#menuSummary').innerHTML = `Mode: <b>${MODES[S.mode].icon} ${esc(MODES[S.mode].name)}</b><br>Papan: <b>${boardById(S.board).icon} ${esc(boardById(S.board).name)}${+S.size > 100 ? ' · ' + S.size + ' kotak' : ''}</b><br>Pemain: <b>${esc(countLabel())}</b><br>Tema: <b>${themeById(S.theme).icon} ${esc(themeById(S.theme).name)}</b><br>Soal: <b>${Q.length}</b> · Pertanyaan: <b>${{ wajib: 'wajib', opsional: 'opsional', mati: 'mati' }[S.questions]}</b>${sv ? `<br>⏯️ Tersimpan: <b>${esc(sv.players.map(p => p.name).join(', '))}</b>` : ''}`;
}

/* ---------- jumlah pemain ---------- */
function renderPlayersScreen() {
  const opts = [['cpu', '🤖', '1 Pemain', 'melawan komputer'], ['2', '👫', '2 Pemain', 'bermain bergantian'], ['3', '👨‍👩‍👧', '3 Pemain', 'seru bertiga'], ['4', '👨‍👩‍👧‍👦', '4 Pemain', 'maksimal 4 pemain']];
  $('#b-players').innerHTML = `<div class="card"><h3>Berapa orang yang main?</h3><div class="grid2">${opts.map(o => `<div class="choice${S.count === o[0] ? ' sel' : ''}" data-act="set-count" data-v="${o[0]}"><span class="ic">${o[1]}</span>${o[2]}<small>${o[3]}</small></div>`).join('')}</div></div>
    <div class="card"><button class="btn gold big" data-act="family">👨‍👩‍👧‍👦 Pemain Keluarga<br><small>${FAMILY.map(p => esc(p.name)).join(' · ')}</small></button></div>
    <div class="row"><button class="btn purple" data-go="pset" style="flex:1">🧑‍🎤 Atur Pemain</button><button class="btn pink" data-act="start" style="flex:1">▶ MULAI</button></div>`;
}

/* ---------- pengaturan pemain ---------- */
function activeCount() { return S.count === 'cpu' ? 1 : parseInt(S.count, 10); }
function renderPset() {
  const n = activeCount();
  let h = S.count === 'cpu' || S.mode === 'komputer' ? `<div class="card"><p>🤖 Lawanmu adalah <b>Komputer</b>. Atur pemain 1 di bawah ini.</p></div>` : '';
  const show = (S.count === 'cpu' || S.mode === 'komputer') ? 1 : n;
  h = `<div class="card"><button class="btn gold big" data-act="family">👨‍👩‍👧‍👦 Pemain Keluarga<br><small>${FAMILY.map(p => esc(p.name)).join(' · ')}</small></button></div>` + h;
  const favs = getFavs();
  for (let i = 0; i < show; i++) {
    const p = S.players[i];
    h += `<div class="card pset"><div class="hd"><span class="pdot" style="background:${esc(p.color)}">${esc(p.avatar)}</span>Pemain ${i + 1}</div>
      <label class="f">Nama<input type="text" maxlength="16" value="${esc(p.name)}" data-pname="${i}" placeholder="Nama pemain ${i + 1}"></label>
      <div class="favs">${favs.map(f => `<button class="chip fav${f === p.name ? ' on' : ''}" data-act="set-name" data-i="${i}" data-v="${esc(f)}">${esc(f)}</button>`).join('')}</div>
      <div>Avatar<div class="avs">${AVATARS.map(a => `<div class="av${a === p.avatar ? ' sel' : ''}" data-act="set-avatar" data-i="${i}" data-v="${a}">${a}</div>`).join('')}</div></div>
      <div>Warna pion<div class="swatches">${COLORS.map(c => `<div class="swatch${c === p.color ? ' sel' : ''}" style="background:${c}" data-act="set-color" data-i="${i}" data-v="${c}"></div>`).join('')}</div></div>
      <div class="row"><small>🏆 Menang: <b>${playerWins(p.name)}</b></small><small>⭐ Total skor: <b>${(ST.players[p.name] && ST.players[p.name].score) || 0}</b></small></div></div>`;
  }
  h += `<button class="btn pink big" data-act="start">▶ MULAI BERMAIN</button>`;
  $('#b-pset').innerHTML = h;
}

/* ---------- mode ---------- */
function renderModeScreen() {
  $('#b-mode').innerHTML = `<div class="card"><h3>Pilih mode permainan</h3><div class="grid2">${Object.keys(MODES).map(k => { const m = MODES[k]; return `<div class="choice${S.mode === k ? ' sel' : ''}" data-act="set-mode" data-v="${k}"><span class="ic">${m.icon}</span>${esc(m.name)}<small>${esc(m.desc)}</small></div>`; }).join('')}</div></div>
    ${S.mode === 'tim' ? pairingCard() : ''}${sizeCard()}
    <button class="btn pink big" data-act="start">▶ MULAI BERMAIN</button>`;
}
function pairingCard() {
  const n = S.players.map(p => esc(p.name));
  return `<div class="card"><h3>🤝 Susunan tim</h3><div class="pillrow">${PAIRINGS.map((pr, i) => `<button class="pill${S.pairing === i ? ' sel' : ''}" data-act="set-pairing" data-v="${i}">${n[pr[0][0]]} + ${n[pr[0][1]]} &nbsp;vs&nbsp; ${n[pr[1][0]]} + ${n[pr[1][1]]}</button>`).join('')}</div><small>Nama diambil dari Pengaturan Pemain. Tip: tombol Pemain Keluarga mengisi KIRANA, AYAH DENI, IBU RURIN, KEVIN.</small></div>`;
}

/* ---------- panjang papan ---------- */
function sizeCard() {
  const cur = validSize(S.size);
  return `<div class="card"><h3>📏 Panjang papan</h3><div class="pillrow">${SIZES.map(v => `<button class="pill${cur === v ? ' sel' : ''}" data-act="set-size" data-v="${v}">${v}</button>`).join('')}</div>
    <small>${cur === 100 ? 'Papan standar 100 kotak.' : `Papan panjang ${cur} kotak: pola model papan diulang tiap 100 kotak. Kira-kira ${Math.round(cur / 4)} lemparan per pemain; permainan tersimpan otomatis dan bisa dilanjutkan.`}</small></div>`;
}

/* ---------- model papan ---------- */
function boardPreview(m, cls = 'bprev') { // pratinjau selalu 100 kotak (10 baris)
  if (m.id === 'acak') return '<svg viewBox="0 0 100 100" class="bprev"><text x="50" y="66" font-size="50" text-anchor="middle">🎰</text></svg>';
  let g = '';
  Object.keys(m.L).forEach(k => {
    const a = cellVB(+k, 10), b = cellVB(m.L[k], 10);
    g += `<line x1="${a.x / 10}" y1="${a.y / 10}" x2="${b.x / 10}" y2="${b.y / 10}" stroke="#6b3f12" stroke-width="2.6" stroke-linecap="round"/><line x1="${a.x / 10}" y1="${a.y / 10}" x2="${b.x / 10}" y2="${b.y / 10}" stroke="#f3c07a" stroke-width="1.2" stroke-linecap="round"/>`;
  });
  Object.keys(m.S).forEach((k, i) => {
    const h = cellVB(+k, 10), t = cellVB(m.S[k], 10), sg = i % 2 ? 1 : -1;
    const cx = (h.x + t.x) / 20 + (h.y - t.y) / 20 * .35 * sg, cy = (h.y + t.y) / 20 + (t.x - h.x) / 20 * .35 * sg;
    g += `<path d="M${h.x / 10} ${h.y / 10} Q${cx} ${cy} ${t.x / 10} ${t.y / 10}" fill="none" stroke="${SNAKE_COLORS[i % SNAKE_COLORS.length]}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${h.x / 10}" cy="${h.y / 10}" r="2.8" fill="#e8264f"/>`;
  });
  return `<svg viewBox="0 0 100 100" class="${cls}">${g}</svg>`;
}
function renderBoardsScreen() {
  $('#b-boards').innerHTML = `${sizeCard()}<button class="btn purple big" data-act="be-new">🛠️ Buat Papan Sendiri</button>
    <div class="card"><h3>Pilih model papan</h3><div class="grid2">${BOARDS.map(m => `<div class="choice bcard${S.board === m.id ? ' sel' : ''}" data-act="set-board" data-v="${esc(m.id)}">${boardPreview(m)}<b>${m.icon} ${esc(m.name)}</b><small>${esc(m.desc)}</small><small>${m.id === 'acak' ? '🪜 ? · 🐍 ?' : `🪜 ${Object.keys(m.L).length} · 🐍 ${Object.keys(m.S).length}`}</small>${m.custom ? `<div class="row" style="justify-content:center;margin-top:6px"><button class="btn small blue" data-act="edit-board" data-id="${esc(m.id)}" aria-label="Edit papan">✏️</button><button class="btn small red" data-act="del-board" data-id="${esc(m.id)}" aria-label="Hapus papan">🗑️</button></div>` : ''}</div>`).join('')}</div></div>
    <button class="btn pink big" data-act="start">▶ MULAI BERMAIN</button>`;
}

/* ---------- editor papan buatan sendiri ---------- */
let BE = { id: null, name: '', L: {}, S: {}, tool: 'ladder', pending: null };
const rowOf = n => Math.floor((n - 1) / 10);
const beUsed = n => Object.keys(BE.L).some(k => +k === n || BE.L[k] === n) || Object.keys(BE.S).some(k => +k === n || BE.S[k] === n);
const beRole = n => (Object.keys(BE.L).some(k => +k === n || BE.L[k] === n) ? 'ld' : (Object.keys(BE.S).some(k => +k === n || BE.S[k] === n) ? 'sn' : ''));
function renderBoardEditor() {
  let cells = '';
  for (let r = 0; r < 10; r++) {
    const row = 9 - r;
    for (let c = 0; c < 10; c++) {
      const n = row * 10 + (row % 2 === 0 ? c + 1 : 10 - c);
      cells += `<button class="becell n${n % 6} ${BE.pending === n ? 'pend' : beRole(n)}" data-act="be-cell" data-n="${n}" aria-label="Kotak ${n}">${n}</button>`;
    }
  }
  const hint = BE.tool === 'del' ? 'Ketuk ujung tangga atau ular yang ingin dihapus.'
    : BE.tool === 'ladder' ? (BE.pending ? `Sekarang ketuk kotak ATAS tempat tangga berakhir (lebih besar dari ${BE.pending}).` : 'Ketuk kotak BAWAH tempat tangga dimulai.')
      : (BE.pending ? `Sekarang ketuk kotak EKOR ular (lebih kecil dari ${BE.pending}).` : 'Ketuk kotak KEPALA ular (bagian atas).');
  $('#b-bedit').innerHTML = `<div class="card"><label class="f">Nama papan<input type="text" id="beName" maxlength="16" placeholder="Contoh: Papan Seru Kirana" value="${esc(BE.name)}"></label>
    <div class="pillrow" style="margin:10px 0 6px">${[['ladder', '🪜 Tangga'], ['snake', '🐍 Ular'], ['del', '🗑️ Hapus']].map(([k, l]) => `<span class="pill${BE.tool === k ? ' sel' : ''}" data-act="be-tool" data-v="${k}">${l}</span>`).join('')}</div>
    <p style="margin:4px 0;min-height:2.6em">${esc(hint)}</p>
    <div class="bewrap"><div class="begrid">${cells}</div>${boardPreview({ id: 'x', L: BE.L, S: BE.S }, 'beover')}</div>
    <p style="margin:4px 0">🪜 ${Object.keys(BE.L).length}/20 · 🐍 ${Object.keys(BE.S).length}/20</p>
    <div class="grid2"><button class="btn orange small" data-act="be-random">🎰 Isi Acak</button><button class="btn orange small" data-act="be-clear">🧹 Kosongkan</button></div></div>
    <button class="btn pink big" data-act="be-save">💾 Simpan Papan</button>`;
}
function beTap(n) {
  const nl = Object.keys(BE.L).length, ns = Object.keys(BE.S).length;
  if (BE.tool === 'del') {
    let hit = false;
    for (const k in BE.L) { if (+k === n || BE.L[k] === n) { delete BE.L[k]; hit = true; break; } }
    if (!hit) for (const k in BE.S) { if (+k === n || BE.S[k] === n) { delete BE.S[k]; hit = true; break; } }
    if (!hit) toast('Tidak ada tangga atau ular di kotak ini');
    BE.pending = null; renderBoardEditor(); return;
  }
  if (n === 100) { toast('Kotak 100 adalah garis finis, tidak boleh dipakai'); return; }
  if (BE.pending === n) { BE.pending = null; renderBoardEditor(); return; }
  if (beUsed(n)) { toast('Kotak ini sudah dipakai'); return; }
  if (BE.pending == null) {
    if (BE.tool === 'ladder' && nl >= 20) { toast('Maksimal 20 tangga'); return; }
    if (BE.tool === 'snake' && ns >= 20) { toast('Maksimal 20 ular'); return; }
    BE.pending = n; renderBoardEditor(); return;
  }
  const a = BE.pending;
  if (rowOf(a) === rowOf(n)) { toast('Pilih kotak di baris yang berbeda'); return; }
  if (BE.tool === 'ladder') { if (n <= a) { toast('Tangga harus naik ke kotak yang lebih besar'); return; } BE.L[a] = n; }
  else { if (n >= a) { toast('Ekor ular harus di kotak yang lebih kecil dari kepalanya'); return; } if (n < 2) { toast('Ekor ular tidak boleh di kotak 1'); return; } BE.S[a] = n; }
  if (!validBoard(BE.L, BE.S)) { delete BE.L[a]; delete BE.S[a]; toast('Susunan tidak valid'); }
  BE.pending = null; renderBoardEditor();
}

/* ---------- tema ---------- */
function renderThemeScreen() {
  $('#b-theme').innerHTML = `<div class="themegrid">${THEMES.map(t => `<div class="tcard${S.theme === t.id ? ' sel' : ''}" data-act="set-theme" data-v="${t.id}" style="background:${t.bg}"><b>${t.icon} ${esc(t.name)}</b><div class="mini">${t.cells.map(c => `<i style="background:${c}"></i>`).join('')}</div></div>`).join('')}</div>
    <p class="card" style="margin:0">Tema bisa diganti kapan saja, juga saat bermain lewat tombol 🎨.</p>`;
}

/* ---------- pengaturan ---------- */
function sw(key, on, kind) { return `<label class="sw"><input type="checkbox" ${on ? 'checked' : ''} data-${kind}="${key}"><i></i></label>`; }
function sel(key, val, items) { return `<select data-set="${key}">${items.map(([v, l]) => `<option value="${v}"${String(val) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`; }
function renderSettings() {
  $('#b-settings').innerHTML = `<div class="card"><h3>🎓 Pertanyaan</h3>
    <div class="setrow"><div class="t">Pertanyaan matematika<small>Jika dimatikan, jadi ular tangga biasa</small></div>${sel('questions', S.questions, [['wajib', 'Wajib dijawab'], ['opsional', 'Opsional'], ['mati', 'Dimatikan']])}</div>
    <div class="setrow"><div class="t">Tingkat kesulitan</div>${sel('difficulty', S.difficulty, [['1', 'Sangat mudah'], ['2', 'Mudah'], ['3', 'Sedang'], ['4', 'Sulit'], ['campuran', 'Campuran']])}</div>
    <div class="setrow"><div class="t">Batas waktu menjawab</div>${sel('time', S.time, [[0, 'Tanpa batas'], [10, '10 detik'], [20, '20 detik'], [30, '30 detik'], [60, '60 detik']])}</div></div>
    <div class="card"><h3>🔊 Suara &amp; tampilan</h3>
    <div class="setrow"><div class="t">Musik latar</div>${sw('music', S.music, 'tog')}</div>
    <div class="setrow"><div class="t">Efek suara</div>${sw('sound', S.sound, 'tog')}</div>
    <div class="setrow"><div class="t">Model papan</div>${sel('board', S.board, BOARDS.map(b => [b.id, b.icon + ' ' + b.name]))}</div>
    <div class="setrow"><div class="t">Panjang papan<small>Papan panjang memakai pola yang sama berulang</small></div>${sel('size', S.size, SIZES.map(v => [v, v + ' kotak']))}</div>
    <div class="setrow"><div class="t">Tema</div>${sel('theme', S.theme, THEMES.map(t => [t.id, t.icon + ' ' + t.name]))}</div>
    <div class="setrow"><div class="t">Kecepatan animasi<small>Dadu &amp; pion</small></div>${sel('speed', S.speed, [['lambat', 'Lambat'], ['normal', 'Normal'], ['cepat', 'Cepat']])}</div></div>
    <div class="card"><h3>📜 Aturan permainan</h3>
    <div class="setrow"><div class="t">Angka 6 = giliran lagi</div>${sw('six', S.rules.six, 'rule')}</div>
    <div class="setrow"><div class="t">Harus pas di kotak terakhir<small>Jika lebih, pion tidak maju</small></div>${sw('exact', S.rules.exact, 'rule')}</div>
    <div class="setrow"><div class="t">Kelebihan angka: diam di tempat<small>Mati = memantul mundur (bisa kena ular dekat finis)</small></div>${sw('stay', S.rules.stay, 'rule')}</div>
    <div class="setrow"><div class="t">Jawab benar = selamat dari ular</div>${sw('snakeSave', S.rules.snakeSave, 'rule')}</div>
    <div class="setrow"><div class="t">Jawab salah = gagal naik tangga</div>${sw('ladderFail', S.rules.ladderFail, 'rule')}</div></div>
    <div class="card"><h3>🧹 Data</h3><div class="grid2">
    <button class="btn orange small" data-act="reset-settings">↩️ Reset Pengaturan</button>
    <button class="btn orange small" data-act="clear-stats">🗑️ Hapus Statistik</button>
    <button class="btn orange small" data-act="clear-hist">🗑️ Hapus Riwayat</button>
    <button class="btn red small" data-act="clear-all">⚠️ Hapus Semua Data</button></div></div>`;
}

/* ---------- laporan belajar ---------- */
const RP = { name: '' };
function renderReport() {
  const tot = n => { const o = ST.players[n] || {}; return (o.correct || 0) + (o.wrong || 0); };
  const names = Object.keys(ST.players).filter(n => tot(n) > 0).sort((a, b) => tot(b) - tot(a));
  if (!names.length) { $('#b-report').innerHTML = '<div class="card"><h3>📈 Laporan Belajar</h3><p>Belum ada data. Mainkan permainan dengan pertanyaan, lalu laporan tiap pemain muncul di sini.</p></div>'; return; }
  if (!names.includes(RP.name)) RP.name = names[0];
  const o = ST.players[RP.name], c = o.correct || 0, w = o.wrong || 0, cats = o.cats || {}, diffs = o.diffs || {};
  const pct = (a, b) => (a + b) ? Math.round(a / (a + b) * 100) : null;
  const rows = Object.keys(CATS).map(k => { const [a, b] = cats[k] || [0, 0]; return { k, a, b, n: a + b, p: pct(a, b) }; }).filter(r => r.n > 0);
  const weak = rows.filter(r => r.n >= 3 && r.p < 80).sort((x, y) => x.p - y.p || y.n - x.n).slice(0, 3);
  const strong = rows.filter(r => r.n >= 3 && r.p >= 80).sort((x, y) => y.p - x.p || y.n - x.n).slice(0, 2);
  const bar = (label, a, b) => { const p = pct(a, b); return `<div class="rrow"><div class="rl"><span>${esc(label)}</span><b>${p === null ? '-' : p + '%'}</b><small>${a}✅ ${b}❌</small></div><div class="rbar"><i class="rfill ${p === null ? '' : p >= 80 ? 'g' : p >= 50 ? 'y' : 'r'}" style="width:${p || 0}%"></i></div></div>`; };
  $('#b-report').innerHTML = `<div class="card"><h3>📈 Laporan Belajar</h3><div class="pillrow">${names.map(n => `<button class="pill${n === RP.name ? ' sel' : ''}" data-act="rp-pick" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>
    <div class="card"><div class="grid3"><div class="tile"><b>${c + w}</b><small>Soal dijawab</small></div><div class="tile"><b>${acc(c, w)}</b><small>Ketepatan</small></div><div class="tile"><b>${o.best || 0}</b><small>Beruntun terbaik</small></div></div></div>
    ${rows.length ? `<div class="card"><h3>🎯 Perlu dilatih</h3>${weak.length ? weak.map(r => `<p>• <b>${esc(CATS[r.k])}</b>: ${r.p}% benar (${r.n} soal). Perbanyak latihan jenis soal ini.</p>`).join('') : '<p>Tidak ada kategori yang lemah. Bagus! 🎉</p>'}${strong.length ? `<h3 style="margin-top:10px">💪 Paling kuat</h3>${strong.map(r => `<p>• <b>${esc(CATS[r.k])}</b>: ${r.p}% benar (${r.n} soal)</p>`).join('')}` : ''}</div>
    <div class="card"><h3>📚 Per kategori</h3>${rows.sort((x, y) => (x.p - y.p) || (y.n - x.n)).map(r => bar(CATS[r.k], r.a, r.b)).join('')}</div>
    <div class="card"><h3>🎚️ Per tingkat kesulitan</h3>${[1, 2, 3, 4].filter(d => diffs[d]).map(d => bar(DIFFS[d], diffs[d][0], diffs[d][1])).join('') || '<p>-</p>'}</div>` : '<div class="card"><p>Rincian per kategori mulai dicatat sejak versi 1.4. Mainkan beberapa permainan lagi.</p></div>'}`;
}

/* ---------- statistik ---------- */
const acc = (c, w) => (c + w) ? Math.round(c / (c + w) * 100) + '%' : '-';
const fmtDate = t => { try { return new Date(t).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
function renderStats() {
  const names = Object.keys(ST.players);
  $('#b-stats').innerHTML = `<div class="grid4" style="grid-template-columns:repeat(2,1fr)">
    <div class="stat"><b>${ST.games}</b><span>Total permainan</span></div><div class="stat"><b>${ST.wins}</b><span>Total kemenangan</span></div>
    <div class="stat"><b>${ST.correct}</b><span>Jawaban benar</span></div><div class="stat"><b>${ST.wrong}</b><span>Jawaban salah</span></div>
    <div class="stat"><b>${acc(ST.correct, ST.wrong)}</b><span>Akurasi jawaban</span></div><div class="stat"><b>${ST.totalScore}</b><span>Total skor</span></div>
    <div class="stat"><b>${ST.ladders}</b><span>Tangga dinaiki 🪜</span></div><div class="stat"><b>${ST.snakes}</b><span>Digigit ular 🐍</span></div></div>
    <div class="card"><h3>👤 Statistik Pemain</h3>${names.length ? `<table class="lb"><tr><th></th><th>Nama</th><th>Main</th><th>Menang</th><th>Benar</th><th>Akurasi</th></tr>${names.map(n => { const o = ST.players[n]; return `<tr><td></td><td>${esc(n)}</td><td>${o.games || 0}</td><td>${o.wins || 0}</td><td>${o.correct || 0}</td><td>${acc(o.correct || 0, o.wrong || 0)}</td></tr>`; }).join('')}</table>` : '<p>Belum ada data. Ayo main dulu!</p>'}</div>
    <div class="card"><h3>🏅 Koleksi Medali</h3>${MEDALS.map(m => `<div class="medal${ST.wins >= m.need ? '' : ' lock'}"><span class="mi">${m.icon}</span><span>${esc(m.name)}<small>${m.need} kemenangan${ST.wins >= m.need ? ' ✓' : ' (' + ST.wins + '/' + m.need + ')'}</small></span></div>`).join('')}</div>
    <div class="card"><h3>🎖️ Achievement (${Object.keys(ST.ach).length}/${ACH.length})</h3>${ACH.map(a => `<div class="medal${ST.ach[a.id] ? '' : ' lock'}"><span class="mi">${a.icon}</span><span>${esc(a.name)}<small>${esc(a.desc)}</small></span></div>`).join('')}</div>
    <div class="card"><h3>🕒 Riwayat Permainan</h3>${HIST.length ? HIST.slice(0, 15).map(h => `<div class="rank"><span class="no">🏆</span><span><b>${esc(h.winner)}</b> menang<br><small>${esc((MODES[h.mode] || {}).name || h.mode)} · ${h.turns} lemparan · ${esc(h.players.map(p => p.name + ' ⭐' + p.score).join(', '))}<br>${fmtDate(h.t)}</small></span></div>`).join('') : '<p>Belum ada riwayat permainan.</p>'}</div>`;
}
function renderBoardScreen() {
  const list = Object.keys(ST.players).map(n => Object.assign({ name: n }, ST.players[n])).sort((a, b) => (b.wins || 0) - (a.wins || 0) || (b.score || 0) - (a.score || 0));
  $('#b-board').innerHTML = `<div class="card"><h3>Peringkat Pemain</h3>${list.length ? `<table class="lb"><tr><th>#</th><th>Nama</th><th>🏆 Menang</th><th>⭐ Skor</th><th>Akurasi</th></tr>${list.map((o, i) => `<tr><td>${['🥇', '🥈', '🥉'][i] || i + 1}</td><td>${esc(o.name)}</td><td>${o.wins || 0}</td><td>${o.score || 0}</td><td>${acc(o.correct || 0, o.wrong || 0)}</td></tr>`).join('')}</table>` : '<p>Belum ada peringkat. Mainkan satu permainan sampai selesai untuk masuk papan peringkat!</p>'}</div>
    <button class="btn pink big" data-act="start">▶ MULAI BERMAIN</button>`;
}

/* ---------- petunjuk & informasi ---------- */
function renderHelp() {
  const H = [
    ['🚀 Cara memulai permainan', '<ol><li>Di layar logo, tekan <b>MULAI</b>.</li><li>Di menu utama, tekan <b>MULAI BERMAIN</b>.</li><li>Atur jumlah pemain, mode, dan tema lebih dulu bila perlu.</li></ol>'],
    ['👥 Cara memilih pemain', '<p>Buka <b>Pilih Jumlah Pemain</b>: pilih 1 pemain vs komputer, 2, 3, atau 4 pemain. Lalu buka <b>Pengaturan Pemain</b> untuk mengisi nama, memilih avatar, dan warna pion.</p>'],
    ['🎲 Cara melempar dadu', '<p>Saat gilamu tiba, tekan tombol <b>LEMPAR DADU</b>. Dadu berputar dan angkanya (1–6) menentukan berapa kotak pionmu melangkah. Dapat angka 6 = lempar lagi (bisa dimatikan di Pengaturan).</p>'],
    ['❓ Cara menjawab pertanyaan', '<p>Saat pionmu berhenti di sebuah kotak, muncul soal matematika dengan 4 pilihan. Pilih jawaban A–D. Benar = poin dan efek bintang, salah = penjelasan jawaban. Dadu tidak bisa dilempar selama soal belum selesai.</p>'],
    ['🐍 Aturan ular', '<p>Jika pionmu berhenti di <b>kepala ular</b>, kamu meluncur turun ke ekornya. Ada aturan opsional: jawab benar agar selamat dari ular.</p>'],
    ['🪜 Aturan tangga', '<p>Jika pionmu berhenti di <b>kaki tangga</b>, kamu naik ke ujung atas tangga. Ada aturan opsional: jawab salah = gagal naik tangga.</p>'],
    ['🏆 Cara memenangkan permainan', '<p>Pemain pertama yang mencapai <b>kotak terakhir</b> (100, atau 200-1000 pada papan panjang) menang. Jika aturan "harus pas di kotak terakhir" aktif, angka dadu yang berlebih membuat pion memantul balik.</p>'],
    ['🗺️ Model papan', '<p>Buka <b>Pilih Model Papan</b> untuk memilih susunan ular dan tangga: Klasik, Tangga Banyak, Pemula, Waspada Ular, Ular Raja, Zig-Zag, Tanpa Ular, atau Acak (papan baru tiap permainan). Pilihanmu tersimpan.</p>'],
    ['💬 Cara membagikan game', '<p>Tekan <b>Bagikan ke WhatsApp</b> di menu utama atau di halaman Informasi Game, lalu pilih teman atau grup. Setelah menang, ada juga tombol untuk membagikan hasilmu.</p>'],
    ['⏯️ Cara melanjutkan permainan', '<p>Permainan tersimpan otomatis setiap giliran. Jika game ditutup di tengah jalan, buka lagi lalu tekan <b>LANJUTKAN PERMAINAN</b> di menu utama. Tombol ini hilang setelah permainan selesai.</p>'],
    ['🛠️ Cara membuat papan sendiri', '<p>Buka <b>Pilih Model Papan</b> lalu tekan <b>Buat Papan Sendiri</b>. Pilih alat 🪜 Tangga atau 🐍 Ular, lalu ketuk dua kotak: kotak bawah lalu atas untuk tangga, kepala lalu ekor untuk ular. Alat 🗑️ Hapus menghapus tangga atau ular. Beri nama, lalu Simpan.</p>'],
    ['🎨 Cara mengganti tema', '<p>Buka <b>Pilih Tema</b> di menu, atau tekan tombol 🎨 saat bermain. Tersedia 10 tema: Pelangi, Pink Cute, Galaxy, Hutan, Laut, Kartun, Candy, Dark Gaming, Klasik, Neon.</p>'],
    ['📏 Papan panjang', '<p>Di <b>Pilih Model Papan</b> atau <b>Pilih Mode Game</b> kamu bisa memilih panjang papan: 100, 200, 300, 500, atau 1000 kotak. Papan akan bergulir mengikuti pion. Permainan tersimpan otomatis, jadi bisa dilanjutkan nanti lewat tombol LANJUTKAN.</p>'],
    ['👨‍👩‍👧‍👦 Pemain Keluarga', '<p>Tekan <b>Pemain Keluarga</b> untuk langsung memilih 4 pemain: KIRANA, AYAH DENI, IBU RURIN, dan KEVIN. Di <b>Pengaturan Pemain</b>, ketuk nama di bawah kolom Nama untuk memakainya.</p>'],
    ['☁️ Sinkron GitHub', '<p>Buka <b>Sinkron GitHub</b> untuk menyimpan soal, papan, statistik, dan pengaturan ke repo GitHub, lalu mengambilnya di HP lain. Butuh token GitHub pribadi (petunjuk ada di halaman itu).</p>'],
    ['🤝 Duel Tim', '<p>Pilih mode <b>Duel Tim</b> (butuh 4 pemain). Pemain dibagi jadi 2 tim; tiap tim punya satu pion dan anggotanya bergantian melempar dadu dan menjawab. Susunan tim bisa dipilih di layar mode. Skor dan statistik tetap dicatat per orang.</p>'],
    ['🎁 Kotak Hadiah &amp; Lencana', '<p>Di papan panjang (200 kotak ke atas) ada kotak 🎁 yang memberi hadiah acak: +25 poin, giliran lagi, atau maju 3 kotak. Tiap kotak hadiah hanya bisa diambil sekali per permainan. Kumpulkan lencana seperti Beruntun 5/10/20, Penjelajah, dan Kompak! di halaman Statistik.</p>'],
    ['📈 Laporan Belajar', '<p>Menu <b>Laporan Belajar</b> menunjukkan ketepatan menjawab tiap orang per kategori soal dan per tingkat kesulitan, plus kategori yang perlu dilatih. Data mulai dicatat sejak versi 1.4.</p>'],
    ['📝 Cara mengedit soal', '<p>Buka <b>Pengelola Soal</b>. Tekan <b>Tambah</b> untuk soal baru, ✏️ untuk mengubah, 🗑️ untuk menghapus. Kamu bisa mengatur kategori, tingkat kesulitan, jawaban benar, pembahasan, dan nomor kotak 1–100. Tersedia juga cari soal, impor/ekspor JSON, dan reset soal bawaan. Semua tersimpan otomatis.</p>'],
    ['🔕 Cara mematikan pertanyaan', '<p>Buka <b>Pengaturan</b> → Pertanyaan matematika → pilih <b>Dimatikan</b>. Atau pilih <b>Mode Bebas</b>. Pilih <b>Opsional</b> bila soal boleh dilewati.</p>'],
    ['🎮 Penjelasan mode', Object.keys(MODES).map(k => `<p><b>${MODES[k].icon} ${esc(MODES[k].name)}</b>: ${esc(MODES[k].desc)}</p>`).join('')]
  ];
  $('#b-help').innerHTML = H.map((h, i) => `<details class="help"${i === 0 ? ' open' : ''}><summary>${h[0]}</summary>${h[1]}</details>`).join('');
}
function renderInfo() {
  $('#b-info').innerHTML = `<div class="card" style="text-align:center"><img src="assets/logo.png" alt="Logo" style="width:min(70%,260px);border-radius:14%;box-shadow:0 8px 22px rgba(0,0,0,.25)">
    <h3 style="font-size:1.3rem;margin-top:10px">KIRANA MAIN ULAR TANGGA</h3>
    <p>Permainan ular tangga edukasi yang menggabungkan hiburan, keberuntungan, dan pembelajaran matematika.</p>
    <p>Dibuat oleh:<br><b style="font-size:1.2rem;color:var(--a2)">KIRANA CANTIK</b></p>
    <p>Kritik dan saran:<br>WhatsApp <b>085604987866</b></p>
    <a class="btn green big" href="https://wa.me/6285604987866" target="_blank" rel="noopener" style="text-decoration:none">💬 HUBUNGI PEMBUAT</a></div>
    <div class="card" style="text-align:center"><h3>📣 Bagikan Game</h3><p>Ajak teman dan keluarga main bersama!</p><div class="row" style="justify-content:center"><a class="btn green" href="${esc(waLink())}" target="_blank" rel="noopener">💬 Kirim lewat WhatsApp</a><button class="btn blue" data-act="copy-link">🔗 Salin Tautan</button>${navigator.share ? '<button class="btn purple" data-act="share-native">📤 Bagikan Lainnya</button>' : ''}</div></div>
    <div class="card"><p>📦 Versi aplikasi: <b>${VERSION}</b></p><p>📶 Bisa dimainkan offline setelah berhasil dimuat.</p><p>💾 Semua data tersimpan di perangkatmu.</p></div>
    <div class="card" style="text-align:center"><img src="assets/logo-kirana-cantik.png" alt="Logo Kirana Cantik, pembuat aplikasi" style="width:150px;height:150px"><p><b>Pembuat: KIRANA CANTIK</b></p><small>&copy; 2026 KIRANA CANTIK. Seluruh hak dilindungi. Dilarang menyalin, menjual, atau menyebarkan ulang aplikasi, teks, foto, logo, dan maskot tanpa izin tertulis. Izin dan pertanyaan: WhatsApp 085604987866.</small></div>`;
}

/* ---------- pengelola soal ---------- */
const E = { q: '', cat: '', diff: '', cell: '', page: 0 };
const PAGE = 12;
function renderEditor() {
  $('#b-editor').innerHTML = `<div class="card"><div class="row sp"><h3 style="margin:0">Bank soal: <span id="qCount">${Q.length}</span></h3><button class="btn green small" data-act="q-add">➕ Tambah</button></div>
    <div class="formgrid" style="margin-top:8px"><input type="text" id="eq" placeholder="🔎 Cari soal..." value="${esc(E.q)}">
    <div class="grid3"><select id="ecat"><option value="">Semua kategori</option>${CAT_KEYS.map(k => `<option value="${k}"${E.cat === k ? ' selected' : ''}>${CATS[k]}</option>`).join('')}</select>
    <select id="ediff"><option value="">Semua level</option>${[1, 2, 3, 4].map(d => `<option value="${d}"${E.diff === String(d) ? ' selected' : ''}>${DIFFS[d]}</option>`).join('')}</select>
    <input type="number" id="ecell" min="1" max="100" placeholder="Kotak" value="${esc(E.cell)}"></div></div>
    <div class="row" style="margin-top:10px"><button class="btn blue small" data-act="q-export">📤 Ekspor JSON</button><button class="btn purple small" data-act="q-import">📥 Impor JSON</button><button class="btn orange small" data-act="q-reset">♻️ Reset Soal Bawaan</button></div></div>
    <div class="card"><div id="qlist"></div></div>`;
  renderQList();
}
function filteredQ() {
  const t = E.q.trim().toLowerCase(), cell = parseInt(E.cell, 10);
  return Q.filter(q => (!E.cat || q.cat === E.cat) && (!E.diff || q.diff === +E.diff) && (!(cell > 0) || q.cell === cell) && (!t || (q.text + ' ' + q.opts.join(' ') + ' ' + q.exp).toLowerCase().includes(t)))
    .sort((a, b) => (a.cell || 999) - (b.cell || 999) || a.diff - b.diff);
}
function renderQList() {
  const box = $('#qlist'); if (!box) return;
  const all = filteredQ(), pages = Math.max(1, Math.ceil(all.length / PAGE)); E.page = clamp(E.page, 0, pages - 1);
  const items = all.slice(E.page * PAGE, E.page * PAGE + PAGE);
  $('#qCount').textContent = Q.length;
  box.innerHTML = (items.length ? items.map(q => `<div class="qitem"><div class="qt"><span class="chip cell">${q.cell ? 'Kotak ' + q.cell : 'Semua kotak'}</span><span class="chip d${q.diff}">${esc(DIFFS[q.diff])}</span><span class="chip">${esc(CATS[q.cat])}</span><br>${esc(q.text)}<small>✔ ${esc(q.opts[q.ans])} &nbsp;|&nbsp; ${q.opts.map((o, i) => 'ABCD'[i] + '. ' + esc(o)).join('  ')}</small></div>
    <div style="display:flex;flex-direction:column;gap:6px"><button class="btn small blue" data-act="q-edit" data-id="${esc(q.id)}" aria-label="Edit">✏️</button><button class="btn small red" data-act="q-del" data-id="${esc(q.id)}" aria-label="Hapus">🗑️</button></div></div>`).join('') : '<p>Tidak ada soal yang cocok.</p>')
    + `<div class="pager" style="margin-top:10px"><button class="btn small ghost" data-act="q-prev"${E.page === 0 ? ' disabled' : ''}>◀</button><span>Hal ${E.page + 1} / ${pages} (${all.length} soal)</span><button class="btn small ghost" data-act="q-next"${E.page >= pages - 1 ? ' disabled' : ''}>▶</button></div>`;
}
function openQForm(q) {
  const isNew = !q; q = q || { cell: 0, cat: 'tambah', diff: 2, text: '', opts: ['', '', '', ''], ans: 0, exp: '' };
  const o = openModal(`<h3>${isNew ? '➕ Tambah Soal' : '✏️ Edit Soal'}</h3><div class="formgrid">
    <div class="grid3"><label class="f">Nomor kotak<input type="number" id="fCell" min="0" max="100" value="${q.cell}"><small>0 = semua kotak</small></label>
    <label class="f">Kategori<select id="fCat">${CAT_KEYS.map(k => `<option value="${k}"${q.cat === k ? ' selected' : ''}>${CATS[k]}</option>`).join('')}</select></label>
    <label class="f">Kesulitan<select id="fDiff">${[1, 2, 3, 4].map(d => `<option value="${d}"${q.diff === d ? ' selected' : ''}>${DIFFS[d]}</option>`).join('')}</select></label></div>
    <label class="f">Pertanyaan<textarea id="fText" maxlength="300" placeholder="Contoh: 5 + 5 = ?">${esc(q.text)}</textarea></label>
    <div>Pilihan jawaban (pilih bulatan untuk jawaban benar)${[0, 1, 2, 3].map(i => `<div class="opt-in" style="margin-top:6px"><input type="radio" name="fAns" value="${i}"${q.ans === i ? ' checked' : ''}><b>${'ABCD'[i]}</b><input type="text" class="fOpt" maxlength="80" value="${esc(q.opts[i])}" placeholder="Pilihan ${'ABCD'[i]}"></div>`).join('')}</div>
    <label class="f">Pembahasan (opsional)<textarea id="fExp" maxlength="500" placeholder="Penjelasan jawaban...">${esc(q.exp)}</textarea></label>
    <div class="err" id="fErr"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-f="cancel">Batal</button><button class="btn green" data-f="save">💾 Simpan</button></div></div>`);
  o.addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    if (b.dataset.f === 'cancel') { closeModal(o); return; }
    const sel = $('input[name=fAns]:checked', o);
    const nq = cleanQuestion({ id: isNew ? null : q.id, cell: $('#fCell', o).value, cat: $('#fCat', o).value, diff: $('#fDiff', o).value, text: $('#fText', o).value, opts: $$('.fOpt', o).map(i => i.value), ans: sel ? sel.value : 0, exp: $('#fExp', o).value }, isNew);
    if (!nq) { $('#fErr', o).textContent = 'Isi pertanyaan & keempat pilihan (harus berbeda), dan pilih jawaban benar.'; return; }
    if (isNew) Q.push(nq); else { const i = Q.findIndex(x => x.id === q.id); if (i >= 0) Q[i] = nq; else Q.push(nq); }
    saveQ(); closeModal(o); toast('Soal tersimpan ✅'); renderQList();
  });
}
function download(name, text) {
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); return true; } catch (e) { return false; }
}
function exportQ() {
  const json = JSON.stringify({ app: 'KIRANA MAIN ULAR TANGGA', version: VERSION, exported: new Date().toISOString(), questions: Q }, null, 2);
  const o = openModal(`<h3>📤 Ekspor Soal (${Q.length})</h3><p>Salin teks ini atau unduh sebagai file JSON.</p><textarea id="expTxt" readonly style="min-height:160px;font-size:.75rem">${esc(json)}</textarea>
    <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn ghost" data-x="close">Tutup</button><button class="btn blue" data-x="copy">📋 Salin</button><button class="btn green" data-x="dl">⬇️ Unduh</button></div>`);
  o.addEventListener('click', async e => {
    const b = e.target.closest('[data-x]'); if (!b) return;
    if (b.dataset.x === 'close') closeModal(o);
    if (b.dataset.x === 'dl') { const d = new Date(); toast(download(`kirana-soal-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`, json) ? 'File diunduh ✅' : 'Gagal mengunduh, gunakan Salin'); }
    if (b.dataset.x === 'copy') { const t = $('#expTxt', o); t.select(); let ok = false; try { await navigator.clipboard.writeText(json); ok = true; } catch (er) { try { ok = document.execCommand('copy'); } catch (e2) { } } toast(ok ? 'Tersalin ✅' : 'Tekan lama teks lalu pilih Salin'); }
  });
}
function importQ() {
  const o = openModal(`<h3>📥 Impor Soal</h3><p>Pilih file JSON atau tempel isinya.</p><input type="file" id="impFile" accept=".json,application/json,text/plain"><textarea id="impTxt" placeholder='{"questions":[...]}' style="margin-top:8px;min-height:120px;font-size:.75rem"></textarea>
    <div class="pillrow" style="margin-top:8px"><label class="pill sel" id="impA"><input type="radio" name="impMode" value="merge" checked style="display:none">Gabungkan</label><label class="pill" id="impB"><input type="radio" name="impMode" value="replace" style="display:none">Ganti semua</label></div>
    <div class="err" id="impErr"></div><div class="row" style="justify-content:flex-end"><button class="btn ghost" data-i="cancel">Batal</button><button class="btn green" data-i="go">Impor</button></div>`);
  $('#impFile', o).onchange = ev => { const f = ev.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { $('#impTxt', o).value = String(r.result || ''); }; r.readAsText(f); };
  o.addEventListener('click', async e => {
    const lab = e.target.closest('#impA,#impB'); if (lab) { $$('.pill', o).forEach(p => p.classList.remove('sel')); lab.classList.add('sel'); $('input', lab).checked = true; }
    const b = e.target.closest('[data-i]'); if (!b) return;
    if (b.dataset.i === 'cancel') { closeModal(o); return; }
    const err = $('#impErr', o); let data;
    try { data = JSON.parse($('#impTxt', o).value); } catch (er) { err.textContent = 'Format JSON tidak valid.'; return; }
    const arr = Array.isArray(data) ? data : (data && Array.isArray(data.questions) ? data.questions : null);
    if (!arr) { err.textContent = 'Tidak ditemukan daftar soal ("questions").'; return; }
    const replace = $('input[name=impMode]:checked', o).value === 'replace';
    const good = arr.map(q => cleanQuestion(q, !replace)).filter(Boolean), bad = arr.length - good.length;
    if (!good.length) { err.textContent = 'Tidak ada soal valid. Setiap soal butuh text, opts (4 pilihan berbeda), dan ans (0-3).'; return; }
    if (replace && !(await confirmBox(`Ganti semua ${Q.length} soal dengan ${good.length} soal dari file?`, { yes: 'Ganti', danger: true }))) return;
    if (replace) { const seen = new Set(); Q = good.filter(q => !seen.has(q.id) && seen.add(q.id)); } else Q = Q.concat(good);
    saveQ(); closeModal(o); renderQList(); toast(`Impor berhasil: ${good.length} soal${bad ? `, ${bad} dilewati` : ''}`, 3000);
  });
}

/* ---------- aksi (delegasi klik) ---------- */
const ACTIONS = {
  'splash-start'() { showScreen('menu'); if (S.music) startMusic(); },
  async start() { if (loadSavedGame() && !(await confirmBox('Ada permainan yang belum selesai. Mulai permainan baru akan menimpanya. Lanjutkan?', { yes: 'Mulai Baru', danger: true }))) return; startGame(); },
  resume() { resumeGame(); },
  'set-count'(el) { S.count = el.dataset.v; if (S.mode === 'tim' && S.count !== '4') { S.mode = 'klasik'; toast('Duel Tim butuh 4 pemain, mode dikembalikan ke Klasik'); } saveSettings(); renderPlayersScreen(); },
  'rp-pick'(el) { RP.name = el.dataset.v; renderReport(); },
  'set-pairing'(el) { S.pairing = +el.dataset.v; saveSettings(); renderModeScreen(); },
  'set-avatar'(el) { S.players[+el.dataset.i].avatar = el.dataset.v; saveSettings(); renderPset(); },
  'set-color'(el) {
    const i = +el.dataset.i, c = el.dataset.v, other = S.players.findIndex((p, j) => j !== i && p.color === c);
    if (other >= 0) S.players[other].color = S.players[i].color; // tukar warna agar pion selalu berbeda
    S.players[i].color = c; saveSettings(); renderPset();
  },
  'set-mode'(el) { S.mode = el.dataset.v; if (S.mode === 'tim') S.count = '4'; saveSettings(); renderModeScreen(); toast(MODES[S.mode].icon + ' Mode ' + MODES[S.mode].name); },
  'set-board'(el) { S.board = el.dataset.v; saveSettings(); renderBoardsScreen(); toast(boardById(S.board).icon + ' Papan ' + boardById(S.board).name); },
  async 'copy-link'() { let ok = false; try { await navigator.clipboard.writeText(GAME_URL); ok = true; } catch (e) { try { const t = document.createElement('textarea'); t.value = GAME_URL; document.body.appendChild(t); t.select(); ok = document.execCommand('copy'); t.remove(); } catch (e2) { } } toast(ok ? 'Tautan tersalin ✅' : GAME_URL, ok ? 1800 : 5000); },
  async 'share-native'() { try { await navigator.share({ title: 'KIRANA MAIN ULAR TANGGA', text: SHARE_TEXT, url: GAME_URL }); } catch (e) { /* dibatalkan */ } },
  'be-new'() { BE = { id: null, name: '', L: {}, S: {}, tool: 'ladder', pending: null }; showScreen('bedit'); },
  'be-tool'(el) { BE.tool = el.dataset.v; BE.pending = null; renderBoardEditor(); },
  'be-cell'(el) { beTap(+el.dataset.n); },
  'be-random'() { const g = genRandomBoard(); BE.L = Object.assign({}, g.L); BE.S = Object.assign({}, g.S); BE.pending = null; renderBoardEditor(); },
  async 'be-clear'() { if (!Object.keys(BE.L).length && !Object.keys(BE.S).length) return; if (await confirmBox('Kosongkan semua tangga dan ular di papan ini?', { yes: 'Kosongkan', danger: true })) { BE.L = {}; BE.S = {}; BE.pending = null; renderBoardEditor(); } },
  'be-save'() {
    const name = (BE.name || '').trim().slice(0, 16);
    if (!name) { toast('Isi nama papan dulu'); const i = $('#beName'); if (i) i.focus(); return; }
    if (!Object.keys(BE.L).length && !Object.keys(BE.S).length) { toast('Tambahkan minimal 1 tangga atau ular'); return; }
    if (!validBoard(BE.L, BE.S)) { toast('Susunan papan tidak valid'); return; }
    const list = (store.get('boards', []) || []).slice();
    if (BE.id) { const i = list.findIndex(b => b.id === BE.id); const o = { id: BE.id, name, L: Object.assign({}, BE.L), S: Object.assign({}, BE.S) }; if (i >= 0) list[i] = o; else list.push(o); }
    else {
      if (list.length >= 12) { toast('Maksimal 12 papan buatan sendiri'); return; }
      BE.id = 'c' + Date.now().toString(36); list.push({ id: BE.id, name, L: Object.assign({}, BE.L), S: Object.assign({}, BE.S) });
    }
    store.set('boards', list); refreshBoards(); S.board = BE.id; saveSettings();
    toast('Papan tersimpan ✅'); showScreen('boards');
  },
  'edit-board'(el) { const m = BOARDS.find(b => b.id === el.dataset.id && b.custom); if (!m) return; BE = { id: m.id, name: m.name, L: Object.assign({}, m.L), S: Object.assign({}, m.S), tool: 'ladder', pending: null }; showScreen('bedit'); },
  async 'del-board'(el) {
    const m = BOARDS.find(b => b.id === el.dataset.id && b.custom); if (!m) return;
    if (!(await confirmBox(`Hapus papan "${m.name}"?`, { yes: 'Hapus', danger: true }))) return;
    store.set('boards', (store.get('boards', []) || []).filter(b => b.id !== m.id)); refreshBoards();
    if (S.board === m.id) { S.board = 'klasik'; saveSettings(); }
    renderBoardsScreen(); toast('Papan dihapus');
  },
  'set-size'(el) { S.size = validSize(el.dataset.v); saveSettings(); $$('[data-act=set-size]').length && (curScreen === 'mode' ? renderModeScreen() : renderBoardsScreen()); toast('📏 Papan ' + S.size + ' kotak'); },
  family() {
    S.players = FAMILY.map(p => Object.assign({}, p)); S.count = '4'; S.pairing = 2; // KIRANA + KEVIN vs AYAH DENI + IBU RURIN
    if (S.mode === 'komputer') S.mode = 'klasik';
    saveSettings(); toast('👨‍👩‍👧‍👦 Pemain Keluarga dipilih: 4 pemain');
    if (curScreen === 'pset') renderPset(); else renderPlayersScreen();
  },
  'set-name'(el) {
    const i = +el.dataset.i, v = el.dataset.v;
    const other = S.players.findIndex((p, j) => j !== i && p.name === v);
    if (other >= 0) { S.players[other].name = S.players[i].name; } // tukar nama agar tidak kembar
    S.players[i].name = v; saveSettings(); renderPset();
  },
  'set-theme'(el) { S.theme = el.dataset.v; saveSettings(); applyTheme(S.theme); renderThemeScreen(); },
  'q-add'() { openQForm(null); },
  'q-edit'(el) { const q = Q.find(x => x.id === el.dataset.id); if (q) openQForm(q); },
  async 'q-del'(el) { const q = Q.find(x => x.id === el.dataset.id); if (q && await confirmBox(`Hapus soal ini?\n"${q.text}"`, { yes: 'Hapus', danger: true })) { Q = Q.filter(x => x !== q); saveQ(); renderQList(); toast('Soal dihapus'); } },
  'q-prev'() { E.page--; renderQList(); },
  'q-next'() { E.page++; renderQList(); },
  'q-export'() { exportQ(); },
  'q-import'() { importQ(); },
  async 'q-reset'() { if (await confirmBox('Kembalikan semua soal ke soal bawaan? Soal buatanmu akan hilang.', { yes: 'Reset', danger: true })) { Q = buildDefaultBank(); saveQ(); E.page = 0; renderQList(); toast('Soal bawaan dikembalikan ♻️'); } },
  async 'reset-settings'() { if (await confirmBox('Kembalikan semua pengaturan ke awal? (Nama pemain ikut direset)', { yes: 'Reset', danger: true })) { S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS)); saveSettings(); applyTheme(S.theme); S.music ? startMusic() : stopMusic(); renderSettings(); toast('Pengaturan direset'); } },
  async 'clear-stats'() { if (await confirmBox('Hapus semua statistik, papan peringkat, dan achievement?', { yes: 'Hapus', danger: true })) { ST = DEFAULT_STATS(); saveStats(); toast('Statistik dihapus'); } },
  async 'clear-hist'() { if (await confirmBox('Hapus semua riwayat permainan?', { yes: 'Hapus', danger: true })) { HIST = []; saveHist(); toast('Riwayat dihapus'); } },
  async 'clear-all'() {
    if (await confirmBox('Hapus SEMUA data (pengaturan, soal, statistik, riwayat)? Tindakan ini tidak bisa dibatalkan.', { yes: 'Hapus Semua', danger: true })) {
      ['settings', 'questions', 'stats', 'history', 'boards', 'game', 'favnames', 'sync', 'ghtoken'].forEach(k => store.del(k));
      S = loadSettings(); ST = DEFAULT_STATS(); HIST = []; Q = buildDefaultBank(); saveQ(); applyTheme(S.theme); renderSettings(); toast('Semua data dihapus');
    }
  }
};
document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]');
  if (go) { sfx('click'); showScreen(go.dataset.go); return; }
  const a = e.target.closest('[data-act]');
  if (a && ACTIONS[a.dataset.act]) { if (a.dataset.act !== 'splash-start') sfx('click'); ACTIONS[a.dataset.act](a, e); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset && t.dataset.pname !== undefined) { S.players[+t.dataset.pname].name = t.value.slice(0, 16); saveSettings(); }
  else if (t.id === 'beName') { BE.name = t.value.slice(0, 16); }
  else if (t.id === 'eq') { E.q = t.value; E.page = 0; renderQList(); }
  else if (t.id === 'ecell') { E.cell = t.value; E.page = 0; renderQList(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'ecat') { E.cat = t.value; E.page = 0; renderQList(); return; }
  if (t.id === 'ediff') { E.diff = t.value; E.page = 0; renderQList(); return; }
  if (t.dataset.set) {
    const k = t.dataset.set, v = t.value;
    S[k] = (k === 'time' || k === 'size') ? parseInt(v, 10) : v; saveSettings();
    if (k === 'theme') applyTheme(v);
    if (k === 'speed') setSpeedVars();
    toast('Tersimpan ✅', 900);
  } else if (t.dataset.tog) {
    S[t.dataset.tog] = t.checked; saveSettings();
    if (t.dataset.tog === 'music') { t.checked ? startMusic() : stopMusic(); }
    syncAudioButtons(); toast('Tersimpan ✅', 900);
  } else if (t.dataset.rule) { S.rules[t.dataset.rule] = t.checked; saveSettings(); toast('Tersimpan ✅', 900); }
});

/* ---------- kontrol di layar game ---------- */
$('#rollBtn').addEventListener('click', () => { if (G && G.qOpen) { toast('Jawab pertanyaan dulu ya!'); return; } doTurn(); });
$('#gMenu').addEventListener('click', exitGame);
$('#gSound').addEventListener('click', () => { S.sound = !S.sound; saveSettings(); syncAudioButtons(); sfx('click'); });
$('#gMusic').addEventListener('click', () => { S.music = !S.music; saveSettings(); S.music ? startMusic() : stopMusic(); syncAudioButtons(); });
$('#gTheme').addEventListener('click', () => { const i = THEMES.findIndex(t => t.id === S.theme); S.theme = THEMES[(i + 1) % THEMES.length].id; saveSettings(); applyTheme(S.theme); toast(themeById(S.theme).icon + ' Tema ' + themeById(S.theme).name, 1200); });
document.addEventListener('keydown', e => {
  if ((e.key === ' ' || e.key === 'Enter') && curScreen === 'game' && !$('#modal-root').firstChild) { const b = $('#rollBtn'); if (!b.disabled && document.activeElement === document.body) { e.preventDefault(); b.click(); } }
});

/* ---------- mulai ---------- */
function init() {
  applyTheme(S.theme); setSpeedVars(); applyBoard(); buildBoard(); buildDice(); syncAudioButtons();
  try { history.replaceState({ s: 'splash' }, ''); } catch (e) { }
  showScreen('splash', true);
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('service-worker.js').catch(() => { });
}
window.__KUT = { takeGift, get GIFTS() { return GIFTS; }, get G() { return G; }, get S() { return S; }, get Q() { return Q; }, get ST() { return ST; }, get SNAKES() { return SNAKES; }, get LADDERS() { return LADDERS; }, SPEEDS, get BOARDS() { return BOARDS; }, loadSavedGame, validBoard, genRandomBoard, applyBoard };
init();
})();
