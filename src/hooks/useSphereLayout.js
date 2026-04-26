import { useMemo } from 'react';
import * as THREE from 'three';

const SPHERE_RADIUS = 5;

/**
 * Distribute N nodes evenly on a sphere surface using Fibonacci / golden angle.
 * Returns nodes Map with `position: THREE.Vector3` added to each node.
 */
export function useSphereLayout(nodes) {
  return useMemo(() => {
    const ids = Array.from(nodes.keys());
    const n = ids.length;
    const positioned = new Map();
    const goldenAngle = Math.PI * (1 + Math.sqrt(5));

    ids.forEach((id, i) => {
      const theta = Math.acos(1 - (2 * (i + 0.5)) / n);
      const phi = goldenAngle * i;
      const x = Math.sin(theta) * Math.cos(phi);
      const y = Math.cos(theta);
      const z = Math.sin(theta) * Math.sin(phi);
      positioned.set(id, {
        ...nodes.get(id),
        position: new THREE.Vector3(x, y, z).multiplyScalar(SPHERE_RADIUS),
      });
    });

    return positioned;
  }, [nodes]);
}

export { SPHERE_RADIUS };
