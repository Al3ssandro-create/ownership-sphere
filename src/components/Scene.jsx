import { Canvas } from '@react-three/fiber';
import { Sphere } from './Sphere';
import { useCameraFocus } from '../hooks/useCameraFocus';

function CameraController() {
  useCameraFocus(); // scroll-to-zoom only
  return null;
}

export function Scene({ positionedNodes, edges, visibleNodes, visibleEdges, levelMap, selectedId, onSelect, onBgClick, sphereOpacity }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 14], fov: 50 }}
      style={{ width: '100vw', height: '100vh', background: '#0e0608' }}
      onPointerMissed={onBgClick}
      gl={{ antialias: true, alpha: false }}
    >
      <CameraController />
      {/* Warm ambient to complement red sphere */}
      <ambientLight intensity={0.25} color="#c08060" />

      {/* Key light — warm white from upper-right */}
      <pointLight position={[12, 10, 8]}  intensity={1.1} color="#ffe8d0" />

      {/* Red fill from lower-left — gives depth to the sphere */}
      <pointLight position={[-8, -6, -4]} intensity={0.7} color="#8B0020" />

      {/* Gold rim light from behind */}
      <pointLight position={[0, 8, -10]} intensity={0.5} color="#c9a227" />

      <Sphere
        positionedNodes={positionedNodes}
        edges={edges}
        visibleNodes={visibleNodes}
        visibleEdges={visibleEdges}
        levelMap={levelMap}
        selectedId={selectedId}
        onSelect={onSelect}
        sphereOpacity={sphereOpacity}
      />
    </Canvas>
  );
}

