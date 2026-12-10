import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  Coins,
  Footprints,
  Landmark,
  Leaf,
  Map,
  ShieldCheck,
  TrendingUp,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  DISTRICT_LIST,
  DistrictId,
  LightingMode,
  PROJECT_METRICS,
  SMART_PILLARS,
} from '../../data/cityData';

interface ProjectOverviewModalProps {
  open: boolean;
  lightingMode: LightingMode;
  onClose: () => void;
  onSelectDistrict: (id: DistrictId) => void;
}

const PILLAR_ICONS: Record<string, React.ReactNode> = {
  environment: <Leaf className="h-4 w-4" />,
  living: <Building2 className="h-4 w-4" />,
  economy: <TrendingUp className="h-4 w-4" />,
  governance: <Landmark className="h-4 w-4" />,
  society: <Users className="h-4 w-4" />,
};

export const ProjectOverviewModal: React.FC<ProjectOverviewModalProps> = ({
  open,
  lightingMode,
  onClose,
  onSelectDistrict,
}) => {
  const isDarkHud = lightingMode !== 'siang';
  const costRatioPct = Math.round(
    (PROJECT_METRICS.estimatedCostTrillion / PROJECT_METRICS.sbnCeilingTrillion) * 100
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={`flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border shadow-2xl backdrop-blur-2xl ${
              isDarkHud
                ? 'border-white/15 bg-slate-950/92 text-slate-100'
                : 'border-white/80 bg-white/94 text-slate-800'
            }`}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/15 bg-gradient-to-r from-teal-600 via-cyan-600 to-sky-700 p-5 text-white">
              <div>
                <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Ringkasan Eksekutif & Investasi Master Plan
                </div>
                <h2 className="text-xl font-extrabold tracking-tight">
                  {PROJECT_METRICS.cityName}
                </h2>
                <p className="mt-0.5 text-xs text-cyan-100">
                  Kota Pesisir Pintar 2.500 Hektare — Tangguh Banjir Rob, Surplus Energi Bersih &amp; Ekonomi Sirkular (2027–2038)
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup ringkasan proyek"
                className="rounded-xl bg-black/20 p-2 text-white transition hover:bg-black/35"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex flex-col gap-5 overflow-y-auto p-5">
              {/* Top 4 Key Performance & Investment Cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {/* 1. Total Luas */}
                <div
                  className={`rounded-2xl border p-3.5 ${
                    isDarkHud
                      ? 'border-white/10 bg-white/5'
                      : 'border-slate-200 bg-slate-50/80'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-teal-500">
                    <span>Total Luas Kawasan</span>
                    <Map className="h-4 w-4" />
                  </div>
                  <div className="mt-1.5 text-2xl font-extrabold">2.500 Ha</div>
                  <p className="mt-0.5 text-[11px] opacity-75">
                    6 zonasi terintegrasi dari laut hingga daratan
                  </p>
                </div>

                {/* 2. Estimasi Biaya Pokok vs Plafon SBN */}
                <div
                  className={`rounded-2xl border p-3.5 ${
                    isDarkHud
                      ? 'border-emerald-500/25 bg-emerald-500/10'
                      : 'border-emerald-200 bg-emerald-50/75'
                  }`}
                >
                  <div
                    className={`flex items-center justify-between text-xs font-bold ${
                      isDarkHud ? 'text-emerald-300' : 'text-emerald-700'
                    }`}
                  >
                    <span>Estimasi Biaya Pokok</span>
                    <Coins className="h-4 w-4" />
                  </div>
                  <div className="mt-1.5 text-2xl font-extrabold">Rp159 T</div>
                  <div
                    className={`mt-1.5 h-1.5 w-full overflow-hidden rounded-full ${
                      isDarkHud ? 'bg-white/10' : 'bg-slate-900/10'
                    }`}
                  >
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${costRatioPct}%` }}
                    />
                  </div>
                  <p
                    className={`mt-1 text-[10.5px] font-semibold ${
                      isDarkHud ? 'text-emerald-300' : 'text-emerald-700'
                    }`}
                  >
                    Di bawah plafon SBN Rp200 T (ruang fiskal Rp41 T)
                  </p>
                </div>

                {/* 3. Target Mobilitas */}
                <div
                  className={`rounded-2xl border p-3.5 ${
                    isDarkHud
                      ? 'border-white/10 bg-white/5'
                      : 'border-slate-200 bg-slate-50/80'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-sky-500">
                    <span>Mobilitas Aktif &amp; Transit</span>
                    <Footprints className="h-4 w-4" />
                  </div>
                  <div className="mt-1.5 text-2xl font-extrabold">≥ 50%</div>
                  <p className="mt-0.5 text-[11px] opacity-75">
                    BRT Listrik, Komuter Surabaya–Gresik, sepeda &amp; pedestrian
                  </p>
                </div>

                {/* 4. Energi Positif */}
                <div
                  className={`rounded-2xl border p-3.5 ${
                    isDarkHud
                      ? 'border-white/10 bg-white/5'
                      : 'border-slate-200 bg-slate-50/80'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-amber-500">
                    <span>Surplus Energi Bersih</span>
                    <Zap className="h-4 w-4" />
                  </div>
                  <div className="mt-1.5 text-2xl font-extrabold">100–130%</div>
                  <p className="mt-0.5 text-[11px] opacity-75">
                    ±1 GWp • 1,3–1,5 TWh/thn • BESS ±500 MWh
                  </p>
                </div>
              </div>

              {/* Interactive Spatial Allocation Bar (2,500 Ha Breakdown) */}
              <div
                className={`rounded-2xl border p-4 ${
                  isDarkHud
                    ? 'border-white/10 bg-white/5'
                    : 'border-slate-200 bg-slate-50/80'
                }`}
              >
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider">
                    Distribusi Tata Ruang Pesisir (2.500 Hektare)
                  </h3>
                  <span className="text-[11px] opacity-70">
                    Klik kawasan di bawah untuk meninjau lokasi pada peta 3D
                  </span>
                </div>

                {/* Stacked Bar */}
                <div className="flex h-4 w-full overflow-hidden rounded-full shadow-inner">
                  {DISTRICT_LIST.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      title={`${d.name}: ±${d.areaHa} Ha (${d.areaShare}%)`}
                      onClick={() => {
                        onClose();
                        onSelectDistrict(d.id);
                      }}
                      className="h-full transition-opacity hover:opacity-80"
                      style={{
                        width: `${d.areaShare}%`,
                        backgroundColor: d.accentColor,
                      }}
                    />
                  ))}
                </div>

                {/* Legend Chips */}
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {DISTRICT_LIST.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectDistrict(d.id);
                      }}
                      className={`flex items-center justify-between rounded-xl border px-2.5 py-1.5 text-left text-xs transition hover:scale-[1.01] ${
                        isDarkHud
                          ? 'border-white/10 bg-white/5 hover:bg-white/10'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: d.accentColor }}
                        />
                        <span className="truncate font-semibold">{d.shortName}</span>
                      </div>
                      <span className="ml-2 shrink-0 text-[11px] font-bold opacity-80">
                        ±{d.areaHa} Ha
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 5 Pilar Utama Smart City */}
              <div>
                <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider">
                  5 Pilar Utama Gresik Resilient Circular Harbor City
                </h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {SMART_PILLARS.map((pillar) => (
                    <div
                      key={pillar.id}
                      className={`flex flex-col justify-between rounded-2xl border p-3.5 ${
                        isDarkHud
                          ? 'border-white/10 bg-white/5'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div>
                        <div className="mb-2 flex items-center gap-2">
                          <span
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-white"
                            style={{ backgroundColor: pillar.color }}
                          >
                            {PILLAR_ICONS[pillar.id]}
                          </span>
                          <div className="leading-tight">
                            <div className="text-xs font-extrabold">{pillar.name}</div>
                            <div className="text-[10.5px] opacity-75">{pillar.subtitle}</div>
                          </div>
                        </div>
                        <p className="text-[11.5px] leading-relaxed opacity-85">
                          {pillar.summary}
                        </p>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {pillar.metrics.map((m) => (
                          <span
                            key={m}
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                              isDarkHud
                                ? 'bg-white/10 text-slate-200'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
