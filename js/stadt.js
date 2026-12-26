"use strict";
/* ---------- Die große Stadt: neue Gebäude, ihre Wirkung und dein Held ---------- */
const STADT = {
  // art: [Name, Bild, Holz, Stein, Gold, Bauzeit, Größe, ab Zeitalter, Arbeitsplätze, Reiter, Wirkung]
  herrenhaus:["Herrenhaus","🏘️",90,60,30,32,2,2,0,"Wohnen","Sechs Betten unter einem Dach."],
  garten:["Blumengarten","🌷",12,0,0,6,1,0,0,"Wohnen","Schönes Grün: Alle laufen etwas schneller (höchstens 5 zählen)."],
  imkerei:["Imkerei","🐝",20,0,0,10,1,0,1,"Nahrung","Der Imker liefert Honig."],
  winzer:["Weingut","🍇",50,20,0,18,2,2,2,"Nahrung","Trauben für Essen und Gold."],
  saegewerk:["Sägewerk","🪚",45,20,0,18,2,1,2,"Rohstoffe","Die Säger liefern stetig Holz."],
  steinmetz:["Steinmetz","🗿",50,10,0,18,2,1,2,"Rohstoffe","Die Steinmetze liefern stetig Stein."],
  schmiede:["Schmiede","⚒️",45,40,10,22,2,1,2,"Handwerk","Jeder Schmied: Wachen treffen härter."],
  schneiderei:["Schneiderei","🧵",40,15,0,16,2,1,1,"Handwerk","Näht Kleider für Gold. Mit Wolle doppelt so viel."],
  toepferei:["Töpferei","🏺",35,15,0,16,2,0,1,"Handwerk","Töpfe bringen Gold."],
  markt:["Markt","⚖️",50,20,0,20,2,1,1,"Stadt","Der Händler am Stand verdient Gold."],
  taverne:["Taverne","🍺",45,15,0,18,2,0,1,"Stadt","Gute Laune: Alle sind 12 % schneller."],
  kirche:["Kirche","⛪",60,60,20,30,2,1,1,"Stadt","Der Priester heilt am Feuer und schützt die Flamme."],
  heiler:["Heilerhaus","🌿",35,20,10,18,2,1,1,"Stadt","Verletzte genesen schnell, egal wo."],
  schule:["Schule","📚",45,30,10,22,2,1,1,"Stadt","Der Lehrer bringt Erfahrung ⭐."],
  bibliothek:["Bibliothek","📜",60,60,40,28,2,2,1,"Stadt","Viel Erfahrung ⭐."],
  badehaus:["Badehaus","🛁",50,40,10,22,2,2,1,"Stadt","Frisch gewaschen: Alle sind 8 % schneller."],
  denkmal:["Denkmal","🗽",10,40,15,16,1,1,0,"Stadt","Das Feuer brennt sparsamer (höchstens 3 zählen)."],
  rathaus:["Rathaus","🏛️",120,100,60,45,2,2,1,"Stadt","Vier Betten und Steuern in Gold. Nur eines."],
  kathedrale:["Kathedrale","🕍",250,300,150,70,2,3,2,"Stadt","Solange dort jemand dient, erlischt das Feuer nie. Nur eine."],
  kaserne:["Kaserne","🏰",70,60,20,28,2,2,0,"Kampf","Platz für drei weitere Wachen."],
  magierturm:["Magierturm","🔮",60,80,60,30,1,2,1,"Kampf","Der Magier schleudert Blitze auf Monster."],
};
for (const [art, [name, bild, holz, stein, gold, dauer_, gr, ab, plaetze, gruppe, hilfe]] of Object.entries(STADT)) {
  BAUTEN[art] = {name, bild, holz, stein, gold, dauer:dauer_, g:gr, hilfe:plaetze ? plaetze + " Arbeiter" : name};
  if (ab) AB[art] = ab;
  if (plaetze) PLATZ[art] = plaetze;
  GEBAEUDE.push(art); TEXTE_STADT[art] = hilfe;
}
const EINZIGARTIG = ["rathaus", "kathedrale"];
BAUTEN.weg = {name:"Straße", bild:"🟫", holz:0, stein:1, dauer:1.5, g:1, hilfe:"je Stück"};
const amWerk = d => arbeiter(d).some(l => l.tun?.art === "werkeln" && l.tun.da);
const aktiv = k => S.dinge.some(d => d.art === k && amWerk(d));
const fleissige = k => S.dinge.reduce((n, d) => n + (d.art === k ? arbeiter(d).length : 0), 0);
const stadtTempo = () => 1 + (besetzt("taverne") ? .12 : 0) + (besetzt("badehaus") ? .08 : 0) + .01 * Math.min(5, anzahl("garten"));
const feuerSchutz = () => (besetzt("kirche") ? .7 : 1) * (besetzt("kathedrale") ? .7 : 1);
const schmiedeKraft = () => .4 * Math.min(4, fleissige("schmiede"));

// Was die Arbeitsgebäude liefern: [Sekunden je Lieferung, was]
const LIEFERT = {
  imkerei:[22, () => ({essen:3})], winzer:[20, () => ({essen:2, gold:1})], saegewerk:[9, () => ({holz:2})], steinmetz:[11, () => ({stein:2})],
  schneiderei:[22, () => S.wolle > 0 ? (S.wolle--, {gold:4}) : {gold:2}], toepferei:[24, () => ({gold:2})], markt:[18, () => ({gold:3})],
  rathaus:[20, () => ({gold:2 + Math.floor(S.leute.length / 8)})], schule:[10, () => ({xp:1})], bibliothek:[6, () => ({xp:1})],
};
const WARENBILD = {holz:"🪵", essen:"🍞", stein:"🪨", gold:"🪙", xp:"⭐"};
function stadtSchritt(dt) {
  for (const d of S.dinge) {
    const l = LIEFERT[d.art]; if (!l) continue;
    const n = arbeiter(d).filter(a => a.tun?.art === "werkeln" && a.tun.da).length; if (!n) continue;
    if ((d.takt = (d.takt || 0) + dt * n) < l[0]) continue;
    d.takt = 0;
    const was = l[1]();
    for (const k in was) was[k] = Math.round(was[k] * stufenKraft(d) * (k === "xp" ? 1 : (1 + .2 * stufeVon("werke")) * ertrag(k)));
    for (const [k, v] of Object.entries(was)) { if (k === "essen") liefere(d.art === "imkerei" ? "Honig" : "Trauben", v); else S[k] += v; }
    effekt({art:"text", x:d.x, y:d.y, text:Object.entries(was).map(([k, v]) => `+${v} ${WARENBILD[k]}`).join(" ")});
  }
  const arzt = aktiv("heiler"), priester = aktiv("kirche");
  if (arzt || priester) for (const l of S.leute) if (!l.ko && l.leben !== undefined && (arzt || Math.hypot(l.x - MITTE, l.y - MITTE) < 4)) l.leben = Math.min(maxLeben(l), l.leben + dt * ((arzt ? 1.5 : 0) + (priester ? 1 : 0)));
  if (aktiv("kathedrale")) S.glut = Math.max(S.glut, 15);
  heldSchritt(dt);
}

/* ----- Der Held ----- */
const KLASSEN = {
  krieger:{name:"Krieger", bild:"⚔️", text:"Doppelter Schaden, viel Leben. Greift Monster von selbst an."},
  jaegerin:{name:"Jägerin", bild:"🏹", text:"Schießt mit dem Bogen auf alles, was nahe kommt."},
  baumeister:{name:"Baumeister", bild:"🔨", text:"Baut fast dreimal so schnell."},
  kundschafter:{name:"Kundschafter", bild:"🧭", text:"Läuft viel schneller und sieht weiter durch den Nebel."},
};
const HELD_HAAR = ["#7a4a24","#e0b95a","#c0552c","#1d1612","#e8e4dc","#6a3f9e"], HELD_KLEID = ["#c4473a","#3f74b0","#3f8a4a","#8a58a0","#d08c2c","#2c2c34"];
const istHeld = l => !!l.held && !!S.held;
const heldKlasse = l => istHeld(l) ? S.held.klasse : null;
const kaempfer = l => ["krieger","jaegerin"].includes(heldKlasse(l));
const heldStufe = () => 1 + Math.floor(Math.sqrt((S.held?.xp || 0) / 12));
const heldLeben = l => istHeld(l) ? Math.round(((S.held.klasse === "krieger" ? 220 : 150) + 20 * heldStufe() + 80 * stufeVon("heldleben")) * (1 + .4 * pow("held")) * (1 + .15 * bonus("held"))) : 0;
const heldSchaden = l => istHeld(l) ? (1 + .15 * bonus("held")) * (S.held.klasse === "krieger" ? 6 : 4) * (1 + .15 * (heldStufe() - 1)) * (1 + .25 * stufeVon("heldkraft")) * (1 + .4 * pow("held")) : 1;
const heldTempo = l => istHeld(l) ? (S.held.klasse === "kundschafter" ? 1.4 : 1.05) + .02 * (heldStufe() - 1) : 1;
function heldErfahrung(n) {
  const vor = heldStufe(); S.held.xp = (S.held.xp || 0) + n;
  if (heldStufe() > vor) { melde(`⭐ ${S.held.name} erreicht Stufe ${heldStufe()}!`); ton("schatz"); }
}
let heldUhr = 0, heldHieb = 0;
function heldSchritt(dt) {
  if (!S.held || S.start) return;
  let h = S.leute.find(l => l.held);
  if (!h) {
    // Neues Spiel: einer der ersten drei ist der Held. Älterer Spielstand: er kommt dazu.
    if (S.zeit < 5 && S.leute.length) h = S.leute[0]; else { neuerBewohner(MITTE, MITTE + 2); h = S.leute.at(-1); }
    Object.assign(h, {held:true, name:S.held.name, jahre:22, bogen:S.held.klasse === "jaegerin", leben:undefined});
  }
  if (h.ko) return;
  // Der Held schlägt um sich und heilt von selbst.
  h.leben = Math.min(maxLeben(h), (h.leben ?? maxLeben(h)) + dt * 4);
  if ((heldHieb += dt) > 1.1) { heldHieb = 0; const nah = feinde().filter(m => Math.hypot(m.x - h.x, m.y - h.y) < 2.2); if (nah.length) { effekt({art:"staub", x:h.x, y:h.y, g:.9}); for (const m of nah) triff(m, heldSchaden(h) * .6 * kraft(), h); } }
  if (h.tun && (heldUhr += dt) > 12) { heldUhr = 0; heldErfahrung(1); }
}
// Der Held stirbt nicht: er fällt um und steht am nächsten Morgen am Feuer wieder auf.
function heldFaellt(l) {
  Object.assign(l, {ko:true, leben:1, x:MITTE, y:MITTE + 1, tun:null, last:null, traegt:false});
  if (gewaehlte.includes(l)) waehle(l);
  melde(`💫 ${l.name} ist zusammengebrochen und erholt sich bis zum Morgen.`); ton("tod");
}

/* ----- Held erstellen ----- */
let entwurf = null;
function zeigeHeldWahl() {
  entwurf = {name:"", modus:"normal", klasse:"krieger", haar:HELD_HAAR[0], kleid:HELD_KLEID[0], frisur:0};
  $("h-namefeld").value = ""; heldKnoepfe(); $("held").showModal();
}
function heldKnoepfe() {
  const reihe = (id, liste) => $(id).replaceChildren(...liste);
  const wahlKnopf = (text, feld, wert, stil) => { const b = knopf(text, () => { entwurf[feld] = wert; heldKnoepfe(); }, entwurf[feld] === wert ? "an" : ""); if (stil) b.style.cssText = stil; return b; };
  reihe("held-modus", Object.entries(MODI).map(([k, v]) => wahlKnopf(v[0], "modus", k)));
  $("modus-text").textContent = MODI[entwurf.modus][1];
  reihe("held-klasse", Object.entries(KLASSEN).map(([k, v]) => wahlKnopf(`${v.bild} ${v.name}`, "klasse", k)));
  $("held-text").textContent = KLASSEN[entwurf.klasse].text;
  const farbe = (f, feld) => wahlKnopf(entwurf[feld] === f ? "✓" : "", feld, f, `background:${f};width:44px;color:${f === "#e8e4dc" || f === "#e0b95a" ? "#222" : "#fff"}`);
  reihe("held-haar", HELD_HAAR.map(f => farbe(f, "haar")));
  reihe("held-kleid", HELD_KLEID.map(f => farbe(f, "kleid")));
  reihe("held-frisur", ["Kurz","Lang","Zopf"].map((n, i) => wahlKnopf(n, "frisur", i)));
}
function maleHeldBild() {
  if (!$("held").open) return;
  const c = $("held-bild"), x = c.getContext("2d");
  g = x; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.translate(c.width / 2, c.height - 30); g.scale(4, 4);
  const vorher = S.held; S.held = entwurf;
  oval(0, 2, 13, 5, "#00000055"); figur({held:true, jahre:22, bogen:entwurf.klasse === "jaegerin", beruf:null, ohneSitz:true}, 0, "stehen", 0, 0);
  S.held = vorher; g = g0;
}
document.getElementById("h-fertig").onclick = () => {
  S.modus = entwurf.modus || "normal"; if (S.w && !S.w.aktiv) S.w.in = tagDauer();
  S.held = {...entwurf, name:$("h-namefeld").value.trim().slice(0, 14) || "Robin", xp:0};
  $("held").close(); heldSchritt(0); sichern();
};
document.getElementById("held").addEventListener("cancel", e => e.preventDefault());

// Umhang und Frisur machen den Helden auf einen Blick erkennbar.
function maleUmhang(sch, hueft) {
  const w = Math.sin(t * 3) * 2;
  poly(S.held.kleid, [sch[0] - 7, sch[1]], [sch[0] + 2, sch[1]], [-6, hueft + 12], [-18 + w, hueft + 8]); poly("#00000033", [sch[0] - 7, sch[1]], [-18 + w, hueft + 8], [-12 + w, hueft + 10]);
}
function maleFrisur(k) {
  const f = S.held.haar;
  if (S.held.frisur === 1) { poly(f, [k[0] - 10, k[1] - 2], [k[0] - 3, k[1] - 6], [k[0] - 4, k[1] + 14], [k[0] - 13, k[1] + 12]); }
  if (S.held.frisur === 2) { linie(f, 5, [k[0] - 8, k[1] - 4], [k[0] - 16, k[1] + 4], [k[0] - 15, k[1] + 14]); oval(k[0] - 9, k[1] - 5, 3, 3, "#e8c35a"); }
  linie("#e8c35a", 2.2, [k[0] - 9, k[1] - 6], [k[0] + 9, k[1] - 7]);
}
