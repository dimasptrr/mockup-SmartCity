import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  DISTRICT_LIST,
  DistrictId,
  LightingMode,
  OverlayState,
  PhaseNumber,
} from '../../data/cityData';

interface OverlayEffectsProps {
  overlays: OverlayState;
  phase: PhaseNumber;
  lightingMode: LightingMode;
  selectedDistrict: DistrictId | null;
  presentationMode: boolean;
  onSelectDistrict: (id: DistrictId) => void;
}

interface FlowArcSpec {
  id: string;
  points: [number, number, number][];
  color: string;
  speed: number;
  orbCount: number;
  radius?: number;
}

/**
 * Animated 3D curved conduit with pulsing glowing packets flowing along the path
 */
const AnimatedFlowArc: React.FC<{ spec: FlowArcSpec }> = ({ spec }) => {
  const orbRefs = useRef<(THREE.Mesh | null)[]>([]);

  const { curve, tubeGeo } = useMemo(() => {
    const vectors = spec.points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const c = new THREE.CatmullRomCurve3(vectors);
    const geo = new THREE.TubeGeometry(c, 44, spec.radius ?? 0.16, 8, false);
    return { curve: c, tubeGeo: geo };
  }, [spec]);

  const tempVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    for (let i = 0; i < spec.orbCount; i++) {
      const mesh = orbRefs.current[i];
      if (!mesh) continue;
      const u = (t * spec.speed + i / spec.orbCount) % 1;
      curve.getPointAt(u, tempVec);
      mesh.position.copy(tempVec);
      const pulse = 0.85 + Math.sin(t * 7 + i * 2) * 0.22;
      mesh.scale.setScalar(pulse);
    }
  });

  return (
    <group>
      {/* Translucent luminous path tube */}
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial
          color={spec.color}
          transparent
          opacity={0.48}
          depthWrite={false}
        />
      </mesh>
      {/* Animated glowing energy / circular resource orbs */}
      {Array.from({ length: spec.orbCount }).map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            orbRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.42, 12, 12]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={spec.color}
            emissiveIntensity={2.8}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
};

export const OverlayEffects: React.FC<OverlayEffectsProps> = ({
  overlays,
  phase,
  lightingMode,
  selectedDistrict,
  presentationMode,
  onSelectDistrict,
}) => {
  const isNight = lightingMode === 'malam';

  // Smart Grid Energy Flow Paths (PLTS Apung, Rooftop PV & Biogas <-> 500 MWh BESS -> City Districts)
  const smartGridArcs: FlowArcSpec[] = useMemo(
    () => [
      // PLTS Apung West -> BESS 500 MWh Smart Substation
      {
        id: 'sg-plts-1',
        points: [
          [-26, 2.2, 34],
          [-27, 12.5, 8],
          [-22, 11.5, -15],
          [-18.2, 5.2, -30.5],
        ],
        color: '#22d3ee',
        speed: 0.24,
        orbCount: 4,
        radius: 0.22,
      },
      // PLTS Apung East -> BESS 500 MWh Smart Substation
      {
        id: 'sg-plts-2',
        points: [
          [-14, 2.2, 34],
          [-14, 11.0, 10],
          [-16, 10.0, -14],
          [-18.2, 5.2, -30.5],
        ],
        color: '#38bdf8',
        speed: 0.22,
        orbCount: 3,
        radius: 0.19,
      },
      // Biogas Digesters -> BESS Substation
      {
        id: 'sg-biogas',
        points: [
          [-37.5, 4.6, -32.2],
          [-28, 9.5, -34.5],
          [-18.2, 5.2, -30.5],
        ],
        color: '#4ade80',
        speed: 0.32,
        orbCount: 3,
        radius: 0.18,
      },
      // Hunian Eco-Klaster Rooftop PV -> BESS Substation
      {
        id: 'sg-rooftop',
        points: [
          [-35, 6.8, -8],
          [-30, 10.5, -20],
          [-18.2, 5.2, -30.5],
        ],
        color: '#fbbf24',
        speed: 0.28,
        orbCount: 3,
        radius: 0.17,
      },
      // BESS Substation -> Transit Core (BRT & Commuter & SPKLU)
      {
        id: 'sg-to-transit',
        points: [
          [-18.2, 5.2, -30.5],
          [-15.5, 9.5, -16],
          [-13.5, 4.5, 1.5],
        ],
        color: '#06b6d4',
        speed: 0.3,
        orbCount: 3,
        radius: 0.18,
      },
      // BESS Substation -> Civic Command Center & Hospital
      {
        id: 'sg-to-civic',
        points: [
          [-18.2, 5.2, -30.5],
          [-8.0, 12.0, -19],
          [0.8, 8.8, -4.6],
        ],
        color: '#38bdf8',
        speed: 0.27,
        orbCount: 3,
        radius: 0.18,
      },
      // BESS Substation -> Industri Hijau, Tech Park & Pelabuhan Shore Power
      {
        id: 'sg-to-industry',
        points: [
          [-18.2, 5.2, -30.5],
          [8.0, 14.5, -24],
          [34.5, 9.5, -9.5],
          [35.8, 6.2, 11.5],
        ],
        color: '#22d3ee',
        speed: 0.21,
        orbCount: 4,
        radius: 0.2,
      },
    ],
    []
  );

  // Circular Economy ("Urban Resource Exchange") Dual-Color Flow Loops
  const circularArcs: FlowArcSpec[] = useMemo(
    () => [
      // OUTBOUND (Amber/Coral): Organic Waste, Sorted Recyclables & Wastewater -> Circular Hub
      {
        id: 'ce-waste-hunian',
        points: [
          [-32, 5.6, 6.5],
          [-38, 12.2, -12],
          [-37, 4.8, -33.5],
        ],
        color: '#f97316',
        speed: 0.23,
        orbCount: 3,
        radius: 0.18,
      },
      {
        id: 'ce-waste-civic',
        points: [
          [0.8, 6.2, -11],
          [-13, 11.5, -21],
          [-26.5, 3.8, -28.5],
        ],
        color: '#fb923c',
        speed: 0.26,
        orbCount: 3,
        radius: 0.17,
      },
      {
        id: 'ce-waste-industry',
        points: [
          [35.5, 5.2, -29.5],
          [5.0, 13.5, -36.5],
          [-27.0, 4.5, -34.2],
        ],
        color: '#f59e0b',
        speed: 0.2,
        orbCount: 4,
        radius: 0.19,
      },
      // RETURN (Emerald/Teal): Recycled Water, Biogas & Circular Industrial Material -> City
      {
        id: 'ce-return-water-industry',
        points: [
          [-26.2, 3.2, -27.8],
          [4.0, 12.2, -21.0],
          [34.5, 6.2, -11.5],
        ],
        color: '#10b981',
        speed: 0.22,
        orbCount: 4,
        radius: 0.19,
      },
      {
        id: 'ce-return-water-parks',
        points: [
          [-26.2, 3.2, -27.8],
          [-12.0, 11.2, -9.0],
          [3.8, 2.4, 7.3],
        ],
        color: '#14b8a6',
        speed: 0.24,
        orbCount: 3,
        radius: 0.18,
      },
      {
        id: 'ce-return-biogas-hunian',
        points: [
          [-35.0, 4.8, -32.2],
          [-26.5, 10.5, -19.5],
          [-21.0, 6.4, -7.5],
        ],
        color: '#84cc16',
        speed: 0.28,
        orbCount: 3,
        radius: 0.17,
      },
    ],
    []
  );

  return (
    <group name="smart-city-overlays">
      {/* ================================================================
          1. PETA RISIKO BANJIR (Translucent Green / Yellow / Red Risk Zones)
      ================================================================= */}
      {overlays.floodRisk && (
        <group name="flood-risk-overlay">
          {/* RED — Risiko Tinggi / Konservasi Pesisir (Mangrove Belt & Seafront Edge) */}
          <mesh position={[-11, 2.95, 22.8]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[72, 9.2]} />
            <meshBasicMaterial
              color="#ef4444"
              transparent
              opacity={0.34}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[36.5, 2.95, 20.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[21, 11.5]} />
            <meshBasicMaterial
              color="#ef4444"
              transparent
              opacity={0.28}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* YELLOW — Genangan Berkala / Zona Retensi (Polders, Green Dike & Water Square) */}
          <mesh position={[-11, 2.85, 14.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[72, 7.4]} />
            <meshBasicMaterial
              color="#f59e0b"
              transparent
              opacity={0.32}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Water Square retention buffer */}
          <mesh position={[-7, 1.15, 7.75]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[8.4, 6.6]} />
            <meshBasicMaterial
              color="#eab308"
              transparent
              opacity={0.44}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Canal corridor buffers */}
          <mesh position={[-27.2, 0.9, -6]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.5, 34]} />
            <meshBasicMaterial color="#f59e0b" transparent opacity={0.32} depthWrite={false} />
          </mesh>
          <mesh position={[10.6, 0.9, -6]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.5, 34]} />
            <meshBasicMaterial color="#f59e0b" transparent opacity={0.32} depthWrite={false} />
          </mesh>

          {/* GREEN — Risiko Rendah / Terlindungi (Protected Eco-Klaster, Transit, Civic, Circular & Tech Park) */}
          <mesh position={[-11, 0.85, -16.8]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[71, 47]} />
            <meshBasicMaterial
              color="#10b981"
              transparent
              opacity={0.22}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[35.8, 0.88, -19.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[20.5, 41]} />
            <meshBasicMaterial
              color="#10b981"
              transparent
              opacity={0.22}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[35.8, 2.38, 7.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[20.2, 13.6]} />
            <meshBasicMaterial
              color="#10b981"
              transparent
              opacity={0.24}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {/* ================================================================
          2. ALIRAN ENERGI & SMART GRID (PLTS + Rooftop PV + Biogas <-> BESS)
      ================================================================= */}
      {overlays.smartGrid && (
        <group name="smart-grid-overlay">
          {smartGridArcs.map((arc) => (
            <AnimatedFlowArc key={arc.id} spec={arc} />
          ))}
        </group>
      )}

      {/* ================================================================
          3. EKONOMI SIRKULAR (Urban Resource Exchange Flows)
      ================================================================= */}
      {overlays.circularEconomy && (
        <group name="circular-economy-overlay">
          {circularArcs.map((arc) => (
            <AnimatedFlowArc key={arc.id} spec={arc} />
          ))}
        </group>
      )}

      {/* ================================================================
          4. INTERACTIVE 3D DISTRICT PINS (Subtle Glassmorphic Markers)
      ================================================================= */}
      {overlays.showPins && !presentationMode && (
        <group name="district-pins">
          {DISTRICT_LIST.map((district) => {
            const isSelected = selectedDistrict === district.id;
            const isBuilt = phase >= district.startPhase;

            return (
              <Html
                key={district.id}
                position={district.pinPosition}
                center
                zIndexRange={[10, 0]}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDistrict(district.id);
                  }}
                  className={`group relative flex items-center gap-2 whitespace-nowrap rounded-full border px-2.5 py-1 text-left transition-all duration-200 select-none ${
                    isSelected
                      ? 'scale-110 border-white/80 bg-slate-900/90 text-white shadow-[0_8px_24px_rgba(14,165,233,0.45)]'
                      : isNight
                      ? 'border-white/20 bg-slate-900/75 text-slate-100 hover:scale-105 hover:bg-slate-800/90'
                      : 'border-white/65 bg-white/80 text-slate-800 shadow-[0_6px_20px_rgba(15,23,42,0.16)] hover:scale-105 hover:bg-white/95'
                  }`}
                  style={{ backdropFilter: 'blur(10px)' }}
                >
                  <span
                    className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: district.accentColor }}
                  >
                    {isSelected && (
                      <span
                        className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
                        style={{ backgroundColor: district.accentColor }}
                      />
                    )}
                  </span>
                  <span className="text-[11px] font-bold tracking-tight">
                    {district.shortName}
                  </span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold ${
                      isSelected
                        ? 'bg-white/20 text-cyan-200'
                        : isNight
                        ? 'bg-white/10 text-slate-300'
                        : 'bg-slate-900/8 text-slate-600'
                    }`}
                  >
                    {district.areaHa} Ha
                  </span>
                  {!isBuilt && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${
                        isSelected || isNight
                          ? 'bg-amber-500/25 text-amber-300'
                          : 'bg-amber-500/18 text-amber-700'
                      }`}
                    >
                      Tahap {district.startPhase}
                    </span>
                  )}
                </button>
              </Html>
            );
          })}
        </group>
      )}
    </group>
  );
};
