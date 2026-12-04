# Passo a passo — o que ainda depende da equipe

Equipe: **Guilherme Pereira Teixeira** · **Gabriel Pereira** · **Henrique Araujo Soares** · **João Luiz da Silva**

Tudo o que dava para fazer por computador já está pronto:
- o jogo;
- os testes automáticos (65), as evidências e as capturas de tela;
- os testes em Chrome, Edge, WebKit e celular emulado;
- as auditorias de acessibilidade (axe, HTML_CodeSniffer, Lighthouse, contraste calculado, zoom 200%);
- as partidas automáticas de balanceamento;
- o vídeo narrado;
- a documentação.

O que sobra **exige pessoas de verdade**:

---

## 1. Publicação ✅ feita
- Jogo no ar: **https://guilhermeteixeira05.github.io/plantao-0317/**
- Repositório: https://github.com/guilhermeteixeira05/plantao-0317
- A cada novo push na `main`, o GitHub roda os testes e republica sozinho.
- ⚠️ As mudanças de 03/12/2026 (resumo "Como vencer", linha "próximo passo", SUS e vídeo narrado) **ainda não foram enviadas**. Só depois do push o site fica igual ao vídeo.

## 2. Commits reais de cada integrante
> **Guia completo, com o que cada um faz e o que vai em cada commit:** [guia-commits-equipe.md](guia-commits-equipe.md)

- [ ] Convidar os outros integrantes no repositório: **Settings → Collaborators → Add people**.
- [ ] Cada integrante clona o repositório, configura o próprio Git (`git config user.name` / `user.email`) e faz **pelo menos um commit próprio**.
- [ ] Usar Pull Requests e revisar o PR de um colega.

> O primeiro commit foi feito com a conta de quem publicou e diz que a versão inicial foi gerada com auxílio do Claude Code. O histórico da equipe deve ser real: ninguém commita em nome de outra pessoa.

## 3. Testes com usuários reais ✅ feito com 2 participantes
- [x] **2 participantes testados** (Guilherme): [testes-usuarios/guilherme.md](testes-usuarios/guilherme.md). **SUS médio: 51,25** (P1: 60 · P2: 42,5), abaixo da meta de 68. Os dois não entenderam como vencer; isso já foi corrigido no jogo.
- [x] Nota SUS calculada e comparada com as metas da Etapa 2 (seção 8).
- [x] Etapa 1 atualizada com as personas e dores confirmadas.
- [ ] *(Opcional, se der tempo)* Testar a **versão corrigida** com mais pessoas, para ver se o resumo "Como vencer" resolveu o problema.

## 4. Leitor de tela — não será feito
Decisão da equipe em 03/12/2026. Ficou registrado como **limitação** no [relatório técnico](relatorio-tecnico-usabilidade-acessibilidade.md) (seção 6) e em [acessibilidade-wcag.md](acessibilidade-wcag.md). A compatibilidade com leitores de tela foi avaliada só pelas árvores de acessibilidade e pelas ferramentas automáticas.

## 5. Celular de verdade ✅ feito
O participante P2 do teste jogou num **celular físico**, com o Edge. Não houve print da tela.

## 6. Vídeo de até 10 minutos ✅ pronto
- **Arquivo:** `apresentacao/video-demonstracao.mp4`, com **8 min 45 s**, em 1280×720 e com som. Fica só no computador, fora do Git, por causa do tamanho (46 MB).
- **Conteúdo:** problema, público-alvo, solução, menu, API de clima, acessibilidade, uma partida completa no Calmo, resultado, compartilhamento, resultados dos testes e próximos passos.
- **Narração:** voz sintética do Windows (Microsoft Maria), com legendas.
- **Quem joga:** o **jogador automático**, não uma pessoa. A narração diz isso no vídeo.
- **Texto da narração:** [roteiro-apresentacao.md](roteiro-apresentacao.md).
- **Para gravar de novo** (com `npm run dev` ativo):
  1. `powershell -ExecutionPolicy Bypass -File scripts/gerar-narracao.ps1` gera as vozes.
  2. `npm run partida -- 1 --demo` grava o vídeo.
- [ ] Assistir uma vez antes de entregar.

## 7. Entrega
Enviar ao professor:
1. **Link do jogo:** https://guilhermeteixeira05.github.io/plantao-0317/
2. **Link do repositório:** https://github.com/guilhermeteixeira05/plantao-0317 (README, código, documentação e [relatório técnico](relatorio-tecnico-usabilidade-acessibilidade.md) ficam nele).
3. **O vídeo** `apresentacao/video-demonstracao.mp4`. Como ele não está no GitHub, mande o arquivo ou suba no YouTube (pode ser "não listado") ou no Google Drive e mande o link.

Antes de enviar:
- [ ] Fazer o push das mudanças (item 1), para o site e o repositório ficarem iguais ao vídeo.
- [ ] Conferir os commits da equipe (item 2).
- Se o professor pedir RA, colocar na capa do relatório (os RAs não ficam no repositório público).
