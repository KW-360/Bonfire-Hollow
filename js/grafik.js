"use strict";
/* ---------- Grundlagen ---------- */
const canvas = document.getElementById("feld"), g0 = canvas.getContext("2d");
let g = g0;
const licht = document.createElement("canvas"), lg = licht.getContext("2d");
const HB = 46, HH = 23, RAND = 10, MENSCH = .72;
const iso = (x, y) => [(x - y) * HB, (x + y) * HH];
const gitter = (wx, wy) => [(wx / HB + wy / HH) / 2, (wy / HH - wx / HB) / 2];
const kam = {x:0, y:iso(MITTE, MITTE)[1] - 20, z:1};
let W = 0, H = 0, DPR = 1;
function groesse() {
  DPR = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  canvas.width = W * DPR; canvas.height = H * DPR;
  licht.width = Math.ceil(W / 3); licht.height = Math.ceil(H / 3);
  if (W < 600) kam.z = Math.min(kam.z, .7);
}
const schirm = (x, y) => { const [a, b] = iso(x, y); return [(a - kam.x) * kam.z + W/2, (b - kam.y) * kam.z + H/2]; };
const welt = (px, py) => gitter((px - W/2) / kam.z + kam.x, (py - H/2) / kam.z + kam.y);
const klemm = k => Math.max(0, Math.min(1, k)), misch = (a, b, k) => a + (b - a) * k;

function oval(x, y, rx, ry, farbe, w = 0) { g.fillStyle = farbe; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), w, 0, 7); g.fill(); }
function poly(farbe, ...p) { g.fillStyle = farbe; g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length; i++) g.lineTo(...p[i]); g.closePath(); g.fill(); }
function linie(farbe, dicke, ...p) { g.strokeStyle = farbe; g.lineWidth = dicke; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length; i++) g.lineTo(...p[i]); g.stroke(); }
function form(farbe, male) { g.fillStyle = farbe; g.beginPath(); male(); g.fill(); }
function verlauf(x0, y0, x1, y1, ...f) { const v = g.createLinearGradient(x0, y0, x1, y1); f.forEach((c, i) => v.addColorStop(i / (f.length - 1), c)); return v; }
function rund(x, y, r, ...f) { const v = g.createRadialGradient(x, y, 0, x, y, r); f.forEach((c, i) => v.addColorStop(i / (f.length - 1), c)); return v; }

/* ---------- Bilder: eigene Dateien aus assets.js oder gezeichnete Platzhalter ---------- */
const eigene = {};
for (const [name, a] of Object.entries(window.ASSETS || {})) {
  const bild = new Image();
  bild.onload = () => { const w = a.breite || bild.width, h = w * bild.height / bild.width; eigene[name] = {c:bild, w, h, ax:w / 2, ay:h * (a.fuss ?? 1), eigen:true}; };
  bild.src = a.datei;
}
function vorlage(w, h, ax, ay, male) {
  const c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2;
  g = c.getContext("2d"); g.scale(2, 2); g.translate(ax, ay); male(); g = g0;
  return {c, w, h, ax, ay};
}
const platzhalter = {};
const sprite = name => eigene[name] || platzhalter[name];
const setze = (name, x = 0, y = 0, k = 1) => { const s = sprite(name); g.drawImage(s.c, x - s.ax * k, y - s.ay * k, s.w * k, s.h * k); };

function laubbaum(name, farben, saat) {
  platzhalter[name] = vorlage(130, 165, 65, 152, () => {
    const z = zufall(saat);
    form(verlauf(-10, 0, 10, 0, "#8a5c34", "#4a2f18"), () => { g.moveTo(-12, 2); g.quadraticCurveTo(-5, -8, -6, -52); g.lineTo(6, -52); g.quadraticCurveTo(5, -8, 13, 2); g.quadraticCurveTo(0, -4, -12, 2); });
    for (const [x, y, r] of [[-27,-62,29],[27,-64,28],[0,-54,31],[-16,-92,30],[18,-94,27],[0,-114,25]]) {
      oval(x, y, r, r * .92, rund(x - r * .35, y - r * .4, r * 1.5, farben[2], farben[1], farben[0]));
      for (let i = 0; i < 46; i++) { const a = z() * 6.283, d = Math.sqrt(z()) * r; oval(x + Math.cos(a) * d, y + Math.sin(a) * d * .9, 3.4, 2.1, (Math.cos(a - 4) > .2 ? farben[3] : farben[0]) + "99", z() * 3); }
    }
  });
}
laubbaum("laubbaum1", ["#2f6a36","#4f9442","#85c353","#bfe374"], 11);
laubbaum("laubbaum2", ["#3a6b2c","#64963a","#98c246","#d0e268"], 22);
laubbaum("laubbaum3", ["#24604a","#3b8a5c","#64b46c","#a6d98a"], 33);
for (const [name, k] of [["tanne1", 1], ["tanne2", .86]]) platzhalter[name] = vorlage(110, 170, 55, 156, () => {
  g.scale(k, k); g.fillStyle = "#5c3d22"; g.fillRect(-5, -22, 10, 24);
  for (let i = 0; i < 4; i++) {
    const y = -(16 + i * 27), w = 44 - i * 8;
    form(verlauf(-w, y, w, y, "#5d9b4a", "#356d3c", "#24503a"), () => { g.moveTo(0, y - 50); g.quadraticCurveTo(w * .35, y - 18, w, y); g.quadraticCurveTo(w * .6, y + 2, w * .5, y + 9); g.quadraticCurveTo(w * .2, y + 2, 0, y + 12); g.quadraticCurveTo(-w * .25, y + 2, -w * .55, y + 9); g.quadraticCurveTo(-w * .6, y + 2, -w, y); g.quadraticCurveTo(-w * .35, y - 18, 0, y - 50); });
  }
});
const BAEUME = ["laubbaum1","tanne1","laubbaum2","laubbaum3","tanne2","laubbaum1"];
platzhalter.stumpf = vorlage(40, 30, 20, 18, () => { poly("#5c3d22", [-9,0], [-8,-9], [8,-9], [9,0]); oval(0, 0, 9, 4, "#5c3d22"); oval(0, -9, 8, 4, "#c0915a"); oval(0, -9, 4, 2, "#8a5a32"); });
const felsBlock = (x, y, w, h, f) => {
  const A=[x-w,y], B=[x-w*.75,y-h*.72], C=[x-w*.12,y-h], D=[x+w*.62,y-h*.78], E=[x+w,y-h*.1], F=[x+w*.45,y+h*.22], G=[x-w*.45,y+h*.18], M=[x+w*.08,y-h*.5];
  poly(f[1], A,B,C,D,E,F,G); poly(f[0], B,C,D,M); poly(f[0]+"99", A,B,M,G); poly(f[2], M,D,E,F); linie("#4a4f5455", 1.2, A,B,C,D,E,F,G,A); linie("#ffffff66", 1.2, B,C,D);
};
for (const [name, gold] of [["fels", false], ["gold", true]]) platzhalter[name] = vorlage(80, 70, 40, 52, () => {
  const f = gold ? ["#b9a58a","#8d7a62","#5f5040"] : ["#d7d5cc","#a3a5a1","#6e7377"];
  felsBlock(-2, -5, 25, 34, f); felsBlock(19, 0, 15, 20, f); felsBlock(-21, 2, 11, 13, f);
  if (gold) for (const [x, y, r] of [[-10,-24,6],[4,-12,5],[14,-6,4],[-20,-3,3.5],[2,-31,3.5]]) { poly("#ffc727", [x-r,y], [x,y-r], [x+r,y], [x,y+r*.8]); poly("#fff1a8", [x-r,y], [x,y-r], [x,y]); }
});
platzhalter.reisig = vorlage(40, 26, 20, 16, () => { for (const [a, b, c, d] of [[-13,2,10,-5],[-10,-5,13,3],[-4,6,6,-9],[-12,-1,4,5]]) { linie("#6b4424", 3, [a,b], [c,d]); linie("#8a5c34", 2, [(a+c)/2,(b+d)/2], [(a+c)/2+4,(b+d)/2-6]); } });
platzhalter.leuchtfeuer = vorlage(70, 90, 35, 70, () => {
  poly("#8d9094", [-22,4], [-16,-26], [16,-26], [22,4], [0,12]); poly("#b9bcbe", [-22,4], [-16,-26], [0,-22], [0,12]); for (const y of [-15,-3]) linie("#6e737766", 1.5, [-19,y], [19,y]);
  poly("#4a4f55", [-24,-40], [24,-40], [14,-24], [-14,-24]); oval(0, -40, 24, 8, "#2e3338"); linie("#6b4424", 6, [-14,-44], [12,-40]); linie("#8a5c34", 5, [-10,-38], [14,-45]);
});
for (const [name, voll] of [["busch", true], ["busch_leer", false]]) platzhalter[name] = vorlage(60, 50, 30, 36, () => {
  const z = zufall(4711);
  for (const [x, y, r] of [[-12,-8,13],[12,-8,13],[0,-15,15],[0,-5,13]]) oval(x, y, r, r * .85, rund(x - 5, y - 6, r * 1.6, "#8cc654", "#4f8f3c", "#2f6432"));
  if (voll) for (let i = 0; i < 9; i++) { const x = (z() - .5) * 34, y = -z() * 22; oval(x, y, 3.2, 3.2, "#d93456"); oval(x - 1, y - 1, 1, 1, "#ffd0d8"); }
});
for (const [name, reif] of [["beet", true], ["beet_leer", false]]) platzhalter[name] = vorlage(110, 80, 55, 45, () => {
  poly("#8a5c36", [0,-22], [44,0], [0,22], [-44,0]);
  for (const s of [-10, 0, 10]) linie("#6b4426", 4, [-20 + s, -s / 2 - 0], [s + 20, 20 - s / 2 - 20]);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = (i - j) * 9.5, y = (i + j - 3) * 4.75 + 1;
    if (!reif) { oval(x - 3, y - 3, 4, 2.4, "#5aa446", .6); oval(x + 3, y - 3, 4, 2.4, "#77bd52", -.6); continue; }
    for (let k = -1; k <= 1; k++) { linie("#d8ae3e", 2, [x,y], [x + k*4, y - 13]); oval(x + k*4, y - 15, 2.2, 3.8, "#f4d56a", k * .3); }
  }
});
platzhalter.brunnen = vorlage(90, 100, 45, 72, () => {
  oval(0, 4, 26, 13, "#77706a"); oval(0, -6, 26, 13, "#9b958c"); g.fillStyle = "#8a847c"; g.fillRect(-26, -6, 52, 10); oval(0, -6, 26, 13, "#b8b1a6"); oval(0, -6, 18, 8, "#2f6f9e");
  linie("#5a3b22", 4, [-20,-6], [-20,-44]); linie("#5a3b22", 4, [20,-6], [20,-44]);
  form(verlauf(-30, -62, 30, -40, "#e8825a", "#8a3424"), () => { g.moveTo(-32, -38); g.quadraticCurveTo(-12, -46, 0, -64); g.quadraticCurveTo(12, -46, 32, -38); g.quadraticCurveTo(0, -30, -32, -38); });
  linie("#d9c196", 1.5, [0,-40], [0,-18]); poly("#8a5a32", [-6,-18], [6,-18], [4,-9], [-4,-9]);
});
/* ---------- Boden ---------- */
const STUECK = 10, stuecke = new Map();
let zierde = [], bodenSaat = null;
const wuerfel = (x, y, k = 0) => { let h = Math.imul(x + 911, 374761393) ^ Math.imul(y + 357, 668265263) ^ Math.imul((bodenSaat || 1) + k, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function neuerBoden() {
  bodenSaat = S.saat; stuecke.clear(); zierde = [];
  for (let y = -RAND; y < N + RAND; y++) for (let x = -RAND; x < N + RAND; x++)
    if ((x < -1 || y < -1 || x > N || y > N) && wuerfel(x, y, 1) < .55) zierde.push({art:"baum", x:x + (wuerfel(x, y, 2) - .5) * .5, y:y + (wuerfel(x, y, 3) - .5) * .5, ruhe:0});
}
function stueck(sx, sy) {
  const key = sx + "," + sy;
  let s = stuecke.get(key);
  if (s) return s;
  const x0 = (sx - sy - 1) * STUECK * HB, y0 = (sx + sy) * STUECK * HH - HH, w = 2 * STUECK * HB, h = 2 * STUECK * HH;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  g = c.getContext("2d"); g.translate(-x0, -y0);
  g.fillStyle = "#6d8c45"; g.fillRect(x0, y0, w, h);
  for (let y = sy * STUECK - 5; y < sy * STUECK + STUECK + 5; y++) for (let x = sx * STUECK - 5; x < sx * STUECK + STUECK + 5; x++) { const b = biom(x, y); if (b) { const [u, v] = iso(x, y); oval(u + (wuerfel(x, y, 8) - .5) * 24, v, 58, 30, BIOME[b].boden); } }
  // Weiche Flecken, auch von den Nachbarkacheln, damit keine Kanten entstehen.
  const von = [sx * STUECK - 4, sy * STUECK - 4];
  for (let y = von[1]; y < von[1] + STUECK + 8; y++) for (let x = von[0]; x < von[0] + STUECK + 8; x++) {
    const [u, v] = iso(x, y);
    if (wuerfel(x, y) < .3) { const r = 40 + wuerfel(x, y, 4) * 80; g.save(); g.translate(u, v); g.scale(1, .55); oval(0, 0, r, r, rund(0, 0, r, ["#86a04c88","#4f6b2eaa","#9a9255aa","#6a5a3688"][Math.floor(wuerfel(x, y, 5) * 4)], "#6d8c4500")); g.restore(); }
  }
  for (let y = von[1]; y < von[1] + STUECK + 8; y++) for (let x = von[0]; x < von[0] + STUECK + 8; x++) {
    const [u, v] = iso(x, y);
    for (let i = 0; i < 2; i++) {
      const a = u + (wuerfel(x, y, 10 + i) - .5) * 70, b = v + (wuerfel(x, y, 20 + i) - .5) * 34;
      const bb = biom(x, y);
      for (let k = -1; k <= 1; k++) linie(bb ? BIOME[bb].halm : k ? "#4d6a2c" : "#93aa5a", 1.3, [a + k * 2, b], [a + k * 4, b - 4 - wuerfel(x, y, 30 + i) * 4]);
    }
    for (let i = 0; i < 14; i++) { const a = u + (wuerfel(x, y, 60 + i) - .5) * 80, b = v + (wuerfel(x, y, 80 + i) - .5) * 40, s = wuerfel(x, y, 100 + i); g.fillStyle = s < .5 ? "rgba(30,24,10,.2)" : s < .85 ? "rgba(230,220,170,.14)" : "rgba(110,88,58,.55)"; g.fillRect(a, b, 1.5 + s * 2.5, 1 + s); }
    if (wuerfel(x, y, 120) < .08) { const a = u + (wuerfel(x, y, 121) - .5) * 50, b = v + (wuerfel(x, y, 122) - .5) * 24; oval(a + 1, b + 1.5, 5, 3, "#0003"); oval(a, b, 4.5, 3, "#8d8a7e"); oval(a - 1, b - 1, 2, 1.2, "#b9b5a6"); }
    if (wuerfel(x, y, 6) < .025 && !biom(x, y)) { const f = ["#fff6e8","#ffd23f","#ff8fa3","#c9a0ff","#ff6b4a"][Math.floor(wuerfel(x, y, 7) * 5)];
      for (let k = 0; k < 4; k++) { const a = u + (wuerfel(x, y, 40 + k) - .5) * 34, b = v + (wuerfel(x, y, 50 + k) - .5) * 16; for (let p = 0; p < 5; p++) oval(a + Math.cos(p * 1.26) * 2.6, b + Math.sin(p * 1.26) * 2, 2, 1.8, f); oval(a, b, 1.4, 1.4, "#f2a81d"); } }
  }
  g = g0; s = {c, x0, y0};
  stuecke.set(key, s);
  if (stuecke.size > 56) stuecke.delete(stuecke.keys().next().value);
  return s;
}
function maleBoden() {
  const von = Math.floor(-RAND / STUECK), bis = Math.floor((N + RAND - 1) / STUECK), bx = W / 2 / kam.z, by = H / 2 / kam.z;
  for (let sy = von; sy <= bis; sy++) for (let sx = von; sx <= bis; sx++) {
    const x0 = (sx - sy - 1) * STUECK * HB, y0 = (sx + sy) * STUECK * HH - HH;
    if (x0 > kam.x + bx || x0 + 2 * STUECK * HB < kam.x - bx || y0 > kam.y + by || y0 + 2 * STUECK * HH < kam.y - by) continue;
    const s = stueck(sx, sy);
    // Als Raute ausschneiden, damit sich die Stücke nicht gegenseitig verdecken.
    g.save(); g.beginPath();
    const mx = x0 + STUECK * HB, hw = STUECK * HB + 1, hh = STUECK * HH + 1;
    g.moveTo(mx, y0 - 1); g.lineTo(mx + hw, y0 + hh - 1); g.lineTo(mx, y0 + 2 * hh - 1); g.lineTo(mx - hw, y0 + hh - 1); g.clip();
    g.drawImage(s.c, s.x0, s.y0); g.restore();
  }
}

// Trampelpfade und gebaute Wege: runde Striche zwischen benachbarten Kacheln.
function maleWege() {
  const stufen = {pfad:[], erde:[], weg:[]};
  const stark = k => S.pfad[k] === -1 ? "weg" : S.pfad[k] > 18 ? "erde" : S.pfad[k] > 5 ? "pfad" : null;
  for (const key in S.pfad) {
    const k = +key, x = ((k + 2048) % 4096 + 4096) % 4096 - 2048, y = (k - x) / 4096, a = stark(k);
    if (!a) continue;
    const [u, v] = iso(x, y);
    let verbunden = false;
    for (const [dx, dy] of [[1,0],[0,1],[1,1],[1,-1]]) if (stark(nr(x + dx, y + dy))) { stufen[a].push([[u, v], iso(x + dx, y + dy)]); verbunden = true; }
    if (!verbunden) stufen[a].push([[u - 6, v], [u + 6, v]]);
  }
  const zug = (liste, farbe, dicke) => { if (!liste.length) return; g.strokeStyle = farbe; g.lineWidth = dicke; g.lineCap = "round"; g.beginPath(); for (const [a, b] of liste) { g.moveTo(...a); g.lineTo(...b); } g.stroke(); };
  zug(stufen.pfad, "rgba(170,160,90,.45)", 18);
  zug(stufen.erde, "#a9a455", 30); zug(stufen.erde, "#c3a262", 21);
  zug(stufen.weg, "#9a8a50", 42); zug(stufen.weg, "#c3a262", 33); zug(stufen.weg, "#dcbd7e", 20);
  if (S.start === "ort") return;
  const [fu, fv] = iso(MITTE, MITTE); oval(fu, fv + 4, 108, 56, "#a9a455"); oval(fu, fv + 4, 98, 50, "#c3a262"); oval(fu, fv + 4, 78, 39, "#d6b776");
}

/* ---------- Dinge ---------- */
const nummer = d => Math.abs(Math.round(d.x * 7 + d.y * 13));
let nacht = 0, t = 0;

function schatten(u, v, rx, ry) {
  if (nacht > .2) { const [fu, fv] = iso(MITTE, MITTE), w = Math.atan2(v - fv, u - fu); g.save(); g.translate(u, v); g.rotate(w); oval(rx * 1.2, 0, rx * 1.7, ry * .7, `rgba(0,0,0,${.3 * nacht})`); g.restore(); }
  oval(u + rx * .3, v + 2, rx, ry, "#1e340f55");
}
let wichtig = [];
const verdeckt = (u, v) => wichtig.some(([a, b]) => Math.abs(a - u) < 44 && b < v - 2 && b > v - 118);

function baumBild(d) { const n = nummer(d), b = biom(d.x, d.y); return {name:b === 1 || b === 4 ? (n % 2 ? "tanne1" : "tanne2") : BAEUME[n % BAEUME.length], dx:(n * 7 % 17) - 8, dy:(n * 5 % 9) - 4, k:.86 + (n % 4) * .06}; }
function maleBaum(d, u, v, kipp = 0, alpha = 1) {
  const b = baumBild(d), x = u + b.dx, y = v + b.dy;
  const stoss = d.stoss !== undefined && t - d.stoss < .45 ? Math.sin((t - d.stoss) * 34) * (1 - (t - d.stoss) / .45) : 0;
  g.save(); g.translate(x, y); g.rotate(kipp + stoss * .07 + Math.sin(t * 1.3 + d.x * 2 + d.y) * .012);
  g.globalAlpha = alpha * (verdeckt(x, y) ? .4 : 1);
  setze(b.name, 0, 0, b.k); g.restore();
}

function balken(u, v, anteil) { oval(u, v + 3, 25, 6, "#000a"); g.fillStyle = "#ffd36a"; g.fillRect(u - 21, v + 1, 42 * klemm(anteil), 4); }
function maleBau(d, u, v) {
  const gr = groesseVon(d), p = d.fort / BAUTEN[d.was].dauer, b = 40 * gr, h = 20 * gr;
  if (d.was === "weg") { oval(u, v, 26, 13, "#c3a26288"); for (let i = 0; i < 5; i++) oval(u - 16 + i * 8, v + (i % 2) * 6 - 3, 4, 2.6, "#b8b1a6"); return; }
  poly("#9a7448", [u, v - h], [u + b, v], [u, v + h], [u - b, v]);
  const pfosten = [[-b,0],[0,-h],[b,0],[0,h]];
  for (const [x, y] of pfosten) linie("#a57a4b", 4, [u + x, v + y], [u + x, v + y - 14 - p * 30 * gr]);
  if (d.material) for (let i = 0; i < 3; i++) linie("#c0915a", 4, [u - b * .5, v + i * 5 - 3], [u + b * .2, v + i * 5 - 12]);
  for (let s = .3; s < p; s += .2) linie("#8a5a32", 3, ...[...pfosten, pfosten[0]].map(([x, y]) => [u + x, v + y - s * 30 * gr]));
  if (p > 0) balken(u, v - 40 - 26 * gr, p);
}

function maleDing(d, u, v) {
  if (d.art === "baum") {
    const b = baumBild(d);
    if (d.ruhe > 0) return setze("stumpf", u + b.dx, v + b.dy);
    schatten(u + b.dx, v + b.dy, 34, 14); maleBaum(d, u, v);
    if (biom(d.x, d.y) === 1) for (const [x, y, r] of [[0,-108,9],[-10,-80,11],[11,-60,12]]) oval(u + b.dx + x, v + b.dy + y, r, r * .4, "#f4f8fadd");
  } else if (d.art === "stumpf") { const b = baumBild(d); setze("stumpf", u + b.dx, v + b.dy); }
  else if (d.art === "reisig") setze("reisig", u, v);
  else if (d.art === "grab") { schatten(u, v + 4, 14, 6); setze("grab", u, v); }
  else if (d.art === "ruine") { schatten(u, v + 8, 80, 34); setze("ruine", u, v); }
  else if (d.art === "dorf" || d.art === "nest") { schatten(u, v + 8, 90, 34); setze(d.leer ? d.art + "_leer" : d.art, u, v); }
  else if (MAUERLEBEN[d.art]) maleMauer(d, u, v);
  else if (d.art === "hoehle") { schatten(u, v + 8, 90, 34); setze("hoehle", u, v); }
  else if (d.art === "apfel") {
    schatten(u, v, 30, 12); g.save(); g.translate(u, v); g.rotate(Math.sin(t * 1.3 + d.x * 2 + d.y) * .012); g.globalAlpha = verdeckt(u, v) ? .45 : 1;
    setze("laubbaum2", 0, 0, .72); if (d.ruhe <= 0) for (const [x, y] of [[-20,-52],[14,-62],[-4,-74],[22,-40],[-16,-36],[2,-48],[8,-84]]) { oval(x, y, 4, 4, "#e2473c"); oval(x - 1.2, y - 1.2, 1.3, 1.3, "#ffb3a8"); }
    g.restore();
  }
  else if (d.art === "leuchtfeuer") {
    schatten(u, v + 4, 24, 10); setze("leuchtfeuer", u, v);
    if (d.an) for (const [c, w, h] of [["#e8431c",15,46],["#ff8a1f",11,34],["#ffc53d",7,22]]) { const f = h * (1 + .12 * Math.sin(t * 9 + d.x + w)); form(c, () => { g.moveTo(u - w, v - 40); g.quadraticCurveTo(u - w, v - 40 - f * .6, u + Math.sin(t * 5 + w) * 4, v - 40 - f); g.quadraticCurveTo(u + w, v - 40 - f * .6, u + w, v - 40); g.quadraticCurveTo(u, v - 32, u - w, v - 40); }); }
  } else if (d.art === "fels" || d.art === "gold") {
    const w = d.stoss !== undefined && t - d.stoss < .25 ? Math.sin(t * 60) * 2 : 0;
    schatten(u, v, 28, 10); setze(d.art, u + w, v);
    if (d.art === "gold") { const p = (t * .5 + d.x * .37 + d.y) % 1; if (p < .3) { const a = Math.sin(p / .3 * 3.14) * 6; linie("#fff8c0", 1.6, [u - 9 - a, v - 24], [u - 9 + a, v - 24]); linie("#fff8c0", 1.6, [u - 9, v - 24 - a], [u - 9, v - 24 + a]); } }
  } else if (d.art === "busch") {
    const w = d.stoss !== undefined && t - d.stoss < .4 ? Math.sin(t * 40) * 3 : Math.sin(t * 1.7 + d.x + d.y) * .8;
    schatten(u, v, 20, 8); setze(d.ruhe > 0 ? "busch_leer" : "busch", u + w, v + 4);
  } else if (d.art === "beet") { setze(d.ruhe > 0 ? "beet_leer" : "beet", u, v); }
  else if (GEBAEUDE.includes(d.art) && d.art !== "brunnen" && d.art !== "leuchtfeuer") {
    const name = d.art === "huette" ? hausBild(d) : d.art === "holzhain" && d.ruhe > 0 ? "holzhain_leer" : d.art, klein = d.art === "latrine";
    const o = 0;
    schatten(u, v + 10, klein ? 30 : 70, klein ? 12 : 30); setze(name, u, v); maleWimpel(d, u, v);
    if (name === "muehle" && !sprite(name).eigen) { for (let i = 0; i < 4; i++) { const w = t * .9 + i * 1.571; g.save(); g.translate(u + FLUEGEL[0], v + FLUEGEL[1]); g.rotate(w); linie("#5a3b24", 4, [0, 0], [58, 0]); poly("#f4ead2", [16, 2], [56, 2], [56, 16], [16, 12]); for (let k = 24; k < 56; k += 10) linie("#8a6a45", 1.2, [k, 2], [k, 14]); g.restore(); } oval(u + FLUEGEL[0], v + FLUEGEL[1], 6, 6, "#3b2515"); }
    const k = SCHORNSTEIN[name];
    if (k && !sprite(name).eigen) for (let i = 0; i < 4; i++) { const p = (t * .22 + i / 4 + d.x * .13) % 1; oval(u + k[0] + p * 26, v + o + k[1] - p * 60, 4 + p * 11, 3.5 + p * 9, `rgba(245,243,235,${.5 * (1 - p)})`); }
  } else if (d.art === "brunnen") { schatten(u, v + 4, 30, 12); setze("brunnen", u, v); }
  else if (d.art === "bau") maleBau(d, u, v);
}

function maleWasser() {
  const rx = W / 2 / kam.z + 120, ry = H / 2 / kam.z + 80;
  const liste = S.dinge.filter(d => { if (d.art !== "wasser") return false; const [u, v] = iso(d.x, d.y); return Math.abs(u - kam.x) < rx && Math.abs(v - kam.y) < ry; });
  for (const [farbe, gr] of [["#c3a262", 1.22], ["#7fc4cf", 1.06], ["#4f98bf", .86]])
    for (const d of liste) { const [u, v] = iso(d.x, d.y); oval(u, v, HB * gr, HH * gr * 1.05, farbe); }
  for (const d of liste) {
    const [u, v] = iso(d.x, d.y), p = Math.sin(t * 1.6 + d.x * 3 + d.y * 5);
    linie("#ffffff77", 1.8, [u - 14 + p * 5, v - 3], [u - 8 + p * 5, v - 5], [u - 2 + p * 5, v - 3]);
    if ((d.x + d.y) % 2) { oval(u + 12, v + 5, 11, 6, "#5cac58"); oval(u + 14, v + 2, 4, 3, "#ffc4dc"); }
  }
}

/* ---------- Feuer ---------- */
function maleFeuer(u, v) {
  if (S.glut <= 0) { oval(u, v + 2, 26, 11, "#4a3a30"); for (const x of [-10, 4, 12]) oval(u + x, v, 6, 3, "#7a2a18"); linie("#8a8a88", 3, [u - 3, v - 8], [u + 2, v - 22], [u - 2, v - 36]); return; }
  let k = (.62 + .13 * S.stufe) * (.4 + .6 * klemm(S.glut / 60));
  for (const e of effekte) if (e.art === "lodern") k *= 1 + Math.sin(klemm((t - e.t0) / 1.5) * Math.PI) * .6;
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, x = u + Math.cos(a) * 46, y = v + Math.sin(a) * 23; oval(x, y, 10, 8, rund(x - 3, y - 3, 14, "#d9d6cc", "#77787a")); }
  oval(u, v, 37, 17, "#3a2115");
  for (let i = 0; i < 9; i++) { const p = .5 + .5 * Math.sin(t * 3 + i * 2); oval(u + Math.cos(i * 2.3) * 22, v + Math.sin(i * 2.3) * 9, 3.4, 2.6, `rgba(255,${110 + p * 90},40,${.6 + p * .4})`); }
  for (const s of [-1,1,-.4,.4]) { linie("#3f2413", 10, [u + s*33, v + 8], [u - s*5, v - 37]); linie("#8a5a32", 6, [u + s*33, v + 8], [u - s*5, v - 37]); }
  if (S.glut <= 0) return;
  for (let i = 0; i < 7; i++) { const p = (t * .32 + i / 7) % 1; oval(u + Math.sin(i*5 + p*4) * 16 * p + p * 24, v - 90 * k - p * 130, 7 + p * 18, 6 + p * 15, `rgba(70,64,62,${.24 * (1 - p) * klemm(p * 5)})`); }
  const flamme = (farbe, w, h, o, takt) => {
    w *= k; h *= k * (1 + .09 * Math.sin(t * takt + o) + .06 * Math.sin(t * takt * 2.3 + o * 3));
    const s = Math.sin(t * takt * .6 + o) * 7, m = Math.sin(t * takt * 1.3 + o) * 5, x = u + o * 5;
    form(farbe, () => { g.moveTo(x - w, v - 2); g.bezierCurveTo(x - w*1.35 + m, v - h*.42, x - w*.1 - m, v - h*.55, x - w*.3 + s, v - h*.86); g.quadraticCurveTo(x + m, v - h*.66, x + s*.7, v - h); g.bezierCurveTo(x + w*.35 - m, v - h*.62, x + w*1.4 + m, v - h*.45, x + w, v - 2); g.quadraticCurveTo(x, v + 15, x - w, v - 2); });
  };
  flamme("#c93018", 25, 88, -3, 5); flamme("#c93018", 22, 78, 3, 6.3); flamme("#ee541d", 31, 122, 0, 6); flamme("#ff8a1f", 23, 96, -1, 8); flamme("#ffc53d", 15, 64, 0, 10); flamme("#fff3b0", 8, 37, 0, 13);
  for (let i = 0; i < 30; i++) { const a = wuerfel(i, 1, 8), b = wuerfel(i, 2, 8), c = wuerfel(i, 3, 8), p = (t * (.28 + a * .35) + b) % 1;
    const x = u + Math.sin(c * 20 + p * 6) * 36 * p + (c - .5) * 30, y = v - 30 - p * 210 * k;
    linie(`rgba(255,${200 + a * 50},110,${1 - p})`, 2.2 * (1 - p) + .6, [x, y], [x - Math.cos(c * 20 + p * 6) * 3, y + 6]); }
}

/* ---------- Menschen mit Gelenken ---------- */
const KLEIDER = ["#c4473a","#3f74b0","#4f8f5a","#8a58a0","#d08c2c","#3d8a80"], HAARE = ["#7a4a24","#e0b95a","#c0552c","#33261d"];
const bein = (x, y, w, l) => [x + Math.sin(w) * l, y + Math.cos(w) * l];
// Ein Körperteil: eigenes Bild entlang des Knochens, sonst ein runder Strich.
function glied(name, a, b, farbe, dicke) {
  const s = eigene[name];
  if (!s) return linie(farbe, dicke, a, b);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) + 3, breite = l * s.w / s.h;
  g.save(); g.translate(...a); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2); g.drawImage(s.c, -breite / 2, -1.5, breite, l); g.restore();
}
function stamm(x, y, w = 0) { g.save(); g.translate(x, y); g.rotate(w); linie("#8a5a32", 10, [-15,0], [15,0]); oval(15, 0, 4, 5, "#e0b478"); oval(15, 0, 1.6, 2.2, "#8a5a32"); g.restore(); }

function figur(l, i, pose, ph, hieb) {
  const col = l.held && S.held ? S.held.kleid : KLEIDER[i % 6], haar = l.held && S.held ? S.held.haar : istAlt(l) ? "#d9d6cf" : HAARE[i % 4], atem = Math.sin(t * 2.2 + i) * .5;
  let hueft = -22, neig = 0, beine = [[.08,0],[-.08,0]], arme = [[.14 + Math.sin(t*2+i)*.04, .18],[-.14, .18]], werkzeug = null;
  if (pose === "gehen") {
    const s = Math.sin(ph), c = Math.cos(ph); hueft = -22 - Math.abs(c) * 2.6 + 1.3; neig = .1;
    beine = [[s*.62, Math.max(0,c)*.9], [-s*.62, Math.max(0,-c)*.9]]; arme = [[-s*.65,.4], [s*.65,.4]];
    if (l.last || l.traegt) { neig = .16; arme = [[2.5,.6], [-s*.4,.3]]; }
  } else if (pose === "holz" || pose === "stein" || pose === "bauen") {
    werkzeug = pose; neig = misch(-.14, pose === "bauen" ? .24 : .34, hieb); hueft = -21 + hieb * 1.5; beine = [[.42,.15],[-.38,.1]];
    const a = misch(pose === "bauen" ? 2.6 : 3.5, 1.0, hieb); arme = [[a, misch(.5,-.05,hieb)], [a - .18, misch(.6,.05,hieb)]];
    if (pose === "bauen") arme[1] = [1.2, .5];
  } else if (pose === "pfluecken") { neig = .42 + Math.sin(t*3)*.08; hueft = -19; beine = [[.35,.5],[-.2,.35]]; arme = [[1.5 + Math.sin(t*7)*.3, .3], [1.3 + Math.sin(t*7+3)*.3, .4]]; }
  else if (pose === "trinken") { neig = .5; hueft = -15; beine = [[.9,1.4],[.2,1.2]]; const s = klemm(Math.sin(t*3)*2); arme = [[misch(1.0,1.5,s), misch(.2,1.7,s)], [1.0,.2]]; }
  else if (pose === "essen") { hueft = -9; neig = .06; beine = [[1.45,1.2],[1.2,.9]]; const s = klemm(Math.sin(t*5)*1.5+.3); arme = [[misch(.7,1.1,s), misch(.9,1.9,s)], [.9,.6]]; }
  else if (pose === "sitzen") { hueft = -9; neig = .06; beine = [[1.45,1.2],[1.2,.9]]; const w = Math.sin(t*5+i)*.07; arme = [[1.25+w,-.15],[1.05-w,-.05]]; }

  if (pose === "schreck") { arme = [[2.7 + Math.sin(t*22)*.1, .4], [-2.7, -.4]]; beine = [[.35,.2],[-.35,.1]]; }
  else if (pose === "tanzen") { const s = Math.sin(t*7 + i); hueft = -22 - Math.abs(s)*4; neig = s*.14; arme = [[2.3 + s*.7, .5], [-2.3 + s*.7, -.5]]; beine = [[Math.max(0,s)*.7, Math.max(0,s)*1.1], [-Math.max(0,-s)*.7, Math.max(0,-s)*.3]]; }
  else if (pose === "erzaehlen") { hueft = -9; beine = [[1.45,1.2],[1.2,.9]]; arme = [[1.6 + Math.sin(t*4)*.8, .5], [-1.2 - Math.sin(t*4+1)*.6, -.4]]; }
  else if (pose === "trommeln") { hueft = -9; beine = [[1.45,1.2],[1.2,.9]]; arme = [[1.0 + Math.sin(t*14)*.35, .7], [.9 - Math.sin(t*14)*.35, .7]]; }
  const bei = (n, dunkel) => { const [a, k] = beine[n], h = [n ? -3 : 3, hueft], knie = bein(...h, a, 11), fuss = bein(...knie, a - k, 11);
    glied("oberschenkel", h, knie, dunkel, 6.5); glied("unterschenkel", knie, fuss, dunkel, 6); if (!eigene.unterschenkel) linie("#2a1c10", 6, fuss, [fuss[0] + 5, fuss[1]]); };
  const hals = bein(0, hueft, Math.PI - neig, 19), sch = [hals[0], hals[1] + 3];
  const arm = (n, farbe, mitHand) => { const [a, b] = arme[n], el = bein(...sch, a, 9), h = bein(...el, a + b, 9);
    glied("oberarm", sch, el, farbe, 5.5); glied("unterarm", el, h, farbe, 5); if (mitHand && !eigene.unterarm) oval(...h, 2.8, 2.8, "#f2c296"); return h; };
  if ((pose === "sitzen" || pose === "essen") && !l.ohneSitz) {
    linie("#5c3d22", 11, [-13, -3], [6, -3]); linie("#8a5a32", 7, [-13, -5], [6, -5]); oval(7, -3.5, 4, 5.6, "#e0b478"); oval(7, -3.5, 1.8, 2.6, "#a5754a");
  }
  if (l.held && S.held) maleUmhang(sch, hueft);
  bei(1, "#33251a"); arm(1, col); if (!eigene.oberarm) arm(1, "#00000044"); bei(0, "#4a3020");
  if (eigene.rumpf) glied("rumpf", [sch[0], sch[1] - 3], [0, hueft + 4], col, 14);
  else { poly(col, [-9, hueft+3], [sch[0]-8, sch[1]-1], [sch[0]+8, sch[1]-1], [9, hueft+3]); oval(sch[0], sch[1], 8, 4, col); linie("#4a3320", 3.2, [-8, hueft-3], [8, hueft-3]); linie("#ffffff33", 3, [sch[0]-5, sch[1]+1], [-5, hueft-7]); }
  const k = [hals[0] + neig * 6, hals[1] - 8 + atem * .4];
  if (eigene.kopf) { const s = eigene.kopf, w = 24, h = w * s.h / s.w; g.drawImage(s.c, k[0] - w/2, k[1] - h/2 - 1, w, h); }
  else {
    oval(...k, 9.5, 9.8, "#f2c296");
    const zu = (t * 1.3 + i * 2.1) % 4 < .12 || pose === "liegen";
    for (const x of [1.5, 6.5]) oval(k[0] + x, k[1] - .5, 1.2, zu ? .3 : 1.7, "#3a2416");
    oval(k[0] + 6, k[1] + 3.6, 2, 1.3, "#e8857099");
    form(haar, () => { g.moveTo(k[0]-10, k[1]+2); g.quadraticCurveTo(k[0]-13, k[1]-13, k[0]+1, k[1]-12); g.quadraticCurveTo(k[0]+13, k[1]-11, k[0]+10, k[1]-2); g.quadraticCurveTo(k[0]+1, k[1]-10, k[0]-3, k[1]-3); g.quadraticCurveTo(k[0]-6, k[1]+4, k[0]-10, k[1]+2); });
  }
  if (l.held && S.held && l.beruf !== "wache") maleFrisur(k);
  const hand = arm(0, col, true);
  if (pose === "trommeln") { oval(13, -8, 8, 4, "#e0c9a0"); linie("#8a5a32", 9, [13, -7], [13, 0]); }
  if (l.flamme || l.fackelt && (pose === "gehen" || pose === "stehen" || pose === "schreck")) {
    const f = (Math.sin(t * 11 + i) * 2 + 10) * (l.flamme ? 1 : .75);
    linie("#7a5533", 3.4, [hand[0]-1, hand[1]+8], [hand[0]+5, hand[1]-18]); oval(hand[0]+6, hand[1]-24, 6, f, "#ff7a1f"); oval(hand[0]+6, hand[1]-22, 3.2, f * .5, "#ffe08a");
  }
  if ((l.beruf === "wache" || l.held) && l.bogen && pose !== "liegen") { g.strokeStyle = "#8a5a32"; g.lineWidth = 3; g.beginPath(); g.arc(hand[0] - 2, hand[1] - 4, 17, -1.25, 1.25); g.stroke(); linie("#eee", 1, [hand[0] + 3.5, hand[1] - 20], [hand[0] + 3.5, hand[1] + 12]); }
  if (l.beruf === "wache" && pose !== "liegen") {
    oval(k[0], k[1] - 7, 10, 6, "#8d9298"); poly("#8d9298", [k[0]-4, k[1]-11], [k[0], k[1]-18], [k[0]+4, k[1]-11]);
    if (!l.bogen && !l.fackelt) { linie("#7a5533", 2.6, [hand[0]+2, hand[1]+14], [hand[0]+2, hand[1]-30]); poly("#d5d9dd", [hand[0]-1.5, hand[1]-29], [hand[0]+2, hand[1]-39], [hand[0]+5.5, hand[1]-29]); }
  }
  if (werkzeug) {
    const [a, b] = arme[0], r = a + b + misch(.55, .95, hieb), spitze = bein(...hand, r, 19);
    linie("#6b4a2b", 3.2, bein(...hand, r, -4), spitze);
    g.save(); g.translate(...spitze); g.rotate(-r);
    if (werkzeug === "holz") poly("#d5d9dd", [0,-5], [11,-8], [11,6], [0,2]);
    else if (werkzeug === "stein") linie("#b9bec4", 4, [-10,-4], [0,0], [10,-4]);
    else linie("#8d9298", 8, [-5,0], [6,0]);
    g.restore();
    if (werkzeug !== "bauen" && hieb > .2 && hieb < .9) { g.strokeStyle = "#ffffff66"; g.lineWidth = 4; g.beginPath(); g.arc(...sch, 32, -.5, .9); g.stroke(); }
  }
  if (pose === "trinken") oval(hand[0]+2, hand[1], 4, 3, "#8a5a32");
  if (pose === "essen") oval(hand[0]+1, hand[1]-1, 3.4, 3.4, "#d93456");
  if (pose === "pfluecken") { oval(12, -8, 8, 6, "#b07c42"); for (const x of [8,12,16]) oval(x, -13, 3, 3, "#d93456"); }
  if (l.last === "holz") stamm(sch[0]-1, sch[1]-7, -.12);
  else if (l.last === "stein") oval(sch[0]-9, sch[1]-5, 9, 8, "#a9abaa");
  else if (l.last === "essen") { oval(sch[0]-10, sch[1]+1, 8, 6, "#b07c42"); for (const x of [-14,-10,-6]) oval(sch[0]+x, sch[1]-4, 3, 3, "#d93456"); }
  else if (l.traegt) { stamm(sch[0]-1, sch[1]-7, .15); stamm(sch[0]+2, sch[1]-14, -.1); }
}

// Ausholen, halten, zuschlagen – im Takt von 0,8 Sekunden. Der Treffer liegt am Ende.
const schwung = z => { const p = (z % .8) / .8; return p < .3 ? 1 - p / .3 : p < .75 ? 0 : ((p - .75) / .25) ** 2; };

function maleMensch(l, i, u, v) {
  const a = l.tun, da = !!a?.da, schlaeft = a?.art === "schlafen" && da;
  if (drinnen(l)) { if (schlaeft && i % 2 === 0) zzz(u + 16, v - 70, i); return; }
  if (gewaehlte.includes(l)) { g.strokeStyle = "#fff6c0"; g.lineWidth = 2.5; g.beginPath(); g.ellipse(u, v + 8, 17, 8.5, 0, 0, 7); g.stroke(); }
  const weg = l.vu === undefined ? 0 : Math.hypot(u - l.vu, v - l.vv);
  if (weg > .05 && weg < 30) { l.gang = (l.gang || 0) + weg * .17; if (Math.abs(u - l.vu) > .1) l.blick = u > l.vu ? 1 : -1; }
  l.vu = u; l.vv = v;
  let pose = weg > .05 ? "gehen" : "stehen", ph = l.gang || 0, hieb = 0, blick = l.blick || 1;
  if (da && weg <= .05) {
    let ziel = null;
    if (a.art === "sammeln") { const d = dingBei(a.x, a.y); pose = d?.art === "baum" ? "holz" : d?.art === "fels" ? "stein" : "pfluecken"; hieb = schwung(a.zeit); ziel = [a.x, a.y]; }
    else if (a.art === "bauen") { pose = "bauen"; hieb = schwung(a.zeit * 1.6); ziel = [a.x, a.y]; }
    else if (a.art === "trinken") { pose = "trinken"; ziel = [a.x, a.y]; }
    else if (a.art === "essen") { pose = "essen"; ziel = [MITTE, MITTE]; }
    if (ziel) { const [zu] = iso(...ziel); if (Math.abs(zu - u) > 4) blick = l.blick = zu > u ? 1 : -1; }
  } else if (!a && weg <= .05 && Math.hypot(l.x - MITTE, l.y - MITTE) < 2.2) { pose = "sitzen"; blick = iso(MITTE, MITTE)[0] > u ? 1 : -1; }
  if (schlaeft) pose = "liegen";
  if (a?.art === "nacht" && da && weg <= .05) { pose = nachtPose(a); blick = iso(MITTE, MITTE)[0] > u ? 1 : -1; }
  if ((a?.art === "wachen" || a?.art === "angriff") && a.kampf && da && weg <= .05) { pose = "bauen"; hieb = schwung(a.zeit); }
  if (l.angst > 0 && pose === "gehen") pose = "schreck";
  if (l.schreck > 0) pose = "schreck";
  if (l.spass?.liegt > 0) pose = "liegen";
  if (schlaeft && !a.bett) { oval(u, v + 8, 26, 12, "#9c7146"); oval(u - 6, v + 5, 14, 7, "#c9a272"); }

  schatten(u, v + 8, 12, 5);
  g.save(); g.translate(u, v + 8 - (l.schreck > 0 ? Math.abs(Math.sin(l.schreck * 9)) * 9 : 0)); g.scale(blick * MENSCH * (istKind(l) ? .65 : 1), MENSCH * (istKind(l) ? .65 : 1));
  if (pose === "liegen") { g.translate(18, -6); g.rotate(-Math.PI / 2); }
  figur(l, i, pose, ph, hieb);
  g.restore();
  if (schlaeft) zzz(u + 14, v - 14, i);
  if (l.held && S.held) { g.font = "13px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("⭐", u, v - 52 * MENSCH - 8 + Math.sin(t * 3) * 2); }
  const not = l.schreck > 0 ? "❗" : l.spass?.lacht > 0 ? "😂" : l.durst < 30 ? "💧" : l.hunger < 30 ? "🍓" : l.wach < 20 && !schlaeft ? "💤" : null;
  if (not) { oval(u + 14, v - 42, 11, 10, "#fffdf5"); g.font = "12px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(not, u + 14, v - 41); }
}
function zzz(u, v, i) { const p = (t * .5 + i * .3) % 1; g.fillStyle = `rgba(255,255,255,${1 - p})`; g.font = "bold 14px system-ui"; g.fillText("z", u + p * 10, v - p * 22); }

/* ---------- Effekte ---------- */
const DAUER = {pfeil:.3, splitter:.7, fall:1.6, staub:.9, text:1.6, lodern:1.5};
function maleEffekte() {
  effekte = effekte.filter(e => t - e.t0 < DAUER[e.art]);
  for (const e of effekte) {
    const d = t - e.t0, [u, v] = iso(e.x, e.y), p = d / DAUER[e.art];
    if (e.art === "pfeil") { const [a, b] = iso(e.zx, e.zy), x = u + (a - u) * p, y = v - 24 + (b - v) * p - Math.sin(p * 3.14) * 18, w = Math.atan2(b - v, a - u); linie("#f4ead2", 2.4, [x - Math.cos(w) * 14, y - Math.sin(w) * 14], [x, y]); oval(x, y, 2.4, 2.4, "#8a8f94"); }
    else if (e.art === "splitter") {
      const farbe = e.was === "baum" ? ["#e0b478","#8a5a32","#9cc455"] : e.was === "fels" ? ["#d9d9d4","#8b8f92","#fff3b0"] : ["#8cc654","#4f8f3c","#d93456"];
      for (let j = 0; j < 9; j++) { const a = Math.sin(e.t0 * 31 + j * 7.7), b = Math.cos(e.t0 * 13 + j * 5.3); g.globalAlpha = 1 - p; oval(u + a * 70 * d, Math.min(v + 8, v - 24 - (90 + b * 60) * d + 280 * d * d), 3.6, 2, farbe[j % 3], d * 12 * a); }
    } else if (e.art === "staub") {
      for (let j = 0; j < 14; j++) { const a = j / 14 * 6.283; g.globalAlpha = .6 * (1 - p); oval(u + Math.cos(a) * (20 + p * 70) * e.g, v + Math.sin(a) * (10 + p * 26) * e.g, 9 + p * 16, 7 + p * 10, "#e4d2a4"); }
    } else if (e.art === "text") {
      g.globalAlpha = 1 - klemm((p - .65) / .35); g.font = "bold 17px system-ui"; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "#2b1a0c";
      const y = v - 52 - Math.sin(klemm(p * 1.4) * Math.PI / 2) * 34; g.strokeText(e.text, u, y); g.fillStyle = "#ffd9a0"; g.fillText(e.text, u, y);
    }
    g.globalAlpha = 1;
  }
}

/* ---------- Kleines Leben: Schmetterlinge und Vögel ---------- */
function maleGetier() {
  const [fu, fv] = iso(MITTE, MITTE);
  for (let i = 0; i < 6; i++) {
    const x = fu + Math.sin(t * .13 + i * 2.4) * (150 + i * 40) + Math.sin(t * .9 + i) * 24, y = fv + Math.cos(t * .11 + i * 1.7) * (90 + i * 16) + Math.cos(t * 1.3 + i) * 14 - 30, f = Math.abs(Math.sin(t * 11 + i)) * 5 + 1;
    if (nacht < .5) { const c = ["#ffb02e","#ff7aa8","#7ab8ff","#fff0a0"][i % 4]; oval(x - f * .7, y, f, 5, c, -.6); oval(x + f * .7, y, f, 5, c, .6); linie("#3a2416", 1.6, [x, y - 3], [x, y + 4]); }
  }
  if (nacht < .3) for (let i = 0; i < 3; i++) {
    const p = (t * .025 + .02 * i) % 1, x = fu - 900 + p * 1800 + i * 40, y = fv - 260 + i * 22 + Math.sin(p * 9) * 30, f = Math.sin(t * 8 + i) * 6;
    oval(x + 30, y + 130, 9, 3, "#00000022"); linie("#fdfaf2", 3, [x - 12, y - f], [x - 5, y - 3], [x, y], [x + 5, y - 3], [x + 12, y - f]);
  }
}

/* ---------- Tag, Nacht und Licht ---------- */
const nachtWert = () => 0;       // Für die Bewohner ist immer Arbeitszeit; dunkel ist es nur fürs Auge.
let dunkelheit = 0;
const mischfarbe = (a, b, k) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * k))})`;
function maleLicht() {
  const fx = W / licht.width, fy = H / licht.height;
  lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = "source-over";
  lg.fillStyle = mischfarbe([255,250,238], [13,15,38], nacht); lg.fillRect(0, 0, licht.width, licht.height);
  lg.globalCompositeOperation = "lighten";
  const fleck = (x, y, r, innen, aussen) => {
    const [px, py] = schirm(x, y), R = (r + 1.4) * HB * Math.SQRT2 * kam.z;
    lg.setTransform(1 / fx, 0, 0, .5 / fy, px / fx, py / fy);
    const v = lg.createRadialGradient(0, 0, 0, 0, 0, R);
    v.addColorStop(0, innen); v.addColorStop(Math.max(0, (r - 1) / (r + 1.4)), aussen); v.addColorStop(1, "rgba(0,0,0,0)");
    lg.fillStyle = v; lg.beginPath(); lg.arc(0, 0, R, 0, 7); lg.fill();
  };
  const innen = mischfarbe([255,255,255], [255,228,188], nacht), aussen = mischfarbe([255,255,255], [118,76,80], nacht);
  fleck(MITTE, MITTE, radius() + Math.sin(t * 7) * .08, innen, aussen);
  const sicht = (x, y) => { const [a, b] = schirm(x, y); return a > -300 && a < W + 300 && b > -300 && b < H + 300; };
  for (const d of LICHTER) if (sicht(d.x, d.y)) fleck(d.x, d.y, d.r, innen, aussen);
  let fackeln = 0;
  for (const u of [...(S.armee || []), ...S.leute]) if (!drinnen(u) && sicht(u.x, u.y) && fackeln++ < 40) fleck(u.x, u.y, 1.6, innen, aussen);
  g.save(); g.globalCompositeOperation = "multiply"; g.drawImage(licht, 0, 0, W, H); g.restore();
}
function schein(px, py, r, farbe) { g.fillStyle = rund(px, py, r, farbe, "rgba(0,0,0,0)"); g.fillRect(px - r, py - r, 2 * r, 2 * r); }

function zeichne(jetzt) {
  t = uhr = jetzt; dunkelheit += ((imAlarm() ? 1 : S.w && S.w.in < 30 ? .5 * (1 - S.w.in / 30) : 0) - dunkelheit) * .025; nacht = dunkelheit;
  if (!LICHTER.length) lichtNeu();
  if (bodenSaat !== S.saat) neuerBoden();
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.fillStyle = "#4a6e2c"; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W/2, H/2); g.scale(kam.z, kam.z); g.translate(-kam.x, -kam.y);
  maleBoden(); maleWege(); maleWasser();

  const [fu, fv] = iso(MITTE, MITTE), R = radius() * Math.SQRT2;
  if (S.start !== "ort") { g.setLineDash([10, 12]); g.lineDashOffset = -t * 6; g.strokeStyle = `rgba(255,214,130,${.5 - .25 * nacht})`; g.lineWidth = 3;
  g.beginPath(); g.ellipse(fu, fv, R * HB, R * HH, 0, 0, 7); g.stroke(); g.setLineDash([]); }

  const liste = [];
  const im = (x, y) => Math.abs((x - y) * HB - kam.x) < W / 2 / kam.z + 130 && Math.abs((x + y) * HH - kam.y) < H / 2 / kam.z + 200;
  const nahe = S.dinge.filter(d => im(d.x, d.y));
  for (const d of zierde) if (im(d.x, d.y)) liste.push({k:d.x + d.y, d, x:d.x, y:d.y});
  for (const d of nahe) if (d.art !== "wasser") { const [x, y] = mitte(d); liste.push({k:d.art === "beet" ? x + y - .6 : x + y, d, x, y}); }
  if (S.start !== "ort") liste.push({k:MITTE * 2, feuer:true, x:MITTE, y:MITTE});
  if (S.haendler) liste.push({k:S.haendler.x + S.haendler.y, haendler:true, x:S.haendler.x, y:S.haendler.y});
  for (const m of feinde()) if (im(m.x, m.y)) liste.push({k:m.x + m.y + (m.art === "schuetze" ? .8 : 0), m, x:m.x, y:m.y});
  for (const h of S.tiere) if (im(h.x, h.y)) liste.push({k:h.x + h.y, h, x:h.x, y:h.y});
  S.leute.forEach((l, i) => liste.push({k:l.x + l.y, l, i, x:l.x, y:l.y}));
  for (const s of S.armee || []) if (im(s.x, s.y)) liste.push({k:s.x + s.y, soldat:s, x:s.x, y:s.y});
  for (const e of effekte) if (e.art === "fall" && t - e.t0 < DAUER.fall) liste.push({k:e.x + e.y + .01, sturz:e, x:e.x, y:e.y});
  liste.sort((a, b) => a.k - b.k);
  wichtig = [[fu, fv], ...S.leute.map(l => iso(l.x, l.y)), ...nahe.filter(d => ["beet","bau","wasser",...GEBAEUDE].includes(d.art)).map(d => iso(...mitte(d)))];
  const sx = W / 2 / kam.z + 110, sy = H / 2 / kam.z + 180;
  for (const e of liste) {
    const [u, v] = iso(e.x, e.y);
    if (Math.abs(u - kam.x) > sx || Math.abs(v - kam.y) > sy) continue;
    if (e.feuer) { maleFeuer(u, v); if (S.ausbau) balken(u, v + 34, S.ausbau.fort / dauer(S.ausbau)); }
    else if (e.d) maleDing(e.d, u, v);
    else if (e.sturz) { const p = klemm((t - e.sturz.t0) / 1.1); maleBaum({x:e.x, y:e.y}, u, v, e.sturz.seite * 1.5 * p ** 2.4, 1 - klemm((t - e.sturz.t0 - 1.1) / .5)); }
    else if (e.haendler) maleHaendler(u, v); else if (e.m) maleFeind(e.m, u, v);
    else if (e.h) maleTier(e.h, u, v);
    else if (e.soldat) maleSoldat(e.soldat, u, v);
    else maleMensch(e.l, e.i, u, v);
  }
  maleEffekte(); maleGetier();
  g.restore();

  if (S.start === "ort") return;
  maleLicht();
  maleNebel();

  g.save(); g.globalCompositeOperation = "lighter";
  const [px, py] = schirm(MITTE, MITTE), st = (.4 + .6 * klemm(S.glut / 60)) * (1 + Math.sin(t * 11) * .03);
  schein(px, py - 40 * kam.z, (170 + 40 * S.stufe) * kam.z * st, `rgba(255,122,28,${.16 + .2 * nacht})`);
  if (nacht > .1) {
    for (const l of [...S.leute, ...(S.armee || [])]) if (!drinnen(l)) { const [a, b] = schirm(l.x, l.y); schein(a, b - 24 * kam.z, 44 * kam.z, `rgba(255,150,50,${.3 * nacht})`); }
    maleAugen();
    for (const d of S.dinge) {
      if (d.art === "leuchtfeuer" && d.an) { const [a, b] = schirm(d.x, d.y); schein(a, b - 50 * kam.z, 130 * kam.z, `rgba(255,140,40,${.5 * nacht})`); }
      const name = d.art === "huette" ? hausBild(d) : d.art;
      if (FENSTER[name] && !sprite(name).eigen) { const [a, b] = schirm(...mitte(d)); for (const [ox, oy] of FENSTER[name]) schein(a + ox * kam.z, b + oy * kam.z, 24 * kam.z, `rgba(255,196,80,${.85 * nacht})`); }
    }
    for (let i = 0; i < 30; i++) {
      const [a, b] = schirm(MITTE + Math.sin(i * 12.9) * 17 + Math.sin(t * .3 + i), MITTE + Math.cos(i * 7.7) * 17 + Math.cos(t * .23 + i * 2));
      schein(a, b - 30 * kam.z, 7 * kam.z, `rgba(210,255,120,${nacht * (.5 + .5 * Math.sin(t * 2 + i))})`);
    }
  }
  g.restore();
}
