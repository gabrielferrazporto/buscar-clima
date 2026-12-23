# Buscar Clima

Aplicação web para consultar as condições meteorológicas atuais de cidades brasileiras e internacionais. Basta digitar o nome de uma cidade para visualizar seus dados de clima em uma interface responsiva e em português.

[Endereço de publicação no GitHub Pages](https://gabrielferrazporto.github.io/buscar-clima/)

## Funcionalidades

- Busca de cidades pelo nome.
- Temperatura atual e sensação térmica.
- Condição meteorológica com ícones de acordo com o clima e o período do dia.
- Data local, identificação da cidade e código do país.
- Umidade relativa e probabilidade de precipitação.
- Velocidade e direção do vento.
- Feedback de carregamento, validação de entrada e tratamento de falhas nas consultas.
- Layout responsivo para computadores e dispositivos móveis.

## Tecnologias utilizadas

- **TypeScript** — lógica da aplicação e tipagem dos dados.
- **Vite** — ambiente de desenvolvimento e build de produção.
- **HTML5 e CSS3** — estrutura e estilização da interface.
- **Fetch API** — requisições HTTP.
- **Open-Meteo** — dados de localização e condições meteorológicas.
- **GitHub Actions e GitHub Pages** — automação do deploy e hospedagem.

## Como funciona

1. O usuário informa o nome de uma cidade e confirma a busca.
2. A aplicação consulta a API de geocodificação da Open-Meteo para obter a latitude, a longitude e o fuso horário da primeira localização encontrada.
3. Com esses dados, consulta a API meteorológica para obter as condições atuais.
4. Após a validação das respostas, a aplicação apresenta as informações no painel de resultados.

## Executando localmente

É recomendado utilizar o Node.js 24 com npm, a mesma versão usada no workflow de deploy.

Clone o repositório e instale as dependências.

```bash
git clone https://github.com/gabrielferrazporto/buscar-clima.git
cd buscar-clima
npm ci
```

Inicie o servidor de desenvolvimento.

```bash
npm run dev
```

Acesse [http://localhost:5173/buscar-clima/](http://localhost:5173/buscar-clima/) ou o endereço informado no terminal.

A aplicação realiza as consultas diretamente aos endpoints públicos da Open-Meteo pelo navegador.

## Build de produção

```bash
npm run build
```

O comando verifica o TypeScript e gera os arquivos estáticos na pasta `dist/`.

Para visualizar o build localmente, execute o comando abaixo.

```bash
npm run preview
```

Acesse [http://localhost:4173/buscar-clima/](http://localhost:4173/buscar-clima/) ou o endereço informado no terminal.

## Deploy automático

O workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) executa o CI/CD a cada push na branch `main`.

1. Instala o Node.js e as dependências do projeto.
2. Executa `npm run build`.
3. Envia a pasta `dist/` como artefato.
4. Publica o artefato no GitHub Pages.

Para ativar a publicação, acesse **Settings > Pages** no repositório e selecione **GitHub Actions** como fonte em **Build and deployment**. O workflow também pode ser executado manualmente pela aba **Actions**, selecionando a branch `main`.

O caminho base `/buscar-clima/` está configurado em [vite.config.ts](vite.config.ts) para corresponder ao endereço do projeto no GitHub Pages.

## Estrutura do projeto

```text
buscar-clima/
├── .github/workflows/deploy.yml   # Workflow de deploy
├── .docs/                        # Documentação e planejamento
├── src/
│   ├── services/openMeteo.ts     # Integração com a API
│   ├── types/                    # Tipos de localização e clima
│   ├── ui/                       # Estados da busca e painel de resultados
│   ├── utils/                    # Formatação e códigos meteorológicos
│   ├── main.ts                   # Inicialização e fluxo da consulta
│   └── style.css                 # Estilos da aplicação
├── index.html                    # Estrutura da página
├── package.json                  # Dependências e scripts
├── tsconfig.json                 # Configuração do TypeScript
└── vite.config.ts                # Configuração do Vite
```

## Fontes dos dados

- [Open-Meteo](https://open-meteo.com/) — dados meteorológicos.
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) — busca de cidades.
- [GeoNames](https://www.geonames.org/) — dados de localização.
- [Licença dos dados da Open-Meteo](https://open-meteo.com/en/license).
