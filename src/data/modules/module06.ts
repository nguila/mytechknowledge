import { ModuleData } from '../../types/knowledge';

export const module06: ModuleData = {
  id: 'data-warehousing',
  number: '06',
  slug: 'data-warehousing',
  title: 'Data Warehousing e Modelação Dimensional',
  shortTitle: 'Data Warehousing',
  domain: 'dados-analytics',
  domainLabel: 'Dados & Analytics',
  iconName: 'Layers',
  description:
    'Arquitetura de Data Warehouses (Kimball vs. Inmon), esquemas Star e Snowflake, Fact e Dimension Tables, Slowly Changing Dimensions (SCD), carga incremental, OLTP vs. OLAP, KPIs e governança.',
  objectives: [
    'Conceber modelos dimensionais seguindo a metodologia Kimball (grão, factos, dimensões conformadas).',
    'Comparar Star Schema vs. Snowflake Schema e implementar Slowly Changing Dimensions (SCD Tipos 1, 2, 3 e 6).',
    'Projetar estratégias de carga incremental fiáveis (MERGE, High-Water Mark) e distinguir workloads OLTP vs. OLAP.',
    'Definir métricas aditivas/semi-aditivas/não-aditivas e governança de dados analíticos.',
  ],
  chapters: [
    {
      id: 'mod06-cap01',
      number: '01',
      title: 'Conceitos de Data Warehouse',
      subtitle: 'Definição de Inmon (CIF), abordagem dimensional de Kimball, granularidade e Bus Matrix.',
      definition: [
        'Um Data Warehouse (DW) é um repositório analítico corporativo, definido por Bill Inmon como orientado a assuntos (Subject-Oriented), integrado (Integrated), variante no tempo (Time-Variant) e não-volátil (Non-Volatile), construído especificamente para apoiar processos de decisão e Business Intelligence.',
      ],
      theory: [
        'Existem duas metodologias clássicas complementares: a abordagem Top-Down de Bill Inmon (Corporate Information Factory — primeiro constrói-se um repositório corporativo normalizado em 3FN e depois derivam-se Data Marts dimensionais departamentais) e a abordagem Bottom-Up de Ralph Kimball (constrói-se diretamente Data Marts em modelo dimensional alinhados entre si através de Dimensões Conformadas e de uma Enterprise Data Warehouse Bus Matrix).',
        'O passo mais crítico de qualquer desenho Kimball é declarar explicitamente o Grão (Grain) da tabela de factos antes de adicionar métricas ou dimensões — ou seja, responder com precisão exata ao que representa uma única linha (ex.: "uma linha por cada artigo individual faturado num talão de caixa").',
      ],
      technicalDetails: [
        {
          id: 'mod06-cap01-sub01',
          title: 'Os 4 Passos de Kimball na Modelação Dimensional',
          content: [
            '1) Selecionar o processo de negócio (ex.: Faturação de Encomendas); 2) Declarar o Grão (o mais atómico possível para suportar qualquer agregação futura); 3) Identificar as Dimensões que contextualizam o evento (Quem, O Quê, Onde, Quando, Porquê); 4) Identificar os Factos numéricos mensuráveis compatíveis com esse grão.',
          ],
        },
      ],
      architecture: {
        description: [
          'Comparação estrutural entre arquitetura Top-Down (Inmon: Staging -> 3FN EDW -> Data Marts) e Bottom-Up (Kimball: Staging -> Data Marts Dimensionais ligados por Dimensões Conformadas).',
        ],
        components: [
          {
            name: 'Enterprise Bus Matrix',
            role: 'Matriz que cruza processos de negócio (linhas) com dimensões partilhadas (colunas).',
            details: 'Assegura que `dim_customer` e `dim_date` são idênticas entre Vendas, Suporte e Finanças.',
          },
          {
            name: 'Conformed Dimensions',
            role: 'Dimensões padronizadas e reutilizadas por múltiplas Fact Tables (Drill-Across).',
            details: 'Evitam conflitos de definições entre departamentos.',
          },
        ],
      },
      usageExamples: [
        'Modelação de um Data Warehouse de retalho partilhando `dim_store`, `dim_product` e `dim_date` entre os factos de Vendas, Stock e Devoluções.',
      ],
      codeExamples: [
        {
          title: 'Estrutura de Tabela de Dimensão Calendário Conformada (SQL)',
          language: 'sql',
          explanation:
            'Dimensão de data pré-populada com surrogate key inteira (`YYYYMMDD`) e atributos fiscais/calendário para eliminar cálculos de data em tempo de query.',
          code: `CREATE TABLE dw.dim_date (
    date_sk          INT PRIMARY KEY,          -- Formato YYYYMMDD (ex.: 20261211)
    full_date        DATE NOT NULL UNIQUE,
    day_of_week      SMALLINT NOT NULL,
    day_name         VARCHAR(15) NOT NULL,
    is_weekend       BOOLEAN NOT NULL,
    is_holiday       BOOLEAN NOT NULL DEFAULT FALSE,
    calendar_month   SMALLINT NOT NULL,
    calendar_quarter SMALLINT NOT NULL,
    calendar_year    SMALLINT NOT NULL,
    fiscal_year      SMALLINT NOT NULL,
    fiscal_quarter   VARCHAR(7) NOT NULL       -- Ex.: 'FY26-Q4'
);`,
        },
      ],
      advantages: [
        'Modelos orientados ao negócio facilmente compreendidos por analistas e ferramentas de BI.',
        'Preservação de histórico completo (Time-Variant) mesmo quando os sistemas operacionais sobrescrevem registos.',
      ],
      limitations: [
        'Esquemas Kimball sem governança rigorosa de dimensões conformadas degeneram em silos incompatíveis.',
      ],
      bestPractices: [
        'Modelar sempre no grão atómico mais fino disponível; agregações pré-calculadas podem sempre ser construídas em cima sem perder flexibilidade.',
        'Utilizar sempre Surrogate Keys inteiras nas tabelas dimensionais para isolar o DW de alterações nos IDs das fontes.',
      ],
      enterpriseUseCases: [
        'Consolidação analítica corporativa de grupos empresariais com múltiplas unidades de negócio.',
      ],
      relatedTechnologies: [
        { name: 'Snowflake / BigQuery / Redshift', relationship: 'Motores MPP colunares que executam modelos dimensionais em escala.' },
      ],
      summary: [
        'Inmon constrói primeiro um EDW em 3FN e depois Data Marts; Kimball constrói Data Marts dimensionais unidos por Dimensões Conformadas.',
        'Declarar o Grão atómico é a decisão fundamental da modelação dimensional.',
      ],
    },
    {
      id: 'mod06-cap02',
      number: '02',
      title: 'Modelos Estrela e Snowflake',
      subtitle: 'Star Schema (desnormalizado) vs. Snowflake Schema (normalizado), performance de joins e usabilidade BI.',
      definition: [
        'O Modelo Estrela (Star Schema) organiza o Data Warehouse com uma tabela central de Factos rodeada diretamente por tabelas de Dimensão desnormalizadas (cada dimensão contém todos os seus atributos descritivos num único nível, formando uma estrela).',
        'O Modelo Snowflake (Floco de Neve) normaliza parcial ou totalmente as tabelas de Dimensão, decompondo hierarquias em sub-tabelas ligadas entre si (ex.: `dim_product -> dim_subcategory -> dim_category`).',
      ],
      theory: [
        'No Star Schema aceita-se deliberadamente redundância controlada dentro das dimensões (ex.: repetir o nome da categoria em todos os produtos da mesma categoria) porque as dimensões representam tipicamente menos de 5% do espaço total do DW, enquanto a simplicidade de um único nível de `JOIN` otimiza drasticamente a velocidade de execução e facilita o consumo por utilizadores de BI.',
        'O Snowflake Schema reduz ligeiramente o espaço de armazenamento de dimensões gigantes com hierarquias repetidas e impõe integridade nas sub-hierarquias, mas multiplica o número de joins necessários por consulta.',
      ],
      technicalDetails: [
        {
          id: 'mod06-cap02-sub01',
          title: 'Star Join Optimization em Motores Analíticos',
          content: [
            'Os otimizadores modernos (Snowflake, Oracle, Redshift, Spark) reconhecem padrões Star Schema e aplicam otimizações como Bitmap Join Indexes ou Bloom Filter Pushdown (filtrando antecipadamente a Fact Table com os `sk` selecionados nas dimensões antes mesmo de executar a junção completa).',
          ],
        },
      ],
      architecture: {
        description: [
          'Comparação visual da topologia radial simples do Star Schema vs. ramificações hierárquicas normalizadas do Snowflake Schema.',
        ],
        diagramId: 'dimensional-star-snowflake',
        components: [
          {
            name: 'Star Schema',
            role: '1 salto (JOIN direto) entre a Fact Table e cada Dimensão plana.',
            details: 'Padrão recomendado para 90%+ dos casos de BI e ferramentas semânticas (Power BI, Tableau, Looker).',
          },
          {
            name: 'Snowflake Schema',
            role: 'Múltiplos saltos hierárquicos normalizando atributos repetidos das dimensões.',
            details: 'Útil apenas em dimensões muito grandes com múltiplos grãos distintos (ex.: orçamentos ao nível de categoria vs. vendas ao nível de SKU).',
          },
        ],
      },
      usageExamples: [
        'Uso de Star Schema para alimentar modelos semânticos do Power BI com desempenho ótimo de motor VertiPaq.',
      ],
      codeExamples: [
        {
          title: 'Consulta Analítica Típica sobre Star Schema vs. Snowflake Schema (SQL)',
          language: 'sql',
          explanation:
            'Evidencia a simplicidade e menor número de junções necessárias numa consulta sobre Star Schema comparada com a variante normalizada Snowflake.',
          code: `-- Star Schema: apenas 2 joins diretos
SELECT
    d.calendar_year,
    p.category_name,
    SUM(f.net_amount_eur) AS revenue
FROM dw.fact_sales f
JOIN dw.dim_date d    ON f.date_sk = d.date_sk
JOIN dw.dim_product p ON f.product_sk = p.product_sk
GROUP BY d.calendar_year, p.category_name;

-- Equivalente em Snowflake Schema (exige navegar toda a cadeia hierárquica)
SELECT
    d.calendar_year,
    c.category_name,
    SUM(f.net_amount_eur) AS revenue
FROM dw_snow.fact_sales f
JOIN dw_snow.dim_date d           ON f.date_sk = d.date_sk
JOIN dw_snow.dim_product p        ON f.product_sk = p.product_sk
JOIN dw_snow.dim_subcategory sc   ON p.subcategory_sk = sc.subcategory_sk
JOIN dw_snow.dim_category c       ON sc.category_sk = c.category_sk
GROUP BY d.calendar_year, c.category_name;`,
        },
      ],
      comparisonTable: {
        title: 'Star Schema vs. Snowflake Schema',
        headers: ['Critério', 'Star Schema', 'Snowflake Schema'],
        rows: [
          ['Estrutura das Dimensões', 'Desnormalizadas (planas)', 'Normalizadas (hierarquias em sub-tabelas)'],
          ['Número de Joins por Query', 'Mínimo (1 por dimensão)', 'Elevado (múltiplos saltos por hierarquia)'],
          ['Espaço de Armazenamento', 'Ligeiramente maior nas dimensões', 'Menor redundância textual em dimensões enormes'],
          ['Legibilidade para BI / Analistas', 'Excelente e intuitiva', 'Mais complexa; maior risco de erros em joins'],
        ],
      },
      advantages: [
        'Star Schema maximiza velocidade de leitura e compatibilidade com ferramentas de visualização.',
      ],
      limitations: [
        'Atualizar o nome de uma categoria no Star Schema exige atualizar todas as linhas dessa categoria na dimensão (aceitável pois dimensões são pequenas e geridas em batch/ETL).',
      ],
      bestPractices: [
        'Adotar Star Schema como padrão predefinido na camada Gold / Serving.',
        'Reservar normalização em floco de neve (ou Outrigger Dimensions) apenas para casos justificados por dimensões com dezenas de milhões de linhas ou factos a diferentes granularidades.',
      ],
      enterpriseUseCases: [
        'Camadas analíticas de retalho, banca e logística servindo centenas de utilizadores self-service.',
      ],
      relatedTechnologies: [
        { name: 'Power BI / Tableau / Looker', relationship: 'Otimizados nativamente para consumir Star Schemas.' },
      ],
      summary: [
        'Star Schema desnormaliza dimensões para reduzir joins e simplificar análises.',
        'Snowflake Schema normaliza dimensões economizando espaço à custa de mais joins.',
      ],
    },
    {
      id: 'mod06-cap03',
      number: '03',
      title: 'Fact Tables e Dimension Tables',
      subtitle: 'Tipos de Fact Tables (Transaction, Periodic Snapshot, Accumulating Snapshot), Factless Facts e Degenerate Dimensions.',
      definition: [
        'As Fact Tables (Tabelas de Factos) armazenam as medições numéricas quantitativas dos eventos ou estados do negócio juntamente com as chaves estrangeiras para as respetivas dimensões. As Dimension Tables armazenam os atributos textuais descritivos que fornecem contexto ("quem, o quê, onde, quando") e servem de base para filtros (`WHERE`) e agrupamentos (`GROUP BY`).',
      ],
      theory: [
        'Existem três tipos fundamentais de Fact Tables conforme o ritmo temporal de medição: Transaction Fact (uma linha por evento pontual, ex.: linha de venda), Periodic Snapshot Fact (uma linha por intervalo fixo de tempo, ex.: saldo bancário ou inventário diário ao fecho do dia) e Accumulating Snapshot Fact (uma linha por entidade com ciclo de vida definido que é atualizada à medida que atinge marcos, ex.: encomenda com datas de criação, pagamento, envio e entrega).',
      ],
      technicalDetails: [
        {
          id: 'mod06-cap03-sub01',
          title: 'Casos Especiais: Factless Fact Tables e Degenerate Dimensions',
          content: [
            'Uma Factless Fact Table não contém métricas numéricas — regista apenas a ocorrência de um evento ou relação entre dimensões (ex.: registo diário de presenças de alunos ou associação de quais produtos estiveram em promoção sem venda).',
            'Uma Degenerate Dimension é um identificador operacional (como `invoice_number` ou `order_number`) mantido diretamente na Fact Table sem tabela de dimensão própria porque todos os seus atributos descritivos já foram distribuídos para outras dimensões.',
          ],
        },
      ],
      architecture: {
        description: [
          'Relação entre uma Transaction Fact Table central com Surrogate Keys e Role-Playing Dimensions (ex.: `dim_date` ligada múltiplas vezes como `order_date_sk` e `ship_date_sk`).',
        ],
        components: [
          {
            name: 'Fact Table',
            role: 'Contém FKs para dimensões, chaves degeneradas e medidas numéricas.',
            details: 'É a tabela mais volumosa (milhões a biliões de linhas), estreita em colunas largas e particionada por data.',
          },
          {
            name: 'Role-Playing Dimension',
            role: 'Uma única tabela física `dim_date` referenciada múltiplas vezes na mesma Fact Table com papéis diferentes.',
            details: 'Exposta através de vistas lógicas distintas (`dim_order_date`, `dim_delivery_date`).',
          },
        ],
      },
      usageExamples: [
        'Modelação de cadeia logística: Transaction Fact para movimentos de armazém, Periodic Snapshot para stock diário e Accumulating Snapshot para tempo de ciclo de cada expedição.',
      ],
      codeExamples: [
        {
          title: 'Definição de Accumulating Snapshot Fact Table para Ciclo de Vida de Encomendas (SQL)',
          language: 'sql',
          explanation:
            'Exemplifica uma tabela de factos que acompanha os marcos de uma encomenda através de Role-Playing date keys e calcula durações de ciclo (lag metrics).',
          code: `CREATE TABLE dw.fact_order_fulfillment (
    order_number        VARCHAR(32) PRIMARY KEY, -- Degenerate Dimension
    customer_sk         BIGINT NOT NULL REFERENCES dw.dim_customer(customer_sk),
    placed_date_sk      INT NOT NULL REFERENCES dw.dim_date(date_sk),
    paid_date_sk        INT REFERENCES dw.dim_date(date_sk),
    shipped_date_sk     INT REFERENCES dw.dim_date(date_sk),
    delivered_date_sk   INT REFERENCES dw.dim_date(date_sk),
    order_amount_eur    DECIMAL(12, 2) NOT NULL,
    hours_to_ship       DECIMAL(8, 2),
    hours_to_deliver    DECIMAL(8, 2)
);`,
        },
      ],
      advantages: [
        'Separação clara entre medições numéricas de alta frequência e contexto descritivo estável.',
      ],
      limitations: [
        'Misturar grãos distintos na mesma Fact Table (ex.: cabeçalho e linhas de fatura juntos) provoca duplicação catastrófica de totais quando agregados.',
      ],
      bestPractices: [
        'Nunca misturar múltiplos grãos na mesma Fact Table.',
        'Incluir sempre um registo sentinela (ex.: `sk = -1`, `"Desconhecido"`) nas dimensões para evitar que `LEFT JOIN` silenciosos ou `INNER JOIN` descartem factos com referência em falta (Late-Arriving Dimensions).',
      ],
      enterpriseUseCases: [
        'Análise de SLAs de cumprimento de encomendas, sinistros de seguros e processos de recrutamento.',
      ],
      relatedTechnologies: [
        { name: 'Semantic Layer (LookML / dbt MetricFlow)', relationship: 'Expõe Role-Playing Dimensions e factos com segurança para os utilizadores.' },
      ],
      summary: [
        'Transaction (eventos), Periodic Snapshot (intervalos fixos) e Accumulating Snapshot (ciclos com marcos) cobrem todos os processos analíticos.',
        'Chaves sentinelas (-1) protegem factos contra dimensões atrasadas.',
      ],
    },
    {
      id: 'mod06-cap04',
      number: '04',
      title: 'Slowly Changing Dimensions (SCD)',
      subtitle: 'Gestão histórica de atributos dimensionais: SCD Tipos 0, 1, 2, 3, 4 e 6.',
      definition: [
        'Slowly Changing Dimensions (SCD) são as técnicas de modelação usadas num Data Warehouse para gerir alterações ao longo do tempo nos atributos das tabelas de dimensão (ex.: um cliente muda de morada ou de escalão comercial; um vendedor muda de região) decidindo se o histórico passado deve ser preservado ou sobrescrito.',
      ],
      theory: [
        'SCD Tipo 0 (Retain Original): nunca altera o valor original. SCD Tipo 1 (Overwrite): sobrescreve o atributo diretamente, perdendo o histórico (ideal para correção de erros ortográficos). SCD Tipo 2 (Add New Row): preserva o histórico completo criando uma nova linha com uma nova Surrogate Key, datas de validade (`valid_from`, `valid_to`) e flag `is_current` — associando corretamente cada facto passado ao estado da dimensão que vigorava na data do evento.',
        'SCD Tipo 3 (Add New Attribute): guarda apenas o valor atual e o valor imediatamente anterior numa coluna extra (`previous_region`). SCD Tipo 4 separa o histórico rápido numa mini-dimensão auxiliar. SCD Tipo 6 (Híbrido 1+2+3) combina nova linha (Tipo 2), coluna de valor atual repetida em todas as linhas históricas (Tipo 1) e coluna de valor anterior (Tipo 3).',
      ],
      technicalDetails: [
        {
          id: 'mod06-cap04-sub01',
          title: 'SCD Tipo 2 e Surrogate Keys',
          content: [
            'No SCD Tipo 2, a chave natural (`customer_id = 500`) deixa de ser única na tabela de dimensão porque o cliente 500 pode ter 3 versões históricas. Apenas a Surrogate Key (`customer_sk = 1001, 1045, 1180`) é única. As Fact Tables ligam sempre à `customer_sk` vigente no momento do facto.',
          ],
        },
      ],
      architecture: {
        description: [
          'Processo de ETL/ELT para SCD Tipo 2: fechar a versão antiga atualizando `valid_to` e `is_current = FALSE`, e inserir nova versão com nova `sk` e `is_current = TRUE`.',
        ],
        components: [
          {
            name: 'Natural / Business Key',
            role: 'Identifica a entidade do sistema de origem através das suas múltiplas versões históricas.',
            details: 'Indexada para lookup rápido durante a carga de factos.',
          },
          {
            name: 'Metadados de Vigência (`valid_from`, `valid_to`, `is_current`)',
            role: 'Delimitam intervalos temporais fechados-abertos sem sobreposição.',
            details: 'Registo atual costuma usar `valid_to = 9999-12-31` ou `NULL`.',
          },
        ],
      },
      usageExamples: [
        'Atribuir corretamente receitas históricas à filial/região a que o vendedor pertencia na data da venda (e não à sua filial atual após transferência).',
      ],
      codeExamples: [
        {
          title: 'Implementação de SCD Tipo 2 via MERGE em SQL Analítico',
          language: 'sql',
          explanation:
            'Padrão clássico em duas etapas (ou MERGE com linhas duplicadas) para expirar versões alteradas e inserir novas versões ativas na dimensão de clientes.',
          code: `-- Passo 1: Expirar o registo corrente para clientes cujos atributos monitorizados mudaram
MERGE INTO dw.dim_customer AS target
USING stg.customers_delta AS src
ON target.customer_id = src.customer_id AND target.is_current = TRUE
WHEN MATCHED AND (
    target.city <> src.city OR target.segment <> src.segment
) THEN
    UPDATE SET
        target.valid_to   = src.effective_ts,
        target.is_current = FALSE;

-- Passo 2: Inserir nova versão ativa para novos clientes ou versões recém-expiradas
INSERT INTO dw.dim_customer (
    customer_id, full_name, city, segment, valid_from, valid_to, is_current
)
SELECT
    src.customer_id, src.full_name, src.city, src.segment,
    src.effective_ts, TIMESTAMP '9999-12-31 23:59:59', TRUE
FROM stg.customers_delta src
LEFT JOIN dw.dim_customer curr
    ON src.customer_id = curr.customer_id AND curr.is_current = TRUE
WHERE curr.customer_id IS NULL;`,
        },
      ],
      comparisonTable: {
        title: 'Comparação dos Principais Tipos de SCD',
        headers: ['Tipo', 'Mecanismo', 'Preserva Histórico?', 'Uso Típico'],
        rows: [
          ['Tipo 1', 'Sobrescreve valor existente', 'Não', 'Correções de gralhas, campos sem impacto histórico'],
          ['Tipo 2', 'Adiciona nova linha com nova SK e datas', 'Sim (Completo)', 'Segmento comercial, região, categoria de produto'],
          ['Tipo 3', 'Adiciona coluna `valor_anterior`', 'Apenas 1 mudança', 'Reorganizações territoriais pontuais ("antes vs. depois")'],
          ['Tipo 6', 'Combina 1 + 2 + 3 numa tabela', 'Sim + visão atual rápida', 'Necessidade de analisar histórico tanto na ótica antiga como atual'],
        ],
      },
      advantages: [
        'SCD Tipo 2 garante exatidão histórica total (Point-in-Time Analytics) sem distorcer comparações entre anos.',
      ],
      limitations: [
        'Aumenta a complexidade das cargas de factos (exige lookup temporal pela chave natural e data do evento) e o tamanho das dimensões.',
      ],
      bestPractices: [
        'Classificar atributo a atributo na mesma dimensão: por exemplo, `email` pode ser Tipo 1 enquanto `customer_tier` é Tipo 2.',
        'Calcular um hash (`MD5`/`SHA256`) dos atributos Tipo 2 para detetar alterações rapidamente num único predicado.',
      ],
      enterpriseUseCases: [
        'Seguradoras e bancos analisando carteiras de apólices segundo o escalão de risco do cliente vigente na data de contratação.',
      ],
      relatedTechnologies: [
        { name: 'dbt Snapshots', relationship: 'Automatiza geração de tabelas SCD Tipo 2 de forma declarativa.' },
      ],
      summary: [
        'SCD Tipo 1 sobrescreve; SCD Tipo 2 versiona por linhas com Surrogate Keys e vigência temporal.',
        'SCD Tipo 2 é essencial sempre que relatórios passados não possam mudar retroativamente quando um atributo evolui.',
      ],
    },
    {
      id: 'mod06-cap05',
      number: '05',
      title: 'Estratégias de Carga Incremental',
      subtitle: 'Full Refresh vs. Incremental, High-Water Mark, Janela Deslizante (Lookback), MERGE/Upsert e Delete+Insert por partição.',
      definition: [
        'Uma carga incremental atualiza o Data Warehouse processando apenas os dados novos ou modificados desde a última execução bem-sucedida, evitando reprocessar integralmente tabelas com dezenas de terabytes em cada ciclo.',
      ],
      theory: [
        'As estratégias variam conforme a origem e o suporte do destino: (1) Append-Only com High-Water Mark (para logs imutáveis, lendo `WHERE created_at > max_loaded_ts`); (2) Lookback Window + Delete/Insert por partição (reprocessa os últimos $N$ dias para absorver atualizações tardias de forma idempotente); (3) MERGE/UPSERT baseado em CDC ou `updated_at` (atualiza linhas existentes e insere novas).',
      ],
      technicalDetails: [
        {
          id: 'mod06-cap05-sub01',
          title: 'Armadilhas do High-Water Mark Ingénuo',
          content: [
            'Filtrar por `updated_at > last_max_ts` na origem pode perder registos devido a transações longas abertas que só fazem `COMMIT` depois do job ter passado (o timestamp foi gerado no início da transação, antes do commit). Mitiga-se aplicando uma margem de segurança (lookback window de alguns minutos/horas) combinada com `MERGE` idempotente no destino, ou usando CDC baseado em LSN/log transacional.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo incremental idempotente com área de staging temporária, deduplicação por chave primária e aplicação atómica via `MERGE` ou substituição de partições.',
        ],
        components: [
          {
            name: 'High-Water Mark / CDC Offset',
            role: 'Marca a fronteira exata do último lote extraído.',
            details: 'Sempre acompanhado de janela de sobreposição (lookback) quando baseado em timestamps.',
          },
          {
            name: 'Atomic MERGE / Partition Swap',
            role: 'Aplica inserções e atualizações numa única transação sem expor estados parciais.',
            details: 'Em Data Lakes grandes, `INSERT OVERWRITE` por partição de data é frequentemente mais rápido que `MERGE` linha-a-linha.',
          },
        ],
      },
      usageExamples: [
        'Atualização horária de factos de encomendas reprocessando os últimos 3 dias para capturar alterações de estado (Pago, Cancelado, Devolvido).',
      ],
      codeExamples: [
        {
          title: 'Carga Incremental Idempotente com Deduplicação de Staging e MERGE (SQL)',
          language: 'sql',
          explanation:
            'Garante que se a tabela de staging contiver múltiplas atualizações do mesmo `order_id`, apenas a mais recente é aplicada no `MERGE` evitando erro de ambiguidade.',
          code: `MERGE INTO dw.fact_orders AS tgt
USING (
    SELECT *
    FROM stg.orders_incremental
    QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) = 1
) AS src
ON tgt.order_id = src.order_id
WHEN MATCHED AND src.is_deleted = TRUE THEN
    DELETE
WHEN MATCHED AND src.updated_at > tgt.updated_at THEN
    UPDATE SET
        tgt.status         = src.status,
        tgt.net_amount_eur = src.net_amount_eur,
        tgt.updated_at     = src.updated_at
WHEN NOT MATCHED AND src.is_deleted = FALSE THEN
    INSERT (order_id, customer_sk, status, net_amount_eur, updated_at)
    VALUES (src.order_id, src.customer_sk, src.status, src.net_amount_eur, src.updated_at);`,
        },
      ],
      advantages: [
        'Redução drástica do tempo de execução dos pipelines e do consumo de CPU/créditos no Data Warehouse.',
      ],
      limitations: [
        'Cargas incrementais baseadas apenas em `updated_at` não detetam `DELETE` físicos na origem (exigem CDC ou soft-deletes).',
      ],
      bestPractices: [
        'Deduplicar sempre a fonte de staging antes de executar `MERGE` (múltiplas linhas com a mesma chave no `USING` fazem falhar o `MERGE` SQL padrão).',
        'Garantir mecanismo de Full Refresh agendado ou sob pedido para recuperação de divergências.',
      ],
      enterpriseUseCases: [
        'Sincronização horária de dezenas de milhões de encomendas e envios de retalho online.',
      ],
      relatedTechnologies: [
        { name: 'Debezium CDC', relationship: 'Fornece fluxo incremental exato sem falhas de timestamp nem perda de eliminações.' },
      ],
      summary: [
        'Cargas incrementais escalam pipelines reduzindo o volume processado por ciclo.',
        'Combinar lookback window + deduplicação + MERGE (ou Partition Overwrite) assegura idempotência.',
      ],
    },
    {
      id: 'mod06-cap06',
      number: '06',
      title: 'OLTP vs. OLAP',
      subtitle: 'Diferenças estruturais de workload, armazenamento Row-Oriented vs. Columnar, concorrência e modelação.',
      definition: [
        'OLTP (Online Transaction Processing) designa sistemas desenhados para processar um grande número de transações curtas e concorrentes em tempo real (inserções, atualizações e pesquisas pontuais por chave). OLAP (Online Analytical Processing) designa sistemas otimizados para consultas complexas de leitura que varrem milhões ou biliões de registos realizando agregações, filtros e junções para suporte à decisão.',
      ],
      theory: [
        'A diferença física fundamental reside na organização em disco: sistemas OLTP usam armazenamento orientado a linhas (Row-Oriented), onde todos os campos de um tuplo ficam contíguos — excelente para ler ou escrever um registo inteiro numa única operação de I/O.',
        'Sistemas OLAP usam armazenamento orientado a colunas (Columnar), onde todos os valores da mesma coluna ficam contíguos — permitindo ler apenas as 3 colunas necessárias numa query de 100 colunas, aplicar compressão avançada (RLE, Delta, Dictionary encoding) e executar operações vetorizadas SIMD na CPU.',
      ],
      technicalDetails: [
        {
          id: 'mod06-cap06-sub01',
          title: 'Por que Não Correr BI Pesado Diretamente na Base OLTP',
          content: [
            'Uma única query analítica `SELECT region, SUM(amount) FROM orders GROUP BY region` numa base OLTP varre milhões de páginas, expulsa os dados transacionais quentes do Buffer Pool, disputa CPU/IOPS com o checkout dos clientes e pode bloquear escritas ou atrasar réplicas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Separação física entre base transacional OLTP (Row-store, 3FN, baixa latência por linha) e Data Warehouse OLAP (Columnar MPP, Star Schema, alto throughput de varrimento).',
        ],
        components: [
          {
            name: 'Motor OLTP (PostgreSQL / MySQL)',
            role: 'Executa milhares de TPS (`INSERT`/`UPDATE`/`SELECT by PK`) em < 5 ms.',
            details: 'Row-oriented, otimizado para escrita pontual e ACID estrito.',
          },
          {
            name: 'Motor OLAP (Snowflake / BigQuery / ClickHouse)',
            role: 'Executa agregações maciças em paralelo sobre terabytes de histórico.',
            details: 'Columnar, comprimido, otimizado para leitura analítica.',
          },
        ],
      },
      usageExamples: [
        'Aplicação web grava pedidos no PostgreSQL (OLTP); pipeline CDC replica para Snowflake/ClickHouse (OLAP) para dashboards analíticos.',
      ],
      codeExamples: [
        {
          title: 'Contraste de Workload Típico OLTP vs. OLAP (SQL)',
          language: 'sql',
          explanation:
            'Exemplifica a natureza pontual de escrita/leitura em OLTP face à varredura colunar agregada multi-ano em OLAP.',
          code: `-- Query típica OLTP (toca 1 linha via Primary Key em < 1 ms)
SELECT order_id, status, total_eur
FROM oltp.orders
WHERE order_id = 9841205;

-- Query típica OLAP (lê apenas 3 colunas de 500 milhões de linhas e agrega)
SELECT
    d.fiscal_quarter,
    p.brand_name,
    SUM(f.net_amount_eur) AS total_revenue,
    AVG(f.margin_pct)     AS avg_margin
FROM olap.fact_sales f
JOIN olap.dim_date d    ON f.date_sk = d.date_sk
JOIN olap.dim_product p ON f.product_sk = p.product_sk
WHERE d.fiscal_year BETWEEN 2024 AND 2026
GROUP BY 1, 2;`,
        },
      ],
      comparisonTable: {
        title: 'OLTP vs. OLAP',
        headers: ['Dimensão', 'OLTP', 'OLAP'],
        rows: [
          ['Propósito', 'Operação diária do negócio', 'Análise histórica, BI e suporte à decisão'],
          ['Modelo de Dados', 'Normalizado (3FN / BCNF)', 'Dimensional (Star / Snowflake Schema)'],
          ['Armazenamento Físico', 'Row-Oriented (linhas contíguas)', 'Columnar (colunas contíguas)'],
          ['Padrão de Acesso', 'Muitas leituras/escritas curtas por chave', 'Leituras pesadas em lote, poucas escritas em batch'],
          ['Volume Histórico', 'Meses a poucos anos (dados operacionais ativos)', 'Muitos anos (dados históricos acumulados)'],
        ],
      },
      advantages: [
        'Isolamento de cargas impede que relatórios executivos derrubem aplicações críticas voltadas para o cliente.',
      ],
      limitations: [
        'Exige pipelines de replicação/ETL para manter o ambiente OLAP sincronizado com o OLTP.',
      ],
      bestPractices: [
        'Separar fisicamente cargas OLTP e OLAP logo que as consultas analíticas comecem a competir por recursos transacionais.',
      ],
      enterpriseUseCases: [
        'Sistemas híbridos onde a loja online opera em MySQL/PostgreSQL e o BI corporativo opera em BigQuery/Snowflake.',
      ],
      relatedTechnologies: [
        { name: 'HTAP (Hybrid Transactional/Analytical Processing)', relationship: 'Motores emergentes (ex.: TiDB, AlloyDB) que tentam servir ambos com cópias colunares sincronizadas.' },
      ],
      summary: [
        'OLTP é orientado a linhas, normalizado (3FN) e focado em transações curtas concorrentes.',
        'OLAP é orientado a colunas, dimensional e focado em agregações analíticas massivas.',
      ],
    },
    {
      id: 'mod06-cap07',
      number: '07',
      title: 'KPIs e Métricas Organizacionais',
      subtitle: 'Aditividade de factos (aditivos, semi-aditivos, não-aditivos), métricas derivadas e camada semântica.',
      definition: [
        'Um KPI (Key Performance Indicator) é uma métrica quantitativa alinhada com objetivos estratégicos ou operacionais da organização. Na modelação de Data Warehouses, a classificação correta do comportamento matemático das métricas (aditividade) evita erros graves de agregação em relatórios.',
      ],
      theory: [
        'Os factos numéricos dividem-se em três categorias rigorosas: Factos Aditivos (podem ser somados em todas as dimensões — ex.: `quantidade_vendida`, `receita_eur`); Factos Semi-Aditivos (podem ser somados em algumas dimensões como loja ou produto, mas NUNCA ao longo do tempo — ex.: `saldo_bancario`, `stock_em_armazem`, que devem ser agregados pelo último instante ou média temporal); e Factos Não-Aditivos (nunca podem ser somados em nenhuma dimensão — ex.: `preco_unitario`, `margem_percentual`, `racio_conversao`).',
      ],
      technicalDetails: [
        {
          id: 'mod06-cap07-sub01',
          title: 'Cálculo Correto de Métricas Não-Aditivas e Camada Semântica',
          content: [
            'Para calcular corretamente um KPI não-aditivo como `Margem Bruta %` num painel dinâmico, nunca se deve armazenar a percentagem por linha e aplicar `AVG(margin_pct)`: deve-se armazenar os componentes aditivos (`gross_margin_eur` e `net_revenue_eur`) na Fact Table e definir a métrica na Camada Semântica como `SUM(gross_margin_eur) / NULLIF(SUM(net_revenue_eur), 0)`.',
          ],
        },
      ],
      architecture: {
        description: [
          'Centralização das fórmulas oficiais de KPIs numa Camada Semântica (Semantic Layer) entre o Data Warehouse e múltiplas ferramentas de consumo (BI, notebooks, APIs).',
        ],
        components: [
          {
            name: 'Componentes Aditivos na Fact Table',
            role: 'Armazenam numeradores e denominadores brutos em vez de rácios pré-divididos.',
            details: 'Garante agregação exata em qualquer nível de drill-down ou roll-up.',
          },
          {
            name: 'Semantic Layer (dbt MetricFlow / LookML / Cube)',
            role: 'Fonte única de definição de KPIs (ex.: definição oficial de "Cliente Ativo" ou "MRR").',
            details: 'Impede que Finanças e Marketing calculem o mesmo KPI com filtros diferentes.',
          },
        ],
      },
      usageExamples: [
        'Definição corporativa unificada de MRR (Monthly Recurring Revenue), Churn Rate, NPS e Margem Líquida.',
      ],
      codeExamples: [
        {
          title: 'Cálculo Correto de Métricas Aditivas, Semi-Aditivas e Não-Aditivas (SQL)',
          language: 'sql',
          explanation:
            'Ilustra agregação aditiva segura de margem (soma de componentes antes da divisão) e agregação semi-aditiva de inventário usando apenas o último dia do período.',
          code: `-- 1. Métrica Não-Aditiva calculada via componentes aditivos (correto em qualquer nível)
SELECT
    p.category_name,
    SUM(f.gross_margin_eur) AS total_margin_eur,
    SUM(f.net_revenue_eur)  AS total_revenue_eur,
    ROUND(100.0 * SUM(f.gross_margin_eur) / NULLIF(SUM(f.net_revenue_eur), 0), 2) AS margin_pct
FROM dw.fact_sales f
JOIN dw.dim_product p ON f.product_sk = p.product_sk
GROUP BY p.category_name;

-- 2. Facto Semi-Aditivo (Stock): somar entre armazéns apenas no último snapshot do mês
WITH latest_snapshot AS (
    SELECT MAX(date_sk) AS last_date_sk
    FROM dw.fact_daily_inventory
    WHERE date_sk BETWEEN 20261201 AND 20261231
)
SELECT
    i.warehouse_sk,
    SUM(i.units_on_hand) AS closing_stock_units
FROM dw.fact_daily_inventory i
INNER JOIN latest_snapshot ls ON i.date_sk = ls.last_date_sk
GROUP BY i.warehouse_sk;`,
        },
      ],
      advantages: [
        'Elimina discrepâncias numéricas entre relatórios departamentais ("duas versões da verdade").',
      ],
      limitations: [
        'Sem uma Camada Semântica governada, utilizadores tendem a criar cálculos locais inconsistentes em folhas de cálculo ou relatórios.',
      ],
      bestPractices: [
        'Armazenar sempre numerador e denominador aditivos na Fact Table em vez de rácios ou médias pré-calculadas.',
        'Proteger todas as divisões com `NULLIF(..., 0)` para evitar falhas por divisão por zero.',
      ],
      enterpriseUseCases: [
        'Reporting executivo mensal de KPIs financeiros, comerciais e operacionais com auditoria unificada.',
      ],
      relatedTechnologies: [
        { name: 'MetricFlow / Cube / Power BI Semantic Models', relationship: 'Governam métricas centralizadas sobre o Data Warehouse.' },
      ],
      summary: [
        'Distinguir factos aditivos, semi-aditivos (não somáveis no tempo) e não-aditivos (rácios/percentagens).',
        'Rácios devem ser calculados após somar os componentes aditivos (`SUM(a)/SUM(b)`), nunca fazendo média de percentagens.',
      ],
    },
    {
      id: 'mod06-cap08',
      number: '08',
      title: 'Governança e Qualidade de Dados Analíticos',
      subtitle: 'Data Governance, Catálogos, Lineage, Classificação de Dados (PII), RBAC/RLS/CLS e Data Contracts.',
      definition: [
        'Governança de Dados Analíticos é o sistema organizacional e técnico de políticas, papéis (Data Owners, Data Stewards), catálogos de metadados, controlos de acesso e validações que garantem que os ativos de dados do Data Warehouse são fiáveis, compreensíveis, seguros e conformes com regulamentação (GDPR, AI Act).',
      ],
      theory: [
        'Sem governança, mesmo o modelo dimensional mais elegante falha por falta de contexto: os utilizadores não sabem o significado de uma coluna, desconhecem quando foi atualizada ou acedem indevidamente a dados pessoais.',
        'A governança moderna aplica políticas programáticas (Policy-as-Code): etiquetagem automática de colunas sensíveis (`PII`, `CONFIDENTIAL`), Row-Level Security (RLS — cada gestor regional vê apenas vendas da sua região na mesma tabela) e Column-Level Masking (mascaramento dinâmico de IBAN/email conforme o perfil).',
      ],
      technicalDetails: [
        {
          id: 'mod06-cap08-sub01',
          title: 'Data Contracts e Dicionário de Metadados',
          content: [
            'Um Data Contract formaliza o acordo técnico entre produtores operacionais e o Data Warehouse: especifica esquema, tipos, semântica de cada campo, SLA de pontualidade e contacto do Data Owner. Ferramentas como OpenMetadata, DataHub ou Unity Catalog centralizam o dicionário de negócio, o grafo de linhagem e o histórico de testes de qualidade num portal único.',
          ],
        },
      ],
      architecture: {
        description: [
          'Integração entre o Catálogo de Metadados (descoberta e linhagem), Políticas de Segurança (RLS/CLS) e Motor de Qualidade contínua.',
        ],
        components: [
          {
            name: 'Data Catalog & Glossário de Negócio',
            role: 'Indexação pesquisável de tabelas, colunas, donos (Owners) e definições oficiais.',
            details: 'Conecta termos de negócio ("Receita Líquida") às colunas físicas exatas.',
          },
          {
            name: 'Fine-Grained Access Control (RLS / Dynamic Masking)',
            role: 'Aplicação transparente de filtros de linha e máscaras de coluna no motor SQL.',
            details: 'Elimina a necessidade de duplicar tabelas físicas para diferentes níveis de autorização.',
          },
        ],
      },
      usageExamples: [
        'Aplicação de Row-Level Security numa tabela global `fact_sales` para que cada diretor de país visualize apenas as linhas do seu país.',
      ],
      codeExamples: [
        {
          title: 'Política de Row-Level Security (RLS) e Mascaramento de Coluna (SQL)',
          language: 'sql',
          explanation:
            'Exemplo em sintaxe padrão PostgreSQL mostrando isolamento automático por região e vista segura sem expor email integral.',
          code: `ALTER TABLE dw.fact_sales ENABLE ROW LEVEL SECURITY;

-- Cada utilizador analítico vê apenas linhas cujo country_code coincide com o seu perfil autorizado
CREATE POLICY regional_sales_isolation ON dw.fact_sales
FOR SELECT
USING (
    country_code = current_setting('app.authorized_country', true)
    OR pg_has_role(current_user, 'role_global_exec', 'member')
);

-- Mascaramento dinâmico numa vista de consumo analítico
CREATE OR REPLACE VIEW dw.v_customers_safe AS
SELECT
    customer_sk,
    city,
    segment,
    CONCAT('***@', SPLIT_PART(email, '@', 2)) AS masked_email_domain
FROM dw.dim_customer
WHERE is_current = TRUE;`,
        },
      ],
      advantages: [
        'Conformidade auditável com privacidade de dados (GDPR) combinada com democratização segura do acesso analítico (Self-Service BI).',
      ],
      limitations: [
        'Governança puramente burocrática (comités lentos sem automação) atrasa a inovação; deve ser automatizada via catálogos e CI/CD.',
      ],
      bestPractices: [
        'Atribuir um Data Owner nomeado a cada domínio/tabela Gold.',
        'Implementar RLS e Dynamic Masking em vez de clonar conjuntos de dados por departamento.',
      ],
      enterpriseUseCases: [
        'Instituições financeiras e de saúde onde dados analíticos cruzados requerem anonimização e rastreabilidade integral.',
      ],
      relatedTechnologies: [
        { name: 'OpenMetadata / DataHub / Unity Catalog', relationship: 'Plataformas modernas de catálogo, linhagem e governança.' },
      ],
      summary: [
        'Governança une clareza semântica (catálogo, glossário, linhagem) com segurança granular (RLS, mascaramento PII).',
        'Data Contracts previnem que alterações a montante quebrem o Data Warehouse silenciosamente.',
      ],
    },
    {
      id: 'mod06-cap09',
      number: '09',
      title: 'Motores OLAP Colunares e Modelação Data Vault 2.0',
      subtitle: 'Execução vetorizada em ClickHouse/DuckDB/Trino vs. Row-Oriented; Hubs, Links e Satellites no Data Vault 2.0 para auditoria e escalabilidade.',
      definition: [
        'Motores OLAP colunares modernos (ClickHouse, DuckDB, Trino, Apache Doris) armazenam e processam dados coluna a coluna com execução vetorizada SIMD em CPU, alcançando compressão extrema e varrimentos analíticos em sub-segundo sobre milhares de milhões de linhas.',
        'Data Vault 2.0 é uma metodologia híbrida de modelação para a camada de integração empresarial (Enterprise Data Warehouse) concebida para absorver múltiplas fontes históricas, escalar cargas paralelas sem dependências bloqueantes e manter 100% de auditabilidade imutável através de três entidades fundamentais: Hubs, Links e Satellites.',
      ],
      theory: [
        'Numa consulta analítica (`SELECT country, SUM(revenue) FROM sales GROUP BY country`), uma base de dados orientada a linhas lê do disco todas as 50 colunas de cada registo. Um motor colunar lê apenas os blocos comprimidos das colunas `country` e `revenue`, aplicando operações SIMD diretamente em arrays contíguos em cache L1/L2 (Vectorized Execution).',
        'Por sua vez, o Data Vault 2.0 resolve a fragilidade de alterações de esquema no modelo dimensional: em vez de misturar chaves de negócio e atributos mutáveis numa única `dim_customer`, separa-os em **Hub** (apenas chave de negócio + hash key), **Link** (relações N:N entre Hubs) e **Satellite** (atributos descritivos versionados append-only ao longo do tempo), dos quais se projetam Star Schemas (Data Marts) para o BI.',
      ],
      technicalDetails: [
        {
          id: 'mod06-cap09-sub01',
          title: 'ClickHouse MergeTree vs. DuckDB In-Process',
          content: [
            'ClickHouse (`ReplacingMergeTree` / `SummingMergeTree`) destaca-se em analytics de tempo real de alta concorrência (telemetria, logs, clickstream) com ordenação física por `ORDER BY` (Primary Sparse Index) e materializações incrementais automáticas.',
            'DuckDB atua como o "SQLite do OLAP": corre embebido no processo Python/CLI ou servidor de BI sem cluster distribuído, lendo diretamente Parquet/Iceberg em S3 ou memória com velocidade impressionante para datasets de GB a poucos TB.',
          ],
        },
        {
          id: 'mod06-cap09-sub02',
          title: 'Hash Keys e Paralelismo no Data Vault 2.0',
          content: [
            'Ao substituir chaves surrogates sequenciais (`SERIAL`) por Hash Keys determinísticas (`SHA256(business_key)`), todas as tabelas Hub, Link e Satellite podem ser carregadas em paralelo no mesmo instante sem esperar por lookups de chaves geradas previamente.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo Data Warehouse moderno: Origens heterogéneas -> Raw Data Vault (Hubs/Links/Satellites imutáveis) -> Information Marts (Star Schema) servidos em motores colunares.',
        ],
        components: [
          {
            name: 'Hub & Link (Data Vault)',
            role: 'Regista exclusivamente chaves de negócio únicas e associações históricas imutáveis.',
            details: 'Permite adicionar novas fontes sem quebrar modelos existentes.',
          },
          {
            name: 'Satellite (Data Vault)',
            role: 'Guarda histórico completo de alterações (`load_dts`, `hash_diff`) equivalente a SCD Tipo 2 nativo.',
            details: 'Separado por velocidade de alteração ou fonte para reduzir reescritas.',
          },
          {
            name: 'Colunar Vectorized Engine (ClickHouse / DuckDB)',
            role: 'Comprime colunas homogéneas (LZ4/ZSTD + Dictionary/RLE) e executa agregações em lotes SIMD.',
            details: 'Reduz I/O de disco em 10x–40x face a armazenamento por linha.',
          },
        ],
      },
      usageExamples: [
        'Definição de tabela analítica ClickHouse `MergeTree` com projeção pré-agregada e modelação de Hub/Satellite Data Vault.',
      ],
      codeExamples: [
        {
          title: 'Tabela Analítica Colunar de Alta Performance no ClickHouse',
          language: 'sql',
          explanation:
            'Cria tabela particionada por mês e ordenada por `(tenant_id, event_type, event_ts)` para consultas de agregação em milissegundos.',
          code: `CREATE TABLE analytics.events_olap (
    tenant_id   LowCardinality(String),
    event_type  LowCardinality(String),
    event_ts    DateTime64(3, 'UTC'),
    user_id     UInt64,
    duration_ms UInt32,
    revenue_eur Decimal(10, 2)
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(event_ts)
ORDER BY (tenant_id, event_type, event_ts);

-- Query analítica vetorizada sobre dezenas de milhões de eventos
SELECT
    tenant_id,
    toStartOfHour(event_ts) AS hour_bucket,
    count()                 AS total_events,
    quantile(0.95)(duration_ms) AS p95_latency_ms
FROM analytics.events_olap
WHERE event_ts >= now() - INTERVAL 24 HOUR
GROUP BY tenant_id, hour_bucket
ORDER BY hour_bucket DESC;`,
        },
      ],
      advantages: [
        'Motores colunares entregam respostas interativas em segundos sobre terabytes; Data Vault absorve mudanças frequentes de sistemas legados sem retrabalho histórico.',
      ],
      limitations: [
        'Motores colunares não são adequados para transações OLTP pontuais (`UPDATE/DELETE` linha a linha frequentes); Data Vault adiciona joins extras exigindo Information Marts em Star Schema para ferramentas de BI.',
      ],
      bestPractices: [
        'No ClickHouse, ordenar a chave `ORDER BY` da coluna de menor cardinalidade para a maior cardinalidade (`tenant_id, event_type, timestamp`) usando `LowCardinality(String)`.',
        'Nunca ligar ferramentas de Self-Service BI diretamente ao Raw Data Vault; expor sempre Star Schemas (Views ou Tabelas Gold) por cima.',
      ],
      enterpriseUseCases: [
        'Banca regulada e seguradoras usando Data Vault 2.0 para rastreabilidade histórica de 10 anos, e plataformas SaaS usando ClickHouse para dashboards de clientes em tempo real.',
      ],
      relatedTechnologies: [
        { name: 'ClickHouse / DuckDB / Apache Arrow', relationship: 'Ecossistema líder de armazenamento e processamento colunar em memória/disco.' },
      ],
      summary: [
        'Armazenamento colunar + execução vetorizada otimiza drasticamente scans e agregações analíticas.',
        'Data Vault 2.0 separa chaves (Hub), relações (Link) e atributos históricos (Satellite) para máxima auditabilidade e paralelismo.',
      ],
    },
  ],
};
