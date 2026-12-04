# Gera os áudios da narração do vídeo de demonstração com a voz em português do
# próprio Windows (sem internet e sem serviço pago).
#
# Uso:  powershell -ExecutionPolicy Bypass -File scripts/gerar-narracao.ps1 [-Voz Maria|Daniel] [-Velocidade 1.05]
# Saída: apresentacao/narracao/<id>.wav + duracoes.json (fora do Git, junto com o vídeo)
param(
  [string]$Voz = 'Maria',
  [double]$Velocidade = 1.05
)
$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
$saida = Join-Path $raiz 'apresentacao\narracao'
New-Item -ItemType Directory -Force $saida | Out-Null

Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
[void][Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
  })[0]
function Wait-WinRt($op, [type]$tipo) {
  $t = $asTask.MakeGenericMethod($tipo).Invoke($null, @($op))
  $t.Wait(-1) | Out-Null
  $t.Result
}

$synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.DisplayName -eq "Microsoft $Voz" -and $_.Language -eq 'pt-BR' }
if (-not $voice) { throw "Voz 'Microsoft $Voz' (pt-BR) não encontrada neste Windows." }
$synth.Voice = $voice
$synth.Options.SpeakingRate = $Velocidade

$dados = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot 'narracao.json') | ConvertFrom-Json
$duracoes = [ordered]@{}
foreach ($f in $dados.falas) {
  $texto = if ($f.fala) { $f.fala } else { $f.legenda }
  $stream = Wait-WinRt ($synth.SynthesizeTextToStreamAsync($texto)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
  $n = [uint32]$stream.Size
  Wait-WinRt ($reader.LoadAsync($n)) ([uint32]) | Out-Null
  $bytes = New-Object byte[] $n
  $reader.ReadBytes($bytes)
  [IO.File]::WriteAllBytes((Join-Path $saida "$($f.id).wav"), $bytes)
  # Duração pelo cabeçalho WAV (bytes por segundo no offset 28; dados = tamanho - 44).
  $bps = [BitConverter]::ToUInt32($bytes, 28)
  $seg = [Math]::Round(($n - 44) / $bps, 2)
  $duracoes[$f.id] = $seg
  Write-Output ("{0,-16} {1,6:N1} s" -f $f.id, $seg)
}
$duracoes | ConvertTo-Json | Set-Content -Encoding UTF8 (Join-Path $saida 'duracoes.json')
$total = ($duracoes.Values | Measure-Object -Sum).Sum
Write-Output ("TOTAL {0:N0} s ({1:N1} min) · voz: Microsoft {2}" -f $total, ($total / 60), $Voz)
