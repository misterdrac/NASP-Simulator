const black = 'black';
const red = 'red';
const opposite = side => side === 'left' ? 'right' : 'left';
const sideOf = node => node === node.parent.left ? 'left' : 'right';
const directionName = side => side === 'left' ? 'links' : 'rechts';
const rotationName = side => side === 'left' ? 'Linksrotation' : 'Rechtsrotation';
const keyName = node => node.key ?? 'NULL';
const colorName = node => node.color === red ? 'rot' : 'schwarz';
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
  return [[s, 's'], [O, 'O'], [B, 'B'], [B[side], 'nah'], [B[opposite(side)], 'fern']];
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
      emit('Schlüssel existiert bereits', `INSERT(${key}) lässt den Baum unverändert.`,
        'Bei gleichem Schlüssel wird der zugehörige Eintrag überschrieben. Form und Farben bleiben gleich.', { roles: [[slot, 'x']] });
      return;
    }

    let x = { key, color: red };
    x.left = blackLeaf(x);
    x.right = blackLeaf(x);
    this.replace(slot, x);
    const O = x.parent;
    const position = O ? `${directionName(sideOf(x))} von O = ${O.key}` : 'an die Stelle der Wurzel';
    const rootOrParent = !O ? ' Die neue Wurzel muss noch schwarz gefärbt werden.'
      : O.color === black ? ' O ist schwarz, damit ist das Einfügen beendet.' : ' Das rote O und x sind jetzt verbunden.';
    emit('Einfügen nach BST-Ordnung', `Füge x = ${key} ${position} ein und färbe ihn rot.`,
      'Ein roter neuer Schlüssel mit zwei schwarzen NULL-Blättern behält die Schwarzhöhe auf diesem Ast.' + rootOrParent,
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
        const next = x === this.root ? 'D ist die Wurzel, also folgt #1.'
          : x.parent.color === red ? 'Wiederhole die Prüfung mit D als neuem x.'
          : 'Der Elternknoten von D ist schwarz, damit ist das Einfügen beendet.';
        emit('Umfärben', `O = ${O.key} und S = ${S.key} werden schwarz. D = ${D.key} wird rot.`,
          'O und S sind rot, daher verschiebt das Umfärben die Schwärze von D auf beide Kinder. Die Schwarzhöhe bleibt gleich. ' + next,
          { scenario: 2, roles: [[D, 'D'], [O, 'O'], [S, 'S']] });
        continue;
      }

      if (sideOf(x) !== side) {
        x.color = black;
        D.color = red;
        this.rotate(O, side);
        emit('Erste Rotation beim Zickzack',
          `Färbe x = ${x.key} schwarz und D = ${D.key} rot. ${rotationName(side)} um O = ${O.key}.`,
          `S = ${keyName(S)} ist schwarz, und die Richtungen von D nach O und von O nach x unterscheiden sich. Die erste Rotation macht aus dem Zickzack eine gerade Linie. Die nächste kann den mittleren Schlüssel x an die Spitze dieses Teils heben.`,
          { scenario: 3, roles });
        this.rotate(D, other);
        emit('Zweite Rotation beim Zickzack', `${rotationName(other)} um D = ${D.key}.`,
          `Der schwarze mittlere Schlüssel x = ${x.key} kommt an die Spitze dieses Teilbaums. Das rote O und D liegen jetzt auf verschiedenen Ästen.`,
          { scenario: 3, roles });
      } else {
        O.color = black;
        D.color = red;
        this.rotate(D, other);
        emit('Rotation bei gerader Linie',
          `Färbe O = ${O.key} schwarz und D = ${D.key} rot. ${rotationName(other)} um D.`,
          `S = ${keyName(S)} ist schwarz, und beide Richtungen sind ${directionName(side)}. Eine Rotation genügt, damit der schwarze mittlere Schlüssel O an die Spitze dieses Teils kommt.`,
          { scenario: 4, roles });
      }
      return;
    }

    if (x === this.root && x.color === red) {
      x.color = black;
      emit('Schwarze Wurzel', `Färbe x = ${x.key} schwarz.`,
        'Die Wurzel muss schwarz sein. Die Änderung wirkt sich auf jeden Pfad von der Wurzel zu einem NULL-Blatt gleich aus.',
        { scenario: 1, roles: [[x, 'x']] });
    }
  }

  remove(key, emit) {
    const x = this.find(key);
    if (x.key === null) {
      emit('Schlüssel fehlt', `DELETE(${key}) lässt den Baum, wie er ist.`,
        'Die Suche hat ein NULL-Blatt erreicht, also gibt es keinen Schlüssel zum Entfernen.', { roles: [[x, 'NULL']] });
      return;
    }

    let removed = x;
    if (x.left.key !== null && x.right.key !== null) {
      removed = x.right;
      while (removed.left.key !== null) removed = removed.left;
      emit('Nachfolger finden', `Der Nachfolger von Schlüssel ${key} ist ${removed.key}. Sein Schlüssel kommt an die Stelle von ${key}.`,
        `Der Nachfolger ist der kleinste Schlüssel im rechten Teilbaum. Physisch entfernt wird der Knoten des Nachfolgers, der ${colorName(removed)} ist.`,
        { roles: [[x, 'x'], [removed, 'Nachfolger']] });
      x.key = removed.key;
    }

    let s = removed.left.key === null ? removed.right : removed.left;
    this.replace(removed, s);
    const detail = `Entferne den Knoten ${removed.key}. An seine Stelle tritt s = ${keyName(s)}.`;
    if (removed.color === red) {
      emit('Entfernen eines roten Knotens', detail,
        'Ein roter Knoten wurde entfernt, daher bleibt die Anzahl schwarzer Knoten auf diesem Ast gleich.', { roles: [[s, 's']] });
      return;
    }

    emit('Zusätzliche Schwärze', detail,
      'Ein schwarzer Knoten wurde entfernt. Seine Schwärze übernimmt vorübergehend s, markiert mit +.',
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
        emit('Roter Bruder', `${rotationName(side)} um O = ${O.key}. B = ${B.key} wird schwarz und O wird rot.`,
          'Die Rotation lässt die zusätzliche Schwärze auf s und gibt ihm einen schwarzen Bruder. Bestimme den Fall erneut anhand des neuen B.',
          { scenario: 1, roles: deletionRoles(s), extra: s });
        continue;
      }

      const near = B[side];
      const far = B[other];
      if (near.color === black && far.color === black) {
        B.color = red;
        if (O.color === red) {
          O.color = black;
          emit('Elternknoten absorbiert die Schwärze', `Färbe B = ${B.key} rot und O = ${O.key} schwarz.`,
            'Beide Neffen sind schwarz. Durch das Umfärben von B werden beide Äste ausgeglichen, und das rote O absorbiert die zusätzliche Schwärze.',
            { scenario: 2, roles: deletionRoles(s) });
          return;
        }
        s = O;
        emit('Schwärze wandert zum Elternknoten', `Färbe B = ${B.key} rot und gib + an O = ${O.key} weiter.`,
          'Beide Neffen sind schwarz. Durch das Umfärben von B werden beide Äste ausgeglichen, und das schwarze O übernimmt die Schwärze. Wiederhole die Prüfung ab O.',
          { scenario: 2, roles: deletionRoles(s), extra: s });
        continue;
      }

      if (far.color === black) {
        near.color = black;
        B.color = red;
        this.rotate(B, other);
        emit('Naher Neffe ist rot',
          `${rotationName(other)} um B = ${B.key}. Färbe den nahen Neffen ${near.key} schwarz und B rot.`,
          'Der ferne Neffe war schwarz. Die Rotation gibt s einen neuen Bruder mit rotem fernem Neffen, daher folgt Szenario 3.',
          { scenario: 4, roles: deletionRoles(s), extra: s });
        continue;
      }

      const roles = deletionRoles(s);
      B.color = O.color;
      O.color = black;
      far.color = black;
      this.rotate(O, side);
      emit('Ferner Neffe ist rot',
        `${rotationName(side)} um O = ${O.key}. Tausche die Farben von O und B = ${B.key} und färbe den fernen Neffen ${far.key} schwarz.`,
        'Der rote ferne Neffe erlaubt die abschließende Rotation. Die Farben nach der Rotation gleichen die Anzahl schwarzer Knoten auf allen Ästen aus, daher verschwindet +.',
        { scenario: 3, roles });
      return;
    }

    if (s.color === red) {
      s.color = black;
      emit('Rotes s absorbiert die Schwärze', `Färbe s = ${s.key} schwarz.`,
        'Der rote Ersatzknoten übernimmt die Schwärze des entfernten Knotens und gleicht damit die Äste aus.', { marker: 'Farbe', roles: [[s, 's']] });
    } else {
      emit('Schwärze erreicht die Wurzel', 'Entferne + an der Wurzel.',
        'Alle Pfade von der Wurzel verlieren dieselbe Schwärze und haben daher wieder gleich viele schwarze Knoten.', { marker: 'Farbe', roles: [[s, 's']] });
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
  frames.push({ title: 'Anfangsbaum', tree: initialTree });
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
    walk(node.right, [...route, 'R'], nodes, blacks);
  }
  walk(start.left, ['L'], [start], 0);
  walk(start.right, ['D'], [start], 0);
  return paths;
}
