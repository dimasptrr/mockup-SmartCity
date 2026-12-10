import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PhaseGroupProps {
  active: boolean;
  children: React.ReactNode;
  baseY?: number;
  speed?: number;
}

/**
 * Smoothly animates a group of 3D architectural elements rising out of the ground
 * when their development phase becomes active, and retracting cleanly when rolled back.
 */
export const PhaseGroup: React.FC<PhaseGroupProps> = ({
  active,
  children,
  baseY = 0,
  speed = 6,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(active ? 1 : 0);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const target = active ? 1 : 0;
    const clampedDelta = Math.min(delta, 0.05);
    progressRef.current = THREE.MathUtils.lerp(
      progressRef.current,
      target,
      1 - Math.exp(-speed * clampedDelta)
    );

    const p = progressRef.current;
    if (p < 0.005) {
      g.visible = false;
    } else {
      g.visible = true;
      const eased = 1 - Math.pow(1 - p, 3);
      g.scale.set(1, Math.max(0.001, eased), 1);
      g.position.y = baseY - (1 - eased) * 0.45;
    }
  });

  return (
    <group ref={groupRef} position={[0, baseY, 0]}>
      {children}
    </group>
  );
};
