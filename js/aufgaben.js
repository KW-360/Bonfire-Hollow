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
  if ($("baumenue").hidden) return {knopf:"d-bauen"};
  const gruppe = Object.keys(GRUPPEN).find(g => GRUPPEN[g].includes(art));
  return reiter === gruppe ? {knopf:"b-" + art} : {knopf:[...$("reiter").children].find(b => b.dataset.g === gruppe)};
}
const beete = () => S.dinge.filter(d => d.art === "beet").length;
const AUFGABEN = [
  {titel:"Setze alle an die Arbeit", hilfe:"Tippe rechts auf „Alle einteilen“.", fertig:() => arbeitet("holz") && arbeitet("essen"), zeig:() => ({knopf:"einteilen"})},
  {titel:"Mehr Leute!", hilfe:"Tippe auf dein Haus und dann auf „Neuer Bewohner“.", fertig:() => S.leute.length > 3 || wartende() > 0, zeig:() => hausDing?.art === "huette" ? {knopf:"h-neu"} : (d => d && {feld:[d.x + .5, d.y + .5], hoch:110})(S.dinge.find(d => d.art === "huette"))},
  {titel:"Lege ein Feld an", hilfe:"Bauen ➜ Nahrung ➜ Feld, dann über den Boden ziehen.", fertig:() => beete() >= 4, zeig:() => baueHin("beet")},
  {titel:"Wirb 3 Soldaten an", hilfe:"Unten auf ⚔️ Armee.", fertig:() => (S.armee || []).length >= 3, zeig:() => ({knopf:$("a-schwert") || "d-armee"})},
  {titel:"Überstehe die erste Nacht", hilfe:"Das Feuer darf nicht ausgehen. Halte Holz bereit.", fertig:() => (S.stat?.wellen || 0) >= 1},
  {titel:"Kaufe ein Upgrade", hilfe:"Unten auf ⬆️ Upgrades.", fertig:() => Object.values(S.up || {}).some(n => n > 0), zeig:() => ({knopf:"d-upgrades"})},
  {titel:"Baue ein zweites Haus", hilfe:"Bauen ➜ Wohnen. Jedes Gebäude bringt Licht.", fertig:() => S.dinge.filter(d => d.art === "huette").length >= 2, zeig:() => baueHin("huette")},
  {titel:"Ziehe eine Mauer", hilfe:"Bauen ➜ Kampf ➜ Palisade, dann ziehen.", fertig:() => S.dinge.filter(d => MAUERLEBEN[d.art]).length >= 6, zeig:() => baueHin("palisade")},
  {titel:"Erkunde die Dunkelheit", hilfe:"Armee ➜ Marschieren, dann ins Dunkle tippen.", fertig:() => S.dinge.some(d => ORTE.includes(d.art) && d.entdeckt && Math.hypot(d.x - MITTE, d.y - MITTE) > 20), zeig:() => ({knopf:"d-armee"})},
  {titel:"Erreiche die Dorfzeit", hilfe:"Baue 4 Gebäude, dann tippe auf das Lagerfeuer.", fertig:() => epoche() >= 1, zeig:() => hausDing === "feuer" ? {knopf:"h-epoche"} : {feld:[MITTE, MITTE], hoch:120}},
  {titel:"Besiege einen Boss", hilfe:"Unten auf 👹 Horde ➜ Bosswelle rufen.", fertig:() => meilen() >= 1, zeig:() => ({knopf:$("w-boss") || "d-welle"})},
  {titel:"Wachse auf 30 Bewohner", hilfe:"Häuser bauen, ausbauen, Leute ausbilden.", fertig:() => S.leute.length >= 30},
];
function warnungText() {
  if (S.glut < 30 && S.holz < 1) return "⚠️ Das Feuer erlischt! Hole Holz.";
  if (S.essen < 3) return "⚠️ Das Essen ist aus.";
  if (S.leute.some(l => l.getroffen)) return "⚔️ Deine Leute werden angegriffen!";
  if (MONSTER.some(m => m.raub)) return "🏴 Räuber greifen an!";
  return "";
}
function zeigeAufgabe() {
  if (S.aufgabeV !== 2) { S.aufgabeV = 2; S.aufgabe = 0; }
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
