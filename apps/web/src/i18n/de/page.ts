import { collection, firstMidterm, type PageMessages } from '../hr/page.ts';

export const page: PageMessages = {
  lang: 'de',
  description: 'Private Vorlesungen und Übungen für beide Zwischenprüfungen und die Abschlussprüfung in NASP.',
  brandTitle: 'Fortgeschrittene Algorithmen und Datenstrukturen',
  brandYear: 'Studienjahr 2026/2027',
  languageLabel: 'Sprache',
  langCode: 'DE',
  languageName: 'Deutsch',
  themeLabel: 'Design',
  paletteLabel: 'Farben',
  palettes: {
    forest: 'Wald',
    ocean: 'Ozean',
    plum: 'Pflaume',
    amber: 'Bernstein',
    graphite: 'Graphit',
    'season-spring': 'Frühling',
    'season-summer': 'Sommer',
    'season-autumn': 'Herbst',
    'season-winter': 'Winter',
    'season-christmas': 'Weihnachten',
    'season-halloween': 'Halloween',
    'season-easter': 'Ostern',
    'season-valentine': 'Valentinstag',
    'season-newyear': 'Silvester',
    'season-carnival': 'Fasching'
  },
  darkTheme: 'Dunkles Design',
  tabLectures: 'Vorlesungen',
  tabProblems: 'Aufgaben',
  tabTheory: 'Theorie',
  tabMock: 'Probe-Zwischenprüfung',
  tabFinal: 'Probe-Abschlussprüfung',
  tabBank: 'Fragenbank',
  tabProofs: 'Beweise',
  tabStats: 'Statistik',
  homeLabel: 'Startseite',
  tabAdvent: 'NASP-Adventshaus',
  screenLabel: 'Inhalt des Simulators',
  footerSummary: 'Materialien und Bewertung',
  footerDetails: [
    `P01–P06 folgen der ${collection('NASP-Aufgabensammlung')} und der ${firstMidterm('Rekonstruktion der ersten Zwischenprüfung')}. P07–P12 folgen den Originalfolien, deren Nummern bei den Aufgaben und Fragen stehen.`,
    'Die Probe-Zwischenprüfung bringt 35 Punkte, die Probe-Abschlussprüfung 30. In einer Zwischenprüfung mit sieben Fragen bringt jede 5 Punkte. Ein schriftlicher Beweis ist mit * markiert und wird nach Kriterien zur Selbsteinschätzung bewertet. In der normalen Übung bringt eine Aufgabe 2 Punkte und eine Theoriefrage 1 Punkt. Die Lösungen öffnen sich nach der Abgabe.',
    'Die Uhr einer Aufgabe pausiert, wenn du die Aufgabe verlässt. Wähle für die Probe-Zwischenprüfung oder -Abschlussprüfung ein Limit von 90 bis 150 Minuten. Nach Ablauf läuft die Uhr ins Minus, und du kannst die Antworten bis zur Abgabe ändern. Sitzungen, Ergebnisse und das Design werden in diesem Browser gespeichert.'
  ],
  cancel: 'Abbrechen'
};
