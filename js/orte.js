"use strict";
/* ---------- Nebel, besondere Orte, Händler und Blutmond ---------- */
BAUTEN.dorf = {name:"Verlassenes Dorf", bild:"🏚️", g:2}; BAUTEN.nest = {name:"Monsternest", bild:"🕳️", g:2};
GEBAEUDE.push("dorf", "nest");
ART.nest = {leben:24, schaden:0, v:0, takt:9};
const ORTE = ["ruine","hoehle","dorf","nest"];

/* ----- Nebel: man sieht nur, wo schon jemand war ----- */
const NR = N + 2 * RAND, nebelBild = document.createElement("canvas"); nebelBild.width = nebelBild.height = NR;
const ng = nebelBild.getContext("2d");
let gesehen = null, gesehenVon = null, nebelUhr = 9;
const erkundet = (x, y) => !gesehen || !!gesehen[Math.round(y) * N + Math.round(x)];
function decke(x, y, r) {
  let neu = false;
  for (let j = Math.max(0, Math.floor(y - r)); j <= Math.min(N - 1, y + r); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(N - 1, x + r); i++)
    if (!gesehen[j * N + i] && Math.hypot(i - x, j - y) <= r) { gesehen[j * N + i] = 1; ng.clearRect(i + RAND, j + RAND, 1, 1); neu = true; }
  return neu;
}
function ladeNebel() {
  gesehenVon = S; gesehen = new Uint8Array(N * N);
  ng.clearRect(0, 0, NR, NR); ng.fillStyle = "#10131c"; ng.fillRect(0, 0, NR, NR);
  if (S.nebel) { let i = 0, an = 0; for (const n of S.nebel.split(".")) { for (let k = +n; k > 0; k--, i++) if (an) { gesehen[i] = 1; ng.clearRect(i % N + RAND, Math.floor(i / N) + RAND, 1, 1); } an ^= 1; } }
}
function speichereNebel() {                       // Lauflängen: kurz genug zum Speichern
  const l = []; let an = 0, n = 0;
  for (let i = 0; i < N * N; i++) { if (gesehen[i] !== an) { l.push(n); n = 0; an = gesehen[i]; } n++; }
  l.push(n); S.nebel = l.join(".");
}
function nebelSchritt() {
  if (gesehenVon !== S) ladeNebel();
  let neu = decke(MITTE, MITTE, radius() + 7);
  for (const d of LEUCHTEN) neu = decke(d.x, d.y, 11) || neu;
  for (const l of S.leute) neu = decke(l.x, l.y, l.beruf === "wache" ? 9 : 6) || neu;
  for (const d of S.dinge) if (ORTE.includes(d.art) && !d.entdeckt && erkundet(d.x, d.y)) { d.entdeckt = true; melde(`🧭 Entdeckt: ${d.art === "ruine" ? "eine Ruine" : d.art === "hoehle" ? "eine Höhle" : d.art === "dorf" ? "ein verlassenes Dorf" : "ein Monsternest"}!`); }
  if (neu) speichereNebel();
}
function maleNebel() {
  if (S.start || !gesehen) return;
  g.save(); g.translate(W/2, H/2); g.scale(kam.z, kam.z); g.translate(-kam.x, -kam.y); g.transform(HB, HH, -HB, HH, 0, 0); g.imageSmoothingEnabled = true;
  g.drawImage(nebelBild, -RAND - .5, -RAND - .5); g.restore();
}
// Weit laufen geht in Etappen.
function erkunde(l, a, dt, tempo) {
  if (!a.x2) { a.x2 = a.x; a.y2 = a.y; }
  const r = reise(l, a, dt, tempo, a.x, a.y, 1);
  if (r === false) return;
  const e = Math.hypot(a.x2 - l.x, a.y2 - l.y);
  if (r === true && e < 2.5 || (a.versuche = (a.versuche || 0) + 1) > 14) { l.tun = null; l.pause = 4; return; }
  const k = Math.min(1, 14 / Math.max(e, 1)), w = r === null ? (Math.random() - .5) * 8 : 0;
  a.x = Math.round(l.x + (a.x2 - l.x) * k + w); a.y = Math.round(l.y + (a.y2 - l.y) * k - w); a.weg = null;
}

/* ----- Orte in der Welt ----- */
function setzeOrte() {
  if (S.orte) return;
  S.orte = true; S.feinde ||= [];
  const belegtVon = S.dinge.filter(d => ORTE.includes(d.art)).map(d => [d.x, d.y]);
  const baue = (art, von, bis, extra) => { for (let i = 0; i < 400; i++) {
    const w = Math.random() * 6.283, r = von + Math.random() * (bis - von), x = Math.round(MITTE + Math.cos(w) * r), y = Math.round(MITTE + Math.sin(w) * r);
    if (x < 6 || y < 6 || x > N - 8 || y > N - 8 || belegtVon.some(([a, b]) => Math.hypot(a - x, b - y) < 11)) continue;
    const um = S.dinge.filter(d => d.x >= x - 2 && d.x <= x + 3 && d.y >= y - 2 && d.y <= y + 3);
    if (um.some(d => d.art === "wasser" || d.art === "bau" || GEBAEUDE.includes(d.art))) continue;
    um.forEach(nimm); const d = {art, x, y, ruhe:0, ...extra}; lege(d); belegtVon.push([x, y]); return d;
  } return null; };
  baue("dorf", 17, 22, {nr:901}); baue("dorf", 40, 70, {nr:902});
  for (let i = 0; i < 3; i++) {
    const d = baue("nest", i ? 38 : 24, i ? 68 : 30); if (!d) continue;
    S.feinde.push(neuerFeind("nest", d.x + .5, d.y + .5, {hx:d.x, hy:d.y, nest:d.x * 1000 + d.y}));
    for (let k = 0; k < 2; k++) { const hx = d.x + (k ? 2.5 : -1.5), hy = d.y + (k ? -1 : 2); S.feinde.push(neuerFeind("wurzel", hx, hy, {hx, hy})); }
  }
}
const nester = () => (S.feinde || []).filter(f => f.art === "nest").length;
function nestZerstoert(z) {
  const d = S.dinge.find(d => d.art === "nest" && d.x * 1000 + d.y === z.nest); if (d) d.leer = true;
  S.gold += 40; S.xp += 12; ton("schatz"); melde("🏆 Monsternest zerstört! +40 Gold. Die Nächte werden ruhiger.");
  if (!nester()) findeSchatz(); sichern();
}
function besucheDorf(d, wer) {
  d.leer = true;
  const n = 1 + (d.nr === 902 ? 1 : 0);
  for (let i = 0; i < n; i++) neuerBewohner(wer.x + i * .3, wer.y);
  S.holz += 30; S.essen += 40; ton("schatz"); melde(`🏚️ ${n > 1 ? "Zwei Überlebende schließen" : "Jemand schließt"} sich an. +30 Holz, +40 Essen.`); sichern();
}

/* ----- Fahrender Händler ----- */
const ANGEBOTE = [["holz",30,"essen",30], ["essen",40,"gold",12], ["holz",40,"stein",25], ["stein",30,"gold",15], ["gold",15,"holz",60], ["gold",20,"essen",80], ["essen",30,"stein",20], ["gold",25,"stein",60]];
function haendlerKommt() {
  let ort = [MITTE + 2, MITTE + 3];
  for (let i = 0; i < 40; i++) { const w = Math.random() * 1.57, x = Math.round(MITTE + Math.cos(w) * 4), y = Math.round(MITTE + Math.sin(w) * 4); if (begehbar(x, y) && !dingBei(x, y)) { ort = [x, y]; break; } }
  S.haendler = {x:ort[0], y:ort[1], bis:S.zeit + 100, angebote:[...ANGEBOTE].sort(() => Math.random() - .5).slice(0, 3)};
  melde("🛒 Ein Händler rastet am Feuer. Tippe auf den Karren."); ton("schatz");
}
const haendlerBei = (px, py) => { if (!S.haendler) return false; const [u, v] = schirm(S.haendler.x, S.haendler.y); return Math.hypot(u - px, v - 22 * kam.z - py) < Math.max(40, 42 * kam.z); };
const haendlerKnoepfe = () => (S.haendler?.angebote || []).map(([a, n, b, m]) => ({text:`${n} ${ZEICHEN[a]} → ${m} ${ZEICHEN[b]}<small>tauschen</small>`, aus:S[a] < n, tun:() => { S[a] -= n; S[b] += m; ton("schatz"); sichern(); }}));
function maleHaendler(u, v) {
  schatten(u, v + 4, 36, 14);
  g.save(); g.translate(u, v);
  form("#8a5a32", () => g.roundRect(-32, -22, 46, 22, 4)); form("#e8dcc0", () => { g.moveTo(-32, -22); g.quadraticCurveTo(-9, -62, 14, -22); });
  linie("#c4473a", 4, [-20, -34], [-9, -42], [2, -34]); for (const x of [-22, 4]) { oval(x, 2, 10, 10, "#3b2515"); oval(x, 2, 4, 4, "#a5754a"); }
  linie("#4a3020", 6, [27, 2], [27, -16]); oval(27, -25, 7, 8, "#3f74b0"); oval(27, -36, 6, 6, "#f0c9a0"); poly("#6b3f8a", [18, -40], [27, -52], [36, -40]);
  g.restore();
}

/* ----- Blutmond ----- */
const blutNacht = () => nachtNr() % 4 === 2;
let warBlut = null;
function orteSchritt(dt) {
  if ((nebelUhr += dt) > .5 || gesehenVon !== S) { nebelUhr = 0; nebelSchritt(); }
  for (const d of S.dinge) if (d.art === "dorf" && !d.leer) { const l = S.leute.find(l => Math.hypot(l.x - d.x - .5, l.y - d.y - .5) < 4); if (l) besucheDorf(d, l); }
  const tag = Math.floor(S.zeit / 290), z = S.zeit % 290;
  if (S.haendler && (S.zeit > S.haendler.bis || nachtWert() > .3)) { delete S.haendler; if (hausDing === "haendler") schliesseBlaetter(); }
  if (tag % 2 === 1 && z > 30 && z < 60 && S.haendlerTag !== tag) { S.haendlerTag = tag; haendlerKommt(); }
  if (blutNacht() && z > 60 && z < 80 && S.blutWarnung !== tag) { S.blutWarnung = tag; melde("🩸 Heute Nacht ist Blutmond. Holt Holz und bewaffnet euch!"); ton("heulen"); }
  if (blutNacht() && z >= 180 && z < 260) S.blutAktiv = tag;
  if (S.blutAktiv !== undefined && (tag > S.blutAktiv || z > 287)) { const lohn = 25 + 5 * S.blutAktiv; delete S.blutAktiv; S.gold += lohn; S.xp += 10; melde(`🌅 Blutmond überstanden! +${lohn} Gold.`); ton("schatz"); sichern(); }
}

/* ----- Direkt zum Sammeln schicken ----- */
function sammleLos(beruf) {
  const los = gewaehlte.filter(l => !istKind(l));
  if (!los.length) return melde("Kinder arbeiten noch nicht.");
  for (const l of los) { Object.assign(l, {beruf, tun:null, ort:null, pause:0, traegt:false, ohne:false}); if (l.last && l.last !== beruf) l.last = null; }
  melde(`${los.length > 1 ? los.length + " Bewohner sammeln" : los[0].name + " sammelt"} jetzt ${BERUFE[beruf].name}.${nachtWert() > .5 ? " Nachts nur im Feuerschein." : ""}`);
  waehle(null); anzeige();
}

/* ----- Bilder ----- */
platzhalter.dorf = vorlage(220, 170, 110, 120, () => {
  oval(0, 10, 92, 34, "#6f6a5a55");
  for (const [x, y, k] of [[-46,4,1],[36,-10,.9],[14,30,.7]]) { g.save(); g.translate(x, y); g.scale(k, k);
    poly("#b7a888", [-32,0], [0,16], [0,-18], [-32,-32]); poly("#d4c6a2", [0,16], [32,0], [32,-30], [0,-18]); poly("#6b4a2a", [-36,-32], [-14,-58], [4,-40], [-4,-16]); linie("#5a3b24", 4, [0,-18], [18,-52], [34,-28]); linie("#5a3b24", 3, [10,-36], [28,-24]);
    form("#22160d", () => g.rect(8, -10, 11, 18)); g.restore(); }
  for (const [x, y] of [[-70,22],[60,14],[-4,-30]]) oval(x, y, 9, 6, "#5f7a3a");
});
platzhalter.nest = vorlage(220, 180, 110, 130, () => {
  oval(0, 10, 94, 36, "#1a0d2466");
  poly("#2a1a36", [-84,14], [-56,-28], [-20,-50], [28,-46], [66,-20], [86,14], [30,34], [-34,34]);
  for (const [x, y, h] of [[-62,-4,44],[-34,-30,66],[6,-44,54],[42,-26,72],[68,0,40]]) { linie("#150c1e", 8, [x, y], [x + 8, y - h]); linie("#150c1e", 4, [x + 5, y - h * .6], [x - 14, y - h * .9]); }
  form("#050208", () => g.ellipse(0, 4, 30, 20, 0, 0, 7)); for (const [x, y] of [[-10,0],[8,6],[-2,12]]) { oval(x, y, 2.6, 2, "#ff3a2a"); oval(x + 7, y, 2.6, 2, "#ff3a2a"); }
  for (const [x, y] of [[-48,20],[46,22],[-26,30]]) oval(x, y, 9, 11, "#6a3f86");
});
platzhalter.dorf_leer = platzhalter.dorf; platzhalter.nest_leer = vorlage(220, 180, 110, 130, () => { oval(0, 10, 80, 30, "#2a1a1a88"); for (const [x, y] of [[-40,0],[0,14],[36,-6],[10,-18]]) { poly("#3b2b22", [x-14,y], [x,y-10], [x+14,y], [x,y+8]); linie("#1b120d", 3, [x-6,y], [x+10,y-22]); } });
