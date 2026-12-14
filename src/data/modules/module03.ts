import { ModuleData } from '../../types/knowledge';

export const module03: ModuleData = {
  id: 'apache-kafka',
  number: '03',
  slug: 'apache-kafka',
  title: 'Apache Kafka e Streaming',
  shortTitle: 'Apache Kafka',
  domain: 'streaming-processamento',
  domainLabel: 'Streaming & Processamento',
  iconName: 'Radio',
  description:
    'Arquitetura interna do Apache Kafka: Brokers, Topics, Partitions, Replication, ISR, garantias de entrega, Consumer Groups, Kafka Connect, Kafka Streams e integração Debezium.',
  objectives: [
    'Compreender a arquitetura distribuída do Kafka: log imutável append-only, Brokers, KRaft e Zero-Copy.',
    'Dominar Partitions, Replication Factor, Leader/Followers, In-Sync Replicas (ISR) e `acks`.',
    'Explicar garantias de entrega (At-most-once, At-least-once, Exactly-once) e gestão de Offsets em Consumer Groups.',
    'Integrar sistemas externos com Kafka Connect/Debezium, processar fluxos com Kafka Streams e monitorizar Consumer Lag.',
  ],
  chapters: [
    {
      id: 'mod03-cap01',
      number: '01',
      title: 'Conceitos Fundamentais do Apache Kafka',
      subtitle: 'Distributed Commit Log, imutabilidade, Page Cache, Zero-Copy e transição ZooKeeper para KRaft.',
      definition: [
        'O Apache Kafka é uma plataforma distribuída de streaming de eventos de elevado débito e baixa latência, arquitetada em torno de um registo de transações distribuído, particionado, replicado e imutável (Distributed Commit Log).',
        'Ao contrário das filas de mensagens tradicionais (como RabbitMQ/JMS) que eliminam a mensagem assim que um consumidor a confirma, o Kafka persiste os registos em disco sequencialmente durante uma janela de retenção configurável (por tempo ou tamanho), permitindo múltiplos consumidores independentes lerem os mesmos dados ao seu próprio ritmo ou reprocessarem o histórico.',
      ],
      theory: [
        'O desempenho extraordinário do Kafka advém de três decisões de engenharia de sistemas: (1) Escrita estritamente sequencial em disco (append-only), cujo débito rivaliza com memória RAM em discos modernos; (2) Delegação de caching ao Page Cache do kernel Linux em vez da heap da JVM, evitando pausas graves de Garbage Collection; (3) Transferência Zero-Copy via chamada de sistema `sendfile()`, enviando bytes diretamente do Page Cache para a placa de rede sem cópias desnecessárias pelo user-space.',
        'Nas versões modernas (Kafka 3.3+ e 4.0), o Apache ZooKeeper foi substituído pelo protocolo nativo KRaft (Kafka Raft Metadata Mode), consolidando a gestão de metadados e eleição de controladores dentro do próprio cluster Kafka através de um tópico interno de consenso Raft (`@metadata`).',
      ],
      technicalDetails: [
        {
          id: 'mod03-cap01-sub01',
          title: 'Estrutura Física de Segmentos e Índices',
          content: [
            'Cada partição no disco de um Broker é dividida em ficheiros de segmento (`.log`, por omissão até 1 GB), acompanhados por um índice de offsets (`.index`) e um índice temporal (`.timeindex`). Esta organização permite localizar rapidamente qualquer offset ou timestamp por pesquisa binária e aplicar políticas de retenção simplesmente apagando ou compactando segmentos antigos fechados.',
          ],
        },
      ],
      architecture: {
        description: [
          'Visão global da arquitetura interna de um cluster Apache Kafka em modo KRaft, ilustrando Producers, Brokers, Partições replicadas e Consumer Groups.',
        ],
        diagramId: 'kafka-architecture',
        components: [
          {
            name: 'KRaft Controllers (Quorum)',
            role: 'Eleição de líderes de partição, gestão de configurações de tópicos e registo de brokers ativos.',
            details: 'Elimina a dependência externa operacional do Apache ZooKeeper.',
          },
          {
            name: 'Kafka Brokers',
            role: 'Receção de lotes de escrita, replicação entre pares e serviço de leituras sequenciais.',
            details: 'Escaláveis horizontalmente em clusters de dezenas a centenas de nós.',
          },
          {
            name: 'Page Cache & Disk Segments',
            role: 'Persistência ordenada por partição e leitura Zero-Copy.',
            details: 'Consumidores atualizados leem diretamente da memória Page Cache sem atingir o disco físico.',
          },
        ],
      },
      usageExamples: [
        'Backbone central de eventos empresariais conectando microsserviços operacionais, Data Lakes e motores de deteção de anomalias.',
      ],
      codeExamples: [
        {
          title: 'Configuração Essencial de Broker Kafka em Modo KRaft (server.properties)',
          language: 'properties',
          explanation:
            'Configuração moderna sem ZooKeeper definindo o nó em modo combinado/dedicado KRaft, diretórios de logs e replicação segura dos tópicos internos.',
          code: `process.roles=broker,controller
node.id=1
controller.quorum.voters=1@kafka-1:9093,2@kafka-2:9093,3@kafka-3:9093
listeners=PLAINTEXT://:9092,CONTROLLER://:9093
inter.broker.listener.name=PLAINTEXT
controller.listener.names=CONTROLLER

log.dirs=/var/lib/kafka/data
num.partitions=6
default.replication.factor=3
min.insync.replicas=2
offsets.topic.replication.factor=3
transaction.state.log.replication.factor=3
transaction.state.log.min.isr=2`,
        },
      ],
      comparisonTable: {
        title: 'Apache Kafka vs. Message Brokers Tradicionais (RabbitMQ)',
        headers: ['Característica', 'Apache Kafka', 'Message Broker Clássico (RabbitMQ)'],
        rows: [
          ['Modelo de Armazenamento', 'Log imutável retido por tempo/tamanho', 'Fila transiente; apaga após ACK'],
          ['Modelo de Consumo', 'Pull-based (consumidor controla ritmo)', 'Push-based (broker empurra com prefetch)'],
          ['Reprocessamento / Replay', 'Nativo (basta recuar o offset)', 'Impossível após confirmação'],
          ['Routing Complexo', 'Simples (tópico + chave de partição)', 'Avançado (Exchanges Direct, Topic, Headers)'],
        ],
      },
      advantages: [
        'Throughput de milhões de mensagens por segundo com durabilidade replicada.',
        'Múltiplos consumidores heterogéneos leem o mesmo fluxo sem interferência mútua.',
      ],
      limitations: [
        'Não foi desenhado como base de dados para pesquisas ad-hoc por atributos arbitrários.',
        'Rebalanceamentos mal configurados podem pausar temporariamente o consumo.',
      ],
      bestPractices: [
        'Utilizar o modo KRaft em todos os novos clusters.',
        'Reservar memória RAM do servidor para o Page Cache do SO (tipicamente limitar a JVM Heap do Kafka a 6–8 GB e deixar o restante para o Linux Page Cache).',
      ],
      enterpriseUseCases: [
        'Agregação de eventos financeiros, telemetria de frotas em tempo real e integração assíncrona entre sistemas legados e cloud.',
      ],
      relatedTechnologies: [
        { name: 'KRaft', relationship: 'Protocolo nativo baseado em Raft que gere metadados do cluster Kafka.' },
        { name: 'Apache Flink / Spark', relationship: 'Motores que consomem paralelamente partições Kafka.' },
      ],
      summary: [
        'Kafka é um log distribuído persistente e não apenas uma fila volátil.',
        'Escrita sequencial, Page Cache e Zero-Copy explicam a sua performance elevada.',
        'KRaft substitui o ZooKeeper simplificando a arquitetura operacional.',
      ],
    },
    {
      id: 'mod03-cap02',
      number: '02',
      title: 'Producers, Consumers e Brokers',
      subtitle: 'Ciclo de envio em lote, Partitioners, Serializadores, ciclo Poll() e Heartbeats.',
      definition: [
        'Os Producers são aplicações clientes que publicam registos para tópicos Kafka. Os Brokers são os servidores do cluster que armazenam partições e servem pedidos de escrita e leitura. Os Consumers são aplicações clientes que subscrevem tópicos e puxam (pull) lotes de registos para processamento.',
      ],
      theory: [
        'Um Producer não envia cada mensagem individualmente pela rede. A biblioteca cliente acumula registos num buffer interno em memória organizado por partição (`RecordAccumulator`), aguarda até preencher `batch.size` ou expirar `linger.ms`, comprime o lote e envia-o assincronamente numa única chamada TCP ao Broker Líder da respetiva partição.',
        'A escolha da partição destino é determinada pelo Partitioner: se a mensagem tiver `key` nula, aplica Sticky Partitioning (enche um lote numa partição antes de rodar para eficiência de compressão); se tiver `key` não nula, aplica `murmur2(key) % num_partitions`, garantindo que todos os eventos da mesma chave vão para a mesma partição e preservam ordem estrita.',
      ],
      technicalDetails: [
        {
          id: 'mod03-cap02-sub01',
          title: 'Ciclo de Vida do Consumer e Thread de Heartbeat',
          content: [
            'O Consumer executa um loop contínuo `poll()`, solicitando lotes até `max.poll.records` ao Broker Líder. Em paralelo, uma thread em segundo plano envia heartbeats periódicos (`heartbeat.interval.ms`) ao Group Coordinator.',
            'Se o processamento entre chamadas `poll()` exceder `max.poll.interval.ms` (ex.: por causa de uma chamada síncrona lenta a uma BD externa), o Broker assume que o consumidor bloqueou e expulsa-o do grupo, desencadeando um rebalanceamento.',
          ],
        },
      ],
      architecture: {
        description: [
          'Os clientes Kafka comunicam diretamente com o Broker Líder de cada partição após obterem os metadados iniciais do cluster através dos `bootstrap.servers`.',
        ],
        components: [
          {
            name: 'Serializer & RecordAccumulator (Producer)',
            role: 'Conversão para bytes e agrupamento eficiente em lotes por partição.',
            details: 'Minimiza syscalls e maximiza taxa de compressão.',
          },
          {
            name: 'Network Thread & I/O Threads (Broker)',
            role: 'Receção de pedidos via Selector NIO, validação e escrita nos segmentos de disco.',
            details: 'Utiliza padrão Reactor assíncrono.',
          },
          {
            name: 'Fetcher & Coordinator Client (Consumer)',
            role: 'Busca paralela de dados das partições atribuídas e gestão de pertença ao grupo.',
            details: 'Controlado por `fetch.min.bytes`, `max.poll.records` e `max.poll.interval.ms`.',
          },
        ],
      },
      usageExamples: [
        'Producer em serviço de checkout publicando eventos particionados por `customer_id` para garantir ordem cronológica das alterações de estado do mesmo cliente.',
      ],
      codeExamples: [
        {
          title: 'Exemplo de Producer e Consumer Robustos em Python (confluent-kafka)',
          language: 'python',
          explanation:
            'Demonstra produção com callback de entrega assíncrono usando chave de particionamento e consumo com commit manual após processamento.',
          code: `from confluent_kafka import Producer, Consumer

# Producer com idempotência e confirmação completa
producer = Producer({
    "bootstrap.servers": "kafka-1:9092,kafka-2:9092",
    "enable.idempotence": True,
    "acks": "all",
    "linger.ms": 5,
    "compression.type": "lz4",
})

def delivery_report(err, msg):
    if err is not None:
        print(f"Falha na entrega: {err}")

producer.produce(
    topic="orders.events.v1",
    key=b"cust-9012",
    value=b'{"orderId":"ORD-77","status":"CONFIRMED"}',
    on_delivery=delivery_report,
)
producer.flush()

# Consumer com commit manual explícito para controlo at-least-once
consumer = Consumer({
    "bootstrap.servers": "kafka-1:9092,kafka-2:9092",
    "group.id": "billing-service",
    "enable.auto.commit": False,
    "auto.offset.reset": "earliest",
})
consumer.subscribe(["orders.events.v1"])`,
        },
      ],
      advantages: [
        'Controlo granular do compromisso latência/throughput nos clientes.',
        'Preservação estrita de ordem por chave sem sacrificar escalabilidade horizontal.',
      ],
      limitations: [
        'Alterar posteriormente o número de partições de um tópico altera o resultado de `hash(key) % num_partitions`, quebrando a localidade histórica da chave.',
      ],
      bestPractices: [
        'Usar sempre uma chave de partição significativa (`order_id`, `device_id`) quando a ordem relativa entre eventos relacionados importar.',
        'Desativar `enable.auto.commit` em fluxos críticos e fazer commit apenas depois de persistir o processamento no destino.',
      ],
      enterpriseUseCases: [
        'Processamento ordenado de movimentações de contas bancárias onde débitos e créditos da mesma conta não podem ser reordenados.',
      ],
      relatedTechnologies: [
        { name: 'librdkafka / Kafka Clients Java', relationship: 'Implementações padrão de alta performance para produtores e consumidores.' },
      ],
      summary: [
        'Producers agrupam registos em lotes por partição; chaves garantem ordenação dentro da mesma partição.',
        'Consumers operam por pull e devem manter `poll()` dentro de `max.poll.interval.ms`.',
      ],
    },
    {
      id: 'mod03-cap03',
      number: '03',
      title: 'Topics, Partitions e Replication',
      subtitle: 'Paralelismo por partições, Replication Factor, Leader, Followers, ISR e políticas de retenção.',
      definition: [
        'Um Topic é uma categoria lógica ou fluxo nomeado onde os produtores publicam registos. Cada Topic é subdividido fisicamente em uma ou mais Partitions — logs append-only ordenados e imutáveis onde cada registo recebe um identificador sequencial único chamado Offset.',
        'O Replication Factor ($RF$) define quantas cópias idênticas de cada partição existem distribuídas por diferentes Brokers do cluster para assegurar durabilidade e alta disponibilidade.',
      ],
      theory: [
        'Para cada partição replicada com $RF = 3$, exatamente um Broker assume o papel de Leader e os restantes dois atuam como Followers. Todas as leituras (por padrão) e escritas dos clientes acontecem exclusivamente no Leader; os Followers replicam continuamente os registos puxando dados do Leader.',
        'O conjunto ISR (In-Sync Replicas) lista o Leader e todos os Followers que estão sincronizados dentro da janela configurada (`replica.lag.time.max.ms`). Apenas réplicas pertencentes à ISR são elegíveis para assumir liderança caso o Leader atual falhe (evitando perda de dados comprometidos, desde que `unclean.leader.election.enable=false`).',
      ],
      technicalDetails: [
        {
          id: 'mod03-cap03-sub01',
          title: 'Políticas de Retenção: Delete vs. Compact',
          content: [
            'A política `cleanup.policy=delete` remove segmentos inteiros mais antigos que `retention.ms` (ex.: 7 dias) ou quando excedem `retention.bytes`.',
            'A política `cleanup.policy=compact` (Log Compaction) mantém indefinidamente pelo menos o último valor conhecido para cada chave não-nula, funcionando como um changelog ideal para reconstruir tabelas de estado. Chaves eliminadas são marcadas com valor `null` (Tombstone) antes de serem purgadas após `delete.retention.ms`.',
          ],
        },
      ],
      architecture: {
        description: [
          'Distribuição equilibrada de partições Leader e Follower entre 3 Brokers com Replication Factor 3 e `min.insync.replicas=2`.',
        ],
        components: [
          {
            name: 'Partition Leader',
            role: 'Serve clientes, atribui offsets sequenciais e avança o High Watermark (HW).',
            details: 'Consumidores apenas podem ler mensagens até ao High Watermark (já replicadas em toda a ISR).',
          },
          {
            name: 'In-Sync Replicas (ISR)',
            role: 'Conjunto dinâmico de réplicas atualizadas prontas para failover automático.',
            details: 'Em produção crítica exige-se `replication.factor=3` e `min.insync.replicas=2`.',
          },
        ],
      },
      usageExamples: [
        'Tópico `events.raw` com `cleanup.policy=delete` (7 dias) e tópico `customers.state` com `cleanup.policy=compact` mantendo sempre o perfil mais recente de cada cliente.',
      ],
      codeExamples: [
        {
          title: 'Criação de Tópico Compactado e Replicado via CLI Kafka',
          language: 'bash',
          explanation:
            'Comando administrativo que cria um tópico altamente disponível (RF=3, min ISR=2) com compactação de log por chave.',
          code: `kafka-topics.sh --bootstrap-server kafka-1:9092 \\
  --create \\
  --topic customers.profiles.state \\
  --partitions 12 \\
  --replication-factor 3 \\
  --config cleanup.policy=compact \\
  --config min.insync.replicas=2 \\
  --config min.cleanable.dirty.ratio=0.5`,
        },
      ],
      advantages: [
        'Partições permitem escalar throughput e armazenamento além dos limites de um único servidor.',
        'ISR + High Watermark impedem que consumidores leiam mensagens não replicadas que desapareceriam em caso de crash do Leader.',
      ],
      limitations: [
        'Número excessivo de partições por cluster aumenta o tempo de failover de liderança e os descritores de ficheiro abertos nos brokers.',
      ],
      bestPractices: [
        'Usar sempre `replication.factor=3`, `min.insync.replicas=2` e `unclean.leader.election.enable=false` para dados críticos.',
        'Distribuir Brokers por zonas de disponibilidade distintas usando `broker.rack` (Rack Awareness).',
      ],
      enterpriseUseCases: [
        'Tópicos compactados servindo como fonte de sincronização de catálogos de produtos e taxas de câmbio em dezenas de microsserviços.',
      ],
      relatedTechnologies: [
        { name: 'Rack Awareness', relationship: 'Garante que réplicas da mesma partição nunca ficam todas no mesmo datacenter/rack.' },
      ],
      summary: [
        'Partições determinam a unidade de paralelismo e ordenação; offsets identificam a posição sequencial.',
        'Leader + ISR + High Watermark garantem durabilidade e consistência nas leituras.',
        'Log Compaction retém o último estado por chave em vez de apagar por tempo.',
      ],
    },
    {
      id: 'mod03-cap04',
      number: '04',
      title: 'Garantias de Entrega (Delivery Semantics)',
      subtitle: 'At-most-once, At-least-once, Exactly-once (EOS), configuração acks e Idempotent Producer.',
      definition: [
        'As garantias de entrega descrevem o comportamento contratual do sistema distribuído perante falhas de rede ou reinícios de processos quanto à possibilidade de perda ou duplicação de mensagens: At-most-once (pode perder, nunca duplica), At-least-once (nunca perde, pode duplicar) e Exactly-once (cada registo é refletido exatamente uma vez).',
      ],
      theory: [
        'No Producer, o parâmetro `acks` controla quando a escrita é considerada bem-sucedida: `acks=0` (fire-and-forget, risco de perda), `acks=1` (confirma assim que o Leader grava localmente, risco de perda se o Leader cair antes de replicar) e `acks=all` / `-1` (exige confirmação de todas as réplicas da ISR, combinando com `min.insync.replicas=2` para durabilidade forte).',
        'Mesmo com `acks=all`, se a resposta de confirmação falhar na rede, o Producer retenta e o Broker grava a mensagem duplicada (At-least-once). Ativando `enable.idempotence=true`, cada Producer recebe um Producer ID (PID) e atribui números de sequência por partição: o Broker descarta silenciosamente duplicados de retry, garantindo Exactly-Once na produção.',
      ],
      technicalDetails: [
        {
          id: 'mod03-cap04-sub01',
          title: 'Exactly-Once Semantics (EOS) Ponta-a-Ponta com Transações Kafka',
          content: [
            'Para fluxos Read-Process-Write dentro do Kafka (ler de um tópico A, transformar e escrever no tópico B + commit do offset), a API Transacional do Kafka garante atomicidade através de um Transaction Coordinator e Two-Phase Commit: tanto as mensagens produzidas em B quanto os offsets consumidos em `__consumer_offsets` são confirmados juntos.',
            'Os consumidores downstream devem configurar `isolation.level=read_committed` para ignorar mensagens de transações abortadas ou ainda abertas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Coordenação de Producer Idempotente (`PID + Sequence Number`) e Transaction Coordinator para atomicidade entre produção de saída e commit de offsets.',
        ],
        components: [
          {
            name: 'Idempotent Producer (`enable.idempotence=true`)',
            role: 'Deduplicação transparente a nível de Broker durante retries de rede.',
            details: 'Ativado por omissão desde o Kafka 3.0.',
          },
          {
            name: 'Transaction Coordinator',
            role: 'Gere estado de transações distribuídas no tópico interno `__transaction_state`.',
            details: 'Garante escrita atómica em múltiplas partições e commit de offsets.',
          },
        ],
      },
      usageExamples: [
        'At-most-once: métricas de UI não críticas ou logs de diagnóstico de volume extremo.',
        'At-least-once + consumidor idempotente: maioria das integrações empresariais com bases de dados externas.',
        'Exactly-once transacional: pipelines financeiros internos Kafka Streams (Kafka -> Kafka).',
      ],
      codeExamples: [
        {
          title: 'Fluxo Read-Process-Write com Transações Exactly-Once (Java)',
          language: 'java',
          explanation:
            'Padrão transacional garantindo que a escrita no tópico de destino e o commit de offsets ocorrem atomicamente.',
          code: `producer.initTransactions();
while (running) {
    ConsumerRecords<String, String> records = consumer.poll(Duration.ofMillis(200));
    if (records.isEmpty()) continue;

    producer.beginTransaction();
    try {
        Map<TopicPartition, OffsetAndMetadata> offsets = new HashMap<>();
        for (ConsumerRecord<String, String> rec : records) {
            producer.send(new ProducerRecord<>("payments.settled", rec.key(), transform(rec.value())));
            offsets.put(
                new TopicPartition(rec.topic(), rec.partition()),
                new OffsetAndMetadata(rec.offset() + 1)
            );
        }
        producer.sendOffsetsToTransaction(offsets, consumer.groupMetadata());
        producer.commitTransaction();
    } catch (Exception ex) {
        producer.abortTransaction();
    }
}`,
        },
      ],
      comparisonTable: {
        title: 'Matriz de Garantias de Entrega no Kafka',
        headers: ['Semântica', 'Configuração Producer', 'Configuração Consumer', 'Risco / Compromisso'],
        rows: [
          ['At-most-once', '`acks=0` ou sem retry', 'Commit antes de processar', 'Possível perda de dados; latência mínima'],
          ['At-least-once', '`acks=all`, retries > 0', 'Commit após processar com sucesso', 'Possíveis duplicados em caso de crash pós-escrita'],
          ['Exactly-once (Kafka->Kafka)', '`enable.idempotence=true` + `transactional.id`', '`isolation.level=read_committed`', 'Ligeiro overhead de latência transacional'],
        ],
      },
      advantages: [
        'Flexibilidade para escolher a semântica adequada à criticidade e orçamento de latência de cada fluxo.',
      ],
      limitations: [
        'Transações Kafka apenas cobrem atomicidade dentro do próprio cluster Kafka; para sistemas externos (ex.: MySQL, S3), continua a ser necessário aplicar idempotência no consumidor ou transações locais (armazenar offset na mesma tabela SQL).',
      ],
      bestPractices: [
        'Combinar `acks=all`, `min.insync.replicas=2` e `enable.idempotence=true` em todos os tópicos de produção.',
        'Desenhar consumidores sempre idempotentes mesmo ao usar EOS, como defesa em profundidade.',
      ],
      enterpriseUseCases: [
        'Processamento contabilístico onde dupla contabilização ou perda de lançamentos é inaceitável.',
      ],
      relatedTechnologies: [
        { name: 'Kafka Streams', relationship: 'Ativa EOS ponta-a-ponta com uma única propriedade: `processing.guarantee=exactly_once_v2`.' },
      ],
      summary: [
        'At-least-once requer `acks=all` + commit manual apenas após processamento.',
        'Idempotent Producer elimina duplicados de retry no Broker usando PID e número de sequência.',
        'EOS transacional liga atomicamente produção de saída e commit de offsets dentro do Kafka.',
      ],
    },
    {
      id: 'mod03-cap05',
      number: '05',
      title: 'Consumer Groups e Offset Management',
      subtitle: 'Atribuição exclusiva de partições, Group Coordinator, Rebalanceamento (Eager vs. Cooperative) e `__consumer_offsets`.',
      definition: [
        'Um Consumer Group é um conjunto lógico de instâncias consumidoras identificadas pelo mesmo `group.id` que cooperam para consumir em paralelo as partições de um ou mais tópicos. Cada partição é atribuída a exatamente um consumidor ativo dentro de um determinado grupo.',
      ],
      theory: [
        'Este modelo implementa simultaneamente dois padrões de mensageria: Load Balancing (múltiplos consumidores no mesmo `group.id` dividem o trabalho das partições) e Publish-Subscribe (grupos distintos com diferentes `group.id` recebem independentemente uma cópia completa de todos os eventos).',
        'Os offsets consumidos são registados por cada grupo no tópico interno compactado `__consumer_offsets`, gerido pelo Broker designado como Group Coordinator.',
      ],
      technicalDetails: [
        {
          id: 'mod03-cap05-sub01',
          title: 'Rebalanceamento: Eager vs. Cooperative Sticky',
          content: [
            'Quando um consumidor entra, sai ou falha no grupo, ocorre um rebalanceamento para redistribuir partições. Nos protocolos antigos (Eager Rebalancing — `RangeAssignor`, `RoundRobin`), TODOS os consumidores paravam de ler ("stop-the-world") até a nova atribuição concluir.',
            'O protocolo moderno `CooperativeStickyAssignor` (e o novo protocolo KIP-848 no Kafka 4.0) realiza rebalanceamento incremental: apenas as partições que precisam mesmo de mudar de dono são revogadas e reatribuídas, mantendo as restantes em consumo contínuo sem paragem global.',
          ],
        },
        {
          id: 'mod03-cap05-sub02',
          title: 'Regra de Paralelismo Máximo e Static Membership',
          content: [
            'Se um tópico tiver 6 partições e o Consumer Group tiver 8 instâncias, 2 instâncias ficarão completamente ociosas. O paralelismo máximo de consumo é sempre limitado pelo número de partições.',
            'Para evitar rebalanceamentos desnecessários durante reinícios rápidos de pods Kubernetes, configura-se `group.instance.id` (Static Group Membership), mantendo a atribuição do consumidor durante `session.timeout.ms`.',
          ],
        },
      ],
      architecture: {
        description: [
          'Relação entre partições de um tópico e múltiplos Consumer Groups independentes (escala paralela vs. isolamento por grupo).',
        ],
        diagramId: 'kafka-consumer-groups',
        components: [
          {
            name: 'Group Coordinator (Broker)',
            role: 'Gere membros do grupo, recebe heartbeats e armazena commits em `__consumer_offsets`.',
            details: 'Selecionado por hash do `group.id`.',
          },
          {
            name: 'Partition Assignor',
            role: 'Algoritmo executado pelo Consumer Leader para mapear partições a instâncias.',
            details: 'Preferir `CooperativeStickyAssignor` para minimizar impacto operacional.',
          },
        ],
      },
      usageExamples: [
        'Grupo `fraud-detector` (4 instâncias) e grupo `lakehouse-archiver` (2 instâncias) lendo o mesmo tópico de 8 partições em paralelo e ritmos independentes.',
      ],
      codeExamples: [
        {
          title: 'Configuração Avançada de Consumer Group com Rebalanceamento Cooperativo e Static Membership',
          language: 'properties',
          explanation:
            'Minimiza interrupções durante rolling updates em Kubernetes evitando o stop-the-world de rebalanceamentos clássicos.',
          code: `group.id=order-enrichment-service
group.instance.id=order-enrichment-pod-0
session.timeout.ms=45000
heartbeat.interval.ms=3000
max.poll.interval.ms=300000
partition.assignment.strategy=org.apache.kafka.clients.consumer.CooperativeStickyAssignor
enable.auto.commit=false
auto.offset.reset=earliest`,
        },
      ],
      advantages: [
        'Escalabilidade horizontal automática de consumidores com failover imediato caso uma instância caia.',
        'Isolamento total entre diferentes equipas e serviços que consomem o mesmo fluxo.',
      ],
      limitations: [
        'Não é possível escalar um único Consumer Group além do número de partições do tópico sem alterar o tópico.',
      ],
      bestPractices: [
        'Adotar `CooperativeStickyAssignor` e `group.instance.id` em clusters em produção.',
        'Planear o número de partições iniciais pensando no paralelismo futuro esperado (ex.: 12 ou 24 partições permite múltiplos fatores de divisão equilibrada: 2, 3, 4, 6, 12).',
      ],
      enterpriseUseCases: [
        'Microsserviços em Kubernetes com autoscaling baseado em Consumer Lag (KEDA) ajustando o número de réplicas dinamicamente até ao limite de partições.',
      ],
      relatedTechnologies: [
        { name: 'KEDA (Kubernetes Event-driven Autoscaling)', relationship: 'Escala pods automaticamente monitorizando o lag do Consumer Group.' },
      ],
      summary: [
        'Dentro de um Consumer Group, cada partição pertence exclusivamente a um consumidor.',
        'Grupos diferentes leem os mesmos dados de forma totalmente independente.',
        'CooperativeStickyAssignor evita paragens globais durante rebalanceamentos.',
      ],
    },
    {
      id: 'mod03-cap06',
      number: '06',
      title: 'Kafka Connect',
      subtitle: 'Arquitetura distribuída de conectores Source e Sink, Workers, Converters e Single Message Transforms (SMTs).',
      definition: [
        'Kafka Connect é uma framework declarativa e distribuída integrada no ecossistema Apache Kafka, concebida para escalar e fiabilizar a integração entre o Kafka e sistemas externos (bases de dados, Object Storage, motores de busca, Data Warehouses) sem escrever código customizado de produtor/consumidor.',
      ],
      theory: [
        'Um cluster Kafka Connect executa processos Workers em modo distribuído, armazenando configurações, estados de tarefas e offsets de conectores em tópicos internos do próprio Kafka (`connect-configs`, `connect-offsets`, `connect-status`).',
        'Cada Connector define o trabalho lógico de integração (ex.: ler tabelas do PostgreSQL ou escrever no S3) e divide esse trabalho em múltiplas Tasks paralelas distribuídas automaticamente pelos Workers.',
      ],
      technicalDetails: [
        {
          id: 'mod03-cap06-sub01',
          title: 'Converters vs. Single Message Transforms (SMTs)',
          content: [
            'Converters (AvroConverter, JsonConverter, ProtobufConverter) traduzem o formato binário armazenado no Kafka para a estrutura interna `ConnectRecord` e vice-versa.',
            'Single Message Transforms (SMTs) são filtros leves aplicados evento-a-evento dentro do conector antes da escrita (Source) ou leitura (Sink), permitindo tarefas como mascarar campos PII, renomear tópicos dinamicamente (`RegexRouter`), adicionar timestamps ou extrair campos de envelopes CDC (`ExtractNewRecordState`).',
          ],
        },
      ],
      architecture: {
        description: [
          'Cluster Kafka Connect composto por Workers geridos via API REST, executando Source Tasks (origem -> Kafka) e Sink Tasks (Kafka -> destino) com balanceamento automático.',
        ],
        components: [
          {
            name: 'Source Connector & Tasks',
            role: 'Extraem dados de sistemas externos e gravam em tópicos Kafka gerindo offsets de origem.',
            details: 'Exemplos: Debezium PostgreSQL, JDBC Source, MQTT Source.',
          },
          {
            name: 'Sink Connector & Tasks',
            role: 'Consomem tópicos Kafka como um Consumer Group e gravam em destinos externos.',
            details: 'Exemplos: S3/Iceberg Sink, Elasticsearch Sink, Snowflake Sink.',
          },
          {
            name: 'REST API & Config Topics',
            role: 'Gestão declarativa do ciclo de vida dos conectores (create, pause, restart, delete).',
            details: 'Permite automação completa via GitOps.',
          },
        ],
      },
      usageExamples: [
        'Arquivamento contínuo de todos os tópicos Kafka para Amazon S3 em formato Parquet com particionamento temporal automático.',
      ],
      codeExamples: [
        {
          title: 'Configuração Declarativa de Sink Connector para S3 Parquet com SMT (JSON)',
          language: 'json',
          explanation:
            'Configuração enviada à API REST do Kafka Connect para gravar eventos num Data Lake S3 em ficheiros Parquet particionados por hora.',
          code: `{
  "name": "s3-lakehouse-orders-sink",
  "config": {
    "connector.class": "io.confluent.connect.s3.S3SinkConnector",
    "tasks.max": "4",
    "topics": "orders.events.v1",
    "s3.bucket.name": "enterprise-data-lake-bronze",
    "s3.region": "eu-west-1",
    "flush.size": "50000",
    "rotate.interval.ms": "300000",
    "format.class": "io.confluent.connect.s3.format.parquet.ParquetFormat",
    "storage.class": "io.confluent.connect.s3.storage.S3Storage",
    "partitioner.class": "io.confluent.connect.storage.partitioner.TimeBasedPartitioner",
    "path.format": "'year'=YYYY/'month'=MM/'day'=dd/'hour'=HH",
    "transforms": "MaskEmail",
    "transforms.MaskEmail.type": "org.apache.kafka.connect.transforms.MaskField$Value",
    "transforms.MaskEmail.fields": "customer_email"
  }
}`,
        },
      ],
      advantages: [
        'Redução massiva de código boilerplate de integração mantendo tolerância a falhas e escalabilidade out-of-the-box.',
        'Gestão centralizada de DLQs, conversão de schemas e restart automático de tasks.',
      ],
      limitations: [
        'SMTs não devem executar joins entre tópicos nem chamadas de rede externas pesadas; para transformações complexas deve usar-se Kafka Streams ou Flink.',
      ],
      bestPractices: [
        'Executar sempre Kafka Connect em modo distribuído com `replication.factor=3` nos tópicos internos.',
        'Versionar os ficheiros JSON dos conectores em Git e aplicá-los via pipelines CI/CD em vez de chamadas manuais ad-hoc.',
      ],
      enterpriseUseCases: [
        'Ingestão massiva de dezenas de bases de dados relacionais e exportação sincronizada para Elasticsearch e Data Lakes.',
      ],
      relatedTechnologies: [
        { name: 'Debezium', relationship: 'Executa os seus conectores CDC como plugins dentro da arquitetura Kafka Connect.' },
      ],
      summary: [
        'Kafka Connect automatiza integrações Source e Sink com configuração declarativa e escalabilidade horizontal por Tasks.',
        'SMTs resolvem transformações ligeiras por registo como mascaramento e roteamento.',
      ],
    },
    {
      id: 'mod03-cap07',
      number: '07',
      title: 'Kafka Streams',
      subtitle: 'Biblioteca Java embebida, dualidade Stream-Table (KStream, KTable, GlobalKTable) e RocksDB.',
      definition: [
        'Kafka Streams é uma biblioteca cliente oficial em Java/Scala para construir aplicações e microsserviços de processamento de streams em tempo real cujo input e output residem no Apache Kafka — sem necessitar de um cluster separado de processamento (ao contrário do Spark ou Flink).',
      ],
      theory: [
        'O modelo de programação baseia-se na dualidade Stream-Table: um `KStream` representa um fluxo contínuo de registos imutáveis (cada evento é uma inserção independente), enquanto uma `KTable` representa uma tabela mutável em evolução onde cada nova mensagem para uma mesma chave atualiza o valor anterior (changelog stream).',
        'Uma `GlobalKTable` replica todas as partições de um tópico pequeno de referência para cada instância da aplicação, permitindo joins sem exigir co-particionamento prévio pela mesma chave.',
      ],
      technicalDetails: [
        {
          id: 'mod03-cap07-sub01',
          title: 'Topologia de Processamento, State Stores e Standby Replicas',
          content: [
            'Uma aplicação Kafka Streams constrói uma topologia (DAG) composta por Source Processors, Stream Processors (stateless/stateful) e Sink Processors. As operações stateful (agregações, janelas, joins) usam instâncias embebidas do RocksDB apoiadas por tópicos changelog compactados no Kafka.',
            'Configurando `num.standby.replicas=1`, outras instâncias mantêm cópias quentes do state store em segundo plano; se uma instância falhar, o failover evita reconstruir gigabytes de RocksDB a partir do zero do tópico changelog.',
          ],
        },
      ],
      architecture: {
        description: [
          'As aplicações Kafka Streams correm como processos Java normais (em Kubernetes, VMs ou containers), escalando automaticamente ao adicionar novas instâncias que partilham Stream Tasks via protocolo Consumer Group.',
        ],
        components: [
          {
            name: 'Stream Tasks & Partitions',
            role: 'Unidade básica de paralelismo ligada diretamente às partições dos tópicos de entrada.',
            details: 'Cada instância gere um subconjunto de tasks de forma isolada e sem contenção entre threads.',
          },
          {
            name: 'RocksDB State Store + Changelog Topic',
            role: 'Persistência local ultrarrápida para janelas e KTables com backup contínuo no Kafka.',
            details: 'Suporta Interactive Queries (consultar o estado local via API REST diretamente na app).',
          },
        ],
      },
      usageExamples: [
        'Microsserviço que agrega montantes de transações por cartão em janelas deslizantes de 5 minutos para disparar alertas antifraude em milissegundos.',
      ],
      codeExamples: [
        {
          title: 'Agregação em Janela Tumbling com Supressão e EOS (Java Kafka Streams)',
          language: 'java',
          explanation:
            'Calcula o volume financeiro agregado por comerciante em janelas de 1 minuto com garantia Exactly-Once v2.',
          code: `StreamsBuilder builder = new StreamsBuilder();

KStream<String, Transaction> transactions = builder.stream(
    "payments.transactions.v1",
    Consumed.with(Serdes.String(), transactionSerde)
);

KTable<Windowed<String>, Double> volumePerMinute = transactions
    .groupBy((key, tx) -> tx.merchantId(), Grouped.with(Serdes.String(), transactionSerde))
    .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofMinutes(1), Duration.ofSeconds(15)))
    .aggregate(
        () -> 0.0,
        (merchantId, tx, currentSum) -> currentSum + tx.amountEur(),
        Materialized.<String, Double, WindowStore<Bytes, byte[]>>as("merchant-volume-store")
            .withValueSerde(Serdes.Double())
    );

volumePerMinute.toStream()
    .map((windowedKey, total) -> KeyValue.pair(windowedKey.key(), total))
    .to("payments.merchant.metrics.1m", Produced.with(Serdes.String(), Serdes.Double()));`,
        },
      ],
      advantages: [
        'Zero infraestrutura adicional de cluster de processamento (basta o cluster Kafka e contentores aplicacionais normais).',
        'Suporte nativo para Exactly-Once v2 e Interactive Queries.',
      ],
      limitations: [
        'Restrito à JVM (Java/Scala/Kotlin) e exclusivamente a entradas/saídas que residam no Kafka.',
      ],
      bestPractices: [
        'Configurar `num.standby.replicas=1` em aplicações com state stores grandes para acelerar recuperações.',
        'Garantir que tópicos envolvidos num join KStream-KStream ou KStream-KTable têm exatamente o mesmo número de partições e a mesma chave (co-partitioning).',
      ],
      enterpriseUseCases: [
        'Microsserviços orientados a eventos que realizam enriquecimento contínuo, deduplicação e deteção de padrões em tempo real.',
      ],
      relatedTechnologies: [
        { name: 'Apache Flink', relationship: 'Alternativa quando o processamento precisa de múltiplos conectores não-Kafka, Python/SQL ou grafos complexos em cluster dedicado.' },
      ],
      summary: [
        'Kafka Streams é uma biblioteca embebida na aplicação sem cluster externo dedicado.',
        'KStream representa fluxos de eventos; KTable representa estado mutável materializado por chave.',
      ],
    },
    {
      id: 'mod03-cap08',
      number: '08',
      title: 'Integração com Debezium',
      subtitle: 'Arquitetura Debezium, snapshots consistentes sem locks bloqueantes, ExtractNewRecordState e Outbox Router.',
      definition: [
        'Debezium é uma plataforma open-source distribuída de Change Data Capture (CDC) construída sobre o Apache Kafka Connect que captura alterações linha-a-linha em bases de dados (PostgreSQL, MySQL, SQL Server, Oracle, MongoDB) diretamente a partir dos seus logs de transações.',
      ],
      theory: [
        'Quando um conector Debezium inicia, segue um algoritmo rigoroso para garantir consistência sem bloquear aplicações de produção por longos períodos (ex.: no PostgreSQL utiliza uma transação `REPEATABLE READ` com `pgoutput` replication slot; no MySQL utiliza GTIDs e leitura consistente antes de seguir o binlog).',
        'Além disso, Debezium suporta Incremental Snapshots (baseados no algoritmo Watermark DBLog): se uma tabela gigante precisar de ser re-sincronizada após uma alteração de esquema, o snapshot decorre em pequenos blocos intercalados com os eventos em tempo real, evitando bloquear ou saturar a base.',
      ],
      technicalDetails: [
        {
          id: 'mod03-cap08-sub01',
          title: 'Schema History Topic e Outbox Event Router',
          content: [
            'Em conectores como MySQL ou SQL Server, o Debezium mantém um tópico interno dedicado (`schema-history`) com todas as instruções DDL históricas para conseguir interpretar corretamente eventos antigos do binlog durante replays.',
            'Para o padrão Transactional Outbox, o Debezium fornece o SMT nativo `EventRouter`: transforma registos técnicos da tabela `outbox` em eventos limpos publicados diretamente em tópicos específicos por `aggregatetype` com `aggregateid` como chave de partição.',
          ],
        },
      ],
      architecture: {
        description: [
          'Integração do Debezium como plugin Kafka Connect lendo replication slots/binlog e emitindo para tópicos por tabela ou roteados via Outbox SMT.',
        ],
        components: [
          {
            name: 'Logical Replication Slot / Binlog Reader',
            role: 'Extração não intrusiva das transações confirmadas.',
            details: 'Não vê transações abortadas (rollback).',
          },
          {
            name: 'Debezium EventRouter SMT',
            role: 'Converte linhas da tabela `outbox` em eventos de domínio limpos.',
            details: 'Preserva cabeçalhos de tracing e routing por agregado.',
          },
        ],
      },
      usageExamples: [
        'Replicação em tempo real de PostgreSQL de produção para Data Lakehouse e sincronização do padrão Outbox em arquiteturas de microsserviços.',
      ],
      codeExamples: [
        {
          title: 'Conector Debezium PostgreSQL com Padrão Outbox Event Router (JSON)',
          language: 'json',
          explanation:
            'Configura o Debezium usando o plugin nativo `pgoutput` para capturar apenas a tabela `outbox` e rotear cada linha para o tópico do respetivo agregado de domínio.',
          code: `{
  "name": "orders-outbox-cdc",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "database.hostname": "pg-orders-primary.internal",
    "database.port": "5432",
    "database.user": "debezium_cdc",
    "database.password": "\${file:/secrets/pg.properties:password}",
    "database.dbname": "orders_db",
    "topic.prefix": "orders",
    "plugin.name": "pgoutput",
    "slot.name": "debezium_orders_outbox_slot",
    "publication.name": "dbz_outbox_pub",
    "table.include.list": "public.outbox_events",
    "transforms": "outbox",
    "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter",
    "transforms.outbox.route.topic.replacement": "domain.\${routedByValue}.events.v1",
    "transforms.outbox.table.fields.additional.placement": "correlation_id:header:correlationId"
  }
}`,
        },
      ],
      advantages: [
        'Elimina problemas de dual-write quando combinado com Transactional Outbox.',
        'Captura alterações com latência de milissegundos sem queries pesadas à base de origem.',
      ],
      limitations: [
        'Exige privilégios de replicação na base de dados e monitorização apertada do espaço em disco do WAL/Binlog.',
      ],
      bestPractices: [
        'Usar `publication.autocreate.mode=filtered` no PostgreSQL publicando apenas as tabelas necessárias.',
        'Ativar `heartbeat.interval.ms` apontando para uma tabela auxiliar quando existem tabelas de baixo tráfego no mesmo slot.',
      ],
      enterpriseUseCases: [
        'Extração contínua de sistemas legados monolíticos durante migração progressiva para microsserviços.',
      ],
      relatedTechnologies: [
        { name: 'Kafka Connect', relationship: 'Runtime distribuído que executa e escala os conectores Debezium.' },
      ],
      summary: [
        'Debezium captura eventos de bases de dados diretamente dos logs de transação via Kafka Connect.',
        'O SMT EventRouter implementa o Transactional Outbox Pattern com configuração declarativa.',
      ],
    },
    {
      id: 'mod03-cap09',
      number: '09',
      title: 'Monitorização e Administração de Clusters Kafka',
      subtitle: 'Métricas JMX vitais, Under-Replicated Partitions, Consumer Lag, Cruise Control e troubleshooting.',
      definition: [
        'A administração de um cluster Apache Kafka em produção exige observabilidade contínua da saúde dos Brokers, do estado da replicação, da utilização de disco/rede e do ritmo de acompanhamento dos consumidores (Consumer Lag).',
      ],
      theory: [
        'As três métricas mais críticas num cluster Kafka são: (1) `UnderReplicatedPartitions` — deve ser sempre `0`; valores positivos indicam que um Follower ficou para trás ou caiu; (2) `OfflinePartitionsCount` — deve ser estritamente `0`; valores > 0 significam partições indisponíveis para leitura/escrita; (3) `ActiveControllerCount` — deve ser exatamente `1` em todo o cluster.',
        'Do lado aplicacional, o Consumer Lag mede a diferença entre o Log-End-Offset (última mensagem produzida na partição) e o Current Offset (última mensagem confirmada pelo Consumer Group). Lag crescente contínuo indica que os consumidores não acompanham o ritmo de entrada.',
      ],
      technicalDetails: [
        {
          id: 'mod03-cap09-sub01',
          title: 'Rebalanceamento de Dados entre Brokers (Cruise Control)',
          content: [
            'Ao adicionar novos Brokers a um cluster existente, as partições antigas não se movem automaticamente para os novos servidores. Ferramentas como o LinkedIn Cruise Control monitorizam continuamente CPU, rede e uso de disco por partição e geram planos seguros de reatribuição de réplicas sem saturar a largura de banda do cluster.',
          ],
        },
      ],
      architecture: {
        description: [
          'Os Brokers expõem métricas via JMX; agentes Prometheus JMX Exporter recolhem os contadores juntamente com Kafka Lag Exporter para visualização unificada em Grafana.',
        ],
        components: [
          {
            name: 'JMX Prometheus Exporter',
            role: 'Extração de métricas internas da JVM, threads de rede/I/O e estado das ISR.',
            details: 'Monitoriza `RequestHandlerAvgIdlePercent` e `NetworkProcessorAvgIdlePercent`.',
          },
          {
            name: 'Kafka Lag Exporter / Burrow',
            role: 'Cálculo preciso do lag em mensagens e em tempo estimado por Consumer Group.',
            details: 'Gera alertas quando o lag ultrapassa SLAs de frescura.',
          },
        ],
      },
      usageExamples: [
        'Diagnóstico rápido de incidentes de lentidão distinguindo gargalo nos Brokers (RequestHandler idle baixo) de gargalo nos Consumers (lag crescente com brokers ociosos).',
      ],
      codeExamples: [
        {
          title: 'Comandos Essenciais de Troubleshooting e Inspeção Administrativa (CLI)',
          language: 'bash',
          explanation:
            'Conjunto de comandos oficiais para diagnosticar partições sub-replicadas, verificar consumer lag de um grupo e inspecionar offsets.',
          code: `# 1. Listar apenas tópicos com partições sub-replicadas ou indisponíveis
kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --under-replicated-partitions
kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --unavailable-partitions

# 2. Inspecionar Consumer Lag em todas as partições de um Consumer Group
kafka-consumer-groups.sh --bootstrap-server kafka-1:9092 \\
  --describe --group billing-service

# 3. Recuar offsets de um grupo parado para reprocessamento (ex.: 2 horas atrás)
kafka-consumer-groups.sh --bootstrap-server kafka-1:9092 \\
  --group billing-service \\
  --topic orders.events.v1 \\
  --reset-offsets --shift-by -1000 --dry-run`,
        },
      ],
      advantages: [
        'Deteção precoce de degradação de disco ou rebalanceamentos constantes antes de perda de disponibilidade.',
      ],
      limitations: [
        'Operações de movimentação de partições consomem largura de banda de rede entre brokers, devendo ser limitadas via `throttle`.',
      ],
      bestPractices: [
        'Configurar alertas P1 imediatos para `OfflinePartitionsCount > 0` e alertas de aviso para `UnderReplicatedPartitions > 0` durante mais de 2 minutos.',
        'Reservar sempre >= 25% de espaço livre em disco nos brokers; disco a 100% paralisa imediatamente o Kafka.',
      ],
      enterpriseUseCases: [
        'Operação SRE 24/7 de clusters Kafka multi-terabyte em instituições financeiras e e-commerce.',
      ],
      relatedTechnologies: [
        { name: 'Prometheus + Grafana', relationship: 'Dashboards padrão de observabilidade Kafka.' },
        { name: 'Strimzi / Cruise Control', relationship: 'Operador Kubernetes e balanceamento automático de clusters Kafka.' },
      ],
      summary: [
        '`UnderReplicatedPartitions`, `OfflinePartitionsCount` e `Consumer Lag` são os indicadores vitais de um cluster Kafka.',
        'O comando `kafka-consumer-groups.sh` permite diagnosticar lag e redefinir offsets para replay controlado.',
      ],
    },
    {
      id: 'mod03-cap10',
      number: '10',
      title: 'Casos de Uso para Arquiteturas Orientadas a Eventos',
      subtitle: 'CQRS materializado, Saga Pattern coreografado vs. orquestrado, Event Mesh e IoT.',
      definition: [
        'O Apache Kafka transcende o papel de simples fila de transporte ao atuar como coluna vertebral de arquiteturas orientadas a eventos empresariais, viabilizando padrões distribuídos complexos como CQRS, Sagas, Event Sourcing e sincronização analítica em tempo real.',
      ],
      theory: [
        'No padrão CQRS (Command Query Responsibility Segregation) com Kafka, os serviços de comando validam regras de negócio e escrevem eventos canónicos no Kafka; serviços de consulta consomem esses eventos para manter projeções otimizadas (ex.: Elasticsearch para texto livre, Redis para leitura rápida, Iceberg para analytics).',
        'No padrão Saga (para transações distribuídas de longa duração sem Two-Phase Commit bloqueante), cada passo publica eventos de sucesso ou dispara eventos de compensação em caso de falha num passo subsequente.',
      ],
      technicalDetails: [
        {
          id: 'mod03-cap10-sub01',
          title: 'Saga Coreografada vs. Saga Orquestrada sobre Kafka',
          content: [
            'Na Saga Coreografada, cada serviço reage ao evento anterior e emite o próximo (`OrderCreated` -> Stock reserva -> emite `StockReserved` -> Pagamento cobra -> emite `PaymentCaptured`). É simples para 2–3 serviços, mas torna-se difícil de acompanhar em fluxos com 10 passos.',
            'Na Saga Orquestrada, um serviço Orquestrador dedicado escuta respostas e envia comandos explícitos para cada participante, mantendo uma máquina de estados centralizada e visibilidade clara de compensações.',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura de referência combinando escrita transacional via Outbox/Debezium, Kafka como espinha dorsal de eventos e múltiplas vistas materializadas especializadas (CQRS).',
        ],
        components: [
          {
            name: 'Command Services (Write Side)',
            role: 'Validação de invariantes de domínio e emissão de eventos de facto.',
            details: 'Isolados de consultas analíticas pesadas.',
          },
          {
            name: 'Projectors / Stream Consumers (Read Side)',
            role: 'Construção assíncrona de índices de pesquisa, caches e Data Marts.',
            details: 'Podem ser reconstruídos integralmente a partir do histórico de eventos.',
          },
        ],
      },
      usageExamples: [
        'Processamento de viagens e reservas aéreas (reserva de voo, hotel, seguro e cobrança via Saga compensável).',
        'Painéis em tempo real de logística e entregas sincronizados via CQRS com Elasticsearch e ClickHouse.',
      ],
      codeExamples: [
        {
          title: 'Definição de Eventos de Compensação numa Saga de Encomenda (JSON)',
          language: 'json',
          explanation:
            'Exemplifica o evento de falha emitido pelo serviço de Pagamentos que desencadeia a ação compensatória (libertação de stock) no serviço de Inventário.',
          code: `{
  "eventType": "PaymentFailed",
  "sagaId": "saga-9921-ab",
  "orderId": "ORD-2026-8841",
  "reason": "INSUFFICIENT_FUNDS",
  "compensationAction": "RELEASE_INVENTORY_RESERVATION",
  "items": [
    { "sku": "SKU-401", "quantity": 2 }
  ],
  "timestamp": "2026-12-11T10:15:30Z"
}`,
        },
      ],
      advantages: [
        'Eliminação de bloqueios distribuídos (2PC) mantendo consistência eventual auditável.',
        'Otimização independente dos modelos de leitura e escrita (CQRS).',
      ],
      limitations: [
        'Exige desenho cuidadoso de ações compensatórias (nem todas as ações do mundo real podem ser desfeitas; ex.: envio de email exige email de retificação).',
      ],
      bestPractices: [
        'Preferir Sagas Orquestradas para fluxos de negócio com mais de 4 etapas ou ramificações complexas.',
        'Garantir que ações compensatórias são totalmente idempotentes e retentáveis.',
      ],
      enterpriseUseCases: [
        'Core bancário moderno, plataformas de pagamentos, e-commerce de alta escala e redes de distribuição energética.',
      ],
      relatedTechnologies: [
        { name: 'Temporal / Camunda', relationship: 'Orquestradores de workflows duráveis frequentemente combinados com eventos Kafka.' },
      ],
      summary: [
        'Kafka viabiliza CQRS separando o modelo de escrita do modelo de leitura materializado.',
        'O padrão Saga substitui transações distribuídas bloqueantes por sequências de eventos e compensações.',
      ],
    },
    {
      id: 'mod03-cap11',
      number: '11',
      title: 'Evolução de Schemas no Schema Registry e Kafka Tiered Storage',
      subtitle: 'Compatibilidade Backward/Forward/Full (Avro/Protobuf), KIP-405 Tiered Storage em S3 e otimização de custo/retenção.',
      definition: [
        'A gestão formal de evolução de esquemas no Confluent/Karapace Schema Registry impede que produtores publiquem alterações incompatíveis que quebrem consumidores downstream em produção, enquanto o Kafka Tiered Storage (KIP-405) desacopla computação de armazenamento movendo segmentos de log fechados para Object Storage (S3/GCS/Azure Blob).',
      ],
      theory: [
        'Num ecossistema assíncrono com dezenas de produtores e consumidores independentes, alterar o tipo de um campo ou remover uma coluna obrigatória sem validação causa falhas em cadeia na desserialização. O Schema Registry impõe contratos verificando cada novo registo de esquema face às regras configuradas antes de o produtor enviar mensagens.',
        'Paralelamente, reter 90 dias ou 3 anos de eventos diretamente nos discos NVMe/EBS dos Brokers Kafka exige escalar nós apenas por espaço em disco (desperdiçando CPU/RAM) e torna a substituição de um broker morto lenta devido à cópia de terabytes entre réplicas. O Tiered Storage copia assincronamente segmentos selados para S3, mantendo apenas as últimas horas em NVMe local para leituras em tempo real.',
      ],
      technicalDetails: [
        {
          id: 'mod03-cap11-sub01',
          title: 'Modos de Compatibilidade no Schema Registry',
          content: [
            'BACKWARD (padrão): novos consumidores conseguem ler dados escritos com esquemas antigos (ex.: adicionar campo opcional com `default`, ou remover campo). Exige atualizar Consumidores antes de Produtores.',
            'FORWARD: consumidores antigos conseguem ler dados escritos com o novo esquema (ex.: adicionar campo ignorado pelos antigos, ou remover campo opcional). Exige atualizar Produtores primeiro.',
            'FULL: garante simultaneamente Backward e Forward (apenas adição/remoção de campos opcionais com valor `default`), permitindo atualizar produtores e consumidores em qualquer ordem.',
          ],
        },
        {
          id: 'mod03-cap11-sub02',
          title: 'Arquitetura KIP-405 (RemoteLogManager)',
          content: [
            'Os ficheiros `.log` e índices do segmento ativo permanecem no disco local; assim que o segmento roda (ex.: 1 GB ou `segment.ms`), o `RemoteLogManager` envia-o para o Object Storage via `RemoteStorageManager` mantendo na cache local apenas a janela configurada (`local.retention.ms`).',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo com validação de schema ID embutido no payload (5 bytes de magic+ID) e descarregamento de segmentos históricos para Object Storage S3.',
        ],
        components: [
          {
            name: 'Schema Registry (Avro / Protobuf)',
            role: 'Valida compatibilidade de versão e mapeia `schemaId` compacto (4 bytes) evitando enviar o JSON do esquema em cada mensagem.',
            details: 'Suporta modos `BACKWARD_TRANSITIVE` e `FULL_TRANSITIVE` validando contra todas as versões históricas.',
          },
          {
            name: 'Remote Storage Manager (Tiered Storage)',
            role: 'Transfere segmentos fechados para S3 e serve leituras históricas (replay Kappa) sem saturar a Page Cache do disco local.',
            details: 'Acelera recuperação de brokers porque apenas a retenção local é replicada via ISR.',
          },
        ],
      },
      usageExamples: [
        'Evolução segura de um evento Avro adicionando um campo opcional e configuração de compatibilidade FULL_TRANSITIVE via API REST.',
      ],
      codeExamples: [
        {
          title: 'Validação de Compatibilidade Avro e Configuração de Schema Registry',
          language: 'json',
          explanation:
            'Esquema Avro compatível `FULL` adicionando o campo `currency_rate` com valor `default`, garantindo leitura segura por consumidores antigos e novos.',
          code: `{
  "type": "record",
  "name": "PaymentAuthorized",
  "namespace": "pt.empresa.payments.v1",
  "fields": [
    { "name": "payment_id", "type": "string" },
    { "name": "amount_cents", "type": "long" },
    { "name": "currency", "type": "string", "default": "EUR" },
    { "name": "fx_rate", "type": ["null", "double"], "default": null }
  ]
}`,
        },
      ],
      comparisonTable: {
        title: 'Regras de Compatibilidade e Ordem de Deploy',
        headers: ['Modo', 'Alterações Permitidas', 'Ordem Obrigatória de Upgrade'],
        rows: [
          ['BACKWARD', 'Adicionar campo c/ default; remover qualquer campo', 'Atualizar Consumidores primeiro'],
          ['FORWARD', 'Adicionar qualquer campo; remover campo c/ default', 'Atualizar Produtores primeiro'],
          ['FULL', 'Apenas adicionar/remover campos com default', 'Qualquer ordem (Produtores ou Consumidores)'],
          ['NONE', 'Qualquer alteração (sem proteção)', 'Risco de quebra em produção'],
        ],
      },
      advantages: [
        'Evolução zero-downtime de contratos de eventos e redução dramática do custo de armazenamento de longo prazo no Kafka.',
      ],
      limitations: [
        'Leituras históricas remotas no Tiered Storage têm latência superior às leituras em Page Cache/NVMe (embora não afetem consumidores em tempo real).',
      ],
      bestPractices: [
        'Configurar `FULL_TRANSITIVE` ou `BACKWARD_TRANSITIVE` em tópicos corporativos críticos partilhados por múltiplas equipas.',
        'Nunca reutilizar nomes de tópicos nem alterar o tipo de um campo existente (ex.: `int` -> `string`); criar um campo novo ou nova versão major do tópico.',
      ],
      enterpriseUseCases: [
        'Plataformas de eventos em arquitetura Kappa mantendo 2 anos de histórico reprocessável diretamente no Kafka com custo S3.',
      ],
      relatedTechnologies: [
        { name: 'Apache Avro / Protobuf / Karapace', relationship: 'Formatos binários fortemente tipados e alternativa open-source de Schema Registry.' },
      ],
      summary: [
        'Schema Registry com `BACKWARD`/`FULL` protege consumidores contra quebras de serialização.',
        'Tiered Storage separa retenção histórica barata (S3) da performance de baixa latência em disco local (NVMe).',
      ],
    },
  ],
};
