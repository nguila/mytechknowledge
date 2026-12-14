import { ChapterEnrichmentMap } from './types';

export const enrichM07_09: ChapterEnrichmentMap = {
  // =========================================================================
  // MÓDULO 07 — BUSINESS INTELLIGENCE
  // =========================================================================
  'mod07-cap01': {
    extraSubtopics: [
      {
        id: 'mod07-cap01-ext01',
        title: 'Teoria da Perceção Pré-Atentiva e Rácio Dados-Tinta (Data-Ink Ratio)',
        content: [
          'Os atributos pré-atentivos — comprimento, posição 2D, matiz de cor e espessura — são processados pelo córtex visual humano em menos de 200 milissegundos antes da leitura consciente. Usar posição ao longo de uma escala comum (gráficos de barras ou linhas) produz estimativas quantitativas muito mais precisas do que ângulos ou áreas (gráficos circulares ou treemaps).',
          'Seguindo Edward Tufte, maximizar o *Data-Ink Ratio* significa remover grelhas pesadas, bordas 3D, sombras decorativas e legendas redundantes para que cada pixel reforce diretamente a compreensão da tendência ou desvio.',
        ],
      },
      {
        id: 'mod07-cap01-ext02',
        title: 'Acessibilidade Visual e Escalas para Daltonismo',
        content: [
          'Aproximadamente 8% dos homens apresentam algum grau de daltonismo vermelho-verde (deuteranopia/protanopia). Codificar estados críticos apenas com semáforos verde/vermelho torna os gráficos ilegíveis para parte dos utilizadores.',
          'Boas práticas recomendam paletas seguras (como Okabe-Ito, Viridis ou azul vs. laranja), reforçadas por codificação dupla através de ícones, padrões de traço ou rótulos diretos.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Query Analítica de Preparação para Gráfico de Pareto (80/20) em SQL',
        language: 'sql',
        code: `WITH category_sales AS (
  SELECT category_name,
         SUM(net_revenue) AS revenue
  FROM gold.fact_sales s
  JOIN gold.dim_product p ON s.product_sk = p.product_sk
  GROUP BY category_name
)
SELECT category_name,
       revenue,
       ROUND(100.0 * SUM(revenue) OVER (ORDER BY revenue DESC)
             / SUM(revenue) OVER (), 2) AS pct_acumulada
FROM category_sales
ORDER BY revenue DESC;`,
        explanation:
          'Consulta SQL utilizando Window Functions para calcular percentagem acumulada destinada a gráficos de Pareto na camada de visualização.',
      },
    ],
  },
  'mod07-cap02': {
    extraSubtopics: [
      {
        id: 'mod07-cap02-ext01',
        title: 'Arquitetura Semântica, Live Query vs. Import/Extract Mode',
        content: [
          'O modo *Import/Extract* (ex.: Power BI VertiPaq ou Tableau Hyper) carrega snapshots colunares comprimidos em memória RAM garantindo sub-segundo de resposta ao utilizador sem sobrecarregar o warehouse por cada clique de filtro.',
          'O modo *DirectQuery/Live* consulta diretamente motores velozes (ClickHouse, BigQuery BI Engine, Snowflake) e é obrigatório quando existem requisitos de frescura em tempo real ou volumes acima de centenas de gigabytes.',
        ],
      },
      {
        id: 'mod07-cap02-ext02',
        title: 'Padrão Arquitetural DAR (Dashboard -> Analysis -> Reporting)',
        content: [
          'Dashboards eficazes organizam a navegação de topo para a base: o topo (*Dashboard*) exibe 4 a 6 KPIs globais de exceção; o nível intermédio (*Analysis*) permite segmentação cruzada por dimensão; e o nível inferior ou drill-through (*Reporting*) entrega tabelas granulares exportáveis apenas sob demanda.',
          'Evitar tabelas com 50.000 linhas abertas no carregamento inicial reduz drasticamente consumo de memória no browser e tempo de renderização.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Especificação Declarativa de Dashboard-as-Code (Grafana JSON Simplificado)',
        language: 'json',
        code: `{
  "title": "Executivo — Conversão & Latência Checkout",
  "refresh": "1m",
  "time": { "from": "now-24h", "to": "now" },
  "templating": {
    "list": [
      { "name": "country", "type": "query", "multi": true, "includeAll": true }
    ]
  },
  "panels": [
    { "id": 1, "type": "stat", "title": "Receita 24h (EUR)", "gridPos": { "h": 4, "w": 6, "x": 0, "y": 0 } },
    { "id": 2, "type": "timeseries", "title": "Pedidos por Minuto", "gridPos": { "h": 8, "w": 18, "x": 6, "y": 0 } }
  ]
}`,
        explanation:
          'Estrutura declarativa versionável em Git para definir grelha de painéis, variáveis globais de filtro e intervalo de atualização automática.',
      },
    ],
  },
  'mod07-cap03': {
    extraSubtopics: [
      {
        id: 'mod07-cap03-ext01',
        title: 'Pirâmide Invertida (SCQA) em Apresentações Executivas de Dados',
        content: [
          'Relatórios orientados à decisão invertem a ordem da investigação técnica: começam pela conclusão acionável e impacto financeiro (o *quê* e o *porquê agora*), seguindo o enquadramento *Situação -> Complicação -> Questão -> Resposta (SCQA)* de Barbara Minto.',
          'Os detalhes metodológicos, intervalos de confiança e exceções de limpeza ficam documentados em apêndice ou tooltips para auditoria sem distrair a narrativa principal.',
        ],
      },
      {
        id: 'mod07-cap03-ext02',
        title: 'Uso Estratégico de Cor Focal vs. Cinzento Neutro (De-emphasizing)',
        content: [
          'Num gráfico com 12 categorias ou séries temporais, atribuir 12 cores vibrantes gera o efeito "esparguete" onde nada se destaca. A técnica mais eficaz consiste em pintar 11 séries de cinzento suave e destacar apenas a série foco com uma cor de alto contraste.',
          'Esta hierarquia visual guia imediatamente o olhar do decisor para a anomalia ou oportunidade descrita no título declarativo.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Query de Deteção Automática de Variação e Anotação Narrativa (SQL)',
        language: 'sql',
        code: `WITH daily AS (
  SELECT metric_date,
         revenue_eur,
         AVG(revenue_eur) OVER (ORDER BY metric_date ROWS BETWEEN 28 PRECEDING AND 1 PRECEDING) AS avg_28d,
         STDDEV(revenue_eur) OVER (ORDER BY metric_date ROWS BETWEEN 28 PRECEDING AND 1 PRECEDING) AS sd_28d
  FROM gold.daily_kpis
)
SELECT metric_date,
       revenue_eur,
       ROUND(avg_28d, 2) AS baseline_28d,
       CASE
         WHEN revenue_eur < avg_28d - 2 * sd_28d THEN 'ALERTA: Queda > 2 desvios-padrão'
         WHEN revenue_eur > avg_28d + 2 * sd_28d THEN 'DESTAQUE: Pico > 2 desvios-padrão'
         ELSE 'Normal'
       END AS anotacao_automatica
FROM daily
ORDER BY metric_date DESC
LIMIT 14;`,
        explanation:
          'Geração automática de anotações contextuais baseada em média móvel e desvio-padrão de 28 dias para alimentar destaques narrativos em dashboards.',
      },
    ],
  },
  'mod07-cap04': {
    extraSubtopics: [
      {
        id: 'mod07-cap04-ext01',
        title: 'Leading Indicators vs. Lagging Indicators em Árvores de KPIs',
        content: [
          '*Lagging indicators* (ex.: receita trimestral, churn anual) medem resultados já consolidados quando já é tarde para reagir no trimestre corrente. *Leading indicators* (ex.: taxa de ativação aos 7 dias, SLA de suporte, velocidade de funil) antecipam tendências futuras permitindo intervenção rápida.',
          'Uma árvore de métricas (*Metric Tree* / Driver Tree) decompõe matematicamente o indicador de topo nos seus fatores acionáveis (Receita = Tráfego × Conversão × Ticket Médio).',
        ],
      },
      {
        id: 'mod07-cap04-ext02',
        title: 'Prevenção de Lei de Goodhart e Alinhamento com Guardrail Metrics',
        content: [
          'Segundo a Lei de Goodhart, "quando uma métrica passa a ser um alvo, deixa de ser uma boa métrica". Otimizar isoladamente o número de tickets fechados por hora incentiva encerramentos prematuros que destroem a satisfação do cliente.',
          'Por isso, cada KPI primário deve vir emparelhado com uma *Guardrail Metric* (ex.: Tempo Médio de Atendimento emparelhado com Taxa de Reabertura e CSAT).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Medida DAX Parametrizada de Variação YoY e Desvio de Meta (Power BI / DAX)',
        language: 'text',
        code: `Receita YoY % =
VAR ReceitaAtual = [Total Receita EUR]
VAR ReceitaAnoAnterior = CALCULATE([Total Receita EUR], SAMEPERIODLASTYEAR(dim_date[full_date]))
RETURN
DIVIDE(ReceitaAtual - ReceitaAnoAnterior, ReceitaAnoAnterior, BLANK())

Estado Meta KPI =
VAR Desvio = [Total Receita EUR] - [Meta Receita EUR]
RETURN
IF(ISBLANK([Meta Receita EUR]), BLANK(), IF(Desvio >= 0, "Acima da Meta", "Abaixo da Meta"))`,
        explanation:
          'Expressões DAX seguras utilizando `DIVIDE()` e `SAMEPERIODLASTYEAR()` para evitar divisões por zero e calcular aderência à meta de KPIs.',
      },
    ],
  },
  'mod07-cap05': {
    extraSubtopics: [
      {
        id: 'mod07-cap05-ext01',
        title: 'Estratégias de Cache, Pre-Aggregations e Latência Alvo por Tipo de Painel',
        content: [
          'Dashboards estratégicos aceitam atualização diária ou horária, permitindo usar tabelas materializadas pré-agregadas e caches agressivas que mantêm o custo de compute previsível.',
          'Dashboards operacionais (ex.: NOC, logística em tempo real, controlo de fraude) requerem frescura inferior a 1 minuto, apoiando-se em bases em memória ou stores OLAP de streaming como Apache Pinot, ClickHouse ou Apache Druid.',
        ],
      },
      {
        id: 'mod07-cap05-ext02',
        title: 'Row-Level Security (RLS) e Gestão de Concorrência em Picos Matinais',
        content: [
          'Às 09:00 de segunda-feira, centenas de gestores regionais abrem simultaneamente os painéis operacionais. Sem caching partilhado ou filas de execução adequadas, o warehouse sofre picos de concorrência (*thundering herd*).',
          'Implementar *Row-Level Security* por grupo de território mantendo resultados cacheados por perfil evita recalcular a mesma agregação centenas de vezes.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Materialized View Incremental no ClickHouse para Painéis Operacionais (SQL)',
        language: 'sql',
        code: `CREATE TABLE ops_orders_1m_agg (
  minute_bucket DateTime,
  region LowCardinality(String),
  orders_count AggregateFunction(count, UInt64),
  revenue_sum AggregateFunction(sum, Decimal(18, 2))
) ENGINE = AggregatingMergeTree()
ORDER BY (region, minute_bucket);

CREATE MATERIALIZED VIEW mv_ops_orders_1m TO ops_orders_1m_agg AS
SELECT toStartOfMinute(created_at) AS minute_bucket,
       region,
       countState(order_id) AS orders_count,
       sumState(amount_eur) AS revenue_sum
FROM raw_orders_kafka
GROUP BY region, minute_bucket;`,
        explanation:
          'Uso de `AggregatingMergeTree` e `Materialized View` no ClickHouse para manter métricas operacionais ao minuto em tempo real com custo mínimo de consulta.',
      },
    ],
  },
  'mod07-cap06': {
    extraSubtopics: [
      {
        id: 'mod07-cap06-ext01',
        title: 'Design Mobile-First vs. Desktop e Limite de Densidade Cognitiva',
        content: [
          'Empilhar 15 gráficos numa única página obriga a scroll excessivo e cria fadiga cognitiva. Limitar cada vista a no máximo 5 a 7 componentes visuais alinhados numa grelha consistente de 12 colunas melhora drasticamente a compreensão.',
          'Para consumo executivo em telemóvel, layouts responsivos rearranjam apenas os cartões de resumo e tendências principais em coluna única, escondendo tabelas detalhadas.',
        ],
      },
      {
        id: 'mod07-cap06-ext02',
        title: 'Rastreabilidade: Carimbo de Última Atualização, Glossário e Tooltips Contextuais',
        content: [
          'A perda de confiança em dados de BI nasce frequentemente da dúvida sobre a frescura ou fórmula de cálculo de um número. Exibir permanentemente o timestamp da última carga concluída com sucesso (`Dados atualizados às 08:15 UTC`) elimina dezenas de tickets de suporte.',
          'Tooltips ricos contextualizados explicam a fórmula exata do indicador (por exemplo, se o cancelamento exclui reembolsos parciais) diretamente no ponto de consumo.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Consulta de Metadados de Frescura para Exposição em Cabeçalho de Relatório (SQL)',
        language: 'sql',
        code: `-- Tabela leve consultada pelo cabeçalho de todos os dashboards para mostrar estado da carga
SELECT dataset_name,
       last_completed_at AT TIME ZONE 'Europe/Lisbon' AS atualizado_em_lisboa,
       ROUND(EXTRACT(EPOCH FROM (NOW() - last_completed_at)) / 60.0, 1) AS atraso_minutos,
       CASE WHEN (NOW() - last_completed_at) <= INTERVAL '90 minutes' THEN 'OK' ELSE 'ATRASADO' END AS estado_sla
FROM governance.pipeline_freshness_status
WHERE dataset_name IN ('fact_sales', 'fact_inventory');`,
        explanation:
          'Padrão de transparência operacional que alimenta o indicador de atualização e conformidade de SLA no cabeçalho dos dashboards corporativos.',
      },
    ],
  },
  'mod07-cap07': {
    extraSubtopics: [
      {
        id: 'mod07-cap07-ext01',
        title: 'Paradoxo de Simpson e Armadilhas de Agregação de Taxas',
        content: [
          'O *Paradoxo de Simpson* ocorre quando uma tendência visível em todos os grupos segmentados isoladamente (por exemplo, segmento A e segmento B melhoram conversão) se inverte quando os dados são agregados num total único devido a uma mudança na proporção de volume entre grupos.',
          'Combater este fenómeno exige decompor métricas globais por mix de segmento (*mix-effect analysis*) antes de tirar conclusões causais.',
        ],
      },
      {
        id: 'mod07-cap07-ext02',
        title: 'Significância Estatística, Tamanho de Amostra e Sazonalidade',
        content: [
          'Comparar apenas o dia de hoje com ontem ignora a sazonalidade semanal forte do retalho e B2B (segunda-feira vs. domingo). Comparações válidas cruzam dias equivalentes da semana (*DoW*) ou janelas de 28 dias.',
          'Em experiências A/B ou variações em subgrupos pequenos, calcular intervalos de confiança impede celebrar oscilações de ruído aleatório.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Análise de Efeito Mix (Segment Breakdown) para Evitar Paradoxo de Simpson (SQL)',
        language: 'sql',
        code: `WITH periodo AS (
  SELECT CASE WHEN event_date >= CURRENT_DATE - 7 THEN 'Atual' ELSE 'Anterior' END AS janela,
         channel,
         COUNT(*) AS sessoes,
         SUM(converted) AS conversoes
  FROM gold.web_sessions
  WHERE event_date >= CURRENT_DATE - 14
  GROUP BY 1, 2
)
SELECT channel,
       MAX(CASE WHEN janela = 'Anterior' THEN ROUND(100.0 * conversoes / sessoes, 2) END) AS conv_anterior_pct,
       MAX(CASE WHEN janela = 'Atual' THEN ROUND(100.0 * conversoes / sessoes, 2) END) AS conv_atual_pct,
       MAX(CASE WHEN janela = 'Atual' THEN sessoes END) AS sessoes_atual
FROM periodo
GROUP BY channel
ORDER BY sessoes_atual DESC;`,
        explanation:
          'Segmentação por canal comparando dois períodos equivalentes lado a lado para identificar se variações na média global resultam de mudança de mix.',
      },
    ],
  },
  'mod07-cap08': {
    extraSubtopics: [
      {
        id: 'mod07-cap08-ext01',
        title: 'Tipos de Métricas Prometheus: Counter, Gauge, Histogram e Summary',
        content: [
          'Compreender a semântica de cada tipo evita gráficos errados: *Counters* só crescem monotonicamente (ex.: `http_requests_total`) e devem ser sempre consultados via `rate()` ou `increase()`; *Gauges* sobem e descem (uso de RAM, conexões ativas).',
          'Para latências, *Histograms* agregam observações em buckets cumulativos (`_bucket`), permitindo calcular quantis rigorosos (`histogram_quantile(0.99, ...)`) agregáveis entre múltiplos pods, ao contrário de *Summaries* calculados no cliente.',
        ],
      },
      {
        id: 'mod07-cap08-ext02',
        title: 'OpenTelemetry Context Propagation e Sampling de Traces',
        content: [
          'Num sistema distribuído com milhares de pedidos por segundo, gravar 100% dos *traces* completos torna-se proibitivo em armazenamento. Políticas de *Head-based Sampling* amostram na entrada (ex.: 5% do tráfego), enquanto *Tail-based Sampling* no OpenTelemetry Collector analisa o trace completo e retém 100% dos traces com erros HTTP 5xx ou latência acima do limiar SLO.',
          'Injetar `trace_id` e `span_id` nos logs JSON permite saltar com um clique em Grafana do pico de erro no Prometheus para o trace no Tempo e os logs exatos no Loki.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Diagnóstico de Cardinalidade Explosiva e Scraping Prometheus via CLI / PromQL',
        language: 'promql',
        code: `# Identificar os 10 nomes de métricas com maior número de séries temporais ativas (risco de OOM no Prometheus)
topk(10, count by (__name__) ({__name__=~".+"}))

# Detetar targets de scrape em falha (up == 0)
up == 0`,
        explanation:
          'Consultas PromQL essenciais para auditar cardinalidade excessiva de labels (ex.: user_id em métricas) e localizar endpoints de métricas indisponíveis.',
      },
    ],
  },
  'mod07-cap09': {
    extraSubtopics: [
      {
        id: 'mod07-cap09-ext01',
        title: 'Recording Rules Prometheus e Multi-Window Burn Rate Alerts',
        content: [
          'Painéis Grafana que executam `histogram_quantile(0.99, sum by (le)(rate(...[5m])))` sobre milhares de séries temporais tornam-se lentos ao abrir janelas de 30 dias. *Recording Rules* pré-calculam estas expressões periodicamente no servidor Prometheus.',
          'Alertas modernos baseados em SLO utilizam *Multi-Window Burn Rate* (ex.: alerta crítico se 2% do Error Budget mensal for queimado em 1 hora E nos últimos 5 minutos), eliminando falsos positivos de picos momentâneos.',
        ],
      },
      {
        id: 'mod07-cap09-ext02',
        title: 'Correlação LogQL (Loki) e Exemplars do Prometheus para Tempo',
        content: [
          '*Exemplars* ligam um ponto estatístico num gráfico Prometheus ao `trace_id` de um pedido real que contribuiu para aquele bucket do histograma, transformando métricas agregadas em acesso direto ao diagnóstico granular.',
          'Em Grafana Loki, consultas LogQL (`{app="checkout"} | json | status >= 500 | line_format ...`) extraem métricas instantâneas diretamente a partir de logs estruturados sem indexar todo o texto completo.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Grupo de Recording Rules e Alerta SLO Burn-Rate em Prometheus (YAML)',
        language: 'yaml',
        code: `groups:
  - name: api_slo_rules
    rules:
      - record: job:http_errors:ratio_rate5m
        expr: |
          sum(rate(http_requests_total{status=~"5.."}[5m]))
          /
          sum(rate(http_requests_total[5m]))
      - alert: HighErrorBudgetBurn
        expr: job:http_errors:ratio_rate5m > (14.4 * 0.001)
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Consumo acelerado de Error Budget (14.4x para SLO 99.9%)"`,
        explanation:
          'Configuração declarativa Prometheus unindo pré-agregação via recording rule e alerta rápido de queima de Error Budget.',
      },
    ],
  },
  'mod07-cap10': {
    extraSubtopics: [
      {
        id: 'mod07-cap10-ext01',
        title: 'Integração Headless BI: APIs SQL/GraphQL para Múltiplos Consumidores',
        content: [
          'A arquitetura *Headless BI* expõe a camada semântica via endpoints padronizados (JDBC/Arrow Flight SQL, GraphQL ou REST) para que Power BI, Tableau, notebooks Python e aplicações web consumam exatamente os mesmos KPIs sem reescrever SQL.',
          'Esta centralização garante que uma alteração fiscal ou alteração na definição de "Cliente Ativo" seja aplicada num único ficheiro versionado em Git e refletida imediatamente em toda a organização.',
        ],
      },
      {
        id: 'mod07-cap10-ext02',
        title: 'Caching Inteligente de Métricas e Pré-Agregações Transparentes (Rollups)',
        content: [
          'Motores semânticos como Cube ou dbt MetricFlow combinam o grafo semântico com tabelas de pré-agregação (*rollups*) atualizadas incrementalmente.',
          'Quando um utilizador pede a receita mensal por país, o motor verifica se existe um rollup compatível e serve o resultado em milissegundos em vez de varrer terabytes de eventos granulares.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Consulta e Validação de Métricas Governadas via MetricFlow CLI (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Validar sintaxe, entidades e ausência de fan-out traps no grafo semântico
mf validate-configs

# Executar consulta semântica resolvendo automaticamente joins e granularidade mensal
mf query --metrics net_revenue,order_count \\
  --group-by metric_time__month,customer__country \\
  --where "metric_time >= '2026-01-01'"`,
        explanation:
          'Comandos de validação estática e execução direta sobre a camada semântica MetricFlow para testar métricas governadas em linha de comandos.',
      },
    ],
  },

  // =========================================================================
  // MÓDULO 08 — LINUX E INFRAESTRUTURA
  // =========================================================================
  'mod08-cap01': {
    extraSubtopics: [
      {
        id: 'mod08-cap01-ext01',
        title: 'Hierarquia FHS, Descritores de Ficheiro (`ulimit`) e Kernel Parameters (`sysctl`)',
        content: [
          'O padrão *Filesystem Hierarchy Standard (FHS)* define papéis claros (`/etc` configurações, `/var/log` registos mutáveis, `/proc` e `/sys` interfaces virtuais do kernel). Entender `/proc/meminfo` e `/proc/sys/` permite diagnosticar sem ferramentas proprietárias.',
          'Bases de dados e brokers como Kafka requerem aumento explícito de limites de descritores abertos (`nofile` em `/etc/security/limits.d/`) e tuning de kernel via `sysctl` (`vm.swappiness`, `net.core.somaxconn`, `fs.inotify.max_user_watches`).',
        ],
      },
      {
        id: 'mod08-cap01-ext02',
        title: 'Gestão de Pacotes, Repositórios Assinados GPG e Kernel Live Patching',
        content: [
          'Em ambientes empresariais (`apt` em Debian/Ubuntu ou `dnf` em RHEL/Rocky/AlmaLinux), a integridade de pacotes é garantida por assinaturas criptográficas GPG dos repositórios e histórico transacional de atualizações.',
          'Sistemas críticos com SLAs rígidos utilizam *Kernel Live Patching* (`kpatch` ou `Canonical Livepatch`) para aplicar correções de vulnerabilidades CVE críticas no kernel em memória sem reinício imediato do servidor.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Perfil Declarativo de Kernel Tuning para Servidores de Dados (`/etc/sysctl.d/99-data.conf`)',
        language: 'ini',
        code: `# Reduzir tendência a swap mantendo páginas anónimas em RAM
vm.swappiness = 1
# Aumentar filas de escuta TCP e buffers para brokers e proxies de alto débito
net.core.somaxconn = 4096
net.ipv4.tcp_max_syn_backlog = 4096
# Aumentar limite de áreas de mapeamento de memória (exigido por OpenSearch/Elasticsearch/RocksDB)
vm.max_map_count = 262144
# Controlo suave de flush de páginas sujas
vm.dirty_background_ratio = 5
vm.dirty_ratio = 15`,
        explanation:
          'Ficheiro persistente em `/etc/sysctl.d/` aplicável via `sysctl --system` para otimizar comportamento de memória virtual e rede TCP em servidores de produção.',
      },
    ],
  },
  'mod08-cap02': {
    extraSubtopics: [
      {
        id: 'mod08-cap02-ext01',
        title: 'Análise de Dependências de Boot (`systemd-analyze`) e Drop-In Overrides',
        content: [
          'Nunca se deve editar diretamente os unit files originais mantidos pelos pacotes em `/usr/lib/systemd/system/`, pois atualizações futuras sobrescreveriam as alterações. Personalizações são sempre aplicadas via *drop-ins* em `/etc/systemd/system/<service>.d/override.conf` (`systemctl edit`).',
          'A ferramenta `systemd-analyze critical-chain` e `systemd-analyze blame` identifica exatamente qual serviço ou montagem de rede atrasou o arranque do servidor.',
        ],
      },
      {
        id: 'mod08-cap02-ext02',
        title: 'Controlo de Recursos com Cgroups v2 no systemd (`CPUQuota`, `MemoryMax`)',
        content: [
          'O `systemd` coloca cada serviço num *control group* isolado (`system.slice`), permitindo limitar diretamente na unidade o máximo de memória RAM (`MemoryHigh`, `MemoryMax`), percentagem de CPU (`CPUQuota`) e peso de I/O (`IOWeight`).',
          'Isto impede que um serviço secundário com fuga de memória derrube processos principais ou cause thrashing global no host.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Segurança de Serviços, Drop-Ins e Tempo de Boot (`systemd`)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Pontuar exposição de segurança de cada serviço systemd (0 = mais seguro, 10 = exposto)
systemd-analyze security api-gateway.service

# Identificar unidades em falha e tempos críticos de inicialização
systemctl --failed
systemd-analyze critical-chain

# Verificar configuração efetiva resultante após aplicar drop-ins em /etc/systemd/system/
systemctl cat api-gateway.service`,
        explanation:
          'Suite de comandos para auditar nível de sandboxing de unidades systemd, serviços com erro e cadeia crítica de arranque.',
      },
    ],
  },
  'mod08-cap03': {
    diagramId: 'linux-process-lifecycle',
    extraSubtopics: [
      {
        id: 'mod08-cap03-ext01',
        title: 'Estados de Processo Linux (`R`, `S`, `D`, `T`, `Z`) e Impacto no Load Average',
        content: [
          'Um processo no estado `D` (*Uninterruptible Sleep*) está bloqueado à espera de I/O (disco falhado, NFS inacessível) e não pode ser terminado nem sequer com `SIGKILL (-9)` até o kernel receber resposta do dispositivo ou timeout.',
          'Importante compreender que o *Load Average* do Linux contabiliza processos em execução (`R`) **e também** processos em estado `D`; logo, load alto com CPU baixa aponta tipicamente para gargalo de armazenamento ou rede NFS, não de CPU.',
        ],
      },
      {
        id: 'mod08-cap03-ext02',
        title: 'OOM Score (`oom_score_adj`) e Gestão de Sinais POSIX (`SIGTERM` vs. `SIGHUP`)',
        content: [
          'Para proteger daemons críticos (como PostgreSQL ou sshd) de serem escolhidos pelo OOM Killer quando a memória esgota, configura-se `OOMScoreAdjust=-900` na unidade systemd ou `/proc/<pid>/oom_score_adj`.',
          'Na gestão diária, `SIGTERM (15)` permite limpeza graciosa de conexões e ficheiros temporários, `SIGHUP (1)` solicita reload de configuração sem queda (Nginx, HAProxy), reservando `SIGKILL (9)` apenas para último recurso quando o processo não responde.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Localização de Processos em Estado `D` (Uninterruptible I/O) e Top FDs Abertos (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Filtrar processos em estado D (I/O bloqueado) e mostrar pilha de kernel (/proc/pid/wchan)
ps -eo pid,ppid,stat,wchan:32,comm | awk '$3 ~ /D|Z/'

# Inspecionar descritores de ficheiro e sockets abertos por um PID específico
PID=$(pgrep -n postgres || true)
if [[ -n "\${PID}" ]]; then
  ls -l "/proc/\${PID}/fd" | wc -l
  cat "/proc/\${PID}/limits" | grep -E "Max open files|Max processes"
fi`,
        explanation:
          'Diagnóstico cirúrgico para distinguir processos zombies/bloqueados em I/O do kernel (`wchan`) e auditar limites reais aplicados a um processo vivo.',
      },
    ],
  },
  'mod08-cap04': {
    extraSubtopics: [
      {
        id: 'mod08-cap04-ext01',
        title: 'XFS vs. ext4 vs. Btrfs e Opções Críticas de Montagem (`/etc/fstab`)',
        content: [
          'Em ambientes empresariais RHEL/Linux modernos, `XFS` é o padrão para volumes grandes e bases de dados pelo seu desempenho paralelo em I/O e suporte a `reflink` (clonagem copy-on-write essencial em repositórios de backup Veeam), embora não suporte redução de tamanho (*shrink*) a posteriori.',
          'Em montagens de rede ou discos de dados no `/etc/fstab`, usar sempre `UUID=` (em vez de `/dev/sdb` que pode mudar no reboot), `noatime` para eliminar escritas de metadados em leitura e `_netdev,nofail` para discos iSCSI/NFS evitando bloquear o boot caso a SAN falhe.',
        ],
      },
      {
        id: 'mod08-cap04-ext02',
        title: 'Esgotamento de Inodes (`df -i`) e Ficheiros Apagados Ainda Abertos',
        content: [
          'Um sistema de ficheiros pode ficar impedido de gravar novos ficheiros mesmo com 50% de espaço em disco livre se esgotar a tabela de *inodes* (comum quando milhões de pequenos ficheiros temporários ou sessões não são limpos).',
          'O fenómeno inverso ocorre quando um log gigante é apagado com `rm`, mas o processo continua a escrever no descritor aberto: o espaço só é devolvido após `truncate -s 0` ou reload/reinício do processo (`lsof +L1`).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Deteção de Ficheiros Apagados Retidos por Processos (`deleted`) e Montagem Segura `/etc/fstab`',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Encontrar ficheiros já removidos do diretório mas ainda a ocupar espaço em disco por FD aberto
lsof +L1 2>/dev/null | head -n 20

# Verificar inodes livres em todos os volumes locais
df -ih -x tmpfs -x devtmpfs

# Exemplo de entrada resiliente para /etc/fstab (NFS/iSCSI não bloqueia arranque)
echo 'UUID=a1b2c3d4-0000-1111-2222-333344445555 /var/lib/pgdata xfs defaults,noatime,nofail 0 2'`,
        explanation:
          'Diagnóstico de espaço fantasma ocupado por processos com descritores apagados (`lsof +L1`), auditoria de inodes e exemplo seguro de montagem no `/etc/fstab`.',
      },
    ],
  },
  'mod08-cap05': {
    diagramId: 'tcp-state-machine',
    extraSubtopics: [
      {
        id: 'mod08-cap05-ext01',
        title: 'Resolução DNS Local (`systemd-resolved`), Rotas e Path MTU Discovery',
        content: [
          'Falhas intermitentes de aplicações em VPNs ou redes overlay (VXLAN/WireGuard) ocorrem frequentemente por *MTU mismatch* com pacotes fragmentados ou descartados silenciosamente por firewalls ICMP (*Blackhole MTU*).',
          'Validar caminho de pacotes com `ping -M do -s 1472` (MTU 1500 menos cabeçalhos IP/ICMP de 28 bytes) e inspecionar tabela de encaminhamento (`ip route get <ip>`) isola problemas L3 em segundos.',
        ],
      },
      {
        id: 'mod08-cap05-ext02',
        title: 'Captura Seletiva com `tcpdump` e Validação de Certificados TLS (`openssl`)',
        content: [
          'Antes de culpar a rede ou a base de dados, capturar apenas cabeçalhos TCP/SYN ou DNS na interface correta (`tcpdump -ni any port 5432 -c 50`) comprova se o handshake TCP completa ou sofre `RST`/timeouts.',
          'Em integrações HTTPS/TLS internas, `openssl s_client -connect host:443 -servername host` valida rapidamente a cadeia completa de certificados, datas de expiração e versões TLS negociadas.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Validação de Caminho MTU, Handshake TLS e Captura de Tráfego Seletiva (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Testar Jumbo Frames (MTU 9000 -> payload 8972 sem fragmentação) para rede de storage/backup
ping -c 3 -M do -s 8972 10.20.30.10

# Verificar expiração e cadeia de certificado TLS de endpoint interno
echo | openssl s_client -servername api.internal -connect api.internal:443 2>/dev/null | \\
  openssl x509 -noout -subject -issuer -dates

# Capturar apenas flags TCP SYN/FIN/RST para diagnosticar quedas de conexão na porta 9092
tcpdump -ni eth0 'tcp port 9092 and (tcp[tcpflags] & (tcp-syn|tcp-fin|tcp-rst) != 0)' -c 20`,
        explanation:
          'Ferramentas práticas de diagnóstico de rede para validar Jumbo Frames em redes de backup/storage, expiração de certificados TLS e resets TCP.',
      },
    ],
  },
  'mod08-cap06': {
    extraSubtopics: [
      {
        id: 'mod08-cap06-ext01',
        title: 'Filtros Avançados no `journalctl` e Persistência do Journald',
        content: [
          'Em muitas distribuições Linux padrão, `/var/log/journal` pode estar em modo volátil (`/run/log/journal`), perdendo logs críticos após um crash ou reboot inesperado. Garantir `Storage=persistent` e `SystemMaxUse=4G` em `/etc/systemd/journald.conf` preserva evidências históricas.',
          'O `journalctl` permite correlação temporal precisa (`--since "2026-11-10 08:00" --until "08:15"`), filtragem por nível de severidade (`-p err..emerg`), por boot anterior (`-b -1`) e saída JSON estruturada (`-o json-pretty`) para ingestão.',
        ],
      },
      {
        id: 'mod08-cap06-ext02',
        title: 'Correlação de Erros de Hardware e Kernel (`dmesg` e MCE/SMART)',
        content: [
          'Muitas lentidões severas ou corrupções de ficheiros atribuídas a software têm origem em erros silenciosos de hardware: sectores degradados NVMe/SATA, falhas de memória ECC ou erros PCIe/link flap.',
          'Consultar `dmesg -T --level=err,warn` e `smartctl -a /dev/nvme0` faz parte da triagem de primeira linha sempre que ocorre I/O stall inexplicável.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração Persistente de Logrotate para Logs Aplicacionais (`/etc/logrotate.d/app`)',
        language: 'text',
        code: `/var/log/apps/*.log {
    daily
    rotate 14
    compress
    delaycompress
    missingok
    notifempty
    create 0640 appuser adm
    sharedscripts
    postrotate
        systemctl reload nginx.service >/dev/null 2>&1 || true
    endscript
}`,
        explanation:
          'Política padrão de rotação diária com compressão diferida e sinal de reload seguro para impedir enchimento do disco por logs.',
      },
    ],
  },
  'mod08-cap07': {
    extraSubtopics: [
      {
        id: 'mod08-cap07-ext01',
        title: 'Prevenção de Word Splitting, Subshells e Manipulação Segura de Arrays',
        content: [
          'A fonte número um de bugs em scripts Bash ocorre ao iterar sobre nomes de ficheiros com espaços sem aspas (`"$var"`). Usar sempre aspas duplas em expansões e preferir `find ... -print0 | while IFS= read -r -d "" file` garante segurança absoluta para qualquer nome de ficheiro.',
          'Além disso, pipelines (`cmd1 | cmd2`) executam os comandos em subshells isoladas, pelo que modificações a variáveis dentro de um `while read` após um pipe são perdidas fora do ciclo; usar *process substitution* (`< <(cmd)`) evita este erro clássico.',
        ],
      },
      {
        id: 'mod08-cap07-ext02',
        title: 'Análise Estática com ShellCheck e Argument Parsing Robusto (`getopts`)',
        content: [
          'Integrar `shellcheck` nos editores e pipelines CI deteta dezenas de armadilhas subtis em scripts POSIX/Bash antes da execução em produção (variáveis não citadas, uso errado de `[[` vs `[`, códigos de retorno ignorados).',
          'Para scripts operacionais com opções de linha de comando, estruturar `getopts`, função `usage()` clara e códigos de saída semânticos padroniza a integração com orquestradores Ansible ou Cron/Systemd.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Processamento Seguro de Ficheiros com Espaços e Análise Estática ShellCheck (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

TARGET_DIR="/var/backups/exports"
total_count=0

# Process substitution preserva a variável total_count no shell principal
while IFS= read -r -d '' filepath; do
  printf 'Validando integridade: %s\\n' "\${filepath}"
  ((total_count += 1))
done < <(find "\${TARGET_DIR}" -maxdepth 2 -type f -name '*.tar.zst' -print0)

printf 'Total de arquivos processados: %d\\n' "\${total_count}"`,
        explanation:
          'Padrão seguro Bash combinando `find -print0`, `IFS= read -r -d ""` e process substitution `< <(...)` sem quebrar em nomes com espaços.',
      },
    ],
  },
  'mod08-cap08': {
    extraSubtopics: [
      {
        id: 'mod08-cap08-ext01',
        title: 'PSI (Pressure Stall Information) no Linux Moderno',
        content: [
          'Métricas clássicas como `%CPU` ou `load average` mostram utilização, mas não revelam diretamente quanto tempo as aplicações perderam efetivamente paradas à espera de recursos. A partir do kernel Linux 4.20+, o subsistema *PSI (Pressure Stall Information)* em `/proc/pressure/{cpu,memory,io}` mede exatamente a percentagem de tempo em que tarefas ficaram bloqueadas por falta de CPU, RAM (thrashing/reclaim) ou I/O.',
          'Valores persistentes de `some avg10 > 20%` em `/proc/pressure/memory` comprovam pressão real de memória muito antes de ocorrer um OOM Kill.',
        ],
      },
      {
        id: 'mod08-cap08-ext02',
        title: 'Método USE (Utilization, Saturation, Errors) de Brendan Gregg',
        content: [
          'Para investigação sistemática de lentidão sem adivinhações, o método USE inspeciona para cada recurso físico ou lógico (CPU, RAM, Disco, Interface de Rede) três indicadores: *Utilization* (% tempo ocupado), *Saturation* (fila de espera acumulada) e *Errors* (erros de hardware/drops).',
          'Este roteiro estruturado garante que gargalos de filas de rede (`rx_dropped`) ou saturação de fila NVMe (`avgqu-sz` no `iostat`) sejam encontrados rapidamente.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Leitura de Métricas PSI (Pressure Stall Information) e Contadores de Rede (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

echo "=== Pressure Stall Information (CPU / Memória / I/O) ==="
head -n 5 /proc/pressure/cpu /proc/pressure/memory /proc/pressure/io

echo "=== Drops e Erros de Interface de Rede ==="
ip -s link show | grep -E "^[0-9]+:|RX:|TX:" -A 1`,
        explanation:
          'Inspeção rápida de contenção real sentida pelas tarefas (PSI) e deteção de descartes de pacotes RX/TX nas interfaces de rede.',
      },
    ],
  },
  'mod08-cap09': {
    extraSubtopics: [
      {
        id: 'mod08-cap09-ext01',
        title: 'Bits Especiais: SUID, SGID e Sticky Bit (`/tmp`) e Riscos de Segurança',
        content: [
          'O bit *SUID* num executável permite correr com privilégios do dono do ficheiro (tipicamente `root`, como `passwd` ou `sudo`), devendo ser rigorosamente auditado para evitar escalação de privilégios (`find / -perm -4000`).',
          'O *SGID* aplicado a diretórios partilhados força que novos ficheiros herdem o grupo do diretório, enquanto o *Sticky Bit* (`+t`, padrão em `/tmp` com `1777`) impede que um utilizador apague ficheiros de outro mesmo tendo escrita no diretório.',
        ],
      },
      {
        id: 'mod08-cap09-ext02',
        title: 'Linux Capabilities em Vez de Privilégios Root Totais',
        content: [
          'Em vez de conceder `root` total ou `SUID` a um binário apenas para abrir a porta 443 ou enviar pacotes ICMP, o Linux divide os poderes de root em *Capabilities* granulares (`CAP_NET_BIND_SERVICE`, `CAP_SYS_PTRACE`, `CAP_DAC_READ_SEARCH`).',
          'Aplicar `AmbientCapabilities=CAP_NET_BIND_SERVICE` no systemd ou `setcap` no binário implementa o princípio do menor privilégio real.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Binários SUID e Atribuição de Capability Mínima (`setcap`)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Auditar todos os binários com bit SUID/SGID presentes no sistema
find /usr /bin /sbin -xdev \\( -perm -4000 -o -perm -2000 \\) -type f 2>/dev/null

# Permitir a um binário Go/Nginx fazer bind na porta 443 sem correr como root
setcap 'cap_net_bind_service=+ep' /usr/local/bin/edge-proxy
getcap /usr/local/bin/edge-proxy`,
        explanation:
          'Auditoria regular de ficheiros com elevação SUID/SGID e aplicação de `CAP_NET_BIND_SERVICE` para eliminar a necessidade de root em serviços web.',
      },
    ],
  },
  'mod08-cap10': {
    extraSubtopics: [
      {
        id: 'mod08-cap10-ext01',
        title: 'Systemd Timers vs. Cron Tradicional em Produção',
        content: [
          'Embora o `cron` continue ubíquo pela simplicidade, *systemd timers* oferecem vantagens operacionais superiores: registo nativo centralizado no `journald`, suporte a `Persistent=true` (executa tarefas perdidas caso o servidor estivesse desligado na hora agendada), `RandomizedDelaySec` (evita tempestades simultâneas em 500 servidores) e aplicação direta de limites `cgroups`.',
          'Qualquer tarefa crítica agendada deve ainda emitir métricas (ex.: timestamp de conclusão para Node Exporter Textfile Collector) para alertar caso nunca chegue a correr.',
        ],
      },
      {
        id: 'mod08-cap10-ext02',
        title: 'Idempotência e Gestão de Erros em Jobs Agendados',
        content: [
          'Um job agendado deve assumir sempre que a execução anterior pode ter falhado a meio e ser seguro para reexecução imediata sem duplicar registos nem corromper ficheiros.',
          'Em frotas maiores, substituir crons locais dispersos por orquestradores auditáveis (Ansible AWX, Kubernetes CronJobs ou Rundeck) centraliza segredos, histórico e retentativas.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inspeção de Agendamentos Systemd Timers e Exportação de Métrica Prometheus (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Listar próximos disparos e última execução de todos os timers ativos
systemctl list-timers --all

# Padrão Textfile Collector ao fim de um job de manutenção para monitorização no Prometheus
METRICS_DIR="/var/lib/node_exporter/textfile_collector"
printf 'custom_job_last_success_timestamp_seconds{job="db_cleanup"} %d\\n' "$(date +%s)" \\
  > "\${METRICS_DIR}/db_cleanup.prom.$$" && \\
  mv "\${METRICS_DIR}/db_cleanup.prom.$$" "\${METRICS_DIR}/db_cleanup.prom"`,
        explanation:
          'Auditoria de timers ativos e padrão atómico de escrita de ficheiro `.prom` para alertar no Prometheus se um job agendado falhar silenciosamente.',
      },
    ],
  },
  'mod08-cap11': {
    extraSubtopics: [
      {
        id: 'mod08-cap11-ext01',
        title: 'Tuning de I/O Scheduler (`none` / `kyber` / `mq-deadline`) e Alinhamento NVMe/SAN',
        content: [
          'Em discos NVMe modernos ou LUNs entregues via SAN all-flash, agendadores mecânicos antigos penalizam latência; o kernel `blk-mq` utiliza tipicamente `none` (pass-through direto em NVMe multi-queue) ou `mq-deadline` para evitar starvation de leituras durante escritas intensas.',
          'Alinhar partições LVM e sistemas de ficheiros aos limites de *stripe size* do array de armazenamento elimina leituras/escritas divididas (*read-modify-write* penalties).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração Declarativa de Firewall `nftables` para Servidor de Infraestrutura',
        language: 'text',
        code: `#!/usr/sbin/nft -f
flush ruleset

table inet filter {
  chain input {
    type filter hook input priority 0; policy drop;
    iif "lo" accept
    ct state established,related accept
    ip saddr 10.10.0.0/16 tcp dport { 22, 9100 } accept
    tcp dport { 80, 443 } accept
  }
  chain forward { type filter hook forward priority 0; policy drop; }
  chain output  { type filter hook output priority 0; policy accept; }
}`,
        explanation:
          'Política default-drop minimalista em `nftables` permitindo apenas tráfego estabelecido, acesso administrativo/métricas a partir da sub-rede interna e portas web públicas.',
      },
    ],
  },
  'mod08-cap12': {
    extraSubtopics: [
      {
        id: 'mod08-cap12-ext01',
        title: 'Segurança Windows: Credential Guard, LAPS e Proteção de Contas de Serviço (gMSA)',
        content: [
          'Para mitigar movimentos laterais e roubo de credenciais em memória (`LSASS`), servidores Windows modernos ativam *Credential Guard* baseado em virtualização e implementam *Windows LAPS* para rodar automaticamente palavras-passe únicas do administrador local por servidor.',
          'Para agentes de backup, SQL Server e serviços automatizados, *Group Managed Service Accounts (gMSA)* delegam ao Active Directory a rotação automática de senhas complexas de 120+ caracteres sem intervenção humana.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Serviços Críticos, Espaço em Disco e Segurança WinRM/TLS (PowerShell)',
        language: 'powershell',
        code: `# Verificar estado de volumes, serviços automáticos parados e protocolos TLS ativos
Get-Volume | Where-Object DriveLetter | Select-Object DriveLetter, FileSystem,
  @{N='SizeGB';E={[math]::Round($_.Size/1GB,1)}},
  @{N='FreePct';E={[math]::Round(($_.SizeRemaining/$_.Size)*100,1)}} | Format-Table

# Identificar serviços com StartupType Automatic que não estão em execução
Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' } |
  Select-Object Name, DisplayName, Status`,
        explanation:
          'Comandos PowerShell de inspeção diária para validar saúde de volumes e detetar serviços Windows configurados para arranque automático que falharam.',
      },
    ],
  },

  // =========================================================================
  // MÓDULO 09 — DOCKER
  // =========================================================================
  'mod09-cap01': {
    extraSubtopics: [
      {
        id: 'mod09-cap01-ext01',
        title: 'Linux Namespaces (PID, NET, MNT, UTS, IPC, USER) e Isolamento Real',
        content: [
          'Contentores não são máquinas virtuais ligeiras: são processos Linux normais a partilhar o mesmo kernel do host, mas isolados visualmente através de *Namespaces*. O namespace `PID` faz o processo acreditar ser o PID 1; o `NET` atribui-lhe interfaces `eth0` e tabela de rotas próprias; o `MNT` isola pontos de montagem.',
          'O namespace `USER` permite mapear o UID `0` (root) dentro do contentor para um utilizador sem privilégios (ex.: UID `100000`) no host (*rootless containers*), bloqueando escalação caso ocorra fuga do contentor.',
        ],
      },
      {
        id: 'mod09-cap01-ext02',
        title: 'OverlayFS (Copy-on-Write) e Limitações do Armazenamento Ephemeral',
        content: [
          'Uma imagem Docker é composta por múltiplas camadas (*layers*) só-de-leitura empilhadas através do driver `overlay2` (`lowerdir`). Ao arrancar um contentor, o Docker adiciona uma única camada fina gravável (`upperdir`) apresentada de forma unificada (`merged`).',
          'Escrever intensivamente na camada gravável do contentor sofre penalização de *Copy-on-Write* (copiar ficheiros grandes da lowerdir antes de modificar) e perde-se quando o contentor é removido; cargas de escrita intensiva devem usar sempre Volumes dedicados.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inspeção de Montagem `overlay2` e Limites de Cgroup v2 de um Contentor (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

CID=$(docker ps -q | head -n 1)
# Verificar diretórios lower/upper/merged do OverlayFS associados ao contentor
docker inspect --format '{{json .GraphDriver.Data}}' "\${CID}" | jq .

# Consultar utilização real e limite de memória imposto ao cgroup dentro do contentor
docker exec "\${CID}" sh -c 'cat /sys/fs/cgroup/memory.current /sys/fs/cgroup/memory.max 2>/dev/null || true'`,
        explanation:
          'Diagnóstico prático da pilha OverlayFS e verificação direta dos limites Cgroups v2 visíveis dentro do contentor em execução.',
      },
    ],
  },
  'mod09-cap02': {
    extraSubtopics: [
      {
        id: 'mod09-cap02-ext01',
        title: 'Content-Addressable Storage, Manifest Lists Multi-Arquitetura (`amd64`/`arm64`)',
        content: [
          'Cada imagem e camada é identificada criptograficamente pelo seu digest SHA-256 imutável (`@sha256:...`). Ao contrário das tags mutáveis como `:latest` ou `:1.2`, fixar o digest garante que exatamente os mesmos bytes serão executados em desenvolvimento, staging e produção.',
          'Com `docker buildx`, uma única tag pode apontar para uma *OCI Image Index / Manifest List* que agrupa variantes `linux/amd64` (servidores tradicionais) e `linux/arm64` (Apple Silicon / AWS Graviton), selecionadas automaticamente pelo daemon no `pull`.',
        ],
      },
      {
        id: 'mod09-cap02-ext02',
        title: 'Gestão de Ciclo de Vida e Risco de Disco Cheio em `/var/lib/docker`',
        content: [
          'Servidores CI/CD e hosts Docker acumulam rapidamente dezenas de gigabytes em imagens órfãs (`<none>`), build cache do BuildKit e logs JSON sem rotação, esgotando o volume raiz.',
          'Configurar `log-opts` com `max-size` e `max-file` no `daemon.json` e agendar `docker image prune -a --filter "until=168h"` mantém o host saudável sem remover imagens em uso.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Build Multi-Arquitetura com `buildx` e Inspeção de Manifest List OCI (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Construir e publicar imagem multi-arquitetura (x86_64 + ARM64)
docker buildx build --platform linux/amd64,linux/arm64 \\
  -t registry.internal/platform/api:2.4.1 \\
  --push .

# Inspecionar plataformas e digests exatos presentes no manifest remoto
docker buildx imagetools inspect registry.internal/platform/api:2.4.1`,
        explanation:
          'Fluxo moderno com `docker buildx` para produzir imagens portáteis entre servidores x86_64 e nós ARM64/Graviton.',
      },
    ],
  },
  'mod09-cap03': {
    extraSubtopics: [
      {
        id: 'mod09-cap03-ext01',
        title: 'BuildKit Cache Mounts (`--mount=type=cache`) e Otimização de Ordem de Camadas',
        content: [
          'Alterar uma única linha de código invalida a camada correspondente do Dockerfile e todas as camadas seguintes. Ordenar instruções das menos mutáveis (OS, runtime, ficheiros de lock de dependências) para as mais voláteis (código-fonte) maximiza a reutilização de cache.',
          'Com o *BuildKit*, `--mount=type=cache,target=/root/.cache/pip` (ou `/root/.m2` em Maven) mantém a cache do gestor de pacotes persistente entre builds sem nunca incorporar gigabytes de cache dentro da imagem final.',
        ],
      },
      {
        id: 'mod09-cap03-ext02',
        title: 'Imagens Distroless/Chainguard e Utilizador Não-Root (`USER`)',
        content: [
          'Imagens finais baseadas em `gcr.io/distroless` ou imagens mínimas sem shell (`/bin/sh`), nem gestores de pacotes (`apt`/`apk`) reduzem drasticamente a superfície de ataque: mesmo que ocorra execução remota de código na aplicação, um atacante não dispõe de shell nem utilitários como `curl` para movimentação.',
          'Combinar isso com a criação e seleção explícita de um utilizador não privilegiado (`USER 10001:10001`) impede alterações no sistema de ficheiros do contentor.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Dockerfile Go / Node com BuildKit Cache Mount e Imagem Final Distroless Non-Root',
        language: 'dockerfile',
        code: `# syntax=docker/dockerfile:1.7
FROM golang:1.23-alpine AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod go mod download
COPY . .
RUN --mount=type=cache,target=/root/.cache/go-build CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/server ./cmd/server

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=builder /out/server /server
EXPOSE 8080
USER nonroot:nonroot
ENTRYPOINT ["/server"]`,
        explanation:
          'Exemplo de build multi-stage avançado usando `# syntax=docker/dockerfile:1.7`, BuildKit cache mounts para compilação ultrarrápida e imagem final Distroless sem shell (~15 MB).',
      },
    ],
  },
  'mod09-cap04': {
    extraSubtopics: [
      {
        id: 'mod09-cap04-ext01',
        title: 'Ordem Determinística de Arranque com `depends_on` + `condition: service_healthy`',
        content: [
          'Declarar apenas `depends_on: [postgres]` garante apenas que o contentor do PostgreSQL foi criado antes da aplicação, mas não espera que a base de dados esteja pronta a aceitar conexões SQL.',
          'Combinar `healthcheck` rigoroso no serviço de base de dados (`pg_isready`) com `condition: service_healthy` na aplicação elimina falhas e reinícios iniciais em cadeia durante o arranque local e em staging.',
        ],
      },
      {
        id: 'mod09-cap04-ext02',
        title: 'Compose Overrides (`compose.override.yaml`), Anchors YAML e Secrets',
        content: [
          'Separar a definição base (`compose.yaml`) das adaptações locais de desenvolvimento (`compose.override.yaml` com bind mounts de hot-reload) evita manter múltiplos ficheiros divergentes.',
          'Credenciais nunca devem ser passadas em variáveis `environment` visíveis via `docker inspect`; o bloco `secrets:` no Compose monta ficheiros temporários em `/run/secrets/` com permissões restritas.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Operação Diária de Docker Compose: Validação de Config, Logs Seletivos e Execução (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Resolver e validar o ficheiro final após merge com .env e overrides
docker compose config --quiet

# Subir apenas o perfil 'observability' em background sem recriar serviços inalterados
docker compose --profile observability up -d --remove-orphans

# Seguir logs em tempo real apenas dos serviços de API e Worker
docker compose logs -f --tail=100 api worker`,
        explanation:
          'Comandos essenciais do Compose v2 para validar o manifesto resolvido, ativar perfis opcionais e acompanhar logs filtrados.',
      },
    ],
  },
  'mod09-cap05': {
    extraSubtopics: [
      {
        id: 'mod09-cap05-ext01',
        title: 'Named Volumes vs. Bind Mounts vs. `tmpfs` Mounts',
        content: [
          '*Named Volumes* são geridos inteiramente pelo Docker (`/var/lib/docker/volumes/`), oferecendo melhor desempenho no Docker Desktop e inicialização automática de permissões a partir do conteúdo da imagem. *Bind Mounts* ligam caminhos específicos do host e são ideais para injeção de ficheiros de configuração ou código em desenvolvimento.',
          '*tmpfs Mounts* residem exclusivamente em memória RAM do host e nunca tocam o disco, sendo a escolha correta para segredos temporários, sockets ou caches transitórias de alta velocidade.',
        ],
      },
      {
        id: 'mod09-cap05-ext02',
        title: 'Consistência de Backup em Volumes de Bases de Dados (Cold vs. Hot Snapshot)',
        content: [
          'Copiar ficheiros binários de um volume enquanto o PostgreSQL ou MySQL está a aceitar escritas pode gerar um backup inconsistente entre páginas de dados e WAL.',
          'Para backups lógicos seguros sem parar o contentor, utiliza-se `docker exec <db> pg_dump` em pipe comprimido; para backups ao nível de ficheiro via volume, recomenda-se parar brevemente o serviço ou usar snapshots atómicos LVM/ZFS coordenados com quiescing.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inspeção de Volumes Órfãos e Montagem `tmpfs` / Read-Only em Produção (YAML)',
        language: 'yaml',
        code: `services:
  edge_api:
    image: registry.internal/edge-api:1.9.0
    read_only: true
    volumes:
      - type: volume
        source: app_data
        target: /var/lib/app
      - type: bind
        source: ./config/prod.yaml
        target: /etc/app/config.yaml
        read_only: true
      - type: tmpfs
        target: /tmp
        tmpfs:
          size: 134217728 # 128 MB em RAM para ficheiros temporários`,
        explanation:
          'Hardening de armazenamento em contentores combinando sistema raiz só-de-leitura (`read_only: true`), bind mount read-only de config, volume persistente e `tmpfs` limitado para `/tmp`.',
      },
    ],
  },
  'mod09-cap06': {
    extraSubtopics: [
      {
        id: 'mod09-cap06-ext01',
        title: 'Default Bridge vs. User-Defined Bridge e DNS Interno (`127.0.0.11`)',
        content: [
          'A rede `bridge` padrão (`docker0`) não oferece resolução DNS automática entre nomes de contentores e expõe todos os contentores entre si por IP. Em produção local, devem criar-se sempre redes `bridge` definidas pelo utilizador (`docker network create`).',
          'Em redes definidas pelo utilizador, o daemon Docker disponibiliza o servidor DNS embutido no endereço `127.0.0.11`, permitindo que a aplicação resolva `postgres` ou `redis` dinamicamente pelo nome de serviço sem depender de IPs estáticos.',
        ],
      },
      {
        id: 'mod09-cap06-ext02',
        title: 'Publicação Segura de Portas (`127.0.0.1:8080:80`) e Bypass do UFW pelo Docker',
        content: [
          'Por padrão, `-p 8080:80` faz bind em `0.0.0.0` e o Docker injeta regras diretamente na chain `DOCKER` do `iptables`, contornando regras padrão de entrada do `UFW` ou `firewalld` e expondo inadvertidamente bases de dados à internet pública.',
          'Serviços que não devem sair para fora do host (ou que são servidos por Nginx/Traefik no mesmo servidor) nunca devem publicar portas ou devem fazer bind explícito apenas em loopback (`-p 127.0.0.1:5432:5432`).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Diagnóstico de DNS Interno e Conectividade entre Redes Docker (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Inspecionar contentores ligados, sub-redes e gateways da rede backend privada
docker network inspect app_backend_net --format '{{json .Containers}}' | jq .

# Executar contentor efémero de diagnóstico na mesma rede para testar DNS e porta TCP
docker run --rm --network app_backend_net nicolaka/netshoot \\
  sh -c 'dig +short postgres && nc -zv postgres 5432'`,
        explanation:
          'Uso de contentor efémero `netshoot` acoplado à mesma rede bridge privada para validar resolução DNS (`127.0.0.11`) e acessibilidade TCP sem instalar ferramentas nas imagens de produção.',
      },
    ],
  },
  'mod09-cap07': {
    extraSubtopics: [
      {
        id: 'mod09-cap07-ext01',
        title: 'O Problema do PID 1 em Linux (`tini` / `--init`) e Zombies',
        content: [
          'Dentro de um contentor, o processo definido em `ENTRYPOINT` corre como PID 1. No kernel Linux, o PID 1 tem tratamento especial para sinais: não herda os handlers padrão para `SIGTERM` se não os registar explicitamente, e é o único responsável por recolher processos filhos órfãos (*reaping zombies*).',
          'Executar scripts shell ou aplicações Node/Python diretamente como PID 1 faz com que `docker stop` demore 10 segundos até enviar `SIGKILL` abrupto. Usar `--init` (que injeta `tini`) ou `exec` em scripts entrypoint garante entrega correta de sinais e encerramento limpo.',
        ],
      },
      {
        id: 'mod09-cap07-ext02',
        title: 'Logging Padronizado para `stdout`/`stderr` e Estratégias de Healthcheck',
        content: [
          'Contentores não devem gravar logs em ficheiros rotativos internos difíceis de recolher, devendo emitir eventos estruturados JSON diretamente para `stdout` e `stderr`, recolhidos pelo driver de logging do runtime (Fluentd, Vector, Promtail).',
          'Configurar `HEALTHCHECK` com `start_period` adequado impede que aplicações JVM com arranque de 25 segundos sejam falsamente marcadas como `unhealthy` antes de terminarem o warmup.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Script `entrypoint.sh` Seguro com `exec` e Graceful Trap para Contentores (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env sh
set -eu

# Validar variáveis obrigatórias no arranque (fail-fast)
: "\${DATABASE_URL:?Variável DATABASE_URL é obrigatória}"

# Usar 'exec' para substituir o processo shell pela aplicação final (recebe SIGTERM diretamente)
echo '{"level":"info","msg":"A iniciar servidor aplicacional..."}'
exec /usr/local/bin/app-server --port 8080`,
        explanation:
          'Padrão de entrypoint minimalista que valida pré-requisitos e usa `exec` para garantir que o processo da aplicação receba `SIGTERM` diretamente durante o deploy.',
      },
    ],
  },
  'mod09-cap08': {
    extraSubtopics: [
      {
        id: 'mod09-cap08-ext01',
        title: 'Drop All Capabilities (`--cap-drop=ALL`) e `--security-opt=no-new-privileges`',
        content: [
          'Por padrão, o Docker concede cerca de 14 capabilities Linux aos contentores (incluindo `CAP_NET_RAW` usada em spoofing de rede). A postura segura remove todas (`--cap-drop=ALL`) e adiciona apenas as estritamente necessárias.',
          'Ativar `--security-opt=no-new-privileges:true` bloqueia qualquer tentativa dentro do contentor de ganhar privilégios adicionais através de binários `setuid` ou capabilities de ficheiro.',
        ],
      },
      {
        id: 'mod09-cap08-ext02',
        title: 'Assinatura Criptográfica de Imagens (Cosign) e Prevenção de Root Daemon Socket',
        content: [
          'Montar `-v /var/run/docker.sock:/var/run/docker.sock` num contentor concede controlo equivalente a `root` completo sobre todo o servidor host. Ferramentas de monitorização ou CI devem usar proxies restritos do socket (ex.: docker-socket-proxy apenas com endpoints `GET`) ou builds sem daemon como Kaniko/BuildKit rootless.',
          'Assinar imagens após o scan de vulnerabilidades com `cosign` e validar a assinatura antes do deploy impede execução de imagens adulteradas no registry.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Hardening Completo de Contentor em `compose.yaml` (YAML)',
        language: 'yaml',
        code: `services:
  payment_worker:
    image: registry.internal/payments/worker@sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08
    user: "10001:10001"
    read_only: true
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    pids_limit: 128
    mem_limit: 512m
    cpus: 1.0`,
        explanation:
          'Manifesto Compose aplicando defesa em profundidade: imagem fixada por digest SHA-256, utilizador não-root, raiz só-de-leitura, remoção total de capabilities e proteção contra fork bombs (`pids_limit`).',
      },
    ],
  },
  'mod09-cap09': {
    extraSubtopics: [
      {
        id: 'mod09-cap09-ext01',
        title: 'CPU Throttling (CFS Quota) vs. CPU Shares e Impacto na Latência',
        content: [
          'Ao limitar `--cpus=1.0`, o agendador CFS do Linux atribui uma quota de 100 ms por cada período de 100 ms. Um processo multi-threaded (como JVM ou Node.js libuv) que use 4 núcleos durante 25 ms consome toda a quota e fica congelado (*throttled*) os restantes 75 ms, causando picos inesperados de latência p99.',
          'Monitorizar `nr_throttled` em `/sys/fs/cgroup/cpu.stat` permite detetar quando limites rígidos de CPU estão a degradar latência de APIs.',
        ],
      },
      {
        id: 'mod09-cap09-ext02',
        title: 'Registry Mirrors, Passagem de Variáveis de Ambiente vs. `.env` e Rootless Docker',
        content: [
          'Em redes empresariais fechadas, configurar um *Pull-Through Cache Registry Mirror* no `/etc/docker/daemon.json` evita falhas por limites de rate limiting do Docker Hub e acelera deploys repetidos.',
          'Executar o daemon em modo *Docker Rootless* corre o próprio `dockerd` e `containerd` dentro do espaço de utilizador sem privilégios de root, elevando significativamente a segurança em hosts partilhados.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Diagnóstico de CPU Throttling e Utilização Real de Memória/CPU em Runtime (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Panorama instantâneo de CPU, RAM, I/O de bloco e PIDs de todos os contentores
docker stats --no-stream --format "table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}\\t{{.MemPerc}}\\t{{.PIDs}}"

# Verificar se um contentor está a sofrer congelamentos por CFS CPU Throttling
CID=$(docker ps -q | head -n 1)
docker exec "\${CID}" cat /sys/fs/cgroup/cpu.stat 2>/dev/null || true`,
        explanation:
          'Inspeção rápida de consumo de recursos e estatísticas `cpu.stat` (`throttled_usec`) para diagnosticar lentidões causadas por limites de CPU apertados.',
      },
    ],
  },
};
