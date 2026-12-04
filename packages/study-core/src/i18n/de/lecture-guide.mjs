import { exams, practiceHref, sourceFor } from './practice.mjs';
import { firstLectures } from './lectures-first.mjs';
import { secondLectures } from './lectures-second.mjs';
import { lectureExamples, mountLectureExamples } from './lecture-examples.mjs';
import { redBlackAnchor } from './red-black-practice.mjs';
import { lessonTip } from './veteran.mjs';

const notes = { ...firstLectures, ...secondLectures };
const groups = [exams[1], exams[2]];
const anchorFor = id => 'predavanja-' + id.toLowerCase();

export function lectureAt(hash) {
  if (hash === '#' + redBlackAnchor) return 'P08';
  return /^#predavanja-(p(?:0[1-9]|1[0-2]))$/.exec(hash)?.[1].toUpperCase();
}

function contents(active) {
  return `<nav class="lecture-contents" aria-label="Inhalt der Vorlesung">
    <div class="lecture-contents-list">
      ${groups.map(group => `<div>
        <h2>${group.title}</h2>
        <ul>${group.lectures.map(([id, title]) => `<li><a href="#${anchorFor(id)}"${active === id ? ' aria-current="page"' : ''}>
          <span class="mode-code">${id}</span><span>${title}</span></a></li>`).join('')}</ul>
      </div>`).join('')}
    </div>
    <label class="length-control lecture-mobile-select">Vorlesung
      <select data-lecture-choice>${groups.map(group => `<optgroup label="${group.title}">
        ${group.lectures.map(([id, title]) => `<option value="${id}"${active === id ? ' selected' : ''}>${id} · ${title}</option>`).join('')}
      </optgroup>`).join('')}</select>
    </label>
  </nav>`;
}

function topicPanel(id, topic, index) {
  const anchor = topic.treeMode === 'insert' ? redBlackAnchor : anchorFor(id) + '-tema-' + (index + 1);
  const examples = topic.treeMode || topic.body.includes('<template data-example ');
  return `<section class="lesson-topic" aria-labelledby="${anchor}">
    <div class="lesson-theory">
      <header class="lesson-theory-heading">
        <p class="lesson-number">Thema ${index + 1}</p>
        <p class="lecture-location">PDF S. ${topic.pages}</p>
        <div class="lesson-title">
          <h2 id="${anchor}" tabindex="-1">${topic.title}</h2>
          <p class="lecture-english" lang="en">${topic.englishTitle}</p>
        </div>
      </header>
      <div class="lesson-theory-content">
        <div class="lesson-theory-body">${topic.body}</div>
        ${lessonTip(topic.tip, Number(id.slice(1)) + index)}
      </div>
    </div>
    ${examples ? lectureExamples(topic.treeMode) : ''}
  </section>`;
}

export function lectureGuide(id = 'P01') {
  const exam = id <= 'P06' ? 1 : 2;
  const group = exams[exam];
  const [, title] = group.lectures.find(([lecture]) => lecture === id);
  const { englishTitle, intro, topics } = notes[id];
  const anchor = anchorFor(id);
  const source = exam === 1 ? 'NASP-Aufgabensammlung' : 'Vorlesungs-PDF';
  return `<div class="lecture-layout">
    ${contents(id)}
    <article class="lecture-article" data-lecture-id="${id}" aria-labelledby="${anchor}">
      <header class="lecture-heading">
        <div>
          <p class="eyebrow">${id} · ${group.title}</p>
          <h1 id="${anchor}" tabindex="-1">${title}</h1>
          <p class="lecture-english" lang="en">${englishTitle}</p>
        </div>
        <div class="lecture-actions">
          <a href="${sourceFor(id)}" target="_blank" rel="noopener">${source}</a>
        </div>
      </header>
      <p class="lecture-intro">${intro}</p>
      <div class="lesson-topics">${topics.map((topic, index) => topicPanel(id, topic, index)).join('')}</div>
      <nav class="lecture-actions lecture-practice" aria-label="Übungen zur Vorlesung">
        <a class="button secondary" href="${practiceHref('theory', id, exam)}">Theorie üben</a>
        <a class="button primary" href="${practiceHref('problems', id, exam)}">Übungsaufgaben</a>
      </nav>
    </article>
  </div>`;
}

export function mountLectureGuide(screen) {
  screen.querySelector('[data-lecture-choice]').addEventListener('change', event => {
    location.hash = anchorFor(event.target.value);
  });
  const article = screen.querySelector('.lecture-article');
  const topics = notes[article.dataset.lectureId].topics;
  article.querySelectorAll('.lesson-topic').forEach((panel, index) => {
    if (panel.querySelector('[data-lecture-examples]')) mountLectureExamples(panel, topics[index].treeMode);
  });
}
