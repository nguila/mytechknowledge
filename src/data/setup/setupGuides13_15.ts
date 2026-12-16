import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuides13_15: Record<string, ModuleSetupGuide> = {
  'backup-protecao-dados': {
    title: 'Laboratório Prático de Backup Imutável, Deduplicação e XFS Reflink',
    summary:
      'Instalação de Restic e utilitários XFS/LVM em Linux, configuração de repositório deduplicado encriptado com retenção GFS e testes reais de verificação de integridade e restauro.',
    overviewExplanation:
      'Este laboratório mostra na prática como funcionam os motores modernos de proteção de dados: vai criar um repositório de backup deduplicado e encriptado com Restic, experimentar um disco XFS com `reflink=1` (Fast Clone usado em Linux Hardened Repositories da Veeam), aplicar políticas de retenção GFS e comprovar o restauro integral.',
    applications: ['Restic Backup Engine', 'XFS (`xfsprogs`)', 'LVM2 Snapshots'],
    environmentNotes:
      'Executa em qualquer servidor ou VM Linux. Os exemplos simples locais abaixo funcionam em qualquer pasta `/tmp` sem precisar de `sudo` nem discos virtuais.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Restic + xfsprogs + lvm2',
        title: 'Instalar Motor de Backup Deduplicado e Utilitários XFS/LVM',
        whatIsIt:
          'Instala o `restic` (um motor de backup open-source seguro por omissão com deduplicação por blocos e encriptação AES-256) juntamente com os pacotes `xfsprogs` (para criar e auditar sistemas de ficheiros XFS) e `lvm2`.',
        description:
          'Instalar o binário `restic` juntamente com ferramentas de sistemas de ficheiros Linux.',
        prerequisites: ['Sistema Ubuntu/Debian ou WSL2 com permissões `sudo`'],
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
        howToRun: [
          'Execute os comandos acima no terminal Linux/WSL2 (em macOS pode instalar o restic com `brew install restic`).',
          'Confirme o número da versão com `restic version`.',
        ],
        expectedOutput: `restic 0.17.3 compiled with go1.23.3 on linux/amd64`,
        verificationCriteria: [
          '`restic version` confirma instalação válida.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'XFS Reflink + Restic Repo',
        title: 'Criar Volume XFS com `reflink=1` e Inicializar Repositório Encriptado',
        whatIsIt:
          'Cria um ficheiro de disco virtual de 1 GB formatado em XFS com `reflink=1` (a funcionalidade que permite clonagem instantânea de blocos em backups sintéticos sem ocupar o dobro do espaço) e inicializa o catálogo criptográfico do repositório Restic.',
        description:
          'Criar um volume loopback XFS com `reflink=1` ativado e inicializar o repositório Restic encriptado.',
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
        howToRun: [
          'Execute o script acima num servidor/VM Linux com suporte a loopback mount.',
          'Confirme que a saída exibe `reflink=1` e o ID único do repositório Restic criado.',
        ],
        expectedOutput: `data     =                       bsize=4096   blocks=262144, imaxpct=25
         =                       sunit=0      swidth=0 blks
naming   =version 2              bsize=4096   ascii-ci=0, ftype=1
log      =internal log           bsize=4096   blocks=16384, version=2
realtime =none                   extsz=4096   blocks=0, rtextents=0
reflink=1
created restic repository 9a8b7c6d5e at /mnt/xfs-backup-lab/restic-repo`,
        verificationCriteria: [
          '`xfs_info` confirma `reflink=1` ativo no ponto de montagem.',
          '`restic init` gera o ID único do repositório encriptado.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Restic CLI',
        title: 'Executar Backup, Aplicar Retenção GFS, Verificar Checksums e Restaurar',
        whatIsIt:
          'Executa o ciclo completo da regra 3-2-1-1-0 na prática: faz dois backups incrementais consecutivos, aplica limpeza automática GFS (`--keep-daily 7`), verifica fisicamente 100% dos blocos gravados (`--read-data`, garantindo 0 erros) e restaura para uma pasta sandbox isolada.',
        description:
          'Criar ficheiros de teste, correr snapshots incrementais, aplicar GFS, verificar integridade física e restaurar em sandbox.',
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

# 3. Aplicar política GFS e validar integridade física de todos os packs
sudo -E restic forget --keep-daily 7 --keep-weekly 4 --prune
sudo -E restic check --read-data

# 4. Teste de restauro granular para diretório isolado
sudo -E restic restore latest --target /tmp/restore-sandbox
cat /tmp/restore-sandbox/tmp/prod-data/config.txt`,
          explanation:
            'Valida deduplicação incremental, limpeza GFS, auditoria criptográfica completa (`--read-data`) e restauro verificável.',
        },
        howToRun: [
          'Execute os comandos acima no terminal.',
          'Observe no segundo backup que os 10 MB de `db_sample.bin` não são reenviados (deduplicação).',
          'No final, pode desmontar e limpar com `sudo umount /mnt/xfs-backup-lab && rm -f /tmp/repo-disk.img`.',
        ],
        expectedOutput: `snapshot 4f21a90c saved
snapshot 8e77b12d saved (processed 2 files, added 324 B in 0:00)
read all data
no errors were found
registo_critico_v1
registo_critico_v2`,
        verificationCriteria: [
          '`restic check --read-data` reporta `no errors were found`.',
          'O ficheiro restaurado em `/tmp/restore-sandbox` contém `registo_critico_v2`.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'backup-local-restic-nosudo',
        title: 'Backup Incremental, Deduplicação e Restore 100% em `/tmp` (Sem `sudo`)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Permite testar o Restic em qualquer portátil em menos de 2 minutos usando apenas pastas temporárias sem permissões de administrador nem imagens XFS.',
        requirements: 'Apenas `restic` instalado (`sudo apt install restic` ou `brew install restic`).',
        code: {
          title: 'backup_simples_local.sh — Ciclo Restic Completo sem Root',
          language: 'bash',
          code: `export RESTIC_REPOSITORY="/tmp/meu-repo-restic"
export RESTIC_PASSWORD="SenhaLocalDeTeste123!"

rm -rf /tmp/meu-repo-restic /tmp/origem-dados /tmp/destino-restore
mkdir -p /tmp/origem-dados /tmp/destino-restore
echo "Documento financeiro importante" > /tmp/origem-dados/fatura.txt

restic init
restic backup /tmp/origem-dados
restic snapshots
restic restore latest --target /tmp/destino-restore
cat /tmp/destino-restore/tmp/origem-dados/fatura.txt`,
          explanation:
            'Mostra o ciclo mínimo essencial: inicializar cofre encriptado, criar snapshot, listar histórico e restaurar com êxito.',
        },
        howToRun: [
          'Copie e cole os comandos num terminal Linux ou macOS.',
          'Confirme que a última linha imprime o conteúdo original da fatura restaurada.',
        ],
        expectedOutput: `created restic repository a1b2c3d4e5 at /tmp/meu-repo-restic
snapshot 7c9d112a saved
ID        Time                 Host        Tags        Paths
-------------------------------------------------------------------------
7c9d112a  2026-12-15 10:30:11  laptop                  /tmp/origem-dados
Documento financeiro importante`,
      },
      {
        id: 'backup-local-sha256-verify',
        title: 'Validar Integridade Pós-Restauro com Checksums SHA-256 e Regra 3-2-1-1-0',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Antes de confiar num backup, precisa de provar que os ficheiros restaurados são idênticos bit-a-bit aos originais (o "0" de zero erros da regra 3-2-1-1-0). Este script cria um ficheiro, copia-o para um destino de backup, simula corrupção/integridade e valida por SHA-256.',
        requirements: 'Apenas Python 3 padrão (ou `sha256sum` no terminal).',
        code: {
          title: 'verificar_integridade_32110.py — Auditoria Criptográfica Local',
          language: 'python',
          code: `import hashlib

def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

ficheiro_original = b"Base de dados clientes - snapshot 2026-12-15"
copia_local_ok = b"Base de dados clientes - snapshot 2026-12-15"
copia_corrompida = b"Base de dados clientes - snapshot 2026-12-1X"

hash_orig = sha256_bytes(ficheiro_original)
print("Hash Original :", hash_orig)
print("Cópia Primária:", "PASS (0 erros)" if sha256_bytes(copia_local_ok) == hash_orig else "FAIL (Corrompido)")
print("Cópia Alterada:", "PASS (0 erros)" if sha256_bytes(copia_corrompida) == hash_orig else "FAIL (Corrompido)")`,
          explanation:
            'Ilustra porque a verificação por checksum deteta instantaneamente corrupção silenciosa (*bit rot*).',
        },
        howToRun: [
          'Guarde como `verificar_integridade_32110.py`.',
          'Execute `python3 verificar_integridade_32110.py`.',
        ],
        expectedOutput: `Hash Original : 8d7c6a... (64 caracteres hex)
Cópia Primária: PASS (0 erros)
Cópia Alterada: FAIL (Corrompido)`,
      },
    ],
  },

  'plataformas-backup-storage': {
    title: 'Kasten K10 (Kubernetes), Diagnóstico Performance (`fio`/`iperf3`) e Logs',
    summary:
      'Instalação de ferramentas de benchmark de repositórios (`fio`, `iperf3`) e pré-flight check do Kasten K10 via Helm num cluster Kubernetes, com validação de snapshots CSI e análise de logs.',
    overviewExplanation:
      'Este laboratório prepara-o para operar e diagnosticar plataformas reais de backup e storage: instala ferramentas de benchmark (`fio` para IOPS/throughput de disco e `iperf3` para largura de banda de rede), executa o verificador pré-voo oficial do Kasten K10 (`k10_primer.sh`) em Kubernetes e ensina a analisar gargalos e logs de falhas.',
    applications: ['Kasten K10 (Helm)', 'fio (I/O Benchmark)', 'iperf3 (Network)', 'Veeam/VMware Logs'],
    environmentNotes:
      'O pré-voo Kasten requer cluster Kubernetes ativo (ex.: `kind` do Módulo 10). Os exemplos simples locais abaixo correm em qualquer computador sem cluster nem ferramentas pesadas.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Kasten Helm Repo + fio + iperf3',
        title: 'Adicionar Repositório Kasten K10 e Instalar `fio` / `iperf3`',
        whatIsIt:
          'Adiciona o catálogo Helm oficial do Kasten K10 (plataforma líder de backup Kubernetes) e instala os dois utilitários essenciais de troubleshooting de storage e rede: `fio` (mede MB/s reais de leitura/escrita em repositórios) e `iperf3` (mede largura de banda entre proxy e repositório).',
        description:
          'Registar o repositório Helm oficial da Veeam/Kasten e instalar utilitários de diagnóstico de performance de disco e rede.',
        prerequisites: ['Helm v3 instalado', 'Sistema Ubuntu/Debian ou WSL2 com `sudo`'],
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
        howToRun: [
          'Execute os comandos no terminal.',
          'Confirme que `helm search repo kasten/k10` devolve o chart `kasten/k10` e a sua versão.',
        ],
        expectedOutput: `NAME      	CHART VERSION	APP VERSION	DESCRIPTION
kasten/k10	7.5.2        	7.5.2      	Kasten's K10 Data Management Platform`,
        verificationCriteria: [
          '`helm search repo kasten/k10` lista o chart oficial `kasten/k10`.',
          '`fio --version` e `iperf3 --version` executam corretamente.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Kasten K10 + Primer',
        title: 'Executar Ferramenta Primer e Validar Manifestos `kasten-io`',
        whatIsIt:
          'Antes de instalar o Kasten K10 num cluster Kubernetes, corre-se o `k10_primer.sh` para verificar se existem StorageClasses e VolumeSnapshotClasses CSI compatíveis, e gera-se um dry-run (`helm template`) para auditar os manifestos antes da instalação.',
        description:
          'Correr o script `k10_primer.sh` para validar CSI SnapshotClasses e StorageClasses do cluster.',
        prerequisites: ['Cluster Kubernetes acessível via `kubectl`'],
        code: {
          title: 'Validação Pré-Voo K10 Primer e Template Helm (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

kubectl create namespace kasten-io --dry-run=client -o yaml | kubectl apply -f -

# Executar verificação pré-voo oficial (StorageClass + CSI VolumeSnapshotClass)
curl -fsSL https://docs.kasten.io/tools/k10_primer.sh | bash

# Renderizar manifestos offline para revisão antes de instalar
helm template k10 kasten/k10 --namespace kasten-io \\
  --set auth.tokenAuth.enabled=true > /tmp/k10-rendered.yaml
wc -l /tmp/k10-rendered.yaml`,
          explanation:
            'Deteta incompatibilidades de CSI driver ou permissões RBAC antes da instalação definitiva.',
        },
        howToRun: [
          'Garanta que `kubectl get nodes` responde no terminal.',
          'Execute os comandos acima e verifique o relatório final do `k10_primer.sh`.',
        ],
        expectedOutput: `namespace/kasten-io created
Kubernetes Version Check:
  Valid kubernetes version (v1.32.0) - OK
StorageClass Check:
  Valid StorageClass found - OK
8420 /tmp/k10-rendered.yaml`,
        verificationCriteria: [
          'O `k10_primer.sh` confirma compatibilidade da StorageClass e estado da API Kubernetes.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'fio + CSI Snapshot',
        title: 'Medir Throughput de Repositório com `fio` e Auditar Snapshots CSI',
        whatIsIt:
          'Simula a escrita sequencial de um ficheiro de backup grande (blocos de 1 MB) com `fio` num ficheiro temporário seguro (removido logo a seguir) para descobrir a velocidade real do disco em MiB/s e verificar se existem VolumeSnapshots presos no cluster.',
        description:
          'Executar um teste controlado de escrita sequencial sem destruir dados existentes e listar snapshots Kubernetes.',
        code: {
          title: 'Benchmark `fio` para Repositório de Backup e Auditoria CSI (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Testar throughput de escrita sequencial (blocos 1MB, simulando gravação .vbk)
fio --name=backup-seq-write --directory=/tmp --size=128M --bs=1M \\
    --rw=write --ioengine=libaio --direct=1 --numjobs=1 --group_reporting

# Remover ficheiro temporário do benchmark
rm -f /tmp/backup-seq-write.*

# Auditar existência de VolumeSnapshots no cluster (se aplicável)
kubectl get volumesnapshots -A || true`,
          explanation:
            'Quantifica o débito real em MiB/s sustentado pelo disco do repositório evitando adivinhações em análises de bottleneck.',
        },
        howToRun: [
          'Execute os comandos acima no terminal.',
          'Procure na saída a linha `WRITE: bw=...MiB/s` para avaliar a velocidade real de gravação do seu armazenamento.',
        ],
        expectedOutput: `Run status group 0 (all jobs):
  WRITE: bw=482MiB/s (505MB/s), 482MiB/s-482MiB/s (505MB/s-505MB/s), io=128MiB (134MB), run=265-265msec
No resources found`,
        verificationCriteria: [
          'Relatório `fio` exibe `WRITE: bw=... MiB/s` e o ficheiro temporário em `/tmp` é apagado.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'platforms-local-log-triage',
        title: 'Analisador Local de Logs de Backup e Cálculo de Throughput/RTO (Python)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Simula a triagem diária de alertas de um operador de backup: lê linhas típicas de log de jobs (Veeam/Rubrik/Kasten), classifica erros críticos (VSS timeout, Snapshot preso, Falha de rede) e calcula a taxa média de transferência (MB/s) de um job concluído.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'triagem_logs_backup.py — Classificação de Alertas & Débito',
          language: 'python',
          code: `logs = [
    "2026-12-15 01:02:10 INFO  [Job:ERP-SQL] Processed 120000 MB in 400 s (Bottleneck: Target 65%)",
    "2026-12-15 01:15:44 ERROR [Job:CRM-VM02] Failed to create snapshot: Quiesce/VSS writer timeout",
    "2026-12-15 01:22:05 WARN  [Repo:NFS-01] Repository free space dropped below 12% threshold",
    "2026-12-15 01:30:12 ERROR [K10:ns-orders] VolumeSnapshotContent failed: CSI driver timeout",
]

print("=== TRIAGEM AUTOMÁTICA DE ALERTAS DE BACKUP ===")
for line in logs:
    if "ERROR" in line:
        acao = "Verificar VSS/VMware Tools no Guest" if "VSS" in line else "Inspecionar logs do pod CSI Snapshotter"
        print(f"[CRÍTICO] {line}\\n  -> Ação recomendada: {acao}")
    elif "WARN" in line:
        print(f"[AVISO]   {line}\\n  -> Ação recomendada: Executar forget/prune ou expandir repositório")
    elif "Processed" in line:
        mb = 120000
        seg = 400
        print(f"[MÉTRICA] Débito médio do Job ERP-SQL: {mb / seg:.1f} MB/s")`,
          explanation:
            'Exemplifica como automatizar a correlação entre mensagens de log de backup e ações concretas de resolução.',
        },
        howToRun: [
          'Guarde como `triagem_logs_backup.py`.',
          'Execute `python3 triagem_logs_backup.py`.',
        ],
        expectedOutput: `=== TRIAGEM AUTOMÁTICA DE ALERTAS DE BACKUP ===
[MÉTRICA] Débito médio do Job ERP-SQL: 300.0 MB/s
[CRÍTICO] 2026-12-15 01:15:44 ERROR [Job:CRM-VM02] Failed to create snapshot: Quiesce/VSS writer timeout
  -> Ação recomendada: Verificar VSS/VMware Tools no Guest
[AVISO]   2026-12-15 01:22:05 WARN  [Repo:NFS-01] Repository free space dropped below 12% threshold
  -> Ação recomendada: Executar forget/prune ou expandir repositório
[CRÍTICO] 2026-12-15 01:30:12 ERROR [K10:ns-orders] VolumeSnapshotContent failed: CSI driver timeout
  -> Ação recomendada: Inspecionar logs do pod CSI Snapshotter`,
      },
      {
        id: 'platforms-local-disk-dd',
        title: 'Medir Velocidade do Disco Local em 3 Segundos com `dd` (Sem `fio`)',
        difficulty: 'Iniciante',
        estimatedTime: '~1 min',
        whatIsIt:
          'Um teste universal rápido disponível em qualquer sistema Linux/macOS usando apenas `dd`: escreve um ficheiro temporário de 64 MB sincronizado em disco (`oflag=dsync` em Linux) para medir a velocidade real sem enganar pela cache RAM e apaga-o logo de seguida.',
        requirements: 'Qualquer terminal Linux ou macOS.',
        code: {
          title: 'benchmark_disco_rapido.sh — Teste Seguro com Limpeza Imediata',
          language: 'bash',
          code: `dd if=/dev/zero of=/tmp/teste_velocidade.bin bs=1M count=64 conv=fdatasync 2>&1
rm -f /tmp/teste_velocidade.bin`,
          explanation:
            'Usa `conv=fdatasync` para forçar gravação física real no disco antes de reportar MB/s.',
        },
        howToRun: [
          'Execute as duas linhas acima num terminal Linux (em macOS troque `bs=1M` por `bs=1m` e remova `conv=fdatasync`).',
        ],
        expectedOutput: `64+0 records in
64+0 records out
67108864 bytes (67 MB, 64 MiB) copied, 0.142 s, 472 MB/s`,
      },
    ],
  },

  'continuidade-negocio-dr': {
    title: 'Automação de DR com Ansible, `etcdctl` e Verificação Pós-Failover',
    summary:
      'Instalação de Ansible e `etcdctl`, criação de Runbook-as-Code idempotente para testes paralelos de DR e verificação de snapshots do control plane e endpoints de serviço.',
    overviewExplanation:
      'Este laboratório transforma planos manuais de Disaster Recovery em código testável (*Runbook-as-Code*): instala o motor de automação Ansible e o cliente `etcdctl`, cria um playbook idempotente que valida espaço em disco e resolução DNS de serviços críticos e corre simulações em modo `--check` antes de qualquer failover real.',
    applications: ['Ansible Core', 'etcdctl CLI', 'curl / systemd checks'],
    environmentNotes:
      'Corre em qualquer controlador Linux/WSL2 com Python 3.10+. Os exemplos simples locais correm apenas com Python 3 ou Bash padrão.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Ansible + etcd-client',
        title: 'Instalar Ansible Core e Cliente `etcdctl`',
        whatIsIt:
          'Instala o `ansible` (para executar procedimentos de recuperação de forma automática e repetível em dezenas de servidores em paralelo) e o `etcd-client` (usado para tirar e validar snapshots da base de estado do Control Plane Kubernetes).',
        description:
          'Instalar `ansible` e `etcd-client` para automação de runbooks DR e gestão de snapshots do `etcd`.',
        prerequisites: ['Sistema Ubuntu/Debian ou WSL2 com `sudo`'],
        code: {
          title: 'Instalação Ansible e etcdctl (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

sudo apt-get update
sudo apt-get install -y ansible etcd-client

ansible --version | head -n 2
etcdctl version`,
          explanation:
            'Disponibiliza o motor de automação sem agentes e a CLI oficial para backup/verificação do `etcd`.',
        },
        howToRun: [
          'Execute os comandos no terminal Linux/WSL2 (em macOS: `brew install ansible etcd`).',
          'Verifique as versões retornadas por `ansible --version` e `etcdctl version`.',
        ],
        expectedOutput: `ansible [core 2.16.3]
etcdctl version: 3.4.30
API version: 3.4`,
        verificationCriteria: [
          '`ansible --version` e `etcdctl version` exibem versões funcionais.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Ansible Runbook-as-Code',
        title: 'Estruturar Playbook Idempotente de Prontidão DR',
        whatIsIt:
          'Cria um playbook YAML local que atua como lista de verificação automatizada antes de um simulacro de DR: confirma automaticamente que há pelo menos 10% de disco livre e que o DNS resolve o serviço alvo sem alterar nada na máquina.',
        description:
          'Criar playbook declarativo local seguro para validar pré-condições de DR (espaço em disco e DNS).',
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
        howToRun: [
          'Guarde o YAML acima num ficheiro chamado `dr-readiness-playbook.yml`.',
          'Valide a sintaxe sem executar com `ansible-playbook --syntax-check dr-readiness-playbook.yml`.',
        ],
        expectedOutput: `playbook: dr-readiness-playbook.yml`,
        verificationCriteria: [
          '`ansible-playbook --syntax-check dr-readiness-playbook.yml` termina sem erros.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Ansible + DR Verification',
        title: 'Executar Dry-Run e Auditoria Completa do Runbook DR',
        whatIsIt:
          'Executa primeiro uma simulação (`--check --diff`) e depois a auditoria real em `localhost`, confirmando no resumo `PLAY RECAP` que todas as verificações passaram (`failed=0`, `unreachable=0`).',
        description:
          'Correr o playbook em modo simulação e execução real de auditoria confirmando zero falhas.',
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
        howToRun: [
          'Na pasta onde gravou `dr-readiness-playbook.yml`, execute os três comandos acima.',
          'Verifique a linha final `PLAY RECAP` procurando `failed=0`.',
        ],
        expectedOutput: `PLAY [Auditoria Automatizada de Prontidão DR] **********************************
TASK [Gathering Facts] *********************************************************
ok: [localhost]
TASK [Verificar espaço livre mínimo (10% em /)] ********************************
ok: [localhost] => (item={'mount': '/', ...})
TASK [Validar resolução DNS de serviço crítico] ********************************
ok: [localhost]

PLAY RECAP *********************************************************************
localhost                  : ok=3    changed=0    unreachable=0    failed=0`,
        verificationCriteria: [
          'Resumo `PLAY RECAP` exibe `unreachable=0 failed=0` em todos os nós.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'dr-local-rpo-rto-audit',
        title: 'Auditoria Local de Conformidade RPO / RTO por Tier de Serviço (Python)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Um script simples para equipas de Continuidade de Negócio: compara o RPO e RTO reais medidos no último teste de recuperação de cada aplicação contra o SLA exigido por contrato (Tier 0 a Tier 2) e sinaliza incumprimentos.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'auditoria_sla_dr.py — Validador de RPO e RTO vs Tier',
          language: 'python',
          code: `servicos = [
    {"nome": "Gateway Pagamentos", "tier": "Tier-0", "sla_rpo_min": 5,   "sla_rto_min": 15,  "real_rpo": 3,   "real_rto": 12},
    {"nome": "Portal ERP Interno", "tier": "Tier-1", "sla_rpo_min": 60,  "sla_rto_min": 120, "real_rpo": 45,  "real_rto": 155},
    {"nome": "Arquivo Histórico",  "tier": "Tier-2", "sla_rpo_min": 1440,"sla_rto_min": 480, "real_rpo": 720, "real_rto": 310},
]

for s in servicos:
    ok_rpo = s["real_rpo"] <= s["sla_rpo_min"]
    ok_rto = s["real_rto"] <= s["sla_rto_min"]
    estado = "CONFORME" if (ok_rpo and ok_rto) else "VIOLAÇÃO SLA"
    print(f"[{estado:12s}] {s['nome']} ({s['tier']}) | RPO: {s['real_rpo']}/{s['sla_rpo_min']}m | RTO: {s['real_rto']}/{s['sla_rto_min']}m")`,
          explanation:
            'Permite auditar rapidamente após um simulacro DR quais sistemas cumpriram ou falharam os tempos contratados.',
        },
        howToRun: [
          'Guarde como `auditoria_sla_dr.py`.',
          'Execute `python3 auditoria_sla_dr.py`.',
        ],
        expectedOutput: `[CONFORME    ] Gateway Pagamentos (Tier-0) | RPO: 3/5m | RTO: 12/15m
[VIOLAÇÃO SLA] Portal ERP Interno (Tier-1) | RPO: 45/60m | RTO: 155/120m
[CONFORME    ] Arquivo Histórico (Tier-2) | RPO: 720/1440m | RTO: 310/480m`,
      },
      {
        id: 'dr-local-smoke-test',
        title: 'Smoke Test Automático Pós-Failover em Bash Local',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Depois de recuperar um serviço num site secundário, este script testa automaticamente se o DNS resolve, se o serviço responde na porta TCP local e se um endpoint HTTP retorna código 200 — evitando declarar o failover concluído apenas por "parecer que ligou".',
        requirements: 'Python 3 + `curl` em terminal Linux/macOS/WSL2.',
        code: {
          title: 'smoke_failover.sh — Validação Funcional Pós-Recuperação',
          language: 'bash',
          code: `# 1. Subir mini-serviço simulado em segundo plano na porta 8099
python3 -m http.server 8099 --bind 127.0.0.1 >/dev/null 2>&1 &
SRV_PID=$!
sleep 1

# 2. Executar verificações pós-failover
getent hosts localhost >/dev/null && echo "[OK] DNS localhost resolvido"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8099/)
if [ "$HTTP_CODE" = "200" ]; then
  echo "[OK] Endpoint HTTP respondeu 200 (Serviço operacional)"
else
  echo "[FALHA] Endpoint respondeu $HTTP_CODE"
fi

# 3. Parar servidor de teste
kill $SRV_PID`,
          explanation:
            'Exemplifica validação automática *black-box* pós-restauro integrável em playbooks Ansible ou pipelines.',
        },
        howToRun: [
          'Guarde como `smoke_failover.sh` e corra `bash smoke_failover.sh`.',
        ],
        expectedOutput: `[OK] DNS localhost resolvido
[OK] Endpoint HTTP respondeu 200 (Serviço operacional)`,
      },
    ],
  },
};
