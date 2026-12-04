// Teste de fumaça em vários navegadores: Chrome (instalado), Firefox e WebKit (motor do Safari).
// Uso: com `npm run dev` ativo, rode `node scripts/navegadores.mjs`.
// Firefox/WebKit vêm do Playwright: `npx playwright-core install firefox webkit`.
import { chromium, firefox, webkit } from 'playwright-core';
import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/';
const OUT = path.resolve('docs/evidencias');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await mkdir(OUT, { recursive: true });

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const targets = [
  ['Chrome', chromium, { executablePath: existsSync(CHROME) ? CHROME : undefined }],
  ['Edge', chromium, { executablePath: existsSync(EDGE) ? EDGE : undefined }],
  ['WebKit (Safari)', webkit, {}],
  // Firefox: a build do Playwright depende do runtime "mozglue" via side-by-side e não abre em
  // algumas versões do Windows; com o Firefox oficial instalado, use o canal BiDi 'moz-firefox'.
  ['Firefox', firefox, process.env.FIREFOX_BIDI ? { channel: 'moz-firefox' } : {}],
];

const results = [];
for (const [nome, type, launchOpts] of targets) {
  const r = { navegador: nome, versao: '', checks: {}, erros: [] };
  let browser;
  try {
    browser = await type.launch({ headless: true, ...launchOpts });
    r.versao = browser.version();
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: 'pt-BR' });
    page.on('pageerror', (e) => r.erros.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && r.erros.push(m.text()));

    await page.goto(BASE);
    await page.waitForSelector('.logo', { timeout: 20000 });
    r.checks['menu carrega'] = true;

    await page.getByRole('radio', { name: /Calmo/ }).check();
    await page.getByRole('button', { name: /Começar/ }).click();
    await page.waitForFunction(() => !!window.__plantao && !!document.querySelector('.hud'), null, { timeout: 30000 });
    await page.getByRole('button', { name: /Começar o turno/ }).click({ timeout: 5000 }).catch(() => {}); // resumo "Como vencer"
    await wait(1000);
    r.checks['partida inicia'] = true;
    r.checks['renderizador'] = await page.evaluate(() => (window.__plantao.game.config.renderType === 2 ? 'WebGL' : 'Canvas'));

    // Teclado: segura S para descer
    const y0 = await page.evaluate(() => window.__plantao.player.y);
    await page.keyboard.down('s');
    await wait(700);
    await page.keyboard.up('s');
    const y1 = await page.evaluate(() => window.__plantao.player.y);
    r.checks['anda com teclado'] = y1 - y0 > 20;

    // Relógio anda
    const c0 = await page.evaluate(() => window.__plantao.ctrl.elapsed);
    await wait(1200);
    r.checks['relógio anda'] = (await page.evaluate(() => window.__plantao.ctrl.elapsed)) > c0;

    // Interação real: pega o rodo e limpa uma sujeira jogando o minigame
    await page.evaluate(() => {
      const s = window.__plantao;
      s.debugTeleport(1, 9);
      s.player.facing = -Math.PI / 2;
    });
    await wait(250);
    await page.keyboard.press('e');
    await wait(200);
    r.checks['interage com E (pega o rodo)'] = await page.evaluate(() => window.__plantao.player.carry?.kind === 'mop');
    await page.evaluate(() => {
      const s = window.__plantao;
      const sp = s.spills[0];
      s.debugTeleport(sp.col, sp.row + 1);
      s.player.facing = -Math.PI / 2;
    });
    await wait(250);
    await page.keyboard.press('e');
    await page.waitForSelector('.mop-grid', { timeout: 5000 });
    // Clica célula por célula enquanto o minigame estiver aberto (ele fecha sozinho ao terminar).
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < 20; i++) {
        if ((await page.locator('.mop-cell').count()) === 0) break;
        await page.locator('.mop-cell').nth(i).click({ timeout: 2000 }).catch(() => {});
      }
    }
    await wait(800);
    r.checks['minigame de limpeza conclui'] = await page.evaluate(() => window.__plantao.ctrl.stats.spillsCleaned === 1);

    // Pausa com Esc
    await page.keyboard.press('Escape');
    await wait(400);
    const t0 = await page.evaluate(() => window.__plantao.ctrl.elapsed);
    await wait(700);
    r.checks['pausa congela o relógio'] = (await page.evaluate(() => window.__plantao.ctrl.elapsed)) === t0 && (await page.locator('[role=dialog]').count()) === 1;
    await page.screenshot({ path: path.join(OUT, `navegador-${nome.split(' ')[0].toLowerCase()}.png`) });
    await page.keyboard.press('Escape');
    await wait(300);

    // Fim de turno → tela de resultado + cartão PNG
    await page.evaluate(() => window.__plantao.ctrl.mistake(500));
    await page.waitForSelector('.result-hero', { timeout: 10000 });
    await page.waitForSelector('img.share-preview', { timeout: 10000 });
    r.checks['tela de resultado + cartão PNG'] = true;
    r.checks['salvou recordes (LocalStorage)'] = await page.evaluate(() => JSON.parse(localStorage.getItem('plantao317:save')).records.shiftsPlayed >= 1);
  } catch (e) {
    r.erros.push('FALHA NO ROTEIRO: ' + String(e).split('\n')[0]);
  } finally {
    await browser?.close();
  }
  const ok = Object.values(r.checks).filter((v) => v === true || typeof v === 'string').length;
  console.log(`\n${r.navegador} ${r.versao}: ${ok}/${Object.keys(r.checks).length} verificações ok, ${r.erros.length} erro(s)`);
  for (const [k, v] of Object.entries(r.checks)) console.log(`  ${v === false ? '❌' : '✅'} ${k}${typeof v === 'string' ? `: ${v}` : ''}`);
  for (const e of r.erros) console.log(`  ⚠ ${e}`);
  results.push(r);
}
await writeFile(path.join(OUT, 'navegadores.json'), JSON.stringify(results, null, 2), 'utf8');
