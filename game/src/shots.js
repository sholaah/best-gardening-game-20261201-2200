// Adegan screenshot di balik ?shot=start|tend|harvest|feast.
// Setiap adegan memainkan aturan asli dari dunia baru — tanpa jalan pintas —
// supaya tiap gambar adalah apa yang benar-benar dilihat pemain, dan benih
// yang sama selalu memberi gambar yang sama.

import { tillPlot, plantSeed, waterPlot, harvestPlot, endDay, sellAll, buySeed } from './garden.js';

/** Stok benih dan koin untuk adegan: pemain yang sudah lama berkebun. */
function stockUp(state) {
  state.seeds = { kemangi: 12, cabai: 12, kunyit: 12, jahe: 12, cengkih: 12, pala: 12 };
  state.coins = 500;
}

/** Jalankan satu hari penuh: olah semua bedeng, tanam, siram, akhiri hari. */
function playDay(state, crops) {
  for (let i = 0; i < state.plots.length; i += 1) {
    if (!state.plots[i].tilled) tillPlot(state, i);
  }
  for (const cropId of crops) {
    const free = state.plots.findIndex((p) => p.tilled && !p.crop);
    if (free === -1) break;
    state.selectedCrop = cropId;
    plantSeed(state, free);
  }
  for (let i = 0; i < state.plots.length; i += 1) {
    if (state.plots[i].crop) waterPlot(state, i);
  }
  endDay(state);
  state.daySummary = null;
}

/**
 * Atur `state` ke adegan bernama dan kembalikan alat yang sedang dipegang
 * serta apakah toko/help terbuka — persis seperti yang digambar.
 */
export function stageShot(name, state) {
  if (name === 'tend') {
    // Tengah musim hujan: bedeng penuh tanaman di berbagai tahap tumbuh,
    // kendi di tangan, siap menyiram.
    stockUp(state);
    playDay(state, ['kemangi', 'kemangi', 'cabai', 'cabai', 'kunyit', 'kunyit', 'jahe', 'jahe', 'cengkih', 'cengkih', 'pala', 'pala']);
    playDay(state, ['kemangi', 'cabai', 'kunyit', 'jahe', 'cengkih', 'pala', 'kemangi', 'cabai', 'kunyit', 'jahe', 'cengkih', 'pala']);
    state.tool = 'water';
    return { tool: 'water', showShop: false, showHelp: false };
  }
  if (name === 'harvest') {
    // Hari panen: kemangi, cabai, dan kunyit matang; kalender menunjukkan
    // musim hujan; gudang mulai terisi; satu pesanan warga hampir selesai.
    stockUp(state);
    playDay(state, ['kemangi', 'kemangi', 'cabai', 'cabai', 'kunyit', 'kunyit', 'jahe', 'jahe', 'cengkih', 'cengkih', 'pala', 'pala']);
    playDay(state, ['kemangi', 'cabai', 'kunyit', 'jahe', 'cengkih', 'pala', 'kemangi', 'cabai', 'kunyit', 'jahe', 'cengkih', 'pala']);
    endDay(state);
    state.daySummary = null;
    for (let i = 0; i < 12; i += 1) waterPlot(state, i);
    state.tool = 'harvest';
    return { tool: 'harvest', showShop: false, showHelp: false };
  }
  if (name === 'feast') {
    // Pesta panen: tanaman matang dipanen dan dijual, koin terkumpul,
    // toko benih Nenek Sari terbuka untuk belanja musim berikutnya.
    stockUp(state);
    playDay(state, ['kemangi', 'kemangi', 'cabai', 'cabai', 'kunyit', 'kunyit', 'jahe', 'jahe', 'cengkih', 'cengkih', 'pala', 'pala']);
    playDay(state, ['kemangi', 'cabai', 'kunyit', 'jahe', 'cengkih', 'pala', 'kemangi', 'cabai', 'kunyit', 'jahe', 'cengkih', 'pala']);
    endDay(state);
    state.daySummary = null;
    for (let i = 0; i < 24; i += 1) harvestPlot(state, i);
    sellAll(state);
    buySeed(state, 'pala');
    state.tool = 'plant';
    return { tool: 'plant', showShop: true, showHelp: false };
  }
  // start: hari pertama, tiga bedeng baru dicangkul, benih kemangi dipilih.
  tillPlot(state, 0);
  tillPlot(state, 1);
  tillPlot(state, 2);
  state.selectedCrop = 'kemangi';
  state.tool = 'plant';
  return { tool: 'plant', showShop: false, showHelp: false };
}
