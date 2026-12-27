"use strict";
/* ---------- Ewige Nacht: Horden, Räuber, Armee, Upgrades, Power-ups ---------- */
const pow = k => S.pow?.[k] || 0;
const meilen = () => S.meilen || 0;

/* ----- Upgrades ohne Ende ----- */
const UP_REITER = {wirtschaft:"💰 Wirtschaft", volk:"🧑 Volk", kampf:"⚔️ Kampf", feuer:"🔥 Feuer"};
const neuUp = (k, reiter_, name, bild, hilfe, kosten_, max = 999) => UPGRADES[k] = {ort:"zentrale", reiter:reiter_, name, bild, hilfe, k:kosten_, max};
delete UPGRADES.fackeln;
for (const [k, r] of Object.entries({aexte:"wirtschaft", hacken:"wirtschaft", sensen:"wirtschaft", koerbe:"wirtschaft", stiefel:"volk", waffen:"kampf", drill:"kampf", glut:"feuer", flamme:"feuer"})) Object.assign(UPGRADES[k], {reiter:r, max:999});
neuUp("e_holz", "wirtschaft", "Holzertrag", "🪵", "+25 % Holz", {holz:40, gold:5});
neuUp("e_essen", "wirtschaft", "Ernteertrag", "🍞", "+25 % Essen", {essen:40, gold:5});
neuUp("e_stein", "wirtschaft", "Steinertrag", "🪨", "+25 % Stein", {stein:30, gold:8});
neuUp("e_gold", "wirtschaft", "Goldertrag", "🪙", "+25 % Gold", {gold:25});
neuUp("werke", "wirtschaft", "Werkstätten", "🏭", "+20 % aus Betrieben", {holz:60, stein:40});
neuUp("steuer", "wirtschaft", "Steuern", "👑", "+2 Gold alle 10 s", {essen:80, gold:15});
neuUp("bautempo", "volk", "Baumeister", "🔨", "+25 % Bautempo", {holz:40, stein:20});
neuUp("lehre", "volk", "Lehre", "🎓", "Ausbildung 20 % schneller", {essen:60, gold:5});
neuUp("betten", "volk", "Enge Betten", "🛏️", "+4 Schlafplätze", {holz:50, essen:30});
neuUp("zaeh", "volk", "Zähigkeit", "❤️", "+15 % Leben", {essen:60, gold:10});
neuUp("heldkraft", "kampf", "Heldenkraft", "⭐", "Held +25 % Schaden", {gold:20, xp:8});
neuUp("heldleben", "kampf", "Heldenherz", "💖", "Held +80 Leben", {essen:60, xp:8});
neuUp("s_schaden", "kampf", "Klingen", "🗡️", "Armee +15 % Schaden", {holz:30, gold:25});
neuUp("s_leben", "kampf", "Rüstungen", "🛡️", "Armee +15 % Leben", {stein:40, gold:20});
neuUp("heer", "kampf", "Heerlager", "⛺", "+3 Soldaten", {holz:80, essen:80, gold:20});
neuUp("tuerme", "kampf", "Turmgeschosse", "🏹", "Türme +25 % Schaden", {stein:50, gold:15});
neuUp("mauern", "kampf", "Festes Mauerwerk", "🧱", "+30 % Leben für Mauern und Häuser", {stein:60});
neuUp("beute", "kampf", "Beutezug", "💰", "+25 % Gold je Gegner", {gold:30, xp:5});
neuUp("licht", "feuer", "Feuerschein", "🔆", "Licht reicht 1 Feld weiter", {holz:80, stein:40}, 10);
const ertrag = k => (hatWunder("steinkreis") ? 1.2 : 1) * (1 + .15 * beuteZahl("krone")) * (1 + .08 * bonus("ertrag")) * (1 + .25 * stufeVon("e_" + k)) * (1 + .3 * pow("ernte")) * (meilen() >= 4 ? 1.5 : 1);
const haltbar = () => (1 + .3 * stufeVon("mauern")) * (1 + .5 * pow("ziegel"));
const volkLeben = () => (1 + .15 * stufeVon("zaeh")) * (1 + .25 * pow("zaeh"));
const kraft = () => (1 + .25 * pow("scharf")) * (meilen() >= 6 ? 1 + .1 * (meilen() - 5) : 1);

/* ----- Licht: jedes Gebäude macht Land nutzbar ----- */
const HELL = new Uint8Array(N * N), RANDHELL = new Uint8Array(N * N);
let LICHTER = [], lichtUhr = 0;
const lichtWeite = d => d.art === "leuchtfeuer" ? d.an ? 9 : 0 : d.art === "feuerschale" ? 3.5 : MAUERLEBEN[d.art] ? 2 : d.art === "bau" ? 3 : GEBAEUDE.includes(d.art) && !ORTE.includes(d.art) ? 5 : 0;
function lichtNeu() {
  HELL.fill(0); RANDHELL.fill(0); LICHTER = [];
  for (const d of S.dinge) {
    const r = lichtWeite(d); if (!r) continue;
    const [x, y] = mitte(d); LICHTER.push({x, y, r});
    for (let j = Math.max(0, Math.floor(y - r - 4)); j <= Math.min(N - 1, y + r + 4); j++)
      for (let i = Math.max(0, Math.floor(x - r - 4)); i <= Math.min(N - 1, x + r + 4); i++) { const e = Math.hypot(i - x, j - y); if (e <= r) HELL[j * N + i] = 1; if (e <= r + 4) RANDHELL[j * N + i] = 1; }
  }
}
const hellBei = (x, y) => HELL[Math.round(y) * N + Math.round(x)] === 1;

/* ----- Wege der Gegner: um Häuser herum, sonst hindurchschlagen ----- */
const FLUSS = new Float32Array(N * N);
let flussUhr = 0;
const hindernis = d => !!d && (MAUERLEBEN[d.art] !== undefined || GEBAEUDE.includes(d.art) || d.art === "bau" && GEBAEUDE.includes(d.was));
const feldKosten = d => !d ? 1 : ORTE.includes(d.art) ? 1e9 : hindernis(d) ? (d.art === "bau" ? 1 : MAUERLEBEN[d.art] !== undefined ? 16 : 30) : d.art === "wasser" ? 9 : ["baum","apfel","fels","gold"].includes(d.art) ? 3 : 1;
function flussNeu() {
  FLUSS.fill(1e9); FLUSS[MITTE * N + MITTE] = 0;
  const offen = [{x:MITTE, y:MITTE, f:0}];
  while (offen.length) {
    const a = raus(offen); if (a.f > FLUSS[a.y * N + a.x]) continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const x = a.x + dx, y = a.y + dy;
      if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1 || Math.abs(x - MITTE) > 55 || Math.abs(y - MITTE) > 55) continue;
      const g_ = a.f + feldKosten(dingBei(x, y));
      if (g_ < FLUSS[y * N + x]) { FLUSS[y * N + x] = g_; rein(offen, {x, y, f:g_}); }
    }
  }
}
function freieSicht(x, y, zx, zy) {
  const e = Math.hypot(zx - x, zy - y);
  for (let s = .5; s < e - .4; s += .5) if (hindernis(dingBei(Math.round(x + (zx - x) * s / e), Math.round(y + (zy - y) * s / e)))) return false;
  return true;
}
// Ein Schritt Richtung Ziel. Steht ein Haus oder eine Mauer im Weg, wird darauf eingeschlagen.
function laufeFeind(m, zx, zy, v, dt) {
  let ux = zx, uy = zy;
  const fliegt = ART[m.art].flug;
  if (!fliegt && !freieSicht(m.x, m.y, zx, zy)) {
    const rx = Math.round(m.x), ry = Math.round(m.y);
    let best = FLUSS[ry * N + rx] ?? 1e9, wahl_ = null;
    for (const [dx, dy] of NACHBARN) {
      const x = rx + dx, y = ry + dy; if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
      if (dx && dy && (hindernis(dingBei(rx + dx, ry)) || hindernis(dingBei(rx, ry + dy)))) continue;
      if (FLUSS[y * N + x] < best) { best = FLUSS[y * N + x]; wahl_ = [x, y]; }
    }
    if (wahl_) [ux, uy] = wahl_;
  }
  const e = Math.hypot(ux - m.x, uy - m.y) || 1, nx = m.x + (ux - m.x) / e * v * dt, ny = m.y + (uy - m.y) / e * v * dt;
  if (Math.abs((ux - m.x) - (uy - m.y)) > .1) m.blick = ux - m.x - (uy - m.y) > 0 ? 1 : -1;
  let d = dingBei(Math.round(nx), Math.round(ny));
  const ax = Math.round(m.x), ay = Math.round(m.y), bx = Math.round(nx), by = Math.round(ny);
  if (!fliegt && ax !== bx && ay !== by && !(hindernis(d) && d.art !== "bau")) { const e1 = dingBei(bx, ay), e2 = dingBei(ax, by); d = hindernis(e1) ? e1 : hindernis(e2) ? e2 : d; }
  if (!fliegt && hindernis(d) && d.art !== "bau") {
    if (d === dingBei(Math.round(m.x), Math.round(m.y))) { m.x = nx; m.y = ny; return; }     // steckt schon drin: heraus
    if (!ORTE.includes(d.art)) return greifeBau(m, d, dt);
    return;
  }
  m.x = nx; m.y = ny;
}
const bauLeben = d => Math.round((MAUERLEBEN[d.art] ?? (d.art === "huette" ? 60 + 40 * d.stufe : 140)) * haltbar());
function greifeBau(m, d, dt) {
  if ((m.schlag -= dt) > 0) return;
  const a = ART[m.art]; m.schlag = a.takt; m.stoss = .3;
  d.leben = (d.leben ?? bauLeben(d)) - a.schaden * (m.kraft || 1) * (a.riese || m.boss ? 2 : a.brecher || 1) * .5;
  if (sanft() && MAUERLEBEN[d.art] === undefined) d.leben = Math.max(1, d.leben);
  effekt({art:"splitter", x:d.x, y:d.y, was:"fels"}); ton("treffer");
  if (pow("dornen") && MAUERLEBEN[d.art] !== undefined) triff(m, 2 * pow("dornen") * kraft(), {x:d.x, y:d.y});
  if (d.leben > 0) return;
  effekt({art:"staub", x:d.x, y:d.y, g:1.3}); delete d.leben;
  if (MAUERLEBEN[d.art] !== undefined) { nimm(d); melde("💥 Eure Mauer ist durchbrochen!"); }
  else { melde(`💥 ${BAUTEN[d.art].name} wurde zerstört! Jemand baut neu.`); raeume(d); Object.assign(d, {was:d.art, art:"bau", fort:0, material:false}); holeBauer(d.x, d.y); }
  ton("tod"); flussUhr = 0; sichern();
}
// Wer in einem Gebäude arbeitet, wird frei, wenn es verschwindet.
function raeume(d) { for (const l of S.leute) if (l.stelle === stelleVon(d)) { l.stelle = null; l.beruf = null; l.tun = null; } }

/* ----- Abreißen ----- */
let abrissWahl = null;
const abrissWert = d => { const b = d.art === "huette" ? BAUTEN.huette : BAUTEN[d.art === "bau" ? d.was : d.art]; return {holz:Math.floor((b.holz || 0) / 2), stein:Math.floor((b.stein || 0) / 2), gold:Math.floor((b.gold || 0) / 2)}; };
function reisseAb(d) {
  if (abrissWahl !== d) { abrissWahl = d; return; }
  abrissWahl = null;
  const w = abrissWert(d); S.holz += w.holz; S.stein += w.stein; S.gold += w.gold;
  raeume(d);
  if (d.art === "stall") S.tiere = S.tiere.filter(t_ => !imStall(d).includes(t_));
  if (d.inhalt) for (const [k, n] of Object.entries(d.inhalt)) S[k] += n;
  nimm(d); LEUCHTEN = S.dinge.filter(o => o.art === "leuchtfeuer" && o.an);
  effekt({art:"staub", x:d.x + .5, y:d.y + .5, g:1.4}); ton("abriss"); melde("Abgerissen." + (preis(w) ? " Zurück: " + preis(w) : "")); schliesseBlaetter(); sichern();
}

/* ----- Niemand bleibt stecken ----- */
let steckUhr = 0;
function befreie(l) {
  const x = Math.round(l.x), y = Math.round(l.y), offen = erreichbarVomLager();
  const gut = (a, b) => a >= 0 && b >= 0 && a < N && b < N && !!offen[feldNr(a, b)];
  if (x === MITTE && y === MITTE || gut(x, y)) return;
  for (let r = 1; r < 14; r++) for (let i = -r; i <= r; i++) for (const [a, b] of [[x + i, y - r], [x + i, y + r], [x - r, y + i], [x + r, y + i]]) if (gut(a, b)) {
    l.x = a; l.y = b; l.weg = null; if (l.tun) l.tun.weg = null; if (l.heim) l.heim = null; return;
  }
}

/* ----- Tag, Nacht und Horden ----- */
const welle = () => S.w ||= {nr:0, in:tagDauer(), aktiv:null};
const imAlarm = () => !!S?.w?.aktiv;
let BOSSE = ["F","L","U","J","P","I","K","Y","W","Z"];
// Stützpunkte: [Welle, Gegner]
const KURVE = [[1,15],[3,35],[6,100],[9,220],[12,450],[15,800],[18,1300],[22,2200],[25,3000]];
function gegnerZahl(w) {
  if (sanft()) return Math.min(150, Math.round(3 + 2.5 * w + .12 * w * w));
  if (w > 25) return Math.round(3000 * 1.15 ** (w - 25));
  for (let i = 1; i < KURVE.length; i++) if (w <= KURVE[i][0]) { const [a, b] = [KURVE[i - 1], KURVE[i]]; return Math.round(a[1] + (b[1] - a[1]) * (w - a[0]) / (b[0] - a[0])); }
  return 15;
}
const staerke = stufe => (1 + (sanft() ? .04 : .09) * (stufe - 1)) * (sanft() ? 1 : 1.07 ** Math.max(0, stufe - 13) * 1.08 ** Math.max(0, stufe - 19) * 1.07 ** Math.max(0, stufe - 22)) * (stufe > 25 ? 1.08 ** (stufe - 25) : 1);
function starteWelle(boss) {
  const w = welle(); if (S.start || S.ende || boss && w.aktiv?.boss) return;
  const alt = w.aktiv;
  if (!boss) w.nr++;
  const stufe = boss ? meilen() + 1 : w.nr, zahl = boss ? Math.round((12 + 10 * stufe) * (sanft() ? .5 : 1)) : gegnerZahl(w.nr);
  const n = zahl + (alt?.rest || 0);
  w.aktiv = {boss:boss ? stufe : 0, rest:n, gesamt:n, stufe:Math.max(1, boss ? Math.max(w.nr, 3 * stufe - 2) : w.nr), zeit:0, uhr:0};
  S.themaNacht = -1; waehleThema(w.aktiv.stufe);
  const st = S.stat ||= {wellen:0, besiegt:0, groesste:0, leute:0}; st.groesste = Math.max(st.groesste, n);
  if (boss) {
    const k = BOSSE[(stufe - 1) % BOSSE.length], m = rufeGegner(k, Math.random() * 6.283, w.aktiv.stufe);
    Object.assign(m, {boss:stufe, max:Math.round((ART[k].riese ? 55 : 45) * (1 + .9 * (stufe - 1)) * (sanft() ? .6 : 1)), kraft:1 + .2 * stufe, mass:ART[k].riese ? 1.25 : 1.8}); m.leben = m.max;
    melde(`👹 BOSSWELLE ${stufe}: ${ART[k].name}!`);
  } else melde(`🌙 Nacht ${w.nr}: ${n} Gegner von allen Seiten!`);
  ton("horn"); sichern();
}
// Gegner kommen immer von außerhalb der Stadt, auch außerhalb aller Mauern.
let stadtR = 10, stadtUhr = -1;
function stadtRadius() {
  if (Math.abs(S.zeit - stadtUhr) > 2) { stadtUhr = S.zeit; stadtR = radius(); for (const d of S.dinge) if (hindernis(d) && !ORTE.includes(d.art)) stadtR = Math.max(stadtR, Math.hypot(d.x - MITTE, d.y - MITTE) + 1); }
  return stadtR;
}
function randOrt(richtung) {
  const w = richtung + (Math.random() - .5) * .5;
  let x, y;
  for (let r = stadtRadius() + 3 + Math.random() * 3; r < 60; r += 1) { x = MITTE + Math.cos(w) * r; y = MITTE + Math.sin(w) * r; if (x < 3 || y < 3 || x > N - 4 || y > N - 4) break; const d = dingBei(Math.round(x), Math.round(y)); if (!d || !hindernis(d) && d.art !== "wasser") break; }
  return [Math.max(2, Math.min(N - 3, x)), Math.max(2, Math.min(N - 3, y))];
}
function rufeGegner(k, richtung, stufe) {
  const [x, y] = randOrt(richtung);
  const m = neuerFeind(k, x, y, {blick:1, kraft:1 + Math.min(2.5, .04 * (stufe - 1)) + (sanft() ? 0 : .1 * Math.max(0, stufe - 14) + .15 * Math.max(0, stufe - 19))});
  m.max = m.leben = Math.ceil(ART[k].leben * staerke(stufe)); MONSTER.push(m);
  if (!(S.kennt ||= []).includes(k)) { S.kennt.push(k); schreckKarte(k); }
  return m;
}
const maxLebend = () => sanft() ? 80 : 320;
function welleSchritt(dt) {
  const w = welle();
  if (!w.aktiv) {
    const vor = w.in; w.in -= dt;
    if (vor > 30 && w.in <= 30) { melde("🌆 Die Dämmerung kommt. Noch 30 Sekunden!"); ton("horn"); }
    if (w.in <= 0) starteWelle(false);
    return;
  }
  const a = w.aktiv; a.zeit += dt;
  if (a.rest > 0) {
    a.uhr += dt * Math.max(.8, a.gesamt / 60);
    let platz = maxLebend() - MONSTER.length;
    while (a.uhr >= 1 && a.rest > 0 && platz > 0) {
      const ri = Math.random() * 6.283; let k = S.thema[Math.floor(Math.random() * S.thema.length)];
      for (let i = 0; i < 2 && ART[k].wert >= 10; i++) k = S.thema[Math.floor(Math.random() * S.thema.length)];   // große Brocken sind seltener
      for (let i = Math.min(a.rest, platz, Math.ceil(a.uhr), 3); i > 0; i--) { rufeGegner(ART[k].riese ? "A" : k, ri, a.stufe); a.rest--; a.uhr--; platz--; }
    }
    a.uhr = Math.min(a.uhr, 3);
  }
  // Wer irgendwo hängt, kommt neu von außen.
  if ((a.haengt = (a.haengt || 0) + dt) > 8) {
    a.haengt = 0;
    for (const m of MONSTER) { if (!m.raub && !m.boss && m.stoss <= -8 && Math.hypot(m.x - (m.hx ?? 0), m.y - (m.hy ?? 0)) < .6) [m.x, m.y] = randOrt(Math.random() * 6.283); m.hx = m.x; m.hy = m.y; }
  }
  // Nachzügler dürfen die Nacht nicht endlos machen: die Morgendämmerung verbrennt sie.
  if (a.rest <= 0 && a.zeit > 240 && MONSTER.filter(m => !m.raub).length <= 15) {
    if (!a.daemmert) { a.daemmert = true; melde("🌅 Die Morgendämmerung verbrennt die letzten Gegner."); }
    for (const m of [...MONSTER]) if (!m.raub) { if (m.art !== "mutterschiff") triff(m, m.max * .05 * dt, {x:m.x, y:m.y}); else if (a.zeit > 480) MONSTER.splice(MONSTER.indexOf(m), 1); }
  }
  if (a.rest <= 0 && !MONSTER.some(m => !m.raub)) return endeWelle(true);
  if (sanft() && a.zeit > 150) return endeWelle(false);
}
function endeWelle(sieg) {
  const w = welle(), a = w.aktiv; w.aktiv = null; w.in = tagDauer();
  for (const m of MONSTER) if (!m.raub) effekt({art:"staub", x:m.x, y:m.y, g:.7});
  for (let i = MONSTER.length - 1; i >= 0; i--) if (!MONSTER[i].raub) MONSTER.splice(i, 1);
  if (!sieg) { melde("🌅 Die Horde zieht ab. Ein neuer Morgen."); sichern(); return; }
  S.wahlen = (S.wahlen || 0) + 1;
  if (a.boss) {
    S.meilen = meilen() + 1; S.gold += 100 * a.boss; S.xp += 20 * a.boss; S.legendaer = (S.legendaer || 0) + 1; melde(`🏆 Meilenstein ${S.meilen}: ${MEILENSTEINE[S.meilen] || "+10 % Schaden"}`);
  } else {
    S.stat.wellen++; const gold = 15 + 6 * w.nr; S.gold += gold; S.xp += 4 + w.nr; melde(`🌅 Nacht ${w.nr} überstanden! +${gold} Gold`);
  }
  ton("sieg"); sichern();
}
const MEILENSTEINE = [null, "Ritter in deiner Armee", "Katapulte in deiner Armee", "Deine Armee trifft 30 % härter", "Alle Erträge +50 %", "Drachenfeuer: Die Flamme brennt dreifach"];

/* ----- Armee ----- */
const SOLDAT = {
  schwert:{name:"Schwertkämpfer", bild:"⚔️", k:{essen:40, gold:10}, leben:110, schaden:3, takt:.9, reich:1.2, v:2, ab:0},
  bogen:{name:"Bogenschütze", bild:"🏹", k:{holz:40, essen:25, gold:8}, leben:70, schaden:2.2, takt:1.3, reich:6.5, v:1.9, ab:0},
  ritter:{name:"Ritter", bild:"🐎", k:{essen:90, gold:45}, leben:320, schaden:7, takt:1.1, reich:1.4, v:3, ab:1},
  katapult:{name:"Katapult", bild:"🪨", k:{holz:160, stein:90, gold:50}, leben:180, schaden:14, takt:4, reich:10, v:1.2, ab:2},
};
const armeeMax = () => 8 + (hatWunder("halle") ? 12 : 0) + 4 * Math.max(0, epoche() - 3) + 4 * (anzahl("elfenhain") + anzahl("zwergenhalle")) + 4 * anzahl("kaserne") + 2 * anzahl("wachhaus") + 3 * stufeVon("heer") + 6 * pow("heer");
const soldatLeben = u => Math.round(SOLDAT[u.typ].leben * (1 + .15 * stufeVon("s_leben")) * (1 + .25 * pow("zaeh")) * (1 + .6 * pow("titan")) * (1 + .15 * beuteZahl("panzer")));
const soldatKraft = () => (hatWunder("sternentor") ? 2 : 1) * (1 + .15 * beuteZahl("banner")) * (1 + .6 * pow("titan")) * (1 + .15 * stufeVon("s_schaden")) * (meilen() >= 3 ? 1.3 : 1) * kraft();
let armeeZiel = null, armeeBefehl = false, lichtArmee = 0;
function werbe(typ, n = 1) {
  const s = SOLDAT[typ]; S.armee ||= [];
  if (meilen() < s.ab) return melde(`${s.name} gibt es ab Meilenstein ${s.ab} (Bosswelle).`);
  let neu = 0;
  for (; neu < n && (s.nie || heerZahl() < armeeMax()) && reicht(s.k); neu++) {
    zahle(s.k);
    const u = {typ, x:MITTE + Math.random() * 3 - 1.5, y:MITTE + 2 + Math.random(), blick:1, schlag:0, nr:(S.armeeNr = (S.armeeNr || 0) + 1)};
    u.leben = soldatLeben(u); S.armee.push(u); befreie(u); effekt({art:"staub", x:u.x, y:u.y, g:.7});
  }
  if (!neu) return melde(heerZahl() >= armeeMax() ? "Deine Armee ist voll: Baue Kasernen oder kaufe Heerlager." : "Dafür fehlt noch " + preis(s.k));
  ton("horn"); melde(`${neu}× ${s.name} angeworben.`); sichern();
}
function armeeNach(x, y) { S.marsch = {x, y}; armeeBefehl = false; for (const u of S.armee || []) u.weg = null; melde("🚩 Deine Armee marschiert!"); ton("horn"); effekt({art:"lodern", x, y}); }
function armeeHeim() { delete S.marsch; armeeBefehl = false; for (const u of S.armee || []) u.weg = null; melde("🛡️ Deine Armee verteidigt das Feuer."); }
function armeeAngriff() {
  const ziele = (S.feinde || []).filter(f => f.art === "rlager" || f.art === "nest").sort((a, b) => Math.hypot(a.x - MITTE, a.y - MITTE) - Math.hypot(b.x - MITTE, b.y - MITTE));
  if (!ziele.length) return melde("Gerade gibt es kein Lager und kein Nest.");
  if (!(S.armee || []).length) return melde("Du hast noch keine Armee.");
  armeeNach(Math.round(ziele[0].x), Math.round(ziele[0].y) + 2); [kam.x, kam.y] = iso(ziele[0].x, ziele[0].y); klemme();
}
function armeeSchritt(dt) {
  const liste = S.armee || [], gegner = feinde();
  liste.forEach((u, i) => {
    const s = SOLDAT[u.typ];
    u.schlag -= dt; u.stoss = (u.stoss || 0) - dt;
    let z = null, nah = S.marsch ? 9 : 14;
    const basis_ = S.marsch || {x:MITTE, y:MITTE}, bereich = S.marsch ? 11 : radius() + (imAlarm() ? 10 : 4);     // nicht endlos hinterherlaufen
    for (const m of gegner) { const e = Math.hypot(m.x - u.x, m.y - u.y); if (e > s.reich && !m.raub && Math.hypot(m.x - basis_.x, m.y - basis_.y) > bereich) continue; if (e < Math.max(nah, s.reich)) { z = m; nah = e; } }
    if (!z) u.leben = Math.min(soldatLeben(u), u.leben + dt * 3);
    if (s.heilt) {   // Heilerinnen kümmern sich um die Verletzten statt zu kämpfen
      const wund = liste.filter(o => o !== u && o.leben < soldatLeben(o) - 5 && Math.hypot(o.x - u.x, o.y - u.y) < s.reich).sort((a, b) => a.leben / soldatLeben(a) - b.leben / soldatLeben(b))[0];
      if (wund && u.schlag <= 0) { u.schlag = s.takt; u.stoss = .3; wund.leben = Math.min(soldatLeben(wund), wund.leben + s.heilt * kraft()); effekt({art:"text", x:wund.x, y:wund.y, text:"+💚"}); }
      z = null; if (wund) return;
    }
    if (z && nah <= s.reich + (z.boss || ART[z.art].riese ? .8 : 0)) {
      u.weg = null; u.da = true; u.blick = z.x - u.x - (z.y - u.y) > 0 ? 1 : -1;
      if (u.schlag > 0) return;
      u.schlag = s.takt * .8 ** pow("schnell"); u.stoss = .3;
      if (s.reich > 3 && pow("doppel")) for (const m of gegner.filter(m => m !== z && Math.hypot(m.x - u.x, m.y - u.y) <= s.reich).slice(0, pow("doppel"))) { effekt({art:"pfeil", x:u.x, y:u.y, zx:m.x, zy:m.y}); triff(m, s.schaden * soldatKraft(), u); }
      const schaden = s.schaden * soldatKraft();
      if (s.strahl) { effekt({art:"laser", x:u.x, y:u.y, zx:z.x, zy:z.y, f:s.strahl}); ton("pfeil"); }
      else if (s.reich > 3) { effekt({art:"pfeil", x:u.x, y:u.y, zx:z.x, zy:z.y}); ton("pfeil"); }
      const flaeche = u.typ === "katapult" ? 2.2 : s.flaeche || (pow("wucht") && s.reich < 2 ? .7 * pow("wucht") : 0);
      if (flaeche) { effekt({art:"staub", x:z.x, y:z.y, g:flaeche / 1.6}); if (u.typ === "katapult" || u.typ === "kanone") ton("abriss"); for (const m of [...feinde()]) if (Math.hypot(m.x - z.x, m.y - z.y) < flaeche) triff(m, schaden, u); }
      else triff(z, schaden, u);
      return;
    }
    u.da = false;
    let tx, ty;
    if (z) { tx = z.x; ty = z.y; }
    else {
      const basis = S.marsch || {x:MITTE, y:MITTE}, ring = S.marsch ? .6 + Math.sqrt(i) * .7 : 4.2 + Math.floor(i / 14) * 1.3, w = i * (S.marsch ? 2.4 : 6.283 / 14);
      tx = basis.x + Math.cos(w) * ring; ty = basis.y + Math.sin(w) * ring;
    }
    const e = Math.hypot(tx - u.x, ty - u.y); if (e < .4) return;
    const v = s.v * (1 + .12 * pow("flink"));
    u.blick = tx - u.x - (ty - u.y) > 0 ? 1 : -1;
    if (e < 12 && freieSicht(u.x, u.y, tx, ty) && begehbar(Math.round(u.x + (tx - u.x) / e), Math.round(u.y + (ty - u.y) / e))) { u.weg = null; u.x += (tx - u.x) / e * v * dt; u.y += (ty - u.y) / e * v * dt; return; }
    // Um Hindernisse herum, in Etappen.
    const k = Math.min(1, 16 / e), ax = Math.round(u.x + (tx - u.x) * k), ay = Math.round(u.y + (ty - u.y) * k);
    if (u.sperre > 0) { u.sperre -= dt; return; }
    const r = reise(u, u, dt, v, ax, ay, 1);
    if (r === null) { u.sperre = 1; u.x += (tx - u.x) / e * v * dt * .5; u.y += (ty - u.y) / e * v * dt * .5; }
    else if (r === true) u.weg = null;
  });
  for (const u of liste) if (u.leben <= 0 && Math.random() < .25 * pow("wieder")) { u.leben = soldatLeben(u) / 2; effekt({art:"lodern", x:u.x, y:u.y}); }
  for (let i = liste.length - 1; i >= 0; i--) if (liste[i].leben <= 0) { effekt({art:"staub", x:liste[i].x, y:liste[i].y, g:1}); ton("tod"); liste.splice(i, 1); }
}
const soldatBei = (px, py) => (S.armee || []).some(u => { const [a, b] = schirm(u.x, u.y); return Math.hypot(a - px, b - 26 * kam.z - py) < Math.max(30, 30 * kam.z); });

/* ----- Räuber ----- */
Object.assign(ART, {
  raeuber:{name:"Räuber", leben:8, schaden:8, v:1.5, takt:1.3, wert:4},
  rschuetze:{name:"Räuberschütze", leben:6, schaden:7, v:1.3, takt:2.2, wert:4, weit:5},
  rlager:{name:"Räuberlager", leben:90, schaden:0, v:0, takt:9, wert:40},
});
function neuesLager() {
  S.feinde ||= [];
  for (let i = 0; i < 300; i++) {
    const w = Math.random() * 6.283, r = 24 + Math.random() * 24, x = Math.round(MITTE + Math.cos(w) * r), y = Math.round(MITTE + Math.sin(w) * r);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || hellBei(x, y) || S.feinde.some(f => f.art === "rlager" && Math.hypot(f.x - x, f.y - y) < 18)) continue;
    if (S.dinge.some(d => (hindernis(d) || ORTE.includes(d.art) || d.art === "wasser") && Math.hypot(d.x - x, d.y - y) < 4)) continue;
    for (const d of S.dinge.filter(d => Math.hypot(d.x - x, d.y - y) <= 2.6)) nimm(d);
    const nr_ = x * 1000 + y, stark = 1 + meilen() * .6 + welle().nr * .08;
    const lager = neuerFeind("rlager", x, y, {hx:x, hy:y, lager:nr_}); lager.max = lager.leben = Math.round(90 * stark); S.feinde.push(lager);
    for (let k = 0; k < 4; k++) { const hx = x + Math.cos(k * 1.6) * 2, hy = y + Math.sin(k * 1.6) * 2; S.feinde.push(neuerFeind(k === 3 ? "rschuetze" : "raeuber", hx, hy, {hx, hy, lagerVon:nr_})); }
    return true;
  }
  return false;
}
function lagerGefallen(z) {
  const gold = 80 + 30 * meilen(); S.gold += gold; S.holz += 80; S.essen += 80; S.stein += 40; S.xp += 15; S.lagerWeg = (S.lagerWeg || 0) + 1;
  melde(`🏴 Räuberlager zerstört! +${gold} Gold und volle Säcke.`); ton("sieg");
  if (S.lagerWeg % 2 === 0) S.wahlen = (S.wahlen || 0) + 1;
  S.lagerUhr = 160; sichern();
}
function raeuberSchritt(dt) {
  if ((S.lagerUhr = (S.lagerUhr ?? 2) - dt) <= 0) { S.lagerUhr = 160; if ((S.feinde || []).filter(f => f.art === "rlager").length < 3) { neuesLager(); if (!S.lagerDa) { S.lagerDa = true; neuesLager(); neuesLager(); } } }
  const lager = (S.feinde || []).filter(f => f.art === "rlager");
  if (lager.length && (S.raubUhr = (S.raubUhr ?? 260) - dt) <= 0) {
    S.raubUhr = 90 + Math.random() * 60;
    const l = lager[Math.floor(Math.random() * lager.length)], n = 2 + meilen() + Math.min(6, Math.floor(welle().nr / 3));
    for (let i = 0; i < n; i++) { const m = neuerFeind(i % 4 === 3 ? "rschuetze" : "raeuber", l.x + Math.random() * 2 - 1, l.y + 1.5, {raub:true, blick:1, beute:0}); MONSTER.push(m); }
    melde(`🏴 ${n} Räuber sind unterwegs zu euch!`); ton("horn");
  }
}

/* ----- Alle Gegner in Bewegung ----- */
function ziele(m, weite) {
  let ziel = null, nah = weite;
  for (const l of S.leute) if (!drinnen(l) && !l.tot && (m.raub || S.glut <= 0 || l.beruf === "wache" || l.held || Math.hypot(l.x - MITTE, l.y - MITTE) > 3.6)) { const e = Math.hypot(l.x - m.x, l.y - m.y); if (e < nah) { nah = e; ziel = l; } }
  for (const u of S.armee || []) { const e = Math.hypot(u.x - m.x, u.y - m.y); if (e < nah) { nah = e; ziel = u; } }
  return [ziel, nah];
}
function hieb(m, ziel, schaden) {
  if (ziel.typ && SOLDAT[ziel.typ]) { ziel.leben -= schaden * .7; effekt({art:"splitter", x:ziel.x, y:ziel.y, was:"busch"}); ton("treffer"); }
  else verletze(ziel, schaden * (ziel.beruf === "wache" ? .6 : 1), m);
}
function monsterSchritt(dt) {
  if (uhr > schreckBis) document.getElementById("schreck").classList.remove("da");
  if (MONSTER.length && (flussUhr -= dt) <= 0) { flussUhr = 1.5; flussNeu(); }
  if (imAlarm() && (heulUhr -= dt) <= 0) { heulUhr = 6 + Math.random() * 8; ton(Math.random() < .5 ? "heulen" : "knurren"); }
  for (const m of [...MONSTER]) {
    const a = ART[m.art];
    m.weh -= dt; m.zurueck -= dt; m.stoss = (m.stoss || 0) - dt;
    if (a.heiler && (m.heil = (m.heil || 0) + dt) > 3) { m.heil = 0; for (const o of MONSTER) if (o !== m && Math.hypot(o.x - m.x, o.y - m.y) < 4) o.leben = Math.min(o.max, o.leben + 1); }
    const [ziel, nah] = ziele(m, a.glut ? 1.5 : m.raub ? 7 : 5), vom = Math.hypot(m.x - MITTE, m.y - MITTE), reich = a.weit || (a.riese || m.boss ? 1.6 : .9);
    const schaden = a.schaden * (m.kraft || 1);
    if (ziel && nah < reich && (a.weit || a.flug || freieSicht(m.x, m.y, ziel.x, ziel.y))) {
      if ((m.schlag -= dt) <= 0) {
        m.schlag = a.takt; m.stoss = .3;
        if (a.weit) { effekt({art:"pfeil", x:m.x, y:m.y, zx:ziel.x, zy:ziel.y}); ton("pfeil"); }
        hieb(m, ziel, schaden);
        if (a.rundum || m.boss) for (const o of [...S.leute, ...(S.armee || [])]) if (o !== ziel && !o.ko && Math.hypot(o.x - m.x, o.y - m.y) < 1.8) hieb(m, o, schaden * .5);
        if (a.frost && !ziel.typ) ziel.frost = 4;
      }
      continue;
    }
    if (vom < (a.riese || m.boss ? 3.2 : 2.4)) {
      if (!m.raub) { m.blick = MITTE - m.x - (MITTE - m.y) > 0 ? 1 : -1; greifeFeuer(m, dt); draenge(m, dt); continue; }
      if ((m.schlag -= dt) <= 0) {          // Räuber plündern und verschwinden
        m.schlag = a.takt; m.stoss = .3; const g_ = Math.min(S.gold, 4), e_ = Math.min(S.essen, 8); S.gold -= g_; S.essen -= e_;
        effekt({art:"text", x:m.x, y:m.y, text:`−${g_} 🪙 −${e_} 🍞`});
        if (++m.beute >= 5) { MONSTER.splice(MONSTER.indexOf(m), 1); effekt({art:"staub", x:m.x, y:m.y, g:1}); }
      }
      continue;
    }
    let v = a.v * .9;
    if (a.sturm && (ziel && nah < 4 || vom < 6)) v *= 1.7;
    const sieht = ziel && freieSicht(m.x, m.y, ziel.x, ziel.y);
    laufeFeind(m, sieht ? ziel.x : MITTE, sieht ? ziel.y : MITTE, v, dt); draenge(m, dt);
  }
  // Die Flamme und die Feuerschalen wehren sich
  if ((flammenUhr += dt) > 1) {
    flammenUhr = 0;
    const hitze = (1 + pow("glut") + 2 * pow("segen")) * (meilen() >= 5 ? 3 : 1), flamme = S.glut > 0 ? (.3 * S.stufe + .7 * stufeVon("flamme")) * hitze : 0;
    for (const m of [...MONSTER]) {
      const amFeuer = Math.hypot(m.x - MITTE, m.y - MITTE) < 3.6, schale = SCHALEN.some(d => Math.hypot(m.x - d.x, m.y - d.y) < 2);
      if (flamme && amFeuer || schale) triff(m, amFeuer ? flamme : .8 * hitze, {x:m.x, y:m.y});
    }
  }
  for (const f of S.feinde || []) {
    f.weh -= dt;
    if (f.art === "nest" || f.art === "rlager") continue;
    const a = ART[f.art], weit_ = a.weit || (f.art === "schuetze" ? 5 : .9);
    const [ziel, nah] = ziele({x:f.x, y:f.y, raub:true}, Math.max(4.5, weit_));
    if (ziel && nah < weit_) { if ((f.schlag -= dt) <= 0) { f.schlag = a.takt; if (weit_ > 1) { effekt({art:"pfeil", x:f.x, y:f.y, zx:ziel.x, zy:ziel.y}); ton("pfeil"); } hieb(f, ziel, a.schaden); } continue; }
    if (f.art === "schuetze") continue;
    const z = ziel && Math.hypot(f.x - f.hx, f.y - f.hy) < 6 ? ziel : {x:f.hx, y:f.hy}, e = Math.hypot(z.x - f.x, z.y - f.y);
    if (e > .15) { f.x += (z.x - f.x) / e * a.v * dt; f.y += (z.y - f.y) / e * a.v * dt; }
  }
}

/* ----- Holzhain: eine Baumfabrik ----- */
let hainUhr = 0;
function hainSchritt(dt) {
  if ((hainUhr += dt) < 4) return;
  hainUhr = 0;
  for (const h of S.dinge.filter(d => d.art === "holzhain")) {
    const n = arbeiter(h).length; if (!n) continue;
    let neu = 0;
    for (let i = 0; i < 40 && neu < n * 2; i++) {
      const x = 2 * Math.round((h.x + Math.random() * 11 - 5) / 2), y = 2 * Math.round((h.y + Math.random() * 11 - 5) / 2), d = dingBei(x, y);
      if (d?.art === "stumpf") { d.art = "baum"; d.ruhe = 0; d.menge = VORRAT.baum; neu++; }
      else if (!d && imLicht(x, y) && !gebauterWeg(x, y) && Math.hypot(x - MITTE, y - MITTE) > 4 && !S.leute.some(l => Math.hypot(l.x - x, l.y - y) < 1.2)
        && !S.dinge.some(o => hindernis(o) && x >= o.x - 1 && x <= o.x + groesseVon(o) && y >= o.y - 1 && y <= o.y + groesseVon(o))) { lege({art:"baum", x, y, ruhe:0, menge:VORRAT.baum}); effekt({art:"staub", x, y, g:.5}); neu++; }
    }
  }
}

/* ----- Ein Takt ----- */
let chaosUhr = 0, steuerUhr = 0;

function chaosSchritt(dt) {
  if ((lichtUhr -= dt) <= 0) { lichtUhr = .7; lichtNeu(); }
  welleSchritt(dt); raeuberSchritt(dt); armeeSchritt(dt); hainSchritt(dt); rundeSchritt(dt); wirtschaftSchritt(dt); voelkerSchritt(dt); zeitalterSchritt(dt);
  if ((steckUhr += dt) > 1) { steckUhr = 0; for (const l of S.leute) if (!drinnen(l)) befreie(l); for (const u of S.armee || []) befreie(u); }
  if ((steuerUhr += dt) > 10) { steuerUhr = 0; S.gold += 2 * stufeVon("steuer"); }
  for (const l of S.leute) {
    if (l.ko && (l.koZeit = (l.koZeit || 0) + dt) > 20) { l.ko = false; l.koZeit = 0; l.leben = maxLeben(l); effekt({art:"lodern", x:l.x, y:l.y}); melde(`✨ ${l.name} steht wieder.`); }
    l.fackel = 100;
  }
}
