import { ModuleData } from '../../types/knowledge';

export const module01: ModuleData = {
  id: 'arquiteturas-dados',
  number: '01',
  slug: 'arquiteturas-de-dados',
  title: 'Arquiteturas de Dados e Sistemas Distribuídos',
  shortTitle: 'Arquiteturas de Dados',
  domain: 'dados-analytics',
  domainLabel: 'Dados & Analytics',
  iconName: 'Network',
  description:
    'Fundamentos de arquiteturas modernas de dados, sistemas distribuídos, teorema CAP, processamento batch vs. streaming, Data Lakes, Lakehouses e arquiteturas Lambda e Kappa.',
  objectives: [
    'Compreender o desenho de arquiteturas orientadas a dados e a eventos (Event-Driven Architecture).',
    'Analisar compromissos fundamentais de sistemas distribuídos: CAP Theorem, PACELC, consistência e tolerância a falhas.',
    'Distinguir Data Lakes, Data Warehouses, Data Marts e Lakehouses, bem como arquiteturas Lambda e Kappa.',
    'Aplicar estratégias de observabilidade, integração multi-fonte e escalabilidade horizontal/vertical.',
  ],
  chapters: [
    {
      id: 'mod01-cap01',
      number: '01',
      title: 'Conceitos Fundamentais de Arquiteturas de Dados Modernas',
      subtitle: 'Evolução, desacoplamento entre armazenamento e computação, Data Mesh e Lakehouse.',
      definition: [
        'Uma arquitetura de dados moderna define os padrões estruturais, contratos, fluxos de ingestão, camadas de armazenamento, motores de processamento e mecanismos de governança que permitem transformar dados brutos operacionais em ativos analíticos fiáveis e acionáveis.',
        'Ao contrário das arquiteturas monolíticas tradicionais acopladas a hardware proprietário (appliances OLAP), as arquiteturas modernas separam explicitamente o plano de armazenamento (Object Storage distribuído como Amazon S3, Azure Data Lake Storage Gen2 ou Google Cloud Storage) do plano de computação elástico (motores SQL distribuídos, Apache Spark, Trino, Flink).',
      ],
      theory: [
        'A arquitetura moderna assenta em três princípios fundamentais: desacoplamento storage/compute, imutabilidade dos dados brutos (append-only na camada Raw/Bronze) e arquiteturas orientadas a metadados (Data Catalogs e Open Table Formats como Apache Iceberg, Delta Lake e Apache Hudi).',
        'A organização em camadas (frequentemente designada Arquitetura Medalhão — Bronze, Silver, Gold) garante rastreabilidade completa (lineage), reprocessamento determinístico em caso de falha de lógica de negócio e isolamento entre ingestão técnica e consumo analítico.',
      ],
      technicalDetails: [
        {
          id: 'mod01-cap01-sub01',
          title: 'Separação Storage vs. Compute e Open Table Formats',
          content: [
            'Nos sistemas legados (MPP acoplados), aumentar capacidade de disco obrigava a escalar CPU e memória em simultâneo. Com armazenamento em object storage (S3/ADLS), múltiplos motores heterogéneos acedem concorrentemente ao mesmo conjunto de ficheiros Parquet/ORC sem duplicação física.',
            'Os Open Table Formats (Apache Iceberg, Delta Lake, Apache Hudi) adicionam uma camada de metadados transacionais (snapshots, manifest lists, write-ahead logs em JSON/Avro) sobre ficheiros colunares imutáveis, viabilizando transações ACID, Time Travel, Schema Evolution e Partition Evolution diretamente no Data Lake.',
          ],
        },
        {
          id: 'mod01-cap01-sub02',
          title: 'Arquitetura Medalhão e Data Mesh',
          content: [
            'A camada Bronze armazena dados exatamente como chegam da origem (raw), preservando metadados de ingestão (timestamp, source offset). A camada Silver aplica limpeza, deduplicação, conformidade de tipos e junções técnicas normalizadas. A camada Gold expõe modelos dimensionais agregados e prontos para Business Intelligence ou modelos de Machine Learning.',
            'O paradigma Data Mesh complementa esta visão técnica no plano organizacional, defendendo quatro pilares: propriedade orientada ao domínio (domain ownership), dados como produto (data as a product), plataforma de dados self-service e governança computacional federada.',
          ],
        },
      ],
      architecture: {
        description: [
          'O fluxo arquitetural segue uma topologia em camadas onde fontes operacionais alimentam plataformas de ingestão (streaming e batch), convergindo num armazenamento central unificado governado por um catálogo de metadados.',
        ],
        components: [
          {
            name: 'Camada de Ingestão (Ingestion Layer)',
            role: 'Captura contínua e periódica de fontes OLTP, APIs, logs e ficheiros.',
            details: 'Utiliza conectores CDC (Debezium), message brokers (Kafka) e orquestradores batch (Airflow/Dagster).',
          },
          {
            name: 'Object Storage & Table Format',
            role: 'Persistência durável, replicada e transacional de baixo custo.',
            details: 'Ficheiros Apache Parquet geridos via metadados Apache Iceberg ou Delta Lake.',
          },
          {
            name: 'Motores de Processamento Elástico',
            role: 'Transformação distribuída e consultas ad-hoc SQL.',
            details: 'Apache Spark para ETL pesado, Apache Flink para streaming stateful e Trino/Presto para consultas federadas.',
          },
          {
            name: 'Catálogo e Governança',
            role: 'Controlo de acesso, linhagem (lineage) e descoberta de dados.',
            details: 'Unity Catalog, Apache Polaris, OpenMetadata ou AWS Glue Catalog.',
          },
        ],
      },
      usageExamples: [
        'Unificação de dados transacionais de ERP, telemetria IoT e eventos de clique web numa única camada Silver auditável.',
        'Reprocessamento histórico (backfill) de métricas financeiras após alteração de regras fiscais através de snapshots imutáveis na camada Bronze.',
      ],
      codeExamples: [
        {
          title: 'Definição de Tabela Apache Iceberg com Particionamento Oculto e Evolução de Schema',
          language: 'sql',
          explanation:
            'Exemplo de criação de tabela analítica usando Apache Iceberg em Spark SQL, demonstrando particionamento temporal implícito (hidden partitioning) que evita erros de filtros em queries dos utilizadores.',
          code: `CREATE TABLE analytics_db.silver_orders (
    order_id        BIGINT NOT NULL,
    customer_id     BIGINT NOT NULL,
    order_status    STRING NOT NULL,
    total_amount    DECIMAL(12, 2),
    currency        STRING,
    created_at      TIMESTAMP NOT NULL,
    ingested_at     TIMESTAMP NOT NULL
)
USING iceberg
PARTITIONED BY (days(created_at), bucket(16, customer_id))
TBLPROPERTIES (
    'format-version' = '2',
    'write.delete.mode' = 'merge-on-read',
    'write.update.mode' = 'merge-on-read',
    'history.expire.max-snapshot-age-ms' = '604800000'
);`,
        },
      ],
      advantages: [
        'Escalabilidade independente de computação e armazenamento com redução significativa de TCO.',
        'Eliminação de vendor lock-in através de formatos abertos (Parquet, Iceberg).',
        'Suporte nativo para workloads híbridos (BI tradicional, Data Science e streaming).',
      ],
      limitations: [
        'Maior complexidade operacional na integração de múltiplos componentes distribuídos.',
        'Latência de arranque de queries ligeiramente superior a bases de dados in-memory dedicadas se não existir caching adequado.',
      ],
      bestPractices: [
        'Manter a camada Bronze estritamente append-only e sem transformações destrutivas.',
        'Definir contratos de dados (Data Contracts) entre produtores operacionais e equipas de engenharia de dados.',
        'Automatizar compactação de ficheiros pequenos (small files compaction) e limpeza de snapshots órfãos (vacuum).',
      ],
      enterpriseUseCases: [
        'Grupos financeiros que consolidam transações SEPA em tempo real com relatórios regulatórios diários numa única plataforma Lakehouse.',
        'Retalhistas omnicanal que cruzam inventário físico em lojas com comportamento de navegação online.',
      ],
      relatedTechnologies: [
        { name: 'Apache Iceberg / Delta Lake', relationship: 'Viabilizam semântica ACID sobre Object Storage.' },
        { name: 'Apache Kafka', relationship: 'Barramento de eventos que alimenta a camada de ingestão contínua.' },
        { name: 'Trino / Spark', relationship: 'Motores de computação desacoplados que leem diretamente do armazenamento aberto.' },
      ],
      summary: [
        'Arquiteturas modernas separam armazenamento durável de baixo custo da computação elástica.',
        'A organização em camadas (Bronze, Silver, Gold) assegura qualidade progressiva e reprocessabilidade.',
        'Open Table Formats trazem transações ACID e Time Travel para Data Lakes.',
      ],
    },
    {
      id: 'mod01-cap02',
      number: '02',
      title: 'Arquiteturas Orientadas a Eventos (Event-Driven Architecture)',
      subtitle: 'Desacoplamento temporal e espacial, Event Notification, Event-Carried State Transfer e Event Sourcing.',
      definition: [
        'Event-Driven Architecture (EDA) é um paradigma arquitetural em que o fluxo de execução e a integração entre sistemas são conduzidos pela produção, deteção, consumo e reação a eventos — registos imutáveis de factos significativos ocorridos no domínio.',
        'Um evento representa sempre algo que já aconteceu no passado (ex.: OrderCreated, PaymentAuthorized), distinguindo-se semanticamente de um comando (CreateOrder), que exprime uma intenção direcionada a um destinatário específico.',
      ],
      theory: [
        'O valor estrutural da EDA reside no desacoplamento em três dimensões: espacial (produtores não conhecem a localização ou identidade dos consumidores), temporal (produtores e consumidores não precisam de estar online simultaneamente graças à persistência no broker) e de sincronização (fluxo não bloqueante).',
        'Segundo a taxonomia de Martin Fowler, os padrões de EDA dividem-se principalmente em Event Notification (evento leve apenas com identificador), Event-Carried State Transfer (evento transporta todo o estado necessário para evitar callbacks síncronos), Event Sourcing (o log de eventos é a fonte primária de verdade) e CQRS (separação entre modelos de escrita e leitura).',
      ],
      technicalDetails: [
        {
          id: 'mod01-cap02-sub01',
          title: 'Event Notification vs. Event-Carried State Transfer (ECST)',
          content: [
            'Em Event Notification, o produtor publica apenas `{ "eventId": "...", "orderId": 4821 }`. O consumidor interessado terá de efetuar uma chamada síncrona (REST/gRPC) ao serviço produtor para obter detalhes. Isto reduz o tamanho da mensagem, mas reintroduz acoplamento temporal e risco de sobrecarga na origem.',
            'No padrão ECST, o payload inclui os atributos relevantes da entidade no momento do evento (`customerId`, `items`, `totalAmount`). Os consumidores mantêm projeções locais (materialized views), garantindo autonomia total mesmo se o produtor estiver temporariamente indisponível.',
          ],
        },
        {
          id: 'mod01-cap02-sub02',
          title: 'Event Sourcing, Outbox Pattern e Idempotência',
          content: [
            'Event Sourcing persiste cada alteração de estado como uma sequência append-only de eventos num Event Store, permitindo reconstruir o estado em qualquer instante temporal (temporal queries) e fornecer auditoria criptográfica ou funcional completa.',
            'Para evitar o problema de escrita dupla (dual-write problem — gravar na base de dados local e falhar ao publicar no broker), utiliza-se o Transactional Outbox Pattern: a entidade de negócio e o evento são persistidos na mesma transação ACID relacional; um processo assíncrono (Polling ou CDC via Debezium) publica o evento a partir da tabela outbox para o broker.',
          ],
        },
      ],
      architecture: {
        description: [
          'Os produtores publicam eventos em tópicos/canais geridos por um Event Broker distribuído. Múltiplos consumidores independentes subscrevem os tópicos de acordo com os seus domínios funcionais, mantendo projeções próprias ou desencadeando fluxos downstream.',
        ],
        diagramId: 'event-driven-arch',
        components: [
          {
            name: 'Event Producer + Transactional Outbox',
            role: 'Garante atomicidade entre persistência de estado local e emissão do evento.',
            details: 'Escreve na tabela de domínio e na tabela outbox dentro da mesma transação local.',
          },
          {
            name: 'Event Broker / Streaming Log',
            role: 'Roteamento, persistência durável e ordenação por partição.',
            details: 'Apache Kafka, Apache Pulsar, RabbitMQ ou AWS EventBridge.',
          },
          {
            name: 'Schema Registry',
            role: 'Validação de contratos e compatibilidade de versões (Backward/Forward).',
            details: 'Impede que alterações incompatíveis nos produtores quebrem consumidores em produção.',
          },
          {
            name: 'Idempotent Consumers',
            role: 'Processamento seguro perante entregas duplicadas (At-least-once).',
            details: 'Mantêm tabela de `processed_event_ids` ou aplicam operações naturalmente idempotentes.',
          },
        ],
      },
      usageExamples: [
        'Processamento de encomendas de e-commerce onde Faturação, Gestão de Stock, Notificações e Data Warehouse reagem de forma independente ao evento `OrderConfirmed`.',
        'Deteção de fraude bancária em milissegundos através da correlação de eventos de autorização de cartão e geolocalização.',
      ],
      codeExamples: [
        {
          title: 'Schema Avro de Evento com Envelope Padronizado (CloudEvents-inspired)',
          language: 'json',
          explanation:
            'Contrato explícito em Apache Avro para um evento de domínio, incluindo metadados de correlação, timestamp em UTC e payload estruturado.',
          code: `{
  "type": "record",
  "name": "PaymentAuthorizedEvent",
  "namespace": "com.enterprise.payments.events",
  "fields": [
    { "name": "event_id", "type": "string" },
    { "name": "correlation_id", "type": "string" },
    { "name": "occurred_at", "type": { "type": "long", "logicalType": "timestamp-millis" } },
    { "name": "payment_id", "type": "string" },
    { "name": "order_id", "type": "string" },
    { "name": "amount_cents", "type": "long" },
    { "name": "currency", "type": "string" },
    { "name": "payment_method", "type": { "type": "enum", "name": "Method", "symbols": ["CARD", "MBWAY", "SEPA_INSTANT"] } }
  ]
}`,
        },
      ],
      comparisonTable: {
        title: 'Comparação entre Padrões de Comunicação',
        headers: ['Critério', 'REST / RPC Síncrono', 'Event Notification', 'Event-Carried State Transfer'],
        rows: [
          ['Acoplamento Temporal', 'Alto (ambos ativos)', 'Médio (callback pode ser síncrono)', 'Baixo (consumo assíncrono autónomo)'],
          ['Latência de Resposta', 'Imediata para o chamador', 'Assíncrona (requer lookup)', 'Assíncrona (estado já disponível)'],
          ['Tamanho do Payload', 'Médio', 'Mínimo (apenas IDs)', 'Maior (snapshot de atributos)'],
          ['Resiliência a Falhas', 'Cascading failures sem Circuit Breaker', 'Depende da disponibilidade da API origem', 'Alta autonomia dos consumidores'],
        ],
      },
      advantages: [
        'Elevada extensibilidade: adicionar novos consumidores não requer alterações no serviço produtor.',
        'Absorção natural de picos de tráfego (load leveling) através do buffer persistente no broker.',
        'Auditoria natural do histórico de acontecimentos do negócio.',
      ],
      limitations: [
        'Consistência eventual (Eventual Consistency) exige adaptação da experiência de utilizador e lógica de compensação.',
        'Maior complexidade de depuração e rastreamento distribuído sem Distributed Tracing (OpenTelemetry).',
        'Risco de ciclos de eventos ou gestão complexa de evolução de schemas.',
      ],
      bestPractices: [
        'Utilizar sempre o padrão Transactional Outbox para evitar inconsistências de escrita dupla.',
        'Garantir idempotência em todos os consumidores usando `event_id` único.',
        'Propagar `correlation_id` e `traceparent` nos cabeçalhos dos eventos para observabilidade ponta-a-ponta.',
      ],
      enterpriseUseCases: [
        'Plataformas de pagamentos instantâneos com liquidação contabilística assíncrona e notificações push em paralelo.',
        'Sistemas de logística com atualização contínua de localização de frotas e recalculo dinâmico de rotas.',
      ],
      relatedTechnologies: [
        { name: 'Apache Kafka', relationship: 'Log distribuído padrão de facto para backbone EDA.' },
        { name: 'Debezium', relationship: 'Implementa captura CDC a partir da tabela Outbox ou diretamente das tabelas de domínio.' },
        { name: 'OpenTelemetry', relationship: 'Propaga contexto de tracing através de filas e tópicos assíncronos.' },
      ],
      summary: [
        'EDA desacopla produtores e consumidores no tempo, espaço e taxa de processamento.',
        'ECST evita chamadas síncronas de retorno, aumentando a resiliência dos consumidores.',
        'Transactional Outbox e consumidores idempotentes são obrigatórios para fiabilidade em produção.',
      ],
    },
    {
      id: 'mod01-cap03',
      number: '03',
      title: 'Sistemas Distribuídos e Tolerância a Falhas',
      subtitle: 'Falácias da computação distribuída, consenso (Raft/Paxos), quóruns, heartbeats e split-brain.',
      definition: [
        'Um sistema distribuído é um conjunto de nós computacionais autónomos interligados em rede que coordenam as suas ações por troca de mensagens para apresentar aos utilizadores a aparência de um sistema único e coerente.',
        'A tolerância a falhas (Fault Tolerance) é a capacidade do sistema continuar a operar corretamente — eventualmente com degradação controlada — mesmo perante falhas parciais de hardware, partições de rede, perda de pacotes ou paragens de processos (GC pauses).',
      ],
      theory: [
        'Ao contrário de um sistema centralizado onde a falha é total (fail-stop), nos sistemas distribuídos ocorrem falhas parciais: um nó pode estar lento, isolado por uma partição de rede ou em estado bizantino sem que os restantes consigam distinguir imediatamente um nó morto de uma rede lenta (impossibilidade FLP — Fischer, Lynch e Paterson).',
        'Para coordenar estado replicado sem ponto único de falha (SPOF), utilizam-se algoritmos de consenso distribuído como Raft ou Paxos, onde um grupo de $N$ nós elege um líder e replica alterações através de quóruns de maioria ($\\lfloor N/2 \\rfloor + 1$).',
      ],
      technicalDetails: [
        {
          id: 'mod01-cap03-sub01',
          title: 'Algoritmos de Consenso e Quóruns (Quorum Reads/Writes)',
          content: [
            'Num cluster de 3 ou 5 nós com algoritmo Raft (usado em etcd, Consul e Kafka KRaft), qualquer operação de escrita só é confirmada (committed) quando um quórum maioritário ($Q = \\lfloor N/2 \\rfloor + 1$) persiste o registo no seu log local. Um cluster de 3 nós tolera 1 falha; um de 5 nós tolera 2 falhas. Números pares não aumentam tolerância a falhas e aumentam risco de empate.',
            'Em bases de dados leaderless estilo Dynamo (Cassandra), a consistência é ajustada via parâmetros $W$ (nós que confirmam escrita), $R$ (nós consultados na leitura) e $N$ (fator de replicação). Quando $W + R > N$, garante-se leitura do valor mais recente (strong quorum intersection).',
          ],
        },
        {
          id: 'mod01-cap03-sub02',
          title: 'Prevenção de Split-Brain e Fencing Tokens',
          content: [
            'Split-brain ocorre quando uma partição de rede divide o cluster e dois subconjuntos elegem líderes distintos em simultâneo, causando corrupção divergente de dados. A exigência de quórum estrito ($> N/2$) impede que duas partições elejam líderes em simultâneo.',
            'Adicionalmente, quando um líder antigo acorda após uma pausa longa de Garbage Collection (stop-the-world), pode tentar escrever pensando que ainda detém o lock. Fencing tokens (números monotonicamente crescentes emitidos pelo coordenador de consenso) permitem que o armazenamento rejeite escritas de líderes obsoletos.',
          ],
        },
      ],
      architecture: {
        description: [
          'Os sistemas distribuídos resilientes empregam deteção de falhas baseada em heartbeats/leases, replicação multi-zona de disponibilidade (Multi-AZ) e mecanismos de isolamento de falhas (Bulkheads e Circuit Breakers).',
        ],
        components: [
          {
            name: 'Failure Detector (Heartbeats & Phi Accrual)',
            role: 'Monitoriza vivacidade dos nós com base em distribuição estatística de latência.',
            details: 'Evita falsos positivos durante picos transitórios de latência de rede.',
          },
          {
            name: 'Consensus Group (Raft / KRaft / etcd)',
            role: 'Eleição de líder e armazenamento consistente de metadados críticos.',
            details: 'Mantém log replicado e emite fencing tokens (term/epoch numbers).',
          },
          {
            name: 'Circuit Breaker & Bulkhead',
            role: 'Contenção de falhas em cascata entre serviços.',
            details: 'Abre o circuito após taxa de erro exceder limiar, falhando rapidamente (fail-fast) para proteger recursos.',
          },
        ],
      },
      usageExamples: [
        'Clusters etcd em Kubernetes (3 ou 5 réplicas distribuídas por zonas de disponibilidade distintas) para garantir que a perda de um datacenter não interrompe o plano de controlo.',
        'Implementação de idempotency keys e backoff exponencial com jitter em clientes HTTP que comunicam com gateways externos instáveis.',
      ],
      codeExamples: [
        {
          title: 'Política de Retry com Backoff Exponencial e Jitter (Python)',
          language: 'python',
          explanation:
            'Evita o efeito Thundering Herd (tempestade de tentativas sincronizadas) quando um serviço distribuído recupera de uma falha parcial.',
          code: `import random
import time
from typing import Callable, TypeVar

T = TypeVar("T")

def retry_with_exponential_backoff(
    operation: Callable[[], T],
    max_attempts: int = 5,
    base_delay_sec: float = 0.2,
    max_delay_sec: float = 10.0,
) -> T:
    for attempt in range(max_attempts):
        try:
            return operation()
        except TransientNetworkError as exc:
            if attempt == max_attempts - 1:
                raise exc
            exp_delay = min(max_delay_sec, base_delay_sec * (2 ** attempt))
            # Full jitter distribui as tentativas uniformemente entre 0 e exp_delay
            sleep_time = random.uniform(0, exp_delay)
            time.sleep(sleep_time)
    raise RuntimeError("Unreachable")`,
        },
      ],
      advantages: [
        'Disponibilidade contínua mesmo perante falhas individuais de servidores, discos ou racks.',
        'Capacidade de isolar falhas localizadas sem colapso global do sistema.',
      ],
      limitations: [
        'Latência adicional de rede devido à replicação síncrona entre réplicas e coordenação de consenso.',
        'Complexidade elevada na verificação formal e testes de caos (Chaos Engineering).',
      ],
      bestPractices: [
        'Dimensionar grupos de consenso com número ímpar de nós (3 ou 5) em zonas físicas isoladas.',
        'Usar sempre timeouts explícitos, backoff exponencial com jitter e circuit breakers em chamadas de rede.',
        'Evitar depender de relógios físicos sincronizados (NTP) para ordenação causal; preferir relógios lógicos (Lamport/Vector Clocks) ou HLC.',
      ],
      enterpriseUseCases: [
        'Sistemas core bancários distribuídos em múltiplas regiões com consenso Raft para saldos e transações.',
        'Infraestruturas de orquestração de contentores (Kubernetes) e service discovery (Consul).',
      ],
      relatedTechnologies: [
        { name: 'etcd / Apache ZooKeeper', relationship: 'Serviços de coordenação e consenso distribuído.' },
        { name: 'Resilience4j / Envoy', relationship: 'Implementam Circuit Breakers, retries e rate limiting.' },
      ],
      summary: [
        'Redes não são fiáveis e falhas parciais são a norma em sistemas distribuídos.',
        'Consenso por quórum (Raft/Paxos) previne split-brain exigindo maioria absoluta.',
        'Jitter, timeouts e fencing tokens protegem o sistema contra degradação em cascata.',
      ],
    },
    {
      id: 'mod01-cap04',
      number: '04',
      title: 'Escalabilidade Horizontal e Vertical',
      subtitle: 'Scale-up vs. Scale-out, particionamento (sharding), hashing consistente e limites de Amdahl.',
      definition: [
        'Escalabilidade é a propriedade de um sistema acomodar crescimento contínuo de carga (volume de dados, pedidos por segundo ou utilizadores concorrentes) mantendo os níveis de latência e disponibilidade dentro dos SLAs definidos, através da adição proporcional de recursos.',
        'A escalabilidade vertical (Scale-up) aumenta a capacidade de um único nó (mais vCPUs, RAM, discos NVMe mais rápidos). A escalabilidade horizontal (Scale-out) distribui a carga por múltiplos nós independentes operando em paralelo.',
      ],
      theory: [
        'A escalabilidade vertical encontra rapidamente limites físicos (teto de hardware de uma máquina) e económicos (custo não-linear de servidores de gama ultra-alta), mantendo um ponto único de falha caso não haja réplicas.',
        'A escalabilidade horizontal permite crescimento quase ilimitado em hardware commodity, mas exige que a aplicação seja stateless (para camadas web/API) ou utilize particionamento (sharding) determinístico para camadas stateful. A Lei de Amdahl recorda que a fração sequencial não paralelizável de um processo limita o ganho máximo obtido ao adicionar nós.',
      ],
      technicalDetails: [
        {
          id: 'mod01-cap04-sub01',
          title: 'Estratégias de Sharding e Consistent Hashing',
          content: [
            'Em bases de dados distribuídas, o sharding divide os dados por múltiplos nós (shards). O particionamento por intervalo (Range Partitioning) facilita scans ordenados, mas pode gerar hot spots (ex.: todas as escritas recentes caem no último shard temporal).',
            'O particionamento por hash (`hash(key) % N`) distribui uniformemente, mas alterar $N$ obriga a mover quase todas as chaves. O Consistent Hashing resolve isto mapeando nós e chaves num anel lógico ($0$ a $2^{32}-1$) com nós virtuais (vnodes): adicionar ou remover um nó afeta apenas $1/N$ das chaves.',
          ],
        },
        {
          id: 'mod01-cap04-sub02',
          title: 'Read Replicas vs. Sharding de Escrita',
          content: [
            'Quando o gargalo é leitura (90% SELECT, 10% INSERT), adicionar Read Replicas assíncronas escala horizontalmente a leitura mantendo uma única base primária para escrita.',
            'Quando o volume de escritas ou o tamanho do índice excede a capacidade de um único servidor primário, é obrigatório recorrer a sharding horizontal de escrita ou motores distribuídos nativos (CockroachDB, Vitess, Cassandra).',
          ],
        },
      ],
      architecture: {
        description: [
          'Uma arquitetura escalável combina Load Balancers na camada stateless, caches distribuídas (Redis Cluster) para aliviar leituras quentes e particionamento de dados na camada de persistência.',
        ],
        components: [
          {
            name: 'Load Balancer L4/L7',
            role: 'Distribuição de tráfego por instâncias stateless via Round-Robin, Least Connections ou Consistent Hash.',
            details: 'Suporta health checks ativos e auto-scaling dinâmico.',
          },
          {
            name: 'Camada Stateless & Auto-Scaling',
            role: 'Execução de lógica de negócio sem estado em memória local.',
            details: 'Sessões e tokens externalizados em Redis ou JWT assinados.',
          },
          {
            name: 'Router / Shard Coordinator',
            role: 'Encaminhamento de queries para o shard correto com base na partition key.',
            details: 'Evita scatter-gather queries dispendiosas entre todos os shards.',
          },
        ],
      },
      usageExamples: [
        'Escalonamento automático horizontal de pods API em Kubernetes (HPA) durante picos de Black Friday.',
        'Particionamento de uma tabela de telemetria multi-terabyte por `tenant_id` usando Consistent Hashing.',
      ],
      codeExamples: [
        {
          title: 'Implementação Concisa de Consistent Hashing com Virtual Nodes (Python)',
          language: 'python',
          explanation:
            'Demonstra como nós virtuais garantem distribuição equilibrada das chaves e minimizam movimentação de dados quando um nó entra ou sai do cluster.',
          code: `import bisect
import hashlib

class ConsistentHashRing:
    def __init__(self, replicas: int = 100):
        self.replicas = replicas
        self.ring: list[int] = []
        self.nodes: dict[int, str] = {}

    def _hash(self, key: str) -> int:
        return int(hashlib.md5(key.encode("utf-8")).hexdigest(), 16)

    def add_node(self, node: str) -> None:
        for i in range(self.replicas):
            h = self._hash(f"{node}#vnode{i}")
            bisect.insort(self.ring, h)
            self.nodes[h] = node

    def get_node(self, key: str) -> str:
        h = self._hash(key)
        idx = bisect.bisect(self.ring, h) % len(self.ring)
        return self.nodes[self.ring[idx]]`,
        },
      ],
      comparisonTable: {
        title: 'Escalabilidade Vertical vs. Horizontal',
        headers: ['Dimensão', 'Escalabilidade Vertical (Scale-Up)', 'Escalabilidade Horizontal (Scale-Out)'],
        rows: [
          ['Mecanismo', 'Aumento de CPU, RAM, NVMe num nó', 'Adição de novos nós ao cluster'],
          ['Complexidade Aplicacional', 'Baixa (sem alterações de arquitetura)', 'Alta (requer statelessness, sharding, consenso)'],
          ['Limite de Crescimento', 'Limitado pelo maior hardware disponível', 'Teoricamente ilimitado (elástico)'],
          ['Tolerância a Falhas', 'Requer cluster ativo-passivo adicional', 'Nativa por redundância entre nós'],
          ['Custo Marginal', 'Exponencial em hardware topo de gama', 'Linear com instâncias commodity/cloud'],
        ],
      },
      advantages: [
        'Scale-up oferece simplicidade imediata sem reescrever transações ACID locais.',
        'Scale-out garante elasticidade cloud, pay-as-you-go e resiliência a falhas de nó.',
      ],
      limitations: [
        'Joins distribuídos entre múltiplos shards degradam significativamente a latência.',
        'Transações distribuídas (2PC) reduzem o throughput global.',
      ],
      bestPractices: [
        'Começar com arquitetura limpa e escalabilidade vertical até justificar complexidade distribuída, mantendo serviços stateless desde o início.',
        'Escolher partition keys com alta cardinalidade para evitar hot partitions.',
        'Evitar queries cross-shard nos caminhos críticos de baixa latência.',
      ],
      enterpriseUseCases: [
        'Plataformas de streaming de vídeo e redes sociais com dezenas de milhões de sessões concorrentes.',
        'Clusters analíticos cloud (Spark/Snowflake) que escalam de 4 para 200 nós durante fechos mensais.',
      ],
      relatedTechnologies: [
        { name: 'Redis Cluster', relationship: 'Usa 16.384 hash slots para sharding horizontal em memória.' },
        { name: 'Kubernetes HPA', relationship: 'Automatiza scale-out de réplicas com base em CPU, memória ou métricas customizadas.' },
      ],
      summary: [
        'Scale-up aumenta recursos de um servidor; scale-out adiciona mais servidores em paralelo.',
        'Consistent hashing com vnodes reduz drasticamente a realocação de dados durante redimensionamento.',
        'A escolha da chave de particionamento determina o equilíbrio de carga num sistema distribuído.',
      ],
    },
    {
      id: 'mod01-cap05',
      number: '05',
      title: 'Consistência, Disponibilidade e Particionamento (CAP Theorem)',
      subtitle: 'Teorema CAP, modelo PACELC, consistência forte vs. eventual e garantias causais.',
      definition: [
        'Formulado por Eric Brewer e provado formalmente por Seth Gilbert e Nancy Lynch, o Teorema CAP estabelece que um armazenamento de dados distribuído pode garantir no máximo duas das seguintes três propriedades em simultâneo: Consistency (Linearizability), Availability e Partition Tolerance.',
        'Como partições de rede (Partition Tolerance — P) são inevitáveis em qualquer rede física distribuída, a decisão real de engenharia ocorre durante uma partição: escolher consistência forte sacrificando disponibilidade (sistema CP) ou manter disponibilidade sacrificando consistência imediata (sistema AP).',
      ],
      theory: [
        'No contexto do Teorema CAP, "Consistency" significa especificamente Linearizability (consistência atómica): qualquer leitura devolve o valor da escrita mais recente já concluída ou um erro; nunca um valor obsoleto.',
        '"Availability" significa que todo o pedido recebido por um nó não falhado tem de receber uma resposta não-erro (sem garantia de conter a escrita mais recente se estiver isolado).',
        'O modelo PACELC, proposto por Daniel Abadi, estende o CAP para condições normais de operação (sem partição): "If there is a Partition (P), trade off Availability (A) vs Consistency (C); Else (E), trade off Latency (L) vs Consistency (C)."',
      ],
      technicalDetails: [
        {
          id: 'mod01-cap05-sub01',
          title: 'Sistemas CP vs. Sistemas AP na Prática',
          content: [
            'Sistemas CP (etcd, ZooKeeper, HBase, Spanner, MongoDB com Majority Write/Read Concern): se um nó ficar isolado da maioria, recusa operações de escrita ou leitura linearizável para impedir divergência (split-brain) ou leituras obsoletas.',
            'Sistemas AP (Apache Cassandra com CL=ONE, Amazon DynamoDB em leitura eventual, CouchDB): continuam a aceitar leituras e escritas em qualquer nó alcançável durante partições, reconciliando conflitos posteriormente via Last-Write-Wins (LWW), Vector Clocks ou CRDTs (Conflict-free Replicated Data Types).',
          ],
        },
        {
          id: 'mod01-cap05-sub02',
          title: 'Espetro de Modelos de Consistência',
          content: [
            'Entre Linearizability e Eventual Consistency existem garantias intermediárias extremamente úteis: Causal Consistency (operações causalmente ligadas são vistas na mesma ordem por todos os nós), Read-Your-Own-Writes (o utilizador vê sempre as suas próprias alterações após submissão) e Monotonic Reads (o tempo nunca parece andar para trás em leituras sucessivas).',
          ],
        },
      ],
      architecture: {
        description: [
          'A seleção do modelo de consistência impacta diretamente o protocolo de replicação (síncrona por quórum vs. assíncrona) e a experiência do utilizador em cenários de falha de rede entre datacenters.',
        ],
        diagramId: 'cap-pacelc',
        components: [
          {
            name: 'Sistema CP (Consistency + Partition Tolerance)',
            role: 'Prioriza integridade absoluta de estado (ex.: saldos financeiros, locks, inventário crítico).',
            details: 'Bloqueia nós minoritários durante partições de rede até restabelecimento de quórum.',
          },
          {
            name: 'Sistema AP (Availability + Partition Tolerance)',
            role: 'Prioriza continuidade de resposta (ex.: carrinhos de compras, contadores, feeds, telemetria).',
            details: 'Aceita escritas concorrentes e resolve divergências assincronamente via anti-entropy/merkle trees.',
          },
          {
            name: 'Camada de Reconciliação (CRDTs / Hinted Handoff)',
            role: 'Convergência determinística após recuperação de partição.',
            details: 'Garante que todas as réplicas atingem o mesmo estado final quando o tráfego estabiliza.',
          },
        ],
      },
      usageExamples: [
        'Sistemas de reserva de bilhetes ou transferências bancárias configurados como CP para prevenir dupla venda (double spending).',
        'Catálogos de produtos, carrinhos de compras e métricas de visualização configurados como AP/PA-EL para latência mínima global.',
      ],
      codeExamples: [
        {
          title: 'Configuração de Níveis de Consistência por Operação em Cassandra (CQL)',
          language: 'sql',
          explanation:
            'Demonstra como motores distribuídos ajustáveis permitem escolher entre consistência forte (QUORUM) e baixa latência/alta disponibilidade (LOCAL_ONE) por query.',
          code: `-- Garante interseção de quórum local (R + W > RF) dentro do datacenter
CONSISTENCY LOCAL_QUORUM;

SELECT account_id, balance_cents, updated_at
FROM ledger.account_balances
WHERE account_id = 984512;

-- Para telemetria de alta disponibilidade onde latência mínima é prioritária
CONSISTENCY LOCAL_ONE;

INSERT INTO telemetry.sensor_events (device_id, ts, temperature)
VALUES ('sensor-042', toTimestamp(now()), 23.4);`,
        },
      ],
      comparisonTable: {
        title: 'Classificação PACELC de Tecnologias Comuns',
        headers: ['Sistema', 'Escolha em Partição (P)', 'Escolha Normal (E)', 'Exemplo de Uso Ideal'],
        rows: [
          ['etcd / ZooKeeper / Spanner', 'CP (Consistência)', 'EC (Consistência)', 'Coordenação de cluster, locks, transações globais'],
          ['Apache Cassandra (padrão)', 'AP (Disponibilidade)', 'EL (Baixa Latência)', 'Séries temporais, logs, perfis de alta escrita'],
          ['MongoDB (Replica Set)', 'CP (com majority)', 'EC (com linearizable)', 'Documentos transacionais com eleição automática'],
          ['Amazon DynamoDB', 'AP (ou CP configurável)', 'EL (ou EC Strongly Consistent)', 'Aplicações serverless de escala massiva'],
        ],
      },
      advantages: [
        'Enquadramento teórico claro para alinhar requisitos de negócio (SLA de disponibilidade vs. rigor de dados) com escolhas de infraestrutura.',
      ],
      limitations: [
        'O CAP é frequentemente mal interpretado como binário absoluto; sistemas modernos permitem configuração por pedido (tunable consistency).',
      ],
      bestPractices: [
        'Não exigir consistência linearizável global quando Read-Your-Own-Writes ou consistência causal satisfazem o requisito de negócio.',
        'Classificar dados por criticidade: separar o domínio financeiro (CP) de metadados de sessão/preferências (AP).',
      ],
      enterpriseUseCases: [
        'Bancos digitais que aplicam CP no livro-razão (ledger) e AP na atualização de notificações e histórico de pesquisa.',
      ],
      relatedTechnologies: [
        { name: 'Raft / Paxos', relationship: 'Implementam garantias CP através de quórum maioritário.' },
        { name: 'CRDTs', relationship: 'Estruturas matemáticas que permitem convergência automática sem coordenação em sistemas AP.' },
      ],
      summary: [
        'Em redes distribuídas, partições (P) são inevitáveis; a escolha real ocorre entre CP e AP.',
        'O modelo PACELC explica também o compromisso diário entre Latência (L) e Consistência (C) sem partições.',
        'Sistemas modernos oferecem consistência ajustável por operação.',
      ],
    },
    {
      id: 'mod01-cap06',
      number: '06',
      title: 'Processamento Batch vs. Streaming',
      subtitle: 'Dados limitados (bounded) vs. ilimitados (unbounded), semântica temporal (Event Time vs. Processing Time).',
      definition: [
        'O processamento Batch opera sobre conjuntos finitos e delimitados de dados (bounded datasets) acumulados ao longo de um intervalo (ex.: fecho diário, ficheiros horários), priorizando throughput máximo e eficiência de custo.',
        'O processamento Streaming opera continuamente sobre fluxos potencialmente infinitos de eventos (unbounded streams) à medida que chegam, priorizando baixa latência (milissegundos a segundos) e deteção imediata de padrões.',
      ],
      theory: [
        'Do ponto de vista teórico moderno (modelo Apache Beam / Google Dataflow), o processamento batch é apenas um caso especial de streaming onde o conjunto de dados tem início e fim conhecidos.',
        'No processamento contínuo é crucial distinguir Event Time (instante real em que o evento ocorreu na origem), Ingestion Time (entrada no broker) e Processing Time (instante em que o motor processa o registo). Eventos atrasados (late-arriving data) exigem Watermarks e janelas temporais bem definidas para garantir correção analítica.',
      ],
      technicalDetails: [
        {
          id: 'mod01-cap06-sub01',
          title: 'Janelas Temporais (Windowing) e Watermarks',
          content: [
            'Para agregar fluxos infinitos utilizam-se janelas: Tumbling Windows (janelas fixas sem sobreposição, ex.: a cada 5 minutos), Sliding/Hopping Windows (janelas sobrepostas, ex.: média dos últimos 10 minutos calculada a cada 1 minuto) e Session Windows (agrupadas por períodos de inatividade do utilizador).',
            'Uma Watermark é uma heurística temporal que indica até que instante de Event Time o motor acredita que já recebeu praticamente todos os eventos. Eventos que chegam após a watermark são tratados como late data (podendo atualizar janelas abertas via `allowedLateness` ou seguir para uma saída lateral — side output).',
          ],
        },
        {
          id: 'mod01-cap06-sub02',
          title: 'Compromisso Latência, Custo e Complexidade',
          content: [
            'Pipelines batch podem tirar partido de recursos spot/preemptivos, compressão colunar ótima em blocos grandes e otimizações globais de query plan.',
            'Pipelines streaming mantêm processos residentes 24/7 com estado em memória/discos rápidos (RocksDB) e checkpoints frequentes, exigindo maior maturidade operacional em monitorização de lag e gestão de estado.',
          ],
        },
      ],
      architecture: {
        description: [
          'Enquanto o batch lê partições estáticas de object storage em execuções agendadas, o streaming mantém operadores stateful contínuos ligados a logs particionados com checkpointing periódico.',
        ],
        components: [
          {
            name: 'Motor Batch (Spark Batch / dbt / Snowflake)',
            role: 'Execução agendada (cron/DAG) sobre grandes volumes históricos.',
            details: 'Elevado throughput, fácil re-execução idempotente por data de partição.',
          },
          {
            name: 'Motor Streaming (Apache Flink / Kafka Streams / Spark Structured Streaming)',
            role: 'Avaliação contínua com gestão de estado distribuído e watermarks.',
            details: 'Suporta agregações em janelas e deteção de padrões complexos (CEP).',
          },
        ],
      },
      usageExamples: [
        'Streaming: Deteção de fraude em pagamentos, alertas de anomalias IoT, preços dinâmicos em tempo real.',
        'Batch: Faturação mensal consolidada, fecho contabilístico, treino periódico de modelos de ML sobre histórico de anos.',
      ],
      codeExamples: [
        {
          title: 'Agregação em Janela Temporal com Watermark (PySpark Structured Streaming)',
          language: 'python',
          explanation:
            'Configura uma janela Tumbling de 5 minutos baseada em Event Time com tolerância de 2 minutos para eventos atrasados antes de descartar o estado da janela.',
          code: `from pyspark.sql import functions as F

windowed_metrics = (
    events_stream
    .withWatermark("event_timestamp", "2 minutes")
    .groupBy(
        F.window("event_timestamp", "5 minutes"),
        F.col("service_name")
    )
    .agg(
        F.count("*").alias("request_count"),
        F.expr("percentile_approx(latency_ms, 0.99)").alias("p99_latency_ms")
    )
)`,
        },
      ],
      comparisonTable: {
        title: 'Processamento Batch vs. Micro-Batch vs. Native Streaming',
        headers: ['Parâmetro', 'Batch Tradicional', 'Micro-Batch (Spark SS)', 'Native Streaming (Flink)'],
        rows: [
          ['Latência Típica', 'Minutos a horas', 'Centenas de ms a segundos', 'Milissegundos (< 50ms)'],
          ['Unidade de Execução', 'Dataset completo / partição', 'Mini-lotes em intervalos curtos', 'Evento a evento contínuo'],
          ['Gestão de Estado', 'Transiente por job', 'State store entre micro-batches', 'Stateful contínuo (RocksDB + Chandy-Lamport)'],
          ['Eficiência de Custo', 'Muito alta (computação efémera)', 'Moderada', 'Menor para baixo volume (always-on)'],
        ],
      },
      advantages: [
        'Batch minimiza custos de computação e simplifica reprocessamentos massivos.',
        'Streaming habilita decisões automatizadas em tempo real e reduz o tempo entre ocorrência e ação.',
      ],
      limitations: [
        'Batch introduz latência inerente incompatível com casos de uso operacionais imediatos.',
        'Streaming requer gestão rigorosa de evolução de estado, watermarks e backpressure.',
      ],
      bestPractices: [
        'Adotar streaming apenas quando o valor de negócio exigir latência inferior a alguns minutos; caso contrário, batch frequente é mais simples e barato.',
        'Utilizar sempre Event Time (e nunca Processing Time) para agregações analíticas de negócio.',
      ],
      enterpriseUseCases: [
        'Monitorização em tempo real de redes elétricas inteligentes (Smart Grids) combinada com conciliação tarifária batch noturna.',
      ],
      relatedTechnologies: [
        { name: 'Apache Flink', relationship: 'Motor referência para streaming verdadeiro de baixa latência e estado massivo.' },
        { name: 'Apache Airflow', relationship: 'Orquestrador clássico para cargas de trabalho batch.' },
      ],
      summary: [
        'Batch processa dados limitados com foco em throughput e custo; streaming processa fluxos contínuos com foco em latência.',
        'Event Time + Watermarks garantem resultados determinísticos mesmo quando a rede atrasa mensagens.',
      ],
    },
    {
      id: 'mod01-cap07',
      number: '07',
      title: 'Data Lakes, Data Warehouses e Data Marts',
      subtitle: 'Comparação estrutural, schema-on-write vs. schema-on-read e convergência no paradigma Lakehouse.',
      definition: [
        'Um Data Warehouse (DW) é um repositório centralizado de dados estruturados, limpos e modelados (frequentemente em esquemas estrela/snowflake), otimizado para consultas analíticas SQL de elevado desempenho e Business Intelligence corporativo.',
        'Um Data Lake é um repositório escalável capaz de armazenar vastos volumes de dados estruturados, semi-estruturados (JSON, Avro, logs) e não-estruturados (imagens, áudio, documentos) no seu formato bruto nativo. Um Data Mart é um subconjunto temático de um Data Warehouse focado numa área de negócio específica (ex.: Vendas, RH, Finanças).',
      ],
      theory: [
        'A diferença fundamental reside no momento da aplicação do esquema: o Data Warehouse utiliza Schema-on-Write (os dados têm de ser validados, tipificados e transformados antes de entrar), garantindo qualidade imediata mas menor agilidade para novas fontes. O Data Lake adota Schema-on-Read (os dados são gravados tal como vêm e o esquema é interpretado no momento da leitura).',
        'A ausência de governança nos primeiros Data Lakes originou os "Data Swamps" (pântanos de dados sem catalogação nem qualidade). O conceito moderno de Data Lakehouse combina a flexibilidade e baixo custo de armazenamento do Data Lake com transações ACID, indexação e governança rigorosa de Data Warehouse.',
      ],
      technicalDetails: [
        {
          id: 'mod01-cap07-sub01',
          title: 'Anatomia de um Data Mart (Dependente vs. Independente)',
          content: [
            'Um Data Mart Dependente extrai diretamente os seus dados do Data Warehouse corporativo (arquitetura Hub-and-Spoke de Bill Inmon), assegurando definição única de métricas ("Single Version of Truth").',
            'Um Data Mart Independente consome diretamente sistemas operacionais. Embora rápido de construir para uma unidade de negócio isolada, gera silos de dados e definições inconsistentes entre departamentos se não for governado por dimensões conformadas.',
          ],
        },
        {
          id: 'mod01-cap07-sub02',
          title: 'Armazenamento Colunar e Otimizações Analíticas',
          content: [
            'Tanto Data Warehouses modernos (Snowflake, BigQuery, Redshift) como Data Lakes analíticos (Parquet/ORC) armazenam dados por colunas em vez de por linhas. Isto permite compressão superior (valores semelhantes adjacentes), leitura seletiva apenas das colunas referenciadas no SELECT (Column Pruning) e estatísticas min/max por bloco (Zone Maps / Data Skipping).',
          ],
        },
      ],
      architecture: {
        description: [
          'Numa arquitetura empresarial híbrida, os dados entram no Data Lake (camada Raw), são refinados e carregados para o Data Warehouse corporativo, que por sua vez alimenta Data Marts departamentais ou vistas materializadas para ferramentas de BI.',
        ],
        components: [
          {
            name: 'Data Lake (Object Storage)',
            role: 'Armazenamento económico de todo o histórico bruto e semi-estruturado.',
            details: 'Suporta workloads de Data Science, NLP e reprocessamento histórico.',
          },
          {
            name: 'Enterprise Data Warehouse',
            role: 'Fonte única de verdade modelada para métricas oficiais da empresa.',
            details: 'Imposição estrita de integridade, segurança por linha/coluna (RLS/CLS) e SLAs de consulta.',
          },
          {
            name: 'Data Marts',
            role: 'Vistas ou esquemas especializados por domínio funcional.',
            details: 'Reduzem latência de dashboards executivos e simplificam o acesso para analistas.',
          },
        ],
      },
      usageExamples: [
        'Data Lake para armazenar 10 anos de logs clickstream e imagens médicas para treino de modelos de IA.',
        'Data Warehouse + Data Mart Financeiro para relatórios auditados de P&L e demonstrações trimestrais.',
      ],
      codeExamples: [
        {
          title: 'Criação de Data Mart Departamental via Vista Materializada / Tabela Agregada (SQL)',
          language: 'sql',
          explanation:
            'Exemplifica um Data Mart de Vendas derivado das camadas conformadas do Data Warehouse corporativo, otimizado com clustering para consultas de BI.',
          code: `CREATE OR REPLACE TABLE dm_sales.monthly_revenue_by_region
CLUSTER BY (fiscal_year, region_code)
AS
SELECT
    d.fiscal_year,
    d.fiscal_month,
    g.region_code,
    g.country_name,
    p.category_name,
    COUNT(DISTINCT f.order_id) AS total_orders,
    SUM(f.net_amount_eur)      AS net_revenue_eur,
    SUM(f.margin_eur)          AS gross_margin_eur
FROM edw.fact_sales f
INNER JOIN edw.dim_date d      ON f.date_sk = d.date_sk
INNER JOIN edw.dim_geography g ON f.geo_sk = g.geo_sk
INNER JOIN edw.dim_product p   ON f.product_sk = p.product_sk
GROUP BY 1, 2, 3, 4, 5;`,
        },
      ],
      comparisonTable: {
        title: 'Comparação Técnica: Data Lake vs. Data Warehouse vs. Data Mart vs. Lakehouse',
        headers: ['Característica', 'Data Lake', 'Data Warehouse', 'Data Mart', 'Lakehouse'],
        rows: [
          ['Tipo de Dados', 'Estruturados, semi e não-estruturados', 'Estruturados e relacionais', 'Estruturados (subconjunto)', 'Todos (com governança unificada)'],
          ['Esquema', 'Schema-on-Read', 'Schema-on-Write', 'Schema-on-Write (dimensional)', 'Híbrido com Open Table Formats'],
          ['Custo de Storage', 'Muito baixo (Object Storage)', 'Moderado a elevado', 'Incluído no DW', 'Muito baixo (Object Storage)'],
          ['Utilizadores Típicos', 'Engenheiros de Dados, Data Scientists', 'Analistas de BI, Gestores', 'Equipas funcionais específicas', 'Todos os perfis analíticos'],
        ],
      },
      advantages: [
        'Clareza na separação de responsabilidades entre exploração bruta (Lake) e consumo regulado (Warehouse/Mart).',
      ],
      limitations: [
        'Manter Lake e Warehouse em plataformas separadas gera duplicação de dados e pipelines extra de sincronização.',
      ],
      bestPractices: [
        'Nunca expor o Data Lake bruto diretamente a ferramentas de BI corporativo sem uma camada curada e catalogada.',
        'Construir Data Marts sempre como camadas derivadas do modelo corporativo conformado, evitando silos independentes.',
      ],
      enterpriseUseCases: [
        'Operadoras de telecomunicações que mantêm CDRs e logs de antenas no Data Lake e faturamentos consolidados em Data Marts no DW.',
      ],
      relatedTechnologies: [
        { name: 'Snowflake / BigQuery / Redshift', relationship: 'Plataformas líderes de Data Warehousing cloud.' },
        { name: 'Databricks / Apache Iceberg', relationship: 'Implementações principais do paradigma Lakehouse.' },
      ],
      summary: [
        'Data Lakes privilegiam flexibilidade e dados brutos (Schema-on-Read); Data Warehouses privilegiam estrutura, desempenho SQL e governança (Schema-on-Write).',
        'Data Marts focam um domínio específico de negócio para acelerar consultas e isolar acessos.',
        'O Lakehouse unifica ambos os mundos num único armazenamento aberto e transacional.',
      ],
    },
    {
      id: 'mod01-cap08',
      number: '08',
      title: 'Arquiteturas Lambda e Kappa',
      subtitle: 'Processamento híbrido em duas camadas vs. pipeline unificado baseado em log imutável.',
      definition: [
        'A Arquitetura Lambda, proposta por Nathan Marz, combina duas vias paralelas de processamento para equilibrar latência, throughput e tolerância a falhas: uma Batch Layer (que processa todo o histórico com alta precisão) e uma Speed Layer (que processa apenas dados recentes em streaming para baixa latência), convergindo numa Serving Layer.',
        'A Arquitetura Kappa, proposta por Jay Kreps, simplifica este desenho eliminando a Batch Layer separada: todo o processamento é executado numa única via de streaming alimentada por um log distribuído imutável (como Apache Kafka) com retenção suficiente para reprocessamento histórico.',
      ],
      theory: [
        'A motivação original da Arquitetura Lambda era compensar a imaturidade histórica dos motores de streaming, que frequentemente apresentavam resultados aproximados ou perda de precisão. Assim, a Speed Layer fornecia visibilidade imediata e a Batch Layer corrigia periodicamente a verdade absoluta.',
        'Contudo, manter duas bases de código distintas (ex.: Spark Batch em SQL/Python e Storm/Flink em Java) para implementar a mesma lógica de negócio cria divergências subtis e duplica o esforço de manutenção. A Arquitetura Kappa resolve isto tratando o reprocessamento histórico simplesmente como a leitura de um tópico Kafka desde o offset 0 por uma nova versão do job de streaming em paralelo.',
      ],
      technicalDetails: [
        {
          id: 'mod01-cap08-sub01',
          title: 'Fluxo de Reprocessamento na Arquitetura Kappa',
          content: [
            'Quando uma regra de negócio muda na Arquitetura Kappa: (1) Lança-se a versão N+1 da aplicação de streaming ligada ao mesmo log de entrada desde o início (offset 0) e escrevendo para uma nova tabela/índice de saída B; (2) A versão N continua a servir tráfego em produção a partir da tabela A; (3) Assim que a versão N+1 apanha o tempo real (lag próximo de zero), o router alterna o tráfego de leitura de A para B e desliga-se a versão N.',
          ],
        },
        {
          id: 'mod01-cap08-sub02',
          title: 'Quando Lambda Continua Relevante',
          content: [
            'Apesar da elegância do modelo Kappa, a Arquitetura Lambda (ou variantes modernas no Lakehouse) mantém-se útil quando os algoritmos batch são intrinsecamente globais e não incrementais (ex.: treino de modelos complexos de Machine Learning, PageRank em grafos massivos ou conciliações complexas de múltiplos anos onde reter tudo num tópico Kafka seria proibitivo).',
          ],
        },
      ],
      architecture: {
        description: [
          'Comparação visual entre a bifurcação de pipelines na Arquitetura Lambda e o pipeline linear unificado sobre log distribuído na Arquitetura Kappa.',
        ],
        diagramId: 'lambda-vs-kappa',
        components: [
          {
            name: 'Batch Layer (Lambda)',
            role: 'Armazenamento mestre imutável e recálculo periódico de Batch Views.',
            details: 'Garante correção absoluta e absorve dados atrasados sem complexidade de watermarks.',
          },
          {
            name: 'Speed Layer (Lambda)',
            role: 'Cálculo incremental de Real-Time Views para cobrir o delta desde o último batch.',
            details: 'Exige fusão em tempo de consulta na Serving Layer.',
          },
          {
            name: 'Immutable Event Log + Stream Engine (Kappa)',
            role: 'Fonte única de verdade para tempo real e replay histórico.',
            details: 'Kafka com Tiered Storage ou retenção longa alimentando Flink/Kafka Streams.',
          },
        ],
      },
      usageExamples: [
        'Kappa: Plataforma de monitorização de cliques e atribuição de anúncios onde toda a lógica é expressa como agregações em janela sobre eventos.',
        'Lambda: Sistema de risco de crédito onde alertas imediatos correm em streaming e recálculos atuariais pesados correm em batch noturno.',
      ],
      codeExamples: [
        {
          title: 'Configuração de Tópico Kafka com Tiered Storage para Viabilizar Arquitetura Kappa',
          language: 'properties',
          explanation:
            'Propriedades de tópico Kafka configuradas para retenção prolongada em Object Storage remoto (KIP-405), permitindo replay histórico económico sem sobrecarregar discos locais dos brokers.',
          code: `# Tópico imutável de eventos de domínio para replay Kappa
retention.ms=31536000000
local.retention.ms=604800000
remote.storage.enable=true
cleanup.policy=delete
compression.type=zstd
min.insync.replicas=2`,
        },
      ],
      comparisonTable: {
        title: 'Lambda vs. Kappa',
        headers: ['Critério', 'Arquitetura Lambda', 'Arquitetura Kappa'],
        rows: [
          ['Pilhas Tecnológicas', 'Duas (Motor Batch + Motor Streaming)', 'Uma (Motor Streaming unificado)'],
          ['Manutenção de Código', 'Duplicada (risco de divergência lógica)', 'Única (mesma lógica para histórico e real-time)'],
          ['Reprocessamento', 'Nativo e eficiente na Batch Layer', 'Via replay do log (exige retenção longa/Tiered Storage)'],
          ['Complexidade de Queries', 'Exige merge entre Batch View e Speed View', 'Leitura direta de uma única Serving View'],
        ],
      },
      advantages: [
        'Lambda oferece elevada segurança e simplicidade na camada batch para cálculos não-incrementais.',
        'Kappa reduz para metade o código mantido e elimina bugs de inconsistência entre batch e streaming.',
      ],
      limitations: [
        'Lambda sofre de duplicação operacional e lógica entre equipas.',
        'Kappa exige um log de entrada altamente durável com capacidade de retenção ou backup económico para replay.',
      ],
      bestPractices: [
        'Preferir Kappa (ou motores unificados Batch+Streaming como Apache Flink / Spark Structured Streaming) sempre que a lógica de transformação puder ser expressa como fluxo contínuo.',
        'Ativar Tiered Storage ou arquivamento sincronizado para suportar replays eficientes em Kappa.',
      ],
      enterpriseUseCases: [
        'Sistemas de telemetria financeira e monitorização de fraudes baseados integralmente em Kafka + Flink (Kappa).',
      ],
      relatedTechnologies: [
        { name: 'Apache Kafka Tiered Storage', relationship: 'Torna economicamente viável reter anos de eventos para replay Kappa.' },
        { name: 'Apache Flink', relationship: 'Motor unificado que executa exatamente o mesmo código em modo batch ou streaming.' },
      ],
      summary: [
        'Lambda separa processamento em Batch Layer (precisão) e Speed Layer (baixa latência), unindo resultados na Serving Layer.',
        'Kappa elimina a Batch Layer separada usando um único pipeline streaming sobre um log imutável reprocessável.',
      ],
    },
    {
      id: 'mod01-cap09',
      number: '09',
      title: 'Integração de Múltiplas Fontes de Dados',
      subtitle: 'Padrões de integração, federação de queries, virtualização, APIs, CDC e resolução de entidades.',
      definition: [
        'A integração de múltiplas fontes de dados consiste no conjunto de processos arquiteturais e técnicas que combinam dados provenientes de sistemas heterogéneos — bases de dados relacionais, APIs SaaS, ficheiros planos, streams de eventos e sistemas legados — numa visão unificada, coerente e semanticamente alinhada.',
      ],
      theory: [
        'Existem três abordagens estruturais principais: Consolidação Física (ETL/ELT centralizado num Lakehouse/DW), Virtualização / Federação de Dados (motores como Trino ou Denodo consultam fontes remotas em tempo real sem mover dados previamente) e Propagação por Eventos (sincronização assíncrona entre domínios via CDC e brokers).',
        'O maior desafio técnico raramente é a conectividade de transporte, mas sim a integração semântica: reconciliar fusos horários, moedas, codificações de caracteres, formatos de data e chaves de negócio incompatíveis entre sistemas distintos (Entity Resolution / Master Data Management).',
      ],
      technicalDetails: [
        {
          id: 'mod01-cap09-sub01',
          title: 'Consolidação Física vs. Federação de Queries',
          content: [
            'A federação (ex.: Trino a fazer JOIN entre PostgreSQL, Elasticsearch e S3) evita duplicação e mostra dados frescos instantaneamente, mas sujeita os sistemas transacionais de origem a carga analítica imprevisível e sofre com latência de rede durante junções distribuídas.',
            'A consolidação física isola as fontes operacionais, permite pré-indexação e compressão colunar, sendo a escolha padrão para análises pesadas recorrentes.',
          ],
        },
        {
          id: 'mod01-cap09-sub02',
          title: 'Master Data Management (MDM) e Golden Records',
          content: [
            'Quando um cliente existe simultaneamente no CRM (Salesforce), no ERP (SAP) e na plataforma de e-commerce com identificadores locais diferentes, a camada de integração aplica regras determinísticas (NIF, email normalizado) e probabilísticas (fuzzy matching) para gerar um Golden Record com um identificador corporativo único (`master_customer_id`).',
          ],
        },
      ],
      architecture: {
        description: [
          'Uma camada de integração robusta combina conectores padronizados, uma área de staging para normalização sintática e um módulo de conformidade semântica antes da exposição analítica.',
        ],
        components: [
          {
            name: 'Conectores Padronizados (Airbyte / Kafka Connect / Fivetran)',
            role: 'Abstração de protocolos proprietários, paginação de APIs e rate limits.',
            details: 'Garantem extração incremental por cursor ou CDC.',
          },
          {
            name: 'Federated Query Engine (Trino / Starburst)',
            role: 'Execução distribuída de SQL sobre múltiplas fontes heterogéneas.',
            details: 'Aplica predicate pushdown para minimizar transferência de dados pela rede.',
          },
          {
            name: 'Camada MDM / Crosswalk Mapping',
            role: 'Mapeamento de chaves locais (`crm_id`, `erp_id`) para chaves mestras únicas.',
            details: 'Preserva linhagem e regras de sobrevivência de atributos (survivorship rules).',
          },
        ],
      },
      usageExamples: [
        'Integração diária de campanhas Google Ads, faturação ERP e eventos de aplicação móvel para cálculo de CAC e LTV.',
      ],
      codeExamples: [
        {
          title: 'Query Federada Multi-Fonte em Trino (PostgreSQL + Data Lake Iceberg)',
          language: 'sql',
          explanation:
            'Demonstra uma consulta SQL única que cruza dados transacionais em tempo real de um catálogo PostgreSQL com histórico analítico massivo armazenado em Apache Iceberg.',
          code: `SELECT
    pg_cust.customer_segment,
    COUNT(DISTINCT ice_ord.order_id) AS historical_orders,
    SUM(ice_ord.total_amount)        AS total_spent_eur
FROM postgresql_crm.public.customers AS pg_cust
INNER JOIN iceberg_lake.silver.orders AS ice_ord
    ON pg_cust.customer_id = ice_ord.customer_id
WHERE ice_ord.created_at >= TIMESTAMP '2026-01-01 00:00:00'
GROUP BY pg_cust.customer_segment
ORDER BY total_spent_eur DESC;`,
        },
      ],
      advantages: [
        'Visão 360 graus das entidades organizacionais através de sistemas anteriormente isolados.',
        'Redução de inconsistências entre relatórios de departamentos distintos.',
      ],
      limitations: [
        'Alterações não comunicadas nas APIs ou esquemas de origem podem interromper integrações frágeis.',
        'Queries federadas em excesso degradam sistemas transacionais se não houver controlo de concorrência.',
      ],
      bestPractices: [
        'Normalizar todos os timestamps para UTC e padronizar códigos ISO (ISO-4217 moedas, ISO-3166 países) logo na camada Silver.',
        'Implementar tabelas de crosswalk explícitas para mapeamento entre identificadores de múltiplas origens.',
      ],
      enterpriseUseCases: [
        'Consolidação pós-fusão e aquisição (M&A) de duas empresas com ERPs e CRMs distintos numa plataforma analítica comum.',
      ],
      relatedTechnologies: [
        { name: 'Trino', relationship: 'Motor SQL federado de alto desempenho para múltiplos catálogos.' },
        { name: 'Kafka Connect / Airbyte', relationship: 'Ecossistemas de conectores para ingestão declarativa multi-fonte.' },
      ],
      summary: [
        'Integrar múltiplas fontes exige resolver tanto transporte físico como alinhamento semântico de chaves e formatos.',
        'Consolidação física protege sistemas transacionais; federação é útil para exploração ágil sem cópia.',
      ],
    },
    {
      id: 'mod01-cap10',
      number: '10',
      title: 'Observabilidade e Monitorização de Sistemas Analíticos',
      subtitle: 'Os 5 pilares da Data Observability, SLIs/SLOs de dados, deteção de anomalias e linhagem.',
      definition: [
        'Enquanto a monitorização tradicional verifica se um servidor ou job está "ligado" ou falhou com código de erro, a Observabilidade de Dados (Data Observability) avalia continuamente a saúde, precisão, pontualidade e integridade dos próprios dados ao longo de todo o seu ciclo de vida nos pipelines analíticos.',
      ],
      theory: [
        'Uma plataforma analítica pode executar todos os seus jobs com estado verde ("Success") e ainda assim entregar tabelas vazias, registos duplicados ou valores corrompidos devido a alterações silenciosas na origem.',
        'A Data Observability estrutura-se em cinco pilares fundamentais: Freshness (frescura/pontualidade dos dados), Distribution (distribuição estatística de valores e nulos), Volume (contagem de linhas esperada), Schema (alterações de colunas ou tipos) e Lineage (rastreamento de dependências upstream e downstream).',
      ],
      technicalDetails: [
        {
          id: 'mod01-cap10-sub01',
          title: 'SLIs, SLOs e Circuit Breakers de Dados',
          content: [
            'Um SLI (Service Level Indicator) para dados mede grandezas objetivas como "atraso máximo de ingestão em minutos" ou "percentagem de chaves não nulas". O SLO (Service Level Objective) define a meta operacional (ex.: 99.5% das execuções concluídas antes das 07:00 UTC).',
            'Aplicando o conceito de Data Circuit Breaker (padrão Write-Audit-Publish — WAP): os dados são escritos num branch/staging temporário, passam por testes automatizados de qualidade e volume, e só são promovidos (Publish) à tabela de produção se todos os critérios passarem.',
          ],
        },
        {
          id: 'mod01-cap10-sub02',
          title: 'Linhagem (Data Lineage) e Análise de Impacto',
          content: [
            'O grafo de linhagem regista a nível de tabela e de coluna (column-level lineage) como cada campo Gold é calculado a partir das origens Bronze. Padrões abertos como OpenLineage permitem que Spark, Airflow e dbt emitam eventos padronizados de execução para ferramentas de catálogo.',
          ],
        },
      ],
      architecture: {
        description: [
          'Coletores de metadados e agentes de validação intersetam eventos de execução dos orquestradores e calculam perfis estatísticos sobre tabelas analíticas, enviando métricas e alertas para sistemas de observabilidade.',
        ],
        components: [
          {
            name: 'Emissor de Lineage (OpenLineage / Marquez)',
            role: 'Captura automática de inputs, outputs e versões de código por cada execução de job.',
            details: 'Constrói grafo de dependências ponta-a-ponta.',
          },
          {
            name: 'Motor de Qualidade & Profiling (Great Expectations / Soda / dbt tests)',
            role: 'Avaliação declarativa de asserções sobre frescura, unicidade e intervalos.',
            details: 'Bloqueia publicação ou envia alertas em caso de desvio.',
          },
          {
            name: 'Stack de Métricas Operacionais (Prometheus + Grafana)',
            role: 'Monitorização de infraestrutura, consumer lag, memória JVM e tempo de execução de DAGs.',
            details: 'Correlaciona anomalias nos dados com incidentes de infraestrutura.',
          },
        ],
      },
      usageExamples: [
        'Deteção automática de queda súbita de 60% no volume de transações de um país antes que os dashboards executivos apresentem números errados.',
        'Análise de impacto automática antes de remover uma coluna num serviço produtor para identificar quais relatórios BI dependem dela.',
      ],
      codeExamples: [
        {
          title: 'Contrato de Observabilidade e Testes de Qualidade em dbt (YAML)',
          language: 'yaml',
          explanation:
            'Define asserções automáticas de frescura, integridade referencial, valores aceites e limiares de volume executados antes da exposição dos dados aos consumidores.',
          code: `version: 2

sources:
  - name: raw_payments
    loaded_at_field: _ingested_at
    freshness:
      warn_after: { count: 30, period: minute }
      error_after: { count: 2, period: hour }
    tables:
      - name: transactions

models:
  - name: gold_daily_settlements
    columns:
      - name: settlement_id
        tests:
          - unique
          - not_null
      - name: status
        tests:
          - accepted_values:
              values: ['SETTLED', 'PENDING', 'REVERSED']
      - name: total_amount_eur
        tests:
          - not_null`,
        },
      ],
      advantages: [
        'Redução drástica do Time-to-Detect (TTD) e Time-to-Resolve (TTR) em incidentes silenciosos de dados.',
        'Aumento da confiança das equipas de negócio nos indicadores analíticos.',
      ],
      limitations: [
        'Excesso de alertas sem calibração gera fadiga operacional (alert fatigue).',
        'Profiling estatístico frequente em tabelas massivas consome recursos de computação adicionais.',
      ],
      bestPractices: [
        'Adotar o padrão Write-Audit-Publish para isolar dados corrompidos antes de atingirem dashboards.',
        'Monitorizar metadados leves (contagem de partições, timestamps, tamanho de ficheiros) antes de correr scans completos caros.',
      ],
      enterpriseUseCases: [
        'Plataformas regulatórias bancárias (BCBS 239) que exigem rastreabilidade comprovada e controlos de qualidade em toda a cadeia de risco.',
      ],
      relatedTechnologies: [
        { name: 'OpenLineage', relationship: 'Especificação aberta para recolha padronizada de linhagem de pipelines.' },
        { name: 'Prometheus & Grafana', relationship: 'Visualização unificada de métricas operacionais de pipelines e clusters.' },
      ],
      summary: [
        'Data Observability vai além do estado de execução dos jobs, garantindo frescura, volume, distribuição, esquema e linhagem.',
        'O padrão Write-Audit-Publish previne a propagação de dados corrompidos até ao consumidor final.',
      ],
    },
    {
      id: 'mod01-cap11',
      number: '11',
      title: 'Data Lakehouse (Apache Iceberg / Delta Lake) e Data Mesh',
      subtitle: 'Open Table Formats com transações ACID sobre Object Storage, Time Travel, compactação e descentralização por domínios Data Mesh.',
      definition: [
        'O Data Lakehouse é uma arquitetura que combina o armazenamento económico em Object Storage (S3/ADLS/GCS) e suporte multi-formato do Data Lake com transações ACID, controlo de esquema, Time Travel e indexação de metadados típicos de um Data Warehouse, através de Open Table Formats como Apache Iceberg, Delta Lake e Apache Hudi.',
        'Data Mesh é um paradigma sociotécnico organizacional (proposto por Zhamak Dehghani) que descentraliza a responsabilidade pelos dados analíticos para as equipas de domínio que os produzem, tratando os dados como produtos governados sobre uma plataforma self-service.',
      ],
      theory: [
        'Em Data Lakes Hive tradicionais sobre Parquet, as transações não eram atómicas (`INSERT OVERWRITE` falhado deixava partições corrompidas), listar milhões de ficheiros em S3 (`LIST` API) era lento e operações `UPDATE/DELETE` (exigidas por RGPD ou CDC) requeriam reescrever partições inteiras.',
        'Formatos como o Apache Iceberg introduzem uma camada de catálogo atómico + árvore hierárquica de metadados (Metadata File -> Manifest List -> Manifest Files com estatísticas min/max por coluna -> ficheiros Parquet). Leitores veem um snapshot consistente imutável, enquanto escritores concorrentes usam Optimistic Concurrency Control (OCC) via swap atómico do ponteiro do catálogo.',
      ],
      technicalDetails: [
        {
          id: 'mod01-cap11-sub01',
          title: 'Time Travel, Hidden Partitioning e Compactação',
          content: [
            'Time Travel permite consultar exatamente o estado da tabela num snapshot passado (`FOR SYSTEM_TIME AS OF`), essencial para auditoria, reprodutibilidade de modelos ML e rollback instantâneo.',
            'Hidden Partitioning (Iceberg) calcula transformações de partição (`days(event_ts)`, `bucket(16, user_id)`) nos metadados sem obrigar o analista a filtrar manualmente por colunas derivadas.',
            'Compactação periódica (`rewrite_data_files`) funde milhares de ficheiros pequenos gerados por ingestão streaming em ficheiros Parquet ótimos (128–512 MB) mantendo leituras rápidas.',
          ],
        },
        {
          id: 'mod01-cap11-sub02',
          title: 'Os 4 Princípios do Data Mesh',
          content: [
            '1. Domain-Oriented Ownership: cada domínio (Pagamentos, Logística) é dono dos seus Data Products.',
            '2. Data as a Product: dados expostos com SLA, documentação, esquemas estáveis e qualidade garantida.',
            '3. Self-Serve Data Platform: equipa de plataforma fornece infraestrutura abstrata (Iceberg, catálogo, CI/CD) para reduzir atrito.',
            '4. Federated Computational Governance: padrões globais automáticos (interoperabilidade, RGPD, tags PII) aplicados transversalmente.',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura em camadas de uma tabela Apache Iceberg no Lakehouse: Catálogo Atómico -> Metadados Snapshot -> Manifests com Pruning -> Ficheiros Parquet em S3.',
        ],
        components: [
          {
            name: 'Catalog (REST / Polaris / Unity / Glue)',
            role: 'Mantém o ponteiro atómico para o ficheiro de metadados atual de cada tabela.',
            details: 'Garante isolamento Serializable/Snapshot entre múltiplos motores (Spark, Trino, Flink).',
          },
          {
            name: 'Metadata & Manifests (Min/Max Pruning)',
            role: 'Armazena estatísticas de cada ficheiro Parquet permitindo saltar 95% dos ficheiros antes de os abrir.',
            details: 'Suporta Schema Evolution seguro por IDs de coluna (sem quebrar dados antigos).',
          },
          {
            name: 'Data Files & Delete Files (MoR vs CoW)',
            role: 'Copy-on-Write reescreve ficheiro afetado na escrita; Merge-on-Read grava ficheiros delta de delete rápidos.',
            details: 'MoR acelera CDC/streaming; CoW maximiza velocidade de leitura BI.',
          },
        ],
      },
      usageExamples: [
        'Consulta histórica (Time Travel), merge incremental CDC e manutenção de compactação numa tabela Apache Iceberg via Spark SQL.',
      ],
      codeExamples: [
        {
          title: 'Operações ACID, Time Travel e Compactação em Apache Iceberg (SQL)',
          language: 'sql',
          explanation:
            'Demonstra criação de tabela Iceberg com Hidden Partitioning, atualização transacional MERGE, consulta histórica e compactação de ficheiros pequenos.',
          code: `CREATE TABLE lakehouse.silver.orders (
    order_id     BIGINT,
    customer_id  BIGINT,
    status       STRING,
    total_eur    DECIMAL(12,2),
    updated_at   TIMESTAMP
)
USING iceberg
PARTITIONED BY (days(updated_at), bucket(16, customer_id))
TBLPROPERTIES (
    'write.delete.mode' = 'merge-on-read',
    'write.update.mode' = 'merge-on-read',
    'format-version' = '2'
);

-- Time Travel para auditar estado exato antes de um incidente
SELECT status, COUNT(*)
FROM lakehouse.silver.orders TIMESTAMP AS OF '2026-11-18 09:00:00'
GROUP BY status;

-- Manutenção: compactar ficheiros pequenos e expirar snapshots antigos (> 7 dias)
CALL lakehouse.system.rewrite_data_files(table => 'silver.orders');
CALL lakehouse.system.expire_snapshots(table => 'silver.orders', older_than => TIMESTAMP '2026-11-11 00:00:00');`,
        },
      ],
      comparisonTable: {
        title: 'Comparativo de Open Table Formats no Lakehouse',
        headers: ['Capacidade', 'Apache Iceberg', 'Delta Lake', 'Apache Hudi'],
        rows: [
          ['Foco Principal', 'Agnóstico de motor (Trino, Spark, Flink, Snowflake)', 'Forte ecossistema Spark/Databricks + UniForm', 'Upserts rápidos de baixa latência (Copy-on-Write / MoR)'],
          ['Hidden Partitioning', 'Nativo por expressões de coluna', 'Suportado via Liquid Clustering (versões recentes)', 'Baseado em chaves de partição/record key'],
          ['Schema Evolution', 'Por Field IDs únicos (seguro em renomeações)', 'Suportado via column mapping', 'Via Avro schema evolution'],
        ],
      },
      advantages: [
        'Elimina vendor lock-in de formatos proprietários permitindo que Spark, Trino, Flink e DuckDB partilhem exatamente os mesmos dados ACID em S3.',
      ],
      limitations: [
        'Exige rotinas regulares de manutenção (compactação de ficheiros pequenos, remoção de ficheiros órfãos e expiração de snapshots).',
      ],
      bestPractices: [
        'Agendar `rewrite_data_files` e `expire_snapshots` periodicamente para manter performance de metadados e leitura.',
        'Adotar Data Mesh apenas quando a organização tem maturidade de plataforma self-service; caso contrário resulta em silos fragmentados ("Data Mess").',
      ],
      enterpriseUseCases: [
        'Plataforma de dados bancária substituindo pipelines separados Lake+DW por um Lakehouse Iceberg único acedido por Trino (BI) e Spark (ML).',
      ],
      relatedTechnologies: [
        { name: 'Trino / DuckDB / Apache Polaris', relationship: 'Motores SQL e catálogos abertos REST compatíveis nativamente com Iceberg.' },
      ],
      summary: [
        'Apache Iceberg e Delta Lake trazem transações ACID, Time Travel e Schema Evolution para Object Storage económico.',
        'Data Mesh descentraliza propriedade dos dados para domínios sob governança federada e plataforma self-service.',
      ],
    },
  ],
};
