/* Бібліотека ефектів класів Вирію (13.12.2026): стани над ціллю, натяг і Зосередження Лучника, знак замаху, таймінгові кнопки арени.
   Усе малюється кодом на одному 2D-полотні поверх сцени: без картинок, без кредитів. Час — годинник сторінки (мс), тож відео знімається кадр за кадром.

   VFXST.init(host)                      полотно поверх host (host — position:relative)
   VFXST.unit(id, geo)                   geo() → {x, y, w, h, dir, head:[x,y], chest:[x,y], feet:[x,y]} у px host; dir 1 — дивиться вправо
   VFXST.add(id, k, now, dur, n)         стан k на dur мс (n — стоси); повторний add оновлює час і стоси
   VFXST.del(id, k, now) · clear(id, now) · has(id, k) · list(id) · stacks(id, k)
   VFXST.tint(id, now) → [r, g, b, a]    відтінок фігури від станів (холод, отрута, зурочення) — для ляльки (BRig.tint)
   VFXST.bow(id, now, o) · loose(id, now) → 'ok' | 'early' | 'late' · focus(id, n?)   натяг Лучника, золота зона, Зосередження 0–3
   VFXST.swing(id, now, dur, win) · swingOff(id, now)                                  знак замаху над ворогом; останні win мс — вікно реакції
   VFXST.timer(id, now, dur, col, txt)   кільце-відлік над фігурою (напр., 0,6 с на «Вчасне зілля» після важкого удару)
   VFXST.mirror(id, fromId, now, ok, at)       Маг «Дзеркало чар»: at — мить удару; ok — удар відлітає в нападника
   VFXST.soul(id, fromId, now, ok, cb)         Некромант «Хапай душу»: рука-привид висмикує душу; cb.hit / cb.heal
   VFXST.potion(id, now, ok, ids)              Знахарка «Вчасне зілля»: спалах лікування; ok — знімає половину дотів з ids
   VFXST.parry(id, fromId, now, ok, at)        Лицар «Парирування щитом» (Влад 13.12): як дзеркало — ok відбиває удар у нападника
   VFXST.slam(bossId, ids, now, dur, win)     рейдовий бос «Удар по землі»: червона пляма й кільце під загоном ids, останні win мс золоті; знак замаху над босом
   VFXST.quake(bossId, ids, now, k)           сам удар: тріщини й хвиля від боса до загону, каміння й пил; k — сила (1 повний, .3 крізь оберіг)
   VFXST.ward(id, ids, now, ok, at)           Знахарка «Оберіг загону» (Влад 13.12, лише бос): оберіг-ромб злітає над загін і стає куполом; ok — купол приймає удар у мить at; ні — тьмяний, гасне
   VFXST.summon(id, now, col) · unsummon(id, now, col) · life(id, now, dur, col) · drain(fromId, toId, now, dur, c0, c1)   слуги Некроманта: рунне коло появи, розсипання, відлік життя на землі, потік випитого життя
   VFXST.hit(id, now, col) · heal(id, now, big) · text(id, now, s, col)
   VFXST.icon(ctx, k, x, y, r, now)      значок стану окремо (легенда, підказки)
   VFXST.frame(now)                      намалювати все */
(function (G) {
  'use strict';
  const TAU = Math.PI * 2, U = {}, P = [], FX = [];
  let host = null, cv = null, cx = null, lastNow = null, sd = 4242;
  const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => 1 - (1 - u) * (1 - u), lerp = (a, b, u) => a + (b - a) * u;

  // стани: назва, основний колір, світлий, темний; dot — шкода з часом (знімає «Вчасне зілля»)
  const ST = {
    stun: { n: 'Оглушення', c: '#ffd84a', c2: '#fff6c0', dk: '#4a3800' },
    mark: { n: 'Мітка мисливця', c: '#f0a43a', c2: '#ffe2a0', dk: '#4a2806' },
    burn: { n: 'Горіння', c: '#ff7a24', c2: '#ffd66a', dk: '#561804', dot: 1 },
    poison: { n: 'Отрута', c: '#7fd84a', c2: '#dcff9e', dk: '#173e0c', dot: 1 },
    bleed: { n: 'Кровотеча', c: '#e02a3c', c2: '#ff8f8f', dk: '#460612', dot: 1 },
    rot: { n: 'Гниль', c: '#a69a3a', c2: '#c48ae0', dk: '#29220c', dot: 1 },
    chill: { n: 'Холод', c: '#86d2ff', c2: '#effaff', dk: '#0a2944' },
    light: { n: 'Світло', c: '#ffd25a', c2: '#fff7cc', dk: '#4a3606' },
    jinx: { n: 'Зурочення', c: '#b45cf2', c2: '#f2d6ff', dk: '#2a0a42' },
    vuln: { n: 'Вразливість', c: '#ff57b0', c2: '#ffd2ea', dk: '#46082c' },
    expose: { n: 'Пролом', c: '#d6ccb2', c2: '#ffffff', dk: '#383024' },
    weak: { n: 'Слабкість', c: '#a39bc2', c2: '#e6e2f4', dk: '#211f38' },
    healcut: { n: 'Рани не гояться', c: '#59d088', c2: '#ff3a48', dk: '#0c3a1e' }
  };
  const ORDER = Object.keys(ST);
  const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})` };

  // ---------- значки станів ----------
  const OL = '#0b0608';
  function outlineFill(x, fill, w) { x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = OL; x.lineWidth = w; x.stroke(); x.fillStyle = fill; x.fill() }
  function flamePath(x, s, f, ln) {
    x.beginPath(); x.moveTo(0, s * .86);
    x.bezierCurveTo(-s * .82, s * .8, -s * .78, -s * .02, -s * .2, -s * .5 * f);
    x.bezierCurveTo(-s * .1, -s * .2, s * .06, -s * .26, s * .1 + ln, -s * 1.02 * f);
    x.bezierCurveTo(s * .62, -s * .5, s * .86, s * .08, s * .58, s * .56);
    x.bezierCurveTo(s * .42, s * .82, s * .2, s * .86, 0, s * .86); x.closePath()
  }
  function dropPath(x, s) {
    x.beginPath(); x.moveTo(0, -s);
    x.bezierCurveTo(s * .18, -s * .55, s * .72, -s * .08, s * .72, s * .3);
    x.bezierCurveTo(s * .72, s * .74, s * .38, s * .96, 0, s * .96);
    x.bezierCurveTo(-s * .38, s * .96, -s * .72, s * .74, -s * .72, s * .3);
    x.bezierCurveTo(-s * .72, -s * .08, -s * .18, -s * .55, 0, -s); x.closePath()
  }
  function shieldPath(x, s) {
    x.beginPath(); x.moveTo(-s * .74, -s * .78); x.quadraticCurveTo(0, -s * .98, s * .74, -s * .78); x.lineTo(s * .72, -s * .05);
    x.quadraticCurveTo(s * .66, s * .62, 0, s * .98); x.quadraticCurveTo(-s * .66, s * .62, -s * .72, -s * .05); x.closePath()
  }
  function starPath(x, s, n, k) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? s * k : s; x.lineTo(Math.cos(a) * q, Math.sin(a) * q) } x.closePath() }
  function glyph(x, k, r, t) {
    const S = ST[k], s = r * .74, w = Math.max(1.6, r * .17);
    x.save();
    switch (k) {
      case 'burn': { const f = 1 + .07 * Math.sin(t * .02), l = Math.sin(t * .013) * s * .08; x.translate(0, s * .08);
        flamePath(x, s, f, l); const g = x.createLinearGradient(0, -s, 0, s); g.addColorStop(0, S.c2); g.addColorStop(.55, S.c); g.addColorStop(1, '#c8300c'); outlineFill(x, g, w);
        x.translate(0, s * .3); flamePath(x, s * .5, 1 + .1 * Math.sin(t * .03 + 1), -l); x.fillStyle = '#fff1b0'; x.fill(); break }
      case 'poison': { dropPath(x, s); const g = x.createLinearGradient(0, -s, 0, s); g.addColorStop(0, S.c2); g.addColorStop(.5, S.c); g.addColorStop(1, '#2e7a18'); outlineFill(x, g, w);
        x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(-s * .3, s * .22, s * .12, s * .22, .3, 0, TAU); x.fill();
        for (let i = 0; i < 2; i++) { const u = ((t * .0012 + i * .5) % 1), by = s * .5 - u * s * 1.1, bx = (i ? .2 : -.05) * s + Math.sin(u * 7 + i) * s * .06;
          x.globalAlpha = 1 - u; x.strokeStyle = '#173e0c'; x.lineWidth = w * .55; x.beginPath(); x.arc(bx, by, s * (.1 + .05 * i), 0, TAU); x.stroke(); x.fillStyle = 'rgba(230,255,200,.9)'; x.fill() } break }
      case 'bleed': { x.translate(-s * .12, -s * .06); dropPath(x, s * .9); const g = x.createLinearGradient(0, -s, 0, s); g.addColorStop(0, S.c2); g.addColorStop(.45, S.c); g.addColorStop(1, '#7a0a18'); outlineFill(x, g, w);
        x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(-s * .26, s * .2, s * .1, s * .2, .3, 0, TAU); x.fill();
        const u = (t * .0011) % 1; x.globalAlpha = u < .8 ? 1 : (1 - u) * 5; x.translate(s * .62, s * .1 + u * s * .7); dropPath(x, s * .3); outlineFill(x, S.c, w * .6); break }
      case 'rot': { x.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, q = s * (.78 + .1 * Math.sin(a * 3 + t * .004) + .05 * Math.sin(a * 5)); x.lineTo(Math.cos(a) * q, Math.sin(a) * q) } x.closePath();
        const g = x.createRadialGradient(-s * .2, -s * .25, s * .1, 0, 0, s); g.addColorStop(0, '#d6cc6a'); g.addColorStop(.6, S.c); g.addColorStop(1, '#4e4614'); outlineFill(x, g, w);
        x.fillStyle = S.c2; for (const [a, b, q] of [[-.3, .1, .2], [.28, -.24, .15], [.18, .34, .12]]) { x.beginPath(); x.arc(a * s, b * s, q * s, 0, TAU); x.fill() }
        const a = t * .006; x.fillStyle = OL; x.beginPath(); x.arc(Math.cos(a) * s * 1.05, Math.sin(a) * s * .55 - s * .55, s * .09, 0, TAU); x.fill(); break }
      case 'mark': { x.rotate(t * .0016); x.lineWidth = w * 1.8; x.strokeStyle = OL; x.beginPath(); x.arc(0, 0, s * .62, 0, TAU); x.stroke();
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; x.beginPath(); x.moveTo(Math.cos(a) * s * .3, Math.sin(a) * s * .3); x.lineTo(Math.cos(a) * s * 1.02, Math.sin(a) * s * 1.02); x.stroke() }
        x.lineWidth = w * .8; x.strokeStyle = S.c; x.beginPath(); x.arc(0, 0, s * .62, 0, TAU); x.stroke();
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; x.beginPath(); x.moveTo(Math.cos(a) * s * .3, Math.sin(a) * s * .3); x.lineTo(Math.cos(a) * s * 1.02, Math.sin(a) * s * 1.02); x.stroke() }
        x.fillStyle = '#ff4a2a'; x.beginPath(); x.arc(0, 0, s * .16, 0, TAU); x.lineWidth = w * .6; x.strokeStyle = OL; x.stroke(); x.fill(); break }
      case 'light': { x.rotate(t * .0008); starPath(x, s * 1.02, 8, .55); const g = x.createRadialGradient(0, 0, 0, 0, 0, s); g.addColorStop(0, '#fffbe6'); g.addColorStop(.5, S.c); g.addColorStop(1, '#d08a10'); outlineFill(x, g, w);
        x.beginPath(); x.arc(0, 0, s * .36, 0, TAU); x.fillStyle = '#fffdf0'; x.lineWidth = w * .5; x.strokeStyle = '#c88a10'; x.stroke(); x.fill(); break }
      case 'jinx': { const bl = (t % 2600) < 140 ? .12 : 1; x.scale(1, bl);
        x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, -s * .98, s, 0); x.quadraticCurveTo(0, s * .98, -s, 0); x.closePath(); outlineFill(x, '#efe2ff', w);
        x.save(); x.clip(); const lx = Math.sin(t * .0021) * s * .28; x.fillStyle = S.c; x.beginPath(); x.arc(lx, 0, s * .4, 0, TAU); x.fill();
        x.fillStyle = '#12021e'; x.beginPath(); x.ellipse(lx, 0, s * .1, s * .3, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(lx - s * .14, -s * .14, s * .07, 0, TAU); x.fill(); x.restore();
        x.strokeStyle = OL; x.lineWidth = w * .7; x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, -s * .98, s, 0); x.quadraticCurveTo(0, s * .98, -s, 0); x.stroke(); break }
      case 'chill': { x.rotate(Math.sin(t * .0012) * .15); const arm = (lw, col) => { x.strokeStyle = col; x.lineWidth = lw;
          for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -s);
            x.moveTo(0, -s * .55); x.lineTo(-s * .26, -s * .78); x.moveTo(0, -s * .55); x.lineTo(s * .26, -s * .78); x.moveTo(0, -s * .3); x.lineTo(-s * .17, -s * .43); x.moveTo(0, -s * .3); x.lineTo(s * .17, -s * .43); x.stroke(); x.restore() } };
        x.lineCap = 'round'; arm(w * 1.9, OL); arm(w * .75, S.c2); x.fillStyle = S.c; x.beginPath(); x.arc(0, 0, s * .17, 0, TAU); x.fill(); break }
      case 'weak': { x.rotate(.6); x.lineJoin = 'round';
        x.beginPath(); x.moveTo(-s * .13, -s * .2); x.lineTo(s * .13, -s * .2); x.lineTo(s * .13, s * .18); x.lineTo(s * .02, s * .26); x.lineTo(-s * .1, s * .15); x.closePath(); outlineFill(x, '#cfcbe0', w * .8); // уламок леза
        x.beginPath(); x.moveTo(-s * .12, s * .4); x.lineTo(s * .1, s * .34); x.lineTo(s * .12, s * .72); x.lineTo(0, s * .95); x.lineTo(-s * .12, s * .72); x.closePath(); outlineFill(x, '#b6b0cc', w * .8); // вістря
        x.beginPath(); x.rect(-s * .42, -s * .4, s * .84, s * .16); outlineFill(x, S.c, w * .8); // гарда
        x.beginPath(); x.rect(-s * .09, -s * .9, s * .18, s * .5); outlineFill(x, '#6a5a8a', w * .8); x.beginPath(); x.arc(0, -s * .95, s * .13, 0, TAU); outlineFill(x, S.c, w * .7); break }
      case 'vuln': { shieldPath(x, s); outlineFill(x, '#5a1238', w); x.save(); x.clip(); x.fillStyle = rgba(S.c, .35); x.fillRect(-s, -s, s * 2, s * .9); x.restore();
        x.beginPath(); x.moveTo(-s * .16, -s * .5); x.lineTo(s * .16, -s * .5); x.lineTo(s * .16, s * .02); x.lineTo(s * .38, s * .02); x.lineTo(0, s * .58); x.lineTo(-s * .38, s * .02); x.lineTo(-s * .16, s * .02); x.closePath(); outlineFill(x, S.c, w * .6); break }
      case 'expose': { shieldPath(x, s); const g = x.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#f2ecdc'); g.addColorStop(1, '#8a8070'); outlineFill(x, g, w);
        x.strokeStyle = '#c8202c'; x.lineWidth = w * .75; x.beginPath(); x.moveTo(-s * .1, -s * .88); x.lineTo(s * .12, -s * .4); x.lineTo(-s * .14, -s * .05); x.lineTo(s * .1, s * .35); x.lineTo(-s * .04, s * .86); x.stroke(); break }
      case 'healcut': {
        x.beginPath(); x.moveTo(-s * .25, -s * .8); x.lineTo(s * .25, -s * .8); x.lineTo(s * .25, -s * .25); x.lineTo(s * .8, -s * .25); x.lineTo(s * .8, s * .25); x.lineTo(s * .25, s * .25); x.lineTo(s * .25, s * .8); x.lineTo(-s * .25, s * .8);
        x.lineTo(-s * .25, s * .25); x.lineTo(-s * .8, s * .25); x.lineTo(-s * .8, -s * .25); x.lineTo(-s * .25, -s * .25); x.closePath(); outlineFill(x, S.c, w);
        x.lineCap = 'round'; x.strokeStyle = OL; x.lineWidth = w * 2.1; x.beginPath(); x.moveTo(-s * .82, s * .82); x.lineTo(s * .82, -s * .82); x.stroke(); x.strokeStyle = S.c2; x.lineWidth = w * .95; x.stroke(); break }
      case 'stun': { x.rotate(Math.sin(t * .006) * .25); starPath(x, s * 1.02, 5, .46); const g = x.createRadialGradient(-s * .2, -s * .3, 0, 0, 0, s); g.addColorStop(0, '#fffbe0'); g.addColorStop(.6, S.c); g.addColorStop(1, '#d49a08'); outlineFill(x, g, w);
        x.fillStyle = OL; x.beginPath(); x.arc(-s * .16, -s * .04, s * .07, 0, TAU); x.arc(s * .16, -s * .04, s * .07, 0, TAU); x.fill(); break }
    }
    x.restore()
  }
  // значок у круглій плашці: life — частка часу, що лишилась (кільце), n — стоси
  function badge(x, k, X, Y, r, t, al, life, n) {
    const S = ST[k]; if (!S || al <= 0) return;
    x.save(); x.translate(X, Y); x.globalAlpha = al;
    x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.arc(0, r * .14, r * 1.1, 0, TAU); x.fill();
    const g = x.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, S.dk); g.addColorStop(1, '#0e080b');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill();
    x.lineWidth = Math.max(1.2, r * .13); x.strokeStyle = S.c; x.stroke();
    if (life != null) { x.lineWidth = Math.max(1.4, r * .16); x.strokeStyle = 'rgba(0,0,0,.65)'; x.beginPath(); x.arc(0, 0, r * 1.24, 0, TAU); x.stroke();
      x.strokeStyle = S.c2; x.globalAlpha = al * .95; x.beginPath(); x.arc(0, 0, r * 1.24, -Math.PI / 2, -Math.PI / 2 + TAU * cl(life, 0, 1)); x.stroke(); x.globalAlpha = al }
    glyph(x, k, r, t);
    if (n > 1) { x.font = `800 ${Math.round(r * .95)}px system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = Math.max(2, r * .24); x.strokeStyle = OL;
      x.strokeText(n, r * .82, r * .78); x.fillStyle = '#fff'; x.fillText(n, r * .82, r * .78) }
    x.restore()
  }
  function icon(c, k, X, Y, r, now) { const a = c.globalAlpha; badge(c, k, X, Y, r, now || 0, 1, null, 0); c.globalAlpha = a }

  // ---------- частинки ----------
  // k: flame | dot | bub | drop | splat | puff | flake | chev | spark | leaf | plus | shard | wisp
  function emit(o) { if (P.length < 900) P.push(o) }
  function drawP(x, now) {
    for (let i = 0; i < P.length; i++) {
      const p = P[i], u = (now - p.t0) / p.life; if (u >= 1) { if (p.end) p.end(p, now); P.splice(i--, 1); continue } if (u < 0) continue;
      const s = (now - p.t0) / 1000, X = p.x + p.vx * s + (p.wob ? Math.sin(s * p.wob + p.ph) * p.wa : 0), Y = p.y + p.vy * s + .5 * (p.g || 0) * s * s;
      if (p.floor != null && Y > p.floor) { if (p.end) p.end(Object.assign({}, p, { x: X, y: p.floor }), now); P.splice(i--, 1); continue }
      const al = (p.al || 1) * (p.fin ? Math.min(1, u * 6) : 1) * (1 - Math.pow(u, p.fo || 2));
      x.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; x.globalAlpha = al; x.fillStyle = x.strokeStyle = p.c;
      switch (p.k) {
        case 'flame': { const q = p.r * (1 - u * .7); x.save(); x.translate(X, Y); x.fillStyle = u < .3 ? p.c2 : p.c; x.beginPath(); x.moveTo(0, -q * 2.2); x.quadraticCurveTo(q * 1.1, -q * .2, 0, q); x.quadraticCurveTo(-q * 1.1, -q * .2, 0, -q * 2.2); x.fill(); x.restore(); break }
        case 'bub': { x.lineWidth = 1.2; x.beginPath(); x.arc(X, Y, p.r * (1 + u * .4), 0, TAU); x.stroke(); x.globalAlpha = al * .35; x.fill(); break }
        case 'drop': { x.save(); x.translate(X, Y); x.scale(p.r / 10, p.r / 10 * (1 + Math.min(1, s * 2))); dropPath(x, 10); x.fill(); x.restore(); break }
        case 'splat': { x.beginPath(); x.ellipse(X, Y, p.r * (1 + u * 1.5), p.r * .35 * (1 + u), 0, 0, TAU); x.fill(); break }
        case 'puff': { const g = x.createRadialGradient(X, Y, 0, X, Y, p.r * (1 + u)); g.addColorStop(0, p.c); g.addColorStop(1, rgba(p.c.length === 7 ? p.c : '#000000', 0)); x.fillStyle = g; x.beginPath(); x.arc(X, Y, p.r * (1 + u), 0, TAU); x.fill(); break }
        case 'flake': { x.save(); x.translate(X, Y); x.rotate(s * (p.va || 1)); x.lineWidth = 1.1; x.beginPath(); for (let j = 0; j < 3; j++) { const a = j * Math.PI / 3; x.moveTo(-Math.cos(a) * p.r, -Math.sin(a) * p.r); x.lineTo(Math.cos(a) * p.r, Math.sin(a) * p.r) } x.stroke(); x.restore(); break }
        case 'chev': { x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X - p.r, Y - p.r * .5); x.lineTo(X, Y + p.r * .4); x.lineTo(X + p.r, Y - p.r * .5); x.strokeStyle = OL; x.lineWidth = 5; x.stroke(); x.strokeStyle = p.c; x.lineWidth = 2.4; x.stroke(); break }
        case 'spark': { const vx = p.vx, vy = p.vy + (p.g || 0) * s, l = Math.hypot(vx, vy) || 1; x.lineWidth = p.w || 1.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - vx / l * p.r, Y - vy / l * p.r); x.stroke(); break }
        case 'leaf': { x.save(); x.translate(X, Y); x.rotate((p.a || 0) + s * (p.va || 0)); x.beginPath(); x.moveTo(-p.r, 0); x.quadraticCurveTo(0, -p.r * .7, p.r, 0); x.quadraticCurveTo(0, p.r * .7, -p.r, 0); x.fill(); x.restore(); break }
        case 'plus': { const q = p.r; x.lineWidth = q * .55; x.lineCap = 'round'; x.beginPath(); x.moveTo(X - q, Y); x.lineTo(X + q, Y); x.moveTo(X, Y - q); x.lineTo(X, Y + q); x.stroke(); break }
        case 'shard': { x.save(); x.translate(X, Y); x.rotate((p.a || 0) + s * (p.va || 0)); x.beginPath(); x.moveTo(-p.r, -p.r * .4); x.lineTo(p.r, 0); x.lineTo(-p.r * .3, p.r * .6); x.closePath(); x.fill(); x.restore(); break }
        default: { x.beginPath(); x.arc(X, Y, Math.max(.4, p.r * (1 - u * (p.sh || 0))), 0, TAU); x.fill() }
      }
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'
  }
  const glow = (x, X, Y, r, c0, c1, al) => { if (r <= 0 || al <= 0) return; const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, c0); g.addColorStop(.42, c1); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = Math.min(1, al); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill() };

  // ---------- фігури ----------
  function G0(id) { const u = U[id]; if (!u) return null; let g = null; try { g = u.geo() } catch (e) { } if (!g) return null;
    g.dir = g.dir || 1; g.head = g.head || [g.x + g.w / 2, g.y + g.h * .06]; g.chest = g.chest || [g.x + g.w / 2, g.y + g.h * .36]; g.feet = g.feet || [g.x + g.w / 2, g.y + g.h * .98];
    g.R = cl(g.h * .042, 9, 15); return g }
  function unit(id, geo) { U[id] = U[id] || { st: {}, acc: {}, f: 0 }; U[id].geo = geo; return U[id] }
  function add(id, k, now, dur, n) { const u = U[id]; if (!u || !ST[k]) return; const o = u.st[k];
    if (o && !o.out) { o.end = now + dur; o.dur = dur; o.n = n || o.n; o.bump = now } else u.st[k] = { t0: now, end: now + dur, dur, n: n || 1, bump: now };
    const g = G0(id); if (g) burstOn(g, k, now) }
  function del(id, k, now) { const o = U[id] && U[id].st[k]; if (o && !o.out) o.out = now }
  function clear(id, now) { const u = U[id]; if (u) for (const k in u.st) del(id, k, now) }
  const has = (id, k) => !!(U[id] && U[id].st[k] && !U[id].st[k].out);
  const list = id => U[id] ? ORDER.filter(k => has(id, k)) : [], stacks = (id, k) => has(id, k) ? U[id].st[k].n : 0;

  function burstOn(g, k, now) { const S = ST[k], [X, Y] = g.chest;
    for (let i = 0; i < 10; i++) { const a = rr(0, TAU), v = rr(40, 110); emit({ k: 'dot', x: X + rr(-6, 6), y: Y + rr(-10, 10), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t0: now, life: rr(320, 520), r: rr(1.2, 2.4), c: S.c2, add: 1, sh: .6 }) } }

  // фон станів на тілі: частинки й постійні знаки
  function ambient(x, id, g, now, dt) {
    const u = U[id], A = u.acc, w = g.w, h = g.h, [cx0, cy0] = g.chest, [hx, hy] = g.head, [fx, fy] = g.feet;
    const rate = (k, perSec) => { A[k] = (A[k] || 0) + perSec * dt / 1000; const n = Math.floor(A[k]); A[k] -= n; return n };
    const body = () => [g.x + w * rr(.22, .78), lerp(hy + h * .12, fy - h * .05, rnd())];
    if (has(id, 'burn')) { for (let i = rate('burn', 30); i--;) { const [X, Y] = body(); emit({ k: 'flame', x: X, y: Y, vx: rr(-8, 8), vy: rr(-80, -45), t0: now, life: rr(420, 680), r: rr(5, 9.5), c: '#ff4a12', c2: '#ffd36a', al: .92, fin: 1 }) }
      for (let i = rate('burnC', 22); i--;) { const [X, Y] = body(); emit({ k: 'flame', x: X, y: Y, vx: rr(-6, 6), vy: rr(-70, -40), t0: now, life: rr(300, 460), r: rr(3, 5), c: '#ffb43a', c2: '#fff2b0', add: 1, al: .9, fin: 1 }) }
      for (let i = rate('burnS', 7); i--;) { const [X, Y] = body(); emit({ k: 'dot', x: X, y: Y, vx: rr(-20, 20), vy: rr(-110, -60), t0: now, life: rr(500, 900), r: rr(.8, 1.6), c: '#ffcf6a', add: 1, sh: .5, wob: 9, wa: 4, ph: rr(0, 6) }) }
      x.globalCompositeOperation = 'lighter'; glow(x, cx0, cy0 + h * .12, h * .45, 'rgba(255,120,40,.3)', 'rgba(255,80,20,.12)', 1); x.globalCompositeOperation = 'source-over' }
    if (has(id, 'poison')) for (let i = rate('poison', 13); i--;) { const [X, Y] = body(); emit({ k: 'bub', x: X, y: Y, vx: rr(-6, 6), vy: rr(-44, -24), t0: now, life: rr(700, 1100), r: rr(3, 5.5), c: '#b4ff6a', al: 1, wob: 6, wa: 3, ph: rr(0, 6), fin: 1 }) }
    if (has(id, 'bleed')) for (let i = rate('bleed', 6); i--;) { const X = cx0 + rr(-w * .2, w * .2), Y = cy0 + rr(-h * .08, h * .16);
      emit({ k: 'drop', x: X, y: Y, vx: rr(-6, 6), vy: rr(10, 30), g: 520, t0: now, life: 1400, r: rr(3.4, 5), c: '#d0182e', floor: fy - 2, fo: 6,
        end: (p, t) => emit({ k: 'splat', x: p.x, y: p.y, vx: 0, vy: 0, t0: t, life: 900, r: p.r * 1.3, c: '#8a0a1c', al: .8 }) }) }
    if (has(id, 'rot')) { for (let i = rate('rot', 6); i--;) { const [X, Y] = body(); emit({ k: 'puff', x: X, y: Y, vx: rr(-8, 8), vy: rr(-24, -10), t0: now, life: rr(900, 1400), r: rr(8, 13), c: rnd() < .5 ? '#8a8030' : '#7a3a90', al: .7, fin: 1 }) }
      x.fillStyle = OL; for (let i = 0; i < 4; i++) { const a = now * (.004 + i * .0011) + i * 2.1, X = cx0 + Math.cos(a) * w * (.32 + i * .05), Y = cy0 - h * .08 + Math.sin(a * 1.7) * h * .1;
        x.globalAlpha = 1; x.beginPath(); x.arc(X, Y, 2.3, 0, TAU); x.fill(); x.globalAlpha = .35; x.fillStyle = '#dfe8ff'; x.beginPath(); x.ellipse(X - 1, Y - 2, 1.8, 1, -.6 + Math.sin(now * .09 + i) * .6, 0, TAU); x.ellipse(X + 1.5, Y - 2, 1.8, 1, .6 - Math.sin(now * .09 + i) * .6, 0, TAU); x.fill(); x.fillStyle = OL } }
    if (has(id, 'chill')) { for (let i = rate('chill', 7); i--;) emit({ k: 'flake', x: g.x + w * rr(.1, .9), y: hy + rr(-10, h * .5), vx: rr(-8, 8), vy: rr(14, 30), t0: now, life: rr(1000, 1600), r: rr(1.8, 3.2), c: '#dff5ff', va: rr(-2, 2), fin: 1, al: .9 });
      x.globalAlpha = .45; const g2 = x.createRadialGradient(fx, fy, 0, fx, fy, w * .55); g2.addColorStop(0, 'rgba(200,240,255,.8)'); g2.addColorStop(1, 'rgba(120,200,255,0)'); x.fillStyle = g2; x.beginPath(); x.ellipse(fx, fy, w * .55, w * .14, 0, 0, TAU); x.fill();
      x.globalAlpha = .85; for (let i = 0; i < 6; i++) { const q = (i - 2.5) / 2.5, X = fx + q * w * .42, hh = h * (.06 + .05 * Math.abs(Math.sin(i * 7.3))) * (1 - Math.abs(q) * .4);
        x.beginPath(); x.moveTo(X - 4, fy + 1); x.lineTo(X + q * 3, fy - hh); x.lineTo(X + 4, fy + 1); x.closePath(); x.fillStyle = 'rgba(214,244,255,.85)'; x.fill(); x.strokeStyle = 'rgba(70,150,210,.9)'; x.lineWidth = 1; x.stroke() } }
    if (has(id, 'weak')) for (let i = rate('weak', 4); i--;) emit({ k: 'chev', x: cx0 + rr(-w * .38, w * .38), y: hy + h * rr(.05, .35), vx: 0, vy: rr(26, 40), t0: now, life: 950, r: rr(5, 7.5), c: '#d2ccf0', al: 1, fin: 1 });
    if (has(id, 'expose')) { const q = Math.min(w * .14, h * .07), X0 = cx0 - g.dir * w * .12, cy0 = g.chest[1] - h * .07; x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath(); x.moveTo(X0 - q * .2, cy0 - q * 1.2); x.lineTo(X0 + q * .3, cy0 - q * .4); x.lineTo(X0 - q * .25, cy0 + q * .1); x.lineTo(X0 + q * .2, cy0 + q * .7); x.lineTo(X0 - q * .1, cy0 + q * 1.3);
      x.moveTo(X0 + q * .3, cy0 - q * .4); x.lineTo(X0 + q * .9, cy0 - q * .55); x.moveTo(X0 - q * .25, cy0 + q * .1); x.lineTo(X0 - q * .85, cy0 + q * .25);
      x.globalAlpha = .75; x.strokeStyle = OL; x.lineWidth = 5; x.stroke(); x.globalAlpha = .9 + .1 * Math.sin(now * .01); x.strokeStyle = '#fff4e0'; x.lineWidth = 2; x.stroke(); x.globalAlpha = 1 }
    if (has(id, 'expose') && rnd() < dt / 260) emit({ k: 'shard', x: cx0 + g.dir * w * .2 + rr(-6, 6), y: cy0 + rr(-8, 8), vx: g.dir * rr(10, 40), vy: rr(-30, 0), g: 380, t0: now, life: 700, r: rr(2, 3.5), c: '#d8d0bc', a: rr(0, 6), va: rr(-9, 9) });
    if (has(id, 'jinx')) for (let i = rate('jinx', 5); i--;) { const a = rr(0, TAU); emit({ k: 'puff', x: cx0 + Math.cos(a) * w * .3, y: cy0 + Math.sin(a) * h * .14, vx: -Math.sin(a) * 30, vy: Math.cos(a) * 14 - 10, t0: now, life: 900, r: rr(4, 7), c: '#8a3ad0', al: .45, add: 1, fin: 1 }) }
    if (has(id, 'light')) { x.globalCompositeOperation = 'lighter'; const p = .7 + .3 * Math.sin(now * .004), bw = w * .62;
      const gb = x.createLinearGradient(0, hy - h * .5, 0, fy); gb.addColorStop(0, 'rgba(255,230,140,0)'); gb.addColorStop(.35, `rgba(255,226,130,${.16 * p})`); gb.addColorStop(1, `rgba(255,214,110,${.05 * p})`);
      x.globalAlpha = 1; x.fillStyle = gb; x.beginPath(); x.moveTo(cx0 - bw * .28, hy - h * .5); x.lineTo(cx0 + bw * .28, hy - h * .5); x.lineTo(cx0 + bw * .62, fy); x.lineTo(cx0 - bw * .62, fy); x.closePath(); x.fill();
      x.globalAlpha = .85 * p; x.strokeStyle = '#ffe48a'; x.lineWidth = 2; x.beginPath(); x.ellipse(hx, hy - 3, g.R * 1.7, g.R * .5, 0, 0, TAU); x.stroke();
      x.lineWidth = 1; for (let i = 0; i < 10; i++) { const a = now * .0012 + i * TAU / 10; x.beginPath(); x.moveTo(hx + Math.cos(a) * g.R * 1.7, hy - 3 + Math.sin(a) * g.R * .5); x.lineTo(hx + Math.cos(a) * g.R * 2.1, hy - 3 + Math.sin(a) * g.R * .62); x.stroke() }
      x.globalCompositeOperation = 'source-over' }
    if (has(id, 'vuln')) { const p = .75 + .25 * Math.sin(now * .005), rr0 = Math.min(w * .2, h * .09), cy0 = g.chest[1] + h * .1, cr = (lw, col) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.arc(cx0, cy0, rr0, 0, TAU); x.stroke();
        for (let i = 0; i < 5; i++) { const a = i * 1.31 + .4; x.beginPath(); x.moveTo(cx0 + Math.cos(a) * rr0 * .3, cy0 + Math.sin(a) * rr0 * .3); x.lineTo(cx0 + Math.cos(a + .2) * rr0 * .75, cy0 + Math.sin(a + .2) * rr0 * .75); x.lineTo(cx0 + Math.cos(a) * rr0 * 1.3, cy0 + Math.sin(a) * rr0 * 1.3); x.stroke() } };
      x.globalAlpha = p * .8; x.lineCap = 'round'; cr(5, OL); x.globalAlpha = p; cr(2.2, '#ff6ac0'); x.globalCompositeOperation = 'lighter'; glow(x, cx0, cy0, rr0 * 1.6, 'rgba(255,90,180,.35)', 'rgba(255,60,160,.1)', p); x.globalCompositeOperation = 'source-over' }
    if (has(id, 'healcut')) { const ph = (now % 1600) / 1600, p = ph < .25 ? Math.sin(ph / .25 * Math.PI) : 0; if (p > 0) { const q = Math.min(w * .14, h * .07); x.lineCap = 'round'; x.beginPath(); x.moveTo(cx0 - q, cy0 - q); x.lineTo(cx0 + q, cy0 + q); x.moveTo(cx0 + q, cy0 - q); x.lineTo(cx0 - q, cy0 + q);
      x.globalAlpha = .7 * p; x.strokeStyle = OL; x.lineWidth = 7; x.stroke(); x.globalAlpha = .95 * p; x.strokeStyle = '#ff3a48'; x.lineWidth = 3.6; x.stroke() } }
    if (has(id, 'mark')) { const o = u.st.mark, a0 = cl((now - o.t0) / 320, 0, 1), sc = 1 + (1 - ease(a0)) * 1.4, R = cl(Math.min(w * .22, h * .11), 16, 40) * sc, p = .88 + .12 * Math.sin(now * .006);
      x.save(); x.translate(cx0, cy0); x.globalAlpha = p * a0; x.rotate(now * .0009);
      x.globalCompositeOperation = 'lighter'; glow(x, 0, 0, R * 1.3, 'rgba(255,150,40,.0)', 'rgba(255,140,40,.16)', p * a0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = p * a0;
      x.strokeStyle = OL; x.lineWidth = 5.5; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); x.strokeStyle = '#ffb444'; x.lineWidth = 2.6; x.stroke();
      for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * Math.PI / 2); x.strokeStyle = OL; x.lineWidth = 5.5; x.beginPath(); x.moveTo(0, -R * .55); x.lineTo(0, -R * 1.3); x.stroke(); x.strokeStyle = '#ffe08a'; x.lineWidth = 2.6; x.stroke();
        x.beginPath(); x.moveTo(R * .62, -R * .9); x.lineTo(R * .9, -R * .9); x.lineTo(R * .9, -R * .62); x.strokeStyle = OL; x.lineWidth = 5; x.stroke(); x.strokeStyle = '#ffb444'; x.lineWidth = 2.4; x.stroke(); x.restore() }
      x.fillStyle = '#ff4a2a'; x.beginPath(); x.arc(0, 0, 3.4, 0, TAU); x.strokeStyle = OL; x.lineWidth = 2; x.stroke(); x.fill();
      x.restore() }
    if (has(id, 'stun')) { for (let i = 0; i < 3; i++) { const a = now * .0055 + i * TAU / 3, X = hx + Math.cos(a) * g.R * 2, Y = hy - g.R * .2 + Math.sin(a) * g.R * .55, sc = .75 + .25 * Math.sin(a);
        x.save(); x.translate(X, Y); x.globalAlpha = .55 + .45 * sc; x.scale(sc, sc); x.rotate(a * 1.5); starPath(x, g.R * .62, 5, .45); outlineFill(x, '#ffd84a', 1.8); x.restore() }
      x.globalAlpha = .5; x.strokeStyle = '#fff3a0'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(hx, hy - g.R * .2, g.R * 2, g.R * .55, 0, 0, TAU); x.stroke() }
    x.globalAlpha = 1
  }
  // рядок значків над головою
  function icons(x, id, g, now) {
    const u = U[id], ks = ORDER.filter(k => u.st[k]); if (!ks.length) return 0;
    const R = g.R, gap = R * 2 + 6, per = 7, rows = Math.ceil(ks.length / per), y0 = g.head[1] - R - 12 - (has(id, 'stun') ? R * .6 : 0);
    ks.forEach((k, i) => { const o = u.st[k], row = Math.floor(i / per), inRow = Math.min(per, ks.length - row * per), col = i - row * per;
      const X = g.head[0] + (col - (inRow - 1) / 2) * gap, Y = y0 - row * (R * 2 + 8);
      const ai = cl((now - o.t0) / 220, 0, 1), ao = o.out ? cl(1 - (now - o.out) / 220, 0, 1) : 1, sc = (1 + .7 * Math.pow(1 - ai, 2)) * (o.out ? .6 + .4 * ao : 1);
      const bu = o.bump ? cl((now - o.bump) / 260, 0, 1) : 1, life = o.out ? 0 : cl((o.end - now) / o.dur, 0, 1);
      if (bu < 1) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = (1 - bu) * .8; x.strokeStyle = ST[k].c; x.lineWidth = 2.5; x.beginPath(); x.arc(X, Y, R * (1.2 + bu * 1.4), 0, TAU); x.stroke(); x.globalCompositeOperation = 'source-over' }
      const blink = life < .18 && !o.out ? .55 + .45 * Math.abs(Math.cos(now * .012)) : 1;
      badge(x, k, X, Y, R * sc, now, Math.min(ai * 1.6, 1) * ao * blink, life, o.n) });
    return y0 - (rows - 1) * (R * 2 + 8) - R
  }

  // ---------- Лучник: натяг, золота зона, Зосередження ----------
  function bow(id, now, o) { const u = U[id]; if (!u) return; u.bw = Object.assign({ dur: 1100, g0: .74, g1: .88 }, o || {}, { t0: now, res: null }) }
  function loose(id, now) { const u = U[id]; if (!u || !u.bw || u.bw.res) return null; const b = u.bw, v = (now - b.t0) / b.dur, r = v < b.g0 ? 'early' : v <= b.g1 ? 'ok' : 'late';
    b.res = { r, t: now, v: Math.min(v, 1.12) }; if (r === 'ok') focus(id, Math.min(3, (u.fo || 0) + 1), now); return r }
  function focus(id, n, now) { const u = U[id]; if (!u) return 0; if (n != null) { if (n > (u.fo || 0)) u.foT = now; u.fo = n } return u.fo || 0 }
  function bowDraw(x, id, g, now) {
    const u = U[id], b = u.bw, fo = u.fo || 0; if (!b && !fo) return;
    const W = cl(g.w * .9, 84, 150), H = 9, X = g.feet[0] - W / 2, Y = g.feet[1] + 10;
    if (b) { const age = b.res ? now - b.res.t : 0; if (b.res && age > 900) u.bw = null;
      const fa = b.res ? cl(1 - (age - 500) / 400, 0, 1) : cl((now - b.t0) / 120, 0, 1), v = b.res ? b.res.v : (now - b.t0) / b.dur, vv = cl(v, 0, 1.12);
      x.save(); x.globalAlpha = fa;
      x.fillStyle = 'rgba(0,0,0,.55)'; rnd2(x, X - 3, Y - 3, W + 6, H + 6, 6); x.fill();
      x.fillStyle = '#1a1012'; rnd2(x, X, Y, W, H, 4); x.fill(); x.strokeStyle = '#5a4030'; x.lineWidth = 1; x.stroke();
      const zx = X + W * b.g0, zw = W * (b.g1 - b.g0), zp = .6 + .4 * Math.sin(now * .012);
      x.globalCompositeOperation = 'lighter'; x.globalAlpha = fa * (b.res && b.res.r === 'ok' ? 1 : .55 + .35 * zp); const zg = x.createLinearGradient(0, Y, 0, Y + H); zg.addColorStop(0, '#fff0b0'); zg.addColorStop(1, '#e0a020'); x.fillStyle = zg; x.fillRect(zx, Y + 1, zw, H - 2);
      x.globalAlpha = fa * .35; glow(x, zx + zw / 2, Y + H / 2, zw * .9, 'rgba(255,220,120,.9)', 'rgba(255,190,60,.3)', fa * .35 * zp); x.globalCompositeOperation = 'source-over'; x.globalAlpha = fa;
      const over = vv > b.g1, fw = W * Math.min(1, vv), fg = x.createLinearGradient(X, 0, X + W, 0); fg.addColorStop(0, '#6a3a12'); fg.addColorStop(1, over ? '#c0402a' : '#f2a43a');
      x.save(); rnd2(x, X, Y, W, H, 4); x.clip(); x.globalAlpha = fa * .85; x.fillStyle = fg; x.fillRect(X, Y, fw, H); x.restore();
      const jx = over && !b.res ? rr(-1, 1) : 0, mx = X + W * Math.min(1, vv) + jx; x.globalAlpha = fa; x.fillStyle = '#fff8e0'; x.fillRect(mx - 1, Y - 3, 2, H + 6);
      x.beginPath(); x.moveTo(mx - 4, Y - 6); x.lineTo(mx + 4, Y - 6); x.lineTo(mx, Y - 1); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 1; for (const q of [b.g0, b.g1]) { x.beginPath(); x.moveTo(X + W * q, Y); x.lineTo(X + W * q, Y + H); x.stroke() }
      if (b.res) { const ok = b.res.r === 'ok', a1 = cl(age / 700, 0, 1), t = ok ? 'Влучний!' : b.res.r === 'early' ? 'Рано' : 'Пізно';
        if (ok && age < 260) { x.globalCompositeOperation = 'lighter'; glow(x, zx + zw / 2, Y + H / 2, W * .7 * (1 + age / 260), 'rgba(255,245,200,.95)', 'rgba(255,200,80,.4)', 1 - age / 260); x.globalCompositeOperation = 'source-over' }
        x.globalAlpha = fa * (1 - a1 * a1); x.font = `800 ${ok ? 15 : 13}px system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'bottom'; x.lineWidth = 3.5; x.strokeStyle = OL;
        x.strokeText(t, mx, Y - 8 - a1 * 16); x.fillStyle = ok ? '#ffd86a' : b.res.r === 'early' ? '#cfc6bc' : '#ff8a6a'; x.fillText(t, mx, Y - 8 - a1 * 16) }
      x.restore() }
    // Зосередження: три ромби праворуч від смуги (і без смуги — під ногами)
    const px = X + W + 12, py = Y + H / 2;
    for (let i = 0; i < 3; i++) { const on = i < fo, pop = on && i === fo - 1 && u.foT ? cl((now - u.foT) / 300, 0, 1) : 1, s = 5.2 * (1 + .6 * (1 - pop)), X2 = px + i * 13;
      x.save(); x.translate(X2, py); x.rotate(Math.PI / 4);
      if (on) { x.globalCompositeOperation = 'lighter'; glow(x, 0, 0, s * (fo === 3 ? 3.2 + Math.sin(now * .01) * .6 : 2.4), 'rgba(255,220,120,.9)', 'rgba(255,170,40,.3)', .7); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1 }
      x.fillStyle = on ? '#ffd25a' : '#241818'; x.strokeStyle = on ? '#fff3c0' : '#6a5040'; x.lineWidth = 1.4; x.fillRect(-s, -s, s * 2, s * 2); x.strokeRect(-s, -s, s * 2, s * 2); x.restore() }
    if (fo === 3) { x.globalAlpha = .75 + .25 * Math.sin(now * .008); x.font = '700 11px system-ui,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineWidth = 3; x.strokeStyle = OL;
      x.strokeText('Соколине око', px + 40, py); x.fillStyle = '#ffd86a'; x.fillText('Соколине око', px + 40, py); x.globalAlpha = 1 }
  }
  function rnd2(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath() }

  // ---------- знак замаху й відлік ----------
  function swing(id, now, dur, win) { const u = U[id]; if (u) u.sw = { t0: now, dur, win: win || 0 } }
  function swingOff(id, now) { const u = U[id]; if (u && u.sw && !u.sw.off) u.sw.off = now }
  function timer(id, now, dur, col, txt) { const u = U[id]; if (u) u.tm = { t0: now, dur, col: col || '#7fe08a', txt: txt || '' } }
  function swingDraw(x, id, g, now, top) {
    const u = U[id], s = u.sw; if (!s) return; const e = now - s.t0, off = s.off ? now - s.off : -1;
    if (e > s.dur + 300 || off > 220) { u.sw = null; return }
    const R = g.R * 1.15, X = g.head[0], Y = Math.min(top, g.head[1] - R * 2) - R * 1.9, u1 = cl(e / s.dur, 0, 1), inWin = s.win && e >= s.dur - s.win && e <= s.dur, past = e > s.dur;
    const al = off >= 0 ? 1 - off / 220 : past ? 1 - (e - s.dur) / 300 : cl(e / 120, 0, 1), pul = inWin ? 1 + .12 * Math.sin(now * .05) : 1;
    x.save(); x.translate(X, Y); x.globalAlpha = al;
    if (!past) { x.lineWidth = 3; x.strokeStyle = 'rgba(0,0,0,.6)'; const rr0 = R * (2.6 - 1.25 * u1); x.beginPath(); x.arc(0, 0, rr0, 0, TAU); x.stroke();
      x.lineWidth = inWin ? 3 : 2; x.strokeStyle = inWin ? '#ffd860' : '#ff6a3a'; x.beginPath(); x.arc(0, 0, rr0, 0, TAU); x.stroke();
      if (inWin) { x.globalCompositeOperation = 'lighter'; glow(x, 0, 0, R * 3, 'rgba(255,220,110,.55)', 'rgba(255,170,40,.18)', al); x.globalCompositeOperation = 'source-over'; x.globalAlpha = al } }
    else { x.globalCompositeOperation = 'lighter'; glow(x, 0, 0, R * 3.4, 'rgba(255,120,60,.8)', 'rgba(255,60,20,.25)', al); x.globalCompositeOperation = 'source-over'; x.globalAlpha = al }
    x.scale(pul, pul); x.beginPath(); x.moveTo(0, -R * 1.15); x.lineTo(R * 1.05, R * .72); x.lineTo(-R * 1.05, R * .72); x.closePath();
    const gg = x.createLinearGradient(0, -R, 0, R); gg.addColorStop(0, inWin ? '#ffe680' : '#ff8a3a'); gg.addColorStop(1, inWin ? '#e0a010' : '#c0281a'); outlineFill(x, gg, 3);
    x.fillStyle = OL; x.fillRect(-R * .11, -R * .55, R * .22, R * .7); x.beginPath(); x.arc(0, R * .42, R * .13, 0, TAU); x.fill();
    x.restore()
  }
  function timerDraw(x, id, g, now, top) {
    const u = U[id], t = u.tm; if (!t) return; const e = now - t.t0; if (e > t.dur + 200) { u.tm = null; return }
    const R = g.R * 1.2, X = g.head[0], Y = Math.min(top, g.head[1] - R * 2) - R * 1.9, v = cl(1 - e / t.dur, 0, 1), al = e > t.dur ? 1 - (e - t.dur) / 200 : cl(e / 100, 0, 1);
    x.save(); x.translate(X, Y); x.globalAlpha = al; x.globalCompositeOperation = 'lighter'; glow(x, 0, 0, R * 2.6, rgba(t.col, .5), rgba(t.col, .15), al); x.globalCompositeOperation = 'source-over'; x.globalAlpha = al;
    x.fillStyle = 'rgba(10,6,8,.8)'; x.beginPath(); x.arc(0, 0, R * 1.2, 0, TAU); x.fill();
    x.lineWidth = 4; x.strokeStyle = 'rgba(0,0,0,.6)'; x.stroke(); x.strokeStyle = t.col; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, R * 1.2, -Math.PI / 2, -Math.PI / 2 + TAU * v); x.stroke();
    if (t.txt) { x.font = `800 ${Math.round(R * .9)}px system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 3; x.strokeStyle = OL; x.strokeText(t.txt, 0, 1); x.fillStyle = '#fff'; x.fillText(t.txt, 0, 1) }
    x.restore()
  }

  // ---------- разові ефекти ----------
  const fx = f => FX.push({ f });
  function hit(id, now, col) { const c = col || '#ff4a3a'; fx((x, t) => { const g = G0(id); if (!g) return false; const e = t - now; if (e > 260) return false; const u = 1 - e / 260;
      x.globalCompositeOperation = 'lighter'; glow(x, g.chest[0], g.chest[1], g.h * .45, rgba(c, .55 * u), rgba(c, .2 * u), 1); x.globalCompositeOperation = 'source-over'; return true });
    const g = G0(id); if (g) for (let i = 0; i < 12; i++) { const a = rr(0, TAU), v = rr(60, 160); emit({ k: 'spark', x: g.chest[0], y: g.chest[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 200, t0: now, life: rr(200, 380), r: rr(5, 10), c: '#ffd0a0', add: 1 }) } }
  function heal(id, now, big) { const g = G0(id); if (!g) return; const n = big ? 16 : 6;
    for (let i = 0; i < n; i++) emit({ k: 'plus', x: g.chest[0] + rr(-g.w * .35, g.w * .35), y: g.chest[1] + rr(-g.h * .1, g.h * .3), vx: rr(-6, 6), vy: rr(-60, -30), t0: now + rr(0, 200), life: rr(700, 1000), r: rr(3, big ? 6 : 4.5), c: rnd() < .7 ? '#7fe896' : '#f6e27a', add: 1, fin: 1 });
    fx((x, t) => { const g = G0(id); if (!g) return false; const e = t - now, D = big ? 600 : 400; if (e > D) return false; const u = e / D;
      x.globalCompositeOperation = 'lighter'; glow(x, g.chest[0], g.chest[1] + g.h * .1, g.h * (big ? .75 : .4) * (.6 + .4 * u), `rgba(140,255,170,${.55 * (1 - u)})`, `rgba(255,230,120,${.2 * (1 - u)})`, 1); x.globalCompositeOperation = 'source-over'; return true }) }
  function text(id, now, s, col) { fx((x, t) => { const g = G0(id); if (!g) return false; const e = t - now; if (e > 1000) return false; const u = e / 1000;
      x.globalAlpha = 1 - u * u; x.font = '800 16px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'bottom'; x.lineWidth = 4; x.strokeStyle = OL; const Y = g.chest[1] - g.h * .1 - u * 30;
      x.strokeText(s, g.chest[0], Y); x.fillStyle = col || '#fff'; x.fillText(s, g.chest[0], Y); x.globalAlpha = 1; return true }) }

  // Маг «Дзеркало чар»: щит-дзеркало між магом і ворогом; ok — удар відлітає в нападника; ні — дзеркало запізнилось і тріскає
  function mirror(id, from, now, ok, at) {
    const T = at || now + 120, crack = ok ? null : now + 90;
    fx((x, t) => { const g = G0(id); if (!g) return false; const e = t - now, end = ok ? T + 260 : now + 340; if (t > end) return false;
      const H = g.h * .62, W = H * .3, X = g.chest[0] + g.dir * g.w * .4, Y = g.chest[1] + g.h * .06, a0 = ease(cl(e / 90, 0, 1)), a1 = cl((end - t) / 160, 0, 1), al = a0 * a1;
      x.save(); x.translate(X, Y); x.scale(.65 + .35 * a0, .65 + .35 * a0); x.globalAlpha = al;
      x.globalCompositeOperation = 'lighter'; glow(x, 0, 0, H * .8, 'rgba(170,190,255,.45)', 'rgba(150,110,255,.18)', al); x.globalCompositeOperation = 'source-over'; x.globalAlpha = al;
      x.beginPath(); x.ellipse(0, 0, W, H / 2, 0, 0, TAU); const gg = x.createLinearGradient(-W, -H / 2, W, H / 2); gg.addColorStop(0, 'rgba(210,225,255,.55)'); gg.addColorStop(.5, 'rgba(130,150,255,.28)'); gg.addColorStop(1, 'rgba(190,130,255,.45)'); x.fillStyle = gg; x.fill();
      x.save(); x.clip(); const sw = ((t * .004) % 2) - .5; x.globalCompositeOperation = 'lighter'; x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.moveTo(-W * 2 + sw * W * 3, -H); x.lineTo(-W * 1.4 + sw * W * 3, -H); x.lineTo(W * .2 + sw * W * 3, H); x.lineTo(-W * .4 + sw * W * 3, H); x.closePath(); x.fill(); x.restore();
      x.lineWidth = 4; x.strokeStyle = 'rgba(20,10,40,.7)'; x.beginPath(); x.ellipse(0, 0, W, H / 2, 0, 0, TAU); x.stroke(); x.lineWidth = 2; x.strokeStyle = '#e8eeff'; x.stroke();
      x.strokeStyle = '#c7a6ff'; x.lineWidth = 1.5; for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t * .002; x.beginPath(); x.moveTo(Math.cos(a) * W * 1.1, Math.sin(a) * H * .55); x.lineTo(Math.cos(a) * W * 1.3, Math.sin(a) * H * .62); x.stroke() }
      if (crack && t > crack) { const c = cl((t - crack) / 120, 0, 1); x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.beginPath();
        for (const [a, b, cc, d] of [[0, 0, -W * .8, -H * .3], [0, 0, W * .7, -H * .22], [0, 0, -W * .5, H * .36], [0, 0, W * .6, H * .3], [0, 0, 0, -H * .48]]) { x.moveTo(a, b); x.lineTo(lerp(a, cc, c), lerp(b, d, c)) } x.stroke() }
      if (ok && t >= T && t < T + 160) { const u = (t - T) / 160; x.globalCompositeOperation = 'lighter'; glow(x, 0, 0, H * (.5 + u), 'rgba(255,255,255,.95)', 'rgba(170,140,255,.5)', 1 - u) }
      x.restore(); return true });
    if (!ok) fx((x, t) => { if (t < now + 210) return true; const g = G0(id); if (g) { const X = g.chest[0] + g.dir * g.w * .4, Y = g.chest[1];
        for (let i = 0; i < 16; i++) { const a = rr(0, TAU), v = rr(50, 160); emit({ k: 'shard', x: X + rr(-6, 6), y: Y + rr(-g.h * .25, g.h * .25), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 420, t0: t, life: rr(400, 700), r: rr(2.5, 5), c: rnd() < .5 ? '#dfe6ff' : '#b9a0ff', a: rr(0, 6), va: rr(-12, 12), add: 1 }) } } return false });
    if (ok) fx((x, t) => { if (t < T) return true; const g = G0(id), f = G0(from); if (!g || !f) return false; const e = t - T, D = 300; if (e > D + 260) return false;
      const p0 = [g.chest[0] + g.dir * g.w * .4, g.chest[1]], p1 = f.chest, u = cl(e / D, 0, 1), k = ease(u), X = lerp(p0[0], p1[0], k), Y = lerp(p0[1], p1[1], k) - Math.sin(u * Math.PI) * 26;
      x.globalCompositeOperation = 'lighter';
      if (u < 1) { for (let i = 0; i < 8; i++) { const v = Math.max(0, k - i * .04), X2 = lerp(p0[0], p1[0], v), Y2 = lerp(p0[1], p1[1], v) - Math.sin(Math.min(1, u - i * .04) * Math.PI) * 26; glow(x, X2, Y2, 14 - i, 'rgba(220,200,255,.8)', 'rgba(150,100,255,.3)', .6 - i * .06) }
        glow(x, X, Y, 22, 'rgba(255,255,255,1)', 'rgba(170,140,255,.6)', 1) }
      else { const v = (e - D) / 260; glow(x, p1[0], p1[1], f.h * .4 * (.6 + v), `rgba(255,255,255,${1 - v})`, `rgba(170,120,255,${.5 * (1 - v)})`, 1);}
      x.globalCompositeOperation = 'source-over'; return true });
    if (ok) fx((x, t) => { if (t < T + 300) return true; hit(from, t, '#b48cff'); const f = G0(from); if (f) for (let i = 0; i < 18; i++) { const a = rr(0, TAU), v = rr(60, 200); emit({ k: 'shard', x: f.chest[0], y: f.chest[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, t0: t, life: rr(300, 600), r: rr(2, 4), c: '#d6c4ff', a: rr(0, 6), va: rr(-10, 10), add: 1 }) } return false });
    return ok ? T + 300 : 0
  }
  // Некромант «Хапай душу»: рука-привид тягнеться до ворога; ok — висмикує душу (шкода) і несе до некроманта (лікування)
  function soul(id, from, now, ok, cb) {
    const tR = 230, tB = 760; let fired = 0;
    fx((x, t) => { const g = G0(id), f = G0(from); if (!g || !f) return false; const e = t - now; if (e > (ok ? tB + 120 : 620)) return false;
      const p0 = [g.chest[0] + g.dir * g.w * .22, g.chest[1] - g.h * .08], p1 = [f.chest[0] - f.dir * 4, f.chest[1]];
      const reach = e < tR ? ease(e / tR) : ok ? 1 - ease(cl((e - tR) / (tB - tR), 0, 1)) * 1 : cl(1 - (e - tR - 120) / 260, 0, 1), fade = ok ? 1 : cl(1 - (e - 300) / 320, 0, 1);
      const cxm = lerp(p0[0], p1[0], .5), cym = Math.min(p0[1], p1[1]) - g.h * .32, at = v => { const a = 1 - v; return [a * a * p0[0] + 2 * a * v * cxm + v * v * p1[0], a * a * p0[1] + 2 * a * v * cym + v * v * p1[1]] };
      x.globalCompositeOperation = 'lighter';
      const N = 22; for (let i = 0; i <= N; i++) { const v = reach * i / N, [X, Y] = at(v), wv = 3 + 9 * Math.sin(Math.PI * Math.min(1, i / N * .9 + .1)) * (1 - i / N * .4);
        glow(x, X + Math.sin(t * .02 + i) * 2, Y, wv * 1.8, `rgba(150,255,220,${.42 * fade})`, `rgba(60,200,170,${.16 * fade})`, 1) }
      const [hx, hy] = at(reach), [qx, qy] = at(Math.max(0, reach - .05)), ang = Math.atan2(hy - qy, hx - qx), close = ok ? (e > tR - 40 ? 1 : 0) : (e > tR + 30 ? 1 : 0);
      x.save(); x.translate(hx, hy); x.rotate(ang); x.globalAlpha = fade; x.strokeStyle = '#c8fff0'; x.lineWidth = 2.6; x.lineCap = 'round';
      for (let i = -1; i <= 1; i++) { const sp = (close ? .25 : .7) * i; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(10, sp * 14, close ? 12 : 18, sp * (close ? 8 : 20)); x.stroke() }
      x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(4, close ? 9 : 14, close ? 9 : 6, close ? 7 : 18); x.stroke(); x.restore();
      if (ok && e >= tR) { const v = reach, [sx, sy] = at(Math.max(0, v)), w2 = 1 + .15 * Math.sin(t * .03);
        x.globalAlpha = 1; glow(x, sx, sy, 26 * w2, 'rgba(210,255,240,.95)', 'rgba(90,230,190,.45)', 1);
        x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(230,255,248,.92)'; x.beginPath(); x.moveTo(sx - 9, sy + 6); x.quadraticCurveTo(sx - 10, sy - 12, sx, sy - 13); x.quadraticCurveTo(sx + 10, sy - 12, sx + 9, sy + 6);
        for (let i = 0; i < 4; i++) x.quadraticCurveTo(sx + 9 - i * 4.5 - 2, sy + 12 + (i % 2) * 4, sx + 9 - (i + 1) * 4.5, sy + 6); x.fill();
        x.fillStyle = '#0a3a30'; x.beginPath(); x.ellipse(sx - 3.5, sy - 4, 1.8, 2.6, 0, 0, TAU); x.ellipse(sx + 3.5, sy - 4, 1.8, 2.6, 0, 0, TAU); x.fill(); x.globalCompositeOperation = 'lighter';
        if (rnd() < .6) emit({ k: 'dot', x: sx + rr(-5, 5), y: sy + rr(-5, 8), vx: rr(-20, 20), vy: rr(-10, 20), t0: t, life: 420, r: rr(1.2, 2.4), c: '#b8ffe8', add: 1, sh: .6 }) }
      if (ok && !(fired & 1) && e >= tR) { fired |= 1; hit(from, t, '#5affd0'); if (cb && cb.hit) cb.hit(t) }
      if (ok && !(fired & 2) && e >= tB) { fired |= 2; heal(id, t, true); if (cb && cb.heal) cb.heal(t) }
      if (!ok && !(fired & 4) && e >= tR + 60) { fired |= 4; for (let i = 0; i < 10; i++) emit({ k: 'puff', x: hx + rr(-8, 8), y: hy + rr(-8, 8), vx: rr(-20, 20), vy: rr(-30, -5), t0: t, life: 700, r: rr(5, 9), c: '#5a7a70', al: .55, fin: 1 }) }
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; return true });
    return ok ? now + tB : 0
  }
  // Знахарка «Вчасне зілля»: пляшечка злітає з руки й розбивається спалахом; ok — великий спалах, знімає половину дотів з ids
  function potion(id, now, ok, ids) {
    const tB = 200; let done = 0;
    fx((x, t) => { const g = G0(id); if (!g) return false; const e = t - now; if (e > tB + (ok ? 900 : 520)) return false;
      const X0 = g.chest[0] + g.dir * g.w * .22, Y0 = g.chest[1] - g.h * .02;
      if (e < tB) { const u = e / tB, X = X0, Y = Y0 - ease(u) * g.h * .32; x.save(); x.translate(X, Y); x.rotate(u * 5);
        x.beginPath(); x.moveTo(-3, -11); x.lineTo(3, -11); x.lineTo(3, -5); x.quadraticCurveTo(9, -2, 9, 4); x.quadraticCurveTo(9, 11, 0, 11); x.quadraticCurveTo(-9, 11, -9, 4); x.quadraticCurveTo(-9, -2, -3, -5); x.closePath();
        const gg = x.createLinearGradient(0, -11, 0, 11); gg.addColorStop(0, '#e8fff0'); gg.addColorStop(.35, ok ? '#5ae07a' : '#8ab090'); gg.addColorStop(1, ok ? '#1a8a3a' : '#4a6a50'); outlineFill(x, gg, 2.2);
        x.fillStyle = '#8a5a2a'; x.fillRect(-3.4, -14, 6.8, 4); x.restore(); return true }
      const v = (e - tB) / (ok ? 900 : 520), X = X0, Y = Y0 - g.h * .32;
      if (!(done & 1)) { done |= 1;
        for (let i = 0; i < 10; i++) { const a = rr(0, TAU), s = rr(60, 170); emit({ k: 'shard', x: X, y: Y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, g: 400, t0: t, life: rr(300, 550), r: rr(2, 3.5), c: '#dfffe8', a: rr(0, 6), va: rr(-10, 10), add: 1 }) }
        for (let i = 0; i < (ok ? 28 : 8); i++) { const a = rr(0, TAU), s = rr(30, ok ? 120 : 60), cal = rnd() < .35; emit({ k: 'leaf', x: X + rr(-6, 6), y: Y + rr(-6, 6), vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, g: 40, t0: t, life: rr(700, 1200), r: rr(3, 5.5), c: cal ? '#e0303a' : (rnd() < .5 ? '#7ad86a' : '#b6f07a'), a: rr(0, 6), va: rr(-6, 6), wob: 5, wa: 6, ph: rr(0, 6) }) }
        heal(id, t, ok); if (ok) for (const j of ids || [id]) cleanse(j, .5, t) }
      x.globalCompositeOperation = 'lighter'; const R = (ok ? g.h * .9 : g.h * .35) * (.3 + .7 * ease(cl(v * 2, 0, 1)));
      glow(x, X, Y + g.h * .2, R, `rgba(200,255,200,${(ok ? .75 : .4) * (1 - v)})`, `rgba(255,230,120,${(ok ? .3 : .12) * (1 - v)})`, 1);
      x.lineWidth = ok ? 3 : 1.6; x.strokeStyle = `rgba(190,255,190,${(1 - v) * .8})`; x.beginPath(); x.ellipse(g.feet[0], g.feet[1] - 2, R * .75, R * .2, 0, 0, TAU); x.stroke();
      x.globalCompositeOperation = 'source-over'; return true });
    return now + tB
  }
  // знімає частку дотів (вгору округлено) цілком, з білим пшиком над головою
  function cleanse(id, frac, now) { const ks = list(id).filter(k => ST[k].dot), n = Math.ceil(ks.length * frac), g = G0(id);
    ks.slice(0, n).forEach(k => { del(id, k, now); if (g) for (let i = 0; i < 8; i++) { const a = rr(0, TAU), v = rr(30, 80); emit({ k: 'dot', x: g.head[0] + rr(-20, 20), y: g.head[1] - g.R - 12, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t0: now, life: 420, r: rr(1.5, 3), c: '#ffffff', add: 1, sh: .5 }) } }); return n }
  // Лицар «Парирування щитом» (Влад 13.12, як «Дзеркало чар»): щит сяє з миті натискання; at — мить удару.
  // ok — у мить удару спалах і іскри на щиті, золота хвиля летить у нападника й б'є його; ні — глухі іскри, удар пройшов
  function parry(id, from, now, ok, at) {
    const T = ok ? (at || now) : now, P0 = g => [g.chest[0] + g.dir * g.w * .38, g.chest[1] - g.h * .02];
    fx((x, t) => { const g = G0(id); if (!g) return false; const e = t - now, end = ok ? T + 380 : now + 220; if (t > end) return false; const [X, Y] = P0(g);
      x.globalCompositeOperation = 'lighter';
      if (ok && t < T) { const a = cl(e / 80, 0, 1), pul = .6 + .4 * Math.sin(t * .03); glow(x, X, Y, g.h * .22, `rgba(255,236,170,${.55 * a * pul})`, `rgba(255,190,70,${.2 * a})`, 1);
        x.globalAlpha = .8 * a; x.strokeStyle = '#ffe9a6'; x.lineWidth = 2; x.beginPath(); x.ellipse(X, Y, g.w * .2, g.h * .2, 0, 0, TAU); x.stroke() }
      else if (ok) { const u = cl((t - T) / 380, 0, 1); glow(x, X, Y, g.h * .35 * (.4 + u), `rgba(255,250,220,${1 - u})`, `rgba(255,200,80,${.5 * (1 - u)})`, 1);
        x.globalAlpha = 1 - u; x.strokeStyle = '#fff3c0'; x.lineWidth = 3 * (1 - u) + .5; x.beginPath(); x.arc(X, Y, g.h * .12 + u * g.h * .35, 0, TAU); x.stroke();
        x.fillStyle = '#ffffff'; x.save(); x.translate(X, Y); x.rotate(.3); const L = g.h * .28 * (1 - u * .6); for (const a of [0, Math.PI / 2]) { x.save(); x.rotate(a); x.beginPath(); x.moveTo(-L, 0); x.lineTo(0, -2.5); x.lineTo(L, 0); x.lineTo(0, 2.5); x.closePath(); x.fill(); x.restore() } x.restore() }
      else { const u = e / 220; glow(x, X, Y, g.h * .14, `rgba(220,210,190,${.6 * (1 - u)})`, 'rgba(120,110,100,.1)', 1) }
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; return true });
    const sparks = (t, good) => { const g = G0(id); if (!g) return; const [X, Y] = P0(g); for (let i = 0; i < (good ? 30 : 7); i++) { const a = (g.dir > 0 ? 0 : Math.PI) + rr(-1.1, 1.1), v = rr(120, good ? 340 : 160);
      emit({ k: 'spark', x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 500, t0: t, life: rr(250, 520), r: rr(6, 14), w: 1.6, c: good ? (rnd() < .5 ? '#ffe08a' : '#fff6d8') : '#a8a090', add: good ? 1 : 0 }) } };
    if (!ok) { sparks(now, false); return 0 }
    let s0 = 0; fx((x, t) => { if (t < T) return true; if (!s0) { s0 = 1; sparks(t, true) } const g = G0(id), f = G0(from); if (!g || !f) return false; const e = t - T, D = 280; if (e > D + 240) return false;
      const p0 = P0(g), p1 = f.chest, u = cl(e / D, 0, 1), k = ease(u), X = lerp(p0[0], p1[0], k), Y = lerp(p0[1], p1[1], k) - Math.sin(u * Math.PI) * 18, ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      x.globalCompositeOperation = 'lighter';
      if (u < 1) { for (let i = 0; i < 6; i++) { const v = Math.max(0, k - i * .05); glow(x, lerp(p0[0], p1[0], v), lerp(p0[1], p1[1], v) - Math.sin(Math.max(0, u - i * .05) * Math.PI) * 18, 12 - i, 'rgba(255,236,170,.8)', 'rgba(255,180,60,.25)', .55 - i * .07) }
        x.save(); x.translate(X, Y); x.rotate(ang); x.globalAlpha = 1; x.strokeStyle = '#fff2c0'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.arc(-8, 0, 16, -1.1, 1.1); x.stroke();
        x.strokeStyle = '#ffc850'; x.lineWidth = 2; x.beginPath(); x.arc(-14, 0, 14, -1, 1); x.stroke(); x.restore() }
      else { const v = (e - D) / 240; glow(x, p1[0], p1[1], f.h * .35 * (.6 + v), `rgba(255,250,220,${1 - v})`, `rgba(255,190,70,${.5 * (1 - v)})`, 1) }
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; return true });
    fx((x, t) => { if (t < T + 280) return true; hit(from, t, '#ffd860'); return false });
    return T + 280
  }

  // ---------- слуги Некроманта (13.12) ----------
  // поява: рунне коло на землі під ногами, бірюзові пасма й кістяний пил угору
  function summon(id, now, col) { const c = col || '#35d0a8'; let em = 0;
    fx((x, t) => { const g = G0(id); if (!g) return false; const e = t - now; if (e > 1300) return false;
      const rx = Math.max(38, g.w * 1.05), ry = rx * .27, [X, Y] = g.feet, a0 = ease(cl(e / 260, 0, 1)), al = cl((1300 - e) / 400, 0, 1);
      x.save(); x.translate(X, Y); x.scale(a0, a0);
      x.globalCompositeOperation = 'lighter'; x.globalAlpha = al; const gr = x.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, rgba(c, .5)); gr.addColorStop(.7, rgba(c, .18)); gr.addColorStop(1, rgba(c, 0));
      x.save(); x.scale(1, ry / rx); x.fillStyle = gr; x.beginPath(); x.arc(0, 0, rx, 0, TAU); x.fill(); x.restore();
      x.strokeStyle = rgba(c, .95); x.lineWidth = 2.4; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, TAU); x.stroke(); x.lineWidth = 1.4; x.beginPath(); x.ellipse(0, 0, rx * .74, ry * .74, 0, 0, TAU); x.stroke();
      const rot = e * .0016; x.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = rot + i * TAU / 12, c1 = Math.cos(a), s1 = Math.sin(a); x.beginPath(); x.moveTo(c1 * rx * .78, s1 * ry * .78); x.lineTo(c1 * rx * .95, s1 * ry * .95); x.stroke() }
      x.strokeStyle = '#d8fff2'; x.lineWidth = 1.6; for (let i = 0; i < 5; i++) { const a = -rot * 1.3 + i * TAU / 5, a2 = a + TAU * 2 / 5; x.beginPath(); x.moveTo(Math.cos(a) * rx * .7, Math.sin(a) * ry * .7); x.lineTo(Math.cos(a2) * rx * .7, Math.sin(a2) * ry * .7); x.stroke() }
      x.restore();
      if (e < 750 && e - em > 30) { em = e; for (let i = 0; i < 3; i++) { const q = rr(-1, 1); emit({ k: rnd() < .55 ? 'puff' : 'dot', x: X + q * rx * .8, y: Y + rr(-ry, ry) * .6, vx: rr(-10, 10), vy: rr(-90, -40), t0: t, life: rr(600, 1000), r: rr(2, 7), c: rnd() < .7 ? c : '#e8dcc0', add: 1, al: .7, fin: 1, sh: .5 }) } }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return true }) }
  // зникнення: фігура розсипається кістяним пилом, бірюзові пасма вгору
  function unsummon(id, now, col) { const c = col || '#35d0a8', g = G0(id); if (!g) return;
    const x0 = g.feet[0] - g.w * .6, x1 = g.feet[0] + g.w * .6, y0 = g.head[1], y1 = g.feet[1];
    for (let i = 0; i < 34; i++) { const X = rr(x0, x1), Y = rr(y0, y1); emit({ k: rnd() < .5 ? 'dot' : 'shard', x: X, y: Y, vx: rr(-30, 30), vy: rr(-40, 10), g: 260, floor: y1 + rr(-3, 4), t0: now + rr(0, 300), life: rr(600, 1000), r: rr(1.5, 4), a: rr(0, TAU), va: rr(-6, 6), c: rnd() < .7 ? '#d9cca8' : '#8a7f68', fin: 1 }) }
    for (let i = 0; i < 16; i++) emit({ k: 'puff', x: rr(x0, x1), y: rr((y0 + y1) / 2, y1), vx: rr(-8, 8), vy: rr(-70, -30), t0: now + rr(0, 400), life: rr(700, 1100), r: rr(5, 11), c, add: 1, al: .5, fin: 1 }) }
  // відлік життя слуги: дуга на землі під ногами, що згоряє; останні 1,5 с — блимає
  function life(id, now, dur, col) { const u = U[id]; if (u) u.lf = { t0: now, dur, col: col || '#35d0a8' } }
  function lifeDraw(x, id, g, now) { const u = U[id], L = u && u.lf; if (!L) return; const e = now - L.t0, left = L.dur - e; if (left <= 0) { u.lf = null; return }
    const rx = Math.max(30, g.w * .85), ry = rx * .22, [X, Y] = g.feet, f = left / L.dur, bl = left < 1500 ? .55 + .45 * Math.sin(now * .025) : 1, a0 = ease(cl(e / 300, 0, 1));
    x.save(); x.translate(X, Y + 2); x.globalAlpha = .5 * a0; x.strokeStyle = '#0b0608'; x.lineWidth = 5; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, TAU); x.stroke();
    x.globalAlpha = a0 * bl; x.strokeStyle = L.col; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, Math.PI / 2, Math.PI / 2 + TAU * f); x.stroke();
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = .35 * a0 * bl; x.lineWidth = 7; x.stroke(); x.restore(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1 }
  // випивання життя: потік крапель із грудей from у груди to (дуга вгору); c0 → c1 уздовж шляху
  function drain(from, to, now, dur, c0, c1) { c0 = c0 || '#e0304a'; c1 = c1 || '#5affd0'; const A = parseInt(c0.slice(1), 16), B = parseInt(c1.slice(1), 16), mix = v => { const m = (sh) => Math.round(lerp(A >> sh & 255, B >> sh & 255, v)); return `rgb(${m(16)},${m(8)},${m(0)})` };
    fx((x, t) => { const f = G0(from), g = G0(to); if (!f || !g) return false; const e = t - now; if (e > dur) return false;
      const al = Math.min(cl(e / 200, 0, 1), cl((dur - e) / 250, 0, 1)), p0 = f.chest, p1 = g.head ? [lerp(g.chest[0], g.head[0], .5), lerp(g.chest[1], g.head[1], .5)] : g.chest;
      const cxm = lerp(p0[0], p1[0], .5), cym = Math.min(p0[1], p1[1]) - Math.abs(p1[0] - p0[0]) * .22 - 10, at = v => { const a = 1 - v; return [a * a * p0[0] + 2 * a * v * cxm + v * v * p1[0], a * a * p0[1] + 2 * a * v * cym + v * v * p1[1]] };
      x.globalCompositeOperation = 'lighter'; x.globalAlpha = al * .35; x.strokeStyle = mix(.5); x.lineWidth = 5; x.lineCap = 'round'; x.beginPath();
      for (let i = 0; i <= 24; i++) { const [X, Y] = at(i / 24); i ? x.lineTo(X, Y + Math.sin(t * .012 + i * .8) * 3) : x.moveTo(X, Y) } x.stroke();
      const N = 14; for (let i = 0; i < N; i++) { const v = ((i / N) + e * .0011) % 1, [X, Y] = at(v), w = Math.sin(t * .02 + i * 1.7) * 4, r = 3 + 3 * Math.sin(Math.PI * v);
        glow(x, X, Y + w, r * 3, mix(v).replace('rgb', 'rgba').replace(')', `,${.9 * al})`), mix(v).replace('rgb', 'rgba').replace(')', `,${.3 * al})`), 1) }
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; return true }) }

  // ---------- рейдовий бос: Удар по землі й «Оберіг загону» Знахарки (Влад 13.12) ----------
  // загін: спільна точка на землі, напівширина й найвищий зріст
  function squad(ids) { const gs = ids.map(G0).filter(Boolean); if (!gs.length) return null; let x0 = 1e9, x1 = -1e9, y = 0, h = 0;
    for (const g of gs) { x0 = Math.min(x0, g.feet[0] - g.w * .5); x1 = Math.max(x1, g.feet[0] + g.w * .5); y = Math.max(y, g.feet[1]); h = Math.max(h, g.h) }
    return { X: (x0 + x1) / 2, Y: y, rx: (x1 - x0) / 2, h, gs } }
  // знак Удару по землі: під загоном червона пляма й кільце, що стискається до її краю; останні win мс усе золоте (вікно оберегу); над босом — знак замаху
  function slam(boss, ids, now, dur, win) { swing(boss, now, dur, win);
    fx((x, t) => { const s = squad(ids); if (!s) return false; const e = t - now; if (e > dur + 140) return false;
      const u = cl(e / dur, 0, 1), inWin = win && e >= dur - win && e <= dur, a0 = cl(e / 150, 0, 1) * (e > dur ? 1 - (e - dur) / 140 : 1), rx = s.rx * 1.08, ry = Math.max(12, rx * .2), col = inWin ? '255,205,80' : '255,64,36';
      x.save(); x.translate(s.X, s.Y + 2); x.globalAlpha = a0;
      x.save(); x.scale(1, ry / rx); const gr = x.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${col},${.08 + .14 * u})`); gr.addColorStop(.8, `rgba(${col},${.2 + .18 * u})`); gr.addColorStop(1, `rgba(${col},0)`);
      x.fillStyle = gr; x.beginPath(); x.arc(0, 0, rx, 0, TAU); x.fill(); x.restore();
      x.lineWidth = 2.4; x.strokeStyle = `rgba(${col},.95)`; x.setLineDash([10, 7]); x.lineDashOffset = -t * .03; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, TAU); x.stroke(); x.setLineDash([]);
      if (e <= dur) { const k = 1.9 - .9 * u; x.lineWidth = 4; x.strokeStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.ellipse(0, 0, rx * k, ry * k, 0, 0, TAU); x.stroke(); x.lineWidth = inWin ? 2.8 : 1.8; x.strokeStyle = inWin ? '#ffd860' : '#ff6a3a'; x.stroke() }
      if (inWin) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = a0 * (.55 + .45 * Math.sin(t * .05)); x.lineWidth = 9; x.strokeStyle = 'rgba(255,205,80,.35)'; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, TAU); x.stroke() }
      x.restore(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; return true });
    return now + dur }
  // Удар по землі: хвиля й тріщини від ніг боса до загону, каміння й пил під кожним; k — сила (1 — повний удар, .3 — крізь оберіг)
  function quake(boss, ids, now, k) { k = k == null ? 1 : k; const b = G0(boss), s = squad(ids); if (!b || !s) return; const D = 230;
    const cr = []; for (let j = 0; j < 3; j++) { const pts = [], n = 9, oy = rr(-.6, .6); for (let i = 0; i <= n; i++) pts.push([i / n, (i && i < n ? rr(-1, 1) : 0) * 7 + oy * 10 * Math.sin(Math.PI * i / n)]); cr.push(pts) }
    fx((x, t) => { const e = t - now; if (e > D + 600) return false; const b2 = G0(boss) || b, s2 = squad(ids) || s, X0 = b2.feet[0], Y0 = b2.feet[1], X1 = s2.X, Y1 = s2.Y, u = cl(e / D, 0, 1), al = e < D ? 1 : 1 - (e - D) / 600;
      x.save(); x.globalAlpha = al; x.strokeStyle = 'rgba(16,8,6,.9)'; x.lineCap = 'round';
      for (const pts of cr) { x.lineWidth = 2 + 2.6 * k; x.beginPath(); pts.forEach(([v, dy], i) => { if (v > ease(u) + .001) return; const X = lerp(X0, X1, v), Y = lerp(Y0, Y1, v) + dy * (.4 + .6 * k); i ? x.lineTo(X, Y) : x.moveTo(X, Y) }); x.stroke() }
      x.globalCompositeOperation = 'lighter'; for (const pts of cr) { x.lineWidth = 1.2 + 2 * k; x.strokeStyle = `rgba(255,${130 + 60 * (1 - k)},60,${.75 * al})`; x.beginPath(); pts.forEach(([v, dy], i) => { if (v > ease(u) + .001) return; const X = lerp(X0, X1, v), Y = lerp(Y0, Y1, v) + dy * (.4 + .6 * k) - 1; i ? x.lineTo(X, Y) : x.moveTo(X, Y) }); x.stroke() }
      const R = Math.abs(X1 - X0) * ease(u) + 10; x.lineWidth = 2 + 4 * k; x.strokeStyle = `rgba(255,150,70,${(.2 + .45 * k) * (1 - u * .5) * al})`; x.beginPath(); x.ellipse(X0, Y0, R, R * .16, 0, Math.PI * .55, Math.PI * 1.45); x.stroke();
      x.restore(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; return true });
    let hitDone = 0; fx((x, t) => { if (t < now + D) return true; if (hitDone) return false; hitDone = 1; const s2 = squad(ids) || s;
      for (const g of s2.gs) { for (let i = 0; i < Math.round(4 + 10 * k); i++) emit({ k: 'shard', x: g.feet[0] + rr(-g.w * .4, g.w * .4), y: g.feet[1] - 2, vx: rr(-70, 70), vy: rr(-260, -120) * (.5 + .5 * k), g: 700, floor: g.feet[1] + rr(-2, 4), t0: t, life: rr(500, 800), r: rr(2.5, 5), c: rnd() < .5 ? '#6a5a48' : '#9a8668', a: rr(0, 6), va: rr(-10, 10), fin: 1 });
        for (let i = 0; i < Math.round(3 + 6 * k); i++) emit({ k: 'puff', x: g.feet[0] + rr(-g.w * .5, g.w * .5), y: g.feet[1] - rr(0, 8), vx: rr(-40, 40), vy: rr(-40, -10), t0: t, life: rr(600, 1000), r: rr(6, 13), c: '#7a6a5a', al: .5, fin: 1 }) }
      for (const id of ids) hit(id, t, k < .6 ? '#ffe0a0' : '#ff4a3a'); return false });
    return now + D }
  // оберіг: ромб у ромбі (як на вишивці) — червоний, золотий обідок, чотири зерна; al — яскравість
  function amulet(x, X, Y, r, t, al) { if (al <= 0) return; x.save(); x.translate(X, Y); x.rotate(Math.sin(t * .004) * .12); x.globalAlpha = al;
    x.globalCompositeOperation = 'lighter'; glow(x, 0, 0, r * 2.6, 'rgba(170,255,180,.6)', 'rgba(255,220,120,.22)', al); x.globalCompositeOperation = 'source-over'; x.globalAlpha = al;
    const D = (s) => { x.beginPath(); x.moveTo(0, -s); x.lineTo(s * .8, 0); x.lineTo(0, s); x.lineTo(-s * .8, 0); x.closePath() };
    D(r); outlineFill(x, '#f0c24a', 2.4); D(r * .72); x.fillStyle = '#c8202e'; x.fill(); D(r * .36); x.fillStyle = '#f6e6b0'; x.fill();
    x.fillStyle = '#1a0a08'; for (const [a, b] of [[0, -.52], [.42, 0], [0, .52], [-.42, 0]]) { x.beginPath(); x.arc(a * r, b * r, Math.max(1, r * .08), 0, TAU); x.fill() }
    x.restore(); x.globalAlpha = 1 }
  // купол над загоном: прозорий зелено-золотий, по краю смуга ромбів; hitT — мить удару (хвилі по куполу)
  function dome(x, X, Y, rx, H, t, al, ok, hitT) { if (al <= 0) return; const ry = Math.max(10, rx * .2);
    x.save(); x.translate(X, Y); x.globalAlpha = al;
    const path = () => { x.beginPath(); x.moveTo(-rx, 0); x.bezierCurveTo(-rx, -H * 1.33, rx, -H * 1.33, rx, 0); x.ellipse(0, 0, rx, ry, 0, 0, Math.PI, false); x.closePath() };
    path(); const gg = x.createLinearGradient(0, -H, 0, 0); gg.addColorStop(0, ok ? 'rgba(210,255,200,.34)' : 'rgba(170,190,170,.18)'); gg.addColorStop(.7, ok ? 'rgba(120,230,140,.16)' : 'rgba(120,140,120,.1)'); gg.addColorStop(1, ok ? 'rgba(255,220,120,.3)' : 'rgba(150,150,130,.14)'); x.fillStyle = gg; x.fill();
    x.save(); path(); x.clip(); x.globalCompositeOperation = 'lighter'; const sw = ((t * .0016) % 2) - .5; x.fillStyle = `rgba(255,255,230,${ok ? .22 : .08})`; x.beginPath(); x.moveTo(-rx * 1.6 + sw * rx * 2.4, -H * 1.1); x.lineTo(-rx * 1.2 + sw * rx * 2.4, -H * 1.1); x.lineTo(-rx * .2 + sw * rx * 2.4, ry); x.lineTo(-rx * .6 + sw * rx * 2.4, ry); x.closePath(); x.fill();
    if (hitT != null && t >= hitT) { const w = (t - hitT) / 420; if (w < 1) for (let i = 0; i < 3; i++) { const v = w - i * .12; if (v <= 0) continue; x.strokeStyle = `rgba(255,255,220,${.8 * (1 - v)})`; x.lineWidth = 3 * (1 - v) + .5; x.beginPath(); x.ellipse(0, -H * .98, rx * 1.1 * v, H * .8 * v, 0, 0, TAU); x.stroke() } }
    x.restore();
    x.lineWidth = 4; x.strokeStyle = 'rgba(10,20,10,.55)'; x.beginPath(); x.moveTo(-rx, 0); x.bezierCurveTo(-rx, -H * 1.33, rx, -H * 1.33, rx, 0); x.stroke();
    x.lineWidth = 2; x.strokeStyle = ok ? '#e6ffd8' : '#b0bca8'; x.stroke();
    // смуга ромбів по дузі купола
    const N = 11; for (let i = 1; i < N; i++) { const v = i / N, a = 1 - v, bx = a * a * a * -rx + 3 * a * a * v * -rx + 3 * a * v * v * rx + v * v * v * rx, by = 3 * a * a * v * -H * 1.33 + 3 * a * v * v * -H * 1.33, s = 4.2 + 1.2 * Math.sin(Math.PI * v);
      x.save(); x.translate(bx, by + 7); x.beginPath(); x.moveTo(0, -s); x.lineTo(s * .75, 0); x.lineTo(0, s); x.lineTo(-s * .75, 0); x.closePath(); x.fillStyle = ok ? (i % 2 ? '#d8263a' : '#f0c24a') : '#8a7a70'; x.fill(); x.restore() }
    x.lineWidth = 2; x.strokeStyle = ok ? 'rgba(240,200,90,.9)' : 'rgba(150,150,130,.6)'; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, TAU); x.stroke();
    x.restore(); x.globalAlpha = 1 }
  // Знахарка «Оберіг загону» (Влад 13.12; кнопка лише на рейдовому босі): оберіг злітає з руки над загін і розгортається в купол.
  // ok — купол яскравий до удару at, удар б'ється об купол (спалах, хвилі), потім купол розсипається пелюстками й калиною; ні — запізно: тьмяний купол блимає й гасне
  function ward(id, ids, now, ok, at) {
    const tUp = 240, T = ok ? Math.max(at || now + 350, now + tUp + 40) : now, end = ok ? T + 720 : now + tUp + 560; let done = 0;
    fx((x, t) => { const g = G0(id), s = squad(ids); if (!g || !s) return false; const e = t - now; if (t > end) return false;
      const H = s.h * 1.02, rx = s.rx * 1.12, P0 = [g.chest[0] + g.dir * g.w * .2, g.chest[1] - g.h * .1], P1 = [s.X, s.Y - H - 10];
      if (e < tUp) { const u = ease(e / tUp); amulet(x, lerp(P0[0], P1[0], u), lerp(P0[1], P1[1], u) - Math.sin(u * Math.PI) * 34, 8 + 6 * u, t, ok ? 1 : .6); return true }
      const v = ease(cl((e - tUp) / 200, 0, 1)), fade = ok ? (t > T + 300 ? cl(1 - (t - T - 300) / 420, 0, 1) : 1) : cl(1 - (e - tUp - 140) / 420, 0, 1), flick = ok ? 1 : .6 + .4 * Math.abs(Math.sin(t * .06)), A = fade * flick * (ok ? 1 : .8);
      x.globalCompositeOperation = 'lighter'; glow(x, s.X, s.Y - H * .4, rx * 1.3 * v, `rgba(140,255,160,${(ok ? .22 : .08) * A})`, `rgba(255,220,120,${(ok ? .08 : .03) * A})`, 1); x.globalCompositeOperation = 'source-over';
      dome(x, s.X, s.Y, rx * (.35 + .65 * v), H * (.35 + .65 * v), t, A * v, ok, ok ? T : null);
      amulet(x, P1[0], P1[1] + (ok ? Math.sin(t * .006) * 2 : 4 + (e - tUp) * .01), 14, t, A);
      if (ok && t >= T && t < T + 260) { const w = (t - T) / 260; x.globalCompositeOperation = 'lighter'; glow(x, s.X, P1[1] + 10, H * (.5 + .9 * w), `rgba(255,255,235,${.95 * (1 - w)})`, `rgba(150,255,170,${.45 * (1 - w)})`, 1); x.globalCompositeOperation = 'source-over' }
      if (ok && !(done & 1) && t >= T) { done |= 1; for (let i = 0; i < 26; i++) { const q = rr(-1, 1), bx = s.X + q * rx, by = s.Y - H * 1.0 * (1 - q * q) - 4; emit({ k: 'spark', x: bx, y: by, vx: q * rr(60, 160), vy: rr(-120, -30), g: 300, t0: t, life: rr(250, 480), r: rr(5, 11), w: 1.4, c: rnd() < .5 ? '#fff3c0' : '#bfffc8', add: 1 }) } }
      if (ok && !(done & 2) && t >= T + 300) { done |= 2; for (let i = 0; i < 30; i++) { const q = rr(-1, 1), cal = rnd() < .3; emit({ k: 'leaf', x: s.X + q * rx, y: s.Y - H * (1 - q * q) * rr(.6, 1), vx: rr(-30, 30), vy: rr(-40, 10), g: 60, t0: t, life: rr(800, 1300), r: rr(3, 5.5), c: cal ? '#e0303a' : (rnd() < .5 ? '#7ad86a' : '#f0d070'), a: rr(0, 6), va: rr(-6, 6), wob: 5, wa: 6, ph: rr(0, 6) }) } }
      if (!ok && !(done & 4) && e > tUp + 360) { done |= 4; for (let i = 0; i < 14; i++) { const q = rr(-1, 1); emit({ k: 'puff', x: s.X + q * rx, y: s.Y - H * (1 - q * q) * rr(.5, 1), vx: rr(-15, 15), vy: rr(-30, -8), t0: t, life: rr(600, 900), r: rr(5, 10), c: '#8a9a88', al: .45, fin: 1 }) } }
      return true });
    return ok ? T : 0 }

  // ---------- кадр ----------
  function init(h) { host = h; if (cv) cv.remove(); cv = document.createElement('canvas'); cv.className = 'vfxst'; cv.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:80'; host.appendChild(cv); cx = cv.getContext('2d') }
  function frame(now) {
    if (!cv) return; const d = Math.min(2, G.devicePixelRatio || 1), W = Math.round(host.clientWidth * d), H = Math.round(host.clientHeight * d);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; cv.style.width = host.clientWidth + 'px'; cv.style.height = host.clientHeight + 'px' }
    const x = cx, dt = lastNow == null ? 16 : cl(now - lastNow, 0, 60); lastNow = now;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(d, 0, 0, d, 0, 0);
    for (const id in U) { const u = U[id]; for (const k in u.st) { const o = u.st[k]; if (!o.out && now >= o.end) o.out = now; if (o.out && now - o.out > 230) delete u.st[k] } }
    for (const id in U) { const g = G0(id); if (!g) continue; try { ambient(x, id, g, now, dt) } catch (e) { G.__vfxErr = e.stack } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over' }
    drawP(x, now);
    for (let i = 0; i < FX.length; i++) { let ok = false; try { ok = FX[i].f(x, now) } catch (e) { } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (!ok) FX.splice(i--, 1) }
    for (const id in U) { const g = G0(id); if (!g) continue; const top = Math.min(icons(x, id, g, now) || g.head[1] - g.R - 12, g.head[1] - g.R - 12); bowDraw(x, id, g, now); swingDraw(x, id, g, now, top); timerDraw(x, id, g, now, top); lifeDraw(x, id, g, now); x.globalAlpha = 1 }
  }
  function tint(id, now) { if (!U[id]) return [0, 0, 0, 0]; const T = [];
    if (has(id, 'chill')) T.push([.55, .82, 1, .3]); if (has(id, 'poison')) T.push([.45, .9, .3, .14]); if (has(id, 'jinx')) T.push([.7, .35, 1, .14]); if (has(id, 'rot')) T.push([.55, .5, .2, .14]);
    if (has(id, 'burn')) T.push([1, .45, .15, .08 + .05 * Math.sin(now * .03)]); if (has(id, 'light')) T.push([1, .9, .55, .1]);
    if (!T.length) return [0, 0, 0, 0]; const s = T.reduce((a, b) => a + b[3], 0); return [0, 1, 2].map(i => T.reduce((a, b) => a + b[i] * b[3], 0) / s).concat([Math.min(.36, s)]) }

  G.VFXST = { ST, ORDER, init, unit, add, del, clear, has, list, stacks, tint, bow, loose, focus, swing, swingOff, timer, mirror, soul, potion, parry, cleanse, hit, heal, text, icon, frame, summon, unsummon, life, drain, slam, quake, ward, n: () => P.length + FX.length };
})(window);
