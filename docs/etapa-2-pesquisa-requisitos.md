# Etapa 2 — Pesquisa teórica e levantamento de requisitos

## 1. Fundamentação teórica

| Tema | Ideia central | Aplicação no PLANTÃO 03:17 |
|---|---|---|
| **Fluxo (flow)** — Csikszentmihalyi | Engajamento máximo quando o desafio acompanha a habilidade. | 5 dificuldades; caos que sobe e desce conforme o desempenho; desmaios perdoados nos níveis fáceis. |
| **Círculo mágico e regras** — Huizinga; Salen & Zimmerman (*Rules of Play*) | O jogo cria um espaço com regras próprias e significado. | Turno 03:17→06:00 com regras claras de vitória/derrota exibidas no HUD. |
| **Loop central e "lentes" de design** — Schell (*The Art of Game Design*) | Ciclos curtos de objetivo → ação → feedback. | Andar → interagir → minigame → feedback (toast, som, pontos, caos). |
| **Rejogabilidade por geração procedural com semente** | Variedade controlada; mesma semente = mesma partida. | RNG `mulberry32` + `xmur3`; desafio diário pela data; links com semente. |
| **Terror por antecipação** | Medo vem do que o jogador *espera* que aconteça (luz, som, silêncio). | Iluminação dinâmica, lanterna, apagão, sons sintetizados, sustos sem violência gráfica. |
| **Usabilidade — 10 heurísticas de Nielsen** | Princípios gerais de interface. | Ver [`heuristicas-nielsen.md`](heuristicas-nielsen.md). |
| **Acessibilidade — WCAG 2.1 AA** e *Game Accessibility Guidelines* | Conteúdo perceptível, operável, compreensível e robusto. | Ver [`acessibilidade-wcag.md`](acessibilidade-wcag.md). |

### Referências bibliográficas (ABNT)

- CSIKSZENTMIHALYI, Mihaly. **Flow**: the psychology of optimal experience. New York: Harper & Row, 1990.
- HUIZINGA, Johan. **Homo ludens**: o jogo como elemento da cultura. São Paulo: Perspectiva, 1971. (Original publicado em 1938.)
- SALEN, Katie; ZIMMERMAN, Eric. **Rules of play**: game design fundamentals. Cambridge, MA: MIT Press, 2004.
- SCHELL, Jesse. **The art of game design**: a book of lenses. Burlington, MA: Morgan Kaufmann, 2008.
- NIELSEN, Jakob. **10 usability heuristics for user interface design**. Nielsen Norman Group, 24 abr. 1994 (revisado em 30 jan. 2024). Disponível em: https://www.nngroup.com/articles/ten-usability-heuristics/. Acesso em: 30 nov. 2026.
- W3C. **Web Content Accessibility Guidelines (WCAG) 2.1**. W3C Recommendation, 6 maio 2025. Disponível em: https://www.w3.org/TR/WCAG21/. Acesso em: 30 nov. 2026.

> As referências de livros citam a ideia geral de cada obra (não há citação direta), por isso não trazem número de página. Se o relatório final usar citação direta, acrescente a página do exemplar consultado.

## 2. Fontes consultadas (com data de acesso)

Páginas acessadas e conferidas em **30/11/2026**:

| Fonte | Link | O que foi conferido |
|---|---|---|
| Nielsen Norman Group — *10 Usability Heuristics for User Interface Design* | https://www.nngroup.com/articles/ten-usability-heuristics/ | Lista das 10 heurísticas; publicado em 24/04/1994, revisado em 30/01/2024. |
| W3C — *Web Content Accessibility Guidelines (WCAG) 2.1* | https://www.w3.org/TR/WCAG21/ | Recomendação W3C (versão de 06/05/2025). |
| Open-Meteo — Weather Forecast API | https://open-meteo.com/en/docs | Endpoint `/v1/forecast` e parâmetro `current`. |
| Open-Meteo — Geocoding API | https://open-meteo.com/en/docs/geocoding-api | Endpoint `/v1/search`, parâmetros `name`, `count`, `language`. |
| Open-Meteo — Licença | https://open-meteo.com/en/licence | Dados sob **CC BY 4.0**; atribuição "Weather data by Open-Meteo.com" junto ao dado. |
| Open-Meteo — Termos | https://open-meteo.com/en/terms | Uso gratuito não comercial: < 10.000 chamadas/dia, 5.000/h, 600/min. |
| MDN — `Navigator.share()` | https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share | Web Share API, compartilhamento de arquivos, `canShare`. |
| Game Accessibility Guidelines | https://gameaccessibilityguidelines.com/ | Referência colaborativa de acessibilidade em jogos (níveis básico/intermediário/avançado). |
| Steam — Lethal Company | https://store.steampowered.com/app/1966720/Lethal_Company/ | Zeekerss; lançado (acesso antecipado) em 23/10/2023. |
| Steam — Content Warning | https://store.steampowered.com/app/2881650/Content_Warning/ | Lançado em 01/04/2024 (Landfall). |
| Steam — R.E.P.O. | https://store.steampowered.com/app/3241660/REPO/ | semiwork; acesso antecipado em 26/02/2025. |
| Steam — PEAK | https://store.steampowered.com/app/3527290/PEAK/ | Team PEAK (Aggro Crab/Landfall); 16/06/2025. |
| Steam — Overcooked | https://store.steampowered.com/app/448510/Overcooked/ | Ghost Town Games / Team17; 03/08/2016. |

## 3. Análise de jogos semelhantes (referências de gênero)

> As referências foram estudadas **só como experiência de gênero**. Nenhum cenário, personagem, mapa, interface, nome ou elemento protegido foi copiado.

| Jogo | O que ensina | Como foi reinterpretado (original) |
|---|---|---|
| **Lethal Company** | Tensão de "trabalho perigoso" com prazo e criaturas de regras próprias. | Turno de mercadinho com prazo (06:00) e ameaças com regras próprias (ex.: só anda quando você não olha). |
| **Content Warning** | Humor emergente e momentos para mostrar aos outros. | Eventos absurdos brasileiros + cartão/linha do tempo de eventos para compartilhar. |
| **R.E.P.O.** | Física/caos gerando comédia; objetivos de coleta sob pressão. | Caos como recurso visível; poças e gelo escorregadios; produtos caindo. |
| **PEAK** | Progressão de dificuldade e sensação de superação. | 5 dificuldades com regras transparentes; tela "Por que perdi?". |
| **Overcooked** | Tarefas simultâneas, clareza das mecânicas, prioridade. | Fila de clientes + reposição + limpeza + eventos competindo pelo tempo. |

**Diferenciais competitivos**

1. Cenário **cotidiano brasileiro** (mercadinho 24h, boneco de posto, maquininha, troco em reais, PVPS, fiado/vale).
2. **Single-player excelente** em 5 minutos, no navegador, sem instalação/conta.
3. **Desafio diário determinístico** + semente/clima no link (o amigo joga o mesmo turno).
4. **Clima real da cidade** (Open-Meteo) influenciando a partida livre — sem fingir que é previsão garantida.
5. **Acessibilidade** acima da média do gênero (minigames em HTML, sustos suaves, sem dependência de cor).

## 4. Requisitos funcionais

| ID | Requisito | Status |
|---|---|---|
| RF01 | Iniciar partida livre escolhendo 1 de 5 dificuldades | ✅ Implementado |
| RF02 | Jogar o desafio diário (semente pela data, dificuldade fixa) | ✅ |
| RF03 | Jogar uma semente compartilhada por código ou link | ✅ |
| RF04 | Mover o personagem (WASD/setas/joystick) com colisões | ✅ |
| RF05 | Interagir com objetos (E/Espaço/Enter/botão de toque) | ✅ |
| RF06 | Atender clientes (minigame de troco em R$) | ✅ |
| RF07 | Repor produtos (estoque → gôndola certa → minigame PVPS) | ✅ |
| RF08 | Limpar sujeiras (rodo + minigame de esfregar) | ✅ |
| RF09 | Restaurar energia (botão no quadro de luz) | ✅ |
| RF10 | Conferir estoque (minigame de códigos de lote) | ✅ |
| RF11 | Fechar a loja (chaves, termostatos, porta dos fundos, cadeado) | ✅ |
| RF12 | Sistema de eventos aleatórios configurável (≥10 eventos) | ✅ 12 eventos |
| RF13 | ≥3 ameaças com comportamentos diferentes | ✅ 4 ameaças |
| RF14 | Medidor de caos com faixas e efeitos no ambiente | ✅ |
| RF15 | Vitória/derrota (captura, caos 100%, tempo esgotado) com explicação | ✅ |
| RF16 | Pontuação detalhada e avaliações com títulos engraçados | ✅ 10 títulos |
| RF17 | Recordes, histórico, conquistas e desafios concluídos salvos | ✅ |
| RF18 | Compartilhar resultado (Web Share, copiar texto, link, imagem PNG) | ✅ |
| RF19 | Buscar cidade e consultar clima real (Open-Meteo) com cache | ✅ |
| RF20 | Modo offline claramente identificado | ✅ |
| RF21 | Pausar, reiniciar turno e sair (com confirmação) | ✅ |
| RF22 | Configurações de áudio, acessibilidade, controles e dificuldade padrão | ✅ |
| RF23 | Apagar progresso com confirmação | ✅ |

## 5. Requisitos não funcionais

| ID | Requisito | Como foi atendido / verificado |
|---|---|---|
| RNF01 | Web responsiva (desktop e celular, em pé e deitado) | Testado a 800×600, 375×812 (emulação); layout com media queries |
| RNF02 | Desempenho | Lighthouse (mobile) Performance **95**; Phaser carregado sob demanda |
| RNF03 | Código modular em TypeScript | Pastas `game/`, `features/`, `services/`… ver [`arquitetura.md`](arquitetura.md) |
| RNF04 | Funcionar sem a API | Cache de 30 min + clima fictício identificado; testado com falha simulada |
| RNF05 | Persistência resistente a falhas | LocalStorage com versão, migração e fallback (testes) |
| RNF06 | Sem violência gráfica | Terror por luz, som e situações; nenhuma imagem violenta |
| RNF07 | Assets originais/licenciados | Pixel art e áudio gerados por código; fontes OFL (ver README) |
| RNF08 | Privacidade | Sem login/rastreamento; à API vão só o nome da cidade e as coordenadas da cidade escolhida |
| RNF09 | Testabilidade | 65 testes automatizados (Vitest) |

## 6. Regras de negócio

| ID | Regra |
|---|---|
| RN01 | O turno vai de 03:17 a 06:00; a duração real depende da dificuldade (de 6:00 min no Calmo a 5:15 min no Pânico e na Madrugada Impossível). |
| RN02 | O fechamento só é liberado com todas as tarefas obrigatórias concluídas. |
| RN03 | A porta da frente só tranca com chaves, termostatos ok, porta dos fundos trancada e energia ligada. |
| RN04 | Caos chegou a 100% em qualquer momento → derrota. |
| RN05 | Captura por ameaça → derrota, exceto desmaios perdoados (Calmo 2, Estranho 1, Caótico 1, Pânico 0, Impossível 0). |
| RN06 | Não pode haver duas ameaças ativas ao mesmo tempo; o evento seguinte é adiado sem mudar a ORDEM da agenda. |
| RN07 | O apagão é garantido uma vez por turno (perto da metade). |
| RN08 | No desafio diário, o clima real é só ambientação; a agenda de eventos é idêntica para todos. |
| RN09 | Em minigames o relógio continua, mas as ameaças ficam paradas. |
| RN10 | Troco exato = cliente atendido; com o mínimo de peças = "troco perfeito" (bônus). 3 erros = cliente perdido. |
| RN11 | Pontuação final = soma das parcelas × multiplicador da dificuldade (0,8 a 2), nunca negativa. |

## 7. Requisitos de acessibilidade

| ID | Requisito | Critério WCAG relacionado |
|---|---|---|
| RA01 | Todos os menus, HUD e minigames operáveis por teclado | 2.1.1 |
| RA02 | Foco visível e preso em diálogos; Esc fecha | 2.4.7, 2.1.2 |
| RA03 | Contraste ≥ 4.5:1 no texto | 1.4.3 |
| RA04 | Informação não depende só de cor (ícones/texto em caos, paciência, termostato) | 1.4.1 |
| RA05 | Mensagens dinâmicas anunciadas (aria-live, role=status/alert) | 4.1.3 |
| RA06 | Reduzir efeitos/animações; respeita `prefers-reduced-motion` | 2.3.3 (AAA, boa prática) / 2.2.2 |
| RA07 | Sem piscadas perigosas com redução ativa; tremor de tela opcional | 2.3.1 |
| RA08 | Pausa a qualquer momento (Esc/P/botão) e pausa automática ao trocar de aba | 2.2.1, 2.2.2 |
| RA09 | Alvos de toque ≥ 44 px | 2.5.5 (AAA, boa prática) |
| RA10 | Texto redimensionável (até 130%) sem perda | 1.4.4 |
| RA11 | Idioma da página declarado (`lang="pt-BR"`) | 3.1.1 |
| RA12 | Nome acessível contém o texto visível dos botões | 2.5.3 |

## 8. Critérios de usabilidade (metas para os testes com usuários)

| Critério | Meta | Como medir |
|---|---|---|
| Aprendizado | Concluir a 1ª tarefa (qualquer) em ≤ 60 s sem ajuda | Cronometrar no teste |
| Eficácia | ≥ 70% dos participantes vencem no Calmo em até 2 tentativas | Observação |
| Compreensão da derrota | ≥ 80% explicam corretamente por que perderam | Pergunta pós-partida |
| Satisfação | SUS ≥ 68 | Questionário SUS |
| Compartilhamento | ≥ 50% dizem que compartilhariam o resultado | Pergunta pós-teste |

> **Primeira medição (2 participantes, ver [`testes-usuarios/guilherme.md`](testes-usuarios/guilherme.md)):**
> - Aprendizado: os dois concluíram a 1ª tarefa, mas o tempo **não foi medido**.
> - Eficácia: **0 de 2** venceram.
> - Compreensão da derrota: **0 de 2**.
> - SUS (escala de 1 a 5): **51,25** de média (P1: 60 · P2: 42,5), abaixo da meta de 68.
> - Compartilhamento: **0 de 2**.
>
> Nenhuma meta foi atingida até agora. A amostra é pequena e o teste precisa ser repetido com mais pessoas (ver [`roteiro-teste-usabilidade.md`](roteiro-teste-usabilidade.md)).
