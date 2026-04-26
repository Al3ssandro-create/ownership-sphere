import { useRef, useCallback } from 'react';
import { useThree, useFrame } from '@react-three/fiber';

const IDLE_SPEED       = 0.06;   // radians/sec auto-rotation when still
const DRAG_SENSITIVITY = 0.35;   // lower = less sensitive
const DAMPING          = 0.95;   // per-frame velocity decay

/**
 * Inertia drag rotation for a Group.
 * Also supports focus: call setFocusQuat(quaternion) to smoothly animate
 * the sphere so the target node faces the camera.
 * Scroll is handled separately (useCameraFocus) as zoom.
 */
export function useInertiaRotation() {
  const groupRef   = useRef();
  const velocity   = useRef({ x: 0, y: 0 });
  const dragging   = useRef(false);
  const last       = useRef({ x: 0, y: 0 });
  const focusQuat    = useRef(null);
  const idleLocked   = useRef(false);
  const focusActive  = useRef(false); // true while rotation is in progress
  const { gl } = useThree();
  const canvas = gl.domElement;

  // Stable callback — safe to use as a useEffect dependency
  const setFocusQuat = useCallback((quat) => {
    focusQuat.current   = quat ? quat.clone() : null;
    velocity.current    = { x: 0, y: 0 };
    idleLocked.current  = true;
    focusActive.current = !!quat; // mark rotation started
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    // === Focus animation: slerp sphere toward target quaternion ===
    if (focusQuat.current) {
      groupRef.current.quaternion.slerp(focusQuat.current, 0.05);
      const angle = groupRef.current.quaternion.angleTo(focusQuat.current);
      if (angle < 0.08) {
        // Unlock arc animation slightly before the rotation fully settles
        focusActive.current = false;
      }
      if (angle < 0.005) {
        groupRef.current.quaternion.copy(focusQuat.current);
        focusQuat.current = null;
      }
      return; // don't apply inertia while focusing
    }

    // === Normal inertia rotation ===
    if (!dragging.current) {
      velocity.current.x *= DAMPING;
      velocity.current.y *= DAMPING;
      const speed = Math.abs(velocity.current.y) + Math.abs(velocity.current.x);
      if (speed < 0.5 && !idleLocked.current) {
        groupRef.current.rotation.y += IDLE_SPEED * delta;
      }
    }
    groupRef.current.rotation.x += velocity.current.x * delta;
    groupRef.current.rotation.y += velocity.current.y * delta;
  });

  const bindEvents = (group) => {
    if (!group || groupRef.current === group) return;
    groupRef.current = group;

    const onPointerDown = (e) => {
      focusQuat.current  = null;  // user takes manual control
      idleLocked.current = false; // re-enable idle when they stop
      dragging.current   = true;
      last.current = { x: e.clientX, y: e.clientY };
      velocity.current = { x: 0, y: 0 };
    };
    const onPointerMove = (e) => {
      if (!dragging.current) return;
      const dx = e.clientX - last.current.x;
      const dy = e.clientY - last.current.y;
      velocity.current.y = dx * DRAG_SENSITIVITY;
      velocity.current.x = dy * DRAG_SENSITIVITY;
      last.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = () => { dragging.current = false; };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup',   onPointerUp);
    // Note: scroll is handled by useCameraFocus as zoom — not registered here
  };

  return { groupRef, bindEvents, setFocusQuat, focusActive };
}
