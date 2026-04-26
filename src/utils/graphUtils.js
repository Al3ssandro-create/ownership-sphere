/**
 * Build nodes map and adjacency list from a list of edges.
 * Returns { nodes: Map, edges: Array, adjacency: Map }
 */
export function buildGraph(edges) {
  const nodes = new Map(); // id -> { id, label }
  const adjacency = new Map(); // id -> { children: [], parents: [] }

  const ensureNode = (id) => {
    if (!nodes.has(id)) {
      nodes.set(id, { id, label: id });
    }
    if (!adjacency.has(id)) {
      adjacency.set(id, { children: [], parents: [] });
    }
  };

  for (const edge of edges) {
    ensureNode(edge.source);
    ensureNode(edge.target);
    adjacency.get(edge.source).children.push(edge.target);
    adjacency.get(edge.target).parents.push(edge.source);
  }

  return { nodes, edges, adjacency };
}

/**
 * Bidirectional BFS from a selected node up to `depth` hops.
 * Follows both children (ownership downward) and parents (ownership upward).
 * Returns { visibleNodes: Set, visibleEdges: [], levelMap: Map }
 */
export function bfsHierarchy(selectedId, adjacency, edges, depth) {
  const levelMap = new Map(); // id -> level (0=selected, +n=child depth, -n=parent depth)
  const visibleNodes = new Set();
  const queue = [];

  levelMap.set(selectedId, 0);
  visibleNodes.add(selectedId);
  queue.push({ id: selectedId, level: 0 });

  while (queue.length > 0) {
    const { id, level } = queue.shift();
    const adj = adjacency.get(id);
    if (!adj) continue;

    // Walk children (positive levels)
    if (level >= 0 && level < depth) {
      for (const child of adj.children) {
        if (!levelMap.has(child)) {
          levelMap.set(child, level + 1);
          visibleNodes.add(child);
          queue.push({ id: child, level: level + 1 });
        }
      }
    }

    // Walk parents (negative levels)
    if (level <= 0 && Math.abs(level) < depth) {
      for (const parent of adj.parents) {
        if (!levelMap.has(parent)) {
          levelMap.set(parent, level - 1);
          visibleNodes.add(parent);
          queue.push({ id: parent, level: level - 1 });
        }
      }
    }
  }

  const visibleEdges = edges.filter(
    (e) => visibleNodes.has(e.source) && visibleNodes.has(e.target)
  );

  return { visibleNodes, visibleEdges, levelMap };
}
