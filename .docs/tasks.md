# Tarefas de implementação — Buscar Clima

O [PRD do Buscar Clima](./prd.md) é a fonte de referência para os requisitos, contratos da API, regras de negócio e especificações visuais. Os números de seção e os IDs de requisitos citados abaixo correspondem a esse documento.

## Instruções para execução

- Executar uma tarefa por vez, seguindo a ordem numérica. Cada tarefa pressupõe que as anteriores estejam concluídas.
- Ler as seções do PRD indicadas na tarefa e revisar a implementação existente antes de começar.
- Implementar o escopo da tarefa e verificar todos os seus critérios de aprovação. Aproveitar os scripts existentes e executar `npm run build` ao concluir cada etapa.
- Usar respostas simuladas da API para verificar cenários de sucesso, dados inválidos e falhas de forma reproduzível, complementando com consultas reais na validação final.
- Atualizar a caixa da tarefa de `[ ]` para `[x]` somente quando todos os critérios de aprovação forem atendidos. Caso contrário, manter a tarefa pendente e informar o que falta.

## Etapa 1 — Base da aplicação

- [x] **T01 — Preparar a aplicação e a tela inicial**

  **Referências no PRD** — §§ 1.2, 4 (Inicial), 6.1, 6.2, 8.3 e 8.6. RF-08, RNF-04.

  Substituir a interface demonstrativa do Vite pela estrutura básica do Buscar Clima. Preparar o HTML semântico, o formulário com campo de texto e botão de lupa e o espaço para os estados do painel. Configurar o idioma da página como `pt-BR` e o título do produto.

  **Critérios de aprovação**

  - A aplicação abre com `npm run dev`, exibe o formulário e a orientação do estado inicial especificado no PRD.
  - Os elementos demonstrativos do template Vite foram removidos da interface.
  - O campo e o botão possuem identificação acessível. Nenhum dado meteorológico fictício é exibido e nenhuma requisição à Open-Meteo ocorre na abertura da página.

## Etapa 2 — Serviços e tratamento dos dados

- [x] **T02 — Implementar o serviço de geocodificação**

  **Referências no PRD** — §§ 6.3, 6.4 e 6.6. RF-02, RF-03, RNF-05, RNF-07.

  Criar `src/services/openMeteo.ts`, com o tipo `Location` e a função `searchLocation`. Implementar a normalização da entrada, construção da URL, requisição com Fetch API, validação da resposta e tratamento de falhas, incluindo um limite de tempo de espera que possa ser reutilizado na próxima tarefa.

  **Critérios de aprovação**

  - Uma chamada com `  São Paulo  ` envia o nome normalizado e corretamente codificado, com os parâmetros definidos no § 6.4, e retorna os dados do primeiro item quando válido.
  - Uma resposta com vários itens utiliza apenas o primeiro. Se ele for incompleto ou inválido, ou se `results` estiver ausente ou vazio, o retorno é `null`.
  - Entradas vazias, compostas por espaços ou de tipo incompatível retornam `null` sem requisição. Coordenadas iguais a zero são aceitas, e coordenadas inválidas são rejeitadas.
  - Erros HTTP, erros da API, JSON malformado, falhas de rede e requisições que excedam o limite de tempo retornam `null` sem rejeições não tratadas.

- [x] **T03 — Implementar a consulta e a validação do clima atual**

  **Referências no PRD** — §§ 6.3, 6.5 e 6.6. RF-04, RNF-05, RNF-07.

  Completar `src/services/openMeteo.ts` com os tipos de dados meteorológicos e a função `getCurrentWeather`. Reutilizar o tratamento de requisições da tarefa anterior e validar os parâmetros e todas as propriedades obrigatórias de `current` e `current_units` em tempo de execução.

  Na assinatura do § 6.3, interpretar `timezone` como `string`, conforme os §§ 6.4 a 6.6. A sequência de zeros ao final do tipo é um erro de digitação no PRD.

  **Critérios de aprovação**

  - A requisição usa o endpoint e a lista de variáveis do § 6.5, preservando as coordenadas e o fuso horário recebidos. Parâmetros inválidos conforme o § 6.6 retornam `null` sem chamar a API.
  - Uma resposta completa retorna `CurrentWeather` com os valores e unidades requeridos. A ausência de `rain` e `precipitation`, valores numéricos iguais a zero, temperaturas negativas e unidade vazia de `is_day` são aceitos.
  - Respostas com campos ou unidades obrigatórios ausentes, tipos incompatíveis, números não finitos, datas locais inválidas ou valores fora dos limites definidos no § 6.6 retornam `null`.
  - Erros HTTP, erros da API, JSON malformado, falhas de rede e tempo limite retornam `null`. O módulo funciona independentemente do DOM.

- [x] **T04 — Implementar as funções de formatação**

  **Referências no PRD** — § 5.3. RF-05, RF-06, RF-07, RF-12.

  Criar `src/utils/formatters.ts` para formatar números, unidades, datas locais, o período do dia e a direção do vento segundo as regras do PRD.

  **Critérios de aprovação**

  - Os valores usam a formatação `pt-BR`, a precisão definida no § 5.3 e as unidades recebidas da API. Exemplos de verificação incluem `-1,3 °C`, `0%` e `5,3 km/h`.
  - A direção do vento corresponde ao setor mais próximo entre os oito definidos no PRD. Verificar os oito setores, os limites entre eles e a equivalência direcional de `0°` e `360°`, preservando o ângulo exibido.
  - Valores `is_day` iguais a `0` e `1` produzem, respectivamente, “Noite” e “Dia”.
  - Uma data como `2026-12-22T00:15` é exibida em português como terça-feira, 22 de dezembro, inclusive quando o navegador utiliza outro fuso horário.

- [x] **T05 — Implementar o mapeamento das condições meteorológicas**

  **Referências no PRD** — §§ 5.1 e 6.7. RF-12.

  Criar `src/utils/weatherCode.ts` com o mapeamento das descrições e representações visuais da tabela WMO do PRD, incluindo as variações de dia e noite.

  **Critérios de aprovação**

  - Todos os códigos enumerados no § 6.7 retornam a descrição em português e um ícone correspondente.
  - Para códigos com variação de dia e noite, alterar `is_day` muda a representação visual de forma adequada.
  - Um código inteiro desconhecido retorna “Condição desconhecida” e um ícone genérico.

## Etapa 3 — Interface e integração

- [x] **T06 — Implementar o resumo meteorológico**

  **Referências no PRD** — §§ 5.1, 5.3 e 8.4. RF-05, RF-06, RF-12, RNF-06.

  Implementar a renderização da sidebar do painel de sucesso, a partir de `Location` e `CurrentWeather`, reutilizando as funções das tarefas T04 e T05.

  **Critérios de aprovação**

  - Com dados simulados válidos, a sidebar exibe todos os campos do § 5.1, incluindo o nome retornado pela geocodificação e o código do país.
  - A temperatura, a data, o período do dia e a condição aparecem formatados corretamente, com o ícone meteorológico correspondente.
  - Uma segunda renderização substitui os valores anteriores. Um nome de cidade contendo caracteres HTML é apresentado como texto, sem inserir elementos ou executar código.

- [x] **T07 — Implementar os cartões de indicadores e a atribuição das fontes**

  **Referências no PRD** — §§ 5.2, 5.3, 7 (RNF-08) e 8.4. RF-07.

  Completar o painel de sucesso com os cartões meteorológicos da área principal e os créditos de dados. Utilizar as funções de formatação desenvolvidas anteriormente.

  **Critérios de aprovação**

  - Os quatro cartões exibem os indicadores especificados no § 5.2 com rótulos, ícones e unidades da resposta meteorológica.
  - O cartão de vento apresenta velocidade e direção juntas. Dados simulados com velocidade e probabilidade iguais a zero e sensação térmica negativa são exibidos corretamente.
  - O painel completo inclui os créditos à Open-Meteo, com links para o provedor e a licença, e à GeoNames, conforme RNF-08.

- [x] **T08 — Implementar os estados do painel e o feedback do formulário**

  **Referências no PRD** — §§ 4, 8.3 e 8.6. RF-02, RF-08, RF-09, RF-10, RF-11.

  Preparar a atualização visual dos estados inicial, entrada inválida, carregamento, sucesso e sem resultados, integrando o painel já desenvolvido. Implementar a exibição e remoção do feedback de validação e o bloqueio de envio durante o carregamento.

  **Critérios de aprovação**

  - Ao simular cada estado, o conteúdo e as mensagens correspondem à tabela do § 4, e o formulário continua visível.
  - Uma entrada inválida exibe o feedback junto ao campo sem alterar o painel atual.
  - No carregamento, os resultados anteriores ficam ocultos, o indicador de progresso fica visível e novos envios são bloqueados.
  - Ao mudar para sucesso ou sem resultados, o indicador desaparece, o envio volta a ser permitido e o texto digitado permanece no campo.

- [x] **T09 — Integrar o fluxo completo de busca**

  **Referências no PRD** — §§ 2, 3, 4 e 6.6. RF-01 a RF-12, RNF-04, RNF-05.

  Coordenar em `src/main.ts` o envio do formulário, a normalização do nome, as duas chamadas sequenciais ao serviço Open-Meteo e as transições de estado. Renderizar o painel completo após a validação das duas respostas.

  **Critérios de aprovação**

  - Tanto Enter quanto o botão de lupa iniciam a busca. Digitar no campo, enviar uma entrada vazia ou enviar apenas espaços não dispara nenhuma chamada à API.
  - Uma busca válida inicia a geocodificação e, somente após receber uma localização válida, consulta o clima com a latitude, a longitude e o fuso horário retornados. Uma busca gera no máximo duas requisições.
  - Com respostas simuladas lentas, cliques e envios repetidos não geram requisições duplicadas. O carregamento permanece visível durante as duas etapas.
  - Caso a primeira etapa falhe, a segunda não é executada. Se qualquer etapa falhar ou retornar `null`, o carregamento termina, o painel exibe o estado sem resultados e o usuário pode tentar novamente.
  - Duas buscas válidas consecutivas exibem apenas os dados completos da cidade mais recente. O resultado anterior fica oculto durante a nova consulta.
  - A comunicação HTTP ocorre exclusivamente em `src/services/openMeteo.ts`.

## Etapa 4 — Design e usabilidade

- [x] **T10 — Implementar a identidade visual e o layout desktop**

  **Referências no PRD** — §§ 8.1 a 8.4 e 8.6.

  Estilizar a aplicação em `src/style.css` seguindo a direção visual, as referências de estilo e o esboço de desktop do PRD. Aplicar a mesma identidade visual aos estados do painel.

  **Critérios de aprovação**

  - Em uma janela de desktop, o fundo é escuro, a busca está centralizada sobre ele e a lupa fica alinhada no interior do campo.
  - O painel branco possui cantos arredondados e largura máxima de 800 px, com sidebar à esquerda e grade de indicadores de duas colunas e duas linhas à direita.
  - A temperatura possui o maior destaque visual, os cartões e seus ícones estão legíveis e os créditos aparecem próximos aos dados.
  - Os estados inicial, carregando e sem resultados ocupam a mesma região visual do painel, conforme o § 8.6.

- [x] **T11 — Adaptar o layout para tablets e celulares**

  **Referências no PRD** — §§ 8.3, 8.5. RNF-01, RNF-02.

  Implementar o comportamento responsivo do formulário e de todos os estados do painel, preservando a hierarquia visual e a usabilidade em telas menores.

  **Critérios de aprovação**

  - Verificar a interface nas larguras de 320, 375, 768 e 1280 px, sem rolagem horizontal e com todos os textos e controles legíveis.
  - Em telas estreitas, a sidebar fica acima dos indicadores dentro do mesmo painel. Os cartões passam para uma coluna quando necessário.
  - O campo de busca mantém largura fluida e altura de pelo menos 44 px. Nomes longos de cidades e textos dos estados se ajustam sem ultrapassar o painel.

- [x] **T12 — Validar e ajustar acessibilidade e segurança da interface**

  **Referências no PRD** — §§ 7 (RNF-03, RNF-06), 8.3 e 8.5.

  Revisar a semântica da página, os controles, as mensagens dinâmicas, a navegação por teclado, o contraste e a renderização de textos provenientes do usuário e da API.

  **Critérios de aprovação**

  - É possível executar uma consulta usando apenas o teclado, com ordem de foco lógica e indicação de foco visível no campo e no botão.
  - O campo possui rótulo acessível, o botão é identificado como “Buscar cidade” e o feedback de entrada inválida está associado ao campo.
  - Carregamento, sucesso e falha são anunciáveis por tecnologias assistivas. Ícones informativos têm texto ou valor correspondente, e textos e controles possuem contraste adequado.
  - Valores provenientes do usuário e da API são inseridos com `textContent` ou escapamento seguro. Verificar com uma entrada de teste contendo marcação HTML que nenhum código seja executado.

## Etapa 5 — Validação final

- [ ] **T13 — Validar todos os critérios de aceitação do MVP**

  **Referências no PRD** — §§ 3, 7, 9 e 9.1.

  Revisar o produto implementado contra todos os requisitos funcionais, não funcionais e cenários de aceitação. Verificar consultas reais e utilizar respostas simuladas para reproduzir as condições de falha, casos de borda e respostas específicas da API.

  **Critérios de aprovação**

  - Todos os cenários da tabela do § 9 são verificados e aprovados, incluindo pesquisas reais por Berlim e São Paulo, dados incompletos, campos opcionais ausentes, valores zero e negativos, dia/noite, fuso horário, falhas, lentidão e buscas consecutivas.
  - Todos os requisitos RF-01 a RF-12 e RNF-01 a RNF-08 estão atendidos. A interface funciona em desktop e celular, sem erros de execução no console durante os fluxos esperados.
  - `npm run build` termina com sucesso, e a aplicação funciona pelo servidor `npm run preview` após o build.
  - Eventuais regressões encontradas durante a revisão são corrigidas e seus cenários de aprovação são verificados novamente.
