// Partida automática: um "robô jogador" anda pelo mapa (joystick virtual, com
// colisões e caminhos reais), interage com os objetos e resolve os minigames
// clicando na interface, com tempo de "pensar" parecido com o de uma pessoa.
// Serve para: provar que o turno é jogável do início ao fim, medir o
// balanceamento de cada dificuldade e gravar um vídeo de demonstração.
//
// Uso (com `npm run dev` ativo):
//   node scripts/partida-automatica.mjs <dificuldade 1-5> [--video] [--rapido]
//   node scripts/partida-automatica.mjs 1 --demo   → vídeo de apresentação (MP4 com som):
//     cartões (problema, público, solução, resultados), passeio pelo menu, clima,
//     acessibilidade, partida completa e resultado, com cursor, NARRAÇÃO e legendas.
//     Sai em apresentacao/video-demonstracao.mp4. A narração vem de scripts/narracao.json;
//     gere os áudios antes com scripts/gerar-narracao.ps1 (sem eles, só as legendas aparecem).
import { chromium } from 'playwright-core';
import { mkdir, writeFile, readdir, rename } from 'node:fs/promises';
import { existsSync, writeFileSync, appendFileSync, readFileSync } from 'node:fs';
import path from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/';
const DIFF = Number(process.argv[2] ?? 1);
const VIDEO = process.argv.includes('--video');
const DEMO = process.argv.includes('--demo');
const DEMO_CODE = process.env.DEMO_CODE ?? 'PLANTA3';
const SPEED = process.argv.includes('--rapido') ? 0.5 : 1;
const SEEDS = ['CALMO', 'ESTRANHO', 'CAOTICO', 'PANICO', 'IMPOSSIVEL'];
const SEED = process.env.SEED ?? SEEDS[DIFF - 1];
const OUT = path.resolve('docs/evidencias/partidas');
const VIDEO_DIR = path.resolve('apresentacao');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Tempo (ms) que uma pessoa leva para resolver cada minigame (estimativa conservadora).
const THINK = { change: 7000, fefo: 5000, mop: 4000, power: 1500, stock: 7000, thermostat: 6000, padlock: 4000, cardMachine: 4000, decision: 3000 };

await mkdir(OUT, { recursive: true });
if (VIDEO || DEMO) await mkdir(VIDEO_DIR, { recursive: true });
const browser = await chromium.launch({
  executablePath: existsSync(CHROME) ? CHROME : undefined,
  headless: true,
  // Demo: a própria aba se grava (imagem + som do jogo); o som não sai nas caixas do PC.
  ...(DEMO ? { ignoreDefaultArgs: ['--mute-audio'], args: ['--auto-accept-this-tab-capture', '--autoplay-policy=no-user-gesture-required'] } : {}),
});
const ctx = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  locale: 'pt-BR',
  ...(VIDEO && !DEMO ? { recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } } } : {}),
  ...(DEMO ? { permissions: ['clipboard-read', 'clipboard-write'] } : {}),
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
const actions = [];
const log = (s) => {
  actions.push(s);
  console.log(s);
};

// ---------- modo demonstração: gravador, cursor visível e legendas ----------
const DEMO_FILE = path.join(VIDEO_DIR, 'video-demonstracao.mp4');
function demoKit() {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const FONT = "'VT323', monospace";
  let cursor = null;
  let cap = null;
  let card = null;
  const queue = [];
  let busy = false;
  const ensureCursor = () => {
    if (cursor) return cursor;
    cursor = document.createElement('div');
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML =
      '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M3 2 L3 21 L8 16.5 L11.5 24 L15 22.5 L11.6 15 L18 15 Z" fill="#fff" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    cursor.style.cssText =
      'position:fixed;left:1180px;top:640px;z-index:2147483645;pointer-events:none;filter:drop-shadow(1px 2px 2px rgba(0,0,0,.6));transition:left .4s ease,top .4s ease';
    document.body.appendChild(cursor);
    return cursor;
  };
  const ripple = (x, y) => {
    const r = document.createElement('div');
    r.style.cssText = `position:fixed;left:${x - 14}px;top:${y - 14}px;width:28px;height:28px;border-radius:50%;border:3px solid #ffd23f;z-index:2147483644;pointer-events:none;transition:transform .35s ease,opacity .35s ease`;
    document.body.appendChild(r);
    requestAnimationFrame(() => {
      r.style.transform = 'scale(1.7)';
      r.style.opacity = '0';
    });
    setTimeout(() => r.remove(), 450);
  };
  const ensureCap = () => {
    if (cap) return cap;
    cap = document.createElement('div');
    cap.setAttribute('aria-hidden', 'true');
    cap.style.cssText = `position:fixed;left:50%;top:12px;transform:translate(-50%,0);max-width:600px;width:max-content;z-index:2147483647;pointer-events:none;background:rgba(12,8,24,.94);color:#fff;border:2px solid #ffd23f;border-radius:10px;padding:8px 16px;font:26px/1.15 ${FONT};text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.55);opacity:0;transition:opacity .3s ease,transform .3s ease`;
    document.body.appendChild(cap);
    return cap;
  };
  // Na partida a legenda fica no alto (entre os painéis do HUD); nos menus e cartões, embaixo.
  const placeCap = (el) => {
    const inGame = !!document.querySelector('.hud') && !document.querySelector('.result-hero') && !card;
    el.style.top = inGame ? '12px' : 'auto';
    el.style.bottom = inGame ? 'auto' : '18px';
    el.style.maxWidth = inGame ? '600px' : '980px';
  };
  const runQueue = async () => {
    busy = true;
    const el = ensureCap();
    while (queue.length) {
      const [text, ms] = queue.shift();
      placeCap(el);
      el.textContent = text;
      el.style.opacity = '1';
      await sleep(ms);
    }
    el.style.opacity = '0';
    busy = false;
  };
  // ---- narração: áudio + legenda sincronizada (frases divididas pelo tamanho) ----
  const chunks = (text) => {
    const out = [];
    for (const p of text.split(/(?<=[.!?:;])\s+/)) {
      if (p.length <= 110) {
        out.push(p);
        continue;
      }
      let cur = '';
      for (const piece of p.split(/(?<=,)\s+/)) {
        if (cur && `${cur} ${piece}`.length > 110) {
          out.push(cur);
          cur = piece;
        } else cur = cur ? `${cur} ${piece}` : piece;
      }
      if (cur) out.push(cur);
    }
    const merged = [];
    for (const c of out) {
      const last = merged[merged.length - 1];
      if (last && last.length < 40 && `${last} ${c}`.length <= 120) merged[merged.length - 1] = `${last} ${c}`;
      else merged.push(c);
    }
    return merged;
  };
  let subToken = 0;
  const ctxQ = [];
  let fillers = [];
  let fillOn = false;
  let fillTimer = null;
  let talking = false;
  let lastEnd = 0;
  const showSubs = async (text, ms, token) => {
    const el = ensureCap();
    const parts = chunks(text);
    const total = parts.reduce((s, p) => s + p.length, 0);
    for (const p of parts) {
      if (subToken !== token) return;
      placeCap(el);
      el.textContent = p;
      el.style.opacity = '1';
      await sleep((ms * p.length) / total);
    }
  };
  window.__demo = {
    // Abaixa o som do jogo enquanto a narração fala (mesmo módulo de áudio do jogo).
    async duck(on) {
      try {
        const a = (await import('/src/services/audioService.ts')).audio;
        if (!a?.ctx || !a.master) return;
        const base = a.vol.muted ? 0 : a.vol.master;
        a.master.gain.setTargetAtTime(on ? base * 0.3 : base, a.ctx.currentTime, 0.2);
      } catch {
        /* sem áudio do jogo ainda */
      }
    },
    async speak(id, text, dur) {
      const token = ++subToken;
      const audio = new Audio(`/__narracao/${id}.wav`);
      const ended = new Promise((r) => {
        audio.onended = r;
        audio.onerror = r;
      });
      void window.__demo.duck(true);
      let ok = true;
      try {
        await audio.play();
      } catch {
        ok = false;
      }
      const ms = (dur || Math.max(2.5, text.length / 14)) * 1000;
      void showSubs(text, ms, token);
      await Promise.race([ok ? ended : sleep(ms), sleep(ms + 2500)]);
      if (subToken === token && cap) cap.style.opacity = '0';
      void window.__demo.duck(false);
    },
    // Fala agora (espera a fala anterior terminar). Usado nos menus e na pausa.
    async speakNow(id, text, dur) {
      while (talking) await sleep(100);
      talking = true;
      try {
        await window.__demo.speak(id, text, dur);
        lastEnd = performance.now();
      } finally {
        talking = false;
      }
    },
    // Durante a partida: falas do momento (descartadas se ficarem velhas) e, nos
    // intervalos, as explicações gerais (fillers), na ordem.
    enqueue(item) {
      ctxQ.push({ ...item, t: performance.now() });
      void window.__demo.pump();
    },
    setFillers(list) {
      fillers = list.slice();
    },
    setFill(on) {
      fillOn = on;
      if (on && !fillTimer) fillTimer = setInterval(() => void window.__demo.pump(), 800);
      if (!on && fillTimer) {
        clearInterval(fillTimer);
        fillTimer = null;
      }
    },
    async pump() {
      if (talking) return;
      talking = true;
      try {
        for (;;) {
          let next = null;
          while (ctxQ.length) {
            const c = ctxQ.shift();
            if (performance.now() - c.t < c.maxAge) {
              next = c;
              break;
            }
          }
          if (!next && fillOn && fillers.length && performance.now() - lastEnd > 1800) next = fillers.shift();
          if (!next) break;
          await window.__demo.speak(next.id, next.text, next.dur);
          lastEnd = performance.now();
          await sleep(500);
        }
      } finally {
        talking = false;
      }
    },
    async idle() {
      while (talking) await sleep(100);
    },
    recording: false,
    async pointXY(x, y, ms = 420) {
      const c = ensureCursor();
      const cx = parseFloat(c.style.left);
      const cy = parseFloat(c.style.top);
      if (Math.hypot(cx - x, cy - y) < 4) {
        ripple(x, y);
        return sleep(40);
      }
      c.style.transition = `left ${ms}ms ease, top ${ms}ms ease`;
      c.style.left = `${x}px`;
      c.style.top = `${y}px`;
      await sleep(ms + 60);
      ripple(x, y);
    },
    pointEl(el, ms = 320) {
      if (!el) return Promise.resolve();
      const r = el.getBoundingClientRect();
      return this.pointXY(r.left + r.width / 2, r.top + Math.min(r.height / 2, 22), ms);
    },
    caption(text, ms = 4500) {
      queue.push([text, ms]);
      if (queue.length > 2) queue.splice(0, queue.length - 2);
      if (!busy) runQueue();
    },
    async card(lines, show) {
      if (show) {
        card?.remove();
        card = document.createElement('div');
        card.setAttribute('aria-hidden', 'true');
        card.style.cssText =
          'position:fixed;inset:0;z-index:2147483646;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:radial-gradient(circle at 50% 40%,#2a1747,#0b0716 70%);color:#fff;text-align:center;padding:30px 70px 120px;transition:opacity .6s ease';
        card.innerHTML = lines
          .map(([t, kind]) =>
            kind === 'title'
              ? `<div style="font:40px/1.3 'Press Start 2P',monospace;color:#ffd23f;text-shadow:4px 4px 0 #7b2cbf">${t}</div>`
              : kind === 'title2'
                ? `<div style="font:26px/1.3 'Press Start 2P',monospace;color:#ffd23f;text-shadow:3px 3px 0 #7b2cbf;margin-bottom:8px">${t}</div>`
                : kind === 'img'
                  ? `<img src="${t}" alt="" style="max-width:64%;max-height:52vh;border:3px solid #ffd23f;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.6)">`
                  : kind === 'big'
                    ? `<div style="font:40px/1.1 ${FONT};color:#5ce1e6">${t}</div>`
                    : `<div style="font:30px/1.2 ${FONT};color:#e9e3ff">${t}</div>`,
          )
          .join('');
        document.body.appendChild(card);
      } else if (card) {
        card.style.opacity = '0';
        await sleep(650);
        card.remove();
        card = null;
      }
    },
    armRecorder() {
      const b = document.createElement('button');
      b.id = 'demo-rec';
      b.style.cssText = 'position:fixed;left:0;top:0;width:6px;height:6px;opacity:0;z-index:2147483647';
      b.onclick = async () => {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: { frameRate: 30 },
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 2, suppressLocalAudioPlayback: true },
          preferCurrentTab: true,
        });
        const type = 'video/mp4;codecs=avc1.4D401F,mp4a.40.2';
        const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 2_000_000, audioBitsPerSecond: 128_000 });
        let pending = Promise.resolve();
        rec.ondataavailable = (e) => {
          pending = pending.then(async () => {
            const buf = new Uint8Array(await e.data.arrayBuffer());
            let bin = '';
            for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
            await window.__chunk(btoa(bin));
          });
        };
        window.__demo.stopRecorder = () =>
          new Promise((res) => {
            rec.onstop = () => pending.then(res);
            rec.stop();
            stream.getTracks().forEach((t) => t.stop());
          });
        rec.start(2000);
        window.__demo.recording = true;
        b.remove();
      };
      document.body.appendChild(b);
    },
  };
}
// Narração: texto em scripts/narracao.json; áudios em apresentacao/narracao (scripts/gerar-narracao.ps1).
const NARR_DIR = path.resolve('apresentacao/narracao');
const FALAS = Object.fromEntries(JSON.parse(readFileSync('scripts/narracao.json', 'utf8')).falas.map((f) => [f.id, f.legenda]));
const DURS = existsSync(path.join(NARR_DIR, 'duracoes.json')) ? JSON.parse(readFileSync(path.join(NARR_DIR, 'duracoes.json'), 'utf8').replace(/^﻿/, '')) : {};
const fala = (id) => [id, FALAS[id] ?? id, DURS[id] ?? 0];
/** Fala e espera terminar. */
const narrate = (id) => page.evaluate(([i, t, d]) => window.__demo.speakNow(i, t, d), fala(id));
/** Põe na fila da partida (descarta se esperar mais que maxAge ms). */
const narrateBg = (id, maxAge = 12000) => page.evaluate(([i, t, d, m]) => window.__demo.enqueue({ id: i, text: t, dur: d, maxAge: m }), [...fala(id), maxAge]);
/** Fala enquanto faz as ações; segue quando os dois terminam. */
async function during(id, fn) {
  const p = narrate(id);
  await fn();
  await p;
}
if (DEMO) {
  if (!Object.keys(DURS).length) console.warn('⚠️  Sem áudios da narração (rode scripts/gerar-narracao.ps1): o vídeo sai só com legendas.');
  await ctx.route('**/__narracao/**', (route) => {
    const nome = decodeURIComponent(new URL(route.request().url()).pathname.split('/__narracao/')[1] ?? '');
    const file = nome.startsWith('img/') ? path.resolve('docs/evidencias', nome.slice(4)) : path.join(NARR_DIR, nome);
    return existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404, body: '' });
  });
}
const showCard = (lines) => page.evaluate((l) => window.__demo.card(l, true), lines);
const hideCard = () => page.evaluate(() => window.__demo.card(null, false));
async function tap(loc, after = 600) {
  await loc.scrollIntoViewIfNeeded();
  const b = await loc.boundingBox();
  if (b) await page.evaluate(([x, y]) => window.__demo.pointXY(x, y), [b.x + b.width / 2, b.y + Math.min(b.height / 2, 22)]);
  await loc.click();
  await wait(after);
}
async function hoverOver(loc, ms = 1500) {
  const b = await loc.boundingBox();
  if (b) await page.evaluate(([x, y]) => window.__demo.pointXY(x, y, 700), [b.x + Math.min(b.width / 2, 260), b.y + Math.min(b.height / 2, 60)]);
  await wait(ms);
}
async function scrollSlow(total, ms) {
  await page.evaluate(() => window.__demo.pointXY(900, 430, 500));
  await page.mouse.move(900, 430);
  const steps = Math.max(1, Math.round(ms / 60));
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, total / steps);
    await wait(60);
  }
}
const back = () => page.getByRole('button', { name: /Voltar \(Esc\)/ });
async function tapIfThere(loc, after) {
  if (await loc.count()) await tap(loc.first(), after);
}

async function demoIntro() {
  writeFileSync(DEMO_FILE, Buffer.alloc(0));
  await page.exposeFunction('__chunk', (b64) => appendFileSync(DEMO_FILE, Buffer.from(b64, 'base64')));
  await page.addInitScript(demoKit);
  await page.goto(BASE);
  await page.getByRole('heading', { name: /Desafio diário/ }).waitFor({ timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  await showCard([
    ['PLANTÃO 03:17', 'title'],
    ['Fecha essa loja!', 'big'],
    ['Demonstração do jogo · Projeto A3', 'text'],
  ]);
  await page.evaluate(() => window.__demo.armRecorder());
  await page.click('#demo-rec');
  await page.waitForFunction(() => window.__demo.recording, null, { timeout: 10000 });
  await wait(1200);
  await narrate('abertura');
  await wait(500);
  // problema, público e solução
  await showCard([
    ['O problema', 'title2'],
    ['Quem joga em pausas curtas tem poucos jogos que sejam, ao mesmo tempo:', 'text'],
    ['rápidos · acessíveis · imprevisíveis · compartilháveis', 'big'],
    ['Os de terror cômico que viralizaram pedem PC, instalação e amigos online', 'text'],
  ]);
  await narrate('problema');
  await showCard([
    ['Público-alvo (hipótese)', 'title2'],
    ['Jovens de 16 a 30 anos que jogam em sessões curtas', 'big'],
    ['4 personas: Bia, Rafael, Dona Lúcia e Thiago', 'text'],
    ['Teste real com 2 participantes de 15 anos: gostaram, mas não entenderam como vencer', 'text'],
  ]);
  await narrate('publico');
  await showCard([
    ['A solução', 'title2'],
    ['Terror cômico num mercadinho brasileiro 24h', 'big'],
    ['Turno das 03:17 às 06:00 · cerca de 6 minutos', 'text'],
    ['No navegador, no computador ou no celular · sem instalar · sem conta', 'text'],
    ['Sem violência gráfica', 'text'],
  ]);
  await narrate('solucao');
  await hideCard();

  // menu
  await during('menu', async () => {
    await hoverOver(page.locator('.daily-card').first(), 3500);
    await hoverOver(page.locator('.diff-options'), 3500);
  });
  // como jogar
  await tap(page.getByRole('button', { name: /Como jogar/ }), 600);
  await during('comojogar', () => scrollSlow(1500, 7000));
  await tap(back(), 700);
  // clima real
  await tap(page.getByRole('button', { name: /Clima da sua cidade/ }), 700);
  await during('clima', async () => {
    await tap(page.locator('#city'), 300);
    await page.locator('#city').pressSequentially('Recife', { delay: 150 });
    await wait(400);
    await tap(page.getByRole('button', { name: 'Buscar', exact: true }), 300);
    const firstCity = page.getByRole('list', { name: 'Resultados da busca' }).getByRole('button').first();
    const found = await firstCity.waitFor({ timeout: 15000 }).then(
      () => true,
      () => false,
    );
    if (found) {
      await wait(800);
      await tap(firstCity, 1200);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
  });
  await tapIfThere(back(), 700);
  // acessibilidade
  await tap(page.getByRole('button', { name: /Configurações e acessibilidade/ }), 700);
  await during('acessibilidade', async () => {
    await scrollSlow(320, 1500);
    const hc = page.locator('label.toggle', { hasText: 'Alto contraste' });
    await tap(hc, 3000);
    await tap(hc, 500);
  });
  await tap(back(), 700);
  // começar o turno
  await during('comecar', async () => {
    await tap(page.locator('label.diff-option', { hasText: '1. Calmo' }), 700);
    await tap(page.locator('#seed-code'), 300);
    await page.locator('#seed-code').pressSequentially(DEMO_CODE, { delay: 170 });
  });
  await tap(page.getByRole('button', { name: 'Jogar', exact: true }), 0);
}

async function demoOutro() {
  await page.evaluate(() => window.__demo.setFill(false));
  await page.evaluate(() => window.__demo.idle());
  await during('resultado', async () => {
    await wait(2500);
    await scrollSlow(800, 5000);
  });
  await showCard([
    ['Quando o jogador perde', 'title2'],
    ['/__narracao/img/por-que-perdi.png', 'img'],
  ]);
  await narrate('derrota');
  await hideCard();
  await scrollSlow(900, 2000);
  await during('compartilhar', () => tapIfThere(page.getByRole('button', { name: /Copiar link do turno/ }), 1500));
  await tap(page.getByRole('button', { name: /Menu principal/ }), 1000);
  await tap(page.getByRole('button', { name: /Conquistas/ }), 700);
  await during('conquistas', async () => {
    await scrollSlow(500, 2500);
    await tap(back(), 600);
    await tap(page.getByRole('button', { name: /Recordes e histórico/ }), 2500);
  });
  await tap(back(), 600);
  await showCard([
    ['Testes técnicos', 'title2'],
    ['65 testes automáticos', 'big'],
    ['Chrome · Edge · WebKit (motor do Safari) · celular emulado', 'text'],
    ['axe: 0 violações · Lighthouse: 100 em acessibilidade · WAVE: 0 erros', 'text'],
    ['Robô jogador venceu em todas as dificuldades', 'text'],
  ]);
  await narrate('testes');
  await showCard([
    ['Teste com 2 pessoas reais', 'title2'],
    ['7 de 16 tarefas · nenhuma vitória', 'big'],
    ['Nota SUS: 51,25 (meta: 68)', 'big'],
    ['Problemas apontados: quadro de luz confuso e não entender como vencer', 'text'],
    ['Os dois foram corrigidos (falta testar a versão nova com pessoas)', 'text'],
  ]);
  await narrate('usuarios');
  await showCard([
    ['Próximos passos', 'title2'],
    ['Testar a versão corrigida com mais pessoas', 'text'],
    ['Teste com leitor de tela (NVDA ou TalkBack): ainda não feito', 'text'],
    ['Medir o tempo de cada tarefa', 'text'],
  ]);
  await narrate('proximos');
  await showCard([
    ['PLANTÃO 03:17', 'title'],
    ['Obrigado! Jogue no computador ou no celular:', 'text'],
    ['guilhermeteixeira05.github.io/plantao-0317', 'big'],
    ['Equipe: Guilherme Pereira Teixeira · Gabriel Pereira · Henrique Araujo Soares · João Luiz da Silva', 'text'],
  ]);
  await narrate('fim');
  await wait(3000);
  await page.evaluate(() => window.__demo.stopRecorder());
}

// ---------- início ----------
if (DEMO) await demoIntro();
else {
  // pelo link da semente (mesma partida sempre)
  await page.goto(`${BASE}?semente=${SEED}&dif=${DIFF}`);
  await page.getByRole('button', { name: 'Aceitar desafio' }).click();
}
await page.waitForFunction(() => !!window.__plantao && !!document.querySelector('.hud'), null, { timeout: 30000 });
// Resumo "Como vencer" (aparece até a primeira vitória): o robô lê e começa o turno.
const startBtn = page.getByRole('button', { name: /Começar o turno/ });
if (await startBtn.waitFor({ timeout: 5000 }).then(() => true, () => false)) {
  if (DEMO) {
    await during('comovencer', () => wait(2000));
    await tap(startBtn, 400);
  } else await startBtn.click();
}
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
      events: s.active
        .filter((e) => !e.done)
        .map((e) => ({ id: e.def.id, fridge: e.data.fridge, asked: e.data.asked, title: e.def.title, emoji: e.def.emoji, hint: e.def.hint })),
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
// No modo demonstração (window.__demo) o cursor visível vai até o botão antes do clique.
const clickSel = (sel) =>
  page.evaluate(async (q) => {
    const el = document.querySelector(q);
    await window.__demo?.pointEl(el);
    el?.click();
  }, sel);
const clickText = (text) =>
  page.evaluate(async (t) => {
    const el = [...document.querySelectorAll('[role=dialog] button')].find((b) => b.textContent.includes(t));
    await window.__demo?.pointEl(el);
    el?.click();
  }, text);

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
        await page.evaluate(async (name) => {
          const el = [...document.querySelectorAll('.fefo-item')].find((b) => b.textContent.includes(name));
          await window.__demo?.pointEl(el);
          el?.click();
        }, it.name);
        await wait(250);
      }
      break;
    }
    case 'mop':
      for (let pass = 0; pass < 2; pass++)
        for (let i = 0; i < req.grid.dirt.length; i++) {
          await page.evaluate(async (k) => {
            const el = document.querySelectorAll('.mop-cell')[k];
            await window.__demo?.pointEl(el, 90);
            el?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
          }, i);
          await wait(60);
        }
      break;
    case 'power':
      await clickSel('.power-btn');
      break;
    case 'stock':
      for (const want of req.puzzle.requested) {
        await page.evaluate(async (w) => {
          const el = [...document.querySelectorAll('.box-btn')].find((b) => b.querySelector('code')?.textContent === w.code && b.textContent.includes(w.product));
          await window.__demo?.pointEl(el);
          el?.click();
        }, want);
        await wait(300);
      }
      break;
    case 'thermostat': {
      const rows = req.fridges.length;
      for (let i = 0; i < rows; i++) {
        let t = req.fridges[i].temp;
        while (t !== 3) {
          await page.evaluate(
            async ([k, up]) => {
              const el = document.querySelectorAll('.thermo-row')[k].querySelectorAll('button')[up ? 1 : 0];
              await window.__demo?.pointEl(el, 200);
              el.click();
            },
            [i, t < 3],
          );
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
      await page.evaluate(async (k) => {
        const el = document.querySelectorAll('.choice')[k];
        await window.__demo?.pointEl(el);
        el?.click();
      }, idx);
      break;
    }
  }
  await wait(500);
}

// ---------- laço principal ----------
const t0 = Date.now();
let idle = 0;
// Narração da demonstração: primeira vez de cada minigame, primeiro evento e fechamento liberado.
const seenMg = new Set();
let eventNarrated = false;
let closingNarrated = false;
let pauseShown = !DEMO;
if (DEMO) {
  await narrateBg('inicio', 20000);
  // Explicações gerais, faladas nos intervalos entre as falas do momento (as que não couberem ficam de fora).
  await page.evaluate((l) => window.__demo.setFillers(l), ['f_hud', 'f_proximo', 'f_bloqueio', 'f_arq1', 'f_arq2', 'f_acess', 'f_caos', 'f_semente', 'f_robo', 'f_deploy'].map((id) => {
    const [i, t, d] = fala(id);
    return { id: i, text: t, dur: d };
  }));
  await page.evaluate(() => window.__demo.setFill(true));
}
for (;;) {
  const st = await snapshot();
  if (st.finished) break;
  if (DEMO) {
    if (!eventNarrated && st.events.length) {
      eventNarrated = true;
      await narrateBg('evento');
    }
    if (st.minigame && !seenMg.has(st.minigame.type)) {
      seenMg.add(st.minigame.type);
      if (FALAS[`mg_${st.minigame.type}`]) await narrateBg(`mg_${st.minigame.type}`, 10000);
    }
    if (!closingNarrated && st.mandatoryDone) {
      closingNarrated = true;
      await narrateBg('fechamento', 15000);
    }
    if (!pauseShown && !st.minigame && Date.now() - t0 > 40000) {
      pauseShown = true;
      await page.keyboard.press('Escape');
      const cont = page.getByRole('button', { name: /Continuar/ });
      const paused = await cont.waitFor({ timeout: 2500 }).then(
        () => true,
        () => false,
      );
      if (paused) {
        await narrate('pausa');
        await tap(cont, 600);
      }
      continue;
    }
  }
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
const semente = DEMO ? DEMO_CODE : SEED;
console.log(`\n=== ${semente} (dificuldade ${DIFF}) ===\n${result.titulo} | ${result.avaliacao} | ${result.pontos} | fim ${result.horario} | ${result.segundosSobrando}s sobrando | erros na página: ${errors.length}`);
if (DEMO) {
  await demoOutro();
  console.log(`🎬 vídeo: ${path.relative(process.cwd(), DEMO_FILE)} (${Math.round((Date.now() - t0) / 1000)} s de partida)`);
} else {
  await writeFile(path.join(OUT, `${nome}.json`), JSON.stringify({ dificuldade: DIFF, semente: SEED, ...result, errosNaPagina: errors, acoes: actions }, null, 2), 'utf8');
  await page.screenshot({ path: path.join(OUT, `${nome}-resultado.png`) });
}
await ctx.close();
await browser.close();
if (VIDEO) {
  const vids = (await readdir(VIDEO_DIR)).filter((f) => f.endsWith('.webm') && !f.startsWith('partida-'));
  if (vids[0]) await rename(path.join(VIDEO_DIR, vids[0]), path.join(VIDEO_DIR, `partida-demo-${nome}.webm`));
  console.log(`🎬 vídeo: apresentacao/partida-demo-${nome}.webm`);
}
