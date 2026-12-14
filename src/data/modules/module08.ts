import { ModuleData } from '../../types/knowledge';

export const module08: ModuleData = {
  id: 'linux-infraestrutura',
  number: '08',
  slug: 'linux-e-infraestrutura',
  title: 'Linux, Infraestrutura e Administração de Sistemas',
  shortTitle: 'Linux e Infraestrutura',
  domain: 'infraestrutura-cloud',
  domainLabel: 'Infraestrutura & Cloud',
  iconName: 'Terminal',
  description:
    'Administração Linux: FHS, systemd e journald, gestão de processos e sinais, sistemas de ficheiros/LVM, redes TCP/IP e ss, logs e troubleshooting, Shell scripting, monitorização, permissões e cron/timers.',
  objectives: [
    'Administrar sistemas Linux modernos compreendendo FHS, gestão de serviços via systemd e controlo de processos.',
    'Gerir sistemas de ficheiros (ext4/XFS, inodes, LVM), permissões POSIX/ACLs e automação via cron/systemd timers.',
    'Diagnosticar falhas de rede, I/O, CPU e memória com `ss`, `ip`, `journalctl`, `strace`, `lsof`, `iostat` e `vmstat`.',
    'Escrever scripts Bash defensivos e idempotentes usando `set -euo pipefail`, pipelines e códigos de saída.',
  ],
  chapters: [
    {
      id: 'mod08-cap01',
      number: '01',
      title: 'Administração Básica de Sistemas Linux',
      subtitle: 'Kernel Space vs. User Space, FHS (Filesystem Hierarchy Standard), gestores de pacotes e utilizadores.',
      definition: [
        'A administração de sistemas Linux abrange a configuração, operação segura e manutenção do sistema operativo desde a camada do kernel (escalonamento de CPU, gestão de memória, drivers, syscalls) até ao espaço de utilizador (daemons, shells, bibliotecas e aplicações).',
      ],
      theory: [
        'A estrutura de diretórios segue o padrão FHS (Filesystem Hierarchy Standard): `/bin` e `/usr/bin` (binários executáveis), `/etc` (ficheiros de configuração do sistema), `/var` (dados variáveis como logs em `/var/log` e bases de dados em `/var/lib`), `/proc` e `/sys` (pseudo-sistemas de ficheiros virtuais que expõem estado em tempo real do kernel e hardware) e `/tmp` (ficheiros temporários).',
      ],
      technicalDetails: [
        {
          id: 'mod08-cap01-sub01',
          title: 'System Calls, PAM e Gestão de Pacotes',
          content: [
            'Aplicações em User Space nunca acedem diretamente ao hardware; invocam System Calls (`open`, `read`, `fork`, `socket`) para o Kernel executar em modo privilegiado. A gestão de software é assegurada por gestores transacionais de pacotes (`apt`/`dpkg` em Debian/Ubuntu; `dnf`/`rpm` em RHEL/Rocky/AlmaLinux) que resolvem grafos de dependências e assinaturas criptográficas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Separação de privilégios em anéis: User Space (Shell, serviços aplicacionais) comunicando via interface POSIX/syscalls com o Linux Kernel (VFS, Network Stack, Scheduler, Memory Manager).',
        ],
        components: [
          {
            name: '`/etc` e `/var`',
            role: 'Separação clara entre configuração estática declarativa (`/etc`) e estado/logs mutáveis (`/var`).',
            details: 'Facilita backups seletivos e montagem segura em partições separadas.',
          },
          {
            name: '`/proc` e `/sys`',
            role: 'Interfaces virtuais do kernel para inspeção e tuning (`sysctl`).',
            details: 'Ex.: `/proc/meminfo`, `/proc/cpuinfo`, `/proc/sys/net/`.',
          },
        ],
      },
      usageExamples: [
        'Inspeção rápida de versão de kernel, memória disponível, parâmetros `sysctl` e atualização segura de pacotes de segurança.',
      ],
      codeExamples: [
        {
          title: 'Comandos Base de Inspeção de Sistema e Tuning de Kernel (Bash)',
          language: 'bash',
          explanation:
            'Inspeciona versão do sistema, memória real (incluindo cache) e aplica parâmetros de rede persistentes via `sysctl`.',
          code: `# Informação de distribuição e kernel
uname -a
cat /etc/os-release

# Memória real disponível (atenção: 'available' inclui buff/cache recuperável)
free -h

# Inspecionar e persistir tuning de rede (ex.: aumentar fila de conexões TCP)
sysctl net.core.somaxconn
cat <<'EOF' | sudo tee /etc/sysctl.d/99-network-tuning.conf
net.core.somaxconn = 4096
vm.swappiness = 10
EOF
sudo sysctl --system`,
        },
      ],
      advantages: [
        'Transparência total do sistema operativo através de ficheiros de texto simples e interfaces `/proc`.',
      ],
      limitations: [
        'Diferenças entre famílias de distribuições (Debian vs. RHEL) exigem atenção em nomes de pacotes e localizações de configuração de rede.',
      ],
      bestPractices: [
        'Nunca correr aplicações comuns como `root`; usar contas de serviço dedicadas e `sudo` auditado.',
        'Separar `/var` e `/var/log` em partições/volumes dedicados para impedir que logs cheios bloqueiem o arranque do sistema.',
      ],
      enterpriseUseCases: [
        'Hardening de imagens base Linux (CIS Benchmarks) para servidores bare-metal, VMs e nós Kubernetes.',
      ],
      relatedTechnologies: [
        { name: 'CIS Benchmarks / SELinux / AppArmor', relationship: 'Camadas de controlo obrigatório de acesso e endurecimento do sistema.' },
      ],
      summary: [
        'FHS padroniza diretórios críticos (`/etc` configuração, `/var` estado/logs, `/proc` estado do kernel).',
        'Administração segura exige menor privilégio, contas dedicadas e parametrização reprodutível.',
      ],
    },
    {
      id: 'mod08-cap02',
      number: '02',
      title: 'Gestão de Serviços com systemd',
      subtitle: 'PID 1, Unit files (`.service`, `.timer`, `.target`), dependências, cgroups e `journald`.',
      definition: [
        'O `systemd` é o sistema padrão de inicialização (`PID 1`) e gestor de serviços na maioria das distribuições Linux modernas. Gere o arranque paralelo de serviços, dependências entre unidades, isolamento por `cgroups`, reinício automático após falhas e recolha estruturada de logs através do `systemd-journald`.',
      ],
      theory: [
        'Cada recurso gerido pelo systemd é representado por uma Unit (`.service`, `.socket`, `.timer`, `.target`, `.mount`). Os ficheiros criados pelo administrador ou pacotes residem em `/etc/systemd/system/` (prioridade máxima) e `/usr/lib/systemd/system/` (padrões de pacotes).',
        'Sempre que um ficheiro de Unit é alterado, é obrigatório executar `systemctl daemon-reload` para que o systemd releia as definições antes de reiniciar o serviço.',
      ],
      technicalDetails: [
        {
          id: 'mod08-cap02-sub01',
          title: 'Secções `[Unit]`, `[Service]` e `[Install]` e Hardening',
          content: [
            '`[Unit]` define descrição e ordem (`After=network-online.target`, `Wants=`). `[Service]` define comando (`ExecStart`), utilizador (`User=`), política de restart (`Restart=on-failure`, `RestartSec=5s`) e limites de recursos (`MemoryMax=2G`, `LimitNOFILE=65536`). `[Install]` define o alvo de ativação (`WantedBy=multi-user.target`).',
          ],
        },
      ],
      architecture: {
        description: [
          'Árvore de processos gerida pelo systemd (`PID 1`) onde cada serviço corre no seu próprio cgroup dedicado e envia stdout/stderr diretamente para o `journald`.',
        ],
        diagramId: 'linux-systemd-processes',
        components: [
          {
            name: 'systemd Manager (`PID 1`)',
            role: 'Arranque paralelo baseado em dependências e supervisão contínua de daemons.',
            details: 'Monitoriza todos os processos filhos de cada serviço sem depender de ficheiros PID frágeis.',
          },
          {
            name: 'systemd-journald',
            role: 'Captura indexada e binária de logs de kernel, stdout/stderr de serviços e syslog.',
            details: 'Consultável via `journalctl` por unidade, intervalo temporal e prioridade.',
          },
        ],
      },
      usageExamples: [
        'Configurar um serviço aplicacional Python/Java/Go como daemon gerido com limites de memória, utilizador não-privilegiado e reinício automático.',
      ],
      codeExamples: [
        {
          title: 'Unit File Completo de Serviço com Hardening e Controlo de Recursos (systemd)',
          language: 'ini',
          explanation:
            'Define um serviço de produção em `/etc/systemd/system/data-ingestor.service` com isolamento de sistema de ficheiros, limite de descritores e política de restart.',
          code: `[Unit]
Description=Real-Time Data Ingestor Service
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=ingestor
Group=ingestor
WorkingDirectory=/opt/ingestor
EnvironmentFile=/etc/ingestor/env.conf
ExecStart=/opt/ingestor/bin/ingestor --config /etc/ingestor/config.yaml
Restart=on-failure
RestartSec=5s
LimitNOFILE=65536
MemoryMax=4G
# Hardening básico
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/var/lib/ingestor

[Install]
WantedBy=multi-user.target`,
        },
      ],
      advantages: [
        'Supervisão fiável via cgroups, arranque rápido paralelo e integração direta com logs (`journalctl -u`).',
      ],
      limitations: [
        'Não é nativo dentro de contentores Docker minimalistas (que correm um único processo em foreground como PID 1).',
      ],
      bestPractices: [
        'Usar `systemctl edit nome.service` (drop-in overrides) em vez de editar diretamente ficheiros originais em `/usr/lib/systemd/system/`.',
        'Definir `Restart=on-failure` e configurar `LimitNOFILE` adequado para serviços de rede/bases de dados/brokers.',
      ],
      enterpriseUseCases: [
        'Gestão de daemons de infraestrutura (PostgreSQL, Kafka, Nginx, agentes Prometheus Node Exporter) em servidores Linux.',
      ],
      relatedTechnologies: [
        { name: 'cgroups v2', relationship: 'Mecanismo do kernel usado pelo systemd para limitar CPU, memória e I/O por serviço.' },
      ],
      summary: [
        'systemd supervisiona serviços em cgroups isolados com reinício automático e limites declarativos.',
        'Usar `systemctl daemon-reload` após editar units e `journalctl -u <serviço>` para consultar logs.',
      ],
    },
    {
      id: 'mod08-cap03',
      number: '03',
      title: 'Gestão de Processos',
      subtitle: 'Ciclo de vida de processos, estados (`R`, `S`, `D`, `Z`), sinais (`SIGTERM` vs `SIGKILL`) e prioridades.',
      definition: [
        'Um processo é uma instância em execução de um programa com espaço de memória virtual isolado, descritores de ficheiros e um identificador único (PID). Gerir processos envolve inspecionar o seu estado de CPU/memória, ajustar prioridades de escalonamento e enviar sinais de controlo de ciclo de vida.',
      ],
      theory: [
        'Um processo Linux encontra-se tipicamente num dos seguintes estados: `R` (Running/Runnable na fila de CPU), `S` (Interruptible Sleep aguardando evento/I/O), `D` (Uninterruptible Sleep — habitualmente bloqueado em I/O de disco ou NFS; não responde nem a `SIGKILL` até o kernel concluir a operação de I/O!), `T` (Stopped) ou `Z` (Zombie — processo já terminou, mas o processo pai ainda não leu o seu código de saída via `wait()`).',
        'Para terminar um processo com segurança, envia-se primeiro `SIGTERM` (sinal 15), permitindo ao programa fechar ligações, fazer flush de buffers e apagar locks graciosamente. Apenas se ignorar ou bloquear se recorre a `SIGKILL` (sinal 9), que é intercetado diretamente pelo kernel e termina o processo imediatamente sem limpeza.',
      ],
      technicalDetails: [
        {
          id: 'mod08-cap03-sub01',
          title: 'Processos Zombie e Prioridade (`nice` / `renice`)',
          content: [
            'Um processo Zombie (`Z`) não consome CPU nem memória RAM (ocupa apenas uma entrada na tabela de processos); não pode ser morto com `kill -9` porque já está morto — para o limpar deve-se corrigir ou reiniciar o seu processo pai (`PPID`).',
            'A prioridade de escalonamento pode ser ajustada com `nice` (de `-20` máxima prioridade a `+19` menor prioridade) para garantir que scripts de backup pesados não prejudicam a base de dados principal.',
          ],
        },
      ],
      architecture: {
        description: [
          'Relação hierárquica Pai-Filho (`PPID -> PID`), entrega de sinais assíncronos e impacto na fila de execução do escalonador CFS/EEVDF.',
        ],
        components: [
          {
            name: 'Sinais POSIX (`SIGTERM`, `SIGHUP`, `SIGKILL`)',
            role: 'Comunicação assíncrona de controlo do administrador/kernel para processos.',
            details: '`SIGHUP` (1) é frequentemente usado para recarregar configurações sem reiniciar o serviço.',
          },
        ],
      },
      usageExamples: [
        'Identificar processos consumidores de memória/CPU ou processos bloqueados em estado `D` durante lentidão de armazenamento.',
      ],
      codeExamples: [
        {
          title: 'Inspeção Avançada de Processos e Envio Seguro de Sinais (Bash)',
          language: 'bash',
          explanation:
            'Lista os processos com maior consumo de memória e CPU, identifica estados `D`/`Z` e demonstra terminação graciosa antes de forçada.',
          code: `# Top 10 processos por consumo de memória residente (RSS) e CPU
ps aux --sort=-%mem | head -n 11

# Localizar processos em estado Uninterruptible Sleep (D) ou Zombie (Z)
ps -eo pid,ppid,stat,comm | awk '$3 ~ /^[DZ]/'

# Terminação graciosa (SIGTERM = 15) seguida de verificação antes de SIGKILL (9)
kill -15 4821
sleep 5
ps -p 4821 > /dev/null && kill -9 4821

# Executar tarefa pesada de backup com baixa prioridade de CPU e I/O
nice -n 19 ionice -c 3 tar -czf /backup/logs.tar.gz /var/log/app/`,
        },
      ],
      advantages: [
        'Controlo cirúrgico de carga sem interromper outros serviços na mesma máquina.',
      ],
      limitations: [
        '`SIGKILL` abrupto em bases de dados ou brokers pode exigir recovery demorado de logs transacionais no próximo arranque.',
      ],
      bestPractices: [
        'Enviar sempre `SIGTERM` (15) primeiro e aguardar drenagem antes de considerar `SIGKILL` (9).',
        'Usar `nice` + `ionice` em tarefas administrativas em lote executadas em servidores produtivos.',
      ],
      enterpriseUseCases: [
        'Troubleshooting de saturação de CPU ou exaustão de tabela de processos em servidores de aplicação.',
      ],
      relatedTechnologies: [
        { name: 'htop / atop / btop', relationship: 'Ferramentas interativas para inspeção em tempo real de árvores de processos e threads.' },
      ],
      summary: [
        '`SIGTERM` pede encerramento gracioso; `SIGKILL` mata imediatamente no kernel.',
        'Estado `D` indica bloqueio de I/O no kernel; estado `Z` indica processo terminado à espera de `wait()` do pai.',
      ],
    },
    {
      id: 'mod08-cap04',
      number: '04',
      title: 'Sistemas de Ficheiros',
      subtitle: 'ext4 vs. XFS, Inodes, Pontos de Montagem (`/etc/fstab`), LVM e `df` vs. `du`.',
      definition: [
        'Um sistema de ficheiros organiza logicamente como os blocos físicos de armazenamento são indexados, alocados, acedidos e protegidos contra corrupção (via journaling). No Linux corporativo predominam os sistemas com journaling `ext4` e `XFS`.',
      ],
      theory: [
        'Todo ficheiro no Linux é descrito por um Inode (Index Node), que guarda metadados (permissões, proprietário, timestamps, tamanho e ponteiros para os blocos de dados), mas NÃO guarda o nome do ficheiro — os nomes vivem nas entradas de diretório apontando para números de inode. Por isso, é possível um disco falhar com "No space left on device" mesmo tendo 40% de espaço livre em GB se os Inodes se tiverem esgotado (`df -i` a 100%) por milhões de ficheiros minúsculos.',
        'Outra armadilha clássica ocorre quando se apaga um ficheiro grande que ainda está aberto por um processo em execução: o nome desaparece do diretório (`du` deixa de o contar), mas os blocos só são libertados (`df` só liberta espaço) quando o processo fecha o descritor de ficheiro ou é reiniciado.',
      ],
      technicalDetails: [
        {
          id: 'mod08-cap04-sub01',
          title: 'LVM (Logical Volume Manager) e Montagens Seguras',
          content: [
            'O LVM introduz abstração flexível entre discos físicos (Physical Volumes — PV), agrupamentos (Volume Groups — VG) e partições lógicas (Logical Volumes — LV), permitindo expandir volumes a quente sem desmontar sistemas de ficheiros (`lvextend -r`).',
            'Em `/etc/fstab`, usar sempre `UUID=` em vez de `/dev/sdb1` (que pode mudar entre reboots) e a opção `nofail` para discos secundários não impedirem o arranque em caso de falha.',
          ],
        },
      ],
      architecture: {
        description: [
          'Pilha de armazenamento Linux: Disco/NVMe (`/dev/nvme0n1`) -> LVM PV -> VG -> LV -> Filesystem (`ext4`/`xfs`) -> Ponto de Montagem VFS.',
        ],
        components: [
          {
            name: 'ext4 / XFS',
            role: 'Sistemas de ficheiros com journaling; XFS destaca-se em ficheiros enormes e I/O paralelo; ext4 é versátil e permite encolher partições offline.',
            details: 'XFS não permite reduzir (shrink) o tamanho depois de criado, apenas expandir.',
          },
          {
            name: 'LVM (PV -> VG -> LV)',
            role: 'Redimensionamento elástico e snapshots de volumes em servidores Linux.',
            details: 'Simplifica gestão de capacidade em VMs e servidores físicos.',
          },
        ],
      },
      usageExamples: [
        'Diagnosticar discrepância entre `df -h` (100% cheio) e `du -sh` (apenas 50% usado) identificando ficheiros apagados ainda abertos via `lsof +L1`.',
      ],
      codeExamples: [
        {
          title: 'Diagnóstico de Espaço/Inodes e Extensão de Volume LVM a Quente (Bash)',
          language: 'bash',
          explanation:
            'Verifica espaço em blocos e inodes, localiza ficheiros eliminados mas ainda abertos por processos e demonstra extensão online de volume lógico.',
          code: `# Verificar espaço em disco (blocos) e esgotamento de inodes
df -hT
df -ih

# Encontrar ficheiros apagados ainda retidos em disco por processos abertos
sudo lsof +L1

# Estender um volume lógico LVM adicionando 20 GB e redimensionando o filesystem a quente
sudo lvextend -r -L +20G /dev/vg_data/lv_postgres`,
        },
      ],
      advantages: [
        'LVM + XFS/ext4 permitem expansão de armazenamento sem downtime em servidores críticos.',
      ],
      limitations: [
        'XFS não suporta redução de tamanho; exige planeamento inicial conservador dos tamanhos mínimos.',
      ],
      bestPractices: [
        'Monitorizar tanto utilização de espaço (`df -h`) quanto utilização de inodes (`df -i`).',
        'Referenciar partições em `/etc/fstab` sempre por `UUID` obtido via `blkid`.',
      ],
      enterpriseUseCases: [
        'Servidores de bases de dados e ficheiros com crescimento contínuo exigindo expansão online sem paragem.',
      ],
      relatedTechnologies: [
        { name: 'LVM / Stratis / ZFS', relationship: 'Gestores avançados de volumes e snapshots.' },
      ],
      summary: [
        'Um disco pode esgotar por falta de blocos (`df -h`) ou por falta de Inodes (`df -i`).',
        'Ficheiros apagados continuam a ocupar espaço até todos os processos fecharem os respetivos descritores (`lsof +L1`).',
      ],
    },
    {
      id: 'mod08-cap05',
      number: '05',
      title: 'Redes e Conectividade',
      subtitle: 'Pilha TCP/IP, `ip`, `ss`, resolução DNS (`dig`), `iptables`/`nftables` e troubleshooting de sockets.',
      definition: [
        'A administração de redes Linux assegura a configuração correta de interfaces, endereçamento IP, tabelas de encaminhamento, resolução DNS, firewalls locais e diagnóstico preciso de falhas de conectividade ou exaustão de sockets.',
      ],
      theory: [
        'As ferramentas modernas do pacote `iproute2` (`ip addr`, `ip route`, `ss`) substituíram as antigas ferramentas obsoletas (`ifconfig`, `route`, `netstat`). O comando `ss` consulta diretamente os sockets no kernel via netlink em milissegundos mesmo com dezenas de milhares de ligações ativas.',
        'Ao diagnosticar falhas de conectividade entre serviços seguem-se camadas de baixo para cima: Camada 2/3 (`ip link`, `ip addr`, `ip route`, `ping`), Resolução de Nomes (`dig`, `/etc/resolv.conf`), Camada 4 TCP/UDP (`ss -tulpn`, `nc -zv host porta`), Firewall local (`nft list ruleset` / `ufw` / `firewalld`) e Camada 7 HTTP/TLS (`curl -v`, `openssl s_client`).',
      ],
      technicalDetails: [
        {
          id: 'mod08-cap05-sub01',
          title: 'Estados TCP Críticos (`LISTEN`, `ESTABLISHED`, `TIME_WAIT`, `SYN_RECV`)',
          content: [
            'Muitos sockets em `TIME_WAIT` são normais após fechar ligações de curta duração, mas dezenas de milhares podem esgotar portas efémeras locais (`net.ipv4.ip_local_port_range`) — solução: usar connection pooling/keepalive. Muitos `SYN_RECV` podem indicar ataque SYN flood ou drops de firewall no retorno. Muitos `CLOSE_WAIT` indicam bug na aplicação que não está a fechar (`close()`) sockets depois de o lado remoto desligar.',
          ],
        },
      ],
      architecture: {
        description: [
          'Caminho de pacote na pilha de rede Linux: NIC -> Netfilter/nftables (Prerouting/Input/Forward/Output) -> TCP Socket Buffers -> Processo em User Space.',
        ],
        components: [
          {
            name: '`ip` & `ss` (iproute2)',
            role: 'Configuração de interfaces, rotas e inspeção instantânea de sockets abertos e filas.',
            details: 'Substituem `ifconfig` e `netstat`.',
          },
          {
            name: 'Netfilter (`nftables` / `iptables`)',
            role: 'Filtragem stateful de pacotes, NAT e regras de segurança no kernel.',
            details: 'Substrato utilizado também pelo Docker e Kubernetes `kube-proxy`.',
          },
        ],
      },
      usageExamples: [
        'Verificar que processo está a escutar na porta 5432, testar conectividade TCP sem telnet e inspecionar certificado TLS remoto.',
      ],
      codeExamples: [
        {
          title: 'Kit de Diagnóstico de Redes Linux em Produção (Bash)',
          language: 'bash',
          explanation:
            'Comandos modernos para listar portas em escuta, contabilizar estados TCP, verificar rotas, resolução DNS e testar conectividade TLS.',
          code: `# 1. Listar todos os sockets TCP/UDP em escuta e respetivo processo/PID
sudo ss -tulpn

# 2. Resumo da distribuição de estados TCP (detetar exaustão ou CLOSE_WAIT)
ss -tan | awk 'NR>1 {print $1}' | sort | uniq -c | sort -nr

# 3. Verificar interfaces, rotas e resolução DNS
ip -br addr show
ip route get 10.40.12.5
dig +short api.internal.empresa.pt

# 4. Testar porta TCP e cadeia de certificados TLS
nc -zv -w 3 db-prod.internal 5432
curl -Iv --connect-timeout 5 https://api.internal.empresa.pt/health`,
        },
      ],
      advantages: [
        'Diagnóstico determinístico isolando rapidamente problemas de DNS, firewall, roteamento ou aplicação.',
      ],
      limitations: [
        'Captura profunda de pacotes (`tcpdump`) requer compreensão de cabeçalhos TCP/TLS e cuidado em interfaces de muito alto débito.',
      ],
      bestPractices: [
        'Utilizar `ss`, `ip` e `dig` em vez dos legados `netstat`, `ifconfig` e `nslookup`.',
        'Configurar sempre Connection Pooling / HTTP Keep-Alive entre microsserviços para evitar esgotamento de portas efémeras.',
      ],
      enterpriseUseCases: [
        'Resolução de falhas de comunicação entre clusters, gateways API e bases de dados atrás de firewalls.',
      ],
      relatedTechnologies: [
        { name: 'tcpdump / Wireshark / nftables', relationship: 'Análise de tráfego a nível de pacote e firewall nativa do kernel.' },
      ],
      summary: [
        '`ss -tulpn` mostra portas abertas e processos; `ip` gere interfaces e rotas.',
        'Saturar `CLOSE_WAIT` indica vazamento de sockets na aplicação; `TIME_WAIT` excessivo indica falta de keep-alive/pooling.',
      ],
    },
    {
      id: 'mod08-cap06',
      number: '06',
      title: 'Logs e Troubleshooting',
      subtitle: '`/var/log`, `journalctl`, `dmesg`, `strace`, `lsof`, `logrotate` e metodologia sistemática de diagnóstico.',
      definition: [
        'O troubleshooting em sistemas Linux é o processo metódico de identificar a causa raiz de falhas de arranque, lentidão, erros de permissões ou crashes analisando registos do kernel, registos de serviços, chamadas de sistema e ficheiros abertos.',
      ],
      theory: [
        'Uma metodologia estruturada (ex.: método USE de Brendan Gregg — Utilization, Saturation, Errors) evita tentativas aleatórias. Primeiro consultam-se os logs do kernel (`dmesg -T` / `journalctl -k`) para detetar eventos críticos como OOM Killer (`Out of memory: Killed process...`) ou erros de disco/I/O.',
        'Em seguida, inspecionam-se logs do serviço específico (`journalctl -u servico -n 200` ou `/var/log/`) e, quando os logs são silenciosos, inspeciona-se o comportamento vivo do binário com `strace` (chamadas ao kernel falhadas como `ENOENT` ou `EACCES`) e `lsof` (ficheiros, pipes e sockets abertos).',
      ],
      technicalDetails: [
        {
          id: 'mod08-cap06-sub01',
          title: 'Rotação de Logs (`logrotate`) e OOM Killer',
          content: [
            'Serviços que escrevem ficheiros diretamente em `/var/log/` exigem políticas `logrotate` (compressão, retenção máxima e sinal `copytruncate` ou `postrotate` `kill -USR1` para o processo reabrir o descritor de ficheiro).',
            'Se o kernel ficar sem memória física+swap, o OOM Killer escolhe e termina o processo com maior `oom_score`. Procurar `oom-killer` em `dmesg -T` revela imediatamente se uma JVM ou processo Python foi morto pelo kernel e não por crash interno.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo de diagnóstico em cascata: Kernel Ring Buffer (`dmesg`) -> Systemd Journal (`journalctl`) -> Logs Aplicacionais (`/var/log`) -> Syscall Tracing (`strace` / `lsof`).',
        ],
        components: [
          {
            name: '`journalctl`',
            role: 'Consulta estruturada por unidade (`-u`), tempo (`--since`), prioridade (`-p err`) e boot anterior (`-b -1`).',
            details: 'Indispensável para investigar reboots inesperados.',
          },
          {
            name: '`strace` & `lsof`',
            role: 'Rastreamento em tempo real de syscalls e descritores abertos por um PID.',
            details: 'Revela imediatamente qual ficheiro de configuração faltou ou qual ligação falhou.',
          },
        ],
      },
      usageExamples: [
        'Descobrir em 10 segundos por que um serviço falhou silenciosamente ao arrancar inspecionando `journalctl -xeu` e `strace`.',
      ],
      codeExamples: [
        {
          title: 'Comandos Práticos de Troubleshooting e Análise de Logs (Bash)',
          language: 'bash',
          explanation:
            'Consulta erros recentes de serviço, verifica se o kernel matou algum processo por falta de RAM e rastreia tentativas de abertura de ficheiros.',
          code: `# 1. Logs de um serviço desde há 30 minutos com prioridade >= error
journalctl -u nginx.service --since "30 minutes ago" -p err..emerg

# 2. Verificar logs do boot anterior após um crash do servidor
journalctl -b -1 -p err

# 3. Detetar intervenções do OOM Killer do kernel
dmesg -T | grep -iE "killed process|out of memory"

# 4. Inspecionar syscalls de ficheiro/rede de um processo em falha
strace -f -e trace=file,network -p 1234`,
        },
      ],
      advantages: [
        'Diagnóstico baseado em factos concretos do kernel e syscalls em vez de suposições.',
      ],
      limitations: [
        '`strace` introduz overhead significativo no processo rastreado; usar com cautela em processos de altíssimo débito em produção (preferir `eBPF`/`bpftrace`).',
      ],
      bestPractices: [
        'Configurar limites de tamanho no `/etc/systemd/journald.conf` (`SystemMaxUse=2G`) e regras `logrotate` para todos os logs em ficheiro.',
        'Encaminhar logs críticos para um agregador centralizado (Loki/ELK) para sobreviverem a perda de disco ou destruição de VMs.',
      ],
      enterpriseUseCases: [
        'Resposta rápida a incidentes P1 de paragem de serviços ou degradação pós-deploy.',
      ],
      relatedTechnologies: [
        { name: 'eBPF / bpftrace', relationship: 'Rastreamento moderno de kernel de baixíssimo overhead em produção.' },
      ],
      summary: [
        '`dmesg -T` e `journalctl -b -1` revelam OOM Kills e falhas de kernel/boot.',
        '`strace` e `lsof` expõem exatamente que ficheiros ou sockets bloqueiam um processo.',
      ],
    },
    {
      id: 'mod08-cap07',
      number: '07',
      title: 'Shell Scripting',
      subtitle: 'Bash defensivo (`set -euo pipefail`), variáveis com aspas, pipelines, funções, `trap` e exit codes.',
      definition: [
        'Shell scripting automatiza tarefas administrativas, validações, deploys e rotinas de manutenção combinando utilitários POSIX/GNU através de pipelines, estruturas de controlo e código de saída numérico.',
      ],
      theory: [
        'Por omissão, o Bash continua a executar as linhas seguintes mesmo depois de um comando falhar ou quando uma variável está vazia (o que pode transformar `rm -rf "$DIR/"*` num desastre se `DIR` estiver vazio). Por isso, scripts profissionais iniciam obrigatoriamente com modo estrito: `set -euo pipefail` (`-e` aborta em erro; `-u` aborta em variável indefinida; `-o pipefail` propaga falhas no meio de um pipe).',
        'Todo comando retorna um Exit Code (0 = sucesso; 1–255 = falha). O bloco `trap cleanup EXIT` garante libertação de ficheiros temporários ou locks mesmo quando o script aborta por erro.',
      ],
      technicalDetails: [
        {
          id: 'mod08-cap07-sub01',
          title: 'Boas Práticas de Sintaxe Segura em Bash',
          content: [
            'Colocar sempre aspas duplas em expansões de variáveis (`"$VAR"`), usar `[[ ... ]]` em condicionais em vez de `[ ... ]`, preferir `$(...)` em vez de crases `` `...` `` para substituição de comandos, e validar scripts estaticamente com `shellcheck`.',
          ],
        },
      ],
      architecture: {
        description: [
          'Anatomia de um script Bash de produção: Shebang -> Strict Mode -> Parsing de Argumentos -> `trap` de Limpeza -> Funções Modulares -> Exit Code explícito.',
        ],
        components: [
          {
            name: '`set -euo pipefail` & `trap`',
            role: 'Impede execução silenciosa após falhas e garante limpeza determinística de recursos temporários.',
            details: 'Base da programação defensiva em shell.',
          },
        ],
      },
      usageExamples: [
        'Script automatizado de backup de base de dados com rotação, verificação de integridade e limpeza segura de ficheiros temporários.',
      ],
      codeExamples: [
        {
          title: 'Modelo de Script Bash Defensivo para Produção com Trap e Logging',
          language: 'bash',
          explanation:
            'Exemplifica modo estrito, limpeza garantida via `trap`, validação de dependências e tratamento seguro de ficheiros.',
          code: `#!/usr/bin/env bash
set -euo pipefail

readonly BACKUP_DIR="/var/backups/app"
readonly RETENTION_DAYS=7
TMP_FILE="$(mktemp)"

cleanup() {
    rm -f "$TMP_FILE"
}
trap cleanup EXIT

log() {
    printf '[%s] %s\n' "$(date -u +'%Y-%m-%dT%H:%M:%SZ')" "$*"
}

if [[ ! -d "$BACKUP_DIR" ]]; then
    log "Erro: diretório de backup inexistente: $BACKUP_DIR" >&2
    exit 1
fi

log "A iniciar compactação de estado..."
tar -czf "$TMP_FILE" /etc/ingestor/
mv "$TMP_FILE" "$BACKUP_DIR/config-$(date -u +'%Y%m%d-%H%M%S').tar.gz"

log "A remover backups com mais de $RETENTION_DAYS dias..."
find "$BACKUP_DIR" -type f -name '*.tar.gz' -mtime +"$RETENTION_DAYS" -delete
log "Concluído com sucesso."`,
        },
      ],
      advantages: [
        'Zero dependências externas além do sistema operativo base; ideal para automação de sistema e entrypoints.',
      ],
      limitations: [
        'Para lógica complexa com estruturas JSON/APIs, paralelismo ou tratamento avançado de dados, Python ou Go são muito mais seguros e manuteníveis.',
      ],
      bestPractices: [
        'Passar sempre os scripts pelo `shellcheck` no pipeline de CI.',
        'Nunca usar Bash para lógica de negócio complexa quando Python está disponível.',
      ],
      enterpriseUseCases: [
        'Scripts de bootstrap (cloud-init), backups locais, healthchecks e hooks de deploy.',
      ],
      relatedTechnologies: [
        { name: 'ShellCheck / jq / awk / sed', relationship: 'Analisador estático e utilitários essenciais para texto e JSON em shell.' },
      ],
      summary: [
        'Iniciar scripts com `set -euo pipefail`, citar sempre variáveis (`"$var"`) e limpar temporários com `trap`.',
        'Validar qualidade e segurança com `shellcheck`.',
      ],
    },
    {
      id: 'mod08-cap08',
      number: '08',
      title: 'Monitorização de Sistemas',
      subtitle: 'CPU & Load Average, Memória & Swap/Page Cache, I/O Wait (`iostat`, `vmstat`, `sar`) e saturação.',
      definition: [
        'A monitorização de sistemas Linux mede continuamente a utilização, saturação e erros dos quatro subsistemas principais de hardware: CPU, Memória, Armazenamento (Disk I/O) e Rede.',
      ],
      theory: [
        'O Load Average (exibido por `uptime`/`top` em médias de 1, 5 e 15 minutos) NÃO mede apenas utilização de CPU — no Linux mede o número médio de processos na fila de execução de CPU (`R`) MAIS processos em espera ininterrupta por I/O de disco/rede (`D`). Um Load Average de `8.0` numa máquina de 4 cores indica saturação (2x capacidade); já `8.0` numa máquina de 16 cores significa 50% de ocupação.',
        'Na memória, `free -h` mostra `used`, `buff/cache` e `available`. O kernel usa RAM livre agressivamente como Page Cache para acelerar leituras de disco, mas liberta-a instantaneamente quando aplicações precisam (`available` é o indicador real de folga, não `free`).',
      ],
      technicalDetails: [
        {
          id: 'mod08-cap08-sub01',
          title: 'Interpretação de `vmstat`, `iostat` e `%iowait`',
          content: [
            'Em `top`/`vmstat`: `%us` (CPU em user space — código da app), `%sy` (kernel space — syscalls/interrupções), `%wa` (I/O wait — CPU ociosa esperando resposta lenta do disco). `%wa` alto indica gargalo de armazenamento (disco saturado ou latência `await` elevada no `iostat -xz`).',
            'Em `vmstat`, valores constantes não-nulos nas colunas `si`/`so` (swap in/swap out) indicam falta grave de memória RAM (thrashing), enquanto `r` maior que o número de vCPUs indica fila de contenção de CPU.',
          ],
        },
      ],
      architecture: {
        description: [
          'Correlação entre contadores do kernel via `sysstat` (`vmstat`, `iostat`, `sar`) e exposição contínua via Prometheus `node_exporter`.',
        ],
        components: [
          {
            name: 'Subsistema CPU & Scheduler',
            role: 'Monitorizado por `%us`, `%sy`, `%st` (steal time em VMs quando o hypervisor está sobrelotado) e fila `r`.',
            details: 'Steal time alto (`%st > 5%`) indica vizinho barulhento em cloud pública.',
          },
          {
            name: 'Subsistema I/O (`iostat -xz`)',
            role: 'Mede `await` (latência média por pedido de I/O em ms), `r_await`/`w_await` e `%util`.',
            details: 'Em discos NVMe modernos, `await` saudável é < 1–2 ms.',
          },
        ],
      },
      usageExamples: [
        'Isolar rapidamente se uma lentidão de servidor decorre de CPU saturada, thrashing de Swap ou latência elevada de disco.',
      ],
      codeExamples: [
        {
          title: 'Diagnóstico Instantâneo em 60 Segundos de Performance Linux (Bash)',
          language: 'bash',
          explanation:
            'Sequência clássica (inspirada no Netflix USE method) para avaliar carga, CPU, memória/swap e latência real de discos.',
          code: `# 1. Load average e tempo de atividade
uptime

# 2. Visão combinada de filas de CPU (r), swap (si/so), I/O e CPU a cada 1s (5 amostras)
vmstat 1 5

# 3. Utilização por core individual (detetar bottleneck single-threaded)
mpstat -P ALL 1 3

# 4. Latência e saturação por dispositivo de disco (await, aqu-sz, %util)
iostat -xz 1 3`,
        },
      ],
      advantages: [
        'Permite dimensionar infraestrutura com precisão e distinguir gargalos reais de alarmes falsos.',
      ],
      limitations: [
        'Snapshots instantâneos não capturam picos históricos passados (usar `sar` ou Prometheus para histórico contínuo).',
      ],
      bestPractices: [
        'Olhar sempre para `available` em `free -h` e nunca entrar em pânico por causa de `buff/cache` alto.',
        'Monitorizar `%steal` em máquinas virtuais cloud para detetar contenção de CPU no host físico.',
      ],
      enterpriseUseCases: [
        'Capacity planning de servidores de bases de dados e clusters de processamento analítico.',
      ],
      relatedTechnologies: [
        { name: 'Prometheus node_exporter / sysstat (`sar`)', relationship: 'Recolha histórica contínua de métricas do kernel.' },
      ],
      summary: [
        'Load Average inclui processos à espera de CPU (`R`) e processos bloqueados em I/O (`D`).',
        '`vmstat` (`si`/`so`) revela pressão de memória; `iostat -xz` (`await`) revela latência de disco.',
      ],
    },
    {
      id: 'mod08-cap09',
      number: '09',
      title: 'Gestão de Permissões',
      subtitle: 'Modelo POSIX (`rwx`, `chmod`, `chown`), `umask`, bits especiais (`SUID`, `SGID`, `Sticky Bit`) e ACLs.',
      definition: [
        'O sistema de controlo de acesso discricionário (DAC) do Linux regula quem pode ler (`r` = 4), escrever/modificar/apagar (`w` = 2) ou executar/atravessar (`x` = 1) cada ficheiro e diretório, baseado na identidade do proprietário (User), grupo (Group) e restantes utilizadores (Others).',
      ],
      theory: [
        'Em diretórios, os bits têm significado específico: `r` permite listar os nomes dos ficheiros; `w` permite criar, renomear ou apagar ficheiros dentro do diretório; `x` (essencial!) permite atravessar o diretório e aceder aos inodes dos ficheiros interiores.',
        'Os bits especiais acrescentam comportamentos vitais: `SUID` (`4xxx`, executa o binário com privilégios do dono — ex.: `/usr/bin/passwd`); `SGID` (`2xxx`, em diretórios faz com que novos ficheiros herdem automaticamente o grupo do diretório — ótimo para pastas partilhadas); `Sticky Bit` (`1xxx`, em `/tmp` garante que apenas o dono do ficheiro ou `root` pode apagar o seu próprio ficheiro mesmo que a pasta tenha `rwx` para todos).',
      ],
      technicalDetails: [
        {
          id: 'mod08-cap09-sub01',
          title: 'umask e ACLs (Access Control Lists)',
          content: [
            '`umask` define os bits subtraídos na criação de novos ficheiros/pastas (ex.: `umask 022` cria ficheiros `644` e diretórios `755`; `umask 027` restringe acesso a Others criando `640`/`750`).',
            'Quando o modelo simples User/Group/Others não chega (ex.: dar leitura apenas a dois grupos específicos sem abrir para Others), utilizam-se POSIX ACLs com `setfacl` e `getfacl`.',
          ],
        },
      ],
      architecture: {
        description: [
          'Avaliação sequencial de acesso pelo VFS do kernel: Verifica UID == Owner -> senão verifica GID in Groups -> senão aplica Others (com avaliação de ACLs estendidas se presentes).',
        ],
        components: [
          {
            name: 'Permissões Base (`chmod` / `chown`)',
            role: 'Controlo rápido e universal por bitmask octal ou simbólica.',
            details: 'Chaves privadas SSH exigem estritamente `0600` ou `0400`.',
          },
          {
            name: 'POSIX ACLs (`setfacl` / `getfacl`)',
            role: 'Permissões granulares por múltiplos utilizadores e grupos específicos.',
            details: 'Indicadas por um sinal `+` no final da string de permissões do `ls -l`.',
          },
        ],
      },
      usageExamples: [
        'Configurar um diretório partilhado de equipa usando SGID (`2770`) para colaboração automática sem quebra de grupo.',
      ],
      codeExamples: [
        {
          title: 'Gestão de Permissões Seguras, SGID Partilhado e ACLs (Bash)',
          language: 'bash',
          explanation:
            'Configura diretório colaborativo com herança de grupo (SGID), protege chave privada e concede leitura granular via ACL a um utilizador de auditoria.',
          code: `# 1. Pasta partilhada onde novos ficheiros herdam o grupo 'dataeng' (SGID = 2)
sudo mkdir -p /srv/shared_pipelines
sudo chown root:dataeng /srv/shared_pipelines
sudo chmod 2770 /srv/shared_pipelines

# 2. Restringir ficheiro de segredos / chave privada apenas ao dono
chmod 0600 /etc/ingestor/secrets.env

# 3. Conceder acesso read-only pontual a utilizador 'auditor' via POSIX ACL
sudo setfacl -m u:auditor:rx /var/log/ingestor
getfacl /var/log/ingestor`,
        },
      ],
      advantages: [
        'Modelo simples, transparente e verificado diretamente no VFS sem sobrecarga apreciável.',
      ],
      limitations: [
        'Nunca usar `chmod 777` para resolver erros de permissão — expõe ficheiros e executáveis a modificação por qualquer conta comprometida no sistema.',
      ],
      bestPractices: [
        'Proibir `chmod 777` em absoluto; corrigir sempre a propriedade (`chown`) ou pertença a grupos (`usermod -aG`).',
        'Auditar periodicamente binários com bit `SUID` ativo no sistema (`find / -perm -4000`).',
      ],
      enterpriseUseCases: [
        'Segregação segura entre equipas, daemons e contas de auditoria em servidores partilhados.',
      ],
      relatedTechnologies: [
        { name: 'SELinux / AppArmor', relationship: 'Camadas MAC (Mandatory Access Control) acima das permissões POSIX.' },
      ],
      summary: [
        'Em diretórios, `x` permite entrar/aceder; `SGID` herda o grupo; `Sticky Bit` protege eliminações em pastas partilhadas.',
        'Usar `0600` para segredos, `umask 027` por omissão e POSIX ACLs para exceções granulares.',
      ],
    },
    {
      id: 'mod08-cap10',
      number: '10',
      title: 'Automatização de Tarefas',
      subtitle: '`cron` clássico vs. `systemd timers`, prevenção de sobreposição (`flock`), idempotência e Ansible.',
      definition: [
        'A automatização de tarefas periódicas ou recorrentes em infraestrutura Linux substitui intervenções manuais propensas a erro por execuções agendadas, auditáveis e protegidas contra sobreposição concorrente.',
      ],
      theory: [
        'O `cron` tradicional executa comandos segundo expressões de 5 campos (`minuto hora dia_mes mes dia_semana`), mas carece nativamente de gestão avançada de dependências, limites de recursos ou captura centralizada de logs em erro.',
        'Os `systemd timers` (`.timer` + `.service`) oferecem vantagens operacionais importantes: registo nativo no `journald`, atraso aleatório (`RandomizedDelaySec`) para evitar picos simultâneos em centenas de máquinas, persistência para correr tarefas perdidas se a máquina esteve desligada (`Persistent=true`) e isolamento por `cgroups`.',
      ],
      technicalDetails: [
        {
          id: 'mod08-cap10-sub01',
          title: 'Prevenção de Sobreposição com `flock`',
          content: [
            'Se uma tarefa agendada de 5 em 5 minutos demorar 8 minutos a correr numa carga atípica, o agendador lança uma segunda instância em paralelo, gerando efeito bola de neve até esgotar o servidor. Envolver o comando com `flock -n /var/lock/tarefa.lock` garante exclusividade: se a instância anterior ainda correr, a nova sai imediatamente sem conflito.',
          ],
        },
      ],
      architecture: {
        description: [
          'Agendamento declarativo via `systemd .timer` acionando um `.service` isolado com lock exclusivo (`flock`) e emissão de métricas para Prometheus Pushgateway/Node Exporter textfile collector.',
        ],
        components: [
          {
            name: 'Systemd Timer + Service',
            role: 'Agendamento calendário (`OnCalendar=`) ou monotónico com captura automática de saída no `journald`.',
            details: 'Substitui vantajosamente crontabs soltas em servidores modernos.',
          },
          {
            name: '`flock` Lock File',
            role: 'Garante execução single-instance sem sobreposição.',
            details: 'O kernel liberta o lock automaticamente mesmo se o processo sofrer crash.',
          },
        ],
      },
      usageExamples: [
        'Agendamento de compactação, limpeza de artefactos temporários e sincronização de certificados.',
      ],
      codeExamples: [
        {
          title: 'Par `.timer` + `.service` em systemd com Prevenção de Sobreposição (`flock`)',
          language: 'ini',
          explanation:
            'Executa manutenção diária às 03:15 com atraso aleatório de até 5 minutos, execução atrasada garantida após reboot (`Persistent=true`) e lock `flock`.',
          code: `# /etc/systemd/system/db-maintenance.timer
[Unit]
Description=Execução diária de manutenção da base de dados

[Timer]
OnCalendar=*-*-* 03:15:00
RandomizedDelaySec=300
Persistent=true

[Install]
WantedBy=timers.target

# /etc/systemd/system/db-maintenance.service
[Unit]
Description=Tarefa de manutenção com proteção flock

[Service]
Type=oneshot
User=postgres
ExecStart=/usr/bin/flock -n /run/lock/db-maintenance.lock /usr/local/bin/db_vacuum.sh`,
        },
      ],
      advantages: [
        'Automação consistente, observável via `systemctl list-timers` e resiliente a sobreposições.',
      ],
      limitations: [
        'Em clusters multi-nó, agendamentos locais por máquina não coordenam qual nó deve correr uma tarefa global única (usar Kubernetes CronJobs ou orquestradores distribuídos).',
      ],
      bestPractices: [
        'Proteger qualquer tarefa periódica longa com `flock -n`.',
        'Definir sempre caminhos absolutos e variáveis `PATH` explícitas em tarefas `cron`.',
      ],
      enterpriseUseCases: [
        'Automação de rotinas de manutenção de frotas Linux geridas em escala via Ansible.',
      ],
      relatedTechnologies: [
        { name: 'Ansible / Kubernetes CronJobs', relationship: 'Escalam automação declarativa para centenas de servidores ou clusters.' },
      ],
      summary: [
        '`systemd timers` oferecem logging nativo, cgroups e `Persistent=true` face ao `cron` tradicional.',
        'Usar `flock` previne execuções concorrentes acidentais de tarefas lentas.',
      ],
    },
    {
      id: 'mod08-cap11',
      number: '11',
      title: 'Linux Storage Avançado (LVM, Multipath, iSCSI/NFS) e Hardening',
      subtitle: 'Logical Volume Manager (PV/VG/LV), Device-Mapper Multipath para SAN, tuning NFS/iSCSI, SELinux, nftables e SSH Hardening.',
      definition: [
        'Em infraestrutura Linux empresarial, a gestão avançada de armazenamento combina abstração elástica de discos via LVM (Logical Volume Manager), redundância multi-caminho para storage arrays SAN via `multipathd` (Fibre Channel / iSCSI) e montagem otimizada de partilhas NFS, protegidos por controlo de acesso mandatório (SELinux/AppArmor) e filtragem de pacotes (`nftables`).',
      ],
      theory: [
        'LVM estrutura armazenamento em três camadas: Physical Volumes (`PV`, discos/partições/LUNs), Volume Groups (`VG`, pool de capacidade) e Logical Volumes (`LV`, partições virtuais redimensionáveis a quente com `lvextend -r`). Isto permite expandir volumes de produção sem downtime nem reparações manuais de partições.',
        'Quando um servidor Linux liga a uma SAN por dois switches Fibre Channel ou duas redes iSCSI, o kernel vê dois ou quatro dispositivos `/dev/sdX` apontando para a mesma LUN física. O `multipathd` agrega esses caminhos num único dispositivo lógico (`/dev/mapper/mpatha`), fornecendo failover transparente se um cabo/switch cair e balanceamento round-robin/service-time.',
      ],
      technicalDetails: [
        {
          id: 'mod08-cap11-sub01',
          title: 'SELinux (Enforcing) vs. Desativação Insegura',
          content: [
            'Em RHEL/Rocky/AlmaLinux, desativar o SELinux (`setenforce 0`) é um anti-padrão grave. Deve manter-se em modo `Enforcing`, diagnosticar bloqueios via `ausearch -m avc -ts recent` / `sealert`, e ajustar contextos (`semanage fcontext`, `restorecon`) ou booleanos (`setsebool -P`).',
          ],
        },
        {
          id: 'mod08-cap11-sub02',
          title: 'Hardening SSH e Firewalling nftables',
          content: [
            'Hardening mínimo de SSH (`/etc/ssh/sshd_config`): `PermitRootLogin no`, `PasswordAuthentication no` (apenas chaves Ed25519 ou certificados SSH), `AllowUsers`/`AllowGroups` e `MaxAuthTries 3`.',
            '`nftables` substituiu o legado `iptables` como framework unificado de firewall no kernel Linux moderno com atualizações atómicas de regras.',
          ],
        },
      ],
      architecture: {
        description: [
          'Pilha de storage Linux SAN/NAS: HBA/NIC -> Multipath (`dm-multipath`) -> LVM (`PV -> VG -> LV`) -> Filesystem (`XFS/ext4`) protegido por contextos SELinux.',
        ],
        components: [
          {
            name: 'Device-Mapper Multipath (`multipathd`)',
            role: 'Unifica caminhos físicos redundantes FC/iSCSI e deteta falhas de path com `ALUA` ativo/otimizado.',
            details: 'Inspecionável via `multipath -ll`.',
          },
          {
            name: 'LVM2 Stack (`pv`, `vg`, `lv`)',
            role: 'Virtualiza volumes para redimensionamento online e snapshots temporários CoW.',
            details: 'Reservar sempre 10–15% de espaço livre no VG para snapshots.',
          },
          {
            name: 'SELinux & nftables',
            role: 'Isolamento Mandatory Access Control (MAC) por processo e filtragem stateless/stateful de rede.',
            details: 'Impede escalada lateral caso um daemon de rede seja comprometido.',
          },
        ],
      },
      usageExamples: [
        'Expansão online segura de volume LVM sobre LUN multipath e verificação de bloqueios SELinux + SSH Hardening.',
      ],
      codeExamples: [
        {
          title: 'Administração SAN Multipath, Expansão LVM Online e Auditoria SELinux (Bash)',
          language: 'bash',
          explanation:
            'Inspeciona caminhos SAN multipath, expande um volume lógico XFS a quente sem downtime e verifica negações SELinux recentes.',
          code: `# 1. Verificar caminhos redundantes SAN/iSCSI e estado (active ready running)
sudo multipath -ll

# 2. Reescanear PV após expansão da LUN na SAN e estender LV + filesystem XFS online
sudo pvresize /dev/mapper/mpath_data
sudo lvextend -r -L +100G /dev/vg_app/lv_data

# 3. Diagnosticar bloqueios SELinux sem desligar o modo Enforcing
sudo ausearch -m AVC,USER_AVC -ts recent
sudo semanage fcontext -a -t httpd_sys_content_t "/srv/web(/.*)?"
sudo restorecon -Rv /srv/web`,
        },
      ],
      advantages: [
        'Alta disponibilidade de caminho físico (Multipath), elasticidade de volumes sem downtime (LVM) e contenção de intrusões no kernel (SELinux).',
      ],
      limitations: [
        'Sistemas XFS não suportam redução (shrink) de volume, apenas expansão — exigir dimensionamento conservador inicial e crescimento gradual.',
      ],
      bestPractices: [
        'Usar nomes persistentes (`WWID` ou `alias` em `/etc/multipath.conf` e `UUID` em `/etc/fstab` com `_netdev` para iSCSI/NFS) em vez de `/dev/sdb`.',
        'Manter SELinux em `Enforcing` e `sshd` restrito a chaves públicas.',
      ],
      enterpriseUseCases: [
        'Servidores físicos Linux ligados a arrays SAN NetApp/Pure/Dell para bases de dados Oracle/PostgreSQL e repositórios de backup.',
      ],
      relatedTechnologies: [
        { name: 'open-iscsi / nfs-utils / firewalld', relationship: 'Serviços padrão de transporte de blocos/ficheiros e firewall sobre nftables.' },
      ],
      summary: [
        '`multipathd` protege ligações SAN multi-caminho; LVM (`lvextend -r`) expande volumes a quente sem paragens.',
        'SELinux em modo `Enforcing` e SSH apenas por chave são pilares do hardening Linux empresarial.',
      ],
    },
    {
      id: 'mod08-cap12',
      number: '12',
      title: 'Administração Windows Server, Active Directory e PowerShell',
      subtitle: 'Arquitetura AD DS (Florestas, Domínios, OUs, FSMO), DNS integrado, Kerberos vs. NTLM, GPOs e automação PowerShell.',
      definition: [
        'Em ambientes empresariais híbridos, o Windows Server e o Active Directory Domain Services (AD DS) constituem a espinha dorsal de identidade, autenticação (Kerberos/LDAP), resolução de nomes (DNS integrado) e governança centralizada de configurações via Group Policy Objects (GPO).',
      ],
      theory: [
        'O AD DS organiza objetos (utilizadores, grupos, computadores) numa base de dados distribuída multi-mestre (`ntds.dit`) replicada entre Domain Controllers (DCs), estruturada logicamente em Floresta (limite de segurança) -> Domínios -> Organizational Units (OUs, usadas para delegação e aplicação de GPOs).',
        'Para operações sensíveis que não devem ter múltiplos mestres simultâneos, existem 5 papéis FSMO (Flexible Single Master Operations): Schema Master e Domain Naming Master (únicos na floresta) e PDC Emulator, RID Master e Infrastructure Master (únicos por domínio).',
      ],
      technicalDetails: [
        {
          id: 'mod08-cap12-sub01',
          title: 'Kerberos vs. NTLM e Segurança de Identidade (Tiering)',
          content: [
            'Kerberos (baseado em tickets emitidos pelo KDC com tempo sincronizado via NTP no PDC Emulator, tolerância <= 5 min) é o protocolo preferido e mais seguro. NTLM (legado challenge-response) é vulnerável a ataques Pass-the-Hash e NTLM Relay, devendo ser auditado e restringido.',
            'O modelo Enterprise Access Tiering (Tier 0 = Domain Controllers, PKI, Consola de Backup; Tier 1 = Servidores e BDs; Tier 2 = Estações de trabalho) proíbe que contas Domain Admin iniciem sessão em servidores Tier 1 ou portáteis Tier 2 para impedir roubo de credenciais em memória (LSASS).',
          ],
        },
        {
          id: 'mod08-cap12-sub02',
          title: 'Group Policy Objects (GPO) e Replicação SYSVOL (DFSR)',
          content: [
            'As GPOs aplicam-se na ordem LSDOU (Local -> Site -> Domain -> OU) e sincronizam configurações (hardening, firewall, scripts, mapeamentos) armazenando templates no `SYSVOL` replicado via DFSR entre DCs.',
          ],
        },
      ],
      architecture: {
        description: [
          'Autenticação Kerberos no Active Directory e fluxo de replicação multi-mestre entre Domain Controllers com papéis FSMO.',
        ],
        components: [
          {
            name: 'Domain Controllers & KDC (Kerberos)',
            role: 'Valida identidades, emite TGT/TGS tickets e replica `ntds.dit` + `SYSVOL` entre sites.',
            details: 'Exige pelo menos 2 DCs por domínio e sincronização rigorosa NTP (PDC Emulator).',
          },
          {
            name: 'AD-Integrated DNS',
            role: 'Armazena registos SRV (`_ldap._tcp`, `_kerberos._tcp`) essenciais para descoberta de DCs e serviços.',
            details: 'Falhas de DNS são a causa mais comum de erros de replicação AD e entrada no domínio.',
          },
        ],
      },
      usageExamples: [
        'Diagnóstico diário de saúde de Domain Controllers, replicação AD, papéis FSMO e gestão de contas via PowerShell.',
      ],
      codeExamples: [
        {
          title: 'Diagnóstico de Saúde AD DS, FSMO, Replicação e Gestão PowerShell',
          language: 'powershell',
          explanation:
            'Audita estado dos papéis FSMO, verifica saúde de replicação entre Domain Controllers e lista contas privilegiadas ou expiradas.',
          code: `# 1. Verificar detentores dos 5 papéis FSMO e saúde de replicação AD
netdom query fsmo
repadmin /replsummary
dcdiag /q

# 2. Auditar membros de grupos altamente privilegiados (Tier 0) via módulo ActiveDirectory
Import-Module ActiveDirectory
Get-ADGroupMember -Identity "Domain Admins" -Recursive |
  Select-Object Name, SamAccountName, ObjectClass | Format-Table -AutoSize

# 3. Detetar contas de serviço ou utilizadores inativos há mais de 90 dias
$limitDate = (Get-Date).AddDays(-90)
Get-ADUser -Filter { Enabled -eq $true -and LastLogonDate -lt $limitDate } -Properties LastLogonDate |
  Select-Object SamAccountName, LastLogonDate | Sort-Object LastLogonDate`,
        },
      ],
      advantages: [
        'Centralização madura de identidades, políticas de segurança (GPO) e automação consistente via PowerShell / WinRM.',
      ],
      limitations: [
        'Comprometimento de uma conta Tier 0 sem segregação permite movimento lateral rápido em toda a rede Windows.',
      ],
      bestPractices: [
        'Aplicar modelo administrativo por Tiers (nunca usar Domain Admin em servidores de aplicação nem máquinas de utilizador).',
        'Utilizar gMSA (Group Managed Service Accounts) com rotação automática de passwords de 240 bytes para serviços Windows em vez de contas estáticas.',
      ],
      enterpriseUseCases: [
        'Infraestruturas corporativas híbridas ligando Active Directory on-premises ao Microsoft Entra ID para Single Sign-On.',
      ],
      relatedTechnologies: [
        { name: 'Windows Admin Center / Ansible WinRM', relationship: 'Gestão remota e automação declarativa de servidores Windows Server.' },
      ],
      summary: [
        'AD DS combina base `ntds.dit`, DNS integrado, Kerberos e GPOs em hierarquia Floresta/Domínio/OU.',
        '`repadmin`, `dcdiag` e PowerShell são essenciais para diagnosticar replicação, FSMO e auditar acessos privilegiados.',
      ],
    },
  ],
};
