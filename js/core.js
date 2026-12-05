'use strict';
/* ===== core: math, shared state, geometry utils, procedural audio ===== */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => b === undefined ? Math.random() * (a === undefined ? 1 : a) : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const dist = (ax, az, bx, bz) => Math.hypot(bx - ax, bz - az);
const udist = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
const angTo = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const easeOut = t => 1 - (1 - t) * (1 - t);
const easeOut3 = t => 1 - Math.pow(1 - t, 3);
const smooth = t => t * t * (3 - 2 * t);
function hash2(x, y) { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), u), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u), v);
}
function fbm(x, y) { return vnoise(x, y) * 0.6 + vnoise(x * 2.1 + 5, y * 2.1 + 9) * 0.3 + vnoise(x * 4.3 + 1, y * 4.3 + 4) * 0.1; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

/* key bindings: action -> KeyboardEvent.code, or 'Mouse1' (wheel button) / 'Mouse3' / 'Mouse4' (side buttons).
   Saved per browser; the game works the same if storage is unavailable */
const BIND_DEF = { q: 'KeyQ', w: 'KeyW', e: 'KeyE', r: 'KeyR', recall: 'KeyB', shop: 'KeyP', stop: 'KeyS', grab: 'Mouse1', pan: 'KeyC', center: 'Space', lock: 'KeyY', score: 'Tab', ping: 'AltLeft', ask: 'KeyG', swap: 'KeyD', help: 'F1' };
const BIND_LIST = [['q', 'Первая способность'], ['w', 'Вторая способность'], ['e', 'Третья способность'], ['r', 'Ультимейт'], ['recall', 'Возврат на базу'], ['shop', 'Магазин'], ['stop', 'Остановиться'],
  ['grab', 'Тащить камеру (зажать)'], ['pan', 'Камера идёт за курсором (зажать)'], ['center', 'Камера к герою'], ['lock', 'Свободная / привязанная камера'], ['score', 'Таблица счёта (зажать)'], ['ping', 'Колесо сигналов (зажать) / метка (нажать)'], ['ask', 'Метка «?» (просто знак вопроса)'], ['swap', 'Смена брата и сестры (Тэн и Хаку)'], ['help', 'Показать / скрыть подсказку']];
const BINDS = Object.assign({}, BIND_DEF), KEYMAP = {};
function mapBinds() { for (const k in KEYMAP) delete KEYMAP[k]; for (const a in BINDS) KEYMAP[BINDS[a]] = a; }
function loadBinds() { try { const s = JSON.parse(localStorage.getItem('ashrift.binds') || 'null'); if (s) for (const a in BIND_DEF) if (typeof s[a] === 'string' && s[a]) BINDS[a] = s[a]; } catch (e) { } mapBinds(); }
function saveBinds() { try { localStorage.setItem('ashrift.binds', JSON.stringify(BINDS)); } catch (e) { } if (typeof SAVE !== 'undefined') SAVE.touch(); }
function setBind(action, code) { for (const a in BINDS) if (a !== action && BINDS[a] === code) BINDS[a] = BINDS[action]; BINDS[action] = code; mapBinds(); saveBinds(); }
function resetBinds() { Object.assign(BINDS, BIND_DEF); mapBinds(); saveBinds(); }
function keyLabel(c) {
  if (!c) return '—';
  if (c.startsWith('Key')) return c.slice(3); if (c.startsWith('Digit')) return c.slice(5); if (c.startsWith('Numpad')) return 'Num ' + c.slice(6);
  if (c.startsWith('Arrow')) return { Up: '↑', Down: '↓', Left: '←', Right: '→' }[c.slice(5)];
  const M = { Mouse1: 'Колёсико', Mouse3: 'Мышь 4', Mouse4: 'Мышь 5', Space: 'Пробел', ShiftLeft: 'L Shift', ShiftRight: 'R Shift', ControlLeft: 'L Ctrl', ControlRight: 'R Ctrl', AltLeft: 'L Alt', AltRight: 'R Alt', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']',
    Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', CapsLock: 'Caps', Backspace: 'Bksp' };
  return M[c] || c;
}
const kl = a => keyLabel(BINDS[a]);
loadBinds();

/* shared game state */
const G = {
  state: 'menu', time: 0, units: [], heroes: [], actors: [], timers: [], proj: [], dangers: [],
  player: null, diff: 1, camX: -60, camZ: 60, shake: 0, over: false, paused: false,
  teams: [{ kills: 0, towers: 0 }, { kills: 0, towers: 0 }], wave: 0, nextWave: 6,
  mx: 0, mz: 0, dim: 0
};

/* geometry helpers */
function TRS(x, y, z, rx, ry, rz, sx, sy, sz) {
  if (sx === undefined) sx = 1; if (sy === undefined) sy = sx; if (sz === undefined) sz = sx;
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx, sy, sz));
}
// parts: [{g:BufferGeometry, m:Matrix4, c:hex}] -> one flat-shaded vertex-colored geometry
function mergeParts(parts) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const p of parts) {
    let g = p.g.index ? p.g.toNonIndexed() : p.g;
    if (p.m) g.applyMatrix4(p.m);
    g.computeVertexNormals();
    const P = g.attributes.position.array, N = g.attributes.normal.array;
    c.set(p.c);
    for (let i = 0; i < P.length; i += 3) { pos.push(P[i], P[i + 1], P[i + 2]); nor.push(N[i], N[i + 1], N[i + 2]); col.push(c.r, c.g, c.b); }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}

/* ===== graphics settings: saved per browser. A preset fills the quality fields; the comfort fields (shake, stop, flash, fps) are never touched by presets ===== */
const GFX_DEF = { preset: 'high', scale: 0, shadow: 1, hdr: 1, bloom: 2, warp: 1, detail: 1, dens: 1, decals: 1, shake: 1, stop: 1, flash: 1, fps: 0, fcap: 120, autoatk: 1, pingDef: 'auto' };
const GFX_PRESETS = {
  low: { scale: 0.75, shadow: 0, hdr: 0, bloom: 0, warp: 0, detail: 0, dens: 0.5, decals: 0 },
  med: { scale: 1, shadow: 1, hdr: 1, bloom: 1, warp: 0, detail: 1, dens: 1, decals: 1 },
  high: { scale: 0, shadow: 1, hdr: 1, bloom: 2, warp: 1, detail: 1, dens: 1, decals: 1 },
  ultra: { scale: 2, shadow: 1, hdr: 1, bloom: 2, warp: 1, detail: 1, dens: 1.5, decals: 1 }
};
// [field, label, options [value, text], hint]
const GFX_LIST = [
  ['preset', 'Качество', [['low', 'Низкое'], ['med', 'Среднее'], ['high', 'Высокое'], ['ultra', 'Ультра']], 'Готовый набор настроек ниже. Если игра идёт рывками — начните с этого'],
  ['scale', 'Разрешение', [[0.75, '75%'], [1, '100%'], [0, 'Авто'], [2, 'Макс.']], 'Сильнее всего влияет на частоту кадров'],
  ['shadow', 'Тени', [[0, 'Выкл'], [1, 'Вкл']], ''],
  ['hdr', 'HDR-рендер', [[0, 'Выкл'], [1, 'Вкл']], 'Яркие эффекты не выгорают в белое, а плавно сжимаются; горячая сердцевина, сочные края'],
  ['bloom', 'Свечение', [[0, 'Выкл'], [1, 'Мягкое'], [2, 'Полное']], 'Ореол вокруг ярких эффектов'],
  ['warp', 'Искажение воздуха', [[0, 'Выкл'], [1, 'Вкл']], 'Ударные волны и марево над огнём преломляют картинку'],
  ['detail', 'Детальные эффекты', [[0, 'Выкл'], [1, 'Вкл']], 'Шум и потоки в материалах, анимированные огонь и дым, мягкие частицы, шлейфы оружия'],
  ['dens', 'Частицы', [[0.5, 'Мало'], [1, 'Обычно'], [1.5, 'Много']], ''],
  ['decals', 'Следы и обломки', [[0, 'Выкл'], [1, 'Вкл']], 'Остывающие следы на земле, камни и осколки'],
  ['shake', 'Тряска камеры', [[0, 'Выкл'], [0.5, 'Слабая'], [1, 'Полная']], ''],
  ['stop', 'Стоп-кадры ударов', [[0, 'Выкл'], [1, 'Вкл']], 'Доля секунды замирания на сильном попадании'],
  ['flash', 'Вспышки экрана', [[0, 'Выкл'], [1, 'Вкл']], 'Цветовой сдвиг на взрывах и затемнение перед ультимейтом'],
  ['fcap', 'Предел кадров', [[30, '30'], [60, '60'], [120, '120'], [0, 'Нет']], 'Видеокарта не рисует больше кадров, чем нужно: на мониторе 144–240 Гц предел 120 заметно снижает нагрузку, 60 — ещё вдвое'],
  ['fps', 'Счётчик кадров', [[0, 'Выкл'], [1, 'Вкл']], '']
];
// game options shown in their own block of the settings (stored with the graphics settings)
const OPT_LIST = [['autoatk', 'Автоатака', [[1, 'Вкл'], [0, 'Выкл']], 'Герой сам бьёт ближайшего врага в пределах досягаемости, пока стоит без приказа. Выключите — и он атакует только по вашей команде (ПКМ по врагу)'],
  ['pingDef', 'Метка по короткому нажатию', [['auto', 'По ситуации'], ['look', 'Внимание'], ['attack', 'Атаковать'], ['gather', 'Собраться'], ['help', 'Ко мне'], ['danger', 'Осторожно'], ['retreat', 'Назад']], 'Короткое нажатие сразу ставит эту метку («По ситуации»: враг под курсором — атаковать, своя башня — защищать, иначе «Внимание»). Зажмите — колесо всех команд, в нём ПКМ делает команду стандартной']];
const GFX = Object.assign({}, GFX_DEF);
function loadGfx() { try { const s = JSON.parse(localStorage.getItem('ashrift.gfx') || 'null'); if (s) for (const k in GFX_DEF) if (typeof s[k] === typeof GFX_DEF[k]) GFX[k] = s[k]; const v = +localStorage.getItem('ashrift.vol'); if (v >= 0 && localStorage.getItem('ashrift.vol') !== null) SFX.vol = clamp(v, 0, 1); } catch (e) { } }
function saveGfx() { try { localStorage.setItem('ashrift.gfx', JSON.stringify(GFX)); localStorage.setItem('ashrift.vol', String(SFX.vol)); } catch (e) { } if (typeof SAVE !== 'undefined') SAVE.touch(); }
// change one field; picking a preset copies its fields, touching a quality field afterwards marks the set as custom
function setGfx(k, v) {
  if (k === 'preset') { GFX.preset = v; Object.assign(GFX, GFX_PRESETS[v]); }
  else { GFX[k] = v; if (k in GFX_PRESETS.high) { GFX.preset = 'custom'; for (const p in GFX_PRESETS) if (Object.keys(GFX_PRESETS[p]).every(q => GFX_PRESETS[p][q] === GFX[q])) GFX.preset = p; } }
  saveGfx();
}

/* ===== procedural audio: every sound is synthesised. One dry bus and one reverb send feed a compressor; world sounds are panned by where they are on screen ===== */
const SFX = {
  ctx: null, out: null, vol: 0.55, last: {}, nb: null, dst: null, pk: 1,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext, c = this.ctx = new C();
      this.out = c.createGain(); this.out.gain.value = this.vol;
      const comp = c.createDynamicsCompressor(); this.out.connect(comp); comp.connect(c.destination);
      const n = c.sampleRate, b = c.createBuffer(1, n, n), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.nb = b; this.dst = this.out;
      // a short synthetic hall: decaying noise as the impulse response, quieter than the dry signal
      try {
        const len = Math.floor(n * 1.5), ir = c.createBuffer(2, len, n);
        for (let ch = 0; ch < 2; ch++) { const q = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < len; i++) { const k = i / len; lp += ((Math.random() * 2 - 1) - lp) * (0.55 - 0.4 * k); q[i] = lp * Math.pow(1 - k, 2.6) * (i < 400 ? i / 400 : 1); } }
        const cv = c.createConvolver(); cv.buffer = ir; const send = c.createGain(); send.gain.value = 0.2; this.out.connect(send); send.connect(cv); cv.connect(comp);
      } catch (e) { }
    } catch (e) { this.ctx = null; }
  },
  setVol(v) { this.vol = v; if (this.out) this.out.gain.value = v; },
  tone(type, f0, f1, dur, vol, delay) {
    const c = this.ctx, t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain(), p = this.pk;
    o.type = type; o.frequency.setValueAtTime(f0 * p, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1 * p), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.dst); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(ft, f0, f1, dur, vol, delay, q) {
    const c = this.ctx, t = c.currentTime + (delay || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = this.pk;
    s.buffer = this.nb; s.loop = true; f.type = ft; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f0 * p, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1 * p), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.dst); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },
  // pan: -1 (left) .. 1 (right), omitted for interface sounds
  play(name, v, pan) {
    if (!this.ctx || this.vol <= 0) return;
    v = v === undefined ? 1 : v; if (v < 0.02) return;
    const now = performance.now(); if (this.last[name] && now - this.last[name] < 45) return; this.last[name] = now;
    const world = !SFX_FLAT[name]; this.pk = world ? 0.94 + Math.random() * 0.12 : 1; this.dst = this.out;
    if (pan && this.ctx.createStereoPanner) { try { const pn = this.ctx.createStereoPanner(); pn.pan.value = clamp(pan, -1, 1); pn.connect(this.out); this.dst = pn; } catch (e) { this.dst = this.out; } }
    const T = (a, b, c, d, e, f) => this.tone(a, b, c, d, e * v, f), N = (a, b, c, d, e, f, q) => this.noise(a, b, c, d, e * v, f, q);
    switch (name) {
      case 'hit': N('bandpass', 1900, 500, 0.09, 0.3); T('square', 170, 80, 0.07, 0.12); break;
      // staged hits: a dull body thump under a short bright crack
      case 'impact': T('sine', 150, 48, 0.14, 0.42); N('bandpass', 2400, 700, 0.07, 0.3, 0, 1.4); N('lowpass', 600, 120, 0.12, 0.2); break;
      case 'heavy': T('sine', 110, 34, 0.3, 0.6); N('lowpass', 900, 70, 0.32, 0.5); N('bandpass', 3200, 900, 0.08, 0.32, 0, 1.6); T('square', 70, 44, 0.12, 0.12); break;
      case 'crit': T('triangle', 1760, 880, 0.16, 0.14); T('sine', 2640, 1320, 0.2, 0.08, 0.01); T('sine', 130, 44, 0.18, 0.45); N('highpass', 5200, 2400, 0.08, 0.2); break;
      case 'whoosh': N('bandpass', 500, 2600, 0.11, 0.2, 0, 1.3); N('bandpass', 2400, 600, 0.14, 0.18, 0.09, 1.3); break;
      case 'cue': T('sine', 300, 720, 0.16, 0.1); N('bandpass', 1400, 4200, 0.16, 0.08, 0, 2.4); break;
      case 'ultcue': T('sawtooth', 55, 220, 0.5, 0.2); T('sine', 220, 880, 0.5, 0.12); N('bandpass', 300, 5200, 0.5, 0.16, 0, 2.2); T('sine', 90, 30, 0.6, 0.55, 0.48); N('lowpass', 1600, 60, 0.5, 0.35, 0.48); break;
      case 'shatter': N('highpass', 6400, 2600, 0.22, 0.24); T('triangle', 3100, 1300, 0.12, 0.08); T('triangle', 4300, 1900, 0.16, 0.06, 0.04); N('bandpass', 2600, 900, 0.3, 0.14, 0.05, 3); break;
      case 'rubble': N('lowpass', 700, 140, 0.5, 0.3, 0.05); N('bandpass', 1500, 500, 0.12, 0.14, 0.14, 2); N('bandpass', 1100, 400, 0.12, 0.12, 0.3, 2); break;
      case 'sizzle': N('highpass', 5200, 3000, 0.9, 0.07, 0.1); N('bandpass', 2600, 1500, 0.7, 0.05, 0.15, 3); break;
      case 'warp': T('sine', 190, 42, 0.42, 0.34); N('lowpass', 420, 60, 0.42, 0.26); break;
      // an unseen blade: a razor-thin zip, a metallic ring that hangs a moment, a small thud in the body
      case 'cut': N('highpass', 9000, 2400, 0.07, 0.34, 0, 0.8); T('sawtooth', 3400, 700, 0.05, 0.07); T('sine', 4300, 4150, 0.22, 0.045, 0.015); T('sine', 170, 60, 0.09, 0.26); break;
      case 'bigcut': N('highpass', 7600, 1300, 0.17, 0.42); N('bandpass', 1900, 280, 0.22, 0.24, 0, 1.2); T('sawtooth', 2300, 280, 0.13, 0.1); T('sine', 120, 36, 0.28, 0.55); T('sine', 3300, 3240, 0.45, 0.05, 0.02); break;
      // a temple bell struck once over a low drone
      case 'shrine': T('sine', 98, 96, 2.2, 0.36); T('sine', 196, 192, 1.8, 0.16); T('sine', 294, 288, 1.4, 0.09, 0.01); T('sawtooth', 49, 44, 1.7, 0.12); N('lowpass', 800, 60, 1.2, 0.34); N('bandpass', 2400, 600, 0.3, 0.12, 0, 2); break;
      /* ---- blows: one per kind of weapon ---- */
      // a sword: a swish, a steel ring that hangs a moment, a small thud
      case 'blade': N('highpass', 6000, 1800, 0.1, 0.3, 0, 0.9); T('triangle', 2350, 2280, 0.32, 0.06, 0.01); T('triangle', 3520, 3400, 0.22, 0.035, 0.01); T('sine', 180, 70, 0.1, 0.25); break;
      // a katana: thinner and brighter than a sword, a long clean ring
      case 'katana': N('highpass', 9500, 3000, 0.06, 0.32, 0, 0.7); N('bandpass', 4200, 1500, 0.09, 0.14, 0.01, 2); T('sine', 3900, 3850, 0.35, 0.04, 0.02); T('sine', 5200, 5150, 0.25, 0.025, 0.02); T('sine', 150, 60, 0.08, 0.2); break;
      // daggers: two quick light stabs
      case 'dagger': N('highpass', 7000, 2500, 0.045, 0.28); N('highpass', 7500, 2800, 0.045, 0.22, 0.06); T('triangle', 2900, 2700, 0.12, 0.04, 0.01); T('sine', 200, 90, 0.06, 0.16); break;
      // a mace or an anchor: a heavy thud and a clang of iron
      case 'mace': T('sine', 130, 45, 0.25, 0.55); N('bandpass', 1400, 400, 0.12, 0.35, 0, 1.5); T('triangle', 820, 790, 0.4, 0.07, 0.005); T('triangle', 1230, 1190, 0.3, 0.05, 0.005); N('lowpass', 700, 100, 0.2, 0.25); break;
      // an axe: a swish and a chop that bites in
      case 'axe': N('bandpass', 2400, 600, 0.08, 0.3, 0, 1.2); T('sine', 120, 40, 0.22, 0.5, 0.04); N('lowpass', 1200, 150, 0.15, 0.35, 0.04); N('bandpass', 3000, 1200, 0.05, 0.2, 0.04, 3); break;
      // a fist: a meaty thump
      case 'punch': T('sine', 160, 45, 0.16, 0.6); N('lowpass', 1500, 200, 0.08, 0.4); N('bandpass', 2600, 1200, 0.03, 0.18, 0, 2); break;
      // a kick: lower and duller than a punch
      case 'kick': N('bandpass', 400, 1600, 0.06, 0.12, 0, 1); T('sine', 120, 40, 0.18, 0.55, 0.03); N('lowpass', 1000, 150, 0.1, 0.35, 0.03); break;
      // claws: three quick rakes
      case 'claw': N('bandpass', 3800, 1500, 0.07, 0.22, 0, 2.5); N('bandpass', 3500, 1400, 0.07, 0.2, 0.035, 2.5); N('bandpass', 3200, 1300, 0.07, 0.18, 0.07, 2.5); T('sine', 140, 60, 0.1, 0.25, 0.04); break;
      // flesh tearing: a wet rip
      case 'flesh': N('bandpass', 900, 300, 0.18, 0.35, 0, 1.5); N('lowpass', 500, 120, 0.2, 0.3, 0.02); T('sawtooth', 140, 70, 0.12, 0.08); N('bandpass', 2200, 800, 0.08, 0.15, 0.05, 4); break;
      // chains: a rattle of iron links and a thud
      case 'chain': T('triangle', 2600, 2550, 0.08, 0.08); T('triangle', 3300, 3200, 0.07, 0.07, 0.04); T('triangle', 2900, 2850, 0.09, 0.07, 0.08); T('triangle', 3700, 3650, 0.06, 0.05, 0.11); N('highpass', 5000, 3000, 0.14, 0.12); T('sine', 150, 60, 0.12, 0.3, 0.02); break;
      // a scythe: a long rising swoosh, then the slice
      case 'scythe': N('bandpass', 400, 3200, 0.16, 0.25, 0, 1.3); N('highpass', 8000, 2500, 0.08, 0.3, 0.13, 0.8); T('triangle', 1900, 1850, 0.3, 0.05, 0.14); T('sine', 120, 45, 0.15, 0.3, 0.13); break;
      // a bone: a hollow knock
      case 'bone': T('square', 600, 380, 0.05, 0.12); T('sine', 420, 300, 0.12, 0.3); N('bandpass', 1800, 900, 0.05, 0.25, 0, 3); break;
      // a frying pan or a ladle: a comic «bonk» that rings
      case 'pan': T('triangle', 520, 500, 0.5, 0.25); T('sine', 1310, 1290, 0.45, 0.1); T('sine', 2100, 2080, 0.3, 0.06); T('sine', 140, 60, 0.12, 0.35); N('bandpass', 2000, 1000, 0.04, 0.2); break;
      // a saw blade: a buzz that bites
      case 'saw': T('sawtooth', 900, 1100, 0.18, 0.1); T('sawtooth', 1350, 1500, 0.18, 0.06); N('bandpass', 3000, 3500, 0.18, 0.2, 0, 4); T('sine', 160, 70, 0.1, 0.25, 0.05); break;
      // shears: snip-snip
      case 'snip': N('highpass', 6000, 4000, 0.03, 0.3); T('triangle', 3200, 3000, 0.05, 0.08); N('highpass', 6500, 4000, 0.03, 0.3, 0.07); T('triangle', 3400, 3100, 0.05, 0.08, 0.07); T('sine', 180, 80, 0.07, 0.2, 0.07); break;
      // a needle: a tiny bright prick
      case 'needle': T('sine', 3800, 4800, 0.07, 0.1); N('highpass', 8000, 5000, 0.04, 0.2); T('triangle', 6000, 5900, 0.12, 0.03, 0.02); break;
      // a spear: a thrust and a thunk
      case 'spear': N('bandpass', 600, 2400, 0.09, 0.25, 0, 1.4); T('sine', 140, 50, 0.16, 0.45, 0.07); N('bandpass', 1700, 600, 0.06, 0.25, 0.07, 1.5); T('triangle', 1500, 1450, 0.2, 0.04, 0.07); break;
      // a blade of shadow: a dark rush and a low crack
      case 'shadowblade': N('bandpass', 300, 1800, 0.12, 0.28, 0, 1.5); T('sawtooth', 220, 60, 0.18, 0.14); N('highpass', 6000, 1500, 0.08, 0.25, 0.04); T('sine', 90, 35, 0.2, 0.35, 0.04); break;
      // a blade of lightning: a slice wrapped in a crackle
      case 'thunderblade': N('highpass', 9000, 3000, 0.06, 0.3); T('sawtooth', 2400, 300, 0.1, 0.12); N('highpass', 5000, 1500, 0.15, 0.18, 0.01); T('square', 80, 50, 0.08, 0.12); break;
      // a stone fist: a crunch of rock
      case 'stone': N('lowpass', 1200, 200, 0.3, 0.5); N('bandpass', 2000, 700, 0.08, 0.3, 0, 2); N('bandpass', 1500, 600, 0.06, 0.2, 0.07, 2); T('sine', 90, 40, 0.25, 0.4); break;
      // jaws: a snap and a crunch
      case 'bite': N('bandpass', 1200, 500, 0.06, 0.4, 0, 2); T('sine', 200, 70, 0.1, 0.4); T('square', 300, 150, 0.04, 0.1); N('highpass', 3000, 1500, 0.04, 0.2, 0.02); break;
      // a whip or a cracking thread
      case 'whip': N('bandpass', 800, 5000, 0.08, 0.25, 0, 1.5); N('highpass', 7000, 4000, 0.03, 0.35, 0.07); T('sine', 2200, 1800, 0.04, 0.06, 0.07); break;
      /* ---- shots ---- */
      // a pistol: a sharp crack and a short echo
      case 'gunshot': N('highpass', 4000, 1200, 0.05, 0.5); N('lowpass', 2000, 120, 0.22, 0.55); T('sine', 150, 40, 0.15, 0.45); N('bandpass', 1500, 400, 0.4, 0.08, 0.05, 1); break;
      // a rifle: heavier, a long rolling echo
      case 'rifle': N('highpass', 6000, 1500, 0.06, 0.5); N('lowpass', 2600, 90, 0.35, 0.6); T('sine', 110, 32, 0.25, 0.5); N('bandpass', 1200, 300, 0.6, 0.1, 0.08, 0.8); break;
      // a bow: the twang of the string and the whiz of the arrow
      case 'bow': T('triangle', 210, 160, 0.14, 0.22); T('sine', 420, 330, 0.1, 0.08); N('bandpass', 3200, 1200, 0.12, 0.2, 0.01, 2.5); break;
      // a crossbow: a hard clack and a whiz
      case 'crossbow': T('square', 300, 120, 0.05, 0.2); N('bandpass', 1400, 400, 0.05, 0.3, 0, 2); N('bandpass', 3500, 1800, 0.16, 0.16, 0.02, 3); T('triangle', 260, 200, 0.12, 0.12); break;
      // a blaster: a falling «pew»
      case 'blaster': T('square', 1800, 220, 0.14, 0.12); T('sine', 2600, 300, 0.12, 0.1); N('highpass', 4000, 2000, 0.05, 0.12); break;
      // a railgun: a rising whine, then a crack like the sky splitting
      case 'railgun': T('sawtooth', 300, 3000, 0.2, 0.12); N('highpass', 3000, 9000, 0.2, 0.15); N('highpass', 5000, 1500, 0.12, 0.5, 0.2); T('sine', 120, 35, 0.3, 0.5, 0.2); T('sawtooth', 2400, 400, 0.15, 0.12, 0.2); break;
      /* ---- spells ---- */
      // a bolt of fire: a roar of flame with a crackle
      case 'firebolt': N('lowpass', 2400, 300, 0.25, 0.4); N('bandpass', 600, 2400, 0.16, 0.2, 0, 1.2); T('sawtooth', 180, 90, 0.18, 0.08); N('highpass', 4000, 2500, 0.3, 0.06, 0.05); break;
      // a small flame: a puff and sparks
      case 'ember': N('lowpass', 1600, 400, 0.15, 0.3); N('highpass', 5000, 3000, 0.12, 0.08, 0.03); T('sine', 300, 150, 0.1, 0.1); break;
      // a witch's curse: a low hiss and a falling note
      case 'hex': N('lowpass', 1200, 200, 0.3, 0.3); T('triangle', 440, 220, 0.25, 0.08); N('bandpass', 1800, 700, 0.2, 0.12, 0.05, 3); break;
      // holy light: a bright major chord
      case 'holy': T('sine', 1047, 1047, 0.4, 0.12); T('sine', 1568, 1568, 0.35, 0.08, 0.02); T('sine', 2093, 2093, 0.3, 0.05, 0.04); N('highpass', 6000, 8000, 0.25, 0.06); break;
      // pure magic: a rising ping with a shimmer
      case 'arcane': T('sine', 660, 1320, 0.14, 0.14); T('triangle', 1320, 2640, 0.12, 0.06, 0.02); N('bandpass', 2000, 5000, 0.15, 0.08, 0, 3); T('sine', 220, 110, 0.12, 0.1); break;
      // a spirit: a soft airy bell
      case 'spirit': T('sine', 880, 1175, 0.25, 0.1); T('sine', 1760, 2350, 0.2, 0.05, 0.03); N('bandpass', 1200, 3000, 0.25, 0.1, 0, 2); break;
      // a gust of wind
      case 'gust': N('bandpass', 400, 1600, 0.25, 0.3, 0, 0.8); N('bandpass', 1600, 600, 0.2, 0.2, 0.12, 0.8); T('sine', 500, 900, 0.15, 0.04); break;
      // water: a bloop and a splash
      case 'water': T('sine', 300, 900, 0.07, 0.25); T('sine', 500, 1300, 0.06, 0.15, 0.05); N('lowpass', 1800, 300, 0.25, 0.3, 0.02); N('bandpass', 2400, 900, 0.2, 0.12, 0.04, 2); break;
      // a big wave crashing
      case 'splash': N('lowpass', 2500, 200, 0.6, 0.6); N('bandpass', 3000, 800, 0.5, 0.25, 0.05, 1); T('sine', 200, 60, 0.3, 0.4); T('sine', 400, 1100, 0.06, 0.12, 0.15); T('sine', 350, 1000, 0.06, 0.1, 0.25); break;
      // a magic chime: three bright bells
      case 'chime': T('sine', 1760, 1760, 0.3, 0.08); T('sine', 2637, 2637, 0.25, 0.06, 0.05); T('sine', 3520, 3520, 0.2, 0.05, 0.1); break;
      // the dead: a low chord with a moan in it
      case 'necro': T('sawtooth', 110, 90, 0.4, 0.12); T('sawtooth', 165, 135, 0.4, 0.08); N('bandpass', 600, 300, 0.35, 0.2, 0, 3); T('sine', 55, 40, 0.4, 0.3); break;
      // a ghost: two near notes beating against each other
      case 'ghost': T('sine', 400, 600, 0.5, 0.08); T('sine', 410, 620, 0.5, 0.08); N('bandpass', 900, 1500, 0.5, 0.06, 0, 4); break;
      // a short teleport: down and up again
      case 'blink': T('sine', 1200, 300, 0.15, 0.14); N('bandpass', 4000, 800, 0.15, 0.16, 0, 2); T('sine', 300, 1200, 0.12, 0.08, 0.1); break;
      // a build-up: a rising charge
      case 'charge': T('sawtooth', 120, 600, 0.6, 0.12); N('bandpass', 400, 3000, 0.6, 0.12, 0, 2); T('sine', 240, 1200, 0.6, 0.08); break;
      // a small pop
      case 'pop': T('sine', 600, 120, 0.08, 0.3); N('bandpass', 2000, 500, 0.06, 0.2); break;
      // thunder: a crack and a long rumble
      case 'thunder': N('highpass', 6000, 1500, 0.15, 0.5); N('lowpass', 3000, 60, 1.2, 0.8); T('sine', 70, 30, 0.9, 0.5); N('bandpass', 1200, 300, 0.4, 0.3, 0.15, 1); break;
      // a bell struck once
      case 'bell': T('sine', 523, 520, 1.2, 0.2); T('sine', 1308, 1300, 0.9, 0.1); T('sine', 2093, 2090, 0.6, 0.06); T('sine', 3140, 3130, 0.4, 0.03); break;
      // a beast's roar
      case 'roar': T('sawtooth', 140, 70, 0.7, 0.25); T('sawtooth', 210, 100, 0.7, 0.15, 0.02); N('bandpass', 800, 300, 0.7, 0.3, 0, 1.2); N('lowpass', 500, 80, 0.7, 0.25); break;
      // a wolf's howl
      case 'howl': T('sine', 380, 700, 0.35, 0.14); T('sine', 700, 520, 0.7, 0.14, 0.3); T('sine', 760, 1400, 0.35, 0.04); N('bandpass', 900, 700, 0.9, 0.05, 0, 2); break;
      // a heartbeat
      case 'heartbeat': T('sine', 60, 45, 0.12, 0.6); N('lowpass', 300, 80, 0.1, 0.3); T('sine', 55, 40, 0.15, 0.5, 0.18); N('lowpass', 300, 80, 0.1, 0.25, 0.18); break;
      // blood drawn out: a wet pull
      case 'blood': N('bandpass', 700, 250, 0.3, 0.3, 0, 3); T('sine', 180, 90, 0.3, 0.12); N('lowpass', 400, 100, 0.3, 0.2, 0.05); break;
      // sand: a hissing rush
      case 'sand': N('bandpass', 3000, 1500, 0.4, 0.2, 0, 0.6); N('highpass', 6000, 4000, 0.4, 0.08); break;
      // a plucked string or thread
      case 'string': T('triangle', 880, 860, 0.4, 0.1); T('triangle', 1320, 1300, 0.3, 0.05); N('highpass', 5000, 3000, 0.05, 0.12); break;
      // wings or a cloak: two heavy flaps
      case 'flap': N('lowpass', 900, 300, 0.08, 0.35); N('lowpass', 900, 300, 0.08, 0.3, 0.1); break;
      // machinery: a servo whine and a clunk
      case 'servo': T('sawtooth', 120, 240, 0.25, 0.1); N('bandpass', 1500, 2500, 0.2, 0.1, 0, 5); T('square', 60, 80, 0.25, 0.08); T('sine', 140, 60, 0.1, 0.25, 0.22); break;
      // a phone: a notification blip
      case 'blip': T('sine', 1320, 1320, 0.06, 0.12); T('sine', 1760, 1760, 0.1, 0.12, 0.07); T('square', 880, 880, 0.04, 0.03); break;
      // a clock: tick-tock
      case 'tick': T('square', 3000, 3000, 0.02, 0.08); N('highpass', 6000, 6000, 0.02, 0.1); T('square', 2400, 2400, 0.02, 0.08, 0.12); N('highpass', 5000, 5000, 0.02, 0.1, 0.12); break;
      // playing cards: a riffle and a flick
      case 'card': N('highpass', 5000, 3000, 0.04, 0.2); N('highpass', 5000, 3000, 0.03, 0.15, 0.025); N('bandpass', 2600, 4500, 0.1, 0.16, 0.04, 3); T('triangle', 1600, 1200, 0.04, 0.06, 0.04); break;
      // a chess piece set down on wood
      case 'clack': T('sine', 1400, 900, 0.05, 0.3); T('square', 700, 500, 0.03, 0.08); N('bandpass', 2500, 1500, 0.04, 0.25, 0, 4); T('sine', 220, 180, 0.08, 0.1); break;
      // a pen scratching
      case 'quill': N('bandpass', 3500, 2500, 0.08, 0.2, 0, 6); N('bandpass', 3000, 4500, 0.1, 0.18, 0.08, 6); T('sine', 600, 300, 0.1, 0.06, 0.12); break;
      // money: coins and a register bell
      case 'cash': T('sine', 2400, 2400, 0.06, 0.1); T('sine', 3200, 3200, 0.15, 0.1, 0.05); N('highpass', 7000, 5000, 0.1, 0.12); T('triangle', 1800, 1800, 0.25, 0.06, 0.1); break;
      // eating: three crunchy bites
      case 'munch': N('bandpass', 1800, 900, 0.05, 0.25, 0, 3); N('bandpass', 1600, 800, 0.05, 0.22, 0.09, 3); N('bandpass', 1900, 900, 0.05, 0.2, 0.18, 3); T('sine', 300, 200, 0.05, 0.1); break;
      // a whistle
      case 'whistle': T('sine', 2800, 2800, 0.12, 0.16); T('sine', 2800, 3100, 0.25, 0.16, 0.14); break;
      // a skateboard: wheels rolling and a clack
      case 'skate': N('bandpass', 900, 700, 0.4, 0.15, 0, 1); T('square', 90, 90, 0.3, 0.05); T('sine', 900, 600, 0.04, 0.2, 0.3); N('bandpass', 2400, 1200, 0.04, 0.2, 0.3, 3); break;
      // a sung note: a warm tone with a slight chorus and a breath of air
      case 'note': T('triangle', 784, 784, 0.32, 0.1); T('sine', 788, 792, 0.32, 0.06, 0.01); T('sine', 1568, 1568, 0.22, 0.03); N('highpass', 6000, 5000, 0.08, 0.04); break;
      // a bright major chord rolled up from the bottom
      case 'chord': T('triangle', 523, 523, 0.5, 0.08); T('triangle', 659, 659, 0.45, 0.07, 0.05); T('triangle', 784, 784, 0.42, 0.07, 0.1); T('sine', 1047, 1047, 0.5, 0.07, 0.15); break;
      // a sonic blast: a falling whoosh with a ringing tone inside
      case 'sonic': T('sine', 1400, 380, 0.28, 0.12); N('bandpass', 2400, 600, 0.28, 0.18, 0, 1.5); T('triangle', 880, 880, 0.22, 0.06); break;
      // a diva's high note over a roaring crowd
      case 'diva': T('triangle', 523, 1047, 0.45, 0.11); T('sine', 1047, 1047, 1.0, 0.08, 0.45); T('triangle', 659, 659, 1.0, 0.06, 0.45); T('triangle', 784, 784, 1.0, 0.06, 0.45); N('bandpass', 1100, 900, 1.3, 0.14, 0.4, 0.7); N('highpass', 5000, 4000, 1.0, 0.05, 0.45); break;
      // a police siren: a two-tone wail, up and down
      // a motorbike engine: a growling sawtooth revving up, a rough exhaust rumble under it
      case 'engine': T('sawtooth', 55, 140, 0.55, 0.16); T('square', 110, 260, 0.5, 0.06, 0.05); T('sawtooth', 140, 90, 0.35, 0.1, 0.55); N('lowpass', 500, 260, 0.8, 0.3); N('bandpass', 180, 420, 0.6, 0.18, 0, 3); break;
      // tyres screeching on asphalt
      case 'screech': N('bandpass', 2600, 3300, 0.5, 0.16, 0, 9); T('triangle', 1850, 2050, 0.45, 0.05); T('triangle', 2350, 2200, 0.45, 0.035, 0.03); break;
      // a steel shield struck: a heavy body thump and a ringing clang that hangs a moment
      case 'clang': T('sine', 140, 60, 0.16, 0.4); N('bandpass', 3200, 1400, 0.08, 0.32, 0, 1.6); T('triangle', 1180, 1170, 0.5, 0.09); T('triangle', 1730, 1720, 0.4, 0.06); T('sine', 2610, 2600, 0.3, 0.04); break;
      case 'stormbow': T('triangle', 240, 150, 0.14, 0.24); N('highpass', 7000, 2400, 0.18, 0.26); T('sawtooth', 1800, 220, 0.16, 0.12, 0.03); N('bandpass', 2600, 900, 0.22, 0.16, 0.06, 3); break;
      case 'flintlock': N('highpass', 5000, 1600, 0.05, 0.42); N('lowpass', 2400, 140, 0.24, 0.4); T('square', 150, 60, 0.08, 0.16); T('triangle', 2350, 2340, 0.35, 0.05, 0.03); T('sine', 3520, 3510, 0.28, 0.03, 0.03); break;
      // a heavy iron safe: a deep thud, the bolts sliding home, a lock wheel clicking
      case 'vault': T('sine', 90, 40, 0.4, 0.5); N('lowpass', 900, 120, 0.3, 0.45); T('square', 260, 180, 0.06, 0.12, 0.12); N('bandpass', 3200, 2400, 0.04, 0.2, 0.2, 5); N('bandpass', 3400, 2600, 0.04, 0.18, 0.28, 5); T('sine', 1900, 1900, 0.3, 0.06, 0.3); break;
      // a gold shell from the strongbox: a hollow metal thump and a coin ringing after it
      case 'coinshot': N('lowpass', 1800, 200, 0.12, 0.38); T('triangle', 220, 90, 0.1, 0.22); T('sine', 2400, 2380, 0.22, 0.06, 0.04); T('sine', 3600, 3590, 0.18, 0.04, 0.05); break;
      // mist: a soft airy rush with a glassy shimmer on top
      case 'mist': N('bandpass', 700, 2200, 0.45, 0.22, 0, 1.5); N('highpass', 5000, 7000, 0.35, 0.08, 0.05); T('sine', 1320, 1760, 0.4, 0.04, 0.05); T('sine', 1980, 2640, 0.35, 0.03, 0.12); break;
      // a deck of cards riffled into a fan
      case 'cardfan': N('bandpass', 3800, 3800, 0.03, 0.2, 0, 4); N('bandpass', 3600, 3600, 0.03, 0.18, 0.04, 4); N('bandpass', 3900, 3900, 0.03, 0.17, 0.08, 4); N('bandpass', 3500, 3500, 0.03, 0.15, 0.12, 4); N('highpass', 6000, 4000, 0.12, 0.1, 0.15); break;
      // Kai (the bureau game's own sounds, number for number): the rush of a dash or of the Flow opening, the thump of the Pulse, the Breach let go,
      // a beam hit, the blast at the end of the Breach, a flick of the beam for a basic attack. The running hum of the beam is a live voice in roster22.js
      case 'kdash': N('bandpass', 600, 4200, 0.22, 0.2, 0, 0.8); break;
      // «Soul reaver» executes: a deep blow, a blade's hiss, one stroke of a bell
      case 'soulreap': T('sine', 70, 28, 0.7, 0.6); N('highpass', 9000, 1500, 0.2, 0.4, 0, 0.6); T('sawtooth', 200, 40, 0.4, 0.14, 0.02); T('sine', 523, 500, 1.2, 0.09, 0.05); T('sine', 1046, 1040, 0.9, 0.04, 0.05); break;
      // Daigo: steel shutters slamming together
      case 'dgshut': T('sine', 110, 50, 0.25, 0.5); N('bandpass', 2600, 900, 0.18, 0.35, 0, 3); T('square', 420, 380, 0.12, 0.06, 0.01); N('lowpass', 700, 150, 0.3, 0.3, 0.02, 0.7); break;
      // a handful of steel balls leaving the hand
      case 'dgballs': for (let i = 0; i < 7; i++) T('sine', 2600 + i * 150, 2300, 0.04, 0.07, i * 0.022); N('highpass', 6000, 3000, 0.2, 0.12); break;
      // a reel of the slot machine stopping
      case 'dgreel': T('square', 1800, 1200, 0.03, 0.08); T('sine', 500, 300, 0.05, 0.12); break;
      // an ordinary result: two notes
      case 'dgdud': T('triangle', 660, 660, 0.12, 0.1); T('triangle', 880, 880, 0.18, 0.1, 0.08); T('sine', 1760, 1760, 0.2, 0.04, 0.08); break;
      // the jackpot: bells running up twice over a deep hit
      case 'dgjack': [784, 988, 1175, 1568, 1175, 1568, 1976, 2349].forEach((f, i) => { T('triangle', f, f, 0.25, 0.14, i * 0.09); T('sine', f * 2, f * 2, 0.2, 0.05, i * 0.09); }); T('sine', 90, 30, 0.6, 0.5); [1568, 1976, 2349].forEach(f => T('triangle', f, f, 1.0, 0.07, 0.75)); break;
      // Hayate: a whirlwind let loose
      case 'hytorn': N('bandpass', 300, 1800, 0.8, 0.3, 0, 0.9); N('bandpass', 1500, 400, 0.7, 0.2, 0.1, 0.8); T('sine', 300, 700, 0.6, 0.05); break;
      // the wall of wind rising
      case 'hywall': N('bandpass', 500, 2400, 0.5, 0.26, 0, 1); T('sine', 240, 520, 0.4, 0.07); N('highpass', 5000, 2000, 0.3, 0.1, 0.05); break;
      // the last breath: six cuts in under a second, then the one that ends it
      case 'hylast': for (let i = 0; i < 6; i++) { N('highpass', 8000, 3000, 0.06, 0.22, i * 0.13, 0.7); T('sine', 3800, 3700, 0.2, 0.03, i * 0.13); } T('sine', 100, 30, 0.6, 0.5, 0.86); N('bandpass', 2400, 200, 0.4, 0.35, 0.86, 0.6); break;
      // a new rank: the build-up, the old badge bursting, the fanfare (a short one for a division, a full one for a league)
      case 'rkcharge': T('sawtooth', 70, 300, 1.2, 0.09); T('sine', 140, 600, 1.2, 0.07); N('bandpass', 400, 5000, 1.2, 0.1, 0, 1.5); break;
      case 'rkbreak': N('highpass', 5000, 1200, 0.25, 0.35, 0, 0.7); T('sine', 120, 30, 0.6, 0.6); N('bandpass', 2400, 200, 0.5, 0.35, 0.02, 0.6); break;
      case 'rkfan': T('sine', 90, 34, 0.5, 0.5); [392, 523, 659, 784].forEach((f, i) => { T('triangle', f, f, 0.5, 0.15, i * 0.09); T('sine', f * 2, f * 2, 0.4, 0.05, i * 0.09); }); T('triangle', 1047, 1047, 0.9, 0.16, 0.36); break;
      case 'rkfan2': T('sine', 80, 28, 0.8, 0.6); N('bandpass', 1800, 150, 0.6, 0.3, 0, 0.5); [262, 392, 523, 659, 784, 1047].forEach((f, i) => { T('triangle', f, f, 0.6, 0.15, i * 0.1); T('sawtooth', f / 2, f / 2, 0.5, 0.04, i * 0.1); }); [523, 659, 784, 1047, 1319].forEach(f => { T('triangle', f, f, 1.6, 0.09, 0.62); T('sine', f * 2, f * 2, 1.4, 0.03, 0.62); }); break;
      // Soren: the scythe coming round after a rush (a rising rush of air, the ring of the blade, a low body under it)
      case 'sorreap': N('bandpass', 500, 3600, 0.14, 0.26, 0, 1.2); N('highpass', 7000, 2600, 0.1, 0.26, 0.1, 0.8); T('triangle', 1500, 1420, 0.3, 0.05, 0.1); T('sine', 130, 50, 0.16, 0.28, 0.08); break;
      // the long reach: the ground torn open along a line
      case 'sorreach': T('sine', 85, 30, 0.5, 0.5); N('lowpass', 900, 120, 0.45, 0.4, 0, 0.7); N('bandpass', 2600, 500, 0.2, 0.3, 0.02, 1.5); T('sawtooth', 160, 50, 0.25, 0.14, 0.02); break;
      // stepping into the shadow: a soft hollow rush
      case 'sorstep': N('bandpass', 300, 1400, 0.4, 0.2, 0, 2.5); T('sine', 520, 180, 0.4, 0.07); T('sine', 180, 340, 0.3, 0.06, 0.1); break;
      // the change: a growl climbing for a second, then the blow
      case 'sorform': T('sawtooth', 55, 110, 0.9, 0.16); T('sawtooth', 82, 165, 0.9, 0.1); N('bandpass', 300, 2400, 0.9, 0.2, 0, 1.2); T('sine', 70, 28, 0.7, 0.55, 0.78); N('bandpass', 1800, 120, 0.6, 0.4, 0.78, 0.5); break;
      // going into a body: everything sucked inward
      case 'sorin': N('bandpass', 2400, 300, 0.3, 0.26, 0, 2); T('sine', 300, 70, 0.3, 0.2); T('sawtooth', 90, 60, 0.4, 0.1, 0.1); break;
      // bursting out of it
      case 'sorout': N('highpass', 9000, 2000, 0.1, 0.35, 0, 0.7); N('bandpass', 3000, 300, 0.3, 0.35, 0.03, 0.8); T('sine', 110, 30, 0.5, 0.5, 0.03); T('sawtooth', 240, 60, 0.2, 0.14, 0.03); break;
      // Sigure: a thrust of steel, short and dry
      case 'sgthrust': N('highpass', 8500, 3500, 0.07, 0.3, 0, 0.7); N('bandpass', 3600, 1800, 0.08, 0.16, 0.01, 2); T('sine', 4200, 4100, 0.25, 0.035, 0.02); T('sine', 180, 70, 0.08, 0.16); break;
      // the whirlwind of the third thrust
      case 'sggale': N('bandpass', 400, 2200, 0.45, 0.3, 0, 0.9); N('bandpass', 1800, 500, 0.4, 0.22, 0.1, 0.8); T('sine', 420, 880, 0.35, 0.06); N('highpass', 8000, 3000, 0.08, 0.25, 0, 0.7); break;
      // two blades at once: the hiss of steel and the hum of the other one under it
      case 'sgcleave': N('highpass', 7500, 2200, 0.12, 0.3, 0, 0.7); N('bandpass', 900, 3000, 0.16, 0.22, 0, 1.2); T('sawtooth', 300, 90, 0.22, 0.1, 0.05); T('sine', 620, 600, 0.3, 0.05, 0.05); T('sine', 140, 50, 0.18, 0.25, 0.04); break;
      // the soul leaving the body: two rising voices
      case 'sgsoul': T('sine', 330, 660, 0.5, 0.09); T('sine', 495, 990, 0.5, 0.06, 0.03); N('bandpass', 1200, 3000, 0.45, 0.1, 0, 4); T('sine', 110, 55, 0.3, 0.2); break;
      // and snapping back into it
      case 'sgback': N('bandpass', 3200, 500, 0.22, 0.26, 0, 1.2); T('sine', 880, 220, 0.22, 0.1); T('sine', 90, 40, 0.3, 0.35, 0.16); N('highpass', 7000, 2500, 0.08, 0.22, 0.16, 0.8); break;
      // fate sealed: the held breath before it
      case 'sgcharge': T('sawtooth', 110, 330, 0.75, 0.08); T('sine', 220, 880, 0.75, 0.07); N('bandpass', 600, 4000, 0.75, 0.12, 0, 2); break;
      // and the cut itself
      case 'sgseal': N('highpass', 9500, 1800, 0.16, 0.4, 0, 0.6); N('bandpass', 2500, 200, 0.4, 0.4, 0.02, 0.6); T('sine', 95, 26, 0.7, 0.6, 0.02); T('sine', 3900, 3700, 0.5, 0.04, 0.04); T('sawtooth', 300, 50, 0.3, 0.14, 0.02); break;
      case 'kpulse': T('sine', 120, 32, 0.5, 0.4); N('bandpass', 3000, 200, 0.45, 0.28, 0, 0.5); break;
      case 'kult': T('sawtooth', 80, 640, 1.2, 0.25); N('bandpass', 300, 6000, 1.2, 0.25, 0, 0.6); break;
      case 'khit': N('bandpass', 1700, 1700, 0.09, 0.13, 0, 0.7); T('triangle', 140, 70, 0.08, 0.12); break;
      case 'kboom': T('sine', 90, 26, 0.7, 0.5); N('bandpass', 1400, 90, 0.7, 0.4, 0, 0.4); break;
      case 'kzap': T('square', 900, 220, 0.14, 0.05); N('bandpass', 1700, 1700, 0.07, 0.09, 0, 0.7); break;
      case 'siren':T('sawtooth', 660, 990, 0.42, 0.06); T('sine', 660, 990, 0.42, 0.1); T('sawtooth', 990, 660, 0.42, 0.06, 0.42); T('sine', 990, 660, 0.42, 0.1, 0.42); break;
      // something heavy falling from the sky: a long falling whistle
      case 'falling': T('sine', 2300, 520, 0.7, 0.13); T('sine', 2340, 530, 0.7, 0.05); break;
      // a panicked yelp: a voice-like cry that cracks upward and falls
      case 'yelp': T('sawtooth', 700, 1500, 0.14, 0.12); T('sawtooth', 1500, 1050, 0.4, 0.11, 0.12); N('bandpass', 2200, 1600, 0.5, 0.12, 0, 2.5); T('sine', 1400, 2100, 0.14, 0.05); break;
      // a digital glitch: a stuttering burst of square noise
      case 'glitch': T('square', 1200, 1200, 0.03, 0.08); T('square', 300, 300, 0.03, 0.1, 0.04); T('square', 2400, 2400, 0.025, 0.07, 0.075); N('highpass', 3000, 3000, 0.03, 0.15, 0.1); T('square', 600, 150, 0.06, 0.1, 0.12); break;
      // a lighter: a flint flick and a small whoomph of flame
      case 'lighter': N('highpass', 6000, 4000, 0.025, 0.3); T('square', 2200, 1800, 0.02, 0.06); N('lowpass', 1400, 400, 0.18, 0.22, 0.05); break;
      // a fox's yip: a short rising bark
      case 'yip': T('sawtooth', 700, 1250, 0.06, 0.12); T('sine', 1250, 900, 0.1, 0.12, 0.05); N('bandpass', 1800, 1200, 0.08, 0.1, 0, 3); break;
      // paper tearing
      case 'rip': N('bandpass', 2600, 1800, 0.22, 0.25, 0, 4); N('bandpass', 3600, 2400, 0.12, 0.15, 0.08, 5); N('highpass', 5000, 4000, 0.2, 0.08, 0.02); break;
      // a snake's hiss
      case 'hiss': N('highpass', 5200, 4200, 0.5, 0.2); N('bandpass', 7000, 6000, 0.45, 0.1, 0.04, 3); break;
      // fingers snapped
      case 'snap': N('highpass', 3500, 2500, 0.03, 0.45); T('sine', 1600, 900, 0.03, 0.15); N('bandpass', 1200, 900, 0.05, 0.12, 0.01, 2); break;
      // glasses touching: a high clean clink and its ring
      case 'clink': T('sine', 3100, 3090, 0.5, 0.1); T('sine', 4650, 4630, 0.35, 0.05); T('sine', 3300, 3290, 0.45, 0.06, 0.06); T('sine', 4950, 4930, 0.3, 0.03, 0.06); break;
      // food landing: a soft wet splat
      case 'splat': N('lowpass', 900, 150, 0.14, 0.45); T('sine', 220, 70, 0.1, 0.3); N('bandpass', 1400, 500, 0.08, 0.15, 0.02, 2); break;
      // a rifle bolt worked: two metal clicks
      case 'bolt': T('square', 1800, 1500, 0.025, 0.1); N('highpass', 5000, 3000, 0.03, 0.18); T('square', 1300, 1100, 0.03, 0.1, 0.11); N('highpass', 4500, 2500, 0.035, 0.2, 0.11); break;
      case 'slash': N('highpass', 2600, 700, 0.13, 0.22); T('triangle', 620, 180, 0.1, 0.1); N('bandpass', 700, 2800, 0.07, 0.1, 0, 1.2); break;
      case 'shoot': T('triangle', 880, 260, 0.09, 0.16); N('highpass', 3000, 1500, 0.05, 0.1); T('sine', 160, 70, 0.07, 0.12); break;
      case 'arrow': N('bandpass', 2600, 900, 0.12, 0.22, 0, 2); break;
      case 'cast': T('sine', 380, 880, 0.2, 0.16); N('bandpass', 900, 2400, 0.18, 0.1); break;
      case 'fire': N('lowpass', 1800, 180, 0.5, 0.45); T('sawtooth', 130, 45, 0.35, 0.16); N('bandpass', 2800, 1200, 0.6, 0.07, 0.12, 3); break;
      case 'boom': N('lowpass', 1100, 60, 0.7, 0.75); T('sine', 95, 30, 0.55, 0.6); N('bandpass', 2600, 500, 0.1, 0.3, 0, 1.2); N('lowpass', 500, 90, 0.6, 0.2, 0.25); break;
      case 'bigboom': N('lowpass', 1500, 40, 1.2, 0.95); T('sine', 80, 24, 0.9, 0.8); N('bandpass', 3000, 300, 0.4, 0.3); T('sine', 46, 24, 1.1, 0.45, 0.06); N('lowpass', 420, 70, 0.9, 0.22, 0.5); break;
      case 'zap': T('sawtooth', 1500, 180, 0.13, 0.2); N('highpass', 4000, 1200, 0.16, 0.22); T('square', 70, 50, 0.1, 0.14); break;
      case 'laser': T('sawtooth', 2400, 620, 0.32, 0.15); T('sine', 1250, 2900, 0.22, 0.12); N('highpass', 6000, 2600, 0.3, 0.14); T('square', 110, 70, 0.2, 0.1); break;
      case 'rocket': N('bandpass', 500, 2800, 0.55, 0.42, 0, 1.2); N('lowpass', 900, 160, 0.5, 0.35); T('sawtooth', 160, 70, 0.3, 0.12); break;
      case 'drone': T('square', 1500, 1900, 0.07, 0.07); T('square', 1900, 1500, 0.07, 0.07, 0.08); T('sine', 240, 480, 0.3, 0.1); break;
      case 'overload': T('sawtooth', 90, 900, 0.75, 0.2); T('sine', 180, 1800, 0.75, 0.14); N('bandpass', 400, 5000, 0.75, 0.2, 0, 2); T('square', 60, 40, 0.5, 0.2, 0.7); N('lowpass', 2400, 80, 0.7, 0.6, 0.7); break;
      case 'ice': T('sine', 1900, 2700, 0.16, 0.14); T('triangle', 3300, 1100, 0.26, 0.1); N('highpass', 5000, 2500, 0.12, 0.14); break;
      case 'heal': T('sine', 523, 784, 0.32, 0.16); T('sine', 784, 1047, 0.34, 0.12, 0.09); T('sine', 1568, 2093, 0.4, 0.04, 0.12); break;
      case 'shield': T('sine', 300, 620, 0.25, 0.18); N('bandpass', 1500, 3000, 0.2, 0.08); break;
      case 'dash': N('bandpass', 420, 2600, 0.2, 0.3, 0, 1.5); break;
      case 'dark': T('sawtooth', 210, 55, 0.5, 0.18); N('lowpass', 700, 90, 0.5, 0.3); break;
      case 'void': T('sine', 70, 320, 0.7, 0.3); N('bandpass', 260, 1700, 0.6, 0.2, 0, 3); break;
      case 'quake': N('lowpass', 500, 40, 0.8, 0.9); T('sine', 60, 28, 0.7, 0.7); T('square', 45, 30, 0.3, 0.2); N('bandpass', 1300, 400, 0.14, 0.16, 0.2, 2); break;
      case 'poison': N('bandpass', 700, 250, 0.35, 0.3, 0, 4); T('sine', 240, 120, 0.3, 0.1); break;
      case 'horn': T('sawtooth', 196, 196, 0.5, 0.14); T('sawtooth', 294, 294, 0.5, 0.1, 0.03); T('sine', 98, 98, 0.55, 0.18); N('bandpass', 900, 700, 0.5, 0.05, 0, 3); break;
      case 'cleanse': T('sine', 880, 1760, 0.3, 0.12); T('sine', 1320, 2640, 0.34, 0.08, 0.06); N('highpass', 5000, 7000, 0.3, 0.06); break;
      case 'coin': T('sine', 1250, 1250, 0.06, 0.12); T('sine', 1870, 1870, 0.12, 0.12, 0.06); break;
      case 'level': [523, 659, 784, 1047].forEach((f, i) => T('triangle', f, f, 0.22, 0.16, i * 0.08)); break;
      case 'death': T('sawtooth', 320, 45, 0.8, 0.25); N('lowpass', 900, 80, 0.8, 0.3); T('sine', 70, 28, 0.6, 0.4); break;
      case 'tower': N('lowpass', 1300, 40, 1.4, 0.9); T('sine', 70, 22, 1.1, 0.8); T('sawtooth', 220, 40, 0.9, 0.2); N('bandpass', 1400, 400, 0.14, 0.16, 0.5, 2); N('bandpass', 1000, 300, 0.14, 0.14, 0.8, 2); break;
      case 'towershot': T('square', 520, 140, 0.16, 0.14); N('bandpass', 1400, 500, 0.14, 0.18); break;
      case 'ui': T('sine', 720, 720, 0.045, 0.1); break;
      case 'buy': T('sine', 900, 900, 0.05, 0.12); T('sine', 1350, 1350, 0.1, 0.12, 0.05); T('sine', 1800, 1800, 0.14, 0.1, 0.11); break;
      case 'deny': T('square', 180, 140, 0.12, 0.1); break;
      case 'warn': T('square', 440, 440, 0.09, 0.1); T('square', 440, 440, 0.09, 0.1, 0.14); break;
      case 'recall': T('sine', 260, 1300, 0.9, 0.16); N('bandpass', 600, 3200, 0.9, 0.08); break;
      case 'kill': T('triangle', 392, 392, 0.14, 0.2); T('triangle', 587, 587, 0.2, 0.2, 0.12); T('triangle', 784, 784, 0.3, 0.2, 0.26); break;
      case 'victory': [392, 523, 659, 784, 1047].forEach((f, i) => T('triangle', f, f, 0.5, 0.2, i * 0.16)); break;
      case 'defeat': [392, 330, 262, 196].forEach((f, i) => T('sawtooth', f, f * 0.97, 0.6, 0.14, i * 0.26)); break;
      case 'mvp': [523, 659, 784, 1047, 1319].forEach((f, i) => { T('triangle', f, f, 0.6, 0.14, 0.2 + i * 0.11); T('sine', f * 2, f * 2, 0.5, 0.05, 0.2 + i * 0.11); }); break;
    }
    this.dst = this.out; this.pk = 1;
  },
  // a sound somewhere in the world: quieter with distance from the camera, panned by its side of the screen
  at(name, x, z, v) { const k = clamp(1 - dist(x, z, G.camX, G.camZ) / 52, 0, 1); if (k > 0.03) this.play(name, k * k * (v === undefined ? 1 : v), clamp((x - G.camX) / 34, -0.85, 0.85)); }
};
// interface sounds keep their exact pitch
const SFX_FLAT = { ui: 1, buy: 1, deny: 1, warn: 1, coin: 1, level: 1, kill: 1, victory: 1, defeat: 1, mvp: 1, recall: 1 };
// the sound of each hero's basic attack: hit — a melee blow (played on the target), atk — a shot (played at the shooter), imp — a shot landing.
// A hero's own def.hitSfx wins over this table (false = the hero plays it himself in onDeal)
const HERO_SFX = {
  soren: { hit: 'scythe' }, roxa: { hit: 'mace' }, taiga: { atk: 'bow' }, korvin: { atk: 'flintlock' }, margo: { atk: 'coinshot' }, miro: { atk: 'gunshot' }, kai: { atk: 'kzap' }, velvet: { atk: 'note' }, brand: { hit: 'mace' }, keira: { hit: 'dagger' }, mora: { atk: 'hex', imp: 'ember' }, vale: { atk: 'crossbow' }, oriel: { atk: 'holy' }, groh: { hit: 'stone' },
  nox: { atk: 'zap' }, silva: { atk: 'bow' }, morg: { atk: 'poison' }, aisa: { atk: 'ice' }, cassius: { hit: 'blade' }, zar: { atk: 'void' }, grimm: { hit: 'chain' },
  ragna: { hit: 'axe' }, yuki: { atk: 'spirit' }, virr: { atk: 'rifle' }, lira: { atk: 'gust' }, hald: { hit: 'spear' }, nisa: { atk: 'needle' }, shaya: { hit: 'dagger' },
  fenris: { hit: 'claw' }, reiji: { hit: 'katana' }, vint: { atk: 'blaster' }, toplak: { hit: 'mace' }, kolomba: { atk: 'card' }, kostyan: { hit: 'bone' }, shiro: { hit: 'flesh' },
  kaisei: { atk: 'arcane' }, umbra: { hit: 'shadowblade' }, rampage: { hit: 'scythe' }, hikaru: { atk: 'quill' }, dash: { hit: 'punch' }, tokiko: { atk: 'gunshot' },
  riku: { hit: 'punch' }, ashen: { atk: 'ember' }, chess: { atk: 'clack' }, mei: { hit: 'snip' }, kagari: { hit: 'saw' }, lin: { atk: 'chime' }, kwame: { hit: 'punch' },
  agafya: { hit: 'needle' }, akito: { hit: 'katana' }, frieren: { atk: 'arcane' }, lelouch: { atk: 'clack' }, raul: { hit: 'shadowblade' }, setsuna: { hit: 'katana' },
  reiner: { hit: 'stone' }, jinwoo: { hit: 'dagger' }, megumin: { atk: 'firebolt', imp: 'ember' }, levi: { hit: 'blade' }, zenitsu: { hit: 'thunderblade' }, nereya: { atk: 'water' },
  gubert: { hit: 'pan' }, reisei: { hit: 'kick' }, azzar: { atk: 'necro' }, seiryu: { hit: 'punch' }, marfa: { hit: 'pan' }, anselm: { atk: 'holy' }
};
function heroSfx(u, k) {
  const d = u.def, s = HERO_SFX[d.id];
  if (k === 'hit') { if (d.hitSfx === false) return null; return d.hitSfx || (s && s.hit) || (d.noSlash ? 'impact' : 'slash'); }
  if (k === 'atk') return (s && s.atk) || d.atkSfx || 'shoot';
  return s ? s[k] : null;
}
loadGfx();

/* ===== the player's profile: last choices in the menu and career figures. Everything that must survive a restart (profile, key bindings, graphics, volume)
   is kept twice: in this browser's storage, and, when the page is opened by a signed-in person who may write, in that person's private document
   of the artifact's database (data/users/<id>/profile) — so it follows the account to another browser or computer. The newer copy wins on load ===== */
const PROFILE = { hero: '', lane: 'top', role: 'dmg', diff: 1, games: 0, wins: 0, mvp: 0, kills: 0, deaths: 0, assists: 0, heroes: {}, ts: 0, rk: { orp: 0, peak: 0, g: 0, w: 0, hist: [] }, nick: '', ava: '', frame: 'ember', title: '', fav: [], hist: [], ach: {} };   // rk: the ranked ladder (rating points, best ever, games, wins, the last changes)
// a second copy of the save in IndexedDB: some browsers clear one kind of site storage and keep the other
const IDB = {
  p: null,
  open() { return this.p || (this.p = new Promise(res => { try { const r = indexedDB.open('ashrift', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = r.onblocked = () => res(null); } catch (e) { res(null); } })); },
  async get(k) { const d = await this.open(); if (!d) return null; return new Promise(res => { try { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result === undefined ? null : q.result); q.onerror = () => res(null); } catch (e) { res(null); } }); },
  async set(k, v) { const d = await this.open(); if (!d) return false; return new Promise(res => { try { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(true); t.onerror = t.onabort = () => res(false); } catch (e) { res(false); } }); }
};
const SAVE = {
  ref: null, timer: 0, busy: false, dirty: false, applying: false, fails: 0, state: 'local', onApply: null, onState: null, localOk: false, idbOk: false,
  // can this browser keep anything at all? (a blocked or sandboxed storage throws or reads back nothing)
  probe() { try { localStorage.setItem('ashrift.probe', '1'); this.localOk = localStorage.getItem('ashrift.probe') === '1'; localStorage.removeItem('ashrift.probe'); } catch (e) { this.localOk = false; } },
  loadLocal() { try { const s = JSON.parse(localStorage.getItem('ashrift.profile') || 'null'); if (s && typeof s === 'object') Object.assign(PROFILE, s); } catch (e) { } },
  pack() { return { v: 1, ts: PROFILE.ts, binds: Object.assign({}, BINDS), gfx: Object.assign({}, GFX), vol: SFX.vol, profile: JSON.parse(JSON.stringify(PROFILE)) }; },
  // something changed: stamp it, keep the local copy, and send it to the account after a pause (one write for a burst of changes)
  touch() {
    if (this.applying) return; PROFILE.ts = Date.now(); try { localStorage.setItem('ashrift.profile', JSON.stringify(PROFILE)); } catch (e) { }
    IDB.set('save', this.pack()).then(ok => { if (ok !== this.idbOk) { this.idbOk = ok; if (this.onState) this.onState(); } });
    this.dirty = true; clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 1500);
  },
  async push() {
    if (!this.ref || this.busy || !this.dirty) return; this.busy = true; this.dirty = false;
    try { await this.ref.set(this.pack()); this.fails = 0; this.state = 'cloud'; }
    catch (e) { if (e && (e.code === 'unavailable' || e.code === 'resource_exhausted') && ++this.fails < 4) this.dirty = true; else { this.ref = null; this.state = 'local'; } }   // refused for good (a view-only visitor): stay local
    this.busy = false; if (this.dirty && this.ref) { clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 4000); } if (this.onState) this.onState();
  },
  apply(d) {
    this.applying = true;
    try {
      if (d.binds) { for (const a in BIND_DEF) if (typeof d.binds[a] === 'string' && d.binds[a]) BINDS[a] = d.binds[a]; mapBinds(); saveBinds(); }
      if (d.gfx) for (const k in GFX_DEF) if (typeof d.gfx[k] === typeof GFX_DEF[k]) GFX[k] = d.gfx[k];
      if (typeof d.vol === 'number') SFX.setVol(clamp(d.vol, 0, 1)); saveGfx();
      if (d.profile && typeof d.profile === 'object') { Object.assign(PROFILE, d.profile); try { localStorage.setItem('ashrift.profile', JSON.stringify(PROFILE)); } catch (e) { } }
    } finally { this.applying = false; }
    if (this.onApply) this.onApply();
  },
  async init() {
    // the browser copies first: whichever of localStorage and IndexedDB is newer wins; then ask the browser not to evict them
    this.probe();
    try { const d = await IDB.get('save'); this.idbOk = !!(await IDB.open()); if (d && d.profile && (d.ts || 0) > PROFILE.ts) this.apply(d); else if (this.idbOk && PROFILE.ts) IDB.set('save', this.pack()); } catch (e) { }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); } catch (e) { }
    try {
      if (!window.claude || !claude.use) return; const db = await claude.use('db'), user = await claude.use('user'); if (!db || !user) return;
      const id = await user.id(); if (!id) return; this.ref = db.doc('data/users/' + id + '/profile');
      const snap = await this.ref.get(), d = snap.exists ? snap.data() : null;
      if (d && (d.ts || 0) > PROFILE.ts) this.apply(d); else if (!d || PROFILE.ts > (d.ts || 0)) { this.dirty = true; await this.push(); }
      if (this.ref) this.state = 'cloud';
    } catch (e) { this.ref = null; }
    if (this.onState) this.onState();
  }
};
SAVE.loadLocal();
// the progress code: "ASH1." + base64 of the saved JSON (UTF-8 safe). Reading it back checks the shape before anything is applied
const SAVECODE = {
  make() { try { return 'ASH1.' + btoa(unescape(encodeURIComponent(JSON.stringify(SAVE.pack())))); } catch (e) { return ''; } },
  read(s) {
    try {
      s = String(s || '').replace(/\s+/g, ''); if (!/^ASH1\./.test(s)) return null;
      const d = JSON.parse(decodeURIComponent(escape(atob(s.slice(5))))); if (!d || typeof d !== 'object' || !d.profile || typeof d.profile !== 'object') return null;
      const p = d.profile; if (typeof p.games !== 'number' || (p.rk && typeof p.rk !== 'object')) return null;
      return d;
    } catch (e) { return null; }
  }
};
