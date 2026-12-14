import { ChapterEnrichmentMap } from './types';

export const enrichM01_03: ChapterEnrichmentMap = {
  // =========================================================================
  // MÓDULO 01 — ARQUITETURAS DE DADOS
  // =========================================================================
  'mod01-cap01': {
    extraSubtopics: [
      {
        id: 'mod01-cap01-ext01',
        title: 'Catálogos Unificados, Governança e Metadados Ativos',
        content: [
          'Numa arquitetura moderna com armazenamento desacoplado, o catálogo (Hive Metastore, AWS Glue, Unity Catalog ou Apache Polaris) deixa de ser apenas um registo passivo de schemas e assume o papel de plano de controlo central para descoberta, controlo de acessos e transações atómicas.',
          'A integração com metadados ativos permite propagar linhagem de colunas, etiquetas de sensibilidade (PII) e métricas de frescura (freshness) automaticamente entre motores distintos como Spark, Trino e Flink, eliminando políticas duplicadas por motor de execução.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inspeção de Snapshots, Histórico e Ficheiros de Dados em Apache Iceberg (SQL)',
        language: 'sql',
        code: `-- Consultar histórico de commits e snapshots da tabela Iceberg
SELECT committed_at, snapshot_id, operation, summary['added-records'] AS registos_adicionados
FROM prod_catalog.sales.orders.snapshots
ORDER BY committed_at DESC
LIMIT 10;

-- Auditar distribuição e tamanho dos ficheiros Parquet ativos (detetar small files)
SELECT file_format, COUNT(*) AS total_ficheiros,
       ROUND(AVG(file_size_in_bytes) / 1048576.0, 2) AS tamanho_medio_mb
FROM prod_catalog.sales.orders.files
GROUP BY file_format;`,
        explanation:
          'Consultas de diagnóstico às tabelas de metadados Iceberg para validar commits atómicos e identificar fragmentação de ficheiros antes de planear jobs de compactação.',
      },
    ],
  },
  'mod01-cap02': {
    extraSubtopics: [
      {
        id: 'mod01-cap02-ext01',
        title: 'Propagação de Contexto (Traceparent) e Versionamento de Eventos',
        content: [
          'Em cadeias assíncronas compostas por múltiplos produtores e consumidores, a depuração exige propagar identificadores de correlação (como `traceparent` W3C e `correlationId`) nos cabeçalhos do evento, permitindo reconstruir fluxos distribuídos no Jaeger ou Grafana Tempo.',
          'Para evoluir eventos sem quebrar consumidores antigos, aplicam-se estratégias explícitas de versionamento no envelope (`specversion`, `type` versionado ou esquema compatível `BACKWARD` no Schema Registry), evitando alterações destrutivas ao significado semântico dos campos existentes.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Publicação e Validação de Contrato Outbox em PostgreSQL + Diagnóstico de Lag',
        language: 'sql',
        code: `-- Tabela Outbox escrita na mesma transação ACID da entidade de negócio
CREATE TABLE IF NOT EXISTS outbox_events (
  id UUID PRIMARY KEY,
  aggregate_type VARCHAR(64) NOT NULL,
  aggregate_id VARCHAR(128) NOT NULL,
  event_type VARCHAR(128) NOT NULL,
  payload JSONB NOT NULL,
  headers JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

-- Consulta operacional para detetar atraso de expedição (backlog no Outbox)
SELECT aggregate_type, COUNT(*) AS eventos_pendentes,
       EXTRACT(EPOCH FROM (NOW() - MIN(created_at)))::INT AS atraso_max_segundos
FROM outbox_events
WHERE published_at IS NULL
GROUP BY aggregate_type;`,
        explanation:
          'Estrutura declarativa da tabela Outbox para garantia transacional e query de diagnóstico para monitorizar eventos ainda não despachados para o broker.',
      },
    ],
  },
  'mod01-cap03': {
    extraSubtopics: [
      {
        id: 'mod01-cap03-ext01',
        title: 'Heartbeats, Phi Accrual Failure Detector e Leases Temporais',
        content: [
          'Detetores binários simples baseados em timeout fixo geram falsos positivos sob picos de Garbage Collection ou congestionamento de rede. Sistemas modernos como Cassandra e Akka recorrem ao `Phi Accrual Failure Detector`, que calcula um nível contínuo de suspeita com base na distribuição histórica dos intervalos de heartbeat.',
          'Em coordenação distribuída, leases temporais com relógios monotónicos (`CLOCK_MONOTONIC`) garantem que apenas um líder detém autoridade de escrita num dado intervalo, exigindo sempre verificação de fencing tokens no recurso de destino caso ocorra pausa longa da JVM no antigo líder.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Timeouts, Keepalive e Quórum em Cluster etcd (YAML)',
        language: 'yaml',
        code: `# /etc/etcd/etcd.conf.yml — ajuste equilibrado para resiliência a jitter de rede
name: 'node-01'
data-dir: '/var/lib/etcd'
listen-peer-urls: 'https://10.10.1.11:2380'
listen-client-urls: 'https://10.10.1.11:2379'
# Intervalo de heartbeat Raft (ms) e timeout de eleição (tipicamente 5x a 10x maior)
heartbeat-interval: 100
election-timeout: 1000
snapshot-count: 10000
quota-backend-bytes: 8589934592`,
        explanation:
          'Configuração Raft em etcd ilustrando a relação crítica entre heartbeat-interval e election-timeout para equilibrar deteção rápida de falhas e estabilidade contra jitter de rede.',
      },
    ],
  },
  'mod01-cap04': {
    extraSubtopics: [
      {
        id: 'mod01-cap04-ext01',
        title: 'Rebalanceamento de Dados, Hot Partitions e Scatter-Gather',
        content: [
          'Quando uma chave de particionamento apresenta distribuição assimétrica (lei de potência, como um grande cliente empresarial), um único shard recebe carga desproporcional. Técnicas como *write salting* (sufixo aleatório ou determinístico na chave) distribuem escritas quentes por vários shards físicos.',
          'Queries que não incluem a chave de sharding obrigam o coordenador a executar um padrão *scatter-gather* sobre todos os shards, degradando a latência de cauda (p99) à velocidade do nó mais lento. Índices secundários globais ou projeções materializadas mitigam este padrão.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Particionamento Hash e Consulta de Distribuição por Shard em PostgreSQL/Citus (SQL)',
        language: 'sql',
        code: `-- Distribuição horizontal de tabela transacional por tenant_id
SELECT create_distributed_table('telemetry_events', 'tenant_id');

-- Diagnóstico de skew entre shards após ingestão intensiva
SELECT nodename, shardid, pg_size_pretty(shard_size) AS tamanho_shard
FROM citus_shards
WHERE table_name = 'telemetry_events'::regclass
ORDER BY shard_size DESC
LIMIT 15;`,
        explanation:
          'Comando de distribuição horizontal em Citus seguido de inspeção do tamanho físico de cada shard para identificar desequilíbrios de carga (data skew).',
      },
    ],
  },
  'mod01-cap05': {
    extraSubtopics: [
      {
        id: 'mod01-cap05-ext01',
        title: 'Relógios Lógicos, Lamport Timestamps e Hybrid Logical Clocks (HLC)',
        content: [
          'Relógios físicos de parede (NTP) sofrem deriva e saltos retroativos, sendo insuficientes para ordenar causalmente escritas concorrentes entre regiões. Relógios de Lamport e Vector Clocks estabelecem ordem parcial causal (*happens-before*) sem depender de sincronização física perfeita.',
          'Bases distribuídas modernas como CockroachDB e YugabyteDB combinam tempo físico com contadores lógicos através de *Hybrid Logical Clocks (HLC)*, mantendo timestamps próximos do tempo real enquanto preservam garantias rigorosas de causalidade e isolamento Snapshot.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Verificação de Deriva de Relógio e Consistência em Cluster Distribuído (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Auditar sincronização NTP/chrony crítica para sistemas distribuídos e HLC
chronyc tracking
chronyc sources -v

# Validar estado de nós e sincronização de quórum num cluster CockroachDB/Cassandra
cockroach node status --certs-dir=/etc/cockroach/certs --host=10.10.2.11:26257`,
        explanation:
          'Diagnóstico operacional da deriva de relógio via chrony e verificação do estado de nós distribuídos, essencial para evitar violações de janelas de incerteza temporal.',
      },
    ],
  },
  'mod01-cap06': {
    extraSubtopics: [
      {
        id: 'mod01-cap06-ext01',
        title: 'Event Time vs. Processing Time e Gestão de Dados Atrasados (Late Data)',
        content: [
          'Distinguir o instante em que o fenómeno ocorreu (*event time*) do instante em que o registo chegou ao motor de computação (*processing time*) é indispensável para resultados determinísticos sob reprocessamento ou falhas de rede em dispositivos móveis.',
          'Os motores combinam *watermarks* heurísticas com *allowed lateness* e saídas secundárias (*side outputs*) para decidir durante quanto tempo manter estado de janela aberto e como encaminhar registos que chegam fora da janela de tolerância.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Definição de Job Flink SQL com Watermark Declarativa e Janela Tumbling',
        language: 'sql',
        code: `CREATE TABLE pedidos_stream (
  order_id STRING,
  store_id STRING,
  amount DECIMAL(10, 2),
  event_ts TIMESTAMP(3),
  WATERMARK FOR event_ts AS event_ts - INTERVAL '30' SECOND
) WITH (
  'connector' = 'kafka',
  'topic' = 'orders.events.v1',
  'properties.bootstrap.servers' = 'kafka:9092',
  'format' = 'json'
);

SELECT store_id, window_start, window_end, SUM(amount) AS total_vendas
FROM TABLE(TUMBLE(TABLE pedidos_stream, DESCRIPTOR(event_ts), INTERVAL '5' MINUTES))
GROUP BY store_id, window_start, window_end;`,
        explanation:
          'Declaração de tabela em Flink SQL aplicando watermark de 30 segundos sobre event_ts para tolerar atrasos de rede em agregações por janela fixa de 5 minutos.',
      },
    ],
  },
  'mod01-cap07': {
    extraSubtopics: [
      {
        id: 'mod01-cap07-ext01',
        title: 'Camadas Bronze, Silver e Gold e Controlo de Custos em Object Storage',
        content: [
          'A organização em camadas (Bronze para ingestão bruta imutável, Silver para dados conformados e deduplicados, Gold para agregados de negócio) separa responsabilidades de ingestão e modelação, permitindo reconstruir camadas superiores a partir da camada Bronze em caso de erro de lógica.',
          'Em armazenamento de objetos (S3, ADLS, GCS), políticas de ciclo de vida (*lifecycle policies*) transitam partições antigas da camada Bronze para classes *Infrequent Access* ou *Glacier* e expiram ficheiros órfãos de transações abortadas.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Política de Lifecycle S3 para Camadas Bronze/Silver em Data Lake (JSON)',
        language: 'json',
        code: `{
  "Rules": [
    {
      "ID": "bronze-tiering-e-limpeza-abortos",
      "Status": "Enabled",
      "Filter": { "Prefix": "bronze/" },
      "Transitions": [
        { "Days": 90, "StorageClass": "STANDARD_IA" },
        { "Days": 365, "StorageClass": "GLACIER_IR" }
      ],
      "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 3 }
    }
  ]
}`,
        explanation:
          'Regra declarativa de ciclo de vida S3 para otimizar custos da camada Bronze e remover uploads multipart incompletos deixados por falhas de pipelines.',
      },
    ],
  },
  'mod01-cap08': {
    extraSubtopics: [
      {
        id: 'mod01-cap08-ext01',
        title: 'Sincronização entre Serving Layer Batch e Real-Time na Arquitetura Lambda',
        content: [
          'Um dos principais custos operacionais da arquitetura Lambda reside na reconciliação das vistas *Batch* e *Speed* na camada de consulta (*Serving Layer*), especialmente quando as definições de janela ou regras de deduplicação divergem entre o código Spark batch e o job streaming.',
          'Boas práticas recomendam partilhar a lógica de transformação via bibliotecas comuns (ou SQL unificado como Flink/Spark SQL) e definir claramente o ponto de corte temporal onde a vista batch autoritativa substitui os resultados provisórios da camada speed.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Reprocessamento Kappa via Reset Seguro de Consumer Group (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# 1. Confirmar que o job consumidor está parado antes de reposicionar offsets
kafka-consumer-groups.sh --bootstrap-server kafka-01:9092 \\
  --group kappa-orders-aggregator-v2 --describe

# 2. Simular (dry-run) o reset de offsets para uma data específica de reprocessamento
kafka-consumer-groups.sh --bootstrap-server kafka-01:9092 \\
  --group kappa-orders-aggregator-v2 \\
  --topic orders.raw.v1 \\
  --reset-offsets --to-datetime 2026-11-01T00:00:00.000Z \\
  --dry-run`,
        explanation:
          'Fluxo operacional em arquitetura Kappa para validar e preparar o reprocessamento histórico de um consumidor a partir de um timestamp determinístico.',
      },
    ],
  },
  'mod01-cap09': {
    extraSubtopics: [
      {
        id: 'mod01-cap09-ext01',
        title: 'Resolução de Entidades (Entity Resolution) e Gestão de Conflitos de Fontes',
        content: [
          'Quando múltiplas aplicações contribuem com atributos do mesmo cliente ou produto, a integração exige regras determinísticas de sobrevivência (*survivorship rules*) que definem qual fonte tem precedência por atributo (por exemplo, ERP para NIF fiscal e CRM para contacto atualizado).',
          'Quando não existe chave natural comum, aplicam-se técnicas probabilísticas de *record linkage* baseadas em distância fonética, normalização de strings e pesos de concordância para gerar o *Golden Record* sem duplicar entidades.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Catálogo Federado Trino para PostgreSQL e Iceberg (Properties)',
        language: 'properties',
        code: `# /etc/trino/catalog/crm_postgres.properties
connector.name=postgresql
connection-url=jdbc:postgresql://pg-crm.internal:5432/crm_db?sslmode=verify-full
connection-user=\${ENV:CRM_RO_USER}
connection-password=\${ENV:CRM_RO_PASS}
case-insensitive-name-matching=true
jdbc-types-mapped-to-varchar=jsonb,uuid`,
        explanation:
          'Declaração de catálogo JDBC no Trino com SSL estrito e injeção de credenciais por variáveis de ambiente para viabilizar consultas federadas com o Data Lake.',
      },
    ],
  },
  'mod01-cap10': {
    extraSubtopics: [
      {
        id: 'mod01-cap10-ext01',
        title: 'Deteção Estatística de Drift de Volume e Schema Anomaly Detection',
        content: [
          'Monitorizar apenas o código HTTP ou o estado de sucesso do pipeline não deteta falhas silenciosas, como uma origem que passa a enviar ficheiros vazios ou com valores nulos em 40% das linhas.',
          'Plataformas de observabilidade de dados calculam métricas contínuas de perfilagem (volume diário, percentagem de nulos, cardinalidade distinta e distribuição por quantis) contra médias móveis sazonais, disparando alertas e bloqueios antes de contaminar dashboards executivos.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Regra de Alerta Prometheus para Atraso de Frescura (Freshness SLO) de Pipelines',
        language: 'promql',
        code: `# Alerta quando a última partição gold ultrapassa 90 minutos de atraso face ao relógio atual
(time() - max by (dataset, domain) (data_pipeline_last_success_timestamp_seconds{layer="gold"})) > 5400

# Taxa de registos rejeitados para quarentena acima de 2% numa janela de 15 minutos
sum by (pipeline) (rate(pipeline_records_quarantined_total[15m]))
/
clamp_min(sum by (pipeline) (rate(pipeline_records_processed_total[15m])), 1) > 0.02`,
        explanation:
          'Expressões PromQL para monitorizar em tempo real a violação de SLO de frescura de tabelas Gold e picos anómalos de registos enviados para quarentena.',
      },
    ],
  },
  'mod01-cap11': {
    diagramId: 'lakehouse-iceberg-architecture',
    extraSubtopics: [
      {
        id: 'mod01-cap11-ext01',
        title: 'Copy-on-Write (CoW) vs. Merge-on-Read (MoR) em Lakehouses',
        content: [
          'Em atualizações e remoções frequentes (como pedidos GDPR ou fluxos CDC), o modo *Copy-on-Write* reescreve ficheiros Parquet inteiros a cada commit, garantindo leitura rápida à custa de amplificação de escrita.',
          'O modo *Merge-on-Read* regista apenas ficheiros *positional delete* ou *equality delete* no commit, reduzindo drasticamente a latência de escrita streaming, mas exigindo compactação assíncrona regular para evitar degradação progressiva das leituras.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Especificação Declarativa de Data Product no Padrão Data Mesh (YAML)',
        language: 'yaml',
        code: `apiVersion: datamesh.company.io/v1
kind: DataProduct
metadata:
  name: customer-orders-gold
  domain: commerce
  owner: team-checkout-data@company.pt
spec:
  outputPorts:
    - name: iceberg-orders-v2
      format: iceberg
      location: s3://mesh-commerce-prod/gold/orders_v2
      slo:
        freshnessMinutes: 15
        availabilityPercent: 99.9
      schemaContract: contracts/orders_v2.avsc`,
        explanation:
          'Contrato declarativo de Data Product formalizando propriedade de domínio, porta de saída Iceberg e SLOs verificáveis no ecossistema Data Mesh.',
      },
    ],
  },

  // =========================================================================
  // MÓDULO 02 — ENGENHARIA DE DADOS
  // =========================================================================
  'mod02-cap01': {
    extraSubtopics: [
      {
        id: 'mod02-cap01-ext01',
        title: 'Pushdown de Computação e Gestão de Staging Intermédio',
        content: [
          'No modelo ELT moderno, a eficiência resulta de empurrar junções, agregações e filtragens diretamente para o motor analítico de destino (*query pushdown*), tirando partido de execução vetorizada e compressão colunar em vez de serializar milhões de registos num servidor ETL intermédio.',
          'Contudo, o staging intermédio permanece essencial para desacoplar falhas de rede das fontes operacionais, aplicar mascaramento de campos sensíveis antes da exposição aos analistas e manter histórico auditável das cargas brutas.',
        ],
      },
      {
        id: 'mod02-cap01-ext02',
        title: 'Idempotência, Reprocessamento e Gestão de Mudanças de Schema na Origem',
        content: [
          'Pipelines ETL/ELT resilientes garantem que a reexecução de um lote para a mesma janela temporal produz exatamente o mesmo estado final no destino, utilizando padrões *DELETE + INSERT* por partição ou comandos `MERGE` atómicos.',
          'Para lidar com *schema drift* na origem (novas colunas ou alteração de tipos), mecanismos de evolução controlada como `on_schema_change: append_new_columns` evitam falhas abruptas noturnas enquanto registam alertas para revisão formal do contrato de dados.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Script Python de Ingestão Extract-Load Idempotente para Staging Parquet',
        language: 'python',
        code: `import os
import duckdb

def extract_to_staging(pg_dsn: str, batch_date: str, out_uri: str) -> None:
    con = duckdb.connect()
    con.execute("INSTALL postgres; LOAD postgres;")
    con.execute(f"ATTACH '{pg_dsn}' AS src (TYPE POSTGRES, READ_ONLY);")
    # Escrita atómica de partição diária com compressão ZSTD
    con.execute(f"""
        COPY (
            SELECT id, customer_id, status, amount_cents, updated_at
            FROM src.public.invoices
            WHERE updated_at >= '{batch_date}'::DATE
              AND updated_at < ('{batch_date}'::DATE + INTERVAL 1 DAY)
        ) TO '{out_uri}/dt={batch_date}/data.parquet'
        (FORMAT PARQUET, COMPRESSION ZSTD, OVERWRITE_OR_IGNORE true);
    """)`,
        explanation:
          'Exemplo de camada Extract-Load (EL) em Python + DuckDB exportando diretamente partições diárias comprimidas em ZSTD de forma idempotente.',
      },
    ],
  },
  'mod02-cap02': {
    extraSubtopics: [
      {
        id: 'mod02-cap02-ext01',
        title: 'Checkpointing de Posição, Deduplicação e Entrega At-Least-Once',
        content: [
          'Collectors de ingestão em tempo real mantêm estado persistente local (como ficheiros de cursor ou SQLite de checkpoints) com o deslocamento exato já lido em ficheiros de log ou filas, permitindo retomar após reinícios sem perder eventos.',
          'Como falhas podem ocorrer após enviar um lote mas antes de gravar o checkpoint, a entrega prática na ingestão é quase sempre *at-least-once*, cabendo à camada seguinte deduplicar eventos através de um identificador único determinístico (`event_id`).',
        ],
      },
      {
        id: 'mod02-cap02-ext02',
        title: 'Buffering em Disco, Compressão em Voo e Proteção contra Picos de Tráfego',
        content: [
          'Picos súbitos de tráfego (como campanhas ou falhas em cascata que geram milhões de linhas de log) podem esgotar a memória dos agentes coletores. A configuração de buffers limitados em disco (*disk-backed buffers*) impede OOM kills sem sacrificar estabilidade do host produtor.',
          'A compressão em voo (`lz4` ou `zstd`) combinada com agrupamento temporal curto (`linger_ms` entre 10 e 50 ms) multiplica o débito efetivo sobre a rede mantendo a latência dentro de dezenas de milissegundos.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inspeção de Métricas e Backpressure de Agente de Ingestão Vector (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Validar sintaxe e topologia do ficheiro de configuração Vector antes do reload
vector validate /etc/vector/vector.yaml

# Consultar endpoint interno de saúde e contadores de buffer/erros em tempo real
curl -fsS http://127.0.0.1:8686/graphql \\
  -H 'Content-Type: application/json' \\
  -d '{"query":"{ components { edges { node { componentId metrics { sentEventsTotal { sentEventsTotal } } } } } }"}'`,
        explanation:
          'Validação prévia de configuração e consulta via API GraphQL local do Vector para auditar o débito real de eventos e detetar retenções no pipeline.',
      },
    ],
  },
  'mod02-cap03': {
    extraSubtopics: [
      {
        id: 'mod02-cap03-ext01',
        title: 'Pools de Execução, Concurrency Limits e SLA Miss Callbacks',
        content: [
          'Sem isolamento por *pools* de recursos, uma vaga de backfills históricos pode ocupar todos os workers disponíveis e bloquear pipelines críticos de negócio. A definição de pools dedicados por base de dados ou domínio protege as origens OLTP contra sobrecarga de conexões.',
          'Alertas de SLA configurados por tarefa notificam equipas antes mesmo de o job falhar, sempre que a execução ultrapassa a janela esperada de conclusão.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Definição de Assets e Dependências Data-Aware em Dagster (Python)',
        language: 'python',
        code: `from dagster import asset, AssetExecutionContext, FreshnessPolicy

@asset(group_name="core_finance", compute_kind="sql")
def raw_payments() -> list[dict]:
    return [{"id": 1, "amount": 120.50}]

@asset(
    group_name="core_finance",
    compute_kind="python",
    freshness_policy=FreshnessPolicy(maximum_lag_minutes=60),
)
def daily_revenue_summary(context: AssetExecutionContext, raw_payments: list[dict]) -> float:
    total = sum(row["amount"] for row in raw_payments)
    context.log.info(f"Receita agregada calculada: {total}")
    return total`,
        explanation:
          'Modelação declarativa orientada a ativos (Data-Aware) em Dagster com política explícita de frescura máxima de 60 minutos.',
      },
    ],
  },
  'mod02-cap04': {
    extraSubtopics: [
      {
        id: 'mod02-cap04-ext01',
        title: 'Gestão de Replication Slots e Prevenção de Crescimento Descontrolado de WAL',
        content: [
          'Em PostgreSQL, um *replication slot* lógico retém todos os ficheiros de Write-Ahead Log (WAL) ainda não confirmados pelo consumidor CDC. Se o conector Debezium parar durante vários dias, o disco da base de dados transacional pode encher até causar indisponibilidade total.',
          'É obrigatório configurar `max_slot_wal_keep_size`, monitorizar continuamente `pg_replication_slots` e implementar *heartbeat tables* em bases com baixo volume de escrita para permitir o avanço do LSN confirmado.',
        ],
      },
      {
        id: 'mod02-cap04-ext02',
        title: 'Snapshots Incrementais sem Bloqueio (DBLog / Watermark Signal)',
        content: [
          'Executar um snapshot inicial tradicional numa tabela com centenas de milhões de linhas bloqueia recursos ou falha a meio sem retoma. O mecanismo de *incremental snapshot* do Debezium lê a tabela por blocos ordenados pela chave primária usando sinais na tabela de sinalização.',
          'Este método intercala leitura em lotes com eventos em tempo real sem segurar transações longas nem provocar `SNAPSHOT TOO OLD` ou bloat severo no motor transacional.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Diagnóstico de Replication Slots e Consumo de WAL CDC no PostgreSQL (SQL)',
        language: 'sql',
        code: `-- Verificar lag em bytes retido por cada replication slot lógico ativo ou inativo
SELECT slot_name,
       plugin,
       active,
       pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS wal_retido,
       pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), confirmed_flush_lsn)) AS lag_consumo
FROM pg_replication_slots
WHERE slot_type = 'logical'
ORDER BY pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn) DESC;`,
        explanation:
          'Consulta crítica de operação para identificar conectores CDC inativos que estejam a reter WAL excessivo no servidor PostgreSQL de origem.',
      },
    ],
  },
  'mod02-cap05': {
    extraSubtopics: [
      {
        id: 'mod02-cap05-ext01',
        title: 'Gestão de Estado em Streaming, Checkpoints e Savepoints',
        content: [
          'Operações com estado (agregações em janela, deduplicação e joins) mantêm tabelas de estado locais (RocksDB ou memória JVM) respaldadas periodicamente por *checkpoints* assíncronos em object storage durável segundo o algoritmo de Chandy-Lamport.',
          'Enquanto checkpoints são automáticos para recuperação de falhas, *savepoints* são disparados manualmente antes de atualizações de código ou escalamento, garantindo portabilidade segura do estado entre versões da aplicação.',
        ],
      },
      {
        id: 'mod02-cap05-ext02',
        title: 'Enriquecimento em Tempo Real com Broadcast State e Temporal Tables',
        content: [
          'Unir um stream de alto débito com tabelas de referência mutáveis (como taxas de câmbio ou regras de fraude) através de consultas síncronas à base externa cria gargalos severos. O padrão *Broadcast State* replica alterações da tabela de referência para todas as tarefas em paralelo.',
          'Alternativamente, *Temporal Table Joins* associam cada evento à versão exata da tabela dimensional válida no `event_time` da ocorrência, assegurando consistência histórica em reprocessamentos.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Checkpointing Incremental e RocksDB em Apache Flink (YAML)',
        language: 'yaml',
        code: `# config.yaml — configurações de resiliência e estado para pipelines Flink em produção
state.backend.type: rocksdb
state.backend.incremental: true
state.checkpoints.dir: s3://datalake-prod-state/flink/checkpoints
state.savepoints.dir: s3://datalake-prod-state/flink/savepoints
execution.checkpointing.interval: 60s
execution.checkpointing.mode: EXACTLY_ONCE
execution.checkpointing.min-pause: 30s
execution.checkpointing.timeout: 10min`,
        explanation:
          'Configuração declarativa Flink ativando backend RocksDB com checkpoints incrementais em S3 e pausas mínimas para evitar contenção de I/O.',
      },
    ],
  },
  'mod02-cap06': {
    extraSubtopics: [
      {
        id: 'mod02-cap06-ext01',
        title: 'Eficiência Colunar: Dictionary Encoding, RLE e Predicate Pushdown',
        content: [
          'Formatos colunares como Apache Parquet atingem rácios de compressão muito superiores aos formatos orientados a linhas porque agrupam valores homogéneos da mesma coluna, permitindo *Run-Length Encoding (RLE)* para sequências repetidas e *Dictionary Encoding* para strings de baixa cardinalidade.',
          'Além disso, metadados de estatísticas min/max guardados no cabeçalho de cada *Row Group* permitem ao motor analítico saltar blocos inteiros sem sequer os descomprimir (*data skipping* / *predicate pushdown*).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inspeção de Metadados, Row Groups e Compressão de Ficheiro Parquet (Python)',
        language: 'python',
        code: `import pyarrow.parquet as pq

parquet_file = pq.ParquetFile("orders_part_0001.parquet")
meta = parquet_file.metadata

print(f"Linhas totais: {meta.num_rows} | Row Groups: {meta.num_row_groups}")
for rg_idx in range(meta.num_row_groups):
    rg = meta.row_group(rg_idx)
    col0 = rg.column(0)
    print(f"RG {rg_idx}: linhas={rg.num_rows}, tamanho_bytes={rg.total_byte_size}, codec={col0.compression}")`,
        explanation:
          'Script de auditoria com PyArrow para inspecionar o dimensionamento dos Row Groups e codecs de compressão reais num ficheiro Parquet gerado pelo pipeline.',
      },
    ],
  },
  'mod02-cap07': {
    extraSubtopics: [
      {
        id: 'mod02-cap07-ext01',
        title: 'Expectativas Estatísticas, Unicidade e Regras Referenciais em Lote',
        content: [
          'Validações puramente sintáticas (tipo de dados não nulo) não detetam anomalias semânticas como preços negativos, duplicação silenciosa de chaves após um join mal escrito ou datas futuras impossíveis.',
          'Suites declarativas como Great Expectations, Soda ou dbt tests formalizam assertivas de unicidade, integridade referencial entre tabelas e intervalos aceitáveis, gerando relatórios auditáveis a cada execução.',
        ],
      },
      {
        id: 'mod02-cap07-ext02',
        title: 'Write-Audit-Publish (WAP) com Branching em Open Table Formats',
        content: [
          'O padrão *Write-Audit-Publish* escreve os novos registos num ramo isolado (*branch* Iceberg ou tabela staging), corre toda a bateria de testes automáticos de qualidade e só promove o ponteiro `main` caso 100% dos checks críticos passem.',
          'Se alguma regra falhar, os consumidores em produção continuam a ler o snapshot anterior sem nunca observarem dados corrompidos ou parciais.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Verificações Declarativas de Qualidade de Dados com SodaCL (YAML)',
        language: 'yaml',
        code: `# checks/orders_silver.yml
checks for orders_silver:
  - row_count > 0
  - duplicate_count(order_id) = 0
  - missing_count(customer_id) = 0
  - invalid_percent(currency) = 0:
      valid values: ['EUR', 'USD', 'GBP']
  - avg(total_amount) between 5 and 5000:
      warn: when < 10`,
        explanation:
          'Especificação declarativa SodaCL validando volume mínimo, unicidade de chave primária, domínio de moeda e limiares estatísticos antes da promoção de dados.',
      },
    ],
  },
  'mod02-cap08': {
    extraSubtopics: [
      {
        id: 'mod02-cap08-ext01',
        title: 'Problema dos Small Files e Dimensionamento Ideal de Ficheiros',
        content: [
          'Particionar por colunas de alta cardinalidade (como `user_id` ou `timestamp` ao minuto) cria milhões de ficheiros minúsculos (alguns kilobytes), saturando o NameNode/metastore e tornando a listagem em object storage mais lenta do que a leitura dos dados.',
          'Como regra prática de engenharia em motores analíticos (Spark, Trino, Athena), procura-se atingir ficheiros Parquet entre 128 MB e 512 MB por partição através de coalescência controlada ou compactação periódica.',
        ],
      },
      {
        id: 'mod02-cap08-ext02',
        title: 'Partition Pruning Estático vs. Dinâmico (Dynamic Partition Pruning)',
        content: [
          'O *Static Partition Pruning* ocorre em tempo de compilação da query quando o predicado compara a coluna de partição com literais constantes (ex.: `WHERE dt = "2026-11-10"`).',
          'O *Dynamic Partition Pruning (DPP)* permite ao motor injetar em tempo de execução um filtro obtido após ler a tabela de dimensão (broadcast) diretamente no scan da tabela de factos particionada, evitando leituras desnecessárias em joins estrela.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Tamanho de Ficheiros e Partições em Data Lake via AWS CLI / Bash',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Contabilizar total de objetos e identificar prefixos com ficheiros abaixo de 1 MB (small files)
aws s3 ls s3://datalake-prod/silver/events/ --recursive | awk '
  { total++; bytes += $3; if ($3 > 0 && $3 < 1048576) small++ }
  END { printf "Total ficheiros: %d | Pequenos (<1MB): %d (%.1f%%) | Total GB: %.2f\\n",
        total, small, (total ? small*100/total : 0), bytes/1073741824 }'`,
        explanation:
          'Script de diagnóstico rápido para quantificar a percentagem de ficheiros fragmentados abaixo de 1 MB num prefixo S3 do Data Lake.',
      },
    ],
  },
  'mod02-cap09': {
    extraSubtopics: [
      {
        id: 'mod02-cap09-ext01',
        title: 'Compromisso de Micro-Batching, P99 Tail Latency e Serialização Zero-Copy',
        content: [
          'Aumentar o tamanho dos lotes melhora a eficiência de compressão e reduz chamadas de rede por evento, mas eleva linearmente a latência mínima do pipeline. Ajustar o `linger.ms` ou o intervalo de trigger exige alinhar o SLO de frescura com o orçamento de CPU.',
          'Formatos em memória partilhada como Apache Arrow permitem transferir lotes colunares entre Python, JVM e motores C++/Rust (*zero-copy*) sem custos repetidos de serialização e desserialização.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Benchmark Rápido de Throughput de Produtor Kafka com `kafka-producer-perf-test` (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Medir throughput (MB/s) e latência p95/p99 com compressão lz4 e batching 64KB
kafka-producer-perf-test.sh \\
  --topic perf-benchmark-events \\
  --num-records 500000 \\
  --record-size 1024 \\
  --throughput -1 \\
  --producer-props bootstrap.servers=kafka-01:9092 acks=all compression.type=lz4 batch.size=65536 linger.ms=10`,
        explanation:
          'Ferramenta oficial de benchmarking para validar empiricamente o impacto das afinações de batch.size, linger.ms e compressão no débito e latência de cauda.',
      },
    ],
  },
  'mod02-cap10': {
    extraSubtopics: [
      {
        id: 'mod02-cap10-ext01',
        title: 'Classificação de Erros: Transientes vs. Permanentes (Poison Pills)',
        content: [
          'Retentar cegamente um erro permanente de parsing JSON ou violação de constraint NOT NULL apenas desperdiça recursos e atrasa eventos saudáveis atrás da mensagem defeituosa (*head-of-line blocking*).',
          'Pipelines robustos distinguem exceções transientes (timeouts de rede, *rate limiting* HTTP 429, indisponibilidade temporária do destino) de *poison pills* determinísticas, aplicando retry com backoff exponencial apenas às primeiras e encaminhando imediatamente as segundas para a DLQ com metadados completos da falha.',
        ],
      },
      {
        id: 'mod02-cap10-ext02',
        title: 'Estratégias de Reprocessamento da Dead Letter Queue',
        content: [
          'Uma DLQ sem processo operacional de revisão e reprocessamento torna-se um cemitério silencioso de dados. Cada registo encaminhado deve conter o payload original, tópico/partição de origem, timestamp do erro e stack trace resumido.',
          'Após correção do parser ou atualização do schema de destino, um consumidor dedicado de replay lê a DLQ até ao offset marcado, prevenindo loops infinitos caso novas falhas ocorram.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inspeção de Mensagens e Cabeçalhos de Erro na DLQ via `kcat` (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Ler os últimos 5 eventos da Dead Letter Queue exibindo headers de exceção e offset
kcat -b kafka-01:9092 -C -t orders.connect.dlq -o -5 -c 5 \\
  -f '\\n--- Offset %o | Partição %p | Key: %k ---\\nHeaders: %h\\nPayload: %s\\n'`,
        explanation:
          'Diagnóstico via kcat para inspecionar rapidamente payload original e headers de exceção injetados pelo Kafka Connect na Dead Letter Queue.',
      },
    ],
  },
  'mod02-cap11': {
    extraSubtopics: [
      {
        id: 'mod02-cap11-ext01',
        title: 'Ambientes Efêmeros por Pull Request e Linting SQL Automatizado',
        content: [
          'Em DataOps, cada Pull Request provisiona um schema efémero isolado (ou clone zero-copy em Snowflake/LakeFS) onde apenas os modelos modificados e os seus dependentes diretos (`state:modified+`) são executados contra dados reais ou mascarados.',
          'Ferramentas como SQLFluff integradas em hooks de CI aplicam padronização automática de sintaxe, aliases explícitos e prevenção de `SELECT *` antes mesmo da revisão humana.',
        ],
      },
      {
        id: 'mod02-cap11-ext02',
        title: 'Observabilidade de Releases e Rollback Determinístico de Dados',
        content: [
          'Ao contrário de código stateless, reverter uma versão de código de pipeline nem sempre reverte dados corrompidos já persistidos nas tabelas de destino.',
          'A combinação de tagging de versões no Git com snapshots imutáveis em Open Table Formats (`ROLLBACK TO SNAPSHOT`) permite restaurar simultaneamente o código e o estado consistente dos dados em minutos.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Linter SQLFluff para Padronização DataOps em CI (INI)',
        language: 'ini',
        code: `[sqlfluff]
dialect = postgres
templater = dbt
max_line_length = 110
exclude_rules = LT05

[sqlfluff:rules:capitalisation.keywords]
capitalisation_policy = upper

[sqlfluff:rules:aliasing.table]
aliasing = explicit`,
        explanation:
          'Ficheiro `.sqlfluff` declarativo utilizado em pipelines DataOps para impor maiúsculas em palavras-chave SQL, aliases explícitos e compatibilidade com templates dbt.',
      },
    ],
  },
  'mod02-cap12': {
    extraSubtopics: [
      {
        id: 'mod02-cap12-ext01',
        title: 'Contratos de Modelo, Snapshots SCD2 e Documentação Viva em dbt',
        content: [
          'A partir do dbt Core 1.5+, `model contracts` permitem impor tipos de colunas e restrições diretamente no DDL gerado pelo warehouse antes da inserção, garantindo que alterações acidentais num modelo intermédio nunca quebrem APIs analíticas a jusante.',
          'Para tabelas dimensionais sem histórico nativo na origem, blocos `dbt snapshot` automatizam a manutenção de Slowly Changing Dimensions Tipo 2 com colunas `dbt_valid_from` e `dbt_valid_to`.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Execução Seletiva de Slim CI e Geração de Linhagem em dbt CLI (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Executar apenas modelos alterados e os seus descendentes diretos comparando com o manifest de produção
dbt build --select state:modified+ --defer --state ./prod-artifacts --target ci

# Gerar artefactos de documentação e validar ausência de modelos órfãos sem testes
dbt docs generate --no-compile`,
        explanation:
          'Comandos dbt de CI contínuo utilizando Slim CI (--defer --state) para reduzir drasticamente tempo e custo computacional em alterações incrementais.',
      },
    ],
  },

  // =========================================================================
  // MÓDULO 03 — APACHE KAFKA
  // =========================================================================
  'mod03-cap01': {
    extraSubtopics: [
      {
        id: 'mod03-cap01-ext01',
        title: 'Zero-Copy (`sendfile`), Page Cache do Kernel e Desempenho Sequencial',
        content: [
          'O Apache Kafka evita copiar dados repetidamente entre o espaço do kernel e o espaço de utilizador da JVM: os produtores escrevem diretamente para a *Page Cache* do Linux, e os consumidores leem através da chamada de sistema `sendfile()`, transferindo bytes diretamente da cache de páginas para o socket de rede.',
          'Por depender intensamente da Page Cache do sistema operativo e de escritas sequenciais em disco, dimensionar heap JVM modesto (tipicamente 6 a 8 GB) e deixar a maioria da RAM livre para o kernel garante desempenho ótimo sem pausas longas de Garbage Collector.',
        ],
      },
      {
        id: 'mod03-cap01-ext02',
        title: 'Arquitetura KRaft e Eliminação do ZooKeeper',
        content: [
          'Desde o Kafka 3.3+ em produção (e obrigatório no Kafka 4.0), o protocolo KRaft substitui o cluster externo ZooKeeper por um quórum Raft interno que gere os metadados do cluster num tópico dedicado (`__cluster_metadata`).',
          'Esta unificação simplifica drasticamente a operação, acelera a recuperação de falhas do controlador ativo de minutos para milissegundos e permite escalar para centenas de milhares de partições.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Estado do Quórum de Metadados KRaft via CLI (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Verificar estado do quórum Raft de controladores KRaft e lag dos observadores
kafka-metadata-quorum.sh --bootstrap-server kafka-01:9092 describe --status
kafka-metadata-quorum.sh --bootstrap-server kafka-01:9092 describe --replication`,
        explanation:
          'Comandos operacionais para verificar o líder atual do quórum KRaft, eleitores ativos e eventual atraso de replicação de metadados.',
      },
    ],
  },
  'mod03-cap02': {
    extraSubtopics: [
      {
        id: 'mod03-cap02-ext01',
        title: 'Particionador DefaultStickyPartitioner e Preservação de Ordem por Chave',
        content: [
          'Quando uma mensagem possui chave nula, versões modernas de produtores usam um particionador *sticky* que enche um lote inteiro para uma partição antes de rodar para a seguinte, maximizando compressão e reduzindo o número de pedidos de rede.',
          'Quando a ordem estrita por entidade (ex.: eventos da mesma conta bancária) é obrigatória, a chave de particionamento determina a partição via hash Murmur2. Ativar `enable.idempotence=true` e `max.in.flight.requests.per.connection <= 5` garante ordem sem duplicação mesmo sob retransmissões.',
        ],
      },
      {
        id: 'mod03-cap02-ext02',
        title: 'Gestão de `max.poll.interval.ms` vs. `session.timeout.ms` no Consumer',
        content: [
          'É fundamental distinguir os dois temporizadores do consumidor: `session.timeout.ms` controla a thread de background de heartbeats (deteta morte física do processo), enquanto `max.poll.interval.ms` mede o tempo máximo entre chamadas sucessivas a `poll()` na thread principal.',
          'Se o processamento de um lote demorar mais do que `max.poll.interval.ms`, o coordenador expulsa o consumidor do grupo provocando um rebalanceamento contínuo (*rebalance storm*). Reduzir `max.poll.records` ou processar assincronamente resolve este problema.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração Hardened de Produtor e Consumidor para Produção (Properties)',
        language: 'properties',
        code: `# Produtor Idempotente Seguro
acks=all
enable.idempotence=true
retries=2147483647
delivery.timeout.ms=120000
compression.type=zstd
linger.ms=15
batch.size=65536

# Consumidor com Isolamento Transacional e Poll Controlado
isolation.level=read_committed
enable.auto.commit=false
max.poll.records=250
max.poll.interval.ms=300000
session.timeout.ms=45000`,
        explanation:
          'Conjunto de propriedades recomendadas para produção assegurando durabilidade com acks=all, leitura apenas de transações confirmadas e prevenção de rebalanceamentos por processamento lento.',
      },
    ],
  },
  'mod03-cap03': {
    extraSubtopics: [
      {
        id: 'mod03-cap03-ext01',
        title: 'In-Sync Replicas (ISR), `min.insync.replicas` e Unclean Leader Election',
        content: [
          'O conjunto ISR lista as réplicas seguidoras que mantêm sincronia próxima com o líder dentro de `replica.lag.time.max.ms`. Quando o produtor envia `acks=all`, todas as réplicas atualmente no ISR têm de confirmar escrita antes da resposta positiva.',
          'Definir `min.insync.replicas=2` num tópico com fator de replicação 3 protege contra perda de dados caso um broker caia, enquanto manter `unclean.leader.election.enable=false` impede que uma réplica desatualizada assuma a liderança sacrificando registos confirmados.',
        ],
      },
      {
        id: 'mod03-cap03-ext02',
        title: 'Dimensionamento de Número de Partições e Impacto em File Descriptors',
        content: [
          'Cada partição é a unidade de paralelismo do Kafka, mas também consome descritores de ficheiro abertos (segmentos `.log`, `.index`, `.timeindex`), memória para buffers e tempo de eleição em caso de falha do broker.',
          'Super-particionar desnecessariamente um tópico pequeno degrada latência end-to-end; o número de partições deve ser calculado dividindo o débito alvo pelo débito sustentável de um único consumidor ou produtor, com margem moderada para crescimento.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Verificação de Partições Sub-Replicadas e Configuração Efetiva de Tópico (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Detetar imediatamente partições com perda de redundância ou sem líder ativo
kafka-topics.sh --bootstrap-server kafka-01:9092 --describe --under-replicated-partitions
kafka-topics.sh --bootstrap-server kafka-01:9092 --describe --unavailable-partitions

# Validar configurações dinâmicas aplicadas a um tópico específico
kafka-configs.sh --bootstrap-server kafka-01:9092 \\
  --entity-type topics --entity-name customer-profiles-v1 --describe`,
        explanation:
          'Diagnóstico essencial de saúde de replicação e auditoria das propriedades dinâmicas de retenção/compactação de um tópico em produção.',
      },
    ],
  },
  'mod03-cap04': {
    extraSubtopics: [
      {
        id: 'mod03-cap04-ext01',
        title: 'Idempotent Producer: PID, Sequence Numbers e Prevenção de Duplicados',
        content: [
          'Mesmo sem transações multi-partição, o produtor idempotente atribui a cada instância um *Producer ID (PID)* e incrementa monotonicamente um *Sequence Number* por partição.',
          'Se uma confirmação de escrita se perder na rede e o produtor reenviar o lote, o broker deteta que o sequence number já foi gravado no log e devolve ACK imediato sem persistir uma cópia duplicada.',
        ],
      },
      {
        id: 'mod03-cap04-ext02',
        title: 'Marcadores de Transação (`COMMIT`/`ABORT`) e Impacto em `isolation.level`',
        content: [
          'O coordenador de transações regista estados no tópico interno `__transaction_state` e escreve marcadores especiais de controlo no final de cada transação nas partições envolvidas.',
          'Consumidores com `read_uncommitted` leem mensagens imediatamente antes do commit (menor latência, risco de ler transações abortadas), enquanto `read_committed` retém a entrega até ao marcador `COMMIT` respeitando o *Last Stable Offset (LSO)*.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inspeção de Transações Ativas e Presas (Hanging Transactions) no Cluster (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Listar todas as transações ativas e identificar transações antigas bloqueando o LSO
kafka-transactions.sh --bootstrap-server kafka-01:9092 list

# Descrever detalhe de um transactional.id suspeito de estar bloqueado
kafka-transactions.sh --bootstrap-server kafka-01:9092 \\
  describe --transactional-id orders-processor-tx-01`,
        explanation:
          'Comandos administrativos para detetar transações abertas há demasiado tempo que estejam a bloquear a leitura de consumidores read_committed.',
      },
    ],
  },
  'mod03-cap05': {
    extraSubtopics: [
      {
        id: 'mod03-cap05-ext01',
        title: 'Protocolo KIP-848: Rebalanceamento Server-Side na Nova Geração',
        content: [
          'Introduzido a partir do Kafka 3.7+ e amadurecido no Kafka 4.0, o novo protocolo de consumidor KIP-848 move o cálculo de atribuição de partições dos clientes para o *Group Coordinator* no broker.',
          'Isto elimina as pausas *stop-the-world* globais e torna a entrada/saída de consumidores incremental e quase instantânea, simplificando a implementação de clientes em diversas linguagens.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Monitorização de Consumer Lag, Membros Ativos e Estratégia de Atribuição (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Auditar lag por partição, offset atual, log-end-offset e ID do consumidor atribuído
kafka-consumer-groups.sh --bootstrap-server kafka-01:9092 \\
  --group payments-enricher-group --describe --members --verbose

# Listar apenas partições e lag detalhado
kafka-consumer-groups.sh --bootstrap-server kafka-01:9092 \\
  --group payments-enricher-group --describe`,
        explanation:
          'Inspeção detalhada dos membros ativos, static instance IDs e atraso por partição para diagnosticar desequilíbrios ou consumidores bloqueados.',
      },
    ],
  },
  'mod03-cap06': {
    extraSubtopics: [
      {
        id: 'mod03-cap06-ext01',
        title: 'Tópicos Internos do Connect Distributed e Balanceamento de Tasks',
        content: [
          'No modo distribuído, múltiplos workers Kafka Connect coordenam-se automaticamente através de três tópicos compactados internos: `config.storage.topic`, `offset.storage.topic` e `status.storage.topic`.',
          'É crítico que estes tópicos sejam criados com `cleanup.policy=compact` e fator de replicação mínimo 3; caso contrário, a perda de histórico de offsets pode forçar uma nova extração completa da base de origem.',
        ],
      },
      {
        id: 'mod03-cap06-ext02',
        title: 'Gestão de Erros, `errors.tolerance` e Predicados em SMTs',
        content: [
          'Combinar *Predicates* (como `RecordIsTombstone` ou `HasHeaderKey`) com *Single Message Transforms* permite aplicar transformações condicionalmente apenas aos registos adequados, evitando exceções em eventos de remoção (*tombstones*).',
          'Configurar `errors.tolerance=all` em conjunto com um tópico DLQ dedicado e `errors.deadletterqueue.context.headers.enable=true` isola registos malformados sem derrubar toda a task do conector.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Administração e Diagnóstico de Conectores via API REST Kafka Connect (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

CONNECT_URL="http://kafka-connect:8083"

# Verificar estado do conector e de cada task individual
curl -fsS "\${CONNECT_URL}/connectors/s3-orders-sink/status" | jq .

# Reiniciar apenas as tasks em estado FAILED sem interromper as saudáveis
curl -fsS -X POST "\${CONNECT_URL}/connectors/s3-orders-sink/restart?includeTasks=true&onlyFailed=true"`,
        explanation:
          'Operação diária via REST API do Kafka Connect para consultar o estado detalhado de tasks e recuperar seletivamente apenas tasks falhadas.',
      },
    ],
  },
  'mod03-cap07': {
    extraSubtopics: [
      {
        id: 'mod03-cap07-ext01',
        title: 'Interactive Queries, State Store Changelog e Tempo de Recuperação',
        content: [
          'Cada *State Store* local (RocksDB) no Kafka Streams é automaticamente respaldado por um tópico compactado de changelog no cluster Kafka. Quando uma instância falha, as partições são reatribuídas a outro nó que reconstrói o estado lendo o changelog.',
          'Manter `num.standby.replicas >= 1` mantém cópias quentes do estado noutros nós, reduzindo o tempo de recuperação após failover de dezenas de minutos para poucos segundos.',
        ],
      },
      {
        id: 'mod03-cap07-ext02',
        title: 'KStream vs. KTable vs. GlobalKTable',
        content: [
          'Um `KStream` representa um fluxo imutável de inserções onde cada evento é independente, enquanto uma `KTable` representa um changelog de estado atual atualizado por chave (com semântica upsert e tombstones para remoção).',
          'Uma `GlobalKTable` replica todas as partições do tópico para cada instância da aplicação, viabilizando joins sem requerer co-particionamento pela mesma chave.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Produção Kafka Streams com Standby Replicas e RocksDB Tuning (Properties)',
        language: 'properties',
        code: `application.id=fraud-window-aggregator-v1
bootstrap.servers=kafka-01:9092,kafka-02:9092
processing.guarantee=exactly_once_v2
num.standby.replicas=1
num.stream.threads=4
statestore.cache.max.bytes=134217728
commit.interval.ms=100
topology.optimization=all`,
        explanation:
          'Propriedades de tuning para aplicações Kafka Streams garantindo exactly_once_v2, 1 réplica standby quente para failover rápido e otimização automática de topologia.',
      },
    ],
  },
  'mod03-cap08': {
    extraSubtopics: [
      {
        id: 'mod03-cap08-ext01',
        title: 'Impacto de Tombstones na Compactação e Serialização de Tipos Numéricos',
        content: [
          'Quando uma linha é apagada na base transacional, o Debezium emite primeiro um evento com `op: "d"` e imediatamente a seguir um evento *tombstone* (chave preenchida, valor `null`) para permitir que a compactação do Kafka remova definitivamente a chave após `delete.retention.ms`.',
          'Colunas financeiras `DECIMAL/NUMERIC` são por oposição codificadas em bytes binários por defeito para máxima precisão; configurar `decimal.handling.mode=string` ou `double` evita incompatibilidades em consumidores analíticos simples.',
        ],
      },
      {
        id: 'mod03-cap08-ext02',
        title: 'Prevenção de Loop de Feedback em Arquiteturas Bidirecionais e Heartbeats',
        content: [
          'Em bases PostgreSQL com baixo movimento, tabelas sem alterações fazem com que o LSN confirmado não avance, mantendo WAL antigo de outras tabelas do servidor. Configurar `heartbeat.interval.ms=10000` e `heartbeat.action.query` resolve definitivamente este bloqueio.',
          'Se existir escrita de volta para a origem, a filtragem por transação ou tabela dedicada impede ciclos infinitos de eventos CDC.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Validação de Publicação Lógica e Heartbeat Table no PostgreSQL para Debezium (SQL)',
        language: 'sql',
        code: `-- Criar publicação explícita apenas para as tabelas autorizadas (princípio do menor privilégio)
CREATE PUBLICATION dbz_orders_pub FOR TABLE public.orders, public.outbox_events, public.debezium_heartbeat;

-- Auditar tabelas incluídas na publicação lógica
SELECT schemaname, tablename
FROM pg_publication_tables
WHERE pubname = 'dbz_orders_pub';`,
        explanation:
          'Declaração controlada de publicação lógica no PostgreSQL limitando o Debezium apenas às tabelas necessárias em vez de FOR ALL TABLES.',
      },
    ],
  },
  'mod03-cap09': {
    extraSubtopics: [
      {
        id: 'mod03-cap09-ext01',
        title: 'Métricas JMX Vitais: UnderReplicatedPartitions, RequestHandler e LogFlush',
        content: [
          'A monitorização proativa de clusters Kafka assenta em três pilares JMX: integridade de replicação (`UnderReplicatedPartitions == 0`, `ActiveControllerCount == 1`), saturação de threads (`RequestHandlerAvgIdlePercent > 30%`, `NetworkProcessorAvgIdlePercent > 30%`) e latência de disco/rede.',
          'Quedas persistentes no `RequestHandlerAvgIdlePercent` indicam gargalo de I/O de disco ou saturação de CPU por descompressão/SSL nos brokers, exigindo escalamento horizontal antes de provocar timeouts em cascata nos produtores.',
        ],
      },
      {
        id: 'mod03-cap09-ext02',
        title: 'Quotas de Clientes e Proteção contra Noisy Neighbors',
        content: [
          'Num cluster multi-tenant partilhado, um único job Spark ou consumidor em backfill pode saturar a placa de rede de um broker e degradar microserviços críticos.',
          'A aplicação de quotas por `client-id` ou utilizador (`producer_byte_rate`, `consumer_byte_rate`, `request_percentage`) introduz atraso controlado apenas ao cliente infrator, protegendo a estabilidade global do cluster.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Aplicação de Quotas Dinâmicas e Reatribuição Controlada de Partições (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Aplicar quota de largura de banda (20 MB/s) a um cliente batch específico
kafka-configs.sh --bootstrap-server kafka-01:9092 \\
  --alter --add-config 'producer_byte_rate=20971520,consumer_byte_rate=41943040' \\
  --entity-type clients --entity-name spark-backfill-batch

# Verificar progresso de movimentação de partições durante manutenção com throttle de 50 MB/s
kafka-reassign-partitions.sh --bootstrap-server kafka-01:9092 \\
  --reassignment-json-file plan.json --verify`,
        explanation:
          'Aplicação de quotas por cliente para proteção contra noisy neighbors e verificação segura de reatribuição de partições entre brokers.',
      },
    ],
  },
  'mod03-cap10': {
    extraSubtopics: [
      {
        id: 'mod03-cap10-ext01',
        title: 'Event Sourcing com Snapshotting de Agregados e Projeções CQRS',
        content: [
          'Em agregados com milhares de eventos ao longo da sua vida útil, reconstruir o estado desde o offset zero a cada comando torna-se inviável. A gravação periódica de snapshots do agregado (por exemplo, a cada 100 eventos) limita o tempo de hidratação mantendo o log imutável como fonte de verdade.',
          'No padrão CQRS (*Command Query Responsibility Segregation*), múltiplos consumidores assíncronos materializam vistas especializadas (PostgreSQL relacional, OpenSearch para texto, Redis para baixa latência) a partir do mesmo fluxo de eventos de domínio.',
        ],
      },
      {
        id: 'mod03-cap10-ext02',
        title: 'Idempotência no Consumidor e Gestão de Eventos Fora de Ordem',
        content: [
          'Em cenários multi-tópico ou após reprocessamentos, um consumidor pode receber o evento `OrderCancelled` antes de `OrderCreated` ou receber o mesmo evento duas vezes.',
          'Registar a versão/sequência do agregado na tabela de projeção (`WHERE incoming_version > current_version`) combinada com chave primária deduplicada torna o consumidor naturalmente seguro contra duplicação e reordenação parcial.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Projeção CQRS Idempotente com Controlo de Versão em SQL (PostgreSQL)',
        language: 'sql',
        code: `-- Atualização condicional garantindo idempotência e proteção contra eventos antigos fora de ordem
INSERT INTO order_read_model (order_id, status, total_cents, aggregate_version, updated_at)
VALUES ($1, $2, $3, $4, NOW())
ON CONFLICT (order_id) DO UPDATE
SET status = EXCLUDED.status,
    total_cents = EXCLUDED.total_cents,
    aggregate_version = EXCLUDED.aggregate_version,
    updated_at = NOW()
WHERE EXCLUDED.aggregate_version > order_read_model.aggregate_version;`,
        explanation:
          'Padrão SQL de projeção CQRS em PostgreSQL que garante idempotência e ignora eventos duplicados ou atrasados com versão inferior.',
      },
    ],
  },
  'mod03-cap11': {
    extraSubtopics: [
      {
        id: 'mod03-cap11-ext01',
        title: 'Governança de Schemas: Subject Naming Strategies (TopicName vs. RecordName)',
        content: [
          'A estratégia padrão `TopicNameStrategy` assume um único schema por tópico (`<topic>-value`). Contudo, tópicos multi-evento alinhados ao Domain-Driven Design (onde vários tipos de eventos do mesmo agregado partilham ordenação num único tópico) requerem `RecordNameStrategy` ou `TopicRecordNameStrategy`.',
          'Configurar esta estratégia de forma coerente tanto no produtor como no consumidor é essencial para evitar erros de resolução de ID no Schema Registry.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria e Verificação de Compatibilidade via REST API do Schema Registry (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

SR_URL="http://schema-registry:8081"

# Consultar nível de compatibilidade configurado para o subject
curl -fsS "\${SR_URL}/config/orders.events.v1-value" | jq .

# Testar se um novo ficheiro Avro (v2) é compatível antes de fazer deploy do produtor
jq -Rs '{schema: .}' schemas/orders_v2.avsc | \\
  curl -fsS -X POST -H "Content-Type: application/vnd.schemaregistry.v1+json" \\
  --data @- "\${SR_URL}/compatibility/subjects/orders.events.v1-value/versions/latest" | jq .`,
        explanation:
          'Script de validação automatizada para pipelines CI que testa a compatibilidade de uma nova versão Avro contra a versão ativa no Schema Registry.',
      },
    ],
  },
};
