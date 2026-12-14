// Активності для перероджених (13.12.2026): «Перші кроки у Вирії», Тиждень першопрохідця, Книга першопрохідця, наставник, «Перший загін».
// Видно лише коли сервер віддає V.fsV (first.ts, перемикач FS.on). Підключається після cls.js: загортає його функції, cls.js не міняє.
(function(){
 const X={
  uk:{t:{fs_r_rare:'💎{n} рідкісне',fs_go:'Перейти',fs_back:'Табір',fs_prog:'Пройдено кроків: {n} / {t}',fs_all:'Усі 10 кроків',fs_btn:'🧭 Перші кроки',fs_t:'🧭 Перші кроки у Вирії',fs_tab_s:'Кроки',fs_tab_w:'Тиждень',fs_tab_b:'Книга',fs_claim:'Забрати',fs_got:'✓',
   fs_h:'Спробуй усе нове Вирію. Кроки — у будь-якому порядку, за кожен — нагорода, за всі — титул «Перероджений».',fs_done:'Усі кроки: {r}',
   fs_s_cls:'Обрати клас',fs_s_gate:'Обрати землю в Брамі Вирію',fs_s_kill:'Перемогти {n} монстрів Вирію',fs_s_book:'Вивчити вміння в Книзі вмінь',fs_s_prof:'Обрати ремесло',fs_s_dig:'{n} походи в підземелля ремесел',fs_s_craft:'Зробити виріб на Верстаті',fs_s_va:'Бій на Арені Вирію',fs_s_forge:'Крок кування в Кузні класу',fs_s_raidwin:'Перемогти рейдового боса загоном',
   fs_w_h:'7 днів від вибору класу. Щодня — нова тема й завдання з подвійною нагородою (×{m}).',fs_w_day:'День {d}',fs_w_off:'Тиждень першопрохідця минув. Завдання лишились у «Кроках» і «Книзі».',fs_w_left:'ще {h} год',
   fs_w_raidwin:'Рейд: перемогти {n} рейд. боса',fs_w_dig:'Ремесла: {n} походів у підземелля',fs_w_va:'Арена Вирію: {n} бої',fs_w_craft:'Верстат: {n} вироби',fs_w_kill:'Полювання: {n} монстрів',fs_w_market:'Ринок: купити чи виставити річ',
   fs_b_h:'Печатка — за перше «спробував» кожної новинки. Нагороди на {a} печатках, за всі — титул «Першопрохідець».',fs_b_n:'Печаток: {n} / {t}',fs_b_at:'{n} печаток',
   fs_k_cls:'Клас',fs_k_gate:'Брама',fs_k_kill100:'100 монстрів',fs_k_book:'Уміння',fs_k_tab:'Закладка Книги',fs_k_build:'Збірка',fs_k_prof:'Ремесло',fs_k_dig:'Підземелля',fs_k_craft:'Верстат',fs_k_collect:'Забрати виріб',fs_k_use:'Ужити виріб',fs_k_gem:'Камінь у гніздо',fs_k_forge:'Кузня',fs_k_swap:'Обмін 4→1',fs_k_va:'Арена',fs_k_vawin:'Перемога на Арені',fs_k_raidlead:'Зібрати загін',fs_k_raid:'Рейд',fs_k_raidwin:'Перемога над босом',fs_k_market:'Ринок',
   fs_r_souls:'🔥{n}',fs_r_lt:'🏮{n}',fs_r_res:'⛏️{n} сировини',fs_r_title:'титул «{t}»',fs_ok:'Нагорода: {r}',fs_fp:'⚔️ Перший загін: {r}',fs_ready:'🧭 Є нагорода в «Перших кроках»',
   ttl_reborn:'Перероджений',ttl_pioneer:'Першопрохідець',pf_tt_reborn_h:'усі «Перші кроки у Вирії»',pf_tt_pioneer_h:'усі печатки Книги першопрохідця',
   fs_tip_ok:'Зрозуміло',fs_tip_t:'🧙 Наставник',
   fs_tip_brama:'Брама Вирію — тут обираєш, у якій землі фармити. Монстри підлаштовуються під твою силу; легша земля швидша, важча дає більше досвіду класу. Досвід класу — лише онлайн.',
   fs_tip_book:'Книга вмінь — дерево твого класу: 3 гілки по 7 умінь. Аркуші падають з монстрів, підземель і босів. 4 слоти бою: 3 уміння й ульта. Є 3 закладки під різні збірки.',
   fs_tip_forge:'Кузня класу — річ іде сходинками T4 → T8, камені й зірки лишаються. Потрібні жертва (класова T4 або 2 T3), сировина ремесел і Іскри. Тут же — обмін 4 чужі речі → 1 своя.',
   fs_tip_bench:'Ремесла — обери одне з п\'яти назавжди. Ліхтар веде в підземелля по сировину (10 на день, копляться до 30). На Верстаті з сировини роблять камені, зілля, тиглі й руни.',
   fs_tip_va:'Арена Вирію — бої класів на характеристиках і вміннях. Суперники близької Сили, рейтинг з 1000 щотижня. Б\'єшся сам: тисни вміння вчасно, ухиляйся й перебивай — без натискань герой лише б\'є звичайними ударами.',
   fs_tip_raid:'Рейдовий бос — збери загін з друзів чи клану (3–5 героїв). Бос під силу загону. Перша перемога новачка дає всім бонус «Перший загін».',
   fs_tip_fs:'Тут три речі: «Кроки» знайомлять з усім новим, «Тиждень» дає подвійну нагороду щодня 7 днів, «Книга» збирає печатки. Нагороди — Іскри, Ліхтарі й сировина.'}},
  ru:{t:{fs_r_rare:'💎{n} редкое',fs_go:'Перейти',fs_back:'Лагерь',fs_prog:'Пройдено шагов: {n} / {t}',fs_all:'Все 10 шагов',fs_btn:'🧭 Первые шаги',fs_t:'🧭 Первые шаги в Вирии',fs_tab_s:'Шаги',fs_tab_w:'Неделя',fs_tab_b:'Книга',fs_claim:'Забрать',fs_got:'✓',
   fs_h:'Попробуй всё новое Вирия. Шаги — в любом порядке, за каждый — награда, за все — титул «Перерождённый».',fs_done:'Все шаги: {r}',
   fs_s_cls:'Выбрать класс',fs_s_gate:'Выбрать землю во Вратах Вирия',fs_s_kill:'Победить {n} монстров Вирия',fs_s_book:'Изучить умение в Книге умений',fs_s_prof:'Выбрать ремесло',fs_s_dig:'{n} похода в подземелья ремёсел',fs_s_craft:'Сделать изделие на Верстаке',fs_s_va:'Бой на Арене Вирия',fs_s_forge:'Шаг ковки в Кузне класса',fs_s_raidwin:'Победить рейдового босса отрядом',
   fs_w_h:'7 дней с выбора класса. Каждый день — новая тема и задание с двойной наградой (×{m}).',fs_w_day:'День {d}',fs_w_off:'Неделя первопроходца прошла. Задания остались в «Шагах» и «Книге».',fs_w_left:'ещё {h} ч',
   fs_w_raidwin:'Рейд: победить {n} рейд. босса',fs_w_dig:'Ремёсла: {n} походов',fs_w_va:'Арена Вирия: {n} боя',fs_w_craft:'Верстак: {n} изделия',fs_w_kill:'Охота: {n} монстров',fs_w_market:'Рынок: купить или выставить вещь',
   fs_b_h:'Печать — за первое «попробовал» каждой новинки. Награды на {a} печатях, за все — титул «Первопроходец».',fs_b_n:'Печатей: {n} / {t}',fs_b_at:'{n} печатей',
   fs_k_cls:'Класс',fs_k_gate:'Врата',fs_k_kill100:'100 монстров',fs_k_book:'Умение',fs_k_tab:'Закладка Книги',fs_k_build:'Сборка',fs_k_prof:'Ремесло',fs_k_dig:'Подземелье',fs_k_craft:'Верстак',fs_k_collect:'Забрать изделие',fs_k_use:'Применить изделие',fs_k_gem:'Камень в гнездо',fs_k_forge:'Кузня',fs_k_swap:'Обмен 4→1',fs_k_va:'Арена',fs_k_vawin:'Победа на Арене',fs_k_raidlead:'Собрать отряд',fs_k_raid:'Рейд',fs_k_raidwin:'Победа над боссом',fs_k_market:'Рынок',
   fs_r_souls:'🔥{n}',fs_r_lt:'🏮{n}',fs_r_res:'⛏️{n} сырья',fs_r_title:'титул «{t}»',fs_ok:'Награда: {r}',fs_fp:'⚔️ Первый отряд: {r}',fs_ready:'🧭 Есть награда в «Первых шагах»',
   ttl_reborn:'Перерождённый',ttl_pioneer:'Первопроходец',pf_tt_reborn_h:'все «Первые шаги в Вирии»',pf_tt_pioneer_h:'все печати Книги первопроходца',
   fs_tip_ok:'Понятно',fs_tip_t:'🧙 Наставник',
   fs_tip_brama:'Врата Вирия — здесь выбираешь, в какой земле фармить. Монстры подстраиваются под твою силу; лёгкая земля быстрее, тяжёлая даёт больше опыта класса. Опыт класса — только онлайн.',
   fs_tip_book:'Книга умений — дерево твоего класса: 3 ветки по 7 умений. Листы падают с монстров, подземелий и боссов. 4 слота боя: 3 умения и ульта. Есть 3 закладки под разные сборки.',
   fs_tip_forge:'Кузня класса — вещь идёт ступенями T4 → T8, камни и звёзды остаются. Нужны жертва (классовая T4 или 2 T3), сырьё ремёсел и Искры. Здесь же — обмен 4 чужие вещи → 1 своя.',
   fs_tip_bench:'Ремёсла — выбери одно из пяти навсегда. Фонарь ведёт в подземелье за сырьём (10 в день, копятся до 30). На Верстаке из сырья делают камни, зелья, тигли и руны.',
   fs_tip_va:'Арена Вирия — бои классов на характеристиках и умениях. Соперники близкой Силы, рейтинг с 1000 каждую неделю. Бьёшься сам: жми умения вовремя, уклоняйся и сбивай — без нажатий герой бьёт только обычными ударами.',
   fs_tip_raid:'Рейдовый босс — собери отряд из друзей или клана (3–5 героев). Босс под силу отряда. Первая победа новичка даёт всем бонус «Первый отряд».',
   fs_tip_fs:'Здесь три вещи: «Шаги» знакомят со всем новым, «Неделя» даёт двойную награду каждый день 7 дней, «Книга» собирает печати. Награды — Искры, Фонари и сырьё.'}},
  en:{t:{fs_r_rare:'💎{n} rare',fs_go:'Go',fs_back:'Camp',fs_prog:'Steps done: {n} / {t}',fs_all:'All 10 steps',fs_btn:'🧭 First steps',fs_t:'🧭 First steps in Vyrii',fs_tab_s:'Steps',fs_tab_w:'Week',fs_tab_b:'Book',fs_claim:'Claim',fs_got:'✓',
   fs_h:'Try everything new in Vyrii. Steps in any order, a reward for each, the title “Reborn” for all.',fs_done:'All steps: {r}',
   fs_s_cls:'Choose a class',fs_s_gate:'Pick a land at the Vyrii Gate',fs_s_kill:'Defeat {n} Vyrii monsters',fs_s_book:'Learn a skill in the Skill Book',fs_s_prof:'Choose a craft',fs_s_dig:'{n} runs into craft dungeons',fs_s_craft:'Make an item at the Workbench',fs_s_va:'Fight in the Vyrii Arena',fs_s_forge:'Forge a step in the Class Forge',fs_s_raidwin:'Beat a raid boss with a party',
   fs_w_h:'7 days from choosing a class. A new theme each day with a double reward (×{m}).',fs_w_day:'Day {d}',fs_w_off:'Pioneer week is over. Steps and the Book are still open.',fs_w_left:'{h} h left',
   fs_w_raidwin:'Raid: beat {n} raid boss(es)',fs_w_dig:'Crafts: {n} dungeon runs',fs_w_va:'Vyrii Arena: {n} fights',fs_w_craft:'Workbench: {n} items',fs_w_kill:'Hunt: {n} monsters',fs_w_market:'Market: buy or list an item',
   fs_b_h:'A seal for the first try of each new thing. Rewards at {a} seals, the title “Pioneer” for all.',fs_b_n:'Seals: {n} / {t}',fs_b_at:'{n} seals',
   fs_k_cls:'Class',fs_k_gate:'Gate',fs_k_kill100:'100 monsters',fs_k_book:'Skill',fs_k_tab:'Book tab',fs_k_build:'Build',fs_k_prof:'Craft',fs_k_dig:'Dungeon',fs_k_craft:'Workbench',fs_k_collect:'Collect item',fs_k_use:'Use item',fs_k_gem:'Socket a jewel',fs_k_forge:'Forge',fs_k_swap:'Swap 4→1',fs_k_va:'Arena',fs_k_vawin:'Arena win',fs_k_raidlead:'Gather a party',fs_k_raid:'Raid',fs_k_raidwin:'Boss win',fs_k_market:'Market',
   fs_r_souls:'🔥{n}',fs_r_lt:'🏮{n}',fs_r_res:'⛏️{n} materials',fs_r_title:'title “{t}”',fs_ok:'Reward: {r}',fs_fp:'⚔️ First party: {r}',fs_ready:'🧭 A reward is waiting in First steps',
   ttl_reborn:'Reborn',ttl_pioneer:'Pioneer',pf_tt_reborn_h:'all First steps in Vyrii',pf_tt_pioneer_h:'all seals of the Pioneer Book',
   fs_tip_ok:'Got it',fs_tip_t:'🧙 Mentor',
   fs_tip_brama:'The Vyrii Gate — choose the land you farm in. Monsters scale to your power; an easier land is faster, a harder one gives more class XP. Class XP is online only.',
   fs_tip_book:'The Skill Book — your class tree: 3 branches of 7 skills. Pages drop from monsters, dungeons and bosses. 4 fight slots: 3 skills and an ultimate. 3 tabs for different builds.',
   fs_tip_forge:'The Class Forge — items climb T4 → T8, jewels and stars stay. You need a sacrifice (class T4 or 2 T3), craft materials and Embers. Also here: swap 4 foreign items → 1 of yours.',
   fs_tip_bench:'Crafts — pick one of five for good. A Lantern takes you into a dungeon for materials (10 a day, up to 30). The Workbench turns materials into jewels, potions, crucibles and runes.',
   fs_tip_va:'The Vyrii Arena — class fights on stats and skills. Rivals of similar Power, rating from 1000 every week. You fight yourself: tap skills in time, dodge and interrupt — without taps your hero only does basic attacks.',
   fs_tip_raid:'Raid boss — gather a party of friends or clanmates (3–5 heroes). The boss matches the party. A newcomer\'s first win gives everyone the First party bonus.',
   fs_tip_fs:'Three things here: Steps show you everything new, the Week gives a double reward daily for 7 days, the Book collects seals. Rewards are Embers, Lanterns and materials.'}},
 };
 X.es={t:X.en.t};
 for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k].t);
 const E={fs_off:{uk:'Перші кроки ще не відкриті',ru:'Первые шаги ещё не открыты',en:'First steps are not open yet'},fs_got:{uk:'Нагороду вже забрано',ru:'Награда уже забрана',en:'Already claimed'},fs_not:{uk:'Ще не виконано',ru:'Ещё не выполнено',en:'Not done yet'},bad:{uk:'Сервер на мить недоступний — спробуй ще раз',ru:'Сервер на миг недоступен — попробуй ещё раз',en:'Server briefly unavailable — try again',es:'Servidor no disponible por un momento — inténtalo de nuevo'}};
 for(const e in E)for(const k of ['uk','ru','en','es'])if(window.I18N&&I18N[k]&&I18N[k].err)I18N[k].err[e]=E[e][k]||E[e].en;
})();

const FSU={tab:'s'};
function fsV(){return V&&V.fsV}
function fsRew(r){if(!r)return '';const a=[];if(r.souls)a.push(gT('fs_r_souls',{n:gFmt(r.souls)}));if(r.lt)a.push(gT('fs_r_lt',{n:r.lt}));if(r.res)a.push(gT('fs_r_res',{n:r.res}));if(r.rare)a.push(gT('fs_r_rare',{n:r.rare}));if(r.title)a.push(gT('fs_r_title',{t:gT('ttl_'+r.title)}));return a.join(' · ')}
function fsMul(r,m){const o={};for(const k in r)o[k]=typeof r[k]==='number'?r[k]*m:r[k];return o}
// скільки нагород чекає (значок на кнопці)
function fsReady(v){if(!v)return 0;let n=v.steps.filter(s=>!s.got&&s.have>=s.n).length;if(!v.doneGot&&v.steps.every(s=>s.got))n++;n+=v.wd.filter(d=>!v.wc.includes(d)).length;const h=Object.keys(v.book.have).length;n+=v.book.at.filter((a,i)=>h>=a&&!v.book.got.includes(i)).length;return n}
const FS_BTN=`<div class="row" style="margin:4px 0 0"><button class="btn pri" id="fsBtn" style="width:100%"></button></div>`;
function fsBtnTxt(){const n=fsReady(fsV());return `<img src="assets/cls/pf/lantern_t.webp?v=1" alt="" style="width:22px;height:22px;vertical-align:-5px;margin-right:4px">`+gT('fs_btn').replace(/^🧭\s*/,'')+(n?` <b style="background:#e8455a;border-radius:9px;padding:0 6px">${n}</b>`:'')}
// 14.12 (Влад): не маленьке вікно, а повний екран як «Щоденні»: картки зі значком, рядок тексту, смужка, «Забрати» / «Перейти»; пояснення — під «?»
// 14.12 (Влад): замість емодзі — арт гри (будівлі табору, досягнення, ремесла, ресурси)
const FS_IC={gate:'vir/brama',kill:'ach/kills',kill100:'ach/kills',book:'ach/coll',tab:'res/scroll',build:'forge/ench',prof:'cls/pf/chisel',dig:'ach/dng',craft:'cls/pf/bench',collect:'cls/pf/ingot',use:'cls/pf/p_life',gem:'cls/pf/socket_gem',forge:'clan/forge',swap:'cls/pf/rune_prop',va:'vir/arena',vawin:'ach/arena',raidlead:'clan/barracks',raid:'vir/knyaz',raidwin:'ach/bosses',market:'hero/market',all:'hero/top',m0:'res/chest1',m1:'res/chest2',m2:'res/chest3',m3:'hero/top'};
function fsIc(k,sz,gray){const C=G&&G.cls,src=k==='cls'&&C?`assets/cls/${C.c}_${C.s==='f'?'f':'m'}.webp`:`assets/${FS_IC[k]||'hero/top'}.webp?v=1`;return `<img src="${src}" alt="" style="width:${sz||40}px;height:${sz||40}px;object-fit:contain;vertical-align:middle;filter:drop-shadow(0 2px 3px #000)${gray?' grayscale(1) brightness(.6)':''}">`}
// нагорода значками гри (у тостах лишаються короткі тексти — тост не показує картинок)
function fsRewH(r){if(!r)return '';const im=(f,n)=>`<span style="white-space:nowrap"><img src="assets/${f}.webp?v=1" alt="" style="width:16px;height:16px;object-fit:contain;vertical-align:-3px;margin-right:2px">${n}</span>`,a=[];
 if(r.souls)a.push(im('res/souls',gFmt(r.souls)));if(r.lt)a.push(im('cls/pf/lantern_t',r.lt));if(r.res){const P=V&&V.pfV,raw={smith:'ore',jewel:'rough',alch:'herb',tamer:'hide',rune:'silver'}[P&&P.p]||'ore';a.push(im('cls/res/'+raw,r.res))}if(r.rare){const P=V&&V.pfV,x={smith:'meteor',jewel:'starcrystal',alch:'fern',tamer:'heart',rune:'tablet'}[P&&P.p]||'meteor';a.push(im('cls/pf/'+x,r.rare))}if(r.title)a.push(gT('fs_r_title',{t:gT('ttl_'+r.title)}));return a.join(' · ')}
const FS_GO={gate:'gateOpen',book:'bkOpen',prof:'pfOpen',dig:'pfOpen',craft:'pfOpen',va:'vaOpen',forge:'clsForgeOpen',raidwin:'rdOpen'};
function fsRow(ic,txt,have,n,rew,state,attr,go){const pct=Math.min(100,Math.floor(have/n*100)),ok=state==='got';
 const b=ok?'<div style="font-size:22px;padding:0 8px;color:#56c271;font-weight:700">✓</div>':state==='ready'?`<button class="btn pri" ${attr} style="padding:8px 12px;white-space:nowrap">${gT('fs_claim')}</button>`:go&&window[go]?`<button class="btn" data-fgo="${go}" style="padding:8px 10px;white-space:nowrap">${gT('fs_go')} ›</button>`:'';
 return `<div class="item" style="border-left-color:${ok?'#56c271':state==='ready'?'#f2c14e':'#3a3340'};opacity:${ok?0.6:1}"><div class="ic" style="display:grid;place-items:center">${ic}</div><div class="info" style="flex:1;min-width:0"><div class="nm" style="white-space:normal">${txt}</div><div class="bar"><i style="width:${pct}%;background:${ok?'#56c271':'#f2c14e'}"></i></div><div class="sub">${gFmt(Math.min(have,n))}/${gFmt(n)} · ${rew}</div></div>${b}</div>`}
function fsDraw(){const box=g$('fsScr'),v=fsV();if(!box||!v)return;const T=FSU.tab;let h='',help='';
 if(T==='s'){help=gT('fs_h');const all=v.steps.every(s=>s.got),dn=v.steps.filter(s=>s.got).length;
  h=`<div class="card" style="text-align:center;margin-bottom:8px"><b>${gT('fs_prog',{n:dn,t:v.steps.length})}</b><div class="bar" style="margin:6px 0"><i style="width:${dn/v.steps.length*100}%;background:#f2c14e"></i></div><small class="hint">${fsRewH(v.done)}</small></div>`;
  h+=v.steps.map(s=>fsRow(fsIc(s.k,44),gT('fs_s_'+s.k,{n:s.n}),s.have,s.n,fsRewH(s.r),s.got?'got':s.have>=s.n?'ready':'',`data-fs="${s.k}"`,FS_GO[s.k])).join('');
  h+=fsRow(fsIc('all',44),gT('fs_all'),dn,v.steps.length,fsRewH(v.done),v.doneGot?'got':all?'ready':'','data-fs="*"')}
 else if(T==='w'){help=gT('fs_w_h',{m:2});
  if(!v.week)h+=`<p class="hint" style="text-align:center">${gT('fs_w_off')}</p>`;
  h+=v.days.map((d,i)=>{const cur=v.week&&v.week.i===i,have=v.wd.includes(i)?d.n:cur?v.week.have:0,st=v.wc.includes(i)?'got':v.wd.includes(i)?'ready':'';
   const left=cur?` <small style="color:var(--gold)">${gT('fs_w_left',{h:Math.max(0,Math.ceil((v.week.end-Date.now())/36e5))})}</small>`:'',lock=!cur&&!v.wd.includes(i)&&v.week&&i>v.week.i;
   const row=fsRow(fsIc(d.k,44,lock),`<b>${gT('fs_w_day',{d:i+1})}</b> · ${gT('fs_w_'+d.k,{n:d.n})}${left}`,have,d.n,fsRewH(fsMul(v.week?v.week.r:{souls:150,lt:1},v.week?v.week.mul:2))+' · ×2',st,`data-fw="${i}"`,cur?FS_GO[d.k]:null);
   return cur?`<div style="box-shadow:0 0 0 2px #c9a24b;border-radius:12px;margin-bottom:7px">${row.replace('margin-bottom:7px','')}</div>`:lock?`<div style="opacity:.55">${row}</div>`:row}).join('')}
 else{help=gT('fs_b_h',{a:v.book.at.join('/')});const have=v.book.have,n=Object.keys(have).length;
  h=`<div class="card" style="text-align:center;margin-bottom:8px"><b>${gT('fs_b_n',{n,t:v.book.seals.length})}</b><div class="bar" style="margin:6px 0"><i style="width:${n/v.book.seals.length*100}%;background:#f2c14e"></i></div></div>`;
  h+=`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px">`+v.book.seals.map(k=>`<div style="text-align:center;padding:8px 2px;border-radius:12px;border:1px solid ${have[k]?'#c9a24b':'#3a3340'};background:${have[k]?'#c9a24b22':'#0002'}"><div style="${have[k]?'':'opacity:.45'}">${fsIc(k,40,!have[k])}</div><div style="font-size:10.5px;line-height:1.15;margin-top:3px;${have[k]?'':'opacity:.55'}">${gT('fs_k_'+k)}</div></div>`).join('')+'</div>';
  h+=v.book.at.map((a,i)=>fsRow(fsIc('m'+i,44),gT('fs_b_at',{n:a}),Math.min(n,a),a,fsRewH(v.book.r[i]),v.book.got.includes(i)?'got':n>=a?'ready':'',`data-fb="${i}"`)).join('')}
 const tab=(k,t,c)=>`<button class="btn${FSU.tab===k?' pri':''}" data-ft="${k}" style="flex:1">${gT(t)}${c?` <b style="background:#e8455a;border-radius:9px;padding:0 6px;color:#fff">${c}</b>`:''}</button>`;
 const cS=v.steps.filter(s=>!s.got&&s.have>=s.n).length+(!v.doneGot&&v.steps.every(s=>s.got)?1:0),cW=v.wd.filter(d=>!v.wc.includes(d)).length,nb=Object.keys(v.book.have).length,cB=v.book.at.filter((a,i)=>nb>=a&&!v.book.got.includes(i)).length;
 box.innerHTML=`<div style="display:flex;align-items:center;gap:8px;padding:10px 12px 6px"><button class="btn" id="fsX" style="padding:6px 12px">‹ ${gT('fs_back')}</button><h3 style="flex:1;margin:0;text-align:center;font-size:17px"><img src="assets/cls/pf/lantern_t.webp?v=1" alt="" style="width:26px;height:26px;vertical-align:-6px;margin-right:4px">${gT('fs_t').replace(/^🧭\s*/,'')}</h3><button class="btn" id="fsQ" style="padding:6px 12px">?</button></div>
  <div class="row" style="margin:0 12px 6px;gap:6px">${tab('s','fs_tab_s',cS)}${tab('w','fs_tab_w',cW)}${tab('b','fs_tab_b',cB)}</div>
  <p class="hint" id="fsHelp" style="margin:0 14px 6px;display:${FSU.help?'block':'none'}">${help}</p>
  <div style="flex:1;overflow:auto;padding:4px 12px calc(16px + env(safe-area-inset-bottom))">${h}</div>`;
 g$('fsX').onclick=fsClose;
 g$('fsQ').onclick=()=>{FSU.help=!FSU.help;g$('fsHelp').style.display=FSU.help?'block':'none'};
 box.querySelectorAll('[data-ft]').forEach(b=>b.onclick=()=>{FSU.tab=b.dataset.ft;fsDraw()});
 box.querySelectorAll('[data-fgo]').forEach(b=>b.onclick=()=>{const f=window[b.dataset.fgo];fsClose();if(typeof f==='function')setTimeout(f,0)});
 const done=r=>{gHap('light');if(r.out&&r.out.got)gToast(gT('fs_ok',{r:fsRew(r.out.got)}));setTimeout(fsDraw,0)};
 box.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>gAct('fsClaim',{k:b.dataset.fs},done));
 box.querySelectorAll('[data-fw]').forEach(b=>b.onclick=()=>gAct('fsWeek',{i:+b.dataset.fw},done));
 box.querySelectorAll('[data-fb]').forEach(b=>b.onclick=()=>gAct('fsBook',{i:+b.dataset.fb},done))}
function fsClose(){const e=g$('fsScr');if(e)e.remove();try{window.__gt.redraw()}catch(e){}}
function fsOpen(){if(!fsV())return;let e=g$('fsScr');if(!e){e=document.createElement('div');e.id='fsScr';e.style.cssText='position:fixed;inset:0;z-index:19;background:var(--bg,#141017);display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)';document.body.appendChild(e)}fsDraw()}
// наставник: при першому вході в нову будівлю — підказка, потім сама будівля
function fsTip(k,go){const v=fsV();if(!v||!v.tips.includes(k))return go();
 gModal(`<div style="text-align:center;margin:4px 0">${fsIc({brama:'gate',book:'book',forge:'forge',bench:'craft',dig:'dig',market:'market',va:'va',raid:'raid',fs:'dig'}[k]||'all',72)}</div><h3>${gT('fs_tip_t').replace(/^🧙\s*/,'')}</h3><p style="text-align:left">${gT('fs_tip_'+k)}</p>`,gT('fs_tip_ok'),()=>{v.tips=v.tips.filter(x=>x!==k);Promise.resolve(window.__gt.act('fsTip',{k},null)).finally(go)},null,'fstip_'+k)}
(function(){
 const wrap=(n,k)=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(...a){return fsTip(k,()=>f.apply(this,a))}};
 wrap('gateOpen','brama');wrap('bkOpen','book');wrap('clsForgeOpen','forge');wrap('pfOpen','bench');wrap('vaOpen','va');wrap('rdOpen','raid');
 const fo=fsOpen;window.fsOpen=()=>fsTip('fs',fo);
 const h0=window.clsStepHtml;if(typeof h0==='function')window.clsStepHtml=function(){const h=h0();return h&&fsV()?h.replace(/<\/div>$/,FS_BTN+'</div>'):h};
 const b0=window.clsStepBind;window.clsStepBind=function(){if(typeof b0==='function')b0();const b=g$('fsBtn');if(b){b.innerHTML=fsBtnTxt();b.onclick=()=>window.fsOpen()}};
 // нагорода «Першого загону» з рейду й нагадування про готову нагороду
 const r0=window.rdGot;if(typeof r0==='function')window.rdGot=function(g){r0(g);(g||[]).forEach(x=>{if(x.fp)gToast(gT('fs_fp',{r:fsRew(x.fp)+(x.fp.xp?' · +'+gFmt(x.fp.xp)+' XP':'')}))})};
 let last=0;const a0=window.clsAfter;window.clsAfter=function(r){if(typeof a0==='function')a0(r);const n=fsReady(fsV());if(n>last&&last>=0)gToast(gT('fs_ready'));last=n};
})();
