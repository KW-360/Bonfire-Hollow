"use strict";
let alt = 0, seitSichern = 0, kartenUhr = 1;
const haelt = () => ["info","held","power","modus","ende"].some(id => document.getElementById(id).open);
/* ---------- Bedienung ---------- */
const $ = id => document.getElementById(id);
let meldungWeg;
function melde(text) {
  $("meldung").textContent = text; $("meldung").style.opacity = 1;
  clearTimeout(meldungWeg); meldungWeg = setTimeout(() => $("meldung").style.opacity = 0, 2800);
}

const setze$ = (id, html) => { const e = $(id); if (e.dataset.html !== html) { e.dataset.html = html; e.innerHTML = html; } };
const knopf = (text, tun, klasse = "") => { const b = document.createElement("button"); b.innerHTML = text; b.className = klasse; b.onclick = tun; return b; };
const preis = k => [k.holz && k.holz + " 🪵", k.essen && k.essen + " 🍞", k.stein && k.stein + " 🪨", k.gold && k.gold + " 🪙", k.xp && k.xp + " ⭐", ...Object.keys(MAT).map(m => k[m] && k[m] + " " + MAT[m][1])].filter(Boolean).join(" · ");

/* ---------- Baumenü und Platzieren ---------- */
const GRUPPEN = {Wohnen:["huette","herrenhaus","weg","garten","brunnen","latrine"], Nahrung:["kornspeicher","beet","fischerhuette","jagdhuette","stall","muehle","baeckerei","imkerei","winzer"], Rohstoffe:["holzlager","erzlager","holzhain","steinmine","goldmine","steinmetz"], Industrie:["saegewerk","gerberei","koehlerei","eisenmine","ziegelei","weberei","kristallmine","manaquelle","stahlwerk","zahnradwerk","reaktor","chipfabrik","plasmawerk"], Handwerk:["lager","werkbank","schmiede","toepferei","schneiderei"], Völker:["elfenhain","zwergenhalle"], Wunder:["steinkreis","halle","weltenbaum","uhrwerk","sternentor"], Stadt:["taverne","markt","kirche","heiler","schule","denkmal","badehaus","bibliothek","rathaus","kathedrale"], Kampf:["stachel","oelfass","mine","wachhaus","kaserne","palisade","mauer","tor","wachturm","feuerschale","magierturm","leuchtfeuer"]};
const REITERBILD = {Wohnen:"🏠", Nahrung:"🍞", Rohstoffe:"🪵", Handwerk:"🔨", Industrie:"🏭", Stadt:"🏛️", Völker:"🧝", Wunder:"🌟", Kampf:"⚔️"};
let reiter = "Wohnen", plan = null;
for (const name of Object.keys(GRUPPEN)) { const e = knopf(`${REITERBILD[name]} ${name}`, () => { reiter = name; zeigeKarten(); anzeige(); }); e.dataset.g = name; $("reiter").append(e); }
const imMenue = () => GRUPPEN[reiter].filter(k => (AB[k] || 0) < EPOCHEN.length);   // spätere Zeitalter erst, wenn es sie gibt
function zeigeKarten() {
  [...$("reiter").children].forEach(b => b.classList.toggle("an", b.dataset.g === reiter));
  $("karten").replaceChildren(...imMenue().map(k => {
    const b = BAUTEN[k], e = knopf(`<span>${gesperrt(k) ? "🔒" : b.bild}</span>${b.name}<small>${gesperrt(k) ? EPOCHEN[AB[k]].name : preis(b)}</small>`, () => waehleBau(k));
    e.id = "b-" + k; return e;
  }));
}
function schliesseBlaetter() { $("haus").hidden = true; hausDing = null; }
// Darf hier ein Stumpf oder Reisig weggeräumt werden?
const raeumbar = d => !!d && (d.art === "stumpf" || d.art === "reisig" || d.art === "grab");
const nahWasser = (x, y) => S.dinge.some(d => d.art === "wasser" && Math.hypot(d.x - x, d.y - y) <= 3.6);
// Passt das Gebäude mit seiner Grundfläche hierhin?
let frei = (x, y, art) => minenOrt(x, y, art) && felder(x, y, BAUTEN[art].g).every(([a, b]) => (art !== "fischerhuette" || nahWasser(x, y)) && a >= 0 && b >= 0 && a < N && b < N && amRand(a, b) && (!belegt(a, b) || raeumbar(dingBei(a, b))) && !gebauterWeg(a, b) && !(BAUTEN[art].g > 1 && Math.hypot(a - MITTE, b - MITTE) < 2.2));
const kann = k => reicht(BAUTEN[k]);
function warumNicht() {
  const b = BAUTEN[wahl], {x, y} = plan;
  if (!S.start && !kann(wahl)) return "Dafür fehlt noch Material: " + preis(b);
  if (felder(x, y, b.g).some(([a, c]) => !amRand(a, c))) return "Dort ist es zu dunkel.";
  if (!minenOrt(x, y, wahl)) return wahl === "steinmine" ? "Die Steinmine muss neben Felsen stehen." : "Die Goldmine muss neben Gold stehen.";
  if (wahl === "fischerhuette" && !nahWasser(x, y)) return "Die Fischerhütte muss direkt ans Wasser.";
  return frei(x, y, wahl) ? "" : "Da ist nicht genug Platz.";
}
function waehleBau(k) {
  if (gesperrt(k)) return melde(`${BAUTEN[k].name} gibt es ab der ${EPOCHEN[AB[k]].name}. Tippe auf das Lagerfeuer.`);
  if (EINZIGARTIG.includes(k) && S.dinge.some(d => d.art === k || d.was === k)) return melde(`${BAUTEN[k].name} gibt es nur einmal.`);
  if (sofort(k)) {
    const [x, y] = welt(W / 2, H / 2 - 60).map(Math.round); wahl = k; plan = {x, y, x2:x, y2:y};
    melde(istMauer(k) ? "Tippe auf den Anfang und ziehe die Mauer. ✓ baut, ✕ beendet." : "Tippe auf die Stelle, dann ✓."); return anzeige();
  }
  if (!reicht(BAUTEN[k])) return melde(`${BAUTEN[k].name} (${BAUTEN[k].hilfe}): dafür fehlt noch ${preis(BAUTEN[k])}.`);
  wahl = k;
  // Vorschlag: die freie Stelle, die der Bildmitte am nächsten liegt.
  const [mx, my] = welt(W / 2, H / 2).map(Math.round);
  plan = {x:mx, y:my};
  suche: for (let r = 0; r < 12; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && frei(mx + dx, my + dy, k)) { plan = {x:mx + dx, y:my + dy}; break suche; }
  melde("Schiebe das Gebäude an seinen Platz und tippe auf ✓.");
  anzeige();
}
function brichAb() { wahl = null; plan = null; }
function setzeAuf(px, py) { if (sofort(wahl)) { const [x, y] = welt(px, py).map(Math.round); plan = {x, y, x2:x, y2:y}; return; } const [wx, wy] = welt(px, py), o = (BAUTEN[wahl].g - 1) / 2; plan = {x:Math.round(wx - o), y:Math.round(wy - o)}; }
const planMitte = () => { const o = (BAUTEN[wahl].g - 1) / 2; return schirm(plan.x + o, plan.y + o); };

// Jemand soll sich um die neue Baustelle kümmern: am liebsten wer nichts zu tun hat.
function holeBauer(x, y) {
  const kandidaten = S.leute.filter(l => l.beruf !== "wache" && !(l.tun?.befehl && l.tun.art === "bauen"));
  kandidaten.sort((a, b) => !!a.beruf - !!b.beruf || weit(a, x, y) - weit(b, x, y));
  const l = kandidaten[0]; if (l) { l.tun = auftrag("bauen", x, y, true); l.pause = 0; l.traegt = false; }
}
function baue() {
  const grund = warumNicht();
  if (grund) return melde(grund);
  const b = BAUTEN[wahl], {x, y} = plan, stellen = felder(x, y, b.g);
  for (const [a, c] of stellen) { const d = dingBei(a, c); if (raeumbar(d)) { if (d.art === "reisig") S.holz += d.menge; nimm(d); } }
  const neu = {art:"bau", was:wahl, x, y, ruhe:0, fort:0, material:false, ...(wahl === "huette" && {stil:Math.floor(Math.random() * 6)})};
  if (wahl !== "beet" && sperrtEin(neu)) return melde("Dort würdest du jemandem den Weg versperren.");
  zahle(b); lege(neu); ton("bau");
  for (const [a, c] of stellen) delete S.pfad[nr(a, c)];
  holeBauer(x, y);
  brichAb(); anzeige(); sichern();
}
$("s-ja").onclick = () => S.start ? startJa() : sofort(wahl) ? baueMauer() : baue();
$("s-nein").onclick = () => { brichAb(); anzeige(); };

// Vorschau des Gebäudes auf dem Feld
function maleVorschau() {
  if (S.start === "ort") return;
  if (!wahl || !plan) { $("setzen").hidden = true; setze$("s-preis", ""); return; }
  if (sofort(wahl)) return maleMauerPlan();
  setze$("s-preis", "");
  $("s-nein").hidden = !!S.start;
  const b = BAUTEN[wahl], gut = !warumNicht(), z = kam.z;
  g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (const [a, c] of felder(plan.x, plan.y, b.g)) { const [u, v] = schirm(a, c); poly(gut ? "#8cff7a70" : "#ff5a4a80", [u, v - HH * z], [u + HB * z, v], [u, v + HH * z], [u - HB * z, v]); linie("#ffffffaa", 1.5, [u, v - HH * z], [u + HB * z, v], [u, v + HH * z], [u - HB * z, v], [u, v - HH * z]); }
  const [u, v] = planMitte();
  g.globalAlpha = .75; g.translate(u, v); g.scale(z, z); setze(wahl === "huette" ? HAUS[1].bild + "_0" : wahl, 0, 0);
  g.restore();
  $("setzen").hidden = false;
  $("setzen").style.left = Math.max(80, Math.min(W - 80, u)) + "px"; $("setzen").style.top = Math.max(120, Math.min(H - 90, v + (b.g * HH + 14) * z)) + "px";
  $("s-ja").disabled = !gut;
}

/* ---------- Gebäude und Feuer antippen ---------- */
let hausDing = null;
const TEXTE = {huette:"Hier schlafen deine Leute.", lager:"Hier verbesserst du Werkzeuge.", wachhaus:"Wachen beschützen euch nachts.", muehle:"Mahlt Weizen. Mit einer Bäckerei wird Brot daraus.", baeckerei:"Backt Brot. Braucht dazu die Mühle.", fischerhuette:"Nahrungssammler angeln hier.", jagdhuette:"Nahrungssammler gehen von selbst auf die Jagd.", brunnen:"Frisches Wasser.", holzhain:"Holzsammler ernten hier. Die Bäume wachsen nach.", steinmine:"Steinsammler fördern hier ohne Ende.", goldmine:"Goldsammler fördern hier ohne Ende.", latrine:"Wer muss, geht hierher statt ins Gebüsch.", werkbank:"Mit einem Arbeiter sammeln alle schneller.", wachturm:"Der Schütze hier schießt auf alles, was nahe kommt.", palisade:"Hält Monster auf, bis sie durchbrechen.", mauer:"Starker Schutz gegen Monster.", tor:"Deine Leute gehen durch, Monster nicht.", feuerschale:"Licht an der Mauer. Verbrennt, was zu nahe kommt."};
function oeffneHaus(d) { schliesseBlaetter(); hausDing = d; $("haus").hidden = false; zeigeHaus(); }
$("h-zu").onclick = () => { schliesseBlaetter(); };
function wacheEinteilen(richtung) {
  if (richtung > 0 && S.leute.filter(l => l.beruf === "wache").length >= wachPlaetze()) return melde("Alle Wachplätze sind besetzt. Baue noch ein Wachhaus.");
  const passend = S.leute.filter(l => !istKind(l)).filter(l => richtung > 0 ? l.beruf !== "wache" : l.beruf === "wache");
  passend.sort((a, b) => !!a.beruf - !!b.beruf);
  const l = passend[0]; if (!l) return melde("Niemand da.");
  l.stelle = null; l.beruf = richtung > 0 ? "wache" : null; l.tun = null; l.pause = 0; l.traegt = false; l.ort = null;
  melde(richtung > 0 ? l.name + " hält jetzt Wache." : l.name + " ist wieder frei.");
}
function hausKnoepfe(d) {
  if (typeof d === "object" && d.art === "markt") return [...tauschKnoepfe(), ...hausKnoepfeSonst(d)];
  return hausKnoepfeSonst(d);
}
function hausKnoepfeSonst(d) {
  if (typeof d === "object" && SELTENES[d.art]) return postenKnoepfe(d);
  if (d === "haendler") return haendlerKnoepfe();
  const liste = [];
  const abriss = () => ({id:"h-weg", text:abrissWahl === d ? "❗ Wirklich abreißen?<small>noch einmal tippen</small>" : `🗑️ Abreißen<small>${preis(abrissWert(d)) || "Platz frei"}</small>`, klasse:"weg", tun:() => reisseAb(d)});
  if (MAUERLEBEN[d.art]) return [{text:"🔨 Sofort abreißen<small>Platz wieder frei</small>", tun:() => { nimm(d); schliesseBlaetter(); sichern(); }}];
  if (PLATZ[d.art]) {
    const n = arbeiter(d).length;
    liste.push({id:"h-rein", text:`👤 Arbeiter einsetzen<small>${n} von ${PLATZ[d.art]}</small>`, klasse:"gut", aus:n >= PLATZ[d.art], tun:() => stelleArbeiter(d, 1)});
    if (n) liste.push({text:`➖ Abziehen<small>${arbeiter(d).map(l => l.name).join(", ")}</small>`, tun:() => stelleArbeiter(d, -1)});
  }
  if (d === "feuer") {
    liste.push({id:"h-lodern", text:`🔥 Auflodern<small>15 🪵 · stößt Monster zurück</small>`, klasse:"gut", aus:S.holz < 15 || uhr < loderBis, tun:auflodern});
    const n = FEUER[S.stufe + 1], zeit = epochenKnopf(); if (zeit) liste.push(zeit);
    if (S.ausbau) liste.push({text:`🔥 Wird ausgebaut<small>${Math.floor(100 * S.ausbau.fort / dauer(S.ausbau))} %</small>`, aus:true});
    else if (n) liste.push({id:"h-feuer", text:`🔥 Feuer vergrößern<small>${preis(n)} · mehr Licht</small>`, aus:!reicht(n), tun:() => { zahle(n); S.ausbau = {fort:0, material:false}; holeBauer(MITTE, MITTE); sichern(); }});
    for (const [k, u] of Object.entries(UPGRADES)) if (u.ort === "feuer") { const stufe = stufeVon(k), p = upPreis(k); liste.push({text:stufe >= u.max ? `${u.bild} ${u.name}<small>höchste Stufe</small>` : `${u.bild} ${u.name} ${stufe + 1}<small>${preis(p)} · ${u.hilfe}</small>`, aus:stufe >= u.max || !reicht(p), tun:() => kaufe(k)}); }
    if (S.stufe >= 3) liste.push({text:`✨ Weiterziehen<small>neu beginnen · +${funkenJetzt()} Funken</small>`, tun:weiterziehen});
    return liste;
  }
  if (STUFENBAR(d)) { const n = stufe_(d), k = stufenPreis(d); liste.push({id:"h-stufe", text:n >= 5 ? "★ Höchste Stufe<small>Stufe V</small>" : `⬆️ Stufe ${stufenName[n + 1]}<small>${preis(k)} · liefert mehr</small>`, klasse:"gut", aus:n >= 5 || !reicht(k), tun:() => stufeHoch(d)}); }
  if (d.art === "huette" && HAUS[d.stufe + 1]) { const n = HAUS[d.stufe + 1]; liste.push({text:`⬆️ Ausbauen: ${n.name}<small>${preis(n)} · ${n.betten} Betten</small>`, aus:!reicht(n), tun:() => { if (hausAusbauen(d)) { holeBauer(d.x, d.y); schliesseBlaetter(); sichern(); } }}); }
  if (d.art === "huette") {
    const k = ausbildKosten(), voll = S.leute.length + wartende() >= betten(), n = (d.warten || 0);
    liste.unshift({id:"h-neu", text:`🧑 Neuer Bewohner<small>${n ? `${n} unterwegs · ${Math.floor(100 * (d.lernt || 0) / ausbildZeit())} %` : voll ? "kein Bett frei" : preis(k)}</small>`, klasse:"gut", aus:voll || n >= 20 || !reicht(k), tun:() => ausbilden(d)});
  }
  for (const [k, u] of Object.entries(UPGRADES)) if (u.ort === d.art && !u.reiter) {
    const stufe = stufeVon(k), n = upPreis(k);
    liste.push({id:"h-" + k, text:stufe >= u.max ? `${u.bild} ${u.name} ${stufe}<small>höchste Stufe</small>` : `${u.bild} ${u.name} ${stufe + 1}<small>${preis(n)} · ${u.hilfe}</small>`, aus:stufe >= u.max || !reicht(n), tun:() => kaufe(k)});
  }
  if (d.art === "wachhaus" || d.art === "kaserne") {
    const n = S.leute.filter(l => l.beruf === "wache").length;
    liste.push({id:"h-wache", text:`🛡️ Wache einteilen<small>${n} von ${wachPlaetze()} · ⭐ ${S.xp}</small>`, aus:n >= wachPlaetze(), tun:() => wacheEinteilen(1)});
    const schuetzen = S.leute.filter(l => l.beruf === "wache" && l.bogen).length, kosten = {holz:20, gold:10};
    const kandidat = S.leute.find(l => l.beruf === "wache" && !l.bogen) || (n < wachPlaetze() && (S.leute.find(l => !l.beruf && !istKind(l)) || S.leute.find(l => l.beruf !== "wache" && !istKind(l))));
    liste.push({id:"h-bogen", text:`🏹 Bogenschütze<small>${preis(kosten)} · ${schuetzen} im Dienst</small>`, aus:!kandidat || !reicht(kosten), tun:() => { zahle(kosten); Object.assign(kandidat, {stelle:null, beruf:"wache", bogen:true, tun:null, pause:0, last:null, traegt:false, ort:null}); melde(kandidat.name + " schießt jetzt mit dem Bogen."); sichern(); }});
    if (n) liste.push({id:"h-alle", text:"⚔️ Wachen wählen<small>zum Losschicken</small>", tun:() => { schliesseBlaetter(); gewaehlte = S.leute.filter(l => l.beruf === "wache"); gewaehlt = gewaehlte[0] || null; $("auswahl").hidden = !gewaehlt; }});
    if (n) liste.push({text:"Wache entlassen<small>wird wieder frei</small>", tun:() => wacheEinteilen(-1)});
  }
  if (d.art !== "brunnen" && d.art !== "leuchtfeuer" && !SPEICHER[d.art] && PLAETZE[innenName(d)]) liste.push({text:"👀 Hineinschauen<small>wer ist drin?</small>", tun:() => { schliesseBlaetter(); oeffne(d); }});
  if (d.art === "huette") liste.splice(1, 0, {id:"h-neu5", text:`👨‍👩‍👧‍👦 Fünf auf einmal<small>${preis({essen:5 * ausbildKosten().essen})}</small>`, aus:S.leute.length + wartende() >= betten() || !reicht(ausbildKosten()), tun:() => { for (let i = 0; i < 5; i++) ausbilden(d); }});
  if (GEBAEUDE.includes(d.art) && !ORTE.includes(d.art) || d.art === "bau") liste.push(abriss());
  return liste;
}
function zeigeHaus() {
  const d = hausDing; if (!d) return;
  $("h-name").textContent = d === "haendler" ? "🛒 Fahrender Händler" : d === "feuer" ? `🔥 Lagerfeuer · Stufe ${S.stufe}` : d.art === "bau" ? `🚧 Baustelle: ${BAUTEN[d.was].name}` : d.art === "huette" ? `🏠 ${HAUS[d.stufe].name}` : `${BAUTEN[d.art].bild} ${BAUTEN[d.art].name}${d.lv > 1 ? " " + stufenName[d.lv] : ""}`;
  $("h-text").textContent = TEXTE_STADT[d.art] ? TEXTE_STADT[d.art] + (WERKE[d.art] ? ` ${preis(WERKE[d.art][7]) || "Nichts"} ➜ ${preis(WERKE[d.art][8])}` + (d.stockt ? ` · Es fehlt ${MAT[d.stockt]?.[0] || d.stockt}!` : "") : "") : d === "haendler" ? "„Gute Ware, faire Preise.“ Er bleibt nicht lange." : d === "feuer" ? `${EPOCHEN[epoche()].name}. Je größer das Feuer, desto mehr Land liegt im Licht.` + (S.schaetze?.length ? " Schätze: " + S.schaetze.map(k => SCHAETZE[k]).join(" · ") : "") : d.art === "stall" ? stallText(d) : SPEICHER[d.art] ? `${Math.floor(fuellung(d))} gelagert, unbegrenzt Platz. Sobald hier etwas liegt, tippe darauf zum Einsammeln.` : TEXTE[d.art] || "";
  const liste = hausKnoepfe(d), schluessel = JSON.stringify([d === "haendler" ? "h" : d === "feuer" ? "f" : d.x + "," + d.y, liste.map(k => [k.text, !!k.aus])]);
  if ($("h-knoepfe").dataset.stand === schluessel) return;
  $("h-knoepfe").dataset.stand = schluessel;
  $("h-knoepfe").replaceChildren(...liste.map(k => { const e = knopf(k.text, () => { k.tun?.(); anzeige(); }, k.klasse || ""); e.disabled = !!k.aus; if (k.id) e.id = k.id; return e; }));
}

const TUN = {trinken:"trinkt", erkunden:"erkundet", hoehle:"erforscht eine Höhle", essen:"isst", schlafen:"schläft", bauen:"baut", bringen:"bringt Vorräte weg", gehen:"wartet auf deinem Posten", sammeln:"sammelt", klo:"muss mal", werkeln:"werkelt", wachen:"hält Wache", anzuenden:"trägt die Flamme", fackel:"holt eine neue Fackel", nacht:"genießt den Abend", jagen:"jagt"};
// Antippen nimmt jemanden zur Gruppe dazu oder wieder heraus.
function waehle(l) {
  if (!l) gewaehlte = [];
  else if (mehrere) gewaehlte = gewaehlte.includes(l) ? gewaehlte.filter(o => o !== l) : [...gewaehlte, l];
  else gewaehlte = gewaehlte.length === 1 && gewaehlte[0] === l ? [] : [l];
  if (!gewaehlte.length) mehrere = false;
  gewaehlt = gewaehlte[0] || null; $("auswahl").hidden = !gewaehlt;
  if (gewaehlt) { schliesseBlaetter(); brichAb(); zeigeAuswahl(); }
}
let mehrere = false;
for (const b of $("a-sammeln").children) b.onclick = () => sammleLos(b.dataset.beruf);
$("a-mehr").onclick = () => { mehrere = !mehrere; anzeige(); if (mehrere) melde("Tippe weitere Bewohner an."); };
const SAMMELT = {holz:"Holz", essen:"Nahrung", stein:"Stein", gold:"Gold", wache:"Wache"};
function zeigeAuswahl() {
  const l = gewaehlt; if (!l) return;
  const viele = gewaehlte.length > 1;
  let was = l.tun ? TUN[l.tun.art] : l.beruf ? "sucht Arbeit" : "wärmt sich am Feuer";
  if (l.tun && !l.tun.da && !["bringen","gehen","nacht","erkunden"].includes(l.tun.art)) was = "ist unterwegs: " + was;
  if (l.tun?.voll) was = "wartet: Lager voll";
  $("a-mehr").classList.toggle("an", mehrere);
  $("a-name").textContent = viele ? gewaehlte.length + " Bewohner" : istHeld(l) ? `⭐ ${l.name} · ${KLASSEN[S.held.klasse].name} · Stufe ${heldStufe()}` : `${l.name} · ${istKind(l) ? "Kind" : Math.floor(l.jahre ?? 25) + " Jahre"} · ${l.typ}`;
  $("a-tun").textContent = viele ? gewaehlte.map(o => o.name).join(", ") : (l.beruf ? SAMMELT[l.beruf] + ": " : "") + was + (l.last ? ` · trägt ${l.menge || ""}` : "");
  $("a-balken").style.display = viele ? "none" : "";
  for (const b of $("a-sammeln").children) b.classList.toggle("an", gewaehlte.every(o => o.beruf === b.dataset.beruf));
  $("a-leben").style.width = 100 * (l.leben ?? maxLeben(l)) / maxLeben(l) + "%";
  for (const k of ["hunger","durst","wach"]) { const w = l[k] ?? 100, b = $("a-" + k); b.style.width = w + "%"; b.style.background = w < 30 ? "#e0553d" : "#8fc25a"; }
}

function anzeige() {
  for (const k of ["holz","essen","stein","gold"]) {
    $(k).textContent = Math.floor(S[k]);
    setze$("w-" + k, "👤" + S.leute.filter(l => l.beruf === k).length);
  }
  const habe = Object.keys(MAT).filter(k => matHat(k) > 0 || MAT[k][2] <= epoche());
  $("mat").hidden = !(anzahl("saegewerk") || habe.some(k => matHat(k) > 0) || epoche());
  setze$("mat", habe.filter(k => matHat(k) > 0).slice(-3).map(k => `${MAT[k][1]} ${Math.floor(matHat(k))}`).join(" &nbsp; ") + " ➕");
  $("leute").textContent = `${S.leute.length}/${betten()}`; $("glut").textContent = Math.round(Math.min(100, S.glut)) + " %";
  const ohne = freie().length, offen = !!gewaehlt || !$("haus").hidden;
  zeigeMenue();
  $("einteilen").hidden = !!(S.start || offen || wahl || menue);
  setze$("frei", `💤<small>${ohne} frei</small>`); $("frei").hidden = !ohne || offen;
  const z = (S.zeit || 0) % 290, rest = Math.max(0, Math.ceil(150 - z)), tag = Math.floor((S.zeit || 0) / 290) + 1;
  const w = welle(), rest_ = Math.max(0, Math.ceil(w.in));
  setze$("uhr", w.aktiv ? `🌙 ${w.aktiv.boss ? "Bosswelle " + w.aktiv.boss : "Nacht " + w.nr} <small>${w.aktiv.rest + MONSTER.filter(m => !m.raub).length} Gegner</small>` : `☀️ Tag ${w.nr + 1} <small>Nacht in ${Math.floor(rest_ / 60)}:${String(rest_ % 60).padStart(2, "0")}</small>`);
  if (!$("baumenue").hidden) for (const k of imMenue()) if ($("b-" + k)) $("b-" + k).style.opacity = kann(k) ? 1 : .5;
  zeigeAuswahl(); zeigeHaus(); zeigeAufgabe();
}

const zumLager = () => { [kam.x, kam.y] = iso(MITTE, MITTE); $("meldung").style.opacity = 0; };

/* ---------- Übersichtskarte ---------- */
const karte = $("karte"), kg = karte.getContext("2d");
const KARTENFARBE = {baum:"#1f4a1c", apfel:"#c9473c", busch:"#d94a6a", fels:"#c9c9c4", gold:"#ffd23f", wasser:"#4f9ed0"};
const K = 400 / (2 * N), kp = (x, y) => [200 + (x - y) * K, (x + y) * K / 2 + 2];
function maleKarte() {
  const punkt = (x, y, farbe, s) => { const [u, v] = kp(x, y); kg.fillStyle = farbe; kg.fillRect(u - s / 2, v - s / 2, s, s); };
  kg.clearRect(0, 0, 400, 204);
  const nebelDrauf = () => { if (!gesehen) return; kg.save(); kg.transform(K, K / 2, -K, K / 2, 200, 2); kg.drawImage(nebelBild, -RAND, -RAND); kg.restore(); };
  kg.beginPath(); for (const p of [[0,0],[N,0],[N,N],[0,N]]) kg.lineTo(...kp(...p)); kg.closePath(); kg.fillStyle = "#3f5c26"; kg.fill();
  kg.fillStyle = "#86b24e"; for (const [x, y, r] of [[MITTE, MITTE, radius()], ...LEUCHTEN.map(d => [d.x, d.y, 6])]) { const [u, v] = kp(x, y); kg.beginPath(); kg.ellipse(u, v, r * K * 1.41, r * K * .71, 0, 0, 7); kg.fill(); }
  for (const d of S.dinge) if (MAUERLEBEN[d.art]) punkt(d.x, d.y, "#d8d2c0", 3);
  for (const d of S.dinge) if (KARTENFARBE[d.art]) punkt(d.x, d.y, KARTENFARBE[d.art], 3); else if (GEBAEUDE.includes(d.art) || d.art === "bau") punkt(d.x, d.y, "#e8743a", 6);
  for (const d of S.dinge) if (d.art === "nest" || d.art === "dorf") punkt(d.x, d.y, d.leer ? "#666" : d.art === "nest" ? "#ff5ad0" : "#ffe27a", 9);
  punkt(MITTE, MITTE, "#ffb020", 8);
  for (const l of S.leute) punkt(l.x, l.y, "#fff", 4);
  for (const d of S.dinge) if (d.art === "ruine") punkt(d.x, d.y, d.leer ? "#8a8a8a" : "#c06bff", 9);
  for (const d of S.dinge) if (d.art === "hoehle") punkt(d.x, d.y, d.leer ? "#666" : "#000", 9);
  for (const m of MONSTER) punkt(m.x, m.y, "#ff2a2a", 6);
  // Unbekanntes bleibt auch auf der Karte dunkel.
  kg.save(); kg.beginPath(); for (const p of [[0,0],[N,0],[N,N],[0,N]]) kg.lineTo(...kp(...p)); kg.closePath(); kg.clip(); nebelDrauf(); kg.restore();
  const ecken = [[0,0],[W,0],[W,H],[0,H]].map(([a, b]) => kp(...welt(a, b)));
  kg.strokeStyle = "#fff"; kg.lineWidth = 2; kg.beginPath(); for (const p of ecken) kg.lineTo(...p); kg.closePath(); kg.stroke();
}
function springe(e) {
  const r = karte.getBoundingClientRect(), u = (e.clientX - r.left) / r.width * 400, v = (e.clientY - r.top) / r.height * 204;
  const a = (u - 200) / K, b = (v - 2) * 2 / K; [kam.x, kam.y] = iso((a + b) / 2, (b - a) / 2); klemme();
}
karte.onpointerdown = e => { karte.setPointerCapture(e.pointerId); springe(e); };
karte.onpointermove = e => { if (e.buttons) springe(e); };

// Befehl an alle Gewählten: je nachdem, worauf getippt wird.
function befiehl(x, y) {
  let d = dingBei(x, y);
  if (d && (GEBAEUDE.includes(d.art) || d.art === "bau")) { x = d.x; y = d.y; }
  if (!erkundet(x, y)) {
    const los = gewaehlte.filter(l => l.beruf === "wache");
    if (!los.length) return melde("Ins Unbekannte trauen sich nur Wachen.");
    for (const l of los) { l.tun = auftrag("erkunden", x, y, true); l.pause = 0; l.traegt = false; }
    melde(`🧭 ${los.length > 1 ? los.length + " Wachen erkunden" : los[0].name + " erkundet"} das Unbekannte.`); waehle(null); return anzeige();
  }
  const feuer = Math.hypot(x - MITTE, y - MITTE) < 1;
  const nurWachen = gewaehlte.every(l => l.beruf === "wache") && !d;
  if (!nurWachen && !amRand(x, y)) return melde("Dorthin traut sich niemand. Baue erst ein Leuchtfeuer in die Nähe.");
  let text = "";
  if (gewaehlte.every(istKind)) return melde("Kinder arbeiten noch nicht.");
  for (const l of gewaehlte.filter(l => !istKind(l))) {
    let a;
    if (PLATZ[d?.art]) { if (stelleEin(l, d)) text = "arbeitet jetzt hier"; continue; }
    l.stelle = null;
    if (feuer && S.ausbau) { a = auftrag("bauen", MITTE, MITTE, true); text = "baut das Feuer aus"; }
    else if (d?.art === "bau") { a = auftrag("bauen", x, y, true); text = "geht bauen"; }
    else if (istErntbar(d)) { l.beruf = ART_VON[d.art]; l.ort = [x, y]; l.ohne = false; a = auftrag("sammeln", x, y, true); text = "sammelt " + BERUFE[l.beruf].name; }
    else if (d?.art === "leuchtfeuer" && !d.an) { l.beruf = l.beruf === "wache" ? "wache" : null; a = auftrag("anzuenden", x, y, true); text = "trägt die Flamme hin"; }
    else if (d?.art === "wasser" || d?.art === "brunnen") { a = auftrag("trinken", x, y, true); text = "geht trinken"; }
    else if (d?.art === "huette") { a = auftrag("schlafen", x, y, true); text = "geht schlafen"; }
    else if (d?.art === "latrine") { a = auftrag("klo", x, y, true); text = "geht zur Latrine"; }
    else if (d?.art === "wachhaus") {
      if (l.beruf !== "wache" && S.leute.filter(o => o.beruf === "wache").length >= wachPlaetze()) { melde("Alle Wachplätze sind besetzt."); continue; }
      l.beruf = "wache"; l.tun = null; l.pause = 0; text = "ist jetzt Wache"; continue;
    }
    else if (feuer && S.essen >= 3 && l.hunger < 80) { a = auftrag("essen", MITTE, MITTE, true); text = "geht essen"; }
    else if (begehbar(x, y)) { a = auftrag("gehen", x, y, true); text = "geht dorthin"; }
    else return melde("Da kommt niemand hin.");
    l.tun = a; l.pause = 0; l.traegt = false;
  }
  if (text) { melde(`${gewaehlte.length > 1 ? gewaehlte.length + " Bewohner:" : gewaehlte[0].name} ${text}.`); waehle(null); }
  anzeige();
}

// Wer dem Finger am nächsten ist, wird gewählt.
function anPunkt(px, py) {
  let wer = null, nah = Math.max(40, 34 * kam.z);
  for (const l of S.leute) { if (drinnen(l)) continue; const [a, b] = schirm(l.x, l.y), e = Math.hypot(a - px, b - 18 * kam.z - py); if (e < nah) { nah = e; wer = l; } }
  return wer;
}
function tippe(px, py) {
  const [wx, wy] = welt(px, py);
  if (S.start) { startTippe(px, py); return; }
  if (armeeBefehl) { armeeNach(Math.round(wx), Math.round(wy)); return anzeige(); }
  if (wahl) { setzeAuf(px, py); return anzeige(); }
  const blase = blaseBei(px, py);
  if (blase) { leere(blase); return anzeige(); }
  const l = anPunkt(px, py), feind = feindBei(px, py);
  if (feind && (gewaehlt || !l)) return schickeAngriff(feind);
  if (!l && haendlerBei(px, py)) { waehle(null); oeffneHaus("haendler"); return anzeige(); }
  const unbekannt = !erkundet(...welt(px, py));
  const hoehle = !unbekannt && hoehleBei(px, py);
  if (hoehle && !l) return tippeHoehle(hoehle);
  const ruine = !unbekannt && ruineBei(px, py);
  if (ruine && !l) return tippeRuine(ruine);
  if (l) { waehle(l); return anzeige(); }
  if (!gewaehlt && soldatBei(px, py)) { menue = "armee"; schliesseBlaetter(); return anzeige(); }
  const tier = tierBei(px, py);
  if (tier) { schickeJagen(tier); waehle(null); return anzeige(); }
  const haus = gebaeudeBei(px, py);
  if (haus && SPEICHER[haus.art]) { if (!leere(haus)) { waehle(null); oeffneHaus(haus); } return anzeige(); }
  const ziel = !unbekannt && dingBei(...welt(px, py + 30 * kam.z).map(Math.round));
  if (ziel?.art === "nest" && !ziel.leer && gewaehlt) { const f = S.feinde.find(f => f.nest === ziel.x * 1000 + ziel.y); if (f) return schickeAngriff(f); }
  if (ziel?.art === "dorf") return melde(ziel.leer ? "Hier ist niemand mehr." : "Ein verlassenes Dorf. Schicke eine Wache hin.");
  const selten = !gewaehlt && !unbekannt && (SELTENES[ziel?.art] ? ziel : SELTENES[dingBei(Math.round(wx), Math.round(wy))?.art] && dingBei(Math.round(wx), Math.round(wy)));
  if (selten) { oeffneHaus(selten); return anzeige(); }
  const wand = !gewaehlt && dingBei(Math.round(wx), Math.round(wy));
  if (wand && (MAUERLEBEN[wand.art] || wand.art === "bau")) { oeffneHaus(wand); return anzeige(); }
  if (!gewaehlt && menue) { menue = null; return anzeige(); }
  if (!gewaehlt) {
    const [fx, fy] = schirm(MITTE, MITTE);
    if (Math.hypot(px - fx, py - fy + 24 * kam.z) < 46 * kam.z) oeffneHaus("feuer");
    else if (haus) oeffneHaus(haus); else schliesseBlaetter();
    return anzeige();
  }
  // Bäume und Häuser ragen nach oben: notfalls auch die Kachel darunter prüfen.
  let x = Math.round(wx), y = Math.round(wy);
  if (!dingBei(x, y)) { const [ux, uy] = welt(px, py + 44 * kam.z).map(Math.round); const u = dingBei(ux, uy); if (u && ["baum","bau","gold","apfel",...GEBAEUDE].includes(u.art)) { x = ux; y = uy; } }
  befiehl(x, y);
}
$("a-zu").onclick = () => waehle(null);
$("a-frei").onclick = () => { for (const l of gewaehlte) { l.stelle = null; l.beruf = null; l.tun = null; l.traegt = false; l.pause = 0; l.ort = null; } melde("Wieder frei."); waehle(null); anzeige(); };
const freie = () => S.leute.filter(l => !l.beruf && !l.stelle && !istKind(l) && !(l.tun?.art === "bauen"));
function waehleFreie() {
  brichAb(); schliesseBlaetter(); gewaehlte = freie(); mehrere = false; gewaehlt = gewaehlte[0] || null; $("auswahl").hidden = !gewaehlt;
  if (gewaehlt) { [kam.x, kam.y] = iso(gewaehlt.x, gewaehlt.y); klemme(); } else melde("Gerade ist niemand frei.");
  anzeige();
}
$("a-alle").onclick = $("frei").onclick = waehleFreie;
$("a-heim").onclick = () => { for (const l of gewaehlte) { l.tun = auftrag("gehen", MITTE + Math.round(Math.random() * 4 - 2), MITTE + 2, true); l.pause = 0; l.traegt = false; } melde("Alle zurück ans Feuer."); waehle(null); };

const finger = new Map();
let gezogen = 0, zieht = false;
const zoome = (f, px, py) => {
  const z = Math.min(2, Math.max(.4, kam.z * f));
  kam.x += (px - W/2) * (1/kam.z - 1/z); kam.y += (py - H/2) * (1/kam.z - 1/z); kam.z = z;
};
const klemme = () => { const [x, y] = gitter(kam.x, kam.y).map(v => Math.min(N - 11, Math.max(10, v))); [kam.x, kam.y] = iso(x, y); };
let zieheMauer = false;
canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); if (!finger.size) { gezogen = 0; zieheMauer = !S.start && !!wahl && istMauer(wahl); if (zieheMauer) { const [x, y] = welt(e.clientX, e.clientY).map(Math.round); plan = plan?.fertig && Math.hypot(x - plan.x, y - plan.y) <= 1.5 ? {x:plan.x, y:plan.y, x2:x, y2:y} : {x, y, x2:x, y2:y}; } else if (wahl && plan) { const [u, v] = planMitte(); zieht = Math.hypot(e.clientX - u, e.clientY - v + 30 * kam.z) < 90 * kam.z; } } finger.set(e.pointerId, {x:e.clientX, y:e.clientY}); if (finger.size > 1) gezogen = 99; };
canvas.onpointermove = e => {
  const p = finger.get(e.pointerId); if (!p) return;
  const anderer = [...finger.entries()].find(([id]) => id !== e.pointerId);
  if (anderer) {
    const o = anderer[1], vor = Math.hypot(p.x - o.x, p.y - o.y), nach = Math.hypot(e.clientX - o.x, e.clientY - o.y);
    if (vor > 0) zoome(nach / vor, (e.clientX + o.x) / 2, (e.clientY + o.y) / 2);
  }
  const teil = anderer ? 2 : 1;
  if (zieheMauer && !anderer && plan) { const [x, y] = welt(e.clientX, e.clientY).map(Math.round); plan.x2 = x; plan.y2 = y; p.x = e.clientX; p.y = e.clientY; return; }
  if (zieht && !anderer && wahl) { gezogen += Math.hypot(e.clientX - p.x, e.clientY - p.y); const [u, v] = planMitte(); setzeAuf(u + e.clientX - p.x, v + e.clientY - p.y); if (planMitte().join() !== [u, v].join()) p.x = e.clientX, p.y = e.clientY; return; }
  kam.x -= (e.clientX - p.x) / kam.z / teil; kam.y -= (e.clientY - p.y) / kam.z / teil; klemme();
  gezogen += Math.hypot(e.clientX - p.x, e.clientY - p.y);
  finger.set(e.pointerId, {x:e.clientX, y:e.clientY});
};
canvas.onpointerup = e => { zieht = false; if (finger.delete(e.pointerId) && !finger.size) { if (zieheMauer) zieheMauer = false; else if (gezogen < 10) tippe(e.clientX, e.clientY); } };
canvas.onpointercancel = e => { zieht = false; finger.delete(e.pointerId); };
canvas.addEventListener("wheel", e => { e.preventDefault(); zoome(e.deltaY < 0 ? 1.1 : 1/1.1, e.clientX, e.clientY); klemme(); }, {passive:false});

// Welches Haus liegt unter dem Finger? Dächer ragen weit nach oben.
function gebaeudeBei(px, py) {
  for (const hoch of [0, 30, 60]) {
    const d = dingBei(...welt(px, py + hoch * kam.z).map(Math.round));
    if (d && d.art !== "leuchtfeuer" && !ORTE.includes(d.art) && GEBAEUDE.includes(d.art)) return d;
  }
  return null;
}
const tonKnopf = () => $("ton").textContent = stumm ? "🔇 Ton aus" : "🔊 Ton an";
$("ton").onclick = () => { stumm = !stumm; try { localStorage.setItem("bonfire-hollow-stumm", stumm ? "1" : "0"); } catch {} tonKnopf(); };
tonKnopf();
const musikKnopf = () => $("musik").textContent = musikAn ? "🎵 Musik an" : "🎵 Musik aus";
$("musik").onclick = () => { musikAn = !musikAn; try { localStorage.setItem("bonfire-hollow-musik", musikAn ? "1" : "0"); } catch {} musikKnopf(); };
musikKnopf();
$("aufgabe").onclick = () => $("aufgabe").classList.toggle("offen");
$("menue").onclick = () => $("info").showModal();
$("essen-knopf").onclick = () => melde(essenText());
$("weiter").onclick = () => $("info").close();
$("neu").onclick = () => {
  if (!confirm("Wirklich neu beginnen? Dein Spielstand wird gelöscht.")) return;
  neuesSpiel(); schliesseBlaetter(); gewaehlte = []; gewaehlt = null; $("auswahl").hidden = true; menue = null; sichern(); anzeige(); startText(); $("info").close();
};

/* ---------- Ablauf ---------- */
function bild(ms) {
  const dt = Math.min(.1, (ms - alt) / 1000 || 0); alt = ms; uhr = ms / 1000;
  if (!S.held && !$("info").open && !$("held").open) zeigeHeldWahl();
  maleHeldBild();
  if (S.wahlen > 0 && !S.start && !haelt()) zeigePower();
  if (S.ende && !$("ende").open) zeigeEnde();
  if (!S.modus && S.held && !haelt() && !S.ende) $("modus").showModal();
  if (!haelt() && !S.start && !S.ende) { schritt(dt); seitSichern += dt; }
  if ((kartenUhr += dt) > .4) { kartenUhr = 0; maleKarte(); }
  if (seitSichern > 10) { seitSichern = 0; sichern(); }
  zeichne(ms / 1000); maleStart(); maleVorschau(); if (!S.start) { maleKampf(); maleBlasen(); maleStellen(); maleStufen(); maleMeteor(); maleZeiger(); } anzeige(); startText(); zeichneInnen(); neuSchritt(); neuheiten();
  requestAnimationFrame(bild);
}
addEventListener("resize", groesse);
addEventListener("pagehide", sichern);
document.addEventListener("visibilitychange", () => { if (document.hidden) { sichern(); abwesend = true; } else { abwesend = false; nachholen(); } });
const laufKnopf = () => $("laufen").textContent = weiterlaufen ? "⏳ Läuft weiter: an" : "⏳ Läuft weiter: aus";
$("laufen").onclick = () => { weiterlaufen = !weiterlaufen; try { localStorage.setItem("bonfire-hollow-weiter", weiterlaufen ? "1" : "0"); } catch {} laufKnopf(); };
laufKnopf();
$("einteilen").onclick = () => einteilen();
$("mat").onclick = () => { menue = menue === "lager" ? null : "lager"; schliesseBlaetter(); brichAb(); anzeige(); };
$("neu-zeig").onclick = neuZeigen; $("neu-ok").onclick = neuFertig;
$("ende-neu").onclick = neueRunde;
for (const id of ["modus","ende","power"]) $(id).addEventListener("cancel", e => e.preventDefault());
$("modus-karten").replaceChildren(...Object.entries(MODI).map(([k, [name, text]]) => knopf(`${name}<small>${text}</small>`, () => { S.modus = k; if (!S.w?.aktiv && S.w) S.w.in = tagDauer(); $("modus").close(); sichern(); })));
LANDNAMEN.forEach((name, k) => $("startland").append(knopf(name, () => springeZu(k))));
const bekannt = laden();
ergaenze(); neueDaecher(); veredleAlle(); nachholen(); lichtNeu();
// Ältere Spielstände: freie Leute gleich in die Arbeitsgebäude setzen.
if (!S.stellen) { S.stellen = true; for (const d of S.dinge) if (PLATZ[d.art]) { const l = freie()[0]; if (l) stelleEin(l, d); } }
groesse(); if (S.start) beginneStart(); else zumLager(); zeigeKarten(); anzeige(); startText();
if (!bekannt) $("info").showModal();
requestAnimationFrame(bild);
