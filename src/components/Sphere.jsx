import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Node } from './Node';
import { Edge } from './Edge';
import { useInertiaRotation } from '../hooks/useInertiaRotation';
import { useFocusLayout } from '../hooks/useFocusLayout';
import { useEdgeAnimation } from '../hooks/useEdgeAnimation';
import { SPHERE_RADIUS } from '../hooks/useSphereLayout';
import * as THREE from 'three';

// Vertex shader — pass normals and view-space position for Fresnel
const vertexShader = /* glsl */`
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal   = normalize(normalMatrix * normal);
    vViewDir  = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

// Fragment shader — pole gradient + Fresnel gold rim
const fragmentShader = /* glsl */`
  varying vec3 vNormal;
  varying vec3 vViewDir;
  uniform float uOpacity;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);

    // Vertical gradient: south pole (dark) → equator (mid) → north pole (darker)
    float t = n.y * 0.5 + 0.5;                     // 0 = south, 1 = north
    vec3 south  = vec3(0.40, 0.00, 0.08);           // #660014 very deep red
    vec3 mid    = vec3(0.78, 0.06, 0.18);           // #C8102E  Generali red
    vec3 north  = vec3(0.55, 0.00, 0.12);           // #8B001E deep red

    // Two-stop gradient
    vec3 baseColor = t < 0.5
      ? mix(south, mid, t * 2.0)
      : mix(mid, north, (t - 0.5) * 2.0);

    // Fresnel: silhouette edges glow gold
    float fresnel = 1.0 - max(dot(n, v), 0.0);
    fresnel = pow(fresnel, 2.2);

    vec3 gold = vec3(0.79, 0.64, 0.15);             // #C9A227
    vec3 color = mix(baseColor, gold, fresnel * 0.40);

    // Edge alpha brightens slightly to reinforce the rim
    float alpha = uOpacity * (0.55 + fresnel * 0.45);
    gl_FragColor = vec4(color, alpha);
  }
`;

function SphereSurface({ opacity }) {
  const matRef = useRef();

  // Keep uOpacity uniform in sync with prop
  useFrame(() => {
    if (matRef.current) matRef.current.uniforms.uOpacity.value = opacity;
  });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const uniforms = useMemo(() => ({ uOpacity: { value: opacity } }), []); // intentionally once; updated via useFrame

  return (
    <>
      {/* Outer surface — custom gradient shader, FrontSide */}
      <mesh renderOrder={-1}>
        <sphereGeometry args={[SPHERE_RADIUS, 64, 64]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* Inner back-face glow — soft red halo visible through nodes */}
      <mesh renderOrder={-2}>
        <sphereGeometry args={[SPHERE_RADIUS - 0.08, 64, 64]} />
        <meshStandardMaterial
          color="#C8102E"
          transparent
          opacity={opacity * 0.5}
          roughness={1.0}
          metalness={0.0}
          side={THREE.BackSide}
          depthWrite={false}
          emissive="#C8102E"
          emissiveIntensity={0.08}
        />
      </mesh>
    </>
  );
}

export function Sphere({ positionedNodes, visibleNodes, visibleEdges, levelMap, selectedId, onSelect, sphereOpacity }) {
  const { bindEvents, setFocusQuat, focusActive } = useInertiaRotation();

  // ── Animated positions ──────────────────────────────────────────────────────
  // livePos: Map<id, Vector3> lerped toward focus-layout targets every frame.
  // Owned here so both Node and Edge read the same values.
  const livePos = useRef(new Map());

  // Target positions: fan around selected node (null when nothing selected)
  const focusLayout = useFocusLayout(selectedId, positionedNodes, levelMap, visibleEdges);

  // Per-edge growing-arc progress (0→1), sequenced in two phases
  const edgeProgress = useEdgeAnimation(selectedId, visibleEdges, levelMap, focusActive);

  // Initialise / sync livePos whenever the node set changes
  useEffect(() => {
    // Add new nodes at their original positions
    for (const [id, node] of positionedNodes) {
      if (!livePos.current.has(id)) {
        livePos.current.set(id, node.position.clone());
      }
    }
    // Remove stale nodes
    for (const id of [...livePos.current.keys()]) {
      if (!positionedNodes.has(id)) livePos.current.delete(id);
    }
  }, [positionedNodes]);

  // Lerp every position toward its current target each frame
  useFrame(() => {
    for (const [id, node] of positionedNodes) {
      const target = focusLayout?.get(id) ?? node.position;
      const cur    = livePos.current.get(id);
      if (cur && target) cur.lerp(target, 0.06);
    }
  });

  // ── Sphere rotation to bring selected node to face the camera ───────────────
  useEffect(() => {
    if (selectedId) {
      const node = positionedNodes.get(selectedId);
      if (node) {
        const dir = node.position.clone().normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(
          dir,
          new THREE.Vector3(0, 0, 1),
        );
        setFocusQuat(quat);
      }
    }
  }, [selectedId, positionedNodes, setFocusQuat]);

  return (
    <group ref={bindEvents}>
      <SphereSurface opacity={sphereOpacity} />

      {Array.from(positionedNodes.values()).map((node) => {
        const isVisible = visibleNodes ? visibleNodes.has(node.id) : true;
        return (
          <Node
            key={node.id}
            node={node}
            isSelected={node.id === selectedId}
            isVisible={isVisible}
            level={levelMap.get(node.id) ?? null}
            onSelect={onSelect}
            onHover={() => {}}
            livePos={livePos}
          />
        );
      })}

      {visibleEdges.map((edge) => (
        <Edge
          key={`${edge.source}-${edge.target}`}
          edge={edge}
          livePos={livePos}
          edgeProgress={edgeProgress}
        />
      ))}
    </group>
  );
}
