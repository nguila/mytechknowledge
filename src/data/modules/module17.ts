import { ModuleData } from '../../types/knowledge';

export const module17: ModuleData = {
  id: 'seguranca-microsoft-cloud-secops',
  number: '17',
  slug: 'engenharia-seguranca-microsoft-cloud-siem-hardening',
  title: 'Engenharia de Segurança Microsoft, Cloud, SIEM, Hardening e Resiliência',
  shortTitle: 'Segurança Microsoft & SecOps',
  domain: 'protecao-continuidade',
  domainLabel: 'Proteção & Continuidade',
  iconName: 'Lock',
  description:
    'Arquitetura prática de cibersegurança em ambientes empresariais híbridos: segurança de redes, sistemas e endpoints; hardening de servidores, Windows e equipamentos de rede; IAM em Active Directory & Entra ID; segurança Microsoft 365 & Cloud (Defender, CSPM, Conditional Access); gestão de vulnerabilidades; SIEM/KQL e resposta a incidentes; riscos, ISO/IEC 27001, políticas e recuperação pós-incidente.',
  objectives: [
    'Projetar e operar segurança em redes, sistemas operativos, endpoints (EDR/XDR) e equipamentos de rede com hardening sistemático.',
    'Dominar gestão de identidades e segurança Microsoft & Cloud: AD Tiering, Entra ID, Conditional Access, PIM, Defender XDR e CSPM.',
    'Implementar monitorização SIEM (Sentinel/KQL, Sysmon, Event IDs), gestão de vulnerabilidades e resposta rápida a incidentes.',
    'Articular controlos técnicos com gestão de riscos, ISO/IEC 27001, políticas internas e recuperação resiliente pós-incidente.',
  ],
  chapters: [
    {
      id: 'mod17-cap01',
      number: '01',
      title: 'Segurança de Redes, Sistemas, Endpoints e Arquitetura Híbrida',
      subtitle: 'Defesa em profundidade: NGFW, segmentação L2/L3, NAC 802.1X, DNS Security e proteção EDR/XDR nos endpoints.',
      definition: [
        'A segurança de redes, sistemas e endpoints articula controlos de perímetro, segmentação interna e proteção comportamental no dispositivo para bloquear vetores iniciais de intrusão e impedir o movimento lateral dentro de arquiteturas corporativas híbridas.',
      ],
      theory: [
        'Nas redes corporativas modernas, confiar apenas numa firewall de perímetro é insuficiente porque o tráfego legítimo entra por VPN, e-mail e aplicações cloud. A proteção moderna combina NGFW (inspeção L7 e filtragem TLS controlada), segmentação por zonas (DMZ, Servidores Tier 1, Endpoints, Gestão OOB, Convidados/IoT) e controlo de acesso físico/Wi-Fi via 802.1X/NAC.',
        'Nos endpoints (Windows, macOS, Linux), soluções EDR/XDR (como Microsoft Defender for Endpoint) monitorizam criação de processos, injeção de memória, alterações no Registry e ligações de rede, aplicando regras ASR (*Attack Surface Reduction*) que bloqueiam macros Office a lançar `cmd.exe`/`powershell.exe` antes mesmo de o malware executar.',
      ],
      technicalDetails: [
        {
          id: 'mod17-cap01-sub01',
          title: 'Regras Attack Surface Reduction (ASR) e Proteção de Endpoint',
          content: [
            'As regras ASR no Windows bloqueiam comportamentos típicos de ransomware e phishing logo na origem: impedir execução de scripts ofuscados, bloquear criação de processos filhos pelo Office/Adobe e bloquear roubo de credenciais do processo `lsass.exe` (Credential Guard).',
          ],
        },
        {
          id: 'mod17-cap01-sub02',
          title: 'Microssegmentação e Firewalls Locais de Host',
          content: [
            'Mesmo dentro da mesma sub-rede de servidores ou VLAN de utilizadores, ativar a firewall local (Windows Defender Firewall via GPO ou `nftables` em Linux) bloqueando tráfego lateral SMB/WinRM/RDP entre estações de trabalho trava a propagação automática de worms e operadores de ransomware.',
          ],
        },
        {
          id: 'mod17-cap01-sub03',
          title: 'Segurança DNS (Protective DNS) e Egress Filtering',
          content: [
            'Filtrar resolução DNS contra domínios recém-criados ou de Command & Control (C2) e restringir saída direta de servidores para a Internet (obrigando passagem por proxy autenticado) corta canais de exfiltração e download de payloads.',
          ],
        },
      ],
      architecture: {
        description: [
          'Visão global da arquitetura híbrida ligando identidade Microsoft/Cloud, hardening de ativos/equipamentos, SIEM e recuperação resiliente.',
        ],
        diagramId: 'microsoft-hybrid-sec-arch',
        components: [
          {
            name: 'NGFW + 802.1X NAC + Microssegmentação',
            role: 'Controla entrada na rede, isola VLANs e restringe tráfego lateral entre endpoints.',
            details: 'Impede ligação física de dispositivos não autorizados às portas de switch.',
          },
          {
            name: 'Microsoft Defender for Endpoint / XDR',
            role: 'Prevenção comportamental, regras ASR, isolamento remoto e telemetria.',
            details: 'Alimenta continuamente o SIEM com processos, ligações e alertas.',
          },
          {
            name: 'Protective DNS & Egress Proxy',
            role: 'Bloqueia resolução de domínios maliciosos e ligações diretas C2.',
            details: 'Regista consultas DNS suspeitas (DGA / DNS tunneling).',
          },
        ],
      },
      usageExamples: [
        'Configuração de regras Attack Surface Reduction (ASR) em PowerShell e bloqueio de movimento lateral na firewall Windows.',
      ],
      codeExamples: [
        {
          title: 'Ativação de Regras ASR Críticas e Credential Guard via PowerShell (PowerShell)',
          language: 'powershell',
          explanation:
            'Bloqueia execução de processos filhos pelo Office, extração de credenciais no LSASS e scripts ofuscados em endpoints Windows.',
          code: `# Bloquear Office de criar processos filhos (cmd/powershell)
Add-MpPreference -AttackSurfaceReductionRules_Ids D4F940AB-401B-4EFC-AADC-AD5F3C50688A -AttackSurfaceReductionRules_Actions Enabled

# Bloquear roubo de credenciais do subsistema LSASS
Add-MpPreference -AttackSurfaceReductionRules_Ids 9E6C4E1F-7D60-472F-BA1A-A39EF669E4B2 -AttackSurfaceReductionRules_Actions Enabled

# Bloquear execução de scripts potencialmente ofuscados
Add-MpPreference -AttackSurfaceReductionRules_Ids 5BEB7EFE-FD9A-4556-801D-275E5FFC04CC -AttackSurfaceReductionRules_Actions Enabled

Get-MpPreference | Select-Object AttackSurfaceReductionRules_Ids, AttackSurfaceReductionRules_Actions`,
        },
        {
          title: 'Auditoria de Regras de Firewall Windows por Perfil (PowerShell)',
          language: 'powershell',
          explanation:
            'Verifica rapidamente se os três perfis da firewall de host (Domain, Private, Public) estão ativos e com bloqueio de entrada por omissão.',
          code: `Get-NetFirewallProfile | Select-Object Name, Enabled, DefaultInboundAction, DefaultOutboundAction`,
        },
      ],
      advantages: [
        'Corta simultaneamente os vetores iniciais no endpoint e a progressão lateral na rede corporativa.',
      ],
      limitations: [
        'Regras ASR devem passar primeiro por modo *Audit* durante 2–4 semanas para identificar macros ou ferramentas legítimas antes de passar a *Block*.',
      ],
      bestPractices: [
        'Ativar firewalls locais em todas as estações bloqueando RDP/SMB/WinRM originado de outras estações de trabalho.',
        'Garantir visibilidade unificada XDR integrando endpoints, identidade e correio eletrónico.',
      ],
      enterpriseUseCases: [
        'Modernização de parques Windows/Linux corporativos com Microsoft Intune, GPO e Defender XDR.',
      ],
      relatedTechnologies: [
        { name: 'Microsoft Defender XDR / Windows Firewall / 802.1X', relationship: 'Componentes centrais de proteção de endpoints e controlo de acesso à rede.' },
      ],
      summary: [
        'Proteger redes e endpoints exige segmentação interna, bloqueio comportamental ASR/EDR e restrição de movimento lateral.',
      ],
    },
    {
      id: 'mod17-cap02',
      number: '02',
      title: 'Hardening de Sistemas Operativos e Equipamentos de Rede',
      subtitle: 'CIS Benchmarks, GPOs / Intune Security Baselines, Linux sysctl e endurecimento de switches, routers e firewalls.',
      definition: [
        'O hardening é o processo disciplinado de reduzir a superfície de ataque de sistemas operativos (Windows Server, Windows 11, Linux) e equipamentos de rede (switches, routers, firewalls, access points) desativando funcionalidades desnecessárias, removendo credenciais padrão e aplicando configurações criptográficas e de gestão seguras.',
      ],
      theory: [
        'As configurações padrão de fábrica priviligiam compatibilidade e facilidade de arranque, nunca segurança. Em sistemas Windows, endurecer significa desativar SMBv1, LLMNR e NetBIOS (que permitem ataques de relay NTLM na rede local), exigir assinatura SMB, impor TLS 1.2/1.3 e configurar auditoria avançada de eventos.',
        'Em equipamentos de rede (Cisco IOS-XE, Aruba, Fortinet, Ubiquiti), o hardening exige: remover Telnet/HTTP/SNMPv1-v2c, gerir exclusivamente via SSHv2 e HTTPS numa VLAN de gestão isolada, usar SNMPv3 autenticado e encriptado (authPriv), ativar AAA via TACACS+/RADIUS com MFA, ativar proteção L2 (BPDU Guard, DHCP Snooping, Dynamic ARP Inspection) e manter firmware suportado.',
      ],
      technicalDetails: [
        {
          id: 'mod17-cap02-sub01',
          title: 'Hardening Windows Server & Estações (GPO / Intune Baselines)',
          content: [
            'Desativar LLMNR (`EnableMulticast=0`), NetBIOS sobre TCP/IP e WinRM não encriptado elimina ataques clássicos com Responder/NTLM Relay dentro da LAN corporativa.',
            'Impor BitLocker com TPM 2.0 e chaves recuperáveis guardadas no Entra ID/AD protege todos os portáteis contra perda ou furto.',
          ],
        },
        {
          id: 'mod17-cap02-sub02',
          title: 'Hardening de Switches, Routers e Firewalls Empresariais',
          content: [
            'Interfaces de gestão nunca devem estar acessíveis em VLANs de utilizadores ou na Internet pública. Portas de switch não utilizadas devem ficar em estado `shutdown` numa VLAN "blackhole" sem encaminhamento.',
          ],
        },
        {
          id: 'mod17-cap02-sub03',
          title: 'Gestão de Ciclo de Vida de Firmware e Prevenção de Drift',
          content: [
            'Realizar backups automáticos cifrados das configurações de rede (ex.: Oxidized/Rancid) e auditar desvios periodicamente com Microsoft Security Compliance Toolkit, OpenSCAP ou Lynis.',
          ],
        },
      ],
      architecture: {
        description: [
          'Aplicação automatizada de linhas de base CIS em servidores, estações e equipamentos de rede com validação contínua contra desvios.',
        ],
        components: [
          {
            name: 'GPO / Intune Security Baselines',
            role: 'Imposição centralizada de baselines Microsoft em Windows.',
            details: 'Gere políticas de encriptação, SMB signing, firewall e auditoria.',
          },
          {
            name: 'Network Hardening & AAA (RADIUS/TACACS+)',
            role: 'Gestão segura de switches e firewalls sem contas locais partilhadas.',
            details: 'Regista todos os comandos administrativos no servidor AAA/SIEM.',
          },
          {
            name: 'Compliance Scanners (SCAP / Lynis / Intune)',
            role: 'Medição contínua da percentagem de conformidade da linha de base.',
            details: 'Gera alertas quando uma configuração crítica é alterada.',
          },
        ],
      },
      usageExamples: [
        'Template de hardening para switch/equipamento de rede e comandos PowerShell de verificação anti-NTLM Relay / SMBv1.',
      ],
      codeExamples: [
        {
          title: 'Baseline de Hardening em Equipamento de Rede L2/L3 (Configuração Genérica Switch)',
          language: 'text',
          explanation:
            'Desativa serviços inseguros, impõe SSHv2 em VLAN de gestão, ativa SNMPv3 encriptado e protege portas de acesso contra spoofing DHCP/STP.',
          code: `! 1. Desativar serviços legacy inseguros
no ip http server
no ip cdp run
service password-encryption

! 2. Gestão apenas via SSHv2 com timeout de sessão e ACL restrita à VLAN de Gestão
ip ssh version 2
line vty 0 4
 transport input ssh
 exec-timeout 5 0
 access-class MGMT_ONLY_ACL in

! 3. Substituir SNMPv2 por SNMPv3 autenticado e cifrado (authPriv)
snmp-server group SEC_MON v3 priv
snmp-server user siem_poller SEC_MON v3 auth sha <AUTH_PASS> priv aes 128 <PRIV_PASS>

! 4. Proteções Layer 2 em portas de utilizador
ip dhcp snooping
spanning-tree portfast bpduguard default`,
        },
        {
          title: 'Auditoria Windows: Verificar SMBv1, Assinatura SMB e LLMNR (PowerShell)',
          language: 'powershell',
          explanation:
            'Comprova em segundos se protocolos vulneráveis a ransomware e captura de hashes NTLM estão devidamente desativados.',
          code: `# Confirmar que SMBv1 está desativado e SMB Signing obrigatório
Get-SmbServerConfiguration | Select-Object EnableSMB1Protocol, EnableSMB2Protocol, RequireSecuritySignature

# Verificar desativação de LLMNR no Registry
Get-ItemProperty -Path "HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\DNSClient" -Name EnableMulticast -ErrorAction SilentlyContinue`,
        },
      ],
      advantages: [
        'Neutraliza classes inteiras de ataques comuns (NTLM relay, brute-force Telnet/SNMP, exploração SMBv1) a custo de licenciamento zero.',
      ],
      limitations: [
        'Alterações em firewalls/switches ou SMB signing podem causar indisponibilidade se aplicadas sem janela de manutenção ou inventário de impressoras/NAS legados.',
      ],
      bestPractices: [
        'Testar baselines em grupo piloto de servidores/estações antes de aplicar a toda a organização.',
        'Bloquear portas de consola física e gerir switches apenas via VLAN dedicada acessível por Bastion com MFA.',
      ],
      enterpriseUseCases: [
        'Conformidade com CIS Controls v8 (Controlo 4 — Secure Configuration of Enterprise Assets and Software) e ISO 27001 A.8.9.',
      ],
      relatedTechnologies: [
        { name: 'Microsoft Security Compliance Toolkit / CIS-CAT', relationship: 'Ferramentas oficiais para comparar e aplicar GPOs de hardening.' },
      ],
      summary: [
        'Hardening contínuo em sistemas Windows/Linux e equipamentos de rede fecha portas legacy e reduz drasticamente a superfície de ataque.',
      ],
    },
    {
      id: 'mod17-cap03',
      number: '03',
      title: 'Gestão de Identidades e Acessos (AD Tiering, LAPS & Entra ID)',
      subtitle: 'Enterprise Access Model (Tier 0/1/2), Windows LAPS, contas gMSA, Conditional Access e Privileged Identity Management.',
      definition: [
        'Em ambientes Microsoft híbridos, a gestão segura de identidades protege tanto o Active Directory local (On-Premises) como o Microsoft Entra ID na Cloud, impedindo que o compromisso de uma simples estação de trabalho permita escalar até Domain Admin ou Global Administrator.',
      ],
      theory: [
        'O erro arquitetural clássico em Active Directory é um Domain Admin iniciar sessão num computador normal (Tier 2) ou servidor aplicacional (Tier 1): as credenciais ficam em cache na memória desse host e podem ser extraídas para dominar toda a floresta AD. O modelo de Tiering separa estritamente: Tier 0 (Controlo de Identidade: Domain Controllers, AD Connect, PKI, Entra Global Admins), Tier 1 (Servidores e Bases de Dados) e Tier 2 (Estações de Trabalho e Impressoras).',
        'Além disso, contas administrativas locais devem usar Windows LAPS (password única por máquina, rotativa automaticamente e guardada cifrada no AD/Entra ID), serviços devem usar gMSA (Group Managed Service Accounts com rotação automática de 240 bits) e os acessos administrativos cloud devem usar Entra ID PIM (elevação Just-in-Time com aprovação e MFA).',
      ],
      technicalDetails: [
        {
          id: 'mod17-cap03-sub01',
          title: 'Active Directory Tiering Model e Protected Users',
          content: [
            'Adicionar contas Tier 0 ao grupo nativo `Protected Users` impede delegação Kerberos irrestrita, bloqueia fallback para NTLM e impede caching de credenciais em memória.',
            'Administradores nunca devem navegar na Internet ou ler e-mail com a sua conta privilegiada: usam conta padrão para produtividade e conta dedicada PAW/Tier para administração.',
          ],
        },
        {
          id: 'mod17-cap03-sub02',
          title: 'Windows LAPS e Eliminação de Passwords Estáticas de Serviços (gMSA)',
          content: [
            'Se uma workstation for comprometida, o atacante não consegue usar a mesma password local de administrador para saltar para outras 500 máquinas porque o Windows LAPS gera uma palavra-passe aleatória única em cada equipamento.',
          ],
        },
        {
          id: 'mod17-cap03-sub03',
          title: 'Entra ID Conditional Access e PIM (Zero Standing Access)',
          content: [
            'Conditional Access avalia cada pedido de login em tempo real: exige MFA resistente a phishing (FIDO2), bloqueia protocolos legacy sem MFA (IMAP/POP/SMTP Auth), exige dispositivo conforme (Intune Compliant) para dados críticos e aciona bloqueio automático se o risco de utilizador/sessão subir.',
          ],
        },
      ],
      architecture: {
        description: [
          'Separação estrita de planos de confiança entre Active Directory Tier 0/1/2, LAPS e controlos Conditional Access + PIM no Entra ID.',
        ],
        components: [
          {
            name: 'Tier 0 Control Plane & Protected Users',
            role: 'Domain Controllers, Entra Connect, PKI e contas privilegiadas isoladas.',
            details: 'Bloqueio via GPO de logon de contas Tier 0 em máquinas Tier 1/2.',
          },
          {
            name: 'Windows LAPS + gMSA',
            role: 'Elimina passwords locais partilhadas e segredos estáticos em serviços.',
            details: 'Passwords de 16–32 caracteres rodadas automaticamente.',
          },
          {
            name: 'Entra ID Conditional Access + PIM',
            role: 'Avaliação contínua de risco, MFA FIDO2 e elevação temporária de roles.',
            details: 'Auditoria completa de justificações e ativações administrativas.',
          },
        ],
      },
      usageExamples: [
        'Auditoria rápida de contas privilegiadas Active Directory e política declarativa de Conditional Access no Entra ID.',
      ],
      codeExamples: [
        {
          title: 'Auditoria de Higiene de Contas Privilegiadas Active Directory (PowerShell)',
          language: 'powershell',
          explanation:
            'Identifica contas em Domain Admins com password que nunca expira, sem proteção contra delegação ou inativas há mais de 30 dias.',
          code: `Import-Module ActiveDirectory

# Listar membros de Domain Admins verificando flags críticas de segurança
Get-ADGroupMember -Identity "Domain Admins" -Recursive | ForEach-Object {
    Get-ADUser $_.SamAccountName -Properties Enabled, PasswordNeverExpires, AccountNotDelegated, LastLogonDate
} | Select-Object SamAccountName, Enabled, PasswordNeverExpires, AccountNotDelegated, LastLogonDate | Format-Table -AutoSize

# Verificar se existem contas com Kerberoasting fácil (SPN em utilizadores humanos)
Get-ADUser -Filter {ServicePrincipalName -ne "$null" -and AdminCount -eq 1} -Properties ServicePrincipalName |
  Select-Object SamAccountName, ServicePrincipalName`,
        },
        {
          title: 'Política Base de Conditional Access & PIM no Entra ID (JSON)',
          language: 'json',
          explanation:
            'Estrutura lógica de políticas essenciais: bloquear autenticação legacy e exigir MFA forte + PIM para administradores.',
          code: `{
  "baseline_policies": [
    {
      "name": "CA01-Bloquear-Legacy-Auth",
      "clientAppTypes": ["exchangeActiveSync", "other"],
      "grantControl": "block"
    },
    {
      "name": "CA02-Exigir-MFA-PhishingResistant-Admins",
      "includeRoles": ["Global Administrator", "Security Administrator", "Privileged Role Administrator"],
      "authenticationStrength": "Phishing-resistant MFA (FIDO2 / Windows Hello for Business)",
      "signInFrequencyHours": 4
    }
  ]
}`,
        },
      ],
      advantages: [
        'Impede o cenário mais destrutivo em empresas Microsoft: escalada rápida de uma estação de trabalho para Domain Admin / Global Admin.',
      ],
      limitations: [
        'Bloquear autenticação legacy de imediato sem verificar logs pode interromper impressoras multifunções ou scripts SMTP antigos.',
      ],
      bestPractices: [
        'Criar 2 contas de emergência (*Break-Glass*) cloud-only excluídas de Conditional Access com chaves físicas FIDO2 em cofre.',
        'Ativar Windows LAPS e desativar contas `krbtgt` com password antiga rodando a chave duas vezes com intervalo de >10h após incidentes.',
      ],
      enterpriseUseCases: [
        'Programas de modernização de segurança Active Directory e migração segura para Microsoft 365 / Azure.',
      ],
      relatedTechnologies: [
        { name: 'BloodHound / PingCastle / Purple Knight', relationship: 'Ferramentas gratuitas indispensáveis para mapear caminhos de ataque no Active Directory.' },
      ],
      summary: [
        'AD Tiering, Windows LAPS, gMSA, Conditional Access e PIM formam a espinha dorsal da defesa de identidades em ambientes Microsoft.',
      ],
    },
    {
      id: 'mod17-cap04',
      number: '04',
      title: 'Segurança em Ambientes Microsoft 365, Azure e Multi-Cloud (CSPM)',
      subtitle: 'Microsoft Defender XDR, Defender for Cloud (CSPM), Azure Policy / Landing Zones e proteção de correio e colaboração.',
      definition: [
        'A segurança em ambientes Microsoft 365 e Cloud pública (Azure, AWS, GCP) garante visibilidade e controlo contínuo sobre configurações cloud (CSPM), postura de segurança de identidades e dados SaaS, proteção de e-mail/SharePoint/Teams e governação por código através de políticas preventivas.',
      ],
      theory: [
        'Na Cloud, a maioria das fugas de dados não resulta de falhas do fornecedor, mas de erros de configuração do cliente: buckets/blobs públicos, grupos de segurança abertos (`0.0.0.0/0` em SSH/RDP), subscrições sem proteção DDoS/WAF ou permissões RBAC excessivas (`Owner` atribuído a demasiadas contas).',
        'Soluções CSPM como o Microsoft Defender for Cloud avaliam continuamente os recursos face a benchmarks (MCSB / CIS / ISO 27001), calculam o *Secure Score* e combinam com Azure Policy para impedir ou corrigir automaticamente recursos fora de conformidade no momento do deploy.',
        'No Microsoft 365, proteger a superfície de colaboração envolve Defender for Office 365 (Safe Links, Safe Attachments, anti-phishing), autenticação de domínio (SPF, DKIM, DMARC com `p=reject`), políticas DLP e controlo de aplicações OAuth de terceiros (*App Governance*).',
      ],
      technicalDetails: [
        {
          id: 'mod17-cap04-sub01',
          title: 'Azure Landing Zones, RBAC Granular e Azure Policy',
          content: [
            'Aplicar políticas *Deny* ou *DeployIfNotExists* ao nível do Management Group garante que nenhuma equipa consegue criar uma Storage Account com acesso anónimo público ou sem TLS 1.2 obrigatório.',
          ],
        },
        {
          id: 'mod17-cap04-sub02',
          title: 'Segurança de E-mail e Colaboração M365 (SPF, DKIM, DMARC & OAuth)',
          content: [
            'Configurar DMARC em `p=quarantine` evoluindo para `p=reject` impede que atacantes enviem e-mails falsificados em nome do domínio da empresa.',
            'Restringir consentimento de utilizadores a aplicações OAuth externas evita ataques de *Illicit Consent Grant* sobre caixas de correio e OneDrive.',
          ],
        },
        {
          id: 'mod17-cap04-sub03',
          title: 'Gestão Unificada via Microsoft Defender XDR e Secure Score',
          content: [
            'O Microsoft Defender XDR correlaciona alertas do Endpoint (MDE), Identidade (MDI), Office 365 (MDO) e Cloud Apps (MDA) num único incidente automático com capacidade de *Automatic Attack Disruption*.',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura de segurança Microsoft 365 e Cloud combinando guardrails preventivos (Azure Policy), postura contínua (CSPM) e correlação XDR.',
        ],
        components: [
          {
            name: 'Azure Policy & RBAC Management Groups',
            role: 'Prevenção declarativa de recursos inseguros no momento do provisionamento.',
            details: 'Imposição automática de encriptação, Private Endpoints e TLS.',
          },
          {
            name: 'Defender for Cloud (CSPM)',
            role: 'Análise contínua de caminhos de ataque cloud e recomendações prioritárias.',
            details: 'Mapeia conformidade diretamente para ISO 27001 e CIS.',
          },
          {
            name: 'Defender for Office 365 & Purview DLP',
            role: 'Proteção contra phishing/anexos, SPF/DKIM/DMARC e fuga de dados SaaS.',
            details: 'Etiquetagem de sensibilidade e bloqueio de partilhas externas indevidas.',
          },
        ],
      },
      usageExamples: [
        'Política Azure Policy para bloquear acesso público a Storage Accounts e verificação DNS de SPF/DMARC.',
      ],
      codeExamples: [
        {
          title: 'Azure Policy: Bloquear Storage Accounts com Acesso Público de Blob (JSON)',
          language: 'json',
          explanation:
            'Política preventiva *Deny* em Azure que impede qualquer programador ou script IaC de expor blobs publicamente.',
          code: `{
  "properties": {
    "displayName": "Negar acesso público a blobs em Azure Storage Accounts",
    "mode": "Indexed",
    "policyRule": {
      "if": {
        "allOf": [
          { "field": "type", "equals": "Microsoft.Storage/storageAccounts" },
          { "field": "Microsoft.Storage/storageAccounts/allowBlobPublicAccess", "notEquals": "false" }
        ]
      },
      "then": {
        "effect": "deny"
      }
    }
  }
}`,
        },
        {
          title: 'Auditoria Rápida de Registos SPF, DKIM e DMARC de Domínio (Bash)',
          language: 'bash',
          explanation:
            'Valida em linha de comandos se o domínio corporativo está devidamente protegido contra spoofing de e-mail.',
          code: `#!/usr/bin/env bash
DOMAIN="empresa.pt"
echo "=== SPF ===" && dig +short TXT "$DOMAIN" | grep -i "v=spf1" || echo "SPF em falta"
echo "=== DMARC ===" && dig +short TXT "_dmarc.$DOMAIN" | grep -i "v=DMARC1" || echo "DMARC em falta"`,
        },
      ],
      advantages: [
        'Previne configurações cloud inseguras na raiz e unifica telemetria de identidade, correio, dispositivos e nuvem.',
      ],
      limitations: [
        'Ativar políticas `Deny` sem comunicar às equipas DevOps pode bloquear pipelines IaC legítimos em produção.',
      ],
      bestPractices: [
        'Utilizar Private Endpoints para bases de dados PaaS (Azure SQL, Storage, Key Vault) evitando IPs públicos.',
        'Auditar trimestralmente permissões de aplicações registadas no Entra ID e remover segredos de clientes expirados ou não utilizados.',
      ],
      enterpriseUseCases: [
        'Governação segura de tenants Microsoft 365 e subscrições Azure em empresas regulamentadas.',
      ],
      relatedTechnologies: [
        { name: 'Defender for Cloud / Microsoft Purview / Terraform AzureRM', relationship: 'Ferramentas nativas para postura cloud, governança de dados e IaC seguro.' },
      ],
      summary: [
        'Segurança Microsoft & Cloud exige guardrails preventivos (Azure Policy), autenticação de e-mail rigorosa, controlo de OAuth e monitorização CSPM/XDR.',
      ],
    },
    {
      id: 'mod17-cap05',
      number: '05',
      title: 'Gestão e Análise de Vulnerabilidades em Parques Híbridos',
      subtitle: 'Defender TVM, scanners autenticados, priorização EPSS/KEV, automação de patching (Autopatch/WSUS/Ansible) e exceções.',
      definition: [
        'A gestão técnica de vulnerabilidades identifica falhas conhecidas em sistemas operativos, software instalado, firmware e imagens cloud/containers, avalia o seu risco real no contexto do ativo e coordena a aplicação atempada de atualizações ou mitigações compensatórias.',
      ],
      theory: [
        'Em parques Microsoft e Linux modernos, depender exclusivamente de janelas manuais mensais cria atrasos críticos perante vulnerabilidades exploradas em horas (*zero-days*). Agentes como o Microsoft Defender Vulnerability Management (TVM) avaliam continuamente inventário de software, configurações inseguras e certificados expirados sem precisar de agendar scans pesados na rede.',
        'Para corrigir eficientemente, automatizam-se anéis de distribuição (*Deployment Rings*): Ring 0 (TI/piloto no dia 0–2), Ring 1 (Early Adopters dia 3–5), Ring 2 (Produção geral até dia 14), utilizando Windows Autopatch/Intune para estações e Azure Update Manager / Ansible para servidores.',
      ],
      technicalDetails: [
        {
          id: 'mod17-cap05-sub01',
          title: 'Scans Autenticados, Baseados em Agente e Imagens OCI',
          content: [
            'Combinar telemetria de agente contínuo nos endpoints/servidores com scans autenticados de rede para equipamentos sem agente (impressoras, switches, appliances) e `trivy` em pipelines de containers garante cobertura 360º.',
          ],
        },
        {
          id: 'mod17-cap05-sub02',
          title: 'Anéis de Patching (Rings) e Janelas de Emergência (Out-of-Band)',
          content: [
            'Um patch crítico na lista CISA KEV ou com CVSS >= 9.0 em ativo exposto salta os anéis normais e aciona processo de patching de emergência em 24–48 horas com rollback preparado via snapshot.',
          ],
        },
        {
          id: 'mod17-cap05-sub03',
          title: 'Controlos Compensatórios Quando Não Há Patch Imediato',
          content: [
            'Quando uma aplicação crítica não suporta atualização imediata, documenta-se exceção temporária aplicando bloqueio de porta na firewall, regra WAF virtual patching ou desativação do módulo vulnerável.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo contínuo ligando descoberta contínua (TVM/Scanners), priorização de risco (KEV/EPSS), deployment em anéis e revalidação automática.',
        ],
        components: [
          {
            name: 'Defender TVM / Nessus / OpenVAS',
            role: 'Descoberta contínua de CVEs, software obsoleto e configurações frágeis.',
            details: 'Correlaciona vulnerabilidades com ameaças ativas.',
          },
          {
            name: 'Patch Orchestration (Intune / Update Manager / Ansible)',
            role: 'Aplicação automatizada por anéis piloto e produção.',
            details: 'Reduz janelas manuais e garante conformidade com SLAs.',
          },
          {
            name: 'Verification & Exception Register',
            role: 'Confirma fecho efetivo da falha e regista aceitações temporárias.',
            details: 'Evidência auditável para ISO 27001 A.8.8.',
          },
        ],
      },
      usageExamples: [
        'Verificação de patches pendentes em Windows/Linux e priorização automatizada de risco.',
      ],
      codeExamples: [
        {
          title: 'Inventário de Hotfixes Instalados e Atualizações Pendentes em Windows (PowerShell)',
          language: 'powershell',
          explanation:
            'Consulta rapidamente as últimas atualizações de segurança aplicadas num servidor Windows para validar conformidade pós-Patch Tuesday.',
          code: `# Listar os 10 últimos updates aplicados ordenados por data
Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10 HotFixID, Description, InstalledOn

# Verificar via WMI/COM se existem atualizações críticas pendentes no Windows Update Agent
$Session = New-Object -ComObject Microsoft.Update.Session
$Searcher = $Session.CreateUpdateSearcher()
$Pending = $Searcher.Search("IsInstalled=0 and Type='Software'")
$Pending.Updates | Select-Object Title, MsrcSeverity | Format-Table -AutoSize`,
        },
        {
          title: 'Auditoria Rápida de Atualizações de Segurança Pendentes em Ubuntu/Debian (Bash)',
          language: 'bash',
          explanation:
            'Lista exclusivamente pacotes com correções de segurança disponíveis e verifica se o servidor requer reinício (`reboot-required`).',
          code: `#!/usr/bin/env bash
set -euo pipefail

sudo apt-get update -qq
apt list --upgradable 2>/dev/null | grep -i security || echo "Sem patches de segurança pendentes"
[ -f /var/run/reboot-required ] && echo "ATENÇÃO: Reinício pendente para aplicar kernel/patches!" || echo "Sem reinício pendente"`,
        },
      ],
      advantages: [
        'Elimina a causa mais frequente de intrusões automatizadas e garante aderência estrita a SLAs de mitigação.',
      ],
      limitations: [
        'Sem anéis piloto bem testados, uma atualização defeituosa pode causar instabilidade simultânea em produção.',
      ],
      bestPractices: [
        'Automatizar snapshots pré-patch em VMs críticas e monitorizar estado de reinícios pendentes (*pending reboot*).',
      ],
      enterpriseUseCases: [
        'Gestão mensal de Patch Tuesday e resposta rápida a vulnerabilidades zero-day em perímetro VPN/firewall.',
      ],
      relatedTechnologies: [
        { name: 'Windows Autopatch / Azure Update Manager / Trivy', relationship: 'Plataformas modernas de automação de patching e scan de imagens.' },
      ],
      summary: [
        'Priorização baseada em explorabilidade real aliada a patching automatizado por anéis sustenta a higiene contínua do parque.',
      ],
    },
    {
      id: 'mod17-cap06',
      number: '06',
      title: 'Monitorização de Eventos de Segurança e Ferramentas SIEM (Sentinel & KQL)',
      subtitle: 'Event IDs Windows críticos, Sysmon, pipelines SIEM (Microsoft Sentinel / Wazuh), regras KQL e tuning.',
      definition: [
        'A monitorização SIEM agrega eventos críticos de segurança de sistemas Windows/Linux, Entra ID, M365, endpoints e firewalls num repositório central pesquisável em tempo quase real, aplicando regras analíticas (ex.: KQL no Microsoft Sentinel) para detetar ameaças em curso.',
      ],
      theory: [
        'Saber exatamente o que recolher evita custos exorbitantes de ingestão. Em Windows e Active Directory, os registos por omissão são insuficientes — é essencial ativar *Audit Process Creation* com linha de comandos (`4688`), implantar Sysmon (que regista criação de processos com hashes SHA-256, ligações de rede `Event ID 3`, criação de ficheiros e consultas DNS `Event ID 22`) e recolher eventos de logon (`4624`/`4625`), criação de contas (`4720`), alteração de grupos privilegiados (`4732`/`4728`) e limpeza de logs (`1102`).',
        'No Microsoft Sentinel ou Elastic/Wazuh, os analistas escrevem queries KQL (*Kusto Query Language*) combinando tabelas como `SigninLogs`, `AuditLogs`, `SecurityEvent` e `DeviceProcessEvents` para transformar milhões de eventos brutos em dezenas de alertas fiáveis.',
      ],
      technicalDetails: [
        {
          id: 'mod17-cap06-sub01',
          title: 'Mapa de Windows Security Event IDs & Sysmon Obrigatórios',
          content: [
            '`4624/4625`: Logon com sucesso/falha (atenção a `LogonType 3` rede e `10` RDP); `4688/Sysmon 1`: Criação de processo com argumentos; `4720/4728/4732`: Criação de conta e adição a grupos admin; `1102`: Limpeza do log de segurança (indicador clássico pós-intrusão).',
          ],
        },
        {
          id: 'mod17-cap06-sub02',
          title: 'Otimização de Custos e Data Collection Rules (DCR)',
          content: [
            'Filtrar na origem com Azure Monitor Agent / Data Collection Rules (DCR) ou Sysmon XML configs (excluindo ruído benigno conhecido como agentes de monitorização ou atualizações Windows) reduz em 40–60% o custo do SIEM sem perder deteções críticas.',
          ],
        },
        {
          id: 'mod17-cap06-sub03',
          title: 'Correlação Multi-Fonte em KQL (Identidade + Endpoint)',
          content: [
            'Cruzar logins anómalos de risco no `SigninLogs` com processos suspeitos no `DeviceProcessEvents` do mesmo utilizador dentro de 15 minutos eleva drasticamente a precisão dos alertas.',
          ],
        },
      ],
      architecture: {
        description: [
          'Pipeline de telemetria desde Windows/Sysmon, Linux e Entra ID até à ingestão no SIEM e disparo de regras analíticas KQL.',
        ],
        components: [
          {
            name: 'Sysmon + Azure Monitor Agent / Wazuh Agent',
            role: 'Recolha granular de processos, DNS, rede e Event IDs filtrados na origem.',
            details: 'Envia logs normalizados sobre canal TLS seguro.',
          },
          {
            name: 'Entra ID / M365 Data Connectors',
            role: 'Ingestão de SigninLogs, AuditLogs e alertas Defender XDR.',
            details: 'Visibilidade total sobre logins cloud e alterações de permissões.',
          },
          {
            name: 'Analytics Rules (KQL / Sigma)',
            role: 'Correlação agendada e geração automática de incidentes no SIEM.',
            details: 'Mapeada às táticas MITRE ATT&CK com entidades extraídas.',
          },
        ],
      },
      usageExamples: [
        'Queries KQL reais para Microsoft Sentinel detetando brute-force seguido de logon e execução PowerShell suspeita.',
      ],
      codeExamples: [
        {
          title: 'Regra KQL Microsoft Sentinel: Falhas Sucessivas Seguida de Logon Bem-Sucedido (Text)',
          language: 'text',
          explanation:
            'Consulta KQL que deteta ataques de password spray / força bruta no Entra ID quando um IP falha >=10 vezes e acaba por conseguir autenticar.',
          code: `// Kusto Query Language (KQL) — Microsoft Sentinel / Entra ID SigninLogs
let timeFrame = 1h;
let failedLogins = SigninLogs
| where TimeGenerated > ago(timeFrame)
| where ResultType != "0"
| summarize FailCount = count(), TargetUsers = make_set(UserPrincipalName, 10) by IPAddress
| where FailCount >= 10;
SigninLogs
| where TimeGenerated > ago(timeFrame)
| where ResultType == "0"
| join kind=inner failedLogins on IPAddress
| project TimeGenerated, UserPrincipalName, IPAddress, AppDisplayName, FailCount, TargetUsers`,
        },
        {
          title: 'Auditoria Local de Event IDs Críticos de Segurança no Windows (PowerShell)',
          language: 'powershell',
          explanation:
            'Consulta diretamente o Event Log local `Security` por criações de conta (`4720`), adições a grupos (`4732`) e limpeza de logs (`1102`).',
          code: `Get-WinEvent -FilterHashtable @{
    LogName = 'Security'
    ID = 4720, 4732, 1102
    StartTime = (Get-Date).AddDays(-7)
} -ErrorAction SilentlyContinue |
Select-Object TimeCreated, Id, Message | Format-List`,
        },
      ],
      advantages: [
        'Dá visibilidade unificada sobre o que acontece tanto nos servidores locais como na cloud Microsoft.',
      ],
      limitations: [
        'Sem parsing normalizado e exclusões calibradas, equipas SOC perdem horas em falsos positivos de ferramentas administrativas.',
      ],
      bestPractices: [
        'Usar configuração comunitária madura de Sysmon (ex.: Olaf Hartong `sysmon-modular` ou SwiftOnSecurity) adaptada ao ambiente.',
        'Ativar alerta crítico imediato sempre que o evento `1102` (Audit log cleared) ou `4720` inesperado ocorrer.',
      ],
      enterpriseUseCases: [
        'Implementação e operação de Microsoft Sentinel, Elastic Security ou Wazuh em arquiteturas híbridas.',
      ],
      relatedTechnologies: [
        { name: 'Microsoft Sentinel / Sysmon / Wazuh', relationship: 'Principais tecnologias de recolha granular e correlação SIEM híbrida.' },
      ],
      summary: [
        'SIEM eficaz combina os Event IDs certos (incluindo Sysmon), normalização de logs cloud/on-prem e regras KQL bem calibradas.',
      ],
    },
    {
      id: 'mod17-cap07',
      number: '07',
      title: 'Deteção, Análise, Threat Hunting e Resposta a Incidentes',
      subtitle: 'Investigação de incidentes Microsoft/Cloud, Threat Hunting proativo, contenção rápida SOAR e análise pós-incidente.',
      definition: [
        'A deteção, análise e resposta a incidentes (SecOps / CSIRT) combina monitorização reativa de alertas com caça proativa de ameaças (*Threat Hunting*), contenção técnica rápida de contas e endpoints comprometidos e erradicação completa da persistência atacante.',
      ],
      theory: [
        'Num incidente moderno em ambiente Microsoft, um atacante raramente fica num único equipamento: obtém acesso via phishing/AiTM -> cria regra de reencaminhamento oculta no Outlook ou app OAuth maliciosa -> faz reconhecimento no AD/Entra -> executa ferramentas nativas (*Living off the Land*: `certutil`, `rundll32`, `powershell -enc`) -> tenta mover-se lateralmente.',
        'Por isso, a análise investiga sempre em paralelo Identidade, Correio e Endpoint. A contenção via SOAR/Defender XDR permite isolar o dispositivo da rede mantendo a ligação Live Response para peritagem, revogar sessões Entra ID (`Revoke-MgUserSignInSession`), desativar a conta e bloquear indicadores (hashes/IPs) em toda a organização.',
      ],
      technicalDetails: [
        {
          id: 'mod17-cap07-sub01',
          title: 'Threat Hunting Proativo com Hipóteses MITRE ATT&CK',
          content: [
            'Em vez de esperar por um alerta vermelho, o Threat Hunting formula hipóteses semanais — ex.: "Existem processos `powershell.exe` ou `mshta.exe` lançados a partir do Microsoft Word/Excel ou com argumentos codificados em Base64 (`-enc`)?" — procurando ameaças furtivas que evadiram assinaturas.',
          ],
        },
        {
          id: 'mod17-cap07-sub02',
          title: 'Investigação de Compromisso BEC / Microsoft 365',
          content: [
            'Em suspeitas de Business Email Compromise (BEC), verificar obrigatoriamente regras da caixa de correio (`New-InboxRule`, `Set-InboxRule` movendo emails para RSS/Arquivo), delegações (`Add-MailboxPermission`) e aplicações OAuth recém-consentidas.',
          ],
        },
        {
          id: 'mod17-cap07-sub03',
          title: 'Erradicação de Persistência e Lições Aprendidas',
          content: [
            'Antes de repor o serviço em produção, confirmar remoção de tarefas agendadas (`schtasks`), serviços suspeitos, chaves `Run` do Registry e contas criadas durante a janela do ataque, convertendo cada descoberta em novas deteções permanentes.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo operacional de investigação e contenção coordenada desde o alerta ou hipótese de hunting até à erradicação.',
        ],
        components: [
          {
            name: 'Threat Hunting (KQL / Advanced Hunting)',
            role: 'Pesquisas proativas sobre 30–90 dias de telemetria de processos, DNS e logins.',
            details: 'Identifica Living-off-the-Land e persistência subtil.',
          },
          {
            name: 'SOAR & Live Response Playbooks',
            role: 'Ações automatizadas ou aprovadas com 1 clique (Isolar Host, Revogar Token).',
            details: 'Reduz tempo de contenção de horas para minutos.',
          },
          {
            name: 'Root Cause Analysis & Hardening Loop',
            role: 'Fecha o vetor original e atualiza regras SIEM + baselines.',
            details: 'Impede repetição do mesmo incidente.',
          },
        ],
      },
      usageExamples: [
        'Query KQL de Advanced Hunting para PowerShell suspeito e script de contenção rápida no Microsoft Graph.',
      ],
      codeExamples: [
        {
          title: 'Advanced Hunting KQL: Processos Suspeitos Lançados pelo Office (Text)',
          language: 'text',
          explanation:
            'Query de caça a ameaças em Microsoft Defender XDR identificando ficheiros Office que iniciam shells ou utilitários de transferência.',
          code: `DeviceProcessEvents
| where Timestamp > ago(7d)
| where InitiatingProcessFileName in~ ("winword.exe", "excel.exe", "powerpnt.exe", "outlook.exe")
| where FileName in~ ("cmd.exe", "powershell.exe", "pwsh.exe", "wscript.exe", "mshta.exe", "certutil.exe")
| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName, FileName, ProcessCommandLine
| sort by Timestamp desc`,
        },
        {
          title: 'Contenção Imediata de Identidade Comprometida via Microsoft Graph (PowerShell)',
          language: 'powershell',
          explanation:
            'Desativa a conta suspeita e revoga imediatamente todos os refresh tokens e sessões ativas em M365/Entra ID.',
          code: `# Requer módulo Microsoft.Graph.Users
$UserId = "utilizador.comprometido@empresa.pt"

# 1. Bloquear novos logins na conta
Update-MgUser -UserId $UserId -AccountEnabled:$false

# 2. Invalidar imediatamente todas as sessões e tokens ativos
Revoke-MgUserSignInSession -UserId $UserId
Write-Host "Conta bloqueada e sessões revogadas para $UserId"`,
        },
      ],
      advantages: [
        'Permite cortar ataques em fases iniciais antes da exfiltração de dados ou propagação de ransomware.',
      ],
      limitations: [
        'Automação SOAR sem supervisão em contas críticas (ex.: bloquear um Domain Controller ou conta de serviço ERP) pode causar paragem operacional.',
      ],
      bestPractices: [
        'Manter listas de proteção (*Do-Not-Isolate / Safe List*) nos playbooks automáticos e exigir aprovação humana em ações disruptivas de Tier 0/1.',
      ],
      enterpriseUseCases: [
        'Resposta rápida a phishing AiTM, fraude BEC e tentativas de execução lateral em empresas Microsoft.',
      ],
      relatedTechnologies: [
        { name: 'Microsoft Defender XDR / Sentinel Logic Apps / Velociraptor', relationship: 'Motor integrado de caça a ameaças e orquestração SOAR.' },
      ],
      summary: [
        'Resposta eficaz une Threat Hunting proativo, investigação cruzada de identidade + correio + endpoint e contenção rápida coordenada.',
      ],
    },
    {
      id: 'mod17-cap08',
      number: '08',
      title: 'Gestão de Riscos, SGSI (ISO/IEC 27001) e Implementação de Políticas',
      subtitle: 'Ligação prática entre riscos, controlos técnicos Microsoft/Cloud, políticas implementáveis e auditoria ISO 27001.',
      definition: [
        'A governação prática de Segurança da Informação traduz normas e análises de risco (ISO/IEC 27001:2022 e ISO 27005) em políticas claras e controlos técnicos verificáveis nos sistemas reais — garantindo conformidade contínua, rastreabilidade e evidências objetivas para auditorias.',
      ],
      theory: [
        'Uma política de segurança só gera proteção real quando cada cláusula encontra tradução direta em tecnologia e processos: a Política de Controlo de Acessos traduz-se em Conditional Access, PIM e revisões trimestrais; a Política de Configuração Segura traduz-se em GPOs/Intune Baselines e Azure Policy; a Política de Monitorização traduz-se em retenção de logs SIEM e alertas ativos.',
        'Dentro do SGSI (Sistema de Gestão de Segurança da Informação), a avaliação de riscos determina quais dos 93 controlos do Anexo A da ISO/IEC 27001:2022 são necessários na Declaração de Aplicabilidade (SoA) e permite acompanhar métricas de redução do risco residual ao longo do ciclo PDCA.',
      ],
      technicalDetails: [
        {
          id: 'mod17-cap08-sub01',
          title: 'Mapeamento Controlo ISO 27001:2022 -> Controlo Técnico Microsoft/Linux',
          content: [
            'Exemplos diretos: `A.5.15/A.8.5` (Acessos/Autenticação) -> Entra ID Conditional Access + MFA FIDO2 + AD Tiering; `A.8.8` (Vulnerabilidades) -> Defender TVM + Intune Autopatch; `A.8.15/A.8.16` (Logs/Monitorização) -> Sentinel + Sysmon; `A.8.24` (Criptografia) -> BitLocker + TLS 1.2/1.3.',
          ],
        },
        {
          id: 'mod17-cap08-sub02',
          title: 'Implementação Técnica de Políticas (Policy-as-Code)',
          content: [
            'Sempre que possível, as políticas escritas em PDF devem ser acompanhadas de regras técnicas automáticas (*Policy-as-Code*): políticas DLP no Purview, Azure Policy, regras pre-commit no Git e GPOs versionadas.',
          ],
        },
        {
          id: 'mod17-cap08-sub03',
          title: 'Recolha Contínua de Evidências para Auditoria SGSI',
          content: [
            'Exportar mensalmente ou trimestralmente relatórios de conformidade Intune, Secure Score, revisões de acesso Entra ID e atas de gestão de riscos elimina stress pré-auditoria e demonstra eficácia operacional ao auditor.',
          ],
        },
      ],
      architecture: {
        description: [
          'Alinhamento vertical entre objetivos de risco/ISO 27001, políticas corporativas, implementação técnica nos sistemas e evidências de auditoria.',
        ],
        components: [
          {
            name: 'Matriz de Riscos & SoA ISO 27001:2022',
            role: 'Define riscos prioritários e controlos aplicáveis.',
            details: 'Alinhada às exigências contratuais e legais (RGPD/NIS2).',
          },
          {
            name: 'Políticas & Standards Técnicos',
            role: 'Traduz requisitos de negócio em regras concretas de configuração e operação.',
            details: 'Aprovadas pela Gestão e revistas anualmente.',
          },
          {
            name: 'Automated Compliance & Audit Pack',
            role: 'Relatórios periódicos de Intune, Defender CSPM, IAM Reviews e SIEM.',
            details: 'Comprova funcionamento efetivo (*Operating Effectiveness*).',
          },
        ],
      },
      usageExamples: [
        'Mapeamento executável entre controlos Anexo A da ISO 27001:2022, implementação técnica e evidência gerada.',
      ],
      codeExamples: [
        {
          title: 'Matriz de Tradução Política -> Implementação Técnica & Evidência ISO 27001 (YAML)',
          language: 'yaml',
          explanation:
            'Documento vivo usado por equipas híbridas para alinhar trabalho técnico diário aos controlos auditáveis do SGSI.',
          code: `policy_to_control_mapping:
  - policy: "Política de Controlo de Acessos e Identidades"
    iso27001_controls: ["A.5.15", "A.5.16", "A.8.2", "A.8.5"]
    technical_implementation:
      - "Entra ID Conditional Access (MFA FIDO2 obrigatório)"
      - "PIM Just-in-Time para roles administrativos"
      - "AD Tiering + Windows LAPS"
    audit_evidence: "Export mensal de Conditional Access + Access Reviews Q1-Q4"

  - policy: "Política de Proteção de Endpoints e Hardening"
    iso27001_controls: ["A.8.1", "A.8.7", "A.8.9", "A.8.24"]
    technical_implementation:
      - "Microsoft Intune Security Baseline + BitLocker"
      - "Defender for Endpoint com regras ASR"
    audit_evidence: "Relatório Device Compliance Intune (>=98%)"`,
        },
        {
          title: 'Verificação Automática de Conformidade de Políticas em Subscrição / Ambiente (Python)',
          language: 'python',
          explanation:
            'Calcula o índice de conformidade técnica face aos controlos obrigatórios do SGSI antes de revisões de gestão.',
          code: `controls_status = [
    ("A.5.15 MFA Admins", True),
    ("A.8.7 EDR Cobertura >98%", True),
    ("A.8.8 Patches Críticos <7d", False),
    ("A.8.13 Backup Imutável Testado", True),
]

passed = sum(1 for _, ok in controls_status if ok)
print(f"Conformidade Técnica SGSI: {passed}/{len(controls_status)} ({passed/len(controls_status)*100:.0f}%)")
for name, ok in controls_status:
    if not ok:
        print(" -> Ação Corretiva necessária em:", name)`,
        },
      ],
      advantages: [
        'Garante que a certificação ISO 27001 reflete segurança técnica real e automatiza a preparação de auditorias.',
      ],
      limitations: [
        'Políticas técnicas rígidas sem canal claro de gestão de exceções levam equipas a contornar controlos (*Shadow IT*).',
      ],
      bestPractices: [
        'Manter cada política curta, acionável e diretamente ligada a métricas reais nos painéis técnicos.',
      ],
      enterpriseUseCases: [
        'Alinhamento de equipas de Sistemas/Cloud Microsoft com auditorias ISO/IEC 27001:2022 e NIS2.',
      ],
      relatedTechnologies: [
        { name: 'Microsoft Purview Compliance Manager / Azure Policy', relationship: 'Avaliação automática de conformidade contínua face à ISO 27001.' },
      ],
      summary: [
        'O sucesso do SGSI reside em ligar cada política e risco ISO 27001 a controlos técnicos automatizados e verificáveis.',
      ],
    },
    {
      id: 'mod17-cap09',
      number: '09',
      title: 'Continuidade de Negócio, Backup e Recuperação Perante Incidentes',
      subtitle: 'Recuperação de Active Directory, backups imutáveis híbridos, Azure Backup, Clean Room e testes regulares pós-incidente.',
      definition: [
        'A continuidade de negócio e recuperação perante incidentes assegura que, mesmo após um ataque destrutivo de ransomware, falha grave de datacenter ou erro humano catastrófico, a organização consegue restaurar a sua infraestrutura de identidade, servidores críticos e dados cloud dentro dos objetivos de RPO e RTO sem reinfeção.',
      ],
      theory: [
        'Num ataque grave contra uma infraestrutura Microsoft, os atacantes visam primeiro destruir os repositórios de backup (usando credenciais de domínio) e encriptar os Domain Controllers. Sem Active Directory funcional, aplicações, VPN, acessos e partilhas de ficheiros deixam de autenticar.',
        'A resiliência ciber-resiliente exige: 1) Separar totalmente o plano de autenticação dos servidores de backup do AD corporativo; 2) Regra 3-2-1-1-0 com repositórios imutáveis locais (Linux Hardened XFS) e cloud (Azure Immutable Vault / S3 Object Lock COMPLIANCE); 3) Plano específico e testado de *Active Directory Forest Recovery* (System State + proteção de contas Tier 0); e 4) Recuperação inicial em *Clean Room* isolada para varrimento EDR/antimalware e mudança de credenciais antes de reconectar à rede.',
      ],
      technicalDetails: [
        {
          id: 'mod17-cap09-sub01',
          title: 'Active Directory Forest Recovery e Isolamento de Backups Tier 0',
          content: [
            'Os backups de System State dos Domain Controllers nunca devem permanecer acessíveis no mesmo domínio AD. Em caso de compromisso total do AD, restaura-se apenas o primeiro DC por rede isolada, limpam-se metadados dos restantes, roda-se a conta `krbtgt` duas vezes e promovem-se novos DCs limpos.',
          ],
        },
        {
          id: 'mod17-cap09-sub02',
          title: 'Azure Backup Immutable Vaults, Soft Delete e Multi-User Authorization',
          content: [
            'No Azure Recovery Services Vault, ativar *Soft Delete* (retenção mínima de 14 dias após eliminação), *Immutable Vault* (WORM bloqueado) e *Multi-User Authorization (MUA)* exige aprovação de um segundo administrador independente antes de alterar políticas ou tentar apagar pontos de recuperação.',
          ],
        },
        {
          id: 'mod17-cap09-sub03',
          title: 'Integração Resposta a Incidentes ↔ Disaster Recovery (Clean Room)',
          content: [
            'Ao recuperar de um ciberincidente, não basta restaurar o último snapshot: se o malware entrou há 10 dias, o backup de ontem está infetado. O restauro faz-se numa VLAN Clean Room sem saída Internet, corre-se scan EDR completo e verificam-se artefactos de persistência antes do regresso a produção.',
          ],
        },
      ],
      architecture: {
        description: [
          'Arquitetura de recuperação ciber-resiliente protegendo Active Directory, servidores híbridos e backups cloud contra eliminação maliciosa.',
        ],
        components: [
          {
            name: 'Backup Management Plane Isolado',
            role: 'Consola de backup fora do domínio AD corporativo com MFA dedicado.',
            details: 'Bloqueia acesso lateral mesmo se o AD cair.',
          },
          {
            name: 'Immutable Storage (XFS Hardened + Azure/S3 WORM)',
            role: 'Impede encriptação ou remoção de pontos de recuperação antes da expiração.',
            details: 'Protegido por Soft Delete e Multi-User Authorization.',
          },
          {
            name: 'Clean Room Sandbox & AD Forest Recovery',
            role: 'Ambiente isolado de validação pós-incidente e testes periódicos de restauro.',
            details: 'Garante RTO realista e ausência de persistência oculta.',
          },
        ],
      },
      usageExamples: [
        'Checklist técnico de prontidão de recuperação AD/Backup e verificação de imutabilidade/soft-delete.',
      ],
      codeExamples: [
        {
          title: 'Verificação de Backup de System State AD & Saúde de Replicação (PowerShell)',
          language: 'powershell',
          explanation:
            'Audita a saúde de replicação entre Domain Controllers e verifica a data do último backup válido do Active Directory (tombstone check).',
          code: `# Verificar estado de replicação AD entre todos os DCs
repadmin /replsummary

# Consultar data do último backup gravado nas partições AD (essencial contra Tombstone Lifetime)
repadmin /showbackup

# Verificar estado de cópias de segurança locais Windows Server Backup (se aplicável)
Get-WBSummary | Select-Object LastSuccessfulBackupTime, LastBackupResultHR`,
        },
        {
          title: 'Auditoria de Conformidade Ciber-Resiliente de Backups (YAML)',
          language: 'yaml',
          explanation:
            'Critérios obrigatórios verificados trimestralmente para garantir recuperação real perante ransomware ou falha grave.',
          code: `cyber_recovery_readiness:
  identity_isolation:
    backup_server_outside_ad_domain: true
    dedicated_mfa_for_backup_console: true
  immutability_and_cloud:
    onprem_repo: "Linux Hardened XFS (reflink + immutable)"
    cloud_vault: "Azure Recovery Services Immutable + Soft Delete + MUA"
  recovery_testing:
    ad_forest_recovery_drill: semi_annual
    clean_room_malware_scan_before_prod: true
    last_restore_verified_status: "PASS (RTO medido: 38 min)"`,
        },
      ],
      advantages: [
        'Assegura que mesmo no pior cenário de ciberataque existe sempre uma cópia limpa, intacta e recuperável para retomar o negócio.',
      ],
      limitations: [
        'Backups sem testes práticos periódicos de restauro completo (incluindo AD e bases de dados) falham frequentemente no momento real de crise.',
      ],
      bestPractices: [
        'Testar trimestralmente o restauro de uma VM crítica + base de dados + verificação funcional numa VLAN isolada (Clean Room).',
        'Documentar e guardar em suporte offline os procedimentos passo a passo de recuperação do Tier 0 (AD, DNS, Firewall, Backup).',
      ],
      enterpriseUseCases: [
        'Conformidade com ISO 27001 A.8.13/A.5.30 (ICT readiness for business continuity), DORA e planos anti-ransomware.',
      ],
      relatedTechnologies: [
        { name: 'Azure Backup (Immutable + MUA) / Veeam Hardened Repo / Rubrik', relationship: 'Plataformas empresariais para imutabilidade e recuperação limpa.' },
      ],
      summary: [
        'Resiliência real combina isolamento de credenciais de backup, imutabilidade WORM, proteção Tier 0 do AD e testes regulares em Clean Room.',
      ],
    },
  ],
};
