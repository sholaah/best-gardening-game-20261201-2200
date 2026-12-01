// Gambar: seluruh tampilan digambar di satu canvas 1280x720.
// Palet sendiri: tanah terakota, daun hijau Banda, laut biru, krem kertas.
// Bedeng adalah pahlawannya; panel-panel rapi di kanan dan bawah.

import {
  CANVAS_W, CANVAS_H, COLS, ROWS, PLOT_W, PLOT_H, GARDEN_X, GARDEN_Y,
  CROPS, CROP_ORDER, NPCS, SEASONS, DAYS_PER_SEASON, COMPOST_COST, FEATS,
} from './config.js';
import { seasonForDay, dayInSeason, sellPrice } from './state.js';
import { isMature, growthStage } from './garden.js';
import { questProgress, questReady } from './quests.js';

export const TOOLS = [
  { id: 'till', name: 'Cangkul', key: '1', icon: '⛏' },
  { id: 'plant', name: 'Tanam', key: '2', icon: '🌱' },
  { id: 'water', name: 'Siram', key: '3', icon: '🚿' },
  { id: 'harvest', name: 'Panen', key: '4', icon: '🧺' },
  { id: 'compost', name: 'Kompos', key: '5', icon: '🌿' },
];

const TOOLBAR_Y = 530;
const TOOLBAR_H = 52;
const SEEDBAR_Y = 602;
const SEEDBAR_H = 56;
const SIDEBAR_X = 868;
const SIDEBAR_W = 364;

/** Semua kotak yang bisa diklik, supaya main.js bisa mengarahkan klik. */
export function layout() {
  const tools = TOOLS.map((t, i) => ({
    id: t.id, x: 48 + i * 118, y: TOOLBAR_Y, w: 110, h: TOOLBAR_H,
  }));
  const seeds = CROP_ORDER.map((c, i) => ({
    id: c, x: 48 + i * 132, y: SEEDBAR_Y, w: 124, h: SEEDBAR_H,
  }));
  const npcs = NPCS.map((n, i) => ({
    id: n.id, x: SIDEBAR_X, y: 150 + i * 62, w: SIDEBAR_W, h: 56,
  }));
  return {
    tools, seeds, npcs,
    endDay: { x: 1160, y: 8, w: 104, h: 40 },
    sell: { x: SIDEBAR_X, y: 470, w: SIDEBAR_W, h: 36 },
    shop: { x: 48, y: 8, w: 120, h: 40 },
    help: { x: 180, y: 8, w: 90, h: 40 },
    summaryClose: { x: 440, y: 560, w: 400, h: 48 },
    shopClose: { x: 860, y: 104, w: 120, h: 40 },
    shopBuy: CROP_ORDER.map((c, i) => ({
      id: c, x: 830, y: 190 + i * 62, w: 130, h: 40,
    })),
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** Kepala halaman: judul, hari, musim, cuaca, dan koin. */
export function drawHeader(ctx, state) {
  const season = seasonForDay(state.day);
  ctx.fillStyle = '#2e5d3a';
  ctx.fillRect(0, 0, CANVAS_W, 56);
  text(ctx, '🌴 Kebun Pala Banda', 16, 28, 22, '#f7ead1', 'left', true);
  text(ctx, `Hari ${state.day}`, 560, 28, 18, '#f7ead1', 'center', true);
  text(ctx, `${season.name} • hari ${dayInSeason(state.day)}/${DAYS_PER_SEASON}`, 720, 28, 15, '#d5e8c8', 'center');
  text(ctx, state.rainToday ? '🌧 Hujan hari ini' : '☀️ Cerah', 900, 28, 15, '#d5e8c8', 'center');
  ctx.fillStyle = '#f7ead1';
  roundRect(ctx, 1020, 10, 128, 36, 18);
  ctx.fill();
  text(ctx, `🪙 ${state.coins}`, 1084, 29, 18, '#2e5d3a', 'center', true);
  ctx.fillStyle = '#e8b64c';
  roundRect(ctx, 1160, 8, 104, 40, 8);
  ctx.fill();
  text(ctx, 'Akhiri Hari ⏭', 1212, 28, 14, '#3a2a00', 'center', true);
}

/** Kalender musim: tiga musim × tujuh hari, hari ini ditandai. */
export function drawCalendar(ctx, state) {
  ctx.fillStyle = '#f7ead1';
  ctx.fillRect(0, 56, CANVAS_W, 52);
  text(ctx, 'Kalender Musim', 48, 70, 13, '#5d4037', 'left', true);
  const cellW = 30;
  const cellH = 24;
  let x = 180;
  const seasonIndex = Math.floor((state.day - 1) / DAYS_PER_SEASON) % 3;
  for (let s = 0; s < 3; s += 1) {
    const season = SEASONS[s];
    for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
      const dayNum = s * DAYS_PER_SEASON + d;
      const isToday = dayNum === state.day || (state.day > 21 && s === seasonIndex && d === dayInSeason(state.day));
      const inPast = dayNum < state.day;
      ctx.fillStyle = isToday ? '#e8b64c' : inPast ? '#c9b896' : season.sky;
      ctx.globalAlpha = inPast ? 0.55 : 1;
      roundRect(ctx, x, 74, cellW - 4, cellH, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      text(ctx, String(dayNum), x + 13, 86, 12, '#2b2b2b', 'center', isToday);
      x += cellW;
    }
    x += 14;
  }
  const season = seasonForDay(state.day);
  text(ctx, season.blurb, 856, 82, 12, '#5d4037', 'left');
}

/** Satu tanaman, digambar prosedural per tahap — tiap tanaman beda bentuk. */
export function drawPlant(ctx, cx, baseY, cropId, stage, mature, wilted, scale = 1) {
  const crop = CROPS[cropId];
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  if (wilted) {
    ctx.strokeStyle = '#7a5a33';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8, -12, -16, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(9, -10, 15, -2); ctx.stroke();
    ctx.fillStyle = '#8d6e3f';
    ctx.beginPath(); ctx.ellipse(-14, -2, 7, 3, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(13, 0, 7, 3, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  if (stage === 0) {
    // Benih: gundukan tanah + dua daun kecil.
    ctx.fillStyle = '#5d4037';
    ctx.beginPath(); ctx.ellipse(0, -2, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.ellipse(-4, -8, 5, 3, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4, -8, 5, 3, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  const h = 14 + stage * 9;
  ctx.strokeStyle = '#2e7d32';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h); ctx.stroke();
  // Daun: makin banyak tiap tahap.
  ctx.fillStyle = crop.color;
  const leaves = 2 + stage;
  for (let i = 0; i < leaves; i += 1) {
    const a = -0.9 + (i / Math.max(1, leaves - 1)) * 1.8;
    const ly = -8 - i * ((h - 10) / Math.max(1, leaves));
    ctx.save();
    ctx.translate(0, ly);
    ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(9, 0, 10, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (stage >= 2) {
    // Bunga atau buah sesuai tanaman.
    ctx.fillStyle = crop.fruit;
    const fruits = stage >= 4 ? 5 : 3;
    for (let i = 0; i < fruits; i += 1) {
      const fx = -14 + i * 7 + (stage % 2) * 2;
      const fy = -h - 2 + (i % 2) * 6;
      ctx.beginPath(); ctx.arc(fx, fy, cropId === 'pala' ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (mature) {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -h / 2, 26, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

/** Satu bedeng: tanah, tanaman, tetes air, kesuburan, dan status layu. */
export function drawPlot(ctx, state, index, hover) {
  const plot = state.plots[index];
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const x = GARDEN_X + col * PLOT_W;
  const y = GARDEN_Y + row * PLOT_H;
  ctx.fillStyle = plot.tilled ? '#8d5a2b' : '#6b8e4e';
  roundRect(ctx, x + 4, y + 4, PLOT_W - 8, PLOT_H - 8, 10);
  ctx.fill();
  if (plot.tilled) {
    ctx.strokeStyle = '#6d4520';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath(); ctx.moveTo(x + 10, y + 8 + i * 22); ctx.lineTo(x + PLOT_W - 10, y + 8 + i * 22); ctx.stroke();
    }
  }
  if (hover === index) {
    ctx.strokeStyle = '#fff8e1';
    ctx.lineWidth = 3;
    roundRect(ctx, x + 4, y + 4, PLOT_W - 8, PLOT_H - 8, 10);
    ctx.stroke();
  }
  if (plot.crop) {
    const stage = growthStage(plot);
    drawPlant(ctx, x + PLOT_W / 2, y + PLOT_H - 22, plot.crop, stage, isMature(plot), plot.wilted, 1);
    // Tetes air: satu tetes per tingkat air.
    for (let w = 0; w < plot.water; w += 1) {
      ctx.fillStyle = '#4aa3df';
      ctx.beginPath(); ctx.arc(x + 18 + w * 12, y + 16, 4, 0, Math.PI * 2); ctx.fill();
    }
    // Bar kesuburan di bawah bedeng.
    ctx.fillStyle = '#00000033';
    ctx.fillRect(x + 12, y + PLOT_H - 12, PLOT_W - 24, 5);
    ctx.fillStyle = plot.fertility >= 50 ? '#7ed957' : '#e8b64c';
    ctx.fillRect(x + 12, y + PLOT_H - 12, (PLOT_W - 24) * (plot.fertility / 100), 5);
    if (isMature(plot) && !plot.wilted) {
      text(ctx, 'SIAP PANEN', x + PLOT_W / 2, y + 14, 11, '#fff8e1', 'center', true);
    }
    if (plot.wilted) text(ctx, 'LAYU', x + PLOT_W / 2, y + 14, 11, '#ffccbc', 'center', true);
  } else if (plot.tilled) {
    text(ctx, 'kosong', x + PLOT_W / 2, y + PLOT_H / 2, 12, '#d7b48f', 'center');
  } else {
    text(ctx, '🌿', x + PLOT_W / 2, y + PLOT_H / 2 - 8, 20, '#ffffff', 'center');
    text(ctx, 'rumput liar', x + PLOT_W / 2, y + PLOT_H / 2 + 14, 11, '#d5e8c8', 'center');
  }
}

/** Kebun: 24 bedeng 6×4, dengan kendi di tangan bila alat siram aktif. */
export function drawGarden(ctx, state, hover) {
  text(ctx, 'Kebunmu — 24 bedeng', GARDEN_X, GARDEN_Y - 16, 14, '#3e2723', 'left', true);
  for (let i = 0; i < state.plots.length; i += 1) drawPlot(ctx, state, i, hover);
}

/** Bilah alat: lima alat, alat aktif ditandai emas; kendi terlihat di tangan. */
export function drawToolbar(ctx, state) {
  const L = layout();
  text(ctx, 'Alat — klik bedeng untuk memakai', 48, TOOLBAR_Y - 10, 13, '#3e2723', 'left', true);
  for (const b of L.tools) {
    const tool = TOOLS.find((t) => t.id === b.id);
    const active = state.tool === b.id;
    ctx.fillStyle = active ? '#e8b64c' : '#f7ead1';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.strokeStyle = active ? '#8d6e00' : '#b0a284';
    ctx.lineWidth = active ? 3 : 1;
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.stroke();
    text(ctx, `${tool.icon} ${tool.name}`, b.x + b.w / 2, b.y + 20, 15, '#3e2723', 'center', true);
    text(ctx, `tombol ${tool.key}`, b.x + b.w / 2, b.y + 38, 11, '#795548', 'center');
  }
  if (state.tool === 'water') {
    text(ctx, '🚿 Kendi di tangan', 700, TOOLBAR_Y + 26, 14, '#1565c0', 'left', true);
  }
}

/** Bilah benih: enam tanaman, jumlah benih, harga, dan yang dipilih. */
export function drawSeedBar(ctx, state) {
  const L = layout();
  text(ctx, 'Benih — klik untuk memilih, tombol B untuk membeli', 48, SEEDBAR_Y - 10, 13, '#3e2723', 'left', true);
  for (const b of L.seeds) {
    const crop = CROPS[b.id];
    const active = state.selectedCrop === b.id;
    ctx.fillStyle = active ? '#c8e6c9' : '#f7ead1';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.strokeStyle = active ? '#2e7d32' : '#b0a284';
    ctx.lineWidth = active ? 3 : 1;
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.stroke();
    drawPlant(ctx, b.x + 22, b.y + 40, b.id, 3, false, false, 0.55);
    text(ctx, crop.name, b.x + 42, b.y + 16, 13, '#3e2723', 'left', true);
    text(ctx, `×${state.seeds[b.id] || 0} • ${crop.sell} koin • ${crop.growDays}h`, b.x + 42, b.y + 36, 10, '#795548', 'left');
  }
}

/** Panel kanan: warga dan pesanannya, gudang panen, dan prestasi. */
export function drawSidebar(ctx, state) {
  const L = layout();
  text(ctx, 'Warga Banda — pesanan mereka', SIDEBAR_X, 132, 14, '#3e2723', 'left', true);
  for (const b of L.npcs) {
    const npc = NPCS.find((n) => n.id === b.id);
    const q = state.quests.find((x) => x.id === b.id);
    const ready = questReady(state, npc);
    ctx.fillStyle = q.done ? '#e8f5e9' : ready ? '#fff3c4' : '#ffffff';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.strokeStyle = ready ? '#e8b64c' : '#d7ccc8';
    ctx.lineWidth = ready ? 2 : 1;
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.stroke();
    // Potret warga: lingkaran warna + inisial.
    ctx.fillStyle = npc.color;
    ctx.beginPath(); ctx.arc(b.x + 26, b.y + 28, 18, 0, Math.PI * 2); ctx.fill();
    text(ctx, npc.name[0], b.x + 26, b.y + 29, 18, '#ffffff', 'center', true);
    text(ctx, `${npc.name} — ${npc.role}`, b.x + 52, b.y + 16, 13, '#3e2723', 'left', true);
    if (q.done) {
      text(ctx, '✓ Pesanan selesai. Terima kasih!', b.x + 52, b.y + 36, 12, '#2e7d32', 'left');
    } else {
      const prog = questProgress(state, npc);
      const target = npc.quest.crop === 'semua'
        ? 'panen keenam tanaman'
        : `${npc.quest.amount}× ${CROPS[npc.quest.crop].name}`;
      text(ctx, `${prog}/${npc.quest.amount} — ${target} • hadiah ${npc.quest.reward} koin`, b.x + 52, b.y + 36, 11, '#5d4037', 'left');
      if (ready) text(ctx, 'KLIK UNTUK SERAHKAN →', b.x + b.w - 10, b.y + 36, 11, '#8d6e00', 'right', true);
    }
  }
  // Gudang panen dan tombol jual.
  const y0 = 470;
  text(ctx, 'Gudang Panen', SIDEBAR_X, y0 - 8, 14, '#3e2723', 'left', true);
  let y = y0 + 8;
  let any = false;
  for (const c of CROP_ORDER) {
    const n = state.harvest[c] || 0;
    if (n <= 0) continue;
    any = true;
    const price = sellPrice(c, state.day);
    text(ctx, `${CROPS[c].name} ×${n} — ${price} koin/satuan`, SIDEBAR_X, y, 13, '#3e2723', 'left');
    y += 18;
  }
  if (!any) text(ctx, 'Belum ada panen. Panen dulu, baru jual.', SIDEBAR_X, y, 12, '#795548', 'left');
  ctx.fillStyle = '#2e7d32';
  roundRect(ctx, L.sell.x, L.sell.y, L.sell.w, L.sell.h, 8);
  ctx.fill();
  text(ctx, '💰 Jual Semua Panen (J)', SIDEBAR_X + SIDEBAR_W / 2, L.sell.y + 18, 14, '#ffffff', 'center', true);
  // Prestasi.
  const unlocked = state.feats.filter((f) => f.unlocked).length;
  text(ctx, `Prestasi: ${unlocked}/${state.feats.length} terbuka`, SIDEBAR_X, 522, 13, '#3e2723', 'left');
  const unlockedFeats = state.feats.filter((f) => f.unlocked);
  const last = unlockedFeats.slice(-3);
  last.forEach((f, i) => {
    const def = FEATS.find((d) => d.id === f.id);
    text(ctx, `🏅 ${def ? def.name : f.id}`, SIDEBAR_X, 542 + i * 16, 11, '#5d4037', 'left');
  });
}

/** Pesan permainan di bawah kebun. */
export function drawMessage(ctx, state) {
  ctx.fillStyle = '#efebe0';
  ctx.fillRect(0, 672, CANVAS_W, 48);
  text(ctx, state.message, 48, 696, 14, '#3e2723', 'left');
  text(ctx, '1-5 alat • Q/E ganti benih • N akhiri hari • B toko benih • J jual • H bantuan', 1232, 696, 12, '#795548', 'right');
}

/** Ringkasan malam: hujan, tanaman tumbuh, yang layu, prestasi baru. */
export function drawSummary(ctx, state) {
  const s = state.daySummary;
  if (!s) return;
  ctx.fillStyle = '#00000088';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, 340, 130, 600, 400, 16);
  ctx.fill();
  ctx.strokeStyle = '#8d6e00';
  ctx.lineWidth = 2;
  roundRect(ctx, 340, 130, 600, 400, 16);
  ctx.stroke();
  text(ctx, `🌙 Malam Hari ${state.day - 1} — Hari ${state.day} Dimulai`, 640, 170, 20, '#3e2723', 'center', true);
  const season = seasonForDay(state.day);
  const lines = [
    s.rain ? '🌧 Hujan turun semalam — semua bedeng basah.' : '☀️ Malam cerah, tanpa hujan.',
    `🌱 ${s.grew} tanaman tumbuh semalam.`,
    s.wilted > 0 ? `🥀 ${s.wilted} tanaman layu karena dibiarkan matang terlalu lama.` : '🌿 Tidak ada tanaman yang layu.',
    s.seasonChanged ? `🍂 Musim berganti: kini ${season.name}. ${season.blurb}` : `📅 Masih ${season.name}, hari ${dayInSeason(state.day)} dari ${DAYS_PER_SEASON}.`,
  ];
  lines.forEach((line, i) => text(ctx, line, 380, 220 + i * 30, 15, '#3e2723', 'left'));
  if (s.feats.length > 0) {
    text(ctx, '🏅 Prestasi baru:', 380, 360, 15, '#8d6e00', 'left', true);
    s.feats.forEach((f, i) => text(ctx, `• ${f.name} — ${f.text}`, 400, 388 + i * 24, 14, '#3e2723', 'left'));
  }
  ctx.fillStyle = '#e8b64c';
  roundRect(ctx, 440, 560, 400, 48, 10);
  ctx.fill();
  text(ctx, 'Lanjutkan ke Hari Berikutnya →', 640, 584, 16, '#3a2a00', 'center', true);
}

/** Toko benih: overlay dengan harga dan tombol beli tiap tanaman. */
export function drawShop(ctx, state, showShop) {
  if (!showShop) return;
  const L = layout();
  ctx.fillStyle = '#00000088';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, 280, 90, 720, 480, 16);
  ctx.fill();
  ctx.strokeStyle = '#8d6e00';
  ctx.lineWidth = 2;
  roundRect(ctx, 280, 90, 720, 480, 16);
  ctx.stroke();
  text(ctx, '🌱 Toko Benih Nenek Sari', 640, 130, 22, '#3e2723', 'center', true);
  text(ctx, `"${NPCS[0].story}"`, 640, 158, 13, '#795548', 'center');
  CROP_ORDER.forEach((c, i) => {
    const crop = CROPS[c];
    const y = 190 + i * 62;
    drawPlant(ctx, 330, y + 24, c, 3, false, false, 0.7);
    text(ctx, `${crop.name} (${crop.latin})`, 370, y + 12, 15, '#3e2723', 'left', true);
    text(ctx, crop.tip, 370, y + 34, 12, '#5d4037', 'left');
    const b = L.shopBuy[i];
    ctx.fillStyle = state.coins >= crop.seedCost ? '#2e7d32' : '#9e9e9e';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    text(ctx, `Beli ${crop.seedCost} 🪙`, b.x + b.w / 2, b.y + 20, 13, '#ffffff', 'center', true);
    text(ctx, `punya ×${state.seeds[c] || 0}`, 750, y + 20, 12, '#5d4037', 'left');
  });
  ctx.fillStyle = '#e8b64c';
  roundRect(ctx, L.shopClose.x, L.shopClose.y, L.shopClose.w, L.shopClose.h, 8);
  ctx.fill();
  text(ctx, 'Tutup (B)', L.shopClose.x + 70, L.shopClose.y + 20, 14, '#3a2a00', 'center', true);
}

/** Bantuan: overlay singkat cara bermain. */
export function drawHelp(ctx, showHelp) {
  if (!showHelp) return;
  ctx.fillStyle = '#00000088';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, 340, 150, 600, 380, 16);
  ctx.fill();
  text(ctx, 'Cara Bermain', 640, 190, 22, '#3e2723', 'center', true);
  const lines = [
    '1. Cangkul (1) bedeng rumput liar untuk mengolah tanah.',
    '2. Pilih benih di bilah bawah, lalu Tanam (2) di bedeng olahan.',
    '3. Siram (3) dengan kendi setiap hari — tanaman hanya tumbuh bila basah.',
    '4. Panen (4) saat tanaman matang, sebelum layu 2 hari kemudian.',
    '5. Jual panen (J) untuk koin; beli benih baru di toko (B).',
    '6. Pupuk kompos (5) bila tanah kehilangan kesuburan.',
    '7. Penuhi pesanan warga di panel kanan untuk hadiah besar.',
    '8. Akhiri hari (N): tanaman tumbuh semalam, musim berganti tiap 7 hari.',
    'Musim hujan menyuburkan kunyit & jahe; kemarau menyuburkan cabai & pala;',
    'musim peralihan menyuburkan cengkih & kemangi — dan harganya naik 50%.',
  ];
  lines.forEach((line, i) => text(ctx, line, 380, 230 + i * 26, 14, '#3e2723', 'left'));
  text(ctx, 'Tekan H atau klik di mana saja untuk menutup.', 640, 500, 13, '#795548', 'center');
}

/** Pemberitahuan prestasi yang baru terbuka. */
export function drawToasts(ctx, toasts) {
  toasts.forEach((t, i) => {
    const y = 120 + i * 56;
    ctx.globalAlpha = t.age > 4 ? Math.max(0, 5 - t.age) : 1;
    ctx.fillStyle = '#fff3c4';
    roundRect(ctx, 380, y, 520, 48, 10);
    ctx.fill();
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 2;
    roundRect(ctx, 380, y, 520, 48, 10);
    ctx.stroke();
    text(ctx, `🏅 ${t.title}`, 640, y + 16, 14, '#3e2723', 'center', true);
    text(ctx, t.text, 640, y + 34, 12, '#5d4037', 'center');
    ctx.globalAlpha = 1;
  });
}

/** Gambar satu frame lengkap. */
export function render(ctx, state, ui) {
  ctx.fillStyle = '#e9e2c8';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawHeader(ctx, state);
  drawCalendar(ctx, state);
  drawGarden(ctx, state, ui.hover);
  drawToolbar(ctx, state);
  drawSeedBar(ctx, state);
  drawSidebar(ctx, state);
  drawMessage(ctx, state);
  drawToasts(ctx, ui.toasts);
  drawSummary(ctx, state);
  drawShop(ctx, state, ui.showShop);
  drawHelp(ctx, ui.showHelp);
}
