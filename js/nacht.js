"use strict";
/* ---------- Die Nacht: Schatten, Wachen, Angst und Unfug ---------- */
const MONSTER = [];
let spawnUhr = 0, raschelUhr = 0;
const dunkel = () => nachtWert() > .6;
const vomFeuer = (x, y) => Math.hypot(x - MITTE, y - MITTE);
const wach = l => !(l.tun?.art === "schlafen" && l.tun.da) && !drinnen(l);

function erschrecke(l, sekunden) {
  if (!wach(l) || l.beruf === "wache" || l.typ === "mutig" && sekunden < 2) return;
  l.schreck = sekunden * (l.typ === "ängstlich" ? 1.6 : 1);
}

function nachtSchritt(dt) {
  for (const l of S.leute) if (l.spass) { l.spass.lacht -= dt; l.spass.liegt -= dt; }
  monsterSchritt(dt);
  // Ein Rascheln im Dunkeln
  if ((raschelUhr -= dt) <= 0) { raschelUhr = 14 + Math.random() * 14; for (const l of S.leute) if (l.tun?.art === "nacht") erschrecke(l, 1.3); }
}

/* Was die Leute abends tun */
function nachtTreiben(l) {
  const wahl = l.typ === "Spaßvogel" ? ["streich","huhn","tanzen","trommeln"] : l.typ === "ängstlich" ? ["waermen","waermen","geschichte","grillen"]
    : l.typ === "mutig" ? ["geschichte","tanzen","grillen","trommeln"] : ["waermen","grillen","geschichte","trommeln"];
  return {art:"nacht", was:wahl[Math.floor(Math.random() * wahl.length)], x:MITTE, y:MITTE, zeit:0, dauer:9 + Math.random() * 9};
}
function nachtTun(l, a, dt, tempo, zumFeuer, fertig) {
  const lachen = o => { o.spass = {lacht:2.5, liegt:o.spass?.liegt || 0}; };
  if (a.was === "streich" || a.was === "huhn") {
    let z = a.was === "huhn" ? S.tiere.find(o => o.art === "huhn") : S.leute.find(o => o !== l && o.tun?.art === "nacht" && o.tun.da && o.tun.was !== "streich");
    if (!z) { a.was = "tanzen"; return; }
    const e = Math.hypot(z.x - l.x, z.y - l.y);
    if (a.getan) { if ((a.zeit += dt) > 2.8) fertig(); return; }
    if (a.was === "huhn") { z.flucht = .5; if (e < 2 && Math.random() < dt * 2) { z.zx = z.x + (z.x - l.x); z.zy = z.y + (z.y - l.y); if (!begehbar(Math.round(z.zx), Math.round(z.zy)) || vomFeuer(z.zx, z.zy) > 7) { z.zx = MITTE + 2; z.zy = MITTE - 3; } } }
    if (e > .7 && (a.zeit += dt) < 6) {
      const v = tempo * dt, nx = l.x + (z.x - l.x) / e * v, ny = l.y + (z.y - l.y) / e * v;
      a.da = false; if (begehbar(Math.round(nx), Math.round(ny))) { l.x = nx; l.y = ny; } else a.zeit = 6;
      return;
    }
    a.getan = true; a.zeit = 0; a.da = true;
    if (a.was === "huhn") { l.spass = {lacht:0, liegt:2.2}; for (const o of S.leute) if (o !== l && wach(o) && Math.hypot(o.x - l.x, o.y - l.y) < 5) lachen(o); }
    else { erschrecke(z, 2); lachen(l); }
    return;
  }
  if (zumFeuer() !== true) return;
  a.da = true; l.wach = Math.max(0, l.wach - dt * .1);
  if ((a.zeit += dt) > a.dauer) fertig();
}
const nachtPose = a => ({tanzen:"tanzen", geschichte:"erzaehlen", trommeln:"trommeln", grillen:"essen", waermen:"sitzen", streich:"stehen", huhn:"stehen"})[a.was];

/* ---------- Zeichnen ---------- */
function maleMonster(m, u, v) {
  const wipp = Math.sin(t * 4 + m.n) * 3;
  g.save(); g.translate(u, v + 4);
  oval(0, 4, 20, 8, "#00000055");
  if (m.art === "schatten") {
    form(m.weh > 0 ? "#b9a8e0" : "#1d1430", () => { g.moveTo(-20, 2); g.bezierCurveTo(-24, -30 + wipp, -12, -48 + wipp, 0, -46 + wipp); g.bezierCurveTo(14, -48 + wipp, 24, -28 + wipp, 20, 2);
      for (let i = 3; i >= -3; i--) g.quadraticCurveTo(i * 6 + 3, -8 + Math.sin(t * 8 + i + m.n) * 4, i * 6, 3); });
    for (const s of [-1, 1]) linie("#1d1430", 5, [s * 16, -20 + wipp], [s * 27, -12 + Math.sin(t * 5 + s) * 6], [s * 30, -2]);
  } else {
    for (const s of [-1, 1]) { linie("#3b2817", 7, [s * 6, -8], [s * 13, 3 + Math.sin(t * 6 + s) * 2]); linie("#3b2817", 6, [s * 10, -30], [s * 25, -38 + wipp * s], [s * 28, -52]); linie("#3b2817", 3, [s * 24, -38 + wipp * s], [s * 35, -40]); linie("#3b2817", 3, [s * 4, -46], [s * 14, -62 + wipp]); }
    form(m.weh > 0 ? "#d9c3a0" : "#4a331f", () => { g.moveTo(-11, -4); g.quadraticCurveTo(-18, -30, -7, -48); g.quadraticCurveTo(0, -56, 8, -47); g.quadraticCurveTo(17, -28, 10, -4); g.quadraticCurveTo(0, 2, -11, -4); });
    oval(-6, -48, 8, 5, "#3f5c2c"); oval(7, -44, 6, 4, "#4d7036");
  }
  g.restore();
}
// Leuchtende Augen: die der Monster und ab und zu ein Paar im Wald.
function maleAugen() {
  const augen = (x, y, hoch, c, a) => { const [px, py] = schirm(x, y), z = kam.z, b = py - hoch * z; schein(px, b, 16 * z, `rgba(${c},${.5 * a})`); for (const s of [-1, 1]) oval(px + s * 5 * z, b, 2.6 * z, 1.8 * z, `rgba(${c},${a})`); };
  for (const m of MONSTER) if (erkundet(m.x, m.y)) augen(m.x, m.y, (m.art === "wurzel" ? 36 : m.art === "hund" ? 18 : m.art === "riese" ? 70 : 28) - 4 - Math.sin(t * 4 + m.n) * 3, m.art === "wurzel" ? "150,255,90" : "255,70,60", nacht);
  for (let i = 0; i < 5; i++) { const p = (t * .11 + i * .37) % 1; if (p > .35) continue; const k = Math.floor(t * .11 + i * .37), w = k * 2.4 + i * 1.3, r = radius() + 2.5 + (k + i) % 3; augen(MITTE + Math.cos(w) * r, MITTE + Math.sin(w) * r, 14, "255,214,90", nacht * Math.sin(p / .35 * 3.14)); }
}
