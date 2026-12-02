# Documentação da API — Open-Meteo

Código: [`src/services/weatherService.ts`](../src/services/weatherService.ts) · Interface: [`src/features/weather/WeatherPanel.tsx`](../src/features/weather/WeatherPanel.tsx) · Hook: [`src/hooks/useWeather.ts`](../src/hooks/useWeather.ts)

## 1. Por que Open-Meteo
API REST pública e real, sem chave, gratuita para uso não comercial, com geocodificação. Dados sob **CC BY 4.0** (https://open-meteo.com/en/licence, acesso em 30/11/2026). Limite gratuito: < 10.000 chamadas/dia, 5.000/h, 600/min (https://open-meteo.com/en/terms).

## 2. Endpoints consumidos

### 2.1 Geocodificação — localizar a cidade
```
GET https://geocoding-api.open-meteo.com/v1/search?name={cidade}&count=6&language=pt&format=json
```
Resposta usada: `results[].{id, name, latitude, longitude, country, admin1}`.

### 2.2 Previsão — condições atuais
```
GET https://api.open-meteo.com/v1/forecast
    ?latitude={lat}&longitude={lon}
    &current=temperature_2m,precipitation,rain,weather_code,wind_speed_10m
    &timezone=auto
```
Resposta usada: `current.{temperature_2m, precipitation, weather_code, wind_speed_10m}`.

Exemplo real obtido nos testes (30/11/2026, 21:35): **Recife, Brasil — garoa, 27,6 °C, 0,03 mm, vento 12 km/h**.

## 3. Mapeamento do código WMO → condição do jogo

| Código WMO | Condição |
|---|---|
| 0 | céu limpo |
| 1–3 | nublado |
| 45, 48 | neblina |
| 51–57 | garoa |
| 61–67, 80–82 | chuva |
| 71–77, 85, 86 | neve |
| 95–99 | tempestade |

## 4. Uso no jogo (sem apresentar previsão como garantia)

| Clima real | Efeito na partida livre |
|---|---|
| Chuva/garoa/tempestade | 1 poça extra na entrada; evento "Chuva forte na entrada" mais provável; chuva visível na calçada e som de chuva |
| Tempestade | Apagão e piscadas **mais prováveis** (texto avisa que não é garantia); relâmpagos (desligáveis) |
| Calor (≥ 28 °C) | "Geladeira abriu sozinha" mais provável |
| Neblina | Névoa na rua (só visual) |

- **Desafio diário:** o clima é **só ambientação**. A agenda de eventos é igual para todos (teste automatizado garante).
- **Semente compartilhada:** a influência do clima vai no link (`&clima=rain&calor=1`) — o amigo joga o mesmo turno, e a interface diz que é "o clima do turno do amigo", não dado ao vivo.

## 5. Estados da interface

| Estado | O que o jogador vê |
|---|---|
| Sem cidade | "Modo offline: clima fictício neutro, que **não** representa dados reais" |
| Carregando | "⏳ Consultando a Open-Meteo…" (`aria-busy`) |
| Sucesso | cidade, condição, temperatura, chuva, vento, hora da consulta, "dados reais consultados agora" |
| Cache (< 30 min) | mesmos dados + "dados reais do cache" |
| Falha com cache antigo | aviso do erro + "Mostrando o último dado salvo" |
| Falha sem cache | aviso do erro + clima fictício identificado; "O jogo continua funcionando normalmente" |
| Desativado | opção "Jogar sem clima real" |

## 6. Tratamento de falhas e cache
- Tempo limite de 8 s (`AbortController`); `navigator.onLine === false` → erro "offline" imediato.
- Erros tipados: `offline`, `timeout`, `http`, `parse`, `notFound`.
- Cache em LocalStorage por coordenadas, válido por 30 min (reduz chamadas e funciona sem rede).

## 7. Atribuição e privacidade
- "Weather data by Open-Meteo.com" com link aparece junto do dado: menu (chip de clima), tela de clima, HUD e resultado; licença CC BY 4.0 linkada na tela de clima.
- Só são enviados o nome digitado e as coordenadas da cidade escolhida. Não usamos geolocalização do aparelho.

## 8. Testes
`src/tests/services.test.ts`: montagem das URLs, normalização da geocodificação, conversão para contexto do jogo, erros HTTP/parse/rede, uso do cache sem nova chamada, fallback para cache antigo e para modo offline.
