import { lectures, types, makeProblem, shuffle } from './problems.mjs';
import { theoryCards, makeTheoryProblem } from './theory.mjs';
import { proofs, proofsById } from './proofs.mjs';

export const exams = {
  1: { title: 'Erste Zwischenprüfung', range: 'P01–P06', lectures: lectures.slice(0, 6) },
  2: { title: 'Zweite Zwischenprüfung', range: 'P07–P12', lectures: lectures.slice(6) },
  3: { title: 'Abschlussprüfung', range: 'P01–P12', lectures }
};

const libraryIds = {
  overview: 'libfile_a2db52304c208191a171248b6d056bd0',
  exam: 'libfile_1877588546688191922777c19f1dcd2e',
  P07: 'libfile_21270833bbb08191b6caadbd8b7dd637',
  P08: 'libfile_b0d53fa1dd708191b68aad33b5ad9a04',
  P09: 'libfile_3c4e22884578819184445274ed09c475',
  P10: 'libfile_2a98f7054d948191835abc83032f21e3',
  P11: 'libfile_8425a21b056c81919c5115971943896f',
  P12: 'libfile_106f0c6b1edc81918fa2f8b9452869d0'
};

export function sourceFor(lecture) {
  return 'https://chatgpt.com/library?file_id=' + (libraryIds[lecture] ?? libraryIds.overview) + '&amp;account_id=personal';
}

export function practiceHref(kind, scope, exam) {
  const section = kind === 'theory' ? 'teorija' : 'zadaci';
  return '#' + section + '-' + (scope === 'mixed' ? 'k' + exam : scope.toLowerCase());
}

export function practiceAt(hash) {
  const match = /^#(teorija|zadaci)-(p(?:0[1-9]|1[0-2])|k[12])$/.exec(hash);
  if (!match) return null;
  const [, section, target] = match;
  const kind = section === 'teorija' ? 'theory' : 'problems';
  const mixed = target.startsWith('k');
  const exam = mixed ? Number(target[1]) : target <= 'p06' ? 1 : 2;
  return { kind, exam, scope: mixed ? 'mixed' : target.toUpperCase() };
}

export const questionKind = (kind, entry) => entry?.kind ?? kind;

export function resolveQuestion(kind, entry) {
  const mode = questionKind(kind, entry);
  const problem = mode === 'theory' ? makeTheoryProblem(entry) : mode === 'proof' ? proofsById.get(entry.id) : makeProblem(entry);
  return entry.maxPoints === undefined ? problem : { ...problem, maxPoints: entry.maxPoints };
}

export function validEntry(kind, entry) {
  const mode = questionKind(kind, entry);
  if (mode === 'proof') return Number.isInteger(entry?.seed) && proofsById.has(entry.id);
  const bank = mode === 'theory' ? theoryCards : mode === 'problems' ? types : [];
  return Number.isInteger(entry?.seed) && bank.some(item => item.id === entry.id);
}

export function variantOf(problem) {
  if (problem.variantKey) return JSON.stringify(problem.variantKey);
  const statements = problem.id === 'asymptotic' ? [...problem.fields[0].options].sort() : [];
  return JSON.stringify([problem.prompt, problem.given, statements]);
}

function entry(id, rng) {
  return { id, seed: Math.floor(rng() * 4294967296) };
}

function newProblem(id, recent, rng, avoid = {}) {
  const seen = recent[id] ?? [];
  let best;
  let oldest = seen.length;

  for (let i = 0; i < 96; i++) {
    const item = entry(id, rng);
    const problem = makeProblem(item);
    const signature = variantOf(problem);
    const repeats = signature === avoid.variant || (avoid.problem && problem.given && problem.given === avoid.problem.given);
    const index = repeats ? seen.length : seen.indexOf(signature);
    best ??= { item, signature };
    if (index < oldest) {
      best = { item, signature };
      oldest = index;
      if (index === -1) break;
    }
  }
  recent[id] = [...seen.filter(value => value !== best.signature), best.signature].slice(-4);
  return best.item;
}

function newTheory(lecture, count, recent, rng) {
  const bank = theoryCards.filter(card => card.lecture === lecture);
  const seen = recent[lecture] ?? [];
  const unseen = shuffle(bank.filter(card => !seen.includes(card.id)), rng).map(card => card.id);
  const chosen = [...unseen, ...seen].slice(0, count);
  rememberTheory(lecture, chosen, bank.length, recent);
  return chosen.map(id => entry(id, rng));
}

function rememberTheory(lecture, ids, bankLength, recent) {
  const seen = recent[lecture] ?? [];
  recent[lecture] = [...seen.filter(id => !ids.includes(id)), ...ids].slice(1 - bankLength);
}

export function theoryLengths(scope) {
  if (scope === 'mixed') return [6, 12, 18];
  const size = theoryCards.filter(card => card.lecture === scope).length;
  return [3, 6, 9, size].filter((count, i, sizes) => count <= size && count > 0 && sizes.indexOf(count) === i);
}

export const practiceLengths = [2, 4, 8];

export function createPlan({ kind, exam, scope, questionCount }, history = {}, rng = Math.random) {
  const recent = { ...history };
  const lessons = exams[exam].lectures.map(([id]) => id);
  const mixed = scope === 'mixed';
  if (kind === 'theory') {
    const lengths = theoryLengths(scope);
    const total = lengths.includes(questionCount) ? questionCount : lengths[1];
    const plan = mixed
      ? lessons.flatMap(id => newTheory(id, total / lessons.length, recent, rng))
      : newTheory(scope, total, recent, rng);
    return { plan: shuffle(plan, rng), recent };
  }

  let ids;
  if (mixed) {
    const picks = lessons.map(lecture => shuffle(types.filter(type => type.lecture === lecture), rng)[0].id);
    const extra = shuffle(types.filter(type => lessons.includes(type.lecture) && !picks.includes(type.id)), rng)[0];
    ids = [...picks, extra.id];
  } else {
    const available = shuffle(types.filter(type => type.lecture === scope || type.id === scope), rng);
    if (!available.length) return { plan: [], recent };
    const count = practiceLengths.includes(questionCount) ? questionCount : Math.max(2, available.length);
    ids = Array.from({ length: count }, (_, index) => available[index % available.length].id);
  }
  return { plan: shuffle(ids, rng).map(id => newProblem(id, recent, rng)), recent };
}

export const mockLengths = [7, 8, 9, 10];
export const examPoints = { mock: 35, final: 30 };

export function withExamPoints(plan, kind) {
  const cents = 100 * examPoints[kind];
  const base = Math.floor(cents / plan.length);
  const remainder = cents % plan.length;
  return plan.map((item, index) => ({ ...item, maxPoints: (base + Number(index < remainder)) / 100 }));
}

export function mockComposition(count) {
  const problems = Math.round(0.7 * count);
  return { problems, theory: count - problems };
}

export function createMockPlan(exam, count, history, rng = Math.random) {
  const { problems, theory } = mockComposition(mockLengths.includes(count) ? count : mockLengths[0]);
  const recent = { ...history, problems: { ...history.problems }, theory: { ...history.theory } };
  const lectures = shuffle(exams[exam].lectures.map(([id]) => id), rng);
  const practiced = lectures.slice(0, problems);
  const problemTypes = practiced.map(lecture => shuffle(types.filter(type => type.lecture === lecture), rng)[0]);
  if (problems > practiced.length) {
    problemTypes.push(shuffle(types.filter(type => practiced.includes(type.lecture) && !problemTypes.includes(type)), rng)[0]);
  }
  const theoryLectures = [...lectures.slice(problems), ...shuffle(practiced, rng)].slice(0, theory);
  const plan = [
    ...problemTypes.map(({ id }) => ({ ...newProblem(id, recent.problems, rng), kind: 'problems' })),
    ...theoryLectures.flatMap(lecture => newTheory(lecture, 1, recent.theory, rng)).map(item => ({ ...item, kind: 'theory' }))
  ];
  return { plan: withExamPoints(shuffle(plan, rng), 'mock'), recent };
}

export const finalLengths = [10, 15, 20, 25, 30, 35];

export function finalComposition(count) {
  const problems = Math.floor((7 * count + 5) / 10);
  const proof = count === 10 ? 1 : 2;
  return { problems, theory: count - problems - proof, proof };
}

export function createFinalPlan(count, history = {}, rng = Math.random) {
  const size = finalLengths.includes(count) ? count : 10;
  const { problems, theory, proof } = finalComposition(size);
  const recent = { problems: { ...history.problems }, theory: { ...history.theory }, proofs: { ...history.proofs } };
  const firstHalf = rng() < 0.5 ? 1 : 2;
  const split = (total, half, extraHalf) => Math.floor(total / 2) + Number(total % 2 && half === extraHalf);
  const plan = [];

  for (const half of [1, 2]) {
    const lessons = shuffle(exams[half].lectures.map(([lecture]) => lecture), rng);
    const groups = lessons.map(lecture => shuffle(types.filter(type => type.lecture === lecture), rng));
    // Walk the lectures first, and exhaust their task types before reusing one.
    const taskTypes = [...groups.map(group => group[0]), ...shuffle(groups.flatMap(group => group.slice(1)), rng)];
    const covered = new Set();
    for (let i = 0; i < split(problems, half, firstHalf); i++) {
      const type = taskTypes[i % taskTypes.length];
      covered.add(type.lecture);
      plan.push({ ...newProblem(type.id, recent.problems, rng), kind: 'problems' });
    }

    if (split(proof, half, 3 - firstHalf)) {
      const last = recent.proofs[half];
      const eligible = shuffle(proofs.filter(item => lessons.includes(item.lecture) && !item.supplement && item.id !== last), rng);
      const chosen = eligible.find(item => !covered.has(item.lecture)) ?? eligible[0];
      covered.add(chosen.lecture);
      recent.proofs[half] = chosen.id;
      plan.push({ ...entry(chosen.id, rng), kind: 'proof' });
    }

    const theoryLectures = [...lessons.filter(lecture => !covered.has(lecture)), ...lessons.filter(lecture => covered.has(lecture))];
    for (const lecture of theoryLectures.slice(0, split(theory, half, 3 - firstHalf))) {
      plan.push({ ...newTheory(lecture, 1, recent.theory, rng)[0], kind: 'theory' });
    }
  }

  return { plan: withExamPoints(shuffle(plan, rng), 'final'), recent };
}

export function retryTopics(results, exam) {
  const latest = new Map();
  const bank = new Map([...types, ...theoryCards].map(card => [card.id, card]));
  const lecturesInExam = new Set(exams[exam].lectures.map(([lecture]) => lecture));
  const recent = results.filter(result => result.exam === exam || result.exam === 3)
    .sort((a, b) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0));
  for (const result of recent) {
    const topics = new Map();
    for (const item of result.entries) {
      const kind = questionKind(result.kind, item);
      const card = bank.get(item.problem.id);
      if (!card || !lecturesInExam.has(card.lecture)) continue;
      const id = kind === 'theory' ? kind + '|' + card.lecture + '|' + card.title : kind + '|' + card.id;
      const loss = 1 - item.points / item.problem.maxPoints;
      if (!topics.has(id) || loss >= topics.get(id).loss) topics.set(id, { ...item, card, kind, loss });
    }
    for (const [id, topic] of [...topics].sort((a, b) => b[1].loss - a[1].loss)) {
      if (!latest.has(id)) latest.set(id, topic);
    }
  }
  return [...latest.values()].filter(topic => topic.loss > 0);
}

export function createRetryPlan(topics, history, rng = Math.random) {
  const recent = { ...history, problems: { ...history.problems }, theory: { ...history.theory } };
  const plan = topics.slice(0, 8).map(({ kind, card, variant, problem }) => {
    if (kind === 'problems') {
      return { ...newProblem(card.id, recent.problems, rng, { variant: variant ?? variantOf(problem), problem }), kind };
    }
    const bank = theoryCards.filter(item => item.lecture === card.lecture);
    const alternatives = shuffle(bank.filter(item => item.id !== card.id && item.title === card.title), rng);
    const chosen = alternatives.find(item => !recent.theory[card.lecture]?.includes(item.id)) ?? alternatives[0] ?? card;
    rememberTheory(card.lecture, [chosen.id], bank.length, recent.theory);
    return { ...entry(chosen.id, rng), kind };
  });
  return { plan: shuffle(plan, rng), recent };
}
