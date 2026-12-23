# PRD — Buscar Clima

## 1. Visão geral do produto

O Buscar Clima é uma aplicação web que permite consultar as condições meteorológicas atuais de uma cidade pelo nome. O usuário informa a cidade e recebe um painel com a temperatura, a condição do tempo e os principais indicadores meteorológicos da localização consultada.

O produto será desenvolvido com Vite e TypeScript (Vanilla), utilizando HTML e CSS para a interface e a API Open-Meteo como fonte de dados.

### 1.1. Objetivos

- Permitir a consulta de cidades brasileiras e internacionais em uma única busca.
- Apresentar informações meteorológicas atuais em português, com identificação clara da localização e das unidades de medida.
- Oferecer uma experiência simples, responsiva e com feedback durante toda a consulta.
- Centralizar a comunicação com a Open-Meteo em um módulo independente da interface.

### 1.2. Escopo da primeira versão (MVP)

A aplicação terá uma única tela de consulta, um campo de busca por nome da cidade e um painel de condições atuais. Cada pesquisa retornará a primeira localização encontrada pela API de geocodificação.

Previsões para outros dias, geolocalização automática, mapas, favoritos, histórico de buscas, autenticação e persistência de dados ficam fora do escopo do MVP.

## 2. Fluxo de utilização

1. O usuário acessa a aplicação e encontra o campo de busca e uma mensagem de orientação no estado vazio inicial.
2. O usuário digita o nome de uma cidade e confirma a busca.
3. O sistema normaliza o texto informado, verifica se ele é válido e apresenta um indicador de carregamento.
4. O sistema consulta a API de geocodificação para obter a primeira localização correspondente ao nome pesquisado.
5. Com a latitude, a longitude e o fuso horário retornados, o sistema consulta a API de condições meteorológicas atuais.
6. Após validar os dados das duas respostas, o sistema encerra o carregamento e apresenta o painel completo da cidade encontrada.
7. Se a localização ou as informações meteorológicas estiverem indisponíveis, o sistema encerra o carregamento e apresenta o estado sem resultados, permitindo uma nova consulta.

Para o usuário, as duas requisições são percebidas como uma única operação de busca, com um único estado de carregamento.

## 3. Requisitos funcionais

| ID | Requisito | Comportamento esperado |
| --- | --- | --- |
| RF-01 | Buscar uma cidade | O campo de texto aceita o nome da cidade, incluindo espaços, acentos e caracteres de localidades internacionais. A busca pode ser confirmada com Enter ou pelo ícone de lupa integrado ao campo. |
| RF-02 | Validar a busca | Remover espaços nas extremidades do texto. Uma entrada vazia ou composta apenas por espaços deve ser rejeitada antes de iniciar a consulta. |
| RF-03 | Resolver a localização | Consultar a API de geocodificação com `count=1` e `language=pt`. Utilizar os dados da primeira localização retornada. |
| RF-04 | Buscar o clima | Consultar as condições atuais usando exatamente a latitude, a longitude e o fuso horário da localização encontrada. |
| RF-05 | Exibir a localização | Mostrar o nome retornado pela API, acompanhado do código do país, por exemplo, `Berlim, DE`. |
| RF-06 | Exibir o resumo | Mostrar temperatura atual, data local, período do dia e condição meteorológica no painel lateral. |
| RF-07 | Exibir os indicadores | Mostrar umidade relativa, sensação térmica, probabilidade de precipitação, velocidade e direção do vento na área principal. |
| RF-08 | Exibir o estado vazio | Antes da primeira consulta, orientar o usuário a pesquisar uma cidade sem apresentar valores meteorológicos fictícios. |
| RF-09 | Exibir carregamento | Manter um indicador de progresso visível desde o início da consulta de localização até a conclusão da consulta de clima. |
| RF-10 | Tratar indisponibilidade | Caso a cidade ou os dados obrigatórios de clima estejam indisponíveis, apresentar o estado sem resultados. O usuário deve conseguir buscar novamente. |
| RF-11 | Realizar novas buscas | O campo de busca permanece visível em todos os estados e permite novos envios após a conclusão da consulta em andamento. O novo resultado substitui o anterior. |
| RF-12 | Interpretar as condições meteorológicas | Traduzir o `weather_code` para uma descrição em português e utilizar `is_day` para representar o período do dia. |

## 4. Estados da interface

| Estado | Condição | Comportamento visual |
| --- | --- | --- |
| Inicial | Aplicação aberta, antes da primeira busca. | Campo de busca e estado vazio com uma orientação, como “Digite o nome de uma cidade para consultar o clima”. |
| Entrada inválida | Busca confirmada com o campo vazio ou somente espaços. | Informar “Digite o nome de uma cidade” junto ao campo, mantendo o estado do painel atual. |
| Carregando | Uma busca válida está em andamento. | Indicador de carregamento e mensagem “Buscando informações do clima…”. Ocultar resultados anteriores para evitar confusão entre cidades e impedir novos envios até a conclusão. |
| Sucesso | Localização e clima retornaram todos os dados obrigatórios válidos. | Exibir o painel completo, com resumo e indicadores da cidade encontrada. |
| Sem resultados | Uma das etapas retornou ausência de dados válidos ou falhou. | Exibir uma mensagem, como “Não foi possível encontrar informações do clima para esta cidade. Tente pesquisar novamente”. O campo de busca volta a permitir envio. |

O estado de carregamento termina tanto em caso de sucesso quanto em caso de falha. O nome digitado permanece no campo para facilitar uma nova tentativa.

## 5. Dados exibidos no painel

### 5.1. Painel lateral (sidebar)

| Informação | Origem | Exemplo de apresentação |
| --- | --- | --- |
| Temperatura atual | `current.temperature_2m` | 1,5 °C |
| Cidade e país | `name` e `country_code` da geocodificação | Berlim, DE |
| Data local | `current.time` no fuso horário da cidade | Terça-feira, 22 de dezembro |
| Período do dia | `current.is_day` | Noite |
| Condição meteorológica | `current.weather_code` | Neblina |

A temperatura atual será o elemento de maior destaque. A condição meteorológica deve aparecer acompanhada de um ícone representativo, com uma variação de dia ou noite quando apropriado. A data deve corresponder à data local da cidade consultada, usando o dia presente em `current.time`.

### 5.2. Área principal

| Informação | Origem | Exemplo de apresentação |
| --- | --- | --- |
| Umidade relativa | `current.relative_humidity_2m` | 96% |
| Sensação térmica | `current.apparent_temperature` | -1,3 °C |
| Probabilidade de precipitação | `current.precipitation_probability` | 0% |
| Velocidade do vento | `current.wind_speed_10m` | 5,3 km/h |
| Direção do vento | `current.wind_direction_10m` | Sudeste (152°) |

A velocidade e a direção estarão agrupadas em um único cartão de vento. A probabilidade de precipitação será expressa em porcentagem. Volumes de chuva e de precipitação total poderão chegar na resposta da API como dados opcionais, sem representação na interface.

### 5.3. Formatação dos dados

- Utilizar `pt-BR` para os textos, nomes de condições, datas e formatação numérica.
- Utilizar as unidades retornadas em `current_units` para os valores exibidos. As unidades da consulta serão °C, %, km/h e graus (°).
- Exibir temperaturas e velocidade do vento com até uma casa decimal. Exibir porcentagens sem casas decimais e direção do vento em graus inteiros.
- Preservar temperaturas negativas e valores iguais a zero, que são condições meteorológicas válidas.
- Converter `is_day` em “Dia” (1) ou “Noite” (0).
- Converter a direção do vento em um dos oito pontos cardeais e colaterais, preservando o valor em graus. Normalizar `360°` para `0°` ao determinar a direção, sendo 0° = N, 45° = NE, 90° = L, 135° = SE, 180° = S, 225° = SO, 270° = O e 315° = NO. Selecionar o setor de 45° mais próximo do ângulo retornado.
- Utilizar a data contida em `current.time`, que já é fornecida no fuso horário solicitado. Ao formatá-la, preservar o dia da cidade e evitar interpretá-la como um horário do navegador.

## 6. Requisitos técnicos

### 6.1. Stack e ambiente

| Tecnologia | Responsabilidade |
| --- | --- |
| Vite | Servidor de desenvolvimento e geração do build de produção. |
| TypeScript | Tipos de dados, lógica de negócio, requisições e manipulação do DOM. |
| HTML5 | Estrutura semântica da página e do formulário de busca. |
| CSS3 | Estilização, estados interativos e layout responsivo. |
| Fetch API | Requisições HTTP assíncronas à Open-Meteo. |
| Open-Meteo | Geocodificação e condições meteorológicas atuais. |

O projeto já possui uma estrutura inicial Vanilla TypeScript do Vite. A implementação deve aproveitar essa base e os scripts existentes em `package.json`. O MVP será executado no navegador e não requer um servidor de aplicação, banco de dados ou framework de interface.

### 6.2. Organização sugerida dos arquivos

```text
5-buscar-clima/
├── index.html
├── package.json
├── tsconfig.json
├── public/
├── src/
│   ├── main.ts
│   ├── style.css
│   ├── services/
│   │   └── openMeteo.ts
│   └── utils/
│       ├── weatherCode.ts
│       └── formatters.ts
└── .docs/
    ├── brain-dump.md
    └── prd.md
```

- `main.ts` — inicialização, eventos do formulário, coordenação da busca e atualização dos estados da interface.
- `style.css` — identidade visual, componentes, responsividade e estados interativos.
- `services/openMeteo.ts` — tipos relacionados à API, construção das URLs, requisições, validação dos parâmetros e das respostas, tratamento das falhas e retorno dos dados ao restante da aplicação.
- `utils/weatherCode.ts` — tabela de interpretação dos códigos meteorológicos e associação aos elementos visuais.
- `utils/formatters.ts` — formatação dos valores, datas e direções do vento.

### 6.3. Contrato do módulo Open-Meteo

O acesso aos endpoints deverá ocorrer exclusivamente por meio das funções do módulo `services/openMeteo.ts`. A interface interage com essas funções para obter os dados e atualizar o estado da aplicação.

Assinaturas sugeridas em TypeScript:

```ts
type Location = {
  name: string
  latitude: number
  longitude: number
  timezone: string
  country_code: string
}

type WeatherValues = {
  time: string
  temperature_2m: number
  relative_humidity_2m: number
  apparent_temperature: number
  is_day: 0 | 1
  precipitation_probability: number
  wind_speed_10m: number
  wind_direction_10m: number
  weather_code: number
}

type WeatherUnits = Record<keyof WeatherValues, string>

type CurrentWeather = {
  current: WeatherValues
  current_units: WeatherUnits
}

// Busca a primeira localização válida para uma cidade.
declare function searchLocation(city: string): Promise<Location | null>

// Consulta as condições atuais para a localização retornada.
declare function getCurrentWeather(
  latitude: number,
  longitude: number,
  timezone: string00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
): Promise<CurrentWeather | null>
```

As assinaturas definem os dados necessários à interface. Campos adicionais da resposta podem ser ignorados. Os retornos `null` representam a indisponibilidade dos dados necessários ao fluxo de busca.

### 6.4. Endpoint de geocodificação

Método HTTP `GET`.

```text
https://geocoding-api.open-meteo.com/v1/search?name={cidade}&count=1&language=pt&format=json
```

| Parâmetro | Valor |
| --- | --- |
| `name` | Nome informado pelo usuário após a remoção de espaços nas extremidades. |
| `count` | `1`, para retornar a primeira localização correspondente. |
| `language` | `pt`, para solicitar os nomes em português quando disponíveis. |
| `format` | `json`. |

O módulo deve ler o primeiro item do array `results` e validar os seguintes campos antes de prosseguir.

| Campo | Tipo | Utilização |
| --- | --- | --- |
| `name` | `string` | Nome da cidade exibido no painel. |
| `latitude` | `number` | Coordenada da consulta de clima. |
| `longitude` | `number` | Coordenada da consulta de clima. |
| `timezone` | `string` | Fuso horário da cidade para obter as condições atuais no horário local. |
| `country_code` | `string` | Código ISO de duas letras do país. |

Se o array `results` estiver ausente ou vazio, ou o primeiro item estiver incompleto, a função retorna `null` e a requisição de clima não é iniciada. As coordenadas são geográficas, expressas em graus decimais. [Documentação da API de geocodificação](https://open-meteo.com/en/docs/geocoding-api).

### 6.5. Endpoint de condições meteorológicas atuais

Método HTTP `GET`.

```text
https://api.open-meteo.com/v1/forecast?latitude={latitude}&longitude={longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,precipitation_probability,wind_speed_10m,wind_direction_10m,weather_code&timezone={timezone}
```

| Parâmetro | Valor |
| --- | --- |
| `latitude` | Latitude retornada pela geocodificação. |
| `longitude` | Longitude retornada pela geocodificação. |
| `timezone` | Fuso horário retornado pela geocodificação. |
| `current` | Lista de variáveis de condições meteorológicas atuais. |

A resposta contém `current`, com os valores meteorológicos, e `current_units`, com as respectivas unidades. As duas estruturas devem estar presentes. A Open-Meteo fornece as condições atuais com base nos dados de seus modelos meteorológicos. [Documentação da API de previsão](https://open-meteo.com/en/docs).

#### Propriedades obrigatórias

| Propriedade de `current` | Tipo | Unidade ou interpretação |
| --- | --- | --- |
| `time` | `string` | Data e hora local em ISO 8601. |
| `temperature_2m` | `number` | °C. |
| `relative_humidity_2m` | `number` | %. |
| `apparent_temperature` | `number` | °C. |
| `is_day` | `0` ou `1` | Noite ou dia. |
| `precipitation_probability` | `number` | %. |
| `wind_speed_10m` | `number` | km/h. |
| `wind_direction_10m` | `number` | °. |
| `weather_code` | `number` | Código meteorológico WMO. |

As chaves correspondentes em `current_units` devem existir. A unidade de `is_day` pode ser uma string vazia, como no exemplo da API.

Os campos `precipitation` (volume de precipitação total) e `rain` (volume de chuva) constam na consulta original e são opcionais. Sua ausência não invalida uma resposta meteorológica completa para o MVP.

### 6.6. Validação e tratamento de falhas

- Construir as URLs usando `URL` e `URLSearchParams`, garantindo a codificação correta dos nomes pesquisados e do fuso horário.
- Validar os parâmetros recebidos pelas funções antes de fazer uma requisição. O nome e o fuso horário devem ser strings não vazias. As coordenadas devem ser números finitos dentro dos intervalos geográficos válidos (latitude entre -90 e 90, longitude entre -180 e 180).
- Verificar o status HTTP (`response.ok`) antes de interpretar o JSON e tratar respostas de erro retornadas pela API.
- Validar o conteúdo em tempo de execução, considerando que os tipos do TypeScript não garantem a estrutura real das respostas externas.
- Considerar ausentes ou inválidos os valores obrigatórios `null`, `undefined`, os números não finitos e os valores de tipos incompatíveis. Aceitar valores numéricos iguais a zero, incluindo coordenadas, velocidade, probabilidade, código meteorológico e `is_day`.
- Validar que os percentuais estejam entre 0 e 100, a velocidade do vento seja não negativa, a direção esteja entre 0° e 360°, `is_day` seja 0 ou 1, `weather_code` seja um inteiro e `time` contenha uma data local válida.
- Em caso de falha de rede, resposta inválida, JSON malformado ou dados obrigatórios ausentes, retornar `null` à aplicação. Limitar o tempo de espera das requisições para sempre permitir uma nova tentativa em caso de indisponibilidade prolongada.
- Realizar as duas chamadas sequencialmente, sem buscar o clima antes de validar a localização. Impedir envios duplicados durante o carregamento.
- Garantir que o estado de carregamento seja encerrado em todos os caminhos de execução, exibindo o sucesso ou o estado sem resultados correspondente.

### 6.7. Interpretação do código meteorológico (WMO)

A aplicação deverá possuir um mapeamento local com os códigos recebidos da Open-Meteo e suas respectivas descrições em português.

| `weather_code` | Descrição exibida | Ícone ou representação |
| --- | --- | --- |
| 0 | Céu limpo | Sol ou lua |
| 1 | Predominantemente limpo | Sol ou lua com poucas nuvens |
| 2 | Parcialmente nublado | Sol ou lua entre nuvens |
| 3 | Céu encoberto | Nuvens |
| 45 | Neblina | Névoa |
| 48 | Neblina com formação de geada | Névoa com gelo |
| 51 | Chuvisco leve | Nuvem com chuvisco |
| 53 | Chuvisco moderado | Nuvem com chuvisco |
| 55 | Chuvisco intenso | Nuvem com chuvisco |
| 56 | Chuvisco congelante leve | Chuvisco com gelo |
| 57 | Chuvisco congelante intenso | Chuvisco com gelo |
| 61 | Chuva leve | Nuvem com chuva |
| 63 | Chuva moderada | Nuvem com chuva |
| 65 | Chuva forte | Nuvem com chuva intensa |
| 66 | Chuva congelante leve | Chuva com gelo |
| 67 | Chuva congelante forte | Chuva com gelo |
| 71 | Neve leve | Nuvem com flocos |
| 73 | Neve moderada | Nuvem com flocos |
| 75 | Neve intensa | Nuvem com flocos densos |
| 77 | Grãos de neve | Flocos de neve |
| 80 | Pancadas de chuva leves | Nuvem com chuva |
| 81 | Pancadas de chuva moderadas | Nuvem com chuva |
| 82 | Pancadas de chuva violentas | Nuvem com chuva intensa |
| 85 | Pancadas de neve leves | Nuvem com flocos |
| 86 | Pancadas de neve fortes | Nuvem com flocos densos |
| 95 | Tempestade | Nuvem com raio |
| 96 | Tempestade com granizo leve | Raio e granizo |
| 97 | Tempestade forte | Nuvem com raios |
| 99 | Tempestade com granizo forte | Raios e granizo |

Um código numérico válido que ainda não esteja mapeado deve apresentar a descrição “Condição desconhecida” e um ícone genérico. O período do dia orienta a escolha entre as variações de sol e lua. [Códigos meteorológicos da Open-Meteo](https://open-meteo.com/en/docs).

## 7. Requisitos de sistema e não funcionais

| ID | Requisito | Critério |
| --- | --- | --- |
| RNF-01 | Compatibilidade | Funcionar em navegadores modernos para desktop e dispositivos móveis, com suporte a JavaScript e Fetch API. |
| RNF-02 | Responsividade | Manter todos os campos e controles legíveis em telas a partir de 320 px de largura, sem rolagem horizontal. |
| RNF-03 | Acessibilidade | Busca identificada por um rótulo acessível, navegação por teclado, foco visível, contraste adequado, indicadores de carregamento anunciáveis e textos junto aos ícones que comunicam informações. |
| RNF-04 | Desempenho | Carregar a tela local sem aguardar chamadas externas. Cada pesquisa deve gerar no máximo duas requisições necessárias e evitar chamadas enquanto o usuário digita. |
| RNF-05 | Robustez | Tratar indisponibilidades da API sem erros de execução na interface, sem resultados parciais e sem carregamento indefinido. |
| RNF-06 | Segurança | Renderizar os textos do usuário e da API de forma segura no DOM, usando `textContent` ou escapando valores antes de inseri-los em HTML. |
| RNF-07 | Manutenibilidade | Tipar os dados, manter o módulo da API independente e reutilizar as funções de formatação e interpretação dos códigos meteorológicos. |
| RNF-08 | Atribuição dos dados | Incluir créditos à Open-Meteo, com link para o provedor e sua licença, próximo aos dados meteorológicos; creditar GeoNames como origem dos dados de localização. [Licença da Open-Meteo](https://open-meteo.com/en/license). |

O MVP utiliza os endpoints públicos apresentados, destinados ao uso não comercial e sem necessidade de autenticação. [Planos de acesso da Open-Meteo](https://open-meteo.com/en/pricing).

## 8. Design e experiência do usuário

### 8.1. Direção visual

- Fundo escuro sólido ocupando toda a janela do navegador, com a interface centralizada horizontalmente.
- Área superior composta exclusivamente pelo campo de busca, posicionada diretamente sobre o fundo escuro, sem uma faixa ou cabeçalho com fundo próprio.
- Painel de resultados único com fundo branco, cantos arredondados, largura máxima de 800 px e espaçamento interno confortável. As duas áreas de conteúdo devem estar dentro desse mesmo painel.
- Visual minimalista, com hierarquia estabelecida pelo tamanho da temperatura, pelo peso tipográfico dos indicadores e pelo espaçamento entre os elementos.
- Utilizar ícones coerentes de busca, clima, umidade, sensação térmica, precipitação, vento e período do dia. A representação visual sempre acompanha texto ou valor identificável.

### 8.2. Referências de estilo

Os seguintes valores são referências para orientar a implementação da identidade visual.

| Elemento | Referência |
| --- | --- |
| Fundo da página | Azul muito escuro ou grafite, como `#111827`. |
| Fundo do painel | Branco, `#FFFFFF`. |
| Texto principal | Cinza-escuro, como `#111827`. |
| Texto secundário | Cinza, como `#4B5563`. |
| Fundo dos cartões dos indicadores | Cinza muito claro, como `#F3F4F6`. |
| Cor de destaque e foco | Azul, como `#2563EB`. |
| Tipografia | Família sem serifa, adequada a números e textos de leitura rápida, como Inter ou a fonte de sistema. |
| Cantos do painel | Aproximadamente 20 px de raio. |
| Espaçamento | De 16 a 24 px entre áreas e cartões, com ajustes em telas estreitas. |

### 8.3. Área de busca

- Campo de texto centralizado, com largura fluida e um limite visual proporcional ao painel.
- Placeholder sugerido “Digite o nome da cidade”.
- Lupa acionável no interior do campo, alinhada à direita, com nome acessível “Buscar cidade”. O formulário também permite o envio pela tecla Enter.
- Altura confortável para interação por toque (pelo menos 44 px).
- Estados de foco, carregamento e entrada inválida claramente perceptíveis. Durante a consulta, o envio de novas buscas permanece desabilitado.

### 8.4. Painel de resultados

Em telas com largura suficiente, o painel será dividido em duas colunas.

- **Sidebar à esquerda** — resumo vertical, com ícone meteorológico, temperatura em destaque (referência de 48 a 56 px), condição do tempo, cidade com código do país, data local e indicador de dia ou noite.
- **Área principal à direita** — grade de indicadores em duas colunas e duas linhas, com cartões de umidade relativa, sensação térmica, probabilidade de precipitação e vento. Cada cartão contém um rótulo, um ícone e o respectivo valor. O cartão de vento também contém a direção.

O resumo e a área principal devem receber espaçamento suficiente para manter suas respectivas hierarquias, podendo ser separados visualmente por uma linha discreta. Os créditos das fontes ficam próximos aos dados ao final do painel, em tipografia legível de tamanho secundário.

#### Esboço da disposição em desktop

```text
                  [ Digite o nome da cidade       🔍 ]

        ╭──────────────────── painel branco ────────────────────╮
        │                                                        │
        │  Ícone do clima       │  Umidade       Sensação térmica │
        │  1,5 °C               │  96%           -1,3 °C          │
        │  Neblina              │                                │
        │  Berlim, DE           │  Precipitação  Vento            │
        │  22 de dezembro       │  0%            5,3 km/h         │
        │  🌙 Noite             │                Sudeste (152°)   │
        │                                                        │
        │  Dados de Open-Meteo e GeoNames                         │
        ╰────────────────────────────────────────────────────────╯
                           largura máxima: 800 px
```

### 8.5. Responsividade

- Considerar desktop e tablets em orientação horizontal quando o espaço comportar as duas áreas lado a lado. A sidebar deve ocupar aproximadamente um terço do espaço disponível.
- Em telas menores, posicionar o resumo acima dos indicadores, preservando o mesmo painel branco.
- Manter duas colunas de cartões enquanto os valores couberem confortavelmente e reorganizar em uma coluna nas menores larguras.
- Manter margens laterais externas consistentes e largura fluida do campo de busca. Permitir que nomes de cidades muito longos e textos se ajustem à largura disponível.
- Preservar a prioridade da temperatura, os tamanhos legíveis, o espaçamento para interação por toque e a ordem lógica de navegação.

### 8.6. Estados vazio, de carregamento e sem resultados

Os três estados devem aparecer na área destinada ao painel, com fundo branco, cantos arredondados e a mesma largura máxima do painel de resultados. O conteúdo poderá ter altura reduzida e ficará centralizado.

- **Vazio inicial** — ícone representativo de clima ou busca e uma mensagem curta de orientação, estimulando a primeira consulta.
- **Carregando** — indicador visual de progresso acompanhado de uma mensagem objetiva. O indicador permanece visível durante as duas requisições.
- **Sem resultados** — ícone discreto e uma mensagem que informe a indisponibilidade dos dados e convide a realizar uma nova busca.

## 9. Critérios de aceitação do MVP

| Cenário | Resultado esperado |
| --- | --- |
| Acessar a aplicação pela primeira vez | O campo de busca e a orientação inicial são exibidos. Nenhuma requisição de clima é disparada. |
| Buscar `Berlim` | As requisições de localização e clima ocorrem em sequência. O painel mostra a cidade, o país e todos os indicadores com dados reais. |
| Buscar `São Paulo` ou um nome com acentos e espaços | O nome é enviado corretamente à geocodificação e o resultado é exibido quando válido. |
| Buscar uma entrada vazia ou com apenas espaços | A entrada recebe o feedback de validação e nenhuma requisição é realizada. |
| Geocodificação sem resultados ou sem algum campo obrigatório | Apenas a primeira etapa é executada. O estado sem resultados é exibido e é possível tentar novamente. |
| Geocodificação válida, clima indisponível ou incompleto | O carregamento é encerrado e a interface exibe o estado sem resultados, permitindo outra busca. |
| Clima válido sem `rain` ou `precipitation` | O painel é exibido normalmente, pois esses campos são opcionais. |
| Valores iguais a zero e temperaturas negativas | Os números são aceitos e exibidos com suas unidades, incluindo `0%`, `0 km/h`, `0°` e temperaturas abaixo de zero. |
| `is_day` igual a 0 ou 1 | A interface identifica corretamente Noite ou Dia e utiliza a representação meteorológica correspondente. |
| Cidade em fuso horário diferente do navegador | A data e o período do dia correspondem aos dados locais da cidade consultada. |
| Requisição lenta ou tentativa de envio duplicado | O carregamento permanece visível e somente uma busca é executada por vez. |
| Falha de rede ou resposta inválida | O carregamento é encerrado, o estado sem resultados é apresentado e o formulário permite nova tentativa. |
| Nova busca após um resultado válido | Os dados antigos são ocultados no carregamento e o painel final corresponde somente à nova consulta. |
| Uso em desktop e celular | O painel tem no máximo 800 px, adapta as colunas ao espaço disponível e não apresenta rolagem horizontal. |
| Operação por teclado | O usuário consegue focar o campo e o acionador, enviar com Enter e receber feedback acessível sobre a operação. |

### 9.1. Verificação técnica

Utilizar os scripts existentes para iniciar a aplicação e verificar a compilação do TypeScript e do build de produção.

```bash
npm run dev
npm run build
npm run preview
```

Validar os cenários da tabela, incluindo respostas bem-sucedidas, dados incompletos e falhas nas duas chamadas da API.

## 10. Referências

- [Brain dump do projeto](./brain-dump.md).
- [Documentação oficial da API de geocodificação da Open-Meteo](https://open-meteo.com/en/docs/geocoding-api).
- [Documentação oficial da API meteorológica da Open-Meteo](https://open-meteo.com/en/docs).
- [Licença de utilização dos dados da Open-Meteo](https://open-meteo.com/en/license).
