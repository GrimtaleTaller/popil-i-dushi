/* Снаряди героїв для рейдів Вирію — перенесено з «ляльки» (popil-i-dushi wip/btlfx-1112 bd2fdb8, src/rigfx.js, 12.12):
   стріла по легкій дузі з оперенням і рисками швидкості (влучила — застрягає, тремтить, летять тріски), зілля крутиться дугою й розбивається,
   душа-привид хвилею з хвостом, вогняна куля з полум'ям. Одне полотно 2D поверх сцени; час — годинник анімації сторінки (для відео кадр за кадром). */
(function (G) {
  'use strict';
  const FX = [], TAU = Math.PI * 2; let fxc = null, fxx = null, sd = 12345;
  const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
  const glow = (x, X, Y, r, c0, c1, al) => { if (r <= 0 || al <= 0) return; const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, c0); g.addColorStop(.4, c1); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = Math.min(1, al); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill() };
  // частинки: x, y, vx, vy (px/с), g — тяжіння, t0, life (мс), r, c; k: dot | shard | line | bub; add — світяться
  function drawP(x, P, now) {
    for (let i = 0; i < P.length; i++) { const p = P[i], u = (now - p.t0) / p.life; if (u >= 1) { P.splice(i--, 1); continue } if (u < 0) continue;
      const s = (now - p.t0) / 1000, X = p.x + p.vx * s, Y = p.y + p.vy * s + .5 * (p.g || 0) * s * s, al = (p.al || 1) * (1 - u * u);
      x.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; x.globalAlpha = al; x.fillStyle = x.strokeStyle = p.c;
      if (p.k === 'shard') { x.save(); x.translate(X, Y); x.rotate((p.a || 0) + (p.va || 0) * s); x.beginPath(); x.moveTo(-p.r, -p.r * .45); x.lineTo(p.r, 0); x.lineTo(-p.r * .3, p.r * .6); x.closePath(); x.fill(); x.restore() }
      else if (p.k === 'line') { const vx = p.vx, vy = p.vy + (p.g || 0) * s, l = Math.hypot(vx, vy) || 1; x.lineWidth = p.w || 1; x.lineCap = 'round'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - vx / l * p.r, Y - vy / l * p.r); x.stroke() }
      else if (p.k === 'bub') { x.lineWidth = 1; x.beginPath(); x.arc(X, Y, p.r * (1 + u * .6), 0, TAU); x.stroke() }
      else { x.beginPath(); x.arc(X, Y, Math.max(.3, p.r * (1 - u * (p.sh || 0))), 0, TAU); x.fill() } }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over' }
  // стріла: вістря в (0, 0), летить уздовж +x; cut — скільки спереду сховано (застрягла в ворогові)
  function arrow2d(x, X, Y, ang, L, s, fc, al, cut) {
    cut = cut || 0; x.save(); x.translate(X, Y); x.rotate(ang); x.globalAlpha = al; x.lineCap = 'round';
    const f = -cut * L, tail = -L, hw = Math.max(1.1, 1.7 * s);
    x.strokeStyle = 'rgba(22,13,6,.92)'; x.lineWidth = hw + Math.max(1.2, 1.4 * s); x.beginPath(); x.moveTo(tail, 0); x.lineTo(f - (cut ? 0 : 6 * s), 0); x.stroke();
    x.strokeStyle = '#b5844f'; x.lineWidth = hw; x.beginPath(); x.moveTo(tail + s, 0); x.lineTo(f - (cut ? 0 : 6 * s), 0); x.stroke();
    if (!cut) { x.fillStyle = '#1b130d'; x.beginPath(); x.moveTo(1.5 * s, 0); x.lineTo(-10.5 * s, -4.6 * s); x.lineTo(-8 * s, 0); x.lineTo(-10.5 * s, 4.6 * s); x.closePath(); x.fill();
      x.fillStyle = '#dfe5ea'; x.beginPath(); x.moveTo(-.3 * s, 0); x.lineTo(-9 * s, -3.2 * s); x.lineTo(-7.2 * s, 0); x.lineTo(-9 * s, 3.2 * s); x.closePath(); x.fill() }
    x.fillStyle = fc || '#c8442c'; x.strokeStyle = 'rgba(22,13,6,.8)'; x.lineWidth = Math.max(.7, .8 * s);
    for (const sg of [-1, 1]) { x.beginPath(); x.moveTo(tail + 2 * s, 0); x.lineTo(tail + 15 * s, 0); x.lineTo(tail + 11 * s, sg * 4.8 * s); x.lineTo(tail - 1 * s, sg * 5 * s); x.closePath(); x.fill(); x.stroke() }
    x.restore() }
  const ribbon = (x, H, r, c, al) => { x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.strokeStyle = c;
    for (let i = 1; i < H.length; i++) { const u = i / H.length; x.globalAlpha = al * u; x.lineWidth = Math.max(.8, r * 2 * (.2 + .8 * u)); x.beginPath(); x.moveTo(H[i - 1][0], H[i - 1][1]); x.lineTo(H[i][0], H[i][1]); x.stroke() } };
  const SHOT = {
    // стріла: з тятиви по легкій дузі (злітає трохи вгору й падає в ціль), тонкі риски швидкості; влучила — застрягає, тремтить і гасне, тріски
    arrow(o) { const { p0, tgt, dur, t0, sc } = o, L = o.L, P = []; let hit = 0, ang = 0, T0 = null, dv = [1, 0];
      return { a: o.a, f(x, now) { const t = (now - t0) / dur;
        if (t < 1) { const T = tgt(), dx = T[0] - p0[0], dy = T[1] - p0[1], D = Math.hypot(dx, dy) || 1, d = o.dir || [dx / D, dy / D];
          const c1 = [p0[0] + d[0] * D * .5, p0[1] + d[1] * D * .5], lift = (p0[1] + T[1]) / 2 - D * .06; if (c1[1] > lift) c1[1] = lift;
          const q = 1 - t, X = q * q * p0[0] + 2 * q * t * c1[0] + t * t * T[0], Y = q * q * p0[1] + 2 * q * t * c1[1] + t * t * T[1];
          ang = Math.atan2(2 * q * (c1[1] - p0[1]) + 2 * t * (T[1] - c1[1]), 2 * q * (c1[0] - p0[0]) + 2 * t * (T[0] - c1[0])); dv = [Math.cos(ang), Math.sin(ang)];
          x.globalCompositeOperation = 'lighter'; x.strokeStyle = '#fff2d0'; x.lineCap = 'round'; // риски швидкості за хвостом
          const gone = Math.min(1, Math.max(0, (Math.hypot(X - p0[0], Y - p0[1]) - L * .6) / L)); for (const [w, off, al] of [[1, 0, .4], [.7, -2.4, .22], [.7, 2.4, .22]]) { const bx = X - dv[0] * L * 1.15 - dv[1] * off * sc, by = Y - dv[1] * L * 1.15 + dv[0] * off * sc; x.globalAlpha = al * gone; x.lineWidth = Math.max(.6, w * sc); x.beginPath(); x.moveTo(bx, by); x.lineTo(bx - dv[0] * L * .45, by - dv[1] * L * .45); x.stroke() }
          x.globalCompositeOperation = 'source-over'; arrow2d(x, X, Y, ang, L, sc, o.fc, 1); return true }
        if (!hit) { hit = now; T0 = tgt(); for (let i = 0; i < 6; i++) { const a = ang + Math.PI + rr(-1, 1); P.push({ x: T0[0], y: T0[1], vx: Math.cos(a) * rr(60, 150) * sc, vy: Math.sin(a) * rr(60, 150) * sc - 30, g: 420, t0: now, life: rr(180, 300), r: rr(3, 5) * sc, w: Math.max(1, .9 * sc), c: i % 2 ? '#e8d2a6' : '#8a6238', k: 'line' }) } }
        const s = now - hit, T = tgt() || T0, w = Math.exp(-s / 90) * Math.sin(s / 13) * .14; if (o.gone() && !this.ga) this.ga = now; // ворог зник (загинув) — стріла не висить у повітрі
        const al = this.ga ? 1 - (now - this.ga) / 90 : s < 340 ? 1 : 1 - (s - 340) / 160;
        if (s < 140) glow(x, T[0], T[1], 16 * sc * (1 + s / 140), 'rgba(255,250,235,.9)', 'rgba(255,214,140,.5)', 1 - s / 140);
        if (al > 0) arrow2d(x, T[0] + dv[0] * L * .06, T[1] + dv[1] * L * .06, ang + w, L, sc, o.fc, al, .38);
        drawP(x, P, now); return al > 0 || P.length } } },
    // зілля: летить високою дугою й крутиться, з шийки капає; розбилось — скалки, бризки, зелена хмарка й бульбашки
    flask(o) { const { p0, tgt, dur, t0, sc } = o, P = []; let hit = 0, em = t0, B = null;
      const bottle = (x, X, Y, r) => { x.save(); x.translate(X, Y); x.rotate(r); x.scale(1.3, 1.3); glow(x, 0, 1.5 * sc, 15 * sc, 'rgba(170,255,120,.55)', 'rgba(110,210,70,.25)', 1);
        x.globalAlpha = 1; x.lineWidth = Math.max(1, 1.2 * sc); x.strokeStyle = '#1d2a16';
        const g = x.createRadialGradient(-2 * sc, 0, .5 * sc, 0, 2 * sc, 7.5 * sc); g.addColorStop(0, '#f2ffdc'); g.addColorStop(.35, '#8fe04f'); g.addColorStop(1, '#2c6f1d');
        x.fillStyle = 'rgba(205,235,215,.9)'; x.fillRect(-2.3 * sc, -7.5 * sc, 4.6 * sc, 5 * sc); x.strokeRect(-2.3 * sc, -7.5 * sc, 4.6 * sc, 5 * sc);
        x.fillStyle = '#9a6a3a'; x.fillRect(-2.8 * sc, -10.3 * sc, 5.6 * sc, 3.2 * sc); x.strokeRect(-2.8 * sc, -10.3 * sc, 5.6 * sc, 3.2 * sc);
        x.fillStyle = g; x.beginPath(); x.arc(0, 2 * sc, 6.8 * sc, 0, TAU); x.fill(); x.stroke();
        x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = Math.max(.8, 1.1 * sc); x.beginPath(); x.arc(0, 2 * sc, 4.6 * sc, 3.6, 4.6); x.stroke(); x.restore() };
      return { a: o.a, f(x, now) { const t = (now - t0) / dur;
        if (t < 1) { const T = tgt(), D = Math.hypot(T[0] - p0[0], T[1] - p0[1]), h = Math.max(40 * sc, D * .3), X = p0[0] + (T[0] - p0[0]) * t, Y = p0[1] + (T[1] - p0[1]) * t - h * 4 * t * (1 - t);
          while (em < now) { em += 26; P.push({ x: X, y: Y, vx: rr(-25, 25), vy: rr(-20, 15), g: 300, t0: em, life: rr(260, 420), r: rr(1, 2.2) * sc, sh: .5, c: rnd() < .7 ? '#9be35f' : '#eaffd2', add: 1 }) }
          drawP(x, P, now); bottle(x, X, Y, t * TAU * 1.7); return true }
        if (!hit) { hit = now; B = tgt();
          for (let i = 0; i < 8; i++) { const a = rr(0, TAU), v = rr(70, 190) * sc; P.push({ x: B[0], y: B[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 520, t0: now, life: rr(300, 480), r: rr(2, 3.6) * sc, a: a, va: rr(-14, 14), c: i % 3 ? 'rgba(220,255,230,.95)' : '#b8f08a', k: 'shard' }) }
          for (let i = 0; i < 14; i++) { const a = rr(0, TAU), v = rr(40, 150) * sc; P.push({ x: B[0], y: B[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, g: 480, t0: now + rr(0, 40), life: rr(320, 560), r: rr(1.6, 3.2) * sc, sh: .4, c: rnd() < .75 ? '#7fd14a' : '#d8ffb0', add: rnd() < .5 }) }
          for (let i = 0; i < 5; i++) P.push({ x: B[0] + rr(-10, 10) * sc, y: B[1] + rr(-6, 6) * sc, vx: rr(-8, 8), vy: rr(-55, -30) * sc, t0: now + 80 + i * 45, life: 520, r: rr(1.8, 3.2) * sc, c: 'rgba(200,255,170,.9)', k: 'bub' }) }
        const s = now - hit; if (s < 430) { const u = s / 430; glow(x, B[0], B[1], (12 + 26 * Math.sqrt(u)) * sc, 'rgba(210,255,170,.75)', 'rgba(110,200,70,.4)', (1 - u) * .9) }
        if (s < 120) { x.globalCompositeOperation = 'lighter'; glow(x, B[0], B[1], 20 * sc, 'rgba(255,255,240,1)', 'rgba(170,255,120,.6)', 1 - s / 120) }
        drawP(x, P, now); return s < 430 || P.length } } },
    // душа: бірюзовий привид з очима й ротом, летить хвилею з розгоном, за ним довгий хвіст і іскри; влучила — кільце, обличчя розлітається, іскри по спіралі
    soul(o) { const { p0, tgt, dur, t0, sc } = o, P = [], H = []; let hit = 0, em = t0, B = null, ph = rr(0, TAU), last = p0;
      for (let i = 0; i < 7; i++) { const a = rr(0, TAU), v = rr(40, 110) * sc; P.push({ x: p0[0], y: p0[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, t0: t0, life: rr(200, 320), r: rr(1.2, 2.4) * sc, sh: .6, c: '#7ff5e0', add: 1 }) }
      const face = (x, X, Y, r, al, sk) => { x.globalCompositeOperation = 'lighter'; glow(x, X, Y, r * 2.4, 'rgba(235,255,252,.95)', 'rgba(70,235,205,.55)', al);
        x.globalCompositeOperation = 'source-over'; x.globalAlpha = al * .85; x.fillStyle = '#0a2a28';
        x.beginPath(); x.ellipse(X - r * .36 * sk, Y - r * .12, r * .2 * sk, r * .3 * sk, 0, 0, TAU); x.ellipse(X + r * .36 * sk, Y - r * .12, r * .2 * sk, r * .3 * sk, 0, 0, TAU); x.fill();
        x.beginPath(); x.ellipse(X, Y + r * .42 * sk, r * .16 * sk, r * .26 * sk, 0, 0, TAU); x.fill() };
      return { a: o.a, f(x, now) { const t = (now - t0) / dur;
        if (t < 1) { const T = tgt(), dx = T[0] - p0[0], dy = T[1] - p0[1], D = Math.hypot(dx, dy) || 1, e = Math.pow(t, 1.35), nx = -dy / D, ny = dx / D;
          const wv = Math.sin(TAU * 1.15 * t + ph) * 16 * sc * Math.pow(1 - t, .7) - Math.sin(Math.PI * t) * 10 * sc, X = p0[0] + dx * e + nx * wv, Y = p0[1] + dy * e + ny * wv - Math.sin(Math.PI * t) * 12 * sc;
          H.push([X, Y, now]); while (H.length && now - H[0][2] > 170) H.shift(); last = [X, Y];
          while (em < now) { em += 22; P.push({ x: X + rr(-3, 3) * sc, y: Y + rr(-3, 3) * sc, vx: rr(-20, 20), vy: rr(-45, -15), t0: em, life: rr(260, 420), r: rr(1, 2) * sc, sh: .7, c: rnd() < .6 ? '#7ff5e0' : '#e8fffb', add: 1 }) }
          ribbon(x, H, 7 * sc, '#2fd6b8', .5); ribbon(x, H, 2.6 * sc, '#c8fff4', .45);
          drawP(x, P, now); face(x, X, Y, 7.5 * sc, 1, 1);
          if (now - t0 < 180) { x.globalCompositeOperation = 'lighter'; glow(x, p0[0], p0[1], 18 * sc, 'rgba(235,255,250,1)', 'rgba(70,235,205,.6)', 1 - (now - t0) / 180) } return true }
        if (!hit) { hit = now; B = tgt() || last;
          for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, v = rr(70, 140) * sc; P.push({ x: B[0], y: B[1], vx: Math.cos(a) * v - Math.sin(a) * 40, vy: Math.sin(a) * v + Math.cos(a) * 40 - 20, t0: now, life: rr(320, 520), r: rr(1.2, 2.6) * sc, sh: .6, c: i % 3 ? '#7ff5e0' : '#ffffff', add: 1 }) } }
        const s = now - hit, u = Math.min(1, s / 380);
        if (s < 380) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = (1 - u) * .9; x.strokeStyle = '#7ff5e0'; x.lineWidth = Math.max(.6, (3.2 - 2.6 * u) * sc); x.beginPath(); x.arc(B[0], B[1], (5 + 32 * Math.sqrt(u)) * sc, 0, TAU); x.stroke() }
        if (s < 260) face(x, B[0], B[1] - s * .03 * sc, 7.5 * sc * (1 + s / 200), 1 - s / 260, 1 + s / 300);
        drawP(x, P, now); return s < 380 || P.length } } },
    // вогняна куля: ядро, полум'я позаду, жарини; влучила — вогняне кільце й іскри
    orb(o) { const { p0, tgt, dur, t0, sc } = o, P = [], H = []; let hit = 0, em = t0, B = null, last = p0;
      return { a: o.a, f(x, now) { const t = (now - t0) / dur;
        if (t < 1) { const T = tgt(), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, X = p0[0] + (T[0] - p0[0]) * e, Y = p0[1] + (T[1] - p0[1]) * e - Math.sin(Math.PI * t) * 10 * sc; last = [X, Y]; H.push([X, Y, now]); while (H.length && now - H[0][2] > 120) H.shift();
          while (em < now) { em += 16; P.push({ x: X + rr(-3, 3) * sc, y: Y + rr(-3, 3) * sc, vx: rr(-30, 30), vy: rr(-60, -20), t0: em, life: rr(200, 360), r: rr(2, 4.2) * sc, sh: .8, c: rnd() < .5 ? '#ffb43c' : rnd() < .5 ? '#ff6a1f' : '#fff1b0', add: 1 }) }
          drawP(x, P, now); ribbon(x, H, 7 * sc, '#ff6a1f', .55); ribbon(x, H, 3 * sc, '#ffe7a0', .6); x.globalCompositeOperation = 'lighter'; glow(x, X, Y, 20 * sc, 'rgba(255,240,190,1)', 'rgba(255,130,40,.6)', 1); glow(x, X, Y, 8 * sc, 'rgba(255,255,235,1)', 'rgba(255,190,80,1)', 1);
          if (now - t0 < 180) glow(x, p0[0], p0[1], 20 * sc, 'rgba(255,250,220,1)', 'rgba(255,150,50,.6)', 1 - (now - t0) / 180); return true }
        if (!hit) { hit = now; B = tgt() || last; for (let i = 0; i < 16; i++) { const a = rr(0, TAU), v = rr(60, 180) * sc; P.push({ x: B[0], y: B[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 200, t0: now, life: rr(260, 460), r: rr(1.6, 3) * sc, sh: .6, c: rnd() < .5 ? '#ffb43c' : '#fff1b0', add: 1 }) } }
        const s = now - hit, u = Math.min(1, s / 340); if (s < 340) { x.globalCompositeOperation = 'lighter'; glow(x, B[0], B[1], (10 + 30 * Math.sqrt(u)) * sc, 'rgba(255,245,200,1)', 'rgba(255,120,30,.6)', 1 - u) }
        drawP(x, P, now); return s < 340 || P.length } } } };

  let cv = null, cx = null;
  function draw(host, now) {
    if (!FX.length) { if (cv) { cv.remove(); cv = null } return }
    const d = Math.min(2, G.devicePixelRatio || 1);
    if (!cv || cv.parentNode !== host) { if (cv) cv.remove(); cv = document.createElement('canvas'); cv.className = 'fx2d'; cv.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:77'; host.appendChild(cv); cx = cv.getContext('2d') }
    const W = Math.round(host.clientWidth * d), H = Math.round(host.clientHeight * d);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; cv.style.width = host.clientWidth + 'px'; cv.style.height = host.clientHeight + 'px' }
    const x = cx; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(d, 0, 0, d, 0, 0);
    for (let i = 0; i < FX.length; i++) { let ok = false; try { ok = FX[i].f(x, now) } catch (e) { } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (!ok) FX.splice(i--, 1) }
  }
  // k — 'arrow' | 'flask' | 'soul' | 'orb'; o: {p0, tgt() → [x, y], gone() → чи ціль зникла, dur (мс), t0, sc, L, fc, dir}
  function shot(k, o) { if (!SHOT[k]) return; sd = Math.floor(o.t0 * 7) % 2147483646 + 1; FX.push(SHOT[k](Object.assign({ gone: () => false, sc: 1, L: 40 }, o))) }
  // слід леза: H() → [[вістря x, y, середина x, y, час, плече x, y], …] (найновіші в кінці); живе, поки H() не порожній.
  // Між кадрами точки доповнюються дугою навколо плеча — замах дає вигнутий слід, а не плоский клапоть.
  function arcFill(h) { const o = []; for (let i = 0; i < h.length; i++) { const b = h[i]; if (i) { const a = h[i - 1], cx = b[5], cy = b[6];
        const pol = (x, y) => [Math.atan2(y - cy, x - cx), Math.hypot(x - cx, y - cy)], A1 = pol(a[0], a[1]), B1 = pol(b[0], b[1]), A2 = pol(a[2], a[3]), B2 = pol(b[2], b[3]);
        let d1 = B1[0] - A1[0]; d1 -= Math.round(d1 / (2 * Math.PI)) * 2 * Math.PI; let d2 = B2[0] - A2[0]; d2 -= Math.round(d2 / (2 * Math.PI)) * 2 * Math.PI;
        const n = Math.min(10, Math.max(1, Math.ceil(Math.abs(d1) / .12)));
        for (let k = 1; k < n; k++) { const t = k / n, t1 = A1[0] + d1 * t, r1 = A1[1] + (B1[1] - A1[1]) * t, t2 = A2[0] + d2 * t, r2 = A2[1] + (B2[1] - A2[1]) * t;
          o.push([cx + Math.cos(t1) * r1, cy + Math.sin(t1) * r1, cx + Math.cos(t2) * r2, cy + Math.sin(t2) * r2]) } }
      o.push(b) } return o }
  function blade(H, col) { FX.push({ f: (x) => { const h0 = H(); if (!h0) return false; if (h0.length < 2) return true; const h = arcFill(h0), n = h.length; x.globalCompositeOperation = 'lighter';
      for (let i = 1; i < n; i++) { const a = h[i - 1], b = h[i], u = i / n; x.globalAlpha = .34 * u * u; x.fillStyle = col || '#cfe0ff'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(b[2], b[3]); x.lineTo(a[2], a[3]); x.closePath(); x.fill() }
      ribbon(x, h.map(p => [p[0], p[1]]), 1.3, '#ffffff', .85); return true } }) }
  G.FX2D = { shot, draw, blade, clear: () => { FX.length = 0 }, n: () => FX.length };
})(typeof window !== 'undefined' ? window : globalThis);
