import { ModuleData } from '../../types/knowledge';

export const module24: ModuleData = {
  id: 'engenharia-publica-db-devops-seg-ai',
  number: '24',
  slug: 'bases-dados-devops-infraestrutura-seguranca-rgpd-ia-administracao-publica',
  title: 'Bases de Dados, DevOps, Segurança, RGPD & IA na Administração Pública',
  shortTitle: 'BD, DevOps, Seg. & IA AP',
  domain: 'engenharia-software',
  domainLabel: 'Engenharia de Software',
  iconName: 'Award',
  description:
    'Referência prática estruturada por domínio para engenharia e modernização na Administração Pública: conceção, manutenção e otimização em Microsoft SQL Server, MySQL e PostgreSQL; DevOps e ambientes (Azure DevOps, Git, CI/CD, Docker, Hyper-V, gestão de VMs, Linux e Windows Server); segurança aplicacional, RGPD e normas de segurança pública; e integração de APIs de IA para automatização de processos, assistentes virtuais, apoio à decisão e análise preditiva.',
  objectives: [
    'Conceber, manter e evoluir bases de dados relacionais em Microsoft SQL Server, MySQL e PostgreSQL com otimização sistemática de planos de execução, índices e migrações sem paragem.',
    'Operar pipelines CI/CD em Azure DevOps e Git, contentorizar serviços com Docker e administrar ambientes Hyper-V, VMs, Linux e Windows Server para deployment.',
    'Mitigar vulnerabilidades aplicacionais (OWASP Top 10) e assegurar conformidade técnica e documental com o RGPD e normas de segurança pública (QNRCS, NIS2, soberania de dados).',
    'Integrar serviços e APIs de Inteligência Artificial na Administração Pública para automatização de processos, assistentes virtuais, apoio à decisão e análise preditiva com supervisão humana.',
  ],
  chapters: [
    {
      id: 'mod24-cap01',
      number: '01',
      title: 'Bases de Dados — a) Conceção e Manutenção: SQL Server, MySQL e PostgreSQL',
      subtitle:
        'Análise individual da arquitetura, administração, cópias de segurança, segurança e rotina de manutenção dos três motores relacionais.',
      definition: [
        'A conceção e manutenção de bases de dados relacionais garante integridade de registos oficiais, disponibilidade contínua, rastreabilidade de alterações e desempenho previsível sob carga operacional.',
        'Embora **Microsoft SQL Server**, **MySQL** e **PostgreSQL** partilhem fundamentos ACID e SQL padrão, diferem nos mecanismos de concorrência, cópias de segurança, ferramentas de administração e afinação de memória — exigindo procedimentos próprios em cada motor.',
      ],
      theory: [
        'Em projetos institucionais é comum coexistirem os três motores: SQL Server em sistemas corporativos Windows/.NET e ERPs legados, MySQL em portais web e aplicações PHP/Java, e PostgreSQL em novos serviços, dados geoespaciais (PostGIS) e workloads híbridos relacionais/JSON/vetoriais.',
        'Independentemente do motor, uma boa conceção começa por normalização até à 3.ª Forma Normal (3FN), definição explícita de chaves primárias e estrangeiras (`ON DELETE RESTRICT` em dados históricos), restrições `CHECK`, convenções uniformes de nomes e políticas de retenção/arquivamento desde o primeiro dia.',
      ],
      technicalDetails: [
        {
          id: 'mod24-cap01-sub01',
          title: 'i. Microsoft SQL Server (Arquitetura, Manutenção & Segurança)',
          content: [
            '**Motor e Armazenamento:** Organiza dados em `filegroups` (`.mdf`, `.ndf`) e *Transaction Log* (`.ldf`). Para concorrência elevada sem bloqueios excessivos de leitura, ative **READ_COMMITTED_SNAPSHOT (RCSI)** em vez de depender de `NOLOCK`.',
            '**Conceção e T-SQL:** Utilize `schemas` lógicos (`dbo`, `cidadao`, `auditoria`), tipos adequados (`DATETIME2(3)` em UTC em vez de `DATETIME`), `NVARCHAR` apenas quando necessário e procedimentos parametrizados para evitar *SQL Injection*.',
            '**Manutenção e Backups:** Combine backups `FULL` (diário/semanal), `DIFFERENTIAL` (intermédio) e `TRANSACTION LOG` (a cada 15–30 min conforme RPO). Programe no **SQL Server Agent** rotinas periódicas de `DBCC CHECKDB` (integridade física), atualização de estatísticas e reorganização/reconstrução seletiva de índices.',
            '**Segurança:** Aplique **TDE (Transparent Data Encryption)** em repouso, TLS obrigatório em trânsito, **Always Encrypted** para dados altamente sensíveis e **Row-Level Security (RLS)** para segregação por serviço/unidade orgânica.',
          ],
        },
        {
          id: 'mod24-cap01-sub02',
          title: 'ii. MySQL (InnoDB, Replicação & Hardening)',
          content: [
            '**Motor InnoDB:** Utilize exclusivamente `ENGINE=InnoDB` com `utf8mb4` e `utf8mb4_0900_ai_ci` (suporte completo a caracteres portugueses e Unicode). As tabelas InnoDB são *clustered* pela `PRIMARY KEY` — prefira chaves sequenciais curtas (`BIGINT`) para evitar fragmentação.',
            '**Configuração e Memória:** O parâmetro mais crítico é `innodb_buffer_pool_size` (tipicamente 60–75% da RAM em servidor dedicado). Ative `innodb_flush_log_at_trx_commit = 1` e `sync_binlog = 1` em produção para durabilidade ACID completa.',
            '**Manutenção e Backups:** Para bases pequenas/médias use `mysqldump --single-transaction --routines --triggers`; para bases de grande dimensão recorra a **Percona XtraBackup** (backup físico a quente) combinado com *binary logs* (`binlog`) para recuperação pontual (PITR).',
            "**Segurança:** Remova utilizadores anónimos e bases de teste (`mysql_secure_installation`), crie contas com privilégio mínimo por host/IP (`'app'@'10.0.2.%'`) e ative `require_secure_transport = ON`.",
          ],
        },
        {
          id: 'mod24-cap01-sub03',
          title: 'iii. PostgreSQL (MVCC, Autovacuum, PITR & Extensões)',
          content: [
            '**Modelo MVCC e Autovacuum:** Cada `UPDATE`/`DELETE` cria nova versão da linha (*dead tuples*). Mantenha o `autovacuum` ativo e ajustado por tabela crítica para recuperar espaço, evitar *table bloat* e impedir *transaction ID wraparound*.',
            '**Configuração e Rede:** Controle autenticação por sub-rede e método em `pg_hba.conf` (preferir `scram-sha-256` e `hostssl`), ajuste `shared_buffers` (~25% da RAM), `effective_cache_size` (~75% da RAM) e `work_mem` moderado para evitar pressão de memória por query concorrente.',
            '**Backups e Recuperação Pontual (PITR):** Combine `pg_dump -Fc` (lógico por base) com **pgBackRest** ou `pg_basebackup` + arquivamento contínuo de **WAL** para restaurar a base para qualquer segundo específico anterior a um erro lógico.',
            '**Ecossistema:** Ative `pg_stat_statements` para visibilidade contínua das queries mais dispendiosas, `PostGIS` para dados territoriais e `pgvector` para pesquisa semântica controlada.',
          ],
        },
        {
          id: 'mod24-cap01-sub04',
          title: 'Boas Práticas Comuns de Conceção e Ciclo de Vida',
          content: [
            '**Rastreabilidade e Auditoria:** Inclua colunas `criado_em`, `atualizado_em` (UTC) e tabelas de auditoria *append-only* (`quem`, `quando`, `operacao`, `referencia_processo`) para responder a auditorias internas e externas.',
            '**Testes de Restauro Obrigatórios:** Um backup nunca validado não é uma garantia. Agende testes automáticos de restauro trimestrais em ambiente isolado e registe o **RTO** real medido.',
          ],
        },
      ],
      architecture: {
        description: [
          'Comparação visual do mecanismo transacional ACID/InnoDB com buffers, logs de escrita antecipada (WAL/Redo) e isolamento entre leituras e escritas.',
        ],
        diagramId: 'mysql-innodb-acid',
        components: [
          {
            name: 'Microsoft SQL Server',
            role: 'SGBD empresarial Windows/Linux (.NET, ERPs, BI/SSRS).',
            details: 'T-SQL, SQL Server Agent, Always On AG, TDE, Query Store e RLS.',
          },
          {
            name: 'MySQL 8.x (InnoDB)',
            role: 'Motor relacional leve e maduro para portais web e CMS.',
            details: 'Clustered Primary Key, InnoDB Buffer Pool, Binlog PITR e XtraBackup.',
          },
          {
            name: 'PostgreSQL 16/17',
            role: 'SGBD open-source avançado para APIs modernas, GIS e IA.',
            details: 'MVCC, Autovacuum, WAL/pgBackRest, JSONB, PostGIS e pgvector.',
          },
        ],
      },
      usageExamples: [
        'Conceção de um registo de pedidos de licenciamento municipal com integridade referencial, tabela de estados históricos e auditoria de acessos.',
        'Plano semanal de manutenção automatizada (backups testados, atualização de estatísticas e verificação de integridade `DBCC CHECKDB` / `ANALYZE`).',
      ],
      codeExamples: [
        {
          title: 'SQL Server (T-SQL) — Conceção com Schema, RCSI e Backup Completo',
          language: 'sql',
          explanation:
            'Cria schema isolado, tabela de pedidos com chave e restrições, ativa leitura sem bloqueio (`RCSI`) e executa backup verificado.',
          code: `-- Ativar Read Committed Snapshot (evita bloqueios leitura vs escrita)
ALTER DATABASE PortalPublico SET READ_COMMITTED_SNAPSHOT ON;
GO

CREATE SCHEMA processos;
GO

CREATE TABLE processos.pedido_cidadao (
    pedido_id        BIGINT IDENTITY(1,1) PRIMARY KEY,
    numero_processo  VARCHAR(32) NOT NULL UNIQUE,
    servico_codigo   VARCHAR(20) NOT NULL,
    estado           VARCHAR(20) NOT NULL
        CHECK (estado IN ('SUBMETIDO','EM_ANALISE','APROVADO','REJEITADO')),
    criado_em_utc    DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME(),
    atualizado_em_utc DATETIME2(3) NULL
);

-- Backup FULL comprimido + verificação de checksum
BACKUP DATABASE PortalPublico
TO DISK = N'D:\\Backups\\PortalPublico_Full.bak'
WITH COMPRESSION, CHECKSUM, INIT, STATS = 10;

RESTORE VERIFYONLY FROM DISK = N'D:\\Backups\\PortalPublico_Full.bak' WITH CHECKSUM;`,
        },
        {
          title: 'MySQL 8 (InnoDB) — Tabela Normalizada & Diagnóstico Buffer Pool',
          language: 'sql',
          explanation:
            'Define tabela InnoDB em `utf8mb4` com índices adequados e consulta a taxa de acerto em memória do Buffer Pool.',
          code: `CREATE TABLE pedido_cidadao (
    pedido_id        BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    numero_processo  VARCHAR(32) NOT NULL UNIQUE,
    servico_codigo   VARCHAR(20) NOT NULL,
    estado           ENUM('SUBMETIDO','EM_ANALISE','APROVADO','REJEITADO') NOT NULL,
    criado_em_utc    DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_pedido_estado_data (estado, criado_em_utc DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Verificar eficiência do InnoDB Buffer Pool (alvo > 99% hits)
SELECT
  (1 - (SELECT variable_value FROM performance_schema.global_status WHERE variable_name = 'Innodb_buffer_pool_reads')
     / NULLIF((SELECT variable_value FROM performance_schema.global_status WHERE variable_name = 'Innodb_buffer_pool_read_requests'), 0)) * 100
  AS buffer_pool_hit_ratio_pct;`,
        },
        {
          title: 'PostgreSQL 17 — Schema, Índice Parcial, Autovacuum & Estatísticas',
          language: 'sql',
          explanation:
            'Cria tabela de pedidos com índice parcial apenas para processos ativos e monitoriza tabelas com mais *dead tuples*.',
          code: `CREATE SCHEMA IF NOT EXISTS processos;

CREATE TABLE processos.pedido_cidadao (
    pedido_id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    numero_processo  TEXT NOT NULL UNIQUE,
    servico_codigo   TEXT NOT NULL,
    estado           TEXT NOT NULL CHECK (estado IN ('SUBMETIDO','EM_ANALISE','APROVADO','REJEITADO')),
    metadados        JSONB NOT NULL DEFAULT '{}'::jsonb,
    criado_em_utc    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índice parcial compacto apenas para processos em curso
CREATE INDEX idx_pedidos_ativos
    ON processos.pedido_cidadao (criado_em_utc DESC)
    WHERE estado IN ('SUBMETIDO', 'EM_ANALISE');

-- Monitorizar necessidade de VACUUM / ANALYZE
SELECT relname, n_live_tup, n_dead_tup, last_autovacuum, last_autoanalyze
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC
LIMIT 10;`,
        },
      ],
      comparisonTable: {
        title: 'Comparativo Prático: SQL Server vs. MySQL vs. PostgreSQL',
        headers: ['Critério', 'Microsoft SQL Server', 'MySQL 8.x (InnoDB)', 'PostgreSQL 16/17'],
        rows: [
          ['Licenciamento', 'Comercial (Express gratuito c/ limites)', 'Open-Source (GPL) / Enterprise', 'Open-Source Permissivo (PostgreSQL)'],
          ['Ecossistema Típico', 'Windows Server, .NET, Azure SQL, Power BI', 'Web LAMP/PHP, Drupal, WordPress, Java', 'APIs modernas, Docker/K8s, PostGIS, IA'],
          ['Concorrência Leitura/Escrita', 'Locking padrão ou RCSI (recomendado)', 'MVCC (Undo Logs InnoDB)', 'MVCC nativo (Heap + Autovacuum)'],
          ['Backup / PITR', 'FULL / DIFF / LOG + SQL Agent', 'XtraBackup + Binlogs', 'pgBackRest / WAL Archiving'],
          ['Observabilidade Queries', 'Query Store + Extended Events', 'Performance Schema + Slow Log', 'pg_stat_statements + EXPLAIN (ANALYZE, BUFFERS)'],
        ],
      },
      advantages: [
        'Escolher e operar corretamente cada SGBD reduz incidentes de disponibilidade, corrupção de dados e bloqueios em horas de ponta.',
        'Backups estruturados com teste de restauro asseguram continuidade real de serviço público.',
      ],
      limitations: [
        'Manter simultaneamente vários motores sem automação e padrões comuns multiplica o esforço operacional e o risco de desvios de segurança.',
      ],
      bestPractices: [
        'Guardar sempre todos os timestamps em UTC (`DATETIME2` / `TIMESTAMPTZ`) e converter apenas na camada de apresentação.',
        'Nunca conceder privilégios `sa`, `root` ou `superuser` às contas de aplicação.',
        'Ativar auditoria de acessos e backups cifrados com retenção alinhada ao RGPD.',
      ],
      enterpriseUseCases: [
        'Modernização de bases legadas municipais e plataformas nacionais de atendimento ao cidadão.',
        'Consolidação de planos de manutenção preventiva entre equipas aplicacionais e DBA.',
      ],
      relatedTechnologies: [
        { name: 'Flyway / Liquibase / pgBackRest / Percona XtraBackup', relationship: 'Automação de migrações e backups físicos PITR.' },
      ],
      callouts: [
        {
          variant: 'warning',
          title: 'Armadilha clássica no SQL Server: evitar `WITH (NOLOCK)` em relatórios oficiais',
          content:
            '`NOLOCK` permite *dirty reads*, linhas duplicadas ou em falta durante *page splits*. Em produção, ative **READ_COMMITTED_SNAPSHOT (RCSI)** a nível da base de dados para leituras consistentes sem bloquear escritas.',
        },
        {
          variant: 'best-practice',
          title: 'Regra de ouro para PostgreSQL e MySQL em produção',
          content:
            'No PostgreSQL monitorize `age(relfrozenxid)` e mantenha `autovacuum` saudável; no MySQL mantenha `innodb_flush_log_at_trx_commit = 1` e `sync_binlog = 1` para evitar perda silenciosa de transações após falha de energia.',
        },
      ],
      summary: [
        'SQL Server, MySQL e PostgreSQL exigem rotinas próprias de memória, concorrência, backups PITR e segurança — mas partilham os mesmos pilares de modelação limpa e menor privilégio.',
      ],
    },
    {
      id: 'mod24-cap02',
      number: '02',
      title: 'Bases de Dados — b) Evolução de Bases Existentes e Otimização de Desempenho',
      subtitle:
        'Migrações seguras sem paragem (Expand-and-Contract), leitura de planos de execução, indexação, mitigação de locks e particionamento.',
      definition: [
        'A **evolução de bases de dados existentes** trata de alterar esquemas, colunas e volumes de tabelas em produção preservando dados históricos e minimizando indisponibilidade.',
        'A **otimização de desempenho** atua com base em evidências (planos de execução, espera de I/O, bloqueios e consumo de memória) para eliminar gargalos reais sem sobrecarregar a escrita com índices redundantes.',
      ],
      theory: [
        'O erro mais grave ao evoluir uma base em produção é renomear ou apagar colunas diretamente num único deploy — quebrando versões anteriores da aplicação em execução ou bloqueando tabelas inteiras com *exclusive locks*.',
        'O padrão **Expand-and-Contract** divide qualquer alteração destrutiva em fases independentes e reversíveis, enquanto ferramentas como **Flyway** ou **Liquibase** versionam cada script SQL no repositório Git juntamente com o código da aplicação.',
      ],
      technicalDetails: [
        {
          id: 'mod24-cap02-sub01',
          title: 'Evolução Segura: Expand-and-Contract & Migrações Versionadas',
          content: [
            '**Fase 1 (Expand):** Adicionar nova coluna opcional ou tabela paralela (`NULL` permitido) sem bloquear leituras/escritas.',
            '**Fase 2 (Dual-Write & Backfill):** A aplicação passa a escrever em ambos os formatos; um job controlado preenche registos antigos em pequenos lotes (ex.: 5.000 linhas/transação).',
            '**Fase 3 (Switch & Validate):** Mudar leituras para o novo campo e validar paridade.',
            '**Fase 4 (Contract):** Apenas após confirmar zero dependências, remover a coluna antiga num release posterior.',
          ],
        },
        {
          id: 'mod24-cap02-sub02',
          title: 'Planos de Execução & Estratégia de Indexação',
          content: [
            '**Diagnóstico antes de criar índices:** Compare `Seq Scan` / `Table Scan` com `Index Seek` / `Index Scan`. Verifique se há *Key Lookup* ou *Sort* em disco.',
            '**Regra da Seletividade (Esquerda para a Direita):** Num índice composto `(a, b, c)`, coloque primeiro as colunas filtradas por igualdade (`=`) e depois colunas de intervalo (`BETWEEN`, `>=`) ou ordenação (`ORDER BY`).',
            '**Índices Cobertos (`INCLUDE`):** Em SQL Server e PostgreSQL, inclua colunas apenas lidas no `SELECT` dentro de `INCLUDE (...)` para responder diretamente a partir do índice sem regressar à tabela principal.',
          ],
        },
        {
          id: 'mod24-cap02-sub03',
          title: 'SARGability, Problema N+1 & Bloqueios (Deadlocks)',
          content: [
            "**Queries SARGable:** Evite aplicar funções à coluna indexada no `WHERE` (ex.: em vez de `WHERE YEAR(data_registo) = 2026`, use intervalo `data_registo >= '2026-01-01' AND data_registo < '2027-01-01'`).",
            '**Eliminar N+1 em ORMs:** Use `JOIN` explícito, *eager loading* ou carregamento em lote (`WHERE id IN (...)`) em vez de executar 1 query por cada linha devolvida.',
            '**Mitigar Deadlocks:** Mantenha transações curtas, nunca faça chamadas HTTP externas dentro de uma transação SQL e aceda sempre às tabelas/linhas pela mesma ordem lógica.',
          ],
        },
        {
          id: 'mod24-cap02-sub04',
          title: 'Particionamento, Arquivamento & Connection Pooling',
          content: [
            '**Particionamento Temporal:** Em tabelas de logs/auditoria ou transações com dezenas de milhões de linhas, particione por mês/ano para acelerar queries recentes e permitir arquivamento/purging instantâneo.',
            '**Connection Pooling:** Utilize pools configurados (HikariCP, Npgsql, **PgBouncer**) para evitar esgotar memória com centenas de ligações ociosas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo de alteração de esquema sem downtime (Expand-and-Contract) assegurando compatibilidade entre versões antigas e novas da aplicação.',
        ],
        diagramId: 'db-expand-contract',
        components: [
          {
            name: '1. Expand',
            role: 'Adiciona coluna/tabela aditiva sem locks longos.',
            details: 'Compatível com a versão N e N+1 da aplicação.',
          },
          {
            name: '2. Backfill em Lotes',
            role: 'Migra dados históricos sem saturar WAL/Log ou IOPS.',
            details: 'Transações curtas de 1.000–5.000 registos com pausa.',
          },
          {
            name: '3. Contract',
            role: 'Remove campo legado após período de observação.',
            details: 'Zero downtime e rollback garantido nas fases anteriores.',
          },
        ],
      },
      usageExamples: [
        'Dividir o campo legado `nome_completo` em `nome_proprio` e `apelido` sem parar um portal de atendimento em horário útil.',
        'Reduzir uma listagem de processos de 4,8 segundos para 18 milissegundos substituindo um `Seq Scan` por um índice composto coberto.',
      ],
      codeExamples: [
        {
          title: 'Refatoração SARGable & Índice Composto Coberto (PostgreSQL / SQL Server)',
          language: 'sql',
          explanation:
            'Substitui função na coluna indexada por intervalo SARGable e adiciona índice composto com `INCLUDE`.',
          code: `-- LENTO (impede uso eficiente do índice B-Tree)
SELECT pedido_id, numero_processo, estado
FROM processos.pedido_cidadao
WHERE EXTRACT(YEAR FROM criado_em_utc) = 2026
  AND estado = 'EM_ANALISE';

-- RÁPIDO (SARGable + índice composto cobrindo a projeção)
CREATE INDEX IF NOT EXISTS idx_pedido_estado_data_cov
    ON processos.pedido_cidadao (estado, criado_em_utc DESC)
    INCLUDE (numero_processo);

EXPLAIN (ANALYZE, BUFFERS)
SELECT pedido_id, numero_processo, estado
FROM processos.pedido_cidadao
WHERE estado = 'EM_ANALISE'
  AND criado_em_utc >= '2026-01-01T00:00:00Z'
  AND criado_em_utc <  '2027-01-01T00:00:00Z';`,
        },
        {
          title: 'Migração Segura Expand-and-Contract (Exemplo Flyway V2)',
          language: 'sql',
          explanation:
            'Adiciona coluna nova sem remover a antiga e executa preenchimento seguro sem bloquear toda a tabela.',
          code: `-- V2__expand_canal_entrada.sql
ALTER TABLE processos.pedido_cidadao
    ADD COLUMN IF NOT EXISTS canal_entrada VARCHAR(30);

-- Backfill em lote pequeno (executar iterativamente em job se > 100k linhas)
UPDATE processos.pedido_cidadao
SET canal_entrada = 'PORTAL_WEB'
WHERE pedido_id IN (
    SELECT pedido_id
    FROM processos.pedido_cidadao
    WHERE canal_entrada IS NULL
    LIMIT 5000
);`,
        },
        {
          title: 'Diagnóstico Multi-Motor — Top Queries Lentas & Índices Não Usados',
          language: 'sql',
          explanation:
            'Consultas de leitura segura para identificar rapidamente os maiores consumidores de tempo/I/O em PostgreSQL e SQL Server.',
          code: `-- PostgreSQL: Top 5 queries por tempo acumulado (extensao pg_stat_statements)
SELECT calls,
       ROUND(total_exec_time::numeric, 1) AS total_ms,
       ROUND(mean_exec_time::numeric, 2)  AS media_ms,
       LEFT(query, 90) AS query_resumo
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 5;

-- SQL Server: Top 5 indices candidatos a revisao por excesso de escrita sem leitura
SELECT TOP 5 OBJECT_NAME(s.object_id) AS tabela, i.name AS indice,
       s.user_seeks, s.user_scans, s.user_updates
FROM sys.dm_db_index_usage_stats s
JOIN sys.indexes i ON s.object_id = i.object_id AND s.index_id = i.index_id
WHERE s.database_id = DB_ID() AND i.is_primary_key = 0
  AND (s.user_seeks + s.user_scans) = 0 AND s.user_updates > 1000
ORDER BY s.user_updates DESC;`,
        },
      ],
      comparisonTable: {
        title: 'Matriz de Diagnóstico de Desempenho em Bases de Dados',
        headers: ['Sintoma Observado', 'Causa Mais Frequente', 'Técnica de Correção', 'Verificação'],
        rows: [
          ['Query lenta em tabela grande', 'Full Table Scan / filtro não-SARGable', 'Reescrever intervalo + índice composto', 'EXPLAIN mostra Index Only / Index Seek'],
          ['Centenas de queries por página', 'Problema N+1 no ORM', 'JOIN / Eager Loading / Batching', 'Redução drástica de round-trips'],
          ['Timeouts intermitentes em escrita', 'Transação longa / deadlock', 'Transações curtas + ordem fixa + RCSI', 'Queda de lock waits no monitor'],
          ['Inserts lentos após afinação', 'Índices excessivos ou não usados', 'Remover índices duplicados/inúteis', 'Menos I/O em WAL/Log e maior TPS'],
        ],
      },
      advantages: [
        'Evoluções de esquema previsíveis e versionadas em Git eliminam deploys manuais arriscados.',
        'Tuning baseado em planos reais multiplica a capacidade do hardware existente sem custos extra de infraestrutura.',
      ],
      limitations: [
        'Cada índice extra melhora leituras mas penaliza `INSERT`/`UPDATE`/`DELETE` e ocupa espaço em disco e buffer pool.',
      ],
      bestPractices: [
        'Testar sempre migrações sobre uma cópia anonimizada com volume realista antes de executar em produção.',
        'Acompanhar regularmente `Query Store` (SQL Server), `Slow Query Log` (MySQL) e `pg_stat_statements` (PostgreSQL).',
      ],
      enterpriseUseCases: [
        'Reengenharia gradual de bases de dados legadas com décadas de histórico sem interrupção de serviços públicos.',
      ],
      relatedTechnologies: [
        { name: 'Flyway · Liquibase · PgBouncer · pt-query-digest', relationship: 'Versionamento de migrações, pooling e análise de queries.' },
      ],
      callouts: [
        {
          variant: 'warning',
          title: 'Nunca execute `ALTER TABLE` destrutivo no mesmo deploy do código novo',
          content:
            'Renomear ou apagar colunas diretamente quebra instâncias antigas durante rollouts e impede rollback imediato. Separe sempre em **Expand** (adiciona novo campo), **Backfill/Dual-write** e **Contract** (limpa antigo numa release posterior).',
        },
        {
          variant: 'note',
          title: 'Connection Pooling evita colapso sob picos de tráfego',
          content:
            'Em aplicações web ou APIs contentorizadas que escalam horizontalmente, utilize **PgBouncer** (PostgreSQL) ou pools bem dimensionados na aplicação para evitar abrir centenas de sessões ociosas simultâneas no SGBD.',
        },
      ],
      summary: [
        'Combine migrações aditivas Expand-and-Contract com medição objetiva de planos de execução, queries SARGable e indexação equilibrada.',
      ],
    },
    {
      id: 'mod24-cap03',
      number: '03',
      title: 'DevOps e Ambientes — a) Azure DevOps, Git, CI/CD & b) Docker',
      subtitle:
        'Gestão profissional de código e entregas automáticas com Azure DevOps/Git e contentorização segura com Docker.',
      definition: [
        'A entrega moderna de software combina **controlo de versões disciplinado** (Git + Azure DevOps Repos/Boards), **pipelines automatizados CI/CD** (Azure Pipelines) e **contentorização reproduzível** (Docker), eliminando o clássico *"funciona na minha máquina"*.',
      ],
      theory: [
        'No **Azure DevOps**, todo o ciclo fica rastreável: um *Work Item* (história/bug) liga-se a uma *branch*, a um *Pull Request* revisado por pares, ao *build* automático com testes/scans de segurança e à *release* aprovada para Desenvolvimento, Testes/UAT e Produção.',
        'O **Docker** empacota runtime, bibliotecas e aplicação num artefacto imutável (imagem OCI), garantindo paridade entre computador local, pipeline CI e servidores Linux/Windows ou orquestradores.',
      ],
      technicalDetails: [
        {
          id: 'mod24-cap03-sub01',
          title: 'a) Gestão de Código com Azure DevOps, Git & Branch Policies',
          content: [
            '**Estratégia de Branches:** Prefira *Trunk-Based Development* (branches curtas `feature/*` ou `fix/*` integradas rapidamente em `main`) ou GitFlow simplificado quando há releases programadas por versão.',
            '**Branch Policies em `main`:** Exija Pull Request obrigatório, mínimo de 1–2 revisores, ligação a Work Item do Azure Boards, resolução de todos os comentários e *Build Validation* verde antes do merge.',
            '**Higiene Git:** Mantenha `.gitignore` rigoroso (proibido fazer commit de `appsettings.Production.json`, `.env`, certificados `.pfx` ou chaves privadas) e use *Conventional Commits*.',
          ],
        },
        {
          id: 'mod24-cap03-sub02',
          title: 'a) Práticas CI/CD com Azure Pipelines (YAML Multi-Stage)',
          content: [
            '**Pipeline como Código:** Versione `azure-pipelines.yml` na raiz do repositório em vez de configurar builds apenas pela interface gráfica.',
            '**Stages Típicos:** (1) `Build & Test` (compilação, lint, testes unitários e cobertura); (2) `Security` (SAST, SCA de dependências, scan de imagem Trivy); (3) `Deploy DEV` (automático); (4) `Deploy UAT/PROD` usando **Environments** com *Approvals & Checks* humanos.',
            '**Segredos Seguros:** Armazene segredos em **Azure Key Vault** ligado a *Variable Groups* protegidos — nunca em texto simples no YAML.',
          ],
        },
        {
          id: 'mod24-cap03-sub03',
          title: 'b) Docker para Contentorização Segura',
          content: [
            '**Multi-Stage Builds:** Separe a imagem de compilação (SDK completo) da imagem final de runtime (`alpine` / `slim` / `chiseled`), reduzindo tamanho em 70–85% e eliminando compiladores da superfície de ataque.',
            '**Hardening do Contentor:** Corra com utilizador não-root (`USER appuser`), defina `.dockerignore` (excluindo `.git`, `.env`, `node_modules`), fixe tags de versão (evitar `:latest` em produção) e aplique `read_only`, `no-new-privileges` e `healthcheck`.',
            '**Docker Compose por Ambiente:** Utilize `docker-compose.yml` base com overrides (`docker-compose.prod.yml`) para separar configurações de desenvolvimento local e deployment em servidor.',
          ],
        },
      ],
      architecture: {
        description: [
          'Pipeline GitOps / CI/CD end-to-end: Push Git -> Build/Test/Scan -> Imagem Docker no Registry -> Promoção controlada por ambientes.',
        ],
        diagramId: 'cicd-gitops-pipeline',
        components: [
          {
            name: 'Azure Repos & Boards',
            role: 'Controlo Git, Pull Requests, revisões e rastreabilidade a requisitos.',
            details: 'Branch policies impedem merge direto ou código não testado em `main`.',
          },
          {
            name: 'Azure Pipelines (YAML)',
            role: 'Executa CI (testes + SAST/SCA) e CD (promoção DEV -> UAT -> PROD).',
            details: 'Aprovações humanas e segredos vindos de Variable Groups / Key Vault.',
          },
          {
            name: 'Docker & Registry Privado',
            role: 'Empacotamento imutável com scan de vulnerabilidades antes do deploy.',
            details: 'Imagens multi-stage não-root com tag por commit SHA ou semver.',
          },
        ],
      },
      usageExamples: [
        'Automatizar build, testes unitários, scan Trivy e publicação da imagem Docker no Azure Container Registry a cada Pull Request aprovado.',
        'Garantir promoção segura para Produção exigindo aprovação do responsável técnico no Environment `prod` do Azure DevOps.',
      ],
      codeExamples: [
        {
          title: 'azure-pipelines.yml — Pipeline Multi-Stage CI/CD com Docker e Approval',
          language: 'yaml',
          explanation:
            'Executa testes, constrói imagem Docker com tag do build, audita vulnerabilidades e promove para produção mediante Environment protegido.',
          code: `trigger:
  branches:
    include: [main]

pool:
  vmImage: ubuntu-latest

variables:
  imageName: 'portal-cidadao-api'

stages:
  - stage: BuildAndTest
    displayName: '1. Build, Testes & Docker'
    jobs:
      - job: CI
        steps:
          - script: echo "Executar testes unitarios, lint e cobertura"
            displayName: 'Testes & Lint'
          - task: Docker@2
            displayName: 'Build Imagem Docker Multi-Stage'
            inputs:
              command: build
              dockerfile: '**/Dockerfile'
              tags: |
                $(Build.BuildId)
                latest

  - stage: DeployProd
    displayName: '2. Deploy Produção (Com Aprovação)'
    dependsOn: BuildAndTest
    jobs:
      - deployment: ProdDeploy
        environment: 'producao-ap'   # Configurar Approvals na UI do Azure DevOps
        strategy:
          runOnce:
            deploy:
              steps:
                - script: echo "Deploy da tag $(Build.BuildId) concluido com healthcheck"`,
        },
        {
          title: 'Dockerfile — Multi-Stage Hardened (Não-Root)',
          language: 'dockerfile',
          explanation:
            'Compila dependências numa etapa isolada e entrega imagem final minimalista correndo sem privilégios de `root`.',
          code: `FROM python:3.12-slim AS builder
WORKDIR /build
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

FROM python:3.12-slim AS runtime
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser
WORKDIR /app
COPY --from=builder /install /usr/local
COPY --chown=appuser:appgroup src/ ./src/
USER appuser
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health')" || exit 1
CMD ["python", "-m", "uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]`,
        },
        {
          title: 'docker-compose.prod.yaml — Hardening Runtime (Read-Only & Caps)',
          language: 'yaml',
          explanation:
            'Aplica defesa em profundidade a contentores de produção: sistema de ficheiros só de leitura, remoção de capabilities Linux e limites explícitos de memória/CPU.',
          code: `services:
  api-publica:
    image: registry.entidade.pt/portal-api:2026.12.1
    restart: unless-stopped
    read_only: true
    tmpfs:
      - /tmp:size=64m,noexec,nosuid
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    cpus: "1.0"
    mem_limit: 512m
    environment:
      APP_ENV: production
    ports:
      - "127.0.0.1:8000:8000"
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "5"`,
        },
      ],
      comparisonTable: {
        title: 'Deploy Manual vs. Azure DevOps CI/CD + Docker',
        headers: ['Aspeto', 'Processo Manual (FTP/RDP)', 'Azure DevOps CI/CD + Docker'],
        rows: [
          ['Reprodutibilidade', 'Alta variação entre ambientes', 'Imagem idêntica de DEV até PROD'],
          ['Rastreabilidade', 'Difícil saber que código está ativo', 'Commit SHA -> PR -> Work Item -> Build ID'],
          ['Rollback', 'Demorado e sujeito a erro humano', 'Reaplicar tag anterior em segundos'],
          ['Segurança Pré-Deploy', 'Testes ad-hoc após incidente', 'SAST/SCA/Trivy bloqueiam merge inseguro'],
        ],
      },
      advantages: [
        'Reduz falhas de deploy, acelera entregas e cria evidência automática de auditoria em cada release.',
      ],
      limitations: [
        'Exige investimento inicial em automação de testes e gestão cuidada de segredos e runners CI.',
      ],
      bestPractices: [
        'Bloquear pushes diretos em `main` e usar Pull Requests com *Build Validation*.',
        'Etiquetar imagens com `$(Build.BuildId)` ou commit SHA — nunca depender apenas de `latest`.',
      ],
      enterpriseUseCases: [
        'Fábricas de software e equipas internas de modernização na Administração Pública com múltiplos ambientes regulados.',
      ],
      relatedTechnologies: [
        { name: 'Azure Key Vault · Trivy · Docker Compose · GitHub Actions', relationship: 'Gestão de segredos, scan de imagens e orquestração.' },
      ],
      callouts: [
        {
          variant: 'best-practice',
          title: 'Segregação de ambientes e aprovações no Azure DevOps',
          content:
            'Use **Variable Groups** ligados a **Azure Key Vault** por ambiente (`dev`, `qa`, `prod`) e ative *Required Reviewers* + *Branch Check* (`refs/heads/main`) no Environment `producao-ap` para trilho de auditoria completo.',
        },
        {
          variant: 'warning',
          title: 'Nunca monte `/var/run/docker.sock` em contentores expostos à web',
          content:
            'Acesso ao socket Docker equivale a privilégio `root` sobre o servidor anfitrião. Reserve-o apenas para agentes de gestão/CI devidamente isolados.',
        },
      ],
      summary: [
        'Git + Azure DevOps Pipelines + Docker multi-stage formam a espinha dorsal de entregas rápidas, seguras e auditáveis.',
      ],
    },
    {
      id: 'mod24-cap04',
      number: '04',
      title: 'Infraestrutura e Ambientes — c) Hyper-V, d) Gestão de VMs & e) Linux / Windows Server',
      subtitle:
        'Virtualização on-premises com Hyper-V, ciclo de vida completo de máquinas virtuais e administração operacional de Linux e Windows Server para deployment.',
      definition: [
        'Mesmo em arquiteturas contentorizadas ou híbridas, a maior parte dos serviços institucionais depende de **virtualização (Hyper-V)**, **gestão disciplinada de VMs** e administração segura de **Linux** e **Windows Server** onde residem aplicações, bases de dados, proxies reversos e runners.',
      ],
      theory: [
        'O **Hyper-V** isola sistemas operativos independentes através de um hipervisor Tipo 1 integrado no Windows Server, permitindo consolidar servidores físicos, criar redes virtuais segregadas e executar replicação assíncrona entre hosts.',
        'Já o deployment em **Linux** privilegia automação via SSH, `systemd`, firewall declarativa (`ufw`/`nftables`) e Nginx/Caddy, enquanto o **Windows Server** centraliza gestão via PowerShell Remoting, IIS, Windows Services e políticas Active Directory/GPO.',
      ],
      technicalDetails: [
        {
          id: 'mod24-cap04-sub01',
          title: 'c) Hyper-V (Arquitetura, vSwitches & Checkpoints)',
          content: [
            '**Geração 2 (Gen 2):** Utilize VMs Generation 2 (UEFI, Secure Boot, vTPM, discos `.vhdx` dinâmicos ou fixos — fixos recomendados para bases de dados críticas).',
            '**Virtual Switches (`vSwitch`):** *External* (acesso à rede física/VLAN), *Internal* (comunicação host-VMs, útil para gestão/laboratório) e *Private* (isolamento total entre VMs).',
            '**Checkpoints Seguros:** Use **Production Checkpoints** (suportam VSS em Windows e freeze de filesystem em Linux). Não mantenha checkpoints antigos como substituto de backup — degrade IOPS e enche discos.',
            '**Alta Disponibilidade:** Em hosts críticos, configure **Hyper-V Replica** para um segundo servidor físico ou **Failover Clustering** com storage partilhado.',
          ],
        },
        {
          id: 'mod24-cap04-sub02',
          title: 'd) Gestão de Máquinas Virtuais (Ciclo de Vida Completo)',
          content: [
            '**Provisionamento Padronizado:** Parta sempre de *Golden Images* atualizadas (`Sysprep` em Windows / `cloud-init` em Linux) para evitar configurações manuais divergentes.',
            '**Dimensionamento e Monitorização:** Acompanhe CPU Ready/Wait, pressão de memória (evitar *ballooning* excessivo), latência de disco e espaço em volumes de logs/backups.',
            '**Patching e Higiene:** Estabeleça janela mensal de atualizações de segurança, inventário CMDB atualizado (dono, ambiente, criticidade, portas expostas) e descomissionamento formal de VMs obsoletas.',
          ],
        },
        {
          id: 'mod24-cap04-sub03',
          title: 'e) Administração Linux para Deployment',
          content: [
            '**Serviços com `systemd`:** Execute aplicações como utilizadores dedicados sem shell interativa, configurando `Restart=on-failure`, limites (`MemoryMax`, `NoNewPrivileges=true`) e leitura centralizada via `journalctl -u servico -f`.',
            '**Rede, Proxy & TLS:** Publique APIs atrás de **Nginx** ou **Caddy** (terminação TLS 1.2/1.3, cabeçalhos HSTS/CSP e timeouts) e exponha apenas as portas 80/443/SSH na firewall (`ufw` ou `nftables`).',
            '**Hardening SSH:** Desative login `root` (`PermitRootLogin no`), utilize autenticação por chave pública e limite IPs autorizados.',
          ],
        },
        {
          id: 'mod24-cap04-sub04',
          title: 'e) Administração Windows Server para Deployment',
          content: [
            '**IIS & Application Pools:** Configure um *App Pool* isolado por aplicação (identidade `ApplicationPoolIdentity`), bindings HTTPS com certificados válidos e desative diretórios/headers desnecessários (`X-Powered-By`).',
            '**Windows Services & PowerShell:** Automatize deployment, reinício controlado e recolha de versões usando PowerShell (`Invoke-Command`, `Restart-WebAppPool`, `Get-Service`), reduzindo intervenções manuais via RDP.',
            '**Segurança e Logs:** Ative Windows Defender Firewall por perfil/porta, aplique atualizações cumulativas e encaminhe logs de **Event Viewer** (`Application`, `System`, `Security`) para o SIEM central.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo de gestão de serviços em Linux através de `systemd`, isolando processos, dependências de arranque, logs no journal e políticas de reinício.',
        ],
        diagramId: 'linux-systemd-processes',
        components: [
          {
            name: 'Hyper-V Host & vSwitches',
            role: 'Hipervisor Tipo 1 com isolamento VLAN e replicação.',
            details: 'VMs Gen 2 com Secure Boot, vTPM e Production Checkpoints.',
          },
          {
            name: 'Linux Server (systemd + Nginx)',
            role: 'Alojamento de APIs, Docker, PostgreSQL e reverse proxies.',
            details: 'SSH por chave, UFW, journalctl e serviços hardened.',
          },
          {
            name: 'Windows Server (IIS + PowerShell)',
            role: 'Alojamento de aplicações .NET, SQL Server e Active Directory.',
            details: 'App Pools isolados, TLS, PSRemoting e Event Viewer.',
          },
        ],
      },
      usageExamples: [
        'Criar via PowerShell uma VM Gen 2 no Hyper-V com disco VHDX fixo, VLAN segregada e Dynamic Memory desativada para hospedar SQL Server.',
        'Publicar uma API Python/Node em Ubuntu Linux gerida por `systemd` atrás de Nginx com TLS.',
      ],
      codeExamples: [
        {
          title: 'Hyper-V & Gestão de VM (PowerShell) — Criar VM Gen 2 Segura',
          language: 'powershell',
          explanation:
            'Cria VM Hyper-V Generation 2 ligada a um vSwitch interno/VLAN, com Secure Boot ativado e memória fixa para estabilidade.',
          code: `$vmName = "VM-APP-PRD-01"
$vhdPath = "D:\\HyperV\\VHDX\\$vmName.vhdx"

New-VM -Name $vmName -Generation 2 -MemoryStartupBytes 8GB -NewVHDPath $vhdPath \`
       -NewVHDSizeBytes 80GB -SwitchName "vSwitch-Producao-App"

Set-VMProcessor -VMName $vmName -Count 4
Set-VMMemory -VMName $vmName -DynamicMemoryEnabled $false
Set-VMFirmware -VMName $vmName -EnableSecureBoot On -SecureBootTemplate "MicrosoftUEFICertificateAuthority"
Set-VM -Name $vmName -AutomaticStartAction StartIfRunning -AutomaticStopAction ShutDown -CheckpointType Production

Get-VM -Name $vmName | Select-Object Name, Generation, State, CPUUsage, MemoryAssigned`,
        },
        {
          title: 'Linux Deployment — Unit File systemd Hardened (/etc/systemd/system/portal-api.service)',
          language: 'ini',
          explanation:
            'Mantém a aplicação em execução com utilizador não-privilegiado, reinício automático e confinamento básico.',
          code: `[Unit]
Description=API Portal Publico
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=portalapp
Group=portalapp
WorkingDirectory=/opt/portal-api
EnvironmentFile=/etc/portal-api/env
ExecStart=/opt/portal-api/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
MemoryMax=1G

[Install]
WantedBy=multi-user.target`,
        },
        {
          title: 'Windows Server IIS — App Pool Isolado & Validação HTTPS (PowerShell)',
          language: 'powershell',
          explanation:
            'Configura um Application Pool dedicado com identidade mínima e valida o estado do serviço IIS.',
          code: `Import-Module WebAdministration
$poolName = "Pool-PortalPublico"

if (-not (Test-Path "IIS:\\AppPools\\$poolName")) {
    New-WebAppPool -Name $poolName | Out-Null
}
Set-ItemProperty "IIS:\\AppPools\\$poolName" -Name "managedRuntimeVersion" -Value ""
Set-ItemProperty "IIS:\\AppPools\\$poolName" -Name "processModel.identityType" -Value "ApplicationPoolIdentity"
Set-ItemProperty "IIS:\\AppPools\\$poolName" -Name "recycling.periodicRestart.time" -Value "04:00:00"

Restart-WebAppPool -Name $poolName
Get-WebAppPoolState -Name $poolName`,
        },
      ],
      comparisonTable: {
        title: 'Hyper-V VMs vs. Contentores Docker em Ambientes Institucionais',
        headers: ['Critério', 'VM Hyper-V', 'Contentor Docker'],
        rows: [
          ['Isolamento', 'Hipervisor + Kernel próprio por VM', 'Namespaces/cgroups (kernel partilhado)'],
          ['Tempo de Arranque', '30–90 segundos', 'Menos de 2 segundos'],
          ['Sistemas Operativos', 'Misto (Windows Server e Linux)', 'Tipicamente Linux (ou Windows matching)'],
          ['Caso Ideal', 'SQL Server, AD, isolamento forte, legados', 'APIs, microsserviços, CI/CD, escalabilidade'],
        ],
      },
      advantages: [
        'Automatizar Hyper-V, Linux e Windows Server reduz drasticamente erros de configuração e acelera recuperação após falhas.',
      ],
      limitations: [
        'Manter VMs sem inventário, patching ou limites de snapshots conduz rapidamente a degradação de desempenho (*VM sprawl*).',
      ],
      bestPractices: [
        'Documentar sempre VLANs, portas, certificados e datas de expiração de cada serviço publicado.',
        'Preferir scripts idempotentes (PowerShell / Bash / Ansible) em vez de cliques manuais em múltiplos servidores.',
      ],
      enterpriseUseCases: [
        'Operação híbrida de datacenters locais Hyper-V combinados com serviços contentorizados em Linux.',
      ],
      relatedTechnologies: [
        { name: 'Windows Admin Center · Ansible · Nginx · Failover Clustering', relationship: 'Gestão centralizada, automação e alta disponibilidade.' },
      ],
      callouts: [
        {
          variant: 'warning',
          title: 'Checkpoints / Snapshots Hyper-V NÃO são backups',
          content:
            'Snapshots residem no mesmo storage da VM e provocam crescimento de ficheiros `.avhdx` e perda de performance de disco se ficarem abertos semanas. Utilize-os apenas como rede rápida pré-patch e elimine em < 48–72 horas.',
        },
        {
          variant: 'best-practice',
          title: 'Patching coordenado Linux & Windows Server',
          content:
            'Mantenha janelas mensais de manutenção com inventário prévio, validação de espaço em disco (`/boot`, `/var`, `C:\\`), backup recente verificado e verificação pós-reboot dos serviços (`systemctl --failed` / `Get-Service`).',
        },
      ],
      summary: [
        'A base sólida de deployment assenta em VMs Hyper-V padronizadas, serviços Linux (`systemd` + Nginx) endurecidos e Windows Server (IIS + PowerShell) automatizado.',
      ],
    },
    {
      id: 'mod24-cap05',
      number: '05',
      title: 'Segurança e Conformidade — a) Segurança Aplicacional & b) RGPD / Segurança Pública',
      subtitle:
        'Mitigação prática de vulnerabilidades (OWASP Top 10) e implementação técnica de conformidade com o RGPD e normas de segurança pública.',
      definition: [
        'A **segurança aplicacional (AppSec)** protege o código, APIs e dados contra exploração maliciosa através de desenho seguro (*Security by Design*) e validação contínua.',
        'A **conformidade com o RGPD** e normas de segurança pública (ex.: **Quadro Nacional de Referência para a Cibersegurança — QNRCS**, **NIS2** e **ISO/IEC 27001**) transforma obrigações legais em controlos técnicos verificáveis e evidências de auditoria.',
      ],
      theory: [
        'Na Administração Pública, uma vulnerabilidade simples (ex.: IDOR que expõe processos de outro cidadão via `?id=1042`) traduz-se simultaneamente num incidente técnico grave e numa violação de dados pessoais notificável em **72 horas** à autoridade de controlo (ex.: CNPD).',
        'Por isso, segurança e privacidade têm de estar embutidas na arquitetura: consultas parametrizadas, autorização verificada no servidor em cada pedido, minimização de dados, pseudonimização, cifragem e logs auditáveis sem exposição desnecessária de PII.',
      ],
      technicalDetails: [
        {
          id: 'mod24-cap05-sub01',
          title: 'a) Mitigação de Vulnerabilidades Aplicacionais (OWASP Top 10)',
          content: [
            '**Injeção (SQLi / Command Injection):** Utilize exclusivamente *prepared statements* / queries parametrizadas e valide tipos/listas permitidas. Nunca concatene strings de utilizador em SQL ou comandos de shell.',
            '**Broken Access Control / IDOR:** Em cada endpoint, valide no servidor se o utilizador autenticado tem permissão explícita para aquele registo/unidade orgânica (não confie apenas em botões ocultos no frontend).',
            '**XSS & CSRF:** Aplique *output encoding* automático do framework, cabeçalho **Content-Security-Policy (CSP)**, cookies `HttpOnly; Secure; SameSite=Lax/Strict` e tokens anti-CSRF quando aplicável.',
            '**Configuração & Segredos:** Remova *stack traces* de erros em produção, ative `Strict-Transport-Security` (HSTS), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` e rate limiting em endpoints de autenticação e formulários públicos.',
          ],
        },
        {
          id: 'mod24-cap05-sub02',
          title: 'a) Verificação Contínua: SAST, SCA, DAST & SBOM',
          content: [
            '**SAST & Secret Scanning:** Corre análise estática no Pull Request (ex.: Bandit/Semgrep/Roslyn) e deteção de tokens antes do merge.',
            '**SCA (Dependências) & SBOM:** Audite bibliotecas de terceiros (`trivy`, `pip-audit`, `dotnet list package --vulnerable`) e mantenha inventário SBOM para reagir rapidamente a novas CVEs críticas.',
            '**DAST em UAT:** Execute testes dinâmicos autorizados contra staging antes de grandes lançamentos.',
          ],
        },
        {
          id: 'mod24-cap05-sub03',
          title: 'b) Conformidade Técnica com o RGPD',
          content: [
            '**Princípios do Artigo 5.º:** Finalidade específica, **minimização de dados** (recolher apenas o estritamente necessário), exatidão, **limitação da conservação** (rotina automática de eliminação/anonimização findo o prazo legal) e integridade/confidencialidade.',
            '**Privacy by Design & Pseudonimização:** Separe identificadores diretos (NIF, CC, email, morada) dos dados analíticos; cifre colunas sensíveis e **nunca copie dados pessoais reais de produção para ambientes DEV/TEST** sem anonimização.',
            '**Direitos dos Titulares & AIPD:** Preveja mecanismos técnicos para acesso, retificação, portabilidade e apagamento (respeitando exceções legais de arquivo público) e realize **Avaliação de Impacto sobre a Proteção de Dados (AIPD/DPIA)** em sistemas de alto risco.',
          ],
        },
        {
          id: 'mod24-cap05-sub04',
          title: 'b) Normas de Segurança Pública, Rastreabilidade & Notificação 72h',
          content: [
            '**QNRCS / NIS2 / ISO 27001:** Inventário de ativos, classificação da informação, autenticação forte (MFA), segregação de funções, continuidade de negócio (DR testado) e gestão formal de fornecedores.',
            '**Logs Auditáveis & Minimização:** Registe *quem*, *quando*, *ação*, *resultado* e *ID interno do recurso* em armazenamento imutável (SIEM/WORM) — sem gravar passwords, tokens ou texto integral de documentos pessoais em logs.',
            '**Prontidão para Incidentes:** Mantenha playbook com fluxo claro de contenção, preservação forense e avaliação jurídica para cumprir o prazo de **72 horas** do Art. 33.º do RGPD e notificações ao centro nacional de cibersegurança.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo contínuo PDCA de governação, controlos técnicos, evidência auditável e melhoria contínua de segurança e privacidade.',
        ],
        diagramId: 'isms-iso27001-pdca',
        components: [
          {
            name: 'AppSec & OWASP Gate',
            role: 'Prepared statements, RBAC/ABAC no servidor, CSP/HSTS, SAST/SCA.',
            details: 'Bloqueia vulnerabilidades críticas antes de chegarem a produção.',
          },
          {
            name: 'Controlo Técnico RGPD',
            role: 'Minimização, pseudonimização, prazos de retenção e anonimização em DEV.',
            details: 'Operacionaliza o Art. 5.º e Art. 25.º (Privacy by Design).',
          },
          {
            name: 'Auditoria & Resposta 72h',
            role: 'Logs imutáveis sem PII + playbook de notificação CNPD / CSIRT.',
            details: 'Evidência pronta para auditorias QNRCS / NIS2 / ISO 27001.',
          },
        ],
      },
      usageExamples: [
        'Rever um endpoint de descarga de certidões para garantir que verifica tanto autenticação como titularidade do processo (eliminando IDOR).',
        'Automatizar mascaramento de NIF/email em logs de aplicação e limpeza programada de anexos após o prazo legal de conservação.',
      ],
      codeExamples: [
        {
          title: 'Prevenção de SQLi + Autorização Server-Side (IDOR) em Python',
          language: 'python',
          explanation:
            'Mostra o padrão seguro com query parametrizada e validação explícita de propriedade/permissão no servidor.',
          code: `def obter_pedido_seguro(conn, pedido_id: int, utilizador_id: int, perfil: str):
    """Consulta parametrizada + controlo de acesso por linha (anti-SQLi & anti-IDOR)."""
    with conn.cursor() as cur:
        if perfil in ("ADMIN_SERVICO", "AUDITOR_AUTORIZADO"):
            cur.execute(
                "SELECT pedido_id, numero_processo, estado FROM processos.pedido_cidadao WHERE pedido_id = %s",
                (pedido_id,),
            )
        else:
            cur.execute(
                """
                SELECT pedido_id, numero_processo, estado
                FROM processos.pedido_cidadao
                WHERE pedido_id = %s AND titular_id = %s
                """,
                (pedido_id, utilizador_id),
            )
        row = cur.fetchone()
    if row is None:
        raise PermissionError("Recurso inexistente ou sem autorizacao.")
    return row`,
        },
        {
          title: 'Mascaramento de PII em Logs & Política RGPD (Python)',
          language: 'python',
          explanation:
            'Redige automaticamente NIF, emails e números de telefone antes de escrever eventos em logs centrais/SIEM.',
          code: `import re

RE_EMAIL = re.compile(r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\\.[a-zA-Z0-9-.]+")
RE_NIF_PT = re.compile(r"\\b[1235689]\\d{8}\\b")

def sanitizar_para_log(mensagem: str) -> str:
    texto = RE_EMAIL.sub("[EMAIL_OMITIDO]", mensagem)
    texto = RE_NIF_PT.sub("[NIF_OMITIDO]", texto)
    return texto

print(sanitizar_para_log("Pedido do cidadao maria.silva@exemplo.pt NIF 212345678 concluido."))`,
        },
        {
          title: 'Política Declarativa de Retenção & Controlos RGPD/Segurança (YAML)',
          language: 'yaml',
          explanation:
            'Documenta prazos de conservação, base de licitude e controlos técnicos verificáveis em auditoria.',
          code: `rgpd_baseline:
  sistema: "Portal de Pedidos ao Cidadao"
  residencia_dados: "UE (Portugal / Regiao UE)"
  controlos:
    - dominio: "Minimização & Logs"
      regra: "Proibido gravar passwords, tokens ou NIF em claro nos logs aplicacionais"
      evidencia: "Filtro sanitizar_para_log() + testes unitarios CI"
    - dominio: "Conservacao (Art. 5.º e)"
      regra: "Anexos temporarios de rascunhos eliminados apos 30 dias"
      evidencia: "Job agendado de expurgo + registo de contagem sem PII"
    - dominio: "Notificacao Incidentes (Art. 33.º)"
      regra: "Avaliacao e comunicacao em ate 72h apos conhecimento de violacao"
      evidencia: "Playbook IR testado semestralmente"`,
        },
      ],
      comparisonTable: {
        title: 'Vulnerabilidade / Obrigação -> Controlo Técnico e Evidência',
        headers: ['Risco / Requisito', 'Impacto', 'Controlo Técnico', 'Evidência de Auditoria'],
        rows: [
          ['SQL Injection (OWASP A03)', 'Acesso/alteração total à base de dados', 'Queries parametrizadas + menor privilégio', 'SAST limpo + testes automatizados'],
          ['IDOR / Broken Access Control (A01)', 'Fuga de dados de outros cidadãos', 'Validação de autorização server-side / RLS', 'Testes de integração multi-utilizador'],
          ['PII exposta em logs ou DEV', 'Violação grave do RGPD', 'Sanitização automática + anonimização DEV', 'Amostra de logs + script masking'],
          ['Incidente sem rasto/prazo', 'Incumprimento Art. 33.º (72h)', 'Logs imutáveis + Playbook IR/CSIRT', 'Exercício de incidente documentado'],
        ],
      },
      advantages: [
        'Reduz drasticamente a probabilidade de fuga de dados pessoais e prepara o sistema para auditorias legais e certificações.',
      ],
      limitations: [
        'A conformidade RGPD não se resolve só com código: exige articulação contínua com o **EPD/DPO**, jurídico e áreas de negócio.',
      ],
      bestPractices: [
        'Envolver o EPD (Encarregado de Proteção de Dados) desde a fase de desenho quando o sistema envolve dados sensíveis ou IA.',
        'Ativar cabeçalhos HTTP defensivos (CSP, HSTS, `nosniff`) no reverse proxy e na aplicação.',
      ],
      enterpriseUseCases: [
        'Adequação técnica de portais de atendimento público ao RGPD, QNRCS e diretiva NIS2.',
      ],
      relatedTechnologies: [
        { name: 'OWASP ZAP · Trivy · Semgrep · ISO/IEC 27001 · QNRCS', relationship: 'Verificação automática e referenciais normativos.' },
      ],
      callouts: [
        {
          variant: 'warning',
          title: 'Prazo legal de 72 horas para notificação de violação de dados (Art. 33.º RGPD)',
          content:
            'Mantenha sempre um *playbook* de resposta a incidentes pronto com contactos do Encarregado de Proteção de Dados (EPD), equipa CSIRT/CNCS e capacidade de reconstruir rapidamente que dados e titulares foram afetados a partir de logs centralizados.',
        },
        {
          variant: 'best-practice',
          title: 'Mascaramento automático na fonte',
          content:
            'Configure filtros nos loggers e middleware API para nunca gravar passwords, tokens `Authorization`, cookies de sessão, NIF, CC ou IBAN em claro — nem em ambiente de Qualidade.',
        },
      ],
      summary: [
        'Segurança aplicacional sólida (anti-SQLi, anti-IDOR, SAST/SCA) e Privacy by Design (minimização, mascaramento de logs, retenção e prontidão 72h) são indissociáveis em serviços públicos.',
      ],
    },
    {
      id: 'mod24-cap06',
      number: '06',
      title: 'Inteligência Artificial na Administração Pública — Integração de Serviços & APIs',
      subtitle:
        'Aplicações individuais e práticas: i. Automatização de processos, ii. Assistentes virtuais, iii. Apoio à decisão e iv. Análise preditiva — com governação e supervisão humana.',
      definition: [
        'A integração de serviços e APIs de **Inteligência Artificial na Administração Pública** procura melhorar a rapidez, consistência e qualidade do serviço ao cidadão e do trabalho técnico interno — garantindo **transparência**, **proteção de dados (RGPD)**, **alinhamento com o EU AI Act** e **decisão final humana** em atos com impacto jurídico ou social.',
      ],
      theory: [
        'Uma integração responsável nunca expõe dados pessoais desnecessários a APIs externas nem deixa um modelo generativo decidir sozinho sobre direitos de cidadãos. A arquitetura padrão passa por um **API Gateway de IA interno** que aplica minimização/mascaramento de PII, controlo de custos e timeouts, validação de saída estruturada (JSON Schema/Pydantic), registo auditável e encaminhamento para revisão humana sempre que a confiança seja baixa.',
      ],
      technicalDetails: [
        {
          id: 'mod24-cap06-sub01',
          title: 'i. Automatização de Processos (Triagem, IDP & Encaminhamento)',
          content: [
            '**Casos de Uso:** Leitura e extração estruturada de requerimentos, faturas e ofícios (OCR + LLM com *Structured Output*), classificação temática de pedidos em balcões digitais, validação prévia de anexos em falta e encaminhamento automático para a unidade orgânica correta.',
            '**Padrão Técnico:** Pipeline assíncrono (`Upload -> Antivírus -> OCR/Redação PII -> API IA com JSON Schema -> Regras determinísticas -> Fila do Técnico`).',
            '**Controlo de Qualidade:** Defina limiar mínimo de confiança (ex.: `confidence < 0.85` -> revisão humana obrigatória) e preserve ligação ao documento original para auditoria.',
          ],
        },
        {
          id: 'mod24-cap06-sub02',
          title: 'ii. Assistentes Virtuais (Atendimento ao Cidadão & Apoio Interno)',
          content: [
            '**Arquitetura RAG Oficial:** Em vez de depender de memória genérica do modelo, indexe legislação consolidada, regulamentos, FAQs e minutas oficiais em base vetorial com **controlo de versões e vigência**.',
            '**Citação Obrigatória & Honestidade:** Force o assistente a citar sempre a fonte oficial (artigo, link ou norma) e a responder *"Não encontrei base oficial suficiente; encaminhei para um técnico"* quando não existir evidência relevante.',
            '**Acessibilidade e Escalação:** Disponibilize linguagem clara, suporte multilingue (quando necessário) e botão visível de transferência imediata para atendimento humano.',
          ],
        },
        {
          id: 'mod24-cap06-sub03',
          title: 'iii. Apoio à Decisão Administrativa (Human-in-the-Loop)',
          content: [
            '**Casos de Uso:** Resumo estruturado de processos extensos com dezenas de pareceres, comparação de propostas técnicas face aos requisitos do caderno de encargos e verificação de consistência entre documentos submetidos.',
            '**Explicabilidade e Neutralidade:** A saída da IA apresenta **factos, excertos citados, prós/contras e pontos por esclarecer**, nunca emitindo veredictos vinculativos automáticos.',
            '**Responsabilidade Humana:** O técnico ou decisor humano lê as referências originais, valida ou corrige a síntese e assume a decisão final registada no processo administrativo.',
          ],
        },
        {
          id: 'mod24-cap06-sub04',
          title: 'iv. Análise Preditiva no Setor Público',
          content: [
            '**Casos de Uso:** Previsão de picos de procura em balcões de atendimento/centros de saúde para reforço de equipas, deteção estatística de anomalias em consumos de energia/água municipal ou em padrões de despesa/contratação, e planeamento de manutenção preventiva de infraestruturas.',
            '**Modelos Adequados e Auditáveis:** Para dados tabulares estruturados, privilegie modelos explicáveis e eficientes (regressão, *Gradient Boosting*, séries temporais) em vez de LLMs.',
            '**Monitorização de Deriva e Viés:** Acompanhe periodicamente métricas de erro (*MAE/RMSE*, *Precision/Recall*), verifique possível viés sobre grupos específicos e recalibre modelos com dados recentes.',
          ],
        },
        {
          id: 'mod24-cap06-sub05',
          title: 'Governação, EU AI Act & Integração Segura de APIs',
          content: [
            '**Residência de Dados & ZDR:** Para informação sensível, exija processamento em região UE com política contratual *Zero Data Retention* (sem treino com dados enviados) ou modelos alojados localmente/em cloud soberana.',
            '**Gate de Avaliação:** Antes de publicar alterações de prompts, modelos ou índices RAG, execute testes automáticos de exatidão, citações corretas, resistência a *prompt injection* e proteção de PII.',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura de plataforma corporativa de IA ligando canais de atendimento/backoffice a APIs internas governadas por gateway, guardrails, RAG e observabilidade.',
        ],
        diagramId: 'ai-product-hub-platform',
        components: [
          {
            name: 'AI Gateway & Filtro RGPD',
            role: 'Redação de PII, quotas, timeouts, fallback e auditoria de chamadas.',
            details: 'Impede envio de segredos ou identificadores desnecessários para APIs externas.',
          },
          {
            name: 'Base RAG Oficial + Modelos Preditivos',
            role: 'Fornece conhecimento normativo atualizado e previsões tabulares explicáveis.',
            details: 'Separa tarefas generativas (texto/citação) de previsão numérica.',
          },
          {
            name: 'Supervisão Humana (HITL)',
            role: 'Validação obrigatória em atos administrativos, baixa confiança ou exceções.',
            details: 'Cumpre transparência e responsabilidade exigidas no setor público.',
          },
        ],
      },
      usageExamples: [
        'Automatizar a triagem de pedidos de manutenção urbana (texto + fotografia) classificando urgência e departamento em segundos.',
        'Assistente interno de apoio a técnicos jurídicos/administrativos que pesquisa rapidamente circulares vigentes e apresenta o excerto exato citado.',
        'Previsão semanal do volume de atendimentos presenciais para ajustar escalas de pessoal e reduzir filas.',
      ],
      codeExamples: [
        {
          title: 'i. Automatização de Processos — Triagem Estruturada com Redação PII (Python)',
          language: 'python',
          explanation:
            'Remove PII antes de encaminhar para uma API de IA, devolve contrato JSON estruturado e encaminha para revisão humana quando a confiança é insuficiente.',
          code: `import json
import re

def preparar_texto_sem_pii(texto: str) -> str:
    texto = re.sub(r"\\b[1235689]\\d{8}\\b", "[NIF]", texto)
    texto = re.sub(r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\\.[a-zA-Z0-9-.]+", "[EMAIL]", texto)
    return texto

def triagem_processo(texto_bruto: str) -> dict:
    texto_limpo = preparar_texto_sem_pii(texto_bruto)
    t = texto_limpo.lower()
    if "iluminacao" in t or "candeeiro" in t or "buraco" in t:
        categoria, unidade, conf = "ESPACO_PUBLICO", "DIV_MANUTENCAO", 0.91
    elif "licenca" in t or "obra" in t:
        categoria, unidade, conf = "URBANISMO", "DIV_LICENCIAMENTO", 0.88
    else:
        categoria, unidade, conf = "INDEFINIDO", "TRIAGEM_HUMANA", 0.55

    return {
        "texto_enviado_api": texto_limpo,
        "categoria": categoria,
        "unidade_destino": unidade,
        "confianca": conf,
        "revisao_humana_obrigatoria": conf < 0.85,
    }

print(json.dumps(triagem_processo("Pedido do NIF 212345678 sobre candeeiro apagado na rua."), ensure_ascii=False, indent=2))`,
        },
        {
          title: 'ii. & iii. Assistente RAG / Apoio à Decisão — Validador de Citação Oficial (Python)',
          language: 'python',
          explanation:
            'Garante que nenhuma resposta gerada pelo assistente ou síntese de decisão é mostrada sem citar um documento oficial vigente.',
          code: `def validar_resposta_assistente(resposta: dict, fontes_vigentes: set[str]) -> dict:
    citacoes = resposta.get("citacoes", [])
    citacoes_validas = [c for c in citacoes if c in fontes_vigentes]
    if not citacoes_validas:
        return {
            "aprovado": False,
            "mensagem_final": "Nao foi encontrada base documental vigente suficiente. Encaminhar para apoio tecnico humano.",
            "acao": "ESCALAR_HUMANO",
        }
    return {
        "aprovado": True,
        "mensagem_final": resposta["texto"],
        "fontes_verificadas": citacoes_validas,
        "aviso": "Sintese de apoio — a decisao administrativa compete sempre ao servico competente.",
    }

print(validar_resposta_assistente(
    {"texto": "O prazo de resposta geral e de 10 dias uteis.", "citacoes": ["CPA-Art-86"]},
    {"CPA-Art-86", "DL-135-99"},
))`,
        },
        {
          title: 'iv. Análise Preditiva — Previsão Simples de Procura de Atendimento (Python)',
          language: 'python',
          explanation:
            'Calcula média móvel ponderada + margem de segurança para antecipar picos semanais em balcões de atendimento ao cidadão.',
          code: `historico_pedidos = [410, 435, 460, 490, 520, 545]  # últimas 6 semanas

def prever_proxima_semana(serie: list[int]) -> dict:
    pesos = [0.05, 0.08, 0.12, 0.18, 0.25, 0.32]
    previsao = sum(v * p for v, p in zip(serie[-6:], pesos))
    alerta_pico = previsao >= max(serie[-4:]) * 0.98
    return {
        "previsao_atendimentos": round(previsao),
        "faixa_planeamento": [round(previsao * 0.92), round(previsao * 1.10)],
        "recomendar_reforco_balcao": alerta_pico,
    }

print(prever_proxima_semana(historico_pedidos))`,
        },
      ],
      comparisonTable: {
        title: 'As 4 Aplicações de IA na Administração Pública — Integração, Risco e Controlo',
        headers: ['Aplicação', 'Tipo de API / Modelo', 'Dados Tipicamente Usados', 'Controlo Obrigatório'],
        rows: [
          ['i. Automatização de processos', 'OCR + LLM Structured Output / Regras', 'Requerimentos, PDFs, emails de entrada', 'Redação PII + revisão se confiança < 0.85'],
          ['ii. Assistentes virtuais', 'RAG (Vector DB) + LLM via Gateway', 'Legislação, regulamentos e FAQs públicas', 'Citação obrigatória + fallback humano'],
          ['iii. Apoio à decisão', 'LLM síntese/comparação + citações', 'Pareceres internos e propostas técnicas', 'Human-in-the-Loop (decisão final humana)'],
          ['iv. Análise preditiva', 'ML tabular / Séries temporais', 'Histórico agregado/anonimizado de pedidos', 'Monitorização de deriva e auditoria de viés'],
        ],
      },
      advantages: [
        'Acelera triagem documental, melhora acessibilidade da informação oficial e antecipa picos de procura mantendo responsabilidade pública humana.',
      ],
      limitations: [
        'Modelos generativos podem alucinar se não estiverem ancorados em fontes oficiais (RAG) e modelos preditivos degradam se o contexto social mudar sem retreino.',
      ],
      bestPractices: [
        'Informar sempre de forma clara quando o cidadão está a interagir com um sistema de IA.',
        'Separar modelos tabulares explicáveis (previsão) de modelos generativos (texto/resumo) em vez de usar LLMs para tudo.',
        'Manter registo auditável de versão do modelo, prompt, fontes citadas e validação humana.',
      ],
      enterpriseUseCases: [
        'Modernização do atendimento ao cidadão, triagem documental automática, apoio jurídico-administrativo e planeamento operacional baseado em dados.',
      ],
      relatedTechnologies: [
        { name: 'FastAPI · Pydantic · RAG / pgvector · Scikit-Learn · EU AI Act', relationship: 'Integração segura, grounding documental, previsão tabular e conformidade.' },
      ],
      callouts: [
        {
          variant: 'warning',
          title: 'Art. 22.º RGPD & Sistemas de Alto Risco (EU AI Act)',
          content:
            'Na Administração Pública, decisões com efeito jurídico ou impacto significativo (ex.: atribuição de apoios, admissões, avaliação de risco social) **não podem ser puramente automatizadas**: exigem revisão humana significativa, explicabilidade, avaliação de impacto (AIPD/DPIA) e via clara de contestação.',
        },
        {
          variant: 'best-practice',
          title: 'Regra prática de seleção: ML tabular vs. LLM',
          content:
            'Use **ML tabular explicável** (ex.: Regressão Logística, LightGBM, séries temporais) para **análise preditiva** numérica; reserve **LLMs + RAG** para síntese, triagem textual e assistentes virtuais com citação obrigatória de fontes oficiais.',
        },
      ],
      summary: [
        'A IA na Administração Pública entrega valor sustentável quando combina APIs governadas (filtro RGPD + citações + limites) nos 4 casos — automatização, assistentes, apoio à decisão e previsão — sempre com supervisão humana.',
      ],
    },
  ],
};
