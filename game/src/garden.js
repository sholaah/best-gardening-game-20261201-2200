// Aturan kebun: olah, tanam, siram, panen, dan pergantian hari.
// Air dan kesuburan tanah dibawa antar hari — itulah inti permainannya:
// tanaman hanya tumbuh bila disiram, dan tanah yang dipanen harus dipupuk.

import {
  CROPS, COMPOST_COST, COMPOST_FERTILITY, WATER_PER_POUR, MAX_WATER,
  WILT_DAYS, DAYS_PER_SEASON, SEASONS,
} from './config.js';
import { seasonForDay, dayInSeason, sellPrice, checkFeats } from './state.js';
import { mulberry32 } from './random.js';

/** Bedeng ke-`index` sedang ditanami apa, atau null. */
export function plotCrop(plot) {
  return plot.crop ? CROPS[plot.crop] : null;
}

/** Apakah tanaman di bedeng ini sudah siap panen? */
export function isMature(plot) {
  return plot.crop !== null && plot.growth >= CROPS[plot.crop].growDays;
}

/** Tahap gambar tanaman (0 = benih .. N = matang), untuk render. */
export function growthStage(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  if (plot.wilted) return crop.stages; // tahap layu, digambar terpisah
  const frac = plot.growth / crop.growDays;
  return Math.min(crop.stages - 1, Math.floor(frac * crop.stages));
}

function say(state, text) {
  state.message = text;
  state.messageAge = 0;
}

/** Cangkul: olah tanah kosong supaya bisa ditanami. */
export function tillPlot(state, index) {
  const plot = state.plots[index];
  if (plot.tilled) { say(state, 'Bedeng ini sudah diolah. Pilih benih untuk menanam.'); return false; }
  plot.tilled = true;
  state.stats.tilled += 1;
  say(state, 'Tanah diolah. Sekarang tanam benih di bedeng ini.');
  return true;
}

/** Tanam benih pilihan ke bedeng yang sudah diolah. */
export function plantSeed(state, index) {
  const plot = state.plots[index];
  const cropId = state.selectedCrop;
  if (!plot.tilled) { say(state, 'Cangkul dulu bedengnya sebelum menanam.'); return false; }
  if (plot.crop) { say(state, 'Bedeng ini sudah ada tanamannya.'); return false; }
  if ((state.seeds[cropId] || 0) <= 0) {
    say(state, `Benih ${CROPS[cropId].name} habis. Beli di toko benih (tombol B).`);
    return false;
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.matureDays = 0;
  plot.wilted = false;
  state.stats.planted += 1;
  const plantedNow = state.plots.filter((p) => p.crop).length;
  state.stats.maxPlanted = Math.max(state.stats.maxPlanted, plantedNow);
  say(state, `${CROPS[cropId].name} ditanam. Siram tiap hari supaya tumbuh (${CROPS[cropId].growDays} hari).`);
  return true;
}

/** Siram dengan kendi: tambah air ke bedeng. */
export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop) { say(state, 'Tidak ada tanaman untuk disiram di sini.'); return false; }
  if (plot.wilted) { say(state, 'Tanaman ini sudah layu. Bersihkan dengan cangkul.'); return false; }
  if (plot.water >= MAX_WATER) { say(state, 'Tanah ini sudah cukup basah.'); return false; }
  plot.water = Math.min(MAX_WATER, plot.water + WATER_PER_POUR);
  state.stats.watered += 1;
  say(state, `Disiram. Air tanah sekarang ${plot.water}/${MAX_WATER}.`);
  return true;
}

/** Panen tanaman matang: masuk gudang, tanah kehilangan kesuburan. */
export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop) { say(state, 'Tidak ada yang bisa dipanen di sini.'); return false; }
  if (!isMature(plot)) {
    say(state, `${CROPS[plot.crop].name} belum matang (${plot.growth}/${CROPS[plot.crop].growDays} hari).`);
    return false;
  }
  const cropId = plot.crop;
  state.harvest[cropId] = (state.harvest[cropId] || 0) + 1;
  state.stats.harvested += 1;
  state.stats.harvestedByCrop[cropId] += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.matureDays = 0;
  plot.fertility = Math.max(0, plot.fertility - 12);
  say(state, `${CROPS[cropId].name} dipanen! Jual dari gudang panen untuk koin.`);
  return true;
}

/** Pupuk kompos: pulihkan kesuburan tanah bedeng. */
export function compostPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.tilled) { say(state, 'Kompos hanya untuk bedeng yang sudah diolah.'); return false; }
  if (state.coins < COMPOST_COST) { say(state, `Kompos harganya ${COMPOST_COST} koin. Koinmu kurang.`); return false; }
  if (plot.fertility >= 100) { say(state, 'Tanah ini sudah subur sekali.'); return false; }
  state.coins -= COMPOST_COST;
  plot.fertility = Math.min(100, plot.fertility + COMPOST_FERTILITY);
  state.stats.composted += 1;
  say(state, `Kompos ditabur. Kesuburan tanah naik ke ${plot.fertility}%.`);
  return true;
}

/** Bersihkan tanaman layu dengan cangkul supaya bedeng bisa dipakai lagi. */
export function clearWilted(state, index) {
  const plot = state.plots[index];
  if (!plot.wilted) return false;
  plot.crop = null;
  plot.growth = 0;
  plot.matureDays = 0;
  plot.wilted = false;
  plot.fertility = Math.max(0, plot.fertility - 5);
  say(state, 'Tanaman layu dibersihkan. Bedeng siap ditanami lagi.');
  return true;
}

/** Jual semua hasil panen di gudang, dengan harga musim hari ini. */
export function sellAll(state) {
  let total = 0;
  let count = 0;
  const lines = [];
  for (const cropId of Object.keys(state.harvest)) {
    const n = state.harvest[cropId];
    if (n <= 0) continue;
    const price = sellPrice(cropId, state.day);
    total += n * price;
    count += n;
    lines.push(`${n}× ${CROPS[cropId].name} @ ${price}`);
    state.harvest[cropId] = 0;
  }
  if (count === 0) { say(state, 'Gudang panen kosong. Panen dulu, baru jual.'); return 0; }
  state.coins += total;
  state.stats.earned += total;
  say(state, `Terjual ${count} hasil panen: ${total} koin. (${lines.join(', ')})`);
  return total;
}

/** Beli satu benih dari toko. */
export function buySeed(state, cropId) {
  const cost = CROPS[cropId].seedCost;
  if (state.coins < cost) { say(state, `Benih ${CROPS[cropId].name} harganya ${cost} koin. Koinmu kurang.`); return false; }
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  say(state, `Beli 1 benih ${CROPS[cropId].name} (${cost} koin).`);
  return true;
}

/**
 * Akhiri hari: hujan membasahi bedeng, tanaman berair tumbuh, tanaman matang
 * yang dibiarkan akan layu, lalu musim dan kalender maju. Mengembalikan
 * ringkasan malam untuk ditampilkan ke pemain.
 */
export function endDay(state) {
  const rng = mulberry32(state.seed * 1000 + state.day);
  const season = seasonForDay(state.day);
  const willRain = rng() < season.rainChance;
  const summary = { rain: willRain, grew: 0, wilted: 0, seasonChanged: false };
  const seasonBefore = season.id;

  for (const plot of state.plots) {
    if (willRain && plot.tilled) plot.water = Math.min(MAX_WATER, plot.water + 1);
    if (!plot.crop || plot.wilted) continue;
    const wasMature = isMature(plot);
    if (plot.water > 0) {
      const bonus = season.bonus.includes(plot.crop) ? 2 : 1;
      plot.growth += plot.fertility >= 50 ? bonus : 1;
      summary.grew += 1;
    }
    plot.water = Math.max(0, plot.water - 1 - season.waterDrain);
    // Layu dihitung dari hari SETELAH matang: tanaman yang baru matang
    // hari ini masih punya 2 hari penuh untuk dipanen.
    if (wasMature) {
      plot.matureDays += 1;
      if (plot.matureDays > WILT_DAYS) {
        plot.wilted = true;
        summary.wilted += 1;
        state.stats.wilted += 1;
      }
    }
  }

  state.day += 1;
  state.rainToday = willRain;
  const seasonAfter = seasonForDay(state.day);
  summary.seasonChanged = seasonAfter.id !== seasonBefore;
  if (summary.seasonChanged) {
    if (state.stats.wilted === 0) state.stats.seasonsNoWilt += 1;
    state.stats.wilted = 0;
  }
  const freshFeats = checkFeats(state);
  state.daySummary = { ...summary, feats: freshFeats };
  state.messageAge = 0;
  return state.daySummary;
}
