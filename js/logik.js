"use strict";
const N = 161, MITTE = 80, KEY = "bonfire-hollow-v6";
const NAMEN = ["Ada","Bruno","Cleo","Dario","Elin","Falk","Greta","Hugo","Ilka","Jonte","Kira","Lasse","Mila","Nils","Oda","Piet","Runa","Sven","Tilda","Ulf","Vera","Wim","Yara","Zeno"];
const BERUFE = {holz:{name:"Holz",bild:"🪵",ziel:"baum"}, essen:{name:"Essen",bild:"🍓",ziel:"busch"}, stein:{name:"Stein",bild:"🪨",ziel:"fels"}, wache:{name:"Wache",bild:"🛡️",ziel:null}};
BERUFE.gold = {name:"Gold",bild:"🪙",ziel:"gold"};
const VORRAT = {baum:40, fels:150, gold:200, busch:60, beet:120, reisig:5, apfel:30, fischerhuette:1e9};
const TRAGEN = {holz:5, essen:5, stein:5, gold:4};
const NAME_VON = {apfel:"Die Äpfel", baum:"Der Wald", busch:"Die Beeren", fels:"Der Stein", gold:"Das Gold"};
const ART_VON = {baum:"holz", reisig:"holz", busch:"essen", beet:"essen", fels:"stein", gold:"gold", apfel:"essen", fischerhuette:"essen"};
const BAUTEN = {
  huette:{name:"Haus",bild:"🛖",holz:10,stein:0,dauer:8,g:2,hilfe:"Kate, 1 Bett"},
  lager:{name:"Werkzeuge",bild:"🪓",holz:30,stein:10,dauer:18,g:2,hilfe:"bessere Werkzeuge"},
  latrine:{name:"Latrine",bild:"🚽",holz:12,stein:2,dauer:8,g:1,hilfe:"spart Wege"},
  werkbank:{name:"Werkbank",bild:"🔨",holz:30,stein:15,dauer:20,g:2,hilfe:"sammeln schneller",gold:10},
  wachhaus:{name:"Wachhaus",bild:"🛡️",holz:35,stein:30,dauer:24,g:2,hilfe:"2 Wachen",gold:10},
  leuchtfeuer:{name:"Leuchtfeuer",bild:"🔥",holz:30,stein:20,dauer:16,g:1,hilfe:"neues Land"},
  brunnen:{name:"Brunnen",bild:"💧",holz:10,stein:15,dauer:16,g:1,hilfe:"Trinken"},
  beet:{name:"Weizenfeld",bild:"🌾",holz:15,stein:0,dauer:8,g:1,hilfe:"säen & ernten"},
  stall:{name:"Stall",bild:"🐄",holz:40,stein:5,dauer:18,g:2,hilfe:"Hühner, Schafe, Kühe"},
  muehle:{name:"Mühle",bild:"🌬️",holz:35,stein:20,dauer:20,g:2,hilfe:"Mehl für Brot"},
  baeckerei:{name:"Bäckerei",bild:"🍞",holz:30,stein:20,dauer:18,g:2,hilfe:"Brot aus Weizen"},
  fischerhuette:{name:"Fischerhütte",bild:"🎣",holz:25,stein:5,dauer:14,g:2,hilfe:"am Wasser"},
  jagdhuette:{name:"Jagdhütte",bild:"🏹",holz:30,stein:10,dauer:16,g:2,hilfe:"Jäger jagen selbst"},
  weg:{name:"Weg",bild:"🟫",holz:0,stein:1,dauer:1.5,g:1,hilfe:"schneller"},
};
const FEUER = [null, {r:8}, {r:11,holz:60,stein:25}, {r:14,holz:120,stein:70,gold:20}, {r:17,holz:220,stein:150,gold:60}, {r:22,holz:400,stein:250,gold:120}, {r:27,holz:650,stein:450,gold:250}];
const RUHE = {beet:14};

let S, wahl = null, gewaehlt = null, gewaehlte = [];
let effekte = [], uhr = 0;                     // nur fürs Auge, wird nicht gespeichert
const FELD = new Map();
const nr = (x, y) => y * 4096 + x;
const groesseVon = d => d.art === "bau" ? BAUTEN[d.was].g : BAUTEN[d.art]?.g || 1;
const felder = (x, y, g) => { const a = []; for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) a.push([x + i, y + j]); return a; };
const dingBei = (x, y) => FELD.get(nr(x, y));
const mitte = d => { const o = (groesseVon(d) - 1) / 2; return [d.x + o, d.y + o]; };
function trage(d) { for (const [x, y] of felder(d.x, d.y, groesseVon(d))) FELD.set(nr(x, y), d); }
function lege(d) { offenesLand = null; lichtUhr = 0; flussUhr = 0; S.dinge.push(d); trage(d); }
function nimm(d) { offenesLand = null; lichtUhr = 0; flussUhr = 0; S.dinge.splice(S.dinge.indexOf(d), 1); for (const [x, y] of felder(d.x, d.y, groesseVon(d))) FELD.delete(nr(x, y)); }
function ordne() { offenesLand = null; lichtUhr = 0; FELD.clear(); for (const d of S.dinge) trage(d); LEUCHTEN = S.dinge.filter(d => d.art === "leuchtfeuer" && d.an); }
const effekt = e => { if (effekte.length < (typeof MONSTER !== "undefined" && MONSTER.length > 70 ? 45 : 160)) effekte.push({...e, t0:uhr}); };

function zufall(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function neuesSpiel() {
  const z = zufall(1 + Math.floor(Math.random() * 1e9));
  S = {tiere:[], tierNr:0, sorten:{}, ernte:{}, wolle:0, holz:30, essen:40, stein:10, gold:0, xp:0, glut:80, stufe:1, dinge:[], leute:[], pfad:{}, zuzug:0, zeit:0, ausbau:null, saat:Math.floor(z()*1e9) + 1};
  FELD.clear(); LEUCHTEN = []; gewaehlt = null; gewaehlte = []; effekte = [];
  const setze = (art, x, y) => { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1 && Math.hypot(x - MITTE, y - MITTE) > 3 && !dingBei(x, y)) lege({art, x, y, ruhe:0, menge:VORRAT[art]}); };
  [[-3,2],[-4,2],[-3,3],[-4,3]].forEach(([x,y]) => setze("wasser", MITTE+x, MITTE+y));
  const gruppe = (art, mx, my, n, r) => { for (let i = 0, k = 0; k < n && i < n * 8; i++) { const w = z() * 6.283, d = Math.sqrt(z()) * r, x = Math.round(mx + Math.cos(w) * d), y = Math.round(my + Math.sin(w) * d); if (!dingBei(x, y)) { setze(art, x, y); if (dingBei(x, y)) k++; } } };
  // Startgebiet: genug für den Anfang, mehr erst weiter draußen.
  gruppe("baum", MITTE - 5, MITTE - 3, 18, 2.8); gruppe("busch", MITTE + 5, MITTE - 2, 6, 2); gruppe("apfel", MITTE + 1, MITTE - 6, 3, 1.5);
  gruppe("fels", MITTE + 1, MITTE + 6, 4, 1.5); gruppe("gold", MITTE + 5, MITTE + 4, 2, 1.2);
  const plaetze = [];
  const ort = (von, bis, abstand) => { for (let i = 0; i < 200; i++) {
    const w = z() * 6.283, d = von + z() * (bis - von), x = MITTE + Math.cos(w) * d, y = MITTE + Math.sin(w) * d;
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || plaetze.some(([a, b]) => Math.hypot(a - x, b - y) < abstand)) continue;
    plaetze.push([x, y]); return [x, y];
  } return null; };
  const verteile = (art, anzahl, n, r, von, bis) => { for (let k = 0; k < anzahl; k++) { const p = ort(von, bis, 8); if (p) gruppe(art, p[0], p[1], n + Math.floor(z() * n * .5), r); } };
  const herde = (art, anzahl, n, von, bis) => { for (let k = 0; k < anzahl; k++) { const p = ort(von, bis, 6); if (p) for (let i = 0; i < n; i++) neuesTier(art, p[0] + z() * 3 - 1.5, p[1] + z() * 3 - 1.5, false); } };
  verteile("baum", 2, 22, 4, 11, 16); verteile("fels", 1, 5, 2, 12, 16); verteile("busch", 1, 5, 2, 10, 15);
  herde("hirsch", 1, 3, 11, 15); herde("schaf", 1, 3, 10, 15);
  verteile("baum", 16, 22, 4.5, 17, 38); verteile("fels", 6, 6, 2.5, 16, 38); verteile("gold", 5, 4, 2, 17, 38); verteile("busch", 6, 5, 2.5, 16, 36); verteile("apfel", 4, 5, 2.5, 14, 36);
  herde("hirsch", 3, 4, 17, 38); herde("schwein", 3, 3, 18, 38); herde("kuh", 2, 3, 18, 36);
  // Die weite Welt
  verteile("baum", 34, 30, 6, 40, 76); verteile("fels", 14, 8, 3, 40, 76); verteile("gold", 12, 6, 2.5, 40, 76); verteile("busch", 10, 6, 3, 38, 72); verteile("apfel", 9, 6, 3, 38, 72);
  herde("hirsch", 8, 4, 40, 74); herde("schwein", 6, 3, 40, 74); herde("kuh", 4, 3, 40, 70); herde("schaf", 4, 4, 38, 70);
  for (let k = 0; k < 7; k++) { const p = ort(25, 72, 9); if (p) gruppe("wasser", p[0], p[1], 9, 2.2); }
  gruppe("baum", MITTE, MITTE, 25, 34); gruppe("baum", MITTE, MITTE, 220, 78); gruppe("reisig", MITTE, MITTE, 4, 5.5);
  beginneStart();
}

const TYPEN = ["mutig","ängstlich","Spaßvogel","Schlafmütze"];
function neuerBewohner(x, y, beruf = null) {
  const name = NAMEN.find(n => !S.leute.some(l => l.name === n)) || "Gast " + (S.leute.length + 1);
  const v = () => 65 + Math.random() * 35;
  S.leute.push({name, jahre:18 + Math.floor(Math.random() * 17), x, y, beruf, typ:TYPEN[S.leute.length % 4], tun:null, last:null, hunger:v(), durst:v(), wach:v(), pause:0});
  return name;
}

// Materialien: [Name, Zeichen, ab Zeitalter]
const MAT = {bretter:["Bretter","🟫",0], leder:["Leder","👜",1], kohle:["Kohle","⚫",2], eisen:["Eisen","⛓️",2], ziegel:["Ziegel","🧱",3], stoff:["Stoff","🧶",3],
  kristall:["Kristall","💎",4], mana:["Mana","✨",4], stahl:["Stahl","🔩",5], zahnrad:["Zahnräder","⚙️",5], strom:["Strom","⚡",6], chips:["Chips","🔲",6], plasma:["Plasma","🟣",6], mondholz:["Mondholz","🌙",1], mithril:["Mithril","🔷",2]};
const reicht = k => S.holz >= (k.holz || 0) && S.essen >= (k.essen || 0) && S.stein >= (k.stein || 0) && S.gold >= (k.gold || 0) && S.xp >= (k.xp || 0) && Object.keys(MAT).every(m => !k[m] || (S.m?.[m] || 0) >= k[m]);
const zahle = k => { S.holz -= k.holz || 0; S.essen -= k.essen || 0; S.xp -= k.xp || 0; S.stein -= k.stein || 0; S.gold -= k.gold || 0; for (const m in MAT) if (k[m]) (S.m ||= {})[m] = (S.m[m] || 0) - k[m]; };
// Häuser: 1 = Zelt, 2 = Hütte, 3 = Steinhaus
const HAUS = [null, {name:"Kate", bild:"kate", betten:1}, {name:"Haus", bild:"haus", betten:2, holz:20, stein:5, dauer:14}, {name:"Großes Haus", bild:"grosshaus", betten:4, holz:40, stein:40, gold:10, dauer:30},
  {name:"Stadthaus", bild:"stadthaus", betten:8, bretter:60, stein:80, gold:40, dauer:30}, {name:"Turmhaus", bild:"turmhaus", betten:14, bretter:120, eisen:60, ziegel:60, gold:120, dauer:40}];
const GEBAEUDE = ["stall","muehle","baeckerei","fischerhuette","jagdhuette","huette","brunnen","lager","latrine","werkbank","wachhaus","leuchtfeuer"];
const anzahl = art => S.dinge.filter(d => d.art === art).length;
const wachPlaetze = () => 2 * anzahl("wachhaus") + 3 * anzahl("kaserne");
const betten = () => 8 + 4 * stufeVon("betten") + S.dinge.reduce((n, d) => n + (d.art === "huette" ? 2 * HAUS[d.stufe].betten : d.art === "herrenhaus" ? 12 : d.art === "rathaus" ? 8 : 0), 0);
const drinnen = l => !!l.ko || !!l.tun?.da && (l.tun.art === "schlafen" && l.tun.bett || !!l.tun.haus);

function hausAusbauen(d) {
  const n = HAUS[d.stufe + 1];
  if (d.art !== "huette" || !n || !reicht(n)) return false;
  zahle(n);
  Object.assign(d, {art:"bau", was:"huette", stufe:d.stufe + 1, fort:0, material:false});
  return true;
}
const radius = () => 6.8 + (FEUER[S.stufe].r + stufeVon("licht") - 6.8) * Math.min(1, S.glut / 40);   // nie so klein, dass kein Baum erreichbar ist
let LEUCHTEN = [], SCHALEN = [];
const imLicht = (x, y) => Math.hypot(x - MITTE, y - MITTE) <= radius() || hellBei(x, y);
// Leuchtfeuer dürfen ein Stück ins Dunkle gebaut werden.
const amRand = (x, y) => Math.hypot(x - MITTE, y - MITTE) <= radius() + 5 || RANDHELL[Math.round(y) * N + Math.round(x)] === 1;
const gebauterWeg = (x, y) => S.pfad[nr(x, y)] === -1;
const belegt = (x, y) => (x === MITTE && y === MITTE) || !!dingBei(x, y);
const istErntbar = d => !!d && !!ART_VON[d.art] && d.ruhe <= 0 && d.menge > 0;

/* ---------- Wege finden ---------- */
const sperrt = d => !!d && (d.art === "palisade" || d.art === "mauer" || d.art === "feuerschale" || d.art === "fels" || d.art === "wasser" || GEBAEUDE.includes(d.art) || d.art === "bau" && GEBAEUDE.includes(d.was) || d.art === "baum" || d.art === "gold" || d.art === "apfel");
const begehbar = (x, y) => x >= -1 && y >= -1 && x <= N && y <= N && !(x === MITTE && y === MITTE) && !sperrt(dingBei(x, y));
const NACHBARN = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const schritte = (x, y) => NACHBARN.filter(([a, b]) => begehbar(x + a, y + b) && (!a || !b || begehbar(x + a, y) && begehbar(x, y + b)));
const kosten = k => { const p = S.pfad[k]; return p === -1 ? .55 : p > 20 ? .75 : 1; };

// A*: vom Standort bis zur ersten Kachel, für die ziel(x, y) zutrifft.
function rein(h, e) { let i = h.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (h[p].f <= e.f) break; h[i] = h[p]; i = p; } h[i] = e; }
function raus(h) {
  const erst = h[0], e = h.pop();
  if (h.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1].f < h[c].f) c++; if (h[c].f >= e.f) break; h[i] = h[c]; i = c; } h[i] = e; }
  return erst;
}
function suche(sx, sy, ziel, zx, zy) {
  const offen = [{x:sx, y:sy, g:0, f:0, vor:null}], bester = new Map([[nr(sx, sy), 0]]);
  for (let n = 0; offen.length && n < 14000; n++) {
    const a = raus(offen);
    if (ziel(a.x, a.y)) { const weg = []; for (let p = a; p.vor; p = p.vor) weg.unshift([p.x, p.y]); return weg; }
    for (const [dx, dy] of schritte(a.x, a.y)) {
      const x = a.x + dx, y = a.y + dy, k = nr(x, y), g = a.g + (dx && dy ? 1.414 : 1) * kosten(k);
      if (bester.has(k) && bester.get(k) <= g) continue;
      bester.set(k, g); rein(offen, {x, y, g, f:g + Math.hypot(x - zx, y - zy) * .7, vor:a});
    }
  }
  return null;
}

// Weg bis neben (oder auf) ein Ziel der Größe g. at = gewünschter Standpunkt am Ende.
// Vom Lager aus erreichbare Kacheln: erspart teure Suchen nach Unerreichbarem (z. B. Bäume mitten im Wald).
let offenesLand = null;
const feldNr = (x, y) => (x + 1) * (N + 2) + y + 1;
function erreichbarVomLager() {
  if (offenesLand) return offenesLand;
  const o = new Uint8Array((N + 2) * (N + 2)), rand = [MITTE, MITTE + 1];
  o[feldNr(MITTE, MITTE + 1)] = 1;
  while (rand.length) { const y = rand.pop(), x = rand.pop(); for (const [a, b] of NACHBARN) { const u = x + a, v = y + b; if (u < -1 || v < -1 || u > N || v > N || o[feldNr(u, v)] || !begehbar(u, v) || a && b && !(begehbar(u, y) && begehbar(x, v))) continue; o[feldNr(u, v)] = 1; rand.push(u, v); } }
  return offenesLand = o;
}
function wegNach(l, x, y, g, at) {
  const sx = Math.round(l.x), sy = Math.round(l.y);
  const drauf = g === 1 && begehbar(x, y);
  const ziel = drauf ? (a, b) => a === x && b === y
    : (a, b) => a >= x - 1 && a <= x + g && b >= y - 1 && b <= y + g && !(a >= x && a < x + g && b >= y && b < y + g) && !((a < x || a >= x + g) && (b < y || b >= y + g));
  const offen = erreichbarVomLager();
  if (offen[feldNr(sx, sy)]) {
    let geht = false;
    for (let a = x - 1; a <= x + g && !geht; a++) for (let b = y - 1; b <= y + g && !geht; b++) geht = ziel(a, b) && !!offen[feldNr(a, b)];
    if (!geht) return null;
  }
  const weg = suche(sx, sy, ziel, x + (g - 1) / 2, y + (g - 1) / 2);
  if (!weg) return null;
  const [ex, ey] = weg.length ? weg[weg.length - 1] : [sx, sy];
  if (at && begehbar(Math.round(at[0]), Math.round(at[1]))) weg.push(at);
  else if (!drauf) weg.push([ex + Math.max(-.3, Math.min(.3, (x + (g - 1) / 2 - ex) * .3)), ey + Math.max(-.3, Math.min(.3, (y + (g - 1) / 2 - ey) * .3))]);
  return weg;
}

// Würde ein neues Hindernis jemanden oder etwas einsperren?
function sperrtEin(neu) {
  lege(neu);
  const gesehen = new Set([nr(MITTE, MITTE + 1)]), rand = [[MITTE, MITTE + 1]];
  while (rand.length) { const [x, y] = rand.pop(); for (const [a, b] of schritte(x, y)) { const k = nr(x + a, y + b); if (!gesehen.has(k)) { gesehen.add(k); rand.push([x + a, y + b]); } } }
  const erreichbar = d => { const g = groesseVon(d); for (let j = -1; j <= g; j++) for (let i = -1; i <= g; i++) if (gesehen.has(nr(d.x + i, d.y + j))) return true; return false; };
  const eng = S.leute.some(l => { const x = Math.round(l.x), y = Math.round(l.y); return begehbar(x, y) && !gesehen.has(nr(x, y)); })
    || S.dinge.some(d => (GEBAEUDE.includes(d.art) && !ORTE.includes(d.art) || d.art === "bau") && !erreichbar(d));
  const draussen = [...gesehen].some(k => { const x = ((k + 2048) % 4096 + 4096) % 4096 - 2048, y = (k - x) / 4096; return Math.hypot(x - MITTE, y - MITTE) > 14; });
  nimm(neu);
  return eng || !draussen;
}

/* ---------- Bewohner ---------- */
const weit = (l, x, y) => Math.hypot(x - l.x, y - l.y);
const andereBei = (l, art, x, y) => S.leute.filter(a => a !== l && a.tun && a.tun.art === art && a.tun.x === x && a.tun.y === y).length;
const auftrag = (art, x, y, befehl = false) => ({art, x, y, zeit:0, befehl});

// Nächstes passendes Ding, das man auch wirklich erreichen kann.
function naechstes(l, passt, art) {
  const liste = S.dinge.filter(passt).sort((a, b) => weit(l, a.x, a.y) - weit(l, b.x, b.y)).slice(0, 40);
  for (const d of liste) { const weg = wegNach(l, d.x, d.y, groesseVon(d)); if (weg) return {...auftrag(art, d.x, d.y), weg}; }
  return null;
}
const trinkbar = d => (d.art === "wasser" || d.art === "brunnen") && imLicht(d.x, d.y);

function plane(l) {
  const nachts = false, wache = l.beruf === "wache";
  if (l.last) return nachts && lagerVoll(l) ? nachtTreiben(l) : auftrag("bringen", MITTE, MITTE);
  if (l.durst < 30) { const a = naechstes(l, trinkbar, "trinken"); if (a) return a; }
  if (l.hunger < 30 && S.essen >= 3) return auftrag("essen", MITTE, MITTE);
  const bettFrei = d => (d.art === "huette" || wache && d.art === "wachhaus") && andereBei(l, "schlafen", d.x, d.y) < (d.art === "huette" ? HAUS[d.stufe].betten : 2);
  const muede = wache ? !nachts && l.wach < 50 : nachts && l.wach < (l.typ === "Schlafmütze" ? 85 : 45);     // Wachen schlafen tagsüber
  if (!nachts && l.blase < 20) { const a = kloGang(l); if (a) return a; }
  if (l.wach < 20 || muede)
    return (wache && naechstes(l, d => d.art === "wachhaus" && bettFrei(d), "schlafen")) || naechstes(l, bettFrei, "schlafen") || auftrag("schlafen", MITTE, MITTE);
  if (l.stelle) return arbeite(l, nachts);
  if (wache) {
    if (nachts && !(l.fackel > 15)) return auftrag("fackel", MITTE, MITTE);
    l.runde = (l.runde ?? Math.random() * 6.283) + .9;
    const r = radius() - 1.2;
    for (let k = 0; k < 8; k++) {
      const x = Math.round(MITTE + Math.cos(l.runde + k * .4) * r), y = Math.round(MITTE + Math.sin(l.runde + k * .4) * r);
      if (begehbar(x, y)) return auftrag("wachen", x, y);
    }
    return null;
  }
  if (istKind(l)) return nachts ? nachtTreiben(l) : null;
  if (nachts) return l.beruf && sammelZiel(l) || nachtTreiben(l);     // im Feuerschein geht das Leben weiter
  const darfBauen = !l.beruf || S.leute.every(o => o.beruf);
  if (l.beruf && darfBauen) { const eilt = naechstes(l, d => d.art === "bau" && !andereBei(l, "bauen", d.x, d.y), "bauen"); if (eilt) return eilt; }
  const kalt = !l.beruf && naechstes(l, d => d.art === "leuchtfeuer" && !d.an && !andereBei(l, "anzuenden", d.x, d.y), "anzuenden");
  if (kalt) return kalt;
  if (l.beruf) return sammelZiel(l);
  return naechstes(l, d => d.art === "bau" && (imLicht(d.x, d.y) || d.was === "leuchtfeuer") && andereBei(l, "bauen", d.x, d.y) < 2, "bauen")
    || (S.ausbau && andereBei(l, "bauen", MITTE, MITTE) < 3 ? auftrag("bauen", MITTE, MITTE) : null);
}

// Am gemerkten Ort weiterarbeiten; ist er leer, das Nächstgelegene daneben.
function sammelZiel(l) {
  const art = BERUFE[l.beruf].ziel;
  const nachts = nachtWert() > .5;
  if (art === "busch" && !nachts) { const j = jagdZiel(l); if (j) return j; }
  const passt = d => !PLATZ[d.art] && (d.art === art || art === "fels" && d.art === "steinmine" || art === "gold" && d.art === "goldmine" || art === "baum" && d.art === "holzhain" || art === "busch" && (d.art === "beet" || d.art === "apfel" || d.art === "fischerhuette") || art === "baum" && d.art === "reisig") && istErntbar(d) && imLicht(d.x, d.y) && (!nachts || sicher(d.x, d.y)) && andereBei(l, "sammeln", d.x, d.y) < (["baum","reisig","beet","apfel"].includes(d.art) ? 1 : 3);
  const o = l.ort;
  if (nachts) return naechstes(l, passt, "sammeln");
  if (o) {
    const d = dingBei(o[0], o[1]);
    if (d && passt(d)) { const weg = wegNach(l, d.x, d.y, groesseVon(d)); if (weg) return {...auftrag("sammeln", d.x, d.y), weg}; }
    const nah = S.dinge.filter(d => passt(d) && Math.hypot(d.x - o[0], d.y - o[1]) < 8).sort((a, b) => Math.hypot(a.x - o[0], a.y - o[1]) - Math.hypot(b.x - o[0], b.y - o[1]))[0];
    if (nah) { const weg = wegNach(l, nah.x, nah.y, groesseVon(nah)); if (weg) { l.ort = [nah.x, nah.y]; return {...auftrag("sammeln", nah.x, nah.y), weg}; } }
  }
  const a = naechstes(l, passt, "sammeln");
  if (a) { if (o) melde(`${l.name}: ${NAME_VON[art]} dort ist abgebaut.`); l.ort = [a.x, a.y]; }
  else if (!l.ohne) { l.ohne = true; melde(`${l.name} findet im Licht kein ${BERUFE[l.beruf].name} mehr.`); }
  if (a) l.ohne = false;
  return a;
}

// Ein Stück weitergehen. true = angekommen, false = unterwegs, null = kein Weg.
function reise(l, a, dt, tempo, x, y, g, at) {
  if (!a.weg || a.wegZu !== undefined && a.wegZu !== x + "," + y) a.weg = wegNach(l, x, y, g, at);
  a.wegZu = x + "," + y;
  if (!a.weg) return null;
  let rest = tempo * dt * (gebauterWeg(Math.round(l.x), Math.round(l.y)) ? 1.4 : 1);
  while (a.weg.length) {
    const [px, py] = a.weg[0];
    const kx = Math.round(px), ky = Math.round(py);
    if (!begehbar(kx, ky) && (kx !== Math.round(l.x) || ky !== Math.round(l.y))) { a.weg = null; return false; }   // inzwischen verbaut
    const dx = px - l.x, dy = py - l.y, e = Math.hypot(dx, dy);
    if (e > rest) { l.x += dx / e * rest; l.y += dy / e * rest; break; }
    l.x = px; l.y = py; rest -= e; a.weg.shift();
  }
  const k = nr(Math.round(l.x), Math.round(l.y));
  if (k !== l.kachel) { l.kachel = k; if (S.pfad[k] !== -1 && !dingBei(Math.round(l.x), Math.round(l.y))) S.pfad[k] = Math.min(60, (S.pfad[k] || 0) + 1); }
  return !a.weg.length;
}

const baustelle = (x, y) => x === MITTE && y === MITTE ? S.ausbau : (dingBei(x, y)?.art === "bau" ? dingBei(x, y) : null);
const dauer = b => b === S.ausbau ? [0, 20, 35, 60, 90, 120][S.stufe] : b.was === "huette" && b.stufe > 1 ? HAUS[b.stufe].dauer : BAUTEN[b.was].dauer;

function fertig(b) {
  if (b === S.ausbau) { S.ausbau = null; S.stufe++; S.glut = 100; effekt({art:"lodern", x:MITTE, y:MITTE}); melde("Das Feuer lodert auf. Die Dunkelheit weicht zurück."); }
  else {
    const [mx, my] = mitte(b);
    effekt({art:"staub", x:mx, y:my, g:groesseVon(b)});
    if (b.was === "weg") { S.pfad[nr(b.x, b.y)] = -1; nimm(b); }
    else {
      b.art = b.was; b.ruhe = b.was === "beet" ? RUHE.beet : 0; delete b.was; delete b.fort; delete b.material;
      if (b.art === "huette") b.stufe ||= 1;
      if (b.art !== "baum" && VORRAT[b.art]) b.menge = VORRAT[b.art];
      if (b.art === "stall" && !imStall(b).length) fuelleStall(b);
      if (b.art === "leuchtfeuer") { b.an = true; LEUCHTEN.push(b); }
      ton("bau");
      melde((b.art === "huette" ? HAUS[b.stufe].name : BAUTEN[b.art].name) + " ist fertig.");
    }
  }
  anzeige(); sichern();
}

function lebe(l, i, dt) {
  const schlaeft = l.tun?.art === "schlafen" && l.tun.da;
  const k = schlaeft ? .4 : 1;
  l.hunger = Math.max(0, l.hunger - k * dt / 2.6);
  l.durst = Math.max(0, l.durst - k * dt / 2.0);
  if (!schlaeft) l.wach = Math.max(0, l.wach - dt / 3.6);
  l.pause = Math.max(0, l.pause - dt);
  l.blase = Math.max(0, (l.blase ?? 50 + Math.random() * 50) - dt / 4);

  if (l.ko) return;
  const t0 = l.tun;
  if (l.schreck > 0) { l.schreck -= dt; return; }          // vor Schreck erstarrt
  if (t0 && nachtWert() > .6 && l.beruf !== "wache" && ["sammeln","anzuenden","bauen","werkeln","jagen"].includes(t0.art) && !t0.befehl && !sicher(t0.x, t0.y)) { l.tun = null; }
  if (t0 && nachtWert() < .3 && t0.art === "nacht") l.tun = null;
  if (t0 && !["trinken","essen","schlafen","klo","hoehle"].includes(t0.art) && ((l.durst < 8 && !t0.durstig) || (l.hunger < 8 && S.essen >= 3) || l.wach < 4)) {
    if (l.durst < 8 && !S.dinge.some(trinkbar)) t0.durstig = true; else l.tun = null;
  }
  if (!l.tun && l.pause <= 0) { l.tun = plane(l); if (!l.tun) l.pause = 1; }

  let tempo = l.hunger <= 0 || l.durst <= 0 || l.wach <= 0 ? .9 : 1.7 * vielfaltBonus() * (1 + .08 * stufeVon("stiefel")) * (hatSchatz("feder") ? 1.12 : 1) * (istAlt(l) ? .85 : 1) * (l.frost ? .55 : 1) * stadtTempo() * heldTempo(l) * (1 + .12 * pow("flink"));
  if (l.angst > 0) { l.angst -= dt; tempo = 2.6; }
  if (l.beruf === "wache" && nachtWert() > .5 && l.fackel > 0) l.fackel -= dt * 1.6 / (1 + .3 * stufeVon("fackeln"));
  l.fackelt = !istKind(l);
  if (l.beruf !== "wache" && !kaempfer(l) && !l.tun?.befehl && !l.tun?.flucht && MONSTER.length && MONSTER.some(m => Math.hypot(m.x - l.x, m.y - l.y) < 3.5) && Math.hypot(l.x - MITTE, l.y - MITTE) > 4) l.tun = {art:"gehen", x:MITTE + Math.round(Math.random() * 4 - 2), y:MITTE + 2, zeit:0, flucht:true};
  if (l.tun?.art === "hoehle") return inDerHoehle(l, l.tun, dt, tempo);
  if ((l.beruf === "wache" || kaempfer(l)) && wacheKampf(l, dt, tempo)) return;
  if (l.tun?.art === "angriff") { const z = feindMit(l.tun.ziel); if (z) return kaempfe(l, l.tun, z, dt, tempo); l.tun = null; return; }
  const a = l.tun, wx = MITTE + Math.cos(i * 2.4) * 1.5, wy = MITTE + Math.sin(i * 2.4) * 1.5;
  // Am Feuer: jeder hat seinen Platz im Ring.
  // Ist der eigene Platz verbaut, geht auch jeder andere am Feuer.
  const zumFeuer = () => {
    let r = a.anders ? null : reise(l, a, dt, tempo, Math.round(wx), Math.round(wy), 1, [wx, wy]);
    if (r === null) { a.anders = true; r = reise(l, a, dt, tempo, MITTE, MITTE, 1); }
    if (r === null) { l.x = MITTE; l.y = MITTE + 1; }       // von nachgewachsenen Bäumen eingeschlossen
    return r;
  };
  const weg = () => { l.tun = null; };
  const unterwegs = r => { if (r === null) { weg(); l.pause = 2; } return r !== true; };
  const eile = dt * (tempo > 1 ? 1 : .5);

  if (!a) { if (weit(l, wx, wy) > .2) { const h = l.heim || (l.heim = {}); if (reise(l, h, dt, tempo, Math.round(wx), Math.round(wy), 1, [wx, wy]) !== false) l.heim = null; } return; }
  l.heim = null;
  if (a.art === "erkunden") return erkunde(l, a, dt, tempo);
  if (a.art === "gehen") { if (!unterwegs(reise(l, a, dt, tempo, a.x, a.y, 1)) && (a.da = true) && (a.zeit += dt) > 20) weg(); return; }
  if (a.art === "bringen") {
    if (!l.last) return weg();
    if (a.ziel === undefined) {
      const s = speicherFuer(l);
      a.ziel = s ? 1 : 0; a.zeit = 0;
      if (s) { a.x = s.x; a.y = s.y; }
    }
    let lager = null;
    if (a.ziel) {
      lager = dingBei(a.x, a.y);
      if (!SPEICHER[lager?.art]) { a.ziel = undefined; a.weg = null; return; }
      const r = reise(l, a, dt, tempo, a.x, a.y, 2);
      if (r === null) { a.ziel = 0; a.x = a.y = MITTE; return; }
      if (!r) return;
      a.da = true; a.voll = false; a.haus = true;
      if ((a.zeit += dt) < 1.5) return;
      if (a.voll) {                  // warten, bis eingesammelt wird oder anderswo Platz ist
        if (nachtWert() > .6) return weg();
        const anderes = speicherFuer(l); if (anderes !== lager && fuellung(anderes) < KAP) { a.ziel = undefined; a.weg = null; a.da = false; }
        return;
      }
    } else if (unterwegs(zumFeuer())) return;
    let menge = Math.round((l.menge || TRAGEN[l.last]) * ertrag(l.last));
    if (l.last === "essen") {
      let sorte = l.sorte || "Beeren";
      if (sorte === "Weizen" && besetzt("muehle") && besetzt("baeckerei")) { sorte = "Brot"; menge += 2; }
      liefere(sorte, menge); l.sorte = null;
      if (lager) S.essen -= menge;          // liegt im Speicher, bis du es abholst
    } else if (!lager) S[l.last] += menge;
    if (lager) (lager.inhalt ||= {})[l.last] = (lager.inhalt[l.last] || 0) + menge;
    effekt({art:"text", x:l.x, y:l.y, text:`+${menge} ${BERUFE[l.last].bild}`}); l.last = null; weg();
    return;
  }
  if (a.art === "sammeln") {
    const d = dingBei(a.x, a.y);
    if (!istErntbar(d) || !imLicht(a.x, a.y)) return weg();
    if (unterwegs(reise(l, a, dt, tempo, a.x, a.y, groesseVon(d)))) return;
    a.da = true;
    if (d.art === "reisig") { l.last = "holz"; l.menge = d.menge; nimm(d); return weg(); }
    const vorher = Math.floor(a.zeit / .8); a.zeit += eile;
    if (Math.floor(a.zeit / .8) > vorher) { d.stoss = uhr; effekt({art:"splitter", x:a.x, y:a.y, was:d.art}); }
    if (a.zeit >= sammelZeit(d)) {
      l.sorte = {busch:"Beeren", beet:"Weizen", apfel:"Äpfel", fischerhuette:"Fisch"}[d.art];
      l.last = ART_VON[d.art]; l.menge = Math.min(TRAGEN[l.last] + stufeVon("koerbe"), d.menge); d.menge -= l.menge;
      if (d.menge <= 0) {
        if (d.art === "baum") { effekt({art:"fall", x:a.x, y:a.y, seite:l.x + -l.y > a.x - a.y ? -1 : 1}); d.art = "stumpf"; d.ruhe = 60; }
        else if (d.art === "beet") neuSaeen(d);
        else if (d.art === "holzhain") { d.menge = VORRAT.holzhain; d.ruhe = 90; }
        else if (d.art === "apfel") { d.menge = VORRAT.apfel; d.ruhe = 150; }     // trägt bald wieder
        else { effekt({art:"staub", x:a.x, y:a.y, g:1}); nimm(d); }
      }
      weg();
    }
    return;
  }
  if (a.art === "trinken") {
    if (unterwegs(reise(l, a, dt, tempo, a.x, a.y, 1))) return;
    a.da = true; a.zeit += dt;
    if (a.zeit >= 2.4) { l.durst = 100; weg(); }
    return;
  }
  if (a.art === "jagen") return jage(l, a, dt, tempo, weg);
  if (a.art === "anzuenden") {
    const d = dingBei(a.x, a.y);
    if (d?.art !== "leuchtfeuer" || d.an) return weg();
    if (!l.flamme) { if (!unterwegs(zumFeuer())) { l.flamme = true; a.weg = null; } return; }
    if (unterwegs(reise(l, a, dt, tempo, a.x, a.y, 1))) return;
    d.an = true; l.flamme = false; LEUCHTEN.push(d); effekt({art:"lodern", x:d.x, y:d.y}); melde("Ein Leuchtfeuer brennt. Neues Land liegt im Licht."); sichern(); return weg();
  }
  if (a.art === "fackel") { if (!unterwegs(zumFeuer())) { l.fackel = 100; weg(); } return; }
  if (a.art === "nacht") return nachtTun(l, a, dt, tempo, zumFeuer, weg);
  if (a.art === "klo") {
    const d = dingBei(a.x, a.y), haus = d?.art === "latrine";
    const r = reise(l, a, dt, tempo, a.x, a.y, 1);
    if (r === null) { l.blase = 100; return weg(); }
    if (!r) return;
    a.da = true; a.haus = haus; a.zeit += dt;
    if (a.zeit >= (haus ? 3 : 6)) { l.blase = 100; weg(); }
    return;
  }
  if (a.art === "werkeln") {
    if (!PLATZ[dingBei(a.x, a.y)?.art] || !l.stelle) return weg();
    if (unterwegs(reise(l, a, dt, tempo, a.x, a.y, 2))) return;
    a.da = true; a.haus = dingBei(a.x, a.y).art !== "holzhain";
    if ((a.zeit += dt) >= 15) weg();
    return;
  }
  if (a.art === "wachen") {
    if (l.beruf !== "wache") return weg();
    if (unterwegs(reise(l, a, dt, tempo, a.x, a.y, 1))) return;
    a.da = true;
    if ((a.zeit += dt) >= 3) weg();
    return;
  }
  if (a.art === "essen") {
    if (unterwegs(zumFeuer())) return;
    a.da = true; a.zeit += dt;
    if (a.zeit >= 2.8) { if (S.essen >= 3) { S.essen -= hatSchatz("horn") ? 2 : 3; l.hunger = 100; } else l.pause = 3; weg(); }
    return;
  }
  if (a.art === "schlafen") {
    const d = dingBei(a.x, a.y), imBett = d?.art === "huette" || d?.art === "wachhaus";
    if (unterwegs(imBett ? reise(l, a, dt, tempo, d.x, d.y, 2) : zumFeuer())) return;
    a.da = true; a.bett = imBett;
    l.wach = Math.min(100, l.wach + dt * (imBett ? 2.2 : 1.1));
    const not = (l.durst < 10 && S.dinge.some(trinkbar) || (l.hunger < 10 && S.essen >= 3)) && l.wach > 30;
    if (not || (l.wach >= 100 && (nachtWert() < .5 || a.befehl))) weg();
    return;
  }
  if (a.art === "bauen") {
    const b = baustelle(a.x, a.y);
    if (!b) return weg();
    if (!b.material && !l.traegt) {
      if (!unterwegs(zumFeuer())) { l.traegt = true; a.weg = null; }
      return;
    }
    const amFeuer = b === S.ausbau;
    if (unterwegs(amFeuer ? zumFeuer() : reise(l, a, dt, tempo, b.x, b.y, groesseVon(b)))) return;
    b.material = true; l.traegt = false; a.da = true;
    b.fort += eile * (heldKlasse(l) === "baumeister" ? 2.8 : 1) * (1 + .25 * stufeVon("bautempo")) * (1 + .5 * pow("bau")); a.zeit += eile;
    if (b.fort >= dauer(b)) { fertig(b); weg(); }
  }
}

let verblasst = 0;
function schritt(dt) {
  S.zeit += dt;
  S.glut = Math.max(0, S.glut - dt * (0.5 + 0.25 * Math.min(4, S.stufe)) / (1 + .1 * Math.min(3, anzahl("denkmal"))) / (1 + .2 * stufeVon("glut")) / (hatSchatz("stein") ? 1.3 : 1));
  while (S.glut <= 60 && S.holz >= 1) { S.holz -= 1; S.glut += 8; }
  for (const d of [...S.dinge]) if (d.ruhe > 0) { d.ruhe -= dt; if (d.ruhe <= 0 && d.art === "stumpf") nimm(d); }
  if ((S.reisig = (S.reisig || 0) + dt) > 30) {       // Reisig liegt immer irgendwo herum: keine Sackgasse
    S.reisig = 0;
    for (const d of S.dinge) if (d.art === "beet" && d.menge <= 0) neuSaeen(d);
    if (S.dinge.filter(d => d.art === "reisig").length < 4) for (let k = 0; k < 20; k++) {
      const w = Math.random() * 6.283, r = 3 + Math.random() * 3, x = Math.round(MITTE + Math.cos(w) * r), y = Math.round(MITTE + Math.sin(w) * r);
      if (!belegt(x, y) && !gebauterWeg(x, y)) { lege({art:"reisig", x, y, ruhe:0, menge:VORRAT.reisig}); break; }
    }
  }
  nachtSchritt(dt); tierSchritt(dt); kampfSchritt(dt); reichSchritt(); orteSchritt(dt); herzSchritt(dt); stadtSchritt(dt); chaosSchritt(dt);
  if ((verblasst += dt) > 25) { verblasst = 0; for (const k in S.pfad) if (S.pfad[k] > 0 && --S.pfad[k] <= 0) delete S.pfad[k]; }
  S.leute.forEach((l, i) => lebe(l, i, dt));

  ausbildungSchritt(dt);
}

/* ---------- Speichern ---------- */
const OHNE = new Set(["weg", "wegZu", "heim", "ohne", "schreck", "angst", "spass", "kachel", "stoss", "vu", "vv", "blick", "gang"]);
function sichern() { try { if (!abwesend) S.zuletzt = Date.now(); localStorage.setItem(KEY, JSON.stringify(S, function (k, v) { return OHNE.has(k) && typeof this === "object" && !(k === "weg" && this === S) ? undefined : v; })); } catch {} }
function neuSaeen(d) { d.menge = VORRAT.beet; d.ruhe = RUHE.beet; }
function laden() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.dinge) && Array.isArray(d.leute)) {
      S = d; S.pfad ||= {};
      ordne(); return true;
    }
  } catch {}
  neuesSpiel(); return false;
}
