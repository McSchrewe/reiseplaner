# Reiseplaner

Reisebegleiter für Tom und Susanna als Android-App. Funktioniert offline, die Daten bleiben auf den Handys. Die beiden Handys gleichen sich direkt ab, ohne Cloud.

## Funktionen

- **Heute**: Countdown bzw. Reisetag, aktuelle Station, Uhrzeit am Reiseziel und zu Hause, heutige Pläne, Unterkunft für die Nacht, Hinweise (Storno-Fristen, Nächte ohne Unterkunft, fällige To-dos), Geld-Überblick
- **Route**: Stationen mit Nächten (+/−, Reihenfolge ändern), Daten werden aus dem Abflug berechnet; **Tagesplan** mit allen Buchungen, Check-outs und eingeplanten Ideen pro Tag
- **Buchungen**: Unterkünfte, Flüge, Fähren, Transfers, Touren mit Buchungsnummer, Adresse, Telefon/WhatsApp, Storno-Frist, Preis und Status; **Tickets und Belege als Foto oder PDF** zum Offline-Vorzeigen
- **Listen**: Packliste, To-dos vor der Reise und eigene Listen zum Abhaken, pro Person oder für beide, mit Fälligkeit
- **Kasse**: Ausgaben in Rupiah oder Euro, wer bezahlt hat und für wen, Ausgleich zwischen beiden, Budget, Kategorien, Umrechner, CSV-Export
- **Ideen & Orte**: Wunschliste pro Station mit Wichtigkeit, Herzen von beiden, Karten-Link, einplanbar auf einen Tag
- **Tagebuch**, **Infos & Notfall** (mit Anhängen, z. B. Versicherungskarte), **Erinnerungen** (Check-in, Abfahrt, Storno-Frist, To-dos)

## Karte, Wetter, Wissenswertes

- **Karte** (Route → Stationen): Offline-SVG aus Natural-Earth-Küstenlinien (`src/mapdata.js`, erzeugt mit `tools/make-map.mjs`), Ansichten Welt / Route / Bali. Stationen nach Status (besucht, jetzt, kommt noch), Wege nach Verkehrsmittel. Eigene Stationen erscheinen, sobald Koordinaten eingetragen sind.
- **Wetter** (Route → Wetter): Klimawerte aller Monate für fünf Regionen (weather2travel.com) offline; Vorhersage über Open-Meteo, sobald Internet da ist (automatisch ab 16 Tagen vor Abflug), offline zwischengespeichert.
- **Wissenswertes** pro Station: eigene Zusammenfassungen aus Wikipedia, Wikivoyage, UNESCO und indonesia.travel.

## Startdaten aus dem Excel-Planer

`src/seed.js` enthält die geplante Reise (Abflug Sa 4.9.2027, 20 Nächte): Stationen mit Wegen, Tagesprogramm, Platzhalter-Buchungen mit Preisschätzungen (Mittelklasse), To-dos mit Fristen relativ zum Abflug, Packliste, Dokumente, Notfall-Infos, Sprachführer und Budgetplan (7.275 €). Geladen wird beim ersten Start oder unter Einstellungen. Feste IDs und Zeitstempel = Version der Startdaten sorgen dafür, dass beide Handys identische Einträge haben und eigene Änderungen immer gewinnen. Bei einer neuen Version (`v` in `seed.js`) werden nur Felder aktualisiert, die ihr nie geändert habt. Platzhalter-Buchungen (Status „Idee“) und das Tagesprogramm wandern mit, wenn sich Abflug oder Nächte ändern.

## Routenvarianten

Zwei Routen im selben Datenbestand, umschaltbar unter Route (gilt für beide Handys nach dem Abgleich):

- **Original**: Gili → Fahrtag nach Labuan Bajo → 3-Tage-Komodo-Tour → Uluwatu (Budget 7.275 €)
- **⛵ Segeltörn**: Gili → 4 Tage / 3 Nächte Segeltörn Lombok → Labuan Bajo (Walhaie, Satonda/Moyo, Komodo) → Nusa Lembongan mit Penida-Tour → Uluwatu (Budget 6.709 €)

Einträge mit `var: 'A'` oder `var: 'B'` gehören nur zu einer Route und werden in der anderen ausgeblendet, nicht gelöscht. Gemeinsame Stationen können für B eigene Nächte haben (`nightsB`), jede Route hat einen eigenen Budgetplan (`bplan` / `bplanB`). „Vergleichen“ stellt Nächte, Fahrzeit, Highlight-Tage und Kosten beider Routen gegenüber. Neue Einträge in den Listen von `seed.js` immer ans Ende hängen: die IDs hängen an der Position.

## Abgleich

- Direkt per Nearby Connections (Bluetooth + WLAN Direct), ohne Internet: `android/app/src/main/java/.../NearbySyncPlugin.java`
- Ersatzweg: Abgleich-Datei (JSON) per WhatsApp/Quick Share; die Datei ist zugleich die Sicherung
- Zusammenführen pro Eintrag und Feld, neuere Änderung gewinnt, Löschungen als Markierung (`CORE` in `src/index.html`, Tests in `tools/merge-test.mjs`)

## Bauen

GitHub Actions baut bei jedem Push auf `main` die signierte APK, testet das Zusammenführen und startet die App im Emulator. Die neueste APK liegt im Branch `apk`.
