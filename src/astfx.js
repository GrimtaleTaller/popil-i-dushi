// 01.12 (Влад: гравець скував вічну й не помітив — був лише дрібний тост, зрозумів через пів години):
// 01.12 ввечері: корінь вікна — клас gtafx, не afx: у грі .st.afx — рядок властивостей речі, і стилі вікна (fixed, на весь екран, z 9100)
// після першого кування перекривали всю гру — тапи не проходили, поки гру не перезапустити.
// кування вічної на весь екран, як вилуплення Коронного яйця (hatchfx.js) — лише кодом, без відео й кредитів.
// window.astFx(o): o.from — картинка прадавньої речі, o.to — вічної (assets/items/<слот><n>_5|6.webp);
// o.win — вдалося чи ні; o.name, o.sub — підписи; o.html — панель характеристик (готовий HTML з game.js);
// o.btn — текст кнопки, o.onBtn() — дія кнопки (напр. «Надіти»; без неї кнопка просто закриває);
// o.skip — «тапни, щоб пропустити»; o.close — підпис ✕; o.haptic(kind); o.onDone() — після закриття; o.onGo(g) — кнопка панелі з data-afxgo="g" (02.12).
// o.c0 — колір рідкості, з якої кують (01.12: кування прадавнього — легендарний → прадавній; без нього — прадавній → вічний).
// Тап під час анімації — одразу до результату. Закривається ✕, кнопкою або тапом поза панеллю. Анімуються лише transform і opacity.
(function () {
  const CSS = `.gtafx{position:fixed;inset:0;z-index:9100;overflow:hidden;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;--S:min(56vw,32vh,230px);--top:max(18px,calc(env(safe-area-inset-top) + 12px))}
.gtafx .dim{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,#17262bfa 0,#06090bfd 64%);opacity:0;animation:afxIn .45s ease-out forwards}
.gtafx.fail .dim{background:radial-gradient(ellipse at 50% 42%,#2a1a1efa 0,#0b0708fd 64%)}
.gtafx .st{position:absolute;left:50%;top:50%;width:var(--S);height:var(--S);margin:calc(var(--S) / -2) 0 0 calc(var(--S) / -2);transition:transform .65s cubic-bezier(.3,.9,.3,1)}
.gtafx.up .st{transform:translateY(calc(var(--top) + var(--S) * .44 - 50vh)) scale(.88)}
.gtafx .ring{position:absolute;left:-14%;right:-14%;bottom:-20%;height:42%;transform:scaleY(.34);opacity:0;animation:afxIn .6s .2s ease-out forwards}
.gtafx .ring i{position:absolute;inset:0;border-radius:50%;border:3px dashed var(--c);box-shadow:0 0 20px var(--c),inset 0 0 20px var(--c);animation:afxSpin 9s linear infinite}
.gtafx .ring i+i{inset:13%;border-style:dotted;border-width:4px;animation-duration:6s;animation-direction:reverse;opacity:.8}
.gtafx .halo{position:absolute;inset:-34%;border-radius:50%;background:radial-gradient(circle,var(--c) 0,#0000 62%);opacity:0;transform:scale(.6)}
.gtafx .rays{position:absolute;inset:-60%;border-radius:50%;background:repeating-conic-gradient(from 0deg,var(--g) 0deg 5deg,#0000 5deg 22deg);-webkit-mask:radial-gradient(circle,#000 18%,#0000 66%);mask:radial-gradient(circle,#000 18%,#0000 66%);opacity:0}
.gtafx .prays{position:absolute;inset:-52%;border-radius:50%;background:repeating-conic-gradient(var(--g) 0deg 7deg,#0000 7deg 24deg);-webkit-mask:radial-gradient(circle,#000 10%,#0000 64%);mask:radial-gradient(circle,#000 10%,#0000 64%);opacity:0}
.gtafx .prays.on{animation:afxIn .6s forwards,afxSpin 14s linear infinite}
.gtafx .wv{position:absolute;inset:6%;border-radius:50%;border:3px solid #fff;box-shadow:0 0 16px var(--c),inset 0 0 16px var(--c);opacity:0}
.gtafx .it{position:absolute;inset:6%}
.gtafx .it img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
.gtafx .it.a{opacity:0;animation:afxDrop .55s .15s cubic-bezier(.2,1.4,.45,1) forwards}
.gtafx .it.a .wb{position:absolute;inset:0}
.gtafx .it .lit{opacity:0;filter:brightness(2.6) saturate(.5)}
.gtafx .it.b{opacity:0;transform:scale(.25)}
.gtafx .it.b .wh{filter:brightness(0) invert(1) drop-shadow(0 0 14px var(--g))}
.gtafx svg.crk{position:absolute;inset:6%;width:88%;height:88%;overflow:visible;pointer-events:none}
.gtafx svg.crk path{fill:none;stroke:#ffb08a;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 4px #ff4d3d) drop-shadow(0 0 8px #ff4d3d);stroke-dasharray:160;stroke-dashoffset:160}
.gtafx .sp{position:absolute;left:50%;top:50%;width:7px;height:7px;margin:-3px 0 0 -3px;border-radius:50%;background:#fff6d8;box-shadow:0 0 8px var(--c),0 0 16px var(--c);opacity:0}
.gtafx .fl{position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,#fffbe8 0,var(--g) 32%,#0000 72%);opacity:0;pointer-events:none}
.gtafx.fail .fl{background:radial-gradient(circle at 50% 42%,#ffd2c2 0,#ff4d3d 30%,#0000 70%)}
.gtafx .smk{position:absolute;inset:-10%;border-radius:50%;background:radial-gradient(circle,#ff4d3d55 0,#3a101400 66%);opacity:0}
.gtafx .cap{position:absolute;left:0;right:0;top:calc(var(--top) + var(--S) * .88 + 12px);bottom:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:0 14px max(10px,env(safe-area-inset-bottom));text-align:center;opacity:0;transform:translateY(18px);pointer-events:none;user-select:text;-webkit-user-select:text}
.gtafx .cap.on{pointer-events:auto}
.gtafx .cap .n{font-size:23px;font-weight:800;color:#fff;text-shadow:0 0 14px var(--g),0 2px 0 #000;line-height:1.2}
.gtafx.fail .cap .n{text-shadow:0 0 14px #ff4d3d,0 2px 0 #000}
.gtafx .cap .s{margin-top:4px;font-size:14px;color:var(--g);font-weight:700;letter-spacing:.03em}
.gtafx.fail .cap .s{color:#ff8f7d}
.gtafx .cap .pn{margin:12px auto 0;max-width:420px;text-align:left}
.gtafx .cap .bt{position:sticky;bottom:0;padding:14px 0 4px;background:linear-gradient(#06090b00,#06090b 38%)}
.gtafx.fail .cap .bt{background:linear-gradient(#0b070800,#0b0708 38%)}
.gtafx .cap button.go{display:block;margin:0 auto;min-width:210px;min-height:46px;padding:12px 22px;border:0;border-radius:12px;font:inherit;font-weight:800;font-size:16px;color:#14090b;background:linear-gradient(180deg,#fff6f0,var(--g));box-shadow:0 0 18px var(--g);cursor:pointer}
.gtafx.fail .cap button.go{color:#1b1206;background:linear-gradient(180deg,#ffe7a0,#e7b54a);box-shadow:0 0 14px #e7b54a88}
.gtafx .x{position:absolute;right:12px;top:max(12px,env(safe-area-inset-top));width:34px;height:34px;border:0;border-radius:50%;background:#b3262b;color:#fff;font:800 16px/34px system-ui,sans-serif;padding:0;box-shadow:0 2px 8px #0008;opacity:0;pointer-events:none;z-index:2}
.gtafx .x.on{pointer-events:auto;animation:afxIn .3s forwards}
.gtafx .skip{position:absolute;left:0;right:0;bottom:max(22px,env(safe-area-inset-bottom));text-align:center;font-size:12px;color:#fff9;opacity:0;animation:afxIn .4s 1s forwards}
@keyframes afxIn{to{opacity:1}}
@keyframes afxSpin{to{rotate:360deg}}
@keyframes afxDrop{0%{opacity:0;transform:translateY(-30%) scale(.7)}100%{opacity:1;transform:none}}
@keyframes afxHit{0%{transform:none}18%{transform:translateY(5%) scale(1.06,.9)}45%{transform:translateY(-2%) scale(.97,1.04)}100%{transform:none}}
@keyframes afxWave{0%{opacity:.95;transform:scale(.55)}100%{opacity:0;transform:scale(1.5)}}
@keyframes afxBuzz{0%{transform:translate(0,0) scale(1.04)}25%{transform:translate(-3px,1px) scale(1.06)}50%{transform:translate(3px,-1px) scale(1.07)}75%{transform:translate(-2px,-2px) scale(1.08)}100%{transform:translate(2px,2px) scale(1.09)}}
@keyframes afxShake{0%,100%{transform:none}20%{transform:translateX(-6px) rotate(-3deg)}40%{transform:translateX(6px) rotate(3deg)}60%{transform:translateX(-4px) rotate(-2deg)}80%{transform:translateX(3px)}}
@keyframes afxGlow{to{opacity:var(--o,1);transform:scale(var(--k,1))}}
@keyframes afxFlash{0%{opacity:0}12%{opacity:.85}100%{opacity:0}}
@keyframes afxFly{0%{opacity:1;transform:translate(0,0) scale(var(--s,1))}65%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(var(--s,1))}}
@keyframes afxBurst{0%{opacity:1;transform:scale(1.12)}100%{opacity:0;transform:scale(1.5)}}
@keyframes afxPop{0%{opacity:0;transform:scale(.25)}55%{opacity:1;transform:scale(1.14)}78%{transform:scale(.96)}100%{opacity:1;transform:scale(1)}}
@keyframes afxOut{to{opacity:0}}
@keyframes afxCrack{to{stroke-dashoffset:0}}
@keyframes afxCap{to{opacity:1;transform:none}}
@keyframes afxBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3%)}}
@media (prefers-reduced-motion:reduce){.gtafx *{animation-duration:.01s!important;animation-delay:0s!important;transition-duration:.01s!important}}`;
  // тріщини невдачі (у системі 100×100 картинки речі)
  const CRK = ["M50 8 L56 26 L45 38 L58 52 L47 66 L55 84 L50 96", "M56 26 L72 30 L80 22", "M45 38 L30 42 L22 36", "M58 52 L74 60 L82 74", "M47 66 L30 72 L24 84"];
  let css = false;
  window.astFx = function (o) {
    o = o || {};
    if (!css) { const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); css = true; }
    const win = !!o.win, hp = (k) => { try { o.haptic && o.haptic(k); } catch (_) { /* не критично */ } };
    const W = document.createElement("div");
    W.className = "gtafx " + (win ? "win" : "fail");
    W.style.setProperty("--g", o.glow || "#3fd0d4"); // колір вічної
    const c0 = o.c0 || "#e8455a", c1 = o.glow || "#3fd0d4";
    const mix = (t) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const a = h(c0), b = h(c1); return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
    W.style.setProperty("--c", c0); // спершу — колір рідкості, з якої кують; з ударами переходить у нову
    const sparks = (n, up) => { let h = ""; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 130; h += `<i class="sp" style="--dx:${Math.cos(a) * d | 0}px;--dy:${(up ? Math.sin(a) * d : Math.abs(Math.sin(a)) * d * 0.7 + 50) | 0}px;--s:${(0.6 + Math.random() * 0.8).toFixed(2)}"></i>`; } return h; };
    const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    W.innerHTML = `<div class="dim"></div><div class="st"><div class="ring"><i></i><i></i></div><div class="rays"></div><div class="halo"></div><div class="prays"></div><div class="smk"></div>
<div class="wv"></div><div class="it a"><div class="wb"><img src="${esc(o.from)}" alt=""><img class="lit" src="${esc(o.from)}" alt=""></div></div>
<svg class="crk" viewBox="0 0 100 100">${win ? "" : CRK.map((d) => `<path d="${d}"/>`).join("")}</svg>
<div class="hs">${sparks(10, 1)}</div><div class="hs">${sparks(12, 1)}</div><div class="hs">${sparks(14, 1)}</div><div class="bs">${sparks(22, win)}</div>
${win ? `<div class="it b"><img src="${esc(o.to)}" alt=""><img class="wh" src="${esc(o.to)}" alt=""></div>` : ""}</div><div class="fl"></div>
<div class="cap"><div class="n">${esc(o.name)}</div>${o.sub ? `<div class="s">${esc(o.sub)}</div>` : ""}<div class="pn">${o.html || ""}</div><div class="bt"><button class="go" type="button">${esc(o.btn || "OK")}</button></div></div>
<button class="x" type="button" aria-label="${esc(o.close || "✕")}">✕</button>${o.skip ? `<div class="skip">${esc(o.skip)}</div>` : ""}`;
    document.body.appendChild(W);
    const q = (s) => W.querySelector(s), qa = (s) => W.querySelectorAll(s);
    const itA = q(".it.a"), wb = q(".wb"), lit = q(".it.a .lit"), halo = q(".halo"), rays = q(".rays"), wv = q(".wv"), hs = qa(".hs");
    const T = [], at = (ms, f) => T.push(setTimeout(f, ms));
    const an = (el, v) => { if (!el) return; el.style.animation = "none"; void el.offsetWidth; el.style.animation = v; };
    const glow = (el, o2, k, dur) => { el.style.setProperty("--o", o2); el.style.setProperty("--k", k); an(el, `afxGlow ${dur}s ease-out forwards`); };
    // удар молота: річ стискається, хвиля, сніп іскор
    const hit = (i, kind) => { an(wb, "afxHit .38s cubic-bezier(.2,.8,.3,1)"); an(wv, "afxWave .55s ease-out forwards"); hs[i].querySelectorAll(".sp").forEach((e) => an(e, `afxFly ${(0.45 + Math.random() * 0.4).toFixed(2)}s ease-out forwards`)); hp(kind); };
    let shown = false, tShown = 0; // 01.12: performance.now, не Date.now — гра підправляє Date.now під час сервера (SKEW), і стрибок часу не має блокувати закриття
    function reveal(fast) {
      if (shown) return; shown = true;
      T.forEach(clearTimeout); T.length = 0;
      W.style.setProperty("--c", win ? (o.glow || "#3fd0d4") : "#ff4d3d");
      an(wb, "none"); lit.style.animation = "none"; lit.style.opacity = "0";
      halo.style.animation = rays.style.animation = "none"; halo.style.opacity = rays.style.opacity = "0";
      if (win) {
        if (!fast) { an(q(".fl"), "afxFlash .6s ease-out forwards"); an(itA, "afxBurst .5s ease-out forwards"); q(".bs").querySelectorAll(".sp").forEach((e) => an(e, `afxFly ${(0.6 + Math.random() * 0.7).toFixed(2)}s ${(Math.random() * 0.15).toFixed(2)}s ease-out forwards`)); hp("heavy"); }
        else { itA.style.animation = "none"; itA.style.opacity = "0"; }
        an(q(".it.b"), `afxPop ${fast ? 0.35 : 0.8}s ${fast ? 0 : 0.25}s cubic-bezier(.2,.9,.3,1.2) forwards${fast ? "" : ", afxBob 3s 1.4s ease-in-out infinite"}`);
        an(q(".it.b .wh"), `afxOut ${fast ? 0.2 : 0.6}s ${fast ? 0 : 0.45}s ease-out forwards`);
        q(".prays").classList.add("on");
      } else {
        itA.style.animation = "none"; itA.style.opacity = "1";
        if (!fast) { an(q(".fl"), "afxFlash .5s ease-out forwards"); an(wb, "afxShake .5s ease-in-out"); q(".bs").querySelectorAll(".sp").forEach((e) => an(e, `afxFly ${(0.7 + Math.random() * 0.6).toFixed(2)}s ease-in forwards`)); hp("medium"); }
        qa("svg.crk path").forEach((p, i) => an(p, `afxCrack ${fast ? 0.01 : 0.3}s ${fast ? 0 : (i ? 0.12 + i * 0.05 : 0)}s ease-out forwards`));
        an(q(".smk"), "afxIn .6s ease-out forwards");
        an(q("svg.crk"), `afxOut .7s ${fast ? 0.5 : 1.3}s ease-in forwards`); // тріщини гаснуть: річ ціла, лишилась прадавньою
      }
      W.classList.add("up");
      const cap = q(".cap"); an(cap, `afxCap .45s ${fast ? 0.15 : win ? 0.9 : 0.6}s ease-out forwards`); cap.classList.add("on");
      const sk = q(".skip"); if (sk) sk.remove();
      q(".x").classList.add("on"); tShown = performance.now();
    }
    // хронологія: поява → 3 удари (колір переходить з прадавньої у вічну) → дрижання й світло → вічна (або тріщини)
    at(750, () => { hit(0, "light"); W.style.setProperty("--c", mix(0.3)); glow(halo, 0.3, 0.85, 0.5); });
    at(1400, () => { hit(1, "light"); W.style.setProperty("--c", mix(0.6)); glow(halo, 0.5, 1, 0.5); glow(rays, 0.25, 1, 0.5); rays.style.animation += ", afxSpin 10s linear infinite"; });
    at(2050, () => { hit(2, "medium"); W.style.setProperty("--c", mix(0.88)); glow(halo, 0.7, 1.15, 0.5); glow(rays, 0.4, 1, 0.5); rays.style.animation += ", afxSpin 10s linear infinite"; });
    at(2650, () => { an(wb, "afxBuzz .07s linear infinite alternate"); hp("medium"); glow(lit, 0.85, 1, 0.5); glow(halo, 1, 1.3, 0.5); });
    at(3250, () => reveal(false));
    const close = () => { if (!W.isConnected) return; W.remove(); T.forEach(clearTimeout); o.onDone && o.onDone(); };
    q(".cap .go").onclick = (e) => { e.stopPropagation(); close(); if (o.onBtn) o.onBtn(); };
    q(".x").onclick = (e) => { e.stopPropagation(); close(); };
    // 02.12: кнопки в панелі з data-afxgo (напр. «⚒ Перекувати») — закрити вікно й передати вибір у гру (o.onGo)
    qa("[data-afxgo]").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); if (!shown) { reveal(true); return; } close(); if (o.onGo) o.onGo(b.dataset.afxgo); }; });
    // правило гри: вікно закривається ✕ і тапом поза панеллю (0,4 с запасу, щоб тап «пропустити» не закрив одразу)
    W.addEventListener("click", (e) => {
      if (!shown) { reveal(true); return; }
      if (performance.now() - tShown > 400 && !e.target.closest(".pn, .n, .s, .bt")) close();
    });
    return W;
  };
})();
