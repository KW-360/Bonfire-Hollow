"use strict";
/* ---------- Die Nacht: Schatten, Wachen, Angst und Unfug ---------- */
const MONSTER = [], HUEHNER = [];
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
  // Hühner
  while (HUEHNER.length < 3) HUEHNER.push({x:MITTE + 2 + HUEHNER.length * .5, y:MITTE - 2, zx:MITTE + 2, zy:MITTE - 2, warte:0, blick:1});
  for (const h of HUEHNER) {
    const dx = h.zx - h.x, dy = h.zy - h.y, e = Math.hypot(dx, dy), v = (h.flucht > 0 ? 2.6 : .6) * dt;
    h.flucht -= dt;
    if (e > v) { h.x += dx / e * v; h.y += dy / e * v; h.blick = dx - dy > 0 ? 1 : -1; }
    else if ((h.warte -= dt) <= 0) { h.warte = 1 + Math.random() * 4; const x = h.x + (Math.random() - .5) * 2.5, y = h.y + (Math.random() - .5) * 2.5; if (begehbar(Math.round(x), Math.round(y)) && vomFeuer(x, y) > 2 && vomFeuer(x, y) < 6) { h.zx = x; h.zy = y; } }
  }

  if (!dunkel()) { for (const m of MONSTER) effekt({art:"staub", x:m.x, y:m.y, g:.7}); MONSTER.length = 0; spawnUhr = 4; return; }
  if ((spawnUhr -= dt) <= 0 && MONSTER.length < Math.min(8, 2 + Math.floor(S.leute.length / 4))) {
    spawnUhr = 7 + Math.random() * 6;
    const w = Math.random() * 6.283;
    let r = radius() + .5;
    while (imLicht(MITTE + Math.cos(w) * r, MITTE + Math.sin(w) * r) && r < 30) r += 1;
    r += 1;
    const art = Math.random() < .35 ? "wurzel" : "schatten";
    MONSTER.push({x:MITTE + Math.cos(w) * r, y:MITTE + Math.sin(w) * r, art, leben:art === "wurzel" ? 5 : 3, weh:0, zurueck:0, n:Math.random() * 9});
  }
  for (const m of MONSTER) {
    m.weh -= dt; m.zurueck -= dt;
    let zx = MITTE, zy = MITTE, nah = 9;
    for (const l of S.leute) if (wach(l) && l.beruf !== "wache") { const e = Math.hypot(l.x - m.x, l.y - m.y); if (e < nah) { nah = e; zx = l.x; zy = l.y; } }
    let dx = zx - m.x, dy = zy - m.y;
    if (m.zurueck > 0 || vomFeuer(m.x, m.y) < radius() * .55) { dx = m.x - MITTE; dy = m.y - MITTE; }     // das große Feuer mögen sie nicht
    const e = Math.hypot(dx, dy) || 1, v = (imLicht(m.x, m.y) ? .55 : 1.1) * (m.art === "wurzel" ? .75 : 1) * dt;
    m.x += dx / e * v; m.y += dy / e * v;
    for (const l of S.leute) if (wach(l) && l.beruf !== "wache" && Math.hypot(l.x - m.x, l.y - m.y) < .8 && m.zurueck <= 0) {
      erschrecke(l, 2.2); l.angst = 5; l.wach = Math.max(5, l.wach - 15); l.last = null; l.tun = {art:"nacht", was:"waermen", x:MITTE, y:MITTE, zeit:0, dauer:12}; m.zurueck = 3;
    }
  }
  // Ein Rascheln im Dunkeln
  if ((raschelUhr -= dt) <= 0) { raschelUhr = 14 + Math.random() * 14; for (const l of S.leute) if (l.tun?.art === "nacht") erschrecke(l, 1.3); }
}

// Wachen greifen an. true = sie sind damit beschäftigt.
function wacheKampf(l, dt, tempo) {
  if (!dunkel() || l.wach <= 4) return false;
  let ziel = null, nah = 9;
  for (const m of MONSTER) { const e = Math.hypot(m.x - l.x, m.y - l.y); if (e < nah) { nah = e; ziel = m; } }
  if (!ziel) { if (l.tun?.kampf) l.tun = null; return false; }
  if (!l.tun?.kampf) l.tun = {art:"wachen", kampf:true, x:Math.round(l.x), y:Math.round(l.y), zeit:0};
  const a = l.tun;
  if (nah > 1) {
    a.da = false; const v = tempo * 1.15 * dt;
    const nx = l.x + (ziel.x - l.x) / nah * v, ny = l.y + (ziel.y - l.y) / nah * v;
    if (begehbar(Math.round(nx), Math.round(ny))) { l.x = nx; l.y = ny; }
    else { if (begehbar(Math.round(nx), Math.round(l.y))) l.x = nx; else if (begehbar(Math.round(l.x), Math.round(ny))) l.y = ny; }
    return true;
  }
  a.da = true;
  const vorher = Math.floor(a.zeit / .8); a.zeit += dt;
  if (Math.floor(a.zeit / .8) > vorher) {
    ziel.leben--; ziel.weh = .25; ziel.zurueck = .5; effekt({art:"splitter", x:ziel.x, y:ziel.y, was:"fels"});
    if (ziel.leben <= 0) {
      MONSTER.splice(MONSTER.indexOf(ziel), 1); const lohn = ziel.art === "wurzel" ? 3 : 2; S.xp += lohn; S.gold += 1;
      effekt({art:"staub", x:ziel.x, y:ziel.y, g:.8}); effekt({art:"text", x:l.x, y:l.y, text:`+${lohn} ⭐ +1 🪙`});
    }
  }
  return true;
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
    let z = a.was === "huhn" ? HUEHNER[0] : S.leute.find(o => o !== l && o.tun?.art === "nacht" && o.tun.da && o.tun.was !== "streich");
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
function maleHuhn(h, u, v) {
  const f = h.blick, hupf = h.flucht > 0 ? Math.abs(Math.sin(t * 16)) * 6 : 0, pick = !hupf && Math.sin(t * 3 + h.x * 7) > .7 ? 6 : 0;
  oval(u, v + 6, 9, 3.5, "#00000033"); const y = v + 6 - hupf;
  linie("#d9902c", 1.8, [u-2, y-4], [u-3, y]); linie("#d9902c", 1.8, [u+2, y-4], [u+3, y]); oval(u, y-9, 8, 6.5, "#fffaf0"); oval(u - 7*f, y-12, 4, 3, "#f1e8d8", .6*f);
  const kx = u + (6 + pick*.4)*f, ky = y - 15 + pick; oval(kx, ky, 4.6, 4.6, "#fffaf0"); oval(kx, ky-5, 2, 2.6, "#e2473c"); poly("#f2a81d", [kx+4*f, ky-1], [kx+8*f, ky+.5], [kx+4*f, ky+2]); oval(kx+f, ky-1, .9, .9, "#222");
}
// Leuchtende Augen: die der Monster und ab und zu ein Paar im Wald.
function maleAugen() {
  const augen = (x, y, hoch, c, a) => { const [px, py] = schirm(x, y), z = kam.z, b = py - hoch * z; schein(px, b, 16 * z, `rgba(${c},${.5 * a})`); for (const s of [-1, 1]) oval(px + s * 5 * z, b, 2.6 * z, 1.8 * z, `rgba(${c},${a})`); };
  for (const m of MONSTER) augen(m.x, m.y, (m.art === "wurzel" ? 36 : 28) - 4 - Math.sin(t * 4 + m.n) * 3, m.art === "wurzel" ? "150,255,90" : "255,70,60", nacht);
  for (let i = 0; i < 5; i++) { const p = (t * .11 + i * .37) % 1; if (p > .35) continue; const k = Math.floor(t * .11 + i * .37), w = k * 2.4 + i * 1.3, r = radius() + 2.5 + (k + i) % 3; augen(MITTE + Math.cos(w) * r, MITTE + Math.sin(w) * r, 14, "255,214,90", nacht * Math.sin(p / .35 * 3.14)); }
}
