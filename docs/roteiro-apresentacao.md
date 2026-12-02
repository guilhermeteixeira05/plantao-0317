# Roteiro do vídeo (até 10 minutos)

Equipe: Guilherme Pereira Teixeira · Gabriel Pereira · Henrique Araujo Soares · João Luiz da Silva

| Tempo | Bloco | O que mostrar / falar | Quem |
|---|---|---|---|
| 0:00–0:40 | Abertura | Logo PLANTÃO 03:17, frase "Você só precisa terminar seu turno. O problema é que os clientes não são normais." Apresentação dos 4 integrantes. | Todos (fala: Henrique) |
| 0:40–1:40 | **Problema** | Falta de jogos curtos, acessíveis, sem instalação, rejogáveis e compartilháveis para quem joga sozinho em pausas curtas. | Henrique Araujo Soares |
| 1:40–2:30 | **Público-alvo** | Personas (dizer que eram hipóteses + o que os testes com usuários confirmaram). | Henrique Araujo Soares |
| 2:30–3:10 | **Solução** | Jogo web de terror cômico num mercadinho brasileiro 24h; desafio diário; clima real. | Gabriel Pereira |
| 3:10–6:00 | **Demonstração de uma partida** | Menu → escolher cidade (clima real) → turno: caixa (troco), reposição, limpeza, um evento (apagão + religar a energia no quadro de luz), uma ameaça (geladeira/Friozinho), fechamento → resultado → compartilhar. Mostrar também uma derrota e a tela "Por que perdi?". | Gabriel Pereira |
| 6:00–7:00 | **Arquitetura** | Diagrama de `docs/arquitetura.md`: React (HTML acessível) × Phaser (mundo) × sistemas puros testáveis; eventos modulares; semente determinística. | João Luiz da Silva |
| 7:00–7:40 | **API** | Open-Meteo: geocodificação + clima atual; cache; modo offline identificado; diário não muda com o clima; atribuição CC BY 4.0. | João Luiz da Silva |
| 7:40–8:30 | **Heurísticas** | 3 ou 4 exemplos na tela: status (HUD), prevenção de erros (fechamento bloqueado), recuperação (Por que perdi?), controle (pausa/Esc). | Guilherme Pereira Teixeira |
| 8:30–9:20 | **Acessibilidade** | Jogar um minigame só no teclado; reduzir efeitos; alto contraste; texto grande; controles de toque. Resultados axe/Lighthouse/WAVE. | Guilherme Pereira Teixeira |
| 9:20–10:00 | **Resultados dos testes e próximos passos** | Testes automatizados e bugs corrigidos (João); resultados reais dos testes com usuários, SUS (Henrique); próximos passos (todos). | João Luiz da Silva + Henrique Araujo Soares |

Dicas de gravação: 1920×1080, som do jogo baixo durante a fala, legendas se possível, não mostrar dados pessoais na tela. Edição final: João Luiz da Silva (sugestão).
