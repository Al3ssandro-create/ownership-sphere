import { useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SPHERE_RADIUS } from '../hooks/useSphereLayout';

const COLOR_ARC = '#ffffff';

const STEPS = 48; // arc resolution

const _up     = new THREE.Vector3(0, 1, 0);
const _quat   = new THREE.Quaternion();

export function Edge({ edge, livePos, edgeProgress }) {
  const edgeKey = `${edge.source}-${edge.target}`;
  const edgeColor = COLOR_ARC;

  const geomRef       = useRef();
  const labelGroupRef = useRef();
  const arrowRef      = useRef();

  useFrame(() => {
    if (!geomRef.current || !livePos?.current) return;

    const a = livePos.current.get(edge.source);
    const b = livePos.current.get(edge.target);
    if (!a || !b) return;

    // Recompute great-circle arc from live (animated) node positions
    const na = a.clone().normalize();
    const nb = b.clone().normalize();
    const pts = [];
    for (let i = 0; i <= STEPS; i++) {
      pts.push(
        new THREE.Vector3()
          .lerpVectors(na, nb, i / STEPS)
          .normalize()
          .multiplyScalar(SPHERE_RADIUS + 0.06),
      );
    }

    geomRef.current.setFromPoints(pts);

    // Growing arc: draw nothing until animation starts, then grow
    const progress = edgeProgress?.current?.get(edgeKey) ?? 0;
    const count = progress <= 0 ? 0 : Math.max(2, Math.floor(progress * pts.length));
    geomRef.current.setDrawRange(0, count);

    // Arrowhead: position at arc midpoint, orient along tangent, show only when progress ≥ 0.98
    if (arrowRef.current) {
      const visible = progress >= 0.98;
      arrowRef.current.visible = visible;
      if (visible) {
        const midIdx = Math.floor(pts.length / 2);
        const mid  = pts[midIdx];
        const prev = pts[Math.max(0, midIdx - 2)];
        const dir  = new THREE.Vector3().subVectors(mid, prev).normalize();
        // ConeGeometry points along +Y by default; rotate so +Y aligns with dir
        _quat.setFromUnitVectors(_up, dir);
        arrowRef.current.position.copy(mid);
        arrowRef.current.quaternion.copy(_quat);
      }
    }

    // Move label slightly before midpoint (40%) so it doesn't overlap the arrowhead
    if (labelGroupRef.current) {
      const mid = pts[Math.floor(pts.length * 0.4)];
      labelGroupRef.current.position.copy(mid);
      labelGroupRef.current.visible = progress >= 0.98;
    }
  });

  const label = isNaN(edge.percentage) ? '—' : `${edge.percentage}%`;
  const arrowColor = new THREE.Color(edgeColor);

  return (
    <group>
      <line>
        <bufferGeometry ref={geomRef} />
        <lineBasicMaterial color={edgeColor} transparent opacity={0.65} />
      </line>

      {/* Arrowhead cone at the target end */}
      <mesh ref={arrowRef} visible={false}>
        <coneGeometry args={[0.055, 0.22, 8]} />
        <meshBasicMaterial color={arrowColor} />
      </mesh>

      {/* Label group: position and visibility driven by useFrame above */}
      <group ref={labelGroupRef} visible={false}>
        <Html center distanceFactor={10} style={{ pointerEvents: 'none' }}>
          <div
            style={{
              background: 'rgba(10,4,6,0.82)',
              color: edgeColor,
              fontSize: '9.5px',
              fontFamily: 'system-ui, sans-serif',
              letterSpacing: '0.04em',
              padding: '1px 5px',
              borderRadius: '3px',
              whiteSpace: 'nowrap',
              userSelect: 'none',
              border: `1px solid ${edgeColor}55`,
            }}
          >
            {label}
          </div>
        </Html>
      </group>
    </group>
  );
}
