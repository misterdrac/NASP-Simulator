/** Static page text (index.html). The Vite build fills the {{key}} placeholders from this module. */
/** The source material is named, never linked. */
export const collection = (text: string) => text;
export const firstMidterm = (text: string) => text;

export const page = {
  lang: 'hr',
  description: 'Privatna predavanja i vježba za oba kolokvija i završni iz NASP-a.',
  brandTitle: 'Napredni algoritmi i strukture podataka',
  brandYear: '2026./2027. akademska godina',
  languageLabel: 'Jezik',
  langCode: 'HR',
  languageName: 'Hrvatski',
  themeLabel: 'Tema',
  paletteLabel: 'Boje',
  palettes: {
    forest: 'Šuma',
    ocean: 'Ocean',
    plum: 'Šljiva',
    amber: 'Jantar',
    graphite: 'Grafit',
    'season-spring': 'Proljeće',
    'season-summer': 'Ljeto',
    'season-autumn': 'Jesen',
    'season-winter': 'Zima',
    'season-christmas': 'Božić',
    'season-halloween': 'Noć vještica',
    'season-easter': 'Uskrs',
    'season-valentine': 'Valentinovo',
    'season-newyear': 'Nova godina',
    'season-carnival': 'Maškare'
  },
  darkTheme: 'Tamna tema',
  effectsLabel: 'Animirani efekti',
  tabLectures: 'Predavanja',
  tabProblems: 'Zadaci',
  tabTheory: 'Teorija',
  tabMock: 'Probni kolokvij',
  tabFinal: 'Probni završni',
  tabBank: 'Banka pitanja',
  tabProofs: 'Dokazi',
  tabStats: 'Statistika',
  homeLabel: 'Početna',
  tabAdvent: 'NASP Adventska kućica',
  screenLabel: 'Sadržaj simulatora',
  footerSummary: 'Materijali i bodovanje',
  footerDetails: [
    `P01–P06 prate ${collection('zbirku NASP')} i ${firstMidterm('rekonstrukciju prvog kolokvija')}. P07–P12 prate izvorne slajdove čije su oznake uz zadatke i pitanja.`,
    'Probni kolokvij vrijedi 35 bodova, a probni završni 30. Na kolokviju sa sedam pitanja svako vrijedi 5 bodova. Pisani dokaz označen je s * i boduje se prema kriterijima za samoprocjenu. U redovnoj vježbi zadatak vrijedi 2 boda, a teorijsko pitanje 1 bod. Rješenja se otvaraju nakon predaje.',
    'Mjerač pojedinog zadatka miruje kad napustiš zadatak. Za probni kolokvij ili završni odaberi limit od 90 do 150 minuta. Nakon isteka mjerač ide u minus, a odgovore možeš mijenjati do predaje. Sesije, rezultati i tema spremaju se u ovom pregledniku.'
  ],
  cancel: 'Odustani'
};
export type PageMessages = typeof page;
