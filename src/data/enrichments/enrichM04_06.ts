import { ChapterEnrichmentMap } from './types';

export const enrichM04_06: ChapterEnrichmentMap = {
  // =========================================================================
  // MÓDULO 04 — APACHE SPARK
  // =========================================================================
  'mod04-cap01': {
    extraSubtopics: [
      {
        id: 'mod04-cap01-ext01',
        title: 'Anatomia de Memória do Executor (Execution vs. Storage vs. Off-Heap)',
        content: [
          'A memória JVM de cada executor Spark divide-se numa zona reservada (300 MB), numa secção de User Memory (para objetos UDF e estruturas de código do utilizador) e na *Unified Memory Pool* (`spark.memory.fraction`, por omissão 0.6), partilhada dinamicamente entre Execution (shuffles, joins, sorts) e Storage (cache/persist).',
          'Além do heap JVM, alocar memória *off-heap* (`spark.memory.offHeap.enabled=true`) e contabilizar o `memoryOverhead` (tipicamente 10% a 20% para Python/PySpark e buffers Netty) previne que o cgroup do Kubernetes ou YARN mate o contentor com `OOMKilled` (Exit Code 137).',
        ],
      },
      {
        id: 'mod04-cap01-ext02',
        title: 'Modos de Deploy: Client vs. Cluster e Alocação Dinâmica (Dynamic Allocation)',
        content: [
          'No modo *Client*, o processo Driver executa na máquina cliente que submeteu o job, exigindo conectividade de rede contínua e baixa latência com todos os executores. Em produção, utiliza-se o modo *Cluster*, no qual o Driver corre dentro de um Pod ou contentor gerido pelo orquestrador.',
          'Ativar *Dynamic Allocation* com *Shuffle Tracking* (`spark.dynamicAllocation.shuffleTracking.enabled=true` em Kubernetes) permite escalar executores automaticamente conforme o backlog de tarefas sem perder ficheiros de shuffle intermédios.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração Declarativa de Cluster e Memória Spark (spark-defaults.conf)',
        language: 'properties',
        code: `spark.master=k8s://https://kubernetes.default.svc
spark.submit.deployMode=cluster
spark.dynamicAllocation.enabled=true
spark.dynamicAllocation.shuffleTracking.enabled=true
spark.dynamicAllocation.minExecutors=2
spark.dynamicAllocation.maxExecutors=40
spark.executor.memory=12g
spark.executor.memoryOverhead=3g
spark.sql.adaptive.enabled=true`,
        explanation:
          'Ficheiro de configuração padrão garantindo alocação dinâmica segura com shuffle tracking em Kubernetes e margem adequada de memoryOverhead.',
      },
    ],
  },
  'mod04-cap02': {
    extraSubtopics: [
      {
        id: 'mod04-cap02-ext01',
        title: 'Dependências Narrow vs. Wide e Fronteiras de Stage',
        content: [
          'Transformações com dependências *narrow* (`map`, `filter`, `union`) processam cada partição pai de forma independente numa única partição filha, permitindo execução encadeada em memória (*pipelining*) dentro do mesmo Stage sem movimentação pela rede.',
          'Transformações *wide* (`groupByKey`, `repartition`, `join` sem co-particionamento) exigem troca global de dados pela rede (*Shuffle*) e delimitam o fim de um Stage, obrigando à materialização dos blocos intermédios em disco antes de o Stage seguinte arrancar.',
        ],
      },
      {
        id: 'mod04-cap02-ext02',
        title: 'Lineage Graph (DAG) e Recomposição Seletiva Após Falha de Executor',
        content: [
          'Cada RDD regista de forma imutável o grafo acíclico dirigido (DAG) das transformações e partições pai que o originaram. Se um executor falhar a meio de um cálculo, o Driver consulta a linhagem para recomputar apenas as partições perdidas noutro nó.',
          'Em cadeias iterativas muito longas (como algoritmos de grafos ou ML), truncar a linhagem através de `checkpoint()` em armazenamento distribuído evita recomputações em cascata e estouro de pilha na análise do DAG.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inspeção da Linhagem (`toDebugString`) e Particionamento Customizado em RDD (Python)',
        language: 'python',
        code: `from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("rdd-lineage-check").getOrCreate()
sc = spark.sparkContext

base = sc.parallelize([("pt", 10), ("es", 20), ("pt", 15), ("fr", 5)], numSlices=4)
agg = base.reduceByKey(lambda a, b: a + b, numPartitions=2)

# Exibir o grafo de dependências (ShuffledRDD -> ParallelCollectionRDD)
print(agg.toDebugString().decode("utf-8"))
print("Resultados:", agg.collect())`,
        explanation:
          'Diagnóstico via `toDebugString()` mostrando os limites de Stage e Shuffle entre partições num pipeline RDD.',
      },
    ],
  },
  'mod04-cap03': {
    extraSubtopics: [
      {
        id: 'mod04-cap03-ext01',
        title: 'Tungsten Engine: Execução Binária Off-Heap e Whole-Stage Codegen',
        content: [
          'Enquanto o Catalyst otimiza o plano lógico e físico, o motor *Tungsten* otimiza a execução em CPU e memória manipulando registos em formato binário compacto diretamente em buffers off-heap (evitando overhead de objetos Java e pausas de Garbage Collector).',
          'A técnica de *Whole-Stage Code Generation* compila cadeias inteiras de operadores (`Filter -> Project -> Aggregate`) numa única função Java bytecode otimizada para registos de CPU e L1/L2 cache.',
        ],
      },
      {
        id: 'mod04-cap03-ext02',
        title: 'Por Que Evitar Python UDFs Tradicionais e Preferir Expressões Nativas ou Pandas UDFs',
        content: [
          'UDFs Python padrão obrigam cada executor a serializar linhas da JVM para um processo Python worker via socket local (Pickle), executar linha a linha e desserializar de volta para a JVM, destruindo otimizações de codegen e vetorização.',
          'Sempre que a lógica não exista nas funções nativas `pyspark.sql.functions`, deve-se usar *Pandas UDFs* baseadas em Apache Arrow, que transferem lotes colunares vetorizados entre JVM e Python com ganho de 10x a 100x.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Pandas UDF Vetorizada com Apache Arrow em PySpark (Python)',
        language: 'python',
        code: `import pandas as pd
from pyspark.sql import SparkSession
from pyspark.sql.functions import col, pandas_udf

spark = SparkSession.builder.config("spark.sql.execution.arrow.pyspark.enabled", "true").getOrCreate()

@pandas_udf("double")
def net_margin_ratio(gross: pd.Series, cost: pd.Series) -> pd.Series:
    return (gross - cost) / gross.where(gross > 0, other=1.0)

df = spark.createDataFrame([(100.0, 65.0), (200.0, 120.0)], ["gross", "cost"])
df.withColumn("margin_pct", net_margin_ratio(col("gross"), col("cost"))).show()`,
        explanation:
          'Implementação vetorizada usando `@pandas_udf` e Apache Arrow para evitar a penalização severa de serialização linha-a-linha das UDFs Python clássicas.',
      },
    ],
  },
  'mod04-cap04': {
    extraSubtopics: [
      {
        id: 'mod04-cap04-ext01',
        title: 'Output Modes: Append, Update e Complete e Suas Restrições',
        content: [
          'O modo *Append* escreve apenas novas linhas finalizadas para o sink (exige watermark obrigatória quando existem agregações em janela). O modo *Update* emite apenas chaves alteradas no micro-batch atual, sendo ideal para bases chave-valor ou upserts.',
          'O modo *Complete* reescreve toda a tabela de resultados agregados a cada micro-batch e só é viável para agregações globais pequenas, pois obriga a manter todo o estado indefinidamente.',
        ],
      },
      {
        id: 'mod04-cap04-ext02',
        title: 'Anatomia do Diretório de Checkpoint e Evolução Segura de Queries',
        content: [
          'O checkpoint do Structured Streaming armazena offsets exatos processados (`offsets/`), metadados de commit (`commits/`) e snapshots de estado (`state/`). Alterar o número de partições de shuffle ou a topologia de operadores stateful quebra a compatibilidade com o checkpoint antigo.',
          'Em alterações incompatíveis, é necessário drenar o pipeline, limpar ou versionar o caminho do checkpoint e iniciar a nova versão a partir do offset registado.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Monitorização de Progresso e Latência por Micro-Batch via `StreamingQueryListener` (Python)',
        language: 'python',
        code: `from pyspark.sql.streaming import StreamingQueryListener

class PipelineTelemetryListener(StreamingQueryListener):
    def onQueryStarted(self, event):
        print(f"[STREAM START] id={event.id} name={event.name}")

    def onQueryProgress(self, event):
        p = event.progress
        print(f"Batch={p.batchId} | InputRows/s={p.inputRowsPerSecond:.1f} | "
              f"ProcRows/s={p.processedRowsPerSecond:.1f} | DurationMs={p.batchDuration}")

    def onQueryTerminated(self, event):
        print(f"[STREAM STOP] id={event.id} exception={event.exception}")`,
        explanation:
          'Listener assíncrono para registar métricas reais de débito de entrada, velocidade de processamento e duração de cada micro-batch em produção.',
      },
    ],
  },
  'mod04-cap05': {
    extraSubtopics: [
      {
        id: 'mod04-cap05-ext01',
        title: 'Anatomia do Shuffle: Map Output Files, Index e Shuffle External Service',
        content: [
          'Durante um shuffle, cada tarefa *map* ordena e particiona os registos por partição de destino num ficheiro único de dados e num ficheiro `.index` complementar, evitando abrir milhares de ficheiros simultâneos no sistema operativo.',
          'As tarefas *reduce* do Stage seguinte transferem apenas os seus intervalos de bytes por rede (via Netty). Comprimir blocos de shuffle (`spark.shuffle.compress=true` com `lz4` ou `zstd`) reduz drasticamente tráfego de rede e escrita em disco temporário.',
        ],
      },
      {
        id: 'mod04-cap05-ext02',
        title: 'Sort-Merge Join vs. Broadcast Hash Join vs. Shuffle Hash Join',
        content: [
          'O *Broadcast Hash Join* replica integralmente a tabela menor para todos os executores evitando shuffle da tabela grande (ideal abaixo de `spark.sql.autoBroadcastJoinThreshold`, tipicamente 10–100 MB).',
          'Acima desse limiar, o Catalyst escolhe normalmente o *Sort-Merge Join*, que faz shuffle e ordena ambas as tabelas por chave, sendo altamente escalável mas intensivo em I/O quando há spill.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Escrita Controlada com `repartitionByRange` para Evitar Small Files no S3 (Python)',
        language: 'python',
        code: `from pyspark.sql.functions import col

# Reorganizar dados por data e bucket antes de escrever ficheiros Parquet de tamanho uniforme
df_balanced = (
    df_events
    .repartitionByRange(24, col("event_date"), col("tenant_id"))
    .sortWithinPartitions("event_date", "tenant_id", "event_ts")
)

df_balanced.write.mode("overwrite").partitionBy("event_date").parquet("s3a://datalake/silver/events/")`,
        explanation:
          'Uso de `repartitionByRange` e `sortWithinPartitions` para produzir ficheiros Parquet equilibrados e otimizar o data skipping min/max por coluna.',
      },
    ],
  },
  'mod04-cap06': {
    extraSubtopics: [
      {
        id: 'mod04-cap06-ext01',
        title: 'Identificação de Gargalos: GC Time, Scheduler Delay e Serialization Time',
        content: [
          'Na Spark UI (separador Stages -> Event Timeline & Summary Metrics), um *GC Time* superior a 10% do tempo de tarefa indica excesso de alocação de objetos JVM ou heap subdimensionado.',
          '*Scheduler Delay* elevado aponta para estrangulamento no Driver (serialização de tarefas grandes ou recolha excessiva via `.collect()`), enquanto discrepâncias extremas entre mediana e máximo nas métricas das tarefas confirmam *Data Skew*.',
        ],
      },
      {
        id: 'mod04-cap06-ext02',
        title: 'Otimização de Joins com Bucketing e Filtros Dinâmicos (DPP)',
        content: [
          'Tabelas persistentemente unidas pela mesma chave de alta cardinalidade podem ser gravadas com `bucketBy(N, "key")` em tabelas geridas para eliminar o shuffle em joins futuros (*Bucketed Sort-Merge Join*).',
          'Adicionalmente, com *Dynamic Partition Pruning* ativo (`spark.sql.optimizer.dynamicPartitionPruning.enabled=true`), predicados aplicados sobre dimensões filtram dinamicamente as partições lidas da tabela de factos.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Análise de Métricas de Tarefas via Spark History Server REST API (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

HISTORY_URL="https://spark-history.internal/api/v1"
APP_ID="app-20261114083012-0042"

# Extrair stages ordenados por duração ou shuffle read para identificar gargalos
curl -fsS "\${HISTORY_URL}/applications/\${APP_ID}/stages" | \\
  jq '[.[] | {stageId, name, status, numTasks, shuffleReadBytes, executorRunTime, jvmGcTime}] | sort_by(-.executorRunTime) | .[0:5]'`,
        explanation:
          'Consulta automatizada à API REST do Spark History Server para extrair os 5 Stages mais custosos, tempo de GC e volume de shuffle sem navegar manualmente pela UI.',
      },
    ],
  },
  'mod04-cap07': {
    extraSubtopics: [
      {
        id: 'mod04-cap07-ext01',
        title: 'Evicção LRU, Impacto no Pool de Execution e Serialização `MEMORY_ONLY_SER`',
        content: [
          'A memória de armazenamento (`Storage`) compete dinamicamente com a memória de execução (`Execution`). Se a cache ocupar toda a pool, operações de shuffle perdem espaço e sofrem *spill-to-disk*, podendo tornar o job mais lento do que sem caching.',
          'Em Java/Scala, níveis serializados (`MEMORY_ONLY_SER` com Kryo) reduzem em 2x a 5x o footprint de RAM e evitam longas pausas de Garbage Collection causadas por milhões de objetos na heap.',
        ],
      },
      {
        id: 'mod04-cap07-ext02',
        title: 'Alternativa Moderna ao `.cache()`: Checkpoint Local de DataFrames e Delta/Iceberg Cache',
        content: [
          'Quando o objetivo é quebrar a linhagem de um DAG iterativo complexo ou materializar um resultado intermédio grande para múltiplos ramos downstream, `df.localCheckpoint(eager=True)` ou escrita temporária Parquet oferece maior previsibilidade de memória do que `cache()`.',
          'Em engines geridas, camadas de cache NVMe transparentes a nível de ficheiros Parquet eliminam a necessidade de gerir `.persist()` manualmente no código.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inspeção Programática de Uso de Storage e Libertação Pós-Stage (Python)',
        language: 'python',
        code: `from pyspark import StorageLevel

df_intermediate = spark.read.parquet("s3a://datalake/silver/tx_daily").filter("amount > 0")
df_intermediate.persist(StorageLevel.MEMORY_AND_DISK)

# Materializar a cache uma única vez e auditar partições em cache
row_count = df_intermediate.count()
for rdd_info in spark.sparkContext._jsc.sc().getRDDStorageInfo():
    print(f"RDD={rdd_info.name()} | MemMB={rdd_info.memSize() // (1024*1024)} | DiskMB={rdd_info.diskSize() // (1024*1024)}")

df_intermediate.unpersist(blocking=True)`,
        explanation:
          'Auditoria programática do consumo real em RAM e disco de DataFrames persistidos antes da sua libertação síncrona com `unpersist(blocking=True)`.',
      },
    ],
  },
  'mod04-cap08': {
    extraSubtopics: [
      {
        id: 'mod04-cap08-ext01',
        title: 'Controlo de Taxa (`maxOffsetsPerTrigger`) e Proteção contra Backlog Replay',
        content: [
          'Se um pipeline Spark Streaming parar durante horas e reiniciar sem limite de leitura, o primeiro micro-batch tentará ler todo o backlog acumulado no Kafka de uma só vez, causando OOM nos executores.',
          'Configurar `maxOffsetsPerTrigger` limita o número máximo de mensagens por micro-batch, garantindo consumo estável e previsível durante a recuperação de atrasos.',
        ],
      },
      {
        id: 'mod04-cap08-ext02',
        title: 'Desserialização Avro com Schema Registry e Escrita Idempotente',
        content: [
          'Para tópicos serializados em Avro ou Protobuf no Kafka, os 5 primeiros bytes de cada payload `value` contêm o *Magic Byte* e o *Schema ID* do Schema Registry. Utilizar funções nativas `from_avro` (ou bibliotecas ABRiS) permite validar contratos em tempo de execução.',
          'Em sinks não transacionais, combinar `foreachBatch` com `MERGE INTO` em tabelas Iceberg ou Delta garante escrita exatamente uma vez mesmo quando um micro-batch é reexecutado após falha.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Leitura Kafka Protegida com `maxOffsetsPerTrigger` e Upsert Idempotente via `foreachBatch` (Python)',
        language: 'python',
        code: `raw_stream = (
    spark.readStream.format("kafka")
    .option("kafka.bootstrap.servers", "kafka-01:9092,kafka-02:9092")
    .option("subscribe", "orders.events.v1")
    .option("startingOffsets", "latest")
    .option("maxOffsetsPerTrigger", 100000)
    .option("failOnDataLoss", "false")
    .load()
)

def upsert_batch(micro_df, batch_id: int) -> None:
    if micro_df.isEmpty():
        return
    micro_df.createOrReplaceTempView("staged_orders")
    micro_df.sparkSession.sql("""
        MERGE INTO prod_catalog.sales.orders_silver t
        USING staged_orders s ON t.order_id = s.order_id
        WHEN MATCHED THEN UPDATE SET *
        WHEN NOT MATCHED THEN INSERT *
    """)

query = raw_stream.writeStream.foreachBatch(upsert_batch).option("checkpointLocation", "s3a://chk/orders").start()`,
        explanation:
          'Padrão de produção protegendo o Spark contra backlogs massivos via `maxOffsetsPerTrigger` e garantindo idempotência de destino com `MERGE` em `foreachBatch`.',
      },
    ],
  },
  'mod04-cap09': {
    extraSubtopics: [
      {
        id: 'mod04-cap09-ext01',
        title: 'Prevenção de Perda de Ficheiros de Shuffle com Graceful Decommission',
        content: [
          'Em clusters com nós Spot/Preemptivos na Cloud, o aviso de terminação do nó ocorre tipicamente 30 a 120 segundos antes do encerramento da máquina virtual.',
          'Ativar `spark.decommission.enabled=true` e `spark.storage.decommission.shuffleBlocks.enabled=true` instrui o executor a migrar proativamente blocos de shuffle e dados em cache para executores saudáveis antes de ser terminado, evitando `FetchFailedException`.',
        ],
      },
      {
        id: 'mod04-cap09-ext02',
        title: 'Estratégia de Retry de Tarefas vs. Falha de Stage (`maxTaskFailures`)',
        content: [
          'Falhas isoladas numa tarefa (ex.: erro transiente de rede ao ler S3) são repetidas até `spark.task.maxFailures` (omissão 4). Se um executor específico falhar repetidamente, o *Task Exclusion* (antigo Blacklisting) evita agendar novas tarefas nesse nó.',
          'Quando o Driver perde múltiplos blocos de shuffle de um Stage pai (`FetchFailedException`), o Spark reexecuta apenas as partições em falta do Stage pai em vez de abortar toda a aplicação.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inspeção de Eventos de Falha de Executor e FetchFailed em Kubernetes (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Verificar pods Spark terminados com OOMKilled (Exit 137) ou Spot Eviction
kubectl get pods -n spark-jobs -l spark-role=executor \\
  -o custom-columns='NAME:.metadata.name,STATUS:.status.phase,REASON:.status.containerStatuses[0].lastState.terminated.reason,EXIT:.status.containerStatuses[0].lastState.terminated.exitCode'

# Pesquisar erros de FetchFailed nos logs do Driver
kubectl logs -n spark-jobs -l spark-role=driver --tail=200 | grep -E "FetchFailed|ExecutorLostFailure|OOM"`,
        explanation:
          'Diagnóstico operacional em Kubernetes para correlacionar `ExecutorLostFailure` e `FetchFailed` no Driver com eventos de `OOMKilled` ou preemptibilidade.',
      },
    ],
  },
  'mod04-cap10': {
    extraSubtopics: [
      {
        id: 'mod04-cap10-ext01',
        title: 'Funções Complexas Nativas: `collect_list`, `transform` e Explosão Segura (`explode_outer`)',
        content: [
          'Pipelines analíticos de clickstream e e-commerce manipulam frequentemente arrays e structs aninhados. Usar funções higher-order nativas (`transform`, `filter`, `aggregate`) em Spark SQL evita abrir UDFs e mantém execução 100% vetorizada no Tungsten.',
          'Ao normalizar arrays, `explode_outer` preserva registos cujo array esteja vazio ou nulo, prevenindo perdas silenciosas de linhas de negócio que ocorreriam com `explode` padrão.',
        ],
      },
      {
        id: 'mod04-cap10-ext02',
        title: 'Cálculo de Funis de Conversão e Retenção por Coorte em Escala',
        content: [
          'Construir funis multi-etapa através de múltiplos self-joins gera shuffles exponenciais. A abordagem eficiente ordena os eventos por utilizador numa única passagem com `Window` ou `sequence`/`aggregate` sobre arrays de eventos ordenados por timestamp.',
          'Para métricas aproximadas de cardinalidade em grande escala (como utilizadores únicos diários em bilhões de eventos), `approx_count_distinct` baseado em HyperLogLog reduz o uso de memória em ordens de grandeza com erro típico inferior a 2%.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Cálculo de Retenção por Coorte e Cardinalidade Aproximada HyperLogLog (Spark SQL)',
        language: 'sql',
        code: `WITH user_cohorts AS (
  SELECT user_id,
         DATE_TRUNC('week', MIN(event_ts)) AS cohort_week
  FROM prod.analytics.clickstream_events
  GROUP BY user_id
),
weekly_activity AS (
  SELECT e.user_id,
         c.cohort_week,
         DATEDIFF(DATE_TRUNC('week', e.event_ts), c.cohort_week) / 7 AS week_offset
  FROM prod.analytics.clickstream_events e
  JOIN user_cohorts c ON e.user_id = c.user_id
)
SELECT cohort_week,
       CAST(week_offset AS INT) AS week_num,
       approx_count_distinct(user_id, 0.01) AS active_users_approx
FROM weekly_activity
WHERE week_offset BETWEEN 0 AND 8
GROUP BY cohort_week, week_offset
ORDER BY cohort_week, week_num;`,
        explanation:
          'Query analítica de coortes semanais utilizando `approx_count_distinct` (HyperLogLog com 1% RSD) para calcular retenção sem exaurir memória de shuffle.',
      },
    ],
  },
  'mod04-cap11': {
    extraSubtopics: [
      {
        id: 'mod04-cap11-ext01',
        title: 'Diagnóstico de Coalescência de Partições AQE e Alinhamento de Shuffle',
        content: [
          'Quando `spark.sql.adaptive.coalescePartitions.enabled=true` está ativo, o AQE inspeciona as estatísticas reais de bytes emitidos por cada partição de shuffle após a conclusão do Stage map e funde partições minúsculas consecutivas até atingir `advisoryPartitionSizeInBytes` (64 MB por omissão).',
          'Importante notar que a coalescência AQE respeita a regra de contiguidade e evita reduzir abaixo de `minPartitionSize`, garantindo paralelismo adequado sem produzir milhares de ficheiros vazios no destino.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Eventos AQE e Spill de Memória/Disco via Spark Event Log (Python)',
        language: 'python',
        code: `import json

# Parser simples para inspecionar métricas de spill nos ficheiros de Event Log do Spark
spill_mem, spill_disk = 0, 0
with open("eventlog_app_0042.json", "r", encoding="utf-8") as fh:
    for line in fh:
        ev = json.loads(line)
        if ev.get("Event") == "SparkListenerTaskEnd":
            metrics = ev.get("Task Metrics", {})
            spill_mem += metrics.get("Memory Bytes Spilled", 0)
            spill_disk += metrics.get("Disk Bytes Spilled", 0)

print(f"Memory Spilled: {spill_mem / (1024**3):.2f} GB | Disk Spilled: {spill_disk / (1024**3):.2f} GB")`,
        explanation:
          'Script de diagnóstico pós-execução para quantificar o volume total de spill de memória e disco diretamente a partir do Event Log JSON do Spark.',
      },
    ],
  },
  'mod04-cap12': {
    extraSubtopics: [
      {
        id: 'mod04-cap12-ext01',
        title: 'Transformação Arbitrária com Estado: `applyInPandasWithState` e TTL',
        content: [
          'Para máquinas de estado personalizadas (como sessões de utilizador com timeouts complexos ou deteção de padrões sequenciais de fraude), as janelas SQL padrão são insuficientes. A API `applyInPandasWithState` (e `transformWithState` no Spark 4.0) permite gerir estado arbitrário por chave com timers explícitos de expiração.',
          'Associar sempre um timeout baseado em *event-time* garante que chaves inativas sejam libertadas do RocksDB State Store sem causar crescimento infinito de disco e memória.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Tuning do RocksDB State Store e Changelog Checkpointing (Properties)',
        language: 'properties',
        code: `spark.sql.streaming.stateStore.providerClass=org.apache.spark.sql.execution.streaming.state.RocksDBStateStoreProvider
spark.sql.streaming.stateStore.rocksdb.changelogCheckpointing.enabled=true
spark.sql.streaming.stateStore.rocksdb.compactOnCommit=false
spark.sql.streaming.stateStore.rocksdb.blockCacheSizeMB=256
spark.sql.streaming.stateStore.rocksdb.writeBufferSizeMB=64`,
        explanation:
          'Configurações de produção para RocksDB em Structured Streaming ativando changelog checkpointing incremental para reduzir latência de commit.',
      },
    ],
  },

  // =========================================================================
  // MÓDULO 05 — BASES DE DADOS RELACIONAIS
  // =========================================================================
  'mod05-cap01': {
    extraSubtopics: [
      {
        id: 'mod05-cap01-ext01',
        title: 'Mapeamento Conceptual-Lógico-Físico e Tipos de Dados Precisos',
        content: [
          'A modelação profissional separa o modelo conceptual (entidades e regras de negócio), do modelo lógico (tabelas, atributos e cardinalidades normalizadas) e do modelo físico (tipos nativos do SGBD, índices, particionamento e collations).',
          'Escolher tipos corretos no modelo físico previne erros financeiros e desperdício de índice: usar `DECIMAL/NUMERIC` em vez de `FLOAT` para valores monetários, `TIMESTAMPTZ` (UTC) para eventos globais e `UUID` v7 ou `BIGINT` sequencial para minimizar fragmentação de B-Tree.',
        ],
      },
      {
        id: 'mod05-cap01-ext02',
        title: 'Domínios, Check Constraints e Modelação de Subtipos/Herança',
        content: [
          'Regras invariantes simples (como quantidades positivas, percentagens entre 0 e 100 ou estados válidos) devem ser impostas diretamente via `CHECK` constraints e tipos `DOMAIN` ou `ENUM` no SGBD, garantindo integridade independentemente de qual aplicação escreve na tabela.',
          'Para hierarquias de entidades (ex.: Clientes Particulares vs. Empresariais), escolhe-se entre *Single Table Inheritance* (simples, colunas nulas), *Class Table Inheritance* (normalizada, requer joins) ou *Concrete Table Inheritance* (tabelas separadas).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Violação Potencial e Metadados de Constraints no Catálogo `information_schema` (SQL)',
        language: 'sql',
        code: `-- Listar todas as CHECK e FOREIGN KEY constraints ativas num schema específico
SELECT tc.table_name,
       tc.constraint_name,
       tc.constraint_type,
       cc.check_clause
FROM information_schema.table_constraints tc
LEFT JOIN information_schema.check_constraints cc
  ON tc.constraint_schema = cc.constraint_schema
 AND tc.constraint_name = cc.constraint_name
WHERE tc.table_schema = 'public'
ORDER BY tc.table_name, tc.constraint_type;`,
        explanation:
          'Query de inspeção ao catálogo padrão SQL para auditar todas as restrições declarativas aplicadas nas tabelas de produção.',
      },
    ],
  },
  'mod05-cap02': {
    extraSubtopics: [
      {
        id: 'mod05-cap02-ext01',
        title: 'Equivalências Algébricas e Otimização Lógica no Query Planner',
        content: [
          'O otimizador de qualquer SGBD relacional traduz o SQL declarativo para uma árvore de álgebra relacional e aplica regras algébricas equivalentes — como comutatividade de junções e *Selection Pushdown* (empurrar filtros `σ` para antes do produto cartesiano ou join).',
          'Reduzir o número de tuplos logo nas folhas da árvore algébrica antes de executar `⋈` (join) reduz exponencialmente memória de hash tables e leituras de disco.',
        ],
      },
      {
        id: 'mod05-cap02-ext02',
        title: 'Semi-Joins (`EXISTS`) e Anti-Joins (`NOT EXISTS`) vs. `NOT IN`',
        content: [
          'Na álgebra relacional, um *semi-join* retorna linhas da relação esquerda que possuem pelo menos uma correspondência na direita sem duplicar linhas quando há múltiplos matches. Um *anti-join* retorna linhas sem correspondência.',
          'Em SQL, preferir `NOT EXISTS` a `NOT IN` evita a armadilha clássica da lógica ternária (`UNKNOWN`) caso a subconsulta devolva um único valor `NULL`, situação em que `NOT IN` devolve zero resultados.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Comparação Segura de Anti-Join com `NOT EXISTS` vs. Armadilha de `NULL` em `NOT IN` (SQL)',
        language: 'sql',
        code: `-- Anti-Join seguro: retorna clientes sem nenhuma fatura em atraso, mesmo se houver NULLs
SELECT c.customer_id, c.name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1
  FROM invoices i
  WHERE i.customer_id = c.customer_id
    AND i.status = 'OVERDUE'
);

-- Semi-Join eficiente sem multiplicação de linhas da tabela esquerda
SELECT c.customer_id, c.name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id AND o.total_amount > 500
);`,
        explanation:
          'Implementação idiomática em SQL de Anti-Join e Semi-Join garantindo proteção contra valores NULL e prevenção de duplicação acidental de linhas.',
      },
    ],
  },
  'mod05-cap03': {
    extraSubtopics: [
      {
        id: 'mod05-cap03-ext01',
        title: 'Anomalias de Inserção, Atualização e Remoção na Prática',
        content: [
          'Tabelas não normalizadas sofrem três anomalias clássicas: *anomalia de inserção* (impossibilidade de registar um departamento novo sem existir um colaborador associado), *anomalia de atualização* (ter de alterar o nome do fornecedor em 10.000 linhas com risco de inconsistência parcial) e *anomalia de remoção* (apagar o último pedido de um cliente elimina os dados do próprio cliente).',
          'A normalização até 3FN/BCNF garante que cada facto é armazenado em exatamente um local (*Single Source of Truth*), preservando consistência transacional sob alta concorrência.',
        ],
      },
      {
        id: 'mod05-cap03-ext02',
        title: 'Desnormalização Controlada e Colunas Geradas (`GENERATED ALWAYS`)',
        content: [
          'Em workloads de leitura intensiva, desnormalizações pontuais (como guardar `total_cached` na encomenda ou colunas JSONB para atributos dinâmicos) reduzem joins custosos, mas devem ser sempre protegidas por triggers, transações atómicas ou Materialized Views.',
          'Colunas calculadas persistidas (`GENERATED ALWAYS AS (...) STORED`) oferecem desnormalização segura mantida nativamente pelo motor sem risco de divergência entre aplicações.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Identificação de Colunas Repetitivas/JSON Desnormalizadas e Uso de Colunas Geradas (SQL)',
        language: 'sql',
        code: `-- Tabela normalizada enriquecida com coluna armazenada calculada automaticamente pelo SGBD
CREATE TABLE invoice_lines (
  line_id BIGSERIAL PRIMARY KEY,
  invoice_id BIGINT NOT NULL REFERENCES invoices(invoice_id),
  unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
  quantity INT NOT NULL CHECK (quantity > 0),
  tax_rate NUMERIC(5, 4) NOT NULL DEFAULT 0.23,
  line_total_gross NUMERIC(14, 2) GENERATED ALWAYS AS (ROUND(unit_price * quantity * (1 + tax_rate), 2)) STORED
);

CREATE INDEX idx_invoice_lines_gross ON invoice_lines (line_total_gross);`,
        explanation:
          'Uso de coluna computada `STORED` e indexável para acelerar agregações de leitura mantendo consistência garantida pelo próprio motor SQL.',
      },
    ],
  },
  'mod05-cap04': {
    extraSubtopics: [
      {
        id: 'mod05-cap04-ext01',
        title: 'Impacto de UUID v4 Aleatório vs. UUID v7 / Sequencial em Índices Clustered',
        content: [
          'Em motores com *Clustered Index* na chave primária (como InnoDB no MySQL ou SQL Server), inserir UUID v4 completamente aleatórios força o motor a inserir páginas no meio da B-Tree aleatoriamente, causando *page splits*, fragmentação acima de 40% e baixa taxa de acerto no Buffer Pool.',
          'Utilizar inteiros crescentes (`BIGINT GENERATED ALWAYS AS IDENTITY`), `ULID` ou **UUID v7** (ordenável por timestamp nos primeiros 48 bits) preserva distribuição uniforme com localidade sequencial de escrita.',
        ],
      },
      {
        id: 'mod05-cap04-ext02',
        title: 'Índices Obrigatórios em Foreign Keys e Risco de Table Locks no Pai',
        content: [
          'Enquanto muitos SGBDs criam índice automaticamente na chave primária (`PK`), PostgreSQL e Oracle **não** criam índice automático na coluna de *Foreign Key* da tabela filha.',
          'Sem índice na FK, apagar ou atualizar uma linha na tabela pai obriga a um *Sequential Scan* completo na tabela filha para validar integridade referencial, causando contenção de locks severa.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Query de Diagnóstico para Detetar Foreign Keys Sem Índice no PostgreSQL (SQL)',
        language: 'sql',
        code: `-- Identificar Foreign Keys sem índice correspondente na tabela filha
SELECT c.conrelid::regclass AS tabela_filha,
       a.attname AS coluna_fk,
       c.confrelid::regclass AS tabela_pai
FROM pg_constraint c
JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY(c.conkey)
WHERE c.contype = 'f'
  AND NOT EXISTS (
    SELECT 1 FROM pg_index i
    WHERE i.indrelid = c.conrelid
      AND i.indisvalid
      AND a.attnum = i.indkey[0]
  )
ORDER BY tabela_filha::text;`,
        explanation:
          'Script de auditoria no catálogo PostgreSQL para localizar rapidamente todas as chaves estrangeiras desprotegidas de índice na primeira posição.',
      },
    ],
  },
  'mod05-cap05': {
    extraSubtopics: [
      {
        id: 'mod05-cap05-ext01',
        title: 'Materialização de CTEs (`MATERIALIZED` vs. `NOT MATERIALIZED`)',
        content: [
          'Em versões antigas do PostgreSQL (<12), toda a CTE atuava como barreira de otimização (*optimization fence*), impedindo o planeador de empurrar filtros `WHERE` externos para dentro da subconsulta.',
          'Hoje o otimizador faz *inlining* automático de CTEs simples, podendo o programador forçar `AS MATERIALIZED` quando a CTE realiza cálculo pesado reutilizado múltiplas vezes na query principal.',
        ],
      },
      {
        id: 'mod05-cap05-ext02',
        title: 'Paginação por Keyset (Cursor) vs. `OFFSET/LIMIT` em Tabelas Grandes',
        content: [
          'A paginação clássica com `OFFSET 500000 LIMIT 50` obriga o SGBD a ler e descartar meio milhão de linhas ordenadas a cada pedido, degradando linearmente com a profundidade da página e produzindo registos repetidos quando há inserções concorrentes.',
          'A paginação por *Keyset* (`WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 50`) utiliza diretamente o índice B-Tree com tempo constante O(log N) mesmo na página 10.000.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Paginação Determinística Keyset com Tuple Comparison e Lateral Join (SQL)',
        language: 'sql',
        code: `-- Página seguinte sem OFFSET usando comparação de tuplo indexável (created_at, order_id)
SELECT order_id, customer_id, total_amount, created_at
FROM orders
WHERE (created_at, order_id) < ('2026-11-10 14:30:00+00'::timestamptz, 984210)
ORDER BY created_at DESC, order_id DESC
LIMIT 50;

-- CROSS JOIN LATERAL para obter as 3 faturas mais recentes por cada cliente ativo
SELECT c.customer_id, c.name, recent.invoice_id, recent.issued_at
FROM customers c
CROSS JOIN LATERAL (
  SELECT i.invoice_id, i.issued_at
  FROM invoices i
  WHERE i.customer_id = c.customer_id
  ORDER BY i.issued_at DESC
  LIMIT 3
) recent
WHERE c.status = 'ACTIVE';`,
        explanation:
          'Padrões SQL avançados de alta performance: paginação por keyset em O(log N) e consulta top-N por grupo utilizando `CROSS JOIN LATERAL`.',
      },
    ],
  },
  'mod05-cap06': {
    diagramId: 'btree-bookmark-lookup',
    extraSubtopics: [
      {
        id: 'mod05-cap06-ext01',
        title: 'Ordem das Colunas em Índices Compostos e Seletividade',
        content: [
          'Um índice B-Tree composto `(a, b, c)` segue a regra do prefixo mais à esquerda: acelera filtros por `(a)`, `(a, b)` e `(a, b, c)`, mas geralmente não serve eficientemente filtros apenas por `(b)` ou `(c)`.',
          'A regra *Equality -> Sort -> Range* orienta a ordem ideal: colocar primeiro colunas filtradas por igualdade (`=`), seguidas das colunas de ordenação (`ORDER BY`) e por último colunas de intervalo (`>`, `<`, `BETWEEN`).',
        ],
      },
      {
        id: 'mod05-cap06-ext02',
        title: 'Índices Parciais (`WHERE`) e Índices Não Utilizados (Index Bloat)',
        content: [
          'Quando apenas 2% das linhas de uma tabela gigantesca têm `status = "PENDING"`, criar um índice parcial (`CREATE INDEX ... ON jobs (created_at) WHERE status = "PENDING"`) reduz o tamanho do índice em 98%, mantendo-o permanentemente na RAM.',
          'Índices criados para relatórios antigos nunca mais executados consomem IOPS em cada `INSERT/UPDATE/DELETE`, devendo ser periodicamente auditados via contadores `idx_scan == 0` antes de remoção segura.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Índices Não Utilizados e Criação de Índice Parcial Concurrent (SQL)',
        language: 'sql',
        code: `-- Identificar índices grandes nunca ou raramente consultados (candidatos a remoção)
SELECT schemaname, relname AS tabela, indexrelname AS indice,
       idx_scan, pg_size_pretty(pg_relation_size(indexrelid)) AS tamanho
FROM pg_stat_user_indexes
WHERE idx_scan < 10 AND pg_relation_size(indexrelid) > 52428800
ORDER BY pg_relation_size(indexrelid) DESC;

-- Criar índice parcial sem bloquear escritas em produção
CREATE INDEX CONCURRENTLY idx_outbox_pending_created
ON outbox_events (created_at)
WHERE published_at IS NULL;`,
        explanation:
          'Diagnóstico de índices redundantes no PostgreSQL e criação não-bloqueante de índice parcial focado apenas em registos pendentes.',
      },
    ],
  },
  'mod05-cap07': {
    extraSubtopics: [
      {
        id: 'mod05-cap07-ext01',
        title: 'Níveis de Isolamento ANSI SQL e Anomalias Permitidas',
        content: [
          'Os quatro níveis padrão — *Read Uncommitted*, *Read Committed*, *Repeatable Read* e *Serializable* — representam compromissos progressivos entre concorrência e prevenção de anomalias (*Dirty Reads*, *Non-Repeatable Reads*, *Phantom Reads* e *Write Skew*).',
          'Em PostgreSQL, *Repeatable Read* implementa Snapshot Isolation forte impedindo até mesmo *Phantom Reads*, mas permitindo *Write Skew*; já *Serializable (SSI)* deteta ciclos de conflito sem bloqueio pessimista abortando uma das transações com erro `40001` (serialization_failure).',
        ],
      },
      {
        id: 'mod05-cap07-ext02',
        title: 'Perigos de Transações Longas (`idle in transaction`)',
        content: [
          'Uma aplicação que abre uma transação e aguarda resposta de uma API HTTP externa antes de fazer `COMMIT` mantém sessões `idle in transaction` abertas, segurando locks de linha e impedindo o `VACUUM` ou *Undo Purge* de reciclar versões antigas.',
          'Configurar `idle_in_transaction_session_timeout` e manter transações restritas apenas ao trabalho mínimo na base de dados é obrigatório em sistemas OLTP críticos.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Deteção de Sessões `idle in transaction` e Árvore de Bloqueios no PostgreSQL (SQL)',
        language: 'sql',
        code: `-- Localizar sessões bloqueadoras e sessões paradas em transação há mais de 30 segundos
SELECT pid, usename, state,
       NOW() - xact_start AS duracao_transacao,
       pg_blocking_pids(pid) AS bloqueado_por,
       LEFT(query, 120) AS query_atual
FROM pg_stat_activity
WHERE state <> 'idle'
  AND (NOW() - xact_start) > INTERVAL '30 seconds'
ORDER BY duracao_transacao DESC;`,
        explanation:
          'Consulta operacional de resposta a incidentes para identificar rapidamente sessões `idle in transaction` e cadeias de bloqueio (`pg_blocking_pids`).',
      },
    ],
  },
  'mod05-cap08': {
    extraSubtopics: [
      {
        id: 'mod05-cap08-ext01',
        title: 'Fila de Trabalho Segura com `FOR UPDATE SKIP LOCKED` e `NOWAIT`',
        content: [
          'Quando múltiplos workers disputam linhas numa tabela de tarefas em SQL, um `SELECT ... FOR UPDATE` simples serializa os workers à espera do lock da primeira linha. A cláusula `SKIP LOCKED` permite que cada worker salte imediatamente linhas já bloqueadas e processe o próximo item livre.',
          'Já `FOR UPDATE NOWAIT` falha de imediato se o registo estiver bloqueado por outra sessão, evitando empilhamento de threads na aplicação quando é preferível devolver erro rápido ao utilizador.',
        ],
      },
      {
        id: 'mod05-cap08-ext02',
        title: 'Ordem Canónica de Locks e Análise de Grafo de Deadlocks',
        content: [
          'Deadlocks ocorrem tipicamente quando a transação A bloqueia o registo 1 e pede o 2, enquanto a transação B bloqueia o registo 2 e pede o 1. Impor uma ordem global determinística de aquisição (por exemplo, ordenar sempre IDs por ordem crescente antes do `FOR UPDATE`) elimina estruturalmente a maioria dos deadlocks.',
          'Mesmo com boa conceção, clientes transacionais devem estar preparados para repetir transações abortadas com código SQLSTATE `40P01` (deadlock_detected).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Consumo Concorrente de Fila em SQL com `FOR UPDATE SKIP LOCKED` e Timeout de Lock (SQL)',
        language: 'sql',
        code: `BEGIN;
SET LOCAL lock_timeout = '2s';

WITH next_job AS (
  SELECT job_id
  FROM background_jobs
  WHERE status = 'QUEUED' AND run_after <= NOW()
  ORDER BY priority DESC, job_id ASC
  FOR UPDATE SKIP LOCKED
  LIMIT 1
)
UPDATE background_jobs j
SET status = 'RUNNING', started_at = NOW(), worker_id = 'worker-07'
FROM next_job
WHERE j.job_id = next_job.job_id
RETURNING j.*;

COMMIT;`,
        explanation:
          'Implementação segura de múltiplos trabalhadores concorrentes sobre fila SQL sem contenção de locks usando `FOR UPDATE SKIP LOCKED` e `lock_timeout` local.',
      },
    ],
  },
  'mod05-cap09': {
    extraSubtopics: [
      {
        id: 'mod05-cap09-ext01',
        title: 'Roles de Herança, Separação Owner vs. App User e Autenticação SCRAM-SHA-256',
        content: [
          'Num desenho seguro, o utilizador aplicacional (`app_rw`) nunca deve ser dono (*owner*) das tabelas nem possuir privilégios DDL. Apenas uma role dedicada de migração (`db_migrator`) altera schemas em janela de deploy, impedindo que uma vulnerabilidade de SQL Injection altere estruturas ou permissões.',
          'Substituir métodos legados como `md5` por `scram-sha-256` (PostgreSQL) ou `caching_sha2_password` (MySQL 8+) garante proteção forte contra ataques offline e replay.',
        ],
      },
      {
        id: 'mod05-cap09-ext02',
        title: 'Auditoria de Acessos (pgaudit) e Pool de Conexões Seguro (PgBouncer)',
        content: [
          'Extensões como `pgaudit` registam comandos DDL e consultas sensíveis (ex.: acesso a tabelas de recursos humanos ou financeiros) diretamente nos logs estruturados para cumprimento de normas como PCI-DSS e ISO 27001.',
          'A introdução de um proxy de pool como *PgBouncer* em modo `transaction` limita conexões físicas ao motor e permite gestão centralizada de TLS e limites por utilizador.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Separação de Roles Owner vs. Read/Write no PostgreSQL com Default Privileges (SQL)',
        language: 'sql',
        code: `-- Criar roles sem superuser separando migrações (owner) de runtime aplicacional
CREATE ROLE app_migrator WITH LOGIN PASSWORD '...';
CREATE ROLE app_runtime WITH LOGIN PASSWORD '...';

REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA app_core TO app_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA app_core TO app_runtime;

-- Garantir privilégios automáticos para futuras tabelas criadas pelo migrador
ALTER DEFAULT PRIVILEGES FOR ROLE app_migrator IN SCHEMA app_core
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_runtime;`,
        explanation:
          'Modelo RBAC rigoroso em PostgreSQL garantindo que a aplicação em execução não detém permissões DDL sobre o schema.',
      },
    ],
  },
  'mod05-cap10': {
    extraSubtopics: [
      {
        id: 'mod05-cap10-ext01',
        title: 'Slow Query Log, Performance Schema e Deteção de Table Scans',
        content: [
          'A administração diária de MySQL apoia-se no `slow_query_log` (com `long_query_time = 0.5` e `log_queries_not_using_indexes`) e nas tabelas agregadas de `performance_schema.events_statements_summary_by_digest` para identificar as queries que mais consomem I/O e tempo acumulado.',
          'Ferramentas como `pt-query-digest` agrupam padrões parametrizados, revelando facilmente queries rápidas isoladamente (5 ms) mas executadas 10.000 vezes por segundo por causa de padrões N+1 na aplicação.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Diagnóstico de Replicação GTID, Threads InnoDB e Top Queries no MySQL 8 (SQL)',
        language: 'sql',
        code: `-- Verificar estado da replicação e eventuais atrasos (Seconds_Behind_Source)
SHOW REPLICA STATUS\\G

-- Top 10 digests SQL por tempo total acumulado de latência no Performance Schema
SELECT DIGEST_TEXT,
       COUNT_STAR AS execucoes,
       ROUND(SUM_TIMER_WAIT / 1e12, 2) AS total_segundos,
       SUM_ROWS_EXAMINED AS linhas_lidas,
       SUM_NO_INDEX_USED AS sem_indice
FROM performance_schema.events_statements_summary_by_digest
ORDER BY SUM_TIMER_WAIT DESC
LIMIT 10;`,
        explanation:
          'Consultas administrativas essenciais no MySQL 8 para auditar integridade da replicação e identificar as queries mais pesadas em produção.',
      },
    ],
  },
  'mod05-cap11': {
    extraSubtopics: [
      {
        id: 'mod05-cap11-ext01',
        title: 'Proteção contra Transaction ID Wraparound e Tuning de Autovacuum',
        content: [
          'Como os Transaction IDs (XID) no PostgreSQL são inteiros de 32 bits cíclicos, tuplos antigos têm de ser marcados como permanentemente visíveis (`frozen`) pelo `autovacuum` antes de a idade da transação mais antiga se aproximar de 2 mil milhões.',
          'Tabelas gigantes muito atualizadas exigem ajustes individuais por tabela (reduzindo `autovacuum_vacuum_scale_factor` para `0.01` ou `0.02` em vez do padrão `0.2`), garantindo limpeza contínua em janelas pequenas sem degradação súbita.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Parâmetros Essenciais de Produção e Autovacuum (postgresql.conf)',
        language: 'ini',
        code: `# Memória e Checkpoints (servidor exemplo 64 GB RAM, SSD NVMe)
shared_buffers = 16GB
effective_cache_size = 48GB
work_mem = 32MB
maintenance_work_mem = 2GB
checkpoint_timeout = 15min
max_wal_size = 16GB

# Proteção contra bloqueios prolongados e tuning de autovacuum
idle_in_transaction_session_timeout = '5min'
autovacuum_max_workers = 5
autovacuum_vacuum_cost_limit = 1000`,
        explanation:
          'Baseline de configuração `postgresql.conf` equilibrando memória de buffers, checkpoints suaves e agressividade do autovacuum para evitar table bloat.',
      },
    ],
  },

  // =========================================================================
  // MÓDULO 06 — DATA WAREHOUSING
  // =========================================================================
  'mod06-cap01': {
    extraSubtopics: [
      {
        id: 'mod06-cap01-ext01',
        title: 'Enterprise Data Warehouse Bus Matrix e Dimensões Conformadas',
        content: [
          'A metodologia Kimball evita silos departamentais através da *Bus Matrix*, uma matriz que cruza processos de negócio (linhas: Vendas, Stock, Faturação) com dimensões conformadas (colunas: Tempo, Cliente, Produto, Loja).',
          'Uma dimensão conformada possui exatamente as mesmas chaves, colunas e significados em todos os Data Marts, permitindo combinar factos de vendas e devoluções no mesmo relatório (*drill-across*) sem ambiguidade.',
        ],
      },
      {
        id: 'mod06-cap01-ext02',
        title: 'Inmon (Top-Down 3FN) vs. Kimball (Bottom-Up Dimensional)',
        content: [
          'Enquanto Kimball propõe construir Data Marts dimensionais integrados pelo barramento conformado para entregar valor analítico rápido aos utilizadores de BI, a abordagem de Bill Inmon constrói primeiro um Enterprise Data Warehouse central altamente normalizado (3FN) do qual derivam os marts departamentais.',
          'Plataformas modernas combinam ambos na arquitetura em camadas: Silver normalizada/histórica (espírito Inmon/Data Vault) alimentando Gold dimensional em Star Schema (espírito Kimball).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Geração de Registos da Dimensão Calendário com Feriados e Trimestres Fiscais (SQL)',
        language: 'sql',
        code: `-- Popular dimensão calendário de 2020 a 2030 usando generate_series (PostgreSQL/DuckDB)
INSERT INTO dim_date (date_key, full_date, year_num, quarter_num, month_num, is_weekend)
SELECT TO_CHAR(d, 'YYYYMMDD')::INT AS date_key,
       d::DATE AS full_date,
       EXTRACT(YEAR FROM d)::INT AS year_num,
       EXTRACT(QUARTER FROM d)::INT AS quarter_num,
       EXTRACT(MONTH FROM d)::INT AS month_num,
       EXTRACT(ISODOW FROM d) IN (6, 7) AS is_weekend
FROM generate_series('2020-01-01'::DATE, '2030-12-31'::DATE, INTERVAL '1 day') AS d
ON CONFLICT (date_key) DO NOTHING;`,
        explanation:
          'Povoamento determinístico e idempotente da dimensão calendário com surrogate key inteira `YYYYMMDD` para acelerar partições e joins.',
      },
    ],
  },
  'mod06-cap02': {
    extraSubtopics: [
      {
        id: 'mod06-cap02-ext01',
        title: 'Outrigger Dimensions e Junk Dimensions para Atributos de Baixa Cardinalidade',
        content: [
          'Quando uma tabela de factos acumula dezenas de flags booleanos isolados e pequenos indicadores (ex.: `is_promo`, `payment_method`, `channel_type`), criar uma dimensão separada para cada um polui o esquema. Agrupá-los numa única *Junk Dimension* reduz drasticamente o número de chaves estrangeiras nos factos.',
          'Uma *Outrigger Dimension* ocorre quando uma dimensão referencia outra dimensão auxiliar (por exemplo, data de abertura de loja ligada à `dim_date`), devendo ser usada com parcimónia para não transformar o Star Schema num Snowflake excessivo.',
        ],
      },
      {
        id: 'mod06-cap02-ext02',
        title: 'Impacto do Armazenamento Colunar e Compressão na Escolha Star vs. Snowflake',
        content: [
          'Em Data Warehouses modernos colunares (Snowflake, BigQuery, Redshift, ClickHouse), desnormalizar atributos de categoria dentro da dimensão (`Star Schema`) quase não penaliza armazenamento graças ao Dictionary/RLE encoding das colunas repetidas, ao passo que elimina múltiplos joins custosos em tempo de execução.',
          'A normalização em *Snowflake Schema* justifica-se apenas quando uma hierarquia possui dezenas de milhões de linhas ou atualização frequente independente do resto da dimensão.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Criação de Junk Dimension Combinada e Join Otimizado com Tabela de Factos (SQL)',
        language: 'sql',
        code: `-- Junk Dimension combinando flags operacionais numa única surrogate key
CREATE TABLE dim_order_flags (
  flags_sk INT PRIMARY KEY,
  payment_method VARCHAR(32) NOT NULL,
  is_express_shipping BOOLEAN NOT NULL,
  is_gift_wrapped BOOLEAN NOT NULL,
  CONSTRAINT uq_order_flags UNIQUE (payment_method, is_express_shipping, is_gift_wrapped)
);

-- Consulta direta sem múltiplos joins auxiliares
SELECT f.flags_sk, d.payment_method, COUNT(*) AS total_encomendas, SUM(o.net_amount) AS receita
FROM fact_orders o
JOIN dim_order_flags d ON o.flags_sk = d.flags_sk
GROUP BY f.flags_sk, d.payment_method;`,
        explanation:
          'Modelação prática de *Junk Dimension* para consolidar atributos discretos de baixa cardinalidade numa única chave estrangeira limpa na tabela de factos.',
      },
    ],
  },
  'mod06-cap03': {
    extraSubtopics: [
      {
        id: 'mod06-cap03-ext01',
        title: 'Os Três Tipos de Fact Tables: Transaction, Periodic Snapshot e Accumulating Snapshot',
        content: [
          '*Transaction Fact Tables* registam um evento no instante exato em que ocorre (ex.: linha de talão de compra); *Periodic Snapshot Fact Tables* fotografam o estado acumulado em intervalos regulares (ex.: saldo de conta no fecho de cada dia ou stock mensal).',
          'Já *Accumulating Snapshot Fact Tables* representam processos com início e fim definidos (como o ciclo de vida de uma encomenda ou pedido de suporte), contendo múltiplas colunas de data que vão sendo atualizadas à medida que o processo avança pelos marcos.',
        ],
      },
      {
        id: 'mod06-cap03-ext02',
        title: 'Bridge Tables para Relacionamentos Muitos-para-Muitos e Fatores de Ponderação',
        content: [
          'Quando uma única linha de facto está associada a múltiplos membros de uma dimensão (ex.: vários diagnósticos médicos por consulta ou vários vendedores numa venda), uma *Bridge Table* com fator de ponderação (`allocation_weight`, cuja soma por grupo é 1.0) permite associar corretamente sem inflacionar os totais financeiros.',
          'Sem o fator de ponderação na Bridge Table, somar o valor da venda após o join contaria a mesma receita múltiplas vezes.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Modelação de Bridge Table Ponderada e Factless Fact Table de Presenças (SQL)',
        language: 'sql',
        code: `-- Factless Fact Table registando eventos sem métrica numérica contínua (ex.: elegibilidade promocional)
CREATE TABLE fact_product_promotions (
  date_key INT NOT NULL,
  product_sk BIGINT NOT NULL,
  promotion_sk INT NOT NULL,
  PRIMARY KEY (date_key, product_sk, promotion_sk)
);

-- Bridge Table para atribuição de receita partilhada entre vendedores sem dupla contagem
SELECT s.salesperson_name,
       ROUND(SUM(f.sale_amount * b.allocation_weight), 2) AS receita_atribuida
FROM fact_sales f
JOIN bridge_sale_salesperson b ON f.salesperson_group_sk = b.salesperson_group_sk
JOIN dim_salesperson s ON b.salesperson_sk = s.salesperson_sk
GROUP BY s.salesperson_name;`,
        explanation:
          'Aplicação correta de *Factless Fact Table* e *Bridge Table* ponderada para resolver relações M:N em Data Warehouses sem inflacionar agregações.',
      },
    ],
  },
  'mod06-cap04': {
    extraSubtopics: [
      {
        id: 'mod06-cap04-ext01',
        title: 'SCD Tipo 0, 1, 2, 3, 4 e Híbrido (Tipo 6) — Guia de Decisão',
        content: [
          'No Tipo 1, o valor antigo é sobrescrito (correções de erros de digitação sem interesse histórico). No Tipo 2, cria-se nova linha com nova surrogate key e intervalo `[valid_from, valid_to]`, preservando a fotografia exata do passado.',
          'O Tipo 3 adiciona apenas uma coluna `previous_value` para comparações diretas antes/depois (ex.: reorganização de território comercial), enquanto o Tipo 6 combina Tipo 1 + 2 + 3 mantendo tanto o histórico completo como uma coluna `current_category` atualizada em todas as versões para facilitar relatórios atuais.',
        ],
      },
      {
        id: 'mod06-cap04-ext02',
        title: 'Late-Arriving Dimensions e Unknown Member Surrogate Key (`-1`)',
        content: [
          'Em pipelines distribuídos, um registo de facto pode chegar ao Data Warehouse antes da linha correspondente da sua dimensão. Descartar o facto causaria divergência financeira face à contabilidade.',
          'A solução padrão consiste em reservar a chave `-1` (*Unknown / Not Yet Arrived*) ou criar uma *inferred member row* provisória na dimensão, atualizando-a posteriormente via SCD Tipo 1 quando o registo completo chegar.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Consulta As-Of Point-in-Time e Validação de Sobreposição Temporal em SCD Tipo 2 (SQL)',
        language: 'sql',
        code: `-- Auditar integridade SCD Tipo 2: garantir que não existem múltiplos registos 'is_current = true'
SELECT customer_nk, COUNT(*) AS registos_ativos
FROM dim_customer_scd2
WHERE is_current = TRUE
GROUP BY customer_nk
HAVING COUNT(*) > 1;

-- Detetar intervalos temporais sobrepostos para a mesma chave natural
SELECT a.customer_nk, a.customer_sk, b.customer_sk
FROM dim_customer_scd2 a
JOIN dim_customer_scd2 b
  ON a.customer_nk = b.customer_nk
 AND a.customer_sk < b.customer_sk
 AND a.valid_from < COALESCE(b.valid_to, '9999-12-31'::DATE)
 AND COALESCE(a.valid_to, '9999-12-31'::DATE) > b.valid_from;`,
        explanation:
          'Testes de auditoria de integridade essenciais para garantir que uma tabela SCD Tipo 2 nunca possui duas versões ativas simultâneas nem intervalos de datas sobrepostos.',
      },
    ],
  },
  'mod06-cap05': {
    extraSubtopics: [
      {
        id: 'mod06-cap05-ext01',
        title: 'Lookback Window vs. CDC Log-Based Incremental Loads',
        content: [
          'Quando a fonte não possui CDC transacional mas apenas uma coluna `updated_at`, cargas incrementais baseadas em timestamp correm o risco de perder transações abertas que terminam após o corte da extração.',
          'Aplicar uma *lookback window* (reler sempre as últimas N horas ou dias antes do último watermark e fazer `MERGE` idempotente) resolve esse risco sem necessitar de leitura total diária.',
        ],
      },
      {
        id: 'mod06-cap05-ext02',
        title: 'Micro-Partições, Clustering Keys e Otimização de Escritas Incrementais',
        content: [
          'Em motores cloud como Snowflake ou BigQuery, executar milhares de `MERGE` pequenos linha-a-linha reescreve micro-partições inteiras repetidamente, multiplicando o custo de armazenamento de Time Travel e I/O.',
          'Agrupar alterações em janelas eficientes e filtrar explicitamente o alvo do `MERGE` pelas partições afetadas (`ON t.event_date = s.event_date AND t.id = s.id`) ativa partition pruning durante o merge e reduz drasticamente bytes reescritos.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Padrão `DELETE + INSERT` por Partição para Carga Incremental Determinística (SQL)',
        language: 'sql',
        code: `BEGIN;

-- Substituir apenas os dias afetados pelo lote em staging (evita duplicados em retries)
DELETE FROM gold.fact_daily_payments
WHERE payment_date IN (SELECT DISTINCT payment_date FROM staging.payments_batch);

INSERT INTO gold.fact_daily_payments (payment_id, payment_date, customer_sk, amount_eur)
SELECT payment_id, payment_date, customer_sk, amount_eur
FROM staging.payments_batch;

COMMIT;`,
        explanation:
          'Alternativa atómica e altamente previsível ao MERGE quando as alterações incidem num conjunto conhecido de partições diárias.',
      },
    ],
  },
  'mod06-cap06': {
    extraSubtopics: [
      {
        id: 'mod06-cap06-ext01',
        title: 'Isolamento de Workloads: Read Replicas vs. Motores Analíticos Dedicados',
        content: [
          'Direcionar ferramentas de BI para uma *Read Replica* do motor OLTP resolve a contenção de CPU no primário, mas herda o armazenamento orientado a linhas (B-Tree) que continua ineficiente para varrimentos de centenas de milhões de linhas em poucas colunas.',
          'Workloads analíticos pesados exigem extração contínua (CDC ou micro-batch) para armazenamento colunar (ClickHouse, DuckDB, Snowflake, BigQuery), onde leituras de 3 colunas numa tabela de 80 colunas leem menos de 5% dos bytes em disco.',
        ],
      },
      {
        id: 'mod06-cap06-ext02',
        title: 'Arquitetura HTAP (Hybrid Transactional/Analytical Processing)',
        content: [
          'Sistemas HTAP (como TiDB com TiFlash, SingleStore ou AlloyDB com motor colunar em memória) mantêm simultaneamente uma representação em linhas para transações rápidas e réplicas colunares sincronizadas automaticamente para analytics quase em tempo real.',
          'Embora eliminem pipelines ETL separados em casos específicos, o custo computacional e de licenciamento exige avaliar se uma latência analítica de poucos segundos via CDC não é mais económica e desacoplada.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Comparação de Plano Físico Row-Store vs. Column-Store e Proteção de Statement Timeout (SQL)',
        language: 'sql',
        code: `-- Configurar limites defensivos para utilizadores de BI caso consultem réplica OLTP
ALTER ROLE bi_reader SET statement_timeout = '30s';
ALTER ROLE bi_reader SET work_mem = '64MB';
ALTER ROLE bi_reader SET default_transaction_read_only = on;

-- Verificar queries analíticas a provocar Sequential Scan massivo numa base OLTP
SELECT relname, seq_scan, seq_tup_read, idx_scan
FROM pg_stat_user_tables
WHERE seq_tup_read > 1000000
ORDER BY seq_tup_read DESC;`,
        explanation:
          'Hardening de roles de leitura em réplicas OLTP e consulta de diagnóstico para detetar relatórios a executar varrimentos sequenciais excessivos.',
      },
    ],
  },
  'mod06-cap07': {
    extraSubtopics: [
      {
        id: 'mod06-cap07-ext01',
        title: 'Tratamento de Métricas Semi-Aditivas (Saldos, Inventário) no Tempo',
        content: [
          'Métricas como saldo bancário em conta ou unidades em armazém podem ser somadas entre lojas ou contas no mesmo dia, mas **nunca** podem ser somadas ao longo dos dias da semana (somar o stock de segunda a domingo multiplicaria o inventário por sete).',
          'Em consultas temporais multi-dia, métricas semi-aditivas exigem agregação pela média diária ou seleção do último instante do período (`LAST_VALUE` / filtro na data de fecho).',
        ],
      },
      {
        id: 'mod06-cap07-ext02',
        title: 'Métricas Compostas (Ratios) e Prevenção do Paradoxo da Média de Médias',
        content: [
          'Calcular `AVG(conversion_rate)` sobre percentagens pré-calculadas por dia atribui o mesmo peso a um dia com 10 visitas e a uma Black Friday com 100.000 visitas, produzindo distorções graves.',
          'KPIs baseados em rácios (margem, taxa de conversão, ticket médio) devem armazenar sempre numerador e denominador aditivos na tabela de factos e calcular `SUM(numerador) / NULLIF(SUM(denominador), 0)` apenas no nível final de agregação.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Cálculo Correto de Saldo Médio e Último Saldo por Conta em Snapshot Diário (SQL)',
        language: 'sql',
        code: `WITH ranked_balances AS (
  SELECT account_sk,
         date_key,
         closing_balance_eur,
         ROW_NUMBER() OVER (PARTITION BY account_sk, date_key / 100 ORDER BY date_key DESC) AS rn_month_end
  FROM fact_daily_account_balance
)
SELECT account_sk,
       date_key / 100 AS year_month,
       ROUND(AVG(closing_balance_eur), 2) AS saldo_medio_mensal,
       MAX(CASE WHEN rn_month_end = 1 THEN closing_balance_eur END) AS saldo_fecho_mes
FROM ranked_balances
GROUP BY account_sk, date_key / 100;`,
        explanation:
          'Exemplo rigoroso de agregação de métrica semi-aditiva combinando saldo médio do período com saldo exato de fecho mensal sem somar dias.',
      },
    ],
  },
  'mod06-cap08': {
    extraSubtopics: [
      {
        id: 'mod06-cap08-ext01',
        title: 'Classificação PII, Pseudoanonimização e Direito ao Esquecimento (RGPD)',
        content: [
          'Em Data Warehouses regulados pelo RGPD, dados pessoais identificáveis (`email`, `NIF`, `IBAN`) devem ser classificados por etiquetas de sensibilidade e isolados ou tokenizados, aplicando *Dynamic Data Masking* para utilizadores não autorizados.',
          'Para cumprir pedidos de eliminação sem quebrar tabelas de factos imutáveis históricas, utiliza-se o padrão de *Crypto-Shredding* (apagar a chave de encriptação específica do titular) ou tabela de chaves de substituição separada.',
        ],
      },
      {
        id: 'mod06-cap08-ext02',
        title: 'Catálogo de Dados Ativo, Linhagem Automatizada e Ownership de Domínio',
        content: [
          'Ferramentas de catálogo aberto como OpenMetadata ou DataHub ingerem continuamente logs de queries SQL e metadados dbt/Spark para construir o grafo de linhagem até ao nível da coluna (*column-level lineage*).',
          'Esta visibilidade permite saber exatamente quais dashboards executivos serão afetados antes de deprecar ou renomear uma coluna num Data Mart.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Contrato de Dados (Data Contract YAML) com SLA, PII e Regras de Qualidade',
        language: 'yaml',
        code: `dataContractSpecification: 0.9.3
id: urn:datacontract:commerce:fact_orders
info:
  title: Fact Orders Gold
  version: 2.1.0
  owner: data-commerce@company.pt
models:
  fact_orders:
    fields:
      order_id: { type: string, required: true, unique: true }
      customer_hash: { type: string, required: true, classification: pseudonymous }
      net_amount_eur: { type: decimal, required: true, minimum: 0 }
servicelevels:
  freshness:
    threshold: 60m
  availability:
    percentage: 99.9%`,
        explanation:
          'Especificação formal de Data Contract versionado em YAML definindo esquema, classificação PII e SLAs operacionais.',
      },
    ],
  },
  'mod06-cap09': {
    extraSubtopics: [
      {
        id: 'mod06-cap09-ext01',
        title: 'Links, Satellites e Point-in-Time (PIT) Tables no Data Vault 2.0',
        content: [
          'Embora o Data Vault 2.0 seja excelente para ingestão auditável e paralela de múltiplas fontes (Hubs para chaves de negócio, Links para relações e Satellites para atributos históricos), consultar diretamente dezenas de Hubs e Satellites exige muitos joins.',
          'Para servir ferramentas de BI rapidamente mantendo o modelo ágil, constroem-se *PIT (Point-in-Time)* tables e *Bridge* tables na camada Business Vault, projetando finalmente vistas ou tabelas em Star Schema para consumo.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Consulta Analítica Local em DuckDB Diretamente sobre Ficheiros Parquet Particionados (SQL)',
        language: 'sql',
        code: `-- Executar agregação colunar vetorizada diretamente sobre Data Lake sem carregar em SGBD servidor
SELECT region,
       DATE_TRUNC('month', order_ts) AS mes,
       COUNT(*) AS num_pedidos,
       ROUND(SUM(amount_eur), 2) AS volume_eur
FROM read_parquet('s3://datalake-prod/gold/orders/year=2026/*/*.parquet', hive_partitioning = true)
WHERE region IN ('PT', 'ES')
GROUP BY region, mes
ORDER BY mes DESC, volume_eur DESC;`,
        explanation:
          'Uso do DuckDB in-process tirando partido de Hive partition pruning e execução vetorizada diretamente sobre ficheiros Parquet.',
      },
    ],
  },
};
