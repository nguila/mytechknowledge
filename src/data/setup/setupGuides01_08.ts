import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuides01_08: Record<string, ModuleSetupGuide> = {
  'arquiteturas-dados': {
    title: 'Laboratório Local de Arquitetura Lakehouse (MinIO + Iceberg REST + Trino)',
    summary:
      'Instruções completas para levantar uma stack moderna com armazenamento de objetos S3 compatível, catálogo transacional Apache Iceberg e motor de consulta distribuído Trino, permitindo validar queries federadas e Time Travel.',
    applications: ['MinIO (Object Storage S3)', 'Apache Iceberg REST Catalog', 'Trino Coordinator'],
    environmentNotes:
      'Requer Docker Engine 24+ com Compose v2 e pelo menos 4 GB de RAM livres para executar o motor Trino e o catálogo Iceberg em conjunto.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'MinIO + Iceberg REST + Trino',
        title: 'Provisionar Stack Lakehouse via Docker Compose',
        description:
          'Criar um ficheiro compose declarativo com MinIO (storage S3), servidor oficial Iceberg REST Catalog e Trino numa rede isolada para testes locais reproduzíveis.',
        prerequisites: ['Docker Engine e Docker Compose v2 instalados', 'Portas locais 8080 (Trino), 9000/9001 (MinIO) e 8181 (Iceberg REST) livres'],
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
    depends_on: [iceberg-rest]
    volumes:
      - ./trino-catalog:/etc/trino/catalog:ro
    ports: ["8080:8080"]`,
          explanation:
            'Definir a topologia base com MinIO como S3 local e catálogo REST Apache Iceberg sincronizado.',
        },
        verificationCriteria: [
          'Executar `docker compose -f compose-lakehouse.yaml up -d` sem erros de arranque.',
          'Consola MinIO acessível em `http://localhost:9001` e bucket `warehouse` criado.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Trino Coordinator',
        title: 'Configurar Catálogo Iceberg no Trino (`iceberg.properties`)',
        description:
          'Registar o conector Apache Iceberg no Trino apontado para o catálogo REST e configurar credenciais S3 path-style para aceder diretamente aos ficheiros Parquet no MinIO.',
        prerequisites: ['Diretório local `./trino-catalog/` criado antes de iniciar o contentor Trino'],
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
        verificationCriteria: [
          'Reiniciar o serviço Trino caso o ficheiro tenha sido criado após o arranque inicial.',
          'Confirmar `iceberg` listado ao executar `SHOW CATALOGS;` no cliente Trino.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Trino CLI + Apache Iceberg',
        title: 'Validar Criação de Tabela Iceberg, Inserção ACID e Time Travel',
        description:
          'Executar comandos SQL diretamente dentro do contentor Trino para criar um schema, inserir linhas em dois commits distintos e consultar histórico de snapshots.',
        code: {
          title: 'Validação Funcional Lakehouse via Trino CLI (Bash + SQL)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Criar bucket 'warehouse' no MinIO se ainda não existir
docker run --rm --network container:minio minio/mc \\
  sh -c "mc alias set local http://127.0.0.1:9000 admin password123 && mc mb -p local/warehouse"

# Executar ciclo completo DDL/DML e consulta de snapshots Iceberg no Trino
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
        verificationCriteria: [
          'A tabela `$snapshots` devolve pelo menos um `snapshot_id` válido com operação `append`.',
          'Os ficheiros `.parquet` e metadados `.metadata.json` surgem visíveis no bucket `warehouse` do MinIO.',
        ],
      },
    ],
  },

  'engenharia-dados': {
    title: 'Stack de Engenharia de Dados (dbt Core + DuckDB + Apache Airflow)',
    summary:
      'Passos para montar um ambiente local leve mas fiel à produção para desenvolver pipelines ELT em SQL com dbt + DuckDB e orquestrar tarefas idempotentes em Apache Airflow.',
    applications: ['dbt Core (dbt-duckdb)', 'DuckDB CLI', 'Apache Airflow'],
    environmentNotes:
      'Recomendado Python 3.11 ou 3.12 em ambiente virtual isolado (`uv` ou `venv`) sobre Linux/macOS/WSL2.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'dbt Core + DuckDB + Airflow',
        title: 'Instalar Ferramentas em Ambiente Virtual Isolado',
        description:
          'Instalar `dbt-core` com adaptador `dbt-duckdb`, cliente DuckDB e `apache-airflow` com constraints oficiais reproduzíveis.',
        prerequisites: ['Python 3.11+ e `pip` ou `uv` instalados'],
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
        verificationCriteria: [
          '`dbt --version` exibe dbt-core e plugin duckdb instalados.',
          '`airflow version` devolve `2.10.4` sem erros de importação.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'dbt Core + Apache Airflow',
        title: 'Inicializar Projeto dbt (`profiles.yml`) e Metadados Airflow',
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
        verificationCriteria: [
          'O comando `dbt debug` dentro da pasta do projeto confirma `Connection test: [OK connection ok]`.',
          'O comando `airflow db check` devolve sucesso.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'dbt + Airflow CLI',
        title: 'Executar Modelos, Testes de Qualidade e Dry-Run de DAG',
        description:
          'Validar o ciclo completo construindo modelos e testes de unicidade/não-nulidade em dbt e simulando uma execução determinística do DAG Airflow.',
        code: {
          title: 'Testes de Qualidade dbt e Validação de DAG Airflow (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Compilar SQL, materializar tabelas e correr testes de schema/dados (unique, not_null)
dbt build --profiles-dir ~/.dbt

# Validar sintaxe de todos os DAGs sem erros de import e testar execução para uma data lógica
airflow dags list-import-errors
airflow dags test elt_orders_daily 2026-11-10`,
          explanation:
            'Executa testes automáticos de dados com `dbt build` e testa a execução isolada de todas as tarefas do DAG para uma data histórica.',
        },
        verificationCriteria: [
          '`dbt build` conclui com `PASS` em todos os modelos e testes sem `ERROR`.',
          '`airflow dags list-import-errors` devolve zero erros de importação Python.',
        ],
      },
    ],
  },

  'apache-kafka': {
    title: 'Cluster Apache Kafka em Modo KRaft (Sem ZooKeeper) + kcat',
    summary:
      'Guia prático para instalar, formatar e testar um broker Apache Kafka moderno em modo KRaft, verificando políticas de replicação, compactação e consumo.',
    applications: ['Apache Kafka (KRaft)', 'kcat (kafkacat)', 'Kafka CLI Tools'],
    environmentNotes:
      'Requer Java 17+ (para execução nativa) ou Docker Compose; recomendável instalar também o utilitário `kcat` no host.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Apache Kafka + kcat',
        title: 'Instalar Binários Oficiais Kafka e Cliente `kcat`',
        description:
          'Descarregar a distribuição binária oficial do Apache Kafka (Scala 2.13) e instalar o utilitário `kcat` para inspeção rápida de mensagens e headers.',
        prerequisites: ['OpenJDK 17+ instalado (`java -version`)'],
        code: {
          title: 'Download e Instalação Kafka 3.9 + kcat (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

KAFKA_VER="3.9.0"
curl -fsSLO "https://downloads.apache.org/kafka/\${KAFKA_VER}/kafka_2.13-\${KAFKA_VER}.tgz"
tar -xzf "kafka_2.13-\${KAFKA_VER}.tgz" -C /opt/
ln -sfn "/opt/kafka_2.13-\${KAFKA_VER}" /opt/kafka

# Em Debian/Ubuntu instalar kcat para diagnósticos rápidos
sudo apt-get update && sudo apt-get install -y kcat`,
          explanation:
            'Instalação limpa sem dependências de ZooKeeper separado.',
        },
        verificationCriteria: [
          '`/opt/kafka/bin/kafka-topics.sh --version` devolve a versão instalada.',
          '`kcat -V` confirma disponibilidade da biblioteca `librdkafka`.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Kafka KRaft Broker/Controller',
        title: 'Formatar Armazenamento KRaft e Ajustar `server.properties`',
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
/opt/kafka/bin/kafka-server-start.sh -daemon /opt/kafka/config/kraft/server.properties`,
          explanation:
            'Passo obrigatório no modo KRaft antes do primeiro arranque para criar o log inicial `__cluster_metadata`.',
        },
        verificationCriteria: [
          '`/opt/kafka/bin/kafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --status` mostra `LeaderId: 1`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Kafka CLI & kcat',
        title: 'Criar Tópico, Produzir Eventos com Chave e Auditar Consumer Group',
        description:
          'Validar criação de tópico particionado, entrega ordenada por chave usando `kcat` e inspeção de offsets do Consumer Group.',
        code: {
          title: 'Teste Ponta-a-Ponta de Tópico, Mensagens e Lag (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

/opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 \\
  --create --if-not-exists --topic orders.test.v1 --partitions 3 --replication-factor 1

# Produzir 2 mensagens com chave explícita via kcat
printf 'ord-101:{"status":"CREATED"}\\nord-102:{"status":"PAID"}\\n' | \\
  kcat -b localhost:9092 -P -t orders.test.v1 -K:

# Ler do início e verificar metadados de partição e offset
kcat -b localhost:9092 -C -t orders.test.v1 -o beginning -e -f 'Part:%p Off:%o Key:%k Val:%s\\n'`,
          explanation:
            'Valida particionamento determinístico por chave (`-K:`) e leitura imediata sem erros de serialização.',
        },
        verificationCriteria: [
          'As 2 mensagens são devolvidas com partição e offsets atribuídos (`0`, etc.).',
          'Nenhuma partição figura em `--under-replicated-partitions`.',
        ],
      },
    ],
  },

  'apache-spark': {
    title: 'Ambiente Apache Spark + PySpark + Spark History Server',
    summary:
      'Passos para instalar o Apache Spark com suporte Apache Arrow/PySpark, configurar tuning base (AQE, Event Log) e testar execuções via spark-submit e Spark UI.',
    applications: ['Apache Spark 3.5+', 'PySpark + PyArrow', 'Spark History Server'],
    environmentNotes:
      'Requer OpenJDK 17 (`JAVA_HOME` definido) e Python 3.10–3.12 compatível com a versão Spark escolhida.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Apache Spark & PySpark',
        title: 'Instalar Spark Binário e Bibliotecas PySpark + Arrow',
        description:
          'Descarregar a distribuição Spark pré-compilada para Hadoop 3 e instalar `pyspark` e `pyarrow` para Pandas UDFs vetorizadas.',
        prerequisites: ['Java 17 configurado em `JAVA_HOME`'],
        code: {
          title: 'Instalação Spark + PyArrow (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

SPARK_VER="3.5.4"
curl -fsSLO "https://downloads.apache.org/spark/spark-\${SPARK_VER}/spark-\${SPARK_VER}-bin-hadoop3.tgz"
tar -xzf "spark-\${SPARK_VER}-bin-hadoop3.tgz" -C /opt/
ln -sfn "/opt/spark-\${SPARK_VER}-bin-hadoop3" /opt/spark

pip install "pyspark==\${SPARK_VER}" "pyarrow>=15.0" "pandas>=2.1"`,
          explanation:
            'Mantém o mesmo número exato de versão entre binário `spark-submit` e biblioteca Python `pyspark`.',
        },
        verificationCriteria: [
          '`/opt/spark/bin/spark-submit --version` exibe a versão 3.5.4 sem erros de `JAVA_HOME`.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Spark Defaults & History Server',
        title: 'Configurar `spark-defaults.conf` com AQE e Event Logging',
        description:
          'Ativar Adaptive Query Execution (AQE), serialização Kryo e gravação de logs de eventos para inspeção pós-morte na Spark History UI.',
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
        verificationCriteria: [
          'Diretório `/tmp/spark-events` criado (`mkdir -p /tmp/spark-events`).',
          'History Server arranca com `/opt/spark/sbin/start-history-server.sh` escutando na porta `18080`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'spark-submit + Catalyst',
        title: 'Submeter Job de Teste e Verificar Plano Físico AQE',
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
        verificationCriteria: [
          'Output exibe `Total grupos calculados: 20` e `AdaptiveSparkPlan` no plano formatado.',
          'Novo ficheiro de histórico visível em `http://localhost:18080`.',
        ],
      },
    ],
  },

  'bases-dados-relacionais': {
    title: 'Administração PostgreSQL 17, MySQL 8 e PgBouncer',
    summary:
      'Instalação, configuração segura (ACID, SCRAM-SHA-256, pooling transacional) e testes práticos de plano de execução (`EXPLAIN ANALYZE`) e concorrência.',
    applications: ['PostgreSQL 17', 'MySQL 8.0/8.4', 'PgBouncer'],
    environmentNotes:
      'Compatível com Ubuntu/Debian LTS ou containers oficiais com volumes persistentes.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'PostgreSQL + PgBouncer',
        title: 'Instalar Servidor PostgreSQL e Proxy de Conexões PgBouncer',
        description:
          'Instalar os pacotes oficiais PostgreSQL e PgBouncer para gestão eficiente de conexões concorrentes.',
        code: {
          title: 'Instalação em Ubuntu/Debian (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

sudo apt-get update
sudo apt-get install -y postgresql postgresql-client pgbouncer

# Confirmar que o serviço arrancou corretamente
sudo systemctl enable --now postgresql`,
          explanation:
            'Instala servidor, utilitários `psql`/`pg_isready` e pooler PgBouncer.',
        },
        verificationCriteria: [
          '`pg_isready -h 127.0.0.1 -p 5432` devolve `accepting connections`.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'PostgreSQL + PgBouncer',
        title: 'Aplicar Tuning de Memória, SCRAM-SHA-256 e Pooling Transacional',
        description:
          'Configurar autenticação moderna `scram-sha-256`, timeout defensivo de transações ociosas e pool mode `transaction` no PgBouncer.',
        code: {
          title: 'Hardening PostgreSQL e Config PgBouncer (SQL + INI)',
          language: 'sql',
          code: `-- Em psql como superuser: garantir encriptação moderna de passwords e proteção contra transações presas
ALTER SYSTEM SET password_encryption = 'scram-sha-256';
ALTER SYSTEM SET idle_in_transaction_session_timeout = '5min';
ALTER SYSTEM SET shared_buffers = '2GB';
SELECT pg_reload_conf();

-- Criar role aplicacional sem privilégios de superuser
CREATE ROLE app_user WITH LOGIN PASSWORD 'TrocarPasswordSegura!';
CREATE DATABASE app_prod OWNER app_user;`,
          explanation:
            'Ajusta parâmetros via `ALTER SYSTEM` (gravados em `postgresql.auto.conf`) sem editar manualmente o ficheiro principal.',
        },
        verificationCriteria: [
          '`SHOW password_encryption;` retorna `scram-sha-256`.',
          '`SHOW idle_in_transaction_session_timeout;` retorna `5min`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'psql + EXPLAIN ANALYZE',
        title: 'Testar Índice B-Tree, Plano de Execução e Integridade Referencial',
        description:
          'Criar tabela de teste com 100.000 linhas, adicionar índice composto e confirmar transição de `Seq Scan` para `Index Only Scan`.',
        code: {
          title: 'Teste de Performance de Índices com EXPLAIN (ANALYZE, BUFFERS) (SQL)',
          language: 'sql',
          code: `CREATE TABLE perf_orders (
  order_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id INT NOT NULL,
  status VARCHAR(16) NOT NULL,
  total_eur NUMERIC(10,2) NOT NULL
);

INSERT INTO perf_orders (customer_id, status, total_eur)
SELECT (g % 5000) + 1, CASE WHEN g % 10 = 0 THEN 'PAID' ELSE 'NEW' END, (g % 300) + 10.50
FROM generate_series(1, 100000) AS g;

CREATE INDEX idx_perf_orders_cust_status ON perf_orders (customer_id, status) INCLUDE (total_eur);
VACUUM ANALYZE perf_orders;

EXPLAIN (ANALYZE, BUFFERS)
SELECT customer_id, SUM(total_eur)
FROM perf_orders
WHERE customer_id = 42 AND status = 'PAID'
GROUP BY customer_id;`,
          explanation:
            'Verifica na prática o efeito do `INCLUDE` (Covering Index) eliminando Heap Fetches no plano real de execução.',
        },
        verificationCriteria: [
          'O plano de execução mostra `Index Only Scan using idx_perf_orders_cust_status` e `Heap Fetches: 0`.',
        ],
      },
    ],
  },

  'data-warehousing': {
    title: 'Laboratório OLAP Colunar com ClickHouse e DuckDB',
    summary:
      'Instalação de ClickHouse e DuckDB para modelar Star Schemas, testar tabelas SCD Tipo 2 e medir velocidades de leitura colunar sobre milhões de linhas.',
    applications: ['ClickHouse Server/Client', 'DuckDB CLI'],
    environmentNotes:
      'Executa facilmente em qualquer máquina Linux/macOS/Docker com 2 GB de RAM livres.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'ClickHouse + DuckDB',
        title: 'Instalar ClickHouse via Docker e DuckDB CLI Nativo',
        description:
          'Subir uma instância ClickHouse Server local e instalar o binário único do DuckDB para exploração instantânea de ficheiros Parquet.',
        code: {
          title: 'Instalação ClickHouse Container e DuckDB CLI (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Subir ClickHouse Server com porta HTTP 8123 e nativa 9000
docker run -d --name clickhouse-dw \\
  -p 8123:8123 -p 9000:9000 \\
  -e CLICKHOUSE_DB=dw_gold \\
  -e CLICKHOUSE_USER=analyst -e CLICKHOUSE_PASSWORD=dw_pass \\
  clickhouse/clickhouse-server:24.10

# Instalar DuckDB CLI standalone
curl -fsSL https://install.duckdb.org | sh`,
          explanation:
            'Combina motor OLAP servidor (ClickHouse) com motor in-process portátil (DuckDB).',
        },
        verificationCriteria: [
          '`curl -fsS "http://localhost:8123/ping"` devolve `Ok.`.',
          '`duckdb --version` exibe a versão instalada.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'ClickHouse DW',
        title: 'Configurar Tabela Colunar `MergeTree` e Ordenação por Chave Analítica',
        description:
          'Criar tabela de factos particionada por mês (`toYYYYMM`) com `ORDER BY` otimizado para filtragem e compressão ZSTD.',
        code: {
          title: 'DDL Analítico ClickHouse com Compressão ZSTD e Particionamento (SQL)',
          language: 'sql',
          code: `CREATE TABLE dw_gold.fact_sales_col (
  sale_date Date,
  store_id UInt32,
  category LowCardinality(String),
  amount_eur Decimal(12, 2) CODEC(ZSTD(3)),
  units UInt16
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(sale_date)
ORDER BY (store_id, category, sale_date);`,
          explanation:
            'Uso de `LowCardinality(String)` e chave primária esparsa `(store_id, category, sale_date)` reduz drasticamente I/O nas agregações.',
        },
        verificationCriteria: [
          '`SHOW CREATE TABLE dw_gold.fact_sales_col` confirma motor `MergeTree` e partição mensal.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'ClickHouse Client',
        title: 'Inserir 5 Milhões de Linhas Sintéticas e Medir Latência OLAP',
        description:
          'Povoar 5 milhões de registos usando a função nativa `numbers()` e auditar o rácio de compressão e tempo de agregação.',
        code: {
          title: 'Benchmark de Inserção e Query Analítica no ClickHouse (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

docker exec -i clickhouse-dw clickhouse-client -u analyst --password dw_pass -q "
  INSERT INTO dw_gold.fact_sales_col
  SELECT addDays(toDate('2026-01-01'), number % 365),
         (number % 120) + 1,
         arrayElement(['Eletronica','Casa','Moda','Desporto'], (number % 4) + 1),
         toDecimal64((number % 250) + 9.99, 2),
         (number % 5) + 1
  FROM numbers(5000000);

  SELECT category, count() AS linhas, sum(amount_eur) AS receita_total
  FROM dw_gold.fact_sales_col
  GROUP BY category
  ORDER BY receita_total DESC;
"`,
          explanation:
            'Permite comprovar na prática o desempenho sub-segundo de motores colunares sobre milhões de linhas.',
        },
        verificationCriteria: [
          'A query agregada sobre 5 milhões de linhas conclui tipicamente abaixo de 150 ms.',
          'Consultar `system.parts` mostra rácio de compressão elevada em disco.',
        ],
      },
    ],
  },

  'business-intelligence': {
    title: 'Stack de Observabilidade & Dashboards (Prometheus + Grafana)',
    summary:
      'Provisionamento completo com Dashboards-as-Code no Grafana, recolha de métricas no Prometheus e validação de expressões PromQL.',
    applications: ['Prometheus', 'Grafana OSS', 'Promtool'],
    environmentNotes:
      'Executa via Docker Compose utilizando portas padrão `9090` (Prometheus) e `3000` (Grafana).',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Prometheus + Grafana',
        title: 'Subir Prometheus e Grafana com Provisionamento Declarativo',
        description:
          'Criar stack Compose montando configurações de scrape do Prometheus e ficheiros de provisionamento automático de datasources no Grafana.',
        code: {
          title: 'compose-observability.yaml — Prometheus + Grafana',
          language: 'yaml',
          code: `services:
  prometheus:
    image: prom/prometheus:v3.0.1
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
    ports: ["9090:9090"]

  grafana:
    image: grafana/grafana-oss:11.4.0
    depends_on: [prometheus]
    environment:
      GF_SECURITY_ADMIN_USER: admin
      GF_SECURITY_ADMIN_PASSWORD: admin_password
    volumes:
      - ./grafana-datasources.yaml:/etc/grafana/provisioning/datasources/ds.yaml:ro
    ports: ["3000:3000"]`,
          explanation:
            'Evita configuração manual via UI ao provisionar ligações automaticamente no arranque.',
        },
        verificationCriteria: [
          'Interface Prometheus acessível em `http://localhost:9090` e Grafana em `http://localhost:3000`.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Prometheus + Grafana Provisioning',
        title: 'Definir `prometheus.yml` e Datasource Grafana YAML',
        description:
          'Configurar o scrape self-monitoring do Prometheus e ligar automaticamente o datasource no Grafana com método POST.',
        code: {
          title: 'grafana-datasources.yaml & prometheus.yml',
          language: 'yaml',
          code: `# grafana-datasources.yaml
apiVersion: 1
datasources:
  - name: Prometheus-Prod
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true

# prometheus.yml (ficheiro separado)
# global:
#   scrape_interval: 15s
# scrape_configs:
#   - job_name: 'prometheus'
#     static_configs:
#       - targets: ['localhost:9090']`,
          explanation:
            'Garante reprodutibilidade GitOps de fontes de dados e intervalos de recolha.',
        },
        verificationCriteria: [
          'No Grafana -> Connections -> Data sources, `Prometheus-Prod` aparece marcado como `default`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Promtool + API Prometheus',
        title: 'Validar Sintaxe de Regras e Testar Consultas PromQL via API',
        description:
          'Confirmar alvos saudáveis (`up == 1`) e validar sintaxe das expressões PromQL antes de criar alertas.',
        code: {
          title: 'Testes CLI de Configuração e Consulta PromQL (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Validar sintaxe do ficheiro prometheus.yml dentro do contentor
docker exec prometheus promtool check config /etc/prometheus/prometheus.yml

# Consultar targets ativos via API HTTP
curl -fsS 'http://localhost:9090/api/v1/query?query=up' | jq '.data.result[] | {job: .metric.job, value: .value[1]}'`,
          explanation:
            'Usa `promtool` para detetar erros de YAML/PromQL antes de recarregar em produção e consulta a API HTTP v1.',
        },
        verificationCriteria: [
          '`promtool check config` imprime `SUCCESS: ... is valid prometheus config file syntax`.',
          'Query `up` devolve valor `"1"`.',
        ],
      },
    ],
  },

  'linux-infraestrutura': {
    title: 'Ferramentas de Administração, Storage LVM e Segurança Linux',
    summary:
      'Instalação do kit essencial de diagnóstico (`sysstat`, `lsof`, `tcpdump`, `nftables`), configuração declarativa de serviços `systemd` e testes de performance e rede.',
    applications: ['systemd', 'LVM2', 'nftables', 'sysstat / iostat / ss'],
    environmentNotes:
      'Aplicável a qualquer distribuição Linux empresarial (RHEL/Rocky/AlmaLinux 9+ ou Debian/Ubuntu 22.04/24.04).',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Kit Operacional Linux',
        title: 'Instalar Utilitários de Diagnóstico, LVM2 e Firewall `nftables`',
        description:
          'Garantir presença das ferramentas padrão de resposta a incidentes (`sysstat`, `lsof`, `tcpdump`, `iotop`, `chrony`) e gestão de volumes.',
        code: {
          title: 'Instalação Pacotes Base de Infraestrutura (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Debian / Ubuntu
sudo apt-get update
sudo apt-get install -y sysstat lsof tcpdump iproute2 nftables lvm2 chrony

# Ativar recolha histórica do sysstat (sar) e sincronização de relógio
sudo sed -i 's/ENABLED="false"/ENABLED="true"/' /etc/default/sysstat || true
sudo systemctl enable --now sysstat chrony nftables`,
          explanation:
            'Prepara o servidor com telemetria local de CPU/I/O histórica (`sar`), inspeção de sockets e NTP preciso.',
        },
        verificationCriteria: [
          '`systemctl is-active chrony nftables` devolve `active`.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'systemd + sysctl',
        title: 'Criar Serviço Systemd Hardened e Aplicar Perfil Kernel `sysctl`',
        description:
          'Criar um unit file isolado com restrições de privilégios (`NoNewPrivileges`, `ProtectSystem=strict`) e recarregar o daemon systemd.',
        code: {
          title: '/etc/systemd/system/worker-health.service — Unit Hardened (INI)',
          language: 'ini',
          code: `[Unit]
Description=Worker de Telemetria Interna
After=network-online.target

[Service]
Type=simple
User=nobody
ExecStart=/usr/bin/python3 -m http.server 9199 --bind 127.0.0.1
Restart=on-failure
RestartSec=5s
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
MemoryMax=256M

[Install]
WantedBy=multi-user.target`,
          explanation:
            'Demonstra aplicação prática de limites `cgroups` (`MemoryMax`) e sandboxing nativo do systemd.',
        },
        verificationCriteria: [
          '`sudo systemd-analyze verify /etc/systemd/system/worker-health.service` termina sem erros.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Diagnóstico 60s & Rede',
        title: 'Executar Bateria Rápida de Saúde CPU, PSI, I/O e Sockets',
        description:
          'Testar o funcionamento real da firewall, sincronização NTP, pressão PSI e estado do novo serviço systemd.',
        code: {
          title: 'Verificação Completa de Saúde do Servidor Linux (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

sudo systemctl daemon-reload
sudo systemctl enable --now worker-health.service

# Verificar pontuação de segurança do serviço e métricas de sistema
systemd-analyze security worker-health.service | tail -n 5
chronyc tracking | grep -E "System time|Leap status"
iostat -xz 1 2
ss -tulnp | grep 9199`,
          explanation:
            'Valida sincronismo horário, latência real de disco (`await` no `iostat`), estado de escuta da porta e postura de segurança da unidade.',
        },
        verificationCriteria: [
          'Porta `127.0.0.1:9199` listada em `LISTEN` no `ss -tulnp`.',
          'Pontuação `systemd-analyze security` indica nível `SAFE` ou `OK`.',
        ],
      },
    ],
  },
};
