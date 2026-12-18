/* NotiQ light – nur Korrektur und Timer, nichts dauerhaft gespeichert. Eine Version für alle: persönliche Vorlagen kommen über
   Korrektur → Vorlagen → Importieren (Datei), nicht hierher. Alles, was fehlt, bekommt den Standardwert aus js/00-konfiguration.js. */
self.NOTIQ_CONFIG = {
  zusatz: "light",
  kennung: "notiq-light",
  dateiname: "NotiQ-light",
  logo: "kontur",
  ueberSeite: "about.html",
  speicher: "keiner",
  offline: true,

  bereiche: { muendlich: true, korrektur: true, export: true, timer: true },
  oberflaeche: { leiste: true, panel: true, schublade: true, liste: true, einzeln: true, spalte: true, schnell: true },
  vorlagePflege: true,

  start: { schuljahr: "", kuerzel: "", klassen: [], demo: false },

  klassenvorgabe: {
    system: "Noten", ausgabe: "Jahresschnitt", gew: 75,
    nKA: 2, nKA1: 2, nKA2: 2, nM: 2, nM1: 2, nM2: 2,
    tests: false, gfs: false,
    arten: { t: { n1: 2, n2: 2, mode: "s", f: 1, p: 20, rule: "alle", min: 2, drop: 0 } }
  },

  fachkuerzel: { "Deutsch": "D", "Englisch": "E", "Mathematik": "M", "Gemeinschaftskunde": "GK", "Kunst": "Ku", "Musik": "Mu", "Literatur und Theater": "LuT", "Pflege": "" }
};
