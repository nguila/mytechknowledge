import { ModuleData } from '../../types/knowledge';

export const module04: ModuleData = {
  id: 'apache-spark',
  number: '04',
  slug: 'apache-spark',
  title: 'Apache Spark e Processamento Distribuído',
  shortTitle: 'Apache Spark',
  domain: 'streaming-processamento',
  domainLabel: 'Streaming & Processamento',
  iconName: 'Zap',
  description:
    'Motor distribuído Apache Spark: arquitetura Driver/Executor, Spark Core & RDDs, DataFrames, Catalyst & Tungsten, Structured Streaming, Shuffle, otimização de jobs, caching e DAG execution.',
  objectives: [
    'Compreender a arquitetura de execução distribuída do Spark (Driver, Cluster Manager, Executors, Tasks e Slots).',
    'Distinguir RDDs (narrow vs. wide dependencies), DataFrames/Datasets, Catalyst Optimizer e Tungsten.',
    'Otimizar jobs Spark mitigando Shuffle, Data Skew (Salting, Broadcast Join, AQE) e gerindo memória/caching.',
    'Construir pipelines Structured Streaming integrados com Kafka e garantias de checkpointing.',
  ],
  chapters: [
    {
      id: 'mod04-cap01',
      number: '01',
      title: 'Conceitos Fundamentais do Apache Spark',
      subtitle: 'Arquitetura Driver/Executors, Cluster Managers (Kubernetes, YARN), processamento em memória e SparkSession.',
      definition: [
        'O Apache Spark é um motor analítico unificado e distribuído de código aberto para processamento de dados em larga escala (terabytes a petabytes), projetado para executar transformações em memória (in-memory computing) sobre clusters de servidores com elevada tolerância a falhas.',
      ],
      theory: [
        'Ao contrário do antigo Hadoop MapReduce — que persistia resultados intermédios em disco HDFS entre cada passo Map e Reduce —, o Spark constrói um Grafo Acíclico Direcionado (DAG) completo de operações e mantém dados intermédios em memória RAM ao longo das etapas em pipeline, alcançando ganhos de velocidade de 10x a 100x.',
        'Uma aplicação Spark segue uma arquitetura mestre-trabalhador: um único processo Driver (onde corre `SparkSession`, o Catalyst Optimizer e o DAGScheduler) coordena múltiplos processos Executors distribuídos pelos Worker Nodes, através de um Cluster Manager (Kubernetes, Apache YARN ou Spark Standalone).',
      ],
      technicalDetails: [
        {
          id: 'mod04-cap01-sub01',
          title: 'Hierarquia de Execução: Application -> Job -> Stage -> Task',
          content: [
            'Uma Application é iniciada pela `SparkSession`. Cada Ação (`count()`, `write()`, `collect()`) dispara um Job. O DAGScheduler divide o Job em Stages sempre que existe uma fronteira de Shuffle (dependência wide). Cada Stage é dividido em Tasks — a menor unidade de execução — sendo criada exatamente uma Task por cada partição de dados, executada numa thread/slot de um Executor.',
          ],
        },
      ],
      architecture: {
        description: [
          'Relação entre o Spark Driver (planeamento e agendamento), o Cluster Manager (alocação de recursos) e os Executors distribuídos (processamento paralelo de partições e caching).',
        ],
        diagramId: 'spark-execution-dag',
        components: [
          {
            name: 'Spark Driver',
            role: 'Executa o código principal, converte DataFrames em DAG lógico/físico e distribui Tasks.',
            details: 'Contém o SparkContext/SparkSession, DAGScheduler e TaskScheduler.',
          },
          {
            name: 'Cluster Manager (Kubernetes / YARN)',
            role: 'Negocia e aloca contentores/pods de CPU e memória para os Executors.',
            details: 'Suporta Dynamic Allocation para escalar executors conforme a fila de tasks.',
          },
          {
            name: 'Executors',
            role: 'Processos JVM de longa duração que executam Tasks em paralelo e armazenam blocos em cache.',
            details: 'Cada Executor possui múltiplos cores (slots) e memória gerida para execução e storage.',
          },
        ],
      },
      usageExamples: [
        'Transformações ETL diárias de ficheiros Parquet multi-terabyte em clusters Kubernetes ou EMR.',
      ],
      codeExamples: [
        {
          title: 'Submissão de Job Spark em Cluster Kubernetes via spark-submit',
          language: 'bash',
          explanation:
            'Comando padrão de produção configurando alocação dinâmica de executors, Adaptive Query Execution (AQE) e recursos explícitos de Driver e Executor.',
          code: `spark-submit \\
  --master k8s://https://k8s-api.internal:6443 \\
  --deploy-mode cluster \\
  --name orders-silver-etl \\
  --conf spark.executor.instances=8 \\
  --conf spark.executor.cores=4 \\
  --conf spark.executor.memory=16g \\
  --conf spark.driver.memory=4g \\
  --conf spark.sql.adaptive.enabled=true \\
  --conf spark.sql.extensions=org.apache.iceberg.spark.extensions.IcebergSparkSessionExtensions \\
  local:///opt/spark/jobs/orders_silver.py --date 2026-12-10`,
        },
      ],
      advantages: [
        'Motor unificado para SQL, DataFrames, Streaming, Machine Learning (MLlib) e Grafos.',
        'Suporte nativo a múltiplas linguagens (Scala, Python/PySpark, SQL, Java, R) sobre o mesmo motor otimizado.',
      ],
      limitations: [
        'Overhead elevado de arranque de JVM (~segundos) tornando-o inadequado para consultas interativas sub-segundo de micro-latência ou pipelines de poucos megabytes.',
      ],
      bestPractices: [
        'Dimensionar Executors com 4 a 5 cores cada (evitar Executors gigantes com 32 cores para prevenir gargalos de I/O HDFS/S3 e pausas longas de GC).',
        'Nunca chamar `.collect()` em DataFrames grandes para o Driver (provoca OutOfMemoryError no Driver).',
      ],
      enterpriseUseCases: [
        'Processamento massivo de faturas de telecomunicações e engenharia de features para modelos preditivos.',
      ],
      relatedTechnologies: [
        { name: 'Kubernetes / EMR / Databricks', relationship: 'Plataformas de execução comuns para clusters Spark.' },
      ],
      summary: [
        'Driver planeia o DAG e agenda tarefas; Executors processam partições em paralelo.',
        'Cada Ação cria um Job, dividido em Stages nos limites de Shuffle, compostos por Tasks (1 por partição).',
      ],
    },
    {
      id: 'mod04-cap02',
      number: '02',
      title: 'Spark Core e RDDs',
      subtitle: 'Resilient Distributed Datasets, Lazy Evaluation, Transformações Narrow vs. Wide e Lineage.',
      definition: [
        'O Spark Core é o núcleo de execução do Apache Spark responsável pelo agendamento de tarefas, gestão de memória, recuperação de falhas e comunicação com sistemas de armazenamento. A sua abstração fundamental original é o RDD (Resilient Distributed Dataset) — uma coleção distribuída de objetos imutável e particionada.',
      ],
      theory: [
        'Todas as transformações sobre RDDs (`map`, `filter`, `flatMap`, `reduceByKey`) seguem Avaliação Preguiçosa (Lazy Evaluation): não executam nada imediatamente, limitando-se a registar um grafo de dependências (Lineage). Apenas quando uma Ação (`count`, `saveAsTextFile`, `take`) é invocada o Spark compila o plano inteiro e o executa.',
        'As transformações dividem-se em Narrow Dependencies (cada partição filha depende de no máximo uma partição mãe, ex.: `map`, `filter`, `union` — executam em pipeline sem movimento de rede) e Wide Dependencies (uma partição filha depende de múltiplas partições mães, ex.: `groupByKey`, `reduceByKey`, `repartition` — exigem Shuffle pela rede e delimitam Stages).',
      ],
      technicalDetails: [
        {
          id: 'mod04-cap02-sub01',
          title: 'Por que Preferir `reduceByKey` em vez de `groupByKey`',
          content: [
            'Em operações RDD chave-valor, `groupByKey()` transfere TODOS os registos brutos pela rede durante o Shuffle para depois agregar no destino, podendo causar OOM. Já `reduceByKey()` executa uma pré-agregação local em cada partição (map-side combine) antes de enviar pela rede, reduzindo drasticamente o tráfego de Shuffle.',
          ],
        },
      ],
      architecture: {
        description: [
          'Operações Narrow encadeiam-se dentro do mesmo Stage em memória; fronteiras Wide forçam materialização temporária em disco (Shuffle Write) seguida de leitura distribuída por rede (Shuffle Fetch) no Stage seguinte.',
        ],
        components: [
          {
            name: 'Narrow Transformation Pipeline',
            role: 'Fusão de operações (`filter -> map -> project`) numa única passagem por cada partição.',
            details: 'Zero tráfego de rede entre nós.',
          },
          {
            name: 'Wide Transformation (Shuffle Boundary)',
            role: 'Redistribuição global de registos por hash ou intervalo de chave entre Executors.',
            details: 'Escreve ficheiros temporários locais em disco para tolerância a falhas.',
          },
        ],
      },
      usageExamples: [
        'Compreender quando usar APIs modernas (DataFrames) vs. RDDs (apenas quando dados não têm esquema tabular ou requerem manipulação binária de baixo nível).',
      ],
      codeExamples: [
        {
          title: 'Contraste entre Transformações Lazy e Pré-Agregação em RDD (PySpark)',
          language: 'python',
          explanation:
            'Ilustra Lazy Evaluation, dependência Narrow (`filter`, `map`) e dependência Wide otimizada (`reduceByKey`).',
          code: `sc = spark.sparkContext

# Transformações Lazy (nada é executado até à Ação)
lines = sc.textFile("s3a://logs-bucket/access/2026-12-10/*.log")
errors = lines.filter(lambda line: "ERROR" in line)
service_pairs = errors.map(lambda line: (line.split()[2], 1))

# Wide dependency com map-side combine (evitar groupByKey)
error_counts = service_pairs.reduceByKey(lambda a, b: a + b)

# Ação: dispara o DAGScheduler e executa o job no cluster
top_services = error_counts.takeOrdered(10, key=lambda kv: -kv[1])`,
        },
      ],
      advantages: [
        'Lineage permite reconstruir automaticamente qualquer partição perdida em caso de queda de um Executor sem replicar dados em memória.',
      ],
      limitations: [
        'RDDs em Python sofrem alto overhead de serialização entre JVM e processos Python e não beneficiam das otimizações do Catalyst Optimizer.',
      ],
      bestPractices: [
        'Em código de produção moderno, utilizar sempre DataFrames/Spark SQL em vez de RDDs puros salvo casos muito específicos não estruturados.',
      ],
      enterpriseUseCases: [
        'Processamento de formatos binários proprietários legados antes de conversão para DataFrames estruturados.',
      ],
      relatedTechnologies: [
        { name: 'DataFrames / Spark SQL', relationship: 'Camada declarativa superior que compila para operações otimizadas de baixo nível.' },
      ],
      summary: [
        'RDDs são coleções imutáveis e particionadas com avaliação lazy e recuperação baseada em Lineage.',
        'Transformações Narrow não fazem shuffle; Wide provocam shuffle e dividem Stages.',
      ],
    },
    {
      id: 'mod04-cap03',
      number: '03',
      title: 'DataFrames e Spark SQL',
      subtitle: 'Catalyst Optimizer, Tungsten Execution Engine, Whole-Stage Codegen e Predicate Pushdown.',
      definition: [
        'Um DataFrame é uma coleção distribuída de dados organizada em colunas nomeadas com esquema tipificado (equivalente conceptual a uma tabela relacional). O Spark SQL é o módulo que fornece uma interface SQL padrão (ANSI SQL) e a API declarativa de DataFrames sobre o mesmo motor de otimização.',
      ],
      theory: [
        'Como os DataFrames descrevem O QUE calcular (declarativo) e não COMO calcular (imperativo), o motor Catalyst Optimizer analisa a query, resolve tipos contra o Catálogo, aplica regras algébricas (Predicate Pushdown, Constant Folding, Column Pruning) e gera múltiplos Planos Físicos escolhendo o de menor custo.',
        'Em seguida, o motor Tungsten executa o plano físico escolhido manipulando dados diretamente em memória binária off-heap (evitando objetos Java e pressão de Garbage Collection) e gerando bytecode JVM otimizado em tempo de execução (Whole-Stage Code Generation).',
      ],
      technicalDetails: [
        {
          id: 'mod04-cap03-sub01',
          title: 'Fases do Catalyst Optimizer',
          content: [
            '1) Unresolved Logical Plan (parsing de SQL/DataFrame); 2) Analyzed Logical Plan (validação de tabelas/colunas via Catalog); 3) Optimized Logical Plan (reordenação de filtros e projeções); 4) Physical Plans -> Cost-Based Optimizer (CBO) seleciona estratégias concretas (ex.: BroadcastHashJoin vs. SortMergeJoin) -> Code Generation.',
          ],
        },
      ],
      architecture: {
        description: [
          'Pipeline de compilação de queries SQL e DataFrames Python/Scala até bytecode JVM unificado.',
        ],
        components: [
          {
            name: 'Catalyst Optimizer',
            role: 'Otimização baseada em regras (RBO) e custos (CBO) com Predicate Pushdown até Parquet/JDBC.',
            details: 'Garante que PySpark DataFrames executam exatamente ao mesmo ritmo que Scala nativo.',
          },
          {
            name: 'Project Tungsten',
            role: 'Gestão explícita de memória off-heap em formato binário compacto e Whole-Stage Codegen.',
            details: 'Maximiza cache hit de L1/L2 da CPU.',
          },
        ],
      },
      usageExamples: [
        'Leitura seletiva de apenas 3 colunas de uma tabela Parquet com 120 colunas e filtro empurrado diretamente para o leitor de ficheiros.',
      ],
      codeExamples: [
        {
          title: 'Inspeção de Plano Físico e Uso de Window Functions em Spark SQL / PySpark',
          language: 'python',
          explanation:
            'Demonstra uso da API nativa de DataFrames (executada inteiramente no Tungsten sem UDFs Python lentas) e análise do plano físico.',
          code: `from pyspark.sql import functions as F
from pyspark.sql.window import Window

window_spec = Window.partitionBy("customer_id").orderBy(F.col("order_ts").desc())

latest_orders = (
    spark.read.table("lakehouse.silver_orders")
    .filter(F.col("order_date") >= "2026-01-01")
    .withColumn("rn", F.row_number().over(window_spec))
    .filter(F.col("rn") == 1)
    .select("customer_id", "order_id", "total_amount", "order_ts")
)

latest_orders.explain(mode="formatted")`,
        },
      ],
      advantages: [
        'Performance idêntica entre SQL e PySpark DataFrame API quando se usam funções nativas (`pyspark.sql.functions`).',
        'Predicate Pushdown e Column Pruning reduzem drasticamente a quantidade de bytes lidos do S3/HDFS.',
      ],
      limitations: [
        'UDFs Python padrão quebram Whole-Stage Codegen e exigem serialização linha-a-linha JVM<->Python (quando inevitáveis, usar Pandas Vectorized UDFs via Apache Arrow).',
      ],
      bestPractices: [
        'Evitar UDFs Python tradicionais; preferir funções built-in de `pyspark.sql.functions` ou Spark SQL.',
        'Consultar sempre `.explain("formatted")` para confirmar que filtros e projeções foram empurrados (`PushedFilters`).',
      ],
      enterpriseUseCases: [
        'Camadas de transformação Silver e Gold em Lakehouses empresariais com milhares de execuções diárias.',
      ],
      relatedTechnologies: [
        { name: 'Apache Arrow', relationship: 'Formato colunar em memória usado para acelerar Pandas UDFs e `toPandas()`.' },
      ],
      summary: [
        'Catalyst otimiza planos lógicos e físicos com Predicate Pushdown e Column Pruning.',
        'Tungsten gera bytecode JVM e gere memória off-heap binária para máxima eficiência de CPU.',
      ],
    },
    {
      id: 'mod04-cap04',
      number: '04',
      title: 'Spark Streaming (Structured Streaming)',
      subtitle: 'Modelo de tabela infinita, modos de saída (Append, Update, Complete), Triggers e Watermarks.',
      definition: [
        'Structured Streaming é o motor de processamento contínuo construído sobre o Spark SQL Engine. Trata um fluxo de dados contínuo como uma tabela relacional que recebe continuamente novas linhas no final (Unbounded Table), permitindo escrever exatamente as mesmas queries DataFrame/SQL usadas em batch.',
      ],
      theory: [
        'Por omissão, o Structured Streaming executa num modelo de Micro-Batch Incremental: a cada intervalo (ou assim que o lote anterior termina), lê novos offsets das fontes, atualiza o plano incremental e guarda o progresso e estado intermédio num diretório durável de Checkpoint (em S3/HDFS) para garantir tolerância a falhas e semântica Exactly-Once (com fontes replayable e sinks idempotentes).',
        'Suporta três Output Modes: Append (emite apenas linhas novas após fecho de watermark), Update (emite apenas linhas agregadas que mudaram no micro-batch) e Complete (reemite a tabela inteira agregada).',
      ],
      technicalDetails: [
        {
          id: 'mod04-cap04-sub01',
          title: 'Triggers: Micro-Batch, AvailableNow e Continuous',
          content: [
            '`processingTime="10 seconds"` executa micro-batches a cada 10s. `availableNow=True` processa todos os dados acumulados em múltiplos micro-batches limitados (`maxOffsetsPerTrigger`) e termina o job automaticamente — ideal para economizar custos em pipelines de streaming intermitente (pseudo-batch incremental com checkpoints automáticos).',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo contínuo do Structured Streaming com Write-Ahead Log de offsets no Checkpoint Location, State Store distribuído e escrita idempotente no Lakehouse.',
        ],
        diagramId: 'spark-structured-streaming',
        components: [
          {
            name: 'Offset Log & Commit Log (Checkpoint)',
            role: 'Regista intervalos exatos de offsets processados por cada micro-batch.',
            details: 'Permite retoma exata sem duplicar nem perder lotes após crash do Driver.',
          },
          {
            name: 'Stateful Store Provider (HDFSBacked / RocksDB)',
            role: 'Mantém agregações em janela e chaves de deduplicação entre micro-batches.',
            details: 'RocksDB State Store recomendado para milhões de chaves em estado.',
          },
        ],
      },
      usageExamples: [
        'Ingestão contínua de tópicos Kafka para tabelas Apache Iceberg ou Delta Lake com deduplicação em janela.',
      ],
      codeExamples: [
        {
          title: 'Pipeline Structured Streaming com Trigger AvailableNow e Deduplicação (PySpark)',
          language: 'python',
          explanation:
            'Lê incrementos de um tópico Kafka, aplica deduplicação por `event_id` com watermark de 1 hora e grava numa tabela Delta/Iceberg.',
          code: `stream_df = (
    spark.readStream
    .format("kafka")
    .option("kafka.bootstrap.servers", "kafka-1:9092")
    .option("subscribe", "orders.events.v1")
    .option("maxOffsetsPerTrigger", 500000)
    .load()
)

dedup_df = (
    parsed_df
    .withWatermark("event_time", "1 hour")
    .dropDuplicates(["event_id"])
)

query = (
    dedup_df.writeStream
    .format("delta")
    .outputMode("append")
    .option("checkpointLocation", "s3a://checkpoints/orders_silver_v1/")
    .trigger(availableNow=True)
    .toTable("silver.orders")
)`,
        },
      ],
      advantages: [
        'Unificação de código e semântica entre pipelines batch e streaming via API DataFrame.',
        'Trigger `availableNow` reduz drasticamente custos quando não é necessária execução contínua 24/7.',
      ],
      limitations: [
        'Latência mínima típica de ~500ms–2s em modo micro-batch; para latência < 50ms em eventos individuais preferir Apache Flink.',
      ],
      bestPractices: [
        'Definir sempre `maxOffsetsPerTrigger` / `maxFilesPerTrigger` para proteger o cluster contra picos após paragens prolongadas.',
        'Nunca alterar incompativelmente a topologia stateful reutilizando o mesmo `checkpointLocation`.',
      ],
      enterpriseUseCases: [
        'Atualização contínua de tabelas Bronze/Silver em Lakehouses com latência de 1 a 5 minutos.',
      ],
      relatedTechnologies: [
        { name: 'Delta Lake / Apache Iceberg', relationship: 'Sinks transacionais que garantem atomicidade de commits streaming.' },
      ],
      summary: [
        'Structured Streaming modela streams como tabelas infinitas executadas incrementalmente via micro-batches.',
        'Checkpoints e Watermarks são essenciais para recuperação exata e limitação de estado.',
      ],
    },
    {
      id: 'mod04-cap05',
      number: '05',
      title: 'Processamento Distribuído de Dados',
      subtitle: 'Shuffle, gestão de partições (`repartition` vs `coalesce`), AQE (Adaptive Query Execution) e gestão de memória.',
      definition: [
        'No processamento distribuído com Spark, o desempenho depende diretamente de como os dados são particionados pelos nós, como a memória dos Executors é dividida entre execução e armazenamento, e como o Shuffle pela rede é minimizado.',
      ],
      theory: [
        'O Unified Memory Manager divide a heap do Executor reservando memória de sistema e repartindo o restante dinamicamente entre Execution Memory (buffers de Shuffle, Joins, Sorts) e Storage Memory (DataFrames em cache). Se a Execution Memory precisar de espaço, pode despejar blocos de cache para disco.',
        'A partir do Spark 3.x, o Adaptive Query Execution (AQE) re-otimiza dinamicamente o plano físico a meio da execução usando estatísticas reais recolhidas após cada Shuffle: funde partições pequenas pós-shuffle automaticamente, converte joins em Broadcast Join em runtime e divide partições com Skew.',
      ],
      technicalDetails: [
        {
          id: 'mod04-cap05-sub01',
          title: 'Repartition vs. Coalesce',
          content: [
            '`repartition(N)` executa um Shuffle completo pela rede para redistribuir dados uniformemente em $N$ partições (pode aumentar ou diminuir partições).',
            '`coalesce(N)` apenas reduz o número de partições fundindo partições locais no mesmo nó sem Shuffle total. É ideal antes de gravar ficheiros finais para evitar ficheiros pequenos, mas se $N$ for muito inferior ao número de Executors pode reduzir o paralelismo do Stage anterior em pipeline.',
          ],
        },
      ],
      architecture: {
        description: [
          'Gestão dinâmica de memória unificada dentro de cada JVM Executor e re-planeamento dinâmico entre Stages via Adaptive Query Execution.',
        ],
        components: [
          {
            name: 'Unified Memory Manager',
            role: 'Balanceia memória entre Shuffle/Sort (Execution) e `cache()` (Storage).',
            details: 'Evita desperdício de RAM quando não há dados em cache.',
          },
          {
            name: 'AQE (Adaptive Query Execution)',
            role: 'Coalesce automático de shuffle partitions e tratamento dinâmico de skewed joins.',
            details: 'Ativo por omissão (`spark.sql.adaptive.enabled=true`).',
          },
        ],
      },
      usageExamples: [
        'Substituir `spark.sql.shuffle.partitions=200` estático por AQE coalesce dinâmico para eliminar milhares de tarefas vazias em datasets médios.',
      ],
      codeExamples: [
        {
          title: 'Configurações de Memória e Adaptive Query Execution (PySpark)',
          language: 'python',
          explanation:
            'Configura AQE completo para coalescer partições pequenas pós-shuffle e mitigar automaticamente skew em joins.',
          code: `spark.conf.set("spark.sql.adaptive.enabled", "true")
spark.conf.set("spark.sql.adaptive.coalescePartitions.enabled", "true")
spark.conf.set("spark.sql.adaptive.advisoryPartitionSizeInBytes", "134217728")  # 128 MB
spark.conf.set("spark.sql.adaptive.skewJoin.enabled", "true")
spark.conf.set("spark.sql.adaptive.localShuffleReader.enabled", "true")`,
        },
      ],
      advantages: [
        'AQE elimina grande parte do tuning manual frágil de `spark.sql.shuffle.partitions`.',
      ],
      limitations: [
        'Spill para disco durante Shuffles massivos (quando Execution Memory enche) degrada exponencialmente o tempo do job.',
      ],
      bestPractices: [
        'Manter `spark.sql.adaptive.enabled=true` em todos os workloads batch.',
        'Monitorizar métricas de "Shuffle Spill (Memory/Disk)" na Spark UI para identificar subdimensionamento de memória.',
      ],
      enterpriseUseCases: [
        'Pipelines diários com volume altamente variável entre dias úteis e fins de semana adaptando o paralelismo automaticamente via AQE.',
      ],
      relatedTechnologies: [
        { name: 'Spark History Server', relationship: 'Interface essencial para diagnosticar Shuffle Read/Write, GC time e Task Skew.' },
      ],
      summary: [
        '`repartition` faz shuffle completo equilibrado; `coalesce` reduz partições sem shuffle total.',
        'AQE ajusta partições e planos de join dinamicamente com estatísticas reais em runtime.',
      ],
    },
    {
      id: 'mod04-cap06',
      number: '06',
      title: 'Otimização de Jobs Spark',
      subtitle: 'Broadcast Hash Join vs. Sort Merge Join, combate ao Data Skew (Salting), filtros antecipados e evitar OOM.',
      definition: [
        'A otimização de jobs Spark visa minimizar os três maiores inimigos do desempenho distribuído: I/O excessivo de disco/rede (falta de pruning), Shuffles desnecessários e Data Skew (distribuição assimétrica onde 99 tarefas terminam em 5 segundos e 1 tarefa demora 40 minutos — o problema dos "stragglers").',
      ],
      theory: [
        'Num Join entre uma tabela grande de factos (ex.: 1 TB) e uma tabela pequena de dimensão (ex.: 50 MB), o Sort-Merge Join padrão faria Shuffle de ambas as tabelas pela rede. Um Broadcast Hash Join replica a tabela pequena para todos os Executors, permitindo juntar localmente em memória com ZERO Shuffle da tabela grande.',
        'Quando uma chave específica concentra milhões de registos (ex.: `customer_id = NULL` ou conta corporativa gigante), todas essas linhas caem na mesma partição durante um `groupBy` ou `join`. A técnica clássica de Salting adiciona um prefixo aleatório `(0..K-1)` à chave nas operações intermédias para distribuir a chave quente por $K$ tarefas paralelas, agregando em duas fases.',
      ],
      technicalDetails: [
        {
          id: 'mod04-cap06-sub01',
          title: 'Diagnóstico na Spark UI',
          content: [
            'Se na Spark UI o tempo máximo de Task for 10x maior que a mediana (p50) e o Shuffle Read dessa tarefa for desproporcional, há Data Skew. Se o GC Time ultrapassar 10% do Task Time total, há pressão de memória heap ou criação excessiva de objetos por UDFs.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo comparativo de Broadcast Hash Join (sem shuffle da tabela grande) vs. Sort-Merge Join distribuído.',
        ],
        components: [
          {
            name: 'Broadcast Hash Join',
            role: 'Driver coleta tabela pequena (`< spark.sql.autoBroadcastJoinThreshold`, padrão 10MB) e envia a cada Executor.',
            details: 'Pode ser forçado explicitamente via `F.broadcast(small_df)`.',
          },
          {
            name: 'Key Salting (Two-Phase Aggregation)',
            role: 'Divide chaves quentes artificiais por múltiplas partições antes da agregação final.',
            details: 'Resolve stragglers extremos em versões ou cenários onde AQE não se aplica.',
          },
        ],
      },
      usageExamples: [
        'Aceleração de um join de transações com tabela de países/moedas de 5 segundos em vez de 12 minutos usando `broadcast()`.',
      ],
      codeExamples: [
        {
          title: 'Broadcast Join Explícito e Técnica de Salting para Data Skew (PySpark)',
          language: 'python',
          explanation:
            'Combina Broadcast Join para dimensão pequena com agregação em duas fases (Salting) para mitigar chaves extremamente desequilibradas.',
          code: `from pyspark.sql import functions as F

# 1. Broadcast Join explícito para dimensão pequena (ex.: < 100 MB)
enriched = fact_orders.join(F.broadcast(dim_currency), on="currency_code", how="left")

# 2. Salting em duas fases para agregação com chave muito enviesada
SALT_BUCKETS = 16
salted = fact_orders.withColumn("salt", (F.rand() * SALT_BUCKETS).cast("int"))

partial_agg = salted.groupBy("merchant_id", "salt").agg(
    F.sum("amount_eur").alias("partial_sum")
)

final_agg = partial_agg.groupBy("merchant_id").agg(
    F.sum("partial_sum").alias("total_amount_eur")
)`,
        },
      ],
      advantages: [
        'Ganhos imediatos de tempo de execução e redução direta de faturação cloud por hora de cluster.',
      ],
      limitations: [
        'Forçar `broadcast()` numa tabela maior do que o esperado provoca OutOfMemoryError no Driver e nos Executors.',
      ],
      bestPractices: [
        'Filtrar registos nulos ou irrelevantes ANTES de realizar Joins ou Shuffles.',
        'Usar `F.broadcast()` com prudência apenas quando o tamanho em memória da tabela for seguramente inferior a ~100–200 MB.',
      ],
      enterpriseUseCases: [
        'Otimização de jobs de atribuição de marketing onde um cliente "Unidentified" concentra 35% de todos os eventos.',
      ],
      relatedTechnologies: [
        { name: 'Spark UI / Ganglia / Prometheus', relationship: 'Ferramentas indispensáveis para identificar skew e gargalos de CPU/IO.' },
      ],
      summary: [
        'Broadcast Join elimina o Shuffle da tabela grande ao juntar com tabelas pequenas.',
        'Data Skew é mitigado via AQE Skew Join ou Salting em duas fases.',
      ],
    },
    {
      id: 'mod04-cap07',
      number: '07',
      title: 'Persistência e Caching',
      subtitle: 'Diferença entre `cache()` e `persist()`, StorageLevels (MEMORY_ONLY, MEMORY_AND_DISK) e `unpersist()`.',
      definition: [
        'Persistência e caching permitem materializar temporariamente um DataFrame ou RDD intermediário na memória e/ou disco dos Executors após a primeira computação, evitando recalcular repetidamente o mesmo sub-DAG quando o conjunto de dados é reutilizado por múltiplas ações subsequentes.',
      ],
      theory: [
        'Como as transformações no Spark são Lazy, se um DataFrame derivado `df_clean` for usado por três ramificações diferentes (ex.: escrita em Silver, cálculo de métricas de qualidade e exportação de resumo) sem caching, o Spark relê da fonte e recalcula `df_clean` três vezes.',
        'O método `.cache()` é simplesmente um atalho para `.persist(StorageLevel.MEMORY_AND_DISK)` nos DataFrames (armazenado no formato colunar comprimido em memória do Tungsten, transbordando para disco local se não couber na RAM). Note-se que `.cache()` também é lazy: só materializa efetivamente quando a primeira Ação corre.',
      ],
      technicalDetails: [
        {
          id: 'mod04-cap07-sub01',
          title: 'StorageLevels e Libertação Explícita',
          content: [
            '`MEMORY_ONLY`: mais rápido, mas descarta partições que não caibam e obriga a recomputar pelo Lineage se forem precisas novamente.',
            '`MEMORY_AND_DISK`: recomendado por omissão para DataFrames grandes; evita recomputações caras derramando excesso para SSD local.',
            '`DISK_ONLY` ou variantes `_SER` / `_2` (replicado em 2 nós): úteis para cenários de recuperação muito rápida ou memória escassa. É fundamental chamar `df.unpersist()` assim que o DataFrame deixa de ser reutilizado para devolver Storage Memory ao pool unificado.',
          ],
        },
      ],
      architecture: {
        description: [
          'Os blocos em cache ficam registados no BlockManager de cada Executor e coordenados pelo BlockManagerMaster no Driver.',
        ],
        components: [
          {
            name: 'BlockManager',
            role: 'Gere armazenamento de partições em cache na RAM (Storage Memory) e disco local.',
            details: 'Reporta localizações ao Driver para agendamento preferencial (DATA_LOCAL).',
          },
        ],
      },
      usageExamples: [
        'Algoritmos iterativos de Machine Learning (MLlib) ou pipelines que bifurcam um DataFrame Silver limpo para múltiplos destinos.',
      ],
      codeExamples: [
        {
          title: 'Uso Disciplinado de Persistência com Unpersist Explícito (PySpark)',
          language: 'python',
          explanation:
            'Materializa um DataFrame intermediário reutilizado em dois ramos distintos e liberta explicitamente a memória após conclusão.',
          code: `from pyspark import StorageLevel

df_enriched = (
    spark.read.parquet("s3a://bronze/events/dt=2026-12-10/")
    .filter("status = 'VALID'")
    .persist(StorageLevel.MEMORY_AND_DISK)
)

# Primeira ação materializa a cache; segunda ação lê diretamente da cache
df_enriched.write.mode("overwrite").parquet("s3a://silver/events/dt=2026-12-10/")
summary = df_enriched.groupBy("country").count().collect()

# Libertação explícita para evitar pressão no Unified Memory Manager
df_enriched.unpersist()`,
        },
      ],
      advantages: [
        'Elimina recomputações redundantes e leituras repetidas de Object Storage em fluxos ramificados.',
      ],
      limitations: [
        'Fazer `.cache()` em DataFrames usados apenas uma vez desperdiça RAM e tempo de serialização sem qualquer benefício.',
      ],
      bestPractices: [
        'Aplicar `.persist()` apenas quando o DataFrame é consumido por 2 ou mais Ações independentes.',
        'Chamar sempre `.unpersist()` no final do bloco lógico.',
      ],
      enterpriseUseCases: [
        'Treino de modelos iterativos e jobs de validação multi-regra sobre o mesmo snapshot curado.',
      ],
      relatedTechnologies: [
        { name: 'Databricks Photon / Alluxio', relationship: 'Camadas avançadas de cache em SSD NVMe para leitura rápida de Parquet.' },
      ],
      summary: [
        'Caching evita recomputar DAGs reutilizados por múltiplas ações.',
        '`MEMORY_AND_DISK` é o nível mais seguro para DataFrames grandes; chamar sempre `unpersist()` após o uso.',
      ],
    },
    {
      id: 'mod04-cap08',
      number: '08',
      title: 'Integração Spark com Apache Kafka',
      subtitle: 'Leitura batch e streaming, deserialização Avro/JSON, gestão de offsets e escrita para Kafka.',
      definition: [
        'O conector oficial `spark-sql-kafka-0-10` permite ao Apache Spark ler tópicos Apache Kafka tanto em modo batch delimitado (`startingOffsets` até `endingOffsets`) quanto em modo contínuo (Structured Streaming), bem como escrever DataFrames resultantes de volta para tópicos Kafka.',
      ],
      theory: [
        'Cada partição do tópico Kafka é mapeada para uma partição Spark dentro do micro-batch (ou dividida em múltiplas partições Spark se `minPartitions` for configurado para paralelismo extra em tópicos com poucas partições).',
        'No modo Structured Streaming, o Spark NÃO confia nos offsets do Consumer Group no Broker (`__consumer_offsets`); em vez disso, gere os intervalos `[startOffset, endOffset]` diretamente no seu Checkpoint Location para garantir determinismo exato em caso de reprocessamento de um micro-batch falhado.',
      ],
      technicalDetails: [
        {
          id: 'mod04-cap08-sub01',
          title: 'Esquema Padrão das Mensagens Kafka no Spark',
          content: [
            'Ao ler do Kafka, o DataFrame resultante possui colunas fixas binárias e de metadados: `key` (binary), `value` (binary), `topic` (string), `partition` (int), `offset` (long), `timestamp` (timestamp), `timestampType` (int) e opcionalmente `headers`. É necessário converter `value` via `CAST(value AS STRING)` + `from_json()` ou `from_avro()` integrado com Schema Registry.',
          ],
        },
      ],
      architecture: {
        description: [
          'Executors do Spark atuam diretamente como consumidores Kafka paralelos buscando gamas exatas de offsets coordenadas pelo Driver.',
        ],
        components: [
          {
            name: 'KafkaSourceProvider',
            role: 'Consulta últimos offsets disponíveis nos Brokers no início de cada micro-batch.',
            details: 'Atribui gamas de offsets fixas por Executor garantindo reprodutibilidade.',
          },
          {
            name: 'Deserialization Layer (`from_json` / `from_avro`)',
            role: 'Executa parsing nativo vetorizado dentro da JVM do Tungsten.',
            details: 'Evita UDFs lentas para deserializar payloads.',
          },
        ],
      },
      usageExamples: [
        'Pipeline de enriquecimento em streaming que lê eventos brutos do Kafka, junta com dimensões em Parquet/Iceberg e publica eventos enriquecidos num novo tópico Kafka.',
      ],
      codeExamples: [
        {
          title: 'Leitura Streaming de Kafka, Parsing JSON e Escrita de Volta para Kafka (PySpark)',
          language: 'python',
          explanation:
            'Pipeline completo lendo eventos de um tópico Kafka, validando estrutura JSON e publicando alertas para um tópico de saída.',
          code: `from pyspark.sql import functions as F
from pyspark.sql.types import StructType, StringType, DoubleType

schema = (
    StructType()
    .add("transaction_id", StringType())
    .add("account_id", StringType())
    .add("amount_eur", DoubleType())
)

raw_kafka = (
    spark.readStream
    .format("kafka")
    .option("kafka.bootstrap.servers", "kafka-1:9092,kafka-2:9092")
    .option("subscribe", "payments.raw.v1")
    .option("startingOffsets", "latest")
    .option("failOnDataLoss", "false")
    .load()
)

alerts = (
    raw_kafka
    .select(F.from_json(F.col("value").cast("string"), schema).alias("data"))
    .select("data.*")
    .filter(F.col("amount_eur") >= 10000.0)
    .select(
        F.col("account_id").alias("key"),
        F.to_json(F.struct("*")).alias("value")
    )
)

alerts.writeStream \\
    .format("kafka") \\
    .option("kafka.bootstrap.servers", "kafka-1:9092,kafka-2:9092") \\
    .option("topic", "payments.high_value_alerts.v1") \\
    .option("checkpointLocation", "s3a://checkpoints/high_value_alerts/") \\
    .start()`,
        },
      ],
      advantages: [
        'Paralelismo direto alinhado com partições Kafka e recuperação determinística via checkpoints.',
      ],
      limitations: [
        'Em tópicos cuja retenção expire enquanto o job Spark esteve parado por muito tempo, `failOnDataLoss=true` (padrão) aborta o stream com exceção.',
      ],
      bestPractices: [
        'Configurar explicitamente `maxOffsetsPerTrigger` para evitar que o primeiro micro-batch tente carregar dias inteiros de backlog num único lote.',
        'Ativar `includeHeaders=true` quando for necessário preservar `correlation_id` ou metadados de tracing.',
      ],
      enterpriseUseCases: [
        'Enriquecimento streaming de eventos Kafka com tabelas de referência armazenadas no Lakehouse.',
      ],
      relatedTechnologies: [
        { name: 'ABRiS / Spark Avro', relationship: 'Bibliotecas para integração direta de `from_avro` com Confluent Schema Registry.' },
      ],
      summary: [
        'Spark mapeia partições Kafka para partições Spark e gere offsets no próprio Checkpoint Location.',
        '`from_json` e `from_avro` deserializam `value` diretamente no motor Catalyst/Tungsten.',
      ],
    },
    {
      id: 'mod04-cap09',
      number: '09',
      title: 'Tolerância a Falhas e DAG Execution',
      subtitle: 'Execução por DAGScheduler, reconstrução por Lineage, Task Retries e Speculative Execution.',
      definition: [
        'A tolerância a falhas no Apache Spark baseia-se em dois pilares complementares: a imutabilidade dos dados combinada com o grafo determinístico de transformações (Lineage) para reconstruir dados perdidos, e mecanismos de retentativa e execução especulativa no agendamento de tarefas.',
      ],
      theory: [
        'Quando um Executor falha a meio de um Stage, as partições em memória desse nó perdem-se. Como o Driver conhece exatamente a sequência de transformações (Lineage) a partir do último ficheiro em disco ou ficheiro temporário de Shuffle do Stage anterior, o TaskScheduler re-agenda apenas as Tasks afetadas noutros Executors saudáveis.',
        'Os ficheiros de Shuffle escritos no disco local dos Executors durante fronteiras Wide funcionam como pontos de materialização implícitos: se falhar uma tarefa no Stage 3, o Spark não precisa de re-executar o Stage 1 nem o Stage 2 desde que os ficheiros de Shuffle do Stage 2 continuem disponíveis (ou usando External Shuffle Service / Shuffle tracking no Kubernetes).',
      ],
      technicalDetails: [
        {
          id: 'mod04-cap09-sub01',
          title: 'Speculative Execution e Blacklisting',
          content: [
            'Se um nó físico sofrer degradação silenciosa de hardware (ex.: disco quase a falhar tornando uma única Task 10x mais lenta que as restantes), ativar `spark.speculation=true` faz o Driver lançar uma cópia duplicada (speculative task) noutro nó saudável e aceitar a que terminar primeiro.',
            'Contudo, para jobs que escrevem para sistemas não-idempotentes, a execução especulativa exige atenção (os commits transacionais do Spark FileCommitProtocol protegem escritas em object storage escrevendo em ficheiros temporários por attempt ID).',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo de vida de recuperação de tarefas falhadas no TaskScheduler e reutilização de Shuffle outputs persistidos.',
        ],
        components: [
          {
            name: 'DAGScheduler',
            role: 'Divide o grafo em Stages e submete TaskSets com consciência de localidade de dados.',
            details: 'Re-submete Stages perdidos se ficheiros de Shuffle estiverem inacessíveis (`FetchFailedException`).',
          },
          {
            name: 'TaskScheduler',
            role: 'Gere `spark.task.maxFailures` (padrão 4), retries e blacklist de Executors instáveis.',
            details: 'Aborta o Job inteiro apenas se uma Task falhar mais que o limite máximo.',
          },
        ],
      },
      usageExamples: [
        'Execução resiliente de jobs Spark longos usando nós Spot/Preemptible em Kubernetes ou AWS EMR com recuperação transparente de perda de nós.',
      ],
      codeExamples: [
        {
          title: 'Configurações de Resiliência para Nós Spot/Preemptivos em Spark',
          language: 'properties',
          explanation:
            'Parâmetros recomendados quando se executam clusters Spark em instâncias cloud preemptivas sujeitas a interrupções frequentes.',
          code: `spark.task.maxFailures=8
spark.stage.maxConsecutiveAttempts=8
spark.speculation=true
spark.speculation.multiplier=2.5
spark.speculation.quantile=0.85
spark.decommission.enabled=true
spark.storage.decommission.shuffleBlocks.enabled=true
spark.storage.decommission.rddBlocks.enabled=true`,
        },
      ],
      advantages: [
        'Recuperação granular ao nível de partição/task sem reiniciar o job completo.',
        'Compatibilidade com instâncias Spot de baixo custo usando decommissioning gracioso.',
      ],
      limitations: [
        'O Driver continua a ser um ponto único de falha num job em curso (em modo cluster pode ser reiniciado pelo Cluster Manager, mas perde o progresso não persistido salvo checkpoints streaming).',
      ],
      bestPractices: [
        'Ativar `spark.decommission.enabled=true` em Kubernetes para migrar blocos de shuffle antes que o pod preemptado termine.',
        'Em grafos extremamente profundos (ex.: algoritmos iterativos de 100 iterações), usar `.checkpoint()` periódico para truncar o Lineage e evitar StackOverflow no planeamento.',
      ],
      enterpriseUseCases: [
        'Clusters analíticos de grande escala reduzindo em 60% o custo de computação via instâncias Spot resilientes.',
      ],
      relatedTechnologies: [
        { name: 'Kubernetes Pod Graceful Termination', relationship: 'Coordena sinal SIGTERM com o mecanismo de decommissioning do Spark.' },
      ],
      summary: [
        'Lineage + ficheiros de Shuffle permitem recuperar partições falhadas sem re-executar todo o pipeline.',
        'Decommissioning e Speculation aumentam a resiliência em ambientes cloud efémeros.',
      ],
    },
    {
      id: 'mod04-cap10',
      number: '10',
      title: 'Casos de Uso Analíticos',
      subtitle: 'Engenharia de features para ML, reconstrução de sessões, pipelines Medalhão e reconciliação em escala.',
      definition: [
        'O Apache Spark destaca-se em cenários analíticos que combinam grande volume de dados (centenas de gigabytes a petabytes), lógica de transformação expressiva (janelas temporais complexas, grafos, normalização semi-estruturada) e necessidade de integração entre SQL, Python científico e armazenamento Lakehouse.',
      ],
      theory: [
        'Enquanto motores OLAP interativos (como Trino ou ClickHouse) são imbatíveis para servir dashboards ad-hoc de utilizadores concorrentes, o Spark é a ferramenta de eleição para pipelines batch/streaming pesados de preparação de dados (Data Engineering), engenharia de features para Machine Learning e processamento de dados não-tabulares.',
      ],
      technicalDetails: [
        {
          id: 'mod04-cap10-sub01',
          title: 'Sessionization e Feature Engineering Temporal',
          content: [
            'Utilizando Window Functions (`lag()`, `lead()`, somas acumuladas condicionais) em Spark SQL/DataFrames, é possível agrupar milhões de eventos brutos de cliques em sessões de navegação ordenadas cronologicamente por utilizador (ex.: nova sessão após 30 minutos de inatividade) num único passe distribuído por `user_id`.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo analítico típico de Data Lakehouse: Ingestão Bronze -> Limpeza & Sessionization Silver (Spark) -> Agregação Gold & Feature Store.',
        ],
        components: [
          {
            name: 'Spark Silver Refiner',
            role: 'Desdobramento de JSONs complexos (`explode`), deduplicação e conformidade de esquema.',
            details: 'Escreve em tabelas Iceberg/Delta otimizadas.',
          },
          {
            name: 'Feature Pipeline',
            role: 'Cálculo de métricas deslizantes (7d, 30d, 90d) garantindo Point-in-Time Correctness sem Data Leakage.',
            details: 'Alimenta Feature Stores offline e online.',
          },
        ],
      },
      usageExamples: [
        'Reconstrução de sessões web e cálculo de funis de conversão em e-commerce.',
        'Conciliação bancária cruzando milhões de transações de cartões com ficheiros de compensação interbancária.',
      ],
      codeExamples: [
        {
          title: 'Sessionization de Eventos Clickstream com Window Functions (Spark SQL)',
          language: 'sql',
          explanation:
            'Agrupa eventos contínuos em sessões sempre que o intervalo desde o evento anterior do mesmo utilizador ultrapassa 30 minutos (1800 segundos).',
          code: `WITH lagged_events AS (
    SELECT
        user_id,
        event_ts,
        page_url,
        UNIX_TIMESTAMP(event_ts) - UNIX_TIMESTAMP(
            LAG(event_ts) OVER (PARTITION BY user_id ORDER BY event_ts)
        ) AS seconds_since_prev
    FROM silver.clickstream_events
    WHERE event_date = DATE '2026-12-10'
),
session_boundaries AS (
    SELECT
        *,
        CASE
            WHEN seconds_since_prev IS NULL OR seconds_since_prev > 1800 THEN 1
            ELSE 0
        END AS is_new_session
    FROM lagged_events
)
SELECT
    user_id,
    event_ts,
    page_url,
    CONCAT(user_id, '-', SUM(is_new_session) OVER (
        PARTITION BY user_id ORDER BY event_ts ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    )) AS session_id
FROM session_boundaries;`,
        },
      ],
      advantages: [
        'Expressividade total combinando SQL analítico avançado com bibliotecas Python de Ciência de Dados.',
      ],
      limitations: [
        'Não deve ser utilizado diretamente como backend síncrono de APIs web para servir pedidos individuais de utilizadores.',
      ],
      bestPractices: [
        'Materializar resultados Gold em formatos otimizados ou bases serving (ClickHouse, PostgreSQL, Redis) para consumo de baixa latência.',
      ],
      enterpriseUseCases: [
        'Sistemas de recomendação e score de risco em tempo quase-real em bancos, seguradoras e retalhistas.',
      ],
      relatedTechnologies: [
        { name: 'Feast / Databricks Feature Store', relationship: 'Servem features calculadas pelo Spark para modelos de ML em produção.' },
      ],
      summary: [
        'Spark brilha em transformações pesadas, ETL Medalhão, sessionization e engenharia de features.',
        'Window functions distribuídas resolvem análises sequenciais complexas com elevada eficiência.',
      ],
    },
    {
      id: 'mod04-cap11',
      number: '11',
      title: 'Tuning Avançado Spark: AQE, Data Skew, OOM e Spill-to-Disk',
      subtitle: 'Diagnóstico na Spark UI, Adaptive Query Execution (AQE), mitigação de Data Skew (Salting), gestão de memória e resolução de OutOfMemory.',
      definition: [
        'O tuning avançado em Apache Spark diagnostica e corrige gargalos físicos de execução distribuída — especialmente desequilíbrios de partições (Data Skew), derramamento de dados para disco (Spill-to-Disk) e falhas de memória (Driver/Executor OOM) — aproveitando otimizações dinâmicas em tempo de execução como o Adaptive Query Execution (AQE).',
      ],
      theory: [
        'Mesmo um plano lógico SQL irrepreensível falha em escala quando uma única chave de agrupamento ou join concentra 80% das linhas (ex.: `customer_id = NULL` ou um cliente institucional gigante). Num Stage com 200 Tasks, 199 Tasks terminam em 5 segundos e 1 Task ("straggler") demora 45 minutos ou rebenta com `java.lang.OutOfMemoryError` / `Container killed by YARN/K8s for exceeding memory limits`.',
        'O Adaptive Query Execution (AQE, ativo por padrão no Spark 3+) reotimiza o plano físico entre Stages usando estatísticas reais do shuffle concluído: funde automaticamente partições pequenas (`coalescePartitions`), converte SortMergeJoin em BroadcastHashJoin quando um lado filtrado fica pequeno em runtime e divide partições enviesadas (`skewJoin`).',
      ],
      technicalDetails: [
        {
          id: 'mod04-cap11-sub01',
          title: 'Spill-to-Disk e Anatomia de OOM (Driver vs. Executor)',
          content: [
            'Driver OOM: causado tipicamente por `.collect()`, `.toPandas()` em datasets grandes ou `spark.sql.autoBroadcastJoinThreshold` demasiado alto para a memória do Driver.',
            'Executor OOM / Overhead Killed: causado por UDFs Python pesadas, cache excessivo (`Storage Memory`), ou `Memory Overhead` insuficiente (memória nativa off-heap / PySpark worker fora da JVM Heap).',
            'Spill (Memory & Disk): quando os buffers de ordenação/agregação enchem, o Spark serializa e escreve temporariamente em disco local; visível na Spark UI em "Spill (Memory) / Spill (Disk)" e sinal claro de partições demasiado grandes (`spark.sql.shuffle.partitions` baixo ou skew).',
          ],
        },
        {
          id: 'mod04-cap11-sub02',
          title: 'Salting Manual quando o AQE não cobre a operação',
          content: [
            'Para `GROUP BY` ou joins complexos não cobertos automaticamente pelo AQE skew join, a técnica de Salting adiciona um prefixo aleatório `0..N-1` à chave enviesada na tabela grande e replica a tabela pequena `N` vezes, distribuindo o trabalho por `N` executors em duas etapas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo adaptativo do AQE entre fronteiras de Shuffle e decomposição da Unified Memory + MemoryOverhead num Executor Spark.',
        ],
        components: [
          {
            name: 'AQE Runtime Optimizer',
            role: 'Inspeciona MapOutputStatistics após cada Shuffle e reescreve Stages seguintes dinamicamente.',
            details: 'Reduz necessidade de tuning manual de `shuffle.partitions` na maioria dos pipelines.',
          },
          {
            name: 'Executor JVM Heap + PySpark Overhead',
            role: 'Separa Execution Memory (Shuffles/Joins), Storage Memory (Cache) e `spark.executor.memoryOverhead`.',
            details: 'Pipelines PySpark/Pandas UDF exigem maior `memoryOverhead` ou `memory.offHeap`.',
          },
        ],
      },
      usageExamples: [
        'Configuração de sessão Spark 3.5+ ativando AQE completo, Skew Join e ajuste de memória para cargas PySpark.',
      ],
      codeExamples: [
        {
          title: 'Configuração de Tuning Spark AQE e Técnica de Salting contra Data Skew (Python)',
          language: 'python',
          explanation:
            'Ativa AQE com coalescência e skew join no SparkSession e demonstra salting explícito para agregação/join com chave altamente concentrada.',
          code: `from pyspark.sql import SparkSession, functions as F

spark = (
    SparkSession.builder.appName("tuned-etl-aqe")
    .config("spark.sql.adaptive.enabled", "true")
    .config("spark.sql.adaptive.coalescePartitions.enabled", "true")
    .config("spark.sql.adaptive.skewJoin.enabled", "true")
    .config("spark.sql.adaptive.skewJoin.skewedPartitionFactor", "5")
    .config("spark.sql.shuffle.partitions", "400")
    .config("spark.executor.memoryOverhead", "2g")
    .getOrCreate()
)

# Salting em 2 fases para evitar straggler task em chave com milhões de nulos/hot-key
SALT_BUCKETS = 16
salted = df_events.withColumn(
    "salted_key",
    F.concat_ws("_", F.coalesce(F.col("merchant_id"), F.lit("UNKNOWN")), (F.rand() * SALT_BUCKETS).cast("int")),
)
partial_agg = salted.groupBy("salted_key", "merchant_id").agg(F.sum("amount").alias("partial_sum"))
final_agg = partial_agg.groupBy("merchant_id").agg(F.sum("partial_sum").alias("total_amount"))`,
        },
      ],
      advantages: [
        'Elimina tarefas bloqueadas a 99% de progresso e estabiliza jobs em clusters partilhados com consumo previsível de RAM.',
      ],
      limitations: [
        'Partições excessivas sem coalescência geram milhares de ficheiros minúsculos e sobrecarga de agendamento no Driver.',
      ],
      bestPractices: [
        'Filtrar ou tratar registos `NULL` antes de joins grandes para evitar que todos os nulos caiam numa única task.',
        'Substituir UDFs Python linha-a-linha por funções nativas `pyspark.sql.functions` ou Pandas Arrow UDFs vetorizadas.',
      ],
      enterpriseUseCases: [
        'Otimização de pipelines noturnos de faturação telecom onde 1% de clientes empresariais geram 70% dos registos CDR.',
      ],
      relatedTechnologies: [
        { name: 'Spark History Server', relationship: 'Interface essencial pós-execução para analisar DAG, Task Skew e métricas de Spill.' },
      ],
      summary: [
        'AQE otimiza automaticamente tamanho de partições, Broadcast Joins em runtime e Skew Joins.',
        'Driver OOM vem de `.collect()`/Broadcast grande; Executor OOM/Spill exige particionamento adequado, Salting e `memoryOverhead`.',
      ],
    },
    {
      id: 'mod04-cap12',
      number: '12',
      title: 'Stateful Streaming Avançado: Watermarks, Windows e RocksDB State Store',
      subtitle: 'Event Time vs. Processing Time, tratamento de Late Data, janelas Tumbling/Sliding/Session e gestão de estado em RocksDB.',
      definition: [
        'Processamento Stateful em Streaming mantém estado intermediário persistente entre eventos contínuos (contagens, deduplicação, sessões, stream-stream joins), utilizando Event Time (relógio de origem do evento) e Watermarks (limiar móvel de atraso tolerado) para equilibrar exatidão com libertação de memória.',
      ],
      theory: [
        'Trabalhar por Processing Time (relógio da máquina que recebe a mensagem) distorce resultados sempre que há atrasos de rede, dispositivos móveis offline ou lag de Kafka. Por isso usa-se Event Time.',
        'Contudo, em Event Time, como saber quando fechar uma janela de `[10:00, 10:05)` se eventos atrasados podem chegar horas depois? A Watermark define: `Watermark = MaxEventTimeVisto - AtrasoMaximoTolerado`. Eventos anteriores à Watermark são descartados (ou enviados para saída lateral no Flink) permitindo ao motor libertar o estado dessa janela do State Store sem crescer infinitamente até esgotar a RAM.',
      ],
      technicalDetails: [
        {
          id: 'mod04-cap12-sub01',
          title: 'Tumbling, Sliding e Session Windows',
          content: [
            'Tumbling Windows: janelas fixas sem sobreposição (ex.: cada 5 minutos: 10:00–10:05, 10:05–10:10).',
            'Sliding Windows: janelas de largura fixa que avançam em passos menores com sobreposição (ex.: últimos 15 min calculados a cada 1 min).',
            'Session Windows: janelas dinâmicas por chave que permanecem abertas enquanto chegam eventos dentro de um `gap` de inatividade (ex.: 30 min sem cliques).',
          ],
        },
        {
          id: 'mod04-cap12-sub02',
          title: 'RocksDB State Store vs. HDFSBacked State Store',
          content: [
            'O State Store padrão em JVM Heap (HDFSBacked) sofre com pausas de Garbage Collection e OOM quando o estado atinge milhões de chaves (ex.: deduplicação por `event_id` de 24h). O RocksDB State Store armazena estado off-heap em discos NVMe locais com snapshots incrementais para o Checkpoint S3, escalando para dezenas de milhões de chaves com latência estável.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo com Event Time + Watermark controlando janelas no RocksDB State Store e checkpointing incremental para Object Storage.',
        ],
        diagramId: 'spark-structured-streaming',
        components: [
          {
            name: 'Watermark Tracker',
            role: 'Calcula `max(event_time) - threshold` por micro-batch e aciona limpeza de chaves expiradas.',
            details: 'Obrigatório antes de agregações ou `dropDuplicatesWithinWatermark` para evitar OOM.',
          },
          {
            name: 'RocksDB State Backend',
            role: 'Persiste estado em LSM-Trees nativas (C++ off-heap) com compaction e changelog checkpointing.',
            details: 'Ativado via `spark.sql.streaming.stateStore.providerClass`.',
          },
        ],
      },
      usageExamples: [
        'Agregação em janelas Tumbling de 5 minutos com Watermark de 10 minutos e RocksDB ativado no Spark Structured Streaming.',
      ],
      codeExamples: [
        {
          title: 'Agregação Stateful com Event-Time Watermark e RocksDB (PySpark)',
          language: 'python',
          explanation:
            'Configura RocksDB como State Store off-heap e agrega receita por janela de 5 minutos tolerando eventos atrasados até 10 minutos.',
          code: `from pyspark.sql import functions as F

spark.conf.set(
    "spark.sql.streaming.stateStore.providerClass",
    "org.apache.spark.sql.execution.streaming.state.RocksDBStateStoreProvider",
)

windowed_metrics = (
    kafka_events_df
    .withWatermark("event_ts", "10 minutes")
    .groupBy(
        F.window(F.col("event_ts"), "5 minutes"),
        F.col("merchant_id"),
    )
    .agg(
        F.count("*").alias("tx_count"),
        F.sum("amount_eur").alias("gross_eur"),
    )
)

query = (
    windowed_metrics.writeStream
    .outputMode("update")
    .format("iceberg")
    .option("checkpointLocation", "s3a://lakehouse-checkpoints/tx-5m-agg/")
    .start("lakehouse.gold.merchant_5m_metrics")
)`,
        },
      ],
      advantages: [
        'Exatidão temporal face a atrasos de rede e escalabilidade segura de milhões de chaves de estado em streaming contínuo 24/7.',
      ],
      limitations: [
        'Em `append` output mode com agregações, o resultado da janela só é emitido após a Watermark ultrapassar o fim da janela, aumentando a latência visível em proporção ao threshold da Watermark.',
      ],
      bestPractices: [
        'Definir sempre `.withWatermark()` em todas as agregações, joins stream-stream e deduplicações em streaming.',
        'Ativar RocksDB State Store e `changelogCheckpointing` em workloads stateful de longa duração.',
      ],
      enterpriseUseCases: [
        'Deteção de fraude em tempo real calculando janelas móveis de transações por cartão nos últimos 15 minutos.',
      ],
      relatedTechnologies: [
        { name: 'Apache Flink / RocksDB', relationship: 'Motor pioneiro em Event Time, Watermarks e RocksDB incremental checkpoints.' },
      ],
      summary: [
        'Event Time + Watermark definem quando uma janela pode ser fechada e o seu estado limpo com segurança.',
        'RocksDB State Store evita OOM e pausas GC da JVM ao armazenar milhões de chaves stateful.',
      ],
    },
  ],
};
