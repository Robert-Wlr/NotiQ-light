# NotiQ light

Korrektur-Rechner und Pomodoro-Timer für Lehrkräfte – der Korrekturteil von [NotiQ](https://robert-wlr.github.io/NotiQ/) als eigene kleine Web-App. Ohne Konto, ohne Passwort.

## Funktionen
- Deutsch, Englisch, Pflege (allein oder mit 1–4 Kolleg:innen) – gleiche Notenschlüssel und Rechnung wie NotiQ
- Abzug Sprache, Zähler, Hilfen, Notenverteilung, Einzelansicht (Hintergrund unscharf)
- Aufgaben nachträglich mit „+“/„−“ im Tabellenkopf ändern – Punkte entfernter Aufgaben bleiben erhalten
- „f“ in A1 = fehlt: Zeile ausgegraut, zählt nicht in Ø, Verteilung und Zähler
- Namen eintippen oder aus Excel einfügen
- Drucken / PDF (auch iPad), Export als CSV im „NotiQ light“-Format (mit Excel-Formeln), optional Excel
- Korrektur-Timer

## Daten
Namen und Punkte liegen nur im Arbeitsspeicher des Browserfensters. Vor dem Schließen warnt der Browser, solange nicht exportiert wurde. Auf dem Gerät gespeichert werden nur Timer-Einstellungen, Hell/Dunkel und das Kürzel für Ausdrucke.

Die CSV-Datei liest NotiQ unter **Korrektur → Aus NotiQ light importieren** wieder ein (inkl. „fehlt“ und Kolleg:innen-Punkten).

## Notenschlüssel dauerhaft
Beim Speichern eines Schlüssels „dauerhaft“ bietet die App `notenschluessel.json` zum Export an. Diese Datei ins Repository hochladen (Add file → Upload files → Commit). NotiQ light lädt sie bei jedem Start.

## Veröffentlichen auf GitHub Pages
**Eigenes Repository (empfohlen):** neues Repository `NotiQ-light` anlegen, den Inhalt dieses Ordners hochladen, unter *Settings → Pages* „Deploy from a branch“, Branch `main`, Ordner `/ (root)`. Adresse: `https://robert-wlr.github.io/NotiQ-light/`.

**Als Unterordner von NotiQ:** Ordner `light/` im NotiQ-Repository anlegen und den Inhalt hineinladen. Adresse: `https://robert-wlr.github.io/NotiQ/light/`. Hinweis: NotiQ und NotiQ light teilen sich dann die Herkunft; NotiQ light speichert trotzdem nichts im Notenbuch-Speicher von NotiQ.

## Dateien
`index.html` (App), `about.html`, `manifest.webmanifest`, `sw.js` (offline), `icon.svg`, `fonts/`, `vendor/exceljs.min.js`, optional `notenschluessel.json`.
