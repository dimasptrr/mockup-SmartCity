import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DistrictId, LightingMode, PhaseNumber } from '../../data/cityData';
import { PhaseGroup } from './PhaseGroup';

interface DistrictsProps {
  phase: PhaseNumber;
  lightingMode: LightingMode;
  selectedDistrict: DistrictId | null;
  onSelectDistrict: (id: DistrictId) => void;
}

interface ApartmentSpec {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  accent: string;
  phase: PhaseNumber;
  hasSolar?: boolean;
}

/**
 * Reusable stylized mid-rise Eco-Apartment building with warm window bands,
 * green roof terrace, and tilted rooftop solar panels.
 */
const EcoApartment: React.FC<{
  spec: ApartmentSpec;
  windowEmissive: number;
  isNight: boolean;
}> = ({ spec, windowEmissive, isNight }) => {
  const { x, z, w, h, d, accent, hasSolar = true } = spec;
  const floors = Math.max(2, Math.floor(h / 1.15));

  return (
    <group position={[x, 0.64, z]}>
      {/* Main architectural concrete tower */}
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={isNight ? '#cbd5e1' : '#f4f3ef'} roughness={0.68} />
      </mesh>
      {/* Architectural vertical wood/terracotta accent spine */}
      <mesh position={[w * 0.34, h / 2, d / 2 + 0.04]} castShadow>
        <boxGeometry args={[w * 0.16, h * 0.96, 0.12]} />
        <meshStandardMaterial color={accent} roughness={0.65} />
      </mesh>
      {/* Window floor bands */}
      {Array.from({ length: floors }).map((_, idx) => (
        <mesh key={idx} position={[0, 0.72 + idx * 1.05, 0]}>
          <boxGeometry args={[w + 0.06, 0.42, d + 0.06]} />
          <meshStandardMaterial
            color={isNight ? '#fef08a' : '#4a6b82'}
            emissive="#fbbf24"
            emissiveIntensity={windowEmissive}
            roughness={0.25}
            metalness={0.35}
          />
        </mesh>
      ))}
      {/* Green Courtyard Roof Deck */}
      <mesh position={[0, h + 0.06, 0]} receiveShadow>
        <boxGeometry args={[w * 0.88, 0.12, d * 0.88]} />
        <meshStandardMaterial color="#4da167" roughness={0.88} />
      </mesh>
      {/* Rooftop Solar PV Panel Rack */}
      {hasSolar && (
        <group position={[-w * 0.12, h + 0.24, 0]}>
          <mesh rotation={[-0.28, 0, 0]} castShadow>
            <boxGeometry args={[w * 0.54, 0.07, d * 0.52]} />
            <meshStandardMaterial
              color="#12316b"
              roughness={0.2}
              metalness={0.75}
              emissive="#1d4ed8"
              emissiveIntensity={isNight ? 0.25 : 0.04}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};

/**
 * Reusable SPKLU (EV Charging Hub) with angled solar canopy & glowing charging totems
 */
const SpkluHub: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  glowIntensity: number;
  isNight: boolean;
}> = ({ position, rotationY = 0, glowIntensity, isNight }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Concrete charging bay pad */}
    <mesh position={[0, 0.05, 0]} receiveShadow>
      <boxGeometry args={[4.4, 0.1, 2.8]} />
      <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
    </mesh>
    {/* Support columns */}
    {[-1.6, 1.6].map((cx, i) => (
      <mesh key={i} position={[cx, 0.85, -0.7]} castShadow>
        <boxGeometry args={[0.18, 1.6, 0.18]} />
        <meshStandardMaterial color="#334155" metalness={0.5} />
      </mesh>
    ))}
    {/* Tilted Solar Photovoltaic Canopy Roof */}
    <mesh position={[0, 1.72, 0]} rotation={[0.14, 0, 0]} castShadow>
      <boxGeometry args={[4.5, 0.12, 2.7]} />
      <meshStandardMaterial color="#0f2f68" metalness={0.7} roughness={0.22} />
    </mesh>
    {/* Glowing cyan/emerald EV canopy trim strip */}
    <mesh position={[0, 1.63, 1.28]}>
      <boxGeometry args={[4.35, 0.09, 0.1]} />
      <meshStandardMaterial
        color="#22d3ee"
        emissive="#06b6d4"
        emissiveIntensity={0.8 + glowIntensity}
      />
    </mesh>
    {/* 3 EV Charging Totems & 2 Parked Electric Cars */}
    {[-1.1, 0, 1.1].map((cx, i) => (
      <mesh key={i} position={[cx, 0.48, -0.75]}>
        <boxGeometry args={[0.24, 0.8, 0.22]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive="#10b981"
          emissiveIntensity={isNight ? 1.1 : 0.35}
        />
      </mesh>
    ))}
    {[-0.85, 0.85].map((cx, i) => (
      <group key={i} position={[cx, 0.28, 0.25]}>
        <mesh castShadow>
          <boxGeometry args={[0.68, 0.34, 1.35]} />
          <meshStandardMaterial color={i === 0 ? '#f8fafc' : '#38bdf8'} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.24, -0.05]}>
          <boxGeometry args={[0.58, 0.22, 0.72]} />
          <meshStandardMaterial color="#1e293b" roughness={0.2} />
        </mesh>
      </group>
    ))}
  </group>
);

/**
 * Reusable Electric BRT Station Halte with sleek arched solar canopy
 */
const BrtStation: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  glowIntensity: number;
}> = ({ position, rotationY = 0, glowIntensity }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Elevated boarding platform */}
    <mesh position={[0, 0.16, 0]} receiveShadow castShadow>
      <boxGeometry args={[5.4, 0.32, 1.35]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
    </mesh>
    {/* Translucent architectural glass shelter walls */}
    <mesh position={[0, 0.78, -0.45]}>
      <boxGeometry args={[4.4, 0.95, 0.1]} />
      <meshStandardMaterial color="#bae6fd" transparent opacity={0.55} roughness={0.15} />
    </mesh>
    {/* Sleek cantilevered white canopy roof */}
    <mesh position={[0, 1.48, 0]} castShadow>
      <boxGeometry args={[5.8, 0.16, 1.9]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.4} />
    </mesh>
    {/* Cyan glowing transit ribbon */}
    <mesh position={[0, 1.44, 0.94]}>
      <boxGeometry args={[5.6, 0.11, 0.08]} />
      <meshStandardMaterial
        color="#06b6d4"
        emissive="#22d3ee"
        emissiveIntensity={0.6 + glowIntensity * 1.1}
      />
    </mesh>
    {/* Solar panel strip on roof */}
    <mesh position={[0, 1.59, 0]}>
      <boxGeometry args={[4.6, 0.06, 1.25]} />
      <meshStandardMaterial color="#13336e" metalness={0.75} roughness={0.22} />
    </mesh>
  </group>
);

/**
 * Ship-to-Shore (STS) Electric Container Gantry Crane on the Harbor Quay
 */
const HarborCrane: React.FC<{
  position: [number, number, number];
  isNight: boolean;
}> = ({ position, isNight }) => {
  const trolleyRef = useRef<THREE.Group>(null);
  const phaseOffset = position[0] * 0.27;

  useFrame((state) => {
    if (trolleyRef.current) {
      trolleyRef.current.position.z = 1.6 + Math.sin(state.clock.elapsedTime * 0.55 + phaseOffset) * 2.1;
    }
  });

  return (
    <group position={position}>
      {/* Four portal legs */}
      {[
        [-0.95, -0.95],
        [0.95, -0.95],
        [-0.95, 0.95],
        [0.95, 0.95],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 2.9, lz]} castShadow>
          <boxGeometry args={[0.26, 5.8, 0.26]} />
          <meshStandardMaterial color="#0d9488" roughness={0.45} metalness={0.35} />
        </mesh>
      ))}
      {/* Portal crossbeams */}
      <mesh position={[0, 2.8, 0]} castShadow>
        <boxGeometry args={[2.1, 0.28, 2.1]} />
        <meshStandardMaterial color="#0f766e" roughness={0.5} />
      </mesh>
      {/* Upper A-frame apex */}
      <mesh position={[0, 6.9, 0]} castShadow>
        <boxGeometry args={[1.6, 2.2, 0.32]} />
        <meshStandardMaterial color="#0d9488" roughness={0.45} />
      </mesh>
      {/* Horizontal Boom extending over the harbor dock & cargo ship */}
      <mesh position={[0, 5.65, 1.9]} castShadow>
        <boxGeometry args={[0.75, 0.42, 9.6]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.45} metalness={0.3} />
      </mesh>
      {/* Tension cables from apex to boom tips */}
      <mesh position={[0, 6.85, 3.6]} rotation={[0.48, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 5.6, 6]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      <mesh position={[0, 6.85, -1.3]} rotation={[-0.65, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 3.5, 6]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      {/* Animated crane spreader trolley moving over docked ship */}
      <group ref={trolleyRef} position={[0, 5.25, 2.0]}>
        <mesh>
          <boxGeometry args={[0.9, 0.38, 1.1]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0, -1.1, 0]}>
          <boxGeometry args={[0.12, 2.0, 0.12]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0, -2.1, 0]}>
          <boxGeometry args={[0.95, 0.25, 1.8]} />
          <meshStandardMaterial color="#ea580c" />
        </mesh>
      </group>
      {/* Aviation warning beacon at crane peak */}
      <mesh position={[0, 8.15, 0]}>
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={isNight ? 2.8 : 0.35}
        />
      </mesh>
    </group>
  );
};

export const Districts: React.FC<DistrictsProps> = ({
  phase,
  lightingMode,
  onSelectDistrict,
}) => {
  const isNight = lightingMode === 'malam';
  const isDusk = lightingMode === 'senja';
  const windowEmissive = isNight ? 1.45 : isDusk ? 0.65 : 0.04;
  const glowIntensity = isNight ? 1.8 : isDusk ? 0.8 : 0.1;

  const clarifier1Ref = useRef<THREE.Mesh>(null);
  const clarifier2Ref = useRef<THREE.Mesh>(null);
  const clarifier3Ref = useRef<THREE.Mesh>(null);
  const commandBeaconRef = useRef<THREE.Mesh>(null);

  const treesTrunkRef = useRef<THREE.InstancedMesh>(null);
  const treesCrownRef = useRef<THREE.InstancedMesh>(null);
  const containersRef = useRef<THREE.InstancedMesh>(null);

  // Animate rotating wastewater clarifier bridges & Civic Command Center crown beacon
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (clarifier1Ref.current) clarifier1Ref.current.rotation.y = t * 0.35;
    if (clarifier2Ref.current) clarifier2Ref.current.rotation.y = -t * 0.28 + 1.2;
    if (clarifier3Ref.current) clarifier3Ref.current.rotation.y = t * 0.32 + 2.4;
    if (commandBeaconRef.current) {
      const mat = commandBeaconRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = (isNight ? 2.4 : isDusk ? 1.2 : 0.35) + Math.sin(t * 2.5) * 0.35;
    }
  });

  // 4 Distinct Eco-Klaster Residential Developments (36 eco-apartments total across Phases 2, 3, 4)
  const apartments: ApartmentSpec[] = useMemo(
    () => [
      // Klaster 1 (Barat Daya — Tahap 2: Hunian Tahap 1, walking distance to BRT & Water Square)
      { x: -39.5, z: 5.8, w: 3.6, h: 4.2, d: 2.3, accent: '#d97757', phase: 2 },
      { x: -34.2, z: 5.8, w: 3.4, h: 5.2, d: 2.3, accent: '#0d9488', phase: 2 },
      { x: -29.2, z: 5.8, w: 3.2, h: 4.5, d: 2.2, accent: '#d97757', phase: 2 },
      { x: -23.0, z: 5.8, w: 3.6, h: 5.6, d: 2.3, accent: '#10b981', phase: 2 },
      { x: -18.4, z: 5.8, w: 2.8, h: 4.8, d: 2.3, accent: '#0284c7', phase: 2 },
      { x: -39.5, z: 8.8, w: 3.6, h: 3.6, d: 2.0, accent: '#10b981', phase: 2 },
      { x: -33.8, z: 8.8, w: 3.8, h: 4.4, d: 2.0, accent: '#d97757', phase: 2 },
      { x: -23.0, z: 8.8, w: 3.5, h: 4.2, d: 2.0, accent: '#0d9488', phase: 2 },
      { x: -18.5, z: 8.8, w: 2.9, h: 3.8, d: 2.0, accent: '#d97757', phase: 2 },

      // Klaster 2 (Barat Tengah — Tahap 3: Hunian Tahap 2)
      { x: -39.8, z: -3.2, w: 3.4, h: 5.4, d: 2.5, accent: '#10b981', phase: 3 },
      { x: -34.0, z: -3.2, w: 3.8, h: 6.2, d: 2.5, accent: '#d97757', phase: 3 },
      { x: -39.8, z: -8.2, w: 3.5, h: 4.8, d: 2.8, accent: '#0d9488', phase: 3 },
      { x: -33.6, z: -8.2, w: 3.4, h: 5.5, d: 2.6, accent: '#0284c7', phase: 3 },
      { x: -39.8, z: -13.5, w: 3.6, h: 5.0, d: 2.6, accent: '#d97757', phase: 3 },
      { x: -33.6, z: -13.5, w: 3.8, h: 6.0, d: 2.6, accent: '#10b981', phase: 3 },
      { x: -36.8, z: -17.0, w: 5.2, h: 4.6, d: 2.1, accent: '#0d9488', phase: 3 },

      // Klaster 3 (Barat Dalam — Tahap 3: Hunian Tahap 3, adjacent to Commuter Hub & N-S BRT)
      { x: -23.8, z: -3.2, w: 3.4, h: 6.4, d: 2.5, accent: '#0284c7', phase: 3 },
      { x: -18.5, z: -3.2, w: 3.2, h: 5.8, d: 2.5, accent: '#10b981', phase: 3 },
      { x: -23.8, z: -8.4, w: 3.4, h: 5.2, d: 2.7, accent: '#d97757', phase: 3 },
      { x: -18.5, z: -8.4, w: 3.4, h: 6.6, d: 2.6, accent: '#0d9488', phase: 3 },
      { x: -23.8, z: -14.0, w: 3.5, h: 5.6, d: 2.6, accent: '#10b981', phase: 3 },
      { x: -18.5, z: -14.0, w: 3.2, h: 6.2, d: 2.6, accent: '#d97757', phase: 3 },

      // Klaster 4 (Timur Pesisir — Tahap 4: Hunian Tahap 4)
      { x: 15.6, z: 5.6, w: 3.1, h: 5.2, d: 2.3, accent: '#0d9488', phase: 4 },
      { x: 20.4, z: 5.6, w: 3.2, h: 4.6, d: 2.3, accent: '#d97757', phase: 4 },
      { x: 15.6, z: 8.8, w: 3.1, h: 4.0, d: 2.1, accent: '#10b981', phase: 4 },
      { x: 20.4, z: 8.8, w: 3.2, h: 4.4, d: 2.1, accent: '#0284c7', phase: 4 },
      { x: 15.6, z: -3.2, w: 3.2, h: 5.8, d: 2.5, accent: '#10b981', phase: 4 },
      { x: 20.4, z: -3.2, w: 3.2, h: 5.2, d: 2.5, accent: '#d97757', phase: 4 },
      { x: 15.6, z: -8.8, w: 3.2, h: 6.2, d: 2.6, accent: '#0284c7', phase: 4 },
      { x: 20.4, z: -8.8, w: 3.2, h: 5.4, d: 2.6, accent: '#0d9488', phase: 4 },
      { x: 15.6, z: -14.5, w: 3.3, h: 5.6, d: 2.6, accent: '#d97757', phase: 4 },
      { x: 20.4, z: -14.5, w: 3.2, h: 5.0, d: 2.6, accent: '#10b981', phase: 4 },
    ],
    []
  );

  // Urban canopy trees distributed across avenues, parks, Alun-Alun, and Landward Green Reserve
  const urbanTrees = useMemo(() => {
    const pts: { x: number; z: number; s: number }[] = [];
    // Trees flanking BRT E-W corridor (shaded pedestrian & cycle avenue)
    for (let x = -42; x <= 22; x += 4.2) {
      if (Math.abs(x + 13.5) < 2.8 || Math.abs(x - 11.5) < 2.5) continue;
      pts.push({ x, z: -0.65, s: 0.72 });
      pts.push({ x, z: 3.65, s: 0.72 });
    }
    // Alun-Alun Hijau Park trees around X [0, 9.5], Z [4.8, 10.0]
    [
      [0.2, 5.2], [2.4, 5.0], [5.8, 5.2], [8.5, 5.4],
      [0.4, 9.4], [3.0, 9.6], [6.4, 9.5], [8.8, 9.2],
      [1.2, 7.4], [7.8, 7.2],
    ].forEach(([x, z]) => pts.push({ x, z, s: 0.92 }));

    // Eco-Klaster courtyard trees
    [
      [-36.8, 7.3], [-31.5, 7.3], [-20.8, 7.3],
      [-36.8, -5.7], [-36.8, -10.8], [-21.1, -5.8], [-21.1, -11.2],
      [18.0, 7.2], [18.0, -5.8], [18.0, -11.5],
    ].forEach(([x, z]) => pts.push({ x, z, s: 0.85 }));

    // Northern Landward Green Reserve & Agrivoltaic Park (X [-11, 22], Z [-38.5, -25.5])
    for (let i = 0; i < 62; i++) {
      const rx = Math.sin(i * 45.7 + 1.3) * 43758.5;
      const rz = Math.sin(i * 93.1 + 7.9) * 43758.5;
      const nx = rx - Math.floor(rx);
      const nz = rz - Math.floor(rz);
      pts.push({
        x: -10.5 + nx * 32.0,
        z: -38.5 + nz * 12.2,
        s: 0.85 + (nx * 0.55),
      });
    }
    return pts;
  }, []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const c1 = new THREE.Color('#2f8f5b');
    const c2 = new THREE.Color('#43a86b');
    const c3 = new THREE.Color('#247850');
    const colors = [c1, c2, c3];

    urbanTrees.forEach((t, i) => {
      dummy.position.set(t.x, 0.64 + 0.42 * t.s, t.z);
      dummy.scale.set(t.s, t.s, t.s);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.updateMatrix();
      treesTrunkRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, 0.64 + 1.25 * t.s, t.z);
      dummy.scale.set(t.s * 0.95, t.s * 1.05, t.s * 0.95);
      dummy.updateMatrix();
      treesCrownRef.current?.setMatrixAt(i, dummy.matrix);
      treesCrownRef.current?.setColorAt(i, colors[i % 3]);
    });
    if (treesTrunkRef.current) treesTrunkRef.current.instanceMatrix.needsUpdate = true;
    if (treesCrownRef.current) {
      treesCrownRef.current.instanceMatrix.needsUpdate = true;
      if (treesCrownRef.current.instanceColor)
        treesCrownRef.current.instanceColor.needsUpdate = true;
    }
  }, [urbanTrees, phase]);

  // Harbor Container Yard Stacks (InstancedMesh on elevated quay Y = 2.20)
  const containerSpecs = useMemo(() => {
    const list: { x: number; y: number; z: number; color: string }[] = [];
    const palette = ['#0284c7', '#0d9488', '#d97706', '#334155', '#059669', '#dc2626'];
    let idx = 0;
    // 2 yard blocks of neat shipping containers
    const blocks = [
      { startX: 27.6, startZ: 3.0, cols: 4, rows: 3 },
      { startX: 37.2, startZ: 3.0, cols: 4, rows: 3 },
    ];
    blocks.forEach((b) => {
      for (let c = 0; c < b.cols; c++) {
        for (let r = 0; r < b.rows; r++) {
          const stackHeight = 1 + ((c + r) % 3);
          for (let s = 0; s < stackHeight; s++) {
            list.push({
              x: b.startX + c * 1.95,
              y: 2.2 + 0.34 + s * 0.68,
              z: b.startZ + r * 1.65,
              color: palette[idx % palette.length],
            });
            idx++;
          }
        }
      }
    });
    return list;
  }, []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    containerSpecs.forEach((c, i) => {
      dummy.position.set(c.x, c.y, c.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      containersRef.current?.setMatrixAt(i, dummy.matrix);
      color.set(c.color);
      containersRef.current?.setColorAt(i, color);
    });
    if (containersRef.current) {
      containersRef.current.instanceMatrix.needsUpdate = true;
      if (containersRef.current.instanceColor)
        containersRef.current.instanceColor.needsUpdate = true;
    }
  }, [containerSpecs, phase]);

  return (
    <group name="city-districts-root">
      {/* ================================================================
          URBAN CANOPY TREES (InstancedMesh across parks & avenues)
      ================================================================= */}
      <PhaseGroup active={phase >= 2}>
        <instancedMesh
          ref={treesTrunkRef}
          args={[undefined, undefined, urbanTrees.length]}
          frustumCulled={false}
          castShadow
        >
          <cylinderGeometry args={[0.1, 0.14, 0.85, 6]} />
          <meshStandardMaterial color="#6b4f3a" roughness={0.9} />
        </instancedMesh>
        <instancedMesh
          ref={treesCrownRef}
          args={[undefined, undefined, urbanTrees.length]}
          frustumCulled={false}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[0.68, 0]} />
          <meshStandardMaterial roughness={0.84} />
        </instancedMesh>
      </PhaseGroup>

      {/* ================================================================
          ZONE 2: HUNIAN ECO-KLASTER (±800 Ha — 4 TOD Clusters)
      ================================================================= */}
      <group
        name="district-eco-residential"
        onClick={(e) => {
          e.stopPropagation();
          onSelectDistrict('eco-residential');
        }}
      >
        {/* Tahap 2: Klaster 1 (Barat Daya) */}
        <PhaseGroup active={phase >= 2}>
          {apartments
            .filter((a) => a.phase === 2)
            .map((spec, idx) => (
              <EcoApartment
                key={`p2-${idx}`}
                spec={spec}
                windowEmissive={windowEmissive}
                isNight={isNight}
              />
            ))}
        </PhaseGroup>

        {/* Tahap 3: Klaster 2 & Klaster 3 */}
        <PhaseGroup active={phase >= 3}>
          {apartments
            .filter((a) => a.phase === 3)
            .map((spec, idx) => (
              <EcoApartment
                key={`p3-${idx}`}
                spec={spec}
                windowEmissive={windowEmissive}
                isNight={isNight}
              />
            ))}
        </PhaseGroup>

        {/* Tahap 4: Klaster 4 (Timur Pesisir) */}
        <PhaseGroup active={phase >= 4}>
          {apartments
            .filter((a) => a.phase === 4)
            .map((spec, idx) => (
              <EcoApartment
                key={`p4-${idx}`}
                spec={spec}
                windowEmissive={windowEmissive}
                isNight={isNight}
              />
            ))}
        </PhaseGroup>
      </group>

      {/* ================================================================
          ZONE 3: TRANSIT CORE (±300 Ha — BRT, Commuter Rail, Cycle & SPKLU)
      ================================================================= */}
      <group
        name="district-transit-core"
        onClick={(e) => {
          e.stopPropagation();
          onSelectDistrict('transit-core');
        }}
      >
        {/* Tahap 2: Core Dedicated Electric BRT Corridor & Initial Stations */}
        <PhaseGroup active={phase >= 2}>
          {/* Dedicated Turquoise BRT Lane Stripes along E-W Spine (Z=1.5) */}
          <mesh position={[-3.5, 0.67, 1.5]} receiveShadow>
            <boxGeometry args={[82, 0.03, 1.55]} />
            <meshStandardMaterial
              color="#0e7490"
              emissive="#06b6d4"
              emissiveIntensity={isNight ? 0.55 : isDusk ? 0.25 : 0.03}
              roughness={0.65}
            />
          </mesh>
          {/* Dedicated Terracotta Bicycle Lane flanking BRT E-W Spine */}
          <mesh position={[-3.5, 0.67, 2.72]} receiveShadow>
            <boxGeometry args={[82, 0.03, 0.58]} />
            <meshStandardMaterial color="#c85a47" roughness={0.78} />
          </mesh>
          {/* Dedicated BRT N-S Spine (X=-13.5) */}
          <mesh position={[-13.5, 0.67, -6.5]} receiveShadow>
            <boxGeometry args={[1.45, 0.03, 42]} />
            <meshStandardMaterial
              color="#0e7490"
              emissive="#06b6d4"
              emissiveIntensity={isNight ? 0.55 : isDusk ? 0.25 : 0.03}
              roughness={0.65}
            />
          </mesh>
          {/* Initial 2 BRT Halte Stations */}
          <BrtStation position={[-28, 0.66, 1.5]} glowIntensity={glowIntensity} />
          <BrtStation position={[-1.5, 0.66, 1.5]} glowIntensity={glowIntensity} />
        </PhaseGroup>

        {/* Tahap 3: Full BRT Expansion, Commuter Line Viaduct Surabaya-Gresik, Integrated Station & SPKLU */}
        <PhaseGroup active={phase >= 3}>
          <BrtStation position={[18.5, 0.66, 1.5]} glowIntensity={glowIntensity} />
          <BrtStation
            position={[-13.5, 0.66, -11.5]}
            rotationY={Math.PI / 2}
            glowIntensity={glowIntensity}
          />

          {/* Elevated Commuter Line Twin-Track Concrete Viaduct (Z = -21.5) */}
          <group name="commuter-viaduct" position={[0, 0, -21.5]}>
            {/* Elevated viaduct deck spanning full city width */}
            <mesh position={[0, 3.05, 0]} castShadow receiveShadow>
              <boxGeometry args={[104, 0.55, 2.5]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.72} />
            </mesh>
            {/* Parapet side acoustic barriers */}
            <mesh position={[0, 3.45, 1.15]}>
              <boxGeometry args={[104, 0.35, 0.16]} />
              <meshStandardMaterial color="#94a3b8" />
            </mesh>
            <mesh position={[0, 3.45, -1.15]}>
              <boxGeometry args={[104, 0.35, 0.16]} />
              <meshStandardMaterial color="#94a3b8" />
            </mesh>
            {/* Twin steel rail tracks */}
            {[-0.55, 0.55].map((rz, idx) => (
              <mesh key={idx} position={[0, 3.36, rz]}>
                <boxGeometry args={[104, 0.08, 0.18]} />
                <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
              </mesh>
            ))}
            {/* Sculpted concrete support piers every 10 units */}
            {Array.from({ length: 11 }).map((_, idx) => {
              const px = -48 + idx * 9.6;
              return (
                <group key={idx} position={[px, 1.7, 0]}>
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[0.9, 2.35, 1.4]} />
                    <meshStandardMaterial color="#94a3b8" roughness={0.8} />
                  </mesh>
                  {/* Overhead catenary portal mast */}
                  <mesh position={[0, 2.65, 1.12]}>
                    <boxGeometry args={[0.14, 2.1, 0.14]} />
                    <meshStandardMaterial color="#64748b" metalness={0.6} />
                  </mesh>
                  <mesh position={[0, 2.65, -1.12]}>
                    <boxGeometry args={[0.14, 2.1, 0.14]} />
                    <meshStandardMaterial color="#64748b" metalness={0.6} />
                  </mesh>
                  <mesh position={[0, 3.65, 0]}>
                    <boxGeometry args={[0.12, 0.12, 2.4]} />
                    <meshStandardMaterial color="#64748b" metalness={0.6} />
                  </mesh>
                </group>
              );
            })}

            {/* Stasiun Komuter Terpadu Surabaya-Gresik (Interchange at X = -13.5) */}
            <group position={[-13.5, 0.65, 0]}>
              {/* Concourse hall below viaduct */}
              <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
                <boxGeometry args={[11.5, 2.2, 4.4]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
              </mesh>
              <mesh position={[0, 1.15, 2.22]}>
                <boxGeometry args={[9.5, 1.4, 0.1]} />
                <meshStandardMaterial
                  color="#7dd3fc"
                  emissive="#38bdf8"
                  emissiveIntensity={windowEmissive}
                />
              </mesh>
              {/* Iconic sweeping white roof vault arching over the elevated tracks */}
              <mesh position={[0, 4.75, 0]} castShadow>
                <boxGeometry args={[13.2, 0.32, 5.2]} />
                <meshStandardMaterial color="#ffffff" roughness={0.35} />
              </mesh>
              <mesh position={[0, 4.96, 0]}>
                <boxGeometry args={[11.2, 0.1, 3.6]} />
                <meshStandardMaterial color="#0f2c63" metalness={0.75} roughness={0.2} />
              </mesh>
              {/* Glowing emerald transit crown strip */}
              <mesh position={[0, 4.65, 2.62]}>
                <boxGeometry args={[12.8, 0.16, 0.1]} />
                <meshStandardMaterial
                  color="#10b981"
                  emissive="#10b981"
                  emissiveIntensity={0.65 + glowIntensity}
                />
              </mesh>
            </group>
          </group>

          {/* 3 SPKLU (EV Charging Hubs with Solar Canopies) */}
          <SpkluHub
            position={[-26.0, 0.65, -0.3]}
            glowIntensity={glowIntensity}
            isNight={isNight}
          />
          <SpkluHub
            position={[9.2, 0.65, 4.6]}
            rotationY={Math.PI}
            glowIntensity={glowIntensity}
            isNight={isNight}
          />
          <SpkluHub
            position={[22.8, 0.65, -18.2]}
            rotationY={Math.PI / 2}
            glowIntensity={glowIntensity}
            isNight={isNight}
          />
        </PhaseGroup>
      </group>

      {/* ================================================================
          ZONE 4: CIRCULAR & ENERGY HUB (±250 Ha — Northwest Edge)
      ================================================================= */}
      <group
        name="district-circular-hub"
        onClick={(e) => {
          e.stopPropagation();
          onSelectDistrict('circular-hub');
        }}
      >
        {/* Tahap 2: Initial 2 Biogas Domes, MRF Sorting Hall, Initial BESS */}
        <PhaseGroup active={phase >= 2}>
          {/* 2 Iconic Green Dome Biogas Digesters (Pair 1) */}
          {[
            [-40.2, -35.2],
            [-35.0, -35.2],
          ].map(([bx, bz], i) => (
            <group key={`bio-p2-${i}`} position={[bx, 0.65, bz]}>
              {/* Concrete cylindrical digester base */}
              <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[2.1, 2.2, 2.0, 20]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.65} />
              </mesh>
              {/* Iconic green biogas dome */}
              <mesh position={[0, 2.0, 0]} castShadow>
                <sphereGeometry args={[2.08, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial
                  color="#16a34a"
                  roughness={0.42}
                  metalness={0.15}
                  emissive="#22c55e"
                  emissiveIntensity={isNight ? 0.32 : 0.04}
                />
              </mesh>
              {/* Top pressure valve ring */}
              <mesh position={[0, 4.1, 0]}>
                <cylinderGeometry args={[0.32, 0.38, 0.25, 12]} />
                <meshStandardMaterial color="#334155" metalness={0.6} />
              </mesh>
            </group>
          ))}

          {/* Material Recovery Facility (MRF) Sawtooth-Roof Sorting Hall */}
          <group position={[-27.0, 0.65, -34.2]}>
            <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[8.8, 3.0, 5.2]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
            </mesh>
            {/* Sawtooth skylight roof bays */}
            {[-2.8, 0, 2.8].map((rx, i) => (
              <mesh key={i} position={[rx, 3.35, 0]} rotation={[0, 0, -0.26]} castShadow>
                <boxGeometry args={[2.7, 0.55, 5.1]} />
                <meshStandardMaterial color="#84cc16" roughness={0.5} />
              </mesh>
            ))}
            {/* Glowing sorting bay clerestory strip */}
            <mesh position={[0, 2.1, 2.64]}>
              <boxGeometry args={[7.8, 0.55, 0.08]} />
              <meshStandardMaterial
                color="#bef264"
                emissive="#84cc16"
                emissiveIntensity={windowEmissive * 0.9}
              />
            </mesh>
            {/* Enclosed circular conveyor bridge linking MRF to Biogas Digesters */}
            <mesh position={[-6.2, 2.2, -0.5]} castShadow>
              <boxGeometry args={[4.8, 0.72, 0.85]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.5} />
            </mesh>
          </group>

          {/* Initial BESS Modular Battery Rows (East Side of Circular Hub) */}
          <group position={[-18.2, 0.65, -34.5]}>
            {[0, 1, 2].map((row) => (
              <group key={row} position={[0, 0, row * 1.85]}>
                <mesh position={[-1.4, 0.65, 0]} castShadow receiveShadow>
                  <boxGeometry args={[2.3, 1.3, 1.1]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.45} />
                </mesh>
                <mesh position={[1.4, 0.65, 0]} castShadow receiveShadow>
                  <boxGeometry args={[2.3, 1.3, 1.1]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.45} />
                </mesh>
                {/* Glowing teal BESS charge status LED strip */}
                <mesh position={[-1.4, 1.12, 0.57]}>
                  <boxGeometry args={[1.9, 0.14, 0.06]} />
                  <meshStandardMaterial
                    color="#14b8a6"
                    emissive="#2dd4bf"
                    emissiveIntensity={0.8 + glowIntensity}
                  />
                </mesh>
                <mesh position={[1.4, 1.12, 0.57]}>
                  <boxGeometry args={[1.9, 0.14, 0.06]} />
                  <meshStandardMaterial
                    color="#14b8a6"
                    emissive="#2dd4bf"
                    emissiveIntensity={0.8 + glowIntensity}
                  />
                </mesh>
              </group>
            ))}
          </group>
        </PhaseGroup>

        {/* Tahap 3: Full Circular Expansion — 2 More Biogas Domes, 3 IPAL Wastewater Clarifiers, Full ±500 MWh BESS & Smart Substation */}
        <PhaseGroup active={phase >= 3}>
          {[
            [-40.2, -29.2],
            [-35.0, -29.2],
          ].map(([bx, bz], i) => (
            <group key={`bio-p3-${i}`} position={[bx, 0.65, bz]}>
              <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[2.1, 2.2, 2.0, 20]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.65} />
              </mesh>
              <mesh position={[0, 2.0, 0]} castShadow>
                <sphereGeometry args={[2.08, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial
                  color="#15803d"
                  roughness={0.42}
                  metalness={0.15}
                  emissive="#22c55e"
                  emissiveIntensity={isNight ? 0.32 : 0.04}
                />
              </mesh>
            </group>
          ))}

          {/* 3 Circular Wastewater Recycling Clarifier Basins (IPAL Terpadu) */}
          {[
            { pos: [-30.0, -27.8] as [number, number], ref: clarifier1Ref },
            { pos: [-26.2, -27.8] as [number, number], ref: clarifier2Ref },
            { pos: [-22.4, -27.8] as [number, number], ref: clarifier3Ref },
          ].map((tank, i) => (
            <group key={`ipal-${i}`} position={[tank.pos[0], 0.65, tank.pos[1]]}>
              <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[1.65, 1.72, 0.9, 20]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
              </mesh>
              {/* Treated shimmering turquoise water */}
              <mesh position={[0, 0.88, 0]}>
                <cylinderGeometry args={[1.46, 1.46, 0.1, 20]} />
                <meshStandardMaterial color="#06b6d4" roughness={0.15} metalness={0.25} />
              </mesh>
              {/* Rotating scraper bridge arm */}
              <mesh ref={tank.ref} position={[0, 1.0, 0]} castShadow>
                <boxGeometry args={[2.9, 0.14, 0.24]} />
                <meshStandardMaterial color="#475569" metalness={0.5} />
              </mesh>
            </group>
          ))}

          {/* BESS Full 500 MWh Expansion + Smart Grid Substation Nexus */}
          <group position={[-18.2, 0.65, -28.0]}>
            {[0, 1].map((row) => (
              <group key={row} position={[0, 0, row * 1.85]}>
                <mesh position={[-1.4, 0.65, 0]} castShadow>
                  <boxGeometry args={[2.3, 1.3, 1.1]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.45} />
                </mesh>
                <mesh position={[1.4, 0.65, 0]} castShadow>
                  <boxGeometry args={[2.3, 1.3, 1.1]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.45} />
                </mesh>
                <mesh position={[-1.4, 1.12, 0.57]}>
                  <boxGeometry args={[1.9, 0.14, 0.06]} />
                  <meshStandardMaterial
                    color="#14b8a6"
                    emissive="#2dd4bf"
                    emissiveIntensity={0.8 + glowIntensity}
                  />
                </mesh>
                <mesh position={[1.4, 1.12, 0.57]}>
                  <boxGeometry args={[1.9, 0.14, 0.06]} />
                  <meshStandardMaterial
                    color="#14b8a6"
                    emissive="#2dd4bf"
                    emissiveIntensity={0.8 + glowIntensity}
                  />
                </mesh>
              </group>
            ))}
            {/* Smart Grid Substation Nexus Tower */}
            <mesh position={[0, 2.2, -2.5]} castShadow>
              <cylinderGeometry args={[0.25, 0.55, 4.4, 6]} />
              <meshStandardMaterial color="#64748b" metalness={0.6} />
            </mesh>
            <mesh position={[0, 4.45, -2.5]}>
              <sphereGeometry args={[0.38, 12, 12]} />
              <meshStandardMaterial
                color="#22d3ee"
                emissive="#06b6d4"
                emissiveIntensity={1.0 + glowIntensity}
              />
            </mesh>
          </group>
        </PhaseGroup>
      </group>

      {/* ================================================================
          ZONE 5: INDUSTRI HIJAU & TECH PARK + PELABUHAN HIJAU (±350 Ha)
      ================================================================= */}
      <group
        name="district-green-industry"
        onClick={(e) => {
          e.stopPropagation();
          onSelectDistrict('green-industry');
        }}
      >
        {/* Tahap 3: Clean Green Industrial Halls & Tech Park Pavilions */}
        <PhaseGroup active={phase >= 3}>
          {/* Tech Park Innovation Towers & R&D Hub (Z [-17, -4]) */}
          <group position={[34.5, 0.68, -9.5]}>
            {/* Sculptural stepped glass-and-white Tech Park headquarters */}
            <mesh position={[-3.2, 2.8, 0]} castShadow receiveShadow>
              <boxGeometry args={[5.6, 5.6, 4.6]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
            <mesh position={[-3.2, 2.8, 0]}>
              <boxGeometry args={[5.72, 4.2, 3.8]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#0284c7"
                emissiveIntensity={windowEmissive * 0.85}
                roughness={0.2}
                metalness={0.45}
              />
            </mesh>
            {/* Amber innovation accent fin */}
            <mesh position={[-0.2, 3.2, 0]} castShadow>
              <boxGeometry args={[0.35, 6.4, 4.8]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.45} />
            </mesh>
            {/* Connected R&D Lab Wing */}
            <mesh position={[4.0, 1.9, -0.5]} castShadow receiveShadow>
              <boxGeometry args={[6.8, 3.8, 5.4]} />
              <meshStandardMaterial color="#eef2f6" roughness={0.55} />
            </mesh>
            {/* Rooftop Solar Arrays on R&D Wing */}
            <mesh position={[4.0, 3.92, -0.5]} rotation={[-0.18, 0, 0]}>
              <boxGeometry args={[5.4, 0.1, 4.0]} />
              <meshStandardMaterial color="#102e66" metalness={0.75} roughness={0.22} />
            </mesh>
          </group>

          {/* Clean Green Industrial Manufacturing Halls (Z [-35, -24]) */}
          {[
            { x: 31.2, z: -29.5, w: 7.4, d: 6.2 },
            { x: 40.4, z: -29.5, w: 7.2, d: 6.2 },
            { x: 35.8, z: -36.5, w: 12.6, d: 4.8 },
          ].map((hall, idx) => (
            <group key={`ind-${idx}`} position={[hall.x, 0.68, hall.z]}>
              <mesh position={[0, 1.75, 0]} castShadow receiveShadow>
                <boxGeometry args={[hall.w, 3.5, hall.d]} />
                <meshStandardMaterial color="#eef2f6" roughness={0.62} />
              </mesh>
              {/* Daylight green stripe & rooftop PV panels */}
              <mesh position={[0, 2.75, hall.d / 2 + 0.05]}>
                <boxGeometry args={[hall.w * 0.86, 0.45, 0.08]} />
                <meshStandardMaterial
                  color="#fbbf24"
                  emissive="#f59e0b"
                  emissiveIntensity={windowEmissive * 0.8}
                />
              </mesh>
              <mesh position={[0, 3.65, 0]} rotation={[-0.16, 0, 0]}>
                <boxGeometry args={[hall.w * 0.82, 0.1, hall.d * 0.72]} />
                <meshStandardMaterial color="#12316b" metalness={0.72} roughness={0.22} />
              </mesh>
            </group>
          ))}
        </PhaseGroup>

        {/* Tahap 4: Compact Coastal Green Harbor (Pelabuhan Hijau — Quay Y = 2.20) */}
        <PhaseGroup active={phase >= 4}>
          {/* 3 Ship-to-Shore Electric Container Cranes */}
          <HarborCrane position={[29.5, 2.2, 12.4]} isNight={isNight} />
          <HarborCrane position={[35.8, 2.2, 12.4]} isNight={isNight} />
          <HarborCrane position={[42.1, 2.2, 12.4]} isNight={isNight} />

          {/* Stacked Shipping Containers (InstancedMesh) */}
          <instancedMesh
            ref={containersRef}
            args={[undefined, undefined, containerSpecs.length]}
            frustumCulled={false}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1.65, 0.64, 0.82]} />
            <meshStandardMaterial roughness={0.55} />
          </instancedMesh>

          {/* Harbor Operations & Shore Power Control Tower */}
          <group position={[35.8, 2.2, 8.8]}>
            <mesh position={[0, 1.5, 0]} castShadow>
              <boxGeometry args={[3.4, 3.0, 2.2]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
            <mesh position={[0, 2.55, 0]}>
              <boxGeometry args={[3.6, 0.75, 2.4]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#0ea5e9"
                emissiveIntensity={windowEmissive}
              />
            </mesh>
          </group>
        </PhaseGroup>
      </group>

      {/* ================================================================
          ZONE 6: CIVIC & KNOWLEDGE HUB (±200 Ha — Integrated Urban Core)
      ================================================================= */}
      <group
        name="district-civic-hub"
        onClick={(e) => {
          e.stopPropagation();
          onSelectDistrict('civic-hub');
        }}
      >
        <PhaseGroup active={phase >= 3}>
          {/* 1. ICONIC SMART CITY COMMAND CENTER (Centerpiece Landmark at X=0.8, Z=-4.6) */}
          <group position={[0.8, 0.65, -4.6]}>
            {/* Stepped civic marble plinth */}
            <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[4.4, 4.8, 0.7, 24]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
            </mesh>
            {/* Sculptural glazed circular atrium base */}
            <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[3.1, 3.4, 3.5, 24]} />
              <meshStandardMaterial
                color="#7dd3fc"
                emissive="#38bdf8"
                emissiveIntensity={windowEmissive * 0.85}
                roughness={0.18}
                metalness={0.4}
              />
            </mesh>
            {/* Iconic cantilevered architectural ribs & upper Digital Twin command drum */}
            <mesh position={[0, 4.35, 0]} castShadow>
              <cylinderGeometry args={[3.65, 3.3, 0.55, 24]} />
              <meshStandardMaterial color="#ffffff" roughness={0.35} />
            </mesh>
            <mesh position={[0, 6.2, 0]} castShadow>
              <cylinderGeometry args={[2.1, 2.6, 3.4, 24]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.45} />
            </mesh>
            {/* Upper panoramic glass observation band */}
            <mesh position={[0, 6.6, 0]}>
              <cylinderGeometry args={[2.32, 2.38, 1.35, 24]} />
              <meshStandardMaterial
                color="#6366f1"
                emissive="#818cf8"
                emissiveIntensity={0.4 + windowEmissive * 0.9}
                roughness={0.15}
                metalness={0.5}
              />
            </mesh>
            {/* Glowing Crown Digital Twin Beacon Ring */}
            <mesh ref={commandBeaconRef} position={[0, 8.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.65, 0.14, 12, 32]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#22d3ee"
                emissiveIntensity={1.2}
              />
            </mesh>
            {/* Communications spire */}
            <mesh position={[0, 9.2, 0]}>
              <cylinderGeometry args={[0.06, 0.14, 2.2, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.7} />
            </mesh>
          </group>

          {/* 2. RUMAH SAKIT CERDAS (Smart Hospital at X=-5.6, Z=-13.8) */}
          <group position={[-5.6, 0.65, -13.8]}>
            {/* Main white terraced hospital podium */}
            <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
              <boxGeometry args={[7.2, 3.2, 5.2]} />
              <meshStandardMaterial color="#ffffff" roughness={0.5} />
            </mesh>
            {/* Upper inpatient ward wing */}
            <mesh position={[-0.8, 4.3, -0.5]} castShadow receiveShadow>
              <boxGeometry args={[5.2, 2.6, 3.4]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
            {/* Hospital warm window strips */}
            <mesh position={[-0.8, 4.3, -0.5]}>
              <boxGeometry args={[5.3, 1.5, 2.8]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#fef08a"
                emissiveIntensity={windowEmissive * 0.9}
                roughness={0.2}
              />
            </mesh>
            {/* Green healing terrace roof garden */}
            <mesh position={[2.4, 3.26, 0.6]}>
              <boxGeometry args={[2.0, 0.14, 3.4]} />
              <meshStandardMaterial color="#34d399" roughness={0.85} />
            </mesh>
            {/* Iconic Emerald/Red Medical Cross Emblem on Facade */}
            <mesh position={[2.2, 2.1, 2.66]}>
              <boxGeometry args={[1.1, 0.34, 0.1]} />
              <meshStandardMaterial
                color="#ef4444"
                emissive="#ef4444"
                emissiveIntensity={isNight ? 1.5 : 0.2}
              />
            </mesh>
            <mesh position={[2.2, 2.1, 2.66]}>
              <boxGeometry args={[0.34, 1.1, 0.1]} />
              <meshStandardMaterial
                color="#ef4444"
                emissive="#ef4444"
                emissiveIntensity={isNight ? 1.5 : 0.2}
              />
            </mesh>
            {/* Rooftop Emergency Helipad */}
            <mesh position={[-0.8, 5.66, -0.5]}>
              <cylinderGeometry args={[1.35, 1.35, 0.12, 20]} />
              <meshStandardMaterial color="#334155" roughness={0.7} />
            </mesh>
            <mesh position={[-0.8, 5.74, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.05, 1.22, 24]} />
              <meshBasicMaterial color="#facc15" />
            </mesh>
          </group>

          {/* 3. KAMPUS RISET & EDUKASI (Research & Education Campus at X=5.6, Z=-13.8) */}
          <group position={[5.6, 0.65, -13.8]}>
            {/* West Academic Pavilion */}
            <mesh position={[-2.2, 2.1, 0.4]} castShadow receiveShadow>
              <boxGeometry args={[3.4, 4.2, 5.6]} />
              <meshStandardMaterial color="#f4f3ef" roughness={0.6} />
            </mesh>
            {/* East Maritime Research Lab Pavilion */}
            <mesh position={[2.4, 1.8, -0.4]} castShadow receiveShadow>
              <boxGeometry args={[3.4, 3.6, 5.6]} />
              <meshStandardMaterial color="#f4f3ef" roughness={0.6} />
            </mesh>
            {/* Elevated Glass Skybridge uniting both campus wings */}
            <mesh position={[0.1, 2.8, 0]} castShadow>
              <boxGeometry args={[2.6, 1.1, 1.6]} />
              <meshStandardMaterial
                color="#a5b4fc"
                emissive="#818cf8"
                emissiveIntensity={windowEmissive}
                roughness={0.2}
              />
            </mesh>
            {/* Campus terracotta & indigo roof canopies with PV */}
            <mesh position={[-2.2, 4.3, 0.4]}>
              <boxGeometry args={[3.6, 0.18, 5.8]} />
              <meshStandardMaterial color="#4f46e5" roughness={0.45} />
            </mesh>
            <mesh position={[2.4, 3.7, -0.4]}>
              <boxGeometry args={[3.6, 0.18, 5.8]} />
              <meshStandardMaterial color="#10b981" roughness={0.45} />
            </mesh>
          </group>

          {/* 4. ALUN-ALUN HIJAU (Central Public Green Plaza adjacent to Water Square) */}
          <group position={[3.8, 0.65, 7.3]}>
            {/* Lush manicured green lawn */}
            <mesh position={[0, 0.03, 0]} receiveShadow>
              <boxGeometry args={[9.4, 0.08, 5.2]} />
              <meshStandardMaterial color="#68b070" roughness={0.9} />
            </mesh>
            {/* Diagonal stone walking pathways */}
            <mesh position={[0, 0.08, 0]} receiveShadow>
              <boxGeometry args={[9.2, 0.05, 0.85]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
            </mesh>
            {/* Central Sculptural Civic Reflecting Fountain */}
            <mesh position={[0, 0.18, 0]} castShadow>
              <cylinderGeometry args={[1.45, 1.55, 0.25, 24]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <cylinderGeometry args={[1.25, 1.25, 0.12, 24]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#0ea5e9"
                emissiveIntensity={isNight ? 0.9 : 0.1}
                roughness={0.15}
              />
            </mesh>
            {/* Sculptural curved solar shade pavilion */}
            <mesh position={[-2.8, 1.05, -1.3]} castShadow>
              <boxGeometry args={[2.2, 0.12, 1.5]} />
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>
          </group>
        </PhaseGroup>
      </group>
    </group>
  );
};
