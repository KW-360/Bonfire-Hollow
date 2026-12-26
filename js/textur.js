"use strict";
/* ---------- Plastischere Bilder: Licht, Schatten und Körnung auf alle gezeichneten Sprites ---------- */
function veredle(s, saat) {
  if (!s || s.fein) return;
  s.fein = true;
  const c = s.c, x = c.getContext("2d"), w = c.width, h = c.height, z = zufall(saat);
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-atop";
  const licht_ = x.createLinearGradient(0, 0, w, h * .85);
  licht_.addColorStop(0, "rgba(255,226,170,.16)"); licht_.addColorStop(.5, "rgba(0,0,0,0)"); licht_.addColorStop(1, "rgba(18,12,35,.34)");
  x.fillStyle = licht_; x.fillRect(0, 0, w, h);
  const boden = x.createLinearGradient(0, h * .55, 0, h);
  boden.addColorStop(0, "rgba(0,0,0,0)"); boden.addColorStop(1, "rgba(30,20,10,.3)"); x.fillStyle = boden; x.fillRect(0, 0, w, h);
  for (let i = Math.min(9000, w * h / 14); i > 0; i--) { x.fillStyle = z() < .55 ? `rgba(20,12,6,${.08 + z() * .17})` : `rgba(255,245,220,${.05 + z() * .12})`; x.fillRect(z() * w, z() * h, 1 + z() * 2.5, 1 + z() * 1.6); }
  x.restore();
}
function veredleAlle() {
  let i = 1;
  for (const [name, s] of Object.entries(platzhalter)) if (!name.startsWith("innen_")) veredle(s, i++ * 97);
}
