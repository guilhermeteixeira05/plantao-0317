# Teste em celulares virtuais — Gabriel Pereira

> Teste feito em **celulares virtuais** (emulação de aparelho do Playwright: tela, toque, densidade de pixels e identificação do navegador do aparelho), no **site publicado**. É um teste real e reproduzível, mas **não substitui** o teste em um aparelho físico.

- **Data:** 02/12/2026
- **Site:** https://guilhermeteixeira05.github.io/plantao-0317/
- **Como repetir:** `node scripts/celular-virtual.mjs`

## Aparelhos

| Aparelho virtual | Motor do navegador | Tela em pé | Tela deitado |
|---|---|---|---|
| iPhone 13 | WebKit (o mesmo do Safari) | 390×664 | 750×342 |
| Pixel 7 | Chrome | 412×839 | 863×360 |

## O que foi verificado

| Verificação | iPhone 13 em pé | iPhone 13 deitado | Pixel 7 em pé | Pixel 7 deitado |
|---|---|---|---|---|
| Menu sem rolagem lateral | ✅ | ✅ | ✅ | ✅ |
| Controles de toque aparecem (joystick + botão E) | ✅ | ✅ | ✅ | ✅ |
| Joystick move o personagem (saiu da Área de Funcionários) | ✅ | ✅ | ✅ | ✅ |
| Controles não cobrem o HUD | ✅ | ✅ | ✅ | ✅ |
| Pausa abre pelo toque | ✅ | ✅ | ✅ | ✅ |
| Nenhum erro no console | ✅ | ✅ | ✅ | ✅ |

**Resultado: 24 de 24 verificações aprovadas.** Detalhes: [`evidencias/celular-virtual/resultado.json`](evidencias/celular-virtual/resultado.json).

## Capturas

| Tela | iPhone 13 | Pixel 7 |
|---|---|---|
| Menu | [iphone13-1-menu.png](evidencias/celular-virtual/iphone13-1-menu.png) | [pixel7-1-menu.png](evidencias/celular-virtual/pixel7-1-menu.png) |
| Partida (em pé) | [iphone13-2-partida-em-pe.png](evidencias/celular-virtual/iphone13-2-partida-em-pe.png) | [pixel7-2-partida-em-pe.png](evidencias/celular-virtual/pixel7-2-partida-em-pe.png) |
| Partida (deitado) | [iphone13-2-partida-deitado.png](evidencias/celular-virtual/iphone13-2-partida-deitado.png) | [pixel7-2-partida-deitado.png](evidencias/celular-virtual/pixel7-2-partida-deitado.png) |
| Pausa | [iphone13-3-pausa.png](evidencias/celular-virtual/iphone13-3-pausa.png) | [pixel7-3-pausa.png](evidencias/celular-virtual/pixel7-3-pausa.png) |

![Partida no iPhone 13 virtual](evidencias/celular-virtual/iphone13-2-partida-em-pe.png)

## Observações
- Nenhum problema encontrado nesta rodada.
- O WebKit do Playwright falhou ao abrir em uma tentativa e abriu na seguinte; o roteiro usa o Chrome com a mesma emulação caso isso volte a acontecer (e avisa no resultado).
- **Celular físico:** um participante do teste com usuários (P2) jogou num celular de verdade, com o Edge ([registro](testes-usuarios/guilherme.md)). Não houve print nem medição de desempenho; som e desempenho real não foram avaliados de forma sistemática.
