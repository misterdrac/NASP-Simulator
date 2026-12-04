import { pick } from './problem-format.mjs';

const portraits = {
  izazov: ['profesor-nasp.webp', 550, 508, 'The professor swings a whip next to a red cross.'],
  zamah: ['profesor-zamah.webp', 384, 384, 'The professor raises the whip and swings it through the air.'],
  mete: ['profesor-mete.webp', 384, 384, 'The professor sweeps to the left with the bristle end of a broom.'],
  metla: ['profesor-metla.webp', 384, 384, 'The professor swings a broom across the floor to the right.'],
  razmislja: ['profesor-razmislja.webp', 384, 384, 'The professor thinks with a hand on his chin.'],
  objasnjava: ['profesor-objasnjava.webp', 384, 384, 'The professor raises a finger while explaining.'],
  bodri: ['profesor-bodri.webp', 384, 384, 'The professor smiles and offers an open palm.'],
  palac: ['profesor-palac.webp', 384, 384, 'The professor smiles with a thumb up.'],
  slavi: ['profesor-slavi.webp', 384, 384, 'The professor jumps with his hands raised in the air.']
};

const scenes = {
  whip: {
    poses: ['izazov', 'zamah'],
    effects: '<span class="veteran-miss" aria-hidden="true">×</span>'
  },
  sweep: {
    poses: ['mete', 'metla'],
    effects: '<span class="veteran-dust" aria-hidden="true"></span>'
  },
  toss: {
    poses: ['slavi', 'palac'],
    effects: `<img class="veteran-toss-item veteran-toss-whip" src="./rekvizit-bic.webp" width="160" height="160" alt="">
      <img class="veteran-toss-item veteran-toss-broom" src="./rekvizit-metla.webp" width="160" height="160" alt="">`
  }
};

const moods = [
  {
    from: 0,
    title: 'Let’s go another round',
    quotes: [
      'When you get stuck, go back to the first step you can justify.',
      'Take the smallest possible example. It usually shows right away where it went wrong.',
      'Find the first wrong decision. The others often just pile on top of it.',
      'If your calculation falls apart, write down what you know before the first step.',
      'Once more. At least now you know where the trap is hiding.'
    ]
  },
  {
    from: 50,
    title: 'Encouraged',
    quotes: [
      'The foundation is there. Take one mistake and try the same type with different numbers.',
      'This is how form is built. Repeat one task, explaining every step.',
      'You already know where to start. Now practise the moment where you pick the next move.',
      'Half the job is recognising the task type. Cement the other half with one good example.',
      'Now compare the approaches. Find the exact spot where yours and mine diverged.'
    ]
  },
  {
    from: 70,
    title: 'Satisfied',
    quotes: [
      'Going nicely. Check the edge cases, since the last point often hides there.',
      'Good run. Try to say in one sentence why each answer holds.',
      'You are recognising patterns now. Change one condition and see when the solution changes.',
      'You hold the method well. Look for a spot where you can shorten the calculation.',
      'A bit more precision in the last step and you can hand in the answer calmly.'
    ]
  },
  {
    from: 75,
    title: 'Impressed',
    quotes: [
      'This already looks like a reliable method. Try it on a harder variant.',
      'I like the pace. Now solve the same type without looking at the example.',
      'You know where you are going. For the finish, explain why your method holds at the boundary too.',
      'Now you are in form. Take different numbers and confirm the same trick still works.',
      'This is a good result. Now check whether you can repeat it on a new input.'
    ]
  },
  {
    from: 100,
    title: 'Delighted',
    quotes: [
      'One hundred percent! Now take the board and show how you got to the solution.',
      'Clean! Even the NULL leaves are in the right place.',
      'Full marks. This is what an algorithm that passed every check looks like.',
      'Flawless! This is the moment even the worst case can breathe out.',
      'One hundred percent. Today we return TRUE without a single footnote.'
    ]
  }
];

const positions = ['left', 'center', 'right'];
const lessonPoses = ['objasnjava', 'razmislja', 'bodri', 'palac'];
const storageKey = 'nasp-vjezba-zadnja-karikatura';
let lastReaction;

function choose(items, previous) {
  return pick(Math.random, items.filter(item => item !== previous));
}

function reactionForScore({ points, max, pending }) {
  if (pending || max <= 0) return null;
  const earned = Math.round(points * 100) * 100;
  const possible = Math.round(max * 100);
  const level = moods.findLastIndex(mood => earned >= mood.from * possible);
  if (level < 0) return null;
  const action = level === moods.length - 1 ? 'toss' : earned >= 60 * possible ? 'sweep' : 'whip';
  return { level, action };
}

function loadReaction() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? lastReaction;
  } catch {
    return lastReaction;
  }
}

function getReaction(id, level, action, visible) {
  const previous = visible ?? loadReaction();
  const { quotes } = moods[level];
  const { poses } = scenes[action];
  if (!visible && previous?.id === id && previous.level === level
    && poses.includes(previous.pose) && quotes.includes(previous.quote) && positions.includes(previous.position)) {
    return previous;
  }
  lastReaction = {
    id, level,
    pose: choose(poses, previous?.pose),
    quote: choose(quotes, previous?.quote),
    position: choose(positions, previous?.position)
  };
  try {
    localStorage.setItem(storageKey, JSON.stringify(lastReaction));
  } catch {}
  return lastReaction;
}

function portrait(pose, { lazy = false, alt = portraits[pose][3] } = {}) {
  const [file, width, height] = portraits[pose];
  return `<img class="veteran-portrait" src="./${file}" width="${width}" height="${height}" decoding="async"${lazy ? ' loading="lazy"' : ''} alt="${alt}">`;
}

function sceneContents(pose, action) {
  const alt = action === 'toss' ? 'The professor throws away the whip and the broom and celebrates the full score.' : undefined;
  return portrait(pose, { alt }) + scenes[action].effects;
}

function playScene(scene) {
  const character = scene.firstElementChild;
  const images = [...scene.querySelectorAll('img')];
  Promise.allSettled(images.map(image => image.decode())).then(() => {
    if (scene.isConnected && scene.firstElementChild === character) scene.dataset.playing = '';
  });
}

export function resultReaction(id, total) {
  const reaction = reactionForScore(total);
  if (!reaction) return '';
  const { level, action } = reaction;
  const { pose, quote, position } = getReaction(id, level, action);
  const mood = moods[level];
  return `<figure class="veteran-reaction" data-mood="${level + 1}" data-veteran-reaction="${action}">
    <div class="veteran-heading">
      <div class="veteran-mood">
        <p>Mood <strong>${level + 1}/5 · ${mood.title}</strong></p>
        <meter aria-label="Mood" min="0" max="5" value="${level + 1}"></meter>
      </div>
      <button type="button" class="button text-button" data-veteran-next>Another quote</button>
    </div>
    <div class="veteran-stage" data-position="${position}">
      <div class="veteran-scene" data-pose="${pose}">
        ${sceneContents(pose, action)}
      </div>
      <blockquote class="veteran-speech" aria-live="polite">“${quote}”</blockquote>
    </div>
  </figure>`;
}

export function mountResultReaction(screen, id) {
  const panel = screen.querySelector('[data-veteran-reaction]');
  if (!panel) return;
  const level = Number(panel.dataset.mood) - 1;
  const action = panel.dataset.veteranReaction;
  const stage = panel.querySelector('.veteran-stage');
  const scene = panel.querySelector('.veteran-scene');
  const note = panel.querySelector('blockquote');
  panel.querySelector('[data-veteran-next]').addEventListener('click', () => {
    const visible = { pose: scene.dataset.pose, quote: note.textContent.slice(1, -1), position: stage.dataset.position };
    const { pose, quote, position } = getReaction(id, level, action, visible);
    stage.dataset.position = position;
    scene.dataset.pose = pose;
    delete scene.dataset.playing;
    scene.innerHTML = sceneContents(pose, action);
    note.textContent = '“' + quote + '”';
    playScene(scene);
  });
  playScene(scene);
}

export function lessonTip(tip, index) {
  const pose = lessonPoses[index % lessonPoses.length];
  return `<aside class="lecture-coach" aria-label="Tip for this topic">
    ${portrait(pose, { lazy: true, alt: '' })}
    <details open>
      <summary>Tip for this topic</summary>
      <p class="veteran-speech">“${tip}”</p>
    </details>
  </aside>`;
}
