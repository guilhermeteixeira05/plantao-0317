// Formatação de valores exibidos ao jogador (pt-BR).

export const SHIFT_START_MINUTES = 3 * 60 + 17; // 03:17
export const SHIFT_END_MINUTES = 6 * 60; // 06:00
export const SHIFT_GAME_MINUTES = SHIFT_END_MINUTES - SHIFT_START_MINUTES; // 163

/** Converte progresso do turno (0..1) no relógio da madrugada (03:17 → 06:00). */
export function clockFromProgress(progress: number): string {
  const p = Math.min(1, Math.max(0, progress));
  const total = SHIFT_START_MINUTES + Math.floor(p * SHIFT_GAME_MINUTES);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatMoney(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  const reais = Math.floor(abs / 100);
  const cent = abs % 100;
  return `${sign}R$ ${reais.toLocaleString('pt-BR')},${String(cent).padStart(2, '0')}`;
}

export function formatSeconds(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export function formatScore(score: number): string {
  return Math.round(score).toLocaleString('pt-BR');
}

/** Data AAAA-MM-DD → DD/MM/AAAA. */
export function formatDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-');
  return `${d}/${m}/${y}`;
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}
