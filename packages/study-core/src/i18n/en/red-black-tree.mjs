const black = 'black';
const red = 'red';
const opposite = side => side === 'left' ? 'right' : 'left';
const sideOf = node => node === node.parent.left ? 'left' : 'right';
const directionName = side => side === 'left' ? 'left' : 'right';
const rotationName = side => side === 'left' ? 'Left rotation' : 'Right rotation';
const keyName = node => node.key ?? 'NULL';
const colorName = node => node.color === red ? 'red' : 'black';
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
  return [[s, 's'], [O, 'O'], [B, 'B'], [B[side], 'near'], [B[opposite(side)], 'far']];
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
      emit('Key already exists', `INSERT(${key}) leaves the tree unchanged.`,
        'With an equal key the stored record is overwritten. The shape and colors stay the same.', { roles: [[slot, 'x']] });
      return;
    }

    let x = { key, color: red };
    x.left = blackLeaf(x);
    x.right = blackLeaf(x);
    this.replace(slot, x);
    const O = x.parent;
    const position = O ? `${directionName(sideOf(x))} of O = ${O.key}` : 'in place of the root';
    const rootOrParent = !O ? ' The new root still has to be colored black.'
      : O.color === black ? ' O is black, so the insertion is finished.' : ' Red O and x are now adjacent.';
    emit('BST insertion', `Insert x = ${key} ${position} and color it red.`,
      'A red new key with two black NULL leaves keeps the black height on that branch.' + rootOrParent,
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
        const next = x === this.root ? 'D is the root, so #1 follows.'
          : x.parent.color === red ? 'Repeat the check with D as the new x.'
          : 'The parent of D is black, so the insertion is finished.';
        emit('Recoloring', `O = ${O.key} and S = ${S.key} become black. D = ${D.key} becomes red.`,
          'O and S are red, so recoloring moves the blackness from D to both children. The black height stays the same. ' + next,
          { scenario: 2, roles: [[D, 'D'], [O, 'O'], [S, 'S']] });
        continue;
      }

      if (sideOf(x) !== side) {
        x.color = black;
        D.color = red;
        this.rotate(O, side);
        emit('First rotation in the zig-zag case',
          `Color x = ${x.key} black and D = ${D.key} red. ${rotationName(side)} around O = ${O.key}.`,
          `S = ${keyName(S)} is black, and the directions from D to O and from O to x differ. The first rotation turns the zig-zag into a straight line. The next one can lift the middle key x to the top of that part.`,
          { scenario: 3, roles });
        this.rotate(D, other);
        emit('Second rotation in the zig-zag case', `${rotationName(other)} around D = ${D.key}.`,
          `The black middle key x = ${x.key} moves to the top of that part of the tree. Red O and D are now on different branches.`,
          { scenario: 3, roles });
      } else {
        O.color = black;
        D.color = red;
        this.rotate(D, other);
        emit('Rotation in the straight-line case',
          `Color O = ${O.key} black and D = ${D.key} red. ${rotationName(other)} around D.`,
          `S = ${keyName(S)} is black, and both directions are ${directionName(side)}. One rotation is enough to bring the black middle key O to the top of that part.`,
          { scenario: 4, roles });
      }
      return;
    }

    if (x === this.root && x.color === red) {
      x.color = black;
      emit('Black root', `Color x = ${x.key} black.`,
        'The root must be black. The change affects every path from the root to a NULL leaf equally.',
        { scenario: 1, roles: [[x, 'x']] });
    }
  }

  remove(key, emit) {
    const x = this.find(key);
    if (x.key === null) {
      emit('Key is missing', `DELETE(${key}) leaves the tree as it is.`,
        'The search reached a NULL leaf, so there is no key to remove.', { roles: [[x, 'NULL']] });
      return;
    }

    let removed = x;
    if (x.left.key !== null && x.right.key !== null) {
      removed = x.right;
      while (removed.left.key !== null) removed = removed.left;
      emit('Find the successor', `The successor of key ${key} is ${removed.key}. Its key goes in place of ${key}.`,
        `The successor is the smallest key in the right subtree. The successor's node, which is ${colorName(removed)}, is the one physically removed.`,
        { roles: [[x, 'x'], [removed, 'successor']] });
      x.key = removed.key;
    }

    let s = removed.left.key === null ? removed.right : removed.left;
    this.replace(removed, s);
    const detail = `Remove node ${removed.key}. s = ${keyName(s)} takes its place.`;
    if (removed.color === red) {
      emit('Removing a red node', detail,
        'A red node was removed, so that branch keeps the same number of black nodes.', { roles: [[s, 's']] });
      return;
    }

    emit('Extra blackness', detail,
      'A black node was removed. Its blackness is temporarily taken over by s, marked with +.',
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
        emit('Red sibling', `${rotationName(side)} around O = ${O.key}. B = ${B.key} turns black and O turns red.`,
          'The rotation leaves the extra blackness on s and gives it a black sibling. Determine the case again using the new B.',
          { scenario: 1, roles: deletionRoles(s), extra: s });
        continue;
      }

      const near = B[side];
      const far = B[other];
      if (near.color === black && far.color === black) {
        B.color = red;
        if (O.color === red) {
          O.color = black;
          emit('Parent absorbs the blackness', `Color B = ${B.key} red and O = ${O.key} black.`,
            'Both nephews are black. Recoloring B equalizes both branches, and the red O absorbs the extra blackness.',
            { scenario: 2, roles: deletionRoles(s) });
          return;
        }
        s = O;
        emit('Blackness moves to the parent', `Color B = ${B.key} red and pass + to O = ${O.key}.`,
          'Both nephews are black. Recoloring B equalizes both branches, and the black O takes over the blackness. Repeat the check from O.',
          { scenario: 2, roles: deletionRoles(s), extra: s });
        continue;
      }

      if (far.color === black) {
        near.color = black;
        B.color = red;
        this.rotate(B, other);
        emit('Near nephew is red',
          `${rotationName(other)} around B = ${B.key}. Color the near nephew ${near.key} black and B red.`,
          'The far nephew was black. The rotation gives s a new sibling with a red far nephew, so scenario 3 follows.',
          { scenario: 4, roles: deletionRoles(s), extra: s });
        continue;
      }

      const roles = deletionRoles(s);
      B.color = O.color;
      O.color = black;
      far.color = black;
      this.rotate(O, side);
      emit('Far nephew is red',
        `${rotationName(side)} around O = ${O.key}. Swap the colors of O and B = ${B.key} and color the far nephew ${far.key} black.`,
        'The red far nephew allows the final rotation. The colors after the rotation equalize the number of black nodes on all branches, so + disappears.',
        { scenario: 3, roles });
      return;
    }

    if (s.color === red) {
      s.color = black;
      emit('Red s absorbs the blackness', `Color s = ${s.key} black.`,
        'The red replacement node takes over the blackness of the removed node and thereby equalizes the branches.', { marker: 'Color', roles: [[s, 's']] });
    } else {
      emit('Blackness reaches the root', 'Remove + at the root.',
        'All paths from the root lose the same blackness, so they again have an equal number of black nodes.', { marker: 'Color', roles: [[s, 's']] });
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
  frames.push({ title: 'Initial tree', tree: initialTree });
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
