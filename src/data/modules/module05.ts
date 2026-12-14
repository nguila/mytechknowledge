import { ModuleData } from '../../types/knowledge';

export const module05: ModuleData = {
  id: 'bases-dados-relacionais',
  number: '05',
  slug: 'bases-de-dados-relacionais',
  title: 'Bases de Dados Relacionais',
  shortTitle: 'Bases de Dados Relacionais',
  domain: 'dados-analytics',
  domainLabel: 'Dados & Analytics',
  iconName: 'Database',
  description:
    'Modelo relacional, álgebra relacional, normalização (1FN–BCNF), chaves e integridade, SQL avançado (CTEs, Window Functions), índices B-Tree, ACID, MVCC, concorrência e administração MySQL.',
  objectives: [
    'Aplicar rigorosamente normalização (1FN, 2FN, 3FN, BCNF) e integridade referencial na modelação relacional.',
    'Dominar álgebra relacional e SQL avançado (Window Functions, CTEs recursivas, análise de planos EXPLAIN).',
    'Compreender otimização por índices B-Tree/Compostos, transações ACID, MVCC e níveis de isolamento SQL.',
    'Administrar utilizadores, permissões, Buffer Pool e replicação em servidores MySQL/InnoDB.',
  ],
  chapters: [
    {
      id: 'mod05-cap01',
      number: '01',
      title: 'Modelação Relacional',
      subtitle: 'Modelo Entidade-Relacionamento, relações, tuplos, domínios, cardinalidades e integridade referencial.',
      definition: [
        'Proposto por Edgar F. Codd em 1970, o modelo relacional organiza os dados em relações matemáticas (tabelas) compostas por atributos (colunas com domínios bem definidos) e tuplos (linhas únicas), ligadas logicamente através de valores partilhados de chaves.',
      ],
      theory: [
        'A modelação decorre em três níveis de abstração: Modelo Conceptual (DER — Entidades, Atributos e Relacionamentos 1:1, 1:N, N:M independentes de tecnologia), Modelo Lógico (tradução para tabelas normalizadas, chaves primárias/estrangeiras e resolução de relações N:M em tabelas associativas) e Modelo Físico (tipos exatos do SGBD, índices, particionamento e collations).',
      ],
      technicalDetails: [
        {
          id: 'mod05-cap01-sub01',
          title: 'Regras de Integridade do Modelo Relacional',
          content: [
            'Integridade de Domínio: todo valor de coluna pertence ao tipo e restrições (`CHECK`, `NOT NULL`) declarados.',
            'Integridade de Entidade: nenhum atributo que compõe a Chave Primária pode conter `NULL`, garantindo identificação unívoca de cada tuplo.',
            'Integridade Referencial: todo valor não-nulo de Chave Estrangeira tem de corresponder a uma Chave Primária existente na tabela referenciada, impedindo registos órfãos.',
          ],
        },
      ],
      architecture: {
        description: [
          'Transformação de um relacionamento muitos-para-muitos (N:M) numa tabela associativa (junction table) com restrições explícitas de integridade.',
        ],
        components: [
          {
            name: 'Entidades Principais',
            role: 'Representam conceitos nucleares do domínio (ex.: `orders`, `products`).',
            details: 'Possuem chave primária única e restrições de domínio.',
          },
          {
            name: 'Tabela Associativa (`order_items`)',
            role: 'Materializa relações N:M com atributos próprios da associação (quantidade, preço unitário histórico).',
            details: 'Chave primária composta `(order_id, product_id)` ou surrogate key + unique constraint.',
          },
        ],
      },
      usageExamples: [
        'Modelação de sistemas de faturação, gestão hospitalar ou recursos humanos onde integridade estrita é mandatória.',
      ],
      codeExamples: [
        {
          title: 'DDL Completo de Modelação Relacional com Restrições de Integridade (SQL)',
          language: 'sql',
          explanation:
            'Cria tabelas de encomendas e itens com integridade referencial, restrições `CHECK` de domínio e precisão decimal exata para valores monetários.',
          code: `CREATE TABLE customers (
    customer_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tax_number    VARCHAR(20) NOT NULL UNIQUE,
    full_name     VARCHAR(150) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
    order_id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id   BIGINT NOT NULL,
    status        VARCHAR(20) NOT NULL CHECK (status IN ('DRAFT', 'CONFIRMED', 'PAID', 'CANCELLED')),
    total_eur     DECIMAL(12, 2) NOT NULL CHECK (total_eur >= 0),
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id)
        REFERENCES customers (customer_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);`,
        },
      ],
      advantages: [
        'Independência lógica e física dos dados aliada a validação declarativa automática pelo motor do SGBD.',
      ],
      limitations: [
        'Esquemas rígidos exigem migrações DDL cuidadosas para evoluir em sistemas com dezenas de terabytes.',
      ],
      bestPractices: [
        'Usar sempre `DECIMAL`/`NUMERIC` (nunca `FLOAT`/`DOUBLE`) para valores monetários para evitar erros de vírgula flutuante.',
        'Declarar restrições (`FOREIGN KEY`, `CHECK`, `NOT NULL`) diretamente na base de dados e não apenas na camada aplicacional.',
      ],
      enterpriseUseCases: [
        'Sistemas OLTP bancários, ERPs contabilísticos e portais transacionais de retalho.',
      ],
      relatedTechnologies: [
        { name: 'MySQL / PostgreSQL', relationship: 'Principais SGBDs relacionais open-source.' },
      ],
      summary: [
        'O modelo relacional garante rigor via integridade de domínio, entidade e referencial.',
        'Relações N:M traduzem-se sempre em tabelas associativas intermédias.',
      ],
    },
    {
      id: 'mod05-cap02',
      number: '02',
      title: 'Álgebra Relacional',
      subtitle: 'Operadores fundamentais (Seleção, Projeção, União, Diferença, Produto Cartesiano) e derivados (Junção, Interseção, Divisão).',
      definition: [
        'A Álgebra Relacional é a linguagem matemática formal e procedimental subjacente às bases de dados relacionais. Define um conjunto fechado de operadores que recebem uma ou duas relações como entrada e produzem uma nova relação como saída.',
      ],
      theory: [
        'Os otimizadores de queries SQL traduzem consultas declarativas SQL em árvores de álgebra relacional e aplicam equivalências algébricas (ex.: empurrar o operador Seleção $\\sigma$ para baixo do operador Junção $\\bowtie$ ou Produto Cartesiano $\\times$) para reduzir drasticamente o número de tuplos processados nos passos intermédios.',
      ],
      technicalDetails: [
        {
          id: 'mod05-cap02-sub01',
          title: 'Operadores Unários, Binários e Divisão Relacional',
          content: [
            'Seleção ($\\sigma_{cond}(R)$): filtra linhas (equivalente ao `WHERE` em SQL). Projeção ($\\pi_{cols}(R)$): seleciona colunas removendo duplicados (equivalente a `SELECT DISTINCT`).',
            'União ($R \\cup S$), Interseção ($R \\cap S$) e Diferença ($R - S$): exigem compatibilidade de união (mesmo número e tipos compatíveis de atributos).',
            'Junção Natural ($R \\bowtie S$) e Theta-Join ($R \\bowtie_{\\theta} S$): combinam produto cartesiano com filtro de igualdade ou condição arbitrária. Divisão ($R \\div S$): responde a consultas do tipo "encontrar todos os fornecedores que fornecem TODAS as peças da lista S" (implementada em SQL com duplo `NOT EXISTS`).',
          ],
        },
      ],
      architecture: {
        description: [
          'Árvore de execução algébrica mostrando como o otimizador reescreve $\\sigma(R \\times S)$ em $\\sigma(R) \\bowtie \\sigma(S)$.',
        ],
        components: [
          {
            name: 'Query Parser & Algebraic Rewriter',
            role: 'Converte SQL declarativo em árvore algébrica otimizada por regras de equivalência.',
            details: 'Aplica pushdown de seleções e projeções antes de joins e agregações.',
          },
        ],
      },
      usageExamples: [
        'Traduzir requisitos de negócio complexos ("clientes que compraram TODOS os produtos da campanha X") usando divisão relacional em SQL.',
      ],
      codeExamples: [
        {
          title: 'Expressão de Operadores Algébricos e Divisão Relacional em SQL',
          language: 'sql',
          explanation:
            'Demonstra diferença relacional (`EXCEPT`) e divisão relacional ("clientes que adquiriram todos os produtos da categoria Core") usando duplo `NOT EXISTS`.',
          code: `-- Diferença Relacional (Clientes que nunca fizeram encomendas)
SELECT customer_id FROM customers
EXCEPT
SELECT customer_id FROM orders;

-- Divisão Relacional: Clientes que compraram TODOS os produtos da categoria 'CORE'
SELECT c.customer_id, c.full_name
FROM customers c
WHERE NOT EXISTS (
    SELECT p.product_id
    FROM products p
    WHERE p.category = 'CORE'
      AND NOT EXISTS (
          SELECT 1
          FROM orders o
          JOIN order_items oi ON o.order_id = oi.order_id
          WHERE o.customer_id = c.customer_id
            AND oi.product_id = p.product_id
      )
);`,
        },
      ],
      advantages: [
        'Base matemática rigorosa que permite aos SGBDs provar que reescritas automáticas preservam exatamente o mesmo resultado.',
      ],
      limitations: [
        'A álgebra pura opera sobre conjuntos (sem duplicados), enquanto o SQL real opera sobre multiconjuntos (bags) por questões de desempenho salvo `DISTINCT`.',
      ],
      bestPractices: [
        'Compreender a ordem lógica de avaliação SQL (`FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT`) para escrever queries corretas e otimizáveis.',
      ],
      enterpriseUseCases: [
        'Verificação de conformidade ("colaboradores que completaram todas as formações obrigatórias").',
      ],
      relatedTechnologies: [
        { name: 'Apache Calcite', relationship: 'Framework open-source que implementa otimização baseada em álgebra relacional para múltiplos motores.' },
      ],
      summary: [
        'Seleção filtra linhas, Projeção escolhe colunas, Junção combina relações relacionadas e Divisão expressa quantificação universal ("todos").',
        'O otimizador SQL reordena árvores algébricas para executar filtros antes de junções.',
      ],
    },
    {
      id: 'mod05-cap03',
      number: '03',
      title: 'Normalização',
      subtitle: 'Dependências funcionais, 1FN, 2FN, 3FN, Forma Normal de Boyce-Codd (BCNF) e desnormalização controlada.',
      definition: [
        'A Normalização é o processo sistemático de decomposição de tabelas relacionais com base em dependências funcionais para eliminar redundância de dados e prevenir anomalias de inserção, atualização e eliminação.',
      ],
      theory: [
        'Sem normalização adequada, alterar a morada de um cliente repetida em 500 linhas de encomendas arrisca deixar registos inconsistentes (Anomalia de Atualização), impedir guardar um novo produto sem que exista uma venda (Anomalia de Inserção) ou perder o registo de um cliente ao apagar a sua única encomenda (Anomalia de Eliminação).',
      ],
      technicalDetails: [
        {
          id: 'mod05-cap03-sub01',
          title: 'As Formas Normais (1FN até BCNF)',
          content: [
            '1ª Forma Normal (1FN): todos os atributos são atómicos (sem listas, arrays ou grupos repetidos numa célula) e existe chave primária definida.',
            '2ª Forma Normal (2FN): está em 1FN e todo o atributo não-chave depende funcionalmente da TOTALIDADE da chave primária (elimina dependências parciais em chaves compostas — ex.: `nome_produto` não pode estar numa tabela cuja chave é `(order_id, product_id)`).',
            '3ª Forma Normal (3FN): está em 2FN e nenhum atributo não-chave depende transitivamente de outro atributo não-chave (ex.: `codigo_postal -> cidade` deve estar numa tabela separada de códigos postais, não repetida em `clientes`).',
            'BCNF (Boyce-Codd): versão mais estrita da 3FN onde para toda a dependência funcional não-trivial $X \\rightarrow Y$, $X$ tem de ser uma superchave.',
          ],
        },
      ],
      architecture: {
        description: [
          'Progressão estrutural desde tabela desnormalizada com anomalias até esquema em 3FN/BCNF para sistemas OLTP.',
        ],
        components: [
          {
            name: 'Esquema Normalizado (OLTP)',
            role: 'Minimiza redundância e protege integridade transacional em escritas frequentes.',
            details: 'Normalização até 3FN ou BCNF é o padrão para sistemas transacionais.',
          },
          {
            name: 'Desnormalização Controlada',
            role: 'Introdução deliberada de redundância (ex.: armazenar `order_total` pré-calculado ou `unit_price` histórico na linha).',
            details: 'Justificada apenas para leitura crítica ou preservação de snapshot histórico (preço no momento da compra).',
          },
        ],
      },
      usageExamples: [
        'Normalizar catálogo de produtos, categorias e fornecedores em 3FN no sistema de gestão de inventário.',
      ],
      codeExamples: [
        {
          title: 'Decomposição de Tabela de Faturação da 1FN para a 3FN (SQL)',
          language: 'sql',
          explanation:
            'Elimina dependência parcial (nome do produto dependendo só de `product_id`) e dependência transitiva (nome do departamento dependendo de `department_id`).',
          code: `-- Antes (Viola 2FN e 3FN): invoice_lines(invoice_id, product_id, qty, product_name, dept_id, dept_name)

-- Depois (Em 3FN):
CREATE TABLE departments (
    dept_id   INT PRIMARY KEY,
    dept_name VARCHAR(100) NOT NULL
);

CREATE TABLE products (
    product_id   INT PRIMARY KEY,
    product_name VARCHAR(150) NOT NULL,
    dept_id      INT NOT NULL REFERENCES departments(dept_id)
);

CREATE TABLE invoice_lines (
    invoice_id INT NOT NULL,
    product_id INT NOT NULL REFERENCES products(product_id),
    quantity   INT NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10, 2) NOT NULL, -- Snapshot intencional do preço à data da fatura
    PRIMARY KEY (invoice_id, product_id)
);`,
        },
      ],
      comparisonTable: {
        title: 'Resumo das Formas Normais',
        headers: ['Forma Normal', 'Regra Principal', 'Problema Eliminado'],
        rows: [
          ['1FN', 'Valores atómicos; sem grupos repetidos', 'Campos multivalor e parsing complexo'],
          ['2FN', 'Sem dependências parciais de chave composta', 'Redundância de dados de uma só parte da chave'],
          ['3FN', 'Sem dependências transitivas entre não-chaves', 'Atualizações inconsistentes de atributos indiretos'],
          ['BCNF', 'Todo determinante é superchave', 'Anomalias raras em múltiplas chaves candidatas sobrepostas'],
        ],
      },
      advantages: [
        'Eliminação de anomalias de escrita, menor espaço de armazenamento OLTP e garantia consistente de verdade única.',
      ],
      limitations: [
        'Excesso de joins pode penalizar consultas analíticas OLAP em larga escala (razão pela qual Data Warehouses usam esquemas estrela parcialmente desnormalizados).',
      ],
      bestPractices: [
        'Normalizar sempre até 3FN/BCNF por omissão em sistemas OLTP; desnormalizar apenas após medir um gargalo real de leitura ou quando o requisito de negócio exige cópia histórica imutável (ex.: morada de faturação numa fatura emitida).',
      ],
      enterpriseUseCases: [
        'Sistemas de faturação eletrónica onde o preço histórico cobrado na fatura deve ficar fixo mesmo quando o preço atual do produto muda na tabela `products`.',
      ],
      relatedTechnologies: [
        { name: 'Modelação Dimensional (Kimball)', relationship: 'Desnormaliza intencionalmente dimensões em esquemas estrela para leitura OLAP rápida.' },
      ],
      summary: [
        '1FN exige atomicidade; 2FN remove dependências parciais; 3FN remove dependências transitivas.',
        'OLTP privilegia 3FN/BCNF; OLAP privilegia desnormalização dimensional.',
      ],
    },
    {
      id: 'mod05-cap04',
      number: '04',
      title: 'Chaves Primárias e Estrangeiras',
      subtitle: 'Superchaves, chaves candidatas, Natural vs. Surrogate Keys, UUIDv7 vs. BIGINT e ações referenciais.',
      definition: [
        'Uma Chave Primária (Primary Key — PK) é o atributo ou conjunto mínimo de atributos que identifica unicamente cada tuplo de uma tabela (não nulo e único). Uma Chave Estrangeira (Foreign Key — FK) é um atributo que referencia a Chave Primária (ou Chave Única) de outra tabela, estabelecendo ligação relacional e integridade referencial.',
      ],
      theory: [
        'Qualquer conjunto de atributos que identifica unicamente uma linha é uma Superchave; uma Superchave mínima (sem atributos supérfluos) é uma Chave Candidata; uma das Chaves Candidatas é eleita Chave Primária e as restantes tornam-se Chaves Alternativas (`UNIQUE`).',
        'Na engenharia moderna de SGBDs com índices clustered B-Tree (como MySQL InnoDB), a escolha da Chave Primária impacta diretamente a fragmentação física do disco: chaves sequenciais (`BIGINT IDENTITY` ou `UUIDv7` ordenado pelo tempo) inserem sempre no final da árvore B-Tree, enquanto `UUIDv4` aleatórios provocam page splits constantes e cache misses graves.',
      ],
      technicalDetails: [
        {
          id: 'mod05-cap04-sub01',
          title: 'Natural Keys vs. Surrogate Keys e Ações Referenciais',
          content: [
            'Natural Keys possuem significado de negócio (ex.: NIF, código ISO, email), mas podem mudar ao longo do tempo ou ser compostas/largas. Surrogate Keys (artificiais, ex.: `BIGINT` ou `UUIDv7`) são imutáveis, compactas e ideais para FKs, mantendo a Natural Key protegida por uma restrição `UNIQUE`.',
            'As cláusulas `ON DELETE` e `ON UPDATE` controlam o comportamento ao apagar/alterar o registo pai: `RESTRICT`/`NO ACTION` (bloqueia se existirem filhos — mais seguro em produção), `CASCADE` (propaga eliminação aos filhos — perigoso se usado indiscriminadamente) e `SET NULL` (desvincula a referência).',
          ],
        },
      ],
      architecture: {
        description: [
          'Impacto do tipo de Chave Primária na inserção física em B-Tree Clustered Index: inserção sequencial append-only (BIGINT/UUIDv7) vs. inserção aleatória dispersa (UUIDv4).',
        ],
        components: [
          {
            name: 'Surrogate Primary Key (`BIGINT` / `UUIDv7`)',
            role: 'Identificador técnico imutável e ordenado temporalmente para inserções eficientes em B-Tree.',
            details: 'UUIDv7 combina prefixo timestamp de 48 bits com aleatoriedade segura.',
          },
          {
            name: 'Foreign Key Index',
            role: 'Acelera joins e verificações de `ON DELETE` sem varrimento integral da tabela filha.',
            details: 'No MySQL o índice na FK é criado automaticamente; no PostgreSQL tem de ser criado manualmente.',
          },
        ],
      },
      usageExamples: [
        'Sistemas distribuídos que geram `UUIDv7` no código aplicacional antes da persistência sem perder localidade de índice.',
      ],
      codeExamples: [
        {
          title: 'Definição de Chaves Compostas, Alternativas e Índices em Foreign Keys (SQL)',
          language: 'sql',
          explanation:
            'Mostra boa prática de chave substituta + restrição única na chave natural e índice explícito na chave estrangeira para evitar locks lentos durante eliminações.',
          code: `CREATE TABLE invoices (
    invoice_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    invoice_number VARCHAR(30) NOT NULL,
    customer_id    BIGINT NOT NULL,
    issued_at      TIMESTAMP NOT NULL,
    CONSTRAINT uq_invoice_number UNIQUE (invoice_number),
    CONSTRAINT fk_invoices_customer FOREIGN KEY (customer_id)
        REFERENCES customers (customer_id)
        ON DELETE RESTRICT
);

-- Indispensável no PostgreSQL (e boa prática explícita) para acelerar joins e checks de FK
CREATE INDEX idx_invoices_customer_id ON invoices (customer_id);`,
        },
      ],
      advantages: [
        'Surrogate keys imutáveis evitam atualizações em cascata dispendiosas quando atributos de negócio mudam.',
      ],
      limitations: [
        'Usar `UUIDv4` (aleatório) como Clustered Primary Key no MySQL InnoDB fragmenta gravemente o Buffer Pool e degrada inserções em escala.',
      ],
      bestPractices: [
        'Usar `BIGINT` sequencial ou `UUIDv7` (ordenado no tempo) como Chave Primária; evitar `UUIDv4` em tabelas de alto volume.',
        'Criar sempre índices sobre colunas de Foreign Key (obrigatório manualmente em PostgreSQL/Oracle).',
      ],
      enterpriseUseCases: [
        'Arquiteturas multi-serviço que geram identificadores únicos globalmente com `UUIDv7` mantendo alta taxa de inserção.',
      ],
      relatedTechnologies: [
        { name: 'UUIDv7 (RFC 9562)', relationship: 'Padrão moderno de UUID ordenável temporalmente para bases de dados.' },
      ],
      summary: [
        'PK identifica unicamente o tuplo (única e não nula); FK garante integridade referencial.',
        'Surrogate keys sequenciais (`BIGINT` / `UUIDv7`) protegem a eficiência das árvores B-Tree.',
      ],
    },
    {
      id: 'mod05-cap05',
      number: '05',
      title: 'SQL Avançado',
      subtitle: 'CTEs simples e recursivas, Window Functions (`OVER`, `PARTITION BY`, frames), `COALESCE` e `EXISTS`.',
      definition: [
        'O SQL avançado permite expressar análises hierárquicas, cálculos sequenciais entre linhas relacionadas e transformações complexas diretamente no motor da base de dados através de Common Table Expressions (CTEs), Window Functions e subconsultas correlacionadas.',
      ],
      theory: [
        'Enquanto `GROUP BY` colapsa múltiplas linhas numa única linha agregada, uma Window Function calcula um valor sobre um conjunto de linhas relacionadas (janela definida por `OVER (PARTITION BY ... ORDER BY ... ROWS/RANGE BETWEEN ...)`) mantendo todas as linhas individuais intactas no resultado.',
        'CTEs Recursivas (`WITH RECURSIVE`) permitem percorrer estruturas em árvore ou grafo de profundidade arbitrária (ex.: organogramas, listas de materiais BOM, categorias hierárquicas) em SQL declarativo.',
      ],
      technicalDetails: [
        {
          id: 'mod05-cap05-sub01',
          title: 'Ranking, Deslocamento e Frame Clauses',
          content: [
            '`ROW_NUMBER()` atribui sequência única (1, 2, 3, 4); `RANK()` atribui empates com saltos (1, 2, 2, 4); `DENSE_RANK()` atribui empates sem saltos (1, 2, 2, 3).',
            '`LAG()` e `LEAD()` acedem à linha anterior/seguinte dentro da partição sem self-join dispendioso. A especificação explícita do frame (`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`) calcula médias móveis exatas de 7 linhas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Avaliação de Window Functions ocorre após `WHERE`, `GROUP BY` e `HAVING`, imediatamente antes do `ORDER BY` final da consulta.',
        ],
        components: [
          {
            name: 'CTE (`WITH`)',
            role: 'Decomposição legível e modular de queries complexas em blocos lógicos nomeados.',
            details: 'Suporta recursão via `ANCHOR UNION ALL RECURSIVE_MEMBER`.',
          },
          {
            name: 'Window Aggregator',
            role: 'Ordenação e varrimento em janela com complexidade $O(N \\log N)$ em vez de $O(N^2)$ de self-joins.',
            details: 'Ideal para deduplicação, totais acumulados e comparações temporais.',
          },
        ],
      },
      usageExamples: [
        'Cálculo de total acumulado de vendas por mês, Top-N por categoria e navegação de hierarquias organizacionais.',
      ],
      codeExamples: [
        {
          title: 'CTEs Recursivas e Window Functions Analíticas (SQL)',
          language: 'sql',
          explanation:
            'Dois exemplos práticos: percurso recursivo de hierarquia de colaboradores e cálculo de total acumulado + ranking por departamento.',
          code: `-- 1. CTE Recursiva: hierarquia organizacional completa a partir do CEO
WITH RECURSIVE org_tree AS (
    SELECT employee_id, full_name, manager_id, 0 AS depth
    FROM employees
    WHERE manager_id IS NULL
    UNION ALL
    SELECT e.employee_id, e.full_name, e.manager_id, t.depth + 1
    FROM employees e
    INNER JOIN org_tree t ON e.manager_id = t.employee_id
)
SELECT * FROM org_tree ORDER BY depth, employee_id;

-- 2. Window Functions: acumulado mensal e ranking dentro da categoria
SELECT
    category_id,
    sale_month,
    monthly_revenue,
    SUM(monthly_revenue) OVER (
        PARTITION BY category_id
        ORDER BY sale_month
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS ytd_revenue,
    DENSE_RANK() OVER (
        PARTITION BY sale_month
        ORDER BY monthly_revenue DESC
    ) AS monthly_rank
FROM monthly_category_sales;`,
        },
      ],
      advantages: [
        'Substitui múltiplos self-joins e cursores procedimentais lentos por planos de execução vetorizados/otimizados.',
      ],
      limitations: [
        'CTEs recursivas sem limite de profundidade (`WHERE depth < 20`) podem entrar em ciclo infinito se existirem dados cíclicos na tabela.',
      ],
      bestPractices: [
        'Preferir `EXISTS` a `IN` quando a subconsulta retorna muitos registos ou pode conter `NULL` (pois `NOT IN` com qualquer `NULL` devolve conjunto vazio!).',
        'Usar `ROWS BETWEEN` em vez de `RANGE BETWEEN` quando se pretende exatamente um número fixo de registos anteriores.',
      ],
      enterpriseUseCases: [
        'Relatórios financeiros YTD/MTD, deduplicação de histórico e estruturas BOM (Bill of Materials) industriais.',
      ],
      relatedTechnologies: [
        { name: 'ANSI SQL:2023', relationship: 'Padrão que define Window Functions e CTEs em PostgreSQL, MySQL 8+, Oracle e Spark.' },
      ],
      summary: [
        'Window Functions calculam métricas entre linhas relacionadas sem colapsar registos como o `GROUP BY`.',
        'CTEs recursivas resolvem hierarquias arbitrárias; cuidado com armadilha de `NULL` em `NOT IN`.',
      ],
    },
    {
      id: 'mod05-cap06',
      number: '06',
      title: 'Índices e Otimização de Queries',
      subtitle: 'Estruturas B+Tree e Hash, Clustered vs. Non-Clustered, Covering Indexes, Sargability e EXPLAIN ANALYZE.',
      definition: [
        'Um Índice é uma estrutura auxiliar ordenada (predominantemente B+Tree) mantida pelo SGBD para localizar registos em complexidade logarítmica $O(\\log N)$ sem executar uma leitura sequencial completa da tabela (Full Table Scan).',
      ],
      theory: [
        'Numa B+Tree, todos os ponteiros para dados (ou as próprias linhas completas, no caso de um Clustered Index como a PK do MySQL InnoDB) residem nos nós folha ligados em lista duplamente encadeada, tornando extremamente rápidas tanto igualdades (`=`) quanto pesquisas por intervalo (`BETWEEN`, `>`, `<`, `ORDER BY`). Índices Hash suportam apenas igualdade exata (`=`).',
        'Num índice composto `(col_a, col_b, col_c)`, aplica-se a Regra do Prefixo mais à Esquerda (Leftmost Prefix Rule): o índice acelera filtros em `(col_a)`, `(col_a, col_b)` ou `(col_a, col_b, col_c)`, mas NÃO é aproveitado eficientemente se a query filtrar apenas por `col_b` ou `col_c`.',
      ],
      technicalDetails: [
        {
          id: 'mod05-cap06-sub01',
          title: 'Covering Indexes e Sargability',
          content: [
            'Um Covering Index contém todas as colunas pedidas no `SELECT`, `WHERE` e `ORDER BY`: o motor responde inteiramente a partir do índice sem nunca aceder à tabela principal (`Index Only Scan`).',
            'Sargability (Search ARGument ABLE): aplicar funções sobre a coluna indexada no `WHERE` (ex.: `WHERE YEAR(created_at) = 2026` ou `WHERE LOWER(email) = ...`) impede o uso do índice B-Tree. Deve-se reescrever como intervalo (`WHERE created_at >= "2026-01-01" AND created_at < "2027-01-01"`) ou criar um Functional/Expression Index.',
          ],
        },
      ],
      architecture: {
        description: [
          'Caminho de acesso B+Tree desde o nó raiz até às folhas, contrastando Lookup na tabela principal vs. Index-Only Scan.',
        ],
        components: [
          {
            name: 'Clustered Index (InnoDB PK)',
            role: 'Os nós folha da árvore contêm fisicamente os próprios registos completos da tabela.',
            details: 'Apenas pode existir um Clustered Index por tabela.',
          },
          {
            name: 'Secondary / Non-Clustered Index',
            role: 'Os nós folha guardam a coluna indexada + referência (PK ou TID) para localizar a linha.',
            details: 'Se cobrir todas as colunas da query, evita o segundo salto (Bookmark Lookup).',
          },
        ],
      },
      usageExamples: [
        'Redução de tempo de uma query crítica de dashboard de 4.200 ms para 3 ms criando índice composto sargable.',
      ],
      codeExamples: [
        {
          title: 'Otimização de Query e Análise de Plano de Execução (SQL)',
          language: 'sql',
          explanation:
            'Mostra como reescrever um predicado não-sargable para usar um índice composto ordenado por seletividade (igualdade primeiro, intervalo depois).',
          code: `-- ❌ Não-Sargable (força Full Table Scan ao aplicar função na coluna)
SELECT order_id, total_eur FROM orders
WHERE status = 'PAID' AND YEAR(created_at) = 2026;

-- ✅ Índice composto: igualdade (status) primeiro, intervalo (created_at) depois, INCLUDE/cobrindo total_eur
CREATE INDEX idx_orders_status_created_cover
ON orders (status, created_at, total_eur);

-- ✅ Query Sargable que executa Index-Only / Range Scan eficiente
EXPLAIN ANALYZE
SELECT order_id, total_eur FROM orders
WHERE status = 'PAID'
  AND created_at >= '2026-01-01 00:00:00'
  AND created_at <  '2027-01-01 00:00:00';`,
        },
      ],
      advantages: [
        'Aceleração de leituras em ordens de grandeza e eliminação de ordenações em disco (`Using filesort`).',
      ],
      limitations: [
        'Cada índice adicional penaliza a velocidade de `INSERT`, `UPDATE` e `DELETE` e consome espaço em disco e RAM no Buffer Pool.',
      ],
      bestPractices: [
        'Nos índices compostos, colocar colunas de filtro de igualdade (`=`) antes de colunas de intervalo (`>`, `BETWEEN`).',
        'Evitar `LIKE "%termo%"` com wildcard inicial em colunas B-Tree normais (usar Full-Text Index ou PG Trigram `gin_trgm_ops`).',
      ],
      enterpriseUseCases: [
        'Tuning de bases de dados de e-commerce durante picos sazonais inspecionando `slow_query_log` e `EXPLAIN ANALYZE`.',
      ],
      relatedTechnologies: [
        { name: 'EXPLAIN ANALYZE', relationship: 'Ferramenta obrigatória para verificar custos estimados vs. linhas e tempos reais.' },
      ],
      summary: [
        'B+Trees suportam igualdade e intervalos; índices compostos obedecem à regra do prefixo à esquerda.',
        'Evitar funções sobre colunas indexadas no `WHERE` (manter sargability).',
      ],
    },
    {
      id: 'mod05-cap07',
      number: '07',
      title: 'Transações e Propriedades ACID',
      subtitle: 'Atomicity, Consistency, Isolation, Durability, Undo Log, Redo Log (WAL) e Doublewrite Buffer.',
      definition: [
        'Uma transação é uma unidade lógica de trabalho composta por uma ou mais operações sobre a base de dados que tem de executar como um todo indivisível. As propriedades ACID garantem fiabilidade transacional mesmo perante falhas concorrentes e cortes abruptos de energia.',
      ],
      theory: [
        'Atomicity (Atomicidade): "tudo ou nada" — se qualquer passo falhar, o SGBD reverte todas as alterações usando o Undo Log.',
        'Consistency (Consistência): uma transação válida leva a base de dados de um estado íntegro para outro estado íntegro respeitando todas as restrições (PK, FK, CHECK).',
        'Isolation (Isolamento): transações concorrentes não interferem entre si de forma visível fora do nível de isolamento configurado.',
        'Durability (Durabilidade): após `COMMIT` bem-sucedido, os dados permanecem persistidos mesmo em caso de queda imediata de energia, garantida pelo Write-Ahead Logging (Redo Log gravado sequencialmente em disco via `fsync()` antes de confirmar ao cliente).',
      ],
      technicalDetails: [
        {
          id: 'mod05-cap07-sub01',
          title: 'Como o SGBD Garante Atomicidade e Durabilidade Sem Lentidão',
          content: [
            'Escrever páginas de dados aleatórias de 16 KB diretamente na tabela no momento do `COMMIT` seria demasiado lento. O motor aplica alterações nas páginas em RAM (Buffer Pool), regista sequencialmente as alterações no Redo Log (WAL) e devolve sucesso ao cliente assim que o Redo Log é sincronizado em disco (`innodb_flush_log_at_trx_commit=1`). Um processo em segundo plano escreve posteriormente as páginas sujas (dirty pages) para os ficheiros principais (Checkpointing).',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo interno de execução transacional no motor InnoDB ilustrando Buffer Pool, Undo Log (rollback/MVCC) e Redo Log (durabilidade WAL).',
        ],
        diagramId: 'mysql-innodb-acid',
        components: [
          {
            name: 'Buffer Pool',
            role: 'Cache em RAM de páginas de dados e índices (tipicamente 70–80% da RAM do servidor).',
            details: 'Leituras e escritas ocorrem primeiro aqui.',
          },
          {
            name: 'Redo Log (WAL)',
            role: 'Log circular append-only que garante Durabilidade em crash recovery.',
            details: 'Permite transformar I/O aleatório em escrita sequencial rápida.',
          },
          {
            name: 'Undo Log',
            role: 'Armazena versões anteriores dos registos para `ROLLBACK` e leituras consistentes MVCC.',
            details: 'Purgado assincronamente quando nenhuma transação antiga precisa das versões antigas.',
          },
        ],
      },
      usageExamples: [
        'Transferência bancária: debitar conta A e creditar conta B dentro de `BEGIN ... COMMIT` garantindo atomicidade.',
      ],
      codeExamples: [
        {
          title: 'Transação Explícita com Savepoints e Tratamento Determinístico (SQL)',
          language: 'sql',
          explanation:
            'Demonstra controlo transacional explícito com `START TRANSACTION`, `SAVEPOINT` para reversão parcial e `COMMIT`.',
          code: `START TRANSACTION;

UPDATE accounts
SET balance_eur = balance_eur - 500.00
WHERE account_id = 101 AND balance_eur >= 500.00;

SAVEPOINT after_debit;

INSERT INTO ledger_entries (account_id, direction, amount_eur)
VALUES (101, 'DEBIT', 500.00);

UPDATE accounts
SET balance_eur = balance_eur + 500.00
WHERE account_id = 202;

INSERT INTO ledger_entries (account_id, direction, amount_eur)
VALUES (202, 'CREDIT', 500.00);

COMMIT;`,
        },
      ],
      advantages: [
        'Simplifica radicalmente a lógica aplicacional ao delegar atomicidade e recuperação pós-crash ao motor da BD.',
      ],
      limitations: [
        'Transações demasiado longas mantêm locks abertos e impedem a purga do Undo Log, degradando todo o servidor.',
      ],
      bestPractices: [
        'Manter transações curtas e nunca fazer chamadas HTTP a APIs externas dentro de uma transação SQL aberta.',
        'Em produção crítica, manter `innodb_flush_log_at_trx_commit=1` e `sync_binlog=1` para durabilidade ACID estrita.',
      ],
      enterpriseUseCases: [
        'Sistemas financeiros, reservas de inventário e qualquer registo onde estados parciais são inaceitáveis.',
      ],
      relatedTechnologies: [
        { name: 'InnoDB / PostgreSQL MVCC', relationship: 'Motores transacionais ACID de referência.' },
      ],
      summary: [
        'ACID assegura Atomicidade (Undo Log), Consistência (Restrições), Isolamento (MVCC/Locks) e Durabilidade (Redo Log/WAL).',
        'Transações devem ser breves e livres de chamadas externas bloqueantes.',
      ],
    },
    {
      id: 'mod05-cap08',
      number: '08',
      title: 'Controlo de Concorrência',
      subtitle: 'MVCC (Multi-Version Concurrency Control), Locks pessimistas vs. otimistas, Níveis de Isolamento e Deadlocks.',
      definition: [
        'O controlo de concorrência coordena a execução simultânea de centenas ou milhares de transações garantindo que leituras e escritas paralelas mantêm resultados consistentes sem corrupção de dados nem degradação excessiva por bloqueios.',
      ],
      theory: [
        'Nos motores modernos (InnoDB, PostgreSQL), o MVCC (Multi-Version Concurrency Control) evita que leituras bloqueiem escritas e que escritas bloqueiem leituras: cada transação vê um snapshot consistente dos dados correspondente ao seu instante de início (Transaction ID), reconstruindo versões anteriores através do Undo Log (InnoDB) ou múltiplas versões de tuplo (PostgreSQL).',
        'O padrão SQL define quatro Níveis de Isolamento para equilibrar rigor e concorrência: `READ UNCOMMITTED` (permite Dirty Reads), `READ COMMITTED` (evita Dirty Reads, permite Non-Repeatable Reads), `REPEATABLE READ` (snapshot consistente por transação; padrão do MySQL InnoDB, que previne também Phantom Reads usando Next-Key Locks) e `SERIALIZABLE` (equivalente a execução sequencial).',
      ],
      technicalDetails: [
        {
          id: 'mod05-cap08-sub01',
          title: 'Locking Pessimista vs. Otimista e Prevenção de Deadlocks',
          content: [
            'Locking Pessimista (`SELECT ... FOR UPDATE`) adquire locks exclusivos antecipadamente — ideal quando a probabilidade de conflito na mesma linha é alta. Locking Otimista adiciona uma coluna `version` (`UPDATE ... SET qty = qty - 1, version = version + 1 WHERE id = ? AND version = ?`) — ideal quando conflitos são raros e evita manter locks abertos.',
            'Um Deadlock ocorre quando a transação T1 detém lock em A e espera por B, enquanto T2 detém B e espera por A. O SGBD deteta o ciclo no grafo de espera e aborta uma das transações (vítima) para desbloquear a outra. A forma mais eficaz de prevenir deadlocks é aceder sempre às linhas/tabelas exatamente pela mesma ordem determinística.',
          ],
        },
      ],
      architecture: {
        description: [
          'Coexistência de Read Views (MVCC) sem locks para leituras `SELECT` normais e Row/Gap/Next-Key Locks para escritas `UPDATE`/`FOR UPDATE`.',
        ],
        components: [
          {
            name: 'MVCC Read View',
            role: 'Filtra visibilidade de versões de registos conforme IDs das transações ativas.',
            details: 'Leituras `SELECT` puras nunca bloqueiam escritores.',
          },
          {
            name: 'Deadlock Detector',
            role: 'Analisa o grafo wait-for e faz rollback automático da transação com menor custo de reversão.',
            details: 'A aplicação deve estar preparada para retentar transações abortadas por deadlock (código 1213 MySQL / 40P01 Postgres).',
          },
        ],
      },
      usageExamples: [
        'Dedução segura de stock em checkout usando `SELECT ... FOR UPDATE` ou controlo otimista por coluna `version`.',
      ],
      codeExamples: [
        {
          title: 'Controlo de Concorrência Pessimista vs. Otimista (SQL)',
          language: 'sql',
          explanation:
            'Compara reserva de inventário com lock pessimista exclusivo (`FOR UPDATE`) e atualização atómica otimista baseada em versão.',
          code: `-- Abordagem 1: Pessimista (adquire Row Lock exclusivo durante a transação)
START TRANSACTION;
SELECT stock_qty FROM inventory WHERE sku = 'SKU-900' FOR UPDATE;
UPDATE inventory SET stock_qty = stock_qty - 1
WHERE sku = 'SKU-900' AND stock_qty >= 1;
COMMIT;

-- Abordagem 2: Otimista (sem lock prévio; verifica versão e saldo atomicamente)
UPDATE inventory
SET stock_qty = stock_qty - 1,
    version = version + 1
WHERE sku = 'SKU-900'
  AND version = 42
  AND stock_qty >= 1;
-- Verificar affected_rows == 1 na aplicação; se 0, houve conflito concorrente -> retentar`,
        },
      ],
      comparisonTable: {
        title: 'Anomalias Prevenidas pelos Níveis de Isolamento SQL',
        headers: ['Nível de Isolamento', 'Dirty Read', 'Non-Repeatable Read', 'Phantom Read'],
        rows: [
          ['READ UNCOMMITTED', 'Possível', 'Possível', 'Possível'],
          ['READ COMMITTED', 'Prevenido', 'Possível', 'Possível'],
          ['REPEATABLE READ (InnoDB)', 'Prevenido', 'Prevenido', 'Prevenido (Next-Key Locks)'],
          ['SERIALIZABLE', 'Prevenido', 'Prevenido', 'Prevenido'],
        ],
      },
      advantages: [
        'MVCC permite escalabilidade massiva de leituras concorrentes com escritas transacionais.',
      ],
      limitations: [
        'Next-Key/Gap Locks em `REPEATABLE READ` (InnoDB) podem bloquear inserções em intervalos adjacentes se não houver índice seletivo.',
      ],
      bestPractices: [
        'Ordenar sempre as chaves atualizadas em lote (ex.: `ORDER BY account_id`) para evitar deadlocks cruzados.',
        'Implementar retry automático na camada aplicacional para erros transientes de Deadlock / Serialization Failure.',
      ],
      enterpriseUseCases: [
        'Sistemas de reservas de lugares, venda de bilhetes e movimentação de stocks sob alta concorrência.',
      ],
      relatedTechnologies: [
        { name: 'InnoDB Lock Monitor', relationship: 'Ferramenta de diagnóstico em `SHOW ENGINE INNODB STATUS` para analisar deadlocks.' },
      ],
      summary: [
        'MVCC permite que leituras e escritas não se bloqueiem mutuamente mantendo snapshots consistentes.',
        'Ordenar acesso a recursos previne deadlocks; retries aplicacionais lidam com exceções inevitáveis de concorrência.',
      ],
    },
    {
      id: 'mod05-cap09',
      number: '09',
      title: 'Gestão de Utilizadores e Permissões',
      subtitle: 'Princípio do menor privilégio, Roles (RBAC), `GRANT`/`REVOKE`, isolamento por host/TLS e auditoria.',
      definition: [
        'A gestão de acessos numa base de dados relacional assegura que aplicações, engenheiros e serviços analíticos autenticam-se com identidades separadas e dispõem estritamente dos privilégios mínimos necessários para executar as suas funções (Principle of Least Privilege).',
      ],
      theory: [
        'Em vez de atribuir permissões individuais a dezenas de utilizadores, o modelo RBAC (Role-Based Access Control) agrupa privilégios em papéis funcionais (ex.: `role_app_rw`, `role_analytics_ro`, `role_schema_migrator`) e atribui esses papéis aos utilizadores.',
        'Adicionalmente, as aplicações em produção nunca devem ligar-se com utilizadores administrativos (`root`/`postgres`) nem com privilégios DDL (`DROP`, `ALTER`), separando a conta que executa migrações de esquema (CI/CD) da conta runtime da aplicação (`SELECT`, `INSERT`, `UPDATE`, `DELETE`).',
      ],
      technicalDetails: [
        {
          id: 'mod05-cap09-sub01',
          title: 'Controlo Granular, Restrição de Origem e Encriptação TLS',
          content: [
            'No MySQL, as contas são identificadas pelo par `utilizador@host` (ex.: `orders_app@10.20.%` restringe ligações à sub-rede privada aplicacional) e podem exigir ligação cifrada com `REQUIRE SSL` / `REQUIRE X509`. Em esquemas multi-tenant ou sensíveis, vistas restritas ou Row-Level Security (PostgreSQL) isolam linhas por utilizador.',
          ],
        },
      ],
      architecture: {
        description: [
          'Separação de contas por função: Migrator (DDL em CI/CD), App Runtime (DML restrito), Read-Only Replica User (Analytics) e DBA Admin.',
        ],
        components: [
          {
            name: 'RBAC Roles',
            role: 'Agrupamento padronizado e auditável de privilégios por perfil.',
            details: 'Suportado nativamente no MySQL 8+ e PostgreSQL.',
          },
          {
            name: 'TLS & Network Restriction',
            role: 'Cifragem em trânsito e bloqueio de origem fora da VPC/sub-rede autorizada.',
            details: 'Previne interceção de credenciais e movimentos laterais.',
          },
        ],
      },
      usageExamples: [
        'Configuração de utilizador aplicacional sem permissão `DROP` e utilizador de BI restrito a um esquema de vistas anónimas.',
      ],
      codeExamples: [
        {
          title: 'Configuração RBAC com Princípio do Menor Privilégio no MySQL 8+',
          language: 'sql',
          explanation:
            'Cria uma Role de leitura/escrita DML apenas para a aplicação (sem DDL), atribui-a a uma conta restrita por sub-rede privada e exige TLS.',
          code: `-- Criar Role aplicacional apenas com privilégios DML necessários
CREATE ROLE IF NOT EXISTS 'role_orders_app_dml';
GRANT SELECT, INSERT, UPDATE, DELETE ON orders_db.* TO 'role_orders_app_dml';

-- Criar utilizador restrito à sub-rede privada da app e obrigando TLS
CREATE USER IF NOT EXISTS 'svc_orders_api'@'10.40.%'
  IDENTIFIED BY 'StrongRandomVaultManagedSecret!'
  REQUIRE SSL;

GRANT 'role_orders_app_dml' TO 'svc_orders_api'@'10.40.%';
SET DEFAULT ROLE 'role_orders_app_dml' FOR 'svc_orders_api'@'10.40.%';

-- Revogar caso necessário
-- REVOKE DELETE ON orders_db.audit_logs FROM 'role_orders_app_dml';`,
        },
      ],
      advantages: [
        'Contenção severa de danos em caso de vulnerabilidade SQL Injection ou comprometimento de credencial aplicacional.',
      ],
      limitations: [
        'Exige gestão disciplinada de rotação de credenciais (idealmente via HashiCorp Vault ou IAM Database Auth).',
      ],
      bestPractices: [
        'Nunca usar `GRANT ALL PRIVILEGES ON *.*` nem `@"%"` para contas aplicacionais.',
        'Separar o utilizador de migrações DDL (executado só no deploy) do utilizador runtime da API.',
      ],
      enterpriseUseCases: [
        'Auditorias ISO 27001, PCI-DSS e SOC 2 exigindo segregação rigorosa de deveres e acessos mínimos.',
      ],
      relatedTechnologies: [
        { name: 'HashiCorp Vault / AWS IAM Auth', relationship: 'Emissão dinâmica de credenciais efémeras de base de dados.' },
      ],
      summary: [
        'Aplicar o princípio do menor privilégio separando contas de migração DDL, runtime DML e leitura analítica.',
        'RBAC + restrição por sub-rede + TLS obrigatório reforçam a postura de segurança.',
      ],
    },
    {
      id: 'mod05-cap10',
      number: '10',
      title: 'Administração de Bases de Dados MySQL',
      subtitle: 'Arquitetura InnoDB, Buffer Pool, Binary Log (Binlog), Replicação Assíncrona/Semi-Síncrona, Backups e Tuning.',
      definition: [
        'A administração de servidores MySQL em produção envolve o dimensionamento do motor de armazenamento transacional InnoDB, a configuração de replicação para alta disponibilidade e leitura escalável, estratégias de backup lógico/físico com recuperação point-in-time (PITR) e diagnóstico contínuo de desempenho.',
      ],
      theory: [
        'O MySQL separa a camada de servidor SQL (parsing, otimização, gestão de ligações) dos Storage Engines plugáveis, sendo o InnoDB o motor padrão obrigatório para cargas ACID.',
        'O parâmetro mais impactante de desempenho no InnoDB é `innodb_buffer_pool_size` (tipicamente 70%–75% da RAM numa máquina dedicada), pois mantém páginas de dados e índices quentes em memória evitando I/O de disco.',
      ],
      technicalDetails: [
        {
          id: 'mod05-cap10-sub01',
          title: 'Binary Log (Binlog), GTIDs e Estratégia de Replicação',
          content: [
            'Diferente do Redo Log (interno do InnoDB), o Binary Log (`binlog`) regista todas as alterações confirmadas a nível lógico/evento (`binlog_format=ROW` é o padrão seguro). Ele serve dois propósitos críticos: Replicação para Read Replicas e Point-in-Time Recovery (PITR) após restauro de um backup completo.',
            'Ativar `gtid_mode=ON` (Global Transaction Identifiers) atribui um ID global único a cada transação, simplificando drasticamente failover automático (Orchestrator/MHA/InnoDB Cluster) sem depender de coordenadas frágeis de ficheiro+posição.',
          ],
        },
        {
          id: 'mod05-cap10-sub02',
          title: 'Backups Físicos vs. Lógicos',
          content: [
            'Para bases pequenas (< 50 GB), `mysqldump --single-transaction --routines --triggers` realiza um snapshot consistente lógico em SQL sem bloquear leituras/escritas InnoDB. Para bases grandes (centenas de GB a TB), usa-se backup físico quente não-bloqueante como Percona XtraBackup (que copia ficheiros `.ibd` diretamente + aplica o Redo Log acumulado durante a cópia), permitindo restauro muito mais rápido.',
          ],
        },
      ],
      architecture: {
        description: [
          'Topologia MySQL Primário + Read Replicas utilizando replicação baseada em GTID e Binary Log `ROW`.',
        ],
        components: [
          {
            name: 'InnoDB Engine & Buffer Pool',
            role: 'Executa transações ACID, MVCC e cache de páginas de 16 KB.',
            details: 'Monitorizar `Innodb_buffer_pool_reads` vs `Innodb_buffer_pool_read_requests` (hit ratio > 99%).',
          },
          {
            name: 'Binary Log & Replication Threads',
            role: 'Transmite eventos do Primário para o Relay Log das Réplicas via I/O e SQL Threads.',
            details: 'Suporta paralelismo multi-threaded nas réplicas (`replica_parallel_workers`).',
          },
        ],
      },
      usageExamples: [
        'Configuração de servidor MySQL 8.0 de produção otimizado para durabilidade ACID e replicação segura.',
      ],
      codeExamples: [
        {
          title: 'Configuração Base de Produção MySQL 8.0 (my.cnf)',
          language: 'ini',
          explanation:
            'Parâmetros essenciais de `my.cnf` dimensionando Buffer Pool, durabilidade ACID estrita, GTID para replicação resiliente e registo de queries lentas.',
          code: `[mysqld]
# Memória e InnoDB
innodb_buffer_pool_size = 24G
innodb_buffer_pool_instances = 8
innodb_redo_log_capacity = 4G
innodb_flush_log_at_trx_commit = 1
innodb_flush_method = O_DIRECT

# Replicação, GTID e Durabilidade Binlog
server_id = 101
log_bin = /var/lib/mysql/mysql-bin
binlog_format = ROW
sync_binlog = 1
gtid_mode = ON
enforce_gtid_consistency = ON
binlog_expire_logs_seconds = 604800

# Observabilidade de Slow Queries
slow_query_log = ON
long_query_time = 0.5
log_queries_not_using_indexes = OFF`,
        },
      ],
      advantages: [
        'Ecossistema maduro, previsível e amplamente suportado com excelentes ferramentas de replicação e backup físico.',
      ],
      limitations: [
        'Alterações DDL grandes (`ALTER TABLE`) podem bloquear replicação ou causar lag se não forem executadas com `ALGORITHM=INPLACE` ou ferramentas online (`gh-ost`, `pt-online-schema-change`).',
      ],
      bestPractices: [
        'Testar periodicamente o restauro dos backups num ambiente isolado (um backup não testado não é um backup).',
        'Utilizar ferramentas de online schema change (`gh-ost` / MySQL `INSTANT`) em tabelas com dezenas de milhões de linhas.',
      ],
      enterpriseUseCases: [
        'Clusters MySQL HA gerindo plataformas web de alto tráfego com separação de escritas (Primário) e leituras analíticas leves (Read Replicas).',
      ],
      relatedTechnologies: [
        { name: 'Percona XtraBackup / gh-ost / ProxySQL', relationship: 'Ferramentas complementares para backup físico, migrações sem downtime e routing read/write.' },
      ],
      summary: [
        'InnoDB Buffer Pool é a peça central de performance no MySQL; dimensionar para ~70% da RAM.',
        'GTID + `binlog_format=ROW` + `sync_binlog=1` garantem replicação fiável e PITR.',
      ],
    },
    {
      id: 'mod05-cap11',
      number: '11',
      title: 'PostgreSQL Avançado: MVCC, VACUUM, Índices GIN/BRIN e Particionamento',
      subtitle: 'Arquitetura interna de tuplos (xmin/xmax), prevenção de bloat e Transaction ID Wraparound, índices especializados e particionamento declarativo.',
      definition: [
        'O PostgreSQL é um SGBD objeto-relacional ACID avançado cuja arquitetura assenta num modelo MVCC append-only em heap pages: atualizações (`UPDATE`) e eliminações (`DELETE`) não apagam nem sobrescrevem fisicamente a linha imediatamente, marcando versões antigas (dead tuples) que exigem recolha assíncrona via `AUTOVACUUM`.',
      ],
      theory: [
        'Enquanto o InnoDB (MySQL) atualiza a página in-place e guarda versões antigas num Undo Log separado, o PostgreSQL cria uma nova versão do tuplo na própria tabela heap com metadados `xmin` (transação criadora) e `xmax` (transação eliminadora). Leituras concorrentes nunca bloqueiam escritas, mas gera-se espaço morto (bloat) se o `AUTOVACUUM` não acompanhar o ritmo de escrita.',
        'Outro mecanismo crítico exclusivo do PostgreSQL é o Transaction ID (XID) de 32 bits: se tuplos antigos não forem congelados (`FREEZE`) pelo VACUUM antes de consumirem ~2 mil milhões de transações, o PostgreSQL força uma paragem de segurança para prevenir corrupção de visibilidade (XID Wraparound).',
      ],
      technicalDetails: [
        {
          id: 'mod05-cap11-sub01',
          title: 'Índices Especializados além de B-Tree: GIN, GiST e BRIN',
          content: [
            'GIN (Generalized Inverted Index): indexa valores compostos como colunas `JSONB`, arrays e Full-Text Search (`tsvector`), acelerando consultas `@>` em ordens de grandeza.',
            'BRIN (Block Range Index): armazena apenas valores mínimo e máximo por bloco contíguo de páginas (ex.: 128 páginas). Ocupa menos de 1% do tamanho de uma B-Tree e é ideal para tabelas de logs/IoT de bilhões de linhas naturalmente ordenadas por timestamp.',
          ],
        },
        {
          id: 'mod05-cap11-sub02',
          title: 'Particionamento Declarativo (`RANGE`, `LIST`, `HASH`)',
          content: [
            'Divide logicamente uma tabela gigante em sub-tabelas físicas (partições mensais ou por tenant), permitindo Partition Pruning no planeador de queries e retenção instantânea via `DROP TABLE` / `DETACH PARTITION` sem gerar dead tuples nem sobrecarregar o `VACUUM`.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo de vida de uma página heap PostgreSQL: Shared Buffers -> WAL (Write-Ahead Log) -> Autovacuum Worker limpando dead tuples e atualizando Visibility Map.',
        ],
        components: [
          {
            name: 'Shared Buffers & WAL Writer',
            role: 'Cache partilhado de páginas de 8 KB e gravação sequencial WAL para durabilidade ACID e replicação.',
            details: 'Dimensionado tipicamente para ~25% da RAM (contando também com OS Page Cache).',
          },
          {
            name: 'Autovacuum Launcher & Workers',
            role: 'Remove dead tuples, atualiza estatísticas (`ANALYZE`) e congela XIDs antigos (`vacuum_freeze_min_age`).',
            details: 'Tabelas com milhões de updates diários exigem tuning per-table de `autovacuum_vacuum_scale_factor`.',
          },
        ],
      },
      usageExamples: [
        'Criação de tabela particionada por mês com índice GIN em JSONB e índice BRIN temporal, além de monitorização de bloat/dead tuples.',
      ],
      codeExamples: [
        {
          title: 'Particionamento Declarativo, Índices BRIN/GIN e Diagnóstico VACUUM (PostgreSQL)',
          language: 'sql',
          explanation:
            'Cria tabela de eventos particionada por mês com índices especializados e consulta o estado de `n_dead_tup` para prevenir bloat.',
          code: `CREATE TABLE audit_events (
    event_id   BIGINT GENERATED ALWAYS AS IDENTITY,
    created_at TIMESTAMPTZ NOT NULL,
    tenant_id  INT NOT NULL,
    payload    JSONB NOT NULL
) PARTITION BY RANGE (created_at);

CREATE TABLE audit_events_2026_11 PARTITION OF audit_events
    FOR VALUES FROM ('2026-11-01 00:00:00+00') TO ('2026-12-01 00:00:00+00');

-- Índice BRIN ultraleve para intervalo temporal + GIN para filtros dentro do JSONB
CREATE INDEX idx_audit_created_brin ON audit_events USING BRIN (created_at);
CREATE INDEX idx_audit_payload_gin  ON audit_events USING GIN (payload jsonb_path_ops);

-- Auditar tabelas com maior acumulação de tuplos mortos e último autovacuum
SELECT relname, n_live_tup, n_dead_tup, last_autovacuum, last_autoanalyze
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC
LIMIT 10;`,
        },
      ],
      advantages: [
        'Riqueza incomparável de tipos e índices (`JSONB`, `GIN`, `BRIN`, `PostGIS`), conformidade SQL estrita e extensibilidade.',
      ],
      limitations: [
        'Modelo de processos por ligação (1 conexão = 1 processo SO) exige connection pooler externo (PgBouncer) acima de algumas centenas de ligações concorrentes.',
      ],
      bestPractices: [
        'Usar `PgBouncer` em modo `transaction` pooling diante de microsserviços ou lambdas serverless.',
        'Monitorizar continuamente `age(datfrozenxid)` e `n_dead_tup` nas tabelas de maior churn.',
      ],
      enterpriseUseCases: [
        'Sistemas financeiros, geoespaciais e catálogos de metadados críticos utilizando PostgreSQL + Patroni HA.',
      ],
      relatedTechnologies: [
        { name: 'PgBouncer / Patroni / pgBackRest', relationship: 'Trio padrão em produção para pooling, failover HA e backups PITR.' },
      ],
      summary: [
        'MVCC no PostgreSQL exige `AUTOVACUUM` bem calibrado para evitar table bloat e XID Wraparound.',
        'GIN acelera `JSONB` e texto; BRIN indexa séries temporais gigantes com pegada mínima; particionamento simplifica retenção.',
      ],
    },
  ],
};
