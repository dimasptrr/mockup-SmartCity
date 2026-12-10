import React, { useCallback, useEffect, useState } from 'react';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  DISTRICTS,
  DistrictId,
  LightingMode,
  OverlayState,
  PhaseNumber,
} from './data/cityData';
import { CameraGoal, CityScene } from './components/scene/CityScene';
import { TopBar } from './components/hud/TopBar';
import { ControlPanel } from './components/hud/ControlPanel';
import { DistrictDrawer } from './components/hud/DistrictDrawer';
import { TimelineBar } from './components/hud/TimelineBar';
import { ProjectOverviewModal } from './components/hud/ProjectOverviewModal';

export default function App() {
  const [floodLevel, setFloodLevel] = useState<number>(0);
  const [phase, setPhase] = useState<PhaseNumber>(4);
  const [isTimelinePlaying, setIsTimelinePlaying] = useState<boolean>(false);
  const [lightingMode, setLightingMode] = useState<LightingMode>('siang');
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictId | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('overview');
  const [presentationMode, setPresentationMode] = useState<boolean>(false);
  const [overviewOpen, setOverviewOpen] = useState<boolean>(false);

  const [overlays, setOverlays] = useState<OverlayState>({
    floodRisk: false,
    smartGrid: false,
    circularEconomy: false,
    showPins: true,
  });

  const [cameraGoal, setCameraGoal] = useState<CameraGoal>(() => ({
    position: CAMERA_PRESETS[0].position,
    target: CAMERA_PRESETS[0].target,
    nonce: 0,
  }));

  // Smoothly focus camera on any district and open its slide-over details
  const handleSelectDistrict = useCallback((id: DistrictId) => {
    const info = DISTRICTS[id];
    setSelectedDistrict(id);
    setCameraGoal((prev) => ({
      position: info.cameraPosition,
      target: info.cameraTarget,
      nonce: prev.nonce + 1,
    }));
    // Sync bottom dock preset highlight if matching preset exists
    const matchingPreset = CAMERA_PRESETS.find((p) => p.districtId === id);
    if (matchingPreset) {
      setActivePreset(matchingPreset.id);
    }
  }, []);

  // Quick camera preset button click
  const handleSelectPreset = useCallback((presetId: CameraPresetId) => {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);
    setCameraGoal((prev) => ({
      position: preset.position,
      target: preset.target,
      nonce: prev.nonce + 1,
    }));
    if (preset.districtId) {
      setSelectedDistrict(preset.districtId);
    } else {
      setSelectedDistrict(null);
    }
  }, []);

  const handleToggleOverlay = useCallback((key: keyof OverlayState) => {
    setOverlays((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  // Autoplay timeline animation (Tahap 1 -> 2 -> 3 -> 4)
  useEffect(() => {
    if (!isTimelinePlaying) return;
    const timer = window.setInterval(() => {
      setPhase((current) => {
        if (current >= 4) {
          setIsTimelinePlaying(false);
          return 4;
        }
        return (current + 1) as PhaseNumber;
      });
    }, 2400);
    return () => window.clearInterval(timer);
  }, [isTimelinePlaying]);

  const handleToggleTimelinePlay = useCallback(() => {
    setIsTimelinePlaying((playing) => {
      if (!playing && phase === 4) {
        // Restart gracefully from Phase 1 if already at final phase
        setPhase(1);
      }
      return !playing;
    });
  }, [phase]);

  // Keyboard shortcuts: 'H' toggles Presentation Mode, 'Escape' closes modals/drawers
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setPresentationMode((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (overviewOpen) setOverviewOpen(false);
        else if (presentationMode) setPresentationMode(false);
        else if (selectedDistrict) setSelectedDistrict(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [overviewOpen, presentationMode, selectedDistrict]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-900 select-none">
      {/* Full-Screen 3D Interactive Smart City Digital Twin Canvas */}
      <CityScene
        floodLevel={floodLevel}
        phase={phase}
        lightingMode={lightingMode}
        overlays={overlays}
        selectedDistrict={selectedDistrict}
        presentationMode={presentationMode}
        cameraGoal={cameraGoal}
        onSelectDistrict={handleSelectDistrict}
        onClearSelection={() => setSelectedDistrict(null)}
      />

      {/* Command Center Top Bar & IoT Tidal Flood Alert Banner */}
      <TopBar
        lightingMode={lightingMode}
        onChangeLighting={setLightingMode}
        floodLevel={floodLevel}
        presentationMode={presentationMode}
        onTogglePresentation={() => setPresentationMode((prev) => !prev)}
        onOpenOverview={() => setOverviewOpen(true)}
      />

      {/* Left Control Panel, Right District Drawer, and Bottom Camera & Timeline Dock */}
      {!presentationMode && (
        <>
          <ControlPanel
            lightingMode={lightingMode}
            floodLevel={floodLevel}
            onChangeFloodLevel={setFloodLevel}
            overlays={overlays}
            onToggleOverlay={handleToggleOverlay}
          />

          <DistrictDrawer
            selectedDistrict={selectedDistrict}
            phase={phase}
            lightingMode={lightingMode}
            onClose={() => setSelectedDistrict(null)}
            onFocusDistrict={handleSelectDistrict}
            onResetOverview={() => handleSelectPreset('overview')}
          />

          <TimelineBar
            phase={phase}
            onChangePhase={(p) => {
              setIsTimelinePlaying(false);
              setPhase(p);
            }}
            isPlaying={isTimelinePlaying}
            onTogglePlay={handleToggleTimelinePlay}
            activePreset={activePreset}
            onSelectPreset={handleSelectPreset}
            lightingMode={lightingMode}
          />
        </>
      )}

      {/* Collapsible Ringkasan Proyek & Investasi Modal */}
      <ProjectOverviewModal
        open={overviewOpen}
        lightingMode={lightingMode}
        onClose={() => setOverviewOpen(false)}
        onSelectDistrict={handleSelectDistrict}
      />
    </main>
  );
}
