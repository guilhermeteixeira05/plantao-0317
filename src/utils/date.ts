// Datas do desafio diário. Usa a data LOCAL do jogador; o link compartilhado
// carrega a data explicitamente, então amigos em outro fuso jogam o mesmo turno.

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayKey(now: Date = new Date()): string {
  return toDateKey(now);
}

export function isValidDateKey(key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

/** Número do turno (dias desde o "lançamento"), usado no texto de compartilhamento. */
export function shiftNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  const launch = Date.UTC(2026, 0, 1);
  return Math.max(1, Math.floor((Date.UTC(y, m - 1, d) - launch) / 86_400_000) + 1);
}
