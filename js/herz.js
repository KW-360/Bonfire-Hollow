"use strict";
/* ---------- Monsterarten, Kampf ums Feuer, Mauern und Arbeitsplätze ---------- */
// ab = frühestens in dieser Nacht; augen = Lage im Entwurf (für das Leuchten im Dunkeln)
const art = (name, leben, schaden, v, ab, augen, extra = {}) => ({name, leben, schaden, v, takt:1.8, ab, augen, k:.36, hoch:380, wert:2, ...extra});
Object.assign(ART, {
  A:art("Der Hohle",4,9,1,0,[[-13,-343],[13,-343]]), B:art("Schattenwolf",2,6,1.9,1,[[184,-204],[214,-192]],{takt:1.2, rudel:3, hoch:260}),
  C:art("Kriecher",4,8,1.2,1,[[-26,-106],[26,-106]],{hoch:260}), D:art("Wurzelschlund",6,12,.75,0,[[-28,-252],[30,-258]],{takt:2.1, wert:3}),
  E:art("Laternenfrau",4,8,.9,3,[[-10,-326],[144,-164]],{flug:true}), F:art("Aschenriese",34,26,.6,99,[[-18,-384],[18,-384]],{riese:true, takt:2.6, k:.6, hoch:500, wert:20}),
  G:art("Der Grinser",3,11,1.1,1,[[-18,-343],[40,-318]],{schleicher:true}), H:art("Die Kriechende",3,8,1.8,1,[[-14,-64],[-44,-64]],{takt:1.3, hoch:260}),
  I:art("Spaltgesicht",5,15,1,3,[],{wert:3, hoch:450}), J:art("Das Gedränge",9,9,.6,4,[[-40,-200],[60,-180]],{rundum:true, k:.4, wert:4}),
  K:art("Knochenhirsch",6,13,1.1,2,[[103,-334],[133,-318]],{sturm:true, wert:3}), L:art("Der Waldriese",40,24,.5,99,[[-40,-314],[40,-314]],{riese:true, takt:2.8, k:.6, hoch:420, wert:24}),
  M:art("Vogelscheuche",4,8,.6,0,[[-10,-345],[22,-338]]), N:art("Pestdoktor",4,7,.9,3,[[-14,-338],[86,-344]],{heiler:true, hoch:440, wert:3}),
  O:art("Die Greifende",2,6,1.6,0,[[-6,-140]],{takt:1.2, hoch:300}), P:art("Der Seher",4,9,1.1,4,[[0,-262]],{flug:true, wert:3}),
  Q:art("Der Ertrunkene",6,10,.8,2,[[-18,-340],[8,-352]],{biom:3, wert:3}), R:art("Frostleiche",5,10,.9,2,[[-14,-346],[14,-346]],{biom:1, frost:true}),
  S:art("Schädelskorpion",5,11,1.3,2,[[-24,-74],[12,-74]],{biom:2, hoch:330}), T:art("Krähenmann",3,8,1.3,2,[[-11,-354],[13,-352]],{flug:true}),
  U:art("Der Henker",9,18,.75,4,[[-18,-366],[18,-366]],{takt:2.4, brecher:3, k:.42, wert:5}), V:art("Bleiche Braut",4,11,1,3,[],{flug:true, wert:3}),
  W:art("Schlundwurm",7,14,.8,4,[],{graeber:true, wert:4}), X:art("Fadenpuppe",2,7,1.7,0,[[16,-341]],{takt:1.3, k:.32}),
  Y:art("Nachtmahr",5,12,1.5,4,[[126,-344],[140,-334]],{sturm:true, wert:3}), Z:art("Glutfresserin",7,8,1,2,[[45,-150],[82,-138]],{glut:3, wert:4, hoch:300}),
});
ART.wurzel.bild = "D";
for (const k of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") ART[k].bild = k;
const zeigeHoehe = m => { const a = ART[m.art]; return a.bild ? a.hoch * .48 * (a.k || .42) : m.art === "schuetze" ? 100 : 50; };

/* ----- Wer kommt heute Nacht? Jede Nacht eine andere Mischung. ----- */
function waehleThema(n) {
  const da = Object.keys(ART).filter(k => k.length === 1 && ART[k].ab <= n), neu = k => S.kennt?.includes(k) ? 0 : 1;
  S.thema = da.map(k => [k, Math.random() + neu(k) * .7]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(p => p[0]); S.themaNacht = n;
}
function rufeMonster(k, w) {
  monsterAuftauchen(k, w);
  if (!(S.kennt ||= []).includes(k)) { S.kennt.push(k); schreckKarte(k); }
}
let schreckBis = 0;
function schreckKarte(k) {
  const karte = $("schreck"), c = $("schreck-bild"), x = c.getContext("2d"), s = MONSTERBILD(k);
  x.clearRect(0, 0, c.width, c.height); x.drawImage(s.c, 0, 0, c.width, c.height);
  $("schreck-name").textContent = ART[k].name; karte.classList.add("da"); schreckBis = uhr + 3; ton("knurren");
}

/* ----- Die Nacht: die Monster wollen ans Feuer ----- */
let feuerAlarm = -99, flammenUhr = 0;
const MAUERN = ["palisade","mauer","tor","feuerschale"];
const ZUG = k => MAUERN.includes(k) || k === "weg";
function greifeMauer(m, d, dt) {
  if ((m.schlag -= dt) > 0) return;
  const a = ART[m.art]; m.schlag = a.takt; m.stoss = .3;
  d.leben = (d.leben ?? MAUERLEBEN[d.art]) - a.schaden * (a.riese ? 1.5 : a.brecher || 1) * .5;
  effekt({art:"splitter", x:d.x, y:d.y, was:"fels"}); ton("treffer");
  if (d.leben <= 0) { effekt({art:"staub", x:d.x, y:d.y, g:1}); nimm(d); melde("💥 Eure Mauer ist durchbrochen!"); }
}
function greifeFeuer(m, dt) {
  if ((m.schlag -= dt) > 0) return;
  const a = ART[m.art]; m.schlag = a.takt; m.stoss = .3;
  S.glut = Math.max(0, S.glut - a.schaden * (a.glut || 1) * .3 * feuerSchutz() * (nachtNr() < 3 ? .5 : 1));
  effekt({art:"splitter", x:MITTE, y:MITTE, was:"gold"}); ton("treffer");
  if (t - feuerAlarm > 12) { feuerAlarm = t; rot(); melde(`🔥 ${a.name} greift euer Feuer an!`); }
}
// Monster rücken auseinander, statt übereinander zu stehen.
function draenge(m, dt) {
  for (const o of MONSTER) {
    if (o === m) continue;
    const dx = m.x - o.x, dy = m.y - o.y, e = Math.hypot(dx, dy), platz = ART[m.art]?.riese || ART[o.art]?.riese ? 1.9 : 1.2;
    if (e > 0 && e < platz) { m.x += dx / e * dt * .9; m.y += dy / e * dt * .9; }
  }
}
function monsterSchritt(dt) {
  if (uhr > schreckBis) $("schreck").classList.remove("da");
  if (!dunkel()) { for (const m of MONSTER) effekt({art:"staub", x:m.x, y:m.y, g:.7}); MONSTER.length = 0; spawnUhr = 5; }
  else {
    const n = nachtNr(), mehr = Math.max(0, S.leute.length - 3), hoechstens = Math.min(34, 2 + Math.min(10, 2 * n) + mehr + (n >= 2 ? nester() : 0) + (blutNacht() ? 5 : 0));
    if (S.themaNacht !== n || !S.thema) waehleThema(n);
    if ((n % 5 === 4 || blutNacht() && n > 2) && S.riese !== n) { S.riese = n; const k = n % 2 ? "L" : "F"; rufeMonster(k, Math.random() * 6.283); ton("heulen"); melde(`👹 Der Boden bebt. ${ART[k].name} kommt!`); }
    if ((spawnUhr -= dt) <= 0 && MONSTER.length < hoechstens) {
      spawnUhr = (Math.max(2.5, 9 - n - mehr * .4) + Math.random() * 4) * (blutNacht() ? .55 : 1);
      const w = Math.random() * 6.283, land = biom(Math.round(MITTE + Math.cos(w) * 14), Math.round(MITTE + Math.sin(w) * 14));
      const topf = S.thema.flatMap(k => ART[k].biom && ART[k].biom === land ? [k, k, k] : [k]);
      const k = topf[Math.floor(Math.random() * topf.length)];
      for (let i = 0; i < (ART[k].rudel || 1); i++) rufeMonster(k, w + i * .08);
    }
    if ((heulUhr -= dt) <= 0) { heulUhr = 18 + Math.random() * 20; ton(Math.random() < .5 ? "heulen" : "knurren"); }
  }
  const wachen = S.leute.filter(l => l.beruf === "wache");
  for (const m of MONSTER) {
    const a = ART[m.art]; if (!a) continue;
    m.weh -= dt; m.zurueck -= dt; m.stoss = (m.stoss || 0) - dt;
    if (a.heiler && (m.heil = (m.heil || 0) + dt) > 3) { m.heil = 0; for (const o of MONSTER) if (o !== m && Math.hypot(o.x - m.x, o.y - m.y) < 4) o.leben = Math.min(o.max, o.leben + 1); }
    // Solange das Feuer brennt, ist sicher, wer dicht daran sitzt: die Monster wollen die Flamme.
    const [ziel, nah] = beute(m, a.glut ? 1.5 : 5.5, l => S.glut <= 0 || l.beruf === "wache" || Math.hypot(l.x - MITTE, l.y - MITTE) > 3.6), vom = Math.hypot(m.x - MITTE, m.y - MITTE), reich = a.riese ? 1.4 : .9;
    if (a.riese && beschaedige(m, dt)) continue;
    if (ziel && nah < reich && m.zurueck <= 0) {
      if ((m.schlag -= dt) <= 0) { m.schlag = a.takt; m.stoss = .3; for (const l of a.rundum ? S.leute.filter(l => !drinnen(l) && Math.hypot(l.x - m.x, l.y - m.y) < 1.4) : [ziel]) { verletze(l, a.schaden * (l.beruf === "wache" ? .6 : 1), m); if (a.frost) l.frost = 4; } }
      continue;
    }
    if (vom < (a.riese ? 3.4 : 2.7) && m.zurueck <= 0) { m.blick = MITTE - m.x - (MITTE - m.y) > 0 ? 1 : -1; greifeFeuer(m, dt); draenge(m, dt); continue; }
    let dx = (ziel ? ziel.x : MITTE) - m.x, dy = (ziel ? ziel.y : MITTE) - m.y;
    if (m.zurueck > 0) { dx = m.x - MITTE; dy = m.y - MITTE; }
    let v = a.v * .85 * (imLicht(m.x, m.y) ? .75 : 1);
    if (a.sturm && (ziel && nah < 4 || vom < 5)) v *= 1.8;
    if (a.schleicher && !wachen.some(l => Math.hypot(l.x - m.x, l.y - m.y) < 6)) v *= 1.6;
    const e = Math.hypot(dx, dy) || 1, nx = m.x + dx / e * v * dt, ny = m.y + dy / e * v * dt;
    if (Math.abs(dx - dy) > .1) m.blick = dx - dy > 0 ? 1 : -1;
    const d = !a.flug && !a.graeber && dingBei(Math.round(nx), Math.round(ny));
    if (d && MAUERN.includes(d.art) && m.zurueck <= 0) { greifeMauer(m, d, dt); continue; }
    if (d && MAUERN.includes(d.art)) continue;
    m.x = nx; m.y = ny; draenge(m, dt);
  }
  // Die Flamme wehrt sich
  if ((flammenUhr += dt) > 1.6) {
    flammenUhr = 0;
    const kraft = S.glut > 0 ? .25 * S.stufe + .5 * stufeVon("flamme") : 0;
    for (const m of [...MONSTER]) {
      const amFeuer = Math.hypot(m.x - MITTE, m.y - MITTE) < 3.5, anSchale = SCHALEN.some(d => Math.hypot(m.x - d.x, m.y - d.y) < 1.7);
      if (kraft && amFeuer || anSchale) triff(m, amFeuer ? kraft : .5, {x:m.x, y:m.y});
    }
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
function maleBiest(m, u, v) {
  const a = ART[m.art], k = a.k || .42, s = MONSTERBILD(a.bild), stoss = m.stoss > 0 ? Math.sin(m.stoss / .3 * 3.14) : 0;
  oval(u, v + 4, 34 * k * 1.6, 12 * k * 1.6, "#00000066");
  g.save(); g.translate(u + stoss * 9 * (m.blick || 1), v + 6 - (a.flug ? 14 + Math.sin(t * 2.5 + m.n) * 5 : Math.abs(Math.sin(t * 5 * a.v + m.n)) * 3));
  g.rotate(Math.sin(t * 3 * a.v + m.n) * .045 + stoss * .12 * (m.blick || 1));
  g.scale((m.blick || 1) * k, k * (1 + Math.sin(t * 2 + m.n) * .02));
  if (m.weh > 0) g.globalAlpha = .55;
  g.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); g.restore();
}
// Die Augen leuchten auch im Dunkeln.
function maleGlut() {
  for (const m of MONSTER) {
    if (!erkundet(m.x, m.y)) continue;
    const a = ART[m.art], k = (a.k || .42) * .48 * kam.z, [px, py] = schirm(m.x, m.y), hoch = (a.flug ? 14 : 0) - 6;
    const farbe = a.glut ? "255,200,90" : m.art === "R" || m.art === "E" ? "150,220,255" : m.art === "N" || m.art === "C" ? "170,255,90" : "255,70,55";
    for (const [x, y] of a.augen || []) { const ox = px + x * k * (m.blick || 1), oy = py + y * k - hoch * kam.z; schein(ox, oy, 9 * kam.z, `rgba(${farbe},${.55 * nacht})`); oval(ox, oy, 1.7 * kam.z, 1.3 * kam.z, `rgba(${farbe},${nacht})`); }
  }
}

/* ----- Auflodern ----- */
let loderBis = 0;
function auflodern() {
  if (S.holz < 15 || uhr < loderBis) return;
  S.holz -= 15; S.glut = Math.min(100, S.glut + 30); loderBis = uhr + 25;
  effekt({art:"lodern", x:MITTE, y:MITTE}); ton("schatz");
  for (const m of [...MONSTER]) if (Math.hypot(m.x - MITTE, m.y - MITTE) < radius()) { triff(m, 3, {x:m.x, y:m.y}); m.zurueck = 1.6; }
  melde("🔥 Das Feuer lodert auf und schleudert die Monster zurück!"); sichern();
}
UPGRADES.flamme = {ort:"feuer", name:"Heilige Flamme", bild:"✨", max:4, hilfe:"Feuer verbrennt Monster", k:{holz:50, gold:15}};

/* ----- Mauern, Tore, Feuerschalen, Wachturm ----- */
const MAUERLEBEN = {palisade:30, mauer:90, tor:60, feuerschale:40};
Object.assign(BAUTEN, {
  palisade:{name:"Palisade",bild:"🪵",holz:3,stein:0,dauer:1,g:1,hilfe:"je Stück"},
  mauer:{name:"Steinmauer",bild:"🧱",holz:0,stein:3,dauer:1,g:1,hilfe:"je Stück"},
  tor:{name:"Tor",bild:"🚪",holz:10,stein:0,dauer:1,g:1,hilfe:"Leute gehen durch"},
  feuerschale:{name:"Feuerschale",bild:"🏮",holz:10,stein:4,dauer:1,g:1,hilfe:"Licht, brennt Monster"},
  wachturm:{name:"Wachturm",bild:"🗼",holz:25,stein:20,dauer:18,g:1,hilfe:"1 Schütze"},
});
GEBAEUDE.push("wachturm");
const istMauer = k => k === "palisade" || k === "mauer" || k === "weg";
const sofort = k => ZUG(k);
// Kacheln von Anfang bis Ende, immer Kante an Kante (keine Lücken an Ecken).
function mauerFelder(p) {
  let x = p.x, y = p.y; const liste = [[x, y]], x2 = p.x2 ?? x, y2 = p.y2 ?? y, dx = Math.abs(x2 - x), dy = Math.abs(y2 - y);
  for (let i = 0, j = 0; i < dx || j < dy;) { if (j >= dy || i < dx && (i + .5) / dx < (j + .5) / dy) { x += Math.sign(x2 - p.x); i++; } else { y += Math.sign(y2 - p.y); j++; } liste.push([x, y]); }
  return liste;
}
function mauerPlatz(x, y, k) {
  const d = dingBei(x, y);
  if (k === "weg") return imLicht(x, y) && !gebauterWeg(x, y) && !(x === MITTE && y === MITTE) && (!d || raeumbar(d));
  if (Math.hypot(x - MITTE, y - MITTE) < 2.2 || !imLicht(x, y)) return false;
  return !d || raeumbar(d) || d.art !== k && (k === "tor" || k === "feuerschale" || k === "mauer") && (d.art === "palisade" || d.art === "mauer");
}
const mauerListe = () => (istMauer(wahl) ? mauerFelder(plan) : [[plan.x, plan.y]]).filter(([x, y]) => mauerPlatz(x, y, wahl));
const mauerKosten = n => ({holz:(BAUTEN[wahl].holz || 0) * n, stein:(BAUTEN[wahl].stein || 0) * n});
function mauerGrund() {
  const n = mauerListe().length;
  return !n ? "Hier geht das nicht." : !reicht(mauerKosten(n)) ? "Dafür fehlt Material: " + preis(mauerKosten(n)) : "";
}
function baueMauer() {
  const grund = mauerGrund(); if (grund) return melde(grund);
  if (wahl === "weg") {
    const felder_ = mauerListe(); zahle(mauerKosten(felder_.length));
    for (const [x, y] of felder_) { S.pfad[nr(x, y)] = -1; effekt({art:"staub", x, y, g:.4}); }
    const [x, y] = felder_.at(-1); plan = {x, y, x2:x, y2:y, fertig:true}; anzeige(); return sichern();
  }
  const liste = mauerListe(), alt = [], neu = liste.map(([x, y]) => ({art:wahl, x, y, ruhe:0, leben:MAUERLEBEN[wahl]}));
  for (const d of neu) { const o = dingBei(d.x, d.y); if (o) { alt.push(o); nimm(o); } lege(d); }
  if (sperrtAlles()) { for (const d of neu) nimm(d); alt.forEach(lege); return melde("So wäre jemand eingesperrt. Lass eine Lücke und setze dort ein Tor."); }
  zahle(mauerKosten(neu.length)); for (const d of neu) { delete S.pfad[nr(d.x, d.y)]; effekt({art:"staub", x:d.x, y:d.y, g:.7}); }
  if (istMauer(wahl)) { const [x, y] = liste.at(-1); plan = {x, y, x2:x, y2:y, fertig:true}; } else brichAb();
  anzeige(); sichern();
}
function sperrtAlles() {
  const da = new Set([nr(MITTE, MITTE + 1)]), rand = [[MITTE, MITTE + 1]]; let weit_ = false;
  while (rand.length) { const [x, y] = rand.pop(); if (Math.hypot(x - MITTE, y - MITTE) > radius() + 4) { weit_ = true; continue; } for (const [a, b] of schritte(x, y)) { const k = nr(x + a, y + b); if (!da.has(k)) { da.add(k); rand.push([x + a, y + b]); } } }
  const dran = d => { const gr = groesseVon(d); for (let j = -1; j <= gr; j++) for (let i = -1; i <= gr; i++) if (da.has(nr(d.x + i, d.y + j))) return true; return false; };
  return !weit_ || S.leute.some(l => { const x = Math.round(l.x), y = Math.round(l.y); return begehbar(x, y) && Math.hypot(x - MITTE, y - MITTE) < radius() + 3 && !da.has(nr(x, y)); })
    || S.dinge.some(d => GEBAEUDE.includes(d.art) && !ORTE.includes(d.art) && Math.hypot(d.x - MITTE, d.y - MITTE) < radius() + 2 && !dran(d));
}
function maleMauerPlan() {
  const gut = !mauerGrund(), z = kam.z, felder_ = istMauer(wahl) ? mauerFelder(plan) : [[plan.x, plan.y]];
  g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (const [a, c] of felder_) { const [u, v] = schirm(a, c); poly(gut && mauerPlatz(a, c, wahl) ? "#8cff7a80" : "#ff5a4a80", [u, v - HH * z], [u + HB * z, v], [u, v + HH * z], [u - HB * z, v]); }
  g.restore();
  const [a, c] = felder_.at(-1), [u, v] = schirm(a, c), n = mauerListe().length;
  $("setzen").hidden = false; $("s-nein").hidden = false; $("s-ja").disabled = !gut;
  setze$("s-preis", preis(mauerKosten(n)));
  $("setzen").style.left = Math.max(110, Math.min(W - 110, u)) + "px"; $("setzen").style.top = Math.max(120, Math.min(H - 90, v + 40 * z)) + "px";
}
function maleMauer(d, u, v) {
  const nachbarn = [[1,0],[-1,0],[0,1],[0,-1]].filter(([a, b]) => ["palisade","mauer","tor"].includes(dingBei(d.x + a, d.y + b)?.art)).map(([a, b]) => [(a - b) * HB / 2, (a + b) * HH / 2]);
  nachbarn.sort((p, q) => p[1] - q[1]);
  const hinten = nachbarn.filter(p => p[1] < 0), vorn = nachbarn.filter(p => p[1] >= 0), voll = (d.leben ?? MAUERLEBEN[d.art]) / MAUERLEBEN[d.art];
  oval(u, v + 3, 20, 8, "#00000044");
  if (d.art === "palisade") {
    const pfahl = (x, y, h) => { poly("#8a5a32", [x-6,y], [x-6,y-h], [x,y-h-9], [x+1,y+2]); poly("#6b4224", [x+1,y+2], [x,y-h-9], [x+6,y-h], [x+6,y]); };
    const reihe = p => [.66, .33].forEach(f => pfahl(u + p[0] * (p[1] < 0 ? 1 - f + .33 : f + 0), v + p[1] * (p[1] < 0 ? 1 - f + .33 : f), 30 * (.5 + voll / 2)));
    hinten.forEach(reihe); pfahl(u, v, 34 * (.5 + voll / 2)); vorn.forEach(reihe);
  } else if (d.art === "mauer") {
    const h = 30 * (.5 + voll / 2);
    const stueck_ = p => { poly("#a9a69e", [u, v], [u + p[0], v + p[1]], [u + p[0], v + p[1] - h], [u, v - h]); linie("#5f5c56", 1.2, [u, v - h / 2], [u + p[0], v + p[1] - h / 2]); linie("#c9c6bd", 7, [u, v - h], [u + p[0], v + p[1] - h]); };
    hinten.forEach(stueck_);
    poly("#8f8c85", [u-11,v+1], [u-11,v-h-4], [u,v-h+2], [u,v+7]); poly("#a9a69e", [u,v+7], [u,v-h+2], [u+11,v-h-4], [u+11,v+1]); poly("#d5d2c9", [u-11,v-h-4], [u,v-h-10], [u+11,v-h-4], [u,v-h+2]);
    vorn.forEach(stueck_);
  } else if (d.art === "tor") {
    const offen = S.leute.some(l => Math.hypot(l.x - d.x, l.y - d.y) < 1.2), [a, b] = nachbarn.find(p => p[0] > 0) || nachbarn[0] || [HB / 2, HH / 2];
    const L = [u - a * .8, v - b * .8], R = [u + a * .8, v + b * .8];
    for (const [x, y] of [L, R]) poly("#6b4224", [x-6,y+2], [x-6,y-46], [x,y-52], [x+6,y-46], [x+6,y+2]);
    if (!offen) { poly("#8a5a32", L, R, [R[0], R[1] - 34], [L[0], L[1] - 34]); for (let i = 1; i < 5; i++) { const x = L[0] + (R[0] - L[0]) * i / 5, y = L[1] + (R[1] - L[1]) * i / 5; linie("#4a2c14", 1.4, [x, y], [x, y - 34]); } linie("#555", 3, [L[0], L[1] - 24], [R[0], R[1] - 24]); }
    linie("#5a3518", 7, [L[0], L[1] - 42], [R[0], R[1] - 42]);
  } else {
    poly("#8f8c85", [u-9,v], [u-5,v-30], [u+5,v-30], [u+9,v]); poly("#5f5c56", [u-13,v-30], [u+13,v-30], [u+8,v-20], [u-8,v-20]);
    for (const [c, w, h] of [["#e8431c",11,30],["#ff8a1f",8,22],["#ffc53d",5,14]]) { const f = h * (1 + .15 * Math.sin(t * 9 + d.x * 3 + w)); form(c, () => { g.moveTo(u - w, v - 30); g.quadraticCurveTo(u - w, v - 30 - f * .6, u, v - 30 - f); g.quadraticCurveTo(u + w, v - 30 - f * .6, u + w, v - 30); }); }
  }
}
platzhalter.wachturm = vorlage(120, 200, 60, 165, () => {
  for (const [x, y] of [[-22,0],[0,11],[22,0],[0,-11]]) linie("#6b4224", 7, [x, y], [x * .6, y - 90]);
  linie("#8a5a32", 3, [-22,0], [13,-80]); linie("#8a5a32", 3, [22,0], [-13,-80]);
  poly("#8a5a32", [-32,-92], [0,-76], [32,-92], [0,-108]); for (const x of [-28, 0, 28]) linie("#5a3518", 5, [x, -92 + (x ? 0 : 14)], [x, -128]);
  linie("#6b4224", 4, [-28,-106], [0,-92], [28,-106]); poly("#4f7396", [-40,-126], [0,-162], [0,-112]); poly("#38546f", [0,-112], [0,-162], [40,-126]);
});

/* ----- Arbeitsplätze: ohne Menschen tut sich nichts ----- */
const TEXTE_STADT = {};
const PLATZ = {jagdhuette:2, muehle:1, baeckerei:1, fischerhuette:2, stall:2, holzhain:2, steinmine:3, goldmine:3, werkbank:1, wachturm:1};
const stelleVon = d => d.x + "," + d.y;
const arbeiter = d => S.leute.filter(l => l.stelle === stelleVon(d));
const besetzt = k => S.dinge.some(d => d.art === k && arbeiter(d).length);
const arbeitsplatz = l => l.stelle ? dingBei(...l.stelle.split(",").map(Number)) : null;
function stelleEin(l, d) {
  if (istKind(l)) return false;
  if (l.stelle !== stelleVon(d) && arbeiter(d).length >= PLATZ[d.art]) { melde("Hier sind alle Plätze besetzt."); return false; }
  Object.assign(l, {stelle:stelleVon(d), beruf:ART_VON[d.art] || (d.art === "jagdhuette" ? "essen" : null), ort:null, tun:null, pause:0, traegt:false, bogen:false});
  return true;
}
function stelleArbeiter(d, richtung) {
  if (richtung < 0) { const l = arbeiter(d).at(-1); if (l) { Object.assign(l, {stelle:null, beruf:null, tun:null}); melde(l.name + " ist wieder frei."); } return; }
  const frei_ = S.leute.filter(l => !istKind(l) && !l.stelle && l.beruf !== "wache").sort((a, b) => !!a.beruf - !!b.beruf)[0];
  if (!frei_) return melde("Niemand hat Zeit. Bilde im Haus neue Bewohner aus.");
  if (stelleEin(frei_, d)) melde(`${frei_.name} arbeitet jetzt hier.`); sichern();
}
function arbeite(l, nachts) {
  const d = arbeitsplatz(l);
  if (!d || !PLATZ[d.art]) { if (d?.art !== "bau") { l.stelle = null; l.beruf = null; } return null; }
  if (nachts && !sicher(d.x, d.y)) return nachtTreiben(l);
  if (d.art === "jagdhuette") { const j = jagdZiel(l); if (j) return j; }
  if (VORRAT[d.art] && istErntbar(d)) { const w = wegNach(l, d.x, d.y, groesseVon(d)); if (w) return {...auftrag("sammeln", d.x, d.y), weg:w}; }
  return {...auftrag("werkeln", d.x, d.y)};
}
let turmUhr = 0;
function herzSchritt(dt) {
  SCHALEN = S.dinge.filter(d => d.art === "feuerschale");
  if (nachtWert() < .2) for (const d of S.dinge) if (MAUERLEBEN[d.art] && d.leben < MAUERLEBEN[d.art]) d.leben = Math.min(MAUERLEBEN[d.art], d.leben + dt * 2);
  for (const l of S.leute) l.frost = Math.max(0, (l.frost || 0) - dt);
  if ((turmUhr += dt) < 1.5) return;
  turmUhr = 0;
  for (const d of S.dinge) if ((d.art === "wachturm" || d.art === "magierturm") && arbeiter(d).some(l => l.tun?.da)) {
    const magie = d.art === "magierturm", z = feinde().find(m => Math.hypot(m.x - d.x, m.y - d.y) < (magie ? 9 : 7.5)); if (!z) continue;
    effekt({art:"pfeil", x:d.x, y:d.y, zx:z.x, zy:z.y}); ton("pfeil"); triff(z, (magie ? 2.5 : 1) + .25 * stufeVon("waffen"), {x:d.x, y:d.y}); if (magie) effekt({art:"staub", x:z.x, y:z.y, g:.6});
  }
}
// Leere Arbeitsplätze melden sich.
function maleStellen() {
  g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.textAlign = "center"; g.textBaseline = "middle";
  for (const d of S.dinge) if (PLATZ[d.art] && !arbeiter(d).length && erkundet(d.x, d.y)) {
    const [x, y] = mitte(d), [u, v] = schirm(x, y), o = v - (["wachturm","magierturm","kirche","kathedrale"].includes(d.art) ? 175 : 105) * kam.z + Math.sin(t * 3) * 3;
    oval(u, o, 17, 16, "#1f1813ee"); g.font = "16px system-ui"; g.fillText("👤", u, o); g.fillStyle = "#ffd23f"; g.font = "bold 14px system-ui"; g.fillText("?", u + 11, o - 9);
  }
  g.restore();
}
