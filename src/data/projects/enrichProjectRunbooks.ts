import { CodeExample, CodeLanguage, ModuleProject, ProjectImplementationStep } from '../../types/knowledge';

interface ModuleRunbookProfile {
  envFolder: string;
  starterPrerequisites: string[];
  fullStackPrerequisites: string[];
  bootstrapCmd: string;
  bootstrapExplanation: string;
  bootstrapExpected: string;
  uiOrTargetLabel: string;
  verificationTip: string;
}

const MODULE_RUNBOOK_PROFILES: Record<string, ModuleRunbookProfile> = {
  'arquiteturas-dados': {
    envFolder: '~/labs/mod01-lakehouse',
    starterPrerequisites: [
      'Python 3.11+ ou DuckDB CLI instalado localmente (`duckdb --version`)',
      'Terminal Bash/WSL2 ou PowerShell para executar consultas e scripts de partição',
    ],
    fullStackPrerequisites: [
      'Stack Lakehouse do separador "Instalar, Configurar e Testar" ativo (`docker-compose.yaml` + `trino-catalog/iceberg.properties`)',
      'MinIO (`http://localhost:9001`), Iceberg REST (`8181`) e Trino (`http://localhost:8080`) em estado `Up`',
      'DuckDB CLI e/ou PyIceberg instalados localmente para inspeção de snapshots Parquet/Iceberg',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod01-lakehouse/trino-catalog && cd ~/labs/mod01-lakehouse
# Para projetos Intermédio/Avançado, arrancar o stack completo:
docker compose -f docker-compose.yaml up -d
docker exec -i trino trino --execute "SHOW CATALOGS;"`,
    bootstrapExplanation:
      'Prepara a diretoria do laboratório Lakehouse, inicia MinIO + Iceberg REST + Trino e confirma o registo do catálogo.',
    bootstrapExpected:
      'Diretoria pronta; nos laboratórios distribuídos o Trino devolve os catálogos `iceberg` e `system`.',
    uiOrTargetLabel: 'Trino UI (http://localhost:8080) e MinIO Console (http://localhost:9001)',
    verificationTip: 'Confirme partições Parquet/Iceberg criadas e consulte `$snapshots` para provar atomicidade ACID.',
  },
  'engenharia-dados': {
    envFolder: '~/labs/mod02-engenharia-dados',
    starterPrerequisites: [
      'Python 3.11+ instalado (`python3 --version`) com `venv` disponível',
      'Dependências leves: `pip install duckdb pydantic` para execução local imediata',
    ],
    fullStackPrerequisites: [
      'Ambiente `.venv-elt` com `dbt-duckdb`, `duckdb` e `ruff` (ver `setup-elt-tools.sh` no separador de Instalação)',
      'PostgreSQL Destino + Adminer a correr via `docker-compose.yaml` (`http://localhost:8082`)',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod02-engenharia-dados && cd ~/labs/mod02-engenharia-dados
python3 -m venv .venv-elt && source .venv-elt/bin/activate
pip install --quiet duckdb pydantic dbt-duckdb
duckdb --version`,
    bootstrapExplanation:
      'Cria o ambiente Python isolado `.venv-elt` com DuckDB, Pydantic e dbt para pipelines ELT determinísticos.',
    bootstrapExpected: 'Ambiente `.venv-elt` ativado e `duckdb --version` a responder sem erros.',
    uiOrTargetLabel: 'Adminer (http://localhost:8082) ou ficheiro analítico local `dev.duckdb`',
    verificationTip: 'Valide idempotência executando o pipeline duas vezes seguidas e garantindo ausência de duplicados (`dbt test`).',
  },
  'apache-kafka': {
    envFolder: '~/labs/mod03-kafka',
    starterPrerequisites: [
      'Python 3.11+ ou terminal Linux/macOS para simulação de partições, offsets e DLQ',
      'Opcional: `docker` + `kcat` caso pretenda apontar para um broker real',
    ],
    fullStackPrerequisites: [
      'Broker Apache Kafka KRaft + Kafka UI ativos via `docker-compose.yaml` (`http://localhost:8085`)',
      'CLI `kcat` ou `kafka-topics.sh` + `confluent-kafka` instalado em `.venv-kafka`',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod03-kafka && cd ~/labs/mod03-kafka
docker compose -f docker-compose.yaml up -d
docker exec kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list`,
    bootstrapExplanation:
      'Sobe o broker Kafka em modo KRaft (sem ZooKeeper) e valida conectividade na porta `9092`.',
    bootstrapExpected: 'Broker KRaft saudável na porta `9092` e Kafka UI acessível em `http://localhost:8085`.',
    uiOrTargetLabel: 'Kafka UI em http://localhost:8085 (Tópicos, Partições e Consumer Lag)',
    verificationTip: 'Inspecione o Consumer Group Lag e confirme encaminhamento de mensagens inválidas para o tópico DLQ.',
  },
  'apache-spark': {
    envFolder: '~/labs/mod04-spark',
    starterPrerequisites: [
      'Python 3.11+ e Java 17 (OpenJDK) caso execute PySpark em `local[*]`',
      'Para exemplos iniciais em SQL/Python puro, basta Python 3.11+ ou DuckDB',
    ],
    fullStackPrerequisites: [
      'Cluster Spark Master/Worker ativo via `docker-compose.yaml` (`http://localhost:8086`)',
      'Configuração `spark-defaults.conf` com Adaptive Query Execution (`spark.sql.adaptive.enabled=true`)',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod04-spark && cd ~/labs/mod04-spark
docker compose -f docker-compose.yaml up -d
python3 -m venv .venv-spark && source .venv-spark/bin/activate && pip install --quiet pyspark`,
    bootstrapExplanation:
      'Inicia o cluster Spark Master/Worker e cria `.venv-spark` com `pyspark` para submissão de jobs.',
    bootstrapExpected: 'Spark Master UI acessível em `http://localhost:8086` com Worker registado.',
    uiOrTargetLabel: 'Spark Master UI (http://localhost:8086) & Spark History / DAG Stage Metrics',
    verificationTip: 'Confirme no plano físico (`df.explain()`) que não existem broadcasts inesperados nem `skew` severo.',
  },
  'bases-dados-relacionais': {
    envFolder: '~/labs/mod05-rdbms',
    starterPrerequisites: [
      'Python 3.11+ (com módulo nativo `sqlite3`) ou `psql` / `mysql` client',
      'Terminal local para analisar planos `EXPLAIN` e locks transacionais',
    ],
    fullStackPrerequisites: [
      'PostgreSQL 17 ou MySQL 8.4 em execução via `docker-compose.yaml` (`localhost:5432`)',
      'Cliente `psql` ou `docker exec -it pg-lab psql -U postgres` com extensão `pg_stat_statements` ativa',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod05-rdbms && cd ~/labs/mod05-rdbms
docker compose -f docker-compose.yaml up -d
docker exec pg-lab pg_isready -U postgres`,
    bootstrapExplanation:
      'Inicializa a instância relacional PostgreSQL/MySQL com configurações de tuning e verifica prontidão para conexões SQL.',
    bootstrapExpected: 'Servidor relacional a aceitar ligações (`accepting connections` na porta `5432`).',
    uiOrTargetLabel: 'Sessão `psql` / Adminer ou base SQLite local verificada via `EXPLAIN ANALYZE`',
    verificationTip: 'Compare o plano `EXPLAIN (ANALYZE, BUFFERS)` antes e depois de criar o índice composto.',
  },
  'data-warehousing': {
    envFolder: '~/labs/mod06-dw',
    starterPrerequisites: [
      'DuckDB CLI ou Python 3.11+ (`pip install duckdb`) para modelação dimensional Star Schema local',
      'Terminal para validação de chaves substitutas e SCD Type 2',
    ],
    fullStackPrerequisites: [
      'ClickHouse Server ativo via `docker-compose.yaml` (HTTP `8123`, nativo `9000`)',
      'Scripts SQL `schema-star-clickhouse.sql` e `benchmark-clickhouse.sql` descarregados do separador Instalação',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod06-dw && cd ~/labs/mod06-dw
docker compose -f docker-compose.yaml up -d
curl -s "http://localhost:8123/?query=SELECT+version()"`,
    bootstrapExplanation:
      'Sobe o motor colunar ClickHouse e verifica a resposta HTTP da interface analítica na porta `8123`.',
    bootstrapExpected: 'Versão ClickHouse devolvida (ex.: `24.x` / `25.x`) pronta a ingerir tabelas `MergeTree`.',
    uiOrTargetLabel: 'ClickHouse Play UI (http://localhost:8123/play) ou `duckdb` local',
    verificationTip: 'Verifique granularidade da tabela de factos e taxa de compressão colunar em `system.parts`.',
  },
  'business-intelligence': {
    envFolder: '~/labs/mod07-bi-obs',
    starterPrerequisites: [
      'Python 3.11+ ou DuckDB/SQL para cálculos de KPIs e métricas semânticas',
      'Navegador web para inspeção de dashboards ou exportação CSV/JSON',
    ],
    fullStackPrerequisites: [
      'Prometheus (`http://localhost:9090`) + Grafana (`http://localhost:3000`) ativos via `docker-compose.yaml`',
      'Ficheiros `prometheus.yml` e `grafana-datasources.yaml` montados na pasta do laboratório',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod07-bi-obs && cd ~/labs/mod07-bi-obs
docker compose -f docker-compose.yaml up -d
curl -s http://localhost:9090/-/healthy && curl -s http://localhost:3000/api/health`,
    bootstrapExplanation:
      'Inicia a stack de observabilidade e BI operacional (Prometheus + Grafana) com datasource provisionado.',
    bootstrapExpected: 'Prometheus responde `Prometheus Server is Healthy.` e Grafana devolve `"database": "ok"`.',
    uiOrTargetLabel: 'Grafana UI (http://localhost:3000) & Prometheus UI (http://localhost:9090)',
    verificationTip: 'Valide expressões PromQL com `rate()`/`histogram_quantile()` ou consistência dos KPIs semânticos.',
  },
  'linux-infraestrutura': {
    envFolder: '~/labs/mod08-linux',
    starterPrerequisites: [
      'Terminal Linux (Ubuntu/Debian), WSL2 ou contentor `ubuntu:24.04` com Bash 5+',
      'Utilitários standard: `awk`, `ss`, `ps`, `df`, `journalctl`',
    ],
    fullStackPrerequisites: [
      'Ambiente sandbox `docker-compose.yaml` com `sysstat`, `iproute2`, `iotop` (`install-linux-kit.sh`)',
      'Acesso `sudo` num host/VM de teste para validar `systemd`, `sysctl`, `ufw` e `nftables`',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod08-linux && cd ~/labs/mod08-linux
uname -a && ss -tulpn | head -n 10
# Opcional: subir sandbox Linux isolado
docker compose -f docker-compose.yaml up -d`,
    bootstrapExplanation:
      'Inspeciona o kernel/portas do sistema Linux ou arranca o contentor sandbox para testes seguros sem afetar o anfitrião.',
    bootstrapExpected: 'Informações do kernel, sockets ativos e shell pronta para scripts de diagnóstico e hardening.',
    uiOrTargetLabel: 'Terminal Linux / Sandbox `linux-lab` com relatórios USE (`vmstat`, `iostat`, `ss`)',
    verificationTip: 'Execute o script com `set -euo pipefail` e confirme saída determinística sem alterar ficheiros de sistema não autorizados.',
  },
  docker: {
    envFolder: '~/labs/mod09-docker',
    starterPrerequisites: [
      'Docker Engine 24+ e Docker Compose v2 ativos (`docker compose version`)',
      'Opcional: `trivy` instalado para verificação local de CVEs em imagens',
    ],
    fullStackPrerequisites: [
      'Docker Daemon hardened (`/etc/docker/daemon.json` com rotação de logs e `icc: false`)',
      'Scanner `trivy` instalado (`install-trivy.sh`) e manifesto `docker-compose.yaml` da instalação',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod09-docker && cd ~/labs/mod09-docker
docker version --format '{{.Server.Version}}' && docker compose version
which trivy || echo "Instale Trivy via install-trivy.sh para scan de CVEs"`,
    bootstrapExplanation:
      'Confirma que o daemon Docker, Compose v2 e scanner de supply-chain estão operacionais antes de construir imagens.',
    bootstrapExpected: 'Versão Docker Engine e Docker Compose v2 devolvidas sem erro de permissão no socket.',
    uiOrTargetLabel: 'CLI `docker ps`, `docker inspect` e relatório `trivy image --severity HIGH,CRITICAL`',
    verificationTip: 'Verifique com `docker inspect` que o contentor corre como utilizador não-root (`User != ""` e `ReadonlyRootfs: true` quando aplicável).',
  },
  kubernetes: {
    envFolder: '~/labs/mod10-k8s',
    starterPrerequisites: [
      '`kubectl` instalado (`kubectl version --client`) para validar manifestos YAML (`--dry-run=client`)',
      'Docker Engine ativo para subir cluster local descartável Kind ou K3s',
    ],
    fullStackPrerequisites: [
      'Cluster local 3 nós Kind (`kind-cluster-3nodes.yaml`) ou K3s ativo e contexto `kubectl` apontado para o lab',
      'Namespace com Pod Security Standard `restricted` validado (`verify-k8s-pss.sh`)',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod10-k8s && cd ~/labs/mod10-k8s
kubectl version --client
kubectl cluster-info || kind create cluster --name lab-k8s --config kind-cluster-3nodes.yaml`,
    bootstrapExplanation:
      'Verifica o CLI `kubectl` e garante um cluster Kubernetes local ativo (Kind) pronto para aplicar manifestos.',
    bootstrapExpected: 'Cluster `kind-lab-k8s` em estado `Ready` com nós control-plane e workers listados.',
    uiOrTargetLabel: '`kubectl get all -A` e eventos de admissão/scheduling (`kubectl get events`)',
    verificationTip: 'Valide `ReadinessProbe`, `resources.limits`, `NetworkPolicy` e rejeição de Pods privilegiados.',
  },
  'devops-cicd': {
    envFolder: '~/labs/mod11-cicd',
    starterPrerequisites: [
      'Git instalado (`git --version`), Python 3.11+ / Bash e editor YAML/HCL',
      'Para laboratórios IaC: `tofu` (OpenTofu) ou `terraform` CLI',
    ],
    fullStackPrerequisites: [
      'Gitea Git Server local ativo (`http://localhost:3005`) via `docker-compose.yaml`',
      'OpenTofu/Terraform + `pre-commit` + script `verify-iac-pipeline.sh` configurados',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod11-cicd && cd ~/labs/mod11-cicd
git init -q && (tofu version || terraform version || echo "Instale opentofu/terraform conforme separador Instalar")`,
    bootstrapExplanation:
      'Inicializa um repositório Git limpo para pipelines CI/CD e valida a presença do motor IaC (OpenTofu/Terraform).',
    bootstrapExpected: 'Repositório Git inicializado e versão do binário IaC confirmada.',
    uiOrTargetLabel: 'Gitea Web UI (http://localhost:3005) ou logs locais de pipeline `fmt + validate + plan`',
    verificationTip: 'Confirme exit code `0` em `fmt -check`, `validate` e ausência de drift inesperado no `plan`.',
  },
  'desenvolvimento-software': {
    envFolder: '~/labs/mod12-engenharia-sw',
    starterPrerequisites: [
      'Python 3.11+ (`uv` recomendado via `setup-uv-python.sh`)',
      'Ferramentas de qualidade: `ruff`, `mypy`, `pytest`',
    ],
    fullStackPrerequisites: [
      'Redis 7 + PostgreSQL 17 ativos via `docker-compose.yaml` (`6379` e `5432`)',
      'Ambiente virtual `.venv` gerido por `uv` com Quality Gate (`verify-quality-gate.sh`)',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod12-engenharia-sw && cd ~/labs/mod12-engenharia-sw
python3 -m venv .venv && source .venv/bin/activate
pip install --quiet fastapi uvicorn pydantic pytest httpx ruff mypy`,
    bootstrapExplanation:
      'Prepara o ambiente virtual Python com FastAPI, Pydantic, Pytest, Ruff e Mypy para desenvolvimento orientado a contratos.',
    bootstrapExpected: '`.venv` ativo com `ruff`, `mypy` e `pytest` funcionais.',
    uiOrTargetLabel: 'FastAPI Swagger Docs (`http://127.0.0.1:8000/docs`) e suite `pytest -v`',
    verificationTip: 'Execute o Quality Gate completo (`ruff check . && mypy . && pytest -v`) antes de considerar concluído.',
  },
  'backup-protecao-dados': {
    envFolder: '~/labs/mod13-backup',
    starterPrerequisites: [
      'Linux/WSL2 ou macOS com Bash + `python3` / `sha256sum` para validar imutabilidade e checksums',
      'Opcional: `restic` instalado para testar snapshots encriptados locais',
    ],
    fullStackPrerequisites: [
      '`restic` + `xfsprogs` instalados (`install-restic.sh`) e alvo S3 MinIO ativo via `docker-compose.yaml` (`http://localhost:9001`)',
      'Repositório encriptado inicializado com chave AES-256 fora do caminho dos dados de origem',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod13-backup/{origem,repo,restore} && cd ~/labs/mod13-backup
command -v restic || echo "Instale restic via install-restic.sh"
echo "registo-critico-$(date +%s)" > origem/amostra.txt`,
    bootstrapExplanation:
      'Prepara pastas isoladas (`origem`, `repo`, `restore`) e um ficheiro de amostra para validar ciclos Backup -> Check -> Restore.',
    bootstrapExpected: 'Estrutura `/origem`, `/repo`, `/restore` pronta sem risco de sobrescrever dados reais.',
    uiOrTargetLabel: 'MinIO Console (http://localhost:9001) e output de `restic check --read-data`',
    verificationTip: 'Nunca dê um backup por concluído sem restaurar para `/restore` e comparar o hash `sha256sum` com a origem.',
  },
  'plataformas-backup-storage': {
    envFolder: '~/labs/mod14-storage-backup',
    starterPrerequisites: [
      'Python 3.11+ / Bash para cálculo de janelas RPO, deduplicação e simulação de sizing',
      'Opcional: `fio` ou `kubectl` para benchmarks reais de disco/CSI',
    ],
    fullStackPrerequisites: [
      'MinIO Target S3 ativo via `docker-compose.yaml` (`http://localhost:9001`) e `fio` + `iperf3` instalados',
      'Cluster Kubernetes com StorageClass CSI e `VolumeSnapshotClass` para testes Kasten K10',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod14-storage-backup && cd ~/labs/mod14-storage-backup
docker compose -f docker-compose.yaml up -d
which fio || echo "Instale fio via install-storage-bench.sh"`,
    bootstrapExplanation:
      'Levanta o alvo S3 local e verifica as ferramentas de benchmark I/O antes de simular políticas de retenção e throughput.',
    bootstrapExpected: 'Target S3 acessível na porta `9000/9001` e diretoria do laboratório criada.',
    uiOrTargetLabel: 'MinIO S3 Console (http://localhost:9001) e métricas `BW` / `IOPS` do `fio`',
    verificationTip: 'Confirme se a taxa de transferência medida satisfaz o orçamento de janela noturna para o RPO definido.',
  },
  'continuidade-negocio-dr': {
    envFolder: '~/labs/mod15-bcdr',
    starterPrerequisites: [
      'Bash / `curl` / Python 3.11+ para testar healthchecks automáticos e cálculo de RTO/RPO',
      'Opcional: `ansible-core` para runbooks declarativos `--check`',
    ],
    fullStackPrerequisites: [
      'Simulador Multi-Zona Docker Compose ativo (`site-primario:8091` e `site-dr-standby:8092`)',
      'Ambiente `.venv-dr` com `ansible-core` e `dr-readiness-playbook.yml` validado',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod15-bcdr && cd ~/labs/mod15-bcdr
docker compose -f docker-compose.yaml up -d
curl -s http://localhost:8091 && echo "" && curl -s http://localhost:8092`,
    bootstrapExplanation:
      'Arranca os dois endpoints independentes (Site A Primário e Site B DR Standby) para ensaiar failover controlado.',
    bootstrapExpected: '`SITE-A-PRIMARIO-ATIVO` (8091) e `SITE-B-DR-FAILOVER-OK` (8092) respondem com HTTP 200.',
    uiOrTargetLabel: 'Endpoints Primário (`8091`) vs DR (`8092`) e cronómetro de RTO no terminal',
    verificationTip: 'Simule a queda do Site A (`docker compose stop site-primario`) e meça o tempo exato até o DR assumir o tráfego.',
  },
  'ciberseguranca-sgsi-iso27001': {
    envFolder: '~/labs/mod16-sgsi-iso27001',
    starterPrerequisites: [
      'Python 3.11+ ou terminal Linux/Bash para avaliar matriz de riscos e controlos Anexo A',
      'Ambiente isolado apenas em hosts/contentores próprios autorizados',
    ],
    fullStackPrerequisites: [
      'Sandbox `sec-audit-box` + `sample-web` ativos via `docker-compose.yaml` (`http://localhost:8095`)',
      '`lynis` e `trivy` instalados para gerar evidência objetiva de conformidade ISO/IEC 27001:2022',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod16-sgsi-iso27001/evidencias && cd ~/labs/mod16-sgsi-iso27001
docker compose -f docker-compose.yaml up -d
which lynis || echo "Instale lynis no Linux/sandbox para recolha de hardening_index"`,
    bootstrapExplanation:
      'Cria a pasta de evidências de auditoria SGSI e inicia a sandbox isolada para inspeções não-intrusivas.',
    bootstrapExpected: 'Contentores de auditoria ativos e pasta `evidencias/` pronta a receber relatórios datados.',
    uiOrTargetLabel: 'Pasta `./evidencias/` e relatório `/var/log/lynis-report.dat`',
    verificationTip: 'Associe cada evidência gerada a um Controlo do Anexo A (ex.: `A.8.8`, `A.8.9`) e guarde timestamp + hash.',
  },
  'seguranca-microsoft-cloud-secops': {
    envFolder: '~/labs/mod17-cloud-secops',
    starterPrerequisites: [
      'PowerShell 7 (`pwsh`) ou Python 3.11+ para análise de eventos de processo e correlação KQL',
      'Apenas executar em VMs ou estações de laboratório autorizadas',
    ],
    fullStackPrerequisites: [
      'Sysmon + Event ID 4688 (`CommandLine`) ativos em Windows (`setup-sysmon-audit.ps1`) ou `auditd` no Linux',
      'Coletor OpenTelemetry + sandbox `secops-audit-lab` ativos via `docker-compose.yaml`',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod17-cloud-secops && cd ~/labs/mod17-cloud-secops
docker compose -f docker-compose.yaml up -d
docker ps --filter name=secops-audit-lab`,
    bootstrapExplanation:
      'Sobe a sandbox de auditoria `secops-audit-lab` e o coletor OpenTelemetry para testar telemetria sem tocar em produção.',
    bootstrapExpected: 'Contentor `secops-audit-lab` e coletor OTel (`4317/4318`) operacionais.',
    uiOrTargetLabel: 'Event Viewer (`Security` / `Sysmon`) ou OpenTelemetry Collector logs',
    verificationTip: 'Confirme que linhas de comando completas (`CommandLine`) e hashes SHA-256 aparecem nos eventos capturados.',
  },
  'ecossistema-microsoft-defender-auditorias': {
    envFolder: '~/labs/mod18-defender-auditorias',
    starterPrerequisites: [
      'PowerShell 7 (`pwsh`) ou Bash + `curl` / `openssl` para verificações passivas HTTP/TLS',
      'Executar testes apenas contra o sandbox local ou domínios com autorização formal escrita',
    ],
    fullStackPrerequisites: [
      'Módulos `Microsoft.Graph` e `Maester` instalados com permissões estritamente Read-Only (`*.Read.All`)',
      'Alvo Web + Mailhog Sandbox ativos via `docker-compose.yaml` (`http://localhost:8098` e `8025`)',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod18-defender-auditorias && cd ~/labs/mod18-defender-auditorias
docker compose -f docker-compose.yaml up -d
curl -sI http://localhost:8098 | head -n 5`,
    bootstrapExplanation:
      'Levanta o alvo web local (`8098`) e servidor SMTP sandbox Mailhog (`8025`) para ensaios seguros de auditoria.',
    bootstrapExpected: 'Nginx sandbox responde `HTTP/1.1 200 OK` e Mailhog Web UI fica disponível na porta `8025`.',
    uiOrTargetLabel: 'Relatório HTML Maester (`./maester-lab/test-results/`) & Mailhog UI (`http://localhost:8025`)',
    verificationTip: 'Valide que todas as verificações usam apenas privilégios de leitura (`Read-Only`) e que os achados geram evidência reproduzível.',
  },
  'detection-engineering': {
    envFolder: '~/labs/mod19-detection-eng',
    starterPrerequisites: [
      'Python 3.11+ para validação de regras YAML, telemetria JSON e lógica de correlação MITRE ATT&CK',
      'Opcional: `sigma-cli` para transpilação multi-SIEM (`kusto`, `splunk`, `lucene`)',
    ],
    fullStackPrerequisites: [
      'Ambiente `.venv-sigma` com `sigma-cli` + plugins `kusto`/`splunk`/`lucene` (`setup-sigma-cli.sh`)',
      'OpenSearch + Dashboards ativos via `docker-compose.yaml` (`http://localhost:5601`)',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod19-detection-eng/{rules,tests} && cd ~/labs/mod19-detection-eng
python3 -m venv .venv-sigma && source .venv-sigma/bin/activate
pip install --quiet pyyaml pytest sigma-cli || true
sigma --version 2>/dev/null || python3 -c "import yaml; print('PyYAML pronto para validar regras')"`,
    bootstrapExplanation:
      'Estrutura o repositório Detection-as-Code (`rules/`, `tests/`) e prepara PyYAML/Sigma CLI para validar regras e falsos positivos.',
    bootstrapExpected: 'Pasta DaC criada e parser YAML/`sigma-cli` operacional.',
    uiOrTargetLabel: 'OpenSearch Dashboards (http://localhost:5601) & output `sigma check` / `sigma convert`',
    verificationTip: 'Inclua sempre pelo menos 1 caso positivo (True Positive) e 1 caso benigno (True Negative) para provar ausência de ruído.',
  },
  'ai-products-engineering-hub': {
    envFolder: '~/labs/mod20-ai-hub',
    starterPrerequisites: [
      'Python 3.11+ (`fastapi`, `pydantic`, `pytest`, `ruff`) para contratos estruturados e evals locais',
      'Nenhuma API key hardcoded: utilize variáveis `.env` ou modo stub/echo nos testes automatizados',
    ],
    fullStackPrerequisites: [
      'Ambiente `.venv-aihub` (`setup-ai-hub.sh`) + Node.js 20+ para executar `npx promptfoo@latest eval`',
      'LiteLLM Gateway (`4000`) + Redis Cache (`6379`) ativos via `docker-compose.yaml`',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod20-ai-hub && cd ~/labs/mod20-ai-hub
python3 -m venv .venv-aihub && source .venv-aihub/bin/activate
pip install --quiet fastapi pydantic pytest ruff opentelemetry-api
ruff --version && pytest --version`,
    bootstrapExplanation:
      'Cria o ambiente padronizado do AI Engineering Hub com Pydantic v2, FastAPI, OpenTelemetry, Ruff e Pytest.',
    bootstrapExpected: '`.venv-aihub` ativado com `ruff` e `pytest` a responder.',
    uiOrTargetLabel: 'LiteLLM Proxy (http://localhost:4000) / FastAPI `/docs` / Relatório `promptfoo eval`',
    verificationTip: 'Garanta que nenhum prompt ou resposta quebra o schema Pydantic e que os limites de tokens/budget disparam erro controlado.',
  },
  'mlops-engenharia-ml-producao': {
    envFolder: '~/labs/mod22-mlops',
    starterPrerequisites: [
      'Python 3.11+ com `scikit-learn` e `mlflow` (funciona localmente mesmo em ficheiro `./mlruns` sem servidor)',
      'Dados de treino sintéticos ou padrão (`load_iris`, `make_classification`) para reprodutibilidade 100%',
    ],
    fullStackPrerequisites: [
      'MLflow Tracking Server + PostgreSQL ativos (`http://127.0.0.1:5000`) via `docker-compose.yaml`',
      'Ambiente `.venv-mlops` (`setup-mlops.sh`) com `mlflow`, `scikit-learn`, `dvc` e `modelscan`',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod22-mlops && cd ~/labs/mod22-mlops
python3 -m venv .venv-mlops && source .venv-mlops/bin/activate
pip install --quiet mlflow scikit-learn pydantic
python3 -c "import mlflow, sklearn; print('MLflow', mlflow.__version__, 'Sklearn', sklearn.__version__)"`,
    bootstrapExplanation:
      'Prepara `.venv-mlops` com MLflow e Scikit-Learn para registar runs reprodutíveis e pipelines anti-skew.',
    bootstrapExpected: 'Versões do MLflow e Scikit-Learn impressas sem erros de importação.',
    uiOrTargetLabel: 'MLflow Tracking & Model Registry UI (http://127.0.0.1:5000)',
    verificationTip: 'Confirme que o pré-processamento (`StandardScaler`) e o modelo são guardados no mesmo `Pipeline` e promovidos via alias `@champion`.',
  },
  'agent-soc-inteligencia-artificial': {
    envFolder: '~/labs/mod23-agent-soc',
    starterPrerequisites: [
      'Python 3.11+ com `pydantic` para simular guardrails, anti-log-poisoning e contratos estritos',
      'Executar sempre com dados sintéticos ou anonimizados, nunca logs confidenciais em APIs externas',
    ],
    fullStackPrerequisites: [
      'Ollama local (`11434`) + Qdrant (`6333`) ativos via `docker-compose.yaml` e política `aisoc_policy.yaml`',
      'Ambiente `.venv-aisoc` (`setup-agent-soc.sh`) com `mcp`, `pydantic` e `httpx` em modo `shadow_read_only`',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod23-agent-soc && cd ~/labs/mod23-agent-soc
python3 -m venv .venv-aisoc && source .venv-aisoc/bin/activate
pip install --quiet pydantic httpx
python3 -c "import pydantic; print('Pydantic Agent SOC Gate:', pydantic.__version__)"`,
    bootstrapExplanation:
      'Inicializa `.venv-aisoc` com validação estrita de contratos JSON (`pydantic`) e cliente HTTP para Ollama/MCP.',
    bootstrapExpected: 'Ambiente `.venv-aisoc` pronto para validar guardrails e contratos de investigação.',
    uiOrTargetLabel: 'Logs auditáveis do Agente + Qdrant UI (http://localhost:6333/dashboard)',
    verificationTip: 'Teste tentativas de injeção em campos de log (`User-Agent` malicioso) e ações Tier 0 para comprovar bloqueio antes da execução.',
  },
  'ai-ciberseguranca': {
    envFolder: '~/labs/modai-ai-cyber',
    starterPrerequisites: [
      'Python 3.11+ para testar scanners DLP/PII, deteção explicável e gates de avaliação adversarial',
      'Sandbox isolado; nunca teste prompts adversariais em sistemas externos sem autorização escrita',
    ],
    fullStackPrerequisites: [
      'Ollama local (`11434`) + Open WebUI (`3008`) ativos via `docker-compose.yaml`',
      'Venv `~/sec-ai-venv` (`setup-ai-redteam.sh`) com `llm-guard` e `garak`',
    ],
    bootstrapCmd: `mkdir -p ~/labs/modai-ai-cyber && cd ~/labs/modai-ai-cyber
python3 -m venv .venv-aisec && source .venv-aisec/bin/activate
pip install --quiet pydantic requests
python3 -c "print('Sandbox AI & Ciberseguranca pronto')"`,
    bootstrapExplanation:
      'Configura a sandbox Python isolada para executar guardrails de entrada/saída, filtros PII e validações Red Team.',
    bootstrapExpected: 'Ambiente `.venv-aisec` ativo e pronto a executar o gateway ou scripts de auditoria.',
    uiOrTargetLabel: 'Open WebUI (`http://localhost:3008`) & relatórios JSONL de avaliação Red Team',
    verificationTip: 'Valide sempre tanto payloads benignos (para medir falsos positivos) como payloads adversariais (para comprovar bloqueio).',
  },
  'engenharia-publica-db-devops-seg-ai': {
    envFolder: '~/labs/mod24-public-eng',
    starterPrerequisites: [
      'Python 3.11+ para sanitização RGPD e testes do gateway de IA',
      'Cliente SQL (`psql` / `mysql` / `sqlcmd`) ou Docker para testar queries e índices',
    ],
    fullStackPrerequisites: [
      'Docker Compose do separador "Instalar, Configurar e Testar" ativo (`m24-postgres:5434`, `m24-mysql:3308` e opcional `--profile mssql`)',
      'Artefactos `azure-pipelines.yml`, `rgpd_controls_baseline.yaml` e `verify-mod24-lab.sh` descarregados',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod24-public-eng && cd ~/labs/mod24-public-eng
docker compose -f docker-compose.yaml up -d
bash verify-mod24-lab.sh`,
    bootstrapExplanation:
      'Inicia os motores relacionais PostgreSQL 17 e MySQL 8.4 em rede isolada e valida a baseline RGPD/DevOps.',
    bootstrapExpected:
      'Contentores m24-postgres e m24-mysql em estado `(healthy)` e `verify-mod24-lab.sh` concluído com exit code `0`.',
    uiOrTargetLabel: 'PostgreSQL (`127.0.0.1:5434`), MySQL (`127.0.0.1:3308`) e output `EXPLAIN ANALYZE`',
    verificationTip: 'Confirme sempre ausência de dados pessoais em claro (NIF/email/IBAN) e valide o plano de execução antes e depois da otimização.',
  },
  'engenharia-publica-software-webservices': {
    envFolder: '~/labs/mod25-software-ws',
    starterPrerequisites: [
      'Python 3.11+ e navegador moderno (para testes de XML/SOAP, claims JWT e HTML5/CSS3/ES6+)',
      'Opcional: Java 17+, PHP 8.2+, .NET 8 ou Node.js 20+ conforme a stack backend escolhida',
    ],
    fullStackPrerequisites: [
      'Docker Compose do separador "Instalar, Configurar e Testar" ativo (`m25-swagger-ui:8090` e `m25-wiremock:8092`)',
      'Contrato `openapi.yaml`, envelope `pedido_soap_exemplo.xml` e SoapUI Open Source para testes funcionais',
    ],
    bootstrapCmd: `mkdir -p ~/labs/mod25-software-ws && cd ~/labs/mod25-software-ws
docker compose -f docker-compose.yaml up -d
bash verify-mod25-lab.sh`,
    bootstrapExplanation:
      'Sobe o Swagger UI servindo `openapi.yaml` e o servidor Mock WireMock para validar integrações REST/OOAPI e SOAP/XML.',
    bootstrapExpected:
      'Swagger UI acessível em `http://127.0.0.1:8090`, WireMock na porta `8092` e XML SOAP validado sem erros.',
    uiOrTargetLabel: 'Swagger UI (`http://127.0.0.1:8090`), WireMock (`8092`) e suites SoapUI',
    verificationTip: 'Valide sempre códigos HTTP semânticos (`200/201/401/403/404/422`), claims JWT (`iss`, `aud`, `exp`, `scope`) e proteção contra XSS/XXE.',
  },
};

function extractFilenameFromBlueprintTitle(title: string, language: CodeLanguage): string {
  const beforeDash = title.split('—')[0]?.split('(')[0]?.trim() ?? '';
  const match = beforeDash.match(/[a-zA-Z0-9_./-]+\.[a-zA-Z0-9]+/);
  if (match) {
    return match[0].replace(/^\.\//, '');
  }
  const extByLang: Record<CodeLanguage, string> = {
    python: 'main.py',
    bash: 'run_lab.sh',
    powershell: 'run_lab.ps1',
    sql: 'query.sql',
    yaml: 'config.yaml',
    json: 'config.json',
    hcl: 'main.tf',
    dockerfile: 'Dockerfile',
    properties: 'config.properties',
    promql: 'alerts.promql',
    ini: 'config.ini',
    java: 'Main.java',
    text: 'notes.txt',
  };
  return extByLang[language] ?? 'blueprint.txt';
}

function buildStep3ExecutionExample(
  filename: string,
  language: CodeLanguage,
  profile: ModuleRunbookProfile,
  moduleId: string
): CodeExample {
  const safePath = filename.includes('/') ? `mkdir -p "$(dirname "${filename}")" && ` : '';
  switch (language) {
    case 'python':
      return {
        title: `Executar ${filename} e Validar Output Estruturado`,
        language: 'bash',
        code: `cd ${profile.envFolder}
${safePath}python3 ${filename}`,
        explanation:
          'Executa o script Python do projeto no ambiente virtual preparado e imprime os resultados de validação no terminal.',
      };
    case 'bash':
      return {
        title: `Dar Permissão e Executar ${filename}`,
        language: 'bash',
        code: `cd ${profile.envFolder}
chmod +x ${filename}
bash ${filename}`,
        explanation:
          'Aplica permissão de execução e corre o script Bash de forma controlada dentro da pasta do laboratório.',
      };
    case 'powershell':
      return {
        title: `Executar Script PowerShell ${filename}`,
        language: 'powershell',
        code: `Set-Location ${profile.envFolder}
pwsh -NoProfile -ExecutionPolicy Bypass -File ./${filename}`,
        explanation:
          'Executa o script em PowerShell 7 com escopo seguro apenas para o processo atual.',
      };
    case 'sql': {
      const runnerHint =
        moduleId === 'arquiteturas-dados'
          ? `docker exec -i trino trino < ${filename} || duckdb -c ".read ${filename}"`
          : moduleId === 'data-warehousing'
          ? `curl -sS --data-binary @${filename} "http://localhost:8123/?multiquery=1" || duckdb -c ".read ${filename}"`
          : moduleId === 'bases-dados-relacionais'
          ? `docker exec -i pg-lab psql -U postgres -v ON_ERROR_STOP=1 < ${filename} || sqlite3 lab.db < ${filename}`
          : `duckdb -c ".read ${filename}"`;
      return {
        title: `Executar Script SQL ${filename} Contra o Motor do Lab`,
        language: 'bash',
        code: `cd ${profile.envFolder}
${runnerHint}`,
        explanation:
          'Submete as queries/DDLs SQL diretamente contra o motor do módulo (com alternativa local DuckDB/SQLite quando aplicável).',
      };
    }
    case 'yaml': {
      let cmd = `python3 -c "import yaml, pathlib; yaml.safe_load_all(pathlib.Path('${filename}').read_text()); print('YAML valido: ${filename}')"`;
      if (filename.includes('compose')) {
        cmd = `docker compose -f ${filename} config --quiet && docker compose -f ${filename} up -d && docker compose -f ${filename} ps`;
      } else if (moduleId === 'kubernetes') {
        cmd = `kubectl apply --dry-run=client -f ${filename} && kubectl apply -f ${filename}`;
      } else if (moduleId === 'detection-engineering') {
        cmd = `sigma check ${filename} || python3 -c "import yaml; yaml.safe_load(open('${filename}')); print('Regra YAML valida')"`;
      }
      return {
        title: `Validar e Aplicar Manifesto ${filename}`,
        language: 'bash',
        code: `cd ${profile.envFolder}
${cmd}`,
        explanation:
          'Valida a sintaxe/schema do ficheiro YAML antes de o aplicar no motor alvo do módulo.',
      };
    }
    case 'hcl':
      return {
        title: `Validar e Planear Infraestrutura Declarativa (${filename})`,
        language: 'bash',
        code: `cd ${profile.envFolder}
BIN=$(command -v tofu || command -v terraform)
$BIN fmt -check && $BIN init -backend=false && $BIN validate`,
        explanation:
          'Executa o ciclo padrão de formatação, inicialização sem estado remoto e validação estática HCL.',
      };
    case 'dockerfile':
      return {
        title: `Construir e Inspecionar Imagem Hardened (${filename})`,
        language: 'bash',
        code: `cd ${profile.envFolder}
docker build -f ${filename} -t lab-app:local .
docker image inspect lab-app:local --format '{{.Config.User}} | Size={{.Size}}'`,
        explanation:
          'Compila a imagem multi-stage a partir do Dockerfile e confirma o utilizador de execução e tamanho final.',
      };
    case 'json':
      return {
        title: `Validar JSON e Submeter Configuração (${filename})`,
        language: 'bash',
        code: `cd ${profile.envFolder}
python3 -m json.tool ${filename} > /dev/null && echo "JSON sintaticamente valido: ${filename}"`,
        explanation:
          'Confirma que o ficheiro JSON não contém erros de vírgulas ou aspas antes de ser importado na plataforma alvo.',
      };
    default:
      return {
        title: `Validar e Aplicar Artefacto ${filename}`,
        language: 'bash',
        code: `cd ${profile.envFolder}
ls -lh ${filename} && head -n 20 ${filename}`,
        explanation:
          'Confirma a criação do ficheiro na pasta do laboratório e valida o conteúdo antes de avançar para os testes finais.',
      };
  }
}

function buildGeneratedRunbook(moduleId: string, project: ModuleProject): ProjectImplementationStep[] {
  const profile = MODULE_RUNBOOK_PROFILES[moduleId] ?? MODULE_RUNBOOK_PROFILES['engenharia-dados'];
  const filename = extractFilenameFromBlueprintTitle(project.starterBlueprint.title, project.starterBlueprint.language);
  const isStarter = project.level === 'Primeiros Passos' || project.level === 'Iniciante';
  const flowSteps = project.architectureFlow;
  const firstFlow = flowSteps[0] ?? 'Preparar dados/inputs iniciais do cenário';
  const middleFlow = flowSteps.slice(1).join(' -> ') || 'Processar regras de negócio e persistir/emitir saída estruturada';

  const step1: ProjectImplementationStep = {
    stepNumber: '01',
    phase: 'Preparação do Ambiente',
    title: isStarter
      ? `Criar workspace isolado e validar dependências base (${project.level})`
      : 'Subir stack do laboratório e validar serviços/ferramentas',
    instructions: [
      `Crie e entre na pasta dedicada do projeto (${profile.envFolder}).`,
      isStarter
        ? `Garanta apenas os binários base necessários para "${project.techStack.slice(0, 2).join(' + ')}" sem obrigar infraestruturas pesadas.`
        : 'Caso ainda não tenha o laboratório de base ativo, descarregue os ficheiros do separador "Instalar, Configurar e Testar" deste módulo e levante os contentores/serviços.',
      'Execute o bloco de preparação abaixo e confirme que todas as versões/portas respondem antes de avançar.',
    ],
    commandOrConfig: {
      title: `setup_${project.id.replace(/-/g, '_')}.sh — Preparação Inicial`,
      language: 'bash',
      code: profile.bootstrapCmd,
      explanation: profile.bootstrapExplanation,
    },
    expectedResult: profile.bootstrapExpected,
  };

  const step2: ProjectImplementationStep = {
    stepNumber: '02',
    phase: 'Configuração & Código Base',
    title: `Criar \`${filename}\` e configurar o fluxo arquitetural`,
    instructions: [
      `Crie o ficheiro \`${filename}\` dentro de \`${profile.envFolder}\` copiando ou descarregando o Código Base / Starter Blueprint apresentado abaixo.`,
      `Etapa 1 da arquitetura: ${firstFlow}`,
      `Configure as etapas seguintes do fluxo (${middleFlow}) adaptando variáveis ou endpoints locais se estiver em porta diferente da padrão.`,
    ],
    expectedResult: `Ficheiro \`${filename}\` gravado em \`${profile.envFolder}\` com estrutura e dependências alinhadas com ${project.techStack.join(', ')}.`,
  };

  const step3: ProjectImplementationStep = {
    stepNumber: '03',
    phase: 'Execução Ponta-a-Ponta',
    title: `Executar \`${filename}\` e acompanhar processamento em ${profile.uiOrTargetLabel}`,
    instructions: [
      'Execute o comando abaixo dentro da pasta do laboratório.',
      ...flowSteps.map((step, idx) => `Verifique etapa arquitetural ${idx + 1}: ${step}`),
      `Inspecione a saída no terminal e, quando aplicável, confirme o estado em ${profile.uiOrTargetLabel}.`,
    ],
    commandOrConfig: buildStep3ExecutionExample(filename, project.starterBlueprint.language, profile, moduleId),
    expectedResult: `Execução concluída sem exceções nem erros de sintaxe/conexão, produzindo os resultados esperados para "${project.title}".`,
  };

  const step4: ProjectImplementationStep = {
    stepNumber: '04',
    phase: 'Testes & Entrega',
    title: 'Validar entregáveis, casos de erro e critério de conclusão',
    instructions: [
      profile.verificationTip,
      ...project.deliverables.map((d) => `Confirme o entregável: ${d}`),
      `Desafio opcional de consolidação: ${project.bonusChallenge}`,
    ],
    expectedResult:
      'Todos os entregáveis gerados, comportamento validado com casos normais e de erro, e ambiente pronto a versionar em Git.',
  };

  return [step1, step2, step3, step4];
}

function buildGeneratedPrerequisites(moduleId: string, project: ModuleProject): string[] {
  const profile = MODULE_RUNBOOK_PROFILES[moduleId] ?? MODULE_RUNBOOK_PROFILES['engenharia-dados'];
  const basePrereqs =
    project.level === 'Primeiros Passos' || project.level === 'Iniciante'
      ? profile.starterPrerequisites
      : profile.fullStackPrerequisites;

  return [
    ...basePrereqs,
    `Stack técnica utilizada neste projeto: ${project.techStack.join(' · ')}`,
  ];
}

function buildGeneratedChecklist(moduleId: string, project: ModuleProject): string[] {
  const profile = MODULE_RUNBOOK_PROFILES[moduleId] ?? MODULE_RUNBOOK_PROFILES['engenharia-dados'];
  return [
    ...project.deliverables,
    profile.verificationTip,
    'Ficheiros finais limpos de credenciais/segredos em claro e prontos a versionar.',
  ];
}

export function enrichModuleProjects(moduleId: string, projects: ModuleProject[]): ModuleProject[] {
  return projects.map((project) => {
    const hasCustomRunbook = Boolean(project.setupRunbook && project.setupRunbook.length > 0);
    const hasCustomPrereqs = Boolean(project.prerequisites && project.prerequisites.length > 0);
    const hasCustomChecklist = Boolean(
      project.finalValidationChecklist && project.finalValidationChecklist.length > 0
    );

    if (hasCustomRunbook && hasCustomPrereqs && hasCustomChecklist) {
      return project;
    }

    return {
      ...project,
      prerequisites: hasCustomPrereqs
        ? project.prerequisites
        : buildGeneratedPrerequisites(moduleId, project),
      setupRunbook: hasCustomRunbook
        ? project.setupRunbook
        : buildGeneratedRunbook(moduleId, project),
      finalValidationChecklist: hasCustomChecklist
        ? project.finalValidationChecklist
        : buildGeneratedChecklist(moduleId, project),
    };
  });
}
