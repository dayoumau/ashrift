'use strict';
/* ===== roster, part 50 (heroes 79 and 80). Loaded after roster23.js; uses rfWave / rfScar / sgrAs (roster23), stripHits / dshGhost / rmpArc (roster2), twGhost (roster11), akMat / akCut (roster13).
   79. Daigo — a gambler who fights with his fists. Steel shutters that slam shut on a spot, a handful of pachinko balls, a rush that ends in an uppercut —
       and «The bet»: a slot machine really does hang over his head, its reels spin every second and a half, and whatever they show is added to his damage.
       Three sevens are the jackpot: for six seconds he cannot be killed. (the reference: Kinji Hakari, Jujutsu Kaisen; the jackpot works like Dazzle's Shallow Grave, Dota 2)
   80. Hayate — a drifter with one long sword and the wind for company, Sigure's younger brother. A thrust whose third use throws a whirlwind that lifts enemies off the ground,
       a wall of wind that eats enemy projectiles, a dash through any enemy that can be chained from one to the next, and «Last breath»: he appears beside an enemy
       who is in the air and holds everyone up there while he cuts. No mana; a shield that builds as he moves. (the reference for the mechanics: Yasuo, League of Legends) ===== */

/* ==================================================================== 79. DAIGO ==================================================================== */
const DGO = { c: 0xff4fb0, deep: 0x8a1a5a, gold: 0xf2c84a, gdeep: 0x8a6a10, steel: 0x9aa0aa, pale: 0xffd0ec };
const DGO_LOOK = { bulk: 1.08, h: 1.05, scale: 1.1, c1: 0x16141a, c2: 0x5a5e68, c3: 0x1a1a1e, skin: 0xd8b494, hands: 0xe8e2d4, cuff: 0x16141a, metal: DGO.gold, glow: DGO.c, head: 'gambler', hair: 0xf0e2a0, lin: DGO.c, chest: 'bomber', legs: 'jeans', shoe: 0xf4f0f0, sole: DGO.c, weapon: 'luckfists', wc: 'fist' };
const DGO_MAXCHIP = 4;
// a chip: an ability that touched a hero pays one (up to four); «The bet» burns them all for a better chance at the jackpot
function dgoChip(h, flag) {
  if (flag) { if (flag.paid) return; flag.paid = true; } if ((h.dgChips || 0) >= DGO_MAXCHIP) return; h.dgChips = (h.dgChips || 0) + 1;
  if (FX.near(h.x, h.z, 45)) { FX.sparks(h.x, h.height + 0.4, h.z, { n: 4, color: 0xffffff, color2: DGO.gold, speed: [1, 3], life: [0.25, 0.5], up: 4, w: 0.06 }); FX.text(h.x, h.height + 0.9, h.z, 'фишка ' + h.dgChips, '#ffd36a', 12); }
  if (h === G.player && !h.ai) SFX.play('clink', 0.35);
}
/* ----- Q: the shutters ----- */
let _dgoDoor = null;
function dgoDoor() {
  if (!_dgoDoor) _dgoDoor = { slab: new THREE.BoxGeometry(0.26, 2.8, 4.2).translate(0, 1.4, 0), slat: new THREE.BoxGeometry(0.3, 0.07, 4.24), edge: new THREE.BoxGeometry(0.08, 2.8, 0.1).translate(0, 1.4, 0),
    mSlab: new THREE.MeshBasicMaterial({ color: 0x5c626e }), mSlat: new THREE.MeshBasicMaterial({ color: 0x2c3038 }), mEdge: new THREE.MeshBasicMaterial({ color: DGO.c, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }) };
  const Q = _dgoDoor, g = new THREE.Group(); g.add(new THREE.Mesh(Q.slab, Q.mSlab));
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(Q.slat, Q.mSlat); m.position.y = 0.3 + i * 0.37; g.add(m); }
  for (const z of [-2.1, 2.1]) { const m = new THREE.Mesh(Q.edge, Q.mEdge); m.position.z = z; g.add(m); }
  return g;
}
function dgoShutter(h, x, z, dir, dmg) {
  const R = 2.6, T = 0.42, flag = {}, px = Math.cos(dir), pz = -Math.sin(dir);   // (px, pz): the way the two doors travel, across the line of the cast
  telegraph(h, x, z, R, T, DGO.c); SFX.at('whoosh', x, z, 0.4);
  if (FX.near(x, z, 60)) for (const s of [-1, 1]) {
    const d = dgoDoor(); d.rotation.y = dir;
    FX.add(d, T + 0.5, (k, me, dt, en) => { const t = en.t, rise = Math.min(1, t / 0.14), q = t < T - 0.13 ? 0 : Math.min(1, (t - (T - 0.13)) / 0.13), sink = t > T + 0.3 ? (t - T - 0.3) / 0.2 : 0, off = lerp(3.4, 0.16, q * q); me.position.set(x + px * off * s, -2.8 * (1 - rise) - 2.8 * sink, z + pz * off * s); });
  }
  after(T, () => {
    SFX.at('dgshut', x, z, 1); SFX.at('clang', x, z, 0.6);
    for (const e of enemiesIn(h, x, z, R)) {
      if (e.struct) continue; damage(h, e, dmg, 0); if (!e.alive) continue;
      if (dist(e.x, e.z, x, z) < 1.3 + e.radius * 0.5) stun(h, e, 0.8); else slow(h, e, 0.4, 1.5, 'dgshut');
      if (e.kind === 'hero') dgoChip(h, flag);
      if (FX.near(e.x, e.z, 45)) FX.hit(e.x, e.height * 0.5, e.z, DGO.c, true);
    }
    if (!FX.near(x, z, 60)) return;
    FX.ring(x, z, { r0: 0.4, r1: R + 0.6, color: DGO.c, life: 0.35, tex: 'ringThin' }); FX.shock(x, z, R + 1, 1, 0.3); FX.shake(0.3); FX.hitstop(0.04); FX.light(x, 1.6, z, DGO.c, 2, 12, 0.25);
    for (let i = -3; i <= 3; i++) FX.sparks(x + Math.sin(dir) * i * 0.6, 0.4 + Math.abs(i % 2) * 1.4, z + Math.cos(dir) * i * 0.6, { n: 4, color: 0xffffff, color2: DGO.gold, speed: [4, 11], life: [0.15, 0.4], w: 0.07, up: 3 });
    FX.burst(x, 0.3, z, { smoke: true, n: 7, color: 0x9a948c, color2: 0x3a3632, speed: [1, 4], life: [0.4, 0.8], size: [0.7, 1.5], ring: true, a: 0.4 }); rfScar(x, z, 4, dir, 2.5, DGO.c);
  });
}
/* ----- W: a handful of balls ----- */
function dgoBalls(h, dir, dmg) {
  const cnt = {}, flag = {};
  SFX.at('dgballs', h.x, h.z, 0.8); SFX.at('whoosh', h.x, h.z, 0.35);
  for (let i = 0; i < 7; i++) {
    const a = dir + (i - 3) * 0.085 + rand(-0.03, 0.03);
    shot(h, { dir: a, speed: 30 + rand(-3, 4), range: 8.5 + rand(-0.6, 0.4), w: 0.45, color: 0xd8dce6, size: 0.42, mesh: 'orb', ribbon: 0.3, y: 1.3,
      onHit: e => {
        const n = cnt[e.id] = (cnt[e.id] || 0) + 1; damage(h, e, dmg * (n === 1 ? 1 : 0.3), 0, n > 1 ? { dot: true } : undefined); if (e.kind === 'hero') dgoChip(h, flag);
        if (FX.near(e.x, e.z, 45)) { FX.hit(e.x, e.height * 0.55, e.z, 0xd8dce6, false); FX.sparks(e.x, 1.2, e.z, { n: 4, color: 0xffffff, color2: DGO.gold, speed: [3, 9], life: [0.12, 0.3], w: 0.05 }); } SFX.at('tick', e.x, e.z, 0.4);
      } });
  }
  if (FX.near(h.x, h.z, 50)) FX.sparks(h.x + Math.sin(dir), 1.3, h.z + Math.cos(dir), { n: 10, color: 0xffffff, color2: 0xd8dce6, speed: [6, 14], life: [0.1, 0.25], w: 0.05, dir, spread: 0.5 });
}
/* ----- E: the rush and the uppercut ----- */
function dgoRush(h, x, z, dmg) {
  const flag = {}; let n = 0; SFX.at('dash', h.x, h.z, 0.6);
  dashTo(h, x, z, 27, {
    w: 1.25, ribbon: DGO.c, trail: u => { if (++n % 2 === 0) dshGhost(u, DGO.deep, 0.24, 0.4); },
    onHit: (e, u) => {
      if (e.struct) return; damage(u, e, dmg, 0); if (e.alive) stun(u, e, 0.7, 1.7); if (e.kind === 'hero') dgoChip(u, flag);
      u.anim.castT = u.anim.castDur = 0.42; u.anim.castType = 'dgupper'; u.castLock = 0.2; u.facing = angTo(u.x, u.z, e.x, e.z);
      SFX.at('punch', e.x, e.z, 1); SFX.at('heavy', e.x, e.z, 0.6);
      if (FX.near(e.x, e.z, 50)) { FX.hit(e.x, e.height * 0.6, e.z, DGO.c, true); FX.pillar(e.x, e.z, { r: 0.8, h: 7, color: DGO.c, life: 0.4, op: 0.5 }); FX.ring(e.x, e.z, { r0: 0.3, r1: 2.6, color: DGO.gold, life: 0.3, tex: 'ringThin' }); FX.shock(e.x, e.z, 3, 0.9, 0.3); FX.hitstop(0.06); FX.shake(0.3);
        FX.sparks(e.x, 1.2, e.z, { n: 18, color: 0xffffff, color2: DGO.c, speed: [5, 14], life: [0.15, 0.4], w: 0.08, up: 8 }); }
      return true;
    }
  });
}
/* ----- R: the bet. A slot machine over his head; the reels are real textures that roll ----- */
let _dgoCv = null;
function dgoStrip() {   // one reel: the digits 1…7 from the top down, the seven in red and gold
  if (_dgoCv) return _dgoCv; const c = document.createElement('canvas'); c.width = 64; c.height = 448; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "bold 50px 'Russo One',Arial,sans-serif";
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#1c1626' : '#130f1b'; g.fillRect(0, i * 64, 64, 64); if (i === 6) { g.fillStyle = '#ffd84a'; g.fillText('7', 34, i * 64 + 37); g.fillStyle = '#ff3a7a'; g.fillText('7', 32, i * 64 + 35); } else { g.fillStyle = '#f2ead8'; g.fillText(String(i + 1), 32, i * 64 + 35); } g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, i * 64, 64, 3); }
  return (_dgoCv = c);
}
function dgoMachine(h) {
  if (h.dgM) return h.dgM; const g = new THREE.Group(), M = { g, reels: [], bulbs: [] }, basic = (col, add, op) => new THREE.MeshBasicMaterial({ color: col, transparent: !!add, opacity: op === undefined ? 1 : op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !add });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.34, 0.3), basic(0x241a30)), trim = basic(DGO.gold), face = new THREE.Mesh(new THREE.BoxGeometry(2.62, 1.06, 0.04), basic(0x0c0912)); face.position.z = 0.15; g.add(body, face);
  for (const y of [-0.71, 0.71]) { const m = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.1, 0.36), trim); m.position.y = y; g.add(m); }
  for (const x of [-1.5, 1.5]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.36), trim); m.position.x = x; g.add(m); }
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 0.26), basic(DGO.deep)); top.position.y = 0.92; g.add(top);
  for (let i = 0; i < 3; i++) {
    const tex = new THREE.CanvasTexture(dgoStrip()); tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 1 / 7);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.94), new THREE.MeshBasicMaterial({ map: tex })); m.position.set((i - 1) * 0.86, 0, 0.18); g.add(m); M.reels.push({ m, tex, o: 0 });
  }
  const line = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.035, 0.02), basic(DGO.c, true, 0.8)); line.position.z = 0.2; g.add(line); M.line = line;
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(FX.geo.orb, basic(i % 2 ? DGO.gold : DGO.c, true, 0.9)); b.scale.setScalar(0.16); b.position.set((i - 3) * 0.27, 0.92, 0.15); g.add(b); M.bulbs.push(b); }
  const lev = new THREE.Group(); lev.position.set(1.62, -0.2, 0); const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.8, 6).translate(0, 0.4, 0), basic(0xb8bcc6)), knob = new THREE.Mesh(FX.geo.orb, basic(DGO.c)); knob.scale.setScalar(0.3); knob.position.y = 0.84; lev.add(rod, knob); g.add(lev); M.lever = lev;
  M.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: DGO.c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5 })); M.glow.scale.set(6, 3.4, 1); M.glow.position.z = -0.3; g.add(M.glow);
  g.traverse(o => { if (o.isMesh) o.renderOrder = 14; });
  return (h.dgM = M);
}
function dgoRoll(S) { S.jack = Math.random() < S.jp; if (S.jack) S.d = [7, 7, 7]; else { const r = () => 1 + Math.floor(Math.random() * 7); S.d = [r(), r(), r()]; while (S.d[0] === S.d[1] && S.d[1] === S.d[2]) S.d[2] = r(); } S.pull = G.time; S.stop = [S.next - 0.5, S.next - 0.25, S.next]; S.clk = 0; }
function dgoBet(h) {
  const lv = Math.max(1, h.al[3]), chips = h.dgChips || 0, S = { t0: G.time, until: G.time + 9.2, next: G.time + 1.0, jp: [0.08, 0.11, 0.14][lv - 1] + chips * 0.03, k: 0.010 + 0.003 * lv, d: [1, 1, 1], sum: 0, n: 0, jack: false, end: 0 };
  h.dgChips = 0; h.dgBet = S; dgoRoll(S);
  SFX.at('ultcue', h.x, h.z, 0.7); SFX.at('cash', h.x, h.z, 0.7);
  if (FX.near(h.x, h.z, 60)) { FX.text(h.x, h.height + 3.6, h.z, 'Ставка сделана' + (chips ? ' · фишек: ' + chips : ''), '#ffb8e0', 16); FX.ring(h.x, h.z, { r0: 0.4, r1: 3.6, color: DGO.c, life: 0.45, tex: 'ringThin' }); FX.pillar(h.x, h.z, { r: 0.9, h: 9, color: DGO.deep, life: 0.5, op: 0.5 }); }
  // the machine itself: it hangs over him, always facing the camera
  const M = dgoMachine(h);
  FX.add(M.g, 1e6, (k, me, dt, en) => {
    const gone = h.dgBet !== S || !h.alive; if (gone && !S.end) S.end = G.time; const out = S.end ? Math.min(1, (G.time - S.end) / 0.25) : 0; if (out >= 1) { en.dead = true; return; }
    const pop = Math.min(1, en.t / 0.2), jk = h.jackT > G.time, s = (0.2 + 0.8 * easeOut(pop)) * (1 - out) * (jk ? 1.15 + Math.sin(G.time * 12) * 0.06 : 1);
    me.position.set(h.x, h.height + 1.75 + (h.yOff || 0) + Math.sin(G.time * 2.4) * 0.08, h.z); if (G.camera) me.quaternion.copy(G.camera.quaternion); me.scale.setScalar(s);
    M.reels.forEach((r, i) => { if (!jk && G.time < S.stop[i]) { r.o = (r.o + (dt || 0) * 5.5) % 1; r.tex.offset.y = r.o; r.m.position.y = 0; } else { const d = jk ? 7 : S.d[i], since = jk ? 1 : G.time - S.stop[i]; r.tex.offset.y = (7 - d) / 7; r.m.position.y = since < 0.14 ? -0.07 * Math.sin(since / 0.14 * Math.PI) : 0; } });
    M.bulbs.forEach((b, i) => { const on = jk ? Math.sin(G.time * 22 + i * 0.9) > 0 : (Math.floor(G.time * 6) + i) % 3 === 0; b.material.opacity = on ? 1 : 0.18; if (jk) b.material.color.setHSL((G.time * 0.8 + i / 7) % 1, 1, 0.6); else b.material.color.setHex(i % 2 ? DGO.gold : DGO.c); });
    M.lever.rotation.x = 1.1 * Math.max(0, 1 - Math.abs(G.time - S.pull - 0.16) / 0.16); M.line.material.opacity = 0.5 + 0.3 * Math.sin(G.time * 9);
    if (jk) M.glow.material.color.setHSL((G.time * 0.8) % 1, 1, 0.6); else M.glow.material.color.setHex(DGO.c); M.glow.material.opacity = jk ? 0.8 : 0.4;
  });
  G.actors.push({ update() {
    if (h.dgBet !== S) return false; if (!h.alive) { h.dgBet = null; return false; }
    if (S.jackEnd) { if (G.time >= S.jackEnd) { h.dgBet = null; return false; } return true; }
    // the reels stop one after another: a click for each
    while (S.clk < 3 && G.time >= S.stop[S.clk]) { S.clk++; SFX.at('dgreel', h.x, h.z, 0.5); }
    if (G.time < S.next) return true;
    S.n++;
    if (S.jack) { dgoJackpot(h, S); return true; }
    const sum = S.d[0] + S.d[1] + S.d[2], pct = Math.round(sum * S.k * 100), last = G.time + 1.5 > S.until;
    addBuff(h, { id: 'dgroll', dur: last ? 2.5 : 1.75, dmgOut: 1 + sum * S.k, src: h });
    SFX.at('dgdud', h.x, h.z, 0.4 + sum / 40);
    if (FX.near(h.x, h.z, 55)) { FX.text(h.x, h.height + 3.5, h.z, S.d.join(' · ') + '  →  +' + pct + '% урона', sum >= 15 ? '#ffd36a' : '#ffc8e6', sum >= 15 ? 17 : 14); FX.ring(h.x, h.z, { r0: 0.3, r1: 1.2 + sum * 0.1, color: sum >= 15 ? DGO.gold : DGO.c, life: 0.3, tex: 'ringThin' }); FX.sparks(h.x, h.height + 1.2, h.z, { n: 3 + Math.round(sum / 3), color: 0xffffff, color2: DGO.gold, speed: [2, 6], life: [0.3, 0.6], w: 0.06, grav: -10 }); }
    if (last) { h.dgBet = null; return false; }
    S.next = G.time + 1.5; dgoRoll(S); return true;
  } });
}
// three sevens: six seconds in which nothing can kill him (his health stops at 1), he hits harder and faster, and he will not stand still
function dgoJackpot(h, S) {
  const T = 6; h.jackT = G.time + T; S.jackEnd = h.jackT; for (const b of h.buffs) if (b.id === 'dgroll') b.dead = true;
  addBuff(h, { id: 'dgjack', dur: T, undying: true, dmgOut: 1.25, ms: 0.15, as: 0.25, src: h, every: 0.5, onTick(u) { heal(u, u, u.maxHp * 0.02, true); } });
  SFX.at('dgjack', h.x, h.z, 1); SFX.at('bigboom', h.x, h.z, 0.4);
  if (typeof UI !== 'undefined' && G.player) { UI.announce(h === G.player ? 'ДЖЕКПОТ! 6 секунд вас нельзя убить' : (h.team === G.player.team ? 'Дайго сорвал джекпот' : 'Дайго сорвал джекпот: 6 секунд его не убить'), '#ffd36a'); if (h.team !== G.player.team) SFX.play('warn'); }
  if (!FX.near(h.x, h.z, 70)) return;
  FX.text(h.x, h.height + 3.7, h.z, '7 · 7 · 7   ДЖЕКПОТ!', '#ffe27a', 24); FX.pillar(h.x, h.z, { r: 1.6, h: 15, color: DGO.gold, life: 0.8, op: 0.55 }); FX.explosion(h.x, h.z, 2.5, DGO.gold, { color2: DGO.c });
  FX.ring(h.x, h.z, { r0: 0.5, r1: 8, color: DGO.gold, life: 0.6, tex: 'ringThin' }); FX.ring(h.x, h.z, { r0: 0.4, r1: 6, color: DGO.c, life: 0.7, tex: 'ringThin' }); FX.ripple(h.x, 1.5, h.z, 1.4); FX.shake(0.4); FX.hitstop(0.06); FX.punch(0.6); FX.light(h.x, 3, h.z, DGO.gold, 3, 20, 0.6);
  // while it plays: a ring under his feet running through every colour, coins fountaining out of him
  const ring = new THREE.Mesh(FX.geo.flat, FX.mat('ringThin', DGO.gold, 0.9, true, true)), ring2 = new THREE.Mesh(FX.geo.flat, FX.mat('swirl', DGO.c, 0.5)); ring2.userData.own = true; ring.add(ring2); let acc = 0;
  FX.add(ring, T, (k, me, dt, en) => {
    if (!h.alive) { en.dead = true; return; } const s = (2.1 + Math.sin(en.t * 8) * 0.15) * 2 * RK; me.position.set(h.x, 0.15, h.z); me.scale.set(s, 1, s); me.rotation.y += (dt || 0) * 3; me.material.color.setHSL((en.t * 0.7) % 1, 1, 0.6); ring2.material.color.setHSL((en.t * 0.7 + 0.5) % 1, 1, 0.5); ring2.rotation.y -= (dt || 0) * 7;
    const a = Math.min(1, (T - en.t) / 0.4); me.material.opacity = 0.9 * a; ring2.material.opacity = 0.45 * a;
    acc += dt || 0; if (acc > 0.07) { acc = 0; FX.sparks(h.x, h.height * 0.7, h.z, { n: 3, color: 0xfff2b0, color2: DGO.gold, speed: [3, 8], life: [0.4, 0.8], w: 0.09, grav: -14, up: 7, stretch: 0.02 }); if (Math.random() < 0.3) FX.glow(h.x + rand(-1, 1), h.height + rand(0, 1.5), h.z + rand(-1, 1), 1.2, DGO.gold, 0.2, 'star'); }
  });
}

/* ==================================================================== 80. HAYATE ==================================================================== */
const HYT = { c: 0x7fe8d8, deep: 0x1a7a6c, mid: 0x2aa894, pale: 0xdffaf4, steel: 0xcfd6e2 };
const HYT_LOOK = { bulk: 0.98, h: 1.05, scale: 1.08, c1: 0x1f3a40, c2: 0x2a2e3a, c3: 0x14161c, skin: 0xdcbfa2, hands: 0xdcbfa2, cuff: 0xd8d0bc, metal: 0x9aa2ac, glow: HYT.c, head: 'hayate', hair: 0x2a2420, lin: 0x2a8a80, chest: 'drifter', legs: 'hakama', sh: 'drifter', weapon: 'katana', wc: 'melee' };
const hytStacks = h => (h.hySt && G.time < h.hySt.until ? h.hySt.n : 0);
const hytAir = u => u.alive && !u.struct && u.buffs.some(b => b.stun && b.air > 0 && b.dur > 0.05);   // off the ground right now, whoever threw him
function hytStack(h) {
  const n = Math.min(2, hytStacks(h) + 1); h.hySt = { n, until: G.time + 6 };
  if (n === 2) { SFX.at('gust', h.x, h.z, 0.45); if (FX.near(h.x, h.z, 50)) { FX.ring(h.x, h.z, { r0: 2.2, r1: 0.5, color: HYT.mid, life: 0.3, tex: 'swirl', spin: 9, op: 0.7 }); FX.text(h.x, h.height + 0.9, h.z, 'вихрь готов', '#bff5ea', 13); } }
}
function hytCut(h, e, d) { const crit = h.crit > 0 && Math.random() < h.crit; damage(h, e, d * (crit ? (h.critK || 1.75) : 1), 0, { crit }); if (e.alive && h.onhit) damage(h, e, h.onhit, 1, { dot: true }); }
// the whirlwind as something you can see: rings of wind stacked up, widest at the top, turning. `at()` says where it is; it dies when `at()` returns null
function hytTwister(at, life, scale) {
  const g = new THREE.Group(), rings = [];
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(FX.geo.flat, FX.mat('swirl', i % 2 ? HYT.deep : HYT.mid, 0.6)); m.userData.own = true; m.position.y = 0.25 + i * 0.6; m.userData.r = (0.6 + i * 0.3) * (scale || 1); m.rotation.y = i * 1.1; g.add(m); rings.push(m); }
  let acc = 0;
  return FX.add(g, life, (k, me, dt, en) => {
    const p = en.stop ? null : at(); if (!p) { if (!en.stop) en.stop = en.t; const q = (en.t - en.stop) / 0.3; if (q >= 1) { en.dead = true; return; } for (const m of rings) m.material.opacity = 0.6 * (1 - q); return; }
    me.position.set(p.x, 0, p.z); const a = Math.min(1, en.t / 0.1);
    for (const m of rings) { const s = m.userData.r * 2 * RK * (1 + Math.sin(en.t * 9 + m.position.y) * 0.08); m.scale.set(s, 1, s); m.rotation.y -= (dt || 0) * 20; m.position.x = Math.sin(en.t * 7 + m.position.y * 1.3) * 0.12; m.material.opacity = 0.6 * a; }
    acc += dt || 0; if (acc > 0.04) { acc = 0; FX.sparks(p.x, rand(0.3, 3), p.z, { n: 2, color: HYT.pale, color2: HYT.mid, speed: [3, 8], life: [0.15, 0.35], w: 0.05, ring: true }); if (Math.random() < 0.5) FX.burst(p.x, 0.3, p.z, { smoke: true, n: 1, color: 0xb8b4a8, color2: 0x4a463e, speed: [0.5, 2], life: [0.3, 0.6], size: [0.6, 1.3], a: 0.3 }); }
  });
}
/* ----- Q ----- */
function hytThrust(h, dir, dmg) {
  const L = 5.5, sx = Math.sin(dir), cz = Math.cos(dir), x0 = h.x, z0 = h.z; let any = false;
  for (const e of stripHits(h, x0, z0, dir, L, 0.8)) {
    any = true; hytCut(h, e, dmg);
    if (FX.near(e.x, e.z, 45)) { FX.hit(e.x, e.height * 0.55, e.z, HYT.c, false); akCut(e.x, e.height * 0.55, e.z, 2.2, dir - HPI, rand(-0.25, 0.25), 0.14, HYT.c); FX.sparks(e.x, 1.3, e.z, { n: 6, color: 0xffffff, color2: HYT.c, speed: [5, 12], life: [0.12, 0.28], w: 0.06, dir, spread: 0.5 }); }
  }
  SFX.at('sgthrust', x0, z0, 0.75); if (any) hytStack(h);
  if (!FX.near(x0, z0, 55)) return;
  FX.beam(x0 + sx * 0.8, z0 + cz * 0.8, x0 + sx * L, z0 + cz * L, { color: HYT.mid, w: 0.5, life: 0.16, y: 1.3 }); FX.beam(x0 + sx * 0.8, z0 + cz * 0.8, x0 + sx * (L + 0.4), z0 + cz * (L + 0.4), { color: 0xffffff, w: 0.16, life: 0.1, y: 1.32 });
  FX.glow(x0 + sx * L, 1.3, z0 + cz * L, 1.6, HYT.c, 0.14, 'star');
}
// the third use: a whirlwind that travels on its own and lifts whoever it passes
function hytTornado(h, dir, dmg) {
  h.hySt = null; SFX.at('hytorn', h.x, h.z, 0.9); SFX.at('sgthrust', h.x, h.z, 0.5);
  const p = shot(h, { dir, speed: 23, range: 11, w: 1.35, pierce: true, mesh: false, ribbon: false, color: HYT.c, trail() { },
    onHit: e => { if (e.struct) return; hytCut(h, e, dmg); if (e.alive) stun(h, e, 0.9, 1.9); SFX.at('gust', e.x, e.z, 0.45); if (FX.near(e.x, e.z, 45)) { FX.hit(e.x, e.height * 0.55, e.z, HYT.c, true); FX.pillar(e.x, e.z, { r: 0.9, h: 6, color: HYT.deep, life: 0.5, op: 0.45 }); } } });
  if (FX.near(h.x, h.z, 70)) hytTwister(() => (G.proj.includes(p) ? p : null), 3, 1);
  if (FX.near(h.x, h.z, 55)) { rfWave(h.x, h.z, dir, 3, 0.9, 0.2, 1.2, HYT.mid, HYT.pale); FX.ring(h.x, h.z, { r0: 0.4, r1: 2.4, color: HYT.mid, life: 0.3, tex: 'ringThin' }); }
}
// «Steel tempest» used in the middle of «Sweeping blade»: the cut comes at the end of the dash, all the way round him
function hytSpin(h, q) {
  const R = 2.9; let any = false;
  for (const e of enemiesIn(h, h.x, h.z, R)) { if (e.struct) continue; any = true; hytCut(h, e, q.d); if (q.gale && e.alive) stun(h, e, 0.9, 1.9); if (FX.near(e.x, e.z, 45)) FX.hit(e.x, e.height * 0.55, e.z, HYT.c, q.gale); }
  if (any && !q.gale) hytStack(h);
  h.anim.castT = h.anim.castDur = 0.3; h.anim.castType = 'hyrise'; SFX.at(q.gale ? 'hytorn' : 'katana', h.x, h.z, 0.7);
  if (!FX.near(h.x, h.z, 55)) return;
  rmpArc(h.x, h.z, h.facing, R + 0.2, 5.8, 0.24, HYT.mid, 1.2, false, 0.9); rmpArc(h.x, h.z, h.facing + Math.PI, R * 0.75, 5.8, 0.3, HYT.deep, 0.9, true, 0.7); FX.ring(h.x, h.z, { r0: 0.5, r1: R + 0.3, color: HYT.c, life: 0.28, tex: 'ringThin' });
  if (q.gale) { const c = { x: h.x, z: h.z }; let t = 0; hytTwister(() => ((t += 0.016) < 0.5 ? c : null), 1.2, 1.5); FX.shock(h.x, h.z, R + 1, 0.8, 0.3); }
}
/* ----- W: the wall of wind ----- */
function hytSegX(ax, az, bx, bz, cx, cz, dx, dz) { const r1 = bx - ax, r2 = bz - az, s1 = dx - cx, s2 = dz - cz, den = r1 * s2 - r2 * s1; if (Math.abs(den) < 1e-9) return false; const t = ((cx - ax) * s2 - (cz - az) * s1) / den, u = ((cx - ax) * r2 - (cz - az) * r1) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1; }
function hytWall(h, dir) {
  const lv = Math.max(1, h.al[1]), half = 2.3 + 0.35 * lv, T = 4, sx = Math.sin(dir), cz = Math.cos(dir), px = cz, pz = -sx, prev = new WeakMap(); let cx = h.x + sx * 2, cz0 = h.z + cz * 2, drift = 0, t = 0, acc = 0, ate = 0;
  SFX.at('hywall', cx, cz0, 0.9); SFX.at('gust', cx, cz0, 0.5);
  let fx = null;
  if (FX.near(cx, cz0, 70)) {
    const g = new THREE.Group(), sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), FX.mat('pillar', HYT.mid, 0.45)), sheet2 = new THREE.Mesh(sheet.geometry, FX.mat('pillar', HYT.deep, 0.4)), base = new THREE.Mesh(FX.geo.flat, FX.mat('fill', HYT.c, 0.5));
    sheet.userData.own = sheet2.userData.own = base.userData.own = true; sheet.scale.set(half * 2, 3.6, 1); sheet.position.y = 1.8; sheet2.scale.set(half * 2 * 0.86, 4.6, 1); sheet2.position.set(0, 2.3, 0.05); base.scale.set(half * 2, 1, 0.5); base.position.y = 0.12; g.add(sheet2, sheet, base); g.rotation.y = dir;
    fx = FX.add(g, T + 0.3, (k, me, dt, en) => { me.position.set(cx, 0, cz0); const a = Math.min(1, en.t / 0.2, (T + 0.3 - en.t) / 0.35), grow = Math.min(1, en.t / 0.18); sheet.scale.y = 3.6 * grow; sheet.position.y = 1.8 * grow; sheet2.scale.y = 4.6 * grow; sheet2.position.y = 2.3 * grow; sheet.material.opacity = (0.4 + Math.sin(en.t * 11) * 0.08) * a; sheet2.material.opacity = 0.32 * a; base.material.opacity = 0.5 * a; });
    FX.ring(cx, cz0, { r0: 0.4, r1: half + 0.6, color: HYT.mid, life: 0.35, tex: 'ringThin' });
  }
  G.actors.push({ update(dt) {
    t += dt; if (t >= T) return false;
    const mv = Math.min(dt * 0.8, Math.max(0, 0.7 - drift)); drift += mv; cx += sx * mv; cz0 += cz * mv;   // it creeps forward a little, then stands
    const ax = cx - px * half, az = cz0 - pz * half, bx = cx + px * half, bz = cz0 + pz * half;
    for (let i = G.proj.length - 1; i >= 0; i--) {
      const p = G.proj[i]; if (!p.src || p.src.team === h.team || p.src.struct) continue;
      const q = prev.get(p); let hit = q ? hytSegX(q[0], q[1], p.x, p.z, ax, az, bx, bz) : false;
      if (!hit) { const al = (p.x - cx) * px + (p.z - cz0) * pz, pe = (p.x - cx) * sx + (p.z - cz0) * cz; hit = Math.abs(al) <= half && Math.abs(pe) < 0.5; }
      if (!hit) { if (q) { q[0] = p.x; q[1] = p.z; } else prev.set(p, [p.x, p.z]); continue; }
      if (p.mesh) FX.killMesh(p.mesh); if (p.rib) p.rib.end(); G.proj.splice(i, 1); ate++;
      if (FX.near(p.x, p.z, 50)) { FX.sparks(p.x, p.y || 1.4, p.z, { n: 7, color: 0xffffff, color2: HYT.c, speed: [3, 9], life: [0.15, 0.35], w: 0.06, ring: true }); FX.glow(p.x, p.y || 1.4, p.z, 1.4, HYT.c, 0.15, 'star'); } SFX.at('gust', p.x, p.z, 0.3);
    }
    acc += dt; if (acc > 0.05 && FX.near(cx, cz0, 55)) { acc = 0; const a = rand(-half, half); FX.sparks(cx + px * a, 0.2, cz0 + pz * a, { n: 1, color: HYT.pale, color2: HYT.mid, speed: [0.2, 0.8], life: [0.4, 0.7], up: 7, grav: 0, w: 0.05, stretch: 0.1 }); }
    return true;
  } });
}
/* ----- E: the dash through an enemy ----- */
const HYT_EQ = 0.6;   // how long after «Скользящий клинок» ends a «Стальная буря» still becomes the circle
function hytSweep(h, t, dmg) {
  const n = h.hyE && G.time < h.hyE.until ? h.hyE.n : 0, a = angTo(h.x, h.z, t.x, t.z), L = 5, D2 = { q: null }; let k = 0;
  (t.hyLock || (t.hyLock = {}))[h.id] = G.time + 8; h.hyE = { n: Math.min(2, n + 1), until: G.time + 5 }; h.hyDash = D2;
  damage(h, t, dmg * (1 + 0.25 * n), 1);
  SFX.at('dash', h.x, h.z, 0.5); SFX.at('katana', t.x, t.z, 0.45);
  if (FX.near(t.x, t.z, 50)) { FX.hit(t.x, t.height * 0.55, t.z, HYT.c, false); akCut(t.x, t.height * 0.55, t.z, 2.6, a - HPI, rand(-0.3, 0.3), 0.16, HYT.c); if (n) FX.text(t.x, t.height + 0.8, t.z, '+' + n * 25 + '%', '#bff5ea', 12); }
  dashTo(h, h.x + Math.sin(a) * L, h.z + Math.cos(a) * L, 30, { ribbon: HYT.c, trail: u => { if (++k % 2 === 0 && FX.near(u.x, u.z, 50)) { dshGhost(u, HYT.deep, 0.22, 0.35); FX.sparks(u.x, 0.3, u.z, { n: 2, color: HYT.pale, color2: HYT.mid, speed: [1, 4], life: [0.15, 0.3], w: 0.05, up: 2 }); } } });
}
/* ----- R: the last breath ----- */
function hytLastPick(h, R) {
  let best = null, bd = 1e9; const P = h === G.player && !h.ai;
  for (const o of G.heroes) { if (!o.alive || o.gone || !hostile(h, o) || !hytAir(o) || udist(h, o) > R + o.radius) continue; const d = P ? dist(o.x, o.z, G.mx, G.mz) : udist(h, o); if (d < bd) { bd = d; best = o; } }
  return best;
}
function hytLast(h, tgt, dmg) {
  const T = 1.0, list = enemiesIn(h, tgt.x, tgt.z, 4.5).filter(e => e === tgt || hytAir(e)), y0 = list.map(e => e.yOff || 1.2), x0 = h.x, z0 = h.z;
  const a = angTo(h.x, h.z, tgt.x, tgt.z), q = NAV.nearest(tgt.x - Math.sin(a) * 1.4, tgt.z - Math.cos(a) * 1.4);
  for (const e of list) addBuff(e, { id: 'stun', dur: T, stun: true, air: 0, src: h });   // held where they hang: the height is set every frame below
  h.x = q.x; h.z = q.z; h.path = null; h.order = null; h.facing = a; h.castLock = T; h.windup = 0;
  addBuff(h, { id: 'hylastme', dur: T, dmgIn: 0.5, src: h });
  SFX.at('blink', x0, z0, 0.5); SFX.at('hylast', tgt.x, tgt.z, 1); SFX.at('ultcue', tgt.x, tgt.z, 0.6);
  if (FX.near(x0, z0, 60)) { FX.beam(x0, z0, h.x, h.z, { color: HYT.c, w: 0.6, life: 0.25, y: 1.3 }); for (let i = 1; i <= 3; i++) twGhost(h.rig, HYT.deep, 0.35, 0.4, lerp(x0, h.x, i / 4), lerp(z0, h.z, i / 4)); FX.text(tgt.x, tgt.height + 3, tgt.z, 'Последний вздох', '#bff5ea', 18); }
  let t = 0, cuts = 0, hits = 0;
  G.actors.push({ update(dt) {
    t += dt; const up = Math.min(1, t / 0.12), fall = t > T - 0.1 ? (t - (T - 0.1)) / 0.1 : 0;
    list.forEach((e, i) => { if (e.alive && !e.dash) e.yOff = lerp(lerp(y0[i], 2.3, up), 0, fall); });
    if (h.alive && !h.dash) h.yOff = lerp(2.6 * up, 0, fall);
    if (!h.alive) { for (const e of list) e.yOff = 0; return false; }
    while (hits < 3 && t >= [0.25, 0.55, 0.9][hits]) { const fin = hits === 2; hits++; for (const e of list) if (e.alive) damage(h, e, dmg / 3, 0, fin ? undefined : { dot: true }); if (fin) { SFX.at('bigcut', tgt.x, tgt.z, 0.8); if (FX.near(tgt.x, tgt.z, 60)) { FX.ripple(tgt.x, 1.5, tgt.z, 1.3); FX.hitstop(0.07); FX.shake(0.45); FX.shock(tgt.x, tgt.z, 5, 1, 0.35); FX.ring(tgt.x, tgt.z, { r0: 0.5, r1: 5, color: HYT.c, life: 0.4, tex: 'ringThin' }); for (const e of list) { akCut(e.x, 1.2, e.z, 4.5, rand(TAU), 1.3, 0.26, HYT.c, { slit: true }); FX.pillar(e.x, e.z, { r: 0.8, h: 7, color: HYT.deep, life: 0.45, op: 0.45 }); } } } }
    if (t >= cuts * 0.07 && t < T - 0.12 && FX.near(tgt.x, tgt.z, 60)) { cuts++; const e = list[cuts % list.length]; if (e && e.alive) { akCut(e.x + rand(-0.5, 0.5), 1.4 + (e.yOff || 0) + rand(-0.6, 0.6), e.z + rand(-0.5, 0.5), rand(2.4, 3.8), rand(TAU), rand(-1.2, 1.2), 0.16, cuts % 3 ? HYT.c : 0xffffff); FX.sparks(e.x, 1.4 + (e.yOff || 0), e.z, { n: 3, color: 0xffffff, color2: HYT.c, speed: [4, 10], life: [0.1, 0.25], w: 0.05 }); } }
    if (t < T) return true;
    for (const e of list) e.yOff = 0; h.yOff = 0;
    h.hyFlow = 100; h.hyPenT = G.time + 15; recalcHero(h); addBuff(h, { id: 'hypen', dur: 15, src: h, onEnd(u) { recalcHero(u); } });
    if (FX.near(h.x, h.z, 50)) FX.aura(h, HYT.mid, 15, 1.2, 'ringThin', 3);
    return false;
  } });
}
/* ----- how a bot plays him ----- */
function hytSweepAI(h, mode, tgt) {
  if (mode !== 'fight' || !tgt || tgt.struct || (tgt.hyLock && tgt.hyLock[h.id] > G.time)) return null; const d = udist(h, tgt);
  if (tgt.kind === 'hero' && (h.hp / h.maxHp < 0.45 || foesNear(h, tgt.x, tgt.z, 7) > 2)) return null;   // he does not dive through a hero into a crowd, or when he is already hurt
  return d > 1.8 && d < 5 ? { x: tgt.x, z: tgt.z, unit: tgt } : null;
}
function hytWallAI(h, mode, tgt, nf) {
  if (!nf || nf.range < 5 || udist(h, nf) > 11 || G.time - h.lastDamageT > 0.8) return null; return { x: nf.x, z: nf.z };
}
function hytLastAI(h, mode) { return mode !== 'retreat' && hytLastPick(h, 14) ? { x: h.x, z: h.z } : null; }

HEROES.push(
  /* ================= 79. Daigo ================= */
  {
    id: 'daigo', name: 'Дайго', title: 'Игрок на всё', role: 'front', roleName: 'Игроман', build: 'bruiser', bars: [4, 4, 3, 3], diffc: 2, hitSfx: 'punch',
    lore: 'Дайго проиграл в патинко всё, что имел, кроме кулаков, — и тогда автоматы начали сниться ему наяву. Теперь один из них висит у него над головой, стоит только поставить: барабаны крутятся, цифры падают, и чем они жирнее, тем больнее он бьёт. А когда выпадают три семёрки, с ним вообще ничего нельзя сделать: шесть секунд фарт не даёт ему умереть. Дайго уверен, что удача любит только тех, кто ставит всё.',
    look: DGO_LOOK, stats: ST(680, 96, 300, 34, 60, 3.5, 30, 3.2, 0.8, 9.0, 2.5),
    innate: { name: 'Фишки', icon: 'dgoinn', desc: 'Каждое умение Дайго, задевшее вражеского героя, приносит фишку (до 4). «Ставка» сжигает все фишки разом: каждая добавляет 3% к шансу джекпота на каждом прокруте.', count: h => h.jackT > G.time ? (h.jackT - G.time).toFixed(1) : (h.dgChips ? '●'.repeat(h.dgChips) : '') },
    onDeath(h) { h.dgBet = null; h.jackT = 0; },
    abilities: [
      {
        key: 'Q', name: 'Шаттеры', icon: 'dgoq', cd: 9, cost: 55, range: 7, ind: { type: 'circle', r: 2.6 }, anim: 'dgshutter', animDur: 0.62, lock: 0.3, ai: { t: 'point', delay: 0.42, rad: 2.6 },
        desc: 'В точке (до 7) из земли поднимаются две стальные створки и через 0.4 сек схлопываются. Все враги в радиусе 2.6 получают физический урон: те, кто оказался в середине, оглушены на 0.8 сек, остальные замедлены на 40% на 1.5 сек.',
        cast(h, p) { dgoShutter(h, p.x, p.z, p.dir, D(h, 75, 21, 0.6, 0)); }
      },
      {
        key: 'W', name: 'Горсть шариков', icon: 'dgow', cd: 7, cost: 45, range: 8.5, noReach: true, ind: { type: 'cone', r: 8.5 }, anim: 'toss', animDur: 0.4, lock: 0.2, ai: { t: 'shot', sp: 30, farm: true },
        desc: 'Дайго швыряет веером семь стальных шариков из патинко (до 8.5). Каждый бьёт первого врага на пути: первый шарик по цели наносит полный физический урон, каждый следующий по той же цели — 30%.',
        cast(h, p) { dgoBalls(h, p.dir, D(h, 34, 9, 0.35, 0)); }
      },
      {
        key: 'E', name: 'Напролом', icon: 'dgoe', cd: 11, cost: 50, range: 6.5, ind: { type: 'line', w: 1.6 }, anim: 'charge', animDur: 0.4, lock: 0, ai: { t: 'gap', rad: 2, escape: true },
        desc: 'Рывок к точке (до 6.5). Первый враг на пути получает апперкот: физический урон и подбрасывание на 0.7 сек, а рывок на нём кончается.',
        cast(h, p) { dgoRush(h, p.x, p.z, D(h, 65, 19, 0.75, 0)); }
      },
      {
        key: 'R', name: 'Ставка', icon: 'dgor', cd: 90, cost: 100, range: 0, ind: { type: 'self', r: 3 }, anim: 'dgbet', animDur: 0.7, lock: 0.35, ai: { t: 'buff', ult: true, hp: 0.9 },
        desc: 'Над головой Дайго повисает игровой автомат и крутит барабаны 9 сек — шесть прокрутов, раз в полторы секунды. Сумма трёх выпавших цифр (от 3 до 20) до следующего прокрута прибавляется к его урону: по 1.3 / 1.6 / 1.9% за единицу. Каждый прокрут может выдать <b>три семёрки — джекпот</b> (шанс 8 / 11 / 14% и ещё +3% за каждую фишку): 6 секунд Дайго <b>нельзя убить</b> — здоровье не опускается ниже 1, — он наносит на 25% больше урона, бьёт и бегает быстрее и понемногу лечится.',
        cast(h) { if (h.dgBet) return false; dgoBet(h); }
      }
    ]
  },
  /* ================= 80. Hayate ================= */
  {
    id: 'hayate', name: 'Хаятэ', title: 'Беглый ветер', role: 'assassin', roleName: 'Странник', build: 'duel', bars: [5, 2, 4, 5], diffc: 3, hitSfx: 'katana',
    lore: 'Хаятэ — младший брат Сигурэ, и в ту ночь, когда мост пал, он должен был стоять на посту рядом с ним. Его там не было. С тех пор он нигде не задерживается дольше, чем на одну драку: шляпа за спиной, травинка в зубах, длинный меч и ветер, который почему-то всегда дует ему в спину. Говорят, он ищет брата, чтобы попросить прощения. Говорят и другое — что он боится его найти.',
    look: HYT_LOOK, stats: ST(590, 84, 100, 0, 61, 3.6, 23, 2.6, 0.87, 9.4, 2.7, 0.026),
    innate: { name: 'Путь странника', icon: 'hytinn', desc: 'У Хаятэ нет маны. Шанс критического удара от предметов удвоен, но криты на 10% слабее. <b>Порыв:</b> пока он движется, копится шкала; когда она полна, первый же урон от героя или чудовища превращает её в щит на 1.5 сек. «Стальная буря» перезаряжается тем быстрее, чем выше скорость атаки.', count: h => (h.hyFlow >= 100 ? '★' : Math.floor(h.hyFlow || 0) + '%') },
    init(h) { h.hyFlow = 0; h.hyPx = h.x; h.hyPz = h.z; },
    onRecalc(h) { h.crit = Math.min(1, h.crit * 2); h.critK = 1.575; if (h.hyPenT > G.time) h.apen = Math.min(0.6, h.apen + 0.3); },
    // a full measure of flow turns the next blow from a hero or a monster into a shield
    preHurt(h, src, d, type, o) {
      if (h.hyFlow >= 100 && src && (src.kind === 'hero' || src.kind === 'monster') && !o.dot && d > 0) { h.hyFlow = 0; const b = shield(h, h, 60 + 24 * h.level, 1.5, HYT.c); if (b && FX.near(h.x, h.z, 50)) { FX.ring(h.x, h.z, { r0: 2.4, r1: 0.8, color: HYT.c, life: 0.25, tex: 'ringThin' }); FX.sparks(h.x, 1.3, h.z, { n: 8, color: HYT.pale, color2: HYT.mid, speed: [2, 6], life: [0.2, 0.4], w: 0.06, ring: true }); } SFX.at('gust', h.x, h.z, 0.4); }
      return d;
    },
    onDeath(h) { h.hyDash = null; h.hySt = null; h.yOff = 0; },
    tick(h) {
      const d = dist(h.x, h.z, h.hyPx, h.hyPz); if (d > 0 && d < 3 && h.hyFlow < 100) h.hyFlow = Math.min(100, h.hyFlow + d * 100 / (44 - h.level)); h.hyPx = h.x; h.hyPz = h.z;
      const D2 = h.hyDash; if (D2 && !h.dash) { if (D2.q) { h.hyDash = null; hytSpin(h, D2.q); } else if (!D2.end) D2.end = G.time; else if (G.time > D2.end + HYT_EQ) h.hyDash = null; }   // the dash is over (or was cut short): a tempest asked for on the way, or within HYT_EQ after it, becomes the circle
    },
    abilities: [
      {
        key: 'Q', name: 'Стальная буря', icon: 'hytq', cd: 4, cost: 0, costText: 'без маны', range: 5.5, noReach: true, ind: { type: 'line', w: 1.6, fixed: true }, anim: 'thrust', animDur: 0.3, lock: 0.14, ai: { t: 'shot', sp: 60, farm: true }, active: h => hytStacks(h) >= 2, dashCast: h => !!h.hyDash,
        desc: 'Выпад по линии длиной 5.5: физический урон, может нанести критический удар. Попадание копит заряд (6 сек). С двумя зарядами следующая «Стальная буря» выпускает <b>вихрь</b>: он летит на 11, бьёт всех на пути и подбрасывает на 0.9 сек. Если применить во время «Скользящего клинка» или в течение 0.6 сек после него, удар придётся по кругу в конце рывка (с двумя зарядами — подбрасывает всех в круге). Перезарядка сокращается скоростью атаки (от 4 сек до 1.33 сек).',
        cast(h, p) {
          const d = D(h, 20, 12, 1.0, 0), n = hytStacks(h), cd = Math.max(1.33, 4 * sgrAs(h));
          if (h.hyDash) { h.hyDash.q = { d, gale: n >= 2 }; if (n >= 2) h.hySt = null; return { cd }; }
          if (n >= 2) { hytTornado(h, p.dir, d); after(0, () => { if (h.alive) { h.anim.castT = h.anim.castDur = 0.4; h.anim.castType = 'hyrise'; } }); } else hytThrust(h, p.dir, d);
          return { cd };
        }
      },
      {
        key: 'W', name: 'Стена ветра', icon: 'hytw', cd: 22, cost: 0, costText: 'без маны', range: 2, noReach: true, ind: { type: 'line', w: 6, fixed: true }, anim: 'hyrise', animDur: 0.4, lock: 0.15, ai: { t: 'fn', fn: hytWallAI },
        desc: 'Перед Хаятэ встаёт стена ветра шириной 5.3 / 6 / 6.7 / 7.4 и держится 4 сек. Она <b>гасит все вражеские снаряды</b>, которые в неё влетают: выстрелы, стрелы, заклинания (кроме выстрелов башен). Самих врагов и удары в ближнем бою она не останавливает.',
        cast(h, p) { hytWall(h, p.dir); }
      },
      {
        key: 'E', name: 'Скользящий клинок', icon: 'hyte', cd: 0.5, cost: 0, costText: 'без маны', range: 5, ind: { type: 'target' }, anim: 'thrust', animDur: 0.25, lock: 0, ai: { t: 'fn', fn: hytSweepAI },
        desc: 'Рывок сквозь вражеского героя, миньона или чудовище (до 5) — всегда на одну и ту же длину, 5. Цель получает магический урон. Каждый рывок на 5 сек усиливает следующий на 25% (до +50%). Сквозь одну и ту же цель нельзя пройти снова 8 сек.',
        cast(h, p) {
          const t = p.unit; if (!t || t.struct) return false;
          if (t.hyLock && t.hyLock[h.id] > G.time) { if (h === G.player && !h.ai) { UI.msg('Сквозь эту цель пока нельзя: ' + Math.ceil(t.hyLock[h.id] - G.time) + ' сек'); SFX.play('deny'); } return false; }
          hytSweep(h, t, D(h, 55, 13, 0.25, 0.6));
        }
      },
      {
        key: 'R', name: 'Последний вздох', icon: 'hytr', cd: 70, cost: 0, costText: 'без маны', range: 0, ind: { type: 'self', r: 14 }, anim: 'hylast', animDur: 1.05, lock: 1.0, ai: { t: 'fn', fn: hytLastAI, fnUlt: true },
        desc: 'Только если рядом (до 14) есть <b>подброшенный в воздух</b> вражеский герой — неважно, кем: вихрем самого Хаятэ или умением союзника. Он мгновенно оказывается рядом с ближайшим к курсору из таких, и все подброшенные враги в радиусе 4.5 зависают в воздухе ещё на 1 сек, получая большой физический урон. Сам он в это время получает вдвое меньше урона. После удара «Порыв» полон, а 15 сек его атаки и умения игнорируют ещё 30% защиты.',
        cast(h) {
          const t = hytLastPick(h, 14); if (!t) { if (h === G.player && !h.ai) { UI.msg('Нужен враг в воздухе: сначала подбросьте его вихрём'); SFX.play('deny'); } return false; }
          h.hyDash = null; hytLast(h, t, D(h, 90, 32, 0.9, 0));
        }
      }
    ]
  }
);

/* ---------- icons ---------- */
Object.assign(GLYPH, {
  // a casino chip
  dgoinn(T) { T.O(0, 0, 21, 6); T.C(0, 0, 10); T.cut(() => { for (let i = 0; i < 6; i++) T.rot(i / 6 * TAU, () => T.g.fillRect(-2.5, -25, 5, 8)); T.O(0, 0, 6, 1.6); }); },
  // two slatted shutters closing on each other
  dgoq(T) { T.g.fillRect(-26, -22, 21, 44); T.g.fillRect(5, -22, 21, 44); T.cut(() => { for (let i = 0; i < 4; i++) { T.g.fillRect(-26, -15 + i * 10, 21, 2.5); T.g.fillRect(5, -15 + i * 10, 21, 2.5); } }); T.hi(() => { T.head(-2, 0, 0, 5); T.head(2, 0, Math.PI, 5); }); },
  // a handful of steel balls flying apart
  dgow(T) { T.C(-18, 14, 6); T.C(-4, 2, 5.5); T.C(10, -10, 5); T.C(20, 6, 4.5); T.C(2, 18, 4.5); T.C(-10, -14, 4); T.C(22, -20, 3.5); T.al(0.5, () => { T.S(2, -26, 22, -22, 18); T.S(2, -12, 10, -8, 6); }); },
  // a fist driven upward
  dgoe(T) { T.fist(0, -4, 1.25, -Math.PI / 2); T.al(0.6, () => { T.S(3, -18, 24, -18, 8); T.S(3, 18, 24, 18, 8); T.S(3, 0, 26, 0, 16); }); },
  // a slot machine showing three sevens, its lever at the side
  dgor(T) { T.g.lineWidth = 3.5; T.g.strokeRect(-25, -15, 44, 30); for (const x of [-17, -3, 11]) T.S(3.2, x - 4, -7, x + 4, -7, x - 1, 8); T.S(3, 22, 8, 22, -12); T.C(22, -15, 4.5); T.al(0.5, () => T.g.fillRect(-25, 18, 44, 4)); },
  // a blade inside a curl of wind
  hytinn(T) { T.sword(-16, 18, 16, -18, 6); T.al(0.6, () => { T.A(0, 0, 23, 0.3, 2.4, 3); T.A(0, 0, 23, 3.5, 5.5, 3); }); },
  // a thrust, and a whirlwind rising from its point
  hytq(T) { T.blade(-26, 16, 4, 16, 8); for (let i = 0; i < 4; i++) T.E(12, 14 - i * 10, 5 + i * 3.4, 3.2, 2.6); },
  // a wall of wind: three rising streams, an arrow breaking on them
  hytw(T) { for (const x of [-6, 6, 18]) T.Q(4, x, 24, x + 8, 6, x, -24); T.al(0.6, () => { T.S(3, -27, 0, -15, 0); T.head(-12, 0, 0, 6); }); },
  // a dash straight through a standing figure
  hyte(T) { T.al(0.45, () => { T.C(2, -12, 7); T.P(-8, 24, 2, -3, 12, 24); }); T.blade(-27, 8, 27, -6, 7); T.al(0.6, () => { T.S(2.5, -26, 18, -10, 14); T.S(2.5, -24, -2, -12, -5); }); },
  // a figure hanging in the air, cut across again and again
  hytr(T) { T.al(0.45, () => { T.C(0, -14, 6.5); T.P(-9, 12, 0, -6, 9, 12); }); T.blade(-25, 2, 25, -12, 5); T.blade(-23, -14, 23, 8, 5); T.al(0.5, () => T.g.fillRect(-20, 22, 40, 3)); }
});
