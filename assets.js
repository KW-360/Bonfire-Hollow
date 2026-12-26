// Hier werden die gezeichneten Platzhalter durch eigene Bilder ersetzt.
// Bild in den Ordner assets/ legen und unten eine Zeile eintragen.
//   datei:  Pfad zum Bild (PNG mit transparentem Hintergrund, ohne leeren Rand)
//   breite: Breite im Spiel. Eine Bodenkachel ist 92 breit, ein Mensch etwa 40 hoch.
//   fuss:   Wo das Ding den Boden berührt: 1 = Unterkante, 0.9 = etwas darüber
// Beispiel:
//   huette1: {datei: "assets/huette1.png", breite: 170, fuss: 0.85},
// Namen: huette1 huette2 huette3 · brunnen · beet beet_leer · laubbaum1 laubbaum2 laubbaum3
//        tanne1 tanne2 · stumpf · busch busch_leer · fels fels_leer
// Figurenteile (Gelenk oben, Teil zeigt nach unten): kopf rumpf oberarm unterarm oberschenkel unterschenkel
window.ASSETS = {
};
