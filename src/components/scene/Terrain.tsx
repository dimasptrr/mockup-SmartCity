import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LightingMode, PhaseNumber } from '../../data/cityData';

interface TerrainProps {
  floodLevel: number; // 0 to 1.5 meters
  phase: PhaseNumber;
  lightingMode: LightingMode;
}

export const Terrain: React.FC<TerrainProps> = ({
  floodLevel,
  phase,
  lightingMode,
}) => {
  const seaMeshRef = useRef<THREE.Mesh>(null);
  const harborSeaRef = useRef<THREE.Mesh>(null);
  const canalWaterRef = useRef<THREE.Group>(null);
  const waveLine1Ref = useRef<THREE.Mesh>(null);
  const waveLine2Ref = useRef<THREE.Mesh>(null);
  const smoothFloodRef = useRef(floodLevel);

  // Subtle architectural surface colors shifting gracefully across lighting modes
  const palette = useMemo(() => {
    if (lightingMode === 'malam') {
      return {
        ground: '#2c3a44',
        grass: '#224136',
        mudflat: '#333d3a',
        road: '#1f2933',
        plaza: '#384652',
        sea: '#0a334e',
        canal: '#0d4f6e',
        hinterland: '#1e352d',
        quay: '#475569',
      };
    }
    if (lightingMode === 'senja') {
      return {
        ground: '#d8d2c6',
        grass: '#5d8a5e',
        mudflat: '#9a8f7b',
        road: '#4b5563',
        plaza: '#d6cdc0',
        sea: '#1d6687',
        canal: '#2183a6',
        hinterland: '#547a54',
        quay: '#b4afa5',
      };
    }
    return {
      ground: '#e6e8e4',
      grass: '#7ab378',
      mudflat: '#b8b099',
      road: '#5c6670',
      plaza: '#dde2de',
      sea: '#1582a8',
      canal: '#22a3c9',
      hinterland: '#87ba7e',
      quay: '#cbd2d6',
    };
  }, [lightingMode]);

  // Pre-build a subdivided ocean plane for subtle real-time wave displacement
  const seaGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(320, 155, 64, 32);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const basePositions = useMemo(() => {
    const pos = seaGeo.attributes.position as THREE.BufferAttribute;
    return new Float32Array(pos.array);
  }, [seaGeo]);

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    smoothFloodRef.current = THREE.MathUtils.lerp(
      smoothFloodRef.current,
      floodLevel,
      1 - Math.exp(-5 * clampedDelta)
    );

    const f = smoothFloodRef.current;
    const t = state.clock.elapsedTime;
    const targetSeaY = 0.06 + f * 1.16; // 0m -> 0.06, 0.5m -> 0.64, 1.5m -> 1.80

    if (seaMeshRef.current) {
      seaMeshRef.current.position.y = targetSeaY;
      // Gently animate wave ripples on the ocean mesh
      const pos = seaGeo.attributes.position as THREE.BufferAttribute;
      const amp = 0.06 + f * 0.08;
      const speed = 1.2 + f * 0.7;
      for (let i = 0; i < pos.count; i++) {
        const bx = basePositions[i * 3];
        const bz = basePositions[i * 3 + 2];
        // Attenuate waves slightly near the shoreline behind mangroves
        const distFactor = THREE.MathUtils.clamp((bz + 70) / 40, 0.2, 1);
        const wave =
          (Math.sin(bx * 0.09 + t * speed) * 0.5 +
            Math.cos(bz * 0.14 - t * (speed * 1.15)) * 0.5) *
          amp *
          distFactor;
        pos.setY(i, wave);
      }
      pos.needsUpdate = true;
    }

    if (harborSeaRef.current) {
      harborSeaRef.current.position.y = targetSeaY + Math.sin(t * 1.4) * 0.025;
    }

    if (canalWaterRef.current) {
      // Internal drainage canals rise mildly during rob to show active catchment routing
      canalWaterRef.current.position.y = 0.34 + (f / 1.5) * 0.18;
    }

    // Animated incoming coastal wave foam crests hitting the mangrove belt
    if (waveLine1Ref.current) {
      const cycle = (t * (0.28 + f * 0.15)) % 1;
      waveLine1Ref.current.position.z = 36 - cycle * 14.5;
      waveLine1Ref.current.position.y = targetSeaY + 0.04;
      const mat = waveLine1Ref.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(cycle * Math.PI) * (0.28 + f * 0.24);
    }
    if (waveLine2Ref.current) {
      const cycle = ((t * (0.28 + f * 0.15)) + 0.5) % 1;
      waveLine2Ref.current.position.z = 36 - cycle * 14.5;
      waveLine2Ref.current.position.y = targetSeaY + 0.04;
      const mat = waveLine2Ref.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(cycle * Math.PI) * (0.28 + f * 0.24);
    }
  });

  return (
    <group name="terrain-root">
      {/* Deep seabed under everything */}
      <mesh position={[0, -1.35, 18]} receiveShadow>
        <boxGeometry args={[320, 0.5, 280]} />
        <meshStandardMaterial color="#1d3540" roughness={0.95} />
      </mesh>

      {/* Vast landward Gresik hinterland extending to horizon */}
      <mesh position={[0, 0.12, -88]} receiveShadow>
        <boxGeometry args={[320, 0.96, 94]} />
        <meshStandardMaterial color={palette.hinterland} roughness={0.92} />
      </mesh>
      {/* West & East coastal flanks outside the 2,500 Ha master plan */}
      <mesh position={[-104, 0.12, -12]} receiveShadow>
        <boxGeometry args={[114, 0.96, 60]} />
        <meshStandardMaterial color={palette.hinterland} roughness={0.92} />
      </mesh>
      <mesh position={[104, 0.12, -14]} receiveShadow>
        <boxGeometry args={[114, 0.96, 56]} />
        <meshStandardMaterial color={palette.hinterland} roughness={0.92} />
      </mesh>

      {/* ================================================================
          MAIN 2,500 HA PROTECTED URBAN PLATEAU (Top Surface Y = 0.60)
          Built from exact interlocking plates so Polders & Water Square
          are true 3D recessed basins with zero z-fighting!
      ================================================================= */}

      {/* 1. Primary North & Central City Plateau: X [-47, 25], Z [-42, 4.5] */}
      <mesh position={[-11, -0.1, -18.75]} receiveShadow castShadow>
        <boxGeometry args={[72, 1.4, 46.5]} />
        <meshStandardMaterial color={palette.ground} roughness={0.86} />
      </mesh>

      {/* 2. Mid-South West of Water Square: X [-47, -11], Z [4.5, 11] */}
      <mesh position={[-29, -0.1, 7.75]} receiveShadow>
        <boxGeometry args={[36, 1.4, 6.5]} />
        <meshStandardMaterial color={palette.ground} roughness={0.86} />
      </mesh>

      {/* 3. Mid-South East of Water Square: X [-3, 25], Z [4.5, 11] */}
      <mesh position={[11, -0.1, 7.75]} receiveShadow>
        <boxGeometry args={[28, 1.4, 6.5]} />
        <meshStandardMaterial color={palette.ground} roughness={0.86} />
      </mesh>

      {/* 4. Polder Strip Land Bridges: Z [11, 16.5] */}
      {/* Far West Cap X [-47, -38.5] */}
      <mesh position={[-42.75, -0.1, 13.75]} receiveShadow>
        <boxGeometry args={[8.5, 1.4, 5.5]} />
        <meshStandardMaterial color={palette.grass} roughness={0.9} />
      </mesh>
      {/* Center Bridge between West & East Polder X [-16.5, 1.5] */}
      <mesh position={[-7.5, -0.1, 13.75]} receiveShadow>
        <boxGeometry args={[18, 1.4, 5.5]} />
        <meshStandardMaterial color={palette.grass} roughness={0.9} />
      </mesh>
      {/* East Cap before Harbor X [19.5, 25.5] */}
      <mesh position={[22.5, -0.1, 13.75]} receiveShadow>
        <boxGeometry args={[6, 1.4, 5.5]} />
        <meshStandardMaterial color={palette.grass} roughness={0.9} />
      </mesh>

      {/* Concrete recessed floor under West Polder, East Polder, and Water Square */}
      <mesh position={[-27.5, -0.65, 13.4]} receiveShadow>
        <boxGeometry args={[22.5, 0.5, 5.4]} />
        <meshStandardMaterial color="#3c5059" roughness={0.9} />
      </mesh>
      <mesh position={[10.5, -0.65, 13.4]} receiveShadow>
        <boxGeometry args={[18.5, 0.5, 5.4]} />
        <meshStandardMaterial color="#3c5059" roughness={0.9} />
      </mesh>
      <mesh position={[-7, -0.5, 7.75]} receiveShadow>
        <boxGeometry args={[8.4, 0.5, 6.8]} />
        <meshStandardMaterial color="#8c969c" roughness={0.88} />
      </mesh>

      {/* 5. East Tech Park & Green Industry Land: X [25, 47], Z [-42, 0.5] */}
      <mesh position={[36, -0.075, -20.75]} receiveShadow>
        <boxGeometry args={[22, 1.45, 42.5]} />
        <meshStandardMaterial color={palette.ground} roughness={0.85} />
      </mesh>

      {/* 6. Elevated Compact Harbor Quay Deck: X [25.5, 46], Z [0.5, 14.5] (Top Y = 2.20 so port stays dry even at +1.5m rob) */}
      <mesh position={[35.75, 0.55, 7.5]} receiveShadow castShadow>
        <boxGeometry args={[20.5, 3.3, 14]} />
        <meshStandardMaterial color={palette.quay} roughness={0.82} />
      </mesh>
      {/* Concrete quay edge coping & rubber fenders along sea face */}
      <mesh position={[35.75, 2.24, 14.42]} receiveShadow>
        <boxGeometry args={[20.6, 0.16, 0.35]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.6} />
      </mesh>
      {/* Gentle access ramp connecting Tech Park (Y=0.65) to Harbor Quay (Y=2.2) */}
      <mesh position={[35.5, 1.4, -0.8]} rotation={[0.35, 0, 0]} receiveShadow>
        <boxGeometry args={[14, 0.4, 4.4]} />
        <meshStandardMaterial color={palette.road} roughness={0.85} />
      </mesh>
      {/* Outer Harbor Breakwater Pier protecting docked green cargo ships */}
      <mesh position={[47.2, 0.95, 21.5]} receiveShadow castShadow>
        <boxGeometry args={[2.2, 3.2, 19.5]} />
        <meshStandardMaterial color="#7b8794" roughness={0.88} />
      </mesh>
      <mesh position={[43.5, 0.95, 30.8]} receiveShadow castShadow>
        <boxGeometry args={[9.2, 3.0, 2.1]} />
        <meshStandardMaterial color="#7b8794" roughness={0.88} />
      </mesh>

      {/* Intertidal Mangrove Mudflat Bank sloping from Green Dike into sea */}
      <mesh position={[-11, -0.18, 22.8]} rotation={[0.08, 0, 0]} receiveShadow>
        <boxGeometry args={[73, 0.55, 10.5]} />
        <meshStandardMaterial color={palette.mudflat} roughness={0.95} />
      </mesh>

      {/* ================================================================
          URBAN GREEN PARKLANDS, ZONING FOOTPRINTS & ROAD NETWORK
      ================================================================= */}

      {/* Landward Northern Green Buffer / Agrivoltaic Park: X [-12, 23], Z [-40, -24.5] */}
      <mesh position={[5.5, 0.62, -32.2]} receiveShadow>
        <boxGeometry args={[34.5, 0.05, 15.2]} />
        <meshStandardMaterial color={palette.grass} roughness={0.92} />
      </mesh>

      {/* Green landscape lawns under Eco-Klaster, Civic Plaza, and Circular Hub */}
      {/* Klaster 1 Lawn */}
      <mesh position={[-29.5, 0.615, 7.2]} receiveShadow>
        <boxGeometry args={[25, 0.04, 5.8]} />
        <meshStandardMaterial color={palette.grass} roughness={0.9} />
      </mesh>
      {/* Klaster 2 & 3 Lawn */}
      <mesh position={[-29.5, 0.615, -10]} receiveShadow>
        <boxGeometry args={[25.8, 0.04, 16.5]} />
        <meshStandardMaterial color={palette.grass} roughness={0.9} />
      </mesh>
      {/* Klaster 4 East Lawn */}
      <mesh position={[18.2, 0.615, -4.5]} receiveShadow>
        <boxGeometry args={[10.4, 0.04, 27.5]} />
        <meshStandardMaterial color={palette.grass} roughness={0.9} />
      </mesh>
      {/* Civic & Alun-Alun Green Core */}
      <mesh position={[1, 0.615, -4.5]} receiveShadow>
        <boxGeometry args={[19.5, 0.04, 27]} />
        <meshStandardMaterial color={palette.plaza} roughness={0.84} />
      </mesh>
      {/* Circular Hub Concrete Pad */}
      <mesh position={[-29.5, 0.62, -32.2]} receiveShadow>
        <boxGeometry args={[29, 0.05, 14.5]} />
        <meshStandardMaterial color={palette.plaza} roughness={0.85} />
      </mesh>

      {/* Phase 1 (2027) Master Plan Zoning Grid Lines & Crisp Architectural Boundary Frames */}
      {phase === 1 && (
        <group position={[0, 0.66, 0]}>
          {[
            { pos: [-29.5, 0, -5], size: [26, 26], color: '#10b981' },
            { pos: [1, 0, -5], size: [19.5, 26], color: '#6366f1' },
            { pos: [-29.5, 0, -32], size: [29, 14.5], color: '#84cc16' },
            { pos: [35.5, 0, -18], size: [19, 34], color: '#f59e0b' },
            { pos: [-11, 0, 14.5], size: [70, 8], color: '#0ea5e9' },
          ].map((zone, idx) => {
            const [w, d] = zone.size;
            const bw = 0.22;
            return (
              <group key={idx} position={[zone.pos[0], 0, zone.pos[2]]}>
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[w, d]} />
                  <meshBasicMaterial
                    color={zone.color}
                    transparent
                    opacity={0.14}
                    depthWrite={false}
                  />
                </mesh>
                {/* 4 Crisp perimeter border strips (zero inline geometry allocation) */}
                <mesh position={[0, 0.01, -d / 2]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[w, bw]} />
                  <meshBasicMaterial color={zone.color} transparent opacity={0.78} />
                </mesh>
                <mesh position={[0, 0.01, d / 2]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[w, bw]} />
                  <meshBasicMaterial color={zone.color} transparent opacity={0.78} />
                </mesh>
                <mesh position={[-w / 2, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[bw, d]} />
                  <meshBasicMaterial color={zone.color} transparent opacity={0.78} />
                </mesh>
                <mesh position={[w / 2, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[bw, d]} />
                  <meshBasicMaterial color={zone.color} transparent opacity={0.78} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* Primary Arterial Street Grid */}
      <group position={[0, 0.635, 0]}>
        {/* Main E-W Transit Avenue (BRT Corridor Spine) */}
        <mesh position={[-2, 0, 1.5]} receiveShadow>
          <boxGeometry args={[86, 0.04, 3.6]} />
          <meshStandardMaterial color={palette.road} roughness={0.85} />
        </mesh>
        {/* Main N-S Transit Spine connecting Commuter Station -> Water Square -> Dike */}
        <mesh position={[-13.5, 0, -9.5]} receiveShadow>
          <boxGeometry args={[3.4, 0.04, 51]} />
          <meshStandardMaterial color={palette.road} roughness={0.85} />
        </mesh>
        {/* Secondary Ring Collector Roads */}
        <mesh position={[-28.5, 0, -10]} receiveShadow>
          <boxGeometry args={[1.8, 0.04, 17]} />
          <meshStandardMaterial color={palette.road} roughness={0.88} />
        </mesh>
        <mesh position={[12, 0, -9.5]} receiveShadow>
          <boxGeometry args={[1.9, 0.04, 48]} />
          <meshStandardMaterial color={palette.road} roughness={0.88} />
        </mesh>
        <mesh position={[24.5, 0, -14]} receiveShadow>
          <boxGeometry args={[2.0, 0.04, 48]} />
          <meshStandardMaterial color={palette.road} roughness={0.88} />
        </mesh>
        <mesh position={[-4, 0, -23.5]} receiveShadow>
          <boxGeometry args={[84, 0.04, 2.0]} />
          <meshStandardMaterial color={palette.road} roughness={0.88} />
        </mesh>
      </group>

      {/* ================================================================
          CITY-WIDE DRAINAGE CANALS (Kanal Drainase Terintegrasi)
      ================================================================= */}
      <group name="drainage-canals">
        {/* Canal recessed concrete walls & channel beds */}
        {/* West N-S Canal feeding West Polder: X = -27.2, Z [-23, 11.2] */}
        <mesh position={[-27.2, 0.625, -6]} receiveShadow>
          <boxGeometry args={[1.65, 0.05, 34.4]} />
          <meshStandardMaterial color="#64748b" roughness={0.85} />
        </mesh>
        {/* East N-S Canal feeding East Polder: X = 11.2, Z [-23, 11.2] (beside Civic & East Hunian) */}
        <mesh position={[10.6, 0.625, -6]} receiveShadow>
          <boxGeometry args={[1.55, 0.05, 34.4]} />
          <meshStandardMaterial color="#64748b" roughness={0.85} />
        </mesh>
        {/* East-West Collector Canal linking Canals to Water Square & Polders */}
        <mesh position={[-8.3, 0.625, 10.6]} receiveShadow>
          <boxGeometry args={[39.4, 0.05, 1.3]} />
          <meshStandardMaterial color="#64748b" roughness={0.85} />
        </mesh>
        {/* Dynamic rising canal water */}
        <group ref={canalWaterRef} position={[0, 0.34, 0]}>
          <mesh position={[-27.2, 0.31, -6]}>
            <boxGeometry args={[1.25, 0.06, 34.2]} />
            <meshStandardMaterial
              color={palette.canal}
              roughness={0.18}
              metalness={0.2}
            />
          </mesh>
          <mesh position={[10.6, 0.31, -6]}>
            <boxGeometry args={[1.15, 0.06, 34.2]} />
            <meshStandardMaterial
              color={palette.canal}
              roughness={0.18}
              metalness={0.2}
            />
          </mesh>
          <mesh position={[-8.3, 0.31, 10.6]}>
            <boxGeometry args={[39.0, 0.06, 0.95]} />
            <meshStandardMaterial
              color={palette.canal}
              roughness={0.18}
              metalness={0.2}
            />
          </mesh>
        </group>
      </group>

      {/* ================================================================
          ANIMATED COASTAL OCEAN & HARBOR BASIN WATER
      ================================================================= */}
      {/* Main Seafront Ocean extending from Green Dike outer slope (Z=17.4) to far horizon */}
      <mesh
        ref={seaMeshRef}
        geometry={seaGeo}
        position={[0, 0.06, 94.9]}
        receiveShadow
      >
        <meshStandardMaterial
          color={palette.sea}
          roughness={0.16}
          metalness={0.28}
          transparent
          opacity={0.93}
        />
      </mesh>

      {/* Harbor Deep-Water Basin right in front of the elevated quay (Z [14.4, 18.2], X [25.6, 48]) */}
      <mesh ref={harborSeaRef} position={[37, 0.06, 16.5]} receiveShadow>
        <boxGeometry args={[22.8, 0.14, 4.4]} />
        <meshStandardMaterial
          color={palette.sea}
          roughness={0.18}
          metalness={0.26}
          transparent
          opacity={0.93}
        />
      </mesh>

      {/* Subtle animated foam wave crests rolling in from the sea toward mangroves */}
      <mesh
        ref={waveLine1Ref}
        position={[-12, 0.12, 30]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[72, 0.55]} />
        <meshBasicMaterial color="#e0f7fa" transparent opacity={0.35} depthWrite={false} />
      </mesh>
      <mesh
        ref={waveLine2Ref}
        position={[-12, 0.12, 24]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[72, 0.55]} />
        <meshBasicMaterial color="#e0f7fa" transparent opacity={0.35} depthWrite={false} />
      </mesh>
    </group>
  );
};
