# Evidências de testes

Data da sessão de testes: **30/11/2026**. Ambiente: Windows 11, Node 26.13.1, npm 11.20.0, Vite 6.4.6, Phaser 3.90.0, React 18.3.1, Vitest 3.2.7, axe-core 4.14.1, Lighthouse 12.6.1, Chrome (navegador do sistema).

> Tudo nesta página foi realmente executado. O que só pessoas podem testar está na seção 10.

## 1. Build e verificação de tipos
- `npm run build` (= `tsc -b && vite build`): **sucesso**, sem erros de tipo. Saída completa: [`evidencias/build-saida.txt`](evidencias/build-saida.txt).
- Phaser fica num pacote separado e só é baixado quando o turno começa (menu leve).

## 2. Testes automatizados (Vitest)
**65 testes, 65 aprovados, 5 arquivos** (atualizado em 03/12/2026). Saída completa: [`evidencias/vitest-saida.txt`](evidencias/vitest-saida.txt).

| Arquivo | O que cobre |
|---|---|
| `core.test.ts` (18) | RNG com semente, formatação, catálogo × handlers, agenda de eventos (determinismo, ordem, apagão garantido, sem repetição seguida, influência do clima), diretor que adia sem reordenar, desafio diário determinístico independente do clima, links de amigo |
| `rules.test.ts` (14) | Caos (faixas, pressão, limites, multiplicador), liberação do fechamento, **"próximo passo" na ordem certa (tarefas → chaves → geladeiras → porta dos fundos → porta da frente)**, fim por tempo e por caos, desmaios perdoados, pontuação, multiplicador, títulos, conquistas |
| `minigames-map.test.ts` (11) | Troco mínimo em R$, avaliação do troco, PVPS, rodo, conferência sem iscas iguais, termostato/cadeado/maquininha, mapa retangular, tudo alcançável, caminho dos clientes, linha de visão |
| `services.test.ts` (12) | Open-Meteo (URLs, normalização, erros, cache, offline), LocalStorage (salvar/carregar, JSON corrompido, migração, recordes/diário, reset), texto de compartilhamento |
| `ui-a11y.test.tsx` (10) | Minigame do caixa jogado por clique, erro + Esc sem penalidade, quadro de luz (botão e Esc), **resumo "Como vencer" (foco, Esc) e HUD com o próximo passo (computador e celular)**, axe sem violações, medidor de caos acessível |

### Bugs encontrados pelos testes e corrigidos
1. **Dois apagões seguidos** nas dificuldades 4–5 (o teste de agenda pegou). Correção: o 2º apagão só pode vir depois do garantido.
2. **Caos 100% sem derrota**: um erro levava a 100% e o decaimento do mesmo quadro baixava para 99,9%. Correção: "tocou 100%, perdeu" + teste de regressão.

## 3. Testes funcionais no navegador (jogo rodando, `npm run dev`)
Roteiros executados interagindo com a interface real (cliques/teclas nos minigames) e, para posicionar o personagem rápido, com ganchos de teste disponíveis **só em desenvolvimento** (`window.__plantao`).

| # | Cenário | Resultado |
|---|---|---|
| 1 | Menu carrega, sem erros no console | ✅ |
| 2 | Busca de cidade "Recife" na Open-Meteo (geocodificação real) | ✅ 6 resultados |
| 3 | Clima atual real de Recife/PE | ✅ garoa, 27,6 °C, 0,03 mm, vento 12 km/h |
| 4 | Clima real influencia o turno livre (garoa → poça extra na entrada) | ✅ 4 sujeiras (meta 3 + 1) |
| 5 | Pegar o rodo e limpar sujeira (minigame jogado **só com setas**) | ✅ após correção do bug 3 abaixo |
| 6 | Reposição: estoque → gôndola certa → minigame PVPS por clique | ✅ 2/2, 0 erros |
| 7 | Conferência de estoque por clique nas caixas | ✅ |
| 8 | Cliente chega, atendimento com troco perfeito | ✅ +260 pts |
| 9 | Apagão + Sombra + lanterna + quadro de luz | ✅ luz volta, Sombra some |
| 10 | Geladeira aberta → Friozinho sai, deixa gelo → fechar a geladeira | ✅ |
| 11 | Boneco de posto acorda → desligar o soprador | ✅ |
| 12 | Freguês Sem Rosto → decisão → produto impossível → entregar | ✅ |
| 13 | Telefone, rádio, caixa barulhenta, maquininha, porta com chuva, cliente que some | ✅ |
| 14 | Captura com desmaio perdoado (Estranho) | ✅ volta à Área de Funcionários |
| 15 | Fechamento real: chaves → termostatos (UI) → porta dos fundos → cadeado (UI) | ✅ **Vitória**, 2.656 pts, "Plantonista Raiz" |
| 16 | Tela de resultado: cartão PNG, texto com emojis, link com semente | ✅ |
| 17 | Recordes e conquistas salvos no LocalStorage após a partida | ✅ |
| 18 | Pausa com Esc congela o relógio; Esc retoma | ✅ |
| 19 | Derrota por caos → "Pior Plantonista da História" + "Por que perdi?" | ✅ após correção do bug 2 |
| 20 | Derrota por captura → "Demitido pelo Freezer" + explicação e dica | ✅ |
| 21 | Link `?desafio=2026-11-30` mostra banner e abre o diário certo | ✅ |
| 22 | Celular 375×812 (emulado): joystick move o personagem, botão E, HUD compacto | ✅ após correção do bug 4 abaixo |

### Bugs encontrados no navegador e corrigidos
3. **Minigame de limpeza travava** se o jogador apertasse teclas depois de terminar (a conclusão era cancelada). Corrigido.
4. **Celular em pé:** o personagem ficava escondido sob o HUD perto da borda do mapa. Corrigido (zoom para ~11 tiles e margem da câmera).
5. **Link de semente incompleto:** o clima real alterava a partida livre, mas não ia no link — o amigo jogaria outra partida. Corrigido (`&clima=` no link) + teste.
6. Ponto de interação um pouco baixo (difícil alcançar o balde por baixo). Ajustado.
7. Mensagens (toasts) cobriam o HUD a 800×600. Movidas para baixo.
8. **Celular deitado:** a lista de tarefas aberta descia até o joystick. Corrigido (HUD compacto em telas baixas + lista com rolagem própria).
9. **Contraste:** a dica dos eventos no HUD ficava em 4,497:1 no pior caso. Corrigido (7,24:1).
10. **Boneco de posto mais rápido que o jogador** no Impossível (até ~175 px/s contra 150). Corrigido (máx. ≈149) + rangido de aviso.
11. **Madrugada Impossível sem tempo suficiente** (faltavam ~20%). Rebalanceada junto com o Pânico (seção 4).
12. **Quadro de luz simplificado (apontado por 2 participantes reais; ver `testes-usuarios/guilherme.md`, 02/12/2026):** o quebra-cabeça de 9 disjuntores foi trocado por um único botão "Religar a energia". O apagão continua perigoso por causa da Sombra e da caminhada até o Depósito.
13. **Como vencer não ficava claro (apontado pelos 2 participantes reais; ver `testes-usuarios/guilherme.md`, 03/12/2026).** Os dois não entenderam o fechamento e não venceram. Foram feitas três correções:
   - **resumo "Como vencer"** no início do turno, com o relógio parado, até a primeira vitória; ele também fica na pausa;
   - linha **"🎯 próximo passo"** sempre visível no HUD, inclusive no celular, onde a lista de tarefas fica recolhida;
   - **aviso com som** quando o fechamento é liberado; a porta da frente bloqueada agora diz exatamente o que falta (ex.: "falta: caixa 1/3, sujeiras 0/2").

   Verificação: 3 testes novos (65 no total), axe com 0 violações no resumo e no HUD, celular em pé e deitado sem controles sobre o HUD, contraste com os mesmos pares de cores já medidos (44/44) e partida completa do robô (seção 4). **Falta testar de novo com pessoas.**

## 4. Partidas automáticas completas (robô jogador) — `npm run partida -- <1-5>`

Um "robô jogador" (`scripts/partida-automatica.mjs`) joga um turno **inteiro**, sem atalhos:
- anda pelo mapa com o joystick virtual, com as colisões e os caminhos reais;
- interage com os objetos e resolve cada minigame **clicando na interface**;
- leva o tempo de uma pessoa para pensar em cada minigame (3 a 7 s);
- encara o boneco de posto e a Sombra quando eles chegam perto, como uma pessoa faria.

A semente é fixa por dificuldade, então qualquer um repete a mesma partida.

**Para que serviu:** provar que o jogo é jogável do início ao fim e **balancear as dificuldades com dados**.

| Dificuldade | 1ª rodada | Problema achado | Correção | Rodada final |
|---|---|---|---|---|
| 1 Calmo | ✅ Vitória 05:18, 91 s de sobra, 8/8 tarefas, "Funcionário do Mês" | — | — | (a mesma; gravada em vídeo) |
| 3 Caótico | ⏰ 06:00 com 7/8 tarefas | O robô perdia tempo limpando sujeiras **extras** no fechamento | Robô passou a priorizar as obrigatórias (como um jogador atento) | ✅ Vitória 05:16, 89 s de sobra, 8/8, "Lenda do Turno da Madrugada" |
| 5 Impossível | 😱 Capturado 05:32 com só 2/8 tarefas | Carga ~20% maior que o tempo disponível | Turno 300→315 s; 13→11 eventos; 4→3 sujeiras; 2→1 conferência (Pânico: 11→10 eventos, 4→3 sujeiras, 2→1 conferência) | ver abaixo |
| 5 Impossível (2ª) | 😱 Capturado 04:13 pelo boneco | O boneco chegava a ~175 px/s, **mais rápido que o jogador** (150): impossível fugir | Velocidade base 118→100 px/s (máx. ≈149) + **rangido** enquanto ele se move (dá para ouvir chegando) | ver abaixo |
| 5 Impossível (3ª) | 🌪️ Caos 100% às 04:46 | Estratégia do robô: ficava parado encarando o boneco a 5 tiles e deixava o rádio ligado | Robô: rádio sempre desligado; só encara a menos de 2,5 tiles | 4ª rodada (tempo de pessoa comum): 🌪️ caos 100% às 05:34, 3/8 tarefas |
| 5 Impossível (5ª, **jogador experiente**: metade do tempo para pensar em cada minigame) | ✅ **Vitória** 05:19, 78 s de sobra, 8/8, 5.170 pts, caos máx. 56% | — | — | **Conclusão:** possível só com domínio do jogo, como a dificuldade promete; jogadores comuns perdem (ver Calmo→Pânico para a curva) |
| 4 Pânico | — | — | (rebalanceado junto com o Impossível) | ✅ Vitória 05:55, 9 s de sobra, 8/8, caos máx. 76%: difícil, mas possível |

**Depois da correção "como vencer" (03/12/2026):** o Calmo foi jogado de novo, agora com o resumo "Como vencer" aparecendo no início. O robô fecha o resumo e joga normalmente: ✅ vitória às 05:19, 89 s de sobra, "Funcionário do Mês", 1.810 pts, 0 erros na página. A mudança não atrapalhou a partida.

Arquivos de cada rodada (ações minuto a minuto, eventos, estatísticas e tela final): [`evidencias/partidas/`](evidencias/partidas/). Vídeo de apresentação narrado: `apresentacao/video-demonstracao.mp4`, gerado com `npm run partida -- 1 --demo`. Mostra a partida completa no Calmo (código `PLANTA3`), já com o resumo "Como vencer", jogada pelo jogador automático, com o som do jogo, narração em voz sintética e legendas. Fica no computador, fora do Git, por causa do tamanho.

> As partidas acima foram jogadas com o quebra-cabeça antigo dos disjuntores. Com o botão simples o apagão ficou mais rápido de resolver, então as vitórias continuam valendo (o jogo só ficou um pouco mais fácil).

> O robô **não substitui** jogadores reais: ele valida que as dificuldades são possíveis e que nada trava; diversão, clareza e medo só os testes com usuários medem.

## 5. Navegadores — `npm run navegadores`

Roteiro igual nos três: menu → partida → andar com teclado → relógio → pegar o rodo com **E** → minigame de limpeza → pausa com Esc → fim de turno → tela de resultado + cartão PNG → recordes salvos.

| Navegador (motor) | Versão | Resultado |
|---|---|---|
| Chrome (Blink) | 158 | ✅ 10/10, WebGL |
| Edge (Blink) | 158 | ✅ 10/10, WebGL |
| WebKit (motor do Safari) | 27.2 | ✅ 10/10, WebGL — 1 aviso de WebGL ("Framebuffer status") no modo sem tela, sem efeito visível |
| Firefox (Gecko) | — | ⚠ Não automatizável neste computador: a build do Firefox do Playwright não abre nesta versão do Windows (erro de dependência *side-by-side* "mozglue"). Instalar o Firefox oficial só para o teste foi evitado. |

Capturas: [`navegador-chrome.png`](evidencias/navegador-chrome.png), [`navegador-edge.png`](evidencias/navegador-edge.png), [`navegador-webkit.png`](evidencias/navegador-webkit.png). Detalhes: [`evidencias/navegadores.json`](evidencias/navegadores.json).

## 6. Celular, zoom e acessibilidade — `npm run evidencias`

- **Celular em pé (390×844) e deitado (844×390)**, com toque emulado:
  - sem rolagem horizontal;
  - o joystick move o personagem;
  - os controles não cobrem o HUD, nem com a lista de tarefas aberta. No celular deitado eles cobriam; corrigido.
- **Zoom 200%:** menu, configurações e "como jogar" sem rolagem horizontal.
- **Sem internet:** a tela de clima mostra "Sem conexão com a internet. O jogo continua funcionando normalmente."
- **Acessibilidade:**
  - axe: 0 violações em todas as telas, minigames e pausa;
  - HTML_CodeSniffer: 0 erros;
  - contraste calculado: 44/44 combinações no AA (1 corrigida);
  - Lighthouse: Acessibilidade 100.

  Detalhes em [`acessibilidade-wcag.md`](acessibilidade-wcag.md).
- Erros de console/página em todo o roteiro: **0**. Registro completo: [`evidencias/evidencias-automaticas.txt`](evidencias/evidencias-automaticas.txt).

## 7. Desempenho (Lighthouse 12.6.1, build de produção, mobile)
Desempenho 95 · Acessibilidade 100 · Boas práticas 100 · SEO 91 (depois disso foi adicionado o `robots.txt`). Relatório: [`evidencias/lighthouse-menu.report.html`](evidencias/lighthouse-menu.report.html).

## 8. Capturas de tela (todas do jogo rodando de verdade)

| Tela | Arquivo |
|---|---|
| Menu (desktop / celular / alto contraste + texto 130% / zoom 200%) | [`menu-desktop.png`](evidencias/menu-desktop.png) · [`menu-celular.png`](evidencias/menu-celular.png) · [`alto-contraste-texto-grande.png`](evidencias/alto-contraste-texto-grande.png) · [`zoom-200-menu.png`](evidencias/zoom-200-menu.png) |
| Como jogar · Conquistas · Configurações · Recordes | [`como-jogar.png`](evidencias/como-jogar.png) · [`conquistas.png`](evidencias/conquistas.png) · [`configuracoes.png`](evidencias/configuracoes.png) · [`recordes.png`](evidencias/recordes.png) |
| Clima real (Recife) e sem internet | [`clima-recife.png`](evidencias/clima-recife.png) · [`clima-erro-offline.png`](evidencias/clima-erro-offline.png) |
| HUD da partida · fechamento bloqueado · apagão com lanterna | [`hud-partida.png`](evidencias/hud-partida.png) · [`fechamento-bloqueado.png`](evidencias/fechamento-bloqueado.png) · [`apagao-lanterna.png`](evidencias/apagao-lanterna.png) |
| Minigames: troco · maquininha · quadro de luz · cadeado | [`minigame-troco.png`](evidencias/minigame-troco.png) · [`minigame-maquininha.png`](evidencias/minigame-maquininha.png) · [`quadro-de-luz.png`](evidencias/quadro-de-luz.png) · [`minigame-cadeado.png`](evidencias/minigame-cadeado.png) |
| Pausa · confirmação de apagar progresso | [`pausa.png`](evidencias/pausa.png) · [`confirmar-apagar.png`](evidencias/confirmar-apagar.png) |
| Vitória · derrota explicada · cartão de compartilhamento | [`vitoria.png`](evidencias/vitoria.png) · [`por-que-perdi.png`](evidencias/por-que-perdi.png) · [`cartao-compartilhamento.png`](evidencias/cartao-compartilhamento.png) |
| Resumo "Como vencer" no início do turno (até a 1ª vitória) | [`como-vencer.png`](evidencias/como-vencer.png) |
| Celular em pé e deitado (com e sem a lista de tarefas) | [`hud-celular-em-pe.png`](evidencias/hud-celular-em-pe.png) · [`hud-celular-em-pe-tarefas-abertas.png`](evidencias/hud-celular-em-pe-tarefas-abertas.png) · [`hud-celular-deitado.png`](evidencias/hud-celular-deitado.png) · [`hud-celular-deitado-tarefas-abertas.png`](evidencias/hud-celular-deitado-tarefas-abertas.png) |

## 9. Site publicado (01/12/2026)

- **URL:** https://guilhermeteixeira05.github.io/plantao-0317/ · **Repositório:** https://github.com/guilhermeteixeira05/plantao-0317
- **Publicação automática (GitHub Actions):** `npm ci` → **62 testes passaram no servidor do GitHub** → build → deploy no GitHub Pages ✅.
- **Conferência do site no ar** (`node scripts/verificar-publicado.mjs`): computador e celular emulado → HTTP 200, partida inicia (canvas + HUD), joystick presente no celular, link do desafio diário abre o convite, **0 erros de console**. Capturas: [`publicado-computador.png`](evidencias/publicado-computador.png), [`publicado-celular.png`](evidencias/publicado-celular.png).
- **WAVE:** 0 erros, 0 erros de contraste, AIM Score 10/10 (1 alerta esperado: `<noscript>`).
- **Lighthouse (mobile):** Desempenho 99 · Acessibilidade 100 · Boas práticas 100 · SEO 100 — [relatório](evidencias/lighthouse-publicado.report.html).

## 10. O que só pessoas podem testar
- **Testes de usabilidade com usuários reais** (roteiro em [`roteiro-teste-usabilidade.md`](roteiro-teste-usabilidade.md)).
- **Leitor de tela** usado por uma pessoa (NVDA/TalkBack) em uma partida completa: **não foi realizado** (limitação registrada no relatório técnico).
- **Celular físico:** um participante do teste com usuários (P2) jogou num celular de verdade, sem print ([registro](testes-usuarios/guilherme.md)). Firefox instalado: não testado. Já feito em **celulares virtuais** (iPhone 13 com WebKit e Pixel 7 com Chrome, no site publicado): 24/24 verificações aprovadas — ver [`teste-celular-virtual.md`](teste-celular-virtual.md).
