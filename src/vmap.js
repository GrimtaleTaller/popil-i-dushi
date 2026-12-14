// Мапа фарму героя з класом у землях Вирію (14.12.2026, гілка «Зробити мапу фарму для героя з класом»).
// Варіант В «Стежки з розвилками» з прототипу https://claude.ai/artifact/58Qo4GUesFYngg9bAKS4WQ (Влад обрав 11.12; 14.12: «ця мапа й має бути мапою для фарму»).
// Табір → «Бій» або Брама Вирію → мапа землі. Повернення — лише в табір. Бої й нагороди рахує сервер (vmap.ts: vmMap / vmGo / vmNew), тут лише показ.
(function(){
 const X={
  uk:{t:{vm_back:'Табір',vm_coach:'Тапни точку, що світиться',vm_go:'Іти',vm_atk:'Атакувати',vm_in:'Зайти',vm_raid:'До рейду',vm_new:'Нова мапа',vm_end_t:'Мапу пройдено',vm_end_d:'Далі — рейд на боса землі загоном 3–5 з друзів і клану (відкриває наступну землю) або нова мапа: свіжі стежки, той самий досвід, речі й скрині.',vm_fog:'Туман',vm_fog_d:'Що там — видно за два рядки',vm_empty:'Порожньо',vm_far:'Спершу підійди ближче: крок — лише на сусідню точку',
   vm_pack:'Зграя: {n}',vm_pack_d:'Звичайні вороги',vm_elite_d:'Сильніший: ×2 здоров’я, ×1,5 удару',vm_guard_d:'Стоїть у єдиному проході до логова',vm_lute_m:'Лютий',vm_lute_f:'Люта',vm_lute_n:'Люте',vm_and:'{g} + 2 {e}',
   vm_easy:'легко',vm_risk:'ризиковано',vm_hard:'небезпечно',vm_rw:'Нагорода: +{k} досвіду класу',vm_rw_e:'Нагорода: +{k} досвіду класу, класова річ {p}%',vm_rw_g:'Нагорода: прохід до логова, +{k} досвіду класу, класова річ {p}%',
   vm_chest:'Скриня',vm_chest_d:'Сировина твого ремесла · сьогодні {a}/{b}',vm_shrine_d:'+15% сили в боях мапи на 30 хв',vm_shrine_on:'Діє ще {m} хв',vm_hut_d:'+10% досвіду класу з фарму, доки ця мапа',vm_hut_own:'Твій',
   vm_camp:'Табір',vm_camp_d:'Звідси герой виходить на стежки. Фарм землі йде, поки гра відкрита.',vm_lair_d:'Вхід стереже Вартовий',vm_lair_open:'Вхід відкрито: рейдовий бос землі — загоном 3–5',vm_lair_here:'Ти біля логова. Бос — лише загоном. Нова мапа — нові стежки й вороги.',
   vm_win:'Перемога',vm_lose:'Поразка',vm_lose_d:'Герой відступив на свою точку. Речі цілі, ворог лишився.',vm_tip1:'Зайди в капище: +15% сили',vm_tip2:'Сильніший комплект речей — монстри Вирію під силу тиру комплекту',vm_tip3:'Обійди: часто є інша стежка',vm_rest:'Відпочинок {s} с',
   vm_xp:'Досвід класу',vm_item:'Класова річ',vm_item_got:'випала!',vm_item_no:'не цього разу',vm_up:'Рівень класу {a} → {b}',vm_chest_t:'Скриня',vm_chest_got:'Скриня: +{n} {r}',vm_chest_none:'Скриня порожня: сьогоднішні вже відкрито',vm_shrine_got:'Капище: +15% сили на 30 хв',vm_hut_got:'Хутір твій: +10% досвіду класу з фарму',
   vm_speed:'Швидкість ×{n}',vm_skip:'Пропустити',vm_next:'Далі',vm_lair_n:'Логово',vm_lv:'рівень монстрів {v}',vm_pow:'твоя сила ×{r}',vm_crit:'Крит!',vm_miss:'Мимо',vm_blk:'Блок!',
   afx_fast:'Швидкий',afx_fast_d:'б’є на 50% частіше',afx_stone:'Кам’яна шкіра',afx_stone_d:'звичайні удари −50%, крит б’є повністю',afx_vamp:'Упирячий',afx_vamp_d:'лікується на 30% завданої шкоди',afx_burn:'Палючий',afx_burn_d:'герой горить: −2% здоров’я щосекунди',afx_moroc:'Мороковий',afx_moroc_d:'25% ударів героя йдуть мимо',
   raw_ore:'Зоряна руда',raw_gem:'Сирий самоцвіт',raw_herb:'Чар-трава',raw_bone:'Звірина шкура',raw_silver:'Рунне срібло'},
   err:{vm_far:'Крок — лише на сусідню точку',vm_rest:'Герой відпочиває після поразки',vm_busy:'Бій ще триває',vm_guard:'Спершу подолай Вартового',vm_not_done:'Нова мапа — коли дійдеш до логова'}},
  ru:{t:{vm_back:'Лагерь',vm_coach:'Тапни светящуюся точку',vm_go:'Идти',vm_atk:'Атаковать',vm_in:'Войти',vm_raid:'К рейду',vm_new:'Новая карта',vm_end_t:'Карта пройдена',vm_end_d:'Дальше — рейд на босса земли отрядом 3–5 из друзей и клана (открывает следующую землю) или новая карта: свежие тропы, тот же опыт, вещи и сундуки.',vm_fog:'Туман',vm_fog_d:'Что там — видно за два ряда',vm_empty:'Пусто',vm_far:'Сначала подойди ближе: шаг — только на соседнюю точку',
   vm_pack:'Стая: {n}',vm_pack_d:'Обычные враги',vm_elite_d:'Сильнее: ×2 здоровья, ×1,5 удара',vm_guard_d:'Стоит в единственном проходе к логову',vm_lute_m:'Лютый',vm_lute_f:'Лютая',vm_lute_n:'Лютое',vm_and:'{g} + 2 {e}',
   vm_easy:'легко',vm_risk:'рискованно',vm_hard:'опасно',vm_rw:'Награда: +{k} опыта класса',vm_rw_e:'Награда: +{k} опыта класса, классовая вещь {p}%',vm_rw_g:'Награда: проход к логову, +{k} опыта класса, классовая вещь {p}%',
   vm_chest:'Сундук',vm_chest_d:'Сырьё твоего ремесла · сегодня {a}/{b}',vm_shrine_d:'+15% силы в боях карты на 30 мин',vm_shrine_on:'Действует ещё {m} мин',vm_hut_d:'+10% опыта класса с фарма, пока эта карта',vm_hut_own:'Твой',
   vm_camp:'Лагерь',vm_camp_d:'Отсюда герой выходит на тропы. Фарм земли идёт, пока игра открыта.',vm_lair_d:'Вход стережёт Страж',vm_lair_open:'Вход открыт: рейдовый босс земли — отрядом 3–5',vm_lair_here:'Ты у логова. Босс — только отрядом. Новая карта — новые тропы и враги.',
   vm_win:'Победа',vm_lose:'Поражение',vm_lose_d:'Герой отступил на свою точку. Вещи целы, враг остался.',vm_tip1:'Зайди на капище: +15% силы',vm_tip2:'Сильнее комплект вещей — монстры Вирия под силу тира комплекта',vm_tip3:'Обойди: часто есть другая тропа',vm_rest:'Отдых {s} с',
   vm_xp:'Опыт класса',vm_item:'Классовая вещь',vm_item_got:'выпала!',vm_item_no:'не в этот раз',vm_up:'Уровень класса {a} → {b}',vm_chest_t:'Сундук',vm_chest_got:'Сундук: +{n} {r}',vm_chest_none:'Сундук пуст: сегодняшние уже открыты',vm_shrine_got:'Капище: +15% силы на 30 мин',vm_hut_got:'Хутор твой: +10% опыта класса с фарма',
   vm_speed:'Скорость ×{n}',vm_skip:'Пропустить',vm_next:'Далее',vm_lair_n:'Логово',vm_lv:'уровень монстров {v}',vm_pow:'твоя сила ×{r}',vm_crit:'Крит!',vm_miss:'Мимо',vm_blk:'Блок!',
   afx_fast:'Быстрый',afx_fast_d:'бьёт на 50% чаще',afx_stone:'Каменная кожа',afx_stone_d:'обычные удары −50%, крит бьёт полностью',afx_vamp:'Упыриный',afx_vamp_d:'лечится на 30% нанесённого урона',afx_burn:'Жгучий',afx_burn_d:'герой горит: −2% здоровья в секунду',afx_moroc:'Мороковый',afx_moroc_d:'25% ударов героя мимо',
   raw_ore:'Звёздная руда',raw_gem:'Сырой самоцвет',raw_herb:'Чар-трава',raw_bone:'Звериная шкура',raw_silver:'Рунное серебро'},
   err:{vm_far:'Шаг — только на соседнюю точку',vm_rest:'Герой отдыхает после поражения',vm_busy:'Бой ещё идёт',vm_guard:'Сначала одолей Стража',vm_not_done:'Новая карта — когда дойдёшь до логова'}},
  en:{t:{vm_back:'Camp',vm_coach:'Tap a glowing spot',vm_go:'Go',vm_atk:'Attack',vm_in:'Enter',vm_raid:'To the raid',vm_new:'New map',vm_end_t:'Map cleared',vm_end_d:'Next: raid the land boss with a party of 3–5 friends or clanmates (opens the next land), or take a new map: fresh paths, same XP, items and chests.',vm_fog:'Fog',vm_fog_d:'You see two rows ahead',vm_empty:'Empty',vm_far:'Get closer first: one step to a neighbouring spot',
   vm_pack:'Pack: {n}',vm_pack_d:'Common foes',vm_elite_d:'Stronger: ×2 health, ×1.5 hit',vm_guard_d:'Holds the only path to the lair',vm_lute_m:'Fierce',vm_lute_f:'Fierce',vm_lute_n:'Fierce',vm_and:'{g} + 2 {e}',
   vm_easy:'easy',vm_risk:'risky',vm_hard:'dangerous',vm_rw:'Reward: +{k} class XP',vm_rw_e:'Reward: +{k} class XP, class item {p}%',vm_rw_g:'Reward: path to the lair, +{k} class XP, class item {p}%',
   vm_chest:'Chest',vm_chest_d:'Raw for your craft · today {a}/{b}',vm_shrine_d:'+15% power in map fights for 30 min',vm_shrine_on:'Active {m} more min',vm_hut_d:'+10% class XP from farming while on this map',vm_hut_own:'Yours',
   vm_camp:'Camp',vm_camp_d:'The hero sets out from here. Land farming runs while the game is open.',vm_lair_d:'The Warden guards the entrance',vm_lair_open:'Entrance open: the land raid boss — party of 3–5',vm_lair_here:'You are at the lair. The boss is party-only. A new map brings new paths and foes.',
   vm_win:'Victory',vm_lose:'Defeat',vm_lose_d:'The hero fell back to their spot. Gear is safe, the foe stays.',vm_tip1:'Visit the shrine: +15% power',vm_tip2:'A stronger kit — Vyrii monsters match your kit tier',vm_tip3:'Go around: there is often another path',vm_rest:'Resting {s} s',
   vm_xp:'Class XP',vm_item:'Class item',vm_item_got:'dropped!',vm_item_no:'not this time',vm_up:'Class level {a} → {b}',vm_chest_t:'Chest',vm_chest_got:'Chest: +{n} {r}',vm_chest_none:'The chest is empty: today’s are opened',vm_shrine_got:'Shrine: +15% power for 30 min',vm_hut_got:'The farmstead is yours: +10% class XP from farming',
   vm_speed:'Speed ×{n}',vm_skip:'Skip',vm_next:'Next',vm_lair_n:'Lair',vm_lv:'monster level {v}',vm_pow:'your power ×{r}',vm_crit:'Crit!',vm_miss:'Miss',vm_blk:'Block!',
   afx_fast:'Swift',afx_fast_d:'hits 50% more often',afx_stone:'Stone skin',afx_stone_d:'normal hits −50%, crits hit in full',afx_vamp:'Leeching',afx_vamp_d:'heals 30% of damage dealt',afx_burn:'Searing',afx_burn_d:'the hero burns: −2% health per second',afx_moroc:'Haze',afx_moroc_d:'25% of the hero’s hits miss',
   raw_ore:'Star ore',raw_gem:'Raw gem',raw_herb:'Charm herb',raw_bone:'Beast hide',raw_silver:'Rune silver'},
   err:{vm_far:'One step to a neighbouring spot only',vm_rest:'The hero is resting after a defeat',vm_busy:'The fight is still on',vm_guard:'Beat the Warden first',vm_not_done:'A new map once you reach the lair'}}};
 // назви ворогів [однина, множина, рід]: uk / ru / en
 const MN={kurh:['Курганник','Курганники','Курганник','Курганники','Barrow Ghoul','Barrow Ghouls'],awolf:['Попелястий вовк','Попелясті вовки','Пепельный волк','Пепельные волки','Ash Wolf','Ash Wolves'],raven:['Гайворон','Гайворони','Грач','Грачи','Rook','Rooks'],poloz:['Полоз','Полози','Полоз','Полозы','Poloz Serpent','Poloz Serpents'],perek:['Перекотиполе','Перекотиполя','Перекати-поле','Перекати-поле','Tumbleweed','Tumbleweeds'],upyr:['Упир-чумак','Упирі-чумаки','Упырь-чумак','Упыри-чумаки','Chumak Vampire','Chumak Vampires'],warden:['Вартовий кургану','','Страж кургана','','Barrow Warden',''],
  mavka:['Мавка','Мавки','Мавка','Мавки','Mavka','Mavkas','f'],pen:['Пень-лісовик','Пні-лісовики','Пень-лесовик','Пни-лесовики','Stump Sprite','Stump Sprites'],boar:['Корінний вепр','Корінні вепрі','Коренной вепрь','Коренные вепри','Root Boar','Root Boars'],hryb:['Грибник','Грибники','Грибник','Грибники','Mushroomer','Mushroomers'],puhach:['Пугач','Пугачі','Филин','Филины','Eagle Owl','Eagle Owls'],anchut:['Анчутка','Анчутки','Анчутка','Анчутки','Anchutka','Anchutkas','f'],oakw:['Дубовий вартовий','','Дубовый страж','','Oak Warden',''],
  vovk:['Вовкулака','Вовкулаки','Волколак','Волколаки','Werewolf','Werewolves'],mara:['Мара','Мари','Мара','Мары','Mara','Maras','f'],ox:['Примарний віл','Примарні воли','Призрачный вол','Призрачные волы','Ghost Ox','Ghost Oxen'],moth:['Нічна метелиця','Нічні метелиці','Ночная метелица','Ночные метелицы','Night Moth','Night Moths','f'],beetle:['Кришталевий жук','Кришталеві жуки','Хрустальный жук','Хрустальные жуки','Crystal Beetle','Crystal Beetles'],chumak:['Мертвий чумак','Мертві чумаки','Мёртвый чумак','Мёртвые чумаки','Dead Chumak','Dead Chumaks'],wagw:['Вартовий воза','','Страж воза','','Wagon Warden','']};
 X.es=X.en;for(const k in X)if(window.I18N&&I18N[k]){Object.assign(I18N[k].t,X[k].t);if(I18N[k].err)Object.assign(I18N[k].err,X[k].err)}
 window.__vmMN=MN;
})();
(function(){
 const gt=()=>window.__gt,T=(k,o)=>gt().T(k,o),fmt=n=>gt().fmt(n),A='assets/vmap/';
 const lang=()=>{const l=gt().lang&&gt().lang();return l==='ru'?1:l==='uk'?0:2};
 const MN=window.__vmMN,mn=(k,pl)=>{const r=MN[k];if(!r)return k;return r[lang()*2+(pl?1:0)]||r[lang()*2]};
 const lute=k=>T(MN[k]&&MN[k][6]==='f'?'vm_lute_f':'vm_lute_m');
 // землі: фони (3 на землю), фон бою, хутір, капище, Вартовий і супровід (як у прототипі)
 const LANDS=[{k:'step',bgs:['bgc1','bgc2','bgc3'],btl:'loc1.jpg',hut:'st_hut1',shr:'st_shrine1',gd:'warden',esc:'kurh'},
  {k:'bir',bgs:['bg_bir1','bg_bir2','bg_bir3'],btl:'btl_bir.jpg',hut:'st_bir_hut',shr:'st_bir_shr',gd:'oakw',esc:'pen'},
  {k:'shlyakh',bgs:['bg_shl1','bg_shl2','bg_shl3'],btl:'btl_shl.jpg',hut:'st_shl_hut',shr:'st_shl_shr',gd:'wagw',esc:'chumak'}];
 // координати на фонах (частки картинки 1080×1935): табір, логово, двері, смуга стежок, факели, вогнище
 const BG={bgc1:{camp:[.53,.842],lair:[.50,.215],door:[.50,.128],lane:[.27,.73],torch:[[.39,.152],[.61,.152]],fire:[.52,.885]},
  bgc2:{camp:[.51,.83],lair:[.50,.265],door:[.50,.18],lane:[.29,.71],torch:[[.405,.205],[.60,.205]],fire:[.505,.875]},
  bgc3:{camp:[.31,.855],lair:[.51,.215],door:[.51,.142],lane:[.33,.71],torch:[[.315,.172],[.605,.172]],fire:[.27,.912]},
  bg_bir1:{camp:[.53,.85],lair:[.50,.335],door:[.50,.225],lane:[.25,.75],torch:[[.305,.215],[.73,.215]],fire:[.53,.888],tc:'255,175,80',dc:'110,230,170',fog:'8,20,16'},
  bg_bir2:{camp:[.52,.85],lair:[.51,.325],door:[.51,.21],lane:[.3,.72],torch:[[.343,.215],[.685,.225]],fire:[.52,.89],tc:'90,230,210',dc:'110,230,170',fog:'8,20,16'},
  bg_bir3:{camp:[.53,.85],lair:[.52,.225],door:[.52,.165],lane:[.3,.74],torch:[[.38,.15],[.63,.15]],fire:[.53,.89],tc:'90,230,210',dc:'110,230,170',fog:'8,20,16'},
  bg_shl1:{camp:[.52,.845],lair:[.50,.22],door:[.50,.13],lane:[.25,.72],torch:[[.40,.114],[.617,.114]],fire:[.52,.888],tc:'255,170,70',dc:'120,170,255',fog:'10,12,30'},
  bg_shl2:{camp:[.52,.845],lair:[.51,.225],door:[.51,.14],lane:[.3,.72],torch:[[.37,.13],[.657,.13]],fire:[.52,.885],tc:'255,170,70',dc:'120,170,255',fog:'10,12,30'},
  bg_shl3:{camp:[.53,.845],lair:[.52,.34],door:[.51,.27],lane:[.3,.72],torch:[[.25,.235],[.77,.235]],fire:[.53,.885],tc:'255,170,70',dc:'120,170,255',fog:'10,12,30'}};
 const CC={knight:'#e8913b',mage:'#ef6a2e',necro:'#35d0a8',archer:'#f0a43a',healer:'#e0434f'}; // колір класу, як контур ляльок rigcls.js
 const FILE={kniaz:'st_kniaz1',pralis:'st_pralis2',blud:'st_blud2'},MSZ={awolf:.86,raven:.92,poloz:.98,perek:.72,boar:.92,hryb:.92,puhach:.86,anchut:.74,pen:.8,ox:.92,moth:.9,beetle:.76};
 const src=k=>A+(FILE[k]||(/^(st_|chest)/.test(k)?k:'st_'+k))+(/^(bgc|bg_|loc|btl)/.test(k)?'':'.webp');
 const IM={};const img=k=>{if(IM[k]!==undefined)return IM[k];IM[k]=null;const i=new Image();i.onload=()=>{IM[k]=i};i.src=k.startsWith('assets/')?k:/\.(jpg|webp)$/.test(k)?A+k:src(k)+(/^(bgc|bg_)/.test(k)?'.jpg':'');return null};
 let S=null,el=null,cv=null,cx=null,W=0,H=0,DPR=1,raf=0,open=0,WALK=null,BUSY=0,sel=-1,cam={x:0,y:0,tx:0,ty:0,f:1,k:.14},fogY=null,coached=0,T0=performance.now(),NOWT=0;
 const L=()=>LANDS[Math.min((S&&S.ln)||0,LANDS.length-1)],B=()=>BG[L().bgs[(S&&S.map.bg)||0]];
 const heroImg=()=>{const G=gt().G(),c=G&&G.cls;if(!c)return A+'st_kurh.webp';try{if(typeof clsSkImg==='function'){const u=clsSkImg(c.c,c.s,G.sk&&G.sk.on);if(u)return u}}catch(e){}return `assets/cls/${c.c}_${c.s==='f'?'f':'m'}.webp`}; /* 14.12 (Влад): герой — малюнок класу в надітому скіні, як у таборі */
 const CWW=()=>Math.max(400,Math.round(W*1.15)),CWH=()=>CWW()*1935/1080;
 const hsh=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 function CP(n){const b=B(),ww=CWW(),wh=CWH();if(n.row===0)return[b.camp[0]*ww,b.camp[1]*wh];if(n.row===7)return[b.lair[0]*ww,b.lair[1]*wh];
  const cy=b.camp[1],ly=b.lair[1],t=n.row/7,gap=(cy-ly)/7,x=b.lane[0]+n.x*(b.lane[1]-b.lane[0]);return[x*ww,(cy+(ly-cy)*t+(hsh(n.id)-.5)*gap*.32)*wh]}
 function cCtl(a,b){const A0=CP(a),B0=CP(b),h=hsh(a.id*7+b.id*13)-.5,dx=B0[0]-A0[0],dy=B0[1]-A0[1];return[(A0[0]+B0[0])/2-dy*h*.42,(A0[1]+B0[1])/2+dx*h*.42]}
 function qPt(a,b,f){const A0=CP(a),B0=CP(b),C=cCtl(a,b),u=1-f;return[u*u*A0[0]+2*u*f*C[0]+f*f*B0[0],u*u*A0[1]+2*u*f*C[1]+f*f*B0[1]]}
 const toScr=(wx,wy)=>[wx-cam.x+W/2,wy-cam.y+H/2];
 function clampCam(){const ww=CWW(),wh=CWH(),mx=Math.max(0,(ww-W)/2),my=Math.max(0,(wh-H)/2);cam.x=Math.min(ww/2+mx,Math.max(ww/2-mx,cam.x));cam.y=Math.min(wh/2+my,Math.max(wh/2-my,cam.y))}
 function centerOn(i,now){if(!S)return;const[x,y]=CP(S.map.nodes[i]);cam.tx=x;cam.ty=y-H*.2;cam.f=1;cam.k=.14;if(now){cam.x=cam.tx;cam.y=cam.ty}}
 const seen=i=>{if(!S)return false;const h=S.map.nodes[S.h];return S.map.nodes[i].row<=h.row+2||i===S.map.lair};
 const isDone=i=>S.dn.includes(i);
 const blk=o=>o&&(o.t==='pack'||o.t==='elite'||o.t==='guard');
 const ch=i=>S.ch&&S.ch[i]!=null?S.ch[i]:null;
 const riskOf=p=>p>=85?['g',T('vm_easy'),'#56c271']:p>=50?['y',T('vm_risk'),'#f2c14e']:['r',T('vm_hard'),'#e0484e'];
 function title(o){if(o.t==='pack'){const c={};(o.mons||[]).forEach(m=>c[m]=(c[m]||0)+1);return T('vm_pack',{n:Object.keys(c).map(m=>c[m]>1?mn(m,1)+' ×'+c[m]:mn(m)).join(' + ')})}if(o.t==='elite')return lute(o.m)+' '+mn(o.m);if(o.t==='guard')return T('vm_and',{g:mn(L().gd),e:mn(L().esc,1).toLowerCase()});
  return o.t==='chest'?T('vm_chest'):o.t==='shrine'?T('vm_shr_'+L().k):o.t==='farm'?T('vm_hut_'+L().k):o.t==='lair'?T('vm_lair_'+L().k):o.t==='camp'?T('vm_camp'):''}
 // назви місць землі
 (function(){const N={uk:{vm_shr_step:'Капище',vm_shr_bir:'Святе джерело',vm_shr_shlyakh:'Камінь-дороговказ',vm_hut_step:'Покинутий хутір',vm_hut_bir:'Лісова пасіка',vm_hut_shlyakh:'Корчма при шляху',vm_lair_step:'Курган Князя',vm_lair_bir:'Дупло Пралісу',vm_lair_shlyakh:'Зоряна брама'},
  ru:{vm_shr_step:'Капище',vm_shr_bir:'Святой источник',vm_shr_shlyakh:'Камень-указатель',vm_hut_step:'Заброшенный хутор',vm_hut_bir:'Лесная пасека',vm_hut_shlyakh:'Корчма у шляха',vm_lair_step:'Курган Князя',vm_lair_bir:'Дупло Пралеса',vm_lair_shlyakh:'Звёздные врата'},
  en:{vm_shr_step:'Shrine',vm_shr_bir:'Holy Spring',vm_shr_shlyakh:'Waystone',vm_hut_step:'Abandoned Farmstead',vm_hut_bir:'Forest Apiary',vm_hut_shlyakh:'Roadside Inn',vm_lair_step:'Prince’s Barrow',vm_lair_bir:'Primeval Hollow',vm_lair_shlyakh:'Star Gate'}};N.es=N.en;for(const k in N)if(window.I18N&&I18N[k])Object.assign(I18N[k].t,N[k])})();

 const css=`#vmap{position:fixed;left:0;right:0;bottom:0;z-index:13;display:none;flex-direction:column;background:#0b090d;color:#ece6ef;max-width:520px;margin:0 auto;font-family:inherit}
#vmap.on{display:flex}
#vmap .vh{flex:none;display:flex;align-items:center;gap:8px;padding:7px 9px;background:linear-gradient(180deg,#1a1519,#120f14);border-bottom:1px solid #ffffff0d}
#vmap .vh .bk{flex:none;display:flex;align-items:center;gap:6px;height:42px;padding:0 14px 0 7px;border-radius:12px;border:1px solid #f5d9a6;background:linear-gradient(180deg,#f2cf8e,#b8864a);color:#2a1a0c;font:inherit;font-size:14px;font-weight:800;box-shadow:0 0 12px #e2b97a66,inset 0 1px 0 #fff6}
#vmap .vh .bk:active{transform:scale(.96)}
#vmap .vh .bk img{width:30px;height:30px;object-fit:contain;filter:drop-shadow(0 1px 1px #0008)}
#vmap .vh .nm{flex:1;min-width:0}
#vmap .vh .nm b{display:block;font-size:14px;color:#f5d9a6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#vmap .vh .nm small{font-size:11px;color:#a39aac}
#vmap .vh .xp{height:4px;background:#ffffff10;border-radius:3px;margin-top:3px;overflow:hidden}
#vmap .vh .xp i{display:block;height:100%;background:linear-gradient(90deg,#7b4fd6,#b48cff)}
#vmap .chs{position:absolute;left:8px;top:8px;right:8px;z-index:3;display:flex;gap:5px;flex-wrap:wrap;pointer-events:none}
#vmap .chs span{font-size:11.5px;line-height:1;padding:5px 7px;border-radius:7px;background:#120f14d9;color:#cfc6d6;box-shadow:inset 0 0 0 1px #ffffff14}
#vmap .chs span.bf{color:#ffc9a8;box-shadow:inset 0 0 0 1px #e07a5288}
#vmap .chs span.rs{color:#ff9a9e;box-shadow:inset 0 0 0 1px #e0484e88}
#vmap .st{position:relative;flex:1;overflow:hidden;touch-action:none}
#vmap canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#vmap .coach{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:3;font-size:12.5px;color:#f5d9a6;background:#120f14d9;padding:6px 11px;border-radius:999px;pointer-events:none;white-space:nowrap}
#vmap .coach:empty{display:none}
#vmap .end{position:absolute;left:10px;right:10px;bottom:12px;z-index:4;background:linear-gradient(180deg,#1d1622f2,#120f14f7);border:1px solid #e2b97a66;border-radius:14px;padding:11px 12px 12px;box-shadow:0 6px 24px #000a}
#vmap .end[hidden]{display:none}
#vmap .sheet.on~.end{display:none}
#vmap .end b{display:block;font-size:15px;color:#f5d9a6}
#vmap .end p{margin:4px 0 10px;font-size:12.5px;line-height:1.35;color:#cfc6d6}
#vmap .end .eb{display:flex;gap:8px}
#vmap .sheet{position:absolute;left:8px;right:8px;bottom:10px;z-index:5;background:linear-gradient(180deg,#1d1922f5,#141117f5);border:1px solid #ffffff14;border-radius:16px;padding:11px 12px 12px;box-shadow:0 12px 30px #000a;transform:translateY(16px);opacity:0;pointer-events:none;transition:.2s}
#vmap .sheet.on{transform:none;opacity:1;pointer-events:auto}
#vmap .sheet .x{position:absolute;top:6px;right:6px;width:36px;height:36px;border:0;border-radius:10px;background:none;color:#e0484e;font-size:20px}
#vmap .sh{display:flex;gap:10px;align-items:center;padding-right:30px}
#vmap .sh .ic{width:52px;height:52px;flex:none;border-radius:12px;background:#ffffff08;display:grid;place-items:center;overflow:hidden}
#vmap .sh .ic img{max-width:48px;max-height:48px}
#vmap .sh .ic.e{box-shadow:inset 0 0 0 1px #4aa3ff66;background:#4aa3ff14}#vmap .sh .ic.e img{filter:drop-shadow(0 0 4px #4aa3ff)}
#vmap .sh .ic.g{box-shadow:inset 0 0 0 1px #f2c14e66;background:#f2c14e14}#vmap .sh .ic.g img{filter:drop-shadow(0 0 4px #f2c14e)}
#vmap .sh h3{margin:0;font-size:15px;color:#f5d9a6;line-height:1.2}#vmap .sh h3.e{color:#8cc8ff}#vmap .sh h3.g{color:#ffd877}
#vmap .sh p{margin:2px 0 0;font-size:12.5px;color:#a39aac;line-height:1.35}
#vmap .af{font-size:12.5px;line-height:1.35;background:#4aa3ff12;border-left:3px solid #4aa3ff;padding:5px 8px;margin-top:6px}#vmap .af b{color:#a9d6ff}
#vmap .af.g{background:#f2c14e10;border-left-color:#f2c14e}#vmap .af.g b{color:#ffd877}
#vmap .risk{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:12.5px;color:#a39aac;flex-wrap:wrap}
#vmap .rk{padding:4px 8px;border-radius:7px;font-weight:700;font-size:12px}#vmap .rk.g{background:#56c27126;color:#8fe0a5}#vmap .rk.y{background:#f2c14e26;color:#ffd877}#vmap .rk.r{background:#e0484e2b;color:#ff9a9e}
#vmap .shn{font-size:12px;color:#a39aac;margin-top:6px}
#vmap .shb{display:flex;gap:8px;margin-top:10px}
#vmap .vb{flex:1;border:0;border-radius:11px;padding:11px 14px;font:inherit;font-weight:700;font-size:14px;min-height:44px;background:linear-gradient(180deg,#c0563a,#8e3522);color:#fff;box-shadow:0 0 14px #c0563a55}
#vmap .vb.e{background:linear-gradient(180deg,#2f7bd0,#1d4f8f);box-shadow:0 0 14px #4aa3ff55}#vmap .vb.v{background:linear-gradient(180deg,#7b4fd6,#4f2f99);box-shadow:0 0 14px #b48cff55}#vmap .vb.q{background:#ffffff0c;color:#f5d9a6;box-shadow:none}
#vmap .bt{position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;background:#0b090d}
#vmap .bt[hidden]{display:none}
#vmap .bhd{padding:10px 12px 6px;text-align:center;flex:none}#vmap .bhd h2{margin:0;font-size:17px;color:#f5d9a6}#vmap .bhd h2.e{color:#8cc8ff}#vmap .bhd h2.g{color:#ffd877}
#vmap .bhd .cr{display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin-top:5px}#vmap .bhd .cr span{font-size:11.5px;padding:4px 7px;border-radius:7px;background:#4aa3ff1f;color:#bfe3ff}
/* 14.12: не .arena — ui2.css ховає .arena глобально (чорний екран бою) */#vmap .vmAr{position:relative;flex:1;min-height:52vh;overflow:hidden;background:#140f12}
#vmap .vmAr .abg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.72) saturate(.9)}
#vmap .ent{position:absolute;bottom:13%;z-index:2;display:flex;flex-direction:column;align-items:center;transition:transform .12s}
#vmap .ent img{display:block;object-fit:contain}#vmap .ent.h{left:3%}#vmap .ent.h img{width:clamp(120px,38vw,160px);height:clamp(150px,46vw,200px)}
#vmap .ent.h img{animation:vmBr 2.6s ease-in-out infinite;transform-origin:50% 100%}#vmap .ent.f img{animation:vmBr 2.2s ease-in-out infinite;transform-origin:50% 100%}#vmap .vsP{position:absolute;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle,#fff 0,var(--c) 45%,#0000 70%);box-shadow:0 0 18px var(--c),0 0 36px var(--c);pointer-events:none;z-index:5}#vmap .vsP.arrow{width:34px;height:4px;border-radius:2px;background:linear-gradient(90deg,#0000,var(--c) 40%,#fff);box-shadow:0 0 8px var(--c)}#vmap .vsSl{position:absolute;width:90px;height:90px;border-radius:50%;border:5px solid #0000;border-top-color:var(--c);filter:drop-shadow(0 0 8px var(--c));pointer-events:none;z-index:5;animation:vmSlash .3s ease-out forwards}@keyframes vmSlash{0%{transform:rotate(-70deg) scale(.6);opacity:1}100%{transform:rotate(80deg) scale(1.1);opacity:0}}@keyframes vmBr{0%,100%{transform:scale(1)}50%{transform:scale(1.03,.975)}}#vmap .ent.f{right:3%;bottom:20%}#vmap .ent.f img{width:clamp(110px,36vw,150px);height:clamp(110px,36vw,150px)}#vmap .ent.f.sm img{width:clamp(90px,28vw,120px);height:clamp(90px,28vw,120px)}
#vmap .ent.f.e img{filter:drop-shadow(0 0 6px #4aa3ff) drop-shadow(0 0 14px #2f7bd0)}#vmap .ent.f.g img{filter:drop-shadow(0 0 6px #f2c14e) drop-shadow(0 0 14px #f2a33a)}
#vmap .hpb{width:104px;height:7px;border-radius:4px;background:#00000099;box-shadow:0 0 0 1px #ffffff22;margin-top:6px;overflow:hidden}#vmap .hpb i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#3fae5e,#7fe08f);transition:width .15s}#vmap .ent.f .hpb i{background:linear-gradient(90deg,#c0383e,#f0646a)}
#vmap .lh{transform:translateX(26px)}#vmap .lf{transform:translateX(-26px)}#vmap .hit{animation:vmhit .25s}@keyframes vmhit{30%{filter:brightness(2.2)}60%{transform:translateX(5px)}}
#vmap .fl{position:absolute;z-index:5;font-weight:800;font-size:19px;color:#fff;text-shadow:0 2px 0 #000,0 0 8px #000;pointer-events:none;animation:vmfl .9s ease-out forwards;white-space:nowrap}
#vmap .fl.c{font-size:25px;color:#ffd24a}#vmap .fl.r{color:#ff6b6b}#vmap .fl.gr{color:#7fe08f}#vmap .fl.s{color:#c9c2d0;font-size:15px}#vmap .fl.o{color:#ff9a3c;font-size:15px}#vmap .fl.b{color:#bfe3ff;font-size:16px}
@keyframes vmfl{from{transform:translateY(0);opacity:1}to{transform:translateY(-46px);opacity:0}}
#vmap .blog{flex:none;height:52px;padding:4px 12px;font-size:12.5px;color:#a39aac;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end}#vmap .blog b{color:#bfe3ff}
#vmap .bb{flex:none;display:flex;gap:8px;padding:6px 12px 10px}#vmap .bb .vb{background:#ffffff0c;color:#f5d9a6;box-shadow:none}
.vmrw{display:flex;align-items:center;gap:10px;padding:8px 4px;border-top:1px solid #ffffff0c;font-size:14px;text-align:left}.vmrw b{margin-left:auto;color:#f5d9a6;white-space:nowrap}.vmrw.dim,.vmrw.dim b{color:#a39aac}.vmrw .ni{width:26px;text-align:center;color:#e2b97a;font-weight:800}
body.vmopen #tbBack{display:none!important}`;
 function build(){if(el)return;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
  el=document.createElement('div');el.id='vmap';el.innerHTML=`<div class="vh"><button class="bk" id="vmBk"><img src="assets/clan/castle.webp?v=1" alt=""><span></span></button><div class="nm" id="vmNm"></div></div>
<div class="st" id="vmSt"><canvas id="vmCv"></canvas><div class="chs" id="vmCh"></div><div class="coach" id="vmCo"></div><div class="sheet" id="vmSh"><button class="x" id="vmShX" aria-label="✕">✕</button><div id="vmShc"></div></div><div class="end" id="vmEnd" hidden></div>
<div class="bt" id="vmBt" hidden><div class="bhd"><h2 id="vmBtn"></h2><div class="cr" id="vmBtc"></div></div><div class="vmAr" id="vmBta"></div><div class="blog" id="vmBtl"></div><div class="bb"><button class="vb" id="vmSp"></button><button class="vb" id="vmSk"></button></div></div></div>`;
  document.body.appendChild(el);cv=el.querySelector('#vmCv');cx=cv.getContext('2d');
  el.querySelector('#vmBk').onclick=()=>{try{gt().haptic('light')}catch(e){}close()};
  el.querySelector('#vmShX').onclick=closeSheet;
  const st=el.querySelector('#vmSt');let drag=null;
  st.addEventListener('pointerdown',e=>{if(e.target!==cv)return;drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,m:0}});
  st.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>8)drag.m=1;if(drag.m){cam.f=0;cam.x=drag.cx-dx;cam.y=drag.cy-dy}});
  st.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;if(d.m)return;const r=cv.getBoundingClientRect();tap(e.clientX-r.left,e.clientY-r.top)});
  st.addEventListener('pointercancel',()=>{drag=null});
  new ResizeObserver(()=>{DPR=Math.min(2,window.devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*DPR;cv.height=H*DPR;if(S&&!WALK)centerOn(S.h,true)}).observe(st);
  window.addEventListener('resize',place)}
 function place(){if(!el)return;const t=document.querySelector('.top');el.style.top=(t?Math.max(0,t.getBoundingClientRect().bottom):0)+'px'}
 function hud(){if(!el||!S)return;const V=gt().V(),c=V&&V.clsV;
  el.querySelector('#vmBk span').textContent=T('vm_back');
  el.querySelector('#vmNm').innerHTML=`<b>${T('land_'+L().k)}</b><small>${T('vm_lv',{v:S.v})} · ${T('vm_pow',{r:String(S.r).replace('.',lang()===2?'.':',')})}</small>${c&&c.need?`<div class="xp"><i style="width:${Math.min(100,c.xp/c.need*100)}%"></i></div>`:''}`;
  const now=Date.now(),chips=[];if(S.bf>now)chips.push(`<span class="bf">🔥 ${T('vm_shrine_on',{m:Math.ceil((S.bf-now)/60000)})}</span>`);if(S.hu)chips.push(`<span>🏠 +10%</span>`);if(S.rs>now)chips.push(`<span class="rs">${T('vm_rest',{s:Math.ceil((S.rs-now)/1000)})}</span>`);
  chips.push(`<span>📦 ${S.dc}/${S.cap.chest}</span>`);el.querySelector('#vmCh').innerHTML=chips.join('');
  const atL=S.map&&S.h===S.map.lair&&S.gd,en=el.querySelector('#vmEnd');en.hidden=!atL;
  el.querySelector('#vmCo').textContent=coached||atL?'':T('vm_coach');
  if(atL&&!en.dataset.on){en.dataset.on=1;en.innerHTML=`<b>${T('vm_end_t')}</b><p>${T('vm_end_d')}</p><div class="eb"><button class="vb v" id="vmEr">${T('vm_raid')}</button><button class="vb q" id="vmEn">${T('vm_new')}</button></div>`;
   en.querySelector('#vmEr').onclick=()=>{try{gt().haptic('light')}catch(e){}window.rdOpen&&window.rdOpen()};
   en.querySelector('#vmEn').onclick=()=>{try{gt().haptic('light')}catch(e){}closeSheet&&closeSheet();gt().act('vmNew',{},r=>{S=r.out;fogY=null;centerOn(S.h,true);hud()})}}
  if(!atL)delete en.dataset.on}

 // ---------- малювання ----------
 const ell=(x,y,rx,ry,f,s,lw)=>{cx.beginPath();cx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(f){cx.fillStyle=f;cx.fill()}if(s){cx.strokeStyle=s;cx.lineWidth=lw||2;cx.stroke()}};
 const shadow=(x,y,r)=>ell(x,y,r,r*.38,'rgba(0,0,0,.45)');
 const GC=new Map();function glow(k,col){const key=k+col;if(GC.has(key))return GC.get(key);const im=img(k);if(!im)return null;const p=22,w=150,h=150*im.height/im.width,c=document.createElement('canvas');c.width=w+p*2;c.height=h+p*2;const g=c.getContext('2d');g.shadowColor=col;g.shadowBlur=14;g.drawImage(im,p,p,w,h);g.shadowBlur=24;g.drawImage(im,p,p,w,h);const o={c,p,w,h};GC.set(key,o);return o}
 function spr(k,x,y,hg,o={}){const im=img(k);if(!im)return;const w=hg*im.width/im.height;cx.save();
  if(o.glow){const g=glow(k,o.glow);if(g){const s=hg/g.h;cx.drawImage(g.c,x-(g.w/2+g.p)*s,y-(g.h+g.p)*s,(g.w+2*g.p)*s,(g.h+2*g.p)*s)}}else{if(o.a!=null)cx.globalAlpha=o.a;cx.drawImage(im,x-w/2,y-hg,w,hg)}cx.restore()}
 function glowAt(x,y,r,col,a){const g=cx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.45,`rgba(${col},${a*.42})`);g.addColorStop(1,`rgba(${col},0)`);cx.fillStyle=g;cx.fillRect(x-r,y-r,2*r,2*r)}
 let PUFF=null;function puff(){if(PUFF)return PUFF;const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');let a=7;const r=()=>(a=(a*16807)%2147483647)/2147483647;
  for(let k=0;k<14;k++){const x=50+r()*156,y=40+r()*48,rr=26+r()*34,gr=g.createRadialGradient(x,y,1,x,y,rr);gr.addColorStop(0,'rgba(178,184,200,.3)');gr.addColorStop(1,'rgba(178,184,200,0)');g.fillStyle=gr;g.fillRect(0,0,256,128)}return PUFF=c}
 let FOGC=null;function fogLayer(fy){if(!FOGC)FOGC=document.createElement('canvas');const dw=Math.round(W*DPR),dh=Math.round(H*DPR);if(FOGC.width!==dw||FOGC.height!==dh){FOGC.width=dw;FOGC.height=dh}
  const g=FOGC.getContext('2d');g.setTransform(DPR,0,0,DPR,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);if(fy<-120)return;
  const b=B(),fc=b.fog||'12,14,24',gr=g.createLinearGradient(0,fy+44,0,fy-110);gr.addColorStop(0,`rgba(${fc},0)`);gr.addColorStop(.45,`rgba(${fc},.6)`);gr.addColorStop(1,`rgba(${fc},.78)`);g.fillStyle=gr;g.fillRect(0,0,W,Math.min(H,fy+44));
  const P=puff(),t=NOWT/1000,ww=CWW(),wh=CWH();for(let k=0;k<18;k++){const sp=6+hsh(k)*10,wx=((hsh(k+40)*(ww+320)+t*sp)%(ww+320))-160,wy=hsh(k+90)*wh,[sx,sy]=toScr(wx,wy);if(sy>fy+40||sy<-120)continue;
   g.globalAlpha=Math.min(1,(fy+40-sy)/90)*(sy>fy-200?.9:sy>fy-320?.45:.18);const sc=1.1+hsh(k+5)*.9;g.drawImage(P,sx-128*sc,sy-64*sc,256*sc,128*sc)}
  g.globalAlpha=1;g.globalCompositeOperation='destination-out';const Lp=toScr(...CP(S.map.nodes[S.map.lair])),D=toScr(b.door[0]*ww,b.door[1]*wh);
  for(const[x,y,r]of[[Lp[0],Lp[1]-8,92],[D[0],D[1],70]]){const h=g.createRadialGradient(x,y,r*.35,x,y,r);h.addColorStop(0,'rgba(0,0,0,1)');h.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=h;g.fillRect(x-r,y-r,2*r,2*r)}
  g.globalCompositeOperation='source-over';cx.drawImage(FOGC,0,0,W,H)}
 let EMB=[],EMBT=0;function embers(fx,fy){const now=NOWT,dt=Math.min(.05,(now-(EMBT||now))/1000);EMBT=now;if(EMB.length<36&&Math.random()<dt*20)EMB.push({x:fx+(Math.random()-.5)*10,y:fy-6,vx:(Math.random()-.5)*14,vy:-26-Math.random()*30,l:0,L:1.6+Math.random()*1.6,r:.9+Math.random()*1.4,ph:Math.random()*6});
  cx.save();cx.globalCompositeOperation='lighter';EMB=EMB.filter(e=>{e.l+=dt;e.x+=(e.vx+Math.sin(e.l*3+e.ph)*9)*dt;e.y+=e.vy*dt;const f=e.l/e.L;if(f>=1)return false;const[x,y]=toScr(e.x,e.y);cx.fillStyle=`rgba(255,${150-80*f|0},${60-40*f|0},${(1-f)*.95})`;cx.beginPath();cx.arc(x,y,e.r*(1-f*.4),0,7);cx.fill();return true});cx.restore()}
 function drawMon(o,x,y,s,id){const p=ch(id),col=p==null?'#a39aac':riskOf(p)[2],pul=.5+.5*Math.sin(NOWT/260),Z=k=>MSZ[k]||1;
  if(o.t==='pack'){shadow(x,y,20*s);ell(x,y,22*s,9*s,null,col,2.5);spr(o.mons[1],x-15*s,y-4*s,32*s*Z(o.mons[1]),{a:.9});spr(o.mons[2],x+15*s,y-3*s,32*s*Z(o.mons[2]),{a:.9});spr(o.mons[0],x,y+2*s,44*s*Z(o.mons[0]))}
  else if(o.t==='elite'){ell(x,y,26*s,11*s,`rgba(74,163,255,${.18+.22*pul})`);ell(x,y,24*s,10*s,null,col,2.5);spr(o.m,x,y+2*s,54*s*Z(o.m),{glow:'#4aa3ff'})}
  else{ell(x,y,30*s,12*s,`rgba(242,193,78,${.16+.2*pul})`);ell(x,y,28*s,11*s,null,col,2.5);const l=L();spr(l.esc,x-22*s,y-2*s,32*s*Z(l.esc));spr(l.esc,x+22*s,y-2*s,32*s*Z(l.esc));spr(l.gd,x,y+4*s,62*s,{glow:'#f2c14e'})}}
 function drawObj(o,x,y,s,id){const l=L();
  if(blk(o))return drawMon(o,x,y,s,id);
  if(o.t==='chest'){shadow(x,y,13*s);spr('chest2',x,y+3*s,32*s);return}
  if(o.t==='shrine'||o.t==='farm'){const k=o.t==='shrine'?l.shr:l.hut,im=img(k);if(!im)return;const h=(o.t==='farm'?54:50)*s,w=h*im.width/im.height;cx.save();if(o.t==='shrine'&&isDone(id)&&!(S.bf>Date.now()))cx.filter='grayscale(.85) brightness(.8)';cx.drawImage(im,x-w/2,y-h*.8,w,h);cx.restore();
   if(o.t==='farm'&&S.hu){cx.lineWidth=2;cx.strokeStyle='#d9c59a';cx.beginPath();cx.moveTo(x+w*.34,y-h*.2);cx.lineTo(x+w*.34,y-h*.95);cx.stroke();cx.fillStyle='#f2c14e';cx.beginPath();cx.moveTo(x+w*.34,y-h*.95);cx.lineTo(x+w*.34+13*s,y-h*.86);cx.lineTo(x+w*.34,y-h*.77);cx.fill()}}}
 function draw(){const b=B(),ww=CWW(),wh=CWH(),im=img(L().bgs[S.map.bg]+'.jpg'),t=NOWT/1000,M=S.map;
  cx.fillStyle='#1a1b20';cx.fillRect(0,0,W,H);const[ox,oy]=toScr(0,0);if(im)cx.drawImage(im,ox,oy,ww,wh);
  {const g=cx.createLinearGradient(0,oy,0,oy+wh);g.addColorStop(0,'rgba(46,14,30,.34)');g.addColorStop(.35,'rgba(14,12,22,.12)');g.addColorStop(1,'rgba(40,20,8,.22)');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
  const W2=p=>toScr(p[0]*ww,p[1]*wh);cx.save();cx.globalCompositeOperation='lighter';const fl=.82+.18*Math.sin(t*7.3)*Math.sin(t*3.1+1);const[fx,fy]=W2(b.fire);glowAt(fx,fy-6,84*fl,'255,140,50',.3);
  b.torch.forEach((p,k)=>{const[x,y]=W2(p);glowAt(x,y,34*(.75+.25*Math.sin(t*9+k*2)),b.tc||'255,150,60',.4)});const op=S.gd,[dx,dy]=W2(b.door),pp=.6+.4*Math.sin(t*1.8);glowAt(dx,dy+6,54+10*pp,op?'255,196,90':(b.dc||'220,70,40'),op?.42:.26+.12*pp);cx.restore();
  const nxt=WALK?[]:M.adj[S.h],pul=.5+.5*Math.sin(NOWT/250),nd=M.nodes;
  const curve=(a,c)=>{const[x1,y1]=toScr(...CP(a)),[x2,y2]=toScr(...CP(c)),[qx,qy]=toScr(...cCtl(a,c));cx.beginPath();cx.moveTo(x1,y1);cx.quadraticCurveTo(qx,qy,x2,y2)};
  cx.save();cx.lineCap='round';const E=[];for(const n of nd)for(const j of M.adj[n.id])E.push([n,nd[j]]);
  for(const[a,c]of E){const sn=seen(a.id)&&seen(c.id);curve(a,c);cx.setLineDash([]);cx.strokeStyle=sn?'rgba(22,18,14,.5)':'rgba(22,18,14,.22)';cx.lineWidth=8;cx.stroke()}
  for(const[a,c]of E){const sn=seen(a.id)&&seen(c.id),ia=S.tr.lastIndexOf(a.id),walked=ia>=0&&S.tr[ia+1]===c.id,nx=a.id===S.h&&nxt.includes(c.id);curve(a,c);
   if(nx){cx.setLineDash([9,7]);cx.lineDashOffset=-NOWT/38;cx.strokeStyle='#ffd36a';cx.lineWidth=3.4;cx.shadowColor='#f2c14e';cx.shadowBlur=10;cx.stroke();cx.shadowBlur=0}
   else if(walked){cx.setLineDash([]);cx.strokeStyle='rgba(242,193,78,.9)';cx.lineWidth=3;cx.stroke()}
   else{cx.setLineDash([.5,8]);cx.lineDashOffset=0;cx.strokeStyle=sn?'rgba(240,222,184,.85)':'rgba(240,222,184,.3)';cx.lineWidth=sn?3.2:2.6;cx.stroke()}}
  cx.restore();
  const hr=nd[S.h].row,gapW=(b.camp[1]-b.lair[1])/7*wh,fyT=hr+3>=7?b.lair[1]*wh-gapW*2.6:b.camp[1]*wh-(hr+2.55)*gapW;if(fogY==null)fogY=fyT;fogY+=(fyT-fogY)*.05;fogLayer(toScr(0,fogY)[1]);
  {const[lx,ly]=toScr(...CP(nd[M.lair]));cx.save();cx.setLineDash([10,6]);cx.lineDashOffset=NOWT/60;cx.shadowColor=op?'#f2c14e':'#ff6a3c';cx.shadowBlur=14;ell(lx,ly,44,15,null,op?'rgba(255,210,110,.95)':`rgba(255,110,60,${.55+.35*pp})`,2.6);cx.restore();
   const lb=T('vm_lair_'+L().k);cx.font='700 12px system-ui';if(ly>=20){const tw=cx.measureText(lb).width+18;cx.fillStyle='rgba(18,14,18,.8)';cx.beginPath();cx.roundRect?cx.roundRect(lx-tw/2,ly-11,tw,22,11):cx.rect(lx-tw/2,ly-11,tw,22);cx.fill();cx.strokeStyle=op?'#f2c14e':'#d85a30';cx.lineWidth=1.2;cx.stroke();cx.fillStyle=op?'#ffe2a0':'#ffc9a8';cx.textAlign='center';cx.fillText(lb,lx,ly+4)}
   if(sel===M.lair)ell(lx,ly,50,19,null,'#fff',2)}
  const ord=nd.filter(n=>n.id!==M.lair).sort((a,c)=>CP(a)[1]-CP(c)[1]);
  for(const n of ord){const[x,y]=toScr(...CP(n));if(y<-80||y>H+80)continue;const o=M.obj[n.id];
   if(!seen(n.id)){cx.save();cx.setLineDash([3,4]);ell(x,y,14,5.5,'rgba(10,12,20,.45)','rgba(240,222,184,.4)',1.3);cx.restore();cx.fillStyle='rgba(245,217,166,.62)';cx.font='700 15px Georgia';cx.textAlign='center';cx.fillText('?',x,y-3);continue}
   if(nxt.includes(n.id))ell(x,y,31+3*pul,12+1.5*pul,`rgba(242,193,78,${.14+.14*pul})`,`rgba(255,211,106,${.55+.35*pul})`,2);
   if(sel===n.id)ell(x,y,34,14,null,'#fff',2);
   if(!o||(isDone(n.id)&&o.t!=='shrine'&&o.t!=='farm')){ell(x,y,13,5,'rgba(20,16,12,.5)');if(S.tr.includes(n.id))ell(x,y,4,2,'#f2c14e');continue}
   if(o.t==='camp'){ell(x,y,20,8,'rgba(20,16,12,.35)','rgba(242,193,78,.7)',2);continue}
   drawObj(o,x,y+2,.88,n.id)}
  let hx,hy;if(WALK){[hx,hy]=toScr(...qPt(nd[WALK.from],nd[WALK.to],WALK.f))}else{[hx,hy]=toScr(...CP(nd[S.h]));const ho=M.obj[S.h];if(ho&&ho.t!=='camp'&&!isDone(S.h)){hx+=24;hy+=4}}
  const bob=WALK?Math.abs(Math.sin(NOWT/90))*3:Math.sin(NOWT/500),G0=gt().G(),cc=CC[G0&&G0.cls&&G0.cls.c]||'#e2b97a';shadow(hx,hy+2,15);ell(hx,hy+2,17,6.5,null,cc,2);spr(heroImg(),hx,hy+2-bob,66,{glow:cc});
  embers(b.fire[0]*ww,b.fire[1]*wh);
  const vg=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.5)');cx.fillStyle=vg;cx.fillRect(0,0,W,H)}
 let hudT=0;function frame(){raf=0;if(!open)return;NOWT=performance.now()-T0;
  if(S&&W){if(cam.f){cam.x+=(cam.tx-cam.x)*cam.k;cam.y+=(cam.ty-cam.y)*cam.k;if(Math.abs(cam.tx-cam.x)<.5&&Math.abs(cam.ty-cam.y)<.5)cam.f=0}clampCam();cx.setTransform(DPR,0,0,DPR,0,0);draw();
   if(NOWT-hudT>1000){hudT=NOWT;hud()}}
  raf=requestAnimationFrame(frame)}

 // ---------- вибір і картка ----------
 function hit(sx,sy){let best=-1,bd=34;for(const n of S.map.nodes){const[x,y]=toScr(...CP(n)),d=Math.hypot(sx-x,(sy-(y-12))*.9)*(n.id===S.map.lair?.7:1);if(d<bd){bd=d;best=n.id}}return best}
 function tap(sx,sy){if(!S||WALK||BUSY)return;coached=1;hud();const i=hit(sx,sy);if(i<0){closeSheet();return}sheet(i)}
 function closeSheet(){el.querySelector('#vmSh').classList.remove('on');sel=-1}
 const ico=(k,c)=>`<div class="ic ${c||''}"><img src="${k}" alt=""></div>`;
 function sheet(i){const M=S.map,o=M.obj[i],near=M.adj[S.h].includes(i)||M.adj[i].includes(S.h)/* 14.12 (Влад): назад по пройденому */,here=i===S.h,done=isDone(i);sel=i;let ic='',cl='',h3='',body='',extra='',btn='',bc='',act=null;
  if(!seen(i)){h3=T('vm_fog');body=T('vm_fog_d');ic=`<div class="ic">❔</div>`}
  else if(!o||(done&&(blk(o)||o.t==='chest'))){h3=T('vm_empty');ic=`<div class="ic">🌾</div>`;if(near){btn=T('vm_go');act='go'}}
  else if(blk(o)){const p=ch(i),k=o.t==='pack'?o.mons[0]:o.t==='elite'?o.m:L().gd;cl=o.t==='elite'?'e':o.t==='guard'?'g':'';ic=ico(src(k),cl);h3=title(o);
   body=o.t==='pack'?T('vm_pack_d'):o.t==='elite'?T('vm_elite_d'):T('vm_guard_d');
   if(o.afx&&o.afx.length)extra+=o.afx.map(a=>`<div class="af ${o.t==='guard'?'g':''}"><b>${T('afx_'+a)}</b> — ${T('afx_'+a+'_d')}</div>`).join('');
   if(p!=null){const[rc,rt]=riskOf(p);extra+=`<div class="risk"><span class="rk ${rc}">${rt} · ≈${p}%</span></div>`}
   const kx=fmt(S.xp?S.xp[o.t]:0);extra+=`<div class="shn">${o.t==='pack'?T('vm_rw',{k:kx}):T(o.t==='elite'?'vm_rw_e':'vm_rw_g',{k:kx,p:Math.round(S.itemP[o.t]*100)})}</div>`;
   if(near){btn=T('vm_atk');bc=o.t==='elite'?'e':'';act='go'}}
  else{h3=title(o);const l=L();
   if(o.t==='chest'){ic=ico(A+'chest2.webp');body=T('vm_chest_d',{a:S.dc,b:S.cap.chest})}
   else if(o.t==='shrine'){ic=ico(A+l.shr+'.webp');body=T('vm_shrine_d');if(S.bf>Date.now())extra=`<div class="shn">${T('vm_shrine_on',{m:Math.ceil((S.bf-Date.now())/60000)})}</div>`}
   else if(o.t==='farm'){ic=ico(A+l.hut+'.webp');body=T('vm_hut_d');if(S.hu)extra=`<div class="shn">${T('vm_hut_own')}</div>`}
   else if(o.t==='camp'){ic=`<div class="ic">⛺</div>`;body=T('vm_camp_d')}
   else if(o.t==='lair'){ic=ico(A+(l.k==='step'?'st_kniaz1':l.k==='bir'?'st_pralis2':'st_blud2')+'.webp','g');body=here?T('vm_lair_here'):S.gd?T('vm_lair_open'):T('vm_lair_d');if(here){btn=T('vm_raid');bc='v';act='raid'}else if(near&&S.gd){btn=T('vm_in');act='go'}}
   if(near&&!act&&o.t!=='lair'){btn=T('vm_go');act='go'}}
  if(!near&&!here&&seen(i)&&!act&&i!==S.h)extra+=`<div class="shn">${T('vm_far')}</div>`;
  const two=here&&o&&o.t==='lair'?`<button class="vb q" id="vmNew">${T('vm_new')}</button>`:'';
  el.querySelector('#vmShc').innerHTML=`<div class="sh">${ic}<div><h3 class="${cl}">${h3}</h3><p>${body}</p></div></div>${extra}${btn||two?`<div class="shb">${btn?`<button class="vb ${bc}" id="vmGo">${btn}</button>`:''}${two}</div>`:''}`;
  const g=el.querySelector('#vmGo');if(g)g.onclick=()=>{if(act==='raid'){closeSheet();return window.rdOpen&&window.rdOpen()}go(i)};
  const nw=el.querySelector('#vmNew');if(nw)nw.onclick=()=>{closeSheet();gt().act('vmNew',{},r=>{S=r.out;fogY=null;centerOn(S.h,true);hud()})};
  el.querySelector('#vmSh').classList.add('on')}

 // ---------- хід ----------
 function walk(from,to,done){const t0=performance.now(),dur=420;WALK={from,to,f:0};
  const tick=()=>{const f=Math.min(1,(performance.now()-t0)/dur);WALK.f=f;if(f<1)return requestAnimationFrame(tick);WALK=null;done&&done()};requestAnimationFrame(tick)}
 function go(i){if(BUSY)return;closeSheet();BUSY=1;const from=S.h,o=S.map.obj[i];
  gt().act('vmGo',{i},r=>{const out=r.out;
   const fin=()=>{S=out.mv;centerOn(S.h);hud();BUSY=0;after(out,o)};
   if(out.fight){fight(out,o,()=>{if(out.fight.win)walk(from,i,fin);else{S=out.mv;hud();BUSY=0;lose()}})}
   else walk(from,i,fin)}).then(r=>{if(!r)BUSY=0}).catch(()=>{BUSY=0})}
 let SKIP=0;
 function after(out,o){const G=gt().G(),sk=SKIP;SKIP=0;
  /* 14.12 (Влад): скриня — вікно нагороди з малюнком і кількістю */
  if(out.chest){const k=out.chest.k,im={gem:'rough',bone:'hide'}[k]||k;gt().modal(`<div style="text-align:center"><img src="${A}chest2.webp" alt="" style="width:74px;height:74px;object-fit:contain;filter:drop-shadow(0 0 12px #e2b97a88)"><h3 style="margin:4px 0 10px">${T('vm_chest_t')}</h3><div style="display:inline-flex;align-items:center;gap:12px;padding:10px 18px;border-radius:14px;background:#ffffff0d;border:1px solid #e2b97a44"><img src="assets/cls/pf/${im}.webp" alt="" style="width:56px;height:56px;object-fit:contain"><div style="text-align:left"><b style="font-size:22px;color:#f5d9a6">+${out.chest.n}</b><div>${gt().esc(T('raw_'+k))}</div></div></div><p class="hint" style="margin-top:10px">${T('vm_chest_d',{a:S.dc,b:S.cap.chest})}</p></div>`,T('vm_next'),null,null,'vmChest')}
  else if(out.chest===null)gt().toast(T('vm_chest_none'));
  if(out.shrine)gt().toast(T('vm_shrine_got'));if(out.hut)gt().toast(T('vm_hut_got'));
  if(out.lair)setTimeout(()=>sheet(S.h),300);
  if(out.fight&&out.fight.win){const c=G&&G.cls,up=out.ups||0,big=sk||o.t!=='pack'||up||out.item;
   if(!big){gt().toast(`${title(o)}: +${fmt(out.xp)} ${T('vm_xp').toLowerCase()}`);return}
   const rows=[`<div class="vmrw"><span class="ni">✦</span>${T('vm_xp')}<b>+${fmt(out.xp)}</b></div>`];
   if(o.t!=='pack')rows.push(`<div class="vmrw${out.item?'':' dim'}"><span class="ni">⚔</span>${T('vm_item')}<b>${out.item?(gt().name?gt().name(out.item):T('vm_item_got')):T('vm_item_no')}</b></div>`);
   if(up&&c)rows.push(`<div class="vmrw"><span class="ni">▲</span>${T('vm_up',{a:c.l-up,b:c.l})}<b></b></div>`);
   gt().modal(`<h3 class="${o.t==='elite'?'e':''}" style="text-align:center">${T('vm_win')}</h3><p class="hint" style="text-align:center">${title(o)}</p>${rows.join('')}`,T('vm_next'),null,null,'vmWin')}}
 function lose(){SKIP=0;gt().modal(`<h3 style="text-align:center;color:#ff8a8e">${T('vm_lose')}</h3><p class="hint" style="text-align:center">${T('vm_lose_d')}</p>
<div class="vmrw"><span class="ni">1</span>${T('vm_tip1')}</div><div class="vmrw"><span class="ni">2</span>${T('vm_tip2')}</div><div class="vmrw"><span class="ni">3</span>${T('vm_tip3')}</div>`,T('vm_next'),null,null,'vmLose')}

 // ---------- бій (програє події сервера) ----------
 function fight(out,o,done){const F=out.fight,ens=F.ens,bt=el.querySelector('#vmBt'),ar=el.querySelector('#vmBta'),lg=el.querySelector('#vmBtl');bt.hidden=false;
  const h2=el.querySelector('#vmBtn');h2.textContent=title(o);h2.className=o.t==='elite'?'e':o.t==='guard'?'g':'';
  el.querySelector('#vmBtc').innerHTML=(o.afx||[]).map(a=>`<span>${T('afx_'+a)}</span>`).join('');
  ar.innerHTML=`<img class="abg" src="${A+L().btl}" alt=""><div class="ent h"><img src="${heroImg()}" alt=""><div class="hpb"><i></i></div></div><div class="ent f"><img alt=""><div class="hpb"><i></i></div></div>`;lg.innerHTML='';
  const eh=ar.querySelector('.ent.h'),ef=ar.querySelector('.ent.f'),hb=eh.querySelector('i'),fb=ef.querySelector('i'),fi=ef.querySelector('img');let sp=1,quiet=0;
  const setFoe=e=>{ef.className='ent f'+(e.k==='e'?' e':e.k==='g'?' g':' sm');fi.src=src(e.m);fb.style.width='100%';ef.style.opacity=1};setFoe(ens[0]);
  const flo=(at,txt,c)=>{if(quiet)return;const r=at.getBoundingClientRect(),R=ar.getBoundingClientRect(),d=document.createElement('div');d.className='fl '+c;d.textContent=txt;d.style.left=(r.left-R.left+r.width/2-20+(Math.random()*30-15))+'px';d.style.top=(r.top-R.top+r.height*.25)+'px';ar.appendChild(d);setTimeout(()=>d.remove(),900)};
  const lunge=(e,c)=>{e.classList.add(c);setTimeout(()=>e.classList.remove(c),120)};const hitf=e=>{e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit')};
  /* 14.12 (Влад: «без анімації»): снаряд/замах кольору класу, як на Арені (класи .vsP/.vsSl з cls.js) */
  const GC=gt().G(),hc=(GC&&GC.cls&&GC.cls.c)||'knight',HC=CC[hc]||'#e2b97a',ctr=e=>{const r=e.querySelector('img').getBoundingClientRect(),R=ar.getBoundingClientRect();return[r.left-R.left+r.width/2,r.top-R.top+r.height*.42]};
  const slash=(at,c)=>{if(quiet)return;const[x,y]=ctr(at),d=document.createElement('div');d.className='vsSl';d.style.setProperty('--c',c);d.style.left=(x-45)+'px';d.style.top=(y-45)+'px';ar.appendChild(d);setTimeout(()=>d.remove(),320)};
  const shot=(a,b,c,arrow)=>{if(quiet)return;const[x0,y0]=ctr(a),[x1,y1]=ctr(b),p=document.createElement('div');p.className='vsP'+(arrow?' arrow':'');if(!arrow){p.style.width=p.style.height='26px'};p.style.setProperty('--c',c);p.style.left=x0+'px';p.style.top=y0+'px';ar.appendChild(p);const ang=Math.atan2(y1-y0,x1-x0)*180/Math.PI;
   const an=p.animate&&p.animate([{transform:`translate(-50%,-50%) rotate(${ang}deg)`},{transform:`translate(${x1-x0}px,${y1-y0}px) translate(-50%,-50%) rotate(${ang}deg)`}],{duration:Math.max(60,260/sp),easing:'ease-in'});if(an)an.onfinish=()=>{p.remove();slash(b,c)};else p.remove()};
  /* 14.12 (Влад: «анімація атаки»): помітний замах — герой ривком до ворога (Лицар), натяг лука (Лучник), підйом із сяйвом і снаряд (маги); монстр кидається на героя */
  const AN=(e,kf,d)=>{if(quiet)return;const im=e.querySelector('img');if(im&&im.animate)im.animate(kf,{duration:Math.max(80,d/sp),easing:'ease-out'})};
  const dist=()=>{const a=eh.getBoundingClientRect(),b=ef.getBoundingClientRect();return Math.max(40,b.left-a.left-a.width*.35)};
  const heroFx=()=>{const D=dist();
   if(hc==='knight'){AN(eh,[{transform:'none'},{transform:`translateX(${D*.75}px) rotate(6deg)`,offset:.45},{transform:`translateX(${D*.8}px) rotate(-10deg)`,offset:.6},{transform:'none'}],520);setTimeout(()=>slash(ef,HC),Math.max(40,260/sp))}
   else if(hc==='archer'){AN(eh,[{transform:'none'},{transform:'translateX(-12px) scaleX(.94)',offset:.5},{transform:'translateX(8px)',offset:.65},{transform:'none'}],420);setTimeout(()=>shot(eh,ef,HC,1),Math.max(30,210/sp))}
   else{AN(eh,[{transform:'none',filter:'none'},{transform:'translateY(-14px) scale(1.06)',filter:`drop-shadow(0 0 14px ${HC}) brightness(1.35)`,offset:.45},{transform:'translateX(10px)',filter:`drop-shadow(0 0 8px ${HC})`,offset:.65},{transform:'none',filter:'none'}],460);setTimeout(()=>shot(eh,ef,HC,0),Math.max(30,200/sp))}};
  const foeFx=()=>{const D=dist();AN(ef,[{transform:'none'},{transform:`translateX(${-D*.7}px) rotate(-8deg)`,offset:.45},{transform:'none'}],440);setTimeout(()=>{slash(eh,'#e04a3a');AN(eh,[{transform:'none'},{transform:'translateX(-10px) rotate(-4deg)',filter:'brightness(1.8) saturate(.4)',offset:.3},{transform:'translateX(6px)',offset:.6},{transform:'none'}],320)},Math.max(30,200/sp))};
  const Lg=s=>{if(quiet)return;const d=document.createElement('div');d.innerHTML=s;lg.appendChild(d);while(lg.children.length>3)lg.firstChild.remove()};
  const spb=el.querySelector('#vmSp'),skb=el.querySelector('#vmSk');spb.textContent=T('vm_speed',{n:1});skb.textContent=T('vm_skip');
  spb.onclick=()=>{sp=sp===1?2:sp===2?4:1;spb.textContent=T('vm_speed',{n:sp})};skb.onclick=()=>{quiet=1;sp=999;SKIP=1};
  let k=0,st=0,last=performance.now();const ev=F.ev;
  const ap=e=>{const en=ens[e.i!=null?e.i:0];
   if(e.k==='hh'){heroFx();hitf(ef);fb.style.width=(e.eh/en.hp*100)+'%';flo(ef,(e.c?T('vm_crit')+' ':'')+'−'+fmt(e.v),e.c?'c':e.s?'s':'')}
   else if(e.k==='eh'){foeFx();hitf(eh);hb.style.width=(e.hp/F.h.hp*100)+'%';flo(eh,'−'+fmt(e.v),'r');if(e.hl>1){fb.style.width=(e.eh/en.hp*100)+'%';flo(ef,'+'+fmt(e.hl),'gr')}}
   else if(e.k==='blk')flo(eh,T('vm_blk'),'b');else if(e.k==='miss')flo(ef,T('vm_miss'),'s');
   else if(e.k==='burn'){hb.style.width=(e.hp/F.h.hp*100)+'%';flo(eh,'−'+fmt(e.v),'o')}
   else if(e.k==='die'){ef.style.opacity=.15;Lg(`<b>${mn(en.m)}</b> ✝`)}else if(e.k==='next')setFoe(ens[e.i])};
  const fr=now=>{st+=(now-last)/1000*sp;last=now;while(k<ev.length&&ev[k].t<=st){ap(ev[k]);k++}
   if(k>=ev.length){setTimeout(()=>{bt.hidden=true;done()},sp>50?60:450);return}requestAnimationFrame(fr)};requestAnimationFrame(fr)}

 // ---------- відкрити / закрити ----------
 function show(){build();place();open=1;el.classList.add('on');document.body.classList.add('vmopen');if(window.tabirHide)try{tabirHide()}catch(e){}if(!raf)raf=requestAnimationFrame(frame)}
 function close(){open=0;if(el)el.classList.remove('on');document.body.classList.remove('vmopen');closeSheet&&el&&closeSheet();if(window.tabirShow)try{tabirShow()}catch(e){}}
 window.vmapOpen=function(){const G=gt().G(),V=gt().V();if(!(G&&G.cls&&V&&V.clsOn))return false;show();
  gt().act('vmMap',{},r=>{S=r.out;fogY=null;WALK=null;BUSY=0;centerOn(S.h,true);hud()});return true};
 window.vmapClose=close;
 window.__vm={s:()=>S,pt:i=>{const p=toScr(...CP(S.map.nodes[i]));const r=cv.getBoundingClientRect();return[p[0]+r.left,p[1]+r.top]},busy:()=>BUSY||!!WALK}; // для скрінів і перевірок
})();
