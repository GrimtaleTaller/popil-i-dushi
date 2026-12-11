// 11.12 (Влад надіслав відео бою з іншої гри: «Анімації»): ефекти бою на головному екрані — лише кодом, без картинок і кредитів.
// Рівні (для показу — ?bfx=1|2|3; у грі — BFX_LV нижче, 0 = як раніше):
//  1 «Чітко»    — великі числа з контуром і «пружиною», слід клинка на кожен удар, монети з ворога падають на землю;
//  2 «Соковито» — + крит хрестом зі спалахом і струсом, монети летять у лічильник золота, душа — у шкалу досвіду,
//                 червоний край при сильному ударі по герою, вихід боса з ім'ям, банер перемоги замість тосту;
//  3 «Яскраво»  — + на крит стовп світла з рунним колом, хвиля по землі при смерті ворога, сліди кігтів і хвиля тупоту
//                 вихованців, криті з «вибухом» за числом.
// Колір клинка, рун і стовпа — колір надітого скіна (skCol, як аура на арені), без скіна — бірюзовий Мандрівника.
// Вимкнено «✨ Анімації» (gt_fx = 0) або «менше руху» в системі — бій як раніше. Анімуються лише transform і opacity;
// кожен ефект — кілька елементів, що прибираються самі за ≤1,3 с.
(function () {
  const BFX_LV = 0;
  const q = new URLSearchParams(location.search), qLv = +(q.get('bfx') || 0);
  const LV = qLv >= 0 && qLv <= 3 && q.has('bfx') ? qLv : BFX_LV;
  let rm = false; try { rm = matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { }
  function lv() { if (!LV || rm) return 0; try { if (localStorage.getItem('gt_fx') === '0') return 0 } catch (e) { } return LV }
  const CSS = `
.bx-n{position:absolute;left:0;top:0;pointer-events:none;z-index:6;font-weight:900;font-size:19px;line-height:1;color:#fff;white-space:nowrap;
 text-shadow:2px 0 0 #1b0b06,-2px 0 0 #1b0b06,0 2px 0 #1b0b06,0 -2px 0 #1b0b06,1.5px 1.5px 0 #1b0b06,-1.5px 1.5px 0 #1b0b06,1.5px -1.5px 0 #1b0b06,-1.5px -1.5px 0 #1b0b06,0 4px 6px #000c;
 animation:bxn .95s cubic-bezier(.2,.8,.3,1) forwards;will-change:transform,opacity}
.bx-n.crit{font-size:26px;color:#ffd34d}
.bx-n.taken{font-size:17px;color:#ff5c4d}
.bx-n.pet{color:#ffb45a;font-size:21px}.bx-n.p-bite{color:#d6b4ff}
.bx-n.lv3.crit{font-size:31px}
.bx-n .bst{position:absolute;left:50%;top:50%;width:150%;height:210%;transform:translate(-50%,-50%);z-index:-1;
 background:radial-gradient(closest-side,#ff3b1f 0,#c81e10 55%,#c81e1000 72%);clip-path:polygon(50% 0,61% 30%,92% 14%,74% 44%,100% 52%,72% 62%,88% 92%,58% 74%,48% 100%,38% 74%,8% 90%,26% 60%,0 48%,28% 40%,12% 10%,40% 28%)}
@keyframes bxn{0%{transform:translate(var(--x),var(--y)) translate(-50%,8px) scale(.35);opacity:0}
 14%{transform:translate(var(--x),var(--y)) translate(-50%,-4px) scale(var(--pk,1.3));opacity:1}
 28%{transform:translate(var(--x),var(--y)) translate(-50%,-8px) scale(1)}
 72%{transform:translate(var(--x),var(--y)) translate(-50%,-28px) scale(1);opacity:1}
 100%{transform:translate(var(--x),var(--y)) translate(-50%,-44px) scale(.9);opacity:0}}
.bx-sl{position:absolute;left:0;top:0;width:140px;height:140px;margin:-70px 0 0 -70px;pointer-events:none;z-index:5;will-change:transform,opacity;
 animation:bxsl .3s ease-out forwards}
.bx-sl svg{width:100%;height:100%;overflow:visible;display:block}
@keyframes bxsl{0%{transform:translate(var(--x),var(--y)) rotate(var(--r)) translate(-18px,14px) scale(.55);opacity:0}
 25%{opacity:1}100%{transform:translate(var(--x),var(--y)) rotate(calc(var(--r) + 22deg)) translate(12px,-8px) scale(1.12);opacity:0}}
.bx-bu{position:absolute;left:0;top:0;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;pointer-events:none;z-index:4;
 background:radial-gradient(circle,#fff 0,#fff6 18%,var(--c) 34%,#0000 66%);animation:bxbu .34s ease-out forwards;will-change:transform,opacity}
@keyframes bxbu{0%{transform:translate(var(--x),var(--y)) scale(.2);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(1.7);opacity:0}}
.bx-sp{position:absolute;left:0;top:0;width:3px;height:16px;margin:-8px 0 0 -1.5px;border-radius:2px;pointer-events:none;z-index:5;
 background:linear-gradient(#fff,var(--c));animation:bxsp .42s ease-out forwards;will-change:transform,opacity}
@keyframes bxsp{0%{transform:translate(var(--x),var(--y)) rotate(var(--r)) translateY(-6px) scaleY(.6);opacity:1}
 100%{transform:translate(var(--x),var(--y)) rotate(var(--r)) translateY(-46px) scaleY(.2);opacity:0}}
.bx-shk{animation:bxshk .26s linear}
@keyframes bxshk{0%,100%{transform:none}20%{transform:translate(-4px,2px)}40%{transform:translate(4px,-2px)}60%{transform:translate(-3px,-1px)}80%{transform:translate(2px,1px)}}
.bx-co{position:absolute;left:0;top:0;width:18px;height:18px;margin:-9px 0 0 -9px;pointer-events:none;z-index:6;background:center/contain no-repeat;will-change:transform,opacity}
.bx-co.fix{position:fixed;z-index:9000}
.bx-so{position:fixed;left:0;top:0;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;pointer-events:none;z-index:9000;
 background:radial-gradient(circle,#fff 0,#e6c8ff 25%,#a86cff 50%,#a86cff00 72%);will-change:transform,opacity}
.bx-pul{animation:bxpul .32s ease-out}
@keyframes bxpul{0%{transform:scale(1)}40%{transform:scale(1.18)}100%{transform:scale(1)}}
.bx-vg{position:absolute;inset:0;pointer-events:none;z-index:4;opacity:0;box-shadow:inset 0 0 38px 10px #d0101099;animation:bxvg .42s ease-out forwards}
@keyframes bxvg{0%{opacity:0}25%{opacity:1}100%{opacity:0}}
.bx-bn{position:absolute;left:0;right:0;top:40%;height:58px;margin-top:-29px;pointer-events:none;z-index:7;display:flex;align-items:center;justify-content:center;
 background:linear-gradient(90deg,#0000,#0b0508e6 18%,#0b0508e6 82%,#0000);animation:bxbn 1.25s ease-out forwards;will-change:transform,opacity}
.bx-bn b{font-size:23px;font-weight:900;color:#ffd9a0;letter-spacing:.5px;text-shadow:0 0 12px #ff5a2a,0 2px 0 #3a0c04;white-space:nowrap;animation:bxbnt 1.25s cubic-bezier(.2,1.4,.4,1) forwards}
@keyframes bxbn{0%{transform:scaleY(0);opacity:0}12%{transform:scaleY(1);opacity:1}78%{transform:scaleY(1);opacity:1}100%{transform:scaleY(.6);opacity:0}}
@keyframes bxbnt{0%{transform:scale(2.4);opacity:0}16%{transform:scale(.94);opacity:1}24%{transform:scale(1)}100%{transform:scale(1.04)}}
.bx-win{position:absolute;inset:0;pointer-events:none;z-index:7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;animation:bxwin 2.3s ease-out forwards}
.bx-win::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,#ffd36a55 0,#0b0508cc 58%,#0b0508ee 100%)}
.bx-win .ry{position:absolute;left:50%;top:46%;width:360px;height:360px;margin:-180px 0 0 -180px;opacity:.5;
 background:repeating-conic-gradient(from 0deg,#ffd36a55 0 8deg,#0000 8deg 22deg);-webkit-mask:radial-gradient(circle,#000 0,#0000 68%);mask:radial-gradient(circle,#000 0,#0000 68%);animation:bxry 2.3s linear forwards}
.bx-win .tt{position:relative;font-size:26px;font-weight:900;color:#ffe2a6;text-shadow:0 0 14px #ffb02a,0 2px 0 #4a1a04;animation:bxbnt .9s cubic-bezier(.2,1.4,.4,1) forwards}
.bx-win .rw{position:relative;font-size:14px;font-weight:800;color:#fff;text-shadow:0 1px 3px #000;max-width:92%;text-align:center;opacity:0;animation:bxrw 2.3s ease-out forwards}
@keyframes bxwin{0%{opacity:0}8%{opacity:1}82%{opacity:1}100%{opacity:0}}
@keyframes bxry{from{transform:rotate(0) scale(.7)}to{transform:rotate(40deg) scale(1.05)}}
@keyframes bxrw{0%,22%{opacity:0;transform:translateY(8px)}36%{opacity:1;transform:none}100%{opacity:1}}
.bx-pi{position:absolute;left:0;top:0;width:64px;height:250px;margin:-250px 0 0 -32px;pointer-events:none;z-index:5;transform-origin:50% 100%;
 background:linear-gradient(90deg,#0000,var(--c) 30%,#fff 50%,var(--c) 70%,#0000);-webkit-mask:linear-gradient(#0000,#000 40%);mask:linear-gradient(#0000,#000 40%);
 animation:bxpi .5s ease-out forwards;will-change:transform,opacity}
@keyframes bxpi{0%{transform:translate(var(--x),var(--y)) scaleX(.1) scaleY(.4);opacity:0}18%{transform:translate(var(--x),var(--y)) scaleX(1) scaleY(1);opacity:1}
 100%{transform:translate(var(--x),var(--y)) scaleX(.15) scaleY(1);opacity:0}}
.bx-ru{position:absolute;left:0;top:0;width:120px;height:120px;margin:-60px 0 0 -60px;pointer-events:none;z-index:3;border-radius:50%;
 border:3px dashed var(--c);box-shadow:0 0 12px var(--c),inset 0 0 12px var(--c);animation:bxru .6s ease-out forwards;will-change:transform,opacity}
.bx-ru::after{content:'';position:absolute;inset:14px;border-radius:50%;border:2px solid var(--c);opacity:.8}
@keyframes bxru{0%{transform:translate(var(--x),var(--y)) scaleY(.32) scale(.3) rotate(0);opacity:0}25%{opacity:1}
 100%{transform:translate(var(--x),var(--y)) scaleY(.32) scale(1.15) rotate(70deg);opacity:0}}
.bx-wv{position:absolute;left:0;top:0;width:160px;height:160px;margin:-80px 0 0 -80px;pointer-events:none;z-index:3;border-radius:50%;
 border:4px solid var(--c);animation:bxwv .55s ease-out forwards;will-change:transform,opacity}
@keyframes bxwv{0%{transform:translate(var(--x),var(--y)) scaleY(.28) scale(.2);opacity:.9}100%{transform:translate(var(--x),var(--y)) scaleY(.28) scale(1.3);opacity:0}}
.bx-fl{position:absolute;inset:0;pointer-events:none;z-index:4;background:var(--c);mix-blend-mode:screen;animation:bxfl .26s ease-out forwards}
@keyframes bxfl{0%{opacity:0}30%{opacity:.32}100%{opacity:0}}
.bx-cl{position:absolute;left:0;top:0;width:12px;height:70px;margin:-35px 0 0 -6px;pointer-events:none;z-index:5;border-radius:50%;
 background:linear-gradient(#0000,#fff 30%,#c79bff 60%,#0000);animation:bxcl .36s ease-out forwards;will-change:transform,opacity}
@keyframes bxcl{0%{transform:translate(var(--x),var(--y)) rotate(28deg) scaleY(0);opacity:1}45%{transform:translate(var(--x),var(--y)) rotate(28deg) scaleY(1);opacity:1}
 100%{transform:translate(var(--x),var(--y)) rotate(28deg) scaleY(1);opacity:0}}
`;
  let css = 0;
  function init() { if (css) return; css = 1; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s) }
  const $ = id => document.getElementById(id);
  // свій генератор випадковості: ефекти не зсувають Math.random гри (бій на екрані однаковий з ефектами й без)
  let rs = (Date.now() ^ 0x9e3779b9) >>> 0 || 1;
  const rnd = () => { rs ^= rs << 13; rs >>>= 0; rs ^= rs >>> 17; rs ^= rs << 5; rs >>>= 0; return rs / 4294967296 };
  const R = (a, b) => a + rnd() * (b - a);
  function col() { try { return (window.__bfxCol && window.__bfxCol()) || '#5fc9c4' } catch (e) { return '#5fc9c4' } }
  function mk(cls, x, y, par, extra) {
    const e = document.createElement('div'); e.className = cls; e.style.setProperty('--x', x + 'px'); e.style.setProperty('--y', y + 'px');
    if (extra) for (const k in extra) e.style.setProperty(k, extra[k]);
    (par || $('arena')).appendChild(e); return e;
  }
  const gone = (e, ms) => setTimeout(() => e.remove(), ms);
  // рамка картинки бійця відносно арени ('ms' — ворог, 'hs' — герой)
  function box(id) {
    const a = $('arena'), s = $(id); if (!a || !s) return null;
    const im = s.querySelector('img') || s, r = im.getBoundingClientRect(), ar = a.getBoundingClientRect();
    if (!r.width) return null;
    return { x: r.left - ar.left + r.width / 2, y: r.top - ar.top + r.height / 2, t: r.top - ar.top, b: r.bottom - ar.top, w: r.width, h: r.height, ax: ar.left, ay: ar.top };
  }
  function shake() { const f = document.querySelector('#arena .fighters'); if (!f) return; f.classList.remove('bx-shk'); void f.offsetWidth; f.classList.add('bx-shk'); setTimeout(() => f.classList.remove('bx-shk'), 280) }
  function pulse(el) { if (!el) return; el.classList.remove('bx-pul'); void el.offsetWidth; el.classList.add('bx-pul'); setTimeout(() => el.classList.remove('bx-pul'), 340) }

  // ---- числа: з контуром, «пружиною» і стопкою (наступне число поруч піднімається над попереднім) ----
  const last = { m: [0, 0], h: [0, 0] };
  function num(txt, cls, side) {
    init(); const L = lv(), b = box(side === 'm' ? 'ms' : 'hs'); if (!b) return;
    const now = performance.now(), st = last[side] || (last[side] = [0, 0]), pq = /\bpet\b/.test(cls || '');
    if (!pq) { st[1] = now - st[0] < 420 ? Math.min(st[1] + 1, 3) : 0; st[0] = now }
    const cr = /\bcrit\b/.test(cls || ''), pt = /\bpet\b/.test(cls || '');
    // вихованець б'є знизу зліва — його число нижче й лівіше, щоб не налазило на число героя
    const x = b.x + R(-12, 12) + (pt ? -36 : side === 'm' ? 6 : -6), y = b.t + b.h * (pt ? .62 : .28) - (pt ? 0 : st[1] * 30);
    const e = mk('bx-n ' + (cls || '') + ' lv' + L, x, y, null, { '--pk': cr ? '1.45' : '1.25' });
    e.textContent = txt;
    if (cr && L >= 3 && side === 'm') { const s = document.createElement('i'); s.className = 'bst'; e.appendChild(s) }
    gone(e, 1000);
  }
  // ---- удар героя: слід клинка; крит — хрест, спалах, іскри, струс; рівень 3 — стовп світла з рунним колом ----
  const SL = c => { const id = 'bxg' + c.replace(/[^0-9a-z]/gi, ''); return `<svg viewBox="0 0 100 100"><defs><linearGradient id="${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".35" stop-color="${c}"/><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient></defs>
<path d="M4 82 Q38 -4 97 24 Q46 20 4 82Z" fill="${c}" opacity=".45" transform="translate(-3 4) scale(1.06)"/><path d="M4 82 Q38 -4 97 24 Q46 20 4 82Z" fill="url(#${id})" stroke="#16070a" stroke-opacity=".45" stroke-width="1.2"/></svg>` };
  function slash(b, c, r, big) {
    const e = mk('bx-sl', b.x + R(-8, 8), b.y + R(-10, 6), null, { '--r': r + 'deg' });
    if (big) { e.style.width = e.style.height = '170px'; e.style.margin = '-85px 0 0 -85px' }
    e.innerHTML = SL(c); gone(e, 340);
  }
  function hit(cr) {
    init(); const L = lv(); if (!L) return; const b = box('ms'); if (!b) return; const c = col();
    if (!cr || L < 2) { slash(b, c, R(-38, 4), 0); if (cr) { const u = mk('bx-bu', b.x, b.y, null, { '--c': c }); gone(u, 360) } return }
    slash(b, c, -30, 1); setTimeout(() => slash(b, c, 52, 1), 70);
    const u = mk('bx-bu', b.x, b.y, null, { '--c': c }); gone(u, 360);
    for (let i = 0; i < 7; i++) { const s = mk('bx-sp', b.x, b.y, null, { '--c': c, '--r': (i * 51 + R(-12, 12)) + 'deg' }); gone(s, 440) }
    shake();
    if (L >= 3) {
      const p = mk('bx-pi', b.x, b.b - 4, null, { '--c': c }); gone(p, 520);
      const ru = mk('bx-ru', b.x, b.b - 6, null, { '--c': c }); gone(ru, 620);
      const f = mk('bx-fl', 0, 0, null, { '--c': c }); gone(f, 280);
    }
  }
  // ---- удар вихованця: рівень 3 — сліди кігтів (укус) або хвиля по землі (тупіт) ----
  function pet(k) {
    init(); const L = lv(); if (L < 3) return; const b = box('ms'); if (!b) return;
    if (k === 'bite') for (let i = 0; i < 3; i++) { const e = mk('bx-cl', b.x - 14 + i * 14, b.y - 4 + i * 3); e.style.animationDelay = (i * 40) + 'ms'; gone(e, 460) }
    else { const w = mk('bx-wv', b.x - b.w * .2, b.b - 4, null, { '--c': '#e0c08a' }); gone(w, 580) }
  }
  // ---- удар по герою: сильний (≥ 8% здоров'я) — червоний край арени ----
  function taken(frac) {
    init(); const L = lv(); if (L < 2 || !(frac >= .08)) return;
    const a = $('arena'); if (!a) return; const v = document.createElement('div'); v.className = 'bx-vg'; a.appendChild(v); gone(v, 450);
  }
  // ---- смерть ворога: монети (1 — падають і зникають; 2+ — летять у лічильник золота), душа — у шкалу досвіду ----
  function coinImg() { const i = document.querySelector('.top .gold img.hic'); return (i && i.getAttribute('src')) || 'assets/res/gold.webp?v=1' }
  function flyTo(e, x0, y0, tg, dur, delay, done) {
    const r = tg && tg.getBoundingClientRect(); if (!r || !r.width || r.bottom < 0 || r.top > innerHeight) { e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, delay, fill: 'forwards' }); gone(e, delay + 300); return }
    const x1 = r.left + r.width / 2, y1 = r.top + r.height / 2, mx = (x0 + x1) / 2 + R(-40, 40), my = Math.min(y0, y1) - R(30, 70);
    e.animate([{ transform: `translate(${x0}px,${y0}px) scale(1)`, opacity: 1 }, { transform: `translate(${mx}px,${my}px) scale(1.1)`, opacity: 1, offset: .45 },
    { transform: `translate(${x1}px,${y1}px) scale(.6)`, opacity: .9 }], { duration: dur, delay, easing: 'cubic-bezier(.5,0,.75,1)', fill: 'forwards' });
    setTimeout(() => { e.remove(); done && done() }, dur + delay + 20); // таймером, а не onfinish: у фоні й на слабких телефонах onfinish буває пізно
  }
  function kill(boss) {
    init(); const L = lv(); if (!L) return; const b = box('ms'); if (!b) return; const n = boss ? 9 : L >= 2 ? 5 : 3, src = coinImg();
    const gnd = b.b - 6;
    if (L >= 3) { const w = mk('bx-wv', b.x, gnd, null, { '--c': col() }); gone(w, 580) }
    for (let i = 0; i < n; i++) {
      const x0 = b.x + R(-10, 10), y0 = b.y, x1 = b.x + R(-58, 58), y1 = gnd + R(-6, 6), h = R(40, 78), d = R(420, 560);
      if (L < 2) {
        const e = mk('bx-co', 0, 0); e.style.backgroundImage = `url(${src})`;
        e.animate([{ transform: `translate(${x0}px,${y0}px) scale(.5)`, opacity: 0 }, { transform: `translate(${(x0 + x1) / 2}px,${y0 - h}px) scale(1)`, opacity: 1, offset: .4 },
        { transform: `translate(${x1}px,${y1}px) scale(1)`, opacity: 1, offset: .8 }, { transform: `translate(${x1}px,${y1 - 6}px) scale(1)`, opacity: 1, offset: .9 },
        { transform: `translate(${x1}px,${y1}px) scale(1)`, opacity: 1 }], { duration: d, easing: 'ease-out', fill: 'forwards' });
        e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: d + 260, fill: 'forwards' }); gone(e, d + 620); continue;
      }
      // рівень 2+: монета в координатах вікна (арена обрізає краї), підскок — і в лічильник золота
      const e = document.createElement('div'); e.className = 'bx-co fix'; e.style.backgroundImage = `url(${src})`; document.body.appendChild(e);
      const X0 = b.ax + x0, Y0 = b.ay + y0, X1 = b.ax + x1, Y1 = b.ay + y1;
      const a1 = e.animate([{ transform: `translate(${X0}px,${Y0}px) scale(.5)`, opacity: 0 }, { transform: `translate(${(X0 + X1) / 2}px,${Y0 - h}px) scale(1)`, opacity: 1, offset: .4 },
      { transform: `translate(${X1}px,${Y1}px) scale(1)`, opacity: 1, offset: .82 }, { transform: `translate(${X1}px,${Y1 - 5}px)`, offset: .91 }, { transform: `translate(${X1}px,${Y1}px)` }],
        { duration: d, easing: 'ease-out', fill: 'forwards' });
      const tg = document.querySelector('.top .gold'), last1 = i === n - 1;
      setTimeout(() => { a1.cancel(); e.style.transform = `translate(${X1}px,${Y1}px)`; flyTo(e, X1, Y1, tg, R(430, 560), 90 + i * 45, last1 ? () => pulse(tg) : null) }, d);
      gone(e, 3000);
    }
    if (L >= 2) {
      const s = document.createElement('div'); s.className = 'bx-so'; document.body.appendChild(s);
      const xb = document.querySelector('.top .xpbar') || $('xpb');
      flyTo(s, b.ax + b.x, b.ay + b.y - 10, xb, 650, 120, () => pulse(xb));
    }
  }
  // ---- бос: вихід з ім'ям; перемога — банер на арені замість тосту (true — банер показано) ----
  function boss(name) {
    init(); if (lv() < 2) return; const a = $('arena'); if (!a) return;
    const e = document.createElement('div'); e.className = 'bx-bn'; const t = document.createElement('b'); t.textContent = '👑 ' + name; e.appendChild(t); a.appendChild(e);
    setTimeout(shake, 190); gone(e, 1300);
  }
  function bossWin(html) {
    init(); if (lv() < 2) return false; const a = $('arena'); if (!a) return false;
    const e = document.createElement('div'); e.className = 'bx-win';
    const s = String(html || ''), k = s.indexOf(' +'), tt = k > 0 ? s.slice(0, k) : s, rw = k > 0 ? s.slice(k + 1) : '';
    e.innerHTML = '<i class="ry"></i><div class="tt"></div><div class="rw"></div>'; e.querySelector('.tt').textContent = tt; e.querySelector('.rw').innerHTML = rw.replace(/<(?!\/?(?:span|i|b|small)(?:\s+(?:class|style)="[^"<>]*")*\s*>)/g, '&lt;'); // як у toast: лише span/i/b/small з class/style
    a.appendChild(e); gone(e, 2400); return true;
  }
  window.BFX = { lv, num, hit, pet, taken, kill, boss, bossWin };
})();
