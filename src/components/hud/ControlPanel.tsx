import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  Layers,
  MapPin,
  Recycle,
  ShieldAlert,
  SlidersHorizontal,
  Waves,
  Zap,
} from 'lucide-react';
import { LightingMode, OverlayState } from '../../data/cityData';

interface ControlPanelProps {
  lightingMode: LightingMode;
  floodLevel: number;
  onChangeFloodLevel: (val: number) => void;
  overlays: OverlayState;
  onToggleOverlay: (key: keyof OverlayState) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  lightingMode,
  floodLevel,
  onChangeFloodLevel,
  overlays,
  onToggleOverlay,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const isDarkHud = lightingMode !== 'siang';

  const glassClass = isDarkHud
    ? 'border-white/15 bg-slate-950/74 text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.48)]'
    : 'border-white/75 bg-white/80 text-slate-800 shadow-[0_14px_38px_rgba(15,23,42,0.12)]';

  const subCardClass = isDarkHud
    ? 'border-white/10 bg-white/5'
    : 'border-slate-200/80 bg-slate-50/75';

  const floodStatus =
    floodLevel < 0.25
      ? { label: 'Normal', color: 'text-emerald-500', bg: 'bg-emerald-500/15' }
      : floodLevel < 1.0
      ? { label: 'Rob Ringan', color: 'text-sky-500', bg: 'bg-sky-500/15' }
      : { label: 'Rob Ekstrem', color: 'text-amber-500', bg: 'bg-amber-500/18' };

  return (
    <aside className="pointer-events-none fixed left-4 top-[84px] z-20 flex max-h-[calc(100vh-205px)] items-start">
      <AnimatePresence mode="wait">
        {collapsed ? (
          <motion.button
            key="expand-btn"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            type="button"
            onClick={() => setCollapsed(false)}
            className={`pointer-events-auto flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-bold backdrop-blur-xl transition hover:scale-105 ${glassClass}`}
          >
            <SlidersHorizontal className="h-4 w-4 text-teal-500" />
            <span>Simulasi & Lapisan</span>
          </motion.button>
        ) : (
          <motion.div
            key="panel-body"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-auto flex max-h-[calc(100vh-205px)] w-[296px] flex-col overflow-hidden rounded-2xl border backdrop-blur-xl ${glassClass}`}
          >
            {/* Panel Header */}
            <div
              className={`flex items-center justify-between border-b px-4 py-3 ${
                isDarkHud ? 'border-white/10' : 'border-slate-200/70'
              }`}
            >
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-teal-500" />
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  Pusat Kendali Simulasi
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                title="Perkecil Panel"
                className={`rounded-lg p-1 transition ${
                  isDarkHud ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-900/5 text-slate-500'
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex flex-col gap-3.5 overflow-y-auto p-3.5">
              {/* SECTION 1: SIMULASI BANJIR ROB */}
              <div className={`rounded-xl border p-3 ${subCardClass}`}>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Waves className="h-4 w-4 text-sky-500" />
                    <h2 className="text-xs font-bold">Simulasi Banjir Rob</h2>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${floodStatus.bg} ${floodStatus.color}`}
                  >
                    +{floodLevel.toFixed(1).replace('.', ',')} m • {floodStatus.label}
                  </span>
                </div>

                {/* Slider Track */}
                <div className="mb-2.5 mt-1">
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.05}
                    value={floodLevel}
                    onChange={(e) => onChangeFloodLevel(parseFloat(e.target.value))}
                    aria-label="Ketinggian Banjir Rob"
                    className="smart-slider flood-slider w-full"
                    style={{
                      background: `linear-gradient(to right, #0284c7 0%, #0ea5e9 ${(floodLevel / 1.5) * 100}%, ${
                        isDarkHud ? 'rgba(255,255,255,0.14)' : 'rgba(148,163,184,0.35)'
                      } ${(floodLevel / 1.5) * 100}%, ${
                        isDarkHud ? 'rgba(255,255,255,0.14)' : 'rgba(148,163,184,0.35)'
                      } 100%)`,
                      borderRadius: '9999px',
                      height: '6px',
                    }}
                  />
                </div>

                {/* 3 Quick Tidal Presets */}
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: 'Normal', sub: '0 m', val: 0 },
                    { label: 'Ringan', sub: '+0,5 m', val: 0.5 },
                    { label: 'Ekstrem', sub: '+1,5 m', val: 1.5 },
                  ].map((preset) => {
                    const active = Math.abs(floodLevel - preset.val) < 0.08;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => onChangeFloodLevel(preset.val)}
                        className={`rounded-lg border px-1.5 py-1.5 text-center transition ${
                          active
                            ? 'border-sky-500 bg-sky-500 text-white shadow-sm'
                            : isDarkHud
                            ? 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <div className="text-[10.5px] font-bold leading-tight">{preset.label}</div>
                        <div
                          className={`text-[9.5px] ${
                            active ? 'text-sky-100' : 'opacity-70'
                          }`}
                        >
                          {preset.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <p
                  className={`mt-2.5 text-[10.5px] leading-relaxed ${
                    isDarkHud ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Sabuk Mangrove & Tanggul Hijau menahan air laut, sementara Polder & Water Square
                  menampung limpasan untuk melindungi Hunian & Transit Core.
                </p>
              </div>

              {/* SECTION 2: LAPISAN SMART CITY (OVERLAY TOGGLES) */}
              <div className={`rounded-xl border p-3 ${subCardClass}`}>
                <div className="mb-2.5 flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-teal-500" />
                  <h2 className="text-xs font-bold">Lapisan Smart City 3D</h2>
                </div>

                <div className="flex flex-col gap-2">
                  {/* Toggle 1: Peta Risiko Banjir */}
                  <div>
                    <button
                      type="button"
                      onClick={() => onToggleOverlay('floodRisk')}
                      className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-2 text-left transition ${
                        overlays.floodRisk
                          ? 'border-amber-500/60 bg-amber-500/12'
                          : isDarkHud
                          ? 'border-white/10 bg-white/5 hover:bg-white/10'
                          : 'border-slate-200/80 bg-white/80 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <ShieldAlert
                          className={`h-4 w-4 ${
                            overlays.floodRisk ? 'text-amber-500' : 'text-slate-400'
                          }`}
                        />
                        <span className="text-xs font-semibold">Peta Risiko Banjir</span>
                      </div>
                      <span
                        className={`h-4 w-7 rounded-full p-0.5 transition-colors ${
                          overlays.floodRisk ? 'bg-amber-500' : 'bg-slate-400/40'
                        }`}
                      >
                        <span
                          className={`block h-3 w-3 rounded-full bg-white transition-transform ${
                            overlays.floodRisk ? 'translate-x-3' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>

                    {/* Compact Risk Legend when active */}
                    <AnimatePresence>
                      {overlays.floodRisk && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div
                            className={`mt-1.5 grid grid-cols-1 gap-1 rounded-lg px-2.5 py-2 text-[10px] ${
                              isDarkHud ? 'bg-white/5 text-slate-200' : 'bg-slate-900/5 text-slate-700'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
                              <span>Hijau: Risiko Rendah (Terlindungi Tanggul)</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
                              <span>Kuning: Genangan Berkala / Retensi Polder</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="h-2.5 w-2.5 rounded-sm bg-red-500" />
                              <span>Merah: Risiko Tinggi / Konservasi Mangrove</span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Toggle 2: Aliran Energi & Smart Grid */}
                  <div>
                    <button
                      type="button"
                      onClick={() => onToggleOverlay('smartGrid')}
                      className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-2 text-left transition ${
                        overlays.smartGrid
                          ? 'border-cyan-500/60 bg-cyan-500/12'
                          : isDarkHud
                          ? 'border-white/10 bg-white/5 hover:bg-white/10'
                          : 'border-slate-200/80 bg-white/80 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Zap
                          className={`h-4 w-4 ${
                            overlays.smartGrid ? 'text-cyan-500' : 'text-slate-400'
                          }`}
                        />
                        <span className="text-xs font-semibold">Aliran Energi & Smart Grid</span>
                      </div>
                      <span
                        className={`h-4 w-7 rounded-full p-0.5 transition-colors ${
                          overlays.smartGrid ? 'bg-cyan-500' : 'bg-slate-400/40'
                        }`}
                      >
                        <span
                          className={`block h-3 w-3 rounded-full bg-white transition-transform ${
                            overlays.smartGrid ? 'translate-x-3' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>

                    {/* Live Energy Telemetry Card when Smart Grid active */}
                    <AnimatePresence>
                      {overlays.smartGrid && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div
                            className={`mt-1.5 rounded-lg border p-2.5 text-[10.5px] ${
                              isDarkHud
                                ? 'border-cyan-500/30 bg-cyan-950/40 text-cyan-100'
                                : 'border-cyan-500/30 bg-cyan-50/90 text-cyan-950'
                            }`}
                          >
                            <div
                              className={`font-bold ${
                                isDarkHud ? 'text-cyan-300' : 'text-cyan-700'
                              }`}
                            >
                              Kapasitas ±1 GWp • Surplus 100–130%
                            </div>
                            <div className="mt-1 flex items-center justify-between text-[10px] opacity-90">
                              <span>Produksi Tahunan</span>
                              <span className="font-bold">1,3–1,5 TWh/thn</span>
                            </div>
                            <div className="mt-0.5 flex items-center justify-between text-[10px] opacity-90">
                              <span>Penyimpanan BESS</span>
                              <span className="font-bold">±500 MWh Aktif</span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Toggle 3: Ekonomi Sirkular */}
                  <div>
                    <button
                      type="button"
                      onClick={() => onToggleOverlay('circularEconomy')}
                      className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-2 text-left transition ${
                        overlays.circularEconomy
                          ? 'border-emerald-500/60 bg-emerald-500/12'
                          : isDarkHud
                          ? 'border-white/10 bg-white/5 hover:bg-white/10'
                          : 'border-slate-200/80 bg-white/80 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Recycle
                          className={`h-4 w-4 ${
                            overlays.circularEconomy ? 'text-emerald-500' : 'text-slate-400'
                          }`}
                        />
                        <span className="text-xs font-semibold">Ekonomi Sirkular</span>
                      </div>
                      <span
                        className={`h-4 w-7 rounded-full p-0.5 transition-colors ${
                          overlays.circularEconomy ? 'bg-emerald-500' : 'bg-slate-400/40'
                        }`}
                      >
                        <span
                          className={`block h-3 w-3 rounded-full bg-white transition-transform ${
                            overlays.circularEconomy ? 'translate-x-3' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>

                    <AnimatePresence>
                      {overlays.circularEconomy && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div
                            className={`mt-1.5 flex flex-col gap-1 rounded-lg px-2.5 py-2 text-[10px] ${
                              isDarkHud ? 'bg-white/5 text-slate-200' : 'bg-slate-900/5 text-slate-700'
                            }`}
                          >
                            <div
                              className={`font-bold ${
                                isDarkHud ? 'text-emerald-300' : 'text-emerald-700'
                              }`}
                            >
                              Urban Resource Exchange
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="h-2 w-2 rounded-full bg-orange-500" />
                              <span>Limbah & Air Limbah → Circular Hub</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="h-2 w-2 rounded-full bg-emerald-500" />
                              <span>Air Daur Ulang, Biogas & Material → Kota</span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Toggle 4: Pin 3D Kawasan */}
                  <button
                    type="button"
                    onClick={() => onToggleOverlay('showPins')}
                    className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-2 text-left transition ${
                      overlays.showPins
                        ? isDarkHud
                          ? 'border-white/25 bg-white/10'
                          : 'border-slate-300 bg-white'
                        : isDarkHud
                        ? 'border-white/10 bg-white/5 hover:bg-white/10'
                        : 'border-slate-200/80 bg-white/60 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <MapPin
                        className={`h-4 w-4 ${
                          overlays.showPins ? 'text-teal-500' : 'text-slate-400'
                        }`}
                      />
                      <span className="text-xs font-semibold">Pin 3D Kawasan</span>
                    </div>
                    <span
                      className={`h-4 w-7 rounded-full p-0.5 transition-colors ${
                        overlays.showPins ? 'bg-teal-500' : 'bg-slate-400/40'
                      }`}
                    >
                      <span
                        className={`block h-3 w-3 rounded-full bg-white transition-transform ${
                          overlays.showPins ? 'translate-x-3' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
};
