import { ModuleData } from '../../types/knowledge';

export const module12: ModuleData = {
  id: 'desenvolvimento-software',
  number: '12',
  slug: 'desenvolvimento-de-software',
  title: 'Desenvolvimento de Software',
  shortTitle: 'Desenvolvimento de Software',
  domain: 'engenharia-software',
  domainLabel: 'Engenharia de Software',
  iconName: 'Code2',
  description:
    'Engenharia de software: Clean Code & SOLID, POO, Padrões de Arquitetura (Hexagonal, Microsserviços), APIs REST, Integração síncrona/assíncrona, Dependências, Tratamento de erros, Logging estruturado, Java e Python.',
  objectives: [
    'Aplicar princípios SOLID, Clean Code e Programação Orientada a Objetos (composição sobre herança).',
    'Selecionar padrões arquiteturais adequados (Layered, Hexagonal/Ports & Adapters, Monólito Modular vs. Microsserviços).',
    'Projetar APIs REST idempotentes, integrações resilientes (Circuit Breaker/Outbox), tratamento de erros RFC 9457 e logging JSON.',
    'Dominar ecossistemas e boas práticas idiomáticas de Java moderno (JVM, GC, Streams, Records, Spring) e Python (Type Hints, Asyncio, FastAPI).',
  ],
  chapters: [
    {
      id: 'mod12-cap01',
      number: '01',
      title: 'Boas Práticas de Programação',
      subtitle: 'Princípios SOLID, Clean Code, DRY vs. Rule of Three, KISS, YAGNI e funções puras.',
      definition: [
        'Boas práticas de programação abrangem princípios de desenho modular que mantêm o código legível, testável, coeso e barato de evoluir ao longo do tempo — reduzindo o acoplamento acidental e a complexidade cognitiva.',
      ],
      theory: [
        'Os cinco princípios SOLID (Robert C. Martin) guiam a estruturação modular: Single Responsibility Principle (uma classe/módulo deve ter apenas um motivo ou ator de negócio para mudar); Open/Closed Principle (aberto a extensão via abstrações, fechado a modificação de código estável); Liskov Substitution Principle (subtipos têm de respeitar integralmente o contrato comportamental do tipo base); Interface Segregation Principle (preferir interfaces pequenas e focadas a interfaces monolíticas); Dependency Inversion Principle (módulos de alto nível dependem de abstrações/interfaces, não de implementações concretas de infraestrutura).',
        'Complementam-se com KISS (Keep It Simple — evitar abstrações prematuras), YAGNI (You Aren’t Gonna Need It — não construir generalizações especulativas para requisitos hipotéticos) e a Regra dos Três sobre DRY (duplicação acidental de duas lógicas parecidas que evoluem separadamente é melhor do que criar um acoplamento errado demasiado cedo).',
      ],
      technicalDetails: [
        {
          id: 'mod12-cap01-sub01',
          title: 'Complexidade Ciclomática e Guard Clauses (Early Return)',
          content: [
            'Aninhamentos profundos (`if` dentro de `if` dentro de `for`) multiplicam a carga cognitiva e os caminhos de teste. Aplicar Guard Clauses (validar condições de erro no início e retornar/lançar imediatamente) achata o fluxo mantendo o caminho feliz (happy path) à esquerda.',
          ],
        },
      ],
      architecture: {
        description: [
          'Inversão de Dependências: Camada de Domínio define uma Interface (`OrderRepository`) -> Camada de Infraestrutura implementa (`PostgresOrderRepository`) sendo injetada em runtime via Dependency Injection.',
        ],
        components: [
          {
            name: 'Dependency Inversion + Injection',
            role: 'Permite testar lógica de negócio sem base de dados real e trocar implementações sem tocar no domínio.',
            details: 'Preferir Constructor Injection explícita em vez de field injection oculta.',
          },
        ],
      },
      usageExamples: [
        'Aplicação de Strategy Pattern (OCP) para suportar novos métodos de pagamento sem encher uma função central com dezenas de `if/else`.',
      ],
      codeExamples: [
        {
          title: 'Aplicação de Dependency Inversion e Open/Closed Principle (Python)',
          language: 'python',
          explanation:
            'Desacopla o serviço de faturação de implementações concretas de notificação usando `Protocol` (abstração estrutural) e injeção no construtor.',
          code: `from typing import Protocol

class NotificationSender(Protocol):
    def send(self, recipient: str, message: str) -> None: ...

class InvoiceService:
    def __init__(self, notifier: NotificationSender) -> None:
        self._notifier = notifier  # Depende da abstração, não de SMTP/SMS concreto

    def finalize_invoice(self, invoice_id: str, customer_email: str) -> None:
        if not invoice_id:
            raise ValueError("invoice_id obrigatório")  # Guard clause
        # Lógica de domínio isolada...
        self._notifier.send(customer_email, f"Fatura {invoice_id} emitida.")`,
        },
      ],
      advantages: [
        'Código previsível, fácil de rever em Pull Requests e resistente a regressões.',
      ],
      limitations: [
        'Aplicar padrões GoF e interfaces em excesso para problemas triviais viola KISS e cria labirintos de indireção.',
      ],
      bestPractices: [
        'Usar Constructor Injection para tornar todas as dependências obrigatórias visíveis e imutáveis.',
        'Preferir Guard Clauses para eliminar pirâmides de `if/else` aninhados.',
      ],
      enterpriseUseCases: [
        'Codebases de longa vida mantidas por dezenas de programadores durante 5–10 anos.',
      ],
      relatedTechnologies: [
        { name: 'SonarQube / Ruff / Checkstyle', relationship: 'Ferramentas de análise estática que medem complexidade ciclomática e code smells.' },
      ],
      summary: [
        'SOLID promove alta coesão, baixo acoplamento e inversão de dependências.',
        'KISS, YAGNI e Guard Clauses mantêm o código simples e legível.',
      ],
    },
    {
      id: 'mod12-cap02',
      number: '02',
      title: 'Programação Orientada a Objetos',
      subtitle: 'Encapsulamento, Abstração, Polimorfismo, Composição sobre Herança e Value Objects.',
      definition: [
        'A Programação Orientada a Objetos (POO) estrutura sistemas como colaboração entre objetos que encapsulam estado privado e comportamento coeso, expondo contratos claros enquanto protegem os seus invariantes internos.',
      ],
      theory: [
        'Encapsulamento verdadeiro não significa gerar automaticamente `getters` e `setters` públicos para todos os campos (o que cria modelos anémicos — Anemic Domain Model): significa impedir que código externo coloque o objeto num estado inválido (ex.: em vez de `order.setStatus("SHIPPED")` livre, expor `order.ship()`, que valida internamente se já foi pago).',
        'Princípio essencial: "Preferir Composição sobre Herança" (Composition over Inheritance). Heranças profundas criam o problema da classe base frágil (alterar a superclasse quebra subclasses inesperadamente) e rigidez em tempo de compilação; composição delega capacidades a objetos colaborativos injetados.',
      ],
      technicalDetails: [
        {
          id: 'mod12-cap02-sub01',
          title: 'Entities vs. Value Objects e Imutabilidade',
          content: [
            'Uma Entidade possui identidade contínua ao longo do tempo (`Customer` com `customerId`), mesmo que mude de nome ou morada. Um Value Object é definido inteiramente pelos seus atributos, sem identidade própria, e deve ser IMUTÁVEL (ex.: `Money(amount, currency)`, `EmailAddress`, `DateRange`): validar no construtor garante que um `Money` negativo ou `EmailAddress` malformado nunca existe em memória.',
          ],
        },
      ],
      architecture: {
        description: [
          'Modelo de domínio rico encapsulando invariantes dentro de Entidades e Value Objects imutáveis em vez de espalhar validações por dezenas de serviços.',
        ],
        components: [
          {
            name: 'Rich Domain Entity',
            role: 'Protege invariantes de negócio através de métodos expressivos de domínio.',
            details: 'Evita setters públicos indiscriminados.',
          },
          {
            name: 'Immutable Value Object (`record` / `@dataclass(frozen=True)`)',
            role: 'Garante segurança por construção (validation-on-construction) e thread-safety.',
            details: 'Dois Value Objects com os mesmos valores são iguais por definição (`equals`).',
          },
        ],
      },
      usageExamples: [
        'Modelar `Money` como Value Object imutável prevenindo somas acidentais entre moedas diferentes (`EUR + USD`).',
      ],
      codeExamples: [
        {
          title: 'Value Object Imutável e Encapsulamento de Invariantes em Java (Java 21 Record)',
          language: 'java',
          explanation:
            'Usa `record` imutável do Java moderno com Compact Constructor para validar invariantes na construção e impedir operações entre moedas incompatíveis.',
          code: `import java.math.BigDecimal;
import java.util.Currency;
import java.util.Objects;

public record Money(BigDecimal amount, Currency currency) {
    public Money {
        Objects.requireNonNull(amount, "amount obrigatório");
        Objects.requireNonNull(currency, "currency obrigatório");
        if (amount.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Montante monetário não pode ser negativo");
        }
    }

    public Money add(Money other) {
        if (!this.currency.equals(other.currency)) {
            throw new IllegalArgumentException(
                "Incompatibilidade de moedas: " + this.currency + " vs " + other.currency
            );
        }
        return new Money(this.amount.add(other.amount), this.currency);
    }
}`,
        },
      ],
      advantages: [
        'Redução de bugs de estado inválido e eliminação de verificações repetidas (`if email != null && ...`) por toda a base de código.',
      ],
      limitations: [
        'Abuso de herança múltipla ou hierarquias de 5 níveis torna o código extremamente difícil de rastrear.',
      ],
      bestPractices: [
        'Usar composição em vez de herança para partilhar comportamento entre classes não relacionadas.',
        'Tornar Value Objects e DTOs estritamente imutáveis.',
      ],
      enterpriseUseCases: [
        'Domínios financeiros, faturação, motores de regras de seguros e sistemas logísticos (DDD).',
      ],
      relatedTechnologies: [
        { name: 'Domain-Driven Design (DDD)', relationship: 'Metodologia de modelação que formaliza Entities, Value Objects e Aggregates.' },
      ],
      summary: [
        'Encapsulamento protege invariantes de negócio; getters/setters indiscriminados quebram o encapsulamento.',
        'Preferir composição à herança e tornar Value Objects imutáveis.',
      ],
    },
    {
      id: 'mod12-cap03',
      number: '03',
      title: 'Padrões de Arquitetura',
      subtitle: 'Arquitetura em Camadas (Layered), Hexagonal (Ports & Adapters), Monólito Modular vs. Microsserviços.',
      definition: [
        'Os padrões arquiteturais macro definem como os componentes principais de um sistema são organizados, onde residem as fronteiras de dependência e como a lógica de negócio é isolada de detalhes técnicos mutáveis (frameworks web, bases de dados, brokers).',
      ],
      theory: [
        'Na Arquitetura em Camadas clássica (`Controller -> Service -> Repository -> DB`), o risco frequente é que a camada de negócio acaba por depender diretamente das anotações e entidades da base de dados (dependência transitiva para baixo).',
        'A Arquitetura Hexagonal (Ports & Adapters, Alistair Cockburn) e a Clean Architecture invertem esta relação colocando o Domínio e os Casos de Uso no centro sem NENHUMA dependência de infraestrutura externa: o núcleo define Ports (interfaces de entrada como UseCases e interfaces de saída como `OrderRepository`), e adaptadores externos (REST Controller, Kafka Consumer, JPA/SQL Repository) ligam-se a essas portas.',
      ],
      technicalDetails: [
        {
          id: 'mod12-cap03-sub01',
          title: 'Monólito Modular vs. Microsserviços',
          content: [
            'Microsserviços trazem escalabilidade e deploy independentes por equipa, mas introduzem latência de rede, consistência eventual, tracing distribuído e alto custo operacional. Para a maioria dos sistemas iniciais ou equipas pequenas/médias, um Monólito Modular (fronteiras estritas de módulos/domínios num único processo implantável com chamadas diretas em memória e transações ACID locais) oferece velocidade superior mantendo o caminho aberto para extração futura de serviços se a escala exigir.',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura Hexagonal (Ports & Adapters): Driving Adapters (REST/CLI/Kafka Consumer) -> Input Ports -> Core Domain -> Output Ports <- Driven Adapters (PostgreSQL/Kafka Producer/External HTTP).',
        ],
        diagramId: 'software-hexagonal-rest',
        components: [
          {
            name: 'Domain & Application Core',
            role: 'Contém regras de negócio puras e orquestração de casos de uso.',
            details: 'Zero dependências de frameworks HTTP ou ORM SQL.',
          },
          {
            name: 'Adapters (Primary & Secondary)',
            role: 'Traduzem protocolos externos (JSON/HTTP, SQL, Avro) para tipos do domínio.',
            details: 'Facilmente substituíveis ou testáveis isoladamente.',
          },
        ],
      },
      usageExamples: [
        'Migrar camada de persistência de MySQL para DynamoDB ou adicionar interface gRPC ao lado da REST sem alterar uma única linha da lógica de negócio.',
      ],
      codeExamples: [
        {
          title: 'Estrutura de Pacotes de Arquitetura Hexagonal / Monólito Modular',
          language: 'text',
          explanation:
            'Organização idiomática por domínio/módulo funcional isolando o núcleo de negócio dos adaptadores de entrada e saída.',
          code: `src/
└── orders/                          # Módulo de domínio delimitado
    ├── domain/                      # Entidades, Value Objects e regras puras (0 dependências externas)
    │   ├── Order.java
    │   └── Money.java
    ├── application/                 # Casos de uso e definição de Ports (Interfaces)
    │   ├── port/in/CreateOrderUseCase.java
    │   ├── port/out/OrderRepositoryPort.java
    │   └── service/CreateOrderService.java
    └── adapter/                     # Detalhes técnicos plugáveis
        ├── in/web/OrderRestController.java
        ├── in/messaging/PaymentEventListener.java
        └── out/persistence/PostgresOrderAdapter.java`,
        },
      ],
      comparisonTable: {
        title: 'Monólito Modular vs. Microsserviços',
        headers: ['Dimensão', 'Monólito Modular', 'Microsserviços'],
        rows: [
          ['Comunicação Interna', 'Chamadas em memória (< 1 µs)', 'Rede HTTP/gRPC/Broker (ms + falhas parciais)'],
          ['Transações', 'ACID local simples', 'Sagas / Outbox / Consistência Eventual'],
          ['Complexidade Operacional', 'Baixa (1 artefacto/pipeline)', 'Alta (Service Discovery, Mesh, Tracing, N pipelines)'],
          ['Indicado Quando', 'Equipas pequenas/médias, domínio em evolução', 'Dezenas de equipas independentes ou escalas muito díspares'],
        ],
      },
      advantages: [
        'Arquitetura Hexagonal torna o núcleo testável em milissegundos e imune à obsolescência de frameworks.',
      ],
      limitations: [
        'Hexagonal completa com mapeamento estrito entre entidades de domínio, entidades JPA e DTOs gera algum código de mapeamento (mitigável com MapStruct ou records concisos).',
      ],
      bestPractices: [
        'Começar com Monólito Modular bem fronteirizado (ex.: validado via ArchUnit/Spring Modulith) antes de partir para microsserviços.',
        'Impor regras automáticas de dependência no CI impedindo o domínio de importar pacotes de infraestrutura.',
      ],
      enterpriseUseCases: [
        'Sistemas core empresariais de longa duração onde frameworks web ou motores de BD mudam ao longo da década.',
      ],
      relatedTechnologies: [
        { name: 'Spring Modulith / ArchUnit', relationship: 'Validam automaticamente fronteiras arquiteturais em tempo de teste.' },
      ],
      summary: [
        'Arquitetura Hexagonal mantém o domínio no centro, dependente apenas de Ports (interfaces) implementados por Adapters.',
        'Monólito Modular é frequentemente superior a microsserviços prematuros.',
      ],
    },
    {
      id: 'mod12-cap04',
      number: '04',
      title: 'APIs REST',
      subtitle: 'Modelação por recursos, semântica e idempotência HTTP, códigos de estado, paginação cursor-based e OpenAPI.',
      definition: [
        'Uma API REST (Representational State Transfer) expõe capacidades de sistema através de recursos identificados por URIs uniformes e manipulados com os métodos padronizados do protocolo HTTP, mantendo comunicação stateless entre cliente e servidor.',
      ],
      theory: [
        'Os métodos HTTP possuem propriedades contratuais rigorosas: `GET` e `HEAD` são Seguros (não alteram estado) e Idempotentes; `PUT` e `DELETE` são Idempotentes (repetir o mesmo pedido N vezes resulta no mesmo estado final no servidor — `PUT` substitui integralmente o recurso); `POST` NÃO é seguro nem idempotente (cada chamada cria um novo recurso, salvo uso explícito de cabeçalho `Idempotency-Key`); `PATCH` aplica atualizações parciais.',
        'Para listas grandes, nunca usar paginação `OFFSET/LIMIT` em tabelas com milhões de linhas (onde `OFFSET 1000000` obriga a BD a descartar 1 milhão de linhas e sofre duplicações se novas linhas entrarem durante a navegação): usar Paginação Baseada em Cursor / Keyset (`?cursor=...&limit=50`).',
      ],
      technicalDetails: [
        {
          id: 'mod12-cap04-sub01',
          title: 'Códigos de Estado HTTP e Versionamento',
          content: [
            'Usar códigos com rigor semântico: `200 OK`, `201 Created` (com cabeçalho `Location`), `202 Accepted` (processamento assíncrono enfileirado), `204 No Content`, `400 Bad Request` (sintaxe/validação), `401 Unauthorized` (não autenticado), `403 Forbidden` (autenticado mas sem permissão), `404 Not Found`, `409 Conflict` (conflito de estado/versão otimista), `422 Unprocessable Content`, `429 Too Many Requests` (com `Retry-After`) e `500/503` para falhas do servidor.',
          ],
        },
      ],
      architecture: {
        description: [
          'Contrato REST documentado via OpenAPI 3.1 (Contract-First) atrás de API Gateway com Rate Limiting, autenticação JWT/OAuth2 e paginação por cursor.',
        ],
        components: [
          {
            name: 'OpenAPI 3.1 Specification',
            role: 'Contrato legível por máquina que gera documentação interativa e valida pedidos/respostas.',
            details: 'Elimina desalinhamentos entre backend e clientes web/móveis.',
          },
          {
            name: 'Idempotency-Key Middleware',
            role: 'Armazena temporariamente (ex.: Redis) respostas de `POST` críticos (pagamentos) por chave de cliente.',
            details: 'Impede cobranças duplas quando clientes móveis retentam após timeout de rede.',
          },
        ],
      },
      usageExamples: [
        'API de pagamentos protegida por `Idempotency-Key`, rate limiting `429` e listagem paginada por cursor.',
      ],
      codeExamples: [
        {
          title: 'Especificação OpenAPI 3.1 para Criação Idempotente e Paginação por Cursor (YAML)',
          language: 'yaml',
          explanation:
            'Define contrato REST com cabeçalho `Idempotency-Key` no `POST` e resposta paginada via cursor.',
          code: `openapi: 3.1.0
info:
  title: Orders API
  version: 1.0.0
paths:
  /v1/orders:
    post:
      summary: Criar encomenda de forma segura e idempotente
      parameters:
        - name: Idempotency-Key
          in: header
          required: true
          schema:
            type: string
            format: uuid
      responses:
        "201":
          description: Encomenda criada
          headers:
            Location:
              schema:
                type: string
        "409":
          description: Conflito com pedido em curso para a mesma chave
    get:
      summary: Listar encomendas com paginação Keyset/Cursor
      parameters:
        - name: cursor
          in: query
          schema:
            type: string
        - name: limit
          in: query
          schema:
            type: integer
            default: 50
            maximum: 100
      responses:
        "200":
          description: Página de resultados com próximo cursor`,
        },
      ],
      advantages: [
        'Universalidade absoluta sobre HTTP, caching nativo (`ETag`, `Cache-Control`) e interoperabilidade em qualquer linguagem.',
      ],
      limitations: [
        'Over-fetching/under-fetching em grafos complexos de UI (onde GraphQL pode ser útil) e menor eficiência binária do que gRPC em chamadas internas de altíssimo débito.',
      ],
      bestPractices: [
        'Nomear URIs com substantivos no plural (`/v1/orders/{id}/items`), nunca verbos (`/createOrder`).',
        'Suportar `Idempotency-Key` em todos os endpoints `POST` que alteram saldos ou criam cobranças.',
      ],
      enterpriseUseCases: [
        'APIs públicas de parceiros, Open Banking (PSD2) e gateways de aplicações móveis/web.',
      ],
      relatedTechnologies: [
        { name: 'OpenAPI / gRPC / GraphQL', relationship: 'Alternativas complementares para comunicação interna de alto débito (gRPC) ou grafos flexíveis (GraphQL).' },
      ],
      summary: [
        '`GET`, `PUT`, `DELETE` são idempotentes; `POST` requer `Idempotency-Key` explícita quando repetição não pode duplicar.',
        'Preferir paginação por Cursor/Keyset em vez de `OFFSET` para grandes volumes.',
      ],
    },
    {
      id: 'mod12-cap05',
      number: '05',
      title: 'Integração entre Serviços',
      subtitle: 'Comunicação síncrona (REST/gRPC) vs. assíncrona (Mensageria), Timeouts, Circuit Breaker, Bulkhead e Backoff.',
      definition: [
        'A integração entre serviços define os protocolos e padrões de resiliência pelos quais múltiplos serviços autónomos trocam dados e coordenam processos de negócio sem propagar falhas em cascata.',
      ],
      theory: [
        'Chamadas síncronas (HTTP/REST ou gRPC sobre HTTP/2 com Protobuf) acoplam a disponibilidade dos participantes: se A chama B síncronamente e B chama C, a disponibilidade conjunta é o produto das três (`0.99 * 0.99 * 0.99 = 97%`), e uma lentidão em C esgota todas as threads de A em segundos (Cascading Failure).',
        'Por isso, chamadas síncronas reservam-se a consultas em tempo real onde o cliente precisa da resposta imediata; comandos de longa duração ou notificações inter-domínios devem ser assíncronos via brokers de mensagens (Kafka/RabbitMQ).',
      ],
      technicalDetails: [
        {
          id: 'mod12-cap05-sub01',
          title: 'Padrões de Resiliência Obrigatórios em Chamadas de Rede',
          content: [
            'Timeouts explícitos (Connect + Read Timeout): nunca fazer chamadas HTTP com timeout infinito! Retries com Exponential Backoff + Jitter: apenas para métodos idempotentes e erros transitórios (`503`, timeout de ligação).',
            'Circuit Breaker (Closed -> Open -> Half-Open): se a taxa de falhas para um serviço externo ultrapassar 50%, o disjuntor abre e falha imediatamente localmente (ou devolve fallback em cache) durante 30 segundos, dando tempo ao serviço degradado para recuperar em vez de o bombardear com retries. Bulkhead: isola pools de threads/ligações por dependência externa para que uma API lenta de SMS nunca esgote as ligações para o gateway de pagamentos.',
          ],
        },
      ],
      architecture: {
        description: [
          'Envoltório resiliente de cliente externo: Rate Limiter -> Bulkhead -> Circuit Breaker -> Retry (with Jitter) -> Timeout HTTP/gRPC.',
        ],
        components: [
          {
            name: 'gRPC (HTTP/2 + Protobuf)',
            role: 'Comunicação interna síncrona ultrarrápida com contratos rígidos e streaming bidirecional.',
            details: 'Suporta Propagação de Deadlines (timeout global decrescente ao longo da cadeia de chamadas).',
          },
          {
            name: 'Circuit Breaker (Resilience4j / Polly / Envoy)',
            role: 'Corta chamadas a dependências falhadas evitando exaustão de threads e cascatas.',
            details: 'Estado Half-Open testa gradualmente a recuperação antes de fechar o circuito.',
          },
        ],
      },
      usageExamples: [
        'Serviço de encomendas usando gRPC com timeout de 500ms + Circuit Breaker para consultar stock em tempo real e Kafka assíncrono para emitir faturas e emails.',
      ],
      codeExamples: [
        {
          title: 'Configuração de Circuit Breaker, Retry e Timeout em Spring Boot (Resilience4j YAML)',
          language: 'yaml',
          explanation:
            'Configura proteção completa para chamadas a um gateway externo com janela deslizante de 20 chamadas, abertura a 50% de falhas e backoff exponencial.',
          code: `resilience4j:
  circuitbreaker:
    instances:
      shippingGateway:
        slidingWindowType: COUNT_BASED
        slidingWindowSize: 20
        failureRateThreshold: 50
        waitDurationInOpenState: 30s
        permittedNumberOfCallsInHalfOpenState: 5
  retry:
    instances:
      shippingGateway:
        maxAttempts: 3
        waitDuration: 300ms
        enableExponentialBackoff: true
        exponentialBackoffMultiplier: 2
        retryExceptions:
          - java.io.IOException
          - java.util.concurrent.TimeoutException`,
        },
      ],
      advantages: [
        'Isolamento de falhas parciais e degradação graciosa em vez de colapso total da plataforma.',
      ],
      limitations: [
        'Integração assíncrona exige que interfaces de utilizador lidem com estados pendentes ("A processar pedido").',
      ],
      bestPractices: [
        'Definir sempre timeouts explícitos em TODOS os clientes HTTP, gRPC e drivers de base de dados.',
        'Combinar Bulkheads e Circuit Breakers para evitar que um único parceiro lento trave todo o servidor.',
      ],
      enterpriseUseCases: [
        'Plataformas ligadas a múltiplos fornecedores externos (transportadoras, bancos, antifraude) sujeitos a degradações independentes.',
      ],
      relatedTechnologies: [
        { name: 'Envoy / Istio / Resilience4j', relationship: 'Implementam resiliência de rede a nível de infraestrutura (Sidecar) ou biblioteca.' },
      ],
      summary: [
        'Síncrono (REST/gRPC) acopla disponibilidade; Assíncrono (Kafka/Mensageria) desacopla domínios.',
        'Timeouts + Backoff com Jitter + Circuit Breaker + Bulkhead previnem falhas em cascata.',
      ],
    },
    {
      id: 'mod12-cap06',
      number: '06',
      title: 'Gestão de Dependências',
      subtitle: 'Lockfiles determinísticos, Maven/Gradle vs. uv/Poetry/pip, dependências transitivas, SBOM e Renovate/Dependabot.',
      definition: [
        'A gestão de dependências controla o ciclo de vida das bibliotecas externas utilizadas por um projeto — resolução de versões, integridade por hashes criptográficos, isolamento de ambientes, auditoria de vulnerabilidades (CVE) e licenças.',
      ],
      theory: [
        'Declarar apenas intervalos flexíveis (`requests>=2.28`) sem um Lockfile (`poetry.lock`, `uv.lock`, `package-lock.json`, `gradle.lockfile`) viola a reprodutibilidade de builds: um build que passou na sexta-feira pode falhar na segunda-feira porque uma dependência transitiva publicou uma versão nova com bug ou código malicioso.',
        'Além disso, ferramentas modernas (Dependabot, Renovate) abrem automaticamente Pull Requests semanais para atualizar dependências de forma controlada enquanto os testes CI validam ausência de quebras, e geram SBOMs (Software Bill of Materials — CycloneDX/SPDX) para auditoria instantânea perante novas vulnerabilidades críticas (como foi o caso Log4Shell).',
      ],
      technicalDetails: [
        {
          id: 'mod12-cap06-sub01',
          title: 'Isolamento de Ambientes e Cache Corporativa (Proxy Registry)',
          content: [
            'Em Python nunca instalar pacotes no sistema global; usar virtual environments (`uv`, `venv`, `Poetry`). Em ambientes empresariais, todos os builds apontam para um Proxy Registry interno (Nexus / Artifactory) que faz cache de artefactos, bloqueia pacotes com CVEs críticos ou licenças incompatíveis (GPL viral em software proprietário) e protege contra ataques de Dependency Confusion.',
          ],
        },
      ],
      architecture: {
        description: [
          'Manifesto de intenção (`pyproject.toml` / `pom.xml`) -> Resolução determinística congelada em Lockfile (`uv.lock`) -> Pull através de Artifactory/Nexus corporativo -> Verificação SCA + Geração de SBOM.',
        ],
        components: [
          {
            name: 'Lockfile (`uv.lock` / `package-lock.json`)',
            role: 'Fixa a árvore exata de dependências diretas e transitivas com hashes SHA-256.',
            details: 'Deve ser sempre commitado no Git para aplicações (builds 100% reproduzíveis).',
          },
          {
            name: 'SCA & SBOM (CycloneDX)',
            role: 'Inventário completo de componentes de terceiros para resposta rápida a vulnerabilidades.',
            details: 'Permite saber em segundos quais serviços usam uma versão vulnerável.',
          },
        ],
      },
      usageExamples: [
        'Builds reproduzíveis em CI usando `uv sync --frozen` (Python) ou `./gradlew build --locked` (Java).',
      ],
      codeExamples: [
        {
          title: 'Configuração Moderna de Projeto Python com pyproject.toml e Dependências Pinadas',
          language: 'ini',
          explanation:
            'Separa dependências de runtime das dependências de desenvolvimento/teste garantindo builds determinísticos com `uv.lock` ou `poetry.lock`.',
          code: `[project]
name = "orders-processor"
version = "1.4.0"
requires-python = ">=3.12"
dependencies = [
    "fastapi>=0.115.0,<0.116.0",
    "pydantic>=2.10.0,<3.0.0",
    "httpx>=0.28.0,<0.29.0",
    "structlog>=24.4.0,<25.0.0",
]

[dependency-groups]
dev = [
    "pytest>=8.3.0",
    "ruff>=0.8.0",
    "mypy>=1.13.0",
]`,
        },
      ],
      advantages: [
        'Builds determinísticos hoje e daqui a dois anos, mitigação rápida de CVEs e conformidade legal de licenças.',
      ],
      limitations: [
        'Deixar dependências congeladas sem atualizações regulares acumula "dívida de atualização" difícil de resolver de uma só vez.',
      ],
      bestPractices: [
        'Comitar sempre o Lockfile no Git para todas as aplicações e serviços.',
        'Executar builds de CI em modo frozen/locked (`npm ci`, `uv sync --frozen`) para proibir alterações silenciosas de versões durante o build.',
      ],
      enterpriseUseCases: [
        'Conformidade com regulamentações de segurança (NIS2, DORA, CRA) exigindo SBOM atualizado por aplicação.',
      ],
      relatedTechnologies: [
        { name: 'uv / Poetry / Maven / Gradle / Renovate', relationship: 'Ecossistema moderno de resolução e automação de atualizações.' },
      ],
      summary: [
        'Lockfiles garantem builds determinísticos fixando dependências diretas, transitivas e hashes.',
        'SBOMs e automação (Renovate/Dependabot) reduzem exposição a vulnerabilidades conhecidas.',
      ],
    },
    {
      id: 'mod12-cap07',
      number: '07',
      title: 'Tratamento de Erros',
      subtitle: 'Fail-Fast, Erros Recuperáveis vs. Irrecuperáveis, Padrão Result vs. Exceções e Problem Details (RFC 9457).',
      definition: [
        'O tratamento de erros define como uma aplicação deteta, propaga, transforma, regista e comunica condições anómalas — distinguindo falhas de negócio esperadas (ex.: saldo insuficiente) de defeitos técnicos ou falhas de infraestrutura sem nunca engolir exceções silenciosamente nem expor stack traces internos a clientes externos.',
      ],
      theory: [
        'Uma regra de ouro é Fail-Fast na fronteira de entrada: validar entradas e pré-condições logo no início antes de alterar estado parcial. Em contrapartida, nunca usar exceções genéricas (`catch (Exception e) {}` vazio — "Pokémon Exception Handling") porque mascara bugs graves.',
        'Para APIs HTTP REST, a norma RFC 9457 (sucessora da RFC 7807) padroniza respostas de erro estruturadas em JSON (`application/problem+json`) contendo `type`, `title`, `status`, `detail` e `instance`, fornecendo clareza aos clientes integradores sem vazar detalhes internos de SQL ou caminhos de ficheiro.',
      ],
      technicalDetails: [
        {
          id: 'mod12-cap07-sub01',
          title: 'Erros de Domínio Explícitos e Mapeamento Global na Fronteira',
          content: [
            'Em vez de lançar `RuntimeException` genérica ou acoplar códigos HTTP (`404`, `422`) dentro das regras de negócio do domínio, o domínio lança exceções semânticas específicas (ou retorna objetos `Result<T, DomainError>`) como `InsufficientFundsError`. Um Global Exception Handler na camada web traduz cada erro de domínio para o respetivo código HTTP e formato RFC 9457.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fronteira de Tradução de Erros: Exceção/Result de Domínio -> Global Exception Handler -> Log estruturado completo (interno, com stack trace) + Resposta limpa RFC 9457 (externa, com `trace_id`).',
        ],
        components: [
          {
            name: 'Global Exception Handler',
            role: 'Ponto único de tradução de erros internos para respostas HTTP seguras e uniformes.',
            details: 'Garante que erros `500` nunca devolvem stack traces ou queries SQL ao cliente.',
          },
          {
            name: 'RFC 9457 Problem Details',
            role: 'Formato normalizado `application/problem+json` legível por clientes e SDKs.',
            details: 'Inclui `traceId` para o suporte localizar imediatamente o incidente nos logs.',
          },
        ],
      },
      usageExamples: [
        'Resposta padronizada em APIs REST de erro de validação ou violação de regra de negócio.',
      ],
      codeExamples: [
        {
          title: 'Resposta Padronizada RFC 9457 Problem Details (JSON)',
          language: 'json',
          explanation:
            'Payload `application/problem+json` devolvido pela API em caso de regra de negócio violada, incluindo identificador de correlação seguro sem expor detalhes internos.',
          code: `{
  "type": "https://api.empresa.pt/errors/insufficient-stock",
  "title": "Stock insuficiente para completar a encomenda",
  "status": 422,
  "detail": "O artigo SKU-401 dispõe apenas de 2 unidades disponíveis (pedidas: 5).",
  "instance": "/v1/orders",
  "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
  "invalidItems": [
    { "sku": "SKU-401", "requested": 5, "available": 2 }
  ]
}`,
        },
      ],
      advantages: [
        'Experiência previsível para clientes consumidores da API, segurança reforçada e diagnóstico rápido via `traceId`.',
      ],
      limitations: [
        'Uso excessivo de exceções para fluxo normal esperado em loops apertados penaliza CPU devido à captura da stack trace na JVM/Python.',
      ],
      bestPractices: [
        'Nunca engolir exceções com blocos `catch` vazios; registar ou propagar com contexto.',
        'Nunca devolver stack traces, nomes de tabelas SQL ou versões internas em respostas de erro HTTP externas.',
      ],
      enterpriseUseCases: [
        'APIs públicas e portais bancários sujeitos a auditorias de segurança OWASP API Top 10.',
      ],
      relatedTechnologies: [
        { name: 'RFC 9457 / Spring ProblemDetail / FastAPI Exception Handlers', relationship: 'Suporte nativo moderno ao padrão Problem Details.' },
      ],
      summary: [
        'Validar cedo (Fail-Fast), nunca capturar exceções silenciosamente e separar erros de domínio de códigos HTTP.',
        'RFC 9457 padroniza respostas de erro JSON seguras com `traceId` de diagnóstico.',
      ],
    },
    {
      id: 'mod12-cap08',
      number: '08',
      title: 'Logging Aplicacional',
      subtitle: 'Structured Logging (JSON), Níveis de Log, Correlation/Trace IDs, MDC e Proteção de PII/Segredos.',
      definition: [
        'O logging aplicacional regista eventos discretos relevantes ocorridos durante a execução de um programa, permitindo auditar operações, diagnosticar erros em produção e correlacionar ações através de sistemas distribuídos.',
      ],
      theory: [
        'Logs em texto livre (`print("Erro ao processar pedido " + id)`) são difíceis de indexar e consultar em escala. O padrão industrial é o Structured Logging em JSON: cada linha de log é um objeto JSON com campos fixos (`timestamp` ISO-8601 UTC, `level`, `service`, `event`, `trace_id`, `order_id`, `duration_ms`), permitindo filtragem instantânea por atributos no Grafana Loki, Datadog ou OpenSearch.',
        'Para ligar todos os logs gerados por um mesmo pedido HTTP ou evento Kafka através de múltiplos serviços e threads, propaga-se um `trace_id` / `correlation_id` injetado automaticamente no contexto de logging (MDC — Mapped Diagnostic Context em Java ou `contextvars` em Python).',
      ],
      technicalDetails: [
        {
          id: 'mod12-cap08-sub01',
          title: 'Disciplina de Níveis de Log e Proteção de PII',
          content: [
            '`ERROR`: falha que exige atenção/ação (exceção inesperada, falha após retries — nunca usar ERROR para um 404 ou password errada do utilizador!). `WARN`: anomalia recuperada automaticamente (retry bem-sucedido, uso de fallback). `INFO`: marcos de ciclo de vida e eventos de negócio relevantes. `DEBUG`: detalhe fino ativado apenas temporariamente em troubleshooting.',
            'Regra crítica de segurança e GDPR: NUNCA registar passwords, tokens JWT, chaves de API, números de cartão de crédito ou dados PII sensíveis completos em logs — aplicar mascaramento/redação automática no logger.',
          ],
        },
      ],
      architecture: {
        description: [
          'Middleware HTTP/Kafka extrai `traceparent`/`X-Correlation-ID` -> Injeta no Contexto (`MDC`/`contextvars`) -> Logger emite JSON sanitizado para `stdout` -> Agente DaemonSet envia para agregador central.',
        ],
        components: [
          {
            name: 'MDC / Python `contextvars`',
            role: 'Anexa automaticamente `trace_id` e `tenant_id` a todas as mensagens emitidas durante aquele pedido.',
            details: 'Limpar sempre o contexto no `finally` ao terminar o pedido para evitar contaminação entre pedidos na mesma thread.',
          },
        ],
      },
      usageExamples: [
        'Rastrear exatamente todos os passos de uma encomenda falhada entre API Gateway, Orders Service e Payments Service filtrando apenas por `trace_id`.',
      ],
      codeExamples: [
        {
          title: 'Logging Estruturado JSON com Contexto Automático (Python structlog)',
          language: 'python',
          explanation:
            'Configura logging estruturado JSON com timestamps UTC ISO-8601, contexto vinculado por pedido (`bind_contextvars`) e filtragem de campos sensíveis.',
          code: `import structlog
from structlog.contextvars import bind_contextvars, clear_contextvars

structlog.configure(
    processors=[
        structlog.contextvars.merge_contextvars,
        structlog.processors.add_log_level,
        structlog.processors.TimeStamper(fmt="iso", utc=True),
        structlog.processors.JSONRenderer(),
    ]
)

log = structlog.get_logger("orders_service")

def handle_order_request(trace_id: str, order_id: str) -> None:
    clear_contextvars()
    bind_contextvars(trace_id=trace_id, order_id=order_id)
    log.info("order_processing_started", currency="EUR")
    # Saída JSON automática:
    # {"currency":"EUR","event":"order_processing_started","level":"info","order_id":"ORD-99","timestamp":"2026-12-11T10:30:00Z","trace_id":"abc-123"}`,
        },
      ],
      advantages: [
        'Pesquisas analíticas imediatas sobre logs em ferramentas centralizadas sem expressões regulares frágeis.',
      ],
      limitations: [
        'Logs `INFO`/`DEBUG` excessivos dentro de loops apertados saturam disco, I/O da aplicação e faturas do sistema de agregação.',
      ],
      bestPractices: [
        'Escrever logs estruturados JSON para `stdout` em aplicações contentorizadas (12-Factor App).',
        'Mascarar/omitir estritamente segredos e dados PII antes da emissão.',
      ],
      enterpriseUseCases: [
        'Correlação operacional de logs distribuídos e trilhos de auditoria de transações.',
      ],
      relatedTechnologies: [
        { name: 'SLF4J + Logback (Java) / structlog (Python) / Grafana Loki', relationship: 'Bibliotecas e agregadores de referência para structured logging.' },
      ],
      summary: [
        'Usar JSON estruturado para `stdout`, propagar `trace_id` via MDC/`contextvars` e reservar `ERROR` para falhas reais.',
        'Nunca registar tokens, passwords ou PII sensível em logs.',
      ],
    },
    {
      id: 'mod12-cap09',
      number: '09',
      title: 'Desenvolvimento em Java',
      subtitle: 'JVM, Garbage Collection (G1GC / ZGC), Java 17/21 moderno (Records, Sealed Classes, Streams, Virtual Threads) e Spring Boot.',
      definition: [
        'O Java moderno (versões LTS 17 e 21+) é um ecossistema empresarial fortemente tipado executado sobre a JVM (Java Virtual Machine) com compilação JIT (Just-In-Time), gestão automática de memória e suporte avançado para concorrência de alta escala e microsserviços (Spring Boot / Quarkus).',
      ],
      theory: [
        'A JVM divide a memória em Heap (onde vivem objetos geridos pelo Garbage Collector — G1GC equilibrado por omissão ou ZGC geracional de pausas < 1 ms para heaps gigantes) e Metaspace (metadados de classes).',
        'O Java moderno evoluiu muito além do código verboso antigo: `record` cria classes de dados imutáveis numa linha; `sealed` classes restringem hierarquias de tipos com Pattern Matching exaustivo no `switch`; a API `Streams` processa coleções declarativamente; e o Java 21 introduziu Virtual Threads (Project Loom) — threads leves geridas pela JVM que permitem escalar milhões de operações I/O concorrentes usando código bloqueante simples e legível sem a complexidade reativa (WebFlux).',
      ],
      technicalDetails: [
        {
          id: 'mod12-cap09-sub01',
          title: 'Boas Práticas em Spring Boot e JVM em Contentores',
          content: [
            'Em Spring Boot 3+, usar injeção por construtor (sem `@Autowired` em campos), DTOs com `record` e Jakarta Bean Validation (`@Valid`, `@NotNull`), `spring.jpa.open-in-view=false` (para não manter ligações de base de dados abertas durante a renderização JSON!) e ativar Virtual Threads (`spring.threads.virtual.enabled=true`) em Java 21+.',
          ],
        },
      ],
      architecture: {
        description: [
          'Stack empresarial Java 21: Spring Boot 3 (Virtual Threads) + Spring Data JDBC/JPA + HikariCP Connection Pool + Actuator/Micrometer (métricas Prometheus) empacotado em imagem JRE minimalista.',
        ],
        components: [
          {
            name: 'Virtual Threads (Java 21)',
            role: 'Mapeiam milhares de threads virtuais leves sobre um pequeno pool de Carrier Threads do SO.',
            details: 'Quando uma Virtual Thread bloqueia em rede/SQL, liberta instantaneamente a thread do SO para outra tarefa.',
          },
          {
            name: 'HikariCP + `open-in-view=false`',
            role: 'Pool de ligações JDBC rápido mantendo transações SQL estritamente dentro da camada de serviço.',
            details: 'Evita exaustão do pool de base de dados sob alta concorrência.',
          },
        ],
      },
      usageExamples: [
        'Microsserviços financeiros de alto débito, consumidores Kafka Streams e APIs empresariais Spring Boot 3.',
      ],
      codeExamples: [
        {
          title: 'Serviço REST Conciso com Java 21 Record, Streams e Injeção por Construtor (Java)',
          language: 'java',
          explanation:
            'Demonstra idiomática moderna Java 21 com `record` imutável, validação declarativa e processamento com Streams.',
          code: `package com.empresa.orders.api;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.net.URI;
import java.util.List;

public record OrderItemRequest(@NotBlank String sku, @Positive int quantity, @Positive BigDecimal unitPrice) {}
public record CreateOrderRequest(@NotBlank String customerId, @Valid List<OrderItemRequest> items) {}

@RestController
@RequestMapping("/v1/orders")
public class OrderController {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderSummary> create(@Valid @RequestBody CreateOrderRequest req) {
        BigDecimal total = req.items().stream()
            .map(i -> i.unitPrice().multiply(BigDecimal.valueOf(i.quantity())))
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        OrderSummary created = orderService.createOrder(req.customerId(), total);
        return ResponseEntity.created(URI.create("/v1/orders/" + created.id())).body(created);
    }
}`,
        },
      ],
      advantages: [
        'Desempenho JIT excecional para cargas sustentadas, segurança de tipos em tempo de compilação e ecossistema maduro de observabilidade/dados.',
      ],
      limitations: [
        'Tempo de arranque a frio (cold start) e consumo base de memória superiores a Go/Rust (mitigável com GraalVM Native Image ou CRaC quando necessário).',
      ],
      bestPractices: [
        'Definir sempre `spring.jpa.open-in-view=false` e usar projeções DTO em queries de leitura.',
        'Preferir `BigDecimal` para dinheiro, `Instant`/`OffsetDateTime` para datas e `Optional` apenas como tipo de retorno (nunca em campos ou parâmetros).',
      ],
      enterpriseUseCases: [
        'Sistemas core bancários, seguradoras, pipelines Kafka/Flink/Spark e backends empresariais críticos.',
      ],
      relatedTechnologies: [
        { name: 'Spring Boot 3 / Micrometer / GraalVM', relationship: 'Framework aplicacional padrão, métricas e compilação nativa AOT.' },
      ],
      summary: [
        'Java 21 moderniza a linguagem com `records`, `sealed` types, Pattern Matching e Virtual Threads.',
        'Em Spring Boot, usar Constructor Injection, `open-in-view=false` e `-XX:MaxRAMPercentage` em contentores.',
      ],
    },
    {
      id: 'mod12-cap10',
      number: '10',
      title: 'Desenvolvimento em Python',
      subtitle: 'Tipagem estática (Type Hints + mypy/Pydantic), Asyncio, FastAPI, GIL vs. Multiprocessing, Ruff e boas práticas.',
      definition: [
        'O Python moderno é uma linguagem expressiva de propósito geral dominante em Engenharia de Dados, Automação, Machine Learning e desenvolvimento rápido de APIs web assíncronas (FastAPI), combinando produtividade elevada com ferramentas modernas de verificação estática de tipos e validação em runtime.',
      ],
      theory: [
        'No interpretador padrão CPython, o GIL (Global Interpreter Lock) impede que múltiplas threads executem bytecode Python em paralelo dentro do mesmo processo para tarefas CPU-bound (embora o Python 3.13+ já suporte builds experimentais free-threaded). Assim: para tarefas I/O-bound (chamadas HTTP, queries assíncronas), usa-se `asyncio` (concorrência cooperativa single-threaded de alta escala); para tarefas CPU-bound puras em Python, usa-se `multiprocessing` ou bibliotecas nativas em C/Rust (NumPy, Polars, PyArrow) que libertam o GIL.',
        'Embora Python seja dinamicamente tipado, projetos profissionais utilizam obrigatoriamente Type Hints (`def calc(x: Decimal) -> Decimal:`) verificados estaticamente no CI via `mypy` ou `pyright`, e validação rigorosa na entrada via `Pydantic v2` (cujo núcleo corre em Rust).',
      ],
      technicalDetails: [
        {
          id: 'mod12-cap10-sub01',
          title: 'Armadilhas Clássicas em Python e FastAPI Assíncrono',
          content: [
            '1) Argumentos mutáveis por omissão (`def add_item(items=[]):`) partilham a mesma lista entre chamadas — usar sempre `None` e inicializar dentro da função. 2) Chamar bibliotecas síncronas bloqueantes (`requests`, `time.sleep`, driver SQL síncrono) dentro de uma rota `async def` no FastAPI congela todo o Event Loop bloqueando todos os clientes concorrentes! Em rotas `async def`, usar apenas drivers assíncronos (`httpx.AsyncClient`, `asyncpg`, `asyncio.sleep`).',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura típica Python Backend / Data API: Uvicorn/Gunicorn Workers -> FastAPI (Asyncio Event Loop) -> Pydantic v2 Validation -> `asyncpg`/`httpx` (Non-blocking I/O).',
        ],
        components: [
          {
            name: 'Pydantic v2 + Type Hints',
            role: 'Validação ultrarrápida de esquemas JSON na fronteira e geração automática de OpenAPI no FastAPI.',
            details: 'Converte erros de entrada automaticamente em respostas `422` estruturadas.',
          },
          {
            name: 'Ruff & mypy',
            role: 'Linting/formatação ultrarrápida em Rust (`ruff`) e verificação estática de tipos (`mypy`).',
            details: 'Garantem qualidade equivalente a linguagens compiladas antes da execução.',
          },
        ],
      },
      usageExamples: [
        'Construção de APIs de inferência de Machine Learning, gateways de ingestão de eventos e scripts de automação/pipelines.',
      ],
      codeExamples: [
        {
          title: 'Endpoint FastAPI Assíncrono com Pydantic v2, Type Hints e Context Manager (Python)',
          language: 'python',
          explanation:
            'Exemplifica validação estrita com Pydantic v2, injeção limpa, chamadas assíncronas não-bloqueantes (`httpx.AsyncClient`) e tratamento explícito de erros HTTP.',
          code: `from decimal import Decimal
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
import httpx

app = FastAPI(title="Pricing Service", version="1.0.0")

class QuoteRequest(BaseModel):
    sku: str = Field(min_length=3, max_length=32)
    quantity: int = Field(gt=0, le=10000)

class QuoteResponse(BaseModel):
    sku: str
    unit_price_eur: Decimal
    total_eur: Decimal

@app.post("/v1/quotes", response_model=QuoteResponse)
async def calculate_quote(payload: QuoteRequest) -> QuoteResponse:
    # Uso estrito de cliente assíncrono não-bloqueante dentro de 'async def'
    async with httpx.AsyncClient(timeout=2.0) as client:
        resp = await client.get(f"https://catalog.internal/v1/items/{payload.sku}")
        if resp.status_code == 404:
            raise HTTPException(status_code=404, detail="Artigo não encontrado")
        resp.raise_for_status()
        unit_price = Decimal(str(resp.json()["price_eur"]))

    return QuoteResponse(
        sku=payload.sku,
        unit_price_eur=unit_price,
        total_eur=unit_price * payload.quantity,
    )`,
        },
      ],
      advantages: [
        'Velocidade extraordinária de desenvolvimento, ecossistema inigualável em Dados/IA e legibilidade limpa.',
      ],
      limitations: [
        'Velocidade pura de execução CPU inferior a Java/Go/Rust e risco de bloqueio acidental do Event Loop em código `asyncio`.',
      ],
      bestPractices: [
        'Usar Type Hints em todas as funções públicas + `ruff` + `mypy` no CI.',
        'Nunca misturar chamadas I/O síncronas bloqueantes dentro de funções `async def` (se inevitável, usar rotas `def` normais no FastAPI para correrem em threadpool).',
        'Usar `Decimal` para cálculos financeiros e context managers (`with`) para fechar recursos automaticamente.',
      ],
      enterpriseUseCases: [
        'APIs de serving de modelos de IA, orquestração de dados (Airflow/Dagster), ETLs PySpark e automação de infraestrutura.',
      ],
      relatedTechnologies: [
        { name: 'FastAPI / Pydantic / Polars / PyArrow', relationship: 'Stack moderna de alta performance em Python apoiada em núcleos Rust/C++.' },
      ],
      summary: [
        'Usar `asyncio` para concorrência I/O-bound (sem chamadas síncronas bloqueantes dentro de `async def`) e `multiprocessing`/bibliotecas nativas para CPU-bound.',
        'Type Hints + `mypy` + `Pydantic` + `ruff` elevam a fiabilidade do Python para nível empresarial.',
      ],
    },
    {
      id: 'mod12-cap11',
      number: '11',
      title: 'Padrões de Resiliência e Concorrência em Sistemas Distribuídos',
      subtitle: 'Timeouts, Retry com Exponential Backoff + Jitter, Circuit Breaker (Closed/Open/Half-Open), Bulkhead, Rate Limiting e Idempotency Keys.',
      definition: [
        'Padrões de resiliência protegem aplicações distribuídas contra falhas parciais, degradação em cascata (Cascading Failures) e contenção de recursos quando serviços dependentes abrandam ou ficam indisponíveis.',
      ],
      theory: [
        'Em sistemas distribuídos, uma dependência lenta é muitas vezes pior do que uma dependência desligada: pedidos sem timeout prendem threads e conexões HTTP até derrubarem o próprio servidor chamador. A defesa em camadas começa por Timeouts estritos (Connect + Read Timeout), seguidos de Retries com Exponential Backoff e Jitter (aleatoriedade para evitar o efeito Thundering Herd quando milhares de clientes retentam no mesmo milissegundo).',
        'O Circuit Breaker monitoriza falhas recentes: no estado **Closed**, deixa passar tráfego; se a taxa de erro ultrapassar o limiar (ex.: > 50%), abre para **Open** falhando imediatamente (Fail-Fast) durante um período de arrefecimento para poupar o serviço degradado; após o intervalo, passa a **Half-Open** testando alguns pedidos sonda para decidir se fecha ou reabre.',
      ],
      technicalDetails: [
        {
          id: 'mod12-cap11-sub01',
          title: 'Bulkhead Isolation e Rate Limiting (Token Bucket)',
          content: [
            'Inspirado nos compartimentos estanques de navios, o padrão Bulkhead isola pools de threads ou semáforos por dependência externa: se o serviço de PDFs bloquear, esgota apenas os seus 10 slots sem afetar os 100 slots do checkout.',
            'Rate Limiting (algoritmos Token Bucket ou Sliding Window Log no API Gateway/Redis) limita requisições por cliente (`429 Too Many Requests`), protegendo contra picos abusivos e ataques DoS.',
          ],
        },
        {
          id: 'mod12-cap11-sub02',
          title: 'Idempotency Keys em Operações Não-Idempotentes',
          content: [
            'Nunca fazer retry automático de um `POST /payments` sem chave de idempotência! O cliente gera um UUID único (`Idempotency-Key`) por intenção de pagamento; o servidor guarda o resultado atómico ligado à chave na primeira execução e devolve exatamente a mesma resposta em retries causados por quedas de rede, evitando cobranças duplicadas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Cadeia de proteção no cliente HTTP: Rate Limiter -> Bulkhead -> Circuit Breaker -> Retry (Exponential Backoff + Jitter) -> Timeout.',
        ],
        components: [
          {
            name: 'Circuit Breaker (Resilience4j / Polly)',
            role: 'Interrompe chamadas repetidas a serviços doentes e permite recuperação gradual (Half-Open).',
            details: 'Evita saturação em cascata em malhas de microsserviços.',
          },
          {
            name: 'Idempotency Store (PostgreSQL / Redis)',
            role: 'Garante semântica "Exactly-Once Execution" sobre chamadas HTTP retentadas.',
            details: 'Devolve `409` ou `422` se a mesma chave for reutilizada com payload diferente.',
          },
        ],
      },
      usageExamples: [
        'Implementação de Retry com Exponential Backoff + Full Jitter e validação de Idempotency Key em Python.',
      ],
      codeExamples: [
        {
          title: 'Retry com Exponential Backoff e Full Jitter (Python)',
          language: 'python',
          explanation:
            'Calcula espera exponencial com aleatoriedade (`random.uniform`) apenas para falhas transitórias, evitando picos sincronizados de retentativas.',
          code: `import random
import time
import httpx

def call_with_backoff(url: str, max_attempts: int = 4, base_delay: float = 0.25) -> httpx.Response:
    for attempt in range(max_attempts):
        try:
            resp = httpx.get(url, timeout=2.0)
            if resp.status_code in (429, 502, 503, 504):
                raise httpx.HTTPStatusError("Transient error", request=resp.request, response=resp)
            resp.raise_for_status()
            return resp
        except (httpx.TimeoutException, httpx.HTTPStatusError):
            if attempt == max_attempts - 1:
                raise
            cap = 5.0
            sleep_s = random.uniform(0, min(cap, base_delay * (2 ** attempt)))
            time.sleep(sleep_s)
    raise RuntimeError("Unreachable")`,
        },
      ],
      advantages: [
        'Elimina falhas em cascata, previne cobranças duplicadas por retries de rede e preserva estabilidade sob picos.',
      ],
      limitations: [
        'Retries em múltiplas camadas da arquitetura (Gateway -> Serviço A -> Serviço B) multiplicam exponencialmente a carga ("Retry Storm").',
      ],
      bestPractices: [
        'Aplicar retries apenas na camada mais próxima da falha ou orquestrar com orçamentos de retry (Retry Budgets <= 10% do tráfego).',
        'Definir timeouts explícitos em todas as chamadas de rede, base de dados e leitura de streams.',
      ],
      enterpriseUseCases: [
        'Gateways de pagamento, integrações com APIs externas instáveis e backends financeiros de alta concorrência.',
      ],
      relatedTechnologies: [
        { name: 'Resilience4j / Envoy / Istio', relationship: 'Implementam Circuit Breaking e Rate Limiting tanto em código como em Service Mesh.' },
      ],
      summary: [
        'Timeouts + Backoff com Jitter + Circuit Breaker + Bulkhead travam falhas em cascata.',
        'Idempotency Keys garantem segurança em retries de operações `POST` críticas.',
      ],
    },
    {
      id: 'mod12-cap12',
      number: '12',
      title: 'Cache Distribuído (Redis) e Bases de Dados NoSQL',
      subtitle: 'Padrões Cache-Aside, Write-Through e Write-Behind; prevenção de Cache Stampede, TTL, políticas LRU/LFU e modelos NoSQL (Document/Key-Value/Wide-Column).',
      definition: [
        'Sistemas de cache distribuído em memória (como Redis ou Valkey) reduzem a latência de leitura para sub-milissegundo e aliviam bases de dados relacionais, enquanto bases de dados NoSQL oferecem modelos flexíveis (Documentos JSON, Chave-Valor, Wide-Column, Grafos) otimizados para escalabilidade horizontal e padrões específicos de acesso.',
      ],
      theory: [
        'Os padrões principais de interação entre aplicação, cache e base de dados são: **Cache-Aside (Lazy Loading)** — a aplicação consulta primeiro o Redis; em Cache Miss, lê do SQL, grava no Redis com TTL e devolve; **Write-Through** — cada escrita atualiza síncronamente o cache e a BD; **Write-Behind** — escreve rápido no cache e persiste assincronamente na BD em lotes.',
        'Dois problemas clássicos em caches de alta escala: **Cache Stampede (Dogpile Effect)** quando uma chave muito popular expira e milhares de pedidos simultâneos atingem a base de dados ao mesmo tempo; e **Cache Penetration** quando pedidos constantes por IDs inexistentes atravessam sempre o cache até à BD.',
      ],
      technicalDetails: [
        {
          id: 'mod12-cap12-sub01',
          title: 'Mitigação de Cache Stampede, TTL Jitter e Políticas de Eviction',
          content: [
            'Para evitar Stampede: usar locks distribuídos por chave (`SET lock:key 1 NX EX 5` com single-flight) para apenas 1 worker recalcular a BD enquanto os outros aguardam, e adicionar jitter aleatório ao TTL para chaves em lote não expirarem ao mesmo segundo.',
            'Políticas de memória Redis (`maxmemory-policy`): `allkeys-lru` ou `allkeys-lfu` quando usado como cache puro; `noeviction` quando usado para sessões, filas ou locks distribuídos que não podem ser descartados silenciosamente.',
          ],
        },
        {
          id: 'mod12-cap12-sub02',
          title: 'Escolha de Modelos NoSQL vs. Relacional',
          content: [
            'Document Stores (MongoDB): catálogos com atributos variáveis e agregados autocontidos (evitar joins profundos entre coleções).',
            'Wide-Column (Cassandra / ScyllaDB): altíssimo throughput de escrita distribuída linear sem ponto único de falha (AP/tunable consistency) consultando sempre por Partition Key.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo Cache-Aside com proteção Single-Flight contra Cache Stampede e separação de Redis Cache (`allkeys-lru`) vs. Redis Store (`noeviction` + AOF).',
        ],
        components: [
          {
            name: 'Redis / Valkey In-Memory Cluster',
            role: 'Serve estruturas ricas (Strings, Hashes, Sorted Sets, Streams) com latência < 1 ms.',
            details: 'Operação single-threaded em comandos evita locks internos complexos (cuidado com `KEYS *`, usar `SCAN`).',
          },
          {
            name: 'Eviction & Persistence Layer (RDB + AOF)',
            role: 'Controla remoção sob pressão de memória (`maxmemory`) e durabilidade opcional em disco.',
            details: 'Sempre definir TTL nas chaves de cache para evitar memória infinitamente ocupada por dados frios.',
          },
        ],
      },
      usageExamples: [
        'Implementação de Cache-Aside seguro com TTL + Jitter e comando `SET NX` no Redis.',
      ],
      codeExamples: [
        {
          title: 'Cache-Aside com TTL Jitter e Prevenção de Stampede via Redis (Python)',
          language: 'python',
          explanation:
            'Consulta Redis antes da BD, aplica lock distribuído leve para evitar Stampede no Cache Miss e usa TTL com aleatoriedade.',
          code: `import json
import random
import time

def get_product_cached(redis_client, db, sku: str) -> dict:
    cache_key = f"catalog:sku:{sku}"
    cached = redis_client.get(cache_key)
    if cached is not None:
        return json.loads(cached)

    lock_key = f"lock:{cache_key}"
    # Apenas um pedido preenche o cache em simultâneo (single-flight)
    if redis_client.set(lock_key, "1", nx=True, ex=5):
        try:
            product = db.fetch_product(sku)
            payload = json.dumps(product if product else {"__missing": True})
            ttl = 300 + random.randint(0, 60)  # Jitter evita expiração em massa
            redis_client.set(cache_key, payload, ex=ttl)
            return product
        finally:
            redis_client.delete(lock_key)

    time.sleep(0.05)
    retry = redis_client.get(cache_key)
    return json.loads(retry) if retry else db.fetch_product(sku)`,
        },
      ],
      advantages: [
        'Redução extrema de latência de leitura e proteção imediata de bases de dados relacionais contra picos de leitura repetitiva.',
      ],
      limitations: [
        'Introduz inconsistência temporária (dados obsoletos até o TTL expirar ou invalidação explícita) e exige disciplina para não guardar objetos gigantes no Redis.',
      ],
      bestPractices: [
        'Nunca executar comandos O(N) bloqueantes em produção no Redis (`KEYS *`, `FLUSHALL`, `HGETALL` em hashes com milhões de campos).',
        'Separar instâncias Redis de Cache descartável (`allkeys-lfu`) de instâncias de Estado/Rate-Limiting (`noeviction`).',
      ],
      enterpriseUseCases: [
        'Catálogos de e-commerce, sessões distribuídas, leaderboards em tempo real (Sorted Sets) e limitadores de taxa em API Gateways.',
      ],
      relatedTechnologies: [
        { name: 'Valkey / Redis Cluster / MongoDB / Cassandra', relationship: 'Principais motores in-memory e NoSQL distribuídos.' },
      ],
      summary: [
        'Cache-Aside é o padrão mais versátil; adicionar TTL + Jitter e locks evita Cache Stampede.',
        'Modelar NoSQL sempre a partir dos padrões de consulta (Query-First Modeling) e não como tabelas SQL normalizadas.',
      ],
    },
    {
      id: 'mod12-cap13',
      number: '13',
      title: 'Segurança de APIs e Identidade: OAuth 2.0, OIDC, JWT e OWASP Top 10',
      subtitle: 'Autorização vs. Autenticação (OAuth 2.0 Authorization Code + PKCE, Client Credentials, OIDC ID Token), validação segura de JWT e OWASP API Security.',
      definition: [
        'A segurança moderna de aplicações e APIs separa **Autenticação** (provar quem é o utilizador via OpenID Connect - OIDC) de **Autorização** (conceder acesso delegado por escopos via OAuth 2.0), transportando frequentemente declarações assinadas criptograficamente em tokens JWT (JSON Web Tokens) e aplicando defesas estruturais contra as vulnerabilidades críticas do OWASP API Security Top 10.',
      ],
      theory: [
        'OAuth 2.0 define fluxos (Grant Types) específicos: **Authorization Code + PKCE** é o padrão obrigatório para aplicações web/mobile com utilizador humano (substituiu o antigo e inseguro Implicit Flow); **Client Credentials** é usado para comunicação máquina-para-máquina (M2M / microsserviços sem utilizador).',
        'Um JWT possui três partes Base64URL (`Header.Payload.Signature`) assinadas (JWS) com algoritmos assimétricos (`RS256`, `ES256`, `EdDSA`) e chave pública publicada via JWKS. Atenção: o Payload de um JWT padrão NÃO é cifrado (qualquer pessoa pode decodificar Base64 e ler as claims), apenas assinado contra adulteração — nunca colocar senhas ou segredos no Payload.',
      ],
      technicalDetails: [
        {
          id: 'mod12-cap13-sub01',
          title: 'Regras Críticas de Validação de JWT',
          content: [
            'Ao validar um JWT recebido no backend/API Gateway, verificar obrigatoriamente: (1) Algoritmo explícito na whitelist (bloquear `alg: none` e confusão RS256/HS256); (2) Assinatura criptográfica contra o endpoint JWKS do Identity Provider; (3) Claims `iss` (Issuer exato), `aud` (Audience correspondente à nossa API), `exp` (não expirado) e `nbf`.',
          ],
        },
        {
          id: 'mod12-cap13-sub02',
          title: 'OWASP API Security Top 10: BOLA, BFLA e Mass Assignment',
          content: [
            'BOLA (Broken Object Level Authorization — #1 no OWASP API): o utilizador autenticado A pede `/v1/invoices/999` que pertence ao utilizador B porque o backend só validou que o token é válido, esquecendo de verificar `invoice.owner_id == token.sub`.',
            'BFLA (Broken Function Level Authorization): utilizador normal chama endpoint administrativo `/v1/admin/users/delete` sem verificação de role/scope.',
            'Mass Assignment: vincular diretamente o JSON de entrada ao modelo ORM permitindo ao atacante enviar `{"isAdmin": true}` ou `{"balance": 999999}`.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo OAuth 2.0 / OIDC com validação de assinatura JWKS no API Gateway e verificação de posse de objeto (BOLA) no serviço de domínio.',
        ],
        components: [
          {
            name: 'Identity Provider (Keycloak / Entra ID / Auth0)',
            role: 'Autentica utilizadores (MFA/OIDC), emite Access Tokens curtos (5–15 min) e expõe chaves públicas JWKS.',
            details: 'Permite rotação automática de chaves (`kid`) sem reiniciar APIs.',
          },
          {
            name: 'API Gateway + Domain Authorization Check',
            role: 'Gateway valida assinatura/expiração JWT e scopes; Serviço valida autorização ao nível do recurso (BOLA).',
            details: 'Usar DTOs estritos de entrada para impedir Mass Assignment.',
          },
        ],
      },
      usageExamples: [
        'Validação completa de claims JWT (`iss`, `aud`, `exp`, algoritmos permitidos) e controlo de propriedade contra BOLA.',
      ],
      codeExamples: [
        {
          title: 'Validação Estrita de JWT (RS256/JWKS) e Proteção Anti-BOLA (Python)',
          language: 'python',
          explanation:
            'Valida explicitamente algoritmo assimétrico permitido, issuer, audience e expiração antes de verificar autorização sobre o recurso solicitado.',
          code: `import jwt
from jwt import PyJWKClient

JWKS_URL = "https://auth.empresa.pt/realms/prod/protocol/openid-connect/certs"
jwk_client = PyJWKClient(JWKS_URL)

def verify_access_token(token: str) -> dict:
    signing_key = jwk_client.get_signing_key_from_jwt(token)
    # Whitelist estrita de algoritmo + validação obrigatória de iss, aud e exp
    claims = jwt.decode(
        token,
        signing_key.key,
        algorithms=["RS256"],
        audience="orders-api",
        issuer="https://auth.empresa.pt/realms/prod",
        options={"require": ["exp", "iss", "aud", "sub"]},
    )
    return claims

def get_invoice_for_user(invoice_repo, invoice_id: str, token_claims: dict):
    invoice = invoice_repo.find_by_id(invoice_id)
    # Proteção obrigatória contra BOLA (Broken Object Level Authorization)
    if not invoice or invoice.owner_id != token_claims["sub"]:
        raise PermissionError("Acesso negado ao recurso solicitado")
    return invoice`,
        },
      ],
      advantages: [
        'Federamento centralizado de identidades, suporte nativo a MFA/SSO e verificação stateless rápida nos serviços.',
      ],
      limitations: [
        'Access Tokens JWT stateless não podem ser revogados instantaneamente antes do `exp` sem consultar uma blacklist em Redis ou usar tokens muito curtos (5 min) com Refresh Token Rotation.',
      ],
      bestPractices: [
        'Manter Access Tokens com vida curta (5–15 minutos) e Refresh Tokens rotativos com deteção de reutilização.',
        'Validar sempre `owner_id` / `tenant_id` a nível de recurso no backend (BOLA) e usar DTOs explícitos contra Mass Assignment.',
      ],
      enterpriseUseCases: [
        'Portais corporativos, Open Banking (FAPI) e ecossistemas de APIs B2B/B2C com Keycloak ou Microsoft Entra ID.',
      ],
      relatedTechnologies: [
        { name: 'Keycloak / OAuth 2.1 / OPA (Open Policy Agent)', relationship: 'Motores de identidade e políticas de autorização centralizadas.' },
      ],
      summary: [
        'OIDC autentica o utilizador (ID Token); OAuth 2.0 autoriza APIs (Access Token via Auth Code + PKCE ou Client Credentials).',
        'Validar `alg`, assinatura JWKS, `iss`, `aud` e `exp` nos tokens e aplicar sempre verificação anti-BOLA nos objetos.',
      ],
    },
  ],
};
