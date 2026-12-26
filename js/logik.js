"use strict";
const N = 41, MITTE = 20, KEY = "bonfire-hollow-v3";
const NAMEN = ["Ada","Bruno","Cleo","Dario","Elin","Falk","Greta","Hugo","Ilka","Jonte","Kira","Lasse","Mila","Nils","Oda","Piet","Runa","Sven","Tilda","Ulf","Vera","Wim","Yara","Zeno"];
const BERUFE = {holz:{name:"Holz",bild:"🪵",ziel:"baum"}, essen:{name:"Essen",bild:"🍓",ziel:"busch"}, stein:{name:"Stein",bild:"🪨",ziel:"fels"}, wache:{name:"Wache",bild:"🛡️",ziel:null}};
const ART_VON = {baum:"holz", busch:"essen", beet:"essen", fels:"stein"};
const BAUTEN = {
  huette:{name:"Haus",bild:"🛖",holz:10,stein:0,dauer:8,g:2,hilfe:"Zelt, 1 Bett"},
  lager:{name:"Lager",bild:"📦",holz:30,stein:10,dauer:18,g:2,hilfe:"mehr Vorrat"},
  latrine:{name:"Latrine",bild:"🚽",holz:12,stein:2,dauer:8,g:1,hilfe:"spart Wege"},
  werkbank:{name:"Werkbank",bild:"🔨",holz:30,stein:15,dauer:20,g:2,hilfe:"sammeln schneller"},
  wachhaus:{name:"Wachhaus",bild:"🛡️",holz:35,stein:30,dauer:24,g:2,hilfe:"2 Wachen"},
  brunnen:{name:"Brunnen",bild:"💧",holz:10,stein:15,dauer:16,g:1,hilfe:"Trinken"},
  beet:{name:"Beet",bild:"🌱",holz:15,stein:0,dauer:8,g:1,hilfe:"Essen wächst"},
  fackel:{name:"Fackel",bild:"🕯️",holz:10,stein:2,dauer:4,g:1,hilfe:"mehr Licht"},
  weg:{name:"Weg",bild:"🟫",holz:0,stein:1,dauer:1.5,g:1,hilfe:"schneller"},
};
const FEUER = [null, {r:5.5}, {r:8,holz:60,stein:25}, {r:11,holz:120,stein:70}, {r:15,holz:220,stein:150}];
const RUHE = {baum:45, busch:25, fels:60, beet:14};

let S, wahl = null, gewaehlt = null;
let effekte = [], uhr = 0;                     // nur fürs Auge, wird nicht gespeichert
const FELD = new Map();
const nr = (x, y) => y * 4096 + x;
const groesseVon = d => d.art === "bau" ? BAUTEN[d.was].g : BAUTEN[d.art]?.g || 1;
const felder = (x, y, g) => { const a = []; for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) a.push([x + i, y + j]); return a; };
const dingBei = (x, y) => FELD.get(nr(x, y));
const mitte = d => { const o = (groesseVon(d) - 1) / 2; return [d.x + o, d.y + o]; };
function trage(d) { for (const [x, y] of felder(d.x, d.y, groesseVon(d))) FELD.set(nr(x, y), d); }
function lege(d) { S.dinge.push(d); trage(d); }
function nimm(d) { S.dinge.splice(S.dinge.indexOf(d), 1); for (const [x, y] of felder(d.x, d.y, groesseVon(d))) FELD.delete(nr(x, y)); }
function ordne() { FELD.clear(); for (const d of S.dinge) trage(d); }
const effekt = e => { if (effekte.length < 160) effekte.push({...e, t0:uhr}); };

function zufall(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function neuesSpiel() {
  const z = zufall(1 + Math.floor(Math.random() * 1e9));
  S = {holz:30, essen:40, stein:5, glut:80, stufe:1, dinge:[], leute:[], pfad:{}, zuzug:0, zeit:0, ausbau:null, saat:Math.floor(z()*1e9) + 1};
  FELD.clear(); gewaehlt = null; effekte = [];
  const setze = (art, x, y) => { if (x >= 0 && y >= 0 && x < N && y < N && Math.hypot(x - MITTE, y - MITTE) > 1.8 && !dingBei(x, y)) lege({art, x, y, ruhe:0}); };
  [[-3,2],[-4,2],[-3,3],[-4,3]].forEach(([x,y]) => setze("wasser", MITTE+x, MITTE+y));
  [[-4,-1],[-3,-3],[-4,0],[-2,-4]].forEach(([x,y]) => setze("baum", MITTE+x, MITTE+y));
  [[3,-2],[4,0],[3,2]].forEach(([x,y]) => setze("busch", MITTE+x, MITTE+y));
  [[1,4],[-1,4]].forEach(([x,y]) => setze("fels", MITTE+x, MITTE+y));
  for (const [art, n] of [["baum",330],["busch",80],["fels",70]])
    for (let i = 0; i < n; i++) {
      const x = Math.floor(z()*N), y = Math.floor(z()*N);
      if (art !== "baum" || Math.hypot(x - MITTE, y - MITTE) > 5) setze(art, x, y);
    }
  for (let i = 0; i < 3; i++) neuerBewohner(MITTE + (i - 1), MITTE + 1.3, ["holz","essen",null][i]);
}

function neuerBewohner(x, y, beruf = null) {
  const name = NAMEN.find(n => !S.leute.some(l => l.name === n)) || "Gast " + (S.leute.length + 1);
  const v = () => 65 + Math.random() * 35;
  S.leute.push({name, x, y, beruf, tun:null, last:null, hunger:v(), durst:v(), wach:v(), pause:0});
  return name;
}

// Häuser: 1 = Zelt, 2 = Hütte, 3 = Steinhaus
const HAUS = [null, {name:"Zelt", bild:"zelt", betten:1}, {name:"Hütte", bild:"huette", betten:2, holz:20, stein:5, dauer:14}, {name:"Steinhaus", bild:"steinhaus", betten:4, holz:40, stein:40, dauer:30}];
const GEBAEUDE = ["huette","brunnen","lager","latrine","werkbank","wachhaus"];
const anzahl = art => S.dinge.filter(d => d.art === art).length;
const lagerMax = () => 150 + 200 * anzahl("lager");
const wachPlaetze = () => 2 * anzahl("wachhaus");
const betten = () => 4 + S.dinge.reduce((n, d) => n + (d.art === "huette" ? HAUS[d.stufe].betten : 0), 0);
const drinnen = l => !!l.tun?.da && (l.tun.art === "schlafen" && l.tun.bett || !!l.tun.haus);

function hausAusbauen(d) {
  const n = HAUS[d.stufe + 1];
  if (d.art !== "huette" || !n || S.holz < n.holz || S.stein < n.stein) return false;
  S.holz -= n.holz; S.stein -= n.stein;
  Object.assign(d, {art:"bau", was:"huette", stufe:d.stufe + 1, fort:0, material:false});
  return true;
}
const radius = () => 4.8 + (FEUER[S.stufe].r - 4.8) * Math.min(1, S.glut / 40);   // nie so klein, dass kein Baum erreichbar ist
const imLicht = (x, y) => Math.hypot(x - MITTE, y - MITTE) <= radius() ||
  S.dinge.some(d => d.art === "fackel" && Math.hypot(x - d.x, y - d.y) <= 3);
const gebauterWeg = (x, y) => S.pfad[nr(x, y)] === -1;
const belegt = (x, y) => (x === MITTE && y === MITTE) || !!dingBei(x, y);
const istErntbar = d => d && d.ruhe <= 0 && ART_VON[d.art];

/* ---------- Wege finden ---------- */
const sperrt = d => !!d && (d.art === "fels" || d.art === "wasser" || GEBAEUDE.includes(d.art) || d.art === "bau" && GEBAEUDE.includes(d.was) || d.art === "baum" && d.ruhe <= 0);
const begehbar = (x, y) => x >= -1 && y >= -1 && x <= N && y <= N && !(x === MITTE && y === MITTE) && !sperrt(dingBei(x, y));
const NACHBARN = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const schritte = (x, y) => NACHBARN.filter(([a, b]) => begehbar(x + a, y + b) && (!a || !b || begehbar(x + a, y) && begehbar(x, y + b)));
const kosten = k => { const p = S.pfad[k]; return p === -1 ? .55 : p > 20 ? .75 : 1; };

// A*: vom Standort bis zur ersten Kachel, für die ziel(x, y) zutrifft.
function suche(sx, sy, ziel, zx, zy) {
  const offen = [{x:sx, y:sy, g:0, f:0, vor:null}], bester = new Map([[nr(sx, sy), 0]]);
  for (let n = 0; offen.length && n < 2500; n++) {
    let i = 0; for (let j = 1; j < offen.length; j++) if (offen[j].f < offen[i].f) i = j;
    const a = offen[i]; offen[i] = offen[offen.length - 1]; offen.pop();
    if (ziel(a.x, a.y)) { const weg = []; for (let p = a; p.vor; p = p.vor) weg.unshift([p.x, p.y]); return weg; }
    for (const [dx, dy] of schritte(a.x, a.y)) {
      const x = a.x + dx, y = a.y + dy, k = nr(x, y), g = a.g + (dx && dy ? 1.414 : 1) * kosten(k);
      if (bester.has(k) && bester.get(k) <= g) continue;
      bester.set(k, g); offen.push({x, y, g, f:g + Math.hypot(x - zx, y - zy) * .6, vor:a});
    }
  }
  return null;
}

// Weg bis neben (oder auf) ein Ziel der Größe g. at = gewünschter Standpunkt am Ende.
function wegNach(l, x, y, g, at) {
  const sx = Math.round(l.x), sy = Math.round(l.y);
  const drauf = g === 1 && begehbar(x, y);
  const ziel = drauf ? (a, b) => a === x && b === y
    : (a, b) => a >= x - 1 && a <= x + g && b >= y - 1 && b <= y + g && !(a >= x && a < x + g && b >= y && b < y + g) && !((a < x || a >= x + g) && (b < y || b >= y + g));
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
    || S.dinge.some(d => (GEBAEUDE.includes(d.art) || d.art === "bau") && !erreichbar(d));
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
  const liste = S.dinge.filter(passt).sort((a, b) => weit(l, a.x, a.y) - weit(l, b.x, b.y)).slice(0, 5);
  for (const d of liste) { const weg = wegNach(l, d.x, d.y, groesseVon(d)); if (weg) return {...auftrag(art, d.x, d.y), weg}; }
  return null;
}
const trinkbar = d => (d.art === "wasser" || d.art === "brunnen") && imLicht(d.x, d.y);

function plane(l) {
  if (l.last) return auftrag("bringen", MITTE, MITTE);
  const nachts = nachtWert() > .5, wache = l.beruf === "wache";
  if (l.blase < 25) {
    const a = naechstes(l, d => d.art === "latrine" && !andereBei(l, "klo", d.x, d.y), "klo");
    if (a) return a;
    const w = Math.random() * 6.283;                     // sonst ab ins Gebüsch
    return auftrag("klo", Math.round(MITTE + Math.cos(w) * 4), Math.round(MITTE + Math.sin(w) * 4));
  }
  if (l.durst < 30) { const a = naechstes(l, trinkbar, "trinken"); if (a) return a; }
  if (l.hunger < 30 && S.essen >= 3) return auftrag("essen", MITTE, MITTE);
  const bettFrei = d => (d.art === "huette" || wache && d.art === "wachhaus") && andereBei(l, "schlafen", d.x, d.y) < (d.art === "huette" ? HAUS[d.stufe].betten : 2);
  if (l.wach < 20 || (wache ? !nachts && l.wach < 50 : nachts && l.wach < 80))     // Wachen schlafen tagsüber
    return (wache && naechstes(l, d => d.art === "wachhaus" && bettFrei(d), "schlafen")) || naechstes(l, bettFrei, "schlafen") || auftrag("schlafen", MITTE, MITTE);
  if (wache) {
    l.runde = (l.runde ?? Math.random() * 6.283) + .9;
    const r = radius() - 1.2;
    for (let k = 0; k < 8; k++) {
      const x = Math.round(MITTE + Math.cos(l.runde + k * .4) * r), y = Math.round(MITTE + Math.sin(l.runde + k * .4) * r);
      if (begehbar(x, y)) return auftrag("wachen", x, y);
    }
    return null;
  }
  if (l.beruf) {
    const art = BERUFE[l.beruf].ziel;
    return naechstes(l, d => d.ruhe <= 0 && (d.art === art || (art === "busch" && d.art === "beet")) && imLicht(d.x, d.y) && !andereBei(l, "sammeln", d.x, d.y), "sammeln");
  }
  return naechstes(l, d => d.art === "bau" && imLicht(d.x, d.y) && andereBei(l, "bauen", d.x, d.y) < 2, "bauen")
    || (S.ausbau && andereBei(l, "bauen", MITTE, MITTE) < 3 ? auftrag("bauen", MITTE, MITTE) : null)
    || naechstes(l, d => d.art === "werkbank" && andereBei(l, "werkeln", d.x, d.y) < 2, "werkeln");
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
const dauer = b => b === S.ausbau ? [0, 20, 35, 60][S.stufe] : b.was === "huette" && b.stufe > 1 ? HAUS[b.stufe].dauer : BAUTEN[b.was].dauer;

function fertig(b) {
  if (b === S.ausbau) { S.ausbau = null; S.stufe++; S.glut = 100; effekt({art:"lodern", x:MITTE, y:MITTE}); melde("Das Feuer lodert auf. Die Dunkelheit weicht zurück."); }
  else {
    const [mx, my] = mitte(b);
    effekt({art:"staub", x:mx, y:my, g:groesseVon(b)});
    if (b.was === "weg") { S.pfad[nr(b.x, b.y)] = -1; nimm(b); }
    else {
      b.art = b.was; b.ruhe = b.was === "beet" ? RUHE.beet : 0; delete b.was; delete b.fort; delete b.material;
      if (b.art === "huette") b.stufe ||= 1;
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
  l.blase = Math.max(0, (l.blase ?? 60 + i * 13 % 40) - k * dt / 3.2);

  const t0 = l.tun;
  if (t0 && !["trinken","essen","schlafen","klo"].includes(t0.art) && ((l.durst < 8 && !t0.durstig) || (l.hunger < 8 && S.essen >= 3) || l.wach < 4)) {
    if (l.durst < 8 && !S.dinge.some(trinkbar)) t0.durstig = true; else l.tun = null;
  }
  if (!l.tun && l.pause <= 0) { l.tun = plane(l); if (!l.tun) l.pause = 1; }

  const tempo = l.hunger <= 0 || l.durst <= 0 || l.wach <= 0 ? .9 : 1.7;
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
  if (a.art === "gehen") { if (!unterwegs(reise(l, a, dt, tempo, a.x, a.y, 1)) && (a.da = true) && (a.zeit += dt) > 20) weg(); return; }
  if (a.art === "bringen") {
    if (!l.last) return weg();
    if (a.ziel === undefined) {       // nächstes Lager, falls näher als das Feuer
      const lager = S.dinge.filter(d => d.art === "lager").sort((p, q) => weit(l, p.x, p.y) - weit(l, q.x, q.y))[0];
      a.ziel = lager && weit(l, lager.x, lager.y) < weit(l, MITTE, MITTE) ? 1 : 0;
      if (a.ziel) { a.x = lager.x; a.y = lager.y; }
    }
    if (a.ziel) {
      const r = reise(l, a, dt, tempo, a.x, a.y, 2);
      if (r === null) { a.ziel = 0; a.x = a.y = MITTE; return; }
      if (!r) return;
      a.da = a.haus = true;
      if ((a.zeit += dt) < 1.5) return;
    } else if (unterwegs(zumFeuer())) return;
    const menge = l.last === "stein" ? 3 : 5;
    S[l.last] = Math.max(S[l.last], Math.min(lagerMax(), S[l.last] + menge));
    effekt({art:"text", x:l.x, y:l.y, text:`+${menge} ${BERUFE[l.last].bild}`}); l.last = null; weg();
    return;
  }
  if (a.art === "sammeln") {
    const d = dingBei(a.x, a.y);
    if (!istErntbar(d) || !imLicht(a.x, a.y)) return weg();
    if (unterwegs(reise(l, a, dt, tempo, a.x, a.y, 1))) return;
    a.da = true;
    const vorher = Math.floor(a.zeit / .8); a.zeit += eile;
    if (Math.floor(a.zeit / .8) > vorher) { d.stoss = uhr; effekt({art:"splitter", x:a.x, y:a.y, was:d.art}); }
    if (a.zeit >= (anzahl("werkbank") ? 2.3 : 3.2)) {
      if (d.art === "baum") effekt({art:"fall", x:a.x, y:a.y, seite:l.x + -l.y > a.x - a.y ? -1 : 1});
      d.ruhe = RUHE[d.art]; l.last = ART_VON[d.art]; weg();
    }
    return;
  }
  if (a.art === "trinken") {
    if (unterwegs(reise(l, a, dt, tempo, a.x, a.y, 1))) return;
    a.da = true; a.zeit += dt;
    if (a.zeit >= 2.4) { l.durst = 100; weg(); }
    return;
  }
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
    if (dingBei(a.x, a.y)?.art !== "werkbank" || S.ausbau || S.dinge.some(d => d.art === "bau")) return weg();
    if (unterwegs(reise(l, a, dt, tempo, a.x, a.y, 2))) return;
    a.da = a.haus = true;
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
    if (a.zeit >= 2.8) { if (S.essen >= 3) { S.essen -= 3; l.hunger = 100; } else l.pause = 3; weg(); }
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
    b.fort += eile; a.zeit += eile;
    if (b.fort >= dauer(b)) { fertig(b); weg(); }
  }
}

let verblasst = 0;
function schritt(dt) {
  S.zeit += dt;
  S.glut = Math.max(0, S.glut - dt * (0.5 + 0.25 * S.stufe));
  while (S.glut <= 60 && S.holz >= 1) { S.holz -= 1; S.glut += 8; }
  for (const d of S.dinge) if (d.ruhe > 0) d.ruhe -= dt;
  if ((verblasst += dt) > 25) { verblasst = 0; for (const k in S.pfad) if (S.pfad[k] > 0 && --S.pfad[k] <= 0) delete S.pfad[k]; }
  S.leute.forEach((l, i) => lebe(l, i, dt));

  if (S.leute.length < betten() && S.essen >= 10 && S.glut >= 40) {
    S.zuzug += dt;
    if (S.zuzug >= 45) {
      S.zuzug = 0;
      for (let versuch = 0; versuch < 20; versuch++) {
        const w = Math.random() * 2 * Math.PI, r = radius() + .5, x = Math.round(MITTE + Math.cos(w) * r), y = Math.round(MITTE + Math.sin(w) * r);
        if (!begehbar(x, y) || !suche(x, y, (a, b) => Math.hypot(a - MITTE, b - MITTE) < 2, MITTE, MITTE)) continue;
        melde(neuerBewohner(x, y) + " hat dein Feuer gesehen und bleibt."); break;
      }
    }
  } else S.zuzug = 0;
}

/* ---------- Speichern ---------- */
const OHNE = new Set(["weg", "wegZu", "heim", "kachel", "stoss", "vu", "vv", "blick", "gang"]);
function sichern() { try { localStorage.setItem(KEY, JSON.stringify(S, function (k, v) { return OHNE.has(k) && typeof this === "object" && !(k === "weg" && this === S) ? undefined : v; })); } catch {} }
function laden() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.dinge) && Array.isArray(d.leute)) {
      S = d; S.pfad ||= {};
      for (const x of S.dinge) if (x.art === "huette") x.stufe ||= 2;     // Hütten aus älteren Spielständen
      ordne(); return true;
    }
  } catch {}
  neuesSpiel(); return false;
}
