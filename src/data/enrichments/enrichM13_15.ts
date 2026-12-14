import { ChapterEnrichmentMap } from './types';

export const enrichM13_15: ChapterEnrichmentMap = {
  // =========================================================================
  // MÓDULO 13 — FUNDAMENTOS DE BACKUP E PROTEÇÃO DE DADOS
  // =========================================================================
  'mod13-cap01': {
    extraSubtopics: [
      {
        id: 'mod13-cap01-ext01',
        title: 'Air-Gap Lógico vs. Físico e Proteção contra Credenciais Administrativas Comprometidas',
        content: [
          'Na regra moderna 3-2-1-1-0, a cópia isolada (`-1` air-gapped ou imutável) falha se o atacante conseguir aceder à interface de gestão da SAN ou ao console do hipervisor usando as mesmas credenciais Active Directory do ambiente de produção.',
          'Separar completamente os domínios de autenticação (servidores de backup fora do domínio AD corporativo, MFA obrigatório e contas de emergência locais em cofre físico) é tão importante quanto a imutabilidade técnica do armazenamento.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Política Declarativa de Proteção 3-2-1-1-0 por Tier de Serviço (YAML)',
        language: 'yaml',
        code: `backup_policies:
  tier_1_critical:
    rpo_hours: 1
    primary_copy:
      repository: linux-hardened-xfs-01
      immutable_days: 14
    secondary_copy:
      repository: s3-object-lock-eu-west
      mode: COMPLIANCE
      immutable_days: 30
    verification:
      surebackup_schedule: daily
      checksum_audit: enabled`,
        explanation:
          'Especificação declarativa formalizando requisitos de retenção local imutável, cópia off-site WORM e verificação automática de recuperabilidade (o "0" da regra 3-2-1-1-0).',
      },
    ],
  },
  'mod13-cap02': {
    extraSubtopics: [
      {
        id: 'mod13-cap02-ext01',
        title: 'Consolidação de Cadeias Incrementais e Custo de I/O de Merge em Repositórios',
        content: [
          'Em cadeias *Forever Forward Incremental*, sempre que a janela de retenção expira um ponto antigo, o motor de backup tem de injetar os blocos alterados do incremento mais antigo dentro do ficheiro Full original (*synthetic merge*).',
          'Em sistemas de ficheiros tradicionais sem reflinks (como NTFS ou ext4), essa operação gera leitura e reescrita pesada de disco; em `XFS` com `reflink=1` ou ReFS, o *Fast Clone* atualiza apenas ponteiros de metadados em segundos sem copiar gigabytes físicos.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Simulação em Python de Ocupação de Cadeia Full+Incremental vs. Diferencial (Python)',
        language: 'python',
        code: `def estimate_chain_gb(full_gb: float, daily_change_pct: float, days: int, mode: str) -> float:
    delta = full_gb * (daily_change_pct / 100.0)
    if mode == "incremental":
        return round(full_gb + delta * (days - 1), 2)
    # No modo diferencial, cada backup diário cresce cumulativamente desde o último Full
    return round(full_gb + sum(delta * d for d in range(1, days)), 2)

for m in ("incremental", "differential"):
    print(m, "14 dias (GB):", estimate_chain_gb(1000.0, 3.0, 14, m))`,
        explanation:
          'Script comparativo demonstrando o crescimento quadrático de espaço das cadeias diferenciais face ao crescimento linear das cadeias incrementais.',
      },
    ],
  },
  'mod13-cap03': {
    extraSubtopics: [
      {
        id: 'mod13-cap03-ext01',
        title: 'Proteção de Relógio do Sistema (NTP Tampering) e Block Generation',
        content: [
          'Num repositório imutável, um atacante com acesso root poderia tentar avançar o relógio do sistema em 5 anos para forçar a expiração prematura da retenção. Soluções como Veeam Hardened Repository e AWS S3 Object Lock protegem-se ignorando saltos manuais do relógio ou usando relógios internos confiáveis (*trusted clock*).',
          'Além disso, a técnica de *Block Generation* estende automaticamente a data de imutabilidade de incrementos partilhados por blocos de tempo (ex.: grupos de 10 dias) para impedir apagamentos parciais enquanto reduzir metadados WORM.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Atributo Imutável (`lsattr`) e Bloqueio em Linux Hardened Repo (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Verificar que os ficheiros de backup têm a flag +i (immutable) aplicada ao nível do kernel VFS
lsattr /mnt/backup-repo01/SQL_Prod_Job/ | head -n 20

# Confirmar que nem root consegue remover diretamente um ficheiro marcado com +i antes da expiração
stat /mnt/backup-repo01/SQL_Prod_Job/*.vbk`,
        explanation:
          'Verificação direta no sistema de ficheiros Linux da flag de imutabilidade (`i` em `lsattr`) que bloqueia qualquer alteração ou `rm` mesmo pelo utilizador root.',
      },
    ],
  },
  'mod13-cap04': {
    extraSubtopics: [
      {
        id: 'mod13-cap04-ext01',
        title: 'WAN Acceleration, Source-Side Deduplication e Proteção contra Saturar Links',
        content: [
          'Enviar backups completos diários por uma ligação WAN de 100 Mbps demoraria dezenas de horas. Técnicas de *WAN Acceleration* mantêm caches de hashes globais em ambos os extremos e transferem apenas blocos únicos comprimidos nunca antes transmitidos.',
          'Adicionalmente, políticas de *Network Throttling* reduzem automaticamente a banda consumida pelos Backup Copy Jobs durante o horário laboral (08:00–19:00), libertando capacidade total durante a madrugada.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Política de Replicação Cross-Region S3 com Object Lock Preservado (JSON)',
        language: 'json',
        code: `{
  "Role": "arn:aws:iam::123456789012:role/s3-backup-replication-role",
  "Rules": [
    {
      "ID": "replicate-immutable-backups-dr-region",
      "Status": "Enabled",
      "Priority": 1,
      "Filter": { "Prefix": "backups/" },
      "Destination": {
        "Bucket": "arn:aws:s3:::corp-backups-dr-eu-central-1",
        "StorageClass": "STANDARD_IA"
      }
    }
  ]
}`,
        explanation:
          'Regra JSON de replicação S3 (CRR) assegurando cópia secundária automática em região geográfica distinta mantendo os metadados de imutabilidade.',
      },
    ],
  },
  'mod13-cap05': {
    extraSubtopics: [
      {
        id: 'mod13-cap05-ext01',
        title: 'Instant VM Recovery (vPower NFS) vs. Migração Definitiva para Produção',
        content: [
          'O *Instant VM Recovery* publica os ficheiros de backup comprimidos e deduplicados diretamente a partir do repositório via NFS ou iSCSI para o hipervisor, permitindo arrancar uma VM de 4 TB em menos de 3 minutos sem esperar pela cópia integral dos discos.',
          'Durante este estado, todas as novas escritas da VM são redirecionadas para um disco cache temporário; para concluir a recuperação, executa-se *Storage vMotion* em segundo plano consolidando a VM de volta ao datastore de produção sem downtime.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Restauro Automático de Disco e Verificação de Integridade via PowerShell / Veeam',
        language: 'powershell',
        code: `# Iniciar Instant Disk / File-Level verification em ambiente isolado e validar ponto mais recente
$RestorePoint = Get-VBRRestorePoint -Name "ERP-APP-01" | Sort-Object CreationTimeUtc -Descending | Select-Object -First 1
Write-Output "Último ponto consistente: $($RestorePoint.CreationTimeUtc) | Tipo: $($RestorePoint.Type)"

# Listar discos protegidos incluídos no ponto de restauro antes de acionar granular recovery
$RestorePoint.GetStorages() | Select-Object FilePath, @{N='SizeGB';E={[math]::Round($_.Stats.BackupSize/1GB,2)}}`,
        explanation:
          'Inspeção PowerShell dos pontos de restauro disponíveis e tamanho real dos ficheiros de backup associados antes de iniciar um restauro granular ou completo.',
      },
    ],
  },
  'mod13-cap06': {
    extraSubtopics: [
      {
        id: 'mod13-cap06-ext01',
        title: 'Consistência Crash-Consistent vs. Application-Consistent em Bases NoSQL e Clusters',
        content: [
          'Um snapshot de disco sem quiescing é apenas *crash-consistent* (equivalente a desligar a ficha elétrica): motores transacionais como PostgreSQL ou InnoDB recuperam via WAL/redo logs, mas caches em memória ainda não flushed ou ficheiros distribuídos entre vários nós podem ficar dessincronizados.',
          'Em clusters distribuídos (MongoDB ReplicaSet, Cassandra, Active Directory multi-DC), restaurar um único nó fora de sincronia ou restaurar um Controlador de Domínio sem *USN Rollback protection* pode corromper o cluster inteiro; a abordagem correta exige backups lógicos coordenados ou VSS/agents cientes da topologia.',
        ],
      },
    ],
    extraCodeExamples: [],
  },
  'mod13-cap07': {
    extraSubtopics: [
      {
        id: 'mod13-cap07-ext01',
        title: 'Garbage Collection, Fragmentação de Deduplicação e Sizing de Metadata Store',
        content: [
          'Apagar backups antigos num appliance de deduplicação (Data Domain, StoreOnce, Rubrik ou SOBR) não liberta espaço instantaneamente no disco: apenas decrementa contadores de referência dos chunks e agenda um processo assíncrono de *Garbage Collection / Cleaning*.',
          'Se o repositório ultrapassar 85–90% de ocupação física, a fragmentação dos índices de deduplicação cresce rapidamente e a limpeza compete com os backups noturnos, exigindo planeamento rigoroso de capacidade com margem mínima de 20% livre.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Saúde XFS, Fragmentação e Ocupação de Repositório Linux (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

REPO_MNT="/mnt/backup-repo01"

# Confirmar alinhamento de blocos, reflink ativo e espaço disponível
xfs_info "\${REPO_MNT}"
df -hT "\${REPO_MNT}"

# Verificar índice de fragmentação XFS (valores elevados degradam reads de synthetic full)
xfs_db -r -c frag "$(df --output=source "\${REPO_MNT}" | tail -n1)" 2>/dev/null || true`,
        explanation:
          'Comandos Linux de auditoria física de repositórios XFS garantindo suporte a `reflink`, monitorizando ocupação acima do limiar crítico e medindo fragmentação.',
      },
    ],
  },
  'mod13-cap08': {
    extraSubtopics: [
      {
        id: 'mod13-cap08-ext01',
        title: 'Exclusões Seguras vs. Exclusões Perigosas em Agentes de Backup',
        content: [
          'Excluir diretórios voláteis do sistema operativo (`pagefile.sys`, `hiberfil.sys`, `/proc`, `/sys`, `/tmp`, caches de pacotes) reduz significativamente o tempo e tamanho dos backups de agentes Linux e Windows.',
          'Contudo, exclusões mal configuradas usando wildcards abrangentes (`*.mdf` ou `/var/lib/*`) podem omitir silenciosamente ficheiros críticos de produção sem gerar erro no job — exigindo auditoria periódica da lista de exclusões.',
        ],
      },
    ],
    extraCodeExamples: [],
  },
  'mod13-cap09': {
    extraSubtopics: [
      {
        id: 'mod13-cap09-ext01',
        title: 'Redes Isoladas de Teste (Virtual Lab / Masquerading) Sem Conflito de IPs',
        content: [
          'Arrancar uma VM restaurada de Active Directory ou SQL Server com o mesmo IP e hostname na rede de produção causaria conflitos graves de ARP e replicação AD. Um *Virtual Lab* cria um switch virtual isolado ligado por um appliance proxy que realiza mapeamento NAT transparente (*masquerading*).',
          'Isto permite que scripts de validação corram testes TCP, SQL e HTTPS reais dentro da sandbox utilizando os mesmos nomes DNS sem nunca tocar a rede de produção.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Definição Declarativa de Application Group e Ordem de Boot para SureBackup (YAML)',
        language: 'yaml',
        code: `surebackup_lab:
  name: prod-core-validation-lab
  isolated_network: vlan-999-sandbox
  startup_sequence:
    - vm: dc-ad-01
      role: domain_controller
      max_boot_seconds: 180
      tests: [heartbeat, ping, dns_tcp_53]
    - vm: pg-core-01
      role: database
      max_boot_seconds: 240
      tests: [heartbeat, tcp_5432, script_sql_integrity]
    - vm: erp-api-01
      role: application
      max_boot_seconds: 180
      tests: [http_health_200]`,
        explanation:
          'Ordem determinística de arranque em laboratório isolado garantindo que o Controlador de Domínio e Base de Dados respondem antes da validação da aplicação.',
      },
    ],
  },
  'mod13-cap10': {
    extraSubtopics: [
      {
        id: 'mod13-cap10-ext01',
        title: 'Zoneamento Fibre Channel (WWN Zoning), Multipathing e Limpeza de Fitas',
        content: [
          'Em ambientes SAN Fibre Channel, o *Single-Initiator Single-Target Zoning* no switch FC isola o tráfego entre HBA do Media Server e portas específicas da biblioteca de fitas ou array, impedindo interferências de comandos SCSI RESET vindos de servidores ESXi ou Linux vizinhos.',
          'Em bibliotecas LTO, configurar corretamente *tape cleaning slots* e monitorizar erros suaves (*soft read/write errors*) nos cabeçotes evita falhas durante restauros críticos anos após a gravação.',
        ],
      },
      {
        id: 'mod13-cap10-ext02',
        title: 'Encriptação Hardware LTO (KMS) e Auditoria de Cofre Off-Site',
        content: [
          'Cartuchos LTO modernos suportam encriptação AES-256 nativa no próprio drive sem penalização de CPU nem redução da velocidade de escrita streaming.',
          'É fundamental replicar a base de chaves (KMIP/KMS) em múltiplos locais seguros distintos dos próprios cartuchos: uma fita WORM encriptada enviada para o cofre externo torna-se irrecuperável se a chave KMS estiver armazenada apenas no datacenter afetado.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração de Persistência de Dispositivos Fita via `udev` e Verificação `tapeinfo` (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Consultar estatísticas de erros hardware, encriptação e estado de limpeza do drive LTO
tapeinfo -f /dev/nst0

# Garantir nomes persistentes por WWN/Serial via regras udev (/dev/tape/by-id)
ls -l /dev/tape/by-id/ /dev/tape/by-path/`,
        explanation:
          'Diagnóstico físico de drives LTO com `tapeinfo` e inspeção de symlinks persistentes por identificador hardware para evitar troca de dispositivos `/dev/nst*` após reboots.',
      },
    ],
  },

  // =========================================================================
  // MÓDULO 14 — PLATAFORMAS ENTERPRISE DE BACKUP, STORAGE E CLOUD
  // =========================================================================
  'mod14-cap01': {
    extraSubtopics: [
      {
        id: 'mod14-cap01-ext01',
        title: 'Arquitetura Distribuída Veeam: VBR Server, Proxies, Gateways e Mount Servers',
        content: [
          'No Veeam Backup & Replication, o servidor VBR atua apenas como plano de controlo e agendamento. O processamento pesado de leitura, compressão e deduplicação decorre nos *Backup Proxies* (que devem residir perto dos datastores ESXi/Hyper-V), enquanto os *Repository Gateways* recebem os blocos.',
          'O *Mount Server* (idealmente na mesma sub-rede do repositório) serve operações Instant Recovery e File-Level Restore; colocá-lo numa localização remota degrada severamente os restauros.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Provisionamento Automatizado de Linux Hardened Repository (Pré-Requisitos Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Criar utilizador dedicado sem sudo para o serviço de transporte imutável Veeam
useradd -m -s /bin/bash veeamrepo
mkdir -p /mnt/hardened_repo01/backups
chown -R veeamrepo:veeamrepo /mnt/hardened_repo01/backups
chmod 700 /mnt/hardened_repo01/backups

# Validar versão de kernel e suporte XFS reflink obrigatório para Fast Clone
xfs_info /mnt/hardened_repo01 | grep -E "reflink=1|ftype=1"`,
        explanation:
          'Configuração inicial segura de um Linux Hardened Repository antes do registo no VBR via single-use credentials (e subsequente desativação de SSH).',
      },
    ],
  },
  'mod14-cap02': {
    extraSubtopics: [
      {
        id: 'mod14-cap02-ext01',
        title: 'Arquitetura Convergente Zero-Trust do Rubrik CDM (Atlas File System)',
        content: [
          'Ao contrário de arquiteturas tradicionais com servidor Windows + base SQL separada + proxies + repositório SMB vulnerável, o Rubrik CDM corre como um cluster Linux imutável distribuído sobre um sistema de ficheiros proprietário *append-only* chamado *Atlas*.',
          'Nenhum protocolo de partilha aberta (SMB/NFS) permanece continuamente montado para escrita pelos servidores de produção, eliminando a superfície lateral clássica de ataques ransomware contra o próprio armazenamento de backup.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Definição Declarativa de SLA Domain Rubrik via Terraform Provider (HCL)',
        language: 'hcl',
        code: `resource "polaris_sla_domain" "critical_databases" {
  name        = "SLA-Gold-DB-15m"
  description = "Proteção crítica 1h com retenção 30d local e arquivo S3 imutável"

  hourly_schedule {
    frequency = 4
    retention = 7
    retention_unit = "DAYS"
  }
  daily_schedule {
    frequency = 1
    retention = 30
    retention_unit = "DAYS"
  }
}`,
        explanation:
          'Gestão como código de políticas de proteção Rubrik Security Cloud via Terraform para garantir uniformidade entre clusters.',
      },
    ],
  },
  'mod14-cap03': {
    extraSubtopics: [
      {
        id: 'mod14-cap03-ext01',
        title: 'Transforms de Migração Cross-Cluster e Proteção de Recursos Cluster-Scoped',
        content: [
          'Restaurar uma aplicação Kubernetes num cluster novo (por exemplo, migrar de EKS 1.29 para EKS 1.31 ou de on-premises para cloud) falha frequentemente se as *StorageClasses*, nomes de `IngressClass` ou registries de imagens forem incompatíveis.',
          'O Kasten K10 resolve este problema com **Restore Transforms** declarativos (JSONPatch / regex) executados automaticamente durante o restauro para reescrever namespaces, annotations e StorageClasses em voo.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Diagnóstico de SnapshotClasses CSI e Estado de Ações Kasten via `kubectl` (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Verificar VolumeSnapshotClasses disponíveis e validar se suportam snapshots CSI
kubectl get volumesnapshotclass

# Listar histórico recente de ações Backup/Restore executadas pelo Kasten K10
kubectl get backupactions -n kasten-io --sort-by=.metadata.creationTimestamp | tail -n 10
kubectl get restoreactions -n kasten-io --sort-by=.metadata.creationTimestamp | tail -n 10`,
        explanation:
          'Inspeção rápida da integração CSI (`VolumeSnapshotClass`) e auditoria do estado de execuções recentes do Kasten K10 diretamente pela API Kubernetes.',
      },
    ],
  },
  'mod14-cap04': {
    extraSubtopics: [
      {
        id: 'mod14-cap04-ext01',
        title: 'Políticas Hierárquicas: Domains, Policy Sets, Management Classes e Copy Groups',
        content: [
          'No IBM Storage Protect, a retenção não é definida por ficheiro isolado nem apenas pelo agendamento: cada nó pertence a um *Policy Domain* que contém um *Policy Set Active*, composto por *Management Classes*.',
          'Cada Management Class possui um *Backup Copy Group* com quatro parâmetros essenciais (`VerExists`, `VerDeleted`, `RetExtra`, `RetOnly`) que determinam com precisão quantas versões de ficheiros ativos e eliminados são preservadas e durante quantos dias.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Configuração Base de Cliente IBM Storage Protect (`dsm.opt` / `dsm.sys` INI)',
        language: 'ini',
        code: `; /opt/tivoli/tsm/client/ba/bin/dsm.sys
SERVERNAME        TSM_PROD_CORE
  COMMMethod      TCPip
  TCPServeraddress tsm-core.internal
  TCPPort         1500
  NODENAME        LIN_DB_01
  PASSWORDACCESS  generate
  SCHEDMODE       prompted
  COMPRESSION     no
  MANAGEDSERVICES schedule webclient`,
        explanation:
          'Ficheiro declarativo `dsm.sys` de cliente Linux configurando comunicação segura, renovação automática de password (`generate`) e agendamento gerido pelo daemon.',
      },
    ],
  },
  'mod14-cap05': {
    extraSubtopics: [
      {
        id: 'mod14-cap05-ext01',
        title: 'Eficiência WAFL: Snapshots Zero-Space, Snapshot Reserve e Autodelete',
        content: [
          'Graças à arquitetura *Write Anywhere File Layout (WAFL)* do NetApp ONTAP, criar um Snapshot não copia blocos: apenas congela uma árvore de ponteiros read-only, consumindo zero espaço inicial e crescendo apenas à medida que os blocos ativos são sobrescritos.',
          'Contudo, esquecer snapshots antigos em volumes com alta taxa de modificação esgota o espaço físico do volume (*snapshot spillover*); configurar políticas de `snapshot-autodelete` e monitorizar alertas evita paragem de escrita em LUNs e partilhas NFS/SMB.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Política Declarativa de Snapshot Schedule e SnapMirror em ONTAP via Terraform (HCL)',
        language: 'hcl',
        code: `resource "netapp-ontap_snapmirror" "dr_async_mirror" {
  cx_profile_name = "prod_cluster"
  source_endpoint = {
    path = "svm_prod:vol_erp_data"
  }
  destination_endpoint = {
    path = "svm_dr:vol_erp_data_dr"
  }
  policy = {
    name = "MirrorAndVault"
  }
}`,
        explanation:
          'Provisionamento declarativo de relação SnapMirror assíncrona entre SVMs de produção e DR utilizando o provider oficial NetApp ONTAP.',
      },
    ],
  },
  'mod14-cap06': {
    extraSubtopics: [
      {
        id: 'mod14-cap06-ext01',
        title: 'Performance Analytics, Deteção de Contenção QoS e AutoSupport Telemetry',
        content: [
          'Além de eventos simples de falha de disco, o *Active IQ Unified Manager (AIQUM)* analisa continuamente séries temporais de latência divididas por componente (Rede, QoS, Protocolo, Disco/Agregado) identificando workloads ruidosos ("bully workloads") a degradar LUNs vizinhas.',
          'A telemetria *AutoSupport (ASUP)* envia pacotes periódicos criptografados para a plataforma cloud Active IQ, que cruza firmware, configuração SAN e matriz de interoperabilidade (IMT) para prever riscos antes que causem incidentes.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Diagnóstico de Performance de Volumes e Limiares QoS no Active IQ (JSON / API)',
        language: 'json',
        code: `{
  "threshold_policy": {
    "name": "Tier1-AllFlash-Latency-Guard",
    "object_type": "volume",
    "metric": "latency_total_ms",
    "warning_threshold": 5.0,
    "critical_threshold": 12.0,
    "duration_minutes": 10,
    "notify_channels": ["noc-storage@company.pt", "pagerduty-storage"]
  }
}`,
        explanation:
          'Estrutura de política de limiares de latência em armazenamento All-Flash para detetar degradação sustentada antes de impactar aplicações críticas.',
      },
    ],
  },
  'mod14-cap07': {
    extraSubtopics: [
      {
        id: 'mod14-cap07-ext01',
        title: 'Changed Block Tracking (CBT), Reset Após Falhas e Proteção Multi-Writer VMDKs',
        content: [
          'O mecanismo **CBT** do ESXi mantém um ficheiro `-ctk.vmdk` rastreando blocos alterados desde o último backup para evitar ler discos de vários terabytes a cada execução incremental.',
          'Bugs de snapshot ou alterações de hardware virtual podem dessincronizar o CBT; além disso, discos em modo *Independent-Persistent* ou partilhados com flag `multi-writer` (ex.: Oracle RAC ou Windows Failover Cluster com VMDK partilhado) não suportam snapshots VMware padrão VADP, exigindo proteção via agente dentro do SO convidado.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Saúde de Datastores ESXi, Snapshots Congelados e Tarefas via `esxcli` (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# No ESXi host via SSH de diagnóstico: listar VMs com processos ativos e verificar snapshots delta
vim-cmd vmsvc/getallvms | head -n 20

# Listar ficheiros delta (-00000*.vmdk) ou consolidados pendentes num datastore VMFS
find /vmfs/volumes/DS_PROD_NVME_01/ -maxdepth 2 -name "*-0000*.vmdk" -ls`,
        explanation:
          'Comandos diretos em host ESXi para identificar discos delta residuais de backups interrompidos que estejam a consumir espaço no datastore VMFS.',
      },
    ],
  },
  'mod14-cap08': {
    extraSubtopics: [
      {
        id: 'mod14-cap08-ext01',
        title: 'Diagnóstico Diferencial de Falhas VSS, Rede RPC/SMB e Permissão de Repositório',
        content: [
          'Na triagem diária, saber ler os códigos de erro distingue resolução em 5 minutos de escalamentos lentos: erros `0x80042306` / `VSS_E_PROVIDER_VETO` apontam para conflito entre múltiplos agentes de backup ou falta de espaço de *Shadow Storage* no Windows; erros `RPC_S_SERVER_UNAVAILABLE` revelam portas bloqueadas (445/135/6160) ou falha de resolução DNS.',
          'Correlacionar o carimbo temporal exato da falha do job com o Event Viewer (`System`/`Application`), `/var/log/messages` e métricas de I/O do repositório revela imediatamente se a raiz foi timeout de rede, disco cheio ou falha aplicacional.',
        ],
      },
    ],
    extraCodeExamples: [],
  },
  'mod14-cap09': {
    extraSubtopics: [
      {
        id: 'mod14-cap09-ext01',
        title: 'Modelo de Responsabilidade Partilhada em SaaS e Limites de API Throttling',
        content: [
          'Plataformas SaaS como Microsoft 365, Google Workspace e Salesforce garantem disponibilidade da infraestrutura (alta disponibilidade geo-replicada), **mas não protegem contra erros lógicos do cliente**, eliminação maliciosa por utilizador comprometido ou expiração da reciclagem após 30–93 dias.',
          'Operar backups SaaS exige gerir limites rigorosos de *API Throttling* (ex.: Microsoft Graph API 429 Too Many Requests) distribuindo jobs por múltiplas aplicações Azure AD registadas e priorizando caixas de correio executivas.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Conformidade e Jobs Falhados no AWS Backup via AWS CLI (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Listar todos os jobs AWS Backup falhados ou abortados nas últimas 24 horas
SINCE_ISO=$(date -u -d '24 hours ago' +"%Y-%m-%dT%H:%M:%SZ" 2>/dev/null || date -u -v-24H +"%Y-%m-%dT%H:%M:%SZ")
aws backup list-backup-jobs \\
  --by-state FAILED \\
  --by-created-after "\${SINCE_ISO}" \\
  --query 'BackupJobs[*].{JobId:BackupJobId,Resource:ResourceArn,Reason:StatusMessage}' \\
  --output table

# Verificar se o Backup Vault possui Lock Imutável ativo
aws backup describe-backup-vault --backup-vault-name prod-immutable-vault`,
        explanation:
          'Comandos AWS CLI para triagem diária de falhas do AWS Backup e auditoria da configuração de Vault Lock imutável.',
      },
    ],
  },
  'mod14-cap10': {
    extraSubtopics: [
      {
        id: 'mod14-cap10-ext01',
        title: 'Ajuste de Queue Depth HBA, TCP Window Scaling e Pipeline Bottleneck Source/Proxy/Target',
        content: [
          'Os indicadores de gargalo (*Source / Proxy / Network / Target*) revelam onde os dados aguardam: `Target > 80%` indica discos do repositório saturados por I/O aleatório ou limpeza de deduplicação em curso; `Proxy > 80%` indica falta de vCPU no proxy para comprimir fluxos paralelos; `Source > 80%` aponta para datastore de produção lento ou transporte NBD em vez de Direct SAN/HotAdd.',
          'Em redes 10/25/100 Gbps com latência entre sites, habilitar TCP Window Scaling e ajustar buffers `net.core.rmem_max`/`wmem_max` é indispensável para não subutilizar o link.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Perfil de Tuning Linux `sysctl` e Montagem NFS Alta Performance para Repositórios (INI)',
        language: 'ini',
        code: `# /etc/sysctl.d/90-backup-network.conf — otimização para fluxos 10GbE/25GbE
net.core.rmem_max = 67108864
net.core.wmem_max = 67108864
net.ipv4.tcp_rmem = 4096 87380 33554432
net.ipv4.tcp_wmem = 4096 65536 33554432
net.core.netdev_max_backlog = 30000

# Exemplo /etc/fstab com nconnect=8 para multiplicar sessões TCP NFSv4.1 sobre NIC 25GbE:
# 10.20.30.10:/vol_backup /mnt/nfs_repo nfs rw,vers=4.1,nconnect=8,rsize=1048576,wsize=1048576,hard,_netdev 0 0`,
        explanation:
          'Parâmetros de janela TCP e opções de montagem NFSv4.1 (`nconnect=8`, buffers 1 MB) para eliminar estrangulamento de thread única em repositórios de alta velocidade.',
      },
    ],
  },

  // =========================================================================
  // MÓDULO 15 — CONTINUIDADE DE NEGÓCIO (BCDR) E RECUPERAÇÃO DE DESASTRES
  // =========================================================================
  'mod15-cap01': {
    extraSubtopics: [
      {
        id: 'mod15-cap01-ext01',
        title: 'Mapeamento de Dependências Ocultas: DNS, KMS, IAM, Certificados e Active Directory',
        content: [
          'Um plano DR falha frequentemente não pelo servidor da aplicação principal, mas por uma dependência fundacional esquecida: sem servidores DNS internos, sem Active Directory/IdP para autenticar operadores, ou sem acesso ao cofre KMS/HSM para desencriptar as bases de dados restauradas.',
          'Durante a BIA, todas estas dependências transversais devem ser promovidas automaticamente ao **Tier 0**, arrancando antes de qualquer aplicação de negócio.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Script Python de Deteção de Ciclos e Validação de Tiers em Grafo de Dependências DR',
        language: 'python',
        code: `dependencies = {
    "checkout-api": ["postgres-orders", "redis-cart", "vault-kms"],
    "postgres-orders": ["san-storage", "vault-kms"],
    "vault-kms": ["ad-dns-tier0"],
    "redis-cart": [],
    "san-storage": [],
    "ad-dns-tier0": [],
}

tiers = {"ad-dns-tier0": 0, "san-storage": 0, "vault-kms": 0, "postgres-orders": 1, "redis-cart": 1, "checkout-api": 2}
for svc, deps in dependencies.items():
    for d in deps:
        if tiers[d] > tiers[svc]:
            raise ValueError(f"Inconsistência DR: {svc} (Tier {tiers[svc]}) depende de {d} (Tier {tiers[d]})!")
print("Validação de hierarquia de arranque DR concluída sem inversões de dependência.")`,
        explanation:
          'Verificação automática garantindo que nenhum serviço Tier 0 ou Tier 1 depende acidentalmente de um componente classificado num Tier inferior.',
      },
    ],
  },
  'mod15-cap02': {
    extraSubtopics: [
      {
        id: 'mod15-cap02-ext01',
        title: 'WRT (Work Recovery Time) e MTD (Maximum Tolerable Downtime): A Equação Completa',
        content: [
          'Muitas equipas técnicas confundem o tempo de restauro da infraestrutura (**RTO**) com o tempo total até a empresa voltar a operar. Após o servidor voltar online, a equipa de negócio precisa de tempo para reconciliar transações perdidas entre o RPO e o incidente, validar saldos e reabrir acessos — o **WRT (Work Recovery Time)**.',
          'A regra de ouro da continuidade exige que `RTO + WRT <= MTD`; se o MTD do serviço for 4 horas e a reconciliação manual demorar 2 horas, o RTO técnico máximo real é de apenas 2 horas.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Monitorização de RPO Efetivo em Tempo Real via PromQL (Gap desde Último Backup/Sync)',
        language: 'promql',
        code: `# Calcular em segundos há quanto tempo foi concluído o último backup válido por sistema Tier-1
time() - backup_last_successful_completion_timestamp_seconds{tier="tier1"}

# Disparar alerta quando RPO efetivo excede 90% do limite acordado (ex.: > 3240s para RPO 1h)
(time() - backup_last_successful_completion_timestamp_seconds{tier="tier1"}) > 3240`,
        explanation:
          'Expressões PromQL para vigiar continuamente o RPO efetivo em produção e alertar antes de o contrato de SLA ser violado.',
      },
    ],
  },
  'mod15-cap03': {
    extraSubtopics: [
      {
        id: 'mod15-cap03-ext01',
        title: 'Custo vs. Complexidade nas Topologias DR e Estratégia Multi-Região Ativa',
        content: [
          'Avançar de *Backup & Restore* para *Pilot Light*, *Warm Standby* e *Multi-Site Active-Active* reduz o RTO de horas para segundos, mas multiplica exponencialmente custos de infraestrutura duplicada e complexidade de dados.',
          'Em topologias *Active-Active*, conflitos de escrita simultânea nas duas regiões exigem particionamento geográfico por cliente (*cell-based architecture*), sequenciadores distribuídos ou estruturas CRDT, nunca devendo ser adotados sem necessidade de negócio comprovada.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Política de Roteamento DNS Failover com Health Check Multi-Região (Terraform HCL)',
        language: 'hcl',
        code: `resource "aws_route53_health_check" "primary_api" {
  fqdn              = "eu-west.api.company.pt"
  port              = 443
  type              = "HTTPS"
  resource_path     = "/healthz"
  failure_threshold = 3
  request_interval  = 10
}

resource "aws_route53_record" "api_primary" {
  zone_id         = var.hosted_zone_id
  name            = "api.company.pt"
  type            = "A"
  set_identifier  = "primary-eu-west"
  health_check_id = aws_route53_health_check.primary_api.id
  failover_routing_policy { type = "PRIMARY" }
  ttl     = 30
  records = [var.primary_alb_ip]
}`,
        explanation:
          'Configuração DNS Route53 com TTL baixo (30s) e health check automático para comutar tráfego para a região secundária em cenários Pilot Light / Warm Standby.',
      },
    ],
  },
  'mod15-cap04': {
    extraSubtopics: [
      {
        id: 'mod15-cap04-ext01',
        title: 'Prevenção de Split-Brain na Comutação e Checklist Crítico de Failback',
        content: [
          'Durante um failover de emergência por queda parcial de rede, se o site primário não for efetivamente isolado (*STONITH* / fence), utilizadores em cache DNS antigo podem continuar a escrever no primário enquanto outros já escrevem no site DR, criando divergência irreversível (*split-brain*).',
          'O *Failback* (regresso ao site original) exige sempre mais cuidado do que o failover: é obrigatório inverter a direção da replicação (*re-sync*), congelar escritas numa janela curta de manutenção, drenar os últimos deltas e verificar integridade antes de devolver o DNS ao primário.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Plano Sequencial Estruturado de Failover e Failback em YAML (Runbook Declarativo)',
        language: 'yaml',
        code: `dr_runbook:
  service: core-erp
  phases:
    - step: 1_fence_primary
      action: "Revogar entrada BGP/VIP primária e confirmar que base primária está read-only"
    - step: 2_promote_dr_storage
      action: "Executar snapmirror break / promover réplica PostgreSQL DR para read-write"
    - step: 3_scale_compute
      action: "Escalar nós aplicacionais no site DR de 2 para 12 réplicas"
    - step: 4_dns_cutover
      action: "Atualizar registo CNAME/A (TTL 30s) e validar HTTP 200 sintético"`,
        explanation:
          'Runbook sequencial formalizando o isolamento prévio do primário (anti-split-brain) antes da promoção de dados e redirecionamento DNS.',
      },
    ],
  },
  'mod15-cap05': {
    extraSubtopics: [
      {
        id: 'mod15-cap05-ext01',
        title: 'Identificação do "Patient Zero" e Determinação do Último Snapshot Limpo',
        content: [
          'Num ataque de ransomware moderno, os atacantes permanecem dormentes dentro da rede durante semanas (*dwell time*) exfiltrando dados e implantando persistência antes de detonarem a encriptação.',
          'Restaurar simplesmente o backup de ontem repõe o backdoor ativo na rede. A recuperação em *Clean Room* exige recuar iterativamente nos pontos de restauro, correr scans EDR/YARA offline e validar logs de autenticação até certificar um ponto verdadeiramente limpo antes da intrusão.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Lista de Verificação de Hardening Obrigatório Antes de Sair da Clean Room (YAML)',
        language: 'yaml',
        code: `clean_room_exit_gate:
  mandatory_controls:
    - "Rotação total de credenciais KRBTGT (2x), service accounts e chaves SSH/API"
    - "Patch aplicado à vulnerabilidade de entrada inicial (VPN / Exchange / RCE)"
    - "Agente EDR reinstalado em modo block/quarantine e reportando à consola limpa"
    - "Scan completo YARA + AV sem deteções nos volumes restaurados"
    - "Regras de firewall restritas aplicadas antes de ligar à rede de produção"`,
        explanation:
          'Critérios obrigatórios de aprovação (*exit gate*) antes de reintroduzir sistemas recuperados pós-ransomware no ambiente de produção.',
      },
    ],
  },
  'mod15-cap06': {
    extraSubtopics: [
      {
        id: 'mod15-cap06-ext01',
        title: 'Sincronização de Objetos Cluster + Dados PVCs em DR Multi-Cluster Kubernetes',
        content: [
          'Num desastre regional Kubernetes, recuperar apenas os volumes persistentes (EBS/ONTAP SnapMirror) não basta porque os `PersistentVolumeClaims`, `Deployments`, `Secrets` e CRDs vivem no `etcd` do cluster perdido.',
          'Arquiteturas resilientes combinam **GitOps (Argo CD)** para reconstruir instantaneamente toda a camada stateless e manifestos declarativos num cluster standby, com **Velero / Kasten K10** ou replicação de storage CSI para reconectar os volumes de dados ao novo namespace.',
        ],
      },
    ],
    extraCodeExamples: [],
  },
  'mod15-cap07': {
    extraSubtopics: [
      {
        id: 'mod15-cap07-ext01',
        title: 'Chaos Engineering e Game Days como Validação Contínua de DR',
        content: [
          'Testes de DR anuais agendados ao domingo de madrugada com 20 páginas de preparação mascaram falhas reais de reação. A prática de *Chaos Engineering* e *Game Days* introduz falhas controladas em horário normal com equipas de plantão reais (por exemplo, desligar uma Zona de Disponibilidade ou simular queda de um broker Kafka).',
          'Cada falha descoberta durante um exercício gera métricas medidas de RTO real vs. RTO documentado e correções diretas nos scripts automáticos de recuperação.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Injeção Controlada de Falha de Zona/Pod em Teste Game Day (Litmus / Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Exemplo de exercício controlado em ambiente staging/pré-produção:
# Drenar um nó inteiro de uma Zona de Disponibilidade simulando perda súbita de host
NODE_TARGET=$(kubectl get nodes -l topology.kubernetes.io/zone=eu-west-1a -o jsonpath='{.items[0].metadata.name}')
echo "A simular manutenção/falha controlada no nó: \${NODE_TARGET}"

kubectl drain "\${NODE_TARGET}" --ignore-daemonsets --delete-emptydir-data --dry-run=server`,
        explanation:
          'Simulação segura (`--dry-run=server` antes da execução real) para validar se PodDisruptionBudgets e réplicas multi-zona absorvem a perda de um nó sem indisponibilidade.',
      },
    ],
  },
  'mod15-cap08': {
    extraSubtopics: [
      {
        id: 'mod15-cap08-ext01',
        title: 'Auditoria Contínua de Shadow IT, Descoberta de Ativos e Evidência ISO 27001 / DORA',
        content: [
          'Máquinas virtuais ou bases de dados cloud criadas fora do fluxo padrão (*Shadow IT*) escapam frequentemente às tags de proteção automática, gerando lacunas críticas descobertas apenas após um incidente.',
          'Scripts diários de reconciliação cruzam o inventário real do vCenter, AWS/Azure Resource Graph e clusters Kubernetes com os relatórios de sucesso das plataformas de backup, produzindo evidências auditáveis exigidas pelo regulamento **DORA** e norma **ISO 27001/22301**.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Recursos Cloud Sem Tag de Política de Backup (AWS CLI + jq)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

# Detetar volumes EBS ou instâncias RDS em produção sem a etiqueta obrigatória BackupPlan
aws ec2 describe-volumes --filters "Name=status,Values=in-use" \\
  --query 'Volumes[?!not_null(Tags[?Key==\`BackupPlan\`].Value)].[VolumeId,Size,AvailabilityZone]' \\
  --output table`,
        explanation:
          'Comando de auditoria automática para localizar recursos críticos na AWS em produção desprotegidos por falta da etiqueta obrigatória de governança `BackupPlan`.',
      },
    ],
  },
  'mod15-cap09': {
    extraSubtopics: [
      {
        id: 'mod15-cap09-ext01',
        title: 'Idempotência, Checkpoints de Aprovação Humana e Secret Injection Segura em Runbooks',
        content: [
          'Um playbook de failover executado duas vezes por nervosismo durante uma crise nunca deve criar registos duplicados ou quebrar a relação de storage; todas as tarefas Ansible/Terraform devem ser estritamente idempotentes.',
          'Embora a validação paralela e os passos preparatórios corram 100% automatizados, a transição destrutiva final (como promoção irreversível de base de dados ou alteração de DNS global) inclui tipicamente uma pausa explícita de aprovação (*manual gate*) para evitar falsos positivos de monitorização.',
        ],
      },
      {
        id: 'mod15-cap09-ext02',
        title: 'Integração API REST entre Orquestradores DR, Cofres de Segredos e ITSM',
        content: [
          'Runbooks modernos em Ansible AWX/EDA ou GitHub Actions consultam credenciais dinamicamente no HashiCorp Vault apenas durante a execução do failover, abrem e atualizam automaticamente o ticket de incidente no ServiceNow/Jira com carimbos temporais exatos e publicam o relatório de validação final para auditoria.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Script Python de Orquestração e Validação Pós-Failover via APIs REST (Python)',
        language: 'python',
        code: `import time
import urllib.request

ENDPOINTS = [
    "https://dr-api.company.pt/healthz",
    "https://dr-checkout.company.pt/ready",
]

def verify_dr_endpoints(timeout_sec: int = 120) -> None:
    deadline = time.time() + timeout_sec
    pending = set(ENDPOINTS)
    while pending and time.time() < deadline:
        for url in list(pending):
            try:
                with urllib.request.urlopen(url, timeout=5) as resp:
                    if resp.status == 200:
                        print(f"[OK] Endpoint operacional em DR: {url}")
                        pending.remove(url)
            except Exception:
                pass
        if pending:
            time.sleep(5)
    if pending:
        raise TimeoutError(f"Endpoints DR falharam verificação SLA: {pending}")`,
        explanation:
          'Verificação automatizada pós-cutover garantindo que todos os endpoints críticos em DR devolvem HTTP 200 dentro da janela SLA definida.',
      },
    ],
  },
};
