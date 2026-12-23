# Projeto: buscar-clima

Esse projeto vai pegar a cidade e baseado nisso vai consultar o clima dessa regiao, exibindo as principais informações de clima, temperatura, humidade e etc.

### Aspectos técnicos

O projeto vai ser feito em vite + vanilla + typescript

### informacoes da api que sera usada no proejto

Ele vaiusar a API OpenMeteo, com os seguintes endpoints:

#### Para pegar a latitude e longitude e timezone, baseando no nome da cidade:

https://geocoding-api.open-meteo.com/v1/search?name={nome da cidade}&count=1&language=pt&format=json

nome da cidade = O nome da cidade que o usuario digitou

exemplo de resposta:

{
"results": [
{
"id": 2950159,
"name": "Berlim",
"latitude": 52.52437,
"longitude": 13.41053,
"elevation": 74,
"feature_code": "PPLC",
"country_code": "DE",
"admin1_id": 2950157,
"admin3_id": 6547383,
"admin4_id": 6547539,
"timezone": "Europe/Berlin",
"population": 3426354,
"postcodes": [
"10967",
"13347"
],
"country_id": 2921044,
"country": "Alemanha",
"admin1": "Berlim",
"admin3": "Berlin, Stadt",
"admin4": "Berlin"
}
],
"generationtime_ms": 0.10998
}

Informações que Precisamos:

name, latitude,longitude,tomezone, country_code

#### Para pegar as informacoes de clima:

https://api.open-meteo.com/v1/forecast?latitude={latitude}&longitude={longitude}.41&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,precipitation_probability,wind_speed_10m,wind_direction_10m,weather_code&timezone={timezone}

latitude = latitude
longitude = longitude
timezone = timezone

Exemplo de resposta:

{
"latitude": 52.528915,
"longitude": 13.423877,
"generationtime_ms": 0.378608703613281,
"utc_offset_seconds": 3600,
"timezone": "Europe/Berlin",
"timezone_abbreviation": "GMT+1",
"elevation": 46,
"current_units": {
"time": "iso8601",
"interval": "seconds",
"temperature_2m": "°C",
"relative_humidity_2m": "%",
"apparent_temperature": "°C",
"is_day": "",
"precipitation": "mm",
"rain": "mm",
"precipitation_probability": "%",
"wind_speed_10m": "km/h",
"wind_direction_10m": "°",
"weather_code": "wmo code"
},
"current": {
"time": "2026-12-22T20:15",
"interval": 900,
"temperature_2m": 1.5,
"relative_humidity_2m": 96,
"apparent_temperature": -1.3,
"is_day": 0,
"precipitation": 0,
"rain": 0,
"precipitation_probability": 0,
"wind_speed_10m": 5.3,
"wind_direction_10m": 152,
"weather_code": 45
}
}
informacoes que precisamos:

Na resposta eu tenho 2 itens:
-current_units tem as unidades de medida das propriedades
-current tem os valores das prorpiedades

prorpiedades obrigatorias:
temperature_2m
relative_humidity_2m
apparent_temperatur
is_day
precipitation_probability
rain
wind_speed_10m
wind_direction_10m
weather_code

#### Informação importante:

Teremos um arquivo com as funções do OpenMeteo, para que o projeto não faça requisição diretra a API mas sim use funções desse arquivo.

Fluxo de pesquisa para receber o nome da cidade e égar as informações de clima:

- O ususario digita o nome da cidade
- o Projeto pega o nome e usa o openMeteo para pegar a altitude, longitude e timezone dessa cidade.
- AO pegar altitude e timezone , o projeto usa essas informações para fazer a requisição e pegar as informações do clima dessa localização
- Caso não ache as informações da cidade, se comportar como se não tivesse achado nada.
  -Case ache as informacoes da cidade mas não as de clima, se comportar como não tivesse achado nada.

A busca envolve as duas requisições(buscar latitude/longitude/timezone + buscar clima), mas para o usuario é uma só,com loading

As fuções do OpenMeteo devem verificar se os parametros vieram, caso contrario, age como se não tivesse vindo

### Aspectos visuais (desing e UX)

Tem que ter empty state
Teremos uma área superior centralizada que tem apenas o campo da busca da cidade
o projeto tera um sidebar na esquerda com as seguntes informações:
-Temperatura,
-nome da cidade codigo do pais,
-DIa atual
-se é dia/noite

-Weather Code:
Code Description
0 Clear sky
1 Mainly clear
2 Partly cloudy
3 Overcast
45 Fog
48 Depositing rime fog
51 Light drizzle
53 Moderate drizzle
55 Dense drizzle
56 Light freezing drizzle
57 Dense freezing drizzle
61 Slight rain
63 Moderate rain
65 Heavy rain
66 Light freezing rain
67 Heavy freezing rain
71 Slight snowfall
73 Moderate snowfall
75 Heavy snowfall
77 Snow grains
80 Slight rain showers
81 Moderate rain showers
82 Violent rain showers
85 Slight snow showers
86 Heavy snow showers
95 Thunderstorm
96 Thunderstorm with slight hail _
97 Heavy thunderstorm
99 Thunderstorm with heavy hail _

- Na área principal:
  -umidade relativa
  -temepratura aparente
- probabilidade de precipitação
- valocde e direção do vento

desing geral:

- o projeto te´ra um fundo escuro
- a parte superior nao tera backgraoud, mas tanto sidebar quanto a area principal ficarao dentro de uma div com borda arredondada, background branco, centralizado e largura max de 800px
-
