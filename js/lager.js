"use strict";
/* ---------- Lager: Leute liefern dort ab, du tippst sie an und sammelst ein ---------- */
const SPEICHER = {holzlager:["holz"], kornspeicher:["essen"], erzlager:["stein","gold"]};
const KAP = Infinity;
Object.assign(BAUTEN, {
  holzlager:{name:"Holzlager",bild:"🪵",holz:20,stein:0,dauer:10,g:2,hilfe:"Holz abholen"},
  kornspeicher:{name:"Speicher",bild:"🧺",holz:25,stein:5,dauer:12,g:2,hilfe:"Essen abholen"},
  erzlager:{name:"Erzlager",bild:"⛏️",holz:30,stein:0,dauer:12,g:2,hilfe:"Stein & Gold"},
});
GEBAEUDE.push(...Object.keys(SPEICHER));
const ZEICHEN = {holz:"🪵", essen:"🍞", stein:"🪨", gold:"🪙"};
const fuellung = d => Object.values(d.inhalt || {}).reduce((a, b) => a + b, 0);
const inhaltText = d => SPEICHER[d.art].filter(k => d.inhalt?.[k]).map(k => `${Math.floor(d.inhalt[k])} ${ZEICHEN[k]}`).join(" · ");
// Das nächste passende Lager mit Platz, sonst das nächste volle. Ohne Lager geht alles direkt ans Feuer.
function speicherFuer(l) {
  return S.dinge.filter(d => SPEICHER[d.art]?.includes(l.last)).sort((p, q) => (fuellung(p) >= KAP) - (fuellung(q) >= KAP) || weit(l, p.x, p.y) - weit(l, q.x, q.y))[0];
}
const lagerVoll = l => { const d = l.last && speicherFuer(l); return !!d && fuellung(d) >= KAP; };
function leere(d) {
  if (!fuellung(d)) return false;
  const text = inhaltText(d);
  const [fx, fy] = mitte(d);
  for (const [k, n] of Object.entries(d.inhalt)) if (n) { S[k] += Math.round(n * (hatSchatz("krone") ? 1.2 : 1)); fliege(k, n, fx, fy); }
  d.inhalt = {};
  const [x, y] = mitte(d); effekt({art:"text", x, y, text:"+" + text}); ton("schatz"); melde("Eingesammelt: " + text); sichern();
  return true;
}
function blasenOrt(d) { const [x, y] = mitte(d), [u, v] = schirm(x, y); return [u, v - 118 * kam.z - 14]; }
const blaseBei = (px, py) => S.dinge.find(d => { if (!SPEICHER[d.art] || !fuellung(d)) return false; const [u, v] = blasenOrt(d); return Math.hypot(u - px, v - py) < 36; });
function maleBlasen() {
  g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.textAlign = "center"; g.textBaseline = "middle";
  for (const d of S.dinge) if (SPEICHER[d.art] && fuellung(d)) {
    const [u, v0] = blasenOrt(d), voll = fuellung(d) >= KAP, v = v0 + Math.sin(t * (voll ? 6 : 2.5)) * (voll ? 5 : 2);
    poly(voll ? "#ffd23f" : "#f6ead6", [u - 8, v + 18], [u + 8, v + 18], [u, v + 30]);
    oval(u, v, 25, 23, voll ? "#ffd23f" : "#f6ead6");
    g.font = "17px system-ui"; g.fillText(ZEICHEN[SPEICHER[d.art].find(k => d.inhalt[k])], u, v - 6);
    g.fillStyle = "#2a1c10"; g.font = "bold 12px system-ui"; g.fillText(voll ? "voll" : Math.floor(fuellung(d)), u, v + 11);
  }
  g.restore();
}
