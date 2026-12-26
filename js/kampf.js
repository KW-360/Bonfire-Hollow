"use strict";
/* ---------- Kampf, Ruinen, Bogenschützen, Startplatz und Geräusche ---------- */
BAUTEN.ruine = {name:"Ruine", bild:"🏚️", g:2};
GEBAEUDE.push("ruine");
const ART = {schatten:{leben:3, schaden:8, v:1.05, takt:1.7}, wurzel:{leben:5, schaden:12, v:.8, takt:2}, hund:{leben:2, schaden:6, v:1.9, takt:1.2},
  riese:{leben:34, schaden:26, v:.6, takt:2.6}, gerippe:{leben:4, schaden:9, v:1.1, takt:1.7}, schuetze:{leben:4, schaden:7, v:0, takt:2.4}};
const nachtNr = () => Math.floor((S.zeit || 0) / 290);
const maxLeben = l => (l.beruf === "wache" ? 120 : 70) + 15 * epoche();
const sicher = (x, y) => S.glut > 0 && Math.hypot(x - MITTE, y - MITTE) <= radius() * .65 || LEUCHTEN.some(d => Math.hypot(x - d.x, y - d.y) <= 4);
let feindNr = Date.now() % 1e9, alarmZeit = -99, heulUhr = 20, leerUhr = 0;
const feinde = () => MONSTER.concat(S.feinde || []);
const feindMit = id => feinde().find(m => m.id === id);
function neuerFeind(art, x, y, extra) { return {id:++feindNr, art, x, y, leben:ART[art].leben, max:ART[art].leben, weh:0, zurueck:0, schlag:1, n:Math.random() * 9, ...extra}; }

/* ----- Verletzen, sterben, treffen ----- */
function verletze(l, schaden, feind) {
  const s = Math.round(schaden * (nachtNr() < 3 ? .6 : 1) * (hatSchatz("amulett") ? .75 : 1));
  l.leben = (l.leben ?? maxLeben(l)) - s; l.getroffen = 4;
  effekt({art:"text", x:l.x, y:l.y, text:"−" + s}); ton("treffer"); rot();
  if (t - alarmZeit > 7) { alarmZeit = t; melde(`⚔️ ${l.name} wird angegriffen!`); }
  if (l.leben <= 0) { l.tot = true; return; }
  if (l.beruf === "wache" || l.tun?.flucht || l.tun?.art === "angriff" && l.tun.befehl) return;
  if (l.leben < 40 || l.typ === "ängstlich" || istKind(l)) {
    l.tun = {art:"gehen", x:MITTE + Math.round(Math.random() * 2 - 1), y:MITTE + 2, zeit:0, befehl:true, flucht:true}; l.angst = 5; l.last = null; l.pause = 0;
  } else l.tun = {art:"angriff", ziel:feind.id, x:Math.round(l.x), y:Math.round(l.y), zeit:0};
}
function stirb(l) {
  S.leute.splice(S.leute.indexOf(l), 1);
  if (gewaehlte.includes(l)) waehle(l);
  const x = Math.round(l.x), y = Math.round(l.y);
  if (!dingBei(x, y) && !(x === MITTE && y === MITTE)) lege({art:"grab", x, y, ruhe:0, name:l.name});
  effekt({art:"staub", x, y, g:1}); ton("tod"); melde(`✝️ ${l.name} ist gefallen.`); sichern();
}
function triff(z, schaden, l) {
  z.leben -= schaden; z.weh = .25; if (z.art !== "riese") z.zurueck = .4;
  effekt({art:"splitter", x:z.x, y:z.y, was:"fels"});
  if (z.leben > 0) return;
  const liste = MONSTER.includes(z) ? MONSTER : S.feinde, i = liste.indexOf(z);
  if (i < 0) return;
  liste.splice(i, 1);
  if (z.art === "nest") return nestZerstoert(z);
  const lohn = z.art === "riese" ? 20 : z.art === "wurzel" ? 3 : 2, gold = z.art === "riese" ? 25 : 1;
  S.xp += lohn; S.gold += gold; effekt({art:"staub", x:z.x, y:z.y, g:.8}); effekt({art:"text", x:l.x, y:l.y, text:`+${lohn} ⭐ +${gold} 🪙`});
  if (z.ruine !== undefined && !S.feinde.some(f => f.ruine === z.ruine)) pluendere(z.ruine);
}
function pluendere(nr_) {
  const d = S.dinge.find(d => d.art === "ruine" && d.nr === nr_); if (!d || d.leer) return;
  d.leer = true;
  const k = d.stark, gold = 15 * k, holz = 12 * k, stein = 10 * k;
  S.gold += gold; S.holz += holz; S.stein += stein; S.xp += 3 * k;
  let extra = "";
  if (k >= 5) findeSchatz();
  if (k >= 4) { try { localStorage.setItem(FUNKEN_KEY, funken() + 1); extra = " und 1 Funken ✨"; } catch {} }
  ton("schatz"); melde(`🏆 Ruine erobert: ${gold} Gold, ${holz} Holz, ${stein} Stein${extra}.`); sichern();
}

// Bewegen: nah geradeaus, weit über den Wegfinder.
function laufeZu(l, a, z, dt, tempo, e) {
  if (e > 6) return reise(l, a, dt, tempo, Math.round(z.x), Math.round(z.y), 1) !== null;
  a.weg = null;
  const v = tempo * 1.1 * dt, nx = l.x + (z.x - l.x) / e * v, ny = l.y + (z.y - l.y) / e * v;
  if (begehbar(Math.round(nx), Math.round(ny))) { l.x = nx; l.y = ny; }
  else if (begehbar(Math.round(nx), Math.round(l.y))) l.x = nx;
  else if (begehbar(Math.round(l.x), Math.round(ny))) l.y = ny;
  else return reise(l, a, dt, tempo, Math.round(z.x), Math.round(z.y), 1) !== null;
  return true;
}
function kaempfe(l, a, z, dt, tempo) {
  const e = Math.hypot(z.x - l.x, z.y - l.y), wache = l.beruf === "wache", reich = wache && l.bogen ? 5 : 1.4;
  if (e > reich) { a.da = false; if (!laufeZu(l, a, z, dt, tempo, e)) { l.tun = null; l.pause = 1; } return; }
  a.da = true; a.kampf = true;
  const takt = (wache ? (l.bogen ? 1.4 : .8) : 1.2) / (1 + (wache ? .15 * stufeVon("drill") : 0)), vorher = Math.floor(a.zeit / takt); a.zeit += dt;
  if (Math.floor(a.zeit / takt) <= vorher) return;
  if (wache && l.bogen) { effekt({art:"pfeil", x:l.x, y:l.y, zx:z.x, zy:z.y}); ton("pfeil"); }
  triff(z, wache ? 1 + .35 * stufeVon("waffen") + (hatSchatz("klinge") ? .5 : 0) : .5, l);
}
// Wachen greifen von selbst an. true = sie sind damit beschäftigt.
function wacheKampf(l, dt, tempo) {
  if (l.tun?.art === "angriff" || l.wach <= 4) return false;
  if ((l.leben ?? 120) < 30 && !l.tun?.befehl) {          // schwer verletzt: zurück ans Feuer
    if (!l.tun?.flucht && Math.hypot(l.x - MITTE, l.y - MITTE) > 3) { l.tun = {art:"gehen", x:MITTE, y:MITTE + 2, zeit:0, flucht:true}; melde(`🩸 ${l.name} zieht sich zurück.`); }
    return false;
  }
  let ziel = null, nah = 1e9;
  for (const m of feinde()) { const e = Math.hypot(m.x - l.x, m.y - l.y), weite = m.hx !== undefined ? 6 : l.bogen ? 10 : 9; if (e < weite && e < nah) { nah = e; ziel = m; } }
  if (!ziel) { if (l.tun?.kampf) l.tun = null; return false; }
  if (!l.tun?.kampf) l.tun = {art:"wachen", kampf:true, x:Math.round(l.x), y:Math.round(l.y), zeit:0};
  kaempfe(l, l.tun, ziel, dt, tempo);
  return true;
}

/* ----- Monster der Nacht und Wächter der Ruinen ----- */
function monsterAuftauchen(art, w) {
  let r = radius() + .5;
  while (imLicht(MITTE + Math.cos(w) * r, MITTE + Math.sin(w) * r) && r < 30) r += 1;
  r += 1 + Math.random();
  MONSTER.push(neuerFeind(art, MITTE + Math.cos(w) * r, MITTE + Math.sin(w) * r, {mutig:art === "riese" || nachtNr() > 0 && Math.random() < .25}));
}
const beute = (m, weite) => { let ziel = null, nah = weite; for (const l of S.leute) if (!drinnen(l) && !l.tot) { const e = Math.hypot(l.x - m.x, l.y - m.y); if (e < nah) { nah = e; ziel = l; } } return [ziel, nah]; };
function schlage(m, l, dt) {
  if ((m.schlag -= dt) > 0) return;
  m.schlag = ART[m.art].takt; verletze(l, ART[m.art].schaden, m);
}
function beschaedige(m, dt) {
  const d = S.dinge.find(d => GEBAEUDE.includes(d.art) && !["ruine","brunnen","leuchtfeuer"].includes(d.art) && Math.hypot(mitte(d)[0] - m.x, mitte(d)[1] - m.y) < 1.8);
  if (!d || (m.schlag -= dt) > 0) return !!d;
  m.schlag = ART.riese.takt; m.hiebe = (m.hiebe || 0) + 1; effekt({art:"staub", x:d.x + .5, y:d.y + .5, g:1.2}); ton("treffer");
  if (m.hiebe >= 4) { m.hiebe = 0; melde(`💥 Der Schattenriese hat ${BAUTEN[d.art].name === "Haus" ? "ein Haus" : "ein Gebäude"} zertrümmert!`); Object.assign(d, {was:d.art, art:"bau", fort:0, material:false}); if (d.was === "lager" || d.was === "wachhaus") holeBauer(d.x, d.y); sichern(); }
  return true;
}
function monsterSchritt(dt) {
  if (!dunkel()) { for (const m of MONSTER) effekt({art:"staub", x:m.x, y:m.y, g:.7}); MONSTER.length = 0; spawnUhr = 5; }
  else {
    const n = nachtNr(), mehr = Math.max(0, S.leute.length - 3), hoechstens = Math.min(34, 2 + Math.min(10, 2 * n) + mehr + (n >= 2 ? nester() : 0) + (blutNacht() ? 5 : 0));   // je größer das Dorf, desto mehr kommen
    if (n % 5 === 4 && S.riese !== n) { S.riese = n; monsterAuftauchen("riese", Math.random() * 6.283); ton("heulen"); melde("👹 Der Boden bebt. Ein Schattenriese kommt!"); }
    if ((spawnUhr -= dt) <= 0 && MONSTER.length < hoechstens) {
      spawnUhr = (Math.max(2.5, 9 - n - mehr * .4) + Math.random() * 4) * (blutNacht() ? .55 : 1);
      const w = Math.random() * 6.283, wurf = Math.random();
      if (n >= 1 && wurf < .25) for (let i = 0; i < 3; i++) monsterAuftauchen("hund", w + i * .08);
      else monsterAuftauchen(wurf > .7 ? "wurzel" : "schatten", w);
    }
    if ((heulUhr -= dt) <= 0) { heulUhr = 18 + Math.random() * 20; ton(Math.random() < .5 ? "heulen" : "knurren"); }
  }
  for (const m of MONSTER) {
    m.weh -= dt; m.zurueck -= dt;
    const [ziel, nah] = beute(m, 11), vom = Math.hypot(m.x - MITTE, m.y - MITTE);
    if (m.art === "riese") { if (vom < 2.2) S.glut = Math.max(0, S.glut - dt * 4); if (beschaedige(m, dt)) continue; }
    if (ziel && nah < (m.art === "riese" ? 1.4 : .9)) { schlage(m, ziel, dt); continue; }
    let dx = (ziel ? ziel.x : MITTE) - m.x, dy = (ziel ? ziel.y : MITTE) - m.y;
    const grenze = S.glut <= 0 ? 3 : m.art === "riese" ? 1.5 : m.mutig ? 2.5 : radius() * .7;          // das große Feuer mögen die meisten nicht
    if (vom < grenze || m.zurueck > 0) { dx = m.x - MITTE; dy = m.y - MITTE; }
    const e = Math.hypot(dx, dy) || 1, v = ART[m.art].v * (imLicht(m.x, m.y) ? .6 : 1) * dt;
    m.x += dx / e * v; m.y += dy / e * v;
  }
  for (const f of S.feinde || []) {
    f.weh -= dt;
    if (f.art === "nest") continue;
    const [ziel, nah] = beute(f, f.art === "schuetze" ? 5 : 4.5);
    if (f.art === "schuetze") { if (ziel && (f.schlag -= dt) <= 0) { f.schlag = ART.schuetze.takt; effekt({art:"pfeil", x:f.x, y:f.y, zx:ziel.x, zy:ziel.y}); ton("pfeil"); verletze(ziel, ART.schuetze.schaden, f); } continue; }
    if (ziel && nah < .9) { schlage(f, ziel, dt); continue; }
    const weg = Math.hypot(f.x - f.hx, f.y - f.hy), z = ziel && weg < 6 ? ziel : {x:f.hx, y:f.hy};
    const e = Math.hypot(z.x - f.x, z.y - f.y);
    if (e > .15) { f.x += (z.x - f.x) / e * ART[f.art].v * dt; f.y += (z.y - f.y) / e * ART[f.art].v * dt; }
  }
}
function kampfSchritt(dt) {
  for (const l of [...S.leute]) {
    if (l.tot) { stirb(l); continue; }
    l.leben = Math.min(maxLeben(l), l.leben ?? maxLeben(l)); l.getroffen = Math.max(0, (l.getroffen || 0) - dt);
    const schlaeft = l.tun?.art === "schlafen" && l.tun.da;
    if (!l.getroffen && (schlaeft || nachtWert() < .5)) l.leben = Math.min(maxLeben(l), l.leben + dt * (schlaeft ? 2.5 : 1));
  }
  // Sind alle gefallen, findet ein Wanderer zum Feuer.
  if (!S.leute.length && !wartende()) { if ((leerUhr += dt) > 15) { leerUhr = 0; neuerBewohner(MITTE, MITTE + 2); melde("Ein Wanderer hat dein Feuer gesehen und bleibt."); } }
}
const feindBei = (px, py) => feinde().find(m => { if (!erkundet(m.x, m.y)) return false; const [a, b] = schirm(m.x, m.y); return Math.hypot(a - px, b - (m.art === "riese" ? 50 : m.art === "schuetze" ? 70 : 16) * kam.z - py) < Math.max(26, (m.art === "riese" ? 55 : 24) * kam.z); });
function ruineBei(px, py) { for (const hoch of [0, 30, 60]) { const d = dingBei(...welt(px, py + hoch * kam.z).map(Math.round)); if (d?.art === "ruine") return d; } return null; }
function schickeAngriff(z) {
  if (!gewaehlt) return melde("Wähle zuerst jemanden aus. In die Dunkelheit trauen sich nur Wachen.");
  const los = gewaehlte.filter(l => l.beruf === "wache" || imLicht(z.x, z.y));
  if (!los.length) return melde("Dorthin trauen sich nur Wachen.");
  for (const l of los) { l.tun = {art:"angriff", ziel:z.id, x:Math.round(z.x), y:Math.round(z.y), zeit:0, befehl:true}; l.pause = 0; l.traegt = false; }
  melde(`⚔️ ${los.length > 1 ? los.length + " greifen an" : los[0].name + " greift an"}.`); waehle(null); anzeige();
}
function tippeRuine(d) {
  const wache = (S.feinde || []).filter(f => f.ruine === d.nr);
  if (!wache.length) return melde("Eine leere Ruine. Hier ist nichts mehr zu holen.");
  if (!gewaehlt) return melde(`Ruine: ${wache.length} Wächter. Wähle Wachen aus und tippe noch einmal.`);
  schickeAngriff(wache.sort((a, b) => Math.hypot(a.x - gewaehlt.x, a.y - gewaehlt.y) - Math.hypot(b.x - gewaehlt.x, b.y - gewaehlt.y))[0]);
}

/* ----- Startplatz wählen ----- */
function beginneStart() { S.start = "ort"; S.versatz ||= [0, 0]; wahl = null; plan = {x:MITTE, y:MITTE}; kam.z = .6; [kam.x, kam.y] = iso(MITTE, MITTE); }
function startText() {
  document.body.classList.toggle("start", !!S.start);
  const info = $("startinfo"); info.hidden = !S.start; $("startland").hidden = S.start !== "ort";
  if (S.start) setze$("startinfo", S.start === "ort" ? "<b>Wo soll dein Feuer brennen?</b><br>Schiebe die Karte, tippe auf einen Platz und bestätige mit ✓." : S.start === "haus" ? "<b>Stelle dein erstes Haus auf.</b><br>Verschieben, dann ✓." : "<b>Jetzt das Wachhaus.</b><br>Verschieben, dann ✓.");
}
function maleStart() {
  if (S.start !== "ort" || !plan) return;
  const [u, v] = schirm(plan.x, plan.y), z = kam.z, R = 8 * Math.SQRT2 * z;
  g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.setLineDash([10, 10]); g.strokeStyle = "#ffd682"; g.lineWidth = 3; g.beginPath(); g.ellipse(u, v, R * HB, R * HH, 0, 0, 7); g.stroke(); g.setLineDash([]);
  g.translate(u, v); g.scale(z * 1.6, z * 1.6); oval(0, 4, 24, 10, "#00000044");
  for (const [c, w, h] of [["#e8431c",17,48],["#ff8a1f",12,35],["#ffc53d",7,22]]) form(c, () => { g.moveTo(-w, 0); g.quadraticCurveTo(-w, -h * .6, 0, -h); g.quadraticCurveTo(w, -h * .6, w, 0); g.quadraticCurveTo(0, 9, -w, 0); });
  g.restore();
  $("setzen").hidden = false; $("s-nein").hidden = true; $("s-ja").disabled = false;
  $("setzen").style.left = Math.max(80, Math.min(W - 80, u)) + "px"; $("setzen").style.top = Math.max(120, Math.min(H - 90, v + 40 * z)) + "px";
}
function startTippe(px, py) {
  if (S.start !== "ort") return setzeAuf(px, py);
  const [x, y] = welt(px, py).map(Math.round), k = v => Math.max(20, Math.min(N - 20, v));
  plan = {x:k(x), y:k(y)};
}
function startJa() {
  if (S.start === "ort") { verlege(MITTE - plan.x, MITTE - plan.y); startGebiet(); S.start = "haus"; stelleBereit("huette"); }
  else {
    const grund = warumNicht(); if (grund) return melde(grund);
    const art = wahl, neu = {art, x:plan.x, y:plan.y, ruhe:0, stufe:1};
    for (const [a, c] of felder(plan.x, plan.y, BAUTEN[art].g)) { const d = dingBei(a, c); if (raeumbar(d)) nimm(d); }
    lege(neu); brichAb();
    if (S.start === "haus") { S.start = "wache"; stelleBereit("wachhaus"); }
    else {
      delete S.start; $("setzen").hidden = true; $("s-nein").hidden = false;
      S.holz += 10 * funken(); S.essen += 10 * funken();
      for (let i = 0; i < 3; i++) { neuerBewohner(MITTE + i - 1, MITTE + 1.4); S.leute.at(-1).jahre = 18 + i * 5; }
      [kam.x, kam.y] = iso(MITTE, MITTE); melde("Dein Dorf erwacht."); ton("schatz");
    }
  }
  sichern(); anzeige(); startText();
}
function stelleBereit(art) {
  kam.z = 1; [kam.x, kam.y] = iso(MITTE, MITTE); wahl = art; plan = {x:MITTE, y:MITTE};
  for (let r = 3; r < 9; r++) for (let w = art === "huette" ? 3.3 : -.6, i = 0; i < 32; i++, w += .2) { const x = Math.round(MITTE + Math.cos(w) * r), y = Math.round(MITTE + Math.sin(w) * r); if (frei(x, y, art)) { plan = {x, y}; return; } }
}
// Die Welt so verschieben, dass der gewählte Platz die Mitte wird.
function verlege(dx, dy) {
  const drin = (x, y) => x >= 1 && y >= 1 && x < N - 2 && y < N - 2;
  for (const d of S.dinge) { d.x += dx; d.y += dy; }
  S.dinge = S.dinge.filter(d => drin(d.x, d.y));
  for (const a of S.tiere) { a.x += dx; a.y += dy; a.zx += dx; a.zy += dy; }
  S.tiere = S.tiere.filter(a => drin(a.x, a.y));
  ordne();
  S.versatz = [dx, dy]; bodenSaat = null;
  // Was neu ins Bild rückt, bekommt Wälder, Felsen, Beeren und Herden wie der Rest der Welt.
  const leer = (x, y) => x >= 1 && y >= 1 && x < N - 2 && y < N - 2 && !drin(x - dx, y - dy);
  const setze = (art, x, y) => { if (leer(x, y) && !dingBei(x, y)) lege({art, x, y, ruhe:0, menge:VORRAT[art]}); };
  for (let y = 1; y < N - 2; y++) for (let x = 1; x < N - 2; x++) if (Math.random() < .08) setze("baum", x, y);
  for (let j = 6; j < N - 6; j += 11) for (let i = 6; i < N - 6; i += 11) {
    const x = i + Math.floor(Math.random() * 7) - 3, y = j + Math.floor(Math.random() * 7) - 3, w = Math.random();
    if (!leer(x, y)) continue;
    if (w > .9) { const art = ["hirsch","schwein","kuh","schaf"][Math.floor(Math.random() * 4)]; for (let k = 0; k < 3; k++) neuesTier(art, x + Math.random() * 3, y + Math.random() * 3, false); continue; }
    const [art, n, r] = w < .45 ? ["baum",28,5] : w < .58 ? ["fels",8,3] : w < .68 ? ["gold",6,2.5] : w < .79 ? ["busch",6,3] : w < .9 ? ["apfel",6,3] : ["baum",10,3];
    for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; setze(art, Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d)); }
  }
  S.pfad = {};
}
// Rund ums Feuer: freier Platz und genug für den Anfang, dazu die Ruinen.
function startGebiet() {
  for (const d of [...S.dinge]) if (Math.hypot(d.x - MITTE, d.y - MITTE) <= 4.2) nimm(d);
  S.tiere = S.tiere.filter(a => Math.hypot(a.x - MITTE, a.y - MITTE) > 6);
  const gruppe = (art, mx, my, n, r) => {
    let da = S.dinge.filter(d => d.art === art && Math.hypot(d.x - mx, d.y - my) <= r + 2.5).length;
    for (let i = 0; da < n && i < 200; i++) { const w = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r, x = Math.round(mx + Math.cos(w) * d), y = Math.round(my + Math.sin(w) * d); if (!dingBei(x, y) && Math.hypot(x - MITTE, y - MITTE) > 3.5) { lege({art, x, y, ruhe:0, menge:VORRAT[art]}); da++; } }
  };
  gruppe("baum", MITTE - 5, MITTE - 3, 18, 2.8); gruppe("busch", MITTE + 5, MITTE - 2, 6, 2); gruppe("apfel", MITTE + 1, MITTE - 6, 3, 1.5);
  gruppe("fels", MITTE + 1, MITTE + 6, 4, 1.5); gruppe("gold", MITTE + 5, MITTE + 4, 2, 1.2); gruppe("reisig", MITTE, MITTE, 4, 5.5);
  if (!S.dinge.some(d => d.art === "wasser" && Math.hypot(d.x - MITTE, d.y - MITTE) < 9)) for (const [x, y] of [[-6,3],[-7,3],[-6,4],[-7,4]]) { const alt = dingBei(MITTE + x, MITTE + y); if (alt) nimm(alt); lege({art:"wasser", x:MITTE + x, y:MITTE + y, ruhe:0}); }
  setzeFluss(); setzeRuinen(); setzeHoehlen(); delete S.orte; setzeOrte();
}
function setzeRuinen() {
  S.feinde = [];
  const orte = [];
  let nummer = 0;
  const baue = (von, bis, stark) => { for (let i = 0; i < 200; i++) {
    const w = Math.random() * 6.283, r = von + Math.random() * (bis - von), x = Math.round(MITTE + Math.cos(w) * r), y = Math.round(MITTE + Math.sin(w) * r);
    if (x < 6 || y < 6 || x > N - 8 || y > N - 8 || orte.some(([a, b]) => Math.hypot(a - x, b - y) < 14) || S.dinge.some(d => d.art === "wasser" && Math.abs(d.x - x - .5) < 4 && Math.abs(d.y - y - .5) < 4)) continue;
    orte.push([x, y]);
    for (const d of [...S.dinge]) if (d.x >= x - 2 && d.x <= x + 3 && d.y >= y - 2 && d.y <= y + 3 && d.art !== "wasser") nimm(d);
    for (const [a, b] of felder(x, y, 2)) { const d = dingBei(a, b); if (d) nimm(d); }
    const nr_ = ++nummer; lege({art:"ruine", x, y, ruhe:0, nr:nr_, stark});
    for (let k = 0; k < stark; k++) { const a = k / stark * 6.283 + 1, hx = x + .5 + Math.cos(a) * 2, hy = y + .5 + Math.sin(a) * 2; S.feinde.push(neuerFeind("gerippe", hx, hy, {hx, hy, ruine:nr_})); }
    if (stark >= 3) S.feinde.push(neuerFeind("schuetze", x + .5, y + .7, {hx:x, hy:y, ruine:nr_}));
    return;
  } };
  baue(13, 15, 2);
  for (let i = 0; i < 3; i++) baue(22, 34, 3);
  for (let i = 0; i < 7; i++) baue(36, 72, 4 + i % 3);
}

/* ----- Geräusche (selbst erzeugt) ----- */
let klang = null, stumm = false;
try { stumm = localStorage.getItem("bonfire-hollow-stumm") === "1"; } catch {}
addEventListener("pointerdown", () => { try { klang ||= new (window.AudioContext || window.webkitAudioContext)(); if (klang.state === "suspended") klang.resume(); } catch {} });
const zuletzt = {};
function ton(name) {
  if (!klang || stumm || klang.state !== "running" || klang.currentTime - (zuletzt[name] ?? -9) < .25) return;
  const jetzt = zuletzt[name] = klang.currentTime;
  const note = (typ, f, dauer, laut, ab = 0, filter) => {
    const o = klang.createOscillator(), v = klang.createGain(); o.type = typ;
    o.frequency.setValueAtTime(f[0], jetzt + ab); f.slice(1).forEach((x, i) => o.frequency.linearRampToValueAtTime(x, jetzt + ab + dauer * (i + 1) / (f.length - 1)));
    v.gain.setValueAtTime(0, jetzt + ab); v.gain.linearRampToValueAtTime(laut, jetzt + ab + dauer * .15); v.gain.linearRampToValueAtTime(0, jetzt + ab + dauer);
    if (filter) { const q = klang.createBiquadFilter(); q.type = "lowpass"; q.frequency.value = filter; o.connect(q).connect(v); } else o.connect(v);
    v.connect(klang.destination); o.start(jetzt + ab); o.stop(jetzt + ab + dauer + .05);
  };
  if (name === "heulen") { note("sawtooth", [230, 520, 500, 260], 2.6, .07, 0, 900); note("sawtooth", [236, 532, 510, 250], 2.6, .05, .5, 700); }
  else if (name === "knurren") { note("sawtooth", [70, 95, 55], 1.1, .14, 0, 260); note("square", [44, 41], 1.1, .08, 0, 200); }
  else if (name === "treffer") note("square", [190, 60], .16, .12, 0, 600);
  else if (name === "pfeil") note("triangle", [900, 300], .12, .06);
  else if (name === "tod") { note("sine", [220, 110], 1.4, .16); note("sine", [262, 131], 1.4, .09, .1); }
  else if (name === "schatz") [523, 659, 784].forEach((f, i) => note("sine", [f, f], .35, .1, i * .12));
}
let rotBis = 0;
function rot() { rotBis = t + .5; }

/* ----- Zeichnen ----- */
function lebensbalken(x, y, hoch, anteil, breit = 26) {
  const [u, v] = schirm(x, y), w = breit * kam.z, b = v - hoch * kam.z;
  g.fillStyle = "#000a"; g.fillRect(u - w / 2 - 1, b - 1, w + 2, 6); g.fillStyle = anteil > .5 ? "#7fd14c" : anteil > .25 ? "#f2b134" : "#e2473c"; g.fillRect(u - w / 2, b, w * Math.max(0, anteil), 4);
}
function maleKampf() {
  g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (const l of S.leute) if (!drinnen(l) && (l.leben ?? 999) < maxLeben(l)) lebensbalken(l.x, l.y, 46, l.leben / maxLeben(l));
  for (const m of feinde()) if (m.leben < m.max) lebensbalken(m.x, m.y, m.art === "riese" ? 130 : m.art === "schuetze" ? 120 : 56, m.leben / m.max, m.art === "riese" ? 70 : 26);
  g.restore();
  $("rot").style.opacity = rotBis > t ? .8 : 0;
}
function maleFeind(m, u, v) {
  if (m.art === "nest") return;
  if (m.art === "schatten" || m.art === "wurzel") return maleMonster(m, u, v);
  const s = Math.sin(t * 9 + m.n);
  g.save(); g.translate(u, v + 4);
  if (m.art === "riese") {
    oval(0, 4, 46, 17, "#00000066"); g.scale(2.4, 2.4); maleMonster({...m, art:"schatten", weh:m.weh}, 0, -4);
    for (const d of [-1, 1]) linie("#cfc4e8", 3, [d * 8, -46], [d * 20, -56], [d * 17, -66]);
  } else if (m.art === "hund") {
    oval(0, 2, 17, 6, "#00000055"); const fell = m.weh > 0 ? "#b9a8e0" : "#231a30";
    for (const [x, p] of [[-10,s],[-5,-s],[6,s],[11,-s]]) linie(fell, 4, [x, -10], [x + p * 4, 2]);
    oval(0, -13, 15, 8, fell); poly(fell, [8,-18], [24,-22], [27,-14], [12,-8]); poly(fell, [12,-20], [13,-30], [18,-21]); linie(fell, 3, [-13,-16], [-22,-24 + s * 3]); oval(19, -18, 2, 1.6, "#ff4a3a"); linie("#eee", 1.2, [20,-12], [24,-14]);
  } else {
    if (m.art === "schuetze") g.translate(0, -62);
    oval(0, 2, 12, 5, "#00000055"); const k = m.weh > 0 ? "#ffffff" : "#d8d2bc";
    for (const [x, p] of [[-4,s],[4,-s]]) linie(k, 3.4, [x * .6, -16], [x + p * (m.art === "schuetze" ? 0 : 3), 0]);
    linie(k, 3.4, [0,-16], [0,-32]); for (const y of [-29,-25,-21]) linie(k, 2, [-6,y], [6,y]); oval(0, -40, 7, 7.5, k); oval(-2.6, -41, 2, 2.3, "#2a0f0f"); oval(2.8, -41, 2, 2.3, "#2a0f0f"); oval(2.8, -41, .9, .9, "#ff5a3a");
    if (m.art === "schuetze") { poly("#4a2f55", [-9,-36], [0,-52], [9,-36], [12,-14], [6,-22], [3,-36]); g.strokeStyle = "#7a5533"; g.lineWidth = 3; g.beginPath(); g.arc(8, -24, 14, -1.3, 1.3); g.stroke(); linie("#ddd", 1, [12,-37], [12,-11]); }
    else { linie(k, 3, [-5,-29], [-11,-18]); linie(k, 3, [5,-29], [13,-24]); linie("#8a6a55", 3.5, [13,-24], [22,-40 + s * 3]); }
  }
  g.restore();
}
platzhalter.ruine = vorlage(200, 190, 100, 140, () => {
  const stein = (x, y, w, h, f = "#8f8d88") => { poly(f, [x, y], [x + w, y + w * .5], [x + w, y + w * .5 - h], [x, y - h]); linie("#4a4a4855", 1, [x, y - h], [x + w, y + w * .5 - h]); };
  oval(0, 8, 84, 36, "#6f6a5a66");
  for (const [x, y, w, h, f] of [[-70,4,18,46,"#77756f"],[-52,13,18,30,"#77756f"],[-34,22,16,52,"#85837d"],[4,38,18,26,"#a3a19a"],[22,29,18,48,"#a3a19a"],[40,20,18,64,"#99978f"],[58,11,14,28,"#99978f"],[-20,-40,20,58,"#6c6a65"],[0,-30,20,36,"#6c6a65"]]) { stein(x, y, w, h, f); for (let i = 12; i < h; i += 12) linie("#4a4a4866", 1, [x, y - i], [x + w, y + w * .5 - i]); }
  for (const x of [-12, 14]) { poly("#b9b7ae", [x-9,6], [x-8,-58], [x+4,-66], [x+9,-52], [x+9,6]); linie("#77756f", 1.4, [x-8,-18], [x+9,-18]); linie("#77756f", 1.4, [x-8,-40], [x+9,-40]); }
  poly("#8f8d88", [-24,-58], [26,-58], [22,-68], [-20,-66]);
  for (const [x, y] of [[-58,22],[-40,32],[36,40],[66,26],[-4,18]]) { oval(x, y, 9, 5, "#85837d"); oval(x - 2, y - 2, 5, 3, "#a9a79f"); }
  for (const [x, y] of [[-60,-30],[-28,-24],[46,-32],[10,-60]]) oval(x, y, 6, 4, "#4d7036aa");
});
platzhalter.grab = vorlage(40, 46, 20, 34, () => { oval(0, 4, 14, 6, "#6b533a"); form("#a9a79f", () => g.roundRect(-8, -24, 16, 26, [8,8,2,2])); linie("#5f5d57", 2.4, [0,-19], [0,-7]); linie("#5f5d57", 2.4, [-4,-15], [4,-15]); });
