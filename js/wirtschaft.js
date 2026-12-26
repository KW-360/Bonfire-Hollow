"use strict";
/* ---------- Materialien, Betriebe, Gebäudestufen und Karten ---------- */
const matHat = k => S.m?.[k] || 0;
Object.assign(WARENBILD, Object.fromEntries(Object.entries(MAT).map(([k, v]) => [k, v[1]])));
const gib = (k, n) => { if (MAT[k]) (S.m ||= {})[k] = (S.m[k] || 0) + n; else S[k] += n; };
const hab = k => MAT[k] ? matHat(k) : S[k];

/* ----- Betriebe: verarbeiten von selbst, solange jemand dort arbeitet ----- */
// art: [Name, Zeichen, Holz, Stein, Gold, ab Zeitalter, Sekunden, hinein, heraus, Wand, Dach, Extra, Text]
const WERKE = {
  saegewerk:["Sägewerk","🪚",45,20,0,0,9,{holz:4},{bretter:2},null,null,null,"Macht aus Holz Bretter."],
  gerberei:["Gerberei","🟤",40,15,0,1,11,{essen:4},{leder:2},"#c9a57a","#6e4a2c","fass","Macht aus Vorräten Leder."],
  koehlerei:["Köhlerei","⚫",50,30,0,2,10,{holz:5},{kohle:2},"#77706a","#2d2a28","rauch","Verkohlt Holz zu Kohle."],
  eisenmine:["Eisenmine","⛓️",70,50,0,2,12,{},{eisen:1},"#8a8d92","#4a4f58","fels","Fördert Eisen."],
  ziegelei:["Ziegelei","🧱",90,70,20,3,12,{stein:3,kohle:1},{ziegel:2},"#c98a62","#8a3f2c","rauch","Brennt aus Stein und Kohle Ziegel."],
  weberei:["Weberei","🧶",90,40,30,3,13,{essen:5},{stoff:2},"#d9c9e0","#6a4a8a","fass","Webt Stoff."],
  kristallmine:["Kristallmine","💎",120,160,80,4,14,{},{kristall:1},"#9a8ac0","#4a2f7a","kristall","Schürft leuchtende Kristalle."],
  manaquelle:["Manaquelle","✨",100,180,120,4,12,{kristall:1},{mana:2},"#8aa8d8","#31407a","kristall","Zieht Mana aus Kristallen."],
  stahlwerk:["Stahlwerk","🔩",200,200,150,5,12,{eisen:2,kohle:2},{stahl:2},"#8f9aa6","#3a424c","rauch","Kocht Stahl."],
  zahnradwerk:["Zahnradwerk","⚙️",220,160,180,5,12,{stahl:1,bretter:1},{zahnrad:2},"#b89a6a","#5a4a30","rauch","Dreht Zahnräder."],
  reaktor:["Reaktor","⚡",300,300,250,6,8,{kristall:1,kohle:1},{strom:3},"#c8d8e8","#1f6a8a","neon","Erzeugt Strom."],
  chipfabrik:["Chipfabrik","🔲",300,260,300,6,12,{strom:2,stahl:1},{chips:1},"#dfe6ee","#2a7a62","neon","Baut Chips."],
  plasmawerk:["Plasmawerk","🟣",320,320,350,6,14,{strom:3,mana:1},{plasma:1},"#e0d0f0","#7a2a9a","neon","Bändigt Plasma."],
};
for (const [art, [name, bild, holz, stein, gold, ab, , , , , , , text]] of Object.entries(WERKE)) {
  BAUTEN[art] = {name, bild, holz, stein, gold, dauer:18, g:2, hilfe:"2 Arbeiter"};
  if (ab) AB[art] = ab; else delete AB[art];
  PLATZ[art] = 2; TEXTE_STADT[art] = text; delete LIEFERT[art];
  if (!GEBAEUDE.includes(art)) GEBAEUDE.push(art);
}

/* ----- Bilder: dieselben Fachwerkhäuser wie überall, je Betrieb in eigener Farbe mit Zubehör ----- */
const dunkler = (f, k = .68) => "#" + [1,3,5].map(i => Math.round(parseInt(f.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
const WERKZEUG_DRAN = {
  fass:() => { for (const [x, y] of [[40,34],[58,26]]) { form("#a06c3a", () => g.roundRect(x - 8, y - 20, 16, 22, 5)); linie("#3b2515", 2, [x - 8, y - 12], [x + 8, y - 12]); oval(x, y - 20, 7, 3, "#d8a86a"); } },
  rauch:() => { for (let i = 0; i < 3; i++) oval(30 + i * 9, -112 - i * 13, 9 + i * 3, 8 + i * 2, "#d8d4cc88"); oval(48, 26, 14, 9, "#2a2420"); oval(46, 22, 5, 4, "#ff8a2a"); },
  fels:() => { poly("#85837d", [30,38], [44,8], [70,20], [76,36]); poly("#a9a79f", [44,8], [70,20], [56,24]); oval(52, 28, 6, 4, "#c98a4a"); oval(64, 32, 4, 3, "#e0a860"); },
  kristall:() => { for (const [x, y, s] of [[48,30,1.2],[66,28,.8],[-70,24,.9]]) { poly("#a77cf0", [x - 8 * s, y], [x, y - 30 * s], [x + 8 * s, y], [x, y + 6 * s]); poly("#e8d8ff", [x, y - 30 * s], [x + 8 * s, y], [x, y + 6 * s]); } },
  neon:() => { for (const y of [-6,-24]) linie("#5ff0ff", 3, [-56, y - 14], [-2, y + 12], [54, y - 12]); linie("#cfd8e0", 3, [4,-104], [4,-136]); oval(4, -138, 5, 5, "#ff5ad0"); },
};
for (const [art, w] of Object.entries(WERKE)) if (w[9]) zunftBau(art, {dach:[w[10], dunkler(w[10])], wand:[dunkler(w[9], .84), w[9]], fenster:[.6], tor:true, kamin:w[11] === "rauch"}, w[1], WERKZEUG_DRAN[w[11]]);
zunftBau("stadthaus", {a:100, b:78, h:82, rh:44, hoch:true, kamin:true, dach:DACHFARBEN.ZIEGEL, wand:DACHFARBEN.WAENDE[1], fenster:[.18,.4,.62,.84]}, "🏠");
zunftBau("turmhaus", {a:100, b:80, h:104, rh:50, hoch:true, kamin:true, dach:DACHFARBEN.BLAU, wand:DACHFARBEN.WAENDE[0], fenster:[.18,.4,.62,.84]}, "🏙️", () => { linie("#3b2515", 3, [-6,-148], [-6,-172]); poly("#c4473a", [-6,-172], [22,-166], [-6,-158]); });

function werkSchritt(dt) {
  for (const d of S.dinge) {
    const w = WERKE[d.art]; if (!w) continue;
    const n = arbeiter(d).filter(a => a.tun?.art === "werkeln" && a.tun.da).length; if (!n) { d.stockt = null; continue; }
    if ((d.takt = (d.takt || 0) + dt * n * (1 + .2 * stufeVon("verarbeiten")) * (hatWunder("uhrwerk") ? 2 : 1)) < w[6]) continue;
    const fehlt = Object.entries(w[7]).find(([k, v]) => hab(k) < v);
    if (fehlt) { d.stockt = fehlt[0]; continue; }
    d.takt = 0; d.stockt = null;
    for (const [k, v] of Object.entries(w[7])) gib(k, -v);
    const was = {};
    for (const [k, v] of Object.entries(w[8])) { was[k] = Math.round(v * stufenKraft(d) * (1 + .2 * stufeVon("werke")) * (1 + .25 * pow("werk"))); gib(k, was[k]); }
    effekt({art:"text", x:d.x, y:d.y, text:Object.entries(was).map(([k, v]) => `+${v} ${WARENBILD[k]}`).join(" ")});
  }
}

/* ----- Gebäudestufen ----- */
const STUFENBAR = d => d.art !== "huette" && (WERKE[d.art] || LIEFERT[d.art] || ["wachhaus","kaserne","wachturm","magierturm","muehle","baeckerei","fischerhuette","stall","jagdhuette","werkbank","holzhain","steinmine","goldmine"].includes(d.art));
const stufe_ = d => d.lv || 1;
const stufenKraft = d => (1 + .8 * (stufe_(d) - 1)) * (hatEwig("werk") ? 1.5 : 1);
const stufenName = ["", "I", "II", "III", "IV", "V"];
function stufenPreis(d) {
  const n = stufe_(d), b = BAUTEN[d.art], k = {holz:Math.round((b.holz || 20) * 1.8 ** n), stein:Math.round(((b.stein || 10) + 10) * 1.8 ** n)};
  if (n >= 2) k.bretter = 20 * n; if (n >= 3) k.gold = 40 * n; if (n >= 4) k.eisen = 30 * n;
  return k;
}
function stufeHoch(d) {
  const k = stufenPreis(d); if (stufe_(d) >= 5 || !reicht(k)) return;
  zahle(k); d.lv = stufe_(d) + 1; effekt({art:"lodern", x:d.x + .5, y:d.y + .5}); ton("sieg"); melde(`⬆️ ${BAUTEN[d.art].name} ist jetzt Stufe ${stufenName[d.lv]}.`); sichern();
}
// Sterne über ausgebauten Gebäuden, Hinweis wenn etwas fehlt.
function maleStufen() {
  g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.textAlign = "center"; g.textBaseline = "middle";
  for (const d of S.dinge) {
    if (!(d.lv > 1) && !d.stockt) continue;
    const [x, y] = mitte(d), [u, v] = schirm(x, y); if (u < -40 || u > W + 40 || v < -40 || v > H + 120) continue;
    if (d.lv > 1) { g.font = `${Math.max(8, 11 * kam.z)}px system-ui`; g.fillStyle = "#ffd23f"; g.fillText("★".repeat(d.lv - 1), u, v + 36 * kam.z); }
    if (d.stockt) { const o = v - 105 * kam.z; oval(u, o, 17, 16, "#4a1a14ee"); g.font = "16px system-ui"; g.fillText(WARENBILD[d.stockt], u, o); g.fillStyle = "#ff8a75"; g.font = "bold 14px system-ui"; g.fillText("!", u + 13, o - 9); }
  }
  g.restore();
}

/* ----- Mehr Upgrades ----- */
neuUp("verarbeiten", "wirtschaft", "Fließband", "🛠️", "Betriebe 20 % schneller", {holz:60, bretter:15});
neuUp("felder", "wirtschaft", "Dünger", "🌱", "Felder +30 %", {essen:60, holz:30});
neuUp("handel", "wirtschaft", "Handelswege", "🐫", "+5 % alle Materialien je Minute", {gold:60, stoff:10}, 20);
neuUp("tempo_armee", "kampf", "Marschtritt", "🥁", "Armee 10 % schneller", {essen:60, leder:10}, 20);
neuUp("zielen", "kampf", "Scharfe Augen", "🎯", "Fernkämpfer +0,5 Reichweite", {bretter:20, gold:20}, 8);
neuUp("schlacht", "kampf", "Schlachtrausch", "💥", "Armee schlägt 8 % öfter", {eisen:20, gold:30}, 30);
neuUp("opfer", "feuer", "Glutkern", "❤️‍🔥", "Feuer nimmt 10 % weniger Schaden", {stein:80, holz:80}, 15);
let handelUhr = 0;
function wirtschaftSchritt(dt) {
  werkSchritt(dt);
  if ((handelUhr += dt) > 60) { handelUhr = 0; const n = stufeVon("handel"); if (n) for (const k in S.m || {}) S.m[k] += Math.ceil(S.m[k] * .05 * Math.min(n, 6)); }
}
