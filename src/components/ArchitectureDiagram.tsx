import { DiagramId } from '../types/knowledge';

interface ArchitectureDiagramProps {
  diagramId: DiagramId;
}

interface DiagramMeta {
  title: string;
  caption: string;
}

const DIAGRAM_META: Record<DiagramId, DiagramMeta> = {
  'event-driven-arch': {
    title: 'Arquitetura Orientada a Eventos com Transactional Outbox',
    caption: 'Atomicidade via Outbox local, propagação assíncrona no Broker e projeções independentes nos consumidores.',
  },
  'lambda-vs-kappa': {
    title: 'Comparação Estrutural: Arquitetura Lambda vs. Arquitetura Kappa',
    caption: 'Lambda mantém duas camadas paralelas (Batch + Speed); Kappa unifica tudo sobre um log imutável reprocessável.',
  },
  'cap-pacelc': {
    title: 'Teorema CAP e Modelo PACELC em Sistemas Distribuídos',
    caption: 'Durante partições de rede (P), sistemas escolhem Consistência (CP) ou Disponibilidade (AP); em operação normal (E), Latência (L) vs Consistência (C).',
  },
  'etl-vs-elt': {
    title: 'Fluxos Comparativos: Pipeline ETL vs. Pipeline ELT',
    caption: 'ETL transforma em motor intermédio antes da carga; ELT carrega dados brutos e transforma diretamente no motor analítico.',
  },
  'cdc-debezium-pipeline': {
    title: 'Pipeline Log-Based CDC com Debezium e Kafka Connect',
    caption: 'Leitura contínua do WAL/Binlog sem sobrecarga de polling SQL, emitindo eventos estruturados para o Lakehouse.',
  },
  'kafka-architecture': {
    title: 'Arquitetura Interna Apache Kafka (Modo KRaft)',
    caption: 'Quorum de Controllers KRaft, Brokers com Partições Leader/Follower (ISR) e escrita sequencial com Page Cache.',
  },
  'kafka-consumer-groups': {
    title: 'Paralelismo e Isolamento com Consumer Groups',
    caption: 'Cada partição é atribuída a no máximo um consumidor por grupo; grupos distintos consomem o mesmo tópico independentemente.',
  },
  'spark-execution-dag': {
    title: 'Execução Distribuída e DAG no Apache Spark',
    caption: 'Driver compila DataFrames via Catalyst em Jobs/Stages (fronteiras de Shuffle) e distribui Tasks pelos Executors.',
  },
  'spark-structured-streaming': {
    title: 'Motor Incremental Spark Structured Streaming',
    caption: 'Leitura por gamas de offsets em micro-batches, State Store distribuído com Watermarks e Checkpoint durável.',
  },
  'mysql-innodb-acid': {
    title: 'Arquitetura Transacional InnoDB (Buffer Pool, Undo & Redo Log)',
    caption: 'Alterações ocorrem em memória (Buffer Pool), Undo Log assegura Rollback/MVCC e Redo Log (WAL) garante Durabilidade ACID.',
  },
  'dimensional-star-snowflake': {
    title: 'Modelação Dimensional: Star Schema vs. Snowflake Schema',
    caption: 'Star Schema liga Fact Table diretamente a Dimensões planas (1 salto); Snowflake normaliza hierarquias em sub-tabelas.',
  },
  'bi-observability-grafana': {
    title: 'Stack Unificada de Observabilidade e Monitorização Grafana',
    caption: 'OpenTelemetry encaminha Métricas, Logs e Traces correlacionados por Trace ID para consulta unificada no Grafana.',
  },
  'linux-systemd-processes': {
    title: 'Gestão de Processos, cgroups e Logs no systemd',
    caption: 'PID 1 isola serviços em cgroups dedicados e captura stdout/stderr diretamente para o journald.',
  },
  'docker-layers-network': {
    title: 'Camadas OverlayFS e Segmentação de Redes Docker',
    caption: 'Camadas imutáveis Read-Only partilhadas entre contentores com camada Writeable Copy-on-Write e redes isoladas.',
  },
  'kubernetes-cluster': {
    title: 'Arquitetura do Cluster Kubernetes (Control Plane e Worker Nodes)',
    caption: 'API Server centraliza acesso ao etcd; Scheduler e Controllers reconciliam estado nos Worker Nodes via kubelet.',
  },
  'kubernetes-service-ingress': {
    title: 'Exposição de Tráfego: Ingress -> Service -> EndpointSlices -> Pods',
    caption: 'Roteamento L7 externo no Ingress encaminhado por Service ClusterIP apenas para Pods saudáveis (Readiness Probe).',
  },
  'cicd-gitops-pipeline': {
    title: 'Pipeline CI/CD com Promoção GitOps Pull-Based',
    caption: 'CI constrói artefacto único imutável, valida qualidade/CVEs e atualiza manifesto Git reconciliado pelo ArgoCD no cluster.',
  },
  'software-hexagonal-rest': {
    title: 'Arquitetura Hexagonal (Ports & Adapters)',
    caption: 'Domínio puro isolado no núcleo comunicando exclusivamente através de Ports com adaptadores de entrada e saída.',
  },
  'backup-strategies-chain': {
    title: 'Cadeias de Backup (Full, Incremental, Diferencial) e Regra 3-2-1-1-0',
    caption: 'Comparação da dependência de restauro entre cadeias Full/Inc/Diff e arquitetura de resiliência 3-2-1-1-0 com cópia imutável.',
  },
  'veeam-vmware-vadp': {
    title: 'Arquitetura Veeam + VMware VADP & Imutabilidade SOBR',
    caption: 'Leitura via Changed Block Tracking (CBT) através de Transport Modes (Direct SAN/HotAdd/NBD) para Scale-Out Repository com Object Lock.',
  },
  'kasten-k8s-protection': {
    title: 'Proteção Kubernetes Application-Centric com Kasten K10',
    caption: 'Captura coordenada de manifestos YAML, hooks Kanister application-consistent e CSI VolumeSnapshots com exportação imutável S3.',
  },
  'netapp-snapmirror-activeiq': {
    title: 'NetApp ONTAP Snapshots, SnapMirror/SnapVault e Active IQ',
    caption: 'Snapshots WAFL instantâneos replicados por SnapMirror/SnapVault enquanto a telemetria AutoSupport alimenta alertas preditivos no Active IQ.',
  },
  'bcdr-tiers-rpo-rto': {
    title: 'Linha Temporal RPO/RTO e Topologias de Disaster Recovery',
    caption: 'Relação entre perda máxima aceitável (RPO), tempo de retoma (RTO) e arquiteturas Backup & Restore, Pilot Light, Warm Standby e Active-Active.',
  },
  'btree-bookmark-lookup': {
    title: 'Estrutura B+Tree, Covering Index e Bookmark Lookup',
    caption: 'Navegação balanceada Root -> Branch -> Leaf (lista duplamente ligada) e diferença entre Index-Only Scan (INCLUDE) vs. salto aleatório ao Heap/Clustered Table.',
  },
  'k8s-networkpolicy-packet': {
    title: 'Anatomia de um Packet e Avaliação NetworkPolicy no Kubernetes',
    caption: 'Filtragem CNI/eBPF na interface veth do Pod: Default Deny seguido de regras aditivas por Namespace/Pod Labels e porta TCP.',
  },
  'linux-process-lifecycle': {
    title: 'Ciclo de Vida de Processos Linux, Estados (R/S/D/Z) e Sinais',
    caption: 'Transições entre criação fork/exec, execução, sono ininterrupto I/O (estado D contabilizado no Load Average) e proteção contra OOM Killer.',
  },
  'tcp-state-machine': {
    title: 'Máquina de Estados TCP: Handshake, TIME_WAIT e CLOSE_WAIT',
    caption: 'Fluxo de estabelecimento 3-Way Handshake, encerramento 4-Way FIN, retenção normal TIME_WAIT e diagnóstico de fugas CLOSE_WAIT na aplicação.',
  },
  'db-expand-contract': {
    title: 'Migrações Zero-Downtime com Padrão Expand-and-Contract',
    caption: 'Evolução segura de schema durante Rolling Updates combinando expansão retrocompatível, dual-write com backfill e remoção final (contract).',
  },
  'lakehouse-iceberg-architecture': {
    title: 'Arquitetura Open Table Format (Apache Iceberg) no Lakehouse',
    caption: 'Separação entre ponteiro atómico no Catálogo, árvore de metadados (Snapshots, Manifest Lists, Manifests) e ficheiros Parquet imutáveis com Data Skipping.',
  },
  'resilience-circuit-breaker': {
    title: 'Padrões de Resiliência: Rate Limiting, Idempotência e Circuit Breaker',
    caption: 'Defesa em camadas contra falhas em cascata: proteção de entrada, isolamento Bulkhead, máquina de estados Circuit Breaker e retries com Full Jitter.',
  },
  'oauth2-oidc-pkce-flow': {
    title: 'Fluxo OAuth 2.0 Authorization Code + PKCE e Validação Zero-Trust',
    caption: 'Troca segura via S256 code_verifier, verificação de assinatura assimétrica JWKS (RS256) e controlo anti-BOLA ao nível do recurso.',
  },
  'star-methodology-flow': {
    title: 'Estrutura de Evidência Comportamental — Modelo STAR',
    caption: 'Organização lógica de experiências profissionais reais desde o enquadramento factual (S/T) até à ação individual observável (A) e ao impacto mensurável (R).',
  },
  'competencies-differentiation': {
    title: 'Eixos de Diferenciação das Quatro Competências Comportamentais',
    caption: 'Distinção funcional entre foco relacional (Colaboração), evolução de processos (Mudança e Inovação), rigor analítico (Análise Crítica) e proteção preventiva (Segurança).',
  },
  'ai-secops-pipeline': {
    title: 'Arquitetura SecOps Assistida por IA: UEBA, RAG e SOAR Human-in-the-Loop',
    caption: 'Telemetria EDR/SIEM normalizada alimenta modelos de anomalias (UEBA) e copiloto RAG sobre Threat Intelligence, propondo contenção SOAR validada por analista.',
  },
  'llm-owasp-guardrails': {
    title: 'Arquitetura Zero-Trust de Guardrails para LLMs e Agentes (OWASP Top 10 LLM)',
    caption: 'Defesa em camadas: deteção de Prompt Injection e PII na entrada, controlo ACL por documento no Vector DB, sandboxing de ferramentas e filtragem DLP na saída.',
  },
  'ai-threat-defense-overview': {
    title: 'Visão Estratégica: Fluxo de Ameaças (8 Etapas) vs. Camadas de Defesa em Profundidade',
    caption: 'Mapeamento ponta-a-ponta entre a cadeia de ataque (Threat Injection ao Feedback Loop) e as três camadas de defesa IA (Identify & Prevent, Detect & Analyze, Respond & Adapt).',
  },
  'soc-incident-lifecycle': {
    title: 'Ciclo de Vida de Resposta a Incidentes (NIST SP 800-61 / ISO 27035)',
    caption: 'Fluxo contínuo desde Preparação e Monitorização SIEM até Contenção, Erradicação, Recuperação e retroalimentação de medidas preventivas.',
  },
  'isms-iso27001-pdca': {
    title: 'Sistema de Gestão de Segurança da Informação (SGSI) · ISO/IEC 27001:2022',
    caption: 'Modelo de melhoria contínua PDCA articulando Contexto e Riscos (Plan), Controlos Anexo A (Do), Auditorias e KPIs (Check) e Ações Corretivas (Act).',
  },
  'microsoft-hybrid-sec-arch': {
    title: 'Arquitetura Híbrida de Segurança Microsoft, Cloud, SIEM e Recuperação',
    caption: 'Integração entre AD Tiering & Entra ID (Conditional Access/PIM), Hardening de Endpoints/Redes, Microsoft Sentinel (SIEM/KQL) e Backup Imutável.',
  },
  'm365-defender-entra-intune': {
    title: 'Ecossistema Integrado Microsoft Security: Entra ID, Intune, Defender XDR & Azure',
    caption: 'Avaliação contínua de risco de identidade (Entra ID) e conformidade do dispositivo (Intune) alimentando M365/Azure, correlação Defender XDR e evidências ISO 27001.',
  },
  'entra-zero-trust-pim': {
    title: 'Arquitetura Zero Trust de Identidades: AD Tiering, Entra ID Conditional Access & PIM',
    caption: 'Separação estrita de privilégios On-Premises (Tier 0/1/2 + PAW) combinada com avaliação dinâmica de risco, dispositivos compatíveis Intune e elevação Just-In-Time (PIM).',
  },
  'vuln-tvm-pentest-cycle': {
    title: 'Gestão Contínua de Vulnerabilidades (TVM) vs. Pentest & Breach and Attack Simulation',
    caption: 'Descoberta contínua de CVEs priorizada por CISA KEV/EPSS, validação ofensiva (Pentest/BAS) e remediação automatizada via Intune/Patching com verificação em SLA.',
  },
  'bcdr-clean-room-recovery': {
    title: 'Recuperação Resiliente Pós-Incidente: AD Forest Recovery, Backup Imutável & Clean Room',
    caption: 'Fluxo isolado de recuperação pós-ransomware: análise forense, restauro de cópias imutáveis WORM em Clean Room validado por EDR antes de reconectar à produção.',
  },
  'ai-agentic-mcp-threats': {
    title: 'Segurança de Agentes IA & MCP (Model Context Protocol): Ameaças vs. Controlos',
    caption: 'Defesa Zero-Trust para agentes autónomos: validação de Tool Poisoning MCP, isolamento de memória persistente, bloqueio de Slopsquatting e aprovação Human-in-the-Loop.',
  },
  'artex-agentic-pentest': {
    title: 'Arquitetura ARTEX v0.7.2+ (Planner-Worker, Dual-Graph & Egress Hardening) vs. Blue Team',
    caption: 'Ciclo fechado do ARTEX (Go + Next.js + PostgreSQL): Goals + HITL/Brakes -> Planner sem Context Drift -> Workers não-root com MITM + Egress Never-List -> Asset/Exploration Graphs com Âncoras, face a deteção comportamental e ArtexPot.',
  },
  'detection-lifecycle-dac': {
    title: 'Ciclo de Vida de Deteção & Detection-as-Code (DaC)',
    caption: 'Fluxo contínuo de Engenharia de Deteção: Hipótese CTI/IR -> Regra Sigma/YAML em Git -> Validação & Replay em CI/CD -> Deploy Multi-SIEM -> Tuning, KPIs (FPR/MTTD) e Purple Teaming.',
  },
  'mitre-siem-telemetry': {
    title: 'Pipeline de Telemetria, Normalização OCSF/ASIM & Cobertura MITRE ATT&CK',
    caption: 'Recolha de fontes (Windows/AD/Entra, EDR, Rede/DNS/VPN), normalização de schema, correlação SIEM / Risk-Based Alerting (RBA) e análise contínua de lacunas MITRE ATT&CK.',
  },
  'ai-product-hub-platform': {
    title: 'Arquitetura End-to-End de AI Products & Frameworks Reutilizáveis do Hub',
    caption: 'Stack unificada ligando UI Full Stack (SSE Streaming), BFF/API Gateway corporativo e frameworks partilhadas do Hub (Inferência/Serving, Agentes, Avaliação, Guardrails e Sistemas Corporativos).',
  },
  'ai-first-engineering-loop': {
    title: 'Excelência de Engenharia, Qualidade Contínua & Ciclo AI-First Engineering',
    caption: 'Engenharia aplicada a AI: código tipado, CI/CD com Eval Gates, observabilidade OpenTelemetry, segurança e desenvolvimento assistido por IA para máxima replicabilidade.',
  },
  'n8n-automation-architecture': {
    title: 'Arquitetura Enterprise n8n Self-Hosted (Queue Mode, Credenciais & Error Workflows)',
    caption: 'Orquestração resiliente: Webhooks HMAC e Cron Triggers alimentam instância Main + fila Redis (Bull) + Workers escaláveis, PostgreSQL encriptado e workflows globais de erro.',
  },
  'soar-cyber-automation-flow': {
    title: 'Orquestração SOAR & Automatismos em Cibersegurança (n8n / Shuffle + CTI + HITL)',
    caption: 'Fluxo de resposta automatizada: Alerta SIEM/EDR/Phishing -> Normalização & Deduplicação -> Enriquecimento CTI (VT/AbuseIPDB/MISP) -> Decisão Risco + Aprovação HITL -> Contenção IAM/Firewall.',
  },
  'mlops-lifecycle-pipeline': {
    title: 'Ciclo Completo MLOps (CI / CD / CT): Código + Dados + Modelo',
    caption: 'Automação contínua unindo versionamento Git + DVC/LakeFS, Training Pipeline + Experiment Tracking (MLflow), Quality Gates no Model Registry, Canary Serving e Retreino Automático (CT).',
  },
  'mlops-feature-serving-drift': {
    title: 'Feature Store (Offline/Online), Model Serving Multi-Estratégia & Deteção de Drift',
    caption: 'Garantia contra Training-Serving Skew: Feature Store alimenta treino batch e inferência em milissegundos (Redis), enquanto monitores PSI/KS detetam Data/Concept Drift acionando retreino.',
  },
  'agent-soc-multiagent-arch': {
    title: 'Arquitetura Multi-Agente do AI SOC Analyst (Triagem, Investigação & Contenção HITL)',
    caption: 'Orquestrador de agentes especializados com acesso MCP Read-Only a SIEM/EDR/IAM/CTI: gera hipóteses, executa pivots seguros e emite veredictos calibrados com aprovação humana para contenção.',
  },
  'agent-soc-security-eval': {
    title: 'Defesa Adversarial (Anti-Log Poisoning) & Avaliação Contínua do Agente SOC',
    caption: 'Sanitização de telemetria não confiável contra Indirect Prompt Injection, guardrail AST para Text-to-KQL e benchmark contínuo sobre Golden Incidents com tolerância zero a Falsos Negativos.',
  },
};

function BoxNode({
  x,
  y,
  w,
  h,
  title,
  sub,
  variant = 'neutral',
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  variant?: 'neutral' | 'primary' | 'accent' | 'muted';
}) {
  const styles = {
    neutral:
      'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700',
    primary:
      'fill-slate-900 stroke-slate-900 dark:fill-blue-950 dark:stroke-blue-700',
    accent:
      'fill-blue-50 stroke-blue-300 dark:fill-blue-950/60 dark:stroke-blue-700',
    muted:
      'fill-slate-100 stroke-slate-300 dark:fill-slate-800/80 dark:stroke-slate-700',
  }[variant];

  const titleColor =
    variant === 'primary'
      ? 'fill-white dark:fill-slate-100'
      : variant === 'accent'
      ? 'fill-blue-950 dark:fill-blue-100'
      : 'fill-slate-900 dark:fill-slate-100';

  const subColor =
    variant === 'primary'
      ? 'fill-slate-300 dark:fill-blue-200'
      : 'fill-slate-500 dark:fill-slate-400';

  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} strokeWidth={1.5} className={styles} />
      <text
        x={x + w / 2}
        y={sub ? y + h / 2 - 5 : y + h / 2 + 4}
        textAnchor="middle"
        className={`font-display text-[12px] font-semibold ${titleColor}`}
      >
        {title}
      </text>
      {sub && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 12}
          textAnchor="middle"
          className={`font-sans text-[10px] ${subColor}`}
        >
          {sub}
        </text>
      )}
    </g>
  );
}

function GroupBox({
  x,
  y,
  w,
  h,
  label,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={10}
        strokeWidth={1.25}
        strokeDasharray="5 4"
        className="fill-slate-50/70 stroke-slate-300 dark:fill-slate-900/40 dark:stroke-slate-700"
      />
      <text
        x={x + 12}
        y={y + 18}
        className="font-mono text-[10px] font-semibold tracking-wide fill-slate-500 dark:fill-slate-400"
      >
        {label}
      </text>
    </g>
  );
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  label,
  dashed = false,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: string;
  dashed?: boolean;
}) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        strokeWidth={1.5}
        strokeDasharray={dashed ? '4 3' : undefined}
        markerEnd="url(#tk-arrow)"
        className="stroke-slate-400 dark:stroke-slate-500"
      />
      {label && (
        <text
          x={mx}
          y={my - 6}
          textAnchor="middle"
          className="font-mono text-[9.5px] fill-slate-500 dark:fill-slate-400"
        >
          {label}
        </text>
      )}
    </g>
  );
}

function renderDiagramSvg(id: DiagramId) {
  switch (id) {
    case 'event-driven-arch':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={18} w={215} h={192} label="PRODUTOR (ACID)" />
          <BoxNode x={32} y={42} w={182} h={46} title="Serviço de Encomendas" sub="Transação Local" variant="primary" />
          <BoxNode x={32} y={118} w={182} h={74} title="PostgreSQL Local" sub="Tabelas Domínio + Outbox" variant="neutral" />
          <Arrow x1={123} y1={88} x2={123} y2={116} label="1 TX ACID" />

          <BoxNode x={268} y={130} w={118} h={50} title="CDC / Relay" sub="Debezium" variant="accent" />
          <Arrow x1={214} y1={155} x2={266} y2={155} label="WAL" />

          <BoxNode x={422} y={56} w={128} h={124} title="Event Broker" sub="Kafka Topics + SR" variant="primary" />
          <Arrow x1={386} y1={155} x2={420} y2={135} label="Publica" />

          <GroupBox x={580} y={18} w={164} h={192} label="CONSUMIDORES" />
          <BoxNode x={594} y={42} w={136} h={44} title="Faturação" sub="Projeção Local" variant="neutral" />
          <BoxNode x={594} y={96} w={136} h={44} title="Inventário" sub="Idempotente" variant="neutral" />
          <BoxNode x={594} y={150} w={136} h={44} title="Data Lakehouse" sub="Sink Parquet" variant="accent" />

          <Arrow x1={550} y1={85} x2={592} y2={64} />
          <Arrow x1={550} y1={118} x2={592} y2={118} />
          <Arrow x1={550} y1={150} x2={592} y2={172} />
        </svg>
      );

    case 'lambda-vs-kappa':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={12} w={728} h={118} label="ARQUITETURA LAMBDA (2 VIAS PARALELAS)" />
          <BoxNode x={30} y={48} w={110} h={52} title="Eventos" sub="Fonte Bruta" variant="neutral" />
          <BoxNode x={185} y={32} w={175} h={38} title="Batch Layer (Spark)" sub="Dataset Histórico" variant="muted" />
          <BoxNode x={185} y={80} w={175} h={38} title="Speed Layer (Flink)" sub="Delta Recente" variant="accent" />
          <BoxNode x={410} y={32} w={130} h={38} title="Batch Views" variant="neutral" />
          <BoxNode x={410} y={80} w={130} h={38} title="Real-Time Views" variant="neutral" />
          <BoxNode x={592} y={48} w={134} h={52} title="Serving Merge" sub="Combina Views" variant="primary" />
          <Arrow x1={140} y1={66} x2={183} y2={51} />
          <Arrow x1={140} y1={84} x2={183} y2={99} />
          <Arrow x1={360} y1={51} x2={408} y2={51} />
          <Arrow x1={360} y1={99} x2={408} y2={99} />
          <Arrow x1={540} y1={51} x2={590} y2={66} />
          <Arrow x1={540} y1={99} x2={590} y2={84} />

          <GroupBox x={16} y={142} w={728} h={94} label="ARQUITETURA KAPPA (VIA ÚNICA UNIFICADA)" />
          <BoxNode x={30} y={168} w={145} h={52} title="Log Imutável" sub="Kafka + Tiered Storage" variant="primary" />
          <BoxNode x={235} y={168} w={180} h={52} title="Stream Engine Único" sub="Replay + Real-Time" variant="accent" />
          <BoxNode x={475} y={168} w={140} h={52} title="Serving View" sub="Única Fonte" variant="neutral" />
          <BoxNode x={645} y={168} w={82} h={52} title="Queries" variant="muted" />
          <Arrow x1={175} y1={194} x2={233} y2={194} label="Offset 0..N" />
          <Arrow x1={415} y1={194} x2={473} y2={194} />
          <Arrow x1={615} y1={194} x2={643} y2={194} />
        </svg>
      );

    case 'cap-pacelc':
      return (
        <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <BoxNode x={20} y={84} w={155} h={54} title="Sistema Distribuído" sub="Estado de Rede" variant="primary" />
          <BoxNode x={225} y={24} w={175} h={52} title="Partição de Rede (P)" sub="Nós isolados entre si" variant="accent" />
          <BoxNode x={225} y={142} w={175} h={52} title="Sem Partição (Else)" sub="Operação normal" variant="neutral" />
          <Arrow x1={175} y1={100} x2={223} y2={50} label="Se P" />
          <Arrow x1={175} y1={122} x2={223} y2={168} label="Senão" />

          <BoxNode x={455} y={14} w={132} h={42} title="CP: Consistência" sub="etcd, Spanner" variant="neutral" />
          <BoxNode x={455} y={64} w={132} h={42} title="AP: Disponibilidade" sub="Cassandra, Dynamo" variant="neutral" />
          <BoxNode x={455} y={126} w={132} h={42} title="EC: Consistência" sub="Quórum Síncrono" variant="neutral" />
          <BoxNode x={455} y={174} w={132} h={42} title="EL: Baixa Latência" sub="Leitura Local" variant="neutral" />

          <Arrow x1={400} y1={42} x2={453} y2={35} />
          <Arrow x1={400} y1={58} x2={453} y2={85} />
          <Arrow x1={400} y1={158} x2={453} y2={147} />
          <Arrow x1={400} y1={178} x2={453} y2={195} />

          <BoxNode x={612} y={38} w={130} h={48} title="Foco Integridade" sub="Rejeita minoria" variant="muted" />
          <BoxNode x={612} y={136} w={130} h={48} title="Foco Resposta" sub="CRDTs / LWW" variant="muted" />
          <Arrow x1={587} y1={55} x2={610} y2={62} dashed />
          <Arrow x1={587} y1={158} x2={610} y2={160} dashed />
        </svg>
      );

    case 'etl-vs-elt':
      return (
        <svg viewBox="0 0 760 210" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={12} w={728} h={88} label="ETL TRADICIONAL (TRANSFORM ANTES DE CARREGAR)" />
          <BoxNode x={32} y={38} w={120} h={48} title="Extract" sub="OLTP / APIs" variant="neutral" />
          <BoxNode x={210} y={38} w={170} h={48} title="Transform (Staging)" sub="Servidor Intermédio" variant="accent" />
          <BoxNode x={440} y={38} w={130} h={48} title="Load" sub="Dados Curados" variant="neutral" />
          <BoxNode x={610} y={38} w={118} h={48} title="DW / BI" sub="Schema-on-Write" variant="primary" />
          <Arrow x1={152} y1={62} x2={208} y2={62} />
          <Arrow x1={380} y1={62} x2={438} y2={62} />
          <Arrow x1={570} y1={62} x2={608} y2={62} />

          <GroupBox x={16} y={110} w={728} h={88} label="ELT MODERNO (CARREGA RAW E TRANSFORMA NO MOTOR ANALÍTICO)" />
          <BoxNode x={32} y={136} w={120} h={48} title="Extract" sub="CDC / Connectors" variant="neutral" />
          <BoxNode x={210} y={136} w={155} h={48} title="Load Raw (Bronze)" sub="Dados Imutáveis" variant="neutral" />
          <BoxNode x={425} y={136} w={175} h={48} title="Transform no DW" sub="dbt / Spark (Silver->Gold)" variant="accent" />
          <BoxNode x={630} y={136} w={98} h={48} title="BI / ML" variant="primary" />
          <Arrow x1={152} y1={160} x2={208} y2={160} />
          <Arrow x1={365} y1={160} x2={423} y2={160} />
          <Arrow x1={600} y1={160} x2={628} y2={160} />
        </svg>
      );

    case 'cdc-debezium-pipeline':
      return (
        <svg viewBox="0 0 760 200" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <BoxNode x={20} y={32} w={140} h={52} title="App OLTP" sub="INSERT / UPDATE / DELETE" variant="neutral" />
          <BoxNode x={20} y={116} w={140} h={56} title="WAL / Binlog" sub="Log Transacional" variant="primary" />
          <Arrow x1={90} y1={84} x2={90} y2={114} label="Sequential Write" />

          <BoxNode x={215} y={116} w={155} h={56} title="Debezium Connector" sub="Kafka Connect Worker" variant="accent" />
          <Arrow x1={160} y1={144} x2={213} y2={144} label="Stream LSN" />

          <BoxNode x={420} y={116} w={140} h={56} title="Tópicos Kafka" sub="Avro + Schema Registry" variant="primary" />
          <Arrow x1={370} y1={144} x2={418} y2={144} />

          <BoxNode x={605} y={40} w={135} h={48} title="Lakehouse Merge" sub="Iceberg / Delta" variant="neutral" />
          <BoxNode x={605} y={120} w={135} h={48} title="Search / Cache" sub="Elasticsearch / Redis" variant="neutral" />
          <Arrow x1={560} y1={132} x2={603} y2={64} />
          <Arrow x1={560} y1={144} x2={603} y2={144} />
        </svg>
      );

    case 'kafka-architecture':
      return (
        <svg viewBox="0 0 760 235" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <BoxNode x={20} y={84} w={120} h={64} title="Producers" sub="acks=all, Batching" variant="neutral" />
          <GroupBox x={175} y={16} w={405} h={204} label="KAFKA CLUSTER (MODO KRAFT · RF=3 · MIN.ISR=2)" />
          <BoxNode x={195} y={40} w={365} h={36} title="KRaft Controller Quorum (@metadata Raft)" variant="accent" />
          <BoxNode x={195} y={92} w={112} h={112} title="Broker 1" sub="P0 Leader · P1 Fol" variant="primary" />
          <BoxNode x={321} y={92} w={112} h={112} title="Broker 2" sub="P1 Leader · P2 Fol" variant="primary" />
          <BoxNode x={447} y={92} w={112} h={112} title="Broker 3" sub="P2 Leader · P0 Fol" variant="primary" />
          <BoxNode x={620} y={84} w={120} h={64} title="Consumers" sub="Zero-Copy Poll" variant="neutral" />

          <Arrow x1={140} y1={116} x2={193} y2={132} label="TCP" />
          <Arrow x1={560} y1={132} x2={618} y2={116} label="sendfile()" />
        </svg>
      );

    case 'kafka-consumer-groups':
      return (
        <svg viewBox="0 0 760 215" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={18} y={20} w={210} h={176} label="TÓPICO (4 PARTIÇÕES)" />
          <BoxNode x={34} y={44} w={178} h={30} title="Partition 0 (Offsets 0..N)" variant="primary" />
          <BoxNode x={34} y={82} w={178} h={30} title="Partition 1 (Offsets 0..M)" variant="primary" />
          <BoxNode x={34} y={120} w={178} h={30} title="Partition 2 (Offsets 0..K)" variant="primary" />
          <BoxNode x={34} y={158} w={178} h={30} title="Partition 3 (Offsets 0..P)" variant="primary" />

          <GroupBox x={295} y={16} w={205} h={184} label="GROUP A: BILLING (2 INST.)" />
          <BoxNode x={312} y={54} w={170} h={52} title="Consumer A1" sub="Lê P0 e P1" variant="accent" />
          <BoxNode x={312} y={126} w={170} h={52} title="Consumer A2" sub="Lê P2 e P3" variant="accent" />

          <GroupBox x={535} y={16} w={205} h={184} label="GROUP B: LAKEHOUSE (4 INST.)" />
          <BoxNode x={552} y={42} w={170} h={32} title="Consumer B1 (P0)" variant="neutral" />
          <BoxNode x={552} y={80} w={170} h={32} title="Consumer B2 (P1)" variant="neutral" />
          <BoxNode x={552} y={118} w={170} h={32} title="Consumer B3 (P2)" variant="neutral" />
          <BoxNode x={552} y={156} w={170} h={32} title="Consumer B4 (P3)" variant="neutral" />

          <Arrow x1={212} y1={59} x2={310} y2={74} />
          <Arrow x1={212} y1={97} x2={310} y2={88} />
          <Arrow x1={212} y1={135} x2={310} y2={146} />
          <Arrow x1={212} y1={173} x2={310} y2={160} />
          <Arrow x1={500} y1={108} x2={550} y2={108} label="Leitura Independente" dashed />
        </svg>
      );

    case 'spark-execution-dag':
      return (
        <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <BoxNode x={20} y={24} w={190} h={74} title="Spark Driver" sub="Catalyst + DAGScheduler" variant="primary" />
          <BoxNode x={20} y={128} w={190} h={66} title="Cluster Manager" sub="Kubernetes / YARN" variant="muted" />
          <Arrow x1={115} y1={98} x2={115} y2={126} label="Solicita Pods" />

          <GroupBox x={250} y={18} w={490} h={184} label="WORKERS: EXECUTORS & DAG STAGES" />
          <BoxNode x={268} y={46} w={135} h={60} title="Stage 1 (Narrow)" sub="Scan + Filter + Map" variant="accent" />
          <BoxNode x={438} y={46} w={118} h={60} title="Shuffle Write" sub="Boundary Wide" variant="neutral" />
          <BoxNode x={592} y={46} w={132} h={60} title="Stage 2 (AQE)" sub="Join/Agg + Write" variant="accent" />
          <Arrow x1={403} y1={76} x2={436} y2={76} />
          <Arrow x1={556} y1={76} x2={590} y2={76} label="Fetch" />

          <BoxNode x={268} y={128} w={220} h={56} title="Executor 1 (4 Cores · 16G)" sub="Tasks + Unified Memory" variant="neutral" />
          <BoxNode x={504} y={128} w={220} h={56} title="Executor 2 (4 Cores · 16G)" sub="Tasks + Unified Memory" variant="neutral" />
          <Arrow x1={210} y1={62} x2={266} y2={145} label="TaskSet" dashed />
        </svg>
      );

    case 'spark-structured-streaming':
      return (
        <svg viewBox="0 0 760 200" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <BoxNode x={20} y={70} w={135} h={60} title="Kafka Input" sub="Offsets [Start..End]" variant="neutral" />
          <BoxNode x={205} y={70} w={165} h={60} title="Micro-Batch Engine" sub="Catalyst + Watermark" variant="accent" />
          <BoxNode x={420} y={70} w={145} h={60} title="State Store" sub="RocksDB Incremental" variant="primary" />
          <BoxNode x={615} y={70} w={125} h={60} title="Sink Atómico" sub="Iceberg / Delta" variant="neutral" />
          <BoxNode x={245} y={150} w={265} h={36} title="Checkpoint Location (S3 / HDFS): Offset + Commit Log" variant="muted" />

          <Arrow x1={155} y1={100} x2={203} y2={100} />
          <Arrow x1={370} y1={100} x2={418} y2={100} />
          <Arrow x1={565} y1={100} x2={613} y2={100} />
          <Arrow x1={288} y1={130} x2={288} y2={148} dashed />
          <Arrow x1={490} y1={130} x2={490} y2={148} dashed />
        </svg>
      );

    case 'mysql-innodb-acid':
      return (
        <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={18} y={16} w={350} h={188} label="MEMÓRIA RAM (INNODB BUFFER POOL)" />
          <BoxNode x={36} y={48} w={145} h={58} title="Buffer Pool Pages" sub="Dados & Índices (16KB)" variant="primary" />
          <BoxNode x={202} y={48} w={148} h={58} title="Log Buffer" sub="Alterações Pendentes" variant="accent" />
          <BoxNode x={36} y={128} w={314} h={56} title="MVCC Read Views & Row Locks" sub="Isolamento concorrente sem bloquear leituras" variant="neutral" />

          <GroupBox x={402} y={16} w={340} h={188} label="DISCO PERSISTENTE (DURABILIDADE)" />
          <BoxNode x={422} y={46} w={145} h={62} title="Redo Log (WAL)" sub="fsync() no COMMIT" variant="accent" />
          <BoxNode x={582} y={46} w={142} h={62} title="Undo Tablespace" sub="Rollback & Versões" variant="neutral" />
          <BoxNode x={422} y={128} w={302} h={56} title="Tablespaces (.ibd) + Binlog" sub="Checkpoint Assíncrono & Replicação GTID" variant="primary" />

          <Arrow x1={350} y1={77} x2={420} y2={77} label="Sequential" />
          <Arrow x1={108} y1={106} x2={420} y2={152} label="Flush Dirty Pages" dashed />
        </svg>
      );

    case 'dimensional-star-snowflake':
      return (
        <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={14} w={352} h={198} label="STAR SCHEMA (1 SALTO · DESNORMALIZADO)" />
          <BoxNode x={125} y={88} w={132} h={54} title="fact_sales" sub="FKs + Medidas" variant="primary" />
          <BoxNode x={28} y={42} w={92} h={36} title="dim_date" variant="accent" />
          <BoxNode x={256} y={42} w={96} h={36} title="dim_product" variant="accent" />
          <BoxNode x={28} y={158} w={92} h={36} title="dim_store" variant="accent" />
          <BoxNode x={256} y={158} w={96} h={36} title="dim_customer" variant="accent" />
          <Arrow x1={120} y1={60} x2={145} y2={86} />
          <Arrow x1={256} y1={60} x2={236} y2={86} />
          <Arrow x1={120} y1={174} x2={145} y2={144} />
          <Arrow x1={256} y1={174} x2={236} y2={144} />

          <GroupBox x={392} y={14} w={352} h={198} label="SNOWFLAKE SCHEMA (HIERARQUIAS NORMALIZADAS)" />
          <BoxNode x={410} y={88} w={110} h={54} title="fact_sales" sub="FKs + Medidas" variant="primary" />
          <BoxNode x={542} y={46} w={92} h={40} title="dim_product" variant="neutral" />
          <BoxNode x={646} y={46} w={86} h={40} title="dim_categ" variant="muted" />
          <BoxNode x={542} y={140} w={92} h={40} title="dim_store" variant="neutral" />
          <BoxNode x={646} y={140} w={86} h={40} title="dim_region" variant="muted" />
          <Arrow x1={542} y1={66} x2={520} y2={98} />
          <Arrow x1={646} y1={66} x2={634} y2={66} />
          <Arrow x1={542} y1={160} x2={520} y2={132} />
          <Arrow x1={646} y1={160} x2={634} y2={160} />
        </svg>
      );

    case 'bi-observability-grafana':
      return (
        <svg viewBox="0 0 760 215" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <BoxNode x={20} y={76} w={135} h={64} title="Serviços & Dados" sub="SDK OpenTelemetry" variant="neutral" />
          <BoxNode x={198} y={76} w={135} h={64} title="OTel Collector" sub="OTLP gRPC :4317" variant="accent" />
          <Arrow x1={155} y1={108} x2={196} y2={108} />

          <BoxNode x={385} y={24} w={145} h={46} title="Prometheus" sub="Métricas PromQL" variant="primary" />
          <BoxNode x={385} y={84} w={145} h={46} title="Grafana Loki" sub="Logs JSON Indexados" variant="primary" />
          <BoxNode x={385} y={144} w={145} h={46} title="Grafana Tempo" sub="Distributed Traces" variant="primary" />
          <Arrow x1={333} y1={94} x2={383} y2={47} />
          <Arrow x1={333} y1={108} x2={383} y2={107} />
          <Arrow x1={333} y1={122} x2={383} y2={167} />

          <BoxNode x={580} y={52} w={158} h={110} title="Grafana Unified UI" sub="Correlação + Alerting" variant="accent" />
          <Arrow x1={530} y1={47} x2={578} y2={80} />
          <Arrow x1={530} y1={107} x2={578} y2={107} />
          <Arrow x1={530} y1={167} x2={578} y2={134} />
        </svg>
      );

    case 'linux-systemd-processes':
      return (
        <svg viewBox="0 0 760 205" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <BoxNode x={20} y={76} w={155} h={58} title="systemd (PID 1)" sub="Units & Dependências" variant="primary" />
          <GroupBox x={225} y={16} w={295} h={172} label="CGROUPS V2 ISOLATION" />
          <BoxNode x={245} y={44} w={255} h={56} title="service: data-ingestor.service" sub="MemoryMax=4G · User=ingestor" variant="accent" />
          <BoxNode x={245} y={114} w={255} h={56} title="timer: db-maintenance.timer" sub="OnCalendar + flock lock" variant="neutral" />
          <Arrow x1={175} y1={95} x2={243} y2={72} />
          <Arrow x1={175} y1={115} x2={243} y2={142} />

          <BoxNode x={565} y={66} w={172} h={74} title="systemd-journald" sub="journalctl -u / -p err" variant="primary" />
          <Arrow x1={500} y1={72} x2={563} y2={92} label="stdout/stderr" />
          <Arrow x1={500} y1={142} x2={563} y2={115} />
        </svg>
      );

    case 'docker-layers-network':
      return (
        <svg viewBox="0 0 760 215" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={18} y={16} w={345} h={184} label="OVERLAYFS IMAGE + CONTAINER" />
          <BoxNode x={36} y={42} w={308} h={36} title="Container Writable Layer (Copy-on-Write)" variant="accent" />
          <BoxNode x={36} y={86} w={308} h={30} title="Layer 3: Código App (Read-Only)" variant="neutral" />
          <BoxNode x={36} y={122} w={308} h={30} title="Layer 2: Dependências Pip/Jar (Read-Only)" variant="neutral" />
          <BoxNode x={36} y={158} w={308} h={30} title="Layer 1: Base Slim/Distroless (Read-Only)" variant="muted" />

          <GroupBox x={392} y={16} w={350} h={184} label="SEGMENTAÇÃO DE REDES DOCKER" />
          <BoxNode x={410} y={44} w={122} h={46} title="Reverse Proxy" sub="frontend_net" variant="neutral" />
          <BoxNode x={410} y={126} w={122} h={52} title="Orders API" sub="frontend + db_net" variant="primary" />
          <BoxNode x={582} y={126} w={142} h={52} title="PostgreSQL" sub="--internal db_net" variant="accent" />
          <Arrow x1={471} y1={90} x2={471} y2={124} label="HTTP" />
          <Arrow x1={532} y1={152} x2={580} y2={152} label="5432" />
        </svg>
      );

    case 'kubernetes-cluster':
      return (
        <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={18} y={16} w={330} h={192} label="CONTROL PLANE (HA QUORUM)" />
          <BoxNode x={34} y={42} w={155} h={52} title="kube-apiserver" sub="Porta Única REST/RBAC" variant="primary" />
          <BoxNode x={208} y={42} w={122} h={52} title="etcd (Raft)" sub="Estado Cluster" variant="accent" />
          <BoxNode x={34} y={124} w={140} h={58} title="kube-scheduler" sub="Scoring de Nós" variant="neutral" />
          <BoxNode x={190} y={124} w={140} h={58} title="Controller Mgr" sub="Reconciliation" variant="neutral" />
          <Arrow x1={189} y1={68} x2={206} y2={68} />
          <Arrow x1={104} y1={124} x2={104} y2={96} />
          <Arrow x1={260} y1={124} x2={150} y2={96} dashed />

          <GroupBox x={386} y={16} w={356} h={192} label="WORKER NODES (DATA PLANE)" />
          <BoxNode x={404} y={44} w={155} h={146} title="Worker Node 1" sub="kubelet · containerd · Pods" variant="neutral" />
          <BoxNode x={572} y={44} w={155} h={146} title="Worker Node 2" sub="kubelet · kube-proxy · Pods" variant="neutral" />
          <Arrow x1={348} y1={68} x2={402} y2={88} label="Watch/Sync" />
        </svg>
      );

    case 'kubernetes-service-ingress':
      return (
        <svg viewBox="0 0 760 205" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <BoxNode x={18} y={76} w={110} h={54} title="Cliente HTTPS" sub="api.empresa.pt" variant="neutral" />
          <BoxNode x={172} y={76} w={155} h={54} title="Ingress / Gateway" sub="TLS + Path Routing L7" variant="accent" />
          <BoxNode x={372} y={76} w={155} h={54} title="Service ClusterIP" sub="DNS Estável + L4 LB" variant="primary" />
          <BoxNode x={578} y={24} w={160} h={46} title="Pod 1 (Ready)" sub="Readiness OK" variant="neutral" />
          <BoxNode x={578} y={82} w={160} h={46} title="Pod 2 (Ready)" sub="Readiness OK" variant="neutral" />
          <BoxNode x={578} y={140} w={160} h={46} title="Pod 3 (NotReady)" sub="Fora do EndpointSlice" variant="muted" />

          <Arrow x1={128} y1={103} x2={170} y2={103} />
          <Arrow x1={327} y1={103} x2={370} y2={103} />
          <Arrow x1={527} y1={94} x2={576} y2={47} />
          <Arrow x1={527} y1={105} x2={576} y2={105} />
          <Arrow x1={527} y1={116} x2={576} y2={163} dashed />
        </svg>
      );

    case 'cicd-gitops-pipeline':
      return (
        <svg viewBox="0 0 760 205" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={425} h={172} label="FASE CI (BUILD ONCE · VALIDATE · PUSH)" />
          <BoxNode x={32} y={56} w={92} h={52} title="Git App" sub="PR / Merge" variant="neutral" />
          <BoxNode x={148} y={56} w={132} h={52} title="Test + Scan" sub="Unit · SAST · Trivy" variant="accent" />
          <BoxNode x={304} y={56} w={120} h={52} title="OCI Registry" sub="Digest SHA-256" variant="primary" />
          <BoxNode x={148} y={128} w={276} h={42} title="Repo GitOps Manifests (Atualiza Tag)" variant="neutral" />
          <Arrow x1={124} y1={82} x2={146} y2={82} />
          <Arrow x1={280} y1={82} x2={302} y2={82} />
          <Arrow x1={364} y1={108} x2={364} y2={126} />

          <GroupBox x={470} y={16} w={274} h={172} label="FASE CD GITOPS (PULL MODEL)" />
          <BoxNode x={490} y={56} w={118} h={52} title="ArgoCD" sub="Observa Git" variant="accent" />
          <BoxNode x={490} y={124} w={236} h={48} title="Kubernetes Produção" sub="Canary / Rolling Sync" variant="primary" />
          <Arrow x1={424} y1={149} x2={488} y2={92} label="Pull" />
          <Arrow x1={549} y1={108} x2={549} y2={122} />
        </svg>
      );

    case 'software-hexagonal-rest':
      return (
        <svg viewBox="0 0 760 215" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={18} w={180} h={178} label="DRIVING ADAPTERS" />
          <BoxNode x={32} y={48} w={148} h={48} title="REST Controller" sub="OpenAPI + RFC 9457" variant="neutral" />
          <BoxNode x={32} y={120} w={148} h={48} title="Kafka Consumer" sub="Event Handler" variant="neutral" />

          <GroupBox x={232} y={18} w={296} h={178} label="CORE DOMAIN & USE CASES (0 DEPENDÊNCIAS)" />
          <BoxNode x={250} y={48} w={92} h={120} title="Input Ports" sub="Interfaces" variant="accent" />
          <BoxNode x={352} y={48} w={106} h={120} title="Domínio" sub="Entities + VOs" variant="primary" />
          <BoxNode x={468} y={48} w={48} h={120} title="Out" sub="Ports" variant="accent" />

          <GroupBox x={564} y={18} w={180} h={178} label="DRIVEN ADAPTERS" />
          <BoxNode x={580} y={48} w={148} h={48} title="Postgres Adapter" sub="SQL Repository" variant="neutral" />
          <BoxNode x={580} y={120} w={148} h={48} title="Gateway Client" sub="Circuit Breaker" variant="neutral" />

          <Arrow x1={180} y1={72} x2={248} y2={88} />
          <Arrow x1={180} y1={144} x2={248} y2={126} />
          <Arrow x1={580} y1={72} x2={518} y2={88} label="Impl." />
          <Arrow x1={580} y1={144} x2={518} y2={126} label="Impl." />
        </svg>
      );

    case 'backup-strategies-chain':
      return (
        <svg viewBox="0 0 760 235" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={14} w={465} h={102} label="CADEIA INCREMENTAL (RPO RÁPIDO · CADEIA DEPENDENTE)" />
          <BoxNode x={30} y={44} w={88} h={52} title="Full (.vbk)" sub="Base 100%" variant="primary" />
          <BoxNode x={144} y={44} w={82} h={52} title="Inc D1" sub="Delta D0->D1" variant="accent" />
          <BoxNode x={252} y={44} w={82} h={52} title="Inc D2" sub="Delta D1->D2" variant="accent" />
          <BoxNode x={360} y={44} w={106} h={52} title="Synthetic Full" sub="Merge s/ Prod." variant="neutral" />
          <Arrow x1={118} y1={70} x2={142} y2={70} />
          <Arrow x1={226} y1={70} x2={250} y2={70} />
          <Arrow x1={334} y1={70} x2={358} y2={70} dashed />

          <GroupBox x={16} y={126} w={465} h={94} label="CADEIA DIFERENCIAL (RESTAURO EM 2 FICHEIROS)" />
          <BoxNode x={30} y={154} w={88} h={50} title="Full Base" sub="Domingo" variant="primary" />
          <BoxNode x={164} y={154} w={122} h={50} title="Diff D1..D3" sub="Acumulado pós-Full" variant="neutral" />
          <BoxNode x={324} y={154} w={142} h={50} title="Restauro Rápido" sub="Full + Último Diff" variant="accent" />
          <Arrow x1={118} y1={179} x2={162} y2={179} />
          <Arrow x1={286} y1={179} x2={322} y2={179} />

          <GroupBox x={498} y={14} w={246} h={206} label="REGRA 3-2-1-1-0" />
          <BoxNode x={516} y={44} w={210} h={42} title="3 Cópias · 2 Media" sub="Produção + Repo Local" variant="neutral" />
          <BoxNode x={516} y={96} w={210} h={52} title="1 Off-Site + 1 Imutável" sub="Air-Gap / S3 Object Lock" variant="primary" />
          <BoxNode x={516} y={158} w={210} h={46} title="0 Erros Verificados" sub="SureBackup + Checksums" variant="accent" />
        </svg>
      );

    case 'veeam-vmware-vadp':
      return (
        <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={215} h={192} label="VMWARE VSPHERE + VADP" />
          <BoxNode x={32} y={44} w={182} h={48} title="vCenter & ESXi Host" sub="VM Snapshot + CBT (*-ctk.vmdk)" variant="primary" />
          <BoxNode x={32} y={108} w={182} h={38} title="VSS / Pre-Freeze Hook" sub="Consistência App (SQL/AD)" variant="accent" />
          <BoxNode x={32} y={156} w={182} h={38} title="Datastore VMFS / vSAN" sub="Leitura blocos alterados" variant="neutral" />

          <GroupBox x={262} y={16} w={205} h={192} label="VEEAM DATA MOVER" />
          <BoxNode x={278} y={46} w={172} h={54} title="Backup Proxy" sub="Direct SAN / HotAdd / NBD" variant="accent" />
          <BoxNode x={278} y={114} w={172} h={38} title="Deduplicação & LZ4" sub="Compressão em trânsito" variant="neutral" />
          <BoxNode x={278} y={160} w={172} h={36} title="Backup Server" sub="Orquestração & Catálogo" variant="muted" />

          <GroupBox x={498} y={16} w={246} h={192} label="SCALE-OUT REPOSITORY (SOBR)" />
          <BoxNode x={516} y={46} w={210} h={64} title="Performance Tier" sub="Linux Hardened Repo (XFS)" variant="primary" />
          <BoxNode x={516} y={128} w={210} h={64} title="Capacity Tier (Off-Site)" sub="S3 Object Lock (WORM)" variant="accent" />

          <Arrow x1={214} y1={175} x2={276} y2={76} label="VADP" />
          <Arrow x1={450} y1={73} x2={514} y2={78} label="Blocos" />
          <Arrow x1={621} y1={110} x2={621} y2={126} label="Copy / Move" />
        </svg>
      );

    case 'kasten-k8s-protection':
      return (
        <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={270} h={188} label="CLUSTER KUBERNETES (NAMESPACE)" />
          <BoxNode x={32} y={44} w={238} h={46} title="StatefulSet + ConfigMaps/Secrets" sub="Manifestos API + RBAC" variant="neutral" />
          <BoxNode x={32} y={102} w={114} h={44} title="App Pod" sub="Kanister Hook" variant="accent" />
          <BoxNode x={156} y={102} w={114} h={44} title="PVC / Storage" sub="CSI Driver" variant="primary" />
          <BoxNode x={32} y={156} w={238} h={34} title="VolumeSnapshotClass (CSI Snapshot)" variant="muted" />

          <GroupBox x={316} y={16} w={184} h={188} label="KASTEN K10 ENGINE" />
          <BoxNode x={332} y={48} w={152} h={52} title="K10 Policy & Catalog" sub="Agendamento por Labels" variant="primary" />
          <BoxNode x={332} y={118} w={152} h={66} title="Kanister Blueprint" sub="Freeze -> Dump -> Unfreeze" variant="accent" />

          <GroupBox x={530} y={16} w={214} h={188} label="LOCATION PROFILES & DR" />
          <BoxNode x={548} y={48} w={178} h={62} title="Object Storage (S3)" sub="Deduplicado + Object Lock" variant="primary" />
          <BoxNode x={548} y={128} w={178} h={58} title="Cluster K8s Destino" sub="Import + Transformações" variant="neutral" />

          <Arrow x1={270} y1={67} x2={330} y2={67} label="API" />
          <Arrow x1={270} y1={173} x2={330} y2={150} label="Snap" />
          <Arrow x1={484} y1={74} x2={546} y2={79} label="Export" />
          <Arrow x1={637} y1={110} x2={637} y2={126} label="Restore" dashed />
        </svg>
      );

    case 'netapp-snapmirror-activeiq':
      return (
        <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={225} h={188} label="SITE PRIMÁRIO (ONTAP WAFL)" />
          <BoxNode x={32} y={44} w={192} h={50} title="FlexVol / LUNs Primários" sub="Redirect-on-Write + ARP" variant="primary" />
          <BoxNode x={32} y={108} w={192} h={38} title="Snapshot Copies" sub="Ponteiros read-only (0 custo)" variant="accent" />
          <BoxNode x={32} y={156} w={192} h={36} title="AutoSupport Telemetry" sub="Logs, IOPS e Saúde" variant="muted" />

          <GroupBox x={274} y={16} w={225} h={188} label="SITE SECUNDÁRIO / COFRE" />
          <BoxNode x={290} y={44} w={192} h={56} title="SnapMirror (DR)" sub="RPO síncrono ou assíncrono" variant="primary" />
          <BoxNode x={290} y={114} w={192} h={56} title="SnapVault / Lock" sub="Retenção longa + Tamperproof" variant="accent" />

          <GroupBox x={532} y={16} w={212} h={188} label="OBSERVABILIDADE ACTIVE IQ" />
          <BoxNode x={548} y={46} w={180} h={62} title="Active IQ Unified Mgr" sub="Alertas ONTAP + Capacidade" variant="accent" />
          <BoxNode x={548} y={124} w={180} h={62} title="Active IQ Digital Advisor" sub="Risk Advisor & Firmware" variant="neutral" />

          <Arrow x1={224} y1={69} x2={288} y2={69} label="Blocos Delta" />
          <Arrow x1={224} y1={127} x2={288} y2={142} label="Archive" dashed />
          <Arrow x1={224} y1={174} x2={546} y2={155} label="ASUP" dashed />
          <Arrow x1={482} y1={72} x2={546} y2={77} label="OCUM API" />
        </svg>
      );

    case 'bcdr-tiers-rpo-rto':
      return (
        <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={14} w={728} h={92} label="LINHA TEMPORAL DE INCIDENTE (RPO vs. RTO vs. WRT)" />
          <BoxNode x={30} y={42} w={145} h={48} title="Último Backup / Sync" sub="Ponto de Consistência" variant="neutral" />
          <BoxNode x={218} y={42} w={120} h={48} title="DESASTRE (t₀)" sub="Interrupção Total" variant="primary" />
          <BoxNode x={382} y={42} w={165} h={48} title="Recuperação Técnica" sub="Infra + Restauro Dados" variant="accent" />
          <BoxNode x={590} y={42} w={138} h={48} title="Validação + Retoma" sub="WRT -> Produção OK" variant="primary" />
          <Arrow x1={175} y1={66} x2={216} y2={66} label="RPO" />
          <Arrow x1={338} y1={66} x2={380} y2={66} label="RTO" />
          <Arrow x1={547} y1={66} x2={588} y2={66} label="WRT" />

          <GroupBox x={16} y={118} w={728} h={94} label="TOPOLOGIAS DE DISASTER RECOVERY (CUSTO CRESCENTE -> RTO/RPO DECRESCENTES)" />
          <BoxNode x={32} y={144} w={160} h={52} title="Backup & Restore" sub="RTO Horas · Custo Baixo" variant="muted" />
          <BoxNode x={210} y={144} w={160} h={52} title="Pilot Light" sub="BD ativa · Compute off" variant="neutral" />
          <BoxNode x={388} y={144} w={160} h={52} title="Warm Standby" sub="Réplica reduzida ligada" variant="accent" />
          <BoxNode x={566} y={144} w={162} h={52} title="Active-Active" sub="RPO/RTO ~0 · Multi-Site" variant="primary" />
          <Arrow x1={192} y1={170} x2={208} y2={170} />
          <Arrow x1={370} y1={170} x2={386} y2={170} />
          <Arrow x1={548} y1={170} x2={564} y2={170} />
        </svg>
      );

    case 'btree-bookmark-lookup':
      return (
        <svg viewBox="0 0 760 245" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={14} w={456} h={218} label="ÁRVORE B+TREE (CHAVES ORDENADAS)" />
          <BoxNode x={154} y={40} w={180} h={38} title="Root Page [.. | 500 | ..]" sub="Fanout elevado · 3-4 níveis" variant="primary" />
          <BoxNode x={40} y={98} w={175} h={38} title="Branch [1 .. 499]" sub="Ponteiros internos" variant="neutral" />
          <BoxNode x={274} y={98} w={175} h={38} title="Branch [500 .. 999]" sub="Ponteiros internos" variant="neutral" />
          <Arrow x1={210} y1={78} x2={132} y2={96} />
          <Arrow x1={278} y1={78} x2={358} y2={96} />

          <BoxNode x={28} y={162} w={132} h={52} title="Leaf Page A" sub="Chaves + RID/PK" variant="accent" />
          <BoxNode x={176} y={162} w={132} h={52} title="Leaf Page B" sub="Chaves + INCLUDE" variant="accent" />
          <BoxNode x={324} y={162} w={134} h={52} title="Leaf Page C" sub="Lista Dupla (<->)" variant="neutral" />
          <Arrow x1={115} y1={136} x2={94} y2={160} />
          <Arrow x1={155} y1={136} x2={236} y2={160} />
          <Arrow x1={362} y1={136} x2={390} y2={160} />
          <Arrow x1={160} y1={188} x2={174} y2={188} />
          <Arrow x1={308} y1={188} x2={322} y2={188} />

          <GroupBox x={488} y={14} w={256} h={218} label="LOOKUP vs. COVERING INDEX" />
          <BoxNode x={504} y={44} w={224} h={50} title="Covering Index (INCLUDE)" sub="Index-Only Scan (0 saltos Heap)" variant="accent" />
          <BoxNode x={504} y={112} w={224} h={46} title="Bookmark / Key Lookup" sub="I/O aleatório se falta coluna" variant="neutral" />
          <BoxNode x={504} y={174} w={224} h={44} title="Heap / Clustered Table" sub="Páginas de dados completas" variant="primary" />

          <Arrow x1={458} y1={174} x2={502} y2={74} label="Index-Only" />
          <Arrow x1={458} y1={188} x2={502} y2={135} label="RID" dashed />
          <Arrow x1={616} y1={158} x2={616} y2={172} />
        </svg>
      );

    case 'k8s-networkpolicy-packet':
      return (
        <svg viewBox="0 0 760 235" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={180} h={204} label="ORIGEM (CLUSTER PODS)" />
          <BoxNode x={32} y={46} w={148} h={54} title="Pod Web (Permitido)" sub="ns: web · app=frontend" variant="accent" />
          <BoxNode x={32} y={136} w={148} h={54} title="Pod Batch (Negado)" sub="ns: jobs · sem label" variant="muted" />

          <GroupBox x={226} y={16} w={308} h={204} label="CNI / EBPF DATAPLANE (VETH FILTER)" />
          <BoxNode x={244} y={44} w={272} h={46} title="1. Default Deny Ingress" sub="Bloqueia tudo por omissão na interface" variant="neutral" />
          <BoxNode x={244} y={104} w={272} h={50} title="2. Regras Aditivas (Label Match)" sub="nsSelector + podSelector: app=frontend" variant="primary" />
          <BoxNode x={244} y={168} w={272} h={38} title="3. Porta & Protocolo: TCP 5432" sub="Conntrack ALLOW vs. DROP silencioso" variant="accent" />
          <Arrow x1={380} y1={90} x2={380} y2={102} />
          <Arrow x1={380} y1={154} x2={380} y2={166} />

          <GroupBox x={564} y={16} w={180} h={204} label="DESTINO (NS: PAYMENTS)" />
          <BoxNode x={580} y={48} w={148} h={58} title="Pod PostgreSQL" sub="role=db · :5432" variant="primary" />
          <BoxNode x={580} y={136} w={148} h={54} title="DROP (Timeout)" sub="Pacote descartado CNI" variant="muted" />

          <Arrow x1={180} y1={72} x2={242} y2={68} label="veth0" />
          <Arrow x1={180} y1={162} x2={242} y2={132} label="Sem Match" dashed />
          <Arrow x1={516} y1={124} x2={578} y2={78} label="ALLOW" />
          <Arrow x1={516} y1={186} x2={578} y2={162} label="DROP" dashed />
        </svg>
      );

    case 'linux-process-lifecycle':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={394} h={198} label="ESTADOS DE PROCESSO NO KERNEL LINUX" />
          <BoxNode x={30} y={46} w={116} h={48} title="fork() / exec()" sub="Novo PID criado" variant="neutral" />
          <BoxNode x={172} y={46} w={114} h={48} title="R · Running" sub="CPU / Runqueue" variant="primary" />
          <BoxNode x={172} y={136} w={114} h={48} title="S · Sleep (Int.)" sub="Rede / Timer" variant="accent" />
          <BoxNode x={30} y={136} w={116} h={48} title="D · Disk Sleep" sub="I/O (Sem SIGKILL)" variant="muted" />
          <BoxNode x={302} y={46} w={94} h={48} title="Z · Zombie" sub="Falta wait()" variant="muted" />
          <BoxNode x={302} y={136} w={94} h={48} title="T · Stopped" sub="SIGSTOP" variant="neutral" />
          <Arrow x1={146} y1={70} x2={170} y2={70} />
          <Arrow x1={229} y1={94} x2={229} y2={134} label="wait" />
          <Arrow x1={172} y1={160} x2={148} y2={160} />
          <Arrow x1={286} y1={70} x2={300} y2={70} />
          <Arrow x1={276} y1={94} x2={316} y2={134} dashed />

          <GroupBox x={426} y={16} w={318} h={198} label="SINAIS POSIX, LOAD & OOM KILLER" />
          <BoxNode x={444} y={44} w={282} h={46} title="SIGTERM (15) vs. SIGKILL (9)" sub="Shutdown gracioso vs. Morte imediata" variant="accent" />
          <BoxNode x={444} y={102} w={282} h={46} title="Load Average = Estado R + Estado D" sub="Load alto c/ CPU baixa = Gargalo I/O" variant="primary" />
          <BoxNode x={444} y={158} w={282} h={44} title="OOM Killer & oom_score_adj" sub="Proteger daemons críticos (-900)" variant="neutral" />
        </svg>
      );

    case 'tcp-state-machine':
      return (
        <svg viewBox="0 0 760 228" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={14} w={728} h={94} label="3-WAY HANDSHAKE & LIGAÇÃO ATIVA" />
          <BoxNode x={30} y={42} w={136} h={48} title="LISTEN (Server)" sub="Backlog (somaxconn)" variant="neutral" />
          <BoxNode x={208} y={42} w={152} h={48} title="SYN_SENT / SYN_RECV" sub="SYN -> SYN-ACK -> ACK" variant="accent" />
          <BoxNode x={400} y={42} w={152} h={48} title="ESTABLISHED" sub="Fluxo Ativo + Keepalive" variant="primary" />
          <BoxNode x={594} y={42} w={134} h={48} title="ss -tanp / MTU" sub="Diagnóstico Sockets" variant="muted" />
          <Arrow x1={166} y1={66} x2={206} y2={66} label="SYN" />
          <Arrow x1={360} y1={66} x2={398} y2={66} label="ACK" />
          <Arrow x1={552} y1={66} x2={592} y2={66} dashed />

          <GroupBox x={16} y={120} w={728} h={94} label="ENCERRAMENTO GRACIOSO (4-WAY FIN) & SINAIS DE ALERTA" />
          <BoxNode x={30} y={148} w={152} h={50} title="FIN_WAIT_1 / _2" sub="Lado ativo envia FIN" variant="neutral" />
          <BoxNode x={222} y={148} w={156} h={50} title="TIME_WAIT (2x MSL)" sub="Normal (~60s) p/ atrasos" variant="accent" />
          <BoxNode x={418} y={148} w={178} h={50} title="CLOSE_WAIT (Alerta!)" sub="App não chamou close()" variant="primary" />
          <BoxNode x={618} y={148} w={110} h={50} title="CLOSED" sub="FD Libertado" variant="muted" />
          <Arrow x1={182} y1={173} x2={220} y2={173} label="FIN" />
          <Arrow x1={378} y1={173} x2={416} y2={173} label="Passivo" dashed />
          <Arrow x1={596} y1={173} x2={616} y2={173} />
        </svg>
      );

    case 'db-expand-contract':
      return (
        <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={168} h={188} label="FASE 1: EXPAND" />
          <BoxNode x={28} y={44} w={144} h={46} title="DDL Retrocompatível" sub="ADD COLUMN nova_col" variant="accent" />
          <BoxNode x={28} y={102} w={144} h={44} title="App v1 (Em Curso)" sub="Usa apenas col_antiga" variant="neutral" />
          <BoxNode x={28} y={156} w={144} h={36} title="Zero Locks Longos" variant="muted" />

          <GroupBox x={202} y={16} w={176} h={188} label="FASE 2: DUAL-WRITE" />
          <BoxNode x={214} y={44} w={152} h={46} title="App v1 + v2 (Rolling)" sub="Escreve em ambas cols" variant="primary" />
          <BoxNode x={214} y={102} w={152} h={46} title="Backfill Histórico" sub="Migra linhas em lotes" variant="accent" />
          <BoxNode x={214} y={156} w={152} h={36} title="Paridade Verificada" variant="neutral" />

          <GroupBox x={396} y={16} w={172} h={188} label="FASE 3: SWITCH READ" />
          <BoxNode x={408} y={44} w={148} h={50} title="App v2 (100% Tráfego)" sub="Lê já de nova_col" variant="primary" />
          <BoxNode x={408} y={106} w={148} h={44} title="Pods v1 Drenados" sub="Sem leituras antigas" variant="neutral" />
          <BoxNode x={408} y={158} w={148} h={34} title="Rollback Seguro" variant="muted" />

          <GroupBox x={586} y={16} w={158} h={188} label="FASE 4: CONTRACT" />
          <BoxNode x={598} y={44} w={134} h={52} title="Fim Dual-Write" sub="Escreve só nova_col" variant="accent" />
          <BoxNode x={598} y={112} w={134} h={58} title="DROP col_antiga" sub="Limpeza DDL final" variant="primary" />

          <Arrow x1={184} y1={110} x2={200} y2={110} />
          <Arrow x1={378} y1={110} x2={394} y2={110} />
          <Arrow x1={568} y1={110} x2={584} y2={110} />
        </svg>
      );

    case 'lakehouse-iceberg-architecture':
      return (
        <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={164} h={188} label="CATÁLOGO (ACID)" />
          <BoxNode x={30} y={46} w={136} h={54} title="Catalog Pointer" sub="Glue / Polaris / Nessie" variant="primary" />
          <BoxNode x={30} y={116} w={136} h={68} title="Commit Atómico" sub="CAS Swap Snapshot" variant="accent" />

          <GroupBox x={204} y={16} w={322} h={188} label="CAMADA METADADOS (TIME TRAVEL)" />
          <BoxNode x={220} y={46} w={142} h={56} title="Metadata JSON" sub="Schema + Partições" variant="neutral" />
          <BoxNode x={220} y={120} w={142} h={64} title="Manifest List" sub="Snap S1 · Bounds" variant="accent" />
          <BoxNode x={378} y={46} w={132} h={138} title="Manifest Files" sub="Min/Max + Nulls/Col" variant="neutral" />
          <Arrow x1={291} y1={102} x2={291} y2={118} />
          <Arrow x1={362} y1={148} x2={376} y2={118} />

          <GroupBox x={550} y={16} w={194} h={188} label="OBJECT STORAGE (S3)" />
          <BoxNode x={566} y={46} w={162} h={54} title="Parquet / ORC Files" sub="Hidden Partitioning" variant="primary" />
          <BoxNode x={566} y={116} w={162} h={68} title="Deletes & Compaction" sub="CoW vs. MoR · Z-Order" variant="muted" />

          <Arrow x1={166} y1={73} x2={218} y2={73} label="vN" />
          <Arrow x1={510} y1={73} x2={564} y2={73} label="Skip" />
          <Arrow x1={510} y1={148} x2={564} y2={148} dashed />
        </svg>
      );

    case 'resilience-circuit-breaker':
      return (
        <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={254} h={188} label="PROTEÇÃO DE ENTRADA & BULKHEAD" />
          <BoxNode x={32} y={44} w={222} h={42} title="Rate Limiter (Token Bucket)" sub="Protege contra picos (HTTP 429)" variant="neutral" />
          <BoxNode x={32} y={96} w={222} h={42} title="Idempotency Key (Redis/BD)" sub="Evita duplicação em retries" variant="accent" />
          <BoxNode x={32} y={148} w={222} h={42} title="Bulkhead Pool Isolado" sub="Isola threads por destino" variant="primary" />

          <GroupBox x={296} y={16} w={448} h={188} label="CIRCUIT BREAKER + RETRY COM FULL JITTER" />
          <BoxNode x={314} y={44} w={126} h={54} title="CLOSED" sub="Tráfego normal" variant="primary" />
          <BoxNode x={464} y={44} w={132} h={54} title="OPEN (Fail-Fast)" sub="Rejeita em <1ms" variant="muted" />
          <BoxNode x={618} y={44} w={110} h={54} title="HALF-OPEN" sub="Sonda N reqs" variant="accent" />
          <BoxNode x={314} y={128} w={414} h={56} title="Retry Exponencial + Full Jitter (rand(0, cap))" sub="Impede Thundering Herd durante recuperação do serviço" variant="neutral" />

          <Arrow x1={254} y1={117} x2={312} y2={74} />
          <Arrow x1={440} y1={71} x2={462} y2={71} label=">" />
          <Arrow x1={596} y1={71} x2={616} y2={71} label="TTL" />
          <Arrow x1={377} y1={98} x2={377} y2={126} dashed />
        </svg>
      );

    case 'oauth2-oidc-pkce-flow':
      return (
        <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={14} w={728} h={102} label="FLUXO OAUTH 2.0 AUTHORIZATION CODE + PKCE (S256)" />
          <BoxNode x={30} y={44} w={148} h={54} title="1. Cliente SPA / App" sub="code_verifier + Hash" variant="neutral" />
          <BoxNode x={222} y={44} w={162} h={54} title="2. Auth Server (IdP)" sub="Login MFA -> Auth Code" variant="accent" />
          <BoxNode x={428} y={44} w={150} h={54} title="3. Token Exchange" sub="Code + Verifier -> JWT" variant="primary" />
          <BoxNode x={614} y={44} w={114} h={54} title="4. JWKS Endpoint" sub="Chaves Públicas" variant="muted" />
          <Arrow x1={178} y1={71} x2={220} y2={71} label="S256" />
          <Arrow x1={384} y1={71} x2={426} y2={71} label="Code" />
          <Arrow x1={578} y1={71} x2={612} y2={71} label="RS256" dashed />

          <GroupBox x={16} y={128} w={728} h={84} label="VALIDAÇÃO ESTRITA NA API RESOURCE SERVER (ZERO TRUST)" />
          <BoxNode x={30} y={152} w={166} h={46} title="Bearer JWT (Header)" sub="Exige alg=RS256 + kid" variant="neutral" />
          <BoxNode x={230} y={152} w={178} h={46} title="Validação Claims" sub="iss · aud · exp · nbf" variant="accent" />
          <BoxNode x={442} y={152} w={156} h={46} title="RBAC / Anti-BOLA" sub="owner_id == sub" variant="primary" />
          <BoxNode x={622} y={152} w={106} h={46} title="Recurso API" sub="200 OK / 403" variant="neutral" />
          <Arrow x1={196} y1={175} x2={228} y2={175} />
          <Arrow x1={408} y1={175} x2={440} y2={175} />
          <Arrow x1={598} y1={175} x2={620} y2={175} />
        </svg>
      );

    case 'star-methodology-flow':
      return (
        <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={728} h={124} label="SEQUÊNCIA ESTRUTURADA DO MODELO STAR (EVIDÊNCIA FACTUAL)" />
          <BoxNode x={30} y={48} w={152} h={74} title="S · Situação" sub="Contexto real e equipa" variant="neutral" />
          <BoxNode x={212} y={48} w={152} h={74} title="T · Tarefa" sub="Objetivo e responsabilidade" variant="accent" />
          <BoxNode x={394} y={48} w={162} h={74} title="A · Ação (Núcleo)" sub="Decisões e atos próprios" variant="primary" />
          <BoxNode x={586} y={48} w={142} h={74} title="R · Resultado" sub="Impacto verificável" variant="accent" />
          <Arrow x1={182} y1={85} x2={210} y2={85} />
          <Arrow x1={364} y1={85} x2={392} y2={85} />
          <Arrow x1={556} y1={85} x2={584} y2={85} />

          <GroupBox x={16} y={152} w={728} h={58} label="CRITÉRIOS DE VALIDAÇÃO DA EVIDÊNCIA COMPORTAMENTAL" />
          <BoxNode x={30} y={172} w={218} h={30} title="Proporção: 20% S/T · 60% A · 20% R" variant="muted" />
          <BoxNode x={264} y={172} w={228} h={30} title="Distinção: 'Eu executei' vs. 'A equipa'" variant="muted" />
          <BoxNode x={508} y={172} w={220} h={30} title="Ligação aos 3 Comportamentos Oficiais" variant="muted" />
        </svg>
      );

    case 'competencies-differentiation':
      return (
        <svg viewBox="0 0 760 235" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={14} w={354} h={100} label="EIXO RELACIONAL E COLETIVO" />
          <BoxNode x={32} y={42} w={322} h={58} title="01 · Orientação para a Colaboração" sub="Relações · Partilha · Coesão · Objetivos comuns" variant="primary" />

          <GroupBox x={390} y={14} w={354} h={100} label="EIXO EVOLUTIVO E DE MODERNIZAÇÃO" />
          <BoxNode x={406} y={42} w={322} h={58} title="02 · Orientação para a Mudança e Inovação" sub="Desafiar pressupostos · Melhoria contínua · Adaptação" variant="accent" />

          <GroupBox x={16} y={124} w={354} h={100} label="EIXO COGNITIVO E DECISÓRIO" />
          <BoxNode x={32} y={152} w={322} h={58} title="03 · Análise Crítica e Resolução de Problemas" sub="Factos e evidências · Causa raiz · Soluções viáveis" variant="accent" />

          <GroupBox x={390} y={124} w={354} h={100} label="EIXO PREVENTIVO E NORMATIVO" />
          <BoxNode x={406} y={152} w={322} h={58} title="04 · Orientação para a Segurança" sub="Riscos · Normas · Confidencialidade · Prevenção" variant="primary" />
        </svg>
      );

    case 'ai-secops-pipeline':
      return (
        <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={175} h={192} label="TELEMETRIA & INGESTÃO" />
          <BoxNode x={30} y={46} w={146} h={46} title="EDR / Sysmon / Auth" sub="Logs Endpoints & AD" variant="neutral" />
          <BoxNode x={30} y={102} w={146} h={46} title="Firewall / DNS / NetFlow" sub="Tráfego L3-L7" variant="neutral" />
          <BoxNode x={30} y={158} w={146} h={40} title="SIEM Normalizer (OCSF)" variant="muted" />

          <GroupBox x={214} y={16} w={300} h={192} label="MOTOR DE DETEÇÃO & TRIAGEM IA" />
          <BoxNode x={230} y={46} w={132} h={64} title="ML / UEBA" sub="Isolation Forest · Drift" variant="accent" />
          <BoxNode x={372} y={46} w={128} h={64} title="RAG Threat Intel" sub="MITRE ATT&CK + CVEs" variant="neutral" />
          <BoxNode x={230} y={128} w={270} h={64} title="SOC Copilot (LLM Privado)" sub="Correlação · Query KQL/Sigma · Sumário" variant="primary" />
          <Arrow x1={296} y1={110} x2={296} y2={126} />
          <Arrow x1={436} y1={110} x2={436} y2={126} dashed />

          <GroupBox x={536} y={16} w={208} h={192} label="ORQUESTRAÇÃO & CONTENÇÃO" />
          <BoxNode x={552} y={46} w={176} h={64} title="Human-in-the-Loop" sub="Analista N2/N3 aprova" variant="accent" />
          <BoxNode x={552} y={128} w={176} h={64} title="SOAR Playbook" sub="Isola Host · Revoga Token" variant="primary" />
          <Arrow x1={191} y1={112} x2={228} y2={78} label="Eventos" />
          <Arrow x1={500} y1={160} x2={550} y2={78} label="Caso" />
          <Arrow x1={640} y1={110} x2={640} y2={126} label="Aprova" />
        </svg>
      );

    case 'llm-owasp-guardrails':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={180} h={196} label="1. INPUT GUARDRAILS" />
          <BoxNode x={30} y={46} w={152} h={52} title="Prompt + Contexto" sub="Utilizador OIDC" variant="neutral" />
          <BoxNode x={30} y={114} w={152} h={82} title="Sanitizer & Scanner" sub="Anti-Injection · DLP PII" variant="accent" />
          <Arrow x1={106} y1={98} x2={106} y2={112} />

          <GroupBox x={218} y={16} w={314} h={196} label="2. RUNTIME SEGURO & RAG COM ACL" />
          <BoxNode x={234} y={46} w={138} h={64} title="Vector DB + ACL" sub="Filtro RBAC por Doc" variant="neutral" />
          <BoxNode x={384} y={46} w={134} h={64} title="Tool Sandbox" sub="Least Privilege API" variant="muted" />
          <BoxNode x={234} y={128} w={284} h={68} title="LLM / Gateway Empresarial" sub="Separação System vs. Untrusted Data" variant="primary" />
          <Arrow x1={303} y1={110} x2={303} y2={126} />
          <Arrow x1={451} y1={128} x2={451} y2={112} label="Whitelist" dashed />

          <GroupBox x={554} y={16} w={190} h={196} label="3. OUTPUT GUARDRAILS" />
          <BoxNode x={570} y={46} w={158} h={64} title="Output Validator" sub="Bloqueia Secrets / XSS" variant="accent" />
          <BoxNode x={570} y={128} w={158} h={68} title="Audit Log & SIEM" sub="Trace Imutável RGPD" variant="neutral" />
          <Arrow x1={182} y1={155} x2={232} y2={155} label="Limpo" />
          <Arrow x1={518} y1={155} x2={568} y2={78} label="Check" />
          <Arrow x1={649} y1={110} x2={649} y2={126} />
        </svg>
      );

    case 'ai-threat-defense-overview':
      return (
        <svg viewBox="0 0 760 320" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={12} w={280} h={296} label="THE THREAT FLOW (8 ETAPAS DE PENETRAÇÃO)" />
          <BoxNode x={30} y={34} w={252} h={28} title="1. Threat Injection · Entradas Maliciosas" variant="neutral" />
          <BoxNode x={30} y={67} w={252} h={28} title="2. Exploit Attempts · Vetores e Scans" variant="neutral" />
          <BoxNode x={30} y={100} w={252} h={28} title="3. Access Bypass · Evasão de Limites/IAM" variant="neutral" />
          <BoxNode x={30} y={133} w={252} h={28} title="4. Network Intrusion · Mapeamento Interno" variant="accent" />
          <BoxNode x={30} y={166} w={252} h={28} title="5. Payload Execution · Triggers e Malware" variant="accent" />
          <BoxNode x={30} y={199} w={252} h={28} title="6. Exfiltration & Damage · Roubo/Impacto" variant="primary" />
          <BoxNode x={30} y={232} w={252} h={28} title="7. Lateral Movement · Pivoting Profundo" variant="primary" />
          <BoxNode x={30} y={265} w={252} h={28} title="8. Feedback Loop · Inteligência Contínua" variant="muted" />

          <GroupBox x={332} y={12} w={412} h={92} label="CAMADA 1 · IDENTIFY & PREVENT (PRE-EMPTING THREATS)" />
          <BoxNode x={346} y={36} w={184} h={28} title="Risk Assessment & Asset Discovery" variant="accent" />
          <BoxNode x={542} y={36} w={188} h={28} title="Vulnerability Scans & Drills" variant="neutral" />
          <BoxNode x={346} y={69} w={384} h={26} title="Identity Management (IAM) · Dynamic Policies" variant="neutral" />

          <GroupBox x={332} y={112} w={412} h={82} label="CAMADA 2 · DETECT & ANALYZE (MITIGAÇÃO EM TEMPO REAL)" />
          <BoxNode x={346} y={136} w={184} h={46} title="Anomaly Scanning" sub="Pattern Analysis (UEBA)" variant="primary" />
          <BoxNode x={542} y={136} w={188} h={46} title="Traffic Inspection" sub="Malware Check (DPI / EDR)" variant="accent" />

          <GroupBox x={332} y={202} w={412} h={106} label="CAMADA 3 · RESPOND & ADAPT (RESILIÊNCIA PÓS-INCIDENTE)" />
          <BoxNode x={346} y={226} w={184} h={34} title="Orchestration & Playbooks" sub="Active Threat Containment" variant="primary" />
          <BoxNode x={542} y={226} w={188} h={34} title="Incident Forensics" sub="Alert Prioritization (RBA)" variant="neutral" />
          <BoxNode x={346} y={266} w={384} h={32} title="Continuous Learning & Policy Adaptation · Mercado: $31.25B (2026) -> $95.25B (2031) · CAGR 25%" variant="muted" />

          <Arrow x1={282} y1={80} x2={330} y2={62} label="Bloqueio" />
          <Arrow x1={282} y1={162} x2={330} y2={156} label="Deteção" />
          <Arrow x1={282} y1={246} x2={330} y2={246} label="Contenção" />
        </svg>
      );

    case 'soc-incident-lifecycle':
      return (
        <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={14} y={18} w={162} h={146} label="1. PREPARAÇÃO" />
          <BoxNode x={26} y={48} w={138} h={46} title="Políticas & Playbooks" sub="CMDB · Contactos · Runbooks" variant="neutral" />
          <BoxNode x={26} y={104} w={138} h={46} title="Hardening & Logs" sub="EDR · SIEM · IAM · Backup" variant="muted" />

          <GroupBox x={196} y={18} w={174} h={146} label="2. DETEÇÃO & ANÁLISE" />
          <BoxNode x={208} y={48} w={150} h={46} title="Monitorização SIEM" sub="Alertas · Correlação · CTI" variant="accent" />
          <BoxNode x={208} y={104} w={150} h={46} title="Triagem & Severidade" sub="Âmbito · IoCs · Falso Positivo" variant="primary" />

          <GroupBox x={390} y={18} w={180} h={146} label="3. CONTENÇÃO & ERRADICAÇÃO" />
          <BoxNode x={402} y={48} w={156} h={46} title="Contenção Rápida" sub="Isolar Host · Bloquear Conta" variant="primary" />
          <BoxNode x={402} y={104} w={156} h={46} title="Erradicação & Patch" sub="Remover Malware · Credenciais" variant="accent" />

          <GroupBox x={590} y={18} w={156} h={146} label="4. RECUPERAÇÃO" />
          <BoxNode x={602} y={48} w={132} h={46} title="Restauro Limpo" sub="Clean Room · Validação" variant="neutral" />
          <BoxNode x={602} y={104} w={132} h={46} title="Monitorização Extra" sub="Watchlist Pós-Incidente" variant="muted" />

          <BoxNode x={14} y={176} w={732} h={34} title="Lições Aprendidas & CAPA: Post-Mortem Blameless → Novas Regras SIEM, Controlos Preventivos e Formação" variant="accent" />

          <Arrow x1={164} y1={72} x2={206} y2={72} />
          <Arrow x1={358} y1={126} x2={400} y2={72} label="Escala" />
          <Arrow x1={558} y1={126} x2={600} y2={72} label="Limpo" />
          <Arrow x1={668} y1={150} x2={668} y2={174} dashed />
          <Arrow x1={95} y1={174} x2={95} y2={150} label="Melhora" dashed />
        </svg>
      );

    case 'isms-iso27001-pdca':
      return (
        <svg viewBox="0 0 760 235" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={354} h={94} label="PLAN · PLANEAMENTO (CLÁUSULAS 4 A 6)" />
          <BoxNode x={30} y={44} w={158} h={52} title="Contexto & Partes" sub="Âmbito SGSI · Requisitos" variant="neutral" />
          <BoxNode x={200} y={44} w={156} h={52} title="Gestão de Riscos" sub="SoA · Plano Tratamento" variant="primary" />

          <GroupBox x={390} y={16} w={354} h={94} label="DO · IMPLEMENTAÇÃO (CLÁUSULAS 7 E 8 + ANEXO A)" />
          <BoxNode x={404} y={44} w={158} h={52} title="Controlos Anexo A" sub="Org · Pessoas · Físicos · Tech" variant="accent" />
          <BoxNode x={574} y={44} w={156} h={52} title="Políticas & Formação" sub="Operação · TPRM · Projetos" variant="neutral" />

          <GroupBox x={390} y={128} w={354} h={92} label="CHECK · AVALIAÇÃO (CLÁUSULA 9)" />
          <BoxNode x={404} y={156} w={158} h={50} title="Métricas & Controlos" sub="KPI / KRI · Testes Eficácia" variant="neutral" />
          <BoxNode x={574} y={156} w={156} h={50} title="Auditorias & Revisão" sub="Auditoria Interna · Evidências" variant="primary" />

          <GroupBox x={16} y={128} w={354} h={92} label="ACT · MELHORIA CONTÍNUA (CLÁUSULA 10)" />
          <BoxNode x={30} y={156} w={158} h={50} title="Não-Conformidades" sub="Análise Causa Raiz" variant="accent" />
          <BoxNode x={200} y={156} w={156} h={50} title="Ações Corretivas" sub="Evolução Contínua SGSI" variant="muted" />

          <Arrow x1={370} y1={63} x2={388} y2={63} />
          <Arrow x1={567} y1={110} x2={567} y2={126} />
          <Arrow x1={388} y1={174} x2={370} y2={174} />
          <Arrow x1={193} y1={126} x2={193} y2={110} />
        </svg>
      );

    case 'microsoft-hybrid-sec-arch':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={196} h={196} label="IDENTIDADE & CLOUD (IAM)" />
          <BoxNode x={30} y={46} w={168} h={46} title="AD Tiering + LAPS" sub="Tier 0/1/2 · gMSA" variant="neutral" />
          <BoxNode x={30} y={102} w={168} h={46} title="Entra ID & PIM" sub="Conditional Access · FIDO2" variant="primary" />
          <BoxNode x={30} y={158} w={168} h={42} title="Defender for Cloud" sub="CSPM · Azure Policy" variant="muted" />

          <GroupBox x={232} y={16} w={218} h={196} label="ATIVOS, HARDENING & REDE" />
          <BoxNode x={246} y={46} w={190} h={46} title="Endpoints & Servidores" sub="GPO / Intune · CIS Baseline" variant="neutral" />
          <BoxNode x={246} y={102} w={190} h={46} title="Equipamentos de Rede" sub="NGFW · 802.1X · SNMPv3/SSH" variant="accent" />
          <BoxNode x={246} y={158} w={190} h={42} title="Defender XDR + Sysmon" sub="Telemetria & TVM Vulns" variant="primary" />

          <GroupBox x={470} y={16} w={274} h={196} label="SIEM, RESPOSTA & RECUPERAÇÃO" />
          <BoxNode x={484} y={46} w={246} h={46} title="SIEM (Sentinel / KQL)" sub="Correlação · Hunt · Alertas" variant="primary" />
          <BoxNode x={484} y={102} w={246} h={46} title="Resposta & SOAR" sub="Isolar Host · Revogar Sessões" variant="accent" />
          <BoxNode x={484} y={158} w={246} h={42} title="SGSI ISO 27001 & Backup Imutável" sub="Evidências · AD Forest / Clean Room" variant="neutral" />

          <Arrow x1={198} y1={125} x2={244} y2={69} label="Acesso" />
          <Arrow x1={436} y1={179} x2={482} y2={69} label="Logs" />
          <Arrow x1={607} y1={92} x2={607} y2={100} />
          <Arrow x1={607} y1={148} x2={607} y2={156} dashed />
        </svg>
      );

    case 'm365-defender-entra-intune':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={196} h={196} label="DECISÃO ZERO TRUST" />
          <BoxNode x={30} y={46} w={168} h={48} title="Entra ID Protection" sub="User & Sign-in Risk · PIM" variant="primary" />
          <BoxNode x={30} y={104} w={168} h={48} title="Microsoft Intune" sub="Compliance MDM · MAM" variant="accent" />
          <BoxNode x={30} y={162} w={168} h={38} title="Conditional Access" sub="Gate Tempo Real" variant="neutral" />

          <GroupBox x={232} y={16} w={252} h={196} label="MICROSOFT DEFENDER XDR & CLOUD" />
          <BoxNode x={246} y={46} w={108} h={52} title="MDE (Endpoint)" sub="EDR · TVM · ASR" variant="neutral" />
          <BoxNode x={362} y={46} w={108} h={52} title="MDO (Office 365)" sub="Anti-Phish · Links" variant="neutral" />
          <BoxNode x={246} y={108} w={108} h={48} title="MDI (Identity)" sub="AD On-Prem Signals" variant="muted" />
          <BoxNode x={362} y={108} w={108} h={48} title="MDA (Cloud Apps)" sub="Shadow IT · OAuth" variant="muted" />
          <BoxNode x={246} y={164} w={224} h={36} title="Defender for Cloud (Azure CSPM)" variant="primary" />

          <GroupBox x={504} y={16} w={240} h={196} label="ANÁLISE, TESTES & AUDITORIA" />
          <BoxNode x={518} y={46} w={212} h={48} title="Sentinel & Purview" sub="KQL Hunting · Audit Log" variant="primary" />
          <BoxNode x={518} y={104} w={212} h={48} title="Pentests, BAS & TVM" sub="Validação Contínua Falhas" variant="accent" />
          <BoxNode x={518} y={162} w={212} h={38} title="TPRM & Auditoria ISO 27001" sub="Fornecedores · Evidências" variant="neutral" />

          <Arrow x1={198} y1={180} x2={244} y2={72} label="Allow" />
          <Arrow x1={470} y1={72} x2={516} y2={70} label="XDR" />
          <Arrow x1={624} y1={152} x2={624} y2={160} dashed />
        </svg>
      );

    case 'entra-zero-trust-pim':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={200} h={196} label="SEPARAÇÃO ON-PREMISES (AD)" />
          <BoxNode x={30} y={46} w={172} h={46} title="Tier 0 · Domain Admins" sub="DCs · Entra Connect · PKI" variant="accent" />
          <BoxNode x={30} y={102} w={172} h={46} title="Tier 1 · Servidores & Apps" sub="gMSA · LAPS · Sem Tier 0" variant="neutral" />
          <BoxNode x={30} y={158} w={172} h={42} title="Tier 2 · Estações & PAW" sub="Admin via PAW Dedicada" variant="muted" />

          <GroupBox x={238} y={16} w={254} h={196} label="MOTOR ZERO TRUST (ENTRA ID)" />
          <BoxNode x={252} y={46} w={226} h={46} title="Sinais: Utilizador + Dispositivo" sub="FIDO2 / MFA · Intune Compliant" variant="primary" />
          <BoxNode x={252} y={102} w={226} h={46} title="Conditional Access + ID Risk" sub="Bloqueia Legacy Auth & AiTM" variant="primary" />
          <BoxNode x={252} y={158} w={226} h={42} title="PIM Just-In-Time + Access Reviews" sub="Zero Global Admins Permanentes" variant="accent" />

          <GroupBox x={514} y={16} w={230} h={196} label="RECURSOS & GOVERNANÇA" />
          <BoxNode x={528} y={46} w={202} h={52} title="M365, Azure & SaaS SSO" sub="Sessões Revogáveis CAE" variant="neutral" />
          <BoxNode x={528} y={110} w={202} h={46} title="Contas Break-Glass (2x)" sub="Excluídas CA · Cofre Físico" variant="muted" />
          <BoxNode x={528} y={164} w={202} h={36} title="Logs Entradas & Auditoria ISO" variant="neutral" />

          <Arrow x1={202} y1={69} x2={250} y2={69} label="Sync" />
          <Arrow x1={478} y1={125} x2={526} y2={72} label="Token" />
          <Arrow x1={478} y1={179} x2={526} y2={182} dashed />
        </svg>
      );

    case 'vuln-tvm-pentest-cycle':
      return (
        <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={218} h={192} label="1. DESCOBERTA & VALIDAÇÃO" />
          <BoxNode x={30} y={46} w={190} h={46} title="Defender TVM & Scanners" sub="Inventário Software · CVEs" variant="primary" />
          <BoxNode x={30} y={102} w={190} h={46} title="Pentests & AppSec (DAST)" sub="Lógica de Negócio & Auth" variant="accent" />
          <BoxNode x={30} y={158} w={190} h={38} title="BAS & Purple Teaming" sub="Testa Deteções SIEM/XDR" variant="neutral" />

          <GroupBox x={256} y={16} w={232} h={192} label="2. PRIORIZAÇÃO POR RISCO" />
          <BoxNode x={270} y={48} w={204} h={52} title="CISA KEV + EPSS + Exposição" sub="Exploração Ativa vs. Interna" variant="primary" />
          <BoxNode x={270} y={114} w={204} h={52} title="SLA por Criticidade (P0–P3)" sub="P0: 48h · P1: 7d · P2: 30d" variant="accent" />

          <GroupBox x={510} y={16} w={234} h={192} label="3. REMEDIAÇÃO & RETESTE" />
          <BoxNode x={524} y={46} w={206} h={46} title="Patching em Anéis (Intune)" sub="Pilot -> Fast -> Broad" variant="neutral" />
          <BoxNode x={524} y={102} w={206} h={46} title="Compensação (WAF / ASR)" sub="Mitigação se Patch Bloqueado" variant="muted" />
          <BoxNode x={524} y={158} w={206} h={38} title="Reteste & Evidência ISO A.8.8" sub="Fecho Auditado com Ticket" variant="primary" />

          <Arrow x1={220} y1={69} x2={268} y2={69} />
          <Arrow x1={220} y1={125} x2={268} y2={138} />
          <Arrow x1={474} y1={74} x2={522} y2={69} label="SLA" />
          <Arrow x1={474} y1={140} x2={522} y2={176} dashed />
        </svg>
      );

    case 'bcdr-clean-room-recovery':
      return (
        <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={196} h={192} label="1. CONTER & PRESERVAR" />
          <BoxNode x={30} y={46} w={168} h={52} title="Isolamento Rede & IAM" sub="Cortar C2 · Reset KRBTGT x2" variant="accent" />
          <BoxNode x={30} y={114} w={168} h={56} title="Repositório Imutável" sub="3-2-1-1-0 WORM / Air-Gap" variant="primary" />

          <GroupBox x={234} y={16} w={270} h={192} label="2. CLEAN ROOM ISOLADO (SEM REDE PROD)" />
          <BoxNode x={248} y={46} w={242} h={46} title="Restauro AD Forest + Core Infra" sub="DCs Limpos · Sem Persistência" variant="neutral" />
          <BoxNode x={248} y={102} w={242} h={46} title="Scan Antimalware & Forense" sub="Validar Binários, Tarefas & GPOs" variant="primary" />
          <BoxNode x={248} y={158} w={242} h={38} title="Teste Funcional & Integridade BD" sub="RPO / RTO Verificado" variant="neutral" />

          <GroupBox x={526} y={16} w={218} h={192} label="3. REENTRADA SEGURA" />
          <BoxNode x={540} y={48} w={190} h={54} title="Promover para Produção" sub="Monitorização Intensiva XDR" variant="primary" />
          <BoxNode x={540} y={116} w={190} h={54} title="Pós-Incidente & Lições" sub="RCA · Plano Preventivo · BIA" variant="muted" />

          <Arrow x1={198} y1={142} x2={246} y2={69} label="WORM" />
          <Arrow x1={490} y1={125} x2={538} y2={75} label="Limpo" />
          <Arrow x1={635} y1={102} x2={635} y2={114} dashed />
        </svg>
      );

    case 'ai-agentic-mcp-threats':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={218} h={196} label="VETORES AGÊNTICOS & SUPPLY CHAIN" />
          <BoxNode x={30} y={46} w={190} h={46} title="MCP Tool Poisoning" sub="Schemas Ocultos · Rug Pull" variant="accent" />
          <BoxNode x={30} y={102} w={190} h={46} title="Memory Poisoning & CoT" sub="Persistência · ASCII Smuggling" variant="neutral" />
          <BoxNode x={30} y={158} w={190} h={42} title="Slopsquatting & Pickle RCE" sub="Pacotes Alucinados · .pkl" variant="muted" />

          <GroupBox x={256} y={16} w={248} h={196} label="CONTROLO ZERO-TRUST & GATEWAY" />
          <BoxNode x={270} y={46} w={220} h={46} title="Llama Guard 3 / LLM Guard" sub="Input/Output + Unicode Filter" variant="primary" />
          <BoxNode x={270} y={102} w={220} h={46} title="MCP Proxy & Allowlist Hash" sub="Pinning Ferramentas · OAuth Scope" variant="primary" />
          <BoxNode x={270} y={158} w={220} h={42} title="ModelScan + Safetensors" sub="Bloqueio PyPI Falso & AIBOM" variant="accent" />

          <GroupBox x={526} y={16} w={218} h={196} label="EXECUÇÃO & EVALSEC CONTÍNUO" />
          <BoxNode x={540} y={46} w={190} h={52} title="Sandbox + Human Approval" sub="MicroVM · Ações Críticas HITL" variant="neutral" />
          <BoxNode x={540} y={110} w={190} h={46} title="PyRIT · Promptfoo · Garak" sub="Red Teaming Agêntico CI/CD" variant="primary" />
          <BoxNode x={540} y={164} w={190} h={36} title="AI-SPM & SIEM Audit Logs" sub="Defender AI-SPM · EU AI Act" variant="muted" />

          <Arrow x1={220} y1={69} x2={268} y2={69} label="Filtro" />
          <Arrow x1={220} y1={125} x2={268} y2={125} />
          <Arrow x1={490} y1={125} x2={538} y2={72} label="Least Priv" />
          <Arrow x1={635} y1={156} x2={635} y2={162} dashed />
        </svg>
      );

    case 'artex-agentic-pentest':
      return (
        <svg viewBox="0 0 760 235" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={222} h={200} label="ORQUESTRAÇÃO & CONTROLO (GO)" />
          <BoxNode x={30} y={46} w={194} h={46} title="UI Web, HITL Chat & Brakes" sub="Goals Agent · Limites · JWT" variant="neutral" />
          <BoxNode x={30} y={102} w={194} h={48} title="Planner Sem Context Drift" sub="Wake Cycles · Intents em Fila" variant="primary" />
          <BoxNode x={30} y={160} w={194} h={44} title="Motor LLM (Agnóstico)" sub="Ollama · DeepSeek · Claude" variant="muted" />

          <GroupBox x={260} y={16} w={246} h={200} label="EXECUÇÃO & DUAL-GRAPH ANCHORS" />
          <BoxNode x={274} y={46} w={218} h={46} title="Asset Graph (+ ScopeSentry)" sub="Domínios, IPs, Portas & APIs" variant="primary" />
          <BoxNode x={274} y={102} w={218} h={48} title="Workers + MITM & Egress Proxy" sub="Não-Root · Never-List · argv" variant="accent" />
          <BoxNode x={274} y={160} w={218} h={44} title="Exploration Graph (Por Tarefa)" sub="Goals · Intents · Facts · Provas" variant="neutral" />

          <GroupBox x={528} y={16} w={216} h={200} label="ALVO LAB & DEFESA BLUE TEAM" />
          <BoxNode x={542} y={46} w={188} h={46} title="Alvo Lab (Rede --internal)" sub="Sem IMDS · Escopo Restrito" variant="neutral" />
          <BoxNode x={542} y={102} w={188} h={48} title="ArtexPot & Tarpits Deception" sub="Honeytokens · Quebrar Loops" variant="accent" />
          <BoxNode x={542} y={160} w={188} h={44} title="SIEM Velocity & EDR Anti-Evasão" sub="FIDO2 · Zero-Trust · Egress" variant="primary" />

          <Arrow x1={127} y1={92} x2={127} y2={100} />
          <Arrow x1={127} y1={150} x2={127} y2={158} dashed />
          <Arrow x1={224} y1={126} x2={272} y2={126} label="Intents" />
          <Arrow x1={383} y1={92} x2={383} y2={100} dashed />
          <Arrow x1={383} y1={150} x2={383} y2={158} />
          <Arrow x1={492} y1={115} x2={540} y2={70} label="HTTP/Scan" />
          <Arrow x1={492} y1={128} x2={540} y2={128} label="Decoy" />
          <Arrow x1={636} y1={150} x2={636} y2={158} />
        </svg>
      );

    case 'detection-lifecycle-dac':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={218} h={196} label="1. DESIGN & CÓDIGO (GIT)" />
          <BoxNode x={30} y={46} w={190} h={46} title="CTI · IR Lessons · Purple Team" sub="Hipótese · TTPs MITRE ATT&CK" variant="neutral" />
          <BoxNode x={30} y={102} w={190} h={46} title="Regra Sigma / KQL / YARA-L" sub="Schema + Runbook + PR Review" variant="primary" />
          <BoxNode x={30} y={158} w={190} h={40} title="Requisitos de Telemetria" sub="Validar Campos & Logs Fonte" variant="muted" />

          <GroupBox x={256} y={16} w={248} h={196} label="2. CI/CD TESTES & DEPLOY MULTI-SIEM" />
          <BoxNode x={270} y={46} w={220} h={46} title="Linter + Transpilação CI" sub="sigma-cli -> KQL / SPL / YARA-L" variant="primary" />
          <BoxNode x={270} y={102} w={220} h={46} title="Replay & Atomic Validation" sub="Testar TP vs. Benigno (Zero FP)" variant="accent" />
          <BoxNode x={270} y={158} w={220} h={40} title="Deploy Staging -> Produção" sub="Sentinel · SecOps · Splunk · XSIAM" variant="neutral" />

          <GroupBox x={526} y={16} w={218} h={196} label="3. TUNING & MELHORIA CONTÍNUA" />
          <BoxNode x={540} y={46} w={190} h={46} title="Triagem SOC & Tuning FP" sub="Exclusões Cirúrgicas · RBA" variant="primary" />
          <BoxNode x={540} y={102} w={190} h={46} title="KPIs: FPR · TPR · MTTD" sub="Alert-to-Incident Ratio" variant="neutral" />
          <BoxNode x={540} y={158} w={190} h={40} title="MITRE Gap Analysis" sub="Fechar Lacunas & Novo Ciclo" variant="accent" />

          <Arrow x1={125} y1={92} x2={125} y2={100} />
          <Arrow x1={220} y1={125} x2={268} y2={69} label="PR Merge" />
          <Arrow x1={380} y1={92} x2={380} y2={100} />
          <Arrow x1={380} y1={148} x2={380} y2={156} />
          <Arrow x1={490} y1={178} x2={538} y2={69} label="Deploy" />
          <Arrow x1={635} y1={92} x2={635} y2={100} />
          <Arrow x1={635} y1={148} x2={635} y2={156} />
        </svg>
      );

    case 'mitre-siem-telemetry':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={218} h={196} label="FONTES DE TELEMETRIA" />
          <BoxNode x={30} y={46} w={190} h={46} title="Windows · AD · Entra ID" sub="4624/4688/4769 · Sysmon · SigninLogs" variant="primary" />
          <BoxNode x={30} y={102} w={190} h={46} title="Rede, Firewall, DNS & VPN" sub="TCP/IP · HTTP/TLS · Zeek · Proxy" variant="neutral" />
          <BoxNode x={30} y={158} w={190} h={40} title="EDR, Cloud & Aplicações" sub="MDE · Falcon · AWS/Azure Audit" variant="muted" />

          <GroupBox x={256} y={16} w={248} h={196} label="NORMALIZAÇÃO & MOTOR SIEM" />
          <BoxNode x={270} y={46} w={220} h={46} title="Ingestão & Schemas Comuns" sub="OCSF · ASIM · CIM · Health Check" variant="neutral" />
          <BoxNode x={270} y={102} w={220} h={46} title="Correlação Comportamental" sub="KQL · YARA-L · SPL · AQL · XQL" variant="primary" />
          <BoxNode x={270} y={158} w={220} h={40} title="Risk-Based Alerting (RBA)" sub="Agregação Multi-Sinal (Anti-Fadiga)" variant="accent" />

          <GroupBox x={526} y={16} w={218} h={196} label="COBERTURA & OPERAÇÃO SOC" />
          <BoxNode x={540} y={46} w={190} h={46} title="Matriz MITRE ATT&CK" sub="Táticas, Técnicas & Gap Scoring" variant="primary" />
          <BoxNode x={540} y={102} w={190} h={46} title="Incidentes Alta Fidelidade" sub="Contexto Enriquecido + Playbooks" variant="neutral" />
          <BoxNode x={540} y={158} w={190} h={40} title="Threat Hunting & Purple" sub="Atomic Red Team · Emulação TTP" variant="muted" />

          <Arrow x1={220} y1={69} x2={268} y2={69} />
          <Arrow x1={220} y1={125} x2={268} y2={69} dashed />
          <Arrow x1={380} y1={92} x2={380} y2={100} />
          <Arrow x1={380} y1={148} x2={380} y2={156} />
          <Arrow x1={490} y1={125} x2={538} y2={69} label="Map TTP" />
          <Arrow x1={490} y1={178} x2={538} y2={125} label="Alert" />
          <Arrow x1={635} y1={148} x2={635} y2={156} dashed />
        </svg>
      );

    case 'ai-product-hub-platform':
      return (
        <svg viewBox="0 0 760 235" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={196} h={200} label="FULL STACK AI PRODUCT (E2E)" />
          <BoxNode x={30} y={46} w={168} h={46} title="Frontend React / Next" sub="SSE Streaming · Citations UI" variant="neutral" />
          <BoxNode x={30} y={102} w={168} h={46} title="BFF & API Corporativa" sub="OIDC / RBAC · Rate Limit" variant="primary" />
          <BoxNode x={30} y={158} w={168} h={42} title="Async Workers & Queues" sub="Jobs Longos · Estado Persistente" variant="muted" />

          <GroupBox x={234} y={16} w={278} h={200} label="FRAMEWORKS INTERNAS DO HUB (REUTILIZÁVEIS)" />
          <BoxNode x={248} y={46} w={122} h={46} title="Inference / Serving" sub="vLLM · Router · Cache" variant="primary" />
          <BoxNode x={378} y={46} w={120} h={46} title="Agent Framework" sub="State Graph · Tools" variant="accent" />
          <BoxNode x={248} y={102} w={122} h={46} title="Eval & Guardrails" sub="LLM-Judge · PII / Safety" variant="accent" />
          <BoxNode x={378} y={102} w={120} h={46} title="RAG & Connectors" sub="Chunking · ACL Filter" variant="neutral" />
          <BoxNode x={248} y={158} w={250} h={42} title="Hub SDK · Contratos Tipados & Prompt Registry" sub="SemVer · Fallback · Circuit Breaker · OpenTelemetry" variant="primary" />

          <GroupBox x={534} y={16} w={210} h={200} label="MODELOS, DADOS & ENTERPRISE" />
          <BoxNode x={548} y={46} w={182} h={46} title="Model Providers / GPU" sub="APIs Externas + Self-Hosted" variant="neutral" />
          <BoxNode x={548} y={102} w={182} h={46} title="Sistemas Corporativos" sub="ERP · CRM · IAM · Vector DB" variant="muted" />
          <BoxNode x={548} y={158} w={182} h={42} title="Observabilidade & Custos" sub="TTFT · Latência p95 · Tokens/Tenant" variant="accent" />

          <Arrow x1={114} y1={92} x2={114} y2={100} />
          <Arrow x1={198} y1={125} x2={246} y2={69} label="SDK" />
          <Arrow x1={198} y1={179} x2={246} y2={179} dashed />
          <Arrow x1={500} y1={69} x2={546} y2={69} label="Serving" />
          <Arrow x1={500} y1={125} x2={546} y2={125} label="RAG/API" />
          <Arrow x1={500} y1={179} x2={546} y2={179} label="OTel" dashed />
        </svg>
      );

    case 'ai-first-engineering-loop':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={218} h={196} label="1. AI-FIRST DEVELOPMENT" />
          <BoxNode x={30} y={46} w={190} h={46} title="Spec-Driven & Rules" sub="AGENTS.md · Contexto · RFCs" variant="primary" />
          <BoxNode x={30} y={102} w={190} h={46} title="Coding Agents & Templates" sub="Scaffolding · Golden Paths" variant="accent" />
          <BoxNode x={30} y={158} w={190} h={40} title="Componentes Hub (InnerSource)" sub="Reutilização Zero-Boilerplate" variant="neutral" />

          <GroupBox x={256} y={16} w={248} h={196} label="2. EXCELÊNCIA & QUALITY GATES (CI)" />
          <BoxNode x={270} y={46} w={220} h={46} title="Testes Unitários & Contrato" sub="Mocks Determinísticos · Schema" variant="neutral" />
          <BoxNode x={270} y={102} w={220} h={46} title="Eval Regression Gate" sub="Golden Dataset · Groundedness" variant="primary" />
          <BoxNode x={270} y={158} w={220} h={40} title="Segurança & Red Team Auto" sub="Anti-Injection · PII · Secrets" variant="accent" />

          <GroupBox x={526} y={16} w={218} h={196} label="3. PRODUÇÃO & EVOLUÇÃO HUB" />
          <BoxNode x={540} y={46} w={190} h={46} title="Serving Resiliente & Fallback" sub="Timeouts · Circuit Breaker · Budget" variant="primary" />
          <BoxNode x={540} y={102} w={190} h={46} title="Telemetria OTel + Feedback" sub="Custo · Latência · Drift" variant="neutral" />
          <BoxNode x={540} y={158} w={190} h={40} title="Evolução Frameworks Hub" sub="SemVer · DORA · Replicabilidade" variant="muted" />

          <Arrow x1={125} y1={92} x2={125} y2={100} />
          <Arrow x1={220} y1={125} x2={268} y2={69} label="PR" />
          <Arrow x1={380} y1={92} x2={380} y2={100} />
          <Arrow x1={380} y1={148} x2={380} y2={156} />
          <Arrow x1={490} y1={125} x2={538} y2={69} label="Release" />
          <Arrow x1={635} y1={92} x2={635} y2={100} />
          <Arrow x1={635} y1={148} x2={635} y2={156} dashed />
        </svg>
      );

    case 'n8n-automation-architecture':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={196} h={196} label="1. TRIGGERS & SEGURANÇA" />
          <BoxNode x={30} y={46} w={168} h={46} title="Webhook + Reverse Proxy" sub="TLS · Assinatura HMAC" variant="primary" />
          <BoxNode x={30} y={102} w={168} h={46} title="Schedule / Event Triggers" sub="Cron · IMAP · Kafka · Jira" variant="neutral" />
          <BoxNode x={30} y={158} w={168} h={40} title="n8n Main (UI + Scheduler)" sub="Enfileira Jobs sem Bloquear" variant="accent" />

          <GroupBox x={234} y={16} w={268} h={196} label="2. QUEUE MODE & PERSISTÊNCIA" />
          <BoxNode x={248} y={46} w={116} h={46} title="Redis Queue" sub="BullMQ · Retries" variant="primary" />
          <BoxNode x={372} y={46} w={116} h={46} title="PostgreSQL" sub="Credenciais AES256" variant="neutral" />
          <BoxNode x={248} y={102} w={240} h={46} title="Pool de Workers (N8N_EXECUTIONS)" sub="Execução Paralela · Code Nodes JS/Py" variant="accent" />
          <BoxNode x={248} y={158} w={240} h={40} title="Global Error Workflow & GitOps" sub="DLQ · Alertas · Backup JSON Git" variant="muted" />

          <GroupBox x={524} y={16} w={220} h={196} label="3. SISTEMAS & AI WORKFLOWS" />
          <BoxNode x={538} y={46} w={192} h={46} title="Trabalho: M365 · ERP · CRM" sub="Onboarding · Faturas · Slack" variant="neutral" />
          <BoxNode x={538} y={102} w={192} h={46} title="SecOps: SIEM · EDR · CTI" sub="Triagem · Enriquecimento · Jira" variant="primary" />
          <BoxNode x={538} y={158} w={192} h={40} title="AI Agent + Structured Output" sub="LLM Triagem · Guardrails" variant="accent" />

          <Arrow x1={114} y1={92} x2={114} y2={100} dashed />
          <Arrow x1={114} y1={148} x2={114} y2={156} />
          <Arrow x1={198} y1={178} x2={246} y2={69} label="Push" />
          <Arrow x1={306} y1={92} x2={306} y2={100} />
          <Arrow x1={430} y1={92} x2={430} y2={100} dashed />
          <Arrow x1={488} y1={125} x2={536} y2={69} label="API" />
          <Arrow x1={488} y1={125} x2={536} y2={125} label="SOAR" />
          <Arrow x1={488} y1={178} x2={536} y2={178} dashed />
        </svg>
      );

    case 'soar-cyber-automation-flow':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={196} h={196} label="1. INGESTÃO & TRIAGEM" />
          <BoxNode x={30} y={46} w={168} h={46} title="SIEM / EDR / Phishing Box" sub="Sentinel · Splunk · Defender" variant="neutral" />
          <BoxNode x={30} y={102} w={168} h={46} title="Normalização & IoCs" sub="Extract IP · Hash · URL · User" variant="primary" />
          <BoxNode x={30} y={158} w={168} h={40} title="Deduplicação & Cache" sub="Evita Tickets Repetidos" variant="muted" />

          <GroupBox x={234} y={16} w={252} h={196} label="2. ENRIQUECIMENTO & DECISÃO" />
          <BoxNode x={248} y={46} w={224} h={46} title="Multi-CTI APIs (Paralelo)" sub="VirusTotal · AbuseIPDB · MISP" variant="accent" />
          <BoxNode x={248} y={102} w={224} h={46} title="Contexto IAM & CMDB" sub="Tier Ativo · Departamento · Risco" variant="neutral" />
          <BoxNode x={248} y={158} w={224} h={40} title="Score Engine + Wait HITL" sub="Teams/Slack Aprovação 1-Clique" variant="primary" />

          <GroupBox x={508} y={16} w={236} h={196} label="3. CONTENÇÃO & AUDITORIA" />
          <BoxNode x={522} y={46} w={208} h={46} title="Contenção Orquestrada" sub="Revogar Entra · Isolar EDR · FW" variant="primary" />
          <BoxNode x={522} y={102} w={208} h={46} title="Case Management & Jira" sub="TheHive · Ticket Enriquecido" variant="accent" />
          <BoxNode x={522} y={158} w={208} h={40} title="Evidência Imutável ISO 27001" sub="Log Ações · MTTR Medido" variant="neutral" />

          <Arrow x1={114} y1={92} x2={114} y2={100} />
          <Arrow x1={114} y1={148} x2={114} y2={156} dashed />
          <Arrow x1={198} y1={125} x2={246} y2={69} label="IoCs" />
          <Arrow x1={360} y1={92} x2={360} y2={100} />
          <Arrow x1={360} y1={148} x2={360} y2={156} />
          <Arrow x1={472} y1={178} x2={520} y2={69} label="Aprova" />
          <Arrow x1={472} y1={125} x2={520} y2={125} label="Caso" dashed />
          <Arrow x1={626} y1={148} x2={626} y2={156} dashed />
        </svg>
      );

    case 'mlops-lifecycle-pipeline':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={218} h={196} label="1. CI · DADOS & EXPERIMENTAÇÃO" />
          <BoxNode x={30} y={46} w={190} h={46} title="Git + DVC / LakeFS / Iceberg" sub="Código · Datasets Imutáveis" variant="neutral" />
          <BoxNode x={30} y={102} w={190} h={46} title="Pipeline Treino (Kubeflow/Airflow)" sub="Reprodutível · Hyperparam Optuna" variant="primary" />
          <BoxNode x={30} y={158} w={190} h={40} title="Experiment Tracking (MLflow)" sub="Params · Métricas · Artefactos" variant="accent" />

          <GroupBox x={256} y={16} w={248} h={196} label="2. CD · REGISTRY & QUALITY GATES" />
          <BoxNode x={270} y={46} w={220} h={46} title="Model Registry (@challenger)" sub="ONNX · Safetensors · Assinatura" variant="primary" />
          <BoxNode x={270} y={102} w={220} h={46} title="Quality, Bias & Latency Gates" sub="Champion vs Challenger · p95" variant="accent" />
          <BoxNode x={270} y={158} w={220} h={40} title="Promoção Segura (@champion)" sub="KServe · Triton · BentoML · vLLM" variant="neutral" />

          <GroupBox x={526} y={16} w={218} h={196} label="3. CT · SERVING & RETREINO" />
          <BoxNode x={540} y={46} w={190} h={46} title="Canary / Shadow Deployment" sub="Rollback Automático SLA" variant="primary" />
          <BoxNode x={540} y={102} w={190} h={46} title="Monitorização Drift & Perf" sub="PSI · KS · Delayed Labels" variant="neutral" />
          <BoxNode x={540} y={158} w={190} h={40} title="Continuous Training Trigger" sub="Dispara Novo Ciclo se Drift" variant="muted" />

          <Arrow x1={125} y1={92} x2={125} y2={100} />
          <Arrow x1={125} y1={148} x2={125} y2={156} dashed />
          <Arrow x1={220} y1={178} x2={268} y2={69} label="Regista" />
          <Arrow x1={380} y1={92} x2={380} y2={100} />
          <Arrow x1={380} y1={148} x2={380} y2={156} />
          <Arrow x1={490} y1={178} x2={538} y2={69} label="Deploy" />
          <Arrow x1={635} y1={92} x2={635} y2={100} />
          <Arrow x1={635} y1={148} x2={635} y2={156} dashed />
        </svg>
      );

    case 'mlops-feature-serving-drift':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={218} h={196} label="FEATURE STORE (ZERO SKEW)" />
          <BoxNode x={30} y={46} w={190} h={46} title="Transformação Única (Feast)" sub="Mesma Lógica Treino & Serving" variant="primary" />
          <BoxNode x={30} y={102} w={190} h={46} title="Offline Store (Parquet/Iceberg)" sub="Point-in-Time Join Anti-Leakage" variant="neutral" />
          <BoxNode x={30} y={158} w={190} h={40} title="Online Store (Redis / Dynamo)" sub="Lookup Real-Time (< 5 ms)" variant="accent" />

          <GroupBox x={256} y={16} w={248} h={196} label="SERVING & ROUTING MULTI-MODO" />
          <BoxNode x={270} y={46} w={220} h={46} title="Batch Scoring (Spark / Ray)" sub="Campanhas · Scores Noturnos" variant="neutral" />
          <BoxNode x={270} y={102} w={220} h={46} title="Online API (Triton / KServe)" sub="gRPC/REST · Autoscaling GPU" variant="primary" />
          <BoxNode x={270} y={158} w={220} h={40} title="Shadow & Canary Router" sub="90% v1 Champion · 10% v2" variant="accent" />

          <GroupBox x={526} y={16} w={218} h={196} label="OBSERVABILIDADE & DRIFT" />
          <BoxNode x={540} y={46} w={190} h={46} title="Data Drift (PSI / KS / JS)" sub="Desvio de Distribuição Inputs" variant="accent" />
          <BoxNode x={540} y={102} w={190} h={46} title="Concept & Prediction Drift" sub="Queda F1/AUC com Ground Truth" variant="primary" />
          <BoxNode x={540} y={158} w={190} h={40} title="ModelScan · Cards · FinOps" sub="Safetensors · ISO 42001 · GPU" variant="muted" />

          <Arrow x1={125} y1={92} x2={125} y2={100} />
          <Arrow x1={220} y1={178} x2={268} y2={125} label="Features" />
          <Arrow x1={380} y1={148} x2={380} y2={156} />
          <Arrow x1={490} y1={125} x2={538} y2={69} label="Logs" />
          <Arrow x1={490} y1={178} x2={538} y2={125} dashed />
          <Arrow x1={635} y1={92} x2={635} y2={100} />
        </svg>
      );

    case 'agent-soc-multiagent-arch':
      return (
        <svg viewBox="0 0 760 235" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={196} h={200} label="1. ALERTAS & ORQUESTRAÇÃO" />
          <BoxNode x={30} y={46} w={168} h={46} title="Fila Alertas SIEM / EDR" sub="Sentinel · Splunk · Defender" variant="neutral" />
          <BoxNode x={30} y={102} w={168} h={46} title="SOC Lead Orchestrator" sub="State Graph · Budget & Max Steps" variant="primary" />
          <BoxNode x={30} y={158} w={168} h={42} title="Memória Episódica SOC" sub="Casos Anteriores · CMDB Tier" variant="muted" />

          <GroupBox x={234} y={16} w={278} h={200} label="2. AGENTES ESPECIALIZADOS & MCP READ-ONLY" />
          <BoxNode x={248} y={46} w={122} h={46} title="Query Pivot Agent" sub="Text-to-KQL / SPL" variant="primary" />
          <BoxNode x={378} y={46} w={120} h={46} title="CTI & RAG Agent" sub="MITRE · VT · MISP" variant="accent" />
          <BoxNode x={248} y={102} w={122} h={46} title="Identity & Endpoint" sub="Entra ID · Process Tree" variant="neutral" />
          <BoxNode x={378} y={102} w={120} h={46} title="Synthesizer Agent" sub="Timeline + Citações" variant="accent" />
          <BoxNode x={248} y={158} w={250} h={42} title="MCP Tool Gateway (Read-Only + Schema Guard)" sub="Time-Window Limit · Sem Escrita Direta em Produção" variant="primary" />

          <GroupBox x={534} y={16} w={210} h={200} label="3. VEREDICTO & CONTENÇÃO HITL" />
          <BoxNode x={548} y={46} w={182} h={46} title="Confidence & Veredicto" sub="TP / BTP / FP + Score (0–1)" variant="accent" />
          <BoxNode x={548} y={102} w={182} h={46} title="Analista SOC (HITL)" sub="Escala se Conf < 0.85 ou Crit" variant="primary" />
          <BoxNode x={548} y={158} w={182} h={42} title="Playbook SOAR Aprovado" sub="Isolar Host · Revogar Sessão" variant="neutral" />

          <Arrow x1={114} y1={92} x2={114} y2={100} />
          <Arrow x1={114} y1={148} x2={114} y2={156} dashed />
          <Arrow x1={198} y1={125} x2={246} y2={69} label="Plano" />
          <Arrow x1={373} y1={148} x2={373} y2={156} />
          <Arrow x1={500} y1={125} x2={546} y2={69} label="Dossiê" />
          <Arrow x1={639} y1={92} x2={639} y2={100} />
          <Arrow x1={639} y1={148} x2={639} y2={156} label="Aprova" />
        </svg>
      );

    case 'agent-soc-security-eval':
      return (
        <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label={DIAGRAM_META[id].title}>
          <defs>
            <marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
          </defs>
          <GroupBox x={16} y={16} w={218} h={196} label="1. PROTEÇÃO TELEMETRIA NÃO CONFIÁVEL" />
          <BoxNode x={30} y={46} w={190} h={46} title="Logs Hostis (Log Poisoning)" sub="User-Agent · Process CLI · Email" variant="accent" />
          <BoxNode x={30} y={102} w={190} h={46} title="Sanitizer + Data Delimiters" sub="Neutraliza Indirect Injection" variant="primary" />
          <BoxNode x={30} y={158} w={190} h={40} title="Anti-Bypass Verdict Guard" sub="Proíbe Auto-Close por Texto" variant="neutral" />

          <GroupBox x={256} y={16} w={248} h={196} label="2. EXECUÇÃO SEGURA & GROUNDING" />
          <BoxNode x={270} y={46} w={220} h={46} title="Schema Grounding (ASIM/UDM)" sub="Injeta Tabelas & Colunas Reais" variant="neutral" />
          <BoxNode x={270} y={102} w={220} h={46} title="Query AST / Regex Guardrail" sub="Max Lookback 7d · Zero Mutações" variant="primary" />
          <BoxNode x={270} y={158} w={220} h={40} title="Citação Obrigatória LogID" sub="Cada Facto Liga a Evidência Real" variant="accent" />

          <GroupBox x={526} y={16} w={218} h={196} label="3. EVALS & GOVERNANÇA SOC" />
          <BoxNode x={540} y={46} w={190} h={46} title="Golden Incidents Benchmark" sub="Replay TP / FP Históricos" variant="primary" />
          <BoxNode x={540} y={102} w={190} h={46} title="FNR Zero-Tolerance Gate" sub="Mede FNR · Precision · Custo" variant="accent" />
          <BoxNode x={540} y={158} w={190} h={40} title="Shadow -> Co-Pilot -> Autónomo" sub="Auditoria ISO 27001 / EU AI Act" variant="muted" />

          <Arrow x1={125} y1={92} x2={125} y2={100} />
          <Arrow x1={125} y1={148} x2={125} y2={156} dashed />
          <Arrow x1={220} y1={125} x2={268} y2={69} label="Seguro" />
          <Arrow x1={380} y1={92} x2={380} y2={100} />
          <Arrow x1={380} y1={148} x2={380} y2={156} />
          <Arrow x1={490} y1={125} x2={538} y2={69} label="Traços" />
          <Arrow x1={635} y1={92} x2={635} y2={100} />
          <Arrow x1={635} y1={148} x2={635} y2={156} dashed />
        </svg>
      );
  }
}

export function ArchitectureDiagram({ diagramId }: ArchitectureDiagramProps) {
  const meta = DIAGRAM_META[diagramId];
  const isCompetencyDiagram =
    diagramId === 'star-methodology-flow' || diagramId === 'competencies-differentiation';
  return (
    <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/90">
        <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          {isCompetencyDiagram ? 'Diagrama Conceptual' : 'Diagrama de Arquitetura'} · {meta.title}
        </div>
      </div>
      <div className="p-4 sm:p-6">
        {renderDiagramSvg(diagramId)}
      </div>
      <figcaption className="border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
        {meta.caption}
      </figcaption>
    </figure>
  );
}
