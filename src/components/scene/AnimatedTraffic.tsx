import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LightingMode, PhaseNumber } from '../../data/cityData';

interface AnimatedTrafficProps {
  phase: PhaseNumber;
  floodLevel: number;
  lightingMode: LightingMode;
}

/**
 * Sleek procedural Electric Articulated BRT Bus
 */
const ElectricBrtBus: React.FC<{ isNight: boolean }> = ({ isNight }) => (
  <group>
    {/* Front articulated module */}
    <mesh position={[0.72, 0.42, 0]} castShadow>
      <boxGeometry args={[1.55, 0.62, 0.58]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.35} />
    </mesh>
    {/* Accordion joint */}
    <mesh position={[-0.12, 0.4, 0]}>
      <boxGeometry args={[0.24, 0.55, 0.52]} />
      <meshStandardMaterial color="#334155" roughness={0.8} />
    </mesh>
    {/* Rear articulated module */}
    <mesh position={[-0.9, 0.42, 0]} castShadow>
      <boxGeometry args={[1.4, 0.62, 0.58]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.35} />
    </mesh>
    {/* Cyan EV roof & side livery stripe */}
    <mesh position={[-0.08, 0.74, 0]}>
      <boxGeometry args={[2.95, 0.08, 0.52]} />
      <meshStandardMaterial
        color="#06b6d4"
        emissive="#22d3ee"
        emissiveIntensity={isNight ? 1.2 : 0.2}
      />
    </mesh>
    {/* Panoramic tinted windows */}
    <mesh position={[0.72, 0.48, 0]}>
      <boxGeometry args={[1.45, 0.28, 0.6]} />
      <meshStandardMaterial
        color="#1e293b"
        emissive="#fef08a"
        emissiveIntensity={isNight ? 0.9 : 0.05}
      />
    </mesh>
    <mesh position={[-0.9, 0.48, 0]}>
      <boxGeometry args={[1.3, 0.28, 0.6]} />
      <meshStandardMaterial
        color="#1e293b"
        emissive="#fef08a"
        emissiveIntensity={isNight ? 0.9 : 0.05}
      />
    </mesh>
    {/* Glowing warm LED headlights */}
    <mesh position={[1.51, 0.3, 0]}>
      <boxGeometry args={[0.06, 0.14, 0.44]} />
      <meshStandardMaterial
        color="#fef9c3"
        emissive="#fef08a"
        emissiveIntensity={isNight ? 3.2 : 0.5}
      />
    </mesh>
    {/* Red taillights */}
    <mesh position={[-1.61, 0.3, 0]}>
      <boxGeometry args={[0.06, 0.12, 0.44]} />
      <meshStandardMaterial
        color="#ef4444"
        emissive="#ef4444"
        emissiveIntensity={isNight ? 2.4 : 0.35}
      />
    </mesh>
  </group>
);

/**
 * Multi-car Surabaya-Gresik Electric Commuter Train gliding on elevated viaduct
 */
const CommuterTrain: React.FC<{ isNight: boolean }> = ({ isNight }) => (
  <group>
    {[-5.2, -2.6, 0, 2.6, 5.2].map((cx, idx) => (
      <group key={idx} position={[cx, 0.5, 0]}>
        <mesh castShadow>
          <boxGeometry args={[2.38, 0.72, 0.66]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.32} metalness={0.25} />
        </mesh>
        {/* Emerald commuter accent ribbon */}
        <mesh position={[0, -0.14, 0]}>
          <boxGeometry args={[2.4, 0.16, 0.68]} />
          <meshStandardMaterial color="#10b981" roughness={0.4} />
        </mesh>
        {/* Illuminated cabin windows */}
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[2.15, 0.26, 0.68]} />
          <meshStandardMaterial
            color="#334155"
            emissive="#fef08a"
            emissiveIntensity={isNight ? 1.45 : 0.08}
          />
        </mesh>
      </group>
    ))}
    {/* Front headlight nose */}
    <mesh position={[6.42, 0.42, 0]}>
      <boxGeometry args={[0.12, 0.22, 0.52]} />
      <meshStandardMaterial
        color="#ffffff"
        emissive="#fef08a"
        emissiveIntensity={isNight ? 3.5 : 0.6}
      />
    </mesh>
  </group>
);

/**
 * Stylized Modern Green Zero-Emission Cargo Vessel
 */
const GreenCargoShip: React.FC<{ isNight: boolean; scale?: number }> = ({
  isNight,
  scale = 1,
}) => (
  <group scale={scale}>
    {/* Hull */}
    <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
      <boxGeometry args={[9.2, 1.1, 2.5]} />
      <meshStandardMaterial color="#0f4c5c" roughness={0.55} />
    </mesh>
    {/* Tapered bow */}
    <mesh position={[5.15, 0.62, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <boxGeometry args={[1.76, 1.15, 1.76]} />
      <meshStandardMaterial color="#0f4c5c" roughness={0.55} />
    </mesh>
    {/* Clean green waterline hull stripe */}
    <mesh position={[0.3, 0.96, 0]}>
      <boxGeometry args={[9.4, 0.16, 2.56]} />
      <meshStandardMaterial color="#10b981" roughness={0.45} />
    </mesh>
    {/* Deck superstructure / bridge at stern */}
    <mesh position={[-3.3, 1.95, 0]} castShadow>
      <boxGeometry args={[1.8, 1.75, 2.1]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.45} />
    </mesh>
    <mesh position={[-3.0, 2.45, 0]}>
      <boxGeometry args={[1.55, 0.42, 2.25]} />
      <meshStandardMaterial
        color="#38bdf8"
        emissive="#fef08a"
        emissiveIntensity={isNight ? 1.8 : 0.1}
      />
    </mesh>
    {/* Stacked green/teal/amber cargo containers on deck */}
    {[
      { x: -1.1, y: 1.45, z: -0.52, c: '#0284c7' },
      { x: -1.1, y: 1.45, z: 0.52, c: '#0d9488' },
      { x: -1.1, y: 2.05, z: -0.52, c: '#f59e0b' },
      { x: 0.9, y: 1.45, z: -0.52, c: '#059669' },
      { x: 0.9, y: 1.45, z: 0.52, c: '#0284c7' },
      { x: 0.9, y: 2.05, z: 0.52, c: '#d97706' },
      { x: 2.8, y: 1.45, z: -0.52, c: '#0d9488' },
      { x: 2.8, y: 1.45, z: 0.52, c: '#334155' },
    ].map((box, i) => (
      <mesh key={i} position={[box.x, box.y, box.z]} castShadow>
        <boxGeometry args={[1.7, 0.58, 0.92]} />
        <meshStandardMaterial color={box.c} roughness={0.5} />
      </mesh>
    ))}
  </group>
);

export const AnimatedTraffic: React.FC<AnimatedTrafficProps> = ({
  phase,
  floodLevel,
  lightingMode,
}) => {
  const isNight = lightingMode === 'malam';

  const bus1Ref = useRef<THREE.Group>(null);
  const bus2Ref = useRef<THREE.Group>(null);
  const bus3Ref = useRef<THREE.Group>(null);
  const bus4Ref = useRef<THREE.Group>(null);

  const train1Ref = useRef<THREE.Group>(null);
  const train2Ref = useRef<THREE.Group>(null);

  const dockedShipRef = useRef<THREE.Group>(null);
  const movingShipRef = useRef<THREE.Group>(null);
  const smoothFloodRef = useRef(floodLevel);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const clampedDelta = Math.min(delta, 0.05);
    smoothFloodRef.current = THREE.MathUtils.lerp(
      smoothFloodRef.current,
      floodLevel,
      1 - Math.exp(-5 * clampedDelta)
    );
    const seaY = 0.06 + smoothFloodRef.current * 1.16;

    // Bus 1: Eastbound along main E-W BRT Corridor (Z = 1.85)
    if (bus1Ref.current) {
      const span = 76;
      const x = -42 + ((t * 5.2) % span);
      bus1Ref.current.position.set(x, 0.68, 1.85);
      bus1Ref.current.rotation.y = 0;
    }

    // Bus 2: Westbound along main E-W BRT Corridor (Z = 1.15)
    if (bus2Ref.current) {
      const span = 76;
      const x = 34 - (((t * 4.8) + 28) % span);
      bus2Ref.current.position.set(x, 0.68, 1.15);
      bus2Ref.current.rotation.y = Math.PI;
    }

    // Bus 3: Northbound along N-S BRT Corridor (X = -13.15) — Tahap 3+
    if (bus3Ref.current) {
      const span = 38;
      const z = 12 - ((t * 4.2) % span);
      bus3Ref.current.position.set(-13.15, 0.68, z);
      bus3Ref.current.rotation.y = Math.PI / 2;
    }

    // Bus 4: Southbound along N-S BRT Corridor (X = -13.85) — Tahap 3+
    if (bus4Ref.current) {
      const span = 38;
      const z = -26 + (((t * 4.2) + 19) % span);
      bus4Ref.current.position.set(-13.85, 0.68, z);
      bus4Ref.current.rotation.y = -Math.PI / 2;
    }

    // Commuter Train 1 (Eastbound Surabaya-Gresik Viaduct Z = -20.95) — Tahap 3+
    if (train1Ref.current) {
      const span = 114;
      const x = -57 + ((t * 11.5) % span);
      train1Ref.current.position.set(x, 3.38, -20.95);
      train1Ref.current.rotation.y = 0;
    }

    // Commuter Train 2 (Westbound Gresik-Surabaya Viaduct Z = -22.05) — Tahap 3+
    if (train2Ref.current) {
      const span = 114;
      const x = 57 - (((t * 10.8) + 52) % span);
      train2Ref.current.position.set(x, 3.38, -22.05);
      train2Ref.current.rotation.y = Math.PI;
    }

    // Docked Green Cargo Ship gently bobs with rising ocean tide (Tahap 4)
    if (dockedShipRef.current) {
      dockedShipRef.current.position.set(35.8, seaY + Math.sin(t * 1.4) * 0.05, 16.6);
      dockedShipRef.current.rotation.z = Math.sin(t * 1.1) * 0.015;
    }

    // Second Green Cargo Ship cruising smoothly along offshore shipping lane (Tahap 4)
    if (movingShipRef.current) {
      const cycle = ((t * 2.2) % 92) - 46;
      movingShipRef.current.position.set(
        34 - cycle * 0.35,
        seaY + Math.cos(t * 1.6) * 0.05,
        36 + Math.sin(t * 0.3) * 1.2
      );
      movingShipRef.current.rotation.y = Math.PI + 0.08;
    }
  });

  return (
    <group name="animated-traffic">
      {/* Phase 2+: Initial 2 Electric BRT Buses */}
      {phase >= 2 && (
        <>
          <group ref={bus1Ref}>
            <ElectricBrtBus isNight={isNight} />
          </group>
          <group ref={bus2Ref}>
            <ElectricBrtBus isNight={isNight} />
          </group>
        </>
      )}

      {/* Phase 3+: Full 4 Electric BRT Buses + Surabaya-Gresik Commuter Trains */}
      {phase >= 3 && (
        <>
          <group ref={bus3Ref}>
            <ElectricBrtBus isNight={isNight} />
          </group>
          <group ref={bus4Ref}>
            <ElectricBrtBus isNight={isNight} />
          </group>
          <group ref={train1Ref}>
            <CommuterTrain isNight={isNight} />
          </group>
          <group ref={train2Ref}>
            <CommuterTrain isNight={isNight} />
          </group>
        </>
      )}

      {/* Phase 4: Docked & Offshore Green Cargo Ships */}
      {phase >= 4 && (
        <>
          <group ref={dockedShipRef}>
            <GreenCargoShip isNight={isNight} scale={1.08} />
          </group>
          <group ref={movingShipRef}>
            <GreenCargoShip isNight={isNight} scale={0.86} />
          </group>
        </>
      )}
    </group>
  );
};
