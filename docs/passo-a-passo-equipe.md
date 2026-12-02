# Passo a passo — o que ainda depende da equipe

Equipe: **Guilherme Pereira Teixeira** · **Gabriel Pereira** · **Henrique Araujo Soares** · **João Luiz da Silva**

Tudo o que dava para fazer por computador já está pronto: jogo, testes automáticos (62), evidências e capturas de tela, testes em Chrome/Edge/WebKit e celular emulado, auditorias de acessibilidade (axe, HTML_CodeSniffer, Lighthouse, contraste calculado, zoom 200%), partidas automáticas de balanceamento, vídeo de demonstração e documentação. O que sobra **exige pessoas de verdade**:

---

## 1. Publicação ✅ feita
- Jogo no ar: **https://guilhermeteixeira05.github.io/plantao-0317/**
- Repositório: https://github.com/guilhermeteixeira05/plantao-0317
- A cada novo push na `main`, o GitHub roda os testes e republica sozinho.

## 2. Commits reais de cada integrante
> **Guia completo, com o que cada um faz e o que vai em cada commit:** [guia-commits-equipe.md](guia-commits-equipe.md)

- [ ] Convidar os outros integrantes no repositório: **Settings → Collaborators → Add people**.
- [ ] Cada integrante clona o repositório, configura o próprio Git (`git config user.name` / `user.email`) e faz **pelo menos um commit próprio** — por exemplo, registrando os resultados dos testes com usuários que aplicou (item 3) ou as anotações do vídeo.
- [ ] Usar Pull Requests e revisar o PR de um colega.

> O primeiro commit foi feito com a conta de quem publicou e diz que a versão inicial foi gerada com auxílio do Claude Code. O histórico da equipe deve ser real: ninguém commita em nome de outra pessoa.

## 3. Testes com usuários reais (o único teste que computador não faz)
- [ ] Recrutar **5 a 8 pessoas** do público-alvo (de preferência: quem joga pouco, quem joga muito, quem usa só celular e, se possível, alguém com baixa visão).
- [ ] Aplicar o roteiro de [roteiro-teste-usabilidade.md](roteiro-teste-usabilidade.md) na **URL publicada** (tarefas T1–T8, perguntas e SUS) e preencher a planilha **só com o que realmente acontecer**.
- [ ] Calcular a nota SUS e comparar com as metas da Etapa 2 (seção 8).
- [ ] Atualizar a Etapa 1: quais personas/dores foram confirmadas.

## 4. Acessibilidade com tecnologia assistiva de verdade (~15 min)
- [ ] Ligar o **NVDA** (gratuito, Windows) ou o **TalkBack** (Android) e jogar um turno no Calmo. Anotar o que foi difícil em [acessibilidade-wcag.md](acessibilidade-wcag.md) (seção 4).

## 5. Celular de verdade (~5 min)
- [ ] Abrir a URL publicada no celular de vocês, em pé e deitado, e jogar um turno. (Já foi testado em celular **emulado**; falta um aparelho físico.)

## 6. Vídeo de até 10 minutos
- [ ] Ensaiar pelo [roteiro](roteiro-apresentacao.md).
- [ ] Gravar com as vozes de vocês. Dá para usar como base o vídeo da partida completa gerado automaticamente: `apresentacao/partida-demo-dificuldade-1-calmo.webm` (fica só no computador, fora do Git).
- [ ] Conferir a duração (até 10 min).

## 7. Entrega
- [ ] Conferir as 6 entregas: aplicação publicada · repositório · README · commits da equipe · [relatório técnico de usabilidade e acessibilidade](relatorio-tecnico-usabilidade-acessibilidade.md) (completar com os resultados dos itens 3 e 4) · vídeo.
- [ ] Enviar os links ao professor. Se ele pedir RA, colocar na capa do relatório (os RAs não ficam no repositório público).
