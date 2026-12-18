import { ModuleSetupEnrichment } from './setupDetailsTypes';

export const SETUP_DETAILS_01_08: Record<string, ModuleSetupEnrichment> = {
  'arquiteturas-dados': {
    downloadableAssets: [
      {
        id: 'mod01-compose',
        filename: 'docker-compose.yaml',
        label: 'Stack Lakehouse (MinIO + Iceberg REST + Trino)',
        category: 'Docker Compose',
        description:
          'Levanta o armazenamento S3 local (MinIO), o catálogo Apache Iceberg REST e o coordenador SQL Trino em rede isolada.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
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
      },
      {
        id: 'mod01-config',
        filename: 'iceberg.properties',
        label: 'Conector Trino -> Iceberg REST -> MinIO',
        category: 'Configuração',
        description:
          'Coloque este ficheiro dentro da pasta ./trino-catalog/ antes de arrancar o Docker Compose.',
        language: 'properties',
        runHint: 'mkdir -p trino-catalog && mv iceberg.properties trino-catalog/ && docker compose restart trino',
        content: `connector.name=iceberg
iceberg.catalog.type=rest
iceberg.rest-catalog.uri=http://iceberg-rest:8181
fs.native-s3.enabled=true
s3.endpoint=http://minio:9000
s3.path-style-access=true
s3.region=us-east-1
s3.aws-access-key=admin
s3.aws-secret-key=password123`,
      },
      {
        id: 'mod01-verify',
        filename: 'verify-lakehouse.sh',
        label: 'Script de Instalação DuckDB CLI & Teste Lakehouse',
        category: 'Teste & Validação',
        description:
          'Valida catálogos no Trino, cria namespace/tabela Iceberg e testa Time Travel automaticamente.',
        language: 'bash',
        runHint: 'chmod +x verify-lakehouse.sh && ./verify-lakehouse.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
docker exec -i trino trino --execute "SHOW CATALOGS;"
docker exec -i trino trino --execute "
CREATE SCHEMA IF NOT EXISTS iceberg.silver;
CREATE TABLE IF NOT EXISTS iceberg.silver.pedidos (id BIGINT, valor DOUBLE) WITH (format='PARQUET');
INSERT INTO iceberg.silver.pedidos VALUES (1, 120.50), (2, 89.90);
SELECT * FROM iceberg.silver.pedidos;
SELECT snapshot_id, committed_at FROM iceberg.silver.\\"pedidos\\$snapshots\\";
"`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'mkdir -p lab-lakehouse/trino-catalog && cd lab-lakehouse',
            executionMode: 'Terminal local do anfitrião (Linux, macOS ou WSL2)',
            purpose: 'Cria a diretoria raiz do laboratório e a subpasta montada como volume de catálogos no Trino.',
            expectedResult: 'Pasta lab-lakehouse/trino-catalog criada e shell posicionado dentro da pasta do lab.',
          },
          {
            command: 'docker compose -f compose-lakehouse.yaml up -d',
            executionMode: 'Terminal local via Docker Compose v2 (em background `-d`)',
            purpose: 'Descarrega as imagens MinIO, Iceberg REST e Trino e cria a rede bridge isolada entre os três serviços.',
            expectedResult: '3 contentores iniciados (Status: Started / Up) com portas 9000, 9001, 8181 e 8080 expostas.',
          },
          {
            command: 'docker compose -f compose-lakehouse.yaml ps',
            executionMode: 'Terminal local para inspeção do ciclo de vida dos contentores',
            purpose: 'Lista o estado em tempo real de cada serviço do Compose e confirma que nenhum contentor reiniciou em loop.',
            expectedResult: 'Todos os 3 serviços com estado `Up` sem códigos de saída de erro.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'docker compose -f compose-lakehouse.yaml restart trino',
            executionMode: 'Terminal local comunicando com o daemon Docker',
            purpose: 'Reinicia apenas o contentor Trino para carregar o ficheiro `trino-catalog/iceberg.properties` no arranque.',
            expectedResult: 'Contentor `trino` reiniciado em ~5–10 segundos pronto a aceitar ligações JDBC/CLI na porta 8080.',
          },
          {
            command: 'docker exec -i trino trino --execute "SHOW CATALOGS;"',
            executionMode: 'Execução remota dentro do contentor `trino` via `docker exec` usando o Trino CLI nativo',
            purpose: 'Abre uma sessão SQL rápida no coordenador Trino e lista os catálogos registados em memória.',
            expectedResult: 'Saída tabular com `"iceberg"` e `"system"` confirmando a ligação ao Iceberg REST e MinIO.',
          },
        ],
      },
      Testar: {
        commandDetails: [
          {
            command: 'docker exec -i trino trino --execute "CREATE SCHEMA IF NOT EXISTS iceberg.silver;"',
            executionMode: 'Execução SQL dentro do contentor `trino`',
            purpose: 'Cria o namespace lógico `silver` no catálogo Apache Iceberg apontando para o bucket S3 no MinIO.',
            expectedResult: 'Resposta `CREATE SCHEMA` sem erro de permissões S3.',
          },
          {
            command: 'docker exec -i trino trino --execute "INSERT INTO iceberg.silver.pedidos VALUES (1, 120.50);"',
            executionMode: 'Execução SQL transacional ACID via Trino',
            purpose: 'Grava um novo ficheiro Parquet no MinIO e gera um snapshot atómico no catálogo Iceberg.',
            expectedResult: 'Resposta `INSERT: 1 row` com registo de novo `snapshot_id`.',
          },
          {
            command: 'docker exec -i trino trino --execute "SELECT snapshot_id, committed_at FROM iceberg.silver.\\"pedidos\\$snapshots\\";"',
            executionMode: 'Consulta à tabela virtual de metadados Iceberg (`$snapshots`) no Trino',
            purpose: 'Inspeciona o histórico imutável de commits ACID disponíveis para Time Travel (`FOR VERSION AS OF`).',
            expectedResult: 'Lista cronológica de `snapshot_id` com timestamp exato para reverter ou auditar versões anteriores.',
          },
        ],
      },
    },
  },

  'engenharia-dados': {
    downloadableAssets: [
      {
        id: 'mod02-compose',
        filename: 'docker-compose.yaml',
        label: 'PostgreSQL Destino + Adminer (Lab ETL/ELT)',
        category: 'Docker Compose',
        description:
          'Fornece uma base de dados PostgreSQL limpa e interface web Adminer (porta 8082) para testar cargas ELT com dbt e DuckDB.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  postgres-dw:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: etl_user
      POSTGRES_PASSWORD: etl_password
      POSTGRES_DB: analytics_dw
    ports: ["5432:5432"]
  adminer:
    image: adminer:4
    depends_on: [postgres-dw]
    ports: ["8082:8080"]`,
      },
      {
        id: 'mod02-install',
        filename: 'setup-elt-tools.sh',
        label: 'Instalador Isolado dbt Core + DuckDB + Ruff',
        category: 'Script Instalação',
        description:
          'Cria um ambiente virtual Python `.venv-elt` e instala dbt-duckdb, DuckDB e bibliotecas de qualidade de dados.',
        language: 'bash',
        runHint: 'chmod +x setup-elt-tools.sh && ./setup-elt-tools.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
python3 -m venv .venv-elt
source .venv-elt/bin/activate
pip install --upgrade pip
pip install dbt-duckdb duckdb==1.2.0 ruff
dbt --version && duckdb --version`,
      },
      {
        id: 'mod02-verify',
        filename: 'verify-dbt-pipeline.sh',
        label: 'Script de Execução & Testes dbt (run + test)',
        category: 'Teste & Validação',
        description:
          'Valida a sintaxe do projeto dbt, materializa modelos e corre testes de integridade (`not_null`, `unique`).',
        language: 'bash',
        runHint: 'source .venv-elt/bin/activate && bash verify-dbt-pipeline.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
dbt debug
dbt run
dbt test`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'python3 -m venv .venv-elt && source .venv-elt/bin/activate',
            executionMode: 'Terminal local (criação e ativação de ambiente virtual Python isolado)',
            purpose: 'Isola as dependências de engenharia de dados do Python do sistema para evitar conflitos de versões.',
            expectedResult: 'Prompt do terminal passa a mostrar `(.venv-elt)` como prefixo.',
          },
          {
            command: 'pip install dbt-duckdb duckdb apache-airflow',
            executionMode: 'Dentro do ambiente virtual `.venv-elt` ativado',
            purpose: 'Instala o adaptador dbt para DuckDB (transformação SQL modular), o motor DuckDB e o orquestrador Airflow.',
            expectedResult: 'Instalação concluída sem erros; binários `dbt`, `duckdb` e `airflow` disponíveis no PATH do venv.',
          },
          {
            command: 'dbt --version && duckdb --version',
            executionMode: 'Terminal local dentro do venv',
            purpose: 'Confirma que o CLI do dbt e o plugin `duckdb` foram registados corretamente.',
            expectedResult: 'Imprime versão do `Core` e `Plugins: duckdb` sem exceções.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'dbt init lab_elt --skip-profile-setup',
            executionMode: 'Terminal local na pasta de trabalho do laboratório',
            purpose: 'Gera a árvore padrão de projeto dbt (`models/`, `tests/`, `dbt_project.yml`).',
            expectedResult: 'Pasta `lab_elt/` criada com modelos iniciais prontos a editar.',
          },
          {
            command: 'dbt debug',
            executionMode: 'Dentro da pasta `lab_elt/` após criar `~/.dbt/profiles.yml`',
            purpose: 'Valida se o perfil de ligação ao ficheiro `dev.duckdb` e o `dbt_project.yml` estão válidos.',
            expectedResult: 'Linha final `All checks passed!` indicando ligação funcional ao motor analítico.',
          },
        ],
      },
      Testar: {
        commandDetails: [
          {
            command: 'dbt run',
            executionMode: 'Dentro da pasta `lab_elt/` no venv ativado',
            purpose: 'Compila o grafo DAG SQL (refs) e materializa views/tabelas diretamente no DuckDB local.',
            expectedResult: 'Estado `PASS` para todos os modelos executados e contagem de tabelas criadas.',
          },
          {
            command: 'dbt test',
            executionMode: 'Dentro da pasta `lab_elt/` logo após `dbt run`',
            purpose: 'Executa asserções de qualidade (`unique`, `not_null`, `accepted_values`) sobre as tabelas geradas.',
            expectedResult: 'Todos os testes com resultado `PASS` e zero violações de contrato de dados.',
          },
        ],
      },
    },
  },

  'apache-kafka': {
    downloadableAssets: [
      {
        id: 'mod03-compose',
        filename: 'docker-compose.yaml',
        label: 'Kafka 3.9 KRaft (Zero ZooKeeper) + Kafka UI',
        category: 'Docker Compose',
        description:
          'Levanta um broker Apache Kafka em modo KRaft nativo (porta 9092) + interface gráfica Kafka UI (porta 8085) para inspecionar tópicos e consumer lag.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  kafka:
    image: apache/kafka:3.9.0
    container_name: kafka-kraft
    ports: ["9092:9092"]
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_LISTENERS: PLAINTEXT://:9092,CONTROLLER://:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9092
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@localhost:9093
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1
  kafka-ui:
    image: provectuslabs/kafka-ui:latest
    depends_on: [kafka]
    ports: ["8085:8080"]
    environment:
      KAFKA_CLUSTERS_0_NAME: local-kraft
      KAFKA_CLUSTERS_0_BOOTSTRAPSERVERS: kafka:9092`,
      },
      {
        id: 'mod03-install',
        filename: 'install-kcat.sh',
        label: 'Instalação CLI kcat + Ferramentas Kafka',
        category: 'Script Instalação',
        description:
          'Instala o `kcat` (antigo kafkacat) em Ubuntu/Debian/macOS para produzir, consumir e inspecionar metadados em segundos.',
        language: 'bash',
        runHint: 'chmod +x install-kcat.sh && ./install-kcat.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
if command -v apt-get >/dev/null; then
  sudo apt-get update && sudo apt-get install -y kcat jq
elif command -v brew >/dev/null; then
  brew install kcat jq
fi
kcat -V`,
      },
      {
        id: 'mod03-verify',
        filename: 'verify-kafka-topic.sh',
        label: 'Teste E2E de Tópico, Partições & Consumer Lag',
        category: 'Teste & Validação',
        description:
          'Cria um tópico com 3 partições no contentor `kafka-kraft`, envia eventos com chave e lê os offsets resultantes.',
        language: 'bash',
        runHint: 'chmod +x verify-kafka-topic.sh && ./verify-kafka-topic.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
docker exec kafka-kraft /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic pagamentos-eventos --partitions 3 --replication-factor 1
printf 'cli-1:{"id":"tx1","valor":45.0}\ncli-2:{"id":"tx2","valor":99.0}\n' | kcat -P -b localhost:9092 -t pagamentos-eventos -K:
kcat -C -b localhost:9092 -t pagamentos-eventos -o beginning -e -f 'Part:%p Off:%o Key:%k Val:%s\n'`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'curl -LO https://downloads.apache.org/kafka/3.9.0/kafka_2.13-3.9.0.tgz && tar -xzf kafka_2.13-3.9.0.tgz',
            executionMode: 'Terminal local Linux/macOS (alternativa nativa ao Docker Compose descarregável)',
            purpose: 'Descarrega os binários oficiais do Apache Kafka 3.9 e extrai os scripts de gestão (`bin/*.sh`).',
            expectedResult: 'Diretoria `kafka_2.13-3.9.0/` pronta com servidor e utilitários CLI.',
          },
          {
            command: 'sudo apt-get update && sudo apt-get install -y kcat',
            executionMode: 'Terminal Linux com privilégios `sudo` (ou `brew install kcat` em macOS)',
            purpose: 'Instala a ferramenta leve `kcat` escrita em C (`librdkafka`) para depuração instantânea de eventos.',
            expectedResult: '`kcat -V` devolve versão instalada suportando TLS/SASL/JSON.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'KAFKA_CLUSTER_ID="$(bin/kafka-storage.sh random-uuid)"',
            executionMode: 'Terminal dentro da pasta do Kafka (modo KRaft nativo)',
            purpose: 'Gera um UUID único para identificar o cluster KRaft sem necessidade de ZooKeeper.',
            expectedResult: 'Variável de ambiente `KAFKA_CLUSTER_ID` preenchida com identificador base64 válido.',
          },
          {
            command: 'bin/kafka-storage.sh format -t "$KAFKA_CLUSTER_ID" -c config/kraft/server.properties',
            executionMode: 'Terminal antes do primeiro arranque do broker',
            purpose: 'Inicializa os diretórios de logs e metadados de partições no disco conforme o ID do cluster.',
            expectedResult: 'Mensagem `Formatting /tmp/kraft-combined-logs with metadata.version ...`.',
          },
          {
            command: 'bin/kafka-server-start.sh -daemon config/kraft/server.properties',
            executionMode: 'Terminal local (arranque em segundo plano `-daemon`)',
            purpose: 'Inicia o processo combinado Controller + Broker na porta padrão `9092`.',
            expectedResult: 'Broker a escutar em `localhost:9092` e pronto para criação de tópicos.',
          },
        ],
      },
      Testar: {
        commandDetails: [
          {
            command: 'bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic encomendas --partitions 3 --replication-factor 1',
            executionMode: 'Terminal local comunicando com o broker na porta 9092',
            purpose: 'Cria o tópico `encomendas` dividido em 3 partições para paralelismo de consumidores.',
            expectedResult: 'Saída `Created topic encomendas.` confirmando registo no quorum KRaft.',
          },
          {
            command: 'echo "cliente-42:compra_confirmada" | kcat -P -b localhost:9092 -t encomendas -K:',
            executionMode: 'Pipeline stdin para produtor `kcat` (`-P`) usando `:` como separador Chave:Valor',
            purpose: 'Publica uma mensagem com chave explícita garantindo que mensagens da mesma chave vão para a mesma partição.',
            expectedResult: 'Evento persistido no log da partição correspondente sem erros de serialização.',
          },
          {
            command: 'kcat -C -b localhost:9092 -t encomendas -o beginning -e -f "Part:%p Off:%o Key:%k Val:%s\\n"',
            executionMode: 'Consumidor `kcat` (`-C`) desde o offset inicial (`-o beginning`) saindo no fim (`-e`)',
            purpose: 'Lê todas as mensagens gravadas exibindo partição física, offset exato, chave e payload.',
            expectedResult: 'Imprime `Part:2 Off:0 Key:cliente-42 Val:compra_confirmada` seguido de fim de partição.',
          },
        ],
      },
    },
  },

  'apache-spark': {
    downloadableAssets: [
      {
        id: 'mod04-compose',
        filename: 'docker-compose.yaml',
        label: 'Cluster Apache Spark (Master + Worker + UI 8080)',
        category: 'Docker Compose',
        description:
          'Levanta um cluster Spark standalone com Spark Master UI na porta 8080 e Worker dedicado para submissão de jobs PySpark.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  spark-master:
    image: apache/spark:3.5.3
    container_name: spark-master
    command: /opt/spark/bin/spark-class org.apache.spark.deploy.master.Master
    ports: ["8080:8080", "7077:7077"]
  spark-worker:
    image: apache/spark:3.5.3
    depends_on: [spark-master]
    command: /opt/spark/bin/spark-class org.apache.spark.deploy.worker.Worker spark://spark-master:7077
    environment:
      SPARK_WORKER_MEMORY: 2G
      SPARK_WORKER_CORES: 2`,
      },
      {
        id: 'mod04-config',
        filename: 'spark-defaults.conf',
        label: 'Configuração Otimizada AQE & Kryo (spark-defaults.conf)',
        category: 'Configuração',
        description:
          'Ativa Adaptive Query Execution (AQE), coalescência dinâmica de partições e serialização Kryo.',
        language: 'properties',
        runHint: 'spark-submit --properties-file spark-defaults.conf job_etl.py',
        content: `spark.sql.adaptive.enabled=true
spark.sql.adaptive.coalescePartitions.enabled=true
spark.sql.adaptive.skewJoin.enabled=true
spark.serializer=org.apache.spark.serializer.KryoSerializer
spark.eventLog.enabled=true
spark.eventLog.dir=file:///tmp/spark-events`,
      },
      {
        id: 'mod04-verify',
        filename: 'verify-spark-aqe.py',
        label: 'Script PySpark de Validação Catalyst & AQE',
        category: 'Teste & Validação',
        description:
          'Executa uma agregação PySpark local e imprime o Plano Físico Catalyst/AdaptiveSparkPlan para confirmar otimizações.',
        language: 'python',
        runHint: 'python3 verify-spark-aqe.py',
        content: `from pyspark.sql import SparkSession
spark = SparkSession.builder.master("local[*]").appName("VerifyAQE").config("spark.sql.adaptive.enabled", "true").getOrCreate()
df = spark.range(0, 100000).withColumn("grp", (spark.range(0, 100000).id % 5))
df.groupBy("grp").count().explain(mode="formatted")
spark.stop()`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'python3 -m venv .venv-spark && source .venv-spark/bin/activate && pip install pyspark==3.5.3 pyarrow',
            executionMode: 'Terminal local com Python 3.10+ e Java 17 instalado (`java -version`)',
            purpose: 'Instala PySpark e PyArrow (vetorização Arrow/Pandas UDFs) num ambiente virtual limpo.',
            expectedResult: '`pyspark --version` e `spark-submit` funcionais no terminal local.',
          },
          {
            command: 'mkdir -p /tmp/spark-events',
            executionMode: 'Terminal local (filesystem Linux/macOS)',
            purpose: 'Cria a diretoria exigida pelo Event Log caso o History Server seja ativado.',
            expectedResult: 'Diretoria existente com permissões de escrita para o utilizador local.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'cp spark-defaults.conf /opt/spark/conf/spark-defaults.conf',
            executionMode: 'Terminal local ou dentro do contentor Spark Master',
            purpose: 'Aplica Adaptive Query Execution (`spark.sql.adaptive.enabled=true`) e Kryo por omissão em todos os jobs.',
            expectedResult: 'Todos os `spark-submit` subsequentes herdam AQE e Event Log sem repetir flags na linha de comandos.',
          },
        ],
        expectedOutput: `spark.sql.adaptive.enabled=true
spark.sql.adaptive.coalescePartitions.enabled=true
spark.serializer=org.apache.spark.serializer.KryoSerializer`,
      },
      Testar: {
        commandDetails: [
          {
            command: 'spark-submit --master "local[*]" verify-spark-aqe.py',
            executionMode: 'Terminal local usando todos os núcleos CPU (`local[*]`)',
            purpose: 'Submete o job PySpark, compila o plano lógico no Catalyst e imprime o Plano Físico com `AdaptiveSparkPlan`.',
            expectedResult: 'Plano físico impresso sem erros Java/Python exibindo `AdaptiveSparkPlan` e `HashAggregate`.',
          },
        ],
      },
    },
  },

  'bases-dados-relacionais': {
    downloadableAssets: [
      {
        id: 'mod05-compose',
        filename: 'docker-compose.yaml',
        label: 'PostgreSQL 17 + PgBouncer (Pool de Ligações)',
        category: 'Docker Compose',
        description:
          'Sobe PostgreSQL 17 Alpine com `pg_stat_statements` e um proxy PgBouncer na porta 6432 pronto para testes de concorrência.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  postgres:
    image: postgres:17-alpine
    container_name: pg-lab
    command: ["postgres", "-c", "shared_preload_libraries=pg_stat_statements"]
    environment:
      POSTGRES_USER: dba
      POSTGRES_PASSWORD: lab_password
      POSTGRES_DB: core_db
    ports: ["5432:5432"]
  pgbouncer:
    image: edoburu/pgbouncer:latest
    depends_on: [postgres]
    environment:
      DB_HOST: postgres
      DB_USER: dba
      DB_PASSWORD: lab_password
      DB_NAME: core_db
      POOL_MODE: transaction
    ports: ["6432:5432"]`,
      },
      {
        id: 'mod05-config',
        filename: 'hardening-and-tuning.sql',
        label: 'Script SQL Hardening & pg_stat_statements',
        category: 'Configuração',
        description:
          'Ativa logging de queries lentas (>200ms), timeouts de proteção e extensão `pg_stat_statements`.',
        language: 'sql',
        runHint: 'docker exec -i pg-lab psql -U dba -d core_db < hardening-and-tuning.sql',
        content: `CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
ALTER SYSTEM SET log_min_duration_statement = '200ms';
ALTER SYSTEM SET lock_timeout = '3s';
ALTER SYSTEM SET idle_in_transaction_session_timeout = '30s';
SELECT pg_reload_conf();`,
      },
      {
        id: 'mod05-verify',
        filename: 'test-index-explain.sql',
        label: 'Benchmark SQL: Seq Scan vs. Index Scan (EXPLAIN ANALYZE)',
        category: 'Teste & Validação',
        description:
          'Cria 100.000 registos sintéticos, mede o custo sem índice vs. com índice B-Tree composto e mostra os buffers lidos.',
        language: 'sql',
        runHint: 'docker exec -i pg-lab psql -U dba -d core_db < test-index-explain.sql',
        content: `CREATE TABLE IF NOT EXISTS faturas (id BIGSERIAL PRIMARY KEY, cliente_id INT, estado TEXT, total NUMERIC);
INSERT INTO faturas (cliente_id, estado, total)
SELECT (random()*5000)::int, CASE WHEN random()<0.2 THEN 'PENDENTE' ELSE 'PAGA' END, (random()*500)::numeric(10,2)
FROM generate_series(1, 100000);
ANALYZE faturas;
CREATE INDEX IF NOT EXISTS idx_faturas_cli_estado ON faturas (cliente_id, estado);
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM faturas WHERE cliente_id = 42 AND estado = 'PENDENTE';`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'sudo apt-get update && sudo apt-get install -y postgresql postgresql-contrib pgbouncer',
            executionMode: 'Terminal Linux Ubuntu/Debian com `sudo` (alternativa nativa ao Docker Compose)',
            purpose: 'Instala o servidor PostgreSQL, extensões contrib (`pg_stat_statements`) e o connection pooler PgBouncer.',
            expectedResult: 'Serviço `postgresql` ativo (`systemctl status postgresql`) e cliente `psql` disponível.',
          },
          {
            command: 'psql --version && pg_isready',
            executionMode: 'Terminal local (verificação de disponibilidade do socket TCP/Unix)',
            purpose: 'Confirma versão instalada e verifica se o daemon PostgreSQL está a aceitar conexões.',
            expectedResult: 'Imprime `/var/run/postgresql:5432 - accepting connections`.',
          },
        ],
        expectedOutput: `psql (PostgreSQL) 17.x
/var/run/postgresql:5432 - accepting connections`,
      },
      Configurar: {
        commandDetails: [
          {
            command: 'psql -U postgres -c "ALTER SYSTEM SET log_min_duration_statement = \'200ms\';"',
            executionMode: 'Cliente `psql` ligado como superutilizador (ou via `docker exec -i pg-lab psql`)',
            purpose: 'Regista automaticamente nos logs todas as queries que demorem mais de 200 ms para posterior otimização.',
            expectedResult: 'Resposta `ALTER SYSTEM` gravando a diretiva em `postgresql.auto.conf`.',
          },
          {
            command: 'psql -U postgres -c "SELECT pg_reload_conf();"',
            executionMode: 'Cliente `psql`',
            purpose: 'Recarrega configurações dinâmicas sem reiniciar a base de dados nem derrubar sessões ativas.',
            expectedResult: 'Devolve `t` (true) confirmando que as definições entraram em vigor.',
          },
        ],
      },
      Testar: {
        commandDetails: [
          {
            command: 'EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM faturas WHERE cliente_id = 42 AND estado = \'PENDENTE\';',
            executionMode: 'Sessão SQL `psql` (executa realmente a query e mede I/O de páginas 8KB)',
            purpose: 'Compara o plano escolhido pelo otimizador: verifica `Index Scan` em vez de `Seq Scan` e `Buffers: shared hit`.',
            expectedResult: 'Execução < 1 ms utilizando `idx_faturas_cli_estado` com apenas 3–5 páginas lidas em RAM.',
          },
        ],
      },
    },
  },

  'data-warehousing': {
    downloadableAssets: [
      {
        id: 'mod06-compose',
        filename: 'docker-compose.yaml',
        label: 'ClickHouse OLAP Server (Portas HTTP 8123 & Native 9000)',
        category: 'Docker Compose',
        description:
          'Sobe um nó ClickHouse pronto para testar tabelas `MergeTree`, compressão ZSTD e agregações analíticas de milhões de linhas.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  clickhouse:
    image: clickhouse/clickhouse-server:24.12-alpine
    container_name: clickhouse-dw
    ports: ["8123:8123", "9000:9000"]
    ulimits:
      nofile:
        soft: 262144
        hard: 262144`,
      },
      {
        id: 'mod06-config',
        filename: 'schema-star-clickhouse.sql',
        label: 'DDL Tabela Analítica MergeTree + Particionamento Mensal',
        category: 'Configuração',
        description:
          'Cria a tabela `fact_eventos` otimizada por `ORDER BY (tenant_id, event_date)` e codec de compressão `ZSTD(3)`.',
        language: 'sql',
        runHint: 'docker exec -i clickhouse-dw clickhouse-client --multiquery < schema-star-clickhouse.sql',
        content: `CREATE DATABASE IF NOT EXISTS dw;
CREATE TABLE IF NOT EXISTS dw.fact_eventos (
  tenant_id UInt32,
  event_date Date,
  categoria LowCardinality(String),
  valor Float64 CODEC(ZSTD(3))
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(event_date)
ORDER BY (tenant_id, event_date, categoria);`,
      },
      {
        id: 'mod06-verify',
        filename: 'benchmark-clickhouse.sql',
        label: 'Inserção de 1 Milhão de Linhas & Query Analítica',
        category: 'Teste & Validação',
        description:
          'Gera 1M de linhas sintéticas diretamente no ClickHouse e mede latência de agregação + rácio de compressão em disco.',
        language: 'sql',
        runHint: 'docker exec -i clickhouse-dw clickhouse-client --multiquery < benchmark-clickhouse.sql',
        content: `INSERT INTO dw.fact_eventos
SELECT number % 100, addDays(toDate('2025-01-01'), number % 90), if(number % 3 = 0, 'CLOUD', 'REDE'), (number % 500) * 1.25
FROM numbers(1000000);
SELECT categoria, count() AS eventos, round(sum(valor), 2) AS total FROM dw.fact_eventos GROUP BY categoria;`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'docker run -d --name clickhouse-dw -p 8123:8123 -p 9000:9000 clickhouse/clickhouse-server:24.12-alpine',
            executionMode: 'Terminal local via Docker Engine',
            purpose: 'Arranca o motor colunar ClickHouse expondo API HTTP (`8123`) e protocolo binário nativo (`9000`).',
            expectedResult: 'Contentor `clickhouse-dw` em execução respondendo a `curl http://localhost:8123/ping` com `Ok.`.',
          },
          {
            command: 'curl -fsSL https://install.duckdb.org | sh',
            executionMode: 'Terminal local Linux/macOS',
            purpose: 'Instala o binário único do DuckDB CLI para consultas locais sobre ficheiros Parquet e iceberg.',
            expectedResult: 'Binário `~/.duckdb/cli/latest/duckdb` pronto a correr.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'docker exec -i clickhouse-dw clickhouse-client --multiquery < schema-star-clickhouse.sql',
            executionMode: 'Execução via cliente ClickHouse dentro do contentor redirecionando o ficheiro DDL',
            purpose: 'Cria a tabela colunar `MergeTree` definindo a chave de ordenação primária (que atua como índice esparso).',
            expectedResult: 'Tabela `dw.fact_eventos` criada com compressão ZSTD e partições mensais automáticas.',
          },
        ],
      },
      Testar: {
        commandDetails: [
          {
            command: 'docker exec -i clickhouse-dw clickhouse-client --multiquery < benchmark-clickhouse.sql',
            executionMode: 'Execução de carga sintética e consulta OLAP via `clickhouse-client`',
            purpose: 'Insere 1.000.000 de linhas com `numbers()` e executa agregação `GROUP BY` medindo velocidade colunar.',
            expectedResult: 'Inserção e agregação concluídas em dezenas de milissegundos com soma exata por categoria.',
          },
        ],
      },
    },
  },

  'business-intelligence': {
    downloadableAssets: [
      {
        id: 'mod07-compose',
        filename: 'docker-compose.yaml',
        label: 'Stack Observabilidade & BI (Prometheus + Grafana)',
        category: 'Docker Compose',
        description:
          'Levanta Prometheus (porta 9090) e Grafana (porta 3000) com provisioning automático de datasource via ficheiros locais.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  prometheus:
    image: prom/prometheus:v3.1.0
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
    ports: ["9090:9090"]
  grafana:
    image: grafana/grafana:11.4.0
    depends_on: [prometheus]
    environment:
      GF_SECURITY_ADMIN_PASSWORD: admin
    volumes:
      - ./grafana-datasources.yaml:/etc/grafana/provisioning/datasources/datasources.yaml:ro
    ports: ["3000:3000"]`,
      },
      {
        id: 'mod07-prom-config',
        filename: 'prometheus.yml',
        label: 'Configuração Scrape Prometheus (prometheus.yml)',
        category: 'Configuração',
        description:
          'Define o intervalo de recolha (15s) e o alvo de auto-monitorização do próprio Prometheus.',
        language: 'yaml',
        runHint: 'Coloque junto do docker-compose.yaml antes de correr docker compose up -d',
        content: `global:
  scrape_interval: 15s
scrape_configs:
  - job_name: "prometheus"
    static_configs:
      - targets: ["localhost:9090"]`,
      },
      {
        id: 'mod07-grafana-ds',
        filename: 'grafana-datasources.yaml',
        label: 'Provisionamento Datasource Grafana (Datasources-as-Code)',
        category: 'Configuração',
        description:
          'Regista automaticamente o Prometheus como fonte de dados por defeito no arranque do Grafana.',
        language: 'yaml',
        runHint: 'Coloque junto do docker-compose.yaml e faça login em http://localhost:3000 (admin/admin)',
        content: `apiVersion: 1
datasources:
  - name: Prometheus-Local
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'docker compose -f compose-observability.yaml up -d',
            executionMode: 'Terminal local com Docker Compose v2',
            purpose: 'Arranca o coletor de séries temporais Prometheus e a plataforma de dashboards Grafana.',
            expectedResult: 'Prometheus acessível em `http://localhost:9090` e Grafana em `http://localhost:3000`.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'docker compose -f compose-observability.yaml restart grafana prometheus',
            executionMode: 'Terminal local após colocar `prometheus.yml` e `grafana-datasources.yaml` na pasta',
            purpose: 'Carrega a configuração declarativa (Datasources-as-Code) evitando configuração manual pela interface web.',
            expectedResult: 'Datasource `Prometheus-Local` aparece marcado como `Default` nas definições do Grafana.',
          },
        ],
        expectedOutput: `level=INFO msg="Completed loading of configuration file" filename=/etc/prometheus/prometheus.yml
Grafana provisioning: datasource "Prometheus-Local" (default) loaded successfully`,
      },
      Testar: {
        commandDetails: [
          {
            command: 'docker exec $(docker ps -qf name=prometheus) promtool check config /etc/prometheus/prometheus.yml',
            executionMode: 'CLI `promtool` executado dentro do contentor Prometheus',
            purpose: 'Valida sintaxe e regras de scrape do ficheiro `prometheus.yml` antes de recarregar.',
            expectedResult: 'Imprime `SUCCESS: /etc/prometheus/prometheus.yml is valid prometheus config file syntax`.',
          },
          {
            command: 'curl -s "http://localhost:9090/api/v1/query?query=up" | head -c 200',
            executionMode: 'Pedido HTTP GET via `curl` à API PromQL do Prometheus',
            purpose: 'Consulta em tempo real a métrica `up` confirmando que o alvo está saudável (`value: 1`).',
            expectedResult: 'JSON com `"status":"success"` e métrica `"up"` com valor `"1"`.',
          },
        ],
      },
    },
  },

  'linux-infraestrutura': {
    downloadableAssets: [
      {
        id: 'mod08-compose',
        filename: 'docker-compose.yaml',
        label: 'Sandbox Ubuntu 24.04 + Node Exporter (Lab Linux)',
        category: 'Docker Compose',
        description:
          'Permite praticar comandos Linux (`ss`, `ip`, `jq`, análise de processos/sockets) num contentor isolado sem alterar o seu anfitrião.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d && docker exec -it linux-sandbox bash',
        content: `services:
  linux-sandbox:
    image: ubuntu:24.04
    container_name: linux-sandbox
    command: sleep infinity
    cap_add: [NET_ADMIN]
  node-exporter:
    image: prom/node-exporter:v1.8.2
    ports: ["9100:9100"]`,
      },
      {
        id: 'mod08-install',
        filename: 'install-linux-kit.sh',
        label: 'Instalador Kit Operacional Linux (sysstat, iproute2, jq)',
        category: 'Script Instalação',
        description:
          'Instala os utilitários essenciais de diagnóstico de CPU, I/O, rede e JSON (`sysstat`, `iproute2`, `curl`, `jq`).',
        language: 'bash',
        runHint: 'sudo bash install-linux-kit.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
apt-get update && apt-get install -y iproute2 sysstat curl jq procps
ss --version && iostat -V`,
      },
      {
        id: 'mod08-verify',
        filename: 'triage-60s.sh',
        label: 'Script de Triagem 60 Segundos (Load, Memória, Disco & Sockets)',
        category: 'Teste & Validação',
        description:
          'Executa o checklist clássico de diagnóstico de servidores Linux em segundos (`uptime`, `free`, `df`, `ss`).',
        language: 'bash',
        runHint: 'bash triage-60s.sh',
        content: `#!/usr/bin/env bash
echo "=== 1. LOAD ===" && uptime
echo "=== 2. MEMORIA ===" && free -h
echo "=== 3. DISCO ===" && df -hT /
echo "=== 4. PORTAS A ESCUTA ===" && ss -tuln | head -n 15`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'sudo apt-get update && sudo apt-get install -y iproute2 sysstat curl jq',
            executionMode: 'Terminal Ubuntu/Debian com `sudo` (ou dentro do contentor `linux-sandbox`)',
            purpose: 'Atualiza o índice APT e instala ferramentas modernas de rede (`ss`, `ip`) e I/O (`iostat`, `vmstat`).',
            expectedResult: 'Pacotes instalados e prontos para diagnóstico rápido de incidentes.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'sudo systemctl daemon-reload && sudo systemctl enable --now worker-health.service',
            executionMode: 'Terminal Linux com `systemd` após gravar `/etc/systemd/system/worker-health.service`',
            purpose: 'Faz o `systemd` ler a nova unidade hardened (`NoNewPrivileges=yes`, `ProtectSystem=strict`) e inicia-a imediatamente.',
            expectedResult: 'Serviço ativo (`active (running)`) protegido contra escalação de privilégios.',
          },
        ],
        expectedOutput: `● worker-health.service - Hardened Health Worker
   Loaded: loaded (/etc/systemd/system/worker-health.service; enabled)
   Active: active (running)`,
      },
      Testar: {
        commandDetails: [
          {
            command: 'uptime && free -h && df -hT /',
            executionMode: 'Terminal local ou sessão SSH no servidor alvo',
            purpose: 'Verifica saturação de CPU (load average vs. cores), memória disponível/OOM e espaço/tipo de filesystem.',
            expectedResult: 'Mostra médias de carga 1m/5m/15m, RAM livre/cache e uso de disco abaixo de 80%.',
          },
          {
            command: 'ss -tuln',
            executionMode: 'Terminal local substituindo o obsoleto `netstat`',
            purpose: 'Lista todos os sockets TCP (`-t`) e UDP (`-u`) em escuta (`-l`) sem resolução DNS lenta (`-n`).',
            expectedResult: 'Tabela limpa de portas abertas (`127.0.0.1` vs `0.0.0.0`) permitindo validar exposição.',
          },
        ],
      },
    },
  },
};
