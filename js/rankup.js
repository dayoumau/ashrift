'use strict';
/* ===== a new rank: a full-screen scene over the end-of-match window (loaded after ranked.js) =====
   The old badge shakes and cracks, bursts into shards, and the new one slams down in its place with a shockwave, turning rays and a rain of particles of its own kind
   (worms wriggle, coins spin, stars turn, blades cut, lightning forks). A new league (the tier itself changes) is longer and louder than a new division.
   A click or Esc / Enter / Space closes it; a click during the build-up skips to the burst; it also closes by itself.
   Called from UI.showEnd; RANKED.rankUp({ before, after }) shows it at any time. */
// a rank badge drawn large (the menu icons are 96 px and would blur): the glyph as a mask, tinted top to bottom, white highlights over it
function rkBig(icon, col, S) {
  const m = document.createElement('canvas'); m.width = m.height = S; const g = m.getContext('2d'), K = S / 72, c = new THREE.Color(col), hx = q => '#' + q.getHexString();
  g.translate(S / 2, S / 2); g.scale(K, K); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
  IK.g = g; IK.his = []; (GLYPH[icon] || GLYPH.orb)(IK); const his = IK.his;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.globalAlpha = 1;
  const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, hx(c.clone().lerp(new THREE.Color(0xffffff), 0.6))); gr.addColorStop(0.5, hx(c)); gr.addColorStop(1, hx(c.clone().multiplyScalar(0.5))); g.fillStyle = gr; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'source-over'; g.translate(S / 2, S / 2); g.scale(K, K); g.fillStyle = g.strokeStyle = 'rgba(255,255,255,.92)'; for (const f of his) f();
  return m;
}
// one particle of a tier's own kind, drawn at the origin (the caller has already moved and turned the canvas)
const RK_PART = {
  'Глист'(g, p, t) { g.lineWidth = p.r * 0.5; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 8; i++) { const x = (i / 8 - 0.5) * p.r * 4, y = Math.sin(i * 0.9 + t * 14 + p.ph) * p.r * 0.7; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); g.beginPath(); g.arc(p.r * 2, Math.sin(7.2 + t * 14 + p.ph) * p.r * 0.7, p.r * 0.42, 0, TAU); g.fill(); },
  'Кал'(g, p) { g.beginPath(); g.ellipse(0, p.r * 0.5, p.r * 1.2, p.r * 0.5, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, -p.r * 0.1, p.r * 0.85, p.r * 0.45, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, -p.r * 0.65, p.r * 0.5, p.r * 0.38, 0, 0, TAU); g.fill(); },
  'Игрок'(g, p) { g.beginPath(); g.moveTo(0, -p.r * 1.3); g.lineTo(p.r * 0.8, 0); g.lineTo(0, p.r * 1.3); g.lineTo(-p.r * 0.8, 0); g.closePath(); g.fill(); },
  'Талант'(g, p) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? p.r * 0.55 : p.r * 1.3; if (i) g.lineTo(Math.cos(a) * r, Math.sin(a) * r); else g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); },
  'Босс'(g, p, t) { const w = Math.abs(Math.cos(t * 7 + p.ph)); g.beginPath(); g.ellipse(0, 0, p.r * (0.15 + w), p.r, 0, 0, TAU); g.fill(); g.globalAlpha *= 0.55; g.fillStyle = '#fff6c8'; g.beginPath(); g.ellipse(-p.r * 0.2 * w, -p.r * 0.25, p.r * 0.3 * w + 0.5, p.r * 0.45, 0, 0, TAU); g.fill(); },
  'Убийца'(g, p) { g.beginPath(); g.moveTo(-p.r * 4, 0); g.lineTo(0, -p.r * 0.32); g.lineTo(p.r * 4, 0); g.lineTo(0, p.r * 0.32); g.closePath(); g.fill(); },
  'Узурпатор'(g, p) { g.lineWidth = p.r * 0.36; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(-p.r * 2.4, -p.r * 0.5); g.lineTo(-p.r * 0.6, p.r * 0.5); g.lineTo(0.2 * p.r, -p.r * 0.6); g.lineTo(p.r * 2.4, p.r * 0.5); g.stroke(); }
};
RANKED.rankUp = function (res) {
  const a = rankOf(res.after), b = rankOf(res.before); if (a.i <= b.i || typeof document === 'undefined') return false;
  const league = a.tier !== b.tier, top = a.next === null;
  let ov = $('rkup'); if (ov) ov.remove(); ov = document.createElement('div'); ov.id = 'rkup'; ov.style.cssText = 'position:fixed;inset:0;z-index:300;cursor:pointer;overflow:hidden';
  const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; ov.appendChild(cv); document.body.appendChild(ov);
  const g = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1); let W = 0, H = 0; const fit = () => { W = window.innerWidth; H = window.innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }; fit();
  const S = 384, oldI = rkBig(b.icon, b.col, S), newI = rkBig(a.icon, a.col, S), cA = css(a.col), cB = css(b.col);
  const rgb = (hex, al) => { const c = new THREE.Color(hex); return 'rgba(' + Math.round(c.r * 255) + ',' + Math.round(c.g * 255) + ',' + Math.round(c.b * 255) + ',' + al + ')'; };
  const TB = league ? 1.5 : 1.05, TEND = league ? 7.5 : 5.8, P = [], rings = [], draw = RK_PART[a.tier] || RK_PART['Игрок'], t0 = performance.now();
  let last = t0, broke = false, landed = false, shake = 0, closing = -1, dead = false, flash = 0, suck = 0, skip = 0;
  const eob = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }, eo = x => 1 - Math.pow(1 - x, 3);
  const spawn = (n, kind, o) => {
    for (let i = 0; i < n; i++) {
      const an = Math.random() * TAU, v = o.v[0] + Math.random() * (o.v[1] - o.v[0]);
      P.push({ x: o.x + (Math.random() - 0.5) * (o.sx || 0), y: o.y + (Math.random() - 0.5) * (o.sy || 0), vx: Math.cos(an) * v, vy: Math.sin(an) * v - (o.lift || 0), r: o.r[0] + Math.random() * (o.r[1] - o.r[0]), rot: Math.random() * TAU, vr: (Math.random() - 0.5) * (o.spin || 6), life: 0, ml: o.life[0] + Math.random() * (o.life[1] - o.life[0]), kind, col: o.col, grav: o.grav || 0, drag: o.drag || 0, ph: Math.random() * TAU });
    }
  };
  const close = () => { if (closing < 0) closing = 0; };
  const key = e => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); close(); } };
  const end = () => { dead = true; window.removeEventListener('keydown', key, true); window.removeEventListener('resize', fit); ov.remove(); };
  ov.addEventListener('click', e => { e.stopPropagation(); const t = (performance.now() - t0) / 1000 + skip; if (t > TB + 0.6) close(); else if (t < TB - 0.05) skip += TB - t; });
  window.addEventListener('keydown', key, true); window.addEventListener('resize', fit);
  SFX.init(); SFX.play('rkcharge', league ? 1 : 0.8);
  const frame = now => {
    if (dead) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000 + skip;
    if (closing >= 0) { closing += dt / 0.35; if (closing >= 1) { end(); return; } } else if (t > TEND) closing = 0;
    const cx = W / 2, cy = H * 0.4, R = Math.min(W, H) * (league ? 0.27 : 0.23), u = Math.min(W, H) / 740, al = closing >= 0 ? 1 - closing : 1, k = Math.min(1, t / TB), tl = t - TB - 0.32;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.globalAlpha = 1;
    // backdrop: dark, with the rank's colour welling up from the middle
    const bk = Math.min(1, t / 0.4) * al; g.fillStyle = 'rgba(4,5,8,' + 0.9 * bk + ')'; g.fillRect(0, 0, W, H);
    const gl = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.62); gl.addColorStop(0, rgb(t < TB ? b.col : a.col, 0.34 * bk)); gl.addColorStop(0.5, rgb(a.col, 0.1 * bk)); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
    if (shake > 0) { g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake = Math.max(0, shake - dt * 60); }
    if (t >= TB && !broke) {   // the old badge bursts
      broke = true; flash = 1; shake = league ? 26 : 16; SFX.play('rkbreak', league ? 1 : 0.8);
      spawn(league ? 70 : 44, 'shard', { x: cx, y: cy, sx: R * 0.8, sy: R * 0.8, v: [220 * u, 900 * u], r: [6 * u, 22 * u], life: [0.7, 1.4], col: cB, grav: 900 * u, spin: 14 });
      spawn(league ? 60 : 36, 'spark', { x: cx, y: cy, v: [300 * u, 1300 * u], r: [1.5 * u, 4 * u], life: [0.4, 0.9], col: '#ffffff', drag: 2.2 });
    }
    if (tl >= 0 && !landed) {   // the new one lands
      landed = true; shake = league ? 30 : 18; flash = Math.max(flash, 0.5); SFX.play(league ? 'rkfan2' : 'rkfan', 1);
      for (let i = 0; i < (league ? 3 : 2); i++) rings.push({ t: -i * 0.14, col: i % 2 ? '#ffffff' : cA });
      spawn(league ? 170 : 100, 'tier', { x: cx, y: cy, v: [160 * u, 880 * u], r: [5 * u, 13 * u], life: [1.4, 3.0], col: cA, grav: 240 * u, drag: 0.8, spin: 5, lift: 260 * u });
      spawn(league ? 70 : 40, 'spark', { x: cx, y: cy, v: [300 * u, 1500 * u], r: [1.5 * u, 4 * u], life: [0.5, 1.1], col: cA, drag: 2 });
    }
    // rays turning behind the badge: thin and nervous while the old one cracks, broad and slow once the new one stands
    {
      const n = league ? 20 : 14, on = t < TB ? k * k * 0.5 : Math.min(1, Math.max(0, tl) / 0.4), len = Math.max(W, H) * (t < TB ? 0.3 + 0.2 * k : 0.75), rot = t * (t < TB ? 1.6 : 0.22);
      g.save(); g.translate(cx, cy); g.rotate(rot); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const w = t < TB ? 0.035 : (i % 2 ? 0.11 : 0.06), an = i / n * TAU, gr = g.createLinearGradient(0, 0, Math.cos(an) * len, Math.sin(an) * len);
        gr.addColorStop(0, rgb(a.col, 0.26 * on * al)); gr.addColorStop(0.7, rgb(a.col, 0.05 * on * al)); gr.addColorStop(1, rgb(a.col, 0)); g.fillStyle = gr;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an - w) * len, Math.sin(an - w) * len); g.lineTo(Math.cos(an + w) * len, Math.sin(an + w) * len); g.closePath(); g.fill();
      }
      g.restore();
    }
    // shockwave rings
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const r of rings) { r.t += dt; if (r.t < 0 || r.t > 0.9) continue; const q = r.t / 0.9; g.globalAlpha = (1 - q) * al; g.strokeStyle = r.col; g.lineWidth = (1 - q) * 16 * u + 1; g.beginPath(); g.arc(cx, cy, R * (0.6 + eo(q) * 3.6), 0, TAU); g.stroke(); }
    g.restore(); g.globalAlpha = al;
    // the build-up: light is drawn into the old badge
    if (t < TB) { suck += dt; while (suck > 0.02) { suck -= 0.02; const an = Math.random() * TAU, d = R * (2.2 + Math.random() * 1.6); P.push({ x: cx + Math.cos(an) * d, y: cy + Math.sin(an) * d, vx: -Math.cos(an) * d / 0.45, vy: -Math.sin(an) * d / 0.45, r: (1.5 + Math.random() * 2.5) * u, rot: 0, vr: 0, life: 0, ml: 0.42, kind: 'spark', col: cA, grav: 0, drag: 0, ph: 0 }); } }
    // the badges
    if (t < TB) {
      const sh = k * k * 13 * u, s = 1 + 0.07 * Math.sin(t * 30) * k + 0.12 * k;
      g.save(); g.translate(cx + (Math.random() - 0.5) * sh, cy + (Math.random() - 0.5) * sh); g.rotate((Math.random() - 0.5) * 0.05 * k); g.shadowColor = cA; g.shadowBlur = 50 * k * u;
      g.drawImage(oldI, -R * s, -R * s, R * 2 * s, R * 2 * s); g.shadowBlur = 0;
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgb(a.col, k); g.lineWidth = 3 * u;   // cracks of light across it
      for (let i = 0; i < 7; i++) { if (k < 0.25 + i * 0.09) continue; const an = i * 2.3 + 0.4, l = R * (0.5 + (i % 3) * 0.22) * Math.min(1, (k - 0.25 - i * 0.09) * 6); g.beginPath(); g.moveTo(Math.cos(an) * R * 0.12, Math.sin(an) * R * 0.12); g.lineTo(Math.cos(an + 0.35) * l * 0.55, Math.sin(an + 0.35) * l * 0.55); g.lineTo(Math.cos(an - 0.12) * l, Math.sin(an - 0.12) * l); g.stroke(); }
      g.restore();
    } else {
      const q = Math.min(1, (t - TB) / 0.42), s = q < 1 ? 3.4 - 2.4 * eob(q) : 1 + Math.sin((tl - 0.1) * 2.2) * 0.025, bob = landed ? Math.sin(tl * 1.7) * 6 * u : 0;
      g.save(); g.translate(cx, cy + bob); g.globalAlpha = Math.min(1, q * 2.5) * al; g.shadowColor = cA; g.shadowBlur = (40 + 20 * Math.sin(t * 3)) * u; g.drawImage(newI, -R * s, -R * s, R * 2 * s, R * 2 * s); g.restore();
    }
    // particles
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.life += dt; if (p.life >= p.ml) { P.splice(i, 1); continue; }
      p.vy += p.grav * dt; if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; } p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; const q = p.life / p.ml;
      g.save(); g.translate(p.x, p.y); g.globalAlpha = (q > 0.7 ? (1 - q) / 0.3 : 1) * al; g.fillStyle = g.strokeStyle = p.col;
      if (p.kind === 'spark') { g.globalCompositeOperation = 'lighter'; const sp = Math.hypot(p.vx, p.vy) * 0.03 + p.r; g.rotate(Math.atan2(p.vy, p.vx)); g.fillRect(-sp, -p.r / 2, sp * 2, p.r); }
      else if (p.kind === 'shard') { g.rotate(p.rot); g.beginPath(); g.moveTo(-p.r, -p.r * 0.6); g.lineTo(p.r, -p.r * 0.2); g.lineTo(-p.r * 0.3, p.r); g.closePath(); g.fill(); g.globalAlpha *= 0.5; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-p.r, -p.r * 0.6); g.lineTo(p.r, -p.r * 0.2); g.lineTo(0, 0); g.closePath(); g.fill(); }
      else { const along = a.tier === 'Глист' || a.tier === 'Убийца' || a.tier === 'Узурпатор'; g.rotate(along ? Math.atan2(p.vy, p.vx) : p.rot); if (a.tier === 'Убийца' || a.tier === 'Узурпатор') g.globalCompositeOperation = 'lighter'; draw(g, p, t); }
      g.restore();
    }
    // the words
    g.globalAlpha = al; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (t < TB) { g.globalAlpha = Math.min(1, t / 0.3) * (1 - k * k) * al; g.fillStyle = cB; g.font = '400 ' + Math.round(34 * u) + "px 'Russo One',sans-serif"; g.fillText(b.name, cx, cy + R * 1.42); }
    else if (tl > 0) {
      const w1 = Math.min(1, tl / 0.3), w2 = Math.min(1, Math.max(0, tl - 0.15) / 0.35), w3 = Math.min(1, Math.max(0, tl - 0.5) / 0.4), ty = cy + R * 1.34, head = league ? (top ? 'ВЫСШЕЕ ЗВАНИЕ' : 'НОВАЯ ЛИГА') : 'НОВОЕ ЗВАНИЕ';
      g.globalAlpha = w1 * al; g.fillStyle = '#dfe3ea'; g.font = '600 ' + Math.round(17 * u) + "px 'Exo 2',sans-serif"; g.fillText(head.split('').join('  '), cx, ty - 46 * u * (2 - w1));
      g.save(); g.globalAlpha = w2 * al; g.translate(cx, ty + 4 * u); const ns = 1 + (1 - eo(w2)) * 0.9; g.scale(ns, ns); g.shadowColor = cA; g.shadowBlur = 30 * u; g.fillStyle = cA; g.font = '400 ' + Math.round((league ? 78 : 64) * u) + "px 'Russo One',sans-serif"; g.fillText(a.name.toUpperCase(), 0, 0); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillText(a.name.toUpperCase(), 0, -2 * u); g.restore();
      // the three divisions of the tier: the reached ones lit, the new one popping
      if (a.div) {
        const py = ty + 62 * u;
        for (let i = 1; i <= 3; i++) { const on = i <= a.div, isNew = i === a.div, lit = on && (!isNew || tl > 0.7), pop = isNew ? 1 + Math.max(0, 1 - Math.abs(tl - 0.75) / 0.25) * 0.9 : 1; g.save(); g.translate(cx + (i - 2) * 38 * u, py); g.rotate(Math.PI / 4); g.scale(pop, pop); g.globalAlpha = w3 * al * (on ? 1 : 0.4); g.fillStyle = lit ? cA : '#2a2e3c'; g.shadowColor = cA; g.shadowBlur = lit ? 16 * u : 0; g.fillRect(-9 * u, -9 * u, 18 * u, 18 * u); g.restore(); }
      }
      g.globalAlpha = w3 * al; const cnt = Math.round(res.before + (res.after - res.before) * eo(Math.min(1, Math.max(0, tl - 0.5) / 0.9)));
      g.fillStyle = '#c5cbd6'; g.font = '600 ' + Math.round(19 * u) + "px 'Exo 2',sans-serif"; g.fillText(b.name + '  →  ' + a.name + '   ·   ' + cnt + ' ОРП' + (top ? '' : '   ·   до «' + a.nextName + '» — ' + (a.next - res.after)), cx, ty + (a.div ? 104 : 70) * u);
      const w4 = Math.min(1, Math.max(0, tl - 1.6) / 0.5); g.globalAlpha = w4 * al * (0.55 + 0.25 * Math.sin(t * 4)); g.fillStyle = '#8b94a4'; g.font = '600 ' + Math.round(13 * u) + "px 'Exo 2',sans-serif"; g.fillText('щёлкните, чтобы продолжить', cx, H - 34 * u);
    }
    if (flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = flash * 0.55 * al; g.fillStyle = cA; g.fillRect(-40, -40, W + 80, H + 80); g.globalAlpha = flash * 0.22 * al; g.fillStyle = '#fff'; g.fillRect(-40, -40, W + 80, H + 80); g.globalCompositeOperation = 'source-over'; flash = Math.max(0, flash - dt * 3.2); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame); return true;
};
