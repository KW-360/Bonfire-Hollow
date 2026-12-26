"use strict";
/* ---------- Gebäude im Stil A: Fachwerk mit Ziegeln, schräg auf dem Feld ---------- */
const SCHORNSTEIN = {}, FENSTER = {}, FLUEGEL = [0, -96], neuBild = {};
let epochenDach = null;
let zeitStil = 0;   // 0 Fachwerk, 4 Magie, 5 Dampf, 6 Neon
const STILE = {4:{wand:["#b8a8d8","#e4d8f8"], balken:"#4a2a7a", licht:"#c8f0ff"}, 5:{wand:["#8a4a34","#b0664a"], balken:"#33363c", licht:"#ffc860"}, 6:{wand:["#5a6a84","#a8bcd4"], balken:"#38e0ff", licht:"#b8ffff"}};
{
  const misch2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], heb = (p, h) => [p[0], p[1] - h];
  const flaeche = (a, b, h) => (u, v) => heb(misch2(a, b, u), v * h);
  const feld = (q, f, u0, v0, u1, v1) => poly(f, q(u0,v0), q(u1,v0), q(u1,v1), q(u0,v1));
  let z = zufall(3);
  function wand(q, dunkel, fach, toene = ["#cdb98e","#efe0bd"]) {
    const stil = STILE[zeitStil]; if (stil) toene = stil.wand;
    feld(q, toene[dunkel ? 0 : 1], 0, 0, 1, 1);
    const k = stil?.balken || "#5a3b24";
    for (const u of [0,.33,.67,1]) linie(k, 3.6, q(u,0), q(u,1));
    for (const v of fach) linie(k, 3.6, q(0,v), q(1,v));
    linie(k, 2.4, q(0,fach[1]), q(.33,1)); linie(k, 2.4, q(1,fach[1]), q(.67,1));
  }
  const fenster = (q, u, v) => { feld(q, "#3b2515", u-.1, v-.03, u+.1, v+.27); feld(q, STILE[zeitStil]?.licht || "#ffd36b", u-.07, v, u+.07, v+.23); linie("#3b2515", 1.4, q(u,v), q(u,v+.23)); linie("#3b2515", 1.4, q(u-.07,v+.12), q(u+.07,v+.12)); };
  const tuer = (q, u, w, h) => { feld(q, "#3b2515", u-w/2-.03, 0, u+w/2+.03, h+.05); feld(q, "#7a4a26", u-w/2, 0, u+w/2, h); for (let i = 1; i < 4; i++) linie("#00000055", 1.2, q(u-w/2+w*i/4,0), q(u-w/2+w*i/4,h)); oval(...q(u+w/2-.06,.3), 2, 2, "#e8c35a"); };
  const ZIEGEL = ["#9c4a35","#5f2b1f"], BRAUN = ["#75533a","#46301f"], BLAU = ["#4d6178","#313f50"], STROH = ["#b89550","#6e5328"];
  // Haus mit Satteldach; (0,0) ist die Mitte der Grundfläche.
  function haus(name, o) {
    const a = o.a || 92, b = o.b || 72, h = o.h || 46, rh = o.rh || 42, ov = 8;
    const x = -(a - b) * .435, y = (a + b) * .215;
    const S0 = [x, y], L = [x - b*.87, y - b*.43], R = [x + a*.87, y - a*.43];
    poly("#6f6c64", L, S0, heb(S0,11), heb(L,11)); poly("#8f8b80", S0, R, heb(R,11), heb(S0,11));
    for (const [p, q_] of [[L,S0],[S0,R]]) { const f = flaeche(p, q_, 11); linie("#0005", 1, f(0,.5), f(1,.5)); for (let i = 1; i < 9; i++) { linie("#0005", 1, f(i/9,.5), f(i/9,1)); linie("#0005", 1, f((i-.5)/9,0), f((i-.5)/9,.5)); poly(z() < .5 ? "#fff2" : "#0002", f((i-1)/9,.55), f(i/9 - .02,.55), f(i/9 - .02,.95), f((i-1)/9,.95)); } }
    const l = heb(L,11), s = heb(S0,11), r = heb(R,11), links = flaeche(l, s, h), rechts = flaeche(s, r, h);
    const fach = o.hoch ? [0,.48,1] : [0,.52,1];
    wand(links, true, fach, o.wand); wand(rechts, false, fach, o.wand);
    for (const f of [links, rechts]) { for (let i = 0; i < 26; i++) { const [px_, py_] = f(z(), z() * .95); oval(px_, py_, 1 + z() * 4, 1 + z() * 2.5, z() < .6 ? "#6a4a2a1c" : "#ffffff22"); } poly("#2a1a0c2e", f(0,.82), f(1,.82), f(1,1), f(0,1)); poly("#3a2a1622", f(0,0), f(1,0), f(1,.12), f(0,.12)); }
    const spitze = heb(misch2(l, s, .5), h + rh), hinten = [spitze[0] + a*.87, spitze[1] - a*.43];
    poly(o.wand?.[0] || "#cdb98e", heb(l,h), heb(s,h), spitze); linie("#5a3b24", 3.4, heb(l,h), spitze, heb(s,h)); linie("#5a3b24", 3, misch2(heb(l,h), heb(s,h), .5), spitze);
    tuer(links, .5, o.tor ? .5 : .3, o.tor ? .7 : o.hoch ? .42 : .62);
    FENSTER[name] = [];
    for (const u of o.fenster || [.28,.72]) for (const v of o.hoch ? [.14,.6] : [.4]) { fenster(rechts, u, v); FENSTER[name].push(rechts(u, v + .1)); }
    const raus = [-ov*.87, ov*.43], weg = [ov*.87, -ov*.43], eL = heb(s,h), eR = heb(r,h);
    const A = [spitze[0]+raus[0], spitze[1]+raus[1]-3], B = [hinten[0]+weg[0], hinten[1]+weg[1]-3], C = [eR[0]+weg[0]+5, eR[1]+weg[1]+8], D = [eL[0]+raus[0]+5, eL[1]+raus[1]+8], E = [heb(l,h)[0]+raus[0]-7, heb(l,h)[1]+raus[1]+5];
    poly("#00000055", [D[0],D[1]+5], [C[0],C[1]+5], C, D);
    const q = (u, v) => misch2(misch2(D, C, u), misch2(A, B, u), v);
    const farbe = (zeitStil ? epochenDach : !o.stroh && !o.fest && epochenDach) || o.dach || ZIEGEL;
    poly(farbe[0], D, C, B, A);
    g.save(); g.beginPath(); g.moveTo(...D); for (const p of [C,B,A]) g.lineTo(...p); g.closePath(); g.clip();
    const reihen = o.stroh ? 6 : 11;
    for (let i = 0; i < reihen; i++) { const v = i/reihen; linie("#00000055", 2.2, q(0,v), q(1,v)); const n = o.stroh ? 60 : 17; for (let j = 0; j <= n; j++) { const u = (j + (i%2)*.5)/n; if (!o.stroh) poly(["#0000002e","#ffffff1c","#00000012","#4a6a2a26","#00000000"][Math.floor(z()*5)], q(u,v), q(u+1/n,v), q(u+1/n, v+1/reihen), q(u, v+1/reihen)); if (o.stroh) linie(z() < .5 ? "#00000033" : "#ffffff55", 1.4, q(u, v+.02), q(u + z()*.02, v + 1/reihen + .02)); else { linie("#00000040", 1.4, q(u,v), q(u, v+1/reihen)); if (z() < .3) poly("#ffffff22", q(u,v), q(u+1/n,v), q(u+1/n, v+1/reihen), q(u, v+1/reihen)); } } }
    g.restore();
    linie(farbe[1], 6, E, A, D); linie(farbe[1], 5, D, C); linie(farbe[1], 7, A, B);
    if (zeitStil >= 6) { for (const v of [.02,.5]) linie("#38e0ff", 3, q(0,v), q(1,v)); const [ax, ay] = q(.5, 1); linie("#cfd8e0", 2.5, [ax, ay], [ax, ay - 30]); oval(ax, ay - 32, 4, 4, "#ff5ad0"); }
    else if (zeitStil === 5) { const [ax, ay] = q(.25, .7); poly("#5a3a2a", [ax-7,ay+4], [ax+7,ay-4], [ax+7,ay-36], [ax-7,ay-28]); oval(ax, ay - 33, 8, 4, "#1c1410"); }
    else if (zeitStil === 4) { const [ax, ay] = q(.5, 1); poly("#c9a0ff", [ax-6,ay-8], [ax,ay-30], [ax+6,ay-8], [ax,ay]); oval(ax, ay - 14, 13, 16, "#c9a0ff33"); }
    if (o.kamin) { const [cx, cy] = q(.68, .72); poly("#8f8d86", [cx-8,cy+5], [cx+8,cy-3], [cx+8,cy-28], [cx-8,cy-20]); poly("#a9a79f", [cx-8,cy-20], [cx+8,cy-28], [cx+2,cy-33], [cx-13,cy-25]); SCHORNSTEIN[name] = [cx, cy - 34]; }
    return {links, rechts, L, S0, R, A, B};
  }
  const bild = (name, male) => (neuBild[name] = () => platzhalter[name] = vorlage(240, 280, 120, 225, () => { z = zufall(name.length * 977); male(); }))();
  const fass = (x, y) => { form("#a06c3a", () => g.roundRect(x-8, y-20, 16, 22, 5)); for (const d of [-15,-5]) linie("#3b2515", 2, [x-8,y+d], [x+8,y+d]); oval(x, y-20, 7, 3, "#d8a86a"); };
  const sack = (x, y) => { oval(x, y-7, 9, 10, "#d9c08c"); oval(x-3, y-10, 3.5, 4.5, "#f0ddb0"); oval(x, y-17, 3.5, 3, "#b99a62"); };
  const holz = (x, y) => { for (const [r, n] of [[0,3],[1,2],[2,1]]) for (let i = 0; i < n; i++) { const a = x+i*11+r*5.5, b = y-r*9-i*3; linie("#7a4c28", 9, [a,b], [a+16,b-8]); oval(a, b, 4.5, 4.8, "#e0b478"); } };

  bild("kate", () => { haus("kate", {a:64, b:56, h:34, rh:36, dach:STROH, stroh:true, fenster:[.5]}); fass(-48, 16); });
  bild("haus", () => { haus("haus", {kamin:true}); fass(-62, 12); });
  bild("grosshaus", () => { haus("grosshaus", {a:94, b:74, h:74, rh:44, hoch:true, kamin:true, fenster:[.2,.5,.8]}); });
  bild("holzlager", () => { haus("holzlager", {dach:BRAUN, tor:true, fenster:[], h:30, rh:30}); holz(30, 34); holz(-58, 16); holz(-40, 30); holz(52, 16); });
  bild("kornspeicher", () => { haus("kornspeicher", {dach:STROH, stroh:true, fenster:[.5], h:52, a:40, b:34}); sack(-44, 24); sack(-28, 32); sack(34, 30); fass(50, 14); });
  bild("erzlager", () => { haus("erzlager", {dach:ZIEGEL, tor:true, fenster:[], h:30}); for (const [x, y, f] of [[-60,18,"#a9a7a0"],[-46,28,"#8f8d86"],[-52,8,"#b9b7b0"],[40,30,"#ffd23f"],[52,22,"#e0ae2a"],[30,38,"#a9a7a0"]]) poly(f, [x-11,y], [x-6,y-13], [x+5,y-15], [x+11,y-4], [x+2,y+5]); });
  bild("lager", () => { haus("lager", {dach:BRAUN, tor:true, fenster:[.5], h:42}); fass(-66, 8); fass(-52, 20); sack(-32, 30); holz(30, 30); });
  bild("latrine", () => { haus("latrine", {a:32, b:30, h:40, rh:22, dach:BRAUN, fenster:[]}); });
  bild("stall", () => { haus("stall", {dach:STROH, stroh:true, tor:true, h:38, fenster:[.3,.7]}); for (let i = 0; i < 6; i++) { const x = 8 + i*13, y = 40 - i*6.5; linie("#8a5c34", 4, [x,y], [x,y-15]); } linie("#a5754a", 3, [8,30], [73,-2]); linie("#a5754a", 3, [8,37], [73,5]); oval(-60, 16, 16, 10, "#e0c060"); });
  bild("baeckerei", () => { haus("baeckerei", {dach:ZIEGEL, kamin:true, fenster:[.3,.72]}); form("#9a877b", () => g.roundRect(-72, -8, 30, 28, 14)); form("#2a1c10", () => g.roundRect(-65, 2, 16, 16, 8)); oval(-57, 13, 5, 5, "#ff8a1f"); oval(30, 24, 8, 5, "#c8863a"); oval(46, 16, 8, 5, "#c8863a"); });
  bild("fischerhuette", () => { haus("fischerhuette", {a:70, b:58, h:36, rh:34, dach:BLAU, fenster:[.5]}); linie("#7a5533", 2.6, [-58,18], [-44,-50]); linie("#cccccc", 1, [-44,-50], [-72,-6]); for (const [x,y] of [[36,24],[52,16]]) { oval(x, y, 9, 4, "#7fa8c4", -.4); poly("#7fa8c4", [x-13,y], [x-7,y+2], [x-12,y+8]); } fass(-44, 28); });
  bild("jagdhuette", () => { const p = haus("jagdhuette", {a:74, b:62, h:38, rh:40, dach:BRAUN, fenster:[.5]}); const [x, y] = p.links(.5, 1.25); oval(x, y, 8, 6, "#e8dcc0"); for (const s of [-1,1]) linie("#e8dcc0", 2.4, [x+s*5,y-4], [x+s*17,y-12], [x+s*14,y-22]); linie("#6b4424", 3, [42,24], [42,-6]); linie("#6b4424", 3, [68,11], [68,-19]); linie("#6b4424", 3, [42,-6], [68,-19]); poly("#b77c45", [46,-8], [64,-17], [62,10], [50,14]); });
  bild("werkbank", () => {
    for (const [x, y] of [[-52,-4],[8,-34],[58,-8]]) linie("#6b4424", 6, [x,y], [x,y-52]);
    poly("#c08a50", [-40,-6], [6,-28], [34,-14], [-12,8]); for (const [x,y] of [[-36,-4],[-12,8],[30,-12]]) linie("#6b4424", 4, [x,y], [x,y+16]);
    linie("#7a5533", 3.5, [-16,-12], [-2,-26]); linie("#b9bec4", 8, [-6,-30], [4,-20]); linie("#d5d9dd", 2.6, [6,-12], [22,-20]); holz(-40, 30);
    poly("#6d7278", [34,8], [62,8], [55,15], [52,15], [52,24], [58,29], [38,29], [44,24], [44,15]);
    poly(BRAUN[0], [-70,-50], [-2,-18], [-2,-28]); poly(BRAUN[0], [-70,-52], [8,-98], [78,-60], [0,-14]); for (let i = 1; i < 6; i++) linie("#00000044", 2, misch2([-70,-52],[8,-98],i/6), misch2([0,-14],[78,-60],i/6)); linie(BRAUN[1], 5, [-70,-52], [0,-14], [78,-60], [8,-98], [-70,-52]);
  });
  bild("wachhaus", () => {
    const s = 30, h = 96, L = [-s,2], S0 = [0,17], R = [s,2];
    wand(flaeche(L,S0,h), true, [0,.33,.66,1]); wand(flaeche(S0,R,h), false, [0,.33,.66,1]);
    tuer(flaeche(L,S0,h), .5, .42, .3); const q = flaeche(S0,R,h); fenster(q, .5, .48); FENSTER.wachhaus = [q(.5,.55)];
    const t0 = [0,-h+2], sp = [0,-h-66];
    poly(BLAU[1], [-44,-h-14], [0,-h+10], sp); poly(BLAU[0], [0,-h+10], [44,-h-14], sp);
    for (let i = 1; i < 6; i++) linie("#00000044", 2, misch2([-44,-h-14], sp, i/6), misch2([0,-h+10], sp, i/6), misch2([44,-h-14], sp, i/6));
    linie("#3b2515", 3, sp, [0,-h-92]); poly("#d9452e", [0,-h-92], [28,-h-85], [0,-h-77]);
    oval(-15, -20, 9, 11, "#b03a2a"); oval(-15, -20, 3.5, 3.5, "#e8c35a");
  });
  bild("muehle", () => {
    const L = [-44,0], S0 = [0,22], R = [44,0];
    poly("#cdb98e", L, S0, [0,-92], [-28,-104]); poly("#efe0bd", S0, R, [28,-104], [0,-92]);
    for (const [a, b] of [[L,[-28,-104]],[S0,[0,-92]],[R,[28,-104]]]) linie("#5a3b24", 4, a, b);
    linie("#5a3b24", 3.5, [-37,-46], [0,-28], [37,-46]); linie("#5a3b24", 3, [-44,0], [-14,-38]); linie("#5a3b24", 3, [44,0], [14,-38]);
    const q = flaeche(L, S0, 50); tuer(q, .5, .34, .7);
    poly(ZIEGEL[1], [-36,-100], [0,-84], [0,-140]); poly(ZIEGEL[0], [0,-84], [36,-100], [0,-140]);
    for (let i = 1; i < 5; i++) linie("#00000044", 2, misch2([-36,-100],[0,-140],i/5), misch2([0,-84],[0,-140],i/5), misch2([36,-100],[0,-140],i/5));
    sack(34, 22); sack(48, 14);
  });

  // Jedes Haus sieht anders aus: Dach, Wände und Zuschnitt wechseln.
  const DAECHER = [ZIEGEL, BRAUN, BLAU, ["#5f8a4a","#3f6132"], ["#7a7f8a","#535762"], ["#a4466a","#70304a"]];
  const WAENDE = [["#cdb98e","#efe0bd"], ["#d9d2c4","#f6f1e6"], ["#c9a06a","#e3bd85"], ["#b9887a","#dcab9a"], ["#9aa9b5","#c3d0da"], ["#cdb060","#ecd58a"]];
  DAECHER.forEach((dach, i) => {
    const wandf = WAENDE[(i * 5 + 1) % 6];
    bild("kate_" + i, () => { haus("kate_" + i, {a:58 + i % 3 * 7, b:52 + i % 2 * 8, h:32 + i % 3 * 3, rh:34 + i % 2 * 5, dach:i % 3 ? dach : STROH, stroh:!(i % 3), wand:wandf, fenster:[.5], fest:true}); if (i % 2) fass(-46, 16); else sack(-46, 20); });
    bild("haus_" + i, () => { haus("haus_" + i, {a:84 + i % 3 * 7, h:42 + i % 3 * 6, rh:38 + i % 2 * 8, dach, wand:wandf, kamin:i % 2 === 0, fenster:i % 3 === 1 ? [.2,.5,.8] : [.28,.72], fest:true}); if (i % 2) fass(-62, 12); else holz(-70, 8); });
    bild("grosshaus_" + i, () => { haus("grosshaus_" + i, {a:94, b:74, h:68 + i % 3 * 8, rh:40 + i % 2 * 10, hoch:true, kamin:true, fenster:i % 2 ? [.2,.5,.8] : [.3,.7], dach, wand:wandf, fest:true}); });
  });
  const turm = (x, y, w, h, dach, spitz, stein = ["#a9a79f","#d5d2c9"]) => {
    poly(stein[0], [x-w,y-w*.5], [x,y], [x,y-h], [x-w,y-h-w*.5]); poly(stein[1], [x,y], [x+w,y-w*.5], [x+w,y-h-w*.5], [x,y-h]);
    poly(dach[1], [x-w-4,y-h-w*.5], [x,y-h+4], [x,y-h-spitz]); poly(dach[0], [x,y-h+4], [x+w+4,y-h-w*.5], [x,y-h-spitz]);
    oval(x + w * .5, y - h + 16, 4, 7, "#3b2515"); oval(x + w * .5, y - h + 16, 2.5, 5, "#ffd36b");
  };
  const kreuz = (x, y) => { linie("#e8c35a", 3, [x,y], [x,y-18]); linie("#e8c35a", 3, [x-6,y-12], [x+6,y-12]); };
  const schildchen = (x, y, zeichen) => { linie("#5a3b24", 3, [x, y], [x, y - 26]); form("#f4ead2", () => g.roundRect(x - 13, y - 46, 26, 22, 5)); g.font = "15px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(zeichen, x, y - 34); };
  const STEIN = ["#b9b7ae","#dedbd2"];
  const zunft = (name, o, zeichen, extra) => bild(name, () => { haus(name, {fest:true, ...o}); extra?.(); schildchen(-64, 26, zeichen); });
  globalThis.zunftBau = zunft; globalThis.DACHFARBEN = {BRAUN, BLAU, ZIEGEL, STROH, DAECHER, WAENDE};
  zunft("herrenhaus", {a:104, b:80, h:78, rh:46, hoch:true, kamin:true, dach:BLAU, wand:WAENDE[1], fenster:[.18,.4,.62,.84]}, "🏘️");
  zunft("winzer", {dach:DAECHER[5], wand:WAENDE[5], tor:true, fenster:[.6]}, "🍇", () => { fass(36, 30); fass(54, 22); fass(45, 40); });
  zunft("saegewerk", {dach:BRAUN, wand:["#8a5c34","#a5754a"], tor:true, h:36, fenster:[]}, "🪚", () => { holz(30, 36); oval(-30, 26, 15, 15, "#c9cdd2"); oval(-30, 26, 4, 4, "#555"); });
  zunft("steinmetz", {dach:DAECHER[4], wand:STEIN, h:40, fenster:[.6]}, "⚒️", () => { for (const [x, y] of [[34,34],[52,24],[44,42]]) poly("#a9a7a0", [x-11,y], [x-8,y-13], [x+7,y-15], [x+11,y-3], [x+1,y+5]); });
  zunft("schmiede", {dach:DAECHER[4], wand:["#77756f","#99978f"], tor:true, kamin:true, fenster:[.7]}, "🔨", () => { oval(36, 30, 10, 8, "#ff7a1f"); oval(36, 30, 5, 4, "#ffe08a"); poly("#4a4e55", [50,20], [74,20], [68,27], [66,27], [66,36], [58,36], [58,27]); });
  zunft("schneiderei", {dach:DAECHER[5], wand:WAENDE[1], fenster:[.3,.72]}, "🧵", () => { linie("#7a5533", 2, [30,14], [70,-6]); ["#c4473a","#3f74b0","#d08c2c"].forEach((f, i) => poly(f, [34+i*12,12-i*6], [44+i*12,7-i*6], [44+i*12,27-i*6], [34+i*12,30-i*6])); });
  zunft("toepferei", {dach:ZIEGEL, wand:WAENDE[2], kamin:true, h:38, fenster:[.6]}, "🏺", () => { for (const [x, y] of [[36,30],[50,24],[46,40]]) { oval(x, y - 6, 7, 9, "#c0673c"); oval(x, y - 15, 4, 2, "#8a4526"); } });
  zunft("taverne", {a:100, h:54, dach:BRAUN, wand:WAENDE[2], kamin:true, fenster:[.2,.5,.8]}, "🍺", () => { fass(40, 30); fass(56, 20); });
  zunft("heiler", {dach:DAECHER[3], wand:WAENDE[1], fenster:[.3,.72]}, "🌿", () => { for (let i = 0; i < 12; i++) oval(26 + i * 4.5, 36 - i * 2.3 + (i % 3) * 3, 3, 3, ["#8cc654","#d93456","#ffd23f"][i % 3]); });
  zunft("schule", {a:98, h:52, dach:ZIEGEL, wand:WAENDE[5], fenster:[.2,.5,.8]}, "📚", () => { turm(4, -84, 12, 26, ZIEGEL, 30, ["#cdb98e","#efe0bd"]); oval(10, -100, 5, 6, "#e8c35a"); });
  zunft("bibliothek", {a:100, h:66, hoch:true, dach:DAECHER[3], wand:STEIN, fenster:[.2,.5,.8]}, "📜");
  zunft("badehaus", {dach:BLAU, wand:WAENDE[4], kamin:true, h:40, fenster:[.3,.7]}, "🛁", () => { oval(40, 30, 24, 11, "#8a5c34"); oval(40, 27, 20, 8, "#7fc8e0"); for (const x of [34,46]) oval(x, 14, 6, 6, "#ffffff77"); });
  zunft("kaserne", {a:108, b:76, h:56, rh:34, dach:DAECHER[4], wand:STEIN, tor:true, fenster:[.2,.8]}, "⚔️", () => { turm(62, -6, 16, 74, BLAU, 34); for (const x of [30,40,50]) { linie("#7a5533", 2.5, [x, 40 - x * .4], [x, 4 - x * .4]); poly("#d5d9dd", [x-3,5-x*.4], [x,-6-x*.4], [x+3,5-x*.4]); } });
  bild("kirche", () => { haus("kirche", {a:100, b:66, h:56, rh:48, dach:BLAU, wand:STEIN, fenster:[.25,.55,.85], fest:true}); turm(-44, 26, 19, 108, BLAU, 52); kreuz(-44, -130); });
  bild("markt", () => {
    for (const [x, y, f] of [[-38,6,"#c4473a"],[24,-20,"#3f74b0"],[30,24,"#d08c2c"]]) {
      for (const d of [-26,26]) linie("#6b4424", 4, [x+d, y], [x+d, y-44]);
      poly("#c08a50", [x-28,y-16], [x,y-30], [x+28,y-16], [x,y-2]); for (let i = 0; i < 5; i++) oval(x - 14 + i * 7, y - 17 + (i % 2) * 4, 4, 4, ["#d93456","#ffd23f","#8cc654"][i % 3]);
      for (let i = 0; i < 6; i++) poly(i % 2 ? "#f4ead2" : f, [x-34+i*11.3,y-42], [x-34+(i+1)*11.3,y-42], [x,y-70]);
      linie(f, 4, [x-34,y-42], [x+34,y-42]);
    }
    sack(-4, 34); fass(-66, 24);
  });
  bild("imkerei", () => { for (const [x, y] of [[-18,0],[18,4],[0,18]]) { poly("#6b4424", [x-12,y+6], [x+12,y+6], [x+10,y+2], [x-10,y+2]); for (let i = 0; i < 4; i++) oval(x, y - 3 - i * 7, 14 - i * 2.4, 5.5, i % 2 ? "#e0b060" : "#c8963f"); oval(x, y - 3, 3, 3, "#3b2515"); } for (let i = 0; i < 7; i++) oval(-30 + i * 10, -34 + (i * 13) % 18, 2.4, 1.8, "#ffd23f"); });
  bild("garten", () => { oval(0, 8, 38, 19, "#5f8a3a"); for (let i = 0; i < 34; i++) { const a = z() * 6.283, d = Math.sqrt(z()), x = Math.cos(a) * d * 32, y = 8 + Math.sin(a) * d * 15; linie("#3f6a2a", 1.5, [x, y], [x, y - 7]); oval(x, y - 8, 3.4, 3.4, ["#e2477a","#ffd23f","#f4f0ff","#8a6ae0","#ff7a3a"][i % 5]); } });
  bild("denkmal", () => { poly("#8f8d86", [-24,6], [0,18], [24,6], [24,-6], [0,6], [-24,-6]); poly("#c9c7be", [-24,-6], [0,-18], [24,-6], [0,6]); turm(0, -2, 8, 60, ["#d9d8d0","#a9a79f"], 14); oval(0, -82, 9, 12, "#ff8a1f"); oval(0, -79, 4.5, 7, "#ffe08a"); });
  bild("magierturm", () => { turm(0, 16, 19, 112, ["#6a48a8","#47307a"], 52, ["#77728a","#a39db8"]); for (const y of [-30,-66]) { oval(9, y, 4.5, 8, "#3b2515"); oval(9, y, 3, 6, "#c9a0ff"); } oval(0, -156, 9, 9, "#c9a0ff"); oval(-2, -158, 3.5, 3.5, "#fff"); });
  bild("rathaus", () => { haus("rathaus", {a:112, b:84, h:80, rh:42, hoch:true, dach:ZIEGEL, wand:WAENDE[1], fenster:[.18,.4,.62,.84], fest:true}); turm(-4, -92, 15, 46, BLAU, 40, STEIN); oval(4, -116, 7, 9, "#fff6e0"); linie("#333", 1.4, [4,-116], [4,-122]); linie("#333", 1.4, [4,-116], [8,-114]); linie("#3b2515", 3, [-4,-178], [-4,-194]); poly("#d9452e", [-4,-194], [20,-188], [-4,-182]); });
  bild("kathedrale", () => { turm(36, -12, 17, 126, BLAU, 50, STEIN); haus("kathedrale", {a:110, b:76, h:74, rh:56, hoch:true, dach:DAECHER[4], wand:STEIN, fenster:[.2,.5,.8], fest:true}); turm(-52, 28, 20, 122, BLAU, 54, STEIN); kreuz(-52, -146); kreuz(36, -188); const [x, y] = [-20, -66]; oval(x, y, 11, 13, "#3b2515"); oval(x, y, 9, 11, "#ff9ad0"); linie("#3b2515", 2, [x-9,y], [x+9,y]); linie("#3b2515", 2, [x,y-11], [x,y+11]); });
}
// Welches Bild gehört zu diesem Haus? Eigene Bilder aus assets.js haben Vorrang.
const hausBild = d => { if (d.stufe > 3) return HAUS[d.stufe].bild; const b = HAUS[d.stufe].bild; return eigene[b] ? b : b + "_" + (d.stil ?? (d.x * 7 + d.y * 13) % 6); };
