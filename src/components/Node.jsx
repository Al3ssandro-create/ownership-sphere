import { Html } from '@react-three/drei';
import { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Generali brand palette
// Red: #C8102E  |  Deep Red: #8B0020  |  Gold: #C9A227  |  Light Gold: #F0D060
const G = {
  red:       '#C8102E',
  deepRed:   '#8B0020',
  crimson:   '#E03050',
  rose:      '#A04050',
  gold:      '#C9A227',
  lightGold: '#F0D060',
  darkGold:  '#A07E1A',
  bronze:    '#7A6014',
  neutral:   '#4A4850',
};

const LEVEL_COLORS = {
  0:    G.lightGold,  // selected
  1:    G.red,        // direct child
  2:    G.crimson,    // grandchild
  3:    G.rose,       // great-grandchild
  '-1': G.gold,       // direct parent
  '-2': G.darkGold,   // grandparent
  '-3': G.bronze,     // great-grandparent
  default: G.neutral,
};

export const GENERALI_COLORS = G;

function levelColor(level) {
  return LEVEL_COLORS[String(level)] ?? LEVEL_COLORS.default;
}

const _camPos = new THREE.Vector3();
const _nodeWorldPos = new THREE.Vector3();

export function Node({ node, isSelected, isVisible, level, onSelect, onHover, livePos }) {
  const meshRef = useRef();
  const groupRef = useRef();
  const scaleVal = useRef(1);
  const opacityVal = useRef(1);
  const [facingCamera, setFacingCamera] = useState(true);
  const { camera } = useThree();

  useFrame(() => {
    if (!meshRef.current || !groupRef.current) return;

    // Animate group position from live (focus-layout) positions
    const p = livePos?.current?.get(node.id);
    if (p) groupRef.current.position.copy(p);

    const targetS = isSelected ? 1.6 : 1.0;
    scaleVal.current = THREE.MathUtils.lerp(scaleVal.current, targetS, 0.07);
    meshRef.current.scale.setScalar(scaleVal.current);

    const mat = meshRef.current.material;
    opacityVal.current = THREE.MathUtils.lerp(opacityVal.current, 1.0, 0.07);
    mat.opacity = opacityVal.current;

    groupRef.current.getWorldPosition(_nodeWorldPos);
    camera.getWorldPosition(_camPos);
    const dot = _nodeWorldPos.dot(_camPos.sub(_nodeWorldPos));
    setFacingCamera(dot > 0);
  });

  // All hooks are called above — safe to return null here
  if (!isVisible) return null;

  const color = isSelected
    ? LEVEL_COLORS[0]
    : level != null
    ? levelColor(level)
    : LEVEL_COLORS.default;

  return (
    <group ref={groupRef} position={node.position}>
      <mesh
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); onSelect(node.id); }}
        onPointerOver={(e) => { e.stopPropagation(); onHover(node.id); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { onHover(null); document.body.style.cursor = 'default'; }}
      >
        <sphereGeometry args={[0.19, 24, 24]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={1}
          emissive={color}
          emissiveIntensity={isSelected ? 0.7 : 0.18}
          roughness={0.25}
          metalness={0.55}
        />
      </mesh>

      {facingCamera && (
        <Html
          center
          distanceFactor={9}
          style={{ pointerEvents: 'none' }}
          zIndexRange={[0, 10]}
        >
          <div
            style={{
              background: 'rgba(10,4,6,0.85)',
              color: '#e8d8c0',
              fontSize: '10.5px',
              fontFamily: 'system-ui, sans-serif',
              letterSpacing: '0.03em',
              padding: '2px 7px',
              borderRadius: '3px',
              whiteSpace: 'nowrap',
              border: `1px solid ${color}60`,
              userSelect: 'none',
              boxShadow: `0 0 8px ${color}30`,
            }}
          >
            {node.label}
          </div>
        </Html>
      )}
    </group>
  );
}
