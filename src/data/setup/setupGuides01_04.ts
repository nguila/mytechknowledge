import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuides01_04: Record<string, ModuleSetupGuide> = {
  'arquiteturas-dados': {
    title: 'Laboratório Local de Arquitetura Lakehouse (MinIO + Iceberg REST + Trino)',
    summary:
      'Instruções completas para levantar uma stack moderna com armazenamento de objetos S3 compatível, catálogo transacional Apache Iceberg e motor de consulta distribuído Trino, permitindo validar queries federadas e Time Travel.',
    overviewExplanation:
      'Este laboratório mostra na prática como funciona uma arquitetura Lakehouse moderna em casa ou no escritório. Em vez de copiar dados entre um Data Lake barato e um Data Warehouse caro, vai montar um armazenamento S3 local (MinIO), um catálogo que controla versões das tabelas (Apache Iceberg) e um motor SQL rápido (Trino) capaz de consultar e viajar no tempo pelos dados.',
    applications: ['MinIO (Object Storage S3)', 'Apache Iceberg REST Catalog', 'Trino Coordinator'],
    environmentNotes:
      'Requer Docker Engine 24+ com Compose v2 e pelo menos 4 GB de RAM livres para o laboratório completo. Os exemplos simples locais abaixo correm apenas com Python 3 ou DuckDB.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'MinIO + Iceberg REST + Trino',
        title: 'Provisionar Stack Lakehouse via Docker Compose',
        whatIsIt:
          'Trata-se de levantar três serviços em contentores isolados que comunicam entre si: o MinIO guarda os ficheiros físicos (como se fosse o Amazon S3), o Iceberg REST regista quais os ficheiros que pertencem a cada versão da tabela, e o Trino interpreta os seus comandos SQL.',
        description:
          'Criar um ficheiro compose declarativo com MinIO (storage S3), servidor oficial Iceberg REST Catalog e Trino numa rede isolada para testes locais reproduzíveis.',
        prerequisites: [
          'Docker Engine e Docker Compose v2 instalados (`docker compose version`)',
          'Portas locais 8080 (Trino), 9000/9001 (MinIO) e 8181 (Iceberg REST) livres',
        ],
        code: {
          title: 'compose-lakehouse.yaml — Stack MinIO + Iceberg REST + Trino',
          language: 'yaml',
          code: `services:
  minio:
    image: minio/minio:RELEASE.2025-02-07T23-21-09Z
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: admin
      MINIO_ROOT_PASSWORD: password123
    ports: ["9000:9000", "9001:9001"]

  iceberg-rest:
    image: apache/iceberg-rest-fixture:latest
    depends_on: [minio]
    environment:
      CATALOG_WAREHOUSE: s3://warehouse/
      CATALOG_IO__IMPL: org.apache.iceberg.aws.s3.S3FileIO
      CATALOG_S3_ENDPOINT: http://minio:9000
      AWS_ACCESS_KEY_ID: admin
      AWS_SECRET_ACCESS_KEY: password123
      AWS_REGION: us-east-1
    ports: ["8181:8181"]

  trino:
    image: trinodb/trino:468
    container_name: trino
    depends_on: [iceberg-rest]
    volumes:
      - ./trino-catalog:/etc/trino/catalog:ro
    ports: ["8080:8080"]`,
          explanation:
            'Definir a topologia base com MinIO como S3 local e catálogo REST Apache Iceberg sincronizado.',
        },
        howToRun: [
          'Crie uma pasta vazia (ex.: `mkdir lab-lakehouse && cd lab-lakehouse`) e crie a subpasta `mkdir trino-catalog`.',
          'Guarde o código YAML acima num ficheiro chamado `compose-lakehouse.yaml`.',
          'Antes de arrancar, crie o ficheiro `trino-catalog/iceberg.properties` descrito na etapa seguinte (Configurar).',
          'Execute `docker compose -f compose-lakehouse.yaml up -d` e aguarde cerca de 20 segundos até o Trino inicializar.',
          'Verifique os contentores em execução com `docker compose -f compose-lakehouse.yaml ps`.',
        ],
        expectedOutput: `[+] Running 4/4
 ✔ Network lab-lakehouse_default           Created
 ✔ Container lab-lakehouse-minio-1         Started
 ✔ Container lab-lakehouse-iceberg-rest-1  Started
 ✔ Container trino                         Started

NAME                           STATUS
lab-lakehouse-minio-1          Up 18 seconds
lab-lakehouse-iceberg-rest-1   Up 15 seconds
trino                          Up 12 seconds`,
        verificationCriteria: [
          'Executar `docker compose -f compose-lakehouse.yaml up -d` sem erros de arranque.',
          'Consola MinIO acessível no browser em `http://localhost:9001` (utilizador `admin` / password `password123`).',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Trino Coordinator',
        title: 'Configurar Catálogo Iceberg no Trino (`iceberg.properties`)',
        whatIsIt:
          'Este ficheiro funciona como a "ponte de configuração" do Trino: indica-lhe o endereço do catálogo Iceberg REST e as credenciais S3 necessárias para ler e escrever ficheiros Parquet no MinIO.',
        description:
          'Registar o conector Apache Iceberg no Trino apontado para o catálogo REST e configurar credenciais S3 path-style para aceder diretamente aos ficheiros Parquet no MinIO.',
        prerequisites: ['Diretório local `./trino-catalog/` criado dentro da pasta do laboratório'],
        code: {
          title: 'trino-catalog/iceberg.properties — Ligação Trino -> Iceberg REST -> MinIO',
          language: 'properties',
          code: `connector.name=iceberg
iceberg.catalog.type=rest
iceberg.rest-catalog.uri=http://iceberg-rest:8181
fs.native-s3.enabled=true
s3.endpoint=http://minio:9000
s3.path-style-access=true
s3.region=us-east-1
s3.aws-access-key=admin
s3.aws-secret-key=password123`,
          explanation:
            'Ficheiro declarativo lido pelo Trino no arranque para expor tabelas ACID armazenadas no MinIO.',
        },
        howToRun: [
          'Dentro da pasta `lab-lakehouse`, grave o conteúdo acima em `trino-catalog/iceberg.properties`.',
          'Se o Trino já estava a correr, reinicie-o com `docker compose -f compose-lakehouse.yaml restart trino`.',
          'Valide que o catálogo foi carregado executando: `docker exec -i trino trino --execute "SHOW CATALOGS;"`.',
        ],
        expectedOutput: `"iceberg"
"system"`,
        verificationCriteria: [
          'O comando `SHOW CATALOGS;` devolve `"iceberg"` na lista de catálogos ativos.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Trino CLI + Apache Iceberg',
        title: 'Validar Criação de Tabela Iceberg, Inserção ACID e Time Travel',
        whatIsIt:
          'Aqui comprova o funcionamento real do Lakehouse: primeiro cria o bucket `warehouse` no MinIO, depois cria uma tabela Iceberg via SQL no Trino, insere um evento e consulta a tabela oculta `$snapshots` para confirmar o registo de versões.',
        description:
          'Executar comandos SQL diretamente dentro do contentor Trino para criar um schema, inserir linhas em commits distintos e consultar o histórico de snapshots.',
        code: {
          title: 'Validação Funcional Lakehouse via Trino CLI (Bash + SQL)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# 1. Criar bucket 'warehouse' no MinIO se ainda não existir
docker run --rm --network container:lab-lakehouse-minio-1 minio/mc \\
  sh -c "mc alias set local http://127.0.0.1:9000 admin password123 && mc mb -p local/warehouse"

# 2. Executar ciclo completo DDL/DML e consulta de snapshots Iceberg no Trino
docker exec -i trino trino --execute "
  CREATE SCHEMA IF NOT EXISTS iceberg.lab;
  CREATE TABLE IF NOT EXISTS iceberg.lab.events (
    event_id VARCHAR,
    domain VARCHAR,
    event_ts TIMESTAMP(6) WITH TIME ZONE
  ) WITH (format = 'PARQUET', partitioning = ARRAY['day(event_ts)']);
  INSERT INTO iceberg.lab.events VALUES ('ev-1', 'checkout', NOW());
  SELECT snapshot_id, operation, committed_at FROM iceberg.lab.\\"events\\$snapshots\\";
"`,
          explanation:
            'Testa de ponta a ponta a escrita Parquet no MinIO, o commit atómico no catálogo REST e a consulta à tabela de metadados `$snapshots`.',
        },
        howToRun: [
          'Confirme o nome exato do contentor MinIO com `docker ps --format "{{.Names}}"` (se diferir, ajuste `--network container:...`).',
          'Guarde os comandos num ficheiro `test_lakehouse.sh`, dê permissão com `chmod +x test_lakehouse.sh` e execute `./test_lakehouse.sh`.',
          'Para desligar o ambiente no final e libertar RAM, execute `docker compose -f compose-lakehouse.yaml down`.',
        ],
        expectedOutput: `Added \`local\` successfully.
Bucket created successfully \`local/warehouse\`.
CREATE SCHEMA
CREATE TABLE
INSERT: 1 row
"8492017462910384712","append","2026-12-15 10:04:12.341 UTC"`,
        verificationCriteria: [
          'A tabela `$snapshots` devolve um `snapshot_id` numérico válido com operação `"append"`.',
          'Na consola MinIO (`http://localhost:9001`), o bucket `warehouse` mostra os ficheiros `.parquet` e `metadata.json`.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'arch-local-medallion',
        title: 'Simular Arquitetura Medallion (Bronze → Silver → Gold) em Python Puro',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Um script autónomo em Python (sem Docker nem bases de dados externas) que demonstra na prática as três camadas de um Data Lakehouse: recebe eventos em bruto com duplicados e erros (Bronze), limpa e deduplica (Silver) e calcula a faturação por domínio (Gold).',
        requirements: 'Apenas Python 3 instalado localmente (`python3 --version`).',
        code: {
          title: 'medallion_local.py — Pipeline Bronze, Silver e Gold em Ficheiros Locais',
          language: 'python',
          code: `import json
from collections import defaultdict

# 1. Camada BRONZE: dados em bruto com duplicado e registo inválido
raw_events = [
    {"id": "e1", "domain": "vendas", "amount": 49.90},
    {"id": "e1", "domain": "vendas", "amount": 49.90},  # duplicado
    {"id": "e2", "domain": "faturacao", "amount": -10.0},  # inválido
    {"id": "e3", "domain": "vendas", "amount": 120.00},
    {"id": "e4", "domain": "suporte", "amount": 35.50},
]
with open("bronze_events.json", "w") as f:
    json.dump(raw_events, f, indent=2)

# 2. Camada SILVER: deduplicação por 'id' e filtro de qualidade (amount > 0)
seen_ids = set()
silver_events = []
for ev in raw_events:
    if ev["id"] not in seen_ids and ev["amount"] > 0:
        seen_ids.add(ev["id"])
        silver_events.append(ev)

# 3. Camada GOLD: agregação analítica pronta para negócio
gold_summary = defaultdict(float)
for ev in silver_events:
    gold_summary[ev["domain"]] += ev["amount"]

print("Bronze (bruto):", len(raw_events), "registos")
print("Silver (limpo):", len(silver_events), "registos")
print("Gold (KPI por domínio):", dict(gold_summary))`,
          explanation:
            'Exemplifica de forma simples o isolamento entre ingestão fiel (Bronze), qualidade/deduplicação (Silver) e consumo de negócio (Gold).',
        },
        howToRun: [
          'Guarde o código num ficheiro chamado `medallion_local.py`.',
          'Abra o terminal na pasta onde guardou o ficheiro.',
          'Execute `python3 medallion_local.py`.',
        ],
        expectedOutput: `Bronze (bruto): 5 registos
Silver (limpo): 3 registos
Gold (KPI por domínio): {'vendas': 169.9, 'suporte': 35.5}`,
      },
      {
        id: 'arch-local-duckdb-csv',
        title: 'Consultar Ficheiros CSV/JSON Diretamente com SQL via DuckDB Local',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Demonstra o conceito de consulta direta sobre ficheiros no Lakehouse sem carregar previamente numa base de dados tradicional: gera um ficheiro CSV local e consulta-o instantaneamente usando SQL através do DuckDB em memória.',
        requirements: 'Python 3 com `pip install duckdb` (instalação em 3 segundos, ~15 MB).',
        code: {
          title: 'query_ficheiro_local.py — SQL Direto sobre CSV sem Servidor',
          language: 'python',
          code: `import duckdb

# Criar ficheiro CSV local simulando partição de dados no Data Lake
with open("vendas_2026.csv", "w") as f:
    f.write("data,loja,categoria,valor\\n")
    f.write("2026-12-01,Lisboa,Cloud,450.00\\n")
    f.write("2026-12-01,Porto,Dados,320.50\\n")
    f.write("2026-12-02,Lisboa,Cloud,199.50\\n")

# Consultar o CSV diretamente com SQL (sem criar servidor nem importar tabelas)
resultado = duckdb.sql("""
    SELECT loja, categoria, COUNT(*) AS vendas, SUM(valor) AS total_eur
    FROM 'vendas_2026.csv'
    GROUP BY loja, categoria
    ORDER BY total_eur DESC
""")
resultado.show()`,
          explanation:
            'Mostra o princípio *Zero-Copy Query* sobre ficheiros abertos em disco local.',
        },
        howToRun: [
          'Instale a biblioteca leve: `pip install duckdb`.',
          'Guarde o código como `query_ficheiro_local.py`.',
          'Execute `python3 query_ficheiro_local.py`.',
        ],
        expectedOutput: `┌─────────┬───────────┬────────┬───────────┐
│  loja   │ categoria │ vendas │ total_eur │
│ varchar │  varchar  │ int64  │  double   │
├─────────┼───────────┼────────┼───────────┤
│ Lisboa  │ Cloud     │      2 │     649.5 │
│ Porto   │ Dados     │      1 │     320.5 │
└─────────┴───────────┴────────┴───────────┘`,
      },
    ],
  },

  'engenharia-dados': {
    title: 'Stack de Engenharia de Dados (dbt Core + DuckDB + Apache Airflow)',
    summary:
      'Passos para montar um ambiente local leve mas fiel à produção para desenvolver pipelines ELT em SQL com dbt + DuckDB e orquestrar tarefas idempotentes em Apache Airflow.',
    overviewExplanation:
      'Este laboratório ensina a montar um ambiente completo de Engenharia de Dados no seu computador. O dbt Core transforma dados brutos em tabelas modeladas usando apenas SQL e testes automáticos de qualidade, o DuckDB funciona como motor analítico em ficheiro único (sem servidor pesado) e o Apache Airflow coordena quando e em que ordem cada tarefa corre.',
    applications: ['dbt Core (dbt-duckdb)', 'DuckDB CLI', 'Apache Airflow'],
    environmentNotes:
      'Recomendado Python 3.11 ou 3.12 em ambiente virtual isolado (`venv`) sobre Linux/macOS/WSL2. Os exemplos práticos simples usam apenas Python 3 padrão.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'dbt Core + DuckDB + Airflow',
        title: 'Instalar Ferramentas em Ambiente Virtual Isolado',
        whatIsIt:
          'Cria um ambiente Python isolado (`.venv-dataeng`) para instalar o dbt Core com o adaptador DuckDB e o orquestrador Apache Airflow com versões compatíveis garantidas, sem estragar outros projetos Python do seu computador.',
        description:
          'Instalar `dbt-core` com adaptador `dbt-duckdb`, cliente DuckDB e `apache-airflow` com constraints oficiais reproduzíveis.',
        prerequisites: ['Python 3.11 ou 3.12 e `pip` instalados (`python3 --version`)'],
        code: {
          title: 'Instalação Reproduzível de dbt, DuckDB e Airflow (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

python3 -m venv .venv-dataeng
source .venv-dataeng/bin/activate

pip install --upgrade pip
pip install "dbt-core>=1.8,<1.10" "dbt-duckdb>=1.8" "duckdb>=1.1"
pip install "apache-airflow==2.10.4" --constraint "https://raw.githubusercontent.com/apache/airflow/constraints-2.10.4/constraints-3.11.txt"`,
          explanation:
            'Evita conflitos de dependências transitivas ao fixar o ficheiro oficial de constraints do Apache Airflow.',
        },
        howToRun: [
          'Crie uma pasta `mkdir lab-dataeng && cd lab-dataeng`.',
          'Execute os comandos linha a linha no terminal (ou guarde em `install.sh` e corra `bash install.sh`).',
          'Se usar Python 3.12, troque `constraints-3.11.txt` por `constraints-3.12.txt`.',
          'No final, confirme as versões com `dbt --version` e `airflow version`.',
        ],
        expectedOutput: `Core:
  - installed: 1.9.1
Plugins:
  - duckdb: 1.9.1
2.10.4`,
        verificationCriteria: [
          '`dbt --version` exibe dbt-core e plugin duckdb instalados.',
          '`airflow version` devolve `2.10.4` sem erros de importação.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'dbt Core + Apache Airflow',
        title: 'Inicializar Projeto dbt (`profiles.yml`) e Metadados Airflow',
        whatIsIt:
          'Prepara a ligação do dbt a um ficheiro analítico local (`warehouse_dev.duckdb`) e inicializa a base interna de controlo do Airflow mais o utilizador administrador local.',
        description:
          'Configurar o perfil local do dbt para persistir num ficheiro DuckDB e inicializar a base de metadados SQLite do Airflow para testes de DAGs.',
        code: {
          title: 'Configuração de Projeto dbt e Base Airflow (Bash + YAML)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

mkdir -p ~/.dbt ~/airflow
cat <<'EOF' > ~/.dbt/profiles.yml
tech_knowledge_elt:
  target: dev
  outputs:
    dev:
      type: duckdb
      path: "./warehouse_dev.duckdb"
      threads: 4
EOF

export AIRFLOW_HOME=~/airflow
airflow db migrate
airflow users create --username admin --firstname Admin --lastname User \\
  --role Admin --email admin@example.com --password admin`,
          explanation:
            'Prepara tanto o destino analítico local DuckDB como o schema de metadados e utilizador administrador do Airflow.',
        },
        howToRun: [
          'Com o ambiente `.venv-dataeng` ativo, cole e execute o bloco acima no terminal.',
          'Crie um projeto dbt de teste com `dbt init demo_elt` (escolha `duckdb` quando perguntado) e entre na pasta (`cd demo_elt`).',
          'Teste a ligação executando `dbt debug` e `airflow db check`.',
        ],
        expectedOutput: `All checks passed!
[OK connection ok]
INFO  [airflow] Connection successful.`,
        verificationCriteria: [
          'O comando `dbt debug` dentro da pasta do projeto confirma `Connection test: [OK connection ok]`.',
          'O comando `airflow db check` devolve `Connection successful`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'dbt + Airflow CLI',
        title: 'Executar Modelos, Testes de Qualidade e Dry-Run de DAG',
        whatIsIt:
          'Valida dois pilares da engenharia de dados: primeiro corre `dbt build` para materializar modelos SQL e testar unicidade/nulidade; depois corre o Airflow em modo CLI para garantir que os DAGs não têm erros de sintaxe.',
        description:
          'Validar o ciclo completo construindo modelos e testes de unicidade/não-nulidade em dbt e simulando uma execução determinística de DAG Airflow.',
        code: {
          title: 'Testes de Qualidade dbt e Validação de DAG Airflow (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# 1. Compilar SQL, materializar tabelas e correr testes de schema/dados (unique, not_null)
dbt build --profiles-dir ~/.dbt

# 2. Validar sintaxe de todos os DAGs sem erros de import
airflow dags list-import-errors`,
          explanation:
            'Executa testes automáticos de dados com `dbt build` e verifica que não existem erros de importação nos ficheiros DAG do Airflow.',
        },
        howToRun: [
          'Dentro da pasta do projeto `demo_elt` (com `profiles.yml` apontando para o perfil do projeto), corra `dbt build`.',
          'Em seguida, verifique os DAGs do Airflow com `airflow dags list-import-errors`.',
          'Se tiver um DAG criado em `~/airflow/dags/`, pode testá-lo para uma data específica com `airflow dags test <nome_do_dag> 2026-12-15`.',
        ],
        expectedOutput: `10:15:02  Completed successfully
10:15:02  Done. PASS=4 WARN=0 ERROR=0 SKIP=0 TOTAL=4

No data found  (zero erros de importação de DAGs)`,
        verificationCriteria: [
          '`dbt build` conclui com `PASS` em todos os modelos e testes sem `ERROR`.',
          '`airflow dags list-import-errors` não reporta exceções Python.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'dataeng-local-idempotent-elt',
        title: 'Pipeline ELT Idempotente em Python + SQLite (Sem Airflow nem DuckDB)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Demonstra um dos conceitos mais importantes da Engenharia de Dados — a idempotência. Mesmo que o pipeline corra 2 ou 10 vezes seguidas após uma falha, o resultado final na tabela destino mantém-se exato e sem linhas duplicadas.',
        requirements: 'Apenas Python 3 padrão (o módulo `sqlite3` já vem incluído no Python).',
        code: {
          title: 'elt_idempotente.py — Upsert Seguro em SQLite Local',
          language: 'python',
          code: `import sqlite3

conn = sqlite3.connect("elt_local.db")
cur = conn.cursor()

cur.execute("""
CREATE TABLE IF NOT EXISTS dw_orders (
    order_id TEXT PRIMARY KEY,
    customer TEXT NOT NULL,
    total_eur REAL NOT NULL
)
""")

# Lote diário de dados (simula reprocessamento repetido do mesmo dia)
batch = [
    ("ORD-01", "Ana Silva", 85.50),
    ("ORD-02", "Bruno Costa", 140.00),
    ("ORD-03", "Carla Mendes", 62.25),
]

def run_pipeline(execucao_num: int):
    cur.executemany("""
        INSERT INTO dw_orders (order_id, customer, total_eur)
        VALUES (?, ?, ?)
        ON CONFLICT(order_id) DO UPDATE SET
            customer = excluded.customer,
            total_eur = excluded.total_eur
    """, batch)
    conn.commit()
    total = cur.execute("SELECT COUNT(*), SUM(total_eur) FROM dw_orders").fetchone()
    print(f"Execução #{execucao_num} -> Linhas: {total[0]} | Soma: {total[1]:.2f} EUR")

# Correr o mesmo lote duas vezes seguidas para provar idempotência
run_pipeline(1)
run_pipeline(2)
conn.close()`,
          explanation:
            'Usa `ON CONFLICT DO UPDATE` (Upsert) para garantir que reprocessamentos nunca geram registos duplicados.',
        },
        howToRun: [
          'Guarde o script como `elt_idempotente.py`.',
          'Execute `python3 elt_idempotente.py` no terminal.',
          'Observe que a contagem e a soma são idênticas entre a Execução #1 e a Execução #2.',
        ],
        expectedOutput: `Execução #1 -> Linhas: 3 | Soma: 287.75 EUR
Execução #2 -> Linhas: 3 | Soma: 287.75 EUR`,
      },
      {
        id: 'dataeng-local-quality-check',
        title: 'Validador Local de Contrato de Dados (Data Quality Gate)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Um script simples que simula os testes `not_null`, `unique` e `accepted_values` do dbt diretamente sobre um conjunto de dados local, bloqueando dados inválidos antes de chegarem aos dashboards.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'quality_gate.py — Verificação Automática de Regras de Qualidade',
          language: 'python',
          code: `records = [
    {"id": 1, "email": "joao@empresa.pt", "status": "PAID", "total": 50.0},
    {"id": 2, "email": None, "status": "PAID", "total": 20.0},       # erro: email nulo
    {"id": 2, "email": "rita@empresa.pt", "status": "ERROR", "total": -5.0}, # duplicado + status + negativo
]

errors = []
seen_ids = set()
valid_statuses = {"NEW", "PAID", "CANCELLED"}

for idx, row in enumerate(records, start=1):
    if row["id"] in seen_ids:
        errors.append(f"Linha {idx}: ID duplicado ({row['id']})")
    seen_ids.add(row["id"])
    if not row["email"]:
        errors.append(f"Linha {idx}: email obrigatório em falta")
    if row["status"] not in valid_statuses:
        errors.append(f"Linha {idx}: status inválido '{row['status']}'")
    if row["total"] <= 0:
        errors.append(f"Linha {idx}: total tem de ser positivo ({row['total']})")

print("QUALITY GATE:", "PASS" if not errors else f"FAIL ({len(errors)} violações)")
for e in errors:
    print(" -", e)`,
          explanation:
            'Exemplifica o padrão *Circuit Breaker* de qualidade de dados usado em pipelines dbt/Great Expectations.',
        },
        howToRun: [
          'Guarde o ficheiro como `quality_gate.py`.',
          'Corra `python3 quality_gate.py`.',
        ],
        expectedOutput: `QUALITY GATE: FAIL (4 violações)
 - Linha 2: email obrigatório em falta
 - Linha 3: ID duplicado (2)
 - Linha 3: status inválido 'ERROR'
 - Linha 3: total tem de ser positivo (-5.0)`,
      },
    ],
  },

  'apache-kafka': {
    title: 'Cluster Apache Kafka em Modo KRaft (Sem ZooKeeper) + kcat',
    summary:
      'Guia prático para instalar, formatar e testar um broker Apache Kafka moderno em modo KRaft, verificando políticas de replicação, compactação e consumo.',
    overviewExplanation:
      'Este guia mostra como colocar a correr um broker Apache Kafka moderno em modo KRaft (sem precisar do antigo ZooKeeper). Vai aprender a formatar o armazenamento de metadados, criar tópicos particionados, enviar mensagens com chave para garantir ordenação e ler os offsets consumidos.',
    applications: ['Apache Kafka (KRaft)', 'kcat (kafkacat)', 'Kafka CLI Tools'],
    environmentNotes:
      'Requer Java 17+ para instalação nativa em Linux, ou apenas Docker Desktop para o exemplo rápido em 1 comando abaixo.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Apache Kafka + kcat',
        title: 'Instalar Binários Oficiais Kafka e Cliente `kcat`',
        whatIsIt:
          'Descarrega o pacote oficial do Apache Kafka para `/opt/kafka` e instala o `kcat` (uma ferramenta de terminal muito rápida para publicar e inspecionar eventos Kafka sem escrever código Java/Python).',
        description:
          'Descarregar a distribuição binária oficial do Apache Kafka (Scala 2.13) e instalar o utilitário `kcat` para inspeção rápida de mensagens e headers.',
        prerequisites: ['OpenJDK 17+ instalado (`java -version`)', 'Utilitários `curl` e `tar` disponíveis'],
        code: {
          title: 'Download e Instalação Kafka 3.9 + kcat (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

KAFKA_VER="3.9.0"
curl -fsSLO "https://downloads.apache.org/kafka/\${KAFKA_VER}/kafka_2.13-\${KAFKA_VER}.tgz"
sudo tar -xzf "kafka_2.13-\${KAFKA_VER}.tgz" -C /opt/
sudo ln -sfn "/opt/kafka_2.13-\${KAFKA_VER}" /opt/kafka

# Em Debian/Ubuntu instalar kcat para diagnósticos rápidos
sudo apt-get update && sudo apt-get install -y kcat`,
          explanation:
            'Instalação limpa sem dependências de ZooKeeper separado.',
        },
        howToRun: [
          'Verifique primeiro se tem Java 17+: `java -version`.',
          'Execute os comandos no terminal Linux/WSL2 (em macOS use `brew install kafka kcat`).',
          'Confirme os binários executando `/opt/kafka/bin/kafka-topics.sh --version` e `kcat -V`.',
        ],
        expectedOutput: `3.9.0
kcat - Apache Kafka producer and consumer tool
librdkafka version 2.3.0`,
        verificationCriteria: [
          '`/opt/kafka/bin/kafka-topics.sh --version` devolve `3.9.0`.',
          '`kcat -V` confirma disponibilidade da biblioteca `librdkafka`.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Kafka KRaft Broker/Controller',
        title: 'Formatar Armazenamento KRaft e Iniciar o Broker',
        whatIsIt:
          'No modo KRaft, antes de ligar o Kafka pela primeira vez é obrigatório gerar um identificador único (UUID) do cluster e formatar a pasta onde o Kafka guarda o registo de tópicos e partições (`__cluster_metadata`).',
        description:
          'Gerar um UUID único de cluster, inicializar o diretório de metadados Raft e arrancar o processo Kafka em modo combinado broker+controller.',
        code: {
          title: 'Inicialização do Quórum KRaft e Arranque do Broker (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

CLUSTER_ID=$(/opt/kafka/bin/kafka-storage.sh random-uuid)
echo "Cluster UUID gerado: \${CLUSTER_ID}"

/opt/kafka/bin/kafka-storage.sh format \\
  -t "\${CLUSTER_ID}" \\
  -c /opt/kafka/config/kraft/server.properties

# Iniciar broker em segundo plano com daemon flag
/opt/kafka/bin/kafka-server-start.sh -daemon /opt/kafka/config/kraft/server.properties
sleep 5
/opt/kafka/bin/kafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --status`,
          explanation:
            'Passo obrigatório no modo KRaft antes do primeiro arranque para criar o log inicial `__cluster_metadata`.',
        },
        howToRun: [
          'Execute o bloco de comandos acima no terminal.',
          'Aguarde 5 segundos para o broker abrir a porta `9092`.',
          'Confirme que o nó aparece como `LeaderId: 1` no comando `kafka-metadata-quorum.sh`.',
        ],
        expectedOutput: `Cluster UUID gerado: 7xK9mN2qT8aB4pL1zW0cVg
Formatting /tmp/kraft-combined-logs with metadata.version 3.9-IV0.
ClusterId:              7xK9mN2qT8aB4pL1zW0cVg
LeaderId:               1
LeaderEpoch:            1
HighWatermark:          12`,
        verificationCriteria: [
          '`kafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --status` mostra `LeaderId: 1`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Kafka CLI & kcat',
        title: 'Criar Tópico, Produzir Eventos com Chave e Ler Partições',
        whatIsIt:
          'Cria um tópico com 3 partições, envia 2 eventos com chaves distintas (`ord-101` e `ord-102`) e lê-os de volta mostrando em que partição e offset cada mensagem ficou gravada.',
        description:
          'Validar criação de tópico particionado, entrega ordenada por chave usando `kcat` e leitura dos offsets armazenados.',
        code: {
          title: 'Teste Ponta-a-Ponta de Tópico e Mensagens com Chave (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

/opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 \\
  --create --if-not-exists --topic orders.test.v1 --partitions 3 --replication-factor 1

# Produzir 2 mensagens com chave explícita via kcat (-K: usa ':' como separador chave:valor)
printf 'ord-101:{"status":"CREATED"}\\nord-102:{"status":"PAID"}\\n' | \\
  kcat -b localhost:9092 -P -t orders.test.v1 -K:

# Ler do início e verificar metadados de partição e offset
kcat -b localhost:9092 -C -t orders.test.v1 -o beginning -e -f 'Part:%p Off:%o Key:%k Val:%s\\n'`,
          explanation:
            'Valida particionamento determinístico por chave (`-K:`) e leitura imediata sem erros de serialização.',
        },
        howToRun: [
          'Com o broker Kafka ativo na porta `9092`, execute o script acima.',
          'Observe na saída a partição (`Part:`) e o offset (`Off:`) atribuídos a cada chave.',
        ],
        expectedOutput: `Created topic orders.test.v1.
Part:2 Off:0 Key:ord-101 Val:{"status":"CREATED"}
Part:0 Off:0 Key:ord-102 Val:{"status":"PAID"}
% Reached end of topic orders.test.v1 [0] at offset 1: exiting`,
        verificationCriteria: [
          'As 2 mensagens são devolvidas com partição e offsets atribuídos (`Off:0`).',
          'O comando termina automaticamente graças à flag `-e` do `kcat`.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'kafka-local-single-docker',
        title: 'Subir Kafka Local em 1 Comando Docker e Enviar Mensagens',
        difficulty: 'Iniciante',
        estimatedTime: '~3 min',
        whatIsIt:
          'A forma mais simples e rápida de experimentar um servidor Apache Kafka real no seu portátil sem instalar Java nem editar ficheiros de configuração.',
        requirements: 'Apenas Docker instalado (`docker --version`).',
        code: {
          title: 'kafka_rapido_docker.sh — Broker Único + Produce & Consume',
          language: 'bash',
          code: `# 1. Subir broker Kafka oficial em modo KRaft (demora ~10s)
docker run -d --name kafka-local -p 9092:9092 apache/kafka:3.9.0

# 2. Aguardar arranque e criar tópico
sleep 10
docker exec kafka-local /opt/kafka/bin/kafka-topics.sh \\
  --bootstrap-server localhost:9092 --create --topic demo-chat --partitions 2

# 3. Enviar 2 mensagens de teste
printf "msg-1:Ola Kafka!\\nmsg-2:Segundo evento\\n" | docker exec -i kafka-local \\
  /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic demo-chat

# 4. Ler todas as mensagens do início e sair após 3s
docker exec kafka-local /opt/kafka/bin/kafka-console-consumer.sh \\
  --bootstrap-server localhost:9092 --topic demo-chat --from-beginning --timeout-ms 3000`,
          explanation:
            'Executa todo o ciclo num contentor descartável que pode apagar no final com `docker rm -f kafka-local`.',
        },
        howToRun: [
          'Execute os 4 blocos por ordem no seu terminal.',
          'No final, remova o contentor com `docker rm -f kafka-local`.',
        ],
        expectedOutput: `Created topic demo-chat.
msg-1:Ola Kafka!
msg-2:Segundo evento
Processed a total of 2 messages`,
      },
      {
        id: 'kafka-local-partition-sim',
        title: 'Simulador Local de Particionamento por Chave em Python (Sem Docker)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Mostra de forma transparente porque é que o Kafka garante a ordem dos eventos de um mesmo cliente: calcula o hash da chave (`zlib.crc32`) módulo número de partições para provar que eventos com a mesma chave caem sempre na mesma partição.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'simular_particoes_kafka.py — Roteamento Determinístico por Chave',
          language: 'python',
          code: `import zlib

NUM_PARTITIONS = 3
eventos = [
    ("cliente-A", "1. Criou conta"),
    ("cliente-B", "1. Adicionou ao carrinho"),
    ("cliente-A", "2. Validou email"),
    ("cliente-C", "1. Iniciou sessão"),
    ("cliente-A", "3. Efetuou pagamento"),
]

particoes = {i: [] for i in range(NUM_PARTITIONS)}

for chave, payload in eventos:
    # Algoritmo idêntico ao conceito do DefaultPartitioner (hash determinístico % N)
    particao = zlib.crc32(chave.encode()) % NUM_PARTITIONS
    offset = len(particoes[particao])
    particoes[particao].append((offset, chave, payload))

for p, msgs in particoes.items():
    print(f"Partição {p}:")
    for off, k, v in msgs:
        print(f"  [offset={off}] key={k} -> {v}")`,
          explanation:
            'Prova visualmente que todos os eventos de `cliente-A` mantêm ordem estrita na mesma partição.',
        },
        howToRun: [
          'Guarde como `simular_particoes_kafka.py`.',
          'Execute `python3 simular_particoes_kafka.py`.',
        ],
        expectedOutput: `Partição 0:
  [offset=0] key=cliente-B -> 1. Adicionou ao carrinho
Partição 1:
  [offset=0] key=cliente-A -> 1. Criou conta
  [offset=1] key=cliente-A -> 2. Validou email
  [offset=2] key=cliente-A -> 3. Efetuou pagamento
Partição 2:
  [offset=0] key=cliente-C -> 1. Iniciou sessão`,
      },
    ],
  },

  'apache-spark': {
    title: 'Ambiente Apache Spark + PySpark + Spark History Server',
    summary:
      'Passos para instalar o Apache Spark com suporte Apache Arrow/PySpark, configurar tuning base (AQE, Event Log) e testar execuções via spark-submit e Spark UI.',
    overviewExplanation:
      'Este laboratório ensina a instalar o motor de processamento distribuído Apache Spark localmente (simulando múltiplos workers nos núcleos do seu CPU com `local[*]`), ativar otimizações automáticas (AQE) e inspecionar planos de execução e logs de performance.',
    applications: ['Apache Spark 3.5+', 'PySpark + PyArrow', 'Spark History Server'],
    environmentNotes:
      'Requer OpenJDK 17 (`JAVA_HOME` definido) e Python 3.10–3.12. Para o exemplo simples abaixo basta `pip install pyspark` com Java instalado.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Apache Spark & PySpark',
        title: 'Instalar Spark Binário e Bibliotecas PySpark + Arrow',
        whatIsIt:
          'Instala a distribuição completa do Apache Spark em `/opt/spark` (que inclui o comando `spark-submit` e a interface web History Server) e as bibliotecas Python `pyspark` e `pyarrow` para processar dados em alta velocidade.',
        description:
          'Descarregar a distribuição Spark pré-compilada para Hadoop 3 e instalar `pyspark` e `pyarrow` para Pandas UDFs vetorizadas.',
        prerequisites: ['Java 17 configurado em `JAVA_HOME` (`java -version`)', 'Python 3.10–3.12'],
        code: {
          title: 'Instalação Spark + PyArrow (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

SPARK_VER="3.5.4"
curl -fsSLO "https://downloads.apache.org/spark/spark-\${SPARK_VER}/spark-\${SPARK_VER}-bin-hadoop3.tgz"
sudo tar -xzf "spark-\${SPARK_VER}-bin-hadoop3.tgz" -C /opt/
sudo ln -sfn "/opt/spark-\${SPARK_VER}-bin-hadoop3" /opt/spark

pip install "pyspark==\${SPARK_VER}" "pyarrow>=15.0" "pandas>=2.1"`,
          explanation:
            'Mantém o mesmo número exato de versão entre binário `spark-submit` e biblioteca Python `pyspark`.',
        },
        howToRun: [
          'Confirme que o Java está ativo: `java -version` e `echo $JAVA_HOME`.',
          'Execute os comandos de download e instalação no terminal.',
          'Teste o binário com `/opt/spark/bin/spark-submit --version`.',
        ],
        expectedOutput: `Welcome to
      ____              __
     / __/__  ___ _____/ /__
    _\\ \\/ _ \\/ _ \`/ __/  '_/
   /___/ .__/\\_,_/_/ /_/\\_\\   version 3.5.4
      /_/`,
        verificationCriteria: [
          '`/opt/spark/bin/spark-submit --version` exibe a versão 3.5.4 sem erros de `JAVA_HOME`.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Spark Defaults & History Server',
        title: 'Configurar `spark-defaults.conf` com AQE e Event Logging',
        whatIsIt:
          'Ativa o *Adaptive Query Execution* (para o Spark ajustar partições e joins sozinho durante a execução) e grava os históricos de execução em `/tmp/spark-events` para poder visualizar os gráficos de Stages na interface web.',
        description:
          'Ativar Adaptive Query Execution (AQE), serialização Kryo e gravação de logs de eventos para inspeção na Spark History UI.',
        code: {
          title: '/opt/spark/conf/spark-defaults.conf — Baseline Otimizada',
          language: 'properties',
          code: `spark.sql.adaptive.enabled=true
spark.sql.adaptive.coalescePartitions.enabled=true
spark.sql.adaptive.skewJoin.enabled=true
spark.sql.execution.arrow.pyspark.enabled=true
spark.serializer=org.apache.spark.serializer.KryoSerializer
spark.eventLog.enabled=true
spark.eventLog.dir=file:///tmp/spark-events`,
          explanation:
            'Ativa otimizações adaptativas em tempo de execução e persiste históricos de DAG/Stages em `/tmp/spark-events`.',
        },
        howToRun: [
          'Crie a pasta dos logs: `mkdir -p /tmp/spark-events`.',
          'Copie as propriedades acima para `/opt/spark/conf/spark-defaults.conf` (usando `sudo tee`).',
          'Inicie a interface web de histórico com `/opt/spark/sbin/start-history-server.sh`.',
        ],
        expectedOutput: `starting org.apache.spark.deploy.history.HistoryServer, logging to /opt/spark/logs/spark-...out`,
        verificationCriteria: [
          'Diretório `/tmp/spark-events` criado e acessível.',
          'History Server acessível no browser em `http://localhost:18080`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'spark-submit + Catalyst',
        title: 'Submeter Job de Teste e Verificar Plano Físico AQE',
        whatIsIt:
          'Executa um job PySpark local sobre 500.000 registos sintéticos, agrupa-os e pede ao otimizador Catalyst para imprimir o plano físico real confirmando que o AQE assumiu o controlo do shuffle.',
        description:
          'Executar um script PySpark que gera dados sintéticos, executa agregação com shuffle e imprime o plano físico `AdaptiveSparkPlan`.',
        code: {
          title: 'Submissão e Inspeção de Plano Físico Spark (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

mkdir -p /tmp/spark-events
/opt/spark/bin/spark-submit --master "local[4]" - <<'PY'
from pyspark.sql import SparkSession
spark = SparkSession.builder.appName("verify-aqe").getOrCreate()
df = spark.range(0, 500000).selectExpr("id % 20 as grp", "id as val")
agg = df.groupBy("grp").count()
agg.explain(mode="formatted")
print("Total grupos calculados:", agg.count())
spark.stop()
PY`,
          explanation:
            'Valida execução multi-thread local, Catalyst Optimizer e geração do event log para o History Server.',
        },
        howToRun: [
          'Execute o comando `spark-submit` acima diretamente no terminal.',
          'Observe na saída o bloco `AdaptiveSparkPlan` e a contagem final `20`.',
        ],
        expectedOutput: `== Physical Plan ==
AdaptiveSparkPlan isFinalPlan=false
+- HashAggregate(keys=[grp#2L], functions=[count(1)])
   +- Exchange hashpartitioning(grp#2L, 200), ENSURE_REQUIREMENTS
      +- HashAggregate(keys=[grp#2L], functions=[partial_count(1)])
         +- Project [(id#0L % 20) AS grp#2L]
            +- Range (0, 500000, step=1, splits=4)

Total grupos calculados: 20`,
        verificationCriteria: [
          'Output exibe `Total grupos calculados: 20` e `AdaptiveSparkPlan` no plano formatado.',
          'Novo histórico de execução aparece em `http://localhost:18080`.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'spark-local-standalone-py',
        title: 'Script PySpark Autónomo em Modo Local (Apenas com `pip install pyspark`)',
        difficulty: 'Iniciante',
        estimatedTime: '~3 min',
        whatIsIt:
          'Não precisa de descarregar nem configurar `/opt/spark`: basta instalar o pacote `pyspark` em Python e correr este script para experimentar transformações, filtros SQL e agregações distribuídas nos núcleos do seu próprio CPU.',
        requirements: 'Java 17+ e `pip install pyspark`.',
        code: {
          title: 'spark_simples_local.py — Análise de Vendas com PySpark Local',
          language: 'python',
          code: `from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = (
    SparkSession.builder
    .master("local[*]")
    .appName("ExemploLocalSimples")
    .config("spark.ui.showConsoleProgress", "false")
    .getOrCreate()
)
spark.sparkContext.setLogLevel("ERROR")

dados = [
    ("Lisboa", "Portátil", 1200.0),
    ("Porto", "Monitor", 320.0),
    ("Lisboa", "Teclado", 85.0),
    ("Porto", "Portátil", 1150.0),
    ("Lisboa", "Monitor", 310.0),
]

df = spark.createDataFrame(dados, ["cidade", "produto", "preco"])
resumo = (
    df.groupBy("cidade")
    .agg(
        F.count("*").alias("qtd_itens"),
        F.round(F.sum("preco"), 2).alias("total_eur"),
    )
    .orderBy(F.desc("total_eur"))
)

resumo.show()
spark.stop()`,
          explanation:
            'Usa `local[*]` para aproveitar todos os cores da sua máquina e reduz logs ruidosos com `setLogLevel("ERROR")`.',
        },
        howToRun: [
          'Instale: `pip install pyspark`.',
          'Guarde o código num ficheiro `spark_simples_local.py`.',
          'Corra `python3 spark_simples_local.py`.',
        ],
        expectedOutput: `+------+---------+---------+
|cidade|qtd_itens|total_eur|
+------+---------+---------+
|Lisboa|        3|   1595.0|
| Porto|        2|   1470.0|
+------+---------+---------+`,
      },
      {
        id: 'spark-local-window-partitions',
        title: 'Ranking com Window Functions e Inspeção de Partições em PySpark',
        difficulty: 'Intermédio',
        estimatedTime: '~3 min',
        whatIsIt:
          'Mostra como o Spark divide linhas entre partições na memória e como calcular o "Top 1 produto mais caro por categoria" usando `Window.partitionBy` sem precisar de joins complexos.',
        requirements: 'Java 17+ e `pip install pyspark`.',
        code: {
          title: 'spark_window_local.py — Window Function & Contagem por Partição',
          language: 'python',
          code: `from pyspark.sql import SparkSession, Window
from pyspark.sql import functions as F

spark = SparkSession.builder.master("local[2]").appName("WindowLocal").getOrCreate()
spark.sparkContext.setLogLevel("ERROR")

produtos = [
    ("Eletrónica", "Laptop Pro", 1800),
    ("Eletrónica", "Rato Sem Fios", 45),
    ("Escritório", "Cadeira Ergonómica", 420),
    ("Escritório", "Secretária", 290),
]

df = spark.createDataFrame(produtos, ["categoria", "produto", "preco"])
win = Window.partitionBy("categoria").orderBy(F.desc("preco"))

top_por_cat = (
    df.withColumn("rank", F.row_number().over(win))
      .withColumn("particao_id", F.spark_partition_id())
      .filter(F.col("rank") == 1)
)
top_por_cat.show()
spark.stop()`,
          explanation:
            'Combina `row_number()` sobre uma janela particionada com `spark_partition_id()` para observar a distribuição interna.',
        },
        howToRun: [
          'Guarde como `spark_window_local.py`.',
          'Execute `python3 spark_window_local.py`.',
        ],
        expectedOutput: `+----------+------------------+-----+----+-----------+
| categoria|           produto|preco|rank|particao_id|
+----------+------------------+-----+----+-----------+
|Eletrónica|        Laptop Pro| 1800|   1|          0|
|Escritório|Cadeira Ergonómica|  420|   1|          1|
+----------+------------------+-----+----+-----------+`,
      },
    ],
  },
};
