# Relatório de acessibilidade — meta WCAG 2.1 nível AA

> **Não afirmamos conformidade completa.** O jogo foi projetado visando WCAG 2.1 AA e passou pelos testes automáticos abaixo. Faltam: teste com leitor de tela por pessoa usuária, verificação manual de contraste sobre o canvas, WAVE e testes com pessoas com deficiência.

## 1. Estratégia

O Phaser desenha num `<canvas>`, que não é acessível por si só. Por isso:
- **Tudo que é essencial está em HTML semântico** sobre o canvas: HUD (relógio, caos, tarefas, eventos), dica de interação, mensagens, minigames, pausa, resultado e menus.
- O canvas tem `role="img"` com descrição dos controles.
- Nenhum minigame depende de reflexo rápido ou memória: todos têm tempo livre (o relógio do turno anda, mas não há cronômetro interno) e podem ser fechados e retomados.

## 2. O que foi implementado

| Item pedido | Implementação |
|---|---|
| Contraste adequado | Paleta com texto claro (#f4eefe / #c3b8d9) sobre painéis escuros; botões primários com texto escuro sobre rosa/ciano. Modo **alto contraste** (preto/branco). |
| Navegação por teclado | Jogo inteiro por teclado; minigames com Tab/Enter/Espaço/setas; foco inicial definido (`data-autofocus`). |
| Foco visível | `:focus-visible` com contorno amarelo de 3 px. |
| Textos e rótulos | `label` em todos os campos; botões com nome acessível que **contém o texto visível** (2.5.3); `lang="pt-BR"`. |
| Descrições adequadas | `aria-describedby` nas confirmações e no campo de código; cartão PNG com `alt` descritivo. |
| Estados compreensíveis | `aria-expanded` no botão de tarefas; ✔/✖/🔒 + texto oculto "(concluída/bloqueada)". |
| Controles de tamanho adequado | Botões ≥ 48 px; joystick 140 px; botão E 108 px. |
| Alternativas à cor | Caos: número + faixa + ícone; paciência: barra + "!"; termostato: "✔ OK/✖ FORA"; conferência: ✔/✖. |
| Reduzir efeitos e animações | Opção + respeito a `prefers-reduced-motion`: sem tremor, sem piscar de lâmpadas, sem relâmpagos, sem flash de susto, animações CSS desligadas. |
| Sustos suaves | Sons de susto mais baixos e sem tremor de tela. |
| Controle de volume | Geral, música e efeitos + silenciar (também na pausa). |
| Pausa | Esc/P/⏸ a qualquer momento; pausa automática ao trocar de aba (2.2.1/2.2.2). |
| Interface responsiva | Desktop, celular em pé e deitado; texto até 130%. |
| Mensagens dinâmicas | Toasts em `role="log"` + `aria-live="polite"`; urgentes em `role="alert"`; status dos minigames e linha "🎯 próximo passo" do HUD em `role="status"`. |
| Diálogos | `role="dialog"`/`alertdialog`, `aria-modal`, título associado, foco preso e devolvido ao fechar, Esc fecha. |

## 3. Testes realizados (30/11/2026)

### 3.1 axe-core 4.14.1 no navegador real (regras WCAG 2.0/2.1 A e AA, **incluindo contraste**)

| Tela | Violações | Observação |
|---|---|---|
| Menu principal | 0 | 1 item "incompleto": contraste do logo com brilho (text-shadow) — revisar manualmente |
| Como jogar | 0 | |
| Recordes | 0 | |
| Conquistas | 0 | |
| Configurações | 0 | |
| Clima | 0 | |
| Resultado (derrota) | 0 | |
| HUD em partida | 0 | Itens "incompletos" de contraste: textos sobre o canvas (axe não consegue calcular o fundo) |
| Minigames: maquininha, termostato, cadeado, conferência, reposição, decisão | 0 | Na 1ª rodada houve 2 violações (`aria-prohibited-attr` e `label-content-name-mismatch`); **corrigidas** e reauditadas com 0 |
| Pausa | 0 | |
| Como vencer (resumo no início do turno, criado em 03/12/2026) | 0 | Diálogo com foco no botão "Começar o turno"; o relógio fica parado enquanto ele está aberto |

### 3.2 Lighthouse 12.6.1 (perfil mobile, build de produção, menu principal)

| Categoria | Nota |
|---|---|
| Desempenho | 95 |
| **Acessibilidade** | **100** |
| Boas práticas | 100 |
| SEO | 91 (faltava `robots.txt`; adicionado depois da medição) |

Relatório completo: [`evidencias/lighthouse-menu.report.html`](evidencias/lighthouse-menu.report.html).

### 3.2.1 No site publicado (01/12/2026) — https://guilhermeteixeira05.github.io/plantao-0317/

| Ferramenta | Resultado |
|---|---|
| **WAVE** (WebAIM, relatório online) | **0 erros · 0 erros de contraste · AIM Score 10/10** · 1 alerta: elemento `<noscript>` (mensagem para quem está sem JavaScript — esperado) · 8 recursos de acessibilidade · 13 atributos ARIA |
| **Lighthouse 12.6.1** (mobile) | Desempenho **99** · Acessibilidade **100** · Boas práticas **100** · SEO **100** — [relatório](evidencias/lighthouse-publicado.report.html) |

### 3.3 Testes automatizados de componentes (jsdom + axe, sem a regra de contraste)
Minigame do caixa, quadro de luz, diálogo de confirmação, tela de configurações e resumo "Como vencer": 0 violações. Ver [`evidencias-testes.md`](evidencias-testes.md).

### 3.4 HTML_CodeSniffer 2.5.1 (segundo motor de regras, padrão WCAG2AA) — `npm run evidencias`

| Tela | Erros | Avisos para revisão manual |
|---|---|---|
| Menu | 0 | 9 |
| Como jogar | 0 | 4 |
| Recordes | 0 | 3 |
| Conquistas | 0 | 19 |
| Configurações | 0 | 6 |
| HUD em partida | 0 | 43 |
| Resultado (vitória) | 0 | 3 |
| Clima | — | a ferramenta trava internamente nesta tela (`checkControlGroups`); a tela foi coberta pelo axe (0 violações) |

Os avisos do HTML_CodeSniffer são pedidos de conferência humana (ex.: "verifique se o contraste sobre imagem de fundo é suficiente"), não falhas; o contraste foi conferido no item 3.5.

### 3.5 Contraste calculado — `npm run contraste`
Fórmula de luminância do WCAG aplicada a **44 combinações** de texto × fundo, incluindo o **pior caso** dos painéis semitransparentes do HUD sobre o piso mais claro do mapa (o que o axe não consegue medir). Resultado: **44/44 atendem ao AA**. Uma combinação (dica dos eventos, 4,497:1) estava no limite e foi corrigida (painel mais opaco → 7,24:1). Tabela completa: [`evidencias/contraste-calculado.md`](evidencias/contraste-calculado.md).

### 3.6 Zoom 200%, celular e toque — `npm run evidencias`
- **Zoom 200%** (1280×800 → 640×400 CSS): menu, configurações e "como jogar" sem rolagem horizontal ([imagem](evidencias/zoom-200-menu.png)).
- **Celular em pé (390×844) e deitado (844×390)**, com toque emulado: sem rolagem horizontal, joystick move o personagem, e os controles **não cobrem o HUD** nem com a lista de tarefas aberta (um problema no celular deitado foi encontrado e corrigido).
- **Alto contraste + texto 130%**: 0 violações no axe ([imagem](evidencias/alto-contraste-texto-grande.png)).

### 3.7 O que um leitor de tela recebe (árvore de acessibilidade)
Árvores exportadas do Chrome: [menu](evidencias/arvore-aria-menu.txt), [HUD da partida](evidencias/arvore-aria-hud.txt) e [minigame do caixa](evidencias/arvore-aria-minigame-troco.txt). Elas mostram os nomes, papéis e estados que o NVDA/TalkBack anunciam (ex.: `meter "CAOS"`, botões "R$2 (adicionar 2 reais)", `timer`, regiões `log`/`alert`).

### 3.8 Verificações feitas durante o desenvolvimento
- Minigame de limpeza jogado inteiro **só com setas**; pausa e retomada com Esc.
- Jogo completo testado por teclado no Chrome, Edge e WebKit (motor do Safari) — ver [`evidencias-testes.md`](evidencias-testes.md).

## 4. Pendências (dependem de pessoas)

| Pendência | Como fazer |
|---|---|
| Jogar uma partida com leitor de tela de verdade | **Não foi realizado** no prazo do projeto. Fica como limitação: a compatibilidade com NVDA/TalkBack foi avaliada só pelas árvores de acessibilidade (seção 3.7) e pelas ferramentas automáticas. Para fazer depois: ligar o NVDA (Windows) ou o TalkBack (Android), jogar o Calmo e anotar o que foi difícil |
| Teste com pessoas com deficiência / baixa visão | Roteiro em [`roteiro-teste-usabilidade.md`](roteiro-teste-usabilidade.md) |

## 5. Limitações conhecidas
- O mapa (canvas) em si não é navegável por leitor de tela; a compensação é o HUD em texto (zona atual, item na mão, objeto próximo e ação, eventos e dicas).
- Fontes pixeladas no logo/títulos: o texto corrido usa fonte do sistema para legibilidade.
- Jogo com limite de tempo por natureza (o turno); a pausa ilimitada e a dificuldade "Calmo" mitigam (WCAG 2.2.1 permite exceção para tempo essencial de eventos em tempo real).
