export type DistrictId =
  | 'coastal-defense'
  | 'eco-residential'
  | 'transit-core'
  | 'circular-hub'
  | 'green-industry'
  | 'civic-hub';

export type CameraPresetId =
  | 'overview'
  | 'coastal-defense'
  | 'transit-core'
  | 'circular-hub'
  | 'eco-residential'
  | 'top-down';

export type LightingMode = 'siang' | 'senja' | 'malam';

export type PhaseNumber = 1 | 2 | 3 | 4;

export interface OverlayState {
  floodRisk: boolean;
  smartGrid: boolean;
  circularEconomy: boolean;
  showPins: boolean;
}

export interface SustainabilityIndicator {
  label: string;
  value: string;
  progress: number;
}

export interface DistrictInfo {
  id: DistrictId;
  name: string;
  shortName: string;
  tagline: string;
  areaHa: number;
  areaShare: number; // % of 2,500 Ha
  accentColor: string;
  badgeBg: string;
  startPhase: PhaseNumber;
  pinPosition: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  mainFunction: string;
  description: string;
  smartFeatures: string[];
  sustainability: SustainabilityIndicator[];
  highlights: { label: string; value: string }[];
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
  districtId?: DistrictId;
}

export interface PhaseInfo {
  phase: PhaseNumber;
  years: string;
  title: string;
  subtitle: string;
  description: string;
  milestones: string[];
  completionPct: number;
  activeEnergyGWp: string;
  activeAreaHa: number;
}

export interface SmartPillar {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  summary: string;
  metrics: string[];
}

export const DISTRICTS: Record<DistrictId, DistrictInfo> = {
  'coastal-defense': {
    id: 'coastal-defense',
    name: 'Sabuk Biru-Hijau & Pertahanan Pesisir',
    shortName: 'Pertahanan Pesisir',
    tagline: 'Benteng Alami & Energi Surya Apung',
    areaHa: 600,
    areaShare: 24,
    accentColor: '#0ea5e9',
    badgeBg: 'from-sky-500 to-teal-500',
    startPhase: 2,
    pinPosition: [-14, 7.2, 20.5],
    cameraPosition: [-16, 20, 56],
    cameraTarget: [-14, 1.5, 22],
    mainFunction:
      'Sistem pertahanan pesisir berlapis berbasis alam dan rekayasa hidraulik untuk meredam banjir rob ekstrem hingga +1,5 m sekaligus memproduksi listrik surya skala utilitas.',
    description:
      'Mengintegrasikan sabuk hutan mangrove rapat sebagai pemecah gelombang alami, tanggul hijau multifungsi dengan jalur sepeda pesisir, sistem polder berpompa IoT otomatis, kanal drainase kota, alun-alun air (Water Square), serta hamparan PLTS Apung di perairan terlindungi.',
    smartFeatures: [
      'Sensor IoT elevasi muka air laut & pasang surut waktu nyata',
      'Pompa polder otomatis terhubung ke Command Center',
      'PLTS Apung berpanel fotovoltaik efisiensi tinggi dengan inverter cerdas',
      'Alun-Alun Air (Water Square) multifungsi sebagai ruang publik & penampung limpasan',
      'Tanggul Hijau dengan koridor jogging, sepeda pesisir, dan penerangan surya',
    ],
    sustainability: [
      { label: 'Reduksi Energi Gelombang oleh Mangrove', value: '72%', progress: 72 },
      { label: 'Ketahanan Banjir Rob Ekstrem (+1,5 m)', value: '100% Aman', progress: 100 },
      { label: 'Kontribusi PLTS Apung terhadap Grid', value: '±620 MWp', progress: 84 },
    ],
    highlights: [
      { label: 'Luas Zona', value: '±600 Ha' },
      { label: 'Tinggi Tanggul', value: '+3,5 m MSL' },
      { label: 'Kapasitas Retensi', value: '4,8 Juta m³' },
    ],
  },
  'eco-residential': {
    id: 'eco-residential',
    name: 'Hunian Eco-Klaster',
    shortName: 'Hunian Eco-Klaster',
    tagline: '4 Klaster TOD Berbasis Energi Surya Atap',
    areaHa: 800,
    areaShare: 32,
    accentColor: '#10b981',
    badgeBg: 'from-emerald-500 to-teal-600',
    startPhase: 2,
    pinPosition: [-31, 9.8, -5.5],
    cameraPosition: [-50, 26, 22],
    cameraTarget: [-29, 2.5, -4],
    mainFunction:
      'Empat klaster hunian vertikal menengah rendah emisi yang seluruhnya berada dalam radius jalan kaki 400–600 meter dari halte BRT Listrik dan Stasiun Komuter.',
    description:
      'Dirancang dengan orientasi ventilasi silang tropis, atap fotovoltaik terintegrasi (Rooftop PV), taman halaman hijau (courtyard) di setiap blok, pemanenan air hujan, serta pemisahan limbah rumah tangga langsung ke jalur sirkular.',
    smartFeatures: [
      'Smart Meter energi & air terhubung ke aplikasi warga',
      'Atap surya (Rooftop PV) berkontribusi langsung ke Smart Grid mikro',
      'Jalur pejalan kaki teduh bebas kendaraan bermotor di dalam klaster',
      'Sistem pemilahan sampah pneumatik menuju Circular Hub',
      'Ruang terbuka hijau komunal & taman serapan air hujan (bioswale)',
    ],
    sustainability: [
      { label: 'Jarak Jalan Kaki ke Transit (≤ 500 m)', value: '95% Unit', progress: 95 },
      { label: 'Cakupan Atap Hijau & Panel Surya', value: '88% Atap', progress: 88 },
      { label: 'Penghematan Air Bersih (Daur Ulang)', value: '45%', progress: 45 },
    ],
    highlights: [
      { label: 'Luas Zona', value: '±800 Ha' },
      { label: 'Jumlah Klaster', value: '4 Eco-Klaster' },
      { label: 'Kapasitas Warga', value: '±140.000 Jiwa' },
    ],
  },
  'transit-core': {
    id: 'transit-core',
    name: 'Transit Core',
    shortName: 'Transit Core',
    tagline: 'Tulang Punggung BRT Listrik & Komuter',
    areaHa: 300,
    areaShare: 12,
    accentColor: '#06b6d4',
    badgeBg: 'from-cyan-500 to-blue-600',
    startPhase: 2,
    pinPosition: [-12, 8.5, 1.5],
    cameraPosition: [-8, 19, 26],
    cameraTarget: [-12, 1.5, -4],
    mainFunction:
      'Tulang punggung mobilitas rendah emisi yang memadukan koridor BRT Listrik khusus, jalur rel Commuter Line Surabaya–Gresik, jalur sepeda terlindungi, dan jaringan SPKLU bertenaga surya.',
    description:
      'Memprioritaskan pergerakan manusia dibanding kendaraan pribadi melalui integrasi antarmoda tanpa hambatan, stasiun transit berteduh hijau, dan pengisian kendaraan listrik berkanopi surya di setiap simpul strategis.',
    smartFeatures: [
      'Armada Bus BRT Listrik gandeng otonom-terbantu dengan prioritas lampu lalu lintas',
      'Stasiun Komuter Terpadu langsung terkoneksi ke poros utama Surabaya–Gresik',
      'Jaringan SPKLU ultra-cepat bertenaga surya & BESS',
      'Jalur sepeda khusus & trotoar teduh berkanopi fotovoltaik',
      'Sistem tiket terpadu digital & informasi kedatangan waktu nyata',
    ],
    sustainability: [
      { label: 'Target Mobilitas Aktif & Transit Publik', value: '≥ 50% Trip', progress: 78 },
      { label: 'Elektrifikasi Armada Angkutan Umum', value: '100% EV', progress: 100 },
      { label: 'Penurunan Emisi Transportasi Urban', value: '-68%', progress: 68 },
    ],
    highlights: [
      { label: 'Luas Zona', value: '±300 Ha' },
      { label: 'Koridor BRT', value: '24 km Khusus' },
      { label: 'Target Moda', value: '≥ 50% Transit' },
    ],
  },
  'circular-hub': {
    id: 'circular-hub',
    name: 'Circular & Energy Hub',
    shortName: 'Circular & Energy Hub',
    tagline: 'Biogas, MRF, Daur Ulang Air & BESS 500 MWh',
    areaHa: 250,
    areaShare: 10,
    accentColor: '#84cc16',
    badgeBg: 'from-lime-500 to-emerald-600',
    startPhase: 2,
    pinPosition: [-29, 9.5, -31.5],
    cameraPosition: [-46, 23, -10],
    cameraTarget: [-29, 2, -31],
    mainFunction:
      'Jantung ekonomi sirkular dan stabilisasi jaringan listrik pintar kota — mengolah limbah organik menjadi biogas, memilah material daur ulang, memurnikan air limbah, serta menyimpan surplus energi dalam BESS ±500 MWh.',
    description:
      'Menerapkan prinsip Urban Resource Exchange: tidak ada limbah yang terbuang ke TPA. Sampah organik dari hunian diubah menjadi listrik dan gas bersih di kubah digester biogas, air limbah dimurnikan kembali untuk industri & irigasi taman, dan baterai 500 MWh menjaga pasokan 24/7.',
    smartFeatures: [
      '4 Kubah Digester Biogas Anaerobik untuk limbah organik kota',
      'Material Recovery Facility (MRF) otomatis berbasis optik AI',
      'Instalasi Pengolahan Air Limbah (IPAL) sirkular berteknologi membran',
      'Battery Energy Storage System (BESS) ±500 MWh terhubung ke Smart Grid',
      'Dasbor neraca sumber daya sirkular waktu nyata antar kawasan',
    ],
    sustainability: [
      { label: 'Pengalihan Sampah dari TPA (Zero Waste)', value: '92%', progress: 92 },
      { label: 'Daur Ulang Air Limbah Menjadi Air Industri', value: '85%', progress: 85 },
      { label: 'Cadangan Penyimpanan Energi (BESS)', value: '±500 MWh', progress: 96 },
    ],
    highlights: [
      { label: 'Luas Zona', value: '±250 Ha' },
      { label: 'Kapasitas BESS', value: '±500 MWh' },
      { label: 'Surplus Energi', value: '100–130%' },
    ],
  },
  'green-industry': {
    id: 'green-industry',
    name: 'Industri Hijau & Tech Park',
    shortName: 'Industri & Pelabuhan',
    tagline: 'Manufaktur Bersih, Tech Park & Pelabuhan Hijau',
    areaHa: 350,
    areaShare: 14,
    accentColor: '#f59e0b',
    badgeBg: 'from-amber-500 to-orange-600',
    startPhase: 3,
    pinPosition: [35, 10.5, 1.5],
    cameraPosition: [58, 25, 34],
    cameraTarget: [34, 2, 4],
    mainFunction:
      'Kawasan industri manufaktur bersih, pusat inovasi teknologi maritim, dan pelabuhan pesisir kompak bertenaga listrik darat (shore power) untuk logistik rendah karbon.',
    description:
      'Menghubungkan simpul maritim Gresik dengan ekosistem industri hijau berbasis simbiosis industri: menggunakan pasokan air daur ulang dan listrik surya surplus dari Smart Grid, dengan crane kontainer listrik dan kapal kargo hijau di dermaga kompak.',
    smartFeatures: [
      'Crane kontainer STS bertenaga listrik penuh & truk pelabuhan nol emisi',
      'Fasilitas Shore Power (listrik dermaga) agar kapal kargo bebas asap saat sandar',
      'Gedung industri & Tech Park bersertifikasi bangunan hijau dengan atap PV',
      'Simbiosis industri berbasis pertukaran panas, air daur ulang, dan bahan baku sekunder',
      'Pelacakan logistik pelabuhan pintar berbasis IoT & Digital Twin',
    ],
    sustainability: [
      { label: 'Pasokan Energi Bersih Kawasan Industri', value: '100% EBT', progress: 100 },
      { label: 'Elektrifikasi Operasi Pelabuhan', value: '90%', progress: 90 },
      { label: 'Pemanfaatan Air Daur Ulang Industri', value: '78%', progress: 78 },
    ],
    highlights: [
      { label: 'Luas Zona', value: '±350 Ha' },
      { label: 'Dermaga Hijau', value: '3 Crane STS' },
      { label: 'Tenaga Kerja', value: '±65.000 Talenta' },
    ],
  },
  'civic-hub': {
    id: 'civic-hub',
    name: 'Civic & Knowledge Hub',
    shortName: 'Civic & Knowledge',
    tagline: 'Command Center, RS Cerdas & Kampus Riset',
    areaHa: 200,
    areaShare: 8,
    accentColor: '#6366f1',
    badgeBg: 'from-indigo-500 to-violet-600',
    startPhase: 3,
    pinPosition: [1.5, 11.2, -6],
    cameraPosition: [18, 22, 24],
    cameraTarget: [1.5, 3, -6],
    mainFunction:
      'Pusat tata kelola kota pintar, layanan kesehatan terintegrasi, riset inovasi pesisir, serta ruang publik hijau utama yang menyatukan seluruh warga Gresik Resilient Circular Harbor City.',
    description:
      'Menghadirkan gedung Smart City Command Center ikonik sebagai otak operasional sensor IoT kota, Rumah Sakit Cerdas dengan taman pemulihan hijau dan helipad darurat, kompleks riset & edukasi maritim-energi, serta Alun-Alun Hijau yang terhubung langsung dengan Water Square.',
    smartFeatures: [
      'Smart City Command Center berbasis Digital Twin & peringatan dini bencana',
      'Rumah Sakit Cerdas terintegrasi telemedisin dan respons darurat cepat',
      'Pusat Riset & Edukasi Energi Terbarukan dan Ekologi Pesisir',
      'Alun-Alun Hijau interaktif dengan Wi-Fi publik, sensor kualitas udara, dan amfiteater',
      'Layanan publik digital terpadu berbasis tata kelola transparan',
    ],
    sustainability: [
      { label: 'Digitalisasi Layanan Publik Terpadu', value: '98%', progress: 98 },
      { label: 'Kinerja Bangunan Net-Zero Civic', value: '100%', progress: 100 },
      { label: 'Akses Ruang Terbuka Publik Hijau', value: '100% Warga', progress: 100 },
    ],
    highlights: [
      { label: 'Luas Zona', value: '±200 Ha' },
      { label: 'Pusat Kendali', value: '24/7 IoT Twin' },
      { label: 'RTH Inti', value: '42% Kawasan' },
    ],
  },
};

export const DISTRICT_LIST: DistrictInfo[] = Object.values(DISTRICTS);

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Tampilan Utama',
    shortLabel: 'Utama',
    position: [56, 44, 70],
    target: [-2, 0, 2],
  },
  {
    id: 'coastal-defense',
    label: 'Pertahanan Pesisir',
    shortLabel: 'Pesisir',
    position: [-14, 21, 58],
    target: [-14, 1.5, 22],
    districtId: 'coastal-defense',
  },
  {
    id: 'transit-core',
    label: 'Transit Core',
    shortLabel: 'Transit',
    position: [-6, 18, 25],
    target: [-11, 1.5, -5],
    districtId: 'transit-core',
  },
  {
    id: 'circular-hub',
    label: 'Circular & Energy Hub',
    shortLabel: 'Circular Hub',
    position: [-46, 22, -9],
    target: [-29, 2, -31],
    districtId: 'circular-hub',
  },
  {
    id: 'eco-residential',
    label: 'Hunian',
    shortLabel: 'Hunian',
    position: [-50, 25, 21],
    target: [-29, 2.5, -4],
    districtId: 'eco-residential',
  },
  {
    id: 'top-down',
    label: 'Top-Down Peta',
    shortLabel: 'Peta Atas',
    position: [0, 96, 16],
    target: [0, 0, -2],
  },
];

export const DEVELOPMENT_PHASES: PhaseInfo[] = [
  {
    phase: 1,
    years: '2027',
    title: 'Tahap 1 — Persiapan',
    subtitle: 'Pemetaan Zonasi & Garis Pantai',
    description:
      'Penyiapan lahan terukur seluas 2.500 Ha, pemetaan zonasi makro, penataan batas garis pantai, dan pembentukan jaringan kanal drainase induk.',
    milestones: [
      'Pemetaan detail zonasi 6 kawasan utama (2.500 Ha)',
      'Stabilisasi garis pantai & survei geoteknik pesisir',
      'Pengerukan awal jalur kanal drainase & cekungan polder',
    ],
    completionPct: 12,
    activeEnergyGWp: '0,05 GWp',
    activeAreaHa: 320,
  },
  {
    phase: 2,
    years: '2028–2031',
    title: 'Tahap 2 — Fondasi',
    subtitle: 'Pertahanan Rob, PLTS Awal & Hunian 1',
    description:
      'Pembangunan sistem pertahanan pesisir (tanggul hijau, sabuk mangrove, polder, Water Square), PLTS Apung tahap awal, MRF & digester biogas inti, jalur BRT awal, serta Hunian Eco-Klaster Tahap 1.',
    milestones: [
      'Tanggul Hijau + Sabuk Mangrove + Polder IoT & Water Square',
      'PLTS Apung Tahap 1 (±400 MWp) & BESS awal',
      'Koridor BRT Listrik awal, MRF & Biogas, Hunian Klaster 1',
    ],
    completionPct: 45,
    activeEnergyGWp: '0,42 GWp',
    activeAreaHa: 1180,
  },
  {
    phase: 3,
    years: '2032–2035',
    title: 'Tahap 3 — Pertumbuhan',
    subtitle: 'BRT Penuh, Komuter, Tech Park & Civic Hub',
    description:
      'Perluasan Hunian Tahap 2 & 3, pengoperasian penuh BRT & Commuter Line Surabaya–Gresik, jaringan SPKLU, kawasan Tech Park & Industri Hijau, serta Rumah Sakit Cerdas & Civic Hub.',
    milestones: [
      'Hunian Eco-Klaster Tahap 2 & 3 + ekspansi Rooftop PV',
      'BRT Penuh, Jalur Commuter Line Surabaya–Gresik & SPKLU',
      'Command Center, RS Cerdas, Kampus Riset & Tech Park',
    ],
    completionPct: 78,
    activeEnergyGWp: '0,76 GWp',
    activeAreaHa: 2050,
  },
  {
    phase: 4,
    years: '2036–2038',
    title: 'Tahap 4 — Pematangan',
    subtitle: 'Kota Penuh, Pelabuhan Hijau & Surplus Energi',
    description:
      'Seluruh 2.500 Ha kawasan beroperasi penuh: kapasitas PLTS Apung maksimal (±1 GWp total kota), Pelabuhan Hijau terintegrasi, Hunian Tahap 4, dan kawasan wisata pesisir berkelanjutan.',
    milestones: [
      'PLTS Apung kapasitas penuh — Surplus energi bersih 100–130%',
      'Pelabuhan Hijau dengan 3 Crane STS listrik & kapal kargo hijau',
      'Hunian Tahap 4 & koridor promenade wisata pesisir aktif penuh',
    ],
    completionPct: 100,
    activeEnergyGWp: '±1,02 GWp',
    activeAreaHa: 2500,
  },
];

export const SMART_PILLARS: SmartPillar[] = [
  {
    id: 'environment',
    name: 'Smart Environment',
    subtitle: 'Tangguh Rob & Surplus Energi Bersih',
    color: '#10b981',
    summary:
      'Pertahanan pesisir berlapis berbasis mangrove, tanggul hijau, polder IoT, serta jaringan energi surya & biogas dengan surplus produksi 100–130%.',
    metrics: ['±1 GWp Energi Bersih', '1,3–1,5 TWh/tahun', 'Aman Rob +1,5 m'],
  },
  {
    id: 'living',
    name: 'Smart Living',
    subtitle: 'Hunian Eco-Klaster & Mobilitas Aktif',
    color: '#0ea5e9',
    summary:
      'Empat klaster hunian TOD dalam radius jalan kaki ke BRT Listrik dan Komuter, dilengkapi layanan Rumah Sakit Cerdas dan ruang publik hijau adaptif air.',
    metrics: ['≥ 50% Mobilitas Aktif & Transit', '4 Klaster TOD', 'Water Square & RTH'],
  },
  {
    id: 'economy',
    name: 'Smart Economy',
    subtitle: 'Ekonomi Sirkular & Pelabuhan Hijau',
    color: '#f59e0b',
    summary:
      'Kawasan Industri Hijau, Tech Park, dan Pelabuhan rendah emisi yang terhubung langsung dengan Circular Hub melalui pertukaran air, energi, dan material.',
    metrics: ['±500 MWh BESS', 'Urban Resource Exchange', 'Pelabuhan Nol Emisi'],
  },
  {
    id: 'governance',
    name: 'Smart Governance',
    subtitle: 'Command Center & Pengelolaan Digital Twin',
    color: '#6366f1',
    summary:
      'Pusat kendali terpadu berbasis Digital Twin dan sensor IoT untuk peringatan dini pasang surut, kendali pompa polder otomatis, dan efisiensi investasi publik.',
    metrics: ['Biaya Rp159 T (< Plafon Rp200 T)', 'Sensor IoT 24/7', 'Layanan Terpadu'],
  },
  {
    id: 'society',
    name: 'Smart Society',
    subtitle: 'Komunitas Pesisir Cerdas & Inklusif',
    color: '#ec4899',
    summary:
      'Ekosistem riset, pendidikan vokasi energi & maritim, ruang publik pesisir inklusif, serta partisipasi warga dalam pemilahan limbah dan gaya hidup rendah karbon.',
    metrics: ['Kampus Riset & Edukasi', 'Promenade Wisata Pesisir', 'Budaya Sirkular'],
  },
];

export const PROJECT_METRICS = {
  cityName: 'Gresik Resilient Circular Harbor City',
  totalAreaHa: 2500,
  estimatedCostTrillion: 159,
  sbnCeilingTrillion: 200,
  fiscalHeadroomTrillion: 41,
  activeMobilityTargetPct: 50,
  energyCapacityGWp: '±1 GWp',
  annualProductionTWh: '1,3–1,5 TWh/thn',
  energySurplusPct: '100–130%',
  bessCapacityMWh: '±500 MWh',
};
