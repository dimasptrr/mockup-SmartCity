import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BarChart3,
  Eye,
  EyeOff,
  Moon,
  ShieldCheck,
  Sun,
  Sunrise,
  Waves,
} from 'lucide-react';
import { LightingMode } from '../../data/cityData';

interface TopBarProps {
  lightingMode: LightingMode;
  onChangeLighting: (mode: LightingMode) => void;
  floodLevel: number;
  presentationMode: boolean;
  onTogglePresentation: () => void;
  onOpenOverview: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  lightingMode,
  onChangeLighting,
  floodLevel,
  presentationMode,
  onTogglePresentation,
  onOpenOverview,
}) => {
  const isDarkHud = lightingMode !== 'siang';
  const showIotAlert = floodLevel >= 0.35;
  const isExtremeRob = floodLevel >= 1.0;

  const waterSquareFillPct = Math.min(100, Math.round((floodLevel / 1.5) * 94));
  const pumpFlowRate = (floodLevel * 42).toFixed(0);

  const glassClass = isDarkHud
    ? 'border-white/15 bg-slate-950/72 text-slate-100 shadow-[0_10px_32px_rgba(2,6,23,0.45)]'
    : 'border-white/70 bg-white/78 text-slate-800 shadow-[0_10px_30px_rgba(15,23,42,0.1)]';

  // In Presentation Mode, show only a minimal unobtrusive restore button in the top-right corner
  if (presentationMode) {
    return (
      <div className="pointer-events-none fixed right-4 top-4 z-40">
        <button
          type="button"
          onClick={onTogglePresentation}
          className={`pointer-events-auto flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold backdrop-blur-xl transition hover:scale-105 ${glassClass}`}
        >
          <Eye className="h-3.5 w-3.5 text-teal-500" />
          <span>Tampilkan HUD</span>
        </button>
      </div>
    );
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col items-center gap-2.5 px-4 pt-3.5">
      <div className="flex w-full max-w-[1600px] items-center justify-between gap-3">
        {/* Left: Project Identity Title Pill */}
        <div
          className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-3.5 py-2 backdrop-blur-xl transition-colors ${glassClass}`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 via-cyan-500 to-sky-600 text-white shadow-md shadow-cyan-500/25">
            <Waves className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-extrabold tracking-tight sm:text-[15px]">
                Gresik Resilient Circular Harbor City
              </h1>
              <span
                className={`hidden rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider sm:inline-block ${
                  isDarkHud
                    ? 'bg-teal-500/20 text-teal-300'
                    : 'bg-teal-600/12 text-teal-700'
                }`}
              >
                Digital Twin 3D
              </span>
            </div>
            <p
              className={`text-[11px] font-medium ${
                isDarkHud ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Kota Pesisir 2.500 Ha • Tangguh Rob • Surplus Energi • Ekonomi Sirkular
            </p>
          </div>
        </div>

        {/* Right: Lighting Switcher, Project Summary & Presentation Mode */}
        <div className="pointer-events-auto flex items-center gap-2">
          {/* Lighting Mode Switcher (Siang / Senja / Malam) */}
          <div
            className={`flex items-center rounded-xl border p-1 backdrop-blur-xl ${glassClass}`}
            role="group"
            aria-label="Mode Pencahayaan"
          >
            {(
              [
                { id: 'siang', label: 'Siang', Icon: Sun },
                { id: 'senja', label: 'Senja', Icon: Sunrise },
                { id: 'malam', label: 'Malam', Icon: Moon },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = lightingMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeLighting(id)}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? id === 'siang'
                        ? 'bg-sky-500 text-white shadow-sm'
                        : id === 'senja'
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'bg-indigo-500 text-white shadow-sm'
                      : isDarkHud
                      ? 'text-slate-300 hover:bg-white/10'
                      : 'text-slate-600 hover:bg-slate-900/5'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Ringkasan Proyek & Investasi Button */}
          <button
            type="button"
            onClick={onOpenOverview}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold backdrop-blur-xl transition hover:scale-[1.02] ${glassClass}`}
          >
            <BarChart3 className="h-4 w-4 text-teal-500" />
            <span className="hidden sm:inline">Ringkasan & Investasi</span>
          </button>

          {/* Toggle UI / Mode Presentasi */}
          <button
            type="button"
            onClick={onTogglePresentation}
            title="Sembunyikan HUD untuk Mode Presentasi (H)"
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold backdrop-blur-xl transition hover:scale-[1.02] ${glassClass}`}
          >
            <EyeOff className="h-4 w-4 text-slate-400" />
            <span className="hidden lg:inline">Mode Presentasi</span>
          </button>
        </div>
      </div>

      {/* Real-Time Simulated IoT Early Warning Banner during Tidal Flood (Rob) */}
      <AnimatePresence>
        {showIotAlert && (
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.96 }}
            transition={{ duration: 0.24 }}
            className={`pointer-events-auto flex max-w-[580px] flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2 backdrop-blur-xl ${
              isExtremeRob
                ? 'border-amber-400/70 bg-slate-950/88 text-amber-50 shadow-[0_12px_36px_rgba(245,158,11,0.3)]'
                : 'border-cyan-400/65 bg-slate-950/84 text-cyan-50 shadow-[0_12px_32px_rgba(6,182,212,0.28)]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                  isExtremeRob ? 'bg-amber-500/25 text-amber-300' : 'bg-cyan-500/25 text-cyan-300'
                }`}
              >
                <AlertTriangle className="h-4 w-4" />
                <span
                  className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 animate-ping rounded-full ${
                    isExtremeRob ? 'bg-amber-400' : 'bg-cyan-400'
                  }`}
                />
              </span>
              <div className="text-xs leading-snug">
                <span className="font-bold">
                  {isExtremeRob
                    ? `Peringatan Dini IoT (Siaga Rob +${floodLevel.toFixed(1).replace('.', ',')} m):`
                    : 'Peringatan Dini IoT:'}
                </span>{' '}
                <span className="text-slate-200">
                  Sensor muka air mendeteksi kenaikan pasang — Pompa polder aktif otomatis
                  {isExtremeRob
                    ? ' pada kapasitas penuh & Water Square menampung limpasan.'
                    : '.'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-semibold">
              <span className="rounded-lg bg-white/10 px-2 py-1 text-cyan-200">
                Pompa: {pumpFlowRate} m³/dtk
              </span>
              <span className="rounded-lg bg-white/10 px-2 py-1 text-sky-200">
                Water Square: {waterSquareFillPct}%
              </span>
              <span className="flex items-center gap-1 rounded-lg bg-emerald-500/25 px-2 py-1 text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Kota Aman
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
