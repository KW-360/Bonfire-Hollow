"use strict";
/* ---------- Aufgeräumte Leiste unten mit Untermenüs ---------- */
let menue = null, upReiter = "wirtschaft";
const DOCK = {bauen:["🔨","Bauen"], upgrades:["⬆️","Upgrades"], armee:["⚔️","Armee"], welle:["👹","Horde"]};
function baueDock() {
  for (const [k, [b, name]] of Object.entries(DOCK)) {
  const e = knopf(`<span>${b}</span>${name}<i></i>`, () => { menue = menue === k ? null : k; ton("knopf"); schliesseBlaetter(); if (menue) brichAb(); anzeige(); });
  e.id = "d-" + k; $("dock").append(e);
  }
  $("m-zu").onclick = () => { menue = null; anzeige(); };
}
const kaufbar = () => Object.entries(UPGRADES).filter(([k, u]) => u.reiter && stufeVon(k) < u.max && reicht(upPreis(k))).length;
function blattInhalt() {
  if (menue === "upgrades") {
    const reiter_ = Object.entries(UP_REITER).map(([k, n]) => ({text:n, klasse:upReiter === k ? "an" : "", tun:() => upReiter = k, reihe:"kopf"}));
    const liste = Object.entries(UPGRADES).filter(([, u]) => u.reiter === upReiter).map(([k, u]) => {
      const n = stufeVon(k), voll = n >= u.max, p = upPreis(k);
      return {id:"u-" + k, text:`<span>${u.bild}</span><b>${u.name} <em>${n}</em></b><small>${u.hilfe}</small><small class="preis">${voll ? "höchste Stufe" : preis(p)}</small>`, klasse:!voll && reicht(p) ? "gut" : "", aus:voll || !reicht(p), tun:() => { kaufe(k); ton("schatz"); }};
    });
    const meine = Object.entries(S.pow || {}).map(([k, n]) => `${POWER[k][0]} ${POWER[k][1]} ${n}`).join(" · ");
    return {titel:"Upgrades", text:meine ? "Deine Power-ups: " + meine : "", kopf:reiter_, liste, art:"raster"};
  }
  if (menue === "lager") {
    const funde = Object.entries(BEUTE).filter(([k]) => beuteZahl(k)).map(([k, [b, n, h]]) => `${b} ${n} ${beuteZahl(k)}`).join(" · ");
    const liste = Object.entries(MAT).filter(([k, v]) => v[2] <= epoche() || matHat(k)).map(([k, [name, bild_]]) => {
      const aus_ = Object.entries(WERKE).find(([, w]) => w[8][k]);
      return {text:`<span>${bild_}</span><b>${name} <em>${Math.floor(matHat(k))}</em></b><small>${aus_ ? aus_[1][0] : "draußen zu finden"}</small>`, klasse:matHat(k) ? "gut" : "", tun:() => { if (aus_ && !gesperrt(aus_[0])) { menue = null; reiter = "Industrie"; zeigeKarten(); menue = "bauen"; } }};
    });
    return {titel:"Materialien", text:"Betriebe verarbeiten von selbst, sobald jemand dort arbeitet. Neue kommen mit den Zeitaltern." + (funde ? " Beute: " + funde : ""), kopf:[], liste, art:"raster"};
  }
  if (menue === "armee") {
    const n = heerZahl(), je = k => (S.armee || []).filter(u => u.typ === k).length;
    const liste = Object.entries(SOLDAT).filter(([, s]) => !s.nie).flatMap(([k, s]) => sperrGrund(k, s)
      ? [{text:`<span>🔒</span><b>${s.name}</b><small>${sperrGrund(k, s)}</small>`, aus:true}]
      : [{id:"a-" + k, text:`<span>${s.bild}</span><b>${s.name} <em>${je(k)}</em></b><small class="preis">${preis(s.k)}</small>`, klasse:reicht(s.k) && n < armeeMax() ? "gut" : "", aus:!reicht(s.k) || n >= armeeMax(), tun:() => werbe(k, 1)},
         {text:`<span>${s.bild}</span><b>×5</b><small>auf einmal</small>`, aus:!reicht(s.k) || n >= armeeMax(), tun:() => werbe(k, 5)}]);
    const kopf = [
      {text:"🛡️ Verteidigen", klasse:!S.marsch && !armeeBefehl ? "an" : "", tun:armeeHeim},
      {text:"🚩 Marschieren", klasse:S.marsch || armeeBefehl ? "an" : "", tun:() => { if (!n) return melde("Wirb zuerst Soldaten an."); armeeBefehl = true; menue = null; melde("Tippe auf die Karte: Dorthin marschiert deine Armee."); }},
      {text:"⚔️ Lager angreifen", tun:armeeAngriff},
    ];
    return {titel:`Armee · ${n}/${armeeMax()}`, text:"Kasernen, Wachhäuser und Heerlager vergrößern deine Armee.", kopf, liste, art:"raster"};
  }
  if (menue === "welle") {
    const w = welle();
    const kopf = [
      {id:"w-boss", text:`👹 Bosswelle ${meilen() + 1} rufen`, klasse:"boss", aus:!!w.aktiv, tun:() => { menue = null; starteWelle(true); }},
      {id:"w-jetzt", text:"🌙 Nacht sofort beginnen", aus:!!w.aktiv, tun:() => { menue = null; starteWelle(false); }},
    ];
    const liste = MEILENSTEINE.slice(1).map((m, i) => ({text:`<span>${meilen() > i ? "🏆" : meilen() === i ? "🎯" : "🔒"}</span><b>Meilenstein ${i + 1}</b><small>${m}</small>`, aus:meilen() < i, klasse:meilen() > i ? "gut" : ""}));
    return {titel:`Horden · Nacht ${w.nr}`, text:`${MODI[modus()][0]} · Jede überstandene Nacht gibt eine Karte, Bosse geben legendäre. Nächste Horde: ${gegnerZahl(w.nr + 1)} Gegner.`, kopf, liste, art:"raster"};
  }
  return null;
}
function zeigeMenue() {
  if (!$("dock").firstChild) baueDock();
  const belegtVon = !!(S.start || wahl || gewaehlt || !$("haus").hidden);
  $("dock").hidden = !!(S.start || wahl);
  for (const k in DOCK) $("d-" + k).classList.toggle("an", menue === k && !belegtVon);
  const n = kaufbar(); $("d-upgrades").querySelector("i").textContent = n || "";
  $("baumenue").hidden = menue !== "bauen" || belegtVon;
  const b = !belegtVon && blattInhalt();
  $("blatt").hidden = !b;
  if (!b) return;
  const stand = JSON.stringify([menue, b.titel, b.text, b.kopf.map(k => [k.text, k.klasse, !!k.aus]), b.liste.map(k => [k.text, k.klasse, !!k.aus])]);
  if ($("blatt").dataset.stand === stand) return;
  $("blatt").dataset.stand = stand;
  const mach = k => { const e = knopf(k.text, () => { k.tun?.(); anzeige(); }, k.klasse || ""); e.disabled = !!k.aus; if (k.id) e.id = k.id; return e; };
  $("m-titel").textContent = b.titel; $("m-text").textContent = b.text;
  $("m-kopf").replaceChildren(...b.kopf.map(mach));
  const oben = $("m-liste").scrollTop; $("m-liste").replaceChildren(...b.liste.map(mach)); $("m-liste").scrollTop = oben;
}
// Eingesammeltes fliegt nach oben in die Leiste.
function fliege(k, menge, x, y) {
  const [u, v] = schirm(x, y), ziel = $(k)?.getBoundingClientRect(); if (!ziel) return;
  const n = Math.min(14, 4 + Math.floor(Math.sqrt(menge) / 2));
  for (let i = 0; i < n; i++) {
    const e = document.createElement("span"); e.className = "flug"; e.textContent = WARENBILD[k];
    e.style.left = u + "px"; e.style.top = v - 60 + "px"; document.body.append(e);
    e.animate([{transform:"translate(0,0) scale(.6)"}, {transform:`translate(${(Math.random() - .5) * 160}px,${-40 - Math.random() * 90}px) scale(1.5)`, offset:.35},
      {transform:`translate(${ziel.left - u}px,${ziel.top - v + 60}px) scale(.8)`}], {duration:750 + i * 55, easing:"ease-in-out", fill:"forwards"})
      .onfinish = () => { e.remove(); $(k).parentElement.animate([{transform:"scale(1.3)"}, {transform:"scale(1)"}], 220); };
  }
}
