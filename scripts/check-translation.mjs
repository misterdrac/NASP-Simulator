// Compares a translated module set (packages/study-core/src/i18n/<lang>) with the Croatian v21 source.
// Translations may change visible text only: structure, ids, answers, option order and points must match.
// Usage: node scripts/check-translation.mjs en|de [--quiet]
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import process from 'node:process';

const lang = process.argv[2];
if (!['en', 'de'].includes(lang)) {
  console.error('Usage: node scripts/check-translation.mjs en|de');
  process.exit(2);
}
const v21 = new URL('../packages/study-core/src/v21/', import.meta.url);
const translated = new URL(`../packages/study-core/src/i18n/${lang}/`, import.meta.url);
const load = (base, file) => import(new URL(file, base).href);
const problems = [];
const check = (label, fn) => {
  try {
    fn();
  } catch (error) {
    problems.push(label + ': ' + (error.message.split('\n')[0] ?? error.message));
  }
};

// 1. Same files and the same exported names.
const files = readdirSync(v21)
  .filter(file => file.endsWith('.mjs'))
  .sort();
check('file list', () =>
  assert.deepEqual(
    readdirSync(translated)
      .filter(file => file.endsWith('.mjs'))
      .sort(),
    files
  )
);
for (const file of files) {
  const [a, b] = await Promise.all([load(v21, file), load(translated, file)]);
  check(file + ' exports', () => assert.deepEqual(Object.keys(b).sort(), Object.keys(a).sort()));
}

// 2. No Croatian letters left in the translated text (`--files a.mjs,b.mjs` limits this check to some files).
const onlyFiles = process.argv
  .find(arg => arg.startsWith('--files='))
  ?.slice('--files='.length)
  .split(',');
for (const file of files.filter(name => !onlyFiles || onlyFiles.includes(name))) {
  const lines = readFileSync(new URL(file, translated), 'utf8').split('\n');
  lines.forEach((line, index) => {
    if (/[čćžšđČĆŽŠĐ]/.test(line))
      problems.push(`${file}:${index + 1} still contains Croatian letters: ${line.trim().slice(0, 90)}`);
  });
}

// 3. Behaviour: generated questions keep their answers, field types, option order and points.
const [hrProblems, xxProblems] = await Promise.all([load(v21, 'problems.mjs'), load(translated, 'problems.mjs')]);
check('lectures', () =>
  assert.deepEqual(
    xxProblems.lectures.map(([id]) => id),
    hrProblems.lectures.map(([id]) => id)
  )
);
check('types', () =>
  assert.deepEqual(
    xxProblems.types.map(({ id, lecture }) => [id, lecture]),
    hrProblems.types.map(({ id, lecture }) => [id, lecture])
  )
);
const shape = field => {
  if (field.type === 'number') return ['number', field.answer, Boolean(field.decimals)];
  if (field.type === 'single') return ['single', field.options.length, field.options.indexOf(field.answer)];
  if (field.type === 'multi')
    return ['multi', field.options.length, field.answer.map(answer => field.options.indexOf(answer)).sort()];
  return [field.type];
};
for (const type of hrProblems.types) {
  for (let seed = 1; seed <= 25; seed++) {
    check(`${type.id} seed ${seed}`, () => {
      const a = hrProblems.makeProblem({ id: type.id, seed: seed * 7919 });
      const b = xxProblems.makeProblem({ id: type.id, seed: seed * 7919 });
      assert.deepEqual(b.fields.map(shape), a.fields.map(shape));
      assert.equal(b.steps.length, a.steps.length, 'number of solution steps');
      assert.equal((b.hints ?? []).length, (a.hints ?? []).length, 'number of hints');
      assert.equal(b.maxPoints, a.maxPoints);
      assert.ok(b.prompt && b.title, 'prompt and title present');
    });
  }
}

const [hrTheory, xxTheory] = await Promise.all([load(v21, 'theory.mjs'), load(translated, 'theory.mjs')]);
check('theory card ids', () =>
  assert.deepEqual(
    xxTheory.theoryCards.map(card => card.id),
    hrTheory.theoryCards.map(card => card.id)
  )
);
for (const card of hrTheory.theoryCards) {
  check(`theory ${card.id}`, () => {
    const a = hrTheory.makeTheoryProblem({ id: card.id, seed: 4242 });
    const b = xxTheory.makeTheoryProblem({ id: card.id, seed: 4242 });
    assert.deepEqual(b.fields.map(shape), a.fields.map(shape));
    const other = xxTheory.theoryCards.find(item => item.id === card.id);
    assert.equal(other.alternatives.length, card.alternatives.length);
    assert.equal(new Set([other.answer, ...other.alternatives]).size, 1 + card.alternatives.length, 'options must stay distinct');
  });
}

const [hrProofs, xxProofs] = await Promise.all([load(v21, 'proofs.mjs'), load(translated, 'proofs.mjs')]);
check('proofs', () =>
  assert.deepEqual(
    xxProofs.proofs.map(proof => [proof.id, proof.lecture, proof.criteria.length, proof.steps.length, proof.supplement]),
    hrProofs.proofs.map(proof => [proof.id, proof.lecture, proof.criteria.length, proof.steps.length, proof.supplement])
  )
);

const [hrPractice, xxPractice] = await Promise.all([load(v21, 'practice.mjs'), load(translated, 'practice.mjs')]);
const { seeded } = await load(v21, 'problem-format.mjs');
for (const size of hrPractice.finalLengths) {
  check(`final plan ${size}`, () =>
    assert.deepEqual(
      xxPractice.createFinalPlan(size, {}, seeded(size)).plan,
      hrPractice.createFinalPlan(size, {}, seeded(size)).plan
    )
  );
}

const [hrFirst, xxFirst, hrSecond, xxSecond] = await Promise.all([
  load(v21, 'lectures-first.mjs'),
  load(translated, 'lectures-first.mjs'),
  load(v21, 'lectures-second.mjs'),
  load(translated, 'lectures-second.mjs')
]);
const lectureShape = lectures =>
  Object.entries(lectures).map(([id, lecture]) => [id, lecture.topics.length, Object.keys(lecture).sort().join(',')]);
check('lectures-first', () => assert.deepEqual(lectureShape(xxFirst.firstLectures), lectureShape(hrFirst.firstLectures)));
check('lectures-second', () => assert.deepEqual(lectureShape(xxSecond.secondLectures), lectureShape(hrSecond.secondLectures)));

const [hrAdvent, xxAdvent] = await Promise.all([load(v21, 'advent.mjs'), load(translated, 'advent.mjs')]);
check('advent plan', () => assert.deepEqual(xxAdvent.adventPlan, hrAdvent.adventPlan));

if (problems.length) {
  console.error(`${lang}: ${problems.length} problem(s)`);
  for (const problem of problems.slice(0, process.argv.includes('--quiet') ? 20 : 400)) console.error('  - ' + problem);
  process.exit(1);
}
console.log(`${lang}: translation matches the v21 structure, answers, option order and points.`);
