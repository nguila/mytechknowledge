import { ChapterEnrichmentMap } from './types';

export const enrichM10_12: ChapterEnrichmentMap = {
  // =========================================================================
  // MÓDULO 10 — KUBERNETES
  // =========================================================================
  'mod10-cap01': {
    extraSubtopics: [
      {
        id: 'mod10-cap01-ext01',
        title: 'Control Loop de Reconciliação e Papel Central do `etcd` e API Server',
        content: [
          'Todo o funcionamento do Kubernetes assenta em ciclos contínuos de controlo (*reconciliation loops*): o utilizador declara o estado desejado na `kube-apiserver` (persistido em `etcd`), e múltiplos *Controllers* (Deployment, Node, EndpointSlice) observam o estado atual via mecanismos *Informer/Watch* e atuam para eliminar desvios.',
          'Nenhum componente além do `kube-apiserver` comunica diretamente com o `etcd`, garantindo validação de schemas, controlo de admissão (Webhooks Mutating/Validating) e auditoria centralizada.',
        ],
      },
      {
        id: 'mod10-cap01-ext02',
        title: 'Container Runtime Interface (CRI), CNI e CSI — Os Padrões de Extensibilidade',
        content: [
          'O Kubernetes desacopla o plano de execução através de três interfaces gRPC padronizadas: **CRI** (execução de contentores via `containerd` ou `CRI-O`), **CNI** (atribuição de IPs a Pods e políticas de rede via Cilium, Calico ou Flannel) e **CSI** (provisionamento dinâmico de volumes persistentes em AWS EBS, Ceph ou NetApp).',
          'Esta arquitetura modular permite substituir completamente a camada de rede ou armazenamento sem alterar os manifestos das aplicações.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Manifesto Kubeconfig Multi-Contexto Seguro (YAML)',
        language: 'yaml',
        code: `apiVersion: v1
kind: Config
clusters:
  - name: prod-eu-west
    cluster:
      server: https://k8s-api.prod.internal:6443
      certificate-authority-data: LS0tLS1CRUdJTi...
contexts:
  - name: prod-readonly
    context:
      cluster: prod-eu-west
      namespace: payments
      user: oidc-platform-eng
current-context: prod-readonly
users:
  - name: oidc-platform-eng
    user:
      exec:
        apiVersion: client.authentication.k8s.io/v1beta1
        command: kubectl
        args: ["oidc-login", "get-token", "--oidc-issuer-url=https://sso.company.pt"]`,
        explanation:
          'Estrutura de kubeconfig corporativo usando autenticação OIDC efémera (`exec` plugin) em vez de certificados estáticos de longa duração.',
      },
    ],
  },
  'mod10-cap02': {
    extraSubtopics: [
      {
        id: 'mod10-cap02-ext01',
        title: 'Ciclo de Vida do Pod, `terminationGracePeriodSeconds` e `preStop` Hooks',
        content: [
          'Quando um Pod é terminado durante um deploy ou scale-down, o Kubernetes remove o IP do Pod dos *EndpointSlices* e envia `SIGTERM` ao contentor em paralelo. Como a propagação de regras no `kube-proxy`/Ingress pode demorar 1 a 2 segundos, pedidos em voo podem receber erros `502` se o contentor fechar imediatamente a porta.',
          'Adicionar um hook `preStop: { exec: { command: ["sh", "-c", "sleep 5"] } }` em conjunto com `terminationGracePeriodSeconds: 30` dá tempo para os balanceadores drenarem o tráfego antes do encerramento da aplicação.',
        ],
      },
      {
        id: 'mod10-cap02-ext02',
        title: 'Tipos de Services: ClusterIP, NodePort, LoadBalancer e Headless (`clusterIP: None`)',
        content: [
          'Enquanto `ClusterIP` cria um IP virtual estável balanceado por `iptables`/`IPVS`/`eBPF` para tráfego interno, um *Headless Service* (`clusterIP: None`) não faz balanceamento e devolve via DNS os IPs individuais de cada Pod — indispensável para clusters Raft/ZooKeeper, Kafka ou PostgreSQL primário/réplica.',
          'A evolução moderna do `Ingress` para tráfego L7 é a **Gateway API** (`GatewayClass`, `Gateway`, `HTTPRoute`), que separa responsabilidades entre equipa de infraestrutura e equipas de produto com suporte nativo a weighted traffic splitting.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Diagnóstico de Endpoints, DNS Interno e Eventos de Agendamento de Pods (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Verificar se o Service está realmente a encaminhar tráfego para Pods saudáveis (EndpointSlices)
kubectl get endpointslices -n payments -l kubernetes.io/service-name=checkout-svc

# Inspecionar eventos ordenados por data para diagnosticar Pods em CrashLoopBackOff ou Pending
kubectl get events -n payments --sort-by='.lastTimestamp' | tail -n 20

# Executar pod efémero de rede (debug) anexo ao namespace do cluster
kubectl run netdiag --rm -it --restart=Never --image=curlimages/curl -- \\
  curl -fsSI http://checkout-svc.payments.svc.cluster.local/healthz`,
        explanation:
          'Roteiro prático `kubectl` para verificar propagação de `EndpointSlices`, eventos recentes do namespace e conectividade DNS/HTTP interna.',
      },
    ],
  },
  'mod10-cap03': {
    extraSubtopics: [
      {
        id: 'mod10-cap03-ext01',
        title: 'Actualização Dinâmica vs. Restart de Pods (`Reloader` e Hash de Configuração)',
        content: [
          'ConfigMaps injetados via variáveis de ambiente (`envFrom`) **nunca** são atualizados automaticamente enquanto o Pod corre; já ConfigMaps montados como volumes (`volumeMounts`) atualizam os ficheiros no disco ao fim de ~60 segundos (exceto quando montados com `subPath`, que congela o ficheiro para sempre!).',
          'Para garantir reloads seguros e imutáveis em deploys GitOps, ferramentas como Helm (`checksum/config` annotation no PodTemplate) ou *Stakater Reloader* forçam um rolling restart automático do Deployment sempre que o ConfigMap ou Secret muda.',
        ],
      },
      {
        id: 'mod10-cap03-ext02',
        title: 'Gestão Segura de Segredos: External Secrets Operator e Encriptação em `etcd`',
        content: [
          'Por omissão, `Secrets` em Kubernetes são apenas codificados em Base64 (não encriptados) no `etcd`, devendo ativar-se *Encryption at Rest* via KMS no Control Plane e RBAC estrito proibindo `get`/`list` de Secrets a utilizadores comuns.',
          'Em GitOps, nunca se comita `Secret` em texto limpo no Git: utiliza-se **External Secrets Operator (ESO)** para sincronizar credenciais diretamente de cofres como HashiCorp Vault, AWS Secrets Manager ou Azure Key Vault.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Sincronização Automática com Cofre Externo via ExternalSecret (YAML)',
        language: 'yaml',
        code: `apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: orders-db-credentials
  namespace: payments
spec:
  refreshInterval: 1h
  secretStoreRef:
    name: vault-backend
    kind: ClusterSecretStore
  target:
    name: orders-db-secret
    creationPolicy: Owner
  data:
    - secretKey: DATABASE_URL
      remoteRef:
        key: secret/data/prod/payments/postgres
        property: dsn`,
        explanation:
          'Manifesto declarativo do External Secrets Operator mantendo o Secret Kubernetes sincronizado automaticamente com o HashiCorp Vault sem guardar segredos no repositório Git.',
      },
    ],
  },
  'mod10-cap04': {
    extraSubtopics: [
      {
        id: 'mod10-cap04-ext01',
        title: 'HPA vs. VPA vs. Cluster Autoscaler / Karpenter',
        content: [
          'O escalamento em Kubernetes opera em três eixos distintos: **HPA** (*Horizontal Pod Autoscaler*) ajusta o número de réplicas de Pods stateless; **VPA** (*Vertical Pod Autoscaler*) ajusta `requests` e `limits` de CPU/RAM com base no histórico real (ideal para recomendações `Off` ou cargas stateful); e **Cluster Autoscaler / Karpenter** adiciona ou remove nós físicos quando Pods ficam `Pending` por falta de capacidade.',
          'Nunca usar HPA e VPA simultaneamente sobre a mesma métrica de CPU/RAM para evitar conflito de controladores.',
        ],
      },
      {
        id: 'mod10-cap04-ext02',
        title: 'Escalonamento Baseado em Eventos com KEDA (`ScaledObject`)',
        content: [
          'Métricas de CPU/RAM reagem tarde em workers consumidores de Kafka ou RabbitMQ: um consumidor bloqueado à espera de mensagens tem 0% de CPU mesmo com 500.000 eventos acumulados na fila.',
          'O **KEDA** (*Kubernetes Event-driven Autoscaling*) escala Deployments (inclusive de `0` para `N` réplicas) diretamente com base no lag de Consumer Groups Kafka, profundidade de filas SQS ou queries PromQL.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Autoescalamento por Consumer Lag Kafka com KEDA `ScaledObject` (YAML)',
        language: 'yaml',
        code: `apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: orders-consumer-scaler
  namespace: streaming
spec:
  scaleTargetRef:
    name: orders-consumer
  minReplicaCount: 2
  maxReplicaCount: 24
  cooldownPeriod: 180
  triggers:
    - type: kafka
      metadata:
        bootstrapServers: kafka-bootstrap.kafka.svc:9092
        consumerGroup: orders-enricher-v2
        topic: orders.events.v1
        lagThreshold: "5000"`,
        explanation:
          'Manifesto KEDA escalando automaticamente o Deployment consumidor entre 2 e 24 réplicas sempre que o atraso médio por partição ultrapassar 5.000 mensagens.',
      },
    ],
  },
  'mod10-cap05': {
    diagramId: 'k8s-networkpolicy-packet',
    extraSubtopics: [
      {
        id: 'mod10-cap05-ext01',
        title: 'CoreDNS, `ndots:5` e Latência Oculta em Resolução Externa',
        content: [
          'Por omissão, o `kubelet` configura `/etc/resolv.conf` nos Pods com `options ndots:5`. Isto significa que qualquer domínio com menos de 5 pontos (como `api.stripe.com`) tenta primeiro 4 sufixos internos do cluster (`.svc.cluster.local`, `.cluster.local`, etc.) em IPv4 e IPv6 antes de resolver na internet — gerando 8 queries DNS extras por chamada!',
          'Definir `dnsConfig: { options: [{ name: ndots, value: "2" }] }` ou usar FQDN com ponto final (`api.stripe.com.`) reduz drasticamente carga no CoreDNS e latência de rede externa.',
        ],
      },
      {
        id: 'mod10-cap05-ext02',
        title: 'eBPF (Cilium) vs. iptables Clássico e Encriptação Pod-to-Pod (WireGuard)',
        content: [
          'Em clusters com milhares de Services, o modo `iptables` do `kube-proxy` avalia cadeias lineares O(N) em cada novo pacote/conexão. Implementações CNI modernas baseadas em **eBPF** (como Cilium) substituem o `kube-proxy` por tabelas hash O(1) diretamente no kernel, oferecendo ainda políticas de rede L7 (filtragem por método HTTP/path) e encriptação transparente entre nós via WireGuard.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Diagnóstico de Performance CoreDNS e Conectividade Entre Namespaces (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Verificar réplicas e logs de erro/timeout do CoreDNS no kube-system
kubectl get pods -n kube-system -l k8s-app=kube-dns
kubectl logs -n kube-system -l k8s-app=kube-dns --tail=50

# Verificar políticas de rede ativas aplicadas a um namespace alvo
kubectl get networkpolicies -n payments -o wide`,
        explanation:
          'Auditoria rápida da saúde do CoreDNS e listagem das NetworkPolicies aplicadas num namespace para triagem de falhas de comunicação entre Pods.',
      },
    ],
  },
  'mod10-cap06': {
    extraSubtopics: [
      {
        id: 'mod10-cap06-ext01',
        title: 'Probes Semânticas: Liveness Simples vs. Readiness com Dependências',
        content: [
          'Um erro grave comum consiste em verificar a conectividade da base de dados ou Redis dentro da `livenessProbe`: se a base de dados reiniciar durante 15 segundos, o Kubernetes reinicia em cascata todos os Pods aplicacionais, amplificando a indisponibilidade.',
          'A `livenessProbe` deve testar apenas se o processo não entrou em deadlock interno; a `readinessProbe` verifica se o Pod consegue servir tráfego (retirando-o temporariamente dos Services sem matar o contentor); e a `startupProbe` protege arranques lentos.',
        ],
      },
      {
        id: 'mod10-cap06-ext02',
        title: 'Debug Efêmero com `kubectl debug` em Imagens Distroless',
        content: [
          'Imagens endurecidas (Distroless) não possuem shell nem ferramentas de diagnóstico, tornando impossível usar `kubectl exec -it pod -- sh`.',
          'O comando `kubectl debug -it <pod> --image=busybox --target=<container>` injeta um *ephemeral container* que partilha o namespace de processos e rede do contentor alvo em execução sem o reiniciar nem alterar a imagem em produção.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inspeção de Consumo em Tempo Real (`kubectl top`) e Debug com Contentor Efémero (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Consultar consumo instantâneo de CPU/RAM vs. pedidos nos nós e Pods
kubectl top nodes
kubectl top pods -n payments --sort-by=memory

# Anexar contentor efémero de diagnóstico a um Pod Distroless sem shell
kubectl debug -it pod/checkout-api-7d9b8 -n payments \\
  --image=nicolaka/netshoot --target=checkout-api`,
        explanation:
          'Comandos essenciais de observabilidade imediata e debugging avançado sem reiniciar Pods nem comprometer imagens minimalistas de produção.',
      },
    ],
  },
  'mod10-cap07': {
    extraSubtopics: [
      {
        id: 'mod10-cap07-ext01',
        title: 'Volume Expansion Dinâmica e ReadWriteOnce vs. ReadWriteMany (RWX)',
        content: [
          'Volumes baseados em disco de bloco (AWS EBS, Azure Disk, Ceph RBD) suportam apenas `ReadWriteOnce (RWO)` — montagem num único nó simultâneo —, pelo que escalar um Deployment para múltiplas réplicas montando o mesmo PVC RWO causa falha `Multi-Attach error`.',
          'Workloads partilhados por vários nós exigem `ReadWriteMany (RWX)` via NFS/EFS/CephFS ou, preferencialmente, migração de ficheiros partilhados para Object Storage S3/Blob.',
        ],
      },
      {
        id: 'mod10-cap07-ext02',
        title: 'CronJobs Seguros: `concurrencyPolicy`, `startingDeadlineSeconds` e Histórico',
        content: [
          'Sem `concurrencyPolicy: Forbid` (ou `Replace`), um CronJob cuja execução ultrapasse o intervalo de agendamento lança execuções paralelas que competem pelos mesmos dados.',
          'Definir `successfulJobsHistoryLimit: 3` e `failedJobsHistoryLimit: 3` evita acumulação de centenas de Pods antigos `Completed` no cluster.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de PVCs, StorageClasses e Jobs Falhados via `kubectl` (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Verificar estado de ligação (Bound/Pending) e capacidade dos PVCs
kubectl get pvc -A -o custom-columns='NS:.metadata.namespace,NAME:.metadata.name,STATUS:.status.phase,VOL:.spec.volumeName,CAP:.status.capacity.storage,SC:.spec.storageClassName'

# Listar Jobs em falha para triagem operacional
kubectl get jobs -A --field-selector status.successful=0`,
        explanation:
          'Diagnóstico transversal de armazenamento persistente e jobs periódicos em todo o cluster.',
      },
    ],
  },
  'mod10-cap08': {
    diagramId: 'db-expand-contract',
    extraSubtopics: [
      {
        id: 'mod10-cap08-ext01',
        title: 'Blue-Green vs. Canary Progressivo com Argo Rollouts',
        content: [
          'O `Deployment` nativo do Kubernetes suporta apenas `RollingUpdate` e `Recreate`, sem análise automática de métricas de negócio nem divisão percentual fina de tráfego HTTP.',
          'Controladores como **Argo Rollouts** ou **Flagger** substituem o Deployment para implementar *Blue-Green* ou *Canary* (ex.: 5% -> 25% -> 50% -> 100%) integrado ao Ingress/Gateway, executando rollback automático em segundos se a taxa de erros HTTP 5xx no Prometheus subir.',
        ],
      },
      {
        id: 'mod10-cap08-ext02',
        title: 'Compatibilidade de Base de Dados (Expand-Contract) Durante Rolling Updates',
        content: [
          'Durante um `RollingUpdate`, versões antiga (v1) e nova (v2) da aplicação correm em paralelo ligadas à mesma base de dados. Se uma migração de schema apagar ou renomear uma coluna antes de todos os Pods v1 terminarem, ocorrerão falhas imediatas.',
          'O padrão *Expand-and-Contract* exige aplicar primeiro alterações retrocompatíveis (adicionar coluna nova), fazer deploy da aplicação v2, e só numa release posterior remover a coluna antiga.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Gestão Operacional de Rollout, Pausa, Histórico e Rollback Instantâneo (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Acompanhar progresso do rollout em tempo real com timeout de segurança
kubectl rollout status deployment/checkout-api -n payments --timeout=180s

# Consultar histórico de revisões e reverter imediatamente em caso de degradação
kubectl rollout history deployment/checkout-api -n payments
kubectl rollout undo deployment/checkout-api -n payments`,
        explanation:
          'Comandos padrão de verificação de deploy e recuperação imediata via histórico de ReplicaSets mantido pelo Deployment.',
      },
    ],
  },
  'mod10-cap09': {
    extraSubtopics: [
      {
        id: 'mod10-cap09-ext01',
        title: 'Prioridade de Pods (`PriorityClass`) e Preemption em Escassez de Recursos',
        content: [
          'Quando um nó cai e a capacidade restante do cluster é insuficiente para reagendar todos os Pods, o `kube-scheduler` decide quem fica em `Pending` e quem pode expulsar outros Pods com base em `PriorityClass`.',
          'Atribuir classes elevadas (`system-cluster-critical`, `business-tier-1`) a proxies de entrada, DNS e serviços financeiros garante que cargas batch ou ambientes de teste sejam desalojados primeiro.',
        ],
      },
      {
        id: 'mod10-cap09-ext02',
        title: 'Anti-Afinidade entre Zonas (`topologySpreadConstraints`) vs. `podAntiAffinity`',
        content: [
          'Enquanto `podAntiAffinity` rígido (`requiredDuringScheduling`) com apenas 3 zonas impede agendar uma 4.ª réplica, `topologySpreadConstraints` com `maxSkew: 1` distribui uniformemente qualquer número de réplicas (por exemplo, 2+2+2 ou 3+2+2) pelas Zonas de Disponibilidade.',
          'Combinado com um `PodDisruptionBudget (PDB)` (`minAvailable` ou `maxUnavailable`), protege as aplicações durante manutenções planeadas (`kubectl drain`).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Definição de `PriorityClass` Crítica e Drenagem Segura de Nó em Manutenção (YAML + Bash)',
        language: 'yaml',
        code: `apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: business-tier-1
value: 1000000
globalDefault: false
preemptionPolicy: PreemptLowerPriority
description: "Serviços transacionais críticos que não podem ser desalojados por cargas batch."`,
        explanation:
          'Declaração de `PriorityClass` para proteger serviços críticos em situações de contenção severa de capacidade no cluster.',
      },
    ],
  },
  'mod10-cap10': {
    extraSubtopics: [
      {
        id: 'mod10-cap10-ext01',
        title: 'Agendadores Especializados em Lote (Volcano / Yunikorn) e Gang Scheduling',
        content: [
          'O agendador padrão do Kubernetes agenda Pod a Pod. Num cluster partilhado por 10 jobs Spark, dois jobs podem ocupar metade dos executores cada um e bloquear mutuamente em deadlock por falta de memória para arrancar.',
          'Agendadores batch como **Apache YuniKorn** ou **Volcano** introduzem *Gang Scheduling* (só reserva o job se conseguir alocar Driver + mínimo de executores juntos) e filas hierárquicas justas por equipa.',
        ],
      },
      {
        id: 'mod10-cap10-ext02',
        title: 'Armazenamento Temporário Rápido (`emptyDir` NVMe) para Shuffle Spark',
        content: [
          'Em clusters Kubernetes, utilizar volumes de rede lentos ou overlay filesystem para shuffle do Spark degrada severamente etapas wide. Montar volumes locais NVMe (`local-pv` ou `emptyDir` sobre disco efémero rápido do nó) no caminho `spark.local.dir` multiplica o desempenho de I/O.',
          'Configurar `ephemeral-storage` requests e limits previne que um único executor com *spill* excessivo encha o disco do nó e provoque *DiskPressure eviction* nos outros Pods do mesmo servidor.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Fila YuniKorn e Limites de Ephemeral Storage para Spark (YAML)',
        language: 'yaml',
        code: `apiVersion: v1
kind: Pod
metadata:
  name: spark-driver-etl
  labels:
    queue: root.data-engineering
    applicationId: daily-orders-agg-20261114
spec:
  containers:
    - name: spark-kubernetes-driver
      image: registry.internal/data/spark-py:3.5.3
      resources:
        requests:
          cpu: "2"
          memory: "4Gi"
          ephemeral-storage: "10Gi"
        limits:
          memory: "4Gi"
          ephemeral-storage: "20Gi"`,
        explanation:
          'Configuração explícita de etiquetas de fila YuniKorn e cotas de `ephemeral-storage` para evitar evictions por esgotamento do disco do worker node.',
      },
    ],
  },
  'mod10-cap11': {
    extraSubtopics: [
      {
        id: 'mod10-cap11-ext01',
        title: 'Custom Resource Definitions (CRDs), Operators e Admission Webhooks',
        content: [
          'O padrão **Operator** estende a API do Kubernetes com *Custom Resource Definitions (CRDs)* e controladores dedicados que encapsulam conhecimento operacional humano (como backups automatizados, failover de PostgreSQL com CloudNativePG ou gestão de tópicos Kafka com Strimzi).',
          'Complementarmente, *ValidatingAdmissionPolicy* (CEL nativo desde K8s 1.30) ou Kyverno/OPA Gatekeeper aplicam regras corporativas no momento da criação (ex.: bloquear imagens `:latest` ou exigir etiqueta `owner`).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Validação de Permissões RBAC (`kubectl auth can-i`) e Dry-Run de Template Helm (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Testar exatamente que ações uma ServiceAccount consegue executar no namespace
kubectl auth can-i --list --as=system:serviceaccount:payments:orders-deployer -n payments

# Renderizar e validar localmente um Helm Chart contra o schema do cluster antes do upgrade
helm lint ./charts/orders-api
helm template orders-api ./charts/orders-api -f values-prod.yaml | kubectl apply --dry-run=server -f -`,
        explanation:
          'Verificação auditável de privilégios RBAC com `kubectl auth can-i` e validação server-side de templates Helm antes da aplicação em produção.',
      },
    ],
  },

  // =========================================================================
  // MÓDULO 11 — DEVOPS E CI/CD
  // =========================================================================
  'mod11-cap01': {
    extraSubtopics: [
      {
        id: 'mod11-cap01-ext01',
        title: 'As Três Maneiras de DevOps (Flow, Feedback, Continual Learning)',
        content: [
          'Popularizadas em *The Phoenix Project*, as Três Maneiras estruturam a cultura de engenharia: a *Primeira Maneira* otimiza o fluxo rápido e previsível da esquerda para a direita (Dev -> Ops -> Cliente) limitando trabalho em progresso (WIP); a *Segunda Maneira* cria ciclos curtos de feedback da direita para a esquerda (alertas e testes imediatos).',
          'A *Terceira Maneira* cultiva experimentação contínua e segurança psicológica, onde falhas são tratadas com *Blameless Post-Mortems* focados em melhorar sistemas e guardrails em vez de punir indivíduos.',
        ],
      },
      {
        id: 'mod11-cap01-ext02',
        title: 'Topologias de Equipas: Platform Engineering e Internal Developer Platforms (IDP)',
        content: [
          'Pedir a cada equipa de produto que domine Terraform, políticas de rede Kubernetes e TLS cria sobrecarga cognitiva insustentável. O paradigma *Platform Engineering* cria uma *Internal Developer Platform (IDP)* com *Golden Paths* (caminhos pavimentados de self-service).',
          'Assim, equipas de produto mantêm autonomia total "You build it, you run it" sobre templates seguros, padronizados e auditáveis.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Template Estruturado de Blameless Post-Mortem em Markdown/YAML para Auditoria',
        language: 'yaml',
        code: `incident_id: INC-2026-114
severity: SEV-1
duration_minutes: 27
impact_summary: "Degradação 502 no checkout afetando 12% das transações."
root_cause: "Ausência de hook preStop provocou queda de conexões durante rollout."
timeline:
  - "10:12 UTC: Deploy v2.8.4 iniciado via Argo CD."
  - "10:14 UTC: Alerta Burn-Rate disparado (erro > 2%)."
  - "10:19 UTC: Rollback executado para v2.8.3."
action_items:
  - id: AI-01
    description: "Adicionar preStop sleep 5s no Helm Chart base da plataforma."
    owner: platform-team
    due_date: "2026-11-21"`,
        explanation:
          'Modelo estruturado de Post-Mortem sem culpabilização focado em linha temporal objetiva, causa raiz sistémica e ações preventivas rastreáveis.',
      },
    ],
  },
  'mod11-cap02': {
    extraSubtopics: [
      {
        id: 'mod11-cap02-ext01',
        title: 'Build Once, Deploy Many e Gestão de Artefactos Imutáveis',
        content: [
          'Recompilar o código novamente na etapa de produção introduz risco de versões transitivas de dependências diferirem daquelas testadas em QA. O princípio *Build Once, Deploy Many* gera exatamente uma imagem/artefacto assinado por SHA-256 na fase de CI e injeta apenas configuração externa por ambiente.',
          'Em GitOps (Argo CD / Flux), o CI nunca aplica `kubectl apply` diretamente em produção; ele apenas atualiza a tag/digest num repositório de manifestos declarativos e o agente no cluster sincroniza o estado.',
        ],
      },
      {
        id: 'mod11-cap02-ext02',
        title: 'Autenticação Sem Segredos Estáticos via OIDC Workload Identity',
        content: [
          'Guardar chaves IAM ou service principals de longa duração nos segredos do GitHub Actions ou GitLab CI representa um risco crítico se um repositório for comprometido.',
          'Utilizar **OpenID Connect (OIDC)** permite que o runner obtenha um token JWT efémero de curta duração emitido pelo provedor CI e trocado na hora via AWS STS / GCP Workload Identity apenas para aquele repositório e branch protegido.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Sincronização Declarativa GitOps com Argo CD `Application` (YAML)',
        language: 'yaml',
        code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: payments-api-prod
  namespace: argocd
spec:
  project: commerce
  source:
    repoURL: https://git.internal/platform/k8s-manifests.git
    targetRevision: main
    path: apps/payments-api/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: payments
  syncPolicy:
    automated:
      prune: true
      selfHeal: true`,
        explanation:
          'Aplicação GitOps Argo CD com `selfHeal` e `prune` garantindo que qualquer alteração manual fora do Git no cluster seja automaticamente corrigida.',
      },
    ],
  },
  'mod11-cap03': {
    extraSubtopics: [
      {
        id: 'mod11-cap03-ext01',
        title: 'Merge Commits vs. Rebase Linear vs. Squash & Merge',
        content: [
          'Um histórico de commits caótico com dezenas de commits `"wip"` e `"fix lint"` dificulta auditorias e rollbacks. O *Squash & Merge* condensa todos os commits de um Pull Request num único commit atómico e bem descrito na branch `main`.',
          'Por outro lado, `git rebase` mantém um histórico estritamente linear antes da integração, mas **nunca** deve ser executado em branches públicas partilhadas (`main`/`develop`) porque reescreve hashes SHA-1.',
        ],
      },
      {
        id: 'mod11-cap03-ext02',
        title: 'Hooks Locais (`pre-commit`), Assinatura GPG/SSH e Gestão de `git reflog`',
        content: [
          'Integrar hooks `pre-commit` com deteção automática de segredos (`gitleaks` / `detect-secrets`) impede que chaves API entrem no histórico Git mesmo antes do primeiro commit.',
          'Em emergências locais após um `git reset --hard` acidental, `git reflog` regista todos os estados anteriores do `HEAD` durante dias, permitindo recuperar trabalho aparentemente perdido.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Pre-Commit Hooks com Gitleaks e Formatação Automática (YAML)',
        language: 'yaml',
        code: `# .pre-commit-config.yaml
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.21.2
    hooks:
      - id: gitleaks
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v5.0.0
    hooks:
      - id: check-yaml
      - id: end-of-file-fixer
      - id: detect-private-key`,
        explanation:
          'Configuração declarativa `.pre-commit-config.yaml` bloqueando localmente chaves privadas ou segredos antes de saírem da estação de trabalho.',
      },
    ],
  },
  'mod11-cap04': {
    extraSubtopics: [
      {
        id: 'mod11-cap04-ext01',
        title: 'Trunk-Based Development vs. GitFlow — Quando Usar Cada Modelo',
        content: [
          '*GitFlow* (com branches duradouras `develop`, `release/*`, `hotfix/*`) foi concebido para software empacotado com lançamentos trimestrais, mas em SaaS contínuo gera conflitos de merge custosos e atrasa integração (*merge hell*).',
          '**Trunk-Based Development (TBD)** impõe integração diária em `main` através de branches de curta duração (< 1–2 dias), combinada com *Feature Flags* e testes automatizados robustos — modelo adotado por equipas DORA de elite.',
        ],
      },
      {
        id: 'mod11-cap04-ext02',
        title: 'Merge Queues (Filas de Merge) para Prevenir Quebra Lógica em `main`',
        content: [
          'Mesmo quando dois Pull Requests A e B passam o CI isoladamente contra a versão atual de `main`, combiná-los pode quebrar a compilação ou testes sem conflito textual de Git (por exemplo, PR A altera assinatura de função e PR B chama a assinatura antiga).',
          'Uma *Merge Queue* testa especulativamente a união sequencial dos PRs aprovados contra o topo atualizado antes de avançar efetivamente o ponteiro `main`.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Regra Declarativa de Proteção de Branch via GitHub CLI / API JSON (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Auditar regras de proteção da branch 'main' (revisões obrigatórias, checks e bloqueio de force push)
gh api repos/org-name/core-api/branches/main/protection | \\
  jq '{
    enforce_admins: .enforce_admins.enabled,
    required_approvals: .required_pull_request_reviews.required_approving_review_count,
    require_code_owner: .required_pull_request_reviews.require_code_owner_reviews,
    required_checks: .required_status_checks.contexts
  }'`,
        explanation:
          'Auditoria automatizada das políticas de proteção da branch principal garantindo revisões de CODEOWNERS e checks obrigatórios ativos.',
      },
    ],
  },
  'mod11-cap05': {
    extraSubtopics: [
      {
        id: 'mod11-cap05-ext01',
        title: 'Estratégias de Rollout: Recreate, Rolling, Blue-Green, Canary e Shadow Traffic',
        content: [
          'No *Shadow Traffic* (ou *Dark Launching*), uma cópia assíncrona do tráfego real de produção é espelhada para a nova versão sem que a resposta ao utilizador dependa dela, permitindo validar desempenho real e ausência de regressões sem risco funcional.',
          '*Feature Flags* (OpenFeature / LaunchDarkly / Unleash) vão além do deploy ao permitirem ativar funcionalidades para 1% dos utilizadores internos, executar testes A/B ou desativar instantaneamente uma funcionalidade problemática (*kill switch*) sem novo deploy.',
        ],
      },
      {
        id: 'mod11-cap05-ext02',
        title: 'Análise Automática de Métricas Pós-Deploy (Kayenta / AnalysisTemplate)',
        content: [
          'Em deploys progressivos modernos, a promoção de 10% para 50% de tráfego não é um temporizador cego: o controlador consulta automaticamente métricas comparativas (latência p95, taxa de erro HTTP 5xx, uso de memória) entre a versão *baseline* e a versão *canary* usando testes estatísticos.',
          'Qualquer desvio fora da banda de tolerância dispara aborto imediato e drenagem para a versão estável.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'AnalysisTemplate Argo Rollouts Consultando Taxa de Sucesso no Prometheus (YAML)',
        language: 'yaml',
        code: `apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: success-rate-check
spec:
  args:
    - name: service-name
  metrics:
    - name: http-success-rate
      interval: 30s
      successCondition: result[0] >= 0.995
      failureLimit: 2
      provider:
        prometheus:
          address: http://prometheus-operated.monitoring:9090
          query: |
            sum(rate(http_requests_total{service="{{args.service-name}}",status!~"5.."}[2m]))
            /
            sum(rate(http_requests_total{service="{{args.service-name}}"}[2m]))`,
        explanation:
          'Template de análise automática Argo Rollouts que interrompe e reverte o canary se a taxa de sucesso HTTP cair abaixo de 99.5% por duas medições consecutivas.',
      },
    ],
  },
  'mod11-cap06': {
    extraSubtopics: [
      {
        id: 'mod11-cap06-ext01',
        title: 'Testes Flaky, Determinismo Temporal e Pirâmide vs. Troféu de Testes',
        content: [
          'Testes *flaky* (que passam e falham aleatoriamente por condições de corrida, portas TCP ocupadas ou dependência de `sleep()`) destroem a confiança dos programadores no pipeline CI. Substituir esperas fixas por polling determinístico (`eventually`) e isolar portas/esquemas por worker elimina a instabilidade.',
          'Em microserviços modernos orientados a APIs, o modelo *Testing Trophy* dá grande peso aos testes de integração com dependências reais efémeras (*Testcontainers*) complementados por testes unitários rápidos de regras puras de domínio.',
        ],
      },
      {
        id: 'mod11-cap06-ext02',
        title: 'Testes de Mutação e Testes Sintéticos de Carga (k6)',
        content: [
          'Cobertura de linhas (`code coverage > 85%`) mede apenas que o código foi executado, não se as asserções verificam o comportamento correto. Testes de mutação introduzem pequenas alterações no código para verificar se os testes falham.',
          'Adicionalmente, testes de carga em CI com ferramentas como `k6` validam regressões de latência p99 antes de alterações chegarem à produção.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Teste de Performance e Thresholds SLO Automatizado em CI com `k6` (Text/JS)',
        language: 'text',
        code: `import http from 'k6/http';
import { check } from 'k6';

export const options = {
  vus: 20,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.005'],    // Menos de 0.5% de falhas
    http_req_duration: ['p(95)<250'],   // p95 abaixo de 250ms
  },
};

export default function () {
  const res = http.get('https://staging-api.internal/v1/orders/health');
  check(res, { 'status is 200': (r) => r.status === 200 });
}`,
        explanation:
          'Script declarativo `k6` aplicável em staging dentro do pipeline CI para falhar o build automaticamente caso o p95 ultrapasse 250 ms.',
      },
    ],
  },
  'mod11-cap07': {
    extraSubtopics: [
      {
        id: 'mod11-cap07-ext01',
        title: 'Pre-Releases SemVer (`-alpha`, `-rc.1`), Metadata de Build e Política de Deprecação',
        content: [
          'No Semantic Versioning (`MAJOR.MINOR.PATCH`), sufixos pré-lançamento como `2.0.0-rc.1` têm precedência inferior a `2.0.0`, permitindo validar candidatos finais em ambientes de pré-produção sem promover prematuramente clientes que consomem a tag estável.',
          'Alterações *breaking* numa biblioteca ou API pública exigem incrementar `MAJOR`, idealmente precedidas de um ciclo `MINOR` com avisos de deprecação explícitos (`Deprecation` HTTP header / anotações no código).',
        ],
      },
      {
        id: 'mod11-cap07-ext02',
        title: 'Automação de Changelog e Releases com Release Please / Semantic Release',
        content: [
          'Ao impor *Conventional Commits* (`feat:`, `fix:`, `feat!:`), ferramentas como *Release Please* ou *Semantic Release* calculam automaticamente o próximo número SemVer, geram o `CHANGELOG.md` agrupado por funcionalidades e correções e criam a tag Git assinada sem intervenção manual sujeita a erro.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Fluxo de Geração de Versão SemVer Imutável e Etiquetas OCI em CI (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

VERSION="v2.4.0"
GIT_SHA=$(git rev-parse --short HEAD)
BUILD_DATE=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

# Construir imagem com labels padrão OCI Traceability (versão, commit e data)
docker build \\
  --label "org.opencontainers.image.version=\${VERSION}" \\
  --label "org.opencontainers.image.revision=\${GIT_SHA}" \\
  --label "org.opencontainers.image.created=\${BUILD_DATE}" \\
  -t "registry.internal/core/api:\${VERSION}" \\
  -t "registry.internal/core/api:sha-\${GIT_SHA}" .`,
        explanation:
          'Aplicação de etiquetas padronizadas `org.opencontainers.image.*` garantindo rastreabilidade direta da imagem em execução no cluster até ao commit exato no Git.',
      },
    ],
  },
  'mod11-cap08': {
    extraSubtopics: [
      {
        id: 'mod11-cap08-ext01',
        title: 'Separação por Workspaces/Diretórios, Blast Radius e `prevent_destroy`',
        content: [
          'Colocar toda a infraestrutura da empresa (VPC, clusters Kubernetes, bases de dados RDS e registos DNS) num único ficheiro `terraform.tfstate` torna cada `terraform plan` lento e amplia catastroficamente o raio de impacto (*blast radius*) de um erro humano.',
          'Separar states por camada e ambiente (`network/prod`, `database/prod`, `eks/prod`) e proteger recursos stateful críticos com `lifecycle { prevent_destroy = true }` impede eliminações acidentais de bases de dados em refatorizações.',
        ],
      },
      {
        id: 'mod11-cap08-ext02',
        title: 'Policy-as-Code para IaC (`tfsec` / `Checkov` / OPA Conftest)',
        content: [
          'Antes de aprovar o `terraform apply` num Pull Request (por exemplo via Atlantis ou Spacelift), scanners estáticos analisam o grafo HCL e o `tfplan.json` para bloquear automaticamente buckets S3 públicos, discos RDS não encriptados ou Security Groups com `0.0.0.0/0` na porta 22.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Drift e Validação Segura de Plano Terraform em CI (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

terraform fmt -check -recursive
terraform validate

# Gerar plano determinístico e verificar drift silencioso (-detailed-exitcode: 0=sem drift, 2=alterações)
set +e
terraform plan -detailed-exitcode -out=tfplan.binary
RC=$?
set -e

echo "Código de saída plan: \${RC}"
terraform show -json tfplan.binary > tfplan.json`,
        explanation:
          'Sequência automatizada de validação sintática, deteção de drift (`-detailed-exitcode`) e exportação do plano em JSON para inspeção Policy-as-Code.',
      },
    ],
  },
  'mod11-cap09': {
    extraSubtopics: [
      {
        id: 'mod11-cap09-ext01',
        title: 'Métricas SPACE vs. DORA e Evitar Medição Individual Tóxica',
        content: [
          'Enquanto as 4 métricas **DORA** (*Deployment Frequency*, *Lead Time for Changes*, *Change Failure Rate*, *Time to Restore Service*) medem a eficácia de entrega e estabilidade do sistema sociotécnico de equipa, métricas individuais (linhas de código ou número de commits por programador) incentivam código inchado e fragmentação artificial.',
          'O framework **SPACE** complementa a DORA ao incorporar satisfação dos engenheiros, qualidade de revisão e eficiência de fluxo para evitar otimizações locais prejudiciais.',
        ],
      },
      {
        id: 'mod11-cap09-ext02',
        title: 'Otimização de Runners CI, Cache Distribuída e OpenTelemetry para Pipelines',
        content: [
          'Um pipeline que demora 45 minutos quebra o foco dos programadores e agrupa alterações grandes de maior risco. Medir duração por etapa via traces OpenTelemetry (ex.: `otel-cli` ou plugins Jenkins/GitHub) revela rapidamente gargalos em downloads de dependências ou testes sequenciais que podem ser paralelizados (*matrix builds* / *sharding*).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Consulta de Métricas de Duração e Taxa de Falha de Workflows CI (YAML / PromQL)',
        language: 'promql',
        code: `# Percentil 95 de duração de builds CI por repositório na última semana
histogram_quantile(0.95, sum by (repo, le) (rate(ci_pipeline_duration_seconds_bucket[7d])))

# Taxa de falha dos workflows na branch principal (sinal de testes flaky ou quebra de build)
sum by (workflow) (rate(ci_workflow_runs_total{branch="main",status="failure"}[24h]))
/
clamp_min(sum by (workflow) (rate(ci_workflow_runs_total{branch="main"}[24h])), 1)`,
        explanation:
          'Expressões PromQL para identificar pipelines CI com latência elevada no percentil 95 e workflows da branch `main` com maior instabilidade.',
      },
    ],
  },
  'mod11-cap10': {
    extraSubtopics: [
      {
        id: 'mod11-cap10-ext01',
        title: 'Atestação SLSA (Supply-chain Levels for Software Artifacts) e Provenance',
        content: [
          'Para além de procurar CVEs conhecidos numa imagem, o framework **SLSA** exige gerar *provenance metadata* assinada criptograficamente provando que o artefacto em produção foi compilado exatamente pelo sistema CI oficial a partir do commit auditado, e não injetado manualmente num registry comprometido.',
          'Combinado com **SBOM** (*Software Bill of Materials* em CycloneDX ou SPDX), permite responder em minutos a incidentes zero-day como Log4Shell sabendo exatamente quais clusters executam a biblioteca afetada.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Remote State Terraform Seguro com S3 Locking Nativo (HCL)',
        language: 'hcl',
        code: `terraform {
  required_version = ">= 1.10.0"

  backend "s3" {
    bucket       = "company-tfstate-prod-eu-west"
    key          = "platforms/kubernetes-core/terraform.tfstate"
    region       = "eu-west-1"
    encrypt      = true
    use_lockfile = true # S3 native state locking (.tflock) suportado nativamente no Terraform 1.10+
  }
}`,
        explanation:
          'Configuração moderna de backend remoto Terraform com encriptação em repouso e state locking nativo S3 evitando concorrência destrutiva.',
      },
    ],
  },

  // =========================================================================
  // MÓDULO 12 — DESENVOLVIMENTO DE SOFTWARE
  // =========================================================================
  'mod12-cap01': {
    extraSubtopics: [
      {
        id: 'mod12-cap01-ext01',
        title: 'Composição sobre Herança e Princípio da Menor Surpresa (POLA)',
        content: [
          'Hierarquias profundas de herança de classes criam acoplamento frágil entre superclasses e subclasses (*fragile base class problem*): alterar um método protegido na classe base quebra comportamentos imprevistos nas folhas.',
          'Preferir **composição** (injetar interfaces pequenas com responsabilidades bem delimitadas) facilita testes unitários com stubs e mantém o comportamento explícito para quem lê o código (*Principle of Least Astonishment*).',
        ],
      },
      {
        id: 'mod12-cap01-ext02',
        title: 'Pure Functions, Imutabilidade e Separação de Efeitos Secundários (Functional Core)',
        content: [
          'O padrão *Functional Core, Imperative Shell* isola regras de negócio matemáticas e validações complexas em funções puras sem acesso a base de dados, relógio do sistema ou I/O, tornando-as triviais de testar em microssegundos.',
          'Apenas a camada externa (*Imperative Shell*) orquestra chamadas HTTP, consultas SQL e envio de eventos.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Refatorização com Guard Clauses e Functional Core Puro em Python',
        language: 'python',
        code: `from dataclasses import dataclass
from decimal import Decimal

@dataclass(frozen=True)
class DiscountResult:
    final_price: Decimal
    applied_reason: str

def calculate_order_discount(subtotal: Decimal, is_vip: bool, coupon_pct: Decimal) -> DiscountResult:
    if subtotal <= Decimal("0"):
        raise ValueError("Subtotal deve ser positivo.")
    if not is_vip and coupon_pct <= Decimal("0"):
        return DiscountResult(final_price=subtotal, applied_reason="none")

    effective_pct = max(Decimal("0.15") if is_vip else Decimal("0"), min(coupon_pct, Decimal("0.50")))
    final = (subtotal * (Decimal("1") - effective_pct)).quantize(Decimal("0.01"))
    return DiscountResult(final_price=final, applied_reason="vip_or_coupon")`,
        explanation:
          'Aplicação prática de objeto imutável (`frozen=True`), validações early-return e cálculo financeiro puro usando `Decimal` sem efeitos secundários.',
      },
    ],
  },
  'mod12-cap02': {
    extraSubtopics: [
      {
        id: 'mod12-cap02-ext01',
        title: 'Invariantes de Domínio, Aggregate Roots e Tell-Don’t-Ask',
        content: [
          'Modelos anémicos expõem `getters` e `setters` públicos para todas as propriedades, espalhando regras de validação por dezenas de serviços externos. O princípio *Tell, Don’t Ask* encapsula estado e comportamento na mesma entidade (ex.: `order.confirm()` em vez de `order.setStatus("CONFIRMED")`).',
          'Em Domain-Driven Design (DDD), um *Aggregate Root* protege invariantes transacionais de um conjunto coeso de entidades (ex.: impedir adicionar linha se a encomenda já foi faturada), exigindo que alterações passem sempre pela raiz.',
        ],
      },
      {
        id: 'mod12-cap02-ext02',
        title: 'Contratos de Igualdade (`equals`/`hashCode`), Selagem (`sealed`) e Polimorfismo',
        content: [
          'Em Java e Kotlin, implementar `equals` e `hashCode` com consistência é obrigatório ao usar objetos em `Set` ou como chaves de `Map`: enquanto *Entities* comparam apenas o seu identificador imutável (`id`), *Value Objects* comparam todos os seus atributos.',
          'Hierarquias fechadas com `sealed interface` / `sealed class` permitem ao compilador verificar exaustividade em expressões `switch` sem ramos `default` perigosos.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Aggregate Root com Proteção de Invariantes e Sealed Domain Events em Java 21',
        language: 'java',
        code: `import java.math.BigDecimal;
import java.util.UUID;

public sealed interface OrderStatus permits OrderStatus.Draft, OrderStatus.Confirmed {
    record Draft() implements OrderStatus {}
    record Confirmed(String confirmedBy) implements OrderStatus {}
}

public final class PurchaseOrder {
    private final UUID id;
    private OrderStatus status = new OrderStatus.Draft();
    private BigDecimal total = BigDecimal.ZERO;

    public PurchaseOrder(UUID id) { this.id = id; }

    public void addAmount(BigDecimal amount) {
        if (!(status instanceof OrderStatus.Draft)) {
            throw new IllegalStateException("Não é possível alterar encomenda já confirmada.");
        }
        if (amount.signum() <= 0) throw new IllegalArgumentException("Montante inválido.");
        this.total = this.total.add(amount);
    }

    public void confirm(String actor) {
        if (total.signum() <= 0) throw new IllegalStateException("Encomenda vazia não pode ser confirmada.");
        this.status = new OrderStatus.Confirmed(actor);
    }
}`,
        explanation:
          'Modelação orientada ao domínio com `sealed interface` e métodos comportamentais que protegem invariantes de estado sem expor setters públicos.',
      },
    ],
  },
  'mod12-cap03': {
    extraSubtopics: [
      {
        id: 'mod12-cap03-ext01',
        title: 'Ports & Adapters (Hexagonal) e Regra da Dependência na Clean Architecture',
        content: [
          'Na Arquitetura Hexagonal, o domínio nunca importa frameworks web, drivers SQL ou clientes HTTP. Ele define interfaces (*Ports*) como `OrderRepository` ou `PaymentGateway` no seu próprio pacote; a infraestrutura implementa essas interfaces (*Adapters*) invertendo a seta de dependência.',
          'Esta inversão permite migrar de Spring MVC para WebFlux, ou de PostgreSQL para DynamoDB, mantendo intactas todas as regras centrais e testes de domínio.',
        ],
      },
      {
        id: 'mod12-cap03-ext02',
        title: 'Lei de Conway, Bounded Contexts e Quando Extrair Microserviços',
        content: [
          'A Lei de Conway observa que os sistemas desenhados tendem a espelhar a estrutura de comunicação das equipas. Começar um projeto pequeno com 15 microserviços introduz latência de rede, transações distribuídas e complexidade operacional sem benefício.',
          'A trajetória madura constrói primeiro um *Monólito Modular* com fronteiras estritas de módulos (*Bounded Contexts* comunicando por interfaces públicas ou eventos em memória) e extrai apenas módulos com necessidades independentes extremas de escala ou ciclo de vida.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Inversão de Dependência Hexagonal (Port + Adapter + Teste Automático de Fronteira) em Python',
        language: 'python',
        code: `from typing import Protocol
from uuid import UUID

# PORT definida na camada de Aplicação/Domínio (sem dependência de SQL/HTTP)
class InvoiceRepository(Protocol):
    def save(self, invoice_id: UUID, total_cents: int) -> None: ...

# USE CASE depende apenas do Protocol abstrato
class IssueInvoiceService:
    def __init__(self, repo: InvoiceRepository) -> None:
        self._repo = repo

    def execute(self, invoice_id: UUID, total_cents: int) -> None:
        if total_cents <= 0:
            raise ValueError("Valor deve ser positivo")
        self._repo.save(invoice_id, total_cents)`,
        explanation:
          'Uso idiomático de `typing.Protocol` em Python para definir portas hexagonais tipadas estaticamente sem acoplamento a bibliotecas de persistência.',
      },
    ],
  },
  'mod12-cap04': {
    extraSubtopics: [
      {
        id: 'mod12-cap04-ext01',
        title: 'Negociação de Conteúdo, ETag / Conditional Requests e Compressão HTTP',
        content: [
          'Cabeçalhos `ETag` e `If-None-Match` reduzem consumo de largura de banda e CPU devolvendo `304 Not Modified` quando o recurso não mudou; paralelamente, `If-Match` implementa controlo de concorrência otimista em pedidos `PUT`/`PATCH` devolvendo `412 Precondition Failed` se outro cliente atualizou o recurso entretanto.',
          'Ativar compressão `br` (Brotli) ou `gzip` para respostas JSON acima de 1 KB reduz em 70–85% o tráfego na rede móvel.',
        ],
      },
      {
        id: 'mod12-cap04-ext02',
        title: 'Operações Longas Assíncronas (`202 Accepted` + Polling / Webhooks)',
        content: [
          'Manter uma ligação HTTP síncrona aberta durante 90 segundos à espera de gerar um relatório PDF pesado ou processar um lote provoca timeouts em proxies/load balancers.',
          'Para tarefas acima de poucos segundos, o endpoint `POST` deve validar o pedido, enfileirar o trabalho e responder imediatamente `202 Accepted` com o cabeçalho `Location: /v1/jobs/{jobId}` para o cliente consultar o progresso.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Validação de Contrato REST, Headers de Cache/ETag e Concorrência Otimista via `curl` (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# 1. Obter recurso e capturar cabeçalho ETag atual
curl -fsSI https://api.company.pt/v1/customers/cus_9481

# 2. Atualizar apenas se a versão (ETag) não tiver sido modificada por outro cliente (evita lost update)
curl -fsS -X PATCH https://api.company.pt/v1/customers/cus_9481 \\
  -H 'Content-Type: application/json' \\
  -H 'If-Match: "v12-a84f9c"' \\
  -d '{"creditLimitEur": 15000}'`,
        explanation:
          'Uso de `If-Match` com ETag em chamadas REST para prevenir perda silenciosa de atualizações concorrentes (*lost updates*) sem locks pessimistas.',
      },
    ],
  },
  'mod12-cap05': {
    extraSubtopics: [
      {
        id: 'mod12-cap05-ext01',
        title: 'Connection Pooling (HTTP Keep-Alive), Timeouts Granulares e DNS Caching',
        content: [
          'Abrir uma nova ligação TCP + handshake TLS a cada chamada interna entre microserviços adiciona dezenas de milissegundos de latência e pode esgotar portas efémeras (`TIME_WAIT`). Clientes HTTP em produção devem reutilizar um *Connection Pool* persistente com tamanho limitado por destino.',
          'Distinguir *Connect Timeout* (curto, ex.: 1–2 segundos para falhar rápido se o destino estiver morto) de *Read/Response Timeout* (adequado ao SLA da operação) impede que threads fiquem bloqueadas indefinidamente.',
        ],
      },
      {
        id: 'mod12-cap05-ext02',
        title: 'Comunicação Síncrona (REST/gRPC) vs. Assíncrona (Broker) e Acoplamento Temporal',
        content: [
          'Encadear 6 chamadas síncronas REST em série multiplica a probabilidade de falha: se cada serviço tiver disponibilidade de 99.9%, a cadeia terá `0.999^6 ≈ 99.4%` e a latência será a soma das caudas de todos os elos.',
          'Sempre que a resposta imediata de um domínio secundário não for obrigatória para confirmar a ação ao utilizador (ex.: envio de e-mail, atualização de analytics, pontuação de fidelidade), desacoplar via eventos assíncronos elimina acoplamento temporal.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Cliente HTTP Assíncrono com Connection Pool e Timeouts Granulares (`httpx` Python)',
        language: 'python',
        code: `import httpx

# Pool persistente reutilizando ligações TLS e limites explícitos por fase
limits = httpx.Limits(max_keepalive_connections=20, max_connections=100, keepalive_expiry=30.0)
timeout = httpx.Timeout(connect=1.5, read=4.0, write=2.0, pool=1.0)

client = httpx.AsyncClient(base_url="https://inventory.internal", limits=limits, timeout=timeout)

async def check_stock(sku: str) -> dict:
    resp = await client.get(f"/v1/items/{sku}")
    resp.raise_for_status()
    return resp.json()`,
        explanation:
          'Instanciação segura de `httpx.AsyncClient` partilhado com timeouts diferenciados por fase e pool keep-alive configurado.',
      },
    ],
  },
  'mod12-cap06': {
    extraSubtopics: [
      {
        id: 'mod12-cap06-ext01',
        title: 'Lockfiles Determinísticos, Hashes Criptográficos e Ataques Typosquatting',
        content: [
          'Especificar `requests>=2.30` sem lockfile faz com que builds em dias diferentes instalem versões transitivas diferentes. Ficheiros como `uv.lock`, `poetry.lock`, `package-lock.json` ou `pom.xml` com verificação de checksum garantem builds 100% reproduzíveis.',
          'Em redes empresariais, proxys internos (Nexus / Artifactory) previnem ataques de *Dependency Confusion* e *Typosquatting* bloqueando pacotes externos com nomes semelhantes a bibliotecas internas.',
        ],
      },
      {
        id: 'mod12-cap06-ext02',
        title: 'Gestão Contínua de Vulnerabilidades (Dependabot / Renovate) e Licenças',
        content: [
          'Manter dependências congeladas durante anos acumula dezenas de CVEs críticos tornando atualizações futuras arriscadas e dolorosas. Ferramentas como *Renovate* abrem Pull Requests pequenos regulares testados automaticamente pelo CI.',
          'Auditorias automatizadas verificam ainda incompatibilidades de licenças open-source (por exemplo, evitar incorporação acidental de código `AGPL` em software proprietário fechado).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Vulnerabilidades Conhecidas e Árvore de Dependências (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Auditar vulnerabilidades em projeto Node.js e gerar árvores de dependências
npm audit --audit-level=high

# Em ecossistema Python moderno (uv + pip-audit), validar lockfile contra base OSV/PyPA
pip-audit --requirement requirements.lock --strict`,
        explanation:
          'Comandos automatizáveis em pipeline CI para bloquear builds que introduzam dependências transitivas com vulnerabilidades de severidade alta ou crítica.',
      },
    ],
  },
  'mod12-cap07': {
    extraSubtopics: [
      {
        id: 'mod12-cap07-ext01',
        title: 'Exceções de Domínio vs. Falhas Técnicas e Preservação de Stack Trace',
        content: [
          'Engolir exceções com `catch (Exception e) {}` ou devolver sempre `HTTP 500` genérico oculta a causa raiz em produção e mascara erros do cliente (`400`/`422`) como incidentes de servidor.',
          'Na fronteira da API, um *Global Exception Handler* mapeia erros esperados de domínio (`InsufficientFundsError -> 422`) sem expor detalhes internos (nomes de tabelas SQL ou stack traces) ao cliente, enquanto regista o erro técnico completo com `trace_id` nos logs internos.',
        ],
      },
      {
        id: 'mod12-cap07-ext02',
        title: 'Result Pattern (`Either`/`Result`) vs. Exceções em Caminhos Críticos',
        content: [
          'Capturar e lançar exceções com preenchimento de stack trace envolve custo de desempenho significativo quando usado para controlo de fluxo normal (como validação de formulário ou cache miss).',
          'Linguagens modernas e bibliotecas funcionais representam falhas esperadas no tipo de retorno (`Result<Value, DomainError>`), forçando o chamador em tempo de compilação a tratar o ramo de erro de forma explícita.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Mapeador Global de Exceções para RFC 9457 Problem Details em FastAPI (Python)',
        language: 'python',
        code: `from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

class DomainConflictError(Exception):
    def __init__(self, detail: str, code: str) -> None:
        self.detail = detail
        self.code = code

app = FastAPI()

@app.exception_handler(DomainConflictError)
async def handle_domain_conflict(request: Request, exc: DomainConflictError) -> JSONResponse:
    return JSONResponse(
        status_code=409,
        media_type="application/problem+json",
        content={
            "type": f"https://errors.company.pt/{exc.code}",
            "title": "Conflito de Regra de Negócio",
            "status": 409,
            "detail": exc.detail,
            "instance": str(request.url.path),
        },
    )`,
        explanation:
          'Handler centralizado em FastAPI traduzindo exceções de domínio diretamente para o formato padronizado `application/problem+json` (RFC 9457).',
      },
    ],
  },
  'mod12-cap08': {
    extraSubtopics: [
      {
        id: 'mod12-cap08-ext01',
        title: 'Correlação Automática com OpenTelemetry (`trace_id`, `span_id`, `request_id`)',
        content: [
          'Num serviço concorrente processando 500 pedidos simultâneos, linhas de log soltas são impossíveis de seguir cronologicamente. Injetar o contexto do pedido (*MDC* em Java SLF4J ou `contextvars` em Python `structlog`) anexa automaticamente `request_id`, `tenant_id` e `trace_id` a cada evento emitido durante o pedido.',
          'Em arquiteturas assíncronas (threads ou corrotinas), garantir que o contexto é propagado entre tarefas evita logs órfãos.',
        ],
      },
      {
        id: 'mod12-cap08-ext02',
        title: 'Redação Automática de Segredos/PII e Sampling de Logs de Alto Volume',
        content: [
          'Registar payloads completos de cabeçalhos `Authorization`, tokens JWT, cartões ou NIFs em logs viola normas RGPD e PCI-DSS. Processadores de logging devem aplicar máscaras determinísticas (*redaction filters*) sobre chaves sensíveis antes da serialização.',
          'Em endpoints de saúde (`/healthz`) ou caminhos de altíssimo débito, reduzir logs de sucesso para amostragem ou métricas evita custos astronómicos de ingestão no Loki/Splunk.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Logging Estruturado JSON com Mascaramento em Logback (Java XML/YAML)',
        language: 'yaml',
        code: `# Configuração Spring Boot para logs JSON ECS/Logstash e níveis por pacote
logging:
  structured:
    format:
      console: ecs
  level:
    root: INFO
    pt.company.payments: INFO
    org.hibernate.SQL: WARN
    org.apache.kafka: WARN`,
        explanation:
          'Suporte nativo moderno do Spring Boot (3.4+) para emissão direta de logs estruturados no formato Elastic Common Schema (ECS) JSON para `stdout`.',
      },
    ],
  },
  'mod12-cap09': {
    extraSubtopics: [
      {
        id: 'mod12-cap09-ext01',
        title: 'Virtual Threads (Project Loom / Java 21+) vs. Programação Reativa',
        content: [
          'Antes do Java 21, escalar I/O de alta concorrência exigia código reativo complexo (WebFlux/Project Reactor) para evitar bloquear as poucas centenas de threads do SO. Com **Virtual Threads** (`spring.threads.virtual.enabled=true`), a JVM gere milhões de threads ligeiras suspendendo-as automaticamente em chamadas bloqueantes de rede ou JDBC.',
          'Atenção apenas a blocos `synchronized` longos em bibliotecas antigas (corrigidos amplamente no Java 24 via JEP 491) que podiam prender a carrier thread (*pinning*).',
        ],
      },
      {
        id: 'mod12-cap09-ext02',
        title: 'Tuning JVM em Contentores: `-XX:MaxRAMPercentage`, G1GC/ZGC e Class Data Sharing',
        content: [
          'Nunca usar `-Xmx` fixo desalinhado dos limites do Pod Kubernetes: definir `-XX:MaxRAMPercentage=75.0` adapta automaticamente o heap deixando 25% da RAM do cgroup para Metaspace, stacks de threads e buffers diretos Netty.',
          'Ativar *AppCDS* ou *Spring AOT* reduz drasticamente o tempo de arranque frio (*cold start*), enquanto *Generational ZGC* mantém pausas abaixo de 1 milissegundo em heaps de dezenas de gigabytes.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Produção JVM, Virtual Threads e Graceful Shutdown (Spring Boot YAML)',
        language: 'yaml',
        code: `server:
  shutdown: graceful
spring:
  lifecycle:
    timeout-per-shutdown-phase: 25s
  threads:
    virtual:
      enabled: true
  datasource:
    hikari:
      maximum-pool-size: 20
      connection-timeout: 2000
      leak-detection-threshold: 10000`,
        explanation:
          'Propriedades Spring Boot ativando Virtual Threads do Java 21+, shutdown gracioso coordenado com Kubernetes e proteção contra fugas de conexões HikariCP.',
      },
    ],
  },
  'mod12-cap10': {
    extraSubtopics: [
      {
        id: 'mod12-cap10-ext01',
        title: 'GIL, Concorrência `asyncio` vs. `ProcessPoolExecutor` e Free-Threaded Python',
        content: [
          'Em Python tradicional, o *Global Interpreter Lock (GIL)* impede que múltiplas threads do mesmo processo executem bytecode Python em paralelo em vários núcleos de CPU. Para operações **I/O-bound** (chamadas HTTP, PostgreSQL assíncrono), `asyncio` escala eficientemente numa única thread.',
          'Para tarefas **CPU-bound** pesadas (compressão, ML, parsing massivo), utiliza-se `ProcessPoolExecutor`, bibliotecas C/Rust (Polars, NumPy) que libertam o GIL, ou builds experimentais *free-threaded* (Python 3.13t+).',
        ],
      },
      {
        id: 'mod12-cap10-ext02',
        title: 'Tipagem Estática (`mypy`/`pyright`), Linting (`ruff`) e Gestão Moderna com `uv`',
        content: [
          'Em projetos empresariais Python, confiar apenas em testes de runtime deixa erros de atributos nulos (`NoneType`) ou tipos incompatíveis chegarem a produção. Executar `mypy --strict` ou `pyright` no CI captura essas classes inteiras de bugs antes da execução.',
          'A ferramenta `ruff` substitui simultaneamente Flake8, Black e isort com execução em milissegundos.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Validação Estática Rigorosa com Ruff e Mypy e Execução ASGI Multi-Worker (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Verificação de estilo, imports e regras de bugs comuns com Ruff
ruff check src/ tests/
ruff format --check src/ tests/

# Verificação estática de tipos estrita
mypy --strict src/

# Arranque de produção ASGI com Gunicorn gerindo workers Uvicorn
exec gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000`,
        explanation:
          'Fluxo completo de qualidade estática em Python (`ruff` + `mypy --strict`) seguido de comando de execução ASGI seguro em produção.',
      },
    ],
  },
  'mod12-cap11': {
    diagramId: 'resilience-circuit-breaker',
    extraSubtopics: [
      {
        id: 'mod12-cap11-ext01',
        title: 'Propagação de Deadlines (Timeout Budgets) e Load Shedding Adaptativo',
        content: [
          'Se um gateway tem timeout total de 2 segundos e já gastou 1.7 segundos no serviço A, enviar o pedido para o serviço B com um timeout novo de 5 segundos desperdiça recursos num resultado que o cliente original já abandonou. Propagar o orçamento restante (*Deadline Propagation*, nativo no gRPC via `grpc-timeout`) cancela trabalho inútil na origem.',
          'Sob sobrecarga extrema, técnicas de *Load Shedding* rejeitam imediatamente pedidos de baixa prioridade com `HTTP 503` antes que filas cresçam e derrubem todos os pedidos.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Implementação de Rate Limiter Token Bucket Distribuído Atómico em Redis (SQL/Lua via Text)',
        language: 'text',
        code: `-- Script Lua executado atomicamente no Redis para Rate Limiting (Token Bucket)
local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refill_rate = tonumber(ARGV[2])
local now = tonumber(ARGV[3])

local bucket = redis.call("HMGET", key, "tokens", "last_ts")
local tokens = tonumber(bucket[1]) or capacity
local last_ts = tonumber(bucket[2]) or now

tokens = math.min(capacity, tokens + (now - last_ts) * refill_rate)
if tokens < 1 then
  return 0
end
redis.call("HMSET", key, "tokens", tokens - 1, "last_ts", now)
redis.call("EXPIRE", key, math.ceil(capacity / refill_rate) + 1)
return 1`,
        explanation:
          'Script Lua atómico para Redis que elimina condições de corrida (*race conditions*) ao verificar e decrementar fichas num Token Bucket distribuído.',
      },
    ],
  },
  'mod12-cap12': {
    extraSubtopics: [
      {
        id: 'mod12-cap12-ext01',
        title: 'Estruturas Avançadas Redis e Proteção contra Hot Keys / Big Keys',
        content: [
          'Como o Redis executa comandos numa única thread principal de processamento, armazenar valores enormes (*Big Keys* de dezenas de MB) ou executar `KEYS *` bloqueia o servidor inteiro para todos os clientes durante segundos.',
          'Utilizar sempre `SCAN` iterativo em vez de `KEYS`, limitar TTLs com jitter, ativar `UNLINK` assíncrono em vez de `DEL` síncrono para chaves grandes e monitorizar via `redis-cli --hotkeys` mantém latências sub-milissegundo.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria Não-Bloqueante de Memória, Big Keys e Latência no Redis (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Localizar maiores chaves sem bloquear o servidor usando SCAN intervalado (-i 0.01)
redis-cli -h redis-prod.internal --bigkeys -i 0.01

# Medir picos reais de latência do event loop Redis
redis-cli -h redis-prod.internal --intrinsic-latency 5

# Consultar estatísticas de hit/miss ratio e chaves expiradas/evicted
redis-cli -h redis-prod.internal INFO stats | grep -E "keyspace_hits|keyspace_misses|evicted_keys"`,
        explanation:
          'Comandos seguros de diagnóstico operacional Redis para auditar taxa de acerto da cache, evicções por falta de memória (`maxmemory`) e chaves excessivamente grandes.',
      },
    ],
  },
  'mod12-cap13': {
    diagramId: 'oauth2-oidc-pkce-flow',
    extraSubtopics: [
      {
        id: 'mod12-cap13-ext01',
        title: 'OAuth 2.0 Authorization Code + PKCE, Refresh Token Rotation e mTLS',
        content: [
          'Fluxos legados como *Implicit Grant* (`response_type=token`) e *Resource Owner Password Credentials (ROPC)* foram formalmente depreciados no OAuth 2.1 devido à exposição de tokens no URL ou captura de credenciais pela aplicação cliente.',
          'Aplicações web e móveis modernas usam exclusivamente **Authorization Code Flow com PKCE** (`S256` challenge), combinado com *Refresh Token Rotation* (cada refresh token só pode ser usado uma vez; reutilização revoga toda a família por suspeita de roubo) e **mTLS** entre microserviços internos sensíveis.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Cabeçalhos HTTP de Segurança Obrigatórios em Respostas de API e Gateway (Nginx / Text)',
        language: 'text',
        code: `# Política defensiva de cabeçalhos HTTP para APIs e BFFs em produção
add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Cache-Control "no-store" always;
add_header Content-Security-Policy "default-src 'none'; frame-ancestors 'none'" always;`,
        explanation:
          'Hardening HTTP obrigatório para endpoints de API/autenticação prevenindo caching indevido de tokens em proxies (`no-store`), MIME sniffing e clickjacking.',
      },
    ],
  },
};
