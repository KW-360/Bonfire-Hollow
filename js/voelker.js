"use strict";
/* ---------- Fantasiewelt: Elfen und Zwerge, Orks, Untote und Bosse, Fallen, Fähigkeiten, Beute ---------- */

/* ----- Neue Gegner, gezeichnet aus wenigen Bausteinen ----- */
// Maße im Entwurf wie bei den alten Monstern: Füße bei (0,0), etwa 350 hoch.
function gestalt(o) {
  return vorlage(250, 290, 125, 262, () => {
    g.scale(.48, .48); g.scale(o.gr || 1, o.gr || 1); g.shadowColor = "rgba(150,180,230,.4)"; g.shadowBlur = 7; g.shadowOffsetX = -2; g.shadowOffsetY = -2;
    const h = o.haut, d = o.dunkel || "#1c1410", k = o.kleid || "#3a2c22";
    const dick = (f, w, ...p) => linie(f, w, ...p), auge_ = (x, y, r = 7) => { oval(x, y, r, r * .7, o.auge || "#ff5030"); oval(x, y, r * .35, r * .35, "#fff6d0"); };
    if (o.form === "spinne") {
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) dick(d, 15, [s * 30, -90 + i * 8], [s * (110 + i * 18), -170 + i * 36], [s * (130 + i * 26), -10 + i * 6]);
      oval(-30, -110, 80, 66, h); oval(-52, -134, 26, 18, k); oval(50, -92, 52, 44, d);
      for (const [x, y, r] of [[44, -108, 8], [70, -106, 8], [34, -86, 5], [84, -88, 5]]) auge_(x, y, r);
      for (const x of [50, 78]) poly("#e8e0c8", [x - 7, -62], [x + 7, -62], [x, -28]);
      return;
    }
    if (o.form === "reiter") {   // Goblin auf Wolf
      for (const [x, p] of [[-80, -18], [-44, 14], [34, -12], [70, 20]]) dick(d, 20, [x, -100], [x + p, -46], [x + p * 1.4, 0]);
      oval(-6, -118, 105, 52, "#4a4250"); poly("#4a4250", [-100, -120], [-160, -186], [-90, -146]);
      oval(98, -150, 46, 36, "#4a4250"); poly("#4a4250", [70, -176], [78, -222], [98, -182]); poly("#2a2430", [112, -148], [176, -132], [116, -114]); auge_(108, -160);
      for (let i = 0; i < 4; i++) poly("#e8e0c8", [128 + i * 11, -134], [136 + i * 11, -134], [132 + i * 11, -116]);
      dick(k, 34, [-20, -160], [-6, -232]); oval(0, -266, 34, 30, h); for (const s of [-1, 1]) poly(h, [s * 26, -280], [s * 80, -296], [s * 30, -254]); auge_(-8, -270); auge_(16, -270);
      dick(h, 13, [-4, -224], [44, -200]); dick("#8a6a40", 9, [20, -170], [110, -300]); poly("#cfd4da", [100, -296], [132, -340], [118, -288]);
      return;
    }
    const b = o.breit || 1, schweb = o.form === "geist";
    if (o.fluegel) for (const s of [-1, 1]) poly(o.fluegel, [s * 20, -240], [s * 170, -340], [s * 140, -250], [s * 165, -200], [s * 100, -214], [s * 110, -160], [s * 20, -190]);
    if (schweb) { g.globalAlpha = .82; poly(h, [-52, -230], [52, -230], [70, -60], [40, -90], [22, -20], [0, -70], [-26, -14], [-40, -88], [-72, -52]); }
    else for (const s of [-1, 1]) { dick(o.hose || d, 30 * b, [s * 24 * b, -130], [s * 34 * b, -68], [s * 38 * b, -10]); oval(s * 44 * b, -6, 24 * b, 11, d); }
    poly(k, [-56 * b, -240], [56 * b, -240], [38 * b, -118], [-38 * b, -118]); if (!schweb) dick("#8a6a30", 13, [-42 * b, -132], [42 * b, -132]);
    if (o.rippen) for (let i = 0; i < 5; i++) dick(h, 7, [-30, -224 + i * 19], [0, -214 + i * 19], [30, -224 + i * 19]);
    for (const s of [-1, 1]) { dick(h, 24 * b, [s * 52 * b, -230], [s * 84 * b, -168], [s * 80 * b, -104]); oval(s * 80 * b, -100, 17 * b, 17 * b, h); if (o.schulter) { oval(s * 58 * b, -238, 28 * b, 22, o.schulter); poly("#d8d0b8", [s * 62 * b, -254], [s * 90 * b, -292], [s * 78 * b, -246]); } }
    const ky = -282, kr = o.kopf || 40;
    if (o.form === "wolf") { oval(0, ky, kr, kr * .9, h); for (const s of [-1, 1]) poly(h, [s * 14, ky - 30], [s * 46, ky - 82], [s * 42, ky - 12]); poly(d, [6, ky - 4], [78, ky + 18], [8, ky + 30]); for (let i = 0; i < 4; i++) poly("#e8e0c8", [22 + i * 12, ky + 14], [30 + i * 12, ky + 15], [26 + i * 12, ky + 32]); }
    else { oval(0, ky, kr, kr * 1.05, h); if (o.ohren) for (const s of [-1, 1]) poly(h, [s * kr * .8, ky - 8], [s * (kr + 52), ky - 34], [s * kr * .8, ky + 14]); }
    if (o.schaedel) { for (const s of [-1, 1]) oval(s * 15, ky - 4, 12, 13, "#0a0608"); poly("#0a0608", [-5, ky + 14], [0, ky + 4], [5, ky + 14]); for (let i = -2; i < 3; i++) dick("#0a0608", 3, [i * 8, ky + 24], [i * 8, ky + 36]); }
    for (const s of [-1, 1]) auge_(s * 15, ky - 4, o.schaedel ? 6 : 8);
    if (o.hauer) for (const s of [-1, 1]) poly("#e8e0c8", [s * 10, ky + 24], [s * 24, ky + 22], [s * 21, ky - 2]);
    else if (!o.schaedel && o.form !== "wolf") dick(d, 5, [-14, ky + 22], [0, ky + 27], [14, ky + 22]);
    if (o.helm) { poly(o.helm, [-kr - 4, ky - 12], [-kr * .7, ky - kr - 16], [0, ky - kr - 30], [kr * .7, ky - kr - 16], [kr + 4, ky - 12]); if (o.hoerner) for (const s of [-1, 1]) poly("#d8d0b8", [s * kr, ky - 24], [s * (kr + 46), ky - 74], [s * (kr - 4), ky - 46]); }
    if (o.krone) poly("#ffd23f", [-30, ky - kr], [-36, ky - kr - 44], [-16, ky - kr - 22], [0, ky - kr - 52], [16, ky - kr - 22], [36, ky - kr - 44], [30, ky - kr]);
    const hx = 80 * b, hy = -100;
    if (o.waffe === "axt") { dick("#6b4424", 13, [hx - 8, hy + 40], [hx + 26, hy - 130]); poly("#cfd4da", [hx + 20, hy - 138], [hx + 82, hy - 156], [hx + 80, hy - 82], [hx + 16, hy - 98]); }
    if (o.waffe === "schwert") { dick("#cfd4da", 17, [hx, hy], [hx + 44, hy - 140]); dick("#6b4424", 11, [hx - 26, hy - 18], [hx + 26, hy + 2]); }
    if (o.waffe === "keule") { dick("#6b4424", 20, [hx, hy + 6], [hx + 36, hy - 110]); oval(hx + 42, hy - 136, 34, 40, "#7a5533"); for (const [x, y] of [[20, -160], [70, -140], [40, -180]]) poly("#cfd4da", [hx + x - 8, hy + y + 20], [hx + x + 8, hy + y + 20], [hx + x, hy + y - 8]); }
    if (o.waffe === "stamm") { dick("#5c3d22", 42, [-120, -96], [130, -200]); oval(134, -202, 24, 26, "#c9a06a"); oval(134, -202, 10, 11, "#8a6a40"); }
  });
}
// [Name, Leben, Schaden, Tempo, ab Nacht, Aussehen, Extras]
const NEUE_GEGNER = {
  gob:["Goblin",3,6,1.5,2,{haut:"#6fa84a",gr:.72,ohren:true,waffe:"schwert",kleid:"#6a4a30",auge:"#ffe040"},{takt:1.3,k:.3}],
  wolfreiter:["Wolfsreiter",8,10,2,4,{form:"reiter",haut:"#6fa84a",kleid:"#6a4a30",auge:"#ffe040"},{sturm:true,wert:4,k:.34}],
  spinne:["Riesenspinne",6,9,1.4,4,{form:"spinne",haut:"#2e2436",kleid:"#8a2a3a"},{wert:3}],
  skelett:["Skelettkrieger",6,9,1,5,{haut:"#ddd6c0",kleid:"#3a3228",hose:"#c8c0a8",schaedel:true,rippen:true,waffe:"schwert",helm:"#6a6a70",auge:"#60d8ff"},{}],
  ork:["Ork",13,13,1,7,{haut:"#5a7a3a",kleid:"#4a2e20",hauer:true,breit:1.25,waffe:"axt",schulter:"#55555c",ohren:false},{wert:4,k:.4}],
  ghul:["Ghul",9,11,1.3,7,{haut:"#8a9a8a",kleid:"#2a2a26",ohren:true,auge:"#b0ff60"},{wert:3}],
  oger:["Oger",40,26,.65,8,{haut:"#a8845a",kleid:"#5a3a26",hauer:true,breit:1.7,gr:1.12,kopf:34,waffe:"keule"},{brecher:3,takt:2.4,wert:10,k:.48}],
  gargoyle:["Gargoyle",10,12,1.5,8,{haut:"#7a7a86",kleid:"#5a5a66",fluegel:"#4a4a58",ohren:true,hauer:true,auge:"#ffb020"},{flug:true,wert:5}],
  berserker:["Ork-Berserker",24,22,1.5,10,{haut:"#7a3a2a",kleid:"#2a1a14",hauer:true,breit:1.3,waffe:"axt",helm:"#2a2a30",hoerner:true,schulter:"#2a2a30"},{sturm:true,takt:1.3,wert:7,k:.42}],
  troll:["Rammtroll",70,34,.7,11,{haut:"#5f7a78",kleid:"#3a3a30",hauer:true,breit:1.7,gr:1.15,kopf:32,waffe:"stamm",ohren:true},{brecher:5,takt:2.6,wert:16,k:.5,hoch:420}],
  werwolf:["Werwolf",20,18,2.1,10,{form:"wolf",haut:"#5a4636",kleid:"#3a2c22",breit:1.15,auge:"#ffe040"},{takt:1.2,wert:7}],
  geist:["Geist",14,13,1.1,11,{form:"geist",haut:"#a8d8e8",kleid:"#6a8aa0",schaedel:true,auge:"#40f0ff"},{flug:true,wert:5}],
  goblinkoenig:["Der Goblinkönig",40,18,1.1,999,{haut:"#6fa84a",kleid:"#8a2030",ohren:true,hauer:true,krone:true,waffe:"schwert",breit:1.15,auge:"#ffe040"},{k:.42,wert:30}],
  orkchef:["Der Orkhäuptling",60,28,.9,999,{haut:"#4f6a30",kleid:"#3a1c14",hauer:true,breit:1.6,waffe:"axt",helm:"#1c1c22",hoerner:true,krone:true,schulter:"#3a3a44"},{brecher:3,k:.52,wert:40}],
  bergtroll:["Der Bergtroll",90,40,.6,999,{haut:"#6a7078",kleid:"#4a4a40",hauer:true,breit:1.9,gr:1.2,kopf:30,waffe:"keule",schulter:"#8a867c"},{brecher:5,riese:true,takt:2.8,k:.62,hoch:430,wert:60}],
  rudel:["Der Rudelführer",26,14,1.8,999,{form:"wolf",haut:"#2a2430",kleid:"#1a1620",breit:1.3,krone:true},{k:.45,wert:20}],
};
const GEGNERBILD = {}, altMonsterbild = MONSTERBILD;
MONSTERBILD = k => NEUE_GEGNER[k] ? GEGNERBILD[k] ||= gestalt(NEUE_GEGNER[k][5]) : altMonsterbild(k);
for (const [id, [name, leben, schaden, v, ab, o, extra]] of Object.entries(NEUE_GEGNER)) {
  const gr = o.gr || 1, augen = o.form === "spinne" ? [[44,-108],[70,-106]] : o.form === "reiter" ? [[-8,-270],[108,-160]] : [[-15 * gr,-286 * gr],[15 * gr,-286 * gr]];
  ART[id] = art(name, leben, schaden, v, ab, augen, extra); ART[id].bild = id;
}
BOSSE = ["rudel","goblinkoenig","orkchef","bergtroll","F","L","U","I","K","Y","Z"];
// Jede Nacht: vor allem die neuen Völker der Dunkelheit, dazu alte Bekannte aus dem Wald.
waehleThema = n => {
  const neu = Object.keys(NEUE_GEGNER).filter(k => ART[k].ab <= n).sort((a, b) => ART[b].ab - ART[a].ab + (Math.random() - .5) * 8).slice(0, 3);
  const alt = Object.keys(ART).filter(k => k.length === 1 && ART[k].ab <= Math.min(n, 4) && !ART[k].riese).sort(() => Math.random() - .5).slice(0, neu.length ? (n < 8 ? 2 : 1) : 4);
  S.thema = [...neu, ...alt].filter(k => !sanft() || !ART[k].brecher); S.themaNacht = n;
  if (!S.thema.length) S.thema = ["A", "gob"];
};

/* ----- Völker ----- */
Object.assign(BAUTEN, {
  elfenhain:{name:"Elfenhain", bild:"🧝", holz:80, stein:20, gold:30, dauer:22, g:2, hilfe:"Elfen ziehen ein"},
  zwergenhalle:{name:"Zwergenhalle", bild:"🧔", holz:60, stein:120, gold:50, dauer:28, g:2, hilfe:"Zwerge ziehen ein"},
});
AB.elfenhain = 1; AB.zwergenhalle = 2; GEBAEUDE.push("elfenhain", "zwergenhalle");
TEXTE_STADT.elfenhain = "Heimat der Elfen: 4 Betten. Schaltet Elfenschützin, Heilerin, Greifenreiter und die Heldin Faelin frei.";
TEXTE_STADT.zwergenhalle = "Heimat der Zwerge: 4 Betten. Schaltet Axtkämpfer, Schildträger, Kanonier und den Helden Borin frei.";
zunftBau("elfenhain", {dach:["#4f9a58","#2f6a3c"], wand:["#d8cfa8","#f4eed2"], a:100, b:78, h:60, rh:56, hoch:true, fenster:[.3,.7]}, "🧝", () => { for (const [x, y, r] of [[-64,-60,26],[66,-66,22],[2,-128,18]]) { oval(x, y, r, r * .8, "#3f8a4a"); oval(x - 6, y - 8, r * .5, r * .35, "#7ac46a"); } });
zunftBau("zwergenhalle", {dach:["#7a706a","#4a4440"], wand:["#8a8078","#aba196"], a:108, b:84, h:46, rh:36, tor:true, kamin:true, fenster:[]}, "🧔", () => { poly("#c9772c", [-8,-86], [8,-86], [12,-68], [-12,-68]); for (const x of [-58,58]) { poly("#6f6c64", [x-12,40], [x-12,-6], [x,-16], [x+12,-6], [x+12,40]); oval(x, -16, 8, 6, "#ffb02e"); } });

/* ----- Neue Kämpfer ----- */
const hatBau = a => S.dinge.some(d => d.art === a);
Object.assign(SOLDAT, {
  elfe:{name:"Elfenschützin", bild:"🧝‍♀️", k:{essen:50, gold:20, bretter:10}, leben:90, schaden:3, takt:.75, reich:8.5, v:2.4, ab:0, haus:"elfenhain", volk:"elf"},
  heilerin:{name:"Elfenheilerin", bild:"💚", k:{essen:60, gold:30, leder:8}, leben:90, schaden:0, takt:1.6, reich:5, v:2.2, ab:0, haus:"elfenhain", volk:"elf", heilt:14},
  axt:{name:"Zwergen-Axtkämpfer", bild:"🪓", k:{essen:60, stein:30, gold:25}, leben:230, schaden:5.5, takt:1, reich:1.3, v:1.8, ab:0, haus:"zwergenhalle", volk:"zwerg"},
  schild:{name:"Zwergen-Schildträger", bild:"🛡️", k:{essen:60, stein:60, leder:15}, leben:650, schaden:2, takt:1.2, reich:1.3, v:1.6, ab:0, haus:"zwergenhalle", volk:"zwerg"},
  kanone:{name:"Zwergen-Kanonier", bild:"💣", k:{stein:80, gold:50, kohle:15}, leben:160, schaden:11, takt:2.8, reich:9, v:1.4, ab:0, haus:"zwergenhalle", volk:"zwerg", flaeche:2},
  paladin:{name:"Paladin", bild:"✝️", k:{essen:150, gold:120, eisen:30, stoff:15}, leben:800, schaden:13, takt:1, reich:1.5, v:2.2, ab:0, epo:3},
  greif:{name:"Greifenreiter", bild:"🦅", k:{essen:200, gold:150, mondholz:5}, leben:450, schaden:11, takt:.9, reich:1.6, v:4.2, ab:0, epo:2, haus:"elfenhain", flug:true},
  faelin:{name:"Heldin Faelin", bild:"🌙", k:{essen:200, gold:150, mondholz:8}, leben:900, schaden:12, takt:.5, reich:9, v:2.8, ab:0, haus:"elfenhain", volk:"elf", eins:true},
  borin:{name:"Held Borin", bild:"🔨", k:{essen:200, gold:150, mithril:8}, leben:2200, schaden:18, takt:1.1, reich:1.6, v:2, ab:0, haus:"zwergenhalle", volk:"zwerg", eins:true, flaeche:1.6},
  // Gefährten: kommen als Beute von Bossen und zählen nicht zur Armee
  wolf:{name:"Wolf", bild:"🐺", k:{}, leben:500, schaden:8, takt:.8, reich:1.3, v:3.6, ab:0, nie:true},
  drache:{name:"Jungdrache", bild:"🐉", k:{}, leben:1500, schaden:16, takt:1.6, reich:6, v:3, ab:0, nie:true, flug:true, flaeche:2},
});
const sperrGrund = (k, s) => s.epo && epoche() < s.epo ? EPOCHEN[s.epo].name : s.haus && !hatBau(s.haus) ? BAUTEN[s.haus].name + " bauen" : meilen() < s.ab ? "Meilenstein " + s.ab : "";
const heerZahl = () => (S.armee || []).filter(u => !SOLDAT[u.typ].nie).length;
const altWerbe = werbe;
werbe = (typ, n = 1) => {
  const s = SOLDAT[typ], grund = sperrGrund(typ, s); if (grund) return melde(`${s.name}: erst ${grund}.`);
  if (s.eins) { if ((S.armee || []).some(u => u.typ === typ)) return melde(`${s.name} ist schon bei euch.`); n = 1; }
  altWerbe(typ, n);
};
function gefaehrte(typ) { const u = {typ, x:MITTE + 1, y:MITTE + 2, blick:1, schlag:0, nr:(S.armeeNr = (S.armeeNr || 0) + 1)}; u.leben = soldatLeben(u); (S.armee ||= []).push(u); }

/* ----- Wie die neuen Kämpfer aussehen ----- */
const altSoldat = maleSoldat;
maleSoldat = (s, u, v) => {
  const d = SOLDAT[s.typ];
  if (["schwert","bogen","ritter","katapult"].includes(s.typ)) return altSoldat(s, u, v);
  const w = s.da ? 0 : Math.sin(t * 9 + s.nr), hieb_ = s.stoss > 0 ? Math.sin(s.stoss / .3 * 3.14) : 0;
  oval(u, v + 7, s.typ === "drache" || s.typ === "greif" ? 26 : 15, 8, "#00000066");
  g.save(); g.translate(u, v + 6); g.scale(s.blick || 1, 1);
  const bein_ = (x, y, p, f, b = 6) => linie(f, b, [x, y], [x + p * 7, 0]);
  if (s.typ === "wolf") {
    for (const [x, p] of [[-14, w], [-7, -w], [9, w], [15, -w]]) bein_(x, -16, p, "#4a4450", 5);
    oval(0, -19, 20, 10, "#6a6474"); poly("#6a6474", [-18, -22], [-33, -34 + w * 3], [-16, -14]); oval(19, -28, 10, 8, "#6a6474"); poly("#6a6474", [13, -33], [16, -46], [22, -34]); poly("#3a3440", [24, -29], [36, -25], [25, -21]); oval(22, -30, 2, 2, "#ffd040"); linie("#c4473a", 3, [11, -26], [15, -18]);
  } else if (s.typ === "drache" || s.typ === "greif") {
    const gross = s.typ === "drache" ? 1 + Math.min(.9, (S.drachenkraft || 0) / 400) : 1, flatter = Math.sin(t * 8 + s.nr) * 16, hoehe = -38 + Math.sin(t * 3) * 4, f = s.typ === "drache" ? ["#b8432c","#7a241a","#e89a4a"] : ["#c9a466","#8a6a3a","#f4ead0"];
    g.scale(gross, gross); g.translate(0, hoehe);
    poly(f[1], [-4, -12], [-46, -40 - flatter], [-28, -8], [-40, 2 - flatter * .4], [-8, 0]);
    oval(0, -2, 22, 12, f[0]); linie(f[0], 7, [-18, 0], [-34, 10], [-46, 2]); linie(f[0], 10, [14, -6], [26, -22]); oval(31, -25, 10, 8, f[s.typ === "greif" ? 2 : 0]); poly(s.typ === "greif" ? "#e8a020" : f[1], [38, -28], [50, -23], [38, -19]); oval(33, -27, 2, 2, "#111");
    poly(f[0], [2, -12], [-30, -54 - flatter], [-6, -36 - flatter * .5], [8, -42 - flatter], [16, -8]);
    if (s.typ === "greif") { ruestung(0, -22, "#3f6a44", "#c3c9d1", "#7ac46a"); }
    else if (hieb_) for (let i = 0; i < 4; i++) oval(48 + i * 12, -22 + i * 3, 5 + i * 2, 4 + i, i % 2 ? "#ffd060" : "#ff6a1a");
  } else {
    const zwerg = d.volk === "zwerg", elf = d.volk === "elf", held = d.eins;
    g.scale(held ? 1.2 : 1, held ? 1.2 : 1);
    if (held) oval(0, -2, 22, 9, "#ffd23f55");
    const huefte = zwerg ? -11 : elf ? -20 : -18, kopfY = zwerg ? -34 : elf ? -46 : -44;
    bein_(-4, huefte, w, "#2c2a30", zwerg ? 8 : 5); bein_(4, huefte, -w, "#3a3840", zwerg ? 8 : 5);
    const farbe = {elfe:"#3f8a4a", heilerin:"#e8f0d8", axt:"#8a4a20", schild:"#5a6470", kanone:"#6a5030", paladin:"#e8e4d8", faelin:"#2f5a9a", borin:"#8a2a22"}[s.typ] || "#555";
    const br = zwerg ? 13 : elf ? 7 : 11;
    if (held || s.typ === "paladin") poly(s.typ === "paladin" ? "#c4473a" : "#e8c35a", [-br, kopfY + 8], [-br - 9, huefte + 10], [-2, huefte + 6]);
    poly(farbe, [-br, kopfY + 9], [br, kopfY + 9], [br - 2, huefte + 3], [-br + 2, huefte + 3]); linie("#e8c35a", 2.5, [-br + 1, huefte - 2], [br - 1, huefte - 2]);
    oval(1, kopfY, zwerg ? 9 : 8, zwerg ? 9 : 8.5, "#f2c296"); oval(5, kopfY - 1, 1.5, 1.8, "#2a1a10");
    if (elf) { poly("#f2c296", [-5, kopfY - 2], [-17, kopfY - 10], [-4, kopfY + 4]); poly(s.typ === "faelin" ? "#eef4ff" : "#f0d070", [-9, kopfY + 1], [-8, kopfY - 11], [6, kopfY - 12], [10, kopfY - 5], [0, kopfY - 6], [-6, kopfY + 14], [-13, kopfY + 12]); }
    else if (zwerg) { poly(s.typ === "borin" ? "#d8d8d8" : "#b0582a", [-6, kopfY + 2], [11, kopfY + 2], [8, kopfY + 17], [2, kopfY + 22], [-3, kopfY + 13]); poly("#8d949c", [-10, kopfY - 3], [-6, kopfY - 12], [3, kopfY - 14], [11, kopfY - 6]); for (const x of [-10, 10]) poly("#e8e0c8", [x, kopfY - 7], [x * 1.7, kopfY - 18], [x * .6, kopfY - 11]); }
    else { oval(1, kopfY - 4, 10, 8, "#d8dce4"); linie("#e8c35a", 2.5, [1, kopfY - 14], [1, kopfY - 2]); }
    const hand = [br + 3, huefte - 8];
    if (s.typ === "elfe" || s.typ === "faelin") { g.strokeStyle = s.typ === "faelin" ? "#bfe0ff" : "#8a5a32"; g.lineWidth = 3; g.beginPath(); g.arc(hand[0] - 2, hand[1] - 6, 18, -1.3, 1.3); g.stroke(); linie("#eee", 1, [hand[0] + 3 - hieb_ * 8, hand[1] - 23], [hand[0] + 3 - hieb_ * 8, hand[1] + 11]); }
    else if (s.typ === "heilerin") { linie("#8a5a32", 3, [hand[0], huefte + 12], [hand[0] + 2, kopfY - 6]); oval(hand[0] + 2, kopfY - 11, 6 + hieb_ * 4, 6 + hieb_ * 4, "#8affb0"); oval(hand[0] + 2, kopfY - 11, 11 + hieb_ * 8, 11 + hieb_ * 8, "#8affb044"); }
    else if (s.typ === "kanone") { linie("#33363c", 11, [-2, huefte - 9], [22, huefte - 16]); oval(23, huefte - 16, 5, 6, "#111"); if (hieb_ > .2) { oval(34, huefte - 19, 12 * hieb_, 9 * hieb_, "#ffb02e"); oval(42, huefte - 26, 9 * hieb_, 8 * hieb_, "#ccc9"); } }
    else {
      g.save(); g.translate(...hand); g.rotate(-1 + hieb_ * 1.9);
      linie("#6b4424", 4, [-4, 0], [18, 0]);
      if (s.typ === "borin") poly("#a9c8e8", [14, -13], [30, -13], [30, 11], [14, 11]); else if (s.typ === "paladin") { linie("#fff4c0", 5, [6, 0], [34, 0]); linie("#e8c35a", 3, [7, -6], [7, 6]); } else poly("#cfd4da", [14, -3], [24, -14], [28, 0], [24, 10], [14, 3]);
      g.restore();
      if (s.typ === "schild") { poly("#4a5a7a", [6, kopfY + 8], [24, kopfY + 6], [23, huefte - 2], [15, huefte + 7], [7, huefte - 2]); oval(15, huefte - 12, 4, 4, "#e8c35a"); }
    }
  }
  g.restore();
  const anteil = s.leben / soldatLeben(s), oben = v - (d.flug ? 112 : 64);
  if (anteil < .98) { g.fillStyle = "#000a"; g.fillRect(u - 16, oben, 32, 5); g.fillStyle = "#6fc3ff"; g.fillRect(u - 15, oben + 1, 30 * Math.max(0, anteil), 3); }
};
// Elfen und Zwerge unter den Bewohnern
const altFigur = figur;
figur = (l, i, pose, ph, hieb) => {
  if (!l.volk) return altFigur(l, i, pose, ph, hieb);
  g.save(); g.scale(l.volk === "zwerg" ? 1.18 : .94, l.volk === "zwerg" ? .84 : 1.08); altFigur(l, i, pose, ph, hieb);
  if (pose !== "liegen") { if (l.volk === "elf") { poly("#f2c296", [-6, -48], [-17, -56], [-6, -42]); } else poly("#b0582a", [-3, -40], [12, -40], [8, -24], [2, -20]); }
  g.restore();
};
function volkSchritt() {
  for (const [haus, volk, namen, gruss] of [["elfenhain", "elf", ["Aelin","Lira","Thalor","Sylva"], "🧝 Die Elfen sind da!"], ["zwergenhalle", "zwerg", ["Durin","Brom","Hilda","Orla"], "🧔 Die Zwerge sind da!"]]) {
    if (S["da_" + volk] || !hatBau(haus)) continue;
    S["da_" + volk] = true; melde(gruss); ton("sieg");
    const d = S.dinge.find(d => d.art === haus);
    for (let i = 0; i < 3; i++) { neuerBewohner(d.x + .5, d.y + 2.2); const l = S.leute.at(-1); l.volk = volk; l.name = namen[Math.floor(Math.random() * namen.length)]; befreie(l); }
  }
}

/* ----- Seltene Schätze draußen: Mondholz und Mithril ----- */
const SELTENES = {mondbaum:["mondholz", "Mondbaum", "Elfenholz, das im Dunkeln leuchtet."], mithrilader:["mithril", "Mithrilader", "Das härteste Metall der Zwerge."]};
for (const [a, [, name, text]] of Object.entries(SELTENES)) { BAUTEN[a] = {name, bild:a === "mondbaum" ? "🌙" : "🔷", g:1}; TEXTE_STADT[a] = text + " Schicke Soldaten hin, sie sammeln es. Mit einem Außenposten geht es von selbst."; }
platzhalter.mondbaum = vorlage(160, 200, 80, 170, () => { oval(0, 4, 42, 16, "#0005"); linie("#5a5a78", 14, [0, 0], [-4, -60], [6, -96]); linie("#5a5a78", 7, [-4, -50], [-34, -86]); linie("#5a5a78", 7, [2, -68], [34, -100]); for (const [x, y, r] of [[-36,-98,24],[34,-112,24],[4,-130,32],[-12,-104,22],[20,-90,18]]) { oval(x, y, r, r * .85, "#6fa8d8"); oval(x - 6, y - 7, r * .55, r * .45, "#c8ecff"); } for (const [x, y] of [[-30,-70],[28,-76],[0,-152]]) { oval(x, y, 10, 10, "#bfe8ff44"); oval(x, y, 3, 3, "#fff"); } });
platzhalter.mithrilader = vorlage(160, 160, 80, 120, () => { oval(0, 6, 56, 22, "#0005"); poly("#6f6c74", [-54, 8], [-40, -40], [-8, -62], [26, -46], [56, 4], [10, 26]); poly("#8a8792", [-40, -40], [-8, -62], [26, -46], [-6, -22]); for (const [x, y, s] of [[-24,-30,1],[8,-50,1.4],[28,-14,.9],[-2,2,.8]]) { poly("#7ae0ff", [x - 9 * s, y], [x, y - 22 * s], [x + 9 * s, y], [x, y + 7 * s]); poly("#e0faff", [x, y - 22 * s], [x + 9 * s, y], [x, y + 7 * s]); } });
const altDingBild = maleDing;
maleDing = (d, u, v) => SELTENES[d.art] ? setze(d.art, u, v) : altDingBild(d, u, v);
function setzeSeltenes() {
  if (S.seltenDa) return; S.seltenDa = true;
  const liste = ["mondbaum","mithrilader","mondbaum","mithrilader","mondbaum","mithrilader"];
  liste.forEach((a, i) => { for (let n = 0; n < 300; n++) {
    const w = i * 1.047 + Math.random() * .8, r = 22 + Math.floor(i / 2) * 8 + Math.random() * 7, x = Math.round(MITTE + Math.cos(w) * r), y = Math.round(MITTE + Math.sin(w) * r);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || belegt(x, y)) continue;
    lege({art:a, x, y, ruhe:0}); break;
  } });
}
let seltenUhr = 0;
function seltenSchritt(dt) {
  if ((seltenUhr += dt) < 6) return; seltenUhr = 0;
  for (const d of S.dinge) {
    const s = SELTENES[d.art]; if (!s) continue;
    const n = Math.min(3, (S.armee || []).filter(u => Math.hypot(u.x - d.x, u.y - d.y) < 4.5).length); if (!n || d.posten) continue;
    gib(s[0], n); effekt({art:"text", x:d.x, y:d.y, text:`+${n} ${MAT[s[0]][1]}`});
    if (!S.seltenGesehen) { S.seltenGesehen = true; melde(`${MAT[s[0]][1]} ${MAT[s[0]][0]}! Solange Soldaten hier stehen, sammeln sie es.`); }
  }
}

/* ----- Fallen ----- */
const FALLEN = {stachel:{name:"Stachelgrube", bild:"🔺", holz:12, stein:4}, oelfass:{name:"Ölfass", bild:"🛢️", holz:20, gold:8}, mine:{name:"Sprengfalle", bild:"💥", stein:30, gold:25}};
for (const [a, f] of Object.entries(FALLEN)) BAUTEN[a] = {...f, dauer:1, g:1, hilfe:"je Stück"};
AB.mine = 2;
const istFalle = d => !!d && !!FALLEN[d.art];
platzhalter.stachel = vorlage(100, 70, 50, 48, () => { oval(0, 0, 38, 18, "#2a1c10"); for (const [x, y] of [[-20,-2],[-6,-8],[10,-6],[22,0],[-12,6],[4,4],[16,9]]) { poly("#b9bec4", [x - 4, y], [x, y - 18], [x + 4, y]); poly("#e8ecf2", [x, y - 18], [x + 4, y], [x, y]); } });
platzhalter.oelfass = vorlage(80, 90, 40, 66, () => { oval(0, 3, 22, 9, "#0005"); form("#8a4a20", () => g.roundRect(-17, -40, 34, 42, 9)); for (const y of [-31, -9]) linie("#3b2515", 3, [-17, y], [17, y]); oval(0, -40, 14, 6, "#2a1a0c"); poly("#ffb02e", [-6, -16], [0, -29], [6, -16], [0, -11]); });
platzhalter.mine = vorlage(80, 60, 40, 40, () => { oval(0, 0, 22, 11, "#3a3a40"); oval(0, -4, 14, 7, "#55555c"); oval(0, -8, 5, 3, "#ff4030"); });
const altFallenBild = maleDing;
maleDing = (d, u, v) => FALLEN[d.art] ? setze(d.art, u, v) : altFallenBild(d, u, v);
function sprengt(d, weite, schaden) {
  nimm(d); ton("abriss"); effekt({art:"lodern", x:d.x + .5, y:d.y + .5}); effekt({art:"staub", x:d.x, y:d.y, g:weite / 1.4});
  for (const m of [...MONSTER]) if (Math.hypot(m.x - d.x, m.y - d.y) < weite) triff(m, schaden, {x:d.x, y:d.y});
}
let fallenUhr = 0;
function fallenSchritt(dt) {
  if ((fallenUhr += dt) < .25 || !MONSTER.length) return; fallenUhr = 0;
  const wucht = kraft() * (1 + .2 * stufeVon("tuerme")) * (1 + .5 * epoche());
  for (const d of S.dinge.filter(istFalle)) {
    const drauf = MONSTER.filter(m => !ART[m.art].flug && Math.hypot(m.x - d.x, m.y - d.y) < .75); if (!drauf.length) continue;
    if (d.art === "stachel") { for (const m of drauf) triff(m, 2 * wucht, {x:d.x, y:d.y}); if ((d.abnutz = (d.abnutz || 0) + 1) > 150) nimm(d); }
    else if (d.art === "oelfass") sprengt(d, 2.4, 9 * wucht);
    else sprengt(d, 3.2, 30 * wucht);
  }
}

/* ----- Heldenfähigkeiten ----- */
const held_ = () => S.leute.find(istHeld);
const FAEHIG = {
  wirbel:{name:"Wirbelschlag", bild:"🌀", cd:25, tun:h => { for (const m of [...MONSTER]) if (Math.hypot(m.x - h.x, m.y - h.y) < 3.5) triff(m, 14 * machtWert(), h); effekt({art:"staub", x:h.x, y:h.y, g:2.6}); effekt({art:"lodern", x:h.x + .5, y:h.y + .5}); }},
  meteor:{name:"Meteor", bild:"☄️", cd:50, tun:h => { // dorthin, wo es am dichtesten ist
    let ziel = null, beste = 0; for (const m of MONSTER.filter((_, i) => i % 3 === 0 || MONSTER.length < 40)) { const n = MONSTER.reduce((s, o) => s + (Math.hypot(o.x - m.x, o.y - m.y) < 4), 0) + (m.boss ? 8 : 0); if (n > beste) { beste = n; ziel = m; } }
    const [x, y] = ziel ? [ziel.x, ziel.y] : [h.x, h.y];
    for (const m of [...MONSTER]) if (Math.hypot(m.x - x, m.y - y) < 4.2) triff(m, 30 * machtWert(), h);
    for (let i = 0; i < 6; i++) effekt({art:"lodern", x:x + Math.random() * 4 - 2, y:y + Math.random() * 4 - 2}); effekt({art:"staub", x, y, g:3.4}); meteorBild = {x, y, t:uhr}; }},
  heilruf:{name:"Heilruf", bild:"💚", cd:40, tun:() => { for (const l of S.leute) { l.ko = 0; l.leben = maxLeben(l); } for (const u of S.armee || []) u.leben = soldatLeben(u); S.glut = Math.min(100, S.glut + 30); effekt({art:"lodern", x:MITTE + .5, y:MITTE + .5}); }},
};
let meteorBild = null;
const beuteZahl = k => (S.beute || []).filter(b => b === k).length;
const machtWert = () => kraft() * (1 + .12 * (held_() ? heldStufe() : 1)) * (1 + .4 * beuteZahl("klinge")) * (1 + .2 * stufeVon("heldkraft"));
const faehigPause = k => FAEHIG[k].cd * .8 ** Math.min(3, beuteZahl("ring"));
function zaubere(k) {
  const h = held_(); if (!h || h.ko || (S.cd?.[k] || 0) > 0) return;
  FAEHIG[k].tun(h); (S.cd ||= {})[k] = faehigPause(k); ton(k === "heilruf" ? "sieg" : "abriss"); melde(`${FAEHIG[k].bild} ${FAEHIG[k].name}!`); faehigAnzeige();
}
const faehigKasten = document.getElementById("faehig");
faehigKasten.replaceChildren(...Object.entries(FAEHIG).map(([k, f]) => { const b = document.createElement("button"); b.id = "f-" + k; b.className = "tafel"; b.innerHTML = `<span>${f.bild}</span><small></small>`; b.title = f.name; b.onclick = () => zaubere(k); return b; }));
function faehigAnzeige() {
  faehigKasten.hidden = !(MONSTER.length && held_() && !S.start);
  if (faehigKasten.hidden) return;
  for (const k in FAEHIG) { const b = document.getElementById("f-" + k), rest = Math.ceil(S.cd?.[k] || 0); b.disabled = rest > 0 || !!held_().ko; b.lastChild.textContent = rest > 0 ? rest + " s" : FAEHIG[k].name; }
}
function maleMeteor() {
  if (!meteorBild) return; const p = (uhr - meteorBild.t) / .5; if (p > 1) { meteorBild = null; return; }
  g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0); const [u, v] = schirm(meteorBild.x, meteorBild.y);
  if (p < .6) { const q = 1 - p / .6; oval(u + 300 * q, v - 420 * q, 20 * kam.z, 20 * kam.z, "#ff7a1a"); linie("#ffb02e99", 14 * kam.z, [u + 300 * q, v - 420 * q], [u + 420 * q, v - 590 * q]); }
  else { g.globalAlpha = 1 - (p - .6) / .4; oval(u, v, 190 * kam.z * p, 95 * kam.z * p, "#ffb02e88"); oval(u, v, 100 * kam.z * p, 50 * kam.z * p, "#fff2c0"); }
  g.restore();
}

/* ----- Beute von Bossen ----- */
const BEUTE = {klinge:["🗡️","Runenklinge","Fähigkeiten +40 % Wucht"], ring:["💍","Ring der Eile","Fähigkeiten laden schneller"], panzer:["🦺","Drachenschuppen","Armee +15 % Leben"], banner:["🚩","Kriegsbanner","Armee +15 % Schaden"], krone:["👑","Krone der Hollow","Alle Erträge +15 %"]};
function beuteVon(z) {
  const nr = z.boss;
  if (nr === 1 && !S.wolfDa) { S.wolfDa = true; gefaehrte("wolf"); return melde("🐺 Ein Wolfsjunges folgt dir jetzt!"); }
  if (nr >= 3 && !S.dracheDa) { S.dracheDa = true; gefaehrte("drache"); return melde("🐉 Ein Drachenei schlüpft: Dein Jungdrache wächst mit jedem Sieg!"); }
  const k = Object.keys(BEUTE)[(nr * 7 + (S.beute?.length || 0)) % 5]; (S.beute ||= []).push(k); melde(`${BEUTE[k][0]} Beute: ${BEUTE[k][1]} (${BEUTE[k][2]})`);
}
const altTriff = triff;
triff = (z, schaden, l) => {
  const lebte = z.leben > 0 && !!z.boss;
  altTriff(z, schaden, l);
  if (z.leben <= 0) { if (S.dracheDa) S.drachenkraft = (S.drachenkraft || 0) + 1; if (lebte) beuteVon(z); }
};

/* ----- Ein Takt ----- */
function voelkerSchritt(dt) {
  for (const k in S.cd || {}) if (S.cd[k] > 0) S.cd[k] -= dt;
  if (!S.start) setzeSeltenes();
  volkSchritt(); seltenSchritt(dt); fallenSchritt(dt); faehigAnzeige();
}
