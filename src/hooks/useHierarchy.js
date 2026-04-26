import { useMemo } from 'react';
import { bfsHierarchy } from '../utils/graphUtils';

/**
 * Returns BFS result from selectedId.
 * When selectedId is null, all nodes are visible.
 */
export function useHierarchy(selectedId, adjacency, edges, depth) {
  return useMemo(() => {
    if (!selectedId) {
      return { visibleNodes: null, visibleEdges: [], levelMap: new Map() };
    }
    return bfsHierarchy(selectedId, adjacency, edges, depth);
  }, [selectedId, adjacency, edges, depth]);
}
