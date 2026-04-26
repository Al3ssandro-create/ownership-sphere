import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';

// Timings (seconds)
const PARENT_DURATION = 0.65; // how long parent arcs take to grow
const CHILD_DELAY     = 0.55; // when child arcs start (overlap slightly with parent end)
const CHILD_DURATION  = 0.65; // how long child arcs take to grow

/**
 * Returns a stable ref whose `.current` is a Map<edgeKey, progress (0–1)>.
 *
 * Arc animation is gated: it only starts after focusActive.current is false
 * (i.e. the sphere rotation to face the selected node has completed).
 *
 * Animation phases:
 *   Phase 1 (0 → PARENT_DURATION):       parent-side edges grow
 *   Phase 2 (CHILD_DELAY → +CHILD_DURATION): child-side edges grow
 *
 * When selectedId is null all edges are instantly at progress=1.
 */
export function useEdgeAnimation(selectedId, visibleEdges, levelMap, focusActive) {
  const startTime   = useRef(null);
  const progressMap = useRef(new Map());

  // Reset timeline whenever the selection changes
  useEffect(() => {
    startTime.current   = null;
    progressMap.current = new Map();
  }, [selectedId]);

  useFrame(({ clock }) => {
    if (!selectedId) {
      for (const e of visibleEdges) {
        progressMap.current.set(`${e.source}-${e.target}`, 1);
      }
      return;
    }

    // Gate: don't start clock while sphere rotation is still in progress
    if (focusActive?.current) {
      startTime.current = null; // keep resetting so we start fresh when done
      return;
    }

    if (startTime.current === null) {
      startTime.current = clock.getElapsedTime();
    }
    const elapsed = clock.getElapsedTime() - startTime.current;

    for (const edge of visibleEdges) {
      const key      = `${edge.source}-${edge.target}`;
      const srcLevel = levelMap.get(edge.source) ?? 0;

      let progress;
      if (srcLevel < 0) {
        // Parent-side edge: grows during phase 1
        progress = Math.min(1, elapsed / PARENT_DURATION);
      } else {
        // Child-side edge (including selected→child): grows during phase 2
        progress = Math.min(1, Math.max(0, (elapsed - CHILD_DELAY) / CHILD_DURATION));
      }

      progressMap.current.set(key, progress);
    }
  });

  return progressMap;
}
