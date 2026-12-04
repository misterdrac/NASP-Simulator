import { pick } from './problem-format.mjs';

const portraits = {
  izazov: ['profesor-nasp.webp', 550, 508, 'Profesor zamahuje bičem kraj crvenog križića.'],
  zamah: ['profesor-zamah.webp', 384, 384, 'Profesor podiže bič i zamahuje njime kroz zrak.'],
  mete: ['profesor-mete.webp', 384, 384, 'Profesor mete slamnatim dijelom metle ulijevo.'],
  metla: ['profesor-metla.webp', 384, 384, 'Profesor zamahuje metlom po podu udesno.'],
  razmislja: ['profesor-razmislja.webp', 384, 384, 'Profesor razmišlja s rukom na bradi.'],
  objasnjava: ['profesor-objasnjava.webp', 384, 384, 'Profesor podiže prst dok objašnjava.'],
  bodri: ['profesor-bodri.webp', 384, 384, 'Profesor se osmjehuje i pruža otvoren dlan.'],
  palac: ['profesor-palac.webp', 384, 384, 'Profesor se smiješi s podignutim palcem.'],
  slavi: ['profesor-slavi.webp', 384, 384, 'Profesor poskakuje s rukama podignutima u zrak.']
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
    title: 'Idemo još jedan krug',
    quotes: [
      'Kad zapneš, vrati se na prvi korak koji možeš obrazložiti.',
      'Uzmi najmanji mogući primjer. Na njemu se obično odmah vidi gdje je pošlo krivo.',
      'Pronađi prvu pogrešnu odluku. Ostale se često samo nadovežu na nju.',
      'Ako ti se račun raspe, zapiši što znaš prije prvog koraka.',
      'Ajmo još jednom. Sad barem znaš gdje se krije zamka.'
    ]
  },
  {
    from: 50,
    title: 'Ohrabren',
    quotes: [
      'Temelj je tu. Uzmi jednu pogrešku i probaj riješiti isti tip s drugim brojevima.',
      'Ovako se gradi forma. Ponovi jedan zadatak uz objašnjenje svakog koraka.',
      'Već znaš odakle krenuti. Sad vježbaj trenutak u kojem biraš sljedeći potez.',
      'Pola posla je prepoznati tip zadatka. Drugu polovicu učvrsti jednim dobrim primjerom.',
      'Sad usporedi postupke. Nađi točno mjesto na kojem su se tvoj i moj razišli.'
    ]
  },
  {
    from: 70,
    title: 'Zadovoljan',
    quotes: [
      'Lijepo ide. Provjeri rubne slučajeve jer se tamo često krije zadnji bod.',
      'Dobar prolaz. Probaj za svaki odgovor u jednoj rečenici reći zašto vrijedi.',
      'Sad već prepoznaješ obrasce. Promijeni jedan uvjet i vidi kad se rješenje mijenja.',
      'Dobro držiš postupak. Potraži mjesto na kojem možeš skratiti račun.',
      'Još malo preciznosti u zadnjem koraku i odgovor ćeš moći mirno predati.'
    ]
  },
  {
    from: 75,
    title: 'Impresioniran',
    quotes: [
      'Ovo već izgleda kao siguran postupak. Isprobaj ga na težoj varijanti.',
      'Sviđa mi se tempo. Sad riješi isti tip bez gledanja u primjer.',
      'Znaš kuda ideš. Za finiš objasni zašto tvoj postupak vrijedi i na rubu.',
      'E, sad si u formi. Uzmi drukčije brojeve i potvrdi da isti trik još radi.',
      'Ovo je dobar rezultat. Sad provjeri možeš li ga ponoviti na novom ulazu.'
    ]
  },
  {
    from: 100,
    title: 'Oduševljen',
    quotes: [
      'Sto posto! Sad preuzmi ploču i pokaži kako si došao do rješenja.',
      'Čisto! Čak su i NULL listovi na pravom mjestu.',
      'Puni bodovi. Ovako izgleda algoritam koji je prošao sve provjere.',
      'Besprijekorno! Ovo je trenutak kad i najgori slučaj može odahnuti.',
      'Sto posto. Danas vraćamo TRUE bez ijedne fusnote.'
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
  const alt = action === 'toss' ? 'Profesor odbacuje bič i metlu i slavi puni rezultat.' : undefined;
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
        <p>Raspoloženje <strong>${level + 1}/5 · ${mood.title}</strong></p>
        <meter aria-label="Raspoloženje" min="0" max="5" value="${level + 1}"></meter>
      </div>
      <button type="button" class="button text-button" data-veteran-next>Druga izreka</button>
    </div>
    <div class="veteran-stage" data-position="${position}">
      <div class="veteran-scene" data-pose="${pose}">
        ${sceneContents(pose, action)}
      </div>
      <blockquote class="veteran-speech" aria-live="polite">„${quote}”</blockquote>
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
    note.textContent = '„' + quote + '”';
    playScene(scene);
  });
  playScene(scene);
}

export function lessonTip(tip, index) {
  const pose = lessonPoses[index % lessonPoses.length];
  return `<aside class="lecture-coach" aria-label="Trik za ovu temu">
    ${portrait(pose, { lazy: true, alt: '' })}
    <details open>
      <summary>Trik za ovu temu</summary>
      <p class="veteran-speech">„${tip}”</p>
    </details>
  </aside>`;
}
