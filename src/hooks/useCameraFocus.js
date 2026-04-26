import { useThree, useFrame } from '@react-three/fiber';
import { useRef, useEffect } from 'react';
import * as THREE from 'three';

const MIN_DIST = 5.8;  // closest the camera can get (just outside sphere)
const MAX_DIST = 22;   // furthest zoom out
const LERP_SPEED = 0.1;

/**
 * Scroll-to-zoom: mouse wheel moves the camera closer / further from the sphere.
 * Attach this hook inside the Canvas (as a child component that returns null).
 */
export function useCameraFocus() {
  const { camera, gl } = useThree();
  const targetZ = useRef(camera.position.z);

  useEffect(() => {
    const canvas = gl.domElement;
    const onWheel = (e) => {
      e.preventDefault();
      targetZ.current = THREE.MathUtils.clamp(
        targetZ.current + e.deltaY * 0.015,
        MIN_DIST,
        MAX_DIST,
      );
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [gl]);

  useFrame(() => {
    if (Math.abs(camera.position.z - targetZ.current) > 0.005) {
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ.current, LERP_SPEED);
    }
  });
}
