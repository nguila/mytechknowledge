import { ModuleProject } from '../../types/knowledge';

export const projects07_12: Record<string, ModuleProject[]> = {
  'business-intelligence': [
    {
      id: 'm07-proj-iniciante',
      level: 'Iniciante',
      title: 'Dashboard Executivo com Modelo Semântico Limpo, Medidas DAX e Row-Level Security',
      estimatedTime: '2–4 horas',
      problemStatement:
        'Criar um relatório comercial sem lógica duplicada em colunas calculadas, aplicando medidas temporais (YoY, MoM) e segurança ao nível da linha para cada diretor regional ver apenas a sua região.',
      architectureFlow: [
        'Importar Star Schema limpo definindo relacionamentos 1:N unidirecionais.',
        'Criar tabela dedicada `_Medidas` com métricas `Receita`, `Margem %` e `YoY %` em DAX.',
        'Configurar papel RLS (`[Regiao] = USERPRINCIPALNAME()`) e validar com *View as Role*.',
      ],
      techStack: ['Power BI Desktop (PBIP Git)', 'DAX', 'Row-Level Security'],
      deliverables: [
        'Projeto guardado em formato PBIP versionável em Git.',
        'Conjunto de 8 medidas DAX documentadas + regras RLS testadas.',
      ],
      starterBlueprint: {
        title: 'medidas_comerciais.dax — Padrão DAX Limpo com Variáveis',
        language: 'text',
        code: `Receita Ano Anterior =
CALCULATE(
  [Receita Liquida],
  SAMEPERIODLASTYEAR('dim_date'[full_date])
)

Crescimento YoY % =
VAR Atual = [Receita Liquida]
VAR Anterior = [Receita Ano Anterior]
RETURN DIVIDE(Atual - Anterior, Anterior)`,
        explanation:
          'Uso de variáveis `VAR` melhora legibilidade e evita recalcular expressões duas vezes.',
      },
      bonusChallenge:
        'Configurar *Incremental Refresh* por data para não recarregar anos históricos fechados a cada atualização.',
    },
    {
      id: 'm07-proj-intermedio',
      level: 'Intermédio',
      title: 'Stack Unificada Grafana: Métricas (Prometheus) + Logs (Loki) + Traces (Tempo)',
      estimatedTime: '6–8 horas',
      problemStatement:
        'Sair da investigação manual em ficheiros de log criando um painel único onde clicar num pico de latência p95 no Grafana abre exatamente os logs estruturados e o Trace ID distribuído daquele pedido lento.',
      architectureFlow: [
        'Subir Prometheus, Loki, Grafana Tempo e Grafana Alloy via Docker Compose.',
        'Instrumentar API simples com OpenTelemetry enviando métricas com Exemplars, logs JSON com `trace_id` e spans.',
        'Configurar Data Sources no Grafana ligando Traces <-> Logs automaticamente.',
      ],
      techStack: ['Grafana', 'Prometheus', 'Grafana Loki', 'Grafana Tempo', 'OpenTelemetry'],
      deliverables: [
        'Stack `docker-compose.yml` completa com provisionamento automático de dashboards.',
        'Dashboard RED (Rate, Errors, Duration p50/p95/p99) com correlação por `trace_id`.',
      ],
      starterBlueprint: {
        title: 'slo_alerts.promql — Regras PromQL para Latência p99 e Taxa de Erros 5xx',
        language: 'promql',
        code: `# Latencia p99 nos ultimos 5 minutos por servico
histogram_quantile(0.99, sum(rate(http_server_request_duration_seconds_bucket[5m])) by (le, service))

# Taxa de erros 5xx (> 1% dispara alerta)
sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m])) > 0.01`,
        explanation:
          'Métricas orientadas ao utilizador final baseadas em percentis reais (nunca médias simples que escondem caudas lentas).',
      },
      bonusChallenge:
        'Implementar alertas *Multi-Window Burn Rate* baseados num SLO de 99.9% mensal reduzindo falsos positivos noturnos.',
    },
    {
      id: 'm07-proj-avancado',
      level: 'Avançado',
      title: 'Portal de Observabilidade de Negócio & FinOps Multi-Equipa com Grafana Provisioned',
      estimatedTime: '10–14 horas',
      problemStatement:
        'Construir observabilidade as-code onde dashboards, alertas e painéis executivos de custo/SLA são versionados em Git e correlacionam falhas técnicas diretamente com impacto financeiro em tempo real.',
      architectureFlow: [
        'Recolher métricas técnicas (latência checkout) + métricas de negócio (carrinhos abandonados/min) via OpenTelemetry Collector.',
        'Versionar dashboards Grafana em JSON/Terraform e validar queries PromQL em CI com `promtool test rules`.',
        'Configurar roteamento inteligente de alertas (críticos P1 -> PagerDuty/Opsgenie, avisos -> canal Slack da equipa dona).',
      ],
      techStack: ['OpenTelemetry Collector', 'Grafana Provisioning / Terraform', 'Prometheus Alertmanager', 'promtool'],
      deliverables: [
        'Suite de testes unitários `promtool` garantindo que alertas disparam exatamente quando o SLO degrada.',
        'Repositório GitOps de dashboards e rotas Alertmanager por equipa.',
      ],
      starterBlueprint: {
        title: 'otel-collector.yaml — Pipeline Receção, Filtragem e Exportação OTel',
        language: 'yaml',
        code: `receivers:
  otlp:
    protocols: { grpc: { endpoint: 0.0.0.0:4317 }, http: { endpoint: 0.0.0.0:4318 } }
processors:
  batch: { timeout: 5s, send_batch_size: 1024 }
exporters:
  otlp/tempo: { endpoint: tempo:4317, tls: { insecure: true } }
service:
  pipelines:
    traces: { receivers: [otlp], processors: [batch], exporters: [otlp/tempo] }`,
        explanation:
          'Desacopla totalmente a instrumentação das aplicações do backend de observabilidade escolhido.',
      },
      bonusChallenge:
        'Adicionar processamento no OTel Collector para mascarar automaticamente dados PII (emails/cartões) antes de gravar logs ou traces.',
    },
  ],

  'linux-infraestrutura': [
    {
      id: 'm08-proj-iniciante',
      level: 'Iniciante',
      title: 'Serviço Aplicacional Gerido por systemd com Hardening de Unidade & Timer de Backup',
      estimatedTime: '2–3 horas',
      problemStatement:
        'Transformar um script manual executado em segundo plano num serviço de produção gerido pelo `systemd`, com reinício automático, limites de memória cgroups e agendamento de logs/backup via systemd Timer.',
      architectureFlow: [
        'Criar utilizador dedicado sem shell (`/usr/sbin/nologin`) para correr a aplicação.',
        'Escrever unit file `.service` endurecida (`ProtectSystem=strict`, `NoNewPrivileges=yes`, `MemoryMax=512M`).',
        'Criar `.timer` diário com `Persistent=true` substituindo `cron` tradicional.',
      ],
      techStack: ['Linux systemd', 'cgroups v2', 'journalctl', 'systemd-analyze'],
      deliverables: [
        'Unit files `.service` e `.timer` validados com `systemd-analyze security` (pontuação < 3.0 SAFE).',
        'Evidência de captura de logs em `journalctl -u` e teste de reinício automático após `kill -9`.',
      ],
      starterBlueprint: {
        title: 'app-worker.service — Unit File Endurecida (Least Privilege)',
        language: 'ini',
        code: `[Unit]
Description=Worker Processamento Interno
After=network-online.target

[Service]
User=appworker
Group=appworker
ExecStart=/opt/app/worker.py
Restart=on-failure
RestartSec=5s
NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=strict
MemoryMax=512M

[Install]
WantedBy=multi-user.target`,
        explanation:
          'Reduz drasticamente o impacto caso o processo da aplicação seja comprometido.',
      },
      bonusChallenge:
        'Configurar `journald` com limite `SystemMaxUse=2G` e alerta automático via `OnFailure=` caso o serviço falhe definitivamente.',
    },
    {
      id: 'm08-proj-intermedio',
      level: 'Intermédio',
      title: 'Provisionamento Idempotente Multi-Servidor com Ansible (SSH Hardening + nftables + Fail2ban)',
      estimatedTime: '5–7 horas',
      problemStatement:
        'Preparar servidores Linux recém-criados em minutos garantindo configuração idêntica, firewall `nftables` default-deny e acesso administrativo seguro sem nunca tocar manualmente via SSH após o bootstrap.',
      architectureFlow: [
        'Estruturar inventário Ansible (`staging` / `production`) e Playbook com Roles modulares (`base`, `ssh`, `firewall`).',
        'Aplicar políticas SSH (apenas chaves Ed25519, sem root/password), `nftables` e `unattended-upgrades`.',
        'Testar idempotência executando duas vezes (`changed=0` na segunda corrida) contra VMs/contentores Molecule.',
      ],
      techStack: ['Ansible', 'nftables', 'OpenSSH', 'Fail2ban', 'Molecule / Docker'],
      deliverables: [
        'Repositório Ansible com `roles/`, `ansible-lint` limpo e segredos encriptados com `ansible-vault`.',
        'Validação de zero alterações na segunda execução (*idempotency test*).',
      ],
      starterBlueprint: {
        title: 'nftables.conf — Firewall Host Moderna Default-Deny',
        language: 'text',
        code: `flush ruleset
table inet filter {
  chain input {
    type filter hook input priority 0; policy drop;
    iif "lo" accept
    ct state established,related accept
    tcp dport { 22, 443 } ct state new accept
    icmp type echo-request limit rate 5/second accept
  }
}`,
        explanation:
          'Substitui `iptables` legado com sintaxe limpa e suporte unificado IPv4/IPv6 (`inet`).',
      },
      bonusChallenge:
        'Integrar execução automática do `ansible-playbook --check --diff` via GitHub Actions para detetar *configuration drift* noturno.',
    },
    {
      id: 'm08-proj-avancado',
      level: 'Avançado',
      title: 'Laboratório de Troubleshooting Profundo Kernel/Rede/I/O & eBPF Observability',
      estimatedTime: '10–14 horas',
      problemStatement:
        'Diagnosticar sistematicamente gargalos reais de produção (exaustão de file descriptors, conexões em `TIME_WAIT`/`CLOSE_WAIT`, I/O wait elevado e OOM Kills) usando ferramentas nativas e eBPF sem adivinhar.',
      architectureFlow: [
        'Executar cenários controlados de stress (vazamento de sockets `CLOSE_WAIT`, saturação de disco, contenção de CPU).',
        'Aplicar o método USE (*Utilization, Saturation, Errors*) com `vmstat`, `iostat -xz`, `ss -tanpi` e `pidstat`.',
        'Inspecionar chamadas lentas em tempo real com `bpftrace` / `bcc-tools` (`execsnoop`, `tcplife`, `biolatency`).',
      ],
      techStack: ['Linux perf', 'eBPF / bpftrace', 'iproute2 (ss)', 'sysstat (iostat/pidstat)', 'strace'],
      deliverables: [
        'Playbook de diagnóstico estruturado ligando cada sintoma aos comandos exatos de confirmação.',
        'Relatórios reais de causa raiz para 4 incidentes simulados (Rede, Disco, Memória, CPU).',
      ],
      starterBlueprint: {
        title: 'linux_triage_use.sh — Snapshot Rápido de Diagnóstico Método USE',
        language: 'bash',
        code: `#!/usr/bin/env bash
echo "=== LOAD & OOM ===" && uptime && dmesg -T | grep -iE "oom|killed process" | tail -n 5
echo "=== SOCKETS ESTADOS ===" && ss -s
echo "=== DISCO & INODES ===" && df -hT && df -i
echo "=== TOP IO / MEM ===" && ps -eo pid,ppid,cmd,%mem,%cpu --sort=-%mem | head -n 10`,
        explanation:
          'Recolhe as pistas vitais em 2 segundos durante uma degradação antes de qualquer reinício.',
      },
      bonusChallenge:
        'Configurar `systemd-oomd` e testar proteção seletiva de serviços críticos (`ManagedOOMMemoryPressure=kill`) evitando congelamento total do kernel.',
    },
  ],

  docker: [
    {
      id: 'm09-proj-iniciante',
      level: 'Iniciante',
      title: 'Contentorização Multi-Stage Leve & Segura (Non-Root + Read-Only + Healthcheck)',
      estimatedTime: '2–3 horas',
      problemStatement:
        'Reduzir uma imagem Node.js/Python/Go de >1 GB correndo como `root` para menos de 100 MB em produção, endurecida contra escrita em runtime e com healthcheck real.',
      architectureFlow: [
        'Separar estágio `builder` (compilação/dependências) do estágio `runtime` (`alpine`/`distroless`).',
        'Criar utilizador não-root UID `10001` e adicionar `.dockerignore` bloqueando `.git` e `.env`.',
        'Validar tamanho final e vulnerabilidades com `trivy image` / `docker scout`.',
      ],
      techStack: ['Docker Engine', 'Multi-Stage Dockerfile', 'Trivy', 'Hadolint'],
      deliverables: [
        'Dockerfile validado pelo linter `hadolint` sem avisos críticos.',
        'Comparação antes vs. depois (tamanho da imagem e nº de CVEs).',
      ],
      starterBlueprint: {
        title: 'Dockerfile.hardened — Multi-Stage Non-Root Production Template',
        language: 'dockerfile',
        code: `FROM python:3.12-slim AS builder
WORKDIR /build
COPY requirements.txt .
RUN pip wheel --no-cache-dir --wheel-dir /wheels -r requirements.txt

FROM python:3.12-slim
RUN useradd -u 10001 -m appuser
WORKDIR /app
COPY --from=builder /wheels /wheels
RUN pip install --no-cache /wheels/* && rm -rf /wheels
COPY --chown=10001:10001 src/ ./src/
USER 10001
HEALTHCHECK --interval=30s --timeout=3s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health')"
CMD ["python", "-m", "src.main"]`,
        explanation:
          'Elimina compiladores e caches da imagem final e impede execução como `root`.',
      },
      bonusChallenge:
        'Migrar o runtime final para `gcr.io/distroless/python3-debian12` removendo até mesmo a shell `/bin/sh` da imagem.',
    },
    {
      id: 'm09-proj-intermedio',
      level: 'Intermédio',
      title: 'Ambiente Microsserviços Isolado com Docker Compose, Redes Segmentadas e Reverse Proxy TLS',
      estimatedTime: '5–7 horas',
      problemStatement:
        'Orquestrar localmente uma aplicação completa (Reverse Proxy Caddy/Traefik + Backend API + Worker + PostgreSQL + Redis) isolando a rede de dados para que a base de dados nunca fique exposta ao exterior.',
      architectureFlow: [
        'Definir duas redes: `frontend_net` (Proxy + API) e `backend_net` (`internal: true` para API + Worker + DB + Redis).',
        'Configurar `depends_on` com `condition: service_healthy` garantindo arranque ordenado.',
        'Aplicar `read_only: true`, `cap_drop: [ALL]` e Docker Compose Watch para desenvolvimento ágil.',
      ],
      techStack: ['Docker Compose v2', 'Traefik / Caddy', 'PostgreSQL', 'Redis'],
      deliverables: [
        '`compose.yaml` segmentado com volumes nomeados e políticas de segurança.',
        'Prova de que o contentor proxy não consegue alcançar diretamente a porta 5432 do PostgreSQL.',
      ],
      starterBlueprint: {
        title: 'compose.segmented.yaml — Segmentação de Redes e Hardening Runtime',
        language: 'yaml',
        code: `services:
  api:
    build: .
    networks: [frontend_net, backend_net]
    read_only: true
    cap_drop: ["ALL"]
    tmpfs: ["/tmp"]
    depends_on:
      db: { condition: service_healthy }
  db:
    image: postgres:17-alpine
    networks: [backend_net]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
networks:
  frontend_net: {}
  backend_net: { internal: true }`,
        explanation:
          '`internal: true` impede até acesso direto à Internet a partir da rede de base de dados.',
      },
      bonusChallenge:
        'Adicionar geração automática de SBOM (Syft) e verificação de assinatura Cosign no build multi-arquitetura (`docker buildx bake`).',
    },
    {
      id: 'm09-proj-avancado',
      level: 'Avançado',
      title: 'Pipeline Buildx Multi-Arch + Rootless Docker + Supply Chain Signing (SBOM/Cosign)',
      estimatedTime: '10–13 horas',
      problemStatement:
        'Construir uma cadeia de entrega de contentores resistente a ataques de supply chain: build reproduzível `amd64`/`arm64`, geração de atestação SBOM, bloqueio de CVEs críticas e assinatura criptográfica verificável antes do deploy.',
      architectureFlow: [
        'Configurar `docker buildx` com cache remoto e ficheiro `docker-bake.hcl` compilando múltiplos serviços em paralelo.',
        'Gerar SBOM SPDX com `syft` / `--sbom=true` e analisar com `trivy` falhando acima de CVSS crítico com fix.',
        'Assinar o digest imutável (`@sha256:...`) via Cosign keyless (OIDC) e verificar assinatura antes de correr.',
      ],
      techStack: ['Docker Buildx Bake', 'Rootless Docker', 'Syft / Trivy', 'Sigstore Cosign'],
      deliverables: [
        'Ficheiro `docker-bake.hcl` + pipeline CI completo assinando por digest SHA-256.',
        'Documento comparando isolamento Rootless vs. Docker Daemon root tradicional.',
      ],
      starterBlueprint: {
        title: 'docker-bake.hcl — Build Paralelo Multi-Plataforma com Provenance e SBOM',
        language: 'hcl',
        code: `group "default" { targets = ["api", "worker"] }

target "api" {
  context = "."
  dockerfile = "Dockerfile.api"
  platforms = ["linux/amd64", "linux/arm64"]
  attest = ["type=sbom", "type=provenance,mode=max"]
}`,
        explanation:
          'Padroniza builds multi-arquitetura (Apple Silicon + servidores cloud Graviton/x86) com rastreabilidade embutida.',
      },
      bonusChallenge:
        'Configurar registry OCI privado local (Harbor / Zot) exigindo verificação automática de vulnerabilidades antes do pull.',
    },
  ],

  kubernetes: [
    {
      id: 'm10-proj-iniciante',
      level: 'Iniciante',
      title: 'Deploy Resiliente em Cluster Local (Kind/k3d) com Probes, HPA e Config/Secrets',
      estimatedTime: '3–4 horas',
      problemStatement:
        'Subir uma aplicação stateless em Kubernetes local com zero downtime durante rollouts, limites de CPU/RAM definidos e autoscaling horizontal automático sob carga HTTP.',
      architectureFlow: [
        'Criar cluster Kind/k3d multi-nó local.',
        'Aplicar Deployment com `readinessProbe`, `livenessProbe`, `resources` e `RollingUpdate (maxUnavailable: 0)`.',
        'Configurar HorizontalPodAutoscaler (HPA) e gerar carga com `hey`/`k6` observando novos Pods a escalar.',
      ],
      techStack: ['Kubernetes (Kind/k3d)', 'kubectl', 'HPA + metrics-server', 'k6 / hey'],
      deliverables: [
        'Manifestos YAML organizados com Kustomize (`base/` + `overlays/dev/`).',
        'Teste comprovando 0 erros HTTP durante `kubectl rollout restart`.',
      ],
      starterBlueprint: {
        title: 'deployment-resilient.yaml — Rollout Zero-Downtime e Probes',
        language: 'yaml',
        code: `apiVersion: apps/v1
kind: Deployment
metadata: { name: api-orders }
spec:
  replicas: 2
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }
  template:
    spec:
      containers:
        - name: api
          image: ghcr.io/org/api:1.2.0
          resources:
            requests: { cpu: "100m", memory: "128Mi" }
            limits: { memory: "256Mi" }
          readinessProbe:
            httpGet: { path: /ready, port: 8080 }`,
        explanation:
          'Garante que nenhum Pod antigo é terminado antes de o novo estar pronto a receber tráfego.',
      },
      bonusChallenge:
        'Adicionar `PodDisruptionBudget` (`minAvailable: 1`) e testar `kubectl drain` num worker node.',
    },
    {
      id: 'm10-proj-intermedio',
      level: 'Intermédio',
      title: 'Zero-Trust Networking com NetworkPolicies Default-Deny, Gateway API e GitOps ArgoCD',
      estimatedTime: '6–8 horas',
      problemStatement:
        'Eliminar acesso lateral livre entre namespaces no cluster, substituir Ingress antigo por Kubernetes Gateway API e automatizar entregas via ArgoCD Pull-Based GitOps.',
      architectureFlow: [
        'Instalar Cilium (ou Calico) + ArgoCD no cluster Kubernetes.',
        'Aplicar `NetworkPolicy` default-deny-all no namespace `prod`, abrindo apenas Gateway -> API -> Postgres na porta 5432.',
        'Configurar `HTTPRoute` na Gateway API fazendo split de tráfego 90% v1 / 10% v2 (Canary) sincronizado pelo ArgoCD.',
      ],
      techStack: ['Kubernetes Gateway API', 'Cilium / NetworkPolicy', 'ArgoCD', 'Helm / Kustomize'],
      deliverables: [
        'Políticas NetworkPolicy testadas positivamente (API -> DB OK) e negativamente (Pod estranho -> DB bloqueado).',
        'Manifesto `Application` ArgoCD reconciliando alterações Git automaticamente.',
      ],
      starterBlueprint: {
        title: 'netpol-zero-trust.yaml — Default Deny + Allow Apenas da API para DB',
        language: 'yaml',
        code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-api-to-postgres, namespace: prod }
spec:
  podSelector: { matchLabels: { app: postgres } }
  policyTypes: [Ingress]
  ingress:
    - from: [{ podSelector: { matchLabels: { app: api-orders } } }]
      ports: [{ protocol: TCP, port: 5432 }]`,
        explanation:
          'Bloqueia qualquer outro Pod comprometido no namespace de contactar diretamente a base de dados.',
      },
      bonusChallenge:
        'Ativar Pod Security Standards (`pod-security.kubernetes.io/enforce: restricted`) no namespace `prod`.',
    },
    {
      id: 'm10-proj-avancado',
      level: 'Avançado',
      title: 'Plataforma Kubernetes Multi-Tenant com KEDA, External Secrets, Cilium Hubble & Velero',
      estimatedTime: '14–18 horas',
      problemStatement:
        'Operar um cluster pronto para produção completa: segredos sincronizados de cofre externo sem Secrets em Git, autoscaling orientado a filas Kafka via KEDA, observabilidade eBPF Hubble e backups Velero testados.',
      architectureFlow: [
        'Integrar External Secrets Operator lendo segredos de HashiCorp Vault / Azure Key Vault para os namespaces.',
        'Configurar `ScaledObject` KEDA escalando workers de 0 a 20 consoante o lag de tópico Kafka/RabbitMQ.',
        'Agendar backups Velero + testar restauro completo de um namespace StatefulSet após simulação de apagamento acidental.',
      ],
      techStack: ['Cilium + Hubble', 'External Secrets Operator', 'KEDA', 'Velero / Kasten', 'ArgoCD'],
      deliverables: [
        'Arquitetura GitOps completa sem nenhuma password em claro no repositório.',
        'Mapa de fluxos Hubble comprovando tráfego encriptado/autorizado e restauro Velero cronometrado.',
      ],
      starterBlueprint: {
        title: 'keda-kafka-scaler.yaml — Autoscaling Baseado em Lag de Fila',
        language: 'yaml',
        code: `apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata: { name: orders-worker-scaler }
spec:
  scaleTargetRef: { name: orders-worker }
  minReplicaCount: 1
  maxReplicaCount: 15
  triggers:
    - type: kafka
      metadata:
        bootstrapServers: kafka:9092
        consumerGroup: orders-processors
        topic: orders.events
        lagThreshold: "100"`,
        explanation:
          'Escala baseada diretamente na fila real de trabalho em vez de esperar que o CPU sature.',
      },
      bonusChallenge:
        'Implementar Kyverno Policy-as-Code rejeitando automaticamente no admission controller qualquer Pod sem `runAsNonRoot: true` ou com tag `:latest`.',
    },
  ],

  'devops-cicd': [
    {
      id: 'm11-proj-iniciante',
      level: 'Iniciante',
      title: 'Pipeline CI Completo (Lint + Testes + Scan de Segredos + Build Imutável)',
      estimatedTime: '2–3 horas',
      problemStatement:
        'Automatizar controlos de qualidade e segurança em cada Pull Request para impedir que código quebrado, vulnerabilidades críticas ou chaves API acidentais cheguem à branch `main`.',
      architectureFlow: [
        'Configurar workflow GitHub Actions disparado em `pull_request` e `push` na `main`.',
        'Correr em paralelo: linter/typecheck, testes unitários com cobertura, `gitleaks` (segredos) e `trivy fs`.',
        'Construir e publicar artefacto apenas na `main` após todos os checks verdes.',
      ],
      techStack: ['GitHub Actions', 'Gitleaks', 'Trivy', 'Docker'],
      deliverables: [
        'Ficheiro `.github/workflows/ci.yml` funcional com caching de dependências.',
        'Branch protection rule exigindo checks obrigatórios antes de merge.',
      ],
      starterBlueprint: {
        title: '.github/workflows/ci.yml — Pipeline CI Seguro Base',
        language: 'yaml',
        code: `name: CI Quality & Security Gate
on: [pull_request]
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - name: Detetar segredos no historico Git
        uses: gitleaks/gitleaks-action@v2
      - name: Scan vulnerabilidades repositorio
        uses: aquasecurity/trivy-action@0.28.0
        with: { scan-type: 'fs', severity: 'HIGH,CRITICAL', exit-code: '1' }`,
        explanation:
          'Bloqueia fugas de tokens e dependências críticas antes mesmo da revisão humana do PR.',
      },
      bonusChallenge:
        'Adicionar Dependabot/Renovate automático agrupando atualizações menores semanais.',
    },
    {
      id: 'm11-proj-intermedio',
      level: 'Intermédio',
      title: 'Infraestrutura como Código Modular com OpenTofu/Terraform, State Remoto e OIDC',
      estimatedTime: '6–8 horas',
      problemStatement:
        'Provisionar redes VPC, bases geridas e registries cloud com módulos reutilizáveis, state remoto bloqueado contra concorrência e autenticação OIDC sem credenciais estáticas.',
      architectureFlow: [
        'Separar código em `modules/network` e `environments/{dev,prod}` evitando duplicação.',
        'Configurar backend remoto (S3 + locking nativo/DynamoDB ou Azure Blob) e verificação `tflint` / `checkov`.',
        'Executar `plan` automático em PRs (comentando o diff no PR) e `apply` controlado com aprovação humana em produção.',
      ],
      techStack: ['OpenTofu / Terraform', 'GitHub Actions OIDC', 'Checkov / tfsec', 'Cloud IAM'],
      deliverables: [
        'Módulos parametrizados com validação de variáveis e outputs limpos.',
        'Workflow OIDC usando `id-token: write` sem `AWS_SECRET_ACCESS_KEY` ou client secrets.',
      ],
      starterBlueprint: {
        title: 'oidc_deploy.yml — Autenticação Cloud Sem Segredos Permanentes',
        language: 'yaml',
        code: `permissions:
  id-token: write
  contents: read
jobs:
  terraform:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/github-oidc-deployer
          aws-region: eu-west-1
      - run: tofu init && tofu plan -no-color`,
        explanation:
          'Tokens JWT de vida curta substituem chaves IAM estáticas que costumam vazar ou caducar.',
      },
      bonusChallenge:
        'Agendar job diário de *Drift Detection* (`tofu plan -detailed-exitcode`) abrindo alerta se alguém alterar recursos manualmente na consola cloud.',
    },
    {
      id: 'm11-proj-avancado',
      level: 'Avançado',
      title: 'Platform Engineering: Golden Path CI/CD, Canary Rollout (Argo Rollouts) & Auto-Rollback',
      estimatedTime: '12–16 horas',
      problemStatement:
        'Oferecer às equipas de produto um pipeline reutilizável padronizado que constrói, assina, promove via GitOps e realiza entrega progressiva Canary com rollback automático se os erros 5xx subirem.',
      architectureFlow: [
        'Criar Reusable Workflow (`workflow_call`) unificando build, SBOM, scan, assinatura e atualização do manifesto GitOps.',
        'Configurar `Rollout` do Argo Rollouts enviando 10% -> 30% -> 100% de tráfego com intervalos de análise.',
        'Ligar `AnalysisTemplate` ao Prometheus: se a taxa de erros passar 1%, aborta e volta a 100% na versão estável em segundos.',
      ],
      techStack: ['Reusable GitHub Workflows', 'ArgoCD + Argo Rollouts', 'Prometheus', 'Cosign'],
      deliverables: [
        'Golden Path reutilizável adotável com <20 linhas por qualquer novo microserviço.',
        'Simulação real de release defeituoso revertido automaticamente sem intervenção humana.',
      ],
      starterBlueprint: {
        title: 'argo-canary-rollout.yaml — Promoção Canary com Análise Métrica',
        language: 'yaml',
        code: `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata: { name: checkout-api }
spec:
  strategy:
    canary:
      steps:
        - setWeight: 10
        - pause: { duration: 2m }
        - analysis:
            templates: [{ templateName: success-rate-check }]
        - setWeight: 50
        - pause: { duration: 5m }`,
        explanation:
          'Reduz o raio de impacto de bugs em produção a uma fração controlada de utilizadores.',
      },
      bonusChallenge:
        'Calcular e publicar automaticamente as 4 métricas DORA (Deployment Frequency, Lead Time, Change Failure Rate, MTTR) a partir dos eventos do pipeline.',
    },
  ],

  'desenvolvimento-software': [
    {
      id: 'm12-proj-iniciante',
      level: 'Iniciante',
      title: 'API REST Tipada com Validação Forte, Problem Details (RFC 9457) e Paginação Cursor',
      estimatedTime: '3–4 horas',
      problemStatement:
        'Construir uma API de gestão de encomendas com separação limpa entre DTOs de entrada/saída e modelo de domínio, erros padronizados e paginação estável por cursor em vez de `OFFSET` lento.',
      architectureFlow: [
        'Definir contrato OpenAPI 3.1 antes do código (*Contract-First*).',
        'Validar payloads na fronteira HTTP devolvendo respostas estruturadas `application/problem+json`.',
        'Implementar paginação keyset/cursor (`WHERE id > last_id LIMIT 20`) e testes de integração HTTP.',
      ],
      techStack: ['Java 21 / Spring Boot 3 ou FastAPI/TypeScript', 'OpenAPI 3.1', 'PostgreSQL'],
      deliverables: [
        'Especificação `openapi.yaml` validada e documentada em Swagger UI.',
        'Suite de testes cobrindo validação de erros 400/404/422 e paginação.',
      ],
      starterBlueprint: {
        title: 'problem_details.json — Resposta de Erro Padronizada RFC 9457',
        language: 'json',
        code: `{
  "type": "https://api.empresa.pt/errors/insufficient-stock",
  "title": "Stock insuficiente para concluir reserva",
  "status": 422,
  "detail": "SKU-902 tem apenas 2 unidades disponíveis.",
  "instance": "/v1/orders/ord_8812"
}`,
        explanation:
          'Evita formatos de erro ad-hoc diferentes em cada endpoint e não expõe stack traces internos.',
      },
      bonusChallenge:
        'Implementar cabeçalho `Idempotency-Key` no `POST /v1/orders` garantindo que retries de rede nunca criam duas encomendas.',
    },
    {
      id: 'm12-proj-intermedio',
      level: 'Intermédio',
      title: 'Arquitetura Hexagonal Testada com Testcontainers Reais & Resilience4j',
      estimatedTime: '6–9 horas',
      problemStatement:
        'Desacoplar completamente regras de negócio de frameworks/bases de dados e provar em CI que integrações externas resilientes suportam falhas de latência sem derrubar a aplicação.',
      architectureFlow: [
        'Isolar o pacote `domain` (zero imports de Spring/ORM/HTTP) comunicando via interfaces `Port`.',
        'Configurar testes de integração com Testcontainers (PostgreSQL + WireMock simulando timeouts externos).',
        'Aplicar Timeouts estritos + Circuit Breaker + Retry com Exponential Backoff + Jitter nas chamadas externas.',
      ],
      techStack: ['Arquitetura Hexagonal', 'Testcontainers', 'Resilience4j / Polly', 'JUnit 5 / Pytest'],
      deliverables: [
        'Testes de arquitetura (ex.: ArchUnit) garantindo que `domain` nunca importa `infrastructure`.',
        'Testes simulando latência externa de 5s provando abertura do Circuit Breaker e fallback gracioso.',
      ],
      starterBlueprint: {
        title: 'resilience_config.yaml — Timeouts, Retry com Jitter e Circuit Breaker',
        language: 'yaml',
        code: `resilience4j:
  circuitbreaker:
    instances:
      paymentsGateway:
        slidingWindowSize: 20
        failureRateThreshold: 50
        waitDurationInOpenState: 15s
  retry:
    instances:
      paymentsGateway:
        maxAttempts: 3
        waitDuration: 300ms
        enableExponentialBackoff: true`,
        explanation:
          'Impede efeito cascata (*cascading failure*) quando um serviço parceiro fica lento ou indisponível.',
      },
      bonusChallenge:
        'Ativar Virtual Threads (Java 21 `spring.threads.virtual.enabled=true`) e comparar throughput sob carga I/O concorrente.',
    },
    {
      id: 'm12-proj-avancado',
      level: 'Avançado',
      title: 'Sistema Distribuído Sagas + Idempotency Store + Observabilidade OpenTelemetry OAuth2 PKCE',
      estimatedTime: '14–18 horas',
      problemStatement:
        'Orquestrar transações distribuídas entre Serviços de Pedidos, Pagamentos e Inventário com compensação automática em falha, segurança OAuth2/OIDC com scopes granulares e rastreio completo de traces.',
      architectureFlow: [
        'Implementar Saga Orquestrada ou Coreografada via Kafka Outbox com ações compensatórias (estorno se reserva falhar).',
        'Proteger APIs com JWT validado via JWKS (OAuth2 Resource Server) e autenticação frontend via Authorization Code + PKCE.',
        'Instrumentar propagação W3C `traceparent` entre pedidos HTTP e mensagens Kafka.',
      ],
      techStack: ['Java 21 / Go / TypeScript', 'Kafka Outbox', 'OAuth2 OIDC PKCE (Keycloak)', 'OpenTelemetry'],
      deliverables: [
        'Fluxo completo de sucesso e falha compensada verificado por testes E2E.',
        'Rastreio único no Grafana Tempo mostrando HTTP -> Serviço A -> Kafka -> Serviço B no mesmo Trace ID.',
      ],
      starterBlueprint: {
        title: 'saga_compensating_flow.txt — Máquina de Estados de Saga com Compensação',
        language: 'text',
        code: `[OrderCreated] -> ReserveInventory -> [InventoryReserved] -> CapturePayment
                                   \\-> [InventoryFailed] -> CancelOrder (Compensacao)
CapturePayment -> [PaymentFailed] -> ReleaseInventory -> CancelOrder (Rollback Logico)`,
        explanation:
          'Substitui transações distribuídas 2PC bloqueantes por consistência eventual auditável e resiliente.',
      },
      bonusChallenge:
        'Implementar Rate Limiting distribuído por `tenant_id` em Redis usando algoritmo Token Bucket e cabeçalhos `X-RateLimit-Remaining`.',
    },
  ],
};
