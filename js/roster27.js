'use strict';
/* ===== roster, part 53 (hero 83). Loaded after roster26.js; uses rfPuppet (roster23), mmMark / globalWarn (roster2).
   83. Egida — a combat android, a marksman who lives by her abilities (mechanics after Aigis, «Persona 3»; the name, the look and the numbers are the game's own).
       Innate «Боевой андроид»: damage dealt fills an energy gauge (EG_CAP); when it is full, the next ability spends all of it and comes out stronger (egTake).
       «Пулемётный огонь»: three lines of bullets in a fan, several volleys, through everyone on the lines. «Ракетный залп»: a small homing rocket for every enemy nearby
       (the guidance is Vint's rocket, made lighter) — a little damage and a slow. «Афина»: the spirit of Athena rises behind her and raises the defence of her and her allies.
       «Палладион»: her arm becomes a huge launcher and fires one great rocket across the whole map; it bursts on the first enemy hero, and the farther it has flown, the less it does. ===== */
const EGI = { c: 0x5fd4ff, deep: 0x1a5a8a, gold: 0xffc24a, hot: 0xffa23a, pale: 0xeaf6ff };
const EGI_LOOK = { bulk: 0.9, h: 1.0, scale: 1.04, c1: 0x1c2738, c2: 0xcdd3db, c3: 0x10161f, skin: 0xe6c9b2, hands: 0xcdd3db, cuff: 0xd8a23a, metal: 0xd8a23a, glow: EGI.c, head: 'egida', hair: 0xbfc3cc, chest: 'robot', legs: 'greaves', sh: 'none', weapon: 'none', wc: 'pistol' };
const EGI_ATH = { bulk: 1.15, h: 1.1, scale: 2.2, c1: 0xdfeeff, c2: 0xdfeeff, c3: 0xdfeeff, skin: 0xdfeeff, hands: 0xdfeeff, cuff: 0xdfeeff, metal: 0xdfeeff, glow: EGI.gold, head: 'egathena', chest: 'plate', legs: 'greaves', sh: 'plate', weapon: 'spear', wc: 'thrust' };
const EG_CAP = 100, EG_HERO = 0.12, EG_OTHER = 0.03;   // the gauge; energy per point of damage dealt to a hero and to anything else
const EG_FAR0 = 15, EG_FAR1 = 75, EG_FARK = 0.4;       // «Палладион»: full damage up to EG_FAR0 flown, EG_FARK of it from EG_FAR1 on, a straight line in between

/* ---------- heads ---------- */
// an android girl: platinum hair cut short with a straight fringe, calm cyan eyes that glow, white ear units with a short fin each, a dark jointed neck
HEADS.egida = function (k, C) {
  const hair = C.hair || 0xbfc3cc, hs = 0xa4a9b4, wh = 0xdfe2e6, iris = { g: 0x2fa8d8 }, met = 0xcdd3db, dk = 0x1c2430, gl = { g: EGI.c };
  k.b(0.41, 0.46, 0.4, C.skin, 0, -0.01, 0);
  for (const s of [-1, 1]) k.b(0.1, 0.04, 0.03, wh, s * 0.093, 0.02, 0.203).b(0.05, 0.04, 0.03, iris, s * 0.09, 0.02, 0.211).b(0.02, 0.022, 0.02, 0x0a1420, s * 0.09, 0.02, 0.219)
    .b(0.12, 0.014, 0.03, 0x2a2620, s * 0.093, 0.047, 0.214).b(0.1, 0.016, 0.03, hs, s * 0.095, 0.092, 0.212)
    .y(0.1, 0.1, 0.07, 8, met, s * 0.25, 0.02, 0, 0, 0, HPI).y(0.055, 0.055, 0.08, 8, gl, s * 0.262, 0.02, 0, 0, 0, HPI).b(0.03, 0.22, 0.09, met, s * 0.275, 0.17, -0.03, -0.3, 0, 0).b(0.034, 0.05, 0.05, gl, s * 0.275, 0.27, -0.06);
  k.b(0.026, 0.045, 0.035, C.skin, 0, -0.05, 0.205).b(0.06, 0.012, 0.02, 0xb86a6a, 0, -0.14, 0.2)
    .t(0.47, 0.45, 0.5, 0.48, 0.15, hair, 0, 0.23, -0.01).b(0.49, 0.36, 0.16, hair, 0, 0.07, -0.2).b(0.06, 0.34, 0.3, hair, -0.232, 0.05, -0.03).b(0.06, 0.34, 0.3, hair, 0.232, 0.05, -0.03)
    .b(0.44, 0.07, 0.03, hair, 0, 0.16, 0.208).y(0.19, 0.21, 0.08, 7, dk, 0, -0.27, 0).y(0.23, 0.26, 0.07, 8, met, 0, -0.32, 0).b(0.03, 0.03, 0.02, gl, 0, -0.27, 0.2);
  for (const [x, h, rz] of [[-0.17, 0.16, 0.1], [-0.085, 0.14, 0.04], [0.0, 0.15, 0], [0.085, 0.14, -0.04], [0.17, 0.16, -0.1]]) k.c(0.06, h, 4, hs, x, 0.2 - h * 0.3, 0.212, Math.PI - 0.08, 0, rz);
};
// the spirit of Athena: a tall helmet with cheek guards, a nose guard and a crest from brow to nape, two burning eyes in its shadow
HEADS.egathena = function (k) {
  const st = 0xdfeeff, g = { g: EGI.gold }, g2 = { g: 0xffffff };
  k.b(0.42, 0.48, 0.4, st, 0, 0, 0).t(0.5, 0.48, 0.52, 0.5, 0.22, st, 0, 0.25, 0).b(0.07, 0.36, 0.32, st, -0.24, -0.02, 0.02).b(0.07, 0.36, 0.32, st, 0.24, -0.02, 0.02).b(0.05, 0.28, 0.04, st, 0, 0.05, 0.22)
    .b(0.11, 0.035, 0.03, g2, -0.11, 0.03, 0.213).b(0.11, 0.035, 0.03, g2, 0.11, 0.03, 0.213).b(0.06, 0.26, 0.5, g, 0, 0.5, -0.04).b(0.06, 0.5, 0.1, g, 0, 0.28, -0.3).b(0.52, 0.03, 0.44, g, 0, 0.15, 0);
};

/* ---------- meshes: a small rocket, the great rocket, the launcher ---------- */
const _eg = {};
function egMesh(kind) {
  if (!_eg.mat) { _eg.mat = new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 40, specular: 0x444444 }); _eg.gmat = new THREE.MeshBasicMaterial({ vertexColors: true }); }
  if (!_eg[kind]) {
    const g = new THREE.Group(), k = kit(), wh = 0xc4cad2, dk = 0x1c2430, au = 0xd8a23a, GL = { g: EGI.c }, HOT = { g: 0xffe6b0 };
    if (kind === 'rocket') {
      k.y(0.06, 0.06, 0.5, 6, wh, 0, 0, 0, HPI).c(0.06, 0.2, 6, au, 0, 0, 0.35, HPI).y(0.064, 0.064, 0.05, 6, GL, 0, 0, 0.12, HPI).y(0.05, 0.07, 0.08, 6, dk, 0, 0, -0.28, HPI).y(0.045, 0.045, 0.03, 6, HOT, 0, 0, -0.33, HPI);
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.785; k.b(0.018, 0.15, 0.16, dk, Math.sin(a) * 0.09, Math.cos(a) * 0.09, -0.2, 0, 0, -a); }
    } else if (kind === 'big') {
      k.y(0.34, 0.34, 2.6, 10, wh, 0, 0, 0, HPI).c(0.34, 1.0, 10, au, 0, 0, 1.8, HPI).y(0.36, 0.36, 0.16, 10, dk, 0, 0, 0.9, HPI).y(0.36, 0.36, 0.14, 10, GL, 0, 0, 0.45, HPI).y(0.36, 0.36, 0.14, 10, GL, 0, 0, -0.6, HPI)
        .y(0.28, 0.4, 0.4, 10, dk, 0, 0, -1.5, HPI).y(0.26, 0.26, 0.06, 10, HOT, 0, 0, -1.72, HPI);
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.785; k.b(0.05, 0.6, 0.9, dk, Math.sin(a) * 0.52, Math.cos(a) * 0.52, -1.15, 0, 0, -a).b(0.06, 0.1, 0.9, au, Math.sin(a) * 0.82, Math.cos(a) * 0.82, -1.15, 0, 0, -a); }
    } else {
      k.y(0.42, 0.42, 1.5, 10, wh, 0, 0, 0.5, HPI).y(0.5, 0.5, 0.26, 10, dk, 0, 0, -0.25, HPI).y(0.36, 0.4, 1.4, 10, dk, 0, 0, 1.9, HPI).y(0.46, 0.46, 0.2, 10, wh, 0, 0, 2.6, HPI).y(0.3, 0.3, 0.22, 10, GL, 0, 0, 2.62, HPI)
        .b(0.1, 0.22, 1.8, au, -0.46, 0, 0.7).b(0.1, 0.22, 1.8, au, 0.46, 0, 0.7).b(0.05, 0.05, 1.4, GL, 0, 0.44, 0.5).b(0.05, 0.05, 1.4, GL, 0, -0.44, 0.5).b(0.16, 0.2, 0.5, dk, 0, 0.5, 0.2).b(0.08, 0.1, 0.1, GL, 0, 0.62, 0.3)
        .y(0.44, 0.44, 0.1, 10, au, 0, 0, 1.25, HPI);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.b(0.07, 0.07, 0.9, wh, Math.sin(a) * 0.42, Math.cos(a) * 0.42, 1.75); }
    }
    k.into(g, _eg.mat, _eg.gmat); g.traverse(c => { c.castShadow = false; });
    if (kind !== 'cannon') { const s = glowSprite(0xff9a3a, kind === 'big' ? 7 : 1.8); s.position.set(0, 0, kind === 'big' ? -2.1 : -0.42); g.add(s); }
    _eg[kind] = g;
  }
  return _eg[kind].clone();
}

/* ---------- the innate: the energy gauge ---------- */
function egGain(h, amt) {
  if (h.egFull || !(amt > 0) || h.egE === undefined) return; h.egE = Math.min(EG_CAP, h.egE + amt); if (h.egE < EG_CAP) return;
  h.egFull = true; if (h.isPlayer && !h.ai) SFX.play('level');
  if (FX.near(h.x, h.z, 55)) { FX.ring(h.x, h.z, { r0: 0.4, r1: 3.4, color: EGI.gold, life: 0.6, tex: 'ringThin' }); FX.pillar(h.x, h.z, { r: 0.7, h: 8, color: EGI.gold, life: 0.6, op: 0.5 }); FX.text(h.x, h.height + 1.2, h.z, 'Энергия на пределе', '#ffd98a', 15); SFX.at('charge', h.x, h.z, 0.5); }
}
// an ability asks whether it is the empowered one; if so the gauge is spent
function egTake(h) {
  if (!h.egFull) return false; h.egFull = false; h.egE = 0;
  if (FX.near(h.x, h.z, 55)) { FX.ring(h.x, h.z, { r0: 3, r1: 0.5, color: EGI.gold, life: 0.3, tex: 'ringThin' }); FX.glow(h.x, 1.5, h.z, 4, EGI.gold, 0.25, 'star'); FX.sparks(h.x, 1.4, h.z, { n: 16, color: 0xffffff, color2: EGI.gold, speed: [4, 12], life: [0.2, 0.5], up: 4, w: 0.1 }); SFX.at('overload', h.x, h.z, 0.5); }
  return true;
}
const egFull = h => !!h.egFull;
function egMuzzle(h, side, fwd) { const a = h.facing; return { x: h.x + Math.cos(a) * 0.32 * side + Math.sin(a) * (fwd || 0.9), z: h.z - Math.sin(a) * 0.32 * side + Math.cos(a) * (fwd || 0.9) }; }

/* ---------- Q: machine-gun fire ---------- */
function egGun(h, dir, dmg, emp) {
  const lines = emp ? [-0.36, -0.18, 0, 0.18, 0.36] : [-0.2, 0, 0.2], waves = emp ? 6 : 4;
  for (let w = 0; w < waves; w++) after(0.1 + w * 0.085, () => {
    if (!h.alive || h.stunned) return; const seen = new Map(), m = egMuzzle(h, w % 2 ? 1 : -1), near = FX.near(h.x, h.z, 60);
    for (const a of lines) shot(h, {
      dir: dir + a, x: m.x, z: m.z, y: 1.35, speed: 48, range: 10, w: 0.55, pierce: true, color: emp ? EGI.gold : EGI.hot, mesh: 'bolt', size: 0.42, ribbon: 0.22,
      onHit: e => { const n = seen.get(e.id) || 0; seen.set(e.id, n + 1); damage(h, e, dmg * (n ? 0.4 : 1), 0); if (FX.near(e.x, e.z, 50)) { FX.hit(e.x, (e.height || 2) * 0.5, e.z, EGI.hot, false); if (!n) FX.sparks(e.x, 1.2, e.z, { n: 3, color: 0xffffff, color2: EGI.hot, speed: [3, 8], life: [0.12, 0.3], w: 0.07 }); } }
    });
    SFX.at('gunshot', h.x, h.z, 0.4); if (!near) return;
    FX.glow(m.x, 1.35, m.z, 1.6, 0xffe6b0, 0.07, 'star'); FX.light(m.x, 1.5, m.z, EGI.hot, 1.4, 9, 0.1);
    FX.sparks(m.x, 1.35, m.z, { n: 4, color: 0xfff0c0, color2: EGI.hot, speed: [6, 16], life: [0.08, 0.2], dir, spread: 0.5, w: 0.08 });
    FX.debris(m.x - Math.sin(dir) * 0.3, 1.2, m.z - Math.cos(dir) * 0.3, { n: 1, color: 0xd8a23a, speed: [2, 4], up: 4, size: [0.05, 0.08] });
    if (w === 0) FX.shake(emp ? 0.25 : 0.15);
  });
}

/* ---------- W: a salvo of homing rockets (the guidance of Vint's rocket, lighter and quicker) ---------- */
function egRocket(h, t, dmg, k, pct) {
  const side = k % 2 ? 1 : -1, a = h.facing, vis = FX.near(h.x, h.z, 70) || FX.near(t.x, t.z, 70), m = vis ? egMesh('rocket') : null, e = m ? FX.add(m, 30, null) : null, rib = vis ? FX.ribbon(0xffd9a0, 0.3, 16) : null;
  let x = h.x + Math.cos(a) * 0.5 * side - Math.sin(a) * 0.3, y = 2.4 + (h.yOff || 0), z = h.z - Math.sin(a) * 0.5 * side - Math.cos(a) * 0.3;
  let vx = Math.cos(a) * side * rand(2, 5) + rand(-2, 2), vy = rand(9, 13), vz = -Math.sin(a) * side * rand(2, 5) + rand(-2, 2), sp = 14, age = 0, sm = 0;
  if (m) { m.position.set(x, y, z); FX.glow(x, y, z, 1.4, EGI.hot, 0.14, 'star'); }
  const done = () => { if (e) e.dead = true; if (rib) rib.end(); };
  G.actors.push({
    update(dt) {
      age += dt; const ty = t.height * 0.5 + (t.yOff || 0);
      if (!t.alive || t.gone) { done(); if (vis) FX.explosion(x, z, 0.9, EGI.hot, { smoke: true }); return false; }
      const dx = t.x - x, dy = ty - y, dz = t.z - z, d = Math.hypot(dx, dy, dz) || 0.001, v = Math.hypot(vx, vy, vz) || 1, turn = Math.min(1, dt * (1.5 + age * age * 22));
      sp = Math.min(34, sp + 34 * dt);
      const ux = vx / v + (dx / d - vx / v) * turn, uy = vy / v + (dy / d - vy / v) * turn, uz = vz / v + (dz / d - vz / v) * turn, ul = Math.hypot(ux, uy, uz) || 1;
      vx = ux / ul * sp; vy = uy / ul * sp; vz = uz / ul * sp; x += vx * dt; y = Math.max(0.6, y + vy * dt); z += vz * dt;
      if (d < sp * dt + 0.9 || age > 6) {
        done(); const hx = t.x, hz = t.z; damage(h, t, dmg, 0); if (t.alive) slow(h, t, pct, 1.5, 'egslow');
        if (FX.near(hx, hz, 60)) { FX.explosion(hx, hz, 1.5, EGI.hot, { el: 'fire' }); FX.ring(hx, hz, { r0: 0.3, r1: 2.2, color: EGI.c, life: 0.3, tex: 'ringThin' }); FX.sparks(hx, 1.1, hz, { n: 8, color: 0xfff0c0, color2: EGI.hot, speed: [5, 13], life: [0.15, 0.4], up: 3, w: 0.1 }); }
        SFX.at('boom', hx, hz, 0.4); return false;
      }
      if (!m) return true; m.position.set(x, y, z); m.lookAt(x + vx, y + vy, z + vz); rib.add(x, y, z);
      const bx = x - vx / sp * 0.4, by = y - vy / sp * 0.4, bz = z - vz / sp * 0.4;
      FX.flame(bx, by, bz, { n: 1, color: 0xffe0a8, color2: 0xff6a20, size: [0.3, 0.6], life: [0.08, 0.18], up: 0, speed: [0, 0.4], a: 0.6 });
      sm += dt; if (sm > 0.06) { sm = 0; FX.burst(bx, by, bz, { smoke: true, n: 1, color: 0x9a9aa2, color2: 0x24242a, speed: [0.1, 0.5], life: [0.4, 0.8], size: [0.3, 0.9], up: 0.4, a: 0.26 }); }
      return true;
    }
  });
}
// whom the salvo takes: every enemy hero and lane creature within R, forest monsters and the Guardian only close by (so it does not wake a camp by accident); heroes first, then the nearest
function egTargets(h, R) {
  return enemiesIn(h, h.x, h.z, R).filter(u => !u.struct && (u.kind !== 'monster' && !u.boss || udist(h, u) < 6.5)).sort((a, b) => (b.kind === 'hero') - (a.kind === 'hero') || udist(h, a) - udist(h, b)).slice(0, 8);
}

/* ---------- E: Athena ---------- */
function egAthena(h, dur) {
  if (!FX.near(h.x, h.z, 60)) return; let S = h.egAth;
  if (!S) {
    const rig = buildHero(EGI_ATH, 0xffffff), mb = new THREE.MeshBasicMaterial({ color: 0x1c3f66, transparent: true, opacity: 0.6, depthWrite: false }), mg = new THREE.MeshBasicMaterial({ color: 0xd89a2a, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
    rig.ring.visible = false; rig.root.traverse(o => { if (!o.isMesh) return; const m = o.material; if (!m || m.map) { o.visible = false; return; } o.material = m.isMeshBasicMaterial ? mg : mb; o.castShadow = false; o.renderOrder = 12; });
    // her round shield: a disc with a boss and a rim, carried in front of the left shoulder
    const sh = new THREE.Group(), d0 = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 20), mb), d1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 6, 24), mg), d2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mg);
    d0.rotation.x = HPI; d2.position.z = 0.06; for (const q of [d0, d1, d2]) { q.renderOrder = 12; sh.add(q); } sh.position.set(-0.52, 1.25, 0.52); rig.root.add(sh);
    rig.mats = [new THREE.MeshPhongMaterial()]; S = h.egAth = { rig, mb, mg, sh, busy: 0, s0: rig.root.scale.x || 1 };
  }
  if (G.time < S.busy) return; const rig = S.rig, pu = rfPuppet(rig, h.facing, 'point', dur * 0.7), k0 = S.s0; S.busy = G.time + dur + 0.1;
  FX.add(rig.root, dur, (k, me, dt) => {
    const f = h.facing, x = h.x - Math.sin(f) * 2.3, z = h.z - Math.cos(f) * 2.3; me.position.set(x, 0, z); pu.facing = f; pu.yOff = -2.6 * k0 * Math.max(0, 1 - k * 5, (k - 0.82) * 5.5); animHero(pu, dt || 0.001);
    me.position.x = x; me.position.z = z; me.rotation.y = f; me.scale.setScalar(k0); const a = Math.min(1, k * 6, (1 - k) * 5); S.mb.opacity = 0.6 * a; S.mg.opacity = 0.7 * a; S.sh.position.y = 1.25 + 0.18 * Math.min(1, k * 4);
  });
}

/* ---------- R: Palladion ---------- */
function egFall(dist) { return dist <= EG_FAR0 ? 1 : Math.max(EG_FARK, 1 - (dist - EG_FAR0) / (EG_FAR1 - EG_FAR0) * (1 - EG_FARK)); }
function egPalladion(h, dir, dmg, emp) {
  const sx = Math.sin(dir), cz = Math.cos(dir), T = 0.9, SP = 62, R = emp ? 6 : 4.5;
  const bx = sx > 0 ? (104 - h.x) / sx : (sx < 0 ? (-104 - h.x) / sx : 1e9), bz = cz > 0 ? (104 - h.z) / cz : (cz < 0 ? (-104 - h.z) / cz : 1e9), len = Math.max(12, Math.min(bx, bz, 300));
  h.order = null; h.path = null; h.facing = dir;
  { const lm = new THREE.Mesh(FX.geo.line, FX.mat('line', EGI.hot, 0.2)); lm.position.set(h.x, 0.1, h.z); lm.rotation.y = dir; lm.scale.set(3.2, 1, len); FX.add(lm, T + 0.25, (k, me) => { me.material.opacity = k < 0.8 ? 0.12 + k * 0.3 : 0.36 * (1 - k) / 0.2; }); }
  SFX.at('ultcue', h.x, h.z, 0.7); SFX.at('servo', h.x, h.z, 0.9); SFX.at('charge', h.x, h.z, 0.7);
  const mk = mmMark({ line: true, x: h.x, z: h.z, x2: h.x + sx * len, z2: h.z + cz * len, color: '#ffc27a', until: G.time + T + len / SP });
  globalWarn(h, 'Эгида заряжает «Палладион»', 'Вражеский «Палладион» летит через карту!');
  // the launcher grows out of her right arm and stays on it until the shot has left
  const cn = egMesh('cannon'), arm = () => { const a = h.facing; return { x: h.x + Math.cos(a) * 0.5 + Math.sin(a) * 0.3, z: h.z - Math.sin(a) * 0.5 + Math.cos(a) * 0.3 }; };
  let fired = false, el = 0, acc = 0, tk = 0, kick = 0;
  const ce = FX.add(cn, T + 0.7, (k, me, dt, en) => { const p = arm(), g = Math.min(1, en.t / (T * 0.55)), s = 0.15 + 0.85 * easeOut(g), out = Math.max(0, (en.t - T - 0.35) / 0.35); kick = Math.max(0, kick - (dt || 0) * 4); me.position.set(p.x - sx * kick * 0.8, 1.55 + (h.yOff || 0), p.z - cz * kick * 0.8); me.rotation.y = dir; me.scale.setScalar(s * (1 - out)); });
  const rk = egMesh('big'); rk.visible = false; const re = FX.add(rk, T + len / SP + 0.6, null);
  G.actors.push({
    update(dt) {
      el += dt; acc += dt;
      if (!h.alive || h.stunned) { ce.dead = true; re.dead = true; mk.until = 0; h.castLock = 0; h.anim.castT = 0; if (h.alive) h.cd[3] = Math.min(h.cd[3], 15); return false; }
      if (el < T) {
        if (acc > 0.05 && FX.near(h.x, h.z, 55)) { acc = 0; const p = arm(), mx = p.x + sx * 2.6, mz = p.z + cz * 2.6; FX.implode(mx, 1.55, mz, 2.6, { n: 3, color: emp ? EGI.gold : EGI.c, color2: 0xffffff, life: 0.22, streak: true }); if (el > T * 0.5) FX.glow(mx, 1.55, mz, 1.5 + el * 2.5, emp ? EGI.gold : EGI.c, 0.08); if (Math.random() < 0.4) FX.sparks(p.x, 1.5, p.z, { n: 2, color: 0xffffff, color2: EGI.c, speed: [1, 4], life: [0.2, 0.4], up: 3, w: 0.07 }); }
        return true;
      }
      fired = true; kick = 1; const p0 = arm(), ox = p0.x + sx * 2.8, oz = p0.z + cz * 2.8; let hit = false;
      SFX.at('railgun', ox, oz, 0.9); SFX.at('rocket', ox, oz, 1); SFX.at('bigboom', ox, oz, 0.55); FX.shake(0.6); FX.punch(0.9); FX.shock(ox, oz, 7, 1, 0.45);
      FX.ring(ox, oz, { r0: 0.8, r1: 5, color: EGI.hot, life: 0.4, tex: 'shock', op: 0.8 }); FX.glow(ox, 1.6, oz, 6, 0xffe6b0, 0.2, 'star');
      FX.sparks(ox, 1.5, oz, { n: 26, color: 0xffffff, color2: EGI.hot, speed: [8, 22], life: [0.2, 0.55], dir: dir + Math.PI, spread: 1.2, w: 0.14 });
      FX.burst(h.x - sx * 1.2, 1.2, h.z - cz * 1.2, { smoke: true, n: 10, color: 0xa0a0a8, color2: 0x24242a, speed: [1, 5], life: [0.6, 1.4], size: [1, 2.8], up: 1.5, a: 0.4 });
      const boom = (x, z, main, flown) => {
        const k = emp ? 1 : egFall(flown);
        for (const e of enemiesIn(h, x, z, R)) { if (e.struct) continue; damage(h, e, dmg * k * (e === main || !main ? 1 : 0.6) * (e.kind === 'monster' || e.boss ? 0.5 : 1), 0); }
        SFX.at('bigboom', x, z, 1); SFX.at('boom', x, z, 0.7); if (!FX.near(x, z, 75)) return;
        FX.explosion(x, z, R * 0.9, EGI.hot, { el: 'fire' }); FX.shock(x, z, R + 3, 1.2, 0.5); FX.ring(x, z, { r0: 0.5, r1: R + 1, color: emp ? EGI.gold : EGI.hot, life: 0.5, tex: 'shock', op: 0.9 }); FX.ring(x, z, { r0: 0.5, r1: R, color: 0xffffff, life: 0.3, tex: 'ringThin' });
        FX.pillar(x, z, { r: 1.6, h: 14, color: EGI.hot, life: 0.6, op: 0.6 }); FX.scorch(x, z, R * 0.8, 0x2a1a10, 8); FX.debris(x, 0.4, z, { n: 12, color: 0x3a3a40, speed: [5, 14], up: 12, size: [0.15, 0.45], rad: R * 0.5 });
        FX.sparks(x, 1.4, z, { n: 40, color: 0xfff0c0, color2: EGI.hot, speed: [8, 26], life: [0.3, 0.8], up: 6, w: 0.15 }); FX.burst(x, 1.5, z, { smoke: true, n: 14, color: 0x8e8e96, color2: 0x1c1c20, speed: [1, 5], life: [0.9, 2], size: [1.5, 4], up: 3, a: 0.4, rad: R * 0.4 });
        FX.light(x, 3, z, EGI.hot, 4, 36, 0.5); FX.shake(0.7); FX.hitstop(0.04);
      };
      shot(h, {
        x: ox, z: oz, y: 1.7, dir, speed: SP, range: len, w: 1.5, pierce: false, heroOnly: true, mesh: false, color: EGI.hot, ribbon: 1.3,
        trail: q => {
          rk.visible = true; rk.position.set(q.x, 1.7, q.z); rk.rotation.set(0, dir, tk * 0.21); mk.ox = q.x; mk.oz = q.z; tk++; if (!FX.near(q.x, q.z, 65)) return;
          FX.flame(q.x - sx * 2.1, 1.7, q.z - cz * 2.1, { n: 2, color: 0xffe0a8, color2: 0xff5a10, size: [1.2, 2.6], life: [0.2, 0.5], up: 0.3, a: 0.5, rad: 0.4 });
          FX.burst(q.x - sx * 2.6, 1.7, q.z - cz * 2.6, { smoke: true, n: 1, color: 0x9a9aa2, color2: 0x202024, speed: [0.2, 1.2], life: [0.8, 1.6], size: [1.2, 3], up: 0.6, a: 0.36 });
          if (tk % 2 === 0) FX.sparks(q.x - sx * 2, 1.7, q.z - cz * 2, { n: 2, color: 0xffffff, color2: EGI.hot, speed: [3, 9], life: [0.2, 0.5], dir: dir + Math.PI, spread: 0.9, w: 0.1 });
          if (tk % 3 === 0) FX.light(q.x, 3, q.z, EGI.hot, 2.4, 24, 0.25);
        },
        onHit: (e, q) => { hit = true; boom(e.x, e.z, e, len - q.left); },
        onEnd: (x, z, q) => { re.dead = true; mk.until = 0; if (!hit) boom(x, z, null, len - q.left); }
      });
      return false;
    }
  });
}

/* ---------- bots ---------- */
function egSalvoAI(h, mode, tgt, nf, ab) {
  let hero = 0, n = 0; for (const u of egTargets(h, 10)) { n++; if (u.kind === 'hero') hero++; }
  if (hero && (mode === 'fight' || mode === 'retreat' || h.mana / h.maxMana > 0.5)) return { x: h.x, z: h.z };
  return n >= 4 && mode === 'lane' && h.mana / h.maxMana > 0.6 ? { x: h.x, z: h.z } : null;
}
function egAthenaAI(h, mode, tgt, nf, ab) {
  if (mode === 'retreat') return nf && udist(h, nf) < 9 && h.hp / h.maxHp < 0.6 ? { x: h.x, z: h.z } : null;
  if (mode !== 'fight' || !tgt || tgt.kind !== 'hero' || udist(h, tgt) > 13) return null;
  return h.hp / h.maxHp < 0.8 || G.heroes.some(o => o !== h && o.alive && o.team === h.team && udist(h, o) < 8 && o.hp / o.maxHp < 0.85) ? { x: h.x, z: h.z } : null;
}
function egPallAI(h, mode, tgt, nf, ab) {
  if (mode === 'retreat') return null; let best = null, bs = 0;
  for (const o of G.heroes) {
    if (!o.alive || o.team === h.team || o.inBase || o.gone) continue; const dd = udist(h, o); if (dd > 90) continue; const ohp = o.hp / o.maxHp, f = h.egFull ? 1 : egFall(dd);
    const s = ((ohp < 0.3 ? 2 : 0) + (mode === 'fight' && dd < 16 && ohp < 0.7 ? 1.6 : 0) + (dd < 40 && ohp < 0.45 ? 1 : 0)) * f; if (s > bs) { bs = s; best = o; }
  }
  return best ? aimAt(h, best, 0.9 + udist(h, best) / 62, h.ai.d) : null;
}

HEROES.push(
  /* ================= 83. Egida ================= */
  {
    id: 'egida', name: 'Эгида', title: 'Боевой андроид', role: 'marks', roleName: 'Андроид', build: 'marks', bars: [5, 2, 2, 1], diffc: 2, atkSfx: 'shoot',
    lore: 'Седьмая и последняя машина серии «Палладион» — оружие, собранное, чтобы держать Разлом, когда людей уже не хватит. Её сёстры сгорели одна за другой; Эгида осталась, потому что научилась тому, чего в чертежах не было: выбирать, кого прикрывать. Она говорит ровно и коротко, не понимает шуток и очень старается понять. В её пальцах — стволы, за спиной — ракетные шахты, а где-то в ядре живёт тень богини-воительницы, чьё имя дали её серии.',
    look: EGI_LOOK, stats: ST(575, 80, 330, 38, 55, 3.0, 23, 2.5, 0.78, 9.0, 9.2), projMesh: 'bolt',
    innate: { name: 'Боевой андроид', icon: 'eginn', desc: 'Нанося урон, Эгида копит <b>энергию</b>: 12% урона по героям и 3% урона по остальным, до ' + EG_CAP + '. Когда шкала полна, <b>следующее умение усилено</b> и тратит всю энергию: «Пулемётный огонь» — пять линий и шесть очередей, «Ракетный залп» — по две ракеты в цель, «Афина» — ещё и щит, «Палладион» — без потери урона с расстоянием и с большим взрывом. Полная шкала не убывает.', count: h => h.egFull ? 'МАКС' : Math.floor(h.egE || 0) + '%' },
    init(h) { h.egE = 0; h.egFull = false; h.egAth = null; },
    onDeal(h, t, d, o) { if (!t.struct && d > 0) egGain(h, d * (t.kind === 'hero' ? EG_HERO : EG_OTHER)); },
    tick(h, dt) { if (h.egFull && FX.near(h.x, h.z, 45) && Math.random() < dt * 7) FX.sparks(h.x, 0.4, h.z, { n: 1, color: 0xffffff, color2: EGI.gold, speed: [0.5, 2], life: [0.3, 0.6], up: 7, rad: 0.9, ring: true, grav: 0, w: 0.07, stretch: 0.08 }); },
    abilities: [
      {
        key: 'Q', name: 'Пулемётный огонь', icon: 'egq', cd: 7, cost: 50, range: 10, noReach: true, ind: { type: 'cone', r: 10, narrow: true }, anim: 'shoot', animDur: 0.55, lock: 0.45, active: egFull, ai: { t: 'shot', sp: 48, farm: true }, numLabels: ['Урон одной линии за очередь'],
        desc: 'Эгида открывает огонь с обеих рук: четыре очереди подряд, каждая — три линии пуль веером на 10. Пули пробивают всех врагов на пути и наносят физический урон; если одного врага в одной очереди задело несколько линий, лишние наносят 40%. Вплотную попадают все три линии. <b>Усиленное:</b> пять линий и шесть очередей.',
        cast(h, p) { egGun(h, p.dir, D(h, 13, 2.2, 0.24), egTake(h)); }
      },
      {
        key: 'W', name: 'Ракетный залп', icon: 'egw', cd: 12, cdLv: [14, 13, 12, 11], cost: 65, range: 11, ind: { type: 'self', r: 11 }, anim: 'launch', animDur: 0.6, lock: 0.2, active: egFull, ai: { t: 'fn', fn: egSalvoAI },
        desc: 'Из шахт за спиной вылетает по самонаводящейся ракете в каждого врага в радиусе 11 (не больше восьми; лесных чудовищ берёт только вплотную). От ракет нельзя уклониться: каждая наносит небольшой физический урон и <b>замедляет на 25 / 30 / 35 / 40%</b> на 1.5 сек. Перезарядка 14 / 13 / 12 / 11 сек. <b>Усиленное:</b> по две ракеты в каждую цель.',
        cast(h) {
          const ts = egTargets(h, 11);
          if (!ts.length) { if (h.isPlayer && !h.ai) { UI.msg('Нет врагов в радиусе ракет'); SFX.play('deny'); } return false; }
          const emp = egTake(h), dmg = D(h, 30, 5, 0.25), pct = LV(h, 1, [0.25, 0.3, 0.35, 0.4]);
          ts.forEach((t, k) => { after(k * 0.05, () => { if (h.alive) egRocket(h, t, dmg, k, pct); }); if (emp) after(0.3 + k * 0.05, () => { if (h.alive) egRocket(h, t, dmg, k + 1, pct); }); });
          SFX.at('rocket', h.x, h.z, 0.8); SFX.at('servo', h.x, h.z, 0.5);
          if (FX.near(h.x, h.z, 60)) { FX.ring(h.x, h.z, { r1: 2.2, color: EGI.hot, life: 0.35, tex: 'shock', op: 0.6 }); FX.ring(h.x, h.z, { r1: 11, color: EGI.c, life: 0.5, tex: 'ringThin', op: 0.35 }); FX.burst(h.x, 2.2, h.z, { smoke: true, n: 6, color: 0x9a9aa2, color2: 0x24242a, speed: [0.5, 2.5], life: [0.5, 1.1], size: [0.7, 1.8], up: 1.5, a: 0.35 }); FX.shake(0.15); }
        }
      },
      {
        key: 'E', name: 'Афина', icon: 'ege', cd: 18, cdLv: [22, 20, 18, 16], cost: 80, range: 0, ind: { type: 'self', r: 8 }, anim: 'pray', animDur: 0.5, lock: 0.2, active: egFull, ai: { t: 'fn', fn: egAthenaAI }, numLabels: ['Щит (усиленное)'],
        desc: 'За спиной Эгиды поднимается дух Афины и заслоняет своих щитом: Эгида и союзные герои в радиусе 8 получают <b>+20 / 30 / 40 / 50 защиты</b> на 5 сек. Перезарядка 22 / 20 / 18 / 16 сек. <b>Усиленное:</b> каждый под защитой получает ещё и щит на те же 5 сек.',
        cast(h) {
          const emp = egTake(h), def = LV(h, 2, [20, 30, 40, 50]), sh = D(h, 60, 12, 0.5), dur = 5;
          for (const a of G.heroes) {
            if (!a.alive || a.team !== h.team || udist(h, a) > 8) continue; const b = addBuff(a, { id: 'egathena', dur, def, src: h }); if (emp) shield(h, a, sh, dur, EGI.gold);
            if (b && FX.near(a.x, a.z, 55)) { b.fx = FX.aura(a, EGI.gold, dur, a.radius + 0.7, 'rune2', 2); FX.pillar(a.x, a.z, { r: 0.8, h: 7, color: EGI.gold, life: 0.5, op: 0.45 }); if (a !== h) FX.beam(h.x, h.z, a.x, a.z, { color: EGI.gold, w: 0.3, life: 0.35, y: 1.5 }); }
          }
          SFX.at('holy', h.x, h.z, 0.8); SFX.at('shield', h.x, h.z, 0.7); SFX.at('horn', h.x, h.z, 0.3); egAthena(h, 2.6);
          if (FX.near(h.x, h.z, 60)) { FX.ring(h.x, h.z, { r0: 0.6, r1: 8, color: EGI.gold, life: 0.6, tex: 'ringThin', op: 0.7 }); FX.zone(h.x, h.z, 8, EGI.gold, 0.8, { tex: 'rune2', spin: 1.5, op: 0.4 }); FX.glow(h.x, 3.5, h.z, 6, EGI.gold, 0.3, 'star'); }
        }
      },
      {
        key: 'R', name: 'Палладион', icon: 'egr', cd: 95, cdLv: [110, 95, 80], cost: 120, range: 0, global: true, ind: { type: 'line', w: 3.2, fixed: true, len: 70 }, anim: 'shoot', animDur: 1.3, lock: 1.05, active: egFull, ai: { t: 'fn', fn: egPallAI, fnUlt: true, ult: true }, numLabels: ['Урон вблизи'],
        desc: 'Глобальное умение. Правая рука Эгиды за 0.9 сек раскладывается в огромную пусковую установку и выпускает ракету по прямой <b>через всю карту</b>, сквозь стены и крипов. Ракета взрывается на первом вражеском герое: огромный физический урон ему и 60% — остальным врагам в радиусе 4.5. <b>Чем дальше она пролетела, тем слабее взрыв:</b> полный урон в пределах ' + EG_FAR0 + ', дальше он плавно падает до 40% на ' + EG_FAR1 + ' и больше. Оглушение срывает выстрел. Направление задаётся на поле или щелчком по мини-карте. Перезарядка 110 / 95 / 80 сек. <b>Усиленное:</b> урон не падает с расстоянием, радиус взрыва 6.',
        cast(h, p) { egPalladion(h, p.dir, D(h, 260, 40, 1.4), egTake(h)); }
      }
    ]
  }
);
DMG_K.egida = 1.2;

/* ---------- icons ---------- */
Object.assign(GLYPH, {
  // a battery cell with a bolt in it
  eginn(T) { T.O(0, 2, 19, 4.5); T.S(5, -6, -22, 6, -22); T.hi(() => T.bolt(0, 2, 0.5)); },
  // three lines of bullets fanning out
  egq(T) { for (const a of [-0.42, 0, 0.42]) T.rot(a, () => { T.S(3.2, 0, 14, 0, 4); T.S(3.2, 0, -2, 0, -12); T.P(-3.5, -16, 0, -27, 3.5, -16); }, 0, 22); },
  // rockets leaving in every direction, each on its own curved trail
  egw(T) { for (const [a, s] of [[-1.1, 1], [-0.35, 1], [0.35, -1], [1.1, -1]]) T.rot(a, () => { T.al(0.55, () => T.Q(2.5, 0, 0, 5 * s, -9, 0, -15)); T.P(-3.5, -15, 0, -26, 3.5, -15); T.S(3, 0, -15, 0, -12); }, 0, 18); T.C(0, 18, 4.5); },
  // a round shield with a helmet crest over it
  ege(T) { T.O(0, 6, 17, 4.5); T.C(0, 6, 5); T.al(0.6, () => { T.S(2.5, 0, -6, 0, 0); T.S(2.5, 0, 12, 0, 18); T.S(2.5, -12, 6, -6, 6); T.S(2.5, 6, 6, 12, 6); }); T.A(0, -6, 20, -2.3, -0.84, 4); },
  // one great rocket and the long line it flies
  egr(T) { T.rot(Math.PI / 4, () => { T.P(0, -28, 9, -12, 9, 6, -9, 6, -9, -12); T.P(-9, -2, -17, 10, -9, 8); T.P(9, -2, 17, 10, 9, 8); T.cut(() => T.S(3, -9, -5, 9, -5)); T.al(0.6, () => { T.S(3.5, 0, 10, 0, 28); T.S(2.5, -6, 10, -6, 20); T.S(2.5, 6, 10, 6, 20); }); }); }
});
