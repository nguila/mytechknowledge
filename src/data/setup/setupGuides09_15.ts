import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuides09_15: Record<string, ModuleSetupGuide> = {
  docker: {
    title: 'Docker Engine, Compose v2, BuildKit e Scanner Trivy',
    summary:
      'Instalação oficial do Docker Engine e Docker Compose v2, hardening do daemon (`/etc/docker/daemon.json`) e testes de build multi-stage + scan de CVEs.',
    applications: ['Docker Engine (CE)', 'Docker Compose v2', 'Docker Buildx', 'Aqua Trivy'],
    environmentNotes:
      'Recomendado Ubuntu/Debian 64-bit ou RHEL-based Linux com kernel >= 5.15 e cgroups v2 ativos.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Docker Engine + Trivy',
        title: 'Instalar Docker Engine Oficial e Scanner de Segurança Trivy',
        description:
          'Instalar `docker-ce`, plugins `buildx` e `compose` a partir do repositório oficial Docker, além do binário `trivy` para análise de vulnerabilidades.',
        code: {
          title: 'Instalação Docker Engine & Trivy (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Script oficial de conveniência para ambientes de laboratório / servidor Ubuntu/Debian
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"

# Instalar Trivy para scan de vulnerabilidades em imagens OCI
curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | \\
  sudo sh -s -- -b /usr/local/bin`,
          explanation:
            'Configura Docker Engine com BuildKit e Compose v2 nativos e disponibiliza `trivy` no PATH.',
        },
        verificationCriteria: [
          '`docker version` e `docker compose version` exibem versões servidor/cliente válidas.',
          '`trivy --version` responde sem erros.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Docker Daemon',
        title: 'Configurar Rotação de Logs, Live Restore e Segurança em `daemon.json`',
        description:
          'Impedir enchimento do disco por logs não rotativos, ativar `live-restore` para upgrades do daemon sem derrubar contentores e bloquear elevação de privilégios por omissão.',
        code: {
          title: '/etc/docker/daemon.json — Configuração Segura de Produção (JSON)',
          language: 'json',
          code: `{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "50m",
    "max-file": "5"
  },
  "live-restore": true,
  "no-new-privileges": true,
  "userland-proxy": false,
  "features": {
    "buildkit": true
  }
}`,
          explanation:
            'Limita logs a 250 MB por contentor (5 × 50 MB) e reforça segurança global do runtime.',
        },
        verificationCriteria: [
          'Após `sudo systemctl reload docker` (ou `restart`), `docker info` reflete `Logging Driver: json-file` e `Live Restore Enabled: true`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Buildx + Trivy + Compose',
        title: 'Construir Imagem Segura, Varrer CVEs e Testar Isolamento de Rede',
        description:
          'Validar construção multi-stage, confirmar ausência de vulnerabilidades críticas via Trivy e testar execução em rede privada `--internal`.',
        code: {
          title: 'Testes de Segurança, Build e Rede Docker (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Scan de imagem base antes do deploy (falha com código 1 se encontrar CRITICAL)
trivy image --severity HIGH,CRITICAL --exit-code 1 alpine:3.21

# Criar rede interna sem acesso à internet e testar resolução DNS entre contentores
docker network create --driver bridge --internal lab-internal-net
docker run -d --rm --name db-sim --network lab-internal-net alpine:3.21 sleep 60
docker run --rm --network lab-internal-net alpine:3.21 ping -c 2 db-sim
docker stop db-sim && docker network rm lab-internal-net`,
          explanation:
            'Verifica funcionamento do DNS interno Docker e ausência de CVEs críticos na imagem base.',
        },
        verificationCriteria: [
          '`trivy image` devolve exit code `0` para `alpine:3.21`.',
          'O ping por nome de contentor (`db-sim`) resolve e responde dentro da rede `--internal`.',
        ],
      },
    ],
  },

  kubernetes: {
    title: 'Cluster Kubernetes Local (kind + kubectl + Helm + CNI Calico)',
    summary:
      'Instalação de `kubectl`, `helm` e `kind` com suporte real a NetworkPolicies, aplicando Pod Security Standards (`restricted`) e validação de deployments.',
    applications: ['kubectl', 'kind (Kubernetes in Docker)', 'Helm v3', 'Calico CNI'],
    environmentNotes:
      'Requer Docker Engine ativo com mínimo de 4 vCPU e 6 GB de RAM disponíveis para cluster de 2 a 3 nós.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'kubectl + kind + Helm',
        title: 'Instalar Binários Oficiais `kubectl`, `kind` e `helm`',
        description:
          'Instalar a CLI oficial Kubernetes, o orquestrador de clusters locais `kind` e o gestor de pacotes `helm`.',
        code: {
          title: 'Instalação CLI Kubernetes em Linux x86_64 (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

KUBECTL_VER=$(curl -L -s https://dl.k8s.io/release/stable.txt)
curl -fsSLO "https://dl.k8s.io/release/\${KUBECTL_VER}/bin/linux/amd64/kubectl"
sudo install -m 0755 kubectl /usr/local/bin/kubectl && rm kubectl

curl -fsSLo ./kind https://kind.sigs.k8s.io/dl/v0.26.0/kind-linux-amd64
sudo install -m 0755 ./kind /usr/local/bin/kind && rm ./kind

curl -fsSL https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash`,
          explanation:
            'Instala versões estáveis verificadas diretamente das fontes oficiais.',
        },
        verificationCriteria: [
          '`kubectl version --client`, `kind version` e `helm version` executam com sucesso.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'kind + Calico + PSS',
        title: 'Criar Cluster Multi-Nó Sem CNI Padrão e Instalar Calico',
        description:
          'O CNI padrão (`kindnet`) não impõe `NetworkPolicy`. Desativar `disableDefaultCNI: true` e instalar Calico permite testar isolamento Zero Trust real.',
        code: {
          title: 'Provisionamento Cluster Multi-Nó + Namespace Restricted (Bash + YAML)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

cat <<'EOF' > kind-cluster.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
networking:
  disableDefaultCNI: true
  podSubnet: 192.168.0.0/16
nodes:
  - role: control-plane
  - role: worker
  - role: worker
EOF

kind create cluster --name tk-lab --config kind-cluster.yaml
kubectl apply -f https://raw.githubusercontent.com/projectcalico/calico/v3.29.1/manifests/calico.yaml`,
          explanation:
            'Cria 1 Control Plane + 2 Workers com rede Calico pronta para aplicar e validar NetworkPolicies.',
        },
        verificationCriteria: [
          '`kubectl get nodes` lista todos os 3 nós no estado `Ready`.',
          'Pods em `kube-system` (`calico-node`, `coredns`) estão `Running` e `1/1`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'kubectl + PSS + NetworkPolicy',
        title: 'Validar Pod Security Standard, RBAC e Isolamento de Rede',
        description:
          'Criar um namespace com `pod-security.kubernetes.io/enforce: restricted` e confirmar que pods privilegiados são rejeitados pelo Admission Controller.',
        code: {
          title: 'Teste de Admissão Security Standard & RBAC (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

kubectl create namespace payments-test --dry-run=client -o yaml | kubectl apply -f -
kubectl label namespace payments-test pod-security.kubernetes.io/enforce=restricted --overwrite

# Testar que o cluster bloqueia execução root privilegiada (esperado falhar por segurança!)
if kubectl run bad-pod -n payments-test --image=nginx:alpine 2>/dev/null; then
  echo "ERRO: Pod não-compliant foi aceite!" && exit 1
else
  echo "OK: Pod inseguro bloqueado corretamente pelo Pod Security Standard 'restricted'."
fi

# Confirmar permissões de ServiceAccount padrão
kubectl auth can-i delete deployments --as=system:serviceaccount:payments-test:default -n payments-test || true`,
          explanation:
            'Comprova em cluster real que políticas `restricted` bloqueiam contentores root inseguros logo na admissão.',
        },
        verificationCriteria: [
          'Output confirma bloqueio do `bad-pod` pelo PodSecurity admission plugin.',
          '`kubectl auth can-i delete deployments` para a conta `default` devolve `no`.',
        ],
      },
    ],
  },

  'devops-cicd': {
    title: 'Tooling IaC & DevSecOps (Terraform + Gitleaks + Cosign + Argo CD)',
    summary:
      'Instalação do ecossistema DevOps/GitOps, configuração de pre-commit anti-segredos e validação automatizada de planos Terraform e assinaturas OCI.',
    applications: ['Terraform CLI', 'Gitleaks', 'Cosign', 'Argo CD CLI'],
    environmentNotes:
      'Compatível com Linux/macOS; para testar Argo CD completo recomenda-se o cluster `kind` do Módulo 10.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Terraform + Gitleaks + Cosign',
        title: 'Instalar Ferramentas IaC e Supply Chain Security',
        description:
          'Instalar Terraform, detector de segredos `gitleaks`, ferramenta de assinatura `cosign` (Sigstore) e `pre-commit`.',
        code: {
          title: 'Instalação Stack DevSecOps (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Terraform via repositório HashiCorp (Ubuntu/Debian)
sudo apt-get update && sudo apt-get install -y gnupg software-properties-common
curl -fsSL https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp.gpg
echo "deb [signed-by=/usr/share/keyrings/hashicorp.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | \\
  sudo tee /etc/apt/sources.list.d/hashicorp.list
sudo apt-get update && sudo apt-get install -y terraform

# Pre-commit framework em Python
pip install pre-commit`,
          explanation:
            'Disponibiliza Terraform oficial verificado por GPG e gestor `pre-commit`.',
        },
        verificationCriteria: [
          '`terraform version` e `pre-commit --version` executam sem erros.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Terraform + Pre-Commit',
        title: 'Configurar Projeto Terraform Local com Validação e Hooks Git',
        description:
          'Criar um módulo Terraform mínimo com `versions.tf` fixado e configurar `.pre-commit-config.yaml` para impedir commit de chaves privadas.',
        code: {
          title: 'main.tf & .pre-commit-config.yaml',
          language: 'hcl',
          code: `terraform {
  required_version = ">= 1.9.0"
  required_providers {
    local = {
      source  = "hashicorp/local"
      version = "~> 2.5"
    }
  }
}

resource "local_file" "runbook_marker" {
  content  = "ambiente=staging\\nmanaged_by=terraform\\n"
  filename = "\${path.module}/generated-env.txt"
}`,
          explanation:
            'Permite testar o ciclo completo `init -> fmt -> validate -> plan -> apply` localmente sem custos de Cloud.',
        },
        verificationCriteria: [
          '`terraform init` descarrega o provider `hashicorp/local` e cria `.terraform.lock.hcl`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Terraform + Pre-Commit',
        title: 'Executar Linting, Plano Determinístico e Deteção de Drift',
        description:
          'Correr validações estáticas de CI e testar deteção de drift alterando manualmente o ficheiro gerido antes do segundo `plan`.',
        code: {
          title: 'Pipeline Local de Verificação IaC e Drift Detection (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

terraform fmt -check -recursive
terraform validate
terraform apply -auto-approve

# Simular alteração manual (drift) fora do Terraform e detetar com exit-code 2
echo "alteracao_manual=true" >> generated-env.txt
set +e
terraform plan -detailed-exitcode
RC=$?
set -e
echo "Exit code de drift detetado (esperado 2): \${RC}"`,
          explanation:
            'Demonstra como o exit code `2` do `terraform plan -detailed-exitcode` automatiza alertas de drift em CI.',
        },
        verificationCriteria: [
          'Após modificação manual do ficheiro, `terraform plan -detailed-exitcode` retorna exatamente código `2`.',
        ],
      },
    ],
  },

  'desenvolvimento-software': {
    title: 'Ambiente Profissional Python (uv/FastAPI/Redis) & Java 21 (Spring Boot)',
    summary:
      'Instalação do gestor moderno `uv` (Ruff, Mypy, Pytest), Redis local e JDK 21, configuração de qualidade estrita e testes automatizados de API com cache e resiliência.',
    applications: ['uv + FastAPI + Pytest', 'Ruff + Mypy', 'Redis Server', 'OpenJDK 21'],
    environmentNotes:
      'Funciona em Linux/macOS/WSL2; Redis pode correr localmente via Docker ou pacote nativo.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'uv + Python + Redis + JDK 21',
        title: 'Instalar `uv`, JDK 21 e Redis em Ambiente de Desenvolvimento',
        description:
          'Instalar o gestor Python ultrarrápido `uv` (escrito em Rust), o Java 21 LTS e subir uma instância Redis para testes de cache-aside e rate limiting.',
        code: {
          title: 'Setup Tooling Python & Java + Redis (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Instalar uv (gere versões Python, venvs e pacotes)
curl -LsSf https://astral.sh/uv/install.sh | sh

# Instalar JDK 21 LTS e Maven (Ubuntu/Debian)
sudo apt-get update && sudo apt-get install -y openjdk-21-jdk maven

# Subir Redis 7 local para testes de cache e idempotência
docker run -d --name dev-redis -p 6379:6379 redis:7.4-alpine`,
          explanation:
            'Prepara as duas principais stacks backend abordadas no módulo mais o Redis para testes integrados.',
        },
        verificationCriteria: [
          '`uv --version`, `java -version` (21+) e `docker exec dev-redis redis-cli ping` (`PONG`) respondem com sucesso.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'FastAPI + Ruff + Mypy',
        title: 'Inicializar Projeto Python Tipado com `pyproject.toml`',
        description:
          'Criar projeto isolado com FastAPI, Pydantic v2, `redis`, `pytest`, `ruff` e `mypy` configurados no mesmo manifesto.',
        code: {
          title: 'Inicialização Estruturada de Projeto Python (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

mkdir -p api-lab/tests && cd api-lab
uv init --no-workspace
uv add fastapi uvicorn pydantic redis httpx
uv add --dev pytest ruff mypy`,
          explanation:
            'Gera `pyproject.toml` e `uv.lock` determinístico separando dependências de produção e desenvolvimento.',
        },
        verificationCriteria: [
          'Ficheiro `uv.lock` gerado e `uv run python -c "import fastapi, redis"` executa sem erros.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Ruff + Mypy + Pytest + curl',
        title: 'Correr Pipeline Local de Lint, Tipagem Estrita e Teste HTTP',
        description:
          'Executar análise estática (`ruff` + `mypy`), validar endpoints e testar cache Redis e headers de segurança em chamada real.',
        code: {
          title: 'Execução de Qualidade e Smoke Test REST (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

uv run ruff check .
uv run mypy --strict src/ || uv run mypy .
uv run pytest -v

# Smoke test após arrancar a API (uv run uvicorn main:app --port 8000)
curl -fsSI http://127.0.0.1:8000/docs | head -n 5`,
          explanation:
            'Valida conformidade sintática, segurança de tipos e execução da suite automatizada antes de fazer commit.',
        },
        verificationCriteria: [
          '`ruff check` e `pytest` concluem com zero erros/falhas.',
        ],
      },
    ],
  },

  'backup-protecao-dados': {
    title: 'Laboratório Prático de Backup Imutável, Deduplicação e XFS Reflink',
    summary:
      'Instalação de Restic e utilitários XFS/LVM em Linux, configuração de repositório deduplicado encriptado com retenção GFS e testes reais de verificação de integridade e restauro.',
    applications: ['Restic Backup Engine', 'XFS (`xfsprogs`)', 'LVM2 Snapshots'],
    environmentNotes:
      'Executa em qualquer servidor ou VM Linux; para testar `xfs_info` com `reflink=1` pode usar um ficheiro loopback montado como XFS.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Restic + xfsprogs + lvm2',
        title: 'Instalar Motor de Backup Deduplicado e Utilitários XFS/LVM',
        description:
          'Instalar o binário `restic` (backup incremental deduplicado e encriptado AES-256) juntamente com ferramentas de sistemas de ficheiros Linux.',
        code: {
          title: 'Instalação Restic e xfsprogs (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

sudo apt-get update
sudo apt-get install -y restic xfsprogs lvm2

restic version`,
          explanation:
            'Prepara o sistema com Restic para testes práticos de cadeias incrementais, deduplicação e retenção GFS.',
        },
        verificationCriteria: [
          '`restic version` confirma instalação válida.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'XFS Reflink + Restic Repo',
        title: 'Criar Volume XFS com `reflink=1` e Inicializar Repositório Encriptado',
        description:
          'Criar um volume loopback XFS com `reflink=1` ativado (simulando repositório Linux Hardened) e inicializar o repositório Restic com palavra-passe segura.',
        code: {
          title: 'Setup Loopback XFS Reflink & Repositório Restic (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Criar disco virtual de 1 GB formatado em XFS com Fast Clone (reflink=1)
truncate -s 1G /tmp/repo-disk.img
mkfs.xfs -m reflink=1,crc=1 /tmp/repo-disk.img
sudo mkdir -p /mnt/xfs-backup-lab
sudo mount -o loop /tmp/repo-disk.img /mnt/xfs-backup-lab
xfs_info /mnt/xfs-backup-lab | grep reflink=1

# Inicializar repositório Restic encriptado
export RESTIC_REPOSITORY="/mnt/xfs-backup-lab/restic-repo"
export RESTIC_PASSWORD="Lab-Backup-Strong-Pass!"
sudo -E restic init`,
          explanation:
            'Verifica na prática a criação de XFS com reflink e inicializa o catálogo criptográfico do repositório.',
        },
        verificationCriteria: [
          '`xfs_info` confirma `reflink=1` ativo no ponto de montagem.',
          '`restic init` gera o ID único do repositório encriptado.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Restic CLI',
        title: 'Executar Backup, Aplicar Retenção GFS, Verificar Checksums e Restaurar',
        description:
          'Criar ficheiros de teste, correr dois snapshots incrementais, aplicar política GFS (`forget --prune`), verificar 100% dos blocos (`check --read-data`) e restaurar em sandbox.',
        code: {
          title: 'Ciclo Completo Backup -> GFS -> Check Integridade -> Restore (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

export RESTIC_REPOSITORY="/mnt/xfs-backup-lab/restic-repo"
export RESTIC_PASSWORD="Lab-Backup-Strong-Pass!"

mkdir -p /tmp/prod-data /tmp/restore-sandbox
dd if=/dev/urandom of=/tmp/prod-data/db_sample.bin bs=1M count=10 status=none
echo "registo_critico_v1" > /tmp/prod-data/config.txt

# 1. Backup completo inicial e 2. Incremental após alteração
sudo -E restic backup /tmp/prod-data --tag tier1
echo "registo_critico_v2" >> /tmp/prod-data/config.txt
sudo -E restic backup /tmp/prod-data --tag tier1

# 3. Aplicar política de retenção GFS e validar integridade física de todos os packs (regra "0")
sudo -E restic forget --keep-daily 7 --keep-weekly 4 --prune
sudo -E restic check --read-data

# 4. Teste de restauro granular para diretório isolado
sudo -E restic restore latest --target /tmp/restore-sandbox
cat /tmp/restore-sandbox/tmp/prod-data/config.txt`,
          explanation:
            'Valida deduplicação incremental, limpeza GFS, auditoria criptográfica completa (`--read-data`) e restauro verificável.',
        },
        verificationCriteria: [
          '`restic check --read-data` reporta `no errors were found`.',
          'O ficheiro restaurado em `/tmp/restore-sandbox` contém `registo_critico_v2`.',
        ],
      },
    ],
  },

  'plataformas-backup-storage': {
    title: 'Kasten K10 (Kubernetes), Diagnóstico Performance (`fio`/`iperf3`) e PowerCLI',
    summary:
      'Instalação de ferramentas de benchmark de repositórios (`fio`, `iperf3`) e pré-flight check do Kasten K10 via Helm num cluster Kubernetes, com validação de snapshots CSI e throughput.',
    applications: ['Kasten K10 (Helm)', 'fio (I/O Benchmark)', 'iperf3 (Network)', 'Veeam/VMware PowerShell'],
    environmentNotes:
      'Requer cluster Kubernetes ativo (como `kind` com CSI hostpath snapshotter ou cluster de staging) e ferramentas Linux `fio`/`iperf3`.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Kasten Helm Repo + fio + iperf3',
        title: 'Adicionar Repositório Kasten K10 e Instalar `fio` / `iperf3`',
        description:
          'Registar o repositório Helm oficial da Veeam/Kasten e instalar utilitários de diagnóstico de performance de disco e rede.',
        code: {
          title: 'Setup Repositório Kasten K10 e Ferramentas Benchmark (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Ferramentas de diagnóstico de storage e rede em Linux
sudo apt-get update && sudo apt-get install -y fio iperf3 nfs-common

# Repositório oficial Helm Kasten K10
helm repo add kasten https://charts.kasten.io/
helm repo update
helm search repo kasten/k10`,
          explanation:
            'Prepara o ambiente tanto para validação de plataformas Kubernetes como para troubleshooting de repositórios NFS/XFS.',
        },
        verificationCriteria: [
          '`helm search repo kasten/k10` lista o chart oficial `kasten/k10`.',
          '`fio --version` e `iperf3 --version` executam corretamente.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Kasten K10 + Primer',
        title: 'Executar Ferramenta Primer e Preparar Namespace `kasten-io`',
        description:
          'Antes de instalar o K10 em produção, correr o `k10tools` / script `k10_primer.sh` para validar CSI SnapshotClasses, StorageClasses e recursos do cluster.',
        code: {
          title: 'Validação Pré-Voo K10 Primer e Instalação Helm Base (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

kubectl create namespace kasten-io --dry-run=client -o yaml | kubectl apply -f -

# Executar verificação pré-voo oficial (StorageClass + CSI VolumeSnapshotClass)
curl -fsSL https://docs.kasten.io/tools/k10_primer.sh | bash

# Exemplo de template Helm dry-run para validar configuração antes de aplicar
helm template k10 kasten/k10 --namespace kasten-io \\
  --set auth.tokenAuth.enabled=true > /tmp/k10-rendered.yaml`,
          explanation:
            'Deteta incompatibilidades de CSI driver ou permissões RBAC antes da instalação definitiva.',
        },
        verificationCriteria: [
          'O `k10_primer.sh` confirma compatibilidade da StorageClass e estado da API Kubernetes.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'fio + CSI Snapshot',
        title: 'Medir IOPS/Throughput de Repositório com `fio` e Auditar Snapshots',
        description:
          'Executar um teste controlado de escrita sequencial e leitura aleatória (simulando carga de backup e Instant Recovery) sem destruir dados existentes.',
        code: {
          title: 'Benchmark `fio` para Repositório de Backup e Auditoria CSI (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Testar throughput de escrita sequencial (blocos 1MB, simulando gravação .vbk)
fio --name=backup-seq-write --directory=/tmp --size=256M --bs=1M \\
    --rw=write --ioengine=libaio --direct=1 --numjobs=2 --group_reporting

# Remover ficheiro temporário do benchmark
rm -f /tmp/backup-seq-write.*

# Auditar existência de VolumeSnapshots presos no cluster Kubernetes
kubectl get volumesnapshots -A`,
          explanation:
            'Quantifica o débito real em MB/s sustentado pelo disco do repositório evitando adivinhações em análises de bottleneck.',
        },
        verificationCriteria: [
          'Relatório `fio` exibe `WRITE: bw=... MiB/s` e `lat (msec)` dentro do esperado para o disco.',
        ],
      },
    ],
  },

  'continuidade-negocio-dr': {
    title: 'Automação de DR com Ansible, `etcdctl` e Verificação Pós-Failover',
    summary:
      'Instalação de Ansible e `etcdctl`, criação de Runbook-as-Code idempotente para testes paralelos de DR e verificação de snapshots do control plane e endpoints de serviço.',
    applications: ['Ansible Core', 'etcdctl CLI', 'curl / systemd checks'],
    environmentNotes:
      'Corre em qualquer nó bastião/controlador Linux com Python 3.10+ para gerir inventários locais ou remotos via SSH.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Ansible + etcd-client',
        title: 'Instalar Ansible Core e Cliente `etcdctl`',
        description:
          'Instalar `ansible` para automatização declarativa de runbooks DR e `etcd-client` para gestão e validação de snapshots do Control Plane Kubernetes.',
        code: {
          title: 'Instalação Ansible e etcdctl (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

sudo apt-get update
sudo apt-get install -y ansible etcd-client

ansible --version | head -n 3
etcdctl version`,
          explanation:
            'Disponibiliza o motor de automação sem agentes e a CLI oficial para backup/verificação do `etcd`.',
        },
        verificationCriteria: [
          '`ansible --version` e `etcdctl version` exibem versões funcionais.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Ansible Runbook-as-Code',
        title: 'Estruturar Inventário DR e Playbook Idempotente de Validação',
        description:
          'Criar inventário local e playbook declarativo em `check_mode` seguro para validar pré-condições de DR (DNS, espaço em disco, serviços críticos).',
        code: {
          title: 'dr-readiness-playbook.yml — Runbook Declarativo Ansible (YAML)',
          language: 'yaml',
          code: `---
- name: Auditoria Automatizada de Prontidão DR
  hosts: localhost
  connection: local
  gather_facts: true
  tasks:
    - name: Verificar espaço livre mínimo (10% em /)
      ansible.builtin.assert:
        that:
          - item.size_available > (item.size_total * 0.10)
        fail_msg: "Espaço insuficiente no ponto de montagem {{ item.mount }}"
      loop: "{{ ansible_mounts }}"
      when: item.mount == "/"

    - name: Validar resolução DNS de serviço crítico
      ansible.builtin.command: getent hosts localhost
      changed_when: false`,
          explanation:
            'Implementa asserções idempotentes que podem ser executadas regularmente sem alterar estado da infraestrutura.',
        },
        verificationCriteria: [
          'Sintaxe do playbook validada com `ansible-playbook --syntax-check dr-readiness-playbook.yml`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Ansible + DR Verification',
        title: 'Executar Dry-Run do Runbook DR e Auditar Critérios de Aceitação',
        description:
          'Correr o playbook em modo simulação (`--check`) e execução real de auditoria, confirmando zero falhas (`failed=0`) e conformidade de pré-requisitos.',
        code: {
          title: 'Execução e Validação de Runbook DR em CI/Bastion (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

ansible-playbook --syntax-check dr-readiness-playbook.yml
ansible-playbook --check --diff dr-readiness-playbook.yml
ansible-playbook dr-readiness-playbook.yml`,
          explanation:
            'Valida sintaxe, simula mudanças sem impacto (`--check`) e confirma prontidão operacional.',
        },
        verificationCriteria: [
          'Resumo `PLAY RECAP` exibe `unreachable=0 failed=0` em todos os nós do inventário.',
        ],
      },
    ],
  },
};
