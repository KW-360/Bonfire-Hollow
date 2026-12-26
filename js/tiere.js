"use strict";
/* ---------- Tiere, Jagd und Speisekammer ---------- */
const TIER = {huhn:{name:"Huhn", fleisch:10, hiebe:1, v:.6}, schaf:{name:"Schaf", fleisch:35, hiebe:2, v:.45}, kuh:{name:"Kuh", fleisch:80, hiebe:4, v:.35},
  hirsch:{name:"Hirsch", fleisch:55, hiebe:3, v:.8}, schwein:{name:"Wildschwein", fleisch:65, hiebe:4, v:.55}};
function neuesTier(art, x, y, zahm, stall) { const t = {nr:++S.tierNr, art, x, y, zx:x, zy:y, warte:Math.random() * 5, blick:1, zahm, stall}; S.tiere.push(t); return t; }
function fuelleStall(b) { for (const [art, n] of [["huhn",2],["schaf",2],["kuh",2]]) for (let i = 0; i < n; i++) neuesTier(art, b.x + Math.random() * 2 - .5, b.y + 2.4 + Math.random(), true, [b.x, b.y]); }
const imStall = d => S.tiere.filter(t => t.stall && t.stall[0] === d.x && t.stall[1] === d.y);
function stallText(d) {
  const n = a => imStall(d).filter(t => t.art === a).length;
  return `${n("huhn")} Hühner (Eier), ${n("schaf")} Schafe (Wolle: ${S.wolle}), ${n("kuh")} Kühe (Milch). Sie vermehren sich ab zwei.`;
}

let hofUhr = 0;
function tierSchritt(dt) {
  for (const t of S.tiere) {
    if (t.haelt > 0) { t.haelt -= dt; continue; }
    const dx = t.zx - t.x, dy = t.zy - t.y, e = Math.hypot(dx, dy), v = (t.flucht > 0 ? 2.4 : TIER[t.art].v) * dt;
    if (t.flucht > 0) t.flucht -= dt;
    if (e > v) { t.x += dx / e * v; t.y += dy / e * v; if (Math.abs(dx - dy) > .05) t.blick = dx - dy > 0 ? 1 : -1; }
    else if ((t.warte -= dt) <= 0) {
      t.warte = 2 + Math.random() * 6;
      let x = t.x + (Math.random() - .5) * 3, y = t.y + (Math.random() - .5) * 3;
      if (t.stall && Math.hypot(x - t.stall[0], y - t.stall[1]) > 3.5) { x = t.stall[0] + Math.random() * 2; y = t.stall[1] + 2.5; }
      if (begehbar(Math.round(x), Math.round(y))) { t.zx = x; t.zy = y; }
    }
  }
  // Alle 90 Sekunden: Eier, Milch, Wolle und Nachwuchs
  if ((hofUhr += dt) < 90) return;
  hofUhr = 0;
  const eier = S.tiere.filter(t => t.zahm && t.art === "huhn").length, milch = 2 * S.tiere.filter(t => t.zahm && t.art === "kuh").length;
  if (!besetzt("stall")) return;              // ohne Leute im Stall wird nichts geholt
  if (eier) liefere("Eier", eier); if (milch) liefere("Milch", milch);
  S.wolle += S.tiere.filter(t => t.zahm && t.art === "schaf").length;
  for (const d of S.dinge) if (d.art === "stall") for (const art of ["huhn","schaf","kuh"]) {
    const da = imStall(d).filter(t => t.art === art);
    if (da.length >= 2 && da.length < 4 && Math.random() < .5) neuesTier(art, da[0].x, da[0].y, true, [d.x, d.y]);
  }
}

function liefere(sorte, menge) { S.essen += menge; S.ernte[sorte] = (S.ernte[sorte] || 0) + menge; S.sorten[sorte] = S.zeit; }
const frischeSorten = () => Object.entries(S.sorten).filter(([, z]) => S.zeit - z < 240).map(([s]) => s);
const vielfaltBonus = () => 1 + .07 * Math.max(0, Math.min(4, frischeSorten().length - 1));
function essenText() {
  const f = frischeSorten();
  return f.length ? `Zuletzt gegessen: ${f.join(", ")}. Abwechslung macht ${Math.round((vielfaltBonus() - 1) * 100)} % schneller.` : "Noch nichts geerntet. Verschiedenes Essen macht schneller.";
}

/* Jagen und Schlachten */
const jaeger = (t, l) => S.leute.some(o => o !== l && o.tun?.art === "jagen" && o.tun.tier === t.nr);
const jagdAuftrag = (l, t, befehl) => ({art:"jagen", tier:t.nr, x:Math.round(t.x), y:Math.round(t.y), zeit:0, befehl});
// Mit Jagdhütte suchen sich Nahrungssammler selbst Wild.
function jagdZiel(l) {
  if (arbeitsplatz(l)?.art !== "jagdhuette") return null;
  let ziel = null, nah = 1e9;
  for (const t of S.tiere) if (!t.zahm && imLicht(t.x, t.y) && !jaeger(t, l)) { const e = Math.hypot(t.x - l.x, t.y - l.y); if (e < nah) { nah = e; ziel = t; } }
  return ziel && jagdAuftrag(l, ziel);
}
function jage(l, a, dt, tempo, fertig) {
  const t = S.tiere.find(o => o.nr === a.tier);
  if (!t || !imLicht(t.x, t.y)) return fertig();
  if (Math.hypot(t.x - l.x, t.y - l.y) > 1.3) {
    a.da = false; const x = Math.round(t.x), y = Math.round(t.y);
    if (reise(l, a, dt, tempo, x, y, 1) === null) { l.pause = 2; return fertig(); }
    return;
  }
  a.da = true; a.x = Math.round(t.x); a.y = Math.round(t.y); t.haelt = .4;
  const vorher = Math.floor(a.zeit / .8); a.zeit += dt;
  if (Math.floor(a.zeit / .8) > vorher) effekt({art:"staub", x:t.x, y:t.y, g:.4});
  if (a.zeit < .8 * TIER[t.art].hiebe) return;
  S.tiere.splice(S.tiere.indexOf(t), 1);
  l.last = "essen"; l.menge = TIER[t.art].fleisch; l.sorte = "Fleisch";
  if (t.art === "schwein") { l.wach = Math.max(10, l.wach - 25); l.schreck = 1.5; melde(`Das Wildschwein hat sich gewehrt! ${l.name} ist angeschlagen.`); }
  fertig();
}
function tierBei(px, py) {
  return S.tiere.find(t => { const [a, b] = schirm(t.x, t.y); return Math.hypot(a - px, b - 6 * kam.z - py) < Math.max(22, 22 * kam.z); });
}
function schickeJagen(t) {
  if (!gewaehlt) return melde(`${TIER[t.art].name}: ${TIER[t.art].fleisch} Fleisch. Wähle zuerst jemanden aus.`);
  if (!imLicht(t.x, t.y)) return melde("Das Tier ist im Dunkeln. Baue ein Leuchtfeuer in die Nähe.");
  for (const l of gewaehlte) { l.stelle = null; l.beruf = "essen"; l.tun = jagdAuftrag(l, t, true); l.pause = 0; l.traegt = false; }
  melde(`Auf die Jagd: ${TIER[t.art].name}.`); anzeige();
}

/* Zeichnen */
function maleTier(t, u, v) {
  const f = t.blick || 1, gehtm = !t.ruht && Math.hypot(t.zx - t.x, t.zy - t.y) > .1, s = gehtm ? Math.sin(uhr * (t.flucht > 0 ? 18 : 8) + t.nr) * 3 : 0;
  const pick = !gehtm && Math.sin(uhr * 1.5 + t.nr * 7) > .5;
  g.save(); g.translate(u, v + 6); g.scale(f, 1);
  const beine = (b, h, farbe, d) => { for (const [x, p] of [[-b, s], [-b * .45, -s], [b * .45, s], [b, -s]]) linie(farbe, d, [x, -h], [x + p, 0]); };
  if (t.art === "huhn") {
    oval(0, 0, 8, 3, "#00000033"); linie("#d9902c", 1.8, [-2,-4], [-3 + s,0]); linie("#d9902c", 1.8, [2,-4], [3 - s,0]); oval(0,-9,8,6.5,"#fffaf0"); oval(-7,-12,4,3,"#f1e8d8",.6);
    const ky = pick ? -8 : -15; oval(7,ky,4.6,4.6,"#fffaf0"); oval(7,ky-5,2,2.6,"#e2473c"); poly("#f2a81d",[11,ky-1],[15,ky+.5],[11,ky+2]); oval(8,ky-1,.9,.9,"#222");
  } else if (t.art === "schaf") {
    oval(0, 0, 17, 6, "#00000033"); beine(10, 9, "#3a2f28", 3.4);
    for (const [x, y, r] of [[-9,-16,9],[0,-20,10],[9,-16,9],[-3,-13,9],[5,-13,9]]) oval(x, y, r, r * .85, "#f4f0e6");
    const ky = pick ? -9 : -20; oval(15, ky, 6, 6.5, "#4a3d33"); oval(12, ky-5, 2.5, 4, "#4a3d33", -.8); oval(17, ky-1, 1, 1.2, "#fff");
  } else {
    const kuh = t.art === "kuh", schw = t.art === "schwein";
    const farbe = kuh ? "#f4efe4" : schw ? "#5f4535" : "#b77c45", hoch = kuh ? 14 : schw ? 8 : 17, lang = kuh ? 17 : 13;
    oval(0, 0, lang + 6, 7, "#00000033"); beine(lang * .7, hoch, kuh ? "#d8d0c0" : schw ? "#3f2d22" : "#8a5a30", kuh ? 4.6 : schw ? 4.4 : 3);
    oval(0, -hoch - 6, lang, kuh ? 11 : 9, farbe);
    if (kuh) { oval(-6, -hoch-10, 6, 4.5, "#3b2f2a"); oval(7, -hoch-3, 5, 4, "#3b2f2a"); oval(-2, -hoch+4, 5, 3.4, "#f0a8a8"); }
    if (schw) for (let i = -8; i < 9; i += 4) linie("#3f2d22", 2, [i, -hoch-13], [i-3, -hoch-18]);
    const kx = lang + 5, ky = pick ? -hoch + (kuh ? 2 : 0) : -hoch - (kuh ? 13 : schw ? 6 : 20);
    if (!kuh && !schw) linie(farbe, 7, [lang - 4, -hoch - 8], [kx, ky + 3]);
    oval(kx, ky, kuh ? 8 : schw ? 8 : 6, kuh ? 7 : 6, farbe); oval(kx + 2, ky - 1, 1.2, 1.4, "#1c120c");
    if (kuh) { oval(kx+5, ky+3, 5, 4, "#f0a8a8"); linie("#d8c9a0", 2.6, [kx-2,ky-6], [kx-5,ky-11]); linie("#d8c9a0", 2.6, [kx+3,ky-6], [kx+6,ky-11]); }
    else if (schw) { oval(kx+7, ky+2, 4, 3.4, "#8a6a58"); linie("#f4ead2", 2, [kx+4,ky+4], [kx+8,ky-1]); }
    else { for (const d of [-1,1]) linie("#e8dcc0", 2.2, [kx-1,ky-5], [kx-1+d*7,ky-14], [kx-1+d*5,ky-20]); oval(-lang, -hoch-9, 4, 4, "#f4ead2"); }
  }
  g.restore();
}
