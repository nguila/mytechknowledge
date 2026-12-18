import { ComparisonTable, TechnicalCallout } from '../../types/knowledge';

interface ExtraTableCalloutEntry {
  comparisonTable?: ComparisonTable;
  callouts?: TechnicalCallout[];
}

export const EXTRA_TABLES_CALLOUTS: Record<string, ExtraTableCalloutEntry> = {
  'mod01-cap01': {
    comparisonTable: {
      title: 'Comparativo de Paradigmas: Data Warehouse vs. Data Lake vs. Lakehouse',
      headers: ['Critério', 'Data Warehouse Clássico', 'Data Lake Tradicional', 'Lakehouse (Iceberg / Delta)'],
      rows: [
        ['Tipos de Dados', 'Estruturados tabulares', 'Estruturados + semi + não estruturados', 'Todos sobre Object Storage aberto'],
        ['Transações ACID & Time Travel', 'Sim (proprietário)', 'Não (ficheiros isolados)', 'Sim (metadados abertos transacionais)'],
        ['Acoplamento Compute/Storage', 'Frequentemente acoplado', 'Desacoplado', 'Totalmente desacoplado e multi-motor'],
        ['Custo por TB', 'Alto', 'Muito baixo (S3/Blob)', 'Baixo com governança de DW'],
      ],
    },
  },
  'mod02-cap03': {
    comparisonTable: {
      title: 'Orquestradores Modernos de Pipelines de Dados',
      headers: ['Ferramenta', 'Modelo Mental', 'Ponto Forte', 'Melhor Caso de Uso'],
      rows: [
        ['Apache Airflow', 'DAG baseado em tarefas/cron', 'Ecossistema massivo de operadores', 'Pipelines ETL/ELT empresariais consolidados'],
        ['Dagster', 'Software-Defined Assets', 'Linhagem por ativo + testes locais fáceis', 'Equipas focadas em contratos e Data Quality'],
        ['Prefect', 'Fluxos Python dinâmicos', 'Curva de aprendizagem mínima', 'Workflows híbridos de dados e ML rápido'],
      ],
    },
  },
  'mod03-cap03': {
    comparisonTable: {
      title: 'Garantias de Entrega no Apache Kafka (`acks` & Semântica)',
      headers: ['Configuração', 'Risco de Perda', 'Latência', 'Quando Usar'],
      rows: [
        ['`acks=0`', 'Alto (não espera confirmação)', 'Mínima', 'Telemetria descartável / métricas de alto volume'],
        ['`acks=1`', 'Médio (se líder falhar antes de replicar)', 'Baixa', 'Logs operacionais não críticos'],
        ['`acks=all` + `min.insync.replicas=2` + `enable.idempotence=true`', 'Zero perda garantida', 'Moderada', 'Pagamentos, encomendas, auditoria e eventos financeiros'],
      ],
    },
  },
  'mod04-cap01': {
    comparisonTable: {
      title: 'APIs do Apache Spark: RDD vs. DataFrame vs. Spark SQL',
      headers: ['Dimensão', 'RDD (Baixo Nível)', 'DataFrame / Dataset', 'Spark SQL'],
      rows: [
        ['Otimizador Catalyst & Tungsten', 'Não (opaco ao otimizador)', 'Sim (plano lógico + físico otimizado)', 'Sim (mesmo motor Catalyst)'],
        ['Performance em Python (PySpark)', 'Lenta (serialização Pickle)', 'Alta (motor JVM/Arrow vetorizado)', 'Alta (execução nativa JVM)'],
        ['Uso Recomendado Hoje', 'Casos raros não estruturados', 'Transformações complexas e código testável', 'Analítica declarativa e equipas BI/dbt'],
      ],
    },
  },
  'mod04-cap04': {
    comparisonTable: {
      title: 'Transformações Narrow vs. Wide no Plano de Execução Spark',
      headers: ['Tipo', 'Exemplo de Operação', 'Movimento de Rede (Shuffle)', 'Impacto de Performance'],
      rows: [
        ['Narrow Dependency', '`filter()`, `map()`, `withColumn()`', 'Nenhum (processa na mesma partição)', 'Muito rápido; escala linearmente'],
        ['Wide Dependency', '`groupBy()`, `join()`, `repartition()`', 'Alto (escreve/lê disco e rede entre nós)', 'Cria fronteira de Stage; exige controlo de skew'],
      ],
    },
  },
  'mod05-cap04': {
    comparisonTable: {
      title: 'Estratégias de Indexação em PostgreSQL & MySQL',
      headers: ['Tipo de Índice', 'Consultas Ideais', 'Exemplo Real'],
      rows: [
        ['B-Tree (Padrão)', 'Igualdade (`=`), intervalos (`<, >`, `BETWEEN`), `ORDER BY`', '`WHERE user_id = 42 AND created_at >= ...`'],
        ['GIN (Inverted Index)', 'Campos `JSONB`, arrays e pesquisa full-text', '`WHERE payload @> \'{"status":"paid"}\'`'],
        ['Índice Composto / Cobertura', 'Filtros multi-coluna frequentes sem tocar na tabela (Index-Only Scan)', '`CREATE INDEX (tenant_id, created_at) INCLUDE (total)`'],
      ],
    },
  },
  'mod06-cap03': {
    comparisonTable: {
      title: 'Slowly Changing Dimensions (SCD): Tipo 1 vs. Tipo 2 vs. Tipo 3',
      headers: ['Tipo', 'Comportamento na Alteração', 'Histórico Preservado', 'Uso Comum'],
      rows: [
        ['SCD Type 1', 'Sobrescreve o valor antigo', 'Não', 'Correção de gralhas / atributos sem interesse histórico'],
        ['SCD Type 2', 'Fecha linha anterior (`valid_to`) e insere nova versão', 'Completo (linha do tempo exata)', 'Segmento de cliente, morada fiscal, plano comercial'],
        ['SCD Type 3', 'Adiciona coluna `valor_anterior` na mesma linha', 'Apenas 1 passo anterior', 'Comparação simples antes vs. depois de reorganização'],
      ],
    },
  },
  'mod07-cap04': {
    comparisonTable: {
      title: 'Os Três Pilares de Observabilidade: Logs vs. Métricas vs. Traces',
      headers: ['Pilar', 'O Que Responde', 'Custo / Cardinalidade', 'Ferramentas Típicas'],
      rows: [
        ['Métricas', '"Quanto e quão rápido?" (CPU, p95, erros/s)', 'Baixo se labels forem controlados', 'Prometheus, Grafana Mimir, Datadog'],
        ['Logs Estruturados', '"O que aconteceu exatamente neste evento?"', 'Médio/Alto por volume de texto', 'Loki, OpenSearch, ClickHouse'],
        ['Distributed Traces', '"Em que microserviço ou query SQL o pedido demorou?"', 'Controlado com sampling (ex.: 5–10%)', 'OpenTelemetry + Tempo / Jaeger'],
      ],
    },
  },
  'mod08-cap02': {
    comparisonTable: {
      title: 'Diagnóstico Linux por Subsistemas (Uso Diário SRE / SysAdmin)',
      headers: ['Subsistema', 'Comando Clássico / Moderno', 'O Que Procurar Primeiro'],
      rows: [
        ['Serviços & Logs', '`systemctl status <svc>` / `journalctl -u <svc> -xe`', 'Exit code, permissões, ficheiro em falta ou OOM killer'],
        ['Rede & Portas', '`ss -tulnp` / `curl -v` / `dig`', 'Serviço a escutar apenas em `127.0.0.1` ou porta bloqueada'],
        ['CPU / Memória / Disco', '`vmstat 1`, `free -h`, `df -h`, `iostat -xz 1`', 'Disco 100% (`inodes` em `df -i`), swap ativo ou I/O wait alto'],
      ],
    },
  },
  'mod08-cap04': {
    comparisonTable: {
      title: 'Agendamento no Linux: `cron` Clássico vs. `systemd timers`',
      headers: ['Critério', '`cron` / `crontab`', '`systemd .timer` + `.service`'],
      rows: [
        ['Logs e Observabilidade', 'Difícil (depende de redirecionamentos ou email)', 'Integrado nativamente no `journalctl` por unidade'],
        ['Limites de Recursos (CPU/RAM)', 'Não nativo', 'Controlo total via `MemoryMax=`, `CPUQuota=` (cgroups)'],
        ['Execução Perdida (`Persistent`)', 'Ignora se a máquina estava desligada', 'Pode recuperar automaticamente no arranque (`Persistent=true`)'],
      ],
    },
  },
  'mod09-cap03': {
    comparisonTable: {
      title: 'Otimização de Imagens Docker: Build Simples vs. Multi-Stage + Distroless',
      headers: ['Aspeto', 'Imagem Única Padrão', 'Multi-Stage Build (`slim` / `distroless`)'],
      rows: [
        ['Tamanho Final', '800 MB – 1.2 GB (inclui compiladores)', '30 MB – 150 MB (apenas runtime + artefacto)'],
        ['Superfície de Ataque (CVEs)', 'Elevada (`gcc`, `curl`, `git`, shells incluídos)', 'Mínima (sem compilador nem ferramentas extra)'],
        ['Cache de Camadas CI', 'Quebra facilmente sem ordenar `COPY`', 'Separa instalação de dependências antes do código'],
      ],
    },
  },
  'mod10-cap02': {
    comparisonTable: {
      title: 'Tipos de Serviços no Kubernetes (ClusterIP vs. NodePort vs. LoadBalancer/Ingress)',
      headers: ['Recurso', 'Alcance', 'Quando Usar'],
      rows: [
        ['`ClusterIP` (Padrão)', 'Apenas interno no cluster', 'Comunicação entre microserviços e bases de dados'],
        ['`NodePort`', 'Porta estática em cada nó (30000–32767)', 'Labs locais rápidos (`minikube`/`kind`)'],
        ['`Ingress` / Gateway API + `LoadBalancer`', 'Tráfego HTTP/HTTPS externo com TLS e roteamento por host/path', 'Exposição produtiva de APIs e aplicações web'],
      ],
    },
  },
  'mod11-cap02': {
    comparisonTable: {
      title: 'Estratégias de Deploy Contínuo em Produção',
      headers: ['Estratégia', 'Downtime', 'Rollback', 'Complexidade'],
      rows: [
        ['Rolling Update', 'Zero', 'Moderado (reverte pods gradualmente)', 'Baixa (nativa no Kubernetes)'],
        ['Blue / Green', 'Zero', 'Instantâneo (troca ponteiro do Load Balancer)', 'Média (exige 2x capacidade na troca)'],
        ['Canary Release (Argo Rollouts)', 'Zero', 'Automático por erro/latência em 5% dos utilizadores', 'Média/Alta (exige métricas + traffic splitting)'],
      ],
    },
  },
  'mod12-cap04': {
    comparisonTable: {
      title: 'Estilos de APIs Corporativas: REST vs. GraphQL vs. gRPC',
      headers: ['Critério', 'REST (OpenAPI / JSON)', 'GraphQL', 'gRPC (Protobuf / HTTP2)'],
      rows: [
        ['Ponto Forte', 'Simplicidade, cache HTTP nativo, padrão universal', 'Cliente pede exatamente os campos que precisa', 'Latência mínima, contrato rígido e streaming bidirecional'],
        ['Melhor Cenário', 'APIs públicas, BFFs e integrações SaaS', 'Frontends complexos agregando múltiplas fontes', 'Comunicação interna rápida entre microserviços'],
      ],
    },
  },
  'mod13-cap03': {
    comparisonTable: {
      title: 'Políticas de Retenção: Incremental Clássico vs. Forever-Forward Incremental (GFS)',
      headers: ['Abordagem', 'Dependência de Cadeia', 'Velocidade de Restauro', 'Espaço Consumido'],
      rows: [
        ['Full + Incrementais Longos', 'Alta (1 incremental corrompido quebra os seguintes)', 'Mais lenta (aplica múltiplos deltas)', 'Baixo'],
        ['Synthetic Full / Forever-Forward + GFS', 'Baixa (pontos consolidados periodicamente)', 'Rápida com Fast Clone (XFS Reflink / ReFS)', 'Otimizado por deduplicação de blocos'],
      ],
    },
  },
  'mod14-cap01': {
    comparisonTable: {
      title: 'Repositórios Imutáveis para Proteção Anti-Ransomware',
      headers: ['Tecnologia', 'Mecanismo de Imutabilidade', 'Superfície de Risco'],
      rows: [
        ['Linux Hardened Repository (XFS + Immutability)', 'Flag `chattr +i` controlada por utilizador sem `sudo` e SSH desligado após setup', 'Muito baixa (resistente até a roubo de credenciais da consola Veeam)'],
        ['Object Storage S3 Object Lock (Compliance Mode)', 'WORM ao nível do bucket impedindo eliminação antes da data de retenção', 'Mínima (ideal para cópia offsite imutável)'],
      ],
    },
  },
  'mod15-cap02': {
    comparisonTable: {
      title: 'Arquiteturas de DR por Custo e RTO Alvo',
      headers: ['Estratégia', 'RPO / RTO Típico', 'Custo Cloud/Infra', 'Adequado Para'],
      rows: [
        ['Backup & Restore (Cold)', 'Horas / Horas–Dias', 'Muito Baixo', 'Sistemas Tier 3 / arquivo histórico'],
        ['Pilot Light / Warm Standby', 'Minutos / Dezenas de minutos', 'Médio', 'Aplicações de negócio Tier 2'],
        ['Multi-Site Active-Active', 'Segundos (~0) / Segundos', 'Alto (2x computação ativa)', 'Pagamentos, autenticação crítica Tier 1'],
      ],
    },
  },
  'mod20-cap01': {
    callouts: [
      {
        variant: 'best-practice',
        title: 'Regra de Ouro de AI Engineering: Comece pelo Contrato & Eval antes do Prompt Tuning',
        content:
          'Antes de otimizar prompts ou trocar de modelo, defina o JSON Schema de saída e um conjunto de 20–50 casos reais (Golden Eval Set) no CI — garante que cada iteração melhora objetivamente qualidade, latência e custo.',
      },
    ],
  },
  'mod04-cap02': {
    callouts: [
      {
        variant: 'warning',
        title: 'Evite `collect()` em Datasets Grandes no Driver Spark',
        content:
          'Chamar `.collect()` traz todas as partições dos executores para a RAM de um único processo Driver, provocando frequentemente `OutOfMemoryError`. Use `.take(20)`, `.show()` ou grave diretamente em Parquet/Iceberg.',
      },
    ],
  },
  'mod08-cap03': {
    callouts: [
      {
        variant: 'warning',
        title: 'Nunca Ignore o `OOM Killer` nem Ficheiros Abertos Apagados (`lsof +L1`)',
        content:
          'Quando o disco aparece cheio no `df -h` mas não encontra ficheiros grandes no `du -sh`, um processo ainda mantém um log apagado aberto — verifique `lsof +L1` e reinicie apenas esse serviço ou use `truncate -s 0` com segurança.',
      },
    ],
  },
};
