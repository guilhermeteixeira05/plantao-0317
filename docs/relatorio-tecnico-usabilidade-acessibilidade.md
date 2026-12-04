# Relatório técnico de usabilidade e acessibilidade — PLANTÃO 03:17

| | |
|---|---|
| **Projeto** | PLANTÃO 03:17 — FECHA ESSA LOJA! (Projeto A3) |
| **Aplicação avaliada** | https://guilhermeteixeira05.github.io/plantao-0317/ (build de produção) e versão local (`npm run dev`) |
| **Equipe (RA)** | Guilherme Pereira Teixeira (824212194) · Gabriel Pereira (824228350) · Henrique Araujo Soares (824227998) · João Luiz da Silva (82420546) |
| **Período dos testes** | 30/11/2026 a 03/12/2026 |
| **Tipo de avaliação** | **Técnica** (ferramentas automáticas, inspeção e partidas automáticas) + **teste com 2 usuários reais** (seção 3.3), registrado em [`testes-usuarios/`](testes-usuarios/). |

---

## 1. Objetivo
Verificar se o jogo atende às **10 heurísticas de Nielsen** e visa a **WCAG 2.1 nível AA**, e se é **jogável e justo** do início ao fim em todas as dificuldades, em computador e celular.

## 2. Método e ferramentas

| O que | Ferramenta (versão) | Como rodar |
|---|---|---|
| Regras do jogo, eventos, mapa, API, persistência, componentes | Vitest 3.2.7 + Testing Library + axe-core (jsdom) — **65 testes** | `npm test` |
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

### 3.3 Testes com usuários (parcial: 2 participantes)
**2 participantes reais**, irmãos de um integrante, ambos com 15 anos e jogando pouco: P1 no computador (Chrome) e P2 no celular (Edge). Aplicado o roteiro de [`roteiro-teste-usabilidade.md`](roteiro-teste-usabilidade.md) **sem cronômetro**. Registro completo: [`testes-usuarios/guilherme.md`](testes-usuarios/guilherme.md).

**Tarefas:** **7 de 16** concluídas (44%). Os dois começaram o turno, atenderam o cliente e pausaram (T1, T2, T4). P2 também limpou a sujeira (T3). **Nenhum** entendeu o bloqueio do fechamento (T5), venceu (T6), compartilhou (T7) ou escolheu a cidade do clima (T8).

**Perguntas:** o mais confuso, para os dois, foi **"entender como ganhar"**. Por que perderam: "é difícil, demorei para pegar o jeito" (P1) e "venci uma, mas nem sei como" (P2). O jogo não os assustou, e eles não compartilhariam o resultado.

**SUS** (escala de 1 a 5): **P1 = 60**, **P2 = 42,5**, **média 51,25**, abaixo da meta de 68.
- Os dois deram nota máxima para "jogaria com frequência".
- Os dois concordaram totalmente com "achei o jogo complicado de usar".
- P2, que jogou no celular, disse que precisaria de ajuda de alguém.

Antes, o SUS tinha sido respondido em sim/não, que não permite calcular a nota. A rodada de 1 a 5 substituiu essa, e algumas respostas mudaram de uma rodada para a outra (detalhes no registro). As respostas são sobre a versão **sem** a correção "Como vencer".

| Meta (Etapa 2, seção 8) | Resultado |
|---|---|
| 1ª tarefa em ≤ 60 s | Concluída pelos dois; tempo **não medido** |
| ≥ 70% vencem no Calmo | **0 de 2** ❌ |
| ≥ 80% explicam a derrota | **0 de 2** ❌ |
| SUS ≥ 68 | **51,25** (P1: 60 · P2: 42,5) ❌ |
| ≥ 50% compartilhariam | **0 de 2** ❌ |

| Problema relatado/observado | Gravidade | Heurística | Situação |
|---|---|---|---|
| Lógica de religar a energia no quadro de luz confusa (P1 e P2, na primeira partida) | 3 — grande | H2, H8 | ✅ Corrigido: virou um único botão (problema 13) |
| Não entenderam as regras principais nem como ganhar (P1 e P2) | 3 — grande | H10, H1 | ✅ **Corrigido** em 03/12/2026: resumo "Como vencer", linha "próximo passo" e aviso de fechamento liberado (problema 14). Falta testar de novo com pessoas |
| Não achou ou não usou o rodo para limpar (P1) | 2 — pequeno | H6 | ⏳ Aberto (problema 15) |
| Não compartilharam nem escolheram a cidade (P1 e P2): motivo não registrado | a definir | — | ⏳ Investigar no próximo teste |

> Amostra pequena (2 pessoas da mesma família): os resultados apontam problemas reais, mas não representam todo o público.

### 3.4 Site publicado
HTTP 200, partida inicia no computador e no celular emulado, link do desafio diário funciona e **0 erros de console**. A cada envio de código, o GitHub roda todos os testes automáticos antes de publicar.

## 4. Resultados de acessibilidade

| Verificação | Resultado |
|---|---|
| **axe-core** no navegador real (menu, como jogar, recordes, conquistas, configurações, clima, resumo "Como vencer", HUD, minigames, pausa, resultado, alto contraste) | **0 violações** |
| **HTML_CodeSniffer** WCAG2AA | **0 erros** (avisos são pedidos de conferência humana; a tela de Clima travou a ferramenta e foi coberta pelo axe) |
| **WAVE** no site publicado | **0 erros · 0 erros de contraste · AIM Score 10/10** · 1 alerta esperado (`<noscript>`) |
| **Lighthouse** no site publicado | Desempenho **99** · Acessibilidade **100** · Boas práticas **100** · SEO **100** |
| **Contraste calculado** (44 combinações, incluindo o pior caso do HUD sobre o piso claro) | **44/44** atendem ao AA |
| **Zoom 200%** (menu, configurações, como jogar) | Sem rolagem horizontal |
| **Celular emulado** em pé (390×844) e deitado (844×390) | Sem rolagem horizontal; joystick funciona; controles não cobrem o HUD |
| **Navegadores**: Chrome, Edge, WebKit (Safari) | 10/10 verificações em cada um |
| **Teclado** | Jogo inteiro e todos os minigames operáveis por teclado, com foco visível e preso nos diálogos |
| **Celular físico** | P2 jogou o teste num celular de verdade (Edge), sem relatar problema de tela ou de toque; não houve print |
| **Leitor de tela** | Árvores de acessibilidade exportadas (menu, HUD, minigame) mostram nomes, papéis e estados corretos; **não houve teste com uma pessoa usando leitor de tela** (ver seção 6) |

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
| 14 | Jogadores novatos não entendiam como vencer (bloqueio do fechamento, o que falta para trancar a loja) | Teste com 2 participantes (seção 3.3): os dois falharam em T5 e T6 | **Resumo "Como vencer"** no início do turno (relógio parado; aparece até a 1ª vitória e fica na pausa), linha **"🎯 próximo passo"** sempre visível no HUD (inclusive no celular), **aviso com som** quando o fechamento é liberado e porta bloqueada dizendo o que falta. Verificado com 3 testes novos, axe (0 violações), celular emulado e partida completa do robô. **Falta reaplicar o teste com pessoas** | H10, H1, H9 |

### 5.1 Problemas encontrados e ainda abertos

| # | Problema | Como foi encontrado | Próximo passo | Relação |
|---|---|---|---|---|
| 15 | Um participante não achou ou não usou o rodo para limpar | Teste com 2 participantes (T3) | Observar no próximo teste se a dica "Pegue o rodo no balde perto do caixa" basta | H6 |

## 6. Limitações e pendências
- **Testes com usuários reais**: **parcial**, com 2 participantes (seção 3.3). Faltam mais pessoas (meta de 5 a 8), **tempos medidos** e um novo teste **na versão corrigida** (com o resumo "Como vencer"). Cada integrante registra os seus testes em [`testes-usuarios/`](testes-usuarios/) usando o [modelo](testes-usuarios/MODELO.md). As metas estão na Etapa 2, seção 8.
- **Leitor de tela usado por uma pessoa** (NVDA/TalkBack): **não foi realizado** no prazo do projeto. A compatibilidade foi avaliada só pelas árvores de acessibilidade exportadas e pelas ferramentas automáticas, que não substituem uma pessoa usando o leitor.
- **Celular físico**: um participante (P2) jogou num celular de verdade. Não houve print nem medição de desempenho; o restante foi verificado em emulação ([`teste-celular-virtual.md`](teste-celular-virtual.md)).
- **Firefox**: não automatizável neste computador (a versão do Firefox do Playwright não abre nesta versão do Windows).
- Ferramentas automáticas encontram parte dos problemas de acessibilidade; por isso **não se afirma conformidade completa** com a WCAG 2.1 AA.

## 7. Conclusão
Na avaliação técnica, o jogo cumpre as 10 heurísticas de Nielsen, não apresenta erros nas ferramentas de acessibilidade (axe, HTML_CodeSniffer, WAVE, Lighthouse 100), tem contraste adequado em todas as combinações medidas, funciona em computador, celular emulado e nos motores Chrome, Edge e WebKit, e é jogável e vencível em todas as dificuldades. O teste com 2 usuários reais mostrou o lado que as ferramentas não medem: os dois gostaram e jogariam de novo, mas **não entenderam como vencer** na primeira partida e não fecharam a loja. A nota SUS média foi **51,25**, abaixo da meta de 68. Dos 15 problemas registrados, 14 foram corrigidos, incluindo os dois apontados pelos participantes: o quadro de luz e a falta de clareza sobre como vencer. Fica aberto um ponto menor, o problema 15. A validação final depende de **repetir o roteiro com mais pessoas**, já na versão corrigida e com tempos medidos, para ver se as correções resolveram o problema e se a nota SUS sobe.
