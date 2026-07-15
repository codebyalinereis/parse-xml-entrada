# Parse XML Entrada

Parser de NF-e 4.0 de **alta performance** — extrai todos os campos de XMLs de nota fiscal eletrônica e grava no PostgreSQL. Substitui o Pentaho/Kettle com ganho significativo de velocidade.

**Parse de 1 NF-e completa em ~20ms** (via API) ou ~108ms (via CLI com DB transaction).

## Sumário

- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Modos de uso](#modos-de-uso)
  - [API REST](#api-rest)
  - [CLI em lote](#cli-em-lote)
- [Endpoints da API](#endpoints-da-api)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Tabelas do banco](#tabelas-do-banco)
- [Integração com n8n](#integração-com-n8n)
- [Integração com Pentaho](#integração-com-pentaho)
- [Performance](#performance)

---

## Pré-requisitos

| Requisito | Versão |
|---|---|
| Node.js | >= 18.0.0 |
| PostgreSQL | >= 12 |

---

## Instalação

```bash
# 1. Instalar dependências
npm install

# 2. Copiar configuração de ambiente
cp .env.example .env

# 3. Editar o .env com suas credenciais do PostgreSQL
#    (veja seção Configuração abaixo)

# 4. Criar o banco de dados
createdb nfe_parser

# 5. Rodar as migrations para criar as tabelas
npm run db:migrate

# 6. Verificar instalção
npm run test-single
```

---

## Configuração

Edite o arquivo `.env` na raiz do projeto:

```env
# === Banco de dados (PostgreSQL) ===
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=nfe_parser
DB_POOL_MAX=20

# Alternativa: connection string completa
# DATABASE_URL=postgresql://user:password@host:5432/nfe_parser

# === Processamento (modo CLI) ===
INPUT_DIR=./xml-input        # Diretório com os XMLs
CONCURRENCY=50              # Workers paralelos
BATCH_SIZE=100              # Arquivos por lote
MOVE_ON_ERROR=true          # Mover XMLs com erro para pasta errors/
ERRORS_DIR=./errors         # Pasta para XMLs com erro

# === Worker Threads ===
WORKER_THREADS_MAX=8        # Máximo de threads (default: CPUs - 1)

# === API REST ===
API_PORT=3100               # Porta do servidor HTTP
API_HOST=0.0.0.0            # Bind address

# === Logging ===
LOG_LEVEL=info              # trace, debug, info, warn, error
NODE_ENV=development        # development ou production
```

---

## Modos de uso

### API REST

Ideal para integração com n8n, Pentaho ou qualquer sistema que precise enviar um XML e receber os dados extraídos de volta.

```bash
# Inicia o servidor na porta 3100
npm run server
```

O servidor fica disponível em `http://localhost:3100`.

### CLI em lote

Ideal para processamento batch — milhares de XMLs de uma vez.

```bash
# Processa todos os XMLs do diretório xml-input/
npm start

# Processa um único arquivo
node src/index.js --file /caminho/do/arquivo.xml

# Dry-run (parse sem gravar no banco)
node src/index.js --file /caminho/do/arquivo.xml --dry-run

# Com mais workers
node src/index.js -c 100

# Força reprocessamento (ignora duplicatas)
node src/index.js --force

# Modo watch (processa novos XMLs a cada 60 segundos)
node src/index.js --watch --watch-interval 60
```

---

## Endpoints da API

### `POST /parse`

Parseia o XML, extrai todos os campos e grava no banco.

**Request:**
```bash
curl -X POST http://localhost:3100/parse \
  -H "Content-Type: application/json" \
  -d @payload.json
```

Onde `payload.json` contém:
```json
{
  "xml": "<?xml version=\"1.0\" encoding=\"UTF-8\"?><nfeProc versao=\"4.00\" xmlns=\"http://www.portalfiscal.inf.br/nfe\">..."
}
```

**Response (200):**
```json
{
  "status": "success",
  "chave_nfe": "31260602089969001340550010006357011577151513",
  "parse_time_ms": 20,
  "total_time_ms": 45,
  "data": {
    "header": {
      "chave_nfe": "31260602089969001340550010006357011577151513",
      "nNF": 635701,
      "serie": 1,
      "natOp": "Venda produção do estabelecimento",
      "dhEmi": "2026-06-13T15:25:42-03:00",
      "dhSaiEnt": "2026-06-13T15:27:39-03:00",
      "tpNF": 1,
      "mod": 55,
      "cUF": "31",
      "verProc": "SAP NFE 4.0"
    },
    "emit": {
      "CNPJ": "02089969001340",
      "xNome": "Laticinios Bela Vista S.A.",
      "xFant": "GOVERNADOR VALADARES",
      "IE": "0010993550258",
      "CNAE": "1052000",
      "CRT": 3,
      "UF": "MG",
      "xMun": "Governador Valadares",
      "xLgr": "Rodovia BR 259 - Km 152",
      "nro": "S/N",
      "xBairro": "ZONA RURAL",
      "CEP": "35104000",
      "fone": "553332133700"
    },
    "dest": {
      "CNPJ": "04503423000185",
      "xNome": "SUP. K M C LTDA",
      "IE": "082099090",
      "UF": "ES",
      "xMun": "LINHARES",
      "xLgr": "AV. BENEVENUTO ZORZANELLI",
      "nro": "1047",
      "xBairro": "BEBEDOURO",
      "CEP": "29915117",
      "fone": "2733730003"
    },
    "totals": {
      "vNF": "3502.74",
      "vProd": "3502.74",
      "vICMS": "245.19",
      "vPIS": "8.66",
      "vCOFINS": "39.88",
      "vIPI": "0.00",
      "vNFTot": "3502.74",
      "vBCIBSCBS": "3209.01",
      "vCBS_Total": "6.19",
      "vIBS_Total": "0.69",
      "vIBSUF_Total": "0.69",
      "vIBSMun_Total": "0.00"
    },
    "items": [
      {
        "nItem": 1,
        "cProd": "000000000000012201",
        "xProd": "CREME DE LEITE PIRACANJUBA 27X200G",
        "NCM": "04015021",
        "CEST": "1701902",
        "CFOP": "6101",
        "uCom": "CX",
        "qCom": "10.0000",
        "vUnCom": "56.4300000000",
        "vProd": "564.30",
        "uTrib": "UN",
        "qTrib": "270.0000",
        "vUnTrib": "2.0900000000"
      }
    ],
    "impostos": [
      {
        "chave_nfe": "31260602089969001340550010006357011577151513",
        "nItem": 1,
        "tipo_imposto": "ICMS",
        "variante": "ICMS00",
        "CST": "00",
        "orig": 0,
        "modBC": 3,
        "vBC": "564.30",
        "pImposto": "7.0000",
        "vImposto": "39.50"
      }
    ],
    "rastros": [
      {
        "nItem": 1,
        "nLote": "1326158G02",
        "dFab": "2026-06-07",
        "dVal": "2027-02-07",
        "qLote": "10.000"
      }
    ],
    "duplicatas": [
      { "nDup": "001", "dVenc": "2026-07-04", "vDup": "1190.93" },
      { "nDup": "002", "dVenc": "2026-07-11", "vDup": "1155.90" },
      { "nDup": "003", "dVenc": "2026-07-18", "vDup": "1155.91" }
    ],
    "fatura": { "nFat": "0094492199", "vOrig": "3502.74", "vLiq": "3502.74" },
    "transporte": { "modFrete": 0, "qVol": 68, "esp": "CAIXA", "pesoL": "639.420", "pesoB": "668.856" },
    "pagamentos": [ { "tPag": 15, "vPag": "3502.74" } ],
    "protocolo": { "nProt": "131267632519324", "cStat": "100", "xMotivo": "Autorizado o uso da NF-e" },
    "adicional": { "infCpl": "...", "infAdFisco": "..." }
  }
}
```

**Response (422 — erro no parse):**
```json
{
  "status": "error",
  "error": "Invalid NF-e XML: missing <nfeProc> root element",
  "processing_time_ms": 5
}
```

### `POST /parse/dry-run`

Parseia o XML e retorna os dados **sem gravar no banco**. Ideal para testes.

Mesmo request/response do `POST /parse`, mas sem persistência.

### `GET /parse/:chave_nfe`

Busca dados de uma NF-e já processada pelo banco.

```bash
curl http://localhost:3100/parse/31260602089969001340550010006357011577151513
```

Retorna o mesmo JSON de `data` do endpoint POST.

**Response (404):**
```json
{ "error": "NF-e not found", "chave_nfe": "..." }
```

### `GET /health`

Health check — verifica se o serviço e o banco estão no ar.

```bash
curl http://localhost:3100/health
```

```json
{ "status": "ok", "database": "connected", "timestamp": "2026-07-13T15:00:00.000Z" }
```

---

## Estrutura do projeto

```
parse-xml-entrada/
├── .env.example                    # Template de variáveis de ambiente
├── .gitignore
├── knexfile.js                      # Config Knex (dev / test / production)
├── package.json
│
├── src/
│   ├── index.js                     # CLI entry point (Commander)
│   ├── server.js                    # API REST entry point (Fastify)
│   │
│   ├── config/
│   │   ├── index.js                 # Config centralizado
│   │   ├── fieldMappings.json       # Mapeamento de campos NF-e
│   │   └── taxVariantMap.json       # Mapa de variantes tributárias
│   │
│   ├── parser/
│   │   ├── nfeParser.js             # Parser principal (fast-xml-parser)
│   │   ├── xmlParserWorker.js       # Worker thread (Piscina)
│   │   └── extractors/
│   │       ├── extractIde.js         # Dados da ide (nNF, dhEmi, natOp, ...)
│   │       ├── extractEmit.js        # Emitente (CNPJ, xNome, endereço)
│   │       ├── extractDest.js        # Destinatário
│   │       ├── extractDet.js         # Itens (produtos + rastro)
│   │       ├── extractImposto.js     # Impostos (ICMS, IPI, PIS, COFINS, IBSCBS)
│   │       ├── extractTotal.js       # Totais (ICMSTot + IBSCBSTot)
│   │       ├── extractCobr.js         # Fatura + duplicatas
│   │       ├── extractTransp.js      # Transporte (volumes, transportadora)
│   │       ├── extractPag.js          # Pagamento
│   │       ├── extractProtNFe.js      # Protocolo de autorização
│   │       └── extractInfAdic.js      # Informações adicionais
│   │
│   ├── pipeline/
│   │   ├── orchestrator.js           # Orquestrador (scan → batch → parse → DB)
│   │   ├── batchProcessor.js        # Processamento paralelo com Piscina + p-limit
│   │   ├── dbWriter.js              # Gravação transacional (batch inserts)
│   │   └── fileScanner.js           # Escaneamento de diretório (fast-glob)
│   │
│   ├── db/
│   │   ├── connection.js            # Knex connection factory
│   │   ├── migrations/              # 14 migrations Knex
│   │   │   ├── 001_create_nfe_headers.js
│   │   │   ├── 002_create_nfe_emit.js
│   │   │   ├── 003_create_nfe_dest.js
│   │   │   ├── 004_create_nfe_items.js
│   │   │   ├── 005_create_nfe_item_impostos.js
│   │   │   ├── 006_create_nfe_totals.js
│   │   │   ├── 007_create_nfe_duplicatas.js
│   │   │   ├── 008_create_nfe_fatura.js
│   │   │   ├── 009_create_nfe_transporte.js
│   │   │   ├── 010_create_nfe_pagamentos.js
│   │   │   ├── 011_create_nfe_protocolo.js
│   │   │   ├── 012_create_nfe_adicional.js
│   │   │   ├── 013_create_nfe_rastro.js
│   │   │   └── 014_create_nfe_processing_log.js
│   │   └── (repository.js           # Futuro: queries de leitura)
│   │
│   └── utils/
│       ├── logger.js                # Pino logger
│       ├── numeric.js               # Parsing de strings numéricas
│       ├── fileHash.js              # SHA-256 para deduplicação
│       └── retry.js                 # Retry com backoff
│
└── NFE-*.xml                        # XML de exemplo (NF-e 4.0 autorizada)
```

---

## Tabelas do banco

14 tabelas criadas automaticamente via Knex migrations:

| # | Tabela | Descrição | PK |
|---|---|---|---|
| 1 | `nfe_headers` | Cabeçalho da NF-e (ide) | `id` (bigint) |
| 2 | `nfe_emit` | Emitente | FK `chave_nfe` |
| 3 | `nfe_dest` | Destinatário | FK `chave_nfe` |
| 4 | `nfe_items` | Produtos/serviços | FK `chave_nfe` + `nItem` |
| 5 | `nfe_item_impostos` | Impostos por item (ICMS, IPI, PIS, COFINS, IBSCBS) | FK `chave_nfe` + `nItem` + `tipo_imposto` |
| 6 | `nfe_totals` | Valores totais (ICMSTot + IBSCBSTot) | FK `chave_nfe` |
| 7 | `nfe_duplicatas` | Duplicatas da fatura | FK `chave_nfe` + `nDup` |
| 8 | `nfe_fatura` | Dados da fatura | FK `chave_nfe` |
| 9 | `nfe_transporte` | Transporte e volumes | FK `chave_nfe` |
| 10 | `nfe_pagamentos` | Pagamentos | FK `chave_nfe` |
| 11 | `nfe_protocolo` | Protocolo de autorização | FK `chave_nfe` |
| 12 | `nfe_adicional` | Informações complementares | FK `chave_nfe` |
| 13 | `nfe_rastro` | Rastro de lotes/fabricação por item | FK `chave_nfe` + `nItem` |
| 14 | `nfe_processing_log` | Log de processamento (auditoria) | `id` (bigint) |

### Impostos suportados (tabela `nfe_item_impostos`)

| `tipo_imposto` | Variantes | Campos |
|---|---|---|
| **ICMS** | ICMS00, ICMS10, ICMS20, ICMS30, ICMS40, ICMS41, ICMS50, ICMS51, ICMS60, ICMS70, ICMS90, ICMSSN101, ICMSSN102, ICMSSN201, ICMSSN202, ICMSSN500, ICMSSN900 | CST/CSOSN, orig, modBC, vBC, pICMS, vICMS, vBCST, pMVAST, vST, vFCP, ... |
| **IPI** | IPINT, IPITrib | CST, cEnq, vBCIPI, pIPI, qUnid, vUnid |
| **PIS** | PISAliq, PISQtde, PISNT, PISOutr | CST, vBC, pPIS, vPIS, qBCProd, vAliqProd |
| **COFINS** | COFINSAliq, COFINSQtde, COFINSNT, COFINSOutr | CST, vBC, pCOFINS, vCOFINS, qBCProd, vAliqProd |
| **IBSCBS** | IBSCBS | CST, cClassTrib, vBC, vCBS, vIBS, vIBSUF, vIBSMun, pAliqEfet, pRedAliq, ... |

---

## Integração com n8n

### Usando o node HTTP Request

```
┌──────────────┐     POST /parse     ┌──────────────────────┐
│  n8n         │ ──────────────────> │  parse-xml-entrada    │
│              │  { xml: "..." }     │  :3100                │
│  HTTP        │ <────────────────── │                      │
│  Request     │  { data: { ... } }  │  Parse + DB           │
└──────────────┘                     └──────────────────────┘
```

**Configuração do node HTTP Request no n8n:**

- **Method:** `POST`
- **URL:** `http://localhost:3100/parse`
- **Authentication:** None (ou adicione conforme necessidade)
- **Body Content Type:** `JSON`
- **Body:**

```json
{
  "xml": "{{ $json.campo_com_o_xml }}" 
}
```

> Substitua `$json.campo_com_o_xml` pelo campo do seu workflow que contém o conteúdo XML.

---

## Integração com Pentaho

### Via step HTTP Client (recomendado)

No Pentaho, use o step **HTTP Client** para chamar a API:

- **URL:** `http://localhost:3100/parse`
- **Method:** POST
- **Body:** campo com o conteúdo XML envolto em JSON

### Via step Process Row / Shell (CLI)

```
node C:\develop\AUDITTI\SERVICES\parse-xml-entrada\src\index.js --file ${XML_PATH}
```

O código de saída indica resultado: `0` = sucesso, `1` = erro.

---

## Performance

| Métrica | Valor |
|---|---|
| Parse (API, sem DB) | ~20ms por NF-e |
| Parse + DB transaction (CLI) | ~108ms por NF-e |
| Throughput (API) | ~50 NF-e/segundo |
| Throughput (CLI, 50 workers) | Centenas de NF-e/segundo |
| Worker threads | Configurável (default: CPUs - 1) |
| Concorrência CLI | Configurável (default: 50) |
| Batch size DB | Configurável (default: 100) |

### Componentes de performance

| Componente | Tecnologia | Motivo |
|---|---|---|
| Parser XML | **fast-xml-parser** | Parser mais rápido do ecossistema Node.js |
| Worker threads | **Piscina** | Parsing paralelo em CPU cores separados |
| Concorrência | **p-limit** | Controle fino de workers simultâneos |
| Batch DB | **Knex batchInsert** | Menos round-trips ao banco |
| Logger | **Pino** | Logger estruturado mais rápido do Node.js |
| HTTP | **Fastify** | Framework HTTP mais rápido do Node.js |
| Deduplicação | **SHA-256** | Hash por conteúdo, ignora reprocessamento |
| Retry | **Exponential backoff** | 2 tentativas para parse, 3 para DB |

---

## Scripts disponíveis

```bash
npm start              # CLI: processa XMLs do diretório input
npm run server         # API: inicia servidor HTTP na porta 3100
npm run test-single    # Teste: parse do XML de exemplo (dry-run)
npm run db:migrate     # Cria todas as tabelas no banco
npm run db:rollback     # Remove última migration
```

---

## Variáveis de ambiente

| Variável | Default | Descrição |
|---|---|---|
| `DB_HOST` | `localhost` | Host PostgreSQL |
| `DB_PORT` | `5432` | Porta PostgreSQL |
| `DB_USER` | `postgres` | Usuário PostgreSQL |
| `DB_PASSWORD` | `postgres` | Senha PostgreSQL |
| `DB_NAME` | `nfe_parser` | Nome do database |
| `DB_POOL_MAX` | `20` | Conexões no pool |
| `DATABASE_URL` | — | Connection string (sobrescreve as acima) |
| `INPUT_DIR` | `./xml-input` | Diretório de XMLs (modo CLI) |
| `CONCURRENCY` | `50` | Workers paralelos (modo CLI) |
| `BATCH_SIZE` | `100` | Arquivos por lote (modo CLI) |
| `WORKER_THREADS_MAX` | `CPUs - 1` | Máximo de threads Piscina |
| `API_PORT` | `3100` | Porta do servidor HTTP |
| `API_HOST` | `0.0.0.0` | Bind do servidor HTTP |
| `LOG_LEVEL` | `info` | Nível do log |
| `NODE_ENV` | `development` | Ambiente |
| `MOVE_ON_ERROR` | `true` | Mover XMLs com erro |
| `ERRORS_DIR` | `./errors` | Pasta de XMLs com erro |
