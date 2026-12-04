'use strict';
/* ===== roster, part 51 (hero 81) and the glyphs of the items added in 0.73. Loaded after roster24.js; uses rfScar / rfWave (roster23), dshGhost / mmMark / globalWarn (roster2), akCut (roster13).
   81. Raaz — an ancient warrior risen from the dead, a tank (designed by the player). Every blow he takes fills his measure of hatred, up to 500.
       «Gungnir»: a thrown spear that hits the harder the farther it has flown and stuns at the end of its flight. «Hatred»: the whole measure let out in a cone —
       true damage equal to it at the edges and twice that down the middle. «A warrior's fury»: three seconds in which nothing can slow him and he runs half again as fast,
       but gathers no hatred. «In search of battle»: he picks any enemy hero on the map and runs him down — nothing can hurt or stop him on the way —
       stuns him for two seconds, takes a fifth of his health and comes away with 200 hatred. ===== */
const RAZ = { c: 0xff5a2a, deep: 0x8a1a08, hot: 0xffb060, dark: 0x2a0a06, bronze: 0xa8884a };
const RAZ_LOOK = { bulk: 1.2, h: 1.08, scale: 1.14, c1: 0x5a2a20, c2: 0x3a3028, c3: 0x241c16, skin: 0x8a8478, hands: 0x8a8478, cuff: 0x6e5a30, metal: RAZ.bronze, glow: RAZ.c, head: 'raaz', chest: 'ancient', legs: 'greaves', sh: 'plate', weapon: 'spear', wc: 'thrust', cape: 0x5a1410 };
const RAZ_MAX = 500, RAZ_GAIN = 0.13;   // the cap of the measure; hatred per point of health lost
function razHate(h, n) { h.rzHate = clamp((h.rzHate || 0) + n, 0, RAZ_MAX); }
function razEmbers(x, y, z, n, rad) { if (FX.near(x, z, 50)) FX.sparks(x, y, z, { n, color: RAZ.hot, color2: RAZ.c, speed: [0.5, 2.5], life: [0.4, 0.9], up: 3, grav: -2, drag: 1, rad: rad || 0.6, w: 0.07, stretch: 0.05 }); }
/* ----- Q: the spear ----- */
function razSpear(h, dir, dmg) {
  const R = 13 + (h.castRange || 0), rig = h.rig, x0 = h.x, z0 = h.z; rig.handR.visible = false; after(0.75, () => { rig.handR.visible = true; });   // the distance is counted from where he stood to where the enemy stands
  SFX.at('whoosh', h.x, h.z, 0.7); SFX.at('spear', h.x, h.z, 0.6);
  let n = 0;
  shot(h, { dir, speed: 34, range: 13, w: 0.9, color: RAZ.c, size: 2.1, mesh: 'arrow', ribbon: 0.7, y: 1.45,
    trail(p) { if (++n % 2 === 0 && FX.near(p.x, p.z, 55)) { FX.trail(p.x, p.y, p.z, RAZ.c, 0.5, 2); const tr = clamp(1 - p.left / R, 0, 1); if (tr > 0.8) FX.sparks(p.x, p.y, p.z, { n: 2, color: 0xffffff, color2: RAZ.hot, speed: [2, 6], life: [0.15, 0.3], w: 0.07 }); } },
    onHit(e, p) {
      const tr = clamp(dist(x0, z0, e.x, e.z) / R, 0, 1), far = tr >= 0.8; damage(h, e, dmg * (0.5 + tr), 0); if (far && e.alive) stun(h, e, 1.2);
      SFX.at('spear', e.x, e.z, 0.9); if (far) SFX.at('heavy', e.x, e.z, 0.7);
      if (!FX.near(e.x, e.z, 50)) return;
      FX.hit(e.x, e.height * 0.55, e.z, RAZ.c, far); FX.sparks(e.x, 1.3, e.z, { n: far ? 20 : 9, color: 0xffffff, color2: RAZ.c, speed: [5, 14], life: [0.15, 0.4], w: 0.08, dir, spread: 0.8 });
      FX.text(e.x, e.height + 0.9, e.z, far ? 'на излёте: ×' + (0.5 + tr).toFixed(1) : '×' + (0.5 + tr).toFixed(1), far ? '#ffb060' : '#c8b8a8', far ? 15 : 12);
      if (far) { FX.ring(e.x, e.z, { r0: 0.3, r1: 2.8, color: RAZ.c, life: 0.35, tex: 'ringThin' }); FX.shock(e.x, e.z, 3, 0.9, 0.3); FX.pillar(e.x, e.z, { r: 0.7, h: 6, color: RAZ.deep, life: 0.4, op: 0.5 }); FX.shake(0.25); FX.hitstop(0.05); }
    },
    onEnd(x, z, p) { if (p.n === 0 && FX.near(x, z, 50)) { FX.sparks(x, 0.4, z, { n: 8, color: 0xffffff, color2: RAZ.hot, speed: [2, 7], life: [0.15, 0.35], up: 4, w: 0.06 }); FX.burst(x, 0.3, z, { smoke: true, n: 3, color: 0x9a948c, color2: 0x3a3632, speed: [0.5, 2], life: [0.3, 0.6], size: [0.6, 1.2], a: 0.35 }); rfScar(x, z, 1.6, dir, 2, RAZ.c); } } });
  if (FX.near(h.x, h.z, 50)) FX.glow(h.x + Math.sin(dir), 1.5, h.z + Math.cos(dir), 2, RAZ.c, 0.15, 'star');
}
/* ----- W: hatred ----- */
function razHatred(h, dir) {
  const hate = Math.floor(h.rzHate || 0), R = 6.5, half = 0.62, core = 0.2; h.rzHate = 0; let dealt = 0;
  SFX.at('roar', h.x, h.z, 0.8); SFX.at('bigboom', h.x, h.z, 0.5); SFX.at('spear', h.x, h.z, 0.6);
  for (const e of enemiesIn(h, h.x, h.z, R + 0.5)) {
    if (e.struct || !inCone(h, e, dir, half, R)) continue;
    const mid = udist(h, e) < 1.6 || Math.abs(angDiff(dir, angTo(h.x, h.z, e.x, e.z))) <= core;
    dealt += damage(h, e, Math.round(hate * LV(h, 1, [0.7, 0.8, 0.9, 1])) * (mid ? 2 : 1), 2, { raw: true }) || 0;   // true damage, exactly the measure: no multipliers of any kind
    if (FX.near(e.x, e.z, 45)) { FX.hit(e.x, e.height * 0.55, e.z, RAZ.c, mid); if (mid) { FX.pillar(e.x, e.z, { r: 0.8, h: 7, color: RAZ.c, life: 0.4, op: 0.5 }); if (typeof akCut === 'function') akCut(e.x, e.height * 0.6, e.z, 3.4, dir - HPI, 1.1, 0.22, RAZ.c, { slit: true }); } }
  }
  // the hatred that found its mark turns into bronze: a shield worth a share of the damage dealt, at most 40% of his health
  if (dealt > 0) { const sh = Math.min(dealt * LV(h, 1, [0.25, 0.3, 0.35, 0.4]), h.maxHp * 0.4); shield(h, h, sh, 4, RAZ.c); SFX.at('shield', h.x, h.z, 0.5); if (FX.near(h.x, h.z, 60)) FX.text(h.x, h.height + 1.6, h.z, 'щит ' + Math.round(sh), '#ffd08a', 13); }
  if (!FX.near(h.x, h.z, 60)) return;
  const k = hate / RAZ_MAX, sx = Math.sin(dir), cz = Math.cos(dir);
  rfWave(h.x, h.z, dir, R, half, 0.22, 1.2, RAZ.deep, RAZ.c); after(0.05, () => rfWave(h.x, h.z, dir, R + 0.4, half * 0.9, 0.28, 0.8, RAZ.c, RAZ.hot));
  FX.beam(h.x + sx, h.z + cz, h.x + sx * R, h.z + cz * R, { color: RAZ.c, w: 0.9 + k, life: 0.3, y: 1.2 }); FX.beam(h.x + sx, h.z + cz, h.x + sx * R, h.z + cz * R, { color: RAZ.hot, w: 0.3, life: 0.2, y: 1.25 });
  for (const s of [-1, 0, 1]) rfScar(h.x + Math.sin(dir + s * half * 0.7) * R * 0.55, h.z + Math.cos(dir + s * half * 0.7) * R * 0.55, R * 0.8, dir + s * half * 0.7, 2.5, RAZ.c);
  for (let d = 1.5; d < R; d += 1.3) FX.flame(h.x + sx * d, 0.4, h.z + cz * d, { n: 2 + Math.round(k * 3), color: RAZ.hot, color2: RAZ.deep, size: [0.7, 1.5 + k], life: [0.3, 0.6], up: 3 });
  FX.sparks(h.x + sx * 2, 1.2, h.z + cz * 2, { n: 14 + Math.round(k * 26), color: 0xffffff, color2: RAZ.c, speed: [8, 18], life: [0.15, 0.4], w: 0.09, dir, spread: half });
  FX.light(h.x + sx * 3, 2, h.z + cz * 3, RAZ.c, 1.6 + k * 1.6, 14, 0.3); FX.shake(0.2 + k * 0.4); if (k > 0.5) { FX.ripple(h.x + sx * 2, 1.2, h.z + cz * 2, 0.6 + k * 0.6); FX.hitstop(0.05); }
  FX.text(h.x, h.height + 1.1, h.z, 'ненависть: ' + hate, '#ffb060', 13 + Math.round(k * 6));
}
/* ----- R: the hunt ----- */
function razHuntEnd(h, hit) {
  const H = h.rzHunt; if (!H) return; h.rzHunt = null; h.unstop = h.rzRageT > G.time ? h.rzRageT : 0; for (const b of h.buffs) if (b.id === 'rzhunt') b.dead = true; for (const e of H.fx) if (e) e.dead = true;
  h.order = null; h.path = null; const t = H.t;
  if (!hit) { h.cd[3] = Math.min(h.cd[3], abCd(h, 3) * 0.5); return; }   // the quarry died or got away: half the cooldown back
  h.facing = angTo(h.x, h.z, t.x, t.z); h.anim.castT = h.anim.castDur = 0.5; h.anim.castType = 'slam'; h.castLock = 0.25;
  stun(h, t, 2.0); damage(h, t, t.maxHp * LV(h, 3, [0.14, 0.17, 0.2]), 2, { raw: true }); razHate(h, LV(h, 3, [120, 160, 200]));
  SFX.at('quake', t.x, t.z, 0.9); SFX.at('bigboom', t.x, t.z, 0.8); SFX.at('roar', h.x, h.z, 0.7);
  if (!FX.near(t.x, t.z, 65)) return;
  FX.explosion(t.x, t.z, 2.5, RAZ.c, { color2: RAZ.deep }); FX.ring(t.x, t.z, { r0: 0.5, r1: 6, color: RAZ.c, life: 0.5, tex: 'ringThin' }); FX.ring(t.x, t.z, { r0: 0.4, r1: 4, color: RAZ.deep, life: 0.5, tex: 'shock', op: 0.5 });
  FX.shock(t.x, t.z, 6, 1.3, 0.45); FX.ripple(t.x, 1.3, t.z, 1.5); FX.shake(0.6); FX.hitstop(0.08); FX.punch(0.7); FX.light(t.x, 3, t.z, RAZ.c, 3, 18, 0.5); FX.scorch(t.x, t.z, 3, RAZ.c, 6);
  FX.debris(t.x, 0.3, t.z, { n: 12, color: 0x4a3a30, speed: [4, 10], size: [0.2, 0.5] }); FX.sparks(t.x, 0.8, t.z, { n: 34, color: 0xffffff, color2: RAZ.c, speed: [8, 18], life: [0.2, 0.5], ring: true, w: 0.1 });
  FX.pillar(t.x, t.z, { r: 1.2, h: 12, color: RAZ.deep, life: 0.6, op: 0.55 }); FX.text(t.x, t.height + 1.4, t.z, 'НАЙДЕН', '#ff8a5a', 20);
}
function razHunt(h, t) {
  const T = 14, H = { t, until: G.time + T, rp: 0, tr: 0, fx: [] }; h.rzHunt = H; h.unstop = G.time + T;
  for (const b of h.buffs) if (b.stun || b.root || b.slow) b.dead = true; h.stunned = false; h.rooted = false;
  addBuff(h, { id: 'rzhunt', dur: T, invuln: true, ms: 1.6, src: h });
  SFX.at('ultcue', h.x, h.z, 0.8); SFX.at('roar', h.x, h.z, 1); SFX.at('howl', h.x, h.z, 0.4);
  if (typeof globalWarn === 'function') globalWarn(h, 'Рааз вышел на охоту: ' + t.name, t === G.player ? 'Рааз идёт за вами — его не остановить' : 'Рааз вышел на охоту: ' + t.name);
  if (typeof mmMark === 'function') mmMark({ line: true, x: h.x, z: h.z, x2: t.x, z2: t.z, ox: h.x, oz: h.z, color: '#ff5a2a', until: G.time + 2.5 });
  if (FX.near(h.x, h.z, 60)) { FX.text(h.x, h.height + 1.3, h.z, 'В поисках сражений', '#ff8a5a', 18); FX.ring(h.x, h.z, { r0: 0.5, r1: 5, color: RAZ.c, life: 0.5, tex: 'ringThin' }); FX.pillar(h.x, h.z, { r: 1.2, h: 11, color: RAZ.deep, life: 0.6, op: 0.55 }); FX.shock(h.x, h.z, 4, 0.8, 0.3); }
  H.fx.push(FX.aura(h, RAZ.c, T, 1.5, 'swirl', 8), FX.aura(h, RAZ.deep, T, 1.9, 'ringThin', -4));
  // the mark on the quarry: a ring that follows him for as long as he is hunted
  const mk = new THREE.Mesh(FX.geo.flat, FX.mat('ringThin', RAZ.c, 0.9, true, true)); H.fx.push(FX.add(mk, T, (k, me, dt, en) => { if (!t.alive) { en.dead = true; return; } const s = (t.radius + 0.9 + Math.sin(en.t * 8) * 0.18) * 2 * RK; me.position.set(t.x, 0.16, t.z); me.scale.set(s, 1, s); me.rotation.y += (dt || 0) * 3; }));
}
/* ----- how a bot plays him ----- */
function razHateAI(h, mode, tgt) { if (mode === 'retreat' || !tgt || udist(h, tgt) > 5.5) return null; const ht = h.rzHate || 0; return ht >= 180 || (ht >= 40 && ht * 2 >= tgt.hp) ? { x: tgt.x, z: tgt.z } : null; }
function razRageAI(h, mode, tgt, nf) { if (h.rzHunt) return null; if (mode === 'retreat' && nf && udist(h, nf) < 9) return { x: h.x, z: h.z }; return mode === 'fight' && tgt && tgt.kind === 'hero' && udist(h, tgt) < 14 ? { x: h.x, z: h.z } : null; }   // in a fight: right away — it also fills the measure faster
function razHuntAI(h, mode) {
  if (h.rzHunt || mode === 'retreat' || mode === 'jungle' || h.hp / h.maxHp < 0.45) return null; let best = null, bs = 0;
  for (const o of G.heroes) { if (!o.alive || o.gone || o.team === h.team || o.inBase) continue; const hp = o.hp / o.maxHp, d = udist(h, o); if (hp > 0.6 || d > 110) continue; const sc = (1 - hp) * 2 - d / 120; if (sc > bs) { bs = sc; best = o; } }
  return best ? { x: best.x, z: best.z, unit: best } : null;
}

HEROES.push(
  /* ================= 81. Raaz ================= */
  {
    id: 'raaz', name: 'Рааз', title: 'Восставший из мёртвых', role: 'front', roleName: 'Танк', build: 'tank', bars: [3, 5, 4, 3], diffc: 2, hitSfx: 'spear',
    lore: 'Рааз был воином задолго до того, как у Разлома появилось имя. Его похоронили стоя, с копьём в руке, — и когда земля треснула, он вышел из неё таким же, каким лёг: в позеленевшей бронзе, с дырой в панцире и с той же злостью. Он не помнит, за кого воевал. Помнит только, что каждая рана делает его сильнее, а лучший способ найти хорошую драку — выбрать врага и идти к нему, пока не дойдёшь.',
    look: RAZ_LOOK, stats: ST(780, 102, 280, 32, 56, 3.2, 36, 3.8, 0.68, 8.6, 3.0),
    innate: { name: 'Воля к сражениям', icon: 'rzinn', desc: 'Получая урон, Рааз копит ненависть — 13% урона, который по нему пришёлся (до брони, щитов и любых снижений), до 500. Она не убывает сама и вся уходит в умение «Ненависть». Чем полнее мера, тем ярче горит трещина в его панцире.', count: h => Math.floor(h.rzHate || 0) || '' },
    init(h) { h.rzHate = 0; },
    onRawHit(h, src, d) { if (d > 0) razHate(h, d * RAZ_GAIN * (h.rzRageT > G.time ? h.rzRageK || 1 : 1)); },   // the blow as it was swung, before armour, shields and any reduction; «Агрессия» fills the measure faster
    onDeath(h) { if (h.rzHunt) razHuntEnd(h, false); h.rzRageT = 0; h.rig.handR.visible = true; },
    tick(h, dt) {
      if (h.rzRageT > G.time) { for (const b of h.buffs) if (b.slow) b.dead = true; if (FX.near(h.x, h.z, 45) && Math.random() < dt * 14) razEmbers(h.x, 0.5, h.z, 1, 0.8); }
      const H = h.rzHunt; if (!H) return; const t = H.t;
      if (!t.alive || t.gone || G.time > H.until) { razHuntEnd(h, false); return; }
      if (udist(h, t) < 2.3 + t.radius) { razHuntEnd(h, true); return; }
      // nothing he is told matters now: he runs at his quarry, and the path is laid again a few times a second
      H.rp -= dt; if (H.rp <= 0 || !h.path) { H.rp = 0.3; setMove(h, t.x, t.z); } h.order = { type: 'move' }; h.windup = 0; h.atkCd = Math.max(h.atkCd, 0.2);
      H.tr -= dt; if (H.tr <= 0 && FX.near(h.x, h.z, 55)) { H.tr = 0.06; FX.flame(h.x, 0.4, h.z, { n: 2, color: RAZ.hot, color2: RAZ.deep, size: [0.7, 1.4], life: [0.3, 0.6], up: 2 }); if (Math.random() < 0.5) dshGhost(h, RAZ.deep, 0.25, 0.35); if (Math.random() < 0.3) FX.scorch(h.x, h.z, 0.8, RAZ.c, 2.5); }
    },
    abilities: [
      {
        key: 'Q', name: 'Копьё Гунгнир', icon: 'rzq', cd: 9, cost: 55, range: 13, ind: { type: 'line', w: 1.8, fixed: true }, anim: 'toss', animDur: 0.45, lock: 0.25, ai: { t: 'shot', sp: 34, farm: true },
        desc: 'Рааз бросает копьё по прямой (до 13). Оно бьёт первого врага на пути, и урон растёт с пройденным расстоянием: от половины у самых ног до полуторного на излёте. Если копьё пролетело не меньше 80% пути, оно ещё и оглушает на 1.2 сек.',
        cast(h, p) { razSpear(h, p.dir, D(h, 70, 20, 0.6, 0)); }
      },
      {
        key: 'W', name: 'Ненависть', icon: 'rzw', cd: 10, cdLv: [13, 12, 11, 10], cost: 40, range: 6.5, noReach: true, ind: { type: 'cone', r: 6.5 }, anim: 'thrust', animDur: 0.4, lock: 0.3, ai: { t: 'fn', fn: razHateAI },
        desc: 'Рааз выплёскивает всю накопленную ненависть ударом перед собой (конус до 6.5). Враги по краям получают <b>чистый урон: 70 / 80 / 90 / 100% ненависти</b>, а те, кто оказался в середине удара, — <b>вдвое больший</b>. Мера после этого пуста. Рааз получает <b>щит на 4 сек: 25 / 30 / 35 / 40% нанесённого урона</b> (не больше 40% его здоровья). Без ненависти умение не применяется. Перезарядка 13 / 12 / 11 / 10 сек.',
        cast(h, p) { if ((h.rzHate || 0) < 20) { if (h === G.player && !h.ai) { UI.msg('Мало ненависти: её дают полученные раны'); SFX.play('deny'); } return false; } razHatred(h, p.dir); }
      },
      {
        key: 'E', name: 'Агрессия воина', icon: 'rze', cd: 14, cdLv: [17, 16, 15, 14], cost: 40, range: 0, ind: { type: 'self', r: 2 }, anim: 'roar', animDur: 0.4, lock: 0, ai: { t: 'fn', fn: razRageAI }, active: h => h.rzRageT > G.time,
        desc: '3 сек Рааза <b>нельзя оглушить, обездвижить, замедлить или заставить молчать</b> (уже наложенный контроль спадает), он бегает на 35 / 40 / 45 / 50% быстрее, а ненависть копится в 1.5 / 1.75 / 2 / 2.25 раза быстрее. Перезарядка 17 / 16 / 15 / 14 сек.',
        cast(h) {
          h.rzRageT = G.time + 3; h.rzRageK = LV(h, 2, [1.5, 1.75, 2, 2.25]); h.unstop = Math.max(h.unstop || 0, h.rzRageT);
          for (const b of h.buffs) if (b.slow || b.stun || b.root || b.silence || b.blind) b.dead = true; h.stunned = false; h.rooted = false; h.silenced = false;
          const b = addBuff(h, { id: 'rzrage', dur: 3, ms: LV(h, 2, [0.35, 0.4, 0.45, 0.5]), src: h });
          SFX.at('roar', h.x, h.z, 0.7); SFX.at('dash', h.x, h.z, 0.4);
          if (b && FX.near(h.x, h.z, 55)) { b.fx = FX.aura(h, RAZ.c, 3, 1.4, 'ringThin', 7); FX.ring(h.x, h.z, { r0: 0.4, r1: 3.2, color: RAZ.c, life: 0.4, tex: 'ringThin' }); FX.ring(h.x, h.z, { r0: 0.3, r1: 2.4, color: RAZ.deep, life: 0.4, tex: 'shock', op: 0.5 }); razEmbers(h.x, 0.8, h.z, 14, 1.2); FX.light(h.x, 2, h.z, RAZ.c, 1.6, 10, 0.4); }
        }
      },
      {
        key: 'R', name: 'В поисках сражений', icon: 'rzr', cd: 120, cdLv: [150, 135, 120], cost: 100, range: 0, global: true, ind: { type: 'target', hero: true }, anim: 'charge', animDur: 0.5, lock: 0, ai: { t: 'fn', fn: razHuntAI, fnUlt: true, ult: true },
        desc: '<b>Глобальное.</b> Рааз выбирает любого вражеского героя на карте — на поле или на мини-карте — и бежит к нему в 2.6 раза быстрее обычного (до 14 сек). В пути он не получает урона, и его нельзя ни оглушить, ни замедлить. Добежав, он оглушает жертву на 2 сек, наносит ей чистый урон в 14 / 17 / 20% её максимального здоровья и получает 120 / 160 / 200 ненависти. Если жертва погибла раньше, половина перезарядки возвращается. Перезарядка 150 / 135 / 120 сек.',
        cast(h, p) { const t = p.unit; if (!t || t.kind !== 'hero' || h.rzHunt) return false; razHunt(h, t); }
      }
    ]
  }
);

/* ---------- icons ---------- */
Object.assign(GLYPH, {
  // a heart with a crack in it, burning
  rzinn(T) { T.heart(0, 2, 1.25); T.cut(() => T.S(3, -2, -12, 4, -3, -3, 4, 3, 14)); T.al(0.6, () => T.flame(0, -18, 0.42)); },
  // a spear in flight, the marks of the distance behind it
  rzq(T) { T.blade(-4, 6, 27, -14, 6); T.S(3.5, -26, 19, 0, 4); T.al(0.55, () => { T.S(2.5, -24, 6, -17, 2); T.S(2.5, -14, 22, -7, 18); T.S(2.5, -27, -4, -22, -7); }); },
  // a cone of force: bright down the middle, fainter at the edges
  rzw(T) { T.al(0.35, () => T.P(-22, 22, 2, -26, 26, -2)); T.P(-22, 22, 12, -20, 20, -12); T.hi(() => T.S(2, -18, 18, 14, -14)); T.C(-22, 22, 4); },
  // a running warrior and a broken chain behind him
  rze(T) { T.C(6, -16, 6); T.S(6, 4, -9, 0, 6); T.S(4.5, 0, 6, 10, 18); T.S(4.5, 0, 6, -10, 14); T.S(4, 2, -4, 14, -2); T.al(0.6, () => { T.O(-20, -6, 4.5, 2.5); T.O(-25, 4, 4.5, 2.5); T.S(2.5, -16, -14, -24, -18); }); },
  // a mark closing on a figure far away
  rzr(T) { T.O(0, 0, 21, 3.5); T.S(3.5, 0, -27, 0, -16); T.S(3.5, 0, 27, 0, 16); T.S(3.5, -27, 0, -16, 0); T.S(3.5, 27, 0, 16, 0); T.C(0, -5, 5); T.P(-7, 11, 0, 1, 7, 11); },
  /* items */
  // a knife with a toothed edge
  serrated(T) { T.blade(-12, 12, 22, -22, 9); T.S(5, -22, 22, -12, 12); T.S(3.5, -19, 9, -9, 19); T.cut(() => { for (let i = 0; i < 4; i++) T.C(-4 + i * 6.5, 10 - i * 6.5, 2.6); }); },
  // a pair of gloves with wind lines
  gloves(T) { T.fist(-6, 2, 1.25, -0.5); T.al(0.6, () => { T.S(3, 8, -16, 24, -22); T.S(3, 12, -4, 27, -7); T.S(3, 10, 9, 24, 9); }); },
  // a skull under a falling blade
  soulreap(T) { T.skull(0, 7, 1.05); T.blade(0, -28, 0, -6, 9); T.al(0.5, () => { T.S(2.5, -16, -22, -10, -10); T.S(2.5, 16, -22, 10, -10); }); },
  // a fang with a drop of blood
  bloodfang(T) { T.P(-12, -22, 12, -22, 2, 20); T.cut(() => T.S(2.5, -2, -16, 1, 4)); T.drop(17, 12, 0.85); },
  // two blades crossed in a whirl
  twinblades(T) { T.sword(-18, 18, 16, -16, 6); T.sword(18, 18, -16, -16, 6); T.al(0.5, () => { T.A(0, 0, 25, 0.3, 1.3, 3); T.A(0, 0, 25, 3.4, 4.4, 3); }); },
  // a drop of amber with something caught in it
  // item glyphs, v0.76: an hourglass; an astrolabe; a clock face with a gap in its rim; a goblet with a drop of blood
  hglass(T) { T.S(4.5, -16, -24, 16, -24); T.S(4.5, -16, 24, 16, 24); T.P(-13, -21, 13, -21, 0, -1); T.P(-13, 21, 13, 21, 0, 1); T.al(0.5, () => T.S(2, 0, -2, 0, 14)); },
  astrolabe(T) { T.A(0, 0, 20, 0, 6.29, 4); T.A(0, 0, 11, 0, 6.29, 2.5); T.S(3, 0, -25, 0, 25); T.S(3, -25, 0, 25, 0); T.C(0, 0, 4.5); T.hi(() => T.S(2.5, -12, -15, 13, 14)); },
  timeless(T) { T.A(0, 0, 21, 0.7, 5.6, 5); T.S(4, 0, 0, 0, -13); T.S(4, 0, 0, 10, 6); T.C(0, 0, 3.5); T.al(0.55, () => { T.C(17, -13, 3.5); T.C(22, -4, 2.5); }); },
  chalice(T) { T.P(-17, -20, 17, -20, 8, 0, -8, 0); T.S(4, 0, 0, 0, 16); T.S(5, -11, 19, 11, 19); T.cut(() => T.drop(0, -10, 0.55)); },
  // item glyphs, v0.77: a glaive (a long shaft with a curved blade); a spyglass with a range mark
  glaive(T) { T.S(4.5, -22, 24, 8, -6); T.P(4, -10, 12, -27, 23, -22, 16, -4); T.cut(() => T.C(14, -17, 2.6)); T.al(0.55, () => { T.S(2.5, -24, 8, -14, -2); T.S(2.5, -8, 26, 2, 14); }); },
  farsight(T) { T.O(6, -6, 14, 3.5); T.S(2.5, 6, -25, 6, -13); T.S(2.5, 6, 1, 6, 13); T.S(2.5, -13, -6, -1, -6); T.S(2.5, 13, -6, 25, -6); T.C(6, -6, 2.6); T.S(5.5, -6, 6, -22, 22); },
  amber(T) { T.drop(0, 4, 2); T.cut(() => { T.C(0, 8, 4.5); T.S(2, -6, 2, 6, 14); T.S(2, 6, 2, -6, 14); }); T.hi(() => T.A(0, 4, 14, 3.4, 4.3, 2)); }
});
