import { ModernPracticeSummary } from '../../types/knowledge';

export const MODERN_PRACTICE_BY_MODULE: Record<string, ModernPracticeSummary> = {
  'arquiteturas-dados': {
    dayToDayContext:
      'No dia a dia de arquitetura de dados atual, o foco deixou de ser apenas mover ficheiros em batch: equipas operam arquiteturas Lakehouse abertas (Apache Iceberg / Delta Lake), contratos de dados entre equipas e pipelines híbridos com governança e controlo rigoroso de custos cloud (FinOps).',
    modernTrends: [
      'Adoção de Table Formats abertos (Apache Iceberg / Delta Lake) para ACID, Time Travel e interoperabilidade sem vendor lock-in.',
      'Data Contracts versionados em Git com validação automática de schemas antes de publicar eventos ou tabelas Gold.',
      'Observabilidade de dados fim-a-fim (freshness, volume, drift) e FinOps integrado para evitar custos descontrolados de queries cloud.',
    ],
    commonPitfalls: [
      'Construir Data Lakes sem metadados transacionais ("Data Swamps") cheios de ficheiros Parquet pequenos (small files problem).',
      'Ignorar idempotência e compatibilidade retroativa na evolução de schemas, partindo consumidores downstream em produção.',
    ],
  },
  'engenharia-dados': {
    dayToDayContext:
      'A engenharia de dados moderna opera maioritariamente em padrão ELT com CDC log-based, orquestração asset-aware (Airflow Datasets / Dagster), testes automatizados de dados (dbt / Great Expectations) e processamento rápido in-process (DuckDB / Polars) para datasets médios.',
    modernTrends: [
      'Pipelines declarativos com dbt + testes de unicidade, não-nulidade e linhagem automática antes de promover dados para BI/ML.',
      'Substituição de polling SQL pesado por CDC em tempo real via Debezium ou ingestão incremental padronizada.',
      'Uso de Polars e DuckDB em jobs médios para reduzir custos de clusters Spark em 5–10x quando não há escala multi-TB.',
    ],
    commonPitfalls: [
      'Processar reprocessamentos sem particionamento idempotente, gerando duplicação silenciosa de receitas e métricas.',
      'Misturar lógica de negócio crítica em notebooks ad-hoc sem CI/CD, revisão de código nem gestão de segredos.',
    ],
  },
  'apache-kafka': {
    dayToDayContext:
      'Em produção atual, o Apache Kafka corre exclusivamente em modo KRaft (sem ZooKeeper), ligado a Schema Registry (Avro/Protobuf), Dead Letter Queues estruturadas e monitorização contínua de consumer lag e ISR.',
    modernTrends: [
      'Migração consolidada para Kafka KRaft reduzindo complexidade operacional e tempo de failover do controlador.',
      'Governança rigorosa com Schema Registry (BACKWARD/FULL compatibility) e padrão Transactional Outbox para consistência BD-Kafka.',
      'Tiered Storage (descarregar segmentos antigos para Object Storage S3/Azure Blob) para retenção longa a baixo custo.',
    ],
    commonPitfalls: [
      'Subdimensionar partições ou escolher chaves de particionamento enviesadas (hot partitions), bloqueando consumidores paralelos.',
      'Fazer chamadas HTTP síncronas lentas dentro do loop `poll()` do consumidor provocando rebalanceamentos em cascata.',
    ],
  },
  'apache-spark': {
    dayToDayContext:
      'Equipas de dados modernas exploram Spark 3.5+/4 com Adaptive Query Execution (AQE) ativo por omissão, Spark Connect para desacoplar clientes leves (Python/IDE) do cluster e otimização contínua de shuffle, skew joins e compactação Iceberg/Delta.',
    modernTrends: [
      'Adaptive Query Execution (AQE) ajustando partições pós-shuffle, convertendo joins e mitigando Data Skew automaticamente.',
      'Spark Connect permitindo desenvolver e depurar localmente contra clusters remotos sem empacotar JARs manualmente.',
      'Escrita em tabelas Delta/Iceberg com Z-Ordering / Liquid Clustering e manutenção programada (`OPTIMIZE` e `VACUUM`).',
    ],
    commonPitfalls: [
      'Usar `.collect()` ou UDFs Python row-by-row em datasets grandes, anulando a vetorização Catalyst/Tungsten.',
      'Deixar jobs Structured Streaming sem `watermark` nem `checkpointLocation` durável, causando crescimento infinito de estado.',
    ],
  },
  'bases-dados-relacionais': {
    dayToDayContext:
      'No quotidiano de backend e DBA moderno, PostgreSQL 16/17 e MySQL 8+ suportam workloads transacionais e híbridos (incluindo pesquisa vetorial com `pgvector`), exigindo migrações Zero-Downtime (Expand-and-Contract), Connection Pooling (PgBouncer) e análise regular via `EXPLAIN (ANALYZE, BUFFERS)`.',
    modernTrends: [
      'Migrações seguras Expand-and-Contract e adição de índices `CONCURRENTLY` para nunca bloquear tabelas em produção.',
      'Uso generalizado de `pgvector` para workloads RAG/AI junto aos dados transacionais ACID sem duplicar infraestruturas.',
      'Observabilidade com `pg_stat_statements` para identificar top queries por tempo total, I/O e cache miss.',
    ],
    commonPitfalls: [
      'Abrir milhares de ligações diretas de microserviços ou lambdas à base de dados sem connection pooler.',
      'Executar `ALTER TABLE ... ADD COLUMN NOT NULL DEFAULT` ou `CREATE INDEX` bloqueantes em horário de pico.',
    ],
  },
  'data-warehousing': {
    dayToDayContext:
      'Os Data Warehouses modernos combinam modelação dimensional (Star Schema + SCD Tipo 2) com motores colunares elásticos (Snowflake, BigQuery, ClickHouse, Fabric/Databricks SQL), separação compute/storage e governança por camada Medallion (Bronze/Silver/Gold).',
    modernTrends: [
      'Camada semântica unificada (MetricFlow / Cube / LookML) evitando que cada dashboard defina "Receita Líquida" de forma diferente.',
      'Controlo de custos FinOps por warehouse/cluster, clustering keys em tabelas grandes e limites de timeout/bytes por query.',
      'SCD Tipo 2 declarativo (`dbt snapshots`) para auditar alterações históricas de clientes, contratos e tabelas de preços.',
    ],
    commonPitfalls: [
      'Expor tabelas Bronze brutas diretamente aos utilizadores finais de BI, gerando consultas lentas e números inconsistentes.',
      'Fazer `SELECT *` em tabelas colunares cloud faturadas por bytes lidos (BigQuery/Athena).',
    ],
  },
  'business-intelligence': {
    dayToDayContext:
      'Equipas de BI e Observabilidade operam hoje métricas de negócio e métricas técnicas lado a lado: Power BI com Semantic Models governados e RLS, aliado a Grafana + OpenTelemetry + Prometheus/Loki/Tempo para rastreio unificado de latência, erros e SLAs.',
    modernTrends: [
      'Adoção do OpenTelemetry Collector + Grafana Alloy como padrão único para recolher métricas, logs estruturados e traces distribuídos.',
      'Exemplars no Prometheus/Grafana ligando diretamente um pico de latência p99 no gráfico ao Trace ID exato que falhou.',
      'Governança BI com certificação de datasets, Row-Level Security (RLS) e versionamento Git (PBIP) de relatórios críticos.',
    ],
    commonPitfalls: [
      'Criar métricas Prometheus com labels de cardinalidade infinita (ex.: `user_id`, `request_id`), esgotando a memória do TSDB.',
      'Construir painéis cheios de gráficos sem definir alertas acionáveis orientados a SLOs (Error Budget Burn Rate).',
    ],
  },
  'linux-infraestrutura': {
    dayToDayContext:
      'A administração Linux atual foca-se em servidores imutáveis ou geridos por código (Ansible/cloud-init), systemd completo (timers, cgroups v2, `systemd-oomd`), troubleshooting com `ss`/`journalctl`/eBPF e endurecimento de SSH/firewall (`nftables`).',
    modernTrends: [
      'Troca definitiva de `iptables` legado por `nftables` e monitorização avançada de rede/kernel com ferramentas eBPF.',
      'Substituição de `cron` isolado por `systemd` Timers com `OnCalendar`, limites cgroups v2 (`MemoryMax`) e logs estruturados no `journald`.',
      'Automação 100% declarativa via Ansible/Terraform evitando alterações manuais ad-hoc via SSH (*snowflake servers*).',
    ],
    commonPitfalls: [
      'Usar `chmod 777` ou desativar SELinux/AppArmor para "resolver rápido" erros de permissões em produção.',
      'Ignorar rotação e limites de retenção do `/var/log/journal`, enchendo a partição raiz e parando serviços críticos.',
    ],
  },
  docker: {
    dayToDayContext:
      'No dia a dia de contentorização atual, equipas constroem imagens mínimas multi-stage (`distroless`/Alpine) com Docker Buildx/Bake, utilizador não-root obrigatório, Docker Compose Watch para desenvolvimento rápido e análise de CVEs + SBOM no build.',
    modernTrends: [
      'Imagens multi-architecture (`linux/amd64`, `linux/arm64`) com cache remoto em CI e Docker Scout / Trivy integrados.',
      'Execução em modo non-root (`USER 10001`), sistema de ficheiros `read_only: true` e remoção de Linux Capabilities (`cap_drop: ALL`).',
      'Geração automática de SBOM (Software Bill of Materials) e assinatura de imagens com Cosign/Sigstore.',
    ],
    commonPitfalls: [
      'Copiar `.env`, chaves SSH ou tokens para dentro de camadas do `Dockerfile` (ficam expostos no histórico da imagem).',
      'Usar tags mutáveis `:latest` em ambientes de staging/produção perdendo reprodutibilidade.',
    ],
  },
  kubernetes: {
    dayToDayContext:
      'Clusters Kubernetes atuais adotam Gateway API (substituindo Ingress legado), CNIs baseados em eBPF (Cilium) com NetworkPolicies zero-trust, GitOps Pull-Based (ArgoCD/Flux), autoscaling com KEDA/Karpenter e segurança via Pod Security Standards.',
    modernTrends: [
      'Migração progressiva de NGINX Ingress para Kubernetes Gateway API com roteamento avançado canary/header e TLS gerido.',
      'Adoção de Cilium eBPF para NetworkPolicies L3/L4/L7 e observabilidade de rede (Hubble) sem overhead de `iptables` gigante.',
      'Uso de External Secrets Operator + Workload Identity (IRSA/Azure Workload ID) eliminando Secrets estáticos em YAML.',
    ],
    commonPitfalls: [
      'Deixar Pods sem `resources.requests/limits` ou sem `ReadinessProbe`, causando OOMKills em cadeia ou tráfego enviado para Pods frios.',
      'Operar clusters sem `PodDisruptionBudget` (PDB) nem `TopologySpreadConstraints`, derrubando apps durante upgrades de nós.',
    ],
  },
  'devops-cicd': {
    dayToDayContext:
      'Equipas DevOps e Platform Engineering atuais eliminam credenciais cloud estáticas nos pipelines usando OIDC federation, gerem infraestrutura com OpenTofu/Terraform com drift detection, e aplicam Supply Chain Security (SAST, Trivy, SBOM, SLSA).',
    modernTrends: [
      'Autenticação sem segredos em CI/CD (GitHub Actions / GitLab CI OIDC -> AWS IAM / Azure Entra Federated Identity).',
      'Platform Engineering com Golden Paths reutilizáveis (reusable workflows, módulos Terraform testados e portais internos).',
      'Deployment progressivo (Canary / Blue-Green) com rollback automático baseado em métricas Prometheus/Datadog.',
    ],
    commonPitfalls: [
      'Guardar estado Terraform (`terraform.tfstate`) localmente ou sem locking/encriptação, corrompendo infraestrutura em equipa.',
      'Permitir merge e deploy automático sem validação de vulnerabilidades críticas, segredos acidentais nem aprovação entre pares.',
    ],
  },
  'desenvolvimento-software': {
    dayToDayContext:
      'O desenvolvimento backend moderno combina Arquitetura Hexagonal/Clean, Java 21+ (Virtual Threads, Records, Pattern Matching) ou TypeScript/Python tipado, testes de integração reais com Testcontainers, OpenAPI contract-first e resiliência distribuída (Idempotency Keys, Outbox, Circuit Breaker).',
    modernTrends: [
      'Testcontainers como padrão para testar SQL, Kafka e Redis reais no CI em vez de mocks frágeis em memória.',
      'Virtual Threads (Java 21+) e I/O assíncrono estruturado garantindo alta concorrência sem complexidade reativa extrema.',
      'Rate limiting, Idempotency-Key em APIs de escrita e observabilidade nativa com OpenTelemetry + Problem Details (RFC 9457).',
    ],
    commonPitfalls: [
      'Fazer chamadas HTTP síncronas sem timeouts nem Circuit Breaker, esgotando threads de toda a aplicação em cascata.',
      'Validar apenas no frontend ou expor entidades de base de dados diretamente nos DTOs da API REST.',
    ],
  },
  'backup-protecao-dados': {
    dayToDayContext:
      'Na proteção de dados atual, backup sem imutabilidade é considerado insuficiente: equipas implementam a regra 3-2-1-1-0 com Object Lock (Compliance mode), Linux Hardened Repositories, credenciais fora do domínio AD e testes automáticos regulares de restauro.',
    modernTrends: [
      'Imutabilidade WORM obrigatória tanto on-premises (XFS + fast clone + single-use creds) como em cloud (S3/Azure Immutable Blob).',
      'Automação de testes de recuperação (*SureBackup* / scripts de validação de hash e arranque de BD) com registo auditável.',
      'Proteção dedicada de workloads SaaS (Microsoft 365 Exchange/SharePoint/Entra ID) fora da retenção nativa do fornecedor.',
    ],
    commonPitfalls: [
      'Ligar o servidor de backup e a gestão de storage ao mesmo Active Directory de produção (compromisso único apaga tudo).',
      'Confiar em "Backup Job Succeeded" sem nunca ter testado um restauro completo até ao arranque da aplicação.',
    ],
  },
  'plataformas-backup-storage': {
    dayToDayContext:
      'A administração enterprise atual integra VMware/Proxmox/KVM com Veeam V12+, proteção Kubernetes application-centric (Kasten K10) e arrays NetApp ONTAP com SnapMirror, SnapLock e Autonomous Ransomware Protection (ARP) detetando entropia anómala no storage.',
    modernTrends: [
      'NetApp Autonomous Ransomware Protection (ARP) criando snapshots automáticos imediatos ao detetar encriptação suspeita em NAS/SAN.',
      'Backup application-consistent para Kubernetes (Kasten K10 + Kanister) capturando PVCs e manifestos em simultâneo.',
      'Separação estrita de redes SAN/Backup/Mgmt com autenticação MFA obrigatória nas consolas vCenter, Veeam e ONTAP.',
    ],
    commonPitfalls: [
      'Usar Network Mode (NBD) lento para centenas de VMs em vez de Direct SAN / HotAdd corretamente dimensionado.',
      'Permitir snapshots VMware abertos durante semanas em produção degradando performance de disco e bloqueando consolidação.',
    ],
  },
  'continuidade-negocio-dr': {
    dayToDayContext:
      'Planos modernos de BCDR evoluíram de desastres puramente físicos para cenários de ciber-recuperação (ransomware e ataque à identidade): incluem BIA atualizado, Tiering de RPO/RTO, recuperação isolada em Clean Room e dupla rotação de `krbtgt` no Active Directory.',
    modernTrends: [
      'Clean Room Recovery (ambiente isolado sem rede de produção) para analisar forensemente e limpar backups antes de restaurar.',
      'Testes regulares de DR automatizados (Orquestração + Runbooks vivos) e exercícios Tabletop multidisciplinares (TI, SecOps, Legal, Gestão).',
      'Plano específico de recuperação de identidade (Active Directory Forest Recovery + Entra ID Break-Glass) como Prioridade Zero.',
    ],
    commonPitfalls: [
      'Tratar replicação síncrona/assíncrona (SnapMirror/Zerto) como substituta de backup imutável (a replicação propaga dados encriptados em segundos).',
      'Manter o plano DR guardado apenas num SharePoint ou Wiki interno que fica inacessível durante o incidente.',
    ],
  },
  'ciberseguranca-sgsi-iso27001': {
    dayToDayContext:
      'Analistas e gestores de segurança atuais unem operação técnica diária (triagem SIEM/EDR, priorização de CVEs por CISA KEV + EPSS, gestão IAM/PAM) com governação contínua ISO/IEC 27001:2022, NIS2 e avaliação ágil de fornecedores (TPRM).',
    modernTrends: [
      'Vulnerability Management orientado a risco real (KEV + EPSS + exposição Internet) em vez de correr atrás de todos os CVSS altos.',
      'Recolha automatizada e contínua de evidências ISO 27001:2022 (Compliance-as-Code) reduzindo preparação manual de auditorias.',
      'Integração estreita entre SecOps, TPRM (SaaS/Cloud) e Security-by-Design antes da entrada em produção de novos projetos.',
    ],
    commonPitfalls: [
      'Acumular alertas SIEM sem tuning, levando a fadiga de alertas onde incidentes reais passam despercebidos.',
      'Tratar a ISO 27001 como exercício documental anual desconectado dos controlos técnicos reais em endpoints, cloud e IAM.',
    ],
  },
  'seguranca-microsoft-cloud-secops': {
    dayToDayContext:
      'Em ambientes empresariais híbridos, o trabalho diário centra-se em manter AD Tiering + LAPS/gMSA on-premises alinhados com Entra ID + PIM + Conditional Access na cloud, operar Microsoft Sentinel/KQL sobre Sysmon/Event IDs e endurecer redes e sistemas.',
    modernTrends: [
      'Substituição de acessos admin permanentes por Entra ID PIM Just-In-Time + Phishing-Resistant MFA (FIDO2/Passkeys).',
      'Correlação híbrida no Microsoft Sentinel com Data Collection Rules (DCR) otimizando custos de ingestão sem perder eventos críticos (4688, 4769, Sysmon 1).',
      'Aplicação automatizada de regras ASR (Attack Surface Reduction) e Windows LAPS gerido diretamente no Entra ID/AD.',
    ],
    commonPitfalls: [
      'Deixar interfaces de gestão de switches/firewalls ou contas Domain Admin (Tier 0) utilizáveis a partir de portáteis comuns de utilizadores.',
      'Ativar regras SIEM/Defender sem testar exclusões e sem automatizar contenção básica de tokens roubados (AiTM).',
    ],
  },
  'ecossistema-microsoft-defender-auditorias': {
    dayToDayContext:
      'Equipas especializadas na stack Microsoft operam diariamente a consola unificada Defender XDR (MDE/MDO/MDI/MDA), gerem conformidade de dispositivos no Intune (MDM/MAM) ligada ao Conditional Access, auditam tenants com Maester/Graph e conduzem auditorias ISO 27001 e TPRM.',
    modernTrends: [
      'Automatic Attack Disruption no Defender XDR isolando dispositivos e contas comprometidas em segundos fora de horas.',
      'Compliance-as-Code com frameworks como Maester / Microsoft Graph para validar continuamente dezenas de controlos Entra/M365/Intune.',
      'Validação contínua de eficácia defensiva (Purple Teaming / BAS) cruzando testes ofensivos com alertas reais no Sentinel e Defender.',
    ],
    commonPitfalls: [
      'Permitir consentimento livre de apps OAuth no Entra ID ou esquecer contas Guest B2B inativas com acesso a SharePoint/Teams.',
      'Ativar políticas Conditional Access sem exclusão rigorosa e monitorização das duas contas Break-Glass.',
    ],
  },
  'ai-ciberseguranca': {
    dayToDayContext:
      'Em 2025–2026, equipas de cibersegurança enfrentam duas frentes simultâneas: integrar copilotos RAG/UEBA no SOC mantendo revisão humana (*Human-in-the-Loop*) e proteger aplicações LLM/agênticas internas contra Prompt Injection, Shadow AI e requisitos do EU AI Act.',
    modernTrends: [
      'Arquiteturas de Private AI / Enterprise AI Gateways com Zero Data Retention (ZDR) e DLP para erradicar Shadow AI produtivo.',
      'Guardrails em camadas (deteção de Prompt Injection, ACLs no Vector DB, sandboxing de tool calls e filtragem PII na saída).',
      'AI Red Teaming contínuo (PyRIT / Garak) medindo Attack Success Rate (ASR) vs. False Refusal Rate antes de cada release.',
    ],
    commonPitfalls: [
      'Dar permissões amplas de escrita ou acesso direto a APIs internas a um agente LLM sem validação determinística nem aprovação humana.',
      'Fazer indexing de documentos confidenciais num Vector DB partilhado sem respeitar as ACLs do utilizador que pergunta.',
    ],
  },
  'detection-engineering': {
    dayToDayContext:
      'Equipas modernas de Detection Engineering tratam regras como software (Detection-as-Code em Git com Sigma/pySigma e testes em CI), gerem cobertura ponderada por qualidade real de telemetria no MITRE ATT&CK, operam múltiplos SIEMs (Sentinel, Google SecOps, Splunk ES, XSIAM, CrowdStrike Next-Gen SIEM) com Risk-Based Alerting (RBA) para eliminar fadiga de alertas e colaboram semanalmente com SOC, Threat Hunters, DFIR e Red Teams.',
    modernTrends: [
      'Detection-as-Code (DaC) obrigatório com validação automática de metadados MITRE, unit tests positivos/negativos e transpilação multi-SIEM.',
      'Adoção de modelos comuns de telemetria (OCSF / ASIM / UDM) e monitorização proativa de fontes silenciosas e atrasos de ingestão.',
      'Risk-Based Alerting (RBA) e correlação comportamental híbrida (AD Kerberos/DCSync + Entra ID AiTM/OAuth + DNS/JA4) reduzindo ruído em > 70%.',
    ],
    commonPitfalls: [
      'Criar exclusões amplas por conta ou host para calar falsos positivos, abrindo atalhos cegos triviais para atacantes.',
      'Pintar técnicas de verde no MITRE ATT&CK sem validar se a telemetria real chega a 100% dos ativos nem testar com Atomic Red Team.',
    ],
  },
  'ai-products-engineering-hub': {
    dayToDayContext:
      'Equipas de AI Engineering em Hubs internos combinam engenharia Full Stack end-to-end (SSE streaming, BFFs OIDC/OBO, pgvector hybrid search) com plataformas partilhadas (AI Router com fallback, frameworks de agentes determinísticos, Prompt Registry SemVer e Eval Regression Gates em CI), aplicando rigor de Engenharia de Software e AI-First Engineering (AGENTS.md, Golden Paths) para acelerar múltiplos produtos com segurança e observabilidade.',
    modernTrends: [
      'Eval-Driven Development & Eval Gates em CI/CD bloqueando regressões de Faithfulness, JSON Schema compliance ou custo antes de chegar a produção.',
      'AI Gateways / Routers corporativos com tiered routing (modelos rápidos vs. frontier), semantic caching, token budgets e OpenTelemetry GenAI traces.',
      'AI-First Engineering estruturado com especificações claras, `AGENTS.md` e templates Golden Path multiplicando produtividade sem acumular código duplicado.',
    ],
    commonPitfalls: [
      'Reimplementar clientes LLM, chunking e guardrails em cada novo produto em vez de evoluir frameworks reutilizáveis no Hub.',
      'Usar coding agents sem regras arquiteturais (`AGENTS.md`) nem testes determinísticos, gerando dívida técnica e regressões silenciosas.',
    ],
  },
  'automacao-n8n-soar-workflows': {
    dayToDayContext:
      'Equipas modernas de Engenharia, IT Ops e SecOps usam plataformas self-hosted como n8n em Queue Mode (ou Shuffle/Windmill/Power Automate) para eliminar trabalho repetitivo em onboarding (JML), triagem de pedidos/faturas e playbooks SOAR: normalizam alertas SIEM, enriquecem IoCs automaticamente com VirusTotal/AbuseIPDB/MISP e aplicam aprovações Human-in-the-Loop em 1 clique no Teams/Slack antes de contenções críticas.',
    modernTrends: [
      'Adoção crescente de n8n self-hosted como alternativa ágil e privada aos SOARs proprietários pesados e iPaaS SaaS cobrados por tarefa.',
      'AI Workflows com Structured Output (JSON Schema) e delimitadores anti-Indirect Prompt Injection para triagem de emails, tickets e resumos SOC.',
      'GitOps de automatismos (exportação contínua de workflows JSON, Error Workflows globais, idempotência e métricas Prometheus).',
    ],
    commonPitfalls: [
      'Expor webhooks sem validação HMAC-SHA256 ou deixar nós de HTTP Request abertos a SSRF contra redes internas e cloud metadata.',
      'Automatizar contenção (bloqueio IP / isolamento EDR) sem allowlist nem proteção explícita para contas Break-Glass e ativos Tier 0.',
    ],
  },
  'mlops-engenharia-ml-producao': {
    dayToDayContext:
      'Equipas modernas de MLOps operam pipelines reprodutíveis CI/CD/CT com MLflow (Tracking + Aliases `@champion`/`@challenger`), DVC/Iceberg para versionamento de dados, Feature Stores (Feast) eliminando Training-Serving Skew, serving eficiente em Triton/KServe/BentoML/vLLM com Shadow/Canary rollouts e monitorização contínua de Data/Concept Drift (PSI, KS, Evidently) garantindo segurança (Safetensors/ModelScan) e conformidade ISO 42001 / EU AI Act.',
    modernTrends: [
      'Substituição de formatos `.pkl` inseguros por ONNX e Safetensors auditados via ModelScan e acompanhados de AIBOM (CycloneDX).',
      'Convergência MLOps + LLMOps: a mesma plataforma gere modelos preditivos tabulares e pipelines RAG/LoRA com Eval Gates e OpenTelemetry.',
      'FinOps GPU ativo com Spot Instances para treino, quantização FP8/4-bit, Multi-LoRA serving e autoscale-to-zero em ambientes de não-produção.',
    ],
    commonPitfalls: [
      'Deixar lógica de transformação de features fora do artefacto do modelo/Feature Store, criando Training-Serving Skew silencioso em produção.',
      'Fazer Continuous Training automático sem validar primeiro se o drift veio de falha de ETL (null spikes / schema break) e sem Quality Gate Champion vs. Challenger.',
    ],
  },
  'agent-soc-inteligencia-artificial': {
    dayToDayContext:
      'SOCs modernos combinam Agentes de IA em arquitetura Supervisor + Especialistas (Phishing, Identidade, EDR, Intel) ligados via servidores MCP Read-Only a SIEMs (Sentinel, Splunk, Elastic) e EDRs, automatizando triagem Tier 1, investigação paralela e Text-to-KQL/SPL validado por Schema Grounding, enquanto preservam contenção crítica sob aprovação Human-in-the-Loop (HITL) e testes contínuos em Golden Datasets.',
    modernTrends: [
      'Adoção de Model Context Protocol (MCP) com servidores estritamente Read-Only, allowlists de queries e sanitização anti-Indirect Prompt Injection em logs.',
      'Text-to-KQL/SPL com validação AST, Schema Grounding e Query Budget Gate antes de executar pesquisas em SIEMs de produção.',
      'Avaliação contínua com Golden Incidents (FNR = 0% obrigatório, Precision@Verdict e custo/latência por alerta) para promoção Shadow -> Co-Pilot -> Autonomia Condicional.',
    ],
    commonPitfalls: [
      'Injetar campos brutos não sanitizados de User-Agent, emails ou processos directamente no prompt do agente, permitindo Log Poisoning e falsos encerramentos.',
      'Conceder permissões de escrita/contenção autónoma ao agente sem aprovação humana explícita nem proteção de contas Break-Glass e ativos Tier 0.',
    ],
  },
  'engenharia-publica-db-devops-seg-ai': {
    dayToDayContext:
      'Equipas técnicas na Administração Pública gerem hoje ambientes híbridos combinando SQL Server, MySQL e PostgreSQL com migrações sem downtime (Expand/Contract), Azure DevOps YAML + Docker não-root, virtualização Hyper-V e servidores Linux/Windows Server automatizados, tudo sob controlo rigoroso OWASP, RGPD, NIS2/QNRCS e governança do Regulamento Europeu de IA (AI Act).',
    modernTrends: [
      'Migrações versionadas (Flyway/Liquibase/EF Migrations) e tuning contínuo com Query Store, Performance Schema e pg_stat_statements.',
      'Pipelines Azure DevOps YAML com Quality Gates bloqueantes (SAST, SCA, scan de imagens Trivy e aprovações por Environment).',
      'Integração segura de APIs de IA através de gateways internos com mascaramento PII/RGPD, RAG citável e revisão humana obrigatória (Human-in-the-Loop).',
    ],
    commonPitfalls: [
      'Manter snapshots/checkpoints Hyper-V abertos semanas em produção achando que substituem backups testados e imutáveis.',
      'Enviar dados pessoais identificáveis (NIF, CC, IBAN, processos clínicos/académicos) em claro para APIs externas de IA ou deixar decisões administrativas sem revisão humana.',
    ],
  },
  'engenharia-publica-software-webservices': {
    dayToDayContext:
      'Projetos de desenvolvimento e integração combinam aplicações MVC modernas e legadas (Spring Boot, PHP/Laravel, ASP.NET Core, Django/Flask) com frontends acessíveis (WCAG 2.1 AA), contratos API-First (OpenAPI 3.1 / WSDL), testes automatizados de regressão no SoapUI e autenticação federada OAuth 2.0/OIDC com JWT.',
    modernTrends: [
      'Conceção API-First com OpenAPI 3.1, linting automático (Spectral) e mocks imediatos (WireMock) para desbloquear desenvolvimento paralelo.',
      'Interoperabilidade aberta com plataformas públicas e académicas (OOAPI, iAP, Autenticação.Gov) seguindo o princípio europeu Once-Only.',
      'Substituição de fluxos OAuth2 legados (Implicit/ROPC) por Authorization Code + PKCE (utilizadores) e Client Credentials + mTLS (M2M) com JWT de vida curta.',
    ],
    commonPitfalls: [
      'Aceitar XML/SOAP de terceiros sem desativar entidades externas (vulnerabilidade XXE) ou renderizar dados no browser com innerHTML (XSS).',
      'Validar JWT apenas descodificando Base64 sem verificar assinatura criptográfica via JWKS, emissor (iss), audiência (aud), expiração (exp) e scope.',
    ],
  },
};
