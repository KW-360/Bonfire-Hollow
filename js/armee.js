"use strict";
/* ---------- Soldaten, Räuber und ihr Lager: groß und deutlich gezeichnet ---------- */
function ruestung(x, y, farbe, helm, feder) {
  poly(farbe, [x - 9, y - 6], [x + 9, y - 6], [x + 7, y + 12], [x - 7, y + 12]); linie("#e8c35a", 2, [x, y - 6], [x, y + 12]);
  for (const s of [-1, 1]) oval(x + s * 9, y - 4, 5, 4, "#8d949c");
  oval(x, y - 16, 9, 9, helm); linie("#1a1a1a", 2.4, [x - 2, y - 16], [x + 8, y - 16]); if (feder) poly(feder, [x - 2, y - 24], [x - 16, y - 30], [x - 8, y - 18]);
}
function maleSoldat(s, u, v) {
  const geht = !s.da, w = Math.sin(t * 9 + s.nr), hieb_ = s.stoss > 0 ? Math.sin(s.stoss / .3 * 3.14) : 0;
  oval(u, v + 7, s.typ === "ritter" || s.typ === "katapult" ? 28 : 15, 8, "#00000066");
  g.save(); g.translate(u, v + 6); g.scale((s.blick || 1) * 1.02, 1.02);
  const bein_ = (x, y, p, f) => { linie(f, 6, [x, y], [x + (geht ? p * 7 : 0), 0]); };
  if (s.typ === "katapult") {
    for (const x of [-20, 16]) { oval(x, -4, 9, 9, "#3b2a1a"); oval(x, -4, 3, 3, "#8a6a45"); }
    linie("#6b4424", 8, [-26, -12], [24, -12]); linie("#6b4424", 6, [-4, -12], [4, -34]); linie("#8a5c34", 6, [4, -34], [-30 + hieb_ * 56, -46 - hieb_ * 12]); oval(-30 + hieb_ * 56, -50 - hieb_ * 12, 7, 6, "#8d8a7e");
  } else if (s.typ === "ritter") {
    for (const [x, p] of [[-16, w], [-8, -w], [10, w], [17, -w]]) bein_(x, -20, p, "#3a2a1e");
    oval(0, -24, 24, 12, "#5a3f2c"); poly("#8a2a22", [-18, -30], [16, -30], [20, -16], [-22, -14]);
    linie("#5a3f2c", 10, [18, -28], [28, -46]); oval(32, -48, 9, 6, "#5a3f2c"); poly("#2a1c12", [-24, -28], [-34, -12 + w * 3], [-22, -18]);
    ruestung(-2, -50, "#394e86", "#c3c9d1", "#d9452e"); linie("#6b4424", 3.5, [6, -46], [34 + hieb_ * 12, -62 + hieb_ * 16]); poly("#e8ecf2", [33 + hieb_ * 12, -66 + hieb_ * 16], [46 + hieb_ * 12, -68 + hieb_ * 18], [36 + hieb_ * 12, -58 + hieb_ * 16]);
  } else {
    bein_(-4, -17, w, "#2c2a30"); bein_(4, -17, -w, "#3a3840");
    if (s.typ === "bogen") {
      ruestung(0, -28, "#3f6a44", "#7a5533", "#e8dcc0"); linie("#6b4424", 6, [-10, -36], [-16, -20]);
      g.strokeStyle = "#8a5a32"; g.lineWidth = 3.5; g.beginPath(); g.arc(8, -26, 16, -1.3, 1.3); g.stroke(); linie("#eee", 1, [12.5 - hieb_ * 8, -41], [12.5 - hieb_ * 8, -11]);
    } else {
      ruestung(0, -28, "#8a2a22", "#aab1ba", "#e8c35a");
      g.save(); g.translate(10, -30); g.rotate(-1 + hieb_ * 1.9); linie("#6b4424", 4, [0, 0], [6, 0]); linie("#e8ecf2", 4, [6, 0], [28, 0]); linie("#8d949c", 3, [7, -5], [7, 5]); g.restore();
      poly("#5b6470", [-17, -34], [-4, -36], [-4, -20], [-10, -13], [-17, -21]); oval(-10.5, -26, 3, 3, "#e8c35a");
    }
  }
  g.restore();
  const anteil = s.leben / soldatLeben(s);
  if (anteil < .98) { g.fillStyle = "#000a"; g.fillRect(u - 16, v - 62, 32, 5); g.fillStyle = "#6fc3ff"; g.fillRect(u - 15, v - 61, 30 * Math.max(0, anteil), 3); }
}
function maleRaeuber(m, u, v) {
  const w = Math.sin(t * 10 + m.n), hieb_ = m.stoss > 0 ? Math.sin(m.stoss / .3 * 3.14) : 0;
  oval(u, v + 6, 14, 7, "#00000066");
  g.save(); g.translate(u, v + 6); g.scale(m.blick || 1, 1); if (m.weh > 0) g.globalAlpha = .55;
  for (const [x, p] of [[-4, w], [4, -w]]) linie("#1f1a16", 6, [x, -17], [x + p * 6, 0]);
  poly("#4a3b2c", [-10, -34], [10, -34], [8, -14], [-8, -14]); linie("#8a2a22", 4, [-9, -19], [9, -19]);
  oval(0, -43, 8, 8, "#d8a57c"); poly("#2a211a", [-11, -40], [-7, -54], [6, -55], [11, -45], [4, -48], [-5, -44]); poly("#8a2a22", [-7, -42], [9, -42], [5, -35], [-4, -35]); oval(3, -45, 1.6, 1.6, "#111");
  if (m.art === "rschuetze") { g.strokeStyle = "#6b4424"; g.lineWidth = 3; g.beginPath(); g.arc(9, -26, 13, -1.3, 1.3); g.stroke(); }
  else { g.save(); g.translate(10, -28); g.rotate(-1 + hieb_ * 1.8); linie("#4a3320", 4, [0, 0], [12, 0]); poly("#b9bec4", [10, -3], [20, -8], [22, 4], [12, 3]); g.restore(); }
  g.restore();
}
function maleRaeuberlager(m, u, v) {
  oval(u, v + 6, 80, 34, "#3a2e1a88");
  const zelt = (x, y, k, f, f2) => { poly(f, [x - 30 * k, y], [x, y - 42 * k], [x, y + 8 * k]); poly(f2, [x, y + 8 * k], [x, y - 42 * k], [x + 30 * k, y - 6 * k]); poly("#14100c", [x - 8 * k, y + 2 * k], [x - 1, y - 20 * k], [x + 1, y + 7 * k]); };
  zelt(u - 36, v - 8, 1, "#6e5a42", "#8a7356"); zelt(u + 32, v - 14, .9, "#7a3a2e", "#964a3a"); zelt(u + 2, v + 18, .75, "#55604a", "#6c7a5c");
  linie("#3b2a1a", 4, [u + 6, v - 8], [u + 6, v - 72]); poly("#1a1410", [u + 7, v - 72], [u + 38, v - 66 + Math.sin(t * 3) * 3], [u + 7, v - 52]); oval(u + 18, v - 63, 4, 4, "#e8dcc0");
  for (const [c, a, h] of [["#e8431c", 7, 18], ["#ffc53d", 4, 10]]) { const f = h * (1 + .2 * Math.sin(t * 9 + a)); form(c, () => { g.moveTo(u - 8 - a, v); g.quadraticCurveTo(u - 8, v - f * 1.5, u - 8 + a, v); }); }
}
