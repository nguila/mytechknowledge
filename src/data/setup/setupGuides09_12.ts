import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuides09_12: Record<string, ModuleSetupGuide> = {
  docker: {
    title: 'Docker Engine, Compose v2, BuildKit e Scanner Trivy',
    summary:
      'Instalação oficial do Docker Engine e Docker Compose v2, hardening do daemon (`/etc/docker/daemon.json`) e testes de build multi-stage + scan de CVEs.',
    overviewExplanation:
      'Este laboratório ensina a instalar o motor de contentores Docker com práticas de segurança de produção: rotação automática de logs para evitar discos cheios, bloqueio de elevação de privilégios, verificação de vulnerabilidades em imagens com o scanner Trivy e isolamento de rede entre contentores.',
    applications: ['Docker Engine (CE)', 'Docker Compose v2', 'Docker Buildx', 'Aqua Trivy'],
    environmentNotes:
      'Recomendado Ubuntu/Debian 64-bit, WSL2 ou Docker Desktop (macOS/Windows). Os exemplos simples locais funcionam em qualquer ambiente com Docker instalado.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Docker Engine + Trivy',
        title: 'Instalar Docker Engine Oficial e Scanner de Segurança Trivy',
        whatIsIt:
          'Instala o Docker Engine com suporte nativo a BuildKit e Compose v2, adiciona o seu utilizador ao grupo `docker` (para correr sem `sudo`) e instala o `trivy` para detetar vulnerabilidades conhecidas (CVEs) em imagens antes de publicar.',
        description:
          'Instalar `docker-ce`, plugins `buildx` e `compose` a partir do repositório oficial Docker, além do binário `trivy` para análise de vulnerabilidades.',
        prerequisites: ['Sistema Ubuntu/Debian ou WSL2 com `curl` e privilégios `sudo`'],
        code: {
          title: 'Instalação Docker Engine & Trivy (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Script oficial para laboratório / servidor Ubuntu/Debian
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"

# Instalar Trivy para scan de vulnerabilidades em imagens OCI
curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | \\
  sudo sh -s -- -b /usr/local/bin

docker --version && docker compose version && trivy --version | head -n 1`,
          explanation:
            'Configura Docker Engine com BuildKit e Compose v2 nativos e disponibiliza `trivy` no PATH.',
        },
        howToRun: [
          'Execute os comandos acima no terminal Linux.',
          'Feche e volte a abrir o terminal (ou corra `newgrp docker`) para aplicar o grupo `docker`.',
          'Verifique as versões instaladas com `docker --version` e `trivy --version`.',
        ],
        expectedOutput: `Docker version 27.4.1, build b9d17ea
Docker Compose version v2.31.0
Version: 0.58.1`,
        verificationCriteria: [
          '`docker version` e `docker compose version` exibem versões servidor/cliente válidas.',
          '`trivy --version` responde sem erros.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Docker Daemon',
        title: 'Configurar Rotação de Logs, Live Restore e Segurança em `daemon.json`',
        whatIsIt:
          'Por omissão, logs infinitos de contentores podem encher 100% do disco do servidor. Este ficheiro limita os logs a 250 MB por contentor (5 ficheiros × 50 MB), ativa `live-restore` (atualizações do Docker sem parar contentores) e impede escalada de privilégios.',
        description:
          'Impedir enchimento do disco por logs não rotativos, ativar `live-restore` e bloquear elevação de privilégios por omissão.',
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
        howToRun: [
          'Guarde este JSON em `/etc/docker/daemon.json` usando `sudo nano /etc/docker/daemon.json` ou `sudo tee`.',
          'Aplique a configuração reiniciando o serviço: `sudo systemctl restart docker`.',
          'Confirme que o daemon leu as definições: `docker info | grep -E "Logging Driver|Live Restore"`.',
        ],
        expectedOutput: ` Logging Driver: json-file
 Live Restore Enabled: true`,
        verificationCriteria: [
          '`docker info` reflete `Logging Driver: json-file` e `Live Restore Enabled: true`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Buildx + Trivy + Compose',
        title: 'Varrer CVEs com Trivy e Testar Isolamento de Rede `--internal`',
        whatIsIt:
          'Executa um scan automático à imagem `alpine:3.21` exigindo zero falhas críticas e cria uma rede Docker totalmente isolada (`--internal`) para provar que dois contentores conseguem comunicar entre si pelo nome DNS sem acesso à internet.',
        description:
          'Confirmar ausência de vulnerabilidades críticas via Trivy e testar resolução DNS interna em rede privada `--internal`.',
        code: {
          title: 'Testes de Segurança e Rede Docker (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# 1. Scan de imagem base antes do deploy (falha com código 1 se encontrar CRITICAL)
trivy image --severity HIGH,CRITICAL --exit-code 1 alpine:3.21

# 2. Criar rede interna sem acesso à internet e testar resolução DNS entre contentores
docker network create --driver bridge --internal lab-internal-net
docker run -d --rm --name db-sim --network lab-internal-net alpine:3.21 sleep 60
docker run --rm --network lab-internal-net alpine:3.21 ping -c 2 db-sim
docker stop db-sim && docker network rm lab-internal-net`,
          explanation:
            'Verifica funcionamento do DNS interno Docker e ausência de CVEs críticos na imagem base.',
        },
        howToRun: [
          'Execute os comandos no terminal.',
          'Observe o relatório limpo do `trivy` e a resposta do `ping` ao nome `db-sim`, seguido da limpeza automática da rede.',
        ],
        expectedOutput: `alpine:3.21 (alpine 3.21.0)
Total: 0 (HIGH: 0, CRITICAL: 0)

PING db-sim (172.19.0.2): 56 data bytes
64 bytes from 172.19.0.2: seq=0 ttl=64 time=0.092 ms
64 bytes from 172.19.0.2: seq=1 ttl=64 time=0.071 ms`,
        verificationCriteria: [
          '`trivy image` devolve exit code `0` e `Total: 0 (HIGH: 0, CRITICAL: 0)`.',
          'O ping por nome de contentor (`db-sim`) resolve e responde dentro da rede `--internal`.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'docker-local-nonroot-health',
        title: 'Construir Imagem Non-Root com HEALTHCHECK em 30 Segundos',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Um exercício simples e seguro que cria um pequeno servidor web Python dentro de um contentor sem privilégios root (`USER appuser`) e com verificação automática de saúde (`HEALTHCHECK`), provando que a app está saudável e isolada.',
        requirements: 'Apenas Docker ativo.',
        code: {
          title: 'Dockerfile — Contentor Seguro Non-Root + Healthcheck',
          language: 'dockerfile',
          code: `FROM python:3.12-alpine
RUN adduser -D appuser
WORKDIR /app
RUN echo "OK - Tech Knowledge Lab" > index.html
USER appuser
EXPOSE 8080
HEALTHCHECK --interval=5s --timeout=2s --retries=3 \\
  CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1
CMD ["python3", "-m", "http.server", "8080"]`,
          explanation:
            'Executa a aplicação sem privilégios administrativos (`appuser`) e expõe estado `healthy` nativo no `docker ps`.',
        },
        howToRun: [
          'Crie uma pasta `mkdir docker-lab && cd docker-lab` e guarde o conteúdo acima num ficheiro chamado `Dockerfile`.',
          'Construa e arranque: `docker build -t app-segura:v1 . && docker run -d --name demo-app -p 8080:8080 app-segura:v1`.',
          'Aguarde 6 segundos e confirme utilizador e saúde: `docker exec demo-app id && docker inspect --format "{{.State.Health.Status}}" demo-app`.',
          'Teste com `curl http://localhost:8080` e apague no fim com `docker rm -f demo-app`.',
        ],
        expectedOutput: `uid=1000(appuser) gid=1000(appuser) groups=1000(appuser)
healthy
OK - Tech Knowledge Lab`,
      },
      {
        id: 'docker-local-limits-stats',
        title: 'Limitar CPU e Memória de um Contentor e Medir com `docker stats`',
        difficulty: 'Iniciante',
        estimatedTime: '~1 min',
        whatIsIt:
          'Mostra como impedir que um único contentor consuma toda a memória do seu portátil ou servidor, definindo `--memory=64m` e `--cpus=0.5` diretamente na linha de comandos.',
        requirements: 'Apenas Docker ativo.',
        code: {
          title: 'limites_docker.sh — Execução com Cgroups Limitados',
          language: 'bash',
          code: `docker run -d --rm --name worker-limitado --memory=64m --cpus="0.5" alpine:3.21 sleep 30
docker stats --no-stream worker-limitado
docker stop worker-limitado`,
          explanation:
            'Usa `cgroups` via flags simples para impor teto rígido de 64 MB de RAM e meio núcleo de CPU.',
        },
        howToRun: [
          'Execute as três linhas acima no terminal.',
          'Observe na coluna `MEM USAGE / LIMIT` o teto exato de `64MiB`.',
        ],
        expectedOutput: `CONTAINER ID   NAME              CPU %     MEM USAGE / LIMIT   MEM %
a4f9c2e81b01   worker-limitado   0.00%     612KiB / 64MiB      0.93%`,
      },
    ],
  },

  kubernetes: {
    title: 'Cluster Kubernetes Local (kind + kubectl + Helm + CNI Calico)',
    summary:
      'Instalação de `kubectl`, `helm` e `kind` com suporte real a NetworkPolicies, aplicando Pod Security Standards (`restricted`) e validação de deployments.',
    overviewExplanation:
      'Este laboratório permite criar um cluster Kubernetes completo multi-nó (1 Control Plane + 2 Workers) dentro do seu próprio computador usando `kind`. Vai instalar a rede Calico para suportar políticas Zero Trust (`NetworkPolicy`) e comprovar que o cluster rejeita contentores inseguros com privilégios root.',
    applications: ['kubectl', 'kind (Kubernetes in Docker)', 'Helm v3', 'Calico CNI'],
    environmentNotes:
      'Requer Docker Engine ativo com mínimo de 4 vCPU e 6 GB de RAM disponíveis para o cluster `kind`. Os exemplos simples funcionam com `kubectl` ou Docker Desktop Kubernetes.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'kubectl + kind + Helm',
        title: 'Instalar Binários Oficiais `kubectl`, `kind` e `helm`',
        whatIsIt:
          'Instala as três ferramentas fundamentais de quem opera Kubernetes: `kubectl` (para comunicar com a API do cluster), `kind` (para criar clusters Kubernetes dentro de contentores Docker locais) e `helm` (gestor de pacotes/charts).',
        description:
          'Instalar a CLI oficial Kubernetes, o orquestrador de clusters locais `kind` e o gestor de pacotes `helm`.',
        prerequisites: ['Docker Engine ativo', '`curl` e `sudo` disponíveis em Linux x86_64'],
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

curl -fsSL https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
kubectl version --client && kind version && helm version --short`,
          explanation:
            'Instala versões estáveis verificadas diretamente das fontes oficiais.',
        },
        howToRun: [
          'Execute os comandos no terminal Linux/WSL2 (em macOS pode usar `brew install kubectl kind helm`).',
          'Confirme que os três comandos imprimem a versão respetiva.',
        ],
        expectedOutput: `Client Version: v1.32.0
kind v0.26.0 go1.23.4 linux/amd64
v3.16.4+g123456`,
        verificationCriteria: [
          '`kubectl version --client`, `kind version` e `helm version` executam com sucesso.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'kind + Calico + PSS',
        title: 'Criar Cluster Multi-Nó Sem CNI Padrão e Instalar Calico',
        whatIsIt:
          'A rede padrão do `kind` não aplica regras de firewall entre Pods (`NetworkPolicy`). Ao desativar a rede padrão (`disableDefaultCNI: true`) e instalar o Calico, o cluster passa a suportar isolamento Zero Trust real.',
        description:
          'Desativar `kindnet` e instalar Calico CNI para habilitar isolamento de rede real em cluster de 3 nós.',
        code: {
          title: 'Provisionamento Cluster Multi-Nó + Calico (Bash + YAML)',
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
        howToRun: [
          'Execute o script acima no terminal (demora cerca de 1 a 2 minutos a arrancar os 3 nós).',
          'Aguarde todos os nós ficarem prontos com: `kubectl wait --for=condition=Ready nodes --all --timeout=180s`.',
          'Liste os nós com `kubectl get nodes`.',
        ],
        expectedOutput: `NAME                   STATUS   ROLES           AGE   VERSION
tk-lab-control-plane   Ready    control-plane   95s   v1.32.0
tk-lab-worker          Ready    <none>          75s   v1.32.0
tk-lab-worker2         Ready    <none>          75s   v1.32.0`,
        verificationCriteria: [
          '`kubectl get nodes` lista todos os 3 nós no estado `Ready`.',
          'Pods em `kube-system` (`calico-node`, `coredns`) estão `Running`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'kubectl + PSS + NetworkPolicy',
        title: 'Validar Pod Security Standard e Permissões RBAC',
        whatIsIt:
          'Aplica a política de segurança mais restritiva do Kubernetes (`restricted`) num namespace e tenta correr um Pod root inseguro de propósito para comprovar que o Admission Controller bloqueia a tentativa na hora.',
        description:
          'Criar namespace com `pod-security.kubernetes.io/enforce: restricted` e confirmar rejeição de pods privilegiados + auditoria RBAC.',
        code: {
          title: 'Teste de Admissão Security Standard & RBAC (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

kubectl create namespace payments-test --dry-run=client -o yaml | kubectl apply -f -
kubectl label namespace payments-test pod-security.kubernetes.io/enforce=restricted --overwrite

# Testar que o cluster bloqueia execução root insegura (esperado ser rejeitado!)
if kubectl run bad-pod -n payments-test --image=nginx:alpine 2>/dev/null; then
  echo "ERRO: Pod não-compliant foi aceite!" && exit 1
else
  echo "OK: Pod inseguro bloqueado corretamente pelo Pod Security Standard 'restricted'."
fi

# Confirmar permissões mínimas da ServiceAccount default
kubectl auth can-i delete deployments --as=system:serviceaccount:payments-test:default -n payments-test || true`,
          explanation:
            'Comprova em cluster real que políticas `restricted` bloqueiam contentores root inseguros logo na admissão.',
        },
        howToRun: [
          'Com o cluster `tk-lab` ativo, execute os comandos acima.',
          'Quando terminar o laboratório, apague o cluster para libertar RAM com `kind delete cluster --name tk-lab`.',
        ],
        expectedOutput: `namespace/payments-test created
namespace/payments-test labeled
OK: Pod inseguro bloqueado corretamente pelo Pod Security Standard 'restricted'.
no`,
        verificationCriteria: [
          'Output confirma bloqueio do `bad-pod` pelo PodSecurity admission plugin.',
          '`kubectl auth can-i delete deployments` para a conta `default` devolve `no`.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'k8s-local-deploy-portforward',
        title: 'Lançar Deployment Nginx, Expor Service e Testar Localmente via `port-forward`',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'O fluxo mais comum do dia a dia em Kubernetes: cria um Deployment com 2 réplicas de Nginx, expõe-no internamente via Service ClusterIP e cria um túnel temporário (`port-forward`) para aceder ao serviço a partir de `http://localhost:8085`.',
        requirements: 'Qualquer cluster local ativo (`kind`, `minikube` ou Docker Desktop Kubernetes) + `kubectl`.',
        code: {
          title: 'deploy_simples_k8s.sh — Deployment + Service + Port-Forward',
          language: 'bash',
          code: `kubectl create deployment web-demo --image=nginx:alpine --replicas=2
kubectl expose deployment web-demo --port=80 --target-port=80
kubectl rollout status deployment/web-demo
kubectl get pods -l app=web-demo -o wide

# Em seguida, abrir túnel local para testar no browser/curl:
# kubectl port-forward service/web-demo 8085:80`,
          explanation:
            'Executa todo o ciclo de publicação de um serviço web em 4 comandos declarativos simples.',
        },
        howToRun: [
          'Execute as 4 primeiras linhas no terminal.',
          'Num terminal, corra `kubectl port-forward service/web-demo 8085:80`.',
          'Noutro terminal, teste com `curl -I http://localhost:8085`.',
          'Limpe com `kubectl delete service web-demo && kubectl delete deployment web-demo`.',
        ],
        expectedOutput: `deployment.apps/web-demo created
service/web-demo exposed
deployment "web-demo" successfully rolled out
NAME                        READY   STATUS    RESTARTS   AGE
web-demo-7c8d9f5b6-abc12    1/1     Running   0          8s
web-demo-7c8d9f5b6-xyz34    1/1     Running   0          8s`,
      },
      {
        id: 'k8s-local-yaml-dryrun',
        title: 'Validar Manifestos YAML Kubernetes Offline (`--dry-run=client`)',
        difficulty: 'Iniciante',
        estimatedTime: '~1 min',
        whatIsIt:
          'Permite gerar um manifesto YAML limpo e validar a sua estrutura localmente sem alterar nada no cluster real — ótimo para criar ficheiros iniciais ou testar alterações antes de fazer commit.',
        requirements: 'Apenas o binário `kubectl` (não precisa de cluster ligado se usar `--dry-run=client`).',
        code: {
          title: 'gerar_manifesto_k8s.sh — Criação e Validação Local sem Impacto',
          language: 'bash',
          code: `kubectl create deployment api-pagamentos \\
  --image=nginx:1.27-alpine \\
  --replicas=3 \\
  --dry-run=client -o yaml > deployment-api.yaml

head -n 20 deployment-api.yaml`,
          explanation:
            'Gera instantaneamente um ficheiro YAML válido pronto a editar com limites de recursos e probes.',
        },
        howToRun: [
          'Execute o comando `kubectl create ... --dry-run=client -o yaml > deployment-api.yaml`.',
          'Inspecione o ficheiro gerado com `cat deployment-api.yaml`.',
        ],
        expectedOutput: `apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: api-pagamentos
  name: api-pagamentos
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api-pagamentos`,
      },
    ],
  },

  'devops-cicd': {
    title: 'Tooling IaC & DevSecOps (Terraform + Gitleaks + Pre-commit)',
    summary:
      'Instalação do ecossistema DevOps/GitOps, configuração de pre-commit anti-segredos e validação automatizada de planos Terraform e deteção de drift.',
    overviewExplanation:
      'Este laboratório mostra como testar Infraestrutura como Código (Terraform) e segurança de pipelines (DevSecOps) sem gastar dinheiro na cloud. Vai criar recursos locais reais geridos pelo Terraform, detetar alterações manuais externas (*drift detection*) e configurar verificações automáticas antes de cada `git commit`.',
    applications: ['Terraform CLI', 'Pre-commit', 'Gitleaks'],
    environmentNotes:
      'Compatível com Linux/macOS/WSL2; não exige nenhuma conta AWS/Azure/GCP porque utiliza o provider oficial `hashicorp/local`.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Terraform + Pre-Commit',
        title: 'Instalar Terraform CLI e Framework Pre-commit',
        whatIsIt:
          'Instala o binário oficial do Terraform a partir do repositório verificado da HashiCorp e o framework Python `pre-commit` (que corre linters e scanners de segredos automaticamente sempre que faz `git commit`).',
        description:
          'Instalar Terraform oficial verificado por GPG e o gestor de hooks Git `pre-commit`.',
        prerequisites: ['Ubuntu/Debian ou WSL2 com `pip` e `sudo`'],
        code: {
          title: 'Instalação Stack DevSecOps (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Terraform via repositório HashiCorp (Ubuntu/Debian)
sudo apt-get update && sudo apt-get install -y gnupg software-properties-common curl
curl -fsSL https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp.gpg
echo "deb [signed-by=/usr/share/keyrings/hashicorp.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | \\
  sudo tee /etc/apt/sources.list.d/hashicorp.list
sudo apt-get update && sudo apt-get install -y terraform

# Pre-commit framework em Python
pip install pre-commit
terraform version && pre-commit --version`,
          explanation:
            'Disponibiliza Terraform oficial verificado por GPG e gestor `pre-commit`.',
        },
        howToRun: [
          'Execute os comandos no terminal Linux/WSL2 (em macOS use `brew install terraform pre-commit`).',
          'Confirme que `terraform version` e `pre-commit --version` respondem sem erros.',
        ],
        expectedOutput: `Terraform v1.10.3
pre-commit 4.0.1`,
        verificationCriteria: [
          '`terraform version` e `pre-commit --version` executam sem erros.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Terraform Local Provider',
        title: 'Configurar Projeto Terraform Local Reproduzível (`main.tf`)',
        whatIsIt:
          'Define um projeto Terraform mínimo que usa o provider `hashicorp/local` para criar e gerir um ficheiro no seu disco como se fosse um recurso de infraestrutura — permitindo testar `init`, `plan`, `apply` e `state` sem conta Cloud.',
        description:
          'Criar um módulo Terraform mínimo com `required_version` fixado e inicializar o `.terraform.lock.hcl`.',
        code: {
          title: 'main.tf — Infraestrutura Local com Terraform (HCL)',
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
        howToRun: [
          'Crie uma pasta `mkdir tf-local-lab && cd tf-local-lab`.',
          'Guarde o código HCL acima num ficheiro `main.tf`.',
          'Execute `terraform init` para descarregar o plugin local e gerar o lockfile.',
        ],
        expectedOutput: `Initializing the backend...
Initializing provider plugins...
- Finding hashicorp/local versions matching "~> 2.5"...
- Installing hashicorp/local v2.5.2...
Terraform has been successfully initialized!`,
        verificationCriteria: [
          '`terraform init` descarrega o provider `hashicorp/local` e cria `.terraform.lock.hcl`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Terraform CLI',
        title: 'Executar Linting, Apply e Deteção de Drift com Exit Code 2',
        whatIsIt:
          'Aplica o plano criando `generated-env.txt`, depois simula alguém a alterar o ficheiro manualmente à mão (drift) e executa `terraform plan -detailed-exitcode`: o Terraform devolve o código `2` avisando que o estado real divergiu do código.',
        description:
          'Correr validações estáticas e testar deteção de drift alterando manualmente o recurso gerido antes do segundo `plan`.',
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
        howToRun: [
          'Dentro da pasta `tf-local-lab`, execute o script acima.',
          'Observe o código `2` no final e, se quiser limpar tudo, corra `terraform destroy -auto-approve`.',
        ],
        expectedOutput: `Success! The configuration is valid.
local_file.runbook_marker: Creating...
local_file.runbook_marker: Creation complete after 0s

  # local_file.runbook_marker must be replaced
-/+ resource "local_file" "runbook_marker" { ... }
Exit code de drift detetado (esperado 2): 2`,
        verificationCriteria: [
          'Após modificação manual do ficheiro, `terraform plan -detailed-exitcode` retorna exatamente código `2`.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'devops-local-secret-scanner',
        title: 'Scanner Local de Segredos Acidentais Antes do Commit (Python Puro)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Simula o funcionamento de ferramentas DevSecOps como o `gitleaks` ou `trufflehog`: analisa ficheiros de texto locais à procura de padrões perigosos (chaves AWS `AKIA...`, tokens privados `BEGIN PRIVATE KEY` ou passwords hardcoded) antes de submeter código para o Git.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'scan_segredos_local.py — Detetor Leve de Credenciais em Ficheiros',
          language: 'python',
          code: `import re

amostras = [
    ("config_ok.yaml", "app_port: 8080\\ndb_host: localhost"),
    ("deploy_ops.env", "AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE\\nENV=prod"),
    ("cert.pem", "-----BEGIN RSA PRIVATE KEY-----\\nMIIEpAIBAAKCAQEA..."),
]

padroes = {
    "AWS Access Key": re.compile(r"AKIA[0-9A-Z]{16}"),
    "Chave Privada PEM": re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
}

encontrados = 0
for ficheiro, conteudo in amostras:
    for nome_regra, regex in padroes.items():
        if regex.search(conteudo):
            print(f"[BLOQUEADO] {ficheiro}: detetado padrão '{nome_regra}'")
            encontrados += 1

print(f"Resumo Scan: {encontrados} segredo(s) detetado(s). Commit {'REJEITADO' if encontrados else 'APROVADO'}.")`,
          explanation:
            'Exemplifica o conceito *Shift-Left Security* detetando credenciais na máquina do programador em milissegundos.',
        },
        howToRun: [
          'Guarde como `scan_segredos_local.py`.',
          'Execute `python3 scan_segredos_local.py`.',
        ],
        expectedOutput: `[BLOQUEADO] deploy_ops.env: detetado padrão 'AWS Access Key'
[BLOQUEADO] cert.pem: detetado padrão 'Chave Privada PEM'
Resumo Scan: 2 segredo(s) detetado(s). Commit REJEITADO.`,
      },
      {
        id: 'devops-local-git-tag-semver',
        title: 'Validar SemVer e Gerar Changelog Automático Local em Git',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Cria um repositório Git temporário local com commits convencionais (`feat:`, `fix:`) e extrai automaticamente notas de release separadas por tipo — exatamente o que pipelines de CI/CD fazem ao publicar versões.',
        requirements: 'Apenas `git` instalado localmente.',
        code: {
          title: 'release_notes_local.sh — Extração Automática de Changelog Git',
          language: 'bash',
          code: `mkdir -p /tmp/demo-ci-repo && cd /tmp/demo-ci-repo
git init -q
git config user.email "dev@local.test" && git config user.name "Dev Local"
git commit --allow-empty -q -m "feat: adicionar endpoint /health"
git commit --allow-empty -q -m "fix: corrigir timeout no pool de conexoes"
git commit --allow-empty -q -m "feat: suportar exportacao CSV"

echo "=== Notas da Release v1.1.0 ==="
git log --pretty=format:"- %s (%h)"`,
          explanation:
            'Demonstra como o padrão *Conventional Commits* alimenta pipelines automáticos de versionamento e changelog.',
        },
        howToRun: [
          'Execute os comandos no terminal.',
          'No fim pode apagar a pasta temporária com `rm -rf /tmp/demo-ci-repo`.',
        ],
        expectedOutput: `=== Notas da Release v1.1.0 ===
- feat: suportar exportacao CSV (a1b2c3d)
- fix: corrigir timeout no pool de conexoes (e4f5g6h)
- feat: adicionar endpoint /health (i7j8k9l)`,
      },
    ],
  },

  'desenvolvimento-software': {
    title: 'Ambiente Profissional Python (uv/FastAPI/Redis) & Java 21 (Spring Boot)',
    summary:
      'Instalação do gestor moderno `uv` (Ruff, Mypy, Pytest), Redis local e JDK 21, configuração de qualidade estrita e testes automatizados de API com cache e resiliência.',
    overviewExplanation:
      'Este laboratório configura um ambiente moderno de desenvolvimento backend: instala o gestor ultrarrápido `uv` para criar projetos Python isolados com linter (`ruff`), verificador de tipos (`mypy`) e testes (`pytest`), além de Redis para cache e OpenJDK 21 para serviços Java.',
    applications: ['uv + FastAPI + Pytest', 'Ruff + Mypy', 'Redis Server', 'OpenJDK 21'],
    environmentNotes:
      'Funciona em Linux/macOS/WSL2; Redis pode correr localmente via Docker. Os exemplos simples locais correm apenas com Python 3 padrão.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'uv + Python + Redis + JDK 21',
        title: 'Instalar `uv`, JDK 21 e Redis em Ambiente de Desenvolvimento',
        whatIsIt:
          'Instala o `uv` (que substitui `pip` + `venv` sendo 10–100x mais rápido), o Java 21 LTS com Maven e sobe um contentor Redis em memória para testes locais de cache e rate limiting.',
        description:
          'Instalar `uv`, Java 21 LTS e subir uma instância Redis 7 local para testes integrados.',
        prerequisites: ['`curl` e Docker disponíveis'],
        code: {
          title: 'Setup Tooling Python & Java + Redis (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# 1. Instalar uv (gere versões Python, venvs e pacotes)
curl -LsSf https://astral.sh/uv/install.sh | sh

# 2. Instalar JDK 21 LTS e Maven (Ubuntu/Debian)
sudo apt-get update && sudo apt-get install -y openjdk-21-jdk maven

# 3. Subir Redis 7 local para testes de cache e idempotência
docker run -d --name dev-redis -p 6379:6379 redis:7.4-alpine
docker exec dev-redis redis-cli ping`,
          explanation:
            'Prepara as duas principais stacks backend abordadas no módulo mais o Redis para testes integrados.',
        },
        howToRun: [
          'Execute os comandos no terminal Linux/WSL2.',
          'Reinicie o terminal ou adicione `~/.local/bin` ao `PATH` se `uv` não for encontrado de imediato.',
          'Confirme `uv --version`, `java -version` e `PONG` do Redis.',
        ],
        expectedOutput: `uv 0.5.11
openjdk version "21.0.5"
PONG`,
        verificationCriteria: [
          '`uv --version`, `java -version` (21+) e `docker exec dev-redis redis-cli ping` (`PONG`) respondem com sucesso.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'FastAPI + Ruff + Mypy',
        title: 'Inicializar Projeto Python Tipado com `pyproject.toml`',
        whatIsIt:
          'Cria a estrutura limpa de um projeto API FastAPI separando dependências de execução (`fastapi`, `pydantic`, `redis`) das ferramentas de desenvolvimento (`pytest`, `ruff`, `mypy`) com um ficheiro de lock determinístico (`uv.lock`).',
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
        howToRun: [
          'Execute o bloco acima no terminal.',
          'Confirme que os imports funcionam dentro do ambiente gerido pelo `uv`: `uv run python -c "import fastapi, redis; print(\'OK\')"`.',
        ],
        expectedOutput: `Initialized project \`api-lab\`
Resolved 28 packages in 420ms
OK`,
        verificationCriteria: [
          'Ficheiro `uv.lock` gerado e `uv run python -c "import fastapi, redis"` executa sem erros.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Ruff + Mypy + Pytest',
        title: 'Correr Pipeline Local de Lint, Tipagem Estrita e Testes',
        whatIsIt:
          'Executa exatamente os mesmos 3 portões de qualidade que um servidor de CI corre antes de aprovar código: análise de estilo e bugs (`ruff`), verificação de tipos estáticos (`mypy --strict`) e bateria de testes unitários (`pytest`).',
        description:
          'Executar análise estática (`ruff` + `mypy`) e validar testes automatizados com `pytest`.',
        code: {
          title: 'Execução de Qualidade Local em Projeto Python (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

uv run ruff check .
uv run mypy --strict .
uv run pytest -v`,
          explanation:
            'Valida conformidade sintática, segurança de tipos e execução da suite automatizada antes de fazer commit.',
        },
        howToRun: [
          'Dentro da pasta `api-lab`, crie um ficheiro `tests/test_smoke.py` com `def test_ok(): assert 1 + 1 == 2`.',
          'Execute os três comandos acima por ordem.',
        ],
        expectedOutput: `All checks passed!
Success: no issues found in 2 source files
tests/test_smoke.py::test_ok PASSED                                      [100%]
1 passed in 0.04s`,
        verificationCriteria: [
          '`ruff check`, `mypy` e `pytest` concluem com zero erros/falhas.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'dev-local-circuit-breaker',
        title: 'Testar Padrão Circuit Breaker + Fallback em Python Puro',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Implementa um *Circuit Breaker* completo em menos de 40 linhas sem bibliotecas externas: após 2 falhas seguidas num serviço lento/avariado, o circuito abre (`OPEN`) e responde imediatamente com um fallback seguro sem bloquear o sistema.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'circuit_breaker_local.py — Proteção Contra Falhas em Cascata',
          language: 'python',
          code: `class SimpleCircuitBreaker:
    def __init__(self, max_failures: int = 2):
        self.failures = 0
        self.max_failures = max_failures
        self.state = "CLOSED"

    def call(self, fn):
        if self.state == "OPEN":
            return "[FALLBACK RÁPIDO] Circuito OPEN: serviço externo isolado"
        try:
            result = fn()
            self.failures = 0
            return result
        except RuntimeError as err:
            self.failures += 1
            if self.failures >= self.max_failures:
                self.state = "OPEN"
            return f"[ERRO {self.failures}/{self.max_failures}] {err} (estado={self.state})"

cb = SimpleCircuitBreaker(max_failures=2)
def servico_instavel():
    raise RuntimeError("Timeout base de dados externa")

for i in range(1, 5):
    print(f"Chamada {i}:", cb.call(servico_instavel))`,
          explanation:
            'Mostra o mecanismo que impede esgotamento de threads quando uma API terceira fica indisponível.',
        },
        howToRun: [
          'Guarde como `circuit_breaker_local.py`.',
          'Execute `python3 circuit_breaker_local.py`.',
        ],
        expectedOutput: `Chamada 1: [ERRO 1/2] Timeout base de dados externa (estado=CLOSED)
Chamada 2: [ERRO 2/2] Timeout base de dados externa (estado=OPEN)
Chamada 3: [FALLBACK RÁPIDO] Circuito OPEN: serviço externo isolado
Chamada 4: [FALLBACK RÁPIDO] Circuito OPEN: serviço externo isolado`,
      },
      {
        id: 'dev-local-api-rest-stdlib',
        title: 'API JSON Local + Teste com `curl` (Sem Instalar Pacotes)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Levanta um micro-endpoint REST em Python puro que responde em JSON na rota `/health` e permite testar pedidos HTTP reais no seu computador com `curl`.',
        requirements: 'Python 3 padrão e `curl`.',
        code: {
          title: 'mini_api.py — Endpoint HTTP JSON Local',
          language: 'python',
          code: `import json
from http.server import BaseHTTPRequestHandler, HTTPServer

class ApiHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        status = 200 if self.path == "/health" else 404
        payload = {"status": "ok", "service": "orders-api"} if status == 200 else {"error": "not_found"}
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode())

    def log_message(self, format, *args):
        pass

print("API pronta em http://127.0.0.1:8000/health (Ctrl+C para parar)")
HTTPServer(("127.0.0.1", 8000), ApiHandler).serve_forever()`,
          explanation:
            'Permite praticar testes de endpoints JSON e códigos HTTP (`200` vs `404`) em qualquer computador.',
        },
        howToRun: [
          'Guarde como `mini_api.py` e corra `python3 mini_api.py`.',
          'Noutro terminal, execute `curl -i http://127.0.0.1:8000/health`.',
          'Pare o servidor com `Ctrl+C`.',
        ],
        expectedOutput: `HTTP/1.0 200 OK
Content-Type: application/json

{"status": "ok", "service": "orders-api"}`,
      },
    ],
  },
};
