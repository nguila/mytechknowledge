import { ModuleData } from '../../types/knowledge';

export const module07: ModuleData = {
  id: 'business-intelligence',
  number: '07',
  slug: 'business-intelligence',
  title: 'Visualização de Dados e Business Intelligence',
  shortTitle: 'Business Intelligence',
  domain: 'dados-analytics',
  domainLabel: 'Dados & Analytics',
  iconName: 'BarChart3',
  description:
    'Princípios cognitivos de visualização, arquitetura de dashboards operacionais e estratégicos, storytelling com dados, KPIs, interpretação estatística, observabilidade e Grafana.',
  objectives: [
    'Aplicar princípios de perceção visual, relação sinal-ruído e seleção adequada de gráficos.',
    'Projetar dashboards estratégicos e operacionais com hierarquia clara, baixa latência e acessibilidade.',
    'Evitar armadilhas estatísticas comuns (médias enganadoras, Paradoxo de Simpson, correlação vs. causalidade).',
    'Dominar os três pilares da observabilidade (Métricas, Logs, Traces) e consultas PromQL em Grafana.',
  ],
  chapters: [
    {
      id: 'mod07-cap01',
      number: '01',
      title: 'Princípios de Visualização de Dados',
      subtitle: 'Perceção pré-atentiva, Data-Ink Ratio (Tufte), escolha de gráficos e codificação visual.',
      definition: [
        'A visualização de dados é a tradução de relações quantitativas, temporais, categóricas ou geoespaciais para representações gráficas que exploram a capacidade paralela do sistema visual humano para detetar padrões, tendências e desvios instantaneamente.',
      ],
      theory: [
        'Segundo os estudos clássicos de Cleveland & McGill e os princípios de Edward Tufte, a precisão da leitura humana obedece a uma hierarquia rigorosa: posição ao longo de uma escala comum (gráficos de barras e dispersão) é interpretada com máxima exatidão, seguida de comprimento, ângulo/inclinação (gráficos circulares), área e, por último, saturação de cor.',
        'O princípio do Data-Ink Ratio maximiza a tinta/pixéis dedicados a transmitir informação real e elimina "chartjunk" (efeitos 3D distorcedores, grelhas pesadas, sombras supérfluas e legendas redundantes). Os atributos pré-atentivos (tamanho, cor contrastante, posição destacada) guiam o olhar em menos de 250 milissegundos antes da leitura consciente.',
      ],
      technicalDetails: [
        {
          id: 'mod07-cap01-sub01',
          title: 'Guia Técnico de Seleção de Gráficos',
          content: [
            'Evolução temporal contínua: Gráfico de Linhas (Line Chart) ou Área empilhada (apenas para poucas séries somáveis). Comparação entre categorias discretas: Gráfico de Barras Horizontais (ideal quando nomes são longos) ou Verticais com eixo base obrigatoriamente em zero (truncar o eixo Y em barras distorce visualmente proporções).',
            'Distribuição de variáveis: Histograma ou Box Plot (evitar esconder dispersão atrás de barras de média). Correlação entre duas grandezas contínuas: Scatter Plot. Composição parte-todo: Barras empilhadas 100% ou Treemap; evitar gráficos circulares (Pie/Donut) com mais de 3–4 fatias.',
          ],
        },
      ],
      architecture: {
        description: [
          'Aplicação sistemática de atributos pré-atentivos: fundo neutro silencioso, séries secundárias em cinzento suave e cor de destaque reservada exclusivamente ao sinal crítico.',
        ],
        components: [
          {
            name: 'Escala de Posição Comum (Base Zero)',
            role: 'Preserva proporcionalidade fiel entre magnitudes comparadas.',
            details: 'Obrigatório iniciar em 0 para gráficos de barras; linhas podem ajustar escala se o foco for variação marginal.',
          },
          {
            name: 'Codificação Cromática Intencional',
            role: 'Paletas sequenciais (intensidade contínua), divergentes (desvio positivo/negativo) e categóricas (máx. 6–7 cores distintas).',
            details: 'Evitar paletas arco-íris (rainbow) e combinações vermelho-verde sem redundância de ícone/texto.',
          },
        ],
      },
      usageExamples: [
        'Substituir um gráfico circular 3D com 12 fatias por um gráfico de barras horizontais ordenado decrescentemente.',
      ],
      codeExamples: [
        {
          title: 'Especificação Declarativa de Gráfico de Dispersão com Regressão (Vega-Lite JSON)',
          language: 'json',
          explanation:
            'Mostra como especificações declarativas ("Grammar of Graphics") codificam canais visuais (`x`, `y`, `color`, `tooltip`) diretamente a partir de dados estruturados.',
          code: `{
  "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
  "description": "Latência p99 vs Throughput por Serviço",
  "data": { "url": "/api/metrics/service-performance.json" },
  "mark": { "type": "point", "filled": true, "size": 70 },
  "encoding": {
    "x": { "field": "requests_per_sec", "type": "quantitative", "title": "Throughput (req/s)" },
    "y": { "field": "p99_latency_ms", "type": "quantitative", "title": "Latência p99 (ms)" },
    "color": { "field": "tier", "type": "nominal", "title": "Criticidade" },
    "tooltip": [
      { "field": "service_name", "type": "nominal" },
      { "field": "p99_latency_ms", "type": "quantitative" }
    ]
  }
}`,
        },
      ],
      comparisonTable: {
        title: 'Mapeamento Objetivo Analítico -> Tipo de Visualização',
        headers: ['Objetivo Analítico', 'Visualização Recomendada', 'Visualização a Evitar'],
        rows: [
          ['Tendência temporal contínua', 'Line Chart / Slopegraph', 'Pie Chart por mês'],
          ['Ranking / Comparação categórica', 'Horizontal Bar Chart ordenado', 'Radar Chart / 3D Bars'],
          ['Distribuição e Outliers', 'Histograma / Boxplot / Violin', 'Barra única só com Média'],
          ['Parte do todo (> 4 categorias)', 'Treemap / Stacked Bar ordenado', 'Pie Chart com muitas fatias pequenas'],
        ],
      },
      advantages: [
        'Reduz carga cognitiva e acelera decisões corretas baseadas em evidência visual fiel.',
      ],
      limitations: [
        'Visualizações enganadoras (eixos truncados, áreas quadráticas mal escaladas) induzem conclusões erradas mesmo com dados exatos.',
      ],
      bestPractices: [
        'Ordenar barras por magnitude (salvo quando o eixo tiver ordem natural como tempo ou escalões etários).',
        'Rotular diretamente séries importantes em vez de obrigar o leitor a saltar constantemente entre gráfico e legenda.',
      ],
      enterpriseUseCases: [
        'Relatórios executivos mensais e painéis de controlo de qualidade industrial.',
      ],
      relatedTechnologies: [
        { name: 'Vega-Lite / Apache ECharts / D3.js', relationship: 'Motores declarativos e programáticos de visualização web.' },
      ],
      summary: [
        'Posição em escala comum (barras/pontos) é mais precisa que ângulos (pie charts) ou áreas.',
        'Maximizar Data-Ink Ratio removendo efeitos 3D, bordas redundantes e ruído visual.',
      ],
    },
    {
      id: 'mod07-cap02',
      number: '02',
      title: 'Construção de Dashboards',
      subtitle: 'Arquitetura visual (padrão F/Z), densidade informacional, filtros globais, drill-down e performance de queries.',
      definition: [
        'Um dashboard é uma interface visual consolidada que agrupa os indicadores mais críticos necessários para atingir um ou mais objetivos organizacionais ou operacionais numa única vista coerente, permitindo monitorização rápida e investigação direcionada (drill-down).',
      ],
      theory: [
        'Um dashboard eficaz segue a pirâmide da informação (Shneiderman Mantra: "Overview first, zoom and filter, then details-on-demand"): o topo esquerdo (zona de maior atenção natural na leitura ocidental em padrão F/Z) apresenta os KPIs sumários globais; a zona central apresenta tendências e decomposições comparativas; a base ou vistas secundárias apresentam tabelas granulares de detalhe.',
        'Do ponto de vista técnico de engenharia de BI, o desempenho de um dashboard depende da camada de serving: evitar queries diretas pesadas sobre tabelas Bronze bilionárias usando tabelas Gold pré-agregadas, vistas materializadas e caches de resultados.',
      ],
      technicalDetails: [
        {
          id: 'mod07-cap02-sub01',
          title: 'Design de Filtros e Orçamento de Widgets',
          content: [
            'Limitar um ecrã de dashboard a 5–9 elementos visuais coesos evita sobrecarga cognitiva ("dashboard soup"). Filtros globais (período temporal, região, unidade de negócio) devem estar alinhados consistentemente no topo e mostrar claramente o estado ativo aplicado para ninguém interpretar números filtrados pensando serem globais.',
          ],
        },
      ],
      architecture: {
        description: [
          'Layout estruturado em 3 faixas hierárquicas alimentado por camada semântica e agregações materializadas.',
        ],
        components: [
          {
            name: 'Faixa Superior (KPI Summary Strip)',
            role: '3 a 5 cartões KPI com valor atual, referência (alvo/período anterior) e tendência.',
            details: 'Alinhamento tabular numérico estrito.',
          },
          {
            name: 'Faixa Central (Tendência & Decomposição)',
            role: '2 a 3 gráficos interligados com cross-filtering.',
            details: 'Selecionar uma categoria filtra dinamicamente os painéis adjacentes.',
          },
          {
            name: 'Camada de Detalhe (Drill-Through Table)',
            role: 'Tabela paginada com registos individuais acionada sob demanda.',
            details: 'Não carrega milhares de linhas no carregamento inicial se não for solicitada.',
          },
        ],
      },
      usageExamples: [
        'Dashboard comercial multi-nível com resumo nacional no topo, evolução semanal por canal no centro e detalhe por loja via drill-through.',
      ],
      codeExamples: [
        {
          title: 'Tabela Agregada Materializada para Acelerar Dashboards de BI (SQL)',
          language: 'sql',
          explanation:
            'Pré-agrega dados diários por dimensões principais na camada Gold para que o dashboard responda em < 200 ms em vez de varrer dezenas de milhões de linhas de eventos.',
          code: `CREATE MATERIALIZED VIEW gold.mv_daily_sales_dashboard AS
SELECT
    d.full_date,
    d.fiscal_quarter,
    s.region_code,
    p.category_name,
    COUNT(DISTINCT f.order_id) AS orders_count,
    SUM(f.units_sold)          AS total_units,
    SUM(f.net_revenue_eur)     AS net_revenue_eur,
    SUM(f.gross_margin_eur)    AS gross_margin_eur
FROM dw.fact_sales f
JOIN dw.dim_date d    ON f.date_sk = d.date_sk
JOIN dw.dim_store s   ON f.store_sk = s.store_sk
JOIN dw.dim_product p ON f.product_sk = p.product_sk
GROUP BY 1, 2, 3, 4;`,
        },
      ],
      advantages: [
        'Alinhamento imediato de equipas através de uma vista partilhada e responsiva (< 2s de carregamento).',
      ],
      limitations: [
        'Dashboards que tentam responder a todas as perguntas possíveis de todos os departamentos tornam-se inutilizáveis.',
      ],
      bestPractices: [
        'Desenhar cada dashboard para uma persona e uma decisão específica.',
        'Garantir latência de carregamento inferior a 3 segundos usando tabelas Gold agregadas ou extratos em memória.',
      ],
      enterpriseUseCases: [
        'Portais corporativos Power BI / Apache Superset / Tableau integrados com Data Warehouses Snowflake/BigQuery.',
      ],
      relatedTechnologies: [
        { name: 'Apache Superset / Power BI / Tableau / Metabase', relationship: 'Plataformas líderes de construção de dashboards BI.' },
      ],
      summary: [
        'Seguir o fluxo Overview -> Zoom/Filter -> Details-on-Demand respeitando a leitura em padrão F/Z.',
        'Alimentar dashboards com tabelas Gold pré-agregadas para garantir latência baixa.',
      ],
    },
    {
      id: 'mod07-cap03',
      number: '03',
      title: 'Storytelling com Dados',
      subtitle: 'Narrativa analítica (Contexto, Tensão, Resolução), títulos acionáveis, anotações e foco visual.',
      definition: [
        'Storytelling com dados é a prática de estruturar dados, visualizações e narrativa contextual para explicar não apenas O QUE aconteceu, mas POR QUE aconteceu e QUE AÇÃO deve ser tomada — transformando gráficos passivos em argumentos claros para decisão.',
      ],
      theory: [
        'Enquanto a análise exploratória procura descobrir padrões desconhecidos, a comunicação explicativa (Storytelling) apresenta uma conclusão fundamentada. Cole Nussbaumer Knaflic define seis etapas essenciais: compreender o contexto (audiência e decisão), escolher a visualização apropriada, eliminar saturação visual, focar a atenção (cor estratégica e tamanho), pensar como um designer e contar uma história com princípio, meio e fim.',
      ],
      technicalDetails: [
        {
          id: 'mod07-cap03-sub01',
          title: 'Títulos Declarativos e Anotações Diretas no Gráfico',
          content: [
            'Em vez de intitular um gráfico apenas com "Vendas Mensais 2026" (descritivo passivo), o título acionável afirma a conclusão: "Vendas cresceram 18% no 3º trimestre após lançamento do checkout expresso". Anotações textuais diretamente sobre picos ou quebras (ex.: "Falha de fornecedor — 14 Out") poupam reuniões inteiras de especulação.',
          ],
        },
      ],
      architecture: {
        description: [
          'Estrutura narrativa em 3 atos aplicada a apresentações e relatórios analíticos.',
        ],
        components: [
          {
            name: 'Contextualização (Setup)',
            role: 'Estabelece a linha de base histórica e o objetivo esperado.',
            details: 'Define o "normal" para o leitor.',
          },
          {
            name: 'Desvio / Insight (Conflito)',
            role: 'Destaca visualmente a anomalia, oportunidade ou gargalo descoberto nos dados.',
            details: 'Isola o sinal com cor de contraste sobre fundo neutro.',
          },
          {
            name: 'Recomendação (Resolução)',
            role: 'Quantifica o impacto esperado da ação proposta.',
            details: 'Conecta análise à decisão de negócio.',
          },
        ],
      },
      usageExamples: [
        'Relatório trimestral demonstrando por que o aumento de tráfego móvel não se converteu em receita devido à latência no pagamento iOS.',
      ],
      codeExamples: [
        {
          title: 'Estruturação de Metadados Narrativos e Anotações em Relatório Analítico (JSON)',
          language: 'json',
          explanation:
            'Exemplifica como sistemas de BI narrativo estruturam linha de base, anotações de eventos operacionais e conclusão acionável.',
          code: `{
  "headline": "Taxa de abandono no checkout caiu 4,2 pp após ativação de pagamentos instantâneos",
  "baseline": { "period": "Q3 2026", "abandonment_rate_pct": 21.8 },
  "current":  { "period": "Q4 2026", "abandonment_rate_pct": 17.6 },
  "annotations": [
    { "date": "2026-10-12", "label": "Deploy Checkout v3.4 + SEPA Instant" },
    { "date": "2026-11-27", "label": "Pico Black Friday (+310% volume)" }
  ],
  "recommended_action": "Expandir método instantâneo para mercados Espanha e França no Q1 2027"
}`,
        },
      ],
      advantages: [
        'Aumenta drasticamente a adoção das conclusões analíticas por stakeholders não-técnicos.',
      ],
      limitations: [
        'Risco de enviesamento de confirmação (cherry-picking): a narrativa deve emergir honestamente da evidência completa, nunca ocultar dados contrários.',
      ],
      bestPractices: [
        'Escrever títulos orientados ao insight principal, não apenas ao nome das colunas.',
        'Anotar sempre eventos externos conhecidos (campanhas, feriados, incidentes técnicos) diretamente nas séries temporais.',
      ],
      enterpriseUseCases: [
        'Business Reviews executivos (QBR), post-mortems de incidentes com impacto financeiro e propostas de investimento.',
      ],
      relatedTechnologies: [
        { name: 'Quarto / Jupyter / Observable', relationship: 'Ferramentas de publicação que combinam código, gráficos interativos e narrativa.' },
      ],
      summary: [
        'Storytelling conecta Contexto -> Insight -> Ação.',
        'Títulos conclusivos, foco por contraste e anotações diretas eliminam ambiguidade.',
      ],
    },
    {
      id: 'mod07-cap04',
      number: '04',
      title: 'Visualização de KPIs',
      subtitle: 'Contextualização de números (Targets, YoY/MoM), Bullet Charts, Sparklines e thresholds claros.',
      definition: [
        'Um número isolado num cartão KPI (ex.: "42.300 €") não tem significado acionável por si só. A visualização eficaz de KPIs exige sempre contexto comparativo: tendência temporal recente (Sparkline), comparação homóloga/anterior (MoM, YoY) e distância face ao objetivo ou orçamento (Target / Threshold).',
      ],
      theory: [
        'Stephen Few popularizou o Bullet Chart como substituto compacto e rigoroso para manómetros/velocímetros (gauges), que desperdiçam demasiado espaço de ecrã: num único retângulo linear, o Bullet Chart exibe a barra do valor atual, uma linha vertical perpendicular para a meta (target) e faixas de fundo discretas indicando desempenho insatisfatório, satisfatório e ótimo.',
      ],
      technicalDetails: [
        {
          id: 'mod07-cap04-sub01',
          title: 'Polaridade do KPI e Formatação Numérica',
          content: [
            'Nem todo aumento é positivo: subida de receita é favorável (verde), mas subida de Churn ou Tempo Médio de Resposta é desfavorável (vermelho). Além disso, recomenda-se sempre incluir um símbolo direcional explícito (`▲ +4,2%` / `▼ -1,8%`) além da cor para garantir acessibilidade a utilizadores daltónicos e clareza em impressões monocromáticas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Anatomia de um cartão KPI completo: Rótulo -> Valor Primário Tabular -> Delta Comparativo com Símbolo -> Referência de Meta -> Sparkline de Tendência.',
        ],
        components: [
          {
            name: 'Bullet Chart',
            role: 'Comparação compacta de valor real vs. meta e bandas qualitativas.',
            details: 'Economiza até 75% de área face a mostradores circulares.',
          },
          {
            name: 'Sparkline',
            role: 'Mini-gráfico de linha sem eixos que mostra a trajetória recente (ex.: últimos 30 dias).',
            details: 'Revela se um valor estável hoje resulta de subida ou queda abrupta.',
          },
        ],
      },
      usageExamples: [
        'Acompanhamento de execução orçamental de receitas por unidade de negócio usando Bullet Charts.',
      ],
      codeExamples: [
        {
          title: 'Query SQL de KPIs com Variação MoM, YoY e Atingimento de Meta',
          language: 'sql',
          explanation:
            'Prepara numa única consulta estruturada o valor atual, período anterior, ano homólogo e percentagem de cumprimento de meta.',
          code: `WITH monthly_kpi AS (
    SELECT
        DATE_TRUNC('month', full_date) AS kpi_month,
        SUM(net_revenue_eur)           AS revenue_eur
    FROM dw.fact_sales f
    JOIN dw.dim_date d ON f.date_sk = d.date_sk
    GROUP BY 1
),
with_lags AS (
    SELECT
        m.kpi_month,
        m.revenue_eur,
        LAG(m.revenue_eur, 1)  OVER (ORDER BY m.kpi_month) AS prev_month_eur,
        LAG(m.revenue_eur, 12) OVER (ORDER BY m.kpi_month) AS prev_year_eur,
        t.target_revenue_eur
    FROM monthly_kpi m
    LEFT JOIN dw.dim_monthly_targets t ON m.kpi_month = t.target_month
)
SELECT
    kpi_month,
    revenue_eur,
    target_revenue_eur,
    ROUND(100.0 * (revenue_eur - prev_month_eur) / NULLIF(prev_month_eur, 0), 2) AS mom_pct,
    ROUND(100.0 * (revenue_eur - prev_year_eur)  / NULLIF(prev_year_eur, 0), 2)  AS yoy_pct,
    ROUND(100.0 * revenue_eur / NULLIF(target_revenue_eur, 0), 2)                AS target_attainment_pct
FROM with_lags
ORDER BY kpi_month DESC;`,
        },
      ],
      advantages: [
        'Evita interpretações subjetivas ao ancorar cada métrica a metas e séries históricas claras.',
      ],
      limitations: [
        'Excesso de KPIs no mesmo ecrã dilui o foco no que é realmente "Key" (chave).',
      ],
      bestPractices: [
        'Usar `font-variant-numeric: tabular-nums` em todos os cartões KPI e tabelas.',
        'Substituir mostradores tipo velocímetro (gauges) por Bullet Charts ou barras de progresso limpas.',
      ],
      enterpriseUseCases: [
        'Scorecards executivos de vendas, SLAs de suporte ao cliente e execução financeira.',
      ],
      relatedTechnologies: [
        { name: 'IBCS (International Business Communication Standards)', relationship: 'Norma internacional para notação consistente de desvios e comparações em relatórios financeiros.' },
      ],
      summary: [
        'Um KPI precisa sempre de contexto: valor atual, tendência (sparkline), comparação temporal e meta.',
        'Bullet Charts comunicam desempenho vs. meta de forma muito mais compacta e precisa que gauges.',
      ],
    },
    {
      id: 'mod07-cap05',
      number: '05',
      title: 'Dashboards Operacionais vs. Estratégicos',
      subtitle: 'Horizontes temporais, audiências, granularidade de dados, latência de atualização e painéis analíticos/táticos.',
      definition: [
        'Os dashboards classificam-se fundamentalmente pelo propósito decisório e horizonte temporal: Dashboards Estratégicos monitorizam objetivos de longo prazo da direção executiva; Dashboards Táticos/Analíticos permitem explorar causas raiz entre períodos e segmentos; Dashboards Operacionais monitorizam processos em tempo real (ou quase-real) para ação corretiva imediata.',
      ],
      theory: [
        'Confundir estes dois tipos num único ecrã produz interfaces ineficazes: executivos não precisam de saber a latência instantânea de um servidor específico, e operadores de centro de controlo não agem em cima de médias trimestrais.',
      ],
      technicalDetails: [
        {
          id: 'mod07-cap05-sub01',
          title: 'Diferenças Arquiteturais no Backend',
          content: [
            'Dashboards Estratégicos consomem normalmente o Data Warehouse corporativo (atualizações diárias/horárias, dados altamente conformados e auditados). Dashboards Operacionais consomem frequentemente streaming engines, bases OLAP em tempo real (ClickHouse/Pinot) ou APIs/métricas Prometheus (atualização de segundos a minutos).',
          ],
        },
      ],
      architecture: {
        description: [
          'Mapeamento dos três horizontes de BI às respetivas fontes de dados e cadências de atualização.',
        ],
        components: [
          {
            name: 'Camada Operacional (Real-time)',
            role: 'Alertas imediatos, filas em atraso, estado de serviços, expedições do dia.',
            details: 'Atualização contínua (segundos/minutos), foco em exceções.',
          },
          {
            name: 'Camada Estratégica (Executiva)',
            role: 'Rentabilidade, quota de mercado, crescimento YoY, cumprimento orçamental.',
            details: 'Atualização diária/mensal, dados reconciliados com contabilidade.',
          },
        ],
      },
      usageExamples: [
        'Operacional: Painel NOC/SOC de infraestrutura ou monitorização de entregas do próprio dia num centro logístico.',
        'Estratégico: Painel trimestral do Conselho de Administração comparando EBITDA e retenção de clientes face ao orçamento anual.',
      ],
      codeExamples: [
        {
          title: 'Query Operacional de Exceções em Tempo Real (ClickHouse / SQL)',
          language: 'sql',
          explanation:
            'Num dashboard operacional, o objetivo é evidenciar imediatamente itens em risco de violar SLA nos últimos 60 minutos.',
          code: `SELECT
    warehouse_id,
    COUNT(*)                                                  AS pending_orders,
    COUNTIf(dateDiff('minute', created_at, now()) > 45)       AS sla_breach_risk,
    round(quantile(0.95)(processing_seconds), 1)              AS p95_pick_seconds
FROM realtime_ops.warehouse_events
WHERE event_time >= now() - INTERVAL 1 HOUR
  AND order_status = 'PACKING'
GROUP BY warehouse_id
HAVING sla_breach_risk > 0
ORDER BY sla_breach_risk DESC;`,
        },
      ],
      comparisonTable: {
        title: 'Dashboards Operacionais vs. Táticos vs. Estratégicos',
        headers: ['Característica', 'Operacional', 'Tático / Analítico', 'Estratégico'],
        rows: [
          ['Audiência', 'Operadores, SREs, Supervisores', 'Analistas, Gestores de Área', 'Direção Executiva (C-Level)'],
          ['Horizonte Temporal', 'Agora / Últimas horas / Hoje', 'Semanas / Meses', 'Trimestres / Anos'],
          ['Frequência de Refresh', 'Segundos a minutos', 'Horária a diária', 'Diária a mensal'],
          ['Ação Típica', 'Intervenção corretiva imediata', 'Otimização de processos e campanhas', 'Alocação de capital e metas'],
        ],
      },
      advantages: [
        'Alinhamento perfeito entre cadência dos dados, complexidade de interação e velocidade de decisão.',
      ],
      limitations: [
        'Tentar servir relatórios estratégicos auditados a partir de streams não reconciliados gera discrepâncias com a contabilidade.',
      ],
      bestPractices: [
        'Construir dashboards operacionais orientados a exceções ("o que precisa de atenção agora") em vez de listar tudo o que corre bem.',
      ],
      enterpriseUseCases: [
        'Centros de operações de frotas aéreas, logística e centros de suporte técnico.',
      ],
      relatedTechnologies: [
        { name: 'Grafana / Apache Pinot / ClickHouse', relationship: 'Motores de eleição para dashboards operacionais de alta frequência.' },
      ],
      summary: [
        'Operacionais focam o presente imediato e exceções; Estratégicos focam metas de longo prazo e dados reconciliados.',
      ],
    },
    {
      id: 'mod07-cap06',
      number: '06',
      title: 'Boas Práticas de Usabilidade',
      subtitle: 'Acessibilidade (WCAG, daltonismo), consistência de layout, feedback de latência, contexto e confiança.',
      definition: [
        'A usabilidade em Business Intelligence garante que qualquer utilizador autorizado consegue interpretar corretamente os números, aplicar filtros sem ambiguidade, navegar entre níveis de detalhe e confiar na frescura e proveniência dos dados exibidos.',
      ],
      theory: [
        'Cerca de 8% dos homens possuem algum grau de deficiência na perceção de cores (predominantemente deuteranopia/protanopia — dificuldade entre vermelho e verde). Portanto, nunca se deve depender exclusivamente da cor (Hue-Only Signaling) para indicar estados críticos: é obrigatório combinar cor + forma/ícone/texto.',
      ],
      technicalDetails: [
        {
          id: 'mod07-cap06-sub01',
          title: 'Transparência de Metadados e Design Responsivo',
          content: [
            'Todo dashboard profissional deve exibir discretamente a data/hora da última atualização bem-sucedida dos dados ("Dados atualizados até 11 Dez 2026, 08:00 UTC"), evitando decisões sobre dados desatualizados durante falhas de pipeline.',
            'Utilizar unidades explícitas em todos os eixos e cabeçalhos (`Receita (€)`, `Latência (ms)`), formatação numérica consistente (tabular-nums) e estados vazios claros ("Sem transações registadas para os filtros selecionados") em vez de gráficos em branco confusos.',
          ],
        },
      ],
      architecture: {
        description: [
          'Princípios ergonómicos aplicados à camada de apresentação BI: contraste >= 4.5:1, navegação previsível e indicação clara de frescura e filtros.',
        ],
        components: [
          {
            name: 'Paleta Acessível (Colorblind-Safe)',
            role: 'Combinações como Azul/Laranja (Okabe-Ito / Viridis) em vez de Vermelho/Verde puros.',
            details: 'Sempre acompanhadas de rótulos ou símbolos direcionais.',
          },
          {
            name: 'Indicador de Frescura e Glossário',
            role: 'Tooltips explicando a fórmula exata de cada métrica e timestamp do último refresh.',
            details: 'Reduz pedidos de esclarecimento à equipa de dados.',
          },
        ],
      },
      usageExamples: [
        'Adição de tooltips "Como é calculado" em cada cartão KPI explicando exclusões (ex.: exclui encomendas canceladas e IVA).',
      ],
      codeExamples: [
        {
          title: 'Configuração de Tema Corporativo Acessível para Ferramentas BI (Power BI Theme JSON)',
          language: 'json',
          explanation:
            'Define paleta daltónica-segura (Okabe-Ito inspirada), tipografia consistente e alinhamento padronizado num tema reutilizável.',
          code: `{
  "name": "Enterprise Accessible Light",
  "dataColors": [
    "#1D4ED8",
    "#EA580C",
    "#0F766E",
    "#6D28D9",
    "#CA8A04",
    "#475569"
  ],
  "good": "#15803D",
  "neutral": "#64748B",
  "bad": "#B91C1C",
  "textClasses": {
    "title": { "fontFace": "Segoe UI Semibold", "fontSize": 13, "color": "#0F172A" },
    "label": { "fontFace": "Segoe UI", "fontSize": 10, "color": "#475569" }
  }
}`,
        },
      ],
      advantages: [
        'Adoção mais ampla em toda a empresa com menor taxa de erros de leitura.',
      ],
      limitations: [
        'Personalizações excessivas por departamento comprometem a consistência visual corporativa.',
      ],
      bestPractices: [
        'Indicar sempre o fuso horário e o timestamp da última carga de dados.',
        'Evitar barras de rolagem horizontais dentro de dashboards e manter nomes de métricas consistentes entre páginas.',
      ],
      enterpriseUseCases: [
        'Portais de BI corporativos padronizados com guias de estilo e acessibilidade WCAG AA.',
      ],
      relatedTechnologies: [
        { name: 'WCAG 2.2 / ColorBrewer / Viridis', relationship: 'Referências padrão para contraste e paletas cientificamente seguras.' },
      ],
      summary: [
        'Nunca comunicar estado apenas por cor; combinar com texto/ícones e usar paletas seguras para daltonismo.',
        'Exibir sempre frescura dos dados, unidades explícitas e definições em tooltips.',
      ],
    },
    {
      id: 'mod07-cap07',
      number: '07',
      title: 'Interpretação de Métricas',
      subtitle: 'Média vs. Mediana/Percentis, Paradoxo de Simpson, Correlação vs. Causalidade, Sobrevivência e Lei de Goodhart.',
      definition: [
        'A interpretação rigorosa de métricas consiste na aplicação de pensamento estatístico crítico para evitar conclusões falsas extraídas de números aparentemente válidos em relatórios ou dashboards.',
      ],
      theory: [
        'A média aritmética é extremamente sensível a outliers e distribuições assimétricas (como tempos de resposta ou rendimentos): se 99 pedidos demorarem 20 ms e 1 pedido demorar 20.000 ms, a média será ~220 ms (escondendo a experiência real de ambos). Mediana (p50) e percentis altos (p95, p99) revelam a distribuição real.',
        'O Paradoxo de Simpson ocorre quando uma tendência observada em vários grupos isolados inverte-se quando os grupos são agregados (devido a tamanhos desiguais ou variável confundidora). E a Lei de Goodhart alerta: "Quando uma medida se torna um alvo, deixa de ser uma boa medida" (ex.: premiar apenas por número de tickets fechados reduz a qualidade da resolução).',
      ],
      technicalDetails: [
        {
          id: 'mod07-cap07-sub01',
          title: 'Correlação vs. Causalidade e Viés de Sobrevivência',
          content: [
            'Duas séries podem crescer juntas por pura coincidência (correlação espúria) ou por uma terceira variável oculta (variável confundidora — ex.: vendas de gelados e afogamentos crescem ambos no verão devido à temperatura). Para provar causalidade são necessárias experiências controladas (Testes A/B aleatorizados) ou métodos quasi-experimentais.',
            'O Viés de Sobrevivência (Survivorship Bias) analisa apenas entidades que passaram um filtro (ex.: medir satisfação apenas dos clientes que ainda não cancelaram a subscrição), distorcendo severamente a realidade.',
          ],
        },
      ],
      architecture: {
        description: [
          'Framework de validação estatística de métricas antes de tomar decisões estratégicas: Verificar Distribuição (p50/p95/p99) -> Desagregar Segmentos (Simpson) -> Controlar Confundidores -> Validar Métricas de Guardrail (Goodhart).',
        ],
        components: [
          {
            name: 'Guardrail Metrics (Métricas de Contrapeso)',
            role: 'Emparelham métricas de otimização com métricas de proteção (ex.: velocidade de atendimento vs. taxa de reabertura de tickets).',
            details: 'Mitiga efeitos perversos da Lei de Goodhart.',
          },
          {
            name: 'Percentis e Histogramas',
            role: 'Capturam caudas longas (long tail) em latência, valores de encomenda e tempos de ciclo.',
            details: 'Nunca fazer média de médias de grupos de tamanhos diferentes (usar soma ponderada).',
          },
        ],
      },
      usageExamples: [
        'Monitorização de SLA de APIs usando p95 e p99 em vez de latência média.',
        'Análise de conversão por canal e dispositivo separadamente para evitar conclusões invertidas pelo Paradoxo de Simpson.',
      ],
      codeExamples: [
        {
          title: 'Cálculo de Percentis Reais e Verificação Segmentada em SQL (PostgreSQL / DuckDB)',
          language: 'sql',
          explanation:
            'Substitui média simples por percentis p50, p90 e p99 e segmenta por dispositivo para prevenir o Paradoxo de Simpson.',
          code: `SELECT
    device_type,
    COUNT(*)                                               AS total_requests,
    ROUND(AVG(latency_ms), 1)                              AS avg_latency_ms,
    PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY latency_ms) AS p50_ms,
    PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY latency_ms) AS p95_ms,
    PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY latency_ms) AS p99_ms
FROM telemetry.api_requests
WHERE request_ts >= NOW() - INTERVAL '24 hours'
GROUP BY device_type;`,
        },
      ],
      advantages: [
        'Previne decisões estratégicas dispendiosas baseadas em ilusões estatísticas.',
      ],
      limitations: [
        'Percentis exatos (`PERCENTILE_CONT`) exigem ordenação; em volumes massivos usam-se aproximações eficientes como `t-digest` ou `DDSketch` (ou histogramas Prometheus `histogram_quantile`).',
      ],
      bestPractices: [
        'Nunca calcular "média de percentagens" ou "média de médias" sem ponderação pelo denominador.',
        'Acompanhar sempre KPIs principais com métricas de contrapeso (Guardrail Metrics).',
      ],
      enterpriseUseCases: [
        'Experimentação A/B de produto, gestão de SLAs de cloud e avaliação de eficácia de campanhas.',
      ],
      relatedTechnologies: [
        { name: 't-digest / HdrHistogram', relationship: 'Estruturas de dados que permitem agregar percentis distribuídos com precisão elevada.' },
      ],
      summary: [
        'Usar mediana e p95/p99 em distribuições assimétricas; desagregar segmentos para detetar o Paradoxo de Simpson.',
        'Emparelhar metas com métricas de contrapeso para neutralizar a Lei de Goodhart.',
      ],
    },
    {
      id: 'mod07-cap08',
      number: '08',
      title: 'Ferramentas de Observabilidade',
      subtitle: 'Os 3 Pilares (Métricas, Logs, Traces), OpenTelemetry, Prometheus, Loki/ELK e Jaeger/Tempo.',
      definition: [
        'Observabilidade é a capacidade de inferir o estado interno de um sistema distribuído complexo exclusivamente a partir das suas saídas externas (telemetria), permitindo diagnosticar falhas inéditas ("unknown unknowns") sem necessidade de alterar código em produção.',
      ],
      theory: [
        'A observabilidade moderna apoia-se em três pilares correlacionados: Métricas (séries temporais numéricas agregáveis de baixo custo — ex.: taxa de erros HTTP, CPU, Consumer Lag — ótimas para alertas e deteção de sintomas); Logs (registos discretos estruturados com timestamp e contexto de evento — ótimos para detalhes do erro); e Distributed Traces (rastreamento do caminho completo de um pedido através de múltiplos microsserviços e bases de dados via Spans ligados por um Trace ID).',
        'O padrão aberto OpenTelemetry (OTel) unifica a instrumentação e recolha dos três pilares com SDKs agnósticos a fornecedores.',
      ],
      technicalDetails: [
        {
          id: 'mod07-cap08-sub01',
          title: 'Correlação entre Pilares e Cardinalidade de Métricas',
          content: [
            'Uma prática poderosa são os Exemplars: um ponto de pico num gráfico de métrica (latência p99 alta no Prometheus) contém uma ligação direta ao `trace_id` específico dessa amostra lenta no Tempo/Jaeger, que por sua vez filtra os logs estruturados desse `trace_id` no Loki.',
            'Atenção crítica à Explosão de Cardinalidade em métricas: nunca colocar valores ilimitados (`user_id`, `order_id`, `ip`) como labels em métricas de séries temporais — identificadores únicos pertencem a Logs e Traces, não a Labels de Prometheus.',
          ],
        },
      ],
      architecture: {
        description: [
          'Serviços instrumentados com OpenTelemetry emitem telemetria para o OTel Collector, que encaminha Métricas (Prometheus/Mimir), Logs (Loki/OpenSearch) e Traces (Tempo/Jaeger) ligados por `trace_id`.',
        ],
        components: [
          {
            name: 'OpenTelemetry Collector',
            role: 'Recolha, filtragem, mascaramento PII e encaminhamento multi-destino via protocolo OTLP.',
            details: 'Desacopla o código aplicacional dos backends específicos de armazenamento.',
          },
          {
            name: 'Prometheus (Métricas) / Loki (Logs) / Tempo (Traces)',
            role: 'Motores especializados com indexação otimizada para cada tipo de sinal.',
            details: 'Todos consultáveis e correlacionáveis dentro de uma interface única (Grafana).',
          },
        ],
      },
      usageExamples: [
        'Diagnóstico de degradação intermitente num checkout: alerta na métrica RED -> salto via Exemplar para o Trace -> descoberta do Span lento numa query SQL sem índice.',
      ],
      codeExamples: [
        {
          title: 'Configuração de OpenTelemetry Collector (OTLP -> Prometheus, Loki e Tempo)',
          language: 'yaml',
          explanation:
            'Pipeline declarativo recebendo telemetria unificada OTLP via gRPC/HTTP e exportando métricas, logs e traces para backends especializados.',
          code: `receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  batch:
    timeout: 5s
    send_batch_size: 1024

exporters:
  prometheusremotewrite:
    endpoint: http://prometheus:9090/api/v1/write
  otlphttp/loki:
    endpoint: http://loki:3100/otlp
  otlp/tempo:
    endpoint: tempo:4317
    tls:
      insecure: true

service:
  pipelines:
    metrics:
      receivers: [otlp]
      processors: [batch]
      exporters: [prometheusremotewrite]
    logs:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlphttp/loki]
    traces:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlp/tempo]`,
        },
      ],
      advantages: [
        'Redução drástica do Mean Time To Resolution (MTTR) em arquiteturas de microsserviços.',
      ],
      limitations: [
        'Armazenar 100% dos traces e logs verbosos em alto tráfego encarece custos (exige Tail-Based Sampling e níveis de log controlados).',
      ],
      bestPractices: [
        'Instrumentar serviços seguindo o método RED (Rate, Errors, Duration) para serviços e USE (Utilization, Saturation, Errors) para recursos de infraestrutura.',
        'Evitar alta cardinalidade em labels de métricas.',
      ],
      enterpriseUseCases: [
        'Plataformas SRE de missão crítica e pipelines distribuídos de engenharia de dados.',
      ],
      relatedTechnologies: [
        { name: 'OpenTelemetry / Jaeger / ELK Stack', relationship: 'Ecossistema padrão de observabilidade cloud-native.' },
      ],
      summary: [
        'Métricas detetam anomalias rapidamente; Traces mapeiam onde o tempo foi gasto entre serviços; Logs detalham o contexto exato.',
        'OpenTelemetry padroniza a recolha; nunca usar IDs únicos como labels de métricas.',
      ],
    },
    {
      id: 'mod07-cap09',
      number: '09',
      title: 'Grafana e Monitorização Analítica',
      subtitle: 'Arquitetura Grafana, Data Sources múltiplos, PromQL (Rate, Histogram Quantile), variáveis dinâmicas e Alerting.',
      definition: [
        'O Grafana é a plataforma open-source de referência para visualização de séries temporais, observabilidade unificada e monitorização analítica em tempo real, conectando-se nativamente a dezenas de fontes de dados (Prometheus, Loki, Tempo, PostgreSQL, ClickHouse, Elasticsearch, CloudWatch) sem exigir replicação prévia para um único armazenamento.',
      ],
      theory: [
        'Ao consultar métricas de contadores no Prometheus via PromQL (ex.: `http_requests_total`), nunca se deve graficar o valor bruto acumulado diretamente; utiliza-se a função `rate(...[5m])` (taxa por segundo média num intervalo, lidando automaticamente com resets de contador quando um processo reinicia).',
        'Para calcular percentis de latência entre múltiplas instâncias, os Histogramas Prometheus registam buckets cumulativos (`_bucket{le="0.1"}`). A agregação correta calcula primeiro a soma das taxas por `le` (`sum by (le) (rate(..._bucket[5m]))`) e aplica depois `histogram_quantile(0.95, ...)` — nunca fazendo média de percentis pré-calculados por pod.',
      ],
      technicalDetails: [
        {
          id: 'mod07-cap09-sub01',
          title: 'Provisionamento como Código (Dashboards-as-Code) e Alerting',
          content: [
            'Em ambientes maduros, Data Sources, Dashboards JSON e Regras de Alerta são provisionados declarativamente em Git (via ficheiros YAML em `/etc/grafana/provisioning/` ou Kubernetes ConfigMaps/Grafana Operator) evitando configurações manuais perdidas em caso de recriação da instância.',
          ],
        },
      ],
      architecture: {
        description: [
          'Painel Grafana unificado consultando Prometheus (métricas RED), Loki (logs filtrados por variável `$service`) e ClickHouse/PostgreSQL (métricas de negócio), com motor Unified Alerting enviando notificações para Slack/PagerDuty.',
        ],
        diagramId: 'bi-observability-grafana',
        components: [
          {
            name: 'Data Source Plugins',
            role: 'Conectores diretos para TSDBs, motores SQL e logs sem duplicação de dados.',
            details: 'Suporta queries mistas e correlação cruzada no mesmo painel.',
          },
          {
            name: 'Template Variables & Unified Alerting',
            role: 'Parametrização dinâmica (`$cluster`, `$namespace`, `$service`) e avaliação contínua de limiares.',
            details: 'Suporta silenciamentos (silences), agrupamento e encaminhamento por severidade.',
          },
        ],
      },
      usageExamples: [
        'Monitorização em tempo real de pipelines Kafka/Spark, latência p99 de APIs e saúde de nós Kubernetes.',
      ],
      codeExamples: [
        {
          title: 'Consultas PromQL Essenciais para Monitorização Analítica (Método RED)',
          language: 'promql',
          explanation:
            'Calcula taxa de pedidos por segundo (Rate), percentagem de erros HTTP 5xx (Errors) e latência p99 agregada corretamente entre réplicas (Duration).',
          code: `# 1. Rate: Pedidos por segundo por serviço nos últimos 5 minutos
sum by (service) (rate(http_server_requests_total[5m]))

# 2. Errors: Taxa percentual de respostas 5xx sobre o total de pedidos
100 * (
  sum by (service) (rate(http_server_requests_total{status=~"5.."}[5m]))
  /
  sum by (service) (rate(http_server_requests_total[5m]))
)

# 3. Duration: Latência p99 global agregando primeiro os buckets de histograma
histogram_quantile(
  0.99,
  sum by (service, le) (rate(http_request_duration_seconds_bucket[5m]))
)`,
        },
      ],
      advantages: [
        'Interface única para métricas técnicas de infraestrutura e KPIs operacionais em tempo real.',
        'Suporte completo para provisionamento declarativo e controlo de versões.',
      ],
      limitations: [
        'Não substitui ferramentas de Self-Service BI exploratório ad-hoc com modelos dimensionais complexos (para isso usa-se Power BI, Tableau ou Superset).',
      ],
      bestPractices: [
        'Usar `rate()` (ou `increase()`) sempre sobre Counters; nunca fazer média de quantis pré-computados.',
        'Usar `$__rate_interval` em dashboards Grafana em vez de janelas fixas `[1m]` para manter precisão em qualquer nível de zoom temporal.',
      ],
      enterpriseUseCases: [
        'War rooms e centros de operação SRE acompanhando saúde global de plataformas distribuídas e pipelines de dados.',
      ],
      relatedTechnologies: [
        { name: 'Prometheus / VictoriaMetrics / Grafana Loki', relationship: 'Backends nativos frequentemente acoplados ao Grafana.' },
      ],
      summary: [
        'Grafana federa múltiplas fontes de telemetria e bases SQL numa interface analítica em tempo real.',
        'Em PromQL, aplicar `sum by (le) (rate(...))` antes de `histogram_quantile()` é obrigatório para exatidão matemática.',
      ],
    },
    {
      id: 'mod07-cap10',
      number: '10',
      title: 'Camada Semântica (Semantic Layer) e Métricas Governadas',
      subtitle: 'Single Source of Truth para KPIs (MetricFlow, Cube, LookML), desacoplamento entre DW e ferramentas de BI e pré-agregações.',
      definition: [
        'A Camada Semântica (Semantic Layer / Headless BI) é uma abstração declarativa centralizada entre o Data Warehouse e as ferramentas de consumo (dashboards BI, notebooks Python, APIs e relatórios financeiros) que define uma única fonte canónica para entidades, joins autorizados, dimensões e fórmulas de métricas de negócio.',
      ],
      theory: [
        'Um dos problemas mais dispendiosos em organizações orientadas a dados é a "deriva de métricas" (Metric Drift): a equipa Financeira calcula "Receita Líquida" em Power BI excluindo impostos e devoluções, a equipa Comercial calcula-a em Tableau incluindo portes, e um analista calcula em SQL bruto sem filtrar encomendas canceladas. Em reuniões executivas, três relatórios apresentam três números distintos para o mesmo indicador.',
        'Ao centralizar métricas em código versionado (YAML/Git) dentro de uma Camada Semântica (como dbt MetricFlow, Cube ou LookML), qualquer ferramenta cliente consulta a mesma definição via SQL API, GraphQL ou REST — garantindo que `net_revenue` gera exatamente o mesmo SQL compilado em todo o lado.',
      ],
      technicalDetails: [
        {
          id: 'mod07-cap10-sub01',
          title: 'Prevenção de Fan-Out Traps e Segurança Centralizada',
          content: [
            'Uma boa camada semântica impede erros silenciosos de junção (Fan-Out / Chasm Traps, onde juntar `orders` com `order_items` duplica valores do cabeçalho da encomenda) ao declarar explicitamente a granularidade e chaves primárias de cada modelo.',
            'Permite também aplicar caching em memória e pré-agregações transparentes (Rollups) para acelerar dashboards lentos sem alterar a query do utilizador.',
          ],
        },
      ],
      architecture: {
        description: [
          'Posicionamento da Camada Semântica entre o Lakehouse/DW e múltiplos consumidores (Power BI, Superset, Excel, APIs internas).',
        ],
        components: [
          {
            name: 'Semantic Model Registry (Git/YAML)',
            role: 'Declara entidades, dimensões, medidas aditivas/rácios e regras de acesso.',
            details: 'Passa por Code Review e CI sempre que uma regra de cálculo é alterada.',
          },
          {
            name: 'Query Compiler & Caching Engine',
            role: 'Traduz pedidos de métricas + dimensões + filtros para SQL otimizado no DW subjacente.',
            details: 'Reencaminha queries repetitivas para pré-agregações em cache.',
          },
        ],
      },
      usageExamples: [
        'Definição declarativa de um modelo semântico e métricas governadas em YAML (padrão dbt MetricFlow).',
      ],
      codeExamples: [
        {
          title: 'Definição Declarativa de Métrica Governada (dbt MetricFlow YAML)',
          language: 'yaml',
          explanation:
            'Define medidas aditivas na origem e compõe uma métrica de rácio (`average_order_value`) governada centralmente.',
          code: `semantic_models:
  - name: orders_semantic
    model: ref('gold_orders')
    entities:
      - name: order_id
        type: primary
      - name: customer_id
        type: foreign
    dimensions:
      - name: order_date
        type: time
        type_params:
          time_granularity: day
      - name: country_code
        type: categorical
    measures:
      - name: net_revenue_eur
        agg: sum
        expr: net_amount_eur
      - name: completed_orders
        agg: count_distinct
        expr: order_id

metrics:
  - name: average_order_value
    label: "Ticket Médio (EUR)"
    type: derived
    type_params:
      expr: net_revenue_eur / NULLIF(completed_orders, 0)
      metrics:
        - name: net_revenue_eur
        - name: completed_orders`,
        },
      ],
      advantages: [
        'Elimina divergências de números entre departamentos e reduz duplicação de lógica DAX/Tableau dispersa por dezenas de ficheiros.',
      ],
      limitations: [
        'Introduz uma camada adicional a governar e exige disciplina para impedir que analistas contornem o catálogo criando SQL ad-hoc não certificado para KPIs oficiais.',
      ],
      bestPractices: [
        'Versionar todas as definições de métricas em Git com aprovação conjunta do Data Owner de Negócio e Analytics Engineering.',
        'Expor métricas certificadas com nomenclatura padronizada e documentação da fórmula visível nos painéis.',
      ],
      enterpriseUseCases: [
        'Empresas multi-ferramenta (ex.: Power BI para finanças + Superset para operações + notebooks para Data Science) partilhando exatamente os mesmos KPIs corporativos.',
      ],
      relatedTechnologies: [
        { name: 'dbt MetricFlow / Cube.dev / Power BI Semantic Model', relationship: 'Motores de camada semântica mais adotados em arquitetura moderna.' },
      ],
      summary: [
        'A Camada Semântica elimina a deriva de métricas ao centralizar definições de KPIs e joins numa única fonte em código.',
        'Desacopla a lógica de negócio da ferramenta visual usada para exibir os gráficos.',
      ],
    },
  ],
};
