# Guia da equipe — o que cada um faz e o que vai no commit

Repositório: https://github.com/guilhermeteixeira05/plantao-0317 · Jogo: https://guilhermeteixeira05.github.io/plantao-0317/

**Por que isso importa:** o professor exige **"histórico de commits real da equipe"**. Cada integrante precisa ter commits com a **própria conta do GitHub**, com conteúdo de verdade (nada inventado).

---

## 1. Antes de tudo (5 min)

1. Tenha uma conta no GitHub (https://github.com/signup) e mande seu **nome de usuário** para o grupo.
2. Aceite o convite do repositório. Ele chega por e-mail ou aparece em https://github.com/notifications.
3. Use **sempre a sua conta**. Se usar o computador de outra pessoa, confira se é você que está logado no GitHub.

## 2. O que cada um faz (sugestão — troquem se quiserem)

Todo mundo faz **2 commits**: um com os testes que aplicou e um com uma tarefa própria.

| Integrante | Commit 1 (todos) | Commit 2 |
|---|---|---|
| **Guilherme Pereira Teixeira** | Aplicar o teste com **2 pessoas** e criar `docs/testes-usuarios/guilherme.md` | Juntar os resultados de todos no [relatório técnico](relatorio-tecnico-usabilidade-acessibilidade.md) (nova seção "Testes com usuários": média SUS, problemas mais comuns, comparação com as metas da Etapa 2 seção 8) e atualizar as personas em `docs/etapa-1-problema-publico.md` |

> ✅ **Já feito na conta do Guilherme:** o [relatório técnico de usabilidade e acessibilidade](relatorio-tecnico-usabilidade-acessibilidade.md) (testes técnicos) e o **teste com 2 participantes reais** (tarefas, perguntas e SUS de 1 a 5, média 51,25) em [`testes-usuarios/guilherme.md`](testes-usuarios/guilherme.md), já levado ao relatório e à Etapa 1 (personas Thiago e Rafael). **Se houver testes dos outros integrantes:** somar os resultados no relatório.
| **Gabriel Pereira** | Aplicar o teste com **2 pessoas** e criar `docs/testes-usuarios/gabriel.md` | ✅ Feito: [teste em celulares virtuais](teste-celular-virtual.md) (iPhone 13 e Pixel 7, 24/24), enviado pela conta do Guilherme, por decisão da equipe. O celular físico já foi coberto pelo participante P2 (sem print). *Opcional:* acrescentar 2 prints de um celular físico em `docs/evidencias/celular-real-*.png` |
| **Henrique Araujo Soares** | Aplicar o teste com **2 pessoas** e criar `docs/testes-usuarios/henrique.md` ~~Leitor de tela~~: a equipe decidiu não fazer (registrado como limitação). Em vez disso: assistir ao vídeo narrado e revisar o texto da narração em `docs/roteiro-apresentacao.md`, corrigindo o que achar |
| **João Luiz da Silva** | Aplicar o teste com **2 pessoas** e criar `docs/testes-usuarios/joao.md` Subir o vídeo narrado (YouTube não listado ou Google Drive), colocar o **link do vídeo** no `README.md` e marcar as entregas prontas em `docs/etapa-4-implementacao-testes-deploy.md`, seção 6 |

Com 2 pessoas por integrante, o grupo chega a **8 participantes** — a meta do roteiro.

**Como aplicar o teste:** siga [`roteiro-teste-usabilidade.md`](roteiro-teste-usabilidade.md) e preencha o modelo [`testes-usuarios/MODELO.md`](testes-usuarios/MODELO.md). Registre **só o que aconteceu**. Não coloque nome, telefone ou e-mail dos participantes (use P1, P2).

## 3. Como fazer o commit — jeito mais fácil (pelo site, sem instalar nada)

**Criar o seu arquivo de testes (commit 1):**
1. Abra https://github.com/guilhermeteixeira05/plantao-0317/blob/main/docs/testes-usuarios/MODELO.md e clique no botão **Copy raw file** (ícone de copiar, no canto direito).
2. Vá para https://github.com/guilhermeteixeira05/plantao-0317/new/main/docs/testes-usuarios
3. Em "Name your file", escreva `seunome.md` (ex.: `gabriel.md`), cole o modelo e preencha.
4. Clique em **Commit changes…**
5. Mensagem do commit: `docs: resultados do teste com usuários (Seu Nome)`
6. Marque **Create a new branch for this commit and start a pull request** → **Propose changes** → **Create pull request**.
7. Peça para **outro integrante** revisar: no Pull Request, aba **Files changed** → **Review changes** → **Approve**. Depois, **Merge pull request** → **Confirm merge**.

**Editar um arquivo que já existe (commit 2):** abra o arquivo no GitHub → ícone de **lápis** (Edit) → faça a alteração → **Commit changes…** → siga os passos 5 a 7 acima.

**Imagens (prints do celular):** na pasta `docs/evidencias`, clique em **Add file → Upload files**, arraste as imagens e faça o commit do mesmo jeito.

## 4. Como fazer o commit — pelo computador (para quem prefere Git)

Precisa do Git instalado (https://git-scm.com). Uma vez só:
```powershell
git clone https://github.com/guilhermeteixeira05/plantao-0317.git
cd plantao-0317
git config user.name "Seu Nome"
git config user.email "o-mesmo-email-da-sua-conta-do-github"
```
Para cada tarefa:
```powershell
git checkout main
git pull
git checkout -b docs/testes-seunome
# edite/crie os arquivos
git add -A
git commit -m "docs: resultados do teste com usuários (Seu Nome)"
git push -u origin docs/testes-seunome
```
Depois abra o link que aparecer no terminal, crie o **Pull Request** e peça a revisão de um colega (passo 7 acima).

> O e-mail do `git config` precisa ser o mesmo da sua conta do GitHub (ou o e-mail `@users.noreply.github.com` que aparece em GitHub → Settings → Emails). Senão o commit não aparece no seu perfil.

## 5. Mensagens de commit sugeridas

| Tarefa | Mensagem |
|---|---|
| Testes com usuários | `docs: resultados do teste com usuários (Seu Nome)` |
| Consolidação | `docs: consolida resultados de usabilidade e nota SUS` |
| Personas | `docs: atualiza personas com base nos testes` |
| Celular | `docs: teste em celular físico` |
| Leitor de tela | `docs: teste com leitor de tela (NVDA)` |
| Vídeo | `docs: adiciona link do vídeo de apresentação` |

## 6. Regras do grupo

- **Nada inventado:** só registre testes que realmente aconteceram.
- **Cada um com a própria conta:** nunca faça commit em nome de outra pessoa.
- **Sempre por Pull Request** revisado por um colega (o site republica sozinho quando entra na `main`).
- Se mexer no código (`src/`), rode `npm test` antes — o GitHub também roda e bloqueia a publicação se algo quebrar.
