"use strict";
let alt = 0, seitSichern = 0;
/* ---------- Bedienung ---------- */
const $ = id => document.getElementById(id);
let meldungWeg;
function melde(text) {
  $("meldung").textContent = text; $("meldung").style.opacity = 1;
  clearTimeout(meldungWeg); meldungWeg = setTimeout(() => $("meldung").style.opacity = 0, 2800);
}

function teile(beruf, richtung) {
  if (richtung > 0 && beruf === "wache" && S.leute.filter(l => l.beruf === "wache").length >= wachPlaetze()) return melde("Kein Platz: Baue noch ein Wachhaus.");
  const passend = S.leute.filter(l => l.beruf === (richtung > 0 ? null : beruf));
  const l = passend.find(l => !l.tun?.befehl) || passend[0];
  if (!l) return melde(richtung > 0 ? "Niemand ist frei. Zieh zuerst jemanden woanders ab." : "Dort arbeitet niemand.");
  l.beruf = richtung > 0 ? beruf : null;
  if (l.tun && ["sammeln","bauen","gehen","werkeln","wachen"].includes(l.tun.art)) { l.tun = null; l.traegt = false; }
  l.pause = 0;
  anzeige();
}

const knopf = (text, tun, klasse = "") => { const b = document.createElement("button"); b.innerHTML = text; b.className = klasse; b.onclick = tun; return b; };
for (const [k, b] of Object.entries(BERUFE)) {
  const box = document.createElement("div"); box.className = "beruf";
  const zahl = document.createElement("b"); zahl.id = "n-" + k; zahl.title = b.name;
  const weg = knopf("−", () => teile(k, -1)), zu = knopf("+", () => teile(k, 1));
  weg.setAttribute("aria-label", b.name + ": einer weniger"); zu.setAttribute("aria-label", b.name + ": einer mehr");
  box.id = "j-" + k; box.append(weg, zahl, zu); $("berufe").append(box);
}
const freiText = document.createElement("span"); freiText.id = "frei"; $("berufe").append(freiText);

for (const [k, b] of Object.entries(BAUTEN)) {
  const kn = knopf(`${b.bild} ${b.name}<small>${b.holz}🪵${b.stein ? " " + b.stein + "🪨" : ""} · ${b.hilfe}</small>`, () => {
    wahl = wahl === k ? null : k;
    if (wahl) { waehle(null); melde("Tippe auf ein markiertes Feld im Licht."); }
    anzeige();
  }, "bau");
  kn.id = "b-" + k; $("bauten").append(kn);
}
const feuerKnopf = knopf("", () => {
  const n = FEUER[S.stufe + 1];
  if (!n || S.ausbau || S.holz < n.holz || S.stein < n.stein) return;
  S.holz -= n.holz; S.stein -= n.stein; S.ausbau = {fort:0, material:false};
  melde("Freie Bewohner bauen jetzt das Feuer aus."); anzeige(); sichern();
}, "bau");
feuerKnopf.id = "b-feuer"; $("bauten").append(feuerKnopf);

// Passt das Gebäude mit seiner Grundfläche hierhin?
const frei = (x, y, art) => felder(x, y, BAUTEN[art].g).every(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && imLicht(a, b) && !belegt(a, b) && !gebauterWeg(a, b) && !(BAUTEN[art].g > 1 && Math.hypot(a - MITTE, b - MITTE) < 2.2));
const kann = k => S.holz >= BAUTEN[k].holz && S.stein >= BAUTEN[k].stein;

function baue(x, y) {
  const b = BAUTEN[wahl], stellen = felder(x, y, b.g);
  if (stellen.some(([a, c]) => !imLicht(a, c))) return melde("Dort ist es zu dunkel.");
  if (!frei(x, y, wahl)) return melde(b.g > 1 ? `Dafür ist dort nicht genug Platz (${b.g}×${b.g} Felder).` : "Da ist schon etwas.");
  if (!kann(wahl)) return melde("Dafür fehlt noch Material.");
  const neu = {art:"bau", was:wahl, x, y, ruhe:0, fort:0, material:false};
  if (wahl !== "weg" && wahl !== "beet" && wahl !== "fackel" && sperrtEin(neu)) return melde("Dort würdest du jemandem den Weg versperren.");
  S.holz -= b.holz; S.stein -= b.stein; lege(neu);
  for (const [a, c] of stellen) delete S.pfad[nr(a, c)];
  if (!S.leute.some(l => !l.beruf)) melde("Baustelle steht. Mach jemanden frei oder schick jemanden hin.");
  if (wahl !== "weg" || !kann(wahl)) wahl = null;       // Wege kann man gleich weiterlegen
  anzeige(); sichern();
}

function ziel() {
  if (S.glut < 30 && S.holz < 1) return "⚠️ Das Feuer erlischt! Schick jemanden Holz holen.";
  if (S.essen < 3) return "⚠️ Das Essen ist aus. Schick jemanden sammeln.";
  if (S.dinge.some(d => d.art === "bau") && !S.leute.some(l => !l.beruf || l.tun?.art === "bauen")) return "⚠️ Die Baustelle wartet: Mach jemanden frei.";
  if (!S.dinge.some(d => d.art === "lager") && ["holz","essen","stein"].some(k => S[k] >= lagerMax())) return "⚠️ Dein Vorrat ist voll. Baue ein Lager.";
  if (!S.dinge.some(d => d.art === "huette")) return "Ziel: Baue ein Haus.";
  if (!S.dinge.some(d => d.art === "brunnen")) return "Ziel: Baue einen Brunnen.";
  if (S.leute.length < 6) return "Ziel: 6 Bewohner – halte Essen im Lager.";
  if (S.stufe < 2) return "Ziel: Baue das Feuer aus.";
  if (S.leute.length < 12) return "Ziel: 12 Bewohner.";
  if (S.stufe < 4) return "Ziel: Entfache das große Freudenfeuer (Stufe 4).";
  return "🔥 Die Senke leuchtet. Du hast die erste Stufe geschafft!";
}

const TUN = {trinken:"trinkt", essen:"isst", schlafen:"schläft", bauen:"baut", bringen:"bringt Vorräte zum Feuer", gehen:"wartet auf deinem Posten", sammeln:"sammelt", klo:"muss mal", werkeln:"werkelt", wachen:"hält Wache"};
function waehle(l) { gewaehlt = l; $("auswahl").hidden = !l; if (l) zeigeAuswahl(); }
function zeigeAuswahl() {
  const l = gewaehlt; if (!l) return;
  let was = l.tun ? TUN[l.tun.art] : l.beruf ? "sucht Arbeit" : "wärmt sich am Feuer";
  if (l.tun && !l.tun.da && !["bringen","gehen"].includes(l.tun.art)) was = "ist unterwegs: " + was;
  $("a-name").textContent = l.name; $("a-tun").textContent = was + (l.tun?.befehl ? " (dein Befehl)" : "");
  $("a-beruf").textContent = "Arbeit: " + (l.beruf ? BERUFE[l.beruf].name : "frei (baut mit)");
  for (const k of ["hunger","durst","wach","blase"]) { const w = l[k] ?? 100, b = $("a-" + k); b.style.width = w + "%"; b.style.background = w < 30 ? "#e0553d" : "#8fc25a"; }
}

function anzeige() {
  for (const k of ["holz","essen","stein"]) { $(k).textContent = Math.floor(S[k]); $(k).style.color = S[k] >= lagerMax() ? "#ffb25c" : ""; }
  $("j-wache").hidden = !wachPlaetze();
  $("leute").textContent = `${S.leute.length}/${betten()}`; $("glut").textContent = Math.round(Math.min(100, S.glut)) + " %";
  for (const [k, b] of Object.entries(BERUFE)) $("n-" + k).textContent = `${b.bild} ${S.leute.filter(l => l.beruf === k).length}`;
  $("frei").textContent = `frei: ${S.leute.filter(l => !l.beruf).length}`;
  for (const k in BAUTEN) { $("b-" + k).classList.toggle("an", wahl === k); $("b-" + k).style.opacity = kann(k) ? 1 : .5; }
  const n = FEUER[S.stufe + 1];
  const html = S.ausbau ? `🔥 Feuer wird ausgebaut<small>${Math.floor(100 * S.ausbau.fort / dauer(S.ausbau))} %</small>`
    : n ? `🔥 Feuer ausbauen<small>${n.holz}🪵 ${n.stein}🪨 · mehr Licht</small>` : "🔥 Freudenfeuer<small>größte Stufe</small>";
  if (feuerKnopf.dataset.html !== html) { feuerKnopf.dataset.html = html; feuerKnopf.innerHTML = html; }
  feuerKnopf.disabled = !n || !!S.ausbau || S.holz < n.holz || S.stein < n.stein;
  $("ziel").textContent = ziel();
  $("tageszeit").textContent = nacht > .5 ? "🌙" : "☀️";
  zeigeAuswahl();
}

// Befehl an den gewählten Bewohner: je nachdem, worauf getippt wird.
function befiehl(x, y) {
  const l = gewaehlt; let d = dingBei(x, y);
  if (d && (GEBAEUDE.includes(d.art) || d.art === "bau")) { x = d.x; y = d.y; }
  const feuer = Math.hypot(x - MITTE, y - MITTE) < 1;
  if (!imLicht(x, y)) return melde("Dorthin traut sich niemand. Es ist zu dunkel.");
  let a, text;
  if (feuer && S.ausbau) { a = auftrag("bauen", MITTE, MITTE, true); text = "baut das Feuer aus"; }
  else if (d?.art === "bau") { a = auftrag("bauen", x, y, true); text = "geht bauen"; }
  else if (istErntbar(d)) { l.beruf = ART_VON[d.art]; a = auftrag("sammeln", x, y, true); text = "sammelt " + BERUFE[l.beruf].name; }
  else if (d?.art === "wasser" || d?.art === "brunnen") { a = auftrag("trinken", x, y, true); text = "geht trinken"; }
  else if (d?.art === "huette") { a = auftrag("schlafen", x, y, true); text = "geht schlafen"; }
  else if (d?.art === "latrine") { a = auftrag("klo", x, y, true); text = "geht zur Latrine"; }
  else if (d?.art === "werkbank") { l.beruf = null; a = auftrag("werkeln", x, y, true); text = "geht an die Werkbank"; }
  else if (d?.art === "wachhaus") {
    if (l.beruf !== "wache" && S.leute.filter(o => o.beruf === "wache").length >= wachPlaetze()) return melde("Alle Wachplätze sind besetzt.");
    l.beruf = "wache"; l.tun = null; l.pause = 0; melde(l.name + " ist jetzt Wache."); return anzeige();
  }
  else if (feuer && S.essen >= 3 && l.hunger < 80) { a = auftrag("essen", MITTE, MITTE, true); text = "geht essen"; }
  else if (begehbar(x, y)) { a = auftrag("gehen", x, y, true); text = "geht dorthin"; }
  else return melde("Da kommt niemand hin.");
  l.tun = a; l.pause = 0; l.traegt = false;
  melde(`${l.name} ${text}.`); anzeige();
}

const anPunkt = (px, py) => S.leute.find(l => {
  if (drinnen(l)) return false;
  const [a, b] = schirm(l.x, l.y); return Math.hypot(a - px, b - 8 * kam.z - py) < Math.max(26, 24 * kam.z);
});
function tippe(px, py) {
  const [wx, wy] = welt(px, py);
  if (wahl) { const o = (BAUTEN[wahl].g - 1) / 2; return baue(Math.round(wx - o), Math.round(wy - o)); }
  const l = anPunkt(px, py);
  if (l) { waehle(l); return anzeige(); }
  if (!gewaehlt) { const d = gebaeudeBei(px, py); if (d) oeffne(d); return; }
  // Bäume und Häuser ragen nach oben: notfalls auch die Kachel darunter prüfen.
  let x = Math.round(wx), y = Math.round(wy);
  if (!dingBei(x, y)) { const [ux, uy] = welt(px, py + 44 * kam.z).map(Math.round); const u = dingBei(ux, uy); if (u && ["baum","bau",...GEBAEUDE].includes(u.art)) { x = ux; y = uy; } }
  befiehl(x, y);
}
$("a-zu").onclick = () => waehle(null);
$("a-frei").onclick = () => { if (!gewaehlt) return; gewaehlt.tun = null; gewaehlt.traegt = false; gewaehlt.pause = 0; melde(gewaehlt.name + " macht wieder selbst weiter."); anzeige(); };

const finger = new Map();
let gezogen = 0;
const zoome = (f, px, py) => {
  const z = Math.min(2, Math.max(.55, kam.z * f));
  kam.x += (px - W/2) * (1/kam.z - 1/z); kam.y += (py - H/2) * (1/kam.z - 1/z); kam.z = z;
};
const klemme = () => { const [x, y] = gitter(kam.x, kam.y).map(v => Math.min(N - 11, Math.max(10, v))); [kam.x, kam.y] = iso(x, y); };
canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); if (!finger.size) gezogen = 0; finger.set(e.pointerId, {x:e.clientX, y:e.clientY}); if (finger.size > 1) gezogen = 99; };
canvas.onpointermove = e => {
  const p = finger.get(e.pointerId); if (!p) return;
  const anderer = [...finger.entries()].find(([id]) => id !== e.pointerId);
  if (anderer) {
    const o = anderer[1], vor = Math.hypot(p.x - o.x, p.y - o.y), nach = Math.hypot(e.clientX - o.x, e.clientY - o.y);
    if (vor > 0) zoome(nach / vor, (e.clientX + o.x) / 2, (e.clientY + o.y) / 2);
  }
  const teil = anderer ? 2 : 1;
  kam.x -= (e.clientX - p.x) / kam.z / teil; kam.y -= (e.clientY - p.y) / kam.z / teil; klemme();
  gezogen += Math.hypot(e.clientX - p.x, e.clientY - p.y);
  finger.set(e.pointerId, {x:e.clientX, y:e.clientY});
};
canvas.onpointerup = e => { if (finger.delete(e.pointerId) && !finger.size && gezogen < 10) tippe(e.clientX, e.clientY); };
canvas.onpointercancel = e => finger.delete(e.pointerId);
canvas.addEventListener("wheel", e => { e.preventDefault(); zoome(e.deltaY < 0 ? 1.1 : 1/1.1, e.clientX, e.clientY); klemme(); }, {passive:false});

// Welches Haus liegt unter dem Finger? Dächer ragen weit nach oben.
function gebaeudeBei(px, py) {
  for (const hoch of [0, 30, 60]) {
    const d = dingBei(...welt(px, py + hoch * kam.z).map(Math.round));
    if (d && d.art !== "brunnen" && GEBAEUDE.includes(d.art)) return d;
  }
  return null;
}
$("menue").onclick = () => $("info").showModal();
$("weiter").onclick = () => $("info").close();
$("neu").onclick = () => {
  if (!confirm("Wirklich neu beginnen? Dein Spielstand wird gelöscht.")) return;
  neuesSpiel(); wahl = null; waehle(null); sichern(); anzeige(); $("info").close();
};

/* ---------- Ablauf ---------- */
function bild(ms) {
  const dt = Math.min(.1, (ms - alt) / 1000 || 0); alt = ms; uhr = ms / 1000;
  if (!$("info").open) { schritt(dt); seitSichern += dt; }
  if (seitSichern > 4) { seitSichern = 0; sichern(); }
  zeichne(ms / 1000); anzeige(); zeichneInnen();
  requestAnimationFrame(bild);
}
addEventListener("resize", groesse);
addEventListener("pagehide", sichern);
document.addEventListener("visibilitychange", () => { if (document.hidden) sichern(); });
const bekannt = laden();
groesse(); anzeige();
if (!bekannt) $("info").showModal();
requestAnimationFrame(bild);
