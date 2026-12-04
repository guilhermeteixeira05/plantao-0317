# Vídeo de apresentação: roteiro da narração

Equipe: Guilherme Pereira Teixeira · Gabriel Pereira · Henrique Araujo Soares · João Luiz da Silva

**Arquivo:** `apresentacao/video-demonstracao.mp4`. Fica só no computador, fora do Git, por causa do tamanho.

**Duração:** 8 min 45 s na gravação de 03/12/2026 (limite: 10 minutos). A partida dessa gravação, com o código PLANTA3, terminou em vitória às 05:02.

**Como foi feito:**
- O vídeo é uma gravação de tela do jogo rodando de verdade, com cartões de texto.
- A narração usa uma **voz sintética** do Windows (Microsoft Maria), com legendas na tela.
- A partida é jogada pelo **jogador automático** do projeto (`scripts/partida-automatica.mjs`), não por uma pessoa, e a narração diz isso.

**Para gravar de novo** (com `npm run dev` ativo):
1. `powershell -ExecutionPolicy Bypass -File scripts/gerar-narracao.ps1` gera os áudios. A opção `-Voz Daniel` troca para voz masculina.
2. `npm run partida -- 1 --demo` grava o vídeo.

O texto abaixo vem de [`scripts/narracao.json`](../scripts/narracao.json): mudou lá, muda no vídeo.

> Durante a partida, as falas do momento só tocam se ainda fizerem sentido (até cerca de 10 s depois do acontecimento). Nos intervalos entram as explicações gerais, na ordem; as que não couberem no tempo da partida ficam de fora.

## Abertura e contexto (cartões)

| Na tela | Narração |
|---|---|
| Cartão com o nome do jogo | Plantão 03:17 — Fecha essa loja! Projeto A3 de Guilherme Pereira Teixeira, Gabriel Pereira, Henrique Araujo Soares e João Luiz da Silva. |
| Cartão "O problema" | O problema: quem joga em pausas curtas encontra poucos jogos que sejam ao mesmo tempo rápidos, acessíveis, imprevisíveis e fáceis de compartilhar. Os jogos de terror cômico que viralizaram pedem computador, instalação e amigos online. |
| Cartão "Público-alvo" | O público-alvo, como hipótese, são jovens de 16 a 30 anos que jogam em sessões curtas. Um teste com dois participantes reais, de 15 anos, mostrou que eles gostaram do jogo, mas tiveram dificuldade para entender como vencer. |
| Cartão "A solução" | A solução: um jogo de terror cômico num mercadinho brasileiro 24 horas. É preciso terminar o turno da madrugada, das 3h17 às 6h, em cerca de seis minutos. Roda no navegador, sem instalar nada e sem conta, e sem violência gráfica. |

## Menu, API e acessibilidade

| Na tela | Narração |
|---|---|
| Menu principal | No menu ficam o desafio diário, que é igual para todo mundo no mesmo dia, o turno livre em cinco dificuldades e o campo para jogar a mesma partida de um amigo, usando um código. |
| Tela "Como jogar" | A tela Como jogar explica o objetivo, os controles, as tarefas e as ameaças. Ela também fica disponível dentro da pausa. |
| Tela de clima: busca "Recife" | Aqui entra a API pública Open-Meteo: o jogo busca a cidade e o clima atual, e chuva, tempestade ou calor mudam os eventos da noite. Sem internet, o jogo avisa e continua funcionando. |
| Configurações: alto contraste ligado e desligado | Nas configurações há alto contraste, texto maior, redução de efeitos, sustos suaves, legendas e controles de toque. |
| Escolhe Calmo e digita o código | Agora vamos jogar no nível Calmo, com o código PLANTA3. Quem digitar o mesmo código joga exatamente a mesma noite. |

## Partida completa (Calmo)

| Na tela | Narração |
|---|---|
| Resumo "Como vencer" | Antes do turno, o resumo Como vencer mostra os três passos para ganhar. Ele foi criado depois do teste com usuários, porque os participantes não entenderam como vencer. |
| Começo do turno | O turno começou. Quem joga aqui é um robô que criamos para testar o jogo: ele anda pelo mapa e resolve os minigames como uma pessoa. |
| Pausa (Esc) | A pausa funciona a qualquer hora com Esc, e o jogo pausa sozinho se você troca de aba: é o controle e a liberdade do usuário. |

## Durante a partida: falas do momento

| Na tela | Narração |
|---|---|
| Caixa | No caixa, o jogador monta o troco certo com notas e moedas do Real. |
| Reposição | Na reposição, o produto que vence antes vai para a frente da prateleira. |
| Limpeza | Para limpar, o jogador pega o rodo no balde e passa em toda a sujeira. |
| Apagão | Apagão! Um único botão religa a energia. Antes era um quebra-cabeça, que os participantes do teste acharam confuso. |
| Estoque | No estoque, o jogador confere a nota fiscal com as caixas. |
| Geladeiras | Nas geladeiras, cada termostato precisa ficar entre 2 e 5 graus. |
| Maquininha | A maquininha travou: é só repetir a sequência de símbolos. |
| Decisão | Algumas situações pedem uma decisão, e cada escolha muda o caos da noite. |
| Primeiro evento | Durante a noite acontecem eventos aleatórios, e o painel mostra o que fazer em cada um. |
| Fechamento liberado | Tarefas feitas: o fechamento foi liberado, com um aviso e um som. Agora faltam as chaves, as geladeiras e as duas portas. |
| Porta da frente | Último passo: girar o cadeado até o código da etiqueta e trancar a porta da frente. |

## Durante a partida: explicações nos intervalos

| Na tela | Narração |
|---|---|
| Heurística H1 | No alto da tela ficam o relógio da madrugada, a lista de tarefas e o medidor de caos. É a primeira heurística de Nielsen: mostrar sempre o que está acontecendo. |
| Linha "próximo passo" | A linha Próximo passo diz o que fazer agora e o que ainda falta. Ela também nasceu do teste com usuários. |
| Heurística H5 | As portas ficam trancadas até as tarefas acabarem, e o jogo diz o que falta. Isso evita que o jogador tente fechar a loja antes da hora: é a prevenção de erros. |
| Arquitetura | Por dentro, os menus, o painel e os minigames são feitos em React com TypeScript, e o mapa e os personagens são desenhados com o Phaser. |
| Arquitetura e testes | As regras do jogo, como relógio, caos, pontuação e eventos, ficam em módulos separados da tela. Isso permite testar tudo com 65 testes automáticos. |
| Acessibilidade | O jogo funciona pelo teclado, pelo toque no celular e pelo mouse. O painel e os minigames são feitos em HTML, com nomes e estados que um leitor de tela consegue anunciar. |
| Medidor de caos | O caos sobe com clientes esperando, eventos ignorados, sujeira e erros, e desce quando o jogador resolve as coisas. Se chegar a 100%, o turno acaba. |
| Semente e desafio | Cada turno nasce de uma semente. O mesmo código gera a mesma noite, e é assim que funcionam o desafio diário e o link para desafiar um amigo. |
| Robô jogador | Com esse robô, jogamos turnos inteiros em todas as dificuldades e ajustamos o equilíbrio do jogo. Ele mostrou, por exemplo, que uma das ameaças corria mais rápido que o jogador, e isso foi corrigido. |
| Publicação | O código fica no GitHub. A cada atualização, os testes rodam sozinhos e, se passarem, o jogo é publicado no GitHub Pages. |

## Resultado e encerramento

| Na tela | Narração |
|---|---|
| Tela de resultado | Loja fechada! A tela final mostra a pontuação, a avaliação do turno e tudo o que aconteceu na noite. |
| Cartão com a tela "Por que perdi?" | Se o jogador perder, a tela Por que perdi explica a causa e dá uma dica. |
| Compartilhar | Dá para compartilhar uma imagem, um texto e o link do mesmo turno com um amigo. |
| Conquistas e recordes | Conquistas e recordes ficam salvos no próprio navegador, com Local Storage, sem precisar de conta. |
| Cartão "Testes técnicos" | Nos testes técnicos: 65 testes automáticos, o jogo funcionando no Chrome, no Edge e no motor do Safari, zero violações no verificador axe e nota 100 de acessibilidade no Lighthouse. O robô venceu em todas as dificuldades. |
| Cartão "Teste com 2 pessoas reais" | Com duas pessoas reais, foram 7 de 16 tarefas concluídas, nenhuma vitória e nota SUS de 51, abaixo da meta de 68. Os dois problemas apontados, o quadro de luz e não entender como vencer, já foram corrigidos. |
| Cartão "Próximos passos" | Próximos passos: testar a versão corrigida com mais pessoas e fazer um teste com leitor de tela, que ainda não foi feito. |
| Cartão final com o link e a equipe | Obrigado por assistir! O jogo está no ar, e o link está na tela. |
