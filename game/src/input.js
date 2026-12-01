// Masukan: klik mouse pada bedeng dan panel, plus tombol keyboard.
// Semua aksi permainan bisa dilakukan dengan mouse saja; keyboard adalah
// jalan pintas (1-5 alat, Q/E ganti benih, N akhiri hari, B toko, J jual).

import { COLS, ROWS, PLOT_W, PLOT_H, GARDEN_X, GARDEN_Y } from './config.js';

/** Bedeng di bawah posisi kanvas (x, y), atau -1 bila di luar kebun. */
export function plotAt(x, y) {
  const col = Math.floor((x - GARDEN_X) / PLOT_W);
  const row = Math.floor((y - GARDEN_Y) / PLOT_H);
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return -1;
  return row * COLS + col;
}

/** Pasang pendengar mouse dan keyboard; `on` menerima kejadian bernama. */
export function attachInput(canvas, on) {
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    on({
      type: 'click',
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    });
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    on({ type: 'key', key: event.key.toLowerCase() });
  });
}
