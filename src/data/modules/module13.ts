import { ModuleData } from '../../types/knowledge';

export const module13: ModuleData = {
  id: 'backup-protecao-dados',
  number: '13',
  slug: 'backup-recuperacao-protecao-dados',
  title: 'Backup, Recuperação e Proteção de Dados',
  shortTitle: 'Backup e Recuperação',
  domain: 'protecao-continuidade',
  domainLabel: 'Proteção & Continuidade',
  iconName: 'HardDrive',
  description:
    'Fundamentos e operação enterprise de proteção de dados: Regra 3-2-1-1-0, cadeias Full/Incremental/Diferencial, retenção GFS e imutabilidade WORM, replicação off-site, restauros granulares, proteção application-aware (VSS/LVM/BDs), deduplicação, operação Linux/Windows e validação automatizada.',
  objectives: [
    'Projetar arquiteturas de proteção segundo a regra 3-2-1-1-0 com isolamento air-gap e imutabilidade WORM.',
    'Dominar cadeias de backup Full, Incremental, Diferencial, Forever Forward Incremental e Synthetic Full.',
    'Configurar políticas GFS, replicação off-site, deduplicação global/source-side e Scale-Out Repositories.',
    'Administrar backups application-aware em Linux (LVM, pre-freeze/post-thaw) e Windows (VSS Writers), e validar restauros automaticamente.',
  ],
  chapters: [
    {
      id: 'mod13-cap01',
      number: '01',
      title: 'Fundamentos de Proteção de Dados e Regra 3-2-1-1-0',
      subtitle: 'Diferença entre Backup, Snapshot, RAID e Replicação; evolução da regra 3-2-1 para 3-2-1-1-0 contra ransomware.',
      definition: [
        'Backup é uma cópia independente, pontual (point-in-time) e isolada dos dados de produção armazenada num suporte separado, destinada a permitir a recuperação após corrupção lógica, erro humano, falha de hardware ou ciberataque.',
        'A Regra 3-2-1-1-0 estabelece o padrão contemporâneo mínimo de resiliência: 3 cópias dos dados, em 2 tipos de media distintos, com 1 cópia fora de instalações (off-site), 1 cópia offline ou imutável (air-gapped/WORM) e 0 erros detetados em testes automatizados de recuperação.',
      ],
      theory: [
        'Um erro clássico em operações de TI é confundir redundância de hardware (RAID) ou replicação síncrona de storage com backup. Se um administrador executar um `DROP TABLE` acidental ou se um ransomware cifrar ficheiros no servidor primário, o RAID e a replicação síncrona propagam imediatamente a destruição para todos os espelhos em milissegundos.',
        'Os snapshots locais no mesmo array de discos aceleram a recuperação operacional imediata (RPO/RTO curtos), mas partilham o mesmo domínio de falha físico e lógico (controladora, firmware, credenciais de gestão). Um backup verdadeiro exige desacoplamento do domínio de falha e de controlo administrativo (Control Plane separado).',
      ],
      technicalDetails: [
        {
          id: 'mod13-cap01-sub01',
          title: 'Decomposição da Regra 3-2-1-1-0',
          content: [
            '3 Cópias: os dados ativos em produção mais pelo menos duas cópias secundárias independentes.',
            '2 Tipos de Media: evitar pontos únicos de falha tecnológicos ou de firmware (ex.: NVMe/SAN em produção + repositório Linux XFS local + Object Storage S3 ou fita LTO).',
            '1 Off-Site + 1 Imutável/Air-Gap: proteção contra desastres físicos regionais (incêndio, inundação) e eliminação maliciosa por atacantes com privilégios de Domain Admin.',
            '0 Erros: garantia empírica de recuperabilidade através de validação periódica de checksums e arranque isolado.',
          ],
        },
        {
          id: 'mod13-cap01-sub02',
          title: 'Separação de Domínios de Segurança (Zero Trust Backup)',
          content: [
            'As credenciais da consola de backup, do repositório imutável e do Active Directory de produção nunca devem ser partilhadas. Em cenários de comprometimento do domínio Windows, servidores de backup integrados no Active Directory tornam-se alvos prioritários dos atacantes antes da encriptação dos servidores produtivos.',
          ],
        },
      ],
      architecture: {
        description: [
          'Modelo em camadas separando o domínio de produção, o repositório primário local de alta velocidade e a camada externa imutável off-site.',
        ],
        diagramId: 'backup-strategies-chain',
        components: [
          {
            name: 'Cópia Primária (Produção)',
            role: 'Dados ativos em SAN/NAS/NVMe ou clusters de virtualização.',
            details: 'Sujeita a corrupção aplicacional, falhas lógicas e ataques.',
          },
          {
            name: 'Performance Repository (Local)',
            role: 'Destino rápido para cumprir janelas de backup e RTO reduzido.',
            details: 'Preferencialmente Linux Hardened Repository fora do domínio AD.',
          },
          {
            name: 'Capacity / Archive Tier (Off-Site WORM)',
            role: 'Retenção externa com S3 Object Lock (Compliance Mode) ou fita LTO offline.',
            details: 'Impede remoção ou alteração mesmo pelo utilizador root/admin durante o período de bloqueio.',
          },
        ],
      },
      usageExamples: [
        'Desenho da topologia de proteção para uma infraestrutura crítica de ERP financeiro sujeita a auditoria e requisitos de ciber-resiliência.',
      ],
      codeExamples: [
        {
          title: 'Auditoria de Conformidade 3-2-1-1-0 via Script de Inventário',
          language: 'bash',
          explanation:
            'Exemplo de verificação operacional automatizada em Linux para validar montagem isolada, estado de imutabilidade (`chattr +i`) e último ponto de verificação.',
          code: `#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="/mnt/hardened-repo/backups"
LOCK_REPORT="/var/log/backup_compliance_check.log"

echo "=== Verificação de Conformidade 3-2-1-1-0 ($(date -Iseconds)) ===" | tee -a "$LOCK_REPORT"

# 1. Confirmar que o repositório está num filesystem separado (XFS recomendado para Reflink)
findmnt -no TARGET,FSTYPE,OPTIONS "$REPO_DIR" | tee -a "$LOCK_REPORT"

# 2. Verificar ficheiros recentes com atributo imutável (+i) ativo
IMMUTABLE_COUNT=$(find "$REPO_DIR" -maxdepth 3 -type f -mtime -2 -exec lsattr {} + 2>/dev/null | grep -c '^....i' || true)
echo "Ficheiros recentes com flag imutável (+i): $IMMUTABLE_COUNT" | tee -a "$LOCK_REPORT"

# 3. Validar utilização de espaço para evitar esgotamento de repositório
df -hP "$REPO_DIR" | tee -a "$LOCK_REPORT"`,
        },
      ],
      comparisonTable: {
        title: 'Mecanismos de Disponibilidade vs. Backup Verdadeiro',
        headers: ['Mecanismo', 'Protege contra Falha Disco', 'Protege contra Erro Humano/SQL', 'Protege contra Ransomware', 'Domínio Isolado'],
        rows: [
          ['RAID / Mirroring', 'Sim', 'Não', 'Não', 'Não'],
          ['Replicação Síncrona Storage', 'Sim (Site)', 'Não', 'Não', 'Parcial'],
          ['Snapshot Local Array', 'Parcial', 'Sim (Curto prazo)', 'Apenas se Lock/Read-Only seguro', 'Não'],
          ['Backup 3-2-1-1-0 Imutável', 'Sim', 'Sim', 'Sim', 'Sim'],
        ],
      },
      advantages: [
        'Garante recuperabilidade determinística mesmo em cenários de comprometimento total do datacenter ou das credenciais administrativas primárias.',
      ],
      limitations: [
        'Maior custo de armazenamento e largura de banda devido às cópias redundantes e à retenção bloqueada que não pode ser libertada antecipadamente.',
      ],
      bestPractices: [
        'Remover acesso SSH permanente em repositórios Linux Hardened após o aprovisionamento e desativar IPMI/iLO partilhado com a rede corporativa.',
        'Ativar MFA obrigatório em todas as consolas de gestão de backup e contas cloud.',
      ],
      enterpriseUseCases: [
        'Proteção de infraestruturas hospitalares, banca e indústria contra paragens prolongadas por ransomware.',
      ],
      relatedTechnologies: [
        { name: 'S3 Object Lock', relationship: 'Implementa bloqueio WORM em Object Storage compatível S3.' },
        { name: 'NIST SP 800-209 / ISO 27001', relationship: 'Normas que enquadram a segurança da infraestrutura de armazenamento e backup.' },
      ],
      summary: [
        'RAID, snapshots locais e replicação síncrona garantem disponibilidade, mas não substituem backups isolados e imutáveis.',
        'A regra 3-2-1-1-0 acrescenta imutabilidade/air-gap e verificação zero-erros ao modelo clássico 3-2-1.',
      ],
    },
    {
      id: 'mod13-cap02',
      number: '02',
      title: 'Tipos e Estratégias de Backup: Full, Incremental, Diferencial e Synthetic Full',
      subtitle: 'Mecânica de cadeias de restauro, Archive Bit vs. Changed Block Tracking, Forever Forward e Reverse Incremental.',
      definition: [
        'As estratégias de backup determinam como os blocos ou ficheiros são capturados ao longo do tempo e como são reconstruídos durante um restauro, equilibrando janela de backup, consumo de rede, capacidade em disco e velocidade de recuperação.',
      ],
      theory: [
        'Backup Completo (Full): copia 100% dos dados selecionados independentemente de alterações anteriores. Gera um ponto autocontido (restauro mais rápido), mas consome máxima largura de banda e tempo de execução.',
        'Backup Incremental (Forward Incremental): captura apenas os blocos ou ficheiros alterados desde o último backup (seja Full ou Incremental). Minimiza janela e espaço, mas exige toda a cadeia intacta (o último Full mais todos os Incrementais subsequentes até ao ponto desejado) para restaurar.',
        'Backup Diferencial: captura todas as alterações acumuladas desde o último backup Full. O tamanho cresce progressivamente ao longo da semana, porém o restauro requer apenas dois artefactos: o último Full e o último Diferencial.',
        'Synthetic Full: constrói um novo ficheiro Full diretamente no repositório de backup combinando o Full anterior com os incrementais já transferidos, eliminando nova leitura sobre o servidor de produção. Em sistemas de ficheiros com suporte a reflink/Fast Clone (XFS, ReFS), esta síntese é quase instantânea e sem duplicação física de blocos.',
      ],
      technicalDetails: [
        {
          id: 'mod13-cap02-sub01',
          title: 'Forever Forward Incremental vs. Reverse Incremental',
          content: [
            'No modo Forever Forward Incremental, realiza-se um único Active Full inicial seguido indefinidamente por incrementais; quando a retenção expira, o incremental mais antigo é fundido (merged) no ficheiro Full base. Reduz tráfego de rede e IOPS na origem, ideal para links WAN limitados.',
            'No modo Reverse Incremental, cada execução injeta os novos blocos diretamente no ficheiro Full mais recente (mantendo o último ponto de restauro sempre como um Full pronto a arrancar) e grava os blocos substituídos num ficheiro de rollback inverso (`.vrb`). Implica elevado I/O aleatório de escrita no repositório durante o backup.',
          ],
        },
        {
          id: 'mod13-cap02-sub02',
          title: 'Deteção de Alterações: Timestamps, Archive Bit, Journals e CBT',
          content: [
            'Agentes antigos dependiam do Archive Bit (Windows) ou da comparação de timestamps (`mtime`) via varrimento completo da árvore de diretórios (tree-walk), muito lento em file servers com milhões de ficheiros.',
            'Motores modernos usam NTFS USN Change Journal, Linux Fanotify/eBPF ou Changed Block Tracking (CBT) ao nível do hipervisor/storage, identificando instantaneamente apenas os blocos modificados.',
          ],
        },
      ],
      architecture: {
        description: [
          'Relação de dependência entre ficheiros numa cadeia Forward Incremental com Synthetic Full face à cadeia Diferencial.',
        ],
        components: [
          {
            name: 'Active Full / Synthetic Full',
            role: 'Âncora independente da cadeia de recuperação.',
            details: 'Quebra dependências longas e reduz o risco de corrupção em cadeia.',
          },
          {
            name: 'Forward Incremental',
            role: 'Deltas diários/horários leves de transferência.',
            details: 'Ideal para RPO frequente sem degradar servidores de produção.',
          },
          {
            name: 'Block Cloning (XFS Reflink / Windows ReFS)',
            role: 'Síntese de Fulls através de ponteiros de metadados sem copiar payloads.',
            details: 'Acelera Synthetic Full e GFS em 10x–30x reduzindo I/O no repositório.',
          },
        ],
      },
      usageExamples: [
        'Seleção de estratégia semanal para um cluster de ficheiros de 15 TB com janela noturna de 4 horas.',
      ],
      codeExamples: [
        {
          title: 'Verificação de Suporte XFS Reflink (Fast Clone) em Repositório Linux',
          language: 'bash',
          explanation:
            'Valida que o volume XFS foi formatado com `reflink=1` (obrigatório para Synthetic Fulls instantâneos sem consumo extra de espaço).',
          code: `# Formatar volume dedicado com suporte a reflink e CRC de metadados
mkfs.xfs -b size=4096 -m reflink=1,crc=1 /dev/mapper/vg_backup-lv_repo

# Confirmar flags ativas no volume montado
xfs_info /mnt/backup-repo | grep -E "reflink|bsize"

# Testar cópia instantânea copy-on-write (zero bytes físicos alocados)
cp --reflink=always /mnt/backup-repo/test_10g.img /mnt/backup-repo/test_10g_clone.img`,
        },
      ],
      comparisonTable: {
        title: 'Comparativo Técnico de Estratégias de Backup',
        headers: ['Estratégia', 'Tempo de Backup', 'Consumo Rede/Storage', 'Ficheiros p/ Restauro', 'Risco de Corrupção em Cadeia'],
        rows: [
          ['Full Periódico', 'Elevado', 'Máximo', '1 (Full)', 'Nulo'],
          ['Forward Incremental + Synthetic Full', 'Baixo', 'Baixo (alto c/ Reflink zero)', '1 Full + N Inc (desde último Synth)', 'Moderado (limitado ao intervalo Full)'],
          ['Forever Forward Incremental', 'Baixo (c/ merge no fim)', 'Mínimo', '1 Full + toda a janela', 'Elevado se não houver verificação periódica'],
          ['Diferencial', 'Crescente até novo Full', 'Médio-Alto', '2 (Último Full + Último Diff)', 'Baixo'],
        ],
      },
      advantages: [
        'Combinação de Forward Incremental com Synthetic Full semanal (apoiado em XFS Reflink/ReFS) entrega velocidade de backup incremental e cadeia curta de restauro.',
      ],
      limitations: [
        'Cadeias incrementais excessivamente longas sem Synthetic Full ou Active Full periódico aumentam o risco de um único bloco corrompido inviabilizar restauros posteriores.',
      ],
      bestPractices: [
        'Limitar o comprimento máximo de cadeias incrementais a 7–14 dias gerando Synthetic Full semanal em sistemas de ficheiros com block-cloning.',
        'Evitar misturar múltiplas ferramentas de backup no mesmo servidor Windows a usar Archive Bit (preferir tracking independente ou CBT).',
      ],
      enterpriseUseCases: [
        'Backups horários de máquinas virtuais críticas durante o horário laboral sem impacto percebido pelos utilizadores.',
      ],
      relatedTechnologies: [
        { name: 'XFS Reflink / ReFS Block Cloning', relationship: 'Permite ficheiros Synthetic Full apontarem para blocos existentes em modo Copy-on-Write.' },
      ],
      summary: [
        'Incremental minimiza janela e banda; Diferencial acelera o restauro limitando-o a 2 ficheiros.',
        'Synthetic Full em XFS/ReFS elimina a leitura repetida da produção para fechar novas cadeias Full.',
      ],
    },
    {
      id: 'mod13-cap03',
      number: '03',
      title: 'Políticas de Retenção, GFS e Imutabilidade WORM',
      subtitle: 'Retenção operacional vs. retenção de arquivo (Grandfather-Father-Son), Legal Hold e S3 Object Lock.',
      definition: [
        'Políticas de retenção definem durante quanto tempo os pontos de restauro permanecem preservados antes de expirarem e serem reciclados. O esquema GFS (Grandfather-Father-Son) estrutura retenções em camadas temporais (semanais, mensais e anuais) para conciliar recuperação operacional rápida e conformidade legal de longo prazo.',
        'Imutabilidade WORM (Write-Once-Read-Many) bloqueia criptograficamente ou ao nível do kernel/API qualquer eliminação, truncagem ou modificação de um ponto de backup até à data de expiração configurada.',
      ],
      theory: [
        'Manter 365 backups diários em cadeia linear desperdiça armazenamento e degrada catálogos. O modelo GFS promove periodicamente um ponto específico a Son (diário curto, ex.: 14–30 dias), Father (semanal, ex.: 4–12 semanas), Grandfather (mensal, ex.: 12 meses) e anual (ex.: 5–10 anos fiscais).',
        'A imutabilidade distingue dois modos críticos em S3 Object Lock: Governance Mode (utilizadores com permissão IAM específica `s3:BypassGovernanceRetention` podem antecipar a eliminação) e Compliance Mode (ninguém, nem a conta root do provedor cloud, pode eliminar ou encurtar a retenção antes do prazo).',
      ],
      technicalDetails: [
        {
          id: 'mod13-cap03-sub01',
          title: 'Interação entre Cadeias Incrementais e Imutabilidade (Block Generation)',
          content: [
            'Em repositórios imutáveis, um ficheiro Full não pode ser modificado ou fundido (merged) enquanto estiver bloqueado. Por isso, repositórios imutáveis forçam cadeias Forward Incremental com criação periódica de novos Active/Synthetic Fulls: toda a cadeia dependente herda a validade de bloqueio até o último incremental da cadeia expirar, garantindo que nenhum bloco necessário ao restauro é apagado prematuramente.',
          ],
        },
        {
          id: 'mod13-cap03-sub02',
          title: 'Legal Hold vs. Retention Period',
          content: [
            'Ao contrário de um prazo fixo de retenção, um Legal Hold coloca um bloqueio indefinido sobre um conjunto específico de backups devido a litígio ou investigação forense, sobrepondo-se a qualquer política automática de expiração até ser explicitamente levantado.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo de promoção GFS e cálculo de bloqueio imutável com margem operacional (Block Generation).',
        ],
        components: [
          {
            name: 'Retenção Curto Prazo (Daily / Operational)',
            role: 'Recuperações imediatas de erros recentes (14–30 dias).',
            details: 'Armazenada no tier de maior performance (NVMe/SAS local).',
          },
          {
            name: 'Camada GFS (Weekly / Monthly / Yearly)',
            role: 'Conformidade fiscal, auditoria e proteção contra ameaças dormentes.',
            details: 'Exportada para Object Storage S3 ou biblioteca de fitas.',
          },
          {
            name: 'WORM Compliance Engine',
            role: 'Controlo temporal imune a manipulação de relógio NTP ou credenciais root.',
            details: 'Utiliza relógio interno de hardware/serviço cloud e não o clock do cliente.',
          },
        ],
      },
      usageExamples: [
        'Configuração de bucket AWS S3 / MinIO com Object Lock e definição de retenção GFS para dados financeiros.',
      ],
      codeExamples: [
        {
          title: 'Configuração de Object Lock em Modo Compliance via AWS CLI',
          language: 'bash',
          explanation:
            'Cria bucket com versionamento e Object Lock habilitados e define retenção padrão em modo COMPLIANCE.',
          code: `# Object Lock só pode ser ativado na criação do bucket (ativa Versioning automaticamente)
aws s3api create-bucket \\
  --bucket corp-backups-worm-eu-west-1 \\
  --region eu-west-1 \\
  --create-bucket-configuration LocationConstraint=eu-west-1 \\
  --object-lock-enabled-for-bucket

# Aplicar regra padrão de imutabilidade em modo COMPLIANCE (30 dias)
aws s3api put-object-lock-configuration \\
  --bucket corp-backups-worm-eu-west-1 \\
  --object-lock-configuration '{
    "ObjectLockEnabled": "Enabled",
    "Rule": {
      "DefaultRetention": {
        "Mode": "COMPLIANCE",
        "Days": 30
      }
    }
  }'

# Confirmar configuração ativa
aws s3api get-object-lock-configuration --bucket corp-backups-worm-eu-west-1`,
        },
      ],
      advantages: [
        'Neutraliza a eliminação de backups por ransomware avançado e assegura conformidade regulatória (RGPD, DORA, NIS2, setor financeiro).',
      ],
      limitations: [
        'Em modo Compliance, configurações erróneas de retenção (ex.: 3650 dias por engano) impedem eliminação e geram custos irreversíveis até ao termo.',
      ],
      bestPractices: [
        'Testar novas políticas S3 Object Lock inicialmente com retenções curtas (7 dias) antes de escalar para meses ou anos.',
        'Manter uma janela mínima de imutabilidade (ex.: 14–30 dias) superior ao tempo médio de deteção (dwell time) de ameaças persistentes.',
      ],
      enterpriseUseCases: [
        'Instituições financeiras sujeitas ao regulamento europeu DORA que exige imutabilidade comprovada e recuperação testada.',
      ],
      relatedTechnologies: [
        { name: 'MinIO / Ceph RGW / AWS S3', relationship: 'Fornecem armazenamento S3 on-premises e cloud compatível com Object Lock.' },
      ],
      callouts: [
        {
          variant: 'warning',
          title: 'Cuidado com Manipulação de NTP em Ambientes On-Premises',
          content:
            'Em repositórios Linux locais com flags imutáveis geridas pelo sistema operativo, garanta sincronização NTP autenticada e protegida; se um atacante alterar o relógio do servidor Linux para o futuro, pode induzir expiração prematura caso não exista proteção contra saltos temporais.',
        },
      ],
      summary: [
        'GFS equilibra recuperações diárias rápidas com arquivamento semanal/mensal/anual de longo prazo.',
        'S3 Object Lock Compliance Mode impede eliminação de dados mesmo com comprometimento total de credenciais administrativas.',
      ],
    },
    {
      id: 'mod13-cap04',
      number: '04',
      title: 'Replicação, Cópias Secundárias e Off-Site',
      subtitle: 'Diferença entre Backup Copy (cópias de ficheiros de backup) e VM/Storage Replication; WAN Acceleration.',
      definition: [
        'Cópias secundárias (Backup Copy) transferem os pontos de restauro encapsulados para um repositório geograficamente distante para sobrevivência a desastres regionais. Replicação mantém uma cópia pronta a arrancar (VM desligada ou volume sincronizado) num site secundário para minimizar o RTO.',
      ],
      theory: [
        'Embora ambos movimentem blocos entre sites, os seus objetivos são distintos: um Backup Copy preserva histórico multi-ponto (ex.: 30 dias + GFS) num formato comprimido, deduplicado e frequentemente imutável no destino. Já a replicação de VMs ou volumes foca-se em ter uma réplica pronta para failover rápido (RTO em minutos), mantendo tipicamente menos pontos históricos devido ao custo de snapshots no storage de produção remoto.',
        'Em ligações WAN de largura de banda limitada ou alta latência (RTT elevado), mecanismos de WAN Acceleration utilizam caches locais de blocos repetidos (global digest cache) em ambos os extremos para transferir apenas referências de blocos já conhecidos e payloads verdadeiramente inéditos.',
      ],
      technicalDetails: [
        {
          id: 'mod13-cap04-sub01',
          title: 'Immediate vs. Periodic Backup Copy',
          content: [
            'Modo Immediate: assim que um ponto de backup primário é concluído, inicia automaticamente a cópia para o site secundário, minimizando a janela de exposição (RPO off-site).',
            'Modo Periodic: agrega ou seleciona apenas o estado mais recente dentro de janelas programadas (ex.: apenas à noite fora de horas laborais) para não saturar links WAN partilhados durante o dia.',
          ],
        },
        {
          id: 'mod13-cap04-sub02',
          title: 'Seeding Inicial e Rede Dedicada',
          content: [
            'Transferir dezenas de terabytes na primeira sincronização (Initial Seed) através de um link de 100 Mbps demoraria semanas. Em produção recorre-se a dispositivos físicos cifrados enviados por transportadora para seeding inicial no site DR, passando depois a sincronizações apenas incrementais.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo paralelo entre cópias secundárias orientadas a retenção histórica e replicação orientada a failover imediato.',
        ],
        components: [
          {
            name: 'Source Data Mover / WAN Accelerator',
            role: 'Lê blocos do repositório primário, comprime e filtra blocos já em cache.',
            details: 'Reduz tráfego WAN em 50%–90% em transferências repetitivas de VMs.',
          },
          {
            name: 'Target Repository (Off-Site)',
            role: 'Recebe fluxos cifrados via TLS e aplica retenção GFS independente.',
            details: 'Permite retenção longa no DR mesmo mantendo retenção curta no site local.',
          },
          {
            name: 'Replica Metadata / Network Mapping',
            role: 'Mapeia VLANs e sub-redes de produção para o site DR durante failover.',
            details: 'Suporta Re-IP automático de VMs Windows e Linux no arranque em DR.',
          },
        ],
      },
      usageExamples: [
        'Estratégia híbrida para sede corporativa: Backup Copy imediato para cloud S3 imutável e Replicação assíncrona a cada 15 minutos das 10 VMs críticas para o site DR.',
      ],
      codeExamples: [
        {
          title: 'Sincronização Off-Site Segura com Restic / Rclone e Controlo de Banda',
          language: 'bash',
          explanation:
            'Exemplo de cópia secundária encriptada do repositório local para Object Storage externo com limitação de largura de banda e verificação de integridade.',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Limitar largura de banda durante horário laboral (25 MiB/s) e validar após cópia
rclone sync /mnt/hardened-repo/vault s3-offsite:dr-backup-vault \\
  --bwlimit "08:00,25M 20:00,off" \\
  --transfers 8 \\
  --checkers 16 \\
  --checksum \\
  --immutable \\
  --log-file /var/log/rclone-offsite.log \\
  --log-level INFO

# Verificar amostra aleatória de integridade no destino
rclone check /mnt/hardened-repo/vault s3-offsite:dr-backup-vault --one-way`,
        },
      ],
      advantages: [
        'Assegura continuidade perante perda física total do datacenter principal sem depender de deslocação manual de suportes físicos.',
      ],
      limitations: [
        'Backups Copy demasiado espaçados elevam o RPO em caso de perda do site primário; replicação contínua sem cópias imutáveis pode replicar corrupção se não mantiver pontos históricos limpos.',
      ],
      bestPractices: [
        'Cifrar sempre dados em trânsito (TLS/AES-256) e em repouso antes de atravessarem redes públicas ou MPLS partilhadas.',
        'Separar o armazenamento de Backup Copy (retenção longa imutável) do datastore de Replicação DR (foco em IOPS e arranque rápido).',
      ],
      enterpriseUseCases: [
        'Empresas multi-sede replicando serviços críticos entre datacenter principal e secundário com arquivo histórico em cloud europeia.',
      ],
      relatedTechnologies: [
        { name: 'NetApp SnapMirror', relationship: 'Replicação nativa ao nível do storage array por blocos WAFL alterados.' },
      ],
      summary: [
        'Backup Copy constrói histórico resiliente off-site; Replicação mantém infraestrutura pronta a assumir serviço (baixo RTO).',
        'WAN Acceleration e throttling por horário protegem links corporativos durante replicações contínuas.',
      ],
    },
    {
      id: 'mod13-cap05',
      number: '05',
      title: 'Restauros Granulares vs. Restauros Completos',
      subtitle: 'File-Level Recovery (FLR), Item-Level Recovery (SQL/AD/Exchange), Instant VM Recovery e Bare-Metal Restore (BMR).',
      definition: [
        'A granularidade de restauro define a menor unidade lógica que pode ser recuperada a partir de um backup sem necessidade de extrair toda a máquina ou base de dados. Abrange desde ficheiros individuais e objetos aplicacionais até ao arranque instantâneo de VMs ou reconstrução integral de hardware físico (Bare-Metal).',
      ],
      theory: [
        'Restaurar uma VM inteira de 4 TB porque um utilizador apagou um diretório de 50 MB é operacionalmente inviável. O File-Level Recovery (FLR) monta o ficheiro de backup diretamente no Mount Server (ou via helper appliance Linux para sistemas de ficheiros ext4/xfs/LVM/ZFS), expondo os ficheiros em modo leitura para extração cirúrgica em segundos.',
        'O Instant VM Recovery publica o disco da VM armazenado no repositório diretamente para o hipervisor via NFS/vPower ou iSCSI usando tecnologia de cache write-redirection (alterações após o arranque vão para um ficheiro delta temporário), permitindo que a VM arranque em minutos mesmo tendo vários terabytes, migrando depois os blocos em segundo plano (Storage vMotion).',
      ],
      technicalDetails: [
        {
          id: 'mod13-cap05-sub01',
          title: 'Item-Level Recovery para Aplicações Críticas',
          content: [
            'Active Directory: restauro autoritativo ou não-autoritativo de objetos individuais (utilizadores, grupos, GPOs, atributos) comparando o backup da base `ntds.dit` com o AD ativo em produção.',
            'Bases de Dados (SQL Server / PostgreSQL / Oracle): restauro de uma tabela ou base de dados individual com replay de logs transacionais até ao segundo exato antes de um erro (Point-in-Time Recovery - PITR).',
          ],
        },
        {
          id: 'mod13-cap05-sub02',
          title: 'Bare-Metal Recovery (BMR) para Servidores Físicos',
          content: [
            'Permite recuperar servidores físicos completos (sistema operativo, drivers de controladora, tabela de partições GPT/MBR, LVM e dados) sobre hardware idêntico ou dissimilar através de uma imagem ISO de arranque (WinPE ou Linux Live Recovery Media) ligada ao repositório de rede.',
          ],
        },
      ],
      architecture: {
        description: [
          'Mecanismo de redirecionamento de escritas durante Instant VM Recovery e montagem sem extração no FLR.',
        ],
        components: [
          {
            name: 'Mount Server / vPower NFS',
            role: 'Apresenta conteúdos encapsulados do backup como partilhas NFS ou volumes locais.',
            details: 'Evita descompactação completa de vários TB em disco de staging.',
          },
          {
            name: 'FLR Helper Appliance (Linux)',
            role: 'VM efémera Linux que monta partições ext4/XFS/LVM para browsers de restauro.',
            details: 'Necessária porque sistemas Windows não leem nativamente partições Linux/LVM.',
          },
          {
            name: 'Write Cache / Redo Log',
            role: 'Captura escritas da VM em execução instantânea mantendo o ficheiro de backup intacto.',
            details: 'Consolidado durante a migração final para o datastore de produção.',
          },
        ],
      },
      usageExamples: [
        'Restauro imediato de um servidor de ficheiros de 6 TB via Instant Recovery às 09:30 enquanto a cópia definitiva ocorre em background.',
      ],
      codeExamples: [
        {
          title: 'Recuperação Granular de Ficheiro e Tabela PostgreSQL Point-in-Time (PITR)',
          language: 'bash',
          explanation:
            'Fluxo de restauro cirúrgico de base de dados PostgreSQL até um timestamp específico usando pgBackRest sem afetar o cluster principal.',
          code: `# 1. Restaurar numa instância isolada até ao segundo anterior a um DELETE acidental
sudo -u postgres pgbackrest \\
  --stanza=erp_prod \\
  --type=time \\
  --target="2026-11-18 14:22:05+00" \\
  --target-action=promote \\
  --pg1-path=/var/lib/postgresql/16/recovery_sandbox \\
  restore

# 2. Exportar apenas a tabela afetada da instância sandbox e reimportar em produção
pg_dump -h 127.0.0.1 -p 5433 -U postgres -t public.faturas_emitidas erp_db > faturas_recuperadas.sql
psql -h prod-db.internal -U postgres -d erp_db -f faturas_recuperadas.sql`,
        },
      ],
      comparisonTable: {
        title: 'Seleção do Método de Restauro por Cenário',
        headers: ['Tipo de Restauro', 'RTO Típico', 'Uso de Espaço Staging', 'Cenário Ideal'],
        rows: [
          ['File-Level Recovery (FLR)', 'Segundos a Minutos', 'Mínimo (apenas ficheiros extraídos)', 'Eliminação ou corrupção acidental de ficheiros/pastas'],
          ['Application Item Recovery', 'Minutos', 'Baixo', 'Restauro de utilizador AD, caixa de correio ou tabela BD'],
          ['Instant VM Recovery', '2 a 10 Minutos', 'Baixo (write cache temporário)', 'Falha total de VM crítica de grande dimensão'],
          ['Full VM / BMR Restore', 'Minutos a Horas', '100% no destino', 'Reconstrução definitiva ou substituição física de servidor'],
        ],
      },
      advantages: [
        'Reduz drasticamente o RTO em incidentes quotidianos e permite retomar operações críticas enquanto a transferência pesada decorre em segundo plano.',
      ],
      limitations: [
        'Durante Instant VM Recovery, a performance de IOPS da VM depende da velocidade do repositório de backup até a migração para o datastore de produção concluir.',
      ],
      bestPractices: [
        'Preservar permissões NTFS ACLs, ownership POSIX (`uid/gid`) e contextos SELinux ao executar File-Level Recovery.',
        'Desligar ou isolar a interface de rede de VMs restauradas para comparação antes de substituir sistemas ativos em produção.',
      ],
      enterpriseUseCases: [
        'Restauro de objetos eliminados no Active Directory sem necessidade de reiniciar controladores de domínio em Directory Services Restore Mode (DSRM).',
      ],
      relatedTechnologies: [
        { name: 'Storage vMotion / Live Migration', relationship: 'Migra discos de Instant Recovery do repositório de backup para produção sem downtime.' },
      ],
      summary: [
        'FLR e Item-Level resolvem incidentes cirúrgicos em minutos sem restaurar terabytes.',
        'Instant VM Recovery desacopla o tempo de arranque da VM do tempo total de cópia dos dados.',
      ],
    },
    {
      id: 'mod13-cap06',
      number: '06',
      title: 'Proteção Application-Aware de VMs, Aplicações e Bases de Dados',
      subtitle: 'Crash-consistent vs. Application-consistent; Windows VSS Writers, Linux pre-freeze/post-thaw e truncagem de transaction logs.',
      definition: [
        'Um backup Crash-Consistent captura os discos exatamente como se o cabo de energia tivesse sido desligado: dados pendentes em memória RAM (dirty buffers) não estão gravados no disco. Um backup Application-Aware (Application-Consistent) comunica com o sistema operativo e as aplicações antes do snapshot, garantindo flush de transações em memória, pausa momentânea de escritas (quiescing) e gestão consistente dos logs transacionais.',
      ],
      theory: [
        'Em bases de dados relacionais (SQL Server, Oracle, PostgreSQL, MySQL) e serviços de diretório (Active Directory), fazer apenas snapshots de bloco sem coordenação pode deixar transações a meio ou impedir o replay correto de logs, tornando necessária uma recuperação forçada ou resultando em corrupção lógica.',
        'Em Windows, o Volume Shadow Copy Service (VSS) orquestra o Requestor (agente de backup), os Writers (SQL Server Writer, NTDS Writer, Exchange Writer) e os Providers (sistema ou hardware). Cada Writer recebe o evento `Freeze`, descarrega buffers para disco e suspende novas escritas por milissegundos enquanto o snapshot é tirado, recebendo depois `Thaw`.',
      ],
      technicalDetails: [
        {
          id: 'mod13-cap06-sub01',
          title: 'Truncagem de Logs Transacionais (Transaction Log Management)',
          content: [
            'Bases de dados em modo Full Recovery (SQL Server) ou `ARCHIVELOG` (Oracle) acumulam logs continuamente até um backup bem-sucedido sinalizar que as transações já estão protegidas e autorizar a truncagem.',
            'Se uma VM SQL Server for protegida com backups puramente crash-consistent (sem processamento application-aware ou sem backup nativo de logs), os ficheiros `.ldf` crescem indefinidamente até preencherem todo o disco e provocarem a queda da base de dados.',
          ],
        },
        {
          id: 'mod13-cap06-sub02',
          title: 'Quiescing em Linux com Pre-Freeze e Post-Thaw Scripts',
          content: [
            'Sistemas Linux utilizam hooks via VMware Tools (`open-vm-tools`) ou agentes de backup em `/usr/sbin/pre-freeze-script` e `/usr/sbin/post-thaw-script` para executar `FLUSH TABLES WITH READ LOCK` / `pg_backup_start()` antes do snapshot e libertar os locks imediatamente após.',
          ],
        },
      ],
      architecture: {
        description: [
          'Sequência síncrona de coordenação entre motor de backup, guest OS, Writers/Hooks e camada de snapshot.',
        ],
        components: [
          {
            name: 'VSS Framework (Windows)',
            role: 'Coordena flush de memória e estado consistente de SQL, AD e Exchange.',
            details: 'Inspecionável via `vssadmin list writers` para detetar estados `Failed` ou `Retryable error`.',
          },
          {
            name: 'Pre-Freeze / Post-Thaw Hooks (Linux)',
            role: 'Executa `fsfreeze` e comandos de quiescing específicos de BD antes do snapshot.',
            details: 'Deve ter timeout curto para não bloquear a aplicação nem falhar o snapshot.',
          },
          {
            name: 'Transaction Log Backup Agent',
            role: 'Captura logs a cada 15–30 minutos para habilitar PITR ao segundo.',
            details: 'Complementa o snapshot diário da VM reduzindo o RPO da base de dados.',
          },
        ],
      },
      usageExamples: [
        'Proteção de uma instância PostgreSQL e SQL Server crítica combinando snapshot noturno application-aware com cópia contínua de WAL/Transaction Logs.',
      ],
      codeExamples: [
        {
          title: 'Scripts Pre-Freeze / Post-Thaw para Consistência de PostgreSQL em Linux',
          language: 'bash',
          explanation:
            'Exemplo de coordenação segura com `pg_backup_start` / `pg_backup_stop` ou `fsfreeze` durante snapshots de VM.',
          code: `#!/usr/bin/env bash
# /usr/sbin/pre-freeze-script (executado com privilégios root antes do snapshot)
set -euo pipefail

if systemctl is-active --quiet postgresql; then
  # Em alternativa ao pg_backup_start via sessão persistente, garantir sync de buffers do SO
  sync
  logger -t backup-hook "Pre-freeze: buffers sincronizados antes do snapshot VM"
fi`,
        },
        {
          title: 'Diagnóstico Rápido de VSS Writers em Servidores Windows',
          language: 'powershell',
          explanation:
            'Verifica o estado de todos os Writers VSS e os snapshots Shadow Copy ativos que possam estar presos.',
          code: `# Listar todos os VSS Writers e filtrar os que não estão estáveis (State != [1] Stable)
$writers = vssadmin list writers
$writers | Select-String -Pattern "Writer name:|State:|Last error:" -Context 0,0

# Verificar Shadow Copies pendentes a consumir espaço em disco
vssadmin list shadows
vssadmin list shadowstorage`,
        },
      ],
      advantages: [
        'Assegura integridade transacional de bases de dados e evita corrupção silenciosa ou crescimento descontrolado de transaction logs.',
      ],
      limitations: [
        'Se dois softwares diferentes executarem backups VSS em simultâneo (ex.: agente nativo SQL + backup de VM com truncagem ativa), quebram a sequência LSN (Log Sequence Number) impossibilitando restauros incrementais de logs.',
      ],
      bestPractices: [
        'Definir apenas um responsável pela truncagem de transaction logs (ou o job application-aware de backup, ou o agente SQL nativo com o backup de VM em modo "Copy-Only").',
        'Monitorizar regularmente o estado de `vssadmin list writers` em servidores Windows críticos.',
      ],
      enterpriseUseCases: [
        'ERP corporativo sobre Microsoft SQL Server Always On com RPO de 15 minutos via backup de Transaction Logs.',
      ],
      relatedTechnologies: [
        { name: 'Oracle RMAN', relationship: 'Gestor nativo Oracle para backups quentes consistentes e gestão de archived redo logs.' },
        { name: 'SQL Server Copy-Only Backup', relationship: 'Permite extrair backup completo ad-hoc sem interferir na cadeia diferencial ou LSN.' },
      ],
      summary: [
        'Crash-consistent capta o estado bruto em disco; Application-consistent coordena VSS/hooks para flush de memória e logs.',
        'Nunca cruzar duas ferramentas a truncar transaction logs na mesma base de dados.',
      ],
    },
    {
      id: 'mod13-cap07',
      number: '07',
      title: 'Gestão de Capacidade, Deduplicação e Repositórios',
      subtitle: 'Deduplicação Source-Side vs. Target-Side vs. Inline; rácio de compressão, Sizing e Scale-Out Backup Repositories (SOBR).',
      definition: [
        'A gestão de capacidade e repositórios otimiza o armazenamento físico dos backups através de deduplicação (eliminação de blocos redundantes entre ficheiros ou VMs semelhantes), compressão e segmentação em tiers (Performance, Capacity e Archive), garantindo crescimento previsível sem esgotamento de espaço.',
      ],
      theory: [
        'Deduplicação divide os dados em blocos (tamanho fixo ou variável/content-defined chunking), calcula um hash criptográfico (ex.: SHA-256) de cada bloco e armazena apenas uma ocorrência única de cada bloco idêntico, substituindo repetições por ponteiros.',
        'Source-Side Deduplication calcula hashes na origem ou no proxy antes de enviar dados pela rede (ideal para WAN), consumindo CPU na origem. Target-Side (Inline ou Post-Process) envia os dados para o appliance de destino que deduplica ao gravar ou após gravar.',
      ],
      technicalDetails: [
        {
          id: 'mod13-cap07-sub01',
          title: 'Impacto da Encriptação e Compressão na Deduplicação',
          content: [
            'Se uma máquina virtual cifrar o disco internamente (BitLocker/LUKS) ou comprimir os backups antes de os enviar para um appliance de deduplicação (como Data Domain ou ExaGrid), os blocos tornam-se pseudo-aleatórios e o rácio de deduplicação cai para 1:1.',
            'Regra fundamental: desativar compressão/encriptação no job de backup quando o destino é um appliance de deduplicação dedicado; ativar quando o destino é um repositório Linux/Windows simples ou Object Storage.',
          ],
        },
        {
          id: 'mod13-cap07-sub02',
          title: 'Scale-Out Backup Repository (SOBR) e Tiering',
          content: [
            'Um SOBR agrega vários repositórios físicos (Extents) num único pool lógico para o administrador, aplicando políticas de colocação (Data Locality vs. Performance) e movendo automaticamente backups antigos do Performance Tier (local rápido) para o Capacity Tier (S3) e Archive Tier (Glacier Deep Archive).',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura em camadas de um Scale-Out Backup Repository combinando ingestão local rápida e arquivo cloud de longa duração.',
        ],
        components: [
          {
            name: 'Performance Tier (Extents Locais)',
            role: 'Recebe ingestão diária e suporta Instant Recovery com baixa latência.',
            details: 'Baseado em XFS/ReFS com block cloning ou appliances com landing zone.',
          },
          {
            name: 'Capacity Tier (Object Storage)',
            role: 'Escala elasticamente via S3/Azure Blob com imutabilidade Object Lock.',
            details: 'Opera em modo Copy (cópia imediata) e Move (offload após N dias).',
          },
          {
            name: 'Índice de Deduplicação',
            role: 'Tabela de hashes mantida em RAM/NVMe para localizar blocos existentes.',
            details: 'A falta de RAM degrada drasticamente a velocidade de escrita e restauro (hydration).',
          },
        ],
      },
      usageExamples: [
        'Dimensionamento (sizing) de capacidade de repositório para 100 TB de VMs com taxa diária de alteração (Change Rate) de 3% e retenção de 30 dias.',
      ],
      codeExamples: [
        {
          title: 'Cálculo Técnico de Capacidade e Rácio de Retenção (Python Sizing)',
          language: 'python',
          explanation:
            'Script utilitário para estimar espaço bruto necessário considerando taxa de alteração diária, compressão, número de Fulls e reserva de segurança para Synthetic Full/imutabilidade.',
          code: `def estimate_backup_storage_tb(
    source_tb: float,
    daily_change_rate: float = 0.03,
    compression_ratio: float = 1.8,
    full_copies: int = 4,
    incremental_days: int = 28,
    safety_margin: float = 1.20,
) -> dict:
    effective_full = source_tb / compression_ratio
    daily_inc = (source_tb * daily_change_rate) / compression_ratio
    total_raw = (effective_full * full_copies) + (daily_inc * incremental_days)
    recommended = total_raw * safety_margin
    return {
        "effective_full_tb": round(effective_full, 2),
        "daily_incremental_tb": round(daily_inc, 2),
        "recommended_capacity_tb": round(recommended, 2),
    }

print(estimate_backup_storage_tb(source_tb=100, daily_change_rate=0.03))`,
        },
      ],
      advantages: [
        'Deduplicação global e tiering automático reduzem até 80% do consumo físico em cenários de múltiplas VMs semelhantes (ex.: VDI, clusters aplicacionais).',
      ],
      limitations: [
        'Appliances altamente deduplicados sofrem penalização severa de leitura (re-hydration penalty) durante Instant Recovery ou restauros massivos paralelos.',
      ],
      bestPractices: [
        'Nunca operar repositórios acima de 85% de ocupação; reservar margem para ficheiros temporários de Synthetic Full, merges e crescimento de Block Generation imutável.',
        'Monitorizar continuamente métricas de fragmentation e dedupe ratio.',
      ],
      enterpriseUseCases: [
        'Consolidação de backups de centenas de servidores Windows/Linux com o mesmo sistema operativo base num único pool SOBR.',
      ],
      relatedTechnologies: [
        { name: 'Dell PowerProtect Data Domain', relationship: 'Appliance clássico de deduplicação inline por segmentos variáveis.' },
        { name: 'ZFS / XFS', relationship: 'Sistemas de ficheiros empresariais usados como base para repositórios Linux.' },
      ],
      summary: [
        'Nunca sobrepor compressão/encriptação do job antes de um appliance de deduplicação.',
        'Reserve pelo menos 15–20% de margem livre nos repositórios para operações de síntese e imutabilidade.',
      ],
    },
    {
      id: 'mod13-cap08',
      number: '08',
      title: 'Operação de Backups em Ambientes Linux e Windows',
      subtitle: 'Agentes em servidores físicos e cloud, snapshots LVM/ZFS, permissões POSIX/ACL, Volume Shadow Copy e agendamento systemd/Task Scheduler.',
      definition: [
        'Quando não existe hipervisor subjacente (servidores físicos bare-metal, instâncias cloud IaaS sem acesso ao control plane ou clusters com volumes iSCSI montados diretamente dentro do SO convidado), a proteção depende de agentes instalados diretamente no Linux ou Windows.',
      ],
      theory: [
        'Em Linux, a consistência de ficheiros abertos em produção exige um snapshot ao nível do Logical Volume Manager (LVM) ou Device Mapper/Btrfs/ZFS. O agente reserva uma pequena área Copy-on-Write (snapshot volume) para congelar uma vista pontual do filesystem enquanto lê os blocos em segurança, removendo o snapshot LVM assim que termina.',
        'Em Windows, o agente utiliza o Driver de Filtro próprio e a API VSS para criar um Shadow Copy consistente dos volumes NTFS/ReFS e do System State (Registo, Boot Configuration Data, Active Directory, certificados).',
      ],
      technicalDetails: [
        {
          id: 'mod13-cap08-sub01',
          title: 'Requisitos Operacionais Linux (LVM, Kernel Modules e SELinux)',
          content: [
            'Um erro frequente ao operar backups baseados em LVM em Linux é preencher 100% do Volume Group (VG) sem deixar free extents para snapshots temporários, provocando falha imediata na criação do snapshot.',
            'Adicionalmente, atualizações automáticas do kernel Linux podem quebrar módulos proprietários de CBT (Changed Block Tracking) se os `kernel-headers` ou `dkms` não estiverem presentes.',
          ],
        },
        {
          id: 'mod13-cap08-sub02',
          title: 'Gestão de Agentes Windows e Exclusões Críticas',
          content: [
            'Deve excluir-se `pagefile.sys`, `hiberfil.sys` e pastas temporárias de cache (`\\Windows\\Temp`) para evitar tráfego inútil.',
            'Contas de serviço dedicadas precisam do privilégio Windows `SeBackupPrivilege` e `SeRestorePrivilege` para contornar ACLs restritivas de ficheiros sem comprometer a segregação de funções.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo de execução de um agente Linux usando LVM Snapshot e systemd timer vs. Windows Agent via VSS.',
        ],
        components: [
          {
            name: 'LVM Snapshot / Kernel CBT Module',
            role: 'Captura vista consistente e rastreia blocos modificados em kernels Linux.',
            details: 'Requer espaço não alocado no Volume Group (`vgs` Free PE).',
          },
          {
            name: 'VSS Requestor & Shadow Storage',
            role: 'Solicita snapshots pontuais de volumes NTFS/ReFS e aplicações Windows.',
            details: 'Configurável via `vssadmin resize shadowstorage` para evitar falta de espaço.',
          },
          {
            name: 'systemd Service / Windows Service',
            role: 'Mantém o agente resiliente, gere comunicação TLS com o servidor central e regista logs.',
            details: 'Logs consultáveis em `journalctl` e `Event Viewer > Application`.',
          },
        ],
      },
      usageExamples: [
        'Administração diária de um agente de backup em servidores Linux RHEL/Ubuntu e servidores Windows File Server.',
      ],
      codeExamples: [
        {
          title: 'Inspeção de Espaço Livre em LVM VG e Criação Manual Segura de Snapshot Linux',
          language: 'bash',
          explanation:
            'Verifica se há espaço livre no Volume Group para snapshots de backup e valida permissões/SELinux antes de arquivar.',
          code: `# 1. Verificar espaço livre (VFree) no Volume Group para suportar snapshots LVM
sudo vgs -o vg_name,vg_size,vg_free

# 2. Criar snapshot consistente temporário de 10 GiB antes de executar leitura
sudo lvcreate -L 10G -s -n lv_data_snap /dev/vg_app/lv_data
sudo mkdir -p /mnt/snap_ro
sudo mount -o ro,nouuid /dev/vg_app/lv_data_snap /mnt/snap_ro

# 3. Ler/arquivar preservando ACLs, atributos estendidos e contextos SELinux
tar --acls --xattrs --selinux -cpf - /mnt/snap_ro | zstd -T4 > /mnt/backup/app_data.tar.zst

# 4. Desmontar e remover snapshot obrigatoriamente para não encher CoW
sudo umount /mnt/snap_ro
sudo lvremove -f /dev/vg_app/lv_data_snap`,
        },
        {
          title: 'Auditoria Operacional de Serviços e Logs de Backup em Windows (PowerShell)',
          language: 'powershell',
          explanation:
            'Valida estado dos serviços de agente/VSS, espaço livre de Shadow Storage e últimos eventos de erro no Event Viewer.',
          code: `# Verificar estado de serviços críticos de proteção
Get-Service -Name "vss", "swprv", "VeeamEndpointBackupSvc" -ErrorAction SilentlyContinue |
  Format-Table Name, Status, StartType -AutoSize

# Consultar erros recentes de VSS ou Agente nas últimas 24 horas
$since = (Get-Date).AddHours(-24)
Get-WinEvent -FilterHashtable @{
    LogName = 'Application'
    Level = 2,3
    StartTime = $since
} | Where-Object { $_.ProviderName -match 'VSS|Backup|Veeam' } |
  Select-Object TimeCreated, ProviderName, Id, Message -First 15 | Format-List`,
        },
      ],
      advantages: [
        'Permite proteger servidores físicos, instâncias cloud com storage local/NVMe e volumes iSCSI guest-attached onde o hipervisor não tem visibilidade.',
      ],
      limitations: [
        'Aumenta o consumo de CPU, RAM e I/O dentro do próprio sistema operativo convidado durante a janela de backup.',
      ],
      bestPractices: [
        'Reservar sempre 10–15% de espaço não alocado nos Volume Groups Linux (`VG`) para snapshots LVM nunca falharem ou corromperem por overflow.',
        'Garantir sincronia entre atualizações de kernel Linux e módulos DKMS de CBT antes de reiniciar servidores em janela de manutenção.',
      ],
      enterpriseUseCases: [
        'Servidores físicos Oracle/SAP em bare-metal Linux e clusters Windows Failover Cluster com partilhas CSV/iSCSI.',
      ],
      relatedTechnologies: [
        { name: 'Restic / BorgBackup', relationship: 'Ferramentas open-source populares em Linux com deduplicação e cifra cliente.' },
      ],
      summary: [
        'Backups via agente em Linux dependem de espaço livre em VG para snapshots LVM e módulos DKMS compatíveis.',
        'Em Windows, o bom funcionamento exige Shadow Storage dimensionado, VSS Writers saudáveis e privilégios adequados.',
      ],
    },
    {
      id: 'mod13-cap09',
      number: '09',
      title: 'Testes de Recuperação e Validação Automatizada',
      subtitle: 'O "0" da regra 3-2-1-1-0: SureBackup, Virtual Labs isolados, testes de checksums e validação funcional de aplicações.',
      definition: [
        'Um backup não testado é apenas uma hipótese de recuperação. Os testes de recuperação automatizados verificam periodicamente se os ficheiros de backup estão íntegros a nível de bloco e comprovam funcionalmente que os sistemas operativos e serviços críticos arrancam, respondem na rede e aceitam consultas numa sandbox isolada.',
      ],
      theory: [
        'Verificações passivas apenas validam metadados ou somas de verificação (CRC32/SHA-256) dos ficheiros no repositório; não detetam corrupção pré-existente dentro do sistema de ficheiros convidado, falhas de arranque (BSOD/Kernel Panic) nem inconsistências de base de dados.',
        'Os testes ativos em laboratório isolado (Isolated Virtual Lab, como o SureBackup da Veeam ou Live Mount do Rubrik) arrancam as VMs diretamente do repositório de backup usando redes virtuais isoladas (Masquerade/Proxy Appliance sem colisão de IPs com produção), verificam Heartbeat, Ping e scripts aplicacionais (ex.: `SELECT 1` em SQL ou resposta LDAP no Active Directory), desligando o laboratório automaticamente após registar evidência auditável.',
      ],
      technicalDetails: [
        {
          id: 'mod13-cap09-sub01',
          title: 'Sequência de Validação Multi-Camada',
          content: [
            '1. Health Check (Storage Level): lê todos os blocos de dados do backup e compara com os hashes CRC armazenados para detetar bit-rot silencioso.',
            '2. Boot & OS Verification: valida arranque completo do kernel e resposta do agente de virtualização (VMware Tools Heartbeat).',
            '3. Application & Port Verification: testa portas TCP específicas (389/636 AD, 1433 SQL, 5432 PostgreSQL, 443 HTTPS) e executa queries reais de integridade.',
            '4. Malware Scan on Mount: antes de validar ou restaurar para produção, corre verificação antivírus/YARA sobre o backup montado em sandbox.',
          ],
        },
        {
          id: 'mod13-cap09-sub02',
          title: 'Ordem de Dependência em Application Groups',
          content: [
            'Não é possível validar uma aplicação web ou ERP numa sandbox isolada sem arrancar previamente as suas dependências: primeiro DNS e Active Directory, depois a Base de Dados, e por fim o servidor aplicacional.',
          ],
        },
      ],
      architecture: {
        description: [
          'Sandbox Virtual Lab isolada com Proxy Appliance fazendo NAT entre a rede de gestão e a rede clonada de produção.',
        ],
        components: [
          {
            name: 'Proxy Appliance (NAT / Routing)',
            role: 'Permite o servidor de backup sondar VMs isoladas sem conflito de IP com produção.',
            details: 'Mapeia sub-rede produtiva (ex.: `10.10.0.0/24`) para sub-rede mascarada (`172.30.0.0/24`).',
          },
          {
            name: 'Application Group',
            role: 'Define ordem de arranque e dependências (DC -> BD -> App).',
            details: 'Assegura que scripts de teste aplicacional passam com sucesso.',
          },
          {
            name: 'Verification Report & Audit Log',
            role: 'Gera relatório assinado com tempo de arranque (RTO observado) e estado dos testes.',
            details: 'Evidência obrigatória em auditorias ISO 27001, SOC 2 e DORA.',
          },
        ],
      },
      usageExamples: [
        'Agendamento semanal automático aos domingos para validar o Domain Controller, o servidor PostgreSQL e o portal interno sem intervenção manual.',
      ],
      codeExamples: [
        {
          title: 'Script de Validação Funcional de Base de Dados e Integridade em Sandbox',
          language: 'bash',
          explanation:
            'Script executado durante teste automatizado de recuperação para confirmar que a instância restaurada responde, não tem corrupção de índices e possui dados recentes.',
          code: `#!/usr/bin/env bash
set -euo pipefail

TARGET_DB_HOST="\${1:-172.30.10.25}"
DB_NAME="core_erp"

# 1. Verificar acessibilidade TCP e prontidão do motor PostgreSQL
pg_isready -h "$TARGET_DB_HOST" -p 5432 -t 15

# 2. Executar query de validação funcional e verificar frescura do último registo
LATEST_TX=$(psql -h "$TARGET_DB_HOST" -U monitor_ro -d "$DB_NAME" -tAc \\
  "SELECT COALESCE(MAX(created_at)::text, 'EMPTY') FROM public.ledger_entries;")

echo "Última transação recuperada na sandbox: $LATEST_TX"
if [[ "$LATEST_TX" == "EMPTY" ]]; then
  echo "ERRO: Tabela crítica vazia após restauro!" >&2
  exit 1
fi`,
        },
      ],
      advantages: [
        'Deteta silenciosamente ficheiros corrompidos, drivers partidos ou backups inconsistentes antes de ocorrer um desastre real e gera evidência auditável.',
      ],
      limitations: [
        'Exige recursos temporários de CPU/RAM num host ESXi/Hyper-V para executar as VMs da sandbox e gera leitura intensiva no repositório.',
      ],
      bestPractices: [
        'Automatizar testes semanais para sistemas Tier-1 (DC, BD, ERP) e testes mensais rotativos por amostragem para sistemas Tier-2/3.',
        'Integrar scan de malware/ransomware durante a montagem em sandbox para identificar pontos de restauro limpos.',
      ],
      enterpriseUseCases: [
        'Automação de validação contínua de recuperação exigida por auditores externos sem alocar equipas em madrugadas para restauros manuais.',
      ],
      relatedTechnologies: [
        { name: 'Veeam SureBackup', relationship: 'Orquestra Virtual Labs, Application Groups e testes automatizados diretamente do repositório.' },
        { name: 'Rubrik Live Mount', relationship: 'Monta volumes e VMs instantaneamente em modo isolado para verificação ou testes.' },
      ],
      summary: [
        'Checksums verificam integridade física dos ficheiros; testes em Virtual Lab comprovam que o serviço arranca e funciona.',
        'A ordem de arranque (DNS/AD -> BD -> App) e o isolamento de rede por NAT são essenciais para testes seguros.',
      ],
    },
    {
      id: 'mod13-cap10',
      number: '10',
      title: 'Infraestrutura SAN/Fibre Channel, Bibliotecas LTO WORM e Air-Gap Físico',
      subtitle: 'Zoning Fibre Channel (WWPN), ALUA multipath em Proxies SAN, fita magnética LTO-9/LTO-8 WORM, Tape Libraries e custódia off-site.',
      definition: [
        'A camada física de transporte em bloco (SAN Fibre Channel) sustenta leituras Direct SAN de altíssimo débito sem passar pela rede TCP/IP corporativa, enquanto as bibliotecas de fitas magnéticas LTO (Linear Tape-Open) com cartuchos WORM representam a linha final de defesa Air-Gap físico imune a qualquer ataque de rede.',
      ],
      theory: [
        'Numa rede Fibre Channel (FC), cada placa HBA e cada porta do storage possui um identificador mundial único de 64 bits (WWPN - World Wide Port Name). Para segurança e isolamento de tráfego, os switches FC (Brocade/Cisco MDS) implementam Zoning (Single-Initiator-Single-Target ou Smart Zoning): um Backup Proxy Direct SAN apenas enxerga as portas-alvo do storage onde reside a LUN e nunca interfere com servidores de produção.',
        'Já em bibliotecas LTO-8 (12 TB nativos / 30 TB comprimidos) e LTO-9 (18 TB nativos / 45 TB comprimidos), quando um cartucho é ejetado pelo braço robótico para uma slot offline ou transportado em cofre externo (Iron Mountain / banco), fica fisicamente desconectado de qualquer eletricidade ou rede — um verdadeiro Air-Gap físico intransponível remotamente.',
      ],
      technicalDetails: [
        {
          id: 'mod13-cap10-sub01',
          title: 'LTO WORM Cartridges e Shoe-Shining',
          content: [
            'Cartuchos LTO WORM (identificáveis pela cor distinta e memória CM interna) impedem fisicamente na cabeça de gravação do drive que blocos já escritos sejam sobrescritos ou apagados antes da destruição física.',
            'Para evitar "Shoe-Shining" (desgaste prematuro quando o servidor envia dados mais devagar do que a velocidade mínima da fita fazendo o drive parar e rebobinar constantemente), os dados devem passar primeiro por um repositório em disco rápido (Disk-to-Disk-to-Tape — D2D2T) para alimentar os drives LTO em streaming contínuo.',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura D2D2T: Storage Produção (FC Fabric A/B) -> Proxy Direct SAN -> Repositório XFS rápido -> Tape Server -> Tape Library LTO WORM.',
        ],
        components: [
          {
            name: 'Dual FC Fabric & Zoning',
            role: 'Dois switches físicos independentes (Fabric A e Fabric B) garantindo redundância de caminho sem loops.',
            details: 'Exige Masking read-only no storage array para LUNs apresentadas ao Proxy Veeam/Backup.',
          },
          {
            name: 'LTO-8 / LTO-9 Drives + LTFS / WORM',
            role: 'Gravação sequencial de altíssima densidade e durabilidade magnética de 15–30 anos.',
            details: 'Encriptação hardware AES-256 nativa no drive sem penalizar CPU do servidor.',
          },
        ],
      },
      usageExamples: [
        'Inspeção de HBA WWPNs, estado de links Fibre Channel e drives de fita em servidores Linux de Backup Proxy / Tape Server.',
      ],
      codeExamples: [
        {
          title: 'Diagnóstico Fibre Channel HBA e Tape Library em Linux (`systool` / `mtx`)',
          language: 'bash',
          explanation:
            'Verifica WWPNs, velocidade negociada (16/32 Gbps), erros de link ótico e inventário de slots numa biblioteca de fitas SCSI.',
          code: `# 1. Listar HBAs Fibre Channel, WWPN e velocidade do link
systool -c fc_host -v | grep -E "Class Device|port_name|port_state|speed"

# 2. Verificar contadores físicos de erro de fibra (invalid_tx_word, link_failure)
cat /sys/class/fc_host/host*/statistics/link_failure_count
cat /sys/class/fc_host/host*/statistics/invalid_crc_count

# 3. Inspecionar braço robótico (/dev/changer) e drives LTO disponíveis
lsscsi -g | grep -E "tape|mediumx"
mtx -f /dev/changer status | head -n 25`,
        },
      ],
      advantages: [
        'Zero consumo energético em prateleira, longevidade extrema (15–30 anos), custo por TB baixíssimo em escala e Air-Gap físico inexpugnável.',
      ],
      limitations: [
        'Acesso estritamente sequencial (latência alta de montagem/rewind para File-Level Recovery granular), devendo funcionar sempre atrás de um tier em disco rápido (D2D2T).',
      ],
      bestPractices: [
        'Apresentar LUNs de produção ao Backup Proxy Direct SAN estritamente em modo Read-Only ou com snapshots hardware quando suportado; em sistemas Windows, manter discos SAN offline (`automount disable` no `diskpart`) para o Windows não tentar escrever assinaturas NTFS nas LUNs VMFS.',
        'Ativar sempre encriptação nas fitas com chaves guardadas fora da biblioteca.',
      ],
      enterpriseUseCases: [
        'Setor público, investigação científica, arquivos audiovisuais e bancos mantendo cópias mensais/anuais imutáveis offline.',
      ],
      relatedTechnologies: [
        { name: 'Brocade FOS / Cisco NX-OS SAN', relationship: 'Sistemas operativos de switches Fibre Channel para gestão de Zoning.' },
      ],
      summary: [
        'Direct SAN sobre Fibre Channel exige Zoning correto e proteção contra escrita acidental do SO no Proxy.',
        'D2D2T com cartuchos LTO WORM combina restauros rápidos em disco com Air-Gap físico real contra ransomware.',
      ],
    },
  ],
};
