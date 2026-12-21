// Башня босів (20.12, стенд): бій одного учасника загону з босом поверху — той самий код у клієнті (src/twsim.js, без «export») і на сервері.
// Без автоудару: герой б'є лише коли гравець тисне «Удар» (раз на 1 с, як у фармі). Сервер переграє натискання з тим самим зерном —
// шкоду рахує сервер, клієнт лише показує. Загін перемагає, якщо сума шкоди учасників ≥ ХП боса.
const TWS = {
  lim: 60, dt: 0.1, hit: 1, en0: 100, enR: 0.8, regen: 0.02,
  cost: { mv: [25, 8], pet: [15, 10], heal: [20, 12], blk: [8, 4] }, // [Запал, перезарядка с]
  mvK: 6, petK: 2, petT: 5, healK: 0.18, blkT: 1.6, blkK: 0.3,
  b0: 0.6, bEvery: 1.4, // бос б'є як бос етапу: перший удар 0,6 с, далі раз на 1,4 с
  wind: { every: 6, warn: 1.5, k: 3 }, shield: { first: 15, every: 15, len: 8, k: 0.2 }, poison: { first: 8, every: 9, len: 6, k: 0.12 }, rage: { t: 40, k: 1.5 },
  biteEvery: 5, stompEvery: 4, stompStun: 0.5, // 20.12 20:56 (Влад «збалансуй вплив улюбленців»): уміння вихованців як у бою з босом етапу
};
function twRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const twTaken = (atk, def) => atk * atk / (atk + Math.max(0, def));
// P: { atk, crit, cd, bd, hp, def, bite, stomp, red, dodge, rebirth, batk, n, mech: … } — bite/stomp/red/dodge/rebirth і крит — бафи вихованців усього загону (tower.ts twBuf); ["wind","shield","poison","rage"] }; n — скільки в загоні: звичайні удари бос ділить між усіма (кожного б'є в n разів рідше), Замах б'є всіх; inp: [[t, "h"|"mv"|"pet"|"heal"|"blk"], ...] за часом;
// T — до якої секунди переграти (клієнт — «зараз», сервер — до кінця). Повертає стан на момент T і події для показу.
function twSim(P, inp, seed, T) {
  const C = TWS, R = twRng(seed), has = (k) => P.mech.indexOf(k) >= 0;
  const S = { t: 0, hp: P.hp, en: C.en0, rd: { mv: C.cost.mv[1], pet: C.cost.pet[1], heal: 0, blk: 0 }, reb: 0 /* 20.12 критики: на старті «Удар по велетню» й вихованець перезаряджаються — без залпу ×12 за перший тік */, hitAt: -9, hits: 0, dmg: 0, dead: false, pet: -9, blk: -9,
    sh: 0, shT: C.shield.first, po: 0, poT: C.poison.first, w: 0, wT: C.wind.every, bT: C.b0, ev: [] };
  const steps = Math.round(Math.min(T, C.lim) / C.dt + 1e-6);
  let i = 0;
  const heroHit = (k) => { const cr = k === 1 && R() * 100 < P.crit; let d = P.atk * (0.92 + 0.16 * R()) * (cr ? P.cd : k) * P.bd * (S.t < S.pet ? C.petK : 1); if (S.sh > 0) d *= C.shield.k; S.dmg += d; return [d, cr]; };
  const hurt = (d) => { if (S.t < S.blk) d *= C.blkK; d *= 1 - (P.red || 0); /* Кам'яна шкіра Голема в загоні */ S.hp -= d; if (S.hp <= 0 && P.rebirth && !S.reb) { S.reb = 1; S.hp = P.hp * Math.min(100, P.rebirth) / 100; S.ev.push([S.t, "reb", S.hp]); } /* Відродження Фенікса — раз за бій */ if (S.hp <= 0) { S.hp = 0; S.dead = true; S.ev.push([S.t, "dead", 0]); } return d; };
  for (let st = 1; st <= steps && !S.dead; st++) {
    const t = Math.round(st * C.dt * 10) / 10; S.t = t;
    S.en = Math.min(C.en0, S.en + C.dt * C.enR);
    while (i < inp.length && inp[i][0] <= t + 1e-6) {
      const k = inp[i][1]; i++;
      if (k === "h") {
        if (t - S.hitAt < C.hit - 1e-6) continue;
        S.hitAt = t; S.hits++;
        const [d, cr] = heroHit(1); S.ev.push([t, cr ? "cr" : "h", d]);
        if (P.bite && S.hits % C.biteEvery === 0) { const b = P.atk * P.bite / 100 * (S.sh > 0 ? C.shield.k : 1); S.dmg += b; S.ev.push([t, "bite", b]); }
        if (P.stomp && S.hits % C.stompEvery === 0) { const b = P.atk * P.stomp / 100 * (S.sh > 0 ? C.shield.k : 1); S.dmg += b; S.bT += C.stompStun; S.ev.push([t, "stomp", b]); } // Тупіт Циклопеняти: шкода й бос б'є на 0,5 с пізніше
        S.hp = Math.min(P.hp, S.hp + P.hp * C.regen);
        continue;
      }
      const c = C.cost[k]; if (!c || S.rd[k] > t + 1e-6 || S.en < c[0]) continue;
      S.en -= c[0]; S.rd[k] = t + c[1];
      if (k === "mv") { const br = S.sh > 0; S.sh = 0; const [d] = heroHit(C.mvK); S.ev.push([t, br ? "mvb" : "mv", d]); }
      else if (k === "pet") { S.pet = t + C.petT; S.ev.push([t, "pet", 0]); }
      else if (k === "heal") { S.hp = Math.min(P.hp, S.hp + P.hp * C.healK); S.po = 0; S.ev.push([t, "heal", P.hp * C.healK]); }
      else if (k === "blk") { S.blk = t + C.blkT; S.ev.push([t, "blk", 0]); }
    }
    const rage = has("rage") && t >= C.rage.t ? C.rage.k : 1;
    S.bT -= C.dt;
    if (S.bT <= 1e-6) { S.bT += C.bEvery * (P.n || 1); const v = 0.9 + 0.2 * R(); // звичайний удар боса: Ухилення Привида — шанс
      if (P.dodge && R() * 100 < Math.min(90, P.dodge)) S.ev.push([t, "dodge", 0]); else { const d = hurt(twTaken(P.batk, P.def) * v * rage); S.ev.push([t, "b", d]); } }
    if (!S.dead && has("wind")) {
      if (S.w > 0) { S.w -= C.dt; if (S.w <= 1e-6) { S.w = 0; S.wT = C.wind.every; const d = hurt(twTaken(P.batk, P.def) * C.wind.k * rage); S.ev.push([t, "wh", d]); } }
      else { S.wT -= C.dt; if (S.wT <= 1e-6) { S.w = C.wind.warn; S.ev.push([t, "ww", 0]); } }
    }
    if (has("shield")) {
      if (S.sh > 0) { S.sh -= C.dt; if (S.sh <= 1e-6) { S.sh = 0; S.shT = C.shield.every; } }
      else { S.shT -= C.dt; if (S.shT <= 1e-6) { S.sh = C.shield.len; S.shT = C.shield.every; S.ev.push([t, "sh", 0]); } }
    }
    if (!S.dead && has("poison")) {
      S.poT -= C.dt; if (S.poT <= 1e-6) { S.poT = C.poison.every; S.po = C.poison.len; S.ev.push([t, "po", 0]); }
      if (S.po > 0) { S.po -= C.dt; hurt(twTaken(P.batk, P.def) * C.poison.k * C.dt); }
    }
  }
  return S;
}
