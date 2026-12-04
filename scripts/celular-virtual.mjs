// Teste em celulares VIRTUAIS (emulação do Playwright) no site publicado.
// iPhone 13 → motor WebKit (o mesmo do Safari); Pixel 7 → Chrome.
// Uso: node scripts/celular-virtual.mjs [url]
import { chromium, webkit, devices } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const URL = process.argv[2] ?? 'https://guilhermeteixeira05.github.io/plantao-0317/';
const OUT = path.resolve('docs/evidencias/celular-virtual');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
await mkdir(OUT, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const aparelhos = [
  ['iphone13', 'iPhone 13 (WebKit/Safari)', webkit, {}, devices['iPhone 13'], devices['iPhone 13 landscape']],
  ['pixel7', 'Pixel 7 (Chrome)', chromium, { executablePath: existsSync(CHROME) ? CHROME : undefined }, devices['Pixel 7'], devices['Pixel 7 landscape']],
];

const report = [];
for (let [id, nome, type, launch, retrato, paisagem] of aparelhos) {
  let browser;
  try {
    browser = await type.launch({ headless: true, ...launch });
  } catch (e) {
    // Se o WebKit do Playwright não abrir nesta máquina, emula o mesmo aparelho no Chrome.
    console.log(`⚠ ${nome}: navegador não abriu (${String(e).split('\n')[0]}); usando o Chrome com a mesma emulação de aparelho.`);
    nome = nome.replace('(WebKit/Safari)', '(emulado no Chrome)');
    browser = await chromium.launch({ headless: true, executablePath: existsSync(CHROME) ? CHROME : undefined });
  }
  for (const [orient, dev] of [
    ['em-pe', retrato],
    ['deitado', paisagem],
  ]) {
    const ctx = await browser.newContext({ ...dev, locale: 'pt-BR' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    const r = { aparelho: nome, orientacao: orient, tela: `${dev.viewport.width}×${dev.viewport.height}`, checks: {} };

    await page.goto(URL);
    await page.waitForSelector('.logo', { timeout: 30000 });
    await wait(800);
    r.checks['menu sem rolagem lateral'] = (await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 0;
    if (orient === 'em-pe') await page.screenshot({ path: path.join(OUT, `${id}-1-menu.png`) });

    await page.getByRole('radio', { name: /Calmo/ }).check();
    await page.getByRole('button', { name: /Começar/ }).click();
    await page.waitForSelector('.hud', { timeout: 30000 });
    await page.getByRole('button', { name: /Começar o turno/ }).click({ timeout: 5000 }).catch(() => {}); // resumo "Como vencer"
    await page.waitForSelector('.joystick', { timeout: 15000 });
    await wait(2000);
    r.checks['controles de toque aparecem'] = (await page.locator('.joystick').count()) === 1 && (await page.locator('.touch-interact').count()) === 1;

    // Anda para baixo com o joystick (toque/arrasto)
    const zona0 = (await page.locator('.zone-tag').innerText()).trim();
    const box = await page.locator('.joystick').boundingBox();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx, cy + 50, { steps: 5 });
    await wait(1600);
    await page.mouse.up();
    await wait(400);
    const zona1 = (await page.locator('.zone-tag').innerText()).trim();
    r.checks['joystick move o personagem (mudou de área)'] = zona0 !== zona1;
    r.zonas = `${zona0} → ${zona1}`;

    r.checks['controles não cobrem o HUD'] = await page.evaluate(() => {
      const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const hud = [...document.querySelectorAll('.hud .hud-box, .hud .icon-btn')].map((e) => e.getBoundingClientRect());
      return !['.joystick', '.touch-interact'].some((s) => {
        const c = document.querySelector(s)?.getBoundingClientRect();
        return c && hud.some((h) => hit(c, h));
      });
    });
    await page.screenshot({ path: path.join(OUT, `${id}-2-partida-${orient}.png`) });

    // Pausa pelo botão de toque
    await page.getByRole('button', { name: /Pausar/ }).tap();
    await wait(500);
    r.checks['pausa abre pelo toque'] = (await page.locator('[role=dialog]').count()) === 1;
    if (orient === 'em-pe') await page.screenshot({ path: path.join(OUT, `${id}-3-pausa.png`) });

    r.checks['sem erros no console'] = errors.length === 0;
    r.erros = errors;
    report.push(r);
    const ok = Object.values(r.checks).filter(Boolean).length;
    console.log(`${nome} ${orient} ${r.tela}: ${ok}/${Object.keys(r.checks).length} ok · ${r.zonas}${errors.length ? ' · erros: ' + errors.join(' | ') : ''}`);
    for (const [k, v] of Object.entries(r.checks)) if (!v) console.log(`   ❌ ${k}`);
    await ctx.close();
  }
  await browser.close();
}
await writeFile(path.join(OUT, 'resultado.json'), JSON.stringify(report, null, 2), 'utf8');
