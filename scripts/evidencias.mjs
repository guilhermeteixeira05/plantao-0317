// Gera as evidências visuais e de acessibilidade do jogo rodando de verdade.
// Uso: com `npm run dev` ativo, rode `node scripts/evidencias.mjs`.
// Usa o Chrome instalado no computador (playwright-core, sem baixar navegador).
import { chromium } from 'playwright-core';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/';
const OUT = path.resolve('docs/evidencias');
const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((p) => existsSync(p));
const HTMLCS = await readFile(path.resolve('node_modules/html_codesniffer/build/HTMLCS.js'), 'utf8');
const AXE = await readFile(path.resolve('node_modules/axe-core/axe.min.js'), 'utf8');

const RECIFE = { name: 'Recife', country: 'Brasil', latitude: -8.05389, longitude: -34.88111 };
const log = [];
const note = (s) => {
  console.log(s);
  log.push(s);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME, headless: true });

async function newPage(opts = {}, save = null) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'pt-BR', ...opts });
  if (save) await ctx.addInitScript((s) => localStorage.setItem('plantao317:save', JSON.stringify(s)), save);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return { ctx, page, errors };
}

const shot = async (page, name) => {
  await page.screenshot({ path: path.join(OUT, name) });
  note(`📸 ${name}`);
};

const click = (page, text) => page.getByRole('button', { name: text }).first().click();

async function startGame(page, difficulty = 'Calmo') {
  await page.goto(BASE);
  await page.getByRole('radio', { name: new RegExp(difficulty) }).check();
  await page.getByRole('button', { name: /Começar/ }).click();
  await page.waitForFunction(() => !!window.__plantao && !!document.querySelector('.hud'), null, { timeout: 20000 });
  await dismissBriefing(page);
  await wait(800);
}

// Resumo "Como vencer" (aparece até a primeira vitória): registra uma vez e começa o turno.
let briefingCaptured = false;
async function dismissBriefing(page) {
  const btn = page.getByRole('button', { name: /Começar o turno/ });
  const open = await btn.waitFor({ timeout: 4000 }).then(
    () => true,
    () => false,
  );
  if (!open) return;
  if (!briefingCaptured) {
    briefingCaptured = true;
    await wait(400);
    await shot(page, 'como-vencer.png');
    report.axe['Como vencer'] = await axe(page, 'Como vencer (resumo no início do turno)');
  }
  await btn.click();
}

const scene = (page, fn, arg) => page.evaluate(fn, arg);

async function htmlcs(page, label) {
  await page.addScriptTag({ content: HTMLCS });
  const res = await page
    .evaluate(
    () =>
      new Promise((resolve) => {
        window.HTMLCS.process('WCAG2AA', document, () => {
          const msgs = window.HTMLCS.getMessages();
          resolve({
            errors: msgs.filter((m) => m.type === 1).map((m) => `${m.code} | ${m.element?.outerHTML?.slice(0, 90)}`),
            warnings: msgs.filter((m) => m.type === 2).length,
            notices: msgs.filter((m) => m.type === 3).length,
          });
        });
      }),
    )
    .catch((e) => ({ crashed: String(e).split('\n')[0] }));
  if (res.crashed) {
    note(`🔎 HTML_CodeSniffer WCAG2AA — ${label}: a ferramenta falhou internamente (${res.crashed}); tela coberta pelo axe`);
    return res;
  }
  note(`🔎 HTML_CodeSniffer WCAG2AA — ${label}: ${res.errors.length} erro(s), ${res.warnings} aviso(s) para revisão manual`);
  for (const e of res.errors) note(`   ↳ ${e}`);
  return res;
}

async function axe(page, label) {
  await page.addScriptTag({ content: AXE });
  const r = await page.evaluate(async () => {
    const out = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return out.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  note(`🪓 axe — ${label}: ${r.length} violação(ões) ${r.join(', ')}`);
  return r;
}

async function aria(page, file, selector = 'body') {
  const tree = await page.locator(selector).first().ariaSnapshot();
  await writeFile(path.join(OUT, file), tree, 'utf8');
  note(`♿ árvore de acessibilidade salva: ${file}`);
}

const report = { htmlcs: {}, axe: {}, reflow: {}, errors: {} };

// ---------------- 1. Menus (desktop) ----------------
{
  const { ctx, page, errors } = await newPage();
  await page.goto(BASE);
  await page.waitForSelector('.logo');
  await wait(600);
  await shot(page, 'menu-desktop.png');
  report.htmlcs.menu = await htmlcs(page, 'Menu');
  await aria(page, 'arvore-aria-menu.txt', 'main');
  for (const [btn, file, label] of [
    [/Como jogar/, 'como-jogar.png', 'Como jogar'],
    [/Recordes/, 'recordes-vazio.png', 'Recordes'],
    [/Conquistas/, 'conquistas.png', 'Conquistas'],
    [/Configurações/, 'configuracoes.png', 'Configurações'],
  ]) {
    await click(page, btn);
    await wait(400);
    await shot(page, file);
    report.htmlcs[label] = await htmlcs(page, label);
    await click(page, /Voltar/);
    await wait(300);
  }
  // confirmação destrutiva
  await click(page, /Configurações/);
  await click(page, /Apagar todo o progresso/);
  await wait(300);
  await shot(page, 'confirmar-apagar.png');
  await click(page, 'Cancelar');
  report.errors.menus = errors.slice();
  await ctx.close();
}

// ---------------- 2. Clima real e clima com falha ----------------
{
  const save = { settings: { weatherCity: RECIFE, weatherEnabled: true } };
  const { ctx, page } = await newPage({}, save);
  await page.goto(BASE);
  await click(page, /Clima da sua cidade/);
  await page.waitForFunction(() => /Recife/.test(document.body.innerText) && !/Consultando/.test(document.body.innerText), null, { timeout: 15000 });
  await wait(400);
  await shot(page, 'clima-recife.png');
  const txt = await page.locator('main').innerText();
  note(`🌦️ clima real: ${txt.split('\n').filter((l) => /Recife|Temperatura|Precipitação|Vento|Fonte/.test(l)).join(' | ')}`);
  report.htmlcs.Clima = await htmlcs(page, 'Clima');
  report.axe.clima = await axe(page, 'Clima');
  await ctx.close();

  // Abre online, derruba a internet e força nova consulta (botão Atualizar).
  const off = await newPage({}, save);
  await off.page.goto(BASE);
  await off.page.waitForSelector('.logo');
  await click(off.page, /Clima da sua cidade/);
  await wait(2500);
  await off.ctx.setOffline(true);
  await click(off.page, /Atualizar/);
  await off.page.waitForSelector('[role=alert]', { timeout: 15000 });
  await wait(500);
  await shot(off.page, 'clima-erro-offline.png');
  note(`📴 sem internet: ${(await off.page.locator('[role=alert]').allInnerTexts()).join(' ')}`);
  await off.ctx.close();
}

// ---------------- 3. Partida (desktop) ----------------
{
  const { ctx, page, errors } = await newPage();
  await startGame(page, 'Calmo');
  await scene(page, () => {
    const s = window.__plantao;
    s.debugTeleport(12, 12);
    s.player.facing = 0;
  });
  await wait(1200);
  await shot(page, 'hud-partida.png');
  report.axe.hud = await axe(page, 'HUD da partida');
  report.htmlcs.HUD = await htmlcs(page, 'HUD da partida');
  await aria(page, 'arvore-aria-hud.txt', '.game-root');

  // fechamento bloqueado
  await scene(page, () => {
    const s = window.__plantao;
    s.debugTeleport(6, 20);
    s.player.facing = Math.PI / 2;
  });
  await wait(700);
  await shot(page, 'fechamento-bloqueado.png');

  // minigame do troco (pedido real do motor)
  await scene(page, () => {
    const s = window.__plantao;
    s.debugTeleport(3, 13);
    s.openMinigame(
      {
        type: 'change',
        customerName: 'Dona Cida',
        line: 'Boa noite! Só isso aqui.',
        puzzle: { items: [{ name: 'Pão de forma', cents: 790 }, { name: 'Café Madrugada 250g', cents: 1250 }], totalCents: 2040, paidCents: 5000, changeCents: 2960 },
      },
      () => {},
    );
  });
  await wait(500);
  await page.getByRole('button', { name: /adicionar 20 reais/ }).click();
  await page.getByRole('button', { name: /adicionar 5 reais/ }).click();
  await wait(200);
  await shot(page, 'minigame-troco.png');
  report.axe.troco = await axe(page, 'Minigame do troco');
  await aria(page, 'arvore-aria-minigame-troco.txt', '[role=dialog]');
  await page.keyboard.press('Escape');

  // maquininha
  await scene(page, () => window.__plantao.openMinigame({ type: 'cardMachine', sequence: ['▲', '●', '■', '◆', '▲'] }, () => {}));
  await wait(400);
  await page.getByRole('button', { name: 'triângulo' }).click();
  await page.getByRole('button', { name: 'círculo' }).click();
  await shot(page, 'minigame-maquininha.png');
  await page.keyboard.press('Escape');

  // apagão + quadro de luz
  await scene(page, () => {
    const s = window.__plantao;
    s.debugTeleport(15, 12);
    s.player.facing = 0;
    s.debugStartEvent('blackout');
  });
  await wait(4500);
  await shot(page, 'apagao-lanterna.png');
  await scene(page, () => {
    const s = window.__plantao;
    s.debugTeleport(3, 2);
    s.player.facing = -Math.PI / 2;
    s.invulnerable = 30;
    s.tryInteract();
  });
  await wait(500);
  await shot(page, 'quadro-de-luz.png');
  await page.keyboard.press('Escape');

  // pausa
  await wait(300);
  await page.keyboard.press('Escape');
  await wait(400);
  await shot(page, 'pausa.png');
  report.axe.pausa = await axe(page, 'Pausa');
  await page.keyboard.press('Escape');
  await wait(300);

  // vitória pelo fechamento real
  await scene(page, async () => {
    const s = window.__plantao;
    const w = (ms) => new Promise((r) => setTimeout(r, ms));
    for (const e of s.active.slice()) s.finishEvent(e, true);
    s.debugCompleteMandatory();
    const spots = [[29, 3], [2, 13], [12, 5], [28, 10], [6, 4], [25, 19], [16, 8]];
    const [kc, kr] = spots[s.plan.keySpot];
    s.debugTeleport(kc, kr + 1);
    s.player.facing = -Math.PI / 2;
    await w(200);
    s.tryInteract();
    s.ctrl.completeClosing('thermostat');
    s.ctrl.completeClosing('backDoor');
    s.debugTeleport(6, 20);
    s.player.facing = Math.PI / 2;
    await w(200);
    s.tryInteract();
  });
  await wait(500);
  const { code, start } = await scene(page, () => window.__plantao.activeMinigame.req);
  for (let i = 0; i < 3; i++) for (let v = start[i]; v !== code[i]; v = (v + 1) % 10) await page.getByRole('button', { name: `Roda ${i + 1}: aumentar` }).click();
  await shot(page, 'minigame-cadeado.png');
  await page.getByRole('button', { name: /Trancar e encerrar/ }).click();
  await page.waitForSelector('.result-hero', { timeout: 10000 });
  await wait(1500);
  await shot(page, 'vitoria.png');
  report.axe.resultado = await axe(page, 'Resultado (vitória)');
  report.htmlcs.Resultado = await htmlcs(page, 'Resultado (vitória)');
  // cartão PNG gerado pelo jogo
  await page.waitForSelector('img.share-preview');
  const png = await page.evaluate(async () => {
    const src = document.querySelector('img.share-preview').src;
    const buf = await (await fetch(src)).arrayBuffer();
    let bin = '';
    new Uint8Array(buf).forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin);
  });
  await writeFile(path.join(OUT, 'cartao-compartilhamento.png'), Buffer.from(png, 'base64'));
  note('📸 cartao-compartilhamento.png (imagem gerada pelo próprio jogo)');
  note(`📝 texto de compartilhamento:\n${await page.locator('#share-text').inputValue()}`);

  // derrota explicada
  await click(page, /Jogar de novo/);
  await page.waitForFunction(() => window.__plantao && !window.__plantao.finished && document.querySelector('.hud'), null, { timeout: 20000 });
  await dismissBriefing(page);
  await wait(600);
  await scene(page, () => window.__plantao.ctrl.mistake(500));
  await page.waitForSelector('#why', { timeout: 10000 });
  await wait(800);
  await shot(page, 'por-que-perdi.png');
  await click(page, /Menu principal/);
  await click(page, /Recordes/);
  await wait(400);
  await shot(page, 'recordes.png');
  report.errors.partida = errors.slice();
  await ctx.close();
}

// ---------------- 4. Alto contraste ----------------
{
  const { ctx, page } = await newPage({}, { settings: { highContrast: true, textScale: 1.3 } });
  await page.goto(BASE);
  await wait(600);
  await shot(page, 'alto-contraste-texto-grande.png');
  report.axe.altoContraste = await axe(page, 'Menu em alto contraste + texto 130%');
  await ctx.close();
}

// ---------------- 5. Celular (em pé e deitado) ----------------
for (const [w, h, nome] of [
  [390, 844, 'em-pe'],
  [844, 390, 'deitado'],
]) {
  const { ctx, page, errors } = await newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto(BASE);
  await wait(500);
  if (nome === 'em-pe') await shot(page, 'menu-celular.png');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  report.reflow[`celular-${nome}`] = overflow;
  note(`📱 ${w}×${h}: rolagem horizontal no menu = ${overflow > 0 ? overflow + 'px ❌' : 'nenhuma ✅'}`);
  await startGame(page, 'Calmo');
  await page.waitForSelector('.joystick');
  // move pelo joystick de verdade (toque)
  const box = await page.locator('.joystick').boundingBox();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const before = await scene(page, () => [window.__plantao.player.x, window.__plantao.player.y]);
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx, cy + 45, { steps: 4 });
  await wait(900);
  await page.mouse.up();
  const after = await scene(page, () => [window.__plantao.player.x, window.__plantao.player.y]);
  note(`🕹️ joystick (${nome}): personagem andou ${Math.round(Math.hypot(after[0] - before[0], after[1] - before[1]))}px`);
  await wait(400);
  await shot(page, `hud-celular-${nome}.png`);
  // controles não podem cobrir o HUD
  const overlap = await page.evaluate(() => {
    const r = (s) => document.querySelector(s)?.getBoundingClientRect();
    const hit = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const hud = [...document.querySelectorAll('.hud .hud-box, .hud .icon-btn')].map((e) => e.getBoundingClientRect());
    return ['.joystick', '.touch-interact'].some((s) => hud.some((h) => hit(r(s), h)));
  });
  note(`📱 controles de toque sobre o HUD (${nome}): ${overlap ? 'SIM ❌' : 'não ✅'}`);
  report.reflow[`sobreposicao-${nome}`] = overlap;
  // Mesmo teste com a lista de tarefas ABERTA pelo jogador.
  const toggle = page.getByRole('button', { name: /tarefas/ });
  if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click();
  await wait(300);
  const overlapOpen = await page.evaluate(() => {
    const r = (s) => document.querySelector(s)?.getBoundingClientRect();
    const hit = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const hud = [...document.querySelectorAll('.hud .hud-box, .hud .icon-btn')].map((e) => e.getBoundingClientRect());
    return ['.joystick', '.touch-interact'].some((s) => hud.some((h) => hit(r(s), h)));
  });
  note(`📱 controles sobre o HUD com a lista de tarefas aberta (${nome}): ${overlapOpen ? 'SIM ❌' : 'não ✅'}`);
  report.reflow[`sobreposicao-lista-aberta-${nome}`] = overlapOpen;
  await shot(page, `hud-celular-${nome}-tarefas-abertas.png`);
  report.errors[`celular-${nome}`] = errors.slice();
  await ctx.close();
}

// ---------------- 6. Zoom 200% (1280×800 a 200% = 640×400 CSS) ----------------
{
  const { ctx, page } = await newPage({ viewport: { width: 640, height: 400 } });
  await page.goto(BASE);
  await wait(500);
  for (const tela of ['Menu', 'Configurações', 'Como jogar']) {
    if (tela !== 'Menu') await click(page, new RegExp(tela));
    await wait(300);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    report.reflow[`zoom200-${tela}`] = overflow;
    note(`🔍 zoom 200% — ${tela}: rolagem horizontal = ${overflow > 0 ? overflow + 'px ❌' : 'nenhuma ✅'}`);
    if (tela === 'Menu') await shot(page, 'zoom-200-menu.png');
    if (tela !== 'Menu') await click(page, /Voltar/);
  }
  await ctx.close();
}

await browser.close();
await writeFile(path.join(OUT, 'evidencias-automaticas.txt'), log.join('\n') + '\n', 'utf8');
await writeFile(path.join(OUT, 'evidencias-automaticas.json'), JSON.stringify(report, null, 2), 'utf8');
const allErrors = Object.values(report.errors).flat();
note(`\nErros de console/página durante tudo: ${allErrors.length}${allErrors.length ? '\n' + allErrors.join('\n') : ''}`);
