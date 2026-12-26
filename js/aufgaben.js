"use strict";
/* ---------- Schritt für Schritt: immer nur eine Aufgabe, mit Zeiger auf das Ziel ---------- */
const hat = art => S.dinge.some(d => d.art === art);
const imBau = art => S.dinge.some(d => d.art === "bau" && d.was === art);
const arbeitet = b => S.leute.some(l => l.beruf === b);
const naechstesDing = art => S.dinge.filter(d => d.art === art && imLicht(d.x, d.y)).sort((a, b) => Math.hypot(a.x - MITTE, a.y - MITTE) - Math.hypot(b.x - MITTE, b.y - MITTE))[0];
// Zeigt erst auf eine freie Person, dann auf das Ziel.
function schicke(art) {
  if (!gewaehlt) { const l = S.leute.find(l => !l.beruf) || S.leute.find(l => l.beruf !== "wache"); return l && {feld:[l.x, l.y], hoch:44}; }
  const d = naechstesDing(art); return d && {feld:[d.x, d.y], hoch:70};
}
// Führt durch das Baumenü.
function baueHin(art) {
  if (imBau(art)) return null;
  if (wahl === art) return {knopf:"s-ja"};
  if ($("baumenue").hidden) return null;
  const gruppe = Object.keys(GRUPPEN).find(g => GRUPPEN[g].includes(art));
  return reiter === gruppe ? {knopf:"b-" + art} : {knopf:[...$("reiter").children].find(b => b.dataset.g === gruppe)};
}
const AUFGABEN = [
  {titel:"Schicke jemanden Holz holen", hilfe:"Tippe eine Person an, dann einen Baum.", fertig:() => arbeitet("holz"), zeig:() => schicke("baum")},
  {titel:"Sorge für Essen", hilfe:"Schicke jemanden zu den Beeren.", fertig:() => arbeitet("essen"), zeig:() => schicke("busch")},
  {titel:"Bilde einen Bewohner aus", hilfe:"Tippe auf dein Haus. Kostet Essen.", fertig:() => S.leute.length > 3 || wartende() > 0, zeig:() => hausDing?.art === "huette" ? {knopf:"h-neu"} : (d => d && {feld:[d.x + .5, d.y + .5], hoch:110})(S.dinge.find(d => d.art === "huette"))},
  {titel:"Hole Stein", hilfe:"Schicke jemanden zu den Felsen.", fertig:() => arbeitet("stein") || S.stein >= 30, zeig:() => schicke("fels")},
  {titel:"Hole Gold", hilfe:"Die glitzernden Felsen sind Gold.", fertig:() => S.gold >= 10 || hat("wachhaus"), zeig:() => arbeitet("gold") ? null : schicke("gold")},
  {titel:"Teile eine Wache ein", hilfe:"Tippe auf das Wachhaus.", fertig:() => arbeitet("wache"), zeig:() => hausDing?.art === "wachhaus" ? {knopf:"h-wache"} : (d => d && {feld:[d.x + .5, d.y + .5], hoch:150})(S.dinge.find(d => d.art === "wachhaus"))},
  {titel:"Erobere die erste Ruine", hilfe:"Wachen ins Unbekannte schicken, bis eine Ruine auftaucht. Dann angreifen.", fertig:() => S.dinge.some(d => d.art === "ruine" && d.leer), zeig:() => (d => d && {feld:[d.x + .5, d.y + .5], hoch:110})(S.dinge.find(d => d.art === "ruine" && d.stark === 2 && erkundet(d.x, d.y)))},
  {titel:"Erreiche die Dorfzeit", hilfe:"Baue 4 Gebäude, dann tippe auf das Lagerfeuer.", fertig:() => epoche() >= 1, zeig:() => hausDing === "feuer" ? {knopf:"h-epoche"} : {feld:[MITTE, MITTE], hoch:120}},
  {titel:"Vergrößere das Feuer", hilfe:"Tippe auf das Lagerfeuer.", fertig:() => S.stufe >= 2 || !!S.ausbau, zeig:() => hausDing === "feuer" ? {knopf:"h-feuer"} : {feld:[MITTE, MITTE], hoch:120}},
  {titel:"Breite dich aus", hilfe:"Baue ein Leuchtfeuer am Rand des Lichts.", fertig:() => LEUCHTEN.length > 0, zeig:() => baueHin("leuchtfeuer")},
  {titel:"Kaufe eine Verbesserung", hilfe:"Bei den Werkzeugen (unten: Rohstoffe) oder am Feuer.", fertig:() => Object.values(S.up || {}).some(n => n > 0)},
  {titel:"Wachse auf 12 Bewohner", hilfe:"Baue Häuser und sorge für Essen.", fertig:() => S.leute.length >= 12},
  {titel:"Entfache das Freudenfeuer", hilfe:"Feuer auf Stufe 4.", fertig:() => S.stufe >= 4},
];
function warnungText() {
  if (S.glut < 30 && S.holz < 1) return "⚠️ Das Feuer erlischt! Hole Holz.";
  if (S.essen < 3) return "⚠️ Das Essen ist aus.";
  if (S.dinge.some(d => SPEICHER[d.art] && fuellung(d) >= KAP)) return "📦 Ein Lager ist voll. Tippe darauf.";
  if (S.leute.some(l => l.getroffen)) return "⚔️ Deine Leute werden angegriffen!";
  if (S.blutAktiv !== undefined) return "🩸 Blutmond!";
  if (MONSTER.length) return "👁️ Etwas schleicht im Dunkeln.";
  return "";
}
function zeigeAufgabe() {
  while (AUFGABEN[S.aufgabe || 0]?.fertig()) { S.aufgabe = (S.aufgabe || 0) + 1; melde("✅ Geschafft!"); }
  const a = AUFGABEN[S.aufgabe || 0];
  setze$("auf-nr", a ? `AUFGABE ${(S.aufgabe || 0) + 1} VON ${AUFGABEN.length}` : "GESCHAFFT");
  setze$("auf-titel", a ? a.titel : "Die Senke leuchtet"); setze$("auf-hilfe", a ? a.hilfe : "Baue weiter, wie du magst.");
  $("auf-balken").style.width = 100 * (S.aufgabe || 0) / AUFGABEN.length + "%";
  setze$("warnung", warnungText());
}
let gezeigt = null;
function maleZeiger() {
  const ziel = AUFGABEN[S.aufgabe || 0]?.zeig?.() || null;
  const knopfZiel = ziel?.knopf && (typeof ziel.knopf === "string" ? $(ziel.knopf) : ziel.knopf);
  if (gezeigt !== knopfZiel) { gezeigt?.classList.remove("zeig"); knopfZiel?.classList.add("zeig"); gezeigt = knopfZiel; }
  if (!ziel?.feld) return;
  const [u, v] = schirm(...ziel.feld), y = v - ziel.hoch * kam.z + Math.sin(t * 5) * 7;
  if (u < 0 || u > W || y < 60 || y > H) return;
  g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  poly("#ffe27a", [u - 9, y - 30], [u + 9, y - 30], [u + 9, y - 14], [u + 18, y - 14], [u, y + 6], [u - 18, y - 14], [u - 9, y - 14]);
  linie("#6b4a10", 2, [u - 9, y - 30], [u + 9, y - 30], [u + 9, y - 14], [u + 18, y - 14], [u, y + 6], [u - 18, y - 14], [u - 9, y - 14], [u - 9, y - 30]);
  g.restore();
}
let warZ = 0;
function warneNacht() {
  const z = (S.zeit || 0) % 290;
  if (warZ < 120 && z >= 120 && z < 130) melde("🌆 Bald wird es Nacht. Hol deine Leute näher ans Feuer.");
  warZ = z;
}
