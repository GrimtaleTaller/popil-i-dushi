// Переродження: вибір класу героя (етап 1, 13.12.2026). Видно лише коли сервер віддає V.clsOn (перемикач CLS_ON);
// на живому сервері його немає, тож цей файл нічого не показує. Тексти — тут, щоб не чіпати великі файли мов.
(function(){
 const X={
  uk:{t:{land_step:'Сивий Степ',land_bir:'Мавчин Бір',land_shlyakh:'Чумацький Шлях',land_kopalni:'Іржаві Копальні',land_ruiny:'Пташині Руїни',land_mist:'Калинів Міст',cls_t:'Переродження',cls_hint:'З {n} рівня герой може обрати клас. Рівень і Сила лишаються, надіті речі стають класовими тієї ж рідкості, камені й зірки — на місці. Клас обирається раз і назавжди.',cls_hint_lo:'Відкривається з {n} рівня героя.',cls_go:'✨ Обрати клас',cls_pick:'Обери клас',cls_sex:'Вигляд',cls_m:'♂ Герой',cls_f:'♀ Героїня',cls_next:'Далі',cls_sure_t:'Це назавжди',cls_sure:'Ти станеш: {c}. Змінити клас потім не можна. Надіті речі стануть класовими (Сила та сама), речі в сумці лишаться як є.',cls_ok:'Так, переродитись',cls_done:'✨ Ти — {c}',cls_mine:'Твій клас: {c}',cls_lvl:'Рівень класу: {l}',cls_spadok:'Спадок старого сету: +{p}% сили',cls_tier:'Тир T{t} · {f}',
   cls_knight:'Лицар',cls_knight_f:'Лицарка',cls_mage:'Маг',cls_mage_f:'Магиня',cls_necro:'Некромант',cls_necro_f:'Некромантка',cls_archer:'Лучник',cls_archer_f:'Лучниця',cls_healer:'Знахар',cls_healer_f:'Знахарка',
   cls_d_knight:'Щит загону. Аура: −10% шкоди загону.',cls_d_mage:'Шкода по площі. Аура: +6% шкоди загону.',cls_d_necro:'Слуги й гниль. Аура: +15% сили слуг.',cls_d_archer:'Шкода в ціль. Аура: +5% шансу криту.',cls_d_healer:'Цілитель. Аура: +10% здоров\'я й лікування.'},
   err:{cls_off:'Переродження ще не відкрито',cls_done:'Клас уже обрано',cls_lvl:'Переродження — з 60 рівня героя',cls_bad:'Невідомий клас',cls_other:'Ця річ для іншого класу',cls_item:'Класову річ не можна продати на ринку чи передати'}},
  ru:{t:{land_step:'Седая Степь',land_bir:'Мавкин Бор',land_shlyakh:'Чумацкий Шлях',land_kopalni:'Ржавые Копи',land_ruiny:'Птичьи Руины',land_mist:'Калинов Мост',cls_t:'Перерождение',cls_hint:'С {n} уровня герой может выбрать класс. Уровень и Сила остаются, надетые вещи становятся классовыми той же редкости, камни и звёзды — на месте. Класс выбирается раз и навсегда.',cls_hint_lo:'Открывается с {n} уровня героя.',cls_go:'✨ Выбрать класс',cls_pick:'Выбери класс',cls_sex:'Облик',cls_m:'♂ Герой',cls_f:'♀ Героиня',cls_next:'Далее',cls_sure_t:'Это навсегда',cls_sure:'Ты станешь: {c}. Сменить класс потом нельзя. Надетые вещи станут классовыми (Сила та же), вещи в сумке останутся как есть.',cls_ok:'Да, переродиться',cls_done:'✨ Ты — {c}',cls_mine:'Твой класс: {c}',cls_lvl:'Уровень класса: {l}',cls_spadok:'Наследие старого сета: +{p}% силы',cls_tier:'Тир T{t} · {f}',
   cls_knight:'Рыцарь',cls_knight_f:'Рыцарша',cls_mage:'Маг',cls_mage_f:'Волшебница',cls_necro:'Некромант',cls_necro_f:'Некромантка',cls_archer:'Лучник',cls_archer_f:'Лучница',cls_healer:'Знахарь',cls_healer_f:'Знахарка',
   cls_d_knight:'Щит отряда. Аура: −10% урона отряду.',cls_d_mage:'Урон по площади. Аура: +6% урона отряда.',cls_d_necro:'Слуги и гниль. Аура: +15% силы слуг.',cls_d_archer:'Урон в цель. Аура: +5% шанса крита.',cls_d_healer:'Целитель. Аура: +10% здоровья и лечения.'},
   err:{cls_off:'Перерождение ещё не открыто',cls_done:'Класс уже выбран',cls_lvl:'Перерождение — с 60 уровня героя',cls_bad:'Неизвестный класс',cls_other:'Эта вещь для другого класса',cls_item:'Классовую вещь нельзя продать на рынке или передать'}},
  en:{t:{land_step:'Grey Steppe',land_bir:'Mavka Forest',land_shlyakh:'Chumak Way',land_kopalni:'Rusty Mines',land_ruiny:'Bird Ruins',land_mist:'Viburnum Bridge',cls_t:'Rebirth',cls_hint:'From level {n} your hero can choose a class. Level and Power stay, equipped items become class items of the same rarity, jewels and stars stay in place. The class is chosen once and forever.',cls_hint_lo:'Unlocks at hero level {n}.',cls_go:'✨ Choose a class',cls_pick:'Choose a class',cls_sex:'Look',cls_m:'♂ Hero',cls_f:'♀ Heroine',cls_next:'Next',cls_sure_t:'This is forever',cls_sure:'You will become: {c}. The class can\'t be changed later. Equipped items become class items (same Power), items in the bag stay as they are.',cls_ok:'Yes, be reborn',cls_done:'✨ You are a {c}',cls_mine:'Your class: {c}',cls_lvl:'Class level: {l}',cls_spadok:'Legacy of the old set: +{p}% power',cls_tier:'Tier T{t} · {f}',
   cls_knight:'Knight',cls_knight_f:'Knight',cls_mage:'Mage',cls_mage_f:'Mage',cls_necro:'Necromancer',cls_necro_f:'Necromancer',cls_archer:'Archer',cls_archer_f:'Archer',cls_healer:'Healer',cls_healer_f:'Healer',
   cls_d_knight:'The party\'s shield. Aura: −10% damage to the party.',cls_d_mage:'Area damage. Aura: +6% party damage.',cls_d_necro:'Minions and rot. Aura: +15% minion power.',cls_d_archer:'Single-target damage. Aura: +5% crit chance.',cls_d_healer:'Healer. Aura: +10% health and healing.'},
   err:{cls_off:'Rebirth is not open yet',cls_done:'Class already chosen',cls_lvl:'Rebirth unlocks at hero level 60',cls_bad:'Unknown class',cls_other:'This item is for another class',cls_item:'Class items can\'t be listed on the market or given away'}},
 };
 X.es={t:Object.assign({},X.en.t,{cls_t:'Renacimiento',cls_go:'✨ Elegir clase',cls_pick:'Elige una clase',cls_next:'Siguiente',cls_sure_t:'Es para siempre',cls_ok:'Sí, renacer'}),err:X.en.err};
 for(const k in X)if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,X[k].t);if(I18N[k].err)Object.assign(I18N[k].err,X[k].err)}
})();
// game.js — у (function(){…})(), тож його змінні й функції звідси не видно: беремо їх через міст window.__gt (кінець game.js)
for(const k of ['V','G'])if(!Object.getOwnPropertyDescriptor(window,k))Object.defineProperty(window,k,{get:()=>window.__gt?window.__gt[k]():null,configurable:true});
const _gt=k=>(...a)=>window.__gt[k](...a),gT=_gt('T'),gModal=_gt('modal'),gOver=_gt('modalOver'),gAct=_gt('act'),g$=_gt('$'),gEsc=_gt('esc'),gToast=_gt('toast'),gHap=_gt('haptic'),gFmt=_gt('fmt');
window.__clsRig=()=>false; /* 14.12 (Влад: сірий прямокутник замість героя, монстр «трясеться»): ляльки класу в бою вимкнено, герой — малюнок класу */ // rigfx.js: лялька класу для героя з класом
const CLS_LIST=['knight','mage','necro','archer','healer'];
const clsName=(c,s)=>gT('cls_'+c+(s==='f'?'_f':''));
const clsImg=(c,s)=>`assets/cls/${c}_${s==='f'?'f':'m'}.webp`;
// 14.12 (Влад: «скіни не працюють нормально в бою, ти ж промальовував скіни під кожен клас»): скін гри, перемальований під клас і стать
// (assets/cls/skin/<скін>/<клас>_<стать>.webp; посох Некроманта й Знахаря та кістяк — канон в усіх скінах); немає — картинка класу
const CLS_SK={lamplighter:1,forest:1,ice:1,pilgrim:1,swamp:1,harlequin:1,sailor:1,candle:1,abyss:1};
const clsSkImg=(c,s,sk)=>sk&&CLS_SK[sk]?`assets/cls/skin/${sk}/${c}_${s==='f'?'f':'m'}.webp?v=1`:clsImg(c,s);
const mySk=()=>{const g=window.__gt&&window.__gt.G?window.__gt.G():G;return g&&g.sk&&g.sk.on||''};
// картка в Профілі: до вибору — кнопка, після — клас
function clsCardHtml(){
 if(!V||!V.clsOn)return '';const min=V.clsOn.min||60,C=G.cls;
 if(C)return `<div class="card"><h4>✨ ${gT('cls_t')}</h4><div class="row" style="align-items:center;margin:0"><img src="${clsSkImg(C.c,C.s,mySk())}" alt="" style="width:64px;height:64px;object-fit:contain"><div style="flex:2"><b>${gT('cls_mine',{c:gEsc(clsName(C.c,C.s))})}</b><p class="hint" style="margin:2px 0">${gT('cls_lvl',{l:C.l||0})}</p>${C.sp?`<p class="hint" style="margin:0">${gT('cls_spadok',{p:C.sp})}</p>`:''}</div></div>${clsStepHtml()}</div>`;
 return `<div class="card"><h4>✨ ${gT('cls_t')}</h4><p class="hint">${G.lvl>=min?gT('cls_hint',{n:min}):gT('cls_hint_lo',{n:min})}</p>${G.lvl>=min?`<button class="btn pri" id="clsGo" style="width:100%">${gT('cls_go')}</button>`:''}</div>`;
}
function clsBind(){const b=g$('clsGo');if(b)b.onclick=()=>clsPick('knight','m')}
// вибір: клас і вигляд, далі підтвердження «назавжди»
function clsPick(c,s){
 // Вибір міняє вміст того самого вікна (а не відкриває нове поверх): інакше старі вікна лишались у черзі й «Далі» брало давній клас (запис Влада 13.12)
 const st={c,s};
 const body=()=>{const tiles=CLS_LIST.map(k=>`<button class="btn${k===st.c?' pri':''}" data-c="${k}" style="display:flex;flex-direction:column;align-items:center;padding:6px 2px;min-width:0"><img src="${clsImg(k,st.s)}" alt="" style="width:56px;height:56px;object-fit:contain"><small>${gEsc(clsName(k,st.s))}</small></button>`).join('');
  return `<h3>${gT('cls_pick')}</h3><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px">${tiles}</div>
  <div style="text-align:center;margin:8px 0"><img src="${clsImg(st.c,st.s)}" alt="" style="width:140px;height:140px;object-fit:contain"><p><b>${gEsc(clsName(st.c,st.s))}</b></p><p class="hint">${gT('cls_d_'+st.c)}</p></div>
  <div class="row" style="margin:0"><button class="btn${st.s==='m'?' pri':''}" data-s="m">${gT('cls_m')}</button><button class="btn${st.s==='f'?' pri':''}" data-s="f">${gT('cls_f')}</button></div>`};
 const bind=()=>{const w=g$('clsPw');if(!w)return;
  w.querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>{st.c=e.dataset.c;w.innerHTML=body();bind()});
  w.querySelectorAll('[data-s]').forEach(e=>e.onclick=()=>{st.s=e.dataset.s;w.innerHTML=body();bind()});};
 gModal(`<div id="clsPw">${body()}</div>`,gT('cls_next'),()=>{const c1=st.c,s1=st.s;setTimeout(()=>clsSure(c1,s1),50)},bind,'clsPick');
}
function clsSure(c,s){
 gModal(`<div class="big">⚠️</div><h3>${gT('cls_sure_t')}</h3><p>${gT('cls_sure',{c:gEsc(clsName(c,s))})}</p>`,gT('cls_ok'),()=>gAct('clsChoose',{c,s},()=>{gHap('medium');gToast(gT('cls_done',{c:clsName(c,s)}));window.__gt.redraw()}),null,'clsSure');
}
// рядок у вікні речі: тир і форма класової речі
// Назви сетів (форма речі = сет; 3 на клас). ⏳ Пропозиція 13.12, чекає картки Влада «ці / свої назви»
const SETN={uk:{knight:['Варта Порубіжжя','Залізний Курган','Сторожа Калинового Мосту'],mage:['Попелиний Вогонь','Зоряний Розлом','Грозова Корона'],necro:['Кістяний Шепіт','Курганна Тінь','Навська Свічка'],archer:['Степовий Сокіл','Вовча Стежка','Тятива Вітру'],healer:['Мавчин Цвіт','Відьмин Корінь','Жива Вода']},
 ru:{knight:['Стража Порубежья','Железный Курган','Стража Калинового Моста'],mage:['Пепельный Огонь','Звёздный Разлом','Грозовая Корона'],necro:['Костяной Шёпот','Курганная Тень','Навья Свеча'],archer:['Степной Сокол','Волчья Тропа','Тетива Ветра'],healer:['Мавкин Цвет','Ведьмин Корень','Живая Вода']},
 en:{knight:['Borderland Watch','Iron Barrow','Guard of the Viburnum Bridge'],mage:['Ashen Flame','Star Rift','Storm Crown'],necro:['Bone Whisper','Barrow Shade','Navka Candle'],archer:['Steppe Falcon','Wolf Trail','Wind Bowstring'],healer:["Mavka's Bloom","Witch's Root",'Living Water']}};
const setName=(c,f)=>{const L=(window.__gt&&window.__gt.lang&&window.__gt.lang())||'uk',D=SETN[L]||SETN.en;return ((D[c]||[])[f|0])||('#'+((f|0)+1))};
function clsItemLine(it){if(!it||!it.cl)return '';const t=it.t||[1,1,1,2,3,4,8][Math.max(0,Math.min(6,it.r))];return `<small> · ✨ ${gEsc(clsName(it.cl,G.cls&&G.cls.c===it.cl?G.cls.s:'m'))} · ${gT('cls_tier',{t,f:setName(it.cl,it.f)})}</small>`}

// ===== Етап 2: Сивий Степ — рівень і досвід класу, земля, «Втома», Кузня класу (13.12, приватний патч) =====
(function(){
 const X={
  uk:{t:{cls_stats:'💪 {m} · 🏹 {a} · 🔮 {i}',cls_set:'Сет класу: +{p}% сили · Спадок: +{l}%',cls_xp:'Досвід класу: {x} / {n}',cls_max:'Найвищий рівень класу',cls_land:'⚔️ Монстри класу: рівень {v}',cls_land_ch:'Земля',cls_swap_h:'Речі чужого класу: 4 одного тиру → 1 своя того ж тиру',cls_swap:'⚒️ Обміняти 4 чужі T{t}',cls_swap_ok:'Обмін: нова річ T{t}',cls_land_t:'Де фармити',cls_land_h:'Монстри Вирію під твою силу. Досвід класу — лише онлайн. Легша земля швидша, але дає менше досвіду.',
   cls_tire:'Сьогодні {m} хв фарму · досвід класу {p}%',cls_pity:'Класова річ гарантовано через {m} хв онлайн',cls_forge:'⚒️ Кузня класу',cls_forge_h:'3 речі свого класу одного тиру → 1 річ тиру вище (T{a}–T{b}). Ціна: {c} уламків за тир.',
   cls_forge_go:'Кувати',cls_forge_none:'Немає класових речей T4–T7',cls_forge_h2:'Крок за кроком T4 → T5 → T6 → T7 → T8. Річ лишається та сама (камені й зірки на місці). У жертву — класова T4 будь-якого слота й класу або 2 класові T3, плюс сировина ремесел; останній крок без жертви.',cls_forge_rare:'рідкісне ремесел',cls_forge_sac2:'жертва: {n}',cls_forge_nosac:'потрібна класова T4 або 2 класові T3',cls_up:'✨ Рівень класу {l}!',cls_drop:'✨ Класова річ: T{t}',cls_forged:'⚒️ Викувано T{t}'},
   err:{dd_cls:'У героя з класом Сховищ немає — є підземелля ремесел',dng_cls:'У героя з класом старих підземель немає — є підземелля ремесел',keys_cls:'У героя з класом ключів немає — купуй Ліхтарі',cls_none:'Спершу оберіть клас',vir_lvl:'Земля вища за рівень класу',vir_locked:'Ця земля ще закрита',cls_forge_tier:'Кувати можна T4–T7',cls_forge_sac:'Потрібна прадавня того ж слота',no_ess:'Бракує Есенції',no_scroll:'Бракує Сувою вічності',no_shards:'Бракує уламків',cls_need:'Класові речі купує лише герой з класом',cls_tier:'Ця річ задалеко за твоїм тиром'}},
  ru:{t:{cls_stats:'💪 {m} · 🏹 {a} · 🔮 {i}',cls_set:'Сет класса: +{p}% силы · Наследие: +{l}%',cls_xp:'Опыт класса: {x} / {n}',cls_max:'Высший уровень класса',cls_land:'⚔️ Монстры класса: уровень {v}',cls_land_ch:'Земля',cls_swap_h:'Вещи чужого класса: 4 одного тира → 1 своя того же тира',cls_swap:'⚒️ Обменять 4 чужие T{t}',cls_swap_ok:'Обмен: новая вещь T{t}',cls_land_t:'Где фармить',cls_land_h:'Монстры Вирия под твою силу. Опыт класса — только онлайн. Лёгкая земля быстрее, но даёт меньше опыта.',
   cls_tire:'Сегодня {m} мин фарма · опыт класса {p}%',cls_pity:'Классовая вещь гарантированно через {m} мин онлайн',cls_forge:'⚒️ Кузня класса',cls_forge_h:'3 вещи своего класса одного тира → 1 вещь тиром выше (T{a}–T{b}). Цена: {c} осколков за тир.',
   cls_forge_go:'Ковать',cls_forge_none:'Нет классовых вещей T4–T7',cls_forge_h2:'Шаг за шагом T4 → T5 → T6 → T7 → T8. Вещь та же (камни и звёзды на месте). В жертву — классовая T4 любого слота и класса или 2 классовые T3, плюс сырьё ремёсел; последний шаг без жертвы.',cls_forge_rare:'редкое ремёсел',cls_forge_sac2:'жертва: {n}',cls_forge_nosac:'нужна классовая T4 или 2 классовые T3',cls_up:'✨ Уровень класса {l}!',cls_drop:'✨ Классовая вещь: T{t}',cls_forged:'⚒️ Выковано T{t}'},
   err:{dd_cls:'У героя с классом Хранилищ нет — есть подземелья ремёсел',dng_cls:'У героя с классом старых подземелий нет — есть подземелья ремёсел',keys_cls:'У героя с классом ключей нет — покупай Фонари',cls_none:'Сначала выберите класс',vir_lvl:'Земля выше уровня класса',vir_locked:'Эта земля ещё закрыта',cls_forge_tier:'Ковать можно T4–T7',cls_forge_sac:'Нужна древняя того же слота',no_ess:'Не хватает Эссенции',no_scroll:'Не хватает Свитка вечности',no_shards:'Не хватает осколков',cls_need:'Классовые вещи покупает только герой с классом',cls_tier:'Эта вещь слишком далеко от твоего тира'}},
  en:{t:{cls_stats:'💪 {m} · 🏹 {a} · 🔮 {i}',cls_set:'Class set: +{p}% power · Legacy: +{l}%',cls_xp:'Class XP: {x} / {n}',cls_max:'Top class level',cls_land:'⚔️ Class monsters: level {v}',cls_land_ch:'Land',cls_swap_h:'Other-class items: 4 of one tier → 1 of yours, same tier',cls_swap:'⚒️ Swap 4 foreign T{t}',cls_swap_ok:'Swapped: new T{t} item',cls_land_t:'Where to farm',cls_land_h:'Vyrii monsters scale to your power. Class XP is online only. An easier land is faster but gives less XP.',
   cls_tire:'Today {m} min of farming · class XP {p}%',cls_pity:'Class item guaranteed in {m} min online',cls_forge:'⚒️ Class Forge',cls_forge_h:'3 items of your class and one tier → 1 item a tier higher (T{a}–T{b}). Cost: {c} shards per tier.',
   cls_forge_go:'Forge',cls_forge_none:'No class items T4–T7',cls_forge_h2:'Step by step T4 → T5 → T6 → T7 → T8. The item stays the same (jewels and stars kept). Sacrifice a class T4 of any slot and class or 2 class T3, plus craft materials; the last step needs no sacrifice.',cls_forge_rare:'rare craft material',cls_forge_sac2:'sacrifice: {n}',cls_forge_nosac:'needs a class T4 or 2 class T3',cls_up:'✨ Class level {l}!',cls_drop:'✨ Class item: T{t}',cls_forged:'⚒️ Forged T{t}'},
   err:{dd_cls:'Class heroes have no Vaults — use the craft dungeons',dng_cls:'Class heroes have no old dungeons — use the craft dungeons',keys_cls:'Class heroes use Lanterns, not keys',cls_none:'Choose a class first',vir_lvl:'Land is above your class level',vir_locked:'This land is not open yet',cls_forge_tier:'Only T4–T7 can be forged',cls_forge_sac:'Needs an ancient item of the same slot',no_ess:'Not enough Essence',no_scroll:'Not enough Scrolls of Eternity',no_shards:'Not enough shards',cls_need:'Only heroes with a class can buy class items',cls_tier:'This item is too far above your tier'}},
 };
 X.es={t:Object.assign({},X.en.t,{cls_land_ch:'Tierra',cls_forge_go:'Forjar'}),err:X.en.err};
 for(const k in X)if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,X[k].t);if(I18N[k].err)Object.assign(I18N[k].err,X[k].err)}
})();
function clsStepHtml(){
 const v=V&&V.clsV;if(!v)return '';const pct=v.need?Math.min(100,Math.floor(v.xp/v.need*100)):100;
 return `<div style="margin-top:6px"><div class="bar" style="height:8px;background:#0003;border-radius:4px;overflow:hidden"><i style="display:block;height:100%;width:${pct}%;background:#c9a24b"></i></div>
  <p class="hint" style="margin:2px 0">${v.need?gT('cls_xp',{x:gFmt(Math.floor(v.xp)),n:gFmt(v.need)}):gT('cls_max')}</p>
  ${v.lands?`<button class="btn" id="clsGate" style="width:100%;margin:4px 0;display:flex;align-items:center;gap:8px"><img src="assets/vir/brama.webp" style="width:34px;height:34px;object-fit:contain" alt=""><span style="text-align:left"><b>${gT('gate_t')}</b><br><small>${(v.lands.find(x=>x.cur)||{}).k?gT('land_'+v.lands.find(x=>x.cur).k):''} · ${gT('cls_land',{v:v.v})}</small></span></button>`:''}
  <p class="hint" style="margin:2px 0">${gT('cls_land',{v:v.v})} · ${gT('cls_tire',{m:v.fm,p:Math.round(v.tire*100)})}</p>
  ${v.stats?`<p class="hint" style="margin:2px 0">${gT('cls_stats',{m:v.stats.st[0],a:v.stats.st[1],i:v.stats.st[2]})}</p>`:''}${v.set?`<p class="hint" style="margin:2px 0">${gT('cls_set',{p:v.set.p,l:v.set.legacy})}</p>`:''}
  <p class="hint" style="margin:2px 0">${gT('cls_pity',{m:Math.max(0,v.pity-v.lm)})}</p>
  <div class="row" style="margin:4px 0 0"><button class="btn" id="clsForge">${gT('cls_forge')}</button><button class="btn pri" id="clsVa">${gT('va_t')}</button></div><div class="row" style="margin:4px 0 0"><button class="btn pri" id="clsRd">${gT('rd_t')}</button><button class="btn" id="clsPf">${gT('pf_t')}</button></div><div class="row" style="margin:4px 0 0"><button class="btn pri" id="clsBk">${gT('bk_t')}</button><button class="btn" id="clsBld">${gT('bld_t')}</button></div></div>`;
}
function clsClose(){window.__gt.closeTop()}
function clsStepBind(){const b=g$('clsForge'),c=g$('clsVa');if(b)b.onclick=clsForgeOpen;if(c)c.onclick=vaOpen;const d=g$('clsRd');if(d)d.onclick=rdOpen;const e=g$('clsPf');if(e)e.onclick=pfOpen;const f=g$('clsBld');if(f)f.onclick=bldOpen;const bk=g$('clsBk');if(bk)bk.onclick=bkOpen;const gg=g$('clsGate');if(gg)gg.onclick=gateOpen}
// Кузня класу (13.12, гілка «Переробити Кузню»; макет https://claude.ai/artifact/57K4pKbbm6pQesGueeSSyq):
// одна річ на ковадлі, слоти нагорі, драбина T4→T8, 4 гнізда рецепта, жертва в шторці, екран «Викувано», обмін 4 → 1 з вибором слота.
const CF={sel:null,view:'main',mode:4,pick:null,res:null,sw:{t:null,ids:[],slot:null}};
const CF_C={2:'#4f93f2',3:'#f2a33a',4:'#e8455a',5:'#ff6b3d',6:'#f5c542',7:'#a37bff',8:'#3fd0d4'};
const CF_M={4:'×9',5:'×15,7',6:'×27,3',7:'×47,6',8:'×83'};
const CF_RIMG={ore:'ore',gem:'rough',silver:'silver',herb:'herb',bone:'hide'};
const CF_SL=['weapon','helmet','armor','boots','ring','amulet','offhand']; // 14.12: + друга рука
(function(){const T={
 uk:{cf_t:'Кузня класу',cf_tb_f:'Кування',cf_tb_g:'Камені',cf_tb_r:'Руни',cf_tb_d:'Розбір',cf_intro:'Перекуй класову річ на тир вище: віддай 1 класову T4 (або 2 T3) + сировину ремесел. Успіх 100%, рівень, камені й зірки лишаються.',cf_max2:'Максимум кування',cf_raid:'👑 До рейдового боса',cf_gate:'🌀 До Брами Вирію',cf_sw_btn:'Обміняти 4 чужі речі → 1 свою',cf_sw_sub:'4 речі іншого класу одного тиру → 1 річ твого класу того ж тиру, слот обираєш сам',cf_t4:'Прадавня',cf_t5:'Багряна',cf_t6:'Сонячна',cf_t7:'Потойбічна',cf_t8:'Вічна',cf_need:'Що треба для {t}',cf_ok:'успіх 100%',cf_sac:'класова T4 у жертву',cf_sac3:'2 класові T3',cf_sac_no:'жертва не потрібна',cf_rare:'рідкісне ремесел',cf_rare_no:'рідкісне не потрібне',cf_souls:'Іскри',cf_go:'Кувати → T{t} · 100%',cf_lack:'Бракує ресурсів',cf_keep:'Камені, зірки й рівень лишаються',cf_swap:'Обмін чужих 4 → 1',cf_max:'Вічна — вершина кування',cf_max_h:'Ця річ уже T8. T9 падає з рейдових босів Вирію, кування T10 — згодом.',cf_none:'Немає класових речей T4–T7. Вони падають з рейдових босів і є на ринку.',cf_eq:'надіто',cf_bag:'із сумки',cf_lvl:'рівень {n}',cf_miss:'Бракує: {s}.',cf_w_sac:'класової T4 чи 2 T3 (рейдові боси, ринок)',cf_w_raw:'{r} (підземелля ремесел, ринок)',cf_w_rare:'рідкісного ремесел (походи, рейдові боси)',cf_w_souls:'Іскор',
  cf_sac_t:'Що віддати в жертву',cf_sac_h:'Одна класова T4 будь-якого слота й класу або дві класові T3. Гра вже поклала найслабшу — тапни, щоб замінити.',cf_m4:'1 × T4',cf_m3:'2 × T3',cf_put:'Покласти на ковадло',cf_more:'Обери ще {n}',cf_cancel:'Скасувати',cf_gm:'є камені',cf_lk:'закріплена',cf_own:'свій клас',
  cf_done:'ВИКУВАНО',cf_next:'Далі: T{t} · {n}',cf_back:'До Кузні',cf_kept:'рівень {l} · каменів {g} · зірок {s} — усе на місці',cf_atk:'Атака',cf_hp:"Здоров'я",cf_def:'Захист',
  cf_sw_h:'4 речі чужого класу одного тиру → 1 річ свого класу того ж тиру. Слот обираєш сам.',cf_sw_get:'Що отримати',cf_sw_go:'Обміняти 4 → T{t}',cf_sw_more:'Поклади ще {n}',cf_sw_none:'Чужих речей поки немає: вони падають з рейдових босів.',cf_sw_ok:'Обміняно: нова річ T{t} у сумці',cf_gain:'Приріст'},
 ru:{cf_t:'Кузня класса',cf_tb_f:'Ковка',cf_tb_g:'Камни',cf_tb_r:'Руны',cf_tb_d:'Разбор',cf_intro:'Перекуй классовую вещь на тир выше: отдай 1 классовую T4 (или 2 T3) + сырьё ремёсел. Успех 100%, уровень, камни и звёзды сохраняются.',cf_max2:'Максимум ковки',cf_raid:'👑 К рейдовому боссу',cf_gate:'🌀 К Вратам Вирия',cf_sw_btn:'Обменять 4 чужие вещи → 1 свою',cf_sw_sub:'4 вещи другого класса одного тира → 1 вещь твоего класса того же тира, слот выбираешь сам',cf_t4:'Древняя',cf_t5:'Багряная',cf_t6:'Солнечная',cf_t7:'Потусто\u00adронняя',cf_t8:'Вечная',cf_need:'Что нужно для {t}',cf_ok:'успех 100%',cf_sac:'классовая T4 в жертву',cf_sac3:'2 классовые T3',cf_sac_no:'жертва не нужна',cf_rare:'редкое ремёсел',cf_rare_no:'редкое не нужно',cf_souls:'Искры',cf_go:'Ковать → T{t} · 100%',cf_lack:'Не хватает ресурсов',cf_keep:'Камни, звёзды и уровень остаются',cf_swap:'Обмен чужих 4 → 1',cf_max:'Вечная — вершина ковки',cf_max_h:'Эта вещь уже T8. T9 падает с рейдовых боссов Вирия, ковка T10 — позже.',cf_none:'Нет классовых вещей T4–T7. Они падают с рейдовых боссов и есть на рынке.',cf_eq:'надето',cf_bag:'из сумки',cf_lvl:'уровень {n}',cf_miss:'Не хватает: {s}.',cf_w_sac:'классовой T4 или 2 T3 (рейдовые боссы, рынок)',cf_w_raw:'{r} (подземелья ремёсел, рынок)',cf_w_rare:'редкого ремёсел (походы, рейдовые боссы)',cf_w_souls:'Искр',
  cf_sac_t:'Что отдать в жертву',cf_sac_h:'Одна классовая T4 любого слота и класса или две классовые T3. Игра уже положила самую слабую — нажми, чтобы заменить.',cf_m4:'1 × T4',cf_m3:'2 × T3',cf_put:'Положить на наковальню',cf_more:'Выбери ещё {n}',cf_cancel:'Отмена',cf_gm:'есть камни',cf_lk:'закреплена',cf_own:'свой класс',
  cf_done:'ВЫКОВАНО',cf_next:'Дальше: T{t} · {n}',cf_back:'В Кузню',cf_kept:'уровень {l} · камней {g} · звёзд {s} — всё на месте',cf_atk:'Атака',cf_hp:'Здоровье',cf_def:'Защита',
  cf_sw_h:'4 вещи чужого класса одного тира → 1 вещь своего класса того же тира. Слот выбираешь сам.',cf_sw_get:'Что получить',cf_sw_go:'Обменять 4 → T{t}',cf_sw_more:'Положи ещё {n}',cf_sw_none:'Чужих вещей пока нет: они падают с рейдовых боссов.',cf_sw_ok:'Обменяно: новая вещь T{t} в сумке',cf_gain:'Прирост'},
 en:{cf_t:'Class Forge',cf_tb_f:'Forge',cf_tb_g:'Gems',cf_tb_r:'Runes',cf_tb_d:'Salvage',cf_intro:'Reforge a class item one tier up: give 1 class T4 (or 2 T3) + craft materials. 100% success; level, gems and stars stay.',cf_max2:'Max forging reached',cf_raid:'👑 To the raid boss',cf_gate:'🌀 To the Vyrii Gate',cf_sw_btn:'Trade 4 foreign items → 1 of yours',cf_sw_sub:'4 items of another class, same tier → 1 item of your class, same tier; you pick the slot',cf_t4:'Ancient',cf_t5:'Crimson',cf_t6:'Solar',cf_t7:'Otherworldly',cf_t8:'Eternal',cf_need:'Needed for {t}',cf_ok:'100% success',cf_sac:'class T4 to sacrifice',cf_sac3:'2 class T3',cf_sac_no:'no sacrifice',cf_rare:'rare craft material',cf_rare_no:'no rare needed',cf_souls:'Embers',cf_go:'Forge → T{t} · 100%',cf_lack:'Not enough resources',cf_keep:'Jewels, stars and level stay',cf_swap:'Trade 4 foreign → 1',cf_max:'Eternal is the top of forging',cf_max_h:'This item is already T8. T9 drops from Vyrii raid bosses; T10 forging comes later.',cf_none:'No class items T4–T7. They drop from raid bosses and are on the market.',cf_eq:'equipped',cf_bag:'from the bag',cf_lvl:'level {n}',cf_miss:'Missing: {s}.',cf_w_sac:'a class T4 or 2 T3 (raid bosses, market)',cf_w_raw:'{r} (craft dungeons, market)',cf_w_rare:'a rare craft material (runs, raid bosses)',cf_w_souls:'Embers',
  cf_sac_t:'What to sacrifice',cf_sac_h:'One class T4 of any slot and class, or two class T3. The weakest is already placed — tap to change.',cf_m4:'1 × T4',cf_m3:'2 × T3',cf_put:'Place on the anvil',cf_more:'Pick {n} more',cf_cancel:'Cancel',cf_gm:'has jewels',cf_lk:'locked',cf_own:'your class',
  cf_done:'FORGED',cf_next:'Next: T{t} · {n}',cf_back:'Back to Forge',cf_kept:'level {l} · jewels {g} · stars {s} — all kept',cf_atk:'Attack',cf_hp:'Health',cf_def:'Defense',
  cf_sw_h:'4 items of another class and one tier → 1 item of your class, same tier. You pick the slot.',cf_sw_get:'What to get',cf_sw_go:'Trade 4 → T{t}',cf_sw_more:'Add {n} more',cf_sw_none:'No foreign items yet: they drop from raid bosses.',cf_sw_ok:'Traded: a new T{t} item is in your bag',cf_gain:'Gain'}};
 T.es=T.en;for(const k in T)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,T[k]);
 if(!document.getElementById('cfCss')){const s=document.createElement('style');s.id='cfCss';s.textContent=`
#mbox .cf{margin:-6px -4px 0;text-align:left}.cf h3{margin:0 0 8px;text-align:center;font-size:20px}
.cf .gic{width:var(--s,40px)!important;height:var(--s,40px)!important;transform:none!important;margin:0!important;flex-shrink:0}
.cf-sl{display:flex;gap:5px;overflow-x:auto;padding:2px 2px 8px;--s:34px}.cf-sl button{all:unset;box-sizing:border-box;flex:0 0 calc((100% - 25px)/6);min-width:44px;height:58px;border-radius:12px;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#17121a;box-shadow:inset 0 0 0 1px #2e2434;cursor:pointer}
.cf-sl button.on{background:#221822}.cf-sl b{font-size:10.5px}.cf-sl i{position:absolute;top:4px;right:4px;width:9px;height:9px;border-radius:5px;background:#57d27a;box-shadow:0 0 6px #57d27a}.cf-sl em{position:absolute;left:3px;top:3px;width:7px;height:7px;border-radius:4px;background:#e2b97a}
.cf-hero{position:relative;height:220px;border-radius:18px;overflow:hidden;background:url(assets/forge.webp) center 40%/cover;box-shadow:inset 0 0 0 1px #3a2a2a}
.cf-hero:before{content:'';position:absolute;inset:0;background:radial-gradient(55% 62% at 50% 45%,#0b090d22,#0b090dd9 92%)}
.cf-anv{position:absolute;left:50%;top:26px;width:124px;height:124px;margin-left:-62px;border-radius:26px;background:radial-gradient(circle at 50% 40%,#2a1d22,#120d12);display:flex;align-items:center;justify-content:center}
.cf-anv{--s:96px}.cf-hero p{position:absolute;left:0;right:0;bottom:10px;margin:0;text-align:center;text-shadow:0 2px 6px #000}.cf-hero p b{display:block;font-size:16px;color:#fff1dc}.cf-hero p small{color:#cdbfc8}
@keyframes cfP{0%,100%{box-shadow:0 0 0 0 #ff7a3c66}50%{box-shadow:0 0 0 7px #ff7a3c00}}
.cf-lad{position:relative;display:flex;justify-content:space-between;padding:12px 4px 0}.cf-lad:before{content:'';position:absolute;left:31px;right:31px;top:29px;height:3px;background:#2c2330}
.cf-lad div{position:relative;width:58px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10px;color:#9d909f}.cf-lad b{width:34px;height:34px;border-radius:17px;display:flex;align-items:center;justify-content:center;font-size:12px;background:#17121a;color:#6f6574;box-shadow:inset 0 0 0 1px #2e2434}.cf-lad .nx{animation:cfP 1.8s infinite}
.cf-lad div{flex:1 1 0;width:auto;min-width:0;padding:0 1px}.cf-lad span{max-width:100%;text-align:center;overflow-wrap:anywhere;line-height:11px}
.cf-req{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.cf-req>div{height:92px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center;font-size:10.5px;line-height:12px;color:#b8aab8}
.cf-req img{width:36px;height:36px;object-fit:contain}.cf-req b{font-size:13px}.cf-req .ok{background:#14181a;box-shadow:inset 0 0 0 1px #57d27a55}.cf-req .ok b{color:#57d27a}.cf-req .no{background:#1e1214;box-shadow:inset 0 0 0 1px #ff6b5a77}.cf-req .no b{color:#ff8b7a}.cf-req .off{background:#141116;box-shadow:inset 0 0 0 1px #2a2230}.cf-req .off img,.cf-req .off .gic{opacity:.3;filter:grayscale(1)}.cf-req{--s:36px}
.cf-hd{display:flex;justify-content:space-between;align-items:baseline;margin:14px 0 8px}.cf-hd b{color:#f5d9a6}.cf-hd span{font-size:12px;color:#57d27a}
.cf-st{margin-top:8px;padding:10px 12px;border-radius:12px;background:#15111a;display:flex;justify-content:space-between;font-size:13px}.cf-miss{margin:8px 0 0;font-size:12.5px;line-height:17px;color:#ff9b8a}
.cf-go{all:unset;box-sizing:border-box;width:100%;height:56px;margin-top:12px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;cursor:pointer;background:linear-gradient(180deg,#ff8a4a,#c2401f);color:#fff;box-shadow:0 8px 22px #ff6b3d55}
.cf-go[disabled]{background:#241a1e;color:#8f7f86;box-shadow:inset 0 0 0 1px #3a2c34;cursor:default}.cf-go.gold{background:linear-gradient(180deg,#ffd76a,#c98a12);color:#2a1a04}
#modal:has(.cf){top:var(--cfTop,0px);padding:0;place-items:stretch;background:#0b090d;backdrop-filter:none;-webkit-backdrop-filter:none}#mbox:has(.cf){position:absolute;inset:0;max-width:none;width:auto;max-height:none;margin:0;border-radius:0;overflow-y:auto;padding:14px 14px 90px;box-sizing:border-box}.cf-tb{display:flex;gap:6px;margin:-2px 0 10px}.cf-tb button{all:unset;flex:1;text-align:center;padding:8px 0;border-radius:12px;background:#1e1822;color:#cdbfc8;font-size:13px;font-weight:700;cursor:pointer;box-shadow:inset 0 0 0 1px #3a2c40}.cf-tb button.on{background:#3a2416;color:#ffd9a8;box-shadow:inset 0 0 0 1px #e2b97a}.cf-in{margin:-4px 0 10px;font-size:13px;line-height:1.35;color:#cdbfc8;text-align:center}.cf-mx{margin-top:12px;padding:14px;border-radius:16px;background:#0f1d1f;box-shadow:inset 0 0 0 1px #3fd0d455;text-align:center}.cf-mx b{color:#8ff0f2;font-size:16px}.cf-mx p{margin:6px 0 0;font-size:13px;color:#cdbfc8}.cf-sw{all:unset;box-sizing:border-box;width:100%;margin-top:10px;padding:12px 14px;border-radius:14px;background:#1e1822;box-shadow:inset 0 0 0 1px #6b4a8a;cursor:pointer;display:flex;flex-direction:column;gap:3px;text-align:left}.cf-sw b{color:#d9b8ff;font-size:15px}.cf-sw small{color:#9f93a4;font-size:12px}.cf-ft{display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:12px;color:#8f8394}.cf-ft button{all:unset;color:#e2b97a;cursor:pointer;padding:8px 0}
.cf-gr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-height:46vh;overflow:auto;padding:6px 2px}.cf-gr button{all:unset;box-sizing:border-box;position:relative;border-radius:14px;padding:6px 2px;display:flex;flex-direction:column;align-items:center;gap:1px;text-align:center;background:#1a141d;cursor:pointer;font-size:10px}
.cf-gr button.on{background:#2a1a16;box-shadow:inset 0 0 0 2px #ff7a3c}.cf-gr button[disabled]{opacity:.45;cursor:default}.cf-gr{--s:44px}.cf-gr i{position:absolute;top:-4px;right:-4px;width:20px;height:20px;border-radius:10px;background:#ff7a3c;color:#fff;font-style:normal;font-size:12px;line-height:20px}
.cf-tab{display:flex;gap:6px;padding:4px;border-radius:12px;background:#0e0b10;margin:8px 0}.cf-tab button{all:unset;flex:1;height:38px;border-radius:9px;text-align:center;font-weight:700;font-size:13.5px;color:#9d909f;cursor:pointer}.cf-tab button.on{background:#2a1d24;color:#ffd2d8;box-shadow:inset 0 0 0 1px #e8455a88}
.cf-row{display:flex;gap:10px}.cf-row .cf-go{flex:1}.cf-row .cf-go.sec{flex:0 0 110px;background:#1e1822;color:#cdbfc8;box-shadow:inset 0 0 0 1px #3a2c40;font-size:15px}
.cf-res{text-align:center;padding:10px 0 0;background:radial-gradient(70% 45% at 50% 34%,#4a1a10,transparent 75%)}.cf-res small{letter-spacing:3px;font-weight:700;color:#ffb48a}.cf-res h3{font-size:30px;margin:4px 0 12px}
.cf-res .cf-anv{position:relative;left:auto;top:auto;margin:0 auto;width:150px;height:150px}.cf-res .cf-anv{--s:120px}.cf-res .cf-kp{font-size:12px;color:#a99ca9;letter-spacing:0;font-weight:400}
.cf-two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;text-align:left}.cf-two div{padding:10px 12px;border-radius:14px;background:#160f14;box-shadow:inset 0 0 0 1px #3a2830;font-size:11.5px;color:#a99ca9}.cf-two b{display:block;font-size:20px;color:#fff1dc}
`;document.head.appendChild(s)}
})();
const cfT=it=>it.t||[1,1,1,2,3,4,8][it.r];
const cfFree=x=>!x.lk&&!(x.gm&&x.gm.length);
const cfIc=it=>window.gearIc?window.gearIc(it,1):'';
const cfStat=it=>{const s=it.st||{};return s.atk?['atk',s.atk]:s.hp?['hp',s.hp]:s.def?['def',s.def]:null};
function cfState(){
 const G0=window.__gt.G(),f=V.clsV.forge,V2=f.v2,res=(V.pfV&&V.pfV.res)||{},c=G0.cls.c;
 const eq=CF_SL.map(s=>(G0.eq||{})[s]).filter(it=>it&&it.cl===c&&cfT(it)>=f.minT);
 const bag=(G0.inv||[]).filter(it=>it.cl===c&&cfT(it)>=f.minT&&cfT(it)<f.maxT).sort((a,b)=>cfT(b)-cfT(a));
 const list=[...eq,...bag];
 const pool=it=>(G0.inv||[]).filter(x=>x.id!==it.id&&x.cl&&cfFree(x));
 const auto=it=>{const p=pool(it),a=p.filter(x=>cfT(x)===4).sort((x,y)=>(x.cl===c)-(y.cl===c)||x.il-y.il)[0];if(a)return [a.id];const b=p.filter(x=>cfT(x)===3).sort((x,y)=>x.il-y.il);return b.length>=2?[b[0].id,b[1].id]:null};
 const need=it=>{const t=cfT(it);if(t<f.minT||t>=f.maxT)return null;const k=t-f.minT,raw=V2.raw[k]||{},rare=V2.rare[k];
  return {k,t,sac:V2.sac[k],raw,rare,souls:Math.round((400+it.il*12)*V2.soulsK[k]),rawOk:Object.entries(raw).every(([r,n])=>(res[r]||0)>=n),rareOk:!rare||V2.rares.some(r=>(res[r]||0)>0)}};
 return {G0,f,V2,res,c,eq,list,pool,auto,need};
}
function cfReady(S,it){const n=S.need(it);if(!n)return false;const s=n.sac?S.auto(it):[];return !!s&&n.rawOk&&n.rareOk&&(S.G0.souls||0)>=n.souls}
function cfDraw(){const box=g$('mbox');if(!box)return;{const t=document.querySelector('.top'),y=t?Math.max(0,Math.round(t.getBoundingClientRect().bottom)):0;document.documentElement.style.setProperty('--cfTop',y+'px')} /* 14.12 (Влад): Кузня на весь екран під шапкою */box.innerHTML=`<button class="mx" id="cfX" aria-label="✕">✕</button><div class="cf">${CF.view==='sac'?cfSacHtml():CF.view==='done'?cfDoneHtml():CF.view==='swap'?cfSwapHtml():cfMainHtml()}</div>`;g$('cfX').onclick=()=>{CF.view='main';clsClose()};cfBind(box)}
function cfMainHtml(){const S=cfState();
 if(!S.list.length)return `<h3>${gT('cf_t')}</h3><div class="cf-tb"><button class="on">⚒ ${gT('cf_tb_f')}</button><button data-cfx="gem">◆ ${gT('cf_tb_g')}</button><button data-cfx="ench">✨ ${gT('cf_tb_r')}</button><button data-cfx="res">♻ ${gT('cf_tb_d')}</button></div><p class="hint">${gT('cf_none')}</p><button class="cf-sw" data-cf="swap"><b>${gT('cf_sw_btn')}</b><small>${gT('cf_sw_sub')}</small></button>`;
 let it=S.list.find(x=>x.id===CF.sel);if(!it){it=S.list.find(x=>cfReady(S,x))||S.list[0];CF.sel=it.id;CF.pick=null}
 const t=cfT(it),col=CF_C[t]||'#e8455a',n=S.need(it),eqIds=S.eq.map(x=>x.id);
 const sl=S.list.map(x=>{const tt=cfT(x),cc=CF_C[tt]||'#888';return `<button data-cfs="${x.id}" class="${x.id===it.id?'on':''}" style="${x.id===it.id?`box-shadow:inset 0 0 0 2px ${cc},0 0 14px ${cc}55`:''}" aria-label="T${tt}">${cfIc(x)}<b style="color:${cc}">T${tt}</b>${eqIds.includes(x.id)?'':`<em title="${gT('cf_bag')}"></em>`}${cfReady(S,x)?'<i></i>':''}</button>`}).join('');
 const lad=[4,5,6,7,8].map(x=>`<div><b class="${n&&x===t+1?'nx':''}" style="${x<=t?`background:${CF_C[x]};color:#140c10;box-shadow:0 0 10px ${CF_C[x]}88`:x===t+1?`background:#1b1418;color:${CF_C[x]};box-shadow:inset 0 0 0 2px ${CF_C[x]}`:''}">T${x}</b><span style="${x===t?'color:#fff1dc;font-weight:600':''}">${gT('cf_t'+x)}</span><span>${CF_M[x]}</span></div>`).join('');
 const hero=`<div class="cf-hero"><div class="cf-anv" style="box-shadow:0 0 0 2px ${col},0 0 26px ${col}88,0 16px 30px #000c">${cfIc(it)}</div><p><b>${gEsc(window.__gt.name?window.__gt.name(it):'')}</b><small>T${t} ${gT('cf_t'+t)} · ${gT('cf_lvl',{n:it.il})}${it.gm&&it.gm.length?' · ◆'+it.gm.length:''}${it.sr?' · ★'+it.sr:''}</small></p></div>`;
 if(!n)return `<h3>${gT('cf_t')}</h3><div class="cf-tb"><button class="on">⚒ ${gT('cf_tb_f')}</button><button data-cfx="gem">◆ ${gT('cf_tb_g')}</button><button data-cfx="ench">✨ ${gT('cf_tb_r')}</button><button data-cfx="res">♻ ${gT('cf_tb_d')}</button></div><p class="cf-in">${gT('cf_intro')}</p><div class="cf-sl">${sl}</div>${hero}<div class="cf-lad">${lad}</div><div class="cf-mx"><b>✦ ${gT('cf_max2')}</b><p>${gT('cf_max_h')}</p><button class="cf-go" data-cf="raid">${gT('cf_raid')}</button></div><button class="cf-sw" data-cf="swap"><b>${gT('cf_sw_btn')}</b><small>${gT('cf_sw_sub')}</small></button>`;
 const auto=n.sac?S.auto(it):[];let sac=CF.pick&&CF.pick.length?CF.pick:auto;
 const sacIt=(sac||[]).map(id=>S.G0.inv.find(x=>x.id===id)).filter(Boolean);if(n.sac&&!sacIt.length)sac=null;
 const cells=[],miss=[];
 if(n.sac)cells.push(`<div class="${sac?'ok':'no'}" data-cf="sac" role="button" style="cursor:pointer">${sacIt[0]?cfIc(sacIt[0]):''}<b>${sac?(sacIt.length===2?'2 × T3':'T4 · '+sacIt[0].il):'—'}</b>${sacIt.length===2?gT('cf_sac3'):gT('cf_sac')}</div>`);
 for(const [r,need] of Object.entries(n.raw)){const h=S.res[r]||0,ok=h>=need;if(!ok)miss.push(gT('cf_w_raw',{r:gT('pf_'+r)}));cells.push(`<div class="${ok?'ok':'no'}"><img src="assets/cls/res/${CF_RIMG[r]||r}.webp" alt=""><b>${gFmt(h)}/${need}</b>${gT('pf_'+r)}</div>`)}
 if(n.rare){const h=S.V2.rares.reduce((a,r)=>a+(S.res[r]||0),0);if(!h)miss.push(gT('cf_w_rare'));cells.push(`<div class="${h?'ok':'no'}"><img src="assets/cls/res/meteor.webp" alt=""><b>${Math.min(h,1)}/1</b>${gT('cf_rare')}</div>`)}
 while(cells.length<3)cells.push(n.sac?`<div class="off"><img src="assets/cls/res/meteor.webp" alt=""><b>—</b>${gT('cf_rare_no')}</div>`:`<div class="off"><b>—</b>${gT('cf_sac_no')}</div>`);
 const so=(S.G0.souls||0)>=n.souls;if(!so)miss.push(gT('cf_w_souls'));cells.push(`<div class="${so?'ok':'no'}"><img src="assets/res/souls.webp" alt=""><b>${gFmt(n.souls)}</b>${gT('cf_souls')}</div>`);
 if(n.sac&&!sac)miss.unshift(gT('cf_w_sac'));
 const st=cfStat(it),k=(({4:15.7/9,5:27.3/15.7,6:47.6/27.3,7:83/47.6})[t])||1,ok=!miss.length;
 CF.cur={id:it.id,sac:sac||[],ok};
 return `<h3>${gT('cf_t')}</h3><div class="cf-tb"><button class="on">⚒ ${gT('cf_tb_f')}</button><button data-cfx="gem">◆ ${gT('cf_tb_g')}</button><button data-cfx="ench">✨ ${gT('cf_tb_r')}</button><button data-cfx="res">♻ ${gT('cf_tb_d')}</button></div><p class="cf-in">${gT('cf_intro')}</p><div class="cf-sl">${sl}</div>${hero}<div class="cf-lad">${lad}</div>
 <div class="cf-hd"><b>${gT('cf_need',{t:'T'+(t+1)+' · '+gT('cf_t'+(t+1))})}</b><span>${gT('cf_ok')}</span></div><div class="cf-req">${cells.join('')}</div>
 ${st?`<div class="cf-st"><span style="color:#b8aab8">${gT('cf_'+st[0])}</span><span>${gFmt(st[1])} → <b>${gFmt(Math.round(st[1]*k))}</b> <b style="color:#57d27a">+${Math.round((k-1)*100)}%</b></span></div>`:''}
 ${miss.length?`<p class="cf-miss">${gT('cf_miss',{s:miss.join('; ')})}</p>`:''}
 <button class="cf-go" data-cf="go"${ok?'':' disabled'}>${ok?gT('cf_go',{t:t+1}):gT('cf_lack')}</button>
 <button class="cf-sw" data-cf="swap"><b>${gT('cf_sw_btn')}</b><small>${gT('cf_sw_sub')}</small></button>`}
function cfSacHtml(){const S=cfState(),it=S.list.find(x=>x.id===CF.sel);if(!it){CF.view='main';return cfMainHtml()}
 const m=CF.mode,need=m===4?1:2,P=(CF.tmp||[]).slice(),L=(S.G0.inv||[]).filter(x=>x.id!==it.id&&x.cl&&cfT(x)===(m===4?4:3)).sort((a,b)=>cfFree(b)-cfFree(a)||(a.cl===S.c)-(b.cl===S.c)||a.il-b.il);
 const g=L.map(x=>{const on=P.includes(x.id),fr=cfFree(x),note=x.gm&&x.gm.length?gT('cf_gm'):x.lk?gT('cf_lk'):x.cl===S.c?gT('cf_own'):clsName(x.cl,'m');return `<button data-cfp="${x.id}" class="${on?'on':''}"${fr?'':' disabled'} style="${on?'':`box-shadow:inset 0 0 0 1px ${CF_C[cfT(x)]}66`}">${cfIc(x)}<b style="color:${CF_C[cfT(x)]}">T${cfT(x)} · ${x.il}</b><span style="color:${fr?(x.cl===S.c?'#9d909f':'#c9a7ff'):'#ff8b7a'}">${note}</span>${on?'<i>✓</i>':''}</button>`}).join('');
 const full=P.length===need;
 return `<h3>${gT('cf_sac_t')}</h3><p class="hint">${gT('cf_sac_h')}</p><div class="cf-tab"><button data-cfm="4" class="${m===4?'on':''}">${gT('cf_m4')}</button><button data-cfm="3" class="${m===3?'on':''}">${gT('cf_m3')}</button></div>
 <div class="cf-gr">${g||`<p class="hint" style="grid-column:1/-1">${gT('cf_w_sac')}</p>`}</div>
 <div class="cf-row"><button class="cf-go sec" data-cf="main">${gT('cf_cancel')}</button><button class="cf-go" data-cf="put"${full?'':' disabled'}>${full?gT('cf_put'):gT('cf_more',{n:need-P.length})}</button></div>`}
function cfDoneHtml(){const r=CF.res||{},it=r.it;if(!it){CF.view='main';return cfMainHtml()}const t=cfT(it),col=CF_C[t],b=r.before;
 const st=cfStat(it),S=cfState(),n=S.need(it);
 return `<div class="cf-res"><small>${gT('cf_done')}</small><h3 style="color:#fff1dc;text-shadow:0 0 22px ${col}">T${t} · ${gT('cf_t'+t)}</h3><div class="cf-anv" style="box-shadow:0 0 0 3px ${col},0 0 50px ${col}aa">${cfIc(it)}</div>
 <p style="margin:12px 0 0"><b style="font-size:17px;color:#fff1dc">${gEsc(window.__gt.name?window.__gt.name(it):'')}</b><br><span class="cf-kp">${gT('cf_kept',{l:it.il,g:(it.gm||[]).length,s:it.sr||0})}</span></p>
 ${st&&b?`<div class="cf-two"><div>${gT('cf_'+st[0])}<span style="display:block;color:#8f8394">${gFmt(b)}</span><b>${gFmt(st[1])}</b></div><div>${gT('cf_gain')}<span style="display:block;color:#8f8394">&nbsp;</span><b style="color:#57d27a">+${Math.round((st[1]/b-1)*100)}%</b></div></div>`:''}</div>
 ${n?`<button class="cf-go gold" data-cf="again">${gT('cf_next',{t:t+1,n:gT('cf_t'+(t+1))})}</button>`:''}<button class="cf-go" style="background:#1e1822;color:#e2d6e2;box-shadow:inset 0 0 0 1px #3a2c40;height:48px;font-size:15px" data-cf="main">${gT('cf_back')}</button>`}
function cfSwapHtml(){const S=cfState(),by={};(S.G0.inv||[]).filter(x=>x.cl&&x.cl!==S.c&&cfFree(x)).forEach(x=>{(by[cfT(x)]=by[cfT(x)]||[]).push(x)});
 const ts=Object.keys(by).map(Number).sort((a,b)=>b-a);if(!ts.length)return `<h3>${gT('cf_swap')}</h3><p class="hint">${gT('cf_sw_none')}</p><button class="cf-go sec" style="background:#1e1822;color:#cdbfc8" data-cf="main">${gT('cf_back')}</button>`;
 if(!ts.includes(CF.sw.t))CF.sw={t:ts.find(t=>by[t].length>=4)||ts[0],ids:[],slot:CF.sw.slot};const L=by[CF.sw.t],P=CF.sw.ids.filter(id=>L.some(x=>x.id===id));
 const sl=CF.sw.slot||CF_SL[0],full=P.length===4;
 return `<h3>${gT('cf_swap')}</h3><p class="hint">${gT('cf_sw_h')}</p><div class="cf-tab">${ts.map(t=>`<button data-cft="${t}" class="${t===CF.sw.t?'on':''}">T${t} · ${by[t].length}</button>`).join('')}</div>
 <div class="cf-gr">${L.map(x=>`<button data-cfw="${x.id}" class="${P.includes(x.id)?'on':''}">${cfIc(x)}<b style="color:${CF_C[cfT(x)]}">T${cfT(x)} · ${x.il}</b><span style="color:#c9a7ff">${clsName(x.cl,'m')}</span>${P.includes(x.id)?'<i>✓</i>':''}</button>`).join('')}</div>
 <div class="cf-hd"><b>${gT('cf_sw_get')}</b></div><div class="cf-sl">${CF_SL.map(s=>`<button data-cfo="${s}" class="${s===sl?'on':''}" style="${s===sl?`box-shadow:inset 0 0 0 2px ${CF_C[CF.sw.t]}`:''}">${(()=>{const own=Object.values(S.G0.eq||{}).find(x=>x&&x.slot===s&&x.cl===S.c)||(S.G0.inv||[]).find(x=>x&&x.slot===s&&x.cl===S.c);return window.gearIc?window.gearIc({...(own||{nm:''}),cl:S.c,f:own?own.f||0:0,slot:s,r:[0,2,3,4,5,5,5,5,6][CF.sw.t]||5,t:CF.sw.t},1) /* 14.12: малюнок речі свого класу (gear.js з cls-items-1412) */:s})()}<b style="color:${CF_C[CF.sw.t]}">T${CF.sw.t}</b></button>`).join('')}</div>
 <div class="cf-row"><button class="cf-go sec" data-cf="main">${gT('cf_back')}</button><button class="cf-go" data-cf="swgo"${full?'':' disabled'}>${full?gT('cf_sw_go',{t:CF.sw.t}):gT('cf_sw_more',{n:4-P.length})}</button></div>`}
function cfBind(box){
 box.querySelectorAll('[data-cfx]').forEach(e=>e.onclick=()=>{const k=e.dataset.cfx,g=window.__gt;/* 14.12 (Влад: «на долю секунди табір»): спершу вкладка під вікном, потім закрити вікно — без проміжного кадру */if(window.tabirHide)window.tabirHide();if(g.forgeSub)g.forgeSub(k);else if(g.openTab)g.openTab('forge');clsClose()});
 box.querySelectorAll('[data-cfs]').forEach(e=>e.onclick=()=>{CF.sel=+e.dataset.cfs;CF.pick=null;gHap('light');cfDraw()});
 box.querySelectorAll('[data-cfm]').forEach(e=>e.onclick=()=>{CF.mode=+e.dataset.cfm;CF.tmp=[];cfDraw()});
 box.querySelectorAll('[data-cfp]').forEach(e=>e.onclick=()=>{const id=+e.dataset.cfp,need=CF.mode===4?1:2;let P=(CF.tmp||[]).slice();P=P.includes(id)?P.filter(x=>x!==id):[...P,id];if(P.length>need)P=P.slice(-need);CF.tmp=P;gHap('light');cfDraw()});
 box.querySelectorAll('[data-cft]').forEach(e=>e.onclick=()=>{CF.sw={t:+e.dataset.cft,ids:[],slot:CF.sw.slot};cfDraw()});
 box.querySelectorAll('[data-cfw]').forEach(e=>e.onclick=()=>{const id=+e.dataset.cfw;let P=CF.sw.ids.slice();P=P.includes(id)?P.filter(x=>x!==id):[...P,id];if(P.length>4)P=P.slice(-4);CF.sw.ids=P;gHap('light');cfDraw()});
 box.querySelectorAll('[data-cfo]').forEach(e=>e.onclick=()=>{CF.sw.slot=e.dataset.cfo;cfDraw()});
 box.querySelectorAll('[data-cf]').forEach(e=>e.onclick=()=>{const a=e.dataset.cf;
  if(a==='sac'){CF.view='sac';CF.tmp=(CF.cur&&CF.cur.sac)||[];CF.mode=CF.tmp.length===2?3:4;return cfDraw()}
  if(a==='put'){CF.pick=CF.tmp;CF.view='main';return cfDraw()}
  if(a==='raid'){clsClose();return setTimeout(()=>rdOpen(),60)}
  if(a==='main'||a==='swap'){CF.view=a;return cfDraw()}
  if(a==='again'){CF.view='main';CF.pick=null;return cfDraw()}
  if(a==='go'&&CF.cur&&CF.cur.ok){const S=cfState(),it=S.list.find(x=>x.id===CF.cur.id),st=it&&cfStat(it);
   gAct('clsForge',{id:CF.cur.id,sac:CF.cur.sac},r=>{gHap('heavy');CF.res={it:r.out.it,before:st?st[1]:0};CF.sel=r.out.it.id;CF.pick=null;CF.view='done';cfDraw();window.__gt.redraw()})}
  if(a==='swgo'&&CF.sw.ids.length===4){const t=CF.sw.t;gAct('clsSwap',{ids:CF.sw.ids,slot:CF.sw.slot||CF_SL[0]},r=>{gHap('medium');gToast(gT('cf_sw_ok',{t}));CF.sw.ids=[];CF.view='main';CF.sel=null;cfDraw()})}
 });
}
function clsForgeOpen(){CF.view='main';CF.pick=null;gModal('<div class="cf"></div>',null,null,cfDraw,'clsForge')}
// після кожної синхронізації: рівень класу й класова річ з онлайн-фарму
function clsAfter(r){const c=r&&r.prog&&r.prog.cls;if(!c)return;if(c.ups)gToast(gT('cls_up',{l:G.cls?G.cls.l:''}));if(c.item)gToast(gT('cls_drop',{t:c.item.t}))}

// ===== Етап 3: Арена Вирію (13.12, приватний патч) =====
(function(){
 const X={
  uk:{t:{va_t:'⚔️ Арена Вирію',va_h:'Бої лише між героями з класом. Рейтинг {r} · {w} перемог / {l} поразок · боїв сьогодні {u}/{d}',va_go:'Бій',va_win:'Перемога! Рейтинг {d}, +{p} очок арени',va_lose:'Поразка. Рейтинг {d}, +{p} очок арени',va_lvl:'клас {l}',va_shop:'🏪 Лавка · {p}',va_tk:'🎟️ +1 бій · ⚱️{p}',va_tk_ok:'🎟️ +1 бій · ⚱️ −{p}',va_shop_h:'Очки арени: 🎖️ {p}. Ті самі товари, що й у магазині старої арени.',va_back:'← Арена'},err:{arena_cls:'Героям з класом — лише Арена Вирію (у Профілі)',swamp_cls:'У героя з класом Болота немає'}},
  ru:{t:{va_t:'⚔️ Арена Вирия',va_h:'Бои только между героями с классом. Рейтинг {r} · {w} побед / {l} поражений · боёв сегодня {u}/{d}',va_go:'Бой',va_win:'Победа! Рейтинг {d}, +{p} очков арены',va_lose:'Поражение. Рейтинг {d}, +{p} очков арены',va_lvl:'класс {l}',va_shop:'🏪 Лавка · {p}',va_tk:'🎟️ +1 бой · ⚱️{p}',va_tk_ok:'🎟️ +1 бой · ⚱️ −{p}',va_shop_h:'Очки арены: 🎖️ {p}. Те же товары, что и в магазине старой арены.',va_back:'← Арена'},err:{arena_cls:'Героям с классом — только Арена Вирия (в Профиле)',swamp_cls:'У героя с классом Болота нет'}},
  en:{t:{va_t:'⚔️ Vyrii Arena',va_h:'Fights only between heroes with a class. Rating {r} · {w} wins / {l} losses · fights today {u}/{d}',va_go:'Fight',va_win:'Victory! Rating {d}, +{p} arena points',va_lose:'Defeat. Rating {d}, +{p} arena points',va_lvl:'class {l}',va_shop:'🏪 Shop · {p}',va_tk:'🎟️ +1 fight · ⚱️{p}',va_tk_ok:'🎟️ +1 fight · ⚱️ −{p}',va_shop_h:'Arena points: 🎖️ {p}. Same goods as the old arena shop.',va_back:'← Arena'},err:{arena_cls:'Heroes with a class fight only in the Vyrii Arena (Profile)',swamp_cls:'Heroes with a class have no Swamp'}},
 };
 X.es={t:X.en.t,err:X.en.err};
 for(const k in X)if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,X[k].t);if(I18N[k].err)Object.assign(I18N[k].err,X[k].err)}
})();
function vaOpen(){window.__gt.act('vaInfo',{},r=>vaShow(r.out))}
// 14.12 (Влад: «на арені не зрозуміло, які в мене шанси»): шанс перемоги з класів і Сили (сервер, vaInfo opps[].ch)
(function(){const X={uk:{va_ch_e:'легко',va_ch_n:'рівно',va_ch_h:'важко',va_ch:'Шанс',va_ch_t:'Шанс — якщо тиснеш уміння, щойно вони готові. Вчасні ухили й перебивання додають. Без натискань герой лише б’є звичайними ударами.'},
 ru:{va_ch_e:'легко',va_ch_n:'на равных',va_ch_h:'тяжело',va_ch:'Шанс',va_ch_t:'Шанс — если жмёшь умения, как только они готовы. Вовремя уклоняйся и сбивай — станет выше. Без нажатий герой бьёт только обычными ударами.'},
 en:{va_ch_e:'easy',va_ch_n:'even',va_ch_h:'hard',va_ch:'Chance',va_ch_t:'Chance if you tap skills as soon as they are ready. Timely dodges and interrupts add more. Without taps your hero only does basic attacks.'}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k])})();
const vaChB=c=>{if(c==null)return'';const k=c>=60?'e':c>=40?'n':'h',col=k==='e'?'#6dff8e':k==='n'?'#ffd24a':'#ff7a6e';return `<div style="font-size:12px;margin-top:2px;white-space:nowrap"><span class="hint">${gT('va_ch')}:</span> <b style="color:${col}">${c}% · ${gT('va_ch_'+k)}</b></div>`};
// 14.12 (Влад: «Арену Вирію не маленьким вікном, а нове круте вікно»): Арена Вирію на весь екран під шапкою — банер, мій герой,
// Магазин і +1 бій, суперники великими картками з шансом, рейтинг тижня. Вкладки «Арена Вирію | 🐾 Звірі» ставить tabir.js перед h3.
(function(){const X={uk:{va_sub:'Бої героїв з класом · рейтинг з 1000 щотижня',va_wk:'До кінця тижня: {t}',va_today:'Бої сьогодні',va_rt:'Рейтинг',va_wl:'Перемоги / поразки',va_pw:'Сила',va_opps:'Суперники',va_top:'🏆 Рейтинг тижня',va_top_none:'Цього тижня ще ніхто не бився — будь першим!',va_top_me:'Твоє місце: {p} · 🏆 {r}',va_out:'Бої на сьогодні скінчились. Докупи бій за Попіл або повертайся завтра.',va_rf:'🔄 Інші суперники',va_rf_s:' с',va_tk_q:'Купити ще один бій?',va_tk_qh:'Ціна — ⚱️{p} Попелу. Боїв сьогодні стане {d}. Наступний бій сьогодні коштуватиме ⚱️{n}.',va_tk_yes:'Купити за ⚱️{p}',va_tk_qh0:'Ціна — ⚱️{p} Попелу. Боїв сьогодні стане {d}.'},
 ru:{va_sub:'Бои героев с классом · рейтинг с 1000 каждую неделю',va_wk:'До конца недели: {t}',va_today:'Бои сегодня',va_rt:'Рейтинг',va_wl:'Победы / поражения',va_pw:'Сила',va_opps:'Соперники',va_top:'🏆 Рейтинг недели',va_top_none:'На этой неделе ещё никто не бился — будь первым!',va_top_me:'Твоё место: {p} · 🏆 {r}',va_out:'Бои на сегодня закончились. Докупи бой за Пепел или возвращайся завтра.',va_rf:'🔄 Другие соперники',va_rf_s:' с',va_tk_q:'Купить ещё один бой?',va_tk_qh:'Цена — ⚱️{p} Пепла. Боёв сегодня станет {d}. Следующий бой сегодня будет стоить ⚱️{n}.',va_tk_yes:'Купить за ⚱️{p}',va_tk_qh0:'Цена — ⚱️{p} Пепла. Боёв сегодня станет {d}.'},
 en:{va_sub:'Fights between class heroes · rating resets to 1000 weekly',va_wk:'Week ends in: {t}',va_today:'Fights today',va_rt:'Rating',va_wl:'Wins / losses',va_pw:'Power',va_opps:'Rivals',va_top:'🏆 Weekly ranking',va_top_none:'Nobody has fought this week yet — be the first!',va_top_me:'Your place: {p} · 🏆 {r}',va_out:'No fights left today. Buy a fight for Ash or come back tomorrow.',va_rf:'🔄 Other rivals',va_rf_s:' s',va_tk_q:'Buy one more fight?',va_tk_qh:'Price: ⚱️{p} Ash. Fights today will become {d}. The next one today will cost ⚱️{n}.',va_tk_yes:'Buy for ⚱️{p}',va_tk_qh0:'Price: ⚱️{p} Ash. Fights today will become {d}.'}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k]);
 const st=document.createElement('style');st.textContent=`
#mbox .vaH{margin:2px 0 8px;font-size:21px;text-align:center;letter-spacing:.3px;background:linear-gradient(#ffe7b0,#e0a24a);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none}
.vaBn{position:relative;height:118px;border-radius:16px;overflow:hidden;margin:0 0 10px;background:radial-gradient(ellipse at 78% 60%,#8a4bd066 0%,#0000 55%),radial-gradient(ellipse at 20% 120%,#c0602a55 0%,#0000 60%),linear-gradient(135deg,#2a1830,#140d18 70%);box-shadow:inset 0 0 0 1px #e2b97a55,0 8px 20px #0008}
.vaBn img{position:absolute;right:-6px;bottom:-10px;width:150px;height:150px;object-fit:contain;filter:drop-shadow(0 6px 14px #000c)}
.vaBn .t{position:absolute;left:14px;top:14px;right:140px;text-align:left}.vaBn b{display:block;font-size:15px;color:#ffe2a8;line-height:1.25}.vaBn span{display:block;margin-top:6px;font-size:12px;color:#cdbfd0;line-height:1.3}
.vaBn .wk{display:inline-block;margin-top:10px;font-size:11.5px;color:#f2c98a;background:#0008;padding:3px 9px;border-radius:10px;box-shadow:inset 0 0 0 1px #e2b97a44}
.vaMe{display:flex;gap:12px;align-items:stretch;padding:10px;border-radius:16px;background:linear-gradient(160deg,#241a20,#17111a);box-shadow:inset 0 0 0 1px #3a2c40;margin:0 0 10px}
.vaMe .pt{flex:0 0 96px;height:118px;border-radius:12px;background:radial-gradient(ellipse at 50% 85%,color-mix(in srgb,var(--cc,#c08a40) 40%,transparent) 0%,#0000 65%),#120c14;display:flex;align-items:flex-end;justify-content:center;overflow:hidden;box-shadow:inset 0 0 0 1px #ffffff14}
.vaMe .pt img{width:112px;height:118px;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 4px 6px #000a)}
.vaMe .in{flex:1;min-width:0;text-align:left;display:flex;flex-direction:column;gap:5px}
.vaMe .nm{font-size:15px;font-weight:800;color:#fff0d6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vaMe .cl{font-size:12px;color:#bfb0c4;margin-top:-3px}
.vaMe .g{display:grid;grid-template-columns:1fr 1fr;gap:5px}.vaMe .g div{background:#0006;border-radius:9px;padding:4px 7px;box-shadow:inset 0 0 0 1px #ffffff10}.vaMe .g small{display:block;font-size:10px;color:#9d90a3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vaMe .g b{font-size:14px;color:#ffe2a8}
.vaBar{height:6px;border-radius:3px;background:#0008;overflow:hidden;margin-top:3px}.vaBar .f{height:100%;border-radius:3px;background:linear-gradient(90deg,#e0a24a,#ffd77a)}
.vaAct{display:flex;gap:8px;margin:0 0 12px}.vaAct button{flex:1;min-height:46px;border-radius:14px;font-weight:800;font-size:14px}
.vaSec{display:flex;align-items:center;gap:8px;margin:0 2px 8px;color:#e8c98a;font-weight:800;font-size:13px;text-transform:uppercase;letter-spacing:.8px}.vaSec:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,#e2b97a66,#0000)}
.vaOp{display:flex;gap:10px;align-items:center;padding:8px 10px 8px 8px;margin:0 0 8px;border-radius:16px;background:linear-gradient(100deg,#221822,#151017);box-shadow:inset 0 0 0 1px #3a2c40,0 6px 14px #0006;position:relative;overflow:hidden}
.vaOp:before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--ch,#ffd24a)}
.vaOp .pt{flex:0 0 74px;height:86px;border-radius:12px;background:radial-gradient(ellipse at 50% 90%,color-mix(in srgb,var(--cc,#c08a40) 40%,transparent) 0%,#0000 65%),#110b13;display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
.vaOp .pt img{width:86px;height:88px;object-fit:contain;object-position:50% 100%}
.vaOp .in{flex:1;min-width:0;text-align:left}.vaOp .nm{font-size:14.5px;font-weight:800;color:#fff0d6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vaOp .cl{font-size:11.5px;color:#bfb0c4;margin:1px 0 3px}
.vaOp .sx{display:flex;gap:8px;font-size:12px;color:#e6d6c0;flex-wrap:wrap}.vaOp .chp{display:inline-block;margin-top:5px;font-size:11.5px;font-weight:800;padding:2px 8px;border-radius:9px;background:#0007;color:var(--ch);box-shadow:inset 0 0 0 1px var(--ch)}
.vaOp .go{flex:0 0 74px;height:56px;border-radius:14px;font-size:15px;font-weight:900}
.vaOut{margin:0 0 10px;padding:8px 10px;border-radius:12px;background:#3a1d1a99;color:#ffc9b0;font-size:12.5px;box-shadow:inset 0 0 0 1px #c0603a66;text-align:left}
.vaTopB{width:100%;min-height:48px;border-radius:14px;font-weight:800;font-size:14.5px;margin-top:4px}
.vaTr{display:flex;align-items:center;gap:8px;padding:6px 8px;margin:0 0 5px;border-radius:12px;background:#1c151e;box-shadow:inset 0 0 0 1px #33283a;text-align:left}.vaTr.me{background:#3a2416;box-shadow:inset 0 0 0 1px #e2b97a}
.vaTr .pl{flex:0 0 28px;text-align:center;font-weight:900;color:#e8c98a}.vaTr img{width:38px;height:42px;object-fit:contain;object-position:50% 100%}.vaTr .in{flex:1;min-width:0}.vaTr .nm{font-weight:800;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vaTr small{color:#a89bae;font-size:11px}.vaTr .r{font-weight:900;color:#ffe2a8}
.vaShI{display:flex;align-items:center;gap:10px;padding:10px;margin:0 0 8px;border-radius:14px;background:linear-gradient(100deg,#221822,#151017);box-shadow:inset 0 0 0 1px #3a2c40;text-align:left}.vaShI span{flex:1;font-weight:700}.vaShI button{min-width:84px;min-height:40px;border-radius:12px;font-weight:800}
.vaPts{display:inline-block;margin:0 0 10px;padding:6px 14px;border-radius:12px;background:#0007;box-shadow:inset 0 0 0 1px #e2b97a66;color:#ffe2a8;font-weight:900;font-size:16px}`;document.head.appendChild(st);
})();
const vaFull=()=>{const M=window.__mfull;if(M){M.add('va');M.add('vashop');M.add('vatop')}}; /* game.js вантажиться після cls.js — додаємо на виклику */
const VA_CC={knight:'#5b8de0',mage:'#a060ff',necro:'#4fd08a',archer:'#e0b040',healer:'#ff7aa8'};
const vaChK=c=>c==null?null:c>=60?'e':c>=40?'n':'h',VA_CHC={e:'#6dff8e',n:'#ffd24a',h:'#ff7a6e'};
const vaTL=ms=>{ms=Math.max(0,ms);const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);return d?gT('t_dh',{d,h}):h?gT('t_hm',{h,m}):gT('t_m',{m})};
function vaShow(o){vaFull();
 const G0=window.__gt.G()||{},C=G0.cls||{},me=o.me||{},left=o.used<o.daily,ash=G0.ash||0,pct=Math.min(100,Math.round(o.used/Math.max(1,o.daily)*100));
 const ops=o.opps.map((x,i)=>{const k=vaChK(x.ch),chc=k?VA_CHC[k]:'#8a7d90';return `<div class="vaOp" style="--cc:${VA_CC[x.c]||'#c08a40'};--ch:${chc}"><div class="pt"><img src="${clsSkImg(x.c,x.s,x.sk)}" alt=""></div><div class="in"><div class="nm">${gEsc(x.name)}</div><div class="cl">${gEsc(clsName(x.c,x.s))} · ${gT('va_lvl',{l:x.cl})}</div><div class="sx"><span>⚔️ ${gFmt(x.power)}</span>${x.rating!=null?`<span>🏆 ${x.rating}</span>`:''}</div>${k?`<span class="chp">${gT('va_ch')} ${x.ch}% · ${gT('va_ch_'+k)}</span>`:''}</div><button class="btn pri go" data-i="${i}"${left?'':' disabled'}>${gT('va_go')}</button></div>`}).join('');
 const wk=o.wkEnd?`<div class="wk">⏳ ${gT('va_wk',{t:vaTL(o.wkEnd-Date.now())})}</div>`:'';
 const html=`<h3 class="vaH">${gT('va_t')}</h3>
<div class="vaBn"><img src="assets/vir/arena.webp?v=1" alt=""><div class="t"><b>${gT('va_sub')}</b>${wk}</div></div>
<div class="vaMe" style="--cc:${VA_CC[C.c]||'#c08a40'}"><div class="pt"><img src="${C.c?clsSkImg(C.c,C.s,typeof mySk==='function'?mySk():null):'assets/hero.webp'}" alt=""></div><div class="in">${G0.nick?`<div class="nm">${gEsc(G0.nick)}</div>`:''}<div class="cl">${C.c?gEsc(clsName(C.c,C.s))+' · '+gT('va_lvl',{l:C.l||0}):''}</div>
<div class="g"><div><small>${gT('va_rt')}</small><b>🏆 ${o.rating}</b></div><div><small>${gT('va_wl')}</small><b>${o.w} / ${o.l}</b></div><div><small>${gT('va_pw')}</small><b>⚔️ ${gFmt(me.pw||0)}</b></div><div><small>${gT('va_today')}</small><b>${o.used}/${o.daily}</b><div class="vaBar"><div style="width:${pct}%;height:6px;border-radius:3px;background:linear-gradient(90deg,#e0a24a,#ffd77a)"></div></div></div></div></div></div>
${o.ticket!=null?`<div class="vaAct"><button class="btn" id="vaShopB">${gT('va_shop',{p:gFmt(o.pts||0)})}</button><button class="btn${left?'':' pri'}" id="vaTkB"${ash>=o.ticket?'':' disabled'}>${gT('va_tk',{p:gFmt(o.ticket)})}</button></div>`:''}
${left?'':`<div class="vaOut">${gT('va_out')}</div>`}
<div class="vaSec">${gT('va_opps')}</div>${ops}<button class="btn" id="vaRfB" style="width:100%;margin:2px 0 8px">${gT('va_rf')}</button>${o.opps.some(x=>x.ch!=null)?`<p class="hint" style="font-size:11.5px;margin:2px 4px 10px;text-align:left">${gT('va_ch_t')}</p>`:''}
<button class="btn vaTopB" id="vaTopB">${gT('va_top')}</button>`;
 gModal(html,null,null,()=>{const box=g$('mbox');
  box.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>gAct('vaStart',{i:+e.dataset.i},r=>{clsClose();vaLive(r.out,o.opps[+e.dataset.i])}));
  const tb=box.querySelector('#vaTkB');if(tb)tb.onclick=()=>{gHap('light');gOver(()=>gModal(`<div class="lvB"><div class="big" style="font-size:56px">🎟️</div><h3>${gT('va_tk_q')}</h3><p class="hint">${(o.tnext?gT('va_tk_qh',{p:gFmt(o.ticket),d:o.daily+1,n:gFmt(o.tnext)}):gT('va_tk_qh0',{p:gFmt(o.ticket),d:o.daily+1}))}</p></div>`,gT('va_tk_yes',{p:gFmt(o.ticket)}),()=>{gAct('vaTicket',{},r=>{gToast(gT('va_tk_ok',{p:r.out.price}));gHap('light');setTimeout(()=>{clsClose();setTimeout(()=>vaShow(Object.assign({},o,{daily:r.out.daily,bt:r.out.bt,ticket:r.out.next,tnext:r.out.tnext})),120)},60)})},null,'vatk'))}; /* 14.12 (критик): підтвердження з ціною — Попіл не списується випадковим дотиком */
  const sb=box.querySelector('#vaShopB');if(sb)sb.onclick=()=>{clsClose();setTimeout(()=>vaShopShow(o),120)};
  /* Влад 14.12 (картка): «Інші суперники» безкоштовно, пауза 30 с — сервер теж стежить (rfw) */
  if(o.rfw!=null)window.__vaRfAt=Date.now()+o.rfw;const rb=box.querySelector('#vaRfB');if(rb){const tick=()=>{if(!rb.isConnected)return;const w=Math.ceil(((window.__vaRfAt||0)-Date.now())/1000);rb.disabled=w>0;rb.textContent=gT('va_rf')+(w>0?' · '+w+gT('va_rf_s'):'');if(w>0)setTimeout(tick,1000)};tick();
   rb.onclick=()=>{gHap('light');rb.disabled=true;gAct('vaRefresh',{},r=>{clsClose();setTimeout(()=>vaShow(Object.assign({},o,r.out)),120)})}}
  const tp=box.querySelector('#vaTopB');if(tp)tp.onclick=()=>gAct('vaTop',{},r=>{clsClose();setTimeout(()=>vaTopShow(r.out),120)});
 },'va');
}
function vaTopShow(t){vaFull();
 const rows=(t.rows||[]).map(x=>`<div class="vaTr${x.me?' me':''}"><span class="pl">${x.place<=3?['🥇','🥈','🥉'][x.place-1]:x.place}</span><img src="${clsSkImg(x.c,x.s,x.sk)}" alt=""><div class="in"><div class="nm">${gEsc(x.name)}</div><small>${gEsc(clsName(x.c,x.s))} · ${gT('va_lvl',{l:x.cl})} · ${x.w} / ${x.l}</small></div><span class="r">🏆 ${x.rating}</span></div>`).join('');
 gModal(`<h3 class="vaH">${gT('va_top')}</h3><p class="hint" style="margin:0 0 10px">⏳ ${gT('va_wk',{t:vaTL((t.wkEnd||0)-Date.now())})}</p>${rows||`<p class="hint">${gT('va_top_none')}</p>`}${t.me?`<p class="hint" style="margin:8px 0">${gT('va_top_me',{p:t.me.place,r:t.me.rating})}</p>`:''}<button class="btn vaTopB" id="vaBackB">${gT('va_back')}</button>`,null,null,()=>{const bb=g$('mbox').querySelector('#vaBackB');if(bb)bb.onclick=()=>{clsClose();setTimeout(vaOpen,120)}},'vatop');
}
// 14.12 (Влад: «магазин арени не відмальований нормально» + картка «Так, Лавку для обох арен»): Лавка арени (рішення 11.12) на весь екран
// для героя з класом — картки з артом гри, ліміти тижня, кількість і вибір каменю, уламки яєць. Сервер: arenaShop {item,n,g}, eggFrag {e}.
(function(){const st=document.createElement('style');st.textContent=`
.lvH{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;margin:0 0 12px;background:radial-gradient(ellipse at 15% 50%,#e0a24a33 0%,#0000 60%),linear-gradient(135deg,#2a1c22,#140d18 70%);box-shadow:inset 0 0 0 1px #e2b97a55,0 8px 20px #0008;text-align:left}
.lvH img{width:58px;height:58px;object-fit:contain;filter:drop-shadow(0 4px 8px #000a)}.lvH .p{flex:1;min-width:0}.lvH b{display:block;font-size:24px;color:#ffe2a8;line-height:1.1}.lvH small{display:block;color:#bfb0c4;font-size:11.5px;margin-top:3px}
.lvG{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}
.lvC{all:unset;box-sizing:border-box;position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 8px 8px;border-radius:16px;background:linear-gradient(170deg,#241a22,#151017);box-shadow:inset 0 0 0 1px #3a2c40,0 6px 14px #0006;cursor:pointer;text-align:center;min-width:0}
.lvC .im{position:relative;width:76px;height:64px;display:flex;align-items:center;justify-content:center;border-radius:14px;background:radial-gradient(circle at 50% 60%,color-mix(in srgb,var(--g,#e0a24a) 35%,transparent) 0%,#0000 68%)}
.lvC .im img{max-width:62px;max-height:60px;object-fit:contain;filter:drop-shadow(0 4px 6px #000b)}.lvC .im em{position:absolute;right:-2px;bottom:0;font-style:normal;font-weight:900;font-size:12px;color:#fff;background:#000a;border-radius:8px;padding:0 5px}
.lvC .nm{font-weight:800;font-size:12.5px;color:#fff0d6;line-height:1.2;min-height:30px;display:flex;align-items:center}
.lvC .lim{width:100%;font-size:10.5px;color:#a89bae}.lvC .lb{height:4px;border-radius:2px;background:#0008;overflow:hidden;margin:3px 6px 0}.lvC .lb div{height:4px;background:linear-gradient(90deg,#8a6a3a,#e0a24a)}
.lvC .pr{margin-top:4px;width:100%;box-sizing:border-box;padding:7px 0;border-radius:11px;font-weight:900;font-size:14px;color:#2a1608;background:linear-gradient(#ffd77a,#e0a24a);box-shadow:0 3px 0 #8a5a24}
.lvC.cant .pr{background:#3a2c30;color:#a8909a;box-shadow:none}.lvC.out{opacity:.5}.lvC.out .pr{background:#2a2228;color:#8f8090;box-shadow:none}
.lvC.rare{box-shadow:inset 0 0 0 1px #8fb4ff66,0 6px 14px #0006}.lvC.fr{box-shadow:inset 0 0 0 1px #ffd36a88,0 6px 14px #0006}
.lvF{display:flex;align-items:center;gap:10px;padding:10px;margin:0 0 8px;border-radius:14px;background:linear-gradient(100deg,#241a22,#151017);box-shadow:inset 0 0 0 1px #3a2c40;text-align:left}
.lvF img{width:52px;height:52px;object-fit:contain}.lvF .in{flex:1;min-width:0}.lvF b{font-size:13.5px;color:#fff0d6}.lvF small{display:block;font-size:11px;color:#a89bae;margin-top:2px}
.lvF .bar{height:7px;border-radius:4px;background:#0008;overflow:hidden;margin-top:5px}.lvF .bar div{height:7px;background:linear-gradient(90deg,#c08a40,#ffd77a)}.lvF button{min-width:88px;min-height:40px;border-radius:12px;font-weight:800;font-size:12.5px}
.lvB{text-align:center}.lvB .big{width:120px;height:110px;margin:4px auto 6px;display:flex;align-items:center;justify-content:center;border-radius:20px;background:radial-gradient(circle,#e0a24a44 0%,#0000 70%)}.lvB .big img{max-width:100px;max-height:100px;object-fit:contain;filter:drop-shadow(0 6px 10px #000b)}
.lvB h3{margin:0 0 4px}.lvB .gch{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px 0}.lvB .gch button{all:unset;cursor:pointer;display:flex;align-items:center;gap:4px;padding:6px 10px;border-radius:12px;background:#1e1822;box-shadow:inset 0 0 0 1px #3a2c40;font-size:12.5px;color:#e6d6c0}
.lvB .gch button.on{background:#3a2416;box-shadow:inset 0 0 0 1px #e2b97a;color:#ffe2a8}.lvB .gch img{width:22px;height:22px}
.lvB .q{display:flex;align-items:center;justify-content:center;gap:8px;margin:10px 0}.lvB .q button{min-width:44px;min-height:40px;border-radius:12px;font-weight:900;font-size:18px}.lvB .q b{min-width:36px;font-size:20px;color:#ffe2a8}.lvB .q .qmx{font-size:13px;min-width:60px}
.lvB .tot{font-size:13px;color:#bfb0c4}.lvB .tot b{color:#ffe2a8;font-size:16px}`;document.head.appendChild(st)})();
const LVV_IMG={chest:'res/chest3',gem:'res/cat',stone:'gems/a1',tmk:'res/tmk',egg:'eggs/egg_c',egg_r:'eggs/egg_r',ess:'res/ess',fl:'eggs/frag_l',fy:'eggs/frag_y'},LVV_GL={chest:'#b070ff',gem:'#4fc3ff',stone:'#e0e0ff',tmk:'#6dff8e',egg:'#f1dca6',egg_r:'#8fb4ff',ess:'#ff7ad0',fl:'#ffd36a',fy:'#cfc6b2'},LVV_GEM=['a','h','d','c'];
const lvvImg=(k,g)=>`assets/${k==='stone'&&g?'gems/'+g+'1':LVV_IMG[k]}.webp?v=1`;
const lvvWk=()=>{const d=new Date(),w=(d.getUTCDay()+6)%7;return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-w+7)};
function vaShopShow(o){vaFull();const S=o.lavka,pts=o.pts||0;if(!S){gToast(gT('loading'));return}
 const cards=(S.order||[]).filter(k=>S.items[k]).map(k=>{const it=S.items[k],out=it.left<=0,cant=!out&&pts<it.pts;
  return `<button class="lvC${out?' out':''}${cant?' cant':''}${k==='egg_r'?' rare':''}${k==='fl'||k==='fy'?' fr':''}" data-lv="${k}"${out?' disabled':''} style="--g:${LVV_GL[k]}"><span class="im"><img src="${lvvImg(k)}" alt="">${it.n>1?`<em>×${it.n}</em>`:''}</span><span class="nm">${gT('lv_'+k)}</span><span class="lim">${out?gT('lv_out'):gT('lv_left',{n:it.left,m:it.w})}<div class="lb"><div style="width:${Math.round(it.left/Math.max(1,it.w)*100)}%"></div></div></span><span class="pr">🎖️ ${gFmt(it.pts)}</span></button>`}).join('');
 const fr=['l','y'].map(e=>{const n=(S.eggf||{})[e]||0,need=S.frag||20;return `<div class="lvF"><img src="${lvvImg('f'+e)}" alt=""><div class="in"><b>${gT('lv_f'+e)}</b><small>${n} / ${need} · ${gT('lv_f'+e+'_h')}</small><div class="bar"><div style="width:${Math.min(100,n/need*100)}%"></div></div></div><button class="btn${n>=need?' pri':''}" data-lvx="${e}"${n>=need?'':' disabled'}>${gT('lv_swap')}</button></div>`}).join('');
 gModal(`<h3 class="vaH">🏪 ${gT('lv_t')}</h3><button class="btn" id="vaBackT" style="display:block;width:auto;min-height:0;padding:6px 12px;margin:0 0 8px;font-size:13px">${gT('va_back')}</button><div class="lvH"><img src="assets/ach/arena.webp?v=1" alt=""><div class="p"><b>🎖️ ${gFmt(pts)}</b><small>${gT('arena_pts')}</small><small>⏳ ${gT('lv_hint',{t:vaTL(lvvWk()-Date.now())})}</small></div></div>
<div class="lvG">${cards}</div><div class="vaSec">🥚 ${gT('lv_frag_t')}</div>${fr}<button class="btn vaTopB" id="vaBackB">${gT('va_back')}</button>`,null,null,()=>{const box=g$('mbox');
  box.querySelectorAll('[data-lv]').forEach(e=>e.onclick=()=>{gHap('light');lvvBuy(o,e.dataset.lv)});
  box.querySelectorAll('[data-lvx]').forEach(e=>e.onclick=()=>{e.disabled=true;gAct('eggFrag',{e:e.dataset.lvx},()=>{gHap('heavy');gToast('🥚 '+gT('lv_egg_got',{e:gT('lv_f'+e.dataset.lvx).replace(/^\S+\s+/,'')}));setTimeout(lvvRe,60)})});
  box.querySelectorAll('#vaBackB,#vaBackT').forEach(bb=>bb.onclick=()=>{clsClose();setTimeout(vaOpen,120)});
 },'vashop');
}
function lvvRe(){gAct('vaInfo',{},r=>{clsClose();setTimeout(()=>vaShopShow(r.out),120)})}
function lvvBuy(o,k){const S=o.lavka,it=S&&S.items[k],pts=o.pts||0;if(!it||it.left<=0)return;let n=1,g='';
 const mx=()=>Math.max(1,Math.min(it.left,Math.floor(pts/it.pts)||1));
 const html=()=>`<div class="lvB"><div class="big"><img src="${lvvImg(k,g)}" alt=""></div><h3>${gT('lv_'+k)}${it.n>1?' ×'+it.n:''}</h3><p class="hint" style="margin:0">${gT('lvd_'+k,{s:(window.__gt.G()||{}).maxStage||''})}</p>
${k==='stone'?`<div class="gch"><button data-g=""${g?'':' class="on"'}>🎲 ${gT('lv_rnd')}</button>${LVV_GEM.map(t=>`<button data-g="${t}"${g===t?' class="on"':''}><img src="assets/gems/${t}1.webp?v=1" alt="">${gT('gem_'+t)}</button>`).join('')}</div>`:''}
${it.left>1?`<div class="q"><button class="btn" data-q="-1"${n<=1?' disabled':''}>−</button><b>${n}</b><button class="btn" data-q="1"${n>=it.left?' disabled':''}>+</button><button class="btn qmx" data-q="max">${gT('lv_max')}</button></div>`:''}
<p class="tot">${gT('lv_total')}: <b>🎖️ ${gFmt(n*it.pts)}</b> · ${gT('lv_have')}: 🎖️ ${gFmt(pts)}</p></div>`;
 const bind=()=>{const box=g$('mbox');if(!box)return;const ok=g$('mok');if(ok){ok.textContent='🛒 '+gT('lv_buy')+' · 🎖️'+gFmt(n*it.pts);ok.classList.toggle('dim',pts<n*it.pts)}
  box.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{g=b.dataset.g;gHap('light');re()});
  box.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const q=b.dataset.q;n=q==='max'?mx():Math.max(1,Math.min(it.left,n+(+q)));gHap('light');re()})};
 const re=()=>{const w=g$('mbox').querySelector('.lvB');if(w){w.outerHTML=html();bind()}};
 gOver(()=>gModal(html(),'🛒 '+gT('lv_buy'),()=>{if(pts<n*it.pts){gToast(gT('lv_no_pts',{n:gFmt(n*it.pts-pts)}));return false}const q=n,gg=g;
  gAct('arenaShop',{item:k,n:q,...(k==='stone'&&gg?{g:gg}:{})},()=>{gHap('light');gToast('✓ '+gT('lv_'+k)+(it.n>1?' ×'+it.n*q:q>1?' ×'+q:''));setTimeout(lvvRe,60)})},bind,'vabuy'));
}

// ===== Етап 4: рейдові боси (13.12, приватний патч) =====
(function(){
 const X={
  uk:{t:{rd_t:'👑 Рейд на Князя',rd_h:'Загін 3–5 героїв з класом. Походів сьогодні {n}/{m}. Звичайна річ гарантовано через {c} боїв, рідкісна — через {r}.',rd_d:'Складність {i}: рівень {r}',rd_make:'Зібрати похід',rd_free:'безкоштовно',rd_join:'Приєднатись',rd_start:'Почати бій',rd_wait:'Чекаємо загін: {n}/{min}',rd_none:'Відкритих походів немає — збери свій',rd_win:'👑 Перемога! Досвід класу +{x}',rd_lose:'Поразка. Загін не впорався',rd_item:'Річ з боса: T{t}'},
   err:{raid_mates:'Цей загін — лише для друзів і клану лідера',raid_diff:'Ця складність не для твого рівня',raid_day:'На сьогодні походів досить (10)',raid_gone:'Похід уже почався або розпався',raid_full:'Загін повний',raid_lead:'Почати може лише той, хто зібрав',raid_few:'Потрібно щонайменше 3 героя'}},
  ru:{t:{rd_t:'👑 Рейд на Князя',rd_h:'Отряд 3–5 героев с классом. Походов сегодня {n}/{m}. Обычная вещь гарантированно через {c} боёв, редкая — через {r}.',rd_d:'Сложность {i}: уровень {r}',rd_make:'Собрать поход',rd_free:'бесплатно',rd_join:'Присоединиться',rd_start:'Начать бой',rd_wait:'Ждём отряд: {n}/{min}',rd_none:'Открытых походов нет — собери свой',rd_win:'👑 Победа! Опыт класса +{x}',rd_lose:'Поражение. Отряд не справился',rd_item:'Вещь с босса: T{t}'},
   err:{raid_mates:'Этот отряд — только для друзей и клана лидера',raid_diff:'Эта сложность не для твоего уровня',raid_day:'На сегодня походов достаточно (10)',raid_gone:'Поход уже начался или распался',raid_full:'Отряд полон',raid_lead:'Начать может только тот, кто собрал',raid_few:'Нужно минимум 3 героя'}},
  en:{t:{rd_t:'👑 Prince Raid',rd_h:'A party of 3–5 class heroes. Raids today {n}/{m}. Common item guaranteed in {c} fights, rare in {r}.',rd_d:'Difficulty {i}: level {r}',rd_make:'Start a raid',rd_free:'free',rd_join:'Join',rd_start:'Fight',rd_wait:'Waiting for party: {n}/{min}',rd_none:'No open raids — start your own',rd_win:'👑 Victory! Class XP +{x}',rd_lose:'Defeat. The party fell',rd_item:'Boss item: T{t}'},
   err:{raid_mates:'This party is for the leader\'s friends and clan only',raid_diff:'This difficulty is not for your level',raid_day:'Enough raids for today (10)',raid_gone:'The raid has started or broken up',raid_full:'Party is full',raid_lead:'Only the raid leader can start',raid_few:'Needs at least 3 heroes'}},
 };
 X.es={t:X.en.t,err:X.en.err};
 for(const k in X)if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,X[k].t);if(I18N[k].err)Object.assign(I18N[k].err,X[k].err)}
})();
const rdR=d=>d.hi>999?d.lo+'+':d.lo+'–'+d.hi;
function rdOpen(){gAct('raidInfo',{},r=>{rdGot(r.out.got);if(r.out.fight)return rdLive(r.out.fight);rdShow(r.out)})}
// 14.12 (критик коло 7): підсумок загону — коротким вікном (результат, досвід, речі), а не тостом, що зникає за 2 с
function rdGot(g){(g||[]).forEach(x=>{const L=[`<b style="color:${x.win?'#6dff8e':'#ff7a6e'}">${gT(x.win?'rl_party_win':'rl_party_lose')}</b>`];if(x.xp)L.push(gT('rl_xp',{x:gFmt(x.xp)}));(x.items||[]).forEach(it=>L.push(gT('rl_item',{t:it.t})));
 gModal(`<div style="text-align:center"><div class="big">${x.win?'🏆':'💀'}</div><h3 style="margin:2px 0 6px">${gT('rd_sum_t')}</h3><p class="hint" style="margin:0 0 6px">${gT('rd_d',{i:(x.d||0)+1,r:''}).replace(/:.*$/,'')}</p>${L.map(t=>`<p style="margin:6px 0;font-size:16px">${t}</p>`).join('')}</div>`,'OK',null,null,'rdSum'+(x.id||''))})}
// 14.12 (критик коло 7): ✕ ховає вікно, але не чистить #mbox — опитування тривало до бою. Живе лише видиме вікно з цим елементом.
function rdAlive(id){const e=g$(id),m=document.getElementById('modal');return !!(e&&m&&m.classList.contains('show')&&g$('mbox')&&g$('mbox').contains(e))}
function rdShow(o){
 if(o.wait)return rdWait(o);
 const mine=o.open.find(p=>p.me);
 if(mine)return rdLobby(o,mine);
 const mk=o.diffs.map((d,i)=>`<button class="btn" data-mk="${i}">${gT('rd_make')} · ${gT('rd_d',{i:i+1,r:rdR(d)})} · ${o.cost?('⚱️'+gFmt(o.cost)):gT('rd_free')}</button>`).join('');
 const op=o.open.length?o.open.map(p=>`<div class="card rdl-op"><b>${gT('rd_d',{i:p.d+1,r:rdR(o.diffs[p.d])})}</b><div class="rdl-mini">${p.members.map(m=>`<img src="${m.c?clsSkImg(m.c,m.s,m.sk):'assets/cls/knight_m.webp'}" alt="" title="${gEsc(m.name)}">`).join('')}<span>${gT('rd_cnt',{n:p.members.length,m:o.party.max})}</span></div><p class="hint" style="margin:2px 0">${p.members.map(m=>gEsc(m.name)+' ('+m.lvl+')').join(', ')}</p><button class="btn pri" data-jn="${p.id}">${gT('rd_join')}</button></div>`).join(''):`<p class="hint">${gT('rd_none')}</p>`;
 rdCss();
 gModal(`<h3>${gT('rd_t')}</h3><p class="hint">${gT('rd_h',{n:o.runs,m:o.perDay,c:Math.max(0,o.pity.pc-o.pity.c),r:Math.max(0,o.pity.pr-o.pity.r)})}</p><div style="display:grid;gap:4px">${mk}</div>${op}`,'OK',null,()=>{const box=g$('mbox');
  box.querySelectorAll('[data-mk]').forEach(e=>e.onclick=()=>gAct('raidMake',{d:+e.dataset.mk},rdRe));
  box.querySelectorAll('[data-jn]').forEach(e=>e.onclick=()=>gAct('raidJoin',{id:+e.dataset.jn},rdRe));
 },'rd');
}
// 14.12 (критик коло 7): свою частину зіграв, загін ще б'ється — показуємо свій загін і час до підсумку (raidInfo.wait), а не «Зібрати похід» (тап давав «Ти вже в іншому загоні»)
(function(){const X={uk:{rd_wt_t:'⚔️ Твій загін ще б’ється',rd_wt_h:'Твою частину зараховано. Зіграли {d} з {n}. Підсумок і нагорода — коли зіграють усі або мине час.',rd_wt_in:'Підсумок не пізніше ніж через {t}',rd_live2:'Оновлюється саме',rd_sum_t:'Підсумок загону'},
 ru:{rd_wt_t:'⚔️ Твой отряд ещё сражается',rd_wt_h:'Твоя часть засчитана. Сыграли {d} из {n}. Итог и награда — когда сыграют все или выйдет время.',rd_wt_in:'Итог не позже чем через {t}',rd_live2:'Обновляется само',rd_sum_t:'Итог отряда'},
 en:{rd_wt_t:'⚔️ Your party is still fighting',rd_wt_h:'Your part is in. {d} of {n} have played. The result and reward come when everyone has played or time runs out.',rd_wt_in:'Result within {t}',rd_live2:'Updates live',rd_sum_t:'Party result'}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k])})();
function rdWait(o){rdCss();const w=o.wait,sk=(o.now||Date.now())-Date.now();let tm=0,pt=0;
 const time=()=>{const e=g$('rdwT');if(!e)return;const s=Math.max(0,Math.round((w.until-Date.now()-sk)/1000));e.textContent=gT('rd_wt_in',{t:Math.floor(s/60)+':'+String(s%60).padStart(2,'0')})};
 gModal(`<h3>${gT('rd_t')}</h3><div class="rdl" id="rdWait"><div class="rdl-h"><b>${gT('rd_d',{i:w.d+1,r:rdR(o.diffs[w.d]||{lo:0,hi:0})})}</b></div><p class="rdl-hint" style="margin-top:0"><b style="color:#f5d9a6">${gT('rd_wt_t')}</b></p><p class="hint" id="rdwH" style="margin:4px 2px">${gT('rd_wt_h',{d:w.done,n:w.n})}</p><div id="rdwM" class="hint" style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px 10px;margin:6px 0;min-height:1.2em"></div><p class="hint" id="rdwT" style="margin:2px 0;font-variant-numeric:tabular-nums"></p><div class="rdl-live">${gT('rd_live2')}</div></div>`,'OK',null,()=>{
  const stop=()=>{clearInterval(tm);clearInterval(pt)};
  const peek=()=>{if(!rdAlive('rdWait')){stop();return}const a=window.__gt.api;if(!a)return;a('raidPeek',{id:w.id}).then(r=>{const x=r&&r.out;if(!x||!rdAlive('rdWait'))return;
   if(x.st!=='fight'){stop();clsClose();setTimeout(()=>rdOpen(),120);return}
   const ms=x.mates||[],d=1+ms.filter(m=>m.done).length;g$('rdwH').textContent=gT('rd_wt_h',{d,n:ms.length+1});
   g$('rdwM').innerHTML=ms.map(m=>`<span>${m.done?(m.win?'✅':'💀'):'⚔️'} ${gEsc(m.name)}</span>`).join('')}).catch(()=>{})};
  time();peek();tm=setInterval(()=>{if(!rdAlive('rdWait')){stop();return}time()},1000);pt=setInterval(peek,8000);
 },'rd');
}
const rdRe=r=>{rdGot(r.out.got);clsClose();setTimeout(()=>rdShow(r.out),200)};
// 14.12 (Влад: «чому 1 з 3, чи буде видно, коли хтось зайшов?»): лобі загону як у прототипі рейду — 5 слотів з портретами класу,
// порожні «+» (тап — запросити), підказка «мінімум 3», живе оновлення (raidLobby раз на 4 с, лише читання), «Запросити друзів і клан» (бот).
function rdCss(){if(document.getElementById('rdlCss'))return;const s=document.createElement('style');s.id='rdlCss';s.textContent=`
.rdl{border-radius:12px;padding:10px 8px 8px;background:#16131a;border:1px solid #3a3242;margin:6px 0 0;text-align:center}
.rdl-h{display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin:0 2px 8px;text-align:left}
.rdl-h b{font-size:15px;color:#f5d9a6;line-height:1.2}.rdl-h span{font-size:12px;opacity:.75;white-space:nowrap;font-variant-numeric:tabular-nums}
.rdl-s{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
.rdl-c{position:relative;min-width:0;border-radius:10px;border:1px solid #ffffff2e;background:#0000003a;padding:4px 2px 5px;display:flex;flex-direction:column;align-items:center;gap:1px}
.rdl-c img{width:100%;max-width:62px;aspect-ratio:1;object-fit:contain;filter:drop-shadow(0 3px 3px #000a)}
.rdl-c b{display:block;width:100%;font-size:11px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rdl-c small{display:block;width:100%;font-size:10px;line-height:1.15;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rdl-c.me{border-color:#e2b97a;box-shadow:0 0 0 1px #e2b97a}
.rdl-c.new{animation:rdlIn .6s ease-out}
@keyframes rdlIn{0%{transform:scale(.7);opacity:0;box-shadow:0 0 0 3px #ffd36a}100%{transform:none;opacity:1}}
.rdl-c .tg{position:absolute;top:-7px;left:50%;transform:translateX(-50%);font-size:9px;font-weight:800;line-height:1;color:#1a1208;background:#e2b97a;border-radius:6px;padding:2px 5px;white-space:nowrap}
.rdl-e{border-style:dashed;cursor:pointer;justify-content:center;min-height:96px;color:#e2b97a;font:inherit;-webkit-tap-highlight-color:transparent}
.rdl-e i{font-style:normal;font-size:28px;line-height:1;font-weight:300}
.rdl-e small{opacity:.7;color:#cfc6d8}
.rdl-e.req{border-color:#e2b97a99;background:#e2b97a10}
.rdl-e:disabled{cursor:default;opacity:.55}
.rdl-bar{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:7px 0 0}
.rdl-bar i{height:4px;border-radius:2px;background:#ffffff1c}.rdl-bar i.on{background:#e2b97a}.rdl-bar i.opt{background:#ffffff0d}
.rdl-hint{margin:7px 2px 2px;font-size:13px;line-height:1.3}.rdl-hint.ok{color:#9fe0a8}
.rdl-b{display:grid;gap:5px;margin-top:8px}.rdl-b .row2{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.rdl-live{font-size:11px;opacity:.6;margin-top:6px}
.rdl-live:before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:#6fd68c;margin-right:5px;vertical-align:1px;animation:rdlP 1.6s ease-in-out infinite}
@keyframes rdlP{50%{opacity:.25}}
.rdl-op{margin:4px 0;padding:6px}.rdl-mini{display:flex;align-items:center;gap:3px;justify-content:center;margin:3px 0}.rdl-mini img{width:30px;height:30px;object-fit:contain}.rdl-mini span{font-size:12px;opacity:.75;margin-left:4px}
@media (max-width:340px){.rdl-s{gap:3px}.rdl-c b{font-size:10px}.rdl-c small{font-size:9px}}
`;document.head.appendChild(s)}
(function(){const X={
 uk:{t:{rd_lob_t:'Загін · {n}/{m}',rd_need:'Мінімум {min} героя, щоб почати · ще {k}',rd_ready:'Загін готовий — можна починати. Вільних місць: {k}',rd_full:'Загін повний — до бою!',rd_wait_lead:'Бій починає той, хто зібрав загін',rd_inv:'📨 Запросити друзів і клан',rd_inv_in:'📨 Запросити ще · {s} с',rd_inv_ok:'Запрошення надіслано: {n}',rd_inv_none:'Нікого запросити: усі друзі й клан з класом і потрібним рівнем уже запрошені або не мають класу',rd_slot_req:'потрібен',rd_slot_opt:'вільне',rd_lead:'Лідер',rd_you:'Ви',rd_live:'Оновлюється саме — видно, хто зайшов',rd_cnt:'{n}/{m}',rd_ttl:'⏳ {t}',rd_lvl:'рів. {l}'},err:{raid_inv_wait:'Запрошення вже пішли — ще раз можна за хвилину'}},
 ru:{t:{rd_lob_t:'Отряд · {n}/{m}',rd_need:'Минимум {min} героя, чтобы начать · ещё {k}',rd_ready:'Отряд готов — можно начинать. Свободных мест: {k}',rd_full:'Отряд полон — в бой!',rd_wait_lead:'Бой начинает тот, кто собрал отряд',rd_inv:'📨 Пригласить друзей и клан',rd_inv_in:'📨 Пригласить ещё · {s} с',rd_inv_ok:'Приглашения отправлены: {n}',rd_inv_none:'Некого пригласить: все друзья и клан с классом и нужным уровнем уже приглашены или без класса',rd_slot_req:'нужен',rd_slot_opt:'свободно',rd_lead:'Лидер',rd_you:'Вы',rd_live:'Обновляется само — видно, кто зашёл',rd_cnt:'{n}/{m}',rd_ttl:'⏳ {t}',rd_lvl:'ур. {l}'},err:{raid_inv_wait:'Приглашения уже ушли — ещё раз можно через минуту'}},
 en:{t:{rd_lob_t:'Party · {n}/{m}',rd_need:'At least {min} heroes to start · {k} more',rd_ready:'Party is ready — you can start. Free slots: {k}',rd_full:'Party is full — to battle!',rd_wait_lead:'The party leader starts the fight',rd_inv:'📨 Invite friends & clan',rd_inv_in:'📨 Invite again · {s}s',rd_inv_ok:'Invites sent: {n}',rd_inv_none:'No one to invite: friends and clan with a class and the right level are already invited or have no class',rd_slot_req:'needed',rd_slot_opt:'open',rd_lead:'Leader',rd_you:'You',rd_live:'Updates live — you\'ll see who joins',rd_cnt:'{n}/{m}',rd_ttl:'⏳ {t}',rd_lvl:'lvl {l}'},err:{raid_inv_wait:'Invites already sent — try again in a minute'}}};
 X.es={t:Object.assign({},X.en.t,{rd_lob_t:'Grupo · {n}/{m}',rd_need:'Mínimo {min} héroes para empezar · faltan {k}',rd_inv:'📨 Invitar amigos y clan',rd_inv_ok:'Invitaciones enviadas: {n}',rd_slot_req:'necesario',rd_slot_opt:'libre',rd_lead:'Líder',rd_you:'Tú',rd_live:'Se actualiza solo',rd_lvl:'nv. {l}'}),err:X.en.err};
 for(const k in X)if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,X[k].t);if(I18N[k].err)Object.assign(I18N[k].err,X[k].err)}})();
function rdLobby(o,p0){
 rdCss();
 const L={p:p0,seen:new Set(p0.members.map(m=>m.id)),first:true,skew:(o.now||Date.now())-Date.now(),gap:o.invGap||60000,min:o.party.min,max:o.party.max,diffs:o.diffs,tm:0,inv:0};
 gModal(`<h3>${gT('rd_t')}</h3><div class="rdl" id="rdLob"></div>`,null,null,()=>{rdlDraw(L);
  const tick=()=>{if(!rdAlive('rdLob')){clearInterval(L.tm);clearInterval(L.cd);return}
   const a=window.__gt.api;if(!a)return;a('raidLobby',{id:L.p.id}).then(r=>{const x=r&&r.out;if(!x||!rdAlive('rdLob'))return;
    if(x.st!=='open'){clearInterval(L.tm);clearInterval(L.cd);clsClose();setTimeout(()=>rdOpen(),120);return}
    if(x.now)L.skew=x.now-Date.now();L.p=Object.assign({},L.p,{members:x.members,lead:x.lead,until:x.until,invAt:x.invAt});rdlDraw(L)}).catch(()=>{})};
  L.tm=setInterval(tick,4000);L.cd=setInterval(()=>{if(!rdAlive('rdLob')){clearInterval(L.cd);clearInterval(L.tm);return}rdlTime(L)},1000);
 },'rd');
}
function rdlTime(L){const now=Date.now()+L.skew,t=g$('rdlT');if(t){const s=Math.max(0,Math.round((L.p.until-now)/1000));t.textContent=gT('rd_ttl',{t:Math.floor(s/60)+':'+String(s%60).padStart(2,'0')})}
 const b=g$('rdlInv');if(b&&!L.inv){const w=Math.ceil(((L.p.invAt||0)+L.gap-now)/1000),full=L.p.members.length>=L.max;b.disabled=full||w>0;b.textContent=w>0?gT('rd_inv_in',{s:w}):gT('rd_inv');g$('mbox').querySelectorAll('.rdl-e').forEach(e=>e.disabled=full||w>0)}}
function rdlDraw(L){
 const box=g$('rdLob');if(!box)return;const p=L.p,M=p.members,n=M.length,tu=window.Telegram&&Telegram.WebApp&&Telegram.WebApp.initDataUnsafe&&Telegram.WebApp.initDataUnsafe.user,uid=tu?tu.id:(window.__rdUid||null);
 const d=L.diffs[p.d]||{lo:0,hi:0},cells=[];
 for(let i=0;i<L.max;i++){const m=M[i];
  if(m){const isMe=uid!=null&&+m.id===+uid,lead=i===0;
   cells.push(`<div class="rdl-c${isMe?' me':''}${!L.first&&!L.seen.has(m.id)?' new':''}">${lead?`<span class="tg">${gT('rd_lead')}</span>`:''}<img src="${m.c?clsSkImg(m.c,m.s,m.sk):'assets/cls/knight_m.webp'}" alt=""><b>${gEsc(m.name)}</b><small>${m.c?gEsc(clsName(m.c,m.s)):''}</small><small>${gT('rd_lvl',{l:m.lvl})}</small></div>`)}
  else cells.push(`<button class="rdl-c rdl-e${i<L.min?' req':''}" type="button" data-inv="1"><i>+</i><small>${gT(i<L.min?'rd_slot_req':'rd_slot_opt')}</small></button>`)}
 M.forEach(m=>L.seen.add(m.id));L.first=false;
 const k=Math.max(0,L.min-n),hint=n>=L.max?`<p class="rdl-hint ok">${gT('rd_full')}</p>`:k>0?`<p class="rdl-hint">${gT('rd_need',{min:L.min,k})}</p>`:`<p class="rdl-hint ok">${gT('rd_ready',{k:L.max-n})}</p>`;
 const bar=`<div class="rdl-bar">${Array.from({length:L.max},(_,i)=>`<i class="${i<n?'on':i>=L.min?'opt':''}"></i>`).join('')}</div>`;
 const start=p.lead?`<button class="btn pri" id="rdlGo"${n<L.min?' disabled':''}>${gT('rd_start')}</button>`:`<p class="hint" style="margin:0">${gT('rd_wait_lead')}</p>`;
 box.innerHTML=`<div class="rdl-h"><b>${gT('rd_d',{i:p.d+1,r:rdR(d)})}</b><span id="rdlT"></span></div><div class="rdl-s">${cells.join('')}</div>${bar}${hint}<div class="rdl-b">${start}<div class="row2"><button class="btn" id="rdlInv">${gT('rd_inv')}</button><button class="btn" id="rdlLv">${gT(p.lead?'rd_disband':'rd_leave')}</button></div></div><div class="rdl-live">${gT('rd_live')}</div>`;
 const inv=()=>{if(L.inv)return;L.inv=1;setTimeout(()=>{L.inv=0;rdlTime(L)},2500);gAct('raidInvite',{id:p.id},r=>{L.inv=0;const x=r.out||{};L.p.invAt=Date.now()+L.skew;gToast(x.sent?gT('rd_inv_ok',{n:x.sent}):gT('rd_inv_none'));gHap('light');rdlTime(L)})};
 g$('rdlInv').onclick=inv;box.querySelectorAll('[data-inv]').forEach(e=>e.onclick=inv);
 g$('rdlLv').onclick=()=>gAct('raidLeave',{id:p.id},r=>{clearInterval(L.tm);clearInterval(L.cd);if(r.out.back)gToast(gT('rd_back',{a:gFmt(r.out.back)}));rdRe(r)});
 const go=g$('rdlGo');if(go)go.onclick=()=>gAct('raidStart',{id:p.id},r=>{clearInterval(L.tm);clearInterval(L.cd);if(r.out.fight){clsClose();return rdLive(r.out.fight)}if(r.out.started){clsClose();return setTimeout(()=>rdOpen(),120)}gHap(r.out.win?'heavy':'light');rdRe(r)});
 rdlTime(L);
}

// ===== Етап 5: ремесла (13.12, приватний патч) =====
(function(){
 const N={uk:{smith:'Коваль',jewel:'Ювелір',alch:'Алхімік',tamer:'Приборкувач',rune:'Рунар',
   d_smith:'Копальня Шубіна',d_jewel:'Самоцвітна печера',d_alch:'Мавчине болото',d_tamer:'Звіриний курган',d_rune:'Скарбниця минулої епохи',
   ore:'Зоряна руда',gem:'Сирий самоцвіт',herb:'Чар-трава',bone:'Звірина шкура',silver:'Рунне срібло',meteor:'Метеоритне залізо',crystal:'Зоряний кристал',fern:'Цвіт папороті',heart:'Серце звіра',tablet:'Рунна скрижаль',
   ingot:'Зоряний злиток',whet:'Точило гарту',chisel:'Різець гнізда',crucible:'Тигель переплавки',stone1:'Камінь I',setting:'Срібна оправа',stone6:'Камінь VI–X',mana:'Зілля мани',life:'Зілля життя',xpel:'Еліксир досвіду класу',fernp:'Цвіт-зілля',feed:'Корм',serum:'Сироватка',collar:'Нашийник зграї',pgear5:'Спорядження 5-ї рідкості',runesign:'Рунний знак',runeaf:'Руна властивості',tablet_r:'Скрижаль пам\'яті',
   app:'Учень',jour:'Підмайстер',master:'Майстер',grand:'Великий майстер'}};
 const X={uk:{t:{pf_t:'⛏️ Ремесло',pf_pick:'Обери ремесло',pf_warn:'Ремесло обирається раз і назавжди, як клас. Сировину можна добувати в усіх п\'яти підземеллях, у своєму — ×1,5, а вироби робить лише твоє ремесло.',pf_ok:'Так, назавжди',
   pf_h:'{r}, рівень {l} · 🏮 Ліхтарі {lt}/{cap} · рідкісне гарантовано через {p} походів',pf_dig:'Похід',pf_res:'Сировина',pf_bench:'Верстат',pf_free:'вільно',pf_ready:'готово',pf_craft:'Зробити',pf_lbuy:'🏮 Купити Ліхтар · ⚱️{p} (клан — дешевше)',pf_ltb:'куплених {n}',pf_lgot:'Ліхтар куплено за ⚱️{p}',pf_use:'Ужити',pf_used:'Готово',pf_xb:'Еліксир: +20% досвіду класу ще {m} хв',pf_armed:'Зілля напоготові — діє в наступному рейді',pf_cruc_none:'Немає 3 класових речей одного слота й тиру без каменів',pf_cruc_ok:'Тигель: нова річ T{t}',pf_take:'Забрати готове',pf_goods:'Запас',pf_got:'+{n} {r}',pf_dig_done:'⛏️ Похід завершено',pfd_free:'Ліхтарі',pfd_bought:'куплені',pfd_pity:'до рідкісного',pfd_own:'твоє ×1,5',pfd_res:'Ресурс: {r}',pfd_waves:'4 хвилі й Вартовий',pfd_xp:'досвід класу +{n}',pfd_go:'Увійти · 🏮 1',pfk_0:'Легка',pfk_1:'Середня',pfk_2:'Важка',pfk_lv:'з {n} рівня',pfd_craft:'Верстат і рецепти',pfd_hint:'Кожне з 5 підземель дає сировину свого ремесла. Вхід — 1 Ліхтар (10 щодня, копляться до 30; понад це — купити). Свого ремесла сировини в 1,5 раза більше. Рідкісне — 2% за похід і гарантовано на {p}-му. Бій — 4 хвилі монстрів під твою силу й Вартовий; сировина падає з кожної хвилі, решта й рідкісне — з Вартового.',pfd_scene:'Підземелля ремесел',pfd_scene_s:'Вхід — Ліхтар, здобич — сировина для Верстата',pfd_win:'пройдено',pfd_left:'Ліхтарі: {n} · куплені: {b}',pfd_open:'Підземелля ремесел',pf_guard:'Вартовий',pfb_smith:'Кам’яний Шубін',pfb_jewel:'Кришталева горгулья',pfb_alch:'Болотяна відьма',pfb_tamer:'Звіролов',pfb_rune:'Вартовий скарбниці',pf_rare:'✨ Рідкісне: {r}'},
   err:{va_busy:'Бій арени ще триває — заверши його',va_stale:'Суперники оновились під твою Силу — обери ще раз',va_fast:'Бій закінчився надто швидко — спробуй ще раз',va_none:'Немає бою, який можна завершити',cls_swap:'Для обміну потрібні 4 чужі речі одного тиру без каменів і замка',prof_rare:'Бракує рідкісного матеріалу',market_prof_off:'Продаж ремесел на ринку поки закрито',prof_none:'Спершу обери ремесло',prof_done:'Ремесло вже обрано',prof_lant:'Ліхтарі скінчились — завтра буде ще 10',dig_lv:'Ця складність відкриється з вищим рівнем героя',prof_other:'Це не твоє ремесло',prof_goods:'Цього виробу немає',prof_armed:'Таке зілля вже напоготові',prof_cruc:'Потрібні 3 класові речі одного слота й тиру',prof_cruc_t:'Вище T9 тигель не піднімає',prof_soon:'Цей виріб запрацює пізніше',prof_rank:'Потрібне вище звання',prof_bench:'Верстат зайнятий',prof_res:'Бракує сировини'}}};
 X.uk.t=Object.assign(X.uk.t,Object.fromEntries(Object.entries(N.uk).map(([k,v])=>['pf_'+k,v])));
 // переклади ru/en (14.12, до запуску)
 N.ru={smith:'Кузнец',jewel:'Ювелир',alch:'Алхимик',tamer:'Укротитель',rune:'Рунник',
   d_smith:'Шахта Шубина',d_jewel:'Самоцветная пещера',d_alch:'Мавкино болото',d_tamer:'Звериный курган',d_rune:'Сокровищница минувшей эпохи',
   ore:'Звёздная руда',gem:'Сырой самоцвет',herb:'Чар-трава',bone:'Звериная шкура',silver:'Рунное серебро',meteor:'Метеоритное железо',crystal:'Звёздный кристалл',fern:'Цвет папоротника',heart:'Сердце зверя',tablet:'Рунная скрижаль',
   ingot:'Звёздный слиток',whet:'Точило закалки',chisel:'Резец гнезда',crucible:'Тигель переплавки',stone1:'Камень I',setting:'Серебряная оправа',stone6:'Камень VI–X',mana:'Зелье маны',life:'Зелье жизни',xpel:'Эликсир опыта класса',fernp:'Цвет-зелье',feed:'Корм',serum:'Сыворотка',collar:'Ошейник стаи',pgear5:'Снаряжение 5-й редкости',runesign:'Рунный знак',runeaf:'Руна свойства',tablet_r:'Скрижаль памяти',
   app:'Ученик',jour:'Подмастерье',master:'Мастер',grand:'Великий мастер'};
 N.en={smith:'Smith',jewel:'Jeweller',alch:'Alchemist',tamer:'Tamer',rune:'Runesmith',
   d_smith:'Shubin\'s Mine',d_jewel:'Gem Cave',d_alch:'Mavka Swamp',d_tamer:'Beast Barrow',d_rune:'Vault of a Bygone Age',
   ore:'Star ore',gem:'Rough gem',herb:'Charm herb',bone:'Beast hide',silver:'Rune silver',meteor:'Meteoric iron',crystal:'Star crystal',fern:'Fern flower',heart:'Beast heart',tablet:'Rune tablet',
   ingot:'Star ingot',whet:'Tempering whetstone',chisel:'Socket chisel',crucible:'Remelting crucible',stone1:'Stone I',setting:'Silver setting',stone6:'Stone VI–X',mana:'Mana potion',life:'Life potion',xpel:'Class XP elixir',fernp:'Fern potion',feed:'Feed',serum:'Serum',collar:'Pack collar',pgear5:'Rarity-5 pet gear',runesign:'Rune sign',runeaf:'Property rune',tablet_r:'Memory tablet',
   app:'Apprentice',jour:'Journeyman',master:'Master',grand:'Grandmaster'};
 X.ru={t:{pf_t:'⛏️ Ремесло',pf_pick:'Выбери ремесло',pf_warn:'Ремесло выбирается раз и навсегда, как класс. Сырьё можно добывать во всех пяти подземельях, в своём — ×1,5, а изделия делает только твоё ремесло.',pf_ok:'Да, навсегда',
   pf_h:'{r}, уровень {l} · 🏮 Фонари {lt}/{cap} · редкое гарантировано через {p} походов',pf_dig:'Поход',pf_res:'Сырьё',pf_bench:'Верстак',pf_free:'свободно',pf_ready:'готово',pf_craft:'Сделать',pf_lbuy:'🏮 Купить Фонарь · ⚱️{p} (клан — дешевле)',pf_ltb:'куплено {n}',pf_lgot:'Фонарь куплен за ⚱️{p}',pf_use:'Применить',pf_used:'Готово',pf_xb:'Эликсир: +20% опыта класса ещё {m} мин',pf_armed:'Зелье наготове — действует в следующем рейде',pf_cruc_none:'Нет 3 классовых вещей одного слота и тира без камней',pf_cruc_ok:'Тигель: новая вещь T{t}',pf_take:'Забрать готовое',pf_goods:'Запас',pf_got:'+{n} {r}',pf_dig_done:'⛏️ Поход завершён',pfd_free:'Фонари',pfd_bought:'куплено',pfd_pity:'до редкого',pfd_own:'твоё ×1,5',pfd_res:'Ресурс: {r}',pfd_waves:'4 волны и Страж',pfd_xp:'опыт класса +{n}',pfd_go:'Войти · 🏮 1',pfk_0:'Лёгкая',pfk_1:'Средняя',pfk_2:'Тяжёлая',pfk_lv:'с {n} уровня',pfd_craft:'Верстак и рецепты',pfd_hint:'Каждое из 5 подземелий даёт сырьё своего ремесла. Вход — 1 Фонарь (10 в день, копятся до 30; сверх — купить). Сырья своего ремесла в 1,5 раза больше. Редкое — 2% за поход и гарантировано на {p}-м. Бой — 4 волны монстров под твою силу и Страж; сырьё падает с каждой волны, остальное и редкое — со Стража.',pfd_scene:'Подземелья ремёсел',pfd_scene_s:'Вход — Фонарь, добыча — сырьё для Верстака',pfd_win:'пройдено',pfd_left:'Фонари: {n} · куплено: {b}',pfd_open:'Подземелья ремёсел',pf_guard:'Страж',pfb_smith:'Каменный Шубин',pfb_jewel:'Хрустальная горгулья',pfb_alch:'Болотная ведьма',pfb_tamer:'Зверолов',pfb_rune:'Страж сокровищницы',pf_rare:'✨ Редкое: {r}'},
   err:{va_busy:'Бой арены ещё идёт — заверши его',va_stale:'Соперники обновились под твою Силу — выбери ещё раз',va_fast:'Бой закончился слишком быстро — попробуй ещё раз',va_none:'Нет боя, который можно завершить',cls_swap:'Для обмена нужны 4 чужие вещи одного тира без камней и замка',prof_rare:'Не хватает редкого материала',market_prof_off:'Продажа ремёсел на рынке пока закрыта',prof_none:'Сначала выбери ремесло',prof_done:'Ремесло уже выбрано',prof_lant:'Фонари закончились — завтра будет ещё 10',dig_lv:'Эта сложность откроется с более высоким уровнем героя',prof_other:'Это не твоё ремесло',prof_goods:'Этого изделия нет',prof_armed:'Такое зелье уже наготове',prof_cruc:'Нужны 3 классовые вещи одного слота и тира',prof_cruc_t:'Выше T9 тигель не поднимает',prof_soon:'Это изделие заработает позже',prof_rank:'Нужно звание выше',prof_bench:'Верстак занят',prof_res:'Не хватает сырья'}};
 X.en={t:{pf_t:'⛏️ Craft',pf_pick:'Choose a craft',pf_warn:'The craft is chosen once and forever, like the class. Materials can be gathered in all five dungeons (×1.5 in your own), but only your craft makes the goods.',pf_ok:'Yes, forever',
   pf_h:'{r}, level {l} · 🏮 Lanterns {lt}/{cap} · rare guaranteed in {p} runs',pf_dig:'Run',pf_res:'Materials',pf_bench:'Workbench',pf_free:'free',pf_ready:'ready',pf_craft:'Make',pf_lbuy:'🏮 Buy a Lantern · ⚱️{p} (clan: cheaper)',pf_ltb:'bought {n}',pf_lgot:'Lantern bought for ⚱️{p}',pf_use:'Use',pf_used:'Done',pf_xb:'Elixir: +20% class XP for {m} more min',pf_armed:'Potion ready — works in your next raid',pf_cruc_none:'No 3 class items of the same slot and tier without jewels',pf_cruc_ok:'Crucible: new T{t} item',pf_take:'Collect',pf_goods:'Stock',pf_got:'+{n} {r}',pf_dig_done:'⛏️ Run complete',pfd_free:'Lanterns',pfd_bought:'bought',pfd_pity:'to rare',pfd_own:'yours ×1.5',pfd_res:'Resource: {r}',pfd_waves:'4 waves and a Guardian',pfd_xp:'class XP +{n}',pfd_go:'Enter · 🏮 1',pfk_0:'Easy',pfk_1:'Normal',pfk_2:'Hard',pfk_lv:'from level {n}',pfd_craft:'Workbench and recipes',pfd_hint:'Each of the 5 dungeons gives its craft material. Entry costs 1 Lantern (10 a day, stacking up to 30; buy more if needed). Your own craft dungeon gives 1.5× more. Rare drop: 2% per run, guaranteed on run {p}. The fight is 4 waves scaled to your strength plus a Guardian; material drops from every wave, the rest and the rare one from the Guardian.',pfd_scene:'Craft dungeons',pfd_scene_s:'Entry: a Lantern. Loot: materials for the Workbench',pfd_win:'cleared',pfd_left:'Lanterns: {n} · bought: {b}',pfd_open:'Craft dungeons',pf_guard:'Guardian',pfb_smith:'Stone Shubin',pfb_jewel:'Crystal Gargoyle',pfb_alch:'Bog Witch',pfb_tamer:'Beast Hunter',pfb_rune:'Vault Warden',pf_rare:'✨ Rare: {r}'},
   err:{va_busy:'An arena fight is still on — finish it first',va_stale:'Opponents were updated to your Power — pick again',va_fast:'The fight ended too fast — try again',va_none:'No fight to finish',cls_swap:'Swapping needs 4 foreign items of one tier without gems or lock',prof_rare:'Not enough rare material',market_prof_off:'Selling crafts on the market is closed for now',prof_none:'Choose a craft first',prof_done:'Craft already chosen',prof_lant:'No Lanterns left — 10 more tomorrow',dig_lv:'This difficulty unlocks at a higher hero level',prof_other:'This is not your craft',prof_goods:'You don\'t have this item',prof_armed:'This potion is already ready',prof_cruc:'Needs 3 class items of the same slot and tier',prof_cruc_t:'The crucible can\'t go above T9',prof_soon:'This item will work later',prof_rank:'A higher rank is needed',prof_bench:'The workbench is busy',prof_res:'Not enough materials'}};
 for(const L of ['ru','en'])Object.assign(X[L].t,Object.fromEntries(Object.entries(N[L]).map(([k,v])=>['pf_'+k,v])));
 X.es=X.en;
 for(const k in X)if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,X[k].t);if(I18N[k].err)Object.assign(I18N[k].err,X[k].err)}
})();
const PF_KEYS=['smith','jewel','alch','tamer','rune'];
function pfOpen(){const P=V.pfV;if(!P)return pfPick();pfShow(P)}
function pfPick(){
 const rows=PF_KEYS.map(k=>`<button class="btn" data-p="${k}" style="text-align:left">${gT('pf_'+k)} · <small>${gT('pf_d_'+k)}</small></button>`).join('');
 gModal(`<h3>${gT('pf_pick')}</h3><p class="hint">${gT('pf_warn')}</p><div style="display:grid;gap:4px">${rows}</div>`,'OK',null,()=>{const box=g$('mbox');
  box.querySelectorAll('[data-p]').forEach(e=>e.onclick=()=>{clsClose();setTimeout(()=>gModal(`<div class="big">⚠️</div><h3>${gT('pf_'+e.dataset.p)}</h3><p>${gT('pf_warn')}</p>`,gT('pf_ok'),()=>gAct('profChoose',{p:e.dataset.p},()=>{gHap('medium');window.__gt.redraw();setTimeout(pfOpen,300)}),null,'pfSure'),60)});
 },'pfPick');
}
// значки ремесел (Higgsfield, гілка «Доробити професії і ресурси»): ключ сервера → файл assets/cls/pf
const PF_IMG={memory:'memory',ore:'ore',gem:'rough',herb:'herb',bone:'hide',silver:'silver',meteor:'meteor',crystal:'starcrystal',fern:'fern',heart:'heart',tablet:'tablet',
 ingot:'ingot',whet:'whet',chisel:'chisel',stone1:'gem_might',stone6:'gem_hi',setting:'setting',mana:'p_mana',life:'p_life',xpel:'p_xp',fernp:'p_fern',feed:'feed',serum:'serum',collar:'collar',pgear5:'petgear',runesign:'sign',runeaf:'rune_prop',crucible:'crucible',lantern:'lantern'};
const pfI=(k,sz)=>{const f=PF_IMG[k]||(/^cruc\d$/.test(k)?(k==='cruc9'?'crucible_t9':'crucible'):'');return f?`<img src="assets/cls/pf/${f}.webp" alt="" style="width:${sz||18}px;height:${sz||18}px;vertical-align:-4px;margin-right:2px">`:''};
(function(){ // Ремесло за макетом (13.12): плитки сировини, походи, верстат, картки рецептів з повною ціною
 const X={uk:{pfx_dig:'Походи · 🏮 1 Ліхтар',pfx_rec:'Рецепти',pfx_have:'є {n}',pfx_short:'Бракує сировини',pfx_rank:'Потрібне звання: {r}',pfx_busy:'Верстат зайнятий',pfx_items:'+ 3 класові речі T{t} · у тебе {n}',pfx_rx:'рідкісне іншого ремесла',pfx_min:'{m} хв',pfx_none:'Запас порожній',pfx_xp:'досвід ремесла {x}/{n}',pfx_own:'твоє ×1,5',pfx_nolt:'Ліхтарі скінчились',pfx_slot:'Вільне місце — обери виріб у «Рецептах»',pfx_bh:'2 місця: вироби готуються за часом, потім забери їх',pfx_dsub:'твоя сировина ×1,5 · рідкісне ще через {p}',pfx_rk:'{r} · рівень {l}',pfx_pick:'Обрати, що зробити →',pfx_now:'Можна зробити зараз',pfx_later:'Поки не можна',pfx_mine:'Твоя',pfx_nb:'Від сусідів',pfx_nbh:'Треба менше: із чужих підземель або з ринку'},
  ru:{pfx_dig:'Походы · 🏮 1 Фонарь',pfx_rec:'Рецепты',pfx_have:'есть {n}',pfx_short:'Не хватает сырья',pfx_rank:'Нужно звание: {r}',pfx_busy:'Верстак занят',pfx_items:'+ 3 классовые вещи T{t} · у тебя {n}',pfx_rx:'редкое другого ремесла',pfx_min:'{m} мин',pfx_none:'Запас пуст',pfx_xp:'опыт ремесла {x}/{n}',pfx_own:'твоё ×1,5',pfx_nolt:'Фонари закончились',pfx_slot:'Свободное место — выбери изделие в «Рецептах»',pfx_bh:'2 места: изделия готовятся по времени, потом забери их',pfx_dsub:'твоё сырьё ×1,5 · редкое ещё через {p}',pfx_rk:'{r} · уровень {l}',pfx_pick:'Выбрать, что сделать →',pfx_now:'Можно сделать сейчас',pfx_later:'Пока нельзя',pfx_mine:'Твоё',pfx_nb:'От соседей',pfx_nbh:'Нужно меньше: из чужих подземелий или с рынка'},
  en:{pfx_dig:'Runs · 🏮 1 Lantern',pfx_rec:'Recipes',pfx_have:'have {n}',pfx_short:'Not enough materials',pfx_rank:'Rank needed: {r}',pfx_busy:'Workbench busy',pfx_items:'+ 3 class items T{t} · you have {n}',pfx_rx:'rare of another craft',pfx_min:'{m} min',pfx_none:'Nothing in stock',pfx_xp:'craft xp {x}/{n}',pfx_own:'yours ×1.5',pfx_nolt:'Out of lanterns',pfx_slot:'Free slot — pick an item in Recipes',pfx_bh:'2 slots: items craft over time, then collect them',pfx_dsub:'your material ×1.5 · rare in {p} more',pfx_rk:'{r} · level {l}',pfx_pick:'Pick what to make →',pfx_now:'Can make now',pfx_later:'Not yet',pfx_mine:'Yours',pfx_nb:'From neighbours',pfx_nbh:'You need less: from other dungeons or the market'}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k]);
 if(!document.getElementById('pfxCss')){const st=document.createElement('style');st.id='pfxCss';st.textContent=`
.pfx h4{margin:10px 0 4px;font-size:13px;text-align:left;opacity:.85;letter-spacing:.3px}
.pfx .tiles{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
.pfx .tl{position:relative;background:#0004;border:1px solid #ffffff14;border-radius:10px;padding:4px 2px 3px;text-align:center;font-size:11px;line-height:1.15}
.pfx .tl img{width:34px;height:34px;object-fit:contain;display:block;margin:0 auto 2px}
.pfx .tl b{font-size:13px}.pfx .tl.rare{border-color:#c9a24b88;background:#c9a24b1a}.pfx .tl.dim{opacity:.4}
.pfx button.tl{color:inherit;cursor:pointer}.pfx button.tl.own{border-color:#b48cff;background:#b48cff22}.pfx button.tl:disabled{opacity:.4}
.pfx .bench{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.pfx .bs{background:#0004;border:1px dashed #ffffff22;border-radius:10px;padding:6px;font-size:12px;min-height:58px;display:flex;align-items:center;gap:6px;text-align:left}
.pfx .bs.on{border-style:solid;border-color:#ffffff22}.pfx .bs.done{border-color:#27ae60;background:#27ae6022}
.pfx .bs img{width:36px;height:36px;object-fit:contain}.pfx .pb{height:5px;background:#0006;border-radius:3px;overflow:hidden;margin-top:3px}.pfx .pb i{display:block;height:100%;background:#c9a24b}
.pfx .rc{display:flex;gap:8px;align-items:center;background:#0004;border:1px solid #ffffff14;border-radius:12px;padding:7px;margin:5px 0;text-align:left}
.pfx .rc.no{opacity:.6}.pfx .rc>img{width:44px;height:44px;object-fit:contain;flex:none}
.pfx .rc .nm{font-weight:600;font-size:13px}.pfx .cost{display:flex;flex-wrap:wrap;gap:3px;margin-top:3px}
.pfx .ch{display:inline-flex;align-items:center;gap:2px;background:#ffffff10;border-radius:8px;padding:1px 5px 1px 2px;font-size:11px}
.pfx .ch img{width:16px;height:16px;object-fit:contain}.pfx .ch.bad{background:#c0392b44;color:#ffb3a8}
.pfx .rc .btn{flex:none;min-width:74px;font-size:12px}.pfx .sub{font-size:11px;opacity:.7;margin-top:2px}
.pfx .pfh{display:flex;align-items:center;gap:10px;margin:-2px 0 8px}.pfx .pfh img{width:56px;height:56px;border-radius:12px;object-fit:cover;box-shadow:0 0 0 2px #c9a24b66;flex:none}.pfx .pfh h3{margin:0;font-size:20px;color:#e8a13a}
.pfx .pfd{display:flex;align-items:center;gap:8px;width:100%;padding:8px;border-radius:12px;border:1px solid #c9a24b44;background:linear-gradient(90deg,#5a2e1a88,#0004);color:inherit;text-align:left;cursor:pointer}
.pfx .pfd img{width:40px;height:40px;border-radius:9px;object-fit:cover;flex:none}.pfx .pfd .m{flex:1;min-width:0}.pfx .pfd b{display:block;font-size:14px}.pfx .pfd small{font-size:11px;opacity:.75}.pfx .pfd .lt{font-weight:700;color:#e8a13a;font-size:13px;white-space:nowrap}
.pfx .pftabs{display:flex;gap:3px;margin:8px 0 4px;padding:3px;border-radius:11px;background:#0006}.pfx .pft{flex:1;padding:8px 2px;border:0;border-radius:9px;background:none;color:#bfae9c;font-size:13px;font-weight:600;cursor:pointer}.pfx .pft.on{background:#ffffff1a;color:#fff}
.pfx .pft em{font-style:normal;background:#27ae60;color:#fff;border-radius:8px;padding:0 6px;font-size:11px;margin-left:4px}
.pfx .pfbody{min-height:220px}.pfx .bench.big{grid-template-columns:1fr;margin-top:6px}.pfx .bench.big .bs{min-height:70px;font-size:14px}.pfx .bench.big .bs img{width:52px;height:52px;border-radius:10px}
.pfx .pfgo{width:100%;margin-top:6px;padding:12px}.pfx .tiles.t3{grid-template-columns:repeat(3,1fr)}.pfx .tiles.t3 .tl img{width:48px;height:48px}.pfx .tl img{border-radius:8px}.pfx .rc>img{border-radius:10px}`;document.head.appendChild(st)}
})();
function pfShow(P){
 const now=Date.now(),R=P.res||{},rk=['app','jour','master','grand'],ring=P.ring,me=ring[P.p];
 const img=k=>`assets/cls/pf/${PF_IMG[k]||(/^cruc\d$/.test(k)?'crucible':k)}.webp`,nm=k=>gT('pf_'+(k==='tablet'?'tablet_r':k));
 const RAWS=PF_KEYS.map(k=>ring[k].raw),RARE=PF_KEYS.map(k=>ring[k].rare);
 const tile=(k,n,cls)=>`<div class="tl${cls?' '+cls:''}"><img src="${img(k)}" alt=""><b>${gFmt(n||0)}</b><br>${nm(k)}</div>`;
 const raws=RAWS.map(k=>tile(k,R[k],(R[k]||0)?'':'dim')).join('');
 const rares=RARE.filter(k=>(R[k]||0)>0||k===me.rare).map(k=>tile(k,R[k],'rare'+((R[k]||0)?'':' dim'))).join('');
 const canLt=(P.lt||0)>=1||(P.ltb||0)>0;
 const dig=PF_KEYS.map(k=>`<button class="tl${k===P.p?' own':''}" data-d="${k}"${canLt?'':' disabled'}><img src="${img(ring[k].raw)}" alt="">${gT('pf_d_'+k)}${k===P.p?`<br><small style="color:#c9a24b">${gT('pfx_own')}</small>`:''}</button>`).join('');
 const benchFull=P.bench.length>=P.slots;
 const bench=Array.from({length:P.slots},(_,i)=>{const b=P.bench[i];if(!b)return `<div class="bs"><img src="${img('bench')}" alt="" style="opacity:.35"><span class="hint">${gT('pfx_slot')}</span></div>`;
  const r=P.recipes.find(x=>x.k===b.r),tot=(r?r.min:15)*60000,left=Math.max(0,b.end-now),pc=Math.round(100*(1-left/tot));
  return `<div class="bs on${left?'':' done'}"><img src="${img(b.r==='tablet'?'memory':(/^cruc/.test(b.r)?'crucible':b.r))}" onerror="this.src='${img('ore')}'" alt=""><div style="flex:1"><div>${nm(b.r)}</div><small>${left?gT('pfx_min',{m:Math.ceil(left/60000)}):'✅ '+gT('pf_ready')}</small><div class="pb"><i style="width:${Math.min(100,pc)}%"></i></div></div></div>`}).join('');
 const inv=((window.__gt.G&&window.__gt.G())||{}).inv||[];
 const rec=P.recipes.map(r=>{
  const need=r.raw?Object.entries(r.raw):[[me.raw,r.own],[ring[me.from].raw,r.nb]].filter(([,n])=>n>0);
  if(r.rare)need.push([me.rare,r.rare]);
  let ok=true;const chips=need.map(([k,n])=>{const h=R[k]||0,bad=h<n;if(bad)ok=false;return `<span class="ch${bad?' bad':''}"><img src="${img(k)}" alt="">${n}<small style="opacity:.7">/${gFmt(h)}</small></span>`});
  if(r.rareX){const h=RARE.filter(x=>x!==me.rare).reduce((m,x)=>m+(R[x]||0),0);if(h<1)ok=false;chips.push(`<span class="ch${h<1?' bad':''}">✨1 ${gT('pfx_rx')}</span>`)}
  const cr=/^cruc(\d)$/.exec(r.k),t=cr?+cr[1]:0,ni=t?inv.filter(x=>x.cl&&(x.t||0)===t-1&&!x.lk&&!(x.gm&&x.gm.length)).length:0;
  const rkOk=P.rank>=r.rank,noIt=!!cr&&ni<3,dis=!ok||!rkOk||benchFull||noIt,why=!rkOk?gT('pfx_rank',{r:gT('pf_'+rk[r.rank])}):!ok?gT('pfx_short'):benchFull?gT('pfx_busy'):'';
  return `<div class="rc${rkOk?'':' no'}"><img src="${img(r.k==='tablet'?'memory':(cr?'crucible':r.k))}" onerror="this.src='${img('ore')}'" alt=""><div style="flex:1;min-width:0"><div class="nm">${nm(r.k)}</div><div class="cost">${chips.join('')}<span class="ch">⏱ ${gT('pfx_min',{m:r.min})}</span></div>${cr?`<div class="sub"${ni<3?' style="color:#ffb3a8;opacity:1"':''}>${gT('pfx_items',{t:t-1,n:ni})}</div>`:''}${why?`<div class="sub">${why}</div>`:''}</div><button class="btn${dis?'':' pri'}" data-r="${r.k}"${dis?' disabled':''}>${gT('pf_craft')}</button></div>`}).join('');
 const gk=Object.keys(P.goods).filter(k=>P.goods[k]>0);
 const use=(P.use||[]).filter(k=>(P.goods[k]||0)>0).map(k=>`<button class="btn" data-u="${k}" style="margin:2px"${P.arm&&P.arm[k]?' disabled':''}>${gT('pf_use')}: ${nm(k)}${P.arm&&P.arm[k]?' ✓':''}</button>`).join('')+(P.xb>now?`<p class="hint">${gT('pf_xb',{m:Math.ceil((P.xb-now)/60000)})}</p>`:'')+(Object.keys(P.arm||{}).length?`<p class="hint">${gT('pf_armed')}</p>`:'');
 const goods=gk.length?`<div class="tiles">${gk.map(k=>tile(k==='tablet'?'memory':k,P.goods[k])).join('')}</div>${use}`:`<p class="hint">${gT('pfx_none')}</p>`;
 const xpc=P.need?Math.min(100,Math.round(100*(P.xp||0)/P.need)):0;
 const lbuy=`<button class="btn" id="pfLant" style="margin:2px">${gT(P.lme&&P.lme<P.lsolo?'pf_lbuy_c':'pf_lbuy',{p:gFmt(P.lme||P.lsolo||0)})}</button>${P.ltb?`<span class="hint"> · ${gT('pf_ltb',{n:P.ltb})}</span>`:''}`;
 /* 14.12 (Влад: «все на купу»): вікно Ремесла — шапка, смуга Підземелля, вкладки Верстат / Рецепти / Сировина (макет А) */
 const ready=P.bench.filter(b=>b.end<=now).length;
 const recs=P.recipes.map(r=>{const h=rec.split('<div class="rc').slice(1).find(x=>x.includes('data-r="'+r.k+'"'));return h?'<div class="rc'+h:''});
 const recOk=recs.filter(h=>h&&!/ disabled>/.test(h)),recNo=recs.filter(h=>h&&/ disabled>/.test(h));
 let tab=window.__pfTab;if(!tab||!window.__gtRe)tab=window.__pfTab=ready||P.bench.length>=P.slots||!recOk.length?'bench':'rec';
 const tabs=[['bench',gT('pf_bench'),ready],['rec',gT('pfx_rec'),0],['res',gT('pf_res'),0]].map(([k,t,n])=>`<button class="pft${k===tab?' on':''}" data-tab="${k}">${t}${n?`<em>${n}</em>`:''}</button>`).join('');
 const ltAll=(P.lt||0)+(P.ltb||0);
 const strip=`<button class="pfd" id="pfDng"><img src="${img('lantern')}" alt=""><span class="m"><b>${gT('pf_d_'+P.p)}</b><small>${gT('pfx_dsub',{p:P.pity-P.rp})}</small></span><span class="lt">🏮 ${P.lt}/${P.cap}${P.ltb?` +${P.ltb}`:''} ›</span></button>`;
 const resOwn=[tile(me.raw,R[me.raw],(R[me.raw]||0)?'':'dim'),...RARE.filter(k=>k===me.rare||(R[k]||0)>0).map(k=>tile(k,R[k],'rare'+((R[k]||0)?'':' dim')))].join('');
 const resNb=RAWS.filter(k=>k!==me.raw).map(k=>tile(k,R[k],(R[k]||0)?'':'dim')).join('');
 const body=tab==='bench'?`<div class="bench big">${bench}</div>${ready?`<button class="btn pri pfgo" id="pfTake">${gT('pf_take')} (${ready})</button>`:P.bench.length<P.slots?`<button class="btn pfgo" data-tab="rec">${gT('pfx_pick')}</button>`:''}
   <h4>${gT('pf_goods')}</h4>${goods}<p style="margin:6px 0 0"><button class="btn" id="pfGems" style="width:100%">💎 ${gT('pf_gems_b')}</button></p>`
  :tab==='rec'?`${recOk.length?`<h4>${gT('pfx_now')}</h4>${recOk.join('')}`:''}${recNo.length?`<h4>${gT('pfx_later')}</h4>${recNo.join('')}`:''}`
  :`<h4>${gT('pfx_mine')}</h4><div class="tiles t3">${resOwn}</div><h4>${gT('pfx_nb')}</h4><p class="hint" style="text-align:left;margin:0 0 4px">${gT('pfx_nbh')}</p><div class="tiles t3">${resNb}</div><p style="margin:8px 0 0">${lbuy}</p>`;
 gModal(`<div class="pfx"><div class="pfh"><img src="${img(me.raw)}" alt=""><div style="flex:1;text-align:left;min-width:0"><h3>${gT('pf_'+P.p)}</h3><small class="hint">${gT('pfx_rk',{r:gT('pf_'+rk[P.rank]),l:P.l})}</small><div class="pb"><i style="width:${xpc}%"></i></div></div></div>
  ${strip}<div class="pftabs">${tabs}</div><div class="pfbody">${body}</div></div>`,null,null,()=>{const box=g$('mbox');
  box.querySelectorAll('[data-tab]').forEach(e=>e.onclick=()=>{window.__pfTab=e.dataset.tab;const mb=g$('mbox');window.__gtRe=1;try{pfShow(V.pfV)}finally{window.__gtRe=0}const m2=g$('mbox');if(m2)m2.scrollTop=0});
  const again=()=>{const mb=g$('mbox'),st=mb?mb.scrollTop:0;window.__gtRe=1;try{pfShow(V.pfV)}finally{window.__gtRe=0}const m2=g$('mbox');if(m2)m2.scrollTop=st}; /* 14.12: без закриття-відкриття (вікно блимало) */
  const lb=g$('pfLant');if(lb)lb.onclick=()=>gAct('profLantBuy',{n:1,max:P.lme||P.lsolo},r=>{gHap('light');gToast(gT('pf_lgot',{p:gFmt(r.out.lbuy.cost)}));again()});
  box.querySelectorAll('[data-u]').forEach(e=>e.onclick=()=>pfUse(e.dataset.u,P,again));
  {const dn=g$('pfDng');if(dn)dn.onclick=()=>{clsClose();setTimeout(()=>{if(window.tabirHide)tabirHide();window.__gt.openTab('dng')},120)}} /* 14.12: походи — на окремому екрані Підземелля ремесел */
  const gb=g$('pfGems');if(gb)gb.onclick=()=>{clsClose();setTimeout(()=>pfGems(P),150)};
  box.querySelectorAll('[data-d]').forEach(e=>e.onclick=()=>gAct('profDig',{d:e.dataset.d},r=>{const o=r.out;gHap('medium');clsClose();const fin=()=>gModal(`<div class="big">${pfI(o.raw,72)}</div><h3>${gT('pf_dig_done')}</h3><p style="font-size:20px;font-weight:800">${gT('pf_got',{n:o.n,r:gT('pf_'+o.raw)})}</p>${o.rare?`<p>${pfI(o.rare,36)} ${gT('pf_rare',{r:gT('pf_'+o.rare)})}</p>`:''}`,'OK',()=>{setTimeout(()=>pfShow(V.pfV),60)});if(o.rooms&&window.__gt.pfPlay)window.__gt.pfPlay(o,fin,pfI);else fin()} /* 14.12 (Влад: «похід — нічого немає»): вікно результату походу; 14.12 пізніше — спершу бій походу (dngPlay у game.js) */));
  box.querySelectorAll('[data-r]').forEach(e=>e.onclick=()=>gAct('profCraft',{r:e.dataset.r},()=>{gHap('light');again()}));
  const t=g$('pfTake');if(t)t.onclick=()=>gAct('profCollect',{},()=>{gHap('medium');again()});
 },'pf');
}

// збірка умінь (етапи 2–4): головна гілка + друга. ⏳ поки Книги вмінь немає — лише вибір збірки
(function(){
 const X={uk:{t:{bld_t:'📖 Збірка вмінь',bld_farm:'Фарм монстрів: {p}%',bld_h:'Головна гілка дає 2 уміння й ульту, друга — 1 уміння й пасивне. Змінювати можна будь-коли.',bld_main:'Головна',bld_sec:'друга',bld_cur:'обрано',bld_done:'Збірку змінено'},err:{cls_build:'Такої збірки немає'}},
  ru:{t:{bld_t:'📖 Сборка умений',bld_farm:'Фарм монстров: {p}%',bld_h:'Главная ветка даёт 2 умения и ульту, вторая — 1 умение и пассив. Менять можно когда угодно.',bld_main:'Главная',bld_sec:'вторая',bld_cur:'выбрано',bld_done:'Сборка изменена'},err:{cls_build:'Такой сборки нет'}},
  en:{t:{bld_t:'📖 Skill build',bld_farm:'Monster farming: {p}%',bld_h:'The main branch gives 2 skills and an ultimate, the second gives 1 skill and a passive. Change it any time.',bld_main:'Main',bld_sec:'second',bld_cur:'selected',bld_done:'Build changed'},err:{cls_build:'No such build'}}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,X[k].t);if(I18N[k].err)Object.assign(I18N[k].err,X[k].err)}
})();
function bldOpen(){const B=V&&V.clsB;if(!B)return;const cur=B.bld.join();
 const rows=B.all.map(([a,b],i)=>{const f=B.fm?B.fm[i]:1,fp=Math.round((f-1)*100);return `<button class="btn${[a,b].join()===cur?' pri':''}" data-b="${a},${b}" style="width:100%;margin:3px 0">${gT('bld_main')}: <b>${gEsc(B.br[a]||'')}</b> · ${gT('bld_sec')}: ${gEsc(B.br[b]||'')}${[a,b].join()===cur?' ✓':''}<br><small style="opacity:.8">${gT('bld_farm',{p:(fp>0?'+':'')+fp})}</small></button>`}).join('');
 gModal(`<h3>${gT('bld_t')}</h3><p class="hint">${gT('bld_h')}</p>${rows}`,'OK',null,()=>{const box=g$('mbox');
  box.querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>{const [a,b]=e.dataset.b.split(',').map(Number);gAct('clsBuild',{pri:a,sec:b},()=>{gHap('light');gToast(gT('bld_done'));clsClose();window.__gt.redraw()})})},'clsBld');}

// ===== Брама Вирію (Влад 13.12 18:38): у таборі портал на мапу 6 земель; старих мап у героя з класом немає =====
(function(){
 const X={uk:{t:{gate_t:'🌀 Брама Вирію',gate_h:'Обери землю для походу. Монстри — твого рівня класу, але не вище верху землі.',gate_go:'Іти сюди',gate_cur:'Ти тут',gate_lock:'Відкриється перемогою над рейдовим босом попередньої землі',gate_soon:'Скоро',gate_done:'Перейшов у {l}'},err:{land_lock:'Ця земля ще закрита: переможи рейдового боса попередньої'}},
  ru:{t:{gate_t:'🌀 Врата Вирия',gate_h:'Выбери землю для похода. Монстры — твоего уровня класса, но не выше верха земли.',gate_go:'Идти сюда',gate_cur:'Ты здесь',gate_lock:'Откроется победой над рейдовым боссом предыдущей земли',gate_soon:'Скоро',gate_done:'Перешёл в {l}'},err:{land_lock:'Эта земля ещё закрыта: победи рейдового босса предыдущей'}},
  en:{t:{gate_t:'🌀 Vyrii Gate',gate_h:'Pick a land to roam. Monsters match your class level, capped by the land.',gate_go:'Go here',gate_cur:'You are here',gate_lock:'Opens after you beat the raid boss of the previous land',gate_soon:'Soon',gate_done:'Moved to {l}'},err:{land_lock:'Locked: beat the raid boss of the previous land'}}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,X[k].t);I18N[k].err=Object.assign(I18N[k].err||{},X[k].err)}
})();
function gateOpen(){const v=V&&V.clsV;if(!v||!v.lands)return;
 const rows=v.lands.map((x,i)=>{const st=x.cur?`<button class="btn pri" data-ln="${i}" data-cur="1">${gT('gate_go')}</button>`:!x.open?gT('gate_soon'):x.lock?gT('gate_lock',{n:x.lo}):`<button class="btn pri" data-ln="${i}">${gT('gate_go')}</button>`;
  return `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px;margin:4px 0;border-radius:10px;background:${x.cur?'#b48cff22':'#0003'};border:1px solid ${x.cur?'#b48cff':'#ffffff14'};${x.lock?'opacity:.5':''}"><span style="text-align:left">${x.lock?'🔒 ':''}<b>${i+1}. ${gT('land_'+x.k)}</b><br><small>${x.lo}–${x.hi}</small></span><span>${st}</span></div>`}).join('');
 gModal(`<div style="text-align:center"><img src="assets/vir/brama.webp" style="width:120px;height:120px;object-fit:contain" alt=""></div><h3>${gT('gate_t')}</h3><p class="hint">${gT('gate_h')}</p>${rows}`,'OK',null,()=>{const box=g$('mbox');
  box.querySelectorAll('[data-ln]').forEach(e=>e.onclick=()=>{const i=+e.dataset.ln;/* 14.12: вибір землі відкриває її мапу зі стежками (vmap.js) */if(e.dataset.cur){clsClose();return window.vmapOpen&&window.vmapOpen()}gAct('clsLand',{i},()=>{gHap('light');gToast(gT('gate_done',{l:gT('land_'+v.lands[i].k)}));clsClose();window.__gt.redraw();setTimeout(()=>window.vmapOpen&&window.vmapOpen(),80)})})},'clsGate');}

// ===== Сцена бою Вирію (14.12, Влад: «на арені немає героїв, просто текст»): обидва герої малюнками класу, удари, числа шкоди, стани =====
(function(){const X={uk:{t:{vs_win:'Перемога!',vs_lose:'Поразка',vs_rt:'Рейтинг',vs_pts:'очок арени',vs_next:'До суперників'}},ru:{t:{vs_win:'Победа!',vs_lose:'Поражение',vs_rt:'Рейтинг',vs_pts:'очков арены',vs_next:'К соперникам'}},en:{t:{vs_win:'Victory!',vs_lose:'Defeat',vs_rt:'Rating',vs_pts:'arena points',vs_next:'Back to rivals'}}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k].t)})();
const VS_COL={knight:'#f2f2f2',mage:'#ff8a3d',necro:'#7dff9b',archer:'#f3d27a',healer:'#c58cff',boss:'#ff4d4d'};
const VS_ST={stun:'💫',burn:'🔥',poison:'☠️',plague:'☠️',rot:'🦠',bleed:'🩸',chill:'❄️',mark:'🎯',hex:'🕯️',weak:'🥀',vuln:'💢',expose:'💢',jinx:'👁️',healcut:'🚫',storm:'⚡',light:'✨'};
const VS_MIN={golem:'🗿',upyr:'🦇',wolf:'🐺',wolves:'🐺'};
function vsCss(){if(document.getElementById('vsCss'))return;const s=document.createElement('style');s.id='vsCss';s.textContent=`
.vsSt{position:relative;height:232px;margin:2px -6px 6px;border-radius:12px;overflow:hidden;background:linear-gradient(#0000 40%,#000a),radial-gradient(ellipse at 50% 120%,#6b4a2acc 0%,#0000 60%),#1a1220 url(assets/bg1.webp?v=1) center 40%/cover;box-shadow:inset 0 0 40px #000a}
.vsSt:before{content:'';position:absolute;left:0;right:0;bottom:0;height:56px;background:linear-gradient(#0000,#0006);pointer-events:none}
.vsU{position:absolute;bottom:6px;width:47%;display:flex;flex-direction:column;align-items:center;transition:transform .12s}
.vsU.l{left:1%}.vsU.r{right:1%}
.vsHd{width:92%;font-size:11px;line-height:1.15;text-align:center;color:#eee;text-shadow:0 1px 2px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vsBar{width:92%;height:9px;background:#0008;border-radius:5px;overflow:hidden;margin:2px 0 0;box-shadow:0 0 0 1px #fff2}
.vsBar i{display:block;height:100%;width:100%;transition:width .15s}
.vsIc{height:16px;font-size:12px;line-height:16px;margin-top:1px;letter-spacing:1px}
.vsIm{position:relative;height:150px;width:150px;display:flex;align-items:flex-end;justify-content:center}
.vsIm{will-change:transform}.vsN,.vsSk{will-change:transform,opacity}.vsIm img{max-height:150px;max-width:150px;object-fit:contain;filter:drop-shadow(0 6px 6px #000a);transition:filter .1s}
.vsIm:after{content:'';position:absolute;bottom:-4px;left:22%;right:22%;height:12px;border-radius:50%;background:#0008;z-index:-1}
.vsU.r .vsIm img{transform:scaleX(-1)}
.vsU.boss .vsIm img{transform:none}
.vsU.hit .vsIm{animation:vsShake .22s}.vsU.big .vsIm{animation:vsShake2 .32s}
.vsU.hit img{filter:drop-shadow(0 0 7px #ff3b3b) brightness(1.3)}.vsU.big img{filter:drop-shadow(0 0 12px #ff2a2a) drop-shadow(0 0 4px #fff) brightness(1.55)}
.vsU.wind .vsIm img{filter:drop-shadow(0 0 10px #ff3b3b) drop-shadow(0 0 4px #ff3b3b)}
.vsU.l.lunge{transform:translateX(14px)}.vsU.r.lunge{transform:translateX(-14px)}
.vsU.aura .vsIm img{filter:drop-shadow(0 0 12px var(--c)) drop-shadow(0 0 4px var(--c))}
.vsU.ko .vsIm img{filter:grayscale(1) brightness(.5);transform:rotate(-80deg) translateY(30px);transition:transform .7s,filter .7s;opacity:.7}
.vsU.r.ko .vsIm img{transform:scaleX(-1) rotate(-80deg) translateY(30px)}
.vsN{position:absolute;left:50%;top:38%;font-weight:800;font-size:16px;color:#ff5a4f;text-shadow:0 0 3px #000,0 2px 2px #000;pointer-events:none;animation:vsUp .9s ease-out forwards;white-space:nowrap}
.vsN.big{font-size:22px;color:#ffd24a}.vsN.heal{color:#6dff8e}
.vsSk{position:absolute;left:50%;top:62px;z-index:2;transform:translateX(-50%);font-size:11px;font-weight:700;padding:1px 7px;border-radius:9px;background:#000a;color:var(--c);box-shadow:0 0 0 1px var(--c);white-space:nowrap;animation:vsFade 1.1s forwards;pointer-events:none}
.vsP{position:absolute;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle,#fff 0,var(--c) 45%,#0000 70%);box-shadow:0 0 14px var(--c);pointer-events:none;z-index:3}
.vsP.arrow{width:30px;height:3px;border-radius:2px;background:linear-gradient(90deg,#0000,var(--c) 40%,#fff);box-shadow:0 0 6px var(--c)}
.vsSl{position:absolute;width:90px;height:90px;border-radius:50%;border:4px solid #0000;border-top-color:var(--c);filter:drop-shadow(0 0 6px var(--c));pointer-events:none;animation:vsSlash .28s ease-out forwards;z-index:3}
.vsBn{position:absolute;left:0;right:0;top:40%;text-align:center;font-size:26px;font-weight:900;color:#ffd24a;text-shadow:0 0 12px #000,0 2px 0 #000;animation:vsPop .5s ease-out;z-index:4}
.vsBn.lose{color:#d0d0d0}
@keyframes vsShake{0%,100%{transform:none}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
@keyframes vsShake2{0%,100%{transform:none}20%{transform:translate(-9px,2px)}50%{transform:translate(8px,-2px)}80%{transform:translate(-5px,1px)}}
@keyframes vsUp{0%{transform:translate(-50%,0) scale(.6);opacity:0}15%{transform:translate(-50%,-6px) scale(1.15);opacity:1}100%{transform:translate(-50%,-52px) scale(1);opacity:0}}
@keyframes vsFade{0%{opacity:0}12%{opacity:1}75%{opacity:1}100%{opacity:0}}
@keyframes vsSlash{0%{transform:rotate(-70deg) scale(.6);opacity:1}100%{transform:rotate(80deg) scale(1.05);opacity:0}}
@keyframes vsPop{0%{transform:scale(.3);opacity:0}70%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}`;document.head.appendChild(s)}
// L/R: {img,name,sub,cls,boss}; ids смужок здоров'я передаються, щоб старий код оновлення лишився робочим
/* 14.12 (критик): у бою свій герой — ім'я гравця (нік або ім'я в Telegram), як у суперників, а не «Мандрівник» */const vsMe=x=>{const G=window.__gt.G()||{},w=window.Telegram&&Telegram.WebApp,u=(w&&w.initDataUnsafe&&w.initDataUnsafe.user)||{};return String((x&&x.name)||G.nick||u.first_name||gT('hero_name')).slice(0,16)};
function vsHtml(L,R,hl,hr,ml){vsCss();const u=(x,side,hid,mid)=>`<div class="vsU ${side}${x.boss?' boss':''}" id="vs${side}"><div class="vsHd"><b>${gEsc(x.name||'')}</b>${x.sub?' · '+gEsc(x.sub):''}</div>
 <div class="vsBar"><i id="${hid}" style="background:linear-gradient(90deg,${side==='l'?'#2f9a52,#5fd07c':'#a5281e,#e2574c'})"></i></div>${mid?`<div class="vsBar" style="height:5px"><i id="${mid}" style="background:#2e86de"></i></div>`:''}
 <div class="vsIc" id="vsI${side}"></div><div class="vsIm"><img src="${x.img}" alt=""></div></div>`;
 return `<div class="vsSt" id="vsSt">${u(L,'l',hl,ml)}${u(R,'r',hr)}</div>`}
// 14.12 (критик стенду): після бою вікно мовчки поверталось до списку, тост перекривався — екран підсумку
function vsResult(win,L,R,lines,next,bt){vsCss();const card=(x,w)=>`<div style="flex:1;text-align:center;min-width:0"><div style="height:118px;display:flex;align-items:flex-end;justify-content:center"><img src="${x.img}" alt="" style="max-height:118px;max-width:100%;object-fit:contain;${x.flip?'transform:scaleX(-1);':''}${w?'filter:drop-shadow(0 0 10px #ffd24a)':'filter:grayscale(1) brightness(.55)'}"></div><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${gEsc(x.name||'')}</b><small class="hint">${gEsc(x.sub||'')}</small></div>`;
 gModal(`<div style="text-align:center"><div class="big">${win?'🏆':'💀'}</div><h3 style="margin:2px 0 8px;color:${win?'#ffd24a':'#d0d0d0'}">${gT(win?'vs_win':'vs_lose')}</h3><div style="display:flex;gap:6px;align-items:flex-end">${card(L,win)}<b style="font-size:22px;padding-bottom:40px">⚔️</b>${card(R,!win)}</div>${lines.map(x=>`<p style="margin:6px 0;font-size:16px">${x}</p>`).join('')}</div>`,gT(bt||'vs_next'),()=>{if(next)setTimeout(next,120)},null,'vsRes')}
// 14.12 (Влад: «на таких боях має бути анімація тих чи інших скілів»): ефекти з прототипу рейду — src/vfxst.js (стани над ціллю, удари, лікування,
// руни слуг, знак замаху) і src/fx2d.js (снаряди класу: куля, стріла, душа, зілля). Вантажаться окремо; не завантажились — лишаються прості ефекти сцени.
const LV_SHOT={mage:'orb',archer:'arrow',necro:'soul',healer:'flask'},LV_FLY={mage:350,necro:300,archer:300,healer:150};
function lvFxLoad(cb){const need=[['VFXST','src/vfxst.js?v=1'],['FX2D','src/fx2d.js?v=1']].filter(x=>!window[x[0]]);let n=0;if(!need.length)return cb();
 need.forEach(([,u])=>{const e=document.createElement('script');e.src=u;e.onload=e.onerror=()=>{if(++n===need.length)cb()};document.head.appendChild(e)})}
function vsMk(gl,gr,cl,cr){ // gl/gr — функції, що повертають об'єкт бійця (hp, maxhp, cd, kit, cast, st, dots, stun …)
 const st=g$('vsSt'),U={l:g$('vsl'),r:g$('vsr')},C={l:VS_COL[cl]||'#fff',r:VS_COL[cr]||'#fff'},prev={l:null,r:null},acc={l:0,r:0,h:{l:0,r:0}},cdp={l:{},r:{}},lastL={l:0,r:0};
 const fl=(el,cls,ms)=>{el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);clearTimeout(el['_t'+cls]);el['_t'+cls]=setTimeout(()=>el.classList.remove(cls),ms)};
 const num=(side,v,big,heal)=>{const n=document.createElement('div');n.className='vsN'+(big?' big':'')+(heal?' heal':'');n.textContent=(heal?'+':'-')+Math.round(v);n.style.marginLeft=(Math.random()*40-20)+'px';U[side].appendChild(n);setTimeout(()=>n.remove(),950)};
 const box=()=>st.getBoundingClientRect();
 let FXV=null;const mS={l:{},r:{}},mC={l:null,r:null};
 const GEO=side=>{const f=GEO0(side);let c=null,t=0;return()=>{const n=performance.now();if(c&&n-t<250)return c;c=f();t=n;return c}}; /* 14.12 (Влад: «бої зависають»): розміри героїв — раз на 250 мс, а не двічі на кадр */
 const GEO0=side=>()=>{const im=U[side]&&U[side].querySelector('img');if(!im||!st.isConnected)return null;const b=box(),r=im.getBoundingClientRect(),sq=Math.abs((im.naturalWidth||1)-(im.naturalHeight||1))<4,dir=side==='l'?1:-1;
  return sq?{x:r.left-b.left+r.width*.2,y:r.top-b.top+r.height*.03,w:r.width*.6,h:r.height*.95,dir}:{x:r.left-b.left+r.width*.08,y:r.top-b.top+r.height*.04,w:r.width*.84,h:r.height*.94,dir}};
 lvFxLoad(()=>{const V=window.VFXST;if(!V||!st.isConnected)return;try{const n=performance.now();V.init(st);V.unit('l',GEO('l'));V.unit('r',GEO('r'));V.clear('l',n);V.clear('r',n)}catch(e){return}FXV=V;
  let lf=0;const loop=()=>{if(!st.isConnected){if(window.FX2D)FX2D.clear();return}const n=performance.now();if(n-lf>=31){lf=n;try{V.frame(n);if(window.FX2D)FX2D.draw(st,n)}catch(e){}}requestAnimationFrame(loop)}; /* 14.12: ефекти 30 кадрів/с — на телефоні 60 з’їдали процесор */requestAnimationFrame(loop)});
 const fxShot=(from,to,s)=>{const k=LV_SHOT[from==='l'?cl:cr];if(!FXV||!window.FX2D||!k||s.kind==='hit')return false;const g0=GEO(from)();if(!g0)return false;const n=performance.now(),dur=LV_FLY[from==='l'?cl:cr]||300;
  FX2D.shot(k,{p0:[g0.x+g0.w*(g0.dir>0?.78:.22),g0.y+g0.h*.36],tgt:()=>{const g=GEO(to)();return g?[g.x+g.w/2,g.y+g.h*.36]:[g0.x,g0.y]},dur,t0:n,sc:k==='arrow'?.6:.9,L:k==='arrow'?60:40,fc:'#c8442c',gone:()=>!st.isConnected});
  setTimeout(()=>{if(FXV&&st.isConnected)FXV.hit(to,performance.now(),C[from])},dur);return true};
 const at=side=>{const b=box(),r=U[side].querySelector('img').getBoundingClientRect();return [r.left-b.left+r.width/2,r.top-b.top+r.height*0.42]};
 const shot=(from,s)=>{const to=from==='l'?'r':'l',c=C[from],[x0,y0]=at(from),[x1,y1]=at(to);if(fxShot(from,to,s))return;
  if(s.kind==='hit'||from==='r'&&cr==='boss'&&!s.kind){const e=document.createElement('div');e.className='vsSl';e.style.setProperty('--c',c);e.style.left=(x1-45)+'px';e.style.top=(y1-45)+'px';st.appendChild(e);setTimeout(()=>e.remove(),320);fl(U[from],'lunge',160);if(FXV)setTimeout(()=>{if(FXV&&st.isConnected)FXV.hit(to,performance.now(),c)},120);return}
  const p=document.createElement('div');p.className='vsP'+((from==='l'?cl:cr)==='archer'?' arrow':'');p.style.setProperty('--c',c);p.style.left=x0+'px';p.style.top=y0+'px';
  const ang=Math.atan2(y1-y0,x1-x0)*180/Math.PI;st.appendChild(p);p.animate([{transform:`translate(-50%,-50%) rotate(${ang}deg)`},{transform:`translate(${x1-x0}px,${y1-y0}px) translate(-50%,-50%) rotate(${ang}deg)`}],{duration:320,easing:'ease-in'}).onfinish=()=>p.remove()};
 const label=(side,s)=>{const n=U[side].querySelectorAll('.vsSk').length;if(n>=3)return;const e=document.createElement('div');e.className='vsSk';e.style.top=(62+n*20)+'px';e.style.setProperty('--c',C[side]);e.textContent=window.bkNm?window.bkNm(s.n||s.id):(s.n||s.id);U[side].appendChild(e);setTimeout(()=>e.remove(),1100)};
 const icons=(f)=>{if(!f)return '';const o=[];if(f.stun>0&&!FXV)o.push('💫');if(f.inv>0)o.push('🧊');if(f.undying>0)o.push('✨');if(f.buf&&f.buf.dr&&f.buf.dr.t>0)o.push('🛡️');if(f.parry>0)o.push('⚔️');
  for(const k in (f.st||{}))if(f.st[k]&&f.st[k].t>0&&VS_ST[k]&&k!=='stun'&&!(FXV&&FXV.ST[k]))o.push(VS_ST[k]);for(const d of (f.dots||[]))if(d.t>0&&VS_ST[d.s]&&!(FXV&&FXV.ST[d.s]))o.push(VS_ST[d.s]); /* стани, які vfxst малює над ціллю, — не емодзі */
  if(f.servant>0)o.push('💀');for(const m of (f.mins||[]))if(m.t>0)o.push(VS_MIN[m.k]||'👻');if(f.pack>0)o.push('🐺');return [...new Set(o)].slice(0,7).join('')};
 let last=0;
 const tick=(now)=>{const F={l:gl(),r:gr()};for(const side of ['l','r']){const f=F[side];if(!f)continue;const p=prev[side];
   if(p!=null){const dv=p-f.hp;if(dv>0)acc[side]+=dv;else if(dv<0)acc.h[side]+=-dv}prev[side]=f.hp;
   // уміння: відкат щойно почався → назва над героєм, снаряд або удар
   for(const s of (f.kit||[])){const c=(f.cd&&f.cd[s.id])||0,pc=cdp[side][s.id]||0;if(c>pc+0.4&&s.id!=='evade'){label(side,s);if(s.dmg||s.dot||(s.st&&!s.self))shot(side,s);else if(s.self||s.heal||s.summon||s.minion||s.pack){U[side].style.setProperty('--c',C[side]);fl(U[side],'aura',600);if(FXV){const n=performance.now();if(s.heal||(s.self&&(s.self.heal||s.self.hot)))FXV.heal(side,n,1);if(s.summon||s.minion||s.pack)FXV.summon(side,n,C[side])}}}cdp[side][s.id]=c}
   const w=!!(f.cast&&(f.cast.danger||f.cast.kind==='cast'||f.cast.kind==='hit'));U[side].classList.toggle('wind',w&&side==='r');
   if(FXV){const n=performance.now(),act={};if(f.st)for(const k in f.st)if(f.st[k]&&f.st[k].t>0&&FXV.ST[k])act[k]=f.st[k].t;if(f.dots)for(const d of f.dots)if(d.t>0&&FXV.ST[d.s])act[d.s]=Math.max(act[d.s]||0,d.t);if(f.stun>0)act.stun=f.stun;
    for(const k in act){if(!FXV.has(side,k)||act[k]>(mS[side][k]||0)+.3)FXV.add(side,k,n,act[k]*1000+150);mS[side][k]=act[k]}for(const k of FXV.list(side))if(!act[k]){FXV.del(side,k,n);delete mS[side][k]}
    const cs=f.cast||null;if(side==='r'&&cs&&cs!==mC.r&&cs.danger&&cs.end>cs.start)FXV.swing('r',n,(cs.end-cs.start)*1000,350);mC[side]=cs} /* знак замаху: золоте вікно в останні 0,35 с */
   const ic=g$('vsI'+side);if(ic){const h=icons(f);if(ic.textContent!==h)ic.textContent=h}}
  if(now-last>240){last=now;for(const side of ['l','r']){const f=F[side];if(!f)continue;const v=acc[side];
   if(v>=1){const big=v>=0.06*f.maxhp;num(side,v,big,false);fl(U[side],big?'big':'hit',big?330:230);const o=side==='l'?'r':'l';if(now-lastL[o]>350&&!(F[o]&&F[o].kit&&F[o].kit.length&&Object.keys(cdp[o]).length===0)){lastL[o]=now;fl(U[o],'lunge',150)}acc[side]=0}
   if(acc.h[side]>=Math.max(1,0.01*f.maxhp)){num(side,acc.h[side],false,true);acc.h[side]=0}}}};
 const end=win=>{const F={l:gl(),r:gr()};const lose=win?'r':'l';U[lose].classList.add('ko');const b=document.createElement('div');b.className='vsBn'+(win?'':' lose');b.textContent=(win?'🏆 ':'💀 ')+gT(win?'vs_win':'vs_lose');st.appendChild(b)};
 return {tick,end}}

// ===== Живий бій на Арені Вирію (13.12): рушій пісочниці в браузері (src/vae.js), той самий, що переграє сервер =====
(function(){
 const X={uk:{t:{vl_go:'Бій!',vl_draw:'🏹 Постріл — тисни, коли смуга зелена',vl_ha:'Б’єшся сам: лук натягується сам, тисни «🏹 Постріл», коли смуга зелена, — влучний постріл сильніший. Між пострілами тисни вміння.',vl_warn:'⚠️ Замах!',vl_end:'Бій завершено',vl_h:'Б’єшся сам: тисни вміння, щойно вони готові, а між ними — «⚔️ Удар». Вчасно ухиляйся, відбивай і перебивай.'}},
  ru:{t:{vl_go:'Бой!',vl_draw:'🏹 Выстрел — жми, когда полоса зелёная',vl_ha:'Бьёшься сам: лук натягивается сам, жми «🏹 Выстрел», когда полоса зелёная, — меткий выстрел сильнее. Между выстрелами жми умения.',vl_warn:'⚠️ Замах!',vl_end:'Бой окончен',vl_h:'Бьёшься сам: жми умения, как только они готовы, а между ними — «⚔️ Удар». Вовремя уклоняйся, отбивай и сбивай.'}},
  en:{t:{vl_go:'Fight!',vl_draw:'🏹 Shoot — tap when the bar turns green',vl_ha:'You fight yourself: the bow draws on its own, tap 🏹 Shoot when the bar is green for a stronger precise shot. Use skills in between.',vl_warn:'⚠️ Wind-up!',vl_end:'Fight over',vl_h:'You fight yourself: tap skills as soon as they are ready and ⚔️ Strike in between. Dodge, parry and interrupt in time.'}}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k].t);
})();
function vaeLoad(cb){if(window.VAE)return cb();const s=document.createElement('script');s.src='src/vae.js?v=7';s.onload=cb;s.onerror=()=>gToast('⚠️');document.head.appendChild(s)}
// сцена живого бою: герої видно (Влад 14.12: «на арені немає героїв, просто текст»)
function lvStage(L,R,flipR){return `<div style="position:relative;height:178px;margin:6px 0;border-radius:12px;overflow:hidden;background:#1a1220 url(assets/bg1.webp?v=1) center 40%/cover;box-shadow:inset 0 -40px 40px #000a"><img id="lvL" src="${L}" alt="" style="position:absolute;left:2%;bottom:0;height:94%;max-width:48%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 6px 8px #000c);transition:transform .12s,filter .12s"><b style="position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);font-size:26px;opacity:.85">⚔️</b><img id="lvR" src="${R}" alt="" style="position:absolute;right:2%;bottom:0;height:94%;max-width:48%;object-fit:contain;object-position:bottom;${flipR?'transform:scaleX(-1);':''}filter:drop-shadow(0 6px 8px #000c);transition:transform .12s,filter .12s"></div>`}
function lvHit(id,flip){const e=g$(id);if(!e)return;e.style.filter='drop-shadow(0 6px 8px #000c) brightness(1.9)';e.style.transform=(flip?'scaleX(-1) ':'')+'translateX('+(id==='lvL'?-6:6)+'px)';setTimeout(()=>{e.style.filter='drop-shadow(0 6px 8px #000c)';e.style.transform=flip?'scaleX(-1)':''},140)}
function lvImg(c,s,sk){return clsSkImg(c,s,sk)}
// 14.12 (Влад: «Скіли на арені мають бути картинками як ти промальовував. І у рейдах також»): значки вмінь у кнопках живого бою — ті самі атласи, що й у Книзі.
// Уміння рушія шукаємо в дереві за назвою (дерево — з bkInfo, раз за сесію, лише читання); не знайдене останнє вміння гілки — ульта гілки;
// створіння Некроманта — окремий атлас necro_cr.webp (голем, Упир, вовки); таймінгові кнопки (b −1) — знак. На відкаті значок сіріє.
const BKT={},BK_CR={'Кістяний голем':0,'Упир':1,'Чумні вовки':2},BK_TM={ward:'🪞',soul:'👻',parry:'🛡️',potion:'🧪',evade:'💨'};
(function(){if(document.getElementById('bkIcCss'))return;const st=document.createElement('style');st.id='bkIcCss';
 st.textContent='.bkic{display:block;width:44px;height:44px;margin:0 auto 3px;background-size:2100% 300%;background-repeat:no-repeat;border-radius:8px;transition:filter .2s}.bkic.cr{background-size:300% 100%}.bkic.tm{font-size:28px;line-height:44px;text-align:center}.bkcd .bkic{filter:grayscale(1) brightness(.55)}';
 document.head.appendChild(st)})();
function bkTreeGet(c,cb){if(!c)return;const x=BKT[c];if(x&&x.t){cb(x.t);return}if(x){x.w.push(cb);return}const a=window.__gt&&window.__gt.api;if(!a)return;
 const y=BKT[c]={w:[cb]};Promise.resolve(a('bkInfo',{})).then(r=>{const t=r&&r.out&&r.out.tree;if(!t){delete BKT[c];return}y.t=t;y.w.splice(0).forEach(f=>{try{f(t)}catch(e){}})}).catch(()=>{delete BKT[c]})}
function bkSkIc(c,t,kit,s){if(!s)return '';if(BK_TM[s.id])return `<span class="bkic tm">${BK_TM[s.id]}</span>`;
 if(c==='necro'&&BK_CR[s.n]!=null)return `<span class="bkic cr" style="background-image:url(assets/cls/sk/necro_cr.webp);background-position:${BK_CR[s.n]*50}% 0"></span>`;
 if(!t||!(s.b>=0)||!t[s.b])return '';const N=t[s.b].nodes||[];let i=-1,v=0;
 for(let j=0;j<N.length&&i<0;j++){const q=(N[j].v||[]).findIndex(x=>x.n===s.n);if(q>=0){i=j;v=N[j].t==='p'?0:q}}
 if(i<0){const own=kit.filter(x=>x.b>=0);if(own[own.length-1]!==s)return '';i=N.findIndex(n=>n.t==='u');v=0;if(i<0)return ''}
 return `<span class="bkic" style="background-image:url(assets/cls/sk/${c}.webp);background-position:${(i*3+v)*5}% ${s.b*50}%"></span>`}
const bkSkNow=(c,kit,s)=>bkSkIc(c,BKT[c]&&BKT[c].t,kit,s);
// дерева ще немає — кнопки вже на екрані, значки дописуємо, коли прийде
function bkSkFill(c,kit){bkTreeGet(c,t=>{const box=g$('mbox');if(!box)return;kit.forEach(s=>{const b=box.querySelector(`[data-k="${s.id}"]`);if(!b||b.querySelector('.bkic'))return;const h=bkSkIc(c,t,kit,s);if(h)b.insertAdjacentHTML('afterbegin',h)})})}
const bkSlotsOf=b=>Array.isArray(b)&&Array.isArray(b[2])&&b[2].length===4?b[2]:undefined; /* 14.12: слоти Книги — як у сервера (fight.ts slotsOf) */
// 14.12 (Влад: «бої зависають»): щотіку (20 разів/с) пишемо в DOM лише те, що змінилось — смужки з кроком 0,5%, перезарядка цілими секундами (останню — десятими)
const vsW=(id,f)=>{const e=g$(id);if(!e)return;const v=Math.round(Math.max(0,Math.min(1,f||0))*200)/2;if(e._w!==v){e._w=v;e.style.width=v+'%'}};
const vsT=(e,t)=>{if(e&&e._t!==t){e._t=t;e.textContent=t}};
const vsCd=(box,h)=>{let L=box._cd;if(!L||!L.length||!L[0].isConnected)L=box._cd=[...box.querySelectorAll('[data-cd]')];for(const e of L){const c=h.cd[e.dataset.cd]||0,t=c>0?(c>=1?Math.ceil(c):c.toFixed(1))+'с':'';if(e._t!==t){e._t=t;e.textContent=t;e.parentNode.classList.toggle('bkcd',c>0)}}};
// 14.12 (Влад: «має бути звичайна кнопка атаки, поки скіли й ульта перезаряджаються»): ⚔️ Удар — звичайна атака за дотиком.
// Рушій (engine.ts "atk"): удар, коли замах майже готовий (≤ P.atkWin); дотик раніше ставиться в чергу й б'є, щойно можна. Смужка — готовність.
(function(){const X={uk:{vl_atk:'⚔️ Удар'},ru:{vl_atk:'⚔️ Удар'},en:{vl_atk:'⚔️ Strike'}};X.es=X.en;for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k])})();
const vsAtkB=id=>`<button class="btn pri" id="${id}" style="width:100%;margin:2px;position:relative;overflow:hidden">${gT('vl_atk')}<i id="${id}F" style="position:absolute;left:0;bottom:0;height:4px;width:0;background:#ffd24a"></i></button>`;
const vsAtkQ=(E,h,id,push)=>{const b=g$(id),W=(E.P&&E.P.atkWin)||0.15;let q=false;if(b)b.onclick=()=>{q=true;b.classList.add('on')};
 return ok=>{if(!b)return;const rd=!h.draw&&!h.cast&&h.stun<=0&&h.swing<=W;vsW(id+'F',h.cast?0:1-Math.max(0,h.swing-W)/(1-W));if(q&&ok&&rd){q=false;b.classList.remove('on');push('atk')}}};
/* 14.12 (скарга «не можу нікого вбити», Лучник 1 з 15): лук натягується сам; кнопка — «Постріл», смуга показує натяг, зелена — влучний момент */
const vsDrawB=id=>`<button class="btn pri" id="${id}" style="width:100%;margin:2px;position:relative;overflow:hidden;touch-action:manipulation">${gT('vl_draw')}<i id="${id}F" style="position:absolute;left:0;bottom:0;height:6px;width:0;background:#ffd24a"></i></button>`;
const vsDrawQ=(E,h,id,push)=>{const b=g$(id);if(b){b.onpointerdown=ev=>{if(ev)ev.preventDefault();if(h.cast&&h.cast.draw)push('rel');else push('draw')};b.oncontextmenu=ev=>ev.preventDefault()}
 return ()=>{if(!b)return;const c=h.cast&&h.cast.draw?h.cast:null,f=g$(id+'F');if(!c){vsW(id+'F',0);return}const P=E.P||{},W=((P.drawWin||0.2)+(P.winPerAgi||0)*(h.A||0))/2,e=E.now()-c.start-c.ideal;
  vsW(id+'F',(E.now()-c.start)/c.ideal);const g=Math.abs(e)<W?'#6dff8e':e>0?'#ff7a6e':'#ffd24a';if(f&&f._g!==g){f._g=g;f.style.background=g}}};
function vaLive(o,oi){vaeLoad(()=>{const E=window.VAE,q=Math.pow(Math.max(0.1,Math.min(10,o.k||1)),0.25);E.seed(o.seed); /* 14.12: як сервер arenaE (FIGHT.comp 0,5 → √(k^0,5)); було √k — 5% боїв показували не той підсумок */
 const a=E.mkHero(o.me.c,o.me.b[0],o.me.b[1],{skill:'mid',powMul:q,inp:[],slots:bkSlotsOf(o.me.b)}),d=E.mkHero(o.opp.c,o.opp.b[0],o.opp.b[1],{skill:'auto',smart:0.6,powMul:1/q,slots:bkSlotsOf(o.opp.b)});
 const inp=[];E.stepInit();let done=false,tm=null;const push=id=>{if(done)return;const t=E.now();inp.push([t,id]);a.inp.push([t,id]);gHap('light')};
 const btns=a.kit.map(s=>`<button class="btn" data-k="${s.id}" style="flex:1;min-width:30%;margin:2px">${bkSkNow(o.me.c,a.kit,s)}${gEsc(window.bkNm?window.bkNm(s.n||s.id):(s.n||s.id))}<br><small class="hint" data-cd="${s.id}"></small></button>`).join('')+(a.draw?vsDrawB('vlDraw'):vsAtkB('vlAtk'));
 const bar=(id,c)=>`<div style="height:10px;background:#0004;border-radius:5px;overflow:hidden;margin:2px 0"><i id="${id}" style="display:block;height:100%;width:100%;background:${c}"></i></div>`;
 const mySex=(window.__gt.G().cls||{}).s,op=oi||{},oSex=o.opp.s||op.s||'m';
 // 14.12 (Влад: «на арені немає героїв, просто текст»): сцена з обома героями — смужки над головами, числа шкоди, удари, стани, нокаут
 const scene=vsHtml({img:lvImg(o.me.c,mySex,mySk()),name:vsMe(o.me),sub:clsName(o.me.c,mySex)},{img:lvImg(o.opp.c,oSex,o.opp.sk||op.sk),name:o.opp.name,sub:clsName(o.opp.c,oSex)+(op.cl!=null?' · '+gT('va_lvl',{l:op.cl}):'')},'vlHa','vlHd','vlMa');
 gModal(`${scene}<p class="hint" id="vlWarn" style="min-height:1.2em;margin:2px 0;text-align:center"></p><div style="display:flex;flex-wrap:wrap">${btns}</div><p class="hint">${gT(a.draw?'vl_ha':'vl_h')}</p>`,null,null, /* 14.12: «Бій!» закривав вікно й здавав бій — бій іде сам, ✕ = достроково */()=>{const box=g$('mbox');const S=vsMk(()=>a,()=>d,o.me.c,o.opp.c);
  box.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>push(e.dataset.k));bkSkFill(o.me.c,a.kit);
  const AQ=vsAtkQ(E,a,'vlAtk',push);const DQ=vsDrawQ(E,a,'vlDraw',push);
  const fin=()=>{if(done)return;done=true;clearInterval(tm);gAct('vaFinish',{inp},r=>{const f=r.out;gHap(f.win?'heavy':'light');clsClose();vsResult(!!f.win,{img:lvImg(o.me.c,mySex,mySk()),name:vsMe(o.me),sub:clsName(o.me.c,mySex)},{img:lvImg(o.opp.c,oSex,o.opp.sk||op.sk),name:o.opp.name,sub:clsName(o.opp.c,oSex),flip:1},[`🏆 ${gT('vs_rt')} <b style="color:${f.delta>=0?'#6dff8e':'#ff7a6e'}">${f.delta>0?'+':''}${f.delta}</b>`,`🎖️ <b>+${f.pts}</b> ${gT('vs_pts')}`],vaOpen)})};
  tm=setInterval(()=>{if(!g$('vlHa')){fin();return}AQ(d.hp>0);DQ();if(E.step(a,d)){clearInterval(tm);S.tick(performance.now());S.end(E.result(a,d)>=1);setTimeout(fin,1300);return}
   S.tick(performance.now());vsW('vlHa',a.hp/a.maxhp);vsW('vlHd',d.hp/d.maxhp);vsW('vlMa',a.mana/a.manaMax);
   vsT(g$('vlWarn'),d.cast&&(d.cast.danger||d.cast.kind==='cast'||d.cast.kind==='hit')?gT('vl_warn'):'');
   vsCd(box,a)},50);
 },'vaLive');})}

// живий бій у рейді: кожен грає свою частину з власним зерном; сервер переграє (raidFinish)
(function(){const X={uk:{t:{rl_t:'👑 Бій з Князем',rl_party:'Загін',rl_wait:'Твою частину зараховано. Підсумок — коли зіграють усі.'}},ru:{t:{rl_t:'👑 Бой с Князем',rl_party:'Отряд',rl_wait:'Твоя часть засчитана. Итог — когда сыграют все.'}},en:{t:{rl_t:'👑 Prince fight',rl_party:'Party',rl_wait:'Your part is in. The result comes when everyone has played.'}}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k].t)})();
function rdLive(o){vaeLoad(()=>{const E=window.VAE;E.stepInit();E.seed(o.seed);
 const h=E.mkHero(o.c,o.b[0],o.b[1],{skill:'mid',boss:1,smart:1,powMul:o.r,inp:[],slots:bkSlotsOf(o.b)}),g=E.bossGen(h,{party:1,partyMul:o.r,n:o.n,hpk:o.hpk}); /* 14.12: розмір загону й здоров'я боса — як у raidFinish */
 const inp=[];let done=false,tm=null;const push=id=>{if(done)return;const t=E.now();inp.push([t,id]);h.inp.push([t,id]);gHap('light')};
 const btns=h.kit.map(s=>`<button class="btn" data-k="${s.id}" style="flex:1;min-width:30%;margin:2px">${bkSkNow(o.c,h.kit,s)}${gEsc(window.bkNm?window.bkNm(s.n||s.id):(s.n||s.id))}<br><small class="hint" data-cd="${s.id}"></small></button>`).join('')+(h.draw?vsDrawB('rlDraw'):vsAtkB('rlAtk'));
 const bar=(id,c)=>`<div style="height:10px;background:#0004;border-radius:5px;overflow:hidden;margin:2px 0"><i id="${id}" style="display:block;height:100%;width:100%;background:${c}"></i></div>`;
 const mySex=(window.__gt.G().cls||{}).s,scene=vsHtml({img:lvImg(o.c,mySex,mySk()),name:vsMe(o),sub:clsName(o.c,mySex)},{img:'assets/vir/knyaz.webp?v=1',name:gT('rl_t'),boss:1},'rlH','rlB','rlM');
 gModal(`${scene}<p class="hint" id="rlWarn" style="min-height:1.2em;margin:2px 0;text-align:center"></p><p class="hint" style="margin:0">${gT('rl_party')}</p>${bar('rlP','#e67e22')}<div id="rlMates" class="hint" style="display:flex;flex-wrap:wrap;gap:4px 10px;margin:2px 0;min-height:1.2em"></div><div style="display:flex;flex-wrap:wrap">${btns}</div><p class="hint">${gT(h.draw?'vl_ha':'vl_h')}</p>`,null,null, /* 14.12: «Бій!» закривав вікно й здавав бій — бій іде сам, ✕ = достроково */()=>{const box=g$('mbox');let LB=null;const S=vsMk(()=>h,()=>E.curBoss()||LB,o.c,'boss'); /* 14.12: після кінця бою рушій скидає боса (BOSS=null) — тримаємо останнього, щоб показати нокаут і банер */
  box.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>push(e.dataset.k));bkSkFill(o.c,h.kit);
  const AQ=vsAtkQ(E,h,'rlAtk',push);const DQ=vsDrawQ(E,h,'rlDraw',push);
  // товариші: хто ще б'ється, хто переміг (лише читання, раз на 8 с; Влад 13.12 — загін має бачити одне одного)
  const peek=()=>{if(done||!g$('rlMates'))return;const a=window.__gt.api;if(!a)return;a('raidPeek',{id:o.id}).then(r=>{const el=g$('rlMates');if(!el||!r||!r.out)return;el.innerHTML=(r.out.mates||[]).map(m=>`<span>${m.done?(m.win?'✅':'💀'):'⚔️'} ${gEsc(m.name)}</span>`).join('')}).catch(()=>{})};
  peek();const pt=setInterval(()=>{if(done||!rdAlive('rlMates')){clearInterval(pt);return}peek()},8000);
  const fin=()=>{if(done)return;done=true;clearInterval(tm);clearInterval(pt);gAct('raidFinish',{id:o.id,inp},r=>{const x=r.out;gHap(x.mine.win?'heavy':'light');clsClose();rdEnd(o,x,mySex)})};
  tm=setInterval(()=>{if(!rdAlive('rlH')){fin();return}{const B0=E.curBoss();AQ(!!B0&&B0.hp>0)}DQ();const st=g.next();const B=E.curBoss()||LB;if(B)LB=B;
   if(st.done||!B){clearInterval(tm);if(B){S.tick(performance.now());S.end(st.done&&st.value?!!st.value.win:B.hp<=0)}setTimeout(fin,B?1300:0);return}
   S.tick(performance.now());vsW('rlH',h.hp/h.maxhp);vsW('rlM',h.mana/h.manaMax);vsW('rlB',B.hp/B.maxhp);vsW('rlP',B.party.hp/B.party.max);
   vsT(g$('rlWarn'),B.cast&&B.cast.danger?gT('vl_warn'):'');
   vsCd(box,h)},50);
 },'rdLive');})}

// 14.12 (критик стенду, коло 6): після бою рейду — екран результату (як в Арені Вирію), а не тихе закриття в табір.
// Моя частина: перемога/поразка й скільки лишилось у Князя; підсумок загону — якщо вже є (got), інакше «чекаємо решту».
(function(){const X={uk:{rl_boss_left:'👑 У Князя лишилось <b>{p}%</b>',rl_boss_down:'👑 Князя повалено у твоїй частині',rl_party_win:'Загін переміг!',rl_party_lose:'Загін не впорався',rl_xp:'✨ Досвід класу <b>+{x}</b>',rl_item:'🎁 Річ з боса: <b>T{t}</b>',rl_next:'До рейду'},
 ru:{rl_boss_left:'👑 У Князя осталось <b>{p}%</b>',rl_boss_down:'👑 Князь повержен в твоей части',rl_party_win:'Отряд победил!',rl_party_lose:'Отряд не справился',rl_xp:'✨ Опыт класса <b>+{x}</b>',rl_item:'🎁 Вещь с босса: <b>T{t}</b>',rl_next:'К рейду'},
 en:{rl_boss_left:'👑 The Prince has <b>{p}%</b> left',rl_boss_down:'👑 You brought the Prince down in your part',rl_party_win:'The party won!',rl_party_lose:'The party fell',rl_xp:'✨ Class XP <b>+{x}</b>',rl_item:'🎁 Boss item: <b>T{t}</b>',rl_next:'Back to raid'}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k])})();
function rdEnd(o,x,mySex){const m=x.mine||{},g=(x.got||[]).find(q=>q.id===o.id)||(x.got||[])[0],L=[];
 L.push(m.win?gT('rl_boss_down'):gT('rl_boss_left',{p:Math.max(1,Math.round((m.boss||0)*100))}));
 if(g){L.push(`<b style="color:${g.win?'#6dff8e':'#ff7a6e'}">${gT(g.win?'rl_party_win':'rl_party_lose')}</b>`);if(g.xp)L.push(gT('rl_xp',{x:gFmt(g.xp)}));(g.items||[]).forEach(it=>L.push(gT('rl_item',{t:it.t})));
  (x.got||[]).filter(q=>q!==g).forEach(q=>{if(q.win)gToast(gT('rd_win',{x:gFmt(q.xp)}))})}
 else L.push(`<small class="hint">${gT('rl_wait')}</small>`);
 vsResult(!!m.win,{img:lvImg(o.c,mySex,mySk()),name:vsMe(),sub:clsName(o.c,mySex)},{img:'assets/vir/knyaz.webp?v=1',name:gT('rl_t'),flip:0},L,rdOpen,'rl_next')}

// ===== Книга вмінь (Влад 13.12: 1А аркуші-знахідки, 2А 3 закладки поза боєм, 3А зірка = 1 очко, 4Б аркуші земель 4–6 чекають) =====
// Сервер перевіряє все (bkLearn); тут лише план: дотики додають зірки, «Вивчити» зберігає закладку одним запитом. ⏳ описи вмінь — українською з пісочниці
(function(){
 const X={uk:{t:{bk_t:'📖 Книга вмінь',bk_tabs:'Фарм|Рейд|Арена',bk_act:'активна',bk_use:'Зробити активною',bk_pts:'Очки: {u} з {p}',bk_learn:'Вивчити',bk_clear:'Скинути план',bk_pre:'Готові збірки',bk_sheets:'Аркуші: {n} з 30 · наступний — не пізніше ніж за {m} хв фарму',bk_row:'відкриється з {n} очок у гілці',bk_lock:'🔒 аркуш: земля {l}',bk_lock_u:'🔒 аркуш: рейдовий бос {l}',bk_free:'★1 безкоштовно',bk_done:'Вивчено',bk_used:'Закладку «{t}» увімкнено',bk_h:'Зірка коштує 1 очко. Очки — від рівня класу. Варіанти Б і В відкривають аркуші, знайдені у Вирії. Закладку міняєш безкоштовно поза боєм.',bk_pass:'пасивне',bk_slots:'Слоти бою',bk_ult:'ульта',bk_slot_full:'Уже 3 вміння в слотах: зніми одне',bk_slot:'⚔ — поставити вивчене вміння в слот бою (3 вміння з будь-яких гілок + 1 ульта)'},err:{bk_bad:'Помилка Книги',bk_max:'Більше зірок не можна',bk_row:'Цей ряд ще закритий',bk_pts:'Не вистачає очок',bk_sheet:'Потрібен аркуш',bk_slot:'Слоти: 3 різні вивчені вміння й ульта',bk_fight:'Не під час бою'}},
  ru:{t:{bk_t:'📖 Книга умений',bk_tabs:'Фарм|Рейд|Арена',bk_act:'активна',bk_use:'Сделать активной',bk_pts:'Очки: {u} из {p}',bk_learn:'Изучить',bk_clear:'Сбросить план',bk_pre:'Готовые сборки',bk_sheets:'Листы: {n} из 30 · следующий — не позже чем через {m} мин фарма',bk_row:'откроется с {n} очков в ветке',bk_lock:'🔒 лист: земля {l}',bk_lock_u:'🔒 лист: рейдовый босс {l}',bk_free:'★1 бесплатно',bk_done:'Изучено',bk_used:'Закладка «{t}» включена',bk_h:'Звезда стоит 1 очко. Очки — от уровня класса. Варианты Б и В открывают листы, найденные в Вирии. Закладку меняешь бесплатно вне боя.',bk_pass:'пассив',bk_slots:'Слоты боя',bk_ult:'ульта',bk_slot_full:'Уже 3 умения в слотах: сними одно',bk_slot:'⚔ — поставить изученное умение в слот боя (3 умения из любых веток + 1 ульта)'},err:{bk_bad:'Ошибка Книги',bk_max:'Больше звёзд нельзя',bk_row:'Этот ряд ещё закрыт',bk_pts:'Не хватает очков',bk_sheet:'Нужен лист',bk_slot:'Слоты: 3 разных изученных умения и ульта',bk_fight:'Не во время боя'}},
  en:{t:{bk_t:'📖 Skill Book',bk_tabs:'Farm|Raid|Arena',bk_act:'active',bk_use:'Make active',bk_pts:'Points: {u} of {p}',bk_learn:'Learn',bk_clear:'Clear plan',bk_pre:'Ready builds',bk_sheets:'Pages: {n} of 30 · next within {m} min of farming',bk_row:'opens at {n} points in the branch',bk_lock:'🔒 page: land {l}',bk_lock_u:'🔒 page: raid boss {l}',bk_free:'★1 free',bk_done:'Learned',bk_used:'Tab “{t}” is active',bk_h:'A star costs 1 point. Points come from class level. Variants B and C are unlocked by pages found in Vyrii. Switch tabs for free outside a fight.',bk_pass:'passive',bk_slots:'Battle slots',bk_ult:'ultimate',bk_slot_full:'3 skills already slotted: remove one',bk_slot:'⚔ — put a learned skill into a battle slot (3 skills from any branch + 1 ultimate)'},err:{bk_bad:'Book error',bk_max:'No more stars here',bk_row:'This row is still locked',bk_pts:'Not enough points',bk_sheet:'You need a page',bk_slot:'Slots: 3 different learned skills and an ultimate',bk_fight:'Not during a fight'}}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,X[k].t);if(I18N[k].err)Object.assign(I18N[k].err,X[k].err)}
})();
// Екран Книги — дерево як у прототипі (Влад 13.12: форма А — гілка знизу вгору, свайп між гілками й «Усі»; очки А — план і одна кнопка «Вивчити»;
// значки — аркуші Higgsfield assets/cls/sk/<клас>.webp: 21 стовпець (вузол×3+варіант) × 3 рядки (гілки), рамка вже намальована: форма — тип, колір — гілка).
(function(){
 const X={uk:{bk_free_n:'✦ {n} вільних',bk_all:'Усі',bk_one:'Одна',bk_more:'ще {n}',bk_learn_n:'Вивчити +{n}',bk_save:'Зберегти',bk_undo:'Скасувати',bk_maxb:'До ★{m} одним дотиком',bk_sl_add:'⚔ Поставити в слот бою',bk_sl_rm:'Прибрати зі слота бою',bk_ty_a:'⚔ Атака',bk_ty_d:'🛡 Захист',bk_ty_p:'✦ Пасивне, діє завжди',bk_ty_u:'★ Ульта, вершина гілки',bk_inplan:'У плані +{n}. «Вивчити» внизу збереже все одним разом.',bk_learn_first:'Спершу додай хоча б ★1 — тоді вміння можна поставити в слот',bk_oc:'{n} оч.',bk_tab_ch:'План не збережено: натисни «Вивчити» або «Скасувати»',bk_sl_tap:'Торкнись уміння в дереві й постав його в слот',bk_sl_need:'Слоти збережуться, коли заповнені всі 4',bk_pre_h:'Розкладе очки цієї закладки за готовою збіркою. Потім можна змінити.',bk_row_l:'Ряд відкриється, коли в гілці буде {n} очок',bk_tap:'Торкнись уміння: опис, варіанти, зірки',bk_w_max:'Уже максимум зірок',bk_w_pts:'Вільних очок немає — нові дає рівень класу'},
  ru:{bk_free_n:'✦ {n} своб.',bk_all:'Все',bk_one:'Одна',bk_more:'ещё {n}',bk_learn_n:'Изучить +{n}',bk_save:'Сохранить',bk_undo:'Отменить',bk_maxb:'До ★{m} одним касанием',bk_sl_add:'⚔ Поставить в слот боя',bk_sl_rm:'Убрать из слота боя',bk_ty_a:'⚔ Атака',bk_ty_d:'🛡 Защита',bk_ty_p:'✦ Пассив, действует всегда',bk_ty_u:'★ Ульта, вершина ветки',bk_inplan:'В плане +{n}. «Изучить» внизу сохранит всё сразу.',bk_learn_first:'Сначала добавь хотя бы ★1 — тогда умение можно поставить в слот',bk_oc:'{n} оч.',bk_tab_ch:'План не сохранён: нажми «Изучить» или «Отменить»',bk_sl_tap:'Коснись умения в дереве и поставь его в слот',bk_sl_need:'Слоты сохранятся, когда заполнены все 4',bk_pre_h:'Разложит очки этой закладки по готовой сборке. Потом можно изменить.',bk_row_l:'Ряд откроется, когда в ветке будет {n} очков',bk_tap:'Коснись умения: описание, варианты, звёзды',bk_w_max:'Уже максимум звёзд',bk_w_pts:'Свободных очков нет — новые даёт уровень класса'},
  en:{bk_free_n:'✦ {n} free',bk_all:'All',bk_one:'One',bk_more:'{n} more',bk_learn_n:'Learn +{n}',bk_save:'Save',bk_undo:'Cancel',bk_maxb:'To ★{m} in one tap',bk_sl_add:'⚔ Put into a battle slot',bk_sl_rm:'Remove from battle slot',bk_ty_a:'⚔ Attack',bk_ty_d:'🛡 Defense',bk_ty_p:'✦ Passive, always on',bk_ty_u:'★ Ultimate, top of the branch',bk_inplan:'Planned +{n}. “Learn” below saves it all at once.',bk_learn_first:'Add at least ★1 first, then the skill can go into a slot',bk_oc:'{n} pts',bk_tab_ch:'The plan is not saved: tap “Learn” or “Cancel”',bk_sl_tap:'Tap a skill in the tree and put it into a slot',bk_sl_need:'Slots are saved once all 4 are filled',bk_pre_h:'Spreads this tab’s points by a ready build. You can change it later.',bk_row_l:'This row opens at {n} points in the branch',bk_tap:'Tap a skill: description, variants, stars',bk_w_max:'Already at max stars',bk_w_pts:'No free points: class level gives new ones'}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k]);
 if(!document.getElementById('bkCss')){const s=document.createElement('style');s.id='bkCss';s.textContent=`
.modal:has(#bkW){padding:8px}#mbox:has(#bkW){max-width:560px;width:100%;padding:12px 10px 10px}
#bkW{width:100%;--b2:#211a16;--b3:#2c231d;--ln:#3d3129;--gd:#e8b75c;--mu:#b7a792;display:flex;flex-direction:column;height:min(800px,calc(100vh - 64px));height:min(800px,calc(100dvh - 64px));text-align:left;position:relative;overflow:hidden;color:#f1e8da}
#bkW h3{margin:0;text-align:left;font-size:17px;white-space:nowrap;flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}@media (max-width:374px){#bkW .bkh.rf .bkpw{display:none}#bkW h3{font-size:15px}#bkW .bkh{gap:4px}#bkW .bkp{padding:1px 7px;font-size:12px}}
#bkW .bkh{display:flex;align-items:center;gap:6px;padding-right:46px;min-height:36px}
#bkW .bkp{margin-left:auto;flex:none;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:#3a2a12;border:1px solid #7a5a22;border-radius:20px;padding:1px 9px;color:var(--gd);font-weight:900;font-size:13px}
#bkW .bkp.z{background:var(--b2);border-color:var(--ln);color:var(--mu)}#bkW .bkp.rdf{margin-left:0;flex:none;background:#1d2a3a;border-color:#3f6a9a;color:#cfe3ff;font-family:inherit;cursor:pointer}
#bkW .bktb{display:flex;gap:4px;margin:4px 0}
#bkW .bktb button{flex:1;min-height:38px;border-radius:12px;border:1px solid var(--ln);background:var(--b2);color:inherit;font-weight:800;font-size:12px;line-height:1.15;font-family:inherit;padding:3px 2px}
#bkW .bktb button[aria-pressed=true]{border-color:var(--gd);background:#33261b}
#bkW .bktb small{display:block;color:var(--mu);font-weight:700;font-size:10.5px}
#bkW .bksl{display:flex;gap:5px;align-items:center;margin:0 0 5px}
#bkW .bksl button{flex:none;width:clamp(34px,11vw,42px);height:clamp(34px,11vw,42px);border-radius:11px;border:1px dashed #5a4a3c;background:#120c09;display:grid;place-items:center;color:#5a4a3c;font-size:15px;padding:0}
#bkW .bksl button.u{border-color:#7a5a22;color:#7a5a22}
#bkW .bksl button .bki{--z:clamp(30px,10vw,38px)}
#bkW .bksl small{color:var(--mu);font-size:10.5px;line-height:1.2;flex:1;min-width:0;overflow-wrap:anywhere}
#bkW .bkr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) 50px;gap:4px;margin-bottom:4px}
#bkW .bkr button{background:var(--b2);border:1px solid var(--ln);border-radius:12px;padding:4px 2px;display:grid;justify-items:center;gap:1px;font-weight:800;font-size:11px;line-height:1.15;font-family:inherit;color:inherit;min-height:52px}
#bkW .bkr .rg{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:13px;background:conic-gradient(var(--c) calc(var(--p)*1%),#3d3129 0)}
#bkW .bkr .rg i{font-style:normal;width:20px;height:20px;border-radius:50%;background:var(--b2);display:grid;place-items:center}
#bkW .bkr button[aria-pressed=true]{border-color:var(--c);background:var(--b3);box-shadow:inset 0 -3px 0 var(--c)}
#bkW .bkr small{color:var(--mu);font-weight:700;font-size:10px}
#bkW .bkr .ov{align-content:center;gap:3px}#bkW .bkr .ov .rg{background:conic-gradient(#ec5b43 0 33.3%,#5a96e6 0 66.6%,#e8b75c 0)}#bkW .bkr .ov[aria-pressed=true]{--c:var(--gd)}#bkW .bkr .ov svg{display:block}#bkW.cz2 .bkr button{min-height:0;padding:3px 2px}#bkW.cz2 .bkr .rg{width:22px;height:22px;font-size:11px}#bkW.cz2 .bkr .rg i{width:17px;height:17px}
#bkW .bkt{flex:1;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;min-height:0;border-radius:12px;background:#100c0a88}
#bkW .bkt::-webkit-scrollbar{display:none}
#bkW .bktr{flex:0 0 100%;scroll-snap-align:start;overflow-y:auto;overscroll-behavior:contain;padding:2px 4px 10px;position:relative}
#bkW .bkt.all{overflow-x:hidden}
#bkW .bkt.all .bktr{flex:1 1 0;padding:2px 0 10px}
#bkW .bkt.all .bktr+.bktr{border-left:1px dashed #3d3129}
#bkW .bkbt{display:flex;align-items:baseline;gap:6px;padding:2px 4px 2px}
#bkW .bkbt b{font-size:15px;color:var(--c)}
#bkW .bkt.all .bkbt{justify-content:center;text-align:center}#bkW .bkt.all .bkbt b{font-size:11px}
#bkW .bktk{position:relative;display:flex;flex-direction:column;gap:2px}
#bkW .bktk>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
#bkW .bkti{display:flex;justify-content:center;gap:14px;position:relative;z-index:1;padding:4px 0}#bkW .bkt:not(.all) .bkbt{display:none}#bkW .bktr.bkup{-webkit-mask-image:linear-gradient(transparent 0,#000 30px);mask-image:linear-gradient(transparent 0,#000 30px)}#bkW.cz1 .bkt:not(.all) .bkn .bki{--z:50px}#bkW.cz1 .bkt:not(.all) .bkn .bki.t-u{--z:60px}#bkW.cz1 .bkt:not(.all) .bkti{padding:2px 0}#bkW.cz2 .bkt:not(.all) .bkn .bki{--z:44px}#bkW.cz2 .bkt:not(.all) .bkn .bki.t-u{--z:52px}#bkW.cz2 .bkt:not(.all) .bkn .nm{font-size:10px;min-height:2.1em}#bkW.cz2 .bkt:not(.all) .bkti{padding:0}
#bkW .bkt.all .bkti{gap:2px}
#bkW .bkg{position:relative;z-index:1;margin:1px auto;width:max-content;max-width:100%;display:flex;align-items:center;gap:5px;font-size:11px;font-weight:800;color:var(--mu);background:#100c0aee;border:1px solid var(--ln);border-radius:20px;padding:2px 9px}
#bkW .bkg .br{width:46px;height:5px;border-radius:3px;background:#3d3129;overflow:hidden}#bkW .bkg .br i{display:block;height:100%;background:var(--c)}
#bkW .bkg.o{color:var(--c);border-color:transparent;background:transparent}
#bkW .bkt.all .bkg{font-size:9.5px;padding:1px 5px}#bkW .bkt.all .bkg .br,#bkW .bkt.all .bkg .tx{display:none}
#bkW .bkn{background:none;border:0;padding:0;display:grid;justify-items:center;gap:2px;width:92px;position:relative;color:inherit;font:inherit}
#bkW .bkt.all .bkn{width:46px}
#bkW .bkn .nm{font-size:11px;font-weight:800;line-height:1.12;text-align:center;min-height:2.25em}
#bkW .bkt.all .bkn .nm{display:none}
#bkW .bkn .vl{position:absolute;top:-2px;right:10px;z-index:3;background:var(--gd);color:#1b130c;font-weight:900;font-size:10.5px;border-radius:7px;padding:0 4px;line-height:16px}
#bkW .bkn .sl{position:absolute;top:-2px;left:8px;z-index:3;background:#6b1f14;color:#ffd9b0;border:1px solid #e07a52;font-weight:900;font-size:10px;border-radius:7px;padding:0 4px;line-height:15px}
#bkW .bkn .rd{position:absolute;top:18px;left:6px;z-index:3;font-size:10px}
#bkW .bkt.all .bkn .vl{right:-2px;font-size:8.5px;line-height:12px;padding:0 2px}#bkW .bkt.all .bkn .sl{left:-2px;font-size:8px;line-height:12px;padding:0 2px}#bkW .bkt.all .bkn .rd{display:none}
#bkW .pp{display:flex;gap:2px;height:7px}
#bkW .pp i{width:7px;height:7px;border-radius:50%;background:#3d3129}
#bkW .pp i.on{background:var(--c);box-shadow:0 0 4px var(--c)}
#bkW .pp i.pl{background:transparent;border:2px solid var(--gd)}
#bkW .bkt.all .pp i{width:5px;height:5px}#bkW .bkt.all .pp i.pl{border-width:1px}
#bkW .bki{--z:60px;width:var(--z);height:var(--z);display:block;flex:none;background-image:var(--sk);background-repeat:no-repeat;background-size:2100% 300%;filter:drop-shadow(0 3px 5px #000a)}
#bkW .bki.t-p{--z:50px}#bkW .bki.t-u{--z:72px}
#bkW .bkt.all .bki{--z:38px}#bkW .bkt.all .bki.t-p{--z:32px}#bkW .bkt.all .bki.t-u{--z:44px}
#bkW .bki.off{filter:grayscale(.6) brightness(.62)}
#bkW .bki.lk{filter:grayscale(.92) brightness(.42)}
#bkW .bki.on{filter:drop-shadow(0 0 6px var(--c)) drop-shadow(0 3px 4px #000a)}
#bkW .bkn.hl .bki{animation:bkPulse 1.3s ease-in-out infinite}
@keyframes bkPulse{50%{filter:drop-shadow(0 0 10px var(--gd))}}
#bkW .bkn.got .bki{animation:bkPop .6s}@keyframes bkPop{30%{transform:scale(1.2)}}
#bkW .bkbar{display:flex;gap:6px;padding-top:6px}
#bkW .bkbar button{flex:1 1 0;min-width:0;min-height:44px;border-radius:12px;border:1px solid var(--ln);background:var(--b3);color:inherit;font-weight:900;font-size:13px;line-height:1.15;font-family:inherit;padding:0 10px}
#bkW .bkbar .go{flex:1;background:var(--gd);color:#1b130c;border:0;font-size:15px}
#bkW .bkbar .tp{flex:1.3 1 0;text-align:left;color:var(--mu);font-weight:700;font-size:12px;background:none;border:0;padding:0 2px}
#bkW .bkv{display:block;position:absolute;inset:0;background:#000a;opacity:0;pointer-events:none;transition:opacity .2s;z-index:8}
#bkW .bkv.op{opacity:1;pointer-events:auto}
#bkW .bks{display:block;position:absolute;left:0;right:0;bottom:0;max-height:90%;overflow-y:auto;overscroll-behavior:contain;background:var(--b2);border-top:2px solid var(--c,var(--gd));border-radius:18px 18px 0 0;padding:8px 10px 12px;transform:translateY(105%);transition:transform .22s;z-index:9}
#bkW .bks.op{transform:none}
#bkW .bks .gb{width:40px;height:4px;border-radius:3px;background:#5a4a3c;margin:0 auto 8px}
#bkW .shd{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center}
#bkW .shd .ty{font-size:11px;color:var(--mu);font-weight:800}
#bkW .shd h4{margin:0;font-size:17px;color:var(--c)}
#bkW .shd .x{width:40px;height:40px;border-radius:11px;border:1px solid var(--ln);background:var(--b3);color:inherit;font-size:16px}
#bkW .vrs{display:grid;gap:6px;margin-top:10px}
#bkW .vrs button{text-align:left;background:var(--b3);border:2px solid var(--ln);border-radius:12px;padding:7px;display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 8px;align-items:start;color:inherit;font:inherit}
#bkW .vrs button .bki{--z:40px;grid-row:span 2}
#bkW .vrs button b{font-size:13.5px}
#bkW .vrs button small{font-size:12px;color:var(--mu);line-height:1.3}
#bkW .vrs button[aria-pressed=true]{border-color:var(--gd);background:#33261b}
#bkW .vrs button[aria-pressed=true] b::before{content:"✓ ";color:var(--gd)}
#bkW .vrs button:disabled{opacity:.55}
#bkW .vrs .lkt{grid-column:2;font-size:11.5px;color:#e0a060}
#bkW .bks p{margin:8px 0 0;font-size:13px;color:#e8dccb;text-align:left}
#bkW .s5{margin-top:8px;font-size:12.5px;background:#1a1411;border-radius:10px;padding:7px 9px}
#bkW .s5 b{color:var(--gd);display:inline}
#bkW .ctl{display:grid;grid-template-columns:50px minmax(0,1fr) 50px;gap:8px;align-items:center;margin-top:10px}
#bkW .ctl button{height:50px;border-radius:12px;border:1px solid var(--ln);background:var(--b3);color:inherit;font-size:24px;font-weight:900}
#bkW .ctl .pl{background:var(--gd);color:#1b130c;border:0}
#bkW .ctl button:disabled,#bkW .bks .wd:disabled{opacity:.3}
#bkW .str{text-align:center;font-size:22px;letter-spacing:2px;color:#5a4a3c}
#bkW .str b{color:var(--c)}#bkW .str u{text-decoration:none;color:var(--gd);opacity:.8}
#bkW .bks .wd{width:100%;margin-top:7px;min-height:42px;border-radius:12px;border:1px dashed #7a5a22;background:none;color:var(--gd);font-weight:900;font-size:13px;font-family:inherit}
#bkW .bks .wd.sl{border-style:solid;border-color:#e07a52;color:#ffd9b0;background:#3a1a12}
#bkW .msg{min-height:18px;font-size:12px;color:var(--mu);text-align:center;margin-top:6px}
#bkW .prl{display:grid;gap:6px;margin-top:8px}
#bkW .prl button{min-height:42px;border-radius:12px;border:1px solid var(--ln);background:var(--b3);color:inherit;text-align:left;padding:6px 12px;font-weight:800;font-size:13px;font-family:inherit}
#bkW .bkr .rg{width:32px;height:32px}
#bkW .bkr .rg i{width:27px;height:27px;position:relative;overflow:hidden}
#bkW .bkbi{position:absolute;left:-18%;top:-18%;width:136%;height:136%;background-image:var(--sk);background-repeat:no-repeat;background-size:2100% 300%}
#bkW.cz2 .bkr .rg{width:27px;height:27px}
#bkW.cz2 .bkr .rg i{width:23px;height:23px}
#bkW .bkbe{display:inline-block;width:18px;height:18px;border-radius:50%;vertical-align:-4px;margin-right:5px;background-image:var(--sk);background-repeat:no-repeat;background-size:2100% 300%;box-shadow:0 0 0 1px #0008}
#bkW .bksl .bki.gh,#bkW .bksl .bkic.gh{filter:grayscale(.6) brightness(.72);opacity:.7}
#bkW .bksl .bkic{width:clamp(30px,10vw,38px);height:clamp(30px,10vw,38px);margin:0}
#bkW .bkn .nf{position:absolute;top:-2px;left:8px;z-index:3;background:#2a221c;color:#b9a58f;border:1px solid #5a4a3c;border-radius:7px;padding:1px 4px;line-height:0}
@media (prefers-reduced-motion:reduce){#bkW *{animation:none!important;transition:none!important}}`;document.head.appendChild(s)}
})();
const BK={tree:null,bk:null,tab:0,br:0,plan:null,pre:0,all:false,sel:null,c:'knight'};
const BKC=['#ec5b43','#5a96e6','#e8b75c'],BK_ROWS=[[6],[4,5],[2,3],[0,1]];
const bkTabN=i=>gT('bk_tabs').split('|')[i]||String(i+1);
const bkCopy=t=>({st:[...(t&&t.st||Array(21).fill(0))],v:[...(t&&t.v||Array(21).fill(0))],slA:t&&t.sl?t.sl.slice(0,3).filter(k=>k>=0):[],slU:t&&t.sl&&t.sl[3]>=0?t.sl[3]:-1});
// слоти зберігаються будь-які, порожній = −1 (Влад 13.12, критик: новий герой з 1–2 вміннями теж зберігає; бій заповнює порожні сам)
const bkSend=p=>{const a=p.slA.filter(k=>p.st[k]>0).slice(0,3),u=p.slU>=0&&p.st[p.slU]>0?p.slU:-1;return {st:p.st,v:p.v,sl:[...a,...Array(3-a.length).fill(-1),u]}};
function bkCost(p){let all=0;const br=[0,0,0];BK.tree.forEach((b,bi)=>b.nodes.forEach((n,i)=>{const s=p.st[bi*7+i]||0;br[bi]+=s;all+=Math.max(0,s-(n.r?1:0))}));return {all,br}}
function bkBelow(p,bi,i){const T=BK.tree[bi].nodes;let s=0;T.forEach((n,j)=>{if(n.row<T[i].row)s+=p.st[bi*7+j]||0});return s}
const bkNode=k=>BK.tree[Math.floor(k/7)].nodes[k%7];
function bkV(k){const n=bkNode(k);return n.v[BK.plan.v[k]||0]||n.v[0]}
function bkNm(k){const V=bkV(k);return V.e+' '+gEsc(V.n)}
function bkSheet(bi,i,v){return BK.bk.sheets.findIndex(x=>x.b===bi&&x.i===i&&x.v===v)}
const bkHasV=(bi,i,j)=>!j||!!(BK.bk.s&(1<<bkSheet(bi,i,j)));
const bkIc=(k,v,cls)=>{const n=bkNode(k),b=Math.floor(k/7),i=k%7;return `<span class="bki t-${n.t}${cls?' '+cls:''}" style="--c:${BKC[b]};background-position:${(i*3+(n.t==='p'?0:v))*5}% ${b*50}%"></span>`};
const bkMx=n=>n.t==='u'?3:5;
function bkOpen(){gAct('bkInfo',{},r=>{BK.tree=window.bkTr?window.bkTr(r.out.tree):r.out.tree;BK.bk=r.out.bk;BK.tab=BK.bk.a;BK.plan=bkCopy(BK.bk.t[BK.tab]);BK.sel=null;BK.all=false;
 const G0=window.__gt.G();BK.c=(G0.cls&&G0.cls.c)||'knight';if(!BKT[BK.c]&&r.out.tree)BKT[BK.c]={t:r.out.tree,w:[]};const br=bkCost(BK.plan).br;BK.br=br.indexOf(Math.max(...br));if(BK.br<0)BK.br=0;
 gModal('<div id="bkW"></div>',null,null,()=>bkDraw(),'bk')})}
function bkLeft(){return BK.bk.pts-bkCost(BK.plan).all}
function bkWhy(k){const P=BK.plan,n=bkNode(k),bi=Math.floor(k/7),s=P.st[k]||0;if(s>=bkMx(n))return gT('bk_w_max');if(bkBelow(P,bi,k%7)<n.row)return gT('bk_row_l',{n:n.row});const free=n.r&&!s;if(!free&&bkLeft()<=0)return gT('bk_w_pts');return ''}
function bkAdd(k){const w=bkWhy(k);if(w)return w;BK.plan.st[k]=(BK.plan.st[k]||0)+1;return ''}
function bkSub(k){const P=BK.plan;if(!(P.st[k]>0))return;P.st[k]--;const bi=Math.floor(k/7);
 // знята зірка могла закрити вищі ряди: знімаємо з них, доки поріг не виконується
 for(let i=0;i<7;i++)while(P.st[bi*7+i]>0&&bkBelow(P,bi,i)<BK.tree[bi].nodes[i].row)P.st[bi*7+i]--;P.slA=P.slA.filter(x=>P.st[x]>0);if(P.slU>=0&&!(P.st[P.slU]>0))P.slU=-1}
function bkChanged(){return JSON.stringify(bkSend(BK.plan))!==JSON.stringify(bkSend(bkCopy(BK.bk.t[BK.tab])))} // 13.12 (відео Влада): збережене порівнюємо в тому ж вигляді, що й план — неповні слоти з сервера вже не «зміна», «Скасувати» повертає як було
function bkAdded(){const S=BK.bk.t[BK.tab].st;return BK.plan.st.reduce((a,x,k)=>a+Math.max(0,x-(S[k]||0)),0)}
function bkNodeH(k){const P=BK.plan,S=BK.bk.t[BK.tab].st,n=bkNode(k),b=Math.floor(k/7),i=k%7,s=P.st[k]||0,sv=Math.min(s,S[k]||0),m=bkMx(n),v=P.v[k]||0,V=n.v[v]||n.v[0];
 const lock=!s&&bkBelow(P,b,i)<n.row,inS=P.slA.includes(k)||P.slU===k,nf=bkNF(n);
 return `<button class="bkn${nf?' nfb':''}" data-k="${k}" style="--c:${BKC[b]}" aria-label="${gEsc(V.n)}, ${s}/${m}${nf?', '+gEsc(gT('bk_nf')):''}">${bkIc(k,v,lock?'lk':s?'on':'off')}${n.v.length>1&&n.t!=='p'?`<span class="vl">${'АБВ'[v]}</span>`:''}${inS?'<span class="sl">⚔</span>':nf?'<span class="nf"><svg viewBox="0 0 10 12" width="8" height="10" aria-hidden="true"><path d="M1.5 1h7M1.5 11h7M2.5 1c0 3 2.5 3.6 2.5 5S2.5 8 2.5 11M7.5 1c0 3-2.5 3.6-2.5 5s2.5 2 2.5 5" stroke="currentColor" fill="none" stroke-width="1.4" stroke-linecap="round"/></svg></span>':''}${n.r?'<span class="rd">🔗</span>':''}<span class="pp">${Array.from({length:m},(_,j)=>`<i class="${j<sv?'on':j<s?'pl':''}"></i>`).join('')}</span><span class="nm">${gEsc(V.n)}</span></button>`}
function bkLines(t,b){const tr=t.querySelector('.bktk');if(!tr)return;const svg=tr.querySelector('svg'),R=tr.getBoundingClientRect(),P=BK.plan,c=BKC[b];
 const ic=k=>tr.querySelector(`[data-k="${b*7+k}"] .bki`),nd=k=>tr.querySelector(`[data-k="${b*7+k}"]`);if(!ic(0))return;
 const top=k=>{const e=ic(k).getBoundingClientRect();return [e.left+e.width/2-R.left,e.top-R.top+2]},bot=k=>{const e=nd(k).getBoundingClientRect(),i=ic(k).getBoundingClientRect();return [i.left+i.width/2-R.left,e.bottom-R.top]};
 const L=[];for(const [a,z] of [[0,2],[1,3],[2,4],[3,5],[4,6],[5,6]]){const A=top(a),Z=bot(z),on=P.st[b*7+a]>0&&P.st[b*7+z]>0,my=(A[1]+Z[1])/2;
  L.push(`<path d="M${A[0]},${A[1]} C${A[0]},${my} ${Z[0]},${my} ${Z[0]},${Z[1]}" fill="none" stroke="${on?c:'#3d3129'}" stroke-width="${on?3.5:2.5}" stroke-linecap="round" ${on?`style="filter:drop-shadow(0 0 3px ${c})"`:'stroke-dasharray="2 6"'}/>`)}
 svg.innerHTML=L.join('')}
// 14.12 (Влад: значки гілок і слотів були емодзі): порожній слот показує приглушений значок уміння, яким бій його заповнить —
// та сама черга, що й у сервера (book.ts bookSlots → free(): головна гілка 0,1, далі гілки 0,1,2); коли порожні всі 4 — набір за
// замовчуванням (головна 0,1 + друга 0 + ульта головної). Головна/друга — за зірками закладки, нічия → менший номер (bookBuild).
// 14.12 (Влад «А: у слот лише бойові»): q вузла від сервера (book.ts fightQ) — 0|1 уміння рушія гілки, 2 ульта, −1 ще не в бою
const bkNF=n=>n&&n.q===-1&&n.t!=='p'&&n.t!=='u';
function bkGhost(P,c){const T=BK.tree,o=[0,1,2].sort((x,y)=>c.br[y]-c.br[x]||x-y),m=o[0],used=new Set(),S=[null,null,null],emp=[0,0,0,0],out=[null,null,null,null];
 const acts=b=>T[b].nodes.map((n,j)=>({n,j})).filter(x=>x.n.t!=='p'&&x.n.t!=='u').map(x=>x.j),sa=P.slA||[];
 const all=[0,1,2].every(j=>!(sa[j]>=0))&&!(P.slU>=0);
 const qOf=k=>{const b=Math.floor(k/7),n=T[b].nodes[k%7];if(n.q!==undefined)return n.q;const a=acts(b).indexOf(k%7);return a>=0&&a<2?a:-1}; // старий сервер без q — за порядком
 sa.slice(0,3).forEach((k,j)=>{if(!(k>=0))return;const b=Math.floor(k/7),q=qOf(k);if((q===0||q===1)&&!used.has(b+':'+q)){S[j]=[b,q];used.add(b+':'+q)}});
 const free=()=>{for(const bb of [m,0,1,2])for(const q of [0,1])if(!used.has(bb+':'+q))return [bb,q];return [m,0]};
 for(let j=0;j<3;j++)if(!S[j]){const x=all&&j===2?[o[1],0]:free();S[j]=x;used.add(x[0]+':'+x[1]);emp[j]=1}
 S.push([P.slU>=0?Math.floor(P.slU/7):m,2]);if(!(P.slU>=0))emp[3]=1;
 const E=window.VAE;
 if(!E){if(!BK.vl){BK.vl=1;vaeLoad(()=>{if(g$('bkW'))bkDraw(1)})}
  S.forEach((x,j)=>{if(!emp[j])return;const i=j===3?T[x[0]].nodes.findIndex(n=>n.t==='u'):T[x[0]].nodes.findIndex(n=>n.q===x[1]);if(i>=0)out[j]=bkIc(x[0]*7+i,0,'gh')});return out}
 let h;try{h=all?E.mkHero(BK.c,o[0],o[1],{}):E.mkHero(BK.c,o[0],o[1],{slots:S})}catch(e){return out}
 const own=h.kit.filter(x=>x.b>=0);S.forEach((x,j)=>{if(emp[j]&&own[j])out[j]=bkSkIc(BK.c,(BKT[BK.c]&&BKT[BK.c].t)||T,h.kit,own[j]).replace('class="bkic','class="bkic gh')});
 return out}
function bkDraw(keep){const w=g$('bkW');if(!w||!BK.tree)return;const P=BK.plan,c=bkCost(P),pts=BK.bk.pts,left=pts-c.all,ch=bkChanged(),add=bkAdded();
 const old=w.querySelector('.bkt'),sx=old?old.scrollLeft:0,sy=old?[...old.children].map(t=>t.scrollTop):[];
 const nS=BK.bk.s.toString(2).split('1').length-1;
 const fr=BK.tree.reduce((q,br,bi)=>q+br.nodes.filter((n,i)=>n.r&&!(P.st[bi*7+i]>0)&&bkBelow(P,bi,i)>=n.row).length,0); // 14.12 (Влад: «вивчив без очок»): правило 🔗 видно в шапці
 const tabs=[0,1,2].map(i=>`<button data-bt="${i}" aria-pressed="${i===BK.tab}">${gEsc(bkTabN(i))}${i===BK.bk.a?' ⭐':''}<small>${BK.bk.used[i]}/${pts}</small></button>`).join('');
 const gh=bkGhost(P,c),sl=[0,1,2,3].map(j=>{const k=j<3?P.slA[j]:(P.slU>=0?P.slU:undefined);return k!==undefined&&!(j<3&&bkNF(bkNode(k))&&gh[j])?`<button data-sr="${k}" aria-label="${gEsc(bkV(k).n)}">${bkIc(k,P.v[k]||0,'on')}</button>`:`<button class="${j===3?'u':''}" data-se="1" aria-label="${j===3?gT('bk_ult'):gT('bk_slots')}">${gh[j]||''}</button>`}).join('');
 const slFull=P.slA.length===3&&P.slU>=0;
 const rail=BK.tree.map((b,i)=>{const n=c.br[i],nx=[5,12,20].find(t=>t>n);return `<button data-rb="${i}" aria-pressed="${!BK.all&&i===BK.br}" style="--c:${BKC[i]};--p:${Math.min(100,n/20*100)}"><span class="rg"><i><b class="bkbi" style="background-position:0% ${i*50}%"></b></i></span>${gEsc(b.n)}<small>${gT('bk_oc',{n})}${nx?' · '+gT('bk_more',{n:nx-n}):' · ★'}</small></button>`}).join('')+`<button class="ov" id="bkOv" aria-pressed="${BK.all}"><span class="rg"><i>${BK.all?`<svg viewBox="0 0 12 12" width="12" height="12"><rect x="4.5" y="1" width="3" height="10" rx="1.5" fill="${BKC[BK.br]}"/></svg>`:`<svg viewBox="0 0 12 12" width="12" height="12"><rect x="0.5" y="1" width="3" height="10" rx="1.5" fill="${BKC[0]}"/><rect x="4.5" y="1" width="3" height="10" rx="1.5" fill="${BKC[1]}"/><rect x="8.5" y="1" width="3" height="10" rx="1.5" fill="${BKC[2]}"/></svg>`}</i></span>${BK.all?gT('bk_one'):gT('bk_all')}</button>`;
 const trees=BK.tree.map((b,bi)=>{let h='';BK_ROWS.forEach((r,ri)=>{h+=`<div class="bkti">${r.map(i=>bkNodeH(bi*7+i)).join('')}</div>`;if(ri<3){const fi=BK_ROWS[ri][0],g=BK.tree[bi].nodes[fi].row,n=bkBelow(P,bi,fi),ok=n>=g;
   h+=`<div class="bkg${ok?' o':''}" style="--c:${BKC[bi]}">${ok?'✓':'🔒'} ${g}${ok?'':` <span class="br"><i style="width:${Math.min(100,n/g*100)}%"></i></span><span class="tx">${gT('bk_more',{n:g-n})}</span>`}</div>`}});
  return `<div class="bktr" style="--c:${BKC[bi]}"><div class="bkbt"><b><i class="bkbe" style="background-position:0% ${bi*50}%"></i>${gEsc(b.n)}</b></div><div class="bktk"><svg aria-hidden="true"></svg>${h}</div></div>`}).join('');
 const bar=ch?`<button id="bkUndo">${gT('bk_undo')}</button><button class="go" id="bkLearn" ${c.all<=pts?'':'disabled'}>${add?gT('bk_learn_n',{n:add}):gT('bk_save')}</button>`
  :`${BK.tab!==BK.bk.a?'':`<button class="tp" disabled>${fr?gT('bk_rd_h'):gT('bk_tap')}</button>`}<button id="bkPre">${gT('bk_pre')}</button>${BK.tab!==BK.bk.a?`<button id="bkUse" class="go">${gT('bk_use')}</button>`:''}`;
 w.innerHTML=`<div class="bkh${fr?' rf':''}"><h3>${gT('bk_t')}</h3><span class="bkp${left>0?'':' z'}">${(t=>{const m=t.match(/^(\S+\s*-?\d+)(.*)$/);return m?`${gEsc(m[1])}<span class="bkpw">${gEsc(m[2])}</span>`:gEsc(t)})(gT('bk_free_n',{n:left}))}</span>${fr?`<button class="bkp rdf" id="bkRdf">🔗 +${fr}</button>`:''}</div>
  <div class="bktb">${tabs}</div>
  <div class="bksl">${sl}<small>${slFull?gEsc(gT('bk_sheets',{n:nS,m:Math.max(0,BK.bk.pity-Math.floor(BK.bk.lm/60))})):gT('bk_sl_need')}</small></div>
  <div class="bkr">${rail}</div><div class="bkt${BK.all?' all':''}">${trees}</div><div class="bkbar">${bar}</div>
  <div class="bkv${BK.sel!==null?' op':''}" id="bkVeil"></div><div class="bks${BK.sel!==null?' op':''}" id="bkSh"></div>`;
 w.style.setProperty('--sk',`url(assets/cls/sk/${BK.c}.webp)`);
 const md=g$('modal'),mcl=g$('mcl');if(mcl)mcl.onclick=bkClose;if(md)md.onclick=e=>{if(e.target===md)bkClose()}; // ✕ і тап поза вікном: план не губиться мовчки (критик 13.12)
 const mx=g$('mcl');if(mx&&mx.parentNode===w.parentNode)mx.style.cssText='position:absolute;top:10px;right:10px;margin:0;float:none;z-index:12'; // ✕ поверх кута, а не float збоку: Книга займає всю ширину
 const T=w.querySelector('.bkt');
 requestAnimationFrame(()=>{if(!BK.all){const v=T.children[BK.br];if(v)for(const z of ['cz1','cz2']){if(v.scrollHeight-v.clientHeight<=2)break;w.classList.add(z)}} // 14.12 (візуальний критик): на низьких екранах ульта зверху була обрізана — спершу ущільнюємо дерево
  [...T.children].forEach((t,b)=>{bkLines(t,b);t.scrollTop=keep&&sy[b]!=null?sy[b]:t.scrollHeight;t.onscroll=()=>t.classList.toggle('bkup',t.scrollTop>2);t.onscroll()});if(!BK.all)T.scrollLeft=keep?sx:BK.br*T.clientWidth});
 T.addEventListener('scroll',()=>{if(BK.all)return;const b=Math.round(T.scrollLeft/Math.max(1,T.clientWidth));if(b!==BK.br){BK.br=b;w.querySelectorAll('[data-rb]').forEach(e=>e.setAttribute('aria-pressed',String(+e.dataset.rb===b)))}},{passive:true});
 const re=()=>bkDraw(true),save=r=>{BK.bk=r.out.bk;BK.plan=bkCopy(BK.bk.t[BK.tab]);bkDraw(true);window.__gt.redraw()};
 w.querySelectorAll('[data-bt]').forEach(e=>e.onclick=()=>{const t=+e.dataset.bt;if(t===BK.tab)return;if(bkChanged()){gToast(gT('bk_tab_ch'));return}BK.tab=t;BK.plan=bkCopy(BK.bk.t[BK.tab]);re()});
 w.querySelectorAll('[data-rb]').forEach(e=>e.onclick=()=>{BK.br=+e.dataset.rb;if(BK.all){BK.all=false;bkDraw();return}T.scrollTo({left:BK.br*T.clientWidth,behavior:'smooth'});w.querySelectorAll('[data-rb]').forEach(x=>x.setAttribute('aria-pressed',String(x===e)))});
 {const rf=g$('bkRdf');if(rf)rf.onclick=()=>gToast(gT('bk_rd_h'))}g$('bkOv').onclick=()=>{BK.all=!BK.all;bkDraw()};
 w.querySelectorAll('.bkn').forEach(e=>e.onclick=()=>bkSheetOpen(+e.dataset.k));
 w.querySelectorAll('[data-sr]').forEach(e=>e.onclick=()=>bkSheetOpen(+e.dataset.sr));
 w.querySelectorAll('[data-se]').forEach(e=>e.onclick=()=>gToast(gT('bk_sl_tap')));
 g$('bkVeil').onclick=bkSheetClose;
 const L=g$('bkLearn');if(L)L.onclick=()=>gAct('bkLearn',{t:BK.tab,tab:bkSend(P)},r=>{gHap('medium');gToast(gT('bk_done'));const got=BK.plan.st.map((x,k)=>x>(BK.bk.t[BK.tab].st[k]||0)?k:-1).filter(k=>k>=0);save(r);got.forEach(k=>{const e=w.querySelector(`.bkn[data-k="${k}"]`);if(e)e.classList.add('got')})});
 const U0=g$('bkUndo');if(U0)U0.onclick=()=>{BK.plan=bkCopy(BK.bk.t[BK.tab]);re()};
 const U=g$('bkUse');if(U)U.onclick=()=>gAct('bkUse',{t:BK.tab},r=>{gHap('light');gToast(gT('bk_used',{t:bkTabN(BK.tab)}));save(r)});
 const Pr=g$('bkPre');if(Pr)Pr.onclick=()=>{const sh=g$('bkSh');sh.style.setProperty('--c','#e8b75c');
   sh.innerHTML=`<div class="gb"></div><div class="shd"><span></span><div><h4>${gT('bk_pre')}</h4><div class="ty">${gT('bk_pre_h')}</div></div><button class="x" id="bkShX" aria-label="✕">✕</button></div><div class="prl">${BK.bk.pre.map((n,i)=>`<button data-pp="${i}">${gEsc(n)}</button>`).join('')}</div>`;
   sh.querySelectorAll('[data-pp]').forEach(e=>e.onclick=()=>gAct('bkPre',{t:BK.tab,p:+e.dataset.pp},r=>{gHap('medium');bkSheetClose();save(r)}));g$('bkShX').onclick=bkSheetClose;sh.classList.add('op');g$('bkVeil').classList.add('op')};
 if(BK.sel!==null)bkSheetDraw()}
function bkSheetOpen(k){BK.sel=k;bkSheetDraw();g$('bkSh').classList.add('op');g$('bkVeil').classList.add('op')}
function bkSheetClose(){BK.sel=null;const s=g$('bkSh'),v=g$('bkVeil');if(s)s.classList.remove('op');if(v)v.classList.remove('op')}
function bkSheetDraw(msg){const k=BK.sel,sh=g$('bkSh');if(k===null||!sh)return;const P=BK.plan,S=BK.bk.t[BK.tab].st,n=bkNode(k),b=Math.floor(k/7),i=k%7,s=P.st[k]||0,sv=Math.min(s,S[k]||0),m=bkMx(n),v=P.v[k]||0,V=n.v[v]||n.v[0];
 const inS=P.slA.includes(k)||P.slU===k,why=bkWhy(k);
 const vars=n.t!=='p'&&n.v.length>1?`<div class="vrs">${n.v.map((x,j)=>{const has=bkHasV(b,i,j),sk=j?bkSheet(b,i,j):-1,sh0=sk>=0?BK.bk.sheets[sk]:null;
   return `<button data-v="${j}" aria-pressed="${j===v}" ${has?'':'disabled'}>${bkIc(k,j,has?'':'lk')}<b>${'АБВ'[j]} · ${gEsc(x.n)}</b><small>${gEsc(x.d)}</small>${has?'':`<span class="lkt">${gEsc(sh0&&sh0.ult?gT('bk_lock_u',{l:sh0.b+1}):gT('bk_lock',{l:sh0?sh0.land:'?'}))}</span>`}</button>`}).join('')}</div>`:`<p>${gEsc(V.d)}</p>`;
 const slb=n.t==='p'?'':bkNF(n)&&!inS?`<button class="wd" disabled>${gT('bk_nf')}</button>`:s>0?`<button class="wd sl" id="bkSl">${inS?gT('bk_sl_rm'):gT('bk_sl_add')}</button>`:`<button class="wd" disabled>${gT('bk_learn_first')}</button>`;
 sh.style.setProperty('--c',BKC[b]);
 sh.innerHTML=`<div class="gb"></div><div class="shd">${bkIc(k,v,s?'on':'off')}<div><div class="ty">${gT('bk_ty_'+n.t)} · <i class="bkbe" style="background-position:0% ${b*50}%"></i>${gEsc(BK.tree[b].n)}${n.r?' · 🔗 '+gT('bk_free'):''}</div><h4>${gEsc(V.n)}</h4></div><button class="x" id="bkShX" aria-label="✕">✕</button></div>
  ${vars}${V.s5?`<div class="s5"><b>★${m}</b>: ${gEsc(V.s5)}</div>`:''}
  <div class="ctl"><button id="bkMn" aria-label="−" ${s>0?'':'disabled'}>−</button><div class="str"><b>${'★'.repeat(sv)}</b><u>${'★'.repeat(s-sv)}</u>${'☆'.repeat(Math.max(0,m-s))}</div><button class="pl" id="bkPl" aria-label="+" ${why?'disabled':''}>+</button></div>
  <button class="wd" id="bkMx" ${why?'disabled':''}>${gT('bk_maxb',{m})}</button>${slb}
  <div class="msg">${gEsc(msg||why||(s>sv?gT('bk_inplan',{n:bkAdded()}):''))}</div>`;
 const re=m0=>{bkDraw(true);if(m0)bkSheetDraw(m0)};
 g$('bkShX').onclick=bkSheetClose;
 g$('bkPl').onclick=()=>{const e=bkAdd(k);gHap('light');re(e)};
 g$('bkMx').onclick=()=>{let e='';while(!(e=bkAdd(k)));gHap('light');re()};
 g$('bkMn').onclick=()=>{bkSub(k);re()};
 sh.querySelectorAll('[data-v]').forEach(e=>e.onclick=()=>{P.v[k]=+e.dataset.v;gHap('light');re()});
 const Sl=g$('bkSl');if(Sl)Sl.onclick=()=>{if(n.t==='u'){P.slU=P.slU===k?-1:k}else{const j=P.slA.indexOf(k);if(j>=0)P.slA.splice(j,1);else if(P.slA.length<3)P.slA.push(k);else{bkSheetDraw(gT('bk_slot_full'));return}}gHap('light');re()}}

function bkClose(){if(!BK.bk||!bkChanged()){BK.sel=null;window.__gt.closeTop();return}const sh=g$('bkSh');if(!sh){window.__gt.closeTop();return}BK.sel=null;sh.style.setProperty('--c','#e8b75c');
 sh.innerHTML=`<div class="gb"></div><div class="shd"><span></span><div><h4>${gT('bk_cl_q')}</h4><div class="ty">${gT('bk_cl_h')}</div></div><span></span></div><div class="prl"><button id="bkClS" style="background:var(--gd);color:#1b130c;border:0;text-align:center">${gT('bk_cl_save')}</button><button id="bkClD" style="text-align:center">${gT('bk_cl_drop')}</button><button id="bkClB" style="text-align:center">${gT('bk_cl_back')}</button></div>`;
 sh.classList.add('op');g$('bkVeil').classList.add('op');
 g$('bkClS').onclick=()=>gAct('bkLearn',{t:BK.tab,tab:bkSend(BK.plan)},r=>{gHap('medium');gToast(gT('bk_done'));BK.bk=r.out.bk;BK.plan=bkCopy(BK.bk.t[BK.tab]);window.__gt.redraw();window.__gt.closeTop()});
 g$('bkClD').onclick=()=>{BK.plan=bkCopy(BK.bk.t[BK.tab]);window.__gt.closeTop()};g$('bkClB').onclick=bkSheetClose}
(function(){const X={uk:{bk_cl_q:'Зберегти зміни?',bk_cl_h:'У плані Книги є незбережені зірки, варіанти чи слоти.',bk_cl_save:'Зберегти',bk_cl_drop:'Не зберігати',bk_cl_back:'Назад до Книги',bk_sl_need:'Порожній слот бій заповнить уміннями головної гілки',bk_rd_h:'🔗 Рейдові вміння: перша зірка безкоштовно',bk_nf:'Ще не в бою — у слот не ставиться'},
 ru:{bk_cl_q:'Сохранить изменения?',bk_cl_h:'В плане Книги есть несохранённые звёзды, варианты или слоты.',bk_cl_save:'Сохранить',bk_cl_drop:'Не сохранять',bk_cl_back:'Назад к Книге',bk_sl_need:'Пустой слот бой заполнит умениями главной ветки',bk_rd_h:'🔗 Рейдовые умения: первая звезда бесплатно',bk_nf:'Пока не в бою — в слот не ставится'},
 en:{bk_cl_q:'Save changes?',bk_cl_h:'The Book plan has unsaved stars, variants or slots.',bk_cl_save:'Save',bk_cl_drop:'Don’t save',bk_cl_back:'Back to the Book',bk_sl_need:'Empty slots are filled with main-branch skills in battle',bk_rd_h:'🔗 Raid skills: the first star is free',bk_nf:'Not in battle yet — can’t go into a slot'}};X.es=X.en;
 for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k])})();
// 13.12 (Влад, картка критика): герой з класом старих речей не надягає — лише продати / розібрати
(function(){const X={uk:{t:{cls_old_b:'Стара річ'},err:{cls_old:'Герой з класом не надягає старі речі — їх можна продати або розібрати',keys_cls:'У героя з класом ключів немає — купуй Ліхтарі'}},
 ru:{t:{cls_old_b:'Старая вещь'},err:{cls_old:'Герой с классом не надевает старые вещи — их можно продать или разобрать',keys_cls:'У героя с классом ключей нет — покупай Фонари'}},
 en:{t:{cls_old_b:'Old item'},err:{cls_old:'A hero with a class can’t wear old items — sell or dismantle them',keys_cls:'A hero with a class has no keys — buy Lanterns'}}};X.es={t:{cls_old_b:'Objeto antiguo'},err:{cls_old:'Un héroe con clase no puede equipar objetos antiguos: véndelos o desmóntalos',keys_cls:'Un héroe con clase no tiene llaves: compra Faroles'}};
 for(const k in X)if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,X[k].t);if(I18N[k].err)Object.assign(I18N[k].err,X[k].err)}})();

// 13.12 (критик): вихід із загону, повернення плати, одне активне місце
(function(){const X={uk:{t:{rd_leave:'Вийти',rd_disband:'Розпустити',rd_back:'Повернуто ⚱️{a}'},err:{raid_busy:'Ти вже в іншому загоні'}},
 ru:{t:{rd_leave:'Выйти',rd_disband:'Распустить',rd_back:'Возвращено ⚱️{a}'},err:{raid_busy:'Ты уже в другом отряде'}},
 en:{t:{rd_leave:'Leave',rd_disband:'Disband',rd_back:'Refunded ⚱️{a}'},err:{raid_busy:'You are already in another party'}}};X.es={t:{rd_leave:'Salir',rd_disband:'Disolver',rd_back:'Devuelto ⚱️{a}'},err:{raid_busy:'Ya estás en otro grupo'}};
 for(const k in X)if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,X[k].t);if(I18N[k].err)Object.assign(I18N[k].err,X[k].err)}})();

// ===== Вироби ремесел: дії (Влад 13.12, docs/vyroby-remesel.md) =====
(function(){
 const uk={pf_gems_b:'Камені Вирію',pf_gems_t:'💎 Камені Вирію',pf_gems_h:'I=+2 … X=+20 до характеристики. Огранка: 2 камені → 1 рівнем вище (до V; VI — рецептом Ювеліра; далі до X). Вставити — у гніздо Вирію (Різець Коваля) з Срібною оправою; вийняти — камінь цілий, оправа згорає.',
  pf_cut:'Огранити 2 → 1',pf_set:'Вставити',pf_out:'Вийняти',pf_nogems:'Каменів ще немає',pf_pick_st:'Яку характеристику дасть камінь?',pf_pick_it:'Обери класову річ',pf_pick_to:'На яку річ того ж слота перенести?',pf_pick_af:'Яку властивість перекинути?',
  pf_whet_t:'Точило: новий розкид',pf_keep:'Лишити нове',pf_back:'Повернути старе',pf_pick_cls:'Клас нової речі',pf_pick_slot:'Слот нової речі',pf_cruc_none:'Потрібні 3 класові речі одного тиру без каменів',pf_cruc_ok:'Тигель: нова річ T{t}',
  pf_rs:'Рунний знак: {n}/{p} до наступного рівня заточки',pf_col_ok:'Нашийник надіто',pf_vs:'гніздо',pf_vs_e:'порожнє гніздо',
  cruc2:'Тигель T1→T2',cruc3:'Тигель T2→T3',cruc4:'Тигель T3→T4',cruc5:'Тигель T4→T5',cruc6:'Тигель T5→T6',cruc7:'Тигель T6→T7',cruc8:'Тигель T7→T8',cruc9:'Тигель T8→T9'};
 const err={vs_none:'У речі немає гнізда Вирію — спершу Різець',vs_has:'Гніздо вже зайняте',vs_empty:'Гніздо порожнє',no_gem:'Бракує каменів',no_setting:'Потрібна Срібна оправа',gem_cut:'Цей рівень огранкою не піднімається',tab_none:'На речі немає ні гнізда, ні зірок',ench_low:'Спершу заточка до 25',prof_passive:'Цей виріб витрачається сам (Кузня / вставка каменя)',bad_slot:'Невідомий слот'};
 const t={};for(const k in uk)t[k]=uk[k];for(let n=2;n<=9;n++)t['pf_cruc'+n]=uk['cruc'+n];
 const ru={pf_gems_b:'Камни Вирия',pf_gems_t:'💎 Камни Вирия',pf_gems_h:'I=+2 … X=+20 к характеристике. Огранка: 2 камня → 1 уровнем выше (до V; VI — рецептом Ювелира; дальше до X). Вставить — в гнездо Вирия (Резец Кузнеца) с Серебряной оправой; вынуть — камень цел, оправа сгорает.',
  pf_cut:'Огранить 2 → 1',pf_set:'Вставить',pf_out:'Вынуть',pf_nogems:'Камней ещё нет',pf_pick_st:'Какую характеристику даст камень?',pf_pick_it:'Выбери классовую вещь',pf_pick_to:'На какую вещь того же слота перенести?',pf_pick_af:'Какое свойство перебросить?',
  pf_whet_t:'Точило: новый разброс',pf_keep:'Оставить новое',pf_back:'Вернуть старое',pf_pick_cls:'Класс новой вещи',pf_pick_slot:'Слот новой вещи',pf_cruc_none:'Нужны 3 классовые вещи одного тира без камней',pf_cruc_ok:'Тигель: новая вещь T{t}',
  pf_rs:'Рунный знак: {n}/{p} до следующего уровня заточки',pf_col_ok:'Ошейник надет',pf_vs:'гнездо',pf_vs_e:'пустое гнездо'};
 const en={pf_gems_b:'Vyrii stones',pf_gems_t:'💎 Vyrii stones',pf_gems_h:'I=+2 … X=+20 to a stat. Cutting: 2 stones → 1 a level higher (up to V; VI by the Jeweller\'s recipe; then up to X). Insert into a Vyrii socket (Smith\'s Chisel) with a Silver setting; removing keeps the stone, the setting burns.',
  pf_cut:'Cut 2 → 1',pf_set:'Insert',pf_out:'Remove',pf_nogems:'No stones yet',pf_pick_st:'Which stat will the stone give?',pf_pick_it:'Choose a class item',pf_pick_to:'Move to which item of the same slot?',pf_pick_af:'Which property to reroll?',
  pf_whet_t:'Whetstone: new roll',pf_keep:'Keep new',pf_back:'Restore old',pf_pick_cls:'Class of the new item',pf_pick_slot:'Slot of the new item',pf_cruc_none:'Needs 3 class items of the same tier without jewels',pf_cruc_ok:'Crucible: new T{t} item',
  pf_rs:'Rune sign: {n}/{p} to the next enchant level',pf_col_ok:'Collar equipped',pf_vs:'socket',pf_vs_e:'empty socket'};
 const errRu={vs_none:'У вещи нет гнезда Вирия — сначала Резец',vs_has:'Гнездо уже занято',vs_empty:'Гнездо пустое',no_gem:'Не хватает камней',no_setting:'Нужна Серебряная оправа',gem_cut:'Этот уровень огранкой не поднимается',tab_none:'На вещи нет ни гнезда, ни звёзд',ench_low:'Сначала заточка до 25',prof_passive:'Это изделие тратится само (Кузница / вставка камня)',bad_slot:'Неизвестный слот'};
 const errEn={vs_none:'The item has no Vyrii socket — use a Chisel first',vs_has:'The socket is already taken',vs_empty:'The socket is empty',no_gem:'Not enough stones',no_setting:'A Silver setting is needed',gem_cut:'This level can\'t be raised by cutting',tab_none:'The item has no socket and no stars',ench_low:'Enchant to 25 first',prof_passive:'This item is used up by itself (Forge / stone insert)',bad_slot:'Unknown slot'};
 const tl=(d,cr)=>{const o=Object.assign({},d);for(let n=2;n<=9;n++)o['pf_cruc'+n]=cr+' T'+(n-1)+'→T'+n;return o};
 const L={uk:[t,err],ru:[tl(ru,'Тигель'),errRu],en:[tl(en,'Crucible'),errEn]};L.es=L.en;
 for(const k of ['uk','ru','en','es'])if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,L[k][0]);if(I18N[k].err)Object.assign(I18N[k].err,L[k][1])}
})();
const PF_SLOTS=['weapon','helmet','armor','gloves','boots','ring'];
const STN=()=>({uk:['💪 Міць','🏹 Спритність','🔮 Інтелект'],ru:['💪 Мощь','🏹 Ловкость','🔮 Интеллект']}[window.__gt&&window.__gt.lang&&window.__gt.lang()]||['💪 Might','🏹 Agility','🔮 Intellect']);
function pfStN(k){return STN()[k]||'?'}
function pfMyItems(f){const G0=window.__gt.G();const c=G0.cls&&G0.cls.c;return [...Object.values(G0.eq||{}).filter(Boolean),...(G0.inv||[])].filter(x=>x&&x.cl===c&&(!f||f(x)))}
function pfItemBtn(x,attr){const v=x.vs?(x.vs.length?` · 💎${pfStN(x.vs[0])} ${x.vs[1]}`:` · ${gT('pf_vs_e')}`):'';return `<button class="btn" ${attr}="${x.id}" style="width:100%;margin:2px 0;text-align:left">${gEsc(window.__gt.name(x))} · T${x.t||'?'} · ${x.il}${x.sr?' · ★'+x.sr:''}${v}</button>`}
function pfChoose(title,html,attr,cb){gModal(`<h3>${title}</h3><div style="max-height:60vh;overflow:auto">${html}</div>`,'OK',null,()=>{g$('mbox').querySelectorAll('['+attr+']').forEach(e=>e.onclick=()=>{const v=e.getAttribute(attr);clsClose();setTimeout(()=>cb(v),120)})},'pfCh')}
function pfDone(r,again){gHap('light');const o=r.out||{};gToast(o.item&&o.item.t?gT('pf_cruc_ok',{t:o.item.t}):o.rs!==undefined?gT('pf_rs',{n:o.rs,p:o.per}):gT('pf_used'));again()}
function pfUse(g,P,again){
 const run=a=>gAct('profUse',Object.assign({g},a),r=>pfDone(r,again));
 if(g==='stone1'||g==='stone6')return pfChoose(gT('pf_pick_st'),[0,1,2].map(k=>`<button class="btn" data-k="${k}" style="width:100%;margin:2px 0">${pfStN(k)}</button>`).join(''),'data-k',k=>run({k:+k}));
 if(g==='chisel')return pfChoose(gT('pf_pick_it'),pfMyItems(x=>!x.vs).map(x=>pfItemBtn(x,'data-i')).join(''),'data-i',id=>run({id:+id}));
 if(g==='whet')return pfChoose(gT('pf_pick_it'),pfMyItems().map(x=>pfItemBtn(x,'data-i')).join(''),'data-i',id=>gAct('profUse',{g,id:+id},r=>{const o=r.out,f=st=>Object.entries(st).map(([k,v])=>k+' '+gFmt(v)).join(' · ');
   gModal(`<h3>${gT('pf_whet_t')}</h3><p class="hint">${f(o.old)}</p><p><b>${f(o.now)}</b></p><div style="display:flex;gap:6px"><button class="btn pri" id="wK">${gT('pf_keep')}</button><button class="btn" id="wB">${gT('pf_back')}</button></div>`,'OK',null,()=>{
    g$('wK').onclick=()=>{clsClose();gAct('profWhetKeep',{id:o.id,keep:1},()=>again())};g$('wB').onclick=()=>{clsClose();gAct('profWhetKeep',{id:o.id,keep:0},()=>again())}},'pfWh')}));
 if(g==='runeaf')return pfChoose(gT('pf_pick_it'),pfMyItems(x=>x.af&&x.af.length).map(x=>pfItemBtn(x,'data-i')).join(''),'data-i',id=>{const x=pfMyItems(y=>y.id===+id)[0];
   pfChoose(gT('pf_pick_af'),(x.af||[]).map((a,i)=>`<button class="btn" data-a="${i}" style="width:100%;margin:2px 0">${gEsc(String(a[0]))} ${gFmt(a[1])}</button>`).join(''),'data-a',i=>run({id:+id,i:+i}))});
 if(g==='tablet')return pfChoose(gT('pf_pick_it'),pfMyItems(x=>x.vs||x.sr).map(x=>pfItemBtn(x,'data-i')).join(''),'data-i',id=>{const a=pfMyItems(y=>y.id===+id)[0];
   pfChoose(gT('pf_pick_to'),pfMyItems(y=>y.id!==a.id&&y.slot===a.slot&&!(y.vs&&y.vs.length)).map(x=>pfItemBtn(x,'data-t')).join(''),'data-t',to=>run({id:+id,to:+to}))});
 if(g==='pgear5')return pfChoose(gT('pf_pick_slot'),['saddle','parmor','phelmet'].map(k=>`<button class="btn" data-s="${k}" style="width:100%;margin:2px 0">${gT('ps_'+k)||k}</button>`).join(''),'data-s',sl=>run({slot:sl}));
 if(/^cruc[2-9]$/.test(g)){const n=+g.slice(4);const pool=(window.__gt.G().inv||[]).filter(x=>x.cl&&!x.lk&&!(x.gm&&x.gm.length)&&!(x.vs&&x.vs.length)&&(x.t||0)===n-1);if(pool.length<3)return gToast(gT('pf_cruc_none'));
  const ids=pool.sort((a,b)=>a.il-b.il).slice(0,3).map(x=>x.id),CL=['knight','mage','necro','archer','healer'];
  return pfChoose(gT('pf_pick_cls'),CL.map(c=>`<button class="btn" data-c="${c}" style="width:100%;margin:2px 0">${gT('cls_'+c)||c}</button>`).join(''),'data-c',cl=>pfChoose(gT('pf_pick_slot'),PF_SLOTS.map(sl=>`<button class="btn" data-s="${sl}" style="width:100%;margin:2px 0">${gT('slot_'+sl)||sl}</button>`).join(''),'data-s',sl=>run({ids,cls:cl,slot:sl})))}
 run({});
}
function pfGems(P){
 const gm=P.gems||{},rows=Object.entries(gm).filter(([,n])=>n>0).sort().map(([k,n])=>{const [st,lv]=k.split(':').map(Number);return `<div class="row" style="align-items:center;margin:2px 0"><span style="flex:2;text-align:left">💎 ${pfStN(st)} ${lv} (+${lv*2}) ×${n}</span>${n>=2&&lv!==5&&lv<10?`<button class="btn" data-cut="${k}">${gT('pf_cut')}</button>`:''}<button class="btn" data-set="${k}">${gT('pf_set')}</button></div>`}).join('')||`<p class="hint">${gT('pf_nogems')}</p>`;
 const filled=pfMyItems(x=>x.vs&&x.vs.length).map(x=>`<div class="row" style="align-items:center"><span style="flex:2;text-align:left;font-size:12px">${gEsc(window.__gt.name(x))} · 💎${pfStN(x.vs[0])} ${x.vs[1]}</span><button class="btn" data-out="${x.id}">${gT('pf_out')}</button></div>`).join('');
 const back=()=>{clsClose();setTimeout(()=>pfGems(window.__gt.V().pfV||P),150)};
 gModal(`<h3>${gT('pf_gems_t')}</h3><p class="hint">${gT('pf_gems_h')}</p>${rows}${filled?'<hr>'+filled:''}<p class="hint">🪙 ${gT('pf_setting')}: ${(P.goods||{}).setting||0}</p>`,'OK',null,()=>{const box=g$('mbox');
  box.querySelectorAll('[data-cut]').forEach(e=>e.onclick=()=>{const [k,lv]=e.dataset.cut.split(':').map(Number);gAct('profGemCut',{k,lv},()=>{gHap('light');back()})});
  box.querySelectorAll('[data-set]').forEach(e=>e.onclick=()=>{const [k,lv]=e.dataset.set.split(':').map(Number);clsClose();setTimeout(()=>pfChoose(gT('pf_pick_it'),pfMyItems(x=>x.vs&&!x.vs.length).map(x=>pfItemBtn(x,'data-i')).join(''),'data-i',id=>gAct('profGemSet',{id:+id,k,lv},()=>{gHap('medium');back()})),120)});
  box.querySelectorAll('[data-out]').forEach(e=>e.onclick=()=>gAct('profGemOut',{id:+e.dataset.out},()=>{gHap('light');back()}));
 },'pfGems');
}

// 13.12 (Влад): картка класової речі — внесок у Міць/Спритність/Інтелект, гніздо Вирію, форма й сет, без знімання
(function(){const t={uk:{ci_st:'Дає герою',ci_vs:'Гніздо Вирію',ci_vs_e:'порожнє',ci_vs_n:'немає (Різець Коваля)',ci_form:'Сет «{f}»: {n}/{m}',ci_alien:'Річ іншого класу — характеристик твоєму герою не дає'},
 ru:{ci_st:'Даёт герою',ci_vs:'Гнездо Вирия',ci_vs_e:'пустое',ci_vs_n:'нет (Резец Кузнеца)',ci_form:'Сет «{f}»: {n}/{m}',ci_alien:'Вещь другого класса — характеристик твоему герою не даёт'},
 en:{ci_st:'Gives your hero',ci_vs:'Vyrii socket',ci_vs_e:'empty',ci_vs_n:'none (Smith’s Chisel)',ci_form:'Set “{f}”: {n}/{m}',ci_alien:'Another class’s item — gives your hero no attributes'}};t.es=t.en;
 for(const k in t)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,t[k])})();
function clsItemInfo(it){if(!it||!it.cl)return '';const G0=window.__gt.G(),V0=window.__gt.V(),si=V0&&V0.clsV&&V0.clsV.si;if(!G0.cls||!si)return '';
 if(it.cl!==G0.cls.c)return `<p class="hint">${gT('ci_alien')}</p>`;
 const q=it.il/si.per,add=[0,1,2].map(k=>Math.round((k===si.im?si.main:si.other)*q));if(it.vs&&it.vs.length>1)add[it.vs[0]]+=si.gem*it.vs[1];
 const N=STN(),f=it.f||0,n=Object.values(G0.eq||{}).filter(x=>x&&x.cl===G0.cls.c&&(x.f||0)===f).length;
 const vs=it.vs?(it.vs.length>1?`💎 ${N[it.vs[0]]} ${it.vs[1]} (+${si.gem*it.vs[1]})`:gT('ci_vs_e')):gT('ci_vs_n');
 return `<div class="icst">${add.map((v,k)=>`<div class="icr"><span>${N[k]}</span><b>+${v}</b><i></i></div>`).join('')}</div><p class="hint" style="margin:4px 0">${gT('ci_vs')}: ${vs}<br>${gT('ci_form',{f:setName(it.cl,f),n,m:7})}</p>`}

// 13.12 (Влад): плашка переродження на головному екрані для 60+ без класу (як у прототипі «Екрани переродження»), на місці банера боса
(function(){
 const X={uk:{t:{rbp_t:'Переродження',rbp_s:'Ти досяг {n} рівня. Обери клас — і відкриється Вирій',rbp_b:'Обрати'}},
  ru:{t:{rbp_t:'Перерождение',rbp_s:'Ты достиг {n} уровня. Выбери класс — и откроется Вирий',rbp_b:'Выбрать'}},
  en:{t:{rbp_t:'Rebirth',rbp_s:'You reached level {n}. Pick a class and Vyrii opens',rbp_b:'Choose'}}};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,X[k].t);
 const st=document.createElement('style');st.textContent=`.rb-pill{display:flex;align-items:center;gap:10px;width:calc(100% - 16px);margin:8px 8px 0;padding:10px 12px 10px 8px;border-radius:14px;border:1.5px solid #f2c14e;color:#fff3d6;font-weight:800;font-size:15px;position:relative;overflow:hidden;background:linear-gradient(100deg,#3a1d10,#2a1420 55%,#1c1328);box-shadow:0 0 0 1px #00000080,0 0 22px #f2a03a55,inset 0 1px 0 #ffffff22;letter-spacing:.2px;cursor:pointer}
.rb-pill::after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,#ffd27a40 50%,transparent 70%);background-size:250% 100%;animation:rbsh 3.5s linear infinite;pointer-events:none}@keyframes rbsh{from{background-position:150% 0}to{background-position:-100% 0}}
.rb-pill .ic{flex:0 0 54px;height:54px;border-radius:12px;background:#120c10 50% 20%/160% no-repeat;box-shadow:0 0 0 1.5px #f2c14e88,0 0 14px #f2a03a66}
.rb-pill .t{flex:1;text-align:left;line-height:1.15}.rb-pill .t small{display:block;font:600 11.5px system-ui,sans-serif;color:#e9c98f;margin-top:3px}
.rb-pill .go{font-size:13px;padding:7px 11px;border-radius:10px;background:linear-gradient(135deg,#d0763a,#7a2c16);color:#fff;font-family:system-ui,sans-serif;font-weight:800;box-shadow:inset 0 1px 0 #ffffff40}`;
 document.head.appendChild(st);
 const tick=()=>{try{const V=window.__gt&&window.__gt.V(),G=window.__gt&&window.__gt.G();let b=document.getElementById('clsPill');
  const min=V&&V.clsOn&&(V.clsOn.min||60),show=!!(V&&G&&V.clsOn&&!G.cls&&G.lvl>=min);
  if(!show){if(b)b.style.display='none';return}
  if(!b){const a=document.querySelector('.tabsw');if(!a||!a.parentNode)return;b=document.createElement('button');b.id='clsPill';b.className='rb-pill';
   b.innerHTML=`<span class="ic" style="background-image:url(assets/cls/knight_f.webp)"></span><span class="t"><span class="tt"></span><small></small></span><span class="go"></span>`;
   b.onclick=()=>{gHap('medium');clsPick('knight','m')};a.parentNode.insertBefore(b,a)}
  b.style.display='';b.querySelector('.tt').textContent=gT('rbp_t');b.querySelector('small').textContent=gT('rbp_s',{n:min});b.querySelector('.go').textContent=gT('rbp_b');
 }catch(e){}};
 setInterval(tick,1500);setTimeout(tick,300);
})();

// 14.12 (Влад: «у клані досі ключі замість Ліхтарів»): Ліхтарі в Казні клану
(function(){const X={uk:{t:{lt_craft:'Крафт Ліхтарів',lt_craft_hint:'Ліхтарі крафтяться за Попіл казни й ідуть на склад. Ліхтар у клані — ⚱️{p}, без тирів і не дорожчає за день. Роздати можна лише героям з класом.',lt_buy_t:'Купити Ліхтарі собі',lt_have:'Куплених Ліхтарів',lt_n_ph:'1–{m}',lt_buy_hint:'Ціна — як у казни клану. Куплені Ліхтарі лежать окремо від щоденних 10 (межа 30 для щоденних не змінюється) і не згорають.',lt_nopf_h:'Спершу обери ремесло — тоді Ліхтарі можна купувати й брати зі складу.',lt_store:'Ліхтарі на складі',lt_store_hint:'Роздавай Ліхтарі героям з класом. Гравцям без класу лишаються ключі.',lt_store_hint_m:'Ліхтарі зі складу роздають голова й офіцери.',lt_give_t:'Дати Ліхтарі учаснику',lt_give_hint:'Лише героєві з класом і ремеслом.',lt_keys_cls:'У героя з класом ключів немає. Ключі зі складу можна роздати гравцям без класу.',lt_craft_ok:'🏮 На склад +{n} Ліхтарів',lt_buy_q:'Купити {n} 🏮?',lt_buy_note:'Ліхтарі одразу йдуть тобі, казна клану не витрачається.',lt_buy_ok:'🏮 +{n} Ліхтарів за ⚱️{a}',lt_take_ok:'🏮 Ліхтарі взято',lt_sent:'🏮 {who}: +{n} Ліхтарів',lc_lcraft:'{n} крафтить Ліхтарі ×{c} за {a}',lc_takelt:'{n} бере Ліхтарі ×{c}',lc_givelt:'{n} дає {w} Ліхтарі ×{c}',cm_cls_l:'клас {n}',cm_nocls:'без класу',pf_lbuy_c:'🏮 Купити Ліхтар · ⚱️{p} (ціна клану)',lt_soon:'Ціна клану (⚱️{p}) — після доби в клані, ще ~{h} год. Поки що — звичайна ціна, вона росте з кожною покупкою за день.',cm_cls_y:'з класом',lc_lt_unk:'невідомо, чи дійшли — перевіряється',lc_lt_back:'не повернено на склад — перевіряється'},err:{lt_nopf:'Ліхтарі — лише героєві з класом і ремеслом',clan_no_lt:'На складі стільки Ліхтарів немає'}},
 ru:{t:{lt_craft:'Крафт Фонарей',lt_craft_hint:'Фонари крафтятся за Пепел казны и идут на склад. Фонарь в клане — ⚱️{p}, без тиров и не дорожает за день. Раздать можно только героям с классом.',lt_buy_t:'Купить Фонари себе',lt_have:'Купленных Фонарей',lt_n_ph:'1–{m}',lt_buy_hint:'Цена — как у казны клана. Купленные Фонари лежат отдельно от ежедневных 10 (предел 30 для ежедневных не меняется) и не сгорают.',lt_nopf_h:'Сначала выбери ремесло — тогда Фонари можно покупать и брать со склада.',lt_store:'Фонари на складе',lt_store_hint:'Раздавай Фонари героям с классом. Игрокам без класса остаются ключи.',lt_store_hint_m:'Фонари со склада раздают глава и офицеры.',lt_give_t:'Дать Фонари участнику',lt_give_hint:'Только герою с классом и ремеслом.',lt_keys_cls:'У героя с классом ключей нет. Ключи со склада можно раздать игрокам без класса.',lt_craft_ok:'🏮 На склад +{n} Фонарей',lt_buy_q:'Купить {n} 🏮?',lt_buy_note:'Фонари сразу идут тебе, казна клана не тратится.',lt_buy_ok:'🏮 +{n} Фонарей за ⚱️{a}',lt_take_ok:'🏮 Фонари взяты',lt_sent:'🏮 {who}: +{n} Фонарей',lc_lcraft:'{n} крафтит Фонари ×{c} за {a}',lc_takelt:'{n} берёт Фонари ×{c}',lc_givelt:'{n} даёт {w} Фонари ×{c}',cm_cls_l:'класс {n}',cm_nocls:'без класса',pf_lbuy_c:'🏮 Купить Фонарь · ⚱️{p} (цена клана)',lt_soon:'Цена клана (⚱️{p}) — после суток в клане, ещё ~{h} ч. Пока — обычная цена, она растёт с каждой покупкой за день.',cm_cls_y:'с классом',lc_lt_unk:'неизвестно, дошли ли — проверяется',lc_lt_back:'не возвращены на склад — проверяется'},err:{lt_nopf:'Фонари — только герою с классом и ремеслом',clan_no_lt:'На складе столько Фонарей нет'}},
 en:{t:{lt_craft:'Craft Lanterns',lt_craft_hint:'Lanterns are crafted with clan Ash and go to storage. A clan Lantern costs ⚱️{p}, no tiers, no daily price rise. Only heroes with a class can receive them.',lt_buy_t:'Buy Lanterns for yourself',lt_have:'Bought Lanterns',lt_n_ph:'1–{m}',lt_buy_hint:'Same price as the clan treasury. Bought Lanterns are kept apart from the daily 10 (the daily cap of 30 stays) and never expire.',lt_nopf_h:'Pick a craft first — then you can buy Lanterns and take them from storage.',lt_store:'Lanterns in storage',lt_store_hint:'Give Lanterns to heroes with a class. Players without a class keep using keys.',lt_store_hint_m:'The leader and officers hand out Lanterns from storage.',lt_give_t:'Give Lanterns to a member',lt_give_hint:'Only to a hero with a class and a craft.',lt_keys_cls:'Heroes with a class have no keys. Keys in storage can go to players without a class.',lt_craft_ok:'🏮 +{n} Lanterns to storage',lt_buy_q:'Buy {n} 🏮?',lt_buy_note:'Lanterns go straight to you; the clan treasury is not spent.',lt_buy_ok:'🏮 +{n} Lanterns for ⚱️{a}',lt_take_ok:'🏮 Lanterns taken',lt_sent:'🏮 {who}: +{n} Lanterns',lc_lcraft:'{n} crafted Lanterns ×{c} for {a}',lc_takelt:'{n} took Lanterns ×{c}',lc_givelt:'{n} gave {w} Lanterns ×{c}',cm_cls_l:'class {n}',cm_nocls:'no class',pf_lbuy_c:'🏮 Buy a Lantern · ⚱️{p} (clan price)',lt_soon:'Clan price (⚱️{p}) unlocks after a day in the clan, ~{h} h left. For now it is the regular price, which rises with each purchase that day.',cm_cls_y:'has a class',lc_lt_unk:'delivery unknown, being checked',lc_lt_back:'not returned to storage, being checked'},err:{lt_nopf:'Lanterns are only for a hero with a class and a craft',clan_no_lt:'Not that many Lanterns in storage'}}};
 for(const k in X)if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,X[k].t);if(I18N[k].err)Object.assign(I18N[k].err,X[k].err)}})();

(function(){const st=document.createElement('style');st.textContent='.cmcls{display:flex;align-items:center;gap:5px;font-size:12px;margin:2px 0;color:#e8c98a}.cmcls img{width:22px;height:22px;border-radius:50%;object-fit:cover;object-position:50% 15%;background:#2a1d1a;border:1px solid #7a5a3a}.cmcls .hint{font-size:12px}';document.head.appendChild(st)})(); // 14.12: клас у «Учасниках»

(function(){const st=document.createElement('style');st.textContent='.modal.mfull{top:var(--mtop,0px);padding:0;place-items:stretch;background:#0b090d;backdrop-filter:none;-webkit-backdrop-filter:none;z-index:13}.modal.mfull .mbox{max-width:520px;width:100%;margin:0 auto;height:100%;max-height:none;border-radius:0;border:0;box-shadow:none;background:#0b090d;padding:12px 12px calc(76px + var(--tg-safe-bottom,0px));animation:none}.modal.mfull .mx{display:none}.mfback{position:fixed;left:10px;bottom:calc(14px + var(--tg-safe-bottom,0px));z-index:14;display:flex;align-items:center;gap:6px;height:38px;padding:0 12px 0 6px;border-radius:19px;border:0;background:#1d1922f2;box-shadow:inset 0 0 0 1px #e2b97a88,0 6px 14px #000a;color:#f5d9a6;font:inherit;font-size:12.5px;font-weight:700}.mfback img{width:28px;height:28px;object-fit:contain}';document.head.appendChild(st)})(); // 14.12: Ремесло на весь екран
