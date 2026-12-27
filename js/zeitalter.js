"use strict";
/* ---------- Magie, Dampf und Zukunft · Wunder · Außenposten · Ereignisse · besondere Nächte · Erfolge ---------- */

/* ----- Drei neue Zeitalter ----- */
EPOCHEN.push(
  {name:"Magiezeit", k:{holz:500, essen:600, stein:400, gold:300, bretter:200, eisen:100, ziegel:80, stoff:50}, bauten:18},
  {name:"Dampfzeit", k:{essen:900, stein:600, gold:600, ziegel:200, eisen:200, kristall:60, mana:60}, bauten:22},
  {name:"Zukunft", k:{essen:1500, gold:1200, stahl:120, zahnrad:120, kristall:100, mana:100}, bauten:26});
neueDaecher = () => {
  zeitStil = epoche() >= 4 ? epoche() : 0;
  epochenDach = [null, null, ["#4d6178","#313f50"], ["#4d6178","#313f50"], ["#6a48a8","#402a70"], ["#b8703a","#70401c"], ["#1f5a7a","#10324a"]][epoche()];
  for (const male of Object.values(neuBild)) male();
  veredleAlle(); for (const k in KLEINBILD) delete KLEINBILD[k];
  document.body.dataset.zeit = epoche();
};
maleWimpel = (d, u, v) => {
  if (!epoche() || !["huette","wachhaus","holzlager","kornspeicher","erzlager","lager"].includes(d.art)) return;
  const farbe = ["#c4473a","#c4473a","#3f74b0","#e8b93a","#a060e0","#c8783a","#30e0ff"][epoche()], w = Math.sin(t * 3 + d.x) * 3;
  linie(epoche() >= 6 ? "#9fb0c6" : "#4a3020", 3, [u - 52, v + 16], [u - 52, v - 46]); poly(farbe, [u - 51, v - 46], [u - 24, v - 40 + w], [u - 51, v - 30]);
  if (epoche() >= 3) oval(u - 52, v - 48, 4, 4, "#ffd23f");
};
// In der Zukunft wird aus dem Lagerfeuer ein Energiekern, in der Magiezeit ein Leuchtfeuer.
const altFeuerBild = maleFeuer;
maleFeuer = (u, v) => {
  const e = epoche(); if (e < 4 || S.glut <= 0) return altFeuerBild(u, v);
  if (e < 6) { altFeuerBild(u, v); for (let i = 0; i < 6; i++) { const a = t * (e === 4 ? 1.2 : .5) + i * 1.047; if (e === 4) { oval(u + Math.cos(a) * 58, v - 46 + Math.sin(a) * 20, 5, 8, "#c9a0ff"); oval(u + Math.cos(a) * 58, v - 46 + Math.sin(a) * 20, 11, 14, "#c9a0ff33"); } else oval(u + Math.sin(a) * 9, v - 108 - ((t * 24 + i * 22) % 90), 9 + i, 7 + i * .6, "#e8e0d855"); } return; }
  const p = 1 + Math.sin(t * 3) * .07;
  oval(u, v + 10, 58, 26, "#26384c"); oval(u, v + 6, 44, 19, "#4fe8ff55");
  for (const s of [-1, 1]) { poly("#8fa4bc", [u + s * 46, v + 8], [u + s * 34, v - 56], [u + s * 24, v - 52], [u + s * 30, v + 14]); oval(u + s * 30, v - 54, 6, 6, "#4fe8ff"); linie("#4fe8ff88", 3, [u + s * 30, v - 54], [u, v - 56]); }
  oval(u, v - 56, 46 * p, 46 * p, "#30c8ff22"); oval(u, v - 56, 30 * p, 30 * p, "#30d8ff66"); oval(u, v - 56, 18 * p, 18 * p, "#b8f8ff"); oval(u, v - 56, 8, 8, "#fff");
  g.strokeStyle = "#9ff4ff"; g.lineWidth = 2.5; for (const a of [t * 1.7, -t * 1.1 + 2]) { g.beginPath(); g.ellipse(u, v - 56, 40, 13, a, 0, 6.283); g.stroke(); }
};
const altMauerBild = maleMauer;
maleMauer = (d, u, v) => {
  altMauerBild(d, u, v);
  if (epoche() >= 6 && d.art !== "feuerschale") { const a = .35 + .2 * Math.sin(t * 4 + d.x + d.y); for (const h of [-22, -38, -54]) linie(`rgba(90,230,255,${a})`, 3, [u - 40, v + h + 4], [u, v + h + 18], [u + 40, v + h + 4]); }
  else if (epoche() === 4 && (d.x + d.y) % 3 === 0) oval(u, v - 44, 4, 6, "#c9a0ffcc");
};
DAUER.laser = .18; DAUER.blitz = .35;
const altEffekte = maleEffekte;
maleEffekte = () => {
  const alle = effekte;
  for (const e of alle) if (e.art === "laser" || e.art === "blitz") {
    const p = (t - e.t0) / DAUER[e.art]; if (p > 1) continue; const [u, v] = iso(e.x, e.y);
    g.globalAlpha = 1 - p;
    if (e.art === "laser") { const [a, b] = iso(e.zx, e.zy); linie(e.f || "#4fe8ff", 7, [u, v - 34], [a, b - 22]); linie("#fff", 2.5, [u, v - 34], [a, b - 22]); }
    else { let x = u, y = v - 420; const punkte = [[x, y]]; for (let i = 1; i < 7; i++) punkte.push([u + (i < 6 ? Math.sin(e.t0 * 40 + i * 5) * 26 : 0), v - 420 + i * 70]); linie("#b8d8ff", 8, ...punkte); linie("#fff", 3, ...punkte); oval(u, v, 46 * p + 10, 22 * p + 5, "#d8ecff88"); }
    g.globalAlpha = 1;
  }
  effekte = alle.filter(e => e.art !== "laser" && e.art !== "blitz"); altEffekte();
  effekte = alle.filter(e => e.art !== "laser" && e.art !== "blitz" ? effekte.includes(e) : t - e.t0 < DAUER[e.art]);
};

/* ----- Kämpfer der späten Zeitalter ----- */
Object.assign(SOLDAT, {
  magier:{name:"Feuermagier", bild:"🧙", k:{essen:150, gold:100, mana:8}, leben:350, schaden:14, takt:1.8, reich:9, v:2, ab:0, epo:4, flaeche:2},
  druide:{name:"Druide", bild:"🌳", k:{essen:200, gold:100, mana:10}, leben:600, schaden:0, takt:1.2, reich:6, v:2, ab:0, epo:4, heilt:45},
  golem:{name:"Runengolem", bild:"🗿", k:{stein:300, kristall:15, mana:10}, leben:4200, schaden:40, takt:1.6, reich:1.8, v:1.3, ab:0, epo:4, flaeche:1.6},
  musketier:{name:"Musketier", bild:"🎖️", k:{essen:120, gold:80, stahl:5}, leben:420, schaden:22, takt:1.4, reich:10, v:2.4, ab:0, epo:5},
  panzer:{name:"Dampfpanzer", bild:"🚂", k:{gold:300, stahl:30, zahnrad:20}, leben:5000, schaden:90, takt:3, reich:9, v:1.8, ab:0, epo:5, flaeche:2.6},
  luftschiff:{name:"Luftschiff", bild:"🎈", k:{gold:400, stahl:25, zahnrad:25, stoff:30}, leben:2500, schaden:60, takt:2, reich:9, v:2.6, ab:0, epo:5, flaeche:2.2, flug:true},
  laser:{name:"Lasersoldat", bild:"🔫", k:{essen:200, gold:150, chips:4}, leben:900, schaden:40, takt:.5, reich:11, v:3, ab:0, epo:6, strahl:"#ff4a6a"},
  plasma:{name:"Elfen-Plasmabogen", bild:"🏹", k:{gold:200, plasma:4, mondholz:5}, leben:800, schaden:70, takt:1, reich:13, v:3.2, ab:0, epo:6, flaeche:1.8, haus:"elfenhain", volk:"elf", strahl:"#c06bff"},
  exo:{name:"Zwergen-Kampfanzug", bild:"🤖", k:{gold:250, stahl:20, chips:6, mithril:5}, leben:7000, schaden:110, takt:1, reich:2, v:2, ab:0, epo:6, flaeche:2, haus:"zwergenhalle"},
  walker:{name:"Kampfläufer", bild:"🦿", k:{gold:600, stahl:60, chips:20, plasma:10}, leben:16000, schaden:200, takt:1.2, reich:12, v:2.4, ab:0, epo:6, flaeche:2.6, strahl:"#4fe8ff"},
});
const altSoldat2 = maleSoldat;
maleSoldat = (s, u, v) => {
  const w = s.da ? 0 : Math.sin(t * 9 + s.nr), hieb_ = s.stoss > 0 ? Math.sin(s.stoss / .3 * 3.14) : 0, typ = s.typ;
  if (!["magier","druide","golem","musketier","panzer","luftschiff","laser","plasma","exo","walker"].includes(typ)) return altSoldat2(s, u, v);
  const d = SOLDAT[typ];
  oval(u, v + 7, ["panzer","walker","golem","luftschiff","exo"].includes(typ) ? 32 : 15, 9, "#00000066");
  g.save(); g.translate(u, v + 6); g.scale(s.blick || 1, 1);
  const beine = (h, br, f, weit = 5) => { linie(f, br, [-weit, h], [-weit + w * 7, 0]); linie(f, br, [weit, h], [weit - w * 7, 0]); };
  if (typ === "panzer") {
    form("#3a3c42", () => g.roundRect(-36, -20, 72, 22, 11)); for (const x of [-24, -8, 8, 24]) oval(x, -9, 7, 7, "#8a8f96");
    form("#7a5a3a", () => g.roundRect(-30, -44, 54, 26, 6)); poly("#b8783a", [-12, -44], [-8, -58], [14, -58], [18, -44]); linie("#4a4d55", 9, [10, -52], [46 - hieb_ * 8, -56]); linie("#33363c", 8, [-22, -44], [-22, -66]); for (let i = 0; i < 3; i++) oval(-22 - i * 4, -74 - ((t * 30 + i * 12) % 34), 5 + i * 2, 4 + i, "#ddd7");
    if (hieb_ > .3) oval(54, -56, 14 * hieb_, 11 * hieb_, "#ffb02e");
  } else if (typ === "luftschiff") {
    const h = -74 + Math.sin(t * 2 + s.nr) * 4;
    oval(0, h - 22, 46, 24, "#c8a878"); oval(-6, h - 28, 32, 13, "#e0c498"); for (const x of [-20, 4, 26]) linie("#8a5c34", 2, [x, h - 44], [x, h]); poly("#a04a3a", [-42, h - 24], [-62, h - 44], [-58, h - 14]);
    form("#6b4424", () => g.roundRect(-22, h + 4, 44, 16, 7)); linie("#5c3d22", 1.5, [-18, h + 5], [-30, h - 10]); linie("#5c3d22", 1.5, [18, h + 5], [30, h - 10]); for (const x of [-12, 2, 14]) oval(x, h + 11, 3, 3, "#ffd36b"); linie("#333", 3, [-26, h + 12], [-26, h + 12 + Math.sin(t * 30) * 10]);
    if (hieb_) oval(8, h + 30 + (1 - hieb_) * 30, 5, 6, "#222");
  } else if (typ === "walker") {
    for (const [x, p] of [[-18, w], [18, -w]]) linie("#52606e", 9, [x * .5, -52], [x * 1.5 + p * 5, -30], [x + p * 10, 0]);
    form("#8fa4bc", () => g.roundRect(-30, -88, 58, 36, 10)); poly("#c4d4e4", [-24, -86], [20, -88], [12, -76], [-20, -74]); form("#4fe8ff", () => g.roundRect(8, -80, 18, 9, 4));
    for (const y of [-92, -56]) { form("#3a4652", () => g.roundRect(4, y, 34, 10, 4)); oval(38, y + 5, 3 + hieb_ * 5, 3 + hieb_ * 5, "#4fe8ff"); }
  } else if (typ === "golem") {
    beine(-30, 15, "#6f6c74", 10); poly("#8a8792", [-24, -62], [20, -66], [26, -34], [8, -22], [-20, -26]); oval(2, -74, 13, 11, "#9c99a4"); oval(7, -75, 3, 3, "#c9a0ff");
    for (const [x, p] of [[-28, -w], [28, w + hieb_ * 2]]) { linie("#7a7782", 12, [x * .7, -56], [x + p * 4, -34], [x + p * 8, -16 - hieb_ * 14]); oval(x + p * 8, -14 - hieb_ * 14, 10, 10, "#8a8792"); }
    linie("#c9a0ff", 2.5, [-10, -56], [0, -44], [-6, -34]); linie("#c9a0ff", 2.5, [0, -44], [14, -48]);
  } else if (typ === "exo") {
    beine(-24, 14, "#4a5058", 12); form("#7a828e", () => g.roundRect(-24, -60, 48, 40, 12)); for (const x of [-26, 26]) { oval(x, -54, 12, 11, "#c9772c"); linie("#5a626c", 11, [x, -50], [x * 1.25, -28]); oval(x * 1.25, -26, 8 + hieb_ * 3, 8 + hieb_ * 3, "#4a5058"); }
    oval(1, -66, 11, 10, "#f2c296"); poly("#b0582a", [-7, -64], [11, -64], [6, -50], [0, -46]); poly("#4a5058", [-11, -70], [-6, -80], [8, -80], [13, -70]); form("#4fe8ff", () => g.roundRect(-9, -44, 18, 7, 3));
  } else {
    const elf = d.volk === "elf", farbe = {magier:"#a02a3a", druide:"#3f6a2c", musketier:"#31507a", laser:"#2a3a4c", plasma:"#4a2a7a"}[typ];
    beine(-18, 6, "#24222a");
    if (typ === "magier" || typ === "druide") poly(farbe, [-12, -36], [12, -36], [18, -2], [-18, -2]); else poly(farbe, [-10, -35], [10, -35], [8, -14], [-8, -14]);
    oval(1, -44, 8, 8.5, "#f2c296"); oval(5, -45, 1.5, 1.8, "#2a1a10");
    if (elf) { poly("#f2c296", [-5, -46], [-17, -54], [-4, -40]); poly("#f0d070", [-9, -43], [-8, -55], [6, -56], [10, -49], [0, -50], [-12, -32]); }
    if (typ === "magier") { poly("#7a1a2a", [-14, -49], [14, -49], [-4, -78]); linie("#6b4424", 3.5, [14, -2], [16, -52]); oval(16, -58, 7 + hieb_ * 6, 7 + hieb_ * 6, "#ffb02e"); oval(16, -58, 13 + hieb_ * 10, 13 + hieb_ * 10, "#ff6a1a44"); }
    else if (typ === "druide") { poly("#6a5a3a", [-7, -41], [10, -41], [3, -22]); for (const x of [-6, 7]) linie("#8a6a40", 3, [x, -50], [x * 2, -66], [x * 2.8, -62]); linie("#6b4424", 4, [16, -2], [17, -54]); for (const [x, y] of [[17, -58], [12, -52], [23, -53]]) oval(x, y, 6, 5, "#7ac46a"); }
    else if (typ === "musketier") { poly("#1c2a44", [-13, -49], [14, -49], [8, -58], [-9, -58]); oval(-7, -60, 5, 7, "#c4473a"); linie("#6b4424", 5, [-4, -26], [16, -30]); linie("#555", 3, [14, -31], [36, -36]); if (hieb_ > .2) { oval(42, -37, 8 * hieb_, 6 * hieb_, "#ffd060"); oval(50, -42, 7 * hieb_, 6 * hieb_, "#ccc9"); } }
    else if (typ === "laser") { form("#44566c", () => g.roundRect(-9, -55, 20, 17, 7)); form("#ff4a6a", () => g.roundRect(0, -50, 12, 5, 2)); linie("#8fa4bc", 6, [-2, -27], [24, -30]); oval(26, -30, 3 + hieb_ * 4, 3 + hieb_ * 4, "#ff4a6a"); }
    else { g.strokeStyle = "#c06bff"; g.lineWidth = 3.5; g.beginPath(); g.arc(9, -28, 19, -1.3, 1.3); g.stroke(); linie("#fff", 1.5, [14 - hieb_ * 9, -46], [14 - hieb_ * 9, -10]); oval(14, -28, 4 + hieb_ * 5, 4 + hieb_ * 5, "#e0a8ff"); }
  }
  g.restore();
  const anteil = s.leben / soldatLeben(s), oben = v - (typ === "luftschiff" ? 132 : typ === "walker" ? 100 : 76);
  if (anteil < .98) { g.fillStyle = "#000a"; g.fillRect(u - 18, oben, 36, 5); g.fillStyle = "#6fc3ff"; g.fillRect(u - 17, oben + 1, 34 * Math.max(0, anteil), 3); }
};

/* ----- Gegner der späten Zeitalter ----- */
Object.assign(NEUE_GEGNER, {
  nekro:["Nekromant",30,14,.9,13,{haut:"#b8c0a0",kleid:"#2a1a3a",waffe:"keule",schaedel:true,auge:"#80ff60"},{ruft:"skelett",wert:10,k:.42}],
  daemon:["Dämon",45,34,1.4,13,{haut:"#a02a20",kleid:"#3a0a08",hauer:true,breit:1.3,waffe:"axt",hoerner:true,helm:"#3a0a08",fluegel:"#5a1410",auge:"#ffd030"},{wert:12,k:.45}],
  golemf:["Steingolem",160,45,.6,14,{haut:"#7a7a82",kleid:"#5a5a62",breit:1.9,kopf:28,schulter:"#8a8a92",auge:"#ffb030"},{brecher:4,takt:2.4,wert:22,k:.5}],
  drachling:["Drachling",35,28,1.7,14,{haut:"#b8432c",kleid:"#7a241a",fluegel:"#8a2a1c",ohren:true,hauer:true,gr:.8},{flug:true,wert:10,k:.4}],
  dampfork:["Dampf-Ork",80,50,1.1,16,{haut:"#5a7a3a",kleid:"#6a4a2a",hauer:true,breit:1.5,helm:"#b8783a",waffe:"axt",schulter:"#b8783a",hose:"#5a4a3a"},{wert:16,k:.42}],
  maschine:["Kriegsmaschine",320,90,.7,16,{haut:"#7a5a3a",kleid:"#4a3a2a",breit:2,kopf:30,waffe:"stamm",helm:"#33363c",schulter:"#b8783a",auge:"#ff8020",hose:"#33363c"},{brecher:5,takt:2.4,wert:40,k:.55}],
  zeppelin:["Ork-Zeppelin",200,40,.9,17,{form:"geist",haut:"#8a6a4a",kleid:"#4a3a2a",breit:1.8,hauer:true,helm:"#b8783a"},{flug:true,wert:30,k:.55}],
  cyberork:["Cyber-Ork",200,110,1.3,19,{haut:"#4a6a52",kleid:"#2a3038",hauer:true,breit:1.5,helm:"#8fa4bc",schulter:"#8fa4bc",waffe:"schwert",auge:"#ff2050"},{wert:24,k:.42}],
  roboter:["Kampfroboter",450,160,.9,19,{haut:"#8a94a4",kleid:"#3a424e",breit:1.6,kopf:30,helm:"#c4d4e4",hose:"#52606e",auge:"#ff2030",waffe:"keule"},{brecher:4,wert:40,k:.48}],
  drohne:["Kampfdrohne",90,60,2.4,20,{form:"spinne",haut:"#6a7686",kleid:"#2a3440",dunkel:"#3a4450",auge:"#40f0ff",gr:.7},{flug:true,wert:12,k:.32}],
  alien:["Alien",260,130,1.7,21,{haut:"#8a5ac0",kleid:"#2a1a4a",ohren:true,auge:"#60ff90",kopf:54,breit:.85},{wert:30,k:.42}],
  drache:["Der Drache",260,70,1,999,{haut:"#b8432c",kleid:"#7a241a",fluegel:"#8a2a1c",ohren:true,hauer:true,hoerner:true,helm:"#5a1410",breit:1.8,gr:1.15,auge:"#ffd030"},{flug:true,riese:true,takt:2,k:.7,hoch:440,wert:150}],
  koloss:["Der Eiserne Koloss",1100,200,.6,999,{haut:"#6a6e76",kleid:"#3a3c42",breit:2.1,gr:1.2,kopf:28,helm:"#b8783a",hoerner:true,schulter:"#b8783a",waffe:"stamm",auge:"#ff6020",hose:"#33363c"},{brecher:8,riese:true,takt:2.6,k:.72,hoch:430,wert:300}],
  mutterschiff:["Das Mutterschiff",4000,300,.45,999,{form:"schiff",haut:"#8a94a4",kleid:"#4a2a7a"},{flug:true,riese:true,takt:2,k:.95,hoch:420,wert:1000,rundum:true,ruft:"alien",weit:6}],
});
const altGestalt = gestalt;
const schiffBild = () => vorlage(250, 290, 125, 262, () => { g.scale(.48, .48); oval(0, -190, 230, 70, "#5a6478"); oval(0, -206, 210, 54, "#8a94a4"); oval(0, -236, 92, 56, "#6fe0ff"); oval(-24, -250, 34, 20, "#d8f8ff"); oval(0, -190, 226, 34, "#4a2a7a"); for (let i = -5; i <= 5; i++) { oval(i * 40, -186 + Math.abs(i) * -2, 11, 9, i % 2 ? "#ff5ad0" : "#fff08a"); } poly("#8affb055", [-70, -150], [70, -150], [130, 0], [-130, 0]); });
for (const [id, [name, leben, schaden, v, ab, o, extra]] of Object.entries(NEUE_GEGNER)) if (!ART[id]) {
  const gr = o.gr || 1, augen = o.form === "spinne" ? [[44 * gr,-108 * gr],[70 * gr,-106 * gr]] : o.form === "schiff" ? [[-80,-186],[80,-186]] : [[-15 * gr,-286 * gr],[15 * gr,-286 * gr]];
  ART[id] = art(name, leben, schaden, v, ab, augen, extra); ART[id].bild = id;
}
const altMonsterbild2 = MONSTERBILD;
MONSTERBILD = k => k === "mutterschiff" ? GEGNERBILD[k] ||= schiffBild() : altMonsterbild2(k);
BOSSE = ["rudel","goblinkoenig","orkchef","bergtroll","drache","koloss","L","F"];
const ZEITBOSSE = {3:"rudel", 6:"goblinkoenig", 9:"orkchef", 12:"bergtroll", 15:"drache", 18:"koloss", 21:"koloss", 25:"mutterschiff"};
const bossNamen = () => Object.values(ZEITBOSSE);

// Beschwörer rufen Verstärkung.
let ruferUhr = 0;
function ruferSchritt(dt) {
  if ((ruferUhr += dt) < 6) return; ruferUhr = 0;
  for (const m of [...MONSTER]) if (ART[m.art].ruft && MONSTER.length < maxLebend() + 30) for (let i = 0; i < 2; i++) { const n = neuerFeind(ART[m.art].ruft, m.x + Math.random() - .5, m.y + Math.random() - .5, {blick:1, kraft:m.kraft}); n.max = n.leben = Math.ceil(ART[n.art].leben * staerke(S.w?.aktiv?.stufe || 1) * .6); MONSTER.push(n); effekt({art:"staub", x:n.x, y:n.y, g:.7}); }
}

/* ----- Besondere Nächte und Bosse zum Ende jedes Zeitalters ----- */
const NAECHTE = {blutmond:["🩸 Blutmond","Die Gegner sind wilder, lassen aber doppelt Gold fallen."], nebelnacht:["🌫️ Nebelnacht","Geister und Schleicher kommen aus dem Nichts."], gewitter:["⛈️ Gewitternacht","Blitze treffen die Horde!"]};
const altStarte = starteWelle;
starteWelle = boss => {
  const vorher = S.w?.aktiv;
  altStarte(boss);
  const a = S.w?.aktiv; if (!a || a === vorher || boss) return;
  const nr = S.w.nr;
  a.art = nr >= 4 && nr % 4 === 0 && !ZEITBOSSE[nr] ? "blutmond" : nr >= 5 && nr % 7 === 5 ? "gewitter" : nr >= 5 && Math.random() < .18 ? "nebelnacht" : null;
  if (a.art) melde(`${NAECHTE[a.art][0]}: ${NAECHTE[a.art][1]}`);
  if (a.art === "blutmond") { a.stufe += 1; S.thema = [...S.thema, ...S.thema.slice(0, 2)]; }
  if (a.art === "nebelnacht") S.thema = [...S.thema, ART.geist.ab <= nr ? "geist" : "G", "G"];
  const k = ZEITBOSSE[nr] || (nr > 25 && nr % 3 === 0 ? BOSSE[nr % BOSSE.length] : null);
  if (k) {
    const m = rufeGegner(k, Math.random() * 6.283, a.stufe);
    Object.assign(m, {boss:Math.max(1, Math.floor(nr / 3)), kraft:1 + nr / 40, mass:k === "mutterschiff" ? 1.5 : 1.35}); m.max = m.leben = Math.ceil(ART[k].leben * staerke(nr) * (sanft() ? .3 : 1)); a.zeitboss = k;
    melde(`👹 ${ART[k].name} führt die Horde an!`);
  }
};
let blitzUhr = 0;
function wetterSchritt(dt) {
  const a = S.w?.aktiv;
  document.body.dataset.nacht = a?.art || "";
  if (a?.art === "gewitter" && (blitzUhr += dt) > 1.6 && MONSTER.length) { blitzUhr = 0; const m = MONSTER[Math.floor(Math.random() * MONSTER.length)]; effekt({art:"blitz", x:m.x, y:m.y}); ton("abriss"); triff(m, Math.max(12, m.max * (m.boss ? .03 : .7)), {x:m.x, y:m.y}); }
}
const altTriff2 = triff;
triff = (z, schaden, l) => {
  const lebte = z.leben > 0;
  altTriff2(z, schaden, l);
  if (lebte && z.leben <= 0) {
    if (S.w?.aktiv?.art === "blutmond") S.gold += 2;
    if (z.art === "mutterschiff" && !S.gewonnen) { S.gewonnen = true; erfolg("sieg"); setTimeout(() => melde("🌌 SIEG! Das Mutterschiff ist zerstört. Die Horden kommen weiter: Wie lange hältst du durch?"), 600); S.legendaer = (S.legendaer || 0) + 2; S.wahlen = (S.wahlen || 0) + 2; }
  }
};

/* ----- Weltwunder: je Zeitalter eines ----- */
const WUNDER = {
  steinkreis:["Steinkreis","🪨",0,{holz:200, stein:200},"Alle Erträge +20 %."],
  halle:["Ruhmeshalle","🏟️",2,{holz:300, stein:400, gold:200, bretter:80},"Armee +12 Plätze."],
  weltenbaum:["Weltenbaum","🌳",4,{essen:800, gold:400, mana:40, mondholz:15},"Heilt alle, immerzu."],
  uhrwerk:["Großes Uhrwerk","🕰️",5,{stein:800, gold:800, zahnrad:80, stahl:60},"Alle Betriebe doppelt so schnell."],
  sternentor:["Sternentor","🌀",6,{gold:2000, chips:60, plasma:60, mithril:20},"Armee doppelt so stark."],
};
const hatWunder = k => S.dinge.some(d => d.art === k);
for (const [art_, [name, bild, ab, k, text]] of Object.entries(WUNDER)) { BAUTEN[art_] = {name, bild, ...k, holz:k.holz || 0, stein:k.stein || 0, dauer:40, g:2, hilfe:"Wunder"}; if (ab) AB[art_] = ab; GEBAEUDE.push(art_); EINZIGARTIG.push(art_); TEXTE_STADT[art_] = text; }
platzhalter.steinkreis = vorlage(240, 220, 120, 165, () => { oval(0, 8, 92, 42, "#0004"); oval(0, 6, 80, 36, "#6a7a4a"); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3, x = Math.cos(a) * 66, y = Math.sin(a) * 30; poly("#8a8a84", [x - 11, y], [x - 9, y - 54], [x, y - 62], [x + 10, y - 52], [x + 11, y + 2]); poly("#aaa9a0", [x, y - 62], [x + 10, y - 52], [x + 11, y + 2], [x, y]); oval(x, y - 34, 3, 6, "#6fe0ff"); } oval(0, 4, 16, 8, "#6fe0ff88"); });
zunftBau("halle", {a:116, b:90, h:64, rh:58, hoch:true, tor:true, dach:["#d8a830","#9a741c"], wand:["#c9c2b4","#ece6d8"], fenster:[.25,.75]}, "🏟️", () => { for (const x of [-70, 70]) { linie("#4a3020", 3, [x, -40], [x, -130]); poly("#c4473a", [x, -130], [x + 30, -122], [x, -110]); } });
platzhalter.weltenbaum = vorlage(300, 330, 150, 285, () => { oval(0, 8, 110, 44, "#0005"); poly("#6b4a2a", [-34, 12], [-20, -60], [-28, -140], [0, -120], [26, -150], [20, -60], [36, 12]); linie("#6b4a2a", 16, [-10, -100], [-80, -170]); linie("#6b4a2a", 16, [8, -110], [86, -180]); for (const [x, y, r] of [[-84,-184,46],[88,-194,48],[0,-236,66],[-46,-206,48],[48,-210,50],[0,-182,52]]) { oval(x, y, r, r * .8, "#2f8a5a"); oval(x - 10, y - 12, r * .62, r * .45, "#5fc47a"); } for (let i = 0; i < 26; i++) { const x = Math.sin(i * 7.3) * 118, y = -200 + Math.cos(i * 3.1) * 66; oval(x, y, 4, 4, "#fff6b0"); oval(x, y, 9, 9, "#fff6b044"); } });
platzhalter.uhrwerk = vorlage(240, 320, 120, 275, () => { oval(0, 8, 86, 38, "#0005"); poly("#8a5a3a", [-50, -8], [0, 18], [0, -180], [-50, -206]); poly("#b8794a", [0, 18], [50, -8], [50, -206], [0, -180]); poly("#c8883a", [-56, -204], [0, -176], [56, -204], [0, -262]); oval(24, -148, 25, 29, "#f4ead0"); linie("#222", 3, [24, -148], [24, -170]); linie("#222", 3, [24, -148], [37, -141]); for (const [x, y, r] of [[-26,-118,20],[-24,-62,13],[28,-60,18]]) { for (let i = 0; i < 8; i++) { const a = i * .785; linie("#e8c35a", 6, [x, y], [x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7)]); } oval(x, y, r, r, "#e8c35a"); oval(x, y, r * .4, r * .4, "#6a4a20"); } });
platzhalter.sternentor = vorlage(260, 290, 130, 245, () => { oval(0, 10, 104, 44, "#26384c"); oval(0, 6, 80, 32, "#4fe8ff44"); g.lineWidth = 24; g.strokeStyle = "#8fa4bc"; g.beginPath(); g.ellipse(0, -100, 82, 100, 0, 0, 6.283); g.stroke(); for (let r = 66; r > 8; r -= 14) oval(0, -100, r, r * 1.2, r % 28 > 12 ? "#6a3fd8aa" : "#4fe8ffaa"); oval(0, -100, 12, 15, "#fff"); for (let i = 0; i < 10; i++) { const a = i * .628; oval(Math.cos(a) * 82, -100 + Math.sin(a) * 100, 6, 6, "#ff5ad0"); } });
function wunderSchritt(dt) {
  if (hatWunder("weltenbaum")) { for (const l of S.leute) if (!l.ko && l.leben !== undefined) l.leben = Math.min(maxLeben(l), l.leben + 3 * dt); for (const u of S.armee || []) u.leben = Math.min(soldatLeben(u), u.leben + soldatLeben(u) * .02 * dt); S.glut = Math.min(100, S.glut + .2 * dt); }
}

/* ----- Außenposten an den seltenen Schätzen ----- */
const POSTEN = {holz:150, stein:100, essen:80};
function postenKnoepfe(d) {
  if (d.posten) return [{text:`⛺ Außenposten steht<small>Leben ${Math.ceil(d.pleben)} %</small>`, aus:true}];
  return [{id:"h-posten", text:`⛺ Außenposten errichten<small>${preis(POSTEN)}</small>`, klasse:"gut", aus:!reicht(POSTEN), tun:() => { zahle(POSTEN); d.posten = true; d.pleben = 100; ton("bau"); melde("⛺ Außenposten errichtet. Er sammelt von selbst. Schütze ihn nachts mit Soldaten!"); sichern(); }}];
}
let postenUhr = 0;
function postenSchritt(dt) {
  if ((postenUhr += dt) < 3) return; postenUhr = 0;
  for (const d of S.dinge) {
    if (!d.posten) continue;
    const schutz = (S.armee || []).filter(u => Math.hypot(u.x - d.x, u.y - d.y) < 6).length;
    if (imAlarm() && !sanft()) { d.pleben += schutz >= 2 ? 0 : schutz ? -2 : -4.5; if (d.pleben <= 0) { d.posten = false; melde("💥 Ein Außenposten wurde überrannt!"); ton("abriss"); continue; } }
    else d.pleben = Math.min(100, d.pleben + 2);
    if ((d.ernte = (d.ernte || 0) + 1) >= 4) { d.ernte = 0; gib(SELTENES[d.art][0], 1); effekt({art:"text", x:d.x, y:d.y, text:`+1 ${MAT[SELTENES[d.art][0]][1]}`}); }
  }
}
const altDingBild3 = maleDing;
maleDing = (d, u, v) => {
  altDingBild3(d, u, v);
  if (d.posten) { poly("#8a7356", [u + 26, v + 20], [u + 48, v - 18], [u + 48, v + 28]); poly("#a8906a", [u + 48, v + 28], [u + 48, v - 18], [u + 70, v + 16]); linie("#4a3020", 3, [u + 48, v - 18], [u + 48, v - 44]); poly("#3f74b0", [u + 49, v - 44], [u + 70, v - 39 + Math.sin(t * 3) * 3], [u + 49, v - 31]); if (d.pleben < 99) { g.fillStyle = "#000a"; g.fillRect(u - 22, v - 90, 44, 6); g.fillStyle = "#8ad06a"; g.fillRect(u - 21, v - 89, 42 * d.pleben / 100, 4); } }
};

/* ----- Ereignisse am Tag ----- */
const belohnung = () => 40 + 25 * welle().nr;
const EREIGNISSE = [
  () => ({titel:"🧳 Flüchtlinge", text:"Eine Familie steht frierend am Waldrand und bittet um Aufnahme.", ja:{text:`Aufnehmen (${30 + 5 * welle().nr} 🍞) ➜ 3 Bewohner`, geht:() => S.essen >= 30 + 5 * welle().nr && S.leute.length + 3 <= betten(), tun:() => { S.essen -= 30 + 5 * welle().nr; for (let i = 0; i < 3; i++) neuerBewohner(MITTE - 1 + i, MITTE + 3); }}, nein:{text:"Weiterschicken"}}),
  () => ({titel:"☄️ Sternschnuppe", text:"Etwas ist nicht weit entfernt vom Himmel gefallen und glüht noch.", ja:{text:`Bergen ➜ ${belohnung()} Stein und Gold`, tun:() => { S.stein += belohnung(); S.gold += belohnung(); if (epoche() >= 4) gib("kristall", 8 + welle().nr); }}, nein:{text:"Liegen lassen"}}),
  () => ({titel:"🕯️ Verfluchter Schrein", text:"Ein schwarzer Schrein flüstert: Reichtum, wenn ihr eine härtere Nacht wagt.", ja:{text:"Annehmen: Karte sofort, nächste Nacht stärker", tun:() => { S.wahlen = (S.wahlen || 0) + 1; S.fluch = 1; }}, nein:{text:"Finger weg"}}),
  () => ({titel:"🐫 Karawane", text:"Händler aus der Ferne bieten einen großen Tausch an.", ja:{text:`${belohnung()} 🪵 gegen ${belohnung()} 🪙`, geht:() => S.holz >= belohnung(), tun:() => { const n = belohnung(); S.holz -= n; S.gold += n; }}, nein:{text:`${belohnung()} 🍞 gegen ${belohnung()} 🪨`, geht:() => S.essen >= belohnung(), tun:() => { const n = belohnung(); S.essen -= n; S.stein += n; }}}),
  () => ({titel:"🗺️ Alte Schatzkarte", text:"Ein Kind findet eine Karte unter einem Stein.", ja:{text:"Graben ➜ voller Vorrat", tun:() => gibVorrat(false)}, nein:{text:"Später"}}),
  () => ({titel:"⚔️ Söldner", text:"Fahrende Kämpfer suchen Arbeit.", ja:{text:`Anheuern (${belohnung()} 🪙) ➜ 4 Soldaten`, geht:() => S.gold >= belohnung(), tun:() => { S.gold -= belohnung(); for (let i = 0; i < 4; i++) gefaehrte(i % 2 ? "bogen" : "schwert"); }}, nein:{text:"Ablehnen"}}),
];
function zeigeEreignis() {
  const e = EREIGNISSE[S.ereignis](), kasten = document.getElementById("ereignis");
  document.getElementById("er-titel").textContent = e.titel; document.getElementById("er-text").textContent = e.text;
  document.getElementById("er-knoepfe").replaceChildren(...[e.ja, e.nein].map((w, i) => { const b = knopf(w.text, () => { w.tun?.(); delete S.ereignis; kasten.hidden = true; ton("knopf"); sichern(); anzeige(); }, i ? "" : "an"); b.disabled = !!w.geht && !w.geht(); return b; }));
  kasten.hidden = false;
}
function ereignisSchritt(dt) {
  const kasten = document.getElementById("ereignis");
  if (imAlarm() || S.start) { kasten.hidden = true; return; }
  if (S.ereignis !== undefined) { if (kasten.hidden) zeigeEreignis(); return; }
  if ((S.ereignisUhr = (S.ereignisUhr ?? 150) - dt) <= 0) { S.ereignisUhr = 200 + Math.random() * 100; S.ereignis = Math.floor(Math.random() * EREIGNISSE.length); zeigeEreignis(); ton("schatz"); }
}
// Der Fluch des Schreins macht die nächste Nacht härter.
const altStarte2 = starteWelle;
starteWelle = boss => { altStarte2(boss); const a = S.w?.aktiv; if (a && !boss && S.fluch) { a.stufe += 3; a.rest = Math.round(a.rest * 1.4); a.gesamt = Math.round(a.gesamt * 1.4); S.fluch = 0; } };

/* ----- Erfolge ----- */
const ERFOLGE_KEY = "bonfire-hollow-erfolge";
const ERFOLGE = {
  nacht1:["🌙","Erste Nacht",() => (S.stat?.wellen || 0) >= 1], nacht10:["🌕","Zehn Nächte",() => (S.stat?.wellen || 0) >= 10], nacht25:["🌌","Fünfundzwanzig Nächte",() => (S.stat?.wellen || 0) >= 25],
  tot100:["💀","100 Gegner besiegt",() => (S.stat?.besiegt || 0) >= 100], tot1000:["☠️","1000 Gegner besiegt",() => (S.stat?.besiegt || 0) >= 1000], tot10000:["🏴‍☠️","10 000 Gegner besiegt",() => (S.stat?.besiegt || 0) >= 10000],
  stadt30:["🏘️","30 Bewohner",() => S.leute.length >= 30], stadt100:["🏙️","100 Bewohner",() => S.leute.length >= 100], heer50:["⚔️","50 Soldaten",() => (S.armee || []).length >= 50],
  voelker:["🤝","Alle Völker vereint",() => S.da_elf && S.da_zwerg], drache:["🐉","Drachenfreund",() => S.dracheDa], koenig:["👑","Königszeit",() => epoche() >= 3], magie:["✨","Magiezeit",() => epoche() >= 4], zukunft:["🚀","Zukunft",() => epoche() >= 6],
  wunder:["🏛️","Ein Weltwunder",() => Object.keys(WUNDER).some(hatWunder)], sieg:["🏆","Mutterschiff besiegt",() => S.gewonnen],
};
const erfolge = () => { try { return JSON.parse(localStorage.getItem(ERFOLGE_KEY)) || {}; } catch { return {}; } };
function erfolg(k) { const e = erfolge(); if (e[k]) return; e[k] = 1; try { localStorage.setItem(ERFOLGE_KEY, JSON.stringify(e)); } catch {} melde(`🏅 Erfolg: ${ERFOLGE[k][0]} ${ERFOLGE[k][1]}`); }
let erfolgUhr = 0;

/* ----- Ein Takt ----- */
function zeitalterSchritt(dt) {
  if (document.body.dataset.zeit != epoche()) neueDaecher();
  ruferSchritt(dt); wetterSchritt(dt); wunderSchritt(dt); postenSchritt(dt); ereignisSchritt(dt);
  if ((erfolgUhr += dt) > 3) { erfolgUhr = 0; const e = erfolge(); for (const [k, v] of Object.entries(ERFOLGE)) if (!e[k] && v[2]()) { erfolg(k); break; } }
}
