"use strict";
/* ---------- Langsam wachsen: Ausbildung, Verbesserungen und Neuanfang mit Funken ---------- */
const UPGRADES = {
  aexte:{ort:"lager", name:"Äxte", bild:"🪓", max:5, hilfe:"schneller Holz", k:{holz:30, essen:20}},
  hacken:{ort:"lager", name:"Spitzhacken", bild:"⛏️", max:5, hilfe:"schneller Stein & Gold", k:{holz:30, essen:25, stein:15}},
  sensen:{ort:"lager", name:"Sicheln", bild:"🌾", max:5, hilfe:"schneller ernten", k:{holz:25, gold:8}},
  koerbe:{ort:"lager", name:"Körbe", bild:"🧺", max:5, hilfe:"+1 pro Gang", k:{holz:40, essen:30, gold:5}},
  stiefel:{ort:"lager", name:"Stiefel", bild:"👢", max:4, hilfe:"schneller laufen", k:{essen:50, gold:10}},
  waffen:{ort:"wachhaus", name:"Waffen", bild:"🗡️", max:5, hilfe:"härtere Schläge", k:{holz:25, gold:15, xp:6}},
  drill:{ort:"wachhaus", name:"Übung", bild:"🥋", max:5, hilfe:"schlagen öfter", k:{essen:40, xp:10}},
  fackeln:{ort:"wachhaus", name:"Fackeln", bild:"🕯️", max:3, hilfe:"brennen länger", k:{holz:40, gold:5}},
  glut:{ort:"feuer", name:"Steinkranz", bild:"🪨", max:4, hilfe:"Feuer frisst weniger Holz", k:{stein:30, essen:20}},
};
const stufeVon = k => S.up?.[k] || 0;
// Jede Stufe kostet deutlich mehr als die davor.
const upPreis = k => Object.fromEntries(Object.entries(UPGRADES[k].k).map(([r, n]) => [r, Math.round(n * 1.5 ** stufeVon(k))]));
function kaufe(k) {
  const p = upPreis(k);
  if (stufeVon(k) >= UPGRADES[k].max || !reicht(p)) return;
  zahle(p); (S.up ||= {})[k] = stufeVon(k) + 1; melde(`${UPGRADES[k].name}: Stufe ${S.up[k]}.`); sichern();
}

/* Funken bleiben über einen Neuanfang hinweg. */
const FUNKEN_KEY = "bonfire-hollow-funken";
const funken = () => { try { return +localStorage.getItem(FUNKEN_KEY) || 0; } catch { return 0; } };
const tempoFunken = () => 1 + .04 * funken();
const funkenJetzt = () => S.stufe + Math.floor(S.leute.length / 4) + Math.floor(Object.values(S.up || {}).reduce((a, b) => a + b, 0) / 3);
function weiterziehen() {
  const n = funkenJetzt();
  if (!confirm(`Weiterziehen? Du beginnst neu und behältst ${n} Funken. Jeder Funke macht für immer 4 % schneller und gibt 10 Holz und Essen zum Start.`)) return;
  try { localStorage.setItem(FUNKEN_KEY, funken() + n); } catch { return melde("Die Funken lassen sich hier nicht speichern."); }
  neuesSpiel(); schliesseBlaetter(); gewaehlte = []; gewaehlt = null; $("auswahl").hidden = true; sichern(); startText();
  melde(`Neues Land. Du trägst ${funken()} Funken bei dir.`);
}

const WERKZEUG_VON = {baum:"aexte", reisig:"aexte", fels:"hacken", gold:"hacken", busch:"sensen", beet:"sensen", apfel:"sensen"};
const sammelZeit = d => 4.2 * (d.art === "fischerhuette" ? 1.8 : 1) * (besetzt("werkbank") ? .85 : 1) / stadtTempo() / ((1 + .15 * stufeVon(WERKZEUG_VON[d.art])) * tempoFunken() * (1 + .1 * epoche())) * (d.art === "steinmine" || d.art === "goldmine" ? 1.5 : 1);

/* Neue Bewohner werden im Haus ausgebildet. */
const ausbildZeit = () => 8 / (1 + .2 * stufeVon("lehre")) / (1 + .3 * pow("brut"));
const wartende = () => S.dinge.reduce((n, d) => n + (d.warten || 0), 0);
const ausbildKosten = () => ({essen:15 + 2 * Math.max(0, S.leute.length + wartende() - 3)});
function ausbilden(d) {
  const k = ausbildKosten();
  if (S.leute.length + wartende() >= betten()) return melde("Kein Bett frei: Baue ein Haus oder baue eines aus.");
  if ((d.warten || 0) >= 20 || !reicht(k)) return;
  zahle(k); d.warten = (d.warten || 0) + 1; sichern();
}
function ausbildungSchritt(dt) {
  for (const d of S.dinge) if (d.art === "huette" && d.warten) {
    if ((d.lernt = (d.lernt || 0) + dt) < ausbildZeit()) continue;
    const platz = [[0,2],[1,2],[-1,0],[-1,1],[2,0],[2,1],[0,-1],[1,-1],[-1,-1],[2,2]].map(([a, b]) => [d.x + a, d.y + b]).find(([x, y]) => begehbar(x, y)) || [MITTE, MITTE + 2];
    d.lernt = 0; d.warten--; neuerBewohner(platz[0], platz[1], null); melde(`${S.leute.at(-1).name} ist jetzt dabei.`); sichern();
  }
}
