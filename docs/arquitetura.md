# Arquitetura do software

## 1. Visão geral

```mermaid
flowchart LR
  subgraph React[React — interface acessível]
    App --> Menu & Telas & GameScreen
    GameScreen --> HUD & Minigames & Pausa & Toque
  end
  subgraph Phaser[Phaser 3 — mundo do jogo]
    BootScene --> ShiftScene
    ShiftScene --> Entidades & Iluminação & Eventos
  end
  subgraph Puro[Sistemas puros TS — testáveis sem navegador]
    ShiftController & ChaosSystem & ScoreSystem & EventDirector & shiftPlan & Pathfinding & minigames
  end
  subgraph Serviços
    weatherService[(Open-Meteo)] & storage[(LocalStorage)] & audio[Web Audio] & share[Web Share]
  end
  GameScreen <-- GameBridge (eventos tipados) --> ShiftScene
  ShiftScene --> Puro
  React --> Serviços
```

**Princípio:** regras do jogo **não dependem** do Phaser nem do React. A cena (Phaser) só desenha, move e detecta proximidade; o `ShiftController` decide relógio, caos, objetivos, vitória/derrota e o "próximo passo" mostrado no HUD (`nextStep()`). A interface (React) renderiza HUD, menus e minigames em HTML semântico. Os dois mundos conversam só pela `GameBridge` (`src/game/core/bridge.ts`).

## 2. Estrutura de pastas

```
src/
├── game/                      Motor do jogo
│   ├── core/                  bridge (Phaser↔React), createGame, shiftPlan (semente → turno)
│   ├── scenes/                BootScene (gera texturas), ShiftScene (o turno)
│   ├── entities/              Player, Customer, Walker (caminho), threats/ (4 ameaças)
│   ├── systems/               ShiftController, ChaosSystem, ScoreSystem, LightingSystem, pathfinding
│   ├── events/                eventCatalog (dados), EventDirector (agenda), eventHandlers (efeitos)
│   ├── minigames/             lógica pura de cada minigame + tipos de pedido/resultado
│   ├── maps/                  storeMap (grade do nível), mapRenderer (desenho + colisões)
│   └── assets/                sprites (pixel art em texto), textureFactory (gera texturas)
├── components/                Modal, Logo, ChaosMeter, TouchControls, ScreenFrame, minigames/ (UI)
├── features/
│   ├── menu/                  MainMenu, LoadingScreen
│   ├── game/                  GameScreen, Hud, PauseMenu
│   ├── results/               ResultsScreen, shareCard (PNG)
│   ├── scoreboard/            RecordsScreen
│   ├── achievements/          AchievementsScreen
│   ├── daily-challenge/       sessões diária/livre/semente, links, leitura de parâmetros
│   ├── settings/              SettingsScreen
│   ├── weather/               WeatherPanel
│   └── howto/                 HowToPlay
├── services/                  weatherService, storage, audioService, shareService
├── hooks/                     useAppStore (estado + persistência), useWeather, useFocusTrap, useIsTouch
├── data/                      dificuldades, conquistas, produtos, clientes, diálogos, dicas
├── types/                     game.ts, settings.ts
├── utils/                     rng (semente), format, date, math
├── styles/                    global.css (tokens, temas, responsivo, movimento reduzido)
└── tests/                     testes Vitest (regras, eventos, mapa, API, persistência, UI/a11y)
```

## 3. Separação de responsabilidades (exigência do A3)

| Responsabilidade | Onde |
|---|---|
| Motor de jogo | `game/core/createGame.ts`, `game/scenes/*` |
| Movimentação | `game/entities/Player.ts` (física Arcade + tração/escorregão), `Walker.ts` (NPCs) |
| Colisões | `game/maps/mapRenderer.ts` (corpos estáticos mesclados por linha) |
| Interações | `ShiftScene.findTarget()` + `actionFor()` (uma ação por tipo de objeto) |
| Eventos | `game/events/eventCatalog.ts` + `EventDirector.ts` + `eventHandlers.ts` |
| Ameaças | `game/entities/threats/*` (classe base + 4 comportamentos) |
| Pontuação | `game/systems/ScoreSystem.ts` |
| Progressão/dificuldade | `data/difficulties.ts`, `ChaosSystem.ts`, `ShiftController.ts` |
| API | `services/weatherService.ts` |
| Persistência | `services/storage.ts`, `hooks/useAppStore.tsx` |
| Interface | `features/*`, `components/*`, `styles/global.css` |

## 4. Sistema de eventos (modular e configurável)

1. **Dados** (`eventCatalog.ts`): peso, dificuldade mínima, momento mínimo, máximo por turno, tipo (`threat`/`decision`/`task`/`ambience`), caos por segundo, influência do clima.
2. **Agenda** (`EventDirector.buildEventSchedule`): divide o turno em janelas iguais (um evento por janela — sem acúmulos injustos), sorteia com pesos, evita repetição seguida e ameaça após ameaça, garante 1 apagão perto da metade. Tudo a partir da **semente**.
3. **Entrega** (`EventDirector.due`): se o evento não pode começar (ex.: já há uma ameaça), **a fila inteira é empurrada** — a ordem nunca muda (desafio diário igual para todos).
4. **Efeito** (`eventHandlers.ts`): `start / update / end` de cada evento, usando a interface `ShiftWorld` (a cena implementa).

**Adicionar um evento novo** = 1 entrada no catálogo + 1 handler. Um teste garante que todo evento do catálogo tem handler.

## 5. Ameaças (comportamentos diferentes)

| Ameaça | Comportamento | Contra-ataque |
|---|---|---|
| Seu Biruta (boneco de posto) | Só se move quando **não** está no cone de visão do jogador | Olhar para ele; desligar o soprador |
| Friozinho (freezer) | Sai de geladeira aberta; persegue com linha de visão; deixa **gelo escorregadio** | Fechar a geladeira de origem |
| Sombra do apagão | Só no escuro; caça pelo **som** dos passos; **recua da lanterna** | Andar devagar, apontar a lanterna, religar a energia |
| Freguês Sem Rosto | Começa como **decisão**; se negado/ignorado vira perseguidor que **teleporta** para fora da visão | Achar o "produto impossível" e entregar no caixa |

## 6. Determinismo (desafio diário)

`createShiftPlan(session)` gera, a partir de `semente|dificuldade`, com fluxos de RNG independentes (`fork`): agenda de eventos, clientes, sujeiras iniciais, local das chaves, reposições e código do cadeado. No diário a semente é `DIARIO-AAAA-MM-DD` e `influence = null` (clima não muda o turno). Teste: o mesmo dia com climas diferentes gera planos idênticos.

## 7. Iluminação

Uma `RenderTexture` cobre o mundo com escuridão; lâmpadas, geladeiras, letreiro neon e a lanterna (cone) são **apagados** dessa camada com pincéis em gradiente. Funciona em WebGL e Canvas. O caos faz lâmpadas falharem (desligado com "reduzir efeitos").

## 8. Assets

- **Pixel art**: definida como texto em `game/assets/sprites.ts` e desenhada em canvas por `textureFactory.ts` (personagens, ameaças, móveis, pisos, sujeiras, partículas). Nenhuma imagem externa.
- **Áudio**: sintetizado em tempo real (`services/audioService.ts`): efeitos, chuva, zumbido de 60 Hz das geladeiras, rádio e trilha ambiente que desafina com o caos.
- **Fontes**: Press Start 2P e VT323 (SIL Open Font License) via `@fontsource`.
