import { ModuleData } from '../../types/knowledge';

export const module14: ModuleData = {
  id: 'plataformas-backup-storage',
  number: '14',
  slug: 'plataformas-enterprise-virtualizacao-troubleshooting',
  title: 'Plataformas Enterprise, Virtualização e Troubleshooting',
  shortTitle: 'Plataformas e Troubleshooting',
  domain: 'protecao-continuidade',
  domainLabel: 'Proteção & Continuidade',
  iconName: 'ShieldCheck',
  description:
    'Arquitetura e operação multi-plataforma: Veeam Backup & Replication, Rubrik CDM/RSC, Kasten K10 (Kubernetes), IBM Storage Protect (TSM), NetApp ONTAP (Snapshots/SnapMirror/SnapVault) e Active IQ, proteção VMware VADP/CBT, proteção Cloud e análise avançada de logs e troubleshooting.',
  objectives: [
    'Arquitetar e operar soluções Veeam, Rubrik, Kasten K10, IBM Storage Protect e NetApp ONTAP.',
    'Dominar o ecossistema VMware vSphere VADP, Changed Block Tracking (CBT) e modos de transporte SAN/HotAdd/NBD.',
    'Utilizar NetApp Active IQ e Unified Manager para monitorização preditiva, risco de capacidade e triagem de alertas.',
    'Executar análise estruturada de logs, diagnóstico de gargalos (Source/Proxy/Network/Target) e resolução de falhas de backup.',
  ],
  chapters: [
    {
      id: 'mod14-cap01',
      number: '01',
      title: 'Veeam Backup & Replication (VBR)',
      subtitle: 'Arquitetura distribuída (Backup Server, Proxies, Repositories, Mount Server), Data Movers, SOBR e Linux Hardened Repository.',
      definition: [
        'O Veeam Backup & Replication (VBR) é uma plataforma enterprise de proteção de dados construída sobre uma arquitetura modular e distribuída que separa o plano de controlo (Backup Server + Base de Dados PostgreSQL) dos motores de transferência de blocos (Backup Proxies e Repository Data Movers).',
      ],
      theory: [
        'O Backup Server coordena agendamentos, catálogo e alocação de tarefas, mas não deve processar fluxos pesados de dados em ambientes médios/grandes. Essa carga recai sobre os Backup Proxies (que leem blocos da origem, aplicam compressão/deduplicação em memória e enviam pela rede) e os Backup Repositories (onde o Data Mover local grava os ficheiros `.vbk`/`.vib`).',
        'A consola VBR integra nativamente o vPower NFS / Mount Server para Instant Recovery e File-Level Recovery, bem como o SureBackup para testes automatizados em Virtual Labs.',
      ],
      technicalDetails: [
        {
          id: 'mod14-cap01-sub01',
          title: 'Linux Hardened Repository (Imutabilidade Nativa On-Premises)',
          content: [
            'Implementado sobre um servidor Linux dedicado (fora do domínio Active Directory) com filesystem XFS (`reflink=1`). O VBR comunica via um serviço de transporte efémero durante a instalação usando credenciais sudo de uso único (posteriormente removidas) e aplica o atributo de kernel `chattr +i` aos ficheiros de backup.',
            'Como SSH fica desativado e a conta de transporte não tem privilégios root, mesmo um atacante que comprometa o servidor VBR não consegue apagar os backups antes da data de expiração.',
          ],
        },
        {
          id: 'mod14-cap01-sub02',
          title: 'Estatísticas de Gargalo (Bottleneck Analysis)',
          content: [
            'Cada tarefa VBR reporta quatro percentagens críticas: Source (leitura lenta na origem/storage), Proxy (CPU insuficiente no Proxy), Network (saturação de link ou NBD lento) e Target (escrita lenta no repositório). Identificar qual componente atinge ~99% orienta diretamente o tuning.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo completo entre vCenter/ESXi, Backup Proxy (VADP) e Scale-Out Backup Repository com Linux Hardened + S3 Object Lock.',
        ],
        diagramId: 'veeam-vmware-vadp',
        components: [
          {
            name: 'Veeam Backup Server',
            role: 'Control Plane centralizado com base de dados de configuração e catálogo.',
            details: 'Recomenda-se manter Configuration Backup encriptado exportado off-site diariamente.',
          },
          {
            name: 'Backup Proxy (Windows ou Linux)',
            role: 'Executa leitura VADP/Hyper-V, compressão LZ4/Zstd e deduplicação de blocos.',
            details: 'Dimensionado por 1 vCPU e 2 GB RAM por tarefa concorrente.',
          },
          {
            name: 'Scale-Out Backup Repository (SOBR)',
            role: 'Pool lógico unificando Performance Tier (XFS) e Capacity Tier (S3 WORM).',
            details: 'Executa políticas Copy/Move transparentes para os Backup Jobs.',
          },
        ],
      },
      usageExamples: [
        'Auditoria automatizada diária de estado dos Jobs, pontos de restauro e gargalos de performance via Veeam PowerShell.',
      ],
      codeExamples: [
        {
          title: 'Relatório Operacional de Jobs e Gargalos (Veeam PowerShell)',
          language: 'powershell',
          explanation:
            'Extrai estado das últimas sessões VBR, duração, dados transferidos e componente de gargalo reportado para triagem operacional.',
          code: `Import-Module Veeam.Backup.PowerShell

Get-VBRJob | Sort-Object Name | ForEach-Object {
    $session = $_.FindLastSession()
    if ($session) {
        [PSCustomObject]@{
            JobName       = $_.Name
            Result        = $session.Result
            Bottleneck    = $session.Progress.BottleneckInfo
            ReadGB        = [math]::Round($session.Progress.ReadSize / 1GB, 2)
            TransferredGB = [math]::Round($session.Progress.TransferedSize / 1GB, 2)
            DurationMin   = [math]::Round(($session.EndTime - $session.CreationTime).TotalMinutes, 1)
        }
    }
} | Format-Table -AutoSize`,
        },
      ],
      advantages: [
        'Flexibilidade máxima de deployment (agnosticismo de hardware), Fast Clone em XFS/ReFS, Instant Recovery maduro e imutabilidade simples sem appliances proprietários caros.',
      ],
      limitations: [
        'O Backup Server corre tradicionalmente em Windows (ou Linux na geração mais recente), exigindo endurecimento rigoroso (hardening) contra ataques ao Active Directory caso não seja isolado.',
      ],
      bestPractices: [
        'Nunca ingressar o Veeam Backup Server nem os Proxies/Repositórios no domínio Active Directory de produção.',
        'Ativar Configuration Backup diário encriptado com password guardada em cofre separado (ex.: Password Vault).',
      ],
      enterpriseUseCases: [
        'Proteção unificada de centenas de VMs VMware/Hyper-V, file shares NAS, servidores físicos e cargas AWS/Azure.',
      ],
      relatedTechnologies: [
        { name: 'Kasten K10', relationship: 'Solução irmã da Veeam dedicada nativamente a Kubernetes.' },
      ],
      summary: [
        'VBR separa Control Plane (Backup Server) de Data Plane (Proxies e Repositories).',
        'A análise de Bottleneck (Source/Proxy/Network/Target) e o Linux Hardened Repository XFS são pilares da operação VBR.',
      ],
    },
    {
      id: 'mod14-cap02',
      number: '02',
      title: 'Rubrik Security Cloud e Cluster CDM',
      subtitle: 'Arquitetura scale-out imutável (Atlas File System), SLA Domains declarativos, Zero-Trust e deteção de anomalias.',
      definition: [
        'O Rubrik (Rubrik Cloud Data Management / Rubrik Security Cloud) é uma plataforma scale-out de proteção e ciber-resiliência baseada em software appliance convergente que unifica backup, catálogo, deduplicação e armazenamento imutável nativo numa arquitetura distribuída sem servidores de media ou proxies tradicionais.',
      ],
      theory: [
        'Ao contrário da abordagem imperativa tradicional ("criar job X às 22h para o repositório Y com retenção Z"), o Rubrik introduz SLA Domains declarativos: define-se apenas o objetivo de negócio (ex.: "RPO 4h, reter 30 dias localmente, arquivar para S3 após 14 dias, replicar para DR") e associa-se o SLA a clusters, tags vSphere ou namespaces.',
        'Todos os dados ingeridos são gravados no Atlas Distributed File System em formato append-only imutável: os ficheiros armazenados nunca são expostos via SMB/NFS escrevível à rede corporativa nem podem ser alterados mesmo via API sem consenso de segurança (Retention Lock).',
      ],
      technicalDetails: [
        {
          id: 'mod14-cap02-sub01',
          title: 'SLA Domains e Herança Hierárquica',
          content: [
            'Um SLA Domain atribuído ao nível de vCenter, Folder ou Tag é herdado automaticamente por novas VMs ou bases de dados criadas nesse escopo, eliminando o risco clássico de novas máquinas ficarem desprotegidas por esquecimento operacional.',
          ],
        },
        {
          id: 'mod14-cap02-sub02',
          title: 'Deteção de Anomalias, Threat Hunting e Live Mount',
          content: [
            'O Rubrik analisa continuamente metadados entre snapshots consecutivos (taxa de criação/eliminação de ficheiros e entropia) para alertar sobre provável encriptação por ransomware.',
            'Com Live Mount, o cluster Rubrik apresenta diretamente via NFS/SMB um volume instantâneo para recuperação imediata de VMs ou bases SQL Server sem cópia prévia de terabytes.',
          ],
        },
      ],
      architecture: {
        description: [
          'Cluster multi-nó convergente (Brik) com sistema de ficheiros distribuído Atlas, replicação P2P e plano de controlo SaaS (RSC).',
        ],
        components: [
          {
            name: 'Atlas Distributed File System',
            role: 'Sistema de ficheiros zero-trust imutável com erasure coding entre nós do cluster.',
            details: 'Imune a apagamento por protocolos de rede externos (SMB/NFS não montáveis para escrita).',
          },
          {
            name: 'SLA Domain Engine',
            role: 'Escalona automaticamente janelas para cumprir RPO declarado sem colisões manuais.',
            details: 'Gere backups locais, arquivo S3/Azure e replicação DR numa única política.',
          },
          {
            name: 'Rubrik Security Cloud (Control Plane)',
            role: 'Governa múltiplos clusters on-premises e cloud com Threat Analytics e Quórum MFA.',
            details: 'Ações destrutivas exigem aprovação dupla (Two-Person Rule) em modo Retention Lock.',
          },
        ],
      },
      usageExamples: [
        'Automação via API REST Rubrik para atribuir SLA Domains por tags ou consultar eventos de anomalia de entropia.',
      ],
      codeExamples: [
        {
          title: 'Consulta de Estado de SLA Domains e Anomalias via API REST / GraphQL',
          language: 'bash',
          explanation:
            'Exemplo de consulta automatizada à API GraphQL do Rubrik Security Cloud para auditar proteção e alertas de segurança.',
          code: `curl -sS -X POST "https://customer.my.rubrik.com/api/graphql" \\
  -H "Authorization: Bearer \${RUBRIK_API_TOKEN}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "query": "query { slaDomains(first: 10) { nodes { id name protectedObjectCount } } }"
  }' | jq '.data.slaDomains.nodes'`,
        },
      ],
      advantages: [
        'Simplicidade operacional extrema com SLA Domains, arquitetura scale-out linear e imutabilidade nativa desde o design.',
      ],
      limitations: [
        'Custo inicial mais elevado e menor granularidade para personalizar infraestruturas heterogéneas legadas fora dos conectores suportados.',
      ],
      bestPractices: [
        'Ativar SLA Retention Lock para impedir redução maliciosa de retenções mesmo por administradores autenticados.',
        'Atribuir SLAs preferencialmente por Tags/Categorias vSphere ou Kubernetes Labels para auto-proteção de novos workloads.',
      ],
      enterpriseUseCases: [
        'Organizações focadas em Zero Trust Data Security que procuram consolidação numa plataforma única orientada a APIs.',
      ],
      relatedTechnologies: [
        { name: 'Cohesity / Commvault', relationship: 'Plataformas concorrentes no segmento enterprise scale-out e cyber-resilience.' },
      ],
      summary: [
        'Rubrik substitui agendamentos imperativos por SLA Domains declarativos com herança automática.',
        'O sistema Atlas garante imutabilidade zero-trust nativa e análise contínua de anomalias de ransomware.',
      ],
    },
    {
      id: 'mod14-cap03',
      number: '03',
      title: 'Kasten K10 e Proteção de Workloads Kubernetes',
      subtitle: 'Proteção application-centric, CSI VolumeSnapshots, Kanister Blueprints, backups de etcd/CRDs e portabilidade multi-cluster.',
      definition: [
        'O Kasten K10 (by Veeam) é uma plataforma Kubernetes-native concebida especificamente para backup, recuperação e mobilidade aplicacional em clusters Kubernetes (EKS, AKS, GKE, OpenShift, Rancher), operando na camada lógica da aplicação (Namespace) em vez de proteger apenas nós worker subjacentes.',
      ],
      theory: [
        'Fazer backup tradicional às VMs dos Worker Nodes de um cluster Kubernetes não garante recuperação válida de aplicações containerizadas: os Pods são efémeros, o estado das redes/Services/Deployments reside no `etcd` (API Server) e os volumes persistentes (PVCs) são montados dinamicamente via Container Storage Interface (CSI).',
        'O Kasten K10 descobre dinamicamente toda a árvore de recursos de um namespace (Deployments, StatefulSets, Services, Ingress, ConfigMaps, Secrets, CRDs e PVCs), dispara snapshots CSI dos volumes e coordena hooks consistentes para bases de dados em contentores via projeto open-source Kanister.',
      ],
      technicalDetails: [
        {
          id: 'mod14-cap03-sub01',
          title: 'CSI VolumeSnapshots vs. Exportação Off-Cluster',
          content: [
            'Um VolumeSnapshot CSI fica normalmente no mesmo storage array ou zona cloud do cluster (rápido para rollback local, vulnerável se o cluster ou storage cair).',
            'Para verdadeira proteção 3-2-1, uma Policy do Kasten K10 combina Snapshot local frequente com uma fase de Export para um Location Profile externo (Object Storage S3 com imutabilidade Object Lock ou NFS), permitindo restaurar ou migrar a aplicação para um cluster completamente distinto.',
          ],
        },
        {
          id: 'mod14-cap03-sub02',
          title: 'Kanister Blueprints para Consistência de Bases de Dados em K8s',
          content: [
            'Kanister é um framework extensível baseado em CRDs (`Blueprint`) que executa ações dentro ou junto aos Pods antes e depois do snapshot: por exemplo, invocar `pg_backup_start()`, `FLUSH TABLES WITH READ LOCK` ou `mongodump` em stream direto para S3 sem necessitar de storage local extra no Pod.',
          ],
        },
      ],
      architecture: {
        description: [
          'Captura unificada de metadados da API Kubernetes, hooks Kanister e CSI Snapshots com exportação imutável para Object Storage.',
        ],
        diagramId: 'kasten-k8s-protection',
        components: [
          {
            name: 'K10 Policy & Catalog Engine',
            role: 'Seleciona aplicações por Namespace ou Label Selector e aplica retenção GFS.',
            details: 'Gera artefactos `RestorePoint` versionados e auditáveis via `kubectl`.',
          },
          {
            name: 'CSI Snapshotter & Data Mover',
            role: 'Orquestra `VolumeSnapshot` via `VolumeSnapshotClass` e copia blocos para S3.',
            details: 'Suporta Kopia/Generic Volume Backup quando o driver CSI não tem snapshots nativos.',
          },
          {
            name: 'Transform Sets (Restauro Multi-Cluster)',
            role: 'Altera StorageClasses, domínios Ingress ou namespaces durante o restauro noutro cluster.',
            details: 'Exemplo: converter `gp3` (AWS) para `managed-csi` (Azure) ao migrar de cloud.',
          },
        ],
      },
      usageExamples: [
        'Política declarativa Kasten K10 para proteger todos os namespaces com label `backup-tier: critical` e exportar para S3 imutável.',
      ],
      codeExamples: [
        {
          title: 'Manifesto Declarativo Kasten K10 Policy + Kanister Blueprint',
          language: 'yaml',
          explanation:
            'Define política K10 horária com retenção e exportação S3 selecionando aplicações por label Kubernetes.',
          code: `apiVersion: config.kio.kasten.io/v1alpha1
kind: Policy
metadata:
  name: prod-stateful-hourly-immutable
  namespace: kasten-io
spec:
  comment: "Protecao horaria com exportacao off-cluster imutavel"
  frequency: "@hourly"
  retention:
    hourly: 24
    daily: 7
    weekly: 4
    monthly: 12
  selector:
    matchExpressions:
      - key: k10.kasten.io/appNamespace
        operator: In
        values: ["erp-core", "payments-db"]
  actions:
    - action: backup
      backupParameters:
        profile:
          name: s3-worm-eu-west
          namespace: kasten-io
    - action: export
      exportParameters:
        frequency: "@daily"
        profile:
          name: s3-worm-eu-west
          namespace: kasten-io
        exportData:
          enabled: true`,
        },
      ],
      comparisonTable: {
        title: 'Kasten K10 vs. Velero (Proteção Kubernetes)',
        headers: ['Critério', 'Kasten K10', 'Velero (Open Source)'],
        rows: [
          ['Interface e Operação', 'UI Web completa + CRDs Kubernetes', 'CLI (`velero`) + CRDs YAML'],
          ['Consistência Aplicacional', 'Kanister Blueprints nativos avançados', 'Pre/Post Pod exec hooks simples'],
          ['Imutabilidade S3 Object Lock', 'Suportada nativamente por perfil', 'Limitada/dependente de configuração de bucket'],
          ['Transformações Multi-Cluster', 'Editor declarativo e preview de transforms', 'Resource modifiers YAML básicos'],
        ],
      },
      advantages: [
        'Proteção completa da aplicação (YAML + Secrets + PVCs), portabilidade entre clusters/clouds e consistência aplicacional via Kanister.',
      ],
      limitations: [
        'Exige driver CSI com suporte a VolumeSnapshots (ou fallback via data mover genérico com maior impacto de I/O no Pod).',
      ],
      bestPractices: [
        'Separar explicitamente a estratégia de proteção das aplicações (Kasten/Velero) da proteção do próprio Control Plane (`etcd` snapshots e manifestos GitOps).',
        'Validar `VolumeSnapshotClass` com `deletionPolicy: Retain` ou exportação imediata para fora do cluster.',
      ],
      enterpriseUseCases: [
        'Clusters OpenShift/EKS executando PostgreSQL Operator, Kafka StatefulSets e GitLab com requisitos de DR multi-região.',
      ],
      relatedTechnologies: [
        { name: 'Velero / Kanister', relationship: 'Alternativa open-source CLI e motor de blueprints usado pelo ecossistema K8s.' },
      ],
      summary: [
        'Kasten K10 protege aplicações Kubernetes como unidades atómicas (manifestos API + Secrets + PVCs).',
        'Combina CSI VolumeSnapshots rápidos com Export S3 imutável e Kanister Blueprints para bases de dados.',
      ],
    },
    {
      id: 'mod14-cap04',
      number: '04',
      title: 'IBM Storage Protect (Tivoli Storage Manager)',
      subtitle: 'Arquitetura Server/Node/Policy Domain/Management Class, Incremental Forever, Container Storage Pools e proteção DB2/Oracle.',
      definition: [
        'O IBM Storage Protect (anteriormente IBM Spectrum Protect e Tivoli Storage Manager - TSM) é uma plataforma enterprise histórica de elevada escala orientada a backups Incremental Forever, deduplicação avançada e retenção hierárquica baseada em políticas.',
      ],
      theory: [
        'A grande filosofia diferenciadora do IBM Storage Protect é o conceito de Progressive Incremental (Incremental Forever) desde a sua origem: após um primeiro backup completo de cada ficheiro, apenas ficheiros novos ou modificados são enviados para o servidor, eliminando janelas semanais de Full backup e mantendo uma base de dados relacional interna (DB2) que sabe exatamente que versões ativas e inativas compõem o estado de qualquer data.',
        'A governança é estruturada em Policy Domains -> Policy Sets -> Management Classes -> Copy Groups, onde se definem `VEREXISTS` (versões de ficheiros ativos), `VERDELETED` (versões após eliminação na origem), `RETEXTRA` e `RETONLY` (dias de retenção).',
      ],
      technicalDetails: [
        {
          id: 'mod14-cap04-sub01',
          title: 'Storage Pools: Directory-Container vs. Legacy Pools',
          content: [
            'Directory-Container Storage Pools (introduzidos nas versões modernas) fornecem deduplicação inline e compressão nativa sobre sistemas de ficheiros locais sem necessidade de migração tradicional para fita, suportando replicação de nó (Node Replication) entre servidores Storage Protect e tiering direto para Cloud Object Storage (Cloud-Container Pools).',
          ],
        },
        {
          id: 'mod14-cap04-sub02',
          title: 'Integração Data Protection (TDP) para Bases de Dados e Virtualização',
          content: [
            'Módulos dedicados (IBM Storage Protect for Databases / for Virtual Environments) interagem diretamente com Oracle RMAN (via SBT_TAPE library), IBM DB2, SAP HANA (Backint) e VMware VADP.',
          ],
        },
      ],
      architecture: {
        description: [
          'Hierarquia de políticas (Domain -> Management Class -> Copy Group) ligando Nodes clientes aos Container Storage Pools e réplica DR.',
        ],
        components: [
          {
            name: 'Storage Protect Server (DB2 Catalog)',
            role: 'Gere metadados de milhões de objetos, retenção por versão e deduplicação.',
            details: 'Exige NVMe rápido para o DB2 database e Active Log para evitar gargalos de catálogo.',
          },
          {
            name: 'Backup-Archive Client (`dsmc` / `dsmcad`)',
            role: 'Agente Linux/Windows que executa backups incrementais progressivos e restauros.',
            details: 'Usa ficheiros `dsm.sys` / `dsm.opt` para definir servidor, porta e regras `INCLUDE/EXCLUDE`.',
          },
          {
            name: 'Operations Center & `dsmadmc`',
            role: 'Portal web e consola administrativa CLI para gerir schedules, alertas e replicação.',
            details: 'Comandos administrativos `QUERY EVENT`, `QUERY PROCESS`, `QUERY ACTLOG` são essenciais na triagem.',
          },
        ],
      },
      usageExamples: [
        'Inspeção diária de falhas de agendamento, atividade do servidor e ocupação de Storage Pools via `dsmadmc`.',
      ],
      codeExamples: [
        {
          title: 'Comandos Essenciais de Administração e Diagnóstico (`dsmadmc` e `dsmc`)',
          language: 'bash',
          explanation:
            'Verifica eventos falhados das últimas 24 horas, processos em curso, saúde de storage pools e consulta `actlog` para triagem.',
          code: `# Consultar eventos de backup das últimas 24h que não terminaram em Completed
dsmadmc -id=admin_ops -password="$TSM_PASS" \\
  "QUERY EVENT * * BEGINDATE=TODAY-1 ENDDATE=TODAY EXCEPTIONSONLY=YES"

# Verificar capacidade e estado dos Storage Pools (Container / Cloud / Tape)
dsmadmc -id=admin_ops -password="$TSM_PASS" "QUERY STGPOOL F=D"

# Pesquisar erros recentes no Activity Log (ANR*E)
dsmadmc -id=admin_ops -password="$TSM_PASS" \\
  "QUERY ACTLOG BEGINDATE=TODAY-1 SEARCH=ANR*E"

# No cliente Linux (dsmc): listar backups existentes e restaurar diretório específico
dsmc query backup "/app/config/*" -subdir=yes
dsmc restore "/app/config/*" /tmp/restore_test/ -subdir=yes -replace=all`,
        },
      ],
      advantages: [
        'Escalabilidade comprovada para petabytes e dezenas de milhares de clientes com modelo Incremental Forever extremamente eficiente em rede.',
      ],
      limitations: [
        'Curva de aprendizagem acentuada da terminologia e modelo de retenção baseado em versões (`VEREXISTS`/`RETEXTRA`), diferente da retenção simples por dia.',
      ],
      bestPractices: [
        'Manter o backup da base de dados DB2 interna do Storage Protect (`BACKUP DB`) e o ficheiro `devconfig`/`volhist` num destino externo seguro diariamente.',
        'Garantir `EXPIRATION` agendada regularmente para libertar chunks órfãos nos Directory-Container Pools.',
      ],
      enterpriseUseCases: [
        'Grandes instituições financeiras, administrações públicas e telecomunicações com ambientes heterogéneos mainframe/AIX/Linux/SAP e bibliotecas de fitas.',
      ],
      relatedTechnologies: [
        { name: 'IBM DB2 & SAP Backint', relationship: 'Motores empresariais com integração nativa de streams para Storage Protect.' },
      ],
      summary: [
        'IBM Storage Protect assenta em Incremental Forever gerido por Management Classes e Copy Groups.',
        '`dsmadmc` (`QUERY EVENT`, `QUERY ACTLOG`, `QUERY STGPOOL`) é a ferramenta central de operação e troubleshooting.',
      ],
    },
    {
      id: 'mod14-cap05',
      number: '05',
      title: 'NetApp ONTAP: Snapshots, SnapMirror e SnapVault',
      subtitle: 'Arquitetura WAFL Redirect-on-Write, replicação SnapMirror vs. SnapVault, SnapLock WORM e Autonomous Ransomware Protection (ARP).',
      definition: [
        'O NetApp ONTAP é o sistema operativo de storage enterprise que alimenta arrays AFF/FAS e Cloud Volumes ONTAP, destacando-se pelo sistema de ficheiros WAFL (Write Anywhere File Layout) que viabiliza snapshots instantâneos sem impacto de performance e replicação eficiente de blocos alterados entre clusters.',
      ],
      theory: [
        'Ao contrário de snapshots Copy-on-Write tradicionais que sofrem penalização de leitura-cópia-escrita na primeira modificação de cada bloco, o WAFL utiliza Redirect-on-Write: um Snapshot é simplesmente um conjunto congelado de ponteiros para os blocos atuais em disco. Novas escritas são gravadas em novos blocos livres sem nunca mover os blocos antigos, tornando milhares de snapshots virtualmente livres de overhead de CPU/IOPS.',
        'A replicação entre clusters distingue dois modos complementares: SnapMirror (espelha a retenção exata da origem para Disaster Recovery rápido com RPO baixo) e SnapVault (arquiva snapshots de retenção longa no destino mesmo depois de os snapshots diários expirarem na origem).',
      ],
      technicalDetails: [
        {
          id: 'mod14-cap05-sub01',
          title: 'SnapLock (WORM) e Autonomous Ransomware Protection (ARP)',
          content: [
            'SnapLock Compliance/Enterprise bloqueia volumes ou ficheiros específicos em modo WORM; com Tamperproof Snapshots, nem o administrador do cluster consegue apagar snapshots antes do prazo.',
            'O ARP analisa padrões anómalos de entropia e taxas anormais de renomeação/escrita em volumes NAS (SMB/NFS) em tempo real e dispara automaticamente um Snapshot de proteção antes que os dados originais sejam comprometidos.',
          ],
        },
        {
          id: 'mod14-cap05-sub02',
          title: 'FlexClone para Testes de DR e Ambientes QA Instantâneos',
          content: [
            'Usando os mesmos ponteiros WAFL, o FlexClone cria um clone gravável (read-write) de um volume de produção de vários terabytes em segundos ocupando zero espaço adicional inicial (apenas blocos alterados no clone consomem espaço), perfeito para validar bases de dados ou restauros.',
          ],
        },
      ],
      architecture: {
        description: [
          'Snapshots WAFL no site primário replicados via SnapMirror/SnapVault enquanto a telemetria AutoSupport alimenta alertas no Active IQ.',
        ],
        diagramId: 'netapp-snapmirror-activeiq',
        components: [
          {
            name: 'WAFL Snapshot Engine',
            role: 'Congela ponteiros de blocos em milissegundos sem degradação de latência.',
            details: 'Suporta recuperação instantânea por ficheiro (`~snapshot`) ou volume (`snap restore`).',
          },
          {
            name: 'SnapMirror / SnapVault',
            role: 'Transfere apenas blocos novos/alterados entre SVMs e clusters via Intercluster LIFs.',
            details: 'Suporta modo assíncrono, síncrono (SnapMirror Synchronous) e SnapMirror Business Continuity.',
          },
          {
            name: 'ARP & SnapLock',
            role: 'Deteção comportamental de ransomware e bloqueio WORM de snapshots.',
            details: 'Cria defesa em profundidade diretamente na camada de storage.',
          },
        ],
      },
      usageExamples: [
        'Verificação de lag de replicação SnapMirror, políticas de snapshots e estado de proteção ARP em clusters ONTAP.',
      ],
      codeExamples: [
        {
          title: 'Administração CLI ONTAP: Snapshots, SnapMirror Lag e FlexClone',
          language: 'bash',
          explanation:
            'Comandos operacionais diários na CLI do NetApp ONTAP para auditar relações SnapMirror, atraso de replicação (Lag Time) e criar clone de validação.',
          code: `# 1. Inspecionar todas as relações SnapMirror e verificar Lag Time / Healthy status
snapmirror show -fields source-path,destination-path,state,status,healthy,lag-time,last-transfer-error

# 2. Listar snapshots de um volume específico e espaço ocupado em blocos únicos
volume snapshot show -vserver svm_prod -volume vol_erp_data

# 3. Forçar atualização manual fora da janela programada
snapmirror update -destination-path svm_dr:vol_erp_data_dr

# 4. Criar FlexClone instantâneo a partir do último snapshot no DR para teste sem impacto
volume clone create -vserver svm_dr -flexclone vol_erp_test_clone \\
  -type RW -parent-volume vol_erp_data_dr -parent-snapshot daily.2026-11-18_0010`,
        },
      ],
      advantages: [
        'Snapshots instantâneos sem penalização de I/O, eficiência extrema de rede no SnapMirror e capacidades rápidas de recuperação via FlexClone/SnapRestore.',
      ],
      limitations: [
        'Snapshots locais e replicação não substituem backups externos independentes se todo o cluster ou políticas sem SnapLock forem comprometidos.',
      ],
      bestPractices: [
        'Monitorizar rigorosamente o `lag-time` de todas as relações SnapMirror e a reserva de espaço de snapshots (`snapshot reserve`) para evitar enchimento silencioso de volumes.',
        'Ativar Snapshot Locking e ARP nos volumes críticos NAS e datastores.',
      ],
      enterpriseUseCases: [
        'Infraestruturas VMware/NFS e file servers corporativos multi-terabyte com replicação contínua entre datacenters.',
      ],
      relatedTechnologies: [
        { name: 'NetApp Active IQ', relationship: 'Plataforma AIOps que monitoriza saúde, riscos e previsões de capacidade dos clusters ONTAP.' },
      ],
      summary: [
        'WAFL Redirect-on-Write permite snapshots e FlexClones instantâneos sem degradação de performance.',
        'SnapMirror replica para DR mantendo retenção espelhada; SnapVault arquiva históricos longos no destino.',
      ],
    },
    {
      id: 'mod14-cap06',
      number: '06',
      title: 'NetApp Active IQ e Active IQ Unified Manager',
      subtitle: 'Telemetria AutoSupport (ASUP), Risk Advisor, análise preditiva de capacidade/performance e gestão centralizada de alertas.',
      definition: [
        'O ecossistema NetApp Active IQ combina duas peças complementares: o Active IQ Unified Manager (AIQUM, instalado on-premises para monitorização em tempo real, alertas e governança de clusters ONTAP) e o Active IQ Digital Advisor (plataforma cloud AIOps que processa telemetria AutoSupport para identificar riscos conhecidos, vulnerabilidades e anomalias de firmware antes de causarem paragens).',
      ],
      theory: [
        'Enquanto ferramentas tradicionais de monitorização reagem apenas depois de um disco falhar ou de um volume atingir 95%, o Active IQ cruza a telemetria contínua (AutoSupport - ASUP) de toda a base instalada global para detetar padrões preditivos: bugs críticos de uma versão específica do ONTAP, incompatibilidades na matriz (IMT) entre HBA/Switch/ONTAP, falhas iminentes de SSDs ou previsão de esgotamento de agregados em N dias.',
      ],
      technicalDetails: [
        {
          id: 'mod14-cap06-sub01',
          title: 'Active IQ Unified Manager (AIQUM) na Operação Diária',
          content: [
            'Centraliza múltiplos clusters ONTAP num único painel: monitoriza latência por volume/LUN (`ms/op`), IOPS, throughput, crescimento de snapshots, saúde de relações SnapMirror (alertando se o `lag-time` exceder o RPO definido) e riscos de segurança (ex.: TLS 1.0 ativo, Telnet habilitado, snapshots não protegidos).',
            'Expõe ainda APIs REST consumidas por ferramentas de automação (Ansible/Terraform) e envia traps SNMP/Syslog ou webhooks para plataformas ITSM (ServiceNow, Jira, PagerDuty).',
          ],
        },
        {
          id: 'mod14-cap06-sub02',
          title: 'Wellness, Upgrade Advisor e Capacity Forecasting',
          content: [
            'No Digital Advisor (cloud), a secção Wellness agrega riscos classificados por gravidade (High/Medium/Low) ligados diretamente a Technical Advisories e procedimentos de correção.',
            'O Upgrade Advisor simula e gera planos passo-a-passo verificados para atualizar versões ONTAP sem interrupção (NDU - Non-Disruptive Upgrade).',
          ],
        },
      ],
      architecture: {
        description: [
          'Recolha contínua de métricas via APIs ONTAP para o AIQUM local e envio encriptado de pacotes AutoSupport para o Active IQ Digital Advisor.',
        ],
        components: [
          {
            name: 'AutoSupport (ASUP) Daemon',
            role: 'Envia pacotes semanais, diários e de evento crítico via HTTPS para análise AIOps.',
            details: 'Contém inventário de hardware, logs EMS, estatísticas de I/O e versões de firmware.',
          },
          {
            name: 'Active IQ Unified Manager (AIQUM)',
            role: 'Monitorização on-premises granular com retenção histórica de métricas e alertas de RPO/capacidade.',
            details: 'Suporta Storage QoS Policies adaptativas e proteção contra ransomware via eventos ONTAP.',
          },
          {
            name: 'Active IQ Digital Advisor',
            role: 'Motor cloud de recomendações proativas de risco, eficiência de armazenamento e roadmap de firmware.',
            details: 'Identifica riscos de segurança (CVEs), falhas conhecidas e otimizações de tiering FabricPool.',
          },
        ],
      },
      usageExamples: [
        'Triagem semanal de riscos no Active IQ e consulta à API REST do AIQUM para listar volumes perto do limite ou relações SnapMirror em atraso.',
      ],
      codeExamples: [
        {
          title: 'Consulta de Eventos Críticos e Volumes via API REST do Active IQ Unified Manager',
          language: 'bash',
          explanation:
            'Obtém eventos ativos não resolvidos e lista volumes com previsão crítica de esgotamento diretamente da API do AIQUM.',
          code: `# Listar eventos críticos ou de erro abertos no Active IQ Unified Manager
curl -sk -u "\${AIQUM_USER}:\${AIQUM_PASS}" \\
  "https://aiqum.corp.local/api/management-server/events?state=new&severity=critical,error" | \\
  jq '.records[] | {key, name, severity, source: .source.name, triggered_timestamp}'

# Consultar previsão de capacidade e latência de volumes via REST
curl -sk -u "\${AIQUM_USER}:\${AIQUM_PASS}" \\
  "https://aiqum.corp.local/api/datacenter/storage/volumes?max_records=20&order_by=space.used_percent desc" | \\
  jq '.records[] | {name, svm: .svm.name, used_pct: .space.used_percent, latency_ms: .statistics.latency_total}'`,
        },
      ],
      advantages: [
        'Previne incidentes graves (ex.: bugs de firmware ou saturação de agregados) antes do impacto ao negócio e reduz drasticamente o tempo de diagnóstico.',
      ],
      limitations: [
        'O Digital Advisor cloud requer conectividade AutoSupport (ou upload manual em ambientes air-gapped estritos).',
      ],
      bestPractices: [
        'Garantir que o envio AutoSupport (HTTPS) está ativo e validado em todos os nós de produção e DR.',
        'Configurar thresholds escalonados no AIQUM (Warning a 75%, Critical a 85% de utilização de agregado e alerta imediato se SnapMirror lag > 2x intervalo agendado).',
      ],
      enterpriseUseCases: [
        'Equipas de Storage/Backup gerindo múltiplos clusters ONTAP geograficamente distribuídos com foco em SLA proativo.',
      ],
      relatedTechnologies: [
        { name: 'NetApp ONTAP EMS', relationship: 'Event Management System interno dos nós ONTAP que origina os alertas.' },
      ],
      summary: [
        'AIQUM atua em tempo real on-premises sobre performance, capacidade e alertas SnapMirror; Active IQ Digital Advisor usa telemetria ASUP para prevenção AIOps.',
        'A monitorização proativa de riscos e lags evita falhas em cadeia nas janelas de backup e replicação.',
      ],
    },
    {
      id: 'mod14-cap07',
      number: '07',
      title: 'Proteção de Infraestruturas Virtualizadas VMware vSphere',
      subtitle: 'VMware VADP (vStorage APIs for Data Protection), Changed Block Tracking (CBT), Transport Modes (Direct SAN, HotAdd, NBD) e gestão de snapshots.',
      definition: [
        'A proteção agentless em VMware vSphere baseia-se nas VMware vStorage APIs for Data Protection (VADP), que permitem aos motores de backup aceder diretamente aos discos virtuais (VMDKs) no datastore através de snapshots VMware e Changed Block Tracking (CBT), sem instalar software de captura de blocos em cada VM.',
      ],
      theory: [
        'O fluxo padrão VADP segue uma sequência rigorosa: (1) pedido ao vCenter para criar um snapshot da VM (opcionalmente com quiescing via VMware Tools/VSS); (2) consulta via API `QueryChangedDiskAreas` para obter apenas os offsets modificados desde o último backup (CBT registado no ficheiro `*-ctk.vmdk`); (3) leitura direta dos blocos via Proxy usando o melhor Transport Mode disponível; (4) remoção e consolidação do snapshot no vCenter.',
        'A escolha do Transport Mode determina a velocidade do backup e o impacto na rede de gestão ESXi.',
      ],
      technicalDetails: [
        {
          id: 'mod14-cap07-sub01',
          title: 'Transport Modes VADP: Direct SAN, HotAdd e NBD/NBDSSL',
          content: [
            'Direct SAN Access: o Proxy físico lê diretamente os blocos da LUN Fibre Channel / iSCSI em modo read-only contornando totalmente os hosts ESXi e a rede TCP/IP de gestão. Máxima velocidade e zero impacto nos hosts.',
            'Virtual Appliance (HotAdd): o Proxy é uma VM; o ESXi anexa temporariamente os discos snapshot da VM-alvo ao SCSI controller do Proxy para leitura direta pelo barramento do hipervisor. Excelente para vSAN e ambientes 100% virtuais.',
            'Network Block Device (NBD / NBDSSL): os blocos trafegam pela rede de gestão (`vmk0`/NFC) do host ESXi até ao Proxy. É o modo mais lento e tem um limite rígido de ligações NFC simultâneas por host ESXi (tipicamente limitado pela memória NFC).',
          ],
        },
        {
          id: 'mod14-cap07-sub02',
          title: 'Gestão Crítica de Snapshots VMware e Snapshot Stun',
          content: [
            'Snapshots VMware NÃO são backups: cada snapshot congela o disco base em read-only e redireciona todas as escritas para ficheiros delta (`-000001.vmdk`). Snapshots deixados abertos durante semanas crescem até encher o datastore, degradam IOPS de leitura e causam congelamentos longos ("VM Stun") durante a consolidação (commit) especialmente em bases de dados com elevada taxa de escrita.',
          ],
        },
      ],
      architecture: {
        description: [
          'Comparação dos caminhos de dados entre Datastore/LUN, ESXi Host e Backup Proxy nos modos Direct SAN, HotAdd e NBD.',
        ],
        components: [
          {
            name: 'VMware CBT (`ctkEnabled`)',
            role: 'Bitmap em kernel ESXi que rastreia setores de 64 KB modificados desde o ChangeID anterior.',
            details: 'Reduz leituras em backups incrementais em até 98% evitando ler todo o VMDK.',
          },
          {
            name: 'HotAdd Proxy / SAN Proxy',
            role: 'Data Mover posicionado próximo ao storage (mesmo cluster/datacenter) para evitar NBD.',
            details: 'Proxies HotAdd precisam de discos virtuais no mesmo formato/hardware SCSI (PVSCSI) e acesso aos datastores.',
          },
          {
            name: 'Snapshot Consolidation Monitor',
            role: 'Monitoriza snapshots órfãos e falhas de remoção pós-backup ("Virtual machine disks consolidation is needed").',
            details: 'Locks presos no Proxy HotAdd são a causa #1 de snapshots não consolidados.',
          },
        ],
      },
      usageExamples: [
        'Auditoria via PowerCLI de VMs com snapshots antigos (> 48h), necessidade de consolidação ou CBT desativado.',
      ],
      codeExamples: [
        {
          title: 'Auditoria VMware PowerCLI: Snapshots Órfãos, Consolidação e Estado CBT',
          language: 'powershell',
          explanation:
            'Identifica snapshots deixados abertos por falhas de backup, VMs com flag `ConsolidationNeeded` e verifica se o CBT está ativo.',
          code: `# 1. Listar snapshots com mais de 2 dias que colocam o datastore e performance em risco
Get-VM | Get-Snapshot | Where-Object { $_.Created -lt (Get-Date).AddDays(-2) } |
  Select-Object VM, Name, Created, @{N='SizeGB';E={[math]::Round($_.SizeGB,2)}} |
  Sort-Object Created | Format-Table -AutoSize

# 2. Detetar VMs que precisam de consolidação de discos (snapshot órfão sem entrada na UI)
Get-VM | Where-Object { $_.ExtensionData.Runtime.ConsolidationNeeded } |
  Select-Object Name, PowerState, @{N='Host';E={$_.VMHost.Name}}

# 3. Verificar estado do Changed Block Tracking (CBT)
Get-VM | Select-Object Name, @{N='CBTEnabled';E={$_.ExtensionData.Config.ChangeTrackingEnabled}} |
  Where-Object { -not $_.CBTEnabled }`,
        },
      ],
      comparisonTable: {
        title: 'Modos de Transporte VADP em VMware vSphere',
        headers: ['Modo', 'Tipo de Proxy', 'Caminho de Dados', 'Performance / Impacto ESXi', 'Limitação Principal'],
        rows: [
          ['Direct SAN', 'Físico (ou VM c/ RDM)', 'LUN Storage -> HBA/iSCSI -> Proxy', 'Máxima / Zero carga no ESXi', 'Não funciona nativamente com vSAN nem NFS (usa Direct NFS)'],
          ['HotAdd', 'VM no mesmo vSphere', 'Datastore -> SCSI Bus ESXi -> Proxy', 'Elevada / Baixo uso de rede', 'Proxy tem de estar no mesmo datacenter/acesso ao datastore; cuidado c/ discos presos'],
          ['NBD / NBDSSL', 'Físico ou VM', 'Datastore -> ESXi VMkernel NFC -> Rede -> Proxy', 'Baixa-Média / Sobrecarga CPU+Rede ESXi', 'Limites de sessões NFC e largura de banda de gestão'],
        ],
      },
      advantages: [
        'Proteção centralizada sem instalar nem manter agentes dentro de centenas ou milhares de VMs convidadas.',
      ],
      limitations: [
        'Discos RDM físicos, volumes iSCSI iniciados dentro do SO e discos marcados como "Independent Persistent" são ignorados por snapshots VADP.',
      ],
      bestPractices: [
        'Configurar alertas de monitorização para qualquer snapshot VMware com mais de 24 horas ou `ConsolidationNeeded = True`.',
        'Separar uma VMkernel interface dedicada (`Backup/NFC`) caso se use NBD, ou posicionar Proxies HotAdd em cada cluster ESXi.',
      ],
      enterpriseUseCases: [
        'Clusters VMware vSphere multi-site com centenas de VMs Linux/Windows protegidas via Proxies HotAdd dedicados.',
      ],
      relatedTechnologies: [
        { name: 'VMware vSAN / VMFS6', relationship: 'Sistemas de armazenamento clusterizados integrados com snapshots VADP.' },
      ],
      summary: [
        'VADP + CBT permitem backups incrementais rápidos sem agente de blocos nas VMs.',
        'Direct SAN e HotAdd devem ser priorizados face a NBD; snapshots VMware nunca devem permanecer abertos além da janela de backup.',
      ],
    },
    {
      id: 'mod14-cap08',
      number: '08',
      title: 'Análise de Logs, Triagem de Alertas e Troubleshooting Técnico',
      subtitle: 'Metodologia estruturada de diagnóstico: logs Veeam/Agents, Windows Event Viewer & VSS, Linux journalctl/LVM/NFS, erros de CBT e locks de snapshots.',
      definition: [
        'Troubleshooting técnico em operações de backup consiste em correlacionar alertas da consola de proteção com logs do agente, eventos do sistema operativo (Windows Event Log / Linux journald), APIs de virtualização (vCenter/ESXi) e métricas de storage/rede para isolar a causa raiz (Root Cause Analysis) sem mascarar sintomas.',
      ],
      theory: [
        'Uma abordagem sistemática de triagem evita reinícios cegos de serviços. Todo o ciclo de backup tem 4 domínios onde uma falha pode ocorrer: (1) Control Plane/Credenciais/DNS; (2) Origem e Consistência (VSS, LVM, CBT, Quiescing); (3) Transporte/Proxy/Rede (timeouts TCP, limites NFC, desconexões SAN/NFS); (4) Destino/Repositório (disco cheio, erros I/O, bloqueio WORM, falha de TLS/S3).',
        'Classificar rapidamente um alerta segundo a gravidade e impacto no RPO (ex.: falha isolada de 1 VM não-crítica vs. falha generalizada de repositório afetando 80 jobs Tier-1) é essencial numa equipa de operações.',
      ],
      technicalDetails: [
        {
          id: 'mod14-cap08-sub01',
          title: 'Cenários Clássicos de Erro e Causa Raiz',
          content: [
            'Erro "Quiesce failed" / VSS Timeout: normalmente causado por um VSS Writer em estado `Failed` (muitas vezes SQL Server ou System Writer), falta de espaço no Shadow Storage (`vssadmin list shadowstorage`), ou I/O saturado no guest durante o freeze.',
            'Erro "CBT Invalid / Resetting CBT" ou falha ao ler blocos alterados: ocorre após Storage vMotion antigo, restauração de snapshot manual ou ficheiros `*-ctk.vmdk` dessincronizados. O reset controlado de CBT (desligar/ligar `ctkEnabled` ou consolidar snapshots) resolve na execução seguinte.',
            'Erro "HotAdd failed / Disk locked": um disco de uma execução abortada ficou anexado ao Proxy VM; é necessário remover o disco órfão do Proxy (Detach without deleting from disk) antes de consolidar a VM original.',
          ],
        },
        {
          id: 'mod14-cap08-sub02',
          title: 'Correlação de Logs Multi-Plataforma',
          content: [
            'Veeam VBR (Windows): `C:\\ProgramData\\Veeam\\Backup\\<JobName>\\Job.<JobName>.log` e `Task.<VM>.log` contêm os códigos de erro exatos das chamadas VADP, VSS e Data Mover.',
            'Linux Agents / Repositórios: `journalctl -u veeamservice`, `/var/log/veeam/`, `dmesg -T` (para erros de disco/XFS/NFS stale file handle) e `/var/log/messages`.',
            'VMware ESXi: `/var/log/hostd.log` e `/var/log/vpxa.log` revelam falhas de criação/consolidação de snapshots e limites de ligações NFC.',
          ],
        },
      ],
      architecture: {
        description: [
          'Matriz de triagem rápida correlacionando o código/sintoma do alerta à camada responsável e comando de verificação imediato.',
        ],
        components: [
          {
            name: 'Camada de Origem & Guest OS',
            role: 'Diagnostica VSS Writers, snapshots LVM, `open-vm-tools` e logs de BD.',
            details: 'Ferramentas: `vssadmin`, Event Viewer, `journalctl`, `vgs/lvs`, `df -i` (inodes).',
          },
          {
            name: 'Camada Hipervisor & Transporte',
            role: 'Diagnostica CBT, discos HotAdd presos, limites NFC e latência de rede.',
            details: 'Ferramentas: `hostd.log`, PowerCLI, `ss -s`, `iperf3`, `mtr`.',
          },
          {
            name: 'Camada Repositório & Storage',
            role: 'Diagnostica saturação de espaço, I/O wait, erros XFS/NFS ou expiração S3.',
            details: 'Ferramentas: `iostat -xz 1`, `dmesg -T`, `xfs_repair -n`, logs S3/ONTAP EMS.',
          },
        ],
      },
      usageExamples: [
        'Investigação passo-a-passo de um backup Linux falhado por `Input/output error` ou falha de montagem NFS num repositório.',
      ],
      codeExamples: [
        {
          title: 'Playbook de Diagnóstico Rápido em Servidor Linux (Logs, I/O, LVM e Rede)',
          language: 'bash',
          explanation:
            'Sequência de comandos não destrutivos para isolar falhas de agente Linux, erros de hardware/NFS no kernel e saturação de I/O.',
          code: `# 1. Verificar erros recentes do serviço de backup e kernel (OOM, I/O, NFS timeouts)
journalctl -u veeamservice --since "6 hours ago" -p warning..emerg --no-pager
dmesg -T | grep -iE "error|timeout|nfs|xfs|oom|i/o" | tail -n 30

# 2. Confirmar espaço em disco E esgotamento de inodes (causa frequente oculta)
df -hT
df -ih

# 3. Medir latência real de disco (await ms) e saturação (%util) durante janela de backup
iostat -xz 1 5

# 4. Validar conectividade TCP e portas de controlo/data-mover para o servidor/repositório
ss -tnp | grep -E "2500|6160|6162|10006"
nc -zv backup-repo.corp.local 6162`,
        },
        {
          title: 'Triagem Automatizada de Erros em Logs Veeam Task (PowerShell)',
          language: 'powershell',
          explanation:
            'Extrai rapidamente linhas críticas de erro e exceção de uma pasta de logs de tarefa Veeam evitando leitura manual de milhares de linhas.',
          code: `$logPath = "C:\\ProgramData\\Veeam\\Backup\\Backup_ERP_Prod"
Get-ChildItem -Path $logPath -Filter "*.log" |
  Select-String -Pattern "\\[error\\]|ERR |Failed to|VSS|CBT|NFC|Timeout" |
  Select-Object -Last 25 Filename, LineNumber, Line |
  Format-Table -Wrap -AutoSize`,
        },
      ],
      comparisonTable: {
        title: 'Guia de Triagem Rápida de Alertas em Operações de Backup',
        headers: ['Sintoma / Alerta', 'Causa Raiz Provável', 'Verificação Imediata', 'Ação Corretiva Padrão'],
        rows: [
          ['VSS Writer Failed / Timed out', 'Writer SQL/System preso ou Shadow Storage cheio', '`vssadmin list writers` e `list shadowstorage`', 'Reiniciar serviço VSS/Writer afetado e alargar ShadowStorage'],
          ['NFC connection limit / NBD lento', 'Muitas VMs em paralelo no mesmo ESXi via NBD', 'Logs Proxy / Transport Mode usado no job', 'Mover Proxy para HotAdd/Direct SAN ou limitar tasks por host'],
          ['Snapshot consolidation needed', 'Disco VMDK preso no Proxy HotAdd ou lock ESXi', 'Editar definições do Proxy VM (procurar VMDK órfão)', 'Remover disco órfão do Proxy (sem apagar do disco) e consolidar VM'],
          ['LVM Snapshot overflow / Failed', 'Volume Group sem Free Extents (`VFree = 0`)', '`vgs` e `lvs` no servidor Linux', 'Libertar/expandir VG com 15% livres ou limpar snapshots antigos'],
          ['Target Bottleneck 99%', 'Repositório saturado de IOPS (ex.: HDD em Synthetic/Merge)', '`iostat -xz` e ocupação de disco no repositório', 'Reduzir tasks concorrentes no repo ou migrar metadata/tier p/ SSD/XFS'],
        ],
      },
      advantages: [
        'Reduz drasticamente o Mean Time to Resolve (MTTR) de alertas recorrentes e evita re-execuções cegas que agravam janelas de produção.',
      ],
      limitations: [
        'Logs verbosos em ambientes grandes podem rodar rapidamente se a rotação não estiver dimensionada, exigindo recolha centralizada (Syslog/SIEM/Loki).',
      ],
      bestPractices: [
        'Categorizar alertas na triagem: P1 (falha de Job Tier-1 ou 0 cópias válidas >24h), P2 (falha pontual isolada com retry pendente), P3 (warnings de objetos ignorados/desligados).',
        'Documentar cada causa raiz resolvida num Runbook interno para acelerar futuras ocorrências na equipa de suporte.',
      ],
      enterpriseUseCases: [
        'Operação N2/N3 de centros de serviços geridos (MSP/SOC/NOC) triando centenas de jobs diários multi-cliente.',
      ],
      relatedTechnologies: [
        { name: 'Grafana Loki / Splunk', relationship: 'Agregação centralizada de logs de agentes, ESXi e plataformas de backup.' },
      ],
      summary: [
        'Isolar falhas por domínio (Control Plane -> Origem/Consistência -> Transporte/Proxy -> Destino) elimina diagnósticos por tentativa e erro.',
        'Combinar `Task logs`, `vssadmin`, `journalctl/dmesg`, `iostat` e estado de snapshots ESXi resolve a grande maioria dos incidentes.',
      ],
    },
    {
      id: 'mod14-cap09',
      number: '09',
      title: 'Proteção de Dados em Ambientes Cloud e SaaS',
      subtitle: 'Snapshots Cloud-Native (AWS EBS/RDS, Azure Disk/SQL), Cross-Region & Cross-Account Vaults, S3 Object Lock e responsabilidade partilhada SaaS (M365).',
      definition: [
        'A proteção de dados na cloud abrange o controlo e automação de cópias resilientes para recursos IaaS/PaaS (VMs EC2/Azure VM, discos EBS/Managed Disks, bases de dados geridas RDS/Azure SQL e buckets S3/Blob) e aplicações SaaS (Microsoft 365, Google Workspace), mitigando erros aplicacionais, eliminações maliciosas e comprometimento de contas cloud.',
      ],
      theory: [
        'Um mito perigoso na cloud pública é assumir que a alta disponibilidade do provedor equivale a backup. Pelo Modelo de Responsabilidade Partilhada, AWS/Azure/GCP protegem a infraestrutura física e disponibilidade do serviço, mas o cliente é inteiramente responsável pelos seus dados: se um script Terraform ou atacante eliminar um bucket S3, uma base RDS ou caixas Exchange no Microsoft 365, o provedor executa a ordem legítima.',
        'Em arquiteturas cloud resilientes, backups não devem permanecer na mesma conta nem na mesma região que os recursos de produção: devem ser copiados para um Vault isolado numa conta de segurança dedicada (Cross-Account Isolation) com Vault Lock (imutabilidade) e replicação Cross-Region.',
      ],
      technicalDetails: [
        {
          id: 'mod14-cap09-sub01',
          title: 'AWS Backup & Azure Backup Vaults com Isolamento Cross-Account',
          content: [
            'No modelo Cross-Account: a conta de Produção tem apenas permissão para enviar cópias para o Backup Vault da conta central de Segurança, sem permissão IAM para apagar pontos de restauro ou alterar a Access Policy do cofre destino.',
            'Com Vault Lock (WORM), mesmo o administrador raiz da conta de Segurança fica impedido de reduzir o período de retenção após o período de carência (grace period).',
          ],
        },
        {
          id: 'mod14-cap09-sub02',
          title: 'Proteção SaaS: Microsoft 365 (Exchange, SharePoint, OneDrive, Teams)',
          content: [
            'A reciclagem nativa do M365 retém itens por janelas curtas (14–93 dias dependendo do serviço) e não permite restauros point-in-time rápidos após encriptação em massa sincronizada pelo cliente OneDrive. Soluções dedicadas extraem via Microsoft Graph API para armazenamento independente com retenção configurável.',
          ],
        },
      ],
      architecture: {
        description: [
          'Isolamento de contas cloud: Produção envia snapshots e backups geridos por tags para um Vault imutável numa Conta de Segurança dedicada.',
        ],
        components: [
          {
            name: 'Production Account (Tag-Driven Policies)',
            role: 'Etiqueta recursos (`BackupPlan=Tier1`) para descoberta automática sem omissões.',
            details: 'Cobre EC2/EBS, RDS, DynamoDB, EFS ou Azure VMs/Files.',
          },
          {
            name: 'Isolated Security Backup Account',
            role: 'Recebe cópias Cross-Account protegidas por SCP (Service Control Policies) restritivas.',
            details: 'Separa o blast radius caso credenciais de DevOps em Produção sejam comprometidas.',
          },
          {
            name: 'Vault Lock / Immutable Blob Storage',
            role: 'Bloqueio WORM impedindo alteração ou eliminação de pontos de recuperação.',
            details: 'Complementado por KMS Customer Managed Keys (CMK) separadas.',
          },
        ],
      },
      usageExamples: [
        'Definição declarativa em Terraform de um plano AWS Backup orientado a tags com cópia Cross-Region e Vault Lock.',
      ],
      codeExamples: [
        {
          title: 'AWS Backup Plan com Vault Lock Imutável e Cópia Cross-Region (Terraform/HCL)',
          language: 'hcl',
          explanation:
            'Provisiona um cofre bloqueado (WORM) e um plano diário com cópia automática para região secundária selecionado por tag.',
          code: `resource "aws_backup_vault" "tier1_vault" {
  name        = "corp-tier1-immutable-vault"
  kms_key_arn = aws_kms_key.backup_cmk.arn
}

resource "aws_backup_vault_lock_configuration" "tier1_lock" {
  backup_vault_name   = aws_backup_vault.tier1_vault.name
  min_retention_days  = 14
  max_retention_days  = 365
  changeable_for_days = 3 # Após 3 dias o bloqueio torna-se irrevogável
}

resource "aws_backup_plan" "tier1_plan" {
  name = "tier1-daily-cross-region"

  rule {
    rule_name         = "daily-snapshot-and-dr-copy"
    target_vault_name = aws_backup_vault.tier1_vault.name
    schedule          = "cron(0 2 * * ? *)"

    lifecycle {
      delete_after = 35
    }

    copy_action {
      destination_vault_arn = var.dr_region_vault_arn
      lifecycle {
        delete_after = 35
      }
    }
  }
}`,
        },
      ],
      advantages: [
        'Elimina gestão de servidores de backup/storage on-premises para cargas nativas cloud e escala automaticamente via tags.',
      ],
      limitations: [
        'Custos de transferência Cross-Region (egress) e armazenamento contínuo de snapshots podem crescer rapidamente sem controlo de ciclo de vida.',
      ],
      bestPractices: [
        'Usar sempre uma conta AWS/Azure isolada ("Security/Backup Account") com MFA hardware e SCPs impedindo remoção de cofres.',
        'Garantir proteção dedicada para cargas SaaS críticas (Microsoft 365 / Google Workspace) e recursos PaaS muitas vezes esquecidos.',
      ],
      enterpriseUseCases: [
        'Landing Zones multi-conta AWS/Azure com governança automatizada por tags garantindo 100% de cobertura em produção.',
      ],
      relatedTechnologies: [
        { name: 'AWS Organizations SCPs / Azure Resource Locks', relationship: 'Impedem exclusão acidental ou maliciosa de recursos de proteção.' },
      ],
      summary: [
        'Na cloud e em SaaS, a responsabilidade sobre eliminação acidental, corrupção ou ransomware pertence ao cliente.',
        'O padrão ouro é seleção por Tags + Cópia Cross-Account + Cross-Region + Vault Lock imutável.',
      ],
    },
    {
      id: 'mod14-cap10',
      number: '10',
      title: 'Troubleshooting Avançado de Performance: Repositórios, NFS/SMB e Deduplicação',
      subtitle: 'Diagnóstico de IOPS aleatórios em Synthetic Full/Merge, tuning NFS (`nconnect`)/SMB Multichannel, MTU/Jumbo Frames e Re-Hydration Penalty.',
      definition: [
        'O troubleshooting avançado de performance em proteção de dados identifica estrangulamentos ocultos de throughput e latência entre Data Movers, rede de armazenamento e discos do repositório, distinguindo limitações de IOPS aleatórios em merges/deduplicação de problemas de transporte TCP/NFS/SMB.',
      ],
      theory: [
        'Muitos administradores dimensionam repositórios apenas em GB/s sequenciais, esquecendo que operações de Merge (Forever Forward Incremental), compactação e leitura de dados deduplicados (Re-Hydration) geram milhares de IOPS aleatórios pequenos. Numa matriz de discos SATA/NL-SAS RAID-6 sem cache NVMe ou Reflink/ReFS, um Synthetic Full cai facilmente para 20 MB/s causando "Target Bottleneck 99%".',
        'Na camada de transporte NAS, uma única sessão TCP NFSv3/v4 tradicional fica frequentemente limitada a um único núcleo de CPU ou uma única interface; opções modernas como `nconnect=8` (Linux NFS) ou SMB Multichannel + RSS (Windows/ONTAP) distribuem fluxos por múltiplas ligações TCP em paralelo saturando links de 25/40/100 Gbps.',
      ],
      technicalDetails: [
        {
          id: 'mod14-cap10-sub01',
          title: 'Sintomas de Gargalo em Deduplicação e Cache Miss',
          content: [
            'Quando o índice de hashes de um appliance de deduplicação (ou servidor ReFS/ZFS) excede a RAM disponível, cada verificação de bloco obriga a leituras aleatórias no disco (Metadata Thrashing), derrubando a velocidade de ingestão e aumentando drasticamente o RTO de restauros completos.',
          ],
        },
        {
          id: 'mod14-cap10-sub02',
          title: 'Assimetria de MTU e Fragmentação (Jumbo Frames 9000)',
          content: [
            'Configurar MTU 9000 apenas no servidor de backup sem que todos os switches, VLANs e storage arrays no trajeto suportem 9000 bytes causa "blackhole packets": ligações de controlo funcionam (pacotes pequenos), mas fluxos de blocos congelam silenciosamente. Validar sempre ponta-a-ponta com `ping -M do -s 8972`.',
          ],
        },
      ],
      architecture: {
        description: [
          'Metodologia de isolamento ponta-a-ponta: Teste Sintético Disco (`fio`) -> Teste Rede + MTU (`iperf3` + `ping -M do`) -> Tuning Protocolo (`nconnect` / SMB Multichannel) -> Concorrência de Tasks.',
        ],
        components: [
          {
            name: 'Storage I/O Layer (`fio` & `iostat`)',
            role: 'Mede IOPS aleatórios e latência `await` reais separadamente da camada de backup.',
            details: 'Meta saudável em escrita de repositório: `await < 10–15 ms` sob carga.',
          },
          {
            name: 'Network & NAS Transport (`nconnect`, Jumbo Frames)',
            role: 'Garante múltiplos fluxos TCP paralelos sem drops de pacotes nem retransmissões.',
            details: 'Verificar retransmissões TCP com `ss -ti` e `netstat -s`.',
          },
        ],
      },
      usageExamples: [
        'Bateria de diagnóstico em Linux para isolar lentidão num repositório NFS ou disco local antes de ajustar tasks de backup.',
      ],
      codeExamples: [
        {
          title: 'Diagnóstico de Rede (MTU/Jumbo), NFS `nconnect` e Benchmark `fio` (Bash)',
          language: 'bash',
          explanation:
            'Valida MTU 9000 sem fragmentação, verifica opções de montagem NFS multi-stream e mede throughput/latência real em disco.',
          code: `# 1. Testar Jumbo Frames ponta-a-ponta sem fragmentação (8972 + 28 IP/ICMP = 9000 bytes)
ping -c 4 -M do -s 8972 nas-backup.storage.local

# 2. Montar repositório NFSv4.1 com 8 fluxos TCP paralelos (nconnect)
mount -t nfs -o vers=4.1,nconnect=8,rsize=1048576,wsize=1048576,hard,noatime \\
  nas-backup.storage.local:/vol_backups /mnt/nfs-repo

# 3. Verificar se existem retransmissões TCP elevadas nas ligações ao storage
ss -ti dst nas-backup.storage.local | grep -E "retrans|cwnd"

# 4. Benchmark não-destrutivo de escrita sequencial vs. aleatória num ficheiro temporário
fio --name=repo_test --directory=/mnt/hardened-repo --size=4G --rw=randrw --rwmixread=30 \\
    --bs=256k --numjobs=4 --iodepth=16 --direct=1 --group_reporting`,
        },
      ],
      advantages: [
        'Substitui suposições por medições objetivas de disco, MTU e rede antes de investir em upgrades de hardware desnecessários.',
      ],
      limitations: [
        'Executar benchmarks `fio` agressivos em horário de produção pode competir com jobs ativos ou I/O de utilizadores.',
      ],
      bestPractices: [
        'Usar `XFS` com `reflink=1` em repositórios Linux em vez de `ext4` ou NFS simples para eliminar I/O aleatório pesado em Synthetic Fulls.',
        'Ativar SMB Multichannel apenas com NICs simétricas e suporte RSS confirmado nas interfaces de rede e no array.',
      ],
      enterpriseUseCases: [
        'Resolução de janelas de backup que ultrapassam as 08:00 da manhã após crescimento de volume ou migração de rede 10G/25G.',
      ],
      relatedTechnologies: [
        { name: 'fio / iperf3 / ethtool', relationship: 'Ferramentas padrão de engenharia de performance Linux.' },
      ],
      summary: [
        'Synthetic Fulls e Merge falham por falta de IOPS aleatórios ou falta de block-cloning (XFS Reflink/ReFS), não apenas por falta de MB/s sequenciais.',
        'Validar Jumbo Frames (`ping -M do -s 8972`), `nconnect` em NFS e métricas `await`/`retrans` isola rapidamente a causa raiz.',
      ],
    },
  ],
};
