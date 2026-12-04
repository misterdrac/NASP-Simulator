const black = 'black';
const red = 'red';
const opposite = side => side === 'left' ? 'right' : 'left';
const sideOf = node => node === node.parent.left ? 'left' : 'right';
const directionName = side => side === 'left' ? 'lijevo' : 'desno';
const rotationName = side => side === 'left' ? 'Lijeva rotacija' : 'Desna rotacija';
const keyName = node => node.key ?? 'NULL';
const colorName = node => node.color === red ? 'crveno' : 'crno';
const blackLeaf = parent => ({ key: null, color: black, parent });

function insertionRoles(x) {
  const O = x.parent;
  const D = O?.parent;
  const S = D && D[opposite(sideOf(O))];
  return [[x, 'x'], [O, 'O'], [S, 'S'], [D, 'D']];
}

function deletionRoles(s) {
  const O = s.parent;
  if (!O) return [[s, 's']];
  const side = sideOf(s);
  const B = O[opposite(side)];
  return [[s, 's'], [O, 'O'], [B, 'B'], [B[side], 'bliži'], [B[opposite(side)], 'dalji']];
}

// Each empty child has its own leaf so the trace can mark exactly which NULL takes the extra black.
class RedBlackTree {
  root = blackLeaf(null);

  find(key) {
    let node = this.root;
    while (node.key !== null && node.key !== key) {
      node = key < node.key ? node.left : node.right;
    }
    return node;
  }

  replace(node, replacement) {
    const parent = node.parent;
    if (parent) parent[sideOf(node)] = replacement;
    else this.root = replacement;
    replacement.parent = parent;
  }

  rotate(pivot, direction) {
    const farSide = opposite(direction);
    const top = pivot[farSide];
    const middle = top[direction];
    this.replace(pivot, top);
    pivot[farSide] = middle;
    middle.parent = pivot;
    top[direction] = pivot;
    pivot.parent = top;
  }

  insert(key, emit = () => {}) {
    const slot = this.find(key);
    if (slot.key !== null) {
      emit('Ključ već postoji', `INSERT(${key}) zadržava stablo.`,
        'Kod jednakog ključa prepiše se pripadni zapis. Oblik i boje ostaju isti.', { roles: [[slot, 'x']] });
      return;
    }

    let x = { key, color: red };
    x.left = blackLeaf(x);
    x.right = blackLeaf(x);
    this.replace(slot, x);
    const O = x.parent;
    const position = O ? `${directionName(sideOf(x))} od O = ${O.key}` : 'na mjesto korijena';
    const rootOrParent = !O ? ' Novi korijen još treba pocrniti.'
      : O.color === black ? ' O je crn, pa je umetanje završeno.' : ' Crveni O i x sada su spojeni.';
    emit('Umetanje po BST poretku', `Umetni x = ${key} ${position} i oboji ga crveno.`,
      'Crveni novi ključ s dva crna NULL lista zadržava crnu visinu na toj grani.' + rootOrParent,
      { roles: insertionRoles(x) });

    while (x.parent?.color === red) {
      const O = x.parent;
      const D = O.parent;
      const side = sideOf(O);
      const other = opposite(side);
      const S = D[other];
      const roles = insertionRoles(x);

      if (S.color === red) {
        O.color = black;
        S.color = black;
        D.color = red;
        x = D;
        const next = x === this.root ? 'D je korijen, pa slijedi #1.'
          : x.parent.color === red ? 'Ponovi provjeru s D kao novim x.'
          : 'Roditelj čvorišta D je crn, pa je umetanje završeno.';
        emit('Prebojavanje', `O = ${O.key} i S = ${S.key} postaju crni. D = ${D.key} postaje crven.`,
          'O i S su crveni pa se prebojavanjem crnina s D premješta na oba djeteta. Crna visina ostaje ista. ' + next,
          { scenario: 2, roles: [[D, 'D'], [O, 'O'], [S, 'S']] });
        continue;
      }

      if (sideOf(x) !== side) {
        x.color = black;
        D.color = red;
        this.rotate(O, side);
        emit('Prva rotacija kod cik-caka',
          `Oboji x = ${x.key} crno i D = ${D.key} crveno. ${rotationName(side)} oko O = ${O.key}.`,
          `S = ${keyName(S)} je crn, a smjerovi od D do O i od O do x su različiti. Prva rotacija pretvara cik-cak u ravnu liniju. Sljedeća može podići srednji ključ x na vrh tog dijela.`,
          { scenario: 3, roles });
        this.rotate(D, other);
        emit('Druga rotacija kod cik-caka', `${rotationName(other)} oko D = ${D.key}.`,
          `Crni srednji ključ x = ${x.key} dolazi na vrh tog dijela stabla. Crveni O i D sada su na različitim granama.`,
          { scenario: 3, roles });
      } else {
        O.color = black;
        D.color = red;
        this.rotate(D, other);
        emit('Rotacija kod ravne linije',
          `Oboji O = ${O.key} crno i D = ${D.key} crveno. ${rotationName(other)} oko D.`,
          `S = ${keyName(S)} je crn, a oba su smjera ${directionName(side)}. Jedna je rotacija dovoljna da crni srednji ključ O dođe na vrh tog dijela.`,
          { scenario: 4, roles });
      }
      return;
    }

    if (x === this.root && x.color === red) {
      x.color = black;
      emit('Crni korijen', `Oboji x = ${x.key} crno.`,
        'Korijen mora biti crn. Promjena jednako utječe na svaki put od korijena do NULL lista.',
        { scenario: 1, roles: [[x, 'x']] });
    }
  }

  remove(key, emit) {
    const x = this.find(key);
    if (x.key === null) {
      emit('Ključ nedostaje', `DELETE(${key}) ostavlja stablo kakvo jest.`,
        'Pretraga je došla do NULL lista, pa nema ključa za uklanjanje.', { roles: [[x, 'NULL']] });
      return;
    }

    let removed = x;
    if (x.left.key !== null && x.right.key !== null) {
      removed = x.right;
      while (removed.left.key !== null) removed = removed.left;
      emit('Pronađi sljednika', `Sljednik ključa ${key} je ${removed.key}. Njegov ključ ide na mjesto ${key}.`,
        `Sljednik je najmanji ključ u desnom podstablu. Fizički se uklanja čvorište sljednika, koje je ${colorName(removed)}.`,
        { roles: [[x, 'x'], [removed, 'sljednik']] });
      x.key = removed.key;
    }

    let s = removed.left.key === null ? removed.right : removed.left;
    this.replace(removed, s);
    const detail = `Ukloni čvorište ${removed.key}. Na njegovo mjesto dolazi s = ${keyName(s)}.`;
    if (removed.color === red) {
      emit('Uklanjanje crvenog čvorišta', detail,
        'Uklonjeno je crveno čvorište, pa na toj grani ostaje isti broj crnih čvorišta.', { roles: [[s, 's']] });
      return;
    }

    emit('Dodatna crnina', detail,
      'Uklonjeno je crno čvorište. Njegovu crninu privremeno preuzima s, označen znakom +.',
      { roles: deletionRoles(s), extra: s });

    while (s !== this.root && s.color === black) {
      const O = s.parent;
      const side = sideOf(s);
      const other = opposite(side);
      const B = O[other];

      if (B.color === red) {
        B.color = black;
        O.color = red;
        this.rotate(O, side);
        emit('Crveni brat', `${rotationName(side)} oko O = ${O.key}. B = ${B.key} pocrni, a O pocrveni.`,
          'Rotacija ostavlja dodatnu crninu na s i daje mu crnog brata. Ponovno odredi slučaj prema novom B.',
          { scenario: 1, roles: deletionRoles(s), extra: s });
        continue;
      }

      const near = B[side];
      const far = B[other];
      if (near.color === black && far.color === black) {
        B.color = red;
        if (O.color === red) {
          O.color = black;
          emit('Otac apsorbira crninu', `Oboji B = ${B.key} crveno, a O = ${O.key} crno.`,
            'Oba su nećaka crna. Prebojavanjem B obje se grane izjednačuju, a crveni O apsorbira dodatnu crninu.',
            { scenario: 2, roles: deletionRoles(s) });
          return;
        }
        s = O;
        emit('Crnina prelazi na oca', `Oboji B = ${B.key} crveno i prenesi + na O = ${O.key}.`,
          'Oba su nećaka crna. Prebojavanjem B obje se grane izjednačuju, a crni O preuzima crninu. Ponovi provjeru od O.',
          { scenario: 2, roles: deletionRoles(s), extra: s });
        continue;
      }

      if (far.color === black) {
        near.color = black;
        B.color = red;
        this.rotate(B, other);
        emit('Bliži nećak je crven',
          `${rotationName(other)} oko B = ${B.key}. Oboji bližeg nećaka ${near.key} crno i B crveno.`,
          'Dalji nećak bio je crn. Rotacija daje s novog brata s crvenim daljim nećakom, pa slijedi scenarij 3.',
          { scenario: 4, roles: deletionRoles(s), extra: s });
        continue;
      }

      const roles = deletionRoles(s);
      B.color = O.color;
      O.color = black;
      far.color = black;
      this.rotate(O, side);
      emit('Dalji nećak je crven',
        `${rotationName(side)} oko O = ${O.key}. Zamijeni boje O i B = ${B.key} te oboji daljeg nećaka ${far.key} crno.`,
        'Crveni dalji nećak dopušta završnu rotaciju. Boje poslije rotacije izjednačuju broj crnih čvorišta na svim granama, pa + nestaje.',
        { scenario: 3, roles });
      return;
    }

    if (s.color === red) {
      s.color = black;
      emit('Crveno s apsorbira crninu', `Oboji s = ${s.key} crno.`,
        'Crveno zamjensko čvorište preuzima crninu uklonjenog čvorišta i time izjednačuje grane.', { marker: 'Boja', roles: [[s, 's']] });
    } else {
      emit('Crnina stiže do korijena', 'Ukloni + na korijenu.',
        'Svi putovi od korijena gube istu crninu, pa opet imaju jednak broj crnih čvorišta.', { marker: 'Boja', roles: [[s, 's']] });
    }
  }
}

function snapshot(node, roles, extra) {
  const copy = { key: node.key, color: node.color, role: roles.get(node), extra: node === extra };
  if (node.key !== null) {
    copy.left = snapshot(node.left, roles, extra);
    copy.right = snapshot(node.right, roles, extra);
  }
  return copy;
}

export function redBlackTrace(initial, mode, keys) {
  const tree = new RedBlackTree();
  for (const key of initial) tree.insert(key);

  const frames = [];
  const initialTree = snapshot(tree.root, new Map(), null);
  frames.push({ title: 'Početno stablo', tree: initialTree });
  const operation = mode === 'delete' ? 'DELETE' : 'INSERT';
  keys.forEach((key, index) => {
    const emit = (title, detail, reason, { scenario, marker = 'BST', roles = [], extra = null } = {}) => {
      frames.push({ title, detail, reason, scenario, marker, operation, key, index, tree: snapshot(tree.root, new Map(roles), extra) });
    };
    if (mode === 'delete') tree.remove(key, emit);
    else tree.insert(key, emit);
  });
  return frames;
}

export function lookupNode(tree, key) {
  let node = tree;
  while (node.key !== null) {
    if (key === node.key) return node;
    node = key < node.key ? node.left : node.right;
  }
  return null;
}

export function treeRules(tree) {
  function walk(node, min, max) {
    if (node.key === null) return { order: true, colors: true, low: 1, high: 1 };
    const left = walk(node.left, min, node.key);
    const right = walk(node.right, node.key, max);
    const increment = Number(node.color === black);
    const order = min < node.key && node.key < max && left.order && right.order;
    const colors = left.colors && right.colors && (node.color === black || (node.left.color === black && node.right.color === black));
    return { order, colors, low: Math.min(left.low, right.low) + increment, high: Math.max(left.high, right.high) + increment };
  }

  const { order, colors, low, high } = walk(tree, -Infinity, Infinity);
  const blackHeight = low === high ? low - Number(tree.color === black) : null;
  return { order, colors, blackHeight, blackRoot: tree.color === black };
}

export function pathsToNull(start) {
  if (start.key === null) return [{ route: [], nodes: [start], count: 0 }];
  const paths = [];
  function walk(node, route, ancestors, count) {
    const nodes = [...ancestors, node];
    const blacks = count + Number(node.color === black);
    if (node.key === null) {
      paths.push({ route, nodes, count: blacks });
      return;
    }
    walk(node.left, [...route, 'L'], nodes, blacks);
    walk(node.right, [...route, 'D'], nodes, blacks);
  }
  walk(start.left, ['L'], [start], 0);
  walk(start.right, ['D'], [start], 0);
  return paths;
}
