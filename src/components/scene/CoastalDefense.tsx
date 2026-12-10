import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DistrictId, LightingMode, PhaseNumber } from '../../data/cityData';
import { PhaseGroup } from './PhaseGroup';

interface CoastalDefenseProps {
  floodLevel: number;
  phase: PhaseNumber;
  lightingMode: LightingMode;
  onSelectDistrict: (id: DistrictId) => void;
}

// Deterministic pseudo-random helper so mangrove placement is stable across renders
function seededRandom(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export const CoastalDefense: React.FC<CoastalDefenseProps> = ({
  floodLevel,
  phase,
  lightingMode,
  onSelectDistrict,
}) => {
  const mangroveTrunksRef = useRef<THREE.InstancedMesh>(null);
  const mangroveCrownsLowRef = useRef<THREE.InstancedMesh>(null);
  const mangroveCrownsHighRef = useRef<THREE.InstancedMesh>(null);

  const solarPhase2Ref = useRef<THREE.InstancedMesh>(null);
  const solarPhase4Ref = useRef<THREE.InstancedMesh>(null);
  const solarFloatRef = useRef<THREE.Group>(null);

  const westPolderWaterRef = useRef<THREE.Mesh>(null);
  const eastPolderWaterRef = useRef<THREE.Mesh>(null);
  const waterSquareWaterRef = useRef<THREE.Mesh>(null);

  const pumpBeacon1Ref = useRef<THREE.Mesh>(null);
  const pumpBeacon2Ref = useRef<THREE.Mesh>(null);
  const pumpSpray1Ref = useRef<THREE.Mesh>(null);
  const pumpSpray2Ref = useRef<THREE.Mesh>(null);

  const smoothFloodRef = useRef(floodLevel);

  const isNight = lightingMode === 'malam';
  const isDusk = lightingMode === 'senja';
  const lampIntensity = isNight ? 2.6 : isDusk ? 1.3 : 0.1;

  // Generate 280 dense stylized mangrove tree positions along Z [19.4, 26.2], X [-45.5, 22.8]
  const mangroves = useMemo(() => {
    const items: { x: number; y: number; z: number; scale: number; rot: number; colorIdx: number }[] = [];
    for (let i = 0; i < 290; i++) {
      const r1 = seededRandom(i + 11);
      const r2 = seededRandom(i + 503);
      const r3 = seededRandom(i + 1019);
      const r4 = seededRandom(i + 2027);
      const x = -45.5 + r1 * 68.5;
      // Leave a narrow eco-boardwalk / viewing gap around X in [4, 7.5]
      if (x > 4.2 && x < 7.6 && r2 > 0.35) continue;
      const z = 19.3 + r2 * 6.8;
      // Match sloping mudflat elevation
      const y = 0.18 - ((z - 19.3) / 6.8) * 0.55;
      const scale = 0.65 + r3 * 0.72;
      items.push({
        x,
        y,
        z,
        scale,
        rot: r4 * Math.PI * 2,
        colorIdx: Math.floor(r3 * 3),
      });
    }
    return items;
  }, []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const c1 = new THREE.Color('#1d6f52');
    const c2 = new THREE.Color('#278762');
    const c3 = new THREE.Color('#185b48');
    const palette = [c1, c2, c3];

    mangroves.forEach((m, i) => {
      // Prop-root / trunk cone
      dummy.position.set(m.x, m.y + 0.45 * m.scale, m.z);
      dummy.rotation.set(0, m.rot, 0);
      dummy.scale.set(m.scale, m.scale, m.scale);
      dummy.updateMatrix();
      mangroveTrunksRef.current?.setMatrixAt(i, dummy.matrix);

      // Lower lush canopy cluster
      dummy.position.set(m.x, m.y + 1.15 * m.scale, m.z);
      dummy.scale.set(1.15 * m.scale, 0.72 * m.scale, 1.15 * m.scale);
      dummy.updateMatrix();
      mangroveCrownsLowRef.current?.setMatrixAt(i, dummy.matrix);
      mangroveCrownsLowRef.current?.setColorAt(i, palette[m.colorIdx]);

      // Upper canopy crown offset slightly for organic richness
      dummy.position.set(
        m.x + Math.cos(m.rot) * 0.25 * m.scale,
        m.y + 1.62 * m.scale,
        m.z + Math.sin(m.rot) * 0.25 * m.scale
      );
      dummy.scale.set(0.82 * m.scale, 0.62 * m.scale, 0.82 * m.scale);
      dummy.updateMatrix();
      mangroveCrownsHighRef.current?.setMatrixAt(i, dummy.matrix);
      mangroveCrownsHighRef.current?.setColorAt(i, palette[(m.colorIdx + 1) % 3]);
    });

    if (mangroveTrunksRef.current) mangroveTrunksRef.current.instanceMatrix.needsUpdate = true;
    if (mangroveCrownsLowRef.current) {
      mangroveCrownsLowRef.current.instanceMatrix.needsUpdate = true;
      if (mangroveCrownsLowRef.current.instanceColor)
        mangroveCrownsLowRef.current.instanceColor.needsUpdate = true;
    }
    if (mangroveCrownsHighRef.current) {
      mangroveCrownsHighRef.current.instanceMatrix.needsUpdate = true;
      if (mangroveCrownsHighRef.current.instanceColor)
        mangroveCrownsHighRef.current.instanceColor.needsUpdate = true;
    }
  }, [mangroves, phase]);

  // Generate Floating Solar (PLTS Apung) panel instances split between Phase 2 (Initial) and Phase 4 (Full Capacity)
  const { solarPhase2, solarPhase4 } = useMemo(() => {
    const p2: { x: number; z: number }[] = [];
    const p4: { x: number; z: number }[] = [];

    // 4 floating pontoon islands in West-Central protected coastal waters
    // Phase 2 builds Islands 1 & 2 (inner array), Phase 4 expands Islands 3 & 4 (full ±1 GWp capacity!)
    const islands = [
      { cx: -32, cz: 33.2, cols: 7, rows: 5, isPhase4: false },
      { cx: -16, cz: 33.2, cols: 7, rows: 5, isPhase4: false },
      { cx: -32, cz: 41.2, cols: 7, rows: 5, isPhase4: true },
      { cx: -16, cz: 41.2, cols: 7, rows: 5, isPhase4: true },
      { cx: -2, cz: 37.2, cols: 5, rows: 6, isPhase4: true },
    ];

    islands.forEach((isl) => {
      for (let c = 0; c < isl.cols; c++) {
        for (let r = 0; r < isl.rows; r++) {
          const x = isl.cx + (c - (isl.cols - 1) / 2) * 1.85;
          const z = isl.cz + (r - (isl.rows - 1) / 2) * 1.25;
          if (isl.isPhase4) p4.push({ x, z });
          else p2.push({ x, z });
        }
      }
    });

    return { solarPhase2: p2, solarPhase4: p4 };
  }, []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    solarPhase2.forEach((p, i) => {
      dummy.position.set(p.x, 0.22, p.z);
      dummy.rotation.set(-0.26, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      solarPhase2Ref.current?.setMatrixAt(i, dummy.matrix);
    });
    if (solarPhase2Ref.current) solarPhase2Ref.current.instanceMatrix.needsUpdate = true;

    solarPhase4.forEach((p, i) => {
      dummy.position.set(p.x, 0.22, p.z);
      dummy.rotation.set(-0.26, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      solarPhase4Ref.current?.setMatrixAt(i, dummy.matrix);
    });
    if (solarPhase4Ref.current) solarPhase4Ref.current.instanceMatrix.needsUpdate = true;
  }, [solarPhase2, solarPhase4, phase]);

  // Animate dynamic water heights in Polders, Water Square, Floating Solar buoyancy, and active Pump Stations
  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    smoothFloodRef.current = THREE.MathUtils.lerp(
      smoothFloodRef.current,
      floodLevel,
      1 - Math.exp(-5 * clampedDelta)
    );
    const f = smoothFloodRef.current;
    const t = state.clock.elapsedTime;
    const floodRatio = THREE.MathUtils.clamp(f / 1.5, 0, 1);

    // Floating Solar Farm smoothly floats up & down with the rising tide!
    if (solarFloatRef.current) {
      const seaY = 0.06 + f * 1.16;
      solarFloatRef.current.position.y = seaY + Math.sin(t * 1.3) * 0.04;
    }

    // Internal Polders fill dynamically from tranquil low level (-0.12) up to near top rim (+0.48)
    const polderWaterY = -0.1 + floodRatio * 0.54;
    if (westPolderWaterRef.current) {
      westPolderWaterRef.current.position.y = polderWaterY;
    }
    if (eastPolderWaterRef.current) {
      eastPolderWaterRef.current.position.y = polderWaterY;
    }

    // Sunken Water Square: DRY at 0m, fills step-by-step during Rob Ringan (+0.5m) -> Rob Ekstrem (+1.5m)
    if (waterSquareWaterRef.current) {
      const wsVisible = floodRatio > 0.06;
      waterSquareWaterRef.current.visible = wsVisible;
      if (wsVisible) {
        const fillH = 0.06 + floodRatio * 0.62;
        waterSquareWaterRef.current.scale.y = fillH;
        waterSquareWaterRef.current.position.y = -0.22 + fillH * 0.5;
      }
    }

    // Pump Station beacons pulse urgently & discharge jets appear when tide >= 0.35m
    const pumpsActive = f >= 0.32 && phase >= 2;
    const pulse = pumpsActive ? 1.5 + Math.sin(t * 8) * 1.2 : 0.15;

    [pumpBeacon1Ref.current, pumpBeacon2Ref.current].forEach((mesh) => {
      if (!mesh) return;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = pulse;
      mat.emissive.set(pumpsActive ? (f >= 1.0 ? '#f97316' : '#06b6d4') : '#10b981');
    });

    [pumpSpray1Ref.current, pumpSpray2Ref.current].forEach((spray) => {
      if (!spray) return;
      spray.visible = pumpsActive;
      if (pumpsActive) {
        const s = 0.85 + Math.sin(t * 14) * 0.18;
        spray.scale.set(s, 1, 0.9 + floodRatio * 0.4);
      }
    });
  });

  // Street lamp posts along the Elevated Green Dike coastal bike/jogging path
  const dikeLampPositions = useMemo(() => {
    const xs: number[] = [];
    for (let x = -42; x <= 22; x += 6.4) {
      xs.push(x);
    }
    return xs;
  }, []);

  return (
    <group
      name="district-coastal-defense"
      onClick={(e) => {
        e.stopPropagation();
        onSelectDistrict('coastal-defense');
      }}
    >
      {/* ================================================================
          TAHAP 2+: ELEVATED GREEN DIKE (TANGGUL HIJAU) & BIKE/JOGGING PATH
      ================================================================= */}
      <PhaseGroup active={phase >= 2}>
        <group name="green-dike">
          {/* Sloped grassy green dike embankment running X [-47, 25.5] at Z = 16.9 */}
          {/* Core raised earth trapezoidal dike crest at Y = 2.65 */}
          <mesh position={[-10.8, 1.55, 16.9]} castShadow receiveShadow>
            <boxGeometry args={[72.6, 2.2, 2.5]} />
            <meshStandardMaterial color="#5ea166" roughness={0.9} />
          </mesh>
          {/* Seaward armored slope / revetment holding back rising ocean waves */}
          <mesh
            position={[-10.8, 1.25, 18.85]}
            rotation={[0.56, 0, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[72.6, 0.75, 3.15]} />
            <meshStandardMaterial color="#8f9ca6" roughness={0.88} />
          </mesh>
          {/* Landward grassy gentle inner slope down to polders */}
          <mesh
            position={[-10.8, 1.35, 15.25]}
            rotation={[-0.52, 0, 0]}
            receiveShadow
          >
            <boxGeometry args={[72.6, 0.7, 2.5]} />
            <meshStandardMaterial color="#6db072" roughness={0.92} />
          </mesh>

          {/* Coastal Bike Lane (terracotta red) & Pedestrian Jogging Promenade on top of Green Dike */}
          <mesh position={[-10.8, 2.67, 16.45]} receiveShadow>
            <boxGeometry args={[72.2, 0.06, 0.85]} />
            <meshStandardMaterial color="#c85a47" roughness={0.78} />
          </mesh>
          <mesh position={[-10.8, 2.67, 17.42]} receiveShadow>
            <boxGeometry args={[72.2, 0.06, 0.92]} />
            <meshStandardMaterial color="#dce2e6" roughness={0.82} />
          </mesh>

          {/* Connecting western return dike wing enclosing the 2,500 Ha coastal boundary */}
          <mesh position={[-46.8, 1.55, 13.8]} castShadow receiveShadow>
            <boxGeometry args={[1.5, 2.2, 7.6]} />
            <meshStandardMaterial color="#70a875" roughness={0.9} />
          </mesh>
          {/* Connecting return dike protecting eastern edge against Harbor Basin */}
          <mesh position={[25.4, 1.55, 13.8]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 2.2, 7.6]} />
            <meshStandardMaterial color="#70a875" roughness={0.9} />
          </mesh>

          {/* Coastal solar lamp posts along the dike promenade */}
          {dikeLampPositions.map((x, idx) => (
            <group key={idx} position={[x, 2.7, 17.75]}>
              <mesh position={[0, 0.65, 0]} castShadow>
                <cylinderGeometry args={[0.045, 0.06, 1.3, 6]} />
                <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
              </mesh>
              <mesh position={[0, 1.32, -0.15]}>
                <boxGeometry args={[0.24, 0.08, 0.35]} />
                <meshStandardMaterial
                  color="#fef08a"
                  emissive="#fde047"
                  emissiveIntensity={lampIntensity}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* ================================================================
            TAHAP 2+: DENSE PROCEDURAL MANGROVE FOREST BELT (InstancedMesh)
        ================================================================= */}
        <group name="mangrove-belt">
          <instancedMesh
            ref={mangroveTrunksRef}
            args={[undefined, undefined, mangroves.length]}
            frustumCulled={false}
            castShadow
            receiveShadow
          >
            <coneGeometry args={[0.38, 0.95, 5]} />
            <meshStandardMaterial color="#5b4636" roughness={0.92} />
          </instancedMesh>
          <instancedMesh
            ref={mangroveCrownsLowRef}
            args={[undefined, undefined, mangroves.length]}
            frustumCulled={false}
            castShadow
            receiveShadow
          >
            <dodecahedronGeometry args={[0.68, 0]} />
            <meshStandardMaterial roughness={0.85} />
          </instancedMesh>
          <instancedMesh
            ref={mangroveCrownsHighRef}
            args={[undefined, undefined, mangroves.length]}
            frustumCulled={false}
            castShadow
          >
            <dodecahedronGeometry args={[0.56, 0]} />
            <meshStandardMaterial roughness={0.82} />
          </instancedMesh>

          {/* Wooden Mangrove Eco-Observation Boardwalk extending from Dike */}
          <mesh position={[5.9, 1.9, 21.8]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 0.14, 7.6]} />
            <meshStandardMaterial color="#9c6b43" roughness={0.88} />
          </mesh>
          <mesh position={[5.9, 1.92, 26.2]} castShadow receiveShadow>
            <cylinderGeometry args={[1.7, 1.7, 0.16, 8]} />
            <meshStandardMaterial color="#b07c50" roughness={0.85} />
          </mesh>
        </group>

        {/* ================================================================
            TAHAP 2+: WEST & EAST POLDERS + IOT AUTOMATIC PUMP STATIONS
        ================================================================= */}
        <group name="polders-and-pumps">
          {/* West Polder concrete rim & dynamic retention water */}
          <mesh position={[-27.5, 0.62, 11.15]} receiveShadow>
            <boxGeometry args={[22.4, 0.16, 0.35]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.8} />
          </mesh>
          <mesh ref={westPolderWaterRef} position={[-27.5, -0.1, 13.4]} receiveShadow>
            <boxGeometry args={[21.8, 0.42, 4.4]} />
            <meshStandardMaterial
              color="#0ea5e9"
              roughness={0.14}
              metalness={0.22}
              transparent
              opacity={0.9}
            />
          </mesh>

          {/* East Polder concrete rim & dynamic retention water */}
          <mesh position={[10.5, 0.62, 11.15]} receiveShadow>
            <boxGeometry args={[18.4, 0.16, 0.35]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.8} />
          </mesh>
          <mesh ref={eastPolderWaterRef} position={[10.5, -0.1, 13.4]} receiveShadow>
            <boxGeometry args={[17.8, 0.42, 4.4]} />
            <meshStandardMaterial
              color="#0ea5e9"
              roughness={0.14}
              metalness={0.22}
              transparent
              opacity={0.9}
            />
          </mesh>

          {/* West IoT Pump Station House (Rumah Pompa Polder Barat) */}
          <group position={[-27.5, 0.7, 15.2]}>
            <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
              <boxGeometry args={[3.4, 1.8, 2.2]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
            </mesh>
            <mesh position={[0, 1.88, 0]} castShadow>
              <boxGeometry args={[3.6, 0.18, 2.4]} />
              <meshStandardMaterial color="#0284c7" roughness={0.4} />
            </mesh>
            {/* Discharge culvert pipe over dike */}
            <mesh position={[0, 1.35, 1.75]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.32, 0.32, 2.8, 10]} />
              <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} />
            </mesh>
            {/* IoT Status Beacon */}
            <mesh ref={pumpBeacon1Ref} position={[1.2, 2.25, 0]}>
              <sphereGeometry args={[0.22, 12, 12]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#06b6d4"
                emissiveIntensity={0.4}
              />
            </mesh>
            {/* Animated discharge water plume when pump active */}
            <mesh ref={pumpSpray1Ref} position={[0, 1.05, 3.6]} visible={false}>
              <boxGeometry args={[0.9, 0.35, 1.8]} />
              <meshBasicMaterial color="#bae6fd" transparent opacity={0.78} />
            </mesh>
          </group>

          {/* East IoT Pump Station House (Rumah Pompa Polder Timur) */}
          <group position={[10.5, 0.7, 15.2]}>
            <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
              <boxGeometry args={[3.2, 1.8, 2.2]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
            </mesh>
            <mesh position={[0, 1.88, 0]} castShadow>
              <boxGeometry args={[3.4, 0.18, 2.4]} />
              <meshStandardMaterial color="#0284c7" roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.35, 1.75]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.32, 0.32, 2.8, 10]} />
              <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh ref={pumpBeacon2Ref} position={[1.1, 2.25, 0]}>
              <sphereGeometry args={[0.22, 12, 12]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#06b6d4"
                emissiveIntensity={0.4}
              />
            </mesh>
            <mesh ref={pumpSpray2Ref} position={[0, 1.05, 3.6]} visible={false}>
              <boxGeometry args={[0.9, 0.35, 1.8]} />
              <meshBasicMaterial color="#bae6fd" transparent opacity={0.78} />
            </mesh>
          </group>
        </group>

        {/* ================================================================
            TAHAP 2+: SUNKEN WATER SQUARE (ALUN-ALUN AIR ADAPTIF)
            Dry terraced community amphitheater at 0m -> fills dynamically during Rob!
        ================================================================= */}
        <group name="sunken-water-square" position={[-7, 0, 7.75]}>
          {/* Outer rim coping at street level Y = 0.62 */}
          <mesh position={[0, 0.56, -3.1]} receiveShadow>
            <boxGeometry args={[8.0, 0.16, 0.45]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.56, 3.1]} receiveShadow>
            <boxGeometry args={[8.0, 0.16, 0.45]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
          </mesh>
          <mesh position={[-3.85, 0.56, 0]} receiveShadow>
            <boxGeometry args={[0.45, 0.16, 6.2]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
          </mesh>
          <mesh position={[3.85, 0.56, 0]} receiveShadow>
            <boxGeometry args={[0.45, 0.16, 6.2]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
          </mesh>

          {/* Stepped concrete amphitheater terraces descending into the basin */}
          {/* Step 1 (Upper bench ring) */}
          <mesh position={[0, 0.32, -2.55]} receiveShadow>
            <boxGeometry args={[7.2, 0.32, 0.7]} />
            <meshStandardMaterial color="#d6d3d1" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.32, 2.55]} receiveShadow>
            <boxGeometry args={[7.2, 0.32, 0.7]} />
            <meshStandardMaterial color="#d6d3d1" roughness={0.8} />
          </mesh>
          <mesh position={[-3.25, 0.32, 0]} receiveShadow>
            <boxGeometry args={[0.7, 0.32, 4.6]} />
            <meshStandardMaterial color="#d6d3d1" roughness={0.8} />
          </mesh>
          <mesh position={[3.25, 0.32, 0]} receiveShadow>
            <boxGeometry args={[0.7, 0.32, 4.6]} />
            <meshStandardMaterial color="#d6d3d1" roughness={0.8} />
          </mesh>

          {/* Step 2 (Lower terrace ring) */}
          <mesh position={[0, 0.06, -1.9]} receiveShadow>
            <boxGeometry args={[5.8, 0.32, 0.65]} />
            <meshStandardMaterial color="#e7e5e4" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.06, 1.9]} receiveShadow>
            <boxGeometry args={[5.8, 0.32, 0.65]} />
            <meshStandardMaterial color="#e7e5e4" roughness={0.8} />
          </mesh>

          {/* Sunken Dry-Weather Community Sports / Activity Court Floor */}
          <mesh position={[0, -0.22, 0]} receiveShadow>
            <boxGeometry args={[5.2, 0.08, 3.2]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.72} />
          </mesh>
          {/* Crisp white court center circle line */}
          <mesh position={[0, -0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.62, 0.72, 24]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          {/* Dynamic Flood Retention Water filling the Sunken Water Square */}
          <mesh ref={waterSquareWaterRef} position={[0, 0.0, 0]} visible={false}>
            <boxGeometry args={[7.3, 1.0, 5.8]} />
            <meshStandardMaterial
              color="#0284c7"
              roughness={0.12}
              metalness={0.25}
              transparent
              opacity={0.86}
            />
          </mesh>
        </group>

        {/* ================================================================
            PLTS APUNG (FLOATING SOLAR FARM) — Floats dynamically on the sea!
        ================================================================= */}
        <group ref={solarFloatRef} name="floating-solar-farm">
          {/* Phase 2 Initial Floating Pontoon Arrays (2 large islands) */}
          <mesh position={[-32, 0.06, 33.2]} receiveShadow castShadow>
            <boxGeometry args={[14.2, 0.14, 7.2]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
          </mesh>
          <mesh position={[-16, 0.06, 33.2]} receiveShadow castShadow>
            <boxGeometry args={[14.2, 0.14, 7.2]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
          </mesh>
          {/* Floating central maintenance walkway & inverter platform */}
          <mesh position={[-24, 0.08, 33.2]}>
            <boxGeometry args={[2.0, 0.14, 1.2]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.55} />
          </mesh>
          <mesh position={[-24, 0.45, 33.2]} castShadow>
            <boxGeometry args={[1.4, 0.65, 1.1]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.5} />
          </mesh>

          {/* Phase 2 Photovoltaic Panels (InstancedMesh) */}
          <instancedMesh
            ref={solarPhase2Ref}
            args={[undefined, undefined, solarPhase2.length]}
            frustumCulled={false}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1.55, 0.08, 0.92]} />
            <meshStandardMaterial
              color="#102a5c"
              roughness={0.22}
              metalness={0.72}
              emissive="#1d4ed8"
              emissiveIntensity={isNight ? 0.35 : 0.05}
            />
          </instancedMesh>

          {/* Phase 4 Maximum Capacity PLTS Apung Expansion (±1 GWp City Target) */}
          <PhaseGroup active={phase >= 4}>
            <mesh position={[-32, 0.06, 41.2]} receiveShadow castShadow>
              <boxGeometry args={[14.2, 0.14, 7.2]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
            </mesh>
            <mesh position={[-16, 0.06, 41.2]} receiveShadow castShadow>
              <boxGeometry args={[14.2, 0.14, 7.2]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
            </mesh>
            <mesh position={[-2, 0.06, 37.2]} receiveShadow castShadow>
              <boxGeometry args={[10.4, 0.14, 8.6]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
            </mesh>
            {/* Inter-island buoyant cable bridges */}
            <mesh position={[-24, 0.08, 41.2]}>
              <boxGeometry args={[2.0, 0.14, 1.2]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.55} />
            </mesh>
            <mesh position={[-32, 0.08, 37.2]}>
              <boxGeometry args={[1.2, 0.14, 1.2]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.55} />
            </mesh>
            <mesh position={[-16, 0.08, 37.2]}>
              <boxGeometry args={[1.2, 0.14, 1.2]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.55} />
            </mesh>
            <instancedMesh
              ref={solarPhase4Ref}
              args={[undefined, undefined, solarPhase4.length]}
              frustumCulled={false}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[1.55, 0.08, 0.92]} />
              <meshStandardMaterial
                color="#0f2957"
                roughness={0.22}
                metalness={0.75}
                emissive="#1d4ed8"
                emissiveIntensity={isNight ? 0.35 : 0.05}
              />
            </instancedMesh>
          </PhaseGroup>
        </group>

        {/* ================================================================
            TAHAP 4: WISATA PESISIR & PROMENADE MARINA (East Seafront)
        ================================================================= */}
        <PhaseGroup active={phase >= 4}>
          <group name="coastal-tourism-pier" position={[13.5, 2.3, 24.5]}>
            {/* Elevated timber & white-concrete scenic pier extending out over the sea */}
            <mesh position={[0, 0, 2.2]} castShadow receiveShadow>
              <boxGeometry args={[2.2, 0.22, 13.5]} />
              <meshStandardMaterial color="#c28e5c" roughness={0.82} />
            </mesh>
            {/* Curved scenic pavilion deck at the tip */}
            <mesh position={[0, 0.05, 9.2]} castShadow receiveShadow>
              <cylinderGeometry args={[3.1, 3.1, 0.25, 16]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
            </mesh>
            {/* Sculptural coastal wave-roof canopy */}
            <mesh position={[0, 1.45, 9.2]} castShadow>
              <cylinderGeometry args={[2.5, 2.8, 0.18, 12]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#38bdf8"
                emissiveIntensity={isNight ? 0.55 : 0.05}
                roughness={0.35}
              />
            </mesh>
            {/* Support pillars */}
            {[
              [-1.4, 9.2],
              [1.4, 9.2],
              [0, 7.8],
              [0, 10.6],
            ].map(([px, pz], idx) => (
              <mesh key={idx} position={[px, 0.75, pz]}>
                <cylinderGeometry args={[0.08, 0.08, 1.4, 8]} />
                <meshStandardMaterial color="#64748b" metalness={0.5} />
              </mesh>
            ))}
            {/* Pier pilings extending down into seabed */}
            {[-2, 1.5, 5, 8.5].map((pz, idx) => (
              <group key={idx} position={[0, -1.5, pz]}>
                <mesh position={[-0.85, 0, 0]}>
                  <cylinderGeometry args={[0.12, 0.12, 3.0, 6]} />
                  <meshStandardMaterial color="#475569" />
                </mesh>
                <mesh position={[0.85, 0, 0]}>
                  <cylinderGeometry args={[0.12, 0.12, 3.0, 6]} />
                  <meshStandardMaterial color="#475569" />
                </mesh>
              </group>
            ))}
          </group>
        </PhaseGroup>
      </PhaseGroup>
    </group>
  );
};
