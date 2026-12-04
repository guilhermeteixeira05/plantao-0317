// Confere o jogo PUBLICADO (build de produção): menu, clima, partida e celular.
// Uso: node scripts/verificar-publicado.mjs [url]
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';

const URL = process.argv[2] ?? 'https://guilhermeteixeira05.github.io/plantao-0317/';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await chromium.launch({ executablePath: existsSync(CHROME) ? CHROME : undefined, headless: true });
const out = [];
for (const [nome, opts] of [
  ['computador', { viewport: { width: 1280, height: 800 } }],
  ['celular', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }],
]) {
  const ctx = await browser.newContext({ locale: 'pt-BR', ...opts });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const res = await page.goto(URL);
  await page.waitForSelector('.logo', { timeout: 20000 });
  out.push(`${nome}: HTTP ${res.status()} · título "${await page.title()}"`);
  await page.getByRole('radio', { name: /Calmo/ }).check();
  await page.getByRole('button', { name: /Começar/ }).click();
  await page.waitForSelector('.hud', { timeout: 30000 });
  await page.getByRole('button', { name: /Começar o turno/ }).click({ timeout: 5000 }).catch(() => {}); // resumo "Como vencer"
  await page.waitForFunction(() => document.querySelector('canvas'), null, { timeout: 15000 });
  await page.waitForTimeout(2500);
  const relogio = await page.locator('.hud-clock').innerText();
  out.push(`${nome}: partida iniciou (canvas + HUD, relógio ${relogio.split('\n')[0]})${nome === 'celular' ? ` · joystick: ${(await page.locator('.joystick').count()) ? 'sim' : 'não'}` : ''}`);
  await page.screenshot({ path: `docs/evidencias/publicado-${nome}.png` });
  out.push(`${nome}: erros de console: ${errors.length}${errors.length ? ' → ' + errors.join(' | ') : ''}`);
  // link do desafio diário
  await page.goto(`${URL}?desafio=2026-12-01`);
  await page.waitForSelector('text=Você recebeu um desafio', { timeout: 15000 });
  out.push(`${nome}: link do desafio diário abre o convite ✅`);
  await ctx.close();
}
await browser.close();
console.log(out.join('\n'));
