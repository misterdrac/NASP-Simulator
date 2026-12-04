import { table } from './problem-format.mjs';
import { lookupNode, pathsToNull, redBlackTrace, treeRules } from './red-black-tree.mjs';

export const redBlackAnchor = 'predavanja-p08-crveno-crna';

const titles = {
  insert: 'Umetanje u crveno-crno stablo',
  delete: 'Brisanje iz crveno-crnog stabla',
  inspect: 'Crna visina i NULL listovi'
};
const examples = {
  insert: [
    { title: 'Cik-cak (#3)', initial: [30, 10], keys: [20] },
    { title: 'Novi korijen (#1)', initial: [], keys: [20] },
    { title: 'Crveni stric (#2)', initial: [20, 10, 30], keys: [5] },
    { title: 'Ravna linija (#4)', initial: [30, 20], keys: [10] },
    { title: 'Crni otac', initial: [20], keys: [10] },
    { title: 'Zadatak iz predavanja (sl. 31)', initial: [], keys: [2, 1, 4, 5, 9, 3, 6, 7] }
  ],
  delete: [
    { title: 'Crveni brat (#1 → #2)', initial: [10, 5, 20, 15, 25, 30], keys: [5] },
    { title: 'Crni nećaci (#2)', initial: [10, 5, 20, 15, 25, 30, 27, 40], keys: [5] },
    { title: 'Crveni dalji nećak (#3)', initial: [10, 5, 20, 25], keys: [5] },
    { title: 'Crveni bliži nećak (#4 → #3)', initial: [10, 5, 20, 15], keys: [5] },
    { title: 'Crvena zamjena s', initial: [10, 5], keys: [10] },
    { title: 'Čvorište ima dvoje djece', initial: [10, 5, 20, 15, 25], keys: [10] },
    { title: 'Zadatak iz predavanja (sl. 42)', initial: [65, 50, 10, 80, 90, 60, 70, 62], keys: [90, 80, 70] }
  ],
  inspect: [
    { title: 'Tri NULL lista', initial: [10, 5], keys: [] },
    { title: 'Stablo iz zadatka sa sl. 31', initial: [2, 1, 4, 5, 9, 3, 6, 7], keys: [] }
  ]
};

const shortcuts = {
  insert: `
    <ol>
      <li>Umetni crveni <strong>x</strong> po BST poretku. Ako je korijen, oboji ga crno (#1). Ako je O crn, gotovo.</li>
      <li>Ako je O crven, pogledaj <strong>S</strong>. Crveni S znači #2. Preboji O i S u crno te D u crveno. Nastavi od x = D.</li>
      <li>Crni S, uključujući NULL, znači da gledaš dva smjera <strong>D → O → x</strong>. Kod istog smjera treba jedna rotacija (#4), a kod različitih dvije (#3).</li>
    </ol>
    ${table(['Smjerovi', 'Rotacije redom'], [
      ['LL', 'Desno oko D'],
      ['DD', 'Lijevo oko D'],
      ['LD', 'Lijevo oko O, desno oko D'],
      ['DL', 'Desno oko O, lijevo oko D']
    ], 'L = lijevo, D = desno u oznaci smjera')}
    <p>Za konačni crtež sortiraj ključeve x, O, D. Kod #3 i #4 <strong>srednji ključ postaje crni vrh tog dijela stabla</strong>, a ostala dva su crvena. Sačuvaj poredak njihovih podstabala.</p>`,
  delete: `
    <p>Odredi boju čvorišta koje fizički uklanjaš. Kod dvoje djece to je sljednik. Ako je crveno, gotovo. Ako je crno, crveno <strong>s</strong> pocrni, a crno s preuzima <strong>+</strong>.</p>
    <p>Kad je s lijevo od O, <strong>dalji nećak</strong> je desno dijete od B. Kad je s desno od O, dalji nećak je lijevo dijete od B.</p>
    ${table(['Što vidiš', 'Što slijedi'], [
      ['B crven', '#1. Rotiraj oko O i ponovno odredi B.'],
      ['B crn, oba nećaka crna', '#2. Preboji B i prenesi + na O. Crveni O pocrni i apsorbira +.'],
      ['B crn, dalji nećak crven', '#3. Rotiraj oko O, zamijeni boje O i B te oboji daljeg nećaka crno.'],
      ['B crn, samo bliži nećak crven', '#4. Rotiraj oko B, preboji i prijeđi na #3.']
    ], 'Redoslijed odabira scenarija')}
    <p>Kad je s lijevo, #1 i #3 rotiraju <strong>lijevo oko O</strong>, a #4 <strong>desno oko B</strong>. Za s desno zrcali smjerove.</p>`,
  inspect: `<p><strong>Crna visina.</strong> Kreni odozdo s bh(NULL) = 0. Za svako dijete zbroji njegov bh i 1 ako je crno. Lijevi i desni rezultat moraju biti jednaki. Zajednički rezultat je bh roditelja.</p>`
};

export function redBlackPractice(mode) {
  const inspect = mode === 'inspect';
  const helpId = 'rb-' + mode + '-input-help';
  const errorId = 'rb-' + mode + '-error';
  return `<section class="rb-practice-section" data-rb-practice aria-label="${titles[mode]}">
    <form class="rb-controls" aria-label="Postavke primjera">
      <div class="rb-toolbar rb-selection">
        <label class="length-control">${inspect ? 'Početno stablo' : 'Scenarij'}
          <select data-rb-example>${examples[mode].map(({ title }, index) => `<option value="${index}">${title}</option>`).join('')}</select>
        </label>
        <label class="rb-null-toggle"><input type="checkbox" data-rb-nulls${inspect ? ' checked' : ''}> Prikaži NULL listove</label>
      </div>
      <details class="rb-parameters" data-rb-parameters>
        <summary>Promijeni ključeve</summary>
        <div class="study-filters rb-fields">
          <label>Početni niz umetanja
            <input type="text" data-rb-initial spellcheck="false" aria-describedby="${helpId}" aria-errormessage="${errorId}">
          </label>
          <label${inspect ? ' hidden' : ''}>${mode === 'delete' ? 'Obriši redom' : 'Umetni redom'}
            <input type="text" data-rb-keys spellcheck="false" aria-describedby="${helpId}" aria-errormessage="${errorId}">
          </label>
        </div>
        <p id="${helpId}" class="rb-input-help">Odvoji ključeve zarezom ili razmakom. Prazan početni niz daje prazno stablo.</p>
        <div class="rb-toolbar">
          <button type="submit" class="button secondary">Primijeni ključeve</button>
          <button type="button" class="button secondary" data-rb-action="mirror">Zrcali smjerove</button>
        </div>
        <p id="${errorId}" class="rb-error" data-rb-error role="alert" hidden></p>
      </details>
    </form>
    <div class="rb-board">
      <div class="rb-step-controls"${inspect ? ' hidden' : ''}>
        <p data-rb-position aria-live="polite"></p>
        <div class="rb-toolbar">
          <label class="length-control rb-operation" data-rb-operation-field>Operacija<select data-rb-operation></select></label>
          <button type="button" class="button secondary" data-rb-action="previous">Prethodni korak</button>
          <button type="button" class="button primary" data-rb-action="next">Prvi korak</button>
          <button type="button" class="button text-button" data-rb-action="end">Završno stablo</button>
        </div>
      </div>
      <div data-rb-visual></div>
      <div class="rb-explanation" data-rb-explanation></div>
      <div class="rb-inspect-controls"${inspect ? '' : ' hidden'}>
        <p>Klikni čvorište za provjeru crne visine ili mu promijeni boju.</p>
        <button type="button" class="button secondary" data-rb-action="color"></button>
      </div>
      <details class="rb-paths" data-rb-paths>
        <summary>Invarijante i putevi do NULL listova</summary>
        <ul class="rb-rules" aria-label="Invarijante prikazanog stabla" data-rb-rules></ul>
        <div data-rb-path-table></div>
      </details>
    </div>
    <details class="rb-shortcuts">
      <summary>Brži postupak</summary>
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
      const left = place(node.left, depth + 1, point, 'lijevo');
      const right = place(node.right, depth + 1, point, 'desno');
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
    const label = [key, isRed ? 'crveno čvorište' : 'crno čvorište',
      parent && `${side} od ${parent.node.key}`, node.role, node.extra && 'dodatna crnina'].filter(Boolean).join(', ');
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
  if (!previous) return diagram(current.tree, isInspection ? 'Stablo za provjeru' : 'Početno stablo', showNulls, selectedKey, true);
  const marker = current.scenario ? '#' + current.scenario : current.marker;
  return `<div class="rb-comparison">
    ${diagram(previous.tree, 'Prije transformacije', showNulls, null, false)}
    <div class="rb-transition">
      <strong class="rb-scenario">${marker}</strong>
      <span class="rb-arrow" aria-hidden="true">→</span>
    </div>
    ${diagram(current.tree, 'Poslije transformacije', showNulls, selectedKey, true)}
  </div>`;
}

function ruleList(tree) {
  const { order, colors, blackHeight, blackRoot } = treeRules(tree);
  const rules = [
    [`OI · ${order ? 'poredak vrijedi' : 'poredak narušen'}`, order],
    [`BHI · ${blackHeight === null ? 'različite crne visine' : 'bh korijena = ' + blackHeight}`, blackHeight !== null],
    [`CI · ${colors ? 'boje vrijede' : 'crveno–crveno'}`, colors],
    [`Korijen · ${blackRoot ? 'crn' : 'crven'}`, blackRoot]
  ];
  return rules.map(([description, valid]) => `<li class="${valid ? 'rb-rule-valid' : 'rb-rule-invalid'}">${description}</li>`).join('');
}

function pathTable(node) {
  const paths = pathsToNull(node);
  const allEqual = paths.every(path => path.count === paths[0].count);
  const bh = allEqual ? `bh(${node.key ?? 'NULL'}) = ${paths[0].count}.` : 'Putovi imaju različit broj crnih čvorišta.';
  const rows = paths.map(({ route, nodes, count }) => [
    route.join(' · ') || '—',
    nodes.map((entry, index) => {
      const key = entry.key ?? 'NULL';
      return index > 0 && entry.color === 'black' ? `<strong>${key}</strong>` : key;
    }).join(' → '),
    count
  ]);
  return `<p><strong>${bh}</strong> Odaberi drugo čvorište na crtežu za provjeru njegove crne visine. Podebljana čvorišta ulaze u brojanje.</p>
    ${table(['Smjerovi', 'Put', 'Crnih'], rows, 'Putovi od odabranog čvorišta')}`;
}

function readSequence(value) {
  const tokens = value.trim().split(/[\s,]+/).filter(Boolean);
  if (tokens.length > 24) throw new Error('Unesi najviše 24 ključa u jedan niz.');
  if (tokens.some(token => !/^[+-]?\d+$/.test(token) || !Number.isSafeInteger(Number(token)))) {
    throw new Error('Unesi cijele brojeve odvojene zarezom ili razmakom.');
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
    buttons.color.textContent = selected.color === 'black' ? 'Oboji u crveno' : 'Oboji u crno';
    const operation = mode === 'delete' ? 'DELETE' : 'INSERT';
    const atEnd = step === frames.length - 1;
    query('[data-rb-position]').textContent = step
      ? `Korak ${step} / ${frames.length - 1} · ${frame.operation}(${frame.key})`
      : `${operation}(${keys[0]})`;
    operationSelect.value = String(frame.index ?? -1);
    buttons.previous.disabled = step === 0;
    buttons.next.disabled = atEnd;
    buttons.next.textContent = step ? 'Sljedeći korak' : 'Prvi korak';
    buttons.end.textContent = atEnd ? 'Na početak' : 'Završno stablo';
    query('[data-rb-explanation]').innerHTML = step
      ? `<h4>${frame.title}</h4><p>${frame.detail}</p><p><strong>Zašto</strong> ${frame.reason}</p>`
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
      if (mode !== 'inspect' && nextKeys.length === 0) throw new Error('Unesi barem jedan ključ za operaciju.');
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
    operationSelect.innerHTML = '<option value="-1">Početno stablo</option>' + keys.map((key, index) =>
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
