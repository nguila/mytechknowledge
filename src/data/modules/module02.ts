import { ModuleData } from '../../types/knowledge';

export const module02: ModuleData = {
  id: 'engenharia-dados',
  number: '02',
  slug: 'engenharia-de-dados',
  title: 'Engenharia de Dados e Pipelines',
  shortTitle: 'Engenharia de Dados',
  domain: 'dados-analytics',
  domainLabel: 'Dados & Analytics',
  iconName: 'GitBranch',
  description:
    'Desenho e operação de pipelines ETL/ELT, ingestão em tempo real, orquestração baseada em DAGs, Change Data Capture (CDC), serialização, qualidade de dados e tolerância a falhas.',
  objectives: [
    'Dominar as diferenças arquiteturais entre pipelines ETL e ELT e os respetivos casos de uso.',
    'Implementar ingestão contínua via Change Data Capture (CDC) e gerir evolução de schemas com Avro/Protobuf.',
    'Projetar orquestrações idempotentes com estratégias de particionamento, controlo de backpressure e retries seguros.',
    'Garantir qualidade, validação e automatização DataOps ao longo de todo o ciclo de vida dos pipelines.',
  ],
  chapters: [
    {
      id: 'mod02-cap01',
      number: '01',
      title: 'Conceitos ETL e ELT',
      subtitle: 'Transformação antes do carregamento vs. carregamento bruto seguido de transformação no motor analítico.',
      definition: [
        'ETL (Extract, Transform, Load) é o paradigma clássico de integração onde os dados são extraídos das fontes, transformados num servidor ou cluster intermédio dedicado (staging/ETL engine) e apenas o resultado limpo e estruturado é carregado no Data Warehouse.',
        'ELT (Extract, Load, Transform) inverte os dois últimos passos: os dados são extraídos e carregados imediatamente no formato bruto para o armazenamento de destino (Data Warehouse cloud ou Lakehouse), executando as transformações diretamente dentro do motor analítico distribuído utilizando SQL ou Spark.',
      ],
      theory: [
        'O ETL surgiu quando o armazenamento e a computação dos Data Warehouses proprietários eram extremamente caros e limitados; poupava-se disco e CPU no DW realizando agregações e limpezas fora dele.',
        'Com a chegada dos Cloud Data Warehouses (Snowflake, BigQuery) e Lakehouses com armazenamento elástico muito barato e escalabilidade massiva de CPU (MPP), o ELT tornou-se o padrão dominante: preserva os dados brutos para auditoria e permite iterar transformações rapidamente via ferramentas como dbt.',
      ],
      technicalDetails: [
        {
          id: 'mod02-cap01-sub01',
          title: 'Critérios de Escolha entre ETL e ELT',
          content: [
            'O ETL continua indispensável quando existem restrições legais rigorosas de privacidade (GDPR/HIPAA) que proíbem armazenar dados pessoais identificáveis (PII) em texto limpo no Data Lake/DW — exigindo mascaramento, pseudonimização ou tokenização em voo antes do carregamento.',
            'O ELT destaca-se pela velocidade de desenvolvimento analítico: se um analista precisar de um novo campo que já existia na fonte, basta atualizar a query SQL de transformação no destino sem reconfigurar conectores de extração.',
          ],
        },
      ],
      architecture: {
        description: [
          'Comparação entre o pipeline ETL tradicional com motor intermédio de transformação e o pipeline ELT moderno centrado no armazenamento de destino.',
        ],
        diagramId: 'etl-vs-elt',
        components: [
          {
            name: 'Extractors / Connectors',
            role: 'Leitura incremental das fontes operacionais.',
            details: 'Suportam paginação, leitura CDC e controlo de cursor.',
          },
          {
            name: 'Staging / Transformation Engine (ETL) vs. Target Engine (ELT)',
            role: 'Execução de limpeza, deduplicação e conformidade de tipos.',
            details: 'No ELT, o código de transformação reside em modelos SQL versionados (ex.: dbt).',
          },
        ],
      },
      usageExamples: [
        'ETL: Pipeline de saúde que anonimiza números de utente e moradas em memória antes de persistir eventos no repositório analítico.',
        'ELT: Sincronização automática de tabelas SaaS via Airbyte para camada Bronze seguida de modelação dimensional com dbt.',
      ],
      codeExamples: [
        {
          title: 'Modelo de Transformação ELT em dbt (SQL Incremental)',
          language: 'sql',
          explanation:
            'Exemplifica uma transformação ELT executada diretamente no motor analítico de destino com estratégia incremental Merge para evitar reprocessar toda a tabela diariamente.',
          code: `{{
  config(
    materialized='incremental',
    unique_key='order_id',
    incremental_strategy='merge',
    partition_by={'field': 'order_date', 'data_type': 'date'}
  )
}}

SELECT
    raw.id                                 AS order_id,
    CAST(raw.customer_id AS BIGINT)        AS customer_id,
    DATE(raw.created_at)                   AS order_date,
    UPPER(TRIM(raw.currency))              AS currency_code,
    COALESCE(raw.amount_cents, 0) / 100.0  AS amount_eur,
    CURRENT_TIMESTAMP()                    AS _transformed_at
FROM {{ source('bronze_erp', 'orders') }} AS raw
{% if is_incremental() %}
WHERE raw._ingested_at > (SELECT MAX(_transformed_at) FROM {{ this }})
{% endif %}`,
        },
      ],
      comparisonTable: {
        title: 'ETL vs. ELT',
        headers: ['Dimensão', 'ETL', 'ELT'],
        rows: [
          ['Local da Transformação', 'Servidor intermédio antes do destino', 'Dentro do próprio DW / Lakehouse'],
          ['Preservação de Dados Brutos', 'Habitualmente descartados após carga', 'Preservados na camada Raw/Bronze'],
          ['Conformidade PII / Segurança', 'Ideal para filtrar/mascarar antes de gravar', 'Exige controlos de acesso rigorosos na camada Raw'],
          ['Velocidade de Alteração', 'Mais lenta (requer re-extração se faltar coluna)', 'Muito rápida (basta alterar SQL de transformação)'],
        ],
      },
      advantages: [
        'ELT reduz complexidade de infraestrutura intermédia e acelera entregas analíticas.',
        'ETL garante conformidade estrita de dados sensíveis antes da persistência analítica.',
      ],
      limitations: [
        'ELT mal governado pode gerar custos elevados de computação no DW se queries ineficientes correrem repetidamente.',
      ],
      bestPractices: [
        'Combinar o melhor de ambos (EtLT): aplicar mascaramento leve de PII durante a extração e delegar modelação de negócio pesada para ELT no destino.',
      ],
      enterpriseUseCases: [
        'Empresas de retalho que utilizam ELT com dbt sobre BigQuery/Snowflake para acelerar relatórios diários de margens.',
      ],
      relatedTechnologies: [
        { name: 'dbt (data build tool)', relationship: 'Ferramenta padrão para a camada T no paradigma ELT.' },
        { name: 'Apache Spark', relationship: 'Pode atuar tanto como motor ETL externo quanto como motor de transformação dentro de um Lakehouse ELT.' },
      ],
      summary: [
        'ETL transforma antes de carregar; ELT carrega primeiro os dados brutos e transforma no destino.',
        'ELT beneficia de armazenamento barato e computação elástica cloud.',
        'Regras de privacidade PII justificam frequentemente pré-processamento leve antes da carga (EtLT).',
      ],
    },
    {
      id: 'mod02-cap02',
      number: '02',
      title: 'Ingestão de Dados em Tempo Real',
      subtitle: 'Push vs. Pull, Webhooks, Event Collectors, buffering e padrões de ingestão contínua.',
      definition: [
        'A ingestão de dados em tempo real é o processo contínuo de recolha, validação inicial, enriquecimento leve e encaminhamento de eventos gerados por aplicações, dispositivos IoT ou logs de infraestrutura com latência de milissegundos a poucos segundos.',
      ],
      theory: [
        'Os mecanismos de ingestão dividem-se em modelos Push (o produtor envia ativamente pedidos HTTP/gRPC ou escreve num broker) e modelos Pull (o sistema de ingestão consulta periodicamente uma fila, endpoint ou log de alterações).',
        'Numa ingestão de alto débito, nunca se deve acoplar diretamente os produtores à base de dados analítica final: é essencial interpor um buffer durável e particionado (Message Broker / Event Log) capaz de absorver picos súbitos de tráfego (bursts) sem perda de eventos.',
      ],
      technicalDetails: [
        {
          id: 'mod02-cap02-sub01',
          title: 'Ingestion Gateways e Micro-Batching de Escrita',
          content: [
            'Em aplicações web ou móveis, os clientes enviam eventos JSON via HTTPS para um Ingestion Gateway (stateless), que valida estrutura/autenticação e produz imediatamente para Apache Kafka ou Kinesis.',
            'No extremo oposto (Sink), gravar ficheiros Parquet individuais por cada evento destruiria o desempenho do Object Storage (Small Files Problem). Os consumidores agregam eventos em memória ou janelas curtas (ex.: 60 segundos ou 128 MB) antes de efetuar commit de um novo ficheiro no Data Lake.',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura de ingestão em tempo real com Ingestion Gateway atrás de Load Balancer, validação de schema, buffering no Event Log e escrita em micro-lotes otimizados para o Lakehouse.',
        ],
        components: [
          {
            name: 'Ingestion Gateway / Edge Collector',
            role: 'Receção HTTP/gRPC, terminação TLS e rate limiting por cliente.',
            details: 'Responde `202 Accepted` assim que o broker confirma receção do evento.',
          },
          {
            name: 'Distributed Event Buffer (Kafka / Pulsar / Kinesis)',
            role: 'Desacoplamento de picos de tráfego e distribuição por consumidores.',
            details: 'Garante durabilidade em disco replicado.',
          },
          {
            name: 'Stream Sink / Lakehouse Writer',
            role: 'Agrupamento eficiente em ficheiros colunares ou inserção em bases OLAP em tempo real.',
            details: 'Escreve em ClickHouse, Apache Pinot, Druid ou tabelas Iceberg/Delta.',
          },
        ],
      },
      usageExamples: [
        'Recolha contínua de telemetria de aplicações móveis (crash logs, navegação, latência de API).',
        'Ingestão de leituras de sensores industriais via MQTT -> Kafka -> TimescaleDB/ClickHouse.',
      ],
      codeExamples: [
        {
          title: 'Configuração de Vector/FluentBit para Encaminhamento Contínuo de Logs para Kafka',
          language: 'yaml',
          explanation:
            'Pipeline leve de recolha e buffering de logs JSON estruturados em tempo real com compressão Zstandard.',
          code: `sources:
  app_logs:
    type: file
    include:
      - /var/log/services/*.json

transforms:
  parse_json:
    type: remap
    inputs: ["app_logs"]
    source: |
      . = parse_json!(.message)
      .ingested_at = now()

sinks:
  kafka_events:
    type: kafka
    inputs: ["parse_json"]
    bootstrap_servers: "kafka-01.internal:9092,kafka-02.internal:9092"
    topic: "telemetry.app.logs.v1"
    compression: "zstd"
    encoding:
      codec: json`,
        },
      ],
      advantages: [
        'Disponibilidade imediata de sinais operacionais para alertas e deteção de incidentes.',
        'Absorção de picos de carga sem degradar repositórios analíticos.',
      ],
      limitations: [
        'Infraestrutura continuamente ativa (custo base fixo superior a cargas noturnas).',
        'Maior risco de geração de ficheiros demasiado pequenos no Data Lake sem compactação contínua.',
      ],
      bestPractices: [
        'Retornar resposta assíncrona (`202 Accepted`) após persistência no broker sem esperar pelo processamento downstream.',
        'Utilizar Dead Letter Queues (DLQ) para mensagens malformadas em vez de bloquear a partição.',
      ],
      enterpriseUseCases: [
        'Sistemas de monitorização de cibersegurança (SIEM) que correlacionam eventos de firewall e autenticação em tempo real.',
      ],
      relatedTechnologies: [
        { name: 'Apache Kafka / Redpanda', relationship: 'Buffers de alta performance para ingestão.' },
        { name: 'ClickHouse / Apache Pinot', relationship: 'Motores OLAP otimizados para ingestão streaming e queries sub-segundo.' },
      ],
      summary: [
        'A ingestão em tempo real exige um buffer durável particionado entre produtores e destinos analíticos.',
        'Agrupar eventos antes de escrever em object storage previne o problema dos ficheiros pequenos.',
      ],
    },
    {
      id: 'mod02-cap03',
      number: '03',
      title: 'Orquestração de Pipelines de Dados',
      subtitle: 'DAGs, dependências, idempotência, backfills, Airflow, Dagster e gestão de recursos.',
      definition: [
        'Orquestração de dados é a coordenação automatizada do agendamento, ordem de execução, dependências, retentativas, passagem de parâmetros e monitorização de tarefas heterogéneas que compõem um pipeline de dados.',
      ],
      theory: [
        'Os pipelines orquestrados são modelados como Grafos Acíclicos Direcionados (DAGs — Directed Acyclic Graphs): cada nó representa uma tarefa (extração, job Spark, modelo dbt, validação) e cada aresta representa uma dependência estrita, sendo proibidos ciclos para garantir terminação.',
        'O conceito mais crítico na engenharia de orquestração é a Idempotência: executar uma tarefa $N$ vezes para o mesmo intervalo lógico (`logical_date` / `data_interval_start`) deve produzir exatamente o mesmo estado final no destino, sem duplicar registos.',
      ],
      technicalDetails: [
        {
          id: 'mod02-cap03-sub01',
          title: 'Orquestração Baseada em Tarefas vs. Data-Aware (Assets)',
          content: [
            'Orquestradores clássicos como Apache Airflow nasceram orientados a tarefas ("executa script A às 02:00, depois script B").',
            'Abordagens mais recentes (Dagster Software-Defined Assets ou Airflow Datasets) modelam explicitamente os ativos de dados produzidos ("a tabela Gold depende da Silver atualizada"), disparando execuções orientadas a dados (event/dataset-driven scheduling) e facilitando lineage nativo.',
          ],
        },
        {
          id: 'mod02-cap03-sub02',
          title: 'Idempotência e Backfills Determinísticos',
          content: [
            'Para garantir idempotência, nunca se deve usar `INSERT INTO` cego nem funções não determinísticas como `NOW()` para filtrar origens durante reprocessamentos. Deve-se filtrar pelo intervalo lógico injetado pelo orquestrador (`{{ ds }}`) e aplicar `INSERT OVERWRITE` na partição alvo ou `MERGE` idempotente.',
          ],
        },
      ],
      architecture: {
        description: [
          'Um orquestrador moderno separa o Scheduler (avalia triggers e dependências), a Metadata Database (estado dos DAGs), o Executor/Workers (execução isolada em Kubernetes pods ou containers) e a UI Web.',
        ],
        components: [
          {
            name: 'Scheduler',
            role: 'Monitoriza intervalos temporais, Datasets e estado das tarefas na BD de metadados.',
            details: 'Enfileira tarefas elegíveis para execução.',
          },
          {
            name: 'Executor / KubernetesPodOperator',
            role: 'Executa cada tarefa em ambiente isolado com dependências próprias.',
            details: 'Evita conflitos de bibliotecas Python entre pipelines no mesmo worker.',
          },
          {
            name: 'Metadata DB (PostgreSQL)',
            role: 'Regista histórico de execuções, logs de auditoria, pools e ligações.',
            details: 'Garante recuperação após reinício do scheduler.',
          },
        ],
      },
      usageExamples: [
        'Orquestração diária que aguarda ficheiros de parceiros externos (Sensor), corre validação, lança job Spark em EMR/Kubernetes, executa modelos dbt e atualiza extratos de BI.',
      ],
      codeExamples: [
        {
          title: 'DAG Idempotente em Apache Airflow (TaskFlow API)',
          language: 'python',
          explanation:
            'Utiliza a TaskFlow API moderna do Airflow com passagem explícita da data lógica (`logical_date`) para garantir reprocessamentos (backfills) determinísticos e retries configurados.',
          code: `from datetime import datetime, timedelta
from airflow.decorators import dag, task

@dag(
    dag_id="orders_daily_lakehouse_pipeline",
    start_date=datetime(2026, 1, 1),
    schedule="0 2 * * *",
    catchup=False,
    max_active_runs=1,
    default_args={
        "retries": 3,
        "retry_delay": timedelta(minutes=5),
        "retry_exponential_backoff": True,
    },
    tags=["finance", "lakehouse"],
)
def orders_pipeline():
    @task
    def extract_partition(data_interval_start=None) -> str:
        partition_date = data_interval_start.strftime("%Y-%m-%d")
        # Extração determinística restrita ao intervalo lógico
        return f"s3://lake-bronze/orders/dt={partition_date}/"

    @task
    def transform_to_silver(bronze_path: str) -> str:
        # Executa job idempotente (INSERT OVERWRITE por partição)
        return bronze_path.replace("lake-bronze", "lake-silver")

    @task
    def validate_data_quality(silver_path: str) -> None:
        if not silver_path:
            raise ValueError("Caminho inválido")

    raw_uri = extract_partition()
    silver_uri = transform_to_silver(raw_uri)
    validate_data_quality(silver_uri)

orders_pipeline()`,
        },
      ],
      advantages: [
        'Visibilidade centralizada de dependências, SLAs e histórico de falhas de toda a plataforma de dados.',
        'Capacidade de executar backfills automáticos de meses históricos com um único comando.',
      ],
      limitations: [
        'Orquestradores baseados em cron não são adequados para pipelines de latência sub-segundo.',
        'O acoplamento de lógica pesada de processamento dentro do próprio orquestrador (em vez de delegar para Spark/SQL/Kubernetes) degrada o scheduler.',
      ],
      bestPractices: [
        'Usar o orquestrador apenas para coordenar e nunca para processar grandes volumes de dados em memória nos workers do Airflow.',
        'Garantir idempotência absoluta usando intervalos lógicos e sobrescrita por partição.',
        'Separar ambientes de execução de tarefas via contentores (Docker/KubernetesPodOperator).',
      ],
      enterpriseUseCases: [
        'Fecho financeiro diário multi-país com dependências encadeadas entre fusos horários distintos.',
      ],
      relatedTechnologies: [
        { name: 'Apache Airflow / Dagster / Prefect', relationship: 'Principais orquestradores de pipelines de dados.' },
        { name: 'Kubernetes', relationship: 'Substrato ideal para executar tarefas isoladas dinamicamente.' },
      ],
      summary: [
        'DAGs modelam dependências acíclicas e determinísticas entre etapas do pipeline.',
        'Idempotência garante que re-execuções e backfills nunca corrompem nem duplicam dados.',
        'O orquestrador coordena; a computação pesada deve ser delegada a motores externos.',
      ],
    },
    {
      id: 'mod02-cap04',
      number: '04',
      title: 'CDC (Change Data Capture)',
      subtitle: 'CDC baseado em logs de transações vs. polling, captura de DELETEs e impacto zero na origem.',
      definition: [
        'Change Data Capture (CDC) é um conjunto de padrões e tecnologias para identificar, capturar e propagar continuamente todas as alterações incrementais (INSERT, UPDATE, DELETE) ocorridas numa base de dados transacional de origem para sistemas analíticos ou microsserviços downstream.',
      ],
      theory: [
        'Abordagens ingénuas baseadas em polling SQL (`SELECT * FROM tabela WHERE updated_at > last_ts`) apresentam falhas críticas: não capturam eliminações físicas (`DELETE`), perdem atualizações intermédias ocorridas entre execuções, dependem de colunas `updated_at` fiáveis e impõem carga adicional de leitura na base transacional.',
        'O padrão industrial é o Log-Based CDC: um leitor dedicado lê diretamente o log de transações interno do SGBD (Write-Ahead Log no PostgreSQL, Binary Log no MySQL, Redo Log no Oracle). Como este log já é gravado sequencialmente pelo motor para durabilidade ACID, o impacto na base de dados de produção é mínimo.',
      ],
      technicalDetails: [
        {
          id: 'mod02-cap04-sub01',
          title: 'Snapshot Inicial + Streaming Contínuo',
          content: [
            'Ao iniciar pela primeira vez, ferramentas como o Debezium executam um snapshot consistente da tabela inteira (guardando a posição exata do LSN/binlog), emitem eventos de leitura inicial e transitam perfeitamente para a leitura contínua de eventos do log transacional sem perder nem duplicar linhas.',
            'As eliminações são representadas por eventos específicos com campo `op: "d"` e `after: null` (além de opcionalmente emitirem um tombstone record em Kafka para compactação de tópicos).',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo completo Log-Based CDC desde a base de dados OLTP até ao tópico Kafka e posterior materialização no Lakehouse/Data Warehouse.',
        ],
        diagramId: 'cdc-debezium-pipeline',
        components: [
          {
            name: 'Transaction Log (WAL / Binlog)',
            role: 'Registo sequencial imutável de todas as alterações confirmadas (committed).',
            details: 'Não inclui transações que sofreram rollback.',
          },
          {
            name: 'Conector CDC (Debezium / Kafka Connect)',
            role: 'Atua como réplica de leitura lógica, convertendo registos binários em eventos estruturados (Avro/JSON).',
            details: 'Persiste o offset atual do log no Kafka Connect para retoma exata após reinício.',
          },
          {
            name: 'Sink / Lakehouse Merge',
            role: 'Aplica alterações (`I`/`U`/`D`) nas tabelas analíticas ou mantém histórico SCD Tipo 2.',
            details: 'Usa instruções `MERGE INTO` periódicas ordenadas pelo LSN/timestamp de origem.',
          },
        ],
      },
      usageExamples: [
        'Replicação em tempo real de tabelas de encomendas e inventário de PostgreSQL para Elasticsearch (pesquisa) e Iceberg (analytics).',
        'Implementação do Transactional Outbox Pattern sem código de polling customizado.',
      ],
      codeExamples: [
        {
          title: 'Estrutura de Payload de Evento CDC Debezium (UPDATE)',
          language: 'json',
          explanation:
            'Mostra o envelope padrão Debezium contendo o estado anterior (`before`), o novo estado (`after`), metadados de origem (LSN, transação, tabela) e código de operação (`u`).',
          code: `{
  "before": {
    "order_id": 1042,
    "status": "PENDING",
    "amount": 150.00
  },
  "after": {
    "order_id": 1042,
    "status": "PAID",
    "amount": 150.00
  },
  "source": {
    "version": "2.6.1.Final",
    "connector": "postgresql",
    "name": "erp_prod",
    "ts_ms": 1765445100000,
    "db": "orders_db",
    "schema": "public",
    "table": "orders",
    "lsn": 48291044
  },
  "op": "u",
  "ts_ms": 1765445100120
}`,
        },
      ],
      advantages: [
        'Captura integral de INSERT, UPDATE e DELETE com latência de sub-segundo.',
        'Preserva o estado `before` e `after` para auditoria precisa.',
        'Overhead mínimo na base de dados transacional em comparação com queries SQL periódicas.',
      ],
      limitations: [
        'Exige configuração específica de retenção de logs na origem (cuidado com crescimento do WAL se o conector parar por dias — replication slot bloat).',
        'Operações DDL em massa (ex.: `ALTER TABLE`, `TRUNCATE`) requerem coordenação cuidadosa.',
      ],
      bestPractices: [
        'Monitorizar continuamente o atraso do replication slot no PostgreSQL para evitar enchimento do disco da base de produção.',
        'Configurar `heartbeat.interval.ms` no Debezium para avançar offsets mesmo em tabelas com baixo tráfego.',
      ],
      enterpriseUseCases: [
        'Sincronização contínua de sistemas Core legados para plataformas analíticas cloud em processos de modernização gradual (Strangler Fig Pattern).',
      ],
      relatedTechnologies: [
        { name: 'Debezium', relationship: 'Plataforma open-source líder de Log-Based CDC sobre Kafka Connect.' },
        { name: 'PostgreSQL Logical Decoding / MySQL Binlog', relationship: 'Mecanismos nativos dos SGBDs que alimentam o CDC.' },
      ],
      summary: [
        'Log-based CDC lê diretamente o WAL/Binlog, capturando inserções, atualizações e eliminações com impacto mínimo na produção.',
        'É essencial monitorizar replication slots para evitar retenção infinita de logs na origem.',
      ],
    },
    {
      id: 'mod02-cap05',
      number: '05',
      title: 'Processamento de Streams',
      subtitle: 'Operadores stateless vs. stateful, joins entre streams, checkpoiting distribuído e state stores.',
      definition: [
        'O processamento de streams consiste na execução contínua de transformações, filtragens, enriquecimentos, junções e agregações sobre fluxos de eventos em movimento, mantendo estado intermédio consistente mesmo perante falhas de processos.',
      ],
      theory: [
        'Operações stateless (map, filter, projeção de campos) avaliam cada evento isoladamente sem memória do passado. Operações stateful (contagens por janela, deduplicação, joins stream-stream ou stream-table, deteção de padrões CEP) exigem persistência local rápida do estado acumulado.',
        'Para não perder o estado acumulado quando um nó falha, motores modernos utilizam state stores locais em disco/memória (como RocksDB) com snapshots incrementais periódicos (checkpoints, ex.: algoritmo Chandy-Lamport) enviados para armazenamento durável (S3/HDFS) ou tópicos changelog no Kafka.',
      ],
      technicalDetails: [
        {
          id: 'mod02-cap05-sub01',
          title: 'Stream-Table Joins vs. Stream-Stream Joins',
          content: [
            'Um join Stream-Table enriquece cada evento que chega com o estado atual de uma tabela de referência mantida em memória/state store (ex.: enriquecer evento de venda com categoria atual do produto).',
            'Um join Stream-Stream correlaciona eventos de dois fluxos distintos dentro de uma janela temporal explícita (ex.: ligar `ImpressionEvent` a `ClickEvent` ocorrido até 15 minutos depois), mantendo ambos os lados em buffer até expirar a janela.',
          ],
        },
      ],
      architecture: {
        description: [
          'Cada tarefa paralela do motor de stream processa um subconjunto de partições, mantém um RocksDB State Store local e envia barreiras de checkpoint assíncronas para garantir consistência global sem parar o fluxo.',
        ],
        components: [
          {
            name: 'Stateful Operators & RocksDB',
            role: 'Armazenamento chave-valor embebido de alta performance para estado maior que a RAM.',
            details: 'Suporta incremental checkpoints sem bloquear leituras.',
          },
          {
            name: 'Checkpoint Coordinator',
            role: 'Injeta barreiras no fluxo para capturar um corte consistente (consistent snapshot) de operadores e offsets.',
            details: 'Base para garantias Exactly-Once ponta-a-ponta.',
          },
        ],
      },
      usageExamples: [
        'Cálculo contínuo de médias móveis, deteção de sessões de utilizador e correlação de cliques com compras.',
      ],
      codeExamples: [
        {
          title: 'Join Stream-Stream com Restrição Temporal em Spark Structured Streaming',
          language: 'python',
          explanation:
            'Correlaciona impressões de anúncios com cliques subsequentes dentro de uma janela de 10 minutos, limitando o estado retido em memória através de watermarks em ambos os streams.',
          code: `impressions_wm = impressions.withWatermark("imp_time", "5 minutes")
clicks_wm = clicks.withWatermark("click_time", "5 minutes")

attributed_clicks = impressions_wm.join(
    clicks_wm,
    expr("""
        impressions_wm.ad_id = clicks_wm.ad_id AND
        click_time >= imp_time AND
        click_time <= imp_time + interval 10 minutes
    """),
    joinType="inner"
)`,
        },
      ],
      advantages: [
        'Respostas e agregações atualizadas em tempo real sem necessidade de varrer tabelas históricas completas.',
      ],
      limitations: [
        'Estado ilimitado sem TTL (Time-To-Live) ou watermarks provoca crescimento infinito de disco/memória até falhar por OOM.',
      ],
      bestPractices: [
        'Definir sempre TTL de estado (State TTL) ou watermarks explícitas em joins e deduplicações.',
        'Alinhar a chave de particionamento (`keyBy`) do stream com a chave de agregação para evitar shuffling excessivo.',
      ],
      enterpriseUseCases: [
        'Motores de deteção de fraude em pagamentos e sistemas de recomendação em tempo real.',
      ],
      relatedTechnologies: [
        { name: 'RocksDB', relationship: 'Engine LSM-Tree embebido usado como backend de estado no Flink e Kafka Streams.' },
        { name: 'Apache Flink', relationship: 'Referência em processamento stateful com checkpoints distribuídos.' },
      ],
      summary: [
        'Processamento stateful requer state stores locais (RocksDB) combinados com checkpoints duráveis.',
        'Watermarks e State TTL são indispensáveis para impedir crescimento ilimitado de estado.',
      ],
    },
    {
      id: 'mod02-cap06',
      number: '06',
      title: 'Gestão de Schemas e Serialização de Dados',
      subtitle: 'JSON vs. Avro vs. Protobuf vs. Parquet; Schema Registry e regras de compatibilidade.',
      definition: [
        'A serialização converte estruturas de dados em memória num formato binário ou textual compacto para transmissão em rede ou persistência em disco. A gestão de schemas governa formalmente a estrutura dos registos e a sua evolução segura ao longo do tempo sem quebrar produtores nem consumidores.',
      ],
      theory: [
        'Formatos baseados em texto como JSON repetem os nomes de todas as chaves em cada mensagem, gerando elevado overhead de largura de banda, CPU de parsing e ausência de contratos rígidos de tipos.',
        'Formatos binários baseados em schema — como Apache Avro (orientado a linhas, ideal para streaming) e Protocol Buffers / Protobuf (compacto, forte tipagem por tags numéricas, ideal para RPC/gRPC e streaming) — separam a definição do schema do payload binário, reduzindo o tamanho em 60% a 80% e acelerando a desserialização.',
      ],
      technicalDetails: [
        {
          id: 'mod02-cap06-sub01',
          title: 'Regras de Compatibilidade no Schema Registry',
          content: [
            'Backward Compatibility: novos consumidores conseguem ler dados escritos com schemas antigos (ex.: adicionar um campo opcional com valor por omissão ou apagar um campo). É obrigatório atualizar primeiro os consumidores.',
            'Forward Compatibility: consumidores antigos conseguem ler dados escritos por novos produtores (ex.: adicionar campos ignoráveis ou remover campos opcionais). Exige atualizar primeiro os produtores.',
            'Full Compatibility: garante simultaneamente compatibilidade Backward e Forward — o padrão mais seguro em ambientes com centenas de equipas independentes.',
          ],
        },
        {
          id: 'mod02-cap06-sub02',
          title: 'Row-Oriented (Avro) vs. Columnar (Parquet / ORC)',
          content: [
            'Avro armazena cada registo completo sequencialmente (row-based), tornando-o perfeito para escrita contínua evento-a-evento no Kafka. Apache Parquet armazena valores da mesma coluna contiguamente (columnar), permitindo compressão por dicionário/RLE e leitura ultrarrápida em queries analíticas que apenas selecionam algumas colunas de centenas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Num fluxo com Schema Registry, o produtor envia apenas um identificador numérico de 4 bytes (Schema ID) no cabeçalho da mensagem binária seguido do payload compacto; o consumidor consulta e faz cache do schema correspondente a partir do Registry.',
        ],
        components: [
          {
            name: 'Schema Registry',
            role: 'Repositório central versionado de schemas Avro, Protobuf e JSON Schema.',
            details: 'Rejeita no CI/CD ou em tempo de registo qualquer alteração que viole a política de compatibilidade.',
          },
          {
            name: 'Serializers / Deserializers (SerDes)',
            role: 'Bibliotecas no produtor/consumidor que validam e codificam payloads.',
            details: 'Prefixam a mensagem com Magic Byte + Schema ID (5 bytes no protocolo Confluent).',
          },
        ],
      },
      usageExamples: [
        'Uso de Avro/Protobuf na ingestão Kafka e conversão automática para Parquet/Iceberg no Lakehouse.',
      ],
      codeExamples: [
        {
          title: 'Contrato Protobuf v3 com Evolução Segura por Tags Numéricas',
          language: 'text',
          explanation:
            'Em Protocol Buffers, os campos são identificados pelo número de tag (`= 1`, `= 2`) e nunca pelo nome; nunca se deve reutilizar o número de um campo removido (usar `reserved`).',
          code: `syntax = "proto3";
package telemetry.v1;

message DeviceReading {
  string device_id = 1;
  int64 timestamp_utc_ms = 2;
  double cpu_utilization = 3;
  // Campo removido anteriormente: nunca reutilizar a tag 4
  reserved 4;
  optional string firmware_version = 5; // Adicionado de forma compatível
}`,
        },
      ],
      comparisonTable: {
        title: 'Comparação de Formatos de Dados',
        headers: ['Formato', 'Orientação', 'Schema Explícito', 'Uso Principal'],
        rows: [
          ['JSON', 'Texto (Row)', 'Opcional (JSON Schema)', 'APIs web, logs legíveis, prototipagem'],
          ['Apache Avro', 'Binário (Row)', 'Obrigatório (JSON definition)', 'Mensageria Kafka, ingestão streaming, CDC'],
          ['Protobuf', 'Binário (Row)', 'Obrigatório (.proto)', 'gRPC, microsserviços, IoT, eventos tipados'],
          ['Apache Parquet', 'Binário (Columnar)', 'Embutido no rodapé', 'Data Lakes, Data Warehouses, Spark/Trino'],
        ],
      },
      advantages: [
        'Redução drástica de armazenamento, tráfego de rede e CPU de parsing.',
        'Prevenção proativa de quebras de contratos entre equipas produtoras e consumidoras.',
      ],
      limitations: [
        'Payloads binários não são diretamente legíveis por humanos sem ferramentas de inspeção integradas com o Schema Registry.',
      ],
      bestPractices: [
        'Impor política `FULL` ou `BACKWARD_TRANSITIVE` em tópicos corporativos críticos.',
        'Nunca alterar o tipo de dados de um campo existente nem reutilizar tags numéricas removidas.',
      ],
      enterpriseUseCases: [
        'Plataformas de eventos com dezenas de microsserviços Java, Go e Python partilhando contratos fortemente tipados.',
      ],
      relatedTechnologies: [
        { name: 'Confluent Schema Registry / Apicurio', relationship: 'Servidores de governança de contratos em tempo de execução.' },
        { name: 'Apache Parquet', relationship: 'Formato colunar destino após ingestão via Avro/Protobuf.' },
      ],
      summary: [
        'Avro e Protobuf oferecem serialização binária compacta e evolução controlada de contratos.',
        'O Schema Registry impede que produtores publiquem alterações incompatíveis.',
        'Parquet otimiza leitura analítica colunar no armazenamento de longo prazo.',
      ],
    },
    {
      id: 'mod02-cap07',
      number: '07',
      title: 'Qualidade e Validação de Dados',
      subtitle: 'Dimensões da qualidade de dados, validação sintática vs. semântica, quarentena e Data Contracts.',
      definition: [
        'Qualidade de Dados mede o grau de adequação de um conjunto de dados para servir fiavelmente o propósito operacional, analítico ou regulatório a que se destina. A validação automatizada garante que anomalias são detetadas e isoladas no momento da ingestão ou transformação.',
      ],
      theory: [
        'A qualidade técnica avalia seis dimensões clássicas: Completude (ausência de nulos indevidos), Unicidade (ausência de duplicados), Validade (conformidade com formatos e domínios permitidos), Consistência (coerência entre sistemas/tabelas relacionadas), Precisão (aderência à realidade física/negócio) e Pontualidade (disponibilidade dentro da janela esperada).',
      ],
      technicalDetails: [
        {
          id: 'mod02-cap07-sub01',
          title: 'Padrão Quarentena (Quarantine / Bad Records) vs. Fail-Fast',
          content: [
            'Perante um registo inválido num lote de 10 milhões de linhas, parar todo o pipeline (Fail-Fast) bloqueia o negócio por causa de um erro isolado, enquanto ignorar silenciosamente corrompe os totais. O padrão recomendado é encaminhar registos inválidos para uma tabela/tópico de quarentena com o motivo da rejeição, permitindo que os dados válidos avancem e que os registos em erro sejam corrigidos e reprocessados (salvo se a taxa de erro ultrapassar um limiar crítico, ex.: > 5%, caso em que o circuito abre).',
          ],
        },
      ],
      architecture: {
        description: [
          'As validações aplicam-se em múltiplas portas: validação estrutural no produtor/Schema Registry, validação sintática/negócio na transição Bronze->Silver (com quarentena) e asserções agregadas antes da promoção à camada Gold.',
        ],
        components: [
          {
            name: 'Motor de Asserções Declarativas',
            role: 'Executa regras de unicidade, intervalos numéricos, regex e integridade referencial.',
            details: 'Ferramentas como Great Expectations, Soda Core, Pandera ou dbt tests.',
          },
          {
            name: 'Quarantine Store / DLQ',
            role: 'Armazena registos rejeitados juntamente com timestamp, regra violada e payload original.',
            details: 'Facilita diagnóstico e reingestão após correção.',
          },
        ],
      },
      usageExamples: [
        'Garantir que todas as transações financeiras têm código ISO de moeda válido, montante positivo para vendas e cliente existente antes de calcular comissões.',
      ],
      codeExamples: [
        {
          title: 'Validação de Schema e Regras de Negócio em Python com Pandera',
          language: 'python',
          explanation:
            'Define um contrato declarativo sobre um DataFrame que valida tipos, não-nulidade, domínios permitidos e consistência entre colunas.',
          code: `import pandera as pa
from pandera.typing import Series

class OrderSchema(pa.DataFrameModel):
    order_id: Series[int] = pa.Field(gt=0, unique=True)
    customer_id: Series[int] = pa.Field(gt=0, nullable=False)
    currency: Series[str] = pa.Field(isin=["EUR", "USD", "GBP"])
    gross_amount: Series[float] = pa.Field(ge=0.0)
    discount_amount: Series[float] = pa.Field(ge=0.0)

    @pa.dataframe_check
    def discount_cannot_exceed_gross(cls, df):
        return df["discount_amount"] <= df["gross_amount"]`,
        },
      ],
      advantages: [
        'Previne propagação silenciosa de erros ("Garbage In, Garbage Out") até modelos de ML e relatórios de gestão.',
      ],
      limitations: [
        'Regras de validação demasiado rígidas sem mecanismo de quarentena aumentam fragilidade operacional.',
      ],
      bestPractices: [
        'Distinguir severidade: alertas (`WARN`) para desvios estatísticos leves e bloqueio/quarentena (`ERROR`) para violações de integridade ou chaves primárias duplicadas.',
      ],
      enterpriseUseCases: [
        'Reporting regulatório bancário e reconciliação diária de pagamentos entre gateways e contabilidade.',
      ],
      relatedTechnologies: [
        { name: 'Great Expectations / Soda / Pandera', relationship: 'Frameworks de validação declarativa para Python e SQL.' },
      ],
      summary: [
        'A qualidade mede completude, unicidade, validade, consistência, precisão e pontualidade.',
        'Combinar limiares de circuito aberto com tabelas de quarentena equilibra rigor e resiliência.',
      ],
    },
    {
      id: 'mod02-cap08',
      number: '08',
      title: 'Estratégias de Particionamento',
      subtitle: 'Partition Pruning, escolha de granularidade, Bucketing, Clustering e Z-Ordering.',
      definition: [
        'Particionamento é a divisão física ou lógica de uma grande tabela ou fluxo de dados em subconjuntos independentes baseados num ou mais atributos (chaves de partição), permitindo que os motores de consulta leiam apenas os subconjuntos relevantes (Partition Pruning) e que múltiplas tarefas escrevam em paralelo.',
      ],
      theory: [
        'Num Data Lake baseado em diretórios (Hive-style partitioning: `/dt=2026-12-10/`), uma má escolha da chave de partição destrói o desempenho. Particionar por colunas de cardinalidade demasiado alta (ex.: `user_id` ou `timestamp` ao segundo) cria milhões de ficheiros minúsculos (Small Files Problem), saturando o NameNode/Object Store listing.',
        'Particionar por colunas de cardinalidade demasiado baixa (ex.: `country` com 1 país dominante) cria partições desequilibradas (Data Skew). A regra prática em Data Lakes é dimensionar partições para conterem ficheiros entre 128 MB e 1 GB cada.',
      ],
      technicalDetails: [
        {
          id: 'mod02-cap08-sub01',
          title: 'Bucketing, Clustering e Z-Ordering',
          content: [
            'Quando é necessário filtrar frequentemente por uma coluna de alta cardinalidade (como `customer_id`), utiliza-se Bucketing (hash fixo em $K$ buckets dentro de cada partição temporal) ou Multi-Dimensional Clustering / Z-Ordering (Delta Lake / Iceberg / Snowflake).',
            'O Z-Ordering mapeia múltiplas colunas para uma única curva espacial de preenchimento (Z-order curve), co-localizando registos semelhantes nos mesmos ficheiros Parquet e maximizando o Data Skipping via estatísticas min/max sem explodir o número de diretórios.',
          ],
        },
      ],
      architecture: {
        description: [
          'Organização física hierárquica de diretórios e ficheiros otimizada para Partition Pruning no nível de metadados e Min/Max Data Skipping dentro dos ficheiros Parquet.',
        ],
        components: [
          {
            name: 'Partition Pruning',
            role: 'Eliminação completa de diretórios ou manifestos irrelevantes antes da leitura de dados.',
            details: 'Reduz I/O em ordens de grandeza quando queries filtram pela partition key.',
          },
          {
            name: 'Z-Ordering / Liquid Clustering',
            role: 'Organização espacial de múltiplos atributos dentro dos ficheiros colunares.',
            details: 'Acelera filtros simultâneos em colunas de alta cardinalidade.',
          },
        ],
      },
      usageExamples: [
        'Particionamento por data (`days(created_at)`) combinado com clustering/Z-Order por `tenant_id` e `event_type` numa plataforma SaaS multi-tenant.',
      ],
      codeExamples: [
        {
          title: 'Otimização de Layout Físico com Z-Order em Delta Lake (Spark SQL)',
          language: 'sql',
          explanation:
            'Compacta ficheiros pequenos numa tabela particionada por data e ordena espacialmente os dados por `customer_id` e `product_id` para acelerar filtros seletivos.',
          code: `OPTIMIZE analytics_db.fact_clickstream
WHERE event_date >= '2026-12-01'
ZORDER BY (customer_id, product_id);`,
        },
      ],
      advantages: [
        'Redução massiva de dados lidos (I/O) e custos em motores pay-per-TB scanned (BigQuery, Athena).',
        'Facilita retenção e eliminação rápida de dados expirados (DROP PARTITION em milissegundos).',
      ],
      limitations: [
        'Sobre-particionamento degrada severamente tanto a escrita como o planeamento de queries.',
      ],
      bestPractices: [
        'Particionar preferencialmente por granularidade temporal compatível com o volume diário (mês para volumes pequenos/médios, dia para volumes elevados, hora apenas em escalas massivas).',
        'Usar Hidden Partitioning (Iceberg) ou Liquid Clustering sempre que suportado para evitar acoplar o SQL dos utilizadores à estrutura física.',
      ],
      enterpriseUseCases: [
        'Redução de 90% nos custos mensais de AWS Athena/BigQuery através da reestruturação de particionamento e compactação de ficheiros.',
      ],
      relatedTechnologies: [
        { name: 'Apache Iceberg Hidden Partitioning', relationship: 'Permite evoluir a estratégia de particionamento sem reescrever dados antigos.' },
        { name: 'Apache Parquet', relationship: 'Armazena estatísticas min/max por Row Group essenciais para Data Skipping.' },
      ],
      summary: [
        'O particionamento ideal equilibra seletividade de queries com tamanho saudável de ficheiros (128 MB–1 GB).',
        'Z-Ordering e Clustering resolvem filtros eficientes em colunas de alta cardinalidade sem criar milhões de pastas.',
      ],
    },
    {
      id: 'mod02-cap09',
      number: '09',
      title: 'Gestão de Latência e Throughput',
      subtitle: 'Lei de Little, Backpressure, batching adaptativo, compressão e sintonia de paralelismo.',
      definition: [
        'Throughput (débito) é a quantidade de dados ou eventos processados por unidade de tempo (ex.: MB/s ou eventos/segundo). Latência é o tempo decorrido entre a criação/entrada de um evento e a sua disponibilização processada no destino.',
      ],
      theory: [
        'Latência e throughput encontram-se frequentemente em tensão direta. Agrupar 10.000 mensagens antes de escrever ou comprimir maximiza o throughput e reduz overhead de I/O, mas aumenta a latência individual da primeira mensagem do lote.',
        'Backpressure ocorre quando um operador downstream (ex.: escrita na base de dados) é mais lento do que o produtor upstream. Sem controlo de backpressure (pushback reativo ou buffers limitados), os processos esgotam a memória RAM e colapsam.',
      ],
      technicalDetails: [
        {
          id: 'mod02-cap09-sub01',
          title: 'Mecanismos de Controlo de Backpressure',
          content: [
            'Em arquiteturas pull-based como o Kafka, os consumidores controlam naturalmente o ritmo porque só pedem novos lotes (`poll()`) quando terminam o lote anterior — o excesso acumula-se de forma segura em disco nos brokers (consumer lag).',
            'Em pipelines em memória (Reactive Streams, Akka, Flink), os buffers TCP e canais limitados propagam contrapressão até à fonte (ex.: abrandando a leitura do socket da fonte).',
          ],
        },
        {
          id: 'mod02-cap09-sub02',
          title: 'Paralelismo e Compressão',
          content: [
            'O paralelismo efetivo de um pipeline streaming nunca excede o número de partições do tópico de origem (se houver 8 partições, 16 consumidores deixam 8 ociosos). A compressão em lote (`lz4` para latência mínima, `zstd` para rácio/CPU equilibrado) aumenta o throughput líquido quando o gargalo é rede ou disco.',
          ],
        },
      ],
      architecture: {
        description: [
          'Equilíbrio entre batching na origem (`linger.ms` / `batch.size`), paralelismo por partições e controlo de fluxo downstream.',
        ],
        components: [
          {
            name: 'Producer Batcher & Compressor',
            role: 'Agrupa eventos por partição durante alguns milissegundos antes do envio de rede.',
            details: 'Multiplica o throughput de rede sem penalizar perceptivelmente a latência.',
          },
          {
            name: 'Backpressure Buffer / Credit-Based Flow Control',
            role: 'Sinaliza produtores ou suspende leituras quando filas internas atingem capacidade.',
            details: 'Previne OutOfMemoryError em picos súbitos.',
          },
        ],
      },
      usageExamples: [
        'Ajuste de `linger.ms=10` e `compression.type=lz4` em produtores Kafka de alta carga para triplicar o throughput mantendo latência p99 abaixo de 25 ms.',
      ],
      codeExamples: [
        {
          title: 'Configuração de Produtor Kafka Otimizada para Alto Throughput vs. Baixa Latência',
          language: 'properties',
          explanation:
            'Parâmetros fundamentais que controlam o compromisso entre tamanho de lote, espera de agrupamento e memória de buffer no produtor.',
          code: `# Otimização equilibrada para alto throughput com baixa latência
acks=all
batch.size=65536
linger.ms=10
compression.type=lz4
buffer.memory=67108864
max.in.flight.requests.per.connection=5
enable.idempotence=true`,
        },
      ],
      advantages: [
        'Dimensionamento consciente evita desperdício de infraestrutura cloud e colapsos durante picos de carga.',
      ],
      limitations: [
        'Aumentar indefinidamente paralelismo sem otimizar contenção no destino (locks de BD) apenas desloca o gargalo.',
      ],
      bestPractices: [
        'Medir sempre latência por percentis (p50, p95, p99) e nunca apenas pela média.',
        'Garantir número de partições múltiplo do grau de paralelismo máximo planeado.',
      ],
      enterpriseUseCases: [
        'Plataformas de licitação programática (AdTech) e bolsas financeiras onde p99 de latência tem SLA contratual estrito.',
      ],
      relatedTechnologies: [
        { name: 'Apache Kafka / Flink', relationship: 'Implementam controlo de fluxo por créditos e backpressure baseado em pull.' },
      ],
      summary: [
        'Batching controlado aumenta throughput à custa de pequenos incrementos previsíveis de latência.',
        'Backpressure protege o pipeline contra exaustão de memória quando o destino desacelera.',
      ],
    },
    {
      id: 'mod02-cap10',
      number: '10',
      title: 'Estratégias de Retry e Tolerância a Falhas',
      subtitle: 'Erros transitórios vs. permanentes, Exponential Backoff + Jitter, Dead Letter Queues e Checkpointing.',
      definition: [
        'Um pipeline tolerante a falhas é projetado assumindo que redes caem, APIs retornam erros `503`, nós são preemptados e dados malformados chegam da origem — recuperando automaticamente sem intervenção manual nem perda ou duplicação de dados.',
      ],
      theory: [
        'É essencial classificar falhas em duas categorias: Erros Transitórios (timeouts de rede, rate limiting HTTP 429, bloqueio temporário de BD) que devem ser retentados com backoff exponencial; e Erros Permanentes / Poison Pills (payload JSON corrompido, erro de sintaxe SQL, violação de regra de negócio) onde retentar indefinidamente apenas bloqueia toda a fila (Head-of-Line Blocking).',
      ],
      technicalDetails: [
        {
          id: 'mod02-cap10-sub01',
          title: 'Dead Letter Queue (DLQ) e Reprocessamento',
          content: [
            'Quando uma mensagem falha após $N$ tentativas ou gera um erro permanente de desserialização, é encaminhada para um tópico ou tabela DLQ enriquecida com stack trace, timestamp, tópico original e partição.',
            'Isto desbloqueia o pipeline principal imediatamente e permite às equipas investigar a causa raiz e re-injetar as mensagens corrigidas posteriormente.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo de tratamento de erros com retry curto em memória, tópicos de retry escalonado (delayed retry) e encaminhamento terminal para Dead Letter Queue.',
        ],
        components: [
          {
            name: 'Classifier & Retry Handler',
            role: 'Distingue exceções recuperáveis de não-recuperáveis.',
            details: 'Aplica backoff exponencial + jitter apenas a erros transitórios.',
          },
          {
            name: 'Dead Letter Queue (DLQ)',
            role: 'Isolamento de Poison Pills para análise e replay.',
            details: 'Monitorizada por alertas para evitar acumulação silenciosa.',
          },
        ],
      },
      usageExamples: [
        'Pipeline de enriquecimento que chama API externa de geocodificação: retries em HTTP 429/503 e DLQ para moradas inválidas.',
      ],
      codeExamples: [
        {
          title: 'Configuração de DLQ e Tolerância a Erros em Kafka Connect',
          language: 'properties',
          explanation:
            'Configura um conector Sink para encaminhar registos malformados para um tópico DLQ com cabeçalhos de diagnóstico em vez de parar o worker.',
          code: `errors.tolerance=all
errors.log.enable=true
errors.log.include.messages=true
errors.deadletterqueue.topic.name=dlq.orders.sink
errors.deadletterqueue.topic.replication.factor=3
errors.deadletterqueue.context.headers.enable=true`,
        },
      ],
      advantages: [
        'Continuidade de serviço sem bloqueio por mensagens individuais corrompidas.',
        'Recuperação automática de falhas breves de infraestrutura sem acordar equipas de plantão.',
      ],
      limitations: [
        'Se a ordenação estrita por chave for obrigatória, enviar uma mensagem para a DLQ enquanto a mensagem seguinte da mesma chave é processada pode causar inversão de estado.',
      ],
      bestPractices: [
        'Nunca usar `errors.tolerance=all` sem configurar simultaneamente uma DLQ e alertas de volume na DLQ.',
        'Respeitar o cabeçalho `Retry-After` em respostas HTTP 429/503 de APIs externas.',
      ],
      enterpriseUseCases: [
        'Sistemas de integração ERP/CRM onde falhas ocasionais de validação num registo não podem atrasar milhares de encomendas válidas.',
      ],
      relatedTechnologies: [
        { name: 'Kafka Connect / RabbitMQ DLX', relationship: 'Suportam Dead Lettering nativo por configuração.' },
      ],
      summary: [
        'Separar erros transitórios (retry com backoff + jitter) de erros permanentes (DLQ imediata).',
        'Monitorizar a DLQ é tão importante quanto configurá-la.',
      ],
    },
    {
      id: 'mod02-cap11',
      number: '11',
      title: 'Automatização de Pipelines (DataOps)',
      subtitle: 'Versionamento de transformações, CI/CD para dados, ambientes efémeros e testes automatizados.',
      definition: [
        'DataOps aplica os princípios ágeis de DevOps e Lean Manufacturing à engenharia de dados: todo o código de pipelines, esquemas SQL, infraestruturas de orquestração e contratos de qualidade são versionados em Git, testados automaticamente em ambientes isolados e promovidos para produção via pipelines CI/CD.',
      ],
      theory: [
        'Alterar modelos SQL diretamente na consola web de produção do Data Warehouse é equivalente a editar código em produção sem controlo de versões. A automatização DataOps introduz linting SQL (SQLFluff), testes unitários de lógica de transformação sobre fixtures em memória, execução em esquemas efémeros por Pull Request (Slim CI) e rollback determinístico.',
      ],
      technicalDetails: [
        {
          id: 'mod02-cap11-sub01',
          title: 'Zero-Copy Cloning e Slim CI para Dados',
          content: [
            'Plataformas modernas (Snowflake Zero-Copy Cloning, Iceberg Branching / Nessie) permitem criar um clone instantâneo do catálogo de produção por cada Pull Request sem duplicar fisicamente terabytes de ficheiros. O pipeline de CI executa apenas os modelos alterados e os seus dependentes diretos (Slim CI), validando testes de esquema e qualidade antes do merge.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo completo Git -> Linting & Unit Tests -> Deploy em Schema Temporário de PR -> Testes de Qualidade -> Merge & Deploy em Produção.',
        ],
        components: [
          {
            name: 'Static Analysis & Unit Tests (SQLFluff / Pytest)',
            role: 'Validação rápida de estilo, sintaxe e lógica pura em segundos.',
            details: 'Não requer ligação ao cluster completo de produção.',
          },
          {
            name: 'Ephemeral Environment Runner',
            role: 'Executa pipeline modificado num schema isolado `pr_<id>` e destrói-o após merge.',
            details: 'Impede colisões entre múltiplos engenheiros trabalhando em paralelo.',
          },
        ],
      },
      usageExamples: [
        'Pipeline GitHub Actions que valida modelos dbt, corre testes Spark unitários e publica documentação de linhagem automaticamente após merge na branch `main`.',
      ],
      codeExamples: [
        {
          title: 'Pipeline CI/CD para Modelos de Dados (GitHub Actions YAML)',
          language: 'yaml',
          explanation:
            'Workflow automatizado que executa linting SQL, validação de modelos alterados em ambiente isolado de Pull Request e limpeza automática.',
          code: `name: Data Pipeline CI
on:
  pull_request:
    branches: [main]

jobs:
  validate-data-models:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - name: Install tooling
        run: pip install dbt-core sqlfluff
      - name: SQL Linting
        run: sqlfluff lint models/ --dialect postgres
      - name: Run dbt Slim CI on PR Schema
        env:
          DBT_SCHEMA: "ci_pr_\${{ github.event.pull_request.number }}"
        run: |
          dbt deps
          dbt build --select state:modified+ --target ci`,
        },
      ],
      advantages: [
        'Redução drástica de regressões em produção causadas por erros humanos em alterações SQL.',
        'Revisão por pares (Code Review) rigorosa de regras de negócio analíticas.',
      ],
      limitations: [
        'Exige investimento inicial na criação de dados sintéticos representativos ou mecanismos de clonagem segura sem expor PII em ambientes de CI.',
      ],
      bestPractices: [
        'Tratar queries SQL, DAGs e contratos de dados como software de primeira classe sob controlo Git.',
        'Anonimizar ou gerar dados sintéticos para ambientes de desenvolvimento e testes.',
      ],
      enterpriseUseCases: [
        'Equipas de Analytics Engineering distribuídas com dezenas de contribuidores publicando centenas de modelos semanais com zero downtime.',
      ],
      relatedTechnologies: [
        { name: 'SQLFluff / dbt / Project Nessie', relationship: 'Ferramentas centrais para linting, build incremental e versionamento estilo Git sobre Data Lakes.' },
      ],
      summary: [
        'DataOps automatiza testes, validação de qualidade e promoção de pipelines via CI/CD.',
        'Ambientes efémeros por Pull Request garantem validação isolada antes de tocar na produção.',
      ],
    },
    {
      id: 'mod02-cap12',
      number: '12',
      title: 'Orquestração Moderna e Data Modeling (Airflow/Dagster + dbt)',
      subtitle: 'Grafos acíclicos dirigidos (DAGs), idempotência, backfills, ativos declarativos (Data-Aware Scheduling) e modelação incremental em dbt.',
      definition: [
        'A dupla Orquestrador + Ferramenta de Transformação estrutura a engenharia de dados moderna: orquestradores (Apache Airflow, Dagster, Prefect) coordenam dependências, janelas temporais, retries e execução distribuída entre sistemas externos, enquanto o dbt (Data Build Tool) gere as transformações SQL modulares, testes e linhagem dentro do motor analítico.',
      ],
      theory: [
        'Regra de ouro de qualquer DAG analítico: Idempotência. Executar a tarefa para a partição `2026-11-18` uma vez ou dez vezes seguidas (por retry ou backfill) deve produzir exatamente o mesmo estado na tabela destino, sem duplicar registos — usando `MERGE`, `INSERT OVERWRITE` por partição ou `DELETE + INSERT` dentro da mesma transação.',
        'Orquestradores de nova geração (como Dagster ou Airflow Datasets) evoluíram de agendamento puramente temporal ("correr às 03:00") para Data-Aware Scheduling (Asset-based): os modelos são declarados como ativos de dados com dependências explícitas, disparando transformações downstream apenas quando os ativos upstream são materializados com sucesso.',
      ],
      technicalDetails: [
        {
          id: 'mod02-cap12-sub01',
          title: 'Materializações em dbt: View, Table, Ephemeral e Incremental',
          content: [
            'View: sem custo de storage, recalcula a query a cada consulta (bom para camadas staging leves).',
            'Table: materializa fisicamente no DW a cada run (leitura rápida para Gold/BI, caro se a tabela crescer para bilhões de linhas).',
            'Incremental (`is_incremental()`): processa apenas novas linhas desde o último watermark de timestamp, usando estratégias `merge`, `append` ou `delete+insert` com `lookback window` para absorver dados atrasados.',
          ],
        },
        {
          id: 'mod02-cap12-sub02',
          title: 'Separação Control Plane vs. Compute Plane',
          content: [
            'Nunca processar milhões de linhas em memória Pandas dentro de um worker do Airflow! O Airflow deve atuar estritamente como Control Plane leve que dispara e monitoriza jobs no motor de computação adequado (Spark, dbt/Snowflake, Trino, KubernetesPodOperator).',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo integrado onde o Orquestrador ingere dados para Staging/Bronze e invoca o `dbt build` para materializar camadas Silver/Gold com testes em linha.',
        ],
        components: [
          {
            name: 'Scheduler & Executor (Airflow / Dagster)',
            role: 'Avalia dependências DAG/Asset, gere pools de concorrência e dispara execuções com parâmetros de intervalo (`logical_date`).',
            details: 'Suporta Backfills paralelos controlados por intervalo histórico.',
          },
          {
            name: 'dbt Core Engine (SQL + Jinja)',
            role: 'Compila modelos `ref()`, resolve o grafo de linhagem DAG e executa DDL/DML + `dbt test` ordenadamente.',
            details: 'Gera documentação interativa e artefactos `manifest.json` para Slim CI.',
          },
        ],
      },
      usageExamples: [
        'Modelo incremental dbt com janela de segurança para absorver eventos atrasados sem duplicação.',
      ],
      codeExamples: [
        {
          title: 'Modelo Incremental Idempotente em dbt (SQL + Jinja)',
          language: 'sql',
          explanation:
            'Usa `is_incremental()` com janela de recuo de 3 horas (`lookback`) e `unique_key` para garantir reprocessamentos seguros e zero duplicados.',
          code: `{{
  config(
    materialized='incremental',
    unique_key='event_id',
    incremental_strategy='merge',
    partition_by={'field': 'event_date', 'data_type': 'date'}
  )
}}

SELECT
    event_id,
    user_id,
    DATE(event_ts) AS event_date,
    event_ts,
    amount_eur
FROM {{ source('bronze', 'raw_checkout_events') }}
{% if is_incremental() %}
  -- Lookback de 3h absorve eventos atrasados mantendo a execução idempotente via MERGE
  WHERE event_ts >= (SELECT DATEADD(hour, -3, MAX(event_ts)) FROM {{ this }})
{% endif %}`,
        },
      ],
      advantages: [
        'Modularidade de código SQL, testes integrados no build e visibilidade clara de dependências e atrasos.',
      ],
      limitations: [
        'Modelos incrementais sem `unique_key` nem janela de lookback perdem dados atrasados ou criam duplicados em retries.',
      ],
      bestPractices: [
        'Manter workers de orquestração leves delegando computação pesada para motores dedicados.',
        'Passar sempre intervalos explícitos (`data_interval_start` / `data_interval_end`) em vez de usar `CURRENT_DATE()` dentro de scripts para permitir backfills históricos determinísticos.',
      ],
      enterpriseUseCases: [
        'Plataformas analíticas executando centenas de modelos financeiros diários com bloqueio automático antes de atualizar dashboards executivos.',
      ],
      relatedTechnologies: [
        { name: 'Apache Airflow / Dagster / dbt', relationship: 'Padrão de facto na orquestração e transformação ELT moderna.' },
      ],
      summary: [
        'Idempotência e parametrização por intervalo de dados são obrigatórias para permitir retries e backfills seguros.',
        'dbt estrutura transformações SQL com `ref()`, materializações incrementais e testes de qualidade integrados.',
      ],
    },
  ],
};
