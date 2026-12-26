"use strict";
/* ---------- Karten: nach jeder Nacht eine von drei ---------- */
const SELTEN = [["Gewöhnlich","#b8b2a6",60],["Selten","#5aa0ff",28],["Episch","#c06bff",12],["Legendär","#ffc53d",0]];
// k: [Zeichen, Name, Text, Seltenheit, höchstens]
const KARTEN = {
  scharf:["🗡️","Scharfe Klingen","+25 % Schaden für alle",0,99], ernte:["🌾","Reiche Ernte","+30 % Ertrag",0,99], flink:["👟","Flinke Füße","+12 % Tempo",0,12],
  zaeh:["❤️","Zähes Volk","+25 % Leben",0,99], heer:["⛺","Großes Heer","+6 Soldaten",0,99], turm:["🏹","Scharfschützen","Türme +40 % Schaden",0,99],
  bau:["🔨","Bienenfleiß","+50 % Bautempo",0,10], brut:["🍼","Kindersegen","Ausbildung 30 % schneller",0,10], ziegel:["🧱","Feste Mauern","+50 % Leben für Gebäude",0,99],
  held:["⭐","Heldenmut","Held +40 % Schaden und Leben",0,99], werk:["🏭","Fleißige Werke","Betriebe liefern +25 %",0,99], vorrat:["📦","Volle Lager","Sofort: viel von allem",0,99],
  doppel:["🎯","Doppelschuss","Pfeile treffen zwei Gegner",1,3], dornen:["🌵","Dornenmauern","Wer Mauern schlägt, wird verletzt",1,5], felder:["🚜","Doppelte Ernte","Felder liefern doppelt",1,4],
  glut:["🐉","Heiße Glut","Flamme und Feuerschalen brennen doppelt",1,8], gier:["💰","Goldrausch","+50 % Gold je Gegner",1,20], schnell:["⏱️","Sturmtruppen","Armee schlägt 20 % öfter",1,6],
  wieder:["🕊️","Zweite Chance","Ein Viertel der gefallenen Soldaten steht wieder auf",2,3], wucht:["💣","Wuchtschläge","Nahkämpfer treffen auch Umstehende",2,2], segen:["🌟","Feuersegen","Gegner am Feuer verbrennen viel schneller",2,4],
  phoenix:["🔥","Phönixfeuer","Das Feuer entfacht sich einmal selbst neu",3,3], koenig:["👑","Königsschatz","Alle Rohstoffe verdoppelt, sofort",3,9], titan:["🗿","Titanenheer","Armee +60 % Leben und Schaden",3,3], meister:["🏗️","Meisterwerke","Alle Betriebe +50 %, für immer",3,1],
};
const hatEwig = k => k === "werk" && pow("meister") > 0;
function gibVorrat(mal) {
  for (const k of ["holz","essen","stein","gold"]) S[k] = Math.round(S[k] + (mal ? S[k] : 150 + 40 * welle().nr));
  for (const k in S.m || {}) S.m[k] = Math.round(S.m[k] + (mal ? S.m[k] : 30 + 8 * welle().nr));
}
const KARTE_SOFORT = {vorrat:() => gibVorrat(false), koenig:() => gibVorrat(true)};
function zieheKarten() {
  const legendaer = S.legendaer > 0, wahl_ = [];
  const offen = Object.keys(KARTEN).filter(k => pow(k) < KARTEN[k][4] && (legendaer ? KARTEN[k][3] >= 2 : KARTEN[k][3] < 3));
  while (wahl_.length < 3 && offen.length) {
    const gewicht = k => legendaer ? (KARTEN[k][3] === 3 ? 4 : 1) : SELTEN[KARTEN[k][3]][2] / offen.filter(o => KARTEN[o][3] === KARTEN[k][3]).length;
    let z = Math.random() * offen.reduce((s, k) => s + gewicht(k), 0), i = 0;
    while (i < offen.length - 1 && (z -= gewicht(offen[i])) > 0) i++;
    wahl_.push(...offen.splice(i, 1));
  }
  return wahl_;
}
function zeigePower() {
  if (!S.angebot?.every(k => KARTEN[k])) S.angebot = null;
  S.angebot ||= zieheKarten();
  document.getElementById("power-titel").textContent = S.legendaer > 0 ? "Boss besiegt! Wähle eine Karte" : "Wähle eine Karte";
  document.getElementById("power-karten").replaceChildren(...S.angebot.map(k => {
    const [bild_, name, text, s] = KARTEN[k], b = knopf(`<em>${SELTEN[s][0]}</em><span>${bild_}</span>${name}${pow(k) ? " " + (pow(k) + 1) : ""}<small>${text}</small>`, () => {
      (S.pow ||= {})[k] = pow(k) + 1; S.wahlen--; if (S.legendaer > 0) S.legendaer--; delete S.angebot; KARTE_SOFORT[k]?.(); document.getElementById("power").close(); ton("sieg"); sichern();
    });
    b.style.border = `3px solid ${SELTEN[s][1]}`; b.style.boxShadow = `0 0 ${6 + 8 * s}px ${SELTEN[s][1]}88`;
    return b;
  }));
  document.getElementById("power").showModal();
}
