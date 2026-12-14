import { ModuleData } from '../../types/knowledge';

export const module10: ModuleData = {
  id: 'kubernetes',
  number: '10',
  slug: 'kubernetes',
  title: 'Kubernetes e Orquestração',
  shortTitle: 'Kubernetes',
  domain: 'infraestrutura-cloud',
  domainLabel: 'Infraestrutura & Cloud',
  iconName: 'Server',
  description:
    'Orquestração Kubernetes: Control Plane & Worker Nodes, Pods/Deployments/Services, ConfigMaps & Secrets, HPA/VPA, CNI & NetworkPolicies, Probes & Logging, StatefulSets, Rolling Updates, HA e cargas analíticas.',
  objectives: [
    'Explicar a arquitetura do Control Plane (API Server, etcd, Scheduler, Controller Manager) e Worker Nodes (kubelet, kube-proxy, CRI).',
    'Configurar Pods, Deployments, Services (ClusterIP/NodePort/LoadBalancer), Ingress, ConfigMaps e Secrets.',
    'Dimensionar workloads com Requests/Limits, HPA, Probes (Startup/Readiness/Liveness), Rolling Updates e PodDisruptionBudgets.',
    'Orquestrar cargas analíticas stateful e distribuídas (Spark on K8s, Kafka, bases de dados com StatefulSets e PVCs).',
  ],
  chapters: [
    {
      id: 'mod10-cap01',
      number: '01',
      title: 'Conceitos Fundamentais de Kubernetes',
      subtitle: 'Modelo declarativo (Reconciliation Loop), Control Plane (`kube-apiserver`, `etcd`, `scheduler`, `controller-manager`) e Worker Nodes.',
      definition: [
        'O Kubernetes (K8s) é uma plataforma open-source de orquestração de contentores que automatiza o agendamento, escalonamento, auto-recuperação (self-healing), descoberta de serviços e gestão de ciclo de vida de cargas aplicacionais distribuídas sobre um cluster de máquinas.',
      ],
      theory: [
        'O Kubernetes assenta num Modelo Declarativo baseado em Control Loops (Reconciliation Loops): o utilizador declara o Estado Desejado em manifestos YAML enviados ao `kube-apiserver` (ex.: "quero 3 réplicas da versão 2.4"). Os controladores comparam continuamente o Estado Atual do cluster com o Estado Desejado e aplicam ações corretivas até convergirem.',
        'Todo o estado persistente do cluster é guardado exclusivamente no `etcd` (base chave-valor distribuída baseada em consenso Raft). Nenhum componente acede diretamente ao `etcd` exceto o `kube-apiserver`, que centraliza autenticação, autorização (RBAC) e validação de admissão.',
      ],
      technicalDetails: [
        {
          id: 'mod10-cap01-sub01',
          title: 'Componentes dos Worker Nodes',
          content: [
            'Em cada Worker Node executam três peças essenciais: o `kubelet` (agente do nó que observa Pods atribuídos ao seu nó via API Server e garante que os contentores correm saudáveis), o Container Runtime (`containerd` ou `CRI-O` via interface CRI) e o `kube-proxy` (configura regras `iptables`/`IPVS` ou delega para eBPF/Cilium para encaminhar tráfego virtual dos Services até aos Pods).',
          ],
        },
      ],
      architecture: {
        description: [
          'Separação rigorosa entre Control Plane (decisão e armazenamento de estado em quórum Raft) e Worker Nodes (execução efetiva de Pods isolados por namespaces).',
        ],
        diagramId: 'kubernetes-cluster',
        components: [
          {
            name: 'kube-apiserver & etcd',
            role: 'Porta única REST/gRPC do cluster e persistência consistente Raft (3 ou 5 nós).',
            details: 'Suporta Mutating/Validating Admission Webhooks para políticas de segurança.',
          },
          {
            name: 'kube-scheduler & kube-controller-manager',
            role: 'Seleção de nós ótimos (filtering + scoring) e reconciliação contínua de réplicas e endpoints.',
            details: 'Considera requests de CPU/RAM, afinidades, taints e tolerations.',
          },
          {
            name: 'kubelet + Container Runtime (containerd)',
            role: 'Arranque de contentores, montagem de volumes CSI e execução de probes locais.',
            details: 'Reporta estado do nó e dos Pods de volta ao API Server.',
          },
        ],
      },
      usageExamples: [
        'Inspeção de saúde dos nós do cluster, eventos recentes de agendamento e recursos em execução por namespace.',
      ],
      codeExamples: [
        {
          title: 'Comandos Base de Inspeção e Diagnóstico de Cluster (kubectl)',
          language: 'bash',
          explanation:
            'Verifica estado dos nós, eventos recentes ordenados cronologicamente e distribuição de consumo de CPU/memória.',
          code: `# Verificar nós, versões e condições (Ready, MemoryPressure, DiskPressure)
kubectl get nodes -o wide

# Inspecionar eventos críticos recentes num namespace
kubectl get events -n production --sort-by='.lastTimestamp'

# Consultar consumo real (requer metrics-server)
kubectl top nodes
kubectl top pods -n production`,
        },
      ],
      advantages: [
        'Infraestrutura portátil agnóstica de fornecedor cloud (EKS, AKS, GKE, OpenShift, bare-metal) com self-healing nativo.',
      ],
      limitations: [
        'Curva de aprendizagem e complexidade operacional elevada para aplicações pequenas que correriam bem numa única VM/PaaS.',
      ],
      bestPractices: [
        'Nunca correr cargas de aplicação nos nós dedicados do Control Plane em produção (usar Taints no Control Plane).',
        'Fazer backup regular de snapshots do `etcd` em clusters autogeridos.',
      ],
      enterpriseUseCases: [
        'Plataforma interna padronizada (IDP) para executar centenas de microsserviços e pipelines de dados na mesma infraestrutura.',
      ],
      relatedTechnologies: [
        { name: 'Helm / Kustomize / ArgoCD', relationship: 'Ferramentas padrão de empacotamento e entrega contínua GitOps para Kubernetes.' },
      ],
      summary: [
        'Kubernetes opera por ciclos contínuos de reconciliação entre Estado Desejado (`etcd`) e Estado Atual.',
        '`kube-apiserver` é o único ponto de comunicação com o `etcd`; `kubelet` executa os Pods nos Worker Nodes.',
      ],
    },
    {
      id: 'mod10-cap02',
      number: '02',
      title: 'Pods, Deployments e Services',
      subtitle: 'Pod (unidade atómica e IP efémero), ReplicaSet, Deployment, Service (`ClusterIP`, `NodePort`, `LoadBalancer`) e Ingress/Gateway API.',
      definition: [
        'Um Pod é a menor unidade implantável no Kubernetes: encapsula um ou mais contentores fortemente acoplados que partilham exatamente o mesmo namespace de rede (`localhost` e IP único) e volumes. Um Deployment gere declarativamente ReplicaSets de Pods stateless permitindo atualizações controladas e rollbacks. Um Service fornece um ponto de acesso DNS e IP virtual estável para um conjunto dinâmico de Pods selecionados por labels.',
      ],
      theory: [
        'Os Pods são mortais e os seus IPs mudam sempre que são recriados. Nunca se deve ligar diretamente ao IP de um Pod. Um `Service` seleciona dinamicamente Pods saudáveis via `spec.selector` (atualizando objetos `EndpointSlice`) e oferece um endereço estável (ex.: `orders-api.production.svc.cluster.local`).',
        '`ClusterIP` (padrão): expõe apenas dentro do cluster. `NodePort`: abre uma porta fixa (30000–32767) em todos os nós. `LoadBalancer`: provisiona um balanceador externo cloud. Para tráfego HTTP/HTTPS externo com roteamento por domínio/caminho e terminação TLS, utiliza-se um `Ingress` (ou a moderna `Gateway API`) apontando para Services `ClusterIP`.',
      ],
      technicalDetails: [
        {
          id: 'mod10-cap02-sub01',
          title: 'Sidecar Containers e Init Containers',
          content: [
            'Um Pod pode conter Init Containers (executam sequencialmente antes do contentor principal, ex.: esperar que a BD responda ou baixar configuração) e Sidecar Containers (correm em paralelo no mesmo Pod partilhando `localhost` — ex.: proxy Envoy do Service Mesh ou coletor de logs/métricas).',
          ],
        },
      ],
      architecture: {
        description: [
          'Caminho de um pedido externo até aos contentores: Cliente -> Ingress Controller / Gateway -> Service (`ClusterIP` / `EndpointSlice`) -> Pods backend selecionados por `app: orders-api`.',
        ],
        diagramId: 'kubernetes-service-ingress',
        components: [
          {
            name: 'Deployment -> ReplicaSet -> Pods',
            role: 'Mantém o número desejado de réplicas stateless e coordena rollouts sem paragem.',
            details: 'Guarda histórico de revisões para `kubectl rollout undo`.',
          },
          {
            name: 'Service & EndpointSlice',
            role: 'Load balancing interno L4 e abstração de IPs efémeros de Pods.',
            details: 'Apenas Pods que passam na Readiness Probe entram no EndpointSlice.',
          },
          {
            name: 'Ingress / Gateway API',
            role: 'Roteamento L7 HTTP/HTTPS (host/path routing) e certificados TLS centralizados.',
            details: 'Evita criar dezenas de LoadBalancers cloud dispendiosos (um por serviço).',
          },
        ],
      },
      usageExamples: [
        'Expor uma API REST interna via `ClusterIP` e publicá-la externamente sob `https://api.empresa.pt/orders` via Ingress.',
      ],
      codeExamples: [
        {
          title: 'Manifesto Completo de Deployment + Service ClusterIP + Ingress (YAML)',
          language: 'yaml',
          explanation:
            'Declara 3 réplicas de uma API com recursos definidos, exposta internamente por Service ClusterIP e externamente via Ingress TLS.',
          code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: orders-api
  template:
    metadata:
      labels:
        app: orders-api
    spec:
      containers:
        - name: api
          image: ghcr.io/empresa/orders-api:2.4.1
          ports:
            - containerPort: 8080
          resources:
            requests:
              cpu: "250m"
              memory: "256Mi"
            limits:
              memory: "512Mi"
---
apiVersion: v1
kind: Service
metadata:
  name: orders-api
  namespace: production
spec:
  type: ClusterIP
  selector:
    app: orders-api
  ports:
    - port: 80
      targetPort: 8080`,
        },
      ],
      advantages: [
        'Descoberta de serviços totalmente automatizada e independência completa face aos IPs dinâmicos dos contentores.',
      ],
      limitations: [
        'Services `LoadBalancer` criam recursos pagos por serviço na cloud; consolidar tráfego HTTP via Ingress/Gateway reduz custos.',
      ],
      bestPractices: [
        'Nunca criar Pods isolados (`kind: Pod`) diretamente em produção — usar sempre `Deployment`, `StatefulSet` ou `Job`.',
        'Usar `Headless Service` (`clusterIP: None`) quando clientes (ex.: Kafka, Spark) precisam de descobrir os IPs individuais de cada Pod via DNS.',
      ],
      enterpriseUseCases: [
        'Exposição segura e escalável de dezenas de APIs e portais internos por detrás de Ingress Controllers NGINX/Envoy.',
      ],
      relatedTechnologies: [
        { name: 'Kubernetes Gateway API / NGINX Ingress / Cilium', relationship: 'Implementações modernas de entrada L7.' },
      ],
      summary: [
        'Pods são efémeros; Deployments garantem réplicas stateless; Services fornecem DNS e IP estáveis.',
        'Ingress/Gateway API roteiam tráfego HTTP/HTTPS externo para Services `ClusterIP`.',
      ],
    },
    {
      id: 'mod10-cap03',
      number: '03',
      title: 'ConfigMaps e Secrets',
      subtitle: 'Injeção por variáveis de ambiente vs. volumes montados, atualização dinâmica, codificação Base64 e proteção externa (External Secrets / KMS).',
      definition: [
        'Um `ConfigMap` armazena dados de configuração não-sensíveis em pares chave-valor ou ficheiros de texto. Um `Secret` armazena dados sensíveis (passwords, tokens, certificados TLS, chaves SSH) isolando-os da imagem do contentor.',
      ],
      theory: [
        'Ponto crítico de segurança: os valores num manifesto YAML de um `Secret` são apenas codificados em Base64 (NÃO cifrados!). Qualquer utilizador com permissão `get secrets` pode descodificá-los trivialmente. Portanto, em produção é obrigatório ativar Encryption at Rest no `etcd` (KMS provider), restringir RBAC rigorosamente a `Secrets` e utilizar ferramentas como External Secrets Operator (sincronizando de AWS Secrets Manager, Azure Key Vault ou HashiCorp Vault) ou Sealed Secrets antes de commitar em Git.',
        'Quando injetados via `env` / `envFrom`, os valores só são atualizados se o Pod for reiniciado. Quando montados como Volumes, o `kubelet` atualiza periodicamente os ficheiros montados no contentor (embora a aplicação tenha de recarregar o ficheiro ou receber reload).',
      ],
      technicalDetails: [
        {
          id: 'mod10-cap03-sub01',
          title: 'Imutabilidade de ConfigMaps e Secrets (`immutable: true`)',
          content: [
            'Em clusters grandes com milhares de Pods, definir `immutable: true` em ConfigMaps/Secrets melhora drasticamente a performance do `kube-apiserver` (evita abrir watches contínuos por alterações) e impede mutações acidentais em produção.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo seguro GitOps: Cofre Externo (Vault / Cloud Key Vault) -> External Secrets Operator -> Kubernetes `Secret` (cifrado no etcd) -> Montado em memória (`tmpfs`) dentro do Pod autorizado.',
        ],
        components: [
          {
            name: 'ConfigMap',
            role: 'Parametrização aplicacional (URLs públicas, feature flags, ficheiros `nginx.conf`).',
            details: 'Limite máximo de 1 MiB por objeto no `etcd`.',
          },
          {
            name: 'External Secrets Operator + KMS etcd',
            role: 'Impede armazenamento de segredos em texto limpo (ou Base64) em repositórios Git.',
            details: 'Suporta rotação automática de credenciais.',
          },
        ],
      },
      usageExamples: [
        'Montar ficheiro `application.yaml` via ConfigMap e credenciais da base de dados via Secret em `/etc/secrets/` ou variáveis específicas.',
      ],
      codeExamples: [
        {
          title: 'Injeção Combinada de ConfigMap (Volume) e Secret (Env) num Pod (YAML)',
          language: 'yaml',
          explanation:
            'Monta configurações gerais em ficheiro read-only e injeta apenas as chaves estritamente necessárias de um Secret.',
          code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: orders-api-config
immutable: true
data:
  LOG_LEVEL: "INFO"
  config.yaml: |
    server:
      timeoutSeconds: 15
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
spec:
  template:
    spec:
      containers:
        - name: api
          image: ghcr.io/empresa/orders-api:2.4.1
          env:
            - name: LOG_LEVEL
              valueFrom:
                configMapKeyRef:
                  name: orders-api-config
                  key: LOG_LEVEL
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: orders-db-credentials
                  key: password
          volumeMounts:
            - name: app-config-vol
              mountPath: /etc/orders-api
              readOnly: true
      volumes:
        - name: app-config-vol
          configMap:
            name: orders-api-config
            items:
              - key: config.yaml
                path: config.yaml`,
        },
      ],
      advantages: [
        'Desacoplamento total entre código/imagem e configuração específica de cada ambiente.',
      ],
      limitations: [
        'Secrets nativos em YAML puro nunca devem ser guardados sem encriptação em repositórios Git.',
      ],
      bestPractices: [
        'Nunca fazer `git commit` de `kind: Secret` em claro/Base64 (usar External Secrets Operator ou SOPS/SealedSecrets).',
        'Utilizar ferramentas como Reloader ou sufixo de hash no nome (como faz Kustomize/Helm) para reiniciar Pods automaticamente quando ConfigMaps mudam.',
      ],
      enterpriseUseCases: [
        'Gestão centralizada de certificados TLS, chaves de API e configurações multi-ambiente.',
      ],
      relatedTechnologies: [
        { name: 'External Secrets Operator / HashiCorp Vault', relationship: 'Padrão empresarial de injeção e rotação segura de segredos.' },
      ],
      summary: [
        'ConfigMaps guardam configuração não sensível; Secrets usam apenas Base64 por defeito (exigem KMS encryption no etcd e Vault/ESO no Git).',
        'Volumes atualizam em runtime; variáveis de ambiente exigem restart do Pod para refletir alterações.',
      ],
    },
    {
      id: 'mod10-cap04',
      number: '04',
      title: 'Escalabilidade Automática',
      subtitle: 'Requests vs. Limits (QoS Classes), HPA (Horizontal Pod Autoscaler), VPA, KEDA e Cluster Autoscaler / Karpenter.',
      definition: [
        'A escalabilidade automática em Kubernetes atua em duas dimensões complementares: escalar o número de réplicas ou tamanho dos Pods (HPA / VPA / KEDA) e escalar dinamicamente o número de máquinas virtuais Worker Nodes no cluster (Cluster Autoscaler / Karpenter) quando Pods ficam em estado `Pending` por falta de capacidade.',
      ],
      theory: [
        'O fundamento de todo o agendamento e autoscaling reside em `requests` e `limits`: `requests` é o recurso garantido usado pelo `kube-scheduler` para escolher o nó e pelo HPA para calcular percentagens de utilização; `limits` é o teto máximo imposto pelo cgroup.',
        'Diferença vital de comportamento quando um limite é atingido: CPU é compressível — ultrapassar o CPU limit provoca CPU Throttling (o processo abranda, nunca morre); Memória é INCOMPRESSÍVEL — ultrapassar o Memory limit provoca terminação imediata pelo kernel (`OOMKilled`, código de saída `137`).',
      ],
      technicalDetails: [
        {
          id: 'mod10-cap04-sub01',
          title: 'Classes de QoS e HPA vs. KEDA',
          content: [
            'Com base em requests/limits, o Kubernetes atribui classes de Qualidade de Serviço (QoS) usadas quando falta RAM num nó: `Guaranteed` (`requests == limits` para CPU e Memória em todos os contentores — últimos a ser despejados), `Burstable` (`requests < limits`) e `BestEffort` (sem requests/limits — primeiros a ser mortos!).',
            'O HPA padrão escala com base em CPU/Memória ou métricas customizadas. O KEDA estende o HPA permitindo escalar de 0 para N réplicas diretamente a partir de fontes de eventos como Kafka Consumer Lag, filas SQS ou queries Prometheus.',
          ],
        },
      ],
      architecture: {
        description: [
          'Duas malhas de escalonamento coordenadas: HPA/KEDA ajusta `replicas` do Deployment -> se novos Pods não couberem nos nós existentes (`Pending`), o Cluster Autoscaler/Karpenter provisiona novos Worker Nodes na cloud.',
        ],
        components: [
          {
            name: 'HPA (Horizontal Pod Autoscaler) / KEDA',
            role: 'Ajusta réplicas horizontalmente com janelas de estabilização (`stabilizationWindowSeconds`) anti-oscilação.',
            details: 'Não combinar HPA e VPA na mesma métrica (CPU/Memória) simultaneamente porque entram em conflito.',
          },
          {
            name: 'Cluster Autoscaler / Karpenter',
            role: 'Adiciona Worker Nodes quando há Pods `Pending` e consolida nós subutilizados.',
            details: 'Karpenter provisiona instâncias otimizadas diretamente em segundos sem depender de Node Groups estáticos.',
          },
        ],
      },
      usageExamples: [
        'Escalar APIs HTTP entre 3 e 20 réplicas mantendo CPU média nos 70% e escalar consumidores Kafka via KEDA quando o lag ultrapassar 5.000 mensagens.',
      ],
      codeExamples: [
        {
          title: 'Manifesto HPA v2 com Política de Estabilização para Evitar Thrashing (YAML)',
          language: 'yaml',
          explanation:
            'Escala rapidamente para cima perante picos (até duplicar réplicas a cada 30s) mas reduz conservadoramente (aguarda 5 minutos de estabilidade) para evitar flapping.',
          code: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: orders-api-hpa
  namespace: production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: orders-api
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 0
      policies:
        - type: Percent
          value: 100
          periodSeconds: 30
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - type: Percent
          value: 20
          periodSeconds: 60`,
        },
      ],
      advantages: [
        'Elasticidade automática de custo e capacidade adaptada à procura real.',
      ],
      limitations: [
        'CPU limits demasiado baixos causam throttling desnecessário mesmo havendo CPU livre no nó; muitas equipas definem CPU `requests` rigorosos e removem CPU `limits` (mantendo sempre `memory` requests == limits).',
      ],
      bestPractices: [
        'Definir sempre `resources.requests` e `memory.limits` em todos os contentores para habilitar HPA e evitar `BestEffort`.',
        'Configurar `stabilizationWindowSeconds` no scaleDown para evitar oscilações frequentes de réplicas.',
      ],
      enterpriseUseCases: [
        'Clusters de e-commerce absorvendo tráfego 10x durante campanhas relâmpago e reduzindo nós automaticamente durante a madrugada.',
      ],
      relatedTechnologies: [
        { name: 'KEDA / Karpenter / VPA', relationship: 'Ecossistema completo de escalonamento orientado a eventos e ajuste de nós.' },
      ],
      summary: [
        'CPU é compressível (throttling); Memória é incompressível (`OOMKilled` se exceder limit).',
        'HPA/KEDA escalam Pods; Cluster Autoscaler/Karpenter escalam Worker Nodes.',
      ],
    },
    {
      id: 'mod10-cap05',
      number: '05',
      title: 'Networking em Kubernetes',
      subtitle: 'Modelo de rede plana (Pod-to-Pod), plugins CNI (Calico, Cilium), CoreDNS e NetworkPolicies (Zero Trust).',
      definition: [
        'O modelo de rede do Kubernetes impõe que cada Pod receba um endereço IP único e roteável dentro do cluster, permitindo que todos os Pods comuniquem diretamente entre si sem NAT — independentemente de estarem no mesmo nó ou em nós distintos.',
      ],
      theory: [
        'Esta conectividade é implementada por plugins CNI (Container Network Interface) como Cilium (baseado em eBPF de altíssimo desempenho), Calico ou Flannel. A resolução interna de nomes é assegurada pelo `CoreDNS` do cluster seguindo o formato `<service>.<namespace>.svc.cluster.local`.',
        'Por omissão, o Kubernetes permite TODO o tráfego de rede entre TODOS os Pods de TODOS os namespaces ("flat allow-all network"). Para aplicar segmentação Zero Trust (ex.: impedir que o namespace `dev` aceda à base de dados em `production`), definem-se `NetworkPolicies` declarativas.',
      ],
      technicalDetails: [
        {
          id: 'mod10-cap05-sub01',
          title: 'Comportamento Aditivo das NetworkPolicies',
          content: [
            'Enquanto nenhuma `NetworkPolicy` selecionar um Pod, ele aceita e envia tudo. No momento em que UMA NetworkPolicy seleciona esse Pod para `Ingress` (ou `Egress`), todo o tráfego dessa direção que NÃO for explicitamente permitido passa a ser bloqueado (`Default Deny`). As regras das múltiplas NetworkPolicies são aditivas (união lógica).',
          ],
        },
      ],
      architecture: {
        description: [
          'Comunicação entre Pods via CNI overlay/BGP/eBPF, resolução de nomes via CoreDNS e filtragem stateful L3/L4 (e L7 no Cilium) via NetworkPolicies.',
        ],
        components: [
          {
            name: 'CNI Plugin (Cilium / Calico)',
            role: 'Atribui IPs aos Pods e aplica NetworkPolicies no plano de dados (eBPF/iptables).',
            details: 'Atenção: o CNI básico Flannel não suporta NetworkPolicies nativamente.',
          },
          {
            name: 'CoreDNS',
            role: 'Servidor DNS interno do cluster que resolve nomes de Services e Headless Pods.',
            details: 'Evitar usar `ndots:5` sem necessidade se houver muitas chamadas externas (ou usar FQDN terminado em ponto `.`).',
          },
        ],
      },
      usageExamples: [
        'Implementar política `default-deny-ingress` por namespace e abrir apenas a porta `5432` do PostgreSQL exclusivamente para Pods com label `app: orders-api`.',
      ],
      codeExamples: [
        {
          title: 'NetworkPolicy Zero Trust: Default Deny + Permissão Seletiva para Base de Dados (YAML)',
          language: 'yaml',
          explanation:
            'Isola o namespace `production` bloqueando tráfego de entrada por omissão e autorizando estritamente a `orders-api` a comunicar na porta `5432` com o `orders-db`.',
          code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-ingress
  namespace: production
spec:
  podSelector: {}
  policyTypes:
    - Ingress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-api-to-postgres
  namespace: production
spec:
  podSelector:
    matchLabels:
      app: orders-db
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: orders-api
      ports:
        - protocol: TCP
          port: 5432`,
        },
      ],
      advantages: [
        'Microssegmentação dinâmica baseada em labels em vez de regras estáticas frágeis por endereço IP.',
      ],
      limitations: [
        'Requer CNI compatível com NetworkPolicies (Cilium/Calico) e atenção ao DNS (não esquecer de permitir Egress para porta 53 UDP/TCP do `kube-dns` ao restringir Egress!).',
      ],
      bestPractices: [
        'Aplicar `default-deny-ingress` em todos os namespaces de produção desde o dia 1.',
        'Ao criar NetworkPolicies de `Egress`, incluir sempre regra permitindo acesso ao CoreDNS (`kube-system` porta 53).',
      ],
      enterpriseUseCases: [
        'Clusters multi-tenant regulados (PCI-DSS / sector bancário) isolando ambientes e domínios críticos.',
      ],
      relatedTechnologies: [
        { name: 'Cilium / Istio / Linkerd', relationship: 'eBPF CNI e Service Meshes que adicionam mTLS automático e políticas L7.' },
      ],
      summary: [
        'Todos os Pods têm IP único; CoreDNS resolve Services por nome interno.',
        'Rede padrão é aberta (allow-all); NetworkPolicies impõem isolamento Zero Trust por labels.',
      ],
    },
    {
      id: 'mod10-cap06',
      number: '06',
      title: 'Observabilidade e Logging',
      subtitle: 'Probes (`startupProbe`, `readinessProbe`, `livenessProbe`), captura de logs via DaemonSet e métricas Prometheus.',
      definition: [
        'A observabilidade no Kubernetes assegura que o plano de controlo conhece exatamente o estado de saúde de cada contentor (através de Probes) e que todos os logs efémeros e métricas dos Pods são recolhidos centralmente antes de qualquer reinício ou despejo.',
      ],
      theory: [
        'Existem três Probes com papéis distintos e complementares: `startupProbe` (protege aplicações lentas no arranque — desativa liveness/readiness até passar pela primeira vez); `readinessProbe` (decide se o Pod pode receber tráfego do `Service` — se falhar, remove o IP do Pod dos `EndpointSlices` SEM reiniciar o contentor); `livenessProbe` (deteta deadlocks irreversíveis — se falhar, o `kubelet` MATA e reinicia o contentor!).',
        'Armadilha clássica: colocar verificação da base de dados externa dentro da `livenessProbe`. Se a base de dados tiver uma quebra de 30 segundos, o Kubernetes reinicia em loop todos os Pods saudáveis da API agravando o incidente ("cascading restart storm"). A dependência externa pertence à `readinessProbe`, nunca à `livenessProbe`.',
      ],
      technicalDetails: [
        {
          id: 'mod10-cap06-sub01',
          title: 'Logging por DaemonSet e `kubectl logs --previous`',
          content: [
            'Os contentores escrevem logs em JSON para `stdout`/`stderr`, que o `containerd` grava temporariamente em `/var/log/pods/` no Worker Node. Um `DaemonSet` (Fluent Bit, Vector ou Promtail) corre 1 pod por nó lendo todos os ficheiros desse nó e enviando para Loki/Elasticsearch. Para inspecionar por que razão um contentor entrou em `CrashLoopBackOff`, usa-se `kubectl logs <pod> --previous`.',
          ],
        },
      ],
      architecture: {
        description: [
          'Probes executadas localmente pelo `kubelet` combinadas com DaemonSet de recolha de logs (`/var/log/pods`) e scrape Prometheus via ServiceMonitor.',
        ],
        components: [
          {
            name: 'Readiness vs. Liveness Probe',
            role: 'Readiness controla tráfego do Service; Liveness controla reinício do contentor.',
            details: 'StartupProbe substitui `initialDelaySeconds` gigantes para apps lentas no boot.',
          },
          {
            name: 'Node Logging Agent (DaemonSet)',
            role: 'Coleta transparente sem sidecars nem alterações na aplicação.',
            details: 'Enriquece logs automaticamente com `namespace`, `pod_name`, `container_name` e `node`.',
          },
        ],
      },
      usageExamples: [
        'Configurar probes HTTP distintas (`/health/live` e `/health/ready`) numa API Spring Boot / FastAPI.',
      ],
      codeExamples: [
        {
          title: 'Configuração Correta de Startup, Readiness e Liveness Probes (YAML)',
          language: 'yaml',
          explanation:
            'Permite até 60s de arranque via `startupProbe` (12 × 5s), verifica prontidão a cada 5s e monitoriza vivacidade interna leve a cada 15s.',
          code: `containers:
  - name: api
    image: ghcr.io/empresa/orders-api:2.4.1
    ports:
      - containerPort: 8080
    startupProbe:
      httpGet:
        path: /health/started
        port: 8080
      failureThreshold: 12
      periodSeconds: 5
    readinessProbe:
      httpGet:
        path: /health/ready
        port: 8080
      periodSeconds: 5
      failureThreshold: 2
    livenessProbe:
      httpGet:
        path: /health/live
        port: 8080
      periodSeconds: 15
      failureThreshold: 3`,
        },
      ],
      advantages: [
        'Proteção automática contra encaminhamento de tráfego para Pods ainda a aquecer caches ou com dependências degradadas.',
      ],
      limitations: [
        'Logs em `stdout` não são persistentes no cluster além da rotação local do nó; exigem agente DaemonSet para retenção.',
      ],
      bestPractices: [
        'Nunca incluir verificações de dependências externas (BD/Kafka) na `livenessProbe` — apenas na `readinessProbe`.',
        'Usar `terminationGracePeriodSeconds` + `preStop` hook (`sleep 5`) quando necessário para garantir drenagem completa de conexões no kube-proxy durante rollouts.',
      ],
      enterpriseUseCases: [
        'Plataformas de observabilidade baseadas em kube-prometheus-stack + Loki/Promtail.',
      ],
      relatedTechnologies: [
        { name: 'kube-prometheus-stack / Fluent Bit', relationship: 'Stack padrão de monitorização e logging em Kubernetes.' },
      ],
      summary: [
        'StartupProbe aguarda boot lento; ReadinessProbe tira Pod do tráfego; LivenessProbe reinicia contentor bloqueado.',
        'Logs vão para `stdout`/`stderr` e são recolhidos por um `DaemonSet` em cada nó.',
      ],
    },
    {
      id: 'mod10-cap07',
      number: '07',
      title: 'Gestão de Workloads',
      subtitle: 'Deployments (stateless), StatefulSets (identidade e storage estáveis), DaemonSets (por nó), Jobs e CronJobs.',
      definition: [
        'O Kubernetes oferece controladores de workload especializados conforme a natureza da carga aplicacional: serviços web stateless escaláveis, bases de dados/brokers stateful, agentes de sistema por nó e tarefas batch finitas.',
      ],
      theory: [
        'Um `Deployment` trata todos os Pods como intercambiáveis com sufixos aleatórios (`api-7d9c4b-xk2p9`) e partilha de configurações.',
        'Um `StatefulSet` garante três garantias estritas para sistemas distribuídos com estado (Kafka, PostgreSQL, etcd, Elasticsearch): (1) Identidade de rede estável e ordinal (`kafka-0`, `kafka-1`, `kafka-2` via Headless Service); (2) Armazenamento persistente dedicado por ordinal através de `volumeClaimTemplates` (se `kafka-1` reiniciar noutro nó, volta a montar exatamente o `PVC` de `kafka-1`); (3) Ordem determinística de criação/remoção/atualização.',
      ],
      technicalDetails: [
        {
          id: 'mod10-cap07-sub01',
          title: 'DaemonSets, Jobs e CronJobs',
          content: [
            '`DaemonSet`: assegura que exatamente 1 cópia do Pod corre em cada Worker Node elegível (ideal para coletores de logs Fluent Bit, agentes de monitorização `node_exporter`, CNI plugins).',
            '`Job`: cria um ou mais Pods para correr uma tarefa até conclusão com sucesso (`Completions`, `Parallelism`, `backoffLimit`). `CronJob`: agenda a criação periódica de `Jobs` segundo expressão cron com `concurrencyPolicy: Forbid` para impedir execuções sobrepostas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Seleção do controlador Kubernetes adequado para cada tipologia de workload.',
        ],
        components: [
          {
            name: 'StatefulSet + Headless Service + PVC',
            role: 'Orquestração de clusters com estado (Kafka, Redis Sentinel, Postgres Operator).',
            details: 'Cada réplica possui identidade DNS fixa e disco próprio persistente.',
          },
          {
            name: 'Job & CronJob',
            role: 'Execução de migrações de esquema, pipelines batch ETL e tarefas agendadas.',
            details: 'Suporta `ttlSecondsAfterFinished` para limpeza automática de Pods concluídos.',
          },
        ],
      },
      usageExamples: [
        'Executar migrações SQL Flyway/Liquibase como `Job` (ou Helm pre-upgrade hook) antes de atualizar o `Deployment` da API.',
      ],
      codeExamples: [
        {
          title: 'StatefulSet com VolumeClaimTemplate e CronJob Sem Sobreposição (YAML)',
          language: 'yaml',
          explanation:
            'Exemplifica um `CronJob` protegido contra execuções simultâneas (`concurrencyPolicy: Forbid`) e limpeza automática pós-execução.',
          code: `apiVersion: batch/v1
kind: CronJob
metadata:
  name: nightly-iceberg-compaction
  namespace: data-platform
spec:
  schedule: "0 3 * * *"
  concurrencyPolicy: Forbid
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 3
  jobTemplate:
    spec:
      backoffLimit: 2
      ttlSecondsAfterFinished: 86400
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: compactor
              image: ghcr.io/empresa/lakehouse-tools:1.8.0
              command: ["python", "-m", "jobs.compact_tables"]`,
        },
      ],
      comparisonTable: {
        title: 'Escolha de Controlador de Workload em Kubernetes',
        headers: ['Controlador', 'Estado / Identidade', 'Escopo de Execução', 'Casos de Uso'],
        rows: [
          ['Deployment', 'Stateless, intercambiável', 'N réplicas arbitrárias', 'APIs REST, frontends, workers de fila'],
          ['StatefulSet', 'Ordinal fixo + PVC dedicado', 'N réplicas ordenadas', 'Kafka, ZooKeeper, Bases de Dados, Elasticsearch'],
          ['DaemonSet', '1 por Worker Node', 'Todos os nós (ou subset)', 'Fluent Bit, node_exporter, CNI, CSI'],
          ['Job / CronJob', 'Finito até `Succeeded`', 'Único ou agendado', 'ETL batch, migrações BD, backups'],
        ],
      },
      advantages: [
        'Abstração unificada para workloads web, infraestrutura stateful e tarefas batch no mesmo cluster.',
      ],
      limitations: [
        'Bases de dados em produção sobre StatefulSets requerem StorageClasses suportando realocação rápida entre zonas ou Operadores especializados (CloudNativePG, Strimzi).',
      ],
      bestPractices: [
        'Definir `concurrencyPolicy: Forbid` e `ttlSecondsAfterFinished` nos CronJobs.',
        'Preferir Operadores maduros (Strimzi para Kafka, CloudNativePG para PostgreSQL) em vez de StatefulSets crus para gerir backups e failovers complexos.',
      ],
      enterpriseUseCases: [
        'Consolidação de aplicações web, pipelines ETL noturnos e clusters streaming no mesmo plano Kubernetes.',
      ],
      relatedTechnologies: [
        { name: 'Strimzi / CloudNativePG', relationship: 'Kubernetes Operators especializados para Kafka e PostgreSQL.' },
      ],
      summary: [
        'Deployment para stateless, StatefulSet para stateful com identidade/storage fixo, DaemonSet para agentes por nó, Job/CronJob para tarefas finitas.',
      ],
    },
    {
      id: 'mod10-cap08',
      number: '08',
      title: 'Rolling Updates',
      subtitle: 'Estratégias `RollingUpdate` vs `Recreate`, `maxSurge`, `maxUnavailable`, `minReadySeconds` e Rollback.',
      definition: [
        'Rolling Update é a estratégia padrão de atualização de um `Deployment` em Kubernetes que substitui gradualmente Pods da versão antiga por Pods da nova versão — garantindo zero downtime ao manter sempre capacidade mínima disponível atrás do Service.',
      ],
      theory: [
        'Dois parâmetros governam o ritmo e a margem de segurança de um `RollingUpdate`: `maxSurge` (quantos Pods acima de `replicas` podem existir temporariamente durante a atualização — ex.: `25%` ou `1`) e `maxUnavailable` (quantos Pods podem estar indisponíveis simultaneamente durante a transição — ex.: `0` para zero redução de capacidade).',
        'Se os novos Pods falharem nas Readiness Probes, o Deployment pausa automaticamente antes de destruir os Pods antigos restantes, protegendo a disponibilidade (e acionando rollback se ultrapassar `progressDeadlineSeconds`).',
      ],
      technicalDetails: [
        {
          id: 'mod10-cap08-sub01',
          title: 'Zero-Downtime Real: `maxUnavailable: 0` e Graceful Draining',
          content: [
            'Configurar `maxUnavailable: 0` e `maxSurge: 1` garante que um novo Pod fica `Ready` primeiro antes de o Kubernetes enviar `SIGTERM` a um Pod antigo. Combinado com um hook `preStop: { exec: { command: ["sleep", "5"] } }` (dando tempo ao `kube-proxy`/Ingress para propagar a remoção do endpoint antes de a app fechar a porta), evita erros HTTP 502 durante deploys.',
          ],
        },
      ],
      architecture: {
        description: [
          'Transição controlada entre ReplicaSet antigo (escala de N para 0) e ReplicaSet novo (escala de 0 para N) respeitando `ReadinessProbe` e `maxUnavailable`.',
        ],
        components: [
          {
            name: 'Strategy `RollingUpdate`',
            role: 'Substituição progressiva sem interrupção de serviço.',
            details: 'Exige compatibilidade retroativa temporária entre versão N e N+1 (ex.: migrações expand-and-contract na BD).',
          },
          {
            name: 'Strategy `Recreate`',
            role: 'Termina TODOS os Pods antigos antes de criar os novos.',
            details: 'Provoca downtime breve; usada apenas quando duas versões não podem coexistir (ex.: lock exclusivo em disco `ReadWriteOnce`).',
          },
        ],
      },
      usageExamples: [
        'Deploy contínuo de APIs em horário laboral sem impacto nos clientes nem queda de ligações ativas.',
      ],
      codeExamples: [
        {
          title: 'Configuração de RollingUpdate Zero-Downtime e Comandos de Rollout (YAML / Bash)',
          language: 'yaml',
          explanation:
            'Garante que nenhum Pod antigo é encerrado antes de o novo estar pronto e demonstra comandos de acompanhamento e reversão imediata.',
          code: `spec:
  replicas: 4
  revisionHistoryLimit: 5
  progressDeadlineSeconds: 300
  minReadySeconds: 10
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0

# Comandos operacionais de acompanhamento e rollback instantâneo:
# kubectl rollout status deployment/orders-api -n production
# kubectl rollout history deployment/orders-api -n production
# kubectl rollout undo deployment/orders-api -n production`,
        },
      ],
      advantages: [
        'Atualizações seguras sem janela de manutenção e reversão imediata com `kubectl rollout undo`.',
      ],
      limitations: [
        'Durante a janela de rollout coexistem versões N e N+1; alterações incompatíveis de esquema de base de dados quebram uma das versões se não seguirem o padrão Expand-and-Contract.',
      ],
      bestPractices: [
        'Aplicar migrações de base de dados retrocompatíveis (Expand-and-Contract) antes do RollingUpdate aplicacional.',
        'Definir `minReadySeconds` e `readinessProbe` fiáveis para que o rollout não avance para Pods que crasham 2 segundos após arrancar.',
      ],
      enterpriseUseCases: [
        'Deploys contínuos diários em produção de serviços financeiros e portais web.',
      ],
      relatedTechnologies: [
        { name: 'Argo Rollouts / Flagger', relationship: 'Adicionam estratégias Canary e Blue-Green progressivas com análise automática de métricas.' },
      ],
      summary: [
        '`maxUnavailable: 0` + `maxSurge: 1` garantem criação e prontidão do novo Pod antes de remover o antigo.',
        'Coexistência temporária exige compatibilidade retroativa entre versões adjacentes.',
      ],
    },
    {
      id: 'mod10-cap09',
      number: '09',
      title: 'Alta Disponibilidade',
      subtitle: 'Multi-AZ, `topologySpreadConstraints`, `PodDisruptionBudgets` (PDB), `etcd` quorum e anti-afinidade.',
      definition: [
        'A Alta Disponibilidade (HA) em Kubernetes garante que a aplicação continua acessível dentro dos SLOs definidos mesmo perante falhas de nós inteiros, falhas de uma zona de disponibilidade cloud (AZ) ou operações planeadas de manutenção (upgrades do cluster e drain de nós).',
      ],
      theory: [
        'Ter `replicas: 3` não garante alta disponibilidade se o scheduler colocar todos os 3 Pods no mesmo servidor físico ou na mesma Zona de Disponibilidade. É necessário combinar múltiplas réplicas com `topologySpreadConstraints` (ou `podAntiAffinity`) para espalhar obrigatoriamente os Pods por nós e zonas (`topology.kubernetes.io/zone`) distintas.',
        'Durante manutenções voluntárias (`kubectl drain` para upgrades do Kubernetes), um `PodDisruptionBudget` (PDB) impede o plano de controlo de despejar simultaneamente mais Pods do que o limite seguro (ex.: `minAvailable: 2` ou `maxUnavailable: 1`), garantindo que a aplicação nunca perde quórum ou capacidade mínima durante atualizações de infraestrutura.',
      ],
      technicalDetails: [
        {
          id: 'mod10-cap09-sub01',
          title: 'HA no Control Plane e Proteção Contra Evictions',
          content: [
            'Um cluster Kubernetes HA requer 3 ou 5 nós de Control Plane/etcd espalhados por 3 Zonas de Disponibilidade distintas (tolerando queda completa de 1 zona inteira no caso de 3 nós).',
            'Atenção: um PDB com `minAvailable: 100%` ou `maxUnavailable: 0` bloqueia para sempre qualquer `kubectl drain` — definir sempre margem pelo menos de 1 réplica disponível acima do mínimo.',
          ],
        },
      ],
      architecture: {
        description: [
          'Distribuição equilibrada de réplicas por 3 Zonas de Disponibilidade (`eu-west-1a`, `1b`, `1c`) protegidas por PDB durante drains.',
        ],
        components: [
          {
            name: 'TopologySpreadConstraints',
            role: 'Garante diferença máxima (`maxSkew: 1`) de Pods entre zonas e nós.',
            details: 'Substitui regras verbosas de `podAntiAffinity` na maioria dos casos.',
          },
          {
            name: 'PodDisruptionBudget (PDB)',
            role: 'Protege disponibilidade mínima durante evictions voluntárias (upgrades de nós, scale down).',
            details: 'Não impede falhas involuntárias de hardware, mas coordena manutenções seguras.',
          },
        ],
      },
      usageExamples: [
        'Serviços críticos e clusters Stateful (Kafka/etcd) distribuídos por 3 AZs com `maxUnavailable: 1` no PDB.',
      ],
      codeExamples: [
        {
          title: 'TopologySpreadConstraints Multi-AZ e PodDisruptionBudget (YAML)',
          language: 'yaml',
          explanation:
            'Distribui as réplicas equilibradamente pelas zonas de disponibilidade (`maxSkew: 1`) e garante que pelo menos 2 réplicas ficam sempre ativas durante manutenções de nós.',
          code: `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: orders-api-pdb
  namespace: production
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: orders-api
---
# Dentro de Deployment.spec.template.spec:
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: DoNotSchedule
    labelSelector:
      matchLabels:
        app: orders-api
  - maxSkew: 1
    topologyKey: kubernetes.io/hostname
    whenUnsatisfiable: ScheduleAnyway
    labelSelector:
      matchLabels:
        app: orders-api`,
        },
      ],
      advantages: [
        'Resiliência comprovada a falhas inteiras de datacenter/AZ e upgrades de Kubernetes sem downtime.',
      ],
      limitations: [
        'Comunicação frequente entre zonas (cross-AZ) acarreta pequena latência extra (~1 ms) e custos de tráfego inter-AZ em provedores cloud.',
      ],
      bestPractices: [
        'Definir sempre PDBs em serviços críticos de produção e em StatefulSets com quórum (ex.: `maxUnavailable: 1`).',
        'Nunca usar `replicas: 1` para workloads críticos em produção.',
      ],
      enterpriseUseCases: [
        'Plataformas bancárias e SaaS com SLA >= 99.95% executando upgrades mensais do cluster Kubernetes em horário comercial.',
      ],
      relatedTechnologies: [
        { name: 'Topology Aware Routing', relationship: 'Mantém tráfego Service->Pod preferencialmente dentro da mesma AZ para reduzir custos e latência.' },
      ],
      summary: [
        'HA requer múltiplas réplicas + `topologySpreadConstraints` Multi-AZ + `PodDisruptionBudget`.',
        'Um PDB com `maxUnavailable: 0` bloqueia upgrades de nós; deixar sempre margem operacional.',
      ],
    },
    {
      id: 'mod10-cap10',
      number: '10',
      title: 'Deployment de Aplicações Analíticas',
      subtitle: 'Spark on Kubernetes (Spark Operator), Kafka via Strimzi, StorageClasses dinâmicas e Node Pools dedicados.',
      definition: [
        'Executar aplicações analíticas e de engenharia de dados (Apache Spark, Apache Flink, Apache Kafka, Trino, Airflow) no Kubernetes permite consolidar workloads de dados e aplicações na mesma plataforma elástica cloud-native, aproveitando isolamento de dependências por imagem Docker e alocação dinâmica de nós.',
      ],
      theory: [
        'Cargas analíticas têm requisitos muito diferentes de APIs web: Executors Spark precisam de muita RAM, discos locais rápidos (`emptyDir` NVMe ou local SSDs) para ficheiros temporários de Shuffle e tolerância a interrupção (nós Spot via `taints`/`tolerations`); já brokers Kafka ou bases OLAP exigem discos persistentes duráveis de baixo `await` ligados por `StorageClass` `WaitForFirstConsumer` (para o disco ser criado na mesma AZ onde o Pod foi agendado!).',
      ],
      technicalDetails: [
        {
          id: 'mod10-cap10-sub01',
          title: 'Spark on Kubernetes e Node Pools Dedicados',
          content: [
            'No modo Spark on K8s (nativo ou via Spark Operator `SparkApplication`), o Driver corre num Pod que pede diretamente ao `kube-apiserver` a criação dinâmica de Pods Executors, destruindo-os ao terminar o job.',
            'Recomenda-se isolar nós específicos para workloads analíticos com `taints` (ex.: `workload=spark:NoSchedule`), garantindo que Jobs analíticos intensivos em I/O e memória nunca competem nem provocam despejo de APIs web voltadas ao cliente.',
          ],
        },
      ],
      architecture: {
        description: [
          'Cluster multi-pool: Node Pool General (APIs), Node Pool Stateful High-IOPS (Kafka/Strimzi com PVCs por AZ) e Node Pool Spot Elastic (Spark Executors efémeros).',
        ],
        components: [
          {
            name: 'Spark Operator / Flink Operator',
            role: 'Gestão declarativa via CRDs (`SparkApplication`, `FlinkDeployment`) e monitorização integrada.',
            details: 'Suporta Dynamic Allocation e Decommissioning em nós Spot.',
          },
          {
            name: 'StorageClass (`WaitForFirstConsumer`)',
            role: 'Atrasa o provisionamento do volume EBS/Disk até o Pod StatefulSet ser agendado numa AZ.',
            details: 'Impede o erro clássico de volume criado na AZ-A e Pod agendado na AZ-B.',
          },
        ],
      },
      usageExamples: [
        'Execução de pipelines Spark diários sobre nós Spot geridos via SparkApplication CRD sem manter clusters ociosos 24/7.',
      ],
      codeExamples: [
        {
          title: 'CRD SparkApplication em Kubernetes com Node Affinity e Tolerations Spot (YAML)',
          language: 'yaml',
          explanation:
            'Declara um job PySpark executado nativamente em Kubernetes isolando os Executors num pool elástico de instâncias Spot.',
          code: `apiVersion: sparkoperator.k8s.io/v1beta2
kind: SparkApplication
metadata:
  name: silver-orders-daily
  namespace: data-pipelines
spec:
  type: Python
  pythonVersion: "3"
  mode: cluster
  image: ghcr.io/empresa/spark-iceberg:3.5.1
  mainApplicationFile: local:///opt/spark/jobs/silver_orders.py
  sparkVersion: "3.5.1"
  driver:
    cores: 2
    memory: "4g"
    serviceAccount: spark-driver-sa
  executor:
    cores: 4
    instances: 6
    memory: "14g"
    tolerations:
      - key: "spot-analytics"
        operator: "Exists"
        effect: "NoSchedule"
    nodeSelector:
      node-pool: analytics-spot`,
        },
      ],
      advantages: [
        'Partilha eficiente de infraestrutura, empacotamento isolado de dependências Python/Java por job e escalabilidade instantânea.',
      ],
      limitations: [
        'Exige atenção ao throughput de shuffle em Spark (discos efémeros NVMe ou Celeborn/Remote Shuffle Service) e limites do API Server em picos extremos de criação de Pods.',
      ],
      bestPractices: [
        'Usar `volumeBindingMode: WaitForFirstConsumer` nas StorageClasses para workloads stateful.',
        'Separar nós analíticos pesados de nós transacionais críticos usando Node Pools com `taints` e `tolerations`.',
      ],
      enterpriseUseCases: [
        'Plataformas modernas de dados correndo Airflow + Spark + Trino + Kafka unificados sobre EKS/AKS/GKE.',
      ],
      relatedTechnologies: [
        { name: 'Apache Celeborn / YuniKorn', relationship: 'Remote Shuffle Service e Scheduler avançado com filas hierárquicas para Spark on K8s.' },
      ],
      summary: [
        'Workloads analíticos no Kubernetes beneficiam de Node Pools dedicados (Spot para Spark, SSD + `WaitForFirstConsumer` para Kafka).',
        'Operators (Spark, Flink, Strimzi) encapsulam operações complexas em CRDs declarativos.',
      ],
    },
    {
      id: 'mod10-cap11',
      number: '11',
      title: 'Segurança e Extensibilidade Kubernetes: RBAC, PSS, CRDs e Helm',
      subtitle: 'Least privilege com Role/ClusterRole, Pod Security Standards (Restricted), Custom Resource Definitions, Operator Pattern e Helm Charts.',
      definition: [
        'A segurança e extensibilidade no Kubernetes assentam em três pilares: controlo de autorização granular via RBAC (Role-Based Access Control), endurecimento de execução dos contentores via Pod Security Standards (PSS) e extensão declarativa da API nativa através de CRDs (Custom Resource Definitions), Operators e empacotamento parametrizado com Helm.',
      ],
      theory: [
        'O RBAC do Kubernetes é puramente aditivo (não existem regras `Deny` explícitas): um sujeito (`User`, `Group` ou `ServiceAccount` de um Pod) começa sem permissões e recebe apenas ações (`get`, `list`, `watch`, `create`, `patch`) sobre recursos específicos ligados por um `RoleBinding` (escopo de Namespace) ou `ClusterRoleBinding` (todo o cluster).',
        'Já o Operator Pattern combina CRDs (novos tipos YAML no `kube-apiserver`, como `PostgresCluster` ou `K10 Policy`) com um Controlador dedicado em execução no cluster que observa esses CRDs e automatiza tarefas operacionais de Dia-2 (backups, upgrades sem downtime, failover).',
      ],
      technicalDetails: [
        {
          id: 'mod10-cap11-sub01',
          title: 'Pod Security Standards (Privileged, Baseline, Restricted)',
          content: [
            'Privileged: sem restrições (apenas para daemons CNI/CSI do sistema).',
            'Baseline: bloqueia privilégios óbvios (`privileged: true`, `hostNetwork`, `hostPID`).',
            'Restricted: padrão recomendado para produção aplicacional — obriga `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities.drop: ["ALL"]` e perfil `seccompProfile: RuntimeDefault`.',
          ],
        },
        {
          id: 'mod10-cap11-sub02',
          title: 'Helm Charts e Gestão de Releases',
          content: [
            'Helm empacota múltiplos manifestos Kubernetes (Deployments, Services, RBAC, NetworkPolicies) com templates Go e ficheiros `values.yaml` por ambiente (dev/staging/prod), mantendo histórico de revisões para rollbacks instantâneos (`helm rollback`).',
          ],
        },
      ],
      architecture: {
        description: [
          'Cadeia de segurança de admissão no `kube-apiserver`: Autenticação (OIDC/Token) -> Autorização (RBAC) -> Admission Control (Pod Security Admission / Kyverno) -> Persistência no `etcd`.',
        ],
        components: [
          {
            name: 'RBAC & ServiceAccounts',
            role: 'Restringe cada Pod e utilizador apenas aos recursos estritamente necessários no seu namespace.',
            details: 'Desativar `automountServiceAccountToken` em Pods que não comunicam com o API Server.',
          },
          {
            name: 'Pod Security Admission / Kyverno',
            role: 'Rejeita na admissão qualquer Pod que tente correr como `root` ou montar volumes do nó host.',
            details: 'Aplicado por labels de namespace (`pod-security.kubernetes.io/enforce: restricted`).',
          },
        ],
      },
      usageExamples: [
        'Configuração de Namespace restrito com Pod Security Restricted e Role RBAC mínima para pipeline CI/CD.',
      ],
      codeExamples: [
        {
          title: 'RBAC Mínimo + Pod Security Standard Restricted (YAML)',
          language: 'yaml',
          explanation:
            'Aplica perfil de segurança `restricted` no namespace `payments` e concede ao ServiceAccount apenas leitura/atualização de Deployments nesse namespace.',
          code: `apiVersion: v1
kind: Namespace
metadata:
  name: payments
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/warn: restricted
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer-minimal
  namespace: payments
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch", "update", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: bind-ci-deployer
  namespace: payments
subjects:
  - kind: ServiceAccount
    name: ci-deployer
    namespace: payments
roleRef:
  kind: Role
  name: deployer-minimal
  apiGroup: rbac.authorization.k8s.io`,
        },
      ],
      advantages: [
        'Contenção de blast radius por namespace e padronização automatizada de operações complexas via Operators e Helm.',
      ],
      limitations: [
        'Políticas `restricted` sem planeamento quebram imagens de terceiros legadas que escrevem no filesystem raiz ou correm como UID 0.',
      ],
      bestPractices: [
        'Nunca atribuir `cluster-admin` a contas de CI/CD ou Operators aplicacionais; usar `Roles` por namespace.',
        'Ativar `pod-security.kubernetes.io/enforce: restricted` em todos os namespaces de aplicações.',
      ],
      enterpriseUseCases: [
        'Clusters multi-tenant onde dezenas de equipas partilham o mesmo plano de controlo Kubernetes sob isolamento RBAC e NetworkPolicy.',
      ],
      relatedTechnologies: [
        { name: 'Helm / Kyverno / OPA Gatekeeper', relationship: 'Ferramentas padrão de empacotamento e Policy-as-Code no Kubernetes.' },
      ],
      summary: [
        'RBAC no Kubernetes é aditivo e deve seguir o princípio do menor privilégio com `Role`/`RoleBinding` por namespace.',
        'Pod Security Standards (`restricted`), CRDs/Operators e Helm formam a base de produção segura e extensível.',
      ],
    },
  ],
};
