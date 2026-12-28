// 28.12 (Влад: «іскри й уламки при ударі, сильніші на криті, легка тряска»): ефекти удару на головному екрані й у підземеллі.
// window.bfx: lv() — рівень ефектів 0 вимкнено / 1 легкі / 2 повні (gt_fx на пристрої; без вибору — телефон 1, комп'ютер 2);
//   wind(el, {ms, rest, crit, left}) — замах: удар припаде рівно через ms, далі повернення rest мс; busy(el) — чи ще триває;
//   set(n); hit(el, {crit, boss, taken}) — удар по спрайту el; death(el, boss) — смерть ворога.
// Частинки — одне кільце на N місць (масиви створені раз); картинки намальовані раз у спільний аркуш. Кадри йдуть лише поки щось летить.
// Полотно лежить під цифрами шкоди, назвами, смужками життя й кнопками (z-index у CSS нижче). Не світиться: світіння — лише магія й вогонь.
(function () {
  const CSS = `.bfx{position:absolute;pointer-events:none;z-index:1}
.fighters>.bfx{left:-26px;top:-46px;width:calc(100% + 52px);height:calc(100% + 94px)}.dv-f>.bfx{left:0;top:0;width:100%;height:100%}
.fighters .fname,.fighters .hpb,.fighters .hpt,.dv-f .fname,.dv-f .hpb{position:relative;z-index:2}
.dmg{text-shadow:0 0 2px #000,0 0 2px #000,0 1px 2px #000,0 2px 3px #000}`;
  // к-сть за удар: s — іскри, d — уламки, e — жарини; звичайний / крит / смерть ворога. x — розчерк від удару
  const VAR = {
    a: { hit: { s: 9 }, crit: { s: 22 }, die: { s: 14, e: 8 } },
    b: { hit: { s: 5, d: 3 }, crit: { s: 12, d: 9 }, die: { s: 8, d: 10, e: 4 } },
    c: { hit: { e: 5, x: 1 }, crit: { s: 5, e: 13, x: 2 }, die: { e: 18 } },
  };
  let V = VAR.b;
  const still = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const N = 128, SPARK = 0, SHARD = 1, EMBER = 2, SMOKE = 3, FLASH = 4, SLASH = 5;
  const f32 = () => new Float32Array(N), X = f32(), Y = f32(), VX = f32(), VY = f32(), R = f32(), VR = f32(), S = f32(), L = f32(), M = f32(), K = new Uint8Array(N), F = new Uint8Array(N);
  let head = 0, live = 0, raf = 0, last = 0, cv = null, c = null, dpr = 1, W = 0, H = 0, sheet = null, css = false, shAt = 0, lvl = -1;
  const rnd = (a, b) => a + Math.random() * (b - a), C = 64; // C — клітинка аркуша

  function phone() { try { const p = (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.platform) || ""; return /android|ios/.test(p) || matchMedia("(pointer:coarse)").matches; } catch (e) { return true; } }
  function lv() { if (lvl < 0) { let v = null; try { v = localStorage.getItem("gt_fx"); } catch (e) { /* приватний режим */ } lvl = v === "0" ? 0 : v === "1" ? 1 : v === "2" ? 2 : phone() ? 1 : 2; } return lvl; }
  function set(n) { lvl = n; try { localStorage.setItem("gt_fx", String(n)); } catch (e) { /* приватний режим */ } if (!n) stop(); }

  // аркуш: рядок = вид, стовпець = кадр (іскра й жарина холонуть від жовтого до червоного; уламки — 4 форми)
  function draw() {
    sheet = document.createElement("canvas"); sheet.width = C * 4; sheet.height = C * 6;
    const g = sheet.getContext("2d"), cell = (i, k, f) => { g.save(); g.translate(i * C + C / 2, k * C + C / 2); f(); g.restore(); };
    const poly = (p, fill, w) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = fill; g.fill(); if (w) { g.lineWidth = w; g.lineJoin = "round"; g.strokeStyle = "#17111c"; g.stroke(); } };
    ["#fff3b8", "#ffc94d", "#f58a2c", "#c8382b"].forEach((q, i) => {
      cell(i, SPARK, () => poly([[30, 0], [8, -5], [-30, 0], [8, 5]], q));
      cell(i, EMBER, () => { const r = g.createRadialGradient(0, 0, 2, 0, 0, 30); r.addColorStop(0, q); r.addColorStop(.3, q); r.addColorStop(.38, q + "55"); r.addColorStop(1, q + "00"); g.fillStyle = r; g.fillRect(-32, -32, 64, 64); }); // вогонь — м'яке світіння вже в картинці
    });
    [[[-20, 12], [-10, -18], [16, -12], [22, 10], [2, 20]], [[-22, 4], [2, -20], [20, 2], [4, 16]], [[-14, 18], [-18, -8], [6, -22], [18, 14]], [[-24, 6], [-4, -10], [24, -4], [8, 12]]].forEach((p, i) => cell(i, SHARD, () => {
      poly(p, ["#a08d7c", "#86766f", "#b7a48d", "#6f6470"][i], 6); g.beginPath(); g.moveTo(p[1][0] * .7, p[1][1] * .6); g.lineTo(p[2][0] * .6, p[2][1] * .5); g.lineWidth = 4; g.lineCap = "round"; g.strokeStyle = "#e6d8bd"; g.stroke(); }));
    cell(0, SMOKE, () => { const r = g.createRadialGradient(0, 0, 4, 0, 0, 31); r.addColorStop(0, "#241b2cd9"); r.addColorStop(.6, "#1c1522a0"); r.addColorStop(1, "#1c152200"); g.fillStyle = r; g.fillRect(-32, -32, 64, 64); });
    cell(0, FLASH, () => poly(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, r = i % 2 ? 12 : i % 4 ? 22 : 31; return [Math.cos(a) * r, Math.sin(a) * r]; }), "#fffdf0"));
    cell(0, SLASH, () => { g.beginPath(); g.moveTo(-26, 20); g.quadraticCurveTo(6, 10, 26, -24); g.quadraticCurveTo(18, 18, -26, 20); g.fillStyle = "#fff6dc"; g.fill(); g.lineWidth = 2.5; g.strokeStyle = "#7a2a1c"; g.stroke(); });
  }

  function mount(host) {
    if (!css) { const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); css = true; draw(); }
    if (!cv) { cv = document.createElement("canvas"); cv.className = "bfx"; c = cv.getContext("2d"); }
    if (cv.parentNode !== host) { stop(); host.appendChild(cv); }
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(window.devicePixelRatio || 1, lv() > 1 ? 1.75 : 1.25);
    if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  }
  function add(k, x, y, vx, vy, s, life, f) { const i = head; head = (head + 1) % N; if (L[i] <= 0) live++; K[i] = k; X[i] = x; Y[i] = y; VX[i] = vx; VY[i] = vy; S[i] = s; L[i] = M[i] = life; F[i] = f; R[i] = rnd(0, 6.28); VR[i] = rnd(-14, 14); }

  function burst(x, y, dir, q, pow) {
    const m = lv() > 1 ? 1 : .55, n = (v) => v ? Math.max(1, Math.round(v * m)) : 0;
    for (let i = n(q.s); i--;) { const a = rnd(-1.25, 1.25), v = rnd(140, 380) * pow; add(SPARK, x, y, Math.cos(a) * v * dir, Math.sin(a) * v - 60, rnd(.16, .26) * pow, rnd(.28, .55), 0); }
    for (let i = n(q.d); i--;) { const a = rnd(-1.2, .5), v = rnd(90, 210) * pow; add(SHARD, x + Math.cos(a) * 16 * dir, y + Math.sin(a) * 16, Math.cos(a) * v * dir, Math.sin(a) * v - 70, rnd(.13, .24) * pow, rnd(.5, .85), Math.random() * 4 | 0); }
    for (let i = n(q.e); i--;) add(EMBER, x + rnd(-18, 18), y + rnd(-22, 22), rnd(-30, 70) * dir, rnd(-110, -30), rnd(.12, .24), rnd(.5, 1), 0);
  }
  // куди малювати: null — ефекти вимкнено, екран не видно або його закриває вікно
  function at(el) {
    if (!lv() || !el || document.hidden) return null;
    const host = el.closest(".fighters,.dv-f"); if (!host) return null;
    const r = el.getBoundingClientRect(); if (!r.width) return null;
    const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!t || !host.parentNode.contains(t)) return null;
    mount(host); const o = cv.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height, host };
  }
  function shake(host, px) {
    const t = performance.now(); if (t - shAt < 260) return; shAt = t;
    if (still()) return;
    // трясемо героїв і фон підземелля, а не цифри й кнопки; translate окремо від transform, щоб не збити випад і удар
    const k = [0, -1, .8, -.5, .25, 0].map((v, i) => ({ translate: `${v * px}px ${(i % 2 ? .5 : -.4) * v * px}px` }));
    host.parentNode.querySelectorAll(".sprite,.petf,.dv-bg").forEach((e) => { if (e.animate) e.animate(k, { duration: 240, easing: "linear" }); });
  }

  // ---------- замах і удар ----------
  // Рука з мечем вирізана прямо з малюнка героя (clip-path): у Мандрівника й скінів поза однакова, тож нові картинки не потрібні.
  // Лікоть — 63.2% 39.1% картинки; у стані спокою показуємо звичайний малюнок без шарів.
  const ELB = [.632, .391], ARM = "60% 37%,63% 34.5%,67% 36%,70.5% 43%,74% 50.5%,83% 47%,100% 55%,100% 88%,88% 82%,72% 66.5%,68.8% 63%,68.8% 58.5%,65% 55.5%,60% 51.5%,60.5% 47%,59.5% 43%",
    BODY = "polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,61% 43%,66% 42.5%,69% 41%,70.5% 43%,74% 50.5%,83% 47%,100% 55%,100% 88%,88% 82%,72% 66.5%,68.8% 63%,68.8% 58.5%,65% 55.5%,60% 51.5%,60.5% 47%,61% 43%,0 0)";
  const FLY = /\/(bat|ghost|harpy|frost|devour)\./, SLAM = /\/(boss\d|golem|troll|yeti|crab|garg)\./, NOARM = /_vladar/;
  let arc = null;
  function busy(el) { return !!(el && el._atk); }
  function rest0(el) { const a = el && el._atk; if (!a) return; el._atk = null; a.an.forEach((x) => x.cancel()); clearTimeout(a.t); if (a.arm) { a.arm.remove(); a.img.style.clipPath = a.img.style.animation = ""; } }
  function wind(el, o) {
    const img = el && el.querySelector("img"); if (!img || !el.animate || still()) return false; const p = at(el); if (!p) return false;
    rest0(el);
    const W = o.ms, B = o.rest || 260, D = W + B, q = (t) => Math.min(1, Math.max(0, t / D)), up = Math.max(W * .55, W - 160), go = Math.max(up, W - 70), hold = W + Math.min(70, B * .3), big = o.crit ? 1.25 : 1, left = !!o.left, src = img.getAttribute("src") || "", org = "50% 100%";
    const K = (t, tr, e) => ({ offset: q(t), transform: tr, transformOrigin: org, easing: e || "ease-in-out" }), none = "translate(0,0) rotate(0deg) scale(1,1)";
    const s = left ? -1 : 1, T = (x, y, a, sx, sy) => `translate(${(x * s * big).toFixed(1)}px,${(y * big).toFixed(1)}px) rotate(${(a * s * big).toFixed(1)}deg) scale(${sx},${sy})`;
    const [a, b] = left && FLY.test(src) ? [T(-14, -26, -10, .97, 1.04), T(40, 8, 14, 1.06, .96)] : left && SLAM.test(src) ? [T(-6, -20, -9, .96, 1.07), T(26, 3, 10, 1.1, .9)] : left ? [T(-13, 0, -8, 1.05, .93), T(36, -3, 10, 1.06, .96)] : [T(-10, 0, -6, 1.03, .95), T(38, -2, 8, 1.05, .97)];
    const an = [el.animate([K(0, none, "ease-out"), K(up, a), K(go, a, "cubic-bezier(.6,0,.9,.5)"), K(W, b), K(hold, b), K(D, none)], { duration: D })], A = { an, t: 0 };
    if (!left && !NOARM.test(src)) {
      // дихання на час удару стоїть, інакше рука й тіло розійдуться
      const arm = img.cloneNode(); arm.removeAttribute("id"); arm.style.cssText = `position:absolute;left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${img.offsetWidth}px;height:${img.offsetHeight}px;max-width:none;animation:none;clip-path:polygon(${ARM});transform-origin:${ELB[0] * 100}% ${ELB[1] * 100}%`;
      img.style.animation = "none"; img.style.clipPath = BODY; el.appendChild(arm); A.arm = arm; A.img = img;
      const R = (t, d, e) => ({ offset: q(t), transform: `rotate(${d}deg)`, easing: e || "ease-in-out" }), top = o.crit ? -132 : -112;
      an.push(arm.animate([R(0, 0, "ease-out"), R(up, top), R(go, top - 6, "cubic-bezier(.5,0,.9,.6)"), R(W, 14), R(hold, 20), R(D, 0)], { duration: D }));
      A.t = setTimeout(() => { if (el._atk !== A || !lv()) return; arc = { x: p.x + p.w * ELB[0] + 30 * big, y: p.y + p.h * ELB[1], r: p.h * .41, a0: -.75, a1: 1.05, t: 0 }; run(); }, Math.max(0, W - 30));
    }
    el._atk = A; an[0].onfinish = () => { if (el._atk === A) rest0(el); };
    return true;
  }

  function hit(el, o) {
    const p = at(el); if (!p) return; o = o || {};
    const dir = o.taken ? -1 : 1, x = p.x + p.w * (.5 - dir * .1) + rnd(-8, 8), y = p.y + p.h * .6 + rnd(-10, 10), pow = (o.crit ? 1.25 : 1) * (o.boss ? 1.15 : 1);
    if (o.taken) burst(x, y, dir, o.boss ? { s: 7 } : { s: 4 }, .75 * pow);
    else {
      const q = o.crit ? V.crit : V.hit;
      if (q.x) for (let i = 0; i < q.x; i++) { add(SLASH, x, y, 0, 0, (o.crit ? 1.7 : 1.15) * p.h / 104, .2, 0); const j = (head + N - 1) % N; R[j] = i ? 1.5 : rnd(-.3, .3); VR[j] = 0; }
      else { add(FLASH, x, y, 0, 0, (o.crit ? 1 : .55) * pow, .1, 0); VR[(head + N - 1) % N] = 0; }
      burst(x, y, dir, q, pow);
    }
    if (!o.taken && !still() && el.animate) el.animate([{ translate: "0 0" }, { translate: (o.crit ? 9 : 5) + "px 0", offset: .25 }, { translate: "0 0" }], { duration: 200, easing: "ease-out" }); // ворога відкидає
    if (o.crit || (o.boss && o.taken)) shake(p.host, (o.boss ? 3 : 1.5) * (lv() > 1 ? 1.4 : 1));
    run();
  }
  function death(el, boss) {
    rest0(el);
    const p = at(el); if (!p) return; const x = p.x + p.w / 2, y = p.y + p.h * .55;
    if (boss) { for (let i = lv() > 1 ? 9 : 5; i--;) add(SMOKE, x + rnd(-30, 30), y + rnd(-25, 25), rnd(-25, 25), rnd(-55, -20), rnd(.9, 1.5), rnd(.7, 1.2), 0); shake(p.host, lv() > 1 ? 5 : 3); }
    burst(x, y, 1, V.die, boss ? 1.3 : 1); burst(x, y, -1, V.die, boss ? 1.3 : 1); run();
  }

  function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { arc = null; cancelAnimationFrame(raf); raf = 0; L.fill(0); live = 0; if (c) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); } }
  function frame(now) {
    raf = 0; if (!cv.isConnected) { stop(); return; }
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height);
    if (arc) { // слід меча: серп за вістрям, без світіння
      arc.t += dt; const g = Math.min(1, arc.t / .06), f = Math.max(0, (arc.t - .06) / .13), e = arc.a0 + (arc.a1 - arc.a0) * g, b = arc.a0 + (arc.a1 - arc.a0) * Math.min(1, f) * .85, m = (b + e) / 2;
      if (f >= 1) arc = null;
      else { c.setTransform(dpr, 0, 0, dpr, arc.x * dpr, arc.y * dpr); c.globalAlpha = .85 * (1 - f); c.beginPath(); c.arc(0, 0, arc.r, b, e); c.arc(-Math.cos(m) * arc.r * .2, -Math.sin(m) * arc.r * .2, arc.r * .93, e, b, true); c.closePath(); c.fillStyle = "#fff3cf"; c.fill(); }
    }
    for (let i = 0; i < N; i++) {
      if (L[i] <= 0) continue; L[i] -= dt; if (L[i] <= 0) { live--; continue; }
      const k = K[i], t = 1 - L[i] / M[i]; let sx = S[i], sy = sx, r = R[i], a = 1, f = F[i];
      if (k === SPARK) { const d = Math.exp(-5 * dt); VX[i] *= d; VY[i] = VY[i] * d + 260 * dt; const v = Math.hypot(VX[i], VY[i]); r = Math.atan2(VY[i], VX[i]); sx = S[i] * (.7 + v / 150); f = Math.min(3, t * 4 | 0); a = t > .7 ? (1 - t) / .3 : 1; }
      else if (k === SHARD) { VX[i] *= Math.exp(-1.2 * dt); VY[i] += 620 * dt; R[i] += VR[i] * dt; a = t > .75 ? (1 - t) / .25 : 1; }
      else if (k === EMBER) { VX[i] *= Math.exp(-2 * dt); f = Math.min(3, t * 4 | 0); a = t > .5 ? (1 - t) / .5 : 1; }
      else if (k === SMOKE) { sx = sy = S[i] * (.6 + t); a = (t < .2 ? t / .2 : (1 - t) / .8) * .8; }
      else if (k === FLASH) { sx = sy = S[i] * (.6 + t * .6); a = 1 - t * .6; }
      else { sx = S[i]; sy = S[i] * (1 - t * .7); a = t > .4 ? (1 - t) / .6 : 1; }
      X[i] += VX[i] * dt; Y[i] += VY[i] * dt;
      const cs = Math.cos(r) * dpr, sn = Math.sin(r) * dpr; c.globalAlpha = a; c.setTransform(cs * sx, sn * sx, -sn * sy, cs * sy, X[i] * dpr, Y[i] * dpr);
      c.drawImage(sheet, f * C, k * C, C, C, -C / 2, -C / 2, C, C);
    }
    if (live > 0 || arc) raf = requestAnimationFrame(frame);
  }
  window.bfx = { lv, set, hit, death, wind, busy, rest: rest0, vary: (k) => { V = VAR[k] || V; }, live: () => live };
})();
