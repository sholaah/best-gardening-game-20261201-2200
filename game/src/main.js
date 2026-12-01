// Titik masuk permainan: loop gambar, klik dan keyboard, pergantian hari,
// serta mode ?selftest=1 yang memainkan aturan inti tanpa gambar dan
// menulis hasilnya ke judul halaman untuk diuji headless.

import { CANVAS_W, CANVAS_H, CROPS, CROP_ORDER, NPCS } from './config.js';
import { newGame, checkFeats } from './state.js';
import {
  tillPlot, plantSeed, waterPlot, harvestPlot, compostPlot,
  clearWilted, sellAll, buySeed, endDay,
} from './garden.js';
import { deliverQuest, questReady, npcById } from './quests.js';
import { makeToasts, pushToast, tickToasts } from './feats.js';
import { render, layout, TOOLS } from './render.js';
import { attachInput, plotAt } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1');
const state = newGame(seed);
const ui = { hover: -1, showShop: false, showHelp: false, toasts: makeToasts() };

const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, state);
  state.tool = staged.tool;
  ui.showShop = staged.showShop;
  ui.showHelp = staged.showHelp;
}

/** Umumkan prestasi yang baru terbuka lewat toast. */
function announceFeats() {
  for (const feat of checkFeats(state)) {
    pushToast(ui.toasts, feat.name, feat.text);
  }
}

/** Terapkan alat yang sedang aktif ke satu bedeng. */
function useToolOnPlot(index) {
  const plot = state.plots[index];
  let ok = false;
  if (state.tool === 'till') ok = plot.wilted ? clearWilted(state, index) : tillPlot(state, index);
  else if (state.tool === 'plant') ok = plantSeed(state, index);
  else if (state.tool === 'water') ok = waterPlot(state, index);
  else if (state.tool === 'harvest') ok = harvestPlot(state, index);
  else if (state.tool === 'compost') ok = compostPlot(state, index);
  if (ok) announceFeats();
}

/** Di dalam kotak? */
function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function handleClick(x, y) {
  const L = layout();
  if (state.daySummary) { state.daySummary = null; return; }
  if (ui.showHelp) { ui.showHelp = false; return; }
  if (ui.showShop) {
    for (const b of L.shopBuy) {
      if (inside(x, y, b)) { buySeed(state, b.id); announceFeats(); return; }
    }
    if (inside(x, y, L.shopClose)) { ui.showShop = false; return; }
    return;
  }
  if (inside(x, y, L.endDay)) {
    endDay(state);
    announceFeats();
    return;
  }
  if (inside(x, y, L.shop)) { ui.showShop = true; return; }
  if (inside(x, y, L.help)) { ui.showHelp = true; return; }
  if (inside(x, y, L.sell)) { sellAll(state); announceFeats(); return; }
  for (const b of L.tools) {
    if (inside(x, y, b)) { state.tool = b.id; return; }
  }
  for (const b of L.seeds) {
    if (inside(x, y, b)) { state.selectedCrop = b.id; state.tool = 'plant'; return; }
  }
  for (const b of L.npcs) {
    if (inside(x, y, b)) {
      const npc = npcById(b.id);
      if (questReady(state, npc)) {
        const reply = deliverQuest(state, b.id);
        if (reply) state.message = reply;
        announceFeats();
      } else {
        state.message = `${npc.name}: "${npc.quest.text}"`;
      }
      return;
    }
  }
  const plot = plotAt(x, y);
  if (plot >= 0) useToolOnPlot(plot);
}

function cycleCrop(dir) {
  const i = CROP_ORDER.indexOf(state.selectedCrop);
  state.selectedCrop = CROP_ORDER[(i + dir + CROP_ORDER.length) % CROP_ORDER.length];
  state.tool = 'plant';
}

function handleKey(key) {
  if (state.daySummary) { state.daySummary = null; return; }
  if (ui.showHelp) { ui.showHelp = false; return; }
  if (key === 'n') { endDay(state); announceFeats(); }
  else if (key === 'b') { ui.showShop = !ui.showShop; }
  else if (key === 'j') { sellAll(state); announceFeats(); }
  else if (key === 'h') { ui.showHelp = true; }
  else if (key === 'q') { cycleCrop(-1); }
  else if (key === 'e') { cycleCrop(1); }
  else {
    const tool = TOOLS.find((t) => t.key === key);
    if (tool) state.tool = tool.id;
  }
}

attachInput(canvas, (event) => {
  if (event.type === 'click') handleClick(event.x, event.y);
  else handleKey(event.key);
});

canvas.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (canvas.width / rect.width);
  const y = (event.clientY - rect.top) * (canvas.height / rect.height);
  ui.hover = plotAt(x, y);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  state.messageAge += dt;
  tickToasts(ui.toasts, dt);
  render(ctx, state, ui);
  requestAnimationFrame(frame);
}

// ---- uji mandiri headless: ?selftest=1 memainkan aturan inti ----
// Menulis SELFTEST PASS/FAIL ke judul halaman; tanpa gambar, tanpa klik.
function selftest() {
  const results = [];
  const check = (name, ok) => results.push(`${ok ? 'ok' : 'FAIL'} ${name}`);
  try {
    const a = newGame(7);
    check('tanam butuh cangkul dulu', plantSeed(a, 0) === false);
    check('cangkul berhasil', tillPlot(a, 0) === true);
    a.seeds.kemangi = 2;
    check('tanam kemangi', plantSeed(a, 0) === true);
    check('siram', waterPlot(a, 0) === true);
    endDay(a);
    a.daySummary = null;
    check('kemangi belum matang hari 2', a.plots[0].growth < CROPS.kemangi.growDays);
    waterPlot(a, 0);
    endDay(a);
    a.daySummary = null;
    check('kemangi matang hari 3', a.plots[0].growth >= CROPS.kemangi.growDays);
    check('panen', harvestPlot(a, 0) === true);
    check('gudang berisi 1 kemangi', a.harvest.kemangi === 1);
    const coinsBefore = a.coins;
    sellAll(a);
    check('jual menambah koin', a.coins > coinsBefore);
    check('beli benih', buySeed(a, 'cabai') === true);
    // Determinisme: dua dunia dengan benih sama memberi hasil sama.
    const b1 = newGame(42);
    const b2 = newGame(42);
    for (let d = 0; d < 5; d += 1) { endDay(b1); endDay(b2); }
    check('dunia berbenih sama hasilnya sama', JSON.stringify(b1) === JSON.stringify(b2));
    // Prestasi pertama terbuka setelah aksi pertama.
    const c = newGame(3);
    tillPlot(c, 0);
    const fresh = checkFeats(c);
    check('prestasi cangkul pertama terbuka', fresh.some((f) => f.id === 'first_till'));
    // Pesanan warga bisa diserahkan saat panen cukup.
    const d = newGame(5);
    d.harvest.kemangi = 6;
    check('pesanan Laila siap', questReady(d, NPCS[2]) === true);
    check('serahkan pesanan Laila', deliverQuest(d, 'laila') !== null);
  } catch (err) {
    results.push(`FAIL exception ${err.message}`);
  }
  const failed = results.filter((r) => r.startsWith('FAIL')).length;
  const pre = document.createElement('pre');
  pre.id = 'selftest';
  pre.textContent = results.join('\n');
  document.body.appendChild(pre);
  document.title = failed === 0 ? `SELFTEST PASS (${results.length} checks)` : `SELFTEST FAIL (${failed}/${results.length})`;
}

if (params.get('selftest') === '1') {
  selftest();
} else {
  requestAnimationFrame(frame);
}
