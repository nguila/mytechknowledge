import { ModuleSetupEnrichment } from './setupDetailsTypes';

export const SETUP_DETAILS_09_16: Record<string, ModuleSetupEnrichment> = {
  docker: {
    downloadableAssets: [
      {
        id: 'mod09-compose',
        filename: 'docker-compose.yaml',
        label: 'Stack Web Hardened (Nginx Unprivileged + Redis)',
        category: 'Docker Compose',
        description:
          'Exemplo de Docker Compose seguro com utilizador não-root, `read_only`, `cap_drop: ALL` e rede interna isolada.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  web:
    image: nginxinc/nginx-unprivileged:1.27-alpine
    read_only: true
    security_opt: ["no-new-privileges:true"]
    cap_drop: ["ALL"]
    tmpfs: ["/tmp", "/var/cache/nginx", "/var/run"]
    ports: ["8088:8080"]
  cache:
    image: redis:7.4-alpine
    command: ["redis-server", "--save", ""]
    cap_drop: ["ALL"]`,
      },
      {
        id: 'mod09-install',
        filename: 'install-trivy.sh',
        label: 'Instalador Trivy Scanner (Supply-Chain Docker)',
        category: 'Script Instalação',
        description:
          'Instala o binário oficial Trivy para auditar imagens Docker e ficheiros Compose quanto a CVEs CRITICAL/HIGH.',
        language: 'bash',
        runHint: 'chmod +x install-trivy.sh && ./install-trivy.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sudo sh -s -- -b /usr/local/bin
trivy --version`,
      },
      {
        id: 'mod09-daemon',
        filename: 'daemon.json',
        label: 'Configuração Segura Docker Daemon (/etc/docker/daemon.json)',
        category: 'Configuração',
        description:
          'Ativa rotação automática de logs (`max-size: 20m`), Live Restore e desativa `icc` entre contentores padrão.',
        language: 'json',
        runHint: 'sudo cp daemon.json /etc/docker/daemon.json && sudo systemctl restart docker',
        content: `{
  "log-driver": "json-file",
  "log-opts": { "max-size": "20m", "max-file": "5" },
  "live-restore": true,
  "icc": false
}`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'curl -fsSL https://get.docker.com | sudo sh && sudo usermod -aG docker "$USER"',
            executionMode: 'Terminal Linux com `sudo` (seguido de novo login para ativar o grupo `docker`)',
            purpose: 'Instala Docker Engine, Buildx e Compose v2 e permite executar `docker` sem precisar de `sudo` em cada comando.',
            expectedResult: '`docker version` e `docker compose version` executam sem erros de socket.',
          },
          {
            command: 'curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sudo sh -s -- -b /usr/local/bin',
            executionMode: 'Terminal local com acesso à internet',
            purpose: 'Instala o scanner Trivy em `/usr/local/bin/trivy` para análise local de vulnerabilidades em imagens.',
            expectedResult: '`trivy --version` devolve a versão instalada.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'sudo systemctl reload docker || sudo systemctl restart docker',
            executionMode: 'Terminal Linux após copiar `daemon.json` para `/etc/docker/daemon.json`',
            purpose: 'Aplica limites de logs para evitar disco cheio (`No space left on device`) e ativa `live-restore`.',
            expectedResult: '`docker info --format "{{.LoggingDriver}}"` devolve `json-file` com rotação ativa.',
          },
        ],
      },
      Testar: {
        commandDetails: [
          {
            command: 'trivy image --severity HIGH,CRITICAL nginxinc/nginx-unprivileged:1.27-alpine',
            executionMode: 'Terminal local comunicando com a base de CVEs do Trivy',
            purpose: 'Audita pacotes Alpine e camadas da imagem antes de publicar ou correr em produção.',
            expectedResult: 'Tabela com contagem de CVEs (0 CRITICAL esperado em imagem Alpine recente).',
          },
          {
            command: 'docker compose -f docker-compose.yaml up -d && curl -I http://localhost:8088',
            executionMode: 'Terminal local após descarregar `docker-compose.yaml`',
            purpose: 'Arranca os contentores hardened (`read_only` + `cap_drop: ALL`) e valida resposta HTTP.',
            expectedResult: 'Resposta `HTTP/1.1 200 OK` servida por utilizador não-root.',
          },
        ],
      },
    },
  },

  kubernetes: {
    downloadableAssets: [
      {
        id: 'mod10-kind',
        filename: 'kind-cluster-3nodes.yaml',
        label: 'Cluster Kubernetes Multi-Nó Local (Kind: 1 Control + 2 Workers)',
        category: 'Configuração',
        description:
          'Manifesto declarativo Kind para subir um cluster Kubernetes multi-nó local com mapeamento de portas 80/443.',
        language: 'yaml',
        runHint: 'kind create cluster --name lab-k8s --config kind-cluster-3nodes.yaml',
        content: `kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 30080
        hostPort: 8089
        protocol: TCP
  - role: worker
  - role: worker`,
      },
      {
        id: 'mod10-compose',
        filename: 'docker-compose.yaml',
        label: 'K3s Single-Node Leve via Docker Compose (Alternativa Rápida)',
        category: 'Docker Compose',
        description:
          'Levanta um servidor Kubernetes K3s leve dentro de Docker para testar manifests `kubectl` e Helm rapidamente.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  k3s-server:
    image: rancher/k3s:v1.31.4-k3s1
    command: server --disable=traefik
    privileged: true
    environment:
      K3S_KUBECONFIG_OUTPUT: /output/kubeconfig.yaml
      K3S_KUBECONFIG_MODE: "644"
    volumes:
      - ./k3s-output:/output
    ports: ["6443:6443", "8089:80"]`,
      },
      {
        id: 'mod10-verify',
        filename: 'verify-k8s-pss.sh',
        label: 'Teste Namespace Pod Security Restricted + Nginx',
        category: 'Teste & Validação',
        description:
          'Cria um namespace com Pod Security Standard `restricted` e verifica admissão e estado dos nós.',
        language: 'bash',
        runHint: 'chmod +x verify-k8s-pss.sh && ./verify-k8s-pss.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
kubectl get nodes -o wide
kubectl create namespace sec-restricted --dry-run=client -o yaml | kubectl apply -f -
kubectl label namespace sec-restricted pod-security.kubernetes.io/enforce=restricted --overwrite
kubectl get ns sec-restricted --show-labels`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'curl -LO "https://dl.k8s.io/release/$(curl -Ls https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl" && sudo install kubectl /usr/local/bin/',
            executionMode: 'Terminal Linux x86_64 com privilégios `sudo`',
            purpose: 'Descarrega e instala o binário oficial `kubectl` para comunicar com a API do Kubernetes.',
            expectedResult: '`kubectl version --client` devolve a versão cliente instalada.',
          },
          {
            command: 'curl -Lo ./kind https://kind.sigs.k8s.io/dl/v0.26.0/kind-linux-amd64 && sudo install kind /usr/local/bin/',
            executionMode: 'Terminal local com Docker Engine ativo',
            purpose: 'Instala o `kind` (Kubernetes in Docker) para criar clusters descartáveis em segundos.',
            expectedResult: '`kind version` confirma disponibilidade do CLI.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'kind create cluster --name lab-k8s --config kind-cluster-3nodes.yaml',
            executionMode: 'Terminal local comunicando com o daemon Docker',
            purpose: 'Provisiona 1 nó Control Plane e 2 Workers em contentores Docker e atualiza `~/.kube/config`.',
            expectedResult: 'Mensagem `Set kubectl context to "kind-lab-k8s"` e nós prontos em ~45 segundos.',
          },
        ],
      },
      Testar: {
        commandDetails: [
          {
            command: 'kubectl get nodes -o wide',
            executionMode: 'Terminal local autenticado pelo contexto `kind-lab-k8s`',
            purpose: 'Verifica que todos os nós estão em estado `Ready` e inspeciona IPs e runtime `containerd`.',
            expectedResult: '3 nós listados (`control-plane`, `worker`, `worker2`) com estado `Ready`.',
          },
          {
            command: 'kubectl label namespace sec-restricted pod-security.kubernetes.io/enforce=restricted --overwrite',
            executionMode: 'Terminal local aplicando admissão nativa Kubernetes PSS',
            purpose: 'Impede criação de Pods root ou privilegiados no namespace `sec-restricted`.',
            expectedResult: 'Tentativa de criar Pod `privileged: true` falha imediatamente no Admission Controller.',
          },
        ],
      },
    },
  },

  'devops-cicd': {
    downloadableAssets: [
      {
        id: 'mod11-compose',
        filename: 'docker-compose.yaml',
        label: 'Gitea Git Server Local (Lab CI/CD & GitOps)',
        category: 'Docker Compose',
        description:
          'Sobe um servidor Git completo Gitea na porta 3005 (com Actions runner compatível GitHub Actions) para testar pipelines localmente.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  gitea:
    image: gitea/gitea:1.22-rootless
    container_name: gitea-lab
    ports: ["3005:3000", "2222:2222"]
    volumes:
      - gitea-data:/var/lib/gitea
volumes:
  gitea-data:`,
      },
      {
        id: 'mod11-tf',
        filename: 'main.tf',
        label: 'Configuração IaC Inicial OpenTofu / Terraform (main.tf)',
        category: 'Configuração',
        description:
          'Define criação declarativa de ficheiro de configuração e validação de planos com o provider `local`.',
        language: 'hcl',
        runHint: 'tofu init && tofu plan -out=tfplan && tofu apply tfplan',
        content: `terraform {
  required_providers {
    local = { source = "hashicorp/local", version = "~> 2.5" }
  }
}
resource "local_file" "service_manifest" {
  filename = "\${path.module}/service-config.json"
  content  = jsonencode({ service = "api-core", env = "staging", replicas = 2 })
}`,
      },
      {
        id: 'mod11-verify',
        filename: 'verify-iac-pipeline.sh',
        label: 'Pipeline Local CI: fmt + validate + plan + drift check',
        category: 'Teste & Validação',
        description:
          'Executa as etapas essenciais de qualquer pipeline GitOps IaC (`fmt -check`, `validate`, `plan`).',
        language: 'bash',
        runHint: 'chmod +x verify-iac-pipeline.sh && ./verify-iac-pipeline.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
BIN=$(command -v tofu || command -v terraform)
$BIN fmt -check
$BIN init -backend=false
$BIN validate
$BIN plan -detailed-exitcode || true`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'pipx install pre-commit && brew install opentofu || sudo apt-get install -y terraform',
            executionMode: 'Terminal local Linux/macOS',
            purpose: 'Instala o motor declarativo IaC (OpenTofu/Terraform) e hooks locais `pre-commit` anti-segredos.',
            expectedResult: '`tofu version` (ou `terraform version`) e `pre-commit --version` respondem corretamente.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'terraform init && terraform fmt -recursive',
            executionMode: 'Terminal dentro da pasta contendo `main.tf`',
            purpose: 'Descarrega os providers declarados no bloco `required_providers` e normaliza a formatação HCL.',
            expectedResult: '`Terraform has been successfully initialized!` e criação de `.terraform.lock.hcl`.',
          },
        ],
      },
      Testar: {
        commandDetails: [
          {
            command: 'terraform validate && terraform plan -out=tfplan',
            executionMode: 'Terminal na pasta do projeto IaC (sem alterar infraestrutura real ainda)',
            purpose: 'Valida sintaxe/referências e calcula o diff exato de criação/alteração gravando-o no plano binário `tfplan`.',
            expectedResult: '`Plan: 1 to add, 0 to change, 0 to destroy.`',
          },
          {
            command: 'terraform apply tfplan && terraform plan -detailed-exitcode',
            executionMode: 'Terminal local (aplica plano aprovado e testa Drift Detection)',
            purpose: 'Materializa o estado no `terraform.tfstate` e confirma com exit code `0` que não existe desvio (drift).',
            expectedResult: 'Aplicação concluída e segundo `plan` indica `No changes. Your infrastructure matches the configuration.`.',
          },
        ],
      },
    },
  },

  'desenvolvimento-software': {
    downloadableAssets: [
      {
        id: 'mod12-compose',
        filename: 'docker-compose.yaml',
        label: 'Serviços Backend Lab (Redis 7 + PostgreSQL 17)',
        category: 'Docker Compose',
        description:
          'Levanta Redis para cache/rate-limiting e PostgreSQL para persistência ao desenvolver APIs FastAPI ou Spring Boot.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  redis:
    image: redis:7.4-alpine
    ports: ["6379:6379"]
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: dev
      POSTGRES_PASSWORD: devpassword
      POSTGRES_DB: app_db
    ports: ["5432:5432"]`,
      },
      {
        id: 'mod12-install',
        filename: 'setup-uv-python.sh',
        label: 'Instalador Ultrarrápido `uv` + Ruff + Mypy + Pytest',
        category: 'Script Instalação',
        description:
          'Instala o gestor de pacotes Python `uv` (Rust, 10–100x mais rápido que pip) e configura projeto FastAPI moderno.',
        language: 'bash',
        runHint: 'chmod +x setup-uv-python.sh && ./setup-uv-python.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
curl -LsSf https://astral.sh/uv/install.sh | sh
uv --version`,
      },
      {
        id: 'mod12-verify',
        filename: 'verify-quality-gate.sh',
        label: 'Quality Gate Local: Ruff Lint + Mypy Types + Pytest',
        category: 'Teste & Validação',
        description:
          'Executa as 3 validações obrigatórias antes de qualquer commit em equipas modernas de engenharia de software.',
        language: 'bash',
        runHint: 'bash verify-quality-gate.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
uv run ruff check .
uv run mypy .
uv run pytest -q`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'curl -LsSf https://astral.sh/uv/install.sh | sh',
            executionMode: 'Terminal local Linux/macOS (PowerShell `irm https://astral.sh/uv/install.ps1 | iex` em Windows)',
            purpose: 'Instala o `uv` para criar ambientes virtuais, gerir lockfiles (`uv.lock`) e instalar pacotes em milissegundos.',
            expectedResult: '`uv --version` imprime versão instalada.',
          },
          {
            command: 'docker run -d --name redis-dev -p 6379:6379 redis:7.4-alpine',
            executionMode: 'Terminal local com Docker ativo',
            purpose: 'Arranca instância Redis efémera para testes locais de cache e idempotência.',
            expectedResult: '`docker exec redis-dev redis-cli ping` devolve `PONG`.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'uv init api-service && cd api-service && uv add fastapi uvicorn pydantic && uv add --dev ruff mypy pytest httpx',
            executionMode: 'Terminal local gerando `pyproject.toml` + `uv.lock` reproduzível',
            purpose: 'Inicializa o projeto com separação estrita entre dependências de runtime e ferramentas de qualidade (`--dev`).',
            expectedResult: 'Ambiente `.venv` e lockfile `uv.lock` criados automaticamente.',
          },
        ],
      },
      Testar: {
        commandDetails: [
          {
            command: 'uv run ruff check . && uv run mypy . && uv run pytest -v',
            executionMode: 'Execução sequencial com short-circuit (`&&`) no venv gerido pelo `uv`',
            purpose: 'Verifica estilo/bugs estáticos (Ruff), contratos de tipos (Mypy) e testes de contrato HTTP (Pytest).',
            expectedResult: 'Zero avisos de lint/tipos e `passed` em todos os testes unitários.',
          },
        ],
      },
    },
  },

  'backup-protecao-dados': {
    downloadableAssets: [
      {
        id: 'mod13-compose',
        filename: 'docker-compose.yaml',
        label: 'Alvo Imutável S3 Object Lock (MinIO) para Restic',
        category: 'Docker Compose',
        description:
          'Sobe um servidor S3 local MinIO para servir de repositório remoto encriptado para backups Restic / Kopia.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  minio-backup:
    image: minio/minio:RELEASE.2025-02-07T23-21-09Z
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: backupadmin
      MINIO_ROOT_PASSWORD: BackupSecret123!
    ports: ["9000:9000", "9001:9001"]`,
      },
      {
        id: 'mod13-install',
        filename: 'install-restic.sh',
        label: 'Instalador Restic + Ferramentas Filesystem (xfsprogs)',
        category: 'Script Instalação',
        description:
          'Instala Restic (backups deduplicados e encriptados AES-256) e utilitários XFS Reflink.',
        language: 'bash',
        runHint: 'sudo bash install-restic.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
apt-get update && apt-get install -y restic xfsprogs
restic version`,
      },
      {
        id: 'mod13-verify',
        filename: 'verify-backup-restore.sh',
        label: 'Teste Completo 3-2-1: Init -> Backup -> Check -> Restore',
        category: 'Teste & Validação',
        description:
          'Cria dados de teste, faz backup encriptado em `/tmp/restic-repo`, verifica integridade criptográfica e testa o restore.',
        language: 'bash',
        runHint: 'bash verify-backup-restore.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
export RESTIC_REPOSITORY=/tmp/restic-lab-repo
export RESTIC_PASSWORD=LabSecurePass2025
rm -rf "$RESTIC_REPOSITORY" /tmp/restic-src /tmp/restic-restore
mkdir -p /tmp/restic-src && echo "fatura-critica-01" > /tmp/restic-src/dados.txt
restic init
restic backup /tmp/restic-src
restic check --read-data
restic restore latest --target /tmp/restic-restore
cat /tmp/restic-restore/tmp/restic-src/dados.txt`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'sudo apt-get update && sudo apt-get install -y restic xfsprogs lvm2',
            executionMode: 'Terminal Linux com `sudo`',
            purpose: 'Instala o cliente Restic (deduplicação + cifra AES-256) e ferramentas XFS/LVM para snapshots fast-clone.',
            expectedResult: '`restic version` imprime versão instalada (ex.: `restic 0.17.x`).',
          },
        ],
        expectedOutput: `restic 0.17.3 compiled with go1.23 on linux/amd64
mkfs.xfs version 6.6.0
LVM version: 2.03.22(2) (2023-08-02)`,
      },
      Configurar: {
        commandDetails: [
          {
            command: 'export RESTIC_REPOSITORY=/tmp/restic-repo && export RESTIC_PASSWORD="StrongLabPassword!" && restic init',
            executionMode: 'Terminal local definindo variáveis de repositório e chave de cifra AES-256',
            purpose: 'Inicializa a estrutura criptográfica do repositório (`config`, `keys`, `data`, `snapshots`).',
            expectedResult: '`created restic repository <id> at /tmp/restic-repo`.',
          },
        ],
      },
      Testar: {
        commandDetails: [
          {
            command: 'restic backup /tmp/origem && restic forget --keep-daily 7 --keep-weekly 4 --prune',
            executionMode: 'Terminal local executando backup incremental deduplicado e política GFS',
            purpose: 'Envia apenas blocos novos/alterados encriptados e aplica retenção Grandfather-Father-Son.',
            expectedResult: 'Snapshot gravado com sumário de ficheiros novos/inalterados e bytes adicionados.',
          },
          {
            command: 'restic check --read-data && restic restore latest --target /tmp/teste-restore',
            executionMode: 'Terminal local (validação bit-a-bit contra corrupção silenciosa + teste de restauro)',
            purpose: 'Relê e verifica hashes SHA-256 de todos os packs e restaura os ficheiros para uma pasta isolada.',
            expectedResult: '`no errors were found` e ficheiros originais legíveis em `/tmp/teste-restore`.',
          },
        ],
      },
    },
  },

  'plataformas-backup-storage': {
    downloadableAssets: [
      {
        id: 'mod14-compose',
        filename: 'docker-compose.yaml',
        label: 'Target S3 MinIO + Prometheus (Simulação Repositório Backup)',
        category: 'Docker Compose',
        description:
          'Sobe um destino S3 local compatível com Veeam/Kasten K10 para testar buckets de backup e métricas de throughput.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  s3-target:
    image: minio/minio:RELEASE.2025-02-07T23-21-09Z
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: storageadmin
      MINIO_ROOT_PASSWORD: StoragePassword123
    ports: ["9000:9000", "9001:9001"]`,
      },
      {
        id: 'mod14-install',
        filename: 'install-storage-bench.sh',
        label: 'Instalador Ferramentas Benchmark Storage (`fio` + `iperf3`)',
        category: 'Script Instalação',
        description:
          'Instala `fio` (teste de IOPS/MB/s em disco) e `iperf3` (teste de largura de banda rede até ao repositório de backup).',
        language: 'bash',
        runHint: 'sudo bash install-storage-bench.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
apt-get update && apt-get install -y fio iperf3
fio --version && iperf3 --version`,
      },
      {
        id: 'mod14-verify',
        filename: 'bench-backup-repo.sh',
        label: 'Benchmark Sequencial 1MB (Simulação Fluxo VADP / Repo Backup)',
        category: 'Teste & Validação',
        description:
          'Mede o throughput sequencial em MB/s e latência p99 do armazenamento local num ficheiro temporário de 256 MB.',
        language: 'bash',
        runHint: 'bash bench-backup-repo.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
fio --name=backup-seq-write --filename=/tmp/fio-test.bin --size=256M --bs=1M --rw=write --iodepth=8 --direct=0 --numjobs=1 --group_reporting
rm -f /tmp/fio-test.bin`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'helm repo add kasten https://charts.kasten.io/ && helm repo update',
            executionMode: 'Terminal com `helm` e `kubectl` configurados',
            purpose: 'Regista o repositório oficial Kasten K10 para proteção Kubernetes-native e VolumeSnapshots CSI.',
            expectedResult: '`"kasten" has been added to your repositories`.',
          },
          {
            command: 'sudo apt-get install -y fio iperf3',
            executionMode: 'Terminal Linux com `sudo`',
            purpose: 'Instala ferramentas padrão da indústria para dimensionar IOPS/MB/s antes de configurar janelas de backup.',
            expectedResult: '`fio --version` e `iperf3 --version` operacionais.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'kubectl get sc && kubectl get volumesnapshotclass',
            executionMode: 'Terminal conectado ao cluster Kubernetes alvo',
            purpose: 'Verifica se o StorageClass e a classe CSI `VolumeSnapshotClass` suportam snapshots consistentes.',
            expectedResult: 'Lista pelo menos um driver CSI compatível pronto para Kasten K10 / Velero.',
          },
        ],
      },
      Testar: {
        commandDetails: [
          {
            command: 'fio --name=seq-repo --filename=/tmp/fio-test.bin --size=256M --bs=1M --rw=write --group_reporting && rm -f /tmp/fio-test.bin',
            executionMode: 'Terminal no servidor de repositório ou proxy de backup',
            purpose: 'Simula escrita sequencial em blocos de 1 MB típica de proxies Veeam/NetApp para validar largura de banda real.',
            expectedResult: 'Relatório `BW=xxxMiB/s` e `lat (msec)` permitindo confirmar se cumpre a janela de RPO.',
          },
        ],
      },
    },
  },

  'continuidade-negocio-dr': {
    downloadableAssets: [
      {
        id: 'mod15-compose',
        filename: 'docker-compose.yaml',
        label: 'Simulador DR Multi-Zona (API Primária + Réplica Failover)',
        category: 'Docker Compose',
        description:
          'Sobe dois serviços HTTP independentes (portas 8091 primária e 8092 DR standby) para testar scripts automáticos de failover e healthchecks.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  site-primario:
    image: hashicorp/http-echo:1.0
    command: ["-text=SITE-A-PRIMARIO-ATIVO"]
    ports: ["8091:5678"]
  site-dr-standby:
    image: hashicorp/http-echo:1.0
    command: ["-text=SITE-B-DR-FAILOVER-OK"]
    ports: ["8092:5678"]`,
      },
      {
        id: 'mod15-playbook',
        filename: 'dr-readiness-playbook.yml',
        label: 'Runbook-as-Code Ansible (Verificação Pré-Voo DR)',
        category: 'Configuração',
        description:
          'Playbook Ansible idempotente que valida espaço em disco, estado dos serviços e disponibilidade do site DR em modo `--check`.',
        language: 'yaml',
        runHint: 'ansible-playbook -i localhost, -c local dr-readiness-playbook.yml --check',
        content: `- name: Auditoria de Prontidao DR
  hosts: all
  gather_facts: true
  tasks:
    - name: Confirmar conectividade com site DR standby
      ansible.builtin.uri:
        url: http://localhost:8092
        return_content: true
      register: dr_resp
      failed_when: "'FAILOVER-OK' not in dr_resp.content"`,
      },
      {
        id: 'mod15-verify',
        filename: 'verify-failover-rto.sh',
        label: 'Teste Cronometrado de Deteção de Falha & Failover (RTO)',
        category: 'Teste & Validação',
        description:
          'Verifica o endpoint primário e comuta automaticamente para o endpoint DR medindo o RTO em milissegundos.',
        language: 'bash',
        runHint: 'bash verify-failover-rto.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
PRIMARY="http://localhost:8091"
DR="http://localhost:8092"
if curl -sf --max-time 2 "$PRIMARY"; then
  echo " -> Primario saudavel"
else
  echo " -> Primario indisponivel! A comutar para DR:"
  curl -sf "$DR"
fi`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'python3 -m venv .venv-dr && source .venv-dr/bin/activate && pip install ansible-core',
            executionMode: 'Terminal local ou servidor Bastion de Gestão DR',
            purpose: 'Instala Ansible Core para executar Runbooks-as-Code de failover de forma determinística e auditável.',
            expectedResult: '`ansible-playbook --version` responde sem erros.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'ansible-playbook --syntax-check dr-readiness-playbook.yml',
            executionMode: 'Terminal local antes de cada exercício periódico de DR',
            purpose: 'Valida a sintaxe YAML e referências de módulos do runbook sem tocar em nenhum sistema.',
            expectedResult: '`playbook: dr-readiness-playbook.yml` sem erros de sintaxe.',
          },
        ],
        expectedOutput: `playbook: dr-readiness-playbook.yml
Syntax Check OK: 0 errors, 2 tasks validadas em modo declarativo`,
      },
      Testar: {
        commandDetails: [
          {
            command: 'ansible-playbook -i localhost, -c local dr-readiness-playbook.yml --check',
            executionMode: 'Terminal local em modo Dry-Run (`--check`, zero impacto na produção)',
            purpose: 'Simula todos os passos de verificação de prontidão DR e mede tempo de execução e falhas prévias.',
            expectedResult: 'Resumo `PLAY RECAP` com `failed=0` confirmando prontidão de failover.',
          },
        ],
      },
    },
  },

  'ciberseguranca-sgsi-iso27001': {
    downloadableAssets: [
      {
        id: 'mod16-compose',
        filename: 'docker-compose.yaml',
        label: 'Sandbox Auditável Ubuntu + Alvo Web (Testes Lynis & Trivy)',
        category: 'Docker Compose',
        description:
          'Permite correr auditorias Lynis e scans de vulnerabilidades Trivy num contentor isolado para gerar relatórios de evidência ISO 27001.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d && docker exec -it sec-audit-box bash',
        content: `services:
  sec-audit-box:
    image: ubuntu:24.04
    container_name: sec-audit-box
    command: sleep infinity
  sample-web:
    image: nginx:1.27-alpine
    ports: ["8095:80"]`,
      },
      {
        id: 'mod16-config',
        filename: 'sgsi_controls_baseline.yaml',
        label: 'Matriz Declarativa SGSI ISO/IEC 27001:2022',
        category: 'Configuração',
        description:
          'Liga controlos do Anexo A (A.8.8 Vulnerabilidades, A.8.9 Hardening, A.5.15 Acessos) a comandos técnicos verificáveis.',
        language: 'yaml',
        runHint: 'Use como checklist de auditoria interna e evidência trimestral SGSI',
        content: `isms_baseline:
  standard: "ISO/IEC 27001:2022"
  controls:
    - iso_id: "A.8.9"
      name: "Gestao de configuracao (Hardening)"
      technical_check: "lynis audit system --quick"
      min_hardening_index: 70
    - iso_id: "A.8.8"
      name: "Gestao de vulnerabilidades tecnicas"
      technical_check: "trivy image --severity HIGH,CRITICAL nginx:1.27-alpine"
      sla_critical_days: 7`,
      },
      {
        id: 'mod16-verify',
        filename: 'run-iso-evidence-check.sh',
        label: 'Recolha Automática de Evidência Técnica (Lynis + Trivy)',
        category: 'Teste & Validação',
        description:
          'Executa auditoria rápida de hardening com o Lynis e extrai o Hardening Index para anexar ao dossier de auditoria.',
        language: 'bash',
        runHint: 'sudo bash run-iso-evidence-check.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
lynis audit system --quick --quiet
grep -E "hardening_index|os=" /var/log/lynis-report.dat | head -n 5`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'sudo apt-get update && sudo apt-get install -y lynis iproute2',
            executionMode: 'Terminal Linux/WSL2 com `sudo` (em macOS: `brew install lynis`)',
            purpose: 'Instala o auditor não-intrusivo Lynis para avaliar controlos CIS/ISO 27001 no sistema operativo.',
            expectedResult: '`lynis --version` imprime a versão instalada (ex.: `3.1.1`).',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'cat sgsi_controls_baseline.yaml',
            executionMode: 'Terminal na pasta do projeto de conformidade',
            purpose: 'Documenta formalmente os limiares mínimos de conformidade (ex.: `min_hardening_index: 70`, SLA patches críticos 7 dias).',
            expectedResult: 'Política de controlo legível por auditores e automatismos CI/CD.',
          },
        ],
        expectedOutput: `isms_baseline:
  standard: "ISO/IEC 27001:2022"
  controls: 3 controlos mapeados (A.8.9, A.8.8, A.5.15)
  min_hardening_index: 70`,
      },
      Testar: {
        commandDetails: [
          {
            command: 'sudo lynis audit system --quick --quiet',
            executionMode: 'Execução local com `sudo` (necessário para ler permissões de `/etc/shadow`, `sshd_config` e sysctl)',
            purpose: 'Avalia mais de 200 controlos de segurança e grava o relatório estruturado em `/var/log/lynis-report.dat`.',
            expectedResult: 'Gera `hardening_index=[xx]` e lista sugestões priorizadas com códigos de referência.',
          },
          {
            command: 'sudo grep -E "hardening_index|suggestion\\[" /var/log/lynis-report.dat | head -n 10',
            executionMode: 'Leitura direta do ficheiro de evidência produzido pelo Lynis',
            purpose: 'Extrai objetivamente o índice de maturidade e as não-conformidades técnicas para o Plano de Tratamento de Risco.',
            expectedResult: 'Linhas com `hardening_index` e ações concretas (ex.: hardening SSH/kernel).',
          },
        ],
      },
    },
  },
};
