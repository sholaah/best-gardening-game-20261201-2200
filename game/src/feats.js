// Pemberitahuan prestasi: antrian pesan singkat yang muncul di layar
// setiap kali sebuah tonggak terbuka, lalu menghilang sendiri.

export function makeToasts() {
  return [];
}

/** Tambahkan pemberitahuan prestasi ke antrian. */
export function pushToast(toasts, title, text) {
  toasts.push({ title, text, age: 0 });
  if (toasts.length > 3) toasts.shift();
}

/** Majukan usia pemberitahuan; yang sudah tua dibuang. */
export function tickToasts(toasts, dt) {
  for (let i = toasts.length - 1; i >= 0; i -= 1) {
    toasts[i].age += dt;
    if (toasts[i].age > 5) toasts.splice(i, 1);
  }
}
