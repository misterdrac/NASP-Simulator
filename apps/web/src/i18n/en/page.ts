import { collection, firstMidterm, type PageMessages } from '../hr/page.ts';

export const page: PageMessages = {
  lang: 'en',
  description: 'Private lectures and practice for both midterms and the final exam in NASP.',
  brandTitle: 'Advanced Algorithms and Data Structures',
  brandYear: 'academic year 2026/2027',
  languageLabel: 'Language',
  langCode: 'EN',
  languageName: 'English',
  themeLabel: 'Theme',
  paletteLabel: 'Colours',
  palettes: {
    forest: 'Forest',
    ocean: 'Ocean',
    plum: 'Plum',
    amber: 'Amber',
    graphite: 'Graphite',
    'season-spring': 'Spring',
    'season-summer': 'Summer',
    'season-autumn': 'Autumn',
    'season-winter': 'Winter',
    'season-christmas': 'Christmas',
    'season-halloween': 'Halloween',
    'season-easter': 'Easter',
    'season-valentine': 'Valentine’s Day',
    'season-newyear': 'New Year',
    'season-carnival': 'Carnival'
  },
  darkTheme: 'Dark theme',
  tabLectures: 'Lectures',
  tabProblems: 'Problems',
  tabTheory: 'Theory',
  tabMock: 'Mock midterm',
  tabFinal: 'Mock final',
  tabBank: 'Question bank',
  tabProofs: 'Proofs',
  tabStats: 'Statistics',
  homeLabel: 'Home',
  tabAdvent: 'NASP Advent House',
  screenLabel: 'Simulator content',
  footerSummary: 'Materials and scoring',
  footerDetails: [
    `P01–P06 follow the ${collection('NASP problem collection')} and the ${firstMidterm('reconstruction of the first midterm')}. P07–P12 follow the original slides, whose numbers are shown next to the problems and questions.`,
    'The mock midterm is worth 35 points and the mock final 30. In a midterm with seven questions, each is worth 5 points. A written proof is marked with * and scored against self-assessment criteria. In regular practice a problem is worth 2 points and a theory question 1 point. Solutions open after you submit.',
    'The timer of a problem pauses when you leave it. For a mock midterm or final, choose a limit from 90 to 150 minutes. When time runs out the timer goes negative, and you can change answers until you submit. Sessions, results and the theme are saved in this browser.'
  ],
  cancel: 'Cancel'
};
