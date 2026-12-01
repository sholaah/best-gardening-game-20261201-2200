// Keadaan permainan: kebun, dompet, kalender, warga, dan prestasi.
// Semua aturan tumbuh, layu, dan musim tinggal di sini dan di garden.js.

import {
  COLS, ROWS, CROPS, CROP_ORDER, NPCS, SEASONS, DAYS_PER_SEASON,
  START_COINS, START_SEEDS, FEATS,
} from './config.js';

/** Satu bedeng kosong: tanah belum diolah, tanpa tanaman. */
export function emptyPlot() {
  return {
    tilled: false,
    crop: null,      // kunci CROPS, atau null
    growth: 0,       // hari pertumbuhan yang sudah dilewati
    water: 0,        // 0..3, dibawa antar hari
    fertility: 60,   // 0..100, turun saat panen
    matureDays: 0,   // hari sejak matang (untuk layu)
    wilted: false,
  };
}

/** Keadaan awal: kebun kosong, koin seadanya, hari pertama musim hujan. */
export function newGame(seed) {
  const plots = [];
  for (let i = 0; i < COLS * ROWS; i += 1) plots.push(emptyPlot());
  const harvestedByCrop = {};
  for (const c of CROP_ORDER) harvestedByCrop[c] = 0;
  return {
    seed,
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: {}, // panen yang disimpan, per tanaman
    plots,
    tool: 'till',
    selectedCrop: 'kemangi',
    quests: NPCS.map((n) => ({ id: n.id, done: false, progress: 0 })),
    feats: FEATS.map((f) => ({ id: f.id, unlocked: false })),
    stats: {
      tilled: 0, planted: 0, watered: 0, harvested: 0,
      earned: 0, questsDone: 0, composted: 0, wilted: 0,
      maxPlanted: 0, seasonsNoWilt: 0, harvestedByCrop,
    },
    rainToday: false,
    message: 'Selamat datang di Kebun Pala Banda! Cangkul tanah, tanam benih, siram tiap hari.',
    messageAge: 0,
    daySummary: null, // ringkasan malam hari, ditutup dengan klik / tombol
    over: false,
  };
}

/** Musim yang sedang berjalan pada hari ke-`day`. */
export function seasonForDay(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[index];
}

/** Nomor hari di dalam musimnya (1..7). */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Harga jual panen: harga dasar, naik bila musim menyukai tanaman itu. */
export function sellPrice(cropId, day) {
  const season = seasonForDay(day);
  const base = CROPS[cropId].sell;
  return season.bonus.includes(cropId) ? Math.round(base * 1.5) : base;
}

/** Periksa prestasi yang baru tercapai; kembalikan daftar yang baru terbuka. */
export function checkFeats(state) {
  const fresh = [];
  for (let i = 0; i < FEATS.length; i += 1) {
    if (!state.feats[i].unlocked && FEATS[i].check(state)) {
      state.feats[i].unlocked = true;
      fresh.push(FEATS[i]);
    }
  }
  return fresh;
}
