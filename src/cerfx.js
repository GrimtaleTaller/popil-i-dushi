// 29.11 (Влад): Цербер — бій як у Циклопа: він б'є у відповідь, «Рівень лютості», три голови з «головою дня», прийоми вихованців і камені дня.
// Сервер рахує бій (L.cerFight) і повертає журнал подій; тут — лише показ.
// window.cerPanel(C, lv, o) — картка «голова дня» + вибір рівня (HTML для вкладки боса); window.cerBind(el, C, get, set) — кнопки −/+;
// window.cerPlay(r, o) — повтор бою за журналом: r — відповідь wbAttack (ev, lv, head, life, wounds, trick, pts, ref, hp, chest…), o — {T, fmt, esc, hero, pet, onClose, res}.
(function () {
  const CSS = `.cerd{display:flex;gap:10px;align-items:flex-start;margin:8px 0;padding:10px 12px;border-radius:14px;border:1px solid var(--cerc,#ffffff22);background:linear-gradient(135deg,var(--cerb,#2a1810) 0%,#16111b 70%)}
.cerd .ic{font-size:30px;line-height:1;filter:drop-shadow(0 0 8px var(--cerc,#f80))}
.cerd b{display:block;font-size:15px;color:var(--cerc,#ffb36b)}.cerd p{margin:3px 0 0;font-size:13px;line-height:1.35;opacity:.92}.cerd p.k{opacity:1;color:#e9dcc4}
.cerd.fire{--cerc:#ff9a4a;--cerb:#3a1a0c}.cerd.stone{--cerc:#d9c79a;--cerb:#2a2620}.cerd.shadow{--cerc:#b49cff;--cerb:#1f1636}
.cerl{margin:8px 0;padding:10px 12px;border-radius:14px;background:#1a1420;border:1px solid #ffffff1c}
.cerl .h{display:flex;align-items:baseline;gap:8px}.cerl .h b{font-size:15px}.cerl .h span{margin-left:auto;font-size:13px;opacity:.75}
.cerl .r{display:flex;align-items:center;gap:6px;margin-top:8px}
.cerl .r button{flex:none;min-width:48px;height:44px;border-radius:12px;border:1px solid #ffffff26;background:#241c2b;color:#f3e7d3;font-weight:800;font-size:15px}
.cerl .r button:disabled{opacity:.35}
.cerl .v{flex:1;text-align:center;font-size:28px;font-weight:900;color:#f3c15b;font-variant-numeric:tabular-nums;line-height:44px}
.cerl .v small{font-size:13px;font-weight:600;opacity:.75;color:#e9dcc4;margin-left:4px}
.cerl .t{font-size:13px;line-height:1.35;opacity:.85;margin-top:6px}
.cfx2{position:fixed;inset:0;z-index:9000;background:#0b080e;display:flex;justify-content:center;overflow-y:auto;-webkit-overflow-scrolling:touch}
.cfx2 .g{width:100%;max-width:460px;margin:auto 0;padding:8px 8px 16px}
.cfx2 .top{display:flex;align-items:center;gap:8px;padding:6px 4px}.cfx2 .top b{flex:1;font-size:15px;line-height:1.2}
.cfx2 .pill{background:#0008;border:1px solid #ffffff22;border-radius:999px;padding:4px 10px;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}
.cfx2 .tb{height:6px;border-radius:4px;background:#0008;overflow:hidden}.cfx2 .tb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#9be36b,#f3c15b 60%,#ff5a3a)}
.cfx2 .bf{display:flex;flex-wrap:wrap;gap:5px;padding:7px 2px}.cfx2 .bf span{font-size:12.5px;background:#0006;border:1px solid #ffffff1f;border-radius:8px;padding:2px 7px}
.cfx2 .ar{position:relative;width:100%;aspect-ratio:39/34;border-radius:14px;overflow:hidden;background:#000}
.cfx2 .ar video,.cfx2 .ar .po{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 32%}
.cfx2 .ar::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,transparent 45%,#000c 100%);pointer-events:none}
.cfx2 .shk{animation:c2Shake .35s}@keyframes c2Shake{20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-4px,2px)}80%{transform:translate(3px,-1px)}}
.cfx2 .au{position:absolute;width:38%;aspect-ratio:1;margin:-19% 0 0 -19%;border-radius:50%;pointer-events:none;mix-blend-mode:screen;opacity:.0;transition:opacity .6s;z-index:2}
.cfx2 .au.on{opacity:.75;animation:c2Pulse 1.6s ease-in-out infinite}@keyframes c2Pulse{50%{transform:scale(1.12);opacity:.95}}
.cfx2 .au.fire{background:radial-gradient(circle,#ffb04a99,#ff4a1a44 45%,transparent 70%)}.cfx2 .au.stone{background:radial-gradient(circle,#fff0c288,#c9b48544 45%,transparent 70%)}.cfx2 .au.shadow{background:radial-gradient(circle,#b38bff99,#6a3dff44 45%,transparent 70%)}
.cfx2 .bt{position:absolute;width:30%;aspect-ratio:1;margin:-15% 0 0 -15%;border-radius:50%;z-index:3;pointer-events:none;background:radial-gradient(circle,#fff8 0,#ff3b3b66 35%,transparent 68%);animation:c2Bite .42s ease-out forwards}
@keyframes c2Bite{from{transform:scale(.4) translateY(0);opacity:0}35%{opacity:1}to{transform:scale(1.35) translateY(40%);opacity:0}}
.cfx2 .fl{position:absolute;inset:0;z-index:3;pointer-events:none;background:linear-gradient(180deg,#ffdb7a00 0,#ff9a2fcc 35%,#ff3d1ab3 70%,#5a0a0000 100%);animation:c2Fire .9s ease-out forwards;mix-blend-mode:screen}
@keyframes c2Fire{from{opacity:0;transform:translateY(-35%) scaleY(.6)}30%{opacity:1}to{opacity:0;transform:translateY(15%) scaleY(1.2)}}
.cfx2 .fx{position:absolute;inset:0;z-index:5;pointer-events:none}
.cfx2 .nm{position:absolute;font-weight:800;font-size:15px;text-shadow:0 2px 3px #000,0 0 2px #000;animation:c2Up 1s ease-out forwards;white-space:nowrap}
.cfx2 .nm.c{color:#f3c15b;font-size:17px}.cfx2 .nm.g{color:#c9c2b4}
@keyframes c2Up{from{transform:translate(-50%,0) scale(.8);opacity:0}15%{opacity:1;transform:translate(-50%,-6px) scale(1.1)}to{transform:translate(-50%,-44px);opacity:0}}
.cfx2 .sl{position:absolute;width:46px;height:6px;border-radius:6px;background:linear-gradient(90deg,transparent,#fff,transparent);animation:c2Sl .32s ease-out forwards}
.cfx2 .sl.c{background:linear-gradient(90deg,transparent,#f3c15b,transparent);height:8px}
@keyframes c2Sl{from{opacity:0;transform:rotate(var(--r)) scaleX(.2)}40%{opacity:1}to{opacity:0;transform:rotate(var(--r)) scaleX(1.3)}}
.cfx2 .tk{position:absolute;left:8px;bottom:8px;z-index:6;display:flex;flex-direction:column-reverse;gap:4px;max-width:70%;pointer-events:none}
.cfx2 .tk div{background:#000c;border:1px solid #f3c15b66;color:#f3d48b;border-radius:9px;padding:3px 8px;font-size:12.5px;font-weight:700;animation:c2Tk 1.8s ease-out forwards;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@keyframes c2Tk{from{opacity:0;transform:translateX(-10px)}12%{opacity:1;transform:none}80%{opacity:1}to{opacity:0}}
.cfx2 .sc{position:absolute;right:8px;top:8px;z-index:6;background:#000b;border:1px solid #ffffff22;border-radius:10px;padding:4px 9px;font-size:12px;text-align:right}
.cfx2 .sc b{display:block;color:#f3c15b;font-size:18px;font-variant-numeric:tabular-nums}
.cfx2 .bn{position:absolute;left:8px;right:8px;top:38%;z-index:7;text-align:center;font-weight:800;font-size:21px;line-height:1.15;color:#fff;text-shadow:0 3px 10px #000,0 0 3px #000;opacity:0;transition:opacity .3s;pointer-events:none}
.cfx2 .bn small{display:block;font-size:13.5px;color:#f3c15b;margin-top:4px}.cfx2 .bn.on{opacity:1}
.cfx2 .dk{position:absolute;inset:0;background:#000;z-index:4;transition:opacity 1.4s}
.cfx2 .ey{position:absolute;z-index:5;width:16px;height:9px;margin:-4px 0 0 -8px;border-radius:50%;background:radial-gradient(circle,#eaffd9 0,#7dff9a 45%,#2bff6a00 75%);opacity:0;transition:opacity .4s;box-shadow:0 0 12px #6dff8c}
.cfx2 .ey.on{opacity:1}
.cfx2 .hc{position:relative;display:flex;align-items:center;gap:10px;margin-top:8px;background:#140f19;border:1px solid #ffffff1c;border-radius:14px;padding:8px 10px}
.cfx2 .hc .pc{position:relative;width:64px;height:64px;flex:none}.cfx2 .hc .hr{height:64px;display:block;margin:0 auto}
.cfx2 .hc .pe{position:absolute;right:-8px;bottom:-4px;width:34px;filter:drop-shadow(0 2px 2px #000)}
.cfx2 .hc .in{flex:1;min-width:0}.cfx2 .hc .n{font-weight:700;font-size:14px}
.cfx2 .hp{height:10px;border-radius:6px;background:#000;margin:5px 0 4px;overflow:hidden}.cfx2 .hp i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#3fcf6a,#9be36b);transition:width .25s}
.cfx2 .hc.lo .hp i{background:linear-gradient(90deg,#ff4d5e,#ff8a5b)}.cfx2 .hc .s{font-size:12.5px;opacity:.8;font-variant-numeric:tabular-nums}
.cfx2 .hc.hit{animation:c2Hit .3s}.cfx2 .hc.hit::after{content:"";position:absolute;inset:0;border-radius:14px;background:#ff2d3c55;animation:c2Fl .45s forwards;pointer-events:none}
@keyframes c2Fl{to{opacity:0}}@keyframes c2Hit{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.cfx2 .hc.dd{filter:grayscale(1) brightness(.6)}
.cfx2 .hc .tg{position:absolute;right:10px;top:-10px;font-size:12.5px;font-weight:800;white-space:nowrap;padding:1px 7px;border-radius:7px;background:#000d;opacity:0;transition:opacity .2s}
.cfx2 .hc .tg.on{opacity:1}
.cfx2 .fi{position:absolute;inset:-6px;border-radius:16px;background:radial-gradient(circle at 30% 60%,#ffcf5a,#ff6a1a88 45%,transparent 70%);animation:c2Fi 1.1s ease-out forwards;pointer-events:none}
@keyframes c2Fi{from{opacity:0;transform:scale(.6)}30%{opacity:1}to{opacity:0;transform:scale(1.2)}}
.cfx2 .ct{display:flex;gap:8px;margin-top:8px}.cfx2 .ct .btn{flex:1;min-height:44px}
.cfx2 .rs{margin-top:8px;background:#1d1724;border:1px solid #ffffff1c;border-radius:14px;padding:12px}
.cfx2 .rs .big{text-align:center;font-size:34px;font-weight:900;color:#f3c15b;line-height:1.1}.cfx2 .rs .big small{display:block;font-size:13px;font-weight:600;color:#e9dcc4;opacity:.8}
.cfx2 .rs .row{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px dashed #ffffff1c;font-size:14px}.cfx2 .rs .row b{font-variant-numeric:tabular-nums}
.cfx2 .rs .fm{font-size:13px;opacity:.85;margin:8px 0 0;line-height:1.35;text-align:center}
.cfx2 .rs .kl{color:#ffb36b;font-weight:800;text-align:center;margin:6px 0 0}
@media (prefers-reduced-motion:reduce){.cfx2 *{animation:none!important;transition:none!important}}`;
  let css = false; const addCss = () => { if (css) return; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); css = true; };
  const ICON = { fire: '🔥', stone: '🪨', shadow: '🌑' };
  // голови на арті (cerber_poster.jpg, кадр object-position 50% 32%, рамка 39:34): ліва — Вогняна, центральна — Кам'яна, права — Тіньова
  const HEAD = { fire: [21, 52], stone: [50, 27], shadow: [80, 50] }, EYES = [[13, 49], [20, 49], [44, 26], [56, 26], [80, 47], [87, 47]];
  window.cerPanel = function (C, lv, o) {
    addCss(); const T = o.T, h = C.head;
    const desc = h === 'fire' ? T('cer_hd_fire', { a: C.fire.join(', ') }) : h === 'stone' ? T('cer_hd_stone', { p: C.hide, q: C.hideDay }) : T('cer_hd_shadow', { n: C.tri, m: C.triDay });
    return `<div class="cerd ${h}"><div class="ic">${ICON[h]}</div><div><b>${T('cer_day', { h: T('cer_head_' + h) })}</b><p>${desc}</p></div></div>
<div class="cerl"><div class="h"><b>${T('cer_lv_t')}</b><span>${T('cer_lv_rng', { a: C.min, b: C.max })}</span></div>
<div class="r"><button data-cl="-10">−10</button><button data-cl="-1">−1</button><div class="v" data-k="clv">${lv}<small>${T('cer_lv_u')}</small></div><button data-cl="1">+1</button><button data-cl="10">+10</button></div>
<div class="t">${T('cer_lv_h', { p: C.pts })}</div></div>`;
  };
  window.cerBind = function (el, C, get, set) {
    const upd = () => { const v = get(); const x = el.querySelector('[data-k="clv"]'); if (x) x.firstChild.textContent = v; el.querySelectorAll('[data-cl]').forEach((b) => { const d = +b.dataset.cl; b.disabled = d < 0 ? v <= C.min : v >= C.max; }); };
    el.querySelectorAll('[data-cl]').forEach((b) => b.onclick = () => { set(Math.max(C.min, Math.min(C.max, get() + Number(b.dataset.cl)))); upd(); });
    upd();
  };
  window.cerPlay = function (r, o) {
    const open = document.querySelector('.cfx2'); if (open) return open;
    addCss(); const T = o.T, fmt = o.fmt, esc = o.esc || ((s) => s), L = r.ev || [], TIME = 30, END = Math.min(TIME, r.life || TIME), dead = r.died != null ? !!r.died : (r.life || TIME) < TIME, head = r.head || 'fire', lv = r.lv || 1, ref = r.ref || 0;
    const el = document.createElement('div'); el.className = 'cfx2'; const n1 = (v) => String(Math.round(Number(v) * 10) / 10).replace('.', T('cer_dec')), n2 = (v) => String(Math.round(Number(v) * 100) / 100).replace('.', T('cer_dec'));
    const ab = o.ab || {}, chips = [ab.skin && T('cer_skin_b', { n: ab.skin }), ab.dodge && T('cfx_dodge_b', { n: Math.round(ab.dodge) }), ab.sight && T('cfx_sight', { n: Math.round(ab.sight) }), ab.bite && T('cfx_bite', { n: Math.round(ab.bite) }), ab.rebirth && T('cfx_reb', { n: Math.round(ab.rebirth) }), ab.stomp && T('cer_stomp_b', { n: Math.round(ab.stomp) })].filter(Boolean);
    el.innerHTML = `<div class="g"><div class="top"><b>🐾 ${T('sbx_name')} · ${T('cer_lv_n', { n: lv })}<br><small style="opacity:.85">${ICON[head]} ${T('cer_head_' + head)}</small></b><span class="pill" data-k="ck">⏳ ${TIME} ${T('cyc_s')}</span></div>
<div class="tb"><i data-k="tb"></i></div>${chips.length ? `<div class="bf">${chips.map((c) => `<span>${c}</span>`).join('')}</div>` : ''}
<div class="ar" data-k="ar"><img class="po" src="assets/boss/cerber_poster.jpg?v=1" alt=""><video src="assets/boss/cerber_idle.mp4?v=1" autoplay muted loop playsinline></video>
${Object.keys(HEAD).map((k) => `<div class="au ${k}${k === head ? ' on' : ''}" style="left:${HEAD[k][0]}%;top:${HEAD[k][1]}%"></div>`).join('')}
${EYES.map(([x, y]) => `<div class="ey" style="left:${x}%;top:${y}%"></div>`).join('')}
<div class="sc">${T('cer_pts')}<b data-k="pt">0</b></div><div class="fx" data-k="fx"></div><div class="tk" data-k="tk"></div><div class="bn" data-k="bn"></div><div class="dk" data-k="dk"></div></div>
<div class="hc" data-k="hc"><span class="tg" data-k="tg"></span><div class="pc"><img class="hr" src="${o.hero || 'assets/hero.webp'}" alt="">${o.pet ? `<img class="pe" src="${o.pet}" alt="">` : ''}</div>
<div class="in"><div class="n">${esc(o.name || '')}</div><div class="hp"><i data-k="hp"></i></div><div class="s" data-k="hs">❤️ ${fmt(r.hp || 0)}</div></div></div>
<div class="ct"><button class="btn" data-k="sp">${T('cfx_speed', { n: 2 })}</button><button class="btn" data-k="sk">${T('cfx_skip')}</button></div><div data-k="rs"></div></div>`;
    document.body.appendChild(el);
    const q = (k) => el.querySelector(`[data-k="${k}"]`), ar = q('ar'), fx = q('fx'), hc = q('hc');
    let speed = 2, t = 0, k = 0, raf = 0, last = 0, ph = 'intro', tm = [], w = 0, tr = 0, hpNow = 1, nb = 0;
    const later = (ms, fn) => tm.push(setTimeout(fn, ms));
    const ban = (h, ms) => { const b = q('bn'); b.innerHTML = h; b.classList.add('on'); later(ms || 1400, () => b.classList.remove('on')); };
    const shake = () => { ar.classList.remove('shk'); void ar.offsetWidth; ar.classList.add('shk'); };
    const float = (x, y, s, cls) => { const n = document.createElement('div'); n.className = 'nm ' + (cls || ''); n.style.left = x + '%'; n.style.top = y + '%'; n.textContent = s; fx.appendChild(n); setTimeout(() => n.remove(), 1000); };
    const slash = (c) => { const s = document.createElement('div'); s.className = 'sl' + (c ? ' c' : ''); s.style.left = (36 + Math.random() * 26) + '%'; s.style.top = (30 + Math.random() * 40) + '%'; s.style.setProperty('--r', (Math.random() * 120 - 60) + 'deg'); fx.appendChild(s); setTimeout(() => s.remove(), 340); };
    const tag = (s, col) => { const g = q('tg'); g.textContent = s; g.style.color = col; g.classList.add('on'); later(800, () => g.classList.remove('on')); };
    const hurtFx = () => { hc.classList.remove('hit'); void hc.offsetWidth; hc.classList.add('hit'); };
    const setHp = (x) => { hpNow = Math.max(0, Math.min(1, x)); q('hp').style.width = hpNow * 100 + '%'; hc.classList.toggle('lo', hpNow < 0.3); q('hs').textContent = '❤️ ' + fmt(Math.round((r.hp || 0) * hpNow)); };
    const score = (tt) => { q('pt').textContent = fmt(Math.round(lv * (Math.min(tt, END) + Math.min(w, tt) + tr) / (o.pts || 6))); };
    const trick = (v, kd) => { tr += v; const d = document.createElement('div'); d.textContent = `+${n1(v)} ${T('cer_wnd')} · ${T('cer_tk_' + kd)}`; q('tk').appendChild(d); setTimeout(() => d.remove(), 1800); };
    const biteAt = (hd) => { const b = document.createElement('div'); b.className = 'bt'; b.style.left = HEAD[hd][0] + '%'; b.style.top = HEAD[hd][1] + '%'; fx.appendChild(b); setTimeout(() => b.remove(), 430); };
    const HD = ['fire', 'stone', 'shadow'];
    function apply(e) {
      const kd = e[0];
      if (kd === 'h') { const d = +e[2], f = +e[3]; if (ref > 0) w += Math.min(1, d / ref); slash(f & 1); float(48 + Math.random() * 16, 12 + Math.random() * 16, (f & 1 ? T('sbx_crit') + ' ' : '') + fmt(d) + (f & 2 ? ' 🐺' : '') + (f & 4 ? ' 👊' : ''), f & 1 ? 'c' : f & 8 ? 'g' : ''); }
      else if (kd === 'b') { const v = +e[2], tri = +e[4], hd = tri ? HD[tri - 1] : HD[nb++ % 3]; biteAt(hd); if (tri === 1) ban(T('cer_tri'), 900);
        if (v === -1) tag(T('cfx_dodge'), '#b8e6ff'); else if (v === -2) tag('🛡 ' + T('cer_tk_skin'), '#e9dcc4'); else { later(110, () => { hurtFx(); setHp(+e[3]); tag('−' + fmt(v), '#ff6b78'); }); } }
      else if (kd === 'f') { const f = document.createElement('div'); f.className = 'fl'; fx.appendChild(f); setTimeout(() => f.remove(), 900); shake(); ban(T('cer_breath'), 900); later(200, () => { hurtFx(); setHp(+e[3]); tag('🔥 −' + fmt(+e[2]), '#ffb36b'); }); }
      else if (kd === 'r') { setHp(+e[2]); const fi = document.createElement('div'); fi.className = 'fi'; hc.appendChild(fi); setTimeout(() => fi.remove(), 1100); ban(`${T('cer_reborn')}<small>${T('cfx_reborn_s', { p: Math.round(+e[2] * 100) })}</small>`, 1500); }
      else if (kd === 'x') { hc.classList.add('dd'); setHp(0); }
      else if (kd === 'p') trick(+e[2], e[3]);
    }
    function frame(now) {
      if (ph !== 'fight') return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now; t = Math.min(END, t + dt * speed);
      while (k < L.length && +L[k][1] <= t) apply(L[k++]);
      q('ck').textContent = '⏳ ' + Math.ceil(TIME - t) + ' ' + T('cyc_s'); q('tb').style.width = (t / TIME * 100) + '%'; score(t);
      if (t >= END && k >= L.length) return finish();
      raf = requestAnimationFrame(frame);
    }
    function finish() {
      if (ph === 'end') return; ph = 'end'; cancelAnimationFrame(raf); tm.forEach(clearTimeout); tm = [];
      while (k < L.length) { const e = L[k++]; if (e[0] === 'h' && ref > 0) w += Math.min(1, +e[2] / ref); else if (e[0] === 'p') tr += +e[2]; else if ((e[0] === 'b' && +e[2] >= 0) || e[0] === 'f') hpNow = +e[3]; else if (e[0] === 'r') hpNow = +e[2]; }
      fx.innerHTML = ''; q('tk').innerHTML = ''; hc.classList.remove('hit'); q('tg').classList.remove('on');
      setHp(dead ? 0 : Math.max(hpNow, 0.01)); if (dead) hc.classList.add('dd');
      q('ck').textContent = '⏳ ' + (dead ? Math.max(0, Math.round(TIME - END)) : 0) + ' ' + T('cyc_s'); q('tb').style.width = (END / TIME * 100) + '%'; q('pt').textContent = fmt(r.pts || 0);
      q('dk').style.opacity = 0; el.querySelectorAll('.ey').forEach((x) => x.classList.remove('on'));
      ban(dead ? `${T('cer_fall', { n: n1(END) })}<small>${T('cer_fall_s')}</small>` : `${T('cer_stood')}<small>${T('cer_stood_s')}</small>`, 1800);
      q('sk').hidden = true; q('sp').hidden = true;
      q('rs').innerHTML = `<div class="rs"><div class="big">${fmt(r.pts || 0)}<small>${T('cer_pts_u')}</small></div>
<div class="row"><span>${T('cer_lv_t')}</span><b>${lv}</b></div><div class="row"><span>${T('cer_life')}</span><b>${dead ? '💀 ' : '✓ '}${n1(END)} ${T('cyc_s')}</b></div>
<div class="row"><span>${T('cer_wnds')}</span><b>${n1(r.wounds)}</b></div><div class="row"><span>${T('cer_tks')}</span><b>${n1(r.trick)}</b></div>
<p class="fm">${T('cer_formula', { l: lv, t: n2(END), w: n2(r.wounds), k: n2(r.trick), p: o.pts || 6, s: fmt(r.pts || 0) })}</p>${o.res || ''}</div>
<div class="ct"><button class="btn pri" data-k="ok">${T('ok')}</button></div>`;
      q('ok').onclick = close;
    }
    function close() { tm.forEach(clearTimeout); cancelAnimationFrame(raf); ph = 'end'; el.remove(); o.onClose && o.onClose(); }
    q('sp').onclick = () => { speed = speed === 2 ? 4 : speed === 4 ? 1 : 2; q('sp').textContent = T('cfx_speed', { n: speed }); };
    q('sk').onclick = () => finish();
    setHp(1);
    if (!L.length) { finish(); return el; }
    q('dk').style.opacity = 0.85;
    later(250, () => { el.querySelectorAll('.ey').forEach((x) => x.classList.add('on')); ban(T('cer_dark'), 1200); });
    later(1500, () => { shake(); q('dk').style.opacity = 0; });
    later(2000, () => ban(`${ICON[head]} ${T('cer_awake', { h: T('cer_head_' + head) })}<small>${T('cer_hold', { n: TIME })}</small>`, 1500));
    later(3400, () => { el.querySelectorAll('.ey').forEach((x) => x.classList.remove('on')); ph = 'fight'; last = performance.now(); raf = requestAnimationFrame(frame); });
    return el;
  };
})();
