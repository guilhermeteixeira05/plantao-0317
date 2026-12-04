# Etapa 1 — Definição do problema e público-alvo

> Projeto A3 · **PLANTÃO 03:17 — FECHA ESSA LOJA!**
> Status desta etapa: documento base preparado. **Personas e dores são hipóteses**. Elas foram validadas em parte por um teste com 2 participantes reais (seção 6.1); o restante depende de mais testes (seção 8).

## 1. Definição do problema

Pessoas que jogam no celular ou no navegador em intervalos curtos (fila, transporte, pausa do trabalho ou da aula) têm pouca oferta de jogos que sejam **ao mesmo tempo**:

- **rápidos** (uma partida completa em poucos minutos);
- **acessíveis** (abrem no navegador, sem instalação, sem conta, funcionam em computador e celular, com opções de acessibilidade);
- **interativos e imprevisíveis** (cada partida diferente da anterior, com decisões, não só reflexo);
- **compartilháveis** (geram um resultado curioso para mostrar aos amigos e um jeito de o amigo jogar *exatamente* a mesma partida).

Os jogos de terror cômico cooperativos que viralizaram recentemente resolvem bem a imprevisibilidade e o humor, mas exigem PC, compra, instalação e normalmente um grupo de amigos online ao mesmo tempo.

**Pergunta norteadora:** *Como oferecer uma experiência de entretenimento digital curta, gratuita e acessível no navegador, com alto potencial de rejogabilidade e compartilhamento, para quem joga sozinho em sessões de 4 a 6 minutos?*

## 2. Contextualização

- O terror cômico com situações imprevisíveis (e a produção de "clipes" engraçados) é um dos formatos que mais circularam em redes sociais nos últimos anos — ver os jogos de referência na Etapa 2.
- Desafios diários com resultado compartilhável em texto (formato "placar com emojis") mostraram que uma partida curta pode virar assunto entre amigos sem multiplayer em tempo real.
- O cenário brasileiro cotidiano (mercadinho de bairro 24h, boneco inflável de posto, maquininha que trava, rádio tocando forró, "fiado", vale-refeição) é familiar ao público local e pouco explorado em jogos — é o diferencial de identidade.

## 3. Justificativa

| Aspecto | Por que importa |
|---|---|
| Acesso | Roda no navegador (desktop e celular), sem instalação nem login. |
| Tempo | Turno de 5 a 6 minutos reais: cabe em uma pausa. |
| Rejogabilidade | Eventos aleatórios com semente, 5 dificuldades, pontuação, conquistas e recordes. |
| Compartilhamento | Desafio diário igual para todos + link/semente + cartão PNG + texto com emojis. |
| Inclusão | Teclado, toque, leitor de tela nos menus/minigames, redução de efeitos, sustos suaves, alto contraste, texto maior. |
| Aprendizagem do projeto A3 | Integra API REST pública real (Open-Meteo), persistência, testes, heurísticas de Nielsen e WCAG 2.1 AA. |

## 4. Público-alvo (hipótese)

- **Primário:** jovens e jovens adultos (16–30 anos) que jogam no celular/navegador em sessões curtas e consomem conteúdo de jogos em redes sociais.
- **Secundário:** estudantes e trabalhadores que buscam um jogo rápido no intervalo; pessoas que gostam de terror *leve* (sem violência gráfica).
- **Restrição de conteúdo:** sem violência gráfica; o terror vem de ambientação, luz, som e situações absurdas. Opção "sustos suaves".

## 5. Dores e necessidades (hipóteses a validar)

| Dor | Necessidade | Como o jogo responde |
|---|---|---|
| "Não tenho tempo para partidas longas." | Sessões curtas e completas | Turno de 5–6 min com começo, meio e fim |
| "Não quero instalar nem criar conta." | Acesso imediato | Web, sem login, dados salvos localmente |
| "Jogos de terror me assustam demais." | Controle da intensidade | Calmo + sustos suaves + reduzir efeitos |
| "Perdi e não entendi por quê." | Feedback claro | Tela "Por que perdi?" com explicação e dica |
| "Quero comparar com amigos." | Mesma partida para todos | Desafio diário e link com semente |
| "Meu celular é pequeno." | Controles que cabem | Joystick + botão E, HUD compacto |
| "Uso leitor de tela/teclado." | Alternativas acessíveis | HUD e minigames em HTML semântico |

## 6. Personas (hipóteses — NÃO são pessoas reais entrevistadas; validação parcial na seção 6.1)

### Persona A — "Bia, 19, estudante que joga no ônibus"
- **Contexto:** celular intermediário, 40 min de ônibus por dia, internet instável.
- **Objetivos:** passar o tempo com algo engraçado; postar resultados no grupo da turma.
- **Frustrações:** jogos pesados que não abrem; anúncios; partidas que não dá para terminar antes do ponto.
- **O que procura no jogo:** desafio diário, cartão de resultado, controles de toque, funciona offline após carregar.

### Persona B — "Rafael, 27, analista que joga no intervalo do almoço"
- **Contexto:** notebook do trabalho, 15 minutos livres, gosta de jogos de terror cooperativos mas não consegue reunir amigos.
- **Objetivos:** sentir a tensão "de jogo grande" em pouco tempo, sozinho.
- **Frustrações:** precisar de grupo online; curva de aprendizado longa.
- **O que procura:** dificuldades altas, pontuação, conquistas, semente para desafiar colegas.

### Persona C — "Dona Lúcia, 52, tia que "não é de jogo" mas joga com o sobrinho"
- **Contexto:** baixa visão leve, prefere textos grandes, se assusta fácil.
- **Objetivos:** entender o que fazer e participar da brincadeira da família.
- **Frustrações:** letras pequenas, telas piscando, comandos difíceis.
- **O que procura:** modo Calmo, texto grande, sustos suaves, redução de efeitos, ajuda clara.

### Persona D — "Thiago, 17, estudante que testa jogos com os irmãos"
> Nome inspirado nos participantes do teste com usuários; **idade, contexto e hábitos são hipóteses** (não são dados dos participantes).
- **Contexto:** joga no celular e no computador de casa, costuma testar jogos novos junto com os irmãos e comentar o que achou.
- **Objetivos:** entender rápido o que fazer, chegar ao fim do turno e comparar a pontuação com os irmãos no desafio diário.
- **Frustrações:** quebra-cabeças com regra confusa que travam o jogo; partidas em que não fica claro o que fazer em seguida.
- **O que procura:** mecânicas simples e claras, desafio diário para disputar em família, jogar no celular.

### 6.1 Validação parcial (teste real com 2 participantes)
Os participantes têm **15 anos** e **jogam pouco**: um no computador e outro no celular. Registro completo: [`testes-usuarios/guilherme.md`](testes-usuarios/guilherme.md).

| Hipótese | O que o teste mostrou | Situação |
|---|---|---|
| Público primário de 16 a 30 anos que joga em sessões curtas | Os participantes têm 15 anos (logo abaixo da faixa) e jogam pouco. Mesmo assim, os dois **gostaram e jogariam com frequência** | **Indício positivo** (amostra pequena) |
| Persona B (Rafael): frustração com **curva de aprendizado longa** | Os dois acharam confusa a lógica do quadro de luz e concordaram totalmente que o jogo é "complicado de usar" ("demorei para pegar o jeito"). SUS médio: 51,25, abaixo da meta de 68 | **Confirmada** → o quadro de luz virou um único botão; o aprendizado inicial ainda precisa melhorar |
| Persona D (Thiago): frustração com **regra confusa** e com não saber **o que fazer em seguida** | Os dois apontaram "entender como ganhar" como o mais confuso e não conseguiram fechar a loja | **Confirmada** → foram criados o resumo "Como vencer" e a linha "🎯 próximo passo" (falta testar de novo) |
| Dor "Perdi e não entendi por quê" | Nenhum dos dois soube explicar a causa da derrota ("é difícil", "nem sei como") | **Confirmada**: a tela "Por que perdi?" não bastou para eles |
| Dor "Quero comparar com amigos" (compartilhar, desafio diário) | Os dois **não** compartilhariam o resultado nem jogariam o desafio do dia seguinte | **Não confirmada** com estes participantes |
| Dor "Jogos de terror me assustam demais" | O jogo não os assustou | Não se aplica a estes participantes |
| Personas A (Bia) e C (Dona Lúcia) | Perfis não representados nesta amostra | **Pendente** |

## 7. Matriz de proposta de valor (Value Proposition Canvas)

| Perfil do cliente | | Mapa de valor | |
|---|---|---|---|
| **Tarefas do cliente** | Passar o tempo; se divertir; competir com amigos; compartilhar algo engraçado | **Produtos e serviços** | Jogo web de terror cômico; desafio diário; recordes; cartão de compartilhamento; clima real da cidade |
| **Dores** | Falta de tempo; instalação/login; sustos excessivos; não entender a derrota; tela pequena | **Aliviadores de dores** | Turno de 5–6 min; sem instalação/conta; Calmo + sustos suaves; "Por que perdi?"; controles de toque e HUD compacto |
| **Ganhos** | Risadas; histórias para contar; sensação de superação; reconhecimento social | **Criadores de ganhos** | Eventos absurdos brasileiros; títulos engraçados ("Demitido pelo Freezer"); conquistas; link para o amigo jogar o mesmo turno |

## 8. Delimitação do escopo

**Dentro do escopo (implementado):**
- Jogo single-player 2D top-down no navegador (React + TypeScript + Vite + Phaser 3).
- 6 atividades com minigames próprios + fechamento; 12 eventos aleatórios; 4 ameaças com comportamentos diferentes.
- Medidor de caos, 5 dificuldades, pontuação, avaliações, conquistas, recordes, histórico.
- Desafio diário determinístico, semente compartilhável, Web Share API + copiar texto + baixar imagem.
- Integração real com Open-Meteo (geocodificação + clima atual), cache, modo offline identificado.
- LocalStorage, configurações de áudio/acessibilidade, controles de toque.

**Fora do escopo (expansões futuras, só após validação):**
- Multiplayer online (não foi implementado nenhum multiplayer "falso").
- Ranking global em servidor, contas de usuário.
- Novos mapas/lojas, editor de fases, monetização.

**Validação parcial:** um teste com 2 participantes reais (seção 6.1). Ainda falta testar com mais pessoas do público para confirmar ou corrigir personas, dores e público-alvo. Um roteiro de teste está em [`roteiro-teste-usabilidade.md`](roteiro-teste-usabilidade.md). **Nenhuma entrevista ou resultado de pesquisa foi inventado neste documento.**
