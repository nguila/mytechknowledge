import { ChapterEnrichmentMap } from './types';

export const enrichM17: ChapterEnrichmentMap = {
  'mod17-cap01': {
    extraSubtopics: [
      {
        id: 'mod17-cap01-ext01',
        title: 'Controlo de Aplicações (AppLocker / WDAC) e Bloqueio de Living-off-the-Land',
        content: [
          'Mesmo com antivírus atualizado, atacantes abusam de binários legítimos assinados do Windows (*LOLBins* como `mshta.exe`, `certutil.exe`, `rundll32.exe` ou `bitsadmin.exe`) para descarregar cargas sem depositar malware clássico em disco.',
          'Aplicar políticas *Windows Defender Application Control (WDAC)* ou AppLocker impede que utilizadores comuns executem binários fora de `Program Files` e `Windows`, travando payloads em `%APPDATA%` ou `%TEMP%`.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria Rápida de Regras AppLocker / Execução PowerShell Restrita (PowerShell)',
        language: 'powershell',
        code: `# Verificar políticas AppLocker ativas e modo de linguagem PowerShell
Get-AppLockerPolicy -Effective | Format-List
$ExecutionContext.SessionState.LanguageMode`,
        explanation:
          'Permite confirmar se políticas de controlo aplicacional e `ConstrainedLanguageMode` estão efetivas nos endpoints.',
      },
    ],
    comparisonTable: {
      title: 'Camadas de Segurança em Endpoints e Redes Híbridas',
      headers: ['Controlo', 'O que Protege', 'Exemplo Prático'],
      rows: [
        ['802.1X / NAC', 'Camada física e Wi-Fi corporativa', 'Dispositivo desconhecido cai em VLAN isolada/quarentena'],
        ['Firewall Host + Microssegmentação', 'Tráfego lateral L3/L4 entre estações', 'Bloqueio SMB 445 e WinRM entre postos de utilizador'],
        ['Defender ASR + WDAC', 'Comportamento e execução de processos', 'Impedir Word/Excel de lançar PowerShell ou ler LSASS'],
      ],
    },
    callouts: [
      {
        variant: 'best-practice',
        title: 'Implementação Faseada de Regras ASR e WDAC',
        content:
          'Implemente sempre novas regras ASR e WDAC primeiro em modo Audit por 15 a 30 dias e analise os eventos no Sentinel/Defender para criar exclusões assinadas antes de ativar o modo Block.',
      },
    ],
  },

  'mod17-cap02': {
    extraSubtopics: [
      {
        id: 'mod17-cap02-ext01',
        title: 'Hardening de Linux Corporativo (sysctl, SSH, sudo e SELinux/AppArmor)',
        content: [
          'Em servidores Linux que sustentam workloads críticos ou proxies de segurança, o hardening vai além do SSH: exige parâmetros `sysctl` endurecidos (desativar IP forwarding quando não é router, ativar SYN cookies e ASLR máximo), `sudo` granular sem `NOPASSWD: ALL` e confinamento obrigatório via AppArmor ou SELinux em modo Enforcing.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Parâmetros de Hardening Kernel Linux via sysctl (`/etc/sysctl.d/99-hardening.conf`) (Ini)',
        language: 'ini',
        code: `kernel.randomize_va_space = 2
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.all.send_redirects = 0
net.ipv4.tcp_syncookies = 1
net.ipv4.conf.all.rp_filter = 1`,
        explanation:
          'Ativa proteção contra SYN floods, spoofing de origem e redirecionamentos ICMP maliciosos ao nível do kernel Linux.',
      },
    ],
    comparisonTable: {
      title: 'Hardening em Sistemas Operativos vs. Equipamentos de Rede',
      headers: ['Alvo', 'Protocolos/Serviços a Eliminar', 'Padrão Seguro Obrigatório'],
      rows: [
        ['Windows / AD', 'SMBv1, LLMNR, NetBIOS, NTLMv1', 'SMB Signing, Credential Guard, BitLocker TPM'],
        ['Linux Servers', 'Root SSH login, PasswordAuth, serviços RPC não usados', 'Chaves Ed25519, UFW/nftables, SELinux/AppArmor, auditd'],
        ['Switches / Firewalls', 'Telnet, HTTP, SNMPv1/v2c, CDP externo', 'SSHv2 em VLAN OOB, SNMPv3 authPriv, TACACS+/RADIUS + MFA'],
      ],
    },
    callouts: [
      {
        variant: 'warning',
        title: 'Gestão Out-of-Band (OOB) Isolada',
        content:
          'Interfaces iDRAC/iLO/IPMI e portas de gestão de switches e firewalls nunca devem estar acessíveis a partir das VLANs gerais de utilizadores ou diretamente da Internet.',
      },
    ],
  },

  'mod17-cap03': {
    extraSubtopics: [
      {
        id: 'mod17-cap03-ext01',
        title: 'Proteção contra Ataques Kerberoasting, AS-REP Roasting e Abuse de Delegação',
        content: [
          'Contas de serviço tradicionais em Active Directory com SPNs registados e passwords fracas permitem que qualquer utilizador autenticado peça um ticket TGS e faça cracking offline (*Kerberoasting*).',
          'Substituir contas de serviço comuns por **gMSA** (*Group Managed Service Accounts*), com passwords de 120 bytes rodadas automaticamente pelo AD, e impor encriptação AES-256 (eliminando RC4) neutraliza o ataque na raiz.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Contas AD Vulneráveis a Kerberoasting ou Sem Pre-Auth (PowerShell)',
        language: 'powershell',
        code: `# Contas humanas com ServicePrincipalName (risco Kerberoasting)
Get-ADUser -Filter {ServicePrincipalName -ne "$null" -and Enabled -eq $true} -Properties ServicePrincipalName, PasswordLastSet |
  Select-Object SamAccountName, PasswordLastSet, ServicePrincipalName

# Contas com Kerberos Pre-Authentication desativada (AS-REP Roasting)
Get-ADUser -Filter {DoesNotRequirePreAuth -eq $true} | Select-Object SamAccountName, Enabled`,
        explanation:
          'Deteta instantaneamente duas das configurações mais exploradas em testes de intrusão internos no Active Directory.',
      },
    ],
    diagramId: 'entra-zero-trust-pim',
    comparisonTable: {
      title: 'Controlos de Identidade Híbrida (On-Premises AD vs. Microsoft Entra ID)',
      headers: ['Capacidade', 'Active Directory On-Premises', 'Microsoft Entra ID'],
      rows: [
        ['Separação Privilégios', 'Modelo Tier 0 / 1 / 2 + Silos de Autenticação', 'Privileged Identity Management (PIM) Just-In-Time'],
        ['Credenciais Locais / Serviço', 'Windows LAPS + gMSA (rotação automática)', 'Managed Identities (Azure) + FIDO2 / Passkeys'],
        ['Proteção Sessão', 'Protected Users Group + GPOs Restritas', 'Conditional Access + Continuous Access Evaluation (CAE)'],
      ],
    },
  },

  'mod17-cap04': {
    extraSubtopics: [
      {
        id: 'mod17-cap04-ext01',
        title: 'Azure Policy, Guardrails Preventive (Deny) e Multi-Cloud CSPM',
        content: [
          'Corrigir manualmente permissões ou storage accounts expostos após criação não escala. *Azure Policy* e *AWS SCPs* aplicam guardrails preventivos em tempo de deploy (ex.: bloquear criação de Storage Account com acesso público blob ou exigir tags de dono/criticidade).',
          'O Microsoft Defender for Cloud centraliza essa governação em múltiplas clouds (Azure, AWS, GCP) através de *Attack Path Analysis* que destaca combinações perigosas, como uma VM exposta à Internet com Managed Identity privilegiada.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Storage Accounts Azure com Acesso Público Permitido (Bash / Azure CLI)',
        language: 'bash',
        code: `#!/usr/bin/env bash
az storage account list --query "[?allowBlobPublicAccess==\`true\` || minimumTlsVersion!='TLS1_2'].{Name:name, RG:resourceGroup, PublicBlob:allowBlobPublicAccess, MinTLS:minimumTlsVersion}" -o table`,
        explanation:
          'Identifica rapidamente Storage Accounts não conformes para remediação imediata de exposição pública e TLS antigo.',
      },
    ],
    comparisonTable: {
      title: 'Responsabilidade Partilhada Cloud vs. Controlos CSPM/Defender',
      headers: ['Modelo', 'Responsabilidade do Fornecedor Cloud', 'Responsabilidade da Organização'],
      rows: [
        ['SaaS (Microsoft 365)', 'Infraestrutura, patching aplicacional e disponibilidade da plataforma', 'Identidades, MFA, partilhas externas, DLP e backup de dados'],
        ['PaaS (Azure SQL / App Service)', 'SO subjacente e runtime gerido', 'Private Endpoints, Managed Identities, Key Vault e código seguro'],
        ['IaaS (VMs Azure / AWS EC2)', 'Hipervisor físico e rede física do datacenter', 'Hardening SO, patching, NSGs, EDR, encriptação e backups'],
      ],
    },
  },

  'mod17-cap05': {
    extraSubtopics: [
      {
        id: 'mod17-cap05-ext01',
        title: 'Gestão de Anéis de Patching e Exceções Documentadas',
        content: [
          'Aplicar atualizações simultaneamente em 100% dos servidores pode causar indisponibilidade generalizada caso um update provoque regressão. Organizar o parque em anéis (*Canary/Pilot -> Fast/IT -> Broad/Prod*) valida estabilidade antes da distribuição massiva.',
          'Cada falha crítica adiada por incompatibilidade aplicacional exige ticket de exceção com data limite e mitigação temporária (WAF, firewall local ou regra ASR).',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Verificação Rápida de Atualizações Pendentes e Último Hotfix em Windows Server (PowerShell)',
        language: 'powershell',
        code: `Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 8 HotFixID, Description, InstalledOn`,
        explanation:
          'Confirma a cadência real de patching aplicado num servidor Windows durante verificações operacionais ou auditorias.',
      },
    ],
    diagramId: 'vuln-tvm-pentest-cycle',
    comparisonTable: {
      title: 'Scanner Baseado em Rede vs. Baseado em Agente (TVM)',
      headers: ['Aspeto', 'Scanner Autenticado em Rede (Nessus/OpenVAS)', 'Baseado em Agente (Defender TVM / Qualys)'],
      rows: [
        ['Portáteis Remotos / VPN', 'Só analisa quando o equipamento está ligado à rede interna', 'Telemetria contínua mesmo em teletrabalho'],
        ['Descoberta de Rede / Portas', 'Excelente para switches, impressoras e appliances sem agente', 'Focado em SO e software instalado no endpoint/servidor'],
        ['Impacto na Rede', 'Tráfego de varrimento periódico em janela definida', 'Muito baixo; inventário incremental em tempo real'],
      ],
    },
  },

  'mod17-cap06': {
    extraSubtopics: [
      {
        id: 'mod17-cap06-ext01',
        title: 'Otimização de Custos SIEM (DCR Transformations e Basic vs. Analytics Logs)',
        content: [
          'Ingerir logs altamente verbosos (ex.: firewall allow traffic ou DNS debug) para tabelas `Analytics` do Microsoft Sentinel dispara custos de ingestão sem aumentar a capacidade de deteção.',
          'Utilizar *Data Collection Rules (DCR)* para filtrar campos ruidosos antes da ingestão e encaminhar telemetria puramente forense para tabelas *Basic/Auxiliary Logs* reduz custos em 40–70% mantendo capacidade de investigação.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Query KQL Sentinel: Deteção de Criação de Tarefa Agendada ou Serviço Persistente (Text)',
        language: 'text',
        code: `SecurityEvent
| where TimeGenerated > ago(24h)
| where EventID in (4697, 4698)
| extend Details = tostring(EventData)
| where Details has_any ("powershell", "cmd.exe", "appdata", "temp", "-enc")
| project TimeGenerated, Computer, Account, EventID, Details`,
        explanation:
          'Deteta técnicas clássicas de persistência pós-exploração em Windows (Event ID 4697 serviço instalado e 4698 tarefa agendada criada).',
      },
    ],
    comparisonTable: {
      title: 'Event IDs Essenciais de Segurança Windows & Sysmon para Correlação SIEM',
      headers: ['Event ID', 'Fonte', 'Significado Operacional'],
      rows: [
        ['4624 / 4625', 'Windows Security', 'Autenticação com sucesso / falha (verificar LogonType 3 rede e 10 RDP)'],
        ['4688 / Sysmon 1', 'Security / Sysmon', 'Criação de processo com linha de comandos e processo pai (*ParentImage*)'],
        ['4769 / 4768', 'Domain Controller', 'Pedido de tickets Kerberos TGS/TGT (essencial para detetar Kerberoasting)'],
        ['7045 / 4698', 'System / Security', 'Instalação de novo serviço ou criação de tarefa agendada (persistência)'],
      ],
    },
  },

  'mod17-cap07': {
    extraSubtopics: [
      {
        id: 'mod17-cap07-ext01',
        title: 'Playbooks SOAR de Contenção Automática e Triagem de Alertas Phishing AiTM',
        content: [
          'Ataques *Adversary-in-the-Middle (AiTM)* contornam MFA tradicional capturando o cookie de sessão. Um playbook SOAR ligado ao alerta de risco do Entra ID revoga imediatamente os *Refresh Tokens*, invalida sessões ativas no M365, bloqueia o utilizador temporariamente e remove regras suspeitas na caixa de correio.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Contenção Imediata de Identidade Comprometida via Microsoft Graph (PowerShell)',
        language: 'powershell',
        code: `# Revogar imediatamente todas as sessões e refresh tokens do utilizador afetado
Revoke-MgUserSignInSession -UserId "utilizador.afetado@empresa.pt"

# Desativar temporariamente a conta durante a erradicação
Update-MgUser -UserId "utilizador.afetado@empresa.pt" -AccountEnabled:$false`,
        explanation:
          'Executa os dois passos críticos de contenção de identidade perante roubo de sessão ou compromisso BEC.',
      },
    ],
    diagramId: 'soc-incident-lifecycle',
    comparisonTable: {
      title: 'Triagem de Alertas vs. Threat Hunting Proativo',
      headers: ['Dimensão', 'Triagem Reativa (SOC N1/N2)', 'Threat Hunting Proativo (N3)'],
      rows: [
        ['Gatilho', 'Alerta gerado por regra SIEM ou sensor XDR', 'Hipótese baseada em Threat Intel / MITRE ATT&CK'],
        ['Objetivo', 'Validar, conter e encerrar incidente em curso', 'Encontrar atacantes silenciosos antes de dispararem alertas'],
        ['Resultado Final', 'Ticket resolvido e contenção executada', 'Nova regra de deteção automatizada e fecho de pontos cegos'],
      ],
    },
  },

  'mod17-cap08': {
    extraSubtopics: [
      {
        id: 'mod17-cap08-ext01',
        title: 'Traduzir Controlos Técnicos Microsoft para Cláusulas da ISO/IEC 27001:2022',
        content: [
          'Equipas técnicas que já operam Entra ID, Defender e Intune têm muitas vezes 70% das evidências prontas sem saberem como as mapear para a norma. Por exemplo: políticas Conditional Access + PIM demonstram os controlos A.5.15/A.8.2; relatórios Defender TVM comprovam o controlo A.8.8; e registos Sentinel/Purview sustentam o controlo A.8.15.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Exportação Automatizada de Políticas Conditional Access como Evidência ISO (PowerShell)',
        language: 'powershell',
        code: `# Exportar snapshot datado das políticas Conditional Access para dossiê de auditoria A.5.15 / A.8.5
Get-MgIdentityConditionalAccessPolicy |
  Select-Object DisplayName, State, CreatedDateTime, ModifiedDateTime |
  Export-Csv -Path "./evidencia_CA_$(Get-Date -Format 'yyyyMMdd').csv" -NoTypeInformation`,
        explanation:
          'Produz evidência auditável em segundos mostrando todas as políticas de acesso condicional ativas e a última data de revisão.',
      },
    ],
    diagramId: 'isms-iso27001-pdca',
    comparisonTable: {
      title: 'Mapeamento Direto: Ferramentas Técnicas vs. Controlos ISO/IEC 27001:2022',
      headers: ['Controlo ISO 27001', 'Descrição do Requisito', 'Evidência Técnica Principal'],
      rows: [
        ['A.8.2 / A.5.15', 'Gestão de acessos privilegiados e controlo de acessos', 'Configuração PIM + AD Tiering + Access Reviews assinadas'],
        ['A.8.8 / A.8.9', 'Gestão de vulnerabilidades e configuração segura', 'Relatórios Defender TVM / Lynis + Baselines Intune/GPO'],
        ['A.8.13 / A.8.15', 'Cópia de segurança e registo de eventos (Logging)', 'Testes de restauro documentados + Retenção Sentinel/Purview'],
      ],
    },
  },

  'mod17-cap09': {
    extraSubtopics: [
      {
        id: 'mod17-cap09-ext01',
        title: 'Exercícios Tabletop e Simulação de Recuperação de Identidade (AD Forest)',
        content: [
          'Muitas empresas testam apenas o restauro de um ficheiro individual, mas nunca testam recuperar o **Active Directory** ou os controladores de domínio após encriptação total. Sem AD funcional, DNS, VPN, certificados e aplicações internas não arrancam.',
          'Executar anualmente um exercício *Tabletop* com TI, Segurança, Jurídico e Gestão mais um teste técnico anual de restauro isolado em *Clean Room* valida se RPO e RTO reais coincidem com o plano no papel.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Verificação de Saúde de Replicação e Backup dos Domain Controllers AD (PowerShell)',
        language: 'powershell',
        code: `# Verificar replicação saudável entre DCs e estado dos últimos backups System State
repadmin /showrepl * /csv | ConvertFrom-Csv | Where-Object { $_."Number of Failures" -gt 0 }
repadmin /showbackup *`,
        explanation:
          'Permite confirmar diariamente se todos os Domain Controllers têm cópias recentes e saudáveis antes de uma crise.',
      },
    ],
    diagramId: 'bcdr-clean-room-recovery',
    comparisonTable: {
      title: 'Estratégias de Recuperação Pós-Ransomware',
      headers: ['Abordagem', 'Segurança Contra Reinfeção', 'Velocidade / Complexidade'],
      rows: [
        ['Restauro Direto em Produção', 'Baixa — risco elevado de persistência latente reativar', 'Rápida inicialmente, mas altamente arriscada'],
        ['Restauro em Clean Room Isolado', 'Elevada — análise forense e scan EDR antes de ligar à rede', 'Moderada; padrão recomendado em incidentes graves'],
        ['Rebuild Total de Infraestrutura', 'Máxima para Tier 0 / Servidores comprometidos', 'Mais lenta; exige IaC e automação pré-testada'],
      ],
    },
    callouts: [
      {
        variant: 'warning',
        title: 'Regra Crítica pós-Compromisso de Active Directory: Duplo Reset KRBTGT',
        content:
          'Se um atacante obteve acesso Domain Admin (Tier 0), recuperar backups ou mudar passwords individuais não basta: é obrigatório rodar a conta `krbtgt` duas vezes (com intervalo superior à vida máxima do ticket TGT, ex.: >10 horas) para invalidar Golden Tickets.',
      },
    ],
  },
};
