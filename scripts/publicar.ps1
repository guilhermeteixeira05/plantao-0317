# Publica o PLANTÃO 03:17 no GitHub + GitHub Pages, com a conta de quem está logado.
# Pré-requisito (uma vez): gh auth login --web --scopes workflow
# Uso: powershell -ExecutionPolicy Bypass -File scripts\publicar.ps1
# 'Continue': no Windows PowerShell 5.1, 'Stop' interromperia o roteiro quando o gh/git
# escrevem avisos no stderr. Os erros reais são checados por $LASTEXITCODE.
$ErrorActionPreference = 'Continue'
$gh = 'C:\Program Files\GitHub CLI\gh.exe'
if (-not (Test-Path $gh)) { $gh = 'gh' }
$repo = 'plantao-0317'

& $gh auth status *> $null
if ($LASTEXITCODE -ne 0) { Write-Host 'Faça o login primeiro: gh auth login --web --scopes workflow'; exit 1 }

$login = (& $gh api user --jq .login).Trim()
$id = (& $gh api user --jq .id).Trim()
$name = (& $gh api user --jq '.name // .login').Trim()
Write-Host "Conta do GitHub: $login ($name)"

# Repositório local + identidade (e-mail anônimo do GitHub, não expõe o e-mail real)
if (-not (Test-Path .git)) { git init -b main | Out-Null }
git config user.name "$name"
git config user.email "$id+$login@users.noreply.github.com"
git add -A
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
  git commit -q -F scripts\mensagem-commit.txt
  Write-Host 'Commit criado.'
}

# Repositório no GitHub (público: o GitHub Pages gratuito exige)
& $gh repo view "$login/$repo" *> $null
if ($LASTEXITCODE -ne 0) {
  & $gh repo create $repo --public --description 'PLANTÃO 03:17 — FECHA ESSA LOJA! Jogo web de terror cômico num mercadinho 24h (Projeto A3).' --homepage "https://$login.github.io/$repo/" | Out-Null
  Write-Host "Repositório criado: https://github.com/$login/$repo"
}
$remote = git remote 2>$null
if ($remote -notcontains 'origin') { git remote add origin "https://github.com/$login/$repo.git" }

# Ativa o GitHub Pages com publicação pelo GitHub Actions
& $gh api -X POST "repos/$login/$repo/pages" -f build_type=workflow *> $null
if ($LASTEXITCODE -ne 0) { & $gh api -X PUT "repos/$login/$repo/pages" -f build_type=workflow *> $null }

git push -u origin main
Start-Sleep -Seconds 8
$run = (& $gh run list --repo "$login/$repo" --workflow deploy-pages.yml --limit 1 --json databaseId --jq '.[0].databaseId').Trim()
if ($run) {
  Write-Host 'Aguardando a publicação (testes + build + deploy)...'
  & $gh run watch $run --repo "$login/$repo" --exit-status
  if ($LASTEXITCODE -ne 0) {
    # Pages ativado depois do push: roda o deploy de novo.
    & $gh api -X POST "repos/$login/$repo/pages" -f build_type=workflow *> $null
    & $gh workflow run deploy-pages.yml --repo "$login/$repo"
    Start-Sleep -Seconds 8
    $run = (& $gh run list --repo "$login/$repo" --workflow deploy-pages.yml --limit 1 --json databaseId --jq '.[0].databaseId').Trim()
    & $gh run watch $run --repo "$login/$repo" --exit-status
  }
}
Write-Host ''
Write-Host "JOGO PUBLICADO: https://$login.github.io/$repo/"
Write-Host "Repositório:    https://github.com/$login/$repo"
