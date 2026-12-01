// Pesanan warga: kemajuan dihitung dari hasil panen yang disimpan.
// Menyerahkan pesanan menukar panen dengan koin — dan cerita berlanjut.

import { NPCS, CROP_ORDER } from './config.js';

/** Warga dengan id ini, beserta keadaan pesanannya. */
export function npcById(id) {
  return NPCS.find((n) => n.id === id);
}

/** Kemajuan pesanan: jumlah panen yang relevan di gudang. */
export function questProgress(state, npc) {
  if (npc.quest.crop === 'semua') {
    return CROP_ORDER.filter((c) => (state.stats.harvestedByCrop[c] || 0) > 0).length;
  }
  return state.harvest[npc.quest.crop] || 0;
}

/** Apakah pesanan warga ini sudah bisa diserahkan? */
export function questReady(state, npc) {
  const q = state.quests.find((x) => x.id === npc.id);
  if (!q || q.done) return false;
  return questProgress(state, npc) >= npc.quest.amount;
}

/**
 * Serahkan pesanan: panen yang diminta keluar dari gudang (kecuali pesanan
 * "semua", yang hanya menghitung jejak panen), koin masuk, warga berterima
 * kasih. Mengembalikan teks balasan warga, atau null bila belum bisa.
 */
export function deliverQuest(state, npcId) {
  const npc = npcById(npcId);
  const q = state.quests.find((x) => x.id === npcId);
  if (!npc || !q || q.done) return null;
  if (!questReady(state, npc)) return null;
  if (npc.quest.crop !== 'semua') {
    state.harvest[npc.quest.crop] -= npc.quest.amount;
  }
  q.done = true;
  state.stats.questsDone += 1;
  state.coins += npc.quest.reward;
  state.stats.earned += npc.quest.reward;
  return `${npc.name}: "Terima kasih! Ini ${npc.quest.reward} koin untukmu."`;
}
