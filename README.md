# Bonfire Hollow

Aufbauspiel von oben: Ein Feuer, ein paar Leute und viel Dunkelheit.

**Spielen:** https://kw-360.github.io/Bonfire-Hollow/

Auf dem iPad in Safari öffnen, dann **Teilen → Zum Home-Bildschirm**.
Der Spielstand bleibt auf dem Gerät.

## Stufen
1. Siedlung: Feuer, Licht, Holz, Essen, Stein, Hütten, Zuzug ✅
2. Eigenleben: antippen und befehlen, Bauen mit Bewohnern, Essen, Trinken, Schlafen ✅
3. Monster und Verteidigung
4. Große Karte mit Biomen, Höhlen und Schätzen
5. Upgrades, Forschung, Familien, Außenposten

## Eigene Grafiken einsetzen

Alle Grafiken im Spiel sind gezeichnete Platzhalter. Eigene Bilder (PNG mit transparentem Hintergrund, eng zugeschnitten) kommen in den Ordner `assets/` und werden in `assets.js` eingetragen. Dort stehen auch die Namen.

## Spielen

Rohstoffe (Holz, Nahrung, Stein, Gold) sind endlich. Mit Leuchtfeuern am Rand des Lichts erschließt du neues Land. Nachts kommen Schatten, Wachen vertreiben sie. Im Menü (☰) gibt es „Nacht ansehen“.

Nahrung: Beeren, Äpfel, Weizen (mit Mühle und Bäckerei als Brot), Fisch, Jagdwild und Tiere im Stall. Abwechslung macht die Bewohner schneller.

Häuser bilden neue Bewohner aus, Lager, Wachhaus und Feuer bieten Verbesserungen in Stufen. Ab Feuerstufe 3 kann man weiterziehen: neu beginnen und Funken mit dauerhaftem Bonus behalten.

Am Anfang wählst du den Platz für dein Feuer. Nachts ist nur der Feuerschein sicher. Wachen und Bogenschützen verteidigen das Dorf und erobern Ruinen.

Unten ist die Bauleiste (Wohnen, Nahrung, Rohstoffe, Kampf). Holzlager, Speicher und Erzlager sammeln, bis du sie antippst.

Vier Zeitalter, Minen und Holzhain, Fluss und vier Landschaften, Höhlen mit Schätzen, Kinder und Alter. Im Menü lässt sich einstellen, ob die Arbeit weiterläuft, während du weg bist.

Nebel verdeckt Unbekanntes. Draußen warten verlassene Dörfer und Monsternester, dazu fahrende Händler und Blutmond-Nächte.

## Feuer, Mauern, Arbeit

- 26 Monster (`js/monsterbilder.js`), jede Nacht eine andere Mischung; sie greifen das Feuer an.
- Palisade, Steinmauer, Tor (ziehen wie in Age of Empires), Wachturm, Feuerschale.
- Arbeitsgebäude wirken nur mit eingesetzten Leuten (`js/herz.js`).

## Stadt und Held

- 21 weitere Gebäude, Häuser in sechs Varianten, Straßen zum Ziehen (`js/stadt.js`, `js/bauten.js`).
- Zu Beginn erstellst du deinen Helden; er stirbt nie und sammelt Erfahrung.
- Zwei weitere Feuerstufen für eine größere Stadt.
