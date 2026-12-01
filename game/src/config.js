// Kebun Pala Banda — data inti: tanaman, musim, warga, dan prestasi.
// Satu tempat, satu budaya: kebun rempah di Kepulauan Banda, Maluku.
// Semua angka di sini adalah aturan main, bukan hasil jiplakan.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const COLS = 6;
export const ROWS = 4;
export const PLOT_W = 132;
export const PLOT_H = 96;
export const GARDEN_X = 48;
export const GARDEN_Y = 124;

// Hari: satu musim = 7 hari. Tiga musim berputar sepanjang permainan.
export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  {
    id: 'hujan',
    name: 'Musim Hujan',
    blurb: 'Hujan turun, tanah basah. Kunyit dan jahe tumbuh pesat.',
    sky: '#7fb3d5',
    rainChance: 0.55,
    bonus: ['kunyit', 'jahe'],
    waterDrain: 0,
  },
  {
    id: 'kemarau',
    name: 'Musim Kemarau',
    blurb: 'Matahari terik, air cepat kering. Cabai dan pala justru subur.',
    sky: '#f2c14e',
    rainChance: 0.05,
    bonus: ['cabai', 'pala'],
    waterDrain: 1,
  },
  {
    id: 'peralihan',
    name: 'Musim Peralihan',
    blurb: 'Angin berubah arah. Cengkih dan kemangi paling senang.',
    sky: '#a8c686',
    rainChance: 0.25,
    bonus: ['cengkih', 'kemangi'],
    waterDrain: 0,
  },
];

// Tanaman: jadwal panen berbeda-beda, jadi pilihan "tanam apa sekarang"
// benar-benar berarti. growDays = hari dari benih sampai siap panen.
export const CROPS = {
  kemangi: {
    name: 'Kemangi', latin: 'Ocimum basilicum', growDays: 2, seedCost: 4, sell: 9,
    color: '#3f9e4d', fruit: '#7ed957', stages: 3,
    tip: 'Cepat panen, untung kecil. Modal awal yang aman.',
  },
  cabai: {
    name: 'Cabai Rawit', latin: 'Capsicum frutescens', growDays: 3, seedCost: 8, sell: 20,
    color: '#c0392b', fruit: '#e74c3c', stages: 4,
    tip: 'Pedasnya dicari Pak Amir. Tumbuh cepat di kemarau.',
  },
  kunyit: {
    name: 'Kunyit', latin: 'Curcuma longa', growDays: 4, seedCost: 10, sell: 28,
    color: '#d68910', fruit: '#f39c12', stages: 4,
    tip: 'Rimpang emas dapur Banda. Suka tanah basah.',
  },
  jahe: {
    name: 'Jahe', latin: 'Zingiber officinale', growDays: 5, seedCost: 12, sell: 36,
    color: '#b9770e', fruit: '#d4a017', stages: 5,
    tip: 'Hangat untuk teh sore. Panennya sabar, harganya pantas.',
  },
  cengkih: {
    name: 'Cengkih', latin: 'Syzygium aromaticum', growDays: 6, seedCost: 16, sell: 52,
    color: '#7d3c98', fruit: '#a569bd', stages: 5,
    tip: 'Kuncup ungu yang dulu ditukar emas. Butuh musim peralihan.',
  },
  pala: {
    name: 'Pala', latin: 'Myristica fragrans', growDays: 8, seedCost: 25, sell: 95,
    color: '#6e2c00', fruit: '#e67e22', stages: 5,
    tip: 'Raja rempah Banda. Delapan hari menunggu, sekali panen kaya.',
  },
};
export const CROP_ORDER = ['kemangi', 'cabai', 'kunyit', 'jahe', 'cengkih', 'pala'];

// Warga Banda: lima tokoh dengan cerita dan pesanan. Menyelesaikan pesanan
// mereka adalah jalan utama mendapat koin besar di awal permainan.
export const NPCS = [
  {
    id: 'sari', name: 'Nenek Sari', role: 'Penjual Benih',
    color: '#8e44ad',
    story: 'Menjual benih di pasar Banda sejak 1978. Ia yang mengajari kita berkebun.',
    quest: { crop: 'kunyit', amount: 5, reward: 60, text: 'Anakku, bawakan 5 kunyit untuk jamu tetangga.' },
  },
  {
    id: 'amir', name: 'Pak Amir', role: 'Nelayan',
    color: '#2471a3',
    story: 'Nelayan yang pulang membawa ikan — dan selalu minta sambal cabai rawit.',
    quest: { crop: 'cabai', amount: 8, reward: 70, text: 'Ikan bakar tanpa cabai itu hambar. Bawakan 8 cabai rawit.' },
  },
  {
    id: 'laila', name: 'Laila', role: 'Juru Masak',
    color: '#ca6f1e',
    story: 'Juru masak warung tepi pantai. Lalapan tanpa kemangi bukan lalapan.',
    quest: { crop: 'kemangi', amount: 6, reward: 45, text: 'Warungku kehabisan kemangi. 6 ikat, ya?' },
  },
  {
    id: 'yusuf', name: 'Yusuf', role: 'Pedagang Rempah',
    color: '#b7950b',
    story: 'Pedagang rempah yang kapalnya berlayar sampai ke Jawa dan Eropa.',
    quest: { crop: 'pala', amount: 3, reward: 200, text: 'Tiga biji pala terbaikmu, kubayar mahal. Kapal berangkat lusa.' },
  },
  {
    id: 'dewi', name: 'Dewi', role: 'Guru Sekolah',
    color: '#1e8449',
    story: 'Guru yang mengajak murid-muridnya belajar dari kebun, bukan dari buku saja.',
    quest: { crop: 'semua', amount: 6, reward: 120, text: 'Tunjukkan pada muridku: tanam dan panen keenam tanaman kita.' },
  },
];

// Prestasi: 16 tonggak, dari langkah pertama sampai kebun legendaris.
export const FEATS = [
  { id: 'first_till', name: 'Cangkul Pertama', text: 'Olah sebidang tanah.', check: (s) => s.stats.tilled >= 1 },
  { id: 'first_seed', name: 'Benih Pertama', text: 'Tanam benih pertamamu.', check: (s) => s.stats.planted >= 1 },
  { id: 'first_water', name: 'Siram Pertama', text: 'Siram tanaman dengan kendi.', check: (s) => s.stats.watered >= 1 },
  { id: 'first_harvest', name: 'Panen Perdana', text: 'Panen tanaman pertamamu.', check: (s) => s.stats.harvested >= 1 },
  { id: 'harvest_10', name: 'Tangan Panen', text: 'Panen 10 tanaman.', check: (s) => s.stats.harvested >= 10 },
  { id: 'harvest_50', name: 'Juragan Kebun', text: 'Panen 50 tanaman.', check: (s) => s.stats.harvested >= 50 },
  { id: 'coins_100', name: 'Koin Seratus', text: 'Kumpulkan 100 koin dari panen.', check: (s) => s.stats.earned >= 100 },
  { id: 'coins_500', name: 'Pedagang Banda', text: 'Kumpulkan 500 koin dari panen.', check: (s) => s.stats.earned >= 500 },
  { id: 'quest_1', name: 'Pesanan Pertama', text: 'Selesaikan 1 pesanan warga.', check: (s) => s.stats.questsDone >= 1 },
  { id: 'quest_3', name: 'Sahabat Banda', text: 'Selesaikan 3 pesanan warga.', check: (s) => s.stats.questsDone >= 3 },
  { id: 'quest_5', name: 'Legenda Pasar', text: 'Selesaikan semua pesanan warga.', check: (s) => s.stats.questsDone >= 5 },
  { id: 'all_crops', name: 'Enam Rempah', text: 'Panen keenam jenis tanaman.', check: (s) => CROP_ORDER.every((c) => s.stats.harvestedByCrop[c] > 0) },
  { id: 'full_garden', name: 'Kebun Penuh', text: 'Tanam di semua 24 bedeng sekaligus.', check: (s) => s.stats.maxPlanted >= 24 },
  { id: 'pala_harvest', name: 'Raja Rempah', text: 'Panen pala untuk pertama kali.', check: (s) => (s.stats.harvestedByCrop.pala || 0) >= 1 },
  { id: 'compost_5', name: 'Tangan Subur', text: 'Pupuk kompos 5 kali.', check: (s) => s.stats.composted >= 5 },
  { id: 'day_15', name: 'Dua Pekan', text: 'Bertahan sampai hari ke-15.', check: (s) => s.day >= 15 },
  { id: 'day_30', name: 'Satu Musim Penuh', text: 'Bertahan sampai hari ke-30.', check: (s) => s.day >= 30 },
  { id: 'no_wilt', name: 'Tanpa Layu', text: 'Lewati satu musim tanpa ada tanaman layu.', check: (s) => s.stats.seasonsNoWilt >= 1 },
];

export const COMPOST_COST = 6;      // harga satu karung kompos
export const COMPOST_FERTILITY = 45; // kesuburan yang dipulihkan
export const WATER_PER_POUR = 2;     // air dari sekali siram
export const MAX_WATER = 3;
export const WILT_DAYS = 2;          // hari setelah matang sebelum layu
export const START_COINS = 40;
export const START_SEEDS = { kemangi: 3, cabai: 2, kunyit: 1, jahe: 0, cengkih: 0, pala: 0 };
