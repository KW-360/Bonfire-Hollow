"use strict";
/* ---------- Platzhalter für die Gebäude (außen und innen) ---------- */
const SCHORNSTEIN = {huette:[25, -112], steinhaus:[29, -146]};
const FENSTER = {huette:[[-31,-17],[31,-17]], steinhaus:[[-36,-18],[36,-18],[0,-50]], wachhaus:[[0,-28]]};
{
  const DACH = {stroh:["#f0cf6a","#cf9c3c","#9a6c28"], ziegel:["#e8825a","#bd5134","#8a3424"], schiefer:["#8fb0c9","#5a7d9e","#3c5876"], holz:["#b98a5a","#8a5c34","#5c3a20"]};
  const wuerf = zufall(5);
  const stamm = (x, y, l) => { linie("#7a4c28", 11, [x,y], [x+l,y]); oval(x+l, y, 4.5, 5.5, "#e0b478"); oval(x+l, y, 2, 2.4, "#8a5a32"); };
  const fass = (x, y) => { form(verlauf(x-11, 0, x+11, 0, "#c08a50", "#7a4c28"), () => g.roundRect(x-11, y-26, 22, 28, 8)); for (const d of [-18,-6]) linie("#4a3020", 2, [x-11,y+d], [x,y+d+3], [x+11,y+d]); oval(x, y-26, 10, 4, "#d8a86a"); };
  const sack = (x, y) => { oval(x, y-9, 12, 12, rund(x-4, y-13, 18, "#eedcae", "#b99a62")); oval(x, y-21, 5, 4, "#c9ab72"); linie("#7a5533", 2, [x-5,y-18], [x+5,y-18]); };
  const fenster = (x, y) => { oval(x, y, 10, 11, "#6b4424"); oval(x, y, 7.5, 8.5, rund(x-3, y-3, 12, "#cfeaf5", "#4f7d95")); linie("#6b4424", 1.5, [x-7,y], [x+7,y]); linie("#6b4424", 1.5, [x,y-8], [x,y+8]); };
  const tuer = (x, y, w = 13, h = 30) => { form(verlauf(0, y-h, 0, y, "#8a5530", "#5a331c"), () => { g.moveTo(x-w, y); g.lineTo(x-w, y-h+w); g.arc(x, y-h+w, w, Math.PI, 0); g.lineTo(x+w, y); }); oval(x+w*.5, y-h*.4, 2, 2, "#ffd86b"); };
  const wand = (x, y, w, h, f) => form(verlauf(x-w, 0, x+w, 0, ...f), () => { g.moveTo(x-w, y-5); g.lineTo(x-w+3, y-h); g.lineTo(x+w-3, y-h); g.lineTo(x+w, y-5); g.quadraticCurveTo(x, y+16, x-w, y-5); });
  const dach = (x, y, w, hoch, f, stroh) => {
    const E = y+8, o = y-hoch, L = x-w, R = x+w;
    const s = () => { g.moveTo(L,E); g.quadraticCurveTo(L+20,E-8,x-w*.55,o+28); g.quadraticCurveTo(x-w*.4,o,x-w*.15,o+4); g.quadraticCurveTo(x,o+12,x+w*.15,o+4); g.quadraticCurveTo(x+w*.4,o,x+w*.55,o+28); g.quadraticCurveTo(R-20,E-8,R,E); g.quadraticCurveTo(x,E+17,L,E); };
    form(verlauf(L, o, R, E, ...f), s); g.save(); g.beginPath(); s(); g.clip();
    for (let r = 0; r < 10; r++) for (let i = -12; i <= 12; i++) {
      const a = x+i*11+(r%2)*5.5, b = o+12+r*(E-o)/9;
      if (stroh) linie(wuerf() < .5 ? "#00000030" : "#ffffff48", 2, [a,b-7], [a+wuerf()*4-2, b+8]);
      else { g.strokeStyle = "#00000038"; g.lineWidth = 2; g.beginPath(); g.arc(a, b, 6, .1, 3); g.stroke(); }
    }
    g.restore(); linie(f[2], 6, [L,E], [x-w*.5,E+8], [x,E+9], [x+w*.5,E+8], [R,E]);
  };
  const kamin = (x, y) => { form("#9a877b", () => g.roundRect(x-8, y, 16, 30, 4)); form("#6b5950", () => g.roundRect(x-11, y-4, 22, 8, 3)); };
  const aussen = (name, k, male) => platzhalter[name] = vorlage(260, 240, 130, 205, () => { g.scale(k, k); male(); });

  aussen("zelt", 1, () => {
    poly(verlauf(-60, 0, 60, 0, "#d8b684", "#b88a58", "#7d5a38"), [-66,0], [-6,-92], [6,-92], [66,0], [0,14]);
    for (const [a,b] of [[-30,-30],[18,-44],[34,-16]]) { oval(a, b, 13, 9, "#9c7146"); linie("#5c3d22", 1.5, [a-10,b], [a+10,b]); }
    poly("#3a2415", [-18,10], [0,-46], [18,10]); poly("#c9a272", [-18,10], [0,-46], [-7,10]);
    for (const s of [-1,1]) linie("#6b4424", 5, [s*4,-86], [-s*14,-112]);
  });
  aussen("huette", .9, () => {
    wand(0, 0, 54, 40, ["#fff0cf","#ecd09c","#c9a472"]);
    for (let i = -4; i <= 4; i++) oval(i*12, 5-i*i*.5, 7, 5, i%2 ? "#b8b1a6" : "#8a847c");
    for (const a of [-50,-19,19,50]) linie("#8a5c34", 5, [a,-38], [a,-2]);
    tuer(0, 6); fenster(-35, -18); fenster(35, -18); dach(0, -40, 76, 70, DACH.stroh, true); kamin(28, -112);
  });
  aussen("steinhaus", .85, () => {
    wand(0, 0, 66, 78, ["#e3e2da","#b9b8b1","#85868a"]);
    for (let r = 0; r < 6; r++) for (let i = -4; i < 4; i++) { const a = i*16+(r%2)*8+8, b = -8-r*12; linie("#7d7f8266", 1.2, [a-6,b], [a+6,b], [a+6,b-9]); }
    linie("#6b4424", 7, [-66,-42], [0,-36], [66,-42]); tuer(0, 8, 15, 36);
    for (const a of [-42,42]) fenster(a, -20); for (const a of [-42,0,42]) fenster(a, -58);
    for (const a of [-42,42]) { form("#8a5c34", () => g.roundRect(a-13, -9, 26, 7, 3)); for (let i = 0; i < 7; i++) { oval(a-10+i*3.4, -11, 3, 3, "#4f8f3c"); oval(a-10+i*3.4, -13, 2, 2, ["#ff6b8a","#ffd23f","#fff"][i%3]); } }
    dach(0, -78, 90, 78, DACH.ziegel); kamin(34, -160);
  });
  aussen("lager", .85, () => {
    for (const a of [-66,66]) linie("#6b4424", 8, [a,-4], [a,-62]);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4-r; i++) { const a = -48+i*15+r*7.5, b = -10-r*12; oval(a, b, 8, 8, "#8a5a32"); oval(a, b, 6, 6, "#e0b478"); oval(a, b, 2.6, 2.6, "#b98a52"); }
    sack(16, -4); sack(36, 2); sack(27, -18); fass(56, 4); dach(0, -58, 86, 50, DACH.holz, true); fass(-84, 8);
    for (let i = 0; i < 3; i++) { form("#a5754a", () => g.roundRect(74+i*3, -4-i*16, 26, 15, 3)); for (let k = 0; k < 3; k++) oval(80+i*3+k*7, -5-i*16, 4, 4, "#d93456"); }
  });
  aussen("latrine", .75, () => {
    wand(0, 0, 30, 62, ["#c8965e","#a5754a","#6f4a2a"]);
    for (let i = -2; i <= 2; i++) linie("#6f4a2a", 1.5, [i*11,-60], [i*11,0]);
    tuer(0, 6, 14, 48);
    form("#ffe29a", () => { g.moveTo(0,-22); g.bezierCurveTo(-11,-29,-6,-38,0,-32); g.bezierCurveTo(6,-38,11,-29,0,-22); });
    dach(0, -60, 48, 40, DACH.holz);
  });
  aussen("werkbank", .85, () => {
    for (const a of [-62,62]) linie("#6b4424", 7, [a,-24], [a,-70]);
    dach(0, -70, 82, 36, DACH.schiefer);
    for (const a of [-44,28]) linie("#6b4424", 7, [a,-22], [a,4]);
    poly("#c08a50", [-54,-30], [34,-30], [40,-20], [-48,-20]); linie("#7a4c28", 5, [-48,-19], [40,-19]);
    linie("#7a5533", 4, [-36,-32], [-20,-46]); linie("#b9bec4", 9, [-24,-50], [-14,-40]); linie("#d5d9dd", 3, [-2,-31], [24,-36]); linie("#7a5533", 4, [22,-35], [30,-38]);
    stamm(-36, 8, 40);
    poly("#6d7278", [46,-22], [80,-22], [72,-14], [68,-14], [68,-4], [76,2], [50,2], [58,-4], [58,-14]);
    oval(-80, -8, 13, 13, "#9d9f9c"); oval(-80, -8, 3, 3, "#4a3020"); linie("#6b4424", 5, [-90,6], [-80,-8], [-70,6]);
  });
  aussen("wachhaus", .85, () => {
    wand(0, 0, 46, 50, ["#e3e2da","#b9b8b1","#85868a"]);
    for (let r = 0; r < 4; r++) for (let i = -3; i < 3; i++) linie("#7d7f8266", 1.2, [i*15+(r%2)*7, -8-r*11], [i*15+(r%2)*7+11, -8-r*11]);
    tuer(0, 6, 13, 34);
    for (const a of [-40,-14,14,40]) linie("#6b4424", 6, [a,-50], [a,-100]);
    form(verlauf(-52, 0, 52, 0, "#c8965e", "#7a4c28"), () => g.roundRect(-54, -78, 108, 26, 5));
    for (let i = -4; i <= 4; i++) linie("#6f4a2a", 1.5, [i*12,-76], [i*12,-54]);
    dach(0, -100, 66, 52, DACH.schiefer); linie("#6b4424", 3, [0,-148], [0,-184]); poly("#d9452e", [0,-184], [34,-176], [0,-166]);
    oval(-24, -24, 13, 15, "#b03a2a"); oval(-24, -24, 5, 5, "#e8c35a");
  });

  /* Innenräume: Ursprung ist die Mitte des Fußbodens. */
  const raum = (w, boden, w1, w2, hoch) => {
    const h = w/2;
    oval(0, h*.7, w*1.02, h*.55, "#1e340f44");
    poly(w1, [-w,0], [0,-h], [0,-h-hoch], [-w,-hoch]); poly(w2, [w,0], [0,-h], [0,-h-hoch], [w,-hoch]); poly(boden, [-w,0], [0,-h], [w,0], [0,h]);
    for (let i = 1; i < 7; i++) { const k = i/7; linie("#00000022", 1.5, [-w+w*k, h*k], [w*k, -h+h*k]); }
    linie("#6b4424", 7, [-w,0], [-w,-hoch], [0,-h-hoch], [w,-hoch], [w,0]); linie("#6b4424", 5, [0,-h], [0,-h-hoch]); linie("#8a5c34", 5, [-w,0], [0,h], [w,0]);
  };
  const bett = (x, y, f) => { poly("#7a4c28", [x-30,y], [x,y-15], [x+30,y], [x,y+15]); poly("#f4ead2", [x-27,y-6], [x,y-19], [x+27,y-6], [x,y+8]); poly(f, [x-14,y-1], [x+8,y-13], [x+27,y-6], [x,y+8]); oval(x-13, y-9, 9, 5, "#fff", -.45); };
  const tisch = (x, y) => { for (const d of [-16,16]) linie("#6b4424", 4, [x+d,y], [x+d,y+14]); oval(x, y, 26, 13, "#c08a50"); oval(x-9, y-4, 6, 4, "#fff6e8"); oval(x+8, y, 7, 4, "#b07c42"); for (const d of [5,9,12]) oval(x+d, y-3, 2.6, 2.6, "#d93456"); };
  const glut = (x, y) => { for (let i = 0; i < 9; i++) { const a = i/9*6.283; oval(x+Math.cos(a)*15, y+Math.sin(a)*7, 5, 4, "#9d9f9c"); } oval(x, y-8, 7, 12, "#ff7a1f"); oval(x, y-5, 3.5, 7, "#ffe08a"); };
  const regal = (x, y, d) => { for (let r = 0; r < 2; r++) { linie("#6b4424", 4, [x,y-r*22], [x+42,y-r*22+21*d]); for (let i = 0; i < 4; i++) { const a = x+6+i*10, b = y-r*22+(6+i*10)*.5*d-3; oval(a, b-4, 4, 5, ["#c0552c","#e8dcc0","#5a7d9e","#8a9a4a"][(i+r)%4]); } } };
  const schild = (x, y, c) => { oval(x, y, 13, 15, c); oval(x, y, 5, 5, "#e8c35a"); };
  const innen = (name, male) => platzhalter["innen_" + name] = vorlage(360, 300, 180, 195, male);

  innen("zelt", () => {
    poly("#c9a272", [-112,-6], [0,-150], [0,-55]); poly("#a57a4b", [112,-6], [0,-150], [0,-55]);
    poly("#a8854f", [-112,-6], [0,-55], [112,-6], [0,55]);
    linie("#6b4424", 6, [-112,-6], [6,-162]); linie("#6b4424", 6, [112,-6], [-6,-162]); linie("#6b4424", 4, [0,-55], [0,-150]);
    oval(-12, 0, 36, 17, "#9c7146"); oval(-24, -5, 11, 7, "#e3c9a0"); glut(52, 8); form("#c08a50", () => g.roundRect(-70, -26, 22, 20, 6));
  });
  innen("huette", () => { raum(130, "#c8965e", "#f4dfb0", "#dcc08a", 88); bett(-65, -6, "#c4473a"); bett(-5, -36, "#3f74b0"); regal(42, -108, 1); tisch(48, -6); glut(-2, 30); });
  innen("steinhaus", () => {
    raum(150, "#b98a5a", "#d9d8d0", "#b4b3ac", 105);
    for (const s of [-1,1]) for (let i = 0; i < 2; i++) { const a = s*(45+i*55), b = -135+i*28; oval(a, b, 11, 13, "#6b4424"); oval(a, b, 8, 10, "#9fd0e8"); }
    bett(-78, -8, "#c4473a"); bett(-32, -38, "#3f74b0"); bett(46, -40, "#8a58a0"); bett(98, -12, "#4f8f5a"); oval(5, 18, 34, 17, "#b0462f"); tisch(5, 12); glut(5, 56);
  });
  innen("lager", () => { raum(125, "#a8854f", "#b98a5a", "#8a5c34", 84); regal(-102, -54, -1); });
  innen("latrine", () => { raum(68, "#8a7048", "#c8965e", "#a5754a", 74); form("#c08a50", () => g.roundRect(-22, -26, 44, 26, 5)); oval(0, -26, 22, 8, "#d8a86a"); oval(0, -26, 10, 4, "#2a1c10"); form("#f4ead2", () => g.roundRect(35, -42, 10, 14, 4)); oval(-25, 12, 9, 6, "#6f9a3c"); });
  innen("werkbank", () => {
    raum(125, "#b09060", "#9aa0a6", "#7f858c", 84);
    for (const [a,b] of [[-88,-76],[-60,-90],[-32,-104]]) { linie("#7a5533", 4, [a,b], [a,b+24]); linie("#d5d9dd", 9, [a-6,b], [a+6,b]); }
    for (const [a,b] of [[-55,2],[-20,20],[28,-4]]) linie("#6b4424", 5, [a,b], [a,b+16]);
    poly("#c08a50", [-60,0], [-10,-25], [30,-5], [-20,20]); stamm(-35, -4, 40); linie("#b9bec4", 7, [0,-12], [16,-4]); glut(70, -2);
    poly("#6d7278", [32,14], [68,14], [60,22], [56,22], [56,34], [44,34], [44,22]);
  });
  innen("wachhaus", () => {
    raum(130, "#9c9a92", "#b9b8b1", "#96958f", 96);
    for (let i = 0; i < 4; i++) { const a = -88+i*20, b = -32-i*10; linie("#7a5533", 3, [a,b+4], [a,b-56]); poly("#d5d9dd", [a-4,b-55], [a,b-70], [a+4,b-55]); }
    schild(30, -86, "#b03a2a"); schild(74, -64, "#3c5876"); bett(55, -10, "#b03a2a"); bett(12, -34, "#3c5876"); tisch(-12, 14);
  });
}

/* ---------- Blick ins Innere ---------- */
// Betten und Plätze je Raum, passend zu den Innenbildern.
const PLAETZE = {
  zelt:{bett:[[-12,0]], steh:[]}, huette:{bett:[[-65,-6],[-5,-36]], steh:[[70,8],[20,20]]},
  steinhaus:{bett:[[-78,-8],[-32,-38],[46,-40],[98,-12]], steh:[[-35,34],[45,32]]},
  lager:{bett:[], steh:[[-30,12],[20,38],[-60,6]]}, latrine:{bett:[], steh:[[0,-6]]},
  werkbank:{bett:[], steh:[[-68,28],[88,24]]}, wachhaus:{bett:[[55,-10],[12,-34]], steh:[[-55,22],[30,30]]},
};
let offen = null;
const innenBild = document.getElementById("i-bild"), ig = innenBild.getContext("2d");
const innenName = d => d.art === "huette" ? HAUS[d.stufe].bild : d.art === "bau" ? null : d.art;
function oeffne(d) { offen = d; document.getElementById("innen").showModal(); zeichneInnen(); }

function zeichneInnen() {
  const dialog = document.getElementById("innen");
  if (!dialog.open || !offen) return;
  const d = offen, name = innenName(d), knopf = document.getElementById("i-ausbau");
  if (!name) { dialog.close(); return; }
  g = ig; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 720, 600);
  g.scale(2, 2); g.translate(180, 195);
  setze("innen_" + name);

  const hier = S.leute.map((l, i) => ({l, i})).filter(({l}) => drinnen(l) && l.tun.x === d.x && l.tun.y === d.y);
  if (d.art === "lager") {
    const voll = k => Math.min(1, S[k] / lagerMax());
    for (let n = 0; n < Math.ceil(voll("holz") * 12); n++) { const a = 26 + (n % 4) * 15 + Math.floor(n / 4) * 8, b = -24 + (n % 4) * 8 + Math.floor(n / 4) * 4 - Math.floor(n / 4) * 14; oval(a, b, 9, 9, "#8a5a32"); oval(a, b, 6, 6, "#e0b478"); }
    for (let n = 0; n < Math.ceil(voll("essen") * 9); n++) { const a = -48 + (n % 3) * 24, b = 20 + (n % 3) * 9 - Math.floor(n / 3) * 16; oval(a, b, 12, 12, rund(a - 4, b - 4, 18, "#eedcae", "#b99a62")); oval(a, b - 12, 5, 4, "#c9ab72"); }
    for (let n = 0; n < Math.ceil(voll("stein") * 9); n++) oval(52 + (n % 3) * 13 - Math.floor(n / 3) * 4, 6 + (n % 3) * 5 + Math.floor(n / 3) * 10, 8, 6, "#9d9f9c");
  }
  const platz = PLAETZE[name];
  let bett = 0, steh = 0;
  for (const {l, i} of hier) {
    const schlaeft = l.tun.art === "schlafen";
    const p = schlaeft ? platz.bett[bett++ % Math.max(1, platz.bett.length)] : platz.steh[steh++ % Math.max(1, platz.steh.length)];
    if (!p) continue;
    if (schlaeft) {      // Kopf auf dem Kissen, der Rest unter der Decke
      g.save(); g.translate(p[0] - 12, p[1] - 11); g.beginPath(); g.rect(-14, -30, 30, 34); g.clip();
      g.translate(0, 26); g.scale(.72, .72); figur({}, i, "liegen", 0, 0); g.restore();
      const z = (uhr * .5 + i * .3) % 1; g.fillStyle = `rgba(255,255,255,${1 - z})`; g.font = "bold 14px system-ui"; g.fillText("z", p[0] + z * 10, p[1] - 24 - z * 22);
    } else {
      g.save(); g.translate(p[0], p[1] + 14); g.scale(p[0] > 0 ? -1 : 1, 1);
      const pose = l.tun.art === "werkeln" ? "bauen" : l.tun.art === "klo" ? "essen" : "stehen";
      figur(l, i, pose, 0, schwung(uhr + i)); g.restore();
    }
    g.fillStyle = "#1b1512"; g.font = "11px system-ui"; g.textAlign = "center"; g.fillText(l.name, p[0], p[1] + (schlaeft ? 22 : 28)); g.textAlign = "start";
  }
  g = g0;

  document.getElementById("i-name").textContent = d.art === "huette" ? `${HAUS[d.stufe].name} · ${HAUS[d.stufe].betten} ${d.stufe > 1 ? "Betten" : "Bett"}` : BAUTEN[d.art].name;
  const info = {lager:`Platz für je ${lagerMax()} Holz, Essen und Stein.`, latrine:"Wer muss, geht hierher statt ins Gebüsch.", werkbank:"Gute Werkzeuge: Alle sammeln schneller.", wachhaus:`Wachen: ${S.leute.filter(l => l.beruf === "wache").length} von ${wachPlaetze()}. Teile sie unten mit 🛡️ ein.`}[d.art];
  document.getElementById("i-text").textContent = info || (hier.length ? "Drinnen: " + hier.map(h => h.l.name).join(", ") : "Gerade ist niemand da.");
  const n = d.art === "huette" ? HAUS[d.stufe + 1] : null;
  knopf.hidden = !n;
  if (n) { const text = `Ausbauen: ${n.name} (${n.holz}🪵 ${n.stein}🪨)`; if (knopf.textContent !== text) knopf.textContent = text; knopf.disabled = S.holz < n.holz || S.stein < n.stein; }
}
document.getElementById("i-zu").onclick = () => document.getElementById("innen").close();
document.getElementById("i-ausbau").onclick = () => {
  if (!hausAusbauen(offen)) return;
  document.getElementById("innen").close(); melde("Freie Bewohner bauen das Haus aus."); sichern();
};
