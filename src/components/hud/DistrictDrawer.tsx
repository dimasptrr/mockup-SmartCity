import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Compass,
  Focus,
  Leaf,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DISTRICTS,
  DistrictId,
  LightingMode,
  PhaseNumber,
} from '../../data/cityData';

interface DistrictDrawerProps {
  selectedDistrict: DistrictId | null;
  phase: PhaseNumber;
  lightingMode: LightingMode;
  onClose: () => void;
  onFocusDistrict: (id: DistrictId) => void;
  onResetOverview: () => void;
}

export const DistrictDrawer: React.FC<DistrictDrawerProps> = ({
  selectedDistrict,
  phase,
  lightingMode,
  onClose,
  onFocusDistrict,
  onResetOverview,
}) => {
  const isDarkHud = lightingMode !== 'siang';
  const district = selectedDistrict ? DISTRICTS[selectedDistrict] : null;

  const glassClass = isDarkHud
    ? 'border-white/15 bg-slate-950/80 text-slate-100 shadow-[0_18px_46px_rgba(2,6,23,0.55)]'
    : 'border-white/75 bg-white/86 text-slate-800 shadow-[0_18px_46px_rgba(15,23,42,0.14)]';

  const cardClass = isDarkHud
    ? 'border-white/10 bg-white/5'
    : 'border-slate-200/80 bg-slate-50/85';

  return (
    <AnimatePresence>
      {district && (
        <motion.aside
          key={district.id}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          className={`pointer-events-auto fixed right-4 top-[84px] z-20 flex max-h-[calc(100vh-205px)] w-[348px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border backdrop-blur-xl ${glassClass}`}
        >
          {/* Header Banner with Accent Gradient */}
          <div className={`relative bg-gradient-to-r ${district.badgeBg} p-4 text-white`}>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel kawasan"
              className="absolute right-3 top-3 rounded-lg bg-black/20 p-1.5 text-white/90 transition hover:bg-black/35"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mb-1.5 flex items-center gap-2">
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10.5px] font-bold backdrop-blur-sm">
                ±{district.areaHa} Ha • {district.areaShare}% Kawasan
              </span>
              <span className="rounded-full bg-black/20 px-2 py-0.5 text-[10px] font-semibold">
                {phase >= district.startPhase
                  ? 'Aktif di Peta'
                  : `Mulai Tahap ${district.startPhase}`}
              </span>
            </div>
            <h2 className="pr-7 text-base font-extrabold leading-snug">{district.name}</h2>
            <p className="mt-0.5 text-xs text-white/90">{district.tagline}</p>
          </div>

          {/* Scrollable Detail Content */}
          <div className="flex flex-col gap-3.5 overflow-y-auto p-4">
            {/* 3 Quick Highlight KPI Chips */}
            <div className="grid grid-cols-3 gap-2">
              {district.highlights.map((h) => (
                <div
                  key={h.label}
                  className={`rounded-xl border px-2.5 py-2 text-center ${cardClass}`}
                >
                  <div
                    className={`text-[9.5px] font-semibold uppercase tracking-wide ${
                      isDarkHud ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {h.label}
                  </div>
                  <div className="mt-0.5 text-xs font-extrabold">{h.value}</div>
                </div>
              ))}
            </div>

            {/* Fungsi Utama */}
            <div>
              <h3
                className={`mb-1 text-[10.5px] font-extrabold uppercase tracking-wider ${
                  isDarkHud ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Fungsi Utama Kawasan
              </h3>
              <p className="text-xs font-medium leading-relaxed">{district.mainFunction}</p>
              <p
                className={`mt-1.5 text-[11.5px] leading-relaxed ${
                  isDarkHud ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                {district.description}
              </p>
            </div>

            {/* Fitur Smart City */}
            <div className={`rounded-xl border p-3 ${cardClass}`}>
              <div className="mb-2 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-teal-500" />
                <h3 className="text-xs font-bold">Fitur Smart City Unggulan</h3>
              </div>
              <ul className="flex flex-col gap-1.5">
                {district.smartFeatures.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-[11.5px] leading-snug">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: district.accentColor }}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Indikator Keberlanjutan */}
            <div>
              <div className="mb-2 flex items-center gap-1.5">
                <Leaf className="h-3.5 w-3.5 text-emerald-500" />
                <h3 className="text-xs font-bold">Indikator Keberlanjutan</h3>
              </div>
              <div className="flex flex-col gap-2.5">
                {district.sustainability.map((ind) => (
                  <div key={ind.label}>
                    <div className="mb-1 flex items-center justify-between text-[11px]">
                      <span className={isDarkHud ? 'text-slate-300' : 'text-slate-600'}>
                        {ind.label}
                      </span>
                      <span className="font-bold">{ind.value}</span>
                    </div>
                    <div
                      className={`h-1.5 w-full overflow-hidden rounded-full ${
                        isDarkHud ? 'bg-white/10' : 'bg-slate-200'
                      }`}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${ind.progress}%` }}
                        transition={{ duration: 0.55, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: district.accentColor }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Drawer Footer Actions */}
          <div
            className={`flex items-center gap-2 border-t p-3 ${
              isDarkHud ? 'border-white/10 bg-white/5' : 'border-slate-200/80 bg-slate-50/70'
            }`}
          >
            <button
              type="button"
              onClick={() => onFocusDistrict(district.id)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-teal-500"
            >
              <Focus className="h-3.5 w-3.5" />
              <span>Fokus Kamera</span>
            </button>
            <button
              type="button"
              onClick={onResetOverview}
              className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                isDarkHud
                  ? 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Utama</span>
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
