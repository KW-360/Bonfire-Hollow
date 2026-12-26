"use strict";
/* ---------- Zeitalter, Minen, Holzhain, Biome, Fluss, Höhlen, Schätze, Familien, Abwesenheit ---------- */
const EPOCHEN = [{name:"Siedlerzeit"},
  {name:"Dorfzeit", k:{holz:80, essen:120}, bauten:4},
  {name:"Burgzeit", k:{holz:150, essen:200, stein:100, gold:40, bretter:30, leder:15}, bauten:8},
  {name:"Königszeit", k:{holz:300, essen:350, stein:250, gold:150, bretter:100, eisen:60, kohle:40}, bauten:13}];
const epoche = () => S.epoche || 0;
const AB = {holzhain:1, fischerhuette:1, stall:1, lager:1, werkbank:1, steinmine:1, goldmine:2, muehle:2, baeckerei:2};
const gesperrt = k => (AB[k] || 0) > epoche();
Object.assign(BAUTEN, {
  holzhain:{name:"Holzhain",bild:"🌱",holz:30,stein:0,dauer:14,g:2,hilfe:"wächst nach"},
  steinmine:{name:"Steinmine",bild:"⛏️",holz:40,stein:0,dauer:20,g:2,hilfe:"neben Felsen"},
  goldmine:{name:"Goldmine",bild:"💰",holz:60,stein:40,dauer:24,g:2,hilfe:"neben Gold"},
  hoehle:{name:"Höhle",bild:"🕳️",g:2},
});
GEBAEUDE.push("holzhain", "steinmine", "goldmine", "hoehle");
Object.assign(VORRAT, {holzhain:60, steinmine:1e9, goldmine:1e9});
Object.assign(ART_VON, {holzhain:"holz", steinmine:"stein", goldmine:"gold"});
Object.assign(WERKZEUG_VON, {holzhain:"aexte", steinmine:"hacken", goldmine:"hacken"});
const minenOrt = (x, y, art) => art !== "steinmine" && art !== "goldmine" || S.dinge.some(d => d.art === (art === "steinmine" ? "fels" : "gold") && Math.hypot(d.x - x - .5, d.y - y - .5) <= 3.5);

/* ----- Zeitalter ----- */
const fertigeBauten = () => S.dinge.filter(d => GEBAEUDE.includes(d.art) && !["ruine","hoehle","leuchtfeuer"].includes(d.art)).length;
function epochenKnopf() {
  const n = EPOCHEN[epoche() + 1];
  if (!n) return null;
  const da = fertigeBauten();
  return {id:"h-epoche", text:`🏰 ${n.name}<small>${preis(n.k)} · ${Math.min(da, n.bauten)}/${n.bauten} Gebäude</small>`, klasse:"gut", aus:da < n.bauten || !reicht(n.k), tun:() => {
    zahle(n.k); S.epoche = epoche() + 1; ton("sieg"); neueDaecher(); ton("schatz"); effekt({art:"lodern", x:MITTE, y:MITTE}); zeigeKarten();
    melde(`🏰 Die ${n.name} beginnt! Neue Gebäude, schnellere Arbeit, zähere Leute.`); sichern(); }};
}
function neueDaecher() { epochenDach = epoche() >= 2 ? ["#4d6178","#313f50"] : null; for (const male of Object.values(neuBild)) male(); veredleAlle(); }
// Wimpel zeigen, wie weit das Dorf ist.
function maleWimpel(d, u, v) {
  if (!epoche() || !["huette","wachhaus","holzlager","kornspeicher","erzlager","lager"].includes(d.art)) return;
  const farbe = ["#c4473a","#c4473a","#3f74b0","#e8b93a"][epoche()], w = Math.sin(t * 3 + d.x) * 3;
  linie("#4a3020", 3, [u - 52, v + 16], [u - 52, v - 46]); poly(farbe, [u - 51, v - 46], [u - 24, v - 40 + w], [u - 51, v - 30]);
  if (epoche() === 3) oval(u - 52, v - 48, 4, 4, "#ffd23f");
}

/* ----- Schätze ----- */
const SCHAETZE = {krone:"👑 Alte Krone: Lager geben 20 % mehr", klinge:"🗡️ Mondklinge: Wachen schlagen härter", stein:"🔥 Wärmestein: Feuer braucht weniger Holz",
  horn:"📯 Füllhorn: Essen reicht länger", feder:"🪶 Sturmfeder: alle laufen schneller", amulett:"🧿 Amulett: weniger Schaden"};
const hatSchatz = k => !!S.schaetze?.includes(k);
function findeSchatz() {
  const offen = Object.keys(SCHAETZE).filter(k => !hatSchatz(k)); if (!offen.length) return;
  const k = offen[Math.floor(Math.random() * offen.length)]; (S.schaetze ||= []).push(k); ton("schatz"); setTimeout(() => melde("Schatz gefunden! " + SCHAETZE[k]), 3000);
}

/* ----- Höhlen ----- */
function setzeHoehlen() {
  if (S.dinge.some(d => d.art === "hoehle")) return;
  const orte = S.dinge.filter(d => d.art === "ruine").map(d => [d.x, d.y]);
  let n = 0;
  for (let i = 0; i < 600 && n < 4; i++) {
    const w = (n + Math.random()) * 1.571, r = n === 0 ? 20 + Math.random() * 6 : 32 + Math.random() * 38, x = Math.round(MITTE + Math.cos(w) * r), y = Math.round(MITTE + Math.sin(w) * r);
    if (x < 6 || y < 6 || x > N - 8 || y > N - 8 || orte.some(([a, b]) => Math.hypot(a - x, b - y) < 10)) continue;
    const um = S.dinge.filter(d => d.x >= x - 2 && d.x <= x + 3 && d.y >= y - 2 && d.y <= y + 3);
    if (um.some(d => d.art === "wasser" || GEBAEUDE.includes(d.art) || d.art === "bau")) continue;
    um.forEach(nimm); lege({art:"hoehle", x, y, ruhe:0, stark:2 + n, fort:0}); orte.push([x, y]); n++;
  }
}
const hoehleBei = (px, py) => { for (const hoch of [0, 30, 60]) { const d = dingBei(...welt(px, py + hoch * kam.z).map(Math.round)); if (d?.art === "hoehle") return d; } return null; };
function tippeHoehle(d) {
  if (d.leer) return melde("Die Höhle ist leer.");
  const los = gewaehlte.filter(l => l.beruf === "wache");
  if (!los.length) return melde(`🕳️ Eine Höhle mit Schatz. Wähle Wachen aus und tippe noch einmal. Noch ${d.stark - d.fort} Vorstöße.`);
  for (const l of los) { l.tun = {art:"hoehle", x:d.x, y:d.y, zeit:0, befehl:true}; l.pause = 0; }
  melde(`🕳️ ${los.length > 1 ? los.length + " Wachen steigen" : los[0].name + " steigt"} in die Höhle.`); waehle(null); anzeige();
}
function inDerHoehle(l, a, dt, tempo) {
  const d = dingBei(a.x, a.y);
  if (d?.art !== "hoehle" || d.leer) { l.tun = null; return; }
  if (!a.da) { const r = reise(l, a, dt, tempo, d.x, d.y, 2); if (r === null) l.tun = null; if (!r) return; a.da = a.haus = true; }
  if ((a.zeit += dt) < 20) return;
  l.tun = null; d.fort++;
  const x = d.x + .5, y = d.y + 2.2;
  verletze(l, 16 + 9 * (d.stark - 1) - 3 * stufeVon("waffen") - (l.bogen ? 6 : 0), {id:0});
  if (!l.tot) { l.tun = {art:"gehen", x:MITTE, y:MITTE + 2, zeit:0, befehl:true}; S.xp += 2 * d.stark; S.gold += 4 * d.stark; effekt({art:"text", x, y, text:`+${4 * d.stark} 🪙`}); }
  if (d.fort >= d.stark && !d.leer) { d.leer = true; S.gold += 20 * d.stark; S.stein += 15 * d.stark; melde(`🏆 Höhle erforscht: ${20 * d.stark} Gold und ${15 * d.stark} Stein.`); findeSchatz(); }
  else if (!l.tot) melde(`${l.name} ist zurück. Die Höhle geht noch tiefer.`);
  sichern();
}

/* ----- Fluss und Biome ----- */
function setzeFluss() {
  if (S.fluss !== undefined) return;
  const w = Math.random() * 6.283, nx = Math.cos(w), ny = Math.sin(w), phase = Math.random() * 6;
  S.fluss = w;
  for (let s = -115; s <= 115; s += .5) {
    if (((s + 1000 + phase * 3) % 17) < 3.5) continue;                 // Furten zum Durchgehen
    const ab = 25 + Math.sin(s / 9 + phase) * 4, bx = MITTE + nx * ab - ny * s, by = MITTE + ny * ab + nx * s;
    for (let k = 0; k < 2; k++) {
      const x = Math.round(bx + nx * k), y = Math.round(by + ny * k);
      if (x < 1 || y < 1 || x >= N - 2 || y >= N - 2) continue;
      const d = dingBei(x, y);
      if (d && (GEBAEUDE.includes(d.art) || d.art === "bau" || d.art === "wasser")) continue;
      if (d) nimm(d);
      lege({art:"wasser", x, y, ruhe:0});
    }
  }
  S.tiere = S.tiere.filter(a => dingBei(Math.round(a.x), Math.round(a.y))?.art !== "wasser");
}
const BIOME = [null, {name:"Schnee", boden:"#e4ecee", halm:"#b9cbd0"}, {name:"Steppe", boden:"#cdb56a", halm:"#a58c45"}, {name:"Moor", boden:"#5f7350", halm:"#46583c"}, {name:"Finsterwald", boden:"#4a7040", halm:"#2f4d2c"}];
// Die Landschaften gehören zur Welt: S.versatz merkt, wie weit sie beim Start verschoben wurde.
function biom(x, y) {
  const v = S.versatz, dx = x - MITTE - (v ? v[0] : 0), dy = y - MITTE - (v ? v[1] : 0), w = Math.atan2(dy, dx);
  if (Math.hypot(dx, dy) < (v ? 21 : 34) + Math.sin(w * 7) * 3 + Math.sin(x * .5) + Math.sin(y * .4)) return 0;
  return 1 + Math.floor((w + 3.1416 + (S.saat % 628) / 100 + Math.sin((x + y) * .12) * .2) / 1.5708) % 4;
}
const LANDNAMEN = ["🌳 Wiese", "❄️ Schnee", "🏜️ Steppe", "🐸 Moor", "🌲 Finsterwald"];
function springeZu(k) {
  let ziel = [MITTE, MITTE];
  if (k) for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283, x = Math.round(MITTE + Math.cos(a) * 44), y = Math.round(MITTE + Math.sin(a) * 44); if ([[0,0],[9,0],[-9,0],[0,9],[0,-9]].every(([p, q]) => biom(x + p, y + q) === k)) { ziel = [x, y]; break; } }
  plan = {x:ziel[0], y:ziel[1]}; [kam.x, kam.y] = iso(...ziel);
}

/* ----- Familien und Alter ----- */
const istKind = l => (l.jahre ?? 25) < 16;
const istAlt = l => (l.jahre ?? 25) >= 60;
function neuerTag() {
  for (const l of [...S.leute]) {
    l.jahre = (l.jahre ?? 25) + (istKind(l) ? 8 : 1);
    if (l.jahre >= 70 && Math.random() < (l.jahre - 68) * .04) { const name = l.name; stirb(l); melde(`🕯️ ${name} ist im hohen Alter friedlich eingeschlafen.`); }
  }
  const eltern = S.leute.filter(l => l.jahre >= 18 && l.jahre <= 45);
  if (eltern.length >= 2 && S.leute.length + wartende() < betten() && S.essen >= 60 && Math.random() < .5) {
    S.essen -= 20; const name = neuerBewohner(MITTE + 1, MITTE + 2); S.leute.at(-1).jahre = 0;
    melde(`👶 ${eltern[0].name} und ${eltern[1].name} haben ein Kind: ${name}.`); sichern();
  }
}
function reichSchritt() {
  const tag = Math.floor(S.zeit / 290);
  if (S.tag === undefined) S.tag = tag;
  if (tag > S.tag) { S.tag = tag; neuerTag(); }
  for (const l of S.leute) if (istKind(l) && l.beruf) { l.beruf = null; l.tun = null; }
  const aus = S.glut <= 0;
  if (aus && !S.erloschen) melde("🕯️ Das Feuer ist erloschen! Nichts hält die Monster mehr ab. Hole Holz.");
  S.erloschen = aus;
}
// Toilette: zur Latrine, sonst ein paar Schritte ins Gebüsch.
function kloGang(l) {
  const a = naechstes(l, d => d.art === "latrine", "klo"); if (a) return a;
  for (let i = 0; i < 12; i++) { const w = Math.random() * 6.283, x = Math.round(MITTE + Math.cos(w) * 5), y = Math.round(MITTE + Math.sin(w) * 5); if (begehbar(x, y)) return auftrag("klo", x, y); }
  l.blase = 100; return null;
}

/* ----- Weiterlaufen, während du weg bist: niemand kämpft, niemand stirbt ----- */
let weiterlaufen = false, abwesend = false;
try { weiterlaufen = localStorage.getItem("bonfire-hollow-weiter") === "1"; } catch {}
function nachholen() {
  if (!weiterlaufen || !S.zuletzt || S.start) return;
  const sek = Math.min(4 * 3600, (Date.now() - S.zuletzt) / 1000); S.zuletzt = Date.now();
  if (sek < 60) return;
  const summe = {};
  for (const l of S.leute) if (l.beruf && l.beruf !== "wache") summe[l.beruf] = (summe[l.beruf] || 0) + Math.min(60, Math.floor(sek / 40));
  for (const [k, n] of Object.entries(summe)) {
    let rest = n;
    const lager = S.dinge.filter(d => SPEICHER[d.art]?.includes(k));
    for (const d of lager) { const platz = Math.min(rest, Math.max(0, KAP - fuellung(d))); if (platz) { (d.inhalt ||= {})[k] = (d.inhalt[k] || 0) + platz; rest -= platz; } }
    if (!lager.length) S[k] += n; else summe[k] = n - rest;
  }
  for (const d of S.dinge) if (d.art === "huette" && d.warten) d.lernt = (d.lernt || 0) + sek;
  const text = Object.entries(summe).filter(([, n]) => n).map(([k, n]) => `${n} ${ZEICHEN[k]}`).join(" · ");
  if (text) melde(`Während du weg warst, haben deine Leute ${text} gesammelt.`);
}

// Ältere Spielstände auf den neuen Stand bringen.
function ergaenze() {
  for (const l of S.leute) { l.jahre ??= 18 + Math.floor(Math.random() * 17); }
  if (!S.start) { setzeFluss(); setzeHoehlen(); setzeOrte(); }
}

/* ----- Bilder ----- */
platzhalter.holzhain = vorlage(200, 150, 100, 100, () => {
  poly("#6b4a2a", [-80,0], [0,-40], [80,0], [0,40]);
  for (const [x, y] of [[-40,-4],[0,-22],[40,-4],[-18,12],[20,14]]) { linie("#6b4423", 4, [x, y], [x, y - 14]); poly("#3f7a35", [x-13,y-10], [x,y-40], [x+13,y-10]); poly("#56963f", [x-10,y-20], [x,y-46], [x+10,y-20]); }
  for (let i = 0; i <= 6; i++) for (const [a, b] of [[[-80,0],[0,40]],[[0,40],[80,0]]]) { const x = a[0] + (b[0]-a[0]) * i / 6, y = a[1] + (b[1]-a[1]) * i / 6; linie("#a5754a", 3, [x,y], [x,y-12]); }
});
platzhalter.holzhain_leer = vorlage(200, 150, 100, 100, () => {
  poly("#6b4a2a", [-80,0], [0,-40], [80,0], [0,40]);
  for (const [x, y] of [[-40,-4],[0,-22],[40,-4],[-18,12],[20,14]]) { linie("#6b4423", 2, [x, y], [x, y - 8]); oval(x - 3, y - 9, 4, 2.5, "#7fbf4a"); oval(x + 3, y - 11, 4, 2.5, "#7fbf4a"); }
  for (let i = 0; i <= 6; i++) for (const [a, b] of [[[-80,0],[0,40]],[[0,40],[80,0]]]) { const x = a[0] + (b[0]-a[0]) * i / 6, y = a[1] + (b[1]-a[1]) * i / 6; linie("#a5754a", 3, [x,y], [x,y-12]); }
});
const stollen = (name, erz) => platzhalter[name] = vorlage(200, 170, 100, 120, () => {
  oval(0, 8, 82, 32, "#6f6a5a66");
  poly("#85837d", [-78,8], [-52,-52], [-10,-78], [36,-60], [74,-8], [50,26], [-30,30]); poly("#a3a19a", [-52,-52], [-10,-78], [36,-60], [6,-44], [-30,-40]);
  form("#1d140d", () => { g.moveTo(-28, 26); g.lineTo(-28,-10); g.quadraticCurveTo(0,-42, 28,-10); g.lineTo(28,24); });
  for (const x of [-28, 28]) linie("#8a5a32", 8, [x, 25], [x, -16]); linie("#8a5a32", 8, [-32,-16], [32,-16]);
  if (erz) for (const [x, y] of [[-56,-14],[-40,-36],[44,-24],[56,6],[18,-56],[-58,10]]) poly(erz, [x-6,y], [x,y-8], [x+7,y-2], [x+1,y+5]);
  linie("#555", 3, [-12,26], [-30,46]); linie("#555", 3, [12,24], [0,48]); form("#6b4a2a", () => g.roundRect(34, 20, 30, 18, 3)); oval(41, 40, 5, 5, "#333"); oval(57, 40, 5, 5, "#333"); if (erz) oval(49, 20, 12, 6, erz);
});
stollen("steinmine", "#d5d4ce"); stollen("goldmine", "#ffd23f");
platzhalter.hoehle = vorlage(220, 180, 110, 130, () => {
  oval(0, 10, 96, 36, "#3f3a3066");
  poly("#5f5c58", [-90,10], [-66,-58], [-22,-96], [30,-84], [72,-44], [92,10], [40,34], [-40,36]); poly("#77736d", [-66,-58], [-22,-96], [30,-84], [2,-56], [-40,-48]);
  form("#07040a", () => { g.moveTo(-36, 30); g.quadraticCurveTo(-42,-48, 4,-50); g.quadraticCurveTo(44,-44, 36,28); });
  for (const x of [-22,-6,12,26]) poly("#8d8a84", [x-5,-40], [x+5,-40], [x,-24]);
  oval(-8, -8, 3, 2.4, "#ff5a3a"); oval(6, -8, 3, 2.4, "#ff5a3a");
});
