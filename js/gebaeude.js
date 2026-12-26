"use strict";
/* ---------- Platzhalter für die Gebäude (außen und innen) ---------- */
{
  const stamm = (x, y, l) => { linie("#7a4c28", 11, [x,y], [x+l,y]); oval(x+l, y, 4.5, 5.5, "#e0b478"); oval(x+l, y, 2, 2.4, "#8a5a32"); };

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

  innen("stall", () => { raum(130, "#b09a58", "#b98a5a", "#8a5c34", 84); for (const x of [-60, 0, 60]) linie("#6b4424", 5, [x, -30 + Math.abs(x) * .25], [x, -4 + Math.abs(x) * .25]); for (let i = 0; i < 40; i++) linie("#e0c060", 2, [-80 + i * 4, 10 + (i * 7) % 26], [-74 + i * 4, 6 + (i * 5) % 24]); });
  innen("muehle", () => { raum(115, "#a8854f", "#d9d0b8", "#bfb59c", 100); oval(0, -4, 36, 17, "#8d9094"); oval(0, -14, 36, 17, "#b9bcbe"); linie("#6b4424", 8, [0, -14], [0, -100]); for (const [x, y] of [[-55, 10], [-35, 22], [62, 6]]) { oval(x, y - 9, 12, 12, "#d9c08c"); oval(x, y - 21, 5, 4, "#b99a62"); } });
  innen("baeckerei", () => { raum(125, "#c8965e", "#f4dfb0", "#dcc08a", 90); form("#9a877b", () => g.roundRect(20, -92, 66, 70, 26)); form("#2a1c10", () => g.roundRect(36, -62, 34, 30, 14)); oval(53, -40, 11, 10, "#ff7a1f"); oval(53, -37, 5, 6, "#ffe08a"); poly("#c08a50", [-70,-2], [-30,-22], [-4,-9], [-44,11]); for (const [x, y] of [[-52,-6],[-36,-13],[-22,-8],[-40,0]]) { oval(x, y, 9, 6, "#c8863a"); oval(x - 2, y - 2, 4, 2, "#eec17a"); } });
  innen("fischerhuette", () => { raum(105, "#8a7048", "#b98a5a", "#8a5c34", 80); for (const x of [-78,-62,-46]) linie("#7a5533", 2.5, [x, -20], [x + 14, -100]); for (let i = 0; i < 4; i++) { const x = 24 + i * 16, y = -72 + i * 8; linie("#6b4424", 1.5, [x, y - 12], [x, y]); oval(x, y + 8, 5, 10, "#7fa8c4"); poly("#7fa8c4", [x-5,y+22], [x,y+14], [x+5,y+22]); } form("#a5754a", () => g.roundRect(20, 0, 34, 20, 5)); oval(37, 2, 15, 6, "#7fa8c4"); });
  innen("jagdhuette", () => { raum(115, "#9c7a4a", "#b98a5a", "#8a5c34", 88); for (const x of [-72,-50]) { g.strokeStyle = "#5a3b24"; g.lineWidth = 3; g.beginPath(); g.arc(x, -62 - (x + 72) * .5, 20, -1.3, 1.3); g.stroke(); } oval(54, -72, 14, 10, "#d8c3a0"); for (const s of [-1,1]) linie("#e8dcc0", 3, [54 + s * 8, -80], [54 + s * 24, -92], [54 + s * 20, -104]); oval(10, 14, 40, 18, "#9c7146"); });
  innen("kate", () => {
    poly("#c9a272", [-112,-6], [0,-150], [0,-55]); poly("#a57a4b", [112,-6], [0,-150], [0,-55]);
    poly("#a8854f", [-112,-6], [0,-55], [112,-6], [0,55]);
    linie("#6b4424", 6, [-112,-6], [6,-162]); linie("#6b4424", 6, [112,-6], [-6,-162]); linie("#6b4424", 4, [0,-55], [0,-150]);
    oval(-12, 0, 36, 17, "#9c7146"); oval(-24, -5, 11, 7, "#e3c9a0"); glut(52, 8); form("#c08a50", () => g.roundRect(-70, -26, 22, 20, 6));
  });
  innen("haus", () => { raum(130, "#c8965e", "#f4dfb0", "#dcc08a", 88); bett(-65, -6, "#c4473a"); bett(-5, -36, "#3f74b0"); regal(42, -108, 1); tisch(48, -6); glut(-2, 30); });
  innen("grosshaus", () => {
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
  stall:{bett:[], steh:[[-45,26],[50,22]]}, muehle:{bett:[], steh:[[-60,30],[55,28]]}, baeckerei:{bett:[], steh:[[5,8],[-55,32]]},
  fischerhuette:{bett:[], steh:[[-30,20],[30,30]]}, jagdhuette:{bett:[], steh:[[-30,22],[36,24]]},
  kate:{bett:[[-12,0]], steh:[]}, haus:{bett:[[-65,-6],[-5,-36]], steh:[[70,8],[20,20]]},
  grosshaus:{bett:[[-78,-8],[-32,-38],[46,-40],[98,-12]], steh:[[-35,34],[45,32]]},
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
  if (!name || name === "leuchtfeuer") { dialog.close(); return; }
  g = ig; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 720, 600);
  g.scale(2, 2); g.translate(180, 195);
  setze("innen_" + name);

  const hier = S.leute.map((l, i) => ({l, i})).filter(({l}) => drinnen(l) && l.tun.x === d.x && l.tun.y === d.y);
  if (d.art === "lager") {
    const voll = k => Math.min(1, S[k] / 400);
    for (let n = 0; n < Math.ceil(voll("holz") * 12); n++) { const a = 26 + (n % 4) * 15 + Math.floor(n / 4) * 8, b = -24 + (n % 4) * 8 + Math.floor(n / 4) * 4 - Math.floor(n / 4) * 14; oval(a, b, 9, 9, "#8a5a32"); oval(a, b, 6, 6, "#e0b478"); }
    for (let n = 0; n < Math.ceil(voll("essen") * 9); n++) { const a = -48 + (n % 3) * 24, b = 20 + (n % 3) * 9 - Math.floor(n / 3) * 16; oval(a, b, 12, 12, rund(a - 4, b - 4, 18, "#eedcae", "#b99a62")); oval(a, b - 12, 5, 4, "#c9ab72"); }
    for (let n = 0; n < Math.ceil(voll("stein") * 9); n++) oval(52 + (n % 3) * 13 - Math.floor(n / 3) * 4, 6 + (n % 3) * 5 + Math.floor(n / 3) * 10, 8, 6, "#9d9f9c");
  }
  if (d.art === "stall") S.tiere.filter(t => t.stall && t.stall[0] === d.x && t.stall[1] === d.y).forEach((tier, i) => maleTier({...tier, x:0, y:0, blick:i % 2 ? 1 : -1, ruht:true}, -62 + (i % 5) * 32, -22 + Math.floor(i / 5) * 30 + (i % 2) * 14));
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
  const info = {lager:"Abgabestelle: Wer in der Nähe arbeitet, hat kurze Wege.", latrine:"Wer muss, geht hierher statt ins Gebüsch.", werkbank:"Gute Werkzeuge: Alle sammeln schneller.", stall:stallText(d), muehle:anzahl("baeckerei") ? "Mehl für die Bäckerei: Weizen wird zu Brot." : "Dazu fehlt noch eine Bäckerei.", baeckerei:anzahl("muehle") ? "Hier wird Brot gebacken." : "Dazu fehlt noch eine Mühle.", fischerhuette:"Wer Nahrung sammelt, angelt auch hier.", jagdhuette:"Wer Nahrung sammelt, geht jetzt selbst auf die Jagd.", wachhaus:`Wachen: ${S.leute.filter(l => l.beruf === "wache").length} von ${wachPlaetze()}. Teile sie unten mit 🛡️ ein.`}[d.art];
  document.getElementById("i-text").textContent = info || (hier.length ? "Drinnen: " + hier.map(h => h.l.name).join(", ") : "Gerade ist niemand da.");
  const n = d.art === "huette" ? HAUS[d.stufe + 1] : null;
  knopf.hidden = !n;
  if (n) { const text = `Ausbauen: ${n.name} (${preis(n)})`; if (knopf.textContent !== text) knopf.textContent = text; knopf.disabled = !reicht(n); }
}
document.getElementById("i-zu").onclick = () => document.getElementById("innen").close();
document.getElementById("i-ausbau").onclick = () => {
  if (!hausAusbauen(offen)) return;
  document.getElementById("innen").close(); melde("Freie Bewohner bauen das Haus aus."); sichern();
};
