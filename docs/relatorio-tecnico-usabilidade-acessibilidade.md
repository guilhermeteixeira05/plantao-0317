# Relatório técnico de usabilidade e acessibilidade — PLANTÃO 03:17

| | |
|---|---|
| **Projeto** | PLANTÃO 03:17 — FECHA ESSA LOJA! (Projeto A3) |
| **Aplicação avaliada** | https://guilhermeteixeira05.github.io/plantao-0317/ (build de produção) e versão local (`npm run dev`) |
| **Equipe** | Guilherme Pereira Teixeira · Gabriel Pereira · Henrique Araujo Soares · João Luiz da Silva |
| **Período dos testes** | 30/11/2026 a 02/12/2026 |
| **Tipo de avaliação** | **Técnica** (ferramentas automáticas, inspeção e partidas automáticas). Os **testes com usuários reais** são registrados à parte em [`testes-usuarios/`](testes-usuarios/): 1 rodada informal com 2 participantes foi feita (seção 3.4); o roteiro completo com SUS segue pendente. |

---

## 1. Objetivo
Verificar se o jogo atende às **10 heurísticas de Nielsen** e visa a **WCAG 2.1 nível AA**, e se é **jogável e justo** do início ao fim em todas as dificuldades, em computador e celular.

## 2. Método e ferramentas

| O que | Ferramenta (versão) | Como rodar |
|---|---|---|
| Regras do jogo, eventos, mapa, API, persistência, componentes | Vitest 3.2.7 + Testing Library + axe-core (jsdom) — **62 testes** | `npm test` |
| Acessibilidade no navegador real (inclui contraste) | axe-core 4.14.1 (regras WCAG 2.0/2.1 A e AA) | `npm run evidencias` |
| Segundo motor de regras de acessibilidade | HTML_CodeSniffer 2.5.1 (padrão WCAG2AA) | `npm run evidencias` |
| Avaliação de acessibilidade da WebAIM | WAVE (relatório online, site publicado) | wave.webaim.org |
| Desempenho, acessibilidade, boas práticas, SEO | Lighthouse 12.6.1 (perfil mobile) | `npx lighthouse <url>` |
| Contraste de cores (incluindo o HUD sobre o mapa) | Cálculo pela fórmula de luminância do WCAG | `npm run contraste` |
| Navegadores | Playwright 1.65.1 com Chrome 158, Edge 158 e WebKit 27.2 (motor do Safari) | `npm run navegadores` |
| Celular, zoom 200%, árvore de acessibilidade | Playwright (emulação de toque e de tela) | `npm run evidencias` |
| Jogabilidade e balanceamento | "Robô jogador": anda pelo mapa e resolve os minigames pela interface, com tempo humano de reação | `npm run partida -- <1-5>` |
| Heurísticas de Nielsen | Inspeção tela a tela pela equipe de desenvolvimento | [`heuristicas-nielsen.md`](heuristicas-nielsen.md) |

## 3. Resultados de usabilidade

### 3.1 Heurísticas de Nielsen
As **10 heurísticas** foram implementadas e verificadas tela a tela, cada uma com conceito, aplicação, tela e evidência visual em [`heuristicas-nielsen.md`](heuristicas-nielsen.md). Destaques:

| Heurística | Exemplo no jogo |
|---|---|
| H1 Visibilidade do status | Relógio 03:17→06:00, medidor de caos com número + faixa + ícone, tarefas com progresso |
| H3 Controle e liberdade | Pausa a qualquer momento; todo minigame fecha com Esc sem penalidade |
| H5 Prevenção de erros | Fechamento bloqueado com o motivo; confirmação antes de apagar o progresso |
| H9 Recuperação de erros | Tela "Por que perdi?" com explicação e dica concreta |
| H10 Ajuda | "Como jogar" no menu e na pausa; dica do que fazer em cada evento |

### 3.2 Jogabilidade (partida completa) e balanceamento
O robô jogou turnos inteiros, do início ao fim, sem atalhos:

| Dificuldade | Resultado final | Observação |
|---|---|---|
| 1 Calmo | ✅ Vitória às 05:18, 91 s de sobra, 8/8 tarefas | Gravada em vídeo |
| 3 Caótico | ✅ Vitória às 05:16, 89 s de sobra | — |
| 4 Pânico | ✅ Vitória às 05:55, 9 s de sobra, caos máx. 76% | Difícil, mas possível |
| 5 Madrugada Impossível | ✅ Vitória só com **jogador experiente** (05:19, 78 s de sobra); perde no ritmo de jogador comum | Coerente com a proposta da dificuldade |

### 3.3 Testes com usuários (parcial)
Rodada **informal** com **2 participantes reais** (familiares de um integrante), registrada em [`testes-usuarios/guilherme.md`](testes-usuarios/guilherme.md). Não houve tarefas cronometradas nem SUS nesta rodada.

| Relato real | Classificação | Situação |
|---|---|---|
| A lógica de religar a energia no quadro de luz era confusa | 3 — grande (H2, H8) | ✅ Corrigido: virou um único botão (problema 13) |
| "tentei usar mas o microfone não está indo" (o jogo não usa microfone) | 2 — pequeno, a confirmar (H1, H10) | 🔎 Em análise: esperavam voz ou o som não saiu? |

### 3.4 Site publicado
HTTP 200, partida inicia no computador e no celular emulado, link do desafio diário funciona e **0 erros de console**. A cada envio de código, o GitHub roda os 62 testes antes de publicar.

## 4. Resultados de acessibilidade

| Verificação | Resultado |
|---|---|
| **axe-core** no navegador real (menu, como jogar, recordes, conquistas, configurações, clima, HUD, minigames, pausa, resultado, alto contraste) | **0 violações** |
| **HTML_CodeSniffer** WCAG2AA | **0 erros** (avisos são pedidos de conferência humana; a tela de Clima travou a ferramenta e foi coberta pelo axe) |
| **WAVE** no site publicado | **0 erros · 0 erros de contraste · AIM Score 10/10** · 1 alerta esperado (`<noscript>`) |
| **Lighthouse** no site publicado | Desempenho **99** · Acessibilidade **100** · Boas práticas **100** · SEO **100** |
| **Contraste calculado** (44 combinações, incluindo o pior caso do HUD sobre o piso claro) | **44/44** atendem ao AA |
| **Zoom 200%** (menu, configurações, como jogar) | Sem rolagem horizontal |
| **Celular emulado** em pé (390×844) e deitado (844×390) | Sem rolagem horizontal; joystick funciona; controles não cobrem o HUD |
| **Navegadores**: Chrome, Edge, WebKit (Safari) | 10/10 verificações em cada um |
| **Teclado** | Jogo inteiro e todos os minigames operáveis por teclado, com foco visível e preso nos diálogos |
| **Leitor de tela** | Árvores de acessibilidade exportadas (menu, HUD, minigame) mostram nomes, papéis e estados corretos; **teste com pessoa usando leitor de tela: pendente** |

Detalhes: [`acessibilidade-wcag.md`](acessibilidade-wcag.md) · Evidências: [`evidencias-testes.md`](evidencias-testes.md) · Capturas: [`evidencias/`](evidencias/).

## 5. Problemas encontrados e corrigidos

| # | Problema | Como foi encontrado | Correção | Relação |
|---|---|---|---|---|
| 1 | Dois apagões seguidos nas dificuldades altas | Teste automático da agenda de eventos | 2º apagão só depois do garantido | Justiça / RN07 |
| 2 | Caos chegava a 100% sem causar derrota | Teste no navegador | "Tocou 100%, perdeu" + teste de regressão | Regra RN04 / H1 |
| 3 | Minigame de limpeza travava com teclas extras | Teste por teclado | Conclusão não pode mais ser cancelada | H3 |
| 4 | Celular em pé: personagem escondido sob o HUD | Celular emulado | Zoom e margem da câmera | WCAG 1.4.10 / H8 |
| 5 | Link de semente não levava o efeito do clima | Revisão + teste | Clima vai no link | Desafio entre amigos (RF03) |
| 6 | Ponto de interação difícil de alcançar | Teste no navegador | Ajustado | H7 |
| 7 | Mensagens cobriam o HUD | Teste a 800×600 | Mensagens movidas para baixo | H8 |
| 8 | Celular deitado: lista de tarefas sob o joystick | Celular emulado | HUD compacto + rolagem própria | WCAG 1.4.10 / H8 |
| 9 | Dica dos eventos com contraste 4,497:1 | Cálculo de contraste | Fundo mais opaco (7,24:1) | WCAG 1.4.3 |
| 10 | Atributo ARIA proibido e nome acessível sem o texto visível | axe | Corrigidos | WCAG 4.1.2 e 2.5.3 |
| 11 | Boneco de posto mais rápido que o jogador | Partida automática | Mais lento + som de aviso | Justiça / H9 |
| 12 | Madrugada Impossível sem tempo suficiente | Partida automática | Rebalanceada (com o Pânico) | Justiça |
| 13 | Quebra-cabeça do quadro de luz confuso | Teste com 2 participantes (seção 3.3) | Trocado por um único botão | H8 (minimalismo) |

## 6. Limitações e pendências
- **Testes com usuários reais**: **parcial** — 1 rodada informal com 2 participantes (2 relatos: 1 corrigido, 1 em análise). Falta aplicar o roteiro completo com SUS a 5–8 pessoas; cada integrante registra os seus em [`testes-usuarios/`](testes-usuarios/) usando o [modelo](testes-usuarios/MODELO.md). As metas estão na Etapa 2, seção 8.
- **Relato do microfone**: confirmar com os participantes o que tentaram fazer.
- **Leitor de tela usado por uma pessoa** (NVDA/TalkBack): pendente.
- **Celular físico**: pendente (feito só em emulação).
- **Firefox**: não automatizável neste computador (a versão do Firefox do Playwright não abre nesta versão do Windows).
- Ferramentas automáticas encontram parte dos problemas de acessibilidade; por isso **não se afirma conformidade completa** com a WCAG 2.1 AA.

## 7. Conclusão
Na avaliação técnica, o jogo cumpre as 10 heurísticas de Nielsen, não apresenta erros nas ferramentas de acessibilidade (axe, HTML_CodeSniffer, WAVE, Lighthouse 100), tem contraste adequado em todas as combinações medidas, funciona em computador, celular emulado e nos motores Chrome, Edge e WebKit, e é jogável e vencível em todas as dificuldades. Dos 14 problemas registrados (13 técnicos e de jogo + 1 relato de usuário), 13 foram corrigidos e 1 está em análise (microfone). A validação final depende do roteiro completo com usuários reais e SUS, que será incorporado a este relatório.
