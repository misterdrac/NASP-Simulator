import { pick } from './problem-format.mjs';

const portraits = {
  izazov: ['profesor-nasp.webp', 550, 508, 'Der Professor schwingt eine Peitsche neben einem roten Kreuz.'],
  zamah: ['profesor-zamah.webp', 384, 384, 'Der Professor hebt die Peitsche und lässt sie durch die Luft sausen.'],
  mete: ['profesor-mete.webp', 384, 384, 'Der Professor fegt mit dem Borstenende des Besens nach links.'],
  metla: ['profesor-metla.webp', 384, 384, 'Der Professor schwingt einen Besen über den Boden nach rechts.'],
  razmislja: ['profesor-razmislja.webp', 384, 384, 'Der Professor denkt nach, die Hand am Kinn.'],
  objasnjava: ['profesor-objasnjava.webp', 384, 384, 'Der Professor hebt beim Erklären den Finger.'],
  bodri: ['profesor-bodri.webp', 384, 384, 'Der Professor lächelt und streckt die offene Hand aus.'],
  palac: ['profesor-palac.webp', 384, 384, 'Der Professor lächelt mit erhobenem Daumen.'],
  slavi: ['profesor-slavi.webp', 384, 384, 'Der Professor hüpft mit in die Luft gereckten Armen.']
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
    title: 'Noch eine Runde',
    quotes: [
      'Wenn du hängst, geh zum ersten Schritt zurück, den du begründen kannst.',
      'Nimm das kleinstmögliche Beispiel. Daran sieht man meist sofort, wo es schiefgelaufen ist.',
      'Finde die erste falsche Entscheidung. Die übrigen bauen oft nur darauf auf.',
      'Wenn deine Rechnung zerfällt, schreib auf, was du vor dem ersten Schritt weißt.',
      'Noch einmal. Jetzt weißt du wenigstens, wo die Falle lauert.'
    ]
  },
  {
    from: 50,
    title: 'Ermutigt',
    quotes: [
      'Das Fundament steht. Nimm einen Fehler und löse denselben Aufgabentyp mit anderen Zahlen.',
      'So baut man Form auf. Wiederhole eine Aufgabe und erkläre dabei jeden Schritt.',
      'Du weißt schon, wo du anfängst. Übe jetzt den Moment, in dem du den nächsten Zug wählst.',
      'Die halbe Arbeit ist, den Aufgabentyp zu erkennen. Die andere Hälfte festigst du mit einem guten Beispiel.',
      'Vergleiche jetzt die Vorgehensweisen. Finde die genaue Stelle, an der sich deine und meine getrennt haben.'
    ]
  },
  {
    from: 70,
    title: 'Zufrieden',
    quotes: [
      'Läuft gut. Prüfe die Randfälle, denn dort versteckt sich oft der letzte Punkt.',
      'Guter Durchgang. Versuche, bei jeder Antwort in einem Satz zu sagen, warum sie gilt.',
      'Du erkennst schon Muster. Ändere eine Bedingung und sieh, wann sich die Lösung ändert.',
      'Du hast das Verfahren gut im Griff. Suche eine Stelle, an der du die Rechnung kürzen kannst.',
      'Noch etwas Präzision im letzten Schritt, und du kannst die Antwort ruhig abgeben.'
    ]
  },
  {
    from: 75,
    title: 'Beeindruckt',
    quotes: [
      'Das sieht schon nach einem sicheren Verfahren aus. Probier es an einer schwereren Variante.',
      'Das Tempo gefällt mir. Löse jetzt denselben Typ, ohne aufs Beispiel zu schauen.',
      'Du weißt, wohin du willst. Erkläre zum Abschluss, warum dein Verfahren auch am Rand gilt.',
      'So, jetzt bist du in Form. Nimm andere Zahlen und bestätige, dass derselbe Trick noch funktioniert.',
      'Das ist ein gutes Ergebnis. Prüfe jetzt, ob du es mit einer neuen Eingabe wiederholen kannst.'
    ]
  },
  {
    from: 100,
    title: 'Begeistert',
    quotes: [
      'Hundert Prozent! Übernimm jetzt die Tafel und zeig, wie du zur Lösung gekommen bist.',
      'Sauber! Sogar die NULL-Blätter sitzen am richtigen Platz.',
      'Volle Punktzahl. So sieht ein Algorithmus aus, der alle Prüfungen bestanden hat.',
      'Makellos! Das ist der Moment, in dem sogar der schlechteste Fall aufatmen darf.',
      'Hundert Prozent. Heute geben wir TRUE zurück, ohne eine einzige Fußnote.'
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
  const alt = action === 'toss' ? 'Der Professor wirft Peitsche und Besen weg und feiert die volle Punktzahl.' : undefined;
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
        <p>Stimmung <strong>${level + 1}/5 · ${mood.title}</strong></p>
        <meter aria-label="Stimmung" min="0" max="5" value="${level + 1}"></meter>
      </div>
      <button type="button" class="button text-button" data-veteran-next>Anderer Spruch</button>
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
  return `<aside class="lecture-coach" aria-label="Tipp zu diesem Thema">
    ${portrait(pose, { lazy: true, alt: '' })}
    <details open>
      <summary>Tipp zu diesem Thema</summary>
      <p class="veteran-speech">„${tip}”</p>
    </details>
  </aside>`;
}
