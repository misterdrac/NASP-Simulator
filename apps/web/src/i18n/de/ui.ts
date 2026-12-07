import type { UiMessages } from '../hr/ui.ts';

const plural = (count: number, one: string, other: string) => (count === 1 ? one : other);

export const ui: UiMessages = {
  locale: 'de-DE',

  common: {
    allLectures: 'Alle Vorlesungen',
    material: 'Stoff',
    exam: 'Zwischenprüfung',
    itemCount: 'Anzahl der Einträge',
    skipped: 'Übersprungen',
    noAnswer: 'Keine Antwort',
    noOption: 'Keine Option',
    answerNotSaved: 'Antwort nicht gespeichert',
    correct: 'Richtig',
    partiallyCorrect: 'Teilweise richtig',
    wrong: 'Falsch',
    yourAnswer: 'Deine Antwort',
    correctAnswer: 'Richtige Antwort',
    stepByStep: 'Lösung Schritt für Schritt',
    pointsShort: ' Pkt.',
    percentOf: (value: string) => value + ' %',
    statistics: 'Statistik',
    chooseNewPractice: 'Neue Übung wählen',
    deleteSession: 'Sitzung löschen',
    deleteResult: 'Ergebnis löschen',
    sessionInProgress: 'Laufende Sitzung',
    resumeSession: 'Sitzung fortsetzen',
    answeredOf: (done: number, total: number) => done + '/' + total + ' beantwortet',
    itemsCount: (count: number) => count + plural(count, ' Eintrag', ' Einträge'),
    startSessionLabel: 'Sitzung starten',
    mixedPractice: 'Gemischte Übung',
    mixedQuiz: 'Gemischtes Quiz'
  },

  welcome: {
    title: 'Willkommen',
    text: 'Übe für beide Zwischenprüfungen und die Abschlussprüfung in NASP: Aufgaben, Theorie, Probeprüfungen und Beweise an einem Ort.',
    start: 'Starten'
  },

  storageError: 'Der Browser kann keine Daten speichern. Änderungen können nach dem Aktualisieren verloren gehen.',

  submitLabels: {
    final: 'Abschlussprüfung abgeben',
    mock: 'Zwischenprüfung abgeben',
    theory: 'Quiz abgeben',
    problems: 'Übung abgeben',
    retry: 'Übung abgeben'
  },

  modeNames: {
    theory: 'Theorie',
    problems: 'Aufgaben',
    mock: 'Probe-Zwischenprüfung',
    final: 'Probe-Abschlussprüfung',
    retry: 'Fehler wiederholen'
  },
  proofsMode: 'Beweise',

  confirm: {
    newSessionTitle: 'Neue Sitzung starten?',
    newSessionDescription: 'Die laufende Sitzung und ihre Antworten werden gelöscht.',
    newSessionAction: 'Neue Sitzung starten',
    incompleteItems: (count: number) => 'Einträge ohne vollständige Antwort: ' + count + '. ',
    submitFinalTitle: 'Probe-Abschlussprüfung abgeben?',
    submitMockTitle: 'Probe-Zwischenprüfung abgeben?',
    submitSessionTitle: 'Die ganze Sitzung abgeben?',
    submitDescription: 'Nach der Abgabe kannst du Punkte und Lösungen ansehen.',
    deleteSessionTitle: 'Laufende Sitzung löschen?',
    deleteSessionDescription: 'Die bisher eingegebenen Antworten werden gelöscht.',
    deleteResultTitle: 'Gespeichertes Ergebnis löschen?',
    deleteResultDescription: 'Die Sitzung wird aus dem Verlauf und der Statistik entfernt.'
  },

  invalidNumber: 'Gib eine gültige Zahl ein oder lass das Feld leer.',

  filters: {
    groupLabel: 'Stoffauswahl',
    sessionSettings: 'Sitzungseinstellungen',
    timeLimit: 'Zeitlimit (Min.)',
    timeLimitAria: 'Zeitlimit in Minuten',
    timeLimitRange: (min: number, max: number) => min + '–' + max + ' Minuten'
  },

  ready: {
    examTimePrefix: ' · Zeit ',
    mockIntro: 'Aufgaben und Theoriefragen aus allen sechs Vorlesungen der gewählten Zwischenprüfung.',
    retryIntro:
      'Übe Themen, bei denen du zuletzt einen Fehler gemacht, nur einen Teil der Punkte erreicht oder einen Eintrag übersprungen hast.',
    mockDescription: (problems: number, theory: number, points: number, fivePerQuestion: boolean) =>
      problems +
      plural(problems, ' Aufgabe', ' Aufgaben') +
      ' · ' +
      theory +
      plural(theory, ' Theoriefrage', ' Theoriefragen') +
      ' · ' +
      points +
      ' Punkte' +
      (fivePerQuestion ? ' · 5 pro Frage' : ''),
    retryDescription: (count: number) => 'Einträge zum Wiederholen: ' + count,
    startMock: 'Probe-Zwischenprüfung starten',
    startRetry: 'Wiederholung starten',
    noRetryMistakes: 'Für diese Zwischenprüfung gibt es keine gespeicherten Fehler zum Wiederholen.',
    finalRange: 'P01–P12 · Stoff beider Zwischenprüfungen.',
    finalInProgress: 'Abschlussprüfung läuft',
    finalBreakdown: (problems: number, theory: number, proof: number, points: number) =>
      [
        problems + plural(problems, ' Aufgabe', ' Aufgaben'),
        theory + plural(theory, ' klassische Theoriefrage', ' klassische Theoriefragen'),
        proof + plural(proof, ' schriftlicher Beweis (*)', ' schriftliche Beweise (*)'),
        points + ' Punkte'
      ].join(' · '),
    startFinalLabel: 'Abschlussprüfung starten',
    examComposition: 'Aufbau der Prüfung',
    startFinal: 'Abschlussprüfung starten',
    proofFootnote:
      'Das Zeichen * kennzeichnet einen schriftlichen Beweis. Vergleiche ihn nach der Abgabe mit dem Muster und speichere eine Selbsteinschätzung.',
    theoryMeta: 'Eine richtige Antwort pro Frage.',
    problemsMeta: (count: number) => count + plural(count, ' Aufgabe', ' Aufgaben') + ' · 15 Min. pro Aufgabe',
    questionCount: 'Anzahl der Fragen',
    problemCount: 'Anzahl der Aufgaben',
    newQuiz: 'Neues Quiz',
    newPractice: 'Neue Übung',
    startQuiz: 'Quiz starten',
    startPractice: 'Übung starten',
    theoryTitle: 'Theorie-Quiz',
    problemsTitle: 'Aufgaben',
    problemsSameMaterial: 'Aufgaben zum selben Stoff',
    theorySameMaterial: 'Theoriefragen zum selben Stoff üben',
    openBank: 'Fragenbank öffnen',
    practiceByType: 'Nach Aufgabentyp üben',
    theoryTopics: 'Themen zur Wiederholung',
    problemTypes: 'Aufgabentypen'
  },

  bank: {
    title: 'Fragenbank',
    search: 'Fragen durchsuchen',
    placeholder: 'Begriff oder Teil einer Frage eingeben',
    openAll: 'Alle Fragen öffnen',
    closeAll: 'Alle Fragen schließen',
    shown: (found: number, total: number) => found + ' von ' + total + ' Fragen angezeigt',
    noResults: 'Keine Fragen entsprechen der Suche.'
  },

  proofs: {
    title: 'Beweise',
    intro:
      'Ein Leitfaden durch die Beweise aus P01–P12. Gehe bei jedem Beweis von den Voraussetzungen aus, begründe den entscheidenden Schritt und schließe mit der richtigen Aussage.',
    lecture: 'Vorlesung',
    count: (count: number) =>
      count +
      plural(count, ' Beweis', ' Beweise') +
      ' · Ergänzende Beweise arbeiten Aussagen aus, die mit dem Stoff zusammenhängen.',
    supplementary: ' · Ergänzender Beweis',
    whatToShow: 'Was für Punkte zu zeigen ist',
    model: 'Musterbeweis',
    commonMistake: 'Häufiger Fehler.',
    pending: 'Wartet auf Selbsteinschätzung',
    selfAssessment: 'Selbsteinschätzung',
    selfAssessmentTitle: 'Selbsteinschätzung des Beweises',
    selfAssessmentHint: 'Markiere die Teile, die du in deinem Beweis begründet hast.',
    saveSelfAssessment: 'Selbsteinschätzung speichern',
    yourProof: 'Dein Beweis',
    notSaved: 'Die Selbsteinschätzung wurde nicht gespeichert. Versuche es erneut.',
    saved: 'Die Selbsteinschätzung wurde gespeichert.'
  },

  clock: {
    overtime: 'Zeit überschritten',
    remaining: 'Verbleibende Zeit',
    wholeFinal: 'Ganze Abschlussprüfung',
    wholeMock: 'Ganze Zwischenprüfung',
    problemTime: 'Zeit für die Aufgabe',
    overTarget: (time: string) => 'Über dem Ziel ' + time,
    target: (time: string) => 'Ziel ' + time
  },

  attempt: {
    statusLabels: { empty: 'Unbeantwortet', partial: 'Teilweise ausgefüllt', complete: 'Beantwortet', skipped: 'Übersprungen' },
    positionLabel: (position: number, status: string, proof: boolean, flagged: boolean) =>
      'Eintrag ' +
      position +
      ', ' +
      status.toLowerCase() +
      (proof ? ', schriftlicher Beweis' : '') +
      (flagged ? ', zum Zurückkehren markiert' : ''),
    intro:
      'Gehe alle Einträge durch und ändere deine Antworten bis zur Abgabe. Die Antworten werden während der Arbeit gespeichert.',
    backToChoice: 'Zurück zur Auswahl',
    overview: 'Übersicht der Einträge',
    positionsLabel: 'Einträge der Sitzung',
    solutionsNote: 'Lösungen und Punkte siehst du nach der Abgabe der ganzen Sitzung.',
    theoryQuestion: 'Theoriefrage',
    writtenProof: 'Schriftlicher Beweis *',
    problem: 'Aufgabe',
    itemOf: (label: string, position: number, total: number) => label + ' ' + position + ' von ' + total,
    item: 'Eintrag',
    flag: 'Zum Zurückkehren markieren',
    include: 'Eintrag einbeziehen',
    skip: 'Eintrag überspringen'
  },

  review: {
    correctAnswerPill: 'Richtige Antwort',
    yourAnswerPill: 'Deine Antwort',
    earlierChoiceMissing: 'Die Auswahl aus der früheren Sitzung wurde nicht gespeichert.',
    whyCorrect: 'Warum ist die Antwort richtig?'
  },

  summary: {
    title: 'Zusammenfassung der Sitzung',
    noProcessedItems: 'Es gibt keine bearbeiteten Einträge, die im Verlauf gespeichert werden könnten.',
    timedOut: 'Die Zeit ist abgelaufen',
    endedEarly: 'Vorzeitig beendet',
    finished: 'Beendete Sitzung',
    flags: ['Richtig', 'Tempo üben', 'Wiederholen', 'Zur Selbsteinschätzung'],
    pendingCount: (count: number) => count + ' zur Selbsteinschätzung',
    groupByTopic: 'Ergebnis nach Thema',
    groupByLecture: 'Ergebnis nach Vorlesung',
    groupByType: 'Ergebnis nach Aufgabentyp',
    withAnswer: 'Mit Antwort',
    processedItems: 'Bearbeitete Einträge',
    processedQuestions: 'Bearbeitete Fragen',
    processedProblems: 'Bearbeitete Aufgaben',
    pendingProofPoints: (points: string) => 'Für die Selbsteinschätzung der Beweise verbleiben ' + points + ' Pkt.',
    pointsSoFar: 'Bisherige Punkte',
    points: 'Punkte',
    successRate: 'Erfolgsquote',
    totalTime: 'Gesamtzeit',
    proofGuide: 'Beweisleitfaden',
    practiceLecture: 'Vorlesung üben',
    practiceType: 'Diesen Typ üben',
    toRepeat: 'Zum Wiederholen',
    reviewTitle: 'Überblick über Antworten und Lösungen',
    backToStatistics: 'Zurück zur Statistik'
  },

  stats: {
    headers: ['Stoff', 'Bearbeitet', 'Punkte', 'Erfolgsquote', 'Durchschn. Zeit'],
    filtersLabel: 'Statistikfilter',
    allMaterial: 'Aller Stoff',
    sessionKind: 'Sitzungsart',
    allSessions: 'Alle Sitzungen',
    retryLabel: 'Übung nach Ergebnissen',
    retryText: 'Neue Übung zu den Themen, bei denen du gestockt hast.',
    intro:
      'Die Ergebnisse werden in diesem Browser gespeichert. In die Statistik fließen abgegebene und übersprungene Einträge ein.',
    noMatchingSessions: 'Für die gewählten Filter gibt es keine gespeicherten Sitzungen.',
    noSessions: 'Hier erscheinen Ergebnisse nach der ersten abgeschlossenen Übung oder dem ersten Quiz.',
    theoryQuiz: 'Theorie-Quiz',
    problemPractice: 'Aufgabenübung',
    savedSessions: 'Gespeicherte Sitzungen',
    processedItems: 'Bearbeitete Einträge',
    gradedPoints: 'Bewertete Punkte',
    averagePerItem: 'Durchschn. pro Eintrag',
    pendingAssessment: 'Wartet auf Selbsteinschätzung',
    byLecture: 'Nach Vorlesung',
    byTopic: 'Nach Aufgabentyp und Theoriethema',
    history: 'Sitzungsverlauf',
    earlierSession: 'Frühere Sitzung',
    withAnswerCount: (answered: number, planned: number) => answered + '/' + planned + ' mit Antwort',
    processedCount: (processed: number, planned: number) => processed + '/' + planned + ' bearbeitet',
    selfAssessmentInProgress: ' · Selbsteinschätzung läuft',
    openSummary: 'Zusammenfassung öffnen'
  },

  csv: {
    button: 'Statistik herunterladen (.csv)',
    fileName: 'nasp-statistik',
    separator: ';',
    headers: [
      'Beendet',
      'Sitzung',
      'Sitzungsart',
      'Stoff',
      'Umfang',
      'Vorlesung',
      'Art',
      'Eintrag',
      'Ergebnis',
      'Punkte',
      'Höchstpunktzahl',
      'Zeit (s)'
    ],
    kinds: { problems: 'Aufgabe', theory: 'Theoriefrage', proof: 'Beweis' },
    outcomes: {
      correct: 'Richtig',
      partial: 'Teilweise richtig',
      wrong: 'Falsch',
      skipped: 'Übersprungen',
      pending: 'Wartet auf Selbsteinschätzung'
    }
  },

  advent: {
    title: 'NASP-Adventshaus',
    intro: 'Öffne ein Fenster und löse die Aufgabe hinter der Tür.',
    solved: 'gelöst',
    progressLabel: 'Gelöste Advents-Aufgaben',
    today: (day: number) => 'Heute ist der ' + day + '. Dezember',
    calendarLabel: 'Adventskalender',
    yardLabel:
      'Eine Figur knallt mit der Peitsche neben einem Schneemann, der am Computer Aufgaben löst. Eine andere Figur fegt den Schnee.',
    dateLabel: (day: number) => day + '. Dezember',
    windowLabel: (day: number, today: boolean, solved: boolean) =>
      day + '. Dezember' + (today ? ', heute' : '') + (solved ? ', gelöst' : ''),
    closeTask: 'Aufgabe schließen',
    windowSolved: 'Dieses Fenster ist gelöst.',
    check: 'Antwort prüfen',
    hint: 'Tipp',
    fillAllFields: 'Fülle alle Antwortfelder aus.',
    correct: 'Richtig! Das Fenster ist gelöst.',
    checkMarked: 'Prüfe die markierten Teile oder öffne den Tipp.'
  }
};
