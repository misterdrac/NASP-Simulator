import { table } from './problem-format.mjs';
import { lookupNode, pathsToNull, redBlackTrace, treeRules } from './red-black-tree.mjs';

export const redBlackAnchor = 'predavanja-p08-crveno-crna';

const titles = {
  insert: 'Insertion into a red-black tree',
  delete: 'Deletion from a red-black tree',
  inspect: 'Black height and NULL leaves'
};
const examples = {
  insert: [
    { title: 'Zig-zag (#3)', initial: [30, 10], keys: [20] },
    { title: 'New root (#1)', initial: [], keys: [20] },
    { title: 'Red uncle (#2)', initial: [20, 10, 30], keys: [5] },
    { title: 'Straight line (#4)', initial: [30, 20], keys: [10] },
    { title: 'Black parent', initial: [20], keys: [10] },
    { title: 'Lecture exercise (fig. 31)', initial: [], keys: [2, 1, 4, 5, 9, 3, 6, 7] }
  ],
  delete: [
    { title: 'Red sibling (#1 → #2)', initial: [10, 5, 20, 15, 25, 30], keys: [5] },
    { title: 'Black nephews (#2)', initial: [10, 5, 20, 15, 25, 30, 27, 40], keys: [5] },
    { title: 'Red far nephew (#3)', initial: [10, 5, 20, 25], keys: [5] },
    { title: 'Red near nephew (#4 → #3)', initial: [10, 5, 20, 15], keys: [5] },
    { title: 'Red replacement s', initial: [10, 5], keys: [10] },
    { title: 'Node has two children', initial: [10, 5, 20, 15, 25], keys: [10] },
    { title: 'Lecture exercise (fig. 42)', initial: [65, 50, 10, 80, 90, 60, 70, 62], keys: [90, 80, 70] }
  ],
  inspect: [
    { title: 'Three NULL leaves', initial: [10, 5], keys: [] },
    { title: 'Tree from the exercise in fig. 31', initial: [2, 1, 4, 5, 9, 3, 6, 7], keys: [] }
  ]
};

const shortcuts = {
  insert: `
    <ol>
      <li>Insert a red <strong>x</strong> in BST order. If it is the root, color it black (#1). If O is black, you are done.</li>
      <li>If O is red, look at <strong>S</strong>. A red S means #2. Recolor O and S black and D red. Continue from x = D.</li>
      <li>A black S, including NULL, means you look at the two directions <strong>D → O → x</strong>. The same direction needs one rotation (#4), different directions need two (#3).</li>
    </ol>
    ${table(['Directions', 'Rotations in order'], [
      ['LL', 'Right around D'],
      ['RR', 'Left around D'],
      ['LR', 'Left around O, right around D'],
      ['RL', 'Right around O, left around D']
    ], 'L = left, R = right in the direction label')}
    <p>For the final drawing, sort the keys x, O, D. In #3 and #4 <strong>the middle key becomes the black top of that part of the tree</strong>, and the other two are red. Preserve the order of their subtrees.</p>`,
  delete: `
    <p>Determine the color of the node you physically remove. With two children, that is the successor. If it is red, you are done. If it is black, a red <strong>s</strong> turns black, and a black s takes over <strong>+</strong>.</p>
    <p>When s is left of O, the <strong>far nephew</strong> is the right child of B. When s is right of O, the far nephew is the left child of B.</p>
    ${table(['What you see', 'What follows'], [
      ['B red', '#1. Rotate around O and determine B again.'],
      ['B black, both nephews black', '#2. Recolor B and pass + to O. A red O turns black and absorbs +.'],
      ['B black, far nephew red', '#3. Rotate around O, swap the colors of O and B, and color the far nephew black.'],
      ['B black, only the near nephew red', '#4. Rotate around B, recolor, and go to #3.']
    ], 'Order of choosing the scenario')}
    <p>When s is on the left, #1 and #3 rotate <strong>left around O</strong>, and #4 <strong>right around B</strong>. For s on the right, mirror the directions.</p>`,
  inspect: `<p><strong>Black height.</strong> Start from the bottom with bh(NULL) = 0. For each child, add its bh and 1 if it is black. The left and right results must be equal. The common result is the parent's bh.</p>`
};

export function redBlackPractice(mode) {
  const inspect = mode === 'inspect';
  const helpId = 'rb-' + mode + '-input-help';
  const errorId = 'rb-' + mode + '-error';
  return `<section class="rb-practice-section" data-rb-practice aria-label="${titles[mode]}">
    <form class="rb-controls" aria-label="Example settings">
      <div class="rb-toolbar rb-selection">
        <label class="length-control">${inspect ? 'Initial tree' : 'Scenario'}
          <select data-rb-example>${examples[mode].map(({ title }, index) => `<option value="${index}">${title}</option>`).join('')}</select>
        </label>
        <label class="rb-null-toggle"><input type="checkbox" data-rb-nulls${inspect ? ' checked' : ''}> Show NULL leaves</label>
      </div>
      <details class="rb-parameters" data-rb-parameters>
        <summary>Change keys</summary>
        <div class="study-filters rb-fields">
          <label>Initial insertion sequence
            <input type="text" data-rb-initial spellcheck="false" aria-describedby="${helpId}" aria-errormessage="${errorId}">
          </label>
          <label${inspect ? ' hidden' : ''}>${mode === 'delete' ? 'Delete in order' : 'Insert in order'}
            <input type="text" data-rb-keys spellcheck="false" aria-describedby="${helpId}" aria-errormessage="${errorId}">
          </label>
        </div>
        <p id="${helpId}" class="rb-input-help">Separate keys with a comma or space. An empty initial sequence gives an empty tree.</p>
        <div class="rb-toolbar">
          <button type="submit" class="button secondary">Apply keys</button>
          <button type="button" class="button secondary" data-rb-action="mirror">Mirror directions</button>
        </div>
        <p id="${errorId}" class="rb-error" data-rb-error role="alert" hidden></p>
      </details>
    </form>
    <div class="rb-board">
      <div class="rb-step-controls"${inspect ? ' hidden' : ''}>
        <p data-rb-position aria-live="polite"></p>
        <div class="rb-toolbar">
          <label class="length-control rb-operation" data-rb-operation-field>Operation<select data-rb-operation></select></label>
          <button type="button" class="button secondary" data-rb-action="previous">Previous step</button>
          <button type="button" class="button primary" data-rb-action="next">First step</button>
          <button type="button" class="button text-button" data-rb-action="end">Final tree</button>
        </div>
      </div>
      <div data-rb-visual></div>
      <div class="rb-explanation" data-rb-explanation></div>
      <div class="rb-inspect-controls"${inspect ? '' : ' hidden'}>
        <p>Click a node to check its black height or change its color.</p>
        <button type="button" class="button secondary" data-rb-action="color"></button>
      </div>
      <details class="rb-paths" data-rb-paths>
        <summary>Invariants and paths to NULL leaves</summary>
        <ul class="rb-rules" aria-label="Invariants of the displayed tree" data-rb-rules></ul>
        <div data-rb-path-table></div>
      </details>
    </div>
    <details class="rb-shortcuts">
      <summary>Faster procedure</summary>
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
      const left = place(node.left, depth + 1, point, 'left');
      const right = place(node.right, depth + 1, point, 'right');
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
    const label = [key, isRed ? 'red node' : 'black node',
      parent && `${side} of ${parent.node.key}`, node.role, node.extra && 'extra blackness'].filter(Boolean).join(', ');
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
  if (!previous) return diagram(current.tree, isInspection ? 'Tree to inspect' : 'Initial tree', showNulls, selectedKey, true);
  const marker = current.scenario ? '#' + current.scenario : current.marker;
  return `<div class="rb-comparison">
    ${diagram(previous.tree, 'Before the transformation', showNulls, null, false)}
    <div class="rb-transition">
      <strong class="rb-scenario">${marker}</strong>
      <span class="rb-arrow" aria-hidden="true">→</span>
    </div>
    ${diagram(current.tree, 'After the transformation', showNulls, selectedKey, true)}
  </div>`;
}

function ruleList(tree) {
  const { order, colors, blackHeight, blackRoot } = treeRules(tree);
  const rules = [
    [`OI · ${order ? 'order holds' : 'order violated'}`, order],
    [`BHI · ${blackHeight === null ? 'different black heights' : 'bh of root = ' + blackHeight}`, blackHeight !== null],
    [`CI · ${colors ? 'colors hold' : 'red–red'}`, colors],
    [`Root · ${blackRoot ? 'black' : 'red'}`, blackRoot]
  ];
  return rules.map(([description, valid]) => `<li class="${valid ? 'rb-rule-valid' : 'rb-rule-invalid'}">${description}</li>`).join('');
}

function pathTable(node) {
  const paths = pathsToNull(node);
  const allEqual = paths.every(path => path.count === paths[0].count);
  const bh = allEqual ? `bh(${node.key ?? 'NULL'}) = ${paths[0].count}.` : 'Paths have different numbers of black nodes.';
  const rows = paths.map(({ route, nodes, count }) => [
    route.join(' · ') || '—',
    nodes.map((entry, index) => {
      const key = entry.key ?? 'NULL';
      return index > 0 && entry.color === 'black' ? `<strong>${key}</strong>` : key;
    }).join(' → '),
    count
  ]);
  return `<p><strong>${bh}</strong> Select another node in the drawing to check its black height. Bold nodes are counted.</p>
    ${table(['Directions', 'Path', 'Black'], rows, 'Paths from the selected node')}`;
}

function readSequence(value) {
  const tokens = value.trim().split(/[\s,]+/).filter(Boolean);
  if (tokens.length > 24) throw new Error('Enter at most 24 keys in one sequence.');
  if (tokens.some(token => !/^[+-]?\d+$/.test(token) || !Number.isSafeInteger(Number(token)))) {
    throw new Error('Enter integers separated by a comma or space.');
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
    buttons.color.textContent = selected.color === 'black' ? 'Color red' : 'Color black';
    const operation = mode === 'delete' ? 'DELETE' : 'INSERT';
    const atEnd = step === frames.length - 1;
    query('[data-rb-position]').textContent = step
      ? `Step ${step} / ${frames.length - 1} · ${frame.operation}(${frame.key})`
      : `${operation}(${keys[0]})`;
    operationSelect.value = String(frame.index ?? -1);
    buttons.previous.disabled = step === 0;
    buttons.next.disabled = atEnd;
    buttons.next.textContent = step ? 'Next step' : 'First step';
    buttons.end.textContent = atEnd ? 'Back to start' : 'Final tree';
    query('[data-rb-explanation]').innerHTML = step
      ? `<h4>${frame.title}</h4><p>${frame.detail}</p><p><strong>Why</strong> ${frame.reason}</p>`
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
      if (mode !== 'inspect' && nextKeys.length === 0) throw new Error('Enter at least one key for the operation.');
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
    operationSelect.innerHTML = '<option value="-1">Initial tree</option>' + keys.map((key, index) =>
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
