import type { RunResult } from '../../types/game';
import { DIFFICULTIES } from '../../data/difficulties';
import { formatDateKey, formatScore } from '../../utils/format';

/** Desenha o "relatório do turno" como imagem PNG para compartilhar. */
export async function renderShareCard(r: RunResult): Promise<Blob | null> {
  const W = 720;
  const H = 900;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  try {
    await document.fonts?.load('20px "Press Start 2P"');
    await document.fonts?.load('20px "VT323"');
  } catch {
    /* usa fontes reserva */
  }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1a0b2e');
  g.addColorStop(1, '#07030f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // piso quadriculado no rodapé (pixel art)
  for (let y = H - 120; y < H; y += 24) for (let x = 0; x < W; x += 24) {
    ctx.fillStyle = ((x + y) / 24) % 2 ? 'rgba(207,201,186,0.10)' : 'rgba(179,171,153,0.05)';
    ctx.fillRect(x, y, 24, 24);
  }
  ctx.strokeStyle = '#ff3d81';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, W - 36, H - 36);

  const won = r.outcome === 'victory';
  ctx.textAlign = 'center';
  ctx.font = '34px "Press Start 2P", monospace';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#ff3d81';
  ctx.shadowBlur = 18;
  ctx.fillText('PLANTÃO', W / 2 - 70, 100);
  ctx.shadowColor = '#3dfcff';
  ctx.fillStyle = '#3dfcff';
  ctx.fillText('03:17', W / 2 + 175, 100);
  ctx.shadowBlur = 0;
  ctx.font = '16px "Press Start 2P", monospace';
  ctx.fillStyle = '#ffe14d';
  ctx.fillText('FECHA ESSA LOJA!', W / 2, 140);

  ctx.font = '30px "VT323", monospace';
  ctx.fillStyle = '#c3b8d9';
  const modeLine =
    r.mode === 'daily' && r.dateKey ? `Desafio diário · ${formatDateKey(r.dateKey)}` : `Turno livre · ${DIFFICULTIES[r.difficulty].name}${r.mode === 'seed' ? ` · ${r.seed}` : ''}`;
  ctx.fillText(modeLine, W / 2, 190);

  ctx.font = '26px "Press Start 2P", monospace';
  ctx.fillStyle = won ? '#39ff88' : '#ff6b88';
  ctx.fillText(won ? 'LOJA FECHADA!' : 'TURNO PERDIDO', W / 2, 260);

  ctx.font = '18px "Press Start 2P", monospace';
  ctx.fillStyle = '#ffe14d';
  wrap(ctx, `"${r.rating.title}"`, W / 2, 310, W - 100, 30);

  ctx.font = '84px "VT323", monospace';
  ctx.fillStyle = '#3dfcff';
  ctx.fillText(`${formatScore(r.score)} pts`, W / 2, 420);

  ctx.textAlign = 'left';
  ctx.font = '32px "VT323", monospace';
  const rows: [string, string][] = [
    ['🕒 Horário final', r.clockAtEnd],
    ['🧹 Tarefas', `${r.stats.tasksCompleted}/${r.stats.tasksTotal}`],
    ['🧾 Clientes atendidos', String(r.stats.customersServed)],
    ['⚡ Eventos resolvidos', `${r.stats.eventsResolved}/${r.stats.eventsTriggered}`],
    ['🌀 Caos máximo', `${r.stats.peakChaos}%`],
    ['❌ Erros', String(r.stats.mistakes)],
  ];
  rows.forEach(([k, v], i) => {
    const y = 490 + i * 44;
    ctx.fillStyle = '#c3b8d9';
    ctx.fillText(k, 80, y);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.fillText(v, W - 80, y);
    ctx.textAlign = 'left';
  });

  ctx.textAlign = 'center';
  ctx.font = '34px sans-serif';
  const timeline = r.events.map((e) => e.emoji).join(' ') || '—';
  wrap(ctx, timeline, W / 2, 790, W - 100, 40);
  ctx.font = '24px "VT323", monospace';
  ctx.fillStyle = '#c3b8d9';
  ctx.fillText('Você só precisa terminar seu turno.', W / 2, 856);

  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}
