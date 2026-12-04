# Roteiro de teste de usabilidade com usuários reais

> Modelo para a equipe aplicar. Até agora o roteiro foi aplicado com **2 participantes**, sem cronômetro. O SUS veio primeiro em sim/não e depois na escala de 1 a 5, com média de **51,25** (ver [`testes-usuarios/guilherme.md`](testes-usuarios/guilherme.md)). Nos próximos testes, usem direto a **escala de 1 a 5** no SUS; sem ela a nota não pode ser calculada. Registre só o que realmente acontecer.

## 1. Participantes
- 5 a 8 pessoas do público-alvo (ver Etapa 1), idealmente incluindo: alguém que joga pouco, alguém que joga muito, alguém que usa só celular e, se possível, uma pessoa com baixa visão ou que usa leitor de tela.
- Termo de consentimento simples (uso anônimo dos dados, pode parar a qualquer momento). Não grave rosto/voz sem autorização.

## 2. Preparação
- Aparelho: metade no computador, metade no celular.
- Jogo zerado (Configurações → Apagar todo o progresso).
- Cronômetro e esta planilha de observação.

## 3. Tarefas (sem ajuda do avaliador)

| # | Tarefa | Medir |
|---|---|---|
| T1 | "Comece um turno no nível Calmo." | tempo, erros |
| T2 | "Atenda o primeiro cliente." | tempo até concluir; entendeu o troco? |
| T3 | "Limpe uma sujeira." | achou o rodo sozinho? |
| T4 | "Pause o jogo e diminua o volume." | achou a pausa? |
| T5 | "Tente fechar a loja." | entendeu por que está bloqueado? |
| T6 | Jogar até o fim do turno | venceu? caos máximo? |
| T7 | "Compartilhe seu resultado com um amigo." | conseguiu? que opção usou? |
| T8 | "Escolha sua cidade para o clima." | conseguiu? |

## 4. Perguntas pós-teste
1. Explique com suas palavras por que você venceu/perdeu.
2. O que foi mais confuso?
3. O jogo te assustou demais, de menos ou na medida?
4. Você compartilharia o resultado? Jogaria o desafio de amanhã?
5. Questionário **SUS** (10 itens, escala 1–5) — calcular a nota.

## 5. Planilha de registro

| Participante | Aparelho | T1 | T2 | T3 | T4 | T5 | T6 | T7 | T8 | SUS | Observações |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 | | | | | | | | | | | |
| P2 | | | | | | | | | | | |
| P3 | | | | | | | | | | | |
| P4 | | | | | | | | | | | |
| P5 | | | | | | | | | | | |

## 6. Depois do teste
- Comparar com as metas da Etapa 2 (seção 8).
- Listar problemas por gravidade (0–4) e ligar cada um à heurística violada.
- Corrigir os mais graves e registrar no Git (commits da equipe).
- Atualizar personas/dores da Etapa 1 com o que foi confirmado ou refutado.

## 7. Versão rápida para mandar por mensagem (WhatsApp)

Para quem não pode participar ao vivo. A pessoa joga **a versão publicada** e responde logo depois. Copie e envie:

```text
Oi! Me ajuda num trabalho da faculdade? Leva uns 10 minutos.

1) Jogue uma partida do PLANTÃO 03:17 no nível Calmo:
https://guilhermeteixeira05.github.io/plantao-0317/

2) Logo depois, responda cada frase com um número de 1 a 5:
1 = discordo totalmente · 2 = discordo · 3 = neutro · 4 = concordo · 5 = concordo totalmente

1. Eu jogaria este jogo com frequência.
2. Achei o jogo desnecessariamente complexo.
3. Achei o jogo fácil de jogar.
4. Eu precisaria da ajuda de alguém para conseguir jogar.
5. As partes do jogo (tarefas, minigames, menus) funcionam bem juntas.
6. Achei o jogo inconsistente (coisas parecidas funcionando de jeitos diferentes).
7. A maioria das pessoas aprenderia a jogar rapidamente.
8. Achei o jogo complicado de jogar.
9. Me senti confiante jogando.
10. Precisei aprender muitas coisas antes de conseguir jogar.

3) Responda também:
a) Você venceu ou perdeu? Por quê?
b) O que foi mais confuso?
c) O jogo assustou demais, de menos ou na medida?
d) Jogou no celular ou no computador?

Não tem resposta certa: seja sincero. Pode responder assim:
1: _ 2: _ 3: _ 4: _ 5: _ 6: _ 7: _ 8: _ 9: _ 10: _
a) ... b) ... c) ... d) ...
```

Com as respostas, preencha o [modelo](testes-usuarios/MODELO.md) e calcule a nota SUS de cada pessoa: nas frases **ímpares** faça *resposta − 1*; nas **pares** faça *5 − resposta*; some tudo e multiplique por **2,5** (resultado de 0 a 100; a meta da Etapa 2 é **≥ 68**). Nessa versão por mensagem não há tempos medidos: registre "não medido".
