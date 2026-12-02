// Cálculo de contraste (WCAG 2.1, fórmula de luminância relativa) para todas as
// combinações de texto × fundo da interface — inclusive o PIOR CASO dos painéis
// semitransparentes do HUD sobre o piso mais claro do mapa (que o axe não mede).
// Uso: node scripts/contraste.mjs
import { writeFile } from 'node:fs/promises';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
/** Mistura um fundo rgba sobre uma cor opaca. */
const over = (rgba, under) => rgba.slice(0, 3).map((c, i) => Math.round(c * rgba[3] + under[i] * (1 - rgba[3])));

const T = {
  bg: '#0b0614', panel: '#160d26', panel2: '#21143a', ink: '#f4eefe', inkDim: '#c3b8d9', pink: '#ff3d81',
  cyan: '#3dfcff', yellow: '#ffe14d', good: '#39ff88', bad: '#ff6b88', warn: '#ffb347', locked: '#8f84a8',
};
// Pior caso sob o HUD: piso claro da loja SEM a camada de escuridão (perto de uma lâmpada).
const FLOOR = hex('#cfc9ba');
const hudBox = over([11, 6, 20, 0.86], FLOOR);
const prompt = over([11, 6, 20, 0.9], FLOOR);
const toast = over([11, 6, 20, 0.93], FLOOR);
const eventItem = over([40, 20, 10, 0.88], FLOOR);
const eventUrgent = over([60, 5, 25, 0.88], FLOOR);
const iconBtn = over([22, 13, 38, 0.92], FLOOR);

const rows = [
  // [onde, texto, fundo, texto grande?]
  ['Menus: texto principal', T.ink, T.panel],
  ['Menus: texto secundário (.muted)', T.inkDim, T.panel],
  ['Menus: texto secundário sobre o fundo', T.inkDim, T.bg],
  ['Menus: link ciano', T.cyan, T.panel],
  ['Logo "PLANTÃO" (grande)', '#ffffff', T.bg, true],
  ['Logo "FECHA ESSA LOJA!"', T.yellow, T.bg],
  ['Título de tela (amarelo)', T.yellow, T.bg],
  ['Botão padrão', T.ink, T.panel2],
  ['Botão primário (rosa)', '#12010a', T.pink],
  ['Botão ciano', '#001619', T.cyan],
  ['Botão perigo', T.ink, '#4a0f22'],
  ['Chip de clima', T.ink, T.panel2],
  ['HUD: relógio (ciano)', T.cyan, hudBox, true],
  ['HUD: texto', T.ink, hudBox],
  ['HUD: texto secundário', T.inkDim, hudBox],
  ['HUD: tarefa concluída (verde)', T.good, hudBox],
  ['HUD: tarefa bloqueada', T.locked, hudBox],
  ['HUD: título TAREFAS (amarelo)', T.yellow, hudBox],
  ['HUD: botões 📋/⏸', T.ink, iconBtn],
  ['HUD: evento (título)', '#ffffff', eventItem],
  ['HUD: evento (dica)', T.inkDim, eventItem],
  ['HUD: evento urgente (título)', '#ffffff', eventUrgent],
  ['HUD: evento urgente (dica)', T.inkDim, eventUrgent],
  ['Dica de interação', T.ink, prompt],
  ['Dica de interação (desabilitada)', T.inkDim, prompt],
  ['Mensagens (toasts)', T.ink, toast],
  ['Minigame: status OK', T.good, T.panel],
  ['Minigame: status erro', T.bad, T.panel],
  ['Cupom fiscal', '#1a1408', '#f5f0e1'],
  ['Cédula', '#082208', '#b5e3b5'],
  ['Moeda', '#2a1c00', '#f3d27a'],
  ['Disjuntor LIGADO', '#002410', T.good],
  ['Disjuntor DESLIGADO', '#ffffff', '#3b2a4a'],
  ['Caixa do estoque', '#1a0e00', '#b07a3c'],
  ['Caixa conferida', '#1a0e00', T.good],
  ['Caixa errada', '#ffffff', '#5a2a2a'],
  ['Termostato OK', T.good, T.panel],
  ['Termostato FORA', T.bad, T.panel],
  ['Cadeado (dígito)', T.yellow, '#000000', true],
  ['Botão E (toque)', '#120a00', T.yellow],
  ['Botão E desabilitado', '#ffffff', '#5d5470'],
  ['Link "pular para o conteúdo"', '#000000', T.yellow],
  ['Resultado: vitória', T.good, T.panel, true],
  ['Resultado: derrota', T.bad, T.panel, true],
  ['Resultado: pontos (ciano)', T.cyan, T.panel, true],
  ['Alto contraste: texto', '#ffffff', '#000000'],
];

const toRGB = (c) => (typeof c === 'string' ? hex(c) : c);
const lines = ['| Onde | Texto | Fundo | Contraste | Mínimo AA | Resultado |', '|---|---|---|---|---|---|'];
let fails = 0;
for (const [where, fg, bg, large] of rows) {
  const r = ratio(toRGB(fg), toRGB(bg));
  const min = large ? 3 : 4.5;
  const ok = r >= min;
  if (!ok) fails++;
  const show = (c) => (typeof c === 'string' ? c : `rgb(${c.join(',')})`);
  lines.push(`| ${where} | ${show(fg)} | ${show(bg)} | ${r.toFixed(2)}:1 | ${min}:1 | ${ok ? '✅' : '❌'} |`);
}
const md = `${lines.join('\n')}\n\n**${rows.length - fails} de ${rows.length} combinações atendem ao AA.** Fundos "rgb(...)" = pior caso do painel semitransparente sobre o piso claro (#cfc9ba).\n`;
console.log(md);
await writeFile('docs/evidencias/contraste-calculado.md', `# Contraste calculado (WCAG 2.1)\n\nGerado por \`node scripts/contraste.mjs\`.\n\n${md}`, 'utf8');
process.exitCode = fails ? 1 : 0;
