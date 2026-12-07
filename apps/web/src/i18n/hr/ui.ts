/** Croatian UI messages for the study app: the source of truth for the message shape. */
export const ui = {
  locale: 'hr-HR',

  common: {
    allLectures: 'Sva predavanja',
    material: 'Gradivo',
    exam: 'Kolokvij',
    itemCount: 'Broj stavki',
    skipped: 'Preskočeno',
    noAnswer: 'Bez odgovora',
    noOption: 'Nijedna opcija',
    answerNotSaved: 'Odgovor nije spremljen',
    correct: 'Točno',
    partiallyCorrect: 'Djelomično točno',
    wrong: 'Netočno',
    yourAnswer: 'Tvoj odgovor',
    correctAnswer: 'Točan odgovor',
    stepByStep: 'Rješenje korak po korak',
    pointsShort: ' bod.',
    percentOf: (value: string) => value + ' %',
    statistics: 'Statistika',
    chooseNewPractice: 'Odaberi novu vježbu',
    deleteSession: 'Obriši sesiju',
    deleteResult: 'Obriši rezultat',
    sessionInProgress: 'Sesija u tijeku',
    resumeSession: 'Nastavi sesiju',
    answeredOf: (done: number, total: number) => done + '/' + total + ' odgovoreno',
    itemsCount: (count: number) => count + ' stavki',
    startSessionLabel: 'Pokreni sesiju',
    mixedPractice: 'Mješovita vježba',
    mixedQuiz: 'Mješoviti kviz'
  },

  welcome: {
    title: 'Dobrodošli',
    text: 'Vježbaj za kolokvije i završni ispit iz NASP-a: zadaci, teorija, simulacije ispita i dokazi na jednom mjestu.',
    start: 'Započni'
  },

  storageError: 'Preglednik ne može spremiti podatke. Promjene mogu nestati nakon osvježavanja.',

  submitLabels: {
    final: 'Predaj završni',
    mock: 'Predaj kolokvij',
    theory: 'Predaj kviz',
    problems: 'Predaj vježbu',
    retry: 'Predaj vježbu'
  },

  modeNames: {
    theory: 'Teorija',
    problems: 'Zadaci',
    mock: 'Probni kolokvij',
    final: 'Probni završni',
    retry: 'Ponovi greške'
  },
  proofsMode: 'Dokazi',

  confirm: {
    newSessionTitle: 'Započeti novu sesiju?',
    newSessionDescription: 'Sesija u tijeku i njezini odgovori bit će obrisani.',
    newSessionAction: 'Započni novu sesiju',
    incompleteItems: (count: number) => 'Broj stavki bez potpunog odgovora: ' + count + '. ',
    submitFinalTitle: 'Predati probni završni?',
    submitMockTitle: 'Predati probni kolokvij?',
    submitSessionTitle: 'Predati cijelu sesiju?',
    submitDescription: 'Nakon predaje možeš pregledati bodove i rješenja.',
    deleteSessionTitle: 'Obrisati sesiju u tijeku?',
    deleteSessionDescription: 'Dosad uneseni odgovori bit će obrisani.',
    deleteResultTitle: 'Obrisati spremljeni rezultat?',
    deleteResultDescription: 'Sesija će biti uklonjena iz povijesti i statistike.'
  },

  invalidNumber: 'Upiši valjan broj ili ostavi polje prazno.',

  filters: {
    groupLabel: 'Odabir gradiva',
    sessionSettings: 'Postavke sesije',
    timeLimit: 'Vremenski limit (min)',
    timeLimitAria: 'Vremenski limit u minutama',
    timeLimitRange: (min: number, max: number) => min + '–' + max + ' minuta'
  },

  ready: {
    examTimePrefix: ' · Vrijeme ',
    mockIntro: 'Zadaci i teorijska pitanja iz svih šest predavanja odabranog kolokvija.',
    retryIntro: 'Vježbaj teme u kojima si zadnji put pogriješio, osvojio dio bodova ili preskočio stavku.',
    mockDescription: (problems: number, theory: number, points: number, fivePerQuestion: boolean) =>
      problems +
      ' zadataka · ' +
      theory +
      ' teorijska pitanja · ' +
      points +
      ' bodova' +
      (fivePerQuestion ? ' · 5 po pitanju' : ''),
    retryDescription: (count: number) => 'Broj stavki za ponavljanje: ' + count,
    startMock: 'Započni probni kolokvij',
    startRetry: 'Započni ponavljanje',
    noRetryMistakes: 'Za ovaj kolokvij nema spremljenih pogrešaka za ponavljanje.',
    finalRange: 'P01–P12 · Gradivo obaju kolokvija.',
    finalInProgress: 'Završni u tijeku',
    finalBreakdown: (problems: number, theory: number, proof: number, points: number) =>
      [
        problems + ' zadataka',
        theory + ' klasičnih teorijskih pitanja',
        proof + (proof === 1 ? ' pisani dokaz (*)' : ' pisana dokaza (*)'),
        points + ' bodova'
      ].join(' · '),
    startFinalLabel: 'Pokreni završni',
    examComposition: 'Sastav ispita',
    startFinal: 'Započni završni',
    proofFootnote: 'Oznaka * označava pisani dokaz. Nakon predaje usporedi ga s modelom i spremi samoprocjenu.',
    theoryMeta: 'Jedan točan odgovor po pitanju.',
    problemsMeta: (count: number) => count + (count <= 4 ? ' zadatka' : ' zadataka') + ' · 15 min po zadatku',
    questionCount: 'Broj pitanja',
    problemCount: 'Broj zadataka',
    newQuiz: 'Novi kviz',
    newPractice: 'Nova vježba',
    startQuiz: 'Započni kviz',
    startPractice: 'Započni vježbu',
    theoryTitle: 'Teorijski kviz',
    problemsTitle: 'Zadaci',
    problemsSameMaterial: 'Zadaci za isto gradivo',
    theorySameMaterial: 'Vježbaj teorijska pitanja za isto gradivo',
    openBank: 'Otvori banku pitanja',
    practiceByType: 'Vježbaj po tipu zadatka',
    theoryTopics: 'Teme za provjeru',
    problemTypes: 'Tipovi zadataka'
  },

  bank: {
    title: 'Banka pitanja',
    search: 'Pretraži pitanja',
    placeholder: 'Upiši pojam ili dio pitanja',
    openAll: 'Otvori sva pitanja',
    closeAll: 'Zatvori sva pitanja',
    shown: (found: number, total: number) => 'Prikazano ' + found + ' od ' + total + ' pitanja',
    noResults: 'Nema pitanja koja odgovaraju pretrazi.'
  },

  proofs: {
    title: 'Dokazi',
    intro:
      'Vodič kroz dokaze iz P01–P12. Za svaki dokaz kreni od pretpostavki, obrazloži ključni korak i završi točnom tvrdnjom.',
    lecture: 'Predavanje',
    count: (count: number) =>
      count + (count === 1 ? ' dokaz' : ' dokaza') + ' · Dopunski dokazi razrađuju tvrdnje povezane s gradivom.',
    supplementary: ' · Dopunski dokaz',
    whatToShow: 'Što pokazati za bodove',
    model: 'Model dokaza',
    commonMistake: 'Česta pogreška.',
    pending: 'Čeka samoprocjenu',
    selfAssessment: 'Samoprocjena',
    selfAssessmentTitle: 'Samoprocjena dokaza',
    selfAssessmentHint: 'Označi dijelove koje si obrazložio u svom dokazu.',
    saveSelfAssessment: 'Spremi samoprocjenu',
    yourProof: 'Tvoj dokaz',
    notSaved: 'Samoprocjena nije spremljena. Pokušaj ponovno.',
    saved: 'Samoprocjena je spremljena.'
  },

  clock: {
    overtime: 'Prekoračeno vrijeme',
    remaining: 'Preostalo vrijeme',
    wholeFinal: 'Cijeli završni',
    wholeMock: 'Cijeli kolokvij',
    problemTime: 'Vrijeme zadatka',
    overTarget: (time: string) => 'Preko cilja ' + time,
    target: (time: string) => 'Cilj ' + time
  },

  attempt: {
    statusLabels: { empty: 'Bez odgovora', partial: 'Djelomično ispunjeno', complete: 'Odgovoreno', skipped: 'Preskočeno' },
    positionLabel: (position: number, status: string, proof: boolean, flagged: boolean) =>
      'Stavka ' +
      position +
      ', ' +
      status.toLowerCase() +
      (proof ? ', pisani dokaz' : '') +
      (flagged ? ', označena za povratak' : ''),
    intro: 'Prođi sve stavke i mijenjaj odgovore do predaje. Odgovori se spremaju tijekom rada.',
    backToChoice: 'Povratak na odabir',
    overview: 'Pregled stavki',
    positionsLabel: 'Stavke sesije',
    solutionsNote: 'Rješenja i bodove vidjet ćeš nakon predaje cijele sesije.',
    theoryQuestion: 'Teorijsko pitanje',
    writtenProof: 'Pisani dokaz *',
    problem: 'Zadatak',
    itemOf: (label: string, position: number, total: number) => label + ' ' + position + ' od ' + total,
    item: 'Stavka',
    flag: 'Označi za povratak',
    include: 'Uključi stavku',
    skip: 'Preskoči stavku'
  },

  review: {
    correctAnswerPill: 'Točan odgovor',
    yourAnswerPill: 'Tvoj odgovor',
    earlierChoiceMissing: 'Odabir iz ranije sesije nije spremljen.',
    whyCorrect: 'Zašto je odgovor točan?'
  },

  summary: {
    title: 'Sažetak sesije',
    noProcessedItems: 'Nema obrađenih stavki za spremanje u povijest.',
    timedOut: 'Vrijeme je isteklo',
    endedEarly: 'Završena ranije',
    finished: 'Završena sesija',
    flags: ['Točno', 'Vježbaj tempo', 'Ponovi', 'Za samoprocjenu'],
    pendingCount: (count: number) => count + ' za samoprocjenu',
    groupByTopic: 'Rezultat po temi',
    groupByLecture: 'Rezultat po predavanju',
    groupByType: 'Rezultat po tipu zadatka',
    withAnswer: 'S odgovorom',
    processedItems: 'Obrađene stavke',
    processedQuestions: 'Obrađena pitanja',
    processedProblems: 'Obrađeni zadaci',
    pendingProofPoints: (points: string) => 'Za samoprocjenu dokaza preostaje ' + points + ' bod.',
    pointsSoFar: 'Bodovi do sada',
    points: 'Bodovi',
    successRate: 'Uspješnost',
    totalTime: 'Ukupno vrijeme',
    proofGuide: 'Vodič za dokaze',
    practiceLecture: 'Vježbaj predavanje',
    practiceType: 'Vježbaj ovaj tip',
    toRepeat: 'Za ponavljanje',
    reviewTitle: 'Pregled odgovora i rješenja',
    backToStatistics: 'Povratak na statistiku'
  },

  stats: {
    headers: ['Gradivo', 'Obrađeno', 'Bodovi', 'Uspješnost', 'Prosj. vrijeme'],
    filtersLabel: 'Filtri statistike',
    allMaterial: 'Sva gradiva',
    sessionKind: 'Vrsta sesije',
    allSessions: 'Sve sesije',
    retryLabel: 'Vježba prema rezultatima',
    retryText: 'Nova vježba iz tema u kojima si zapinjao.',
    intro: 'Rezultati se spremaju u ovom pregledniku. U statistiku ulaze predane i preskočene stavke.',
    noMatchingSessions: 'Nema spremljenih sesija za odabrane filtre.',
    noSessions: 'Ovdje će se prikazati rezultati nakon prve završene vježbe ili kviza.',
    theoryQuiz: 'Teorijski kviz',
    problemPractice: 'Vježba zadataka',
    savedSessions: 'Spremljene sesije',
    processedItems: 'Obrađene stavke',
    gradedPoints: 'Ocijenjeni bodovi',
    averagePerItem: 'Prosj. po stavci',
    pendingAssessment: 'Čeka samoprocjenu',
    byLecture: 'Po predavanju',
    byTopic: 'Po tipu zadatka i teorijskoj temi',
    history: 'Povijest sesija',
    earlierSession: 'Ranija sesija',
    withAnswerCount: (answered: number, planned: number) => answered + '/' + planned + ' s odgovorom',
    processedCount: (processed: number, planned: number) => processed + '/' + planned + ' obrađeno',
    selfAssessmentInProgress: ' · Samoprocjena u tijeku',
    openSummary: 'Otvori sažetak'
  },

  csv: {
    button: 'Preuzmi statistiku (.csv)',
    fileName: 'nasp-statistika',
    separator: ';',
    headers: [
      'Završeno',
      'Sesija',
      'Vrsta sesije',
      'Gradivo',
      'Opseg',
      'Predavanje',
      'Vrsta stavke',
      'Stavka',
      'Ishod',
      'Bodovi',
      'Najviše bodova',
      'Vrijeme (s)'
    ],
    kinds: { problems: 'Zadatak', theory: 'Teorijsko pitanje', proof: 'Dokaz' },
    outcomes: { correct: 'Točno', partial: 'Djelomično', wrong: 'Netočno', skipped: 'Preskočeno', pending: 'Čeka samoprocjenu' }
  },

  advent: {
    title: 'NASP Adventska kućica',
    intro: 'Otvori prozor i riješi zadatak iza vrata.',
    solved: 'riješeno',
    progressLabel: 'Riješeni adventski zadaci',
    today: (day: number) => 'Danas je ' + day + '. prosinca',
    calendarLabel: 'Adventski kalendar',
    yardLabel: 'Lik zamahuje bičem kraj snjegovića koji rješava zadatke na računalu. Drugi lik mete snijeg.',
    dateLabel: (day: number) => day + '. prosinca',
    windowLabel: (day: number, today: boolean, solved: boolean) =>
      day + '. prosinca' + (today ? ', danas' : '') + (solved ? ', riješeno' : ''),
    closeTask: 'Zatvori zadatak',
    windowSolved: 'Ovaj je prozor riješen.',
    check: 'Provjeri odgovor',
    hint: 'Hint',
    fillAllFields: 'Popuni sva polja za odgovor.',
    correct: 'Točno! Prozor je riješen.',
    checkMarked: 'Provjeri označene dijelove ili otvori Hint.'
  }
};

export type UiMessages = typeof ui;
