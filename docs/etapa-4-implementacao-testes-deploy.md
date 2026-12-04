# Etapa 4 — Desenvolvimento funcional, testes e deploy

## 1. O que foi desenvolvido

| Fase | Entrega |
|---|---|
| 1. Planejamento e arquitetura | Estrutura modular (`game/`, `features/`, `services/`…), tipos compartilhados, ponte Phaser↔React |
| 2. Identidade visual e mapa | Logo neon, paleta, pixel art procedural, mapa com 7 ambientes |
| 3. Movimentação, colisões, interação | Física Arcade, tração (poças/gelo escorregam), interação contextual por proximidade |
| 4. Tarefas e minigames | Caixa (troco), reposição (PVPS), limpeza (rodo), energia (botão no quadro de luz), conferência (lotes), fechamento (chaves, termostato, cadeado) + maquininha e decisões |
| 5. Eventos, ameaças, caos | 12 eventos modulares, 4 ameaças, medidor de caos com 5 faixas |
| 6. Pontuação, vitória/derrota | 12 parcelas de pontuação, multiplicador, 10 títulos, "Por que perdi?" |
| 7. Diário, recordes, compartilhamento | Semente por data, links, recordes, histórico, 15 conquistas, Web Share/copiar/PNG |
| 8. API e persistência | Open-Meteo com cache/offline; LocalStorage versionado |
| 9. Responsividade e acessibilidade | Toque, HUD compacto, alto contraste, texto maior, reduzir efeitos, sustos suaves |
| 10. Testes, correções, documentação | 65 testes, auditorias axe/Lighthouse, bugs corrigidos (ver relatório técnico), esta pasta `docs/` |
| 11. Ajustes do teste com usuários | Quadro de luz virou um botão; resumo "Como vencer" no início do turno, linha "🎯 próximo passo" no HUD e aviso de fechamento liberado |

Detalhes técnicos: [`arquitetura.md`](arquitetura.md). Resultados: [`evidencias-testes.md`](evidencias-testes.md).

## 2. Como rodar e testar

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 65 testes
npm run build      # gera dist/
npm run preview    # serve dist/ em http://localhost:4173
```

## 3. Deploy

O `vite.config.ts` usa `base: './'`, então o `dist/` funciona em qualquer subcaminho.

### Opção A — GitHub Pages (automático, recomendado)
1. Login no GitHub uma vez: `gh auth login --web --scopes workflow` (GitHub CLI).
2. Rodar `powershell -ExecutionPolicy Bypass -File scripts\publicar.ps1`. O roteiro:
   - cria o repositório público `plantao-0317` na conta logada;
   - faz o primeiro commit com o usuário dessa conta (e-mail anônimo `noreply` do GitHub);
   - ativa o GitHub Pages com publicação por GitHub Actions;
   - envia o código e acompanha o workflow [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml) (testes → build → publicação);
   - mostra a URL final: `https://<usuario>.github.io/plantao-0317/`.
3. A cada novo push na `main`, o site é testado e republicado sozinho.

### Opção B — Netlify ou Vercel
- Importar o repositório; comando de build `npm run build`; pasta de saída `dist`; Node 20 ou superior.

## 4. Git — histórico de commits real da equipe

O primeiro commit é feito pela conta de quem publicou e registra que a versão inicial foi gerada com auxílio do Claude Code. Depois disso, **cada integrante commita o próprio trabalho**, com o próprio usuário do Git:

1. Convidar os colegas: **Settings → Collaborators → Add people**.
2. Cada pessoa cria uma branch para a tarefa que vai fazer: `git checkout -b feature/nome-da-tarefa`.
3. Commits pequenos e descritivos (ex.: `docs: resultados do teste com usuários`, `fix: ajuste apontado no teste`).
4. Pull Request revisado por outro integrante antes de juntar na `main`.

Tarefas que geram commits legítimos de cada integrante: resultados de novos testes com usuários, revisão do vídeo e do texto da narração, link do vídeo no README, ajustes que os testes apontarem.

## 5. Vídeo (até 10 minutos)
Vídeo narrado pronto em `apresentacao/video-demonstracao.mp4` (fora do Git), com 8 min 45 s (limite: 10 minutos).

- **Conteúdo:** cartões com o problema, o público-alvo e a solução; passeio pelo menu, pela API de clima e pela acessibilidade; uma partida completa no Calmo, jogada pelo jogador automático; resultado, compartilhamento e conquistas; cartões com os resultados dos testes e os próximos passos.
- **Narração e legendas:** voz sintética do Windows (Microsoft Maria).
- **Texto da narração:** [`roteiro-apresentacao.md`](roteiro-apresentacao.md).
- **Para gravar de novo** (com `npm run dev` ativo): `powershell -ExecutionPolicy Bypass -File scripts/gerar-narracao.ps1` e depois `npm run partida -- 1 --demo`.

## 6. Requisitos do professor × situação

| Entrega exigida | Situação |
|---|---|
| Aplicação hospedada e funcional | ✅ https://guilhermeteixeira05.github.io/plantao-0317/ |
| Repositório Git com código completo | ✅ https://github.com/guilhermeteixeira05/plantao-0317 |
| README e instruções de execução | ✅ `README.md` |
| Histórico de commits real da equipe | ⏳ Cada integrante faz os próprios commits (seção 4) |
| Relatório técnico de usabilidade e acessibilidade | ✅ [`relatorio-tecnico-usabilidade-acessibilidade.md`](relatorio-tecnico-usabilidade-acessibilidade.md) (detalhes em `heuristicas-nielsen.md`, `acessibilidade-wcag.md`, `evidencias-testes.md`), com o teste de 2 participantes reais (SUS 51,25). Limitações declaradas: amostra pequena e sem teste com leitor de tela |
| Vídeo de até 10 min | ✅ Vídeo narrado pronto (falta subir e colocar o link no README) |
