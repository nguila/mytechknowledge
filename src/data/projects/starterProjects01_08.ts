import { ModuleProject } from '../../types/knowledge';

export const starterProjects01_08: Record<string, ModuleProject[]> = {
  'arquiteturas-dados': [
    {
      id: 'm01-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeiro Teste: Mini-Pipeline Bronze -> Silver num Único Script Python',
      estimatedTime: '20 min',
      problemStatement:
        'Testar na prática a separação entre dados brutos (Bronze) e dados limpos (Silver) num único ficheiro Python sem instalar bases de dados nem Docker.',
      architectureFlow: [
        'Criar uma lista simulando registos JSON brutos com um pedido nulo e um duplicado.',
        'Filtrar registos inválidos e remover duplicados mantendo apenas o último evento válido.',
        'Guardar dois ficheiros separados (`bronze.json` e `silver.json`) para observar a diferença.',
      ],
      techStack: ['Python 3 (Stdlib)', 'JSON'],
      deliverables: [
        'Script `mini_medallion.py` executável diretamente no terminal.',
        'Dois ficheiros gerados (`bronze.json` e `silver.json`) com contagens impressas.',
      ],
      starterBlueprint: {
        title: 'mini_medallion.py — Primeiro Pipeline Bronze -> Silver',
        language: 'python',
        code: `import json

raw_events = [
    {"id": "O1", "cliente": "Ana", "total": 50.0},
    {"id": "O2", "cliente": None, "total": -10.0},
    {"id": "O1", "cliente": "Ana", "total": 55.0},
]

with open("bronze.json", "w") as f:
    json.dump(raw_events, f, indent=2)

silver = {r["id"]: r for r in raw_events if r["cliente"] and r["total"] > 0}
with open("silver.json", "w") as f:
    json.dump(list(silver.values()), f, indent=2)

print(f"Bronze: {len(raw_events)} registos | Silver limpo: {len(silver)} registo(s)")`,
        explanation:
          'Demonstra em 15 linhas o conceito central de imutabilidade Bronze e limpeza/deduplicação na camada Silver.',
      },
      bonusChallenge:
        'Gravar os registos rejeitados num terceiro ficheiro `quarentena.json` com a razão da rejeição.',
    },
    {
      id: 'm01-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Camada Gold em SQLite Local (Zero Configuração)',
      estimatedTime: '30 min',
      problemStatement:
        'Aprender a produzir métricas de negócio agregadas (camada Gold) sobre uma base SQLite criada instantaneamente em Python.',
      architectureFlow: [
        'Criar tabela `silver_vendas` em SQLite em memória ou ficheiro local.',
        'Inserir 5 vendas de exemplo de duas lojas diferentes.',
        'Criar vista `gold_receita_loja` calculando total vendido e ticket médio.',
      ],
      techStack: ['Python 3', 'SQLite', 'SQL'],
      deliverables: [
        'Script Python criando tabela Silver e vista agregada Gold.',
        'Tabela resumida impressa no terminal com o total por loja.',
      ],
      starterBlueprint: {
        title: 'mini_gold_sqlite.py — Agregação Gold Instantânea',
        language: 'python',
        code: `import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE silver_vendas (id INTEGER, loja TEXT, valor REAL);
INSERT INTO silver_vendas VALUES (1,'Lisboa',25.0),(2,'Porto',40.0),(3,'Lisboa',35.0);
CREATE VIEW gold_resumo AS
SELECT loja, COUNT(*) AS pedidos, ROUND(SUM(valor), 2) AS total_eur FROM silver_vendas GROUP BY loja;
""")
for row in con.execute("SELECT * FROM gold_resumo ORDER BY total_eur DESC"):
    print(row)`,
        explanation:
          'Permite testar a separação entre registos transacionais Silver e vistas analíticas Gold em segundos.',
      },
      bonusChallenge:
        'Exportar o resultado da vista `gold_resumo` para um ficheiro CSV abrível no Excel.',
    },
  ],

  'engenharia-dados': [
    {
      id: 'm02-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeiro Teste ETL: Limpar um CSV Desorganizado com Python Puro',
      estimatedTime: '20 min',
      problemStatement:
        'Converter um pequeno CSV com espaços extra, emails em maiúsculas e preços com vírgula decimal num ficheiro limpo pronto a carregar.',
      architectureFlow: [
        'Ler linhas de um CSV de teste usando o módulo nativo `csv`.',
        'Aplicar `.strip().lower()` nos emails e substituir `,` por `.` nos valores monetários.',
        'Escrever um novo ficheiro `clientes_limpos.csv` sem linhas vazias.',
      ],
      techStack: ['Python 3 (csv)', 'CLI'],
      deliverables: [
        'Script `limpar_csv.py` sem dependências externas.',
        'Ficheiro `clientes_limpos.csv` padronizado.',
      ],
      starterBlueprint: {
        title: 'limpar_csv.py — Padronização Simples de Registos',
        language: 'python',
        code: `import csv, io

raw_csv = """nome,email,saldo
  Joao Silva , JOAO@Empresa.PT , 120,50
Maria Costa,maria@empresa.pt,85,00"""

rows = list(csv.DictReader(io.StringIO(raw_csv)))
clean = [
    {"nome": r["nome"].strip(), "email": r["email"].strip().lower(), "saldo": float(r["saldo"].replace(",", "."))}
    for r in rows
]
print("Registos limpos:", clean)`,
        explanation:
          'Primeiro contacto prático com extração, transformação e padronização de tipos num pipeline ETL.',
      },
      bonusChallenge:
        'Ignorar automaticamente linhas cujo email não contenha `@` e contar quantas foram descartadas.',
    },
    {
      id: 'm02-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Verificador de Nulos e Duplicados (Data Quality Smoke Test)',
      estimatedTime: '25 min',
      problemStatement:
        'Criar um pequeno script de qualidade de dados que inspeciona qualquer lista de dicionários antes de inserir numa base de dados.',
      architectureFlow: [
        'Definir colunas obrigatórias (`id`, `data`, `valor`).',
        'Contar quantos registos têm valores nulos ou IDs repetidos.',
        'Devolver sucesso apenas se a taxa de erro for zero.',
      ],
      techStack: ['Python 3 (Stdlib)'],
      deliverables: [
        'Função reutilizável `check_quality(rows)` com relatório claro.',
      ],
      starterBlueprint: {
        title: 'check_quality.py — Gate Básico de Qualidade de Dados',
        language: 'python',
        code: `rows = [{"id": 1, "valor": 10}, {"id": 1, "valor": 20}, {"id": 2, "valor": None}]
ids = [r["id"] for r in rows]
dups = len(ids) - len(set(ids))
nulls = sum(1 for r in rows if r["valor"] is None)
print(f"Total: {len(rows)} | Duplicados: {dups} | Nulos: {nulls}")
assert dups == 0 and nulls == 0, "Qualidade reprovada!"`,
        explanation:
          'Ensina o conceito de Quality Gate automatizado (fail-fast) em pipelines de dados.',
      },
      bonusChallenge:
        'Aceitar o caminho de um ficheiro `.csv` por argumento de linha de comandos (`sys.argv[1]`).',
    },
  ],

  'apache-kafka': [
    {
      id: 'm03-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeiro Teste Pub/Sub: Simulador Local de Tópico Particionado & Offsets',
      estimatedTime: '20 min',
      problemStatement:
        'Entender na prática como o Kafka distribui eventos por partições usando a chave da mensagem e lê por offset sem precisar de subir um broker Java.',
      architectureFlow: [
        'Modelar um tópico com 3 partições em memória (`{0: [], 1: [], 2: []}`).',
        'Publicar 6 eventos com chaves (`user-A`, `user-B`) usando hash determinístico para garantir ordem por chave.',
        'Ler mensagens a partir de um offset inicial mantendo posição do consumidor.',
      ],
      techStack: ['Python 3 (Stdlib)'],
      deliverables: [
        'Script `simulador_kafka.py` mostrando que eventos da mesma chave vão sempre para a mesma partição.',
      ],
      starterBlueprint: {
        title: 'simulador_kafka.py — Particionamento e Offsets em 15 Linhas',
        language: 'python',
        code: `import zlib

partitions = {0: [], 1: [], 2: []}
events = [("user-1", "login"), ("user-2", "view"), ("user-1", "buy"), ("user-3", "login")]

for key, action in events:
    p = zlib.crc32(key.encode()) % 3
    offset = len(partitions[p])
    partitions[p].append({"offset": offset, "key": key, "action": action})

for p, msgs in partitions.items():
    print(f"Particao {p}:", msgs)`,
        explanation:
          'Mostra visualmente como `hash(key) % N` preserva a ordenação exata de eventos por utilizador.',
      },
      bonusChallenge:
        'Simular um segundo Consumer Group que relê todas as mensagens desde `offset = 0`.',
    },
    {
      id: 'm03-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Consumidor Tolerante a Falhas com Dead-Letter Queue (DLQ)',
      estimatedTime: '30 min',
      problemStatement:
        'Garantir que uma única mensagem JSON corrompida nunca bloqueia um consumidor de eventos em streaming, enviando-a para uma fila de erros (DLQ).',
      architectureFlow: [
        'Processar uma sequência de payloads JSON onde um deles é texto inválido.',
        'Validar parsing com `try/except json.JSONDecodeError`.',
        'Encaminhar mensagens válidas para processamento e as inválidas para `dlq_topic`.',
      ],
      techStack: ['Python 3 (json)'],
      deliverables: [
        'Script demonstrando 0 crashes perante mensagens malformadas.',
        'Lista separada com os eventos enviados para a DLQ e motivo da falha.',
      ],
      starterBlueprint: {
        title: 'mini_dlq_consumer.py — Padrão Dead-Letter Queue',
        language: 'python',
        code: `import json

raw_stream = ['{"pedido": 101, "valor": 30}', 'PAYLOAD_CORROMPIDO', '{"pedido": 102, "valor": 45}']
ok, dlq = [], []

for msg in raw_stream:
    try:
        ok.append(json.loads(msg))
    except json.JSONDecodeError as err:
        dlq.append({"raw": msg, "erro": str(err)})

print("Processados OK:", len(ok), "| Enviados para DLQ:", len(dlq))`,
        explanation:
          'Evita o temido "poison pill message" que trava consumidores Kafka em produção.',
      },
      bonusChallenge:
        'Adicionar verificação de esquema exigindo que `valor` seja positivo antes de aceitar.',
    },
  ],

  'apache-spark': [
    {
      id: 'm04-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeiro Job PySpark Local: Criar DataFrame, Filtrar & Agrupar',
      estimatedTime: '25 min',
      problemStatement:
        'Executar o primeiro script Apache Spark em modo `local[*]` no próprio computador em 20 linhas, sem Hadoop nem cluster remoto.',
      architectureFlow: [
        'Inicializar uma `SparkSession` local em Python.',
        'Criar um DataFrame de exemplo com vendas por país.',
        'Aplicar `.filter()` e `.groupBy().sum()` exibindo o plano de execução e resultado.',
      ],
      techStack: ['Python 3', 'PySpark Local (`pip install pyspark`)'],
      deliverables: [
        'Script `hello_spark.py` funcional localmente.',
        'Tabela agregada impressa no terminal via `.show()`.',
      ],
      starterBlueprint: {
        title: 'hello_spark.py — Primeira Sessão PySpark Local',
        language: 'python',
        code: `from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("PrimeiroTeste").master("local[*]").getOrCreate()
dados = [("PT", 120.0), ("ES", 80.0), ("PT", 45.0), ("FR", 200.0)]
df = spark.createDataFrame(dados, ["pais", "valor"])

resumo = df.filter(F.col("valor") > 50).groupBy("pais").agg(F.sum("valor").alias("total"))
resumo.show()
spark.stop()`,
        explanation:
          'Ensina a inicializar o Spark localmente, transformar DataFrames de forma declarativa e fechar a sessão.',
      },
      bonusChallenge:
        'Imprimir `resumo.explain()` para observar como o Catalyst Optimizer planeou o filtro antes do agrupamento.',
    },
    {
      id: 'm04-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Conversor CSV -> Parquet Particionado em PySpark',
      estimatedTime: '30 min',
      problemStatement:
        'Comprovar a redução de tamanho e ganho de velocidade ao converter ficheiros CSV simples para formato colunar Parquet particionado.',
      architectureFlow: [
        'Gerar um pequeno DataFrame com coluna `ano` e `categoria`.',
        'Gravar em disco usando `.write.partitionBy("ano").parquet("out_parquet")`.',
        'Ler novamente filtrando por um ano específico e inspecionar as pastas criadas.',
      ],
      techStack: ['PySpark', 'Parquet'],
      deliverables: [
        'Diretório `out_parquet/ano=2026/` gerado e legível por Spark/DuckDB.',
      ],
      starterBlueprint: {
        title: 'csv_to_parquet.py — Gravação Colunar Particionada',
        language: 'python',
        code: `from pyspark.sql import SparkSession

spark = SparkSession.builder.master("local[*]").getOrCreate()
df = spark.createDataFrame([(2025, "Cloud", 100), (2026, "AI", 250)], ["ano", "area", "receita"])
df.write.mode("overwrite").partitionBy("ano").parquet("out_parquet")
spark.read.parquet("out_parquet").where("ano = 2026").show()
spark.stop()`,
        explanation:
          'Demonstra *Partition Pruning* e armazenamento colunar em poucas linhas.',
      },
      bonusChallenge:
        'Comparar no sistema de ficheiros o tamanho ocupado em CSV vs. Parquet comprimido com Snappy.',
    },
  ],

  'bases-dados-relacionais': [
    {
      id: 'm05-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeiro Teste ACID: Transferência Segura com BEGIN, CHECK & ROLLBACK',
      estimatedTime: '20 min',
      problemStatement:
        'Observar na prática como uma transação SQL garante atomicidade impedindo que uma conta fique com saldo negativo durante uma transferência falhada.',
      architectureFlow: [
        'Criar tabela `contas` com restrição `CHECK (saldo >= 0)`.',
        'Executar uma transferência válida dentro de `BEGIN ... COMMIT`.',
        'Tentar transferir mais dinheiro do que o disponível e validar o `ROLLBACK` automático.',
      ],
      techStack: ['SQLite / PostgreSQL', 'SQL'],
      deliverables: [
        'Ficheiro `teste_acid.sql` comprovando que o saldo total do banco permanece constante.',
      ],
      starterBlueprint: {
        title: 'teste_acid.sql — Atomicidade na Prática',
        language: 'sql',
        code: `CREATE TABLE contas (id INT PRIMARY KEY, titular TEXT, saldo REAL CHECK (saldo >= 0));
INSERT INTO contas VALUES (1, 'Alice', 100.0), (2, 'Bruno', 50.0);

BEGIN TRANSACTION;
UPDATE contas SET saldo = saldo - 30 WHERE id = 1;
UPDATE contas SET saldo = saldo + 30 WHERE id = 2;
COMMIT;

SELECT * FROM contas;`,
        explanation:
          'Torna concreto o conceito teórico de Atomicidade e Consistência em bases relacionais.',
      },
      bonusChallenge:
        'Executar o mesmo cenário em Python `sqlite3` capturando `sqlite3.IntegrityError` para testar um `ROLLBACK` explícito.',
    },
    {
      id: 'm05-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Teste de Índices: Medir `SCAN` vs. `SEARCH USING INDEX` em 10.000 Linhas',
      estimatedTime: '25 min',
      problemStatement:
        'Visualizar instantaneamente como um índice B-Tree altera o plano de execução (`EXPLAIN QUERY PLAN`) evitando varrer a tabela inteira.',
      architectureFlow: [
        'Popular uma tabela `utilizadores` com 10.000 linhas em SQLite via Python.',
        'Executar `EXPLAIN QUERY PLAN` procurando por `email` ANTES do índice (`SCAN`).',
        'Criar `CREATE INDEX idx_email ON utilizadores(email)` e repetir o `EXPLAIN` (`SEARCH`).',
      ],
      techStack: ['Python 3', 'SQLite', 'EXPLAIN QUERY PLAN'],
      deliverables: [
        'Script mostrando lado a lado o plano de execução antes e depois do índice.',
      ],
      starterBlueprint: {
        title: 'demo_btree_index.py — Impacto de um Índice B-Tree',
        language: 'python',
        code: `import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT)")
con.executemany("INSERT INTO users (email) VALUES (?)", [(f"u{i}@mail.pt",) for i in range(10000)])

print("Sem indice:", con.execute("EXPLAIN QUERY PLAN SELECT * FROM users WHERE email='u9000@mail.pt'").fetchall())
con.execute("CREATE INDEX idx_users_email ON users(email)")
print("Com indice:", con.execute("EXPLAIN QUERY PLAN SELECT * FROM users WHERE email='u9000@mail.pt'").fetchall())`,
        explanation:
          'Comprova imediatamente a diferença entre Full Table Scan (O(N)) e B-Tree Lookup (O(log N)).',
      },
      bonusChallenge:
        'Medir com `time.perf_counter()` o ganho de tempo real ao executar 500 lookups seguidos.',
    },
  ],

  'data-warehousing': [
    {
      id: 'm06-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeiro Esquema Estrela: 2 Dimensões + 1 Tabela de Factos em SQL',
      estimatedTime: '25 min',
      problemStatement:
        'Construir o primeiro Star Schema mínimo (1 tabela de factos e 2 dimensões) e responder a uma pergunta analítica por categoria de produto.',
      architectureFlow: [
        'Criar `dim_produto` e `dim_tempo` com chaves substitutas (*surrogate keys*).',
        'Criar `fact_vendas` ligando apenas os IDs das dimensões e as métricas (`qtd`, `valor`).',
        'Executar uma consulta `JOIN` + `GROUP BY` para obter vendas por categoria e mês.',
      ],
      techStack: ['SQLite / DuckDB', 'Modelagem Dimensional'],
      deliverables: [
        'Script SQL autocontido criando e consultando o mini Data Warehouse.',
      ],
      starterBlueprint: {
        title: 'mini_star_schema.sql — Modelo Estrela Básico',
        language: 'sql',
        code: `CREATE TABLE dim_produto (prod_sk INT PRIMARY KEY, nome TEXT, categoria TEXT);
CREATE TABLE fact_vendas (venda_id INT PRIMARY KEY, prod_sk INT, mes TEXT, qtd INT, total REAL);

INSERT INTO dim_produto VALUES (1, 'Portatil Pro', 'Hardware'), (2, 'Licenca Cloud', 'SaaS');
INSERT INTO fact_vendas VALUES (10, 1, '2026-11', 2, 2400.0), (11, 2, '2026-11', 10, 500.0);

SELECT p.categoria, f.mes, SUM(f.total) AS receita
FROM fact_vendas f JOIN dim_produto p ON p.prod_sk = f.prod_sk
GROUP BY p.categoria, f.mes;`,
        explanation:
          'Permite fixar a separação entre atributos descritivos (dimensões) e factos numéricos mensuráveis.',
      },
      bonusChallenge:
        'Adicionar uma dimensão `dim_loja` e filtrar receitas apenas para a região Norte.',
    },
    {
      id: 'm06-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Simulador SCD Type 2 (Guardar Histórico de Alterações de Clientes)',
      estimatedTime: '30 min',
      problemStatement:
        'Entender com um exemplo simples porque um Data Warehouse fecha o registo antigo com `valid_to` e abre um novo registo quando um cliente muda de cidade.',
      architectureFlow: [
        'Inserir o cliente #1 na cidade `Lisboa` com `is_current = 1`.',
        'Simular mudança para `Porto`: encerrar a linha antiga (`valid_to = 2026-12-01, is_current = 0`).',
        'Inserir nova linha ativa mantendo preservada a história das vendas passadas.',
      ],
      techStack: ['SQL (SQLite/PostgreSQL)'],
      deliverables: [
        'Script SQL demonstrando as duas versões históricas do mesmo cliente.',
      ],
      starterBlueprint: {
        title: 'mini_scd2.sql — Slowly Changing Dimension Tipo 2',
        language: 'sql',
        code: `CREATE TABLE dim_cliente_scd2 (sk INT, cliente_id INT, cidade TEXT, valid_from TEXT, valid_to TEXT, is_current INT);
INSERT INTO dim_cliente_scd2 VALUES (1, 100, 'Lisboa', '2025-01-01', '9999-12-31', 1);

UPDATE dim_cliente_scd2 SET valid_to = '2026-12-01', is_current = 0 WHERE cliente_id = 100 AND is_current = 1;
INSERT INTO dim_cliente_scd2 VALUES (2, 100, 'Porto', '2026-12-01', '9999-12-31', 1);

SELECT * FROM dim_cliente_scd2 WHERE cliente_id = 100;`,
        explanation:
          'Desmistifica o padrão SCD Type 2 usado diariamente em Data Warehouses corporativos.',
      },
      bonusChallenge:
        'Escrever uma consulta `WHERE is_current = 1` vs. uma consulta histórica apontando a `2026-06-01`.',
    },
  ],

  'business-intelligence': [
    {
      id: 'm07-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeiro Calculador de KPIs Executivos no Terminal (Receita, Ticket & Margem)',
      estimatedTime: '20 min',
      problemStatement:
        'Calcular métricas essenciais de negócio (Receita Total, Margem Bruta % e Ticket Médio) diretamente de dados de vendas sem precisar de licença de Power BI.',
      architectureFlow: [
        'Definir lista simples de encomendas com receita e custo.',
        'Calcular somatórios e percentagem de margem protegendo contra divisão por zero.',
        'Formatar resumo limpo para decisão executiva.',
      ],
      techStack: ['Python 3 (Stdlib)'],
      deliverables: [
        'Script `kpis_executivos.py` com saída formatada.',
      ],
      starterBlueprint: {
        title: 'kpis_executivos.py — Métricas Base de BI',
        language: 'python',
        code: `vendas = [{"receita": 200, "custo": 120}, {"receita": 350, "custo": 210}, {"receita": 150, "custo": 90}]
receita = sum(v["receita"] for v in vendas)
lucro = sum(v["receita"] - v["custo"] for v in vendas)
margem = (lucro / receita * 100) if receita else 0.0
ticket = receita / len(vendas)
print(f"Receita: {receita:.2f} EUR | Margem: {margem:.1f}% | Ticket Medio: {ticket:.2f} EUR")`,
        explanation:
          'Reforça a regra de ouro em BI: calcular rácios sempre como `SUM(num) / SUM(den)` e nunca média de médias.',
      },
      bonusChallenge:
        'Segmentar os mesmos KPIs por canal (`Online` vs. `Loja Física`).',
    },
    {
      id: 'm07-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Dashboard HTML Estático com Gráfico de Barras Gerado por Python',
      estimatedTime: '30 min',
      problemStatement:
        'Gerar um relatório visual `relatorio.html` autónomo com barras proporcionais abrível em qualquer navegador sem servidor web.',
      architectureFlow: [
        'Agregar totais de vendas por trimestre num dicionário Python.',
        'Gerar HTML simples com barras horizontais estilizadas por percentagem do máximo.',
        'Gravar `relatorio.html` e abrir no navegador.',
      ],
      techStack: ['Python 3', 'HTML / CSS'],
      deliverables: [
        'Script gerador e ficheiro `relatorio.html` pronto a partilhar por email.',
      ],
      starterBlueprint: {
        title: 'gerar_relatorio_html.py — Mini-Dashboard Sem Ferramentas Externas',
        language: 'python',
        code: `dados = {"Q1": 12000, "Q2": 18500, "Q3": 15200, "Q4": 24000}
pico = max(dados.values())
linhas = "".join(
    f"<p><b>{k}</b>: {v} EUR <div style='background:#2563eb;height:14px;width:{int(v/pico*300)}px'></div></p>"
    for k, v in dados.items()
)
open("relatorio.html", "w").write(f"<html><body style='font-family:sans-serif'><h2>Vendas Anuais</h2>{linhas}</body></html>")
print("Criado relatorio.html com sucesso!")`,
        explanation:
          'Mostra como comunicar métricas visualmente com total controlo usando zero frameworks.',
      },
      bonusChallenge:
        'Destacar em verde a barra com melhor desempenho e adicionar cartão KPI com o total anual.',
    },
  ],

  'linux-infraestrutura': [
    {
      id: 'm08-proj-simples-01',
      level: 'Primeiros Passos',
      title: 'Primeiro Script de Diagnóstico Linux: CPU, RAM, Disco & Top Processos',
      estimatedTime: '15 min',
      problemStatement:
        'Criar um comando único em Bash para recolher num segundo o estado vital de qualquer servidor Linux durante uma verificação matinal ou incidente.',
      architectureFlow: [
        'Consultar tempo ligado (`uptime`), memória livre (`free -h`) e espaço em disco (`df -h /`).',
        'Listar os 5 processos que mais consomem RAM.',
        'Imprimir cabeçalhos organizados no terminal.',
      ],
      techStack: ['Bash', 'Linux Coreutils (`ps`, `df`, `free`)'],
      deliverables: [
        'Script executável `health_check.sh` com permissão `chmod +x`.',
      ],
      starterBlueprint: {
        title: 'health_check.sh — Checkup Rápido de Servidor',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
echo "=== HOST & UPTIME ===" && hostname && uptime
echo "=== MEMORIA ===" && free -h
echo "=== DISCO RAIZ ===" && df -h /
echo "=== TOP 5 PROCESSOS RAM ===" && ps aux --sort=-%mem | head -n 6`,
        explanation:
          'Ferramenta prática imediata usada diariamente por administradores de sistemas e SREs.',
      },
      bonusChallenge:
        'Emitir um aviso `[ALERTA]` caso a percentagem de disco usada em `/` ultrapasse 80%.',
    },
    {
      id: 'm08-proj-simples-02',
      level: 'Primeiros Passos',
      title: 'Mini-Analisador de Logs SSH para Detetar IPs com Mais Falhas de Login',
      estimatedTime: '25 min',
      problemStatement:
        'Praticar `grep`, `awk`, `sort` e `uniq -c` em pipeline Unix para identificar rapidamente tentativas de força bruta num ficheiro de log simulado.',
      architectureFlow: [
        'Criar um ficheiro `auth_sample.log` com algumas linhas de `Failed password`.',
        'Filtrar linhas falhadas com `grep`, extrair o IP com `awk` e contar ocorrências.',
        'Ordenar do IP mais agressivo para o menos ativo.',
      ],
      techStack: ['Bash', 'grep / awk / sort / uniq'],
      deliverables: [
        'Comando one-liner ou script `.sh` listando os IPs suspeitos ordenados.',
      ],
      starterBlueprint: {
        title: 'top_failed_ssh.sh — Triagem Rápida de Logs no Terminal',
        language: 'bash',
        code: `#!/usr/bin/env bash
cat <<'EOF' > auth_sample.log
Failed password for root from 185.220.10.5 port 5521 ssh2
Failed password for admin from 185.220.10.5 port 5522 ssh2
Accepted publickey for deploy from 10.0.1.4 port 4410 ssh2
Failed password for root from 203.0.113.9 port 3311 ssh2
EOF
grep "Failed password" auth_sample.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -nr`,
        explanation:
          'Demonstra o poder da composição de filtros Unix para diagnóstico rápido de segurança sem instalar SIEM.',
      },
      bonusChallenge:
        'Imprimir apenas IPs com 2 ou mais falhas usando `awk \'$1 >= 2\'`.',
    },
  ],
};
