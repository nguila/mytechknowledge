import { ModuleData } from '../../types/knowledge';

export const module16: ModuleData = {
  id: 'ciberseguranca-sgsi-iso27001',
  number: '16',
  slug: 'ciberseguranca-operacoes-sgsi-iso27001',
  title: 'Cibersegurança Operacional, Riscos, SGSI e ISO 27001',
  shortTitle: 'Cibersegurança & ISO 27001',
  domain: 'protecao-continuidade',
  domainLabel: 'Proteção & Continuidade',
  iconName: 'ShieldAlert',
  description:
    'Operação e governação de Cibersegurança empresarial: proteção de sistemas, redes e endpoints; monitorização SIEM e resposta a incidentes; gestão de vulnerabilidades e riscos; IAM/PAM; avaliação de eficácia de controlos; gestão do SGSI e certificação ISO/IEC 27001; políticas internas, risco de fornecedores/cloud, segurança em projetos, sensibilização e Threat Intelligence.',
  objectives: [
    'Reforçar a segurança de sistemas, redes, endpoints e ativos tecnológicos através de hardening, segmentação e EDR.',
    'Monitorizar eventos e alertas de segurança, investigar incidentes e implementar ações corretivas e preventivas.',
    'Gerir vulnerabilidades, riscos de segurança da informação, identidades/privilégios (IAM/PAM) e eficácia de controlos.',
    'Operar e melhorar continuamente o SGSI (ISO 27001), políticas, segurança em projetos, risco de terceiros e cultura de segurança.',
  ],
  chapters: [
    {
      id: 'mod16-cap01',
      number: '01',
      title: 'Segurança de Sistemas, Redes, Endpoints e Ativos Tecnológicos',
      subtitle: 'Inventário de ativos, hardening (CIS Benchmarks), proteção EDR/EPP, segmentação de rede e redução da superfície de ataque.',
      definition: [
        'A proteção operacional de infraestruturas consiste em acompanhar continuamente o estado de segurança de servidores, estações de trabalho (endpoints), equipamentos de rede e ativos cloud, garantindo que cada ativo está inventariado, endurecido contra configurações inseguras e monitorizado contra intrusões.',
      ],
      theory: [
        'Não é possível proteger o que não se conhece: o ponto de partida é um inventário fiável de ativos (CMDB integrado com descoberta automática e MDM) com classificação por criticidade e proprietário.',
        'Sobre o inventário aplicam-se linhas de base de configuração segura (CIS Benchmarks / DISA STIGs) para remover serviços desnecessários, desativar protocolos obsoletos (SMBv1, TLS 1.0/1.1, SSH com password) e impor encriptação de disco e arranque seguro.',
        'Nos endpoints, agentes EPP/EDR (Endpoint Detection and Response) combinam prevenção de malware com telemetria comportamental em tempo real, enquanto na rede a segmentação por VLANs, firewalls internas e controlo de acesso à rede (NAC / 802.1X) impede movimento lateral livre.',
      ],
      technicalDetails: [
        {
          id: 'mod16-cap01-sub01',
          title: 'Inventário Dinâmico e Classificação de Ativos Tecnológicos',
          content: [
            'Cruzar dados de Active Directory/Entra ID, agentes EDR, hipervisores e contas Cloud deteta ativos não geridos (*Shadow IT*) e máquinas sem agente antes de serem exploradas.',
            'Cada ativo deve registar proprietário técnico, responsável de negócio, nível de exposição (Internet vs. interno) e criticidade para priorizar janelas de patching e monitorização.',
          ],
        },
        {
          id: 'mod16-cap01-sub02',
          title: 'Hardening Contínuo de Sistemas Operativos e Endpoints (CIS Benchmarks)',
          content: [
            'Em servidores Linux e Windows, baselines automatizadas via Ansible, Group Policy (GPO) ou Intune garantem consistência evitando *configuration drift*: políticas de password, bloqueio de USBs não autorizados, restrição de PowerShell/macros e ativação de auditoria local.',
          ],
        },
        {
          id: 'mod16-cap01-sub03',
          title: 'Segmentação de Rede, Microssegmentação e Controlo de Perímetro',
          content: [
            'Separar redes corporativas de utilizadores, servidores de produção, gestão *out-of-band* (iDRAC/iLO), redes de convidados e IoT/OT reduz drasticamente o raio de impacto caso um endpoint seja comprometido por phishing.',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura de defesa em profundidade aplicada aos ativos tecnológicos combinando controlo de rede, hardening de sistema e telemetria EDR.',
        ],
        components: [
          {
            name: 'CMDB & Asset Discovery',
            role: 'Inventário contínuo de servidores, endpoints, IoT e recursos cloud.',
            details: 'Identifica ativos órfãos sem agente EDR ou sem patching.',
          },
          {
            name: 'Configuration Management & MDM',
            role: 'Imposição automática de CIS Benchmarks (GPO, Intune, Ansible).',
            details: 'Corrige desvios de configuração e garante encriptação BitLocker/LUKS.',
          },
          {
            name: 'EDR + Segmentação de Rede',
            role: 'Bloqueio comportamental local e isolamento por VLAN/Firewall/NAC.',
            details: 'Permite conter remotamente um endpoint comprometido com um clique.',
          },
        ],
      },
      usageExamples: [
        'Auditoria automatizada de superfície de exposição de portas e estado de hardening num servidor Linux ou parque de endpoints.',
      ],
      codeExamples: [
        {
          title: 'Baseline Declarativa de Hardening SSH e Firewall de Host (Ansible / YAML)',
          language: 'yaml',
          explanation:
            'Exemplo real de reforço de servidores Linux garantindo autenticação exclusiva por chave SSH, bloqueio de login root e firewall ativa por omissão.',
          code: `- name: Reforço de Segurança Base em Servidores Linux
  hosts: production_servers
  become: true
  tasks:
    - name: Desativar login root e autenticação por password no SSH
      ansible.builtin.lineinfile:
        path: /etc/ssh/sshd_config
        regexp: "^{{ item.key }}"
        line: "{{ item.key }} {{ item.value }}"
      loop:
        - { key: "PermitRootLogin", value: "no" }
        - { key: "PasswordAuthentication", value: "no" }
        - { key: "X11Forwarding", value: "no" }
      notify: Reiniciar SSH

    - name: Garantir firewall UFW ativa com política default deny inbound
      community.general.ufw:
        state: enabled
        policy: deny
        direction: incoming`,
        },
        {
          title: 'Auditoria Rápida de Portas Abertas e Serviços Ativos em Host (Bash)',
          language: 'bash',
          explanation:
            'Comandos de verificação local para confirmar que apenas serviços autorizados estão a escutar na rede e verificar estado do firewall.',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Listar apenas sockets em escuta TCP/UDP com processo associado
ss -tulnp

# Verificar serviços ativos e estado do firewall local
systemctl list-units --type=service --state=running
sudo nft list ruleset | head -n 30`,
        },
      ],
      comparisonTable: {
        title: 'Camadas de Proteção de Ativos e Redes',
        headers: ['Camada', 'Controlo Principal', 'O que Mitiga'],
        rows: [
          ['Endpoint / Servidor', 'EDR + Hardening CIS + Encriptação disco', 'Malware, abuso de scripts, roubo físico de disco'],
          ['Rede Interna', 'VLANs + 802.1X NAC + Firewalls L7', 'Dispositivos não autorizados e movimento lateral'],
          ['Perímetro & Acesso Remoto', 'VPN com MFA / ZTNA + WAF', 'Força bruta RDP/SSH e exploração web externa'],
        ],
      },
      advantages: [
        'Reduz drasticamente a probabilidade de sucesso de ataques oportunistas e limita o impacto de compromissos iniciais.',
      ],
      limitations: [
        'Hardening demasiado agressivo sem testes em homologação pode quebrar aplicações legadas dependentes de protocolos antigos.',
      ],
      bestPractices: [
        'Garantir cobertura >98% de agentes EDR e inventário atualizado antes de avançar para deteções avançadas.',
        'Eliminar exposição direta à Internet de portas administrativas (SSH 22, RDP 3389, WinRM) exigindo VPN/ZTNA ou Bastion.',
      ],
      enterpriseUseCases: [
        'Programas de endurecimento pós-auditoria e proteção de parques híbridos Windows/Linux/macOS.',
      ],
      relatedTechnologies: [
        { name: 'CIS Benchmarks & Lynis / OpenSCAP', relationship: 'Ferramentas de auditoria automática de conformidade de configuração.' },
      ],
      summary: [
        'Segurança de ativos assenta em inventário fiável, configuração mínima segura (hardening), proteção EDR e segmentação de rede.',
      ],
    },
    {
      id: 'mod16-cap02',
      number: '02',
      title: 'Monitorização de Eventos, SIEM, Alertas e Deteção de Ameaças',
      subtitle: 'Recolha centralizada de logs, correlação SIEM, regras Sigma/KQL, gestão de falsos positivos e triagem de alertas.',
      definition: [
        'A monitorização de segurança consiste em recolher, normalizar e correlacionar eventos de telemetria oriundos de toda a infraestrutura (SIEM — Security Information and Event Management) para identificar comportamentos anómalos, tentativas de intrusão e ameaças ativas em tempo útil.',
      ],
      theory: [
        'Um SIEM eficaz não se limita a arquivar logs; cruza sinais de múltiplas fontes (ex.: falha repetida de MFA no IdP + execução de PowerShell ofuscado no endpoint + ligação para IP recém-registado na firewall) para elevar um alerta contextualizado.',
        'As regras de deteção modernas seguem formatos portáteis como Sigma e mapeiam-se à matriz MITRE ATT&CK para medir que táticas (Initial Access, Persistence, Credential Access, Exfiltration) estão realmente cobertas e quais têm pontos cegos.',
        'A afinação contínua (*tuning*) é essencial para combater a fadiga de alertas (*alert fatigue*): cada regra ruidosa deve ser ajustada com listas de exclusão documentadas ou substituída por deteções baseadas em risco acumulado.',
      ],
      technicalDetails: [
        {
          id: 'mod16-cap02-sub01',
          title: 'Fontes Prioritárias de Telemetria (Logging Strategy)',
          content: [
            'Antes de ingerir logs de baixo valor que consomem licença, priorizar: 1) Identidade (AD Security Events, Entra ID/Okta, VPN); 2) Endpoints (EDR, Sysmon); 3) Perímetro e DNS (Firewall, Proxy, DNS queries); 4) Cloud & SaaS (AWS CloudTrail, M365 Audit Logs).',
          ],
        },
        {
          id: 'mod16-cap02-sub02',
          title: 'Sincronização Horária (NTP) e Integridade dos Logs',
          content: [
            'Correlacionar um ataque entre três sistemas torna-se impossível se os relógios estiverem dessincronizados. Todos os servidores devem usar NTP autorizado e enviar logs em tempo real para armazenamento central onde utilizadores locais não os possam apagar.',
          ],
        },
        {
          id: 'mod16-cap02-sub03',
          title: 'Triagem de Alertas N1/N2 e Qualificação de Risco',
          content: [
            'Na triagem, o analista valida os 5W (Quem, O quê, Quando, Onde, Porquê), verifica reputação de IPs/hashes em fontes confiáveis, distingue atividade administrativa legítima (ex.: script de manutenção agendado) de intrusão real e escala incidentes confirmados com contexto completo.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo de telemetria desde fontes heterogéneas até à normalização, motor de correlação e fila de triagem SOC.',
        ],
        components: [
          {
            name: 'Log Collectors / Forwarders',
            role: 'Recolha via Syslog, WinEventLog, APIs Cloud e agentes.',
            details: 'Transporte encriptado TLS com buffering local contra quedas de rede.',
          },
          {
            name: 'SIEM Parser & Normalizer',
            role: 'Mapeamento para schema comum (ECS / OCSF).',
            details: 'Uniformiza campos como `source.ip`, `user.name` e `event.outcome`.',
          },
          {
            name: 'Correlation Engine & SOAR',
            role: 'Executa regras Sigma/KQL, enriquece alertas e abre tickets.',
            details: 'Agrupa alertas relacionados num único caso acionável.',
          },
        ],
      },
      usageExamples: [
        'Escrita de regras de deteção portáteis em Sigma para identificar criação suspeita de utilizadores administrativos ou brute-force seguido de sucesso.',
      ],
      codeExamples: [
        {
          title: 'Regra de Deteção Sigma: Criação de Conta Privilegiada Fora de Processo Normal (YAML)',
          language: 'yaml',
          explanation:
            'Formato universal de regra de deteção traduzível para Microsoft Sentinel (KQL), Elastic, Splunk ou QRadar.',
          code: `title: Adição de Utilizador a Grupo de Administradores Locais via CLI
id: 9b4e1a2c-4f2d-4c8a-91d2-7a8e6c112233
status: production
logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 4732
    TargetUserName:
      - 'Administrators'
      - 'Administradores'
  filter_expected_automation:
    SubjectUserName|endswith: '$'
  condition: selection and not filter_expected_automation
level: high
tags:
  - attack.persistence
  - attack.t1098`,
        },
        {
          title: 'Correlação Rápida de Logs de Autenticação SSH em Linha de Comandos (Bash)',
          language: 'bash',
          explanation:
            'Extrai os IPs com mais tentativas falhadas de autenticação num servidor Linux para deteção imediata de força bruta.',
          code: `#!/usr/bin/env bash
# Identificar top 10 IPs externos com falhas de login SSH em /var/log/auth.log
grep "Failed password" /var/log/auth.log \\
  | awk '{for(i=1;i<=NF;i++) if($i=="from") print $(i+1)}' \\
  | sort | uniq -c | sort -nr | head -n 10`,
        },
      ],
      advantages: [
        'Proporciona visibilidade centralizada e reduz o tempo médio de deteção (MTTD) de meses para minutos.',
      ],
      limitations: [
        'Excesso de logs mal filtrados encarece o SIEM e enterra alertas críticos no meio de ruído operacional.',
      ],
      bestPractices: [
        'Documentar cada regra de deteção com objetivo, MITRE ATT&CK ID, procedimento de triagem e critérios de escalamento.',
        'Rever mensalmente o Top 10 de regras mais ruidosas para afinação de falsos positivos.',
      ],
      enterpriseUseCases: [
        'Operação contínua de SOC interno ou co-gerido (MDR) monitorizando ambientes híbridos 24/7.',
      ],
      relatedTechnologies: [
        { name: 'Sigma / MITRE ATT&CK / OpenSearch', relationship: 'Ecossistema aberto de deteção e estruturação de táticas adversárias.' },
      ],
      summary: [
        'Monitorizar com qualidade exige selecionar fontes críticas, normalizar eventos, aplicar deteções contextualizadas e combater continuamente falsos positivos.',
      ],
    },
    {
      id: 'mod16-cap03',
      number: '03',
      title: 'Gestão de Incidentes de Segurança, Resposta e Ações Corretivas',
      subtitle: 'Ciclo NIST SP 800-61 / ISO 27035, contenção, preservação de evidências, erradicação, recuperação e lições aprendidas.',
      definition: [
        'A gestão de incidentes de segurança estrutura a deteção, classificação, resposta coordenada e recuperação perante eventos confirmados que comprometem ou ameaçam a confidencialidade, integridade ou disponibilidade da informação, culminando na implementação de medidas corretivas e preventivas duradouras.',
      ],
      theory: [
        'Seguindo o referencial NIST SP 800-61 e a norma ISO/IEC 27035, a resposta divide-se em fases claras: Preparação (playbooks e equipas prontas antes da crise), Deteção e Análise (confirmar o incidente e determinar severidade P1–P4), Contenção (estancar o dano rápido sem destruir provas), Erradicação (remover causa raiz e persistência), Recuperação (repor serviços em ambiente limpo) e Pós-Incidente.',
        'Um erro frequente sob pressão é desligar ou formatar imediatamente um servidor comprometido antes de recolher logs voláteis ou isolar a rede via EDR — destruindo a pista de como o atacante entrou e deixando a porta aberta para reinfeção.',
        'Após a reposição, o plano CAPA (Corrective and Preventive Actions) garante que o incidente se transforma em melhorias mensuráveis: novas regras SIEM, aplicação de patches, reforço de MFA ou alteração de processos.',
      ],
      technicalDetails: [
        {
          id: 'mod16-cap03-sub01',
          title: 'Matriz de Severidade, Escalonamento e Comunicação de Crise',
          content: [
            'Classificar incidentes em P1 (Crítico — impacto direto em dados pessoais, ransomware ou indisponibilidade grave) até P4 (Baixo) define SLAs de resposta e aciona automaticamente stakeholders jurídicos (DPO para notificação RGPD em 72h), Direção e equipas técnicas.',
          ],
        },
        {
          id: 'mod16-cap03-sub02',
          title: 'Contenção Curto Prazo vs. Longo Prazo e Preservação Forense',
          content: [
            'Contenção imediata: isolar host via EDR (mantendo canal de gestão para análise), revogar sessões/tokens OAuth no IdP, bloquear IPs C2 e desativar contas comprometidas. Preservar memória RAM, snapshots de disco e logs antes de limpar o sistema.',
          ],
        },
        {
          id: 'mod16-cap03-sub03',
          title: 'Post-Mortem Blameless e Acompanhamento de Medidas CAPA',
          content: [
            'Cada incidente P1/P2 gera uma análise de causa raiz sem culpabilização individual, definindo ações corretivas (corrigir a falha imediata) e preventivas (evitar recorrência em toda a organização) com responsável e prazo rastreados até encerramento.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo completo do ciclo de resposta a incidentes desde a preparação e triagem até à retroalimentação de novos controlos.',
        ],
        diagramId: 'soc-incident-lifecycle',
        components: [
          {
            name: 'Playbooks & Matriz de Crise',
            role: 'Guias pré-aprovados para Phishing, Compromisso de Conta, Ransomware e Fuga de Dados.',
            details: 'Reduz ambiguidade e tempo de reação nos primeiros 30 minutos.',
          },
          {
            name: 'Contenção Coordenada (EDR + IdP)',
            role: 'Isolamento de rede do endpoint e revogação global de refresh tokens.',
            details: 'Corta simultaneamente acesso ao dispositivo e às sessões cloud.',
          },
          {
            name: 'Registo de Lições Aprendidas & CAPA',
            role: 'Gestão formal de ações corretivas e preventivas verificáveis.',
            details: 'Alimenta o SGSI e auditorias ISO 27001 (Cláusula 10).',
          },
        ],
      },
      usageExamples: [
        'Estruturação de um playbook padrão de resposta a compromisso de credenciais / conta cloud e recolha segura de evidências.',
      ],
      codeExamples: [
        {
          title: 'Playbook Declarativo de Resposta a Compromisso de Identidade (YAML)',
          language: 'yaml',
          explanation:
            'Sequência ordenada de ações técnicas e de governança executadas quando um alerta de sessão suspeita é confirmado.',
          code: `playbook:
  id: IR-PB-02-IDENTITY-COMPROMISE
  severity: P1_HIGH
  steps:
    - order: 1
      phase: contencao
      action: "Revogar todos os refresh tokens e sessões ativas no IdP + bloquear temporariamente conta"
    - order: 2
      phase: analise
      action: "Auditar últimos 14 dias de SignInLogs, criação de regras Inbox/OAuth apps e acessos VPN"
    - order: 3
      phase: erradicacao
      action: "Remover dispositivos MFA não reconhecidos, apps OAuth maliciosas e rodar password"
    - order: 4
      phase: pos_incidente
      action: "Registar CAPA no SGSI e avaliar obrigatoriedade de notificação RGPD (prazo 72h)"`,
        },
        {
          title: 'Recolha Rápida de Evidências Voláteis e Integridade SHA-256 (Bash)',
          language: 'bash',
          explanation:
            'Captura estado de processos, ligações de rede ativas e gera hash criptográfico das evidências recolhidas para cadeia de custódia.',
          code: `#!/usr/bin/env bash
set -euo pipefail

EVIDENCE_DIR="/tmp/ir_evidence_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$EVIDENCE_DIR"

ps auxww > "$EVIDENCE_DIR/processes.txt"
ss -tulnap > "$EVIDENCE_DIR/sockets.txt"
last -a -n 50 > "$EVIDENCE_DIR/logins.txt"

sha256sum "$EVIDENCE_DIR"/*.txt > "$EVIDENCE_DIR/manifest.sha256"
echo "Evidências preservadas com integridade em: $EVIDENCE_DIR"`,
        },
      ],
      advantages: [
        'Diminui drasticamente o tempo médio de contenção (MTTC) e garante rastreabilidade legal e normativa perante reguladores.',
      ],
      limitations: [
        'Playbooks nunca testados em exercícios práticos (*tabletop exercises*) falham frequentemente por falta de contactos atualizados ou permissões.',
      ],
      bestPractices: [
        'Realizar pelo menos dois exercícios *tabletop* anuais envolvendo TI, Segurança, Jurídico/DPO e Comunicação.',
        'Acompanhar semanalmente todas as ações CAPA abertas até validação independente da sua implementação.',
      ],
      enterpriseUseCases: [
        'Equipa CSIRT/SOC empresarial operando sob obrigações legais como NIS2, DORA e RGPD.',
      ],
      relatedTechnologies: [
        { name: 'TheHive / Cortex / Velociraptor', relationship: 'Plataformas open-source de gestão de casos IR e recolha forense em escala.' },
      ],
      summary: [
        'Responder bem a incidentes requer playbooks claros, contenção rápida com preservação de provas e encerramento rigoroso através de medidas corretivas e preventivas.',
      ],
    },
    {
      id: 'mod16-cap04',
      number: '04',
      title: 'Gestão de Vulnerabilidades, Classificação de Risco e Mitigação',
      subtitle: 'Descoberta contínua, scans autenticados, priorização CVSS + EPSS + CISA KEV, SLAs de remediação e controlos compensatórios.',
      definition: [
        'A gestão de vulnerabilidades é o processo contínuo de descobrir falhas de segurança em sistemas, aplicações, containers e dependências, avaliar a sua real explorabilidade e impacto no negócio, e coordenar a respetiva correção ou mitigação dentro de SLAs definidos.',
      ],
      theory: [
        'Tratar todas as vulnerabilidades "CVSS Críticas" de igual forma é inviável em parques com milhares de ativos. A priorização moderna baseada em risco (RBVM — Risk-Based Vulnerability Management) combina: severidade técnica (CVSS), probabilidade real de exploração nos próximos 30 dias (EPSS), confirmação de exploração ativa na natureza (catálogo CISA KEV) e exposição/criticidade do ativo.',
        'Os scans de rede não autenticados veem apenas portas abertas à superfície; apenas scans autenticados (com credenciais dedicadas read-only) ou baseados em agente conseguem inspecionar versões exatas de pacotes, bibliotecas Java/Python e chaves de registo.',
        'Quando uma correção oficial não pode ser aplicada de imediato (sistema legado em produção 24/7 ou ausência de patch do fabricante), aplica-se mitigação temporária (*virtual patching* via WAF/IPS, segmentação restritiva) com aceitação formal e data de expiração.',
      ],
      technicalDetails: [
        {
          id: 'mod16-cap04-sub01',
          title: 'Ciclo Completo: Descoberta → Priorização → Remediação → Re-scan',
          content: [
            'Uma vulnerabilidade só pode ser dada como resolvida após verificação por re-scan (não basta fechar o ticket após o administrador dizer que atualizou).',
            'Integrar alertas diretamente nos quadros Jira/Azure DevOps das equipas proprietárias acelera o cumprimento de SLAs.',
          ],
        },
        {
          id: 'mod16-cap04-sub02',
          title: 'Priorização Inteligente: CVSS vs. EPSS vs. CISA KEV',
          content: [
            'Um CVE com CVSS 7.5 presente no catálogo CISA KEV (explorado ativamente por grupos de ransomware) tem prioridade operacional muito superior a um CVE CVSS 9.8 num serviço interno isolado sem exploit público.',
          ],
        },
        {
          id: 'mod16-cap04-sub03',
          title: 'Gestão de Exceções e Controlos Compensatórios',
          content: [
            'Exceções de patching nunca devem ser permanentes: exigem justificação técnica, medida mitigadora alternativa (ex.: regra WAF ou restrição de acesso por IP), aprovação do Risk Owner e revisão automática a cada 60–90 dias.',
          ],
        },
      ],
      architecture: {
        description: [
          'Pipeline contínuo de gestão de vulnerabilidades integrando scanners, inteligência de exploração e fluxos de remediação.',
        ],
        components: [
          {
            name: 'Scanners & SBOM / Container Audit',
            role: 'Inspeção autenticada de SO (Qualys/Tenable/OpenVAS) e dependências (Trivy/Grype).',
            details: 'Cobre infraestrutura on-prem, VMs, cloud e imagens OCI.',
          },
          {
            name: 'Motor de Priorização (KEV + EPSS + CMDB)',
            role: 'Cruza falhas técnicas com exposição Internet e criticidade de negócio.',
            details: 'Reduz o volume urgente em 70–85% focando no risco real.',
          },
          {
            name: 'Workflow de Remediação & SLA Tracking',
            role: 'Abertura automática de tarefas e verificação pós-patch.',
            details: 'Produz métricas de idade média de vulnerabilidades abertas.',
          },
        ],
      },
      usageExamples: [
        'Definição de matriz de SLAs de remediação e script de cálculo de prioridade cruzando CVSS, KEV e exposição do ativo.',
      ],
      codeExamples: [
        {
          title: 'Matriz de SLA de Remediação Baseada em Risco (YAML)',
          language: 'yaml',
          explanation:
            'Política objetiva que define prazos máximos de correção consoante explorabilidade ativa e exposição do ativo.',
          code: `vulnerability_slas:
  p0_emergencia_kev_internet:
    criteria: "Presente em CISA KEV e ativo exposto à Internet"
    remediation_sla_hours: 48
  p1_critica:
    criteria: "CVSS >= 9.0 ou (EPSS >= 0.50 e ativo Tier 1)"
    remediation_sla_days: 7
  p2_alta:
    criteria: "CVSS 7.0 - 8.9 em produção"
    remediation_sla_days: 30
  p3_media:
    criteria: "CVSS 4.0 - 6.9"
    remediation_sla_days: 90`,
        },
        {
          title: 'Motor Simples de Priorização de CVEs (Python)',
          language: 'python',
          explanation:
            'Classifica vulnerabilidades combinando CVSS, presença em CISA KEV e exposição externa em prioridades operacionais.',
          code: `def prioritize_cve(cvss: float, in_kev: bool, internet_facing: bool) -> str:
    if in_kev and internet_facing:
        return "P0 - EMERGÊNCIA (48h)"
    if in_kev or (cvss >= 9.0 and internet_facing):
        return "P1 - CRÍTICA (7 dias)"
    if cvss >= 7.0:
        return "P2 - ALTA (30 dias)"
    return "P3 - MÉDIA/BAIXA (90 dias)"

print(prioritize_cve(7.8, in_kev=True, internet_facing=True))
print(prioritize_cve(9.8, in_kev=False, internet_facing=False))`,
        },
      ],
      advantages: [
        'Concentra o esforço limitado das equipas de sistemas e desenvolvimento nas falhas com maior probabilidade real de ataque.',
      ],
      limitations: [
        'Scans periódicos mensais deixam janelas cegas entre execuções se não forem complementados por agentes contínuos ou alertas de feeds CVE.',
      ],
      bestPractices: [
        'Usar scans autenticados em infraestrutura crítica e integrar scanners de dependências/containers diretamente no CI/CD.',
        'Medir a taxa de cumprimento de SLA por equipa e idade média das falhas críticas abertas.',
      ],
      enterpriseUseCases: [
        'Programas corporativos de Gestão Contínua de Exposição a Ameaças (CTEM).',
      ],
      relatedTechnologies: [
        { name: 'CISA KEV & FIRST EPSS', relationship: 'Fontes públicas gratuitas essenciais para priorização baseada em risco real.' },
      ],
      summary: [
        'Gerir vulnerabilidades eficazmente exige descoberta autenticada, priorização pelo risco real de exploração e validação rigorosa após correção.',
      ],
    },
    {
      id: 'mod16-cap05',
      number: '05',
      title: 'Avaliação e Gestão de Riscos de Segurança da Informação',
      subtitle: 'Metodologia ISO/IEC 27005, identificação de cenários de risco, matriz Inerente vs. Residual e Plano de Tratamento de Riscos.',
      definition: [
        'A gestão de riscos de segurança da informação (normatizada pela ISO/IEC 27005 e integrada na Cláusula 6.1 da ISO 27001) é o processo sistemático de identificar cenários em que ameaças exploram vulnerabilidades sobre ativos críticos, estimar a respetiva probabilidade e impacto, e decidir formalmente como tratar cada risco.',
      ],
      theory: [
        'Um risco não é apenas uma lista genérica como "vírus" ou "falha elétrica". Um cenário de risco bem formulado liga quatro elementos: Ativo/Processo + Ameaça + Vulnerabilidade existente + Consequência de Negócio (ex.: "Exfiltração da base de clientes por comprometimento de conta administrativa sem MFA").',
        'Calcula-se primeiro o Risco Inerente (ou bruto, assumindo ausência de controlos específicos), avaliam-se os controlos existentes e determina-se o Risco Residual. Se o risco residual ultrapassar o apetite ao risco definido pela Gestão, aplica-se uma das 4 opções de tratamento: Mitigar (implementar controlos), Transferir/Partilhar (seguro ciber ou outsourcing contratual), Evitar (descontinuar atividade insegura) ou Aceitar formalmente com assinatura executiva.',
      ],
      technicalDetails: [
        {
          id: 'mod16-cap05-sub01',
          title: 'Critérios de Aceitação e Escalas de Probabilidade × Impacto',
          content: [
            'Antes de avaliar qualquer sistema, a organização aprova critérios claros (ex.: escala 1–5 para Probabilidade e 1–5 para Impacto considerando financeiro, legal/RGPD, operacional e reputacional), assegurando avaliações consistentes entre avaliadores distintos.',
          ],
        },
        {
          id: 'mod16-cap05-sub02',
          title: 'Registo de Riscos (Risk Register) e Risk Owners',
          content: [
            'Cada risco deve ter um Risk Owner (gestor com autoridade orçamental e operacional — tipicamente Diretor de Área ou CIO, não apenas o analista técnico) responsável por acompanhar o Plano de Tratamento de Riscos (RTP).',
          ],
        },
        {
          id: 'mod16-cap05-sub03',
          title: 'Revisão Baseada em Eventos vs. Revisão Periódica',
          content: [
            'O registo de riscos revê-se anualmente em ciclo planeado e extraordinariamente sempre que ocorra incidente grave, entrada em produção de sistema crítico, fusão/aquisição ou alteração regulatória (ex.: NIS2).',
          ],
        },
      ],
      architecture: {
        description: [
          'Modelo de avaliação e tratamento de risco alinhado com a ISO/IEC 27005 ligando ativos, cenários e decisão executiva.',
        ],
        components: [
          {
            name: 'Escopo & Critérios de Risco',
            role: 'Define escalas de impacto/probabilidade e limiar de aceitação.',
            details: 'Alinhado ao apetite ao risco da Administração.',
          },
          {
            name: 'Risk Register & Matriz 5×5',
            role: 'Documenta risco inerente, controlos existentes e risco residual.',
            details: 'Permite comparação objetiva entre áreas distintas.',
          },
          {
            name: 'Plano de Tratamento (RTP)',
            role: 'Liga riscos acima do limiar a controlos concretos (ex.: Anexo A ISO 27001).',
            details: 'Define prazos, orçamento e métricas de redução de risco.',
          },
        ],
      },
      usageExamples: [
        'Estruturação de um Risk Register em YAML/JSON e cálculo automatizado de nível de risco inerente e residual.',
      ],
      codeExamples: [
        {
          title: 'Entrada Estruturada num Registo de Riscos ISO 27005 (YAML)',
          language: 'yaml',
          explanation:
            'Representação auditável de um cenário de risco desde o nível inerente até ao tratamento e risco residual aceite.',
          code: `risk_id: RSK-2026-014
asset: "ERP Financeiro & Repositórios de Backup"
threat_scenario: "Encriptação por ransomware via credencial VPN comprometida"
inherent_risk:
  likelihood: 4   # Elevada (1-5)
  impact: 5       # Catastrófico (1-5)
  score: 20       # Crítico
existing_controls:
  - "EDR ativo nos servidores"
  - "Backups noturnos em repositório Linux Hardened imutável"
treatment_decision: Mitigar
treatment_plan:
  action: "Impor MFA FIDO2 obrigatório na VPN e isolar rede de gestão"
  owner: "Responsável Infraestruturas"
  due_date: "2026-12-30"
residual_risk:
  likelihood: 2
  impact: 3
  score: 6        # Aceitável dentro do limiar (<= 8)`,
        },
        {
          title: 'Classificador de Matriz de Risco 5×5 (Python)',
          language: 'python',
          explanation:
            'Automatiza a classificação de severidade (Baixo, Médio, Alto, Crítico) e verifica se exige plano de tratamento obrigatório.',
          code: `def classify_risk(likelihood: int, impact: int) -> dict:
    score = likelihood * impact
    if score >= 15:
        level, action = "CRÍTICO", "Tratamento imediato obrigatório"
    elif score >= 9:
        level, action = "ALTO", "Plano de tratamento com prazo definido"
    elif score >= 5:
        level, action = "MÉDIO", "Monitorizar e mitigar se custo-benefício favorável"
    else:
        level, action = "BAIXO", "Elegível para aceitação formal"
    return {"score": score, "level": level, "governance_action": action}

print("Inerente (4x5):", classify_risk(4, 5))
print("Residual (2x3):", classify_risk(2, 3))`,
        },
      ],
      advantages: [
        'Justifica investimentos de segurança perante a Gestão com base em redução mensurável de impacto financeiro e operacional.',
      ],
      limitations: [
        'Avaliações puramente qualitativas podem sofrer subjetividade se os critérios de impacto e probabilidade não estiverem bem ancorados em exemplos reais.',
      ],
      bestPractices: [
        'Ligar sempre cada risco tratado aos controlos selecionados na Declaração de Aplicabilidade (SoA) da ISO 27001.',
        'Garantir assinatura formal do Risk Owner em qualquer aceitação de risco médio/alto.',
      ],
      enterpriseUseCases: [
        'Avaliações anuais de risco do SGSI e análises prévias de risco de novos sistemas críticos.',
      ],
      relatedTechnologies: [
        { name: 'ISO/IEC 27005 & FAIR', relationship: 'Norma qualitativa/semi-quantitativa de gestão de risco e modelo quantitativo financeiro FAIR.' },
      ],
      summary: [
        'A gestão de riscos orienta todas as decisões de segurança, equilibrando impacto de negócio, custo dos controlos e risco residual aceitável.',
      ],
    },
    {
      id: 'mod16-cap06',
      number: '06',
      title: 'Gestão de Identidades, Acessos e Privilégios (IAM, PAM e Zero Trust)',
      subtitle: 'Ciclo Joiner-Mover-Leaver, Menor Privilégio, MFA resistente a phishing, acesso privilegiado Just-in-Time e recertificação.',
      definition: [
        'A gestão de identidades e acessos (IAM — Identity and Access Management) e de acessos privilegiados (PAM — Privileged Access Management) assegura que apenas identidades humanas e não-humanas devidamente autenticadas acedem aos recursos estritamente necessários para a sua função, pelo tempo necessário.',
      ],
      theory: [
        'A identidade tornou-se o principal perímetro de segurança em ambientes híbridos e cloud. Controlos falhos no ciclo de vida de acessos deixam contas órfãs de ex-colaboradores (*Leavers*) ativas durante meses ou acumulam permissões excessivas após mudanças de departamento (*Movers*).',
        'O Princípio do Menor Privilégio (PoLP) e a Segregação de Funções (SoD) impedem que um único utilizador crie e aprove pagamentos ou manipule código e logs de auditoria. Para administradores, contas dedicadas separadas do e-mail diário, cofre de senhas e elevação Just-in-Time (JIT) substituem privilégios permanentes (*Zero Standing Privileges*).',
        'Finalmente, MFA resistente a phishing (FIDO2/WebAuthn) protege contra ataques AiTM (*Adversary-in-the-Middle*) que intercetam códigos SMS ou notificações push simples.',
      ],
      technicalDetails: [
        {
          id: 'mod16-cap06-sub01',
          title: 'Automatização do Ciclo Joiner-Mover-Leaver (JML) via RH',
          content: [
            'Ligar o sistema de Recursos Humanos ao diretório de identidades (SCIM / provisionamento automático) garante que a desativação de um colaborador no RH revoga automaticamente acessos ao IdP, VPN e aplicações SaaS no mesmo dia.',
          ],
        },
        {
          id: 'mod16-cap06-sub02',
          title: 'Controlo de Contas Privilegiadas (PAM) e Identidades Não-Humanas',
          content: [
            'Contas de serviço, API tokens e *Service Principals* em CI/CD devem ter rotação automática de segredos, escopo restrito e zero permissões interativas, evitando segredos estáticos partilhados entre administradores.',
          ],
        },
        {
          id: 'mod16-cap06-sub03',
          title: 'Revisões Periódicas de Acessos (Access Recertification)',
          content: [
            'A cada trimestre (para acessos privilegiados/financeiros) ou semestre (para acessos gerais), os responsáveis de área revisam e aprovam explicitamente a continuidade de cada acesso — evidência crítica em auditorias ISO 27001.',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura integrada de governação de identidades ligando origem RH, IdP central (SSO/MFA), cofre PAM e revisão contínua.',
        ],
        components: [
          {
            name: 'HR System -> IdP (SSO / MFA)',
            role: 'Fonte autoritativa de identidades e autenticação forte centralizada.',
            details: 'Imposição de Conditional Access (dispositivo gerido + MFA FIDO2).',
          },
          {
            name: 'PAM Vault & JIT Elevation',
            role: 'Gravação de sessões administrativas e elevação temporária sob aprovação.',
            details: 'Elimina privilégios permanentes de Domain Admin / Cloud Owner.',
          },
          {
            name: 'IGA / Access Review Engine',
            role: 'Deteção de conflitos SoD, contas dormentes e recertificação periódica.',
            details: 'Gera relatórios auditáveis de conformidade de acessos.',
          },
        ],
      },
      usageExamples: [
        'Auditoria automatizada de contas inativas, privilégios excessivos e política declarativa de acesso condicional.',
      ],
      codeExamples: [
        {
          title: 'Política Zero-Trust de Acesso Condicional e PAM (YAML)',
          language: 'yaml',
          explanation:
            'Especifica requisitos obrigatórios para contas administrativas e bloqueio automático de contas sem atividade.',
          code: `iam_controls:
  privileged_accounts:
    require_separate_admin_account: true
    mfa_method: "FIDO2_WebAuthn"
    standing_privileges: false
    jit_max_duration_minutes: 120
    session_recording: true
  lifecycle_hygiene:
    disable_inactive_accounts_after_days: 45
    leaver_revocation_sla_hours: 2
    access_review_frequency_days: 90`,
        },
        {
          title: 'Deteção de Contas Dormentes e Violações de Segregação de Funções (Python)',
          language: 'python',
          explanation:
            'Script de auditoria IAM para identificar contas ativas sem login há mais de 45 dias e utilizadores com papéis incompatíveis.',
          code: `accounts = [
    {"user": "ana.silva", "days_inactive": 4, "roles": ["dev_reader"]},
    {"user": "ex.consultor", "days_inactive": 92, "roles": ["vpn_user"]},
    {"user": "carlos.fin", "days_inactive": 2, "roles": ["payment_creator", "payment_approver"]},
]

for acc in accounts:
    if acc["days_inactive"] > 45:
        print(f"[IAM-ALERT] Conta dormente (>45d): {acc['user']} ({acc['days_inactive']} dias)")
    if {"payment_creator", "payment_approver"}.issubset(set(acc["roles"])):
        print(f"[SOD-VIOLATION] Conflito de Segregação de Funções em: {acc['user']}")`,
        },
      ],
      advantages: [
        'Previne o vetor número um de intrusões modernas (abuso de credenciais válidas e contas privilegiadas excessivas).',
      ],
      limitations: [
        'Implementar SoD e JIT sem mapear previamente processos de negócio pode gerar bloqueios operacionais urgentes em incidentes.',
      ],
      bestPractices: [
        'Manter contas de emergência (*break-glass*) isoladas da federação cloud, protegidas com MFA físico em cofre e monitorização imediata em SIEM.',
        'Integrar todas as aplicações corporativas ao SSO corporativo (OIDC/SAML) em vez de manter passwords locais isoladas.',
      ],
      enterpriseUseCases: [
        'Projetos de conformidade ISO 27001 (A.5.15–A.5.18 / A.8.2–A.8.5), DORA e auditorias financeiras SOX.',
      ],
      relatedTechnologies: [
        { name: 'OIDC / SAML 2.0 / SCIM / CyberArk / Entra PIM', relationship: 'Protocolos e soluções padrão de federação e acesso privilegiado.' },
      ],
      summary: [
        'Controlar identidades exige automatizar entradas e saídas (JML), aplicar menor privilégio e JIT, exigir MFA forte e auditar acessos periodicamente.',
      ],
    },
    {
      id: 'mod16-cap07',
      number: '07',
      title: 'Avaliação da Eficácia de Controlos de Segurança e Métricas (KPI/KRI)',
      subtitle: 'Desenho vs. eficácia operacional, testes técnicos de validação, indicadores de desempenho (KPI) e risco (KRI).',
      definition: [
        'Avaliar a eficácia dos controlos consiste em verificar de forma objetiva e periódica não apenas se um controlo de segurança existe no papel (*Design Effectiveness*), mas se funciona consistentemente na prática (*Operating Effectiveness*) e reduz efetivamente o risco para o qual foi criado.',
      ],
      theory: [
        'Muitas falhas graves ocorrem em empresas com todos os controlos "implementados" no papel: a ferramenta de backup está instalada mas os jobs falham há 3 semanas; o EDR existe mas 15% dos servidores estão sem agente; a regra de firewall foi desenhada mas uma exceção temporária abriu `0.0.0.0/0`.',
        'Para medir eficácia combinam-se verificações por amostragem (revisão de tickets de onboarding/offboarding, logs de aprovação de mudanças), validação técnica contínua (BAS — Breach and Attack Simulation, Purple Teaming e Penetration Testing anual) e indicadores quantitativos: KPIs (desempenho do controlo, ex.: 99,2% de endpoints com EDR saudável) e KRIs (indicadores precoces de risco, ex.: subida no tempo médio de patching).',
      ],
      technicalDetails: [
        {
          id: 'mod16-cap07-sub01',
          title: 'Taxonomia de Controlos: Preventivos, Detetivos e Corretivos',
          content: [
            'Controlos preventivos evitam o evento (MFA, Firewall, Hardening); detetivos descobrem-no rapidamente (SIEM, FIM, auditoria); corretivos recuperam e limitam dano (EDR isolation, Backups imutáveis). A avaliação de eficácia verifica se as três camadas funcionam em conjunto.',
          ],
        },
        {
          id: 'mod16-cap07-sub02',
          title: 'Validação Contínua com BAS, Purple Teaming e Pentesting',
          content: [
            'Simular técnicas reais MITRE ATT&CK num ambiente controlado comprova se os alertas esperados realmente disparam no SIEM e se as regras de bloqueio do EDR e DLP atuam como desenhado.',
          ],
        },
        {
          id: 'mod16-cap07-sub03',
          title: 'Construção de Scorecard de Segurança para Gestão',
          content: [
            'Transformar dados técnicos em 6–8 KPIs/KRIs com metas definidas (Verde/Amarelo/Vermelho) permite à Direção acompanhar tendências trimestrais em reuniões de Revisão pela Gestão do SGSI.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo de validação contínua de controlos cruzando telemetria automática, amostragem documental e testes ofensivos controlados.',
        ],
        components: [
          {
            name: 'Continuous Control Monitoring (CCM)',
            role: 'Recolhe métricas automáticas de cobertura EDR, patching, MFA e backups.',
            details: 'Deteta degradação de controlos antes da auditoria anual.',
          },
          {
            name: 'Assurance Testing (Pentest / Purple Team)',
            role: 'Testa resistência real de aplicações, redes e deteções SOC.',
            details: 'Gera relatórios técnicos com provas de conceito e reteste.',
          },
          {
            name: 'Dashboard KPI / KRI & Planos de Ação',
            role: 'Compara valores reais contra limiares definidos e abre desvios no SGSI.',
            details: 'Alimenta a Cláusula 9.1 da ISO 27001.',
          },
        ],
      },
      usageExamples: [
        'Definição de scorecard mensal de eficácia de controlos com metas numéricas e alertas de desvio.',
      ],
      codeExamples: [
        {
          title: 'Definição de Métricas KPI/KRI de Eficácia de Controlos (YAML)',
          language: 'yaml',
          explanation:
            'Modelo de métricas auditáveis exigido pela Cláusula 9.1 da ISO 27001 para comprovar eficácia contínua.',
          code: `security_metrics:
  - id: KPI-EDR-01
    name: "Cobertura de EDR ativo nos ativos elegíveis"
    target: ">= 98%"
    warning_threshold: "< 95%"
    source: "Consola EDR vs. Inventário CMDB"
    frequency: weekly

  - id: KPI-VULN-02
    name: "Vulnerabilidades Críticas remediadas dentro do SLA (7 dias)"
    target: ">= 95%"
    warning_threshold: "< 90%"
    source: "Plataforma Vulnerability Management"
    frequency: monthly

  - id: KRI-PHISH-01
    name: "Taxa de cliques em campanhas de simulação de phishing"
    target: "<= 4%"
    warning_threshold: "> 8%"
    source: "Plataforma Security Awareness"
    frequency: quarterly`,
        },
        {
          title: 'Avaliador Automático de Conformidade de Scorecard (Python)',
          language: 'python',
          explanation:
            'Avalia leituras operacionais contra metas mínimas e sinaliza controlos que requerem ação corretiva.',
          code: `scorecard = [
    {"metric": "Cobertura EDR (%)", "actual": 96.4, "target": 98.0, "op": ">="},
    {"metric": "MFA em Contas Admin (%)", "actual": 100.0, "target": 100.0, "op": ">="},
    {"metric": "Restauros Backup Testados c/ Sucesso (%)", "actual": 100.0, "target": 99.0, "op": ">="},
]

for m in scorecard:
    ok = m["actual"] >= m["target"]
    status = "EFICAZ" if ok else "DESVIO (Abrir Ação Corretiva)"
    print(f"[{status}] {m['metric']}: atual={m['actual']}% | meta>={m['target']}%")`,
        },
      ],
      advantages: [
        'Substitui perceções subjetivas de segurança por provas métricas contínuas da eficácia real dos investimentos.',
      ],
      limitations: [
        'Métricas mal desenhadas podem incentivar comportamentos artificiais (Lei de Goodhart) se não forem validadas por testes independentes.',
      ],
      bestPractices: [
        'Combinar sempre métricas quantitativas de cobertura com testes práticos de eficácia (ex.: testar se o alerta realmente dispara).',
      ],
      enterpriseUseCases: [
        'Comités mensais de Segurança da Informação e preparação de evidências para a Cláusula 9.1 da ISO 27001.',
      ],
      relatedTechnologies: [
        { name: 'NIST SP 800-55 / CIS Controls', relationship: 'Guias de referência para definição de métricas de segurança da informação.' },
      ],
      summary: [
        'Um controlo só é eficaz quando funciona continuamente na operação e passa testes objetivos através de KPIs, KRIs e validações técnicas.',
      ],
    },
    {
      id: 'mod16-cap08',
      number: '08',
      title: 'Gestão do SGSI, Políticas Internas e Certificação ISO/IEC 27001:2022',
      subtitle: 'Cláusulas 4–10, ciclo PDCA, os 93 controlos do Anexo A, Declaração de Aplicabilidade (SoA), políticas e auditorias.',
      definition: [
        'O Sistema de Gestão de Segurança da Informação (SGSI), especificado pela norma internacional ISO/IEC 27001:2022, é o conjunto estruturado de políticas, processos, papéis, controlos e ciclos de melhoria contínua (PDCA) que permitem gerir e proteger sistematicamente os ativos de informação de uma organização.',
      ],
      theory: [
        'A norma divide-se em duas partes complementares: as Cláusulas 4 a 10 (requisitos obrigatórios do sistema de gestão: Contexto, Liderança, Planeamento e Riscos, Suporte, Operação, Avaliação de Desempenho e Melhoria Contínua) e o Anexo A (catálogo de referência com 93 controlos agrupados em 4 temas na edição 2022: 37 Organizacionais, 8 de Pessoas, 14 Físicos e 34 Tecnológicos).',
        'A Declaração de Aplicabilidade (SoA — Statement of Applicability) é o documento central que liga a análise de riscos ao Anexo A, justificando por escrito quais os controlos aplicáveis, se estão implementados e porque é que algum controlo foi eventualmente excluído.',
        'A governação documental segue uma hierarquia clara: Políticas de alto nível (aprovadas pela Direção, estáveis), Normas/Standards técnicos (requisitos obrigatórios concretos, ex.: tamanho mínimo de chaves) e Procedimentos/Runbooks operacionais (passo a passo detalhado).',
      ],
      technicalDetails: [
        {
          id: 'mod16-cap08-sub01',
          title: 'Estrutura de Cláusulas 4–10 e Ciclo PDCA na Prática',
          content: [
            'Plan (4–6): definir âmbito, partes interessadas, riscos e objetivos. Do (7–8): formar equipas, gerir documentação e operar controlos. Check (9): medir KPIs, conduzir auditorias internas e Revisão pela Gestão. Act (10): tratar não-conformidades e melhorar continuamente.',
          ],
        },
        {
          id: 'mod16-cap08-sub02',
          title: 'Preparação de Evidências e Participação em Auditorias',
          content: [
            'Em auditorias internas ou externas (Stage 1 documental e Stage 2 de conformidade operacional), o auditor procura provas objetivas datadas e consistentes: atas de revisão de acessos, relatórios de scans com remediação, logs de testes de DR, registos de formação e atas de Revisão pela Gestão.',
          ],
        },
        {
          id: 'mod16-cap08-sub03',
          title: 'Definição, Revisão e Implementação de Políticas e Normas Internas',
          content: [
            'Políticas bem escritas são curtas, compreensíveis para colaboradores não técnicos, definem papéis claros e têm ciclo anual de revisão com registo de leitura e aceitação formal por todos os trabalhadores.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo PDCA da norma ISO/IEC 27001:2022 articulando governação executiva, gestão de riscos, controlos do Anexo A e auditorias.',
        ],
        diagramId: 'isms-iso27001-pdca',
        components: [
          {
            name: 'Política de Segurança & SoA',
            role: 'Compromisso formal da Gestão e mapa oficial dos 93 controlos Anexo A.',
            details: 'Documentos âncora exigidos na auditoria Stage 1.',
          },
          {
            name: 'Repositório de Evidências Auditáveis',
            role: 'Coleção organizada por controlo e trimestre de registos objetivos.',
            details: 'Evita correrias de última hora antes da auditoria anual de acompanhamento.',
          },
          {
            name: 'Programa de Auditoria Interna & Gestão de NCs',
            role: 'Identifica lacunas antes do auditor certificador e rastreia causas raiz.',
            details: 'Sustenta a melhoria contínua exigida na Cláusula 10.',
          },
        ],
      },
      usageExamples: [
        'Mapeamento estruturado de controlos ISO 27001:2022 na SoA com ligação direta ao proprietário e evidência objetiva.',
      ],
      codeExamples: [
        {
          title: 'Excerto Estruturado de Statement of Applicability — ISO 27001:2022 (YAML)',
          language: 'yaml',
          explanation:
            'Mostra como ligar cada controlo do Anexo A (2022) à sua justificação de risco, estado real e evidência de auditoria.',
          code: `iso27001_2022_soa:
  - control: "A.5.15 Controlo de acessos"
    theme: Organizacional
    applicable: true
    justification: "Necessário para proteger dados corporativos e cumprir risco RSK-014"
    status: Implementado
    owner: "Responsável IAM & Segurança"
    audit_evidence: "Política IAM v3.1 + Relatório trimestral de recertificação Q4"

  - control: "A.8.8 Gestão de vulnerabilidades técnicas"
    theme: Tecnologico
    applicable: true
    justification: "Mitiga exploração de CVEs em servidores, endpoints e cloud"
    status: Implementado
    owner: "Equipa SecOps"
    audit_evidence: "Relatórios semanais de scan + Dashboard SLA em Jira"

  - control: "A.8.13 Cópia de segurança da informação"
    theme: Tecnologico
    applicable: true
    justification: "Garante recuperação pós-incidente e continuidade"
    status: Implementado
    owner: "Equipa Infraestrutura"
    audit_evidence: "Logs de backup imutável + Ata do teste trimestral de restauro"`,
        },
        {
          title: 'Checklist Automatizado de Evidências Pré-Auditoria ISO 27001 (Python)',
          language: 'python',
          explanation:
            'Valida rapidamente quais os pacotes de evidência obrigatórios do SGSI já estão recolhidos antes da auditoria externa.',
          code: `required_evidences = {
    "Cláusula 6.1 - Risk Register & RTP atualizados": True,
    "Cláusula 6.1.3 - SoA assinada (ISO 27001:2022)": True,
    "Cláusula 9.2 - Relatório Auditoria Interna anual": True,
    "Cláusula 9.3 - Ata de Revisão pela Gestão": False,  # pendente!
    "Anexo A.8.8 - Evidência de scans e remediação": True,
}

missing = [k for k, ok in required_evidences.items() if not ok]
print(f"Prontidão Auditoria: {len(required_evidences) - len(missing)}/{len(required_evidences)} itens completos")
if missing:
    print("Pendentes críticos:", missing)`,
        },
      ],
      advantages: [
        'Fornece linguagem comum reconhecida globalmente por clientes, reguladores e parceiros, elevando confiança comercial e maturidade interna.',
      ],
      limitations: [
        'Tratar a ISO 27001 como um mero exercício burocrático de "papéis" sem integração operacional cria falsa sensação de segurança.',
      ],
      bestPractices: [
        'Recolher evidências de forma contínua ao longo do ano (ex.: pastas trimestrais por controlo) em vez de na semana anterior à auditoria.',
        'Garantir envolvimento ativo da Gestão de Topo na Revisão pela Gestão (Cláusula 9.3) com decisões orçamentais e de risco documentadas.',
      ],
      enterpriseUseCases: [
        'Obtenção inicial, auditorias anuais de acompanhamento e recertificação trienal ISO/IEC 27001:2022.',
      ],
      relatedTechnologies: [
        { name: 'ISO/IEC 27002:2022', relationship: 'Guia detalhado de implementação para cada um dos 93 controlos do Anexo A.' },
      ],
      summary: [
        'O SGSI (ISO 27001:2022) une estratégia de risco, políticas claras, 93 controlos do Anexo A, evidências objetivas e melhoria contínua PDCA.',
      ],
    },
    {
      id: 'mod16-cap09',
      number: '09',
      title: 'Risco de Fornecedores (TPRM), Cloud e Security by Design em Projetos',
      subtitle: 'Avaliação de terceiros e serviços SaaS/Cloud, responsabilidade partilhada, Threat Modeling e portões de segurança em novos projetos.',
      definition: [
        'A gestão de risco da cadeia de fornecimento (TPRM — Third-Party Risk Management) e a segurança por desenho (*Security by Design*) asseguram que nem a contratação de fornecedores/cloud externos nem o lançamento de novos projetos internos introduzem riscos ocultos ou vulnerabilidades estruturais.',
      ],
      theory: [
        'Organizações modernas dependem fortemente de serviços SaaS, IaaS/PaaS e parceiros com acesso a dados ou redes. A avaliação de fornecedores classifica o terceiro por criticidade (que dados trata? acede à rede interna? é crítico para a operação?), exige evidências independentes (ISO 27001, SOC 2 Type II, CSA STAR, pentest executivo) e incorpora cláusulas de segurança, notificação de incidentes (24–48h) e direito de auditoria em contrato.',
        'Na Cloud pública aplica-se o Modelo de Responsabilidade Partilhada: o fornecedor protege a infraestrutura física (*Security OF the Cloud*), mas o cliente continua totalmente responsável por configurações IAM, buckets S3/Blob privados, encriptação, patching de VMs e dados (*Security IN the Cloud*).',
        'Para novos projetos e aplicações, integrar Segurança desde a fase de desenho (*Threat Modeling* STRIDE, revisão de arquitetura, requisitos mínimos de autenticação e logs) evita retrabalho caríssimo após o go-live.',
      ],
      technicalDetails: [
        {
          id: 'mod16-cap09-sub01',
          title: 'Ciclo TPRM: Onboarding, Cláusulas e Reavaliação Contínua',
          content: [
            'Antes de ligar um novo SaaS ou fornecedor: 1) Classificar o risco do fornecedor; 2) Aplicar questionário de segurança proporcionado (CAIQ / SIG Lite) e verificar certificações; 3) Registar riscos residuais e cláusulas de SLA/RGPD (DPA); 4) Reavaliar anualmente fornecedores críticos.',
          ],
        },
        {
          id: 'mod16-cap09-sub02',
          title: 'Modelo de Responsabilidade Partilhada Cloud (IaaS vs. PaaS vs. SaaS)',
          content: [
            'Mesmo em SaaS (ex.: M365, Salesforce, Workday), a empresa cliente é responsável por: configurar SSO/MFA, gerir acessos e permissões internas, ativar logs de auditoria, configurar retenção/DLP e proteger dispositivos dos utilizadores.',
          ],
        },
        {
          id: 'mod16-cap09-sub03',
          title: 'Security Gates no Ciclo de Projetos (Pré-Go-Live Sign-Off)',
          content: [
            'Todo o novo projeto deve passar por checklist de arquitetura segura, verificação de dependências/containers sem CVEs críticos, teste de penetração (para exposição externa/dados sensíveis) e integração de logs no SIEM antes de ir para produção.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo de aprovação segura para novos projetos e contratação de fornecedores/serviços cloud externos.',
        ],
        components: [
          {
            name: 'TPRM Intake & Scoring',
            role: 'Triagem inicial de dados partilhados, acessos e criticidade do parceiro.',
            details: 'Define nível de due diligence exigida antes da adjudicação.',
          },
          {
            name: 'Security Architecture Review',
            role: 'Análise de fluxos de dados, autenticação, encriptação e Threat Modeling.',
            details: 'Identifica falhas de desenho antes da fase de codificação.',
          },
          {
            name: 'Go-Live Security Gate',
            role: 'Validação de pentest, secrets management, backups e logging SIEM.',
            details: 'Emite parecer formal (Aprovado / Condicionado / Rejeitado).',
          },
        ],
      },
      usageExamples: [
        'Checklist estruturado de aprovação de segurança para novos projetos e avaliação de fornecedores Cloud/SaaS.',
      ],
      codeExamples: [
        {
          title: 'Template de Avaliação de Segurança de Novo Projeto / Fornecedor Cloud (YAML)',
          language: 'yaml',
          explanation:
            'Critérios objetivos utilizados pela equipa de Cibersegurança em pareceres de novos projetos e contratação SaaS.',
          code: `security_review_gate:
  project_or_vendor: "Portal Clientes SaaS X"
  data_classification: "Confidencial (PII Clientes)"
  vendor_assurance:
    iso27001_valid: true
    soc2_type2_reviewed: true
    dpa_rgpd_signed: true
    incident_notification_sla_hours: 24
  technical_requirements:
    sso_oidc_saml_enabled: true
    mfa_enforced: true
    tls_1_2_or_higher: true
    audit_logs_exported_to_siem: true
    backup_tested: true
  decision: "APROVADO_COM_REVISAO_ANUAL"`,
        },
        {
          title: 'Calculadora Rápida de Tier de Risco de Fornecedor (Python)',
          language: 'python',
          explanation:
            'Determina automaticamente o nível de exigência de auditoria consoante o acesso a dados sensíveis e impacto operacional.',
          code: `def vendor_tier(handles_pii: bool, network_access: bool, business_critical: bool) -> str:
    if (handles_pii and business_critical) or network_access:
        return "TIER 1 (Crítico) -> Exige SOC 2/ISO 27001, Questionário completo e revisão anual"
    if handles_pii or business_critical:
        return "TIER 2 (Elevado) -> Exige DPA, Questionário padrão e revisão bienal"
    return "TIER 3 (Baixo) -> Checklist simplificado e termos padrão"

print(vendor_tier(handles_pii=True, network_access=False, business_critical=True))
print(vendor_tier(handles_pii=False, network_access=False, business_critical=False))`,
        },
      ],
      advantages: [
        'Evita surpresas contratuais após incidentes em fornecedores e reduz o custo de corrigir falhas arquiteturais após lançamento.',
      ],
      limitations: [
        'Processos de TPRM excessivamente lentos podem incentivar áreas de negócio a contratar serviços SaaS sem avisar (*Shadow SaaS*).',
      ],
      bestPractices: [
        'Integrar a equipa de Cibersegurança logo na fase de compras (*Procurement*) e kick-off de projetos.',
        'Manter catálogo atualizado de fornecedores críticos com datas de validade das respetivas certificações.',
      ],
      enterpriseUseCases: [
        'Conformidade com controlos A.5.19–A.5.23 da ISO 27001:2022 (Fornecedores e Cloud) e requisitos DORA/NIS2.',
      ],
      relatedTechnologies: [
        { name: 'CSA CAIQ / Shared Assessments SIG / STRIDE', relationship: 'Questionários padrão para avaliação cloud/terceiros e metodologia de modelação de ameaças.' },
      ],
      summary: [
        'A segurança estende-se fora do perímetro através de due diligence rigorosa de fornecedores/cloud e integração precoce de requisitos em novos projetos.',
      ],
    },
    {
      id: 'mod16-cap10',
      number: '10',
      title: 'Cultura de Segurança, Sensibilização e Threat Intelligence Contínua',
      subtitle: 'Programas de formação por perfil, simulações de phishing construtivas, monitorização de ameaças e melhoria contínua.',
      definition: [
        'A cultura de cibersegurança combina ações contínuas de sensibilização e capacitação prática dos colaboradores com o acompanhamento sistemático da evolução de ameaças, vulnerabilidades e boas práticas de mercado para propor melhorias proativas à organização.',
      ],
      theory: [
        'Mais de 70% dos incidentes graves começam por engenharia social, erro humano ou reutilização de credenciais. Programas eficazes abandonam palestras anuais aborrecidas e culpabilização punitiva (*name and shame*), apostando em micro-formações contínuas adaptadas ao risco de cada área: Financeiro (fraude BEC/faturas falsas), RH (anexos maliciosos em currículos), Programadores (OWASP Top 10 e segredos) e Gestão (tomada de decisão em crise).',
        'Simulações periódicas de phishing servem como treino seguro e termómetro comportamental, reforçando o hábito de reportar e-mails suspeitos num botão dedicado ("Report Phish").',
        'Paralelamente, o acompanhamento contínuo de Threat Intelligence (boletins de CERT/CSIRTs nacionais como o CNCS, alertas CISA, relatórios de grupos ransomware e novas TTPs) permite antecipar ataques antes de atingirem a empresa, convertendo notícias em ações concretas: verificar exposição a novos CVEs, criar novas deteções e atualizar políticas.',
      ],
      technicalDetails: [
        {
          id: 'mod16-cap10-sub01',
          title: 'Sensibilização Segmentada por Perfil e Cultura Não-Punitiva',
          content: [
            'Recompensar e agradecer a quem reporta rapidamente um clique acidental ou e-mail suspeito reduz drasticamente o tempo de deteção. O erro comunicado em 5 minutos evita uma crise de ransomware horas depois.',
          ],
        },
        {
          id: 'mod16-cap10-sub02',
          title: 'Ciclo Operacional de Threat Intelligence (Recolha -> Ação)',
          content: [
            'Ler boletins sem agir não gera valor. Cada alerta relevante de Threat Intelligence deve passar por triagem rápida: "Temos esta tecnologia? As nossas regras SIEM/EDR detetam esta técnica (TTP)? Precisamos de avisar os colaboradores ou aplicar mitigação urgente?".',
          ],
        },
        {
          id: 'mod16-cap10-sub03',
          title: 'Propostas Proativas de Melhoria e Benchmarking de Boas Práticas',
          content: [
            'Acompanhar evoluções de referenciais (NIST CSF 2.0, CIS Controls v8, ISO 27001/27002, regulação NIS2) alimenta roadmaps anuais com iniciativas de alto retorno como adoção de Passkeys/FIDO2, proteção DMARC/BIMI ou revisão de retenção de dados.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ligação entre fontes externas de inteligência de ameaças, ações de sensibilização humana e melhorias técnicas contínuas.',
        ],
        components: [
          {
            name: 'Security Awareness & Phishing Lab',
            role: 'Treinos curtos mensais, campanhas segmentadas e botão de reporte.',
            details: 'Mede taxa de reporte positivo além da taxa de clique.',
          },
          {
            name: 'CTI Feeds (CNCS / CISA / Vendor Advisories)',
            role: 'Monitorização diária de campanhas ativas e vulnerabilidades zero-day.',
            details: 'Traduz avisos externos em verificações de inventário internas.',
          },
          {
            name: 'Backlog de Melhoria Contínua',
            role: 'Registo priorizado de propostas técnicas e organizacionais.',
            details: 'Apresentado regularmente em comités de segurança e SGSI.',
          },
        ],
      },
      usageExamples: [
        'Estruturação de plano anual de sensibilização por perfil e fluxo de processamento de boletins de Threat Intelligence.',
      ],
      codeExamples: [
        {
          title: 'Plano Anual Segmentado de Sensibilização & Métricas de Cultura (YAML)',
          language: 'yaml',
          explanation:
            'Exemplo prático de programa anual adaptado às ameaças específicas de cada departamento da empresa.',
          code: `awareness_program:
  general_all_staff:
    cadence: quarterly
    topics: ["Phishing & MFA Fatigue", "Classificação de Informação", "Reportar Incidentes"]
  targeted_tracks:
    finance_procurement:
      focus: "Business Email Compromise (BEC) e validação por 2º canal de alteração de IBAN"
    software_engineering:
      focus: "OWASP Top 10, gestão de segredos e revisão segura de dependências"
    leadership_board:
      focus: "Exercício Tabletop de crise ransomware e responsabilidades legais NIS2/RGPD"
  culture_kpis:
    phish_report_rate_target: ">= 40%"
    training_completion_sla: "100% em 30 dias"`,
        },
        {
          title: 'Triagem Automatizada de Boletim Threat Intelligence vs. Inventário (Python)',
          language: 'python',
          explanation:
            'Cruza um alerta externo de nova vulnerabilidade/ameaça com o inventário local de tecnologias para disparar avaliação imediata.',
          code: `company_stack = {"fortios", "exchange_online", "postgresql", "linux_ubuntu"}
advisories = [
    {"id": "ADV-2026-101", "product": "fortios", "severity": "CRITICAL", "exploited": True},
    {"id": "ADV-2026-102", "product": "legacy_ftp_x", "severity": "HIGH", "exploited": False},
]

for adv in advisories:
    impacted = adv["product"] in company_stack
    action = "AÇÃO IMEDIATA: Verificar versão e regras SIEM" if impacted else "Não aplicável ao inventário"
    print(f"{adv['id']} ({adv['product']}) -> Afetado={impacted} | {action}")`,
        },
      ],
      advantages: [
        'Transforma os colaboradores de "elo mais fraco" numa rede ativa de deteção precoce e mantém a empresa um passo à frente das ameaças emergentes.',
      ],
      limitations: [
        'Campanhas repetitivas ou punitivas geram desinteresse ou ocultação de erros pelos utilizadores.',
      ],
      bestPractices: [
        'Medir não só quantas pessoas clicaram num phishing simulado, mas sobretudo quantas reportaram rapidamente à equipa de Segurança.',
        'Publicar internamente boletins curtos e práticos sempre que surjam campanhas ativas dirigidas ao setor.',
      ],
      enterpriseUseCases: [
        'Cumprimento do controlo ISO 27001 A.6.3 (Consciencialização, educação e formação) e A.5.7 (Threat Intelligence).',
      ],
      relatedTechnologies: [
        { name: 'MISP / OpenCTI / Phishing Simulation Platforms', relationship: 'Plataformas de partilha de indicadores de ameaça (IoCs) e treino de utilizadores.' },
      ],
      summary: [
        'Segurança sustentável depende tanto de pessoas sensibilizadas e motivadas a reportar incidentes como da evolução contínua guiada por Threat Intelligence.',
      ],
    },
  ],
};
