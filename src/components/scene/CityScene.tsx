import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  OrbitControls,
  Sky,
} from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  DistrictId,
  LightingMode,
  OverlayState,
  PhaseNumber,
} from '../../data/cityData';
import { Terrain } from './Terrain';
import { CoastalDefense } from './CoastalDefense';
import { Districts } from './Districts';
import { AnimatedTraffic } from './AnimatedTraffic';
import { OverlayEffects } from './OverlayEffects';

export interface CameraGoal {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

interface CitySceneProps {
  floodLevel: number;
  phase: PhaseNumber;
  lightingMode: LightingMode;
  overlays: OverlayState;
  selectedDistrict: DistrictId | null;
  presentationMode: boolean;
  cameraGoal: CameraGoal;
  onSelectDistrict: (id: DistrictId) => void;
  onClearSelection: () => void;
}

const CameraRig: React.FC<{ cameraGoal: CameraGoal }> = ({ cameraGoal }) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const isTransitioning = useRef(false);
  const targetPos = useRef(new THREE.Vector3(...cameraGoal.position));
  const targetLook = useRef(new THREE.Vector3(...cameraGoal.target));

  useEffect(() => {
    targetPos.current.set(...cameraGoal.position);
    targetLook.current.set(...cameraGoal.target);
    isTransitioning.current = true;
  }, [cameraGoal]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;
    const clampedDelta = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-4.5 * clampedDelta);

    camera.position.lerp(targetPos.current, alpha);
    controlsRef.current.target.lerp(targetLook.current, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(targetPos.current) < 0.25 &&
      controlsRef.current.target.distanceTo(targetLook.current) < 0.25
    ) {
      isTransitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.075}
      rotateSpeed={0.68}
      panSpeed={0.85}
      zoomSpeed={0.9}
      minDistance={16}
      maxDistance={135}
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI / 2 - 0.09}
      onStart={() => {
        // Immediately yield camera control when user interacts manually
        isTransitioning.current = false;
      }}
    />
  );
};

const LightingAndSky: React.FC<{ lightingMode: LightingMode }> = ({ lightingMode }) => {
  if (lightingMode === 'malam') {
    return (
      <>
        <color attach="background" args={['#081326']} />
        <fog attach="fog" args={['#0a1830', 110, 240]} />
        <ambientLight intensity={0.34} color="#7aa2d4" />
        <hemisphereLight args={['#1d3557', '#0f172a', 0.45]} />
        <directionalLight
          position={[-48, 56, 42]}
          intensity={0.78}
          color="#a5c8ff"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-62}
          shadow-camera-right={62}
          shadow-camera-top={62}
          shadow-camera-bottom={-62}
          shadow-camera-near={5}
          shadow-camera-far={180}
          shadow-bias={-0.0004}
        />
        <Environment resolution={256}>
          <Lightformer
            form="ring"
            intensity={0.9}
            color="#38bdf8"
            scale={30}
            position={[0, 25, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={0.5}
            color="#818cf8"
            scale={[40, 12, 1]}
            position={[0, 8, -40]}
          />
        </Environment>
      </>
    );
  }

  if (lightingMode === 'senja') {
    return (
      <>
        <color attach="background" args={['#e8b38c']} />
        <fog attach="fog" args={['#e8b896', 115, 250]} />
        <Sky
          distance={450000}
          sunPosition={[-90, 9, 45]}
          inclination={0.48}
          azimuth={0.22}
          turbidity={8.5}
          rayleigh={2.6}
          mieCoefficient={0.012}
          mieDirectionalG={0.85}
        />
        <ambientLight intensity={0.42} color="#ffd7ba" />
        <hemisphereLight args={['#ffb07c', '#4a5568', 0.65]} />
        <directionalLight
          position={[-68, 28, 38]}
          intensity={2.25}
          color="#ff9d5c"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-64}
          shadow-camera-right={64}
          shadow-camera-top={64}
          shadow-camera-bottom={-64}
          shadow-camera-near={5}
          shadow-camera-far={190}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[45, 25, -35]} intensity={0.45} color="#a78bfa" />
        <Environment resolution={256}>
          <Lightformer
            form="circle"
            intensity={2.4}
            color="#ff9955"
            scale={18}
            position={[-40, 14, 20]}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#c4b5fd"
            scale={[50, 18, 1]}
            position={[30, 18, -30]}
          />
        </Environment>
      </>
    );
  }

  // Default: Siang (Crisp architectural coastal daylight)
  return (
    <>
      <color attach="background" args={['#d5edf8']} />
      <fog attach="fog" args={['#d8eef8', 120, 260]} />
      <Sky
        distance={450000}
        sunPosition={[65, 58, 52]}
        turbidity={3.2}
        rayleigh={0.85}
        mieCoefficient={0.004}
        mieDirectionalG={0.78}
      />
      <ambientLight intensity={0.48} color="#f0f9ff" />
      <hemisphereLight args={['#bae6fd', '#d6d3c9', 0.72]} />
      <directionalLight
        position={[58, 68, 48]}
        intensity={2.15}
        color="#fffbeb"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-64}
        shadow-camera-right={64}
        shadow-camera-top={64}
        shadow-camera-bottom={-64}
        shadow-camera-near={10}
        shadow-camera-far={200}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-48, 32, -45]} intensity={0.45} color="#bae6fd" />
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#ffffff"
          scale={[50, 25, 1]}
          position={[20, 35, 25]}
          rotation={[Math.PI / 3, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.0}
          color="#e0f2fe"
          scale={40}
          position={[0, 30, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      </Environment>
    </>
  );
};

export const CityScene: React.FC<CitySceneProps> = ({
  floodLevel,
  phase,
  lightingMode,
  overlays,
  selectedDistrict,
  presentationMode,
  cameraGoal,
  onSelectDistrict,
  onClearSelection,
}) => {
  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows="soft"
        dpr={[1, 2]}
        camera={{ position: [56, 44, 70], fov: 40, near: 0.5, far: 450 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
        onPointerMissed={() => onClearSelection()}
      >
        <LightingAndSky lightingMode={lightingMode} />

        <CameraRig cameraGoal={cameraGoal} />

        <Terrain floodLevel={floodLevel} phase={phase} lightingMode={lightingMode} />

        <CoastalDefense
          floodLevel={floodLevel}
          phase={phase}
          lightingMode={lightingMode}
          onSelectDistrict={onSelectDistrict}
        />

        <Districts
          phase={phase}
          lightingMode={lightingMode}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={onSelectDistrict}
        />

        <AnimatedTraffic
          phase={phase}
          floodLevel={floodLevel}
          lightingMode={lightingMode}
        />

        <OverlayEffects
          overlays={overlays}
          phase={phase}
          lightingMode={lightingMode}
          selectedDistrict={selectedDistrict}
          presentationMode={presentationMode}
          onSelectDistrict={onSelectDistrict}
        />
      </Canvas>
    </div>
  );
};
