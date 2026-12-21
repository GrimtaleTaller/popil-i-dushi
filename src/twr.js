/* Башня босів (20.12, лише тестовий сервер): поверхи з босами, загін до 5, бій 60 с з кнопкою «Удар» і вміннями.
   Шкоду рахує сервер (twsim.js — той самий код), клієнт лише показує. Арт — боси етапів і світові боси гри. */
(function(){
if(!window.__TW)return;
const {api,chatApi,T,REGIONS,IMG,mobHp,mobAtk,fmt,sync}=window.__TW,PETI={wolf:'🐺',golem:'🗿',raven:'🐦‍⬛',owl:'🦉',ghost:'👻',phoenix:'🔥',cyc:'👁️',cerb:'🐕'},RICx=k=>window.__TW.RIC?window.__TW.RIC(k):'',rTile=(ic,v)=>window.__TW.rTile?window.__TW.rTile(ic,v):`<span>${ic} ${v}</span>`,LNG=()=>window.__TW.lang();
const TX={uk:{
 t:'Башня босів',ent:'🗼 Башня босів',ent_s:'Загін до 5 · поверх {n}',best:'Найвищий поверх',pts:'Очки гонки',scn:'Сувоїв узято',leg:'Колір кола — складність, на якій пройдено (зелений легка, золотий середня, червоний важка, фіолетовий Кошмар, вогняний Пекло) · ✨ новий · 📜 Сувій ще можна взяти',close:'Закрити',
 lvl:'Башня відкривається з рівня {n}.',fl:'Поверх {n}',st:'бос етапу {s} ×{k}',d_e:'Легка',d_m:'Середня',d_h:'Важка',d_n:'Кошмар',d_p:'Пекло',
 lock:'Пройдено на «{d}»: інша складність закрита',hp:'ХП',atk:'Удар',first:'За перше проходження',farm:'Фарм: звичайний дроп ×0,7, без Попелу, очок, Есенції, Самоцвітів і каменів',
 ash:'Попіл',pt:'очок',sc:'Сувій вічності: шанс {p}% (з поверху — один)',sc_got:'Сувій з цього поверху вже взято',
 mk:'Створити загін',mk_h:'Поверх {f} · {d}',join:'Приєднатися',open:'Відкриті загони',hist:'📜 Останні бої',h_none:'Ще не було боїв.',none:'Поки немає відкритих загонів.',
 party:'Мій загін',lead:'лідер',go:'⚔ У бій',leave:'Вийти',wait:'Чекаємо, поки лідер почне бій.',m_fl:'поверх {n}',m_ld:'пройдено на: {d}',m_lf:'поверх загону ще закритий',alone:'✅ Загін створено. Інші гравці бачать його у списку «Відкриті загони» (3–5 учасників).',pick:'Обери поверх на стежці й складність — це побачить увесь загін.',rdy:'✋ Готовий',unrdy:'Скасувати готовність',r_on:'готовий',r_off:'не готовий',need:'Потрібно {a}–{b} гравців у загоні (зараз {n}).',waitr:'Чекаємо готовності: {w}',e_tw_few:'Башня — лише для загону з 3–5 гравців.',e_tw_notready:'Не всі в загоні натиснули «Готовий».',buf:'Бафи вихованців загону',b_bite:'Укус',b_stomp:'Тупіт',b_dodge:'Ухилення',b_reb:'Відродження',b_skin:'Шкіра',b_sight:'Прозріння',
 last_w:'Поверх {f}: перемога! Шкода загону {s} з {h}.',last_l:'Поверх {f}: поразка. Шкода загону {s} з {h}.',
 mech:'Особливості',m_wind:'Замах: раз на 6 с важкий удар по кожному (×3). Блок знімає 70%.',m_shield:'Щит: з 15-ї с бос ховається на 8 с (шкода ×0,2), доки Удар по велетню не проб\'є.',m_poison:'Отрута: раз на 9 с отруює на 6 с. Перев\'язка знімає.',m_rage:'Лють: останні 20 с б\'є ×1,5.',
 hit:'⚔ Удар',hit_r:'⚔ Удар — готовий!',sk_mv:'Удар по велетню',sk_mv_h:'шкода ×6, пробиває щит',sk_pet:'Лють звіра',sk_pet_h:'5 с атака ×2',sk_heal:'Перев\'язка',sk_heal_h:'+18% ХП, знімає отруту',sk_blk:'Блок',sk_blk_h:'на Замах',
 za:'Запал',you:'Ти',dead:'без тями',fin:'здав бій',hits:'Твоїх ударів: {n} з {m} можливих',boss_hp:'ХП боса (загін)',
 ww:'ЗАМАХ — став Блок!',shd:'🛡 щит',pois:'☠ отрута',waitres:'Чекаємо на решту загону… {n} с',killed:'🏆 Бос переможений!',win:'Перемога!',lose:'Поразка',
 res_dm:'Шкода загону: {s} з {h}',got:'Здобич',nosc:'Сувій цього разу не випав — можна фармити цей поверх, доки не випаде.',back:'До башні',
 g_gold:'Золото',g_xp:'Досвід',g_souls:'Іскри',g_mat0:'Матеріал I',g_mat1:'Матеріал II',g_mat2:'Матеріал III',g_mat3:'Матеріал IV',g_shards:'Уламки',g_cat:'Самоцвіт',g_gems:'Камінь',g_ess:'Есенція',g_scroll:'Сувій вічності',g_ash:'Попіл',g_pts:'Очки гонки',
 wb:'Світовий бос',e_tw_off:'Башня босів тимчасово закрита.',e_tw_floor:'Цей поверх ще закритий: спершу пройди попередній.',e_tw_lock:'Цей поверх уже пройдено на іншій складності.',e_tw_busy:'Спершу заверши бій свого загону.',e_twin:'Другий акаунт не може брати участь у Башні.',e_tw_mate:'Комусь у загоні цей поверх ще закритий або пройдений на іншій складності.',e_tw_lead:'Це може лише лідер.',e_tw_full:'Загін повний.',e_tw_gone:'Загону вже немає.',e_tw_lvl:'Замалий рівень.',e_busy:'Спробуй ще раз.',e_tw_late:'Бій уже закінчився.',e_tw_fast:'Годинник розійшовся — спробуй ще раз.'},
en:{t:'Boss Tower',ent:'🗼 Boss Tower',ent_s:'Party up to 5 · floor {n}',best:'Highest floor',pts:'Race points',scn:'Scrolls taken',leg:'Ring colour — difficulty it was cleared on (green easy, gold medium, red hard, purple Nightmare, fiery Inferno) · ✨ new · 📜 Scroll still available',close:'Close',
 lvl:'The Tower opens at level {n}.',fl:'Floor {n}',st:'stage {s} boss ×{k}',d_e:'Easy',d_m:'Normal',d_h:'Hard',d_n:'Nightmare',d_p:'Inferno',
 lock:'Cleared on “{d}”: other difficulties are closed',hp:'HP',atk:'Hit',first:'First clear',farm:'Farm: common drops ×0.7, no Ash, points, Essence, Gems or stones',
 ash:'Ash',pt:'pts',sc:'Eternity Scroll: {p}% chance (one per floor)',sc_got:'This floor\'s Scroll is already taken',
 mk:'Create party',mk_h:'Floor {f} · {d}',join:'Join',open:'Open parties',hist:'📜 Recent fights',h_none:'No fights yet.',none:'No open parties yet.',
 party:'My party',lead:'leader',go:'⚔ Fight',rdy:'✋ Ready',unrdy:'Cancel ready',r_on:'ready',r_off:'not ready',need:'The party needs {a}–{b} players (now {n}).',waitr:'Waiting for: {w}',e_tw_few:'The tower is for parties of 3–5 only.',e_tw_notready:'Not everyone pressed «Ready».',buf:'Party pet buffs',b_bite:'Bite',b_stomp:'Stomp',b_dodge:'Dodge',b_reb:'Rebirth',b_skin:'Skin',b_sight:'Insight',leave:'Leave',wait:'Waiting for the leader to start.',m_fl:'floor {n}',m_ld:'cleared on: {d}',m_lf:'party floor not open yet',alone:'✅ Party created. Other players see it in «Open parties» (3–5 players).',pick:'Pick a floor and difficulty — the whole party sees it.',
 last_w:'Floor {f}: victory! Party damage {s} of {h}.',last_l:'Floor {f}: defeat. Party damage {s} of {h}.',
 mech:'Traits',m_wind:'Windup: every 6 s a heavy hit on everyone (×3). Block takes off 70%.',m_shield:'Shield: from 15 s the boss hides for 8 s (damage ×0.2) until Giant Strike breaks it.',m_poison:'Poison: every 9 s poisons for 6 s. Bandage cures.',m_rage:'Rage: last 20 s hits ×1.5.',
 hit:'⚔ Hit',hit_r:'⚔ Hit — ready!',sk_mv:'Giant Strike',sk_mv_h:'damage ×6, breaks shield',sk_pet:'Beast Fury',sk_pet_h:'5 s attack ×2',sk_heal:'Bandage',sk_heal_h:'+18% HP, cures poison',sk_blk:'Block',sk_blk_h:'vs Windup',
 za:'Zeal',you:'You',dead:'knocked out',fin:'done',hits:'Your hits: {n} of {m} possible',boss_hp:'Boss HP (party)',
 ww:'WINDUP — Block!',shd:'🛡 shield',pois:'☠ poison',waitres:'Waiting for the rest of the party… {n} s',killed:'🏆 Boss defeated!',win:'Victory!',lose:'Defeat',
 res_dm:'Party damage: {s} of {h}',got:'Loot',nosc:'No Scroll this time — farm this floor until it drops.',back:'Back to the Tower',
 g_gold:'Gold',g_xp:'XP',g_souls:'Sparks',g_mat0:'Material I',g_mat1:'Material II',g_mat2:'Material III',g_mat3:'Material IV',g_shards:'Shards',g_cat:'Gem',g_gems:'Stone',g_ess:'Essence',g_scroll:'Eternity Scroll',g_ash:'Ash',g_pts:'Race points',
 wb:'World boss',e_tw_off:'The Boss Tower is temporarily closed.',e_tw_floor:'This floor is closed: clear the previous one first.',e_tw_lock:'This floor was cleared on another difficulty.',e_tw_busy:'Finish your party\'s fight first.',e_twin:'A second account cannot take part in the Tower.',e_tw_mate:'Someone in the party has this floor closed or cleared on another difficulty.',e_tw_lead:'Only the leader can do this.',e_tw_full:'The party is full.',e_tw_gone:'The party is gone.',e_tw_lvl:'Level too low.',e_busy:'Try again.',e_tw_late:'The fight is over.',e_tw_fast:'Clock mismatch — try again.'},
es:{t:'Torre de jefes',ent:'🗼 Torre de jefes',ent_s:'Escuadra de hasta 5 · piso {n}',best:'Piso más alto',pts:'Puntos de carrera',scn:'Pergaminos obtenidos',leg:'Color del círculo — dificultad en la que se superó (verde fácil, dorado normal, rojo difícil, morado Pesadilla, fuego Infierno) · ✨ nuevo · 📜 aún se puede obtener el Pergamino',close:'Cerrar',
 lvl:'La Torre se abre en el nivel {n}.',fl:'Piso {n}',st:'jefe de la etapa {s} ×{k}',d_e:'Fácil',d_m:'Normal',d_h:'Difícil',d_n:'Pesadilla',d_p:'Infierno',
 lock:'Superado en «{d}»: las demás dificultades están cerradas',hp:'Vida',atk:'Golpe',first:'Primera victoria',farm:'Farmeo: botín común ×0,7, sin Ceniza, puntos, Esencia, Gemas ni piedras',
 ash:'Ceniza',pt:'pts',sc:'Pergamino de la Eternidad: {p}% de probabilidad (uno por piso)',sc_got:'El Pergamino de este piso ya se obtuvo',
 mk:'Crear escuadra',mk_h:'Piso {f} · {d}',join:'Unirse',open:'Escuadras abiertas',hist:'📜 Últimos combates',h_none:'Aún no hay combates.',none:'Aún no hay escuadras abiertas.',
 party:'Mi escuadra',lead:'líder',go:'⚔ Al combate',rdy:'✋ Listo',unrdy:'Cancelar listo',r_on:'listo',r_off:'no listo',need:'La escuadra necesita {a}–{b} jugadores (ahora {n}).',waitr:'Esperando a: {w}',e_tw_few:'La Torre es solo para escuadras de 3–5.',e_tw_notready:'No todos pulsaron «Listo».',buf:'Mejoras de mascotas de la escuadra',b_bite:'Mordisco',b_stomp:'Pisotón',b_dodge:'Esquiva',b_reb:'Renacer',b_skin:'Piel de piedra',b_sight:'Clarividencia',leave:'Salir',wait:'Esperando a que el líder empiece.',m_fl:'piso {n}',m_ld:'superado en: {d}',m_lf:'el piso de la escuadra aún no está abierto',alone:'✅ Escuadra creada. Los demás la ven en «Escuadras abiertas» (3–5 jugadores).',pick:'Elige piso y dificultad — toda la escuadra lo ve.',
 last_w:'Piso {f}: ¡victoria! Daño de la escuadra {s} de {h}.',last_l:'Piso {f}: derrota. Daño de la escuadra {s} de {h}.',
 mech:'Rasgos',m_wind:'Carga: cada 6 s un golpe fuerte a todos (×3). El Bloqueo quita el 70%.',m_shield:'Escudo: desde los 15 s el jefe se cubre 8 s (daño ×0,2) hasta que el Golpe al gigante lo rompe.',m_poison:'Veneno: cada 9 s envenena 6 s. La Venda lo cura.',m_rage:'Furia: los últimos 20 s golpea ×1,5.',
 hit:'⚔ Golpe',hit_r:'⚔ Golpe — ¡listo!',sk_mv:'Golpe al gigante',sk_mv_h:'daño ×6, rompe el escudo',sk_pet:'Furia de bestia',sk_pet_h:'5 s ataque ×2',sk_heal:'Venda',sk_heal_h:'+18% de vida, cura el veneno',sk_blk:'Bloqueo',sk_blk_h:'contra la Carga',
 za:'Fervor',you:'Tú',dead:'derribado',fin:'terminó',hits:'Tus golpes: {n} de {m} posibles',boss_hp:'Vida del jefe (escuadra)',
 ww:'CARGA — ¡Bloquea!',shd:'🛡 escudo',pois:'☠ veneno',waitres:'Esperando al resto de la escuadra… {n} s',killed:'🏆 ¡Jefe derrotado!',win:'¡Victoria!',lose:'Derrota',
 res_dm:'Daño de la escuadra: {s} de {h}',got:'Botín',nosc:'Esta vez sin Pergamino — farmea este piso hasta que caiga.',back:'Volver a la Torre',
 g_gold:'Oro',g_xp:'Experiencia',g_souls:'Almas',g_mat0:'Material I',g_mat1:'Material II',g_mat2:'Material III',g_mat3:'Material IV',g_shards:'Fragmentos',g_cat:'Gema',g_gems:'Piedra',g_ess:'Esencia',g_scroll:'Pergamino de la Eternidad',g_ash:'Ceniza',g_pts:'Puntos de carrera',
 wb:'Jefe mundial',e_tw_off:'La Torre de jefes está cerrada temporalmente.',e_tw_floor:'Este piso está cerrado: supera primero el anterior.',e_tw_lock:'Este piso se superó en otra dificultad.',e_tw_busy:'Termina primero el combate de tu escuadra.',e_twin:'Una segunda cuenta no puede participar en la Torre.',e_tw_mate:'Alguien de la escuadra tiene este piso cerrado o superado en otra dificultad.',e_tw_lead:'Solo el líder puede hacerlo.',e_tw_full:'La escuadra está llena.',e_tw_gone:'La escuadra ya no existe.',e_tw_lvl:'Nivel demasiado bajo.',e_busy:'Inténtalo de nuevo.',e_tw_late:'El combate ya terminó.',e_tw_fast:'Desfase de reloj — inténtalo de nuevo.'},
ru:{t:'Башня боссов',ent:'🗼 Башня боссов',ent_s:'Отряд до 5 · этаж {n}',best:'Высший этаж',pts:'Очки гонки',scn:'Свитков взято',leg:'Цвет круга — сложность, на которой пройдено (зелёный лёгкая, золотой средняя, красный тяжёлая, фиолетовый Кошмар, огненный Пекло) · ✨ новый · 📜 Свиток ещё можно взять',close:'Закрыть',
 lvl:'Башня открывается с уровня {n}.',fl:'Этаж {n}',st:'босс этапа {s} ×{k}',d_e:'Лёгкая',d_m:'Средняя',d_h:'Тяжёлая',d_n:'Кошмар',d_p:'Пекло',
 lock:'Пройдено на «{d}»: другая сложность закрыта',hp:'ХП',atk:'Удар',first:'За первое прохождение',farm:'Фарм: обычный дроп ×0,7, без Пепла, очков, Эссенции, Самоцветов и камней',
 ash:'Пепел',pt:'очков',sc:'Свиток вечности: шанс {p}% (с этажа — один)',sc_got:'Свиток с этого этажа уже взят',
 mk:'Создать отряд',mk_h:'Этаж {f} · {d}',join:'Вступить',open:'Открытые отряды',hist:'📜 Последние бои',h_none:'Боёв ещё не было.',none:'Пока нет открытых отрядов.',
 party:'Мой отряд',lead:'лидер',go:'⚔ В бой',rdy:'✋ Готов',unrdy:'Отменить готовность',r_on:'готов',r_off:'не готов',need:'Нужно {a}–{b} игроков в отряде (сейчас {n}).',waitr:'Ждём готовности: {w}',e_tw_few:'Башня — только для отряда из 3–5 игроков.',e_tw_notready:'Не все в отряде нажали «Готов».',buf:'Бафы питомцев отряда',b_bite:'Укус',b_stomp:'Топот',b_dodge:'Уклонение',b_reb:'Возрождение',b_skin:'Кожа',b_sight:'Прозрение',leave:'Выйти',wait:'Ждём, пока лидер начнёт бой.',m_fl:'этаж {n}',m_ld:'пройден на: {d}',m_lf:'этаж отряда ещё закрыт',alone:'✅ Отряд создан. Другие игроки видят его в списке «Открытые отряды» (3–5).',pick:'Выбери этаж на тропе и сложность — это увидит весь отряд.',
 last_w:'Этаж {f}: победа! Урон отряда {s} из {h}.',last_l:'Этаж {f}: поражение. Урон отряда {s} из {h}.',
 mech:'Особенности',m_wind:'Замах: раз в 6 с тяжёлый удар по каждому (×3). Блок снимает 70%.',m_shield:'Щит: с 15-й с босс прячется на 8 с (урон ×0,2), пока Удар по великану его не пробьёт.',m_poison:'Яд: раз в 9 с отравляет на 6 с. Перевязка снимает.',m_rage:'Ярость: последние 20 с бьёт ×1,5.',
 hit:'⚔ Удар',hit_r:'⚔ Удар — готов!',sk_mv:'Удар по великану',sk_mv_h:'урон ×6, пробивает щит',sk_pet:'Ярость зверя',sk_pet_h:'5 с атака ×2',sk_heal:'Перевязка',sk_heal_h:'+18% ХП, снимает яд',sk_blk:'Блок',sk_blk_h:'на Замах',
 za:'Запал',you:'Ты',dead:'без сознания',fin:'сдал бой',hits:'Твоих ударов: {n} из {m} возможных',boss_hp:'ХП босса (отряд)',
 ww:'ЗАМАХ — ставь Блок!',shd:'🛡 щит',pois:'☠ яд',waitres:'Ждём остальной отряд… {n} с',killed:'🏆 Босс повержен!',win:'Победа!',lose:'Поражение',
 res_dm:'Урон отряда: {s} из {h}',got:'Добыча',nosc:'Свиток в этот раз не выпал — можно фармить этот этаж, пока не выпадет.',back:'К башне',
 g_gold:'Золото',g_xp:'Опыт',g_souls:'Искры',g_mat0:'Материал I',g_mat1:'Материал II',g_mat2:'Материал III',g_mat3:'Материал IV',g_shards:'Осколки',g_cat:'Самоцвет',g_gems:'Камень',g_ess:'Эссенция',g_scroll:'Свиток вечности',g_ash:'Пепел',g_pts:'Очки гонки',
 wb:'Мировой босс',e_tw_off:'Башня боссов временно закрыта.',e_tw_floor:'Этот этаж ещё закрыт: сначала пройди предыдущий.',e_tw_lock:'Этот этаж уже пройден на другой сложности.',e_tw_busy:'Сначала заверши бой своего отряда.',e_twin:'Второй аккаунт не может участвовать в Башне.',e_tw_mate:'У кого-то в отряде этот этаж закрыт или пройден на другой сложности.',e_tw_lead:'Это может только лидер.',e_tw_full:'Отряд полон.',e_tw_gone:'Отряда уже нет.',e_tw_lvl:'Слишком низкий уровень.',e_busy:'Попробуй ещё раз.',e_tw_late:'Бой уже закончился.',e_tw_fast:'Часы разошлись — попробуй ещё раз.'}};
const X=(k,o)=>{const D=TX[TX[LNG()]?LNG():'en'];let s=D[k]!=null?D[k]:TX.uk[k]!=null?TX.uk[k]:k;if(o)s=s.replace(/\{(\w+)\}/g,(m,x)=>o[x]==null?m:o[x]);return s};
const DQ={e:{pc:1,pa:1,ra:1,sc:25,sh:0},m:{pc:10,pa:2,ra:1.25,sc:50,sh:12},h:{pc:100,pa:3,ra:1.5,sc:75,sh:24},n:{pc:1000,pa:4,ra:1.75,sc:75,sh:36},p:{pc:10000,pa:5,ra:2,sc:75,sh:48}}; // Кошмар і Пекло — Влад 20.12 20:24
const WB=['upyr','cerber','starmaw','scorp','cyc'],WBN={upyr:['Граф Упир','Count Upyr','Граф Упырь'],cerber:['Цербер','Cerberus','Цербер'],starmaw:['Зоряний Пожирач','Star Devourer','Звёздный Пожиратель'],scorp:['Скорпіон','Scorpion','Скорпион'],cyc:['Циклоп','Cyclops','Циклоп']};
const WBI={upyr:'assets/boss/upyr_poster.jpg?v=1',cerber:'assets/boss/cerber_poster.jpg?v=1',starmaw:'assets/boss/starmaw_poster.jpg?v=1',scorp:'assets/scorp/poster.jpg?v=2',cyc:'assets/cyc/idle.webp?v=1'};
const wbOf=f=>f%25===0?WB[(f/25-1)%WB.length]:null;
// Влад 20.12 15:38 / 19:25: арт гри — боси етапів по колу, на кожному 25-му світовий; кодом (src/twart.js) — тема поверху: перефарбування, сяйво, частинки, срібна рамка на 10-х
function bossOf(f){const w=wbOf(f),L=LNG()==='en'?1:LNG()==='ru'?2:0,b=w?null:REGIONS[(f-1)%REGIONS.length].boss,img=w?WBI[w]:IMG(b[1]);return{n:w?WBN[w][L]:T(b[0]),img,wb:!!w,svg:k=>TWA.boss(f,{img,k,small:k==='s'})}}
const mechOf=f=>wbOf(f)?['wind','shield','poison','rage']:f%10===0?['wind','shield','rage']:f%5===0?['wind','poison']:[['wind'],['wind','shield'],['wind','poison'],['wind','rage']][f%4];
const bossSt=(f,d)=>{const s=49+f,k=120*DQ[d].pc;return{s,k,hp:mobHp(s)*8*k,atk:mobAtk(s)*1.4*15*DQ[d].pa}};
const ashOf=(f,d)=>Math.ceil(Math.ceil(f/5)*DQ[d].ra),ptsOf=(f,d)=>10*(f+DQ[d].sh);
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let I=null,sel=0,selD='e',root=null,poll=0,F=null,raf=0,off=0,msgT='';
const css=`#twr{position:fixed;inset:0;z-index:19;background:#0e0c10f7;color:var(--text);overflow:auto;-webkit-overflow-scrolling:touch;font-size:14px}
#twr .tw-w{max-width:560px;margin:0 auto;padding:12px 12px 40px}#twr h2{margin:0;font-size:19px}#twr .tw-hd{display:flex;justify-content:space-between;align-items:center;gap:8px;position:sticky;top:0;background:#0e0c10;padding:6px 0 8px;z-index:2}
#twr .tw-x{background:var(--panel2);border:1px solid var(--line);color:var(--text);border-radius:10px;padding:6px 12px;font-size:15px}
#twr .tw-c{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px;margin-top:10px}#twr .tw-c h3{margin:0 0 8px;font-size:15px}
#twr .tw-m{color:var(--mut);font-size:12.5px;line-height:1.4}#twr .tw-row{display:flex;gap:8px;align-items:center}#twr .tw-sp{justify-content:space-between}
#twr .tw-b{background:var(--panel2);border:1px solid var(--line);color:var(--text);border-radius:10px;padding:10px 12px;font-size:14px;font-weight:700}
#twr .tw-b.p{background:var(--acc);border-color:#e0805f}#twr .tw-b:disabled{opacity:.45}#twr .tw-b.on{outline:2px solid var(--gold)}
#twr .tw-hero{position:relative;height:250px;border-radius:16px;overflow:hidden;margin-top:6px;border:1px solid #c96a3a66;box-shadow:0 0 18px #e0703a33,0 6px 16px #000a;background:radial-gradient(circle at 50% 90%,#2a1a16,#0b090d 70%)}
#twr .tw-hn{position:absolute;left:0;right:0;bottom:0;padding:28px 12px 10px;text-align:center;background:linear-gradient(180deg,transparent,#0b090de6 55%);pointer-events:none}
#twr .tw-hn b{display:block;font-size:19px;color:#ffd9b0;text-shadow:0 2px 6px #000,0 0 14px #e0703a55}#twr .tw-pill{display:inline-block;margin-top:5px;font-size:12px;color:#f0e2c8;padding:2px 10px;border-radius:999px;background:#4a221699;border:1px solid #e0904a55}
#twr .tw-st{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 0 0}#twr .tw-st div{display:flex;flex-direction:column;align-items:center;padding:8px 4px 7px;border-radius:14px;background:linear-gradient(180deg,#2a1d14cc,#16101299);border:1px solid #c9a24a44}
#twr .tw-st span{font-size:18px;line-height:1}#twr .tw-st b{font-size:15px;color:#f3d79a;margin-top:3px}#twr .tw-st small{font-size:10.5px;color:#b8a888;text-align:center}
#twr .tw-path{position:relative;display:flex;align-items:center;overflow-x:auto;padding:16px 14px 8px;margin-top:4px;scrollbar-width:none;-webkit-mask:linear-gradient(90deg,transparent 0,#000 24px,#000 calc(100% - 24px),transparent);mask:linear-gradient(90deg,transparent 0,#000 24px,#000 calc(100% - 24px),transparent)}#twr .tw-path::-webkit-scrollbar{display:none}
#twr .tw-path button{position:relative;flex:0 0 auto;width:42px;height:42px;margin-right:18px;border-radius:50%;border:2px solid #7a4a2a;background:radial-gradient(circle,#36241a,#160f0c);color:#f0d8b8;font:inherit;font-weight:800;font-size:14px;box-shadow:0 3px 8px #000a}
#twr .tw-path button:not(:last-child)::after{content:'';position:absolute;left:100%;top:50%;width:20px;height:2px;background:repeating-linear-gradient(90deg,#7a4a2a 0 4px,transparent 4px 7px)}
#twr .tw-path button.de{border-color:#7fbf5a}#twr .tw-path button.dm{border-color:#e0b04a}#twr .tw-path button.dh{border-color:#e0484e}#twr .tw-path button.dn{border-color:#a86ae8}#twr .tw-path button.dp{border-color:#ff7a1a;box-shadow:0 0 10px #ff5a1a88,0 3px 8px #000a}#twr .tw-ds .tw-b{padding:10px 4px;font-size:12.5px}#twr .tw-path button.nw{border-style:dashed;border-color:#ffb36b}
#twr .tw-path button.act{transform:scale(1.18);color:#fff;background:radial-gradient(circle,#6a3a22,#24140e);box-shadow:0 0 0 3px #ffb36b33,0 0 16px #ff9a5a99}
#twr .tw-path button i,#twr .tw-path button u{position:absolute;right:-8px;top:-10px;font-style:normal;text-decoration:none;font-size:12px;filter:drop-shadow(0 1px 2px #000)}#twr .tw-path button u{right:auto;left:-8px}
#twr .tw-path button em{position:absolute;left:-8px;top:-10px;font-style:normal;font-size:11px}#twr .tw-path button.lk{opacity:.4;border-color:#4a3a32;background:#16100e;color:#8a7a6a;font-size:12px}#twr .tw-path button.lk::before{content:'🔒';position:absolute;right:-7px;top:-9px;font-size:11px}
#twr .tw-leg{font-size:10.5px;color:#a89a88;text-align:center;margin:0 8px 4px;line-height:1.35}#twr .tw-body{border-color:#c96a3a55;background:linear-gradient(180deg,#1c1410,#121014)}
#twr .tw-big{width:100%;height:220px;border-radius:12px;overflow:hidden;display:block;background:radial-gradient(circle at 50% 90%,#221a22,#0b090d 70%)}#twr .tw-ds{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:8px}
#twr .tw-bar{height:12px;border-radius:7px;background:#ffffff14;overflow:hidden;margin-top:4px}#twr .tw-bar>i{display:block;height:100%;background:var(--red);transition:width .2s}
#twr .tw-bar.g>i{background:var(--green)}#twr .tw-bar.z>i{background:var(--gold)}
#twr .tw-hit{width:100%;min-height:68px;font-size:21px;margin-top:10px}#twr .tw-hit.r{background:var(--acc);border-color:#e0805f}
#twr .tw-sk{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:8px}#twr .tw-sk .tw-b{text-align:left;font-size:13px;position:relative;overflow:hidden}#twr .tw-sk small{display:block;font-weight:400;color:var(--mut);font-size:11.5px}
#twr .tw-fw{padding-bottom:16px}#twr .tw-fw .tw-hd{padding:4px 0 6px}#twr .tw-fw .tw-c{padding:10px;margin-top:6px}#twr .tw-fw .tw-big{height:clamp(140px,30vh,240px)}#twr .tw-fw .twa-bx>img{object-fit:contain} /* бос видно повністю (Влад 20:47) */
#twr .tw-fw .tw-ev{min-height:18px;margin-top:4px;font-size:13px}#twr .tw-two{margin-top:4px}#twr .tw-two>div+div{margin-top:2px}
#twr .tw-fw .tw-hit{min-height:56px;font-size:19px;margin-top:8px}#twr .tw-fw .tw-sk{grid-template-columns:repeat(4,1fr);gap:5px;margin-top:6px}
#twr .tw-fw .tw-sk .tw-b{flex-direction:column;align-items:center;text-align:center;gap:3px;padding:6px 3px}#twr .tw-fw .tw-sk .tw-b b{font-size:11.5px;line-height:1.15;min-height:2.3em}#twr .tw-fw .tw-sk small{font-size:10.5px}#twr .tw-fw .tw-sk .tw-ic{width:40px;height:40px}
#twr .tw-sk .hot{outline:2px solid var(--gold)}#twr .tw-ic{width:44px;height:44px;flex:none;border-radius:50%;filter:drop-shadow(0 2px 4px #000a)}#twr .tw-sk .tw-b{display:flex;align-items:center;gap:8px;padding:6px 8px}#twr .tw-sk .tw-b b{display:block;font-size:13px}#twr .tw-b:disabled .tw-ic{filter:grayscale(.6)}#twr .tw-hit{display:flex;align-items:center;justify-content:center;gap:10px}#twr .tw-hit .tw-ic{width:52px;height:52px}#twr .tw-ev{min-height:20px;font-weight:800;text-align:center;margin-top:6px}
#twr .tw-mem{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid #ffffff0d;font-size:13px}#twr .tw-err{color:var(--red);font-size:13px;margin-top:8px;min-height:1em}
#twr .tw-wind{animation:twp .5s infinite alternate}@keyframes twp{from{filter:none}to{filter:drop-shadow(0 0 14px #e0484e) brightness(1.2)}}
#twr .tw-g{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#twr .tw-g span{background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:4px 8px;font-size:13px}`;
function api2(a,args){return (a==='twPeek'?chatApi(a,args):api(a,args).then(r=>r.out)).then(o=>{if(o&&o.now)off=o.now-Date.now();return o}) /* twPeek — без стану гри: відповідь без view, тож через chatApi */.catch(e=>{const c=String(e&&e.message||e);msgT=TX.uk['e_'+c]!=null?X('e_'+c):c;draw();throw e})}
function close(){clearInterval(poll);poll=0;cancelAnimationFrame(raf);F=null;if(root)root.remove();root=null;document.removeEventListener('keydown',onKey);try{if(typeof sync==='function')sync(true)}catch(e){}}
function open(){if(root)return;const st=document.getElementById('twr-css')||Object.assign(document.createElement('style'),{id:'twr-css',textContent:css});document.head.appendChild(st);
 root=document.createElement('div');root.id='twr';document.body.appendChild(root);document.addEventListener('keydown',onKey);
 root.addEventListener('click',onClick);load()}
function load(){return api2('twInfo').then(o=>{I=o;if(!sel||sel>Math.min(I.tw.max,I.tw.best+1))sel=Math.min(I.tw.max,I.tw.best+1);const P=I.party;if(P){sel=P.f;selD=P.d}showGot(o.got);draw();watch()}).catch(()=>{})}
function watch(){clearInterval(poll);poll=0;if(!I||!I.party)return;poll=setInterval(peek,F?2000:3000)} /* 3 с у лобі: сервер дає 4 с відліку перед боєм */
function peek(){if(!I||!I.party||document.hidden)return; /* 21.12 критики: прихована вкладка не навантажує сервер */const args={id:I.party.id};if(F&&!F.done)args.dmg=Math.round(F.S.dmg);
 api2('twPeek',args).then(o=>{if(!root)return;if(o.st==='gone'){I.party=null;F=null;watch();load();return}const P=o.party,was=I.party;I.party=P;
  if(F){F.mates=P.members;if(!F.done&&P.st==='open'&&P.last&&P.last.run===F.run)return finish(); /* загін уже переміг — здаю свій бій */if(F.done&&P.st==='open'&&P.last&&P.last.run===F.run){const run=F.run;F=null;clearInterval(poll);api2('twInfo').then(x=>{I=x;showRes(run,x.got)}).catch(()=>{});return}}
  else if(P.st==='fight'&&P.fight&&P.fight.P&&(!was||was.st!=='fight'||!F))startFight(P);
  else if(!F){sel=P.f;selD=P.d;draw()}}).catch(()=>{})}
function showGot(got){if(!got||!got.length||F)return;const g=got[got.length-1],L=I.party&&I.party.last&&I.party.last.f===g.f?I.party.last:null;resView={L:L||{f:g.f,d:g.d,win:g.win,sum:0,hp:0,dm:{}},got:g}} // нагорода, забрана пізніше (напр. загін здав бій без мене)
let resView=null;
function showRes(run,got){const P=I.party,L=P&&P.last;const mine=(got||[]).find(x=>x.f===(L&&L.f))||null;resView={L,got:mine};draw();watch()}
function onKey(e){if(F&&!F.done&&(e.code==='Space'||e.key===' ')){e.preventDefault();tap('h')}}
function onClick(e){const b=e.target.closest('[data-tw]');if(!b||b.disabled)return;const a=b.dataset.tw,v=b.dataset.v;msgT='';
 if(a==='x')return close();
 if(a==='f'){sel=+v;const c=I.tw.c[sel];if(c)selD=c;if(I.party&&I.party.lead&&I.party.st==='open')return api2('twSet',{id:I.party.id,f:sel,d:selD}).then(o=>{I=o;draw()}).catch(()=>{});return draw()}
 if(a==='d'){selD=v;if(I.party&&I.party.lead&&I.party.st==='open')return api2('twSet',{id:I.party.id,f:sel,d:selD}).then(o=>{I=o;draw()}).catch(()=>{});return draw()}
 if(a==='mk')return api2('twMake',{f:sel,d:selD}).then(o=>{I=o;draw();watch()}).catch(()=>{});
 if(a==='join')return api2('twJoin',{id:+v}).then(o=>{I=o;if(I.party){sel=I.party.f;selD=I.party.d}draw();watch()}).catch(()=>{});
 if(a==='leave')return api2('twLeave',{id:I.party&&I.party.id}).then(o=>{I=o;draw();watch()}).catch(()=>{});
 if(a==='rdy')return api2('twReady',{id:I.party.id,on:v==='1'}).then(o=>{I=o;draw()}).catch(()=>{});
 if(a==='go')return api2('twStart',{id:I.party.id}).then(o=>{I=o;if(I.party&&I.party.st==='fight')startFight(I.party);else draw()}).catch(()=>{});
 if(a==='sk')return tap(v);
 if(a==='back'){resView=null;const P=I.party,L=P&&P.last;if(P&&P.lead&&P.st==='open'&&L&&L.win&&L.f===P.f&&P.f<I.tw.max){sel=P.f+1;selD=I.tw.c[sel]||P.d;return api2('twSet',{id:P.id,f:sel,d:selD}).then(o=>{I=o;draw()}).catch(()=>load())}return load()} // після перемоги лідер одразу стоїть на наступному поверсі
}
const DN=d=>X('d_'+d);
function draw(){if(!root)return;if(F)return drawFight(true);
 const tw=I&&I.tw;if(!tw){root.innerHTML=`<div class="tw-w"><div class="tw-hd"><h2>🗼 ${X('t')}</h2><button class="tw-x" data-tw="x">✕</button></div><div class="tw-err">${E(msgT)}</div></div>`;return}
 let h=`<div class="tw-w"><div class="tw-hd"><h2>🗼 ${X('t')}</h2><button class="tw-x" data-tw="x">✕</button></div>`;
 if(resView){const L=resView.L,g=resView.got;
  h+=`<div class="tw-c"><h3>${L&&L.win?'🏆 '+X('win'):'💀 '+X('lose')} · ${X('fl',{n:L?L.f:'?'})} · ${L?DN(L.d):''}</h3><p class="tw-m">${L&&L.hp?X('res_dm',{s:fmt(L.sum),h:fmt(L.hp)}):''}</p>`;
  if(L&&I.party)h+=I.party.members.map(m=>`<div class="tw-mem"><span>${E(m.name)}</span><b>${L.dm[m.id]>=0?fmt(L.dm[m.id]):'—'}</b></div>`).join('');
  if(g&&g.win){h+=`<h3 style="margin-top:10px">${X('got')}</h3><div class="rtiles">${Object.entries(g.g).filter(([k])=>k!=='first'&&k!=='noSc').map(([k,v])=>rTile(k==='pts'?'🏆':k==='gems'?'<img class="ric" src="assets/gems/a1.webp?v=1" alt="">':RICx(/^mat\d$/.test(k)?'m'+(+k[3]+1):k),'+'+fmt(v))).join('')}</div>${g.g.noSc?`<p class="tw-m">${X('nosc')}</p>`:''}`}
  h+=`<button class="tw-b p" style="width:100%;margin-top:10px" data-tw="back">${X('back')}</button></div></div>`;root.innerHTML=h;return}
 if(!tw.open){h+=`<div class="tw-c">${X('lvl',{n:tw.lvl})}</div></div>`;root.innerHTML=h;return}
 const P=I.party,can=!P||(P.lead&&P.st==='open'),B=bossOf(sel),S=bossSt(sel,selD),c=tw.c[sel],scf=tw.scf||[];
 h+=`<div class="tw-hero">${B.svg('b')}<div class="tw-hn"><b>${E(B.n)}</b><span class="tw-pill">${X('fl',{n:sel})} · ${X('st',{s:S.s,k:String(S.k).replace('.',LNG()==='en'?'.':',')})}</span></div></div>`;
 h+=`<div class="tw-st"><div><span>🗼</span><b>${tw.best}</b><small>${X('best')}</small></div><div><span>🏆</span><b>${fmt(tw.pts)}</b><small>${X('pts')}</small></div><div><span>📜</span><b>${scf.length}</b><small>${X('scn')}</small></div></div>`;
 const top=Math.min(tw.max,tw.best+1);let pa='';
 for(let f=1;f<=top;f++){const d=tw.c[f];pa+=`<button data-tw="f" data-v="${f}" class="${f===sel?'act':''} ${d?'d'+d:'nw'}"><b>${f}</b>${f%5===0&&!scf.includes(f)?'<i>📜</i>':''}${!d?'<em>✨</em>':''}</button>`}
 for(let k=1;k<=2&&top+k<=tw.max;k++)pa+=`<button class="lk" disabled><b>${top+k}</b></button>`;
 h+=`<div class="tw-path" id="tw-path">${pa}</div><div class="tw-leg">${X('leg')}</div>`;
 h+=`<div class="tw-c tw-body"><div class="tw-ds" style="margin-top:0">${['e','m','h','n','p'].map(d=>`<button class="tw-b ${d===selD?'on':''}" data-tw="d" data-v="${d}" ${!can||(c&&c!==d)?'disabled':''}>${DN(d)}</button>`).join('')}</div>
  ${c?`<p class="tw-m">${X('lock',{d:DN(c)})}</p>`:''}
  <p class="tw-m">${X('hp')} ${fmt(S.hp)} · ${X('atk')} ${fmt(S.atk)}</p>
  <p class="tw-m"><b>${X('mech')}:</b><br>${mechOf(sel).map(m=>X('m_'+m)).join('<br>')}</p>
  <p class="tw-m">${c?X('farm'):`<b>${X('first')}:</b> ${X('ash')} +${ashOf(sel,selD)} · +${ptsOf(sel,selD)} ${X('pt')}`}${sel%5===0?'<br>'+(scf.includes(sel)?X('sc_got'):X('sc',{p:DQ[selD].sc})):''}</p>
  ${!P?`<button class="tw-b p" style="width:100%;margin-top:6px" data-tw="mk">${X('mk')} · ${X('mk_h',{f:sel,d:DN(selD)})}</button>`:''}</div>`;
 if(P){h+=`<div class="tw-c"><h3>${X('party')} · ${X('fl',{n:P.f})} · ${DN(P.d)}</h3>`+P.members.map(m=>`<div class="tw-mem"><span>${m.id===P.leader?'👑 ':''}${PETI[m.pet]?PETI[m.pet]+' ':''}${E(m.name)}${m.id!==P.leader?` <small class="tw-m" style="color:${(P.ready||[]).includes(m.id)?'var(--green)':'var(--mut)'}">· ${(P.ready||[]).includes(m.id)?'✅ '+X('r_on'):'⏳ '+X('r_off')}</small>`:''}${m.ok===false?`<small class="tw-m" style="display:block;color:var(--red)">🔒 ${m.cd&&m.cd!==P.d?X('m_ld',{d:DN(m.cd)}):X('m_lf')}</small>`:''}</span><span class="tw-m">${m.best!=null?(m.ok===false?'':'✅ ')+X('m_fl',{n:m.best}):''}${m.lvl?' · Lv '+m.lvl:''}</span></div>`).join('')+(P.members.length===1&&P.lead?`<p class="tw-m">${X('alone')}</p>`:''); /* 20.12 21:00: найвищий поверх кожного й чому закрито */
  if(P.last&&(P.last.win||P.last.sum>0))h+=`<p class="tw-m">${X(P.last.win?'last_w':'last_l',{f:P.last.f,s:fmt(P.last.sum),h:fmt(P.last.hp)})}</p>`;
  {const mn=P.min||3,nr=P.members.filter(m=>m.id!==P.leader&&!(P.ready||[]).includes(m.id)),can=P.members.length>=mn&&!nr.length;
   if(P.members.length<mn)h+=`<p class="tw-m" style="color:var(--gold)">${X('need',{a:mn,b:5,n:P.members.length})}</p>`;else if(nr.length)h+=`<p class="tw-m" style="color:var(--gold)">${X('waitr',{w:nr.map(m=>E(m.name)).join(', ')})}</p>`;
   if(!P.lead){const me=meId(),on=(P.ready||[]).includes(me);h+=`<button class="tw-b ${on?'':'p'}" style="width:100%;margin-top:8px" data-tw="rdy" data-v="${on?0:1}">${X(on?'unrdy':'rdy')}</button>`}
   P._can=can} /* 20.12 21:05 (Влад): загін 3–5 і кнопка «Готовий» перед стартом */
  h+=P.lead?`<p class="tw-m">${X('pick')}</p><div class="tw-row" style="margin-top:8px"><button class="tw-b p" style="flex:1" data-tw="go" ${P._can?'':'disabled'}>${X('go')}</button><button class="tw-b" data-tw="leave">${X('leave')}</button></div>`:`<p class="tw-m">${X('wait')}</p><button class="tw-b" data-tw="leave">${X('leave')}</button>`;
  h+=`</div>`}
 if(!P){const O=I.open||[];h+=`<div class="tw-c"><h3>${X('open')}</h3>${O.length?O.map(p=>`<div class="tw-mem"><span>${E(p.leader)} · ${X('fl',{n:p.f})} · ${DN(p.d)} · ${p.n}/5</span><button class="tw-b" data-tw="join" data-v="${p.id}">${X('join')}</button></div>`).join(''):`<p class="tw-m">${X('none')}</p>`}</div>`}
 {const H=I.hist||[],tm=a=>{const x=new Date(a);return String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0')}; /* 20.12 21:01: історія, як «Останні походи» Печери Циклопа */
  h+=`<div class="tw-c"><h3>${X('hist')}</h3>${H.length?H.map(x=>`<div class="tw-mem" style="display:block"><div style="display:flex;justify-content:space-between;gap:8px"><b>${x.win?'✅':'💀'} ${X('fl',{n:x.f})} · ${DN(x.d)}</b><span class="tw-m">${tm(x.at)}</span></div><div class="tw-m">${x.res.map(r=>(r.me?'⭐ ':'')+E(r.name)+' '+fmt(r.dmg)).join(' · ')}</div></div>`).join(''):`<p class="tw-m">${X('h_none')}</p>`}</div>`}
 h+=`<div class="tw-err">${E(msgT)}</div></div>`;root.innerHTML=h;const pt=root.querySelector('#tw-path'),ac=pt&&pt.querySelector('.act');if(ac)pt.scrollLeft=ac.offsetLeft-pt.clientWidth/2+21}
// ---------- бій ----------
function startFight(P){const fi=P.fight;F={run:P.run,at:fi.at,f:fi.f,d:fi.d,hp:fi.hp,P:fi.P,seed:fi.seed,lim:fi.lim,grace:fi.grace,inp:[],S:twSim(fi.P,[],fi.seed,0),mates:P.members,done:false,shown:0,evs:[]};
 resView=null;draw();clearInterval(poll);poll=setInterval(peek,2000);loop()}
const ft=()=>Math.max(0,Math.min(F.lim,(Date.now()+off-F.at)/1000));
function loop(){if(!F||F.done)return;F.S=twSim(F.P,F.inp,F.seed,ft());const S=F.S;
 for(;F.shown<S.ev.length;F.shown++){const e=S.ev[F.shown];F.evs.unshift(e);F.evs=F.evs.slice(0,4)}
 const left=F.hp-S.dmg-mateDmg();if(left<=0||S.dead||ft()>=F.lim)return finish();
 drawFight();raf=requestAnimationFrame(()=>setTimeout(loop,90))}
const mateDmg=()=>(F.mates||[]).filter(m=>m.fin&&m.id!==(I.party&&meId())).reduce( /* 21.12 критики: лише здана й переграна сервером шкода */(s,m)=>s+(m.dmg||0),0);
const meId=()=>I&&I.party?I.party.me:0;
function tap(k){if(!F||F.done||F.S.dead||Date.now()+off<F.at)return;const t=Math.ceil(ft()*10)/10;if(k==='h'&&ft()-F.S.hitAt<0.9)return;const z=F.inp[F.inp.length-1];if(z&&z[0]===t&&z[1]===k)return; /* 21.12 критики: затиснутий пробіл */F.inp.push([t,k]);F.S=twSim(F.P,F.inp,F.seed,ft()+0.1);drawFight()}
function finish(){if(F.done)return;F.done=true;cancelAnimationFrame(raf);drawFight();
 api2('twFin',{id:I.party.id,run:F.run,inp:F.inp}).then(o=>{I=o;const P=o.party;if(P&&P.st==='open'&&P.last&&P.last.run===F.run){const run=F.run;F=null;showRes(run,o.got)}else{clearInterval(poll);poll=setInterval(peek,2000)}}).catch(()=>{F=null;load()})}
const EVT={h:['⚔','#ece6f0'],cr:['💥','#f2c14e'],bite:['🐺','#9be36b'],mv:['🗡','#f2c14e'],mvb:['🛡💥','#f2c14e'],b:['🩸','#e0484e'],wh:['🌪','#e0484e'],heal:['✚','#56c271'],blk:['🛡','#8fd0ff'],pet:['🐺×2','#9be36b'],sh:['🛡','#8fd0ff'],po:['☠','#9be36b'],ww:['⚠','#e0484e'],dead:['💀','#e0484e'],stomp:['🦶','#9be36b'],skin:['🪨','#8fd0ff'],dodge:['👻','#8fd0ff'],reb:['🔥','#f2c14e']};
function drawFight(full){if(!root||!F)return;const S=F.S,t=ft(),B=bossOf(F.f),mates=(F.mates||[]),me=S;
 const left=Math.max(0,F.hp-S.dmg-mateDmg()),hitIn=Math.max(0,1-(t-S.hitAt));
 if(full||!root.querySelector('#tw-fb')){root.innerHTML=`<div class="tw-w tw-fw"><div class="tw-hd"><h2>${X('fl',{n:F.f})} · ${DN(F.d)}</h2><span class="tw-m" id="tw-t"></span></div>
  <div class="tw-c"><div class="tw-big" id="tw-bi">${B.svg('f')}</div><div class="tw-row tw-sp" style="margin-top:6px"><b>${E(B.n)}</b><span class="tw-m" id="tw-bs"></span></div><div class="tw-m">${X('boss_hp')}</div><div class="tw-bar" id="tw-fb"><i></i></div>${(()=>{const p=F.P||{},b=[p.bite?'🐺 '+X('b_bite')+' '+Math.round(p.bite)+'%':'',p.stomp?'👁️ '+X('b_stomp')+' '+Math.round(p.stomp)+'%':'',p.dodge?'👻 '+X('b_dodge')+' '+Math.round(p.dodge)+'%':'',p.rebirth?'🔥 '+X('b_reb')+' '+Math.round(p.rebirth)+'%':'',p.red?'🗿 '+X('b_skin')+' −'+Math.round(p.red*100)+'%':''].filter(Boolean);return b.length?`<div class="tw-m" style="font-size:11.5px;margin-top:3px">${X('buf')}: ${b.join(' · ')}</div>`:''})()}
  <div class="tw-ev" id="tw-ev"></div>
  <div class="tw-two"><div><div class="tw-m">${X('you')} · ${X('hp')}</div><div class="tw-bar g" id="tw-mh"><i></i></div></div><div><div class="tw-m">${X('za')}</div><div class="tw-bar z" id="tw-mz"><i></i></div></div></div>
  <button class="tw-b tw-hit" id="tw-hit" data-tw="sk" data-v="h"><img class="tw-ic" src="assets/tw/sk_h.webp?v=1" alt=""><span id="tw-hl"></span></button><div class="tw-sk" id="tw-sk"></div></div>
  <div class="tw-c" id="tw-pt"></div><div class="tw-err">${E(msgT)}</div></div>`;root.scrollTop=0} /* бій завжди відкривається згори (Влад 20.12 20:37) */
 const q=s=>root.querySelector(s);q('#tw-t').textContent=Date.now()+off<F.at?`⏳ ${Math.ceil((F.at-Date.now()-off)/1000)}`:`${t.toFixed(1)} / ${F.lim} с`; /* відлік перед боєм */
 q('#tw-fb>i').style.width=(left/F.hp*100).toFixed(1)+'%';q('#tw-bs').textContent=[fmt(left),S.w>0?X('ww'):'',S.sh>0?X('shd'):'',S.po>0?X('pois'):''].filter(Boolean).join(' · ');
 {const hn=S.hits||0;if(hn!==F.lh){F.lh=hn;F.ht=Date.now()}}q('#tw-bi').className='tw-big'+(S.w>0?' wind':'')+(S.sh>0?' sh':'')+(Date.now()-(F.ht||0)<250?' hit':'');
 q('#tw-mh>i').style.width=(me.hp/F.P.hp*100).toFixed(1)+'%';q('#tw-mz>i').style.width=me.en.toFixed(1)+'%';
 q('#tw-ev').innerHTML=F.evs.map(e=>{const x=EVT[e[1]]||['·','#fff'];return `<span style="color:${x[1]};margin:0 6px">${x[0]}${e[2]?' '+fmt(e[2]):''}</span>`}).join('');
 const hb=q('#tw-hit');hb.disabled=F.done||S.dead||hitIn>0;hb.className='tw-b tw-hit'+(hitIn>0||F.done?'':' r');q('#tw-hl').textContent=S.dead?'💀 '+X('dead'):F.done?(left<=0?X('killed'):X('waitres',{n:Math.max(0,Math.ceil(F.lim+(F.grace||8)-(Date.now()+off-F.at)/1000))})):hitIn>0?`${X('hit')} — ${hitIn.toFixed(1)} с`:X('hit_r');
 const C=TWS.cost,sk=q('#tw-sk');if(!sk.children.length)sk.innerHTML=['mv','pet','heal','blk'].map(k=>`<button class="tw-b" data-tw="sk" data-v="${k}" title="${E(X('sk_'+k+'_h'))}"><img class="tw-ic" src="assets/tw/sk_${k}.webp?v=1" alt=""><span><b>${X('sk_'+k)}</b><small></small></span></button>`).join(''); // кнопки з іконками — один раз, далі лише стан (без перемальовування картинок щокадру)
 ['mv','pet','heal','blk'].forEach((k,i)=>{const cd=Math.max(0,S.rd[k]-t),dis=F.done||S.dead||cd>0||S.en<C[k][0],hot=(k==='blk'&&S.w>0)||(k==='mv'&&S.sh>0)||(k==='heal'&&S.po>0),b=sk.children[i];
  b.disabled=dis;b.className='tw-b'+(hot?' hot':'');const tx=cd>0?cd.toFixed(1)+' с':`${C[k][0]} ${X('za')}`,sm=b.querySelector('small');if(sm.textContent!==tx)sm.textContent=tx});
 q('#tw-pt').innerHTML=`<h3>${X('party')}</h3>`+mates.map(m=>{const mine=m.id===meId();return `<div class="tw-mem"><span>${mine?'⭐ ':''}${E(m.name)}</span><b>${fmt(mine?S.dmg:m.dmg||0)}${m.fin&&!mine?' ✓':''}</b></div>`}).join('')+`<p class="tw-m">${X('hits',{n:S.hits,m:Math.floor(t)})}</p>`}
window.twOpen=open;
window.twCard=()=>{try{const g=window.__G&&window.__G(),w=I&&I.tw?I.tw:g&&g.tw,n=w?(w.best||0)+1:1; /* до відкриття башні — поверх зі стану гри, не «1» (Влад 20:58) */return `<button class="btn" style="width:100%;margin-bottom:10px;padding:12px;font-size:15px" onclick="window.twOpen&&window.twOpen()">${X('ent')}<small style="display:block;opacity:.75;font-weight:400">${X('ent_s',{n})}</small></button>`}catch(e){return''}};
})();
