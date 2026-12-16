import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuides05_08: Record<string, ModuleSetupGuide> = {
  'bases-dados-relacionais': {
    title: 'Administração PostgreSQL 17, MySQL 8 e PgBouncer',
    summary:
      'Instalação, configuração segura (ACID, SCRAM-SHA-256, pooling transacional) e testes práticos de plano de execução (`EXPLAIN ANALYZE`) e concorrência.',
    overviewExplanation:
      'Este laboratório guia-o na instalação de uma base de dados relacional profissional (PostgreSQL) com proxy de conexões (PgBouncer), aplicação de regras básicas de segurança e comprovação real da diferença de velocidade entre uma leitura sequencial e um índice composto (`Index Only Scan`).',
    applications: ['PostgreSQL 17', 'MySQL 8.0/8.4', 'PgBouncer'],
    environmentNotes:
      'Compatível com Ubuntu/Debian LTS ou containers oficiais com volumes persistentes. Os exemplos locais abaixo correm com Docker ou diretamente com `sqlite3`/Python.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'PostgreSQL + PgBouncer',
        title: 'Instalar Servidor PostgreSQL e Proxy de Conexões PgBouncer',
        whatIsIt:
          'Instala o motor de base de dados PostgreSQL, o cliente de linha de comandos `psql` e o PgBouncer, que funciona como um porteiro eficiente capaz de reutilizar milhares de ligações aplicacionais num número reduzido de conexões reais à base de dados.',
        description:
          'Instalar os pacotes oficiais PostgreSQL e PgBouncer para gestão eficiente de conexões concorrentes.',
        prerequisites: ['Sistema Ubuntu/Debian ou WSL2 com permissões `sudo`'],
        code: {
          title: 'Instalação em Ubuntu/Debian (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

sudo apt-get update
sudo apt-get install -y postgresql postgresql-client pgbouncer

# Confirmar que o serviço arrancou corretamente
sudo systemctl enable --now postgresql
pg_isready -h 127.0.0.1 -p 5432`,
          explanation:
            'Instala servidor, utilitários `psql`/`pg_isready` e pooler PgBouncer.',
        },
        howToRun: [
          'Execute os comandos no terminal Linux/WSL2.',
          'Confirme o estado do serviço com `pg_isready -h 127.0.0.1 -p 5432`.',
        ],
        expectedOutput: `127.0.0.1:5432 - accepting connections`,
        verificationCriteria: [
          '`pg_isready -h 127.0.0.1 -p 5432` devolve `accepting connections`.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'PostgreSQL + PgBouncer',
        title: 'Aplicar Tuning de Memória, SCRAM-SHA-256 e Criar Role Aplicacional',
        whatIsIt:
          'Configura encriptação moderna de palavras-passe (`scram-sha-256`), define um limite máximo de 5 minutos para transações que fiquem penduradas por bugs de código (`idle_in_transaction_session_timeout`) e cria um utilizador dedicado para a aplicação sem privilégios de administrador.',
        description:
          'Configurar autenticação moderna `scram-sha-256`, timeout defensivo de transações ociosas e utilizador aplicacional dedicado.',
        code: {
          title: 'Hardening PostgreSQL via ALTER SYSTEM (SQL)',
          language: 'sql',
          code: `-- Em psql como superuser: garantir encriptação moderna de passwords e proteção contra transações presas
ALTER SYSTEM SET password_encryption = 'scram-sha-256';
ALTER SYSTEM SET idle_in_transaction_session_timeout = '5min';
ALTER SYSTEM SET shared_buffers = '256MB';
SELECT pg_reload_conf();

-- Criar role aplicacional sem privilégios de superuser
CREATE ROLE app_user WITH LOGIN PASSWORD 'TrocarPasswordSegura!';
CREATE DATABASE app_prod OWNER app_user;`,
          explanation:
            'Ajusta parâmetros via `ALTER SYSTEM` (gravados em `postgresql.auto.conf`) sem editar manualmente o ficheiro principal.',
        },
        howToRun: [
          'Entre na consola PostgreSQL como superutilizador: `sudo -u postgres psql`.',
          'Cole e execute os comandos SQL acima.',
          'Verifique as definições ativas executando `SHOW password_encryption;` e `SHOW idle_in_transaction_session_timeout;`.',
        ],
        expectedOutput: `ALTER SYSTEM
ALTER SYSTEM
ALTER SYSTEM
 pg_reload_conf 
----------------
 t
CREATE ROLE
CREATE DATABASE`,
        verificationCriteria: [
          '`SHOW password_encryption;` retorna `scram-sha-256`.',
          '`SHOW idle_in_transaction_session_timeout;` retorna `5min`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'psql + EXPLAIN ANALYZE',
        title: 'Testar Índice B-Tree, Plano de Execução e Covering Index',
        whatIsIt:
          'Gera 100.000 encomendas fictícias numa tabela, cria um índice composto com coluna incluída (`INCLUDE (total_eur)`) e executa `EXPLAIN (ANALYZE, BUFFERS)` para comprovar que o PostgreSQL responde à query lendo apenas o índice sem tocar na tabela principal.',
        description:
          'Criar tabela de teste com 100.000 linhas, adicionar índice composto e confirmar uso de `Index Only Scan`.',
        code: {
          title: 'Teste de Performance de Índices com EXPLAIN (ANALYZE, BUFFERS) (SQL)',
          language: 'sql',
          code: `CREATE TABLE perf_orders (
  order_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id INT NOT NULL,
  status VARCHAR(16) NOT NULL,
  total_eur NUMERIC(10,2) NOT NULL
);

INSERT INTO perf_orders (customer_id, status, total_eur)
SELECT (g % 5000) + 1, CASE WHEN g % 10 = 0 THEN 'PAID' ELSE 'NEW' END, (g % 300) + 10.50
FROM generate_series(1, 100000) AS g;

CREATE INDEX idx_perf_orders_cust_status ON perf_orders (customer_id, status) INCLUDE (total_eur);
VACUUM ANALYZE perf_orders;

EXPLAIN (ANALYZE, BUFFERS)
SELECT customer_id, SUM(total_eur)
FROM perf_orders
WHERE customer_id = 42 AND status = 'PAID'
GROUP BY customer_id;`,
          explanation:
            'Verifica na prática o efeito do `INCLUDE` (Covering Index) eliminando Heap Fetches no plano real de execução.',
        },
        howToRun: [
          'Ligue-se à base de teste: `sudo -u postgres psql -d app_prod`.',
          'Cole os comandos SQL acima e observe o plano retornado no final.',
        ],
        expectedOutput: `GroupAggregate  (cost=0.42..4.48 rows=1 width=36) (actual time=0.031..0.032 rows=1 loops=1)
  Group Key: customer_id
  Buffers: shared hit=3
  ->  Index Only Scan using idx_perf_orders_cust_status on perf_orders  (actual time=0.021..0.023 rows=2 loops=1)
        Index Cond: ((customer_id = 42) AND (status = 'PAID'))
        Heap Fetches: 0
Execution Time: 0.068 ms`,
        verificationCriteria: [
          'O plano de execução mostra `Index Only Scan using idx_perf_orders_cust_status` e `Heap Fetches: 0`.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'rdbms-local-btree-sqlite',
        title: 'Medir o Impacto Real de um Índice B-Tree em Python + SQLite (Sem Servidor)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Insere 100.000 linhas numa base SQLite em ficheiro local, mede o tempo de uma pesquisa antes e depois de criar um índice (`CREATE INDEX`) e imprime o `EXPLAIN QUERY PLAN` mostrando a passagem de `SCAN` para `SEARCH USING INDEX`.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'teste_indice_local.py — Comparação Seq Scan vs Index Search',
          language: 'python',
          code: `import sqlite3
import time

conn = sqlite3.connect(":memory:")
cur = conn.cursor()
cur.execute("CREATE TABLE clientes (id INTEGER PRIMARY KEY, email TEXT, cidade TEXT)")

# Inserir 100.000 registos sintéticos
rows = [(i, f"user{i}@empresa.pt", "Lisboa" if i % 2 == 0 else "Porto") for i in range(100_000)]
cur.executemany("INSERT INTO clientes VALUES (?, ?, ?)", rows)
conn.commit()

def medir(titulo: str):
    plan = cur.execute("EXPLAIN QUERY PLAN SELECT * FROM clientes WHERE email = 'user98765@empresa.pt'").fetchall()
    t0 = time.perf_counter()
    for _ in range(50):
        cur.execute("SELECT * FROM clientes WHERE email = 'user98765@empresa.pt'").fetchone()
    ms = (time.perf_counter() - t0) * 1000
    print(f"{titulo} -> 50 queries em {ms:.2f} ms | Plano: {plan[0][3]}")

medir("SEM ÍNDICE")
cur.execute("CREATE INDEX idx_clientes_email ON clientes(email)")
medir("COM ÍNDICE")`,
          explanation:
            'Demonstra em segundos o ganho de ordem de grandeza entre leitura total da tabela e busca logarítmica B-Tree.',
        },
        howToRun: [
          'Guarde como `teste_indice_local.py`.',
          'Execute `python3 teste_indice_local.py`.',
        ],
        expectedOutput: `SEM ÍNDICE -> 50 queries em 184.30 ms | Plano: SCAN clientes
COM ÍNDICE -> 50 queries em 0.28 ms | Plano: SEARCH clientes USING INDEX idx_clientes_email (email=?)`,
      },
      {
        id: 'rdbms-local-acid-rollback',
        title: 'Testar Atomicidade ACID (COMMIT vs ROLLBACK) num Transfer Bancário Local',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Simula uma transferência bancária entre duas contas onde uma regra (`CHECK (saldo >= 0)`) falha a meio do processo, provando que o `ROLLBACK` desfaz o débito inicial e preserva a consistência total dos saldos.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'acid_transfer_local.py — Garantia de Atomicidade em Transação',
          language: 'python',
          code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE contas (nome TEXT PRIMARY KEY, saldo REAL CHECK (saldo >= 0))")
conn.execute("INSERT INTO contas VALUES ('Ana', 100.0), ('Bruno', 50.0)")
conn.commit()

def transferir(origem: str, destino: str, valor: float):
    try:
        conn.execute("BEGIN")
        conn.execute("UPDATE contas SET saldo = saldo + ? WHERE nome = ?", (valor, destino))
        # Se a origem ficar negativa, o CHECK constraint lança IntegrityError!
        conn.execute("UPDATE contas SET saldo = saldo - ? WHERE nome = ?", (valor, origem))
        conn.commit()
        print(f"Transferência de {valor} EUR concluída (COMMIT).")
    except sqlite3.IntegrityError as err:
        conn.rollback()
        print(f"Falha ({err}) -> ROLLBACK executado! Saldos intactos.")

print("Inicial:", conn.execute("SELECT * FROM contas").fetchall())
transferir("Ana", "Bruno", 30.0)
print("Após 30 EUR:", conn.execute("SELECT * FROM contas").fetchall())
transferir("Ana", "Bruno", 500.0)  # Deve falhar e reverter tudo!
print("Após tentativa 500 EUR:", conn.execute("SELECT * FROM contas").fetchall())`,
          explanation:
            'Exemplifica atomicidade (*tudo ou nada*): o saldo de Bruno nunca sobe se o débito em Ana violar a integridade.',
        },
        howToRun: [
          'Guarde como `acid_transfer_local.py`.',
          'Corra `python3 acid_transfer_local.py`.',
        ],
        expectedOutput: `Inicial: [('Ana', 100.0), ('Bruno', 50.0)]
Transferência de 30.0 EUR concluída (COMMIT).
Após 30 EUR: [('Ana', 70.0), ('Bruno', 80.0)]
Falha (CHECK constraint failed: saldo >= 0) -> ROLLBACK executado! Saldos intactos.
Após tentativa 500 EUR: [('Ana', 70.0), ('Bruno', 80.0)]`,
      },
    ],
  },

  'data-warehousing': {
    title: 'Laboratório OLAP Colunar com ClickHouse e DuckDB',
    summary:
      'Instalação de ClickHouse e DuckDB para modelar Star Schemas, testar tabelas SCD Tipo 2 e medir velocidades de leitura colunar sobre milhões de linhas.',
    overviewExplanation:
      'Este guia permite testar motores analíticos colunares no seu próprio computador. Ao contrário de bases transacionais que guardam linha a linha, motores colunares como ClickHouse e DuckDB comprimem e leem colunas inteiras em paralelo, permitindo somar 5 milhões de vendas em milissegundos.',
    applications: ['ClickHouse Server/Client', 'DuckDB CLI'],
    environmentNotes:
      'Executa facilmente em qualquer máquina Linux/macOS/Docker com 2 GB de RAM livres. Os exemplos locais usam apenas Python 3 ou DuckDB.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'ClickHouse + DuckDB',
        title: 'Instalar ClickHouse via Docker e DuckDB CLI Nativo',
        whatIsIt:
          'Sobe um servidor ClickHouse descartável num contentor Docker (expondo a API HTTP na porta 8123) e instala o binário leve do DuckDB para consultas locais rápidas.',
        description:
          'Subir uma instância ClickHouse Server local e instalar o binário único do DuckDB para exploração instantânea de ficheiros Parquet.',
        prerequisites: ['Docker ativo (`docker ps`)', '`curl` instalado'],
        code: {
          title: 'Instalação ClickHouse Container e DuckDB CLI (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Subir ClickHouse Server com porta HTTP 8123 e nativa 9000
docker run -d --name clickhouse-dw \\
  -p 8123:8123 -p 9000:9000 \\
  -e CLICKHOUSE_DB=dw_gold \\
  -e CLICKHOUSE_USER=analyst -e CLICKHOUSE_PASSWORD=dw_pass \\
  clickhouse/clickhouse-server:24.10

# Instalar DuckDB CLI standalone (ou via pip install duckdb)
curl -fsSL https://install.duckdb.org | sh`,
          explanation:
            'Combina motor OLAP servidor (ClickHouse) com motor in-process portátil (DuckDB).',
        },
        howToRun: [
          'Execute o comando `docker run` acima no terminal.',
          'Aguarde 5 segundos e confirme que o ClickHouse está saudável com `curl -fsS "http://localhost:8123/ping"`.',
          'Valide o DuckDB com `duckdb --version` (ou adicione `~/.duckdb/cli/latest` ao `PATH`).',
        ],
        expectedOutput: `Ok.
v1.1.3`,
        verificationCriteria: [
          '`curl -fsS "http://localhost:8123/ping"` devolve `Ok.`.',
          '`duckdb --version` exibe a versão instalada.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'ClickHouse DW',
        title: 'Configurar Tabela Colunar `MergeTree` e Ordenação por Chave Analítica',
        whatIsIt:
          'Cria uma tabela de factos colunar particionada por mês (`toYYYYMM`) com compressão ZSTD e ordenada por `(store_id, category, sale_date)`, que funciona como índice esparso para acelerar filtros analíticos.',
        description:
          'Criar tabela de factos particionada por mês com `ORDER BY` otimizado para filtragem e compressão ZSTD.',
        code: {
          title: 'DDL Analítico ClickHouse com Compressão ZSTD e Particionamento (SQL)',
          language: 'sql',
          code: `CREATE TABLE dw_gold.fact_sales_col (
  sale_date Date,
  store_id UInt32,
  category LowCardinality(String),
  amount_eur Decimal(12, 2) CODEC(ZSTD(3)),
  units UInt16
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(sale_date)
ORDER BY (store_id, category, sale_date);`,
          explanation:
            'Uso de `LowCardinality(String)` e chave primária esparsa reduz drasticamente o I/O nas agregações.',
        },
        howToRun: [
          'Execute o DDL no contentor ClickHouse com: `docker exec -i clickhouse-dw clickhouse-client -u analyst --password dw_pass -q "<SQL>"`.',
          'Confirme a criação da tabela com `docker exec clickhouse-dw clickhouse-client -u analyst --password dw_pass -q "SHOW CREATE TABLE dw_gold.fact_sales_col"`.',
        ],
        expectedOutput: `CREATE TABLE dw_gold.fact_sales_col
(
    \`sale_date\` Date,
    \`store_id\` UInt32,
    \`category\` LowCardinality(String),
    \`amount_eur\` Decimal(12, 2) CODEC(ZSTD(3)),
    \`units\` UInt16
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(sale_date)
ORDER BY (store_id, category, sale_date)`,
        verificationCriteria: [
          '`SHOW CREATE TABLE dw_gold.fact_sales_col` confirma motor `MergeTree` e partição mensal.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'ClickHouse Client',
        title: 'Inserir 5 Milhões de Linhas Sintéticas e Medir Latência OLAP',
        whatIsIt:
          'Usa o gerador interno `numbers(5000000)` para povoar 5 milhões de linhas em poucos segundos e calcula a receita total por categoria em tempo real.',
        description:
          'Povoar 5 milhões de registos sintéticos e auditar o tempo de agregação colunar.',
        code: {
          title: 'Benchmark de Inserção e Query Analítica no ClickHouse (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

docker exec -i clickhouse-dw clickhouse-client -u analyst --password dw_pass -n -q "
  INSERT INTO dw_gold.fact_sales_col
  SELECT addDays(toDate('2026-01-01'), number % 365),
         (number % 120) + 1,
         arrayElement(['Eletronica','Casa','Moda','Desporto'], (number % 4) + 1),
         toDecimal64((number % 250) + 9.99, 2),
         (number % 5) + 1
  FROM numbers(5000000);

  SELECT category, count() AS linhas, sum(amount_eur) AS receita_total
  FROM dw_gold.fact_sales_col
  GROUP BY category
  ORDER BY receita_total DESC;
"`,
          explanation:
            'Permite comprovar na prática o desempenho sub-segundo de motores colunares sobre milhões de linhas.',
        },
        howToRun: [
          'Execute o script acima no terminal (a flag `-n` permite múltiplas queries no mesmo comando).',
          'No final, se quiser apagar o contentor de teste, corra `docker rm -f clickhouse-dw`.',
        ],
        expectedOutput: `Desporto	1250000	168112500.00
Moda	1250000	167800000.00
Casa	1250000	167487500.00
Eletronica	1250000	167175000.00`,
        verificationCriteria: [
          'A query agregada sobre 5 milhões de linhas devolve 4 categorias com 1.250.000 linhas cada em menos de 1 segundo.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'dw-local-scd2-sql',
        title: 'Modelar e Consultar SCD Tipo 2 (Histórico Temporal) em SQLite/Python',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Exemplifica como um Data Warehouse preserva o histórico de alterações de um cliente (ex.: mudança de cidade de Porto para Lisboa) usando colunas `valid_from`, `valid_to` e `is_current`, permitindo saber exatamente onde o cliente morava numa data passada.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'scd_tipo2_local.py — Histórico de Dimensões Temporal',
          language: 'python',
          code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.executescript("""
CREATE TABLE dim_cliente_scd2 (
    sk_cliente INTEGER PRIMARY KEY,
    cliente_id INT,
    cidade TEXT,
    valid_from DATE,
    valid_to DATE,
    is_current INT
);
INSERT INTO dim_cliente_scd2 VALUES
  (1, 100, 'Porto',  '2025-01-01', '2026-05-31', 0),
  (2, 100, 'Lisboa', '2026-06-01', '9999-12-31', 1);
""")

for data_consulta in ["2026-03-15", "2026-10-20"]:
    row = conn.execute("""
        SELECT sk_cliente, cidade FROM dim_cliente_scd2
        WHERE cliente_id = 100 AND ? BETWEEN valid_from AND valid_to
    """, (data_consulta,)).fetchone()
    print(f"Em {data_consulta} -> Surrogate Key={row[0]}, Cidade={row[1]}")`,
          explanation:
            'Prova como consultas Point-in-Time preservam a exatidão histórica de faturas antigas.',
        },
        howToRun: [
          'Guarde como `scd_tipo2_local.py`.',
          'Execute `python3 scd_tipo2_local.py`.',
        ],
        expectedOutput: `Em 2026-03-15 -> Surrogate Key=1, Cidade=Porto
Em 2026-10-20 -> Surrogate Key=2, Cidade=Lisboa`,
      },
      {
        id: 'dw-local-star-schema',
        title: 'Star Schema Mínimo com Tabela de Factos + Dimensões em SQL Local',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Cria um modelo dimensional em estrela simples (1 tabela de factos `fact_vendas` ligada a `dim_produto` e `dim_tempo`) e calcula o volume de vendas por trimestre em segundos.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'star_schema_local.py — Consulta Analítica em Estrela',
          language: 'python',
          code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.executescript("""
CREATE TABLE dim_produto (id INT PRIMARY KEY, nome TEXT, categoria TEXT);
CREATE TABLE dim_tempo (id INT PRIMARY KEY, data TEXT, trimestre TEXT);
CREATE TABLE fact_vendas (id INT PRIMARY KEY, prod_id INT, tempo_id INT, valor REAL);

INSERT INTO dim_produto VALUES (1, 'Cloud VM', 'Infra'), (2, 'BI Seat', 'Analytics');
INSERT INTO dim_tempo VALUES (1, '2026-02-10', 'Q1'), (2, '2026-07-15', 'Q3');
INSERT INTO fact_vendas VALUES (1, 1, 1, 500.0), (2, 1, 2, 750.0), (3, 2, 2, 300.0);
""")

rows = conn.execute("""
    SELECT t.trimestre, p.categoria, SUM(f.valor) AS receita
    FROM fact_vendas f
    JOIN dim_produto p ON f.prod_id = p.id
    JOIN dim_tempo t ON f.tempo_id = t.id
    GROUP BY t.trimestre, p.categoria
    ORDER BY t.trimestre, receita DESC
""").fetchall()

for r in rows:
    print(f"Trimestre {r[0]} | Categoria: {r[1]:10s} | Receita: {r[2]:.2f} EUR")`,
          explanation:
            'Mostra a simplicidade de leitura e agregação de um Star Schema com chaves substitutas numéricas.',
        },
        howToRun: [
          'Guarde como `star_schema_local.py`.',
          'Corra `python3 star_schema_local.py`.',
        ],
        expectedOutput: `Trimestre Q1 | Categoria: Infra      | Receita: 500.00 EUR
Trimestre Q3 | Categoria: Infra      | Receita: 750.00 EUR
Trimestre Q3 | Categoria: Analytics  | Receita: 300.00 EUR`,
      },
    ],
  },

  'business-intelligence': {
    title: 'Stack de Observabilidade & Dashboards (Prometheus + Grafana)',
    summary:
      'Provisionamento completo com Dashboards-as-Code no Grafana, recolha de métricas no Prometheus e validação de expressões PromQL.',
    overviewExplanation:
      'Este laboratório mostra como funciona a monitorização moderna por código: o Prometheus recolhe métricas numéricas de aplicações a cada 15 segundos e o Grafana liga-se automaticamente ao Prometheus através de ficheiros YAML (sem cliques manuais) para apresentar dashboards e alertas.',
    applications: ['Prometheus', 'Grafana OSS', 'Promtool'],
    environmentNotes:
      'Executa via Docker Compose utilizando portas padrão `9090` (Prometheus) e `3000` (Grafana). Os exemplos simples locais usam apenas Python 3.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Prometheus + Grafana',
        title: 'Subir Prometheus e Grafana com Provisionamento Declarativo',
        whatIsIt:
          'Arranca o servidor Prometheus e o Grafana OSS ligados na mesma rede Docker, montando os ficheiros de configuração locais como volumes só de leitura.',
        description:
          'Criar stack Compose montando configurações de scrape do Prometheus e ficheiros de provisionamento automático de datasources no Grafana.',
        prerequisites: ['Docker Compose v2', 'Portas `9090` e `3000` disponíveis'],
        code: {
          title: 'compose-observability.yaml — Prometheus + Grafana',
          language: 'yaml',
          code: `services:
  prometheus:
    image: prom/prometheus:v3.0.1
    container_name: prometheus
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
    ports: ["9090:9090"]

  grafana:
    image: grafana/grafana-oss:11.4.0
    container_name: grafana
    depends_on: [prometheus]
    environment:
      GF_SECURITY_ADMIN_USER: admin
      GF_SECURITY_ADMIN_PASSWORD: admin_password
    volumes:
      - ./grafana-datasources.yaml:/etc/grafana/provisioning/datasources/ds.yaml:ro
    ports: ["3000:3000"]`,
          explanation:
            'Evita configuração manual via UI ao provisionar ligações automaticamente no arranque.',
        },
        howToRun: [
          'Crie uma pasta `mkdir lab-obs && cd lab-obs` e guarde este YAML como `compose-observability.yaml`.',
          'Crie os dois ficheiros `prometheus.yml` e `grafana-datasources.yaml` mostrados no passo Configurar.',
          'Suba a stack com `docker compose -f compose-observability.yaml up -d`.',
        ],
        expectedOutput: `[+] Running 3/3
 ✔ Network lab-obs_default  Created
 ✔ Container prometheus     Started
 ✔ Container grafana        Started`,
        verificationCriteria: [
          'Interface Prometheus acessível em `http://localhost:9090` e Grafana em `http://localhost:3000` (`admin` / `admin_password`).',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Prometheus + Grafana Provisioning',
        title: 'Definir `prometheus.yml` e Datasource Grafana YAML',
        whatIsIt:
          'Diz ao Prometheus de quantos em quantos segundos recolher métricas (`scrape_interval: 15s`) e diz ao Grafana para registar o Prometheus como fonte de dados por omissão logo ao arrancar.',
        description:
          'Configurar o scrape self-monitoring do Prometheus e ligar automaticamente o datasource no Grafana.',
        code: {
          title: 'prometheus.yml e grafana-datasources.yaml',
          language: 'yaml',
          code: `# --- Guardar em prometheus.yml ---
global:
  scrape_interval: 15s
scrape_configs:
  - job_name: 'prometheus'
    static_configs:
      - targets: ['localhost:9090']

# --- Guardar em grafana-datasources.yaml ---
apiVersion: 1
datasources:
  - name: Prometheus-Prod
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true`,
          explanation:
            'Garante reprodutibilidade GitOps de fontes de dados e intervalos de recolha.',
        },
        howToRun: [
          'Crie os dois ficheiros separados (`prometheus.yml` e `grafana-datasources.yaml`) na pasta `lab-obs`.',
          'Se editou depois de subir, reinicie com `docker compose -f compose-observability.yaml restart`.',
          'No Grafana (`http://localhost:3000`), abra Connections → Data sources e confirme `Prometheus-Prod`.',
        ],
        expectedOutput: `Data source is working. Successfully queried the Prometheus API.`,
        verificationCriteria: [
          'No Grafana -> Connections -> Data sources, `Prometheus-Prod` aparece marcado como `default`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Promtool + API Prometheus',
        title: 'Validar Sintaxe de Regras e Testar Consultas PromQL via API',
        whatIsIt:
          'Usa a ferramenta oficial `promtool` para verificar que o ficheiro de configuração não tem erros antes de ir para produção e consulta a métrica `up` via API HTTP para confirmar que os alvos estão online (`"1"`).',
        description:
          'Confirmar alvos saudáveis (`up == 1`) e validar sintaxe das expressões antes de criar alertas.',
        code: {
          title: 'Testes CLI de Configuração e Consulta PromQL (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# 1. Validar sintaxe do ficheiro prometheus.yml dentro do contentor
docker exec prometheus promtool check config /etc/prometheus/prometheus.yml

# 2. Consultar targets ativos via API HTTP
curl -fsS 'http://localhost:9090/api/v1/query?query=up'`,
          explanation:
            'Usa `promtool` para detetar erros de YAML antes de recarregar e consulta a API HTTP v1.',
        },
        howToRun: [
          'Execute os dois comandos acima no terminal.',
          'No JSON devolvido pelo `curl`, procure `"value":[...,"1"]` confirmando que o alvo está ativo.',
        ],
        expectedOutput: `Checking /etc/prometheus/prometheus.yml
  SUCCESS: /etc/prometheus/prometheus.yml is valid prometheus config file syntax

{"status":"success","data":{"resultType":"vector","result":[{"metric":{"__name__":"up","instance":"localhost:9090","job":"prometheus"},"value":[1765800000,"1"]}]}}`,
        verificationCriteria: [
          '`promtool check config` imprime `SUCCESS`.',
          'A resposta da API devolve `"status":"success"` com valor `"1"`.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'bi-local-metrics-endpoint',
        title: 'Expor um Endpoint `/metrics` Estilo Prometheus em Python Puro',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Cria um mini-servidor web local (sem dependências externas) que expõe contadores de pedidos HTTP no formato textual oficial do Prometheus (`# HELP`, `# TYPE`, `http_requests_total`), permitindo testar exatamente o que o Prometheus lê.',
        requirements: 'Apenas Python 3 padrão e `curl` (ou browser).',
        code: {
          title: 'mini_exporter.py — Servidor Local de Métricas Prometheus',
          language: 'python',
          code: `from http.server import BaseHTTPRequestHandler, HTTPServer
import time

START = time.time()
REQUESTS = 0

class MetricsHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        global REQUESTS
        REQUESTS += 1
        uptime = round(time.time() - START, 2)
        body = (
            "# HELP app_requests_total Total de pedidos recebidos\\n"
            "# TYPE app_requests_total counter\\n"
            f'app_requests_total{{endpoint="{self.path}"}} {REQUESTS}\\n'
            "# HELP app_uptime_seconds Tempo ativo em segundos\\n"
            "# TYPE app_uptime_seconds gauge\\n"
            f"app_uptime_seconds {uptime}\\n"
        ).encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; version=0.0.4")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format, *args):
        pass  # silenciar logs verbosos

print("Exporter ativo em http://127.0.0.1:9108/metrics (Ctrl+C para sair)")
HTTPServer(("127.0.0.1", 9108), MetricsHandler).serve_forever()`,
          explanation:
            'Mostra como qualquer serviço expõe métricas numéricas simples que o Prometheus consegue recolher por HTTP GET.',
        },
        howToRun: [
          'Guarde como `mini_exporter.py` e execute `python3 mini_exporter.py`.',
          'Noutro terminal (ou browser), execute duas vezes `curl http://127.0.0.1:9108/metrics`.',
          'Prima `Ctrl+C` no primeiro terminal para parar o servidor.',
        ],
        expectedOutput: `# HELP app_requests_total Total de pedidos recebidos
# TYPE app_requests_total counter
app_requests_total{endpoint="/metrics"} 2
# HELP app_uptime_seconds Tempo ativo em segundos
# TYPE app_uptime_seconds gauge
app_uptime_seconds 4.82`,
      },
      {
        id: 'bi-local-slo-budget',
        title: 'Calculadora Local de SLO & Error Budget (99,9% Disponibilidade)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Calcula automaticamente, a partir de logs simples de pedidos 200 vs 500, qual foi a disponibilidade real (SLI), se cumpriu o objetivo (SLO 99,9%) e quanto do orçamento de erros (*Error Budget*) já foi consumido.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'slo_calculator.py — Avaliação Rápida de Error Budget',
          language: 'python',
          code: `total_requests = 100_000
failed_requests = 45
slo_target = 0.999  # 99.9%

sli = (total_requests - failed_requests) / total_requests
error_budget_total = total_requests * (1 - slo_target)
budget_consumido_pct = (failed_requests / error_budget_total) * 100

print(f"SLI Atual:        {sli * 100:.3f}% (Objetivo: {slo_target * 100:.2f}%)")
print(f"Erros Permitidos: {int(error_budget_total)} | Erros Reais: {failed_requests}")
print(f"Budget Consumido: {budget_consumido_pct:.1f}%")
print("Estado:", "OK - Pode lançar novas features" if budget_consumido_pct < 100 else "CONGELAR DEPLOY")`,
          explanation:
            'Traduz o conceito de SRE *Error Budget* num cálculo objetivo fácil de adaptar a relatórios semanais.',
        },
        howToRun: [
          'Guarde como `slo_calculator.py`.',
          'Execute `python3 slo_calculator.py` (experimente mudar `failed_requests` para `120` e volte a correr).',
        ],
        expectedOutput: `SLI Atual:        99.955% (Objetivo: 99.90%)
Erros Permitidos: 100 | Erros Reais: 45
Budget Consumido: 45.0%
Estado: OK - Pode lançar novas features`,
      },
    ],
  },

  'linux-infraestrutura': {
    title: 'Ferramentas de Administração, Storage LVM e Segurança Linux',
    summary:
      'Instalação do kit essencial de diagnóstico (`sysstat`, `lsof`, `tcpdump`, `nftables`), configuração declarativa de serviços `systemd` e testes de performance e rede.',
    overviewExplanation:
      'Este laboratório prepara um servidor Linux com as ferramentas indispensáveis de diagnóstico e segurança: monitorização histórica (`sysstat`), análise de sockets (`ss`), firewall moderna (`nftables`) e criação de um serviço `systemd` isolado com limites de memória e privilégios mínimos.',
    applications: ['systemd', 'LVM2', 'nftables', 'sysstat / iostat / ss'],
    environmentNotes:
      'Aplicável a qualquer distribuição Linux empresarial (RHEL/Rocky/AlmaLinux 9+ ou Debian/Ubuntu 22.04/24.04). Os exemplos simples abaixo funcionam em qualquer terminal Linux/macOS sem `sudo`.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Kit Operacional Linux',
        title: 'Instalar Utilitários de Diagnóstico, LVM2 e Firewall `nftables`',
        whatIsIt:
          'Instala os utilitários clássicos de resposta a incidentes em Linux (para medir latência de disco, listar portas abertas, capturar pacotes e gerir volumes LVM) e ativa a recolha histórica de métricas do `sysstat` e sincronização horária (`chrony`).',
        description:
          'Garantir presença das ferramentas padrão de resposta a incidentes (`sysstat`, `lsof`, `tcpdump`, `chrony`) e gestão de volumes.',
        prerequisites: ['Distribuição Debian/Ubuntu ou WSL2 com acesso `sudo`'],
        code: {
          title: 'Instalação Pacotes Base de Infraestrutura (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Debian / Ubuntu
sudo apt-get update
sudo apt-get install -y sysstat lsof tcpdump iproute2 nftables lvm2 chrony

# Ativar recolha histórica do sysstat (sar) e sincronização de relógio
sudo sed -i 's/ENABLED="false"/ENABLED="true"/' /etc/default/sysstat || true
sudo systemctl enable --now sysstat chrony nftables
systemctl is-active sysstat chrony nftables`,
          explanation:
            'Prepara o servidor com telemetria local de CPU/I/O histórica (`sar`), inspeção de sockets e NTP preciso.',
        },
        howToRun: [
          'Execute os comandos num terminal Linux com privilégios `sudo`.',
          'Verifique que os três serviços retornam `active`.',
        ],
        expectedOutput: `active
active
active`,
        verificationCriteria: [
          '`systemctl is-active sysstat chrony nftables` devolve `active` para os três serviços.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'systemd + sysctl',
        title: 'Criar Serviço Systemd Hardened com Limites de Memória',
        whatIsIt:
          'Cria um ficheiro `.service` do `systemd` seguindo o princípio do menor privilégio: o processo corre com o utilizador sem direitos `nobody`, não pode aceder a pastas pessoais (`ProtectHome=yes`), não pode ganhar privilégios root (`NoNewPrivileges=yes`) e tem teto de RAM de 256 MB.',
        description:
          'Criar um unit file isolado com restrições de privilégios (`NoNewPrivileges`, `ProtectSystem=strict`) e validar a sua sintaxe.',
        code: {
          title: '/etc/systemd/system/worker-health.service — Unit Hardened (INI)',
          language: 'ini',
          code: `[Unit]
Description=Worker de Telemetria Interna
After=network-online.target

[Service]
Type=simple
User=nobody
ExecStart=/usr/bin/python3 -m http.server 9199 --bind 127.0.0.1
Restart=on-failure
RestartSec=5s
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
MemoryMax=256M

[Install]
WantedBy=multi-user.target`,
          explanation:
            'Demonstra aplicação prática de limites `cgroups` (`MemoryMax`) e sandboxing nativo do systemd.',
        },
        howToRun: [
          'Grave o conteúdo acima em `/etc/systemd/system/worker-health.service` usando `sudo tee`.',
          'Valide a sintaxe do ficheiro antes de arrancar: `sudo systemd-analyze verify /etc/systemd/system/worker-health.service`.',
          'Recarregue o systemd e arranque o serviço: `sudo systemctl daemon-reload && sudo systemctl enable --now worker-health.service`.',
        ],
        expectedOutput: `(sem saída de erro significa sintaxe 100% válida)`,
        verificationCriteria: [
          '`sudo systemd-analyze verify /etc/systemd/system/worker-health.service` termina com exit code `0`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Diagnóstico 60s & Rede',
        title: 'Executar Auditoria de Segurança do Serviço, I/O e Sockets',
        whatIsIt:
          'Mede o nível de exposição de segurança atribuído pelo próprio `systemd`, verifica o desvio do relógio NTP, observa a latência média de escrita em disco (`iostat`) e confirma que a porta `9199` escuta apenas em `127.0.0.1` (loopback local).',
        description:
          'Testar o funcionamento real da sincronização NTP, I/O de disco e estado de escuta da porta do novo serviço systemd.',
        code: {
          title: 'Verificação Completa de Saúde do Servidor Linux (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

systemd-analyze security worker-health.service | tail -n 3
chronyc tracking | grep -E "System time|Leap status"
iostat -xz 1 2 | tail -n 8
ss -tulnp | grep 9199`,
          explanation:
            'Valida sincronismo horário, latência real de disco (`await` no `iostat`), estado de escuta da porta e postura de segurança da unidade.',
        },
        howToRun: [
          'Execute os comandos de verificação acima no terminal.',
          'Confirme na última linha que `127.0.0.1:9199` está em estado `LISTEN`.',
        ],
        expectedOutput: `→ Overall exposure level for worker-health.service: 2.1 SAFE 😀
System time     : 0.000142 seconds fast of NTP time
Leap status     : Normal
tcp   LISTEN 0      5      127.0.0.1:9199      0.0.0.0:*    users:(("python3",pid=4128,fd=3))`,
        verificationCriteria: [
          'Porta `127.0.0.1:9199` listada em `LISTEN` no `ss -tulnp`.',
          'Pontuação `systemd-analyze security` indica nível `SAFE` ou `OK`.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'linux-local-triage-60s',
        title: 'Checklist de Triagem Rápida de Servidor em 1 Comando (Sem `sudo`)',
        difficulty: 'Iniciante',
        estimatedTime: '~1 min',
        whatIsIt:
          'Um conjunto de comandos seguros só de leitura que qualquer técnico executa nos primeiros 60 segundos ao investigar um servidor Linux lento: carga de CPU, memória disponível, espaço em disco e os 5 processos que mais consomem RAM.',
        requirements: 'Qualquer terminal Linux ou WSL2 (não precisa de permissões root).',
        code: {
          title: 'triagem_60s.sh — Diagnóstico Rápido Não-Destrutivo',
          language: 'bash',
          code: `echo "=== 1. LOAD AVERAGE ===" && uptime
echo "=== 2. MEMÓRIA ===" && free -h
echo "=== 3. DISCO ===" && df -h /
echo "=== 4. TOP 5 PROCESSOS POR MEMÓRIA ==="
ps -eo pid,comm,%cpu,%mem --sort=-%mem | head -n 6`,
          explanation:
            'Identifica rapidamente se um problema de lentidão vem de saturação de CPU (`load`), falta de memória (`free -h`) ou disco cheio (`df -h`).',
        },
        howToRun: [
          'Copie e cole os comandos acima diretamente no terminal (ou guarde em `triagem_60s.sh` e corra `bash triagem_60s.sh`).',
        ],
        expectedOutput: `=== 1. LOAD AVERAGE ===
 10:22:14 up 3 days,  4:15,  1 user,  load average: 0.24, 0.31, 0.28
=== 2. MEMÓRIA ===
               total        used        free      shared  buff/cache   available
Mem:            15Gi       3.2Gi       8.1Gi       120Mi       4.1Gi        11Gi
=== 3. DISCO ===
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1       100G   28G   72G  28% /
=== 4. TOP 5 PROCESSOS POR MEMÓRIA ===
    PID COMMAND         %CPU %MEM
   1420 node             1.2  2.4
    912 python3          0.4  1.1`,
      },
      {
        id: 'linux-local-sigterm',
        title: 'Testar Graceful Shutdown (`SIGTERM` vs `SIGKILL`) Localmente',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Demonstra a diferença prática entre pedir a um processo para fechar com segurança (`kill -TERM`, permitindo gravar ficheiros e fechar conexões) e matá-lo abruptamente (`kill -9`).',
        requirements: 'Python 3 e terminal Linux/macOS/WSL2.',
        code: {
          title: 'graceful_worker.py — Captura Segura do Sinal SIGTERM',
          language: 'python',
          code: `import os
import signal
import sys
import time

def ao_receber_sigterm(signum, frame):
    print("\\n[SIGTERM recebido] A fechar ligações e gravar estado com segurança...")
    sys.exit(0)

signal.signal(signal.SIGTERM, ao_receber_sigterm)
print(f"Worker ativo com PID={os.getpid()}. Noutro terminal execute: kill -TERM {os.getpid()}")

while True:
    time.sleep(1)`,
          explanation:
            'Explica na prática como serviços em produção e Kubernetes Pods evitam corrupção de dados durante reinícios.',
        },
        howToRun: [
          'Guarde como `graceful_worker.py` e execute `python3 graceful_worker.py`.',
          'Copie o PID impresso no ecrã e, noutro terminal, execute `kill -TERM <PID>`.',
          'Veja o worker imprimir a mensagem de encerramento limpo antes de terminar.',
        ],
        expectedOutput: `Worker ativo com PID=18432. Noutro terminal execute: kill -TERM 18432

[SIGTERM recebido] A fechar ligações e gravar estado com segurança...`,
      },
    ],
  },
};
