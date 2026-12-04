# PLANTÃO 03:17 — FECHA ESSA LOJA!

> *"Você só precisa terminar seu turno. O problema é que os clientes não são normais."*

Jogo indie web de **terror cômico** em um mercadinho brasileiro 24 horas. Você é o plantonista da madrugada: atenda clientes estranhos, reponha prateleiras, limpe a bagunça, religue a energia e **feche a loja antes das 06:00** — enquanto um boneco de posto inflável, uma coisa que sai do freezer, uma sombra que só existe no apagão e um freguês sem rosto tornam tudo mais difícil.

Projeto A3 · React + TypeScript + Vite + Phaser 3 · Open-Meteo · LocalStorage

## ▶ Jogar agora: **https://guilhermeteixeira05.github.io/plantao-0317/**

Desafio do dia (mesmo turno para todos): `https://guilhermeteixeira05.github.io/plantao-0317/?desafio=AAAA-MM-DD` · Repositório: https://github.com/guilhermeteixeira05/plantao-0317

![Menu do jogo](docs/evidencias/menu-desktop.png)

---

## Objetivo
Entregar uma experiência curta (5–6 min), gratuita, sem instalação, acessível e altamente rejogável/compartilhável — veja o problema e o público em [docs/etapa-1-problema-publico.md](docs/etapa-1-problema-publico.md).

## Como jogar
1. Escolha **Desafio diário** (igual para todo mundo hoje) ou **Turno livre** (5 dificuldades).
2. O relógio começa às **03:17**. Cumpra as tarefas da lista:
   - **Caixa:** monte o troco com cédulas e moedas do Real (menos peças = bônus).
   - **Reposição:** pegue o fardo no Estoque, leve à gôndola certa e organize pela validade.
   - **Limpeza:** pegue o rodo no balde (canto do caixa) e esfregue as manchas.
   - **Conferência:** na mesa do Estoque, ache as caixas com o código igual ao da nota.
3. Resolva os **eventos** (apagão, geladeira aberta, telefone, rádio, maquininha…).
4. Com as obrigatórias feitas, faça o **fechamento**: chaves → termostatos (2–5 °C) → porta dos fundos → cadeado da porta da frente.

### Regras
- **Vitória:** trancar a porta da frente antes das 06:00.
- **Derrota:** ser capturado por uma ameaça (Calmo/Estranho/Caótico perdoam alguns desmaios), caos em 100% ou chegar às 06:00 sem fechar.
- **Caos** sobe com clientes esperando, eventos ignorados, sujeira extra e erros; desce quando você resolve coisas.
- Em minigames o relógio continua, mas as ameaças param.

### Ameaças
| Ameaça | Comportamento | Como escapar |
|---|---|---|
| Seu Biruta (boneco de posto) | Só anda quando você não olha | Olhe para ele (lanterna) ou desligue o soprador na entrada |
| Friozinho | Sai da geladeira aberta, deixa gelo escorregadio | Feche a geladeira de onde ele saiu |
| Sombra do apagão | Segue o som dos passos, foge da luz | Ande devagar (Shift), aponte a lanterna, religue a energia |
| Freguês Sem Rosto | Pede um produto impossível; se negado, persegue | Ache o produto na mesa de conferência e entregue no caixa |

## Controles
| Ação | Teclado | Toque |
|---|---|---|
| Andar | WASD ou setas | Joystick (esquerda) |
| Andar em silêncio | Shift | Inclinar pouco o joystick |
| Interagir | E, Espaço ou Enter | Botão amarelo **E** |
| Pausar | Esc ou P | Botão ⏸ |
| Fechar minigame | Esc ou "Depois" | "Depois" |

## Tecnologias
React 18 · TypeScript 5 · Vite 6 · Phaser 3.90 (Arcade Physics) · CSS · Web Audio API · Web Share API · LocalStorage · Open-Meteo · Vitest + Testing Library + axe-core.

## Estrutura de pastas
```
src/
├── game/        core/ scenes/ entities/ systems/ events/ minigames/ maps/ assets/
├── components/  Modal, Logo, ChaosMeter, TouchControls, minigames/ (UI acessível)
├── features/    menu/ game/ results/ scoreboard/ achievements/ daily-challenge/ settings/ weather/ howto/
├── services/    weatherService, storage, audioService, shareService
├── hooks/       useAppStore, useWeather, useFocusTrap, useIsTouch
├── data/        dificuldades, conquistas, produtos, clientes, diálogos, dicas
├── types/  utils/  styles/  tests/
docs/            documentação A3 (etapas 1–4, heurísticas, acessibilidade, API, evidências)
```
Detalhes: [docs/arquitetura.md](docs/arquitetura.md).

## Instalação e execução local
Requisitos: **Node.js 20+** e npm.
```bash
npm install
npm run dev       # abre em http://localhost:5173
```

## Configurações (dentro do jogo)
Áudio (geral, música, efeitos, mudo) · reduzir efeitos e animações · sustos suaves · alto contraste · tamanho do texto · dicas nos minigames · controles de toque (auto/sempre/nunca) · dificuldade padrão · clima real ligado/desligado · apagar progresso (com confirmação). Tudo salvo no LocalStorage.

## Links compartilháveis
- Desafio do dia: `?desafio=AAAA-MM-DD`
- Mesma partida livre de um amigo: `?semente=CODIGO&dif=N` (+ `&clima=rain&calor=1` quando o clima real influenciou)

## API utilizada
[Open-Meteo](https://open-meteo.com/) — geocodificação (`/v1/search`) e clima atual (`/v1/forecast?current=…`), sem chave, com cache de 30 min e modo offline identificado. **Weather data by Open-Meteo.com**, licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Documentação: [docs/api-open-meteo.md](docs/api-open-meteo.md).

## Testes
```bash
npm test             # 65 testes automatizados (Vitest)
npm run build        # verificação de tipos + build de produção
```
Com o jogo rodando (`npm run dev`), os roteiros abaixo controlam um navegador de verdade (Playwright):
```bash
npm run evidencias   # capturas de tela, axe, HTML_CodeSniffer, celular, zoom 200%, árvore ARIA
npm run navegadores  # Chrome, Edge e WebKit (Safari): partida, teclado, minigame, pausa, resultado
npm run contraste    # contraste WCAG de 44 combinações de cores (inclui o HUD sobre o mapa)
npm run partida -- 3 # robô joga um turno inteiro na dificuldade 3 (use --video para gravar)
npm run partida -- 1 --demo # vídeo de apresentação narrado (gere antes as vozes: scripts/gerar-narracao.ps1)
```
Resultados (axe e HTML_CodeSniffer: 0 erros; Lighthouse mobile: Acessibilidade 100; 3 motores de navegador; partidas automáticas): [docs/evidencias-testes.md](docs/evidencias-testes.md).

## Deploy
Publicado em **https://guilhermeteixeira05.github.io/plantao-0317/** (GitHub Pages, publicado em 01/12/2026).

- **GitHub Pages (automático):** depois de `gh auth login --web --scopes workflow`, rode `powershell -ExecutionPolicy Bypass -File scripts\publicar.ps1` — cria o repositório, envia o código, ativa o Pages e mostra a URL. O workflow `.github/workflows/deploy-pages.yml` testa, compila e publica a cada push na `main`.
- **Netlify/Vercel:** build `npm run build`, pasta `dist`.
Detalhes: [docs/etapa-4-implementacao-testes-deploy.md](docs/etapa-4-implementacao-testes-deploy.md).

## Créditos de recursos visuais e sonoros
| Recurso | Origem | Licença |
|---|---|---|
| Pixel art (personagens, ameaças, mapa, objetos, partículas) | Original, desenhada em código (`src/game/assets/`) | Do projeto |
| Efeitos sonoros e trilha | Originais, sintetizados em tempo real com Web Audio (`src/services/audioService.ts`) | Do projeto |
| Fonte "Press Start 2P" (CodeMan38) | `@fontsource/press-start-2p` | SIL Open Font License 1.1 |
| Fonte "VT323" (Peter Hull) | `@fontsource/vt323` | SIL Open Font License 1.1 |
| Dados meteorológicos | Open-Meteo.com | CC BY 4.0 |
| Ícones | Emojis do sistema do usuário | — |

Marcas e produtos do mercadinho são **fictícios**. Os jogos citados como referência (Lethal Company, Content Warning, R.E.P.O., PEAK, Overcooked) foram estudados apenas como gênero; nada deles foi copiado.

## Equipe

| Integrante | RA |
|---|---|
| Guilherme Pereira Teixeira | 824212194 |
| Gabriel Pereira | 824228350 |
| Henrique Araujo Soares | 824227998 |
| João Luiz da Silva | 82420546 |

O que falta fazer: [docs/passo-a-passo-equipe.md](docs/passo-a-passo-equipe.md)
