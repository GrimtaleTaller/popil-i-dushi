(function(){
'use strict';
// 13.11 (баг від GameFi): годинник телефона може відставати/поспішати (яйце «ще 1 год», а сервер — «вже вилупилось»).
// Усі таймери гри рахуємо за часом сервера: view.now задає зсув, якщо різниця > 1 хв.
const __now0=Date.now.bind(Date);let SKEW=0;Date.now=()=>__now0()+SKEW;
// ---------- налаштування ----------
const API='https://grimtale.duckdns.org/functions/v1/game'; // 18.11: гра переїхала з Supabase на власний сервер (VPS)
var lastSync=0,VC=null,VH=null; // остання синхронізація; повний view і хеші його частин (дельта, 11.11)
const SYNC_MS=30000; // крок перевірки; сама синхронізація — раз на 60 с відкрита / 80+ с згорнута, і не раніше ніж через 55 с після будь-якого запиту (11.11, Влад, ліміти Supabase «А»; 10.11 було 30 с). Бій і нагороди між синхронізаціями клієнт показує сам (pend)
const $=id=>document.getElementById(id);
const Q=new URLSearchParams(location.search);
const DEV=Q.get('dev')?{key:Q.get('dev'),user:{id:Number(Q.get('uid')||1),first_name:'Tester'}}:null;
const tg=()=>window.Telegram&&window.Telegram.WebApp&&window.Telegram.WebApp.initData?window.Telegram.WebApp:null;

function fmt(n){n=Math.floor(n);if(n<1000)return String(n);const u=['','K','M','B','T','Qa','Qi','Sx'];let i=0,x=n;while(x>=1000&&i<u.length-1){x/=1000;i++}const d=x<10?2:x<100?1:0,f=10**d;return(Math.floor(x*f+1e-9)/f).toFixed(d)+u[i]} // 09.11: відкидаємо, а не округлюємо — 2208 Попелу показувало «2.21K», і Влад вносив 2210 → «не вистачає»
const fmtX=n=>Math.floor(n||0).toLocaleString('uk-UA'); // точне число (поля вводу)
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
// ---------- мова ----------
// 06.12 (Влад «Б»): + іспанська. Додаткові мови (XL) — окремі файли src/i18n_<мова>.js, вантажаться лише тим, кому треба
// (index.html до game.js або lazyLang при виборі в Профілі); основа в них — англійська.
const LANGS=['uk','en','ru','es'],XL={es:'src/i18n_es.js?v=75'},LNAME={uk:'Українська',en:'English',ru:'Русский',es:'Español'};
function detectLang(){
 try{const v=localStorage.getItem('gt_lang');if(LANGS.includes(v)&&I18N[v])return v}catch(e){}
 const w=window.Telegram&&window.Telegram.WebApp,u=w&&w.initDataUnsafe&&w.initDataUnsafe.user;
 const c=String((u&&u.language_code)||navigator.language||'').slice(0,2).toLowerCase();
 return c==='uk'?'uk':['ru','be','kk','uz','ky','tg','hy','az'].includes(c)?'ru':(XL[c]&&I18N[c])?c:'en';
}
const LOC=()=>({en:'en-GB',ru:'ru-RU',es:'es-ES'})[LANG]||'uk-UA'; // локаль дат
const latinPl=()=>LANG!=='uk'&&LANG!=='ru'; // множина як в англійській: 1 — форма [0], інше — [2]
function langErr(){const o={};if(LANG!=='uk'&&LANG!=='ru')Object.assign(o,I18N.en.err);return Object.assign(o,L.err)} // es.err успадковує en.err прототипом — Object.assign їх не бачить
let LANG=detectLang(),L=I18N[LANG];
function T(k,o){let s=L.t[k]!=null?L.t[k]:(I18N.uk.t[k]!=null?I18N.uk.t[k]:k);if(o)s=s.replace(/\{(\w+)\}/g,(m,x)=>o[x]==null?m:(typeof o[x]==='number'&&!Number.isInteger(o[x])?fmtN(o[x]):o[x]));return s}
// 14.11 (Хасан: «+29.5999999999998%»): дробові числа в текстах — не більше 2 знаків після коми
function fmtN(v){return String(Math.round(v*100)/100)}
// emoji в іменах без FE0F (напр. 1⃣, 👁 з Telegram) на Android показуються квадратиками — додаємо селектор емодзі-вигляду
let EMO_RE=null;try{EMO_RE=new RegExp('(?<!\\u200D)(?![\\u00A9\\u00AE\\u2122])(\\p{Extended_Pictographic})(?![\\uFE0F\\u200D\\u{1F3FB}-\\u{1F3FF}])','gu')}catch(e){}
const emoFix=s=>{s=s.replace(/([0-9#*])⃣/g,'$1️⃣');return EMO_RE?s.replace(EMO_RE,'$1️'):s};
const esc0=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); // без emoFix — для полів вводу
const esc=s=>emoFix(String(s)).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---------- дані (лише для показу) ----------
const REGIONS=[
 {n:'Гнилий ліс',img:'bg1',mobs:[['Щур-трупоїд','rat'],['Сірий вовк','wolf'],['Отруйний павук','spider'],['Лісовий упир','ghoul']],boss:['Старий Гнилокорінь','boss1']},
 {n:'Склепи забутих',img:'bg2',mobs:[['Кажан-кровопивця','bat'],['Скелет-вартовий','skel'],['Блукаючий дух','ghost'],['Гробокоп','digger']],boss:['Король кісток','boss2']},
 {n:'Багряні болота',img:'bg3',mobs:[['Болотяна гадюка','viper'],['Скорпіон трясовини','scorp'],['Багнистий троль','troll'],['Відьма боліт','witch']],boss:['Мати Трясовини','boss3']},
 {n:'Попелясті шпилі',img:'bg4',mobs:[['Вогняний біс','imp'],['Кам’яний голем','golem'],['Вампір-лорд','vamp'],['Демон-мисливець','dhunt']],boss:['Попелястий дракон','boss4']},
 {n:'Крижаний перевал',img:'bg5',mobs:[['Йєті-людожер','yeti'],['Крижана гарпія','harpy'],['Замерзлий лицар','fknight'],['Морозний дух','frost']],boss:['Королева Інею','boss5']},
 {n:'Потоплене місто',img:'bg6',mobs:[['Утопленик','drowned'],['Сирена','siren'],['Краб-велетень','crab'],['Рибоголовий жрець','fishpr']],boss:['Левіафан Глибин','boss6']},
 {n:'Палац Кривих Дзеркал',img:'bg7',mobs:[['Порцелянова лялька','doll'],['Дзеркальний двійник','mirror'],['Скажений блазень','jester'],['Кам’яна горгулья','garg']],boss:['Королева Дзеркал','boss7']},
 {n:'Безодня Душ',img:'bg8',mobs:[['Пожирач душ','devour'],['Тіньовий лицар','sknight'],['Безликий','faceless'],['Вартовий Безодні','warden']],boss:['Володар Попелу','boss8']}
];
const IMG=k=>'assets/'+k+'.webp';
const ROMAN=['','II','III','IV','V','VI','VII','VIII','IX','X'];
const SLOTS=['weapon','helmet','armor','boots','ring','amulet'];
const SVG_SWORD='<svg class="svi" viewBox="0 0 32 32"><g transform="rotate(45 16 16) translate(16 16) scale(1.22) translate(-16 -16)"><path d="M13.6 19V5.5L16 1.8l2.4 3.7V19z" fill="#9aa4b0" stroke="#2b2f36" stroke-width="1.2" stroke-linejoin="round"/><path d="M16 2.5V19h-2.4V5.5z" fill="#c9d0d8"/><rect x="9" y="19" width="14" height="3.2" rx="1.3" fill="#b98a3e" stroke="#2b2f36" stroke-width="1.1"/><rect x="14.6" y="22.2" width="2.8" height="5.3" fill="#6b4a2a" stroke="#2b2f36" stroke-width="1"/><circle cx="16" cy="29" r="1.9" fill="#b98a3e" stroke="#2b2f36" stroke-width="1"/></g></svg>',SVG_BOOTS='<svg class="svi" viewBox="0 0 32 32"><path d="M9 3.5h10V18l7.5 3.6c1.6.8 2.5 2.2 2.5 3.9V28.5H5.5V22L9 19z" fill="#9aa4b0" stroke="#2b2f36" stroke-width="1.4" stroke-linejoin="round"/><path d="M9.6 4.2H14V27.8H6.2V22.3l3.4-2.9z" fill="#c9d0d8"/><path d="M9 9h10M9 14h10M5.5 25h23.5" stroke="#2b2f36" stroke-width="1.2" opacity=".6" fill="none"/></svg>',SVG_RING='<svg class="svi" viewBox="0 0 32 32"><circle cx="16" cy="19" r="9" fill="none" stroke="#2b2f36" stroke-width="6"/><circle cx="16" cy="19" r="9" fill="none" stroke="#b98a3e" stroke-width="3.6"/><path d="M11.5 18.5a5 5 0 0 1 3-4" fill="none" stroke="#f0d08a" stroke-width="1.4" stroke-linecap="round"/><path d="M16 2.5l4.5 4.5L16 11.5 11.5 7z" fill="#d4475a" stroke="#2b2f36" stroke-width="1.3" stroke-linejoin="round"/><path d="M16 3.5v7L12.5 7z" fill="#f08a98"/></svg>',SVG_AMULET='<svg class="svi" viewBox="0 0 32 32"><path d="M6 3.5c0 7 4 12 10 13.5C22 15.5 26 10.5 26 3.5" fill="none" stroke="#2b2f36" stroke-width="3.4" stroke-linecap="round"/><path d="M6 3.5c0 7 4 12 10 13.5C22 15.5 26 10.5 26 3.5" fill="none" stroke="#b98a3e" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2 1.6"/><circle cx="16" cy="22.5" r="7" fill="#b98a3e" stroke="#2b2f36" stroke-width="1.4"/><circle cx="16" cy="22.5" r="4" fill="#3f8f8a" stroke="#2b2f36" stroke-width="1.1"/><circle cx="14.6" cy="21.1" r="1.3" fill="#a8e0d8"/></svg>';
const SVG_HELM='<svg class="svi" viewBox="0 0 32 32"><path d="M16 2.5c-6.8 0-11 5-11 11.5V27c0 1.3 1 2.3 2.3 2.3h17.4c1.3 0 2.3-1 2.3-2.3V14C27 7.5 22.8 2.5 16 2.5z" fill="#9aa4b0" stroke="#2b2f36" stroke-width="1.4"/><path d="M16 3.2C10 3.2 6.3 7.6 6.3 13.5V27c0 .7.6 1.2 1.2 1.2H16z" fill="#c9d0d8"/><path d="M16 3v26" stroke="#2b2f36" stroke-width="1.2" opacity=".55"/><rect x="7.5" y="13" width="17" height="3" rx="1" fill="#16181d"/><path d="M14.6 16v8.5h2.8V16" fill="#16181d"/><g fill="#16181d"><circle cx="10.5" cy="21" r=".9"/><circle cx="10.5" cy="24" r=".9"/><circle cx="21.5" cy="21" r=".9"/><circle cx="21.5" cy="24" r=".9"/></g></svg>',SVG_ARM='<svg class="svi" viewBox="0 0 32 32"><path d="M9.5 3 4 5.5 2.5 12l3.5 1.5V27c0 1.3 1 2.3 2.3 2.3h15.4c1.3 0 2.3-1 2.3-2.3V13.5l3.5-1.5L28 5.5 22.5 3c-1 2.6-3.6 4.2-6.5 4.2S10.5 5.6 9.5 3z" fill="#9aa4b0" stroke="#2b2f36" stroke-width="1.4" stroke-linejoin="round"/><path d="M16 7.6c-2.7 0-5.1-1.3-6.3-3.6L5 6.1 3.9 11.4l3.4 1.4V27c0 .7.5 1.2 1.2 1.2H16z" fill="#c9d0d8"/><path d="M16 7.5V29M7 15c3 1.6 6 2.3 9 2.3s6-.7 9-2.3M7 21.5c3 1.4 6 2 9 2s6-.6 9-2" fill="none" stroke="#2b2f36" stroke-width="1.2" opacity=".6"/></svg>';
const SLOTIMG=k=>`<img class="svi sic" src="assets/items/slot_${k}.webp" alt="">`; // значки слотів — намальовані (03.11)
const SLOT={
 weapon:{n:'Зброя',ic:SLOTIMG('weapon'),names:['Іржавий меч','Кістяна сокира','Чорний клинок','Булава ката','Серп жнеця']},
 helmet:{n:'Шолом',ic:SLOTIMG('helmet'),names:['Шолом вартового','Залізний капюшон','Рогатий шолом','Корона з кісток']},
 armor:{n:'Обладунок',ic:SLOTIMG('armor'),names:['Шкіряна куртка','Кольчуга','Латний нагрудник','Мантія попелу']},
 boots:{n:'Чоботи',ic:SLOTIMG('boots'),names:['Стоптані чоботи','Поножі мисливця','Сталеві чоботи','Чоботи тіні']},
 ring:{n:'Перстень',ic:SLOTIMG('ring'),names:['Мідний перстень','Перстень крові','Перстень вовка','Печатка мертвих']},
 amulet:{n:'Амулет',ic:SLOTIMG('amulet'),names:['Амулет з ікла','Оберіг відьми','Око безодні','Серце попелу']}
};
const RAR=[{n:'Звичайний',c:'#a3abb5',m:1},{n:'Незвичайний',c:'#56c271',m:1.5},{n:'Рідкісний',c:'#4f93f2',m:2.2},{n:'Епічний',c:'#ad66f5',m:3.2},{n:'Легендарний',c:'#f2a33a',m:5},{n:'Міфічний',c:'#e8455a',m:9},{n:'Астральний',c:'#3fd0d4',m:83}];
const STATN={atk:'Атака',hp:'Здоров’я',def:'Захист',crit:'Крит'};
const UPG=[
 {k:'atk',n:'Сила удару',ic:'⚔️',d:'+атака',val:l=>2.16*l*Math.pow(1.06,l),cost:l=>15*Math.pow(1.15,l),max:100,pct:1},
 {k:'hp',n:'Витривалість',ic:'❤️',d:'+здоров’я',val:l=>10.8*l*Math.pow(1.06,l),cost:l=>15*Math.pow(1.15,l),max:100,pct:1},
 {k:'def',n:'Загартування',ic:'🛡️',d:'+захист',val:l=>0.864*l*Math.pow(1.06,l),cost:l=>25*Math.pow(1.16,l),max:100,pct:1},
 {k:'crit',n:'Холодний розрахунок',ic:'🎯',d:'+0,5% шанс криту (макс. 25%)',val:l=>0.5*Math.min(l,50),cost:l=>40*Math.pow(1.22,l),max:50}
];
const WAVES=10,BOSS_TIME=30,INV_MAX=40;
const mobHp=s=>30.25*(s<=50?Math.pow(1.25,s-1):Math.pow(1.25,49)*Math.pow(1.18,Math.min(s,80)-50)*Math.pow(1.22,Math.max(0,s-80))),mobAtk=s=>4.84*Math.pow(1.22,s-1),mobGold=s=>4*Math.pow(1.17,s-1),mobXp=s=>V&&V.xp?V.xp.mob:6*Math.pow(1.07,s-1);
const xpNeed=l=>V&&V.xp?V.xp.need:Math.floor(3300*Math.pow(1.12,l-1)); // точні значення дає сервер
function region(s){const i=Math.floor((s-1)/10);return{r:REGIONS[i%REGIONS.length],tier:Math.floor(i/REGIONS.length)}}
const itemName=it=>SLOT[it.slot].names[Math.min(it.nm,SLOT[it.slot].names.length-1)];
const sellPrice=it=>Math.max(1,Math.round(mobGold(it.il)*2*Math.pow(Math.min(14,RAR[it.r].m),1.5)));

// ---------- стан ----------
let G=null,H=null,V=null;     // стан із сервера, характеристики героя, решта view
let pend={gold:0,xp:0,kills:0}; // візуальні нарахування між синхронізаціями (лише показ)
let busy=false;

// ---------- мережа ----------
// 13.11 (Влад): відбиток пристрою для пошуку мультиакаунтів — сервер зберігає лише його HMAC (без самих даних)
let devFpS=null;
function devFp(){if(devFpS!==null)return devFpS;let c='';
 try{const cv=document.createElement('canvas');cv.width=220;cv.height=40;const x=cv.getContext('2d');x.textBaseline='top';x.font='16px Arial';x.fillStyle='#f60';x.fillRect(100,1,62,20);x.fillStyle='#069';x.fillText('Grimtale ⚔️ 13.11',2,15);x.fillStyle='rgba(102,204,0,0.7)';x.fillText('Grimtale ⚔️ 13.11',4,17);const d=cv.toDataURL();let h=0;for(let i=0;i<d.length;i++)h=(h*31+d.charCodeAt(i))|0;c=(h>>>0).toString(36)}catch(e){}
 const w=tg(),sc=window.screen||{},n=navigator;let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
 devFpS=[w&&w.platform||'',(sc.width||0)+'x'+(sc.height||0),window.devicePixelRatio||1,tz,n.language||'',n.hardwareConcurrency||0,n.deviceMemory||0,n.maxTouchPoints||0,c].join('|');return devFpS}
// 14.11: сесія (id відкриття сторінки, версія, кількість дотиків)
const SS={i:Math.random().toString(36).slice(2,10)+Date.now().toString(36),t:0,a:0}; // t — кліки (для перевірок), a — будь-яка дія гравця (AFK)
addEventListener('click',e=>{if(e.isTrusted)SS.t++},{capture:true,passive:true});
// 14.11 (критик): дотик по порожньому місцю на iOS не дає click, прокрутка теж — рахуємо будь-яку дію
for(const ev of ['pointerdown','keydown','wheel','touchmove'])addEventListener(ev,e=>{if(e.isTrusted){SS.a++;afkWake()}},{capture:true,passive:true});
// 14.11 (Влад «А»): 15 хв без дотиків — сервер рахує фарм як офлайн; плашка 💤, перший дотик одразу повідомляє сервер
let afkLoc=0,afkAgain=0; // 14.11 (критик): після дотику плашку ховаємо локально, V не чіпаємо (він — база дельти екрана)
const afkLv=()=>V&&V.afk&&!afkLoc?V.afk:0;
function afkPill(){let el=document.getElementById('afkP');const on=!!afkLv();if(!on){if(el)el.remove();return}
 if(!el){el=document.createElement('div');el.id='afkP';el.className='afkp';document.body.appendChild(el)}el.innerHTML=`💤 ${T(afkLv()>1?'afk_t2':'afk_t')}<small>${T('afk_h')}</small>`}
function afkWake(){try{if(!afkLv())return;afkLoc=1;afkPill();setTimeout(()=>{try{if(syncing)afkAgain=1;else sync(true)}catch(e){}},300)}catch(e){}} // критик 14.11: якщо запит уже летить — повторити після нього
var BOOTLT=null,T_JS=(window.performance&&performance.now)?Math.round(performance.now()):0; // 25.11: час завантаження коду гри від відкриття
var banWhy='';async function api(action,args){
 const body={action,args:args||{}};body.fp=devFp();if(BOOTLT&&Date.now()>=BOOTLT.at){delete BOOTLT.at;body.lt=BOOTLT;BOOTLT=null}body.ss={i:SS.i,v:MYV||0,t:SS.t,a:SS.a};const headers={'content-type':'application/json'};
 lastSync=Date.now();const base=VC;if(base&&VH)body.vh=VH; // дельта екрана (11.11): сервер не надсилає частини, які вже є
 const w=tg();if(w)body.initData=w.initData;else if(DEV){body.dev=DEV.user;headers['x-dev-key']=DEV.key}
 // 25.11: запит, що «завис» на поганому мобільному інтернеті, обриваємо (sync — 20 с, інші — 30 с), а не чекаємо хвилинами таймауту телефона
 const ac=typeof AbortController!=='undefined'?new AbortController():null,tmo=ac?setTimeout(()=>{try{ac.abort()}catch(e){}},action==='sync'?20000:30000):0;
 let r,j;try{r=await fetch(API,{method:'POST',headers,body:JSON.stringify(body),signal:ac?ac.signal:undefined});j=await r.json().catch(()=>({ok:false,err:'bad'}))}catch(e){throw new Error('net')}finally{clearTimeout(tmo)}
 if(!j.ok){if(j.err==='prelaunch'&&j.launch)lnchLock(j.maint?Object.assign({maint:1},j.launch):j.launch);if(j.err==='acc_banned')banWhy=j.why||'';throw new Error(j.err||'err')}
 if(j.view){if(j.vd){if(!base){VC=null;VH=null;throw new Error('net')}j.view=vmerge(base,j.view,j.vh)}VC=j.view;VH=j.vh||null}
 apply(j.view);
 return j;
}
// 13.11 (Влад): вікна з даними з сервера (рейтинги, ринок, профіль, магазин) самі оновлюються раз на 20 с, поки відкриті;
// перемальовуємо лише якщо дані змінились. Перший показ після завантаження — точка відліку.
const fAt={},fBusy={},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const liveFn={};
function live(key,load,put,ms){liveFn[tab]=()=>live(key,load,put,ms);const t=fAt[key];if(t===undefined){fAt[key]=Date.now();return}
 if(fBusy[key]||Date.now()-t<(ms||2e4)||document.visibilityState!=='visible')return;fBusy[key]=1;fAt[key]=Date.now();
 load().then(o=>{if(o&&put(o)){dirty[tab]=1;flush()}}).catch(()=>{}).finally(()=>{fBusy[key]=0})}
// збирає повний view: частини з відповіді + незмінені з попереднього (за списком хешів vh — ключі, яких немає в vh, зникли)
function vmerge(base,part,vh){const v={},s={},ps=part.s||{};
 for(const k in vh){if(k.startsWith('s.')){const sk=k.slice(2);s[sk]=sk in ps?ps[sk]:base.s?.[sk]}else if(k!=='s')v[k]=k in part?part[k]:base[k]}
 v.s=s;return v}
// плашка відліку до старту (картка 6, 08.11): час старту й «зараз» — із сервера, годинник телефона не впливає
let lnchAt=0,lnchOff=0,lnchIv=0;
function lnchTick(){const el=$('lnch');if(!el)return;const left=lnchAt-(Date.now()+lnchOff);
 if(!lnchAt||left<=0){el.hidden=true;document.body.classList.remove('haslnch');if(lnchIv){clearInterval(lnchIv);lnchIv=0}return}
 const s=Math.floor(left/1e3),d=Math.floor(s/86400),p2=x=>String(x).padStart(2,'0');
 $('lnchT').textContent=T('lnch_t')+' '+(d?d+' '+T('lnch_d')+' ':'')+p2(Math.floor(s%86400/3600))+':'+p2(Math.floor(s%3600/60))+':'+p2(s%60);
 const r=$('lnchR');if(r.dataset.l!==LANG){r.dataset.l=LANG;r.textContent=T('lnch_note');$('lnchChT').textContent=T('lnch_ch')}
 if(el.hidden){el.hidden=false;document.body.classList.add('haslnch')}}
// між скиданням прогресу й стартом (картка 1): лише заставка з таймером, гра закрита; о старті — перезавантаження
// час старту й техробіт — лише UTC для всіх мов (рішення Влада 28.12; до того — Київ/МСК/GMT)
function lnchWhen(at){const t=new Date(at),p2=x=>String(x).padStart(2,'0');
 const hm=p2(t.getUTCHours())+':'+p2(t.getUTCMinutes())+':'+p2(t.getUTCSeconds()),wd=T('wd'+t.getUTCDay());
 return LANG==='en'?wd+' '+t.getUTCDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][t.getUTCMonth()]+', '+hm+' UTC':wd+' '+p2(t.getUTCDate())+'.'+p2(t.getUTCMonth()+1)+({ru:' в ',es:' a las '}[LANG]||' о ')+hm+' UTC'}
// заставка на час скидання (10.11): як екран гри, але без жодної кнопки; смуга завантаження = частка часу, що минула від закриття гри до старту
function lnchLock(l){let e=$('lnchLock');if(!e){e=document.createElement('div');e.id='lnchLock';e.className='lnchlock';e.innerHTML='<img class="lnchv" src="assets/restart/restart.jpg?v=2" alt=""><video class="lnchv" src="assets/restart/restart.mp4?v=2" poster="assets/restart/restart.jpg?v=2" autoplay muted loop playsinline></video><div class="lnchbox"><p class="lnchprep" id="lnchLP"></p><div class="lnchbar"><i id="lnchLB"></i><b id="lnchLPc"></b></div><p id="lnchLT"></p><p class="lnchat" id="lnchLA"></p><p class="hint" id="lnchLR"></p></div><div class="lnchrun"><span id="lnchLM"></span></div>';document.body.appendChild(e);const v=e.querySelector('video');if(v){v.onerror=()=>v.remove();try{const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{})}catch(x){}}}
 const off=l.now-Date.now(),p2=x=>String(x).padStart(2,'0'),from=l.from&&l.from<l.at?l.from:l.at-33*6e4;
 const mt=!!l.maint,t0=Date.now(),rl=4e4+Math.random()*3e4; /* 18.11: технічна пауза — свої тексти й перезапуск кожні 40–70 с, щоб гра відкрилась одразу після робіт */
 $('lnchLP').textContent=T(mt?'mnt_prep':'lnch_prep');$('lnchLA').textContent=mt?'':T('lnch_at',{t:lnchWhen(l.at)});const lm=$('lnchLM');lm.innerHTML=esc0(T('lnch_marq')).replace('@GRIMTALENEWS','<a class="lnchlink" data-l="ch">@GRIMTALENEWS</a>').replace('@GRIMTALECHAT','<a class="lnchlink" data-l="chat">@GRIMTALECHAT</a>');lm.querySelectorAll('.lnchlink').forEach(a=>a.onclick=ev=>{ev.preventDefault();a.dataset.l==='ch'?openCh():openChat()});
 const tk=()=>{const nw=Date.now()+off,left=l.at-nw;if(left<=0||(mt&&Date.now()-t0>rl)){$('lnchLB').style.width='100%';$('lnchLPc').textContent='100%';clearInterval(iv);setTimeout(()=>location.reload(),Math.random()*20e3);return} /* 0–20 с розкиду, щоб усі не прийшли в ту саму секунду */const s=Math.floor(left/1e3),d=Math.floor(s/86400);
  const pc=Math.max(0,Math.min(0.99,(nw-from)/(l.at-from)));$('lnchLB').style.width=(pc*100).toFixed(2)+'%';$('lnchLPc').textContent=Math.floor(pc*100)+'%';
  $('lnchLT').textContent=(mt?T('mnt_t'):T('lnch_t'))+' '+(d?d+' '+T('lnch_d')+' ':'')+p2(Math.floor(s%86400/3600))+':'+p2(Math.floor(s%3600/60))+':'+p2(s%60);$('lnchLR').textContent=T(mt?'mnt_note':'lnch_run2')};
 if(window.__lnchIv)clearInterval(window.__lnchIv);const iv=setInterval(tk,1000);window.__lnchIv=iv;tk()}
const GAME_CH='https://t.me/GRIMTALENEWS'; // канал новин гри (картка 6)
function openCh(){const w=tg();if(w&&w.openTelegramLink)w.openTelegramLink(GAME_CH);else window.open(GAME_CH,'_blank','noopener')}
const GAME_CHAT='https://t.me/GRIMTALECHAT'; // чат гравців (08.11)
// 13.11 (Влад «А»): гравці зі startapp-посилання не мали чату з ботом — просимо дозвіл Telegram (requestWriteAccess),
// після згоди бот вітає в приватних з кнопкою «Грати» (botHello); відмовили — питаємо знову не раніше ніж за 3 дні
function askPm(){const w=tg();if(!w||!V||V.pm!==0||typeof w.requestWriteAccess!=='function')return;let last=0;try{last=+localStorage.getItem('gt_pm')||0}catch(e){}if(Date.now()-last<3*864e5)return;
 try{localStorage.setItem('gt_pm',String(Date.now()))}catch(e){}
 try{w.requestWriteAccess(ok=>{if(ok)api('botHello').then(r=>{if(r&&r.out&&r.out.sent)toast(T('pm_ok'))}).catch(()=>{})})}catch(e){}}
function openBot(){const u='https://t.me/Grimtalebot';const w=tg();if(w&&w.openTelegramLink)w.openTelegramLink(u);else window.open(u,'_blank','noopener')}
function openChat(){const w=tg();if(w&&w.openTelegramLink)w.openTelegramLink(GAME_CHAT);else window.open(GAME_CHAT,'_blank','noopener')}
function lnchSet(l){if($('lnchCh')&&!$('lnchCh').onclick){$('lnchCh').onclick=openCh;$('lnchCh').title=T('lnch_ch')}if(!l||!l.at)return;lnchAt=l.at;lnchOff=l.now-Date.now();lnchTick();if(!lnchIv&&lnchAt>Date.now()+lnchOff)lnchIv=setInterval(lnchTick,1000)}
// 23.11 (Влад «А»): дія, що понад норму дня не дає очок Жнив, — підказка «+0», щоб не здавалось, що очки загубились
function zhZero(o,n){if(!o||!n||!n.live||!n.c||!n.norm)return;for(const k in n.c){const a=o[k]||0,b=n.c[k]||0,nm=n.norm[k];if(nm&&!nm[1]&&b>a&&a>=nm[0]){setTimeout(()=>toast(T('zh_zero_t',{k:ZH_I[k]+' '+T('zh_k_'+k),n:nm[0]})),1500);return}}}
function apply(v){
 {const zo=V&&V.zh&&V.zh.live&&V.zh.c;if(zo&&v&&v.zh)zhZero(zo,v.zh)}
 if(v&&v.now){const d=v.now-__now0();SKEW=Math.abs(d)>6e4?d:0}
 V=v;G=v.s;H=v.hero;try{const dm=localStorage.getItem('gt_dismode');if(G&&(dm==='xp'||dm==='shards'))G.dismode=dm}catch(e){} // 18.12 (Влад): вибір «на уламки / на досвід» з Сумки й Кузні пам'ятаємо на пристрої
 if(v&&'cu' in v)chatU=+v.cu||0;try{wcBtnSet()}catch(e){}if(v&&'hum' in v)humF=+v.hum||0;if(v&&'cu' in v)nbSet(v.newb);if(v&&'mp' in v){MP=v.mp||null;if(MP&&!MP.prem&&MP.until>Date.now()&&!mpShown){mpShown=1;if(!NB)mpAuto(0)}}if(v&&v.pjoin)pjoinShow(v.pjoin);if(v&&v.cinv)cinvShow(v.cinv);heroPen();raceWinChk();if(!afkAgain)afkLoc=0;afkPill();wdChip(v.usd);giftShow(v.gmsg);pollShow(v.poll);twinShow(v.twin);lnchSet(v.launch);{const lv=$('lvl');if(lv)lv.classList.toggle('vip',(G.vip||0)>Date.now())}pend={gold:0,xp:0,kills:0};
 Object.keys(dirty).forEach(k=>dirty[k]=1);renderBoss();paintArena();petFighter();
}
const ERR={dng_locked:'Цей данж ще закритий',bag_full:'Сумка повна',no_chests:'Скринь немає',not_mythic:'Потрібен міфічний предмет',no_essence:'Потрібна Астральна есенція (з глибоких данжів)',no_shards:'Не вистачає уламків',no_legendary:'Потрібна легендарка в сумці',no_catalyst:'Потрібен каталізатор (падає з босів)',no_souls:'Не вистачає Душ',no_junk:'Нема непотрібних речей',not_legendary:'Потрібні лише легендарки',mixed_slots:'Легендарки мають бути одного слота',no_item:'Предмет не знайдено',no_gold:'Не вистачає золота',max:'Максимальний рівень',boss_locked:'Спершу переможи 10 ворогів',daily_taken:'Нагороду вже забрано',net:'Немає зв’язку з сервером',auth:'Відкрий гру через Telegram',server:'Помилка сервера, спробуй ще раз',busy:'Сервер зайнятий, спробуй ще раз'};
let errCtx=null; // 10.12: свої тексти помилок для однієї дії (ad_gap / ad_limit походу й «Без реклами» — не про яйце)
const errT=e=>(errCtx&&errCtx[e.message])||ERR[e.message]||T('err',{e:e.message});

// ---------- бій (лише анімація) ----------
const B={hp:0,m:null,ht:0,mt:0,boss:false,bt:0,dead:0,resp:0,rep:null};
function spawn(){
 const s=G.stage,{r,tier}=region(s);
 const m=pick(r.mobs);
 B.m={n:m[0]+(tier?' '+ROMAN[tier]:''),sp:m[1],hp:mobHp(s)*rnd(0.9,1.1),max:0,atk:mobAtk(s),gold:mobGold(s),xp:mobXp(s),boss:false};
 try{window.kolSpawn&&window.kolSpawn(B.m)}catch(e){} // 18.12: «Зимова Зоря» — кожен сотий ворог дня стає Гремліном-крадієм (лише вигляд, зірку рахує сервер)
 B.m.max=B.m.hp;B.mt=0.6;B.ht=0;B.wh=null;B.wm=0;showMob();
}
function showMob(){
 const ms=$('ms');try{window.bfx&&window.bfx.rest(ms)}catch(e){}ms.className='sprite'+(B.m.boss?' big':'');ms.innerHTML=`<img alt="" src="${IMG(B.m.sp)}">`;void ms.offsetWidth;ms.classList.add('appear');setTimeout(()=>ms.classList.remove('appear'),360);
 $('mn').textContent=(B.m.boss?'👑 ':'')+B.m.n;
}
function paintArena(){
 if(!G)return;const st=B.rep?B.rep.res.stage:G.stage,{r,tier}=region(st);
 $('arena').style.backgroundImage=`url(${IMG(r.img)})`;
 $('stg').textContent=T('stage',{n:st});$('reg').textContent=r.n+(tier?' '+ROMAN[tier]:'');
 $('prev').disabled=G.stage<=1||busy||!!B.rep;$('next').disabled=G.stage>=G.maxStage||busy||!!B.rep; // 09.12 (Влад): у бою з босом стрілок етапів немає — інакше бій зламано на екрані (результат сервер уже порахував)
 $('prev').style.visibility=$('next').style.visibility=B.rep?'hidden':'';
}
function floatNum(txt,cls,side){
 const a=$('arena'),e=document.createElement('div');e.className='dmg '+cls;e.textContent=txt;
 e.style.left=(side==='m'?62+Math.random()*18:12+Math.random()*18)+'%';e.style.top=(95+Math.random()*30)+'px';
 a.appendChild(e);setTimeout(()=>e.remove(),800);
}
// 28.12 (Влад): розчерк, жарини, замах і тряска — src/bfx.js; без файлу бій іде як раніше
const bHit=(el,o)=>{try{window.bfx&&window.bfx.hit(el,o)}catch(e){}},bDie=(el,b)=>{try{window.bfx&&window.bfx.death(el,b)}catch(e){}};
// замах: гра кличе його заздалегідь, щоб удар припав на мить шкоди; вимкнені ефекти — старий короткий випад
const bWind=(el,o)=>{try{return !!(window.bfx&&window.bfx.lv()&&window.bfx.wind(el,o))}catch(e){return false}},bBusy=el=>{try{return !!(window.bfx&&window.bfx.busy(el))}catch(e){return false}},WND=.3,
 tickMs=s=>Math.ceil(s*10-.05)*100; // шкода йде кроком 100 мс, тож і удар — на найближчий крок
function anim(id,c){if(c.indexOf('lunge')===0&&bBusy($(id)))return;const e=$(id);e.classList.remove(c);void e.offsetWidth;e.classList.add(c);setTimeout(()=>e.classList.remove(c),c==='hit'?250:130)}
// 29.11 (Влад, відео: «немає ніякої анімації атаки у циклопа»): активний вихованець б'є разом з героєм, як рахує сервер (biteMul, STOMP):
// Тупіт Циклопеняти — кожен 4-й удар героя (атака × сила вміння %, наступний удар ворога на 0,5 с пізніше), Укус Вовка — кожен 5-й.
const PSK={stomp:{n:4,ic:'👁️',stun:.5},bite:{n:5,ic:'🐺'}};
function petAb(){const a=G&&G.pet&&G.pet.act&&((V&&V.pet&&V.pet.gear)||{}).abil;return a&&PSK[a.k]&&a.v>0?a:null}
function petDust(x,y,n){const a=$('arena');for(let i=0;i<n;i++){const e=document.createElement('div');e.className='pdust';e.style.left=(x+Math.random()*28-14)+'px';e.style.top=(y+Math.random()*8-4)+'px';e.style.setProperty('--dx',(Math.random()*52-26)+'px');a.appendChild(e);setTimeout(()=>e.remove(),650)}}
// стрибок вихованця до ворога; cb — у мить удару (число, шкода). Вихованця не видно / ще летить — лише cb.
function petStrike(k,cb){
 const e=$('petf'),ms=$('ms'),a=$('arena'),go=()=>{try{cb&&cb()}catch(x){}};
 if(!e||e.style.display==='none'||!e.animate||!ms||!a||e._pb){go();return}
 const r=e.getBoundingClientRect(),m=ms.getBoundingClientRect(),ar=a.getBoundingClientRect();
 if(!r.width||!m.width){go();return}
 const st=k==='stomp',dur=st?640:470,at=st?.5:.42,tx=Math.max(0,m.left+m.width*.22-(r.left+r.width*.8)),ty=Math.max(-26,Math.min(26,(m.bottom-r.bottom)*.5));
 e._pb=1;
 const kf=st?[{transform:'translate(0,0) rotate(0)'},{transform:`translate(${tx*.25}px,${ty-6}px) rotate(-16deg) scale(1.02,.97)`,offset:.22},{transform:`translate(${tx*.7}px,${ty-26}px) rotate(-10deg)`,offset:at*.75},{transform:`translate(${tx}px,${ty}px) rotate(20deg) scale(1.06,.93)`,offset:at},{transform:`translate(${tx}px,${ty}px) rotate(12deg)`,offset:at+.12},{transform:'translate(0,0) rotate(0)'}]
  :[{transform:'translate(0,0)'},{transform:`translate(${tx*.55}px,${ty-10}px) rotate(-8deg)`,offset:at*.6},{transform:`translate(${tx}px,${ty}px)`,offset:at},{transform:`translate(${tx}px,${ty}px)`,offset:at+.14},{transform:'translate(0,0)'}];
 try{const an=e.animate(kf,{duration:dur,easing:'ease-in-out'});an.onfinish=an.oncancel=()=>{e._pb=0}}catch(x){e._pb=0;go();return}
 setTimeout(()=>{e._pb=0},dur+80); // запас, якщо onfinish не прийде (вкладка у фоні)
 setTimeout(()=>{go();if(st){petDust(m.left-ar.left+m.width*.3,m.bottom-ar.top-6,9);const f=a.querySelector('.fighters');if(f){f.classList.remove('pshake');void f.offsetWidth;f.classList.add('pshake');setTimeout(()=>f.classList.remove('pshake'),340)}}},dur*at);
}
// фарм на екрані: лічильник ударів героя → удар вихованця (шкода, як у biteMul сервера)
// лічильник іде з кожним ударом героя; якщо удар, на який припадає вміння, добив ворога — вихованець б'є наступного з першого ж удару
function petHit(alive){const pa=petAb();if(!pa){B.ph=0;B.pdue=0;return}const s=PSK[pa.k];B.ph=(B.ph||0)+1;if(B.ph%s.n===0)B.pdue=1;if(!B.pdue||!alive||!B.m)return;B.pdue=0;const m=B.m;
 petStrike(pa.k,()=>{if(B.rep||!B.m||B.m!==m)return;const d=H.atk*pa.v/100*rnd(.95,1.05);B.m.hp-=d;anim('ms','hit');bHit($('ms'));floatNum(s.ic+fmt(d),'pet p-'+pa.k,'m');if(s.stun)B.mt-=s.stun;if(B.m.hp<=0)killFx()})}
function haptic(t){const w=tg();try{w&&w.HapticFeedback&&(t==='heavy'?w.HapticFeedback.notificationOccurred('success'):w.HapticFeedback.impactOccurred(t))}catch(e){}}
function deathFx(boss){const ms=$('ms');bDie(ms,boss);ms.classList.remove('hit','lunge-l');ms.classList.add('die');$('mhp').style.width='0%'}

function tick(dt){
 if(!G)return;
 if(B.rep){replayTick(dt);return}
 if(B.hp>H.hp)B.hp=H.hp;
 if(B.dead>0){B.dead-=dt;if(B.dead<=0){$('dead').style.display='none';B.hp=H.hp;spawn()}return}
 let slow=1;{const k=afkLv();if(k){dt*=k>1?0:0.5;slow=2;if(!dt)return}} // 14.11: без дій бій на екрані як на сервері — удвічі повільніше або стоїть
 if(B.resp>0){B.hp=Math.min(H.hp,B.hp+H.hp*0.02*dt);B.resp-=dt;if(B.resp<=0)spawn();return}
 if(!B.m)spawn();
 B.hp=Math.min(H.hp,B.hp+H.hp*0.02*dt);
 B.ht+=dt;
 if(B.wh==null&&B.ht>=1-WND&&B.ht<1){B.wh=Math.random()*100<H.crit;bWind($('hs'),{ms:tickMs((1-B.ht)*slow),crit:B.wh})}
 if(B.ht>=1){B.ht-=1;
  const cr=B.wh==null?Math.random()*100<H.crit:B.wh,d=H.atk*rnd(0.92,1.08)*(cr?(H.cd||2):1);B.m.hp-=d;
  anim('hs','lunge-r');anim('ms','hit');bHit($('ms'),{crit:cr});floatNum(fmt(d)+(cr?'!':''),cr?'crit':'','m');B.wh=null;
  if(B.m.hp<=0){petHit(0);killFx();return}
  petHit(1);
 }
 B.mt+=dt;
 if(!B.wm&&B.mt>=1.4-WND&&B.mt<1.4){B.wm=1;bWind($('ms'),{ms:tickMs((1.4-B.mt)*slow),left:1})}
 if(B.mt>=1.4){B.mt-=1.4;B.wm=0;
  const d=B.m.atk*B.m.atk/(B.m.atk+Math.max(0,H.def))*rnd(0.9,1.1);B.hp-=d;anim('ms','lunge-l');anim('hs','hit');bHit($('hs'),{taken:1});floatNum('-'+fmt(d),'taken','h');
  if(B.hp<=0){B.dead=2.5;$('dead').style.display='grid';haptic('medium')}
 }
}
// 14.11 (Макс: бос з'являвся лише після переходу у вкладку): 10-та перемога на екрані → одразу питаємо сервер, а не чекаємо звичайної синхронізації раз на хвилину; не частіше за раз на 8 с
let bsAt=0;function bossSoon(){if(G.stage!==G.maxStage||G.kills>=WAVES||G.kills+pend.kills<WAVES||Date.now()-bsAt<8000)return;bsAt=Date.now();sync(true)}
function killFx(){
 // нагороду дає сервер; тут лише показ
 if(V.canFarm){pend.gold+=B.m.gold;pend.xp+=B.m.xp*(1+((XPB()[0]||{}).p||0)/100);pend.kills++;bossSoon()}
 B.hp=Math.min(H.hp,B.hp+H.hp*0.15);B.m=null;deathFx();B.resp=0.45;renderBoss();
}

// ---------- бос: відтворення бою, порахованого сервером ----------
function startReplay(res,after){
 const {r,tier}=region(res.stage);
 B.m={n:r.boss[0]+(tier?' '+ROMAN[tier]:''),sp:r.boss[1],hp:res.bossHp,max:res.bossHp,boss:true};
 B.hp=res.hp;B.rep={res,i:0,t:0,after,maxHp:res.hp};B.boss=true;B.dead=0;B.resp=0;$('dead').style.display='none';
 showMob();renderBoss();paintArena();
}
function replayTick(dt){
 const R=B.rep;R.t+=dt;
 for(let j=Math.max(R.i,R.w||0);j<R.res.ev.length&&R.res.ev[j][0]<=R.t+WND;j++){R.w=j+1;const [t,who,,cr]=R.res.ev[j],ms=(t-R.t)*1e3;if(ms<120)continue;if(who===0)bWind($('hs'),{ms,crit:cr});else if(who===1||who===3||who===4)bWind($('ms'),{ms,left:1})}
 while(R.i<R.res.ev.length&&R.res.ev[R.i][0]<=R.t){
  const [,who,d,cr]=R.res.ev[R.i++];
  if(who===0){B.m.hp-=d;anim('hs','lunge-r');anim('ms','hit');bHit($('ms'),{crit:cr,boss:1});floatNum(fmt(d)+(cr?'!':''),cr?'crit':'','m');B.hp=Math.min(R.maxHp,B.hp+R.maxHp*0.02)}
  else if(who===2){B.m.hp-=d;petStrike('bite',()=>{anim('ms','hit');bHit($('ms'),{boss:1});floatNum('🐺'+fmt(d),'crit pet p-bite','m')})} // 29.11: вихованець стрибає до боса
  else if(who===6){B.m.hp-=d;petStrike('stomp',()=>{anim('ms','hit');bHit($('ms'),{boss:1});floatNum('👁️'+fmt(d),'crit pet p-stomp','m')})} // 28.11: Тупіт Циклопеняти
  else if(who===3){anim('ms','lunge-l');floatNum('👻 '+T('ev_dodge'),'','h')}
  else if(who===4){anim('ms','lunge-l');floatNum('🗿 '+T('ev_skin'),'','h')}
  else if(who===5){B.hp=d;floatNum('🔥 '+T('ev_rebirth'),'crit','h');anim('hs','hit')}
  else{B.hp-=d;anim('ms','lunge-l');anim('hs','hit');bHit($('hs'),{taken:1,boss:1});floatNum('-'+fmt(d),'taken','h')}
 }
 if(R.i>=R.res.ev.length&&R.t>=(R.res.ev.length?R.res.ev[R.res.ev.length-1][0]:0)+0.4){
  const res=R.res;B.rep=null;B.boss=false;
  if(res.win){deathFx(1);haptic('heavy');toast(T('boss_win')+' +💰'+fmt(res.gold)+(res.souls?' +🔥'+res.souls:'')+(res.cat?' +💎':'')+(res.ash?' +⚱️'+res.ash:'')+(res.gems?' '+res.gems.map(k=>gemIc(k)).join(''):'')+(res.egg?' +'+eggIc(res.egg)+' '+T(res.egg==='r'?'egg_r':'egg_c'):''));B.m=null;B.resp=0.8}
  else{B.dead=2.5;$('dead').style.display='grid';toast(T(res.timeout?'boss_timeout':'boss_lose')+(res.auto?' '+T('auto_off'):''));B.m=null}
  R.after&&R.after();renderBoss();paintArena();
 }
}

// ---------- UI ----------
const dirty={skins:1,wd:1,tasks:1,ptn:1,quest:1,ach:1,coll:1,wboss:1,pet:1,hero:1,bag:1,forge:1,dng:1,train:1,log:1,arena:1,top:1,prof:1,shop:1,clan:1,market:1};
let tab='hero';
let tt;function toast(t){const e=$('toast');e.innerHTML=String(t).replace(/<(?!\/?(?:span|i|b|small)(?:\s+(?:class|style)="[^"<>]*")*\s*>)/g,'&lt;'); /* 07.11 (критик): лише class/style, без onclick тощо */ /* 05.11: значок каменя має <i> (рівень) — раніше він показувався як текст */e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),1800)}
const power=h=>h.power;
// ---------- камені: a Рубін (атака), h Сапфір (здоров'я), d Аметист (захист), c Смарагд (крит) ----------
const GEMC={a:'#e0475a',h:'#3f86e8',d:'#a15be0',c:'#2fb36b'},GEMS=['a','h','d','c'],ROM=['I','II','III','IV','V'];
const gemP=k=>({t:k[0],l:+k[1]}),gemCfg=()=>V.gem||{sockets:[0,0,0,1,2,3,3],out:[2,5,12,25,50],m:[0.5,1.2,2.5,5,9],crit:[0.5,1,2,3.5,5],max:5,pts:40};
function gemStat(k,il){const g=gemP(k),C=gemCfg(),v=Math.pow(1.16,il-1)*C.m[g.l-1],o={};if(g.t==='a')o.atk=3*v;else if(g.t==='h')o.hp=14*v;else if(g.t==='d')o.def=2*v;else o.crit=C.crit[g.l-1];return o}
function fullSt(it){const g=gemSum(it),o={},st=stSr(it);for(const k of ['atk','hp','def','crit'])if((st[k]||0)+g[k])o[k]=(st[k]||0)+g[k];return o}
function stSr(it){if(!it.sr)return it.st;const m=1+((V&&V.afx&&V.afx.star.step)||0.08)*it.sr,o={...it.st};for(const k of ['atk','hp','def'])if(o[k])o[k]=Math.round(o[k]*m);return o} // характеристики з урахуванням зірок (05.11)
const gemCamp=k=>{const g=gemP(k),c=gemCfg().camp;return g.t==='c'&&c?c[g.l-1]||0:0}; // 15.11: смарагд посилює власний крит речі (як на сервері)
function gemSum(it){const o={atk:0,hp:0,def:0,crit:0};for(const k of it.gm||[]){const s=gemStat(k,it.il);for(const x in s)o[x]+=s[x];o.crit+=(it.st.crit||0)*gemCamp(k)}return o}
const gemIc=(k,big)=>{const g=gemP(k);return `<span class="gem gimg${big?' big':''}" style="--gc:${GEMC[g.t]};background-image:url(assets/gems/${g.t}${g.l}.webp?v=1)"><i>${ROM[g.l-1]}</i></span>`}; // 08.11: намальовані камені (Higgsfield), фоном — щоб працювало й у toast
const gemName=k=>{const g=gemP(k);return T('gem_'+g.t)+' '+ROM[g.l-1]};
const gemTxt=(k,il,it)=>{const s=gemStat(k,il),x=Object.keys(s)[0],cp=gemCamp(k);return '+'+(x==='crit'?s[x].toFixed(1)+'%':fmt(s[x]))+' '+STATN[x]+(cp?' · '+T('gem_camp',{p:Math.round(cp*100)})+(it&&it.st&&it.st.crit?' (+'+(it.st.crit*cp).toFixed(1)+'%)':''):'')};
const sockN=it=>gemCfg().sockets[it.r]||0;
function sockView(it){const n=sockN(it);if(!n)return '';const gm=it.gm||[];let h='';for(let i=0;i<n;i++)h+=gm[i]?gemIc(gm[i]):'<span class="gem empty">◇</span>';return `<span class="socks">${h}</span>`}
// оцінка речі = Сила героя, якщо надіти її (як itemScore на сервері; V.sc — сирі суми й множники героя)
function itemScore(it,noSet){const x=V&&V.sc,g=gemSum(it);if(!x)return((it.st.atk||0)+g.atk)*2+((it.st.hp||0)+g.hp)*0.25+((it.st.def||0)+g.def)*1.5;
 const em=x.em*(1+starStep()*(it.sr||0)),o=x.eqs[it.slot]||{a:0,h:0,d:0,c:0},va=(it.st.atk||0)*em+g.atk,vh=(it.st.hp||0)*em+g.hp,vd=(it.st.def||0)*em+g.def,vc=(it.st.crit||0)+g.crit;
 const cur=G.eq[it.slot],AF=x.af||{},fo=afOf(cur&&cur.id!==it.id?cur:null),fn=afOf(cur&&cur.id===it.id?null:it),f=k=>(1+((AF[k]||0)-fo[k]+fn[k])/100)/(1+(AF[k]||0)/100); // властивості й зірки (05.11), як itemScore на сервері
 const k=noSet?1:setK(it),atk=(x.a-o.a+va)*x.ma*k*f('atk'),cc=x.c-o.c+vc,crit=Math.min(60,cc),cd=2+Math.max(0,cc-60)*((V.crit&&V.crit.over)||0)/100+((AF.cdm||0)-fo.cdm+fn.cdm)/100;return Math.round((atk*(1+crit/100*(cd-1))*2+(x.h-o.h+vh)*x.mh*k*f('hp')*0.25+(x.d-o.d+vd)*x.md*k*f('def')*1.5)*(1+0.18*Math.max(0,((AF.boss||0)-fo.boss+fn.boss)/100)))} // 13.11 (баг від Влада): «урон по босах» теж у Силі, як POW_EQ.bd=0.18 на сервері — без нього гірші речі позначались «краще»
// ---------- властивості й зірки речей (05.11) ----------
const AFK=['atk','hp','def','boss','gold','xp','cdm'],AFI={atk:'⚔️',hp:'❤️',def:'🛡️',boss:'👑',gold:'💰',xp:'📘',cdm:'💥'};
const starStep=()=>(V&&V.afx&&V.afx.star.step)||0.08;
function afOf(it){const o={};AFK.forEach(k=>o[k]=0);for(const[k,v]of (it&&it.af)||[])if(k in o)o[k]+=v;return o}
const afTxt=([k,v])=>`${AFI[k]||'✦'} ${T('af_'+k,{v:(+v).toFixed(1).replace(/\.0$/,'')})}`;
const afLine=it=>it&&it.af&&it.af.length?`<div class="st afx">${it.af.map(afTxt).join(' · ')}</div>`:'';
const starsOf=it=>it&&it.sr?`<span class="isr">${'★'.repeat(it.sr)}</span>`:'';
function starDups(it){return [...G.inv,...(G.vault||[])].filter(x=>x.id!==it.id&&x.slot===it.slot&&x.r===it.r&&!(x.gm&&x.gm.length)&&!x.lk).sort((a,b)=>(a.sr||0)-(b.sr||0)||a.il-b.il)}
function starDup(it){return starDups(it)[0]}
// 07.11 (критик): ціна зірок і перекидання — від рівня, до якого річ можна вдосконалити
// доплата при вдалому куванні вічної за зірки й перекидання (07.11) — так само, як на сервері
function astExtra(it){const u=(it.sr||0)*((V.afx&&V.afx.star.cost)||2)+(it.rr||0)*((V.afx&&V.afx.reroll.cost)||3);if(!u||it.r!==5)return{gold:0,shards:0};const cap=(V.refine&&V.refine.cap)||0,b={...it,il:Math.max(it.il,cap)},hi=refCost({...b,r:6}),lo=refCost({...b,r:5});return{gold:u*Math.max(0,hi.gold-lo.gold),shards:u*Math.max(0,hi.shards-lo.shards)}}
function afCost(it){const cap=(V.refine&&V.refine.cap)||0;return refCost(cap>it.il?{...it,il:cap}:it)}
// як зміниться бонус повного сету, якщо надіти цю річ (сервер: setPowWith)
function setPowWith(slot,r){const S=(V.forge&&V.forge.setCfg)||{anc:{pow:0},eter:{pow:0}};let a=0,e=0;for(const s of SLOTS){const rr=s===slot?r:((G.eq[s]||{}).r||0);if(rr===5)a++;else if(rr>=6)e++}return e===SLOTS.length?S.eter.pow:a+e===SLOTS.length?S.anc.pow:0}
function setK(it){if(it.r==null)return 1;const cur=setPowWith(null,-1);return(1+setPowWith(it.slot,it.r)/100)/(1+cur/100)}
// внесок речі в Силу (скільки Сили додає річ порівняно з порожнім слотом) — для показу в Кузні
// внесок самої речі без впливу на сет (02.11: інакше легендарки на ковадлі показували мінус — «розбили б» сет прадавніх)
// 15.11 (баг від Влада): оцінка сили після кування — та сама річ з атакою/здоров'ям/захистом, помноженими на різницю рідкостей (крит не множиться, як на сервері); раніше множили всю Силу речі разом із критом — вічна 42 показувалась сильнішою за надіту вічну 49
function rarEst(it,r){const k=RAR[r].m/RAR[it.r].m,st={...it.st};for(const x of ['atk','hp','def'])if(st[x])st[x]=Math.round(st[x]*k);return Math.round(itemVal({...it,r,st}))}
function itemVal(it){const x=V&&V.sc;if(!x)return itemScore(it);return itemScore(it,1)-itemScore({slot:it.slot,st:{},il:it.il,gm:[]},1)}
// 01.12 (Влад: гравець скував вічну й не помітив — був лише дрібний тост, зрозумів через пів години): результат кування — на весь екран (astfx.js), як вилуплення Коронного яйця
// 02.12 (гравець @makaronka2015: «сделай выключатель анимации крафта — с интернетом проблемы, анимация безумно тормозит»): Профіль → «✨ Анімації» вимикає вікна на весь екран
// (кування вічної й прадавнього, яйця, еволюція, скриня) — замість них звичайне вікно гри з тим самим результатом. Зберігається на цьому пристрої.
const fxOn=()=>{try{return localStorage.getItem('gt_fx')!=='0'}catch(e){return true}};
const fxLv=()=>window.bfx?window.bfx.lv():fxOn()?1:0; // 28.12: 0 вимкнено, 1 легкі, 2 повні
const itImg=(it,r)=>`assets/items/${it.slot}${(it.nm||0)%SLOT[it.slot].names.length}_${r}.webp?v=2`;
// 01.12 (Влад «аналогічно для … предметів тиру 4»): так само кування прадавнього — з легендарних (рідкість 4) у прадавній; k: 'ast' | 'myth'
function forgeShow(k,o0,r){const M=k==='myth',r0=M?4:5,r1=M?5:6,out=(r&&r.out)||{},F=V.forge||{},it=out.win?findItem(M?(out.item&&out.item.id):o0.id):null;let html,name,sub,btn,onBtn=null,onGo=null;
 if(it){const a=stSr(o0.it),b=stSr(it),f=(k,v)=>k==='crit'?(+v).toFixed(1)+'%':fmt(v),cur=G.eq[it.slot],eq=!!(cur&&cur.id===it.id),v1=Math.round(itemVal(it)),gm=(it.gm||[]).length;
  const rows=Object.keys(STATN).filter(k=>M?b[k]:a[k]||b[k]).map(k=>{const x=a[k]||0,y=b[k]||0;const dc=y-x;if(M)return `<span>${STATN[k]}</span><s></s><i></i><b>${f(k,y)}</b><em></em>`;return `<span>${STATN[k]}</span><s>${f(k,x)}</s><i>→</i><b>${f(k,y)}</b><em${k==='crit'&&Math.abs(dc)>=0.05?` class="${dc>0?'up':'dn'}"`:''}>${k!=='crit'?(x&&y?'×'+(y/x).toFixed(1):''):Math.abs(dc)>=0.05?(dc>0?'+':'−')+Math.abs(dc).toFixed(1):''}</em>`}).join(''); // крит нової речі кидається заново (buildItem) — може й зменшитись, показуємо чесно; прадавній — нова річ (друга характеристика випадкова), тож лише його значення, без «було»
  const oa={};if(!M)for(const[k,v]of o0.it.af||[])oa[k]=v; // прадавній кується заново — його властивості не «було → стало», а нові
  const afs=(it.af||[]).map(x=>`<div><span>${afTxt(x)}</span>${M?'':x[0] in oa?`<small>${T('afx_was',{v:(+oa[x[0]]).toFixed(1).replace(/\.0$/,'')})}</small>`:`<b>✦ ${T('afx_new')}</b>`}</div>`).join('');
  const cv=cur&&!eq?Math.round(itemVal(cur)):0,dv=v1-cv;
  html=`<div class="afp"><div class="afp-tag" style="color:${RAR[r1].c}">${RAR[r1].n} · ${T('lvl',{n:it.il})}${it.sr?' · '+'★'.repeat(it.sr):''}${gm?' · ◆'+gm:''}${eq?' · '+T('ast_on'):''}</div>
<div class="afp-h">${T(M?'afx_stats_m':'afx_stats')}</div><div class="afp-g">${rows}</div>${afs?`<div class="afp-h">${T('afx_af')}</div><div class="afp-af">${afs}</div>`:''}
<div class="afp-g afp-pw"><span>${T(M?'afx_ipow_m':'afx_ipow')}</span><s>${fmt(o0.v)}</s><i>→</i><b>${fmt(v1)}</b><em>${o0.v>0?'×'+(v1/o0.v).toFixed(1):''}</em>${eq&&o0.hp?`<span>${T('afx_hpow')}</span><s>${fmt(o0.hp)}</s><i>→</i><b>${fmt(V.hero.power)}</b><em class="${V.hero.power>=o0.hp?'up':'dn'}">${(V.hero.power>=o0.hp?'+':'−')+Math.abs(Math.round((V.hero.power/o0.hp-1)*100))}%</em>`:''}</div>
${!eq?`<p class="afp-k">${cur?`${T('now_eq')}: <b>${fmt(cv)}</b> · <span class="${dv>=0?'up':'dn'}">${dv>=0?'▲':'▼'} ${fmt(Math.abs(dv))}</span>`:T('afx_slot_empty')}</p>`:''}<p class="afp-k">${M?T('afx_keep_m',{n:o0.n||0}):T('afx_keep')}</p>${M?'':`<div class="afp-h">⚒ ${T('rf_title')}</div><p class="afp-k afp-ok">${T('rf_forge')}</p><div class="row"><button class="btn" data-afxgo="rf">⚒ ${T('rf_open')} · ${T('rf_from',{n:fmt(rfCost(it).st)})}</button></div>`}</div>`; // 02.12 (Влад «А»): перековка — прямо з вікна кування
  name=itemName(it);sub=T(M?'myth_win':'ast_win');btn=eq?'✦ '+T('afx_great'):'⚔️ '+T('afx_wear');
  if(!eq)onBtn=()=>act('equip',{id:it.id},r2=>{haptic('light');toast(T('afx_worn',{n:itemName(it)}));gemMoveAsk(r2.out&&r2.out.gm)});
  if(!M)onGo=g=>{if(g==='rf')setTimeout(()=>reforgeDlg(it.id),80)};
 }else if(M){const nc=Math.min(F.myth.cap,F.myth.base+F.myth.fail*(G.mythFails||0)),xb=+out.burned||0;
  html=`<div class="afp"><p class="afp-k afp-ok">${T('afx_fail_keep_m',{n:F.myth.need||3})}</p><div class="afp-h">${T('afx_burned')}</div><div class="afp-burn">${xb?`<div><span class="afp-ic">${gearArt(o0.it.slot,4,o0.it.nm)}</span><span>${T('afx_extra_leg',{n:xb})}</span></div>`:''}<div><span class="afp-ic">${RIS('cat')}</span><span>${T('cats').replace(/^\S+\s+/,'')} ×1</span></div>${out.souls?`<div><span class="afp-ic">${RIS('souls')}</span><span>${T('souls').replace(/^\S+\s+/,'').replace(/:$/,'')} ×${fmt(out.souls)}</span></div>`:''}</div>
<div class="afp-nx"><div class="chrow"><span>${T('afx_next')}</span><b>${fmtN(nc)}%</b></div><div class="cbar"><i style="width:${Math.min(100,nc)}%"></i></div></div><p class="afp-k">${T('afx_next_m',{n:F.myth.fail,e:F.myth.extra})}</p></div>`;
  name=T('afx_fail_t');sub=T('afx_fail_s',{c:fmtN(out.chance||0)});btn=T('ok');
 }else{const bl=(out.burned||[]).map(b=>`<div><span class="afp-ic">${gearArt(b.slot,5,b.nm)}</span><span>${SLOT[b.slot]?SLOT[b.slot].names[Math.min(b.nm||0,SLOT[b.slot].names.length-1)]:''} · ${T('lvl',{n:b.il})}</span></div>`).join(''),nc=F.astChance||0;
  html=`<div class="afp"><p class="afp-k afp-ok">${T('afx_fail_keep')}</p><div class="afp-h">${T('afx_burned')}</div><div class="afp-burn"><div><span class="afp-ic">${RIS('scroll')}</span><span>${T('r_scroll')} ×1</span></div>${o0.ess?`<div><span class="afp-ic">${RIS('ess')}</span><span>${T('ess').replace(/^\S+\s+/,'')} ×${o0.ess}</span></div>`:''}${bl}</div>
<div class="afp-nx"><div class="chrow"><span>${T('afx_next')}</span><b>${fmtN(nc)}%</b></div><div class="cbar"><i style="width:${Math.min(100,nc)}%"></i></div></div><p class="afp-k">${T('afx_scr_left',{n:G.scroll||0})}</p></div>`;
  name=T('afx_fail_t');sub=T('afx_fail_s',{c:fmtN(out.chance||0)});btn=T('ok');
 }
 if(window.astFx&&fxOn())window.astFx({win:!!it,from:itImg(o0.it,r0),to:it?itImg(it,r1):'',c0:RAR[r0].c,glow:RAR[r1].c,name,sub,html,btn,onBtn,skip:T('hfx_skip'),close:T('m_close'),haptic,onGo});
 else modal(`<div class="big">${gearIc(it||o0.it,1)}</div><h3 style="color:${it?RAR[r1].c:'var(--red)'}">${name}</h3><p class="hint">${sub}</p>${html}`,btn,onBtn,()=>document.querySelectorAll('#mbox [data-afxgo]').forEach(b=>b.onclick=()=>{queue.shift();showModal();onGo&&onGo(b.dataset.afxgo)})); // запасний шлях, якщо astfx.js не завантажився
}
const astShow=(o0,r)=>forgeShow('ast',o0,r);
// 01.12 (Влад «А» після макетів): еволюція вихованця — нова форма й картинка на весь екран (astfx.js; false — немає модуля, тоді тост)
function evoShow(sp,l0,b0,l1){if(!window.astFx||!fxOn())return false;const P=G.pet||{},p=(P.list||{})[sp]||{l:l1,s:1},D=V.pet||{},C=D.cfg||{},df=(D.defs||{})[sp]||{},b1=((D.info||{}).bonus||{})[sp]||0,f0=petEvoN(l0),f1=petEvoN(l1),mx=C.maxStar||5;
 const pc=v=>v==null?'—':'+'+fmtN(v)+'%',nx=f1<2?(C.evo||[10,20])[f1]:0;
 const html=`<div class="afp"><div class="afp-tag" style="color:var(--g)">${'★'.repeat(p.s||1)}${'☆'.repeat(Math.max(0,mx-(p.s||1)))} · ${T('lvl',{n:l1})}/${C.maxLvl||30} · ${T('pet_form',{f:ROM[f0]+' → '+ROM[f1]})}</div>
<div class="afp-h">${T('afx_stats')}</div><div class="afp-g"><span>${T('afx_pb')}</span><s>${pc(b0)}</s><i>→</i><b>${pc(b1)}</b><em>${b0>0&&b1>b0?'×'+(b1/b0).toFixed(1):''}</em><span>${T('afx_pf')}</span><s>${ROM[f0]}</s><i>→</i><b>${ROM[f1]}</b><em class="up">+1</em>${l1-l0>1?`<span>${T('afx_pl')}</span><s>${l0}</s><i>→</i><b>${l1}</b><em class="up">+${l1-l0}</em>`:''}</div>
<p class="afp-k afp-ok">${T('petb_'+df.b,{v:b1})}${df.b2?' · '+T('petb_'+df.b2,{v:b1}):''}</p><p class="afp-k">${nx?T('afx_evo_next',{n:nx}):T('afx_evo_last')}</p></div>`;
 window.astFx({win:true,from:petImg(sp,l0),to:petImg(sp,l1),c0:'#9a8cc7',glow:'#ffd36a',name:T('pet_'+sp),sub:'✦ '+T('afx_evo_sub',{f:ROM[f1]}),html,btn:'✦ '+T('afx_great'),skip:T('hfx_skip'),close:T('m_close'),haptic});return true}
// 01.12 (Влад «А» після макетів): скриня з легендарною чи кращою — вікно на весь екран (hatchfx.js: скриня розколюється, як яйце).
// Показуємо лише рідкісне: прадавню й кращу — завжди, легендарну — лише коли вона сильніша за надіту (інакше в топів вікно було б після кожної партії) — решта лишається тостом.
function chestShow(out,g0){if(!window.hatchFx||!fxOn())return;const k=(out.n||0)+(out.x2||0),got=(G.inv||[]).slice(0,k).filter(i=>i&&i.r>=4);if(!got.length)return;
 got.sort((a,b)=>b.r-a.r||itemVal(b)-itemVal(a));const it=got[0],cur=G.eq[it.slot],v1=Math.round(itemVal(it)),cv=cur?Math.round(itemVal(cur)):0,up=v1>cv;
 if(it.r<5&&!up)return;
 const f=(k,v)=>k==='crit'?(+v).toFixed(1)+'%':fmt(v),b=stSr(it),rows=Object.keys(STATN).filter(k=>b[k]).map(k=>`<span>${STATN[k]}</span><s></s><i></i><b>${f(k,b[k])}</b><em></em>`).join(''),afs=(it.af||[]).map(x=>`<div><span>${afTxt(x)}</span></div>`).join(''),dv=v1-cv,lock=it.il>G.lvl;
 const html=`<div class="afp"><div class="afp-tag" style="color:${RAR[it.r].c}">${RAR[it.r].n} · ${T('lvl',{n:it.il})}</div><div class="afp-h">${T('afx_stats')}</div><div class="afp-g">${rows}</div>${afs?`<div class="afp-h">${T('afx_af')}</div><div class="afp-af">${afs}</div>`:''}
<div class="afp-g afp-pw"><span>${T('afx_ipow')}</span><s></s><i></i><b>${fmt(v1)}</b><em></em></div><p class="afp-k">${cur?`${T('now_eq')}: <b>${fmt(cv)}</b> · <span class="${dv>=0?'up':'dn'}">${dv>=0?'▲':'▼'} ${fmt(Math.abs(dv))}</span>`:T('afx_slot_empty')}</p>${lock?`<p class="afp-k dn">🔒 ${T('need_lvl',{n:it.il})}</p>`:''}<p class="afp-k">${T('afx_chest_n',{n:out.n||0})}${got.length>1?' · '+T('afx_chest_more',{n:got.length-1}):''}</p></div>`;
 const wear=up&&!lock;window.hatchFx({egg:`assets/res/chest${g0||1}.webp?v=1`,pet:itImg(it,it.r),glow:RAR[it.r].c,name:itemName(it),sub:T('afx_chest_sub',{r:RAR[it.r].n}),html,btn:wear?'⚔️ '+T('afx_wear'):'✦ '+T('afx_great'),
  onBtn:wear?()=>act('equip',{id:it.id},r2=>{haptic('light');toast(T('afx_worn',{n:itemName(it)}));gemMoveAsk(r2.out&&r2.out.gm)}):null,skip:T('hfx_skip'),close:T('m_close'),haptic})}
// 13.11 (Влад): вимпел клану біля ніку (src/pen.js малює з назви; p = [назва клану, ступінь рамки])
function penI(p,w=24){if(!(p&&p[0]&&window.penSvg))return '';let s=window.penSvg(p[0],p[1],w);if(p[2]>=1&&p[2]<=5&&window.raceIns)s=window.raceIns(s,p[2],w);return `<span class="pen">${s}</span>`}
// 21.11 (Влад): відзнака гонки кланів (топ-5 тижня) — корона / вінець на вимпелі; у рядках рейтингу вимпел — окремим елементом, щоб не обрізався
var raceWinK='';function raceWinChk(){const p=V&&V.pen;if(!(p&&p[2]>=1&&p[2]<=5))return;if(window.relicWin&&window.relicWin(p,{T,penI,fxOn,haptic,lang:LANG,go:()=>{csub='castle';dirty.clan=1;const b=document.querySelector(tabBtn('clan'));if(b)b.click()}}))return;const wk=Math.floor((Date.now()+5*36e5+3*864e5)/(7*864e5)),k=wk+'|'+p[0]+'|'+p[2];if(raceWinK===k)return;raceWinK=k;let seen='';try{seen=localStorage.getItem('raceWin')||''}catch(e){}if(seen===k)return;try{localStorage.setItem('raceWin',k)}catch(e){}
  modal(`<div class="rwin"><div class="rwin-crest rc${p[2]}">${penI(p,64)}</div><h3>${T('race_win_t',{p:T('race_pl_'+p[2])})}</h3><p>${T('race_win',{c:esc(p[0]),i:'«<b>'+T('race_ins_'+p[2])+'</b>»'})}</p></div>`,T('ok'),null,null,'racewin')} // 06.12 (Влад «Вікно нагородження»): тиждень після етапу Скорпіона замість цього вікна — реліквія клану на весь екран (src/relicfx.js, window.relicWin)
function rpenI(p){return p&&p[0]?`<em class="rpen">${penI(p,20)}</em>`:''}function rcrC(p){return p&&p[2]>=1&&p[2]<=5?' rcr':''}
function raceTill(ms){const d=new Date(ms),z=n=>String(n).padStart(2,'0');return `${T('race_dow').split(',')[d.getUTCDay()]} ${z(d.getUTCDate())}.${z(d.getUTCMonth()+1)}, ${z(d.getUTCHours())}:${z(d.getUTCMinutes())} UTC`}
function raceWk(wk){const t=Date.parse(wk+'T00:00:00Z'),a=new Date(t-7*864e5),b=new Date(t-864e5),z=n=>String(n).padStart(2,'0');return `${z(a.getUTCDate())}${a.getUTCMonth()===b.getUTCMonth()?'':'.'+z(a.getUTCMonth()+1)}–${z(b.getUTCDate())}.${z(b.getUTCMonth()+1)}`}
// 13.11 (Влад «А»): зелена плашка балансу виводу в шапці — видно на всіх екранах; тап → Герой → 💸 Вивід
var wdUsd=null;function wdChip(u){if(u!=null)wdUsd=Number(u)||0;const c=$('wdChip');if(!c||wdUsd==null)return;c.hidden=false;const t='$'+wdUsd.toFixed(2);if($('wdChipV').textContent!==t)$('wdChipV').textContent=t;
 if(!c.onclick)c.onclick=()=>{haptic('light');openTab('wd')}} // 14.11: як швидка кнопка «Вивід» (раніше lastSub.hero='wd' — ✕ відкривав вивід знову, вийти не можна було)
// 13.11 (Влад): подарунок з привітанням від адміна — вікно на головному екрані, Попіл зараховується лише після «Забрати» (giftClaim)
// 15.11 (Влад): намальовані значки клану (Higgsfield nano_banana_2, стиль речей) — assets/clan/*.webp
const CIC_V=1,cIc=(n,c)=>`<img class="cic${c?' '+c:''}" src="assets/clan/${n}.webp?v=${CIC_V}" alt="" loading="lazy" decoding="async">`;
const CIC_H={'🏦':'main','🗝️':'keys','🏗️':'castle','👥':'members','📜':'log','💬':'chat','⚒️':'forge'};
const cDecor=h=>h.replace(/<h4>(🏦|🗝️|🏗️|👥|📜|💬|⚒️) /g,(m,e)=>'<h4 class="cih">'+cIc(CIC_H[e])+' ');
const RACE_PET_TOP=[10,8,6,4,2]; // 28.11 (Влад): Циклопеня — першим N топ-5 кланів гонки (сервер: L.RACE_PET, 0083)
var giftBusy=0;function giftShow(L){if(!L||!L.length)return;for(const g of L){if(queue.some(q=>q.tag==='gift'+g.id))continue;
 const gp=g.pet&&PETIC[g.pet]; // 28.11: Циклопеня за гонку кланів (сервер race_pet_give) — текст мовою гравця
 const ge=gp&&g.egg?'_egg':''; // 14.12: за гонку Циклопа 14–20.12 — Кам'яне яйце (сервер g.egg); g.w — 20.12: попередження від адміна (вікно «⚠️», кнопка «Зрозуміло», без нагороди)
 modal(gp?`<div class="gift"><img class="gift-pet" src="${ge?'assets/eggs/egg_y.webp?v=1':petImg(g.pet,1)}" alt=""><h3>${T('gift'+(ge||'_pet')+'_t')}</h3><div class="gift-tx">${T('gift'+(ge||'_pet')+'_tx',{p:String(g.pl||1),n:String(RACE_PET_TOP[(g.pl||1)-1]||'')})}</div><button class="btn pri" id="giftGo${g.id}">${T('gift'+(ge||'_pet')+'_claim')}</button></div>`:`<div class="gift"><div class="gift-ic"${g.w?' style="animation:none;filter:none"':''}>${g.w?'⚠️':'🎁'}</div><h3${g.w?' style="color:#ff7a5c"':''}>${T(g.w?'warn_t':'gift_t')}</h3><div class="gift-tx">${esc(g.t).replace(/\n/g,'<br>')}</div>${g.ash?`<div class="gift-rw">⚱️ <b>${String(g.ash)}</b></div>`:''}<button class="btn pri" id="giftGo${g.id}">${g.w?T('warn_ok'):g.ash?T('gift_claim_a',{a:String(g.ash)}):T('gift_claim')}</button></div>`,null,null,()=>{const b=$('giftGo'+g.id);if(b)b.onclick=()=>{if(giftBusy)return;giftBusy=1;b.disabled=true;
  act('giftClaim',{id:g.id},r=>{haptic('heavy');if(r.out&&r.out.egg)toast(T('gift_egg_got'));else if(r.out&&r.out.pet){const o=r.out.pet,pn=T('pet_'+o.sp);const sl=((G.pet&&G.pet.st)||[]);toast(o.sid?T('pst_got',{p:pn,n:sl.length+(sl.some(x=>x.id===o.sid)?0:1),m:pstMax()}):o.lost?T('pst_lost',{p:pn}):T(o.isNew?'gift_pet_new':o.star?'gift_pet_star':'gift_pet_dup',{s:String(o.star||'')}))}else if(r.out&&r.out.ash)toast(T('gift_got',{a:String(r.out.ash)}))}).then(()=>{giftBusy=0;if(queue[0]&&queue[0].tag==='gift'+g.id){queue.shift();showModal()}})}},'gift'+g.id)}} // невдача (мережа) — вікно закривається, подарунок прийде знову з наступним sync
// 31.12 (Влад): опитування про бій у Башні — один голос на гравця, 50 Попелу подарунком. Закрив без відповіді — покажемо наступного дня
function pollShow(p){if(!p||!p.opts||!p.opts.length||Date.now()>=p.until)return;const d=new Date().toISOString().slice(0,10);try{if(localStorage.getItem('gt_poll')===d)return;localStorage.setItem('gt_poll',d)}catch(e){}
 let opt='';modal(`<div class="poll"><img class="newsimg" src="assets/news/n_tower.jpg" alt=""><h3>${T('poll_t')}</h3><p class="hint">${T('poll_h',{a:p.ash})}</p><div class="poll-l">${p.opts.map(k=>`<button data-po="${k}">${T('poll_o_'+k)}</button>`).join('')}</div><div class="idf" id="poC" style="display:none"><textarea id="poT" maxlength="400"></textarea></div><div class="iderr" id="poE"></div><button class="btn pri" id="poS" disabled>${T('poll_send',{a:p.ash})}</button></div>`,null,null,()=>{const S=$('poS'),X=$('poT'),E=$('poE');
  document.querySelectorAll('#mbox [data-po]').forEach(b=>b.onclick=()=>{haptic('light');opt=b.dataset.po;E.textContent='';S.disabled=false;$('poC').style.display='';X.placeholder=T(opt==='own'?'poll_ph_own':'poll_ph');document.querySelectorAll('#mbox [data-po]').forEach(z=>z.classList.toggle('on',z===b));if(opt==='own')X.focus();S.scrollIntoView({block:'nearest'})});
  X.oninput=()=>{E.textContent=''};
  S.onclick=()=>{const txt=X.value.trim();if(opt==='own'&&(txt.match(/\p{L}/gu)||[]).length<3){E.textContent=errT(new Error('poll_own'));X.focus();return}
   S.disabled=true;chatApi('pollVote',{id:p.id,opt,txt}).then(o=>{haptic('heavy');if(o&&o.gift){const n=queue.length;giftShow([o.gift]);if(queue.length>n)queue.splice(1,0,queue.pop())}else toast(T('poll_dup'));modalDrop('poll')}).catch(e=>{S.disabled=false;E.textContent=errT(e)})}},'poll')}
// 14.11 (Влад): «один телефон — одні нагороди» — другий акаунт з того самого телефона грає без нагород; попередження раз на день
function twinShow(t){if(!t)return;const d=new Date().toISOString().slice(0,10);let k='';try{k=localStorage.getItem('gt_twin')||''}catch(e){}if(k===d)return;try{localStorage.setItem('gt_twin',d)}catch(e){}
 modal(`<div class="big">📱</div><h3>${T('twin_t')}</h3><p>${T('twin_d')}</p>`,T('ok'),null,null,'twin')}
// 14.11 (Влад бачив стару версію з кешу Telegram): перевірка нової версії гри — раз на 5 хв і при поверненні в гру; плашка «Оновити»
var MYV=+((([...document.scripts].find(x=>/game\.js\?v=/.test(x.src))||{}).src||'').match(/v=(\d+)/)||[])[1]||0,updShown=0;
function verCheck(){if(!MYV||updShown||document.visibilityState!=='visible')return;fetch('index.html?t='+Date.now(),{cache:'no-store'}).then(r=>r.text()).then(t=>{const m=t.match(/game\.js\?v=(\d+)/);if(m&&+m[1]>MYV)showUpd(+m[1])}).catch(()=>{})}
function showUpd(nv){if(updShown)return;updShown=1;const b=document.createElement('div');b.className='updbar';b.innerHTML=`<span>🔄 ${T('upd_t')}</span><button class="btn pri" id="updGo">${T('upd_go')}</button>`;document.body.appendChild(b);$('updGo').onclick=()=>{haptic('light');location.replace(location.pathname+'?u='+nv+location.hash)}}
setTimeout(verCheck,3e4);setInterval(verCheck,3e5);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(verCheck,1500)});
var heroPenK='';function heroPen(){const hn=document.querySelector('.f.hero .fname');if(!hn)return;const nm=G&&G.sk&&G.sk.on?T('sk_n_'+G.sk.on):T('hero_name'),k=JSON.stringify(V&&V.pen||null)+nm;if(k===heroPenK)return;heroPenK=k;hn.innerHTML=penI(V&&V.pen?[V.pen[0],V.pen[1]]:null,22)+esc(nm)} // 28.11: з надітим скіном — його назва
let lvlSyncAt=0;
function renderTop(){
 {const hs=$('hsSub');if(hs&&G&&document.body.classList.contains('hs-open'))hs.textContent=T('lvl',{n:G.lvl})+' · '+T('power',{n:fmt(V&&V.hero?V.hero.power:0)})} // 13.11 (Влад): рівень і Сила в шапці «Герой» оновлюються разом із верхньою панеллю
 if(!G)return;
 const gold=G.gold+pend.gold;let xp=G.xp+pend.xp;
 $('lvl').textContent=G.lvl;$('lvl').classList.toggle('frm-moon',G.frm==='moon');skHead();$('gold').textContent=fmt(gold);$('souls').textContent=fmt(G.souls||0);$('ashv').textContent=fmt(G.ash||0);$('pw').textContent=T('power',{n:fmt(power(H))});
 {const xn=xpNeed(G.lvl);$('xpt').textContent=fmt(Math.min(xp,xn))+' / '+fmt(xn)+' · '+Math.min(100,Math.floor(xp/xn*100))+'%'}xpbPaint();$('xpb').style.width=Math.min(100,xp/xpNeed(G.lvl)*100)+'%';
 if(xp>=xpNeed(G.lvl)&&Date.now()-lvlSyncAt>8000){lvlSyncAt=Date.now();setTimeout(()=>sync(true),300)} // 13.11 (Влад): смуга повна, а рівень чекав синхронізації до хвилини — тепер одразу
 const mhp=B.rep?B.rep.maxHp:H.hp;
 $('hhp').style.width=Math.max(0,B.hp/mhp*100)+'%';$('hhpt').textContent=fmt(Math.max(0,B.hp))+' / '+fmt(mhp);
 if(B.m){$('mhp').style.width=Math.max(0,B.m.hp/B.m.max*100)+'%';$('mhpt').textContent=fmt(Math.max(0,B.m.hp))+' / '+fmt(B.m.max)}
 $('timer').style.display=B.rep?'block':'none';if(B.rep)$('timeri').style.width=Math.max(0,(BOSS_TIME-B.rep.t)/BOSS_TIME*100)+'%';
 const nw=G.inv.filter(i=>i.nw).length,nb=$('newb');nb.style.display=nw?'inline':'none';nb.textContent=nw;
 {const cb=document.querySelector('.tabs button[data-t="clan"]');if(cb){let b=cb.querySelector('.cbadge');const n=chatU||0;if(n&&!b){b=document.createElement('span');b.className='badge cbadge';cb.appendChild(b)}if(b){b.textContent=n>99?'99+':n;b.style.display=n?'':'none'}}} // 14.11: непрочитані в чаті клану
 {const qb=$('qb'),d=subDots();if(qb)qb.style.display=d.quest||d.ach||d.tasks?'inline':'none';document.querySelectorAll('#subtabs button[data-s]').forEach(b=>b.classList.toggle('sdot',!!d[b.dataset.s]||(b.dataset.s==='chat'&&chatU>0&&csub!=='chat')||(b.dataset.s==='melt'&&mfDot())))} // 09.11 (Влад): «!» на Завданнях — і крапка на тій підвкладці, де є що забрати
 {const hc=$('hsCur');if(hc&&document.body.classList.contains('hs-open'))hc.innerHTML=`<span><img class="hic" src="assets/res/gold.webp?v=1" alt="">${fmt(gold)}</span><span>${RIS('souls')}${fmt(G.souls||0)} · ${RIS('ash')}${fmt(G.ash||0)}</span>`} // баланс у шторці «Герой»: верхня панель під нею не видна (04.11)
 if(tab==='train')renderTrainBtns();
}
// поки сервер не підтвердив 10 перемог, показуємо не більше 9
let autoOffSent=false,statsOpen=false;
const waveKills=()=>G.stage===G.maxStage?(G.kills>=WAVES?WAVES:Math.min(WAVES-1,G.kills+pend.kills)):0;
function renderBoss(){
 if(!G)return;const b=$('bossBtn'),atTop=G.stage===G.maxStage,k=waveKills();
 if(B.rep){b.textContent=T('boss_fight');b.disabled=true;b.classList.remove('ready')}
 else if(!atTop){b.textContent=T('stage_done');b.disabled=true;b.classList.remove('ready')}
 else if(G.kills>=WAVES){b.textContent=T('call_boss');b.disabled=busy;b.classList.add('ready')}
 else if(!V.canFarm){b.textContent=T('too_hard');b.disabled=true;b.classList.remove('ready')}
 else{b.textContent=T('call_boss');b.disabled=true;b.classList.remove('ready')}
 b.classList.toggle('wait',!B.rep&&atTop&&G.kills<WAVES&&!!V.canFarm); // лічильник боса не показуємо (04.11): кнопка з'являється, коли бос готовий
 if(G.autoBoss&&!autoOffSent&&!busy){autoOffSent=true;api('settings',{autoBoss:false}).catch(()=>{})} // авто-бос прибрано (рішення Влада 04.11)
}
// g — камені речі: показується базове значення, а різниця рахується з каменями (02.11: раніше камені надітої речі не враховувались)
// 13.11 (Влад «А»): одна цифра «💪 ±N» — як зміниться Сила, якщо вдягнути річ замість надітої (стрілки по статах плутали: крит важить більше за атаку)
function powDelta(it){if(!V||!V.sc||!it||!SLOT[it.slot])return null;const eq=G.eq[it.slot];
 const base=eq?itemScore(eq):itemScore({id:-1,slot:it.slot,r:0,il:it.il,st:{}});return itemScore(it)-base}
function powTag(it){const d=powDelta(it);if(d==null||Math.abs(d)<1)return '';const lk=it.il>G.lvl; // річ вищого рівня: Сила — на майбутнє, сіро й із замком (13.11, Влад: «показує краще, але не вдягається»)
 return ` · <span class="${lk?'pwlk':d>0?'up':'dn'} pwd">💪 ${d>0?'+':'−'}${fmt(Math.abs(d))}${lk?` · 🔒 ${T('lvl',{n:it.il})}`:''}</span>`}
function statLine(st,cmp,g){
 return Object.keys(STATN).filter(k=>st[k]||(cmp&&cmp[k])).map(k=>{
  const v=st[k]||0,o=cmp?(cmp[k]||0):null,f=k==='crit'?v.toFixed(1)+'%':fmt(v);
  let dlt='';if(cmp){const df=v+((g&&g[k])||0)-o;if(Math.abs(df)>0.001)dlt=` <span class="${df>0?'up':'dn'}">${df>0?'▲':'▼'}${k==='crit'?Math.abs(df).toFixed(1):fmt(Math.abs(df))}</span>`}
  return `${STATN[k]} ${f}${dlt}`}).join(' · ')
}
const BOT='Grimtalebot';
function myId(){const w=tg();return w&&w.initDataUnsafe&&w.initDataUnsafe.user?w.initDataUnsafe.user.id:(DEV?DEV.user.id:0)}
function bioLink(){return 't.me/'+BOT+'?startapp=ref_'+myId()}
function inviteLink(){return 'https://t.me/'+BOT+'?startapp=ref_'+myId()}
function clanLink(id){return 'https://t.me/'+BOT+'?startapp=clan_'+id+'_'+myId()} // 14.11: запрошення в клан (заодно реферал того, хто поділився)
function invite(){
 const link=inviteLink(),IV=['invite_text','invite_text2','invite_text3'];let ivn=0;try{ivn=(+localStorage.getItem('gt_iv')||0)%3;localStorage.setItem('gt_iv',ivn+1)}catch(e){ivn=Math.floor(Math.random()*3)} const text=T(IV[ivn]); // 08.11: тексти 3, 9, 10 по черзі, мовою гри гравця
 const w=tg();
 if(w&&w.openTelegramLink){w.openTelegramLink('https://t.me/share/url?url='+encodeURIComponent(text+'\n'+link));return} // посилання — після тексту «…моє запрошення:»
 try{navigator.clipboard.writeText(link);toast(T('link_copied'))}catch(e){toast(link)}
}
function renderHero(){
 let h=`<div class="qrow">${[['bag','🎒',T('sub_bag')],['pet','🐾',T('sub_pet')],['train','💪',T('sub_train')],['market','⚖️',T('sub_market')],['top','🏆',T('sub_top')]].map(([k,i,n])=>`<button class="qb" data-hq="${k}"><span class="qbi"><img src="assets/hero/${k}.webp?v=1" alt="${i}" onerror="this.replaceWith(this.alt)"></span>${n}${k==='bag'&&G.inv.some(x=>x.nw)||k==='pet'&&(pashInfo()||{}).ready?'<i class="qdot"></i>':''}</button>`).join('')}</div><div class="row" style="margin:0 0 10px"><button class="btn pri" id="bestBtn">${T('equip_best')}</button><button class="btn" id="invBtn">${T('invite')}</button></div><div class="slots">`;
 for(const s of SLOTS){const it=G.eq[s];
  h+=`<div class="slot" ${it?`data-rf="${it.id}" style="border-color:${RAR[it.r].c}66"`:''}><div class="ic">${it?gearIc(it,1):SLOT[s].ic}</div><div class="sn">${SLOT[s].n}</div>`+
   (it?`<div class="it" style="color:${RAR[it.r].c}">${itemName(it)} ${starsOf(it)}</div><div class="sn">${T('lvl',{n:it.il})} ${sockView(it)}</div>${refOk(it)?`<div class="sn ref">⬆️ ${T('ref_btn')}</div>`:''}`:`<div class="sn" style="margin-top:6px">${T('empty_slot')}</div>`)+'</div>'}
 h+=`</div><div class="card"><h4>🌐 ${T('lang')}</h4><div class="chips">${LANGS.map(l=>`<button data-lang="${l}" class="${l===LANG?'act':''}">${LNAME[l]||l}</button>`).join('')}</div></div>
 <details class="hstats" id="hStats"${statsOpen?' open':''}><summary>📊 ${T('hero_stats')}</summary><div class="stats">
  <div><span>${STATN.atk}</span><b>${fmt(H.atk)}</b></div><div><span>${STATN.hp}</span><b>${fmt(H.hp)}</b></div>
  <div><span>${STATN.def}</span><b>${fmt(H.def)}</b></div><div><span>${T('crit_chance')}</span><b>${H.crit.toFixed(1)}%</b></div><div><span>${T('crit_dmg')}</span><b>+${Math.round(((H.cd||2)-1)*100)}%</b></div>
  <div><span>${T('max_stage')}</span><b>${G.maxStage}</b></div><div><span>${T('kills')}</span><b>${fmt(G.tot.kills)}</b></div>
  <div><span>${T('bosses')}</span><b>${G.tot.bosses}</b></div><div><span>${T('deaths')}</span><b>${G.tot.deaths}</b></div>
  <div><span>${T('ench')}</span><b>+${Math.round((G.ench||0)*V.forge.enchStep*100)}%</b></div><div><span>${T('souls_h')}</span><b>${fmt(V.forge.soulsPerHour)}</b></div>
  <div><span>${T('act_days')}</span><b>${V.payout?V.payout.myDays:'—'}</b></div></div>
  <p class="hint">${T('crit_hint',{v:(V.crit&&V.crit.over)||0})}</p><p class="hint">${T('hero_hint')}</p></details>`;
 setH($('p-hero'),h);$('hStats').ontoggle=e=>{statsOpen=e.target.open}; /* характеристики згорнуті внизу (04.11), стан пам'ятаємо між оновленнями */$('invBtn').onclick=invite;$('bestBtn').onclick=()=>act('equipBest',{},r=>{toast(r.out.n?T('equipped_n',{n:r.out.n}):T('all_best'));gemMoveAsk(r.out.gm)});
 $('p-hero').querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
 $('p-hero').querySelectorAll('[data-rf]').forEach(b=>b.onclick=()=>refineDlg(+b.dataset.rf));
 $('p-hero').querySelectorAll('[data-hq]').forEach(b=>b.onclick=()=>{const k=b.dataset.hq,keep=lastSub.bag;if(k==='top'){openTab('top');return}lastSub.bag=k;document.querySelector(tabBtn('bag')).click();if(k==='pet'||k==='train')lastSub.bag=keep});
}
// Вдосконалення речі (04.11): +1 рівень предмета за золото й уламки, до (найвищий етап − 15)
const refK=r=>((V.refine&&V.refine.m)||[0,0,0,1,2,5,15])[r]||1; // множник ціни за рідкістю (04.11: вічна в 7,5 раза дорожча за легендарку)
function refCost(it){const R=V.refine||{g:300,sh:1};return{gold:Math.round(mobGold(it.il)*R.g*refK(it.r)),shards:Math.round(R.sh*it.il*refK(it.r))}}
function refOk(it){const R=V.refine;return !!(R&&it&&it.r>=R.minR&&it.il<(R.capL??R.cap))} // capL — не вище рівня героя (09.11)
function findItem(id){return Object.values(G.eq).find(x=>x&&x.id===id)||G.inv.find(x=>x.id===id)}
// 14.11 (Влад): «На все, що є» — спершу вікно: до якого рівня, скільки золота й уламків піде, що лишиться, нові стати
function refMaxAsk(it){const R0=V.refine||{},cap=R0.capL??R0.cap;let il=it.il,g=0,sh=0,stop='';
 while(il<cap){const c=refCost({...it,il});if(G.gold-g<c.gold){stop='gold';break}if(G.shards-sh<c.shards){stop='shards';break}g+=c.gold;sh+=c.shards;il++}
 const k=il-it.il;if(!k){toast(ERR[stop==='shards'?'no_shards':'no_gold']);return}
 const cur=stSr(it),nx={...cur};for(const s of ['atk','hp','def'])if(cur[s])nx[s]=Math.round(cur[s]*Math.pow(1.16,k));
 modal(`<div class="big">${gearIc(it,1)}</div><h3 style="color:${RAR[it.r].c}">${itemName(it)}</h3><p class="refto"><b>${T('lvl',{n:it.il})} → ${il}</b> <span class="hint">(+${k})</span></p><div class="st">${statLine(nx,cur)}</div><div class="refsum"><div><span>${T('ref_spend')}</span><b>💰${fmt(g)} · 🔩${fmt(sh)}</b></div><div><span>${T('ref_left')}</span><b>💰${fmt(G.gold-g)} · 🔩${fmt(G.shards-sh)}</b></div></div>${il<cap?`<p class="hint">${T(stop==='shards'?'ref_stop_s':'ref_stop_g',{n:cap})}</p>`:`<p class="hint">${T('ref_to_cap',{n:cap})}</p>`}`,'⬆️ '+T('ref_go',{n:il}),()=>{act('refine',{id:it.id,n:k<=100?k:0},r=>{haptic('heavy');toast(T('ref_done_n',{k:r.out.n,n:r.out.il,g:fmt(r.out.gold),s:fmt(r.out.shards)}))})})}
function refineDlg(id){const it=findItem(id);if(!it)return;const R0=V.refine||{},R={...R0,cap:R0.capL??R0.cap},A=V.afx,shown={};
 let body;if(it.r<(R.minR||3))body=`<p class="hint">${T('ref_rar')}</p>`;
 else if(it.il>=R.cap)body=`<p class="hint">${T('ref_cap_t',{n:R.cap})}</p>`;
 else{const c=refCost(it),k=1.16,cur=stSr(it),nx={...cur};for(const s of ['atk','hp','def'])if(cur[s])nx[s]=Math.round(cur[s]*k);
  body=`<p>${T('ref_txt',{n:R.cap})}</p><div class="st">${statLine(nx,cur)}</div><p><b>${T('lvl',{n:it.il})} → ${it.il+1}</b> · 💰${fmt(c.gold)} · 🔩${fmt(c.shards)}</p><p class="hint">${T('ref_have',{g:fmt(G.gold),s:fmt(G.shards)})}</p><div class="row"><button class="btn" id="rfMax">${T('ref_max')}</button></div>`}
 if(it.r===6){const pd=rfPend(it);body+=`<div class="card ipanel"><h4>⚒ ${T('rf_title')}</h4><p class="hint">${T(pd?'rf_pend':'rf_txt')}</p><div class="row"><button class="btn${pd?' pri':''}" id="rfgOpen">⚒ ${pd?T('rf_see'):T('rf_open')+' · '+T('rf_from',{n:fmt(rfCost(it).st)})}</button></div></div>`} // 02.12 (Влад «А/А/А»): перековка вічної за Іскри
 // властивості й зірки (05.11): легендарна й краще
 if(A&&A.n[it.r]){const rc=afCost(it),rr={gold:rc.gold*A.reroll.cost,shards:rc.shards*A.reroll.cost},sc={gold:rc.gold*A.star.cost,shards:rc.shards*A.star.cost},can=c=>G.gold>=c.gold&&G.shards>=c.shards,dup=starDup(it),sr=it.sr||0;shown.rr=rr.gold;shown.sc=sc.gold;shown.dup=dup&&dup.id;
  body+=`<div class="card ipanel"><h4>✦ ${T('af_title')}</h4>`+(it.af||[]).map((a,i)=>`<div class="afrow"><span>${afTxt(a)}</span><button class="btn mini" data-rr="${i}" ${can(rr)?'':'disabled'}>🎲 ${T('af_reroll')}</button></div>`).join('')+`<p class="hint">${T('af_cost',{g:fmt(rr.gold),s:fmt(rr.shards)})}</p></div>`;
  body+=`<div class="card ipanel"><h4>★ ${T('star_title')} ${stars(sr)}</h4>`+(sr>=A.star.max?`<p class="hint">${T('star_max')}</p>`:dup?`<p>${T('star_txt',{p:Math.round(A.star.step*100)})}</p>${(()=>{const ds=starDups(it);return ds.length>1?`<p class="hint">${T('star_pick')}</p><div class="duplist">${ds.slice(0,12).map((x,j)=>`<button class="chip dupc${j?'':' on'}" data-dup="${x.id}">${itemName(x)} ${T('lvl',{n:x.il})}${x.sr?' '+stars(x.sr):''} <b style="color:var(--gold)">+${Math.min(1+Math.floor((x.sr||0)/2),A.star.max-sr)}★</b>${x.af&&x.af.length?`<small>${x.af.map(afTxt).join(' · ')}</small>`:''}</button>`).join('')}</div>`:`<p class="hint">${T('star_use',{n:itemName(dup),l:dup.il})}${' · +'+Math.min(1+Math.floor((dup.sr||0)/2),A.star.max-sr)+'★'}</p>`})()}<p class="hint">${T('star_gain')}</p><div class="row"><button class="btn pri" id="stUp" ${can(sc)?'':'disabled'}>★ ${T('star_btn')} · 💰${fmt(sc.gold)} · 🔩${fmt(sc.shards)}</button></div>`:`<p class="hint">${T('star_none',{p:Math.round(A.star.step*100)})}</p>`)+`</div>`}
 if(it.sr||it.rr)body+=`<div class="row"><button class="btn" id="upRst">♻️ ${T('rst_btn')}</button></div><p class="hint">${T('rst_why')}</p>`; // 29.11 (Влад)
 const re=()=>setTimeout(()=>refineDlg(id),60);
 const isEq=G.eq[it.slot]&&G.eq[it.slot].id===it.id; // 14.11 (прохання Хасана): зняти річ у сумку без заміни
 modal(`<div class="big">${gearIc(it,1)}</div><h3 style="color:${RAR[it.r].c}">${itemName(it)} ${starsOf(it)}</h3>${isEq?`<div class="row" style="margin:-2px 0 8px"><button class="btn" id="rfOff">⬇️ ${T('unequip_btn')}</button></div>`:''}${body}`,refOk(it)?'⬆️ '+T('ref_btn')+' +1':null,()=>{if(refOk(it))act('refine',{id:it.id,n:1},r=>{haptic('light');toast(T('ref_done',{n:r.out.il}))})},()=>{{const o=$('rfOff');if(o)o.onclick=()=>{queue.shift();showModal();act('unequip',{slot:it.slot},()=>{haptic('light');toast(T('unequipped'))})}}const b=$('rfMax');if(b)b.onclick=()=>{queue.shift();showModal();refMaxAsk(it)};{const u=$('upRst');if(u)u.onclick=()=>{queue.shift();showModal();upgResetDlg(it.id,re)}}{const o=$('rfgOpen');if(o)o.onclick=()=>{queue.shift();showModal();reforgeDlg(it.id)}}
  document.querySelectorAll('#mbox [data-rr]').forEach(b=>b.onclick=()=>{const i=+b.dataset.rr;queue.shift();showModal();act('reroll',{id:it.id,i,max:shown.rr},r=>{haptic('light');toast(T('af_rolled',{a:afTxt(r.out.old),b:afTxt(r.out.now)}));re()})});
  document.querySelectorAll('#mbox .dupc').forEach(c=>c.onclick=()=>{document.querySelectorAll('#mbox .dupc').forEach(x=>x.classList.toggle('on',x===c))});
  const st=$('stUp');if(st)st.onclick=()=>{const sel=document.querySelector('#mbox .dupc.on'),sid=sel?+sel.dataset.dup:shown.dup,sx=starDups(it).find(x=>x.id===sid),gain=1+Math.floor(((sx&&sx.sr)||0)/2),lost=Math.max(0,(it.sr||0)+gain-A.star.max);
   const go=()=>act('star',{id:it.id,src:sid,max:shown.sc},r=>{haptic('heavy');toast(T('star_done',{n:r.out.sr}));re()});
   queue.shift();showModal();if(lost>0)modal(`<div class="big">★</div><p>${T('star_burn',{n:lost})}</p>`,T('star_btn'),go,null,'starburn');else go()}},'item'); // 21.11: зайві зірки донора понад ★5 згорають — питаємо
}

// 02.12 (Влад «А/А/А»; скарги «вічна 75 слабша за 74»): перековка вічної за Іскри. 🎲 Розкид і крит — сервер дає пропозицію (G.rfp), гравець бачить «було → стане»
// і сам лишає нове чи повертає старе; 🔁 друга характеристика — на вибір, величина переходить на шкалу нового типу; ✦ властивості — 🎲 тут же, як у вікні речі.
// Ціна — від рівня речі: ½ і 2× Іскор кування вічної, ×1,5 / ×2 за кожну наступну на цій речі (сервер — reforgeCost); ринок для перекованих відкритий
const RF_MAIN={weapon:['atk'],helmet:['hp'],armor:['hp','def'],boots:['def'],ring:['atk','crit'],amulet:['atk','hp']},RF_EB={atk:3,hp:14,def:2};
const rfSecKeys=s=>['atk','hp','def'].filter(k=>!(RF_MAIN[s]||[]).includes(k)),rfSecOf=it=>rfSecKeys(it.slot).find(k=>(it.st[k]||0)>0),rfPend=it=>!!(G.rfp&&it&&G.rfp.id===it.id);
function rfCost(it){const R=(V.afx&&V.afx.rf)||{st:.5,stG:1.5,sec:2,secG:2,nMax:40},a=Math.round(400+it.il*12),n=x=>Math.min(R.nMax||40,Math.max(0,Math.floor(+x||0)));return{st:Math.round(a*R.st*Math.pow(R.stG,n(it.rfs))),sec:Math.round(a*R.sec*Math.pow(R.secG,n(it.rfx)))}}
function rfSecSt(it,to){const cur=rfSecOf(it),o={...it.st};if(!cur||cur===to)return o;const v=(o[cur]||0)/RF_EB[cur];delete o[cur];o[to]=Math.max(1,Math.round(v*RF_EB[to]));return o}
function rfRows(it,st){const a=stSr(it),b=stSr({...it,st}),f=(k,v)=>k==='crit'?(+v).toFixed(1)+'%':fmt(v),v0=Math.round(itemVal(it)),v1=Math.round(itemVal({...it,st})),dv=v1-v0;
 const rows=Object.keys(STATN).filter(k=>a[k]||b[k]).map(k=>{const x=a[k]||0,y=b[k]||0,d=y-x,ch=k==='crit'?Math.abs(d)>=0.05:d!==0;
  return `<span>${STATN[k]}</span><s>${x?f(k,x):'—'}</s><i>→</i><b>${y?f(k,y):'—'}</b><em class="${ch?(d>0?'up':'dn'):''}">${ch&&x&&y?(d>0?'+':'−')+(k==='crit'?Math.abs(d).toFixed(1):Math.abs(Math.round((y/x-1)*100))+'%'):''}</em>`}).join('');
 return {dv,html:`<div class="afp-g">${rows}</div><div class="afp-g afp-pw"><span>${T('afx_ipow')}</span><s>${fmt(v0)}</s><i>→</i><b>${fmt(v1)}</b><em class="${dv>0?'up':dv<0?'dn':''}">${dv?(dv>0?'+':'−')+Math.abs(Math.round((v1/Math.max(1,v0)-1)*1000)/10)+'%':''}</em></div>`}}
function reforgeDlg(id){const it=findItem(id);if(!it||it.r!==6)return;const re=()=>setTimeout(()=>reforgeDlg(id),60),c=rfCost(it),A=V.afx;
 const head=`<div class="big">${gearIc(it,1)}</div><h3 style="color:${RAR[6].c}">${itemName(it)} ${starsOf(it)}</h3><p class="hint rfg-have">${T('lvl',{n:it.il})} · 🔥${fmt(G.souls||0)}</p>`;
 if(rfPend(it)){const r=rfRows(it,G.rfp.st);
  modal(`${head}<div class="afp rfg-p"><div class="afp-h" style="margin-top:0">🎲 ${T('rf_new')}</div>${r.html}<p class="afp-k${r.dv<0?' dn':''}">${T(r.dv>=0?'rf_better':'rf_worse')}</p></div><div class="row"><button class="btn" id="rfgBack">↩️ ${T('rf_back')}</button></div><p class="hint">${T('rf_later')}</p>`,
   '✅ '+T('rf_keep'),()=>{act('reforgeKeep',{id:it.id,keep:1},()=>{haptic('heavy');toast(T('rf_kept'));re()})},
   ()=>{const b=$('rfgBack');if(b)b.onclick=()=>{queue.shift();showModal();act('reforgeKeep',{id:it.id,keep:0},()=>{haptic('light');toast(T('rf_backed'));re()})}},'rfg');return}
 const cur=rfSecOf(it),alt=rfSecKeys(it.slot).filter(k=>k!==cur),oth=G.rfp&&G.rfp.id!==it.id&&findItem(G.rfp.id),v0=Math.round(itemVal(it));let rr=null;
 let h=`${head}<div class="afp rfg-p"><div class="st">${statLine(stSr(it))}</div><p class="afp-k">${T('afx_ipow')}: <b>${fmt(v0)}</b></p></div>`;
 if(oth)h+=`<div class="row"><button class="btn" id="rfgOth">⚠️ ${T('rf_other',{n:itemName(oth)})}</button></div>`;
 h+=`<div class="card ipanel"><h4>🎲 ${T('rf_st_h')}</h4><p class="hint">${T('rf_st_t')}</p><div class="row"><button class="btn pri" id="rfgSt" ${G.souls>=c.st?'':'disabled'}>🎲 ${T('rf_go')} · 🔥${fmt(c.st)}</button></div>${G.souls<c.st?`<p class="hint" style="color:var(--red,#e66)">${ERR.no_souls||T('err',{e:'no_souls'})}</p>`:''}<p class="hint">${T('rf_st_n')}</p></div>`;
 h+=`<div class="card ipanel"><h4>🔁 ${T('rf_sec_h')}</h4>`+(!cur?'':alt.length?`<p class="hint">${T('rf_sec_t',{s:STATN[cur]})}</p><div class="row">${alt.map(k=>`<button class="btn" data-rfgsec="${k}" ${G.souls>=c.sec?'':'disabled'}>→ ${STATN[k]} · 🔥${fmt(c.sec)}</button>`).join('')}</div><p class="hint">${T('rf_sec_n')}</p>`:`<p class="hint">${T('rf_sec_one',{s:STATN[cur]})}</p>`)+`</div>`;
 if(A&&A.n[6]&&it.af&&it.af.length){const rc=afCost(it),can=G.gold>=rc.gold*A.reroll.cost&&G.shards>=rc.shards*A.reroll.cost;rr={gold:rc.gold*A.reroll.cost,shards:rc.shards*A.reroll.cost};
  h+=`<div class="card ipanel"><h4>✦ ${T('af_title')}</h4>`+it.af.map((a,i)=>`<div class="afrow"><span>${afTxt(a)}</span><button class="btn mini" data-rfgaf="${i}" ${can?'':'disabled'}>🎲 ${T('af_reroll')}</button></div>`).join('')+`<p class="hint">${T('af_cost',{g:fmt(rr.gold),s:fmt(rr.shards)})}</p><p class="hint">${T('rf_af_mk')}</p></div>`}
 h+=`<p class="hint">${T('rf_mk')}</p>`;
 modal(h,null,null,()=>{const s=$('rfgSt');if(s)s.onclick=()=>{queue.shift();showModal();act('reforge',{id:it.id,max:c.st},()=>{haptic('heavy');re()})};
  const o=$('rfgOth');if(o)o.onclick=()=>{queue.shift();showModal();reforgeDlg(G.rfp.id)};
  document.querySelectorAll('#mbox [data-rfgsec]').forEach(b=>b.onclick=()=>{const to=b.dataset.rfgsec;queue.shift();showModal();rfSecAsk(it,to,c.sec,re)});
  document.querySelectorAll('#mbox [data-rfgaf]').forEach(b=>b.onclick=()=>{const i=+b.dataset.rfgaf;queue.shift();showModal();act('reroll',{id:it.id,i,max:rr.gold},r=>{haptic('light');toast(T('af_rolled',{a:afTxt(r.out.old),b:afTxt(r.out.now)}));re()})})},'rfg')}
function rfSecAsk(it,to,cost,re){const cur=rfSecOf(it),r=rfRows(it,rfSecSt(it,to));
 modal(`<div class="big">🔁</div><h3>${T('rf_sec_q',{a:STATN[cur],b:STATN[to]})}</h3><div class="afp rfg-p">${r.html}</div><p class="hint">${T('rf_sec_warn')}</p>`,'🔁 '+T('rf_sec_go')+' · 🔥'+fmt(cost),
  ()=>{if((G.souls||0)<cost){toast(ERR.no_souls||T('err',{e:'no_souls'}));return false}act('reforgeSec',{id:it.id,to,max:cost},()=>{haptic('heavy');toast(T('rf_sec_done',{a:STATN[cur],b:STATN[to]}));re()})},null,'rfgs')}

// 29.11 (Влад: «кнопку, щоб скинути зірки й перекидання, і після цього можна виставляти на ринок»)
// зірки зникають; перекинуті властивості повертаються до початкових (it.a0; у речей, перекинутих до 29.11, — нові випадкові). Ціна — V.afx.rst (зараз 0, сервер — resetCost)
function rstCost(it){const A=V.afx;if(!it||!it.rr||!A||!A.rst||!A.rst.cost)return{gold:0,shards:0};const c=afCost(it),k=A.reroll.cost*A.rst.cost;return{gold:Math.round(c.gold*k),shards:Math.round(c.shards*k)}}
function upgResetDlg(id,after){const it=findItem(id);if(!it||!(it.sr||it.rr))return;const c=rstCost(it),free=!c.gold&&!c.shards,lack=G.gold<c.gold?'no_gold':G.shards<c.shards?'no_shards':'';
 let h=`<div class="big">${gearIc(it,1)}</div><h3 style="color:${RAR[it.r].c}">${itemName(it)} ${starsOf(it)}</h3><p>${T('rst_txt')}</p>`;
 if(it.sr)h+=`<div class="card ipanel"><h4>★ ${T('rst_stars',{s:'★'.repeat(it.sr)})}</h4><div class="st">${statLine(it.st,stSr(it))}</div></div>`;
 if(it.rr){const a0=it.a0&&it.a0.length?it.a0:null;h+=`<div class="card ipanel"><h4>✦ ${T(a0?'rst_af':'rst_af_old',{n:it.rr})}</h4>${(it.af||[]).map((a,i)=>`<div class="afrow"><span style="opacity:.6;text-decoration:line-through">${afTxt(a)}</span><span>${a0&&a0[i]?'→ '+afTxt(a0[i]):'🎲'}</span></div>`).join('')}${a0&&a0.length>(it.af||[]).length?a0.slice((it.af||[]).length).map(a=>`<div class="afrow"><span></span><span>→ ${afTxt(a)}</span></div>`).join(''):''}${a0?'':`<p class="hint">${T('rst_af_new')}</p>`}</div>`}
 else if(it.af&&it.af.length)h+=`<p class="hint">${T('rst_af_keep')}</p>`;
 h+=`<p><b>${free?T('rst_free'):T('rst_cost',{g:fmt(c.gold),s:fmt(c.shards)})}</b></p>`+(lack?`<p class="hint" style="color:var(--red,#e66)">${ERR[lack]}</p>`:'')+`<p class="hint">${T('rst_warn')}</p>`;
 modal(h,'♻️ '+T('rst_go'),()=>{if(lack){toast(ERR[lack]);return false}
  act('upgReset',{id:it.id,max:c.gold},r=>{haptic('heavy');const o=r.out||{};toast(T('rst_done')+(o.rr&&o.af&&o.af.length?`<small style="display:block">${o.back?T('rst_back')+' ':''}${o.af.map(afTxt).join(' · ')}</small>`:''));if(after)after()})},null,'upgrst')}

// Особисті ключі в сумці + передача соклановцю (04.11)
function keysBar(){const K=G.keys||{},ts=Object.keys(K).filter(t=>K[t]>0).sort((a,b)=>a-b);if(!ts.length)return '';
 return `<div class="chestbar keys">${RIC('key')}<span>${ts.map(t=>`<span class="chg">${T('tier',{n:t})} ×${K[t]}</span>`).join('')}</span><button class="btn" id="keyGv">🤝 ${T('key_give')}</button></div>`}
function keyGiveDlg(){
 const go=()=>{const C=clanData;if(!C||!C.clan){toast(T('key_no_clan'));return}
  const K=G.keys||{},ts=Object.keys(K).filter(t=>K[t]>0).sort((a,b)=>a-b),ms=(C.members||[]).filter(m=>!m.me);
  if(!ms.length){toast(T('key_no_mates'));return}
  // отримувача обирають самі з випадного списку — нікого не підставляємо (04.11: автоматично стояв лідер)
  let pid=0,pnm='',tsel=+ts[0];
  const rl=m=>m.role==='leader'?'👑':m.role==='officer'?'⭐':'👤';
  modal(`<div class="big">🗝️</div><h3>${T('key_gift_t')}</h3><p class="hint">${T('key_gift_hint')}</p>
   <div class="pick"><button class="pickb" id="kfPick"><span>${T('key_pick')}</span><i>▾</i></button><div class="plist" id="kfList">${ms.map(m=>`<button data-kp="${m.id}">${rl(m)} <b>${esc(m.name)}</b><small>${T('lvl',{n:m.lvl||'—'})}</small></button>`).join('')}</div></div>
   <div class="chips" id="kfT">${ts.map(t=>`<button data-kt="${t}" class="${+t===tsel?'act':''}">${T('tier',{n:t})} ×${K[t]}</button>`).join('')}</div>
   <div class="row" style="align-items:center;justify-content:center"><span class="hint" style="margin:0">${T('key_qty')}</span><input id="kfN" class="inp" type="number" min="1" value="1" inputmode="numeric" style="flex:0 0 80px"></div>`,T('key_give'),()=>{
   const n=Math.floor(+$('kfN').value||0);if(!pid){toast(T('key_pick_err'));$('kfPick').classList.add('shake');setTimeout(()=>$('kfPick')&&$('kfPick').classList.remove('shake'),400);return false}
   if(!(n>=1)){toast(T('bad_amount'));return false}
   const t=tsel;const sig='k'+pid+'_'+t+'_'+n;act('keyGive',{pid,t,n,rk:rkFor(sig)},r=>{rkDone(sig,r);haptic('light');clanData=null;toast(r.out.dup?T('kg_dup'):r.out.ok===false?T('key_to_clan'):T('key_sent',{n,t,who:esc(pnm)}))})},()=>{const pb=$('kfPick'),pl=$('kfList');if(!pb)return;
   pb.onclick=()=>pl.classList.toggle('open');
   pl.querySelectorAll('[data-kp]').forEach(b=>b.onclick=()=>{pid=+b.dataset.kp;pnm=b.querySelector('b').textContent;pb.querySelector('span').innerHTML=b.innerHTML.replace(/<small>.*<\/small>/,'');pb.classList.add('set');pl.classList.remove('open');pl.querySelectorAll('button').forEach(x=>x.classList.toggle('act',x===b))});
   $('kfT').querySelectorAll('[data-kt]').forEach(b=>b.onclick=()=>{tsel=+b.dataset.kt;$('kfT').querySelectorAll('button').forEach(x=>x.classList.toggle('act',x===b))});
  },'keygive')};
 if(clanData)go();else api('clan').then(r=>{clanData=r.out;go()}).catch(e=>toast(errT(e)));
}
// 16.11 (Влад): передати річ учаснику свого клану — до легендарної, без зірок/перекидань/каменів; обидва в клані від 3 днів, до 10 на добу; плата ⚱️5 (легендарна ⚱️10)
function igiveDlg(id){const it=G.inv.find(i=>i.id===id);if(!it)return;
 const go=()=>{const C=clanData;if(!C||!C.clan){toast(ERR.igv_noclan);return}
  const D3=3*864e5,nw=Date.now(),mine=(C.members||[]).find(m=>m.me);if(mine&&mine.ja&&nw-mine.ja<D3){toast(ERR.igv_new);return}
  const ms=(C.members||[]).filter(m=>!m.me);if(!ms.length){toast(T('igv_none'));return}
  const fee=it.r>=4?50:5,/* 22.11: легендарна ⚱️50 */rl=m=>RANK_IC[rankK(m)]||'👤',dd=t=>{const d=new Date(t);return String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')};
  let pid=0,pnm='';
  modal(`<div class="big">🎁</div><h3>${T('igv_t')}</h3><p style="color:${RAR[it.r].c};margin:4px 0"><b>${itemName(it)}</b></p><p class="hint">${T('igv_hint')}</p>
   <div class="pick"><button class="pickb" id="igPick"><span>${T('igv_pick')}</span><i>▾</i></button><div class="plist" id="igList">${ms.map(m=>{const nn=m.ja&&nw-m.ja<D3;return `<button data-ip="${m.id}"${nn?' disabled':''}>${rl(m)} <b>${esc(m.name)}</b><small>${nn?T('igv_new_m',{d:dd(m.ja+D3)}):T('lvl',{n:m.lvl||'—'})}</small></button>`}).join('')}</div></div>
   <p class="hint"${(G.ash||0)<fee?' style="color:#e55"':''}>${T('igv_fee',{n:fee})}${(G.ash||0)<fee?' · '+ERR.no_ash:''}</p>`,T('igv_go'),()=>{
   if(!pid){toast(T('key_pick_err'));$('igPick').classList.add('shake');setTimeout(()=>$('igPick')&&$('igPick').classList.remove('shake'),400);return false}
   act('clanItemGive',{id,pid},r=>{const o=(r.out||{}).igive||{};haptic('light');clanData=null;toast(T('igv_ok',{w:esc(o.who||pnm)})+(o.left!=null?' · '+T('igv_left',{n:o.left}):''))})},()=>{const pb=$('igPick'),pl=$('igList');if(!pb)return;
   pb.onclick=()=>pl.classList.toggle('open');
   pl.querySelectorAll('[data-ip]:not([disabled])').forEach(b=>b.onclick=()=>{pid=+b.dataset.ip;pnm=b.querySelector('b').textContent;pb.querySelector('span').innerHTML=b.innerHTML.replace(/<small>.*<\/small>/,'');pb.classList.add('set');pl.classList.remove('open');pl.querySelectorAll('button').forEach(x=>x.classList.toggle('act',x===b))});
  },'igive')};
 if(clanData)go();else api('clan').then(r=>{clanData=r.out;go()}).catch(e=>toast(errT(e)));
}
let bagFilter='all';
// 14.11 (Влад): фільтри Сумки як на Ринку — сховати рідкості, точна рідкість, сортування; запам'ятовуються на пристрої
let bagF=(()=>{try{const f=JSON.parse(localStorage.getItem('gt_bag_f')||'{}')||{};return {show:Array.isArray(f.show)?f.show:[],sort:f.sort||'def',open:!!f.open}}catch(e){return {show:[],sort:'def',open:false}}})(); // 14.11: «Сховати» → «Показати лише» (порожньо = усі) + «Скинути»
const bagFSave=()=>{try{localStorage.setItem('gt_bag_f',JSON.stringify(bagF))}catch(e){}};
function chestIc(g){if(g>=1&&g<=4||!g)return `<img class="svi chimg" src="assets/res/chest${g||1}.webp?v=1" alt="">`; // 15.11 (Влад): намальовані скрині (звичайна/рідкісна/епічна)
 const c=RAR[g||1].c;return `<svg class="svi" viewBox="0 0 32 32"><path d="M4 13.5C4 8 8 5 16 5s12 3 12 8.5z" fill="#8a5a2b" stroke="#2b2f36" stroke-width="1.4" stroke-linejoin="round"/><rect x="4" y="13.5" width="24" height="14" rx="1.5" fill="#6e4521" stroke="#2b2f36" stroke-width="1.4"/><path d="M4 13.5h24M9 5.9v21.6M23 5.9v21.6" stroke="${c}" stroke-width="2.4" fill="none"/><rect x="13.5" y="11.5" width="5" height="6" rx="1" fill="${c}" stroke="#2b2f36" stroke-width="1.1"/></svg>`}
function chestGroups(){const r={1:0,2:0,3:0,4:0};for(const[k,n]of Object.entries(G.chests||{})){const g=Math.max(1,Math.min(4,Number(k.split(':')[1])||1));r[g]+=n}return r}
function chestCount(){return Object.values(G.chests||{}).reduce((a,b)=>a+b,0)}
function renderBag(){
 const cc=chestCount(),vlt=(G.vault||[]).length,ov=G.ovf||{v:0,d:0,sh:0};
 let h=(ov.v||ov.d?`<div class="card ovf"><b>⚠️ ${T('bag_full_title')}</b><p class="hint">${T('ovf_txt',{v:ov.v,d:ov.d,s:fmt(ov.sh),p:Math.round((V.inv&&V.inv.rate||0.5)*100)})}</p><div class="row"><button class="btn" id="ovfOk">${T('ok')}</button></div></div>`:'')
 +(vlt?`<div class="chestbar vault">📦<span>${T('vault',{n:vlt,m:V.inv&&V.inv.vaultMax||100})}</span><button class="btn pri" id="vTake">${T('take')}</button></div>`:'')
 +keysBar()+(cc?`<div class="chestbar"><span>${(()=>{const cg=chestGroups();return [4,3,2,1].filter(g=>cg[g]).map(g=>`<span class="chg" style="color:${RAR[g].c}">${chestIc(g)} ${T('chest_'+g)} ×${cg[g]}</span>`).join('')})()}</span><button class="btn pri" id="openC">${T('open')}</button></div>`:'')+`${bagF.open?`<div class="filter">${['all',...SLOTS].map(f=>`<button data-f="${f}" class="${bagFilter===f?'act':''}">${f==='all'?T('all'):SLOT[f].ic+' '+SLOT[f].n}</button>`).join('')}</div>
 <div class="mhide bshow"><span>${T('bag_show')}</span>${[0,1,2,3,4,5,6].filter(r=>RAR[r]).map(r=>`<button data-bh="${r}" class="${bagF.show.includes(r)?'on':bagF.show.length?'off':''}" style="--rc:${RAR[r].c}">${RAR[r].n}</button>`).join('')}</div>`:''}
 <div class="mbar"><button class="btn bftog${bagF.open?' on':''}" id="bagFt">${bagF.open?'▴':'▾'} ${T('bag_flt')}${(bagFilter!=='all'?1:0)+bagF.show.length?` · ${(bagFilter!=='all'?1:0)+bagF.show.length}`:''}</button><label class="msel"><select data-bsel="sort">${['def','pow','r','lvl'].map(k=>`<option value="${k}" ${bagF.sort===k?'selected':''}>↕ ${T('bag_sort_'+k)}</option>`).join('')}</select></label><button class="btn bfreset" id="bagRst" ${bagF.show.length||bagF.sort!=='def'||bagFilter!=='all'?'':'disabled'}>✕ ${T('bag_reset')}</button></div>
 <div class="dmbag"><span>${T('dis_to')}</span><div class="chips"><button data-bdm="shards" class="${G.dismode!=='xp'?'act':''}">${RIS('shards')}${T('to_shards').replace(/^\S+\s+/,'')}</button><button data-bdm="xp" class="${G.dismode==='xp'?'act':''}">${RIS('xp')}${T('to_xp').replace(/^\S+\s+/,'')}</button></div></div>
 <div class="bagact"><button class="btn" id="sellC">${RIS('gold')}${T('sell_common')}</button><button class="btn" id="sellW">${RIS('gold')}${T('sell_worse')}</button><button class="btn" id="disW" ${V.forge&&V.forge.junk?'':'disabled'}>${G.dismode==='xp'?'✨':'🔩'} ${T('dis_worse',{n:(V.forge&&V.forge.junk)||0})}</button><button class="btn ${G.autoSell?'on':''}" id="autoS">${G.autoSell?'✅':'⬜'} ${T('autosell',{s:T(G.autoSell?'yes':'no')})}</button>${V.forge&&V.forge.relic?`<button class="btn wide" id="relJ">⚱️ ${T('relic_junk',{n:V.forge.relic})}</button>`:''}</div><div class="row disrar bdisr">${[1,2,3].map(r=>{const n=disRarIds(r).length;return `<button class="btn" data-bdisr="${r}" ${n?'':'disabled'} style="color:${RAR[r].c};border-color:${RAR[r].c}55">${G.dismode==='xp'?'✨':'🔩'} ${T('dis_r'+r)} ${n}</button>`}).join('')}</div><p class="hint" style="margin:-4px 0 10px">${T('bag_act_hint')}</p>
 <div class="row" style="margin:0 0 6px;align-items:center"><span class="hint" style="flex:2;margin:0">${T('items_n',{n:G.inv.length,m:V.inv?V.inv.max:INV_MAX})}</span>${V.inv&&V.inv.cost!=null?`<button class="btn" id="bagUp" ${G.souls>=V.inv.cost?'':'disabled'}>🎒 +${V.inv.step} · ${RIS('souls')}${fmt(V.inv.cost)}</button>`:''}</div>`;
 const bsh=bagF.show,bs=bagF.sort;
 let list=G.inv.filter(i=>(bagFilter==='all'||i.slot===bagFilter)&&(!bsh.length||bsh.includes(i.r)));
 if(bs==='pow'){const pd=new Map(list.map(i=>[i.id,powDelta(i)??-1e18]));list=[...list].sort((a,b)=>pd.get(b.id)-pd.get(a.id))}
 else if(bs==='r')list=[...list].sort((a,b)=>b.r-a.r||b.il-a.il);
 else if(bs==='lvl')list=[...list].sort((a,b)=>b.il-a.il||b.r-a.r);
 if(!list.length)h+=`<div class="empty">${T('bag_empty')}</div>`;
 for(const it of list){const eq=G.eq[it.slot],better=it.il<=G.lvl&&(!eq||itemScore(it)>itemScore(eq)); // «краще» лише для того, що можна вдягти зараз
  h+=`<div class="item" style="border-left-color:${RAR[it.r].c}"><div class="icw">${V.pen&&!V.twin&&it.r<=4&&!it.sr&&!it.rr&&!(it.gm&&it.gm.length)&&!it.lk?`<button class="igvb" data-igv="${it.id}" title="${T('btn_igv')}" aria-label="${T('btn_igv')}">🎁</button>`:''}<div class="icx"><div class="ic" data-ic="${it.id}">${gearIc(it)}</div><button class="lkb${it.lk?' on':''}" data-lk="${it.id}" title="${T(it.lk?'lk_off':'lk_on')}" aria-label="${T(it.lk?'lk_off':'lk_on')}">📌</button></div></div><div class="info">
   <div class="nm" data-ic="${it.id}" style="color:${RAR[it.r].c}">${it.nw?'🆕 ':''}${itemName(it)} ${starsOf(it)}</div><div class="sub">${RAR[it.r].n} · ${SLOT[it.slot].n} · ${T('lvl',{n:it.il})} ${sockView(it)}${better?` · <span class="up">${T('better')}</span>`:''}${powTag(it)}</div>
   <div class="st">${statLine(stSr(it),eq?fullSt(eq):{},gemSum(it))}</div>${afLine(it)}${it.gm&&it.gm.length?`<div class="st">${it.gm.map(k=>gemIc(k)+' '+gemTxt(k,it.il,it)).join(' · ')}</div>`:''}</div>
   <div class="acts">${it.il>G.lvl?`<button class="btn" disabled title="${T('need_lvl',{n:it.il})}">🔒 ${T('need_lvl',{n:it.il})}</button>`:`<button class="btn pri" data-eq="${it.id}">${T('equip')}</button>`}${it.gm&&it.gm.length?`<button class="btn" data-gsock="${it.id}">◆ ${T('gem_socks')}</button>`:it.lk?'':`<button class="btn" data-sell="${it.id}">${RIS('gold')}${fmt(sellPrice(it))}</button>`}${it.lk?'':it.r>=5?(it.gm&&it.gm.length?`<button class="btn" disabled title="${T('relic_gems')}">⚱️ ${T('relic_gems')}</button>`:`<button class="btn" data-rel="${it.id}">⚱️ +${(V.forge&&V.forge.relicAsh||{})[it.r]||0}</button>`):''}${it.r<4&&!(it.gm&&it.gm.length)&&!it.lk?`<button class="btn" data-dis="${it.id}">⚒️ ${T('btn_dis')} ${G.dismode==='xp'?'✨':'🔩'}</button>`:''}${it.r>=2&&!(it.gm&&it.gm.length)&&!it.lk?(it.sr||it.rr?`<button class="btn" style="opacity:.5" data-mkno="${it.id}">🔒 ${T('btn_mkt')}</button>`:`<button class="btn" data-mk="${it.id}">⚱️ ${T('btn_mkt')}</button>`):''}${refOk(it)||(V.afx&&V.afx.n[it.r])?`<button class="btn" data-rf="${it.id}">${refOk(it)?'⬆️':'✦'}</button>`:''}</div></div>`}
 setH($('p-bag'),h);
 $('p-bag').querySelectorAll('[data-ic]').forEach(b=>b.onclick=()=>{const it=findItem(+b.dataset.ic);if(it)itemCard(it)}); // 04.12 (Влад): картка речі й у Сумці
 if($('ovfOk'))$('ovfOk').onclick=()=>act('ovfSeen',{});
 if($('keyGv'))$('keyGv').onclick=keyGiveDlg;
 $('p-bag').querySelectorAll('[data-rf]').forEach(b=>b.onclick=()=>refineDlg(+b.dataset.rf));
 if($('vTake'))$('vTake').onclick=()=>act('vault',{},r=>toast(T('vault_took',{n:r.out.n})));
 if($('bagUp'))$('bagUp').onclick=()=>act('bag',{},r=>{toast(T('bag_up',{n:r.out.max}));haptic('light')});
 if(cc)$('openC').onclick=()=>{const g0=Math.max(1,...Object.keys(G.chests||{}).map(k=>Math.min(4,+k.split(':')[1]||1)));act('openChests',{},r=>{toast(T('opened',{n:r.out.n})+(r.out.x2?' · '+T('chest2_t',{n:r.out.x2}):'')+(r.out.best>=3?' · '+RAR[r.out.best].n+'!':''));if(r.out.best>=3)haptic('heavy');if(r.out.best>=4)chestShow(r.out,g0)})}; // 01.12 (Влад «А»): легендарна чи краща зі скрині — вікно на весь екран (chestShow вирішує, чи показувати)
 if(G.inv.some(i=>i.nw)){G.inv.forEach(i=>delete i.nw);api('seen').catch(()=>{})}
 $('p-bag').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{bagFilter=b.dataset.f;renderBag()});$('p-bag').querySelectorAll('[data-bh]').forEach(b=>b.onclick=()=>{const r=+b.dataset.bh,H=bagF.show;bagF.show=H.includes(r)?H.filter(x=>x!==r):[...H,r];bagFSave();haptic('light');renderBag()});$('p-bag').querySelectorAll('[data-bsel]').forEach(sl=>sl.onchange=()=>{bagF[sl.dataset.bsel]=sl.value;bagFSave();renderBag()});if($('bagFt'))$('bagFt').onclick=()=>{bagF.open=!bagF.open;bagFSave();renderBag()}; // 18.12 (Влад): вкладки слотів і «Показати лише» ховаються під кнопку «Фільтри»
 {const rb=$('bagRst');if(rb)rb.onclick=()=>{bagF={show:[],sort:'def',open:bagF.open};bagFilter='all';bagFSave();haptic('light');renderBag()}}
 $('p-bag').querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>act('equip',{id:+b.dataset.eq},r=>{haptic('light');gemMoveAsk(r.out&&r.out.gm)}));
 $('p-bag').querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>sellOneAsk(+b.dataset.sell));
 $('p-bag').querySelectorAll('[data-dis]').forEach(b=>b.onclick=()=>dismantle([+b.dataset.dis]));
 $('p-bag').querySelectorAll('[data-rel]').forEach(b=>b.onclick=()=>relicAsk([+b.dataset.rel],'relic'));
 if($('relJ'))$('relJ').onclick=()=>askOnce('relicJ',`<div class="ask ask-a"><div class="ask-ic">⚱️</div><h3>${T('ask_relic_t')}</h3><p class="ask-q">${T('relic_junk_ask',{n:V.forge.relic})}</p></div>`,T('relic_btn'),()=>act('relicAsh',{ids:'junk'},r=>toast(T('relic_done',{n:r.out.n,a:r.out.ash}))));
 $('p-bag').querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>marketSellDlg(+b.dataset.mk));
 $('p-bag').querySelectorAll('[data-mkno]').forEach(b=>b.onclick=()=>{haptic('light');upgResetDlg(+b.dataset.mkno)}); // 29.11 (Влад): замість тосту — вікно «Скинути зірки й перекидання» // 23.11 (Влад «А»): річ із зірками / перекинутими властивостями — замкнена кнопка з поясненням, а не порожнє місце
 $('p-bag').querySelectorAll('[data-igv]').forEach(b=>b.onclick=()=>igiveDlg(+b.dataset.igv));
 $('p-bag').querySelectorAll('[data-lk]').forEach(b=>b.onclick=()=>{const id=+b.dataset.lk,it=G.inv.find(i=>i.id===id);if(!it)return;act('lock',{id,on:!it.lk},r=>{haptic('light');toast(T(r.out&&r.out.lk?'lk_done':'lk_undone'))})}); // 21.11 (гравчиня Sonia): 📌 закріпити річ — не продасться й не розбереться
 $('p-bag').querySelectorAll('[data-gsock]').forEach(b=>b.onclick=()=>{fsub='gem';gemSel=+b.dataset.gsock;document.querySelector('.tabs button[data-t="forge"]').click()});
 $('sellC').onclick=()=>sellAsk(G.inv.filter(i=>i.r===0&&!(i.gm&&i.gm.length)&&!i.lk).map(i=>i.id),'sellC');
 $('disW').onclick=()=>{const n=(V.forge&&V.forge.junk)||0;if(!n){toast(ERR.no_junk);return}const m=G.dismode==='xp'?'xp':'shards';disAsk(worseIds(),m,m==='xp'?'disW_xp':'disW',()=>act('dismantleJunk',{mode:m},r=>toast(disMsg(r.out))))};
 $('p-bag').querySelectorAll('[data-bdm]').forEach(b=>b.onclick=()=>disModeSet(b.dataset.bdm)); // 18.12 (Влад): розбирати на досвід прямо в Сумці
 $('p-bag').querySelectorAll('[data-bdisr]').forEach(b=>b.onclick=()=>disRar(+b.dataset.bdisr)); // 09.11 (Влад): розбір гірших (без легендарних) на уламки прямо в Сумці
 $('sellW').onclick=()=>sellAsk(worseIds(),'sellW');
 $('autoS').onclick=()=>act('settings',{autoSell:!G.autoSell});
}
// ---------- ринок: за Попіл або Золото, речі й матеріали ----------
let mktData=null,mktBusy=false,mktMat=0,mktCur='ash';const mktF={slot:'',r:0,t:0,sort:'price',cur:'',hide:[],gl:0,gt:'',sp:'',ps:''}; // gl, gt — рівень і вид каменя; sp, ps, r — вид вихованця, слот і рідкість одягу
// 14.11 (Влад): «Показати лише» як у Сумці — сервер і далі отримує hide (решта рідкостей), show живе лише в клієнті
let mktShow=(()=>{try{const v=localStorage.getItem('gt_mkt_show2');return v===null?[4,5,6]:JSON.parse(v).filter(x=>x>=2&&x<=6)}catch(e){return[4,5,6]}})(); // 27.11 (Влад «Г»): за замовчуванням — легендарні й кращі; новий ключ, щоб діяло й для тих, хто вже щось вибирав
const mktShowSet=a=>{mktShow=a;mktF.hide=a.length?[2,3,4,5,6].filter(r=>!a.includes(r)):[];try{localStorage.setItem('gt_mkt_show2',JSON.stringify(a))}catch(e){}};mktShowSet(mktShow);
const curIc=c=>c==='gold'?'💰':'⚱️',curHave=c=>c==='gold'?G.gold:(G.ash||0);
let mktErrN=0;
const MKTAB={mat:'mat',pet:'pet',gem:'gem',pg:'pgear'},mktAshTab=()=>mktTab==='pet'||mktTab==='gem'||mktTab==='pg'; // вкладка → slot лота; вихованці, камені й одяг — лише за Попіл
const mkQ=()=>({...mktF,slot:MKTAB[mktTab]||mktF.slot||'items',t:mktTab==='mat'?mktF.t:0,r:mktTab==='pg'?mktF.r:0,...(mktAshTab()?{cur:'',hide:[]}:{})}); // 24.11: вихованці — лише за Попіл, фільтри валюти й рідкості речей їх не стосуються // 19.11: «Речі» — сервер віддає лоти без матеріалів
// 01.12 (Влад «Б»): легкий запит ринку — 'marketList' лише читає лоти (без стану гри й запису в базу; chatApi, як «Гонка»).
// Повна дія 'market' — лише коли є не забрана виручка (unpaid): сервер її зараховує, гра показує «Продано». Збій легкого запиту (напр. старий сервер) — повна дія, як раніше.
const mktLite=()=>chatApi('marketList',mkQ()).then(o=>{if(!o||!Array.isArray(o.lots))throw new Error('bad');const{unpaid,...d}=o;return{d,up:Number(unpaid)||0}});
// 26.12 (критик): поки відповідь ішла, гравець змінив фільтр чи вкладку — такі лоти не показуємо, а питаємо ще раз
let mktSeq=0;const mktK=()=>mktSeq+JSON.stringify(mkQ()); // mktSeq росте з кожною купівлею чи продажем: список, запитаний до неї, теж не беремо (щойно куплений лот повертався на екран)
function mktLoad(fullNow){if(mktBusy)return;mktBusy=true;const k0=mktK();const full=()=>act('market',mkQ(),r=>{if(k0===mktK())mktData=r.out;const g=r.out.got;if(g&&g.n){const x=[g.ash?'⚱️'+fmt(g.ash):'',g.gold?'💰'+fmt(g.gold):''].filter(Boolean).join(' + ');modal(`<div class="big">⚱️</div><h3>${T('mkt_sold_t')}</h3><p>${T('mkt_sold',{n:g.n,x,p:Math.round(r.out.fee*100)})}</p>`,T('ok'))}dirty.market=1});
 (fullNow?full():mktLite().then(x=>{if(x.up>0)return full();if(k0===mktK())mktData=x.d;dirty.market=1;flush()},()=>full())).finally(()=>{mktBusy=false;if(k0!==mktK()){dirty.market=1;flush()}else if(!mktData){mktErrN=Math.min(6,mktErrN+1);setTimeout(()=>{dirty.market=1;flush()},800*Math.pow(2,mktErrN))}else mktErrN=0})} // 15.11 (критик): після помилки — наростаюча пауза 1,6…51 с, не шторм запитів
const MKT_MAX={ash:1e6,gold:1e13}; // 18.11: межа ціни лота, як на сервері (MARKET.maxPrice) — гравець бачить, у чому помилка
const MKT_MIN={4:{ash:100,gold:1e6},5:{ash:300},6:{ash:600}}; // 22.11 (Влад): мінімальні ціни речей, як на сервері (MARKET.minPrice); вище вічної — як вічна
function mktMin(r){r=Math.min(r,6);return (mktData&&mktData.minP&&mktData.minP[r])||MKT_MIN[r]||null}
// 26.12 (критик): args.cur — валюта продажу, а не фільтр: лоти з такої відповіді не беремо (інакше після продажу за Золото видно лише лоти за золото); так само, якщо фільтр уже змінили
let mktHold=0,mktBuyN=0,mmV={q:'',p:''}; // mmV — введені кількість і ціна матеріалів
// коротка пауза, поки список зсувається під пальцем: другий тап поспіль не купує й не відкриває сусідній лот; ціни на цей час пригаслі
const mktDim=()=>$('p-market').classList.toggle('mwait',mktBuyN>0||Date.now()<mktHold);
function mktHoldSet(ms){mktHold=Math.max(mktHold,Date.now()+ms);mktDim();setTimeout(mktDim,mktHold-Date.now()+5)}
function mktAct(a,args,cb){const k0=mktK(),fa=document.activeElement,buy=a==='marketBuy';if(fa&&fa.closest&&fa.closest('#p-market'))fa.blur();if(buy){mktBuyN++;mktHoldSet(450)}
 act(a,{...mkQ(),...args},r=>{const same=k0===mktK()&&(args.cur===undefined||args.cur===mktF.cur);mktSeq++;if(r.out)mktData=same?r.out:mktData&&{...r.out,lots:mktData.lots.filter(l=>l.id!==args.lot)};mktWait=0;dirty.market=1;cb&&cb(r);if(buy){mktHoldSet(120);setTimeout(flush,0)}}).finally(()=>{if(buy){mktBuyN--;mktDim()}})}
// автооновлення не перемальовує вкладку, поки гравець вводить число, тримає відкритим системний список чи саме натискає кнопку; довше 15 с (у полі — 60 с без вводу) не чекаємо, щоб ціни не застаріли (flush кличе головний цикл, тож досить лишити dirty)
let mktInpAt=0,mktWait=0;const mktInpEl=e=>!!(e&&e.matches&&e.matches('#p-market input,#p-market select'));
['focusin','input'].forEach(k=>document.addEventListener(k,e=>{if(mktInpEl(e.target))mktInpAt=Date.now()},true));
['focusout','pointerdown'].forEach(k=>document.addEventListener(k,e=>{if(k==='pointerdown'?e.target.closest&&e.target.closest('#p-market'):mktInpEl(e.target))mktWait=Date.now()+400},true));
function mktAuto(){const a=document.activeElement,f=mktInpEl(a),n=Date.now();if(mktData&&(n<mktWait||f&&n-mktInpAt<(a.id?6e4:15e3))){dirty.market=1;return}
 renderMarket();const e=f&&a.id&&$(a.id);if(e&&e!==a){e.focus({preventScroll:true});const v=e.value;e.value='';e.value=v}} // курсор — у кінець числа: без цього він ставав на початок, і «15» + «0» давало «015»
function curChips(id,sel,lockAsh){return `<div class="chips" id="${id}">${['ash','gold'].map(c=>`<button data-cur="${c}" class="${sel===c?'act':''}" ${lockAsh&&c==='gold'?'disabled':''}>${T('cur_'+c)}</button>`).join('')}</div>`}
function bindCur(id,set){const w=$(id);if(!w)return;w.querySelectorAll('[data-cur]').forEach(b=>b.onclick=()=>{if(b.disabled)return;set(b.dataset.cur);w.querySelectorAll('[data-cur]').forEach(x=>x.classList.toggle('act',x===b))})}
function petSellCard(){const st=((G.pet&&G.pet.st)||[]).filter(x=>!PET_RACE.includes(x.sp)&&!PET_GUARD.includes(x.sp)),m=(mktData&&mktData.petMin)||{c:150,r:300};const g={};for(const x of st)g[x.sp]=(g[x.sp]||0)+1; // 28.11 (критик): Циклопеня не продається — на ринку його немає
 return `<details class="card mmat" data-mo="pet"${mktOpen.pet?' open':''}><summary><h4>🐾 ${T('mkt_pet_sell')}${st.length?' · '+st.length:''}</h4></summary><p class="hint">${T('mkt_pet_hint',{c:m.c,r:m.r,p:Math.round(((mktData&&mktData.fee)||.1)*100)})}</p>`+(st.length?Object.keys(g).map(sp=>`<div class="item"><div class="ic">${petIc(sp,0,1)}</div><div class="info"><div class="nm">${T('pet_'+sp)}${g[sp]>1?' ×'+g[sp]:''}</div><div class="sub">${T(PET_RARE.includes(sp)?'pet_kind_r':'pet_kind_c')} · ${T('mkt_pet_min',{n:petMinOf(sp)})}</div></div><div class="acts"><button class="btn" data-pss="${sp}">${T('mkt_put')}</button></div></div>`).join(''):`<p class="hint">${T('mkt_pet_none')}</p>`)+'</details>'}
function petSellDlg(sp){const st=(G.pet&&G.pet.st)||[],x=st.find(e=>e.sp===sp&&!e.b)||st.find(e=>e.sp===sp);if(!x)return;const mn=petMinOf(sp);
 modal(`<div class="big">${petIc(sp,1,1)}</div><h3>${T('pet_'+sp)}</h3><p class="hint">${T('mkt_pet_sell_h',{p:Math.round(((mktData&&mktData.fee)||.1)*100)})}</p><p class="hint">${T('mkt_pet_min',{n:mn})} · ${T('mkt_pet_ash')}</p><input id="psPrice" class="inp" type="number" min="${mn}" inputmode="numeric" placeholder="⚱️ ${T('mkt_price')} (≥ ${mn})">`,T('mkt_put'),()=>{const p=Math.floor(+$('psPrice').value||0);if(p<mn){toast(errT({message:'pet_min_price'}));return false}if(p>MKT_MAX.ash){toast(T('mkt_price_max',{n:fmt(MKT_MAX.ash),c:curIc('ash')}));return false}
  mktAct('marketSell',{kind:'pet',id:x.id,price:p},()=>{toast(T('mkt_listed'));haptic('medium');dirty.pet=1})})}
function marketSellDlg(id){const it=G.inv.find(i=>i.id===id);if(!it)return;const lock=it.r>=((mktData&&mktData.ashOnlyR)||5),mn=mktMin(it.r);let cur='ash';
 modal(`<div class="big">⚱️</div><h3 style="color:${RAR[it.r].c}">${itemName(it)}</h3><p class="hint">${T('mkt_sell_hint',{p:10})}</p>${it.gm&&it.gm.length?`<p class="hint">${sockView(it)} ${T('gem_mkt_warn')}</p>`:''}${curChips('mCur','ash',lock)}${lock?`<p class="hint">${T('mkt_ash_only')}</p>`:''}${mn?`<p class="hint">${T('mkt_min',{v:Object.entries(mn).map(([c,v])=>curIc(c)+' '+fmt(v)).join(' · ')})}</p>`:''}<input id="mPrice" class="inp" type="number" min="1" inputmode="numeric" placeholder="${T('mkt_price')}" style="width:100%"><div class="row"><button class="btn" id="mNo">${T('cancel')}</button></div>`,T('mkt_put'),()=>{const p=Math.floor(+$('mPrice').value||0);if(p<1){toast(T('mkt_price_bad'));return false}if(p>MKT_MAX[cur]){toast(T('mkt_price_max',{n:fmt(MKT_MAX[cur]),c:curIc(cur)}));return false}if(mn&&mn[cur]&&p<mn[cur]){toast(T('mkt_min_bad',{n:fmt(mn[cur]),c:curIc(cur)}));return false}mktAct('marketSell',{id,price:p,cur},()=>toast(T('mkt_listed')))});
 setTimeout(()=>{bindCur('mCur',c=>cur=c);const n=$('mNo');if(n)n.onclick=()=>{queue.shift();showModal()};const i=$('mPrice');if(i)i.focus()},0)}
let mkMineF='all';
const mktBack=id=>{const l=((mktData&&mktData.mine)||[]).find(x=>x.id===+id),k=l&&l.item&&l.item.kind;return T(k==='gem'?'mkt_back_gem':k==='pgear'?'mkt_back_pg':'mkt_cancelled')}; // куди повернулось зняте: камінь — у Кузню, одяг — у сумку вихованця
function mktMine(){ // 18.11 (Влад «А»): «📦 Мої лоти» — кнопка в панелі ринку, усі свої лоти (речі й матеріали) з фільтром і «Зняти»
 const M=mktData||{mine:[],maxLots:10},isM=l=>l.item&&l.item.kind==='mat',L=M.mine.filter(l=>mkMineF==='all'||(mkMineF==='mat'?isM(l):!isM(l)));
 const row=l=>{const v=lotView(l);if(!v)return '';return `<div class="item" style="border-left-color:${v.c}"><div class="ic">${v.ic}</div><div class="info"><div class="nm">${v.nm}</div><div class="sub">${v.sub?v.sub+' · ':''}${curIc(l.cur)} ${fmt(l.price)}</div>${M.ttl&&Date.now()-Date.parse(l.created_at)>M.ttl?`<div class="sub" style="color:#e0a050">⌛ ${T('mkt_expired')}</div>`:''}</div><div class="acts"><button class="btn" data-mmc="${l.id}">${T('mkt_cancel')}</button></div></div>`};
 const nI=M.mine.filter(l=>!isM(l)).length,nM=M.mine.length-nI;
 modal(`<h3>📦 ${T('mkt_mine',{n:M.mine.length,m:M.maxLots})}</h3><div class="chips">${[['all',T('mkt_f_all')+' · '+M.mine.length],['it',T('mkt_f_items')+' · '+nI],['mat',T('mkt_f_mats')+' · '+nM]].map(([k,t])=>`<button data-mmf="${k}" class="${mkMineF===k?'act':''}">${t}</button>`).join('')}</div>
  <div class="mhist">${L.length?L.map(row).join(''):`<p class="hint">${T(M.mine.length?'mkt_f_none':'mkt_mine_none')}</p>`}</div>`,null,null,()=>{
  document.querySelectorAll('#mbox [data-mmf]').forEach(b=>b.onclick=()=>{mkMineF=b.dataset.mmf;queue.shift();showModal();mktMine()});
  document.querySelectorAll('#mbox [data-mmc]').forEach(b=>b.onclick=()=>{b.disabled=true;const bk=mktBack(b.dataset.mmc);mktAct('marketCancel',{lot:+b.dataset.mmc},()=>{toast(bk);queue.shift();showModal();mktMine()})})},'mmine')}
function mktHist(){api('marketHist').then(r=>{const o=r.out||{},d=x=>{if(!x)return '';const t=new Date(x);return String(t.getDate()).padStart(2,'0')+'.'+String(t.getMonth()+1).padStart(2,'0')+' '+String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0')};
 const sum=(a,k)=>['ash','gold'].map(c=>{const v=a.filter(l=>(l.cur||'ash')===c).reduce((z,l)=>z+(l[k]||0),0);return v?curIc(c)+' '+fmt(v):''}).filter(Boolean).join(' · ')||'—';
 const row=(l,sub)=>{const v=lotView(l);if(!v)return '';return `<div class="item" style="border-left-color:${v.c}"><div class="ic">${v.ic}</div><div class="info"><div class="nm">${v.nm}</div>${l.item.kind==='pgear'?`<div class="sub">${v.sub}</div>`:''}<div class="sub">${sub}</div></div></div>`};
 const S=o.sold||[],B=o.bought||[];
 modal(`<h3>📜 ${T('mkt_hist')}</h3><div class="mhist"><h4>💰 ${T('mkt_h_sold',{n:S.length})}</h4>${S.length?`<p class="hint">${T('mkt_h_got')}: ${sum(S,'net')}</p>`+S.map(l=>row(l,`${d(l.sold)} · ${curIc(l.cur)} ${fmt(l.price)} → ${T('mkt_h_net')} ${fmt(l.net)}`)).join(''):`<p class="hint">${T('mkt_h_none')}</p>`}
  <h4>🛒 ${T('mkt_h_bought',{n:B.length})}</h4>${B.length?`<p class="hint">${T('mkt_h_spent')}: ${sum(B,'price')}</p>`+B.map(l=>row(l,`${d(l.sold)} · ${curIc(l.cur)} ${fmt(l.price)}${l.from?' · '+esc(l.from):''}`)).join(''):`<p class="hint">${T('mkt_h_none')}</p>`}</div>`,null,null,null,'mhist')}).catch(e=>toast(errT(e)))} // 18.11 (гравець Хасан): своя історія ринку — продане (з виручкою після комісії) і куплене, останні 50
// 24.11 (Влад): ринок вихованців — повтори з Лігва за Попіл, звичайний від 150, рідкісний (Привид, Фенікс) від 300
const PET_RARE=['ghost','phoenix'],PET_RACE=['cyc'],petMinOf=sp=>{const m=(mktData&&mktData.petMin)||{c:150,r:300};return PET_RARE.includes(sp)?m.r:m.c};
function lotView(l){const it=l.item||{};
 if(it.kind==='pet'){const sp=it.sp,rare=PET_RARE.includes(sp),hv=G.pet&&G.pet.list&&G.pet.list[sp];return {c:rare?'#b06cff':'#6fae6f',ic:petIc(sp,0,1),nm:T('pet_'+sp),sub:T(rare?'pet_kind_r':'pet_kind_c')+(it.b?' · '+T('mkt_pet_b'):''),st:hv&&hv.s<5?'⭐ '+((hv.d||0)>=1?T('mkt_pet_up2',{s2:hv.s+1}):T('mkt_pet_up',{s:hv.s,d:hv.d||0})):hv&&hv.s<(p2().max||10)?'🫙 '+T('mkt_pet_jar',{s:hv.s}):hv?'🐾 '+T('mkt_pet_have10'):'✨ '+T('mkt_pet_new')}} /* 18.12 (Влад): ★5–9 — у банку зірок */ // 24.11 (Влад «В»): вид нижче ★5 — куплений зливається в зірки
 if(it.kind==='mat'){const u=l.price/Math.max(1,it.n|0);return {c:'#8a7a5a',ic:RIC('m'+((it.m|0)+1)),nm:T('mat_w')+' '+MATN[it.m]+' ×'+fmt(it.n),sub:T('mkt_unit',{p:curIc(l.cur)+' '+(u>=100?fmt(Math.round(u)):String(Math.round(u*100)/100).replace('.',LANG==='en'?'.':','))}),st:''}} // 19.11: ціна за 1 шт
 if(it.kind==='gem'){const n=it.n||1,lv=mkx().gem.lvl[+it.k[1]]||0,b=gemBest(it.k);return {c:GEMC[it.k[0]],ic:gemIc(it.k,1),nm:gemName(it.k)+(n>1?' ×'+n:''),sub:n>1?T('mkt_unit',{p:'⚱️ '+fmt(Math.round(l.price/n))}):'',st:b?T('mkt_gem_eff',{x:gemTxt(it.k,b.il,b),s:SLOT[b.slot].n}):'',no:G.lvl<lv?'🔒 '+T('lvl',{n:lv}):''}} // 26.12 (Влад): камені III–V
 if(it.kind==='pgear'){const P=G.pet||{},hv=(P.list||{})[it.sp],w=((P.eqs||{})[it.sp]||{})[it.slot],star=mkx().pg.star[it.r]||0,np=!P.act,no=np||(star&&(!hv||hv.s<star));
  return {c:RAR[it.r].c,ic:gearIc(it),nm:`<span style="color:${RAR[it.r].c}">${T('pslot_'+it.slot)}</span>`,sub:petIc(it.sp,0,hv?hv.l:1)+' '+T('pet_'+it.sp)+' · '+RAR[it.r].n+' · '+T('lvl',{n:it.il}).replace(' ','\u00a0'),st:pgSt(it)+`<br><small>${np?'🔒 '+T('mkt_pg_act'):no?'🔒 '+T('mkt_pg_star',{p:T('pet_'+it.sp),s:star}):!hv?'⚠️ '+T('mkt_pg_nopet',{p:T('pet_'+it.sp)}):hv.l<it.il?'⚠️ '+T('mkt_pg_low',{l:hv.l,n:it.il}):w?T('mkt_pg_worn',{x:RAR[w.r].n+' · '+T('lvl',{n:w.il})}):'✨ '+T('mkt_pg_empty')}</small>`,no:np?'🔒 🐾':no?'🔒 ★'+star:''}} // одяг вихованця
 if(!SLOT[it.slot])return null;const eq=G.eq[it.slot];
 return {c:RAR[it.r].c,ic:gearIc(it),nm:`<span style="color:${RAR[it.r].c}">${itemName(it)}</span>`,sub:RAR[it.r].n+' · '+T('lvl',{n:it.il})+powTag(it),st:statLine(it.st,eq?fullSt(eq):{},gemSum(it))}}
// 26.12 (Влад «Одяг і камені III–V»): продаж каменів і одягу вихованців; числа — з сервера (MKX), запасні — ті самі
const MKX0={pg:{il:25,min:{3:50,4:200,5:750},star:{5:7}},gem:{min:{3:40,4:150,5:600},lvl:{4:50,5:70},lot:3,week:15,days:7}},mkx=()=>(mktData&&mktData.mkx)||MKX0;
const gemBest=k=>{const a=SLOTS.map(x=>G.eq[x]).filter(it=>it&&sockN(it));return a.sort((x,y)=>(sockN(y)>(y.gm||[]).length)-(sockN(x)>(x.gm||[]).length)||y.il-x.il)[0]}; // річ, де видно користь каменя: спершу з вільним гніздом, потім вищого рівня
const pgSellOk=it=>!!mkx().pg.min[it.r]&&it.il>=mkx().pg.il&&!!it.sp&&!PET_RACE.includes(it.sp)&&!PET_GUARD.includes(it.sp);
const mktFeeP=()=>Math.round(((mktData&&mktData.fee)||.1)*100);
function gemSellCard(){const C=mkx().gem,L=[5,4,3].flatMap(l=>GEMS.map(t=>t+l)).filter(k=>C.min[+k[1]]&&((G.gems||{})[k]||0)>0),used=(mktData&&mktData.gemUsed)||0,full=used>=C.week;
 return `<details class="card mmat" data-mo="gem"${mktOpen.gem?' open':''}><summary><h4>◆ ${T('mkt_gem_sell')}${L.length?' · '+fmt(L.reduce((a,k)=>a+G.gems[k],0)):''}</h4></summary><p class="hint">${gemHint()}</p><p class="hint${full?' lack':''}">${T('mkt_gem_week',{u:used,m:C.week,d:C.days})}</p>`+(L.length?L.map(k=>`<div class="item"><div class="ic">${gemIc(k,1)}</div><div class="info"><div class="nm">${gemName(k)} ×${fmt(G.gems[k])}</div><div class="sub">${T('mkt_from1',{n:C.min[+k[1]]})}</div></div><div class="acts"><button class="btn" data-gss="${k}" ${full?'disabled':''}>${T('mkt_put')}</button></div></div>`).join(''):`<p class="hint">${T('mkt_gem_none')}</p>`)+'</details>'}
function gemSellDlg(k){const C=mkx().gem,mn=C.min[+k[1]],mx=Math.min(C.lot,(G.gems||{})[k]||0,C.week-((mktData&&mktData.gemUsed)||0));if(mx<1)return;let n=1;
 modal(`<div class="big">${gemIc(k,1)}</div><h3>${gemName(k)}</h3><p class="hint">${T('mkt_pet_sell_h',{p:mktFeeP()})}</p><div class="chips" id="gsN">${Array.from({length:mx},(_,i)=>`<button data-gsn="${i+1}" class="${i?'':'act'}">×${i+1}</button>`).join('')}</div><p class="hint" id="gsMin"></p><input id="gsPrice" class="inp" type="number" inputmode="numeric" style="width:100%">`,T('mkt_put'),()=>{const p=Math.floor(+$('gsPrice').value||0);if(p<mn*n){toast(T('mkt_min_lot',{n:mn*n}));return false}if(p>MKT_MAX.ash){toast(T('mkt_price_max',{n:fmt(MKT_MAX.ash),c:curIc('ash')}));return false}
  mktAct('marketSell',{kind:'gem',k,n,price:p},()=>{toast(T('mkt_listed'));haptic('medium');dirty.forge=1})},()=>{const up=()=>{$('gsMin').textContent=T('mkt_min_lot',{n:mn*n});$('gsPrice').placeholder='⚱️ '+T('mkt_price_lot',{n})+' (≥ '+mn*n+')'};up();document.querySelectorAll('#gsN [data-gsn]').forEach(b=>b.onclick=()=>{n=+b.dataset.gsn;document.querySelectorAll('#gsN [data-gsn]').forEach(x=>x.classList.toggle('act',x===b));up()})})}
const pgRow=it=>`<div class="item" style="border-left-color:${RAR[it.r].c}"><div class="ic">${gearIc(it)}</div><div class="info"><div class="nm" style="color:${RAR[it.r].c}">${T('pslot_'+it.slot)}</div><div class="sub">${petIc(it.sp,0,1)} ${RAR[it.r].n} · ${T('lvl',{n:it.il})}</div><div class="st">${pgSt(it)}</div></div><div class="acts"><button class="btn" data-pgs="${it.id}">${T('mkt_put')}</button></div></div>`;
const gemHint=()=>{const C=mkx().gem;return T('mkt_gem_hint',{a:C.min[3],b:C.min[4],c:C.min[5],lb:C.lvl[4],lc:C.lvl[5],n:C.lot,p:mktFeeP()})},pgHint=()=>{const C=mkx().pg;return T('mkt_pg_hint',{a:C.min[3],b:C.min[4],c:C.min[5],l:C.il,s:C.star[5],p:mktFeeP()})}; // той самий текст — у «Правилах» вкладки й у картці продажу
function pgSellCard(){const C=mkx().pg,L=((G.pet&&G.pet.inv)||[]).filter(pgSellOk).sort((a,b)=>b.r-a.r||b.il-a.il);
 return `<details class="card mmat" data-mo="pg"${mktOpen.pg?' open':''}><summary><h4>${PGIC.saddle} ${T('mkt_pg_sell')}${L.length?' · '+L.length:''}</h4></summary><p class="hint">${pgHint()}</p>`+(L.length?L.map(pgRow).join(''):`<p class="hint">${T('mkt_pg_none')}</p>`)+'</details>'}
function pgSellDlg(id){const it=((G.pet&&G.pet.inv)||[]).find(x=>x.id===id);if(!it||!pgSellOk(it))return;const mn=mkx().pg.min[it.r];
 modal(`<div class="big">${gearIc(it,1)}</div><h3 style="color:${RAR[it.r].c}">${T('pslot_'+it.slot)}</h3><p class="hint">${T('pet_'+it.sp)} · ${RAR[it.r].n} · ${T('lvl',{n:it.il})}</p><div class="st">${pgSt(it)}</div><p class="hint">${T('mkt_pet_sell_h',{p:mktFeeP()})}</p><input id="pgPrice" class="inp" type="number" inputmode="numeric" placeholder="⚱️ ${T('mkt_price')} (≥ ${mn})" style="width:100%">`,T('mkt_put'),()=>{const p=Math.floor(+$('pgPrice').value||0);if(p<mn){toast(T('mkt_min_lot',{n:mn}));return false}if(p>MKT_MAX.ash){toast(T('mkt_price_max',{n:fmt(MKT_MAX.ash),c:curIc('ash')}));return false}
  mktAct('marketSell',{kind:'pgear',id,price:p},()=>{toast(T('mkt_listed'));haptic('medium');dirty.pet=1})})}
let mktOpen={},mktTab=(()=>{try{const t=localStorage.getItem('gt_mkt_tab');return MKTAB[t]?t:'it'}catch(e){return 'it'}})(); // 19.11 (Влад): підвкладки ринку — речі й матеріали; 24.11 — і вихованці
// 01.12: ринок малюється порціями — mktN лотів на екрані; нові фільтри чи вкладка (mktData=null) знову з MKT_STEP, автооновлення раз на 30 с і купівля — кількість не скидають
const MKT_STEP=30;let mktN=MKT_STEP,mktIO=null;
const mktMoreBtn=n=>`<div class="mmore"><button class="btn" data-mmore>⏬ ${T('mkt_more',{n:Math.min(n,MKT_STEP),m:n})}</button></div>`;
function mktScroller(e){for(let p=e&&e.parentElement;p&&p!==document.body;p=p.parentElement){const o=getComputedStyle(p).overflowY;if((o==='auto'||o==='scroll')&&p.scrollHeight>p.clientHeight)return p}return null}
// кнопка «Показати ще» внизу списку; поки вона за 600 px від краю екрана — дописуємо наступну порцію самі (IntersectionObserver), без перемальовування вкладки
function mktMoreOn(el,more){if(mktIO){mktIO.disconnect();mktIO=null}
 const hook=()=>{const box=el.querySelector('.mmore');if(!box)return;const go=()=>{if(!box.isConnected)return;if(mktIO){mktIO.disconnect();mktIO=null}const w=more();if(!w){box.remove();return}box.replaceWith(...w.childNodes);hook()};
  box.querySelector('[data-mmore]').onclick=go;
  if(typeof IntersectionObserver==='function'){mktIO=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting))go()},{root:mktScroller(el),rootMargin:'600px 0px'});mktIO.observe(box)}};
 hook()}
// 26.12 (Влад): «все на купі» — рідкості випадним списком (можна кілька), решта фільтрів сіткою 2×2 без обрізаних назв, правила й «Продати» згорнуті
const mktRarNm=()=>{const a=[...mktShow].sort();return a.length%5?`<b style="color:${RAR[a[0]].c}">${RAR[a[0]].n}</b>${a.length>1?`<i>+${a.length-1}</i>`:''}`:T('mkt_all_r')};
const mktRarList=()=>`<button data-mh="0" class="${mktShow.length%5?'':'on'}" aria-pressed="${!(mktShow.length%5)}"><i></i>${T('mkt_all_r')}</button>`+[2,3,4,5,6].map(r=>`<button data-mh="${r}" class="${mktShow.includes(r)?'on':''}" aria-pressed="${mktShow.includes(r)}" style="--rc:${RAR[r].c}"><i></i>${RAR[r].n}</button>`).join('');
let mktRarWas=null; // що було вибрано, коли список відкрили; null — список закрито. Лоти перечитуємо один раз, при закритті
function mktRarClose(){if(mktRarWas===null)return;mktHoldSet(450);const ch=mktRarWas!==mktShow.join();mktRarWas=null;const b=$('mRar');if(b){b.parentElement.classList.remove('open');b.setAttribute('aria-expanded','false')}if(!ch)return;mktData=null;if(tab==='market')renderMarket();else dirty.market=1}
document.addEventListener('click',e=>{if(mktRarWas===null||!e.isTrusted)return;if(tab!=='market'||!e.target.closest('#p-market,#modal')){mktRarClose();return}if(!e.target.closest('#modal')&&(!e.target.closest('.mrar')||e.target.classList.contains('mrar'))){e.preventDefault();e.stopPropagation();mktRarClose()}},true);document.addEventListener('keydown',e=>{if(e.key==='Escape')mktRarClose()}); // тап поза списком лише закриває його, а не купує лот під пальцем
const MKNUM={t:1,gl:1,r:1},PG_SPS=['wolf','golem','raven','owl','ghost','phoenix']; // числові фільтри; види, чий одяг продається
function renderMarket(){
 const el=$('p-market');
 if(!mktData){mktN=MKT_STEP;if(mktIO){mktIO.disconnect();mktIO=null}el.innerHTML=`<div class="empty">${T('loading')}</div>`;mktLoad();return}
 const M=mktData;
 live('mkt',()=>{const k0=mktK();return mktLite().then(x=>{if(x.up>0){mktLoad(1);return null}return k0===mktK()&&mktRarWas===null?x.d:null})},o=>{if(same(o,mktData))return false;mktData=o;return true},3e4);
 let h=`<div class="chestbar" style="background:var(--panel);border-color:var(--line)">⚱️<span>${fmt(G.ash||0)} · 💰${fmt(G.gold)}</span><button class="btn" id="mMine">📦 ${M.mine.length}/${M.maxLots}</button><button class="btn" id="mHist">📜 ${T('mkt_hist')}</button><button class="btn" id="mRef">🔄</button></div>`;
 const have=(G.mats||[])[mktMat]||0,isMat=mktTab==='mat',isGem=mktTab==='gem',isPg=mktTab==='pg',isIt=!MKTAB[mktTab];
 const isPet=mktTab==='pet',fOn=isGem?mktF.gl||mktF.gt:isPg?mktF.sp||mktF.ps||mktF.r:!isPet&&((isIt&&(mktShow.length%5||mktF.slot))||(isMat&&mktF.t)||mktF.cur);
 h+=`<div class="chips mtabs"><button data-mt="it" class="${isIt?'act':''}">${T('mkt_items')}</button><button data-mt="mat" class="${isMat?'act':''}">${T('mkt_mats').replace('⛏️ ','')}</button><button data-mt="pet" class="${isPet?'act':''}">${T('mkt_pets')}</button><button data-mt="gem" class="${isGem?'act':''}">${T('sub_gem')}</button><button data-mt="pg" class="${isPg?'act':''}">${T('mkt_pgs')}</button></div><div class="mtop"><details class="mrul" data-mo="rul"${mktOpen.rul?' open':''}><summary>${T('mkt_rules')}</summary><p class="hint">${isGem?gemHint()+' '+T('mkt_ttl'):isPg?pgHint()+' '+T('mkt_ttl'):T('mkt_hint',{p:Math.round(M.fee*100),r:RAR[M.minR].n})}</p></details>${fOn||(!isPet&&mktF.sort!=='price')?`<button class="mrst" id="mRst">✕ ${T('bag_reset')}</button>`:''}</div>`;
 if(isPet)h+=petSellCard();
 if(isGem)h+=gemSellCard();
 if(isPg)h+=pgSellCard();
 if(isMat)h+=`<details class="card mmat" data-mo="mat"${mktOpen.mat?' open':''}><summary><h4>⛏️ ${T('mkt_sell_mats')}</h4></summary><div class="chips">${[0,1,2,3].map(m=>`<button data-mm="${m}" class="${mktMat===m?'act':''}">${MATN[m]} · ${fmt((G.mats||[])[m]||0)}</button>`).join('')}</div>${curChips('mmCur',mktCur,false)}
  <div class="row" style="align-items:center"><input id="mmQty" class="inp" type="number" min="1" inputmode="numeric" placeholder="${T('mkt_qty')} (${fmt(have)})" value="${mmV.q}"><input id="mmPrice" class="inp" type="number" min="1" inputmode="numeric" placeholder="${T('mkt_price')}" value="${mmV.p}"><button class="btn pri" id="mmGo" ${have?'':'disabled'}>${T('mkt_put')}</button></div></details>`;
 const mSel=(k,a)=>`<label class="msel"><select data-msel="${k}">${a.map(([v,t])=>`<option value="${v}" ${String(mktF[k]||(MKNUM[k]?0:''))===String(v)?'selected':''}>${t}</option>`).join('')}</select></label>`;
 const mSort=(isPet?['price','new']:['price','lvl','new']).map(k=>[k,'↕ '+T((isMat?({price:'mkt_sort_unit',lvl:'mkt_sort_qty'})[k]:isGem&&k==='price'?'mkt_sort_unit':0)||'mkt_sort_'+k)]),mCurs=['','ash','gold'].map(c=>[c,c?T('cur_'+c):T('mkt_all_cur')]);
 h+=`<div class="mflt">`+(isPet?'':isGem?mSel('gl',[0,3,4,5].map(l=>[l,l?T('lvl',{n:ROM[l-1]}):T('mkt_gem_all_l')]))+mSel('gt',['',...GEMS].map(t=>[t,t?T('gem_'+t):T('mkt_gem_all_t')])):isPg?mSel('sp',['',...PG_SPS].map(x=>[x,x?T('pet_'+x):T('mkt_pg_all_p')]))+mSel('ps',['',...PGSLOTS].map(x=>[x,x?T('pslot_'+x):T('mkt_pg_all_s')]))+mSel('r',[0,...Object.keys(mkx().pg.min).map(Number)].map(x=>[x,x?RAR[x].n:T('mkt_all_r')])):isMat?mSel('t',[0,1,2,3,4].map(t=>[t,t?T('mat_w')+' '+MATN[t-1]:T('mkt_all_mats')])) // 19.11 (Влад): матеріали — фільтр за тиром
  :`<div class="mrar${mktRarWas!==null?' open':''}"><button class="mrarb" id="mRar" aria-expanded="${mktRarWas!==null}"><span>${mktRarNm()}</span></button><div class="mrarl"><div>${mktRarList()}</div><button class="btn pri" id="mRarOk">${T('mkt_show_lots')}</button></div></div>`+mSel('slot',['',...SLOTS].map(f=>[f,f?SLOT[f].n:T('mkt_all_slots')])))
  +(mktAshTab()?'':mSel('cur',mCurs))+mSel('sort',mSort)+`</div>`;
 // 01.12 (Влад: «вкладка ринку довго грузиться… щоб по трохи список вигружався»): спершу MKT_STEP лотів, далі ще по MKT_STEP, коли гравець догортає до кінця.
 // Сервер віддає ті самі до 200 лотів (~45 КБ) — довго було малювати 200 карток на телефоні (замір, CPU ×4: 670 мс → ~230 мс).
 const LL=M.lots.filter(l=>{const it=l.item||{},kd=it.kind;return isIt?!kd&&!!SLOT[it.slot]:kd===MKTAB[mktTab]}); // 19.11: сервер не віддає slot у лоті — вид лота видно з item.kind; 24.11 — вихованці окремо; річ без відомого слота lotView не малює
 const mRow=l=>{const v=lotView(l);if(!v)return '';const mi=l.item&&!l.item.kind&&SLOT[l.item.slot]?` data-mi="${l.id}"`:'';return `<div class="item" style="border-left-color:${v.c}"><div class="ic"${mi}>${v.ic}</div><div class="info"><div class="nm"${mi}>${v.nm}</div><div class="sub">${v.sub?v.sub+' · ':''}${esc(l.seller||'')}</div>${v.st?`<div class="st">${v.st}</div>`:''}</div><div class="acts"><button class="btn pri" data-mb="${l.id}" ${!v.no&&curHave(l.cur)>=l.price?'':'disabled'}>${curIc(l.cur)} ${fmt(l.price)}</button>${v.no&&!l.item.slot?`<small class="mno">${v.no}</small>`:''}</div></div>`};
 mktN=Math.max(MKT_STEP,Math.min(mktN,LL.length));
 h+=LL.slice(0,mktN).map(mRow).join('')+(LL.length>mktN?mktMoreBtn(LL.length-mktN):'');
 if(!LL.length)h+=`<div class="empty">${T(fOn?'mkt_f_none':'mkt_empty')}</div>`;
 el.innerHTML=h;
 if(!el.dataset.ci){el.dataset.ci=1;el.addEventListener('click',e=>{const x=e.target.closest('[data-mi]');if(!x||Date.now()<mktHold)return;const l=((mktData&&mktData.lots)||[]).find(z=>z.id===+x.dataset.mi);if(l&&l.item&&SLOT[l.item.slot])itemCard(l.item,l.seller||'')})} // 04.12 (Влад): картка речі й на Ринку; одна делегація — порції «Показати ще» теж
 $('mRef').onclick=()=>{mktData=null;renderMarket()};$('mHist').onclick=mktHist;$('mMine').onclick=()=>mktMine();
 el.querySelectorAll('details[data-mo]').forEach(d=>d.ontoggle=()=>{mktOpen[d.dataset.mo]=d.open});
 if($('mRar')){const bR=()=>el.querySelectorAll('[data-mh]').forEach(b=>b.onclick=()=>{const r=+b.dataset.mh,a=!r?[]:mktShow.includes(r)?mktShow.filter(x=>x!==r):[...mktShow,r];mktShowSet(a);haptic('light');el.querySelector('.mrarl>div').innerHTML=mktRarList();$('mRar').firstChild.innerHTML=mktRarNm();bR()});bR();
  $('mRar').onclick=()=>{haptic('light');if(mktRarWas!==null)return mktRarClose();mktRarWas=mktShow.join();$('mRar').parentElement.classList.add('open');$('mRar').setAttribute('aria-expanded','true');el.querySelector('.mrarl').scrollIntoView({block:'nearest'})};$('mRarOk').onclick=mktRarClose}
 {const rb=$('mRst');if(rb)rb.onclick=()=>{Object.assign(mktF,isGem?{gl:0,gt:'',sort:'price'}:isPg?{sp:'',ps:'',r:0,sort:'price'}:isMat?{t:0,cur:'',sort:'price'}:{slot:'',cur:'',sort:'price'});if(isIt)mktShowSet([]);haptic('light');mktData=null;renderMarket()}}
 el.querySelectorAll('[data-msel]').forEach(sel=>sel.onchange=()=>{const k=sel.dataset.msel;mktF[k]=MKNUM[k]?+sel.value:sel.value;mktData=null;renderMarket()});
 el.querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{const t=b.dataset.mt;if(t===mktTab)return;mktTab=t;try{localStorage.setItem('gt_mkt_tab',t)}catch(e){}mktF.slot='';if(t==='pet'&&mktF.sort==='lvl')mktF.sort='price';haptic('light');mktData=null;renderMarket()});
 el.querySelectorAll('[data-gss]').forEach(b=>b.onclick=()=>gemSellDlg(b.dataset.gss));el.querySelectorAll('[data-pgs]').forEach(b=>b.onclick=()=>pgSellDlg(+b.dataset.pgs));
 el.querySelectorAll('[data-pss]').forEach(b=>b.onclick=()=>petSellDlg(b.dataset.pss));
 el.querySelectorAll('[data-mm]').forEach(b=>b.onclick=()=>{mktMat=+b.dataset.mm;renderMarket()});
 bindCur('mmCur',c=>mktCur=c);
 if($('mmGo')){$('mmQty').oninput=e=>{mmV.q=e.target.value};$('mmPrice').oninput=e=>{mmV.p=e.target.value}}
 if($('mmGo'))$('mmGo').onclick=()=>{const q=Math.floor(+$('mmQty').value||0),p=Math.floor(+$('mmPrice').value||0);if(q<1||q>((G.mats||[])[mktMat]||0)){toast(ERR.no_mats);return}if(p<1){toast(T('mkt_price_bad'));return}if(p>MKT_MAX[mktCur]){toast(T('mkt_price_max',{n:fmt(MKT_MAX[mktCur]),c:curIc(mktCur)}));return}mktAct('marketSell',{kind:'mat',m:mktMat,n:q,price:p,cur:mktCur},()=>{mmV={q:'',p:''};toast(T('mkt_listed'))})};
 const mBuy=b=>b.onclick=()=>{if(Date.now()<mktHold)return;const l=M.lots.find(x=>x.id===+b.dataset.mb),it=l&&l.item||{},buy=()=>mktAct('marketBuy',{lot:+b.dataset.mb},r=>{const g=r.out&&r.out.bought;toast(g&&g.kind==='pet'?(g.to==='star'?T(g.d?'mkt_pet_got_dup':'mkt_pet_got_up',{p:T('pet_'+g.sp),s:g.s,d:g.d}):T(g.to==='st'?'mkt_pet_got_st':'mkt_pet_got_list',{p:T('pet_'+g.sp)})):g&&g.kind==='gem'?T('mkt_gem_got',{g:gemName(g.k)+(g.n>1?' ×'+g.n:'')}):g&&g.kind==='pgear'?T('mkt_pg_got'):T('mkt_bought'));haptic('medium');if(g&&(g.kind==='pet'||g.kind==='pgear'))dirty.pet=1;if(g&&g.kind==='gem')dirty.forge=1});
  if(it.kind==='pgear'){const hv=G.pet&&G.pet.list&&G.pet.list[it.sp];if(((G.pet&&G.pet.inv)||[]).length>=30){toast(errT({message:'pbag_full'}));return}
   if(!hv||hv.l<it.il)return modal(`<div class="big">${gearIc(it,1)}</div><h3>${T('mkt_pg_q')}</h3><p class="hint">${hv?T('mkt_pg_low',{l:hv.l,n:it.il}):T('mkt_pg_nopet',{p:T('pet_'+it.sp)})}</p>`,`⚱️ ${fmt(l.price)}`,buy)} // одяг, який зараз не подіє, — лише після підтвердження
  if(it.kind!=='pet')return buy(); // 24.11: вихованець — підтвердження: куди він піде
  const hv=G.pet&&G.pet.list&&G.pet.list[it.sp],up=!!hv&&hv.s<5,st=(G.pet&&G.pet.st)||[];if(hv&&!up&&st.length>=pstMax()){toast(errT({message:'pet_store_full'}));return} // 24.11 (Влад «В»): у Лігво — лише вид на ★5
  const s0=up?hv.s:0,d0=up?(hv.d||0):0,d1=d0+1,s2=d1>=2?s0+1:s0,d2=d1>=2?d1-2:d1,nm=T('pet_'+it.sp);
  modal(`<div class="big">${petIc(it.sp,1,1)}</div><h3>${T('mkt_pet_buy_q',{p:nm,n:fmt(l.price)})}</h3><p class="hint">${up?T(s2>=5?'mkt_pet_up_h5':'mkt_pet_up_h',{p:nm,s:s0,d:d0,s2,d2}):hv?T(hv.s<(p2().max||10)?'mkt_pet_jar_h':'mkt_pet_have_h',{p:nm,n:st.length,m:pstMax(),s:hv.s,k:p2().per}):T('mkt_pet_new_h')}</p>`,`⚱️ ${fmt(l.price)}`,buy)};
 el.querySelectorAll('[data-mb]').forEach(mBuy);
 mktMoreOn(el,()=>{const add=LL.slice(mktN,mktN+MKT_STEP);if(!add.length)return;mktN+=add.length;const w=document.createElement('div');w.innerHTML=add.map(mRow).join('')+(LL.length>mktN?mktMoreBtn(LL.length-mktN):'');w.querySelectorAll('[data-mb]').forEach(mBuy);return w});
 el.querySelectorAll('[data-mc]').forEach(b=>b.onclick=()=>{const bk=mktBack(b.dataset.mc);mktAct('marketCancel',{lot:+b.dataset.mc},()=>toast(bk))});
}
function disMsg(o){return T('dismantled',{n:o.n})+(o.shards?' · +🔩'+fmt(o.shards):'')+(o.xp?' · +✨'+fmt(o.xp):'')}
// 13.11 (Влад): розібрати всі речі однієї рідкості (зелені / сині / фіолетові) — з сумки, без каменів і вкладених зірок; кращі за надіте (і на майбутнє — вищого рівня) лишаємо
function disRarIds(r){return G.inv.filter(i=>i.r===r&&!(i.gm&&i.gm.length)&&!i.lk&&!(i.sr||i.rr)&&!((powDelta(i)||0)>0)).map(i=>i.id)}
function disRar(r){const ids=disRarIds(r);if(!ids.length)return;const keep=G.inv.filter(i=>i.r===r&&!ids.includes(i.id)).length;
 const its=G.inv.filter(i=>ids.includes(i.id)),xp=G.dismode==='xp',sh=its.reduce((a,i)=>a+Math.round((i.r+1)*(i.r+1)*(1+i.il/10)),0);
 modal(`<div class="big">⚒️</div><p>${T('dis_rar_q',{n:ids.length,w:T('dis_r'+r).toLowerCase()})}</p>${xp?`<p class="hint">${T('to_xp')}</p>`:`<p><b>🔩 +${fmt(sh)}</b></p>`}${keep?`<p class="hint">${T('dis_rar_keep',{n:keep})}</p>`:''}`,T('dis_go'),()=>act('dismantle',{ids,mode:G.dismode},x=>{toast(disMsg(x.out));haptic('medium')}))}
function disModeSet(m){G.dismode=m==='xp'?'xp':'shards';try{localStorage.setItem('gt_dismode',G.dismode)}catch(e){}dirty.bag=1;dirty.forge=1;if($('p-bag')&&$('p-bag').offsetParent)renderBag();haptic('light')}
function dismantle(ids){act('dismantle',{ids,mode:G.dismode},r=>toast(disMsg(r.out)))}
// 14.11 (прохання Хасана): легендарну й вище — лише після підтвердження
function sellOneAsk(id){const it=G.inv.find(i=>i.id===id);if(!it)return;if(it.r<4){sell([id]);return}
 modal(`<div class="big">${gearIc(it,1)}</div><h3 style="color:${RAR[it.r].c}">${itemName(it)} ${starsOf(it)}</h3><p class="hint">${RAR[it.r].n} · ${T('lvl',{n:it.il})}${it.gm&&it.gm.length?' · 💎×'+it.gm.length:''}</p><p>${T('sell_ask')}</p>`,`${T('sell_yes')} · 💰${fmt(sellPrice(it))}`,()=>sell([id]))}
function sell(ids){if(!ids.length){toast(T('nothing_sell'));return}act('sell',{ids},r=>toast(T('sold',{g:fmt(r.out.gold)})))}
// 14.11 (Влад): «Продати гірші» / «Розібрати гірші» — спершу вікно, скільки буде золота / уламків / досвіду; галочка «Більше не питати» (на цьому пристрої)
const worseIds=()=>G.inv.filter(i=>i.r<4&&!(i.gm&&i.gm.length)&&!i.lk&&G.eq[i.slot]&&itemScore(i)<=itemScore(G.eq[i.slot])).map(i=>i.id);
const disXpOf=it=>Math.round(6*0.72*Math.pow(1.07,it.il-1)*3*Math.min(14,RAR[it.r].m)),disShOf=it=>Math.round((it.r+1)*(it.r+1)*(1+it.il/10)); // як disXp / disShards на сервері
function askOnce(key,html,btn,go){let skip=false;try{skip=localStorage.getItem('gt_noask_'+key)==='1'}catch(e){}if(skip){go();return}
 modal(html+`<label class="noask"><input type="checkbox" id="noAsk"><i></i><span>${T('no_ask')}</span></label>`,btn,()=>{const c=$('noAsk');if(c&&c.checked){try{localStorage.setItem('gt_noask_'+key,'1')}catch(e){}}go()})}
// 14.11 (Влад: «занадто просто і сухо»): вікно-підсумок — значки речей, розклад за рідкістю, велика сума й «було → стане»
function askBox(its,val,o){const byR={};its.forEach(i=>{const x=byR[i.r]||(byR[i.r]={n:0,v:0});x.n++;x.v+=val(i)});const tot=Object.values(byR).reduce((a,x)=>a+x.v,0);
 const show=its.slice().sort((a,b)=>b.r-a.r||b.il-a.il).slice(0,its.length>7?6:7); // один рядок: 7 значків або 6 + «+N»
 return `<div class="ask ${o.cls}"><div class="ask-ic">${o.ic}</div><h3>${o.title}</h3><p class="ask-q">${o.q}</p>
 <div class="ask-its">${show.map(i=>gearIc(i)).join('')}${its.length>show.length?`<span class="ask-more">+${its.length-show.length}</span>`:''}</div>
 <div class="ask-rows">${Object.keys(byR).sort((a,b)=>b-a).map(r=>`<div><i style="background:${RAR[r].c}"></i><span style="color:${RAR[r].c}">${RAR[r].n}</span><em>×${byR[r].n}</em><b>${o.cur} ${fmt(byR[r].v)}</b></div>`).join('')}</div>
 <div class="ask-tot"><span>${T('ask_get')}</span><b>${o.cur} +${fmt(tot)}</b>${o.have!=null?`<small>${o.cur} ${fmt(o.have)} → <b>${fmt(o.have+tot)}</b></small>`:''}</div></div>`}
function sellAsk(ids,key){if(!ids.length){toast(T('nothing_sell'));return}const its=G.inv.filter(i=>ids.includes(i.id));
 askOnce(key,askBox(its,sellPrice,{cls:'ask-g',ic:'💰',title:T('ask_sell_t'),q:T('sell_q',{n:its.length}),cur:'💰',have:G.gold}),`💰 ${T('sell_go')}`,()=>sell(ids))}
function disAsk(ids,mode,key,go){if(!ids.length){toast(ERR.no_junk);return}const its=G.inv.filter(i=>ids.includes(i.id)),xp=mode==='xp';
 askOnce(key,askBox(its,xp?disXpOf:disShOf,{cls:xp?'ask-x':'ask-s',ic:xp?'✨':'⚒️',title:T(xp?'ask_dis_xp':'ask_dis_sh'),q:T(xp?'dis_q_xp':'dis_q_sh',{n:its.length}),cur:xp?'✨':'🔩',have:xp?null:G.shards}),`${xp?'✨':'🔩'} ${T('dis_go')}`,go)}
// 14.11 (Влад «А»): прадавнє/вічне → Попіл — вікно як у продажу за золото
const relicOf=i=>((V.forge&&V.forge.relicAsh)||{})[i.r]||0;
function relicAsk(ids,key){const its=G.inv.filter(i=>ids.includes(i.id));if(!its.length)return;
 askOnce(key,askBox(its,relicOf,{cls:'ask-a',ic:'⚱️',title:T('ask_relic_t'),q:T('relic_q',{n:its.length}),cur:'⚱️',have:G.ash}),T('relic_btn'),()=>act('relicAsh',{ids},r=>{toast('⚱️ +'+r.out.ash);haptic('medium')}))}
let mSlot=null,mN=3,mPick=null,aPick=null,fsub='res',gemSel=null,aSlot=null,aSel=null,aSec=null,aXp=[];
// ── Камені: злиття (картка 2, макет A «компактна таблиця», 08.11) ──
// Правило й ціни — із сервера (V.gem.merge): need однакових каменів рівня l → 1 рівня l+1 (до V);
// ціна — матеріал рівня каменів (лише свій, з 12.11) × matN, уламки sh і золото gold. all — розрахунок «злити все» від сервера.
const gmCfg=()=>gemCfg().merge||{need:3,cost:[1,2,3,4].map(()=>({mat:0,matN:0,sh:0})),all:null}; // старий сервер: 3 → 1 безкоштовно
const matsFrom=m=>(G.mats||[])[m]||0; // 12.11: лише свій рівень
function gmInfo(k){const M=gmCfg(),l=+k[1],n=(G.gems||{})[k]||0;if(l>=gemCfg().max)return{n,max:1,x:0,lack:[]};
 const c=M.cost[l-1],hm=matsFrom(c.mat),sh=G.shards||0,x=Math.min(Math.floor(n/M.need),c.matN?Math.floor(hm/c.matN):1e9,c.sh?Math.floor(sh/c.sh):1e9,c.gold?Math.floor((G.gold||0)/c.gold):1e9),lack=[];
 if(n<M.need)lack.push({k:'gem',v:M.need-n});if(hm<c.matN)lack.push({k:'mat',v:c.matN-hm,m:c.mat});if(sh<c.sh)lack.push({k:'sh',v:c.sh-sh});if(c.gold&&(G.gold||0)<c.gold)lack.push({k:'g',v:Math.ceil(c.gold-(G.gold||0))});
 return{n,c,x,lack}}
const gmMat=m=>'⛏️'+MATN[m]; // 12.11: лише свій рівень
const gmPrice=c=>c.matN||c.sh?`${gmMat(c.mat)}×${fmt(c.matN)}<br>🔩${fmt(c.sh)}${c.gold?'<br>💰'+fmt(c.gold):''}`:'';
const gmLack=x=>x.k==='gem'?T('gem_lack',{n:x.v}):x.k==='mat'?gmMat(x.m)+' −'+fmt(x.v):x.k==='g'?'💰 −'+fmt(x.v):'🔩 −'+fmt(x.v);
// множина «1 злиття / 2 злиття / 5 злиттів»: форми через | у перекладі
const plT=(k,n)=>{const f=T(k).split('|');let i;if(latinPl())i=n===1?0:2;else{const m=n%10,h=n%100;i=m===1&&h!==11?0:m>=2&&m<=4&&(h<12||h>14)?1:2}return(f[i]||f[f.length-1]).replace('{n}',fmt(n))};
const gmSpend=A=>[...A.mats.map((v,i)=>v?`⛏️${MATN[i]}×${fmt(v)}`:'').filter(Boolean),A.sh?'🔩'+fmt(A.sh):'',A.gold?'💰'+fmt(A.gold):''].filter(Boolean).join(' · ');
const gmAllPlan=()=>{const M=gmCfg(),A=M.all,H=M.allHi;return H&&A&&H.n>A.n?{A:H,hi:true}:{A,hi:false}}; // 10.11: allHi — legacy; з 12.11 сервер не шле allHi, вищі матеріали не підходять
function gemMergeCard(){const M=gmCfg(),{A,hi:gHi}=gmAllPlan(),Mt=G.mats||[],mx=gemCfg().max;
 let h=`<div class="card"><h4>◆ ${T('gem_title')}</h4><p class="hint">${T('gem_merge_hint',{n:M.need})}</p>
 <div class="gmres"><span class="sub">${T('gem_have')}</span>${MATN.map((x,i)=>`<span>⛏️${x} <b>${fmt(Mt[i]||0)}</b></span>`).join('')}<span>🔩 <b>${fmt(G.shards||0)}</b></span><span>💰 <b>${fmt(G.gold||0)}</b></span></div>`;
 if(A)h+=`<button class="btn pri big gmall" id="gmAll" ${A.n?'':'disabled'}>⬆ ${T('gem_all')}${A.n?' · '+plT('gem_all_n',A.n):''}</button>${A.n?`<div class="gmspend">${T('gem_spend')}: ${gmSpend(A)}${gHi?' · ⚠️ '+T('gem_all_hi_s'):''}</div>`:''}`;
 h+=`<div class="gmA"><div class="gmA-h"><span></span>${GEMS.map(t=>`<b style="color:${GEMC[t]}">${T('gem_'+t)}<small>${T('gem_st_'+t)}</small></b>`).join('')}</div>`;
 for(let l=1;l<=mx;l++){const c=l<mx?M.cost[l-1]:null;
  h+=`<div class="gmA-r"><span class="gmA-l"><b>${ROM[l-1]}</b><small>${c?'→'+ROM[l]:T('gem_max')}</small></span>`+
   GEMS.map(t=>{const k=t+l,I=gmInfo(k),tp=!I.max&&I.n>0;return `<div class="gmA-c${I.n?'':' dim'}${I.x?' ok':''}${tp?' tap':''}"${tp?` data-gmc="${k}"`:''}>${gemIc(k,1)}${tp&&I.n>=M.need?`<span class="gmUp${I.x?'':' off'}">⬆</span>`:''}<b>${I.n}</b>${I.max?'':I.x?`<small class="gmx">${T('gem_mm_can',{n:I.x})}</small>`:I.n?`<em class="lack">${gmLack(I.lack[0])}</em>`:''}</div>`}).join('')+'</div>'}
 return h+'</div></div>'}
// 13.11 (Влад): злиття окремого каменя — ⬆ на самому камені → вікно: що вийде, скільки злиттів, потреби (є/треба), підтвердження
function gemMergeModal(k){const M=gmCfg(),l=+k[1],nk=k[0]+(l+1),L=Math.max(1,G.lvl||1);if(gmInfo(k).max)return;let q=1;
 const rows=(I,c)=>[{ic:gemIc(k),nm:gemName(k),need:M.need*q,have:I.n},
  ...(c.matN?[{ic:'<span class="gmmi">⛏️</span>',nm:T('gem_mm_mat',{m:MATN[c.mat]}),need:c.matN*q,have:matsFrom(c.mat)}]:[]),
  ...(c.sh?[{ic:'<span class="gmmi">🔩</span>',nm:T('gem_mm_sh'),need:c.sh*q,have:G.shards||0}]:[]),
  ...(c.gold?[{ic:'<span class="gmmi">💰</span>',nm:T('gem_mm_gold'),need:c.gold*q,have:G.gold||0}]:[])];
 const body=()=>{const I=gmInfo(k),c=I.c,mx=I.x;q=Math.max(1,Math.min(q,mx||1));const R=rows(I,c),ok=mx>0&&R.every(r=>r.have>=r.need);
  return `<h3>⬆ ${T('gem_mm_t')}</h3>
  <div class="gmm-vis"><div class="gmm-g">${gemIc(k,1)}<b>×${fmt(M.need*q)}</b><small>${gemName(k)}</small></div><div class="gmm-arr">➜</div><div class="gmm-g to">${gemIc(nk,1)}<b>×${fmt(q)}</b><small>${gemName(nk)}</small></div></div>
  <div class="gmm-st">${T('gem_mm_stat',{l:L})}: <span>${gemTxt(k,L)}</span> ➜ <b>${gemTxt(nk,L)}</b></div>
  <div class="gmm-q"><span>${T('gem_mm_qty')}</span><div class="gmm-step"><button data-q="-1" ${q<=1?'disabled':''}>−</button><b>${fmt(q)}</b><button data-q="1" ${q>=mx?'disabled':''}>+</button></div>${mx>1?`<button class="gmm-mx" data-q="max" ${q<mx?'':'disabled'}>${T('gem_mm_max')} ${fmt(mx)}</button>`:''}</div>
  <div class="gmm-req"><div class="gmm-rh">${T('gem_mm_need')}</div>${R.map(r=>{const y=r.have>=r.need;return `<div class="gmm-r ${y?'ok':'no'}">${r.ic}<span>${r.nm}</span><b>${fmt(r.need)}</b><em>${T('gem_mm_have',{n:fmt(r.have)})}</em><i>${y?'✓':'✗'}</i></div>`}).join('')}</div>
  <p class="gmm-left">${ok?T('gem_mm_left',{n:fmt(Math.max(0,I.n-M.need*q)),g:gemName(k)}):T('gem_mm_lackh')}</p>
  <button class="btn pri" id="gmmGo" ${ok?'':'disabled'}>${ok?'⬆ '+T('gem_mm_go',{n:fmt(q)}):T('gem_mm_lack')}</button>`};
 const bind=()=>{const B=$('gmmBox');if(!B)return;B.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const v=b.dataset.q,mx=gmInfo(k).x||1;q=v==='max'?mx:Math.max(1,Math.min(mx,q+(+v)));B.innerHTML=body();bind()});
  const go=$('gmmGo');if(go)go.onclick=()=>{const c=gmInfo(k).c,n=q;queue.shift();showModal();act('gemMerge',{k,n,max:c.gold||0},r=>{toast(T('gem_merged',{n:r.out.n,g:gemName(r.out.k)}));haptic('light')})}};
 modal(`<div class="gmm" id="gmmBox">${body()}</div>`,null,null,bind,'gmm')}
function gemPane(){const C=gemCfg();
 const all=[...SLOTS.map(s=>G.eq[s]).filter(Boolean),...G.inv.filter(i=>sockN(i))].filter(i=>sockN(i));
 if(gemSel&&!all.some(i=>i.id===gemSel))gemSel=null;
 let h=gemMergeCard();
 h+=`<div class="card"><h4>${T('gem_items')}</h4><p class="hint" style="color:var(--gold)">💡 ${T('gem_lvl_ex',{l1:Math.max(1,G.lvl-4),v1:gemTxt('a1',Math.max(1,G.lvl-4)),l2:G.lvl,v2:gemTxt('a1',G.lvl)})}</p><p class="hint">${T('gem_hint',{p:C.pts})}</p><p class="hint">${T('gem_items_hint',{o:C.out.join(' / ')})}</p>`;
 {const lo=[...G.inv,...(G.vault||[])].filter(i=>i.gm&&i.gm.length),gn=lo.reduce((a,i)=>a+i.gm.length,0),gc=lo.reduce((a,i)=>a+i.gm.reduce((b,k)=>b+C.out[gemP(k).l-1],0),0);
  if(gn)h+=`<div class="row" style="margin-top:0"><button class="btn" id="gOutAll" data-n="${gn}" data-c="${gc}" data-i="${lo.length}">◆ ${T('gem_out_all',{n:gn})} · ⚱️${fmt(gc)}</button></div>`} // витягнути всі камені з невдягнених речей (05.11)
 if(!all.length)h+=`<p class="hint">${T('gem_no_items')}</p>`;
 for(const it of all){const eqd=SLOTS.some(s=>G.eq[s]&&G.eq[s].id===it.id),n=sockN(it),gm=it.gm||[];
  h+=`<div class="item" style="border-left-color:${RAR[it.r].c}"><div class="ic">${gearIc(it)}</div><div class="info"><div class="nm" style="color:${RAR[it.r].c}">${itemName(it)}</div><div class="sub">${RAR[it.r].n} · ${T('lvl',{n:it.il})}${eqd?' · '+T('equipped'):''}</div><div class="socrow">`+
   Array.from({length:n},(_,i)=>gm[i]?`<button class="sock full" data-gr="${it.id}:${i}">${gemIc(gm[i],1)}<small>${gemTxt(gm[i],it.il,it)}</small><small class="out">✕ ⚱️${C.out[gemP(gm[i]).l-1]}</small></button>`:`<button class="sock" data-gi="${it.id}">◇<small>${T('gem_put')}</small></button>`).join('')+'</div></div></div>'}
 return h+'</div>'}
function gemPick(id){const it=[...SLOTS.map(s=>G.eq[s]),...G.inv].find(i=>i&&i.id===id);if(!it)return;const GM=G.gems||{};
 const ks=Object.keys(GM).filter(k=>GM[k]>0).sort((a,b)=>b[1]-a[1]||GEMS.indexOf(a[0])-GEMS.indexOf(b[0]));
 modal(`<div class="big">◆</div><h3 style="color:${RAR[it.r].c}">${itemName(it)}</h3>`+(ks.length?`<div class="gpick">${ks.map(k=>`<button class="btn" data-pk="${k}">${gemIc(k,1)} ${gemName(k)} ×${GM[k]}<small>${gemTxt(k,it.il,it)}</small></button>`).join('')}</div>`:`<p>${T('gem_none')}</p>`),null,()=>{},()=>document.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{queue.shift();showModal();act('gemInsert',{id,k:b.dataset.pk},()=>{toast(T('gem_in',{g:gemName(b.dataset.pk)}));haptic('light')})}),'gempick')} // 05.11: замість «Скасувати» внизу довгого списку — ✕ і тап поза вікном
function bindGem(){const P=$('p-forge');
 // злиття в клітинці — усі доступні; якщо бракує матеріалу свого рівня й підуть вищі — спершу питаємо (matAsk, як у тренуванні)
 P.querySelectorAll('[data-gmc]').forEach(b=>b.onclick=()=>gemMergeModal(b.dataset.gmc));
 P.querySelectorAll('[data-gm]').forEach(b=>b.onclick=()=>{const k=b.dataset.gm,c=gmCfg().cost[+k[1]-1];const x=+b.dataset.x||1;const go=()=>act('gemMerge',{k,n:x,max:c.gold||0},r=>{toast(T('gem_merged',{n:r.out.n,g:gemName(r.out.k)}));haptic('light')});
  if(c.gold&&c.gold*x>=(G.gold||0)*0.05){const ms=[0,0,0,0];ms[c.mat]=c.matN*x;modal(`<div class="big">◆</div><p>${T('gem_x_q',{n:x,g:gemName(k[0]+(+k[1]+1))})}</p><p class="gmspend">${T('gem_spend')}: ${gmSpend({mats:ms,sh:c.sh*x,gold:c.gold*x})}</p>`,T('gem_all_ok'),go,null,'gemx')}else go()});
 if($('gmAll'))$('gmAll').onclick=()=>{const {A,hi}=gmAllPlan();if(!A||!A.n)return;
  modal(`<div class="big">◆</div><h3>${T('gem_all')}</h3><p>${T(hi?'gem_all_qh':'gem_all_q',{n:plT('gem_all_n',A.n)})}</p><p class="gmspend">${T('gem_spend')}: ${gmSpend(A)}</p>`,T('gem_all_ok'),()=>act('gemMergeAll',{hi,max:A.gold||0},r=>{toast(T('gem_all_done',{n:plT('gem_all_n',r.out.n)}));haptic('light')}),null,'gemmall')};
 P.querySelectorAll('[data-gi]').forEach(b=>b.onclick=()=>gemPick(+b.dataset.gi));
 if($('gOutAll'))$('gOutAll').onclick=()=>{const d=$('gOutAll').dataset,c=+d.c,ok=(G.ash||0)>=c;
  modal(`<div class="big">◆</div><h3>${T('gem_out_all',{n:d.n})}</h3><p>${T('gem_out_all_q',{i:d.i,c:fmt(c)})}</p><p class="hint">${T('gem_have_ash',{a:fmt(G.ash||0)})}</p>`,ok?T('gem_out_btn',{c:fmt(c)}):null,()=>{if(ok)act('gemRemoveAll',{},r=>{haptic('light');toast(T('gem_out_all_ok',{n:r.out.n,c:fmt(r.out.cost)}))})},null,'gemall')};
 P.querySelectorAll('[data-gr]').forEach(b=>b.onclick=()=>{const[id,i]=b.dataset.gr.split(':').map(Number);const it=[...SLOTS.map(s=>G.eq[s]),...G.inv].find(x=>x&&x.id===id);const k=it&&it.gm&&it.gm[i];if(!k)return;const c=gemCfg().out[gemP(k).l-1];
  modal(`<div class="big">◆</div><h3>${gemName(k)}</h3><p>${T('gem_out_q',{c})}</p>`,T('gem_out_btn',{c}),()=>act('gemRemove',{id,i},()=>toast(T('gem_out_ok',{g:gemName(k)}))))}); // закрити — червоним ✕ (кнопку «Скасувати» прибрано)
 if(gemSel){const e=P.querySelector(`[data-gi="${gemSel}"],[data-gr^="${gemSel}:"]`);if(e)e.scrollIntoView({block:'center'});gemSel=null}}
// 13.11 (Влад): вибір легендарки, яку спалює руна. Без каменів (як на сервері); за замовчуванням — найслабша, що не краща за надіту
let enchSel=null;
function enchLegs(){return G.inv.filter(i=>i.r===4&&!(i.gm&&i.gm.length)&&!i.lk).sort((a,b)=>itemVal(a)-itemVal(b))}
function enchPicked(L){if(enchSel){const x=L.find(i=>i.id===enchSel);if(x)return x}const eqOf=i=>G.eq[i.slot],low=A=>[...A].sort((a,b)=>a.il-b.il||itemScore(a)-itemScore(b))[0]; /* 14.11 (Влад): за замовчуванням — найнижчий рівень (серед гірших за надіте) */return low(L.filter(i=>!eqOf(i)||itemScore(i)<=itemScore(eqOf(i))))||low(L)||null}
function enchPickModal(){const L=enchLegs(),cur=enchPicked(L);if(!L.length)return;
 modal(`<div class="big">🔥</div><h3>${T('ench_pick_t')}</h3><div class="gpick">${L.map(i=>`<button class="btn${cur&&cur.id===i.id?' pri':''}" data-epk="${i.id}" style="text-align:left;display:flex;gap:12px;align-items:center;border-radius:14px;padding:8px 12px"><span style="width:48px;height:48px;flex:0 0 48px;display:flex;align-items:center;justify-content:center">${gearIc(i)}</span><span style="flex:1;min-width:0"><b style="color:${RAR[i.r].c}">${itemName(i)}</b><small style="display:block">${SLOT[i.slot].n} · ${T('lvl',{n:i.il})} · ≈ ${T('power',{n:fmt(Math.round(itemVal(i)))})}</small></span></button>`).join('')}</div>`,null,null,()=>document.querySelectorAll('[data-epk]').forEach(b=>b.onclick=()=>{enchSel=+b.dataset.epk;queue.shift();showModal();renderForge()}),'epick')}
// 27.12 (Влад): у прадавньому лишні (заради шансу) — найнижчого рівня; зі вставками, зірками чи перекиданням — останніми. Основні need — найсильніші, серед них завжди є річ найвищого рівня (рівень прадавньої — від неї)
function mythAuto(L,need,n){const S=[...L].sort((a,b)=>itemScore(b)-itemScore(a)),M=S.slice(0,need),top=Math.max(0,...S.map(i=>i.il)),up=i=>i.gm&&i.gm.length?2:i.sr||i.rr?1:0;
 if(M.length&&!M.some(i=>i.il===top))M[M.length-1]=S.find(i=>i.il===top);
 return[...M,...S.filter(i=>!M.includes(i)).sort((a,b)=>up(a)-up(b)||a.il-b.il||itemScore(a)-itemScore(b)).slice(0,Math.max(0,n-need))]}
function renderForge(){
 const F=V.forge,legs=s=>G.inv.filter(i=>i.r===4&&i.slot===s&&!i.lk);
 if(!mSlot||!legs(mSlot).length)mSlot=SLOTS.find(s=>legs(s).length>=3)||SLOTS.find(s=>legs(s).length)||'weapon';
 const LG=legs(mSlot),maxN=Math.min(12,LG.length),need=F.myth.need;
 mN=Math.max(need,Math.min(mN,Math.max(need,maxN)));
 const capN=Math.min(12,need+Math.max(0,Math.ceil((F.myth.cap-F.myth.base-F.myth.fail*(G.mythFails||0))/F.myth.extra)));
 if(mPick){mPick=mPick.filter(id=>LG.some(i=>i.id===id)).slice(0,capN);if(!mPick.length)mPick=null}
 if(mPick)mN=Math.max(need,mPick.length); // 21.11 (гравець): свій вибір речей — шанс і рівень рахуються з вибраних
 const extra=Math.max(0,(mPick?mPick.length:mN)-need),fails=G.mythFails||0,chance=Math.min(F.myth.cap,F.myth.base+F.myth.extra*extra+F.myth.fail*fails);
 const il=LG.length?Math.max(...(mPick?LG.filter(i=>mPick.includes(i.id)):LG.slice(0,mN)).map(i=>i.il)):0,souls=Math.round(150+il*5);
 const ec=F.ench,eLegs=enchLegs(),legAll=eLegs.length,eMax=G.ench>=F.enchMax,eIt=enchPicked(eLegs);
 let h='';if(fsub==='res')h+=`<div class="card"><h4>${T('res')}</h4><div class="resg2">${[['souls','souls',fmt(G.souls)],['ash','ash',fmt(G.ash)],['shards','shards',fmt(G.shards)],['cat','cats',fmt(G.cat||0)],['ess','ess',fmt(G.ess||0)],['key','res_keys',fmt(Object.values(G.keys||{}).reduce((s,x)=>s+(+x||0),0))]].map(([k,l,v])=>`<div>${RIC(k)}<b>${v}</b><span>${T(l).replace(/^\S+\s+/,'')}</span></div>`).join('')}</div><h4 style="margin:12px 0 6px">${T('mats')}</h4><div class="resg2 m4">${MATN.map((x,i)=>`<div>${RIC('m'+(i+1))}<b>${fmt((G.mats||[])[i]||0)}</b><span>${T('mat_n',{n:x})}</span></div>`).join('')}</div><p class="hint">${T('mats_hint')}</p>
  <p class="hint">${T('forge_hint',{r:fmt(F.soulsPerHour)})}</p></div>`;
 if(fsub==='res')h+=`<div class="card"><h4>${T('dis_title')}</h4>
  <div class="chips"><button data-dm="shards" class="${G.dismode!=='xp'?'act':''}">${RIS('shards')}${T('to_shards').replace(/^\S+\s+/,'')}</button><button data-dm="xp" class="${G.dismode==='xp'?'act':''}">${RIS('xp')}${T('to_xp').replace(/^\S+\s+/,'')}</button></div>
  <div class="row"><button class="btn pri" id="disJunk" ${F.junk?'':'disabled'}>${T('dis_junk',{n:F.junk})}</button></div>
  <p class="hint" style="margin:8px 0 4px">${T('dis_rar_t')}</p><div class="row disrar">${[1,2,3].map(r=>{const n=disRarIds(r).length;return `<button class="btn" data-disr="${r}" ${n?'':'disabled'}><i class="dot" style="background:${RAR[r].c}"></i>${T('dis_r'+r)} (${n})</button>`}).join('')}</div>
  <div class="row"><button class="btn" id="smelt" ${G.shards>=(V.smelt||400)?'':'disabled'}>${T('smelt_btn',{s:V.smelt||400})}</button><button class="btn" id="smeltAll" ${G.shards>=(V.smelt||400)*2?'':'disabled'}>${T('smelt_all',{n:Math.min(20,Math.floor(G.shards/(V.smelt||400)))})}</button></div>
  <p class="hint">${T('dis_hint')}</p></div>`;
 if(fsub==='ench')h+=`<div class="card"><h4>${T('ench_title',{l:G.ench,m:F.enchMax})}</h4>
  <p class="hint">${T('ench_hint',{p:Math.round(F.enchStep*100),c:Math.round(G.ench*F.enchStep*100)})}</p>
  ${eMax?`<p>${T('max_reached')}</p>`:`${needRows([['🟧',T('need_leg'),1,legAll],['🔩',T('gem_mm_sh'),ec.shards,G.shards||0],['💰',T('gem_mm_gold'),ec.gold,G.gold||0]])}${!legAll&&G.inv.some(i=>i.r===4)?`<p class="hint" style="margin-top:-4px">${T('need_leg_gm')}</p>`:''}
  ${eIt?`<div class="item" style="border-left-color:${RAR[eIt.r].c};margin:8px 0"><div class="ic">${gearIc(eIt)}</div><div class="info"><div class="sub">🔥 ${T('ench_burn')}</div><div class="nm" style="color:${RAR[eIt.r].c}">${itemName(eIt)} ${starsOf(eIt)}</div><div class="sub">${SLOT[eIt.slot].n} · ${T('lvl',{n:eIt.il})} · ≈ ${T('power',{n:fmt(Math.round(itemVal(eIt)))})}</div></div><div class="act"><button class="btn" id="enchPick">${T('ench_change')}</button></div></div>`:''}
  <div class="row"><button class="btn pri" id="ench" ${eIt&&G.shards>=ec.shards&&G.gold>=ec.gold?'':'disabled'}>${T('ench_btn',{n:G.ench+1})}</button></div>`}</div>`;
 const ST=F.set||{a:0,e:0,n:6},SC=F.setCfg||{anc:{each:6,souls:40,pow:15},eter:{each:16,souls:60,pow:30}};
 const setBan=(k,c,ic)=>{const x=SC[k],have=k==='anc'?ST.a+ST.e:ST.e,on=k==='anc'?ST.fullA&&!ST.fullE:ST.fullE;return `<div class="setban" style="border-color:${c}55"><span style="color:${c}">${ic}</span><div>${T(k==='anc'?'set_anc':'set_eter',{e:x.each,s:x.souls,p:x.pow})}<div class="sub">${T('set_have',{n:have,m:ST.n})}${k==='anc'&&ST.e?' '+T('set_incl_e',{a:ST.a,e:ST.e}):''}${on?' · <b style="color:var(--green)">'+T('set_on')+'</b>':''}</div></div></div>`};
 const slotG=(cnt,sel,attr,need)=>`<div class="slotg">${SLOTS.map(s=>{const n=cnt(s);return `<button ${attr}="${s}" class="${s===sel?'act':''}"><i class="${n>=need?'ok':''}">${n}</i>${SLOT[s].ic}<span>${SLOT[s].n}</span></button>`}).join('')}</div>`;
 const tile=(it)=>`<div class="atile" style="border-color:${RAR[it.r].c}">${gearArt(it.slot,it.r,it.nm)}<b>${fmt(itemVal(it))}</b></div>`;
 const resC=(have,need,ic)=>`<span style="color:${have>=need?'inherit':'var(--red)'}">${ic}${fmt(have)}/${fmt(need)}</span>`;
 const maxExtra=Math.max(0,Math.ceil((F.myth.cap-F.myth.base-F.myth.fail*fails)/F.myth.extra));
 const LGs=[...LG].sort((a,b)=>itemScore(b)-itemScore(a)),aIds=mPick||mythAuto(LG,need,mN).map(i=>i.id),onA=LGs.filter(i=>aIds.includes(i.id)),ilA=onA.length?Math.max(...onA.map(i=>i.il)):0,soA=Math.round(150+ilA*5),eqM=G.eq[mSlot],estM=onA.length?rarEst(onA[0],5):0;
 // 24.12 (Влад: «додай в кузню, там де кування прадавніх»): другий вхід до Казана Санти (той самий, що в картці Злого Санти)
 {const K=V&&V.santa&&V.santa.kz;if(fsub==='myth'&&K&&K.n>0)h+=`<div class="card kolkzf" style="border-color:#ff9a4a66"><b style="color:#ffb36b">${T('santa_kz',{n:K.n})}</b><p class="hint" style="margin:2px 0 6px">${T('santa_kz_h',{k:K.need,s:K.sc,e:K.es})}</p><button class="btn" id="fKz" style="width:100%" ${K.have>=K.need?'':'disabled'}>${K.have>=K.need?T('santa_kz_go',{k:K.need}):T('santa_kz_few',{k:K.need,h:K.have})}</button></div>`}
 if(fsub==='myth')h+=`<div class="card">${setBan('anc',RAR[5].c,'◆')}
  ${slotG(s=>legs(s).length,mSlot,'data-ms',need)}
  <div class="anrow"><span>${T('anvil',{a:onA.length,b:need})}${extra?' <b style="color:var(--gold)">+'+extra+'</b>':''}</span><button class="btn" id="mMinB">${T('btn_min')}</button><button class="btn" id="mMaxB" ${maxN>need?'':'disabled'}>${T('btn_max')}</button></div>
  <p class="hint" style="margin:4px 0">${T('anvil_pick')}</p><div class="anvil">${LGs.map(it=>{const on=onA.includes(it);return `<div class="apick${on?' on':''}" data-mp="${it.id}">${tile(it)}<small>${T('lvl',{n:it.il})}</small>${on?'<i>✓</i>':''}</div>`}).join('')}${Array.from({length:Math.max(0,need-LGs.length)},()=>'<div class="atile empty">+</div>').join('')}</div>
  <div class="chbox"><div class="chrow"><span>${T('chance_t')}</span><b>${fmtN(chance)}%</b></div><div class="cbar"><i style="width:${chance}%"></i></div>
   <p class="sub">${T('chance_parts',{b:F.myth.base,f:F.myth.fail*fails,e:F.myth.extra*extra,m:F.myth.cap})}</p>
   <div class="getrow"><div><span class="sub">${T('you_get')}</span><b style="color:${RAR[5].c}">${RAR[5].n} · ${T('lvl',{n:ilA||'—'})}</b>${estM?`<span class="sub">≈ ${T('power',{n:fmt(estM)})}</span>`:''}</div><div style="text-align:right"><span class="sub">${T('now_eq')}</span><b>${eqM?T('power',{n:fmt(itemVal(eqM))}):'—'}</b></div></div>
   </div>${needRows([[RIS('cat'),T('cats').replace(/^\S+\s+/,''),1,G.cat||0],[RIS('souls'),T('souls').replace(/^\S+\s+/,''),soA,G.souls||0]])}
  <p class="hint">${T('myth_keep',{need})}</p>
  <div class="row"><button class="btn pri big" id="myth" ${onA.length>=need&&G.cat>=1&&G.souls>=soA?'':'disabled'}>${onA.length<need?T('put_more',{n:need-onA.length}):'◆ '+T('forge_btn',{c:chance})}</button></div></div>`;
 const myths=[...SLOTS.map(s=>G.eq[s]).filter(i=>i&&i.r===5),...G.inv.filter(i=>i.r===5)],A={...F.ast,b4:F.astEst};
 const mOf=s=>myths.filter(i=>i.slot===s);
 if(!aSlot||!mOf(aSlot).length)aSlot=SLOTS.find(s=>mOf(s).length)||aSlot||'weapon';
 // 25.12 (Влад: «прадавня меншого рівня сильніша за вищу, а при крафті навпаки»): у «Вічному» число на речі — сила ПІСЛЯ перетворення (сервер astEst: v — [друга характеристика, сила, з неї без властивостей] від найсильнішої, a — третя властивість), найкраща перша; що показано, те й вийде
 const aEst=it=>(A.b4||{})[it.id],aV=it=>{const e=aEst(it);return e?e.v[0][1]:rarEst(it,6)},AM=mOf(aSlot).sort((a,b)=>aV(b)-aV(a)),aIt=AM.find(i=>i.id===aSel)||AM[0],aE=aIt&&aEst(aIt),aO=aE&&(aE.v.find(x=>x[0]===aSec)||aE.v[0]),aSo=aIt?Math.round(400+aIt.il*12):0,aEx=aIt?astExtra(aIt):{gold:0,shards:0},eqA=G.eq[aSlot];
 // 08.11 (варіант Ж): 2 прадавні з сумки в жертву (найслабші, спершу без зірок і перекидань, без каменів) + 📜 Сувій
 const aNeed=A.sac||2,aScr=G.scroll||0,aCand=G.inv.filter(i=>i.r===5&&(!aIt||(i.id!==aIt.id&&i.slot===aIt.slot))&&!(i.gm&&i.gm.length)&&!i.lk).sort((a,b)=>((a.sr||a.rr)?1:0)-((b.sr||b.rr)?1:0)||aV(a)-aV(b));
 if(aPick){aPick=aPick.filter(id=>aCand.some(i=>i.id===id));if(!aPick.length)aPick=null} // 21.11 (Влад): свій вибір жертв для вічного, як у прадавнього
 const aSac=aPick?aPick.map(id=>aCand.find(i=>i.id===id)):aCand.slice(0,aNeed),aSacUp=aSac.some(i=>i.sr||i.rr); // перша — найслабша, згорить при невдачі
 // 17.12 (Влад «Б»): додаткові прадавні будь-якого слота — +exPP п.п. кожна, до 100%; згорають завжди. Лише без зірок, перекидань, каменів і замка
 const aXN=Math.max(0,F.astExNeed||0),aXc=G.inv.filter(i=>i.r===5&&!i.cl&&(!aIt||i.id!==aIt.id)&&!aSac.includes(i)&&!(i.gm&&i.gm.length)&&!i.lk&&!i.sr&&!i.rr).sort((a,b)=>aV(a)-aV(b));
 aXp=aXp.filter(id=>aXc.some(i=>i.id===id)).slice(0,aXN);const aX=aXp.map(id=>aXc.find(i=>i.id===id)),aCh=Math.min(A.exCap||100,Math.round((F.astChance+(A.exPP||0)*aX.length)*10)/10);
 const aEs=A.ess||0,aOk=aIt&&aScr>=1&&(G.ess||0)>=aEs&&aSac.length>=aNeed&&G.souls>=aSo&&G.gold>=aEx.gold&&G.shards>=aEx.shards;
 if(fsub==='ast')h+=`<div class="card">${setBan('eter',RAR[6].c,'✦')}
  ${slotG(s=>mOf(s).length,aSlot,'data-as',1)}
  ${AM.length?`${AM.length>1?`<p class="hint">${T('ast_one')} ${T('ast_num')}</p>`:''}<div class="anvil ast">${AM.map(it=>`<div class="atw"><div class="atile ${aIt&&it.id===aIt.id?'sel':''}" data-asel="${it.id}" style="border-color:${RAR[5].c}">${gearArt(it.slot,it.r,it.nm)}<b>${fmt(aV(it))}</b>${eqA&&eqA.id===it.id?`<em class="aon">${T('ast_on')}</em>`:''}${it.gm&&it.gm.length?`<em class="agm">◆${it.gm.length}</em>`:''}</div><small>${T('lvl',{n:it.il})}</small></div>`).join('')}</div>`:`<p class="hint">${T('ast_none')}</p>`}
  <div class="chbox"><div class="chrow"><span>${T('chance_t')}</span><b>${fmtN(aCh)}%</b></div><div class="cbar"><i style="width:${aCh}%"></i></div>
   <p class="sub">${T('chance_ast',{b:A.base,f:F.astChance-A.base,m:A.cap})}${aX.length?' '+T('ast_ex_add',{n:aX.length,p:fmtN(aCh-F.astChance)}):''}</p>${A.rb>0?`<p class="sub sealh">${T('ast_rb',{n:A.rb})}</p>`:''}
   <div class="getrow"><div><span class="sub">${T('you_get')}</span><b style="color:${RAR[6].c}">${RAR[6].n} · ${T('lvl',{n:aIt?aIt.il:'—'})}</b>${aIt?`<span class="sub">${aO?'':'≈ '}${T('power',{n:fmt(aO?aO[1]:aV(aIt))})}</span>`:''}</div><div style="text-align:right"><span class="sub">${T('now_eq')}</span><b>${eqA?T('power',{n:fmt(itemVal(eqA))}):'—'}</b></div></div>
   ${aO?`<div class="asec">${aE.v.length>1?`<span class="sub">${T('ast_sec')}</span><div class="row">${aE.v.map(x=>`<button class="btn${x===aO?' on':''}" data-asec="${x[0]}">${x===aO?'✓ ':''}${STATN[x[0]]} · ${fmt(x[1])}</button>`).join('')}</div>`:''}<span class="sub">${T('ast_parts',{a:fmt(aO[2]),b:fmt(aO[1]-aO[2])})}</span>${aE.a?`<span class="sub">${T('ast_third')} <b>${afTxt(aE.a)}</b></span>`:''}</div>`:''}
   ${needRows([[RIS('souls'),T('souls').replace(/^\S+\s+/,''),aSo,G.souls||0],[RIS('scroll'),T('r_scroll'),1,aScr],...(aEs?[[RIS('ess'),T('ess').replace(/^\S+\s+/,''),aEs,G.ess||0]]:[]),[`<img class="hic s" src="assets/items/weapon0_5.webp" alt="">`,T('ast_sac',{n:aNeed}),aNeed,aSac.length]])}${aIt&&aCand.length?`<p class="hint" style="margin:8px 0 4px">${T('ast_sac_pick',{n:aNeed})}</p><div class="anvil">${aCand.map(it=>{const k=aSac.indexOf(it);return `<div class="apick${k>=0?' on':''}" data-sp="${it.id}"><div class="atile" style="border-color:${RAR[5].c}">${gearArt(it.slot,it.r,it.nm)}<b>${fmt(aV(it))}</b></div><small>${T('lvl',{n:it.il})}${it.sr||it.rr?' ★':''}</small>${k>=0?`<i>${k?'✓':'💀'}</i>`:''}</div>`}).join('')}</div>`:''}${aIt&&A.ex&&aXc.length?`<p class="hint" style="margin:10px 0 4px"><b>${T('ast_ex_t',{n:aX.length,m:aXN})}</b><br>${T('ast_ex_d',{p:fmtN(A.exPP),m:A.ex,c:A.exCap||100})}</p>${aXN?`<div class="row"><button class="btn" id="axFill">${T('ast_ex_fill',{n:Math.min(aXN,aXc.length)})}</button><button class="btn" id="axClr" ${aX.length?'':'disabled'}>${T('ast_ex_clr')}</button></div>`:`<p class="hint">${T('ast_ex_max')}</p>`}<div class="anvil">${aXc.map(it=>{const on=aXp.includes(it.id);return `<div class="apick${on?' on':''}" data-xp="${it.id}"><div class="atile" style="border-color:${RAR[5].c}">${gearArt(it.slot,it.r,it.nm)}<b>${fmt(aV(it))}</b></div><small>${T('lvl',{n:it.il})}</small>${on?'<i>🔥</i>':''}</div>`}).join('')}</div>`:''}${aEx.gold?`<div class="chrow"><span class="sub">${T('ast_extra')}</span><span>${resC(G.gold,aEx.gold,'💰')} · ${resC(G.shards,aEx.shards,'🔩')}</span></div>`:''}</div>
  <p class="hint">${T('ast_keep')}</p><p class="hint">📜 ${T('ast_scroll_src',{n:aScr})}${V&&V.swamp&&V.swamp.scB>0?' '+T('sw_rb',{n:V.swamp.scB}):''}</p>
  <div class="row"><button class="btn pri big" id="astGo" ${aOk?'':'disabled'}>${aIt?'✦ '+T('ast_btn',{c:aCh}):T('ast_pick')}</button></div></div>`;
 if(fsub==='gem')h+=gemPane();
 if(fsub==='melt')h+=meltPane();
 setH($('p-forge'),h);iconize($('p-forge'),1); // 15.11 (Влад): емодзі ресурсів у Кузні → намальовані значки
 if(fsub==='gem')bindGem();
 if(fsub==='melt')meltWire();
 $('p-forge').querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>{disModeSet(b.dataset.dm);renderForge()});
 if($('smelt')){$('smelt').onclick=()=>act('smelt',{n:1},r=>toast(T('smelted',{n:r.out.n})));$('smeltAll').onclick=()=>act('smelt',{n:20},r=>toast(T('smelted',{n:r.out.n})))}
 if($('disJunk'))$('disJunk').onclick=()=>disAsk(worseIds(),G.dismode,'disJ_'+(G.dismode==='xp'?'xp':'sh'),()=>act('dismantleJunk',{mode:G.dismode},r=>toast(disMsg(r.out))));
 $('p-forge').querySelectorAll('[data-disr]').forEach(b=>b.onclick=()=>disRar(+b.dataset.disr));
 const eb=$('ench');if(eb)eb.onclick=()=>{const it=enchPicked(enchLegs());if(!it)return;act('enchant',{id:it.id},r=>{enchSel=null;toast(T('ench_done',{n:r.out.ench}));haptic('heavy')})};
 if($('enchPick'))$('enchPick').onclick=enchPickModal;
 $('p-forge').querySelectorAll('[data-ms]').forEach(b=>b.onclick=()=>{mSlot=b.dataset.ms;mN=need;mPick=null;renderForge()});
 $('p-forge').querySelectorAll('[data-mp]').forEach(b=>b.onclick=()=>{const id=+b.dataset.mp;let P=aIds;if(P.includes(id))P=P.filter(x=>x!==id);else if(P.length<capN)P=[...P,id];else{toast(T('anvil_full',{n:capN}));return}mPick=P;haptic('light');renderForge()}); // 21.11 (гравець): тап по речі — додати/прибрати з ковадла
 if($('mMinB'))$('mMinB').onclick=()=>{mN=need;mPick=null;renderForge()};
 if($('mMaxB'))$('mMaxB').onclick=()=>{mN=Math.min(Math.max(need,maxN),need+maxExtra);mPick=null;renderForge()};
 $('p-forge').querySelectorAll('[data-as]').forEach(b=>b.onclick=()=>{aSlot=b.dataset.as;aSel=null;aSec=null;aPick=null;aXp=[];renderForge()});
 if($('fKz'))$('fKz').onclick=()=>kzPick(V.santa.kz.need,ids=>act('santaKazan',{ids},r=>{const o=r.out||{};toast(T('santa_kzd',{k:o.burn,s:o.sc,e:o.es}))}));
 $('p-forge').querySelectorAll('[data-xp]').forEach(b=>b.onclick=()=>{const id=+b.dataset.xp;if(aXp.includes(id))aXp=aXp.filter(x=>x!==id);else if(aXp.length<aXN)aXp=[...aXp,id];else{toast(T('ast_ex_full'));return}haptic('light');renderForge()}); // 17.12: додаткові жертви
 if($('axFill'))$('axFill').onclick=()=>{aXp=aXc.slice(0,aXN).map(i=>i.id);haptic('light');renderForge()};
 if($('axClr'))$('axClr').onclick=()=>{aXp=[];renderForge()};
 $('p-forge').querySelectorAll('[data-asel]').forEach(b=>b.onclick=()=>{aSel=+b.dataset.asel;aSec=null;aPick=null;renderForge()});
 $('p-forge').querySelectorAll('[data-asec]').forEach(b=>b.onclick=()=>{aSec=b.dataset.asec;haptic('light');renderForge()});
 $('p-forge').querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{const id=+b.dataset.sp;let P=aPick||aSac.map(i=>i.id);if(P.includes(id))P=P.filter(x=>x!==id);else if(P.length<aNeed)P=[...P,id];else{toast(T('ast_sac_full',{n:aNeed}));return}aPick=P;haptic('light');renderForge()}); // 21.11 (Влад): тап — у жертви / прибрати; перша вибрана згорить при невдачі
 if($('astGo'))$('astGo').onclick=()=>{if(!aIt)return;const o0={id:aIt.id,it:JSON.parse(JSON.stringify(aIt)),v:Math.round(itemVal(aIt)),hp:V.hero?V.hero.power:0,ess:aEs};const go=()=>act('astral',{id:aIt.id,sac:aSac.map(i=>i.id),...(aO?{sec:aO[0]}:{}),...(aX.length?{ex:aX.map(i=>i.id)}:{})},r=>{aPick=null;aXp=[];astShow(o0,r)}); // 01.12 (Влад): замість дрібного тосту — вікно на весь екран
  const go2=()=>aX.length?modal(`<h3>${T('ast_ex_ask_t',{n:aX.length})}</h3><p>${T('ast_ex_ask_d',{n:aX.length,c:fmtN(aCh)})}</p>`,T('ast_ex_ask_ok'),()=>{go()}):go(); // 17.12: додаткові згорають завжди — питаємо
  if(aSacUp)modal(`<h3>${T('ast_up_t')}</h3><p>${T('ast_up_d')}</p>`,T('ast_up_ok'),()=>{go2()});else go2()}; // 08.11 (критик): річ із зірками чи перекиданнями в жертву — лише після підтвердження
 if($('myth'))$('myth').onclick=()=>{const ids=onA.map(i=>i.id),b0=onA[0];if(!b0)return;const o0={it:JSON.parse(JSON.stringify(b0)),v:Math.round(itemVal(b0)),hp:V.hero?V.hero.power:0,n:ids.length};act('mythic',{ids},r=>{mPick=null;forgeShow('myth',o0,r)})}; // 01.12 (Влад): як у вічної — вікно на весь екран; «було» — найсильніша з легендарок на ковадлі (onA відсортовано)
}
const DNG=[{n:'Нора щурів',bg:'dbg1',reg:1},{n:'Вовче лігво',bg:'dbg2',reg:1},{n:'Склеп короля',bg:'dbg3',reg:2},{n:'Болотне капище',bg:'dbg4',reg:3},{n:'Вогняна кузня',bg:'dbg5',reg:4},{n:'Крижана печера',bg:'dbg6',reg:5},{n:'Затонулий храм',bg:'dbg7',reg:6},{n:'Зала дзеркал',bg:'dbg8',reg:7},{n:'Серце безодні',bg:'dbg9',reg:8},{n:'Трон попелу',bg:'dbg10',reg:8}]; // власні фони підземель (31.10)
const MATN=['I','II','III','IV'];
// матеріали — лише свого тиру (12.11, Влад); hi-гілки нижче — legacy, тепер не спрацьовують
function matUse(m,n){const M=G.mats||[],u=[];for(let i=m;i<=m&&n>0;i++){ /* 12.11 (Влад): лише свій рівень, вищі не підставляються */const k=Math.min(n,M[i]||0);if(k){u.push([i,k]);n-=k}}return u}
// 14.11 (Влад: «не видно, чого не вистачає»): потреби таблицею «треба / є» з ✓/✗ і рядок «Бракує: …»
function needRows(L){const lack=L.filter(r=>r[3]<r[2]);return `<div class="gmm-req nr"><div class="gmm-rh">${T('gem_mm_need')}</div>${L.map(([ic,nm,need,have])=>{const y=have>=need;return `<div class="gmm-r ${y?'ok':'no'}"><span class="gmmi">${ic}</span><span>${nm}</span><b>${fmt(need)}</b><em>${T('gem_mm_have',{n:fmt(have)})}</em><i>${y?'✓':'✗'}</i></div>`}).join('')}</div>${lack.length?`<p class="nr-lack">❗ ${T('need_lack')}: ${lack.map(r=>r[1]+' '+r[0]+fmt(r[2]-r[3])).join(' · ')}</p>`:''}`}
function matTxt(m,n){const u=matUse(m,n),hi=u.some(x=>x[0]>m),have=u.reduce((a,x)=>a+x[1],0);return '⛏️'+MATN[m]+'×'+fmt(n)+(have<n?` <span class="mhi">(${T('mat_lack',{n:fmt(n-have)})})</span>`:hi?` <span class="mhi">(${T('mat_use')}: ${u.map(x=>MATN[x[0]]+'×'+fmt(x[1])).join(', ')})</span>`:'')}
// годування «до максимуму»: повторюємо цикл сервера (actPetFeed), щоб спитати про всі вищі матеріали, які піде (критик 08.11)
function feedHi(l,want){const M=(G.mats||[]).slice(),hi={};let sh=G.shards,done=0;
 while(done<want&&l<30){const c={mat:Math.min(2,Math.floor(l/10)),matN:5+l,sh:15*l,cat:(l===10||l===20)?1:0};if(c.cat&&done)break;
  if((M[c.mat]||0)<c.matN||sh<c.sh)break;let n=c.matN;for(let i=c.mat;i<=c.mat&&n>0;i++){const k=Math.min(n,M[i]||0);M[i]-=k;n-=k;if(k&&i>c.mat)hi[i]=(hi[i]||0)+k}
  sh-=c.sh;l++;done++;if(c.cat)break}
 return Object.keys(hi).map(i=>[+i,hi[i]])}
function matAsk(m,n,go){const hi=matUse(m,n).filter(x=>x[0]>m);if(!hi.length)return go(false);modal(`<div class="big">⛏️</div><p>${T('mat_hi_ask',{m:MATN[m],u:hi.map(x=>MATN[x[0]]+'×'+fmt(x[1])).join(', ')})}</p>`,T('mat_hi_ok'),()=>go(true),null,'matask')} // go(true) — гравець погодився на вищі матеріали
const logTime=a=>{const d=new Date(a),n=new Date(),p=x=>String(x).padStart(2,'0');const hm=p(d.getHours())+':'+p(d.getMinutes());return d.toDateString()===n.toDateString()?hm:p(d.getDate())+'.'+p(d.getMonth()+1)+' '+hm}; // 09.11: журнал клану за 24 год — вчорашнім записам теж потрібен час
// ---------- Болото відьми (09.11): поверхи, хвилі монстрів підряд і Відьма Мара; Сувій вічності — лише з Відьми ----------
const SWM=[['sw_m1','sw_mire'],['sw_m2','sw_mavka'],['sw_m3','sw_toad'],['sw_m4','sw_scare'],['sw_m5','sw_wisp'],['sw_m6','sw_cat']],SWB=['sw_boss','sw_witch'];
let swF=0; // вибраний поверх (0 — найвищий доступний)
// 15.11 (Влад, варіант А «Банери»): Підземелля й Болото — своя сцена, підвкладки зі значками (як у Клані), тири — картини-банери, нагороди плитками, смуга Сили.
const dngD={}; // вибрана складність для кожного тиру
let dsub='dng';
const ICZ={'🔩':'shards','🧰':'chest1','⛏️':'m1','⛏':'m1','⚒️':'dis','⚒':'dis','💰':'gold','💎':'cat','✦':'ess','📜':'scroll','⚱️':'ash','⚱':'ash','🗝️':'key','🗝':'key','🔥':'souls'},ICZ_RE=/(⛏️?\s?(?:IV|III|II|I)(?![A-Za-zА-Яа-яІі])|⛏️?|⚒️?|⚱️?|🗝️?|🔩|🧰|💰|💎|✦|📜|🟧|🔥)/u;
// 18.11 (Влад): намальовані значки ресурсів усюди в грі. full — Кузня (усі значки); звичайний режим пропускає те, що в інших місцях означає інше:
// 📜 (журнал / правила), ✦ (властивості), 🟧, 💎 поруч із GRAM / TON (спосіб оплати), 🔥 без числа поруч (настрій у текстах, а не Іскри)
function iconize(root,full){if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];let n;while(n=w.nextNode())if(ICZ_RE.test(n.nodeValue)&&n.parentNode&&!n.parentNode.closest('textarea,input,.chimg,.noi,#chatRoot'))L.push(n);
 const RE=new RegExp(ICZ_RE.source,'gu');
 L.forEach(t=>{const v=t.nodeValue,pay=/GRAM|TON/.test(v);let m,last=0,hit=0;const f=document.createDocumentFragment(),txt=x=>{if(x)f.appendChild(document.createTextNode(x))};RE.lastIndex=0;
  while(m=RE.exec(v)){const p=m[0],rest=v.slice(m.index+p.length);let k=ICZ[p],tail='';
   if(!full&&(p==='📜'||p==='✦'||p==='🟧'||(p==='💎'&&pay)||(p==='🔥'&&!/^\s?[\d+×]/.test(rest))))continue;
   if(p[0]==='⛏'){const r=p.replace(/^⛏️?\s?/,'');let q=['I','II','III','IV'].indexOf(r)+1;if(!q){const mm=/^\s?[^\d\n<>⛏]{0,16}?(?<![A-Za-z])(IV|III|II|I)(?![A-Za-zА-Яа-яІіЇїЄє])/u.exec(rest);if(mm)q=['I','II','III','IV'].indexOf(mm[1])+1}k='m'+(q||1);tail=r} // 05.12 (Влад): «⛏️ Матеріал III:» — значок за цифрою далі в тексті, а не завжди I
   txt(v.slice(last,m.index));last=m.index+p.length;hit=1;
   if(p==='🟧'){const i=document.createElement('img');i.className='hic s ico leg';i.src='assets/items/weapon0_4.webp';i.alt='';f.appendChild(i)}
   else if(k){const i=document.createElement('img');i.className='hic s ico';i.src='assets/res/'+k+'.webp?v=1';i.alt='';f.appendChild(i);txt(tail)}else txt(p)}
  if(!hit)return;txt(v.slice(last));t.parentNode.replaceChild(f,t)})}
// 23.11 (Влад: «підказки час від часу ховаються самі»): розгорнуті <details> («Як отримати очки», «ℹ️ Як це працює» тощо)
// згорталися, коли вкладка перемальовувалась із сервера. Запам'ятовуємо відкриті (ключ — клас + текст заголовка) і відкриваємо знову.
{const OPEN=new Set(),key=d=>(d.className||'')+'|'+((d.querySelector('summary')||{}).textContent||'').trim();
 document.addEventListener('toggle',e=>{const d=e.target;if(!d||d.tagName!=='DETAILS')return;const k=key(d);if(d.open)OPEN.add(k);else OPEN.delete(k)},true);
 const fix=n=>{if(!OPEN.size||!n||n.nodeType!==1)return;const L=n.tagName==='DETAILS'?[n]:n.querySelectorAll?n.querySelectorAll('details'):[];for(const d of L)if(!d.open&&OPEN.has(key(d)))d.open=true};
 new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(fix)}).observe(document.documentElement,{childList:true,subtree:true})}
{const Q=new Set();let R=0;const go=()=>new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(x=>{const e=x.nodeType===3?x.parentNode:x;if(e&&e.nodeType===1)Q.add(e)});if(!R&&Q.size)R=requestAnimationFrame(()=>{R=0;const A=[...Q];Q.clear();A.forEach(e=>{if(e.isConnected&&!e.closest('.noi,#chatRoot'))iconize(e)})})}).observe(document.body,{childList:true,subtree:true});if(document.body)go();else addEventListener('DOMContentLoaded',go)} // будь-які нові елементи (вкладки, вікна, сповіщення) — без ручних викликів
const MIC=m=>`<img class="hic s ico" src="assets/res/m${(+m||0)+1}.webp?v=1" alt="">`;const RIS=k=>`<img class="hic s" src="assets/res/${k}.webp?v=1" alt="">`;const RIC=k=>`<img class="ric" src="assets/res/${k}.webp?v=1" alt="" decoding="async">`; // 15.11: намальовані значки ресурсів (Higgsfield, стиль значків клану)
const DIC=k=>`<img class="cic" src="assets/dng/${k}.webp?v=1" alt="" loading="lazy" decoding="async">`;
function dPow(need){const my=V.hero.power,ok=my>=need,p=Math.max(4,Math.min(100,my/need*100));
 return `<div class="dpow ${ok?'ok':'bad'}"><div class="dpow-t"><span>💪 ${T('need_power',{n:fmt(need),m:fmt(my)})}</span><b>${ok?'✓':T('need_short',{n:fmt(need-my)})}</b></div><div class="dpow-b"><i style="width:${p}%"></i></div></div>`}
const rTile=(ic,v,c)=>`<div class="rt"${c?` style="--rc:${c}"`:''}><span>${ic}</span><b>${v}</b></div>`;
function swampCard(){
 const S=V.swamp;if(!S)return'';
 if(!S.open)return `<div class="swhero lock"><div class="swh-crest">${DIC('sw')}</div><div class="swh-nm">${T('sw_name')}</div><div class="swh-lk">🔒 ${T('sw_lock',{n:S.lvl})}</div><p class="hint">${T('sw_hint',{r:S.rooms,p:Math.round(S.scroll*100),m:Math.round((S.scMax||S.scroll)*100)})}</p></div>`;
 const FL=(S.floors||[]).filter(x=>x.sc!==false||x.f>=S.f);if(!FL.length)return''; // 15.11 (Влад): поверхи, де Сувій уже отримано, ховаємо — лишаємо поточний і новий
 if(!FL.some(x=>x.f===swF))swF=FL[0].f;
 const c=FL.find(x=>x.f===swF),rw=c.rw,e=c.est,isNew=c.f>S.f;
 const pay=c.pay??S.pay,can=!busy&&(S.left>0||(G.ash||0)>=pay);
 return `<div class="swhero"><div class="swh-crest">${DIC('sw')}</div>
  <div class="swh-nm">${T(SWB[0])}</div><div class="swh-fl">${T('sw_floor',{n:c.f})}${isNew?' · '+T('sw_new'):''}</div>
  </div>
  <div class="dstat swst"><div><span>🎟️</span><b>${S.left}/${S.free}</b><small>${T('dng_free_s')}</small></div><div class="sc" style="--rc:${RAR[6].c}"><span>${RIC('scroll')}</span><b>${c.sc===false?'—':Math.round(rw.scroll*100)+'%'}</b><small>${T('sw_sc_s')}</small></div><div><span>🏆</span><b>${S.wins||0}</b><small>${T('sw_wins_s')}</small></div></div>
  <div class="swpath" id="swPath">${FL.slice().sort((a,b)=>a.f-b.f).map((x,i,A)=>(i&&x.f-A[i-1].f>1?'<span class="gap">⋯</span>':'')+`<button data-swf="${x.f}" class="${x.f===c.f?'act':''}${x.f>S.f?' nw':''}"><b>${x.f}</b>${x.sc?'<i>📜</i>':''}${x.f>S.f?'<em>✨</em>':''}</button>`).join('')}${[1,2].map(k=>`<button class="lk" disabled><b>${Math.max(...FL.map(x=>x.f))+k}</b></button>`).join('')}</div>
  <div class="swleg">${T('sw_leg')}</div>
  <div class="card swbody">
   <div class="rtiles">${rTile(RIC('gold'),fmt(rw.gold))}${rTile(chestIc(rw.chestG),'×'+rw.chests)}${rTile(RIC('m'+(rw.mat+1)),'×'+rw.matN+' '+MATN[rw.mat])}${rTile(RIC('souls'),rw.souls)}${rTile(`<img class="ric" src="assets/gems/a1.webp?v=1" alt="">`,Math.round(rw.gemChance*100)+'%')}${c.sc===false?'':rTile(RIC('scroll'),Math.round(rw.scroll*100)+'%',RAR[6].c)}${isNew&&rw.ashFirst?rTile(RIC('ash'),'+'+rw.ashFirst):''}</div>
   ${c.sc===false?`<div class="sub">${T('sw_sc_low')}</div>`:''}
   ${dPow(c.need)}
   <button class="btn pri dgo" id="swGo" data-f="${c.f}" data-e="${e}" ${can?'':'disabled'}>${S.left>0?T('enter_free'):T('enter',{p:fmt(pay)})}</button>
   ${S.wins?`<div class="sub" style="text-align:center">${T('sw_stats',{w:S.wins,r:S.runs,s:S.sc})}</div>`:''}
  </div>
  <details class="dinfo"><summary>ℹ️ ${T('dng_how')}</summary><p>${T('sw_hint',{r:S.rooms,p:Math.round(S.scroll*100),m:Math.round((S.scMax||S.scroll)*100)})}</p>${S.scB>0?`<p class="sub sealh">${T('sw_rb',{n:S.scB})}</p>`:''}</details>`;
}
// 23.11 (Влад «А»): скільки очок Жнив дає похід — та сама таблиця, що на сервері (ZH_DNG у logic.ts): [на скільки тирів нижче найвищого][складність]
const ZH_DNG_C=[[10,13,16],[8,10,12],[5,6,8],[2,3,4]];
function zhDngLine(t,d){const Z=V&&V.zh;if(!Z||!Z.live)return'';const mx=Math.max((G.dng&&G.dng.max)||0,t),b=(ZH_DNG_C[mx-t]||[])[Math.min(3,Math.max(1,d))-1]||0;
 if(!b)return `<div class="sub dzh off">${RIS('zh')} ${T('dzh_zero',{t:mx,f:Math.max(1,mx-3)})}</div>`;
 const x2=Z.x2==='dng',over=Z.c&&Z.norm&&Z.norm.dng&&(Z.c.dng||0)>=Z.norm.dng[0];
 return `<div class="sub dzh">${RIS('zh')} ${T('dzh_pts',{n:b*(x2?2:1)})}${x2?' · '+T('dzh_x2'):''}${over?' · '+T('dzh_over'):''}</div>`}
function dTierBody(Tt,DF,cd,left){const tr=T,rw=cd.rw,e=cd.est;
 const tiles=`<div class="rtiles sm">${rTile(chestIc(rw.chestG),'×'+rw.chests)}${rTile(RIC('m'+(rw.mat+1)),'×'+rw.matN+' '+MATN[rw.mat])}${rTile(RIC('souls'),rw.souls)}${rw.catChance?rTile(RIC('cat'),Math.round(rw.catChance*100)+'%'):''}${rw.essChance?rTile(RIC('ess'),Math.round(rw.essChance*100)+'%',RAR[6].c):''}</div>`;
 const fa=cd.d>(Tt.best||0)?15*Tt.t*cd.d:0; // 18.11 (Влад): Попіл за перше проходження складності — видно на картці (сервер: ASH.first 15 × тир × складність, один раз; серія ×10 не множить)
 return `${tiles}${fa?`<div class="sub dfa">${RIC('ash')} ${tr('dng_first',{n:fa})}</div>`:''}${zhDngLine(Tt.t,cd.d)}<div class="sub dil">${chestIc(rw.chestG)} ${tr('lvl',{n:G.lvl+'–'+(G.lvl+3)})}</div>${cd.need?dPow(cd.need):''}
  ${DF.length>1?`<div class="dseg">${DF.map(x=>`<button data-dt="${Tt.t}" data-dd="${x.d}" class="${x.d===cd.d?'act':''} ${x.open?'':'lockd'}">${x.open?'':'🔒 '}${tr('diff_'+x.d)}</button>`).join('')}</div>`:''}
  <div class="dbtns"><button class="btn pri dgo" data-dng="${Tt.t}" data-d="${cd.d}" data-e="${e}" ${busy||(!left&&!Tt.keys&&(G.ash||0)<Tt.pay)?'disabled':''}>${left?tr('enter_free'):Tt.keys?tr('enter_key',{n:Tt.keys}):tr('enter',{p:fmt(Tt.pay)})}</button>${(left+Tt.keys)>1?`<button class="btn" data-dngn="${Tt.t}" data-d="${cd.d}" data-e="${e}" ${busy?'disabled':''}>⚡ ${tr('batch',{n:Math.min(10,left+Tt.keys)})}</button>`:''}</div>`}
function dngList(){
 const D=V.dng,tr=T,left=D.left!=null?D.left:5,daily=D.daily||5,keys=D.tiers.reduce((s,x)=>s+(x.keys||0),0);
 let h=(window.twCard?window.twCard():'')+`<div class="dstat"><div><span>🏰</span><b>${left}/${daily}</b><small>${tr('dng_free_s')}</small></div><div><span>${RIC('key')}</span><b>${keys}</b><small>${tr('dng_keys_s')}</small></div><div><span>💪</span><b>${fmt(V.hero.power)}</b><small>${tr('dng_pow_s')}</small></div></div>`;
 if(G.maxStage<D.unlockStage)h+=`<div class="empty">${tr('dng_unlock',{n:D.unlockStage})}</div>`;
 for(const Tt of D.tiers){const d=DNG[Tt.t-1],DF=Tt.diffs||[{d:1,open:Tt.open,rw:Tt.rw,est:Tt.est}];
  if(!dngD[Tt.t]||!DF[dngD[Tt.t]-1]||!DF[dngD[Tt.t]-1].open)dngD[Tt.t]=Math.max(1,...DF.filter(x=>x.open).map(x=>x.d));
  const cd=DF[dngD[Tt.t]-1]||DF[0],e=cd.est,rn=ROMAN[Tt.t-1]||'I';
  const badge=Tt.open?`<span class="dres ${e?'w':'l'}">${tr(e?'res_win':'res_lose')}</span>`:'';
  const lockTxt=G.maxStage<D.unlockStage?tr('stage',{n:D.unlockStage}):tr('need_tier',{n:Tt.t-1});
   h+=`<div class="dban ${Tt.open?'':'lock'}"><div class="dban-art" style="background-image:url(${IMG(d.bg)})"><div class="dmed"><b>${rn}</b></div>${badge}${Tt.open?'':'<div class="dlk">🔒</div>'}<div class="dban-nm"><b>${d.n}</b><span>${tr('tier',{n:Tt.t})}</span></div></div>
    <div class="dban-b">${Tt.open?dTierBody(Tt,DF,cd,left):`<div class="sub dlt">🔒 ${lockTxt}</div>`}</div></div>`;
 }
 h+=`<details class="dinfo"><summary>ℹ️ ${tr('dng_how')}</summary><p>${tr('dng_hint',{r:D.rooms,d:daily})}</p><p>${tr('chest_hint')}</p></details>`;
 return h}
// ===== Щоденні підземелля (з 23.11): щодня одне з 6, по черзі; 3 складності; вхід — «підготовка» ресурсами =====
const DD_I={gold:'💰',mats:'⛏️',gems:'🔷',leg:'⚔️',ash:'⚱️',scroll:'📜'};
function ddCostTxt(c){return [c.gold?'💰'+fmt(c.gold):'',c.matN?'⛏️'+MATN[c.mat]+' ×'+fmt(c.matN):'',c.cat?'💎×'+c.cat:''].filter(Boolean).join(' · ')}
function ddRewTxt(k,r){return k==='gold'?'💰'+fmt(r.gold):k==='mats'?'⛏️'+MATN[r.mat]+' ×'+r.matN:k==='gems'?T('dd_r_gems',{n:r.gems}):k==='leg'?T('dd_r_leg',{l:r.legHi&&r.legHi!==r.legIl?r.legIl+'–'+r.legHi:r.legIl}):k==='ash'?'⚱️'+r.ash:T('dd_r_scroll',{p:Math.round(r.scroll*100)})}
function ddCard(){const D=V.dd;if(!D||!D.live)return'';
 const ms=Math.max(0,D.end-Date.now()),hh=Math.floor(ms/36e5),mm=Math.floor(ms%36e5/6e4);
 let h=`<div class="card dd"><div class="dd-art" style="background-image:url(assets/dd/${D.k}.jpg?v=1)"></div><div class="dd-hd"><div><h4>${DD_I[D.k]} ${T('dd_n_'+D.k)}</h4><p class="hint">${T('dd_l_'+D.k)}</p></div></div>
 <p class="sub">${T('dd_tier',{t:D.t})} · ${T('dd_used',{n:D.used,b:D.base})}</p>${window.trnOn&&trnOn()?`<p class="hint">${T('dd_tm_h',{n:D.base})}</p>`:''}`; /* 23.11 (Влад): не показувати, яке підземелля буде завтра; 05.12: матеріали віток — перші D.base заходів */
 for(const x of D.ds){const lock=!x.open,weak=x.open&&!x.win;
  h+=`<div class="dd-row${lock?' lock':''}"><div><b>${T('diff_'+x.d)}</b><span>${T('dd_pay')}: ${ddCostTxt(x.c)}</span><span>${T('dd_get')}: ${ddRewTxt(D.k,x.r)} · ${RIS('tmk')}${x.r.marks}</span>${weak?`<span class="dn">💪 ${T('need_power',{n:fmt(x.need),m:fmt(V.hero?V.hero.power:0)})}</span>`:''}</div>
  <button class="btn${lock||weak?'':' pri'}" data-ddg="${x.d}" ${lock||weak||busy?'disabled':''}>${lock?'🔒':T('dd_go')}</button></div>`}
 h+=`<p class="hint">${T('dd_hint',{b:D.base})}</p><p class="sub">${RIS('tmk')} ${T('dd_marks',{n:D.tmk})}</p></div>`;
 return h}
function ddResult(o){const g=o.gain;
 const rw=[g.gold?`💰 <b>+${fmt(g.gold)}</b>`:'',g.matN?`${T('r_mat',{m:MATN[g.mat]})} <b>${g.matN}</b>`:'',(g.gems||[]).length?`🔷 ${g.gems.map(gemName).join(', ')}`:'',g.item?`<span style="color:${RAR[4].c}">${itemName(g.item)} · ${T('lvl',{n:g.item.il})}</span>`:'',g.ash?`${T('r_ash')} <b>+${g.ash}</b>`:'',g.scroll?`<span style="color:${RAR[6].c}">📜 ${T('dd_scroll_got')}</span>`:'',g.marks?`${RIS('tmk')} ${T('dd_marks_got',{n:g.marks})}`:'',g.tm?`${RIS('t'+g.tm[0])} <b>+${g.tm[1]}</b> ${T('tm_'+g.tm[0])}`:''].filter(Boolean).map(x=>`<p>${x}</p>`).join('');
 modal(`<div class="nimg" style="background-image:url(assets/dd/${o.k}.jpg?v=1)"></div><div class="big">${o.full?'🏆':'💀'}</div><h3>${T('dd_n_'+o.k)}: ${T(o.full?'dng_win':'dng_lose')}</h3>${rw||`<p class="hint">${T('no_reward')}</p>`}${o.k==='scroll'&&o.full&&!g.scroll?`<p class="hint">${T('dd_scroll_no')}</p>`:''}`,T('ok'));haptic(o.full?'heavy':'medium')}
// раз на день — коротка новина про сьогоднішнє підземелля (дзвінок 19.11)
function ddNews(){const D=V&&V.dd;if(!D||!D.live||!G||G.maxStage<5)return;let k='';try{k=localStorage.getItem('gt_ddn')||''}catch(e){}const day=new Date().toISOString().slice(0,10);if(k===day)return;try{localStorage.setItem('gt_ddn',day)}catch(e){}
 modal(`<div class="nimg" style="background-image:url(assets/dd/${D.k}.jpg?v=1)"></div><h3>${T('dd_news_t')}: ${T('dd_n_'+D.k)}</h3><p>${T('dd_l_'+D.k)}</p><p class="hint">${T('dd_news_h')}</p>`,T('dd_news_go'),()=>{dsub='dd';dirty.dng=1;const b=document.querySelector('.tabs button[data-t="dng"]');if(b)b.click()},null,'ddnews')}
function renderDng(){
 if(dsub==='sw'&&!V.swamp||dsub==='dd'&&!(V.dd&&V.dd.live))dsub='dng';
 const h=`<div class="dwrap">${dsub==='sw'?swampCard():dsub==='dd'?ddCard():dngList()}</div>`;
 setH($('p-dng'),h);
 const loseAsk=(b,go)=>b.dataset.e==='0'?modal(`<div class="big">💪</div><p>${T('lose_warn')}</p>`,T('lose_go'),go):go(); // 09.11: Сили менше за поріг — попередити
 $('p-dng').querySelectorAll('[data-dng]').forEach(b=>b.onclick=()=>loseAsk(b,()=>act('dungeon',{t:+b.dataset.dng,d:+b.dataset.d},r=>dngPlay(r.out))));
 {const P=$('swPath'),A=P&&P.querySelector('.act');if(A)P.scrollLeft=A.offsetLeft-P.clientWidth/2+A.offsetWidth/2} // 15.11: стежка поверхів — обраний по центру
 $('p-dng').querySelectorAll('[data-ddg]').forEach(b=>b.onclick=()=>act('ddng',{d:+b.dataset.ddg},r=>{r.out.dd=1;dngPlay(r.out)}));
 $('p-dng').querySelectorAll('[data-swf]').forEach(b=>b.onclick=()=>{swF=+b.dataset.swf;renderDng()});
 if($('swGo'))$('swGo').onclick=()=>{const S=V.swamp,f0=+$('swGo').dataset.f,pay=((S.floors||[]).find(x=>x.f===f0)||{}).pay??S.pay,go=()=>act('swamp',{f:+$('swGo').dataset.f},r=>{r.out.sw=1;if(r.out.win)swF=0;dngPlay(r.out)});
  if($('swGo').dataset.e==='0')modal(`<div class="big">💪</div><p>${T('lose_warn')}</p>`,T('lose_go'),go);else if(!S.left&&pay>=100)modal(`<div class="big">⚱️</div><p>${T('sw_pay_ask',{p:fmt(pay)})}</p>`,T('enter',{p:fmt(pay)}),go,null,'swpay');else go()}; // 09.11: результат відомий наперед — попередити про поразку
 $('p-dng').querySelectorAll('[data-dngn]').forEach(b=>b.onclick=()=>loseAsk(b,()=>act('dungeon',{t:+b.dataset.dngn,d:+b.dataset.d,n:10},r=>dngBatch(r.out))));
 $('p-dng').querySelectorAll('[data-dt]').forEach(b=>b.onclick=()=>{const t=+b.dataset.dt,k=+b.dataset.dd,x=(V.dng.tiers[t-1].diffs||[])[k-1];
  if(!x||!x.open){toast(T('diff_lock',{n:T('diff_'+(k-1))}));return}dngD[t]=k;renderDng()});
}
// ---------- підземелля на весь екран: відтворення бою, порахованого сервером ----------
function dngPlay(o){
 const sw=!!o.sw,res=sw?swResult:o.dd?ddResult:dngResult,NR=sw?o.rooms.length&&V.swamp?V.swamp.rooms+1:7:6;
 if(!o.rooms||!o.rooms[0]||!o.rooms[0].ev){res(o);return}
 const d=sw?{n:T('sw_name'),bg:'sw_bg'}:DNG[o.t-1],R=sw?{mobs:SWM.map(x=>[T(x[0]),x[1]]),boss:[T(SWB[0]),SWB[1]]}:REGIONS[(d.reg-1)%REGIONS.length],timers=[];let done=false;
 const el=document.createElement('div');el.className='dngv';el.id='dngv';
 el.innerHTML=`<div class="dv-bg" style="background-image:url(${IMG(d.bg)})"></div>
  <div class="dv-top"><div><b>${esc(d.n)} · ${sw?T('sw_floor',{n:o.f}):T('tier',{n:o.t})}${!sw&&o.d>1?' · '+T('diff_'+o.d):''}</b><span id="dvRoom"></span></div><button class="btn" id="dvSkip">${T('skip')} ⏭</button></div>
  <div class="dv-rooms">${o.rooms.map((x,i)=>`<i id="dvR${i}" class="${x.boss?'b':''}"></i>`).join('')}${o.rooms.length<NR?Array.from({length:NR-o.rooms.length},(_,k)=>`<i class="${o.rooms.length+k===NR-1?'b':''}"></i>`).join(''):''}</div>
  <div class="dv-f"><div class="f hero"><div class="sprite" id="dvH"><img alt="" src="${skImg(G.sk&&G.sk.on)}"></div><div class="fname">${esc(G.sk&&G.sk.on?T('sk_n_'+G.sk.on):T('hero_name'))}</div><div class="hpb"><i id="dvHh"></i></div></div>
  <div class="f mob"><div class="sprite" id="dvM"></div><div class="fname" id="dvMn"></div><div class="hpb"><i id="dvMh"></i></div></div></div>`;
 document.body.appendChild(el);
 const fin=()=>{if(done)return;done=true;timers.forEach(clearTimeout);el.remove();res(o)};
 $('dvSkip').onclick=fin;
 const at=(ms,f)=>timers.push(setTimeout(()=>{if(!done)f()},ms));
 const fl=(txt,cls,side)=>{const e=document.createElement('div');e.className='dmg '+cls;e.textContent=txt;e.style.left=(side==='m'?60+Math.random()*20:12+Math.random()*20)+'%';e.style.top=(42+Math.random()*8)+'%';el.appendChild(e);setTimeout(()=>e.remove(),800)};
 const hit=(id,c)=>{const e=$(id);if(!e||c.indexOf('lunge')===0&&bBusy(e))return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c);setTimeout(()=>e.classList.remove(c),c==='hit'?250:130)};
 // темп: увесь забіг ~12–16 с, але не швидше 110 мс на удар
 const totalEv=o.rooms.reduce((a,x)=>a+x.ev.length,0),step=Math.max(110,Math.min(450,13000/Math.max(1,totalEv)));
 let t=300;
 o.rooms.forEach((x,i)=>{
  const mob=x.boss?R.boss:R.mobs[i%R.mobs.length],start=t;
  at(start,()=>{$('dvRoom').textContent=x.boss?T('boss'):T(sw?'sw_wave':'room',{n:i+1});const r=$('dvR'+i);if(r)r.classList.add('cur');
   const m=$('dvM');try{window.bfx&&window.bfx.rest(m)}catch(e){}m.className='sprite'+(x.boss?' big':'');m.innerHTML=`<img alt="" src="${IMG(mob[1])}">`;void m.offsetWidth;m.classList.add('appear');
   $('dvMn').textContent=(x.boss?'👑 ':'')+mob[0];$('dvMh').style.width='100%';$('dvHh').style.width=Math.max(0,x.hp0/o.heroHp*100)+'%'});
  let hp=x.hp0,fh=x.foeHp;
  x.ev.forEach((e,k)=>{t+=step;const tt=t,wd=Math.min(300,step*.65),he=e[1]===0;if(step>=200&&(he||e[1]===1||e[1]===3||e[1]===4))at(tt-wd,()=>bWind($(he?'dvH':'dvM'),{ms:wd,rest:Math.min(260,step*.5),crit:he&&e[3],left:!he}));at(tt,()=>{
   if(e[1]===0){fh-=e[2];hit('dvH','lunge-r');hit('dvM','hit');bHit($('dvM'),{crit:e[3],boss:x.boss});fl(fmt(e[2])+(e[3]?'!':''),e[3]?'crit':'','m');$('dvMh').style.width=Math.max(0,fh/x.foeHp*100)+'%'}
   else if(e[1]===2){fh-=e[2];hit('dvM','hit');bHit($('dvM'),{boss:x.boss});fl('🐺'+fmt(e[2]),'crit','m');$('dvMh').style.width=Math.max(0,fh/x.foeHp*100)+'%'}
   else if(e[1]===6){fh-=e[2];hit('dvM','hit');bHit($('dvM'),{boss:x.boss});fl('👁️'+fmt(e[2]),'crit','m');$('dvMh').style.width=Math.max(0,fh/x.foeHp*100)+'%'} // 28.11: Тупіт
   else if(e[1]===3){hit('dvM','lunge-l');fl('👻 '+T('ev_dodge'),'','h')}
   else if(e[1]===4){hit('dvM','lunge-l');fl('🗿 '+T('ev_skin'),'','h')}
   else if(e[1]===5){hp=e[2];fl('🔥 '+T('ev_rebirth'),'crit','h');$('dvHh').style.width=Math.max(0,hp/o.heroHp*100)+'%'}
   else{hp-=e[2];hit('dvM','lunge-l');hit('dvH','hit');bHit($('dvH'),{taken:1,boss:x.boss});fl('-'+fmt(e[2]),'taken','h');$('dvHh').style.width=Math.max(0,hp/o.heroHp*100)+'%'}})});
  t+=500;const te=t;
  at(te,()=>{const r=$('dvR'+i);if(r){r.classList.remove('cur');r.classList.add(x.win?'ok':'bad')}
   if(x.win){const m=$('dvM');bDie(m,x.boss);m.classList.add('die');haptic('light')}else{const h=$('dvH');h.classList.add('die');haptic('medium')}});
  t+=450;
 });
 at(t+400,fin);
}

// 21.11 (Влад): нагорода пише тип яйця — звичайне чи рідкісне (раніше лише «Яйце вихованця +1», Макс шукав рідкісне в Сумці)
function eggRw(g){if(g.egg)return [`${eggIc(g.egg)} ${T(g.egg==='r'?'egg_r':'egg_c')}: <b>+1</b>`];if(!g.eggs)return [];if(g.eggR==null)return [`${T('r_egg')} <b>+${g.eggs}</b>`];const c=g.eggs-g.eggR;return [c>0?`${eggIc('c')} ${T('egg_c')}: <b>+${c}</b>`:'',g.eggR>0?`${eggIc('r')} ${T('egg_r')}: <b>+${g.eggR}</b>`:'']}
// підсумок серії заходів
function dngBatch(o){
 const d=DNG[o.t-1],g=o.gain;
 const rw=[g.chests?`${chestIc(g.chestG)} ${T('chest_'+(g.chestG||1))}: <b>${g.chests}</b>`:'',g.matN?`${T('r_mat',{m:MATN[g.mat]})} <b>${g.matN}</b>`:'',g.ash?`${T('r_ash')} <b>+${fmt(g.ash)}</b>`:'',g.souls?`${T('r_souls')} <b>+${g.souls}</b>`:'',g.cat?`${T('r_cat')} <b>+${g.cat}</b>`:'',g.ess?`<span style="color:${RAR[6].c}">${T('r_ess')} <b>+${g.ess}</b></span>`:'',g.scroll?`<span style="color:${RAR[6].c}">📜 ${T('r_scroll')} <b>+${g.scroll}</b></span>`:'',g.gems?`${T('r_gems')} <b>+${g.gems}</b>`:'',...eggRw(g)].filter(Boolean).map(x=>`<p>${x}</p>`).join('');
 modal(`<div class="big">⚡</div><h3>${d.n}${o.d>1?' · '+T('diff_'+o.d):''}</h3><p>${T('batch_res',{n:o.runs,w:o.wins})}</p>${rw||`<p class="hint">${T('no_reward')}</p>`}${g.chests?`<p class="hint">${T('chests_in_bag')}</p>`:''}${g.egg||g.eggs?`<p class="hint">${T('eggs_in_pet')}</p>`:''}`,T('ok'));
 haptic('heavy');
}
// 15.11: повернуто — випадково видалено разом зі старою карткою Болота (f6cb938), через це після бою в Болоті була помилка
function swResult(o){
 const g=o.gain;
 const rows=o.rooms.map((x,i)=>`<div><span>${x.boss?'👑 '+T(SWB[0]):T('sw_wave',{n:i+1})}</span><b style="color:${x.win?'#56c271':'#e0484e'}">${x.win?'✓':'✗'} ❤️${x.hpLeft}%</b></div>`).join('');
 const rw=[g.scroll?`<span style="color:${RAR[6].c}"><b>📜 ${T('r_scroll')} +1!</b></span>`:'',g.gold?`🪙 <b>+${fmt(g.gold)}</b>`:'',g.xp?`✨ XP <b>+${fmt(g.xp)}</b>`:'',g.chests?`${chestIc(g.chestG)} ${T('chest_'+(g.chestG||1))}: <b>${g.chests}</b>`:'',g.matN?`${T('r_mat',{m:MATN[g.mat]})} <b>${g.matN}</b>`:'',g.ash?`${T('r_ash')} <b>+${fmt(g.ash)}</b>`:'',g.souls?`${T('r_souls')} <b>+${g.souls}</b>`:'',g.gems?`${T('r_gems')} <b>+${g.gems}</b>`:''].filter(Boolean).map(x=>`<p>${x}</p>`).join('');
 modal(`<div class="big">${o.win?'🏆':'💀'}</div><h3>${T('sw_floor',{n:o.f})}: ${T(o.win?'sw_win':'sw_lose')}</h3><div class="rooms">${rows}</div>${rw||`<p class="hint">${T('no_reward')}</p>`}${o.win&&!g.scroll?`<p class="hint">${T(g.noSc?'sw_sc_low':'sw_noscroll')}</p>`:''}${g.chests?`<p class="hint">${T('chests_in_bag')}</p>`:''}${g.egg||g.eggs?`<p class="hint">${T('eggs_in_pet')}</p>`:''}`,T('ok'));
 document.querySelectorAll('.rooms div').forEach((e,i)=>setTimeout(()=>e.classList.add('show'),250+i*300));
 haptic(o.win?'heavy':'medium');
}
function dngResult(o){
 const d=DNG[o.t-1],g=o.gain;
 const rows=o.rooms.map((x,i)=>`<div><span>${x.boss?T('boss'):T('room',{n:i+1})}</span><b style="color:${x.win?'#56c271':'#e0484e'}">${x.win?'✓':'✗'} ❤️${x.hpLeft}%</b></div>`).join('');
 const rw=[g.chests?`${chestIc(g.chestG)} ${T('chest_'+(g.chestG||1))}: <b>${g.chests}</b>`:'',g.matN?`${T('r_mat',{m:MATN[g.mat]})} <b>${g.matN}</b>`:'',g.ash?`${T('r_ash')} <b>+${fmt(g.ash)}</b>`:'',g.souls?`${T('r_souls')} <b>+${g.souls}</b>`:'',g.cat?`${T('r_cat')} <b>+1</b>`:'',g.ess?`<span style="color:${RAR[6].c}">${T('r_ess')} <b>+1</b></span>`:'',g.scroll?`<span style="color:${RAR[6].c}">📜 ${T('r_scroll')} <b>+1</b></span>`:'',g.gems?`${T('r_gems')} <b>+${g.gems}</b>`:'',...eggRw(g)].filter(Boolean).map(x=>`<p>${x}</p>`).join('');
 modal(`<div class="big">${o.full?'🏆':'💀'}</div><h3>${d.n}: ${T(o.full?'dng_win':'dng_lose')}</h3><div class="rooms">${rows}</div>${rw||`<p class="hint">${T('no_reward')}</p>`}${g.chests?`<p class="hint">${T('chests_in_bag')}</p>`:''}${g.egg||g.eggs?`<p class="hint">${T('eggs_in_pet')}</p>`:''}`,T('ok'));
 document.querySelectorAll('.rooms div').forEach((e,i)=>setTimeout(()=>e.classList.add('show'),250+i*350));
 haptic(o.full?'heavy':'medium');
}
function gateTxt(c){return '🔩'+fmt(c.shards)+(c.mat>=0?' · '+matTxt(c.mat,c.matN):'')+(c.cat?' · 💎'+c.cat:'')}
function gateOk(c){return G.shards>=c.shards&&(c.mat<0||((G.mats||[])[c.mat]||0)>=c.matN)&&G.cat>=c.cat} // лише свій тир (takeMats, 12.11)
function renderTrain(){
 const TG=(V.train&&V.train.gate)||{};
 let h='';for(const u of UPG){const l=G.up[u.k],mx=u.max&&l>=u.max,gc=TG[u.k];
  const vv=x=>u.k==='crit'?u.val(x).toFixed(1)+'%':fmt(u.val(x));
  const pc=u.pct?(V.train&&V.train.pct||0.3):0,pv=x=>(Math.min(x,u.max)*pc).toFixed(1).replace(/\.0$/,'')+'%';
  h+=`<div class="upg"><div class="ic">${u.ic}</div><div class="info"><b>${u.n} · ${T('lvl',{n:l})}${u.max&&u.pct?' / '+u.max:''}</b><span>${u.d}: ${vv(l)}${mx?'':' → '+vv(l+1)}</span>${pc?`<span class="tp">${T('train_pct',{s:STATN[u.k]})}: +${pv(l)}${mx?'':' → +'+pv(l+1)}</span>`:''}</div>`;
  if(mx)h+=`<button class="btn" disabled>${T('max')}</button>`;
  else if(gc)h+=`<div class="gate"><span>⛰️ ${T('gate')}: ${gateTxt(gc)} · 💰${fmt(u.cost(l))}</span><button class="btn pri" data-up="${u.k}" data-n="1" data-gate="1">${T('gate')}</button></div>`;
  else h+=`<div class="ubtns"><button class="btn pri" data-up="${u.k}" data-n="1">💰 ${fmt(u.cost(l))}</button><button class="btn" data-up="${u.k}" data-n="10">×10</button><button class="btn" data-up="${u.k}" data-n="0">${T('max_all')}</button></div>`;
  h+='</div>'}
 h+=`<p class="hint">${T('train_hint')} ${T('train_cap_hint')} ${T('gate_hint')}</p>`;
 $('p-train').innerHTML=h;
 $('p-train').querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const go=()=>act('upgrade',{k:b.dataset.up,n:+b.dataset.n},r=>{haptic(r.out.gate?'heavy':'light');if(r.out.n>1)toast('+'+r.out.n+' · 💰'+fmt(r.out.cost))});const gc=b.dataset.gate&&((V.train&&V.train.gate)||{})[b.dataset.up];if(gc&&gc.mat>=0)matAsk(gc.mat,gc.matN,go);else go()});renderTrainBtns();
}
function renderTrainBtns(){const TG=(V.train&&V.train.gate)||{};$('p-train').querySelectorAll('[data-up]').forEach(b=>{const u=UPG.find(x=>x.k===b.dataset.up);const l=G.up[u.k];b.disabled=busy||G.gold<u.cost(l)||(b.dataset.gate&&(!TG[u.k]||!gateOk(TG[u.k])))})}
const LOGT={
 start:()=>T('log_start'),
 rb:a=>T('log_rb',{a:a[0]||0}), // 09.12: бонус за активних друзів
 lvl:a=>T('log_lvl',{n:a[0]}),
 loot:a=>`<span style="color:${RAR[a[0]].c}">${SLOT[a[1]].ic} ${RAR[a[0]].n}: ${SLOT[a[1]].names[a[2]]||''}</span>`,
 bagfull:()=>T('log_bagfull'),
 mp:a=>T('lg_mp',{n:a[0]}),mpAuto:a=>T('lg_mpauto',{n:a[0]}),skin:a=>T('lg_skin',{n:T('sk_n_'+a[0])}),skinAsh:a=>T('lg_skinash',{n:T('sk_n_'+a[0]),a:fmt(a[1]||0)}),skinBuy:a=>T('lg_skinbuy',{n:T('sk_n_'+a[0])}),
 igive:a=>`<span style="color:${(RAR[a[1]]||RAR[0]).c}">${T('lg_igive',{w:esc(String(a[0]||'')),r:(RAR[a[1]]||RAR[0]).n})}</span>`,
 igot:a=>`<span style="color:${(RAR[a[1]]||RAR[0]).c}">${T('lg_igot',{w:esc(String(a[0]||'')),r:(RAR[a[1]]||RAR[0]).n})}</span>`,
 offline:a=>T('log_offline',{h:Math.floor(a[0]/3600),m:Math.floor(a[0]%3600/60),g:fmt(a[1]),i:a[2]})+(a[3]?', +'+a[3]+' 🔥':'')+(a[4]?', +'+fmt(a[4])+' 🔩':''),
 boss:a=>T('log_boss',{s:a[0],g:fmt(a[1])}),
 zvi:a=>T('log_zvi',{n:a[0],p:fmt(a[1]||0)}),
 sco:a=>T('log_sco',{n:a[1]}), // 29.11: похід на Скорпіона
 wb:a=>a[2]&&L.t.log_cer?T('log_cer',{d:fmt(a[0]),l:a[2],f:a[1]?T('log_wb_f'):''}):T('log_wb',{d:fmt(a[0]),f:a[1]?T('log_wb_f'):''}), // 15.11: бос сервера; 29.11: Цербер — очки й рівень
 bossDeath:a=>T('log_bossDeath',{s:a[0]}),
 bossTimeout:a=>T('log_bossTimeout',{s:a[0]}),
 daily:a=>T('log_daily',{n:a[0]}),
 reward:a=>T('log_reward',{a:fmt(a[0])}),relic:a=>T('relic_done',{n:a[0],a:a[1]}),refine:a=>T('log_ref',{s:SLOT[a[0]]?SLOT[a[0]].n:a[0],n:a[2],k:a[3]}),
 star:a=>'★ '+(SLOT[a[0]]?SLOT[a[0]].n:a[0])+' → '+'★'.repeat(a[2]||0),
 pass:a=>T('log_pass',{n:a[0]}),passAuto:a=>T('log_pass_auto',{n:a[0]}),dqAll:a=>T('log_dq_all',{a:a[0]}),bio:a=>T('log_bio',{a:a[0]}),tgn:a=>T('log_tgn',{a:a[0]}),ad:a=>T('log_ad',{n:a[0]}),adTask:a=>T('log_ad_task',{a:a[0],g:fmt(a[1]||0)}),adTaskDup:()=>T('adt_dup'),card:a=>T('log_card',{t:[a[0]?'⚱️'+a[0]:'',a[1]?(a[1]==='r'?T('card_egg_r'):T('card_egg_c')):''].filter(Boolean).join(', ')}),adEgg:a=>T('log_ad_egg',{t:dur(a[0]*60e3)}),sub:a=>T('log_sub',{c:SUB_N[a[0]]||a[0],a:a[1]}),subLost:a=>T('log_sub_lost',{c:SUB_N[a[0]]||a[0],a:a[1]}),ptn:a=>T('log_ptn',{c:a[0]}),ach:a=>T('log_ach',{n:a[0],a:a[1]}),
 pet:a=>T(a[3]?'log_pet_gift':a[1]?'log_pet_new':'log_pet_dup',{p:petIc(a[0])+' '+T('pet_'+a[0]),s:a[2]?' ★'+a[2]:''}),
 chest2:a=>T('log_chest2',{n:a[0]}),pash:a=>T('log_pash',{n:a[0]}),petEvo:a=>T('log_pet_evo',{p:petIc(a[0])+' '+T('pet_'+a[0]),f:ROM[a[1]]}),
 pcraft:a=>T('log_pcraft',{r:RAR[a[0]].n,s:T('pslot_'+a[1]),l:a[2]}),
 petBank:a=>T('log_pbank',{n:a[0]})+(a[1]?' · '+String(a[1]).split(',').map(x=>{const m=x.match(/^([a-z]+)(\d+)$/);return m?T('pet_'+m[1])+' ★'+m[2]:x}).join(', '):''),
 pmyth:a=>T(a[0]?'log_pf_w':'log_pf_f',{r:RAR[5].n,s:T('pslot_'+a[1]),c:a[2]}),
 past:a=>T(a[0]?'log_pf_w':'log_pf_f',{r:RAR[6].n,s:T('pslot_'+a[1]),c:a[2]}),
 dis:a=>T('log_dis',{n:a[0],v:fmt(a[1])+' '+(a[2]==='xp'?'✨':'🔩')}),
 ench:a=>T('log_ench',{n:a[0]}),
 arena:a=>T('log_arena',{r:T(a[0]?'pvp_win':'pvp_lose'),n:esc(a[1]),d:(a[2]>=0?'+':'')+a[2]}),
 gate:a=>T('log_gate',{s:(UPG.find(u=>u.k===a[0])||{n:a[0]}).n,n:a[1]}),
 dng:a=>T('log_dng',{d:DNG[a[0]-1].n,r:T(a[1]?'log_dng_ok':'log_dng_fail'),c:a[2]}),
 scroll:a=>`<span style="color:${RAR[6].c}">📜 ${a[0]===2?T('log_scroll_sw',{f:a[1]}):a[0]?T('log_scroll_d',{t:a[1]}):T('log_scroll_w')}</span>`,swamp:a=>T(a[1]?'log_sw_win':'log_sw_lose',{f:a[0],n:a[2]}),
 astral:a=>a[0]?`<span style="color:${RAR[6].c}">${T('log_ast_ok',{s:SLOT[a[1]].n})}</span>`:T('log_ast_fail',{c:a[2]}),
 myth:a=>a[0]?`<span style="color:${RAR[5].c}">${T('log_myth_ok',{s:SLOT[a[1]].n})}</span>`:T('log_myth_fail',{c:a[2]})
};
LOGT.legMelt=a=>T('lg_melt',{n:a[0]||0,v:fmt(a[1]||0)}); // 27.12: Тигель Іскор
LOGT.upgrst=a=>T('lg_upgrst',{s:SLOT[a[0]]?SLOT[a[0]].n:a[0]}); // 29.11: скинуто зірки й перекидання
LOGT.reforge=a=>`<span style="color:${RAR[6].c}">${T(a[1]===2?'lg_rf2':a[1]?'lg_rf1':'lg_rf0',{s:SLOT[a[0]]?SLOT[a[0]].n:a[0],k:STATN[a[2]]||a[2]||''})}</span>`; // 02.12: перековка вічної (0 — нова пропозиція, 1 — лишено нове, 2 — друга характеристика)
// 02.12 (Влад: «щоб у журналі були дії по фільтру, як у клані, і більше ніж 12 годин… найкраще для гравців»): журнал за 7 днів із сервера (logGet, таблиця player_log),
// фільтр-чипи, дні з заголовками «Сьогодні / Вчора / дата», «Показати ще» по 100; поки вантажиться — останні записи зі збереження
const LGF={fight:['boss','bossDeath','bossTimeout','wb','sco','zvi','arena','dng','gate','swamp'],loot:['loot','bagfull','offline','lvl','start','scroll','chest2'],forge:['refine','star','ench','astral','myth','dis','upgrst','reforge','legMelt'],pet:['pet','petEvo','pcraft','adEgg','petBank','pmyth','past'],trade:['mp','mpAuto','igive','igot','skin','skinAsh','skinBuy'],rew:['daily','reward','relic','pass','passAuto','dqAll','bio','tgn','ad','adTask','adTaskDup','card','sub','subLost','ptn','ach','rb']};
let lgF='all',lgRows=null,lgMore=false,lgBusy=false,lgAt=0,lgErr=0;
const lgOk=e=>lgF==='all'||(LGF[lgF]||[]).includes(e.k);
function lgLoad(more){if(lgBusy)return;lgBusy=true;const f=lgF,ks=f==='all'?[]:LGF[f],before=more&&lgRows&&lgRows.length?lgRows[lgRows.length-1].t:0;
 chatApi('logGet',{ks,before}).then(o=>{if(f!==lgF)return;const rw=(o&&Array.isArray(o.rows))?o.rows:[];lgRows=more?(lgRows||[]).concat(rw):rw;lgMore=!!(o&&o.more);lgAt=Date.now();lgErr=0}).catch(()=>{lgErr=Date.now()}).finally(()=>{lgBusy=false;dirty.log=1;flush()})}
function lgDay(t){const d=new Date(t),n=new Date(),y=new Date(n.getFullYear(),n.getMonth(),n.getDate()-1);const same=(a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
 return same(d,n)?T('log_today'):same(d,y)?T('log_yday'):d.toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'})}
function renderLog(){if(!lgBusy&&(!lgRows||Date.now()-lgAt>60e3)&&Date.now()-lgErr>15e3)lgLoad(0);
 const loc=(G.log||[]).filter(lgOk),top=lgRows&&lgRows.length?lgRows[0].t:0,rows=lgRows?loc.filter(e=>e.t>top).concat(lgRows):loc;
 let h=`<div class="chips clogf lgf">${['all','fight','loot','forge','pet','trade','rew'].map(k=>`<button data-lgf="${k}" class="${lgF===k?'act':''}">${T('lgf_'+k)}</button>`).join('')}</div><p class="hint lghint">${T('log_7d')}</p><div class="log">`,day='';
 for(const e of rows){const d=new Date(e.t),dl=lgDay(e.t);if(dl!==day){day=dl;h+=`<p class="lgday">${dl}</p>`}let tx='';try{tx=(LOGT[e.k]||(()=>e.k))(e.a||[])}catch(x){tx=e.k}h+=`<div><b>${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</b> ${tx}</div>`}
 if(!rows.length)h+=`<div class="empty">${lgRows||!lgBusy?T(lgF==='all'?'log_empty':'log_empty_f'):'⏳'}</div>`;
 h+='</div>'+(lgRows&&lgMore?`<button class="btn lgmore" id="lgMore"${lgBusy?' disabled':''}>${lgBusy?'⏳':T('log_more')}</button>`:'')+(!lgRows&&lgBusy&&rows.length?`<p class="sub">⏳ ${T('log_loading')}</p>`:'');
 const el=$('p-log');setH(el,h);
 el.querySelectorAll('[data-lgf]').forEach(b=>b.onclick=()=>{if(lgF===b.dataset.lgf)return;lgF=b.dataset.lgf;lgRows=null;lgMore=false;haptic('light');dirty.log=1;flush();lgLoad(0)});
 const m=$('lgMore');if(m)m.onclick=()=>{haptic('light');lgLoad(1);dirty.log=1;flush()}}
// 15.11 (Влад «гра фрізить»): після кожної відповіді сервера вкладка будувалась наново; якщо розмітка та сама — DOM не чіпаємо (лише обробники кнопок перепризначаються)
const slp=ms=>new Promise(r=>setTimeout(r,ms)); // пауза перед повтором після помилки (15.11)
function setH(el,h){if(!el)return;const a=SS.a+SS.t;if(el.__h===h&&el.__a===a&&el.childElementCount)return;el.__h=h;el.__a=a;el.innerHTML=h} // якщо гравець щось натискав — перемальовуємо завжди (кнопки з ⏳ мають відновитись)
function scOn(){try{if(V&&V.scorp&&window.scApply){window.scApply();ZH_I.cyc='🦂'}if(V&&V.zvir&&window.zvApply){window.zvApply();ZH_I.cyc='🕸️'}}catch(e){}} // 29.11: Скорпіон замість Циклопа — тексти й значки
const raceCy={};function cyWk(w){const on=String(w||'')==='2026-12-14';if(on)for(const l of ['uk','ru','en','es'])if(I18N[l]&&CY_TX[l]&&!raceCy[l]){raceCy[l]=1;Object.assign(I18N[l].t,CY_TX[l])}return on} // 14.12 (Влад): гонка 14–20.12 — лише очки Циклопа, Циклопеня найактивнішим
const CY_TX={uk:{cyc_race_h:'Лише очки Циклопа 15 найкращих учасників клану (у клані 3+ дні); Жнива — окремий рейтинг. Призи — кожному, хто набрав за тиждень 300+ очок Циклопа: 1 місце — ⚱️100, 3 епічні скрині, Есенція, 30 матеріалів IV; 2 — ⚱️70, 2 епічні, 20 IV; 3 — ⚱️50, 2 рідкісні, 15 III; 4–5 — ⚱️30, рідкісна, 10 III; інші — ⚱️20, 5 матеріалів II. Банку клану — ⚱️1000 / 700 / 500 / 300 / 300. Циклопеня — найактивнішим у топ-5 кланів: першим 10 / 8 / 6 / 4 / 2.',cr_h:'У залік клану йдуть {n} найкращих учасників (у клані 3+ дні) — лише очки Циклопа 👁️. ✅ — у заліку клану, 🎁 — {m}+ очок: особистий Попіл за місце клану.',race_my:'Твої очки Циклопа: 👁️ {s}'},ru:{cyc_race_h:'Только очки Циклопа 15 лучших участников клана (в клане 3+ дня); Жатва — отдельный рейтинг. Призы — каждому, кто набрал за неделю 300+ очков Циклопа: 1 место — ⚱️100, 3 эпических сундука, Эссенция, 30 материалов IV; 2 — ⚱️70, 2 эпических, 20 IV; 3 — ⚱️50, 2 редких, 15 III; 4–5 — ⚱️30, редкий, 10 III; остальные — ⚱️20, 5 материалов II. Банку клана — ⚱️1000 / 700 / 500 / 300 / 300. Циклопёнок — самым активным в топ-5 кланов: первым 10 / 8 / 6 / 4 / 2.',cr_h:'В зачёт клана идут {n} лучших участников (в клане 3+ дня) — только очки Циклопа 👁️. ✅ — в зачёте клана, 🎁 — {m}+ очков: личный Пепел за место клана.',race_my:'Твои очки Циклопа: 👁️ {s}'},en:{cyc_race_h:'Only Cyclops points of the clan’s 15 best members (in the clan 3+ days); the Harvest is a separate ranking. Prizes go to everyone with 300+ Cyclops points this week: 1st — ⚱️100, 3 epic chests, Essence, 30 materials IV; 2nd — ⚱️70, 2 epic, 20 IV; 3rd — ⚱️50, 2 rare, 15 III; 4–5 — ⚱️30, a rare, 10 III; others — ⚱️20, 5 materials II. Clan bank — ⚱️1000 / 700 / 500 / 300 / 300. A Cyclops Cub for the most active in the top 5 clans: top 10 / 8 / 6 / 4 / 2.',cr_h:'The clan counts its {n} best members (in the clan 3+ days) — Cyclops 👁️ points only. ✅ — counted for the clan, 🎁 — {m}+ pts: personal Ash for the clan’s place.',race_my:'Your Cyclops points: 👁️ {s}'},es:{cyc_race_h:'Solo cuentan los puntos del Cíclope de los 15 mejores miembros del clan (3+ días en el clan); la Cosecha es una clasificación aparte. Los premios van a todos los que sumen 300+ puntos del Cíclope esta semana: 1.º — ⚱️100, 3 cofres épicos, Esencia, 30 materiales IV; 2.º — ⚱️70, 2 épicos, 20 IV; 3.º — ⚱️50, 2 raros, 15 III; 4.º–5.º — ⚱️30, un raro, 10 III; resto — ⚱️20, 5 materiales II. Tesoro del clan: ⚱️1000 / 700 / 500 / 300 / 300. Cría de Cíclope para los más activos de los 5 mejores clanes: los primeros 10 / 8 / 6 / 4 / 2.',cr_h:'El clan cuenta a sus {n} mejores miembros (3+ días en el clan): solo puntos del Cíclope 👁️. ✅: cuenta para el clan; 🎁: {m}+ pts, Ceniza personal por el puesto del clan.',race_my:'Tus puntos del Cíclope: 👁️ {s}'}};
let raceTwA=0;function twWk(w){const on=String(w||'')==='2026-12-21';if(on&&!raceTwA){raceTwA=1;for(const l of ['uk','ru','en','es'])if(I18N[l]&&TW_TX[l])Object.assign(I18N[l].t,TW_TX[l])}return on} // 21.12 (Влад): гонка 21–27.12 — лише очки Башні босів, без Циклопеняти; топ-5 кланів — реліквія «Ключ Башні»
const TW_TX={uk:{cyc_race_h:'Лише очки Башні босів 🗼 (Підземелля, з 35 рівня; за перше проходження поверху) 15 найкращих учасників клану (у клані 3+ дні). Гонка Башні — для кланів: банку клану ⚱️1000 / 700 / 500 / 300 / 300, а топ-5 кланів отримують реліквію «Ключ Башні» — назавжди знижку на купівлю й крафт ключів у клані 5 / 4 / 3 / 2 / 1 %. Особистих призів цього тижня немає.',cr_h:'У залік клану йдуть {n} найкращих учасників (у клані 3+ дні) — лише очки Башні 🗼. ✅ — у заліку клану.',race_my:'Твої очки Башні: 🗼 {s}',race_ok:'✅ Твої очки йдуть у залік клану.',race_need:'Очки Башні йдуть у залік клану; особистих призів цього тижня немає.',race_past_cy:'Нижче — підсумок останньої гонки (Башня босів): хто в клані скільки набрав.'},ru:{cyc_race_h:'Только очки Башни боссов 🗼 (Подземелья, с 35 уровня; за первое прохождение этажа) 15 лучших участников клана (в клане 3+ дня). Гонка Башни — для кланов: банку клана ⚱️1000 / 700 / 500 / 300 / 300, а топ-5 кланов получают реликвию «Ключ Башни» — навсегда скидку на покупку и крафт ключей в клане 5 / 4 / 3 / 2 / 1 %. Личных призов на этой неделе нет.',cr_h:'В зачёт клана идут {n} лучших участников (в клане 3+ дня) — только очки Башни 🗼. ✅ — в зачёте клана.',race_my:'Твои очки Башни: 🗼 {s}',race_ok:'✅ Твои очки идут в зачёт клана.',race_need:'Очки Башни идут в зачёт клана; личных призов на этой неделе нет.',race_past_cy:'Ниже — итоги последней гонки (Башня боссов): кто в клане сколько набрал.'},en:{cyc_race_h:'Only Boss Tower 🗼 points (Dungeons, from level 35; for clearing a floor the first time) of the clan’s 15 best members (in the clan 3+ days). The Tower race is for clans: clan bank ⚱️1000 / 700 / 500 / 300 / 300, and the top 5 clans get the Tower Key relic — a permanent discount on buying and crafting keys in the clan, 5 / 4 / 3 / 2 / 1 %. No personal prizes this week.',cr_h:'The clan counts its {n} best members (in the clan 3+ days) — Tower 🗼 points only. ✅ — counted for the clan.',race_my:'Your Tower points: 🗼 {s}',race_ok:'✅ Your points count for your clan.',race_need:'Tower points count for your clan; no personal prizes this week.',race_past_cy:'Below are the results of the last race (Boss Tower): how much each clan member scored.'},es:{cyc_race_h:'Solo cuentan los puntos de la Torre de jefes 🗼 (Mazmorras, desde el nivel 35; por superar un piso por primera vez) de los 15 mejores miembros del clan (3+ días en el clan). La carrera de la Torre es para clanes: tesoro del clan ⚱️1000 / 700 / 500 / 300 / 300, y los 5 mejores clanes reciben la reliquia Llave de la Torre: descuento permanente al comprar y forjar llaves en el clan, 5 / 4 / 3 / 2 / 1 %. Sin premios personales esta semana.',cr_h:'El clan cuenta a sus {n} mejores miembros (3+ días en el clan): solo puntos de la Torre 🗼. ✅: cuenta para el clan.',race_my:'Tus puntos de la Torre: 🗼 {s}',race_ok:'✅ Tus puntos cuentan para tu clan.',race_need:'Los puntos de la Torre cuentan para tu clan; sin premios personales esta semana.',race_past_cy:'Abajo, el resultado de la última carrera (Torre de jefes): cuánto sumó cada miembro del clan.'}};
const TWK_TX={uk:{rel_twkey:'Ключ Башні',rel_for_tw:'За що: {p} місце в гонці кланів Башні босів ({w}).',rel_give_k:'Дає: −{k}% до ціни купівлі й крафту ключів у клані — назавжди.',kd_note:'Реліквія «Ключ Башні»: ключі дешевші на {k}%.'},ru:{rel_twkey:'Ключ Башни',rel_for_tw:'За что: {p} место в гонке кланов Башни боссов ({w}).',rel_give_k:'Даёт: −{k}% к цене покупки и крафта ключей в клане — навсегда.',kd_note:'Реликвия «Ключ Башни»: ключи дешевле на {k}%.'},en:{rel_twkey:'Tower Key',rel_for_tw:'Earned for {p} place in the Boss Tower clan race ({w}).',rel_give_k:'Gives −{k}% to the price of buying and crafting keys in the clan — forever.',kd_note:'Tower Key relic: keys are {k}% cheaper.'},es:{rel_twkey:'Llave de la Torre',rel_for_tw:'Por el puesto {p} en la carrera de clanes de la Torre de jefes ({w}).',rel_give_k:'Da: −{k}% al precio de comprar y forjar llaves en el clan, para siempre.',kd_note:'Reliquia Llave de la Torre: llaves un {k}% más baratas.'}};for(const l in TWK_TX)if(I18N[l])Object.assign(I18N[l].t,TWK_TX[l]);
let raceZv=0;function zvWk(w){const on=String(w||'')==='2026-12-28';if(on){raceZv=1;try{window.zvRace&&window.zvRace()}catch(e){}}return on} // 24.12 (Влад): гонка 28.12–03.01 — лише очки Звіролова, Циклопеня найактивнішим
let raceSc=0;function scWk(w){const on=String(w||'')==='2026-11-30';if(on){raceSc=1;try{window.scRace&&window.scRace()}catch(e){}}return on} // з тижня 30.11 гонка — лише очки Скорпіона (сервер RACE_SC_WK, 0089)
function flush(){scOn();if(G&&dirty[tab]){dirty[tab]=0;({tasks:renderTasks,ptn:renderPtn,quest:renderQuest,ach:renderAch,coll:renderColl,wboss:renderWb,pet:renderPet,hero:renderHero,bag:renderBag,forge:renderForge,dng:renderDng,train:renderTrain,log:renderLog,arena:renderArena,parena:()=>{try{window.paRender&&paRender()}catch(e){console.error('paRender',e)}},top:renderRank,prof:renderProfile,skins:renderSkins,wd:renderWd,shop:renderShop,clan:renderClan,market:mktAuto})[tab]()}}

// ---------- профіль ----------
let profData=null,profBusy=false,adminData=null;
const dt=s=>{if(!s)return '—';const d=new Date(s);return String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+d.getFullYear()};
function copyText(t){try{navigator.clipboard.writeText(t);toast(T('copied'))}catch(e){toast(t)}}
// ---------- вивід коштів (Влад 12.11) ----------
// баланс $ наповнюватиметься з пулу (схема Г), поки 0; заявку виплачує адмін вручну з Tonkeeper
let wdData=null,wdBusy=false,wdAdm=null,wdCur='gram',wdAt=0;
const wdLoad=()=>{if(wdBusy)return;wdBusy=true;api('wdInfo').then(r=>{wdData=r.out;wdAt=Date.now();wdChip(r.out&&r.out.bal)}).catch(e=>{toast(errT(e));return slp(5000)}).finally(()=>{wdBusy=false;dirty.wd=1})};
const WD_ST={new:'⏳',approved:'👍',sending:'📤',paid:'✅',rejected:'❌'}; // 21.11: approved/sending — касир на сервері (бачить адмін; гравцю сервер показує «очікує»)
// 13.11 (Влад «А»): «Мої реферали» — рівні 1·2·3, рівень і етап, прихід, останній вхід, скільки $ отримано з кожного; у Профілі й у Виводі
let refData=null,refAt=0,refBusy=false,refLv=0,refAll=false;
function refsCard(pane){
 if((!refData&&Date.now()-refAt>15e3)||(refData&&Date.now()-refAt>6e4)){if(!refBusy){refBusy=true;api('refList').then(r=>{refData=r.out;refAt=Date.now()}).catch(()=>{refAt=Date.now()}).finally(()=>{refBusy=false;dirty[pane]=1;flush()})}
}
 if(!refData)return `<div class="card"><h4>👥 ${T('myrefs')}</h4><div class="empty">${T('loading')}</div></div>`;
 const D=refData,L=D.lv[refLv]||[],now=Date.now(),day=864e5,shown=refAll?L:L.slice(0,30);
 const seen=x=>{if(!x.seen)return '';const d=Math.floor((now-Date.parse(x.seen))/day);return d<1?`🟢 ${T('ref_seen_now')}`:d<2?T('ref_seen_1'):T('ref_seen_d',{n:d})};
 return `<div class="card"><h4>👥 ${T('myrefs')}</h4>${D.usd>0?`<p style="margin:4px 0"><b>💵 ${T('ref_got',{n:D.usd.toFixed(2)})}</b></p>`:''}
  ${D.clan?`<button class="btn pri" id="refClanInv" style="width:100%;margin:2px 0 6px">🔗 ${T('ref_clan_inv',{c:esc(D.clan.n)})}</button>${(()=>{const n=(D.lv[0]||[]).filter(x=>x.id&&!x.cl&&!refInvSent[x.id]).length; /* лише 1-ша лінія (Влад 16.11) */return n?`<button class="btn" id="refInvAll" style="width:100%;margin:0 0 8px">🏰 ${T('rinv_all',{n})}</button>`:''})()}`:''}
  <div class="row reflv">${[0,1,2].map(k=>`<button class="btn ${k===refLv?'on pri':''}" data-reflv="${k}">${T('ref_tab',{n:k+1})} · ${D.n[k]}</button>`).join('')}</div>
  <p class="hint" style="margin:4px 0 6px">${T('ref_lv_h'+(refLv+1),{p:D.pct[refLv]})}</p>
  ${L.length?'<div class="rank reflist">'+shown.map(x=>`<div><b>👤</b><span>${esc(x.name)}<small>${T('lvl',{n:x.lvl})} · ${T('stage',{n:x.stage})} · ${T('ref_join',{d:dt(x.joined)})}${seen(x)?' · '+seen(x):''}</small>${D.clan&&x.id&&!x.cl?(refInvSent[x.id]?`<em class="rinvok">✓ ${T('rinv_sent')}</em>`:`<button class="btn rinv" data-rinv="${x.id}">🏰 ${T('rinv_btn')}</button>`):''}</span><i style="color:${x.usd>0?'var(--green,#7fd67f)':'var(--mut)'};font-weight:700">${x.usd>0?'+$'+x.usd.toFixed(2):'—'}</i></div>`).join('')+'</div>'+(L.length>shown.length?`<button class="btn" data-refall="1" style="margin-top:6px;width:100%">${T('ref_all',{n:L.length})}</button>`:''):`<p class="hint">${refLv?T('ref_none_lv'):T('no_refs')}</p>`}</div>`}
var refInvSent={}; // 16.11: кому вже надіслано запрошення в клан у цій сесії
function refsBind(root,pane){const ia=root.querySelector('#refInvAll');if(ia)ia.onclick=()=>{ia.disabled=true;ia.textContent='⏳';api('clanInviteAll').then(r=>{const o=r.out||{};(o.ids||[]).forEach(id=>refInvSent[id]=1);haptic('medium');toast(T('rinv_all_ok',{n:o.sent})+(o.left?' · '+T('rinv_all_left',{n:o.left}):''));dirty[pane]=1;flush()}).catch(e=>{toast(errT(e));ia.disabled=false;dirty[pane]=1;flush()})};
 root.querySelectorAll('[data-rinv]').forEach(b=>b.onclick=()=>{const pid=+b.dataset.rinv;b.disabled=true;b.textContent='⏳';api('clanInvite',{pid}).then(()=>{refInvSent[pid]=1;haptic('light');toast(T('rinv_ok'));dirty[pane]=1;flush()}).catch(e=>{toast(errT(e));if(/cinv_dup|cinv_in/.test(e.message)){refInvSent[pid]=1;dirty[pane]=1;flush()}else{b.disabled=false;b.textContent='🏰 '+T('rinv_btn')}})});
 const ci=root.querySelector('#refClanInv');if(ci&&refData&&refData.clan)ci.onclick=()=>{const C=refData.clan,u=clanLink(C.id),t=T('cinv_msg',{c:C.n}),w=tg(),sh='https://t.me/share/url?url='+encodeURIComponent(u)+'&text='+encodeURIComponent(t);if(w&&w.openTelegramLink)w.openTelegramLink(sh);else window.open(sh,'_blank','noopener')};
 root.querySelectorAll('[data-reflv]').forEach(b=>b.onclick=()=>{refLv=+b.dataset.reflv;refAll=false;dirty[pane]=1;flush()});
 root.querySelectorAll('[data-refall]').forEach(b=>b.onclick=()=>{refAll=true;dirty[pane]=1;flush()})}
function renderWd(){const el=$('p-wd');
 if(wdData)live('wd',()=>api('wdInfo').then(r=>r.out),o=>{if(same(o,wdData))return false;wdData=o;wdAt=Date.now();return true}); // свіжі статуси заявок раз на хвилину (поки показуємо старі)
 if(!wdData){el.innerHTML=`<div class="empty">${T('loading')}</div>`;wdLoad();return}
 const D=wdData,A=D.acc,mn=D.min[wdCur],left=Math.max(0,Math.round((D.cap-D.used)*100)/100),mx=Math.max(0,Math.floor(Math.min(D.bal,left)*100+1e-6)/100); // 21.11 (Влад): більше, ніж є на балансі (і в ліміті), ввести не можна
 const SB0=D.subs||{},subOk=['news','chat','pay'].every(k=>SB0[k]==='in');
 const subBad=['news','chat'].some(k=>SB0[k]==='kicked'),subErr=['news','chat'].some(k=>SB0[k]==='err');
 const why=!A.ok?T('wd_need'):!subOk?T(subBad?'wd_sub_ban':subErr?'wd_sub_err':'wd_need_subs'):!D.wallet?T('wd_need_wallet'):!D.proved?T('wd_need_proof'):D.pending?T('wd_pending_t'):D.bal<=0?T('wd_empty'):D.bal<mn?T('wd_low',{m:mn}):left<mn?T('wd_cap_t'):'';
 let h=`<div class="card"><h4>💸 ${T('wd_bal')}</h4><div class="wdbal">$${D.bal.toFixed(2)}</div><p class="hint" style="margin:4px 0 0">${T('wd_bal_hint')}</p></div>`;
 h+=`<div class="card"><h4>🔓 ${T('wd_acc')}</h4><p style="margin:4px 0">${A.lvl>=A.needLvl?'✅':'⏳'} ${T('wd_acc_lvl',{n:Math.min(A.lvl,A.needLvl),m:A.needLvl})}</p><p style="margin:4px 0">${A.days>=A.needDays?'✅':'⏳'} ${T('wd_acc_days',{n:Math.min(A.days,A.needDays),m:A.needDays})}</p></div>`;
 // 14.11 (Влад): обов'язкові підписки на канал новин і чат гри — без них вивід недоступний
 h+=`<div class="card wdsubs"><h4>📌 ${T('wd_subs_t')}</h4><p class="hint" style="margin:0 0 6px">${T('wd_subs_h')}</p>`+[['news','📢','GRIMTALENEWS'],['chat','💬','GRIMTALECHAT'],['pay','💸','GRIMTALEPAYOUTS']].map(([k,ic,u])=>{const st=SB0[k];return `<div class="wdsub"><span>${st==='in'?'✅':st==='err'?'⚠️':st==='kicked'?'⛔':'❌'} ${ic} ${T('wd_sub_'+k)} <span class="hint" style="margin:0">@${u}</span></span>${st==='out'||!st?`<button class="btn" data-wdsub="${u}">${T('wd_sub_go')}</button>`:''}</div>`}).join('')+(subOk||subBad?'':`<div class="row" style="margin-top:6px"><button class="btn pri" id="wdSubChk">🔄 ${T('wd_sub_chk')}</button></div>`)+(subBad?`<p class="hint" style="margin:6px 0 0">${T('wd_sub_ban')}</p>`:subErr?`<p class="hint" style="margin:6px 0 0">${T('wd_sub_err')}</p>`:'')+`</div>`;
 // 22.11 (Влад): гаманець — лише кнопкою «Підключити гаманець» (TON Connect з доказом власника); у Walt адреси GRAM і USDT різні, тож ручне поле прибрано
 const wOk=D.wallet&&D.proved;
 h+=`<div class="card"><h4>👛 ${T('wd_wallet')}</h4>${D.wallet?`<p class="wdaddr">${esc(D.wallet)}</p><p class="hint" style="margin:0 0 6px">${wOk?'✅ '+T('wd_proved'):'⚠️ '+T('wd_need_proof')}</p>`:''}${wOk?'':`<p class="hint" style="margin:0 0 8px">${T('wd_wallet_hint')}</p>`}<button class="btn${wOk?'':' pri'}" id="wdConn" ${A.ok?'':'disabled'}>🔗 ${T(wOk?'wd_conn_other':'wd_conn')}</button>${A.ok?'':`<p class="hint" style="margin:6px 0 0">${T('wd_wallet_acc')}</p>`}</div>`;
 h+=`<div class="card"><h4>📤 ${T('wd_out')}</h4><div class="chips">${['gram','usdt'].map(c=>`<button data-wdc="${c}" class="${wdCur===c?'act':''}">${c==='gram'?'GRAM':'USDT'} (TON) · ${T('wd_from',{m:D.min[c]})}</button>`).join('')}</div>${D.cap<1000?`<p class="hint" style="margin:6px 0">${T('wd_lim',{l:left.toFixed(2),c:D.cap})}</p>`:''}<div class="row" style="gap:8px;align-items:center"><input id="wdUsd" class="inp" type="number" min="${mn}" max="${mx}" step="0.01" inputmode="decimal" placeholder="$ ${mn}–${mx.toFixed(2)}"><button class="btn" id="wdMax" ${why?'disabled':''}>${T('wd_max')}</button><button class="btn pri" id="wdGo" ${why?'disabled':''}>${T('wd_go')}</button></div>${why?`<p class="hint" style="margin:6px 0 0">${why}</p>`:''}<p class="hint" style="margin:6px 0 0">${T('wd_note')}</p></div>`;
 const R=D.ref||{sum:0,list:[]};h+=`<div class="card"><h4>👥 ${T('wd_ref')}</h4><p style="margin:4px 0"><b>${T('wd_ref_sum',{n:R.sum.toFixed(2)})}</b></p><p class="hint" style="margin:0 0 6px">${T('wd_ref_hint')}</p>`+(R.list.length?R.list.map(x=>`<div class="row" style="justify-content:space-between;margin:4px 0"><span>${x.usd<0?'↩️ −':'💵 +'}$${Math.abs(x.usd).toFixed(2)} · ${T('wd_ref_lv',{n:x.lv})}</span><span class="hint" style="margin:0">${dt(x.at)}</span></div>`).join(''):`<p class="hint" style="margin:0">${T('wd_ref_none')}</p>`)+`</div>`+refsCard('wd'); // 13.11 (Влад): нарахування з покупок рефералів
 if((D.prizes||[]).length)h+=`<div class="card"><h4>🏆 ${T('wd_prizes')}</h4>`+D.prizes.map(x=>`<div class="row" style="justify-content:space-between;margin:4px 0"><span>💵 +$${Number(x.usd).toFixed(2)} · ${x.kind==='wboss'?'🩸':x.kind==='rating'?'⚔️':x.kind==='parena'?'🐾':'💪'} #${Number(x.place)}</span><span class="hint" style="margin:0">${x.hold?'⏳ '+T('wd_hold',{d:dt(x.hold)}):dt(x.at)}</span></div>`).join('')+`</div>`; // 16.11: призи тижня з пулу; hold — ще не на балансі
 if(D.list.length)h+=`<div class="card"><h4>🧾 ${T('wd_hist')}</h4>`+D.list.map(x=>`<div class="row" style="justify-content:space-between;margin:4px 0"><span>${WD_ST[x.status]||''} $${Number(x.usd).toFixed(2)} · ${String(x.cur).toUpperCase()}</span><span class="hint" style="margin:0">${dt(x.created_at)} · ${T('wd_st_'+x.status)}</span></div>`).join('')+`</div>`;
 if(V.isAdmin){h+=`<div class="card"><h4>🛠 ${T('wd_adm')}</h4><button class="btn" id="wdAdmLoad">🔄 ${T('wd_adm_load')}</button>`;
  const PS=wdAdm&&wdAdm.payer;if(wdAdm)h+=`<p class="hint" style="margin:6px 0">🏦 ${T('wd_payer')}: ${PS&&PS.addr&&PS.seen_at&&Date.now()-Date.parse(PS.seen_at)<3e5?`${PS.paused?'⏸':'✅'} ${Number(PS.gram||0).toFixed(3)} GRAM · ${Number(PS.usdt||0).toFixed(2)} USDT`:T('wd_payer_off')}</p>`; // 21.11: гарячий гаманець касира (/payer у боті)
  if(wdAdm)h+=wdAdm.list.length?wdAdm.list.map(x=>`<div class="wdadm"><b>#${x.id}</b> ${WD_ST[x.status]||''} $${Number(x.usd).toFixed(2)} ${String(x.cur).toUpperCase()}${x.first?' · ⚠️ '+T('wd_first'):''}<br><span class="hint" style="margin:0">${esc(x.name)} · id ${x.player_id} · ${dt(x.created_at)}${x.subs?` · 📢${x.subs.news==='in'?'✅':'❌'} 💬${x.subs.chat==='in'?'✅':'❌'} 💸${x.subs.pay==='in'?'✅':'❌'}`:''}</span><br><span class="wdaddr" data-wdcp="${esc(x.addr)}">${esc(x.addr)} 📋</span>${x.err?`<br><span class="hint" style="margin:0">⚠️ ${esc(x.err)}</span>`:''}${x.seqno!=null&&x.status!=='sending'?`<br><span class="hint" style="margin:0">🔒 ${T('wd_pin')}</span>`:''}${(x.status==='new'||x.status==='approved')&&!x.hand&&x.seqno==null?`<div class="row" style="gap:6px;margin-top:6px;align-items:center"><button class="btn" data-wdhand="${x.id}">${T('wd_hand')}</button><button class="btn" data-wdno="${x.id}">❌</button></div>`:''}${x.status==='new'&&x.hand?`<span class="hint" style="margin:0"> · 🖐 ${T('wd_hand_on')}</span><div class="row" style="gap:6px;margin-top:6px;align-items:center"><input class="inp" data-wdtx="${x.id}" placeholder="tx (${T('wd_opt')})"><button class="btn pri" data-wdok="${x.id}">✅</button><button class="btn" data-wdno="${x.id}">❌</button></div>`:x.tx?`<br><span class="hint" style="margin:0">tx ${esc(x.tx)}</span>`:''}</div>`).join(''):`<p class="hint">${T('wd_adm_none')}</p>`;
  h+=`</div>`}
 const keep={};el.querySelectorAll('input').forEach(i=>{const k=i.id||'tx'+i.dataset.wdtx;if(i.value)keep[k]=i.value}); // синхронізація перемальовує вкладку — не губимо введене
 el.innerHTML=h;refsBind(el,'wd');
 el.querySelectorAll('input').forEach(i=>{const k=i.id||'tx'+i.dataset.wdtx;if(keep[k])i.value=keep[k]});
 el.querySelectorAll('[data-wdc]').forEach(b=>b.onclick=()=>{wdCur=b.dataset.wdc;dirty.wd=1;flush()});
 el.querySelectorAll('[data-wdsub]').forEach(b=>b.onclick=()=>{haptic('light');tgOpen('https://t.me/'+b.dataset.wdsub)});
 if($('wdSubChk'))$('wdSubChk').onclick=()=>{const b=$('wdSubChk');b.disabled=true;api('wdInfo',{fresh:1}).then(r=>{wdData=r.out;wdAt=Date.now();const S2=r.out.subs||{},ok=['news','chat','pay'].every(k=>S2[k]==='in');toast(T(ok?'wd_sub_ok':Object.values(S2).includes('kicked')?'wd_sub_ban':Object.values(S2).includes('err')?'wd_sub_err':'wd_sub_no'));haptic(ok?'medium':'light');dirty.wd=1;flush()}).catch(e=>{toast(errT(e));b.disabled=false})};
 $('wdConn').onclick=()=>{if(D.wallet&&D.proved)modal(`<div class="big">👛</div><p>${T('wd_bind_q')}</p>`,T('wd_conn'),()=>{wdConnect()},null,'wdbind');else wdConnect()};
 $('wdUsd').oninput=()=>{const i=$('wdUsd'),v=+i.value;if(v>mx){i.value=mx.toFixed(2);toast(T('wd_over',{m:mx.toFixed(2)}))}};
 $('wdMax').onclick=()=>{$('wdUsd').value=mx.toFixed(2)};
 $('wdGo').onclick=()=>{const u=Math.floor((+$('wdUsd').value||0)*100+1e-6)/100;if(u<mn){toast(T('wd_low',{m:mn}));return}
  if(u>mx){$('wdUsd').value=mx.toFixed(2);toast(T('wd_over',{m:mx.toFixed(2)}));return}
  modal(`<div class="big">💸</div><p>${T('wd_q',{u:u.toFixed(2),c:wdCur.toUpperCase()})}</p><p class="wdaddr">${esc(D.wallet)}</p><p class="hint">${T('wd_full')}</p>`,T('wd_go'),()=>api('wdReq',{cur:wdCur,usd:u}).then(()=>{toast(T('wd_sent'));wdData=null;dirty.wd=1;flush()}).catch(e=>{toast(errT(e));if(/wd_subs/.test(String(e&&e.message)))api('wdInfo',{fresh:1}).then(r=>{wdData=r.out;wdAt=Date.now();dirty.wd=1;flush()}).catch(()=>{})}),null,'wdq')};
 if($('wdAdmLoad'))$('wdAdmLoad').onclick=()=>api('wdAdmin').then(r=>{wdAdm=r.out;dirty.wd=1;flush()}).catch(e=>toast(errT(e)));
 el.querySelectorAll('[data-wdcp]').forEach(b=>b.onclick=()=>copyText(b.dataset.wdcp));
 const mark=(id,st)=>{const t=el.querySelector(`[data-wdtx="${id}"]`);api('wdMark',{id,st,tx:t?t.value.trim():''}).then(()=>{toast('#'+id+' '+T('wd_st_'+st));return api('wdAdmin')}).then(r=>{wdAdm=r.out;dirty.wd=1;flush()}).catch(e=>toast(errT(e)))};
 el.querySelectorAll('[data-wdok]').forEach(b=>b.onclick=()=>modal(`<p>${T('wd_paid_q',{id:b.dataset.wdok})}</p>`,'✅',()=>mark(+b.dataset.wdok,'paid'),null,'wdpaid'+b.dataset.wdok));
 el.querySelectorAll('[data-wdno]').forEach(b=>b.onclick=()=>modal(`<p>${T('wd_rej_q',{id:b.dataset.wdno})}</p>`,'❌',()=>mark(+b.dataset.wdno,'rejected'),null,'wdrej'+b.dataset.wdno));
 el.querySelectorAll('[data-wdhand]').forEach(b=>b.onclick=()=>modal(`<p>${T('wd_hand_q',{id:b.dataset.wdhand})}</p>`,T('wd_hand'),()=>{api('wdTake',{id:+b.dataset.wdhand}).then(()=>api('wdAdmin')).then(r=>{wdAdm=r.out;dirty.wd=1;flush()}).catch(e=>toast(errT(e)))},null,'wdhand'+b.dataset.wdhand)); // 21.11: забрати в касира, тоді ✅ з хешем
}
// ---------- вихованці ----------
const PETIC={wolf:'🐺',golem:'🗿',raven:'🐦‍⬛',owl:'🦉',ghost:'👻',phoenix:'🐦‍🔥',cyc:'👁️',cerb:'🐾'},PETS_ORD=['wolf','golem','raven','owl','ghost','phoenix','cyc','cerb'],PET_GUARD=['cerb'],PET_NOTRADE=['cyc','cerb']; // 29.11: вартовий (PET_GUARD) — бонус і вміння діють завжди, у Загоні 100%, не продається // 28.11: Циклопеня — лише за гонку кланів
const SVG_SADDLE='<svg class="svi" viewBox="0 0 32 32"><path d="M4 13.5c3.5-4.5 8-6 12-6s8.5 1.5 12 6c-1.4 2.2-3.6 3-6 3.4-.4 3-2.6 5.6-6 5.6s-5.6-2.6-6-5.6c-2.4-.4-4.6-1.2-6-3.4z" fill="#8a5a33" stroke="#2b2f36" stroke-width="1.4" stroke-linejoin="round"/><path d="M5.3 13.4c3.2-3.7 7-4.9 10.7-4.9v12.8c-2.8 0-4.5-2.3-4.8-5-2.6-.3-4.6-1-5.9-2.9z" fill="#b07a45"/><path d="M10 16.9c1.8.5 4 .7 6 .7s4.2-.2 6-.7" fill="none" stroke="#2b2f36" stroke-width="1.1" opacity=".55" stroke-dasharray="1.6 1.3"/><path d="M11 21.5v4.5M21 21.5v4.5" stroke="#6b4a2a" stroke-width="1.6"/><path d="M8.5 25.5h5v3.5h-5zM18.5 25.5h5v3.5h-5z" fill="#9aa4b0" stroke="#2b2f36" stroke-width="1.2" stroke-linejoin="round"/><circle cx="16" cy="11" r="1.6" fill="#b98a3e" stroke="#2b2f36" stroke-width="1"/></svg>',SVG_PARM='<svg class="svi" viewBox="0 0 32 32"><path d="M3 9.5 9 6h14l6 3.5-1.5 9.5c-3.3 1-7 1.5-11.5 1.5S7.8 20 4.5 19z" fill="#9aa4b0" stroke="#2b2f36" stroke-width="1.4" stroke-linejoin="round"/><path d="M9.3 6.8H16v12.9c-4.2 0-7.6-.5-10.7-1.4L4 10z" fill="#c9d0d8"/><path d="M16 6v14.5M4.2 13.5c3.7 1 7.6 1.5 11.8 1.5s8.1-.5 11.8-1.5" fill="none" stroke="#2b2f36" stroke-width="1.2" opacity=".55"/><path d="M6 20.5l-1 6h4.5l1-5.3M26 20.5l1 6h-4.5l-1-5.3" fill="#8a5a33" stroke="#2b2f36" stroke-width="1.2" stroke-linejoin="round"/><g fill="#b98a3e" stroke="#2b2f36" stroke-width=".8"><circle cx="9" cy="10" r="1.1"/><circle cx="23" cy="10" r="1.1"/><circle cx="12" cy="17" r="1.1"/><circle cx="20" cy="17" r="1.1"/></g></svg>',SVG_PHELM='<svg class="svi" viewBox="0 0 32 32"><path d="M5 4l5 6M27 4l-5 6" stroke="#2b2f36" stroke-width="3.6" stroke-linecap="round"/><path d="M5 4l5 6M27 4l-5 6" stroke="#c9d0d8" stroke-width="1.6" stroke-linecap="round"/><path d="M16 7c-6 0-9.5 4-9.5 9 0 3 1.2 5.5 3.5 7.5L16 29l6-5.5c2.3-2 3.5-4.5 3.5-7.5 0-5-3.5-9-9.5-9z" fill="#9aa4b0" stroke="#2b2f36" stroke-width="1.4" stroke-linejoin="round"/><path d="M16 7.7c-5.3 0-8.7 3.6-8.7 8.3 0 2.8 1.1 5 3.2 6.9L16 28z" fill="#c9d0d8"/><path d="M10 15.5h4.3v2.4H10zM17.7 15.5H22v2.4h-4.3z" fill="#16181d"/><path d="M16 8v20" stroke="#2b2f36" stroke-width="1.1" opacity=".5"/><path d="M13 22.5h6" stroke="#2b2f36" stroke-width="1.2" opacity=".6"/></svg>';
const PGSLOTS=['saddle','parmor','phelmet'],PGIC={saddle:SLOTIMG('saddle'),parmor:SLOTIMG('parmor'),phelmet:SLOTIMG('phelmet')};let pgCat=false,pgLv=0,pgLvFor='';const pgCost=l=>({mat:Math.min(2,Math.floor(l/10)),matN:10+l,shards:30*l}); // як pgearCost на сервері

// 12.12 (гравець: скував легендарну річ вихованцю й замість «Надіти» влучив у «Розібрати» — кілька разів): епічна й краща річ — спершу вікно,
// як продаж легендарки героя (sellOneAsk): значок, рідкість, рівень, властивості й скільки 🔩 дасть (як actPetDis: ½ ціни кування × prar). Звичайні — одним тапом, як раніше.
const pgDisGo=id=>act('petDis',{ids:[id]},r=>toast(T('pg_dis_done',{n:r.out.n,s:fmt(r.out.shards)})));
function pgDisAsk(id){const it=((G.pet||{}).inv||[]).find(x=>x.id===id);if(!it||it.r<3){pgDisGo(id);return}
 const sh=Math.round(pgCost(it.il).shards*0.5*((((V.pet||{}).gear||{}).prar||[])[it.r]||0));
 modal(`<div class="big">${gearIc(it,1)}</div><h3 style="color:${RAR[it.r].c}">${T('pslot_'+it.slot)}</h3><p class="hint">${RAR[it.r].n} · ${T('lvl',{n:it.il})}</p><div class="st">${pgSt(it)}</div><p>${it.r>=5?T('pg_dis_hi',{s:fmt(sh)}):T('pg_dis_ask')}</p>`,`⚒️ ${T('pg_dis')}${sh?' · 🔩'+fmt(sh):''}`,()=>pgDisGo(id),null,'pgdis')}
const pgSt=it=>[['ab','pg_ab'],['atk','pg_atk'],['hp','pg_hp'],['def','pg_def'],['crit','pg_crit'],['xp','pg_xp'],['gold','pg_gold']].filter(([k])=>it.st[k]).map(([k,t])=>T(t,{v:it.st[k]})).join(' · ');
const petImg=(sp,l)=>IMG('pet_'+sp+(1+petEvoN(l||1)))+'?v=3'; // 06.12: v3 — Привид 3 без білих плям у кільцях ланцюга
const petIc=(sp,big,l)=>PETIC[sp]?`<img class="pet-ic${big?' big':''}" src="${petImg(sp,l)}" alt="">`:`<span class="pet-ic${big?' big':''}">❔</span>`,eggIc=e=>e==='l'?`<img class="egg-l" src="assets/pet_egg_leg.webp?v=1" alt="🥚">`:`<i class="egg-i" style="display:inline-block;width:22px;height:22px;vertical-align:-5px;background:url(assets/eggs/egg_${e==='r'||e==='f'||e==='y'?e:'c'}.webp?v=1) center/contain no-repeat"></i>`,eggN=e=>T(e==='r'?'egg_r':e==='l'?'egg_l':e==='f'?'egg_f':e==='y'?'egg_y':'egg_c'); // 29.11: преміум-яйце (l); 05.12: намальовані яйця, Вогняне (f) — з походу Фенікса
// рамка вихованця за зірками (картка 3, варіант B, 08.11): товста градієнтна рамка, ромби в кутах, стрічка з зірками внизу.
// ★1 сіра · ★2 зелена · ★3 синя · ★4 фіолетова · ★5 золота з м'яким сяйвом; колір — CSS-змінна --pf у класі .s1…s5
const petFrame=(sp,l,s,big)=>{const s0=Math.max(1,Math.min(10,s||1));s=Math.min(5,s0);return `<span class="pfB s${s}${big?' big':''}"><span class="pfB-in"><img src="${petImg(sp,l)}" alt=""></span><i class="o1"></i><i class="o2"></i><i class="o3"></i><i class="o4"></i><span class="pfst">${s0>5?s0+'★':'★'.repeat(s)}</span></span>`}; // 17.12: ★6–10 — числом
const petEvoN=l=>l>=20?2:l>=10?1:0,stars=(s,m=5)=>{s=s||0;if(s>5)m=10;return '<span class="stars">'+'★'.repeat(Math.min(5,s))+(s>5?'<b style="color:#3fd0d4">'+'★'.repeat(s-5)+'</b>':'')+'<i>'+'★'.repeat(Math.max(0,m-s))+'</i></span>'}; // 17.12: ★6–10 бірюзові
const dur=ms=>{const m=Math.round(ms/60000);return m%60?hms(ms):T('t_hh',{h:m/60})}; // тривалість без «0 хв»
const hms=ms=>{const m=Math.ceil(ms/60000),h=Math.floor(m/60);return h?T('t_hm',{h,m:m%60}):T('t_m',{m})};
function petFighter(){const e=$('petf');if(!e)return;const P=G&&G.pet;if(P&&P.act){const p=P.list[P.act];e.innerHTML=`<img src="${petImg(P.act,p.l)}" alt="">`;e.className='petf evo'+petEvoN(p.l)+' ps-'+P.act;e.style.display=''}else e.style.display='none'}
// 15.11 (Влад): Лігво вихованців (15 місць) — повтори виду, який уже на ★5 (раніше пропадали в лічильнику). Продаж з Лігва — пізніше (сервер: PET.storeMax, pet.st)
const pstMax=()=>(((V.pet||{}).cfg||{}).storeMax)||15;
const p2=()=>(((V.pet||{}).info||{}).p2)||{max:10,per:5},pbank=()=>(((V.pet||{}).info||{}).bank)||{};
const pbRoom=(P,sp)=>{const p=(P.list||{})[sp],c=p2();return p&&p.s>=5&&p.s<c.max?(c.max-p.s)*c.per-(pbank()[sp]||0):0}; // 17.12: скільки дублів ще влізе в банку виду до ★10
function pstCard(P){const st=P.st||[],m=pstMax(),B=pbank(),c2=p2();const g={};for(const x of st)g[x.sp]=(g[x.sp]||0)+1;const bk=Object.keys(B).filter(sp=>B[sp]>0);if(!st.length&&!bk.length)return '';const anyB=Object.keys(g).some(sp=>pbRoom(P,sp)>0);
 return `<div class="card"><h4>🐾 ${T('pst_t',{n:st.length,m})}</h4><p class="hint">${T('pst_hint')}</p><p class="hint">🫙 ${T('pbk_hint',{n:c2.per,m:c2.max})}</p>${anyB?`<div class="row"><button class="btn pri" id="pbkAll">🫙 ${T('pbk_all')}</button></div>`:''}${bk.filter(sp=>!g[sp]).map(sp=>`<div class="item"><div class="ic">${petIc(sp,0,1)}</div><div class="info"><div class="nm">${T('pet_'+sp)}</div><div class="sub">🫙 ${T('pbk_sub',{b:B[sp],n:c2.per,s:((P.list[sp]||{}).s||5)+1})}</div></div></div>`).join('')}${st.length>=m?`<p class="hint" style="color:var(--gold)">⚠️ ${T('pst_full')}</p>`:''}`+
  Object.keys(g).map(sp=>{const nb=st.filter(x=>x.sp===sp&&x.b).length;return `<div class="item"><div class="ic">${petIc(sp,0,1)}</div><div class="info"><div class="nm">${T('pet_'+sp)}${g[sp]>1?' ×'+g[sp]:''}</div><div class="sub">${T('pst_sub')}${nb?' · '+T('pst_sub_b',{n:nb}):''}${B[sp]||pbRoom(P,sp)?' · 🫙 '+T('pbk_sub',{b:B[sp]||0,n:c2.per,s:((P.list[sp]||{}).s||5)+1}):''}${sp==='cyc'?' · '+T('pet_race_only'):PET_NOTRADE.includes(sp)?' · '+T('pet_prem_only'):''}</div></div><div class="acts">${pbRoom(P,sp)>0?`<button class="btn pri" data-pbk="${sp}">🫙 ${T('pbk_put',{n:Math.min(g[sp],pbRoom(P,sp))})}</button>`:''}${PET_NOTRADE.includes(sp)?'':`<button class="btn" data-pss="${sp}">⚖️ ${T('mkt_put')}</button>`}</div></div>`}).join('')+'</div>'} // 24.11 (Влад): з Лігва — на ринок
// 17.12 (Влад): кування спорядження вихованця 5-ї (прадавнє, з ★7) і 6-ї (вічне, з ★10) рідкості — як речі героя, але Матеріал IV і без Сувоїв
let pfSlot='saddle',pfN=3;
const pscoreC=it=>(it.st.ab||0)+(it.st.atk||0)+(it.st.hp||0)+(it.st.def||0)+(it.st.crit||0)*2+(it.st.xp||0)*0.5+(it.st.gold||0)*0.5;
function pfPlan(P,PE,PI,I){const c=p2(),M=c.myth||{need:3,mat4:200,base:30,extra:10,fail:5,cap:80},A=c.ast||{sac:2,mat4:600,base:35,fail:10,cap:80},own=it=>!it.sp||it.sp===P.act;
 const legs=PI.filter(it=>it.r===4&&it.slot===pfSlot&&own(it)).sort((x,y)=>pscoreC(y)-pscoreC(x)),n=Math.max(M.need,Math.min(pfN,M.need+2,legs.length)),mOn=legs.slice(0,n),mc=Math.min(M.cap,M.base+M.extra*Math.max(0,n-M.need)+M.fail*(P.mf||0));
 const inv5=PI.filter(it=>it.r===5&&it.slot===pfSlot&&own(it)).sort((x,y)=>pscoreC(y)-pscoreC(x)),am=PE[pfSlot]&&PE[pfSlot].r===5?PE[pfSlot]:inv5[0],asac=inv5.filter(it=>!am||(it.id!==am.id&&it.il>=am.il)).sort((x,y)=>pscoreC(x)-pscoreC(y)).slice(0,A.sac); // головна — надіта прадавня (як у героя), інакше найкраща з сумки; жертви — найслабші з сумки
 return {c,M,A,legs,mOn,mc,am,asac,ac:Math.min(A.cap,A.base+A.fail*(P.af||0)),m4:(G.mats||[])[3]||0}}
function pfCard(P,a,PE,PI,I){const c=p2(),g=c.gear||{5:7,6:10};if(a.s<5)return '';const L=pfPlan(P,PE,PI,I);
 let h=`<h4 style="margin-top:12px">◆ ${T('pf_t')}</h4><p class="hint">${T('pf_hint',{a:g[5],b:g[6]})}</p><div class="row">${PGSLOTS.map(s=>`<button class="btn${s===pfSlot?' pri':''}" data-pfs="${s}">${PGIC[s]} ${T('pslot_'+s)}</button>`).join('')}</div>`;
 if(a.s<g[5])return h+`<p class="hint">🔒 ${T('pf_lock',{s:g[5]})}</p>`;
 const fx=L.M.base>=100; // 17.12 (Влад «В»): без шансу, лише ціна
 h+=`<div class="chbox"><div class="chrow"><span style="color:${RAR[5].c}">${T('pf_myth')}</span>${fx?'':`<b>${fmtN(L.mc)}%</b>`}</div>${fx?`<p class="sub">${T('pf_myth_fx',{n:L.M.need})}</p>`:`<div class="cbar"><i style="width:${L.mc}%"></i></div><p class="sub">${T('pf_myth_d',{n:L.M.need,e:L.M.extra,f:L.M.fail,m:L.M.cap})}</p>`}
  ${needRows([[MIC(3),T('gem_mm_mat',{m:MATN[3]}),L.M.mat4,L.m4],['🐴',T('pf_legs',{s:T('pslot_'+pfSlot)}),L.M.need,L.legs.length]])}
  ${fx?'':`<div class="row"><button class="btn" id="pfNm" ${pfN>L.M.need?'':'disabled'}>−</button><span class="sub" style="align-self:center">${T('pf_on',{n:L.mOn.length})}</span><button class="btn" id="pfNp" ${pfN<L.M.need+2&&L.legs.length>pfN?'':'disabled'}>+</button></div>`}
  <div class="row"><button class="btn pri big" id="pfMy" ${L.legs.length>=L.M.need&&L.m4>=L.M.mat4?'':'disabled'}>◆ ${fx?T('pf_go_fx'):T('pf_go',{c:fmtN(L.mc)})}</button></div>${fx?'':`<p class="hint">${T('pf_myth_keep',{n:L.M.need})}</p>`}</div>`;
 if(a.s<g[6])return h+`<p class="hint">🔒 ${T('pf_lock6',{s:g[6]})}</p>`;
 const fa=L.A.base>=100;
 h+=`<div class="chbox"><div class="chrow"><span style="color:${RAR[6].c}">${T('pf_ast')}</span>${fa?'':`<b>${fmtN(L.ac)}%</b>`}</div>${fa?`<p class="sub">${T('pf_ast_fx',{n:L.A.sac})}</p>`:`<div class="cbar"><i style="width:${L.ac}%"></i></div><p class="sub">${T('pf_ast_d',{n:L.A.sac,f:L.A.fail,m:L.A.cap})}</p>`}
  ${L.am?`<div class="st">${T('pf_main')}: ${RAR[5].n} · ${T('lvl',{n:L.am.il})} · ${pgSt(L.am)}</div>`:''}
  ${needRows([[MIC(3),T('gem_mm_mat',{m:MATN[3]}),L.A.mat4,L.m4],['◆',T('pf_sacs',{s:T('pslot_'+pfSlot)}),L.A.sac,L.asac.length]])}
  <div class="row"><button class="btn pri big" id="pfAs" ${L.am&&L.asac.length>=L.A.sac&&L.m4>=L.A.mat4?'':'disabled'}>✦ ${fa?T('pf_go_fx'):T('pf_go',{c:fmtN(L.ac)})}</button></div>${fa?'':`<p class="hint">${T('pf_ast_keep')}</p>`}</div>`;
 return h}
function pfBind(E,P,PE,PI,I){
 E.querySelectorAll('[data-pfs]').forEach(b=>b.onclick=()=>{pfSlot=b.dataset.pfs;pfN=3;dirty.pet=1;flush()});
 if($('pfNm'))$('pfNm').onclick=()=>{pfN--;dirty.pet=1;flush()};if($('pfNp'))$('pfNp').onclick=()=>{pfN++;dirty.pet=1;flush()};
 if($('pfMy'))$('pfMy').onclick=()=>{const L=pfPlan(P,PE,PI,I);act('petMyth',{ids:L.mOn.map(i=>i.id)},r=>{const o=r.out;pfN=3;toast(o.win?T('pf_win',{r:RAR[5].n}):T('pf_fail',{n:o.burned}));haptic(o.win?'heavy':'light')})};
 if($('pfAs'))$('pfAs').onclick=()=>{const L=pfPlan(P,PE,PI,I);modal(`<h3>✦ ${T('pf_ast')}</h3><p>${L.A.base>=100?T('pf_ast_ask_fx',{n:L.A.sac}):T('pf_ast_ask',{c:fmtN(L.ac)})}</p>`,T('ast_ex_ask_ok'),()=>act('petAst',{id:L.am.id,sac:L.asac.map(i=>i.id)},r=>{const o=r.out;toast(o.win?T('pf_win',{r:RAR[6].n}):T('pf_fail',{n:o.burned}));haptic(o.win?'heavy':'light')}))};
}
let petTab='grow',petView='main'; // 28.11 (Влад «А»): Вихованці — вкладка нового вигляду і підекран «Загін»
const SQ_POS=[[50,58],[30,62],[70,62],[13,69],[87,69]],SQK={atk:'sqk_atk',def:'sqk_def',gold:'sqk_gold',xp:'sqk_xp',off:'sqk_off',souls:'sqk_souls',hp:'sqk_hp'}; // постаменти зали Загону, % кадру squad_hall (від центру до країв)
const SQ_SHIELD='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/></svg>',pctS=v=>'+'+fmtN(v)+'%';
function sqData(P,D,I,now){const Q=I.sq||{},on=(Q.end||0)>now,sh=Q.share||0.5,defs=D.defs||{},srv={};(Q.parts||[]).forEach(x=>srv[x.sp]=x); // числа активного Загону — із сервера, без нього — прев'ю «дав би»
 const exS=new Set(((V&&V.trn&&V.trn.ex)||[]).map(x=>x.sp)),parts=PETS_ORD.filter(sp=>P.list[sp]&&sp!==P.act&&!PET_GUARD.includes(sp)&&!exS.has(sp)).map(sp=>on&&srv[sp]?srv[sp]:{sp,b:(defs[sp]||{}).b,v:Math.round(((I.bonus||{})[sp]||0)*sh*10)/10}),tot={};
 parts.forEach(x=>{if(x.b)tot[x.b]=Math.round(((tot[x.b]||0)+x.v)*10)/10});
 return {Q,on,sh,parts,tot,usd:Q.usd||9.99,stars:Q.stars||500,days:on?Math.max(1,Math.ceil((Q.end-now)/864e5)):0}}
let petStripAct=null,petStripX=0; // позиція стрічки вихованців переживає перемальовку й перенесення шторки
function petLayout(h,P,D,I,C,a,now,intro=''){const sec={},ps=h.split(/<!--T:(\w+)-->/);for(let i=1;i<ps.length;i+=2)sec[ps[i]]=(sec[ps[i]]||'')+ps[i+1];
 if(sec.grow)sec.grow+=`<details class="pinfo"><summary>${T('pet_how')}</summary><p class="hint">${T('pet_coll_hint',{m:pstMax(),n:p2().per})}</p></details>`;
 const foldHint=(x,last,k)=>{const m=[...x.matchAll(/<p class="hint">[\s\S]*?<\/p>/g)];if(!m.length)return x;const y=last?m[m.length-1]:m[0];return x.slice(0,y.index)+x.slice(y.index+y[0].length)+`<details class="pinfo"><summary>${T(k)}</summary>${y[0]}</details>`}; // довгі пояснення — під «Як це працює» (Влад 28.11: закреслив їх на скріні)
 if(sec.lair)sec.lair=foldHint(sec.lair,0,'pet_how_lair');if(sec.inc)sec.inc=foldHint(sec.inc,1,'pet_how_inc');
 const TB=[['grow','pt_grow'],['gear','pt_gear'],['trn','pt_trn'],['inc','pt_inc'],['lair','pt_lair']].filter(([k])=>sec[k]);if(!sec[petTab])petTab=(TB[0]||['inc'])[0];
 const sp=P.act,b=a?((D.defs||{})[sp]||{}):{},S=I.sq?sqData(P,D,I,now):null,eggs=(P.eggs.c||0)+(P.eggs.r||0)+(P.eggs.l||0)+(P.eggs.f||0);
 let o=ps[0]+`<div class="pnew"><div class="pshow"><img class="pshow-bg" src="${IMG('pets/den')}" alt=""><i class="pshow-fade"></i><div class="pshow-top"><b class="pshow-t">${T('sub_pet')}</b>${S&&(S.on||S.parts.length)?`<button class="pshow-sq${S.on?' on':''}" data-psq="1">${SQ_SHIELD}${S.on?T('sqv_pill',{n:S.days}):T('sq_t')}</button>`:''}</div>`+
  (a?`<img class="pshow-pet" src="${petImg(sp,a.l)}" alt=""><div class="pshow-in"><div class="pshow-nm">${T('pet_'+sp)}</div><div class="pshow-st">${'★'.repeat(a.s)}${'☆'.repeat(Math.max(0,(a.s>=5?p2().max:(C.maxStar||5))-a.s))}</div><div class="pshow-ch"><span>${T('lvl',{n:a.l})}/${C.maxLvl||30} · ${T('pet_form',{f:ROM[petEvoN(a.l)]})}</span><span class="up">${T('petb_'+b.b,{v:(I.bonus||{})[sp]||0})}${b.b2?' · '+T('petb_'+b.b2,{v:(I.bonus||{})[sp]||0}):''}</span></div><div class="pshow-dup">${a.s<(C.maxStar||5)?T('pet_dups',{d:a.d,n:C.dupStar||2}):a.s<p2().max?T('pet_bank_line',{b:pbank()[sp]||0,n:p2().per,s:a.s+1})+`<button class="btn" style="padding:2px 10px;min-height:0;font-size:12px;width:auto;margin-left:6px" data-pgo="lair">${T('pet_bank_go')}</button>`:T('pet_maxstar')}</div><div class="pshow-dup">${T(a.s>=10?'pet_gear10':a.s>=7?'pet_gear7':'pet_gear_soon')}</div>${guardLine(P,D,I,sp)}</div>`:`<div class="pshow-in"><div class="pshow-nm">${T('pt_none')}</div></div>`)+`</div>`;
 o+=pashRow()+intro+`<div class="pstrip">`+PETS_ORD.filter(s=>!PET_GUARD.includes(s)||P.list[s]).map(s=>{const p=P.list[s];return p?`<button class="pst${P.act===s?' act':''}" data-pset="${s}"><img src="${petImg(s,p.l)}" alt=""><b>${T('pet_'+s)}</b><small>${T('lvl',{n:p.l})} · ${p.s}★</small><small class="g">${pctS((I.bonus||{})[s]||0)} ${T(SQK[((D.defs||{})[s]||{}).b])}${((D.defs||{})[s]||{}).b2?' · '+T(SQK[(D.defs||{})[s].b2]):''}</small></button>`:`<div class="pst no"><span>❔</span><b>${T('pet_'+s)}</b><small class="g">${pctS(((D.defs||{})[s]||{}).v||0)} ${T(SQK[((D.defs||{})[s]||{}).b])}</small>${PET_RACE.includes(s)?`<small>${T('pet_race_get')}</small>`:''}</div>`}).join('')+`</div>`;
 if(a||TB.length>1)o+=`<div class="pq">${a?`<button class="btn pri" data-pq="feed">${T('pq_feed')}</button><button class="btn" data-pq="find">${T('pq_finds')}${P.fn?`<em>${P.fn}</em>`:''}</button>`:''}<button class="btn" data-pq="inc">${T('pq_eggs')}${eggs?`<em class="g">${eggs}</em>`:''}</button></div>`;
 o+=(TB.length>1?`<div class="ptabs">`+TB.map(([k,l])=>`<button class="${k===petTab?'on':''}" data-ptab="${k}">${T(l)}</button>`).join('')+`</div>`:'')+TB.map(([k])=>`<div data-ptsec="${k}"${k===petTab?'':' style="display:none"'}>${sec[k]}</div>`).join('');
 if(S&&(S.on||S.parts.length)){const t2=S.parts.slice().sort((x,y)=>y.v-x.v).slice(0,2);o+=`<button class="psq-ban${S.on?' on':''}" data-psq="1"><img src="${IMG('pets/squad_hall')}" alt="" loading="lazy" decoding="async"><i></i><span class="psq-tx"><b>${T('sq_t')}</b><span>${S.on?T('sqb_on',{d:dt(S.Q.end)}):T('sqb_off')}</span>${t2.length?`<span class="up">${(S.on?'':T('sqb_would')+' ')+t2.map(x=>pctS(x.v)+' '+T(SQK[x.b])).join(' · ')}</span>`:''}</span><span class="psq-go">${T('sqb_open')}</span></button>`}
 return o+(sec.end||'')+`</div>`}
// 02.12 (Влад): «Попільна данина» щеняти-вартового — щодня Попіл за зірками (28.12: 50/80/120/160/200); забирати кнопкою раз на день UTC (пропущений день згорає)
const utcDay=()=>new Date(Date.now()).toISOString().slice(0,10);
function pashInfo(){const a=((V&&V.pet||{}).info||{}).ash,P=G&&G.pet;if(!a||!P||!P.list||!P.list[a.sp])return null;return {...a,ready:P.ashD!==utcDay()}}
function pashRow(){const a=pashInfo();if(!a)return '';const t=Math.max(0,Date.UTC(...utcDay().split('-').map((x,i)=>i===1?x-1:+x))+864e5-Date.now());
 return `<div class="pash${a.ready?' on':''}"><span class="pash-tx"><b>⚱️ ${T('pash_t')}</b><small>${T('pash_d',{p:T('pet_'+a.sp),s:'★'.repeat(Math.max(1,Math.min(((V.pet||{}).cfg||{}).maxStar||5,(G.pet.list[a.sp]||{}).s||1))),n:a.v})}</small></span>${a.ready?`<button class="btn pri" id="pAsh">${T('pash_take',{n:a.v})}</button>`:`<span class="pash-ok">✓ ${T('pash_done',{t:hms(t)})}</span>`}</div>`}
function guardLine(P,D,I,act){const g=PET_GUARD.find(x=>P.list[x]&&x!==act);if(!g)return '';const p=P.list[g],A=((D.gear||{}).defs||{})[g]||{base:6,max:15},c=Math.round((A.base+(A.max-A.base)*(Math.max(1,Math.min(5,p.s))-1)/4)*100)/100; // 29.11: вартовий Загону діє й тоді, коли активний інший вихованець
 return `<div class="pshow-gd">🛡 ${T('guard_line',{p:T('pet_'+g),v:fmtN((I.bonus||{})[g]||0),c:fmtN(c)})}</div>`}
function petLayoutBind(E){const go=k=>{const b=E.querySelector(`[data-ptab="${k}"]`);if(b)b.click()};E.querySelectorAll('[data-pgo]').forEach(b=>b.onclick=()=>go(b.dataset.pgo));const st=E.querySelector('.pstrip'),ac=st&&st.querySelector('.pst.act'),ak=ac?ac.dataset.pset:'';if(st){if(ac&&ak!==petStripAct)st.scrollLeft=Math.max(0,ac.offsetLeft-st.offsetLeft-(st.clientWidth-ac.offsetWidth)/2);else st.scrollLeft=petStripX;petStripX=st.scrollLeft;petStripAct=ak;st.onscroll=()=>{petStripX=st.scrollLeft}} // новий активний — у центр стрічки; інакше лишаємо, куди гравець прокрутив (критики 28.11)
 E.querySelectorAll('[data-ptab]').forEach(b=>b.onclick=()=>{petTab=b.dataset.ptab;E.querySelectorAll('[data-ptab]').forEach(x=>x.classList.toggle('on',x===b));E.querySelectorAll('[data-ptsec]').forEach(x=>x.style.display=x.dataset.ptsec===petTab?'':'none');haptic('light')});
 E.querySelectorAll('[data-pq]').forEach(b=>b.onclick=()=>{const k=b.dataset.pq;if(k==='find'){const f=$('pFind');if(f&&!f.disabled){f.click();return}go('grow');return}if(k==='feed'){go('grow');const f=$('pFeed');if(f&&f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'center'});return}go('inc')});
 E.querySelectorAll('[data-psq]').forEach(b=>b.onclick=()=>{petView='squad';haptic('light');renderPet();const hb=$('hsBody');if(hb)hb.scrollTop=0;else if(E.scrollIntoView)E.scrollIntoView({block:'start'})})}
function sqView(P,D,I,C,now){const S=sqData(P,D,I,now),on=S.on,a=P.act&&P.list[P.act],sp=P.act,b=a?((D.defs||{})[sp]||{}):{},o2=on?'':' off';
 const slots=[...S.parts].sort((x,y)=>(y.v||0)-(x.v||0)).slice(0,5).map((x,i)=>{const [px,py]=SQ_POS[i],p=P.list[x.sp];return `<i class="sqv-ring${o2}" style="left:${px}%;top:${py}%"></i><img class="sqv-pet${o2}" src="${petImg(x.sp,p.l)}" alt="${T('pet_'+x.sp)}" style="left:${px}%;top:${py}%"><span class="sqv-tag${o2}" style="${px<20?'left:1.5%;transform:none':px>80?'right:1.5%;left:auto;transform:none':'left:'+px+'%'};top:${px===50?py-22:py<65?py-17.5:py+1}%">${on?pctS(x.v)+' '+T(SQK[x.b]):T('sqv_would',{v:pctS(x.v)})}</span>`}).join('');
 const lead=a?`<i class="sqv-ring lead${o2}" style="left:50%;top:82%"></i><img class="sqv-pet lead" src="${petImg(sp,a.l)}" alt="${T('pet_'+sp)}" style="left:50%;top:82%"><span class="sqv-tag lead" style="left:50%;top:84.5%">${on?T('sqv_leader'):T('sqv_only')} · ${T('pet_'+sp)} · ${pctS((I.bonus||{})[sp]||0)} ${T(SQK[b.b])}</span>`:`<span class="sqv-tag lead" style="left:50%;top:76%">${T('sqv_noleader')}</span>`;
 const grid=Object.keys(S.tot).length?`<div class="sqv-grid">${Object.keys(S.tot).map(k=>`<div><b>${pctS(S.tot[k])}</b><small>${T(SQK[k])}</small></div>`).join('')}</div>`:`<p class="hint" style="color:#ff8a7a">${T('sq_warn')}</p>`,p=Math.round(S.sh*100);
 const gd=PET_GUARD.find(x=>P.list[x]&&x!==P.act),gdl=gd?`<div class="sqv-pills"><span class="g">${guardLine(P,D,I,P.act).replace(/<[^>]+>/g,'')}</span></div>`:''; // 07.12 (Влад): вартовий Цербер діє й без Загону — показати і в закритому Загоні
 const pan=on?`<div class="sqv-pan"><div class="sqv-hd"><div><small>${T('sqv_team')}</small><b class="sqv-n">${S.parts.length+(a?1:0)}</b></div><small class="sqv-note">${T('sqv_note',{p})}</small></div>${grid}<div class="sqv-pills"><span class="g">${T('sqv_lead100')}</span>${PET_GUARD.filter(x=>P.list[x]).map(x=>`<span class="g">🛡 ${T('sqv_guard',{p:T('pet_'+x)})}</span>`).join('')}<span>${T('sqv_inzag',{n:S.parts.length,p})}</span></div><div class="row"><button class="btn" data-sqlead="1">${T('sqv_change')}</button><button class="btn sqv-buy" data-sqbuy="1">${T('sqv_extend',{u:'$'+S.usd})}</button></div></div>`
  :`<div class="sqv-pan off"><div class="sqv-gt">${T('sqv_gather')}</div>${S.parts.length?`<p>${T(gd?'sqv_pitch_g':'sqv_pitch',{p,g:gd?T('pet_'+gd):''})}</p>`:''}${grid}${gdl}<p class="hint" style="margin:0">${T('sqv_noarena')}</p><button class="btn sqv-buy shine" data-sqbuy="1">${T('sqv_open',{u:'$'+S.usd})}</button><p class="hint" style="text-align:center;margin:0">${T('sqv_or',{s:S.stars})}</p></div>`;
 return `<div class="sqv"><div class="sqv-scene${o2}"><img class="bg" src="${IMG('pets/squad_hall')}" alt=""><i class="fade"></i><div class="sqv-top"><button class="sqv-back" data-sqback="1" aria-label="${T('sqv_back')}">‹</button><b class="sqv-t">${T('sqv_t')}</b><span class="sqv-pill${o2}">${on?T('sqv_left',{d:dt(S.Q.end).slice(0,5),n:S.days}):T('sqv_lock')}</span></div>${slots}${lead}</div>${pan}</div>`}
function sqViewBind(E){const back=()=>{petView='main';renderPet()};
 E.querySelectorAll('[data-sqback]').forEach(b=>b.onclick=back);E.querySelectorAll('[data-sqlead]').forEach(b=>b.onclick=()=>{petTab='grow';back()});
 E.querySelectorAll('[data-sqbuy]').forEach(b=>b.onclick=()=>{haptic('light');petView='main';ssub='vip';shopData=null;document.querySelector(tabBtn('shop')).click()})}
function renderPet(){const P=G.pet||{list:{},act:null,eggs:{c:0,r:0},inc:null,fn:0},D=V.pet||{},I=D.info||{},C=D.cfg||{},now=Date.now();
 if(petView==='squad'&&I.sq){const E=$('p-pet');E.innerHTML=sqView(P,D,I,C,now);sqViewBind(E);return} // 28.11: підекран «Загін»
 let h='';const a=P.act&&P.list[P.act];
 if(a){const sp=P.act,b=(D.defs||{})[sp]||{},bv=(I.bonus||{})[sp]||0,nx=I.next,f=petEvoN(a.l);
  h+='<!--T:grow-->';h+=`<div class="card petcard"><div class="petmain">${petFrame(sp,a.l,a.s,1)}<div><h4>${T('pet_'+sp)} · ${T('pet_form',{f:ROM[f]})}</h4><div>${stars(a.s,a.s>=5?p2().max:5)} · ${T('lvl',{n:a.l})}/${C.maxLvl||30}</div><div class="up">${T('petb_'+b.b,{v:bv})}${b.b2?' · '+T('petb_'+b.b2,{v:bv}):''}</div>${sp==='cyc'?`<div class="sub">🏁 ${T('pet_race_only')}</div>`:''}${PET_GUARD.includes(sp)?`<div class="sub">🛡 ${T('pet_guard')}</div>`:''}<div class="sub">${a.s<5?T('pet_dups',{d:a.d,n:C.dupStar||2}):a.s<p2().max?T('pet_bank_line',{b:pbank()[sp]||0,n:p2().per,s:a.s+1})+`<button class="btn" style="padding:2px 10px;min-height:0;font-size:12px;width:auto;margin-left:6px" data-pgo="lair">${T('pet_bank_go')}</button>`:T('pet_maxstar')}</div><div class="sub">${T(a.s>=10?'pet_gear10':a.s>=7?'pet_gear7':'pet_gear_soon')}</div></div></div>`;
  if(nx){const ok=((G.mats||[])[nx.mat]||0)>=nx.matN&&G.shards>=nx.shards&&G.cat>=nx.cat;
   h+=`<p class="hint">${nx.cat?T('pet_evo_hint',{f:ROM[f+1]}):T('pet_feed_hint')}</p>${needRows([[MIC(nx.mat),T('gem_mm_mat',{m:MATN[nx.mat]}),nx.matN,(G.mats||[])[nx.mat]||0],['🔩',T('gem_mm_sh'),nx.shards,G.shards||0],...(nx.cat?[['💎',T('need_cat'),nx.cat,G.cat||0]]:[])])}<div class="row"><button class="btn pri" id="pFeed" data-m="${nx.mat}" data-n="${nx.matN}" ${ok?'':'disabled'}>${nx.cat?T('pet_evo_btn'):T('pet_feed')}</button>${nx.cat?'':`<button class="btn" id="pFeedM" ${ok?'':'disabled'}>${T('pet_feed_max')}</button>`}</div>`}
  else h+=`<p class="hint">${T('pet_lvl_max',{m:C.maxLvl||30})}</p>`;
  h+=`<div class="petfind"><span>🎒 ${T('pet_finds',{n:P.fn||0,m:C.findMax||3})}${(P.fn||0)<(C.findMax||3)&&I.findIn?' · '+T('pet_next',{t:hms(I.findIn)}):''}</span><button class="btn pri" id="pFind" ${P.fn?'':'disabled'}>${T('take')}</button></div></div>`;
  // вміння й спорядження вихованця (31.10)
  const GI=D.gear||{},ab=GI.abil,sum=GI.sum||{},PE=(P.eqs||{})[P.act]||{},PI=(P.inv||[]).slice().sort((x,y)=>((x.sp&&x.sp!==P.act)?1:0)-((y.sp&&y.sp!==P.act)?1:0)),cost=GI.cost;
  if(ab)h+=`<div class="card"><h4>✨ ${T('pg_ab_t')}: ${T('ab_'+ab.k)}</h4><p>${T('abd_'+ab.k,{v:ab.v,w:2*ab.v})}</p>${I.ash&&I.ash.sp===P.act?`<h4>⚱️ ${T('pash_t')}</h4><p>${T('abd_pash',{n:I.ash.v})}</p>`:''}</div>`;
  h+='<!--T:gear-->';h+=`<div class="card"><h4>${T('pg_t')}</h4><p class="hint">${T('pg_hint')}</p><div class="slots">`+PGSLOTS.map(s=>{const it=PE[s];return `<div class="slot" ${it?`style="border-color:${RAR[it.r].c}66"`:''}><div class="ic">${it?gearIc(it,1):PGIC[s]}</div><div class="sn">${T('pslot_'+s)}</div>`+(it?`<div class="it" style="color:${RAR[it.r].c}">${RAR[it.r].n}</div><div class="sn">${T('lvl',{n:it.il})}${it.il>a.l?' ⚠️':''}</div><div class="sn">${pgSt(it)}</div><button class="btn" data-pgoff="${s}" style="margin-top:6px">${T('pg_take_off')}</button>`:`<div class="sn" style="margin-top:6px">${T('empty_slot')}</div>`)+'</div>'}).join('')+`</div>`;
  if(sum.ab||sum.atk||sum.hp||sum.crit||sum.gold||sum.xp)h+=`<div class="st" style="margin-top:8px">${T('pg_sum')}: ${pgSt({st:sum})}</div>`;
  if(cost){// 14.11 (Влад): рівень ковки обирає гравець (1…рівень вихованця); за замовчуванням — найвищий, на який вистачає
   const can=l=>{const c=pgCost(l);return((G.mats||[])[c.mat]||0)>=c.matN&&G.shards>=c.shards};
   if(!pgLv||pgLv>a.l||pgLvFor!==P.act){pgLvFor=P.act;pgLv=a.l;while(pgLv>1&&!can(pgLv))pgLv--;if(!can(pgLv))pgLv=a.l}
   const cost=pgCost(pgLv),ok=can(pgLv),miss=((G.mats||[])[cost.mat]||0)<cost.matN;
   h+=`<h4 style="margin-top:12px">${T('pg_craft_t')}</h4><p class="hint">${T('pg_craft_hint2',{l:a.l})}</p><div class="pglv"><span>${T('pg_lv')}</span><button class="btn" id="pgLvM" ${pgLv>1?'':'disabled'}>−</button><b>${pgLv}</b><button class="btn" id="pgLvP" ${pgLv<a.l?'':'disabled'}>+</button><span class="sub">/ ${a.l}</span></div>${needRows([[MIC(cost.mat),T('gem_mm_mat',{m:MATN[cost.mat]}),cost.matN,(G.mats||[])[cost.mat]||0],['🔩',T('gem_mm_sh'),cost.shards,G.shards||0]])}${miss?`<p class="hint">${MIC(cost.mat)} ${T('mat_src_'+cost.mat)}</p>`:''}<div class="row">`+PGSLOTS.map(s=>`<button class="btn pri" data-pgc="${s}" data-m="${cost.mat}" data-n="${cost.matN}" ${ok?'':'disabled'}>${PGIC[s]} ${T('pslot_'+s)}</button>`).join('')+`<button class="btn pgcat ${pgCat?'on':''}" id="pgCat" ${G.cat>0?'':'disabled'}>${pgCat?'✅':'⬜'} ${T('pg_cat')} ${G.cat||0}</button></div>${pgCat?`<p class="hint" style="color:var(--gold);margin:4px 0 0">💎 ${T('pg_cat_on')}</p>`:''}`}
  h+=pfCard(P,a,PE,PI,I); // 17.12 (Влад): прадавнє на ★7, вічне на ★10 — Матеріал IV, без Сувоїв
  h+=`<h4 style="margin-top:12px">${T('pg_bag')} ${PI.length}/${GI.invMax||30}</h4>`;
  if(GI.best||GI.junk)h+=`<div class="row" style="margin-top:0;margin-bottom:8px">${GI.best?`<button class="btn pri" id="pgBest">${T('pg_best',{n:GI.best})}</button>`:''}${GI.junk?`<button class="btn" id="pgJunk">${T('pg_junk',{n:GI.junk})}</button>`:''}</div>`; // 05.11
  h+=PI.length?PI.map(it=>`<div class="item" style="border-left-color:${RAR[it.r].c}"><div class="ic">${gearIc(it)}</div><div class="info"><div class="nm" style="color:${RAR[it.r].c}">${it.nw?'🆕 ':''}${T('pslot_'+it.slot)}</div><div class="sub">${it.sp?petIc(it.sp,0,(P.list[it.sp]||{}).l)+' ':''}${RAR[it.r].n} · ${T('lvl',{n:it.il})}${it.sp&&it.sp!==P.act?' · '+T('pg_for',{p:T('pet_'+it.sp)}):it.il>a.l?' · ⚠️ '+T('pg_inactive'):''}</div><div class="st">${pgSt(it)}</div></div><div class="acts"><button class="btn pri" data-pgeq="${it.id}" ${it.il>a.l||(it.sp&&it.sp!==P.act)?'disabled':''}>${T('pg_equip')}</button><button class="btn" data-pgdis="${it.id}">⚒️ ${T('pg_dis')}</button>${pgSellOk(it)?`<button class="btn" data-pgs="${it.id}">⚖️ ${T('btn_mkt_s')}</button>`:''}</div></div>`).join(''):`<p class="hint">${T('pg_bag_empty')}</p>`;
  h+=`</div>`}
 // інкубатор
 h+='<!--T:inc-->';h+=`<div class="card"><h4>🥚 ${T('pet_inc')}</h4>`;
 if(P.inc){const left=Math.max(0,P.inc.at-now);h+=`<div class="petinc">${eggIc(P.inc.e)}<div><b>${eggN(P.inc.e)}</b><div class="sub">${left?T('pet_hatch_in',{t:hms(left)}):T('pet_ready')}</div></div>${left?`<button class="btn" id="pSpeed" ${G.ash>=I.speed?'':'disabled'}>⚡ ⚱️${I.speed}</button>`:`<button class="btn pri" id="pClaim">${T('pet_claim')}</button>`}</div>`;
  const E=V.tasks&&V.tasks.egg;if(E&&left&&V.tasks.block){const wt=Math.max(0,(E.next||0)-now),can=E.n<E.max&&!wt;clearTimeout(adEggT);if(wt&&E.n<E.max)adEggT=setTimeout(()=>{dirty.pet=1;flush()},Math.min(wt+500,6e4));h+=`<div class="row" style="align-items:center;margin-top:6px"><span class="hint" style="flex:2;margin:0">${T('pet_ad_hint',{t:dur(E.cut),n:E.n,x:E.max})}${wt&&E.n<E.max?' '+T('pet_ad_wait',{t:hms(wt)}):''}</span><button class="btn" id="pAd" ${can?'':'disabled'}>${can||E.n>=E.max?(noAdOn()?'⏩':'📺')+' −'+dur(E.cut):'📺 ⏳ '+hms(wt)}</button></div>`}}
 // 14.11 (Влад): оренда другого місця на 12 год за $2; яйце, якому не вистачило оренди, — на паузі до вільного місця чи продовження
 {const rl=Math.max(0,(P.rent||0)-now),P2=P.inc2;
  if(P2){const pz=P2.left!=null,left=pz?P2.left:Math.max(0,(P2.at||0)-now);h+=`<div class="petinc inc2">${eggIc(P2.e)}<div><b>${eggN(P2.e)} · ${T('inc2_slot')}</b><div class="sub">${pz?T('inc2_pause',{t:hms(left)}):left?T('pet_hatch_in',{t:hms(left)}):T('pet_ready')}</div></div>${left?`<button class="btn" id="pSpeed2" ${G.ash>=(I.speed2||0)?'':'disabled'}>⚡ ⚱️${I.speed2||0}</button>`:`<button class="btn pri" id="pClaim2">${T('pet_claim')}</button>`}</div>`;if(pz)h+=`<p class="hint">${T('inc2_pause_h')}</p>`;else if(left>rl)h+=`<p class="hint">⚠️ ${T('inc2_short',{t:hms(rl)})}</p>`;
   const E2=V.tasks&&V.tasks.egg2;if(E2&&left&&!pz&&rl>180e3&&V.tasks.block){const wt=Math.max(0,(E2.next||0)-now),can=E2.n<E2.max&&!wt;clearTimeout(adEggT2);if(wt&&E2.n<E2.max)adEggT2=setTimeout(()=>{dirty.pet=1;flush()},Math.min(wt+500,6e4));h+=`<div class="row" style="align-items:center;margin-top:6px"><span class="hint" style="flex:2;margin:0">${T('pet_ad_hint',{t:dur(E2.cut),n:E2.n,x:E2.max})}${wt&&E2.n<E2.max?' '+T('pet_ad_wait',{t:hms(wt)}):''}</span><button class="btn" id="pAd2" ${can?'':'disabled'}>${can||E2.n>=E2.max?(noAdOn()?'⏩':'📺')+' −'+dur(E2.cut):'📺 ⏳ '+hms(wt)}</button></div>`}} // 14.11 (Влад): реклама й на орендованому місці, свій ліміт
  // 14.11 (Влад: «негарно, не поміщається»): рядок як місце для яйця — порожня лунка з «+» / замком, назва, підпис, компактна кнопка
  if(!P2)h+=`<div class="petinc inc2 inc2e"><div class="slot2ic ${rl?'on':''}">${rl?'+':'🔒'}</div><div><b>${T('inc2_t')}</b><div class="sub">${rl?T('inc2_on2',{t:hms(rl)}):T('inc2_off2')}</div></div><button class="btn ${rl?'':'pri'}" id="pRent">${rl?T('inc2_more'):T('inc2_buy')}</button></div>`;
  else h+=`<div class="inc2rent"><span>${rl?T('inc2_on2',{t:hms(rl)}):T('inc2_end')}</span><button class="btn" id="pRent">${rl?T('inc2_more'):T('inc2_buy')}</button></div>`;
  var canHatch=!P.inc||(rl>0&&!P2)}
 h+=`<div class="row">${[...((P.eggs.l||0)>0?['l']:[]),...((P.eggs.f||0)>0?['f']:[]),...((P.eggs.y||0)>0?['y']:[]),'c','r'].map(e=>`<button class="btn${e==='l'?' egl':''}" data-hatch="${e}" ${P.eggs[e]>0&&canHatch?'':'disabled'}>${eggIc(e)} ${eggN(e)} ×${P.eggs[e]||0}</button>`).join('')}</div>${(P.eggs.l||0)>0?`<p class="hint">👑 ${T('egg_l_h')}</p>`:''}${(P.eggs.f||0)>0?`<p class="hint">${T('egg_f_h')}</p>`:''}${(P.eggs.y||0)>0?`<p class="hint">${T('egg_y_h')}</p>`:''}<p class="hint">${T('pet_egg_hint',{c:Math.round((C.hatch&&C.hatch.c||216e5)/36e5),r:Math.round((C.hatch&&C.hatch.r||576e5)/36e5)})}</p></div>`;
 {let tr='';try{tr=window.trnSec?trnSec():''}catch(e){console.error('trnSec',e)}if(tr)h+='<!--T:trn-->'+tr} // 07.12: Дресирувальник і походи (trnfx.js)
 h+='<!--T:lair-->'+pstCard(P)+'<!--T:end-->'; // 28.11 (Влад «А»): новий вигляд — вкладки, колекція стрічкою (petLayout), Загін — банер і підекран
 const intro=!a&&!P.inc&&!(P.eggs.c||P.eggs.r||P.eggs.l)?`<p class="hint pintro">${T('pet_intro')}</p>`:''; // новачок: пояснення під вітриною, без другої шапки (критик 28.11)
 $('p-pet').innerHTML=petLayout(h,P,D,I,C,a,now,intro);const E=$('p-pet');petLayoutBind(E);try{window.trnBind&&trnBind(E)}catch(e){console.error('trnBind',e)}
 const fd=n=>{const sp=G.pet.act,l0=(G.pet.list[sp]||{}).l||1,b0=(((V.pet||{}).info||{}).bonus||{})[sp];act('petFeed',{n},r=>{if(petEvoN(r.out.l)>petEvoN(l0)&&evoShow(sp,l0,b0,r.out.l))return;toast(T('pet_fed',{l:r.out.l}));haptic('light')})}; // 01.12 (Влад «А»): нова форма (10 і 20 рівень) — вікно на весь екран
 const fdAsk=n=>{const b=$('pFeed');if(n===1)return matAsk(+b.dataset.m,+b.dataset.n,()=>fd(n));const a=(G.pet.list[G.pet.act]||{}).l||1,hi=feedHi(a,n);if(!hi.length)return fd(n);
  modal(`<div class="big">⛏️</div><p>${T('mat_hi_ask',{m:MATN[Math.min(2,Math.floor(a/10))],u:hi.map(x=>MATN[x[0]]+'×'+fmt(x[1])).join(', ')})}</p>`,T('mat_hi_ok'),()=>fd(n),null,'matask')};
 // 14.11 (Влад): «Нагодувати на все» — спершу вікно: рівень «до → після», скільки піде і що лишиться
 const fdMaxAsk=()=>{const l0=(G.pet.list[G.pet.act]||{}).l||1,M=(G.mats||[]).slice(),use={};let l=l0,sh=0,stop='';
  while(l-l0<30&&l<30){const c={mat:Math.min(2,Math.floor(l/10)),matN:5+l,sh:15*l,cat:(l===10||l===20)?1:0};if(c.cat){stop='evo';break}
   if((M[c.mat]||0)<c.matN){stop='mat';break}if(G.shards-sh<c.sh){stop='sh';break}M[c.mat]-=c.matN;use[c.mat]=(use[c.mat]||0)+c.matN;sh+=c.sh;l++}
  const k=l-l0;if(!k)return fdAsk(1);const hi=feedHi(l0,30);
  modal(`<div class="big">🍖</div><h3>${T('pet_'+G.pet.act)}</h3><p class="refto"><b>${T('lvl',{n:l0})} → ${l}</b> <span class="hint">(+${k})</span></p><div class="refsum"><div><span>${T('ref_spend')}</span><b>${Object.keys(use).map(m=>'⛏️'+MATN[m]+' ×'+fmt(use[m])).join(' · ')} · 🔩${fmt(sh)}</b></div><div><span>${T('ref_left')}</span><b>${Object.keys(use).map(m=>'⛏️'+MATN[m]+' ×'+fmt(M[m]||0)).join(' · ')} · 🔩${fmt(G.shards-sh)}</b></div></div>${stop?`<p class="hint">${T('pet_stop_'+stop)}</p>`:''}${hi.length?`<p class="hint">${T('mat_hi_ask',{m:MATN[Math.min(2,Math.floor(l0/10))],u:hi.map(x=>MATN[x[0]]+'×'+fmt(x[1])).join(', ')})}</p>`:''}`,'🍖 '+T('pet_feed_go',{n:l}),()=>fd(k))};
 if($('pFeed'))$('pFeed').onclick=()=>fdAsk(1);if($('pFeedM'))$('pFeedM').onclick=fdMaxAsk;
 if($('pAsh'))$('pAsh').onclick=()=>act('petAsh',{},r=>{toast('⚱️ '+T('pash_got',{n:fmt(r.out.ash)}));haptic('medium')});
 if($('pFind'))$('pFind').onclick=()=>act('petFind',{},r=>{const g=r.out.got;const sum={};for(const x of g){const k=x.k+(x.x||'');sum[k]=sum[k]||{...x,n:0};sum[k].n+=x.n}
  modal(`<div class="big">${petFrame(P.act,(P.list[P.act]||{}).l,(P.list[P.act]||{}).s,1)}</div><h3>${T('pet_found')}</h3>`+Object.values(sum).map(x=>`<p>${x.k==='pgear'?T('find_pgear')+' '+RAR[+String(x.x).split(':')[1]].n:x.k==='chest'?'🧰 '+T('chest_1'):x.k==='gem'?gemIc(x.x)+' '+gemName(x.x):x.k==='mat'?MIC(+x.x)+' '+T('mat_n',{n:MATN[+x.x]}):x.k==='ash'?'⚱️ '+T('ash'):'🔩 '+T('shards')} <b>+${fmt(x.n)}</b></p>`).join(''),T('ok'));haptic('light')});
 if($('pSpeed'))$('pSpeed').onclick=()=>act('petSpeed',{},()=>haptic('light'));if($('pSpeed2'))$('pSpeed2').onclick=()=>act('petSpeed',{slot:2},()=>haptic('light'));if($('pRent'))$('pRent').onclick=()=>{haptic('light');ssub='conv';shopData=null;document.querySelector(tabBtn('shop')).click()};if($('pSq'))$('pSq').onclick=()=>{haptic('light');ssub='vip';shopData=null;document.querySelector(tabBtn('shop')).click()};if($('pAd'))$('pAd').onclick=()=>act('adIntent',{k:'egg'},()=>{adEggAt=Date.now();adEggK='egg';watchAd()});if($('pAd2'))$('pAd2').onclick=()=>act('adIntent',{k:'egg2'},()=>{adEggAt=Date.now();adEggK='egg2';watchAd()});
 const claimFx=slot=>r=>{const o=r.out;modal(`<div class="big">${petFrame(o.sp,(G.pet.list[o.sp]||{}).l,(G.pet.list[o.sp]||{}).s,1)}</div><h3>${T(o.isNew?'pet_new':'pet_dup',{p:T('pet_'+o.sp)})}</h3>${o.star?`<p>${T('pet_star_up',{s:o.star})}</p>`:''}${o.sid?`<p class="hint">🐾 ${T('pst_got',{p:T('pet_'+o.sp),n:(G.pet.st||[]).length,m:pstMax()})}</p>`:''}${o.lost?`<p class="hint">${T('pst_lost',{p:T('pet_'+o.sp)})}</p>`:''}`,T('ok'));haptic('heavy')}; /* 15.11: повтор ★5 — у Лігво */const claimGo=slot=>{const I=slot===2?(G.pet||{}).inc2:(G.pet||{}).inc,e=I&&I.e; // 29.11 (Влад): анімація вилуплення — лише для преміум-яйця; 01.12 (Влад «аналогічно для яєць»): для всіх яєць, з характеристиками вихованця
  const b0=Object.assign({},(((V.pet||{}).info||{}).bonus)||{}),l0=JSON.parse(JSON.stringify((G.pet||{}).list||{})); // знімок до вилуплення — для «було → стало»
  act('petClaim',slot===2?{slot:2}:{},r=>{const o=r.out;if(!window.hatchFx||!fxOn()||!o||!o.sp){claimFx(slot)(r);return}
   const sp=o.sp,P=G.pet||{},p1=(P.list||{})[sp]||{l:1,s:1},p0=l0[sp],D=V.pet||{},C=D.cfg||{},df=(D.defs||{})[sp]||{},bv1=((D.info||{}).bonus||{})[sp]||0,bv0=p0?b0[sp]:null,mx=C.maxStar||5;
   const pc=v=>v==null?'—':'+'+fmtN(v)+'%',dst=p0&&p1.s!==p0.s;
   const rows=`<span>${T('afx_pb')}</span><s>${pc(bv0)}</s><i>→</i><b>${pc(bv1)}</b><em>${bv0==null?'✦':bv0>0&&bv1>bv0?'×'+(bv1/bv0).toFixed(1):''}</em>`+(p0?`<span>${T('afx_ps')}</span><s>★${p0.s}</s><i>→</i><b>★${p1.s}</b><em class="${dst?'up':''}">${dst?'+'+(p1.s-p0.s):''}</em>`:'');
   const html=`<div class="afp"><div class="afp-tag" style="color:var(--g)">${'★'.repeat(p1.s||1)}${'☆'.repeat(Math.max(0,mx-(p1.s||1)))} · ${T('lvl',{n:p1.l||1})}/${C.maxLvl||30} · ${T('pet_form',{f:ROM[petEvoN(p1.l||1)]})}</div>
<div class="afp-h">${T('afx_stats')}</div><div class="afp-g">${rows}</div>
<p class="afp-k afp-ok">${T('petb_'+df.b,{v:bv1})}${df.b2?' · '+T('petb_'+df.b2,{v:bv1}):''}</p>${(p1.s||1)<mx?`<p class="afp-k">${T('pet_dups',{d:p1.d||0,n:C.dupStar||2})}</p>`:`<p class="afp-k">${(p1.s||1)<p2().max?T('pet_bank_line',{b:pbank()[sp]||0,n:p2().per,s:(p1.s||1)+1}):T('pet_maxstar')}</p>`}${o.sid?`<p class="afp-k">🐾 ${T('pst_got',{p:T('pet_'+sp),n:(P.st||[]).length,m:pstMax()})}</p>`:''}${o.lost?`<p class="afp-k dn">${T('pst_lost',{p:T('pet_'+sp)})}</p>`:''}${PET_GUARD.includes(sp)?`<p class="afp-k">🛡 ${T('pet_guard')}</p>`:''}</div>`;
   const canSet=o.isNew&&P.act!==sp&&!PET_GUARD.includes(sp);
   hatchFx({egg:e==='l'?'assets/pet_egg_leg.webp?v=1':`assets/eggs/egg_${e==='r'||e==='f'||e==='y'?e:'c'}.webp?v=1`,pet:petImg(sp,p1.l),name:T('pet_'+sp),sub:o.isNew?T('hfx_new'):o.star?T('pet_star_up',{s:o.star}):T('hfx_dup'),html,
    btn:canSet?'🐾 '+T('afx_pet_set'):T('take'),onBtn:canSet?()=>act('petSet',{sp},()=>toast(T('pet_set',{p:T('pet_'+sp)}))):null,skip:T('hfx_skip'),close:T('m_close'),glow:e==='l'?'#ffd36a':e==='r'?'#8fb4ff':e==='f'?'#ff7a2f':'#f1dca6',haptic})})};
 if($('pClaim'))$('pClaim').onclick=()=>claimGo(1);if($('pClaim2'))$('pClaim2').onclick=()=>claimGo(2);
 E.querySelectorAll('[data-hatch]').forEach(b=>b.onclick=()=>act('petHatch',{e:b.dataset.hatch},()=>haptic('light')));
 if($('pgLvM'))$('pgLvM').onclick=()=>{pgLv=Math.max(1,pgLv-1);haptic('light');dirty.pet=1;flush()};if($('pgLvP'))$('pgLvP').onclick=()=>{pgLv++;haptic('light');dirty.pet=1;flush()};
 if($('pgCat'))$('pgCat').onclick=()=>{pgCat=!pgCat;haptic('light');dirty.pet=1;flush()}; // 13.11: було видно лише клас 'on' без стилю — гравці думали, що кнопка не натискається
 pfBind(E,P,(P.eqs||{})[P.act]||{},P.inv||[],I); // 17.12
 E.querySelectorAll('[data-pgc]').forEach(b=>b.onclick=()=>matAsk(+b.dataset.m,+b.dataset.n,()=>act('petCraft',{slot:b.dataset.pgc,cat:pgCat,l:pgLv},r=>{const it=r.out.item;pgCat=pgCat&&G.cat>0;toast(`${RAR[it.r].n} ${T('pslot_'+it.slot)} · ${T('lvl',{n:it.il})}`);haptic(it.r>=3?'heavy':'light')})));
 E.querySelectorAll('[data-pgeq]').forEach(b=>b.onclick=()=>act('petEquip',{id:+b.dataset.pgeq},()=>haptic('light')));
 E.querySelectorAll('[data-pgoff]').forEach(b=>b.onclick=()=>act('petUnequip',{slot:b.dataset.pgoff},()=>haptic('light')));
 if($('pgBest'))$('pgBest').onclick=()=>act('petEquipBest',{},r=>{haptic('light');toast(T('equipped_n',{n:r.out.n}))});
 if($('pgJunk'))$('pgJunk').onclick=()=>modal(`<div class="big">🔩</div><h3>${T('pg_junk',{n:(D.gear||{}).junk||0})}</h3><p class="hint">${T('pg_junk_q')}</p>`,T('pg_dis'),()=>act('petDisJunk',{},r=>toast(T('pg_dis_done',{n:r.out.n,s:fmt(r.out.shards)}))));
 E.querySelectorAll('[data-pgs]').forEach(b=>b.onclick=()=>pgSellDlg(+b.dataset.pgs));
 E.querySelectorAll('[data-pgdis]').forEach(b=>b.onclick=()=>pgDisAsk(+b.dataset.pgdis)); // 12.12: епічна й краща — спершу вікно підтвердження
 E.querySelectorAll('[data-pss]').forEach(b=>b.onclick=()=>petSellDlg(b.dataset.pss)); // 24.11: з Лігва — на ринок
 const pbkGo=(ids,n)=>modal(`<h3>🫙 ${T('pbk_ask_t',{n})}</h3><p>${T('pbk_ask_d',{n:p2().per})}</p>`,T('pbk_ok'),()=>act('petBank',{ids},r=>{const u=r.out.up||{},k=Object.keys(u);toast(k.length?k.map(sp=>T('pbk_up',{p:T('pet_'+sp),s:u[sp]})).join(' · '):T('pbk_done',{n:r.out.n}));if(k.length)haptic('heavy')})); // 17.12: дублі в банку — назад не повертаються, тож перепитуємо
 E.querySelectorAll('[data-pbk]').forEach(b=>b.onclick=()=>{const sp=b.dataset.pbk,ids=(P.st||[]).filter(x=>x.sp===sp).slice(0,pbRoom(P,sp)).map(x=>x.id);if(ids.length)pbkGo(ids,ids.length)});
 if($('pbkAll'))$('pbkAll').onclick=()=>{const left={};const n=(P.st||[]).filter(x=>{const r=left[x.sp]??pbRoom(P,x.sp);if(r<=0)return false;left[x.sp]=r-1;return true}).length;if(n)pbkGo('all',n)};
 E.querySelectorAll('[data-pset]').forEach(b=>b.onclick=()=>{if(P.act===b.dataset.pset)return;act('petSet',{sp:b.dataset.pset},()=>toast(T('pet_set',{p:T('pet_'+b.dataset.pset)})))});
}
// 09.12 (Влад «Лише нове»): бонус за активних друзів — друг дійшов до рівня 10 / 30 / 50 / 70 (без двійників і заблокованих), лише прогрес після запуску
const rbRw=r=>`${RIS('ash')}${r.ash}`+(r.ch?` + ${chestIc(r.ch[0])}×${r.ch[1]}`:'')+(r.egg?` + ${eggIc(r.egg)}`:'')+(r.scroll?' + 📜':'');
function rbHtml(B){if(!B||!B.lv)return '';const sum=B.can.reduce((a,b)=>a+b,0);
 return `<div style="margin:10px 0 8px;padding-top:8px;border-top:1px dashed #ffffff22"><b>🎁 ${T('rb_t')}</b><p class="hint" style="margin:4px 0 6px">${T('rb_h')}</p>`+
  B.lv.map((lv,i)=>`<div class="row" style="align-items:center;margin:3px 0;gap:6px"><span style="flex:2">${T('rb_lv',{n:lv})}</span><span style="flex:3;text-align:right">${rbRw(B.r[i])}</span><b style="min-width:36px;text-align:right;color:${B.can[i]>0?'var(--gold)':'#8a8196'}">${B.can[i]>0?'×'+B.can[i]:''}</b></div>`).join('')+
  (sum>0?`<button class="btn pri" id="pRb" style="width:100%;margin-top:6px">🎁 ${T('rb_claim',{n:sum})}</button>`:`<p class="hint" style="margin:6px 0 0">${T('rb_wait')}</p>`)+`</div>`}
function rbClaim(){act('refBonus',{},r=>{const o=r.out||{};haptic('heavy');modal(`<div class="big">🎁</div><h3>${T('rb_got')}</h3><p class="hint">${T('rb_got_h')}</p><p style="font-size:17px;font-weight:700">${RIS('ash')}${o.ash||0}${o.ch?` · ${chestIc(3)}×${o.ch}`:''}${o.egg?` · ${eggIc('r')}×${o.egg}`:''}${o.scroll?` · 📜×${o.scroll}`:''}</p>`,null,null,null,'rbgot');profData=null;dirty.prof=1;flush()})}
function renderProfile(){
 const el=$('p-prof');
 if(!profData){el.innerHTML=`<div class="empty">${T('loading')}</div>`;
  if(!profBusy){profBusy=true;api('profile').then(r=>{profData=r.out}).catch(e=>{toast(errT(e));return slp(5000)}).finally(()=>{profBusy=false;dirty.prof=1})}return}
 const P=profData,R=P.refs,link=inviteLink();
 live('prof',()=>api('profile').then(r=>r.out),o=>{if(same(o,profData))return false;profData=o;return true},3e4);
 let h=profSetHtml()+ideaCardHtml()+`<div class="card"><h4>👤 ${T('profile')}</h4><div class="resg">
  <div><span>ID</span><b>${P.id} <a href="#" id="cpId">📋</a></b></div><div><span>${T('joined')}</span><b>${dt(P.joined)}</b></div>
  <div><span>${T('act_days')}</span><b>${P.days}</b></div><div><span>${T('lvl_word')}</span><b>${G.lvl}</b></div>
  <div><span>${T('clan')}</span><b>${P.clan?penI([P.clan,P.clanT,P.clanR],20)+esc(P.clan):'—'}</b></div><div><span>🏆 ${T('top_rating')}</span><b>${P.arena.rating} (${P.arena.w}/${P.arena.l})</b></div></div></div>`;
 h+=`<div class="card"><h4>👥 ${T('refs')}</h4><p class="hint">${T('refs_hint',{a:R.pct[0],b:R.pct[1],c:R.pct[2]})}</p>
  <div class="arenah"><div><b>${R.n1}</b><span>${T('ref_lvl',{n:1})} · ${fmtN(R.pct[0])}%</span></div><div><b>${R.n2}</b><span>${T('ref_lvl',{n:2})} · ${fmtN(R.pct[1])}%</span></div><div><b>${R.n3}</b><span>${T('ref_lvl',{n:3})} · ${fmtN(R.pct[2])}%</span></div></div>
  ${P.refUsd>0?`<p class="hint">💵 ${T('ref_usd',{n:P.refUsd.toFixed(2)})}</p>`:''}${rbHtml(R.rb)}<div class="reflink">${esc(link)}</div><div class="row"><button class="btn pri" id="pInv">${T('invite')}</button><button class="btn" id="pCopy">📋 ${T('copy')}</button></div>
  </div>`+refsCard('prof');
 h+=`<div class="card"><h4>📈 ${T('stats')}</h4><div class="resg">
  <div><span>${T('max_stage')}</span><b>${G.maxStage}</b></div><div><span>${T('kills')}</span><b>${fmt(G.tot.kills)}</b></div>
  <div><span>${T('bosses')}</span><b>${G.tot.bosses}</b></div><div><span>${T('deaths')}</span><b>${G.tot.deaths}</b></div>
  <div><span>${T('dng_runs')}</span><b>${(G.dng&&G.dng.runs)||0}</b></div><div><span>${T('power',{n:''}).trim()}</span><b>${fmt(H.power)}</b></div></div></div>`;
 if(V.isAdmin)h+=adminHtml();
 h+=`<div class="card"><h4>📢 ${T('comm')}</h4><div class="row" style="margin:0"><button class="btn" id="pCh">📣 ${T('lnch_ch')}</button><button class="btn" id="pChat">💬 ${T('chat_pl')}</button></div><button class="btn" id="pBot" style="margin-top:8px;width:100%">🤖 ${T('chat_bot')}</button><button class="btn" id="pRules" style="margin-top:8px;width:100%">📜 ${T('rules_t')}</button></div>`;
 h+=`<div class="card"><h4>🔔 ${T('ntf')}</h4><div class="row" style="align-items:center;margin:0"><span class="hint" style="flex:2;margin:0">${T('ntf_hint')}</span><button class="btn" id="pNtf">${G.ntf===0?T('ntf_off'):T('ntf_on')}</button></div></div>`;
 h+=`<div class="card"><h4>✨ ${T('fx_t')}</h4><p class="hint">${T('fx_hint')}</p><div class="chips" id="pFx">${[0,1,2].map(n=>`<button data-fx="${n}" class="${fxLv()===n?'act':''}">${T('fx_l'+n)}</button>`).join('')}</div></div>`; // 02.12: вимикач анімацій; 28.12 (Влад): вимкнено / легкі / повні
 {let na=[];try{na=Object.keys(localStorage).filter(k=>k.indexOf('gt_noask_')===0)}catch(e){} // 14.11 (Влад): повернути вікна «Більше не питати»
  h+=`<div class="card"><h4>❓ ${T('ask_t')}</h4><div class="row" style="align-items:center;margin:0"><span class="hint" style="flex:2;margin:0">${na.length?T('ask_off',{n:na.length}):T('ask_on')}</span><button class="btn" id="pAsk" ${na.length?'':'disabled'}>${T('ask_reset')}</button></div></div>`}
 h+=`<div class="row"><button class="btn" id="pRef">🔄 ${T('refresh')}</button><button class="btn" id="pTut">${T('tut_restart')}</button></div>`;
 el.innerHTML=h;refsBind(el,'prof');ideaBind();if($('pRb'))$('pRb').onclick=rbClaim;
 if($('pRules'))$('pRules').onclick=()=>modal(`<div class="rules"><h3>📜 ${T('rules_t')}</h3><ol>${[1,2,3,4,5,6,7,8,9].map(i=>`<li>${T('rule_'+i)}</li>`).join('')}</ol></div>`,T('ok')); // 14.11 (Влад): правила гри в грі, з пунктом про мультиакаунти
 if($('pAsk'))$('pAsk').onclick=()=>{try{Object.keys(localStorage).filter(k=>k.indexOf('gt_noask_')===0).forEach(k=>localStorage.removeItem(k))}catch(e){}haptic('light');toast(T('ask_done'));renderProfile()};
 $('pTut').onclick=tutRestart;
 $('pCh').onclick=openCh;$('pChat').onclick=openChat;$('pBot').onclick=()=>{const w=tg();if(V&&V.pm===0&&w&&typeof w.requestWriteAccess==='function'){try{w.requestWriteAccess(ok=>{if(ok)api('botHello').catch(()=>{});openBot()});return}catch(e){}}openBot()};
 $('pNtf').onclick=()=>act('notify',{on:G.ntf===0},()=>{dirty.prof=1});
 $('pFx').querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{const n=+b.dataset.fx;if(window.bfx)window.bfx.set(n);toast(T('fx_t_l'+n));haptic('light');dirty.prof=1;flush()});
 $('cpId').onclick=e=>{e.preventDefault();copyText(String(P.id))};
 $('pInv').onclick=invite;$('pCopy').onclick=()=>copyText(link);
 $('pRef').onclick=()=>{profData=null;adminData=null;renderProfile()};profSetBind();
 if(V.isAdmin&&!adminData)api('admin').then(r=>{adminData=r.out;dirty.prof=1}).catch(e=>toast(errT(e)));
}
// 28.11 (Влад): скіни героя — колекція, «Забрати» безкоштовні (30-й рівень, етап 50, Місячна стежка, зимова подія), за Попіл, платні (магазин → «🎭 Скіни»), надіти / зняти. Бонус рахує сервер (V.sk)
const SKF={forest:'01_forest',ice:'02_ice',caroler:'03_caroler',pilgrim:'04_pilgrim',swamp:'05_swamp',harlequin:'06_harlequin',sailor:'07_sailor',candle:'08_candle',abyss:'09_abyss',lamplighter:'10_lamplighter',vladar:'11_vladar'},SKB=['','bronze','silver','gold'];
const skImg=id=>id&&SKF[id]?'assets/skins/'+SKF[id]+'.webp?v=1':'assets/hero.webp';
const skBdg=b=>SKB[b]?`<img class="skbi" src="assets/skins/badge_${SKB[b]}.webp?v=1" alt="">`:'';
const skReady=()=>!!(V&&V.sk&&V.sk.list&&V.sk.list.some(x=>x.ok));
const skPct=x=>{const v=Math.round((x||0)*10)/10;return LANG==='en'?String(v):String(v).replace('.',',')};
function skHead(){const hi=document.querySelector('#hs img'),src=skImg(G.sk&&G.sk.on);if(hi&&hi.getAttribute('src')!==src)hi.setAttribute('src',src);
 const b=(V&&V.sk&&V.sk.badge)||0,bi=$('skb');if(bi){bi.hidden=!b;if(b&&bi.dataset.b!=String(b)){bi.dataset.b=String(b);bi.src='assets/skins/badge_'+SKB[b]+'.webp?v=1'}}
 const me=document.querySelector('#lvlw .lvlme');if(me)me.classList.toggle('skdot',skReady())}
// 29.11: ефекти скінів на арені (Влад: «гравець зі скіном має сильно виділятися»). ARFX: 1 — лише образ, 2 — + сяйво й частинки, 3 — + поява й удари в кольорі скіна (код 3 лишено на майбутнє)
const ARFX=2; // Влад 29.11 «б»: варіант Б «аура» — образ скіна + сяйво й частинки (без спалаху появи й кольорових іскор)
const SKFX={forest:['#9be36b','spore'],ice:['#c4ecff','flake'],caroler:['#ffcf6b','star'],vladar:['#8fd0ff','flake'],pilgrim:['#ff8a3d','ember'],swamp:['#e0405e','mist'],harlequin:['#d2b8ff','shard'],sailor:['#6fe8d8','bubble'],candle:['#ffd27a','flame'],abyss:['#b07bff','soul'],lamplighter:['#ffd45c','gold']};
function skFx(id,n){if(ARFX<2||!SKFX[id])return'';const[c,p]=SKFX[id];let h=`<i class="skaura" style="--c:${c}"></i><span class="fxw">`;
 for(let i=0;i<n;i++){const x=(i*37+11)%92+4,y=(i*53+7)%70+6,d=(i*0.71)%3.2,sz=0.7+((i*29)%7)/10;h+=`<i class="fxp fx-${p}" style="--c:${c};--x:${x}%;--y:${y}%;--d:-${d.toFixed(2)}s;--s:${sz.toFixed(2)}"></i>`}
 return h+'</span>'}
const skCol=id=>(SKFX[id]||['#5fc9c4'])[0]; // колір скіна: сяйво за фігурою у вікні «Скіни», у магазині й на арені (Мандрівник — бірюзовий)
const arSkIc=id=>`<div class="ic arsk" style="--c:${(SKFX[id]||['#f2c14e'])[0]}">${skFx(id,6)}<img src="${skImg(id)}" alt=""></div>`;
function duelHtml(a,b,na,nb){const one=(id,cls,idd)=>`<div class="dl ${cls}${ARFX>=3&&id?' din'+(id==='lamplighter'?' dleg':''):''}${id?'':' dbase'}" id="${idd}" style="--c:${(SKFX[id]||['#9aa0a6'])[0]}">${skFx(id,10)}<img src="${skImg(id)}" alt=""></div>`;
 return `<div class="duel">${one(a,'dme','dMe')}<div class="dvs">⚔️</div>${one(b,'dop','dOp')}</div>`}
function duelHit(tgt,by,crit){const el=$(tgt);if(!el)return;el.classList.remove('dhit');void el.offsetWidth;el.classList.add('dhit');
 if(ARFX<3)return;const c=(SKFX[by]||['#ffffff'])[0],w=document.createElement('span');w.className='dspk';w.style.setProperty('--c',c);
 w.innerHTML=Array.from({length:crit?9:6},(_,i)=>`<i style="--a:${i*(360/(crit?9:6))}deg"></i>`).join('');el.appendChild(w);setTimeout(()=>w.remove(),520)}
function renderSkins(){
 const el=$('p-skins');if(!el)return;const S=V&&V.sk;if(!S||!S.list){el.innerHTML=`<div class="empty">${T('loading')}</div>`;return}
 const n=S.list.filter(x=>x.own).length,nb=S.b.badge.find(k=>k>n);
 let h=`<div class="card"><h4>🎭 ${T('sk_t')}</h4><p class="hint">${T('sk_hint')}</p><div class="resg"><div><span>${T('sk_coll')}</span><b>${n} / ${S.list.length}</b></div><div><span>⚔️ ${T('sk_pow')}</span><b>+${skPct(S.pow)}%</b></div><div><span>💰 ${T('sk_eco')}</span><b>+${skPct(S.eco)}%</b></div></div>
  <p class="hint">${S.badge?skBdg(S.badge)+' '+T('sk_badge_'+S.badge):''}${nb?(S.badge?' · ':'')+T('sk_badge_next',{n:nb-n,b:T('sk_badge_'+(S.b.badge.indexOf(nb)+1))}):''}</p></div><div class="skg">`;
 const card=(id,x)=>{const on=(S.on||'')===id,own=!id||!!x.own;let src='',btn='';
  if(!id)src=T('sk_base');else if(x.src==='ash')src=T('sk_src_ash');else if(x.src==='shop')src=T(x.own?'sk_src_bought':'sk_src_shop');else src=T('sk_src_'+x.src,{n:fmtN(x.n||0)})+(x.src!=='event'&&x.src!=='kpass'&&!x.own?` · ${fmtN(x.c||0)}/${fmtN(x.n||0)}`:'');
  if(own)btn=on?`<button class="btn" disabled>✓ ${T('sk_on')}</button>`:`<button class="btn" data-skw="${id}">${T('sk_wear')}</button>`;
  else if(x.ok)btn=`<button class="btn pri" data-skc="${id}">🎁 ${T('sk_claim')}</button>`;
  else if(x.src==='ash')btn=`<button class="btn pri" data-ska="${id}"${(G.ash||0)>=x.n?'':' disabled'}>⚱️ ${fmt(x.n)}</button>`;
  else if(x.src==='shop')btn=`<button class="btn pri" data-skb="${id}">$${x.usd}</button>`;
  else if(x.src==='event')btn=`<button class="btn" onclick="window.kolOpen&&window.kolOpen()">⭐ ${fmtN(x.c||0)}/${fmtN(x.n||0)}</button>`; // 17.12: Колядник — за шкалу «Коляди Попелу» (вікно події)
  else btn=`<div class="skp"><i style="width:${Math.min(100,Math.round((x.c||0)/(x.n||1)*100))}%"></i></div>`;
  return `<div class="skc${on?' on':''}${own?'':' lock'}${x&&(x.src==='shop'||x.src==='ash')?' buy':''}${x&&x.ok?' rdy':''}"><div class="ski" style="--c:${skCol(id)}"><img src="${skImg(id)}" alt="" loading="lazy"></div><b>${T('sk_n_'+(id||'base'))}</b><small>${src}</small>${btn}</div>`};
 h+=card('',null)+S.list.map(x=>card(x.id,x)).join('')+`</div><p class="hint" style="margin:10px 4px">${T('sk_note')}</p>`;
 el.innerHTML=h;
 el.querySelectorAll('[data-skw]').forEach(b=>b.onclick=()=>act('skinWear',{id:b.dataset.skw},()=>haptic('light')));
 el.querySelectorAll('[data-skc]').forEach(b=>b.onclick=()=>{const id=b.dataset.skc;act('skinClaim',{id},()=>{haptic('heavy');toast(T('sk_got',{n:T('sk_n_'+id)}))})});
 el.querySelectorAll('[data-ska]').forEach(b=>b.onclick=()=>{const id=b.dataset.ska,x=S.list.find(q=>q.id===id);if(!x)return;
  modal(`<div class="ski skbig"><img src="${skImg(id)}" alt=""></div><h3>${T('sk_n_'+id)}</h3><p>${T('sk_ash_q',{a:fmt(x.n)})}</p>`,T('sk_buy_ash',{a:fmt(x.n)}),()=>act('skinAsh',{id},()=>{haptic('heavy');toast(T('sk_got',{n:T('sk_n_'+id)}))}))});
 el.querySelectorAll('[data-skb]').forEach(b=>b.onclick=()=>{haptic('light');ssub='skin';shopData=null;document.querySelector(tabBtn('shop')).click()});
}
// ---------- магазин (08.11, варіант А): Stars і крипто в мережі TON ----------
let shopData=null,shopBusy=false,tcUI=null,tcLoading=null,shopPoll=0;
const SHOP_DESC={egg_leg:'shop_d_egg_leg',skin_sailor:'shop_d_skin',skin_candle:'shop_d_skin',skin_abyss:'shop_d_skin',skin_lamplighter:'shop_d_skin',newb:'shop_d_newb',inc12:'shop_d_inc12',inc24:'shop_d_inc24',ash30:'shop_d_ash30',hunt30:'shop_d_hunt30',pets30:'shop_d_pets30',vip1:'shop_d_vip',vip3:'shop_d_vip',vip6:'shop_d_vip',pass:'shop_d_pass',starter:'shop_d_starter',bag:'shop_d_bag',bag50:'shop_d_bagx',bag75:'shop_d_bagx',bag100:'shop_d_bagx',rename:'shop_d_rename',test:'shop_d_test'};
const shortAddr=a=>{if(!a)return '';try{if(window.TON_CONNECT_UI&&TON_CONNECT_UI.toUserFriendlyAddress)a=TON_CONNECT_UI.toUserFriendlyAddress(a)}catch(e){}return String(a).slice(0,4)+'…'+String(a).slice(-4)};
function vipActive(){return (G&&G.vip||0)>Date.now()}
function vipLine(k){const n=k==='starter'?3:VIP_D[k];if(!n||!vipActive())return '';return `<p class="hint" style="color:var(--gold)">${T('shop_vip_on',{d:dt(G.vip)})} — ${T('shop_vip_ext',{n,d:dt(G.vip+n*864e5)})}</p>`} // 13.11 (Влад): VIP активний — покупка продовжить дні
let wdConnS=null; // 22.11: поточна сесія підключення гаманця для виводу {busy, offs, timer}
function wdEnd(S){S=S||wdConnS;if(!S)return;S.offs.forEach(f=>{try{f()}catch(e){}});S.offs=[];clearTimeout(S.timer);if(wdConnS===S){wdConnS=null;try{tcUI&&tcUI.setConnectRequestParameters(null)}catch(e){}}}
async function wdConnect(){ // 22.11 (Влад): гаманець для виводу — TON Connect з ton_proof; сервер перевіряє підпис власника (payout.ts → tonproof.ts)
 if(wdConnS&&wdConnS.busy)return; // подвійне натискання
 wdEnd();const S={busy:true,offs:[],timer:0};wdConnS=S;
 let ui,pl;
 try{ui=await loadTC();try{await ui.connectionRestored}catch(e){} // спершу дочекатися відновлення старого з'єднання (магазин), інакше воно прийде в нашу підписку
  pl=(await api('wdProof')).out.payload}catch(e){wdEnd(S);toast(errT(e));return}
 if(wdConnS!==S)return;
 try{if(ui.connected)await ui.disconnect()}catch(e){} // доказ власника гаманець дає лише при новому підключенні
 if(wdConnS!==S)return;
 ui.setConnectRequestParameters({state:'ready',value:{tonProof:pl}});
 S.offs.push(ui.onStatusChange(w=>{if(!w||wdConnS!==S)return;
   const tp=w.connectItems&&w.connectItems.tonProof,a=w.account||{};
   if(tp&&tp.proof&&tp.proof.payload!==pl)return; // чужий доказ (старе підключення) — не наш
   wdEnd(S);
   if(!tp||!tp.proof){toast(T('wd_conn_noproof'));try{ui.disconnect()}catch(e){}return}
   toast(T('wd_conn_wait'));
   api('wdWallet',{addr:a.address,chain:a.chain,si:a.walletStateInit,pub:a.publicKey,proof:tp.proof,app:(w.device&&w.device.appName)||''})
    .then(()=>{toast(T('wd_conn_ok'));haptic('medium');wdData=null;dirty.wd=1;flush()}).catch(e=>toast(errT(e)));
  },()=>{}));
 if(ui.onModalStateChange)S.offs.push(ui.onModalStateChange(st=>{if(wdConnS===S&&st&&st.status==='closed'&&st.closeReason==='action-cancelled'){wdEnd(S);toast(T('wd_conn_cancel'))}}));
 S.timer=setTimeout(()=>wdEnd(S),10*60e3); // покинуте підключення не висить вічно
 S.busy=false;
 try{await ui.openModal()}catch(e){wdEnd(S);toast(errT(e))}
}
function loadTC(){ // TON Connect вантажимо лише тоді, коли гравець обирає оплату криптою
 if(tcUI)return Promise.resolve(tcUI);
 if(!tcLoading)tcLoading=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='src/tonconnect-ui-2.4.4.min.js';sc.onload=()=>{try{tcUI=new TON_CONNECT_UI.TonConnectUI({manifestUrl:new URL('tonconnect-manifest.json',location.href).href});tcUI.onStatusChange(()=>{dirty.shop=1;flush()});ok(tcUI)}catch(e){no(e)}};sc.onerror=()=>{tcLoading=null;no(new Error('net'))};document.head.appendChild(sc)});
 return tcLoading;
}
async function tcWallet(){const ui=await loadTC();if(ui.account&&ui.account.address)return ui.account.address;
 await ui.openModal();return await new Promise(res=>{let done=false;const fin=a=>{if(done)return;done=true;off1();off2();res(a)};
  const off1=ui.onStatusChange(w=>fin(w&&w.account?w.account.address:null));
  const off2=ui.onModalStateChange?ui.onModalStateChange(st=>{if(st&&st.status==='closed')setTimeout(()=>fin(ui.account?ui.account.address:null),300)}):()=>{}})} // закрив вікно без підключення — не чекаємо (критик 08.11)
// 12.11 (Влад): карти на 30 днів — «Дар Хранителя» (60 ⚱️ щодня, 30 разів) і «Клятва Мисливця» (×1,5 досвіду, +25% золота, 5 яєць); забрати — тут і в «Завданнях»
function sqLine(k){const P=V&&V.cards&&V.cards.p;if(k!=='pets30')return '';const pl=(G&&G.pet&&G.pet.list)||{},n=PETS_ORD.filter(sp=>pl[sp]&&sp!==(G.pet.act||'')&&!PET_GUARD.includes(sp)).length,w=n?'':`<p class="hint" style="color:#ff8a7a">${T('sq_warn')}</p>`;if(!P||!(P.end>Date.now()))return w;return w+ `<p class="hint" style="color:var(--gold)">${T('sq_left',{d:dt(P.end)})} — ${T('sq_ext',{d:dt(P.end+30*864e5)})}</p>`} // 28.11: Загін діє — покупка продовжить на 30 днів
// 29.11 (Влад: «чат для відмальовки для магазину загону для петів»): Загін у магазині — картка з банером squad_a (вигляд «Б»: назва й твої вихованці на банері) і вікно-пропозиція з тим, що дасть саме твій загін.
// Влад 29.11: «першою кнопкою постав оплату в юсдт, кнопки як у вікні, акцент на те, що бонус лише на місяць»; картка — у VIP і в «Вигідному».
const SQ_DEAL=1,SQ_IC={atk:'⚔️',def:'🛡️',hp:'❤️',gold:'gold',xp:'📈',off:'💤',souls:'souls'},sqIc=(k,sm)=>SQ_IC[k]==='gold'||SQ_IC[k]==='souls'?(sm?RIS:RIC)(SQ_IC[k]):(SQ_IC[k]||'✦');
function sqShopS(){const P=G&&G.pet,D=V&&V.pet,I=D&&D.info;if(!P||!P.list||!I||!I.sq)return null;return sqData(P,D,I,Date.now())}
function sqTot(S){return S?Object.keys(S.tot).map(k=>[k,S.tot[k]]).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]):[]}
function sqTeam(S,cls){const P=(G&&G.pet)||{list:{}},p=Math.round(((S&&S.sh)||0.5)*100),lead=P.act&&P.list[P.act]?[P.act]:[],rest=S?[...S.parts].sort((x,y)=>(y.v||0)-(x.v||0)).map(x=>x.sp):[],all=[...lead,...rest],max=6,show=all.length>max?all.slice(0,max-1):all;
 if(!all.length)return '';return `<div class="sqw-team ${cls||''}">`+show.map((sp,i)=>{const L=P.list[sp],ld=i===0&&lead.length;return `<div class="sqw-p${ld?' lead':''}"><img src="${petImg(sp,L.l)}" alt="${T('pet_'+sp)}"><b>${ld?'100%':p+'%'}</b></div>`}).join('')+(all.length>max?`<div class="sqw-p more"><span>+${all.length-show.length}</span><b>${p}%</b></div>`:'')+`</div>`}
const sqMonth=S=>S&&S.on?`<span class="sqmon on">✅ ${T('sqs_until',{d:dt(S.Q.end).slice(0,5),n:S.days})}</span>`:`<span class="sqmon">⏳ ${T('sqs_month')}</span>`; // акцент: бонус лише на 30 днів (Влад 29.11)
function sqShopCard(it,soon,SD){const S=sqShopS(),on=!!(S&&S.on),tt=sqTot(S),p=Math.round(((S&&S.sh)||0.5)*100),n=S?S.parts.length:0,dis=soon?' disabled':'';
 const chips=tt.length?`<div class="sqs-lbl">${T(on?'sqs_now':'sqs_yours',{n})}</div><div class="sqchips">${tt.map(([k,v])=>`<span><i>${sqIc(k,1)}</i>${pctS(v)} ${T(SQK[k])}</span>`).join('')}</div>`:'';
 return `<div class="card shopc sqcard"><div class="sqthumb" data-sqopen><img class="sqbg" src="assets/offer/squad_a.webp?v=1" alt="" loading="lazy" decoding="async"><i class="sqshade"></i><i class="sqsheen"></i><span class="sqtag2">🐾 ${T('sqs_tag')}</span>
   <div class="sqcap"><h4 class="sqh">${T('sq_t')}</h4>${sqMonth(S)}${sqTeam(S,'sm')}</div></div>
  <p class="hint">${T('sqs_pitch',{p})}</p>${chips}${sqLine(it.k)}<p class="hint sqs-na">🏟️ ${T('sqv_noarena')}</p>
  <div class="nbbuy sqbuy"><button class="btn pri nbmain" data-buy="${it.k}" data-m="usdt"${dis}>💵 ${it.usd.toFixed(2)} USDT · ${T(on?'sqs_extend':'sqs_buy')}</button>
   <div class="nbpay"><button class="btn" data-buy="${it.k}" data-m="stars"${dis}>⭐ ${it.stars}</button><button class="btn" data-buy="${it.k}" data-m="gram"${dis}>💎 ${it.gram?it.gram+' ':''}GRAM</button><button class="btn" data-other="${it.k}"${dis}>🪙 ${T('nb_other')}</button></div>
   ${!soon&&(SD.bal||0)>=it.usd?`<button class="btn shbalb" data-bal="${it.k}" style="width:100%">💰 ${T('shop_bal_btn',{x:it.usd.toFixed(2)})}</button>`:''}
   <button class="btn shoth" data-sqopen>👁 ${T('sqs_more')} ›</button></div></div>`}
function sqOpen(){haptic('medium');const S=sqShopS(),on=!!(S&&S.on),tt=sqTot(S),p=Math.round(((S&&S.sh)||0.5)*100),n=S?S.parts.length:0,it=((shopData&&shopData.items)||[]).find(x=>x.k==='pets30')||{stars:(S&&S.stars)||500,usd:(S&&S.usd)||9.99};
 const tile=([k,v])=>`<div class="nbt"><span class="nbti">${sqIc(k)}</span><b>${pctS(v)}</b><small>${T(SQK[k])}</small></div>`;
 modal(`<div class="nbw sqw"><div class="nbart sqart"><img src="assets/offer/squad_a.webp?v=1" alt=""><i class="sqsheen"></i>
   <div class="nbcap"><span class="nbtag sqtag">🐾 ${T('sqs_tag')}</span><h3 class="nbh">${T('sq_t')}</h3>${sqMonth(S)}</div></div>
  ${sqTeam(S)}
  ${tt.length?`<div class="nbsec">${T(on?'sqs_now':'sqs_yours',{n})}</div><div class="nbg ${tt.length===1?'g1':tt.length===2||tt.length===4?'g2':'g3'}">${tt.map(tile).join('')}</div>`:`<p class="hint sqw-warn">${T('sq_warn')}</p>`}
  <div class="sqw-pills"><span class="g">👑 ${T('sqv_lead100')}</span>${n?`<span>🐾 ${T('sqv_inzag',{n,p})}</span>`:''}</div>
  <p class="hint sqw-na">🏟️ ${T('sqv_noarena')}</p>
  <div class="nbbuy"><button class="btn pri nbmain" data-sqm="usdt">💵 ${Number(it.usd).toFixed(2)} USDT · ${T(on?'sqs_extend':'sqs_buy')}</button>
   <div class="nbpay"><button class="btn" data-sqm="stars">⭐ ${it.stars}</button><button class="btn" data-sqm="gram">💎 GRAM</button><button class="btn" data-sqm="other">🪙 ${T('nb_other')}</button></div><button class="btn shoth" data-sqm="hall">🏛️ ${T('sqs_hall')} ›</button></div>
  <p class="nbonce">${T('sqs_note')}</p></div>`,null,null,()=>{
  document.querySelectorAll('#mbox [data-sqm]').forEach(b=>b.onclick=()=>{const m=b.dataset.sqm;queue.shift();showModal();
   if(m==='hall'){petView='squad';openTab('pet');return}
   if(m==='other'){(shopData?Promise.resolve():api('shopInfo',{ton:1}).then(r=>{shopData=r.out})).then(()=>shopOther('pets30')).catch(e=>toast(errT(e)));return}
   shopBuy('pets30',m)})},'sqoffer')}
window.__sqOpen=sqOpen; // для тестів
function cardLine(k){const C=V&&V.cards;if(!C||(k!=='ash30'&&k!=='hunt30'&&k!=='newb'))return '';const now=Date.now(),D=k==='newb'||k==='ash30',c=k==='ash30'?C.a:k==='newb'?C.n:C.h;if(!c||!(c.end>now)&&!(k==='hunt30'&&c.eggs>0)||(D&&!(c.n>0)))return '';
 const days=D?(c.n||0):Math.max(0,Math.ceil((c.end-now)/864e5)),st=D?(c.ready?'':`✅ ${T('card_got')}`):(c.ready?'':c.eggs>0?`🥚 ${T('card_egg_next',{d:Math.max(1,Math.ceil((c.next-now)/864e5)),n:c.eggs})}`:'');
 return `<div class="cardst">${c.end>now?`<span>⏳ ${T('card_left',{n:days})}</span>`:''}${st?`<span class="hint" style="margin:0">${st}</span>`:''}${c.ready?`<button class="btn pri" data-cardc="1">${T('card_claim')}</button>`:''}</div>`}
function cardsBox(){const C=V&&V.cards;if(!C)return '';const now=Date.now(),N=C.n,nOn=!!N&&N.end>now&&N.n>0,pOn=!!C.p&&C.p.end>now;if(!nOn&&!pOn&&!(C.a.end>now&&C.a.n>0)&&!(C.h.end>now)&&!(C.h.eggs>0))return '';
 return `<div class="card"><h4>🎴 ${T('card_mine')}</h4>${nOn?`<p style="margin:4px 0"><b>🎁 ${T('shop_i_newb')}</b> · +${N.off} ${T('nb_off')}, +${N.gold}% ${T('card_gold')}</p>${cardLine('newb')}`:''}${C.a.end>now&&C.a.n>0?`<p style="margin:4px 0"><b>${T('shop_i_ash30')}</b></p>${cardLine('ash30')}`:''}${C.h.end>now||C.h.eggs>0?`<p style="margin:8px 0 4px"><b>${T('shop_i_hunt30')}</b>${C.h.end>now?` · ×${C.h.xp} ${T('card_xp')}, +${Math.round((C.h.gold-1)*100)}% ${T('card_gold')}`:''}</p>${cardLine('hunt30')}`:''}${pOn?`<p style="margin:8px 0 4px"><b>🐾 ${T('sq_t')}</b> · ${T('sq_left',{d:dt(C.p.end)})}</p>`:''}</div>`}
function cardClaim(){act('cardClaim',{},r=>{const o=r.out;toast('🎴 '+[o.ash?'+⚱️'+o.ash:'',o.egg?(o.egg==='r'?T('card_egg_r'):T('card_egg_c')):''].filter(Boolean).join(' · '));haptic('medium');dirty.tasks=1;dirty.shop=1})}
function shopReload(){shopData=null;dirty.shop=1;flush()}
function shopPaid(){haptic('heavy');sync();setTimeout(shopReload,800)}
// 12.11 (Влад): підкатегорії магазину — Вигідне / VIP / Зручність / Покупки; новий товар без категорії — у «Зручність»
let ssub='deal';
const n3=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f'); // 1 500 — точна сума пакета без «K»
const ASH_BON={ash100:1,ash250:1,ash500:1,ash1000:1,ash2000:1,ash5000:1}; // пакети з бонусом +50% на першу покупку за добу (сервер — SHOP.bon); 06.12 (Влад): на кожному, крім преміум ash20000
const SHOP_CAT={noads7:'conv',noads30:'conv',egg_leg:'vip',skin_sailor:'skin',skin_candle:'skin',skin_abyss:'skin',skin_lamplighter:'skin',newb:'deal',inc12:'conv',inc24:'conv',ash100:'ash',ash250:'ash',ash500:'ash',ash750:'ash',ash1000:'ash',ash2000:'ash',ash5000:'ash',ash20000:'ash',ash30:'vip',hunt30:'vip',pets30:'vip',starter:'deal',vip1:'vip',vip3:'vip',vip6:'vip',pass:'vip',bag:'conv',bag50:'conv',bag75:'conv',bag100:'conv',rename:'conv',test:'conv',pk500:'deal',pk1000:'deal'},VIP_D={vip1:30,vip3:90,vip6:180};
// 06.12 (Влад): пакети Попелу — яскрава картка з банером: скільки Попелу одразу (+50% за першу покупку дня), буст досвіду на 3/7 днів; преміум 20 000 — ×2
const XPB=()=>((V&&V.xpb)||[]).filter(x=>x.end>Date.now()).sort((a,b)=>b.p-a.p);
function shopPayBtns(it,soon,S,main){const dis=soon?' disabled':'';
 return `<div class="nbbuy sqbuy"><button class="btn pri nbmain" data-buy="${it.k}" data-m="usdt"${dis}>💵 ${it.was&&it.was.usd>it.usd?`<s style="opacity:.6">${it.was.usd.toFixed(2)}</s> `:''}${it.usd.toFixed(2)} USDT · ${main}</button>
   <div class="nbpay"><button class="btn" data-buy="${it.k}" data-m="stars"${dis}>⭐ ${it.stars}</button><button class="btn" data-buy="${it.k}" data-m="gram"${dis}>💎 ${it.gram?it.gram+' ':''}GRAM</button><button class="btn" data-other="${it.k}"${dis}>🪙 ${T('nb_other')}</button></div>
   ${!soon&&(S.bal||0)>=it.usd?`<button class="btn shbalb" data-bal="${it.k}" style="width:100%">💰 ${T('shop_bal_btn',{x:it.usd.toFixed(2)})}</button>`:''}</div>`}
// 09.12 (Влад): «Без реклами» на тиждень ($2.5) і місяць ($8) — лише USDT і GRAM; гроші не в пул (сервер 0123). Без 1 дня і без VIP+
function tonPayBtns(it,soon,main,S){const dis=soon?' disabled':''; // 10.12 (Влад): і з балансу виводу
return `<div class="nbbuy sqbuy"><button class="btn pri nbmain" data-buy="${it.k}" data-m="usdt"${dis}>💵 ${it.was&&it.was.usd>it.usd?`<s style="opacity:.6">${it.was.usd.toFixed(2)}</s> `:''}${it.usd.toFixed(2)} USDT · ${main}</button><button class="btn" style="width:100%;margin-top:6px" data-buy="${it.k}" data-m="gram"${dis}>💎 ${it.gram?it.gram+' ':''}GRAM</button>${!soon&&S&&(S.bal||0)>=it.usd?`<button class="btn shbalb" data-bal="${it.k}" style="width:100%;margin-top:6px">💰 ${T('shop_bal_btn',{x:it.usd.toFixed(2)})}</button>`:''}<p class="hint" style="margin:6px 0 0;text-align:center">${T('ton_only_h')}</p></div>`}
function noAdShopCard(it,soon,S){const d=it.nd||7,on=noAdOn(),w=S.items.find(x=>x.k==='noads7'),save=d>7&&w?Math.round((1-it.usd/(w.usd*d/7))*100):0;
 return `<div class="card shopc sqcard vipcard${save>0?' vipbest':''}"><div class="sqthumb vipthumb"><img class="sqbg" src="assets/offer/noads_${d}.webp?v=1" alt="" loading="lazy" decoding="async"><i class="sqshade"></i><i class="sqsheen"></i>
   ${save>0?`<span class="sqtag2 vipbtag">${T('shop_best')} · −${save}%</span>`:''}
   <div class="sqcap"><h4 class="sqh viph">📺 ${T('noad_t')}</h4><div class="vipdays">${T('vip_days',{d})}</div></div></div>
  <div class="ashrows"><div class="ashrow"><span class="ashk">${T('noad_what')}</span><span class="ashv">${T('noad_v')}</span></div>
   <div class="ashrow"><span class="ashk">${T('noad_zh')}</span><span class="ashv">${T('noad_zh_v')}</span></div></div>
  <p class="hint shpd">${T('noad_same')} · 💵 ${T('noad_pd',{x:(it.usd/d).toFixed(2)})}</p>${on?`<p class="hint" style="color:var(--gold)">✅ ${T('noad_on',{d:dtm(V.noAd)})} · ${T('noad_more')}</p>`:''}
  ${tonPayBtns(it,soon,T(on?'noad_ext':'noad_buy'),S)}</div>`}
// 11.12 (Влад): пакети для вихованців — акція одного тижня (сервер PET_PK, 0124): по 500 / 1000 Ікол, Луски й Насіння + 150 / 300 Міток, 1 кожного на гравця; склад і кінець акції — з shopInfo (it.pk, it.until)
const PET_PK={pk500:{img:'pet_500',n:500,mk:150},pk1000:{img:'pet_1000',n:1000,mk:300}};
function petPackCard(it,soon,S){const P=PET_PK[it.k],pk=it.pk||{f:P.n,s:P.n,h:P.n,mk:P.mk},done=it.left===0,runs=Math.round((pk.f+pk.s+pk.h)/18.75),left=it.until?it.until-Date.now():0;
 const cell=(k,n,t)=>`<span>${RIS(k)}<b>${n3(n)}</b><small>${T(t)}</small></span>`;
 return `<div class="card shopc sqcard ashcard pkcard"><div class="sqthumb ashthumb"><img class="sqbg" src="assets/offer/${P.img}.webp?v=1" alt="" loading="lazy" decoding="async"><i class="sqshade"></i><i class="sqsheen"></i>
   <span class="sqtag2 pktag">⏳ ${left>0?T('pk_till',{t:tLeft(left)}):T('pk_week')}</span>
   <div class="sqcap"><div class="pkname">${T('pk_t_'+it.k)}</div><div class="ashsub"><em>${T('pk_runs',{n:runs})}</em></div></div></div>
  <div class="pkgrid">${cell('tf',pk.f,'pk_f')}${cell('ts',pk.s,'pk_s')}${cell('th',pk.h,'pk_h')}${pk.mk?cell('tmk',pk.mk,'pk_mk'):''}</div>
  <p class="hint pkhint">${T(done?'pk_done':'pk_note')}</p>
  ${shopPayBtns(it,soon||done,S,T('pk_buy'))}</div>`}
function ashShopCard(it,soon,S){const b=it.bon||0,tot=it.ash+b,xb=it.xb||0,xd=it.xd||0,pr=!!it.prem,bs=XPB(),mine=bs.find(x=>x.p===xb),top=bs[0];
 const now=Date.now(),own=x=>xpbOwn(bs,x,now); // 14.12 (Влад «А», 0145): бусти — черга, слабший чекає після сильніших
 const weak=xb&&top&&top.p>xb&&!mine?`<p class="hint ashinfo">⚡ ${T('ash_xp_weak',{p:top.p,t:tLeft(top.end-now)})}</p>`:xb&&top&&xb>top.p?`<p class="hint ashinfo">⚡ ${T('ash_xp_pause',{p:top.p})}</p>`:'',ext=!mine?'':mine===top?`<p class="hint ashinfo on">⚡ ${T('ash_xp_on',{p:xb,t:tLeft(mine.end-now),d:xd})}</p>`:`<p class="hint ashinfo on">⚡ ${T('ash_xp_qon',{p:xb,t:tLeft(own(mine)),d:xd})}</p>`;
 return `<div class="card shopc sqcard ashcard${pr?' ashprem':''}"><div class="sqthumb ashthumb"><img class="sqbg" src="assets/offer/ash_${it.ash}.webp?v=1" alt="" loading="lazy" decoding="async"><i class="sqshade"></i><i class="sqsheen"></i>
   ${pr?`<span class="sqtag2 ashtagp">👑 ${T('ash_prem_tag')}</span>`:b>0?`<span class="sqtag2 ashtagb">🔥 ${T('shop_bon_tag')}</span>`:''}${xb?`<span class="ashxpbadge">${RIS('xp')} +${xb}%</span>`:''}
   <div class="sqcap"><div class="ashamt">${RIC('ash')}<b>${n3(tot)}</b></div>${b>0?`<div class="ashsub"><s>${n3(it.ash)}</s><em>+${n3(b)} ${T('ash_today')}</em></div>`:pr&&it.base?`<div class="ashsub"><s>${n3(it.base)}</s><em>×2</em></div>`:''}</div></div>
  <div class="ashrows"><div class="ashrow"><span class="ashk">${T('ash_now')}</span><span class="ashv">${RIS('ash')} ${n3(tot)} ${T('ash_word')}</span></div>
   ${xb?`<div class="ashrow xp"><span class="ashk">${T(xd>=5?'ash_for5':'ash_for',{d:xd})}</span><span class="ashv">${RIS('xp')} +${xb}% ${T('ash_xp')}</span></div>`:''}</div>
  ${ext}${weak}${b===0&&ASH_BON[it.k]?`<p class="hint">${T('shop_bon_used')}</p>`:''}
  ${shopPayBtns(it,soon,S,T('ash_buy'))}</div>`}
// 06.12 (Влад): VIP — «чітко видно, що отримаєш одразу і на час дії»: одразу +500 Попелу й 👑; усі N днів — офлайн 16 год і +50 Попелу щодня; разом
function vipShopCard(it,soon,S,isBest,save,perDay){const d=VIP_D[it.k],va=it.va||0,vd=it.vd||50,on=vipActive();
 return `<div class="card shopc sqcard vipcard${isBest?' vipbest':''}"><div class="sqthumb vipthumb"><img class="sqbg" src="assets/offer/vip_${d}.webp?v=1" alt="" loading="lazy" decoding="async"><i class="sqshade"></i><i class="sqsheen"></i>
   ${isBest?`<span class="sqtag2 vipbtag">${T('shop_best')}${save?` · −${fmtN(save)}%`:''}</span>`:''}
   <div class="sqcap"><h4 class="sqh viph">👑 VIP</h4><div class="vipdays">${T('vip_days',{d})}</div></div></div>
  <div class="ashrows"><div class="ashrow"><span class="ashk">${T('ash_now')}</span><span class="ashv">${va?`${RIS('ash')} +${n3(va)} ${T('ash_word')} · `:''}👑 ${T('vip_badge')}</span></div>
   <div class="ashrow vipdur"><span class="ashk">${T('vip_during',{d})}</span><span class="ashv vipl"><span><i class="vipi">🌙</i><span>${T('vip_off')}</span></span><span>${RIS('ash')}<span>+${vd} ${T('vip_daily')}</span></span></span></div>
   <div class="ashrow viptot"><span class="ashk">${T('vip_total')}</span><span class="ashv">${RIS('ash')} ${n3(va+vd*d)} ${T('ash_word')}</span></div></div>
  ${perDay?`<p class="hint shpd">⭐ ${perDay}</p>`:''}${vipLine(it.k)}
  ${shopPayBtns(it,soon,S,T(on?'vip_ext':'vip_buy'))}</div>`}
// 26.12 (Влад: «відмалюй Дар Хранителя й те, що ще не відмальовано»): решта товарів — теж картка з банером; назва «Товар · деталь» ділиться на заголовок і плашку
const SHOP_ART={ash30:'gift_30',hunt30:'oath_30',pass:'pass_wk',starter:'starter',inc12:'inc_12',inc24:'inc_24',bag:'bag_25',bag50:'bag_50',bag75:'bag_75',bag100:'bag_100',rename:'rename'};
function artShopCard(it,soon,S,done,full,desc){const nm=T('shop_i_'+it.k).replace(/^[^\p{L}]+/u,''),m=nm.match(/^(.+?)(?:\s·\s|,\s|\s(?=\+\d))(.+)$/),C=(V&&V.cards)||{},c=it.k==='ash30'?C.a:it.k==='hunt30'?C.h:null,on=!!(c&&c.end>Date.now()),once=it.k==='starter',
  row=(k,v,cl)=>`<div class="ashrow${cl||''}"><span class="ashk">${k}</span><span class="ashv">${v}</span></div>`,
  rows=it.k==='ash30'?row(T('ash_now'),`${RIS('ash')} +${n3(500)} ${T('ash_word')}`)+row(T('vip_during',{d:30}),`${RIS('ash')} +60 ${T('sa_daily')}`)+row(T('vip_total'),`${RIS('ash')} ${n3(2300)} ${T('ash_word')}`)
   :it.k==='hunt30'?row(T('vip_during',{d:30}),`<span class="saxp">${RIS('xp')} ${T('sa_x15')} ${T('card_xp')}</span><span>${RIS('gold')} +25% ${T('card_gold')}</span>`,' sadur')+row(T('sa_eggs'),`<span><img class="hic s" src="assets/eggs/egg_c.webp?v=1" alt=""> ×4</span><span><img class="hic s" src="assets/eggs/egg_r.webp?v=1" alt=""> ×1</span>`,' sadur'):'';
 return `<div class="card shopc sqcard ashcard artcard"><div class="sqthumb ashthumb"><img class="sqbg" src="assets/offer/${SHOP_ART[it.k]}.webp?v=1" alt="" loading="lazy" decoding="async"><i class="sqshade"></i><i class="sqsheen"></i>
   ${it.sale>0?`<span class="sqtag2 ashtagb">−${it.sale}%</span>`:once?`<span class="sqtag2 vipbtag">${T('shop_once')}</span>`:''}
   <div class="sqcap"><h4 class="sqh sah">${m?m[1]:nm}</h4>${m?`<div class="vipdays">${m[2]}</div>`:''}</div></div>
  ${rows?`<div class="ashrows">${rows}</div><p class="hint">${T('sa_n_'+it.k)}</p>`:desc?`<p class="hint">${desc}</p>`:''}
  ${done?'':vipLine(it.k)}${cardLine(it.k)}${it.left!=null&&!done?`<p class="hint">${T('sa_left',{n:it.left})}</p>`:''}
  ${done?`<p class="hint"><b>${T('shop_done')}</b></p>`:full?`<p class="hint"><b>🎒 ${T('bag_cap_t',{r:it.room})}</b></p>`:shopPayBtns(it,soon,S,T(on?'noad_ext':'ash_buy'))}</div>`}
// 06.12: буст досвіду з пакетів Попелу — значок біля Сили (діє найсильніший), тап — усі таймери
let xpbLast=null;function xpbPaint(){const c=$('xpBst');if(!c)return;const b=XPB()[0],k=b?b.p:0;if(k===xpbLast)return;xpbLast=k;c.hidden=!b;const bar=c.parentNode;if(bar)bar.classList.toggle('boost',!!b);if(b)c.textContent=`⚡+${b.p}%`} // критик 06.12: перемальовувати лише при зміні
// 14.12 (0145): свій час буста в черзі = кінець − max(зараз, кінці сильніших); сервер кладе таймери один за одним
function xpbOwn(bs,x,now){let m=now;for(const y of bs){if(y===x)break;if(y.end>m)m=y.end}return Math.max(0,x.end-m)}
function xpbOpen(){const bs=XPB(),now=Date.now();if(!bs.length)return;haptic('light');modal(`<div class="big">⚡</div><h3>${T('xpb_t')}</h3><div class="xpbl">${bs.map((x,i)=>`<div class="${i?'off':'on'}"><b>+${x.p}%</b><span>${i?T('xpb_q',{t:tLeft(xpbOwn(bs,x,now))}):T('xpb_left',{t:tLeft(x.end-now)})}</span>${i?'':`<em>${T('xpb_now')}</em>`}</div>`).join('')}</div><p class="hint">${T('xpb_note')}</p>`,null,null,null,'xpb')}
function renderShop(){
 const el=$('p-shop');if(!el)return;
 if(!shopData){el.innerHTML=`<div class="empty">${T('loading')}</div>`;
  if(!shopBusy){shopBusy=true;api('shopInfo',{ton:1}).then(r=>{shopData=r.out}).catch(e=>{toast(errT(e));return slp(5000)}).finally(()=>{shopBusy=false;dirty.shop=1;flush()})}return}
 const S=shopData,soon=V.launch&&!V.isAdmin,w=tcUI&&tcUI.account;
 live('shop',()=>api('shopInfo',{ton:1}).then(r=>r.out),o=>{if(same(o,shopData))return false;shopData=o;return true},3e4);
 let h=`<div class="card"><h4>🛒 ${T('shop_t')}</h4><p class="hint">${T('shop_hint')}</p><div class="resg"><div><span>💰 ${T('shop_pool')}</span><b>$${S.pool.toFixed(2)}</b></div>${vipActive()?`<div><span>👑 VIP</span><b>${dt(G.vip)}</b></div>`:''}</div>
  ${soon?`<p class="hint" style="color:var(--gold)">${T('shop_soon_t')}</p>`:''}
  ${(G.rn||0)>0?`<div class="row"><button class="btn pri" id="shRn">${T('shop_rn',{n:G.rn})}</button></div>`:''}</div>`;
 const vips=S.items.filter(x=>VIP_D[x.k]),pd=x=>x.stars/VIP_D[x.k],best=vips.length?vips.reduce((a,b)=>pd(b)<pd(a)?b:a):null,base=vips.find(x=>x.k==='vip1');
 const ashB=S.items.find(x=>x.ash&&x.bon>0),list=ssub==='deal'?[...S.items.filter(x=>x.k==='egg_leg'),...S.items.filter(x=>x.k==='newb'&&x.left!==0),...S.items.filter(x=>x.k==='starter'&&x.left!==0),...(best?[best]:[]),...(ashB?[ashB]:[])]:ssub==='mine'?[]:S.items.filter(x=>x.k!=='mpass'&&x.k!=='kolpass'&&(SHOP_CAT[x.k]||'conv')===ssub);
 if(ssub!=='deal')h=''; // шапка з пулом — лише на «Вигідне»
 if(ssub==='deal')h+=`<p class="hint" style="margin:2px 4px 8px">${T('ssub_deal_h')}</p>`;
 if(ssub==='deal')for(const it of S.items.filter(x=>PET_PK[x.k]))h+=petPackCard(it,soon,S); // 11.12: акція тижня — першою у «Вигідному»
 if(ssub==='deal'&&MP)h+=MP.prem?mpOnCard(MP):mpShopCard(MP); // 16.12 (Влад «А»): куплена стежка не зникає з магазину — показуємо, до коли відкрита
 if(ssub==='deal'&&SQ_DEAL){const q=S.items.find(x=>x.k==='pets30');if(q)h+=sqShopCard(q,soon,S)} // 29.11 (Влад): Загін — і у «Вигідному», не лише у VIP
 if(ssub==='skin')h+=`<p class="hint" style="margin:2px 4px 8px">${T('ssub_skin_h')}</p>`;
 if(ssub==='ash')h+=`<p class="hint" style="margin:2px 4px 8px">${T('ssub_ash_h',{a:fmt(G.ash||0)})}</p><p class="hint" style="margin:0 4px 10px">🔥 ${T('shop_d_ash')}</p>`;
 {const sl=(S.items||[]).find(x=>x.sale>0&&x.saleTo>Date.now());if(sl&&ssub!=='mine')h+=`<div class="card shsale"><h4 style="margin:0 0 4px">${T(sl.sd?'shop_sale_ny':'shop_sale',{p:sl.sale})}</h4><p class="hint" style="margin:0">${T('shop_sale_h',{t:sbHms(sl.saleTo-Date.now()),u:new Date(sl.saleTo).toISOString().slice(11,16)})}</p></div>`} // 20.12 (Влад): знижка понеділка −25% на всі пакети (сервер L.SALE: it.sale, it.was, it.saleTo)
 if(ssub!=='mine'&&list.length)h+=`<div class="crnote"><span>💱</span><p>${T('shop_cr_rate')}</p></div>`; // 14.11 (Влад): ціна в крипті — за курсом
 for(const it of list){
  if(it.k==='egg_leg'){h+=eggShopCard(it,soon,S);continue} // 29.11: преміум-яйце — своя картка з банером і «лишилось N з 50»
  if(it.k==='pets30'){h+=sqShopCard(it,soon,S);continue}
  if(PET_PK[it.k]){h+=petPackCard(it,soon,S);continue} // 11.12: пакети вихованців — банер, склад, таймер акції
  if(it.k==='noads7'||it.k==='noads30'){h+=noAdShopCard(it,soon,S);continue} // 09.12: «Без реклами» — картка з картинкою на кожен пакет
  const done=it.left===0,full=!!it.cap,desc=T(SHOP_DESC[it.k]||'',{s:it.slots||0,r:it.room!=null?it.room:''}),isBest=it===best&&best!==base,perDay=VIP_D[it.k]?T('shop_perday',{n:(pd(it)).toFixed(1)}):'',save=isBest&&base?Math.round((1-pd(it)/pd(base))*100):0;
  if(it.ash){h+=ashShopCard(it,soon,S);continue} // 06.12 (Влад): пакети Попелу — банер, «одразу» і буст досвіду
  if(VIP_D[it.k]){h+=vipShopCard(it,soon,S,isBest,save,perDay);continue} // 06.12 (Влад): VIP — банер, «одразу», «усі N днів», «разом»
  if(SHOP_ART[it.k]){h+=artShopCard(it,soon,S,done,full,desc);continue} // 26.12: решта товарів — банер
  h+=`<div class="card shopc${isBest?' shbest':''}">${isBest?`<div class="shtag">${T('shop_best')}${save?` · −${fmtN(save)}%`:''}</div>`:''}${it.k==='starter'?`<div class="shtag shnew">${T('shop_once')}</div>`:''}${it.sale>0&&!isBest&&it.k!=='starter'&&it.k!=='newb'&&!(it.bon>0)?`<div class="shtag">−${it.sale}%</div>`:''}${it.k==='newb'?`<div class="shtag shnew">🎁 ${T('nb_tag')} · −${Math.round((1-it.usd/(it.old||40))*100)}%</div>`:''}${it.bon>0?`<div class="shtag">🔥 ${T('shop_bon_tag')}</div>`:''}${it.k.startsWith('skin_')?`<div class="shski" style="--c:${skCol(it.k.slice(5))}"><img src="${skImg(it.k.slice(5))}" alt="" loading="lazy"></div>`:''}<h4 class="shh"><span>${T('shop_i_'+it.k)}</span>${it.k!=='test'&&it.pool?`<em>${T('shop_pool_add',{x:Math.max(1,Math.round(it.pool.crypto))})}</em>`:''}</h4>${desc?`<p class="hint">${desc}</p>`:''}${it.k==='newb'?`<p class="shash"><s>$${it.old||40}</s> <b>$${it.usd.toFixed(2)}</b>${it.until>Date.now()?` <em>⏳ ${sbHms(it.until-Date.now())}</em>`:''}</p>`:''}${it.ash?`<p class="shash">${it.bon>0?`<s>⚱️ ${n3(it.ash)}</s> <b>⚱️ ${n3(it.ash+it.bon)}</b> <em>+${n3(it.bon)}</em>`:`<b>⚱️ ${n3(it.ash)}</b>`}</p>${it.bon===0&&ASH_BON[it.k]?`<p class="hint">${T('shop_bon_used')}</p>`:''}`:''}${perDay?`<p class="hint shpd">⭐ ${perDay}</p>`:''}
   ${done?"":vipLine(it.k)}${cardLine(it.k)}${sqLine(it.k)}${it.left!=null&&!done&&!/^skin_/.test(it.k)?`<p class="hint">${T('sa_left',{n:it.left})}</p>`:''}
   ${done?`<p class="hint"><b>${T('shop_done')}</b></p>`:full?`<p class="hint"><b>🎒 ${T('bag_cap_t',{r:it.room})}</b></p>`:`<div class="row shopb">
    <button class="btn pri" data-buy="${it.k}" data-m="stars"${soon?' disabled':''}>⭐ ${it.was&&it.was.stars>it.stars?`<s style="opacity:.6">${it.was.stars}</s> `:''}${it.stars}</button>
    ${it.gram?`<button class="btn" data-buy="${it.k}" data-m="gram"${soon?' disabled':''}>💎 ${it.gram} GRAM</button>`:''}
    <button class="btn" data-buy="${it.k}" data-m="usdt"${soon?' disabled':''}>💵 ${it.usd.toFixed(2)} USDT</button></div>
    ${!soon&&(S.bal||0)>=it.usd?`<button class="btn shbalb" data-bal="${it.k}" style="width:100%;margin-top:6px">💰 ${T('shop_bal_btn',{x:it.usd.toFixed(2)})}</button>`:''}
    <button class="btn shoth" data-other="${it.k}"${soon?' disabled':''}>${T('shop_other_link')} ›</button>`}</div>`;
 }
 if(ssub==='deal')h+=`<button class="btn shmore" id="shAll">${T('ssub_more')} ›</button>`;
 if(ssub==='mine')h+=`<div class="card"><h4>💳 ${T('shop_pay_t')}</h4><p class="hint">${T('shop_pay_hint')}</p>
  ${w?`<div class="row" style="align-items:center"><span class="hint" style="flex:2;margin:0">${T('shop_wallet',{a:shortAddr(w.address)})}</span><button class="btn" id="shOff">${T('shop_wallet_off')}</button></div>`:''}
  <p class="hint">💵 ${T('usdt_hint')}</p>
  <p class="hint">${T('shop_support')}</p></div>`;
 if(ssub==='mine')h+=(S.ops&&S.ops.length)?opsHtml(S.ops):`<div class="empty">${T('ssub_mine_empty')}</div>`; // «Мої операції» — у самому низу магазину (прохання Влада)
 el.innerHTML=h;
 el.querySelectorAll('[data-cardc]').forEach(b=>b.onclick=cardClaim);
 el.querySelectorAll('[data-mpopen]').forEach(b=>b.onclick=mpOpen);
 el.querySelectorAll('[data-mpgo]').forEach(b=>b.onclick=mpGo);
 el.querySelectorAll('[data-sqopen]').forEach(b=>b.onclick=sqOpen);
 el.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const k=b.dataset.buy,m=b.dataset.m;
  // USDT у мережі TON: перед першою оплатою пояснюємо, що потрібно трохи GRAM на комісію і звідки списуються гроші (08.11, Влад: «А»)
  let seen=false;try{seen=localStorage.getItem('gtUsdtHint')==='1'}catch(e){}
  if(m==='usdt'&&!seen)modal(`<div class="big">💵</div><h3>${T('usdt_hint_t')}</h3><p class="hint">${T('usdt_hint')}</p>`,T('usdt_hint_ok'),()=>{try{localStorage.setItem('gtUsdtHint','1')}catch(e){}setTimeout(()=>shopBuy(k,m),50)});
  else shopBuy(k,m)});
 el.querySelectorAll('[data-other]').forEach(b=>b.onclick=e=>{e.preventDefault();if(!soon)shopOther(b.dataset.other)});
 el.querySelectorAll('[data-bal]').forEach(b=>b.onclick=()=>shopBal(b.dataset.bal)); // 22.11 (Влад): оплата з балансу виводу
 if($('shOff'))$('shOff').onclick=()=>tcUI&&tcUI.disconnect();
 if($('shAll'))$('shAll').onclick=()=>{ssub='vip';dirty.shop=1;flush();renderSub()};
 if($('shRn'))$('shRn').onclick=renameAsk;
 el.querySelectorAll('[data-reop]').forEach(b=>b.onclick=()=>{const o=S.ops.find(x=>x.id===+b.dataset.reop);if(o&&o.address)netInvoice({id:o.id,net:o.net,address:o.address,amount:o.amount,coin:o.coin,usd:o.usd,until:o.until})});
 // поки є неоплачені/непідтверджені операції — оновлюємо список кожні 20 с (сервер сам перевіряє мережу)
 clearTimeout(opsT);if(S.ops&&S.ops.some(o=>o.st==='new'||o.st==='wait'))opsT=setTimeout(()=>{if(tab==='shop'&&!busy)api('shopInfo',{ton:1}).then(r=>{shopData=r.out;dirty.shop=1;flush()}).catch(()=>{})},20000);
}
// «Інші способи»: GRAM з гаманця TON або інша монета через @CryptoBot (08.11, рішення Влада)
const CP_IC={USDT:'₮',BTC:'₿',ETH:'Ξ',TON:'💎',TRX:'🔺',LTC:'Ł',BNB:'🟡',USDC:'🔵'};
// «Інші способи оплати»: переказ на адресу гри в інших мережах (як у конкурентів; 08.11, рішення Влада) — список мереж зі шапки магазину
// «Інші способи оплати»: спершу монета, мережа дрібно (08.11, рішення Влада: як у конкурентів — гравець має бачити, ЩО саме надсилати)
const OTH_NET=[['usdt_trc20','<i class="nb nb-usdt">₮</i>','USDT','TRON (TRC20)'],['usdt_bep20','<i class="nb nb-usdt">₮</i>','USDT','BSC (BEP20)'],['trx','<i class="nb nb-trx">T</i>','TRX','TRON'],['sol','<i class="nb nb-sol">S</i>','SOL','Solana']];
const netName=n=>{const x=OTH_NET.find(y=>y[0]===n);return x?x[2]+' · '+x[3]:n};
// «Інші способи оплати» під кнопками товару (08.11, рішення Влада: три кнопки в рядок, як у першому варіанті): мережі для переказу й гаманець TON
function shopOther(k){
 const it=shopData.items.find(x=>x.k===k);if(!it)return;const on=shopData.nets||[],w=tcUI&&tcUI.account;
 const h=`<div class="big">🪙</div><h3>${T('shop_other_t')}</h3><p class="hint" style="text-align:center">${T('shop_i_'+k)} · $${it.usd.toFixed(2)}${it.pool?' · '+T('shop_pool_add',{x:Math.max(1,Math.round(it.pool.crypto))}):''}</p>
  <div class="othl"><button class="btn oth" data-pbal="1"${(shopData.bal||0)>=it.usd?'':' disabled'}>💰<span><b>${T('shop_bal_t')}</b><small>${T('shop_bal_have',{b:(shopData.bal||0).toFixed(2)})}</small></span><em></em></button>${OTH_NET.map(([n,ic,c,nt])=>{const mn=(shopData.mins||{})[n]||0,low=mn&&it.usd<mn&&!V.isAdmin,ok=on.includes(n)&&!low;return `<button class="btn oth" data-pm="${n}"${ok?'':' disabled'}>${ic}<span><b>${c}</b><small>${T('net_w')} ${nt}</small></span><em>${!on.includes(n)?T('shop_soon_s'):mn?T('from_usd',{x:mn}):''}</em></button>`}).join('')}</div>
  <p class="hint">${on.length?T('shop_oth_hint'):T('shop_oth_soon')}</p>
  <div class="pmw"><span>${T('shop_wallet_t')}</span><button class="btn" id="pmW">${w?shortAddr(w.address)+' ▾':T('shop_wallet_conn')}</button></div>`;
 modal(h,null,null,()=>{
  $('pmW').onclick=async()=>{try{const ui=await loadTC();if(ui.account){await ui.disconnect()}await tcWallet()}catch(e){}queue.shift();showModal();shopOther(k)};
  document.querySelectorAll('#mbox [data-pm]').forEach(b=>b.onclick=()=>{if(b.disabled)return;queue.shift();showModal();shopBuy(k,'net',b.dataset.pm)});
  document.querySelectorAll('#mbox [data-pbal]').forEach(b=>b.onclick=()=>{if(b.disabled)return;queue.shift();showModal();shopBal(k)});
 },'oth');
}
let balBusy=false;
function shopBal(k){ // 22.11 (Влад): оплата з балансу виводу — сервер списує й видає товар одразу (purchase_bal)
 const it=shopData&&shopData.items.find(x=>x.k===k);if(!it)return;const b=shopData.bal||0;
 if(b<it.usd){toast(ERR.bal_low||T('shop_fail'));return}
 const key='b'+Date.now().toString(36)+Math.random().toString(36).slice(2,10),usd=it.usd; // один ключ на підтвердження: повтор запиту не спише вдруге
 modal(`<div class="big">💰</div><h3>${T('shop_i_'+k)}</h3><p>${T('shop_bal_q',{x:usd.toFixed(2),b:(Math.round((b-usd)*100)/100).toFixed(2)})}</p>`,T('shop_bal_go'),()=>{balPay(k,usd,key)},null,'shbal')}
async function balPay(item,usd,key){
 if(balBusy)return;balBusy=true;
 try{const r=await api('shopBuy',{item,m:'bal',usd,key});toast(T('shop_ok_t'));if(shopData)shopData.bal=r.out.bal;wdChip(r.out.bal);wdData=null;shopPaid()}
 catch(e){toast(errT(e));wdData=null;try{shopReload()}catch(_){}setTimeout(sync,500)} // могло пройти до помилки мережі — оновлюємо магазин і баланс
 finally{balBusy=false}
}
// 19.12 (Влад: «оплату з балансу й інші варіанти, як у всіх товарах»): вибір оплати для товару, що продається поза магазином (Королівський мішок)
// 23.12 (Влад: «вибирати, що саме переплавляти, як в кузні»): Казан Санти — вибір вільних прадавніх (як додаткові у Кузні: без самоцвітів, зірок, перековок, замка)
function kzPick(need,cb){
 const L=G.inv.filter(i=>i.r===5&&!i.cl&&!(i.gm&&i.gm.length)&&!i.lk&&!i.sr&&!i.rr).sort((a,b)=>itemVal(a)-itemVal(b));if(!L.length){toast(T('santa_kz_none'));return}
 let sel=[];const btn=()=>{const b=$('mok');if(b){b.textContent=sel.length<need?T('santa_kz_need',{n:need-sel.length}):T('santa_kz_ok');b.classList.toggle('dim',sel.length!==need)}const t=$('kzN');if(t)t.textContent=T('santa_kz_pt',{a:sel.length,b:need})};
 const paint=()=>{document.querySelectorAll('#mbox [data-kzp]').forEach(e=>{const on=sel.includes(+e.dataset.kzp);e.classList.toggle('on',on);const i=e.querySelector('i');if(on&&!i)e.insertAdjacentHTML('beforeend','<i>🔥</i>');else if(!on&&i)i.remove()});btn()};
 modalOver(()=>modal(`<h3 id="kzN">${T('santa_kz_pt',{a:0,b:need})}</h3><p class="hint">${T('santa_kz_ph')}</p><div class="row"><button class="btn" id="kzFill">${T('ast_ex_fill',{n:Math.min(need,L.length)}).replace(/ ?(до|up to|до) ?100%/,'')}</button><button class="btn" id="kzClr">${T('ast_ex_clr')}</button></div><div class="anvil">${L.map(it=>`<div class="apick" data-kzp="${it.id}"><div class="atile" style="border-color:${RAR[5].c}">${gearArt(it.slot,it.r,it.nm)}<b>${fmt(itemVal(it))}</b></div><small>${T('lvl',{n:it.il})}</small></div>`).join('')}</div>`,T('santa_kz_need',{n:need}),()=>{if(sel.length!==need){toast(T('santa_kz_need',{n:need-sel.length}));return false}cb(sel)},()=>{
  document.querySelectorAll('#mbox [data-kzp]').forEach(e=>e.onclick=()=>{const id=+e.dataset.kzp;if(sel.includes(id))sel=sel.filter(x=>x!==id);else if(sel.length<need)sel=[...sel,id];else{toast(T('santa_kz_full',{n:need}));return}haptic('light');paint()});
  $('kzFill').onclick=()=>{sel=L.slice(0,need).map(i=>i.id);paint()};$('kzClr').onclick=()=>{sel=[];paint()};btn()}));
}
async function shopPick(k,top){
 if(top&&queue.length){queue.shift();showModal()} // 19.12: з вікна події — закрити його, щоб вибір оплати й далі мережі/баланс не ставали в чергу за ним
 try{if(!shopData||!shopData.items.find(x=>x.k===k))shopData=(await api('shopInfo',{ton:1})).out}catch(e){toast(errT(e));return}
 const it=shopData.items.find(x=>x.k===k);if(!it){toast(errT(new Error('bad_item')));return}if(it.left===0){toast(errT(new Error('shop_once')));return}
 modal(`<div class="big">👑</div><h3>${T('shop_i_'+k)}</h3><div class="nbbuy sqbuy"><button class="btn pri nbmain" data-pk="stars">⭐ ${it.stars} Stars</button><div class="nbpay"><button class="btn" data-pk="usdt">💵 ${it.usd.toFixed(2)} USDT</button><button class="btn" data-pk="gram">💎 ${it.gram?it.gram+' ':''}GRAM</button><button class="btn" data-pk="other">🪙 ${T('nb_other')}</button></div></div>`,null,null,()=>{
  document.querySelectorAll('#mbox [data-pk]').forEach(b=>b.onclick=()=>{const m=b.dataset.pk;queue.shift();showModal();if(m==='other'){shopOther(k);return}
   let seen=false;try{seen=localStorage.getItem('gtUsdtHint')==='1'}catch(e){}
   if(m==='usdt'&&!seen)modal(`<div class="big">💵</div><h3>${T('usdt_hint_t')}</h3><p class="hint">${T('usdt_hint')}</p>`,T('usdt_hint_ok'),()=>{try{localStorage.setItem('gtUsdtHint','1')}catch(e){}setTimeout(()=>shopBuy(k,m),50)});else shopBuy(k,m)})},'pk');
}
async function shopBuy(item,m,asset){
 if(busy)return;
 try{
  if(m==='stars'){
   const r=await api('shopBuy',{item,m});const w=tg();
   if(!w||!w.openInvoice){window.open(r.out.link,'_blank','noopener');return}
   w.openInvoice(r.out.link,st=>{if(st==='paid'){toast(T('shop_ok_t'));shopPaid();setTimeout(sync,3000)}else if(st==='failed')toast(T('shop_fail'));else if(st==='cancelled')toast(T('shop_cancel'))});
   return;
  }
  if(m==='net'){const r=await api('shopBuy',{item,m,asset});netInvoice(r.out);return}
  if(m==='cpay'){const r=await api('shopBuy',{item,m,asset});const w=tg();if(w&&w.openTelegramLink)w.openTelegramLink(r.out.link);else window.open(r.out.link,'_blank','noopener');toast(T('shop_wait_cp'));shopWatch(r.out.id,0);return}
  const addr=await tcWallet();if(!addr){toast(errT(new Error('no_wallet')));return}
  const r=await api('shopBuy',{item,m,wallet:addr});
  try{await tcUI.sendTransaction(r.out.tx)}catch(e){toast(T('shop_cancel'));return}
  api('shopClaim',{id:r.out.id,ton:1}).then(x=>{if(x.out.n){toast(T('shop_ok_t'));shopPaid()}else{toast(T('op_claimed'));shopData=x.out;dirty.shop=1;flush()}}).catch(()=>{});shopWatch(r.out.id,0);
 }catch(e){toast(errT(e))}
}
function shopWatch(id,n){ // перевіряємо блокчейн кожні 6 с до 3 хв; далі зарахує sync
 clearTimeout(shopPoll);
 shopPoll=setTimeout(()=>api('shopCheck',{id}).then(r=>{if(r.out.status==='paid'){toast(T('shop_ok_t'));shopPaid()}else if(n<30)shopWatch(id,n+1);else modal(`<div class="big">⏳</div><p>${T('shop_pending')}</p>`,'OK')}).catch(()=>{if(n<30)shopWatch(id,n+1)}),6000);
}
// рахунок на переказ: мережа, адреса, точна сума, таймер; перевіряємо самі кожні 15 с, «Я сплатив» — одразу
let netIv=0;
function netInvoice(o){
 const nt=OTH_NET.find(x=>x[0]===o.net)||[0,'🪙',o.coin,o.net];
 const h=`<div class="big">🧾</div><h3>${T('net_t')}</h3>
  ${o.usd?`<div class="netb netu"><span>${T('net_usd')}</span><b>$${Number(o.usd).toFixed(2)}</b></div>`:''}
  <div class="netb"><span>${T('net_coin')}</span><b class="nbc">${nt[1]} ${o.coin}</b></div>
  <div class="netb"><span>${T('net_net')}</span><b>${esc(nt[3])}</b></div>
  <div class="netb"><span>${T('net_addr')}</span><code id="nAd">${esc(o.address)}</code><button class="btn" id="nAdC">📋</button></div>
  <div class="netb"><span>${T('net_sum')}</span><code id="nSu">${esc(o.amount)} ${o.coin}</code><button class="btn" id="nSuC">📋</button></div>
  <p class="netw">⚠️ ${T('net_only2',{c:o.coin,n:esc(nt[3])})}</p><p class="hint" style="text-align:center">${T('net_exact')}</p><p class="hint" style="text-align:center"><b id="nTm"></b></p>
  <div class="row"><button class="btn pri" id="nPaid">${T('net_paid')}</button></div>`;
 const stop=()=>{clearInterval(netIv);netIv=0};
 const chk=(manual)=>api('shopCheck',{id:o.id}).then(r=>{if(r.out.status==='paid'){stop();queue.shift();showModal();toast(T('shop_ok_t'));shopPaid()}else if(manual)toast(T('net_wait'))}).catch(e=>manual&&toast(errT(e)));
 modal(h,null,null,()=>{
  $('nAdC').onclick=()=>copyText(o.address);$('nSuC').onclick=()=>copyText(String(o.amount));$('nPaid').onclick=()=>{stop();queue.shift();showModal();api('shopClaim',{id:o.id,ton:1}).then(r=>{const x=r.out;if(x.n){toast(T('shop_ok_t'));shopPaid()}else{toast(T('op_claimed'));shopData=x;dirty.shop=1;flush()}}).catch(e=>toast(errT(e)))};
  stop();let n=0;const tick=()=>{const e=$('nTm');if(!e){stop();return}const l=Math.max(0,o.until-Date.now()),m=Math.floor(l/6e4),s2=Math.floor(l%6e4/1e3);e.textContent=T('net_left',{t:m+':'+String(s2).padStart(2,'0')});if(l<=0){stop();e.textContent=T('net_over')}else if(++n%15===0)chk(false)};tick();netIv=setInterval(tick,1000);
 },'net');
}
let opsT=0;
const OPS_ST={new:['🕓','op_new'],wait:['⏳','op_wait'],paid:['✅','op_paid'],refunded:['↩️','op_ref'],expired:['⌛','op_exp'],late:['⚠️','op_late']};
const opM=o=>o.m==='stars'?'⭐ Stars':o.m==='gram'?'💎 GRAM':o.m==='usdt'?'💵 USDT · TON':o.m==='net'?netName(o.net):o.m==='bal'?'💰 '+T('shop_bal_t'):o.m;
function opsHtml(ops){
 return `<div class="card"><h4>🧾 ${T('ops_t')}</h4><div class="ops">${ops.map(o=>{const st=OPS_ST[o.st]||['•',o.st];return `<div class="op op-${o.st}"><div><b>${T('shop_i_'+o.item)}</b><small>${esc(opM(o))} · $${o.usd.toFixed(2)} · ${dt(o.at)}</small></div><span>${st[0]} ${T(st[1])}</span>${o.st==='new'&&o.address?`<button class="btn" data-reop="${o.id}">${T('op_open')}</button>`:''}</div>`}).join('')}</div>
  ${ops.some(o=>o.st==='late')?`<p class="hint">${T('op_late_h')}</p>`:''}</div>`;
}
function renameAsk(){
 modal(`<div class="big">✏️</div><h3>${T('rename_t')}</h3><p class="hint">${T('rename_hint')}</p><input id="rnIn" maxlength="16" value="${esc0(G.nick||'')}" style="width:100%">`,T('save'),()=>{const v=($('rnIn').value||'').trim();if(v.length<2){toast(errT(new Error('bad_name')));return false}act('rename',{name:v},r=>{toast(T('rename_done',{n:esc(r.out.nick)}));shopReload()})});
}
function adminHtml(){
 const A=adminData;if(!A)return `<div class="card"><h4>🛠️ ${T('admin')}</h4><p class="hint">${T('loading')}</p></div>`;
 const mx=Math.max(1,...A.days.map(d=>d.n));
 return `<div class="card admin"><h4>🛠️ ${T('admin')}</h4><div class="arenah">
  <div><b>${A.total}</b><span>${T('a_total')}</span></div><div><b>${A.new24}</b><span>${T('a_new24')}</span></div><div><b>${A.act24}</b><span>${T('a_act24')}</span></div>
  <div><b>${A.act1h}</b><span>${T('a_act1h')}</span></div><div><b>${A.act7}</b><span>${T('a_act7')}</span></div><div><b>${A.byRef}</b><span>${T('a_ref')}</span></div></div>
  <p class="hint">${T('a_more',{c:A.clans,f:A.fights})} · ${Object.entries(A.langs).map(([k,v])=>k+' '+v).join(', ')}</p>
  <div class="bars">${A.days.map(d=>`<div title="${d.d}: ${d.n}"><i style="height:${Math.round(d.n/mx*100)}%"></i><b>${d.n||''}</b><span>${d.d.slice(0,2)}</span></div>`).join('')}</div>
  <p class="hint" style="text-align:center;margin-top:2px">${T('a_days')}</p>
  <div class="rank">${A.top.map((t,i)=>`<div><b>${i+1}</b><span>${esc(t.name)}</span><i>${T('stage',{n:t.stage})}</i></div>`).join('')}</div></div>`;
}
// ---------- клан ----------
let clgRows=null,clgMore=false,clgBusy=false,clgAt=0,clgErr=0,clgCid=0; // 06.12 (Влад «А»): журнал клану за 7 днів
function clgLoad(more,usr){if(clgBusy||!clanData||!clanData.clan)return;clgBusy=true;const f=clogF,cid=clanData.clan.id,LF={gold:['give'],ash:['giveash','rating'],keys:['craft','kbuy','take','givekey','keygift'],bld:['build','proj','giveres','relic'],ppl:['igive','join','leave','kick','accept','apply','reject','role','create','settings','tg','desc','mute']},ks=f==='all'?[]:LF[f]||[],before=more&&clgRows&&clgRows.length?clgRows[clgRows.length-1].id:0;
 chatApi('clanLogGet',{ks,before}).then(o=>{if(f!==clogF)return;const rw=(o&&Array.isArray(o.rows))?o.rows:[];clgRows=more&&clgCid===cid?(clgRows||[]).concat(rw):rw;clgCid=cid;clgMore=!!(o&&o.more);clgAt=Date.now();clgErr=0}).catch(()=>{clgErr=Date.now()}).finally(()=>{clgBusy=false;if(usr)clanAns();dirty.clan=1;flush()})}
const RK_TTL=216e5;let RKM={};try{RKM=JSON.parse(localStorage.getItem('gt_rk')||'{}')||{}}catch(e){RKM={}} // 07.12 (Влад «А»): ключ запиту передачі ключів — повтор того самого (обрив мережі) сервер не виконує вдруге
function rkSave(){try{localStorage.setItem('gt_rk',JSON.stringify(RKM))}catch(e){}} // критики 07.12: переживає перезапуск гри після обриву; живе до успіху, але не довше 6 год (сервер пам'ятає 3 дні, особисті ключі — 7 год; критик F: довше — пастка для свідомого повтору)
function rkFor(sig){const n=Date.now();for(const k in RKM)if(!RKM[k]||!RKM[k].rk||n-(RKM[k].at||0)>RK_TTL)delete RKM[k];if(!RKM[sig])RKM[sig]={rk:n.toString(36)+Math.random().toString(36).slice(2,10),at:n};rkSave();return RKM[sig].rk}
function rkDone(sig,r){const o=r&&r.out;if(o&&o.dup&&RKM[sig]){RKM[sig].at=Date.now()-RK_TTL+6e4;rkSave();return}delete RKM[sig];rkSave()} // 07.12 (критик C): після «вже виконано» той самий ключ ще 60 с — нетерплячий тап, поки перший запит іде, не виконає вдруге
let clanAt=0,clogF='all';let clanUsrAt=0,clanPtrAt=0,clanPtrUp=0,clanPtrDown=0,clanInpAt=0,clanFocAt=0,clanClkAt=0,clanRefoc=0,clanByUsr=0,clanHoldAt=0,clanHoldT=0,clanAnsAt=0,clanPaintAt=0;
function clanAns(){clanAnsAt=Date.now()} // 07.12 (критик 3): прийшла відповідь на дію гравця (дія, «Показати внески», журнал, Гонка) — малюємо, навіть якщо курсор у полі // 07.12 (Макс): клан не перемальовується сам, поки гравець заповнює поле чи тримає палець на екрані
// 18.12 (Влад: «дуже складно вкласти в казну 10T»): золото рахується трильйонами — поле з множником K/M/B/T, швидкі частки (10/25/50 %/Усе), внесок для Жнив і підсумок «внесеш 💰…» перед кнопкою
let cgU=0,cgX=0,cgV='';const CG_U=['','K','M','B','T','Qa'];
function cgAmt(){if(cgX)return cgX;const v=parseFloat(String(cgV).replace(',','.').replace(/\s/g,''));return v>0?Math.floor(v*1000**cgU+1e-6):0}
function cgBox(){const g=Math.floor(G.gold||0),top=Math.max(1,Math.min(CG_U.length-1,Math.floor(Math.log10(Math.max(1000,g))/3))),zc=V&&V.zh&&V.zh.live&&V.zh.cm,zk=(V&&V.zh&&V.zh.norm&&V.zh.norm.clan&&V.zh.norm.clan[0])||3;
 return `<div class="cgbox"><div class="row" style="align-items:center"><input id="cGive" class="inp" type="text" inputmode="decimal" autocomplete="off" placeholder="${T('amount')}" value="${esc(cgX?'':cgV)}"><div class="chips cgu">${CG_U.slice(0,top+1).map((u,i)=>`<button data-cgu="${i}" class="${!cgX&&cgU===i?'act':''}">${u||'×1'}</button>`).join('')}</div></div>
 <div class="chips cgq">${[10,25,50].map(p=>`<button data-cgq="${p}">${p}%</button>`).join('')}<button data-cgq="100">${T('give_all')}</button>${zc&&zc.gold?`<button data-cgz="${zc.gold*zk}">${RIS('zh')}×${zk}</button>`:''}</div>
 <div class="row" style="align-items:center"><span class="cgsum" id="cgSum"></span><button class="btn pri" id="cGiveGo">${T('give')}</button></div></div>`}
function cgShow(){const a=cgAmt(),e=$('cgSum'),b=$('cGiveGo');if(!e)return;e.innerHTML=a>0?`${T('cg_will')} <b style="color:${a>G.gold?'var(--red,#e8455a)':'var(--gold)'}">${RIS('gold')}${fmt(a)}</b>${a>=1000?` <small>(${a.toLocaleString('uk-UA')})</small>`:''}`:`<span class="hint">${T('cg_have',{g:fmt(G.gold||0)})}</span>`;if(b)b.disabled=!(a>=1&&a<=G.gold)}
function cgBind(){const inp=$('cGive');if(!inp)return;
 inp.oninput=()=>{cgV=inp.value;cgX=0;inp.closest('.cgbox').querySelectorAll('[data-cgu]').forEach(x=>x.classList.toggle('act',+x.dataset.cgu===cgU));cgShow()};
 document.querySelectorAll('[data-cgu]').forEach(b=>b.onclick=()=>{cgU=+b.dataset.cgu;if(cgX){cgX=0;cgV=''}inp.value=cgV;document.querySelectorAll('[data-cgu]').forEach(x=>x.classList.toggle('act',x===b));cgShow();inp.focus()});
 const exact=a=>{cgX=Math.max(0,Math.floor(a));cgV='';inp.value='';inp.placeholder=fmt(cgX);document.querySelectorAll('[data-cgu]').forEach(x=>x.classList.remove('act'));cgShow()};
 document.querySelectorAll('[data-cgq]').forEach(b=>b.onclick=()=>exact(G.gold*(+b.dataset.cgq)/100));
 document.querySelectorAll('[data-cgz]').forEach(b=>b.onclick=()=>exact(Math.min(G.gold,+b.dataset.cgz)));
 if(cgX)inp.placeholder=fmt(cgX);cgShow();
 $('cGiveGo').onclick=()=>{const a=cgAmt();if(a<1)return;if(a>G.gold){toast(ERR.no_gold);return}
  const go=()=>{cgX=0;cgV='';clanAct('clanGive',{amt:a})};
  if(a>=G.gold*0.25&&a>=1e6)modal(`<div class="big">🏦</div><p>${T('cg_ask',{g:fmt(a)})}</p><p class="hint">${a.toLocaleString('uk-UA')} · ${T('cg_left',{g:fmt(G.gold-a)})}</p>`,`${T('give')} · 💰${fmt(a)}`,go);else go()}}
function clanHold(el){if(!el.dataset.chold){el.dataset.chold=1;const up=()=>{if(clanPtrDown){clanPtrDown=0;clanPtrUp=Date.now()}};
 el.addEventListener('pointerdown',()=>{clanPtrDown=1;clanPtrAt=Date.now()},true);window.addEventListener('pointerup',up,true);window.addEventListener('pointercancel',up,true);
 el.addEventListener('click',e=>{const t=e.target;if(!(t&&t.closest&&t.closest('input,select,textarea,label,option')))clanUsrAt=Date.now()},true); // будь-який тап поза полями — дія гравця (критик 07.12: «Сховати» внесків — h4)
 ['input','keydown','change','pointerdown','focusin'].forEach(k=>el.addEventListener(k,()=>{clanInpAt=Date.now()},true));el.addEventListener('focusin',()=>{if(!clanRefoc)clanFocAt=Date.now()},true);
 document.addEventListener('click',e=>{const t=e.target;if(!(t&&t.closest&&t.closest('input,select,textarea,label,option')))clanClkAt=Date.now()},true)} // останній тап будь-де (і кнопки вікон підтвердження поза вкладкою); критик 5: відкритий список чи щойно торкнуте поле подовжують утримання
 const n=Date.now(),ae=document.activeElement,on=csub!=='chat'&&clanData&&clanData.clan,
  byU=clanUsrAt>clanPaintAt&&n-clanUsrAt<1e3||clanAnsAt>clanPaintAt&&n-Math.max(clanAnsAt,clanPtrUp)<3e3,
  press=clanPtrDown&&n-clanPtrAt<1e4||n-clanPtrUp<350&&clanUsrAt<clanPtrUp, // палець на екрані або щойно відпущено, а клік ще не прийшов — не міняти кнопку під пальцем
  field=ae&&el.contains(ae)&&/^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName)&&!document.querySelector('.modal.show')&&!(byU&&(clanFocAt<=clanClkAt||ae.tagName!=='SELECT')), // курсор у полі клану — фонове чекає; свіжа дія гравця малюється одразу (критики 3, 5): крім випадку, коли гравець уже після дії відкрив список (не закриваємо його посеред вибору)
  cap=clanHoldAt&&n-clanHoldAt>6e4&&n-clanInpAt>15e3; // фонове оновлення чекає не довше 60 с, і не посеред набору числа
 if(!on||!(press||field)||cap&&!press){clanHoldAt=0;clearTimeout(clanHoldT);clanHoldT=0;clanByUsr=on&&byU&&clanFocAt<=clanClkAt;return false} // курсор, що стояв у полі ще до дії (iOS), не повертаємо; у поле, куди гравець зайшов після дії, — повертаємо
 if(!clanHoldAt)clanHoldAt=n;if(!clanHoldT)clanHoldT=setTimeout(()=>{clanHoldT=0;dirty.clan=1},400);return true}
// 07.12 (Макс): перемальовка вкладки клану без втрати введеного — поля (і порожні), випадні списки, кількість «Взяти» (data-ktq), курсор у кінці.
// Повертає списки, де обраного варіанта вже немає (напр. ключі тиру закінчились), — їх ставимо на «— тир —», а не мовчки на інший варіант.
function clanLost(lost){const t=lost.find(x=>x[0]==='kgT');if(!t)return;const p=$('kgP'),q=$('kgN');if(p)p.value='';if(q)q.value=q.defaultValue;toast(T('kg_tgone',{t:t[1]}))} // 07.12 (критики): обраний тир закінчився — не передаємо мовчки інший
function clanPaint(el,h){clanPaintAt=Date.now();const F='input,textarea,select',kf=x=>x.id||(x.dataset&&x.dataset.ktq?'ktq'+x.dataset.ktq:''),keep={},lost=[],ae=document.activeElement,
  af=ae&&el.contains(ae)&&/^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName)&&!document.querySelector('.modal.show')?kf(ae):'',
  dv=i=>{if(i.tagName!=='SELECT')return i.defaultValue;const o=[...i.options].find(o=>o.defaultSelected)||[...i.options].find(o=>!o.disabled);return o?o.value:''};
 el.querySelectorAll(F).forEach(i=>{const k=kf(i);if(k&&i.value!==dv(i))keep[k]=i.value}); // лише те, що гравець змінив, — решта береться свіжою з сервера
 el.innerHTML=h;
 el.querySelectorAll(F).forEach(i=>{const k=kf(i);if(!k||!(k in keep))return;if(i.tagName==='SELECT'&&![...i.options].some(o=>o.value===keep[k]&&(!o.disabled||keep[k]===''))){lost.push([k,keep[k]]);if([...i.options].some(o=>o.value===''))i.value='';return}i.value=keep[k]});
 if(af&&!clanByUsr){const x=[...el.querySelectorAll(F)].find(i=>kf(i)===af);if(x)try{clanRefoc=1;x.focus({preventScroll:true});clanRefoc=0;if(x.tagName!=='SELECT'){const v=x.value;x.value='';x.value=v}}catch(e){clanRefoc=0}} // курсор — у кінець (у числових полях setSelectionRange не працює)
 return lost}
let csub='castle',clanData=null,clanBusy=false,craftT=1,kbT=0,clanModeSel=null,resK='m0',cfLast='',clogOpen=false,chFrom=''; // 27.11 (Влад «А»): 5 вкладок клану — Замок (із Залою реліквій) першою; cfLast — остання з «Битв» (race / cyc)
// 27.11 (Влад «А», «7»): Зала реліквій — 7 однакових постаментів; реліквії клану стають по черзі від середини (кожна — з нової активності, перша — артефакт Циклопа для топ-5 гонки)
const RELK=['head','helm','armor','club','stone','seal','sting','claw','shell','eye','heart','twkey'],RELX=[9.6,22.2,35.2,49.9,65,78,90.9],RELY=[65.5,65.5,65.3,64.9,65.5,65.3,65.5],RELS=[3,2,4,1,5,0,6];
function relOf(C){const R0=C&&C.clan&&C.clan.relics,seen=new Set();return (Array.isArray(R0)?R0:[]).filter(r=>r&&RELK.includes(r.k)&&!seen.has(r.k)&&seen.add(r.k)).slice(0,7)} // формат від сервера: [{k,src,wk,p,at,gold,xp}] у порядку здобуття; інше ігноруємо, щоб не впав екран клану
function zalaH(C){const R=relOf(C),sm=k=>R.reduce((a,r)=>a+Math.max(0,+r[k]||0),0),g=sm('gold'),x=sm('xp'),sc=sm('sc'),as=sm('ast');
 return `<div class="card zala"><h4>🏛️ ${T('zala_t')}</h4><div class="zala-v"><img class="zala-bg" src="assets/clan/zala.jpg?v=2" alt="" decoding="async">${R.map((r,i)=>{const s=RELS[i];return `<img class="zrel" data-zr="${r.k}" style="left:${RELX[s]}%;top:${(RELY[s]-26.3).toFixed(1)}%" src="assets/relic/${r.k}.webp?v=1" alt="${esc(T('rel_'+r.k))}" decoding="async">`}).join('')}</div>${g||x||sc||as?`<p class="zala-b">✨ ${T('zala_bon_t')} ${[g||x?T('zala_bon',{g,x}):'',sc||as?T('zala_bon_c',{s:sc,a:as}):''].filter(Boolean).join('; ')}.</p>`:''}<p class="hint zala-h">${R.length?T('zala_have',{n:R.length})+' ':''}${T('zala_h')}</p></div>`}
// 27.11 (Влад): тап по реліквії — що дає, коли отримана й за що
function relWin(r){const n=v=>Math.max(0,+v||0),g=n(r.gold),x=n(r.xp),sc=n(r.sc),as=n(r.ast),d=r.at?new Date(r.at):null,z=v=>String(v).padStart(2,'0'),ok=d&&!isNaN(d),wk=/^\d{4}-\d\d-\d\d$/.test(String(r.wk||''))?raceWk(r.wk):'';
 const giv=[g||x?T('rel_give',{g,x}):'',sc||as?T('rel_give_c',{s:sc,a:as}):'',r.src==='tw'&&r.p>=1&&r.p<=5?T('rel_give_k',{k:6-r.p}):''].filter(Boolean),why=r.src==='tw'?T('rel_for_tw',{p:esc(String(r.p||'?')),w:wk}):r.src==='cyc'?T('rel_for_cyc',{p:esc(String(r.p||'?')),w:wk}):r.src==='sco'?T('rel_for_sco',{p:esc(String(r.p||'?')),w:wk}):r.src==='castle'?T('rel_for_castle'):'';
 modal(`<div class="relw"><img src="assets/relic/${r.k}.webp?v=1" alt=""><h3>${T('rel_'+r.k)}</h3>`+(giv.length?giv.map(t=>`<p class="relg">✨ ${t}</p>`).join(''):`<p>${T('rel_trophy')}</p>`)+(why?`<p>🏆 ${why}</p>`:'')+(ok?`<p class="hint">📅 ${T('rel_when',{d:z(d.getDate())+'.'+z(d.getMonth()+1)+'.'+d.getFullYear()})}</p>`:'')+'</div>','OK',null,null,'relic')}
function fightIn(){return csub==='race'||csub==='cyc'}
function fightGo(){return (cfLast==='cyc'&&V&&V.cyc)?'cyc':'race'} // критик 27.11: за замовчуванням Гонка — Циклоп опитує сервер раз на 8 с, тож лише тим, хто сам його відкрив
const roleT=r=>T('role_'+r),RANK_IC={leader:'👑',officer:'🔥',knight:'🛡️',bearer:'⚱️',soul:'🕯️'},rankK=m=>!m?'bearer':m.role!=='member'?m.role:(m.ja&&Date.now()-m.ja<3*864e5?'soul':'bearer'),rankT=m=>RANK_IC[rankK(m)]+' '+T('role_'+rankK(m)); // 27.11 (Влад): звання — Блукаюча душа (перші 3 дні) → Носій Попелу → Лицар Попелу → Магістр (офіцер) → Владика
// 15.11 (Влад): хто з клану зараз у грі — останній запит до сервера не пізніше 3 хв тому (гра шле синхронізацію щохвилини)
const isOn=s=>!!s&&Date.now()-new Date(s)<180e3;
function seenTxt(s){if(!s)return '—';const m=Math.round((Date.now()-new Date(s))/60000);return isOn(s)?'🟢 '+T('m_on'):m<5?T('ago_m',{n:Math.max(1,m)}):m<60?T('ago_m',{n:m}):m<1440?T('ago_h',{n:Math.round(m/60)}):T('ago_d',{n:Math.round(m/1440)})}
setInterval(()=>{if(document.visibilityState==='visible'&&liveFn[tab])liveFn[tab]();if(tab==='clan'&&csub==='chat'&&$('chatRoot')&&!CH.t&&!CH.busy)chPoll(1)},5e3); // 13.11: живі вікна — див. live(); перемальовка лише при змінах
function clanDescWin(C){const CL=C.clan;modal(`<h3>📜 ${T('clan_desc_t')}</h3><textarea id="cDescW" class="inp cdta" maxlength="200" rows="5" placeholder="${T('clan_desc_ph')}">${esc0(CL.desc||'')}</textarea><div class="cdcnt"><span class="hint">${T('clan_desc_hint')} ${T('clan_desc_lines')}</span><b id="cDescN">${(CL.desc||'').length}/200</b></div>`,T('save'),()=>{const v=$('cDescW').value.trim();
  if(v.replace(/\n{2,}/g,'\n').split('\n').length>4){toast(T('clan_desc_lines'));return false}if(v===(CL.desc||'')){return true}
  clanAct('clanSettings',{desc:v},()=>{toast(T(v?'clan_desc_ok':'clan_desc_rm'));haptic('medium');if(queue[0]&&queue[0].tag==='cdesc'){queue.shift();showModal()}});return false},()=>{const t=$('cDescW');t.oninput=()=>{$('cDescN').textContent=t.value.length+'/200'};setTimeout(()=>t.focus(),50)},'cdesc')} // 14.11 (критик D): вікно лишається відкритим при помилці — текст не губиться
function clanAct(a,args,cb){return act(a,args,r=>{if(r.out&&(!r.out.dup||r.out.clan!==undefined))clanData=r.out; /* 07.12 (критик D): повтор без даних клану ({dup:1}) не затирає clanData */dirty.clan=1;profData=null;if(cb)cb(r)})}
// ───────── 14.11 (Влад «А»): чат клану ─────────
// Опитування окремим запитом (chatApi — без перерахунку екрана й без зсуву звичайної синхронізації): раз на 3 с, поки в чаті жваво, інакше раз на 8 с.
var chatU=0;const CH={clan:0,msgs:[],sys:[],pin:null,after:0,since:0,logAfter:0,typing:[],online:0,mem:[],me:0,role:'',mute:0,reply:null,busy:0,t:null,last:0,mine:0,first:1,bottom:1,reacts:['👍','🔥','😂','😮','🙏','❤️']};
const CHQ=['chq_dng','chq_keys','chq_help','chq_hi'];
async function chatApi(action,args){const body={action,args:args||{},fp:devFp(),ss:{i:SS.i,v:MYV||0,t:SS.t,a:SS.a}};const headers={'content-type':'application/json'};const w=tg();if(w)body.initData=w.initData;else if(DEV){body.dev=DEV.user;headers['x-dev-key']=DEV.key}
 let r;try{r=await fetch(API,{method:'POST',headers,body:JSON.stringify(body)})}catch(e){throw new Error('net')}const j=await r.json().catch(()=>({ok:false,err:'bad'}));if(!j.ok)throw new Error(j.err||'err');return j.out}
// 14.11 (Влад: «незручно читати») — чат клану на весь екран: шапка з «назад», назвою клану й онлайном; системна «Назад» Telegram теж закриває
function chShell(){const cn=(clanData&&clanData.clan&&clanData.clan.name)||'';return `<div id="chatRoot" class="chat full"><div class="chhead"><button class="chb chback" id="chBack" aria-label="back">←</button><div class="chht"><b>💬 ${esc(cn)}</b><span id="chOn"></span></div></div>${wcTabs('clan')}<div class="chtop"><span class="sub">${T('chat_hint')}</span></div><div id="chPin"></div><div class="chwrap"><div id="chFeed" class="chfeed"><p class="hint" style="text-align:center">${T('loading')}</p></div><button id="chDown" class="chdown" style="display:none">↓</button></div><div id="chTyping" class="chtyping"></div><div id="chReply"></div>
 <div class="chqp">${CHQ.map(k=>`<button data-chq="${k}">${T(k)}</button>`).join('')}</div><div class="chin" id="chIn"><button class="chb" id="chMem" title="${T('ch_mem')}">👥</button><button class="chb" id="chItem" title="${T('ch_item')}">🎒</button><textarea id="chText" rows="1" maxlength="300" placeholder="${T('ch_ph')}"></textarea><button class="chb chsend" id="chSend">➤</button></div></div>`}
function chExit(){if(csub!=='chat')return;csub=chFrom||'castle';dirty.clan=1;showPane()} // 27.11: із чату — туди, звідки прийшов
function chFull(on){document.body.classList.toggle('chfull',!!on);try{const b=tg()&&tg().BackButton;if(b){if(on){b.onClick(chExit);b.show()}else{b.offClick(chExit);b.hide()}}}catch(e){}}
function chStop(){clearTimeout(CH.t);CH.t=null;if(document.body.classList.contains('chfull'))chFull(0)}
function chMount(C){if(CH.clan!==C.clan.id){Object.assign(CH,{clan:C.clan.id,msgs:[],sys:[],pin:null,after:0,since:0,logAfter:0,first:1,reply:null,bottom:1})}
 const F=$('chFeed'),fit=()=>{if(!document.body.contains(F))return;const r=F.getBoundingClientRect(),vh=(tg()&&tg().viewportHeight)||innerHeight;const R=$('chatRoot');if(R&&R.classList.contains('full')){R.style.height=vh+'px';F.style.height='';return}F.style.height=Math.max(180,vh-r.top-176)+'px'};fit();CH.fit=fit;chFull(1);if($('chBack'))$('chBack').onclick=chExit;if($('chatRoot'))wcTabsBind($('chatRoot'));
 if(!CH.fitOn){CH.fitOn=1;addEventListener('resize',()=>CH.fit&&CH.fit());try{const w=tg();if(w&&w.onEvent)w.onEvent('viewportChanged',()=>CH.fit&&CH.fit())}catch(e){}}
 F.onscroll=()=>{CH.bottom=F.scrollHeight-F.scrollTop-F.clientHeight<40;$('chDown').style.display=CH.bottom?'none':'';if(F.scrollTop<30&&CH.msgs.length>=60&&!CH.old)chOlder()};
 $('chDown').onclick=()=>{F.scrollTop=F.scrollHeight};
 const ta=$('chText');let tyAt=0;if(CH.draft)ta.value=CH.draft;ta.onfocus=()=>setTimeout(()=>{fit();if(CH.bottom)F.scrollTop=F.scrollHeight},300);ta.oninput=()=>{CH.draft=ta.value;ta.style.height='auto';ta.style.height=Math.min(110,ta.scrollHeight)+'px';if(Date.now()-tyAt>4000&&ta.value.trim()){tyAt=Date.now();chatApi('clanTyping').catch(()=>{})}};
 ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!('ontouchstart' in window)){e.preventDefault();chSend()}};
 $('chSend').onclick=()=>chSend();$('chItem').onclick=chPickItem;$('chMem').onclick=chPickMem;
 $('chatRoot').querySelectorAll('[data-chq]').forEach(b=>b.onclick=()=>chSend(T(b.dataset.chq)));
 // затиснути повідомлення — меню; тап по аватарці — @згадка
 let pt=null;F.onpointerdown=e=>{const m=e.target.closest('[data-mid]');if(!m||e.target.closest('[data-rx],[data-av],[data-rq]'))return;clearTimeout(pt);pt=setTimeout(()=>{haptic('medium');CH.menuAt=Date.now();chMenu(+m.dataset.mid)},450)};
 F.onpointerup=F.onpointerleave=F.onpointercancel=()=>clearTimeout(pt);F.addEventListener('scroll',()=>clearTimeout(pt),{passive:true});
 F.oncontextmenu=e=>{const m=e.target.closest('[data-mid]');if(m){e.preventDefault();if(Date.now()-(CH.menuAt||0)>900)chMenu(+m.dataset.mid)}};
 F.onclick=e=>{const rx=e.target.closest('[data-rx]');if(rx){chReact(+rx.dataset.rx,rx.dataset.e);return}const pc=e.target.closest('[data-pc]');if(pc&&Date.now()-(CH.menuAt||0)>900){openCard({p:+pc.dataset.pc});return}const av=e.target.closest('[data-av]');if(av){chMention(av.dataset.av,+av.dataset.ap);return}const rq=e.target.closest('[data-rq]');if(rq){chJump(+rq.dataset.rq);return}const ci=e.target.closest('[data-ci]');if(ci&&Date.now()-(CH.menuAt||0)>900){const m=CH.msgs.find(x=>x.id===+ci.dataset.ci);if(m&&m.item)itemCard(m.item,m.pid===CH.me?'':m.name)}};
 chPaint();chPoll(1)}
function chMention(n,pid){const ta=$('chText');if(!ta)return;if(pid){CH.to=CH.to||{};CH.to[pid]=n} // 20.11 (гравець): згадка саме цього гравця, навіть якщо ніки збігаються
ta.value=(ta.value&&!/\s$/.test(ta.value)?ta.value+' ':ta.value)+'@'+n+' ';ta.focus()}
function chJump(id){const el=document.querySelector(`[data-mid="${id}"]`);if(el){el.scrollIntoView({block:'center'});el.classList.add('chflash');setTimeout(()=>el.classList.remove('chflash'),1200)}}
async function chPoll(now){chStop();if(tab!=='clan'||csub!=='chat'||!$('chatRoot'))return;
 if(document.visibilityState==='visible'&&!CH.busy){CH.busy=1;try{const full=CH.first||Date.now()-(CH.memAt||0)>30e3;const o=await chatApi('clanChat',{after:CH.after,since:CH.since,logAfter:CH.logAfter,mark:CH.bottom?1:0,read:CH.bottom?CH.after:0,full:full?1:0});if(full)CH.memAt=Date.now();chMerge(o);if(CH.bottom)chatU=0}catch(e){if(e.message==='clan_none'&&Date.now()-(CH.noneAt||0)>30e3){CH.noneAt=Date.now();clanData=null;dirty.clan=1;flush();return}}finally{CH.busy=0}}
 const lively=Date.now()-CH.last<90e3||Date.now()-CH.mine<60e3||CH.typing.length;CH.t=setTimeout(()=>chPoll(),lively?3000:8000)}
async function chOlder(){CH.old=1;try{const o=await chatApi('clanChat',{before:CH.msgs[0].id});const F=$('chFeed'),h0=F.scrollHeight;CH.msgs=[...(o.msgs||[]),...CH.msgs];chPaint(1);F.scrollTop=F.scrollHeight-h0;if((o.msgs||[]).length>=60)CH.old=0}catch(e){CH.old=0}}
function chMerge(o){if(!o)return;CH.me=o.me;CH.role=o.role;CH.mute=o.mute||0;CH.pin=o.pin;CH.typing=o.typing||[];CH.online=o.online||0;if(o.mem)CH.mem=o.mem;if(o.reacts)CH.reacts=o.reacts;
 const ix=new Map(CH.msgs.map((m,i)=>[m.id,i]));let add=0;
 for(const m of o.msgs||[]){if(ix.has(m.id))CH.msgs[ix.get(m.id)]=m;else{CH.msgs.push(m);add++;if(m.pid!==CH.me)CH.last=Date.now()}if(m.id>CH.after)CH.after=m.id}
 for(const x of o.sys||[]){if(!CH.sys.some(y=>y.id===x.id))CH.sys.push(x);if(x.id>CH.logAfter)CH.logAfter=x.id}
 CH.since=o.now;const wasFirst=CH.first;CH.first=0;if(add||wasFirst||o.msgs&&o.msgs.length||(o.sys||[]).length)chPaint(wasFirst);else chPaintSide()}
const chRole=id=>{const m=CH.mem.find(x=>x.id===id);return m?m.role:''},chPf=id=>{const m=CH.mem.find(x=>x.id===id);return m&&m.pf||null},chCol=r=>r==='leader'?'#f2a33a':r==='officer'?'#7fb2ff':'#c8c0d0';
function chTxt(t){let h=esc(t||'').replace(/\n/g,'<br>');const ns=CH.mem.map(m=>m.name).filter(Boolean).sort((a,b)=>b.length-a.length);
 for(const n of ns){const en=esc(n).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');h=h.replace(new RegExp('@'+en,'g'),`<b class="at">@${esc(n)}</b>`)}return h}
function chItem(it,mid){const st=itemScore?Math.round(powDelta(it)||0):0;return `<div class="chit"${mid?` data-ci="${mid}"`:''} style="--rc:${RAR[it.r].c}">${gearIc(it)}<div><b style="color:${RAR[it.r].c}">${esc(itemName(it))}</b><small>${RAR[it.r].n} · ${T('lvl',{n:it.il})}${it.sr?' · '+'★'.repeat(it.sr):''}${st?` · 💪 ${st>0?'+':'−'}${fmt(Math.abs(st))}`:''}</small></div>${mid?'<i class="chit-i">🔍</i>':''}</div>`}
// 04.12 (косметичне оновлення, «картка речі»): тап по речі в чаті клану — вікно з усіма характеристиками: база з зірками й каменями,
// порівняння з власною надітою річчю того ж слота (▲▼ і Сила), властивості, камені. Лише показ — даних з сервера не треба (знімок речі вже в повідомленні).
const STI={atk:'⚔️',hp:'❤️',def:'🛡️',crit:'🎯'};
function itemCard(it,who){if(!it||!SLOT[it.slot]||!RAR[it.r]||!it.st)return;const f=fullSt(it),eq=G&&G.eq?G.eq[it.slot]:null,fe=eq?fullSt(eq):{},c=RAR[it.r].c;
 const fv=(k,x)=>k==='crit'?(+x).toFixed(1)+'%':fmt(x);
 const rows=['atk','hp','def','crit'].filter(k=>f[k]||fe[k]).map(k=>{const v=f[k]||0,d=v-(fe[k]||0);return `<div class="icr"><span>${STI[k]} ${STATN[k]}</span><b>${fv(k,v)}</b><i class="${d>0?'up':'dn'}">${eq&&Math.abs(d)>0.001?(d>0?'▲':'▼')+fv(k,Math.abs(d)):''}</i></div>`}).join('');
 const pd=Math.round(powDelta(it)||0);
 modal(`<div class="icard" style="--rc:${c}"><div class="ich">${gearIc(it)}<div><b style="color:${c}">${esc(itemName(it))}</b> ${starsOf(it)}<small>${RAR[it.r].n} · ${SLOT[it.slot].n} · ${T('lvl',{n:it.il})}</small>${who?`<small>${T('ic_of',{n:esc(who)})}</small>`:''}</div></div>
  <div class="icst">${rows}</div>${eq?`<p class="hint icvs">${T('ic_vs')}${pd?` · <span class="${pd>0?'up':'dn'}">💪 ${pd>0?'+':'−'}${fmt(Math.abs(pd))}</span>`:''}</p>`:''}
  ${it.af&&it.af.length?`<h5>${T('ic_af')}</h5><div class="icaf">${it.af.map(a=>`<div>${afTxt(a)}</div>`).join('')}</div>`:''}
  ${it.gm&&it.gm.length?`<h5>${T('ic_gm')}</h5><div class="icaf">${it.gm.map(k=>`<div>${gemIc(k)} ${gemName(k)} · ${gemTxt(k,it.il,it)}</div>`).join('')}</div>`:''}</div>`);
}
function chPaintSide(){const on=$('chOn');if(on)on.innerHTML=`<i></i>${T('ch_online',{n:CH.online})}`;const ty=$('chTyping');if(ty)ty.textContent=CH.typing.length?T('ch_typing',{n:CH.typing.slice(0,2).join(', ')}):'';
 const pb=$('chPin');if(pb){const P=CH.pin,lead=CH.role==='leader'||CH.role==='officer';pb.innerHTML=P?`<div class="chpin" data-rq="${P.id}"><span>📌</span><div><b>${T('ch_pinned')} · ${esc(P.name)}</b>${esc(String(P.text||'🎒').slice(0,140))}</div>${lead?`<button id="chUnpin">✕</button>`:''}</div>`:'';
  if(P)pb.querySelector('.chpin').onclick=e=>{if(e.target.id==='chUnpin'){chatApi('clanPin',{id:0}).then(()=>{CH.pin=null;chPaintSide()}).catch(x=>toast(errT(x)));return}chJump(P.id)}}
 const rp=$('chReply');if(rp){const R=CH.reply;rp.innerHTML=R?`<div class="chrep"><div><b>↩️ ${esc(R.name)}</b>${esc(String(R.text||'🎒').slice(0,80))}</div><button id="chRepX">✕</button></div>`:'';if(R)$('chRepX').onclick=()=>{CH.reply=null;chPaintSide()}}
 const ci=$('chIn');if(ci){const mu=CH.mute>0;ci.classList.toggle('muted',mu);$('chText').disabled=mu;document.querySelectorAll('[data-chq],#chItem,#chSend').forEach(b=>b.disabled=mu);$('chText').placeholder=mu?T('ch_muted',{t:Math.ceil(CH.mute/6e4)}):T('ch_ph')}}
function chPaint(force){const F=$('chFeed');if(!F)return;chPaintSide();
 const day=t=>new Date(t).toDateString(),items=[...CH.msgs.map(m=>({t:Date.parse(m.at),m}))].sort((a,b)=>a.t-b.t);
 let h='',pd='',prev=null;
 for(const it of items){const d=day(it.t);if(d!==pd){pd=d;const td=new Date().toDateString(),yd=new Date(Date.now()-864e5).toDateString();h+=`<div class="chday">${d===td?T('today'):d===yd?T('yesterday'):new Date(it.t).toLocaleDateString()}</div>`;prev=null}
  if(it.x){h+=`<div class="chsys">${esc(clogTxt(it.x))}</div>`;prev=null;continue}
  const m=it.m,mine=m.pid===CH.me,r=chRole(m.pid),pf=mine?null:chPf(m.pid),grp=prev&&prev.pid===m.pid&&it.t-prev.t<300e3,tm=(d0=>String(d0.getHours()).padStart(2,'0')+':'+String(d0.getMinutes()).padStart(2,'0'))(new Date(it.t));
  if(m.del){h+=`<div class="chm ${mine?'me':''}"><div class="chbb del">🗑️ ${T('ch_deleted')}</div></div>`;prev={pid:m.pid,t:it.t};continue}
  const rx=Object.entries(m.rx||{}).filter(([,a])=>a&&a.length),men=(m.ment||[]).includes(CH.me);
  h+=`<div class="chm ${mine?'me':''} ${grp?'grp':''}" data-mid="${m.id}">${mine?'':`<div class="chav${pf?' hasp':''}" data-av="${esc0(m.name)}" data-ap="${m.pid}" style="--rc:${chCol(r)}">${grp?'':pf?pAva(pf.av,pf.fr,30):esc(Array.from(m.name||'?')[0]||'?')}</div>`}<div class="chbb ${men?'men':''}">${!mine&&!grp?`<div class="chnm" data-pc="${m.pid}" style="color:${chCol(r)}">${esc(m.name)}${r==='leader'?' <em>👑 '+T('role_leader')+'</em>':r==='officer'?' <em>⭐ '+T('role_officer')+'</em>':''}</div>`:''}${m.reply?`<div class="chq" data-rq="${m.reply.id}"><b>${esc(m.reply.name)}</b>${m.reply.del||(CH.msgs.find(x=>x.id===m.reply.id)||{}).del?`<i>${T('ch_deleted')}</i>`:esc(m.reply.text||'')}</div>`:''}${m.item?chItem(m.item,m.id):''}${m.text?`<span class="cht">${chTxt(m.text)}</span>`:''}<span class="chtm">${tm}</span>${rx.length?`<div class="chrx">${rx.map(([e,a])=>`<span data-rx="${m.id}" data-e="${e}" class="${a.includes(CH.me)?'mine':''}">${e} ${a.length}</span>`).join('')}</div>`:''}</div></div>`;
  prev={pid:m.pid,t:it.t}}
 if(!items.length)h=`<div class="chempty">💬<p>${T('ch_empty')}</p></div>`;
 const keep=!force&&!CH.bottom?F.scrollTop:null;F.innerHTML=h;if(keep===null)F.scrollTop=F.scrollHeight;else F.scrollTop=keep;$('chDown').style.display=CH.bottom?'none':''}
async function chSend(q){const ta=$('chText');if(!ta||CH.sending)return;const text=(q!=null?q:ta.value).trim();if(!text)return;CH.sending=1;$('chSend').disabled=true;
 const to=Object.entries(CH.to||{}).filter(([,n])=>text.includes('@'+n)).map(([id])=>+id);try{await chatApi('clanSay',{text,reply:CH.reply&&CH.reply.id||undefined,to:to.length?to:undefined});CH.to={};if(q==null){ta.value='';CH.draft='';ta.style.height='auto'}CH.reply=null;CH.mine=Date.now();CH.bottom=1;haptic('light');await chPoll(1)}catch(e){toast(errT(e))}finally{CH.sending=0;const b=$('chSend');if(b)b.disabled=false}}
function chPickMem(){const ms=((clanData&&clanData.members)||[]).filter(m=>!m.me).sort((a,b)=>String(a.name).localeCompare(String(b.name))); // 20.11 (гравець): список учасників — кому написати
 if(!ms.length){toast(T('ch_mem_none'));return}
 modal(`<h3>👥 ${T('ch_mem')}</h3><p class="hint">${T('ch_mem_h')}</p><div class="chpick">${ms.map(m=>`<button data-chm="${m.id}" data-cn="${esc(m.name)}"><span style="font-size:20px">${RANK_IC[rankK(m)]}</span><span><b>${esc(m.name)}</b><small>${T('lvl',{n:m.lvl})} · ${T('stage',{n:m.stage})} · 💪 ${fmt(m.power)} · ${seenTxt(m.seen)}</small></span></button>`).join('')}</div>`,null,null,()=>{
  document.querySelectorAll('[data-chm]').forEach(b=>b.onclick=()=>{queue.shift();showModal();chMention(b.dataset.cn,+b.dataset.chm)})})}
function chPickItem(){const its=[...Object.values(G.eq||{}).filter(Boolean),...(G.inv||[]).filter(i=>i.r>=2)].sort((a,b)=>b.r-a.r||b.il-a.il).slice(0,40);
 if(!its.length){toast(T('ch_noitems'));return}
 modal(`<h3>🎒 ${T('ch_item')}</h3><p class="hint">${T('ch_item_h')}</p><div class="chpick">${its.map(i=>`<button data-chi="${i.id}" style="--rc:${RAR[i.r].c}">${gearIc(i)}<span><b style="color:${RAR[i.r].c}">${esc(itemName(i))}</b><small>${RAR[i.r].n} · ${T('lvl',{n:i.il})}${Object.values(G.eq||{}).some(x=>x&&x.id===i.id)?' · '+T('equipped'):''}</small></span></button>`).join('')}</div>`,null,null,()=>{
  document.querySelectorAll('[data-chi]').forEach(b=>b.onclick=()=>{const id=+b.dataset.chi,ta=$('chText');queue.shift();showModal();chatApi('clanSay',{item:id,text:ta?ta.value.trim():'',reply:CH.reply&&CH.reply.id||undefined}).then(()=>{if(ta){ta.value=''}CH.reply=null;CH.mine=Date.now();CH.bottom=1;chPoll(1)}).catch(e=>toast(errT(e)))})})}
function chReact(id,e){chatApi('clanReact',{id,e}).then(o=>{const m=CH.msgs.find(x=>x.id===id);if(m){m.rx=o.rx||{};chPaint()}haptic('light')}).catch(x=>toast(errT(x)))}
function chMenu(id){const m=CH.msgs.find(x=>x.id===id);if(!m||m.del)return;const mine=m.pid===CH.me,lead=CH.role==='leader'||CH.role==='officer',r=chRole(m.pid),canMute=!mine&&lead&&r!=='leader'&&!(CH.role==='officer'&&r==='officer');
 const A=[['rep','↩️ '+T('ch_reply')],...(mine?[]:[['men','@ '+T('ch_mention',{n:m.name})]]),...(m.text?[['copy','📋 '+T('ch_copy')]]:[]),...(lead?[['pin','📌 '+T('ch_pin')]]:[]),...(canMute?[['mute','🔇 '+T('ch_mute')],['unmute','🔊 '+T('ch_unmute')]]:[]),...(mine||lead?[['del','🗑️ '+T('ch_del')]]:[]),...(mine?[]:[['rep2','⚠️ '+T('ch_report')]])];
 modal(`<div class="chmenu"><div class="chrxbar">${CH.reacts.map(e=>`<button data-mrx="${e}">${e}</button>`).join('')}</div><div class="chmq"><b>${esc(m.name)}</b>${esc(String(m.text||'🎒').slice(0,120))}</div>${A.map(([k,l])=>`<button class="chma ${k==='del'||k==='rep2'?'dn':''}" data-ma="${k}">${l}</button>`).join('')}</div>`,null,null,()=>{
  const close=()=>{queue.shift();showModal()};
  document.querySelectorAll('[data-mrx]').forEach(b=>b.onclick=()=>{close();chReact(id,b.dataset.mrx)});
  document.querySelectorAll('[data-ma]').forEach(b=>b.onclick=()=>{const k=b.dataset.ma;close();
   if(k==='rep'){CH.reply={id:m.id,name:m.name,text:m.text||'🎒'};chPaintSide();$('chText').focus()}
   else if(k==='men')chMention(m.name,m.pid);
   else if(k==='copy')copyText(m.text);
   else if(k==='pin')chatApi('clanPin',{id}).then(()=>{toast(T('ch_pin_ok'));chPoll(1)}).catch(e=>toast(errT(e)));
   else if(k==='mute')modal(`<div class="big">🔇</div><p>${T('ch_mute_q',{n:esc(m.name)})}</p>`,T('ch_mute'),()=>chatApi('clanMute',{pid:m.pid}).then(()=>toast(T('ch_mute_ok'))).catch(e=>toast(errT(e))));
   else if(k==='unmute')chatApi('clanMute',{pid:m.pid,off:true}).then(()=>toast(T('ch_unmute_ok'))).catch(e=>toast(errT(e)));
   else if(k==='del')chatApi('clanMsgDel',{id}).then(()=>{m.del=1;chPaint()}).catch(e=>toast(errT(e)));
   else if(k==='rep2')modal(`<div class="big">⚠️</div><p>${T('ch_report_q')}</p>`,T('ch_report'),()=>chatApi('clanChatRep',{id}).then(()=>toast(T('ch_report_ok'))).catch(e=>toast(errT(e))))})})}
// 14.11 (Влад): гра відкрита посиланням-запрошенням клану (startapp=clan_<id>_<хто запросив>) — показуємо клан і кнопку вступу
// Новачок до 5 етапу вступити не може (клани — з V.clanStage): запрошення запам'ятовуємо на 7 днів і показуємо, щойно відкриється клан (Влад 14.11)
function clanInvite(){const w=tg(),sp=(w&&w.initDataUnsafe&&w.initDataUnsafe.start_param)||Q.get('startapp')||'',m=/^clan_(\d{1,9})_/.exec(sp);let id=m?+m[1]:0,fresh=!!m;
 if(fresh){try{if(sessionStorage.getItem('gt_cinv')===sp)fresh=false;else sessionStorage.setItem('gt_cinv',sp)}catch(e){}}
 if(!fresh){id=0;try{const P=JSON.parse(localStorage.getItem('gt_cinv_p')||'null');if(P&&Date.now()-P.at<7*864e5)id=P.id;else localStorage.removeItem('gt_cinv_p')}catch(e){}if(!id)return}
 if(V.twin){try{localStorage.removeItem('gt_cinv_p')}catch(e){}if(fresh)toast(ERR.twin||'');return}
 if(G.maxStage<(V.clanStage||5)){if(fresh){try{localStorage.setItem('gt_cinv_p',JSON.stringify({id,at:Date.now()}))}catch(e){}
  api('clan',{id}).then(r=>{const c=((r.out||{}).list||[])[0];modal(`<div class="cinvm"><div class="ic">${c?penI([c.name,c.pt,c.rp],56)||'🏰':'🏰'}</div>${c?`<h3>${esc(c.name)}</h3>`:''}<p>${T('cinv_low2',{n:V.clanStage||5,s:G.maxStage})}</p></div>`,T('ok'))}).catch(()=>{})}return}
 api('clan',{id}).then(r=>{try{localStorage.removeItem('gt_cinv_p')}catch(e){}const o=r.out;if(o.clan){if(o.clan.id===id)toast(T('cinv_already'));else modal(`<div class="big">🏰</div><p>${T('cinv_other',{c:esc(o.clan.name)})}</p>`,T('ok'));return}
  const c=(o.list||[])[0];if(!c){toast(ERR.clan_none||T('err',{e:'clan_none'}));return}const full=c.members>=(c.max||o.max),reqs=(c.min_stage?T('stage',{n:c.min_stage}):'')+(c.min_power?(c.min_stage?' · ':'')+'💪 '+fmt(c.min_power):'');
  modal(`<div class="cinvm"><div class="ic">${penI([c.name,c.pt,c.rp],56)||'🏰'}</div><h3>${esc(c.name)}</h3><p class="hint">${T('cinv_you')}</p><div class="sub">👥 ${c.members}/${c.max||o.max} · ${T('power',{n:fmt(c.power)})} · ${T('clan_mode_'+c.join_mode)}</div>${c.desc?`<div class="cdesc s" style="margin:8px 0">${esc(c.desc)}</div>`:''}${reqs?`<p class="st ${c.ok?'':'dn'}">${T('clan_reqs')}: ${reqs}</p>`:''}${full?`<p class="dn">${ERR.clan_full||T('err',{e:'clan_full'})}</p>`:''}</div>`,
   c.join_mode==='closed'||full||!c.ok?null:(c.join_mode==='apply'?T('apply'):T('join')),()=>act('clanJoin',{id:c.id},x=>{if(x.out)clanData=x.out;profData=null;dirty.clan=1;toast(x.out&&x.out.applied?T('app_sent'):T('cinv_in',{c:c.name}));haptic('heavy');const b=document.querySelector(tabBtn('clan'));if(b)b.click()}))}).catch(e=>toast(errT(e)))}
function clogTxt(x){const d=x.data||{};if(x.kind==='relic'){const k=RELK.includes(d.k)?T('rel_'+d.k):'—';return d.src==='castle'?T('lc_relic_c',{k}):T('lc_relic',{k,t:d.place||'?'})} // 27.11: клан здобув реліквію
 if(x.kind==='cyc')return T(d.zv?'lc_zv':d.sc?'lc_sco':'lc_cyc',{n:x.name||'—',c:d.n||1,d:T('cyc_d'+(d.d>=1&&d.d<=3?d.d:1)),p:fmt(d.pts||0)}); // 29.11: похід загону в журналі клану (раніше — сирий ключ; формат як у wip/clan-log-cyc-k)
 if(x.kind==='rating'&&d.kind==='race')return T('lc_race',{t:d.place||'',a:'⚱️'+fmt(d.ash||0)})+(d.place>=1&&d.place<=5?' · '+T('lc_race_i',{i:T('race_ins_'+d.place)}):'');return T('lc_'+x.kind,{n:x.name||'—',w:d.who||'',r:d.role?roleT(d.role):'',g:fmt(d.gold||0),a:d.ash!=null?'⚱️'+fmt(d.ash):'💰'+fmt(d.gold||0),t:d.t||d.place||'',c:d.n||1,k:d.k?(d.k==='sh'?'🔩':/^m\d$/.test(d.k)?'⛏️'+MATN[+d.k[1]]:T('bld_'+d.k)):'',l:d.l||'',x:fmt(d.n||0)})}
// 16.11: гравець, запрошений посиланням клану, дійшов до етапу вступу — сервер сам приєднав його до клану
var cinvSeen={};function cinvShow(L){for(const x of L){if(cinvSeen[x.id])continue;cinvSeen[x.id]=1;
 const ans=ok=>api('clanInvAns',{id:x.id,ok:ok?1:0}).then(r=>{const o=r.out||{};if(o.joined){clanData=o;profData=null;dirty.clan=1;pjoinShow(o.joined)}else if(o.pin){toast(T('cinv_pin',{c:x.cn,n:o.pin.st}));dirty.clan=1;sync(true)}else toast(T('cinv_no_ok'))}).catch(e=>toast(errT(e)));
 modal(`<div class="cinvm"><div class="ic">🏰</div><h3>${esc(x.cn)}</h3><p>${T('cinv_from',{w:esc(x.bn),c:esc(x.cn)})}</p><button class="btn" id="cinvNo${x.id}" style="margin-top:6px">${T('cinv_decl')}</button></div>`,T('join'),()=>ans(1),()=>{const b=$('cinvNo'+x.id);if(b)b.onclick=()=>{queue.shift();showModal();ans(0)}},'cinv'+x.id)}}
function pjoinShow(o){clanData=null;profData=null;dirty.clan=1;modal(`<div class="cinvm"><div class="ic">🏰</div><h3>${esc(o.n)}</h3><p>${T('pjoin_t',{c:esc(o.n)})}</p></div>`,T('ok'),()=>{const b=document.querySelector(tabBtn('clan'));if(b)b.click()},null,'pjoin');haptic('heavy')}
function kbAsk(t,n,k1){if(!(n>=1))return;const c=Math.round(n*k1),a=G.ash||0;if(c>a){toast(ERR.no_ash+': ⚱️'+fmt(a));return}
 modal(`<div class="big">🗝️</div><h3>${T('kb_q',{n,t})}</h3><div class="kbsum"><div><span class="hint">${T('kb_price')}</span><b>⚱️ ${fmt(c)}</b></div><div><span class="hint">${T('kb_left')}</span><b>⚱️ ${fmt(a-c)}</b></div></div><p class="hint">${T('kb_note')}</p>`,
  T('kb_buy'),()=>act('clanKeyBuy',{t,n,max:c},r=>{const o=r.out&&r.out.kbuy;haptic('medium');toast(T('kb_ok',{n:o?o.n:n,t,a:fmt(o?o.ash:c)}));clanAt=0;dirty.clan=1}),null,'kbuy')}
let cgData=null,cgP='w',cgS='a';
function cgCard(C){ // 18.11 (Влад): внески в казну по гравцях — сьогодні / тиждень / увесь час
 if(!cgData)return `<div class="card cgift"><h4>📊 ${T('cg_t')}</h4><p class="hint">${T('cg_hint')}</p><button class="btn pri" id="cgOpen">📊 ${T('cg_show')}</button></div>`;
 const z={g:0,a:0,sh:0,m:[0,0,0,0]},by=new Map(cgData.list.map(x=>[x.id,x]));
 (C.members||[]).forEach(m=>{if(!by.has(m.id))by.set(m.id,{id:m.id,name:m.name,in:true,d:z,w:z,a:z})});
 const myId=((C.members||[]).find(m=>m.me)||{}).id,ms=x=>x.m.reduce((q,v)=>q+v,0),key=x=>cgS==='g'?x.g:cgS==='sh'?x.sh:cgS==='m'?ms(x):x.a,emp=x=>!x.g&&!x.a&&!x.sh&&!ms(x);
 const L=[...by.values()].map(r=>({...r,v:r[cgP]})).filter(r=>r.in).sort((p,q)=>key(q.v)-key(p.v)||q.v.a-p.v.a||q.v.g-p.v.g||(q.in-p.in)); // 19.11 (Влад): у складі й підсумку — лише поточні учасники, хто вийшов з клану, не показується
 const T0=L.reduce((t,r)=>({g:t.g+r.v.g,a:t.a+r.v.a,sh:t.sh+r.v.sh,m:t.m.map((v,i)=>v+r.v.m[i])}),{g:0,a:0,sh:0,m:[0,0,0,0]});
 const chips=x=>{const o=[];if(x.a)o.push(`<span class="cgv">⚱️ ${fmt(x.a)}</span>`);if(x.g)o.push(`<span class="cgv">💰 ${fmt(x.g)}</span>`);if(x.sh)o.push(`<span class="cgv">🔩 ${fmt(x.sh)}</span>`);x.m.forEach((v,i)=>{if(v)o.push(`<span class="cgv">⛏️ ${MATN[i]} ${fmt(v)}</span>`)});return o.join('')};
 let rk=0;
 return `<div class="card cgift"><h4 class="cgh" id="cgClose">📊 ${T('cg_t')}<span class="cgx">▲ ${T('cg_hide')}</span></h4>
  <div class="chips">${['d','w','a'].map(k=>`<button data-cgp="${k}" class="${cgP===k?'act':''}">${T('cg_p_'+k)}</button>`).join('')}</div>
  <div class="chips cgs"><span class="hint">${T('cg_sort')}</span>${[['a','⚱️'],['g','💰'],['sh','🔩'],['m','⛏️']].map(([k,ic])=>`<button data-cgs="${k}" class="${cgS===k?'act':''}">${ic}</button>`).join('')}</div>
  <div class="cgtot"><b>${T('cg_total')}</b> ${emp(T0)?'—':chips(T0)}</div>
  ${L.map(r=>{const e=emp(r.v);if(!e)rk++;return `<div class="cgrow${e?' cg0':''}${r.in?'':' cgout'}"><span class="cgrk">${e?'·':rk}</span><div class="cgnm">${esc(r.name)}${r.id===myId?' ('+T('you')+')':''}${r.in?'':` <small>${T('cg_left')}</small>`}</div><div class="cgvs">${e?`<span class="hint">${T('cg_none')}</span>`:chips(r.v)}</div></div>`}).join('')}
  <button class="btn cgx2" id="cgClose2">▲ ${T('cg_hide')}</button>
 </div>`}
// ===== Печера Циклопа (з 23.11): загони клану, гонка кланів =====
let cycData=null,cycBusy=0;
const PETE={wolf:'🐺',golem:'🗿',raven:'🐦‍⬛',owl:'🦉',ghost:'👻',phoenix:'🔥',cyc:'👁️'};
function cycDo(a,args,cb){return act(a,args,r=>{if(r.out&&r.out.live!==undefined)cycData=r.out;else cycData=null;dirty.clan=1;if(cb)cb(r)})}
function cycRes(f,mine){if(!f||!f.res)return;if(f.id)cyfMark(f.id);
 const rows=f.res.map(x=>`<div><span>${PETE[x.pet]||'👤'} ${esc(x.name)} <small style="opacity:.6">${T('stage',{n:x.st})}</small></span><b>${x.t>=60?'✓':'💀'} ${x.t} ${T('cyc_s')} · ${fmt(Math.round(x.pts))}</b></div>`).join('');
 const m=mine?`<p>${T('cyc_mine',{n:mine.n,k:T('chest_'+mine.g),m:MATN[mine.mat],q:mine.matN})}${mine.ess?' · '+T('r_ess')+' +1':''}${mine.leg?` · <b style="color:${RAR[4].c}">${chestIc(4)} ${T('chest_4')} ×${mine.leg}</b>`:''}</p>`:'';
 if(f.zv&&window.zvPlay){window.zvPlay(f,{T,esc,fmt,mine:m,skf:typeof SKF==='object'?SKF:null});return} // 24.12: Звіролов — свій повтор
 if(f.sc&&f.log&&f.log.length&&window.scPlay){window.scPlay(f,{T,esc,fmt,mine:m,skf:typeof SKF==='object'?SKF:null});return} // 29.11: бій зі Скорпіоном — свій повтор (пустеля)
 if(f.log&&f.log.length&&window.cycPlay&&!f.sc&&!f.zv){window.cycPlay(f,{T,esc,fmt,mine:m,eye:[54.8,18.7],ver:1,skf:SKF});return} // 23.11 (Влад): бій — анімацією за журналом сервера; старі походи без журналу — таблицею
 modal(`<div class="nimg" style="background-image:url(${f.sc?'assets/scorp/poster.jpg?v=2':'assets/cyc/cave.jpg?v=1'})"></div><h3>${T('cyc_t')} · ${T('cyc_d'+f.d)}</h3><div class="rooms cyc-res">${rows}</div><p class="hint">${T('cyc_res_h')}</p>${m}`,T('ok'))}
// 23.11 (Влад): учасник загону після бою теж бачить, як пройшов похід. Сервер кладе в стан cyf {id, at, rw} (останній бій і нагорода);
// на вкладці Циклопа бій грається одразу, деінде — вікно «Подивитись бій». Переглянуте — у localStorage (gt_cyf), повтор — «Останні походи» → 👁️
let cyfSeen=0;try{cyfSeen=+(localStorage.getItem('gt_cyf')||0)||0}catch(e){}
function cyfMark(id){if(id>cyfSeen){cyfSeen=id;try{localStorage.setItem('gt_cyf',String(id))}catch(e){}}}
let cyfBusy=0,cyfWait=0;
// переглянутим позначаємо лише після успішної відповіді; збій мережі — спроба знову за 30 с; бою вже немає — більше не показуємо (критик 23.11)
function cyfPlay(id,rw,force){if(cyfBusy||(!force&&id<=cyfSeen))return;cyfBusy=1;api('cycLog',{id}).then(r=>{const f=r.out&&r.out.fight;if(f&&f.res){cyfMark(id);cycRes({...f,id},rw||(G&&G.cyf&&G.cyf.id===id?G.cyf.rw:null))}}).catch(e=>{if(/cyc_gone|clan_none/.test(String(e&&e.message||e)))cyfMark(id);else cyfWait=Date.now()+3e4;toast(errT(e))}).finally(()=>{cyfBusy=0})}
function cyfCheck(){
 const c=G&&G.cyf;if(!c||!(c.id>cyfSeen)||Date.now()-c.at>864e5)return;
 if(Date.now()<cyfWait||document.hidden||B.rep||$('dngv')||$('boot')||document.body.classList.contains('chfull')||document.querySelector('.modal.show')||document.querySelector('.cfx,.sfx,.zfx')||tutCur&&tutCur.block)return;
 if(tab==='clan'&&csub==='cyc'){cyfPlay(c.id,c.rw);return}
 cyfMark(c.id);haptic('medium');
 modal(`<div class="nimg" style="background-image:url(${V&&V.zvir?'assets/zvir/poster.jpg?v=3':V&&V.scorp?'assets/scorp/poster.jpg?v=2':'assets/cyc/cave.jpg?v=1'})"></div><h3>${V&&V.zvir?'🕸️':V&&V.scorp?'🦂':'👁️'} ${T('cyf_t')}</h3><p>${T('cyf_h')}</p>`,T('cyf_go'),()=>{cyfPlay(c.id,c.rw,1)},null,'cyf');
}
setInterval(cyfCheck,2500);
function cycHtml(){const D=cycData;
 if(!D){if(!cycBusy){cycBusy=1;api('cycInfo').then(r=>{cycData=r.out;clanAns();dirty.clan=1;flush()}).catch(e=>toast(errT(e))).finally(()=>{cycBusy=0})}return `<div class="empty">${T('loading')}</div>`}
 if(!D.live)return `<div class="card"><h4>👁️ ${T('cyc_t')}</h4><p class="hint">${Date.now()>=Date.UTC(2026,10,29,19,0,0)?(ERR.cyc_off||T('cyc_soon')):T('cyc_soon')}</p></div>`; // 29.11: Печеру закрито — не «відкриється 23.11»
 if(D.zv&&!window.zvTab)return `<div class="empty">${T('loading')}</div>`; // модуль Звіролова ще вантажиться
 if(!D.clan||!(D.atk||D.zv))return `<div class="card"><h4>👁️ ${T('cyc_t')}</h4><p class="hint">${T('cyc_noclan')}</p></div>`; // вийшов з клану при відкритій вкладці (критик 21.11)
 const zd=x=>x.zv||x.res&&x.res.zv?'🕸️ '+T('zv_sq'):T('cyc_d'+x.d);
 const SC=D.sc; // 29.11: Скорпіон — та сама вкладка й загони, інша картинка, значок і тексти (scfx.js)
 let h='';const inP=(D.open||[]).some(p=>p.me),can=!D.young&&!inP&&D.lead<D.leadMax&&D.dn<D.dayMax;
 if(D.zv)h=window.zvTab(D,{T,fmt,can,busy,num:x=>String(x).replace('.',LANG==='en'?'.':','),end:D.end>Date.now()?`<p class="sub">⏳ ${T('cyc_end',{d:Math.floor((D.end-Date.now())/864e5),h:Math.floor((D.end-Date.now())%864e5/36e5)})}</p>`:''}); // 24.12: Звіролов — без складностей (zvfx.js)
 else{
 h=`<div class="card cyc">${SC?(window.scTab?window.scTab():`<div class="dd-art" style="background-image:url(assets/scorp/poster.jpg?v=2);background-position:50% 60%"></div>`):`<div class="dd-art" style="background-image:url(assets/cyc/cave.jpg?v=1)"></div>`}<h4>${SC?'🦂':'👁️'} ${T('cyc_t')}</h4><p class="hint">${T('cyc_lore')}</p><p class="sub">${T('cyc_me',{l:D.lead,lm:D.leadMax,n:D.dn,nm:D.dayMax,p:fmt(Math.round(D.pts))})}</p>${!SC&&D.end>Date.now()?`<p class="sub">⏳ ${T('cyc_end',{d:Math.floor((D.end-Date.now())/864e5),h:Math.floor((D.end-Date.now())%864e5/36e5)})}</p>`:''}`; // 14.12: друге вікно Печери — до нд 21:00 Київ
 if(D.young)h+=`<p class="dn">${T('cyc_young')}</p>`;
 const myS=(G&&G.maxStage)||0,sv=SC&&Array.isArray(D.surv)?D.surv:null,rec=SC?(sv?([1,2,3].filter(d=>sv[d-1]>=60).pop()||[1,2,3].filter(d=>sv[d-1]>=30).pop()||1):Math.max(1,[1,2,3].filter(d=>(D.atk[d-1]||0)+10<=myS).pop()||1)):2; // сервер рахує, скільки протримається загін із трьох таких, як гравець (surv) // 29.11 (критик): Скорпіон однаково сильний для всіх — підсвічуємо посильну складність
 h+=`<div class="cyc-d">${[1,2,3].map(d=>`<button class="btn${d===rec?' pri':''}" data-cyo="${d}" ${can&&!busy?'':'disabled'}><b>${T('cyc_d'+d)}</b><small>${T('cyc_dh',{a:D.atk[d-1],p:String(D.ptsMul[d-1]).replace('.',LANG==='en'?'.':',')})}</small>${sv?`<small style="color:${sv[d-1]>=60?'#9be36b':sv[d-1]>=30?'#ffd27a':'#ff9a7a'}">${T('sfx_surv',{n:sv[d-1]})}</small>`:SC&&(D.atk[d-1]||0)>myS?`<small style="color:#ff9a7a">${T('sfx_strong',{n:(D.atk[d-1]||0)-myS})}</small>`:''}<small>🧰${D.ch[d-1][0]} ${T('chest_'+D.ch[d-1][1])} · ⛏️${D.mat[d-1]} · ${T('r_ess')} ${String(Math.round(D.ess[d-1]*1000)/10).replace('.',LANG==='en'?'.':',')}%</small></button>`).join('')}</div>
 <p class="hint">${T('cyc_how',{a:D.min,b:D.max,l:D.leadMax,m:Math.round(D.ttl/60),n:D.dayMax})}</p></div>`;}
 h+=`<div class="card"><h4>⚔️ ${T('cyc_open')}</h4>`+((D.open||[]).length?(D.open||[]).map(p=>{const left=Math.max(0,p.until-Date.now());
  return `<div class="item cyc-p"><div class="info"><div class="nm">${zd({d:p.d,zv:D.zv})} · ${p.members.length}/${D.max} · ⏳${Math.ceil(left/6e4)} ${T('cyc_min')}</div>${p.members.map(m=>`<div class="sub">${m.id===p.leader?'👑':'👤'} ${PETE[m.pet]||''} ${esc(m.name)} · ${T('lvl',{n:m.lvl})} · ${T('stage',{n:m.st})}${p.mine&&m.id!==p.leader?` <button class="btn" style="padding:1px 7px;min-height:0;font-size:11px;line-height:1.5;margin-left:6px;vertical-align:middle" data-cyk="${p.id}" data-cykp="${m.id}" title="${T('cyc_kick')}" ${busy?'disabled':''}>❌</button>`:''}</div>`).join('')}</div><div class="acts">${p.me?(p.mine?`<button class="btn pri" data-cys="${p.id}" ${p.members.length>=D.min&&!busy?'':'disabled'}>⚔️ ${T('cyc_go')}</button>`:'')+`<button class="btn" data-cyl="${p.id}">✖</button>`:`<button class="btn pri" data-cyj="${p.id}" ${!D.young&&!inP&&!p.kicked&&D.dn<D.dayMax&&p.members.length<D.max&&!busy?'':'disabled'}>${p.kicked?T('cyc_kicked_b'):T('cyc_join')}</button>`}</div></div>`}).join(''):`<p class="hint">${T('cyc_none')}</p>`)+'</div>';
 if((D.done||[]).length)h+=`<div class="card"><h4>📜 ${T('cyc_last')}</h4>`+D.done.map(x=>`<div class="item"><div class="info"><div class="nm">${zd(x)}${x.me?' · '+T('you'):''}</div><div class="sub">${x.res?x.res.res.map(r=>esc(r.name)+' '+fmt(Math.round(r.pts))).join(' · '):''}</div></div><div class="acts"><button class="btn" data-cyr="${x.id}">👁️</button></div></div>`).join('')+'</div>';
 h+=`<div class="card"><h4>🏆 ${T('cyc_race')}</h4><p class="hint">${T('cyc_race_h')}</p>`+((D.race||[]).length?'<div class="rank">'+D.race.map(r=>`<div class="${r.me?'me':''}"><b>${r.place<=3?['🥇','🥈','🥉'][r.place-1]:r.place}</b><span>${esc(r.name)} <small style="opacity:.6">👥${r.n}</small></span><i>${fmt(r.pts)}</i></div>`).join('')+'</div>':`<p class="hint">${T('cyc_race_none')}</p>`)+'</div>';
 return h}
function renderClan(){
 const el=$('p-clan');
 if(clanHold(el))return; // 07.12 (Макс): автооновлення раз на 20 с скидало вибір «кому» й тир ключів на перший — поки гравець заповнює поле, не перемальовуємо
 if(G.maxStage<(V.clanStage||5)){const P=V.pclan;el.innerHTML=(P?`<div class="card cinvm pclan"><div class="ic">🏰</div><h3>${esc(P.n)}</h3><p>${T('pclan_h',{n:P.st||5,s:G.maxStage})}</p></div>`:'')+`<div class="empty">${T('clan_unlock',{n:V.clanStage||5})}</div>`;return}
 if(!clanData){el.innerHTML=`<div class="empty">${T('loading')}</div>`;
  if(!clanBusy){clanBusy=true;api('clan').then(r=>{clanData=r.out;clanAt=Date.now()}).catch(e=>{toast(errT(e));return slp(5000)}).finally(()=>{clanBusy=false;dirty.clan=1})}return}
 const C=clanData;let h='';
 // 13.11 (Влад): клан оновлювався лише при вході в гру — тепер тихо підтягуємо раз на 20 с, поки вкладка відкрита; перемальовуємо лише якщо щось змінилось
 if(C.clan)live('clan',()=>api('clan').then(r=>r.out),o=>{if(!clanData||!clanData.clan||!o||same(o,clanData))return false;clanData=o;return true});
 if(!C.clan){
  h+=`<div class="card"><h4>🏰 ${T('clan_create')}</h4><p class="hint">${T('clan_create_hint',{n:C.createStage,m:C.max})}</p>
   <div class="row" style="align-items:center"><input id="cName" maxlength="20" placeholder="${T('clan_name')}" class="inp"><button class="btn pri" id="cMake" ${G.maxStage>=C.createStage&&G.gold>=(V.clanCost||C.createCost)?'':'disabled'}>💰 ${fmt(V.clanCost||C.createCost)}</button></div></div>`;
  const apps=C.apps||[];
  h+=`<div class="card"><h4>🔎 ${T('clan_list')}</h4><div class="row" style="align-items:center;margin-top:0"><input id="cQ" maxlength="20" class="inp" placeholder="${T('clan_search')}" value="${esc0(C.q||'')}"><button class="btn" id="cQgo">🔎</button></div>`+(C.list.length?C.list.map(c=>{
   const mine=apps.includes(c.id),full=c.members>=(c.max||C.max),reqs=(c.min_stage?`${T('stage',{n:c.min_stage})}`:'')+(c.min_power?`${c.min_stage?' · ':''}💪 ${fmt(c.min_power)}`:'');
   const btn=mine?`<button class="btn" data-cu="${c.id}">${T('app_cancel')}</button>`:c.join_mode==='closed'?`<button class="btn" disabled>🔒 ${T('clan_mode_closed')}</button>`:`<button class="btn pri" data-cj="${c.id}" ${!full&&c.ok?'':'disabled'}>${c.join_mode==='apply'?T('apply'):T('join')}</button>`;
   return `<div class="item" style="border-left-color:#7a5a26"><div class="ic">${penI([c.name,c.pt,c.rp],30)||'🛡️'}</div><div class="info"><div class="nm">${esc(c.name)}</div><div class="sub">👥 ${c.members}/${c.max||C.max} · ${T('power',{n:fmt(c.power)})} · ${T('clan_mode_'+c.join_mode)}</div>${c.desc?`<div class="cdesc s">${esc(c.desc)}</div>`:''}${reqs?`<div class="st ${c.ok?'':'dn'}">${T('clan_reqs')}: ${reqs}</div>`:''}${mine?`<div class="st up">${T('app_sent')}</div>`:''}</div><div class="acts">${btn}</div></div>`}).join(''):`<p class="hint">${T(C.q?'clan_nothing':'clan_none_yet')}</p>`)+'</div>';
  {clanPaint(el,h);if(csub!=='chat')iconize(el)} /* 18.11 (Влад): у клані ті самі намальовані значки ресурсів, що й у Кузні */renderSub(); // не губимо введене при оновленні
  const srch=()=>{clanBusy=true;api('clan',{q:$('cQ').value.trim()}).then(r=>{clanData=r.out}).catch(e=>{toast(errT(e));return slp(5000)}).finally(()=>{clanBusy=false;dirty.clan=1})};
  $('cQgo').onclick=srch;$('cQ').onkeydown=e=>{if(e.key==='Enter')srch()};
  el.querySelectorAll('[data-cu]').forEach(b=>b.onclick=()=>clanAct('clanUnapply',{id:+b.dataset.cu}));
  $('cMake').onclick=()=>{const n=$('cName').value.trim();if(n.length<3){toast(ERR.clan_name_bad);return}clanAct('clanCreate',{name:n})};
  el.querySelectorAll('[data-cj]').forEach(b=>b.onclick=()=>act('clanJoin',{id:+b.dataset.cj},r=>{if(r.out)clanData=r.out;dirty.clan=1;profData=null;if(r.out&&r.out.applied)toast(T('app_sent'))}));
  return}
 const S={main:'',keys:'',castle:'',members:'',race:'',log:'',chat:''}; // розділи клану (04.11): кожен — окрема підвкладка; 24.11 — «🏁 Гонка»; 27.11 — 5 вкладок, частини зводяться наприкінці
 let cdH='',invH='',ftH=''; // 27.11: опис → Замок; запрошення, група в Telegram, «Оновити / Вийти» → Учасники
 if(csub==='keys')csub='main';else if(csub==='log'){csub='members';clogOpen=true}else if(csub==='cyc'&&!(V&&V.cyc))csub='race'; // 27.11: старі вкладки «Ключі» й «Журнал» тепер усередині Казни й Учасників
 const K=C.clan.keys||{},lead=C.role==='leader'||C.role==='officer';
 if(csub!=='chat')h+=`<div class="chero"><div class="chero-crest${C.clan.race?' rc'+C.clan.race.p:''}">${penI([C.clan.name,C.clan.pt,C.clan.race&&C.clan.race.p],40)||cIc('banner')}</div><div class="chero-main"><div class="chero-nm">${esc(C.clan.name)}</div><div class="chero-role">${rankT((C.members||[]).find(x=>x.me)||{role:C.role})}</div>${C.clan.race?`<div class="chero-race rc${C.clan.race.p}">${C.clan.race.p<=3?'👑':'🌿'} <b>${T('race_ins_'+C.clan.race.p)}</b> · ${T('race_pl_'+C.clan.race.p)} ${T('race_in')}</div><div class="chero-rt">${T('race_till',{a:raceWk(C.clan.race.wk),b:raceTill(C.clan.race.until)})}</div>`:''}</div><div class="chero-st"><div>${cIc('members')}<b>${C.clan.members}/${C.clan.max||C.max}</b></div><div class="chon">🟢<b>${T('m_onn',{n:(C.members||[]).filter(m=>isOn(m.seen)).length})}</b></div><div>⚔️<b>${fmt(C.clan.power)}</b></div></div></div>`; // 15.11 (Влад): шапка клану — герб, назва, роль, склад і сила на тлі замку
 if(C.clan.desc)cdH+=`<div class="cdesc${C.role==='leader'?' ed':''}">📜 ${esc(C.clan.desc).replace(/\n/g,'<br>')}${C.role==='leader'?`<button class="cdesced" id="cDescEd" aria-label="${T('clan_desc_t')}">✏️</button>`:''}</div>`; // 14.11 (Влад): опис клану
 else if(C.role==='leader')cdH+=`<button class="cdescadd" id="cDescEd">📜 ${T('clan_desc_add')}</button>`; // 14.11 (Влад): окреме вікно опису для голови
 const bank=C.clan.bank||0;
 S.main+=`<div class="card"><h4>🏦 ${T('clan_bank')}: <span style="color:var(--gold)">💰${fmt(bank)}</span></h4><p class="hint">${T('clan_bank_hint')}</p>${V&&V.zh&&V.zh.live&&V.zh.cm?`<p class="sub dzh">${RIS('zh')} ${T('zh_clan_hint',{g:fmt(V.zh.cm.gold),a:V.zh.cm.ash,n:V.zh.cm.mn,m:MATN[V.zh.cm.m],s:fmt(V.zh.cm.sh),k:(V.zh.norm&&V.zh.norm.clan&&V.zh.norm.clan[0])||3})}</p>`:''}
  ${cgBox()}
  <h4 style="margin-top:12px">⚱️ ${T('clan_ash')}: <span style="color:var(--gold)">${fmt(C.clan.ash||0)}</span></h4>
  <div class="row" style="align-items:center"><input id="cAsh" class="inp" type="number" min="1" inputmode="numeric" placeholder="⚱️ ${fmtX(G.ash)}"><button class="btn" id="cAshAll">${T('give_all')}</button><button class="btn pri" id="cAshGo">${T('give')}</button></div>
  <h4 style="margin-top:12px">📦 ${T('clan_res')}</h4><div class="mats">${[0,1,2,3].map(i=>`<div><b>⛏️ ${MATN[i]}</b><span>${fmt((C.clan.res||{m:[]}).m[i]||0)}</span></div>`).join('')}<div><b>🔩</b><span>${fmt((C.clan.res||{}).sh||0)}</span></div></div>
  <div class="chips" style="margin-top:8px">${['m0','m1','m2','m3','sh'].map(k=>`<button data-rk="${k}" class="${resK===k?'act':''}">${k==='sh'?'🔩 '+fmt(G.shards||0):'⛏️'+MATN[+k[1]]+' '+fmt((G.mats||[])[+k[1]]||0)}</button>`).join('')}</div>
  <div class="row" style="align-items:center"><input id="cRes" class="inp" type="number" min="1" inputmode="numeric" placeholder="${T('amount')}"><button class="btn" id="cResAll">${T('give_all')}</button><button class="btn pri" id="cResGo">${T('give')}</button></div></div>`;
 S.main+=cgCard(C); // 18.11 (Влад): хто скільки й чого вніс у казну
 const tiers=Object.keys(K).filter(t=>K[t]>0).sort((a,b)=>a-b);
 const stor=`<div class="card"><h4>🗝️ ${T('clan_keys')}</h4><p class="hint">${T('clan_keys_hint')}</p>`+(tiers.length?tiers.map(t=>`<div class="row" style="margin-top:6px;align-items:center"><span style="flex:1.4">${T('tier',{n:t})}: <b>${K[t]}</b></span>${lead?`<input class="inp" data-ktq="${t}" type="number" min="1" max="${K[t]}" value="1" inputmode="numeric" style="width:64px;flex:0 0 64px"><button class="btn pri" data-ct="${t}">${T('take')}</button>${K[t]>1?`<button class="btn" data-cta="${t}">${T('take_all',{n:K[t]})}</button>`:''}`:''}</div>`).join('')+(lead?'':`<p class="hint" style="margin-top:8px">🔒 ${T('clan_take_lead')}</p>`):`<p class="hint">${T('clan_keys_empty')}</p>`)
  +(lead&&tiers.length?`<h4 style="margin-top:12px">🤝 ${T('key_give_t')}</h4><div class="row" style="align-items:center"><select id="kgP" class="inp"><option value="" disabled selected>${T('key_pick')}</option>${(C.members||[]).map(m=>`<option value="${m.id}">${esc(m.name)}${m.me?' ('+T('you')+')':''}</option>`).join('')}</select><select id="kgT" class="inp" style="flex:0 0 120px"><option value="" disabled hidden selected>— ${T('tier',{n:''}).trim()} —</option>${tiers.map(t=>`<option value="${t}">${T('tier',{n:t})} (${K[t]})</option>`).join('')}</select></div><div class="row" style="align-items:center"><input id="kgN" class="inp" type="number" min="1" value="1" inputmode="numeric" placeholder="${T('key_qty')}"><button class="btn pri" id="kgGo">${T('key_give')}</button></div>`:'')+'</div>';
 if(lead){const opts=C.craft.filter(x=>x.can);if(!opts.some(x=>x.t===craftT)&&opts.length)craftT=opts[opts.length-1].t;
  const cur=C.craft.find(x=>x.t===craftT);
  S.keys+=`<div class="card"><h4>⚒️ ${T('clan_craft')}</h4>`+(opts.length?`<div class="chips">${C.craft.map(x=>x.can?`<button data-cc="${x.t}" class="${x.t===craftT?'act':''}">${T('tier',{n:x.t})}</button>`:`<button disabled title="${esc(T('craft_lock',{n:x.t-1}))}">🔒 ${T('tier',{n:x.t})}</button>`).join('')}</div>${C.craft.some(x=>!x.can)?`<p class="hint">${T('craft_lock',{n:C.craft.find(x=>!x.can).t-1})}</p>`:''}
   ${cur.kd?`<p class="hint">🗝️ ${T('kd_note',{k:cur.kd})}</p>`:''}<div class="row"><button class="btn pri" data-cn="1" ${(C.clan.ash||0)>=cur.ash?'':'disabled'}>×1 · ⚱️${fmt(cur.ash)}</button><button class="btn" data-cn="5" ${(C.clan.ash||0)>=cur.ash5?'':'disabled'}>×5 · ⚱️${fmt(cur.ash5)}</button></div>
   <div class="row ckn" style="align-items:center;gap:8px;margin-top:8px"><input id="cKN" class="inp" type="number" min="1" max="500" step="1" inputmode="numeric" placeholder="${T('ckn_ph')}" style="flex:1;min-width:0"><button class="btn" id="cKMax">${T('ckn_max')}</button><button class="btn pri" id="cKGo" data-k1="${cur.ash}" disabled>⚒️ ×N</button></div><p class="hint">${T('clan_craft_hint')}</p>`:`<p class="hint">${T('clan_craft_none')}</p>`)+'</div>'}
 {const opts=C.craft.filter(x=>x.can); // 16.11 (Влад, ідея Влада-менеджера): кожен учасник купує ключі собі за свій Попіл — ціна як у казни
  if(opts.length){if(!opts.some(x=>x.t===kbT))kbT=opts[opts.length-1].t;const cur=C.craft.find(x=>x.t===kbT),a=G.ash||0;
   S.keys+=`<div class="card kbuy"><h4>🛒 ${T('kb_t')} <small class="hint">· ${T('kb_own')}</small></h4><div class="kbhave"><span>${T('kb_have')}</span><b>⚱️ ${fmt(a)}</b></div>
    <div class="chips">${C.craft.map(x=>x.can?`<button data-kbt="${x.t}" class="${x.t===kbT?'act':''}">${T('tier',{n:x.t})}</button>`:`<button disabled>🔒 ${T('tier',{n:x.t})}</button>`).join('')}</div>
    ${cur.kd?`<p class="hint">🗝️ ${T('kd_note',{k:cur.kd})}</p>`:''}<div class="row"><button class="btn pri" data-kbn="1" ${a>=cur.ash?'':'disabled'}>×1 · ⚱️${fmt(cur.ash)}</button><button class="btn" data-kbn="5" ${a>=cur.ash5?'':'disabled'}>×5 · ⚱️${fmt(cur.ash5)}</button></div>
    <div class="row ckn" style="align-items:center;gap:8px;margin-top:8px"><input id="kbN" class="inp" type="number" min="1" max="500" step="1" inputmode="numeric" placeholder="${T('ckn_ph')}" style="flex:1;min-width:0"><button class="btn" id="kbMax">${T('ckn_max')}</button><button class="btn pri" id="kbGo" data-k1="${cur.ash}" disabled>🛒 ×N</button></div>
    <p class="hint">${T('kb_hint')}</p></div>`}}
 S.keys+=stor; // 09.11 (Влад): крафт — над складом, щоб кнопки не з'їжджали вниз, коли на складі з'являються ключі
 const BL=C.builds||[],RS=C.clan.res||{m:[0,0,0,0],sh:0};
 const bldOk=c=>(C.clan.bank||0)>=c.gold&&(RS.m[c.mat]||0)>=c.matN&&(RS.sh||0)>=c.sh;
 const PJ=C.proj; // 10.11 (Влад): проєкт тижня клану
 if(PJ&&PJ.bon){const ms=Math.max(0,(PJ.end||0)-Date.now()),dd=Math.floor(ms/864e5),hh=Math.floor(ms%864e5/36e5),mm=Math.floor(ms%36e5/6e4);
  const ON=PJ.on||[],bt=b=>[b.xp?T('pj_xp',{n:b.xp}):'',b.atk?T('pj_atk',{n:b.atk}):'',b.gold?T('pj_gold',{n:b.gold}):''].filter(Boolean).join(', ');
  S.castle+=`<div class="card"><h4>🎯 ${T('pj_t')}</h4><p class="hint">${T('pj_hint')}</p>`+PJ.bon.map((b,i)=>`<div class="item" style="border-left-color:${ON.includes(i)?'#5a9a4a':'#c0563a'}"><div class="ic">${i<PJ.done?'✅':ON.includes(i)?'🟢':'🎯'}</div><div class="info"><div class="nm">${T('pj_st',{n:i+1})} · ${bt(b)}</div>${i===PJ.done&&PJ.cost!=null?`<div class="st">${T('bld_cost')}: 🏦${fmt(PJ.cost)}</div>`:''}${ON.includes(i)&&(PJ.till||[])[i]?`<div class="sub">${T('pj_till',{t:new Date(PJ.till[i]).toLocaleString(LOC(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})})}</div>`:i<PJ.done&&!ON.includes(i)?`<div class="sub">${T('pj_late')}</div>`:''}</div><div class="acts">${i===PJ.done&&PJ.cost!=null&&lead?`<button class="btn pri" data-pj="1" ${(C.clan.bank||0)>=PJ.cost?'':'disabled'}>⬆️</button>`:''}</div></div>`).join('')+`<p class="sub">⏳ ${T('pj_left',{t:T('dhm',{d:dd,h:hh,m:mm})})}</p></div>`}
 if(BL.length)S.castle+=`<div class="card"><h4>🏗️ ${T('clan_builds')}</h4><p class="hint">${T('clan_builds_hint')}</p>${relOf(C).some(r=>r.k==='seal')?'':`<p class="sub sealh">${T('seal_h')}</p>`}`+BL.map(b=>`<div class="item" style="border-left-color:#c0563a"><div class="ic bic">${cIc(b.k)}</div><div class="info"><div class="nm">${T('bld_'+b.k)} · ${T('lvl',{n:b.lvl})}/${b.max}</div><div class="bpr"><i style="width:${Math.round(Math.min(1,(b.lvl||0)/(b.max||1))*100)}%"></i></div><div class="sub">${T('bld_'+b.k+'_d',{n:b.nx!=null&&b.cost?b.nx:b.step,t:b.cur!=null?b.cur:b.step*b.lvl})}</div>${b.cost?`<div class="st">${T('bld_cost')}: 🏦${fmt(b.cost.gold)} · ⛏️${MATN[b.cost.mat]}×${fmt(b.cost.matN)} · 🔩${fmt(b.cost.sh)}</div>`:''}</div><div class="acts">${b.cost==null?`<span class="sub">${T('max_reached')}</span>`:lead?`<button class="btn pri" data-bk="${b.k}" ${bldOk(b.cost)?'':'disabled'}>⬆️</button>`:''}</div></div>`).join('')+'</div>';
 const AP=C.apps||[];
 if(lead&&AP.length)S.members+=`<div class="card"><h4>📨 ${T('clan_apps')} (${AP.length})</h4>`+AP.map(a=>`<div class="item" style="border-left-color:#4f93f2"><div class="ic">👤</div><div class="info"><div class="nm">${esc(a.name)}</div><div class="sub">${T('lvl',{n:a.lvl})} · ${T('stage',{n:a.stage})} · ${T('power',{n:fmt(a.power)})}</div></div><div class="acts"><button class="btn pri" data-ay="${a.id}">✓</button><button class="btn" data-an="${a.id}">✖</button></div></div>`).join('')+'</div>';
 const CL=C.clan;
 // посилання на Telegram-групу клану (картка 5): лише t.me, скарга — адміну
 // 14.11 (Влад): запрошення в клан посиланням + помітна картка групи клану в Telegram (на «Казні»)
 invH+=`<div class="card cinv"><h4>🔗 ${T('cinv_t')}</h4><p class="hint">${T('cinv_h')}</p><div class="cinvl" id="cInvL">${esc(clanLink(CL.id).replace('https://',''))}</div><div class="row"><button class="btn pri" id="cInvS">📤 ${T('cinv_share')}</button><button class="btn" id="cInvC">📋 ${T('cinv_copy')}</button></div></div>`;
 invH+=`<div class="card ctg"><h4>💬 ${T('clan_tg_t')}</h4>`+(CL.tg?`<p class="hint">${T('ctg_on')}</p><div class="row"><button class="btn pri" id="cTgGo">✈️ ${T('clan_tg_open')}</button><button class="btn" id="cTgRep">⚠️ ${T('clan_tg_rep')}</button></div>${C.role==='leader'?`<details class="ctgx"><summary>${T('ctg_change')}</summary><div class="row" style="align-items:center"><input id="cTg2" class="inp" type="url" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="64" placeholder="t.me/…" value="${esc(CL.tg||'')}" style="flex:1"><button class="btn" id="cTgSave">${T('save')}</button></div></details>`:''}`
  :C.role==='leader'?`<ol class="ctgs"><li>${T('ctg_s1')}</li><li>${T('ctg_s2')}</li><li>${T('ctg_s3')}</li></ol><div class="row" style="align-items:center"><input id="cTg2" class="inp" type="text" maxlength="64" placeholder="t.me/+AbCdEf…" style="flex:1"><button class="btn pri" id="cTgSave">${T('ctg_attach')}</button></div><p class="hint">${T('clan_tg_hint')}</p>`
  :`<p class="hint">${T('ctg_none')}</p>`)+`</div>`;
 if(C.role==='leader')S.members+=`<div class="card"><h4>⚙️ ${T('clan_set')}</h4><div class="chips" id="cMode">${['open','apply','closed'].map(m=>`<button data-cm="${m}" class="${(clanModeSel||CL.mode)===m?'act':''}">${T('clan_mode_'+m)}</button>`).join('')}</div>
  <p class="hint">${T('clan_mode_hint_'+(clanModeSel||CL.mode))}</p>
  <div class="row" style="align-items:center"><span style="flex:1">${T('clan_min_stage')}</span><input id="cMs" class="inp" type="number" min="0" max="80" inputmode="numeric" value="${CL.minStage||0}" style="flex:1"></div>
  <div class="row" style="align-items:center"><span style="flex:1">${T('clan_min_power')}</span><input id="cMp" class="inp" type="number" min="0" inputmode="numeric" value="${CL.minPower||0}" style="flex:1"></div>
  <div class="row"><button class="btn pri" id="cSet">${T('save')}</button></div></div>`;
 else S.members+=`<p class="hint">${T('clan_mode_'+CL.mode)}${CL.minStage?' · '+T('stage',{n:CL.minStage}):''}${CL.minPower?' · 💪 '+fmt(CL.minPower):''}</p>`;
 const MS=[...C.members].sort((a,b)=>(isOn(b.seen)-isOn(a.seen))),onN=MS.filter(m=>isOn(m.seen)).length; // 15.11: хто в грі — нагорі
 S.members+=`<div class="card"><h4>👥 ${T('members')}<span class="conl">🟢 ${T('m_onn',{n:onN})}</span></h4><p class="hint" style="margin:0 0 6px">${T('ch_write_h')}</p><details class="rkh"><summary>${T('rank_h_t')}</summary><p class="hint">${T('rank_h')}</p></details>`+MS.map(m=>{
  const canKick=!m.me&&(C.role==='leader'&&m.role!=='leader'||C.role==='officer'&&(m.role==='member'||m.role==='knight')),canRole=!m.me&&C.role==='leader';
  return `<div class="item${isOn(m.seen)?' mon':''}" style="border-left-color:${m.role==='leader'?'#f2a33a':m.role==='officer'?'#e2703a':m.role==='knight'?'#9aa7b8':'#555'}"><div class="cmrow"${m.me?'':` data-cmsg="${m.id}" data-cn="${esc(m.name)}"`}><div class="ic cav" data-mcard="${m.id}">${pAva(m.pf&&m.pf.av,m.pf&&m.pf.fr,44)}${isOn(m.seen)?'<i class="ondot"></i>':''}</div><div class="info"><div class="nm">${esc(m.name)}${m.me?' ('+T('you')+')':''}</div><div class="sub">${rankT(m)} · ${T('lvl',{n:m.lvl})} · ${T('stage',{n:m.stage})} · ${seenTxt(m.seen)}</div><div class="st">${T('power',{n:fmt(m.power)})} · ${T('given',{n:'💰'+fmt(m.given||0)+(m.givenAsh?' · ⚱️'+fmt(m.givenAsh):'')})}</div><div class="cmw">${m.me?'':`💬 ${T('ch_write')} · `}<span class="cmcard" data-mcard="${m.id}">🪪 ${T('pf_card')}</span></div></div></div>
   <div class="acts">${canRole&&m.role!=='officer'?`<button class="btn" data-cr="${m.id}" data-r="${m.role==='member'?'knight':'officer'}" title="${T('role_'+(m.role==='member'?'knight':'officer'))}">⬆️</button>`:''}${canRole&&m.role!=='member'?`<button class="btn" data-cr="${m.id}" data-r="${m.role==='officer'?'knight':'member'}" title="${T('role_'+(m.role==='officer'?'knight':'bearer'))}">⬇️</button>`:''}${canKick?`<button class="btn" data-ck="${m.id}" data-cn="${esc(m.name)}">✖</button>`:''}</div></div>`}).join('')+'</div>';
 // 14.11 (гравці): фільтри журналу клану за типом подій
 const LOGF={gold:['give'],ash:['giveash','rating'],keys:['craft','kbuy','take','givekey','keygift'],bld:['build','proj','giveres','relic'],ppl:['igive','join','leave','kick','accept','apply','reject','role','create','settings','tg','desc','mute']};
 const LG0=(C.log||[]).filter(x=>clogF==='all'||(LOGF[clogF]||[]).includes(x.kind)); // 06.12 (Влад «А»): 7 днів — з сервера (clanLogGet), поки вантажиться — 24 год з клану
 if(clogOpen&&!clgBusy&&(!clgRows||clgCid!==C.clan.id||Date.now()-clgAt>60e3)&&Date.now()-clgErr>15e3)setTimeout(()=>clgLoad(0),0);
 const LG=clgRows&&clgCid===C.clan.id?clgRows:LG0;let cday='';
 S.log+=`<details class="card clogd" id="cLogD"${clogOpen?' open':''}><summary><h4>📜 ${T('clan_log')}</h4></summary><div class="chips clogf">${['all','gold','ash','keys','bld','ppl'].map(k=>`<button data-clf="${k}" class="${clogF===k?'act':''}">${T('clf_'+k)}</button>`).join('')}</div>`+`<p class="hint lghint">${T('clan_log_7d')}</p>`+(LG.length?LG.map(x=>{const t=Date.parse(x.at),dd=lgDay(t),hd=dd!==cday?`<div class="lgday">${esc(dd)}</div>`:'';cday=dd;const d=new Date(t),p=n=>String(n).padStart(2,'0');return hd+`<div class="logl"><span>${p(d.getHours())}:${p(d.getMinutes())}</span> ${esc(clogTxt(x))}</div>`}).join(''):`<p class="hint">${clgBusy&&!clgRows?'⏳ '+T('log_loading_c'):T(clgRows?'clan_log_empty_7':'clan_log_empty')}</p>`)+(clgRows&&clgMore&&clgCid===C.clan.id?`<button class="btn lgmore" id="clgMore"${clgBusy?' disabled':''}>${clgBusy?'⏳':T('log_more')}</button>`:'')+'</details>';
 ftH+=`<div class="row"><button class="btn" id="cRef">🔄 ${T('refresh')}</button><button class="btn" id="cLeave">🚪 ${T('leave')}</button></div>`;
 if(C.role==='leader')ftH+=`<p class="hint">${T('clan_leader_hint')}</p>`;
 if(csub==='chat'){if($('chatRoot')&&CH.clan===C.clan.id){chPaint();renderSub();if(!CH.t&&!CH.busy)chPoll(1);return}S.chat=chShell()} // 14.11: чат клану — сам оновлюється, введене не губиться
 if(V&&V.cyc)S.cyc=cycHtml();
 if(csub==='race')S.race=crHtml(C); // 24.11 (Влад «А»): внесок кожного учасника в гонку кланів
 S.castle=zalaH(C)+cdH+S.castle;S.main+=S.keys;S.members=`<button class="cinvtop" id="cInvTop">🔗 ${T('cinv_t')}</button>`+S.members+invH+S.log+ftH; // критик 27.11: «🔗 Запросити» нагорі Учасників (рішення 14.11 «видно одразу») — прокручує до карткиS.keys=S.log=''; // 27.11 (Влад «А»): Замок = Зала реліквій + опис + проєкт і будівлі; Казна = внески + ключі; Учасники = заявки, налаштування, склад, запрошення, журнал
 if(fightIn()){cfLast=csub;const fc=V&&V.cyc?`<div class="chips cfch">${[['race','csub_race'],['cyc','csub_cyc']].map(([k,l])=>`<button data-cfs="${k}" class="${csub===k?'act':''}">${T(l)}</button>`).join('')}</div>`:'';if(S[csub])S[csub]=fc+S[csub]} // 27.11: «⚔️ Битви» — Гонка й Циклоп одним перемикачем (згодом — Цербер)
 if(!S[csub])csub='castle';h+=csub==='chat'?S[csub]:cDecor(S[csub]);
 {const lost=clanPaint(el,h);if(csub!=='chat')iconize(el);if(lost.length)clanLost(lost)} /* 18.11 (Влад): у клані ті самі намальовані значки ресурсів, що й у Кузні */renderSub(); // 13.11: не губимо введене при автооновленні клану
 if(csub==='chat')chMount(C);else chStop();
 el.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{const t=+b.dataset.ct,q=el.querySelector(`[data-ktq="${t}"]`),n=Math.floor(+(q&&q.value)||1);if(!(n>=1)){toast(T('bad_amount'));return}const sig='t'+t+'_'+n;clanAct('clanTake',{t,n,rk:rkFor(sig)},r=>{rkDone(sig,r);if(r&&r.out&&r.out.dup)toast(T('kg_dup'));const x=el.querySelector(`[data-ktq="${t}"]`);if(x&&Math.floor(+x.value||0)===n)x.value=x.defaultValue})}); // критик 6: після «Взяти» кількість знову 1 (поле тепер переживає перемальовку — другий тап не бере ще стільки ж)
 const kgGo=$('kgGo');if(kgGo)kgGo.onclick=()=>{if(!$('kgP').value){toast(T('key_pick_err'));return}if(!$('kgT').value){toast(T('kg_tpick'));return}const n=Math.floor(+$('kgN').value||0);if(!(n>=1)){toast(T('bad_amount'));return}
  const pid=+$('kgP').value,t=+$('kgT').value,who=(C.members||[]).find(m=>m.id===pid);const sig='g'+pid+'_'+t+'_'+n;clanAct('clanGiveKeys',{pid,t,n,rk:rkFor(sig)},r=>{rkDone(sig,r);haptic('light');toast(r&&r.out&&r.out.dup?T('kg_dup'):T('key_sent',{t,n,who:esc(who?who.name:'')}));const p=$('kgP'),q=$('kgN'),k=$('kgT'),left=+((((r&&r.out&&r.out.clan&&r.out.clan.keys)||{})[t])||0);if(p&&+p.value===pid)p.value='';if(q&&Math.floor(+q.value||0)===n)q.value=q.defaultValue;if(k&&r&&r.out&&r.out.clan&&!left&&+k.value===t)k.value=''})}; // критик 6: чистимо лише те, що й надіслали (новий вибір, зроблений під час запиту, лишається) // 07.12 (критик): після передачі — підтвердження й чиста форма, другий тап не передасть ще раз
 el.querySelectorAll('[data-cta]').forEach(b=>b.onclick=()=>(()=>{const t=+b.dataset.cta,sig='ta'+t;clanAct('clanTake',{t,all:1,rk:rkFor(sig)},r=>{rkDone(sig,r);if(r&&r.out&&r.out.dup)toast(T('kg_dup'))})})());
 {const rf=$('crRf');if(rf)rf.onclick=()=>{if(crBusy)return;if(Date.now()-crAt<3e4){toast(T('cr_wait30'));return}haptic('light');crGo=1;dirty.clan=1;flush()}} // 24.11: оновити «🏁 Гонку» — не частіше 30 с (сервер усе одно кешує 30 с)
 el.querySelectorAll('[data-cfs]').forEach(b=>b.onclick=()=>{const k=b.dataset.cfs;if(k===csub)return;haptic('light');csub=cfLast=k;if(k==='race'&&Date.now()-crAt>3e4)crGo=1;dirty.clan=1;window.scrollTo(0,0);showPane()}); // 27.11: перемикач усередині «Битв»
 el.querySelectorAll('[data-zr]').forEach(b=>b.onclick=()=>{const r=relOf(C).find(q=>q.k===b.dataset.zr);if(!r)return;haptic('light');relWin(r)}); // 27.11 (Влад): тап по реліквії — вікно «що дає, коли й за що»
 {const d=$('cLogD');if(d)d.ontoggle=()=>{const o=clogOpen;clogOpen=d.open;if(d.open&&!o&&(!clgRows||Date.now()-clgAt>60e3))clgLoad(0,1)}} // 27.11: журнал лишається розгорнутим після автооновлення клану
 el.querySelectorAll('[data-cyo]').forEach(b=>b.onclick=()=>cycDo('cycOpen',{d:+b.dataset.cyo}));
 el.querySelectorAll('[data-cyj]').forEach(b=>b.onclick=()=>cycDo('cycJoin',{id:+b.dataset.cyj}));
 el.querySelectorAll('[data-cyl]').forEach(b=>b.onclick=()=>cycDo('cycLeave',{id:+b.dataset.cyl}));
 el.querySelectorAll('[data-cyk]').forEach(b=>b.onclick=()=>{const p=(cycData.open||[]).find(q=>q.id===+b.dataset.cyk),m=p&&p.members.find(q=>q.id===+b.dataset.cykp);if(!m)return; // 23.11 (Влад): лідер прибирає учасника до старту
  modal(`<h3>❌ ${T('cyc_kick')}</h3><p>${T('cyc_kick_q',{n:esc(m.name)})}</p>`,T('cyc_kick'),()=>cycDo('cycKick',{id:p.id,p:m.id},()=>toast(T('cyc_kick_ok',{n:m.name}))))});
 el.querySelectorAll('[data-cys]').forEach(b=>b.onclick=()=>cycDo('cycStart',{id:+b.dataset.cys},r=>cycRes(r.out.cage?{...r.out.fight,cage:r.out.cage}:r.out.fight,r.out.mine)));
 el.querySelectorAll('[data-cyr]').forEach(b=>b.onclick=()=>{const x=(cycData.done||[]).find(q=>q.id===+b.dataset.cyr);if(!x)return;api('cycLog',{id:x.id}).then(r=>cycRes(r.out&&r.out.fight||x.res)).catch(()=>{if(x.res)cycRes(x.res)})}); // 23.11: повтор бою з журналом
 if(csub==='cyc')live('cyc',()=>api('cycInfo').then(r=>r.out),o=>{if(same(o,cycData))return false;const was=(cycData&&cycData.open||[]).find(p=>p.me&&!p.mine);cycData=o;if(was){const dn=(o.done||[]).find(x=>x.id===was.id&&x.me&&x.res);if(dn&&dn.id>cyfSeen&&!document.querySelector('.cfx,.sfx,.zfx'))setTimeout(()=>cyfPlay(dn.id,G&&G.cyf&&G.cyf.id===dn.id?G.cyf.rw:null),200)}return true},8000); // 23.11: учасник, що чекав у загоні, бачить бій одразу
 el.querySelectorAll('[data-clf]').forEach(b=>b.onclick=()=>{if(clogF===b.dataset.clf)return;clogF=b.dataset.clf;clgRows=null;clgMore=false;haptic('light');dirty.clan=1;flush();clgLoad(0,1)});
 {const m=$('clgMore');if(m)m.onclick=()=>{haptic('light');clgLoad(1,1);dirty.clan=1;flush()}}
 el.querySelectorAll('[data-pj]').forEach(b=>b.onclick=()=>{const P=clanData.proj,go=()=>clanAct('clanProj',{s:P.done,cost:P.cost},()=>{toast(T('pj_done'));haptic('medium')}).then(r=>{if(!r){clanData=null;dirty.clan=1}}); // 10.11: підтвердження; після помилки — свіжі дані клану
  modal(`<div class="big">🎯</div><p>${T('pj_ask',{p:fmt(P.cost),n:P.done+1})}</p>`,T('pj_pay'),go)});
 el.querySelectorAll('[data-bk]').forEach(b=>b.onclick=()=>clanAct('clanBuild',{k:b.dataset.bk},()=>{toast(T('bld_done'));haptic('medium')}));
 el.querySelectorAll('[data-ay]').forEach(b=>b.onclick=()=>clanAct('clanApp',{id:+b.dataset.ay,ok:true}));
 el.querySelectorAll('[data-an]').forEach(b=>b.onclick=()=>clanAct('clanApp',{id:+b.dataset.an,ok:false}));
 el.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{clanModeSel=b.dataset.cm;renderClan()});
 if($('cSet'))$('cSet').onclick=()=>{const m=clanModeSel||C.clan.mode;clanModeSel=null;clanAct('clanSettings',{mode:m,minStage:+$('cMs').value||0,minPower:+$('cMp').value||0,tg:$('cTg')?$('cTg').value.trim():undefined},()=>toast(T('saved')))};
 if($('cInvC'))$('cInvC').onclick=()=>{copyText(clanLink(C.clan.id));haptic('light')};
 if($('cInvS'))$('cInvS').onclick=()=>{const u=clanLink(C.clan.id),t=T('cinv_msg',{c:C.clan.name}),w=tg(),sh='https://t.me/share/url?url='+encodeURIComponent(u)+'&text='+encodeURIComponent(t);if(w&&w.openTelegramLink)w.openTelegramLink(sh);else window.open(sh,'_blank','noopener')};
 if($('cDescEd'))$('cDescEd').onclick=()=>clanDescWin(C);
 if($('cInvTop'))$('cInvTop').onclick=()=>{const c=document.querySelector('.card.cinv');if(!c)return;haptic('light');c.scrollIntoView({behavior:'smooth',block:'center'});c.classList.remove('flash');void c.offsetWidth;c.classList.add('flash')};
 if($('cTgSave'))$('cTgSave').onclick=()=>{const v=$('cTg2').value.trim(),CL2=C.clan;if(!v&&!CL2.tg){toast(T('ctg_empty'));return}clanAct('clanSettings',{mode:CL2.mode,minStage:CL2.minStage||0,minPower:CL2.minPower||0,tg:v},()=>{toast(T(v?'ctg_saved':'ctg_removed'));haptic('medium')})};
 if($('cTgGo'))$('cTgGo').onclick=()=>{const u=C.clan.tg;if(!/^https:\/\/t\.me\//.test(u||''))return;const w=tg();if(w&&w.openTelegramLink)w.openTelegramLink(u);else window.open(u,'_blank','noopener')};
 if($('cTgRep'))$('cTgRep').onclick=()=>modal(`<div class="big">⚠️</div><p>${T('clan_tg_rep_ask')}</p>`,T('clan_tg_rep'),()=>act('clanReport',{clan:C.clan.id},()=>toast(T('clan_tg_rep_done'))),null,'crep');
 cgBind();
 const haveRes=k=>k==='sh'?Math.floor(G.shards||0):Math.floor((G.mats||[])[+k[1]]||0);
 el.querySelectorAll('[data-rk]').forEach(b=>b.onclick=()=>{resK=b.dataset.rk;renderClan()});
 if($('cResAll'))$('cResAll').onclick=()=>{$('cRes').value=haveRes(resK)};
 if($('cResGo'))$('cResGo').onclick=()=>{const n=Math.floor(+$('cRes').value||0);if(n<1)return;if(n>haveRes(resK)){toast(ERR.no_mats);return}clanAct('clanGiveRes',{k:resK,n},()=>toast(T('res_given')))};
 if($('cAshAll'))$('cAshAll').onclick=()=>{$('cAsh').value=Math.floor(G.ash||0)};
 ['cgClose','cgClose2'].forEach(k=>{if($(k))$(k).onclick=()=>{cgData=null;renderClan()}}); // 30.11 (Влад): список вкладів можна згорнути — тап по заголовку
 if($('cgOpen'))$('cgOpen').onclick=()=>api('clanGifts').then(r=>{cgData=r.out;clanAns();renderClan()}).catch(e=>toast(errT(e)));
 el.querySelectorAll('[data-cgp]').forEach(b=>b.onclick=()=>{cgP=b.dataset.cgp;renderClan()});el.querySelectorAll('[data-cgs]').forEach(b=>b.onclick=()=>{cgS=b.dataset.cgs;renderClan()});
 if($('cAshGo'))$('cAshGo').onclick=()=>{const a=Math.floor(+$('cAsh').value||0);if(a<1)return;if(a>(G.ash||0)){toast(ERR.no_ash+': ⚱️'+fmtX(G.ash));return}clanAct('clanGiveAsh',{amt:a})};
 /* 18.12: кнопку «Внести» тепер вішає cgBind (множник K/M/B/T) */
 el.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{craftT=+b.dataset.cc;renderClan()});
 el.querySelectorAll('[data-kbt]').forEach(b=>b.onclick=()=>{kbT=+b.dataset.kbt;renderClan()});
 {const kc=(clanData.craft||[]).find(x=>x.t===kbT);if(kc){const k1=kc.ash,inp=$('kbN'),go=$('kbGo'),mx=Math.min(500,Math.floor((G.ash||0)/k1));
  const upd=()=>{const n=Math.floor(+inp.value||0);go.disabled=!(n>=1&&n<=mx);go.textContent=n>=1?`🛒 ×${n} · ⚱️${fmt(n*k1)}`:'🛒 ×N'};
  if(inp){inp.oninput=upd;$('kbMax').onclick=()=>{inp.value=mx||'';upd();if(!mx)toast(ERR.no_ash)};go.onclick=()=>kbAsk(kbT,Math.floor(+inp.value||0),k1);if(inp.value)upd()} // 16.11 (скрін Влада): автооновлення клану зберігає введене число, а кнопку малює заново — перераховуємо
  el.querySelectorAll('[data-kbn]').forEach(b=>b.onclick=()=>{const n=+b.dataset.kbn;kbAsk(kbT,n,n===5?kc.ash5/5:k1)})}}
 // 14.11 (Влад): крафт N ключів за раз — поле, «Макс» (скільки дозволяє Попіл казни), ціна наживо
 if($('cKN')){const inp=$('cKN'),go=$('cKGo'),k1=+go.dataset.k1||1,cAsh=(C.clan&&C.clan.ash)||0,mx=Math.max(0,Math.min(500,Math.floor(cAsh/k1)));
  const upd=()=>{const n=Math.floor(+inp.value||0);go.disabled=!(n>=1&&n<=500&&n*k1<=cAsh);go.textContent=n>=1?`⚒️ ×${fmt(n)} · ⚱️${fmt(n*k1)}`:'⚒️ ×N'};inp.oninput=upd;upd();
  $('cKMax').onclick=()=>{inp.value=mx||'';upd();if(!mx)toast(ERR.clan_no_ash||T('err',{e:'clan_no_ash'}))};
  go.onclick=()=>{const n=Math.floor(+inp.value||0),t=craftT;if(go.disabled||n<1)return;go.disabled=true;go.textContent='⏳';haptic('light');clanAct('clanCraft',{t,n},()=>toast(T('craft_ok',{n,t,k:((clanData&&clanData.clan&&clanData.clan.keys)||{})[t]||n})))?.finally?.(()=>{dirty.clan=1;flush()})}}
 el.querySelectorAll('[data-cn]').forEach(b=>b.onclick=()=>{if(b.disabled)return;const n=+b.dataset.cn,t=craftT,bs=el.querySelectorAll('[data-cn]');bs.forEach(x=>x.disabled=true);b.textContent='⏳';haptic('light');clanAct('clanCraft',{t,n},()=>toast(T('craft_ok',{n,t,k:((clanData&&clanData.clan&&clanData.clan.keys)||{})[t]||n})))?.finally?.(()=>{dirty.clan=1;flush()})}); // 09.11 (відео Влада): відповідь ~1–2 с без жодного відгуку — тепер ⏳, кнопки блокуються, підтвердження
 el.querySelectorAll('[data-mcard]').forEach(b=>b.onclick=e=>{e.stopPropagation();openCard({p:+b.dataset.mcard})}); // 04.12: картка гравця з «Учасників»
 el.querySelectorAll('[data-cmsg]').forEach(b=>b.onclick=()=>{const n=b.dataset.cn,id=+b.dataset.cmsg;chFrom=csub;csub='chat';dirty.clan=1;showPane();let k=0;const w=()=>{if($('chText'))chMention(n,id);else if(++k<20)setTimeout(w,100)};w()}); // 20.11 (гравець): зі списку учасників одразу в чат зі згадкою саме цього гравця
 el.querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>modal(`<div class="big">✖</div><h3>${T('kick_q',{n:esc(b.dataset.cn||'')})}</h3><p class="hint">${T('kick_note')}</p>`,T('kick_yes'),()=>clanAct('clanKick',{pid:+b.dataset.ck}),null,'kick')); // 18.11 (гравець Хасан): підтвердження, щоб не виключити випадково
 el.querySelectorAll('[data-cr]').forEach(b=>b.onclick=()=>clanAct('clanRole',{pid:+b.dataset.cr,role:b.dataset.r}));
 if($('cRef'))$('cRef').onclick=()=>{clanData=null;renderClan()};
 if($('cLeave'))$('cLeave').onclick=()=>modal(`<div class="big">🚪</div><h3>${T('leave_q')}</h3><p class="hint">${T(C.role==='leader'?'leave_leader':'leave_hint')}</p>`,T('leave'),()=>clanAct('clanLeave',{}));
}

// ---------- арена й рейтинги ----------
let arenaInfo=null,arenaLoaded=false,topKind='stage',topBusy=false;const topData={};
/* 14.12 (Влад «А де оновлений магазин арени!?»): Лавку повернуто після відкату — сервер її не відкочував */
// 11.12 (Влад «а, а, а»): Лавка арени — підвкладка з картками, ліміт кожного товару на тиждень (пн 00:00 UTC), уламки яєць → яйце
let arSub='fight';
const LV_IMG={chest:'res/chest3',gem:'res/cat',stone:'gems/a1',tmk:'res/tmk',egg:'eggs/egg_c',egg_r:'eggs/egg_r',ess:'res/ess',fl:'eggs/frag_l',fy:'eggs/frag_y'},LV_GEM=['a','h','d','c'];
const lvImg=(k,g)=>`<img src="assets/${k==='stone'&&g?'gems/'+g+'1':LV_IMG[k]}.webp?v=1" alt="">`;
const lvWeekEnd=()=>{const d=new Date(),w=(d.getUTCDay()+6)%7;return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-w+7)};
function lavkaHtml(A){const S=A.lavka;if(!S)return `<p class="hint">${T('loading')}</p>`;
 let h=`<div class="card lvk"><div class="lvh"><div><h4>🏪 ${T('lv_t')}</h4><p class="hint">${T('lv_hint',{t:tLeft(lvWeekEnd()-Date.now())})}</p></div><div class="lvpts"><b>🎖️ ${A.pts}</b><span>${T('arena_pts')}</span></div></div><div class="lvgrid">`;
 for(const k of S.order||[]){const it=S.items[k];if(!it)continue;const out=it.left<=0,cant=A.pts<it.pts;
  h+=`<button class="lvt${out?' out':''}${k==='fl'||k==='fy'?' lvfr':''}" data-lv="${k}" ${out?'disabled':''}><span class="lvi">${lvImg(k)}${it.n>1?`<em>×${it.n}</em>`:''}</span><b>${T('lv_'+k)}</b><small>${out?T('lv_out'):T('lv_left',{n:it.left,m:it.w})}</small><span class="lvp${cant&&!out?' no':''}">🎖️ ${it.pts}</span></button>`}
 h+=`</div></div><div class="card lvk"><h4>🥚 ${T('lv_frag_t')}</h4>`+['l','y'].map(e=>{const n=(S.eggf||{})[e]||0,need=S.frag||20,ok=n>=need;
  return `<div class="lvfrag"><span class="lvi">${lvImg('f'+e)}</span><div class="lvfi"><b>${T('lv_f'+e)}</b><div class="cbar"><i style="width:${Math.min(100,n/need*100)}%"></i></div><small>${n} / ${need} · ${T('lv_f'+e+'_h')}</small></div><button class="btn${ok?' pri':''}" data-lvx="${e}" ${ok?'':'disabled'}>${T('lv_swap')}</button></div>`}).join('')+`</div>`;
 return h}
function lavkaBuy(k){const A=V.arena,S=A&&A.lavka,it=S&&S.items[k];if(!it||it.left<=0)return;let n=1,g='';
 const mx=()=>Math.max(1,Math.min(it.left,Math.floor(A.pts/it.pts)||1)),cost=()=>n*it.pts;
 const upd=()=>{const N=$('lvN'),Sm=$('lvS'),ok=$('mok'),art=$('lvArt');if(N)N.textContent=n;if(Sm)Sm.innerHTML=`🎖️ ${cost()}`;if(art)art.innerHTML=lvImg(k,g);if(ok){ok.textContent='🛒 '+T('lv_buy')+' · 🎖️'+cost();ok.classList.toggle('dim',A.pts<cost())}
  document.querySelectorAll('#mbox [data-lvg]').forEach(b=>b.classList.toggle('act',b.dataset.lvg===g));if($('lvM'))$('lvM').disabled=n<=1;if($('lvP'))$('lvP').disabled=n>=it.left};
 const html=`<div class="lvbuy"><div class="lvbig" id="lvArt">${lvImg(k,g)}</div><h3>${T('lv_'+k)}${it.n>1?' ×'+it.n:''}</h3><p class="hint">${T('lvd_'+k,{s:G.maxStage})}</p>${k==='stone'?`<div class="chips lvg">${LV_GEM.map(t=>`<button data-lvg="${t}">${gemIc(t+'1')} ${T('gem_'+t)}</button>`).join('')}<button data-lvg="">🎲 ${T('lv_rnd')}</button></div>`:''}
${it.left>1?`<div class="pglv lvq"><span>${T('lv_qty')}</span><button class="btn" id="lvM">−</button><b id="lvN">1</b><button class="btn" id="lvP">+</button><button class="btn" id="lvMax">${T('lv_max')}</button></div>`:''}
<div class="chrow lvsum"><span>${T('lv_total')}: <b id="lvS">🎖️ ${it.pts}</b></span><span class="sub">${T('lv_have')}: 🎖️ ${A.pts} · ${T('lv_left',{n:it.left,m:it.w})}</span></div></div>`;
 modal(html,'🛒 '+T('lv_buy'),()=>{if(A.pts<cost()){toast(T('lv_no_pts',{n:cost()-A.pts}));return false}const q=n,gg=g;
  act('arenaShop',{item:k,n:q,...(k==='stone'&&gg?{g:gg}:{})},r=>{const o=r.out||{};haptic('light');
   if(k==='fl'||k==='fy'){const e=k==='fl'?'l':'y',have=(((V.arena||{}).lavka||{}).eggf||{})[e]||0;toast(T('lv_frag_got',{x:T('lv_'+k),n:have,m:(S.frag||20)}));return}
   toast('✓ '+T('lv_'+k)+(it.n>1?' ×'+(it.n*q):q>1?' ×'+q:'')+(o.got?' '+o.got.map(x=>gemIc(x)).join(''):''))})},
  ()=>{if($('lvM'))$('lvM').onclick=()=>{n=Math.max(1,n-1);haptic('light');upd()};if($('lvP'))$('lvP').onclick=()=>{n=Math.min(it.left,n+1);haptic('light');upd()};if($('lvMax'))$('lvMax').onclick=()=>{n=mx();haptic('light');upd()};
   document.querySelectorAll('#mbox [data-lvg]').forEach(b=>b.onclick=()=>{g=b.dataset.lvg;haptic('light');upd()});upd()},'lvbuy')}
function lavkaSwap(e){act('eggFrag',{e},()=>{haptic('heavy');
 modal(`<div class="lvbuy"><div class="lvbig lvegg">${e==='l'?'<img src="assets/pet_egg_leg.webp?v=1" alt="">':`<img src="assets/eggs/egg_y.webp?v=1" alt="">`}</div><h3>${T('lv_egg_got',{e:eggN(e)})}</h3><p class="hint">${T('lv_egg_got_h',{e:eggN(e)})}</p></div>`,'🐣 '+T('lv_to_inc'),()=>{const keep=lastSub.bag;petView='main';petTab='inc';lastSub.bag='pet';document.querySelector(tabBtn('bag')).click();lastSub.bag=keep},null,'lvegg')})}
function renderArena(){
 const A=V.arena,el=$('p-arena');
 if(!A||G.maxStage<A.stage){el.innerHTML=`<div class="empty">${T('arena_unlock',{n:A?A.stage:10})}</div>`;return}
 if(!arenaLoaded){arenaLoaded=true;el.innerHTML=`<div class="empty">${T('loading')}</div>`;act('arena',{},r=>{arenaInfo=r.out});return}
 const dv=arenaInfo&&!(A.fix&&!A.rating)?T('div_'+arenaInfo.div)+' · '+T('top_pct',{p:arenaInfo.top}):arenaInfo?T('pass_pts_s'):'';
 let h=`<div class="card arenah"><div><b>🏆 ${A.rating}</b><span>${dv}</span></div><div><b>⚔️ ${A.left}/${A.daily}</b><span>${T('fights_left')}</span></div><div><b>🎖️ ${A.pts}</b><span>${T('arena_pts')}</span></div></div>
 <div class="row" style="margin:0 0 8px;align-items:center"><span class="hint" style="flex:2;margin:0">${T('arena_w_l',{w:A.w,l:A.l})}</span>${A.fix?'':`<button class="btn" id="aRef">🔄 ${T('refresh')}</button>`}</div>`; // 26.12 (Влад): A.fix — фіксовані очки з тижня 28.12, нові суперники лише після бою
 h+=`<div class="chips mtabs arsub"><button data-arsub="fight" class="${arSub==='fight'?'act':''}">⚔️ ${T('sub_pvp')}</button><button data-arsub="shop" class="${arSub==='shop'?'act':''}">🏪 ${T('lv_tab')}</button></div>`;
 if(arSub==='shop'&&A.lavka){h+=lavkaHtml(A);el.innerHTML=h;el.querySelectorAll('[data-arsub]').forEach(b=>b.onclick=()=>{arSub=b.dataset.arsub;haptic('light');renderArena()});if($('aRef'))$('aRef').onclick=()=>act('arenaRefresh',{},r=>{arenaInfo=r.out});
  el.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{haptic('light');lavkaBuy(b.dataset.lv)});el.querySelectorAll('[data-lvx]').forEach(b=>b.onclick=()=>lavkaSwap(b.dataset.lvx));return}
 const myF=A.myFp||H.power;if(A.myFp)h+=`<p class="hint" style="margin:0 0 8px">${T('arena_myfp',{n:fmt(A.myFp)})}</p>`; // 26.11 (Влад «А»): Сила в бою — без вихованця й урону по босах
  if(A.fix)h+=`<p class="hint" style="margin:0 0 8px">${T(A.fix.quiet?'arena_fix_q':'arena_fix_s',A.fix)}</p>`;
  if(!A.left)h+=`<p class="hint" style="margin:0 0 8px;color:#f2c14e">${T('arena_no')}</p>`; // 01.01: чому «До бою» тьмяна
  if(A.bestFp)h+=`<p class="hint" style="margin:0 0 8px;color:#f2c14e">${T('arena_weak',{n:fmt(A.myFp),b:fmt(A.bestFp)})}</p>`; // 01.01: герой слабший, ніж був за добу
  A.opps.forEach((o,i)=>{const of=o.fp||o.power,c=o.ch?(o.ch>=75?'#56c271':o.ch>=50?'#f2c14e':'#e0484e'):of>myF*1.05?'#e0484e':of<myF*0.95?'#56c271':'#f2c14e'; // 21.12 (Влад): колір — за шансом перемоги (o.ch, рахує сервер); без ch — за Силою, як раніше
  h+=`<div class="item${o.sk?' arsk-it':''}" style="border-left-color:${c}">${o.sk?arSkIc(o.sk):`<div class="ic">${penI(o.pn,30)||'🛡️'}</div>`}<div class="info"><div class="nm">${o.sk&&o.pn?penI(o.pn,16):''}${o.sb?skBdg(o.sb):''}${esc(o.name)}</div><div class="sub">${o.sh?T('arena_sh'):T('lvl',{n:o.lvl})+' · 🏆 '+o.rating}</div><div class="st" style="color:${c}">${o.fp?T('arena_fp',{n:fmt(o.fp)}):T('power',{n:fmt(o.power)})}${o.ch?`<br><b>${T('arena_ch',{n:o.ch})}</b>`:''}</div></div><div class="acts"><button class="btn arcard" data-aoc="${i}" title="${T('pf_card')}">🪪</button><button class="btn pri" data-af="${i}" ${A.left&&!busy?'':'disabled'}>${T('to_fight')}</button></div></div>`});
 h+=`<div class="card"><h4>🎖️ ${T('arena_shop')}</h4><div class="row" style="margin-top:6px;align-items:center"><span style="flex:2">🎟️ ${T('ticket')}<br><span class="hint" style="margin:0">${T('ticket_hint')}</span></span><button class="btn" id="aTk" ${G.ash>=A.ticket&&!busy?'':'disabled'}>⚱️ ${A.ticket}</button></div>`+(A.lavka?`<div class="row" style="margin-top:8px"><button class="btn pri" id="aLv">🏪 ${T('lv_open')} · 🎖️ ${A.pts}</button></div>`:'')+Object.entries(A.lavka?{}:A.shop).map(([k,v])=>`<div class="row" style="margin-top:6px;align-items:center"><span style="flex:2">${T('shop_'+k)}</span><button class="btn" data-ab="${k}" ${A.pts>=v.pts?'':'disabled'}>🎖️ ${v.pts}</button></div>`).join('')+'</div>';
 h+=`<div class="card"><h4>🗓️ ${T('season')}</h4><p class="hint" style="margin:0">${T(A.fix?'season_fix_h':'season_hint',{t:tLeft(A.seasonEnd-Date.now())})}</p></div>`;
 h+=`<p class="hint">${T(A.fix?'arena_fix_h':'arena_hint',{n:A.daily,w:A.win,l:A.lose,pr:A.pair||3,fw:A.fix&&A.fix.w,fl:A.fix&&A.fix.l})}</p>`;
 el.innerHTML=h;
 if($('aRef'))$('aRef').onclick=()=>act('arenaRefresh',{},r=>{arenaInfo=r.out});
 el.querySelectorAll('[data-arsub]').forEach(b=>b.onclick=()=>{arSub=b.dataset.arsub;haptic('light');renderArena()});if($('aLv'))$('aLv').onclick=()=>{arSub='shop';haptic('light');renderArena()};
 $('aTk').onclick=()=>act('arenaTicket',{},r=>{toast('🎟️ +1 · ⚱️ −'+r.out.price);haptic('light')});
 el.querySelectorAll('[data-af]').forEach(b=>b.onclick=()=>act('arenaFight',{i:+b.dataset.af},r=>pvpResult(r.out)));
 el.querySelectorAll('[data-aoc]').forEach(b=>b.onclick=()=>{const o=A.opps[+b.dataset.aoc];if(o)openCard({ao:+b.dataset.aoc,n:o.name})}); // 04.12: картка суперника
 el.querySelectorAll('[data-ab]').forEach(b=>b.onclick=()=>act('arenaShop',{item:b.dataset.ab},r=>{toast('✓ '+T('shop_'+b.dataset.ab)+(r.out&&r.out.got?' '+r.out.got.map(k=>gemIc(k)).join(''):''));haptic('light')}));
}
function pvpResult(o){
 const mySk=o.mySk||(G.sk&&G.sk.on)||'';
 modal(`<h3>${o.win?'🏆':'💀'} ${T(o.win?'pvp_win':'pvp_lose')}</h3>${duelHtml(mySk,o.opp.sk||'',T('hero_name'),o.opp.name)}
 <div class="pvp"><div><span>${penI(V&&V.pen,18)}${esc(T('hero_name'))}</span><div class="hpb"><i id="pA" style="width:100%;background:linear-gradient(90deg,#2f9a52,#5fd07c)"></i></div></div><div><span>${penI(o.opp.pn,18)}${o.opp.sb?skBdg(o.opp.sb):''}${esc(o.opp.name)} · ${T('lvl',{n:o.opp.lvl})}</span><div class="hpb"><i id="pD" style="width:100%"></i></div></div></div>
 <p>${o.quiet?'🏆 '+T('arena_fix_q'):o.pair?'🏆 '+T('pvp_pair',{pr:(V&&V.arena&&V.arena.pair)||3}):`🏆 <b>${o.delta>=0?'+':''}${o.delta}</b>${o.rating!=null?' → '+o.rating:''}`} · 🎖️ +${o.pts}</p>`,T('ok'),null,()=>{
  let ha=o.hpA,hd=o.hpD;const step=Math.min(110,2600/Math.max(1,o.ev.length));
  o.ev.forEach((e,i)=>setTimeout(()=>{if(e[1]===0)hd-=e[2];else ha-=e[2];const a=$('pA'),d=$('pD');if(a)a.style.width=Math.max(0,ha/o.hpA*100)+'%';if(d)d.style.width=Math.max(0,hd/o.hpD*100)+'%';duelHit(e[1]===0?'dOp':'dMe',e[1]===0?mySk:o.opp.sk||'',e[3])},650+i*step));
 });
 haptic(o.win?'heavy':'medium');
}
const usdF=x=>'$'+(LANG==='en'?Number(x).toFixed(2):Number(x).toFixed(2).replace('.',',')); // 16.11: сума призу з пулу
// ===== Жнива (з 23.11): тижневий рейтинг активності — очки за дії, пороги для всіх, гроші топ-10 у 3 дивізіонах =====
const ZH_TH=[300,1000,2000,3000,4500,6000,8000,10000],ZH_THR=[{ash:30,ch:[2,2]},{ash:80,ch:[3,3]},{ash:150,egg:'c'},{ash:250,egg:'r'},{ash:100,ch:[3,4],tmk:30},{ash:150,egg:'r',tmk:40},{ash:200,ess:2,tmk:50},{ash:250,scroll:1,tmk:60}],ZH_X2D=['dng','arena','dq','sw','chest','ad','find']; // 24.11: копія ZH.th/thR/x2 сервера на випадок неповних даних
const ZH_K=['dng','ddng','cyc','dq','arena','pa','sw','chest','find','ad','clan'],ZH_I={dng:'🕳️',ddng:'📅',cyc:'👁️',dq:'📜',arena:'⚔️',pa:'🐺',sw:'🐸',chest:'🧰',find:'🐾',ad:'📺',clan:'🏰'},ZH_DV=['I','II','III'];let zhDv=0;
function zhRew(r){return ['⚱️'+r.ash,r.ch?'🧰'+r.ch[1]+' '+T(r.ch[0]>=3?'zh_ch_e':'zh_ch_r'):'',r.egg?'🥚 '+T('egg_'+r.egg):'',r.tmk?RIS('tmk')+r.tmk:'',r.ess?RIS('ess')+r.ess:'',r.scroll?RIS('scroll')+r.scroll:''].filter(Boolean).join(' · ')} // 05.12: з тижня 07.12 — пороги 4 500–10 000 з Мітками, Есенцією, Сувоєм
function zhCard(d){const Z0=V&&V.zh;if(!Z0||!Z0.live)return'';const Z={th:ZH_TH,thR:ZH_THR,got:0,x2:ZH_X2D[(new Date().getUTCDay()+6)%7],norm:{},c:{},...Z0}; // 24.11: запасні пороги/нагороди — якщо сервер не прислав (збій f253bc2), вкладка не падає
 const nx=Z.th.find(v=>Z.pts<v),can=Z.th.some((v,i)=>Z.pts>=v&&!(Z.got&(1<<i)));
 let h=`<div class="card zh"><div class="dd-art" style="background-image:url(assets/news/n11.jpg?v=1)"></div><h4>${RIS('zh')} ${T('zh_t')}</h4><p class="hint">${T('zh_hint')}</p>
 ${Z.quiet?`<p class="hint" style="color:#f2c14e">⏸ ${T('zh_quiet')}</p>`:''}
 <div class="zh-pts"><b>${fmtX(Math.floor(Z.pts))}</b><span>${T('zh_week_pts')}</span></div>
 <p class="sub">${T('zh_today',{d:Z.day,c:Z.cap})}${Z.x2?' · '+T('zh_x2',{a:ZH_I[Z.x2]+' '+T('zh_k_'+Z.x2)}):''}</p>
 <div class="zh-th">${Z.th.map((v,i)=>{const got=Z.got&(1<<i),ok=Z.pts>=v;return `<div class="${got?'got':ok?'ok':''}"><b>${got?'✅':ok?'🎁':'🔒'} ${v}</b><span>${zhRew(Z.thR[i])}</span></div>`}).join('')}</div>
 ${can?`<div class="row"><button class="btn pri glow" id="zhClaim" ${busy?'disabled':''}>🎁 ${T('claim_all')}</button></div>`:nx?`<p class="sub">${T('zh_next',{n:fmtX(Math.ceil(nx-Z.pts))})}</p>`:''}
 <details class="zh-how"><summary>${T('zh_how')}</summary><p class="hint">${T('zh_how_hint',{c:Z.cap})}</p>${ZH_K.filter(k=>(k!=='cyc'||(V&&V.cyc))&&(k!=='pa'||Z.norm.pa)).map(k=>{const c=(Z.c&&Z.c[k])||0,[f,hf]=Z.norm[k]||[0,0],dn=c>=f&&!hf,ls=c>=f&&hf; /* 23.11 (Влад «А»): норму дня виконано — видно одразу */
  return `<div class="zh-k${dn?' zh-done':''}"><span>${ZH_I[k]} ${T('zh_k_'+k)}</span><i>${T('zh_kp_'+k,k==='clan'&&Z.cm?{g:fmt(Z.cm.gold),a:Z.cm.ash,n:Z.cm.mn,m:MATN[Z.cm.m],s:fmt(Z.cm.sh),k:(Z.norm.clan&&Z.norm.clan[0])||3}:undefined)}${dn?`<em>✅ ${T('zh_k_done')}</em>`:ls?`<em class="ls">⬇ ${T('dzh_over')}</em>`:''}</i><small>${dn?'✅ '+f:c}/${f}</small></div>`}).join('')}</details>
 ${'ok' in Z?`<p class="hint">${Z.ok&&!V.twin?T(Z.one?'zh1_ok':'zh_cash_ok',{l:Z.lv}):T(Z.one?'zh1_no':'zh_cash_no')}</p>`:''}</div>`;
 return h}
function zhList(d){
 let h='';const dv=(d.div||[]),pot=d.dpot||0;
 if(d.one&&!ZH_TWO)return ''; // 11.12 (ідея гравця, Влад): один список — гроші й Попіл в «Усіх гравцях», як на Арені (zhOneHead)
 if(d.one&&dv.length){ // 29.11 (Влад): з тижня 30.11 — один грошовий рейтинг Жнив без дивізіонів, топ-30
  const t=(d.top||[]).filter(r=>r.dv===1);
  h+=`<div class="card"><h4>💵 ${T('zh1_t',{n:d.cn||30})}</h4><p class="hint">${T('zh1_hint',{s:usdF(pot),n:d.cn||30})}</p>`;
  h+=t.length?'<div class="rank">'+t.map(r=>`<div class="${r.me?'me':''}${rcrC(r.pn)}${r.ck?' pck':''}"${r.ck?` data-ck="${r.ck}"`:''}><b>${r.place<=3?['🥇','🥈','🥉'][r.place-1]:r.place}</b>${r.pf?pAva(r.pf.av,r.pf.fr,32):''}${rpenI(r.pn)}<span>${esc(r.name)}${r.pf&&r.pf.tt?pTitle(r.pf.tt,1):''} <small style="opacity:.6">${T('lvl',{n:r.lvl})}</small>${r.usd?` <small style="color:#7ee08a">${usdF(r.usd)}</small>`:''}</span><i>${fmtX(r.v)}</i></div>`).join('')+'</div>':`<p class="hint">${T('zh_div_empty')}</p>`;
  if(d.me&&d.me.drn)h+=`<p class="sub">${T('zh1_me',{p:d.me.drn})}</p>`;
  return h+'</div>'}
 if(dv.length){if(!zhDv)zhDv=(d.me&&d.me.dv)||1;
  h+=`<div class="card"><h4>💵 ${T('zh_div_t')}</h4><p class="hint">${T('zh_div_hint',{s:usdF(pot)})}</p><div class="chips">${dv.map(x=>`<button data-zdv="${x.dv}" class="${x.dv===zhDv?'act':''}">${ZH_DV[x.dv-1]} · ${T('zh_lv_r',{a:x.lo,b:x.hi})}</button>`).join('')}</div>`;
  const t=(d.top||[]).filter(r=>r.dv===zhDv);
  h+=t.length?'<div class="rank">'+t.map(r=>`<div class="${r.me?'me':''}${rcrC(r.pn)}${r.ck?' pck':''}"${r.ck?` data-ck="${r.ck}"`:''}><b>${r.place<=3?['🥇','🥈','🥉'][r.place-1]:r.place}</b>${r.pf?pAva(r.pf.av,r.pf.fr,32):''}${rpenI(r.pn)}<span>${esc(r.name)}${r.pf&&r.pf.tt?pTitle(r.pf.tt,1):''} <small style="opacity:.6">${T('lvl',{n:r.lvl})}</small>${r.usd?` <small style="color:#7ee08a">${usdF(r.usd)}</small>`:''}</span><i>${fmtX(r.v)}</i></div>`).join('')+'</div>':`<p class="hint">${T('zh_div_empty')}</p>`;
  if(d.me&&d.me.dv)h+=`<p class="sub">${T('zh_me_dv',{d:ZH_DV[d.me.dv-1],p:d.me.drn})}</p>`;
  h+='</div>'}
 return h}
const ZH_TWO=0; // 1 — повернути окремий список «Грошові призи — топ-30» (до 11.12)
// 11.12: заголовок єдиного списку Жнив — пояснення про гроші топ-30 і твоє грошове місце; грошові місця, що не влізли в топ-50 списку, — внизу
function zhOneHead(d){const pot=d.dpot||0;return `<h4 class="zh-all">🏆 ${T('zh_all1')}</h4><p class="hint">${T('zh1_hint',{s:usdF(pot),n:d.cn||30})}</p>`+(d.me&&d.me.drn?`<p class="sub">${T('zh1_me',{p:d.me.drn})}</p>`:'')}
function zhOneTail(d,row){const seen=new Set((d.rows||[]).filter(r=>r.drn).map(r=>r.drn)),t=(d.top||[]).filter(r=>r.dv===1&&r.drn&&r.drn<=(d.cn||30)&&!seen.has(r.drn));
 return t.length?`<p class="sub" style="margin-top:10px">💵 ${T('zh1_more')}</p><div class="rank">${t.map(r=>row({...r,place:0,cash:r.drn})).join('')}</div>`:''}
let zhFirst=1;
// 23.11 (Влад: «У рейтингу додай окремо гонка кланів»): Жнива + Циклоп 15 найкращих учасників клану (у клані 3+ дні) — ті самі місця, що й нагороди неділі
let crData=null,crAt=0,crBusy=0,crFor=0,crGo=0; // 24.11: вкладка «🏁 Гонка» в Клані — дані clanRace (лише читання, відповідь без екрана — тому chatApi, не api); тягнемо при відкритті вкладки (якщо дані старші 30 с), кнопкою 🔄 (не частіше 30 с) і раз на 5 хв, поки вкладка відкрита
function crHtml(C){
 const cid=C.clan.id;
 if((!crData||crFor!==cid||crGo||Date.now()-crAt>3e5)&&!crBusy){crBusy=1;const u=crGo||!crData||crFor!==cid;crGo=0;chatApi('clanRace').then(o=>{crData=o||{err:1}}).catch(()=>{crData={err:1}}).finally(()=>{crAt=Date.now();crFor=cid;crBusy=0;if(u)clanAns();dirty.clan=1;flush()})}
 const D=crData&&crFor===cid?crData:null,rb=`<button class="btn" id="crRf" style="flex:0 0 auto;padding:6px 10px" aria-label="🔄"${crBusy?' disabled':''}>${crBusy?'⏳':'🔄'}</button>`;
 if(!D)return `<div class="empty">${T('loading')}</div>`;if(D.clan===false)return `<div class="empty">${T('race_noclan')}</div>`;
 if(D.err||!D.wk)return `<div class="card"><h4 style="display:flex;align-items:center;gap:8px"><span style="flex:1">🏁 ${T('cyc_race')}</span>${rb}</h4><p class="hint">${T('race_soon')}</p></div>`;
 if(racePz(D.wk))return `<div class="card"><h4>🏰 ${T('race_pause_t')}</h4><p class="hint">${T(String(D.wk)>'2026-12-14'?'race_pause2':'race_pause')}</p></div>`; // 03.12 (Влад): гонка кланів — пауза з тижня 07.12
 const p2=n=>String(n).padStart(2,'0'),w0=new Date(D.wk+'T00:00:00Z'),w1=new Date(w0.getTime()+6*864e5),wl=w0.getUTCMonth()===w1.getUTCMonth()?`${p2(w0.getUTCDate())}–${p2(w1.getUTCDate())}.${p2(w1.getUTCMonth()+1)}`:`${p2(w0.getUTCDate())}.${p2(w0.getUTCMonth()+1)}–${p2(w1.getUTCDate())}.${p2(w1.getUTCMonth()+1)}`;
 const ms=Math.max(0,(D.left||0)-(Date.now()-crAt)),dd=Math.floor(ms/864e5),hh=Math.floor(ms%864e5/36e5),mm=Math.floor(ms%36e5/6e4),dt=t=>{const d=new Date(t);return `${p2(d.getUTCDate())}.${p2(d.getUTCMonth()+1)} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())} UTC`};
 const rcy=cyWk(D.wk),rtw=twWk(D.wk),rsc=scWk(D.wk),rzv=zvWk(D.wk),pts=r=>rsc||rcy||rtw||rzv?`<small style="opacity:.65">${rzv?'🕸️':rtw?'🗼':rcy?'👁️':'🦂'} ${fmt(r.cy)}</small>`:`<small style="opacity:.65">🌾 ${fmt(r.zh)} · 👁️ ${fmt(r.cy)}</small>`; // 29.11: гонка — лише Скорпіон
 let h=`<div class="card"><h4 style="display:flex;align-items:center;gap:8px"><span style="flex:1">🏁 ${T('cyc_race')} <small class="hint">· ${wl}</small></span>${rb}</h4>`;
 h+=D.place?`<p><b>${T('cr_place',{p:D.place,n:D.n,v:fmt(D.v)})}</b>${D.bank?` · <span style="color:var(--gold)">${T('cr_bank',{a:D.bank})}</span>`:''}</p>${D.pa?`<p class="sub">🎁 ${T(D.place===1?'cr_pa1':D.place<=5?'cr_pa5':'cr_pa',{a:D.pa,m:D.min})}</p>`:''}`:`<p class="hint">${T('cr_noplace')}</p>`;
 h+=D.past?`<p class="hint">⏸ ${T('race_pause_t')}. ${T(rcy||rtw||rzv?'race_past_cy':'race_past')}</p>`:`<p class="sub">⏳ ${T('prize_reset',{t:T('dhm',{d:dd,h:hh,m:mm})})}</p><p class="hint">${T('cr_h',{n:D.top,m:D.min})}</p>`; // 07.12 (Влад): гонка на паузі — показуємо підсумок останньої (Скорпіон), хто в клані був активний
 const petOn=D.pet!=null?!!D.pet:!scWk(D.wk),pN=petOn&&D.place>=1&&D.place<=5?RACE_PET_TOP[D.place-1]:0; if(petOn)h+=`<p class="sub cr-pet">${D.egg?'<img src="assets/eggs/egg_y.webp?v=1" alt="" style="width:18px;height:18px;vertical-align:-4px">':petIc('cyc',0,1)} ${T(D.egg?'cr_egg':'cr_pet',{m:D.min})}${pN?` <b>${T('cr_pet_n',{n:pN})}</b>`:''}</p>`; // 29.11 (Влад): за тиждень Скорпіона Циклопеня поки не видається — сервер D.pet=0, рядок і 🐾 сховано // 28.11: Циклопеня найактивнішим топ-5
 if(D.x)h+=`<p class="hint">${T('cr_x')}</p>`;
 const R=D.rows||[];
 h+=R.length?'<div class="rank">'+R.map(r=>(r.rn===D.top+1?`<div style="justify-content:center;opacity:.7"><small>── ${T('cr_out',{n:D.top})} ──</small></div>`:'')+`<div class="${r.me?'me':''}"${r.top?'':' style="opacity:.6"'}><b>${r.rn<=3&&r.s>0?['🥇','🥈','🥉'][r.rn-1]:r.rn}</b><span>${esc(r.name)}${r.me?` <small>(${T('you')})</small>`:''}<br>${pts(r)}</span><i>${fmt(r.s)}${r.top?' ✅':''}${r.pz?' 🎁':''}${pN&&r.pz&&r.rn<=pN?' 🐾':''}</i></div>`).join('')+'</div>':`<p class="hint">${T('cr_none')}</p>`;
 if(D.cut)h+=`<p class="hint">${T('cr_cut',{n:D.top,v:fmt(D.cut)})}</p>`;
 if(!D.past&&(D.wait||[]).length)h+=`<p class="sub" style="margin-top:10px">${T('cr_wait_t')}</p><div class="rank">${D.wait.map(w=>`<div class="${w.me?'me':''}" style="opacity:.75"><b>⏳</b><span style="white-space:normal">${esc(w.name)}${w.me?` <small>(${T('you')})</small>`:''}<br>${pts(w)}<br><small style="opacity:.65">${T('cr_from',{d:dt(w.at)})}</small></span><i>${fmt(w.s)}${w.pz?' 🎁':''}</i></div>`).join('')}</div>`;
 if((D.late||[]).length)h+=`<p class="sub" style="margin-top:10px">${T('cr_late_t')}</p><p class="hint">${D.late.map(w=>`${w.me?'<b>':''}${esc(w.name)}${w.me?'</b>':''}`).join(', ')}</p>`;
 return h+'</div>'}
const RACE_BANK=[1000,700,500,300,300];
function raceSub(r){return (r.place<=5?` <small style="color:var(--gold)">🏦⚱️${RACE_BANK[r.place-1]}</small>`:'')+`<br><small style="opacity:.65">${r.zh!=null?(twWk((topData.race||{}).wk)?`🗼 ${fmt(r.cy)} · `:zvWk((topData.race||{}).wk)?`🕸️ ${fmt(r.cy)} · `:raceSc?`🦂 ${fmt(r.cy)} · `:`🌾 ${fmt(r.zh)} · 👁️ ${fmt(r.cy)} · `):''}👥${r.lvl||0}</small>`}
const racePz=w=>String(w||'')>='2026-12-07'&&String(w)!=='2026-12-14'&&String(w)!=='2026-12-21'&&String(w)!=='2026-12-28'; // 14.12 (Влад): тиждень 14–20.12 — жива гонка на очках Циклопа, решта з 07.12 — пауза
function raceCard(d){if(d&&racePz(d.wk))return `<div class="card"><h4>🏰 ${T('race_pause_t')}</h4><p class="hint">${T(String(d.wk)>'2026-12-14'?'race_pause2':'race_pause')}</p></div>`; // 03.12 (Влад): гонку кланів на паузу з тижня 07.12
 scWk(d.wk);twWk(d.wk);const rzv=zvWk(d.wk),rcy=cyWk(d.wk)||rzv,m=d.my,ms=Math.max(0,d.resetIn||0),dd=Math.floor(ms/864e5),hh=Math.floor(ms%864e5/36e5),mm=Math.floor(ms%36e5/6e4);
 let my='';if(m){const sc=m.s!=null?m.s:Math.floor((m.zh||0)+(m.cy||0));my=`<p><b>${T('race_my',{zh:fmt(m.zh||0),cy:fmt(m.cy||0),s:fmt(sc)})}</b></p><p class="hint">${!m.clan?T('race_noclan'):m.late?T('race_late'):!m.ok?T('race_new'):sc>=300?T('race_ok'):T('race_need',{n:fmt(300-sc)})}</p>`}
 const pv=(d.prev||[]).length?`<p class="sub">${T('race_prev')} ${d.prev.map(x=>`${x.place<=3?['🥇','🥈','🥉'][x.place-1]:x.place+'.'} ${esc(x.name)}`).join(' · ')}</p>`:'';
 const ls=(d.last||[]).filter(x=>x.kind==='racem');const lm=ls.length?`<p class="sub">${T('prize_last')} ${ls.map(x=>'🏰 #'+x.place+' ⚱️'+x.ash).join(', ')}</p>`:'';
 return `<div class="card"><h4>🏰 ${T('cyc_race')}</h4>${my}<p class="hint">${T('cyc_race_h')}</p>${rcy?`<p class="sub cr-pet">${petIc('cyc',0,1)} ${T('cr_pet',{m:300})}</p>`:''}<p class="sub">⏳ ${T('prize_reset',{t:T('dhm',{d:dd,h:hh,m:mm})})}</p>${pv}${lm}</div>`}
// 26.12 (Влад): тиждень 28.12 — арена героїв без грошей, топ-15 отримує подарунки (сервер: d.gifts = L.AR_GIFT); додатково до Попелу за місця
function arGifts(L){const im=(p,n)=>`<span class="argi"><img src="assets/${p}.webp?v=1" alt="">${n}</span>`;
 return `<h4 style="margin-top:12px">🎁 ${T('arg_t')}</h4><p class="hint">${T('arg_h')}</p>`+L.map(x=>`<div class="arg"><b>${x.from===x.to?x.from:x.from+'–'+x.to}</b><div>${im('res/ash','+'+x.ash)}${x.er?im('eggs/egg_r','×'+x.er):''}${x.ec?im('eggs/egg_c','×'+x.ec):''}${['tf','ts','th'].map(k=>im('res/'+k,'×'+x.tm)).join('')}<span class="argi">🎖️ +${x.pts}</span>${x.inc?`<span class="argi">🐣 ${T('arg_inc',{h:x.inc})}</span>`:''}</div></div>`).join('')+`<p class="hint">${T('arg_k')}</p>`}
// 27.12 (Влад): вкладки рейтингів — намальовані плитки 4 в ряд; угорі активності тижня, нижче постійні; додано Арену звірів (дані — дія paTop)
const RK_IC={zh:'res/zh',parena:'ach/pets',rating:'ach/arena',race:'clan/race',power:'clan/barracks',stage:'ach/stage',lvl:'ach/lvl',clan:'clan/members'};
const rkKinds=()=>[...(V&&V.zh&&V.zh.live?['zh']:[]),...(window.trnOn&&trnOn()&&window.PA_TOP?['parena']:[]),'rating','race','power','stage','lvl','clan'];
const rkTabs=()=>`<div class="rktabs">${rkKinds().map(k=>`<button data-tk="${k}" class="${k===topKind?'act':''}" aria-pressed="${k===topKind}"><img src="assets/${RK_IC[k]}.webp?v=1" alt="" decoding="async"><span>${k==='parena'||k==='rating'?T('rk_'+k):T('top_'+k).replace(/^[^\p{L}]+/u,'')}</span></button>`).join('')}</div>`;
const rkApi=k=>(k==='parena'?api('paTop',{}).then(r=>({...r.out,kind:'parena'})).catch(()=>({kind:'parena',rows:[],err:1})):api('top',{kind:k}).then(r=>r.out));
// шапка Арени звірів: пул, правила й твій стан — ті самі тексти, що й у «Рейтингу тижня» самої Арени
function paHead(d){const n=d.min||10,m=d.me,ok=m&&m.cp,u=new Date(),q=u.getUTCDay()===0&&u.getUTCHours()>=19;/* 28.12: пауза нд 19:00 – пн 00:00 UTC, як rateQuiet на сервері */return `${q?`<p class="hint warn">⏸ ${T('pa_quiet')}</p>`:''}<p class="hint">${T('pa_ash_h',{n}).replace(/:\s*$/,'.')}</p><p class="hint">${d.pot>0?T('pa_pot',{u:usdF(d.pot).slice(1),n:d.cn||25}):T('pa_pot0')}</p>${d.pot>0&&d.cashNeed&&(d.cashN||0)<d.cashNeed?`<p class="hint warn">${T('pa_cash_need',{n:d.cashNeed,k:d.cashN||0})}</p>`:''}<p class="hint">${T('pa_top_h',{n})}</p><p class="sub">${G.maxStage<10?T('pa_unlock',{n:10}):ok?T('pa_ok_me'):((m&&m.f)||0)<n?T('pa_need_f',{k:n-((m&&m.f)||0)}):T('pa_need_g')}</p>`}
function renderRank(){
 if(zhFirst&&V&&V.zh&&V.zh.live){zhFirst=0;if(topKind==='stage')topKind='zh'} // з 23.11 рейтинги відкриваються на Жнивах
 const el=$('p-top'),d0=topData[topKind],pa=topKind==='parena',d=pa&&d0&&!d0.err?{...d0,kinds:['parena'],prizes:PA_TOP.ash(),resetIn:PA_TOP.left()}:d0,aw=(topKind==='rating'||pa)&&d&&d.week,val=r=>topKind==='zh'||topKind==='race'?fmtX(r.v):topKind==='power'||topKind==='clan'?fmt(Math.floor(r.v)):aw&&d.fix?Number(r.v):aw?(Number(r.v)>0?'+':'')+Number(r.v)+`<small style="opacity:.6"> · ${Number(r.r)}</small>`:r.v; // 16.11: арена — приріст за тиждень · рейтинг
 let h=rkTabs();
 if(!d){h+=`<div class="empty">${T('loading')}</div>`;
  if(!topBusy){topBusy=true;rkApi(topKind).then(o=>{topData[o.kind]=o}).catch(e=>{toast(errT(e));return slp(5000)}).finally(()=>{topBusy=false;dirty.top=1})}}
 else{
  live('top:'+topKind,()=>rkApi(topKind),o=>{if(o.err)return false;if(same(o,topData[o.kind]))return false;topData[o.kind]=o;return o.kind===topKind});
  const kinds=(d.kinds||[]).concat('clan'),hasPrize=kinds.includes(topKind),P=topKind==='clan'?(d.clanPrizes||[]):(d.prizes||[]);
  const prizeOf=pl=>{const x=P.find(q=>pl>=q.from&&pl<=q.to);return x?x.ash:0};
  if(topKind==='race')h+=raceCard(d); // 23.11 (Влад): гонка кланів окремо в Рейтингах
  else if(d.prizes){const ms=Math.max(0,d.resetIn||0),dd=Math.floor(ms/864e5),hh=Math.floor(ms%864e5/36e5),mm=Math.floor(ms%36e5/6e4);
   h+=`<div class="card"><h4>🏆 ${T('prize_t')}</h4>${pa?'':`<p class="hint">${T('prize_hint')}</p>`}${hasPrize?`<div class="chips">${P.map(q=>`<span class="chip">${q.from===q.to?q.from:q.from+'–'+q.to}: ⚱️${q.ash}</span>`).join('')}</div>`:`<p class="hint">${T('prize_none')}</p>`}
   ${pa?paHead(d):aw?`<p class="hint">${T(d.fix?'top_fix_w':'top_rating_w',{n:d.arenaMin||20})}</p><p class="hint">${T('top_rating_f',{f:d.me?Number(d.me.f)||0:0,n:d.arenaMin||20})}</p>`:''}${aw&&d.gifts?arGifts(d.gifts):''}${d.first?`<p class="hint">${T('top_first')}</p>`:''}${d.pot>0&&topKind!=='zh'&&!pa?`<p class="hint">${T('cash_rank',{s:usdF(d.pot),n:d.cn||20})}</p>`:''}<p class="sub">⏳ ${T('prize_reset',{t:T('dhm',{d:dd,h:hh,m:mm})})}</p>${(d.last||[]).length?`<p class="sub">${T('prize_last')} ${(d.last||[]).map(x=>x.kind==='racem'?'🏰 '+T('cyc_race')+' #'+x.place+' ⚱️'+x.ash:x.kind==='race'?'':/^zh\d$/.test(x.kind)?(String(x.week||'')>='2026-12-07'?T('top_zh'):'🌾 '+T('zh_dv_n',{d:ZH_DV[+x.kind[2]-1]}))+' #'+x.place:T('top_'+(x.kind==='max_stage'?'stage':x.kind))+' #'+x.place+' ⚱️'+x.ash).filter(Boolean).join(', ')}</p>`:''}</div>`}
  const row=r=>{const pl=aw?(r.cp||0):r.place,pA=hasPrize&&(aw?r.cp&&prizeOf(r.cp):prizeOf(r.place)),pz=[pA?`<small style="color:var(--gold)">⚱️${pA}</small>`:'',r.usd?`<small style="color:#7ee08a">${usdF(r.usd)}</small>`:'',aw&&d.gifts&&r.cp&&r.cp<=15?'<small>🎁</small>':'',pa&&!r.cp&&r.f<(d.min||10)?`<small style="opacity:.75">${T('pa_fights_n',{n:r.f})}</small>`:''].filter(Boolean).join(' '); /* 27.12: призи — другим рядком, щоб довге ім'я їх не обрізало */ return `<div class="${r.me?'me':''}${rcrC(r.pn)}${r.ck?' pck':''}"${r.ck?` data-ck="${r.ck}"`:''}${aw&&!r.cp?' style="opacity:.55"':''}><b>${r.cash?'<small>💵'+r.cash+'</small>':!pl?'—':pl<=3?['🥇','🥈','🥉'][pl-1]:pl}</b>${r.pf?pAva(r.pf.av,r.pf.fr,32):''}${rpenI(r.pn)}<span>${r.frm==='moon'&&!r.pf?FRM_MOON:''}${r.sb?skBdg(r.sb):''}${esc(r.name)}${r.pf&&r.pf.tt?pTitle(r.pf.tt,1):''}${topKind==='zh'&&r.dv&&!d.one?` <small style="opacity:.6">· ${ZH_DV[r.dv-1]}</small>`:''}${topKind==='race'?raceSub(r):''}${pz?`<small class="rkpz">${pz}</small>`:''}</span><i>${val(r)}</i></div>`};
  if(topKind==='zh'){let zc='',zl='';try{zc=zhCard(d)}catch(e){console.error('zhCard',e)}try{zl=zhList(d)}catch(e){console.error('zhList',e)}h=h.replace('<div class="card">',zc+'<div class="card">')+zl} // 24.11: збій картки Жнив не ламає всю вкладку й кнопки
  if(pa&&d.err){el.innerHTML=h+`<div class="empty">${T('pa_err')}</div><div class="row"><button class="btn" id="tRef">🔄 ${T('refresh')}</button></div>`;rkBind(el);return}
  if(topKind==='race'&&(!('my' in d)||d.err)){el.innerHTML=h.replace(raceCard(d),'')+`<div class="empty">${T('race_soon')}</div>`;rkBind(el);return} // 23.11: сервер ще без гонки / збій
  const zh1=topKind==='zh'&&d.one&&!ZH_TWO;
  h+=(topKind==='zh'?(zh1?zhOneHead(d):`<h4 class="zh-all">🏆 ${T('zh_all')}</h4>`):'')+'<div class="rank">'+(d.rows.length?d.rows.map(row).join(''):`<div class="empty">${T('zh_empty')}</div>`)+'</div>';
  if(zh1)h+=zhOneTail(d,row);
  if(d.me&&!d.rows.some(r=>r.me))h+='<div class="rank" style="margin-top:8px">'+row(d.me)+'</div>';
  h+=`<p class="hint">${T(topKind==='race'?'race_total':'top_total',{n:d.total})}</p><div class="row"><button class="btn" id="tRef">🔄 ${T('refresh')}</button></div>`}
 el.innerHTML=h;
 rkBind(el);
 el.querySelectorAll('[data-zdv]').forEach(b=>b.onclick=()=>{zhDv=+b.dataset.zdv;renderRank()});
 el.querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>openCard({k:b.dataset.ck})); // 04.12: картка гравця
 if($('zhClaim'))$('zhClaim').onclick=()=>act('zhClaim',{},r=>{haptic('heavy');toast(T('zh_got',{a:((r.out||{}).got||[]).reduce((a,x)=>a+x.ash,0)}));delete topData.zh;dirty.top=1});
}
function rkBind(el){el.querySelectorAll('[data-tk]').forEach(b=>b.onclick=()=>{haptic('light');topKind=b.dataset.tk;renderRank()});const tr=$('tRef');if(tr)tr.onclick=()=>{delete topData[topKind];renderRank()}}

// дія на сервері: блокує кнопки, показує помилки
async function act(a,args,ok){
 if(busy)return;busy=true;renderBoss();
 try{const r=await api(a,args);clanUsrAt=Date.now();ok&&ok(r);afterSync(r);return r}catch(e){toast(errT(e));if(args&&args.lot&&mktData&&String(e&&e.message||e).includes('market_gone')){mktData={...mktData,lots:mktData.lots.filter(l=>l.id!==args.lot)};dirty.market=1;setTimeout(flush,50)}if(e&&(e.code==='price_changed'||String(e.message||e).includes('price_changed')))setTimeout(()=>sync(),50);if(/wb_fled/.test(String(e&&e.message||e))){wbData=null;setTimeout(()=>sync(true),50)}if(/ad_gap|ad_limit|inc2_paused|inc2_rent_end|no_egg|pet_ready|pet_ash_done|exp_speed_lim|exp_done|exp_price/.test(String(e&&e.message||e)))setTimeout(()=>sync(true),50)}finally{busy=false;clanAns();renderBoss();paintArena()}
}

// ---------- модалки ----------
const queue=[];
// 13.11 (ідея GameFi, Влад «А»): у знятій речі камені — пропонуємо перенести в нову за ціну вилучення
function gemMoveAsk(o){if(!o||!o.pairs)return;const n=o.moved+o.back,bk=o.back?`<p class="hint">${T('gm_mv_back',{b:o.back})}</p>`:'';
 if((G.ash||0)<o.cost){modal(`<div class="big">💎</div><p>${T('gm_mv_noash',{n,c:fmt(o.cost)})}</p>`,'OK',null,null,'gmmv');return}
 modal(`<div class="big">💎</div><p>${T('gm_mv_q',{n,c:fmt(o.cost)})}</p>${bk}`,T('gm_mv_go'),()=>act('gemMove',{pairs:o.pairs},r=>{haptic('light');toast(T('gm_mv_ok',{m:r.out.moved,c:fmt(r.out.cost)})+(r.out.back?' · '+T('gm_mv_bk',{b:r.out.back}):''))}),null,'gmmv')}
// ---------- 19.12: Горн перековки Матеріалу I–IV; 20.12 (Влад): плавка йде в часі — 200 од./год, 60 каменів I за почату годину (сервер — logic.ts MFORGE, mfB) ----------
let mfF=3,mfT=2,mfN=100,mfTick=0,mfAt=0;
const mfGems=()=>['a','h','d','c'].reduce((a,t)=>a+((G.gems||{})[t+V.mforge.cfg.fire.gemL]||0),0);
const mfNow=()=>Date.now()+(V.mforge&&V.mforge._d||0);
const mfB=()=>V.mforge&&V.mforge.b;
const mfDone=B=>Math.min(B.n,Math.floor(B.n*Math.max(0,mfNow()-B.t0)/B.d));
const mfOld=()=>Math.max(0,(V.mforge&&V.mforge.left||0)-(Date.now()-mfAt));
const mfLeft=()=>{const B=mfB();return B?Math.max(0,B.t0+B.d-mfNow()):0};
const mfDot=()=>fsub!=='melt'&&!!mfB()&&!mfLeft(); // 28.12: крапка на «Плавильні», коли партія Горна готова
const mfClock=ms=>{const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':':'')+String(m).padStart(h?2:1,'0')+':'+String(x).padStart(2,'0')};
const mfHrs=ms=>{const m=Math.ceil(ms/60e3),h=Math.floor(m/60);return h&&m%60?T('mf_hm',{h,m:m%60}):h?T('mf_h',{n:h}):T('mf_m',{n:m})};
const mfMaxN=()=>Math.floor(V.mforge.cfg.speed*V.mforge.cfg.fire.maxMs/V.mforge.cfg.fire.ms);
function mfCost(f,t,n){const C=V.mforge.cfg,up=t>f,st=Math.abs(t-f),c=up?C.up:C.down;let made=0;for(let i=0;i<st;i++)made+=n*Math.pow(c.rate,i);const ms=Math.ceil(n*C.fire.ms/C.speed);return{up,st,take:n*Math.pow(c.rate,st),souls:Math.round(c.souls*made),rate:c.rate,per:c.souls,ms,gems:Math.ceil(Math.max(0,ms-mfOld())/C.fire.ms)*C.fire.gems}}
function mfMax(f,t){if(f===t)return 0;const c=mfCost(f,t,1);return Math.max(0,Math.min(mfMaxN(),Math.floor(((G.mats||[])[f]||0)/c.take),Math.floor((G.souls||0)/c.souls)))}
function mfFireHtml(){const F=V.mforge.cfg.fire,B=mfB(),gm=mfGems(),old=mfOld();
 if(!B)return `<div class="mffire cold"><div class="mffst"><b>${T('mf_idle_t')}</b><small>${T('mf_idle_s')}</small></div>
  <div class="mffuel"><span>${T('mf_fuel',{g:F.gems})}</span><em><img src="assets/gems/a1.webp?v=1" alt="">${fmt(gm)}</em></div>${old?`<p class="mfold">${T('mf_left',{t:mfClock(old)})}</p>`:''}</div>`;
 const d=mfDone(B),k=d-B.got,pc=Math.floor(100*d/B.n),left=mfLeft();
 return `<div class="mffire hot"><div class="mfembers"><i></i><i></i><i></i></div>
  <div class="mffst"><b>${T('mf_busy_t',{n:fmt(B.n),a:MATN[B.f],b:MATN[B.t]})}</b>${left?`<span class="mfclock" id="mfclock">${mfClock(left)}</span>`:`<small>${T('mf_ready')}</small>`}</div>
  <div class="mfbar"><i id="mfbar" style="width:${pc}%"></i><span id="mfprog">${fmt(d)} / ${fmt(B.n)}</span></div>
  <div class="mffbtn"><button id="mftake"${k>0?'':' disabled'}>${T('mf_take',{n:fmt(k)})}</button>${left?`<button id="mfstop" class="ghost">${T('mf_stop')}</button>`:''}</div></div>`}
function mfHtml(){
 const M=G.mats||[],c=mfCost(mfF,mfT,mfN),mx=mfMax(mfF,mfT),busy=!!mfB()&&mfLeft()>0,okM=(M[mfF]||0)>=c.take,okS=(G.souls||0)>=c.souls,gm=mfGems(),okG=gm>=c.gems,can=!busy&&okM&&okS&&okG;
 const tile=(i,side)=>{const on=side==='f'?i===mfF:i===mfT,off=side==='t'&&i===mfF;return `<button class="mft${on?' on':''}${off?' off':''}" data-mf${side}="${i}"${off?' disabled':''}><img src="assets/res/m${i+1}.webp?v=1" alt=""><b>${MATN[i]}</b><small>${fmt(M[i]||0)}</small></button>`};
 const need=(ic,l,n,h,ok)=>`<div class="mfneed${ok?'':' bad'}">${ic}<b>${fmt(n)}<i>/${fmt(h)}</i></b><span>${l}</span></div>`;
 return `<div id="mfw" class="mfw${busy?' cold':''}"><div class="mfhead"><h3>${T('mf_t')}</h3><p>${T('mf_lead')}</p></div>
  ${mfFireHtml()}
  <div class="mfwork"><div class="mflab">${T('mf_from')}</div><div class="mfrow">${[0,1,2,3].map(i=>tile(i,'f')).join('')}</div>
  <div class="mfanvil ${c.up?'up':'dn'}"><div class="mfside"><img src="assets/res/m${mfF+1}.webp?v=1" alt=""><b>${fmt(c.take)}</b><small>${T('mat_n',{n:MATN[mfF]})}</small></div>
   <div class="mfcore"><em>${c.up?'⬆':'⬇'}</em><b>${c.up?Math.pow(c.rate,c.st)+' → 1':'1 → 1'}</b><small>⏱ ${mfHrs(c.ms)}</small></div>
   <div class="mfside"><img src="assets/res/m${mfT+1}.webp?v=1" alt=""><b>${fmt(mfN)}</b><small>${T('mat_n',{n:MATN[mfT]})}</small></div></div>
  <div class="mflab">${T('mf_to')}</div><div class="mfrow">${[0,1,2,3].map(i=>tile(i,'t')).join('')}</div>
  <div class="mfqty"><button data-mfq="-">−</button><input id="mfn" type="number" inputmode="numeric" min="1" max="${mfMaxN()}" value="${mfN}"><button data-mfq="+">+</button></div>
  <div class="mfchips">${[[100,'100'],[500,'500'],[1000,'1K']].map(([n,l])=>`<button data-mfs="${n}"${mfN===n?' class="on"':''}>${l}</button>`).join('')}<button data-mfs="max"${mx&&mfN===mx?' class="on"':''}>${T('mf_max')}${mx?' · '+fmt(mx):''}</button></div>
  <p class="mfspd">${T('mf_spd',{n:V.mforge.cfg.speed,m:fmt(mfMaxN())})} · ${T(c.up?'mf_up_r':'mf_dn_r',{s:c.per})}</p>
  <div class="mfneeds">${need(RIC('souls'),T('souls').replace(/^\S+\s+/,''),c.souls,G.souls||0,okS)}${need(RIC('m'+(mfF+1)),T('mat_n',{n:MATN[mfF]}),c.take,M[mfF]||0,okM)}${need('<img class="ric" src="assets/gems/a1.webp?v=1" alt="">',T('mf_stones'),c.gems,gm,okG)}</div></div>
  <details class="mfhow"><summary>${T('dng_how')}</summary><p>${T('mf_how')}</p></details>
  <button class="btn pri mfgo" id="mfgo"${can?'':' disabled'}>🔥 ${busy?T('mf_busy'):can?T('mf_go',{t:mfHrs(c.ms)}):!okM?T('mf_lack_m'):!okS?T('mf_lack_s'):T('mf_lack_g')}</button></div>`}
function mfDraw(){const w=$('mfw');if(!w)return;w.outerHTML=mfHtml();mfWire()}
function mfWire(){const w=$('mfw');if(!w)return;
 clearInterval(mfTick);mfTick=setInterval(()=>{if(!$('mfw')){clearInterval(mfTick);return}const B=mfB();if(!B)return;const l=mfLeft(),e=$('mfclock');if(!l&&e){mfDraw();return}if(e)e.textContent=mfClock(l);const d=mfDone(B),k=d-B.got;if($('mfbar'))$('mfbar').style.width=Math.floor(100*d/B.n)+'%';if($('mfprog'))$('mfprog').textContent=fmt(d)+' / '+fmt(B.n);const t=$('mftake');if(t){t.disabled=!(k>0);t.textContent=T('mf_take',{n:fmt(k)})}},1000);
 if($('mftake'))$('mftake').onclick=()=>act('mfTake',{},r=>{const o=r.out||{};toast(T('mf_took',{n:fmt(o.got||0),m:MATN[o.to]}));haptic('medium');setTimeout(mfDraw,30)});
 if($('mfstop'))$('mfstop').onclick=()=>{const B=mfB();if(!B)return;const r=B.n-mfDone(B);modalOver(()=>modal(`<p>${T('mf_stop_ask',{n:fmt(r)})}</p>`,T('mf_stop'),()=>act('mfStop',{},x=>{const o=x.out||{};toast(T('mf_stopped',{n:fmt(o.back||0),s:fmt(o.souls||0)}));setTimeout(mfDraw,60)}),null,'mfstop'))};
 w.querySelectorAll('[data-mff]').forEach(b=>b.onclick=()=>{mfF=+b.dataset.mff;if(mfT===mfF)mfT=mfF>0?mfF-1:1;mfDraw()});
 w.querySelectorAll('[data-mft]').forEach(b=>b.onclick=()=>{mfT=+b.dataset.mft;mfDraw()});
 w.querySelectorAll('[data-mfq]').forEach(b=>b.onclick=()=>{const s=mfN>=1000?100:mfN>=100?10:1;mfN=Math.max(1,Math.min(mfMaxN(),mfN+(b.dataset.mfq==='+'?s:-s)));mfDraw()});
 w.querySelectorAll('[data-mfs]').forEach(b=>b.onclick=()=>{mfN=b.dataset.mfs==='max'?Math.max(1,mfMax(mfF,mfT)):+b.dataset.mfs;mfDraw()});
 const i=$('mfn');i.onchange=()=>{mfN=Math.max(1,Math.min(mfMaxN(),Math.floor(+i.value)||1));mfDraw()};
 $('mfgo').onclick=()=>act('matForge',{from:mfF,to:mfT,n:mfN},r=>{const o=r.out||{};toast(T('mf_done',{n:fmt(o.n||mfN),m:MATN[mfT],t:mfHrs(o.ms||0)}));haptic('heavy');setTimeout(mfDraw,30)})}
// ---------- 27.12 (Влад): Плавильня — Тигель (легендарні → Іскри, сервер legMelt / LMELT) і Горн перековки в одній вкладці ----------
let meltK='leg',lmSel=[];
const lmFree=()=>G.inv.filter(i=>i.r===4&&!i.cl&&!(i.gm&&i.gm.length)&&!i.lk&&!i.sr&&!i.rr).sort((a,b)=>a.il-b.il||itemVal(a)-itemVal(b));
const lmOne=i=>Math.round(Math.round(150+i.il*5)*V.lmelt.k);
const lmSum=L=>Math.round(L.reduce((a,i)=>a+lmOne(i),0)*(L.length>=V.lmelt.max?1+V.lmelt.full:1));
const lmN=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u202f'); // точне число Іскор: 3 326, а не 3.33K
const lmBest=i=>{const e=G.eq[i.slot];return !e||itemScore(i)>itemScore(e)}; // сильніша за надіту — попереджаємо
function meltPane(){
 const seg=`<div class="mlseg"><button data-mlk="leg" class="${meltK==='leg'?'on':''}"><img src="assets/forge/melt.webp?v=1" alt="">${T('ml_leg')}</button><button data-mlk="mat" class="${meltK==='mat'?'on':''}"><img src="assets/res/m4.webp?v=1" alt="">${T('ml_mat')}${mfB()?`<em>${mfLeft()?'🔥':'✅'}</em>`:''}</button></div>`;
 if(meltK==='mat')return seg+`<div class="mlscene horn"><img src="assets/forge/horn.webp?v=1" alt=""></div><div class="card mlmat">${mfHtml()}</div>`;
 const M=V.lmelt,F=lmFree(),all=G.inv.filter(i=>i.r===4&&!i.cl).length;lmSel=lmSel.filter(id=>F.some(i=>i.id===id)).slice(0,M.max);
 const S=lmSel.map(id=>F.find(i=>i.id===id)),sum=lmSum(S),n=S.length,full=n>=M.max,hid=all-F.length;
 const slot=k=>{const i=S[k];return i?`<button class="mlsl on" data-ml="${i.id}">${gearArt(i.slot,i.r,i.nm)}</button>`:'<span class="mlsl"></span>'};
 return seg+`<div class="mlscene${n?' hot':''}${full?' full':''}"><img src="assets/forge/tyg.webp?v=1" alt=""><div class="mlslots">${Array.from({length:M.max},(_,k)=>slot(k)).join('')}</div><div class="mfembers"><i></i><i></i><i></i></div>
  <div class="mlout">${RIS('souls')}<b>${lmN(sum)}</b><small>${full?T('ml_full',{p:Math.round(M.full*100)}):n+' / '+M.max}</small></div></div>
  <div class="card mlcard"><h4>${T('ml_t')}</h4><p class="hint">${T('ml_d',{p:Math.round(M.full*100),m:M.max})}</p>
  <div class="row"><button class="btn" id="mlFill" ${F.length?'':'disabled'}>${T('ml_fill',{n:Math.min(M.max,F.length)||M.max})}</button><button class="btn" id="mlClr" ${n?'':'disabled'}>${T('ast_ex_clr')}</button></div>
  ${F.length?`<div class="anvil mlgrid">${F.map(it=>{const on=lmSel.includes(it.id);return `<div class="apick${on?' on':''}" data-ml="${it.id}"><div class="atile" style="border-color:${RAR[4].c}">${gearArt(it.slot,it.r,it.nm)}<b>+${fmt(lmOne(it))}</b></div><small>${T('lvl',{n:it.il})}</small>${on?'<i>🔥</i>':lmBest(it)?'<i class="up">▲</i>':''}</div>`}).join('')}</div>`:`<p class="hint">${T('ml_none')}</p>`}
  <p class="hint">${T('ml_up')}${hid>0?' '+T('ml_hid',{n:hid}):''}</p>
  <button class="btn pri mfgo" id="mlGo" ${n?'':'disabled'}>${n?'🔥 '+T('ml_go',{n,s:lmN(sum)}):T('ml_pick')}</button></div>`}
function meltWire(){const P=$('p-forge');
 P.querySelectorAll('[data-mlk]').forEach(b=>b.onclick=()=>{meltK=b.dataset.mlk;renderForge()});
 if(meltK==='mat'){if(!mfAt)mfAt=Date.now();mfWire();return}
 P.querySelectorAll('[data-ml]').forEach(b=>b.onclick=()=>{const id=+b.dataset.ml;if(lmSel.includes(id))lmSel=lmSel.filter(x=>x!==id);else if(lmSel.length<V.lmelt.max)lmSel=[...lmSel,id];else{toast(T('ml_max',{n:V.lmelt.max}));return}haptic('light');renderForge()});
 $('mlFill').onclick=()=>{lmSel=lmFree().slice(0,V.lmelt.max).map(i=>i.id);haptic('light');renderForge()};
 $('mlClr').onclick=()=>{lmSel=[];renderForge()};
 $('mlGo').onclick=()=>{const ids=[...lmSel],S=lmFree().filter(i=>ids.includes(i.id)),up=S.filter(lmBest).length;if(!S.length)return;
  const go=()=>act('legMelt',{ids},r=>{const o=r.out||{};lmSel=[];haptic('heavy');modal(`<div class="mlwin"><img src="assets/forge/tyg.webp?v=1" alt=""><b>${RIC('souls')}+${lmN(o.souls||0)}</b></div><h3>${T('ml_done_t')}</h3><p>${T('ml_done',{n:o.n||0,h:fmt(G.souls||0)})}</p>`,T('ok'),null,null,'mldone')});
  if(up)modal(`<h3>${T('ml_ask_t')}</h3><p>${T('ml_ask',{n:up})}</p>`,T('ml_ask_ok'),()=>{go()});else go()}}
function modal(html,btn,cb,on,tag){if(tag&&queue.some(q=>q.tag===tag))return;queue.push({html,btn,cb,on,tag});if(queue.length===1)showModal()} // on — підключити обробники саме цього вікна, коли воно показане (05.11); tag — не відкривати те саме вікно двічі
// вікно з дією (cb) завжди можна закрити без дії: червоний ✕ у куті або тап поза вікном (04.11)
function showModal(){const q=queue[0];if(!q){$('modal').classList.remove('show');return}const cl=!!q.cb||!q.btn;$('mbox').innerHTML=(cl?`<button class="mx" id="mcl" aria-label="${T('m_close')}">✕</button>`:'')+q.html+(q.btn?`<div class="row"><button class="btn pri" id="mok">${q.btn}</button></div>`:'');$('modal').classList.add('show');if(q.btn)$('mok').onclick=()=>{if(q.cb&&q.cb()===false)return;queue.shift();showModal()}; // cb може повернути false — вікно лишається (напр., не обрано отримувача)
 const close=()=>{queue.shift();showModal()};if(cl)$('mcl').onclick=close;$('modal').onclick=e=>{if(cl&&e.target===$('modal'))close()};if(q.on)q.on()}
let dailyShown='',clanInvBusy=0;
function salePop(){const sl=V&&V.sale;if(!sl||!sl.p||sl.to<=Date.now()||tutCur)return;const k='gt_salepop';try{if(localStorage.getItem(k)===String(sl.to))return;localStorage.setItem(k,String(sl.to))}catch(e){return}
 modal(`<div class="big">🎁</div><h3>${T(sl.sd?'shop_sale_ny':'shop_sale',{p:sl.p})}</h3><p>${T('sale_pop_h',{u:new Date(sl.to).toISOString().slice(11,16)})}</p>`,T('sale_pop_go'),()=>{const t=document.querySelector('.tabs button[data-t="shop"]');if(t)t.click()},null,'salepop')}
function afterSync(r){
 const p=r.prog;if(G&&G.maxStage>=(V.clanStage||5)&&!clanInvBusy){try{if(localStorage.getItem('gt_cinv_p')){clanInvBusy=1;setTimeout(()=>{clanInvBusy=0;clanInvite()},1500)}}catch(e){}}
 if(G&&(G.buyN||0)>(G.buySeen||0)){modal(`<div class="big">🎁</div><h3>${T('shop_ok_t')}</h3><p>${T('shop_ok')}</p>`,'OK',null,null,'buy');api('buySeen').catch(()=>{});shopData=null}
 if(r.news)showNews(r.news);
 salePop(); // 28.12 (Влад): «має бути тільки плашка при першому заході в гру» — раз за день знижки
 if(r.reward)modal(`<div class="big">🏆</div><h3>${T('reward_t')}</h3><p>${T('reward_txt',{a:fmt(r.reward)})}</p>`,T('claim'));
 if(p&&p.offline&&p.sec>=60&&p.kills>0){const h=Math.floor(p.sec/3600),m=Math.floor(p.sec%3600/60);
  modal(`<div class="big">🌙</div><h3>${T('away')}</h3><p>${T('away_line',{t:(h?T('hours',{n:h})+' ':'')+T('mins',{n:m}),s:p.stage})}</p><p>${T('p_killed')} <b>${fmt(p.kills)}</b></p><p>${T('p_gold')} <b>+${fmt(p.gold)}</b></p><p>${T('p_xp')} <b>+${fmt(p.xp)}</b></p>${p.souls?`<p>${T('p_souls')} <b>+${fmt(p.souls)}</b></p>`:''}${p.items?`<p>${T('p_items')} <b>${p.items}</b>${p.offBy?' <small>('+[2,3].filter(r=>p.offBy[r]).map(r=>`<span style="color:${RAR[r].c}">${RAR[r].n} ${p.offBy[r]}</span>`).join(', ')+')</small>':''}</p>`:''}${p.offSh?`<p>${T('p_offsh',{n:(p.offBy?p.offBy[0]+p.offBy[1]:0)})} <b>+🔩${fmt(p.offSh)}</b></p>`:''}`,T('claim'))}
 if(p&&p.boss&&!p.boss.win){p.boss.auto=1;if(p.offline)modal(`<div class="big">⚔️</div><h3>${T('auto_off_t')}</h3><p>${T('auto_off_txt',{n:p.boss.stage})}</p>`,T('ok'))}
 if(p&&p.boss&&!B.rep)startReplay(p.boss);
 ddNews();
 const d=V.daily;
 if(d&&dailyShown!==String(G.daily.date)+d.streak){dailyShown=String(G.daily.date)+d.streak;
  let days='';for(let i=1;i<=7;i++)days+=`<div class="${i<d.streak?'got':i===d.streak?'now':''}">${T('day',{n:i})}<br>${i===7?'🧰':'💰'}</div>`;
  modal(`<div class="big">🎁</div><h3>${T('daily_title')}</h3><div class="days">${days}</div><p>${T('today')} <b>💰 ${fmt(d.gold)}</b>${d.ash?' · <b>'+T('daily_ash',{a:d.ash})+'</b>':''}${d.epic?' + <b style="color:'+RAR[3].c+'">'+T('epic_item')+'</b>':''}</p><p class="hint">${T('daily_hint')}</p>`,T('claim'),()=>act('daily',{},r=>toast('+💰'+fmt(r.out.gold)+(r.out.ash?' +⚱️'+r.out.ash:''))))}
}

// ---------- мова: застосування ----------
function applyLang(){
 L=I18N[LANG];
 REGIONS.forEach((r,i)=>{const x=L.regions[i];r.n=x[0];r.mobs.forEach((m,j)=>m[0]=x[1][j]);r.boss[0]=x[2]});
 SLOTS.forEach(s=>{SLOT[s].n=L.slot[s];SLOT[s].names=L.items[s]});
 RAR.forEach((r,i)=>r.n=L.rar[i]);
 Object.keys(STATN).forEach(k=>STATN[k]=L.stat[k]);
 UPG.forEach(u=>{u.n=L.upg[u.k][0];u.d=L.upg[u.k][1]});
 DNG.forEach((d,i)=>d.n=L.dng[i]);
 Object.assign(ERR,langErr());
 document.documentElement.lang=LANG;
 document.querySelectorAll('.tabs button').forEach(b=>{if(b.dataset.t==='shop')b.querySelector('span').textContent=T('shop_t');else b.firstChild.nodeValue=T('tab_'+b.dataset.t)}); // магазин — кругла кнопка з 💎 і підписом
 heroPen();
 $('dead').textContent=T('dead');
}
function setLang(l){
 if(!LANGS.includes(l)||l===LANG)return;
 if(!I18N[l]){if(!XL[l])return;const s=document.createElement('script');s.src=XL[l];s.onload=()=>{if(I18N[l])setLang(l)};s.onerror=()=>toast(T('err',{e:'net'}));document.head.appendChild(s);return} // 06.12: файл мови вантажимо при першому виборі
 LANG=l;try{localStorage.setItem('gt_lang',l)}catch(e){}
 applyLang();Object.keys(dirty).forEach(k=>dirty[k]=1);
 if(B.m&&!B.m.boss){B.m=null;B.resp=0.1}else if(B.m)$('mn').textContent='👑 '+B.m.n;
 renderBoss();paintArena();flush();renderSub();
}

// ---------- навчання: вступ для новачків, підказки-вказівники й пояснення розділів ----------
// Прогрес — на сервері (G.tut): "intro", "p_<розділ>", "tg_<ціль>"; "old" — гравець до навчання, "off" — вимкнув.
const tutLocal=new Set();let tutCur=null,newsShown=0;
const tutHas=k=>tutLocal.has(k)||((G&&G.tut)||[]).includes(k);
const tutOff=()=>tutHas('off');
function tutMark(k){if(tutHas(k))return;tutLocal.add(k);api('tut',{k}).catch(()=>{})}
const TUT_INTRO=[['ti_1','#arena'],['ti_2','#bossBtn'],['ti_4','.cur'],['ti_5','.tabs']];
const TUT_PANES=['bag','market','train','pet','res','gem','ench','myth','ast','dng','arena','top','clan','prof','wd'];
const tabBtn=t=>'.tabs button[data-t="'+t+'"]';
// вказівники: умова, куди показати, після якого пояснення розділу крок уже не потрібен; all — і для старих гравців (нові функції)
const TUT_GOALS=[
 {k:'bag',tab:'bag',p:'bag',c:()=>G.inv.length>0},
 {k:'train',tab:'hero',q:1,p:'train',c:()=>G.maxStage>=2&&G.gold>=150},
 {k:'forge',tab:'forge',p:'res',c:()=>G.maxStage>=4},
 {k:'dng',tab:'dng',p:'dng',c:()=>V.dng&&G.maxStage>=V.dng.unlockStage},
 {k:'arena',tab:'arena',p:'arena',c:()=>V.arena&&G.maxStage>=V.arena.stage},
 {k:'clan',tab:'clan',p:'clan',c:()=>G.maxStage>=(V.clanStage||5)},
 {k:'pet',tab:'hero',q:1,p:'pet',all:1,c:()=>{const P=G.pet;return !!P&&(P.eggs.c+P.eggs.r+(P.eggs.l||0)>0||!!P.inc||Object.keys(P.list).length>0)}},
 {k:'gem',tab:'forge',p:'gem',all:1,c:()=>Object.values(G.gems||{}).some(n=>n>0)},
 {k:'pgear',tab:'hero',q:1,p:'pet',all:1,np:1,c:()=>{const P=G.pet;return !!P&&!!P.act&&!P.craft}},
];
function tutEl(){let e=$('tut');if(!e){e=document.createElement('div');e.id='tut';e.innerHTML='<div class="tring" id="tring"></div><div class="tbub" id="tbub"></div>';document.body.appendChild(e)}return e}
function tutHide(){tutCur=null;const e=$('tut');if(e)e.className=''}
function tutPlace(){
 if(!tutCur)return;const t=document.querySelector(tutCur.sel);
 if(!t||!t.offsetParent){tutHide();return}
 const r=t.getBoundingClientRect(),vh=innerHeight,top=Math.max(4,r.top-4),bot=Math.min(vh-4,r.bottom+4);
 if(bot-top<20){tutHide();return}
 const ring=$('tring'),bub=$('tbub');
 Object.assign(ring.style,{left:(r.left-4)+'px',top:top+'px',width:(r.width+8)+'px',height:(bot-top)+'px'});
 const bh=bub.offsetHeight||120;
 if(vh-bot>=bh+12){bub.style.top=(bot+10)+'px';bub.style.bottom=''}
 else if(top>=bh+12){bub.style.top=(top-10-bh)+'px';bub.style.bottom=''}
 else{bub.style.top='';bub.style.bottom='12px'}
}
function tutShow(o){
 tutCur=o;const e=tutEl();e.className='show'+(o.block?' block':'');
 const step=o.n?`<div class="tstep">${T('tut_step',{i:o.i,n:o.n})}</div>`:'';
 $('tbub').innerHTML=`${step}<p>${T(o.txt)}</p><div class="row"><button class="btn pri" id="tutOk">${T(o.n&&o.i<o.n?'tut_next':'tut_ok')}</button>${o.skip?`<button class="btn" id="tutSkip">${T('tut_skip')}</button>`:''}</div>`;
 $('tutOk').onclick=()=>{const c=tutCur;tutHide();c&&c.ok()};
 if(o.skip)$('tutSkip').onclick=()=>{tutHide();tutMark('off')};
 tutPlace();
}
let introI=0;
const curPane=()=>groupOf(tab)==='forge'?fsub:tab;
const tipPending=()=>{const k=curPane();return TUT_PANES.includes(k)&&!tutHas('p_'+k)};
function tutCheck(){
 if(!G||!V)return;
 if(tutOff()){if(tutCur)tutHide();return}
 const blocked=B.rep||$('dngv')||$('boot')||document.querySelector('.modal.show');
 if(blocked){if(tutCur)tutHide();return}
 if(tutCur){if(tutCur.still&&!tutCur.still())tutHide();else{tutPlace();return}}
 const old=tutHas('old');
 if(!old&&!tutHas('intro')){
  if(SHEETS.includes(groupOf(tab)))return; // вступ показуємо на головному екрані, не у вікні-шторці
  const [txt,sel]=TUT_INTRO[introI]||TUT_INTRO[0];
  tutShow({txt,sel,block:1,skip:1,i:introI+1,n:TUT_INTRO.length,ok:()=>{introI++;if(introI>=TUT_INTRO.length){introI=0;tutMark('intro')}}});return;
 }
 const pk=curPane();
 if(tipPending()){
  const sel=$('subtabs').style.display!=='none'?'#subtabs':'#p-'+tab;
  tutShow({txt:'tp_'+pk,sel,skip:!old,still:()=>curPane()===pk,ok:()=>tutMark('p_'+pk)});return;
 }
 for(const g of TUT_GOALS){
  if((old&&!g.all)||tutHas('tg_'+g.k)||(tutHas('p_'+g.p)&&!g.np))continue;
  let ok=false;try{ok=g.c()}catch(e){}
  if(!ok)continue;
  const inG=groupOf(tab)===g.tab;if(!inG&&SHEETS.includes(groupOf(tab)))continue; // 23.11: у шторці не вказуємо на кнопки під нею
  const sel=inG?(g.q?`#p-hero [data-hq="${g.p}"]`:`#subtabs button[data-s="${g.p}"]`):tabBtn(g.tab);
  tutShow({txt:'tg_'+g.k,sel,skip:!old,still:()=>(groupOf(tab)===g.tab)===inG&&curPane()!==g.p&&!tipPending(),ok:()=>tutMark('tg_'+g.k)});return;
 }
}
function tutRestart(){tutLocal.clear();introI=0;api('tut',{reset:true}).then(()=>{toast(T('tut_restarted'));tab='hero';document.querySelector(tabBtn('hero')).click()}).catch(e=>toast(errT(e)))}
// новина з бота: показуємо один раз
function newsHtml(s){s=String(s||'');let img='';const m=/^\s*<a href="(https:\/\/grimtaletaller\.github\.io\/popil-i-dushi\/[\w\/.-]+\.(?:jpe?g|png|webp|gif))">[^<]*<\/a>\s*/i.exec(s);if(m&&!m[1].includes('..')){img=`<img class="newsimg" src="${m[1]}" alt="">`;s=s.slice(m[0].length)} // 14.11: картинка новини; 29.11 — будь-яка папка assets (cyc, scorp…), не лише news|dd
 s=s.replace(/<a href="[^"]*">\s*(?:&#8203;|​)?\s*<\/a>\s*/gi,''); // 29.11: невідома картинка — прибрати посилання, а не показувати код
 return img+esc(s).replace(/&lt;(\/?)(b|i)&gt;/g,'<$1$2>').replace(/\n/g,'<br>')}
function showNews(n){
 if(!n||n.id===newsShown)return;newsShown=n.id;
 modal(`<h3>${T('news_t')}</h3><div class="newsb">${newsHtml(n[LANG]||n.en)}</div>`,T('tut_ok'),()=>api('newsSeen',{id:n.id}).catch(()=>{}));
}
setInterval(tutCheck,500);addEventListener('resize',()=>tutPlace());addEventListener('scroll',()=>tutPlace(),true);

// ---------- старт ----------
function boot(msg,retry){
 const S=window.Splash; // заставка «Книга» з index.html, поки вона на екрані
 if(S&&$('boot')){if(!msg){S.done();return}if(msg===T('loading')){S.set(45);return}S.error(msg,retry?T('retry'):null,retry?start:null);return}
 let e=$('boot');if(!e){e=document.createElement('div');e.id='boot';e.className='modal show';document.body.appendChild(e)}
 if(!msg){e.remove();return}
 e.innerHTML=`<div class="mbox"><div class="big">🔥</div><h3>Grimtale</h3><p>${esc(msg)}</p>${retry?`<div class="row"><button class="btn pri" id="bootR">${T('retry')}</button></div>`:''}</div>`;
 if(retry)$('bootR').onclick=start;
}
let syncing=false;
async function sync(force){if(syncing||busy||B.rep||!G)return;if(force!==true&&Date.now()-lastSync<(document.hidden?50000:55000))return; // force — підняти рівень одразу (13.11)
 /* 14.11: згорнута гра — раз на ~60 с (було 80: проміжок часом перевищував ONLINE_WINDOW 90 с і фарм ішов як офлайн) */lastSync=Date.now();syncing=true;try{const r=await api('sync');afterSync(r)}catch(e){if(e.message==='auth')boot(ERR.auth)}finally{if(afkAgain){afkAgain=0;setTimeout(()=>{try{sync(true)}catch(e){}},200)}syncing=false}}
async function start(){
 applyLang();
 const w=tg();
 if(w){try{w.ready();w.expand();w.setHeaderColor&&w.setHeaderColor('#19161d');w.setBackgroundColor&&w.setBackgroundColor('#0e0c10')}catch(e){}}
 if(!w&&!DEV){boot(T('only_tg'));return}
 boot(T('loading'));
 try{let r,k=0;const ts=Date.now();for(;;){try{r=await api('sync');break}catch(e){if(e.message!=='net'||++k>=3)throw e;await new Promise(f=>setTimeout(f,1500))}} // 25.11: перший вхід — до 3 спроб на новому з'єднанні
 // 25.11 діагностика повільного входу (Haku: «книга» висить на 100% ~5 хв): час кроків після відповіді сервера + найдовше «зависання» сторінки за перші 20 с
 const LT={js:T_JS,sync:Date.now()-ts,tries:k+1,pf:(w&&w.platform)||'',tv:(w&&w.version)||'',lag:0,at:Date.now()+20000};let q=Date.now();
 boot();LT.rb=Date.now()-q;q=Date.now();B.hp=H.hp;spawn();LT.sp=Date.now()-q;q=Date.now();flush();LT.fl=Date.now()-q;q=Date.now();renderSub();LT.rs=Date.now()-q;q=Date.now();afterSync(r);LT.as=Date.now()-q;
 try{let l0=Date.now();const lm=setInterval(()=>{const n=Date.now();LT.lag=Math.max(LT.lag,n-l0-250);l0=n},250);setTimeout(()=>clearInterval(lm),20000)}catch(e){}
 BOOTLT=LT;setTimeout(askPm,4000);setTimeout(clanInvite,1200)}
 catch(e){if(e.message==='prelaunch'){boot();return}if(e.message==='acc_banned'){boot(T('acc_banned')+(banWhy&&L.t['ban_'+banWhy]?' '+T('ban_'+banWhy):''));return}boot(errT(e),true)}
}
// ---------- тижневий пропуск, квести дня, досягнення, колекція, світовий бос, «Поділитися» (02.11) ----------
// 13.11 (Влад): платну стежку купують прямо в пропуску — ⭐ одразу, GRAM/USDT — у магазині (вкладка VIP, там усі способи)
function passBuyHtml(){const it=shopData&&shopData.items&&shopData.items.find(x=>x.k==='pass'),st=it?it.stars:125,soon=V.launch&&!V.isAdmin;
 return `<p style="margin:2px 0 6px"><b>🎫 ${T('pass_buy_t')}</b></p><p class="hint" style="margin:0 0 8px">${T('pass_buy_h')}</p><div class="row shopb"><button class="btn pri" data-pbuy="stars"${soon?' disabled':''}>⭐ ${st}</button><button class="btn" data-pbuy="shop">💎 GRAM · 💵 USDT ›</button></div>`}
function passBuyBind(el){el.querySelectorAll('[data-pbuy]').forEach(b=>b.onclick=()=>{if(b.dataset.pbuy==='stars')shopBuy('pass','stars');else{ssub='vip';dirty.shop=1;const t=document.querySelector('.tabs button[data-t="shop"]');if(t)t.click();else{tab='shop';flush()}}});el.querySelectorAll('[data-pbal]').forEach(b=>b.onclick=()=>balGo(b.dataset.pbal))}
// 08.12 (Влад: «не видно, де тижневу платну стежку можна придбати, списавши гроші з балансу»): кнопка «З балансу» на картці платної стежки тижня,
// у вікні й на картці Місячної стежки (раніше — лише в Магазині → VIP). Баланс — той, що в шапці (view.usd); ціну й баланс перед оплатою бере свіжий shopInfo.
const balNow=()=>wdUsd!=null?wdUsd:shopData&&shopData.bal!=null?+shopData.bal:0;
function balBtn(k,usd,soon,attr){return !soon&&usd>0&&balNow()>=usd?`<button class="btn shbalb" ${attr||'data-pbal'}="${k}" style="width:100%;margin-top:6px">💰 ${T('shop_bal_btn',{x:usd.toFixed(2)})}</button>`:''}
var balGoBusy=false;function balGo(k){if(balGoBusy)return;balGoBusy=true;api('shopInfo',{ton:1}).then(r=>{shopData=r.out;wdChip(r.out.bal);shopBal(k)}).catch(e=>toast(errT(e))).finally(()=>{balGoBusy=false})}
function tLeft(ms){ms=Math.max(0,ms);const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);return d?T('t_dh',{d,h}):h?T('t_hm',{h,m}):T('t_m',{m})}
function rwTxt(x){const a=[];if(x.gold)a.push('💰'+fmt(x.gold));if(x.shards)a.push('🔩'+fmt(x.shards));if(x.matN)a.push('⛏️'+MATN[x.mat]+'×'+x.matN);if(x.ash)a.push('⚱️'+x.ash);if(x.ch)a.push(chestIc(x.ch[0])+'×'+x.ch[1]);if(x.gem)a.push('💠'+MATN[x.gem-1]);if(x.cat)a.push('💎'+x.cat);if(x.egg)a.push(eggIc(x.egg));return a.join(' ')}
const qTxt=q=>T('q_'+q.k,{n:fmt(q.n)});
var passAll=false;function ptList(x){const a=[];if(x.ash)a.push(['⚱️',x.ash]);if(x.gold)a.push(['💰',fmt(x.gold)]);if(x.shards)a.push(['🔩',fmt(x.shards)]);if(x.matN)a.push([MIC(x.mat),MATN[x.mat]+'×'+fmt(x.matN)]);if(x.ch)a.push([chestIc(x.ch[0]),'×'+x.ch[1]]);if(x.gem)a.push(['💠',MATN[x.gem-1]]);if(x.cat)a.push(['💎',x.cat]);if(x.egg)a.push([x.egg==='r'?'<span class="egg r">🥚</span>':'🥚',T(x.egg==='r'?'pass_egg_r':'pass_egg')]);return a}
// 13.11: нагорода пропуску плитками — великий значок + кількість; got — забрано ✓, can — можна забрати (сяє), lk — платна закрита 🔒
function ptTiles(x,st){const a=[];if(x.gold)a.push(['💰',fmt(x.gold)]);if(x.shards)a.push(['🔩',fmt(x.shards)]);if(x.matN)a.push([MIC(x.mat),MATN[x.mat]+'×'+fmt(x.matN)]);if(x.ash)a.push(['⚱️',x.ash]);if(x.ch)a.push([chestIc(x.ch[0]),'×'+x.ch[1]]);if(x.gem)a.push(['💠',MATN[x.gem-1]]);if(x.cat)a.push(['💎',x.cat]);if(x.egg)a.push([x.egg==='r'?'<span class="egg r">🥚</span>':'🥚',T(x.egg==='r'?'pass_egg_r':'pass_egg')]);
 return a.map(([i,n])=>`<div class="pt2-t ${st}"><b>${i}</b><span>${n}</span>${st==='got'?'<i>✓</i>':st==='lk'?'<i>🔒</i>':''}</div>`).join('')}
function qRow(q,pts,rw){return `<div class="item" style="border-left-color:${q.ok?'#56c271':'#3a3340'}"><div class="ic">${q.ok?'✅':'📜'}</div><div class="info"><div class="nm">${qTxt(q)}</div><div class="bar"><i style="width:${Math.min(100,q.c/q.n*100)}%;background:${q.ok?'#56c271':'#f2c14e'}"></i></div><div class="sub">${fmt(Math.max(0,q.c))}/${fmt(q.n)} · +${pts} ${T('pass_pts_s')}${rw?' · '+rw:''}</div></div></div>`}
function renderQuest(){
 const P=V.pass,el=$('p-quest');if(!P){el.innerHTML=`<div class="empty">${T('loading')}</div>`;return}
 const pvT=MP?`<div class="seg pvseg"><button data-pv="w" class="${passView==='w'?'act':''}">🎟️ ${T('mp_week')}</button><button data-pv="m" class="${passView==='m'?'act':''}">🌙 ${T('mp_month')}${!MP.prem&&MP.until>Date.now()?' · −'+mpOff(MP)+'%':''}</button></div>`:'';
 if(MP&&passView==='m'){el.innerHTML=pvT+mpRoad();el.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{passView=b.dataset.pv;renderQuest()});el.querySelectorAll('[data-mpopen]').forEach(b=>b.onclick=mpOpen);if($('mpClaim'))$('mpClaim').onclick=()=>act('mpClaim',{},r=>{haptic('heavy');toast(T('mp_got',{n:(r.out||{}).n||0}))});return}
 const can=P.lv>P.f.length||(P.prem&&P.lv>P.p.length),inLv=P.lv>=P.max?P.per:P.pts-P.lv*P.per;
 // 13.11 (Влад): пропуск яскравіше — медаль рівня з кільцем прогресу, смуга «X / Y очок до рівня N», дорога нагород з плитками
 const mx=P.lv>=P.max,pct=mx?100:Math.max(0,Math.min(100,inLv/P.per*100)),nCl=[...Array(Math.min(P.lv,P.max)).keys()].reduce((a,k)=>a+(P.f.includes(k+1)?0:1)+(P.prem&&!P.p.includes(k+1)?1:0),0);
 let h=`<div class="card pt2-top"><div class="pt2-tr"><div class="pt2-medal"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" class="bg"/><circle cx="24" cy="24" r="21" class="fg" stroke-dasharray="131.9" stroke-dashoffset="${(131.9*(1-pct/100)).toFixed(1)}"/></svg><b>${P.lv}</b><small>${T('pass_lv_s')}</small></div>
 <div class="pt2-ti"><h4>🎟️ ${T('pass_title')}</h4><div class="pt2-sub">${T('pass_lv',{l:P.lv,m:P.max})} · ${T('pass_pts',{p:fmt(P.pts)})}</div><div class="pt2-time">⏳ ${T('pass_end',{t:tLeft(P.end-Date.now())})}${P.prem?' · <b class="pt2-on">🎫 '+T('pass_paid')+'</b>':''}</div></div></div>
 <div class="pt2-bar"><i style="width:${pct}%"></i><span>${mx?T('pass_maxed',{m:P.max}):T('pass_next',{a:fmt(inLv),b:fmt(P.per),l:P.lv+1})}</span></div>
 <p class="pt2-hint">${mx?T('pass_maxed_h'):T('pass_need',{n:fmt(P.per-inLv)})}</p>
 <button class="btn pri pt2-claim${can?' glow':''}" id="qClaim" ${can&&!busy?'':'disabled'}>🎁 ${T('claim_all')}${can&&nCl?' · '+nCl:''}</button></div>`;
 
 // 14.11 (Влад, варіант Е): фокус на наступній нагороді + «далі на шляху» + розгортний список усіх рівнів
 {const nx=Math.min(P.lv+1,P.max),pick=x=>x.egg?[x.egg==='r'?'<span class="egg r">🥚</span>':'🥚',T(x.egg==='r'?'pass_egg_r':'pass_egg')]:x.gem?['💠',MATN[x.gem-1]]:x.cat?['💎',x.cat]:x.ch?[chestIc(x.ch[0]),'×'+x.ch[1]]:ptList(x)[0];
  h+=`<div class="card pe-f${mx?' done':''}">`;
  if(mx)h+=`<div class="pe-t">🏆 ${T('pass_maxed',{m:P.max})}</div><p class="pt2-hint" style="text-align:center">${T('pass_maxed_h')}</p>`;
  else{const fi=ptList(P.free[nx-1]),pi=ptList(P.paid[nx-1]);
   h+=`<div class="pe-t">${T('pass_e_t',{l:nx,n:fmt(P.per-inLv)})}</div><div class="pe-two"><div class="pe-b">${fi.map(y=>`<div class="pe-i"><b>${y[0]}</b><span>${y[1]}</span></div>`).join('')}<small>${T('pass_free')}</small></div><div class="pe-b pd${P.prem?'':' lk'}">${pi.map(y=>`<div class="pe-i"><b>${y[0]}</b><span>${y[1]}</span></div>`).join('')}<small>🎫 ${T('pass_paid')}${P.prem?'':' 🔒'}</small></div></div><div class="pe-go">${T('pass_e_go')}</div>`}
  h+=`</div><div class="card pe-w">`;
  if(!mx&&nx<P.max){h+=`<p class="pe-ms" style="margin-top:0">${T('pass_e_next')}</p><div class="pe-mini">`;for(let i=nx+1;i<=Math.min(P.max,nx+5);i++){const m=pick(P.paid[i-1])||pick(P.free[i-1]);h+=`<div class="pe-m${i%5===0?' big':''}"><small>${T('pass_e_lv',{l:i})}</small><b>${m[0]}</b><span>${m[1]}</span></div>`}h+=`</div>`;
   const bg=[...Array(P.max).keys()].map(k=>k+1).find(i=>i>nx&&i%5===0);if(bg){const m=pick(P.paid[bg-1]);h+=`<div class="pe-bigr"><b>${m[0]}</b><div>${T('pass_e_big',{l:bg})}<br><span>${ptList(P.paid[bg-1]).map(y=>y[0]+' '+y[1]).join(' + ')} · 🎫 ${T('pass_paid')}</span></div></div>`}}
  h+=`<button class="pe-all" id="peAll">📜 ${T('pass_e_all',{m:P.max})} ${passAll?'▴':'▾'}</button>`;
  if(passAll){h+=`<div class="pe-tbl"><div class="pe-th"><span>${T('pass_lv_s')}</span><span>${T('pass_free')}</span><span class="pd">🎫 ${T('pass_paid')}</span></div>`;
   for(let i=1;i<=P.max;i++){const ok=i<=P.lv,f=P.f.includes(i),p=P.p.includes(i),cell=(x,c,mk)=>`<div class="c ${c}">${ptList(x).map(y=>`<span class="ic">${y[0]}</span>${y[1]}`).join(' ')}${mk}</div>`;
    h+=`<div class="pe-r${ok?' ok':''}${i===P.lv+1?' nx':''}"><div class="lv">${i}<small>${fmt(i*P.per)}</small></div>${cell(P.free[i-1],'fr',f?'<i class="ck">✓</i>':ok?'<i class="cn">🎁</i>':'')}${cell(P.paid[i-1],'pd',!P.prem?'<i class="lk">🔒</i>':p?'<i class="ck">✓</i>':ok?'<i class="cn">🎁</i>':'')}</div>`}
   h+=`</div>`}
  if(P.prem)h+=`<p class="hint">${T('pass_prem_on')}</p>`;h+=`</div>`}
 if(!P.prem){const S={ash:0,cat:0,gem:0,ch:0,egg:0};P.paid.forEach(x=>{S.ash+=x.ash||0;S.cat+=x.cat||0;S.gem+=x.gem?1:0;S.ch+=x.ch?x.ch[1]:0;S.egg+=x.egg?1:0});
  const it=shopData&&shopData.items&&shopData.items.find(x=>x.k==='pass'),st=it?it.stars:125,usd=it?it.usd:2.49,soon=V.launch&&!V.isAdmin;
  h+=`<div class="card pt2-buy"><div class="pt2-buy-h">🎫 ${T('pass_buy_t')}</div><p class="pt2-buy-s">${T('pass_buy_sum')}</p><div class="pt2-buy-g">${S.ash?`<span>⚱️<b>${fmt(S.ash)}</b><small>${T('pass_s_ash')}</small></span>`:''}${S.gem?`<span>💠<b>×${S.gem}</b><small>${T('pass_s_gem')}</small></span>`:''}${S.ch?`<span>${chestIc(3)}<b>×${S.ch}</b><small>${T('pass_s_ch')}</small></span>`:''}${S.cat?`<span>💎<b>×${S.cat}</b><small>${T('pass_s_cat')}</small></span>`:''}${S.egg?`<span>🥚<b>×${S.egg}</b><small>${T('pass_s_egg')}</small></span>`:''}</div>
  <p class="hint" style="margin:8px 0">${T('pass_buy_h')}</p><div class="row shopb"><button class="btn pri" data-pbuy="stars"${soon?' disabled':''}>⭐ ${st}</button><button class="btn" data-pbuy="shop">💎 GRAM · 💵 USDT ›</button></div>${balBtn('pass',usd,soon)}</div>`} // 13.11: купівля платної стежки одразу під прогресом пропуску; 08.12: + з балансу
 // 24.11 (Влад): квести дня — у «Щоденні», тут лише посилання
 {const dn=P.dq.filter(q=>q.ok).length;h+=`<div class="card"><div class="row" style="align-items:center;gap:8px"><span style="flex:1">☀️ ${T('dq')}: ${dn}/${P.dq.length}<br><small class="hint">${T('dq_moved')}</small></span><button class="btn" id="qDqGo" style="flex:0 0 auto">${T('sub_tasks')} ›</button></div></div>`}
 h+=`<div class="card"><h4>📅 ${T('wq')}</h4>`+P.wq.map(q=>qRow(q,P.wPts,'')).join('')+`</div>`; // 09.11: тижневий Сувій прибрано (лише з Відьми в Болоті) → Сувій вічності
 
 h+=`<p class="hint">${T('pass_hint')}</p>`;
 el.innerHTML=pvT+h;passBuyBind(el);if($('qDqGo'))$('qDqGo').onclick=()=>{const b=document.querySelector('#subtabs button[data-s="tasks"]');if(b)b.click()};el.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{passView=b.dataset.pv;renderQuest()});if($('peAll'))$('peAll').onclick=()=>{passAll=!passAll;renderQuest()};
 $('qClaim').onclick=()=>act('passClaim',{},r=>{const o=r.out;toast('🎁 '+rwTxt({gold:o.gold,shards:o.shards,matN:o.matN,mat:o.mat,ash:o.ash})+(o.chests?' 🧰×'+o.chests:'')+(o.gems?' 💠×'+o.gems:'')+(o.cat?' 💎'+o.cat:'')+(o.eggs?(o.eggs-(o.eggR||0)>0?' '+eggIc('c')+'×'+(o.eggs-(o.eggR||0)):'')+(o.eggR?' '+eggIc('r')+' '+T('egg_r')+' ×'+o.eggR:''):''));haptic('medium')});
}
// ---------- щоденні завдання (08.11): реклама, Stories, біо, наші канали, партнери ----------
let adCtl=null,adLoading=false,adQ=[],adAb=null,adAbB='';
// 01.12 (Влад «Б», скарга TaMpLieR_777 «3 дні немає реклами»): чому AdsGram не показав рекламу — тихо повідомляємо серверу (ledger adErr), без стану гри;
// кожен вид не частіше раз на хвилину (сервер обмежує й сам); причину AdsGram дописуємо в повідомлення гравцю
const adRepAt={},adTaskRep=new Set();function adRep(k,st,ds){const n=Date.now();if(n-(adRepAt[k]||0)<60e3)return;adRepAt[k]=n;const w=window.Telegram&&window.Telegram.WebApp;chatApi('adErr',{k,st:String(st||'').slice(0,16),ds:String(ds||'').slice(0,160),pf:String(w&&w.platform||''),tv:String(w&&w.version||'')}).catch(()=>{})}
const adDs=r=>{try{return (r&&typeof r==='object'?String(r.description||r.message||''):String(r||'')).replace(/[<>&]/g,'').trim()}catch(e){return ''}};
function adsgram(cb,quiet,fail){if(V&&V.twin){if(!quiet)toast(T('twin_ad'));return fail&&fail()} // 14.11: двійникам реклама нагород не дає
 if(window.Adsgram)return cb();adQ.push({cb,quiet,fail});if(adLoading)return;adLoading=true;const sc=document.createElement('script');sc.src='https://sad.adsgram.ai/js/sad.min.js';sc.onload=()=>{adLoading=false;const q=adQ;adQ=[];q.forEach(x=>x.cb())};sc.onerror=()=>{adLoading=false;sc.remove();adRep('script','load','');const q=adQ;adQ=[];q.forEach(x=>{if(x.fail)x.fail()})};document.head.appendChild(sc)} // 12.11: черга колбеків (відео й рекламні завдання), quiet — без тосту
let adEggAt=0,adEggT=0,adEggT2=0,adEggK='egg';const adEggOn=()=>Date.now()-adEggAt<170e3;
// реклама на яйці (09.11): сервер віддає перегляд тому, на що поставлено намір; якщо реклама не показалась — намір скидаємо
const adEggDrop=()=>{if(adEggOn()){adEggAt=0;api('adIntent',{k:''}).catch(()=>{})}};
// 12.11 (Влад): рекламні завдання AdsGram (блок Task) — один елемент на весь сеанс, між перемальовуваннями лише переноситься в картку;
// нагорода — з Reward URL (&t=task) на сервері, тут лише тост і синхронізація; немає завдань — картку ховаємо на 10 хв
let adTaskEl=null,adTaskGone=0,adTaskWait=0,adTaskTry=0,adtC='';
// 13.11 (відео Влада): AdsGram може показати те саме завдання вдруге — сервер не знає, яке саме, тож беремо campaignId
// з відповіді api.adsgram.ai (fetch не змінюємо, лише читаємо копію) і повідомляємо серверу (adTaskSeen); повтор кампанії — без нагороди
(function(){if(window.__adtWrap||!window.fetch)return;window.__adtWrap=1;const of=window.fetch.bind(window);
 const find=o=>{if(!o||typeof o!=='object')return '';for(const k in o){const v=o[k];if((k==='campaignId'||k==='campaign_id')&&(typeof v==='number'||typeof v==='string')&&String(v))return String(v);if(v&&typeof v==='object'){const r=find(v);if(r)return r}}return ''};
 window.fetch=function(u,...a){/* 01.01: destroy() у SDK не скасовує завантаження, тож запит ролика обриваємо самі (adCancel) */try{if(adAb&&/^https:\/\/api\.adsgram\.ai\/adv\?/.test(String(u))&&new URL(u).searchParams.get('blockId')===adAbB)a[0]={...a[0],signal:adAb.signal}}catch(e){}const p=of(u,...a);try{const url=String(u&&u.url||u);if(/^https:\/\/api\.adsgram\.ai\//.test(url))p.then(r=>r.clone().json()).then(j=>{const c=find(j);if(c)adtC=c}).catch(()=>{})}catch(e){}return p}})();
// картка #adTaskCard стоїть поза списком, який перемальовується: від'єднаний <adsgram-task> скидає стан («Забрати» губиться), тому елемент ніколи не переносимо
function mountAdTask(K){const c=$('adTaskCard');if(!c)return;
 if(!(K.tblock&&K.task)){c.hidden=true;return}
 c.hidden=false;$('adtT').textContent=T('adt_t');$('adtH').textContent=K.task.ashN?T('adt_hint2',{a:K.task.ash0||15,g:fmt(K.task.gold),n:K.task.ashN,l:K.task.ashLeft}):T('adt_hint',{a:K.task.ash,g:fmt(K.task.gold)});
 $('adtD').textContent=K.task.done?T('adt_done',{n:K.task.done}):'';$('adtNone').textContent=T('adt_none');
 if(adTaskEl){if(!c.contains(adTaskEl))$('adTaskBox').appendChild(adTaskEl);$('adtNone').hidden=true;return}
 $('adtNone').hidden=!adTaskGone; // картку не ховаємо (Влад 12.11): немає нових завдань — пишемо про це, виконані лишаються в лічильнику
 if(adTaskGone&&Date.now()-adTaskGone<adTaskWait)return;
 if(Date.now()-adTaskTry<15e3)return;adTaskTry=Date.now();
 const gone=(w,e)=>{adTaskGone=Date.now();adTaskWait=w;if(e)e.remove();if(!e||adTaskEl===e)adTaskEl=null;const n=$('adtNone');if(n)n.hidden=false};
 adsgram(()=>{if(adTaskEl)return;const e=document.createElement('adsgram-task');e.className='adtask';e.setAttribute('data-block-id',String(K.tblock));
  e.innerHTML=`<span slot="reward" class="adt-rw">${K.task.ash?'⚱️'+K.task.ash+' · ':''}💰${fmt(K.task.gold)}</span><button slot="button" class="btn pri adt-b">${T('adt_go')}</button><button slot="claim" class="btn pri adt-b">${T('adt_claim')}</button><span slot="done" class="adt-ok">✅ ${T('adt_got')}</span>`;
  e.addEventListener('reward',()=>{const c=adtC;act('adTaskSeen',{c},r=>{const o=r.out||{};if(o.dup||o.known)toast(T('adt_dup'));else{toast(K.task.ash?T('adt_ok',{a:K.task.ash,g:fmt(K.task.gold)}):T('adt_ok_g',{g:fmt(K.task.gold)}));haptic('medium')}setTimeout(()=>{lastSync=0;sync()},3000);setTimeout(()=>{lastSync=0;sync()},9000)})});
  const tRep=(n,ev)=>{if(adTaskRep.has(n))return;adTaskRep.add(n);adRep('task',n,adDs(ev&&ev.detail))}; // 01.12: завдання — раз за сеанс на кожну подію
  e.addEventListener('onBannerNotFound',ev=>{tRep('nobanner',ev);gone(15e4,e)});['onError','onTooLongSession'].forEach(n=>e.addEventListener(n,ev=>{tRep(n==='onError'?'error':'long',ev);gone(6e5,e)}));
  adTaskEl=e;adTaskGone=0;$('adTaskBox').appendChild(e);const n=$('adtNone');if(n)n.hidden=true;
  setTimeout(()=>{const m=$('adtNone');if(m&&adTaskEl===e&&e.getBoundingClientRect().height<20&&!$('adTaskCard').hidden&&$('adTaskCard').offsetParent)m.hidden=false},8000)},true,()=>gone(6e5,null))}
// 09.12 (Влад): «Без реклами» / VIP+ — кнопки реклами дають нагороду одразу, без відео (сервер adSkip: ті самі межі й перерви, намір adIntent; у Жнивах — як перегляд)
const noAdOn=()=>!!(V&&V.noAd>Date.now()),dtm=s=>{const d=new Date(s);return dt(s)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
// 10.12 (Влад, скрін «Наступний перегляд для яйця — пізніше»): сервер на перерві 15 с між нагородами шле ad_gap / ad_limit — тексти про яйце; тут свої тексти й кнопка з відліком
let noAdNx=0;const noAdTick=()=>{const b=$('tkAd'),w=noAdNx-Date.now();if(w>0){if(b){b.disabled=true;b.textContent='⏳ '+Math.ceil(w/1e3)+' '+T('noad_s')}setTimeout(noAdTick,500)}else{dirty.tasks=1;flush()}};
function adSkip(){const w=noAdNx-Date.now();if(w>0){toast('⏳ '+T('noad_gap',{s:Math.ceil(w/1e3)}));return}
 const C0=errCtx;errCtx={ad_gap:T('noad_gap',{s:15}),ad_limit:T('noad_limit')};
 const p=act('adSkip',{},r=>{const o=r.out||{};adEggAt=0;haptic('light');toast('📺 '+(o.egg?T('noad_egg',{m:Math.round((o.cut||0)/60e3)}):o.exp?T('noad_exp',{m:Math.round((o.cut||0)/60e3)}):T('noad_ok',{a:o.ash||0,c:o.ch||0})+(o.extra&&o.extra.epic?' + '+T('noad_ep'):'')));noAdNx=Date.now()+15e3;dirty.pet=1;dirty.tasks=1;setTimeout(noAdTick,0)});Promise.resolve(p).finally(()=>{errCtx=C0})}
// вікно очікування реклами: ✕ або тап поза карткою скасовує показ (destroy і обрив запиту — щоб ролик не виринув пізніше)
const AD_WAIT=25e3;let adTok=0,adBusy=0,adTm=0,adAt=0;
function adOvOff(){clearTimeout(adTm);const o=$('adOv');if(o)o.remove()}
function adCancel(){adTok++;adBusy=0;adOvOff();adEggDrop();try{adAb&&adAb.abort()}catch(e){}try{adCtl&&adCtl.destroy&&adCtl.destroy()}catch(e){}adCtl=null}
function adOvOn(){adOvOff();const o=document.createElement('div');o.id='adOv';o.innerHTML=`<div class="adov-c"><button class="adov-x" aria-label="✕">✕</button><div class="adov-i">📺</div><b>${T('ad_load')}</b><p class="hint">${T('ad_load_h')}</p></div>`;
 o.onclick=e=>{if(e.target===o||e.target.closest('.adov-x'))adCancel()};document.body.appendChild(o)}
function watchAd(){if(noAdOn())return setTimeout(adSkip,0); // критик 09.12: з колбека act (adIntent → watchAd) act ще зайнятий
const K=V.tasks;if(!K||!K.block)return toast(T('ad_soon'));
 if(V.twin)return toast(T('twin_ad'));
 // 01.01 (скарга Надії): поки AdsGram вантажить ролик, показуємо вікно очікування. Раніше екран мовчав: гравець тиснув ще раз (AdsGram відмовляв, намір яйця губився)
 // або йшов далі, і реклама відкривалась уже на іншому екрані
 if(adBusy&&Date.now()-adAt<18e4)return;const t=++adTok,n0=K.ads&&K.ads.n;adBusy=1;adAt=Date.now();adOvOn();adTm=setTimeout(()=>{if(t===adTok&&adBusy){adRep('slow','load','');adCancel();toast(T('ad_slow'))}},AD_WAIT);
 const end=()=>{if(t!==adTok||!adBusy)return false;adBusy=0;adOvOff();return true};
 adsgram(()=>{if(t!==adTok||!adBusy)return; // скасовано, поки вантажився скрипт
  try{if(!adCtl){adCtl=window.Adsgram.init({blockId:String(K.block)});adCtl.addEventListener('onStart',adOvOff)}
  adAbB=String(K.block);adAb=window.AbortController?new AbortController():null;adCtl.show().then(r=>{const mine=end();if(r&&r.done){const E=adEggOn()&&V&&V.tasks&&V.tasks[adEggK];if(E){E.n=(E.n||0)+1;E.next=Date.now()+(E.gap||7200e3);dirty.pet=1;flush()}adEggAt=0;adRep('done','','');toast(T('ad_wait'));[3e3,9e3,30e3,60e3].forEach(x=>setTimeout(()=>sync(true),x)); /* 13.11 (Влад): кнопка й таймер оновлюються одразу, а не після наступної синхронізації */
    if(!E)setTimeout(()=>{const A=V&&V.tasks&&V.tasks.ads;if(A&&A.n===n0)toast(T('ad_late'))},13e3)} // нагорода лише після підтвердження AdsGram серверу; запізнюється — кажемо прямо
   else if(mine)adEggDrop()}).catch(r=>{if(!end())return;adEggDrop();const d=adDs(r);adRep('show',r&&r.state,d);toast(T('ad_none')+(d?' · AdsGram: '+d.slice(0,80):''))})}catch(e){if(!end())return;adEggDrop();const d=adDs(e);adRep('init','',d);toast(T('ad_err')+(d?' · '+d.slice(0,80):''))}},false,()=>{if(end()){adEggDrop();toast(T('ad_err'))}})}
const SUB_N={news:'@GRIMTALENEWS',chat:'@GRIMTALECHAT',pay:'@GRIMTALEPAYOUTS',serr:'@cryptoserror',kler:'@klerNFT',tgp:'@TGGamesProfit',stark:'@starkin_money',b4d:'@B4DBOYTCRYPTO',cim:'@CryptoInvestmentsM',gtw:'@gramtowallet'};
function tgOpen(u){const w=window.Telegram&&Telegram.WebApp;if(/^https:\/\/t\.me\//.test(u)&&w&&w.openTelegramLink)w.openTelegramLink(u);else if(w&&w.openLink)w.openLink(u);else window.open(u,'_blank')}
var humF=0; // 15.11: гравець у чаті Grimtale, але ще не натиснув «Я людина» — підтвердити через @GrimtaleGuardBot
function humGo(){const u='https://t.me/GrimtaleGuardBot?start=human',w=tg();if(w&&w.openTelegramLink)w.openTelegramLink(u);else window.open(u,'_blank','noopener')}
function dqCard(){const P=V.pass;if(!P||!P.dq)return'';const dr=rwTxt(P.dqR),BQ=P.dq.find(q=>q.k==='bio'),BI=V.bio||{};
 return `<div class="card"><h4>☀️ ${T('dq')}</h4>`+P.dq.map(q=>qRow(q,P.dPts,q.k==='bio'?dr+' ⚱️'+(BI.ash||10):q.k==='tgn'?dr+' ⚱️'+((V.tgn||{}).ash||20):dr)).join('')+(BQ&&!BI.taken?`<p class="hint" style="margin:6px 0">${T('bio_below',{t:T('q_bio')})}</p>`:'')+`<p class="hint">${P.db?'✅ ':''}${T('dq_all',{r:chestIc(2)+'×'+P.allCh+' ⚱️'+P.allAsh})}</p><p class="hint">${T('dq_reset')}</p></div>`}
function renderTasks(){
 const K=V.tasks;if(!$('tkList'))$('p-tasks').innerHTML=`<div id="tkList"></div><div class="card" id="adTaskCard" hidden><h4>🎯 <span id="adtT"></span></h4><p class="hint" id="adtH" style="margin:0 0 6px"></p><div id="adTaskBox"></div><p class="hint" id="adtNone" style="margin:4px 0 0" hidden></p><p class="hint" id="adtD" style="margin:4px 0 0"></p></div>`; // рекламні завдання AdsGram — у «Щоденні» (Влад 24.11 «А»)
 const el=$('tkList');if(!K){el.innerHTML=`<div class="empty">${T('loading')}</div>`;return}
 const A=K.ads,keyTxt=A.tier?'🗝️'+T('tier',{n:A.tier}):chestIc(A.xG||2); // 19.11 (Влад): кожен 5-й — епічна (xG 3)
 let h=`<p class="hint">${T('tk_hint')}</p>`+cardsBox()+dqCard(); // 24.11 (Влад): квести дня — тут, не в «Пропуск»
 if(humF)h+=`<div class="card" style="border-color:#f2c14e"><h4>💬 ${T('hum_t')}</h4><p class="hint" style="margin:0 0 6px">${T('hum_h')}</p><button class="btn pri" id="qHum">✅ ${T('hum_btn')}</button></div>`;
 h+=`<div class="card"><h4>📺 ${T('ad_t')}</h4><p class="hint" style="margin:0 0 6px">${T('ad_hint',{c:(A.ash?'⚱️'+A.ash+' + ':'')+chestIc(A.chG||1)+'×'+A.ch,n:A.keyEvery,k:keyTxt})}</p><div class="bar"><i style="width:${A.n/A.max*100}%;background:#f2c14e"></i></div><div class="row" style="align-items:center;margin-top:6px"><span class="hint" style="flex:2;margin:0">${T('ad_cnt',{n:A.n,m:A.max})}</span><button class="btn pri" id="tkAd" ${A.n<A.max&&!(noAdOn()&&Date.now()<noAdNx)?'':'disabled'}>${noAdOn()?(Date.now()<noAdNx?'⏳ '+Math.ceil((noAdNx-Date.now())/1e3)+' '+T('noad_s'):'⏩ '+T('noad_btn')):'▶️ '+T('ad_btn')}</button></div>${noAdOn()?`<p class="hint" style="margin:6px 0 0;color:var(--gold)">📺 ${T('noad_on',{d:dtm(V.noAd)})}</p>`:('noAd' in V?`<p class="hint" style="margin:6px 0 0"><a href="#" id="tkNoAd" style="color:var(--gold);text-decoration:none">📺 ${T('noad_promo')} ›</a></p>`:'')}</div>`;
 const S=V.share;h+=`<div class="card"><h4>📣 ${T('share')}</h4><p class="hint" style="margin:0 0 6px">${T('share_hint',{g:fmt(S.gold),a:S.ash})}</p><button class="btn pri" id="qShare">${S.taken?'✅ '+T('share_again'):T('share_btn')}</button></div>`;
 const BI=V.bio||{};h+=`<div class="card"><h4>🔗 ${T('q_bio')} · ⚱️${BI.ash||10}</h4>`+(BI.taken?`<p class="hint">✅ ${T('tk_done_today')}</p>`:`<p class="hint" style="margin:0 0 6px">${T('bio_hint',{l:bioLink()})}</p><div class="row" style="gap:8px"><button class="btn" id="qBioCopy">📋 ${T('bio_copy')}</button><button class="btn pri" id="qBioChk">🔗 ${T('bio_check')}</button></div>`)+`</div>`;
 const TN=V.tgn;if(TN)h+=`<div class="card"><h4>🏷️ ${T('q_tgn')} · ⚱️${TN.ash}</h4>`+(TN.taken?`<p class="hint">✅ ${T('tk_done_today')}</p>`:`<p class="hint" style="margin:0 0 6px">${T('tgn_hint')}</p><button class="btn pri" id="qTgnChk">🏷️ ${T('bio_check')}</button>`)+`</div>`; // 11.12 (Влад): «Grimtale» в імені Telegram
 el.innerHTML=h;
 mountAdTask(K);el.querySelectorAll('[data-cardc]').forEach(b=>b.onclick=cardClaim);
 if($('qHum'))$('qHum').onclick=()=>{humGo();humF=0;setTimeout(()=>{try{sync(true)}catch(e){}},8000)};
 $('tkAd').onclick=()=>{adEggDrop();watchAd()};if($('tkNoAd'))$('tkNoAd').onclick=e=>{e.preventDefault();haptic('light');ssub='conv';shopData=null;const b=document.querySelector(tabBtn('shop'));if(b)b.click()};$('qShare').onclick=shareStory;
 if($('qBioCopy')){$('qBioCopy').onclick=()=>copyText(bioLink());$('qBioChk').onclick=()=>act('bio',{},r=>{toast('🔗 +⚱️'+r.out.ash);haptic('medium')})}
 if($('qTgnChk'))$('qTgnChk').onclick=()=>act('tgn',{},r=>{toast('🏷️ +⚱️'+r.out.ash);haptic('medium')});
}
// 24.11 (Влад): «Завдання з підпискою — у нову вкладку «Партнерські»»: підписки на канали й партнерські завдання (рекламні AdsGram — у «Щоденні», Влад «А»)
function renderPtn(){
 const K=V.tasks;if(!$('ptnList'))$('p-ptn').innerHTML=`<div id="ptnList"></div>`;
 const el=$('ptnList');if(!K){el.innerHTML=`<div class="empty">${T('loading')}</div>`;return}
 // 24.11 (Влад: «на різних телефонах вкладка виглядає по-різному»): картка завдання — назва (довгі @канали переносяться), нагорода, кнопки на всю ширину знизу; невиконані — зверху
 const card=(done,ic,title,rw,btns)=>`<div class="card tkc${done?' done':''}"><div class="tkc-t">${done?'✅':ic} ${title}</div><div class="tkc-r">${done?T('tk_done'):T('tk_rw')+': '+rw}</div>${done?'':`<div class="tkc-b">${btns}</div>`}</div>`;
 const nm=c=>`<b>${esc(c)}</b>`,bySt=(a,f)=>a.slice().sort((x,y)=>(f(x)?1:0)-(f(y)?1:0));
 let h=`<p class="hint">${T('ptn_hint')}</p>`;
 // 08.12 (Влад: «не треба було створювати окрему колонку партнерів, просто як і інші завдання»): завдання партнерів — у тому ж списку, що й підписки, без заголовка «Партнери»; невиконані — зверху
 const sC=K.subs.map(x=>({ok:x.ok,h:card(x.ok,'📢',T('sub_one',{c:nm(SUB_N[x.k]||x.chat)}),RIS('ash')+' '+(x.ash||K.subAsh),`<button class="btn" data-sgo="${esc(x.url||x.chat)}">${T('tk_go')}</button><button class="btn pri" data-sck="${x.k}">${T('tk_check')}</button>`)}));
 const pC=(K.ptn||[]).map(p=>({ok:p.ok,h:card(p.ok,'🎯',esc(p.t[LANG]||p.t.en||p.id).replace(/(@\w+)/g,'<b>$1</b>'),[p.ash?RIS('ash')+' '+p.ash:'',p.ch?chestIc(1)+'×'+p.ch:'',p.key?'🗝️×'+p.key:''].filter(Boolean).join(' + '),`<button class="btn" data-pgo="${p.id}">${T('tk_go')}</button><button class="btn pri" data-pck="${p.id}" ${p.open?'':'disabled'}>${T('tk_check')}</button>`)}));
 h+=bySt(sC.concat(pC),x=>x.ok).map(x=>x.h).join('')+`<p class="hint">${T('sub_hint',{a:K.subAsh})}</p>`;
 el.innerHTML=h;
 el.querySelectorAll('[data-sgo]').forEach(b=>b.onclick=()=>tgOpen(/^https:\/\/t\.me\//.test(b.dataset.sgo)?b.dataset.sgo:'https://t.me/'+b.dataset.sgo.replace('@',''))); // 26.11: url із сервера (запрошувальне посилання) або @канал
 el.querySelectorAll('[data-sck]').forEach(b=>b.onclick=()=>act('subCheck',{k:b.dataset.sck},r=>{toast('📢 +⚱️'+r.out.ash);haptic('medium')}));
 el.querySelectorAll('[data-pgo]').forEach(b=>b.onclick=()=>{const p=K.ptn.find(x=>x.id===b.dataset.pgo);tgOpen(p.url);act('ptnOpen',{id:p.id})});
 el.querySelectorAll('[data-pck]').forEach(b=>b.onclick=()=>act('ptnCheck',{id:b.dataset.pck},r=>{toast('🎯 '+[r.out.ash?'+'+r.out.ash+' ⚱️':'',r.out.ch?'+'+r.out.ch+'🧰':'',r.out.keyN?'+🗝️×'+r.out.keyN:''].filter(Boolean).join(' '));haptic('medium')}));

}
const SHARE_N=6,SHARE_IMG=()=>new URL('assets/share/s'+(Math.floor(Date.now()/864e5)%SHARE_N+1)+'.jpg',location.href).href; // колесо картинок Stories: щодня інша (07.11)
function shareStory(){
 const w=window.Telegram&&Telegram.WebApp,link=inviteLink(),txt=T('share_txt'),S=V.share||{};
 const done=()=>{if(!S.taken)setTimeout(()=>act('share',{},r=>toast('📣 +💰'+fmt(r.out.gold)+' +⚱️'+r.out.ash)),1200)};
 try{if(w&&w.shareToStory&&w.isVersionAtLeast&&w.isVersionAtLeast('7.8')){const prem=w.initDataUnsafe&&w.initDataUnsafe.user&&w.initDataUnsafe.user.is_premium;
  w.shareToStory(SHARE_IMG(),prem?{text:(txt+' '+link).slice(0,2000),widget_link:{url:link,name:'Grimtale'}}:{text:(txt+' '+link).slice(0,200)});done();return}}catch(e){}
 if(w&&w.openTelegramLink){w.openTelegramLink('https://t.me/share/url?url='+encodeURIComponent(link)+'&text='+encodeURIComponent(txt));done();return}
 copyText(link);done();
}
// 04.12 (Влад «Б», набір 2): намальовані значки досягнень у медальйоні (Higgsfield, 4 кредити); золота рамка — усі зірки зібрано. Нове досягнення без картинки — емодзі achi_*
const ACH_IMG=['kills','stage','lvl','bosses','dng','arena','chests','leg','myth','mythF','ast','astF','pets','coll','wb','wbk'];
// ===== 04.12 (Влад) «Профіль гравця»: аватар у рамці, титул, картка гравця (шапка «Паспорт» + вітрина героя з вихованцем), вітрина до 6 медалей =====
// Обране зберігає й перевіряє сервер (profSet); картку інших дає playerCard за ключем ck (рейтинги) або id співклановця (чат).
const AVC={sk:[.5,.22,.42],d:[.5,.22,.42],wolf:[.74,.38,.5],owl:[.5,.32,.56],golem:[.5,.30,.56],raven:[.5,.40,.62],ghost:[.5,.32,.56],phoenix:[.5,.28,.56],cerb:[.58,.36,.52],cyc:[.52,.32,.56]}; // центр і частка кадру — обличчя
const avaBg=a=>{a=String(a||'d');let src='',c=null;if(a.indexOf('sk:')===0&&SKF[a.slice(3)]){src=skImg(a.slice(3));c=AVC.sk}else if(a.indexOf('pet:')===0&&AVC[a.slice(4)]){src=IMG('pet_'+a.slice(4)+'3')+'?v=3';c=AVC[a.slice(4)]}
 if(!c)return 'url(assets/icon-ava.png) center/cover';const s=c[2],p=v=>((v-s/2)/(1-s)*100).toFixed(1)+'%';return `url(${src}) ${p(c[0])} ${p(c[1])}/${(100/s).toFixed(1)}%`};
const FRMI={bronze:'skins/badge_bronze',silver:'skins/badge_silver',gold:'skins/badge_gold',vip:'frm/vip',moon:'frm/moon',winter:'frm/winter',vladar:'frm/vladar',santa:'frm/santa',champ:'frm/champ',m1:'frm/m1'},FRM_ALL=['bronze','silver','gold','vip','moon','winter','champ'];
const pAva=(a,f,sz)=>`<span class="pav f-${FRMI[f]?f:'none'}" style="width:${sz}px;height:${sz}px"><span class="ava" style="background:${avaBg(a)}"></span>${FRMI[f]?`<img class="frm" src="assets/${FRMI[f]}.webp?v=1" alt="">`:''}</span>`;
const TTL_A={horde:['kills',4],abyss:['stage',11],vet:['lvl',8],bhunt:['bosses',4],dlord:['dng',5],glad:['arena',3],tres:['chests',5],legend:['leg',5],mythm:['myth',5],stub:['mythF',4],esmith:['ast',4],eappr:['astF',3],tamer:['pets',3],collr:['coll',5],bscourge:['wb',3],slayer:['wbk',1],arenaw:['arena'],zhw:['chests'],santa:['wbk']}; // 18.12: «Гроза Санти» — 6-й рівень трофея Злого Санти
const pTitle=(id,sm)=>id&&TTL_A[id]?`<span class="ptitle${sm?' sm':''}"><img src="assets/ach/${TTL_A[id][0]}.webp?v=1" alt="">${esc(T('ttl_'+id))}</span>`:'';
// вікно поверх відкритого (річ із картки гравця): після ✕ знову видно картку
function modalOver(fn){const q=queue.shift();const n=queue.length;fn();if(queue.length>n){const it=queue.pop();queue.unshift(it);if(q)queue.splice(1,0,q)}else if(q)queue.unshift(q);showModal()}
function modalDrop(tag){if(queue[0]&&queue[0].tag===tag){queue.shift();showModal()}}
let pcBusy=0;
function openCard(a){if(pcBusy||!a)return;pcBusy=1;haptic('light');chatApi('playerCard',a).then(o=>showCard(o)).catch(e=>toast(errT(e))).finally(()=>{pcBusy=0})}
function showCard(c){if(!c)return;const eq=(c.eq||[]).filter(it=>it&&RAR[it.r]&&SLOT[it.slot]),pn=c.pn,md=c.md||[],mds=c.mds||{};
 const gs=(it,i)=>`<div class="gs" data-pi="${i}" style="--rc:${RAR[it.r].c}">${gearIc(it)}</div>`;
 const pet=c.pet&&c.pet.sp?`<img class="petv" src="${petImg(c.pet.sp,c.pet.l)}" alt=""><span class="pettag">${esc(T('pet_'+c.pet.sp))} ★${c.pet.s||0}</span>`:'';
 const h=`<div class="pab"><div class="ph">${pAva(c.av,c.fr,96)}<div><div class="pname">${esc(c.name)}</div>${pTitle(c.tt)}<div class="pclan">${pn&&pn[0]?penI(pn,20)+' '+esc(pn[0])+' · ':''}🏆 ${fmt(c.rating||0)}</div></div></div>
 ${!c.me&&c.ck?`<div class="pmbtns pcw"><button class="btn pri" data-pcw="1">✉️ ${T('pm_write')}</button></div>`:''}<div class="pstat"><div><b>${c.lvl||1}</b><span>${T('pf_lvl')}</span></div><div><b>${c.stage||1}</b><span>${T('pf_stage')}</span></div><div><b>💪 ${fmt(c.pow||0)}</b><span>${T('pf_pow')}</span></div></div>
 <div class="stg"><img class="hero${pet?' h2':''}" src="${skImg(c.sk)}" alt="">${pet}<div class="sl"><div class="col">${eq.slice(0,3).map((it,i)=>gs(it,i)).join('')}</div><div class="col">${eq.slice(3).map((it,i)=>gs(it,i+3)).join('')}</div></div></div>
 ${eq.length?`<div class="hint2">${T('pf_tap')}</div>`:''}
 ${md.length?`<div class="psec">${T('pf_meds')}</div><div class="pmed6">${md.map(k=>`<div class="m" title="★${mds[k]||0}"><img src="assets/ach/${k}.webp?v=1" alt=""><em>${mds[k]||0}★</em></div>`).join('')}</div>`:''}</div>`;
 modal(h,null,null,()=>{document.querySelectorAll('#mbox [data-pi]').forEach(b=>b.onclick=()=>{const it=eq[+b.dataset.pi];if(it)modalOver(()=>itemCard(it,c.me?'':c.name))});const w=document.querySelector('#mbox [data-pcw]');if(w)w.onclick=()=>{modalDrop('pcard');pmStart({k:c.ck})}},'pcard')}
// налаштування в Профілі: аватар, рамка, титул, вітрина медалей, показ вихованця
function profSetHtml(){const p=V&&V.prof;if(!p)return '';const nm=G.nick||((tg()&&tg().initDataUnsafe&&tg().initDataUnsafe.user)||{}).first_name||'Hero';
 return `<div class="card pfset"><h4>🪪 ${T('pf_my')}</h4><div class="pfrow">${pAva(p.av,p.fr,76)}<div style="min-width:0"><div class="pname">${esc(nm)}</div>${pTitle(p.tt)||`<span class="hint" style="margin:0">${T('pf_nott')}</span>`}<div class="hint" style="margin:3px 0 0">${T('pf_stars',{n:p.stars||0})}</div></div></div>
 <div class="pfbtns"><button class="btn" data-pfe="av">🖼 ${T('pf_ava')}</button><button class="btn" data-pfe="fr">🔲 ${T('pf_frm')}</button><button class="btn" data-pfe="tt">🏷️ ${T('pf_ttl')}</button><button class="btn" data-pfe="md">🏅 ${T('pf_meds')}</button></div>
 <label class="pfsw"><input type="checkbox" id="pfPet" ${p.np?'':'checked'}><span>${T('pf_pet')}</span></label>
 <button class="btn pri" id="pfView" style="width:100%;margin-top:8px">👁 ${T('pf_view')}</button></div>`}
function profSetBind(){if(!$('pfView'))return;const p=V.prof;
 $('pfView').onclick=()=>openCard({p:profData&&profData.id||0});
 $('pfPet').onchange=e=>act('profSet',{np:e.target.checked?0:1},()=>{dirty.prof=1;toast(T(e.target.checked?'pf_pet_on':'pf_pet_off'))});
 document.querySelectorAll('[data-pfe]').forEach(b=>b.onclick=()=>profPick(b.dataset.pfe))}
// 13.12 (Влад «а б б · а а б», вигляд «А»): скринька ідей — картка в Профілі, нова ідея одним вікном, «Мої ідеї» окремим.
// Схожі ідеї підказуються під час набору (без статусу — «Уже робимо» не публічне); Попіл — першому автору, коли ідея вийшла в гру.
let ideaD=null,ideaAt=0,ideaBusy=0;const ID_PL=['fight','bag','forge','dng','arena','clan','pets','shop','other'],ID_CLS={new:'new',ask:'q',take:'work',done:'done',no:'no',known:'work',dup:'new',sup:'sup'};
const idLet=s=>(String(s).match(/\p{L}/gu)||[]).length;
function ideaLoad(){if(ideaBusy)return Promise.resolve(ideaD);ideaBusy=1;return chatApi('ideaInfo',{}).then(o=>{ideaD=o;ideaAt=Date.now();return o}).catch(()=>ideaD).finally(()=>{ideaBusy=0})}
function ideaCardHtml(){const d=ideaD,lock=d&&d.lvl<d.need;
 return `<div class="card" id="idcard"><h4>💡 ${T('id_t')}</h4><p class="hint">${T('id_h')}</p>${lock?`<p class="hint" style="margin:0">🔒 ${T('id_lvl',{n:d.need})}</p>`:`<div class="row" style="margin:0"><button class="btn pri" id="idNew">💡 ${T('id_new')}</button><button class="btn" id="idMy">📋 ${T('id_my')}${d&&d.ask?`<span class="iddot">${d.ask}</span>`:''}</button></div>`}</div>`}
function ideaBind(){if(!ideaBusy&&Date.now()-ideaAt>6e4)ideaLoad().then(o=>{if(o)dirty.prof=1});const n=$('idNew'),m=$('idMy');if(n)n.onclick=ideaForm;if(m)m.onclick=ideaMine}
function ideaSimHtml(L){if(!L||!L.length)return '';return `<div class="idsim"><div class="t">🔎 ${T('id_sim')}</div>${L.map(x=>`<div class="it"><b>${esc(x.t)}</b><em>👍 ${x.n}</em>${x.did?`<span class="iddid">✓ ${T('id_did')}</span>`:`<button class="btn" data-isup="${x.id}">👍 ${T('id_sup')}</button>`}</div>`).join('')}<div class="idsh">${T('id_sim_h')}</div></div>`}
function ideaForm(){haptic('light');const d=ideaD||{};let pl='',simT=0,last='',sims=[];
 const h=`<h3>💡 ${T('id_new')}</h3><div class="idf"><label>${T('id_what')}</label><textarea id="idW" maxlength="300" placeholder="${esc0(T('id_ph_what'))}"></textarea><div id="idSim"></div>
 <label>${T('id_why')} <span class="idopt">${T('id_opt')}</span></label><textarea id="idY" maxlength="400" placeholder="${esc0(T('id_ph_why'))}"></textarea>
 <label>${T('id_where')}</label><div class="idchips">${ID_PL.map(k=>`<span data-ipl="${k}">${T('id_pl_'+k)}</span>`).join('')}</div><div class="iderr" id="idErr"></div></div>
 <button class="btn pri" id="idSend" style="width:100%;margin-top:12px">📨 ${T('id_send')}</button><div class="idrule">${d.left===0?T('id_rule0'):T('id_rule',{n:d.left==null?3:d.left})}</div>`;
 modal(h,null,null,()=>{const W=$('idW'),E=$('idErr'),S=$('idSend');
  const sendTxt=()=>{S.textContent='📨 '+T(sims.length?'id_send2':'id_send')};
  const bindSup=()=>document.querySelectorAll('#idSim [data-isup]').forEach(b=>b.onclick=()=>{b.disabled=true;chatApi('ideaSup',{id:+b.dataset.isup}).then(o=>{haptic('light');toast(T('id_sup_ok'));const x=sims.find(z=>z.id===+b.dataset.isup);if(x){x.did=1;x.n=o.sup}$('idSim').innerHTML=ideaSimHtml(sims);bindSup();ideaAt=0}).catch(e=>{b.disabled=false;toast(errT(e))})});
  const look=()=>{const t=W.value.trim();if(idLet(t)<8||t===last)return;chatApi('ideaSim',{t}).then(o=>{if(o.list===null){clearTimeout(simT);simT=setTimeout(look,1600);return}last=t;sims=o.list||[];if(!$('idSim'))return;$('idSim').innerHTML=ideaSimHtml(sims);bindSup();sendTxt()}).catch(()=>{})};
  W.oninput=()=>{E.textContent='';clearTimeout(simT);simT=setTimeout(look,1200)};
  document.querySelectorAll('#mbox [data-ipl]').forEach(c=>c.onclick=()=>{pl=pl===c.dataset.ipl?'':c.dataset.ipl;document.querySelectorAll('#mbox [data-ipl]').forEach(z=>z.classList.toggle('on',z.dataset.ipl===pl))});
  S.onclick=()=>{const what=W.value.trim(),why=$('idY').value.trim();if(idLet(what)<8){E.textContent=T('id_e_short');W.focus();return}
   S.disabled=true;chatApi('ideaAdd',{what,why,place:pl}).then(o=>{ideaD=o;ideaAt=Date.now();dirty.prof=1;haptic('heavy');modalDrop('idform');ideaOk()}).catch(e=>{S.disabled=false;E.textContent=errT(e)})}},'idform')}
function ideaOk(){modal(`<div class="idok"><div class="big">📜</div><h3>${T('id_ok_t')}</h3><p class="hint">${T('id_ok_h')}</p></div><button class="btn pri" id="idOkMy" style="width:100%">📋 ${T('id_my')}</button>`,null,null,()=>{$('idOkMy').onclick=()=>{modalDrop('idok');ideaMine()}},'idok')}
function ideaMineHtml(){const L=(ideaD&&ideaD.list)||[];
 const sub=x=>x.st==='done'?(x.rw?`<span class="idgift">🎁 ${T('id_gift',{n:x.rw})}</span>`:T(x.sp?'id_sub_supd':'id_sub_done')):x.st==='sup'?T('id_sub_sup',{n:x.sup}):T('id_sub_'+x.st);
 const row=x=>x.st==='ask'?`<div class="idrow q"><div class="h"><b>${esc(x.t)}</b><span class="idst st-q">❓ ${T('id_st_ask')}</span></div><div class="qq">${T('id_q',{q:esc(x.q||'')})}</div><textarea data-ians="${x.id}" maxlength="400" placeholder="${esc0(T('id_ans_ph'))}"></textarea><div class="iderr" data-iaerr="${x.id}"></div><button class="btn pri" data-iab="${x.id}">${T('id_ans')}</button></div>`
  :`<div class="idrow"><div class="h"><b>${esc(x.t)}</b><span class="idst st-${ID_CLS[x.st]||'new'}">${T('id_st_'+x.st)}</span></div><div class="s">${sub(x)}</div></div>`;
 return `<h3>📋 ${T('id_my')}</h3>${L.length?`<div class="idlist">${L.map(row).join('')}</div>`:`<p class="hint">${T('id_empty')}</p>`}`}
function ideaMine(){haptic('light');const go=()=>modal(ideaMineHtml(),null,null,()=>document.querySelectorAll('#mbox [data-iab]').forEach(b=>b.onclick=()=>{const id=+b.dataset.iab,ta=document.querySelector(`#mbox [data-ians="${id}"]`),er=document.querySelector(`#mbox [data-iaerr="${id}"]`),a=ta.value.trim();
  if(!a){er.textContent=T('id_e_ans');ta.focus();return}b.disabled=true;chatApi('ideaAns',{id,a}).then(o=>{ideaD=o;ideaAt=Date.now();dirty.prof=1;haptic('heavy');toast(T('id_ans_ok'));modalDrop('idmy');ideaMine()}).catch(e=>{b.disabled=false;er.textContent=errT(e)})}),'idmy');
 if(ideaD&&Date.now()-ideaAt<15e3)go();else ideaLoad().then(go)}
function profPick(k){const p=V&&V.prof;if(!p)return;const o=p.opts||{},done=Object.fromEntries((V.ach||[]).map(x=>[x.id,x]));
 const set=(a,t)=>act('profSet',a,()=>{modalDrop('pfpick');dirty.prof=1;haptic('light');toast(t||T('pf_saved'))});
 if(k==='av'){const h=`<h3>🖼 ${T('pf_ava')}</h3><p class="hint">${T('pf_ava_h')}</p><div class="pfgrid">${o.av.map(a=>`<button class="pfo${p.av===a?' on':''}" data-pv="${esc0(a)}">${pAva(a,'',58)}</button>`).join('')}</div>`;
  modal(h,null,null,()=>document.querySelectorAll('#mbox [data-pv]').forEach(b=>b.onclick=()=>set({av:b.dataset.pv})),'pfpick');return}
 if(k==='fr'){const lock=f=>p.thr&&p.thr[f]?T('pf_fr_need',{n:p.thr[f]}):T('pf_fr_'+f+'_h');
  const h=`<h3>🔲 ${T('pf_frm')}</h3><p class="hint">${T('pf_frm_h',{n:p.stars||0})}</p><div class="pfgrid">${['',...FRM_ALL,...(o.fr.includes('m1')&&!FRM_ALL.includes('m1')?['m1']:[]),...(o.fr.includes('vladar')?['vladar']:[]),...(o.fr.includes('santa')?['santa']:[])].map(f=>{const ok=!f||o.fr.includes(f);return `<button class="pfo${(p.fr||'')===f?' on':''}${ok?'':' off'}" data-pf="${f}" ${ok?'':'disabled'}>${pAva(p.av,f,58)}<small>${f?T('pf_fr_'+f):T('pf_none')}</small>${ok?'':`<small class="lk">🔒 ${lock(f)}</small>`}</button>`}).join('')}</div>`;
  modal(h,null,null,()=>document.querySelectorAll('#mbox [data-pf]:not([disabled])').forEach(b=>b.onclick=()=>set({fr:b.dataset.pf})),'pfpick');return}
 if(k==='tt'){const need=id=>{const a=TTL_A[id];return a[1]?`<img src="assets/ach/${a[0]}.webp?v=1" alt="">★${a[1]}${done[a[0]]?' ('+done[a[0]].done+'/'+done[a[0]].t.length+')':''}`:T('pf_tt_'+id+'_h')};
  const h=`<h3>🏷️ ${T('pf_ttl')}</h3><p class="hint">${T('pf_ttl_h')}</p><div class="pflist"><button class="pfo row${!p.tt?' on':''}" data-pt="">${T('pf_nott2')}</button>${Object.keys(TTL_A).map(id=>{const ok=o.tt.includes(id);return `<button class="pfo row${p.tt===id?' on':''}${ok?'':' off'}" data-pt="${id}" ${ok?'':'disabled'}>${pTitle(id)}${ok?'':`<small class="lk">🔒 ${need(id)}</small>`}</button>`}).join('')}</div>`;
  modal(h,null,null,()=>document.querySelectorAll('#mbox [data-pt]:not([disabled])').forEach(b=>b.onclick=()=>set({tt:b.dataset.pt})),'pfpick');return}
 if(k==='md'){let sel=(p.set&&p.set.md||[]).filter(x=>o.md.includes(x));const max=6;
  const h=`<h3>🏅 ${T('pf_meds')}</h3><p class="hint">${T('pf_meds_h',{n:max})}</p><div class="pfgrid md">${o.md.map(a=>`<button class="pfo${sel.includes(a)?' on':''}" data-pm="${a}"><span class="m"><img src="assets/ach/${a}.webp?v=1" alt=""></span><small>${done[a]?done[a].done+'/'+done[a].t.length+'★':''}</small></button>`).join('')||`<p class="hint">${T('pf_meds_0')}</p>`}</div><p class="sub" id="pfMdN" style="text-align:center">${sel.length}/${max}</p>`;
  modal(h,T('save'),()=>{set({md:sel},T('pf_saved'))},()=>document.querySelectorAll('#mbox [data-pm]').forEach(b=>b.onclick=()=>{const a=b.dataset.pm,i=sel.indexOf(a);if(i>=0)sel.splice(i,1);else if(sel.length<max)sel.push(a);else{toast(T('pf_meds_max',{n:max}));return}b.classList.toggle('on',sel.includes(a));$('pfMdN').textContent=sel.length+'/'+max}),'pfpick')}}
// ===== 04.12 (Влад «А / А / Б») глобальний чат «Світ»: кнопка 💬 угорі, писати з 10 рівня, переклад — кнопкою «Перекласти» =====
// Окреме вікно поверх гри (#wcRoot, як чат клану на весь екран). Вкладка «Клан» веде в чат клану; там — вкладка назад у «Світ».
const WC={tab:'world',open:0,msgs:[],after:0,at:0,me:null,online:0,tr:0,t:null,busy:0,sending:0,reply:null,trs:{},orig:{},older:1,first:1};
const wcLang=()=>LANG==='uk'||LANG==='ru'||LANG==='en'?LANG:'en';
function wcBtnSet(){let b=$('wcBtn');const top=document.querySelector('.top .cur');if(!top)return;
 if(!b){b=document.createElement('button');b.id='wcBtn';b.className='chatbtn';b.type='button';b.setAttribute('aria-label',T('wc_t'));b.onclick=()=>wcOpen();top.before(b)}
 const n=Math.min(99,(chatU>0?chatU:0)+(V&&V.pu||0));b.innerHTML='💬'+(n?`<b>${n}</b>`:V&&V.wu?'<b class="dot"></b>':'')}
function wcTabs(on){const cn=clanData&&clanData.clan&&clanData.clan.name;return `<div class="wtabs"><button data-wct="world" class="${on==='world'?'on':''}">🌍 ${T('wc_world')}${on==='world'&&WC.online?`<i>● ${WC.online}</i>`:''}</button><button data-wct="clan" class="${on==='clan'?'on':''}">🛡️ ${esc(cn||T('wc_clan'))}${on!=='clan'&&chatU>0?`<b class="dot">${Math.min(99,chatU)}</b>`:''}</button><button data-wct="pm" class="${on==='pm'?'on':''}">✉️ ${T('pm_t')}${on!=='pm'&&V&&V.pu?`<b class="dot">${Math.min(99,V.pu)}</b>`:''}</button></div>`}
function wcTabsBind(root){root.querySelectorAll('[data-wct]').forEach(b=>b.onclick=()=>{const t=b.dataset.wct;if(t==='world'||t==='pm'){if(WC.open){if(t==='pm')pmShow();else if(WC.tab!=='world')wcShowWorld();return}if(csub==='chat'&&$('chatRoot'))chExit();wcOpen(t);return}
 if(!WC.open)return;wcClose();chFrom='';openTab('clan');csub='chat';dirty.clan=1;showPane();if(clanData&&!clanData.clan)toast(T('wc_noclan'))})} // без клану рендер клану показує список кланів, вкладка чату ігнорується
function wcOpen(tab){if(WC.open)return;WC.open=1;WC.tab=tab==='pm'?'pm':'world';haptic('light');const R=document.createElement('div');R.id='wcRoot';R.className='chat full wchat';
 R.innerHTML=`<div class="chhead"><button class="chb chback" id="wcBack" aria-label="back">←</button><div class="chht"><b>💬 ${T('wc_t')}</b></div></div>${wcTabs('world')}<div class="chtop"><span class="sub">${T('wc_rules')}</span></div><div class="chwrap"><div id="wcFeed" class="chfeed"><p class="hint" style="text-align:center">${T('loading')}</p></div></div><div id="wcReply"></div><div id="wcIn"></div><div class="wnote">${T('wc_note')}</div>`;
 document.body.appendChild(R);document.body.classList.add('chfull');wcTabsBind(R);$('wcBack').onclick=()=>wcClose();
 try{const b=tg()&&tg().BackButton;if(b){b.onClick(wcBackTg);b.show()}}catch(e){}
 $('wcFeed').onclick=wcFeedClick;$('wcFeed').onscroll=()=>{const F=$('wcFeed');WC.bottom=F.scrollHeight-F.scrollTop-F.clientHeight<60};WC.bottom=1;
 if(WC.tab==='pm'){pmShow();return}wcInput();wcPoll(1)}
function wcBackTg(){if(WC.tab==='pm'&&PMS.view==='dlg')pmShow();else wcClose()}
function wcClose(keep){if(!WC.open)return;WC.open=0;clearTimeout(WC.t);WC.t=null;clearTimeout(PMS.timer);PMS.timer=null;const R=$('wcRoot');if(R)R.remove();if(!keep)document.body.classList.remove('chfull');
 try{const b=tg()&&tg().BackButton;if(b){b.offClick(wcBackTg);if(!keep)b.hide()}}catch(e){}if(V)V.wu=0;wcBtnSet()}
async function wcPoll(first){if(!WC.open||WC.tab!=='world')return;clearTimeout(WC.t);
 if(document.visibilityState==='visible'&&!WC.busy){WC.busy=1;try{const o=await chatApi('worldChat',first||WC.first?{me:1,l:wcLang()}:{after:WC.after,since:WC.at,l:wcLang()});wcMerge(o,first||WC.first);WC.first=0}catch(e){if(first)toast(errT(e))}finally{WC.busy=0}}
 WC.t=setTimeout(()=>wcPoll(0),4000)}
function wcMerge(o,full){if(!o)return;WC.online=o.online||0;WC.tr=o.tr?1:0;if(o.me){WC.me=o.me;wcInput()}if(o.at)WC.at=o.at-5000;
 let add=0;const ix=new Map(WC.msgs.map((m,i)=>[m.id,i]));
 for(const m of o.msgs||[]){if(ix.has(m.id))WC.msgs[ix.get(m.id)]=m;else{WC.msgs.push(m);add++}if(m.id>WC.after)WC.after=m.id}
 if((o.dels||[]).length){const d=new Set(o.dels);WC.msgs=WC.msgs.filter(m=>!d.has(m.id))}
 WC.msgs=WC.msgs.filter(m=>!m.del).sort((a,b)=>a.id-b.id);if(WC.msgs.length>300)WC.msgs=WC.msgs.slice(-300);
 if(full&&(o.msgs||[]).length<60)WC.older=0;
 if(WC.tab!=='world')return;const tb=document.querySelector('#wcRoot .wtabs');if(tb){tb.outerHTML=wcTabs('world');wcTabsBind($('wcRoot'))}
 if(add||full||(o.dels||[]).length)wcPaint(full)}
function wcPaint(force){const F=$('wcFeed');if(!F)return;const day=t=>new Date(t).toDateString();let h='',pd='',prev=null;
 if(WC.older&&WC.msgs.length>=60)h+=`<button class="btn wcmore" data-wcold>${T('wc_more')}</button>`;
 for(const m of WC.msgs){const t=Date.parse(m.at),d=day(t);if(d!==pd){pd=d;const td=new Date().toDateString(),yd=new Date(Date.now()-864e5).toDateString();h+=`<div class="chday">${d===td?T('today'):d===yd?T('yesterday'):new Date(t).toLocaleDateString()}</div>`;prev=null}
  const mine=!!m.mine,grp=prev&&prev.ck===m.ck&&t-prev.t<300e3,tm=(x=>String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0'))(new Date(t)),pf=m.pf||{};
  const trd=WC.trs[m.id]&&!WC.orig[m.id],txt=trd?WC.trs[m.id]:m.text,can=!mine&&m.lang&&m.lang!=='x'&&m.lang!==wcLang();
  h+=`<div class="chm ${mine?'me':''} ${grp?'grp':''}" data-wm="${m.id}">${mine?'':`<div class="chav hasp" data-wck="${m.ck}">${grp?'':pAva(pf.av,pf.fr,30)}</div>`}<div class="chbb">${!mine&&!grp?`<div class="chnm" data-wck="${m.ck}">${esc(m.name)}<span class="wlv">${m.lvl||1}</span>${pf.tt?pTitle(pf.tt,1):''}</div>`:''}${m.reply?`<div class="chq"><b>${esc(m.reply.name)}</b>${esc(m.reply.text||'')}</div>`:''}<span class="cht">${chTxtW(txt)}</span><span class="chtm">${tm}</span>${can?(WC.trs[m.id]?`<div class="wtr">🌐 ${trd?T('wc_trd'):T('wc_origv')} · <u data-wto="${m.id}">${trd?T('wc_orig'):T('wc_showtr')}</u></div>`:`<div class="wtr"><u data-wtr="${m.id}">🌐 ${T('wc_tr')}</u></div>`):''}</div></div>`;
  prev={ck:m.ck,t}}
 if(!WC.msgs.length)h=`<div class="chempty">🌍<p>${T('wc_empty')}</p></div>`;
 const keep=!force&&!WC.bottom?F.scrollTop:null;F.innerHTML=h;if(keep===null)F.scrollTop=F.scrollHeight;else F.scrollTop=keep}
function chTxtW(t){return esc(t||'').replace(/\n/g,'<br>')}
async function wcFeedClick(e){const ck=e.target.closest('[data-wck]');if(ck){openCard({k:ck.dataset.wck});return}
 const tr=e.target.closest('[data-wtr]');if(tr){const id=+tr.dataset.wtr;tr.textContent='⏳';try{const o=await chatApi('worldTr',{id,l:wcLang()});WC.trs[id]=o.text;delete WC.orig[id]}catch(x){toast(errT(x))}wcPaint();return}
 const to=e.target.closest('[data-wto]');if(to){const id=+to.dataset.wto;WC.orig[id]=!WC.orig[id];wcPaint();return}
 if(e.target.closest('[data-wcold]')){wcOlder();return}
 const mm=e.target.closest('[data-wm]');if(mm)wcMenu(+mm.dataset.wm)}
async function wcOlder(){const first=WC.msgs[0];if(!first)return;try{const o=await chatApi('worldChat',{before:first.id,l:wcLang()});const n=(o.msgs||[]).filter(m=>!m.del);if(n.length<60)WC.older=0;WC.msgs=[...n,...WC.msgs].filter((m,i,a)=>a.findIndex(x=>x.id===m.id)===i).sort((a,b)=>a.id-b.id);const F=$('wcFeed'),h0=F.scrollHeight;wcPaint();F.scrollTop=F.scrollHeight-h0}catch(e){toast(errT(e))}}
function wcMenu(id){const m=WC.msgs.find(x=>x.id===id);if(!m)return;const adm=WC.me&&WC.me.admin,cw=WC.me&&WC.me.can;
 const bt=[cw?['reply','↩️ '+T('wc_reply')]:null,!m.mine?['pm','✉️ '+T('pm_write2')]:null,!m.mine&&WC.me&&WC.me.lvl>=WC.me.need?['rep','🚩 '+T('wc_rep')]:null,m.mine||adm?['del','🗑 '+T('wc_del')]:null,...(adm&&!m.mine?[['m1','🔇 '+T('wc_mute',{h:T('wc_h1')})],['m24','🔇 '+T('wc_mute',{h:T('wc_h24')})],['m168','🔇 '+T('wc_mute',{h:T('wc_d7')})]]:[])].filter(Boolean);
 if(!bt.length)return;
 modal(`<div class="wmenu"><p class="hint" style="margin:0 0 8px">${esc(m.name)}: «${esc(String(m.text).slice(0,80))}»</p>${bt.map(([k,t])=>`<button class="btn" data-wma="${k}">${t}</button>`).join('')}</div>`,null,null,()=>document.querySelectorAll('#mbox [data-wma]').forEach(b=>b.onclick=async()=>{const k=b.dataset.wma;modalDrop('wcmenu');
  if(k==='reply'){WC.reply={id:m.id,name:m.name,text:String(m.text).slice(0,80)};wcInput();const ta=$('wcText');if(ta)ta.focus();return}
  if(k==='pm'){pmStart({wm:id});return}
  try{if(k==='rep'){const o=await chatApi('worldRep',{id});toast(T(o.hid?'wc_rep_hid':'wc_rep_ok'))}
   else if(k==='del'){await chatApi('worldDel',{id});WC.msgs=WC.msgs.filter(x=>x.id!==id);wcPaint()}
   else{await chatApi('worldMute',{id,h:+k.slice(1)});WC.msgs=WC.msgs.filter(x=>x.id!==id);wcPaint();toast(T('wc_muted_ok'))}}catch(e){toast(errT(e))}}),'wcmenu')}
function wcInput(){const el=$('wcIn');if(!el)return;const me=WC.me,rp=$('wcReply');
 if(rp)rp.innerHTML=WC.reply?`<div class="chrep"><div><b>↩️ ${esc(WC.reply.name)}</b>${esc(WC.reply.text)}</div><button id="wcRpX">✕</button></div>`:'';
 if($('wcRpX'))$('wcRpX').onclick=()=>{WC.reply=null;wcInput()};
 if(!me){el.innerHTML='';return}
 if(!me.can){el.innerHTML=`<p class="hint wclock">🔒 ${me.muted?T('wc_muted',{t:new Date(me.muted).toLocaleString([], {day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}):me.lvl<me.need?T('wc_lvl',{n:me.need,l:me.lvl}):T('wc_cant')}</p>`;return}
 if($('wcText'))return;
 el.innerHTML=`<div class="chin"><textarea id="wcText" rows="1" maxlength="300" placeholder="${T('wc_ph')}"></textarea><button class="chb chsend" id="wcSend">➤</button></div>`;
 const ta=$('wcText');ta.oninput=()=>{ta.style.height='auto';ta.style.height=Math.min(110,ta.scrollHeight)+'px'};$('wcSend').onclick=wcSend;
 ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!('ontouchstart' in window)){e.preventDefault();wcSend()}}}
async function wcSend(){const ta=$('wcText');if(!ta||WC.sending)return;const text=ta.value.trim();if(!text)return;WC.sending=1;$('wcSend').disabled=true;
 try{await chatApi('worldSay',{text,l:wcLang(),...(WC.reply?{reply:WC.reply.id}:{})});ta.value='';ta.style.height='';WC.reply=null;wcInput();WC.bottom=1;haptic('light');clearTimeout(WC.t);WC.busy=0;await wcPoll(0)}
 catch(e){toast(errT(e))}finally{WC.sending=0;const s=$('wcSend');if(s)s.disabled=false}}
// ===== 04.12 (Влад «А + Б з можливістю прийняти і заблокувати») особисті повідомлення: вкладка «✉️ Особисті» у вікні 💬 =====
// Почати — з картки гравця («✉️ Написати») або з повідомлення у «Світі». Перше повідомлення — запит: Прийняти / Відхилити / Заблокувати.
const PMS={view:'list',list:[],me:null,t:0,meta:null,msgs:[],after:0,trs:{},orig:{},timer:null,busy:0,sending:0};
function wcHead(){const h=document.querySelector('#wcRoot .chhead');if(!h)return;h.innerHTML=`<button class="chb chback" id="wcBack" aria-label="back">←</button><div class="chht"><b>💬 ${T('wc_t')}</b></div>`;$('wcBack').onclick=()=>wcClose()}
function wcSetTabs(on){const R=$('wcRoot'),tb=R&&R.querySelector('.wtabs');if(tb){tb.outerHTML=wcTabs(on);wcTabsBind(R)}else if(R){R.querySelector('.chhead').insertAdjacentHTML('afterend',wcTabs(on));wcTabsBind(R)}}
function wcTopTxt(t){const e=document.querySelector('#wcRoot .chtop');if(e)e.innerHTML=t?`<span class="sub">${t}</span>`:''}
function wcNote(t){const e=document.querySelector('#wcRoot .wnote');if(e)e.textContent=t||''}
function wcShowWorld(){clearTimeout(PMS.timer);PMS.timer=null;WC.tab='world';wcHead();wcSetTabs('world');wcTopTxt(T('wc_rules'));wcNote(T('wc_note'));$('wcReply').innerHTML='';$('wcIn').innerHTML='';$('wcFeed').onclick=wcFeedClick;WC.bottom=1;wcInput();wcPaint(1);wcPoll(0)}
function pmShow(){clearTimeout(WC.t);WC.t=null;clearTimeout(PMS.timer);WC.tab='pm';PMS.view='list';PMS.t=0;wcHead();wcSetTabs('pm');wcTopTxt(T('pm_rules'));wcNote(T('pm_note'));$('wcReply').innerHTML='';$('wcIn').innerHTML='';
 const F=$('wcFeed');F.onclick=pmFeedClick;if(!PMS.list.length)F.innerHTML=`<p class="hint" style="text-align:center">${T('loading')}</p>`;else pmPaintList();pmLoadList()}
async function pmLoadList(){if(!WC.open||WC.tab!=='pm'||PMS.view!=='list')return;clearTimeout(PMS.timer);
 if(document.visibilityState==='visible'&&!PMS.busy){PMS.busy=1;try{const o=await chatApi('pmList');PMS.list=o.list||[];PMS.me=o.me||null;if(WC.tab==='pm'&&PMS.view==='list')pmPaintList()}catch(e){}finally{PMS.busy=0}}
 PMS.timer=setTimeout(pmLoadList,6000)}
const pmTime=at=>{const d=new Date(at),n=new Date();return d.toDateString()===n.toDateString()?String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'):d.toDateString()===new Date(Date.now()-864e5).toDateString()?T('yesterday'):d.toLocaleDateString([], {day:'2-digit',month:'2-digit'})};
function pmPaintList(){const F=$('wcFeed');if(!F)return;const L=PMS.list,rq=L.filter(x=>x.req),cv=L.filter(x=>!x.req),pf=x=>x.pf||{};
 const row=x=>`<div class="pmrow" data-pmt="${x.t}">${pAva(pf(x).av,pf(x).fr,42)}<div class="pmt"><b>${esc(x.name)} <span class="wlv">${x.lvl||1}</span></b><span>${x.no?'🚫 '+T('pm_no'):x.wait?'⏳ '+T('pm_waiting'):''}${x.mine?T('pm_you')+': ':''}${esc(x.last||'')}</span></div><div class="pmr">${pmTime(x.at)}${x.un?`<i>${x.un}</i>`:''}</div></div>`;
 let h='';if(PMS.me&&!PMS.me.can)h+=`<p class="hint wclock">🔒 ${T('pm_lvl_h',{n:PMS.me.need,l:PMS.me.lvl})}</p>`;
 if(rq.length)h+=`<div class="pmsec">${T('pm_req_sec')} · ${rq.length}</div>`+rq.map(x=>`<div class="pmrow pmreq" data-pmt="${x.t}"><div class="pmrq1">${pAva(pf(x).av,pf(x).fr,42)}<div class="pmt"><b>${esc(x.name)} <span class="wlv">${x.lvl||1}</span></b><span>${T('pm_wants')}</span></div><div class="pmr">${pmTime(x.at)}</div></div><div class="pmq">«${esc(x.last||'')}»</div><div class="pmbtns"><button class="btn pri" data-pma="acc" data-pmx="${x.t}">✅ ${T('pm_acc')}</button><button class="btn" data-pma="rej" data-pmx="${x.t}">✖ ${T('pm_rej')}</button><button class="btn" data-pma="blk" data-pmx="${x.t}" title="${T('pm_block')}">🚫</button></div></div>`).join('');
 if(cv.length)h+=(rq.length?`<div class="pmsec">${T('pm_conv')}</div>`:'')+cv.map(row).join('');
 if(!L.length)h+=`<div class="chempty">✉️<p>${T('pm_empty')}</p></div>`;
 F.innerHTML=`<div class="pmlist">${h}</div>`;F.scrollTop=0}
async function pmAnswer(k,t){try{if(k==='acc'){await chatApi('pmAns',{t,ok:1});toast(T('pm_acc_ok'))}else if(k==='rej'){await chatApi('pmAns',{t,ok:0})}else if(k==='blk'){await chatApi('pmBlock',{t,on:1});toast(T('pm_blocked_ok'))}else if(k==='unb'){await chatApi('pmBlock',{t,on:0})}haptic('light')}catch(e){toast(errT(e))}}
async function pmFeedClick(e){const a=e.target.closest('[data-pma]');if(a){e.stopPropagation();const k=a.dataset.pma,t=+(a.dataset.pmx||PMS.t);await pmAnswer(k,t);if(PMS.view==='list'){PMS.busy=0;pmLoadList()}else if(k==='acc'||k==='unb')pmLoadMsgs(1);else pmShow();return}
 if(PMS.view==='list'){const r=e.target.closest('[data-pmt]');if(r)pmOpenDlg(+r.dataset.pmt);return}
 const tr=e.target.closest('[data-ptr]');if(tr){const id=+tr.dataset.ptr;tr.textContent='⏳';try{const o=await chatApi('pmTr',{id,l:wcLang()});PMS.trs[id]=o.text;delete PMS.orig[id]}catch(x){toast(errT(x))}pmPaintDlg();return}
 const to=e.target.closest('[data-pto]');if(to){const id=+to.dataset.pto;PMS.orig[id]=!PMS.orig[id];pmPaintDlg();return}
 const it=e.target.closest('[data-pmi]');if(it){const m=PMS.msgs.find(x=>x.id===+it.dataset.pmi);if(m&&m.item)itemCard(m.item,m.mine?'':(PMS.meta&&PMS.meta.name)||'')}}
async function pmStart(a){if(!WC.open)wcOpen('pm');else if(WC.tab!=='pm')pmShow();
 try{const o=await chatApi('pmOpen',a);if(o.t)pmOpenDlg(o.t,o);else if(!o.can){toast(T('pm_lvl_h',{n:o.need,l:o.lvl}))}else if(o.closed){toast(errT(new Error('pm_blocked')))}else pmOpenDlg(0,o)}catch(e){toast(errT(e))}}
function pmOpenDlg(t,meta){clearTimeout(PMS.timer);PMS.view='dlg';PMS.t=t;PMS.msgs=[];PMS.after=0;if(meta)PMS.meta=meta;else{const x=PMS.list.find(y=>y.t===t);PMS.meta=x?{t,ck:x.ck,name:x.name,lvl:x.lvl,pf:x.pf,req:x.req,wait:x.wait}:{t,name:''}}
 const tb=document.querySelector('#wcRoot .wtabs');if(tb)tb.remove();pmHead();wcTopTxt('');wcNote(T('pm_note2'));$('wcFeed').innerHTML=`<p class="hint" style="text-align:center">${t?T('loading'):T('pm_first')}</p>`;pmPaintDlg();if(t)pmLoadMsgs(1)}
function pmHead(){const h=document.querySelector('#wcRoot .chhead'),m=PMS.meta||{},pf=m.pf||{};if(!h)return;
 h.innerHTML=`<button class="chb chback" id="wcBack" aria-label="back">←</button><div class="pmhead" data-pmc="1">${pAva(pf.av,pf.fr,36)}<div class="pmhn"><b>${esc(m.name||'')}</b><span>${T('lvl',{n:m.lvl||1})}${pf.tt?' · '+pTitle(pf.tt,1):''}</span></div></div><button class="pmdots" id="pmDots" aria-label="menu">⋮</button>`;
 $('wcBack').onclick=()=>pmShow();h.querySelector('[data-pmc]').onclick=()=>{if(m.ck)openCard({k:m.ck})};$('pmDots').onclick=pmMenu}
async function pmLoadMsgs(first){if(!WC.open||WC.tab!=='pm'||PMS.view!=='dlg'||!PMS.t)return;clearTimeout(PMS.timer);
 if(document.visibilityState==='visible'&&!PMS.busy){PMS.busy=1;try{const o=await chatApi('pmMsgs',first?{t:PMS.t,meta:1}:{t:PMS.t,after:PMS.after,meta:1});if(o.meta){PMS.meta=o.meta;if(first)pmHead()}
  let add=0;for(const m of o.msgs||[]){if(!PMS.msgs.some(x=>x.id===m.id)){PMS.msgs.push(m);add++}if(m.id>PMS.after)PMS.after=m.id}PMS.msgs.sort((a,b)=>a.id-b.id);if(add||first)pmPaintDlg()}catch(e){if(first)toast(errT(e))}finally{PMS.busy=0}}
 PMS.timer=setTimeout(()=>pmLoadMsgs(0),3000)}
function pmPaintDlg(){const F=$('wcFeed');if(!F||PMS.view!=='dlg')return;const m0=PMS.meta||{};let h='',pd='';
 for(const m of PMS.msgs){const t=Date.parse(m.at),d=new Date(t).toDateString();if(d!==pd){pd=d;h+=`<div class="chday">${d===new Date().toDateString()?T('today'):d===new Date(Date.now()-864e5).toDateString()?T('yesterday'):new Date(t).toLocaleDateString()}</div>`}
  const tm=(x=>String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0'))(new Date(t)),trd=PMS.trs[m.id]&&!PMS.orig[m.id],can=!m.mine&&m.text&&m.lang&&m.lang!=='x'&&m.lang!==wcLang();
  h+=`<div class="chm ${m.mine?'me':''}"><div class="chbb">${m.item?`<div data-pmi="${m.id}">${chItem(m.item,0)}</div>`:''}${m.text?`<span class="cht">${chTxtW(trd?PMS.trs[m.id]:m.text)}</span>`:''}<span class="chtm">${tm}</span>${can?(PMS.trs[m.id]?`<div class="wtr">🌐 ${trd?T('wc_trd'):T('wc_origv')} · <u data-pto="${m.id}">${trd?T('wc_orig'):T('wc_showtr')}</u></div>`:`<div class="wtr"><u data-ptr="${m.id}">🌐 ${T('wc_tr')}</u></div>`):''}</div></div>`}
 if(!PMS.msgs.length)h=`<p class="hint" style="text-align:center">${PMS.t?'':T('pm_first')}</p>`;
 const keep=F.scrollHeight-F.scrollTop-F.clientHeight>80?F.scrollTop:null;F.innerHTML=h;F.scrollTop=keep===null?F.scrollHeight:keep;
 const el=$('wcIn'),rp=$('wcReply');let bar='';
 if(m0.req)bar=`<div class="pmbar"><p>✉️ ${T('pm_wants2',{n:esc(m0.name||'')})}</p><div class="pmbtns"><button class="btn pri" data-pma="acc">✅ ${T('pm_acc')}</button><button class="btn" data-pma="rej">✖ ${T('pm_rej')}</button><button class="btn" data-pma="blk">🚫 ${T('pm_block')}</button></div></div>`;
 else if(m0.ib)bar=`<div class="pmbar"><p>🚫 ${T('pm_ib')}</p><div class="pmbtns"><button class="btn" data-pma="unb">${T('pm_unblock')}</button></div></div>`;
 else if(m0.closed)bar=`<div class="pmbar"><p>🔒 ${T('pm_closed')}</p></div>`;
 else if(m0.wait)bar=`<div class="pmbar sm"><p>⏳ ${T('pm_wait_h',{n:esc(m0.name||'')})}</p></div>`;
 if(rp){rp.innerHTML=bar;rp.onclick=pmFeedClick}
 if(!el)return;if(m0.closed||m0.ib){el.innerHTML='';return}
 if(!$('pmText')){el.innerHTML=`<div class="chin"><button class="chb" id="pmItem" title="${T('ch_item')}">🎒</button><textarea id="pmText" rows="1" maxlength="300" placeholder="${T('pm_ph',{n:esc(m0.name||'')})}"></textarea><button class="chb chsend" id="pmSend">➤</button></div>`;
  const ta=$('pmText');ta.oninput=()=>{ta.style.height='auto';ta.style.height=Math.min(110,ta.scrollHeight)+'px'};$('pmSend').onclick=()=>pmSend();$('pmItem').onclick=pmPickItem;
  ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!('ontouchstart' in window)){e.preventDefault();pmSend()}}}}
async function pmSend(item){const ta=$('pmText');if(!ta||PMS.sending)return;const text=ta.value.trim();if(!text&&item==null)return;PMS.sending=1;$('pmSend').disabled=true;
 try{const o=await chatApi('pmSay',{...(PMS.t?{t:PMS.t}:{k:PMS.meta.ck}),text,l:wcLang(),...(item!=null?{item}:{})});ta.value='';ta.style.height='';haptic('light');if(!PMS.t){PMS.t=o.t}PMS.busy=0;await pmLoadMsgs(1)}
 catch(e){toast(errT(e))}finally{PMS.sending=0;const s=$('pmSend');if(s)s.disabled=false}}
function pmPickItem(){const its=[...Object.values(G.eq||{}).filter(Boolean),...(G.inv||[]).filter(i=>i.r>=2)].sort((a,b)=>b.r-a.r||b.il-a.il).slice(0,40);if(!its.length){toast(T('ch_noitems'));return}
 modal(`<h3>🎒 ${T('ch_item')}</h3><div class="chpick">${its.map(i=>`<button data-pmpi="${i.id}" style="--rc:${RAR[i.r].c}">${gearIc(i)}<span><b style="color:${RAR[i.r].c}">${esc(itemName(i))}</b><small>${RAR[i.r].n} · ${T('lvl',{n:i.il})}</small></span></button>`).join('')}</div>`,null,null,()=>document.querySelectorAll('[data-pmpi]').forEach(b=>b.onclick=()=>{modalDrop('pmpick');pmSend(+b.dataset.pmpi)}),'pmpick')}
function pmMenu(){const m=PMS.meta||{};if(!PMS.t&&!m.ck)return;
 const bt=[m.ck?['card','🪪 '+T('pm_card')]:null,PMS.t?['quiet','🔕 '+T(m.quiet?'pm_loud':'pm_quiet')]:null,PMS.t?[m.ib?'unb':'blk','🚫 '+T(m.ib?'pm_unblock':'pm_block')]:null,PMS.t&&PMS.msgs.some(x=>!x.mine)?['rep','🚩 '+T('pm_rep')]:null,PMS.t?['hide','🗑 '+T('pm_hide')]:null].filter(Boolean);
 modal(`<div class="wmenu"><p class="hint" style="margin:0 0 8px">${esc(m.name||'')}</p>${bt.map(([k,t])=>`<button class="btn" data-pmm="${k}">${t}</button>`).join('')}</div>`,null,null,()=>document.querySelectorAll('#mbox [data-pmm]').forEach(b=>b.onclick=async()=>{const k=b.dataset.pmm;modalDrop('pmmenu');
  try{if(k==='card'){openCard({k:m.ck});return}if(k==='quiet'){await chatApi('pmQuiet',{t:PMS.t,on:m.quiet?0:1});m.quiet=m.quiet?0:1;toast(T(m.quiet?'pm_quiet_ok':'pm_loud_ok'));return}
   if(k==='blk'||k==='unb'){await pmAnswer(k,PMS.t);PMS.busy=0;pmLoadMsgs(1);return}if(k==='rep'){await chatApi('pmRep',{t:PMS.t});toast(T('wc_rep_ok'));return}
   if(k==='hide'){await chatApi('pmHide',{t:PMS.t});PMS.list=PMS.list.filter(x=>x.t!==PMS.t);pmShow()}}catch(e){toast(errT(e))}}),'pmmenu')}
function renderAch(){
 const A=V.ach||[],el=$('p-ach'),can=A.some(x=>x.done>x.got);
 let h=`<div class="row" style="align-items:center"><span class="hint" style="flex:2;margin:0">${T('ach_hint')}</span><button class="btn pri" id="achC" ${can&&!busy?'':'disabled'}>🎁 ${T('claim_all')}</button></div>`;
 h+=A.map(x=>{const i=Math.min(x.done,x.t.length-1),nx=x.done<x.t.length?x.t[x.done]:x.t[x.t.length-1],full=x.done>=x.t.length;
  return `<div class="item" style="border-left-color:${x.done>x.got?'#f2c14e':full?'#56c271':'#3a3340'}"><div class="ic achic${full?' gold':''}">${ACH_IMG.includes(x.id)?`<img src="assets/ach/${x.id}.webp?v=1" alt="" loading="lazy">`:T('achi_'+x.id)}</div><div class="info"><div class="nm">${T('ach_'+x.id,{n:fmt(nx)})} <span style="color:var(--mut)">${x.t.length>8?'★ '+x.done+'/'+x.t.length:'★'.repeat(x.done)+'☆'.repeat(x.t.length-x.done)}</span></div><div class="bar"><i style="width:${full?100:Math.min(100,x.v/nx*100)}%;background:#f2c14e"></i></div><div class="sub">${fmt(Math.min(x.v,nx))}/${fmt(nx)}${full?'':' · ⚱️'+x.a[x.done]}${x.done>x.got?' · <b style="color:var(--gold)">'+T('ach_ready',{n:x.done-x.got})+'</b>':''}</div></div></div>`}).join('');
 el.innerHTML=h;
 $('achC').onclick=()=>act('achClaim',{},r=>{toast('🏅 ×'+r.out.n+' +⚱️'+r.out.ash);haptic('medium')});
}
// Колекція (05.11, перероблено за відгуком Влада): банер із загальним бонусом, ряд за рідкістю — картинки речей кожного слота (є — кольорова, нема — сіра з замком), прогрес і бонус ряду
function renderColl(){
 const C=V.coll,el=$('p-coll');if(!C){el.innerHTML='';return}
 const rs=Object.keys(C.b).map(Number).sort((a,b)=>a-b),has=(s,r)=>((C.m[s]||0)>>r)&1,max=rs.reduce((a,r)=>a+C.b[r],0);
 let h=`<div class="collban"><div class="cb-n">+${fmtN(C.total)}%</div><div><b>${T('coll_total')}</b><span>${T('coll_total_d',{m:max})}</span></div></div><p class="hint">${T('coll_how')}</p>`;
 for(const r of rs){const got=C.slots.filter(s=>has(s,r)).length,full=got===C.slots.length;
  h+=`<div class="crow ${full?'done':''}" style="--rc:${RAR[r].c}"><div class="crh"><b style="color:${RAR[r].c}">${RAR[r].n}</b><span class="crp">${got}/${C.slots.length}</span><span class="crb">${full?'✓ ':''}+${fmtN(C.b[r])}%</span></div><div class="crbar"><i style="width:${got/C.slots.length*100}%"></i></div><div class="crs">${C.slots.map(s=>`<div class="ccell ${has(s,r)?'got':'miss'}" title="${SLOT[s].n}">${gearIc({slot:s,r,nm:0})}${has(s,r)?'':'<i class="clock">🔒</i>'}<small>${SLOT[s].n}</small></div>`).join('')}</div></div>`}
 el.innerHTML=h;
}
let wbData=null,wbBusy=false,wbAt=0;
const wbArt=()=>V&&V.wb&&(V.wb.id==='cerber'||V.wb.id==='starmaw'||V.wb.id==='krampus')?V.wb.id:'upyr'; // 06.12: starmaw — Зоряний Пожирач (14–20.12) // 29.11 (Влад «1.б»): тиждень 30.11–06.12 — Цербер; арт за id боса з сервера
const wbArtFix=()=>{if(wbArt()==='upyr')return;const a='assets/boss/'+wbArt()+'_poster.jpg';document.querySelectorAll('.sbr-b').forEach(i=>{i.src=a+'?v=1'});for(const q of queue)if(q&&typeof q.html==='string')q.html=q.html.replace('assets/boss/upyr_poster.jpg',a)}; // вікно результату удару (wbResult не чіпаємо — його міняє нічна викладка Циклопеняти)
// 15.11 (реліз боса, Влад «усе А» попередньо): вікно Боса сервера — Граф Упир (відео-петля), спроби, 4 удари, рейтинги: тиждень / грошова ліга / клани
let wbTab='week';
// 22.11 (Влад): Граф утік — вкладка лишається з підсумками: до закриття тижня — рейтинг шкоди й очікувані призи, після — хто скільки отримав (Попіл і гроші)
function wbWkL(wk){const a=new Date(Date.parse(wk+'T00:00:00Z')),b=new Date(a.getTime()+6*864e5),z=n=>String(n).padStart(2,'0');return `${z(a.getUTCDate())}${a.getUTCMonth()===b.getUTCMonth()?'':'.'+z(a.getUTCMonth()+1)}–${z(b.getUTCDate())}.${z(b.getUTCMonth()+1)}`}
function wbGone(el,D){if(V&&V.wb&&V.wb.usd===0&&wbTab==='cash')wbTab='week';const R=D.res,hm=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0');return z(d.getUTCHours())+':'+z(d.getUTCMinutes())+' UTC'};
 let h=`<div class="sbx sbx-gone"><img class="sbx-v" src="assets/boss/${wbArt()}_poster.jpg?v=1" alt=""><div class="sbx-o"><div class="sbx-nm">${T('sbx_gone_t')}</div><div class="sbx-lv">${R?T('sbx_gone_res',{w:wbWkL(R.week)}):T('sbx_gone_pre',{t:hm(D.end)})}</div></div></div>`;
 if(!R){ // тиждень ще не закрито: рейтинг шкоди заморожено, призи — орієнтовні
  const cm=D.cashMe?(D.cash||[]).find(x=>x.place===D.cashMe.place):null;
  h+=`<div class="dstat sbst"><div><span>🏆</span><b>${D.me?'#'+D.me.place:'—'}</b><small>${T('sbx_place')}</small></div><div><span>⚔️</span><b>${D.me?wbF(D.me.dmg):'—'}</b><small>${T('sbx_gone_dmg')}</small></div><div><span>💵</span><b>${cm&&cm.usd>0?usdF(cm.usd):'—'}</b><small>${T('sbx_gone_est')}</small></div></div>
  <div class="chips sbx-tabs">${['week','cash','clan'].filter(k=>k!=='cash'||!(V&&V.wb&&V.wb.usd===0)).map(k=>`<button data-wbt="${k}" class="${wbTab===k?'act':''}">${T('sbx_tab_'+k)}</button>`).join('')}</div>`;
  if(wbTab==='week')h+=`<div class="card"><div class="rank">`+((D.top||[]).length?D.top.map(x=>`<div class="${x.me?'me':''}"><b>${x.place}</b><span>${penI(x.pn)}${esc(x.name)}</span><i>${wbF(x.dmg)}</i></div>`).join(''):`<div><span class="hint">${T('sbx_empty')}</span></div>`)+`</div><p class="hint">${T('sbx_prizes')}</p></div>`;
  else if(wbTab==='cash')h+=`<div class="card"><h4>💰 ${T('sbx_cash_t')}${D.pot>0?' · '+usdF(D.pot):''} · 👥 ${D.cashN||0}</h4><div class="rank">`+((D.cash||[]).length?D.cash.map(x=>`<div class="${x.me?'me':''}"><b>${x.place}</b><span>${esc(x.name)}</span><i>${x.usd>0?usdF(x.usd):x.pct+'%'}</i></div>`).join(''):`<div><span class="hint">${T('sbx_empty')}</span></div>`)+`</div><p class="hint">${T('sbx_gone_est_h')}</p></div>`;
  else h+=`<div class="card"><div class="rank">`+((D.clans||[]).length?D.clans.map(x=>`<div><b>${x.place}</b><span>${penI(x.pn)}${esc(x.name)}</span><i>${wbF(x.dmg)}</i></div>`).join(''):`<div><span class="hint">${T('sbx_empty')}</span></div>`)+'</div></div>';
 }else if(R.pending){h+=`<div class="card"><p class="hint" style="margin:0">${T('sbx_gone_pend')}</p></div>`}
 else{const M=R.me;
  h+=`<div class="card">${M?`<p style="margin:0 0 4px"><b>${T('sbx_res_me',{p:M.place,d:wbF(M.dmg)})}</b></p><p style="margin:0">⚱️ ${fmt(M.ash)}${M.usd>0?` · 💵 ${usdF(M.usd)}${M.hold?' ⏳ '+T('sbx_res_hold'):''}`:''}</p>`:`<p class="hint" style="margin:0">${T('sbx_res_none')}</p>`}</div>
  <div class="chips sbx-tabs">${['pl','clan'].map(k=>`<button data-wbt="${k==='pl'?'week':'clan'}" class="${(wbTab==='clan')===(k==='clan')?'act':''}">${T(k==='pl'?'sbx_tab_pl':'sbx_tab_clan')}</button>`).join('')}</div>`;
  if(wbTab!=='clan')h+=`<div class="card"><div class="rank">`+(R.rows.length?R.rows.map(x=>`<div class="${x.me?'me':''}${x.ck?' pck':''}"${x.ck?` data-ck="${x.ck}"`:''}><b>${x.place<=3?['🥇','🥈','🥉'][x.place-1]:x.place}</b>${x.pf?pAva(x.pf.av,x.pf.fr,32):''}<span>${penI(x.pn)}${esc(x.name)}${x.pf&&x.pf.tt?pTitle(x.pf.tt,1):''}<small style="display:block;opacity:.65">⚔️ ${wbF(x.dmg)}</small></span><i>⚱️${fmt(x.ash)}${x.usd>0?`<br><small style="color:#7fe08f">💵 ${usdF(x.usd)}${x.hold?' ⏳':''}</small>`:''}</i></div>`).join(''):`<div><span class="hint">${T('sbx_empty')}</span></div>`)+`</div><p class="hint">${T('sbx_res_hint')}</p></div>`;
  else h+=`<div class="card"><div class="rank">`+(R.clans.length?R.clans.map(x=>`<div><b>${x.place}</b><span>${esc(x.name)}<small style="display:block;opacity:.65">⚔️ ${wbF(x.dmg)}</small></span><i>⚱️${fmt(x.ash)}</i></div>`).join(''):`<div><span class="hint">${T('sbx_empty')}</span></div>`)+'</div></div>';
 }
 setH(el,h);iconize(el);el.querySelectorAll('[data-wbt]').forEach(b=>b.onclick=()=>{wbTab=b.dataset.wbt;wbGone(el,D)});el.querySelectorAll('.rank [data-ck]').forEach(b=>b.onclick=()=>openCard({k:b.dataset.ck})); // 04.12: картка гравця
 live('wboss',()=>api('wbInfo').then(r=>r.out),o=>{if(!o||same(o,wbData))return false;wbData=o;return true},6e4);
}
const wbF=x=>V&&V.wb&&(V.wb.cer||V.wb.kr||V.wb.id==='cerber'||V.wb.id==='krampus')&&window.cerF?window.cerF(x):fmt(x); // 06.12: за рушієм (Пожирач — теж «cer») // 29.11 (критик): очки Цербера в рейтингу — повністю, з десятою (розкид топу малий, «12.3K» зливались)
function renderWb(){
 if(V&&V.wb&&V.wb.id==='krampus'&&window.krTx)window.krTx(); // 24.12: тексти Крампуса
 if(V&&V.wb&&V.wb.usd===0&&wbTab==='cash')wbTab='week'; // 06.12: у Пожирача грошових призів немає — вкладки «Гроші» теж
 if(V.wb&&V.wb.off&&!V.wb.gone||wbHide()){document.querySelector(tabBtn('hero')).click();return}
 const W=V.wb,el=$('p-wboss');
 if(!W||(!W.gone&&G.maxStage<W.stage)){el.innerHTML=`<div class="empty">${T('sbx_unlock',{n:W?W.stage:15})}</div>`;return}
 if(wbData&&Date.now()-wbAt>(wbData.flee?8e3:6e4))wbData=null; // під час втечі Графа — частіше, щоб здоров'я й таймер рухались
 if(!wbData){el.innerHTML=`<div class="empty">${T('loading')}</div>`;if(!wbBusy){wbBusy=true;api('wbInfo').then(r=>{wbData=r.out;wbAt=Date.now()}).catch(e=>{if(/wb_fled/.test(String(e&&e.message||e))&&!(V&&V.wb&&V.wb.gone)){if(V&&V.wb){V.wb.off=1;V.wb.gone=1}setTimeout(()=>sync(true),50)}toast(errT(e));return slp(5000)}).finally(()=>{wbBusy=false;dirty.wboss=1})}return}
 if(W.gone){wbGone(el,wbData);return}
 const D=wbData,B0=D.boss,rest=!!(B0.back&&B0.back>Date.now()),kind=rest?'':W.left>0?'free':W.packLeft>0?'pack':W.paidLeft>0?'ash':'',canAsh=kind!=='ash'||(G.ash||0)>=W.price; // 18.11 (Влад «А»): rest — бос повалений, відпочиває 30 хв
 if(D.ready===false){el.innerHTML=`<div class="empty">${(ERR&&ERR.wb_soon)||T('wb_soon')}</div>`;return}
 const nextG=W.chestG[Math.min(W.n,W.chestG.length-1)];
 const KF=W.kr&&W.kr.fight;let h=`<div class="sbx">${W.kr?`<img class="sbx-v" src="assets/boss/${wbArt()}_poster.jpg?v=1" alt="">`:`<video class="sbx-v" src="assets/boss/${wbArt()}_idle.mp4?v=1" poster="assets/boss/${wbArt()}_poster.jpg?v=1" autoplay muted loop playsinline></video>`}
  <div class="sbx-o"><div class="sbx-nm">${T('sbx_name')}</div><div class="sbx-lv">${T('sbx_lvl',{n:B0.lvl})}${B0.lvl>1?' · '+T('sbx_rage'):''} · ${T('sbx_end',{t:tLeft(D.end-Date.now())})}</div>${D.flee&&D.flee>Date.now()?`<div class="sbx-flee">🦇 ${T('sbx_flee',{t:mmss(D.flee-Date.now())})}</div>`:''}
  ${rest?`<div class="sbx-rest"><b>☠️ ${T('sbx_down')}</b><span>${T('sbx_down_by',{n:esc(B0.by||'')})}</span><span>${T('sbx_back')} <b class="wbcd">${mmss(B0.back-Date.now())}</b> · ❤️ ${fmt(B0.hp_max)}</span></div>`:`<div class="sbx-hp"><i style="width:${Math.max(2,B0.hp/B0.hp_max*100)}%"></i><span>❤️ ${fmt(B0.hp)} / ${fmt(B0.hp_max)}</span></div>`}</div></div>
  ${D.champ?`<div class="sbx-champ">${T('sbx_champ',{n:esc(D.champ.name)})}</div>`:''}
  ${W.cer&&window.cerPanel&&!rest?window.cerPanel(W.cer,cerLvOf(W),{T,bid:W.id}):''}${W.kr&&window.krPanel&&!rest&&!KF?window.krPanel(W.kr,cerLvOf(W),T):''}
  <div class="dstat sbst"><div><span>🎟️</span><b>${W.left}/${W.free}</b><small>${T('sbx_free')}</small></div>${W.packLeft?`<div><span>📦</span><b>${W.packLeft}</b><small>${T('sbx_pack')}</small></div>`:`<div><span>${RIC('ash')}</span><b>${W.paidLeft?fmt(W.price):'—'}</b><small>${T('sbx_next')}</small></div>`}<div><span>🏆</span><b>${D.me?'#'+D.me.place:'—'}</b><small>${T('sbx_place')}</small></div></div>
  <button class="btn pri dgo sbx-go" id="wbHit" ${busy||!KF&&(!kind||!canAsh)?'disabled':''}>${KF?T('kr_go'):rest?`⏳ ${T('sbx_back_btn')} <span class="wbcd">${mmss(B0.back-Date.now())}</span>`:kind==='free'?T('sbx_go_free',{n:W.left,m:W.free}):kind==='pack'?T('sbx_go_pack',{n:W.packLeft}):kind==='ash'?T('sbx_go_ash',{p:fmt(W.price)}):T('sbx_out')}</button>
  ${kind==='ash'&&!canAsh?`<p class="hint" style="text-align:center;color:#ff8a7a;margin:6px 0 0">${T('sbx_noash')}</p>`:''}
  <div class="sbx-chest">${chestIc(nextG)}<span>${T('sbx_chest')}</span><button class="btn" id="wbRef" style="margin-left:auto;flex:none">🔄</button></div>
  <div class="chips sbx-tabs">${['week','cash','clan'].filter(k=>k!=='cash'||!(V&&V.wb&&V.wb.usd===0)).map(k=>`<button data-wbt="${k}" class="${wbTab===k?'act':''}">${T('sbx_tab_'+k)}</button>`).join('')}</div>`;
 if(wbTab==='week'){h+=`<div class="card">${D.me?`<p class="hint" style="margin:0 0 6px">${T('sbx_me',{p:D.me.place,d:wbF(D.me.dmg)})}</p>`:''}<div class="rank">`+(D.top.length?D.top.map(x=>`<div class="${x.me?'me':''}${rcrC(x.pn)}${x.ck?' pck':''}"${x.ck?` data-ck="${x.ck}"`:''}><b>${x.place}</b>${x.pf?pAva(x.pf.av,x.pf.fr,32):''}${rpenI(x.pn)}<span>${esc(x.name)}${x.pf&&x.pf.tt?pTitle(x.pf.tt,1):''}</span><i>${wbF(x.dmg)}</i></div>`).join(''):`<div><span class="hint">${T('sbx_empty')}</span></div>`)+`</div><p class="hint">${T('sbx_prizes')}</p></div>`}
 else if(wbTab==='cash'){const C=D.cash||[],cm=D.cashMin||10;
  h+=`<div class="card"><h4>💰 ${T('sbx_cash_t')}${D.pot>0?' · '+usdF(D.pot):''} · 👥 ${D.cashN||0}</h4>${D.noCash?`<p class="hint" style="color:#f2c14e">${T('sbx_nocash')}</p>`:''}${D.me&&!D.noCash&&!(D.me.hits>=cm&&!D.cashMe)?`<p class="hint" style="margin:0 0 6px">${T('sbx_me_att',{h:D.me.hits||0,n:cm})}</p>`:''}<div class="rank">`+(C.length?C.map(x=>`<div class="${x.me?'me':''}${x.ck?' pck':''}"${x.ck?` data-ck="${x.ck}"`:''}><b>${x.place}</b>${x.pf?pAva(x.pf.av,x.pf.fr,32):''}<span>${esc(x.name)}${x.pf&&x.pf.tt?pTitle(x.pf.tt,1):''}</span><i>${wbF(x.dmg)}${D.pot>0?` · <span style="color:#7ee08a">${usdF(x.usd||0)}</span>`:` · ${LANG==='en'?x.pct:String(x.pct).replace('.',',')}%`}</i></div>`).join('')+(D.cashMe&&D.cashMe.place>C.length?`<div class="me"><b>${D.cashMe.place}</b><span>${T('sbx_out20')}</span><i>${wbF(D.cashMe.dmg)}</i></div>`:''):`<div><span class="hint">${T('sbx_cash_empty',{n:cm})}</span></div>`)+`</div><p class="hint">${T('sbx_cash_hint',{n:cm})}</p></div>`}
 else{h+=`<div class="card"><div class="rank">`+(D.clans.length?D.clans.map(x=>`<div class="${rcrC(x.pn)}"><b>${x.place}</b>${rpenI(x.pn)}<span>${esc(x.name)}</span><i>${wbF(x.dmg)}</i></div>`).join(''):`<div><span class="hint">${T('sbx_empty')}</span></div>`)+'</div></div>'}
 h+=`<details class="dinfo"><summary>ℹ️ ${T('dng_how')}</summary>${W.kr?`<p>${T('kr_i1')}</p><p>${T('kr_i2')}</p><p>${T('kr_i3',{f:W.free,p:W.paidMax})}</p>`:W.cer&&window.cerPanel?`<p>${T('cer_info1',{t:W.cer.time,f:W.free,p:W.paidMax})}</p><p>${T('cer_info2',{p:W.cer.pts})}</p><p>${T('cer_info3')}</p><p>${T('cer_info4')}</p>`:`<p>${T('sbx_hits',{n:W.hits,f:W.free,p:W.paidMax})}</p>`}<p>${T('sbx_phase')}</p><p>${T('sbx_chest')}</p><p>${T('sbx_prizes')}</p><p>${T('sbx_cash_hint',{n:(D&&D.cashMin)||10})}</p></details>`;
 setH(el,h);iconize(el); // без зайвої перемальовки (відео не перезапускається); iconize — повторно безпечно
 el.querySelectorAll('.rank [data-ck]').forEach(b=>b.onclick=()=>openCard({k:b.dataset.ck})); // 04.12: картка гравця з рейтингу боса
 if(W.kr&&!KF&&window.cerBind&&!rest)window.cerBind(el,W.kr,()=>cerLvOf(W),v=>{cerLv=v;if(window.krRisk)window.krRisk(el,W.kr,v,T)});
 if(W.cer&&window.cerBind&&!rest)window.cerBind(el,W.cer,()=>cerLvOf(W),v=>{cerLv=v}); // 29.11: рівень лютості Цербера
 el.querySelectorAll('[data-wbt]').forEach(b=>b.onclick=()=>{wbTab=b.dataset.wbt;renderWb()});
 $('wbRef').onclick=()=>{wbData=null;dirty.wboss=1;flush()};
 clearInterval(wbCdT);if(rest)wbCdT=setInterval(()=>{const l=B0.back-Date.now();document.querySelectorAll('.wbcd').forEach(x=>x.textContent=mmss(l));if(l<=0){clearInterval(wbCdT);wbData=null;dirty.wboss=1;flush()}},1000); // таймер повернення боса
 live('wboss',()=>api('wbInfo').then(r=>r.out),o=>{if(!o||same(o,wbData))return false;wbData=o;return true},6e4); // 15.11 (критик): рейтинг і здоров'я оновлюються раз на хвилину, поки вкладка відкрита
 const go=()=>{krRes='';act('wbAttack',{pay:kind==='ash',...(kind==='ash'?{p:W.price}:{}),...(W.cer||W.kr?{lv:cerLvOf(W)}:{})},r=>{const o=r.out;if(o.kr){krRes=o.chest?`${chestIc(o.chest.g)} ${T('chest_'+o.chest.g)}${o.chest.n>1?' ×'+o.chest.n:''} · ${T('lvl',{n:o.chest.il})}`:'';setTimeout(()=>krOpen(o.fight),30);return}wbResult(o);wbArtFix();setTimeout(()=>{wbData=null;dirty.wboss=1;flush()},1800)})}; // 29.11: Цербер — з рівнем лютості
 $('wbHit').onclick=()=>KF?krOpen(KF):kind==='ash'?modal(`<div class="big">${RIC('ash')}</div><p>${T('sbx_ash_ask',{p:fmt(W.price),n:W.paidLeft})}</p>`,T('sbx_go_ash',{p:fmt(W.price)}),go):go();
}
(function(){const ok=()=>{try{const D=I18N[LANG]||I18N.uk;if(D&&D.err)Object.assign(ERR,langErr())}catch(e){}try{dirty.wboss=1;dirty.log=1;flush()}catch(e){}},go=(r)=>{const s=document.createElement('script');s.src='src/cerfx.js?v=7'+(r?'&r=1':'');s.async=true;s.onload=ok;if(!r)s.onerror=()=>setTimeout(()=>go(1),3000);document.head.appendChild(s)};go(0)})(); // 29.11: модуль і тексти Цербера вантажимо звідси, без рядка в index.html (критик: нічні злиття губили рядок)
(function(){const ok=()=>{try{const D=I18N[LANG]||I18N.uk;if(V&&V.wb&&V.wb.id==='krampus')window.krTx();if(D&&D.err)Object.assign(ERR,langErr())}catch(e){}try{sbPaint();dirty.wboss=1;flush()}catch(e){}},go=r=>{const s=document.createElement('script');s.src='src/krfx.js?v=5'+(r?'&r=1':'');s.async=true;s.onload=ok;if(!r)s.onerror=()=>setTimeout(()=>go(1),3000);document.head.appendChild(s)};go(0)})(); // 24.12: Крампус — тексти й екран бою
(function(){const s=document.createElement('script');s.src='src/hatchfx.js?v=3';s.async=true;document.head.appendChild(s)})();
(function(){const ok=()=>{try{window.trnMod&&window.trnMod({G:()=>G,V:()=>V,busy:()=>busy,sync:(f)=>sync(f),T,act,api,modal,toast,haptic,fmt,hms,esc,petImg,RIS,RIC,PETS_ORD,PET_GUARD,PETIC,dirty,flush,errT,tLeft,LOGT,LGF,itImg,RAR,fxOn,adGo:k=>{adEggAt=Date.now();adEggK=k;watchAd()},noAd:()=>noAdOn(),errCtx:c=>{errCtx=c},lang:()=>LANG})}catch(e){console.error('trnMod',e)}try{const D=I18N[LANG]||I18N.uk;if(D&&D.err)Object.assign(ERR,D.err)}catch(e){}try{dirty.pet=1;dirty.log=1;renderSub();flush()}catch(e){}},go=r=>{const s=document.createElement('script');s.src='src/trnfx.js?v=22'+(r?'&r=1':'');s.async=true;s.onload=ok;if(!r)s.onerror=()=>setTimeout(()=>go(1),3000);document.head.appendChild(s)};go(0)})(); // 07.12 (Влад 04.12): Дресирувальник, походи, Арена звірів — модуль і тексти
(function(){const s=document.createElement('script');s.src='src/astfx.js?v=5';s.async=true;document.head.appendChild(s)})(); // 01.12 (Влад): кування вічної на весь екран — модуль вантажимо так само, як hatchfx // 29.11 (Влад): анімація вилуплення преміум-яйця — модуль вантажимо звідси, без рядка в index.html (як cerfx/scfx)
(function(){const ok=()=>{try{window.kolMod&&window.kolMod({V:()=>V,T,api,modal,toast,haptic,tLeft,errT,LOGT,LGF,lang:()=>LANG,shopBuy,shopPick,kzPick})}catch(e){console.error('kolMod',e)}try{const D=I18N[LANG]||I18N.uk;if(D&&D.err)Object.assign(ERR,langErr())}catch(e){}},go=r=>{const s=document.createElement('script');s.src='src/kolfx.js?v=8'+(r?'&r=1':'');s.async=true;s.onload=ok;if(!r)s.onerror=()=>setTimeout(()=>go(1),3000);document.head.appendChild(s)};go(0)})(); // 17.12 (Влад «новорічні івенти»): «Коляда Попелу» — плашка, вікно події, сніг і гірлянда; без V.kol модуль нічого не показує
(function(){const ok=()=>{try{window.zpMod&&window.zpMod({V:()=>V,T,api,modal,toast,haptic,iconize,RIS,RIC,chestIc,eggIc,tLeft,errT,FRMI,FRM_ALL,LOGT,LGF,lang:()=>LANG})}catch(e){console.error('zpMod',e)}try{const D=I18N[LANG]||I18N.uk;if(D&&D.err)Object.assign(ERR,langErr())}catch(e){}},go=r=>{const s=document.createElement('script');s.src='src/zpfx.js?v=4'+(r?'&r=1':'');s.async=true;s.onload=ok;if(!r)s.onerror=()=>setTimeout(()=>go(1),3000);document.head.appendChild(s)};go(0)})(); // 06.12 (Влад «підготуй а і б вже»): «Зорепад» — плашка, вікно івенту, рамка й журнал (як trnfx: контекст через zpMod); без V.zp модуль нічого не показує
(function(){const ok=()=>{try{const D=I18N[LANG]||I18N.uk;if(D&&D.err&&D.err.cyc_off)ERR.cyc_off=D.err.cyc_off}catch(e){}try{scOn();dirty.clan=1;dirty.log=1;flush()}catch(e){}},go=r=>{const s=document.createElement('script');s.src='src/scfx.js?v=3'+(r?'&r=1':'');s.async=true;s.onload=ok;if(!r)s.onerror=()=>setTimeout(()=>go(1),3000);document.head.appendChild(s)};go(0)})(); // 29.11 (Влад): Піщаний скорпіон — модуль і тексти вантажимо звідси, без рядка в index.html
let cerLv=0;const cerLvOf=W=>{const C=W.cer||W.kr;if(!cerLv||cerLv<C.min||cerLv>C.max)cerLv=C.lv;return cerLv}; // 29.11: обраний рівень лютості (за замовчуванням — останній з сервера)
let wbCdT=0;const mmss=ms=>{ms=Math.max(0,Math.ceil(ms/1e3));return Math.floor(ms/60)+':'+String(ms%60).padStart(2,'0')};
let krRes='';function krOpen(f){if(!window.krPlay||!f)return;window.krPlay(f,{T,act,haptic,res:()=>krRes,fight:()=>V&&V.wb&&V.wb.kr&&V.wb.kr.fight,done:()=>{dirty.wboss=1;flush();api('wbInfo').then(r=>{wbData=r.out;wbAt=Date.now();dirty.wboss=1;flush()}).catch(()=>{})}})} // 24.12: Крампус
function wbResult(o){
 if(o.cer&&!window.cerPlay){modal(`<h3>${T('sbx_res',{d:fmt(o.pts||o.dmg||0)})}</h3><p class="hint">🐾 ${o.lv} · ${Math.round((o.life||0)*10)/10} ${T('cyc_s')}</p>`,T('ok'));return} // 29.11 (критик): без cerfx.js — простий підсумок, а не повтор Графа
 if(o.cer&&window.cerPlay){const P=G.pet,pl=P&&P.act&&P.list&&P.list[P.act],C=(V.wb&&V.wb.cer)||{},A=o.ab||{}; // 29.11: Цербер — повтор бою анімацією
  const res=`${o.boss&&o.boss.killed?`<p class="kl">☠️ ${T('sbx_kill_me')}</p>`:''}<p class="fm">${chestIc(o.chest&&o.chest.g)} ${T('chest_'+((o.chest&&o.chest.g)||2))}${o.chest&&o.chest.n>1?' ×'+o.chest.n:''} · ${T('lvl',{n:o.chest?o.chest.il:G.lvl})}${o.paid?` · ${RIS('ash')}−${o.paid}`:''}</p>`;
  window.cerPlay(o,{T,fmt,esc,bid:V.wb&&V.wb.id,name:G.nick||'',pet:pl?petImg(P.act,pl.l):'',pts:C.pts||6,ab:A,res});haptic('heavy');return}
 const hits=o.ev.filter(e=>e[1]===0||e[1]===2||e[1]===6); // 6 — Тупіт Циклопеняти (28.11)
 modal(`<div class="sbr"><img class="sbr-b" src="assets/boss/upyr_poster.jpg?v=1" alt=""><div class="sbr-h">${hits.map((e,i)=>`<i class="sbr-n ${e[3]?'cr':''} ${e[1]===2||e[1]===6?'bt':''}" style="animation-delay:${0.15+i*0.35}s">${e[1]===2?T('sbx_bite')+' ':e[1]===6?T('sbx_stomp')+' ':''}${e[3]?T('sbx_crit')+' ':''}${fmt(e[2])}</i>`).join('')}</div></div>
  <h3>${T('sbx_res',{d:fmt(o.dmg)})}</h3>${o.boss&&o.boss.killed?`<p class="sbr-k">☠️ ${T('sbx_kill_me')}</p>`:''}<p class="sbr-c">${chestIc(o.chest&&o.chest.g)} ${T('chest_'+((o.chest&&o.chest.g)||2))} · ${T('lvl',{n:o.chest?o.chest.il:G.lvl})}</p>${o.paid?`<p class="hint">${RIS('ash')}−${o.paid}</p>`:''}`,T('ok'));
 haptic('heavy');
}
// головні вкладки й підвкладки
const lastSub={hero:'hero',arena:'arena',bag:'bag',quest:'tasks',me:'prof',top:'top'};
// 04.11 (рішення Влада): «Герой» — спорядження на головному екрані; Сумка, Ринок, Вихованець, Тренування, Журнал, Профіль — у вікні героя на весь екран
// 10.11 (Влад, Штаб #4): магазин — окрема виділена вкладка в центрі нижньої панелі (була підвкладка вікна Героя)
// 13.11 (Влад): у вікні Сумки без Вихованця й Тренування (вони є кнопками на головному екрані), Журнал — у самому кінці, щоб легше знайти «💸 Вивід»
const groupOf=t=>['bag','market','pet','train'].includes(t)?'bag':['prof','skins','wd','log'].includes(t)?'me':t==='top'?'top':t==='parena'?'arena':t==='ach'||t==='coll'||t==='tasks'||t==='ptn'?'quest':t;
// 23.11 (Влад): Сумка — лише речі (Сумка · Ринок); Профіль · Вивід · Журнал — з рівня в шапці; Рейтинги — окреме вікно з кнопки на «Герої»; в Арені — лише бої
const SHEETS=['bag','me','top'];const openTab=t=>{tab=t;lastSub[groupOf(t)]=t;showPane()};
function setScene(){const g=groupOf(tab),sc=g==='forge'||g==='clan'||g==='dng'?g:'';if(sc)document.body.dataset.scene=sc;else delete document.body.dataset.scene;const b=$('scene');b.style.backgroundImage='';
 if(sc==='dng'){const sw=dsub==='sw'&&V&&V.swamp,D=V&&V.dng,op=D?D.tiers.filter(x=>x.open):[],bg=sw?'sw_bg':DNG[((op.length?op[op.length-1].t:1)-1)].bg; // 15.11: сцена Підземелля — малюнок найвищого відкритого тиру, Болота — болото
  b.style.backgroundImage=`radial-gradient(ellipse at center,#000a 0%,#0005 45%,transparent 75%),linear-gradient(0deg,#0b0a0fcc,transparent 40%),url(${IMG(bg)})`;
  b.innerHTML=`<div><b>${T(sw?'sw_name':'scene_dng')}</b><span>${T(sw?'scene_sw_s':'scene_dng_s')}</span></div>`;return}
 if(sc){b.innerHTML=`<div class="sc-ic">${sc==='forge'?'⚒️':'🏰'}</div><div><b>${T(sc==='forge'?'scene_forge':'scene_clan')}</b><span>${T(sc==='forge'?'scene_forge_s':'scene_clan_s')}</span></div>`}}
function showPane(){if(tab!=='market')mktRarClose();if(tab==='pet')petStripAct=null; // відкрили Вихованців — активний знову в центр стрічки (критик 28.11, коло 3)
if(tab==='clan')clanUsrAt=Date.now(); // 07.12: перехід на вкладку клану малюється одразу, без утримання
if((tab!=='clan'||csub!=='chat')&&document.body.classList.contains('chfull'))chFull(0);if(!SHEETS.includes(groupOf(tab)))prevTab=tab;heroSheet(SHEETS.includes(groupOf(tab)));document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('act',p.id==='p-'+tab));dirty[tab]=1;flush();renderSub()}
// «Герой» (Спорядження / Вихованець / Тренування / Журнал / Профіль) — окреме вікно-шторка поверх гри (04.11, ідея Влада: менше загромадження).
// Підвкладки й панелі героя переносяться в шторку й повертаються назад при закритті. Закрити: ✕, тап по затемненню, свайп униз по шапці.
let prevTab='hero';const HERO_PANES=['bag','market','pet','train','log','prof','skins','wd','top'];
function heroSheet(open){
 let sh=$('hsheet');
 if(!sh){sh=document.createElement('div');sh.id='hsheet';sh.innerHTML=`<div class="hs-bg"></div><div class="hs-box"><div class="hs-head"><div class="hs-t"><b id="hsTitle"></b><span id="hsSub"></span></div><div class="hs-cur" id="hsCur"></div><button class="mx" id="hsX">✕</button></div><div class="hs-body" id="hsBody"></div></div>`;document.body.appendChild(sh);
  // закрити — лише ✕ (рішення Влада 04.11)
  $('hsX').onclick=()=>{if(prevTab==='wboss')return wbOpen();const b=document.querySelector(tabBtn(groupOf(prevTab)));if(b)b.click()};
 }
 const body=$('hsBody'),home=$('p-hero').parentNode,st=$('subtabs');
 if(open){
  if(st.parentNode!==body)body.appendChild(st);
  for(const k of HERO_PANES){const p=$('p-'+k);if(p.parentNode!==body)body.appendChild(p)}
  {const sg=groupOf(tab);$('hsTitle').textContent=sg==='top'?'🏆 '+T('sub_top'):sg==='me'?'👤 '+T('sub_prof'):'🧙 '+T('hs_title')}$('hsSub').textContent=G?T('lvl',{n:G.lvl})+' · '+T('power',{n:fmt(V&&V.hero?V.hero.power:0)}):'';
  if(!sh.classList.contains('open')){sh.classList.add('open');document.body.classList.add('hs-open');body.scrollTop=0};renderTop()
 }else{
  if(!sh.classList.contains('open'))return;
  document.querySelector('.tabsw').appendChild(st);
  for(const k of HERO_PANES){const p=$('p-'+k);home.insertBefore(p,$('p-forge'))}
  sh.classList.remove('open');document.body.classList.remove('hs-open');
 }
}
function subDots(){const P=V&&V.pass,C=V&&V.cards;return{skins:skReady(),tasks:!!(C&&(C.a.ready||C.h.ready||(C.n&&C.n.ready))),quest:!!(P&&(P.lv>P.f.length||(P.prem&&P.lv>P.p.length))),ach:!!((V&&V.ach)||[]).some(x=>x.done>x.got)}}
function renderSub(){
 setScene();
 const g=groupOf(tab),e=$('subtabs');
 const items=g==='hero'?null:g==='arena'?(()=>{const L=[['arena','sub_pvp'],...(window.trnOn&&trnOn()?[['parena','sub_parena']]:[])];return L.length>1?L:null})():g==='quest'?[['tasks','sub_tasks'],['quest','sub_pass'],['ach','sub_ach'],['coll','sub_coll'],['ptn','sub_ptn']]:g==='bag'?[['bag','sub_bag'],['market','sub_market']]:g==='me'?[['prof','sub_prof'],...(V&&V.sk?[['skins','sub_skins']]:[]),['wd','sub_wd'],['log','sub_log']]:g==='top'?null:g==='shop'?[['deal','ssub_deal'],['ash','ssub_ash'],['vip','ssub_vip'],...(V&&V.sk?[['skin','ssub_skin']]:[]),['conv','ssub_conv'],['mine','ssub_mine']]:g==='forge'?['res','gem',...(V&&V.lmelt?['melt']:[]),'ench','myth','ast'].map(k=>[k,'sub_'+k]):g==='clan'&&clanData&&clanData.clan?['castle','main','fight','members','chat'].map(k=>[k,'csub_'+k]):g==='dng'&&V&&(V.swamp||V.dd&&V.dd.live)?[['dng','dsub_dng'],...(V.dd&&V.dd.live&&G&&G.maxStage>=5?[['dd','dsub_dd']]:[]),...(V.swamp?[['sw','dsub_sw']]:[])]:null;
 if(!items){e.style.display='none';return}
 const cur=g==='forge'?fsub:g==='clan'?(fightIn()?'fight':csub==='keys'?'main':csub==='log'?'members':csub):g==='shop'?ssub:g==='dng'?dsub:tab;e.style.display='flex'; // 27.11: «Битви» підсвічені і в Гонці, і в Циклопі
 const sd=g==='quest'?subDots():{};e.innerHTML=items.map(([k,l])=>`<button data-s="${k}" class="${k===cur?'act':''}${sd[k]||(k==='chat'&&chatU&&cur!=='chat')||(k==='melt'&&mfDot())?' sdot':''}${g==='clan'||g==='dng'||g==='forge'?' csb':''}">${g==='clan'?cIc(k)+T(l).replace(/^\S+\s+/,''):g==='dng'?DIC(k)+T(l):g==='forge'?`<img class="cic" src="assets/forge/${k}.webp?v=1" alt="">`+T(l):T(l)}</button>`).join(''); // 15.11: у клані — намальовані значки
 e.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.s;if(g==='forge'){fsub=k;dirty.forge=1}else if(g==='shop'){ssub=k;dirty.shop=1;window.scrollTo(0,0)}else if(g==='clan'){if(k==='chat'&&csub!=='chat')chFrom=csub;csub=k==='fight'?fightGo():k;if(csub==='race'&&Date.now()-crAt>3e4)crGo=1;dirty.clan=1;window.scrollTo(0,0)}else if(g==='dng'){dsub=k;dirty.dng=1;window.scrollTo(0,0)}else{tab=k;lastSub[g]=k}showPane()});
 {const a=e.querySelector('button.act');if(a&&(a.offsetLeft+a.offsetWidth>e.scrollLeft+e.clientWidth||a.offsetLeft<e.scrollLeft))e.scrollLeft=Math.max(0,a.offsetLeft-12)} // 24.11: активна підвкладка завжди видна (5 штук не влазять на вузькому екрані)
}
// 13.11 (Влад): кнопка рейтингу на екрані бою — кубок і твоє місце за Силою; тап відкриває вікно «Рейтинги» (з 23.11 — окреме, не в Арені)
const rkPlace=k=>{const d=topData&&topData[k];if(!d)return 0;const m=(d.rows||[]).find(r=>r.me)||d.me;return m&&m.place||0};
function rkPaint(){const e=$('rkPl');if(!e)return;const p=rkPlace('power'),s=rkPlace('stage');e.innerHTML=[p?`<small>💪</small>#${p}`:'',s?`<small>🗺️</small>#${s}`:''].filter(Boolean).join(' · ')}
function rkLoad(){if(document.visibilityState!=='visible')return;for(const k of ['power','stage'])api('top',{kind:k}).then(r=>{topData[r.out.kind]=r.out;rkPaint()}).catch(()=>{})}
// тап — рейтинг, де в тебе найкраще місце (Сила чи Етап; при рівності — Сила). Влад 13.11
if($('rkBtn'))$('rkBtn').onclick=()=>{haptic('light');const p=rkPlace('power'),s=rkPlace('stage');topKind=s&&(!p||s<p)?'stage':'power';openTab('top')};
setTimeout(rkLoad,4000);setInterval(rkLoad,18e4);setInterval(rkPaint,5e3);
// 15.11 (Влад): анонс боса сервера — хто він, поки таємниця; поява — з новим ігровим днем (00:00 UTC = 02:00 Київ). Сам бос ще неактивний (рішення в Штабі)
const SBOSS={at:Date.UTC(2026,11,7,0,0,0),on:0}; // 06.12 (Влад «усе з 07.12»): Зоряний Пожирач — пн 07.12 00:00 UTC (Цербер — 30.11) // 29.11: тизер до появи Цербера (пн 00:00 UTC) — з відліком
// 23.11 (Влад: «плашка Графа ще лишилась»): після закриття тижня 16–22.11 (нд 19:00 UTC) — ні плашки, ні підвкладки боса; призи тижня видно в Рейтингах
const wbHide=()=>!!(V&&V.wb&&V.wb.gone)&&Date.now()>=(V.wb.id==='krampus'?Date.UTC(2027,0,4,19,0,0):V.wb.id==='starmaw'?Date.UTC(2026,11,14,12,0,0):V.wb.id==='cerber'?Date.UTC(2026,11,7,19,0,0):Date.UTC(2026,10,22,19,0,0)); // 06.12: Пожирач іде 20.12 о 19:00 UTC — ще добу видно підсумки; 14.12 (Влад «забери зараз»): підсумки Пожирача сховано з 12:00 UTC // Цербер іде 06.12 о 19:00 UTC — ще добу видно підсумки
const sbLeft=()=>Math.max(0,SBOSS.at-Date.now());
const sbHms=ms=>{const s=Math.floor(ms/1e3),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0')};
function sbPaint(){const b=$('sBos');if(!b)return;if(V&&V.wb&&V.wb.id==='krampus'&&window.krTx)window.krTx();if(!G||wbHide()){b.style.display='none';return}b.style.display='';
 if(V&&V.wb&&V.wb.gone){$('sBosT').textContent=T('sbx_gone_pill');$('sBosC').textContent='🏆';return} // 22.11 (Влад): після втечі — веде до підсумків тижня // нд 22.11 12:00: Граф утік — кнопки боса більше немає
 if(V&&V.wb&&!V.wb.off){$('sBosT').textContent=T('sub_wb')+(V.wb.id==='krampus'?': '+T('sbx_name'):'');$('sBosC').textContent=G.maxStage<V.wb.stage?T('stage',{n:V.wb.stage}):V.wb.flee&&V.wb.flee>Date.now()?'🦇 '+mmss(V.wb.flee-Date.now()):wbData&&wbData.boss&&wbData.boss.back>Date.now()?'☠️ '+mmss(wbData.boss.back-Date.now()):'🎟️ '+V.wb.left+'/'+V.wb.free;return} // 15.11: бос відкритий — пігулка веде до бою
 const l=sbLeft();
 $('sBosT').textContent=T('sb_pill');$('sBosC').textContent=l?sbHms(l):T('sb_soon');const c=$('sbCd');if(c)c.textContent=l?sbHms(l):T('sb_soon')}
// 27.12 (Влад): «бос сервера має бути лише у плашці, його немає бути на арені» — своє вікно під вкладками, жодна вкладка не підсвічена
function wbOpen(){document.querySelectorAll('.tabs button').forEach(x=>x.classList.remove('act'));tab='wboss';showPane()}
function sbOpen(){haptic('medium');if(V&&V.wb&&(!V.wb.off||V.wb.gone)){wbOpen();return}const l=sbLeft();
 const A=window.sbArt; // 29.11: тексти й ефекти тизера Цербера — у cerfx.js; поки він не завантажився — лише картинка, відлік і незмінні правила
 modal(`<div class="sbw">${A?A():'<div class="sbart"><img src="assets/boss_quake_a.webp?v=1" alt=""></div>'}
  <div class="sbtag">${T('sb_tag')}</div>${A?`<h3 class="sbh">${T('sb_t')}</h3><p class="sbq">${T('sb_q')}</p>`:''}
  <div class="sbcdw"><span>${T(l?'sb_in':'sb_soon_t')}</span><b id="sbCd">${l?sbHms(l):T('sb_soon')}</b></div>
  <div class="sbrules"><div>🗡️ ${T('sb_r1')}</div>${A?`<div>⚔️ ${T('sb_r2')}</div>`:''}<div>⚱️ ${T('sb_r3')}</div>${A?`<div>🏆 ${T('sb_r4')}</div>`:''}</div></div>`,'🔒 '+T('sb_lock'),()=>{},null,'sboss')}
if($('sBos'))$('sBos').onclick=sbOpen;
setInterval(sbPaint,1e3);
// 16.11 (Влад): «Місячна стежка» — 45 рівнів на 30 днів, платна; нагороди ×2 проти тижневої платної стежки + Сувої, ключі, VIP; акція $5.99 замість $11.99 — 24 год, далі $11.99 назавжди
// V.mp від сервера: {lv,max,pts,per,end,prem,got[],until,usd,old,stars,ostars,rw[]}; rw[i] — нагорода рівня i+1: a (Попіл), gem [рівень, к-сть], cat, ch [вид, к-сть], egg ['c'|'r', к-сть], scroll, key [тир, к-сть], vip (днів), frame
var passView='w',MP=null,mpShown=0;
function mpRw(x){const o=[];if(x.a)o.push([RIC('ash'),n3(x.a),T('mp_r_ash')]);if(x.scroll)o.push([RIC('scroll'),'×'+x.scroll,T('mp_r_scroll')]);if(x.egg)o.push([eggIc(x.egg[0]),'×'+x.egg[1],T(x.egg[0]==='r'?'pass_egg_r':'pass_egg')]);
 if(x.gem)o.push([gemIc('d'+x.gem[0]),'×'+x.gem[1],T('mp_r_gem',{l:ROM[x.gem[0]-1]})]);if(x.cat)o.push(['💎','×'+x.cat,T('mp_r_cat')]);if(x.ch)o.push([chestIc(x.ch[0]),'×'+x.ch[1],T('mp_r_ch')]);
 if(x.key)o.push(x.kt?[RIC('key'),'×'+x.key,T('mp_r_key',{t:x.kt})]:[chestIc(2),'×'+x.key,T('mp_r_ch')]);if(x.vip)o.push(['👑',x.vip+' '+T('mp_d'),'VIP']);if(x.frame)o.push(['🌙','',T('mp_r_frame')]);return o}
function mpSum(rw){const s={a:0,scroll:0,egg:0,key:0,cat:0,vip:0};for(const x of rw){s.a+=x.a||0;s.scroll+=x.scroll||0;s.egg+=x.egg&&x.egg[0]==='r'?x.egg[1]:0;s.key+=x.key||0;s.cat+=x.cat||0;s.vip+=x.vip||0}return s}
const mpOff=o=>Math.round((1-o.usd/o.old)*100);
function mpOpen(){const o=MP;if(!o)return;haptic('medium');const promo=o.until>Date.now(),S=mpSum(o.rw),tile=(ic,v,t)=>`<div class="nbt"><span class="nbti">${ic}</span><b>${v}</b><small>${t}</small></div>`;
 modal(`<div class="nbw mpw"><div class="nbart mpart"><img src="assets/offer/mpass.webp?v=1" alt=""><i class="nbglow"></i>${promo?`<div class="nbbadge">−${mpOff(o)}%</div>`:''}
   <div class="nbcap"><span class="nbtag mptag">🌙 ${T(promo?'mp_tag':'mp_tag_new')}</span><h3 class="nbh">${T('mp_t')}</h3><span class="nbdays">📅 ${T('mp_for',{l:o.max,d:30})}</span></div></div>
  <div class="nbpr"><div class="nbprice">${promo?`<s>$${o.old}</s>`:''}<b>$${(promo?o.usd:o.old).toFixed(2)}</b></div>${promo?`<div class="nbcd"><small>${T('mp_ends')}</small><b id="mpCd">${sbHms(o.until-Date.now())}</b></div>`:''}</div>
  <div class="mpx2">✨ ${T('mp_x2')}</div>
  <div class="nbg g3">${tile(RIC('ash'),n3(S.a)+'+',T('mp_r_ash'))}${tile(RIC('scroll'),'×'+S.scroll,T('mp_r_scroll'))}${tile(eggIc('r'),'×'+S.egg,T('mp_eggs_r'))}</div>
  <div class="nbg g3">${tile(RIC('key'),'×'+S.key,T('mp_keys'))}${tile('💎','×'+S.cat,T('mp_r_cat'))}${tile('👑',S.vip+' '+T('mp_d'),'VIP')}</div>
  <div class="nbbuy"><button class="btn pri nbmain" data-mpm="stars">⭐ ${promo?o.stars:o.ostars} · ${T('mp_buy')}</button>
   <div class="nbpay"><button class="btn" data-mpm="usdt">💵 USDT</button><button class="btn" data-mpm="gram">💎 GRAM</button><button class="btn" data-mpm="other">🪙 ${T('nb_other')}</button></div>${o.prem?'':balBtn('mpass',promo?o.usd:o.old,V.launch&&!V.isAdmin,'data-mpbal')}<button class="btn shoth mpsee" data-mpm="see">👁 ${T('mp_more')} ›</button></div>
  <p class="nbonce">${promo?T('mp_after',{p:'$'+o.old}):T('mp_note')}</p></div>`,null,null,()=>{
  document.querySelectorAll('#mbox [data-mpbal]').forEach(b=>b.onclick=()=>{queue.shift();showModal();balGo('mpass')}); // 08.12: з балансу виводу
  document.querySelectorAll('#mbox [data-mpm]').forEach(b=>b.onclick=()=>{const m=b.dataset.mpm;queue.shift();showModal();
   if(m==='see'){passView='m';tab='quest';lastSub.quest='quest';document.querySelector(tabBtn('quest')).click();dirty.quest=1;return}
   if(m==='other'){(shopData?Promise.resolve():api('shopInfo',{ton:1}).then(r=>{shopData=r.out})).then(()=>shopOther('mpass')).catch(e=>toast(errT(e)));return} // 16.11 (Влад): інші способи оплати — як у пакета новачка
   shopBuy('mpass',m)})},'mpass')}
function mpAuto(n){setTimeout(()=>{if(!MP||MP.prem||!(MP.until>Date.now()))return;if(tutCur&&n<60){mpAuto(n+1);return}mpOpen()},n?5000:2500)} // під час навчання не заважаємо — чекаємо до 5 хв (як пакет новачка); новачку в цей захід — лише його пакет
function mpTick(){const c=$('mpCd');if(c&&MP)c.textContent=sbHms(Math.max(0,MP.until-Date.now()));document.querySelectorAll('[data-mpcd]').forEach(e=>{e.textContent=MP?sbHms(Math.max(0,MP.until-Date.now())):''})}
function mpPaint(){const b=$('mpOf');if(!b)return;const on=MP&&!MP.prem&&MP.until>Date.now();b.style.display=on?'':'none';b.classList.toggle('dual',!!(NB&&NB.until>Date.now()));if(on){$('mpOfT').textContent='−'+mpOff(MP)+'%';$('mpOfC').textContent=sbHms(MP.until-Date.now())}}
setInterval(()=>{mpTick();mpPaint()},1e3);if($('mpOf'))$('mpOf').onclick=()=>mpOpen();window.__mpOpen=mpOpen; // __mpOpen — для тестів
const eggHave=()=>{const P=G&&G.pet;return !!P&&((P.eggs&&P.eggs.l)>0||(P.inc&&P.inc.e)==='l'||(P.inc2&&P.inc2.e)==='l')}; // яйце ще не вилупилось — «чекає в Інкубаторі», інакше «куплено» (критик 29.11)
function eggShopCard(it,soon,S){const st=it.stock||{cap:50,left:0},out=st.left<=0,mine=it.left===0; // 29.11 (Влад): без натяку, хто вилупиться; 04.12 (Влад): лічильник «Лишилось N з 50» бачать і ті, хто вже має яйце
 return `<div class="card shopc mpcard egcard"><div class="mpthumb"><img src="assets/offer/egg_leg.webp?v=1" alt=""><div class="egleft${out?' out':''}">${out?T('egg_sold'):T('egg_left',{n:st.left,m:st.cap})}</div><span class="mptag2">👑 ${T('egg_tag',{m:st.cap})}</span></div>
  <h4 class="shh"><span>${T('shop_i_egg_leg')}</span></h4><p class="hint">${T('shop_d_egg_leg')}</p>
  <div class="mpchips"><span>⏳ ${T('egg_48')}</span><span>❔ ${T('egg_who')}</span><span>👤 ${T('egg_lim')}</span></div>
  ${mine?`<p class="hint"><b>${T(eggHave()?'egg_mine':'egg_got')}</b></p>`:out?`<p class="hint"><b>${T(it.over?'egg_over':'egg_sold_h')}</b></p>`:`<p class="shash"><b>$${it.usd.toFixed(2)}</b></p><div class="row shopb"><button class="btn pri" data-buy="egg_leg" data-m="usdt"${soon?' disabled':''}>💵 ${it.usd.toFixed(2)} USDT</button><button class="btn" data-buy="egg_leg" data-m="stars"${soon?' disabled':''}>⭐ ${it.stars}</button>${it.gram?`<button class="btn" data-buy="egg_leg" data-m="gram"${soon?' disabled':''}>💎 ${it.gram} GRAM</button>`:''}</div>${!soon&&(S.bal||0)>=it.usd?`<button class="btn shbalb" data-bal="egg_leg" style="width:100%;margin-top:6px">💰 ${T('shop_bal_btn',{x:it.usd.toFixed(2)})}</button>`:''}<button class="btn shoth" data-other="egg_leg"${soon?' disabled':''}>${T('shop_other_link')} ›</button>`}</div>`}
function mpShopCard(o){const promo=o.until>Date.now(),S=mpSum(o.rw),gr=((shopData&&shopData.items||[]).find(x=>x.k==='mpass')||{}).gram||0; // 18.11 (Влад): у картці стежки — і оплата GRAM, як в інших товарах
 return `<div class="card shopc mpcard"><div class="mpthumb" data-mpopen><img src="assets/offer/mpass.webp?v=1" alt="">${promo?`<div class="mpbadge">−${mpOff(o)}%</div><div class="mpcdp">⏳ <span data-mpcd>${sbHms(o.until-Date.now())}</span></div>`:''}<span class="mptag2">🌙 ${T(promo?'mp_tag':'mp_tag_new')}</span></div>
  <h4 class="shh"><span>${T('mp_t')}</span></h4><p class="hint">${T('mp_d_shop',{l:o.max,d:30})}</p>
  <div class="mpchips"><span>${RIC('ash')} ${n3(S.a)}+</span><span>${RIC('scroll')} ×${S.scroll}</span><span>${eggIc('r')} ×${S.egg}</span><span>${RIC('key')} ×${S.key}</span><span>👑 VIP ${S.vip} ${T('mp_d')}</span></div>
  <p class="shash">${promo?`<s>$${o.old}</s> `:''}<b>$${(promo?o.usd:o.old).toFixed(2)}</b></p>
  <div class="row shopb"><button class="btn pri" data-buy="mpass" data-m="stars">⭐ ${promo?o.stars:o.ostars}</button>${gr?`<button class="btn" data-buy="mpass" data-m="gram">💎 ${gr} GRAM</button>`:''}<button class="btn" data-buy="mpass" data-m="usdt">💵 ${(promo?o.usd:o.old).toFixed(2)} USDT</button></div>${balBtn('mpass',promo?o.usd:o.old,V.launch&&!V.isAdmin,'data-bal')}
  <button class="btn shoth" data-other="mpass">${T('shop_other_link')} ›</button><button class="btn shoth" data-mpopen>${T('mp_more')} ›</button></div>`}
// 16.12 (Влад «А»): гравець, у якого стежка діє, не бачив її в магазині й думав, що її прибрали (Uns, 16.12) — тепер картка «Відкрита до …» з переходом до стежки
function mpOnCard(o){const d=new Date(o.end),dd=String(d.getUTCDate()).padStart(2,'0')+'.'+String(d.getUTCMonth()+1).padStart(2,'0'),c=mpCan(o);
 return `<div class="card shopc mpcard mpon"><div class="mpthumb" data-mpgo><img src="assets/offer/mpass.webp?v=1" alt=""><span class="mptag2">🌙 ${T('mp_on_t',{d:dd})}</span></div>
  <h4 class="shh"><span>${T('mp_t')}</span></h4><p class="hint">${T('mp_on_lv',{n:o.lv,m:o.max,t:tLeft(o.end-Date.now())})}${c?` · <b>${T('mp_on_claim',{n:c})}</b>`:''}</p>
  <div class="row shopb"><button class="btn pri" data-mpgo>🌙 ${T('mp_on_go')} ›</button></div><p class="hint" style="margin-top:6px">${T('mp_on_new')}</p></div>`}
function mpGo(){haptic('light');passView='m';tab='quest';lastSub.quest='quest';document.querySelector(tabBtn('quest')).click();dirty.quest=1;setTimeout(()=>{window.scrollTo(0,0);const q=$('p-quest');if(q)q.scrollTop=0},60)} // угору стежки — до «Забрати» (без цього лишалась прокрутка магазину)
const mpCan=o=>o&&o.prem?Math.max(0,o.lv-(o.got||[]).filter(l=>l<=o.lv).length):0;
const FRM_MOON='<img class="frmm" src="assets/offer/moon_frame.webp?v=1" alt="🌙">'; // 16.11: рамка «Місячна» (45-й рівень Місячної стежки) — біля ніка в рейтингах і біля рівня в шапці
function mpRoad(){const o=MP;if(!o)return '';const inLv=o.lv>=o.max?o.per:o.pts-o.lv*o.per,pct=o.lv>=o.max?100:Math.max(0,Math.min(100,inLv/o.per*100)),promo=o.until>Date.now();
 let h=`<div class="card mptop"><div class="mptop-h"><div class="pt2-medal mpmedal"><b>${o.lv}</b><small>${T('pass_lv_s')}</small></div><div><h4>🌙 ${T('mp_t')}</h4><div class="pt2-sub">${T('pass_lv',{l:o.lv,m:o.max})} · ${T('pass_pts',{p:fmt(o.pts)})}</div>
  <div class="pt2-time">${o.prem?'⏳ '+T('pass_end',{t:tLeft(o.end-Date.now())})+' · <b class="pt2-on">🌙 '+T('mp_on')+'</b>':'🔒 '+T('mp_off')}</div></div></div>
  <div class="pt2-bar mpbar"><i style="width:${pct}%"></i><span>${T('pass_next',{a:fmt(inLv),b:fmt(o.per),l:Math.min(o.max,o.lv+1)})}</span></div>
  ${o.prem?`<button class="btn pri pt2-claim${mpCan(o)?' glow':''}" id="mpClaim" ${mpCan(o)&&!busy?'':'disabled'}>🎁 ${T('claim_all')}${mpCan(o)?' · '+mpCan(o):''}</button>`:`<button class="btn pri pt2-claim glow" data-mpopen>🌙 ${T('mp_unlock')} · ${promo?`<s>$${o.old}</s> `:''}$${(promo?o.usd:o.old).toFixed(2)}</button>${promo?`<p class="pt2-hint">⏳ ${T('mp_promo_left')} <b data-mpcd>${sbHms(o.until-Date.now())}</b></p>`:''}`}</div>`;
 h+=`<div class="card mproad"><h4>🛤️ ${T('mp_road',{n:o.max})}</h4><div class="mpgrid">`;
 o.rw.forEach((x,i)=>{const l=i+1,ok=o.lv>=l,big=x.scroll||x.vip||x.frame||(x.egg&&x.egg[0]==='r'),r=mpRw(x),m=r[0],ex=r.slice(1);
  h+=`<div class="mpc${ok?' ok':''}${big?' big':''}${l===o.lv+1?' nx':''}"><span class="mpl">${l}</span><div class="mpi">${m[0]}<b>${m[1]}</b></div>${ex.length?`<div class="mpx">${ex.map(e=>`<span>${e[0]}${e[1]?`<em>${e[1]}</em>`:''}</span>`).join('')}</div>`:''}${!o.prem?'<i class="lk">🔒</i>':(o.got||[]).includes(l)?'<i class="ck">✓</i>':ok?'<i class="cn">🎁</i>':''}</div>`});
 return h+`</div><p class="hint" style="margin-top:8px">${T('mp_road_h',{p:o.per})}</p></div>`}
// 15.11 (Влад): «Пакет новачка» — лише перші 24 год від реєстрації; плашка з таймером над ареною і вікно при кожному заході в гру
var NB=null,nbShown=0;
function nbSet(o){NB=o&&o.until>Date.now()?o:null;nbPaint();if(NB&&!nbShown){nbShown=1;nbAuto(0)}}
function nbAuto(n){setTimeout(()=>{if(!NB)return;if(tutCur&&n<60){nbAuto(n+1);return}nbOpen()},n?5000:1500)} // під час навчання не заважаємо — чекаємо до 5 хв
function nbPaint(){const b=$('nbOf');if(!b)return;const l=NB?NB.until-Date.now():0;if(l<=0){b.style.display='none';if(NB){NB=null;shopData=null;dirty.shop=1}return}
 b.style.display='';$('nbOfT').textContent='−'+nbOff()+'%';b.title=T('nb_t');$('nbOfC').textContent=sbHms(l);const c=$('nbCd');if(c)c.textContent=sbHms(l)}
const nbOff=()=>NB?Math.round((1-NB.usd/NB.old)*100):0;
function nbOpen(){if(!NB)return;haptic('medium');const o=NB,l=o.until-Date.now();
 // 15.11 (Влад): компактне вікно на один екран телефона — без прокрутки; «на 30 днів» видно одразу
 const tile=(ic,v,t)=>`<div class="nbt"><span class="nbti">${ic}</span><b>${v}</b><small>${t}</small></div>`;
 modal(`<div class="nbw"><div class="nbart"><img src="assets/offer/newb.webp?v=1" alt=""><i class="nbglow"></i><div class="nbbadge">−${nbOff()}%</div>
   <div class="nbcap"><span class="nbtag">${T('nb_tag')}</span><h3 class="nbh">${T('nb_t')}</h3><span class="nbdays">📅 ${T('nb_for',{d:o.days})}</span></div></div>
  <div class="nbpr"><div class="nbprice"><s>$${o.old}</s><b>$${o.usd.toFixed(2)}</b></div><div class="nbcd"><small>${T('nb_ends')}</small><b id="nbCd">${sbHms(l)}</b></div></div>
  <div class="nbsec">⚡ ${T('nb_now')}</div>
  <div class="nbg g2">${tile(RIC('ash'),'+'+n3(o.ash),T('nb_ash'))}${tile(eggIc('c'),'+'+o.eggs,T('nb_eggs_s'))}</div>
  <div class="nbsec">📅 ${T('nb_30',{d:o.days})}</div>
  <div class="nbg g3">${tile('💤','+'+(o.off/3600)+' '+T('nb_h'),T('nb_off_t'))}${tile(RIC('ash'),'+'+o.ashDay,T('nb_day_t'))}${tile(RIC('gold'),'+'+o.gold+'%',T('nb_gold_t'))}</div>
  <div class="nbbuy"><button class="btn pri nbmain" data-nbm="stars">⭐ ${o.stars} · ${T('nb_buy')}</button>
   <div class="nbpay"><button class="btn" data-nbm="usdt">💵 USDT</button><button class="btn" data-nbm="gram">💎 GRAM</button><button class="btn" data-nbm="other">🪙 ${T('nb_other')}</button></div></div>
  <p class="nbonce">${T('nb_once')}</p></div>`,null,null,()=>{
  document.querySelectorAll('#mbox [data-nbm]').forEach(b=>b.onclick=async()=>{const m=b.dataset.nbm;
   if(m==='stars'){queue.shift();showModal();shopBuy('newb','stars');return}
   if(!shopData){try{shopData=(await api('shopInfo',{ton:1})).out}catch(e){toast(errT(e));return}}
   queue.shift();showModal();
   if(m==='other')shopOther('newb');
   else if(m==='gram'&&!(shopData.items.find(x=>x.k==='newb')||{}).gram)toast(T('nb_nogram'));
   else shopBuy('newb',m)})},'newb')}
setInterval(nbPaint,1e3);if($('nbOf'))$('nbOf').onclick=nbOpen;window.__nbOpen=nbOpen; // __nbOpen — для тестів
// 30.11 (Влад): Коронне яйце на головному екрані — кнопка з лічильником «N/50» і вікно продажу, як у Місячної стежки; без натяку, хто вилупиться.
// Залишок — з shopInfo (те саме, що в магазині): раз після входу, далі раз на 15 хв, поки яйце в продажі.
// Вікно саме відкривається при кожному вході, але лише перші 3 дні продажу (Влад 30.11 «В, але лише 3 дні»: продаж з 30.11 07:21 UTC → до 03.12 07:21 UTC); далі — лише кнопка над боєм.
const EG_POP_TO=Date.UTC(2026,11,3,7,21);var egShown=0,egT=0;
const egItem=()=>((shopData&&shopData.items)||[]).find(x=>x.k==='egg_leg')||null;
const egOn=()=>{const it=egItem();return !!(it&&it.stock&&it.stock.left>0&&it.left!==0)}; // є в продажі й гравець ще не купив
function egLoad(){clearTimeout(egT);if(document.hidden){egT=setTimeout(egLoad,6e4);return}
 api('shopInfo',{ton:1}).then(r=>{shopData=r.out;dirty.shop=1}).catch(()=>{}).finally(()=>{egPaint();egAuto(0);egT=setTimeout(egLoad,egOn()?9e5:18e5)})}
function egPaint(){const b=$('egOf');if(!b)return;const on=egOn()&&Date.now()<EG_POP_TO; // 11.12 (Влад): над боєм — лише перші 3 дні продажу, далі яйце лише в магазині
 b.style.display=on?'':'none';if(!on)return;
 const n=[$('nbOf'),$('mpOf')].filter(x=>x&&x.style.display!=='none').length;b.style.right=(6+60*n)+'px'; // ліворуч від пакета новачка й стежки
 const st=egItem().stock,c=$('egOfC');c.textContent=st.left+'/'+st.cap;c.classList.toggle('low',st.left<=10)}
function egAuto(n){if(egShown||!egOn()||Date.now()>=EG_POP_TO)return;
 if(tutCur||$('boot')||$('modal').classList.contains('show')){if(n<60)setTimeout(()=>egAuto(n+1),5000);return} // не поверх навчання й інших вікон
 egShown=1;egOpen()}
function egOpen(){const it=egItem();if(!it)return;haptic('medium');const st=it.stock||{cap:50,left:0},out=st.left<=0,mine=it.left===0,pct=Math.max(0,Math.min(100,Math.round(st.left/st.cap*100))),
 tile=(ic,v,t)=>`<div class="nbt"><span class="nbti">${ic}</span><b>${v}</b><small>${t}</small></div>`,bal=((shopData&&shopData.bal)||0)>=it.usd;
 modal(`<div class="nbw egw"><div class="nbart"><img src="assets/offer/egg_leg.webp?v=1" alt=""><i class="nbglow"></i>
   <div class="nbcap"><span class="nbtag egtag">👑 ${T('mp_tag_new')}</span><h3 class="nbh">${T('egg_pop_t')}</h3><span class="nbdays">${T('egg_tag',{m:st.cap})}</span></div></div>
  <div class="nbpr"><div class="nbprice"><b>$${it.usd.toFixed(2)}</b></div><div class="nbcd egleftb"><small>${T('egg_pop_left')}</small><b>${out?T('egg_sold'):st.left+' / '+st.cap}</b><div class="egbar"><i style="width:${pct}%"></i></div></div></div>
  <p class="egd">${T('shop_d_egg_leg')}</p>
  <div class="nbg g3">${tile('⏳',T('egg_48'),T('egg_pop_h'))}${tile('❔','?',T('egg_pop_who'))}${tile('👤','∞',T('egg_pop_one'))}</div>
  ${mine?`<p class="hint"><b>${T(eggHave()?'egg_mine':'egg_got')}</b></p>`:out?`<p class="hint"><b>${T('egg_sold_h')}</b></p>`:`<div class="nbbuy"><button class="btn pri nbmain" data-egm="usdt">💵 ${it.usd.toFixed(2)} USDT · ${T('egg_pop_buy')}</button>
   <div class="nbpay"><button class="btn" data-egm="stars">⭐ ${it.stars}</button>${it.gram?`<button class="btn" data-egm="gram">💎 GRAM</button>`:''}<button class="btn" data-egm="other">🪙 ${T('nb_other')}</button></div>${bal?`<button class="btn shbalb" data-egm="bal" style="width:100%;margin-top:6px">💰 ${T('shop_bal_btn',{x:it.usd.toFixed(2)})}</button>`:''}<button class="btn shoth mpsee" data-egm="see">🛒 ${T('egg_pop_shop')} ›</button></div>`}
  <p class="nbonce">${T('egg_pop_note',{m:st.cap})}</p></div>`,null,null,()=>{
  document.querySelectorAll('#mbox [data-egm]').forEach(b=>b.onclick=()=>{const m=b.dataset.egm;queue.shift();showModal();
   if(m==='see'){ssub='deal';dirty.shop=1;document.querySelector(tabBtn('shop')).click();return}
   if(m==='other'){shopOther('egg_leg');return}
   if(m==='bal'){shopBal('egg_leg');return}
   shopBuy('egg_leg',m)})},'egg_leg')}
setInterval(egPaint,1e3);
// 11.12 (Влад: «додай також це на головний екран бою з таймером»): пакети вихованців — плашка з таймером над боєм (як пакет новачка, Місячна, яйце); тап — «Вигідне» в магазині. Ховається після кінця акції (view.pkOff) або коли куплено обидва (shopData)
const pkCd=l=>{const d=Math.floor(l/864e5);return d>0?T('pk_dh',{d,h:Math.floor(l%864e5/36e5)}):sbHms(l)};
function pkPaint(){const b=$('pkOf');if(!b)return;const l=(V&&V.pkOff||0)-Date.now(),its=shopData&&shopData.items?shopData.items.filter(x=>PET_PK[x.k]):[],all=its.length>0&&its.every(x=>x.left===0),on=l>0&&!all;
 b.style.display=on?'':'none';if(!on)return;const n=[$('nbOf'),$('mpOf'),$('egOf')].filter(x=>x&&x.style.display!=='none').length;b.style.right=(6+60*n)+'px';b.title=T('pk_of_t');$('pkOfC').textContent=pkCd(l)}
setInterval(pkPaint,1e3);
// 11.12 (Влад: скрін — пакет і яйце закрили «›», «заважають гравцю перейти на наступний етап»): праворуч від «›» вміщається одна плашка — показуємо одну, решту по черзі кожні 4 с
const OF_IDS=['nbOf','mpOf','pkOf','egOf'];let ofI=0,ofN=0,ofCur=null;
function ofRot(){const A=OF_IDS.map(i=>$(i)).filter(Boolean),L=A.filter(b=>b.style.display!=='none');if(!L.length){ofCur=null;return}if(++ofN>=4){ofN=0;ofI++}
 const cur=L[ofI%L.length];for(const b of A)b.classList.toggle('ofhide',b!==cur);if(cur!==ofCur){if(ofCur){cur.classList.remove('ofin');void cur.offsetWidth;cur.classList.add('ofin')}ofCur=cur}}
setInterval(ofRot,1e3);if($('pkOf'))$('pkOf').onclick=()=>{haptic('light');ssub='deal';dirty.shop=1;const t=document.querySelector('.tabs button[data-t="shop"]');if(t)t.click();else{tab='shop';flush()}};if($('egOf'))$('egOf').onclick=egOpen;setTimeout(egLoad,5000);window.__egOpen=egOpen;window.__egSt=()=>({shown:egShown,tut:!!tutCur,on:egOn()}); // __egOpen, __egSt — для тестів

document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{const g=b.dataset.t;tab=lastSub[g]||g;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('act',x===b));showPane()});
$('hs').onclick=()=>document.querySelector(tabBtn('bag')).click();$('lvlw').onclick=()=>{haptic('light');openTab('prof')};if($('xpBst'))$('xpBst').onclick=e=>{e.stopPropagation();xpbOpen()}; // 23.11: рівень — Профіль · Вивід · Журнал; фігурка — Сумка // рівень і фігурка героя відкривають вікно героя (Сумка й усе про героя)
$('prev').onclick=()=>{if(B.rep)return;if(G.stage>1)act('stage',{s:G.stage-1},()=>{B.m=null;B.resp=0.1})};
$('next').onclick=()=>{if(B.rep)return;if(G.stage<G.maxStage)act('stage',{s:G.stage+1},()=>{B.m=null;B.resp=0.1})};
$('bossBtn').onclick=()=>{if(G.kills>=WAVES&&!B.rep){
 if(busy)return;busy=true;renderBoss();
 api('boss').then(r=>startReplay(r.out)).catch(e=>toast(errT(e))).finally(()=>{busy=false;renderBoss();paintArena()})}};
$('autoBtn').onclick=()=>act('settings',{autoBoss:!G.autoBoss});

let lt=performance.now();
setInterval(()=>{const n=performance.now();let dt=Math.min(1,(n-lt)/1000);lt=n;
 while(dt>0){const s=Math.min(dt,0.1);tick(s);dt-=s}
 if(G){renderTop();if(dirty[tab])flush()}},100);
setInterval(sync,SYNC_MS);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){lt=performance.now();sync()}});
window.__G=()=>G;window.__B=B;window.__TW={api,chatApi,T,REGIONS,IMG,mobHp,mobAtk,fmt,sync,lang:()=>LANG,RIC,rTile,modal,toast}; /* 20.12: Башня босів (src/twr.js, стенд) */
(function(){const ok=()=>{try{scOn();dirty.clan=1;flush()}catch(e){}},go=r=>{const s=document.createElement('script');s.src='src/zvfx.js?v=5'+(r?'&r=1':'');s.async=true;s.onload=ok;if(!r)s.onerror=()=>setTimeout(()=>go(1),3000);document.head.appendChild(s)};go(0)})(); // 24.12 (Влад): Звіролов — модуль і тексти
start();
})();
