'use strict';
/* ===== roster, part 52 (hero 82). Loaded after roster25.js; uses rfPuppet / rfWave / rfScar (roster23), akCut (roster13).
   82. Hoyo Kurotsu — a young sorcerer bound by a vow to the spirit Saya; a mid-lane mage who fights at sword's length
       (mechanics after Yuta Okkotsu, «Jujutsu Kaisen»; the name, the spirit and the look are the game's own).
       Innate: his techniques leave Saya's mark, and his next sword stroke on a marked enemy calls her claws.
       «Клинок клятвы»: a wave of cursed energy off the blade, through everyone on the line. «Объятия Саи»: her hands rise out of the ground and hold whoever stands there.
       «Обратная техника»: a heal and a burst of speed for an ally or himself. «Копирование»: Saya bites an enemy hero and brings back his technique —
       the ability that hero used last goes into the R slot, to be used once, free, at the strength of the ultimate's level.
   How the copy works: the stolen ability is a wrapper object made with Object.create(original) — it inherits the indicator, the range, the animation and the bots' hint,
   and its cast runs the original's cast for Hoyo. Hero-specific abilities that cannot live outside their owner are listed in HOY_NO (found by a test that casts
   every ability in the game as Hoyo — dev.js, devCopyAll); for those the next most recent ability of the same hero is taken instead. ===== */
const HOY = { c: 0xff6aa0, deep: 0x7a1a4a, pale: 0xffd6e6, dark: 0x1c0a16 };
const HOY_LOOK = { bulk: 0.94, h: 1.03, scale: 1.06, c1: 0x2b3340, c2: 0x1e242e, c3: 0x12161c, skin: 0xe6cbb4, hands: 0xe6cbb4, cuff: 0x2b3340, metal: 0xb4b8c6, glow: HOY.c, head: 'hoyo', hair: 0x1c2630, lin: 0xff8aa8, shirt: 0xe8e4ea, chest: 'academy', legs: 'boots', weapon: 'katana', wc: 'melee' };
const HOY_SAYA = { bulk: 1.3, h: 1.12, scale: 2.0, c1: 0x2a1020, c2: 0x1a0a14, c3: 0x12060e, skin: 0xf0e6ee, hands: 0xf0e6ee, cuff: 0x2a1020, metal: 0x6a3a58, glow: HOY.c, head: 'saya', legs: 'boots', weapon: 'none', wc: 'fist' };
const HOY_HOLD = 12;   // seconds a copied technique waits in the slot
// abilities that cannot be copied (letters of the keys, by hero id) and abilities that need their owner's tick for a while after the cast
const HOY_NO = { tokiko: 'E', ashen: 'Q', chess: 'QWE', lin: 'R', akito: 'Q', lelouch: 'E', carlotta: 'W', reiner: 'R', blank: 'W', seiryu: 'R', marfa: 'E', miro: 'Q', hayate: 'R', raaz: 'W' };
const HOY_TICK = { shiro: 'R', riku: 'R', ichigo: 'Q', tanya: 'E', zenitsu: 'R', sigure: 'E', raaz: 'R', lin: 'E' };

/* ---------- heads ---------- */
// a tired young sorcerer: dark teal-black hair in a messy mop, heavy shadows under calm grey eyes, one rose lock falling across the left eye
HEADS.hoyo = function (k, C) {
  const hair = C.hair || 0x1c2630, hs = 0x2b3a48, wh = 0xf2eee8, iris = 0x7a8496, shade = 0x8a6a70, rose = { g: HOY.c };
  k.b(0.41, 0.46, 0.4, C.skin, 0, -0.01, 0);
  for (const s of [-1, 1]) k.b(0.1, 0.036, 0.03, wh, s * 0.093, 0.02, 0.203).b(0.046, 0.036, 0.03, iris, s * 0.09, 0.02, 0.211).b(0.02, 0.024, 0.02, 0x0e1016, s * 0.09, 0.02, 0.219)
    .b(0.12, 0.016, 0.03, 0x16141c, s * 0.093, 0.045, 0.214, 0, 0, s * -0.05).b(0.11, 0.016, 0.025, shade, s * 0.093, -0.012, 0.205).b(0.11, 0.018, 0.03, hair, s * 0.095, 0.085, 0.212, 0, 0, s * 0.06);
  k.b(0.028, 0.05, 0.035, C.skin, 0, -0.05, 0.205).b(0.07, 0.012, 0.02, 0x7a4a48, 0, -0.14, 0.2)
    .t(0.47, 0.45, 0.5, 0.48, 0.15, hair, 0, 0.23, -0.01).b(0.49, 0.4, 0.16, hair, 0, 0.05, -0.2).b(0.06, 0.3, 0.32, hair, -0.232, 0.06, -0.04).b(0.06, 0.3, 0.32, hair, 0.232, 0.06, -0.04)
    .y(0.19, 0.21, 0.08, 7, C.skin, 0, -0.27, 0).y(0.23, 0.26, 0.07, 8, 0x2b3340, 0, -0.32, 0);
  for (const [x, z, h, rx, rz] of [[-0.14, 0.05, 0.2, -0.3, 0.5], [0.0, 0.1, 0.24, -0.5, 0.1], [0.15, 0.02, 0.2, -0.2, -0.6], [-0.05, -0.12, 0.22, 0.5, 0.3], [0.1, -0.14, 0.2, 0.6, -0.3]]) k.c(0.075, h, 4, hair, x, 0.34, z, rx, 0, rz);
  for (const [x, h, rz] of [[-0.17, 0.2, 0.25], [-0.09, 0.26, 0.12], [0.0, 0.18, -0.05], [0.09, 0.22, -0.15], [0.17, 0.17, -0.3]]) k.c(0.06, h, 4, hs, x, 0.25 - h * 0.3, 0.212, Math.PI - 0.1, 0, rz);
  k.c(0.045, 0.34, 4, rose, -0.13, 0.1, 0.226, Math.PI - 0.05, 0, 0.18);
};
// the bound spirit: a long pale mask without a nose, one great eye burning in the middle, a mouth too wide and full of teeth, black hair down to the ground
HEADS.saya = function (k) {
  const mask = 0xf0e6ee, dk = 0x12060e, g = { g: HOY.c }, g2 = { g: 0xffffff };
  k.b(0.46, 0.6, 0.42, mask, 0, 0, 0).o(0.11, g, 0, 0.08, 0.215, 1.1, 1.5, 0.3).o(0.04, g2, 0, 0.08, 0.235, 1, 1.4, 0.3)
    .b(0.38, 0.05, 0.03, g, 0, -0.17, 0.212).b(0.5, 0.2, 0.3, dk, 0, 0.32, -0.06);
  for (let i = -3; i <= 3; i++) k.c(0.022, 0.07, 3, g2, i * 0.05, -0.17, 0.226, i % 2 ? 0 : Math.PI);
  for (const [x, z] of [[-0.25, 0.05], [0.25, 0.05], [-0.2, -0.2], [0.2, -0.2], [0, -0.26], [-0.26, -0.08], [0.26, -0.08]]) k.b(0.09, 1.5, 0.09, dk, x, -0.45, z);
};

/* ---------- Saya: a translucent giant that rises out of the ground for one gesture ---------- */
function hoySaya(h, x, z, dir, pose, dur, sc) {
  if (!FX.near(x, z, 60)) return; const pool = h.hySaya || (h.hySaya = []); let S = pool.find(s => G.time >= s.busy);
  if (!S) {
    if (pool.length >= 2) return;
    const rig = buildHero(HOY_SAYA, 0xffffff), mb = new THREE.MeshBasicMaterial({ color: 0x220c1c, transparent: true, opacity: 0.7, depthWrite: false }), mg = new THREE.MeshBasicMaterial({ color: HOY.c, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    rig.ring.visible = false; rig.root.traverse(o => { if (!o.isMesh) return; const m = o.material; if (!m || m.map) { o.visible = false; return; } o.material = m.isMeshBasicMaterial ? mg : mb; o.castShadow = false; o.renderOrder = 12; });
    rig.mats = [new THREE.MeshPhongMaterial()]; S = { rig, mb, mg, busy: 0, s0: rig.root.scale.x || 1 }; pool.push(S);
  }
  const rig = S.rig, pu = rfPuppet(rig, dir, pose, dur * 0.85), k0 = S.s0 * (sc || 1); rig.root.rotation.y = dir; S.busy = G.time + dur + 0.1;
  FX.add(rig.root, dur, (k, me, dt) => { me.position.set(x, 0, z); pu.yOff = -2.2 * k0 * Math.max(0, 1 - k * 6, (k - 0.8) * 5); animHero(pu, dt || 0.001); me.position.x = x; me.position.z = z; me.scale.setScalar(k0); const a = Math.min(1, k * 7, (1 - k) * 5); S.mb.opacity = 0.7 * a; S.mg.opacity = 0.9 * a; });
  FX.ring(x, z, { r0: 0.4, r1: 2.2 * (sc || 1), color: HOY.deep, life: 0.4, tex: 'shock', op: 0.6 });
}
function hoyMotes(x, y, z, n, rad) { if (FX.near(x, z, 50)) FX.burst(x, y, z, { n, color: HOY.pale, color2: HOY.c, speed: [0.3, 1.6], life: [0.4, 0.9], size: [0.35, 0.04], up: 2.2, rad: rad || 0.7 }); }

/* ---------- the innate: Saya's mark and her claws ---------- */
function hoyMark(h, t) {
  const id = 'hoymark' + h.id, old = t.buffs.find(q => q.id === id); if (old && old.dur > 3.2) return;   // a ticking technique does not redraw the mark every tick
  const b = addBuff(t, { id, dur: 4, src: h }); if (b && FX.near(t.x, t.z, 50)) b.fx = FX.aura(t, HOY.c, 4, t.radius + 0.55, 'ringThin', 5);
}
function hoyClaw(h, t) {
  damage(h, t, 16 + 6 * h.level + 0.22 * h.ap, 1, { hoyS: true }); SFX.at('cut', t.x, t.z, 0.7); SFX.at('ghost', t.x, t.z, 0.3);
  if (!FX.near(t.x, t.z, 50)) return; const H = (t.height || 2) * 0.55, a = angTo(h.x, h.z, t.x, t.z);
  for (let i = -1; i <= 1; i++) akCut(t.x + Math.cos(a) * i * 0.45, H + 0.15, t.z - Math.sin(a) * i * 0.45, 2.6, a + HPI, 0.9 + i * 0.08, 0.2, HOY.c, { slit: i === 0 });
  FX.hit(t.x, H, t.z, HOY.c, true); FX.glow(t.x, H, t.z, 2.6, HOY.c, 0.14, 'flare'); hoyMotes(t.x, H, t.z, 5);
  if (t.kind === 'hero') hoySaya(h, t.x - Math.sin(a) * 2.2, t.z - Math.cos(a) * 2.2, a, 'cleave', 0.55, 0.62);
}

/* ---------- Q: a wave of cursed energy off the blade ---------- */
function hoyWave(h, dir, dmg) {
  SFX.at('slash', h.x, h.z, 0.8); SFX.at('whoosh', h.x, h.z, 0.5); SFX.at('shadowblade', h.x, h.z, 0.4); let n = 0;
  if (FX.near(h.x, h.z, 55)) { rfWave(h.x, h.z, dir, 3.4, 1.0, 0.2, 1.2, HOY.c); FX.light(h.x + Math.sin(dir) * 2, 1.6, h.z + Math.cos(dir) * 2, HOY.c, 1.6, 10, 0.25); }
  shot(h, { dir, speed: 38, range: 9, w: 1.15, pierce: true, color: HOY.c, mesh: false, ribbon: false, y: 1.2,
    trail(p) { if (!FX.near(p.x, p.z, 55)) return; if (++n % 2 === 0) rfWave(p.x - Math.sin(dir) * 1.6, p.z - Math.cos(dir) * 1.6, dir, 2.4, 0.7, 0.15, 1.15, HOY.c); FX.trail(p.x, 1.2, p.z, HOY.c, 0.8, 2); if (n % 3 === 0) FX.sparks(p.x, 0.3, p.z, { n: 2, color: 0xffffff, color2: HOY.c, speed: [1, 5], life: [0.15, 0.35], up: 3, w: 0.06 }); },
    onHit(e) {
      damage(h, e, dmg, 1); SFX.at('cut', e.x, e.z, 0.6);
      if (FX.near(e.x, e.z, 50)) { FX.hit(e.x, e.height * 0.55, e.z, HOY.c, true); akCut(e.x, e.height * 0.55, e.z, 3, dir + HPI, rand(-0.35, 0.35), 0.18, HOY.c); }
    },
    onEnd(x, z) { if (FX.near(x, z, 50)) { rfScar(x, z, 2.2, dir + HPI, 2, HOY.c); FX.sparks(x, 0.8, z, { n: 8, color: 0xffffff, color2: HOY.c, speed: [2, 8], life: [0.15, 0.35], up: 3, w: 0.06 }); } } });
}

/* ---------- W: Saya's hands ---------- */
function hoyGrasp(h, x, z, dir, dmg, hold) {
  const R = 3.2, T = 0.65; telegraph(h, x, z, R, T, HOY.c); SFX.at('ghost', x, z, 0.7); SFX.at('charge', x, z, 0.4);
  hoySaya(h, x - Math.sin(dir) * 1.2, z - Math.cos(dir) * 1.2, dir, 'slam', T + 0.6, 1);
  if (FX.near(x, z, 60)) { FX.zone(x, z, R, HOY.deep, T, { tex: 'swirl', spin: 5, op: 0.7 }); FX.ring(x, z, { r0: R + 1.2, r1: 0.6, color: HOY.c, life: T, tex: 'ringThin' }); }
  after(T, () => {
    SFX.at('bigcut', x, z, 0.8); SFX.at('heavy', x, z, 0.6);
    for (const e of enemiesIn(h, x, z, R)) {
      if (e.struct) continue; damage(h, e, dmg, 1); if (!e.alive) continue; root(h, e, hold, HOY.c);
      if (FX.near(e.x, e.z, 50)) { FX.hit(e.x, e.height * 0.5, e.z, HOY.c, true); FX.pillar(e.x, e.z, { r: 0.6, h: 4.5, color: HOY.c, life: 0.4, op: 0.5 }); }
    }
    if (!FX.near(x, z, 60)) return;
    FX.shock(x, z, R, 0.8, 0.35); FX.shake(0.3); FX.ring(x, z, { r0: 0.4, r1: R, color: HOY.c, life: 0.35, tex: 'shock' }); FX.light(x, 2, z, HOY.c, 2, 12, 0.3);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; akCut(x + Math.sin(a) * R * 0.6, 1.2, z + Math.cos(a) * R * 0.6, 3.2, a, rand(-0.5, 0.5), 0.24, HOY.c, { slit: i % 2 === 0 }); }
    rfScar(x, z, R * 1.5, dir + 0.6, 2.5, HOY.c); rfScar(x, z, R * 1.5, dir - 0.6, 2.5, HOY.c); hoyMotes(x, 1, z, 12, R * 0.7);
  });
}

/* ---------- R: the copy ---------- */
function hoyCan(t, i) {
  const a = t.def.abilities[i]; if (!a || a.passive || a.toggle || a.stolen || !a.cast || !t.al || !t.al[i] || a.ind.type === 'note') return false;
  // only what the test has seen: the hero's own kit (or one of his forms' kits), not a second kit he changes into (a mech, the other twin, the way out of a body)
  const base = HEROES.find(d => d.id === t.def.id); if (!base || (base.abilities[i] !== a && !(base.kits && base.kits.some(k => k[i] === a)))) return false;
  const no = HOY_NO[t.def.id]; return !(no && no.includes('QWER'[i]));
}
// which ability goes: the one that hero used last; if it cannot be copied — the latest of those that can; if he has used nothing yet — the first one he has learnt
function hoyPick(t) { let best = -1, bt = -1; const T = t.abT || []; for (let i = 0; i < 4; i++) if (hoyCan(t, i) && (T[i] || 0) > bt) { bt = T[i] || 0; best = i; } return best; }
function hoyHud(h) {
  if (typeof UI === 'undefined' || !G.player || G.player !== h || !$('abs')) return; const a = h.def.abilities[3], el = $('ab3'); if (!a || !el) return;
  el.children[0].src = iconURL(a.icon, a.iconCol || h.def.look.glow); const c = el.querySelector('.cost'); if (c) c.textContent = a.cost || '';
  UI.lastCd = h.cd.slice(); if (G.aim === 3) G.aim = -1; UI.tip();
}
function hoySteal(h, t, i) {
  const src = t.def.abilities[i], st = Object.create(src), S = { ab: st, src, id: t.def.id, key: 'QWER'[i], def: Object.getPrototypeOf(t.def).id === t.def.id ? Object.getPrototypeOf(t.def) : t.def, until: G.time + HOY_HOLD };
  st.stolen = true; st.key = 'R'; st.cost = 0; st.costText = 'без маны'; st.cdLv = null; st.iconCol = (src.iconCol !== undefined ? src.iconCol : t.def.look.glow); st.active = () => true;
  st.desc = '<b>Скопировано у героя ' + t.def.name + '.</b> Маны не требует, сила — по уровню «Копирования». Применить можно один раз, пока техника не развеялась (' + HOY_HOLD + ' сек).<br>' + src.desc;
  if (typeof abNums === 'function') st._nums = abNums(src);
  st.cast = function (hh, p) { return hoyUse(hh, st, src, p); };
  h.def.abilities[3] = st; h.hySt = S; hoyHud(h);
  if (FX.near(h.x, h.z, 60)) FX.text(h.x, h.height + 1.3, h.z, '«' + src.name + '»', '#ffb0cc', 15);
  if (h === G.player && !h.ai && typeof UI !== 'undefined') UI.msg('Скопировано: «' + src.name + '» (' + t.def.name + '). Примените — та же клавиша, ' + HOY_HOLD + ' сек');
}
function hoyRevert(h, expired) {
  if (!h.hySt) return; h.hySt = null; h.def.abilities[3] = HOY_R;
  if (expired) { h.cd[3] = Math.max(0.5, (h.hyCdT || 0) - G.time); if (h === G.player && !h.ai && typeof UI !== 'undefined' && h.alive) UI.msg('Скопированная техника развеялась'); }
  hoyHud(h);
}
// the copied technique is cast: the original's own cast, for Hoyo. One that asks for a second press stays in the slot until it is finished
function hoyUse(h, st, src, p) {
  const S = h.hySt; if (!S || S.ab !== st) return false; const keep = [h.cd[0], h.cd[1], h.cd[2]];
  const r = src.cast.call(st, h, p);
  for (let k = 0; k < 3; k++) h.cd[k] = keep[k];   // a technique that resets «its own» slot must not touch Hoyo's three
  if (r === false) return false;
  const tk = HOY_TICK[S.id]; if (tk && tk.includes(S.key)) h.hyTick = { def: S.def, until: G.time + 16 };
  if (r && r.cd !== undefined && r.cd < 3) { S.until = Math.max(S.until, G.time + 6); return { cd: Math.max(0.3, r.cd) }; }
  hoyRevert(h); return { cd: Math.max(0.5, (h.hyCdT || 0) - G.time) };
}
function hoyBite(h, t, dmg) {
  const a = angTo(h.x, h.z, t.x, t.z); SFX.at('ghost', t.x, t.z, 0.8); SFX.at('bigcut', t.x, t.z, 0.6); SFX.at('charge', h.x, h.z, 0.35);
  damage(h, t, dmg, 1);
  if (!FX.near(t.x, t.z, 60)) return; const H = (t.height || 2) * 0.6;
  hoySaya(h, t.x - Math.sin(a) * 2.4, t.z - Math.cos(a) * 2.4, a, 'devour', 0.8, 0.85);
  FX.beam(t.x, t.z, h.x, h.z, { color: HOY.c, w: 0.5, life: 0.45, y: 1.5 }); FX.beam(t.x, t.z, h.x, h.z, { color: 0xffffff, w: 0.16, life: 0.3, y: 1.55 });
  FX.hit(t.x, H, t.z, HOY.c, true); FX.ring(t.x, t.z, { r0: 2.6, r1: 0.4, color: HOY.c, life: 0.35, tex: 'ringThin', y: H }); FX.implode(h.x, 1.5, h.z, 3.5, { n: 14, color: HOY.pale, color2: HOY.c, life: 0.4, streak: true });
  FX.glow(h.x, 1.6, h.z, 3, HOY.c, 0.3, 'star'); FX.shake(0.2); for (let i = 0; i < 3; i++) akCut(t.x, H, t.z, 2.8, a + HPI, -0.6 + i * 0.6, 0.2, HOY.c, { slit: i === 1 });
}
/* ---------- bots ---------- */
function hoyMendAI(h, mode, tgt, nf, ab) {
  let a = null; for (const o of G.heroes) if (o.alive && o.team === h.team && udist(h, o) < ab.range && o.hp / o.maxHp < (o === h ? 0.5 : 0.6) && (!a || o.hp / o.maxHp < a.hp / a.maxHp)) a = o;
  if (!a && mode === 'retreat' && nf && udist(h, nf) < 8) a = h;   // the burst of speed gets him out
  return a ? { x: a.x, z: a.z, unit: a } : null;
}
function hoyStealAI(h, mode, tgt, nf, ab) {
  if (mode === 'lane' && nf && h.hp / h.maxHp > 0.5) tgt = nf; else if (mode !== 'fight') return null;
  if (!tgt || tgt.kind !== 'hero' || udist(h, tgt) > ab.range + tgt.radius || hoyPick(tgt) < 0) return null; return { x: tgt.x, z: tgt.z, unit: tgt };
}

const HOY_R = {
  key: 'R', name: 'Копирование', icon: 'hoyr', cd: 20, cdLv: [70, 45, 20], cost: 80, range: 7.5, ind: { type: 'target', hero: true }, anim: 'point', animDur: 0.4, lock: 0.2, ai: { t: 'fn', fn: hoyStealAI, fnUlt: true, ult: true },
  desc: 'Только по вражескому герою (до 7.5). Сая кусает цель — <b>магический урон</b> — и приносит Хоё её технику: в эту ячейку на ' + HOY_HOLD + ' сек встаёт <b>умение, которое цель применила последним</b> (если его нельзя перенять — предыдущее; если она ещё ничего не применяла — первое изученное). Скопированное умение применяется один раз, не требует маны и считается по силе умений и атаке самого Хоё и по уровню «Копирования». Перезарядка 70 / 45 / 20 сек и идёт с момента укуса.',
  cast(h, p) {
    const t = p.unit; if (!t || t.kind !== 'hero' || t.team === h.team) return false; const i = hoyPick(t);
    if (i < 0) { if (h === G.player && !h.ai) { UI.msg('У этой цели нечего скопировать: она ещё не изучила ни одного подходящего умения'); SFX.play('deny'); } return false; }
    hoyBite(h, t, D(h, 40, 12, 0, 0.35)); h.hyCdT = G.time + abCd(h, 3) * 100 / (100 + h.haste); hoySteal(h, t, i); return { cd: 0.5 };
  }
};

HEROES.push(
  /* ================= 82. Hoyo Kurotsu ================= */
  {
    id: 'hoyo', name: 'Хоё Куроцу', title: 'Связанный клятвой', role: 'mage', roleName: 'Подражатель', build: 'apsin', bars: [4, 2, 3, 2], diffc: 3, hitSfx: 'slash',
    lore: 'В детстве Хоё дал обещание девочке по имени Сая — и сдержал его слишком хорошо: когда её не стало, клятва не отпустила её. С тех пор за его плечом стоит то, чем она стала, — огромное, бледное, с одним глазом и слишком широким ртом. Сая никого к нему не подпускает и ни в чём ему не отказывает. Хоё выяснил это случайно: стоит ей попробовать чужую технику на вкус — и он может повторить её сам. В Разлом он пришёл искать способ развязать клятву. Сая, кажется, против.',
    look: HOY_LOOK, stats: ST(620, 88, 340, 42, 54, 3.0, 26, 3.0, 0.74, 8.8, 6.5), projMesh: 'blade', atkSfx: 'slash',
    innate: { name: 'Клятва на двоих', icon: 'hoyinn', desc: 'Умения Хоё — свои и скопированные — оставляют на врагах <b>метку Саи</b> на 4 сек. Его следующая атака по помеченному врагу снимает метку, и Сая бьёт когтями: магический урон (16 + 6 за уровень героя + 22% силы умений).', count: () => '' },
    init(h) { const B = h.def; h.def = Object.create(B); h.def.abilities = B.abilities.slice(); h.hySt = null; h.hyTick = null; h.hyCdT = 0; },
    onDeal(h, t, d, o) {
      if (!t.alive || t.struct || o.hoyS) return;
      if (o.basic) { const id = 'hoymark' + h.id, b = t.buffs.find(q => q.id === id); if (b) { b.dead = true; if (b.fx) b.fx.dead = true; hoyClaw(h, t); } return; }
      if (!o.dot || !t.buffs.some(q => q.id === 'hoymark' + h.id)) hoyMark(h, t);
    },
    onDeath(h) { const B = h.hyTick; if (B && B.def.onDeath) { try { B.def.onDeath(h); } catch (e) { } } h.hyTick = null; if (h.hySt) hoyRevert(h, true); },
    tick(h, dt) {
      const S = h.hySt; if (S && G.time > S.until && !h.dash && !(h.castLock > 0)) hoyRevert(h, true);
      if (!h.hySt && h.cd[3] > Math.max(0.5, h.hyCdT - G.time) + 0.2) h.cd[3] = Math.max(0.5, h.hyCdT - G.time);   // a copied technique that put «its own» ultimate on cooldown late (from a timer) must not lengthen the copy's
      const B = h.hyTick; if (B) { if (G.time > B.until) { h.hyTick = null; h.range = h.def.stats.range; } else if (B.def.tick) { try { B.def.tick(h, dt); } catch (e) { h.hyTick = null; h.range = h.def.stats.range; } } }
      // a borrowed spin with nobody to stop it (its owner's tick does that): it runs out on its own
      if (h.spinning && !h.dash) { if (!h.hySpin0) h.hySpin0 = G.time; else if (G.time - h.hySpin0 > 1.2) { h.spinning = false; h.hySpin0 = 0; } } else h.hySpin0 = 0;
      if (S && FX.near(h.x, h.z, 45) && Math.random() < dt * 9) hoyMotes(h.x, 1.2, h.z, 1, 0.9);
    },
    abilities: [
      {
        key: 'Q', name: 'Клинок клятвы', icon: 'hoyq', cd: 6, cost: 45, range: 9, noReach: true, ind: { type: 'line', w: 2.3, fixed: true }, anim: 'getsuga', animDur: 0.42, lock: 0.25, ai: { t: 'shot', sp: 38, farm: true },
        desc: 'Хоё пропускает проклятую энергию через клинок и взмахом отправляет её вперёд: волна летит на 9 сквозь всех врагов и наносит каждому магический урон.',
        cast(h, p) { const dir = p.dir, dmg = D(h, 65, 19, 0, 0.6); after(0.14, () => { if (h.alive) hoyWave(h, dir, dmg); }); }
      },
      {
        key: 'W', name: 'Объятия Саи', icon: 'hoyw', cd: 13, cdLv: [15, 14, 13, 12], cost: 70, range: 8.5, ind: { type: 'circle', r: 3.2 }, anim: 'grasp', animDur: 0.55, lock: 0.3, ai: { t: 'point', rad: 3.2, delay: 0.65 },
        desc: 'Хоё указывает место (до 8.5), и через 0.65 сек из земли поднимается Сая: её руки смыкаются на всех врагах в радиусе 3.2 — магический урон и <b>обездвиживание на 1 / 1.2 / 1.4 / 1.6 сек</b>. Перезарядка 15 / 14 / 13 / 12 сек.',
        cast(h, p) { hoyGrasp(h, p.x, p.z, p.dir, D(h, 70, 20, 0, 0.5), LV(h, 1, [1, 1.2, 1.4, 1.6])); }
      },
      {
        key: 'E', name: 'Обратная техника', icon: 'hoye', cd: 12, cdLv: [14, 13, 12, 11], cost: 65, range: 7.5, ind: { type: 'ally' }, anim: 'pray', animDur: 0.4, lock: 0.15, ai: { t: 'fn', fn: hoyMendAI },
        desc: 'Хоё пускает проклятую энергию вспять: союзный герой (до 7.5) или он сам сразу восстанавливает здоровье, с него спадают замедления, и 2 сек он бегает на 20 / 25 / 30 / 35% быстрее. Перезарядка 14 / 13 / 12 / 11 сек.',
        cast(h, p) {
          const a = p.unit && p.unit.alive && p.unit.team === h.team ? p.unit : h, amt = D(h, 60, 18, 0, 0.5); heal(h, a, amt); for (const b of a.buffs) if (b.slow) b.dead = true;
          addBuff(a, { id: 'hoymend', dur: 2, ms: LV(h, 2, [0.2, 0.25, 0.3, 0.35]), src: h }); SFX.at('heal', a.x, a.z, 0.7); SFX.at('chime', a.x, a.z, 0.4);
          if (FX.near(a.x, a.z, 55)) { FX.heal(a, HOY.c); FX.ring(a.x, a.z, { r0: 2.6, r1: 0.4, color: HOY.pale, life: 0.4, tex: 'ringThin' }); FX.pillar(a.x, a.z, { r: 0.8, h: 6, color: HOY.c, life: 0.5, op: 0.4 }); hoyMotes(a.x, 1.2, a.z, 10, 1); if (a !== h) FX.beam(h.x, h.z, a.x, a.z, { color: HOY.pale, w: 0.3, life: 0.3, y: 1.4 }); }
        }
      },
      HOY_R
    ]
  }
);
DMG_K.hoyo = 1.6;

/* ---------- icons ---------- */
Object.assign(GLYPH, {
  // a ring on a cord with an eye looking out of it
  hoyinn(T) { T.O(0, 3, 17, 4.5); T.S(2.5, -9, -12, 0, -27); T.S(2.5, 9, -12, 0, -27); T.E(0, 3, 7, 10); T.cut(() => T.E(0, 3, 2.6, 6)); },
  // a sword and the crescent that leaves it
  hoyq(T) { T.sword(-24, 22, 0, -2, 7); T.A(-6, 6, 27, -1.35, 0.25, 5.5); T.al(0.5, () => T.A(-6, 6, 19, -1.25, 0.15, 3)); },
  // two great hands closing on a small figure
  hoyw(T) { T.C(0, -4, 5); T.S(5, 0, 2, 0, 14); T.Q(5, -25, 22, -27, -8, -9, -20); T.Q(5, 25, 22, 27, -8, 9, -20); T.S(3.5, -21, 4, -11, -2); T.S(3.5, 21, 4, 11, -2); T.S(3.5, -23, 14, -12, 9); T.S(3.5, 23, 14, 12, 9); },
  // a heart with an arrow turned back on itself
  hoye(T) { T.heart(0, 1, 1.2); T.cut(() => { T.A(0, -1, 9, 0.6, 5.2, 3.2); T.head(7.5, 4, 1.9, 6); }); },
  // a mask and its copy behind it
  hoyr(T) { T.al(0.45, () => T.E(9, -7, 13, 17)); T.E(-6, 4, 13, 17); T.cut(() => { T.E(-6, 1, 3.2, 6); T.S(2.5, -14, 12, 2, 12); }); T.hi(() => T.S(1.8, -16, -4, -13, -10)); }
});
