import { ModuleProject } from '../../types/knowledge';

export const projects01_06: Record<string, ModuleProject[]> = {
  'arquiteturas-dados': [
    {
      id: 'm01-proj-iniciante',
      level: 'Iniciante',
      title: 'Catálogo Local de Camadas Medallion (Bronze -> Silver -> Gold) em DuckDB & Parquet',
      estimatedTime: '2–3 horas',
      problemStatement:
        'Organizar ficheiros JSON/CSV brutos de encomendas num layout estruturado por camadas Bronze, Silver e Gold localmente, garantindo validação de tipos e zero duplicados sem precisar de cluster cloud.',
      architectureFlow: [
        'Ingerir ficheiros JSON brutos para a camada `bronze/` preservando a carga original com carimbo temporal de ingestão.',
        'Limpar nulos, deduplicar por `order_id` mais recente e gravar Parquet particionado por data em `silver/`.',
        'Agregar receita diária por categoria na camada `gold/` pronta para consumo BI.',
      ],
      techStack: ['Python 3', 'DuckDB', 'Apache Parquet', 'Data Contracts YAML'],
      deliverables: [
        'Script Python/SQL reprodutível criando as 3 pastas Medallion.',
        'Ficheiro `contract.yaml` documentando tipos obrigatórios e chaves primárias.',
        'Relatório de contagem de linhas e linhas rejeitadas por execução.',
      ],
      starterBlueprint: {
        title: 'medallion_local.sql — Transformação Bronze/Silver/Gold em DuckDB',
        language: 'sql',
        code: `-- Executar via: duckdb lakehouse.duckdb < medallion_local.sql
CREATE OR REPLACE TABLE bronze_orders AS
SELECT *, current_timestamp AS ingested_at FROM read_json_auto('raw/orders_*.json');

CREATE OR REPLACE TABLE silver_orders AS
SELECT order_id, customer_id, CAST(amount_eur AS DECIMAL(10,2)) AS amount_eur, created_at
FROM bronze_orders
WHERE order_id IS NOT NULL AND amount_eur > 0
QUALIFY row_number() OVER (PARTITION BY order_id ORDER BY ingested_at DESC) = 1;

COPY (SELECT date_trunc('day', created_at) AS day, SUM(amount_eur) AS total_eur FROM silver_orders GROUP BY 1)
TO 'gold/daily_revenue.parquet' (FORMAT PARQUET);`,
        explanation:
          'Permite praticar arquitetura Medallion moderna e deduplicação idempotente diretamente no portátil em segundos.',
      },
      bonusChallenge:
        'Adicionar deteção automática de *Schema Drift* comparando colunas novas do JSON contra o contrato esperado antes de escrever na Silver.',
    },
    {
      id: 'm01-proj-intermedio',
      level: 'Intermédio',
      title: 'Mini-Lakehouse Open Table com Apache Iceberg + MinIO (S3 Local) + Trino',
      estimatedTime: '5–8 horas',
      problemStatement:
        'Simular uma arquitetura Lakehouse moderna aberta onde múltiplos motores leem e escrevem na mesma tabela transacional com suporte a Time Travel e evolução de schema.',
      architectureFlow: [
        'Subir MinIO (S3 local) + catálogo Iceberg REST + Trino via Docker Compose.',
        'Criar tabela Iceberg particionada por mês e inserir dois lotes de transações.',
        'Alterar uma coluna sem reescrever histórico e consultar snapshots anteriores via Time Travel.',
      ],
      techStack: ['Docker Compose', 'Apache Iceberg', 'MinIO (S3)', 'Trino SQL'],
      deliverables: [
        'Stack `docker-compose.yml` completa e funcional.',
        'Scripts SQL demonstrando `INSERT`, `UPDATE`, evolução de schema e consulta `FOR VERSION AS OF`.',
        'Documentação dos ficheiros de metadados (`metadata.json`, manifest lists) gerados no S3.',
      ],
      starterBlueprint: {
        title: 'iceberg_trino_demo.sql — Operações ACID e Time Travel em Iceberg',
        language: 'sql',
        code: `CREATE SCHEMA IF NOT EXISTS iceberg.retail WITH (location = 's3://warehouse/retail');

CREATE TABLE iceberg.retail.sales (
  sale_id BIGINT,
  region VARCHAR,
  total DOUBLE,
  sale_date DATE
) WITH (format = 'PARQUET', partitioning = ARRAY['month(sale_date)']);

INSERT INTO iceberg.retail.sales VALUES (1, 'PT-LIS', 120.50, DATE '2026-12-01');
-- Consultar histórico de snapshots ACID
SELECT snapshot_id, committed_at, operation FROM iceberg.retail."sales$snapshots";`,
        explanation:
          'Demonstra na prática a separação compute/storage e metadados transacionais ACID sobre Object Storage.',
      },
      bonusChallenge:
        'Configurar compactação automática de ficheiros pequenos (`ALTER TABLE ... EXECUTE optimize`) e expiração de snapshots antigos (`expire_snapshots`).',
    },
    {
      id: 'm01-proj-avancado',
      level: 'Avançado',
      title: 'Arquitetura Orientada a Eventos com Transactional Outbox, CDC Debezium e Data Mesh',
      estimatedTime: '12–18 horas',
      problemStatement:
        'Garantir consistência forte entre transações OLTP numa API de pagamentos e propagação assíncrona de eventos analíticos para produtos de dados independentes sem perda nem duplicação.',
      architectureFlow: [
        'API escreve simultaneamente na tabela de negócio e na tabela `outbox_events` dentro da mesma transação PostgreSQL.',
        'Debezium captura o WAL (`wal_level=logical`) da tabela Outbox e publica no tópico Kafka particionado por agregado.',
        'Consumidor Lakehouse aplica UPSERT idempotente em Iceberg/Delta expondo Data Product com SLA de frescura < 60 segundos.',
      ],
      techStack: ['PostgreSQL WAL', 'Debezium', 'Apache Kafka KRaft', 'Iceberg / Spark', 'OpenTelemetry'],
      deliverables: [
        'Implementação completa do padrão Transactional Outbox com testes de falha induzida.',
        'Contrato de Data Product YAML (proprietário, SLA, schema Avro, política de retenção).',
        'Painel de observabilidade medindo lag fim-a-fim da transação até ao Lakehouse.',
      ],
      starterBlueprint: {
        title: 'outbox_schema.sql — Tabela Transactional Outbox para CDC Confiável',
        language: 'sql',
        code: `CREATE TABLE outbox_events (
  event_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aggregate_type VARCHAR(64) NOT NULL,
  aggregate_id VARCHAR(64) NOT NULL,
  event_type VARCHAR(64) NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Indice leve apenas para auditoria; Debezium le diretamente do WAL sem fazer polling`,
        explanation:
          'Base arquitetural utilizada em produção bancária e e-commerce para eliminar o problema de *dual-write* entre base de dados e broker.',
      },
      bonusChallenge:
        'Simular queda abrupta do consumidor durante 5 minutos e comprovar recuperação com zero perda e zero duplicação no produto de dados final.',
    },
  ],

  'engenharia-dados': [
    {
      id: 'm02-proj-iniciante',
      level: 'Iniciante',
      title: 'Pipeline ELT Validado com Polars + Pydantic / Contrato de Qualidade Local',
      estimatedTime: '2–3 horas',
      problemStatement:
        'Construir um pipeline local rápido que extrai CSVs despadronizados de faturação, valida regras de negócio (NIF válido, valores positivos, datas coerentes) e separa registos inválidos para quarentena.',
      architectureFlow: [
        'Ler ficheiros de entrada de forma lazy com Polars.',
        'Aplicar validações tipadas e encaminhar linhas inválidas para `quarantine/invalid_rows.parquet` com motivo do erro.',
        'Gravar dataset limpo em formato Parquet comprimido com Zstd.',
      ],
      techStack: ['Python 3', 'Polars', 'PyArrow / Parquet', 'Pytest'],
      deliverables: [
        'Pipeline modular CLI (`python ingest.py --date 2026-12-16`).',
        'Suite de testes unitários Pytest cobrindo registos corrompidos.',
        'Relatório JSON de qualidade (% linhas válidas vs. quarentena).',
      ],
      starterBlueprint: {
        title: 'quality_gate_etl.py — Validação e Quarentena de Dados em Polars',
        language: 'python',
        code: `import polars as pl

df = pl.DataFrame({"order_id": ["A1", "A2", None], "amount": [49.9, -10.0, 25.0]})
valid = df.filter(pl.col("order_id").is_not_null() & (pl.col("amount") > 0))
quarantine = df.filter(pl.col("order_id").is_null() | (pl.col("amount") <= 0))
print(f"Validos: {valid.height} | Quarentena: {quarantine.height}")`,
        explanation:
          'Implementa o padrão *Circuit Breaker & Dead-Letter Quarantine* essencial na engenharia de dados diária.',
      },
      bonusChallenge:
        'Adicionar verificação de idempotência para impedir reprocessar o mesmo ficheiro duas vezes usando hash SHA-256 num ficheiro de controlo.',
    },
    {
      id: 'm02-proj-intermedio',
      level: 'Intermédio',
      title: 'Projeto dbt Core + DuckDB/PostgreSQL com Testes, Snapshots SCD2 e Documentação',
      estimatedTime: '6–8 horas',
      problemStatement:
        'Substituir scripts SQL soltos por um projeto dbt versionado em Git com modelos staging/marts, testes automáticos de integridade e histórico SCD Tipo 2 de alterações de preços.',
      architectureFlow: [
        'Definir `sources.yml` apontando para tabelas raw carregadas por script Python.',
        'Criar modelos `stg_*` (limpeza), `int_*` (regras) e `fct_*` / `dim_*` (marts incrementais).',
        'Executar `dbt build` em pipeline GitHub Actions validando testes e gerando catálogo de linhagem.',
      ],
      techStack: ['dbt-core', 'PostgreSQL ou DuckDB', 'GitHub Actions', 'YAML'],
      deliverables: [
        'Projeto dbt completo com `schema.yml`, `tests` personalizados e `snapshots/`.',
        'Workflow CI que falha automaticamente se algum modelo violar `unique` ou `not_null`.',
        'Gráfico de linhagem (*dbt docs*) publicado.',
      ],
      starterBlueprint: {
        title: 'models/marts/schema.yml — Contrato e Testes Automáticos dbt',
        language: 'yaml',
        code: `version: 2
models:
  - name: fct_orders
    config:
      materialized: incremental
      unique_key: order_id
    columns:
      - name: order_id
        tests: [unique, not_null]
      - name: customer_id
        tests:
          - not_null
          - relationships:
              to: ref('dim_customers')
              field: customer_id`,
        explanation:
          'Padrão de indústria para transformação analítica versionada, testável e documentada.',
      },
      bonusChallenge:
        'Implementar um *dbt singular test* garantindo que a soma das linhas da fatura coincide exatamente com o total do cabeçalho.',
    },
    {
      id: 'm02-proj-avancado',
      level: 'Avançado',
      title: 'Orquestração Asset-Aware End-to-End (Airflow/Dagster + CDC + Observabilidade OpenLineage)',
      estimatedTime: '12–16 horas',
      problemStatement:
        'Orquestrar ingestão incremental de APIs externas + CDC PostgreSQL + transformações dbt com alertas Slack/Webhook, backfills idempotentes e rastreio de linhagem por coluna.',
      architectureFlow: [
        'Agendar extração paginada de API REST com retry exponencial e gravação particionada por `logical_date`.',
        'Disparar modelos dbt apenas após validação positiva de qualidade na camada Silver (*Dataset-aware scheduling*).',
        'Emitir eventos OpenLineage para visualizar impacto antes de alterar qualquer coluna na origem.',
      ],
      techStack: ['Apache Airflow 2.9+ / Dagster', 'dbt', 'PostgreSQL', 'OpenLineage / Marquez', 'Docker'],
      deliverables: [
        'DAGs idempotentes suportando `catchup=True` e reprocessamento seguro por intervalo.',
        'Integração de alertas automáticos em caso de atraso de SLA de dados.',
        'Mapa completo de linhagem entre fonte operacional e tabela Gold.',
      ],
      starterBlueprint: {
        title: 'dag_medallion_assets.py — Orquestração Baseada em Datasets (Airflow)',
        language: 'python',
        code: `from airflow.decorators import dag, task
from airflow.datasets import Dataset
from datetime import datetime

SILVER_ORDERS = Dataset("s3://lake/silver/orders")

@dag(schedule="@hourly", start_date=datetime(2026, 1, 1), catchup=False)
def ingest_orders_pipeline():
    @task(outlets=[SILVER_ORDERS])
    def extract_and_validate(**ctx):
        print(f"Executando janela idempotente para {ctx['logical_date']}")
    extract_and_validate()`,
        explanation:
          'Mostra agendamento moderno orientado a ativos de dados em vez de cadeias frágeis baseadas apenas em horários fixos.',
      },
      bonusChallenge:
        'Adicionar deteção estatística de anomalia de volume (alertar se o número de registos diários variar >30% face à média móvel dos últimos 7 dias).',
    },
  ],

  'apache-kafka': [
    {
      id: 'm03-proj-iniciante',
      level: 'Iniciante',
      title: 'Produtor/Consumidor Kafka KRaft com Dead Letter Queue (DLQ) em Docker',
      estimatedTime: '2–3 horas',
      problemStatement:
        'Construir um serviço de consumo resiliente onde mensagens JSON malformadas não bloqueiam a partição indefinidamente, sendo encaminhadas para um tópico DLQ com metadados do erro.',
      architectureFlow: [
        'Subir broker Kafka único em modo KRaft via Docker Compose.',
        'Criar tópico `orders.events` (3 partições) e `orders.dlq` (1 partição).',
        'Implementar consumidor Python/Java com commit manual de offsets apenas após processamento válido ou envio para DLQ.',
      ],
      techStack: ['Apache Kafka KRaft', 'Docker Compose', 'Python confluent-kafka'],
      deliverables: [
        'Compose file KRaft funcional.',
        'Produtor enviando eventos válidos e inválidos propositados.',
        'Consumidor encaminhando erros para `orders.dlq` com headers `error_reason` e `original_offset`.',
      ],
      starterBlueprint: {
        title: 'docker-compose.kafka-kraft.yml — Kafka KRaft Leve para Portátil',
        language: 'yaml',
        code: `services:
  kafka:
    image: apache/kafka:3.9.0
    ports: ["9092:9092"]
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_LISTENERS: PLAINTEXT://:9092,CONTROLLER://:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9092
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@localhost:9093
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1`,
        explanation:
          'Arranca Kafka moderno em modo KRaft sem ZooKeeper num único contentor leve.',
      },
      bonusChallenge:
        'Criar um script de *DLQ Replay* que lê mensagens corrigidas da DLQ e as republica com cabeçalho `retry_count`.',
    },
    {
      id: 'm03-proj-intermedio',
      level: 'Intermédio',
      title: 'Evolução Segura de Schemas Avro/Protobuf com Schema Registry e Consumer Groups',
      estimatedTime: '5–7 horas',
      problemStatement:
        'Permitir que produtores evoluam eventos de faturação (adicionando campos opcionais) mantendo compatibilidade `BACKWARD` com consumidores já em produção e escalando consumo paralelo.',
      architectureFlow: [
        'Subir Kafka KRaft + Schema Registry + Kafka UI.',
        'Registar schema v1 (`order_id`, `total`) e testar bloqueio automático de alteração incompatível (remover campo obrigatório).',
        'Lançar 3 instâncias de consumidores no mesmo `group.id` e observar redistribuição de partições e lag no Prometheus/UI.',
      ],
      techStack: ['Kafka KRaft', 'Schema Registry', 'Apache Avro', 'Prometheus JMX Exporter'],
      deliverables: [
        'Schemas `v1.avsc` e `v2.avsc` com política `BACKWARD_TRANSITIVE`.',
        'Testes automatizados demonstrando rejeição de alteração *breaking* no CI.',
        'Evidência de rebalanceamento cooperativo (`CooperativeStickyAssignor`).',
      ],
      starterBlueprint: {
        title: 'order_v2.avsc — Evolução Retrocompatível com Valor Default',
        language: 'json',
        code: `{
  "type": "record",
  "name": "OrderCreated",
  "namespace": "pt.empresa.orders",
  "fields": [
    {"name": "order_id", "type": "string"},
    {"name": "amount_cents", "type": "long"},
    {"name": "currency", "type": "string", "default": "EUR"}
  ]
}`,
        explanation:
          'O campo `default: "EUR"` assegura que consumidores com o schema v1 ou v2 leiam eventos antigos e novos sem falhar.',
      },
      bonusChallenge:
        'Medir *Consumer Lag* sob carga simulada de 5.000 msg/s e exportar alerta quando o lag exceder 10.000 mensagens por mais de 2 minutos.',
    },
    {
      id: 'm03-proj-avancado',
      level: 'Avançado',
      title: 'Motor de Deteção de Fraude em Tempo Real com Kafka Streams / Flink & Exactly-Once',
      estimatedTime: '12–16 horas',
      problemStatement:
        'Detetar em menos de 500 ms padrões de fraude (ex.: 3 transações em países distintos num intervalo de 5 minutos pelo mesmo cartão) com semântica Exactly-Once (EOS v2) e estado local tolerante a falhas.',
      architectureFlow: [
        'Ingerir stream `card.transactions` particionado por `card_hash`.',
        'Aplicar janela deslizante de 5 minutos com State Store RocksDB apoiado em changelog topic replicado.',
        'Publicar alertas enriquecidos no tópico `fraud.alerts` com `processing.guarantee=exactly_once_v2`.',
      ],
      techStack: ['Kafka Streams (Java) ou PyFlink', 'RocksDB State Store', 'Kafka KRaft (3 brokers)', 'Grafana'],
      deliverables: [
        'Topologia stateful completa com janelas temporais e *grace period* para eventos atrasados.',
        'Cluster de 3 brokers com `min.insync.replicas=2` e `acks=all`.',
        'Teste de caos matando um consumidor a meio do processamento sem perda nem alerta duplicado.',
      ],
      starterBlueprint: {
        title: 'streams_eos.properties — Configuração Production-Grade Kafka Streams',
        language: 'properties',
        code: `application.id=fraud-detector-v1
bootstrap.servers=kafka-1:9092,kafka-2:9092,kafka-3:9092
processing.guarantee=exactly_once_v2
replication.factor=3
num.standby.replicas=1
commit.interval.ms=100`,
        explanation:
          'Configuração real usada em sistemas financeiros para failover rápido via standby replicas sem duplicar débitos/alertas.',
      },
      bonusChallenge:
        'Expor *Interactive Queries* REST sobre o State Store local para consultar o histórico dos últimos 5 minutos de qualquer cartão diretamente em memória.',
    },
  ],

  'apache-spark': [
    {
      id: 'm04-proj-iniciante',
      level: 'Iniciante',
      title: 'Conversor e Otimizador de Logs Parquet/JSON com PySpark Local & AQE',
      estimatedTime: '2–3 horas',
      problemStatement:
        'Transformar milhares de ficheiros JSON pequenos de logs aplicacionais em tabelas Parquet otimizadas e particionadas por data, inspecionando o plano físico no Spark UI.',
      architectureFlow: [
        'Gerar 500 MB de eventos sintéticos em múltiplos pequenos ficheiros JSON.',
        'Ler com PySpark inferindo schema explícito (`StructType`, evitando duplo varrimento).',
        'Gravar em Parquet particionado controlando o número de ficheiros de saída (`coalesce`/`maxRecordsPerFile`).',
      ],
      techStack: ['PySpark 3.5+', 'Apache Parquet', 'Spark UI (4040)'],
      deliverables: [
        'Script PySpark com schema explícito e medição antes/depois do tamanho em disco e tempo de query.',
        'Captura/análise do DAG no Spark UI identificando estágios e tamanho de shuffle.',
      ],
      starterBlueprint: {
        title: 'optimize_logs_pyspark.py — Ingestão com Schema Explícito e AQE',
        language: 'python',
        code: `from pyspark.sql import SparkSession
from pyspark.sql.types import StructType, StructField, StringType, LongType

spark = (SparkSession.builder.appName("logs-optimizer")
         .config("spark.sql.adaptive.enabled", "true")
         .getOrCreate())

schema = StructType([StructField("ts", StringType()), StructField("service", StringType()), StructField("latency_ms", LongType())])
df = spark.read.schema(schema).json("raw_logs/")
df.repartition(4, "service").write.mode("overwrite").partitionBy("service").parquet("curated_logs/")`,
        explanation:
          'Evita `inferSchema` lento em produção e ativa AQE para consolidar partições de shuffle automaticamente.',
      },
      bonusChallenge:
        'Comparar tempo de consulta filtrando por `service` usando Predicate Pushdown e Column Pruning.',
    },
    {
      id: 'm04-proj-intermedio',
      level: 'Intermédio',
      title: 'Pipeline Structured Streaming (Kafka -> Delta Lake) com Watermarks e Checkpoints',
      estimatedTime: '6–8 horas',
      problemStatement:
        'Ingerir telemetria IoT em contínuo lidando corretamente com eventos que chegam até 10 minutos atrasados sem explodir a memória do State Store.',
      architectureFlow: [
        'Consumir stream de eventos com carimbo `event_time`.',
        'Aplicar `withWatermark("event_time", "10 minutes")` e agregação em janelas de 1 minuto.',
        'Escrever resultados incrementais em tabela Delta Lake via `foreachBatch` idempotente.',
      ],
      techStack: ['Spark Structured Streaming', 'Apache Kafka', 'Delta Lake', 'Docker'],
      deliverables: [
        'Job streaming com `checkpointLocation` persistente e `watermark` calibrado.',
        'Simulador enviando eventos fora de ordem demonstrando atualização correta de janelas.',
        'Testes automatizados de reinício a partir do checkpoint sem perda de estado.',
      ],
      starterBlueprint: {
        title: 'streaming_watermark.py — Janelas Temporais com Watermark',
        language: 'python',
        code: `from pyspark.sql.functions import window, avg

agg = (events_df
       .withWatermark("event_time", "10 minutes")
       .groupBy(window("event_time", "1 minute"), "device_id")
       .agg(avg("temperature").alias("avg_temp")))

query = (agg.writeStream.format("delta")
         .outputMode("append")
         .option("checkpointLocation", "/checkpoints/iot_agg")
         .start("/delta/iot_metrics"))`,
        explanation:
          'Garante libertação segura de estado antigo em streaming contínuo 24/7.',
      },
      bonusChallenge:
        'Substituir `outputMode("append")` por `foreachBatch` realizando `MERGE INTO` na tabela Delta para atualizar métricas finais mesmo com atrasos moderados.',
    },
    {
      id: 'm04-proj-avancado',
      level: 'Avançado',
      title: 'Resolução de Data Skew Extremo & Spark Connect Client-Server em Escala',
      estimatedTime: '10–14 horas',
      problemStatement:
        'Resolver um cenário clássico de produção onde 80% das transações pertencem a um único cliente gigante (Straggler Task a 99% do Stage durante horas) e desacoplar clientes via Spark Connect.',
      architectureFlow: [
        'Reproduzir dataset com *skew* severo (90% dos registos numa única chave) numa junção entre Fact e Dimension.',
        'Comparar execução sem AQE vs. AQE Skew Join Optimization vs. Salting determinístico manual.',
        'Ligar notebook/CLI remoto através de Spark Connect (`sc://localhost:15002`) sem instalar Spark completo no cliente.',
      ],
      techStack: ['Apache Spark 3.5+ / 4', 'Spark Connect', 'AQE Skew Handling', 'Prometheus Metrics'],
      deliverables: [
        'Benchmark documentando redução de tempo de Stage (ex.: de 45 min para < 2 min) e balanceamento de shuffle.',
        'Servidor Spark Connect dockerizado com cliente Python leve.',
      ],
      starterBlueprint: {
        title: 'skew_salting_fix.py — Técnica de Salting para Combater Hot Keys',
        language: 'python',
        code: `from pyspark.sql import functions as F

SALT_BUCKETS = 16
fact_salted = fact_df.withColumn("salt", (F.rand() * SALT_BUCKETS).cast("int"))
dim_exploded = dim_df.withColumn("salt", F.explode(F.sequence(F.lit(0), F.lit(SALT_BUCKETS - 1))))

joined = fact_salted.join(dim_exploded, on=["customer_id", "salt"], how="inner").drop("salt")`,
        explanation:
          'Divide uma chave gigante em 16 sub-partições paralelas quando nem mesmo o broadcast join cabe em memória.',
      },
      bonusChallenge:
        'Integrar métricas Spark Executor JVM/GC no Grafana para identificar pressão de memória e *disk spill* em tempo real.',
    },
  ],

  'bases-dados-relacionais': [
    {
      id: 'm05-proj-iniciante',
      level: 'Iniciante',
      title: 'Diagnóstico de Queries Lentas com EXPLAIN (ANALYZE, BUFFERS) e Índices Compostos',
      estimatedTime: '2–3 horas',
      problemStatement:
        'Carregar 1 milhão de encomendas sintéticas no PostgreSQL 17, identificar Sequential Scans lentos e reduzir a latência de leitura de centenas de milissegundos para menos de 2 ms eliminando Bookmark Lookups excessivos.',
      architectureFlow: [
        'Gerar 1.000.000 de linhas com `generate_series` em PostgreSQL local.',
        'Medir custo inicial com `EXPLAIN (ANALYZE, BUFFERS)` em consultas filtradas por estado + data.',
        'Aplicar índice composto na ordem correta de seletividade e índice Covering (`INCLUDE`) verificando `Index Only Scan`.',
      ],
      techStack: ['PostgreSQL 17', 'Docker', 'SQL EXPLAIN ANALYZE'],
      deliverables: [
        'Script SQL gerador de carga e plano de execução antes/depois documentado.',
        'Comparação real de `shared hit buffers` e tempo de execução.',
      ],
      starterBlueprint: {
        title: 'tuning_index_lab.sql — Laboratório de Covering Index em PostgreSQL',
        language: 'sql',
        code: `CREATE TABLE orders (
  id BIGSERIAL PRIMARY KEY,
  customer_id INT NOT NULL,
  status TEXT NOT NULL,
  total_cents INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);

-- Indice covering evitando ir a tabela principal (Heap Fetch)
CREATE INDEX CONCURRENTLY idx_orders_cust_status
ON orders (customer_id, status, created_at DESC)
INCLUDE (total_cents);`,
        explanation:
          'Permite responder a dashboards de histórico de cliente diretamente a partir da árvore B+Tree.',
      },
      bonusChallenge:
        'Ativar a extensão `pg_stat_statements` e escrever uma query que lista o Top 5 de queries consumidoras de tempo total.',
    },
    {
      id: 'm05-proj-intermedio',
      level: 'Intermédio',
      title: 'Migrações Zero-Downtime (Expand-and-Contract) & PgBouncer Transaction Pooling',
      estimatedTime: '5–7 horas',
      problemStatement:
        'Evoluir o schema de uma base de dados sob tráfego contínuo (ex.: renomear coluna crítica ou dividir campo `full_name`) sem interromper instâncias antigas nem provocar deadlocks de locks DDL.',
      architectureFlow: [
        'Executar script gerador de carga contínua (`INSERT`/`SELECT`) em paralelo durante a migração.',
        'Fase Expand: adicionar coluna nova nullable + trigger/dual-write + backfill em pequenos lotes (`LIMIT 5000`).',
        'Fase Contract: remover leitura da coluna antiga, aplicar `NOT VALID` -> `VALIDATE CONSTRAINT` e limpar coluna legada.',
      ],
      techStack: ['PostgreSQL', 'PgBouncer', 'Flyway / Liquibase', 'Python load generator'],
      deliverables: [
        '4 scripts de migração versionados (V1..V4) executados com 0 erros durante carga simultânea.',
        'Configuração `pgbouncer.ini` em modo `transaction` pooling com limites seguros.',
      ],
      starterBlueprint: {
        title: 'expand_contract_safe.sql — Constraint Sem Lock Bloqueante',
        language: 'sql',
        code: `-- 1. Adicionar coluna sem bloquear leituras/escritas
ALTER TABLE users ADD COLUMN IF NOT EXISTS tax_id_v2 TEXT;

-- 2. Validar integridade sem bloquear escritas concorrentes
ALTER TABLE users ADD CONSTRAINT chk_tax_id_len CHECK (char_length(tax_id_v2) >= 9) NOT VALID;
ALTER TABLE users VALIDATE CONSTRAINT chk_tax_id_len;`,
        explanation:
          'Técnica padrão usada em deploys contínuos onde duas versões da aplicação coexistem temporariamente.',
      },
      bonusChallenge:
        'Configurar `lock_timeout = \'2s\'` em todas as migrações CI para abortar automaticamente em vez de formar fila de locks sobre produção.',
    },
    {
      id: 'm05-proj-avancado',
      level: 'Avançado',
      title: 'Base de Dados Híbrida ACID + Pesquisa Vetorial (`pgvector`) + Particionamento Anual',
      estimatedTime: '10–14 horas',
      problemStatement:
        'Construir um motor de pesquisa híbrida (filtros SQL relacionais + similaridade semântica vetorial HNSW) sobre milhões de registos particionados com alta disponibilidade.',
      architectureFlow: [
        'Provisionar PostgreSQL com `pgvector` e tabela de tickets particionada por `RANGE (created_at)`.',
        'Criar índice HNSW vetorial para pesquisa semântica combinada com filtros `WHERE tenant_id = ?`.',
        'Configurar streaming replication Primário -> Réplica Read-Only separando tráfego analítico.',
      ],
      techStack: ['PostgreSQL 17', 'pgvector (HNSW)', 'Table Partitioning', 'Streaming Replication'],
      deliverables: [
        'Schema particionado + índice HNSW afinado (`m=16, ef_construction=64`).',
        'Benchmark de recall vs. latência p95 sob carga concorrente.',
        'Setup Primário + Réplica testando failover manual controlado.',
      ],
      starterBlueprint: {
        title: 'hybrid_pgvector.sql — Pesquisa Semântica + Filtro Relacional',
        language: 'sql',
        code: `CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE kb_docs (
  id BIGSERIAL PRIMARY KEY,
  tenant_id INT NOT NULL,
  title TEXT NOT NULL,
  embedding vector(1536) NOT NULL
);
CREATE INDEX ON kb_docs USING hnsw (embedding vector_cosine_ops);

SELECT id, title, 1 - (embedding <=> $1::vector) AS similarity
FROM kb_docs WHERE tenant_id = 42 ORDER BY embedding <=> $1::vector LIMIT 5;`,
        explanation:
          'Elimina a necessidade de manter uma base vetorial separada sincronizada manualmente quando os dados já residem no PostgreSQL.',
      },
      bonusChallenge:
        'Automatizar criação de novas partições mensais com `pg_partman` e retenção de partições antigas via `DROP TABLE` instantâneo.',
    },
  ],

  'data-warehousing': [
    {
      id: 'm06-proj-iniciante',
      level: 'Iniciante',
      title: 'Modelo Dimensional Star Schema para E-Commerce com Surrogate Keys',
      estimatedTime: '2–4 horas',
      problemStatement:
        'Transformar um esquema relacional normalizado (3NF com 8 tabelas) num Star Schema limpo (`fct_sales`, `dim_date`, `dim_product`, `dim_customer`) reduzindo JOINs e acelerando queries analíticas.',
      architectureFlow: [
        'Gerar tabela calendário completa (`dim_date`) com trimestres, semanas ISO e feriados.',
        'Construir dimensões planas com Surrogate Keys inteiras (`sk_customer`, `sk_product`).',
        'Popular `fct_sales` à granularidade de linha de fatura com medidas aditivas (`qty`, `net_amount`).',
      ],
      techStack: ['PostgreSQL / DuckDB', 'SQL Dimensional Modeling'],
      deliverables: [
        'Diagrama ER do Star Schema e script DDL/DML completo.',
        '5 queries analíticas executando em <10 ms sobre o Star Schema.',
      ],
      starterBlueprint: {
        title: 'dim_date_generator.sql — Dimensão Calendário Empresarial',
        language: 'sql',
        code: `CREATE TABLE dim_date AS
SELECT
  to_char(d, 'YYYYMMDD')::INT AS date_sk,
  d::DATE AS full_date,
  EXTRACT(YEAR FROM d)::INT AS year_num,
  EXTRACT(QUARTER FROM d)::INT AS quarter_num,
  EXTRACT(ISODOW FROM d) IN (6, 7) AS is_weekend
FROM generate_series('2024-01-01'::date, '2027-12-31'::date, '1 day') AS d;`,
        explanation:
          'Uma `dim_date` pré-calculada evita funções de data em runtime e padroniza calendários fiscais em toda a empresa.',
      },
      bonusChallenge:
        'Implementar tabela de factos *Accumulating Snapshot* rastreando tempos entre pedido, pagamento, expedição e entrega.',
    },
    {
      id: 'm06-proj-intermedio',
      level: 'Intermédio',
      title: 'Histórico Completo de Clientes & Preços com SCD Tipo 2 Declarativo',
      estimatedTime: '5–7 horas',
      problemStatement:
        'Responder exatamente "Em que segmento estava este cliente na data exata da fatura de março?" mantendo histórico completo de alterações com intervalos `[valid_from, valid_to)` sem sobreposições.',
      architectureFlow: [
        'Criar tabela dimensão SCD2 com colunas `valid_from`, `valid_to`, `is_current` e `record_hash`.',
        'Implementar processo idempotente (via `MERGE` ou `dbt snapshot`) fechando registos alterados e abrindo nova versão.',
        'Escrever query temporal point-in-time juntando `fct_invoices` com a versão correta da dimensão na data da compra.',
      ],
      techStack: ['dbt Snapshots ou SQL MERGE', 'PostgreSQL / Snowflake / BigQuery'],
      deliverables: [
        'Script SCD2 testado com inserções, alterações de atributos e deteção de no-op.',
        'Query de integridade provando zero sobreposição de datas por chave natural.',
      ],
      starterBlueprint: {
        title: 'scd2_point_in_time_join.sql — Consulta Temporal Exata',
        language: 'sql',
        code: `SELECT f.invoice_id, f.invoice_date, d.customer_name, d.tier_at_purchase
FROM fct_invoices f
JOIN dim_customer_scd2 d
  ON f.customer_nk = d.customer_nk
 AND f.invoice_date >= d.valid_from
 AND f.invoice_date < COALESCE(d.valid_to, '9999-12-31'::timestamptz);`,
        explanation:
          'Impede que promoções ou mudanças de escalão recentes reescrevam retroativamente a história financeira da empresa.',
      },
      bonusChallenge:
        'Adicionar deteção de *Late-Arriving Dimensions* inserindo um registo stub temporário quando uma venda chega antes da ficha do cliente.',
    },
    {
      id: 'm06-proj-avancado',
      level: 'Avançado',
      title: 'Data Warehouse Colunar + Camada Semântica Governada + FinOps Query Guardrails',
      estimatedTime: '12–16 horas',
      problemStatement:
        'Projetar um DWH moderno pronto para dezenas de utilizadores de negócio com performance sub-segundo (ClickHouse/DuckDB/BigQuery), definições únicas de KPIs na camada semântica e controlo de custos.',
      architectureFlow: [
        'Modelar camada Silver/Gold com chaves de ordenação (`ORDER BY` / Clustering) alinhadas aos filtros de BI.',
        'Definir métricas canónicas em ficheiros YAML de Camada Semântica (`receita_liquida`, `cac`, `ltv`).',
        'Configurar quotas de consumo, timeouts e vistas materializadas incrementais para dashboards executivos.',
      ],
      techStack: ['ClickHouse / BigQuery / Snowflake', 'MetricFlow / dbt Semantic Layer', 'YAML'],
      deliverables: [
        'Esquema colunar otimizado com Materialized Views para agregações pesadas.',
        'Definição semântica YAML das 8 métricas oficiais da empresa.',
        'Política de FinOps bloqueando queries sem filtro de partição.',
      ],
      starterBlueprint: {
        title: 'clickhouse_mv.sql — Vista Materializada Incremental de Alta Velocidade',
        language: 'sql',
        code: `CREATE TABLE daily_revenue_agg (
  day Date,
  country LowCardinality(String),
  revenue_sum AggregateFunction(sum, Decimal(12,2))
) ENGINE = AggregatingMergeTree() ORDER BY (day, country);

CREATE MATERIALIZED VIEW mv_daily_revenue TO daily_revenue_agg AS
SELECT toDate(ts) AS day, country, sumState(amount) AS revenue_sum
FROM raw_events GROUP BY day, country;`,
        explanation:
          'Pré-agrega milhões de eventos em tempo de ingestão mantendo consultas de dashboard abaixo de 50 ms.',
      },
      bonusChallenge:
        'Implementar testes automatizados de reconciliação financeira entre o OLTP de origem e a camada Gold do Data Warehouse.',
    },
  ],
};
