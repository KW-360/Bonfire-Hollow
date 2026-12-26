"use strict";
/* ---------- Ton und Musik, alles selbst erzeugt ---------- */
let summe = null, rauschen = null, musikAn = true;
try { musikAn = localStorage.getItem("bonfire-hollow-musik") !== "0"; } catch {}
function weckeTon() {
  try {
    // Auf iPad und iPhone auch bei Stummschalter hörbar (ab iPadOS 16.4).
    if (navigator.audioSession) navigator.audioSession.type = "playback";
    klang ||= new (window.AudioContext || window.webkitAudioContext)();
    if (klang.state !== "running") klang.resume();
    if (!summe) {
      summe = klang.createGain(); summe.gain.value = .9; summe.connect(klang.destination);
      rauschen = klang.createBuffer(1, klang.sampleRate, klang.sampleRate);
      const d = rauschen.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
  } catch {}
}
for (const art of ["pointerdown", "touchend", "click"]) addEventListener(art, weckeTon);
function note(typ, f, dauer, laut, ab = 0, filter) {
  const s = klang.currentTime + ab, o = klang.createOscillator(), v = klang.createGain(); o.type = typ;
  o.frequency.setValueAtTime(f[0], s); f.slice(1).forEach((x, i) => o.frequency.linearRampToValueAtTime(x, s + dauer * (i + 1) / (f.length - 1)));
  v.gain.setValueAtTime(0, s); v.gain.linearRampToValueAtTime(laut, s + Math.min(.04, dauer * .15)); v.gain.exponentialRampToValueAtTime(.001, s + dauer);
  if (filter) { const q = klang.createBiquadFilter(); q.type = "lowpass"; q.frequency.value = filter; o.connect(q).connect(v); } else o.connect(v);
  v.connect(summe); o.start(s); o.stop(s + dauer + .05);
}
function zisch(dauer, laut, hoehe, ab = 0, art = "lowpass") {
  const s = klang.currentTime + ab, o = klang.createBufferSource(), v = klang.createGain(), q = klang.createBiquadFilter();
  o.buffer = rauschen; q.type = art; q.frequency.value = hoehe; v.gain.setValueAtTime(laut, s); v.gain.exponentialRampToValueAtTime(.001, s + dauer);
  o.connect(q).connect(v).connect(summe); o.start(s, Math.random() * .5); o.stop(s + dauer);
}
function ton(name) {
  if (!summe || stumm || klang.state !== "running" || klang.currentTime - (zuletzt[name] ?? -9) < .12) return;
  zuletzt[name] = klang.currentTime;
  if (name === "heulen") { note("sawtooth", [230, 520, 500, 260], 2.4, .12, 0, 900); note("sawtooth", [236, 532, 510, 250], 2.4, .09, .5, 700); }
  else if (name === "knurren") { note("sawtooth", [70, 95, 55], 1, .28, 0, 320); zisch(.8, .12, 300); }
  else if (name === "treffer") { zisch(.12, .3, 1400); note("square", [180, 60], .12, .18, 0, 600); }
  else if (name === "pfeil") { zisch(.16, .2, 2600, 0, "bandpass"); }
  else if (name === "tod") { note("sine", [220, 90], 1.1, .3); zisch(.5, .2, 500); }
  else if (name === "schatz") [659, 880, 1109, 1319].forEach((f, i) => note("triangle", [f, f], .28, .2, i * .07));
  else if (name === "horn") { for (const f of [147, 220]) { note("sawtooth", [f * .96, f, f], 1.5, .2, 0, 1100); } note("sawtooth", [294, 294], 1, .1, .25, 1200); }
  else if (name === "sieg") [392, 494, 587, 784].forEach((f, i) => { note("square", [f, f], .4, .1, i * .13, 2200); note("triangle", [f / 2, f / 2], .5, .18, i * .13); });
  else if (name === "bau") { zisch(.08, .35, 900); zisch(.08, .35, 900, .16); note("triangle", [320, 160], .12, .2, .32); }
  else if (name === "abriss") { zisch(.7, .45, 600); note("sine", [110, 40], .6, .35); }
  else if (name === "knopf") note("triangle", [520, 660], .08, .14);
}
// Musik: ruhig am Feuer, Trommeln bei der Horde.
const AKKORDE = [[220, 262, 330], [175, 220, 262], [196, 247, 294], [165, 208, 247]];
let takt = 0, naechster = 0;
setInterval(() => {
  if (!summe || stumm || !musikAn || document.hidden || klang.state !== "running") return;
  const alarm = typeof S !== "undefined" && S && imAlarm(), schlag = alarm ? .22 : .42;
  if (naechster < klang.currentTime) naechster = klang.currentTime + .05;
  while (naechster < klang.currentTime + .5) {
    const ab = naechster - klang.currentTime, a = AKKORDE[Math.floor(takt / 16) % 4], i = takt % 16;
    if (i === 0) for (const f of a) note("sine", [f / 2, f / 2], schlag * 15, .055, ab);
    if (alarm) {
      if (i % 4 === 0) { note("sine", [95, 40], .25, .4, ab); }
      if (i % 4 === 2) zisch(.12, .18, 1800, ab);
      note("sawtooth", [a[[0,0,2,1][i % 4]] / 2, a[[0,0,2,1][i % 4]] / 2], .16, .07, ab, 800);
    } else {
      if ([0, 3, 6, 8, 11, 14].includes(i)) note("triangle", [a[(i * 2) % 3] * (i > 7 ? 2 : 1), a[(i * 2) % 3] * (i > 7 ? 2 : 1)], 1.1, .07, ab);
      if (Math.random() < .3) zisch(.03, .06, 3000, ab, "highpass");      // das Feuer knistert
    }
    naechster += schlag; takt++;
  }
}, 150);
