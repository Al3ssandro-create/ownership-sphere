import { useMemo } from 'react';
import * as THREE from 'three';
import { SPHERE_RADIUS } from './useSphereLayout';

// Base polar angle per level (radians)
const LEVEL_ANGLE = 42 * (Math.PI / 180);

// Stable deterministic hash of a string → value in [0, 1)
function hashStr(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return (h >>> 0) / 0xffffffff;
}

/**
 * When a node is selected, redistribute all visible hierarchy nodes into a fan
 * centred on the selected node's direction (in sphere LOCAL coordinates).
 *
 * Parents fan upward; children fan downward.
 * Returns Map<id, Vector3> of target positions, or null when nothing is selected.
 */
export function useFocusLayout(selectedId, positionedNodes, levelMap) {
  return useMemo(() => {
    if (!selectedId) return null;
    const sel = positionedNodes.get(selectedId);
    if (!sel) return null;

    // --- local coordinate frame ---
    // front: direction of selected node on the sphere
    const front = sel.position.clone().normalize();
    // right: perpendicular to front in the horizontal plane
    let right = new THREE.Vector3()
      .crossVectors(new THREE.Vector3(0, 1, 0), front)
      .normalize();
    if (right.lengthSq() < 0.0001) right.set(1, 0, 0); // degenerate (near pole)

    // Group visible nodes by level
    const byLevel = new Map();
    for (const [id] of positionedNodes) {
      if (!levelMap.has(id)) continue;
      const lvl = levelMap.get(id);
      if (!byLevel.has(lvl)) byLevel.set(lvl, []);
      byLevel.get(lvl).push(id);
    }

    const result = new Map();

    for (const [lvl, ids] of byLevel) {
      // Selected node stays exactly at its current position
      if (lvl === 0) {
        result.set(ids[0], sel.position.clone());
        continue;
      }

      // Parents (lvl < 0) tilt upward (+1), children (lvl > 0) tilt downward (−1)
      const tiltSign = lvl < 0 ? 1 : -1;

      ids.forEach((id) => {
        const N = ids.length;
        const h = hashStr(id); // stable per-node random in [0,1)

        // Fibonacci-like base azimuthal position using golden angle so nodes
        // never land on identical angles, even with many siblings
        const goldenAz = (2 * Math.PI) * ((hashStr(id + 'az') * 0.6180339887) % 1);

        // For even spacing as a base: index within level (sorted by hash for
        // visual stability, not alphabetical order)
        const sortedIds = [...ids].sort((a, b) => hashStr(a) - hashStr(b));
        const i = sortedIds.indexOf(id);
        const baseAz = N === 1 ? 0 :
          -Math.min(Math.PI * 0.80, (N - 1) * 0.58) / 2 +
          (i * Math.min(Math.PI * 0.80, (N - 1) * 0.58)) / (N - 1);

        // Blend between regular and fibonacci to get organic-but-readable placement
        const az = baseAz + (goldenAz - Math.PI) * 0.18;

        // Per-node polar jitter ±14° so nodes aren’t all on the same ring
        const polarJitter = (h - 0.5) * 2 * (14 * Math.PI / 180);
        const effectivePolar = Math.max(0, (Math.abs(lvl) * LEVEL_ANGLE) + polarJitter);

        // Per-node azimuthal jitter ±18°
        const azJitter = (hashStr(id + 'j') - 0.5) * 2 * (18 * Math.PI / 180);
        const finalAz = az + azJitter;

        const q1 = new THREE.Quaternion().setFromAxisAngle(right, tiltSign * effectivePolar);
        const tilted = front.clone().applyQuaternion(q1);

        const q2 = new THREE.Quaternion().setFromAxisAngle(front, finalAz);
        const dir = tilted.clone().applyQuaternion(q2).normalize();

        result.set(id, dir.multiplyScalar(SPHERE_RADIUS));
      });
    }

    return result;
  }, [selectedId, positionedNodes, levelMap]);
}
