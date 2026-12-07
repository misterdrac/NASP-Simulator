import type { UiMessages } from '../hr/ui.ts';

const plural = (count: number, one: string, other: string) => (count === 1 ? one : other);

export const ui: UiMessages = {
  locale: 'en-US',

  common: {
    allLectures: 'All lectures',
    material: 'Material',
    exam: 'Midterm',
    itemCount: 'Number of items',
    skipped: 'Skipped',
    noAnswer: 'No answer',
    noOption: 'No option',
    answerNotSaved: 'Answer not saved',
    correct: 'Correct',
    partiallyCorrect: 'Partially correct',
    wrong: 'Incorrect',
    yourAnswer: 'Your answer',
    correctAnswer: 'Correct answer',
    stepByStep: 'Step-by-step solution',
    pointsShort: ' pts',
    percentOf: (value: string) => value + '%',
    statistics: 'Statistics',
    chooseNewPractice: 'Choose new practice',
    deleteSession: 'Delete session',
    deleteResult: 'Delete result',
    sessionInProgress: 'Session in progress',
    resumeSession: 'Resume session',
    answeredOf: (done: number, total: number) => done + '/' + total + ' answered',
    itemsCount: (count: number) => count + plural(count, ' item', ' items'),
    startSessionLabel: 'Start session',
    mixedPractice: 'Mixed practice',
    mixedQuiz: 'Mixed quiz'
  },

  welcome: {
    title: 'Welcome',
    text: 'Practise for both midterms and the final exam in NASP: problems, theory, mock exams and proofs in one place.',
    start: 'Start'
  },

  storageError: 'The browser cannot save data. Changes may be lost after a refresh.',

  submitLabels: {
    final: 'Submit final',
    mock: 'Submit midterm',
    theory: 'Submit quiz',
    problems: 'Submit practice',
    retry: 'Submit practice'
  },

  modeNames: {
    theory: 'Theory',
    problems: 'Problems',
    mock: 'Mock midterm',
    final: 'Mock final',
    retry: 'Retry mistakes'
  },
  proofsMode: 'Proofs',

  confirm: {
    newSessionTitle: 'Start a new session?',
    newSessionDescription: 'The session in progress and its answers will be deleted.',
    newSessionAction: 'Start new session',
    incompleteItems: (count: number) => 'Items without a complete answer: ' + count + '. ',
    submitFinalTitle: 'Submit the mock final?',
    submitMockTitle: 'Submit the mock midterm?',
    submitSessionTitle: 'Submit the whole session?',
    submitDescription: 'After submitting you can review the points and solutions.',
    deleteSessionTitle: 'Delete the session in progress?',
    deleteSessionDescription: 'The answers entered so far will be deleted.',
    deleteResultTitle: 'Delete the saved result?',
    deleteResultDescription: 'The session will be removed from the history and statistics.'
  },

  invalidNumber: 'Enter a valid number or leave the field empty.',

  filters: {
    groupLabel: 'Material selection',
    sessionSettings: 'Session settings',
    timeLimit: 'Time limit (min)',
    timeLimitAria: 'Time limit in minutes',
    timeLimitRange: (min: number, max: number) => min + '–' + max + ' minutes'
  },

  ready: {
    examTimePrefix: ' · Time ',
    mockIntro: 'Problems and theory questions from all six lectures of the selected midterm.',
    retryIntro: 'Practice topics where you last made a mistake, earned only part of the points or skipped an item.',
    mockDescription: (problems: number, theory: number, points: number, fivePerQuestion: boolean) =>
      problems +
      plural(problems, ' problem', ' problems') +
      ' · ' +
      theory +
      plural(theory, ' theory question', ' theory questions') +
      ' · ' +
      points +
      ' points' +
      (fivePerQuestion ? ' · 5 per question' : ''),
    retryDescription: (count: number) => 'Items to repeat: ' + count,
    startMock: 'Start mock midterm',
    startRetry: 'Start retrying',
    noRetryMistakes: 'There are no saved mistakes to retry for this midterm.',
    finalRange: 'P01–P12 · Material of both midterms.',
    finalInProgress: 'Final in progress',
    finalBreakdown: (problems: number, theory: number, proof: number, points: number) =>
      [
        problems + plural(problems, ' problem', ' problems'),
        theory + plural(theory, ' classic theory question', ' classic theory questions'),
        proof + plural(proof, ' written proof (*)', ' written proofs (*)'),
        points + ' points'
      ].join(' · '),
    startFinalLabel: 'Start final',
    examComposition: 'Exam composition',
    startFinal: 'Start final',
    proofFootnote: 'The * mark denotes a written proof. After submitting, compare it with the model and save a self-assessment.',
    theoryMeta: 'One correct answer per question.',
    problemsMeta: (count: number) => count + plural(count, ' problem', ' problems') + ' · 15 min per problem',
    questionCount: 'Number of questions',
    problemCount: 'Number of problems',
    newQuiz: 'New quiz',
    newPractice: 'New practice',
    startQuiz: 'Start quiz',
    startPractice: 'Start practice',
    theoryTitle: 'Theory quiz',
    problemsTitle: 'Problems',
    problemsSameMaterial: 'Problems for the same material',
    theorySameMaterial: 'Practice theory questions for the same material',
    openBank: 'Open the question bank',
    practiceByType: 'Practice by problem type',
    theoryTopics: 'Topics to review',
    problemTypes: 'Problem types'
  },

  bank: {
    title: 'Question bank',
    search: 'Search questions',
    placeholder: 'Enter a term or part of a question',
    openAll: 'Open all questions',
    closeAll: 'Close all questions',
    shown: (found: number, total: number) => 'Showing ' + found + ' of ' + total + ' questions',
    noResults: 'No questions match the search.'
  },

  proofs: {
    title: 'Proofs',
    intro:
      'A guide to the proofs from P01–P12. For each proof, start from the assumptions, justify the key step and finish with the correct claim.',
    lecture: 'Lecture',
    count: (count: number) =>
      count + plural(count, ' proof', ' proofs') + ' · Supplementary proofs work out claims related to the material.',
    supplementary: ' · Supplementary proof',
    whatToShow: 'What to show for points',
    model: 'Model proof',
    commonMistake: 'Common mistake.',
    pending: 'Awaiting self-assessment',
    selfAssessment: 'Self-assessment',
    selfAssessmentTitle: 'Proof self-assessment',
    selfAssessmentHint: 'Mark the parts you justified in your proof.',
    saveSelfAssessment: 'Save self-assessment',
    yourProof: 'Your proof',
    notSaved: 'The self-assessment was not saved. Try again.',
    saved: 'The self-assessment has been saved.'
  },

  clock: {
    overtime: 'Time exceeded',
    remaining: 'Time remaining',
    wholeFinal: 'Whole final',
    wholeMock: 'Whole midterm',
    problemTime: 'Problem time',
    overTarget: (time: string) => 'Over target ' + time,
    target: (time: string) => 'Target ' + time
  },

  attempt: {
    statusLabels: { empty: 'No answer', partial: 'Partially filled', complete: 'Answered', skipped: 'Skipped' },
    positionLabel: (position: number, status: string, proof: boolean, flagged: boolean) =>
      'Item ' +
      position +
      ', ' +
      status.toLowerCase() +
      (proof ? ', written proof' : '') +
      (flagged ? ', flagged to return to' : ''),
    intro: 'Go through all items and change your answers until you submit. Answers are saved as you work.',
    backToChoice: 'Back to selection',
    overview: 'Item overview',
    positionsLabel: 'Session items',
    solutionsNote: 'You will see the solutions and points after submitting the whole session.',
    theoryQuestion: 'Theory question',
    writtenProof: 'Written proof *',
    problem: 'Problem',
    itemOf: (label: string, position: number, total: number) => label + ' ' + position + ' of ' + total,
    item: 'Item',
    flag: 'Flag to return to',
    include: 'Include item',
    skip: 'Skip item'
  },

  review: {
    correctAnswerPill: 'Correct answer',
    yourAnswerPill: 'Your answer',
    earlierChoiceMissing: 'The choice from the earlier session was not saved.',
    whyCorrect: 'Why is this answer correct?'
  },

  summary: {
    title: 'Session summary',
    noProcessedItems: 'There are no processed items to save to the history.',
    timedOut: 'Time ran out',
    endedEarly: 'Ended early',
    finished: 'Finished session',
    flags: ['Correct', 'Practice pace', 'Repeat', 'Awaiting self-assessment'],
    pendingCount: (count: number) => count + ' awaiting self-assessment',
    groupByTopic: 'Result by topic',
    groupByLecture: 'Result by lecture',
    groupByType: 'Result by problem type',
    withAnswer: 'With an answer',
    processedItems: 'Processed items',
    processedQuestions: 'Processed questions',
    processedProblems: 'Processed problems',
    pendingProofPoints: (points: string) => 'Self-assessment of proofs has ' + points + ' pts left.',
    pointsSoFar: 'Points so far',
    points: 'Points',
    successRate: 'Success rate',
    totalTime: 'Total time',
    proofGuide: 'Proof guide',
    practiceLecture: 'Practice lecture',
    practiceType: 'Practice this type',
    toRepeat: 'To repeat',
    reviewTitle: 'Review of answers and solutions',
    backToStatistics: 'Back to statistics'
  },

  stats: {
    headers: ['Material', 'Processed', 'Points', 'Success rate', 'Avg. time'],
    filtersLabel: 'Statistics filters',
    allMaterial: 'All material',
    sessionKind: 'Session type',
    allSessions: 'All sessions',
    retryLabel: 'Practice based on results',
    retryText: 'New practice on the topics you struggled with.',
    intro: 'Results are saved in this browser. Submitted and skipped items count towards the statistics.',
    noMatchingSessions: 'There are no saved sessions for the selected filters.',
    noSessions: 'Results will appear here after your first finished practice or quiz.',
    theoryQuiz: 'Theory quiz',
    problemPractice: 'Problem practice',
    savedSessions: 'Saved sessions',
    processedItems: 'Processed items',
    gradedPoints: 'Graded points',
    averagePerItem: 'Avg. per item',
    pendingAssessment: 'Awaiting self-assessment',
    byLecture: 'By lecture',
    byTopic: 'By problem type and theory topic',
    history: 'Session history',
    earlierSession: 'Earlier session',
    withAnswerCount: (answered: number, planned: number) => answered + '/' + planned + ' with an answer',
    processedCount: (processed: number, planned: number) => processed + '/' + planned + ' processed',
    selfAssessmentInProgress: ' · Self-assessment in progress',
    openSummary: 'Open summary'
  },

  csv: {
    button: 'Download statistics (.csv)',
    fileName: 'nasp-statistics',
    separator: ',',
    headers: [
      'Finished',
      'Session',
      'Session type',
      'Material',
      'Scope',
      'Lecture',
      'Item type',
      'Item',
      'Outcome',
      'Points',
      'Max points',
      'Time (s)'
    ],
    kinds: { problems: 'Problem', theory: 'Theory question', proof: 'Proof' },
    outcomes: {
      correct: 'Correct',
      partial: 'Partly correct',
      wrong: 'Wrong',
      skipped: 'Skipped',
      pending: 'Awaiting self-assessment'
    }
  },

  advent: {
    title: 'NASP Advent House',
    intro: 'Open a window and solve the problem behind the door.',
    solved: 'solved',
    progressLabel: 'Solved Advent problems',
    today: (day: number) => 'Today is December ' + day,
    calendarLabel: 'Advent calendar',
    yardLabel: 'A character cracks a whip next to a snowman solving problems on a computer. Another character sweeps the snow.',
    dateLabel: (day: number) => 'December ' + day,
    windowLabel: (day: number, today: boolean, solved: boolean) =>
      'December ' + day + (today ? ', today' : '') + (solved ? ', solved' : ''),
    closeTask: 'Close problem',
    windowSolved: 'This window is solved.',
    check: 'Check answer',
    hint: 'Hint',
    fillAllFields: 'Fill in all answer fields.',
    correct: 'Correct! The window is solved.',
    checkMarked: 'Check the marked parts or open the Hint.'
  }
};
