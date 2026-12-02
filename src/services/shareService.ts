import type { RunResult } from '../types/game';
import { DIFFICULTIES } from '../data/difficulties';
import { formatDateKey, formatScore } from '../utils/format';
import { shiftNumber } from '../utils/date';

/** Texto compartilhável (estilo "placar de redes sociais"). */
export function buildShareText(r: RunResult, link: string): string {
  const header =
    r.mode === 'daily' && r.dateKey
      ? `🏪 PLANTÃO 03:17 — Turno #${shiftNumber(r.dateKey)} (${formatDateKey(r.dateKey)})`
      : `🏪 PLANTÃO 03:17 — ${DIFFICULTIES[r.difficulty].name}${r.mode === 'seed' ? ` · semente ${r.seed}` : ''}`;
  const status = r.outcome === 'victory' ? `🔒 Fechei a loja às ${r.clockAtEnd}` : `💀 Caí às ${r.clockAtEnd}`;
  const timeline = r.events.length ? r.events.map((e) => `${e.emoji}${e.resolved ? '✅' : '❌'}`).join(' ') : 'nenhum (sorte?)';
  return [
    header,
    status,
    `🧹 Tarefas ${r.stats.tasksCompleted}/${r.stats.tasksTotal} · 🧾 Clientes ${r.stats.customersServed} · 🌀 Caos máx. ${r.stats.peakChaos}%`,
    `Eventos: ${timeline}`,
    `🏆 "${r.rating.title}" — ${formatScore(r.score)} pts`,
    `Jogue o mesmo turno: ${link}`,
  ].join('\n');
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* tenta o método antigo abaixo */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

/** Web Share API (com imagem, se suportado) → texto → área de transferência. */
export async function shareResult(text: string, image: Blob | null): Promise<ShareOutcome> {
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share) {
    try {
      if (image && nav.canShare) {
        const file = new File([image], 'plantao-0317.png', { type: 'image/png' });
        if (nav.canShare({ files: [file] })) {
          await nav.share({ text, files: [file], title: 'PLANTÃO 03:17' });
          return 'shared';
        }
      }
      await nav.share({ text, title: 'PLANTÃO 03:17' });
      return 'shared';
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return 'cancelled';
    }
  }
  return (await copyText(text)) ? 'copied' : 'failed';
}
