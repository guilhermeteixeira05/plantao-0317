# Relatório — 10 Heurísticas de Nielsen

Fonte: Nielsen Norman Group, *10 Usability Heuristics for User Interface Design* (https://www.nngroup.com/articles/ten-usability-heuristics/, acesso em 30/11/2026).

**Como ler a coluna "Verificação":** "Verificado no navegador" = a equipe de desenvolvimento conferiu a funcionalidade rodando o jogo (sessão de testes de 30/11/2026, ver [`evidencias-testes.md`](evidencias-testes.md)). "Teste automatizado" = coberto por teste Vitest. **A verificação com usuários reais é parcial**: 2 participantes; resultado no resumo, no fim do documento.

**Evidência visual:** todas as imagens citadas estão em [`evidencias/`](evidencias/) e foram capturadas do jogo rodando de verdade (roteiro `npm run evidencias`, 30/11/2026).

---

### H1 — Visibilidade do status do sistema
- **Conceito:** o sistema informa o que está acontecendo, com feedback rápido.
- **Aplicação:** linha **"🎯 próximo passo"** no alto da tela (mostra o que fazer agora e o que falta, das tarefas até a porta da frente); aviso com som quando o fechamento é liberado; relógio da madrugada (03:17→06:00) e tempo real restante; medidor de caos com número, nome da faixa e ícone; barra de paciência + "!" sobre cada cliente; lista de tarefas com progresso (1/4); zona atual e item na mão; eventos ativos com o que fazer; contador "Troco montado: R$ X"; barra de carregamento.
- **Tela/funcionalidade:** HUD da partida, minigames, carregamento.
- **Evidência:** [`hud-partida.png`](evidencias/hud-partida.png), [`minigame-troco.png`](evidencias/minigame-troco.png).
- **Verificação:** verificado no navegador; medidor com `role="meter"` e `aria-valuetext` (teste automatizado).

### H2 — Correspondência entre o sistema e o mundo real
- **Conceito:** linguagem e convenções do usuário.
- **Aplicação:** relógio de madrugada; troco com cédulas e moedas do Real; "primeiro que vence, primeiro que sai" (prática de reposição); maquininha "travada"; quadro de luz com um botão para religar a energia; termostato em °C; cadeado de 3 dígitos; nomes de setores (Caixa, Estoque, Depósito, Área de Funcionários).
- **Tela:** minigames e mapa.
- **Evidência:** [`minigame-troco.png`](evidencias/minigame-troco.png), [`quadro-de-luz.png`](evidencias/quadro-de-luz.png), [`minigame-cadeado.png`](evidencias/minigame-cadeado.png).
- **Verificação:** verificado no navegador; regras do troco/PVPS com testes automatizados.

### H3 — Controle e liberdade do usuário
- **Conceito:** saídas claras e desfazer.
- **Aplicação:** pausa a qualquer momento (Esc/P/⏸) e pausa automática ao trocar de aba; minigames com "Depois (Esc)" sem penalidade; "Desfazer" e "Limpar" no troco; devolver fardo ao estoque; guardar o rodo; "Agora não" no banner de desafio; Voltar (Esc) em todas as telas.
- **Tela:** pausa, minigames, menus.
- **Evidência:** [`pausa.png`](evidencias/pausa.png).
- **Verificação:** verificado no navegador (relógio para na pausa); Esc cancelando minigame sem erro tem teste automatizado.

### H4 — Consistência e padrões
- **Conceito:** mesmas palavras e ações significam a mesma coisa.
- **Aplicação:** sempre **E** (ou botão amarelo "E") para interagir; Esc sempre fecha/volta/pausa; botão primário rosa, secundário escuro, destrutivo vermelho; todos os minigames com o mesmo modal, título, status e "Depois (Esc)"; ✔/✖/🔒 com o mesmo significado no HUD, conquistas e resultados.
- **Tela:** todas.
- **Evidência:** comparar [`minigame-troco.png`](evidencias/minigame-troco.png) e [`quadro-de-luz.png`](evidencias/quadro-de-luz.png).
- **Verificação:** verificado no navegador.

### H5 — Prevenção de erros
- **Conceito:** evitar o erro antes que aconteça.
- **Aplicação:** fechamento bloqueado (🔒) até as obrigatórias, com o motivo ("Falta: chaves, geladeiras"); não dá para pegar fardo de categoria sem reposição pendente; "Mãos ocupadas" impede pegar dois itens; dica de interação mostra a ação antes do E; confirmação para reiniciar turno, sair e apagar progresso; códigos de semente validados com mensagem; botão "Confirmar temperaturas" só habilita quando todas estão ok.
- **Tela:** HUD, pausa, configurações, menu.
- **Evidência:** [`fechamento-bloqueado.png`](evidencias/fechamento-bloqueado.png), [`confirmar-apagar.png`](evidencias/confirmar-apagar.png).
- **Verificação:** verificado no navegador; `ConfirmDialog` como `alertdialog` com foco em "Cancelar" (teste automatizado).

### H6 — Reconhecimento em vez de memorização
- **Conceito:** opções visíveis, sem obrigar a lembrar.
- **Aplicação:** lista de tarefas sempre visível (com "onde fazer"); dica contextual "[E] Repor Limpeza"; marcador amarelo "E" sobre o objeto; placas no mapa (gôndolas numeradas e coloridas, setores); a maquininha mostra a sequência inteira (não é jogo de memória); a nota fiscal fica na tela durante a conferência; o código do cadeado está na etiqueta.
- **Tela:** HUD, mapa, minigames.
- **Evidência:** [`hud-partida.png`](evidencias/hud-partida.png), [`minigame-maquininha.png`](evidencias/minigame-maquininha.png).
- **Verificação:** verificado no navegador.

### H7 — Flexibilidade e eficiência de uso
- **Conceito:** atalhos para experientes, sem atrapalhar iniciantes.
- **Aplicação:** teclado (WASD/setas, E/Espaço/Enter, Shift, Esc/P), toque (joystick analógico: inclinar pouco = andar em silêncio) e mouse; minigame de limpeza aceita setas, clique ou arrastar; 5 dificuldades; dicas opcionais; "Jogar de novo" reinicia a mesma semente; troco com menos peças dá bônus (eficiência recompensada).
- **Tela:** partida, configurações.
- **Evidência:** [`hud-celular-em-pe.png`](evidencias/hud-celular-em-pe.png), [`hud-celular-deitado.png`](evidencias/hud-celular-deitado.png).
- **Verificação:** verificado automaticamente no Chrome, Edge e WebKit (teclado) e em celular emulado (joystick por toque).

### H8 — Estética e design minimalista
- **Conceito:** só o que é relevante.
- **Aplicação:** HUD nas bordas, centro livre para o jogo; lista de tarefas recolhível (📋) e compacta no celular; detalhes das tarefas somem quando concluídas; no celular só 2 eventos visíveis e no máx. 2 mensagens deitado; identidade neon + pixel art consistente.
- **Tela:** HUD, celular.
- **Evidência:** [`hud-celular-em-pe-tarefas-abertas.png`](evidencias/hud-celular-em-pe-tarefas-abertas.png), [`hud-celular-deitado-tarefas-abertas.png`](evidencias/hud-celular-deitado-tarefas-abertas.png).
- **Verificação:** verificado no navegador (375×812 e desktop).

### H9 — Ajudar a reconhecer, diagnosticar e recuperar-se de erros
- **Conceito:** mensagens claras, com causa e solução.
- **Aplicação:** troco errado diz quanto foi dado e se faltou/sobrou; gôndola errada diz qual é a certa; tela **"Por que perdi?"** com explicação e dica concreta (ex.: "feche a geladeira em até X s"); desmaio perdoado explica onde você acordou e quantos restam; erro da API de clima explica o motivo e informa que o jogo segue funcionando.
- **Tela:** minigames, resultado, clima.
- **Evidência:** [`por-que-perdi.png`](evidencias/por-que-perdi.png), [`clima-erro-offline.png`](evidencias/clima-erro-offline.png).
- **Verificação:** verificado no navegador (derrotas por caos e por captura); fallback da API com teste automatizado.

### H10 — Ajuda e documentação
- **Conceito:** ajuda fácil de achar e focada na tarefa.
- **Aplicação:** resumo **"Como vencer"** no início do turno (com o relógio parado), que aparece até a primeira vitória e também fica na pausa; tela "Como jogar" (objetivo, controles, tarefas, ameaças e contra-ataques, caos, vitória/derrota); ajuda também dentro da pausa; dicas na tela de carregamento; cada minigame explica a regra no topo; eventos ativos mostram o que fazer; README e docs.
- **Tela:** Como jogar, pausa, carregamento.
- **Evidência:** [`como-jogar.png`](evidencias/como-jogar.png), [`como-vencer.png`](evidencias/como-vencer.png).
- **Verificação:** verificado no navegador; 0 violações axe nas duas telas. O resumo "Como vencer" foi criado depois do teste com usuários (os 2 participantes não entenderam como vencer) e ainda precisa ser testado com pessoas.

---

## Resumo

| Heurística | Implementada | Verificação técnica | Validação com usuários |
|---|---|---|---|
| H1 a H10 | ✅ as 10 | ✅ navegador + testes | ⚠️ **parcial** (2 participantes): H2/H8 (quadro de luz) corrigidas; H10 e H1 (os dois não entenderam como vencer) corrigidas com o resumo "Como vencer" e a linha "próximo passo". Falta testar de novo ([registro](testes-usuarios/guilherme.md)) |
