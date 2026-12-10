import React from 'react';
import {
  Camera,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  DEVELOPMENT_PHASES,
  LightingMode,
  PhaseNumber,
} from '../../data/cityData';

interface TimelineBarProps {
  phase: PhaseNumber;
  onChangePhase: (p: PhaseNumber) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  activePreset: CameraPresetId;
  onSelectPreset: (id: CameraPresetId) => void;
  lightingMode: LightingMode;
}

export const TimelineBar: React.FC<TimelineBarProps> = ({
  phase,
  onChangePhase,
  isPlaying,
  onTogglePlay,
  activePreset,
  onSelectPreset,
  lightingMode,
}) => {
  const isDarkHud = lightingMode !== 'siang';
  const currentPhaseInfo = DEVELOPMENT_PHASES[phase - 1];

  const glassClass = isDarkHud
    ? 'border-white/15 bg-slate-950/76 text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.52)]'
    : 'border-white/75 bg-white/82 text-slate-800 shadow-[0_14px_38px_rgba(15,23,42,0.12)]';

  return (
    <footer className="pointer-events-none fixed inset-x-0 bottom-3.5 z-20 flex flex-col items-center gap-2 px-4">
      {/* Row 1: Quick Camera Presets Dock */}
      <div
        className={`pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border p-1 backdrop-blur-xl ${glassClass}`}
      >
        <div
          className={`hidden items-center gap-1.5 pl-2.5 pr-1.5 text-[10.5px] font-bold uppercase tracking-wider sm:flex ${
            isDarkHud ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          <Camera className="h-3.5 w-3.5 text-teal-500" />
          <span>Kamera</span>
        </div>
        {CAMERA_PRESETS.map((preset) => {
          const active = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset.id)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold transition-all ${
                active
                  ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-md shadow-cyan-500/25'
                  : isDarkHud
                  ? 'text-slate-300 hover:bg-white/10'
                  : 'text-slate-600 hover:bg-slate-900/6'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Row 2: Development Phasing Timeline Slider (2027–2038) */}
      <div
        className={`pointer-events-auto w-full max-w-3xl rounded-2xl border px-4 py-2.5 backdrop-blur-xl ${glassClass}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onTogglePlay}
              title={isPlaying ? 'Jeda Simulasi Tahapan' : 'Putar Simulasi Pembangunan 2027–2038'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-sm transition hover:scale-105"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 pl-0.5" />}
            </button>
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold">{currentPhaseInfo.title}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isDarkHud
                      ? 'bg-teal-500/20 text-teal-300'
                      : 'bg-teal-600/12 text-teal-700'
                  }`}
                >
                  {currentPhaseInfo.years}
                </span>
              </div>
              <p
                className={`text-[11px] ${
                  isDarkHud ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {currentPhaseInfo.subtitle}
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 text-[10.5px] font-semibold sm:flex">
            <span
              className={`flex items-center gap-1 rounded-lg px-2 py-1 ${
                isDarkHud ? 'bg-white/8 text-cyan-300' : 'bg-slate-900/5 text-cyan-700'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              EBT: {currentPhaseInfo.activeEnergyGWp}
            </span>
            <span
              className={`rounded-lg px-2 py-1 ${
                isDarkHud ? 'bg-white/8 text-emerald-300' : 'bg-slate-900/5 text-emerald-700'
              }`}
            >
              Kawasan Aktif: {currentPhaseInfo.activeAreaHa.toLocaleString('id-ID')} Ha
            </span>
          </div>
        </div>

        {/* 4-Stage Interactive Timeline Steps + Range Slider */}
        <div className="mt-2.5 flex flex-col gap-1.5">
          <input
            type="range"
            min={1}
            max={4}
            step={1}
            value={phase}
            onChange={(e) => onChangePhase(parseInt(e.target.value, 10) as PhaseNumber)}
            aria-label="Timeline Pembangunan 2027 hingga 2038"
            className="smart-slider w-full"
            style={{
              background: `linear-gradient(to right, #0d9488 0%, #10b981 ${((phase - 1) / 3) * 100}%, ${
                isDarkHud ? 'rgba(255,255,255,0.14)' : 'rgba(148,163,184,0.35)'
              } ${((phase - 1) / 3) * 100}%, ${
                isDarkHud ? 'rgba(255,255,255,0.14)' : 'rgba(148,163,184,0.35)'
              } 100%)`,
              borderRadius: '9999px',
              height: '6px',
            }}
          />

          <div className="grid grid-cols-4 gap-1">
            {DEVELOPMENT_PHASES.map((p) => {
              const active = phase === p.phase;
              const completed = phase >= p.phase;
              return (
                <button
                  key={p.phase}
                  type="button"
                  onClick={() => onChangePhase(p.phase)}
                  className={`rounded-lg px-1.5 py-1 text-left transition ${
                    active
                      ? isDarkHud
                        ? 'bg-teal-500/20 text-teal-200'
                        : 'bg-teal-600/12 text-teal-800'
                      : completed
                      ? isDarkHud
                        ? 'text-slate-300 hover:bg-white/5'
                        : 'text-slate-700 hover:bg-slate-900/5'
                      : isDarkHud
                      ? 'text-slate-500 hover:bg-white/5'
                      : 'text-slate-400 hover:bg-slate-900/5'
                  }`}
                >
                  <div className="text-[10.5px] font-extrabold leading-tight">
                    Tahap {p.phase}{' '}
                    <span className="font-semibold opacity-80">({p.years})</span>
                  </div>
                  <div className="truncate text-[9.5px] opacity-80">
                    {p.title.split('—')[1]?.trim()}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
};
