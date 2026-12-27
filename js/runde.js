"use strict";
/* ---------- Die Runde: Spielweisen, Ende und Funken, alle einteilen, Felder, Neuigkeiten ---------- */
const modus = () => S?.modus || "normal";
const sanft = () => modus() === "entspannt";
const tagDauer = () => sanft() ? 480 : 300;
const MODI = {normal:["⚔️ Normal","5 Minuten Tag, dann die Horde. Die wird riesig. Geht das Feuer aus, ist die Runde vorbei."],
  entspannt:["🌿 Entspannt","8 Minuten Tag, kleine Nächte. Niemand stirbt, nichts geht verloren."]};

/* ----- Funken und dauerhafte Boni ----- */
const BONUS_KEY = "bonfire-hollow-bonus";
const BONI = {leute:["🧑","Mehr Startleute","+1 Bewohner zu Beginn",2,10], heer:["⚔️","Startarmee","+2 Schwertkämpfer zu Beginn",3,10], ertrag:["🌾","Alte Weisheit","+8 % Erträge für immer",2,99],
  held:["⭐","Legendenheld","Held +15 % Schaden und Leben",2,99], vorrat:["📦","Volle Säcke","+60 Holz, Essen, Stein zu Beginn",1,99], karte:["🃏","Glückskarte","1 Karte schon zu Beginn",4,3]};
let boniSpeicher = null;
const boni = () => { if (!boniSpeicher) { try { boniSpeicher = JSON.parse(localStorage.getItem(BONUS_KEY)) || {}; } catch { boniSpeicher = {}; } } return boniSpeicher; };
const bonus = k => boni()[k] || 0;
const bonusPreis = k => BONI[k][3] + bonus(k);
function kaufeBonus(k) {
  const p = bonusPreis(k); if (funken() < p || bonus(k) >= BONI[k][4]) return;
  boni()[k] = bonus(k) + 1;
  try { localStorage.setItem(BONUS_KEY, JSON.stringify(boni())); localStorage.setItem(FUNKEN_KEY, funken() - p); } catch {}
  ton("sieg"); zeigeEnde();
}
const funkenLohn = () => Math.floor(((S.stat?.wellen || 0) + Math.floor((S.stat?.wellen || 0) ** 2 / 20) + 3 * meilen() + Math.floor(S.leute.length / 10)) * (sanft() ? .5 : 1));
function rundeEnde(grund) {
  if (S.ende) return;
  S.ende = {grund, funken:funkenLohn()};
  try { localStorage.setItem(FUNKEN_KEY, funken() + S.ende.funken); } catch {}
  MONSTER.length = 0; if (S.w) S.w.aktiv = null; sichern(); ton("tod");
}
function zeigeEnde() {
  const e = S.ende, s = S.stat || {};
  document.getElementById("ende-titel").textContent = e.grund === "weiter" ? "Ihr zieht weiter" : "Das Feuer ist erloschen";
  document.getElementById("ende-zahlen").innerHTML = `<div><b>${s.wellen || 0}</b>Nächte überstanden</div><div><b>${s.besiegt || 0}</b>Gegner besiegt</div><div><b>${s.groesste || 0}</b>größte Welle</div><div><b>${s.leute || S.leute.length}</b>Bewohner</div><div><b>${Math.floor((S.zeit || 0) / 60)}</b>Minuten</div><div><b>+${e.funken}</b>Funken</div>`;
  document.getElementById("ende-funken").textContent = `Du hast ${funken()} ✨ Funken. Kaufe Boni, die für immer bleiben:`;
  document.getElementById("ende-boni").replaceChildren(...Object.entries(BONI).map(([k, [b, n, h, , max]]) => {
    const voll = bonus(k) >= max, e_ = knopf(`<span>${b}</span><b>${n} ${bonus(k) || ""}</b><small>${h}</small><small>${voll ? "voll" : bonusPreis(k) + " ✨"}</small>`, () => kaufeBonus(k));
    e_.disabled = voll || funken() < bonusPreis(k); return e_;
  }));
  const e2 = erfolge(); document.getElementById("ende-erfolge").innerHTML = `<b>Erfolge ${Object.keys(e2).length}/${Object.keys(ERFOLGE).length}</b><br>` + Object.entries(ERFOLGE).map(([k, v]) => `<span title="${v[1]}" style="opacity:${e2[k] ? 1 : .2}">${v[0]}</span>`).join(" ");
  const d = document.getElementById("ende"); if (!d.open) d.showModal();
}
function neueRunde() {
  const held = S.held;
  neuesSpiel(); S.held = {...held, xp:0, ausruestung:undefined}; schliesseBlaetter(); gewaehlte = []; gewaehlt = null; $("auswahl").hidden = true; menue = null;
  $("ende").close(); sichern(); anzeige(); startText(); $("modus").showModal();
}
// Startboni, sobald das Dorf steht.
function gibBoni() {
  S.boniDa = true;
  for (let i = 0; i < bonus("leute"); i++) neuerBewohner(MITTE + (i % 5) - 2, MITTE + 2);
  for (const k of ["holz","essen","stein"]) S[k] += 60 * bonus("vorrat");
  S.armee ||= [];
  for (let i = 0; i < 2 * bonus("heer"); i++) { const u = {typ:"schwert", x:MITTE - 2 + i % 5, y:MITTE + 3, blick:1, schlag:0, nr:(S.armeeNr = (S.armeeNr || 0) + 1)}; u.leben = soldatLeben(u); S.armee.push(u); befreie(u); }
  S.wahlen = (S.wahlen || 0) + bonus("karte");
}

/* ----- Alle einteilen ----- */
const ROHSTOFFE_GEWICHT = {holz:3, essen:3, stein:1.5, gold:1.5};
const unbeschaeftigt = () => S.leute.filter(l => !istKind(l) && !l.stelle && !l.beruf && !l.held);
function einteilen(laut = true) {
  let n = 0, frei_ = unbeschaeftigt();
  const offen = () => S.dinge.filter(d => PLATZ[d.art] && arbeiter(d).length < PLATZ[d.art]).sort((a, b) => arbeiter(a).length - arbeiter(b).length);
  // Zuerst die Grundversorgung, dann die Betriebe, der Rest sammelt.
  const sammler = k => S.leute.filter(l => l.beruf === k && !l.stelle).length;
  // Wovon am wenigsten da ist (gemessen am Bedarf), dorthin geht der Nächste.
  const bedarf = k => (S[k] + 60) / ROHSTOFFE_GEWICHT[k] * (1 + sammler(k));
  const schicke = l => { const k = Object.keys(ROHSTOFFE_GEWICHT).sort((a, b) => bedarf(a) - bedarf(b))[0]; Object.assign(l, {beruf:k, tun:null, ort:null, pause:0, ohne:false}); n++; };
  umverteilen();
  for (const k of ["holz","essen"]) if (!sammler(k) && !S.leute.some(l => l.beruf === k) && frei_.length) { const l = frei_.shift(); Object.assign(l, {beruf:k, tun:null, ort:null, pause:0}); n++; }
  for (const d of offen()) while (arbeiter(d).length < PLATZ[d.art]) {
    let l = frei_.shift();
    if (!l && laut) l = S.leute.find(o => !istKind(o) && !o.stelle && !o.held && ROHSTOFFE_GEWICHT[o.beruf] && sammler(o.beruf) > 2);
    if (!l || !stelleEin(l, d)) break;
    n++;
  }
  for (const l of frei_) schicke(l);
  if (laut) {
    const leer = offen().reduce((s, d) => s + PLATZ[d.art] - arbeiter(d).length, 0);
    S.auto = true;
    melde(!n && !leer ? "Alle sind schon eingeteilt." : `${n} eingeteilt.` + (leer ? ` Noch ${leer} Plätze frei: Bilde mehr Bewohner aus.` : " Neue Bewohner packen ab jetzt selbst mit an."));
    ton("knopf"); sichern(); anzeige();
  }
}

// Sammler, die vom Überfluss zum Mangel wechseln.
function umverteilen() {
  const arten = Object.keys(ROHSTOFFE_GEWICHT), voll = arten.slice().sort((a, b) => S[b] - S[a]), wer = k => S.leute.filter(l => l.beruf === k && !l.stelle && !l.held && !l.tun?.befehl);
  const von = voll.find(k => wer(k).length > 1), nach = voll[voll.length - 1];
  if (von && S[von] > 300 && S[von] > 4 * (S[nach] + 30)) for (const l of wer(von).slice(0, Math.ceil(wer(von).length / 4))) Object.assign(l, {beruf:nach, tun:null, ort:null, pause:0, ohne:false});
}

/* ----- Tauschen am Markt ----- */
const TAUSCH_WARE = {holz:"🪵", essen:"🍞", stein:"🪨", gold:"🪙"};
function tauschKnoepfe() {
  const mehr = Object.keys(TAUSCH_WARE).sort((a, b) => S[b] - S[a])[0], n = Math.max(100, Math.floor(S[mehr] / 4));
  return Object.keys(TAUSCH_WARE).filter(k => k !== mehr).map(k => ({text:`⚖️ ${TAUSCH_WARE[k]} kaufen<small>${n} ${TAUSCH_WARE[mehr]} ➜ ${Math.floor(n / 3)} ${TAUSCH_WARE[k]}</small>`, aus:S[mehr] < n, tun:() => { S[mehr] -= n; S[k] += Math.floor(n / 3); ton("knopf"); sichern(); }}));
}

/* ----- Große Felder ----- */
Object.assign(BAUTEN.beet, {name:"Feld (ziehen)", holz:4, hilfe:"je Stück"});
let feldUhr = 0;
function feldSchritt(dt) {
  if ((feldUhr += dt) < 12) return;
  feldUhr = 0;
  const reif = S.dinge.filter(d => d.art === "beet" && d.ruhe <= 0).length;
  if (reif) S.essen += Math.round(reif * .4 * ertrag("essen") * (1 + .3 * stufeVon("felder")) * (1 + pow("felder")));
}

/* ----- Neuigkeiten: blinken, bis man hingeschaut hat ----- */
const NEUES = [
  {k:"tausch", wenn:() => anzahl("markt") > 0 && Math.max(S.essen, S.holz) > 800, text:"Zu viel von etwas? Tippe den <b>Markt</b> an und <b>tausche</b>.", ziel:"d-bauen"},
  {k:"wunder", wenn:() => epoche() >= 1 && !Object.keys(WUNDER).some(hatWunder), text:"Du kannst ein <b>Weltwunder</b> bauen: Bauen ➜ Wunder.", ziel:"d-bauen"},
  {k:"posten", wenn:() => S.dinge.some(d => SELTENES[d.art] && erkundet(d.x, d.y)) && epoche() >= 1, text:"Seltene Schätze antippen: dort kannst du einen <b>Außenposten</b> errichten.", ziel:"d-armee"},
  {k:"faehig", wenn:() => !document.getElementById("faehig").hidden, text:"Dein Held hat <b>Fähigkeiten</b>: links antippen!", ziel:"f-meteor"},
  {k:"voelker", wenn:() => epoche() >= 1 && !hatBau("elfenhain"), text:"Die <b>Elfen</b> suchen eine Heimat: Bauen ➜ Völker ➜ Elfenhain.", ziel:"d-bauen"},
  {k:"zwerge", wenn:() => epoche() >= 2 && !hatBau("zwergenhalle"), text:"Die <b>Zwerge</b> klopfen an: baue die Zwergenhalle.", ziel:"d-bauen"},
  {k:"fallen", wenn:() => (S.stat?.wellen || 0) >= 1, text:"Neu: <b>Fallen</b> unter Bauen ➜ Kampf. Lege sie vor deine Stadt.", ziel:"d-bauen"},
  {k:"selten", wenn:() => hatBau("elfenhain") && S.dinge.some(d => SELTENES[d.art] && erkundet(d.x, d.y)), text:"Draußen leuchtet etwas <b>Seltenes</b>. Schicke deine Armee hin!", ziel:"d-armee"},
  {k:"bretter", wenn:() => !anzahl("saegewerk") && S.holz >= 60 && S.stein >= 20, text:"Baue ein <b>Sägewerk</b> (Bauen ➜ Industrie): es macht aus Holz Bretter.", ziel:"d-bauen"},
  {k:"material", wenn:() => Object.values(S.m || {}).some(n => n > 0), text:"Dein erstes <b>Material</b>! Oben antippen zeigt alles.", ziel:"mat"},
  {k:"stufen", wenn:() => reicht({holz:100, stein:60}) && S.dinge.some(d => STUFENBAR(d) && !(d.lv > 1) && PLATZ[d.art] && arbeiter(d).length), text:"Gebäude antippen und auf <b>Stufe II</b> ausbauen: viel mehr Ertrag.", ziel:"d-bauen"},
  {k:"einteilen", wenn:() => unbeschaeftigt().length > 2, text:"Ein Knopf für alle: <b>Alle einteilen</b>.", ziel:"einteilen"},
  {k:"upgrades", wenn:() => kaufbar() > 0 && S.zeit > 90, text:"Du kannst dein erstes <b>Upgrade</b> kaufen.", ziel:"d-upgrades"},
  {k:"armee", wenn:() => reicht(SOLDAT.schwert.k) && S.zeit > 30, text:"Wirb <b>Soldaten</b> an, bevor es dunkel wird.", ziel:"d-armee"},
  {k:"nacht", wenn:() => !!S.w?.aktiv, text:"Die <b>Nacht</b> ist da. Halte das Feuer am Leben!", ziel:"d-welle"},
  {k:"boss", wenn:() => (S.stat?.wellen || 0) >= 2, text:"Rufe die <b>Bosswelle</b>, wenn du dich traust: beste Belohnungen.", ziel:"d-welle"},
  {k:"karte", wenn:() => (S.armee || []).length >= 4, text:"Deine Armee deckt die Karte auf. <b>Marschiere</b> ins Dunkle.", ziel:"d-armee"},
];
function neuGesehen(k) { (S.neu ||= {})[k] = 1; sichern(); }
let neuJetzt = null, neuSeit = 0;
function neuSchritt() {
  const kasten = document.getElementById("neu-kasten");
  if (S.start || S.ende) { kasten.hidden = true; return; }
  if (!neuJetzt) { neuJetzt = NEUES.find(n => !S.neu?.[n.k] && n.wenn()) || null; neuSeit = Date.now(); }
  if (neuJetzt && Date.now() - neuSeit > 45000) { neuFertig(); neuJetzt = null; }   // wer nicht will, wird nicht ewig erinnert
  kasten.hidden = !neuJetzt;
  for (const e of document.querySelectorAll(".blink")) if (!neuJetzt || e.id !== neuJetzt.ziel) e.classList.remove("blink");
  if (!neuJetzt) return;
  setze$("neu-text", "✨ <b>NEU</b> " + neuJetzt.text);
  document.getElementById(neuJetzt.ziel)?.classList.add("blink");
}
function neuFertig() { if (neuJetzt) neuGesehen(neuJetzt.k); neuJetzt = null; }
function neuZeigen() {
  const e = neuJetzt && document.getElementById(neuJetzt.ziel);
  if (neuJetzt?.feld) { [kam.x, kam.y] = iso(...neuJetzt.feld()); klemme(); }
  neuFertig(); e?.click();
}
addEventListener("click", e => { if (neuJetzt && e.target.closest?.("#" + neuJetzt.ziel)) neuFertig(); }, true);

/* ----- Frisch freigeschaltet: blinkt, bis man es angetippt hat ----- */
function freigeschaltet() {
  return [...Object.keys(AB).filter(k => AB[k] > 0 && BAUTEN[k] && !gesperrt(k) && Object.values(GRUPPEN).some(g => g.includes(k))).map(k => "b-" + k),
    ...Object.keys(SOLDAT).filter(k => !SOLDAT[k].nie && !["schwert","bogen"].includes(k) && !sperrGrund(k, SOLDAT[k])).map(k => "a-" + k)];
}
let neuheitUhr = 0, ungesehen = [];
const neuName = id => id[0] === "b" ? BAUTEN[id.slice(2)].name : SOLDAT[id.slice(2)].name;
function neuheiten() {
  if (S.start) return;
  if (Date.now() - neuheitUhr > 900) {
    neuheitUhr = Date.now();
    const alle = freigeschaltet();
    if (!S.gemeldet) { S.gesehen = Object.fromEntries(alle.map(id => [id, 1])); S.gemeldet = {...S.gesehen}; }
    const frisch = alle.filter(id => !S.gemeldet[id]);
    if (frisch.length) { for (const id of frisch) S.gemeldet[id] = 1; melde(`✨ NEU: ${frisch.slice(0, 3).map(neuName).join(", ")}${frisch.length > 3 ? ` und ${frisch.length - 3} weitere` : ""}`); ton("schatz"); }
    ungesehen = alle.filter(id => !S.gesehen[id]);
  }
  for (const e of document.querySelectorAll(".neuheit")) e.classList.remove("neuheit");
  const zeige = id => document.getElementById(id)?.classList.add("neuheit");
  for (const id of ungesehen) zeige(id);
  if (ungesehen.some(id => id[0] === "b")) {
    zeige("d-bauen");
    for (const b of document.querySelectorAll("#reiter button")) if (GRUPPEN[b.dataset.g].some(k => ungesehen.includes("b-" + k))) b.classList.add("neuheit");
  }
  if (ungesehen.some(id => id[0] === "a")) zeige("d-armee");
}
addEventListener("click", e => {
  const id = e.target.closest?.("button")?.id; if (!id || !ungesehen.includes(id)) return;
  S.gesehen[id] = 1; ungesehen = ungesehen.filter(u => u !== id);
}, true);

/* ----- Ein Takt ----- */
let autoUhr = 0;
function rundeSchritt(dt) {
  if (!S.boniDa && !S.start && S.held && S.leute.length) gibBoni();
  feldSchritt(dt);
  if (S.auto && (autoUhr += dt) > 4) { autoUhr = 0; umverteilen(); if (unbeschaeftigt().some(l => !l.tun?.befehl)) einteilen(false); }
  const st = S.stat ||= {wellen:0, besiegt:0, groesste:0, leute:0};
  st.leute = Math.max(st.leute, S.leute.length);
  if (S.glut <= 0 && imAlarm() && pow("phoenix") > (S.phoenix || 0)) { S.phoenix = (S.phoenix || 0) + 1; S.glut = 70; effekt({art:"lodern", x:MITTE + .5, y:MITTE + .5}); melde("🔥 Phönixfeuer! Die Flamme entfacht sich neu."); ton("sieg"); }
  if (sanft()) S.glut = Math.max(S.glut, 15);
  else if (!imAlarm()) S.glut = Math.max(S.glut, 25);   // Tagsüber glimmt es immer: verloren wird nur im Kampf
  else if (S.glut <= 0 && imAlarm()) { if ((S.aus = (S.aus || 0) + dt) > 5) rundeEnde("feuer"); }
  else S.aus = 0;
}
