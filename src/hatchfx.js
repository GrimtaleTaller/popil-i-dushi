// 29.11 (Влад: «зроби анімацію вилуплення»): вилуплення вихованця з яйця — лише кодом, без відео й кредитів.
// window.hatchFx(o): o.egg — картинка яйця 340×340 з прозорим фоном (напр. assets/pet_egg_leg.webp);
// o.pet — картинка вихованця (assets/pet_*.webp); o.name, o.sub — підписи; o.btn — текст кнопки;
// o.glow — колір сяйва (#ffd36a за замовчуванням); o.haptic(kind) — віддача ('light' | 'medium' | 'heavy');
// o.onDone() — після кнопки. Тап під час анімації — одразу до вихованця. Анімуються лише transform і opacity.
// 01.12 (Влад: «аналогічно для яєць», як кування вічної): o.html — панель характеристик під вихованцем (тоді вихованець
// після розколу піднімається вгору, панель прокручується, кнопка прилипає знизу); o.onBtn() — дія кнопки (напр. «Зробити активним»).
(function () {
  const CSS = `.hfx{position:fixed;inset:0;z-index:9100;display:flex;align-items:center;justify-content:center;overflow:hidden;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.hfx .dim{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,#2a1f33f2 0,#0b080ef7 62%);opacity:0;animation:hfxIn .45s ease-out forwards}
.hfx .st{position:relative;width:min(78vw,340px);height:min(78vw,340px);margin-top:-6vh}
.hfx .ring{position:absolute;left:-12%;right:-12%;bottom:-22%;height:44%;transform:scaleY(.34);opacity:0;animation:hfxIn .6s .2s ease-out forwards}
.hfx .ring i{position:absolute;inset:0;border-radius:50%;border:3px dashed var(--g);box-shadow:0 0 22px var(--g),inset 0 0 22px var(--g);animation:hfxSpin 9s linear infinite}
.hfx .ring i+i{inset:13%;border-style:dotted;border-width:4px;animation-duration:6s;animation-direction:reverse;opacity:.8}
.hfx .halo{position:absolute;inset:-30%;border-radius:50%;background:radial-gradient(circle,var(--g) 0,#0000 62%);opacity:.0;transform:scale(.6)}
.hfx .rays{position:absolute;inset:-60%;border-radius:50%;background:repeating-conic-gradient(from 0deg,var(--g) 0deg 5deg,#0000 5deg 22deg);-webkit-mask:radial-gradient(circle,#000 18%,#0000 66%);mask:radial-gradient(circle,#000 18%,#0000 66%);opacity:0}
.hfx .egg{position:absolute;inset:0;transform-origin:50% 92%;opacity:0;animation:hfxDrop .55s .15s cubic-bezier(.2,1.4,.45,1) forwards}
.hfx .egg .wb{position:absolute;inset:0;transform-origin:50% 92%}
.hfx .egg img,.hfx .egg svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.hfx .egg .lit{opacity:0;filter:brightness(2.4) saturate(.6)}
.hfx .egg path{fill:none;stroke:#fff6d6;stroke-width:4.5;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 4px var(--g)) drop-shadow(0 0 9px var(--g));stroke-dasharray:140;stroke-dashoffset:140}
.hfx .pc{position:absolute;inset:0;opacity:0}
.hfx .pc img{position:absolute;inset:0;width:100%;height:100%}
.hfx .sh{position:absolute;left:50%;top:44%;width:22px;height:18px;margin:-9px 0 0 -11px;opacity:0;clip-path:polygon(50% 0,100% 70%,30% 100%,0 40%);background:linear-gradient(135deg,#ffe39a 0 22%,#1b1522 22% 100%)}
.hfx .sp{position:absolute;left:50%;top:44%;width:7px;height:7px;margin:-3px 0 0 -3px;border-radius:50%;background:#fff3c4;box-shadow:0 0 8px var(--g),0 0 16px var(--g);opacity:0}
.hfx .fl{position:absolute;inset:0;background:radial-gradient(circle at 50% 44%,#fffbe8 0,var(--g) 32%,#0000 72%);opacity:0;pointer-events:none}
.hfx .pet{position:absolute;inset:4%;opacity:0;transform:scale(.25)}
.hfx .pet img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.hfx .pet .wh{filter:brightness(0) invert(1) drop-shadow(0 0 14px var(--g))}
.hfx .prays{position:absolute;inset:-48%;border-radius:50%;background:repeating-conic-gradient(var(--g) 0deg 7deg,#0000 7deg 24deg);-webkit-mask:radial-gradient(circle,#000 10%,#0000 64%);mask:radial-gradient(circle,#000 10%,#0000 64%);opacity:0}
.hfx .prays.on{animation:hfxIn .6s forwards,hfxSpin 14s linear infinite}
.hfx .cap{position:absolute;left:0;right:0;bottom:max(7vh,28px);text-align:center;padding:0 18px;opacity:0;transform:translateY(16px)}
.hfx .cap .n{font-size:24px;font-weight:800;color:#fff;text-shadow:0 0 14px var(--g),0 2px 0 #000}
.hfx .cap .s{margin-top:4px;font-size:14px;color:var(--g);font-weight:700;letter-spacing:.04em}
.hfx .cap button{margin-top:16px;min-width:200px;padding:12px 22px;border:0;border-radius:12px;font:inherit;font-weight:800;font-size:16px;color:#1b1206;background:linear-gradient(180deg,#ffe7a0,var(--g));box-shadow:0 0 18px var(--g);cursor:pointer}
.hfx .x{position:absolute;right:12px;top:max(12px,env(safe-area-inset-top));width:34px;height:34px;border:0;border-radius:50%;background:#b3262b;color:#fff;font:800 16px/34px system-ui,sans-serif;padding:0;box-shadow:0 2px 8px #0008;opacity:0;pointer-events:none}
.hfx .x.on{pointer-events:auto;animation:hfxIn .3s forwards}
.hfx .skip{position:absolute;right:14px;top:max(14px,env(safe-area-inset-top));font-size:12px;color:#fff9;opacity:0;animation:hfxIn .4s 1s forwards}
@keyframes hfxIn{to{opacity:1}}
@keyframes hfxSpin{to{rotate:360deg}}
@keyframes hfxDrop{0%{opacity:0;transform:translateY(-30%) scale(.7)}100%{opacity:1;transform:none}}
@keyframes hfxW1{0%,100%{transform:rotate(0)}25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}
@keyframes hfxW2{0%,100%{transform:rotate(0)}20%{transform:rotate(-8deg)}50%{transform:rotate(7deg)}80%{transform:rotate(-5deg)}}
@keyframes hfxW3{0%,100%{transform:rotate(0) scale(1)}15%{transform:rotate(-11deg) scale(1.02)}35%{transform:rotate(10deg) scale(1.03)}55%{transform:rotate(-8deg) scale(1.04)}75%{transform:rotate(6deg) scale(1.05)}}
@keyframes hfxBuzz{0%{transform:translate(0,0) scale(1.05)}25%{transform:translate(-3px,1px) scale(1.07)}50%{transform:translate(3px,-1px) scale(1.08)}75%{transform:translate(-2px,-2px) scale(1.09)}100%{transform:translate(2px,2px) scale(1.1)}}
@keyframes hfxCrack{to{stroke-dashoffset:0}}
@keyframes hfxGlow{to{opacity:var(--o,1);transform:scale(var(--k,1))}}
@keyframes hfxFlash{0%{opacity:0}12%{opacity:.85}100%{opacity:0}}
@keyframes hfxTop{0%{opacity:1;transform:none}60%{opacity:1}100%{opacity:0;transform:translate(-62%,-95%) rotate(-55deg)}}
@keyframes hfxBot{0%{opacity:1;transform:none}55%{opacity:1}100%{opacity:0;transform:translate(16%,34%) rotate(14deg) scale(.94)}}
@keyframes hfxFly{0%{opacity:1;transform:translate(0,0) rotate(0) scale(var(--s,1))}65%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(var(--s,1))}}
@keyframes hfxPet{0%{opacity:0;transform:scale(.25)}55%{opacity:1;transform:scale(1.14)}78%{transform:scale(.96)}100%{opacity:1;transform:scale(1)}}
@keyframes hfxOut{to{opacity:0}}
@keyframes hfxCap{to{opacity:1;transform:none}}
@keyframes hfxBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3%)}}
.hfx.pm{--S:min(62vw,34vh,250px);--top:max(18px,calc(env(safe-area-inset-top) + 12px))}
.hfx.pm .st{position:absolute;left:50%;top:50%;width:var(--S);height:var(--S);margin:calc(var(--S) / -2) 0 0 calc(var(--S) / -2);transition:transform .65s cubic-bezier(.3,.9,.3,1)}
.hfx.pm.up .st{transform:translateY(calc(var(--top) + var(--S) * .44 - 50vh)) scale(.88)}
.hfx.pm .cap{top:calc(var(--top) + var(--S) * .88 + 12px);bottom:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:0 14px max(10px,env(safe-area-inset-bottom));pointer-events:none;user-select:text;-webkit-user-select:text}
.hfx.pm .cap.on{pointer-events:auto}
.hfx.pm .cap .pn{margin:12px auto 0;max-width:420px;text-align:left}
.hfx.pm .cap .bt{position:sticky;bottom:0;padding:14px 0 4px;background:linear-gradient(#0b080e00,#0b080e 38%)}
.hfx.pm .cap button{margin-top:0}
.hfx.pm .dim{background:radial-gradient(ellipse at 50% 42%,#2a1f33fa 0,#0b080efd 64%)}
.hfx.pm .cap button{min-height:46px;background:linear-gradient(180deg,#fffaf0,var(--g))}
@media (prefers-reduced-motion:reduce){.hfx *{animation-duration:.01s!important;animation-delay:0s!important;transition-duration:.01s!important}}`;
  // лінія розколу (у системі 340×340 картинки яйця) і тріщини
  const ZZ = [[0, 150], [50, 150], [75, 138], [95, 155], [120, 136], [145, 152], [170, 134], [195, 153], [220, 137], [245, 151], [268, 139], [292, 150], [340, 150]];
  const pct = (p) => `${(p[0] / 3.4).toFixed(2)}% ${(p[1] / 3.4).toFixed(2)}%`;
  const TOP = `polygon(0 0,100% 0,${ZZ.slice().reverse().map(pct).join(",")})`;
  const BOT = `polygon(${ZZ.map(pct).join(",")},100% 100%,0 100%)`;
  const CRACKS = [
    "M150 95 L162 115 L150 132 L166 150",
    "M232 118 L214 138 L226 157 L208 176 L218 196",
    "M96 168 L116 182 L104 201 L125 215 L117 236",
    "M" + ZZ.slice(1, -1).map((p) => p.join(" ")).join(" L"),
  ];
  let css = false;
  window.hatchFx = function (o) {
    o = o || {};
    if (!css) { const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); css = true; }
    const g = o.glow || "#ffd36a", hp = (k) => { try { o.haptic && o.haptic(k); } catch (_) { /* не критично */ } };
    const W = document.createElement("div");
    W.className = "hfx" + (o.html ? " pm" : ""); W.style.setProperty("--g", g);
    let sh = "", sp = "";
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + Math.random() * 0.4, d = 90 + Math.random() * 110; sh += `<i class="sh" style="--dx:${Math.cos(a) * d | 0}px;--dy:${(Math.sin(a) * d * 0.8 + 40) | 0}px;--r:${(Math.random() * 540 - 270) | 0}deg;--s:${(0.7 + Math.random() * 0.9).toFixed(2)}"></i>`; }
    for (let i = 0; i < 22; i++) { const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 150; sp += `<i class="sp" style="--dx:${Math.cos(a) * d | 0}px;--dy:${Math.sin(a) * d | 0}px;--r:0deg"></i>`; }
    const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    W.innerHTML = `<div class="dim"></div><div class="st"><div class="ring"><i></i><i></i></div><div class="rays"></div><div class="halo"></div><div class="prays"></div>
<div class="egg"><div class="wb"><img src="${esc(o.egg)}" alt=""><img class="lit" src="${esc(o.egg)}" alt=""><svg viewBox="0 0 340 340">${CRACKS.map((d) => `<path d="${d}"/>`).join("")}</svg></div></div>
<div class="pc t" style="clip-path:${TOP}"><img src="${esc(o.egg)}" alt=""></div><div class="pc b" style="clip-path:${BOT}"><img src="${esc(o.egg)}" alt=""></div>
${sh}${sp}<div class="pet"><img src="${esc(o.pet)}" alt=""><img class="wh" src="${esc(o.pet)}" alt=""></div></div><div class="fl"></div>
<div class="cap"><div class="n">${esc(o.name)}</div>${o.sub ? `<div class="s">${esc(o.sub)}</div>` : ""}${o.html ? `<div class="pn">${o.html}</div><div class="bt">` : ""}<button type="button">${esc(o.btn || "OK")}</button>${o.html ? "</div>" : ""}</div><button class="x" type="button" aria-label="${esc(o.close || "✕")}">✕</button>${o.skip ? `<div class="skip">${esc(o.skip)}</div>` : ""}`;
    document.body.appendChild(W);
    const q = (s) => W.querySelector(s), qa = (s) => W.querySelectorAll(s);
    const egg = q(".egg"), wb = q(".wb"), lit = q(".lit"), halo = q(".halo"), rays = q(".rays"), paths = qa(".egg path");
    const T = [];
    const at = (ms, f) => T.push(setTimeout(f, ms));
    const an = (el, v) => { el.style.animation = "none"; void el.offsetWidth; el.style.animation = v; };
    const glow = (el, o2, k, dur) => { el.style.setProperty("--o", o2); el.style.setProperty("--k", k); an(el, `hfxGlow ${dur}s ease-out forwards`); };
    let shown = false, tShown = 0; // 01.12: performance.now, не Date.now — гра підправляє Date.now під час сервера (SKEW), і стрибок часу не має блокувати закриття
    function reveal(fast) {
      if (shown) return; shown = true;
      T.forEach(clearTimeout); T.length = 0;
      egg.style.opacity = "0"; egg.style.animation = "none";
      halo.style.opacity = rays.style.opacity = "0";
      if (!fast) {
        an(q(".fl"), "hfxFlash .6s ease-out forwards");
        an(q(".pc.t"), "hfxTop 1.05s cubic-bezier(.2,.7,.4,1) forwards");
        an(q(".pc.b"), "hfxBot .95s ease-in forwards");
        qa(".sh").forEach((e) => an(e, `hfxFly ${(0.9 + Math.random() * 0.5).toFixed(2)}s cubic-bezier(.15,.7,.4,1) forwards`));
        qa(".sp").forEach((e) => an(e, `hfxFly ${(0.6 + Math.random() * 0.7).toFixed(2)}s ${(Math.random() * 0.15).toFixed(2)}s ease-out forwards`));
        hp("heavy");
      }
      const pet = q(".pet");
      an(pet, `hfxPet ${fast ? 0.35 : 0.8}s ${fast ? 0 : 0.3}s cubic-bezier(.2,.9,.3,1.2) forwards${fast ? "" : ", hfxBob 3s 1.4s ease-in-out infinite"}`);
      an(q(".pet .wh"), `hfxOut ${fast ? 0.2 : 0.6}s ${fast ? 0 : 0.5}s ease-out forwards`);
      q(".prays").classList.add("on");
      an(q(".cap"), `hfxCap .45s ${fast ? 0.1 : 1}s ease-out forwards`); q(".cap").classList.add("on");
      if (o.html) W.classList.add("up");
      const sk = q(".skip"); if (sk) sk.remove();
      q(".x").classList.add("on"); tShown = performance.now();
    }
    // хронологія: поява → 3 похитування з тріщинами → дрижання й світло → розкол
    at(700, () => { an(wb, "hfxW1 .45s ease-in-out"); hp("light"); glow(halo, 0.25, 0.8, 0.5); });
    at(1350, () => { an(wb, "hfxW2 .55s ease-in-out"); hp("light"); an(paths[0], "hfxCrack .35s ease-out forwards"); glow(halo, 0.45, 0.95, 0.5); });
    at(2050, () => { an(wb, "hfxW3 .7s ease-in-out"); hp("medium"); an(paths[1], "hfxCrack .3s ease-out forwards"); an(paths[2], "hfxCrack .3s .15s ease-out forwards"); glow(halo, 0.65, 1.1, 0.6); glow(rays, 0.35, 1, 0.6); rays.style.animation += ", hfxSpin 10s linear infinite"; });
    at(2800, () => { an(wb, "hfxBuzz .07s linear infinite alternate"); hp("medium"); an(paths[3], "hfxCrack .45s ease-in forwards"); glow(lit, 0.85, 1, 0.55); glow(halo, 1, 1.3, 0.55); });
    at(3380, () => reveal(false));
    // правило гри: вікно закривається кнопкою, ✕ і тапом будь-де (після розкриття; 0,4 с запасу, щоб тап «пропустити» не закрив одразу)
    const close = () => { if (!W.isConnected) return; W.remove(); T.forEach(clearTimeout); o.onDone && o.onDone(); };
    // з панеллю (01.12) тап по панелі не закриває — її читають; кнопка з o.onBtn виконує дію після закриття
    W.addEventListener("click", (e) => {
      if (!shown) { reveal(true); return; }
      const btn = e.target.closest(".cap button");
      if (btn) { close(); if (o.onBtn) o.onBtn(); return; }
      if (e.target.closest(".x") || (performance.now() - tShown > 400 && !(o.html && e.target.closest(".pn, .n, .s, .bt")))) close();
    });
    return W;
  };
})();
