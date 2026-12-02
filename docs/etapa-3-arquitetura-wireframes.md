# Etapa 3 — Arquitetura de informação, fluxos, wireframes e protótipo

> **Sobre o Figma:** nenhum arquivo Figma foi criado. Os wireframes de baixa fidelidade estão em SVG nesta pasta e o protótipo navegável de alta fidelidade é a própria aplicação web (rodando localmente com `npm run dev`).

## 1. Arquitetura de informação

```
PLANTÃO 03:17
├── Menu principal
│   ├── Banner "Você recebeu um desafio!" (só quando aberto por link)
│   ├── Desafio diário (data, código, melhor resultado do dia, copiar link)
│   ├── Turno livre (5 dificuldades, código de amigo)
│   ├── Como jogar
│   ├── Recordes e histórico (recordes, desafios diários, últimas partidas)
│   ├── Conquistas (15, algumas secretas)
│   ├── Configurações (áudio, acessibilidade, controles, dados)
│   └── Clima da sua cidade (busca, clima atual, atribuição, privacidade)
├── Partida
│   ├── Carregamento (barra + dica)
│   ├── Canvas do mapa (Phaser)
│   ├── HUD (relógio, zona, item, tarefas, caos, pontos, fila, eventos)
│   ├── Mensagens (toasts) + dica de interação
│   ├── Minigames / decisões (diálogos modais)
│   └── Pausa (continuar, ajuda, ajustes rápidos, reiniciar, sair)
└── Resultado (vitória/derrota, "Por que perdi?", pontuação, linha do tempo,
    conquistas, cartão PNG, texto, compartilhar, jogar de novo, menu)
```

## 2. Mapa de navegação

```mermaid
flowchart TD
  L[Abrir o site] --> P{Link de desafio?}
  P -- "?desafio= / ?semente=" --> M[Menu + banner do desafio]
  P -- não --> M[Menu principal]
  M --> H[Como jogar] --> M
  M --> R[Recordes] --> M
  M --> A[Conquistas] --> M
  M --> S[Configurações] --> M
  M --> W[Clima da cidade] --> M
  M -->|Desafio diário / Turno livre / Código| C[Carregamento]
  C --> G[Partida]
  G <-->|Esc / ⏸| PA[Pausa]
  PA -->|Reiniciar (confirma)| C
  PA -->|Sair (confirma)| M
  G <-->|E em objeto| MG[Minigame / decisão]
  G -->|vitória ou derrota| RS[Resultado]
  RS -->|Jogar de novo| C
  RS -->|Menu| M
```

## 3. Fluxograma da partida

```mermaid
flowchart TD
  S([03:17 — início]) --> T[Tarefas obrigatórias aparecem no HUD]
  T --> LOOP{{Loop do turno}}
  LOOP --> MOV[Andar pelo mapa]
  MOV --> INT{Perto de algo?}
  INT -- sim --> E[Apertar E] --> MG[Minigame/decisão]
  MG -->|acerto| OK[+pontos, −caos, tarefa avança]
  MG -->|erro| ERR[+caos, erro contado]
  INT -- não --> MOV
  LOOP --> EV{Evento agendado?}
  EV -- sim --> TH{É ameaça e já existe outra?}
  TH -- sim --> ADIA[Adiar a fila inteira, mantendo a ordem]
  TH -- não --> START[Evento começa: aviso + som]
  LOOP --> CUS{Cliente chegou?} -- sim --> FILA[Fila do caixa, paciência correndo]
  LOOP --> CHK{Obrigatórias concluídas?}
  CHK -- sim --> FECH[Fechamento liberado: chaves → termostatos → porta dos fundos → cadeado]
  FECH --> WIN([VITÓRIA])
```

## 4. Fluxo de vitória e derrota

```mermaid
flowchart LR
  A[Durante o turno] --> B{Caos chegou a 100%?}
  B -- sim --> D1([Derrota: caos]) 
  A --> C{Ameaça encostou?}
  C -- sim --> F{Ainda tem desmaio perdoado?}
  F -- sim --> G[Desmaia → acorda na Área de Funcionários, caos +15]
  F -- não --> D2([Derrota: capturado])
  A --> T{Deu 06:00?}
  T -- sim --> D3([Derrota: tempo])
  A --> P{Cadeado da porta da frente aberto?}
  P -- sim --> V([Vitória])
  D1 & D2 & D3 --> R[Resultado + "Por que perdi?" + dica]
  V --> R2[Resultado + avaliação + bônus de tempo]
```

## 5. Wireframes de baixa fidelidade

| ID | Tela | Arquivo |
|---|---|---|
| WF-01 | Menu principal | [`wireframes/01-menu.svg`](wireframes/01-menu.svg) |
| WF-02 | Partida com HUD | [`wireframes/02-jogo-hud.svg`](wireframes/02-jogo-hud.svg) |
| WF-03 | Minigame do caixa | [`wireframes/03-minigame-caixa.svg`](wireframes/03-minigame-caixa.svg) |
| WF-04 | Resultado e compartilhamento | [`wireframes/04-resultado.svg`](wireframes/04-resultado.svg) |
| WF-05 | Celular em pé e deitado | [`wireframes/05-celular.svg`](wireframes/05-celular.svg) |

Decisões tiradas dos wireframes:
- O HUD fica nas bordas superiores; o centro é do personagem; mensagens e dica de interação ficam embaixo.
- Minigames são **diálogos HTML** (não desenhados no canvas) para funcionar com teclado, toque e leitor de tela.
- No celular deitado, mensagens e dica ficam **entre** o joystick e o botão E (sem sobreposição).

## 6. Protótipo navegável (média/alta fidelidade)

O protótipo de alta fidelidade **é a aplicação funcional**: todas as telas acima existem e todos os botões funcionam. Evidência visual real: [`evidencias/menu-desktop.png`](evidencias/menu-desktop.png) (capturada da build de produção). Outras telas foram verificadas no navegador durante os testes (ver [`evidencias-testes.md`](evidencias-testes.md)); **a equipe deve capturar as imagens finais** de cada tela para o relatório (checklist no mesmo arquivo).

## 7. Mapa do jogo (nível)

```
################################   Legenda
#,,P,,,BB#,B,,B,,B,,B#LLL,,,,,H#   #  parede      .  piso da loja   ,  piso dos fundos
#,,,,,,,,#,,,,,,,,,,,#,,,,,,,,,#   S  gôndola     F  geladeira      C  balcão do caixa
#,,,,,,,,#,,,,,,,,,,,#,,,,TT,,,#   B  caixas      T  mesa           L  armários
#,,,,,,,,#,,,,TT,,,,,#,,,,,,,,,#   P  quadro de luz  H  telefone    R  porta dos fundos
R,,,,,,,,#,,,,,,,,,BB#,,,,,,,,,#   E  porta da frente  W  vitrine   d  passagem
#BB,,,,,,#B,,,,,,,,,,#,,,,,,,,,#
####d##########d##########d#####   Depósito | Estoque | Área de Funcionários
#..............................#
#.............................F#   Loja: caixa (esq.), 4 gôndolas, geladeiras (dir.)
#........SS..SS..SS..SS.......F#
...                                 (grade completa em src/game/maps/storeMap.ts)
#WW###EE##WWWW##WWWW##WWWW######   Entrada, vitrines e calçada com chuva real
```
