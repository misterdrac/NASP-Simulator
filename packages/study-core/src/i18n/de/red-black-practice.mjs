import { table } from './problem-format.mjs';
import { lookupNode, pathsToNull, redBlackTrace, treeRules } from './red-black-tree.mjs';

export const redBlackAnchor = 'predavanja-p08-crveno-crna';

const titles = {
  insert: 'Einfügen in einen Rot-Schwarz-Baum',
  delete: 'Löschen aus einem Rot-Schwarz-Baum',
  inspect: 'Schwarzhöhe und NULL-Blätter'
};
const examples = {
  insert: [
    { title: 'Zickzack (#3)', initial: [30, 10], keys: [20] },
    { title: 'Neue Wurzel (#1)', initial: [], keys: [20] },
    { title: 'Roter Onkel (#2)', initial: [20, 10, 30], keys: [5] },
    { title: 'Gerade Linie (#4)', initial: [30, 20], keys: [10] },
    { title: 'Schwarzer Elternknoten', initial: [20], keys: [10] },
    { title: 'Aufgabe aus der Vorlesung (Abb. 31)', initial: [], keys: [2, 1, 4, 5, 9, 3, 6, 7] }
  ],
  delete: [
    { title: 'Roter Bruder (#1 → #2)', initial: [10, 5, 20, 15, 25, 30], keys: [5] },
    { title: 'Schwarze Neffen (#2)', initial: [10, 5, 20, 15, 25, 30, 27, 40], keys: [5] },
    { title: 'Roter ferner Neffe (#3)', initial: [10, 5, 20, 25], keys: [5] },
    { title: 'Roter naher Neffe (#4 → #3)', initial: [10, 5, 20, 15], keys: [5] },
    { title: 'Roter Ersatzknoten s', initial: [10, 5], keys: [10] },
    { title: 'Knoten hat zwei Kinder', initial: [10, 5, 20, 15, 25], keys: [10] },
    { title: 'Aufgabe aus der Vorlesung (Abb. 42)', initial: [65, 50, 10, 80, 90, 60, 70, 62], keys: [90, 80, 70] }
  ],
  inspect: [
    { title: 'Drei NULL-Blätter', initial: [10, 5], keys: [] },
    { title: 'Baum aus der Aufgabe in Abb. 31', initial: [2, 1, 4, 5, 9, 3, 6, 7], keys: [] }
  ]
};

const shortcuts = {
  insert: `
    <ol>
      <li>Füge ein rotes <strong>x</strong> nach BST-Ordnung ein. Ist es die Wurzel, färbe es schwarz (#1). Ist O schwarz, bist du fertig.</li>
      <li>Ist O rot, sieh dir <strong>S</strong> an. Ein rotes S bedeutet #2. Färbe O und S schwarz und D rot um. Mache mit x = D weiter.</li>
      <li>Ein schwarzes S, auch NULL, bedeutet, dass du die beiden Richtungen <strong>D → O → x</strong> betrachtest. Bei gleicher Richtung genügt eine Rotation (#4), bei verschiedenen sind es zwei (#3).</li>
    </ol>
    ${table(['Richtungen', 'Rotationen der Reihe nach'], [
      ['LL', 'Rechts um D'],
      ['RR', 'Links um D'],
      ['LR', 'Links um O, rechts um D'],
      ['RL', 'Rechts um O, links um D']
    ], 'L = links, R = rechts in der Richtungsangabe')}
    <p>Sortiere für die endgültige Zeichnung die Schlüssel x, O, D. Bei #3 und #4 <strong>wird der mittlere Schlüssel zur schwarzen Spitze dieses Teilbaums</strong>, die anderen beiden sind rot. Erhalte die Reihenfolge ihrer Teilbäume.</p>`,
  delete: `
    <p>Bestimme die Farbe des Knotens, den du physisch entfernst. Bei zwei Kindern ist das der Nachfolger. Ist er rot, bist du fertig. Ist er schwarz, wird ein rotes <strong>s</strong> schwarz, und ein schwarzes s übernimmt <strong>+</strong>.</p>
    <p>Ist s links von O, so ist der <strong>ferne Neffe</strong> das rechte Kind von B. Ist s rechts von O, ist der ferne Neffe das linke Kind von B.</p>
    ${table(['Was du siehst', 'Was folgt'], [
      ['B rot', '#1. Rotiere um O und bestimme B erneut.'],
      ['B schwarz, beide Neffen schwarz', '#2. Färbe B um und gib + an O weiter. Ein rotes O wird schwarz und absorbiert +.'],
      ['B schwarz, ferner Neffe rot', '#3. Rotiere um O, tausche die Farben von O und B und färbe den fernen Neffen schwarz.'],
      ['B schwarz, nur der nahe Neffe rot', '#4. Rotiere um B, färbe um und gehe zu #3.']
    ], 'Reihenfolge der Szenarienwahl')}
    <p>Ist s links, rotieren #1 und #3 <strong>links um O</strong> und #4 <strong>rechts um B</strong>. Für s rechts spiegle die Richtungen.</p>`,
  inspect: `<p><strong>Schwarzhöhe.</strong> Beginne unten mit bh(NULL) = 0. Addiere für jedes Kind seine bh und 1, falls es schwarz ist. Das linke und das rechte Ergebnis müssen gleich sein. Das gemeinsame Ergebnis ist die bh des Elternknotens.</p>`
};

export function redBlackPractice(mode) {
  const inspect = mode === 'inspect';
  const helpId = 'rb-' + mode + '-input-help';
  const errorId = 'rb-' + mode + '-error';
  return `<section class="rb-practice-section" data-rb-practice aria-label="${titles[mode]}">
    <form class="rb-controls" aria-label="Beispieleinstellungen">
      <div class="rb-toolbar rb-selection">
        <label class="length-control">${inspect ? 'Anfangsbaum' : 'Szenario'}
          <select data-rb-example>${examples[mode].map(({ title }, index) => `<option value="${index}">${title}</option>`).join('')}</select>
        </label>
        <label class="rb-null-toggle"><input type="checkbox" data-rb-nulls${inspect ? ' checked' : ''}> NULL-Blätter anzeigen</label>
      </div>
      <details class="rb-parameters" data-rb-parameters>
        <summary>Schlüssel ändern</summary>
        <div class="study-filters rb-fields">
          <label>Anfängliche Einfügefolge
            <input type="text" data-rb-initial spellcheck="false" aria-describedby="${helpId}" aria-errormessage="${errorId}">
          </label>
          <label${inspect ? ' hidden' : ''}>${mode === 'delete' ? 'In dieser Reihenfolge löschen' : 'In dieser Reihenfolge einfügen'}
            <input type="text" data-rb-keys spellcheck="false" aria-describedby="${helpId}" aria-errormessage="${errorId}">
          </label>
        </div>
        <p id="${helpId}" class="rb-input-help">Trenne Schlüssel mit Komma oder Leerzeichen. Eine leere Anfangsfolge ergibt einen leeren Baum.</p>
        <div class="rb-toolbar">
          <button type="submit" class="button secondary">Schlüssel anwenden</button>
          <button type="button" class="button secondary" data-rb-action="mirror">Richtungen spiegeln</button>
        </div>
        <p id="${errorId}" class="rb-error" data-rb-error role="alert" hidden></p>
      </details>
    </form>
    <div class="rb-board">
      <div class="rb-step-controls"${inspect ? ' hidden' : ''}>
        <p data-rb-position aria-live="polite"></p>
        <div class="rb-toolbar">
          <label class="length-control rb-operation" data-rb-operation-field>Operation<select data-rb-operation></select></label>
          <button type="button" class="button secondary" data-rb-action="previous">Vorheriger Schritt</button>
          <button type="button" class="button primary" data-rb-action="next">Erster Schritt</button>
          <button type="button" class="button text-button" data-rb-action="end">Endbaum</button>
        </div>
      </div>
      <div data-rb-visual></div>
      <div class="rb-explanation" data-rb-explanation></div>
      <div class="rb-inspect-controls"${inspect ? '' : ' hidden'}>
        <p>Klicke auf einen Knoten, um seine Schwarzhöhe zu prüfen oder seine Farbe zu ändern.</p>
        <button type="button" class="button secondary" data-rb-action="color"></button>
      </div>
      <details class="rb-paths" data-rb-paths>
        <summary>Invarianten und Pfade zu NULL-Blättern</summary>
        <ul class="rb-rules" aria-label="Invarianten des angezeigten Baums" data-rb-rules></ul>
        <div data-rb-path-table></div>
      </details>
    </div>
    <details class="rb-shortcuts">
      <summary>Schnelleres Verfahren</summary>
      <div class="rb-shortcut">${shortcuts[mode]}</div>
    </details>
  </section>`;
}

function diagramLayout(tree, showNulls) {
  const nodes = [];
  const edges = [];
  let nextColumn = 0;
  function place(node, depth, parent, side) {
    const point = { node, depth, parent, side };
    const visible = node.key !== null || showNulls || node.extra || depth === 0;
    if (visible) {
      nodes.push(point);
      if (parent) edges.push([parent, point]);
    }
    if (node.key === null) {
      point.column = nextColumn++;
    } else {
      const left = place(node.left, depth + 1, point, 'links');
      const right = place(node.right, depth + 1, point, 'rechts');
      point.column = (left.column + right.column) / 2;
    }
    return point;
  }
  place(tree, 0, null, null);

  const longest = Math.max(...nodes.map(({ node }) => String(node.key ?? 'NULL').length));
  const slot = Math.max(54, 18 + longest * 10);
  const first = Math.min(...nodes.map(point => point.column));
  const last = Math.max(...nodes.map(point => point.column));
  for (const point of nodes) {
    point.x = (point.column - first + 0.5) * slot;
    point.y = 31 + point.depth * 65;
  }
  const depth = Math.max(...nodes.map(point => point.depth));
  return { nodes, edges, width: Math.ceil((last - first + 1) * slot), height: 62 + depth * 65 };
}

function diagram(tree, title, showNulls, selectedKey, interactive) {
  const { nodes, edges, width, height } = diagramLayout(tree, showNulls);
  const lines = edges.map(([from, to]) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    return `<span aria-hidden="true" class="rb-edge" style="--x:${from.x}px;--y:${from.y}px;--length:${Math.hypot(dx, dy)}px;--angle:${Math.atan2(dy, dx)}rad"></span>`;
  }).join('');
  const marks = nodes.map(({ node, parent, side, x, y }) => {
    const key = String(node.key ?? 'NULL');
    const isRed = node.color === 'red';
    const label = [key, isRed ? 'roter Knoten' : 'schwarzer Knoten',
      parent && `${side} von ${parent.node.key}`, node.role, node.extra && 'zusätzliche Schwärze'].filter(Boolean).join(', ');
    const role = [node.role, node.extra && '+'].filter(Boolean).join(' ');
    const style = 'rb-value' + (isRed ? ' rb-red' : '') + (node.key === null ? ' rb-null' : '');
    const value = interactive && node.key !== null
      ? `<button type="button" class="${style}" data-rb-node="${key}" aria-label="${label}" aria-pressed="${selectedKey === node.key}">${key}</button>`
      : `<span class="${style}" role="img" aria-label="${label}">${key}</span>`;
    return `<div class="rb-node" style="--x:${x}px;--y:${y}px">
      ${role ? `<span class="rb-role" aria-hidden="true">${role}</span>` : ''}${value}</div>`;
  }).join('');
  return `<figure class="rb-stage">
    <figcaption>${title}</figcaption>
    <div class="rb-scroll" tabindex="0" role="region" aria-label="${title}">
      <div class="rb-graph" style="--graph-width:${width}px;--graph-height:${height}px">${lines}${marks}</div>
    </div>
  </figure>`;
}

function comparison(previous, current, showNulls, selectedKey, isInspection) {
  if (!previous) return diagram(current.tree, isInspection ? 'Zu prüfender Baum' : 'Anfangsbaum', showNulls, selectedKey, true);
  const marker = current.scenario ? '#' + current.scenario : current.marker;
  return `<div class="rb-comparison">
    ${diagram(previous.tree, 'Vor der Transformation', showNulls, null, false)}
    <div class="rb-transition">
      <strong class="rb-scenario">${marker}</strong>
      <span class="rb-arrow" aria-hidden="true">→</span>
    </div>
    ${diagram(current.tree, 'Nach der Transformation', showNulls, selectedKey, true)}
  </div>`;
}

function ruleList(tree) {
  const { order, colors, blackHeight, blackRoot } = treeRules(tree);
  const rules = [
    [`OI · ${order ? 'Ordnung gilt' : 'Ordnung verletzt'}`, order],
    [`BHI · ${blackHeight === null ? 'unterschiedliche Schwarzhöhen' : 'bh der Wurzel = ' + blackHeight}`, blackHeight !== null],
    [`CI · ${colors ? 'Farben gelten' : 'rot–rot'}`, colors],
    [`Wurzel · ${blackRoot ? 'schwarz' : 'rot'}`, blackRoot]
  ];
  return rules.map(([description, valid]) => `<li class="${valid ? 'rb-rule-valid' : 'rb-rule-invalid'}">${description}</li>`).join('');
}

function pathTable(node) {
  const paths = pathsToNull(node);
  const allEqual = paths.every(path => path.count === paths[0].count);
  const bh = allEqual ? `bh(${node.key ?? 'NULL'}) = ${paths[0].count}.` : 'Die Pfade haben unterschiedlich viele schwarze Knoten.';
  const rows = paths.map(({ route, nodes, count }) => [
    route.join(' · ') || '—',
    nodes.map((entry, index) => {
      const key = entry.key ?? 'NULL';
      return index > 0 && entry.color === 'black' ? `<strong>${key}</strong>` : key;
    }).join(' → '),
    count
  ]);
  return `<p><strong>${bh}</strong> Wähle einen anderen Knoten in der Zeichnung, um seine Schwarzhöhe zu prüfen. Fett dargestellte Knoten werden mitgezählt.</p>
    ${table(['Richtungen', 'Pfad', 'Schwarze'], rows, 'Pfade vom ausgewählten Knoten')}`;
}

function readSequence(value) {
  const tokens = value.trim().split(/[\s,]+/).filter(Boolean);
  if (tokens.length > 24) throw new Error('Gib höchstens 24 Schlüssel in einer Folge ein.');
  if (tokens.some(token => !/^[+-]?\d+$/.test(token) || !Number.isSafeInteger(Number(token)))) {
    throw new Error('Gib ganze Zahlen ein, getrennt durch Komma oder Leerzeichen.');
  }
  return tokens.map(token => Number(token) || 0);
}

export function mountRedBlackPractice(root, mode) {
  const query = selector => root.querySelector(selector);
  const form = query('form');
  const example = query('[data-rb-example]');
  const initialInput = query('[data-rb-initial]');
  const keysInput = query('[data-rb-keys]');
  const nullToggle = query('[data-rb-nulls]');
  const error = query('[data-rb-error]');
  const paths = query('[data-rb-paths]');
  const parameters = query('[data-rb-parameters]');
  const operationSelect = query('[data-rb-operation]');
  const buttons = Object.fromEntries([...root.querySelectorAll('[data-rb-action]')].map(button => [button.dataset.rbAction, button]));
  let frames;
  let keys;
  let step = 0;
  let selectedKey = null;

  function render() {
    const frame = frames[step];
    const inspect = mode === 'inspect';
    const selected = (selectedKey === null ? null : lookupNode(frame.tree, selectedKey)) ?? frame.tree;
    selectedKey = selected.key;
    query('[data-rb-visual]').innerHTML = comparison(frames[step - 1], frame, nullToggle.checked, selectedKey, inspect);
    query('[data-rb-rules]').innerHTML = ruleList(frame.tree);
    query('[data-rb-path-table]').innerHTML = pathTable(selected);
    buttons.color.disabled = selected.key === null;
    buttons.color.textContent = selected.color === 'black' ? 'Rot färben' : 'Schwarz färben';
    const operation = mode === 'delete' ? 'DELETE' : 'INSERT';
    const atEnd = step === frames.length - 1;
    query('[data-rb-position]').textContent = step
      ? `Schritt ${step} / ${frames.length - 1} · ${frame.operation}(${frame.key})`
      : `${operation}(${keys[0]})`;
    operationSelect.value = String(frame.index ?? -1);
    buttons.previous.disabled = step === 0;
    buttons.next.disabled = atEnd;
    buttons.next.textContent = step ? 'Nächster Schritt' : 'Erster Schritt';
    buttons.end.textContent = atEnd ? 'Zum Anfang' : 'Endbaum';
    query('[data-rb-explanation]').innerHTML = step
      ? `<h4>${frame.title}</h4><p>${frame.detail}</p><p><strong>Warum</strong> ${frame.reason}</p>`
      : '';
  }

  function clearError() {
    error.hidden = true;
    error.textContent = '';
    initialInput.removeAttribute('aria-invalid');
    keysInput.removeAttribute('aria-invalid');
  }

  function apply(mirror = false) {
    clearError();
    let activeInput = initialInput;
    try {
      let initial = readSequence(initialInput.value);
      if (mode !== 'inspect') activeInput = keysInput;
      let nextKeys = mode === 'inspect' ? [] : readSequence(keysInput.value);
      if (mode !== 'inspect' && nextKeys.length === 0) throw new Error('Gib mindestens einen Schlüssel für die Operation ein.');
      if (mirror) {
        initial = initial.map(key => -key);
        nextKeys = nextKeys.map(key => -key);
        initialInput.value = initial.join(', ');
        keysInput.value = nextKeys.join(', ');
      }
      frames = redBlackTrace(initial, mode, nextKeys);
      keys = nextKeys;
    } catch (problem) {
      error.textContent = problem.message;
      error.hidden = false;
      activeInput.setAttribute('aria-invalid', 'true');
      activeInput.focus();
      return false;
    }
    step = 0;
    selectedKey = null;
    const operation = mode === 'delete' ? 'DELETE' : 'INSERT';
    query('[data-rb-operation-field]').hidden = keys.length < 2;
    operationSelect.innerHTML = '<option value="-1">Anfangsbaum</option>' + keys.map((key, index) =>
      `<option value="${index}">${index + 1}. ${operation}(${key})</option>`).join('');
    paths.open = mode === 'inspect';
    render();
    return true;
  }

  function loadExample() {
    const { initial, keys } = examples[mode][Number(example.value)];
    initialInput.value = initial.join(', ');
    keysInput.value = keys.join(', ');
    apply();
  }

  function goTo(nextStep) {
    step = nextStep;
    render();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (apply()) {
      parameters.open = false;
      (mode === 'inspect' ? buttons.color : buttons.next).focus({ preventScroll: true });
    }
  });
  form.addEventListener('input', clearError);
  example.addEventListener('change', loadExample);
  nullToggle.addEventListener('change', render);
  operationSelect.addEventListener('change', () => {
    const operation = Number(operationSelect.value);
    goTo(operation === -1 ? 0 : frames.findIndex(frame => frame.index === operation));
  });
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const { rbAction, rbNode } = button.dataset;
    if (rbNode !== undefined) {
      selectedKey = Number(rbNode);
      render();
      query(`[data-rb-node="${rbNode}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (rbAction === 'mirror') return apply(true);
    if (rbAction === 'previous') return goTo(step - 1);
    if (rbAction === 'next') return goTo(step + 1);
    if (rbAction === 'end') return goTo(step === frames.length - 1 ? 0 : frames.length - 1);
    if (rbAction === 'color') {
      const node = lookupNode(frames[step].tree, selectedKey);
      if (!node) return;
      node.color = node.color === 'black' ? 'red' : 'black';
      render();
    }
  });

  loadExample();
}
