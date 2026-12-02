// Partida automática: um "robô jogador" anda pelo mapa (joystick virtual, com
// colisões e caminhos reais), interage com os objetos e resolve os minigames
// clicando na interface, com tempo de "pensar" parecido com o de uma pessoa.
// Serve para: provar que o turno é jogável do início ao fim, medir o
// balanceamento de cada dificuldade e gravar um vídeo de demonstração.
//
// Uso (com `npm run dev` ativo):
//   node scripts/partida-automatica.mjs <dificuldade 1-5> [--video] [--rapido]
import { chromium } from 'playwright-core';
import { mkdir, writeFile, readdir, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/';
const DIFF = Number(process.argv[2] ?? 1);
const VIDEO = process.argv.includes('--video');
const SPEED = process.argv.includes('--rapido') ? 0.5 : 1;
const SEEDS = ['CALMO', 'ESTRANHO', 'CAOTICO', 'PANICO', 'IMPOSSIVEL'];
const SEED = process.env.SEED ?? SEEDS[DIFF - 1];
const OUT = path.resolve('docs/evidencias/partidas');
const VIDEO_DIR = path.resolve('apresentacao');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Tempo (ms) que uma pessoa leva para resolver cada minigame (estimativa conservadora).
const THINK = { change: 7000, fefo: 5000, mop: 4000, lightsOut: 7000, stock: 7000, thermostat: 6000, padlock: 4000, cardMachine: 4000, decision: 3000 };

await mkdir(OUT, { recursive: true });
if (VIDEO) await mkdir(VIDEO_DIR, { recursive: true });
const browser = await chromium.launch({ executablePath: existsSync(CHROME) ? CHROME : undefined, headless: true });
const ctx = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  locale: 'pt-BR',
  ...(VIDEO ? { recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } } } : {}),
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
const actions = [];
const log = (s) => {
  actions.push(s);
  console.log(s);
};

// ---------- início pelo link da semente (mesma partida sempre) ----------
await page.goto(`${BASE}?semente=${SEED}&dif=${DIFF}`);
await page.getByRole('button', { name: 'Aceitar desafio' }).click();
await page.waitForFunction(() => !!window.__plantao && !!document.querySelector('.hud'), null, { timeout: 30000 });
await wait(1200);

// ---------- "corpo" do robô dentro da página ----------
await page.evaluate(async () => {
  const pf = await import('/src/game/systems/pathfinding.ts');
  const T = 32;
  const s = () => window.__plantao;
  const all = () => [...s().staticInteractables, ...s().dynamicInteractables];
  const find = (id) => all().find((i) => i.id === id);
  const cellsOf = (rect) => {
    const out = [];
    for (let r = Math.floor(rect.top / T); r < Math.ceil(rect.bottom / T); r++)
      for (let c = Math.floor(rect.left / T); c < Math.ceil(rect.right / T); c++) out.push({ col: c, row: r });
    return out;
  };
  const here = () => pf.toCell(s().player.x, s().player.y);
  const pathTo = (cell) => pf.findPath(here(), cell);
  /** Melhor lugar para ficar em pé ao usar um objeto: vizinho livre mais perto. */
  const standCell = (rect) => {
    const inside = cellsOf(rect);
    const cands = [];
    for (const c of inside) {
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = { col: c.col + dc, row: c.row + dr };
        if (inside.some((x) => x.col === n.col && x.row === n.row)) continue;
        cands.push(n);
      }
    }
    // objetos no chão (sujeira, chaves): ficar ao lado ou em cima
    cands.push(...inside);
    let best = null;
    let bestLen = Infinity;
    for (const c of cands) {
      const p = pathTo(c);
      if (p && p.length < bestLen) {
        best = c;
        bestLen = p.length;
      }
    }
    return best;
  };
  const goTo = (cell, timeout = 25000) =>
    new Promise((resolve) => {
      const game = s();
      const vi = game.bridge.virtualInput;
      let path = pathTo(cell);
      if (!path) return resolve('sem-caminho');
      let i = 0;
      const t0 = performance.now();
      let last = { x: game.player.x, y: game.player.y };
      let stuckSince = performance.now();
      const stop = (why) => {
        vi.x = 0;
        vi.y = 0;
        vi.active = false;
        resolve(why);
      };
      const tick = () => {
        const g = s();
        if (!g || g.finished) return stop('fim');
        if (g.activeMinigame) return stop('minigame');
        const p = { x: g.player.x, y: g.player.y };
        if (Math.hypot(p.x - last.x, p.y - last.y) > 70) return stop('teleportado'); // desmaio
        if (Math.hypot(p.x - last.x, p.y - last.y) > 0.5) stuckSince = performance.now();
        last = p;
        if (performance.now() - stuckSince > 2500) {
          // preso (cliente, gelo): recalcula o caminho
          path = pathTo(cell);
          i = 0;
          stuckSince = performance.now();
          if (!path) return stop('sem-caminho');
        }
        if (performance.now() - t0 > timeout) return stop('tempo');
        // Como uma pessoa: se o boneco ou a Sombra chegam perto, para e encara (congela/afasta).
        const danger = g.threats.find(
          (t) => t.dangerous && (t.id === 'mascot' || t.id === 'shadow') && Math.hypot(t.x - p.x, t.y - p.y) < (t.id === 'mascot' ? 2.5 : 3.5) * T,
        );
        if (danger) {
          vi.x = 0;
          vi.y = 0;
          vi.active = false;
          g.player.facing = Math.atan2(danger.y - p.y, danger.x - p.x);
          stuckSince = performance.now();
          requestAnimationFrame(tick);
          return;
        }
        if (i >= path.length) return stop('ok');
        const tx = path[i].col * T + T / 2;
        const ty = path[i].row * T + T / 2;
        const dx = tx - p.x;
        const dy = ty - p.y;
        const d = Math.hypot(dx, dy);
        if (d < 6) i++;
        else {
          vi.x = dx / d;
          vi.y = dy / d;
          vi.active = true;
        }
        requestAnimationFrame(tick);
      };
      tick();
    });

  window.__bot = {
    /** Anda até o objeto e usa (como apertar E olhando para ele). */
    async act(id) {
      const g = s();
      let it = id === 'spill-mais-perto' ? null : find(id);
      if (id === 'spill-mais-perto') {
        let best = Infinity;
        for (const d of g.dynamicInteractables.filter((x) => x.kind === 'spill')) {
          const c = standCell(d.rect);
          const p = c && pathTo(c);
          if (p && p.length < best) {
            best = p.length;
            it = d;
          }
        }
      }
      if (!it) return { ok: false, why: 'objeto não existe' };
      const cell = standCell(it.rect);
      if (!cell) return { ok: false, why: 'sem lugar para ficar' };
      const walk = await goTo(cell);
      if (walk !== 'ok') return { ok: false, why: walk };
      const gg = s();
      gg.player.facing = Math.atan2(it.rect.centerY - gg.player.sprite.y, it.rect.centerX - gg.player.sprite.x);
      await new Promise((r) => setTimeout(r, 120));
      const a = gg.actionFor(it);
      if (!a.enabled || !a.run) return { ok: false, why: a.reason ?? a.label };
      a.run();
      gg.lastPromptKey = '';
      return { ok: true, label: a.label };
    },
    goToCell: (c, r) => goTo({ col: c, row: r }),
  };
});

// ---------- leitura do estado ----------
const snapshot = () =>
  page.evaluate(() => {
    const s = window.__plantao;
    const c = s.ctrl;
    const front = s.customers.find((x) => x.queueIndex === 0);
    return {
      finished: s.finished,
      clock: c.clock,
      chaos: Math.round(c.chaos.value),
      carry: s.player.carry,
      minigame: s.activeMinigame?.req ?? null,
      events: s.active.filter((e) => !e.done).map((e) => ({ id: e.def.id, fridge: e.data.fridge, asked: e.data.asked })),
      facelessQuest: s.facelessQuest,
      mascotDeflated: s.mascot.deflated,
      frontWaiting: !!front && front.state === 'waiting',
      restockPending: c.restockPending.slice(),
      cleanDone: c.cleanDone,
      stockDone: c.stockDone,
      mandatoryDone: c.mandatoryDone(),
      closing: { ...c.closing },
      spills: s.spills.length,
      misplaced: s.dynamicInteractables.filter((d) => d.kind === 'misplaced').map((d) => d.id),
    };
  });

const dropCarry = (carry) => (carry.kind === 'mop' ? 'mop' : carry.kind === 'product' && !carry.misplaced ? `pallet-${carry.category}` : null);

/** Decide o próximo objetivo (como um jogador atento faria). */
function choose(st) {
  const ev = (id) => st.events.find((e) => e.id === id);
  const carry = st.carry;
  if (ev('blackout')) return 'panel';
  const fr = ev('fridge_open');
  if (fr) return `fridge-${fr.fridge}`;
  if (ev('mascot_moves') && !st.mascotDeflated) return 'blower';
  if (ev('storm_door')) return 'front-door';
  const fl = ev('impossible_product');
  if (fl) {
    if (carry?.kind === 'mystery') return 'register';
    if (st.facelessQuest === 'none' && !fl.asked) return 'register';
    if (st.facelessQuest === 'searching') return carry ? dropCarry(carry) : 'stock-table';
  }
  if (st.frontWaiting || ev('card_machine')) return 'register';
  // O rádio gera bastante caos (0,3/s): desligar logo.
  if (ev('radio')) return 'radio';
  // Eventos que somam pouco caos: com caos baixo, as tarefas obrigatórias vêm antes.
  const optional = () => (ev('phone_call') ? 'phone' : ev('stock_noise') ? 'noisy-box' : null);
  if (st.chaos >= 40 && optional()) return optional();
  if (carry?.kind === 'product') return `shelf-${carry.category}`;
  if (st.restockPending.length) return carry ? dropCarry(carry) : `pallet-${st.restockPending[0]}`;
  // Sujeiras: só as que faltam para a meta; as extras são ignoradas (custam pouco caos).
  if (!st.cleanDone && st.spills > 0) return carry?.kind === 'mop' ? 'spill-mais-perto' : carry ? dropCarry(carry) : 'mop';
  if (!st.stockDone) return carry ? dropCarry(carry) : 'stock-table';
  if (optional()) return optional();
  if (st.misplaced.length && !st.mandatoryDone) return carry ? dropCarry(carry) : st.misplaced[0];
  if (st.mandatoryDone) {
    if (carry?.kind === 'mop') return 'mop';
    if (!st.closing.keys) return 'keys';
    if (!st.closing.thermostat) return 'fridge-1';
    if (!st.closing.backDoor) return 'back-door';
    return 'front-door';
  }
  return null;
}

// ---------- mãos do robô: resolve os minigames pela interface ----------
const DEN = [5000, 2000, 1000, 500, 200, 100, 50, 25, 10, 5];
const moneyLabel = (d) => (d >= 100 ? `R$${d / 100} (adicionar ${d / 100} ${d === 100 ? 'real' : 'reais'})` : `${d}¢ (adicionar ${d} centavos)`);
const clickSel = (sel) => page.evaluate((q) => document.querySelector(q)?.click(), sel);
const clickText = (text) =>
  page.evaluate((t) => [...document.querySelectorAll('[role=dialog] button')].find((b) => b.textContent.includes(t))?.click(), text);

async function solve(req) {
  await wait(THINK[req.type] * SPEED);
  switch (req.type) {
    case 'change': {
      let rest = req.puzzle.changeCents;
      for (const d of DEN)
        while (rest >= d) {
          await clickSel(`button[aria-label="${moneyLabel(d)}"]`);
          rest -= d;
          await wait(120);
        }
      await clickText('Entregar troco');
      break;
    }
    case 'fefo': {
      const order = [...req.items].sort((a, b) => a.days - b.days);
      for (const it of order) {
        await page.evaluate((name) => [...document.querySelectorAll('.fefo-item')].find((b) => b.textContent.includes(name))?.click(), it.name);
        await wait(250);
      }
      break;
    }
    case 'mop':
      for (let pass = 0; pass < 2; pass++)
        for (let i = 0; i < req.grid.dirt.length; i++) {
          await page.evaluate((k) => document.querySelectorAll('.mop-cell')[k]?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })), i);
          await wait(60);
        }
      break;
    case 'lightsOut': {
      const press = (b, i) => {
        const n = b.slice();
        const r = Math.floor(i / 3);
        const c = i % 3;
        for (const [rr, cc] of [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) if (rr >= 0 && rr < 3 && cc >= 0 && cc < 3) n[rr * 3 + cc] = !n[rr * 3 + cc];
        return n;
      };
      let sol = [];
      for (let mask = 0; mask < 512; mask++) {
        let b = req.board;
        const mv = [];
        for (let i = 0; i < 9; i++) if (mask & (1 << i)) (b = press(b, i)), mv.push(i);
        if (b.every(Boolean) && (!sol.length || mv.length < sol.length)) sol = mv;
      }
      for (const i of sol) {
        await page.evaluate((k) => document.querySelectorAll('.breaker')[k]?.click(), i);
        await wait(300);
      }
      break;
    }
    case 'stock':
      for (const want of req.puzzle.requested) {
        await page.evaluate(
          (w) => [...document.querySelectorAll('.box-btn')].find((b) => b.querySelector('code')?.textContent === w.code && b.textContent.includes(w.product))?.click(),
          want,
        );
        await wait(300);
      }
      break;
    case 'thermostat': {
      const rows = req.fridges.length;
      for (let i = 0; i < rows; i++) {
        let t = req.fridges[i].temp;
        while (t !== 3) {
          await page.evaluate(([k, up]) => document.querySelectorAll('.thermo-row')[k].querySelectorAll('button')[up ? 1 : 0].click(), [i, t < 3]);
          t += t < 3 ? 1 : -1;
          await wait(60);
        }
      }
      await clickText('Confirmar temperaturas');
      break;
    }
    case 'padlock':
      for (let i = 0; i < 3; i++)
        for (let v = req.start[i]; v !== req.code[i]; v = (v + 1) % 10) {
          await clickSel(`button[aria-label="Roda ${i + 1}: aumentar"]`);
          await wait(80);
        }
      await clickText('Trancar e encerrar');
      break;
    case 'cardMachine': {
      const names = { '▲': 'triângulo', '●': 'círculo', '■': 'quadrado', '◆': 'losango' };
      for (const sym of req.sequence) {
        await clickSel(`button[aria-label="${names[sym]}"]`);
        await wait(250);
      }
      break;
    }
    case 'decision': {
      const pick = { faceless: 'search', phone: 'listen', noisyBox: 'tape', voucher: 'refuse' }[req.dialog.id];
      const idx = Math.max(0, req.dialog.options.findIndex((o) => o.id === pick));
      await page.evaluate((k) => document.querySelectorAll('.choice')[k]?.click(), idx);
      break;
    }
  }
  await wait(500);
}

// ---------- laço principal ----------
const t0 = Date.now();
let idle = 0;
for (;;) {
  const st = await snapshot();
  if (st.finished) break;
  if (st.minigame) {
    log(`[${st.clock}] 🧩 minigame: ${st.minigame.type}${st.minigame.type === 'decision' ? ' (' + st.minigame.dialog.id + ')' : ''}`);
    await solve(st.minigame);
    continue;
  }
  const goal = choose(st);
  if (!goal) {
    if (idle++ % 10 === 0) log(`[${st.clock}] ⏳ sem tarefa: aguardando cliente perto do caixa`);
    await page.evaluate(() => window.__bot.goToCell(3, 13));
    await wait(800);
    continue;
  }
  const r = await page.evaluate((id) => window.__bot.act(id), goal);
  log(`[${st.clock}] ${r.ok ? '✅' : '⚠️'} ${goal}: ${r.ok ? r.label : r.why} (caos ${st.chaos}%)`);
  await wait(250);
  if (Date.now() - t0 > 9 * 60 * 1000) {
    log('Tempo-limite do roteiro atingido');
    break;
  }
}

await page.waitForSelector('.result-hero', { timeout: 15000 }).catch(() => {});
await wait(1500);
const result = await page.evaluate(() => {
  const s = window.__plantao;
  return {
    titulo: document.querySelector('.result-outcome')?.textContent,
    avaliacao: document.querySelector('.rating')?.textContent,
    pontos: document.querySelector('.score-big')?.textContent,
    horario: s.ctrl.clock,
    segundosSobrando: Math.round(s.ctrl.secondsLeft),
    estatisticas: s.ctrl.stats,
    eventos: s.eventLog.map((e) => `${e.at} ${e.emoji} ${e.title} ${e.resolved ? '✅' : '❌'}`),
  };
});
const nome = `dificuldade-${DIFF}-${SEED.toLowerCase()}`;
await writeFile(path.join(OUT, `${nome}.json`), JSON.stringify({ dificuldade: DIFF, semente: SEED, ...result, errosNaPagina: errors, acoes: actions }, null, 2), 'utf8');
console.log(`\n=== ${SEED} (dificuldade ${DIFF}) ===\n${result.titulo} | ${result.avaliacao} | ${result.pontos} | fim ${result.horario} | ${result.segundosSobrando}s sobrando | erros na página: ${errors.length}`);
await page.screenshot({ path: path.join(OUT, `${nome}-resultado.png`) });
await ctx.close();
await browser.close();
if (VIDEO) {
  const vids = (await readdir(VIDEO_DIR)).filter((f) => f.endsWith('.webm') && !f.startsWith('partida-'));
  if (vids[0]) await rename(path.join(VIDEO_DIR, vids[0]), path.join(VIDEO_DIR, `partida-demo-${nome}.webm`));
  console.log(`🎬 vídeo: apresentacao/partida-demo-${nome}.webm`);
}
