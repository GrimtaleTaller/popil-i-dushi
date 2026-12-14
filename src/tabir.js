// Табір героя з класом (14.12.2026, гілка «Перенести карту табору на переродження»; макет https://claude.ai/artifact/GhSoTYmhgRDCKnpaUGQTj5).
// Лише для героя з класом (G.cls) і коли сервер віддає V.clsOn. Табір — головний екран: будівлі відкривають ті самі вікна, що й картка в Профілі.
// «Бій» ховає табір (фарм як був), кнопка ⛺ на екрані бою повертає. Без болота: у перероджених його немає.
(function(){
 const X={
  uk:{tb_cl:'✦ Клас {l}',tb_forge_cls:'Кузня класу',tb_gate:'Брама Вирію',tb_gate_s:'землі Вирію · фарм',tb_raid:'Курганний Князь',tb_raid_s:'рейд · 3–5',tb_clan:'Клан',tb_clan_s:'твій клан',tb_noclan:'без клану',tb_arena:'Арена Вирію',tb_forge:'Кузня',tb_market:'Ринок',tb_market_s:'класові речі',tb_craft:'Ремесла',tb_daily:'Денна активність',tb_dng:'Підземелля',tb_pet:'Вежа Дресирувальника',tb_pet_s:'твої улюбленці',tb_top:'Рейтинги',tb_book:'Книга вмінь',tb_bld:'Збірка',tb_first:'Перші кроки',tb_fight:'у бій',tb_chat:'Чат',tb_camp:'Табір',tb_battle:'Бій',tb_hero:'Герой',tb_back:'Табір',tb_bag:'Сумка',tb_bagn:'нових',tb_va:'Арена Вирію',tb_zv:'Звірі',tb_bagc:'предметів'},
  ru:{tb_cl:'✦ Класс {l}',tb_forge_cls:'Кузница класса',tb_gate:'Врата Вирия',tb_gate_s:'земли Вирия · фарм',tb_raid:'Курганный Князь',tb_raid_s:'рейд · 3–5',tb_clan:'Клан',tb_clan_s:'твой клан',tb_noclan:'без клана',tb_arena:'Арена Вирия',tb_forge:'Кузница',tb_market:'Рынок',tb_market_s:'классовые вещи',tb_craft:'Ремёсла',tb_daily:'Дневная активность',tb_dng:'Подземелья',tb_pet:'Башня Дрессировщика',tb_pet_s:'твои питомцы',tb_top:'Рейтинги',tb_book:'Книга умений',tb_bld:'Сборка',tb_first:'Первые шаги',tb_fight:'в бой',tb_chat:'Чат',tb_camp:'Лагерь',tb_battle:'Бой',tb_hero:'Герой',tb_back:'Лагерь',tb_bag:'Сумка',tb_bagn:'новых',tb_va:'Арена Вирия',tb_zv:'Звери',tb_bagc:'предметов'},
  en:{tb_cl:'✦ Class {l}',tb_forge_cls:'Class Forge',tb_gate:'Vyrii Gate',tb_gate_s:'Vyrii lands · farm',tb_raid:'Barrow Prince',tb_raid_s:'raid · 3–5',tb_clan:'Clan',tb_clan_s:'your clan',tb_noclan:'no clan',tb_arena:'Vyrii Arena',tb_forge:'Forge',tb_market:'Market',tb_market_s:'class items',tb_craft:'Crafts',tb_daily:'Daily activity',tb_dng:'Dungeons',tb_pet:'Tamer\'s Tower',tb_pet_s:'your pets',tb_top:'Rankings',tb_book:'Skill Book',tb_bld:'Build',tb_first:'First steps',tb_fight:'to battle',tb_chat:'Chat',tb_camp:'Camp',tb_battle:'Battle',tb_hero:'Hero',tb_back:'Camp',tb_bag:'Bag',tb_bagn:'new',tb_va:'Viriy Arena',tb_zv:'Beasts',tb_bagc:'items'}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k]);
})();
(function(){
 const gt=()=>window.__gt,T=(k,o)=>gt().T(k,o),esc=s=>gt().esc(s);
 let hidden=0,built=0,lastK='',heroMode=0,vaTok=0;
 const on=()=>{const g=gt();if(!g)return false;const V0=g.V(),G0=g.G();return !!(V0&&V0.clsOn&&G0&&G0.cls)};
 const css=`#tabir{position:fixed;left:0;right:0;bottom:0;z-index:12;display:none;flex-direction:column;background:#0b090d;color:#ece6ef;font-family:inherit;max-width:520px;margin:0 auto}
#tabir.on{display:flex}
#tabir .tbm{position:relative;flex:1;overflow-x:hidden;overflow-y:auto;scrollbar-width:none}#tabir .tbm::-webkit-scrollbar{display:none}
/* 14.12 (Влад: «на ПК все трохи поз'їжало»): карта не стискається нижче 640px — у низькому вікні прокручується, будівлі не налазять */
#tabir .tbi{position:relative;height:100%;min-height:calc(640px * var(--tbk,1))}
#tabir .tbi>.b{transform:scale(var(--tbk,1));transform-origin:50% 0}
#tabir .tbi>.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.42;pointer-events:none}
#tabir .tbi>.sh{position:absolute;inset:0;background:radial-gradient(60% 40% at 50% 45%,#3a221a66,#0b090dd9 80%),radial-gradient(55% 22% at 50% 0%,#6a3fc055,transparent 75%);pointer-events:none}
#tabir .ln{position:absolute;left:50%;width:2px;margin-left:-1px;pointer-events:none}
#tabir .b{position:absolute;width:31%;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;background:none;border:0;padding:0;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#tabir .b img{width:58px;height:58px;object-fit:contain;filter:drop-shadow(0 8px 10px #000c);transition:transform .12s}
#tabir .b:active img{transform:scale(.93)}
#tabir .b .p{padding:2px 8px;border-radius:8px;background:#120f14e6;box-shadow:inset 0 0 0 1px #e2b97a55;color:#f5d9a6;font-size:11.5px;line-height:15px;font-weight:700;white-space:nowrap}
#tabir .b .n{font-size:10px;line-height:12px;color:#cfc6d6;white-space:nowrap}
#tabir .b.v .p{box-shadow:inset 0 0 0 1px #b48cff;color:#e6d6ff}
#tabir .b.v .n{color:#d9c2ff}
#tabir .b .pen svg{display:block}
#tabir .bd{position:absolute;top:0;left:calc(50% + 14px);min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:#c0563a;color:#fff;font-size:10.5px;font-weight:700;line-height:18px}
#tabir .bd.v{background:#7b4fd6}
#tabir .hero img{width:auto;height:128px;filter:drop-shadow(0 0 2px var(--cc)) drop-shadow(0 0 10px var(--cc)) drop-shadow(0 10px 14px #000)}
#tabir .hero .p{background:#3a1d10ee;box-shadow:inset 0 0 0 1px var(--cc);color:#ffe1c4}
#tabir .chat{position:absolute;right:10px;bottom:10px;display:flex;align-items:center;gap:8px;height:44px;padding:0 6px 0 14px;border-radius:22px;border:0;background:#1d1922f2;box-shadow:inset 0 0 0 1px #e2b97a66,0 6px 14px #000a;color:#f5d9a6;font:inherit;font-size:12.5px;font-weight:700}
#tabir .chat{flex-direction:row!important;width:auto!important;white-space:nowrap;margin:0}
#tabir .chat i{width:34px;height:34px;border-radius:17px;background:#2a1d2e;display:flex;align-items:center;justify-content:center;font-style:normal}
#tabir .tbn{height:62px;flex:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:#120f14;border-top:1px solid #ffffff14;padding-bottom:var(--tg-safe-bottom,0px)}
#tabir .tbn button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:none;border:0;color:#e6dcec;font:inherit;font-size:11.5px;font-weight:700;opacity:1}
#tabir .tbn button img{width:30px;height:30px;object-fit:contain;filter:brightness(1.35) drop-shadow(0 2px 3px #000a);background:none}
#tabir .tbn button.on{color:#ffd88a;text-shadow:0 0 8px #e2b97a99}
#tabir .tbn button.on img{filter:brightness(1.5) drop-shadow(0 0 6px #e2b97acc)}
#tbBack{position:fixed;left:10px;bottom:calc(14px + var(--tg-safe-bottom,0px));z-index:11;display:none;align-items:center;gap:6px;height:38px;padding:0 12px 0 6px;border-radius:19px;border:0;background:#1d1922f2;box-shadow:inset 0 0 0 1px #e2b97a88,0 6px 14px #000a;color:#f5d9a6;font:inherit;font-size:12.5px;font-weight:700}
#tbBack img{width:28px;height:28px;object-fit:contain}
#tbBack.on{display:flex}
body.hs-open #tbBack{display:none}
body.tbopen #p-hero{visibility:hidden}
body.tbon .tabs{display:none!important}
body.tbnf #scene,body.tbnf #arena{display:none!important}
body.tbon:not(.tbhv) #p-hero{visibility:hidden}
body.tbon #scene,body.tbon #arena{display:none!important}
#tbBag{display:flex;align-items:center;gap:10px;width:100%;margin:8px 0 10px;padding:8px 12px;border-radius:14px;border:1px solid #3a3042;background:linear-gradient(180deg,#1d1724,#141018);color:#e6dcec;text-align:left;cursor:pointer;box-sizing:border-box}
#tbBag img{width:46px;height:46px;object-fit:contain;filter:drop-shadow(0 2px 4px #000a)}
#tbBag .t{flex:1;display:flex;flex-direction:column;line-height:1.2}
#tbBag b{font-size:16px;color:#f5d9a6}#tbBag small{font-size:12px;color:#9d93a6}
#tbBag i{font-style:normal;background:#d33;color:#fff;border-radius:9px;padding:2px 8px;font-size:12px;font-weight:700}
#tbBag em{font-style:normal;font-size:22px;color:#e2b97a}
#tbBag.nw{border-color:#e2b97a88;box-shadow:0 0 12px #e2b97a33}
body:not(.tbhv) #tbBag{display:none!important}
.modal.tbhold{display:grid!important;pointer-events:none}.modal.tbhold,.modal.tbhold .mbox,.modal.tbnoanim,.modal.tbnoanim .mbox{animation:none!important}
body.tbpa #subtabs{display:none!important}
#tbPa{margin:8px 10px 6px}
.tbvat{display:flex;gap:4px;margin:0 40px 10px 0;padding:4px;border-radius:12px;background:#141018;border:1px solid #3a3042}.tbvat button{flex:1;min-height:40px;border:0;border-radius:9px;background:transparent;color:#9d93a6;font-weight:700;font-size:13px}.tbvat button.on{background:#2a2113;color:#f5d9a6;box-shadow:inset 0 0 0 1px #6b5a2a}
#tabir .tbd{position:absolute;top:0;left:calc(50% + 16px);min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:#e0484e;color:#fff;font-size:11px;font-weight:800;line-height:18px;text-align:center;box-shadow:0 0 0 2px #120c10;pointer-events:none}#tabir .tbn .tbd{top:4px;left:calc(50% + 10px)}
body.tbback{padding-bottom:calc(64px + var(--tg-safe-bottom,0px))!important}
#tbShop{display:none}body.tbon #tbShop{display:grid}#tbCls{display:none}body.tbon #tbCls{display:block}body.tbon .top{padding-bottom:46px!important}body.tbon .top .xpbar{bottom:25px!important}
#tbCls{position:absolute;left:8px;right:8px;bottom:5px;height:16px;border-radius:8px;overflow:hidden;background:#1f1630;box-shadow:inset 0 0 0 1px #b48cff66}#tbCls i{position:absolute;left:0;top:0;bottom:0;display:block;background:linear-gradient(90deg,#7b4fd6,#b48cff);box-shadow:0 0 8px #b48cff88}#tbCls span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000;white-space:nowrap}
#tbHb{display:flex;flex-direction:column;gap:3px;flex:none}#tbHb .chatbtn{width:34px;height:34px;border-radius:9px;font-size:17px;margin:0}body.tbon #wcBtn{display:none!important}#tbHb .chatbtn b{top:-5px;right:-6px;min-width:15px;height:15px;font-size:9.5px;line-height:15px}

#tabir .hero .n{white-space:normal;max-width:100%}
@media (max-width:370px){#tabir .b .p{font-size:10.5px;padding:2px 6px}#tabir .b[data-tb=pet] .p{font-size:9.5px;padding:2px 4px}#tabir .b .n{font-size:9.5px}}
.tbfp{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.tbfp button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border-radius:12px;border:0;background:#1d1922;box-shadow:inset 0 0 0 1px #e2b97a55;color:#f5d9a6;font:inherit;font-weight:700;font-size:13px}.tbfp button:first-child{box-shadow:inset 0 0 0 1.5px #b48cff;color:#e6d6ff}.tbfp img{width:44px;height:44px;object-fit:contain}
#tabir .b[data-tb=pet] .p{font-size:10.5px;padding:2px 5px}
body.tbon #p-prof .card:has(#clsGate),body.tbon #p-prof .card:has(#clsForge){display:none}`;
 const B=(id,x,y,img,lab,sub,o={})=>`<button class="b${o.v?' v':''}${o.cls?' '+o.cls:''}" data-tb="${id}" style="left:${x}%;top:${y}%${o.st?';'+o.st:''}">${o.html||`<img src="${img}" alt=""${o.is?` style="${o.is}"`:''}>`}${o.bd?`<span class="bd${o.v?' v':''}">${o.bd}</span>`:''}<span class="p">${lab}</span>${sub?`<span class="n">${sub}</span>`:''}</button>`;
 const CC={knight:'#e8913b',mage:'#ef6a2e',necro:'#35d0a8',archer:'#f0a43a',healer:'#e0434f'};
 function html(){
  const g=gt(),V0=g.V(),G0=g.G(),C=G0.cls,v=V0.clsV||{},pen=V0.pen;
  const land=v.lands&&v.lands.find(x=>x.cur);
  const pn=pen&&pen[0]&&window.penSvg?`<span class="pen">${(()=>{let x=window.penSvg(pen[0],pen[1],44);if(pen[2]>=1&&pen[2]<=5&&window.raceIns)x=window.raceIns(x,pen[2],44);return x})() /* 14.12 (Влад): корона/вінець гонки кланів, як у клані */}</span>`:`<img src="assets/clan/castle.webp?v=1" alt="">`;
  const cn=(g.T('cls_'+C.c+(C.s==='f'?'_f':'')));
  const fs=window.fsOpen?B('first',2,85,'assets/cls/pf/lantern_t.webp?v=1',T('tb_first'),'',{st:'width:31%',is:'width:48px;height:48px'}):'';
  return `<div class="tbm"><div class="tbi"><img class="bg" src="assets/bg1.webp?v=1" alt=""><div class="sh"></div>
   <div class="ln" style="top:12%;height:12%;background:repeating-linear-gradient(180deg,#b48cffaa 0 6px,transparent 6px 14px)"></div>
   <div class="ln" style="top:47%;bottom:6%;background:repeating-linear-gradient(180deg,#e2b97a44 0 6px,transparent 6px 14px)"></div>
   ${B('gate',34.5,1,'assets/vir/brama.webp?v=1',T('tb_gate'),land?esc(g.T('land_'+land.k)):T('tb_gate_s'),{v:1,is:'width:70px;height:70px;filter:drop-shadow(0 0 12px #b48cffaa) drop-shadow(0 8px 10px #000c)'})}
   ${B('raid',68,1,'assets/vir/knyaz.webp?v=1',T('tb_raid'),T('tb_raid_s'),{v:1,is:'width:48px;height:48px;border-radius:50%;object-fit:cover;object-position:top;background:#2a1640;box-shadow:0 0 0 2px #b48cff'})}
   ${B('clan',1,13,'',pen&&pen[0]?esc(pen[0]):T('tb_clan'),pen&&pen[0]?T('tb_clan_s'):T('tb_noclan'),{html:pn})}
   ${B('arena',68,17,'assets/vir/arena.webp?v=1',T('tb_arena'),'',{v:1,is:'width:66px;height:66px'})}
   ${B('forge',1,33,'assets/clan/forge.webp?v=1',T('tb_forge'),'')}
   <button class="b hero" data-tb="fight" style="left:30%;top:25%;width:40%;--cc:${CC[C.c]||'#e8913b'}"><img src="${(()=>{try{const G0=window.__gt.G();/* 14.12 (Влад): герой табору — малюнок класу в надітому скіні (cls.js clsSkImg), без скіна — базовий класу; старий портрет скіна не брати */if(typeof clsSkImg==='function')return clsSkImg(C.c,C.s,G0&&G0.sk&&G0.sk.on)}catch(e){}return `assets/cls/${C.c}_${C.s==='f'?'f':'m'}.webp`})()}" alt=""><span class="p">${esc(cn)} · ${T('tb_fight')}</span><span class="n">${land?esc(g.T('land_'+land.k))+' · ':''}${g.T('cls_lvl',{l:C.l||0})}</span></button>
   ${B('market',68,34.5,'assets/hero/market.webp?v=1',T('tb_market'),T('tb_market_s'))}
   ${B('craft',1,50,'assets/res/m2.webp?v=1',T('tb_craft'),'',{v:1})}
   ${B('daily',34.5,57,'assets/res/chest3.webp?v=1',T('tb_daily'),'')}
   ${B('dng',68,53.5,'assets/dng/dng.webp?v=1',T('tb_dng'),'',{is:'border-radius:50%'})}
   ${B('pet',0,67,'assets/res/tmk.webp?v=1',T('tb_pet'),T('tb_pet_s'),{st:'width:36%'})}
   ${B('book',34.5,74,'assets/res/scroll.webp?v=1',T('tb_book'),'',{v:1,is:'width:46px;height:46px'})}
   ${B('top',68,70,'assets/hero/top.webp?v=1',T('tb_top'),'')}
   ${fs}
   <button class="chat" data-tb="chat"><span>${T('tb_chat')}</span><i>💬</i></button></div>
  </div>
  <div class="tbn"><button class="on" data-tb="camp"><img src="assets/clan/castle.webp?v=1" alt="">${T('tb_camp')}</button><button data-tb="fight"><img src="assets/clan/barracks.webp?v=1" alt="">${T('tb_battle')}</button><button data-tb="hero"><img src="${(()=>{try{if(typeof clsSkImg==='function')return clsSkImg(C.c,C.s,G0.sk&&G0.sk.on)}catch(e){}return `assets/cls/${C.c}_${C.s==='f'?'f':'m'}.webp`})()}" alt="" style="width:34px;height:34px;object-fit:cover;object-position:50% 8%">${T('tb_hero')}</button></div>`;
 }
 const tabClick=t=>{const b=document.querySelector('.tabs button[data-t="'+t+'"]');if(b)b.click();setTimeout(()=>tick(),30)};

 // Кузня з табору (Влад 14.12): одне вікно-вибір — Кузня класу, далі старі екрани Ресурси/Камені/Руни без переходу через Бій
 function forgePick(){const g=gt();const L=[['cls','assets/clan/forge.webp?v=1',T('tb_forge_cls')],['res','assets/forge/res.webp?v=1',T('sub_res')],['gem','assets/forge/gem.webp?v=1',T('sub_gem')],['ench','assets/forge/ench.webp?v=1',T('sub_ench')]];
  g.modal(`<h3>${T('tb_forge')}</h3><div class="tbfp">${L.map(([k,i,l])=>`<button data-fp="${k}"><img src="${i}" alt="">${l}</button>`).join('')}</div>`,null,null,()=>{document.querySelectorAll('.tbfp [data-fp]').forEach(b=>b.onclick=()=>{const k=b.dataset.fp;try{g.closeTop()}catch(e){}
   if(k==='cls'){setTimeout(()=>window.clsForgeOpen&&window.clsForgeOpen(),60);return}
   hide();tabClick('forge');setTimeout(()=>{const x=document.querySelector('#subtabs button[data-s="'+k+'"]');if(x)x.click()},80)})},'tbForge')}
 const top0=()=>{const f=()=>{try{window.scrollTo(0,0);document.documentElement.scrollTop=0;document.body.scrollTop=0}catch(e){}};f();setTimeout(f,0);setTimeout(f,120);setTimeout(f,400)};

 // Вежа Дресирувальника (Влад 14.12: «Арену вихованців не знайти»): вибір — Улюбленці або Арена звірів (спільна для всіх)
 // вкладки в Арені Вирію: «Арена Вирію» | «🐾 Звірі» (спільна Арена звірів, старий екран parena)
 function vaTabs(){const box=document.getElementById('mbox');if(!box||box.__tbva)return;box.__tbva=1;
  const put=()=>{if(!on()||box.querySelector('.tbvat'))return;const h=box.querySelector(':scope h3');if(!h||h.textContent.trim()!==String(T('va_t')).trim())return;
   const d=document.createElement('div');d.className='tbvat';d.innerHTML='<button class="on" type="button">'+esc(T('tb_va'))+'</button><button type="button" data-z="1">🐾 '+esc(T('tb_zv'))+'</button>';
   h.before(d);d.querySelector('[data-z]').onclick=()=>{const g=gt();vaTok++;try{g.haptic&&g.haptic()}catch(e){}try{g.closeTop()}catch(e){}hide();g.openTab&&g.openTab('parena')}};
  put();new MutationObserver(put).observe(box,{childList:true,subtree:true})}
 // 14.12 (Влад): Арена звірів для героя з класом — без старих вкладок «Бої / Бос сервера», зверху вкладки Арени Вирію
 function paBar(on){let b=document.getElementById('tbPa');if(!on){if(b)b.style.display='none';return}
  if(!b){const st=document.getElementById('subtabs');if(!st)return;b=document.createElement('div');b.id='tbPa';b.className='tbvat';b.innerHTML='<button type="button" data-va="1">'+esc(T('tb_va'))+'</button><button class="on" type="button">🐾 '+esc(T('tb_zv'))+'</button>';st.after(b);
   b.querySelector('[data-va]').onclick=()=>{const g=gt();try{g.haptic&&g.haptic()}catch(e){}if(!window.vaOpen){show();return}const tk=++vaTok;window.vaOpen();vaTabs();/* 14.12 (Влад: «досі перекидає в табір»): вікно Арени з'являється з анімацією, тож табір під ним видно; тепер під Ареною лишається поточна сторінка, а табір — лише коли Арену закрили */let seen=0,n=0;const t=setInterval(()=>{const m=document.getElementById('modal'),sh=!!(m&&m.classList.contains('show'));if(tk!==vaTok||++n>2400){clearInterval(t);return}if(sh)seen=1;else if(seen){clearInterval(t);show()}else if(n>80){clearInterval(t);show()}},50)}}
  b.style.display=''}
 function petPick(){const g=gt();const L=[['pet','assets/res/tmk.webp?v=1',T('tb_pet_s')],['parena','assets/hero/top.webp?v=1',T('sub_parena')]];
  g.modal(`<h3>${T('tb_pet')}</h3><div class="tbfp">${L.map(([k,i,l])=>`<button data-pp="${k}"><img src="${i}" alt="">${l}</button>`).join('')}</div>`,null,null,()=>{document.querySelectorAll('.tbfp [data-pp]').forEach(b=>b.onclick=()=>{const k=b.dataset.pp;try{g.closeTop()}catch(e){}
   if(k==='pet'){g.openTab&&g.openTab('pet');return}
   hide();g.openTab&&g.openTab('parena');setTimeout(()=>tick(),30)})},'tbPet')}
 function act(k){top0();const g=gt();try{g.haptic('light')}catch(e){}
  const W=window;
  switch(k){
   case 'gate':return W.gateOpen&&W.gateOpen();
   case 'raid':return W.rdOpen&&W.rdOpen();
   case 'arena':if(W.vaOpen){W.vaOpen();vaTabs()}return; /* 14.12 (Влад «На арену став»): Арена звірів — вкладка «Звірі» в Арені Вирію */
   case 'forge':return W.clsForgeOpen?W.clsForgeOpen():forgePick(); // 14.12 (Влад: «незрозуміле й непотрібне вікно»): одразу Кузня класу, камені/руни/розбір — вкладками всередині
   case 'craft':return W.pfOpen&&W.pfOpen();
   case 'book':return W.bkOpen&&W.bkOpen();
   case 'first':return W.fsOpen&&W.fsOpen();
   case 'market':return g.openTab&&g.openTab('market');
   case 'pet':return g.openTab&&g.openTab('pet'); /* 14.12 (Влад «Хіба ми сюди погодили арену звірів?»): Вежа — одразу улюбленці */
   case 'top':return g.openTab&&g.openTab('top');
   case 'hero':heroMode=1;hide();return tabClick('hero'); /* 14.12 (Влад): «Герой» — екран героя з речами, не сумка */
   case 'shop':hide();return tabClick('shop');
   case 'chat':{const w=document.getElementById('wcBtn');if(w)return w.click();hide();return tabClick('clan')}
   case 'clan':hide();return tabClick('clan');
   case 'daily':hide();return tabClick('quest');
   case 'dng':hide();if(g.openTab)return g.openTab('dng');return tabClick('dng'); /* 14.12 (Влад): Підземелля — окремий екран 5 підземель ремесел (game.js pfDngList) */
   case 'fight':heroMode=0;if(W.vmapOpen&&W.vmapOpen()!==false)return; /* 14.12: у героя з класом «Бій» — мапа землі Вирію (vmap.js), старого екрана фарму немає */hide();return tabClick('hero');
  }
 }
 // 14.12 (Влад: «Як тепер вдягати кращі речі?»): на екрані «Герой» — кнопка сумки (там «Одягти» на кращих речах), лічильник нових речей
 function bagBtn(on){let b=document.getElementById('tbBag');const p=document.getElementById('p-hero');if(!on){if(b)b.style.display='none';return}if(!p)return;
  if(!b){b=document.createElement('button');b.id='tbBag';b.type='button';b.onclick=()=>{try{const g=window.__gt;g.haptic&&g.haptic();heroMode=1;g.openTab&&g.openTab('bag')}catch(e){}}}
  /* 14.12 (Влад: «сумка виглядає ніяково»): як на дошці Geroi — плитка під слотами, мальований значок assets/hero/bag.webp */
  const sl=p.querySelector(':scope>.slots');if(sl){if(b.previousElementSibling!==sl)sl.after(b)}else if(b.parentNode!==p)p.prepend(b);
  const nb=document.getElementById('newb'),n=nb&&nb.style.display!=='none'?(+nb.textContent||0):0;let c=0;try{const G=window.__gt.G();c=(G.inv||[]).length}catch(e){}
  const h='<img src="assets/hero/bag.webp" alt=""><span class="t"><b>'+T('tb_bag')+'</b><small>'+c+' '+T('tb_bagc')+'</small></span>'+(n?'<i>'+n+' '+T('tb_bagn')+'</i>':'')+'<em>›</em>';if(b.innerHTML!==h)b.innerHTML=h;b.classList.toggle('nw',!!n);b.style.display=''}
 function place(){const el=document.getElementById('tabir');if(!el)return;const t=document.querySelector('.top');const y=t?Math.max(0,t.getBoundingClientRect().bottom):0;el.style.top=y+'px';/* 14.12 (Влад: «Книга вмінь обрізана», Перших кроків не видно): карта вміщається у висоту — будівлі зменшуються (до 0,7), прокрутка лише в дуже низькому вікні */const m=el.querySelector('.tbm');if(m){const h=m.clientHeight||0,k=h?Math.max(.7,Math.min(1,h/640)):1;if(el.style.getPropertyValue('--tbk')!==String(k))el.style.setProperty('--tbk',String(k))}}
 function build(){if(built)return;built=1;
  /* 14.12 (Влад): ✕ на екрані, відкритому з табору (улюбленці тощо), — назад у табір, а не на попередню вкладку старого меню */
  document.addEventListener('click',e=>{const x=e.target&&e.target.closest&&e.target.closest('#hsX');if(!x||!hidden||!on())return;e.stopImmediatePropagation();e.preventDefault();try{tabClick('hero')}catch(err){}show()},true);const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
  const el=document.createElement('div');el.id='tabir';document.body.appendChild(el);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-tb]');if(b)act(b.dataset.tb)});
  const bk=document.createElement('button');bk.id='tbBack';bk.type='button';bk.innerHTML=`<img src="assets/clan/castle.webp?v=1" alt=""><span></span>`;bk.onclick=()=>{try{gt().haptic('light')}catch(e){}show()};document.body.appendChild(bk);
  window.addEventListener('resize',place)}
 function paint(){const el=document.getElementById('tabir');if(!el)return;const g=gt(),V0=g.V(),G0=g.G();
  const k=JSON.stringify([G0.cls,V0.pen,V0.clsV&&V0.clsV.lands,g.lang&&g.lang(),!!window.fsOpen]);if(k===lastK)return;lastK=k;el.innerHTML=html()}
 let lastT=null;const curT=()=>{const p=document.querySelector('.pane.act');if(p&&p.id)return p.id.slice(2);const b=document.querySelector('.tabs button.act');return b?b.dataset.t:null};
 function show(){top0();hidden=0;lastT=curT();tick()}
 function hide(){hidden=1;tick()}
 function shopBtn(){const w=document.getElementById('wcBtn'),cur=document.querySelector('.top .cur');if(!w||!cur)return;
  let hb=document.getElementById('tbHb');if(!hb){hb=document.createElement('div');hb.id='tbHb';cur.before(hb)}
  if(w.parentNode!==hb)hb.appendChild(w);
  let b=document.getElementById('tbShop');if(!b){b=document.createElement('button');b.type='button';b.id='tbShop';b.className='chatbtn';b.setAttribute('aria-label','💎');b.textContent='💎';b.onclick=e=>{e.stopPropagation();try{gt().haptic('light')}catch(x){}hide();tabClick('shop')}}
  if(b.parentNode!==hb)hb.appendChild(b)}
 function clsHdr(){const g=gt(),G0=g.G(),V0=g.V(),C=G0&&G0.cls;if(!C)return;const top=document.querySelector('.top');if(!top)return;
  let e=document.getElementById('tbCls');if(!e){e=document.createElement('div');e.id='tbCls';e.innerHTML='<i></i><span></span>';top.appendChild(e)}
  const v=V0&&V0.clsV||{},pct=v.need?Math.min(100,Math.floor((v.xp||0)/v.need*100)):100;
  const tx='✦ '+g.T('cls_'+C.c+(C.s==='f'?'_f':''))+' '+(C.l||0)+' · ' /* 14.12 (Влад): назва класу, а не «Клас» */+(v.need?g.fmt(Math.floor(v.xp||0))+' / '+g.fmt(v.need)+' · '+pct+'%':g.T('cls_max'));
  if(e.lastChild.textContent!==tx)e.lastChild.textContent=tx;e.firstChild.style.width=pct+'%'}

 // позначки «є що забрати» (Влад 14.12): ті самі, що в старому меню — Завдання/пропуск (#qb), чат клану, нові речі, Перші кроки
 function dots(){const el=document.getElementById('tabir');if(!el)return;
  const vis=e=>!!(e&&e.style.display!=='none'&&e.textContent.trim());
  const qb=document.getElementById('qb'),nb=document.getElementById('newb'),cb=document.querySelector('.tabs button[data-t="clan"] .cbadge');
  let fsn=0;try{fsn=window.fsReady&&window.fsV?fsReady(fsV()):0}catch(e){}
  const M={daily:vis(qb)?'!':'',clan:vis(cb)?cb.textContent:'',first:fsn?String(fsn):'',hero:vis(nb)?nb.textContent:''};
  for(const k in M){el.querySelectorAll('[data-tb="'+k+'"]').forEach(b=>{let d=b.querySelector(':scope>.tbd');if(!M[k]){if(d)d.remove();return}if(!d){d=document.createElement('span');d.className='tbd';b.appendChild(d)}if(d.textContent!==M[k])d.textContent=M[k]})}}
 function tick(){
  {const t=curT();if(lastT===null)lastT=t;else if(t!==lastT){lastT=t;if(!hidden&&on())hidden=1}}
  /* 14.12 (Влад: «на долю секунди старе головне вікно»): стара головна (вкладка hero не з табору) у героя з класом не показується — одразу табір */
  if(hidden&&!heroMode&&curT()==='hero'&&on()){hidden=0;top0()}
  if(!on()){document.body.classList.remove('tbon','tbopen','tbback','tbnf');{const e=document.getElementById('tbCls');if(e)e.remove()}const el=document.getElementById('tabir');if(el)el.classList.remove('on');const b=document.getElementById('tbBack');if(b)b.classList.remove('on');return}
  build();shopBtn();clsHdr();place();paint();dots();document.body.classList.add('tbon');
  document.getElementById('tabir').classList.toggle('on',!hidden);document.body.classList.toggle('tbopen',!hidden);
  const bk=document.getElementById('tbBack');bk.classList.toggle('on',!!hidden);document.body.classList.toggle('tbback',!!hidden);document.body.classList.toggle('tbnf',!!hidden&&(curT()!=='hero'||heroMode));{const pa=!!hidden&&curT()==='parena';document.body.classList.toggle('tbpa',pa);paBar(pa)}{const hv=!!hidden&&heroMode&&curT()==='hero';document.body.classList.toggle('tbhv',hv);bagBtn(hv)}bk.querySelector('span').textContent=T('tb_back');
 }
 window.tabirShow=show;window.tabirHide=hide;
 setInterval(tick,1500);setTimeout(tick,300);
 /* 14.12 (Влад: «з магазину арени назад на арену знову блимає табір»): загально для всіх переходів вікно → вікно —
    якщо вікно закрила кнопка всередині нього (не ✕, не «OK», не тап поза вікном), тримаємо його на екрані до 700 мс, поки відкриється наступне */
 {let lastIn=0,hold=null;document.addEventListener('pointerdown',e=>{const t=e.target;const m=document.getElementById('modal');lastIn=!!(m&&m.classList.contains('show')&&t&&t.closest&&t.closest('#mbox')&&!t.closest('#mcl,#mok'))?Date.now():0},true);
  const go=()=>{const m=document.getElementById('modal');if(!m)return setTimeout(go,500);let was=m.classList.contains('show');
   new MutationObserver(()=>{const sh=m.classList.contains('show');if(sh){if(hold){clearTimeout(hold);hold=null;m.classList.remove('tbhold');m.classList.add('tbnoanim');setTimeout(()=>m.classList.remove('tbnoanim'),450)}}else if(was&&on()&&Date.now()-lastIn<1500){m.classList.add('tbhold');clearTimeout(hold);hold=setTimeout(()=>{hold=null;m.classList.remove('tbhold')},700)}was=sh}).observe(m,{attributes:true,attributeFilter:['class']})};go()}
 /* перемикання сторінок старого меню — tick одразу, а не через 1,5 с (без кадрів старого вигляду) */
 {let q=0;const kick=()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;try{tick()}catch(e){}})};const ob=new MutationObserver(rs=>{for(const r of rs){const t=r.target;if(t&&t.classList&&(t.classList.contains('pane')||(r.type==='childList'&&t.querySelector&&t.querySelector(':scope>.pane')))){kick();return}}});const go=()=>{const p=document.querySelector('.pane');if(!p||!p.parentNode)return setTimeout(go,500);ob.observe(p.parentNode,{attributes:true,attributeFilter:['class'],subtree:true,childList:true})};go()}
})();
