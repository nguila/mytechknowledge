import { ModuleData } from '../../types/knowledge';

export const module18: ModuleData = {
  id: 'ecossistema-microsoft-defender-auditorias',
  number: '18',
  slug: 'microsoft-365-azure-defender-entra-intune-auditorias',
  title: 'Segurança Microsoft 365, Azure, Defender, Entra ID, Testes e Auditorias',
  shortTitle: 'M365, Defender & Auditorias',
  domain: 'protecao-continuidade',
  domainLabel: 'Proteção & Continuidade',
  iconName: 'Cloud',
  description:
    'Domínio operacional completo da stack de segurança Microsoft e governação externa: Microsoft 365 e Azure; Microsoft Defender XDR (MDE, MDO, MDI, MDA); Microsoft Entra ID; gestão e segurança de dispositivos com Intune (MDM/MAM); ferramentas de monitorização e análise; testes de segurança e vulnerabilidades; segurança de fornecedores/serviços externos e participação prática em auditorias ISO 27001.',
  objectives: [
    'Configurar e operar segurança em Microsoft 365, Azure, Microsoft Defender XDR e Microsoft Entra ID.',
    'Gerir segurança de dispositivos e endpoints (Windows, macOS, iOS, Android) com Microsoft Intune (MDM/MAM).',
    'Utilizar ferramentas de monitorização, análise de vulnerabilidades e testes de segurança (Pentest, BAS, Purple Team).',
    'Conduzir avaliações de fornecedores externos (TPRM/Shadow IT) e participar ativamente em auditorias ISO/IEC 27001.',
  ],
  chapters: [
    {
      id: 'mod18-cap01',
      number: '01',
      title: 'Segurança Operacional em Microsoft 365 e Azure',
      subtitle: 'Secure Score, Exchange Online, SharePoint/Teams, Managed Identities, Key Vault e arquitetura segura Azure.',
      definition: [
        'A operação de segurança em Microsoft 365 e Azure consiste em proteger identidades, correio eletrónico, ficheiros colaborativos e cargas aplicacionais na nuvem Microsoft através de configurações endurecidas por omissão, gestão segura de segredos e redução contínua de riscos de exposição.',
      ],
      theory: [
        'No Microsoft 365, o risco principal concentra-se em partilhas externas anónimas no SharePoint/OneDrive ("Anyone with the link"), regras automáticas de reencaminhamento de e-mails para fora da empresa, ficheiros sensíveis sem etiquetagem Microsoft Purview e contas sem autenticação forte.',
        'No Azure, a segurança de plataforma assenta em eliminar credenciais estáticas no código usando *Managed Identities* (ligando App Services/VMs ao Azure Key Vault sem passwords), isolar bases de dados com Private Endpoints + Private DNS, ativar criptografia gerida e monitorizar continuamente o Microsoft Secure Score.',
      ],
      technicalDetails: [
        {
          id: 'mod18-cap01-sub01',
          title: 'Hardening de SharePoint, OneDrive, Teams e Exchange Online',
          content: [
            'Desativar criação de links anónimos globais, impor expiração automática em partilhas externas (ex.: 30 dias), bloquear auto-forwarding externo de e-mail via Anti-Spam Outbound Policy e restringir federação Teams apenas a domínios parceiros aprovados.',
          ],
        },
        {
          id: 'mod18-cap01-sub02',
          title: 'Segurança de Recursos Azure: Key Vault, Managed Identities e NSGs',
          content: [
            'Guardar certificados, chaves API e strings de ligação no Azure Key Vault com *RBAC authorization*, *Soft Delete* e *Purge Protection* ativos, acedidos exclusivamente por *Managed Identities* sem segredos em variáveis de ambiente.',
          ],
        },
        {
          id: 'mod18-cap01-sub03',
          title: 'Gestão do Microsoft Secure Score como Roadmap Técnico',
          content: [
            'O Microsoft Secure Score pontua ações concretas de melhoria em Identidade, Dispositivos, Dados e Aplicações — devendo ser acompanhado semanalmente como métrica objetiva de redução de exposição no tenant.',
          ],
        },
      ],
      architecture: {
        description: [
          'Visão integrada da proteção Zero Trust ligando Entra ID, Intune, cargas M365/Azure, família Microsoft Defender XDR e conformidade ISO 27001.',
        ],
        diagramId: 'm365-defender-entra-intune',
        components: [
          {
            name: 'Microsoft 365 Security & Purview',
            role: 'Controlo de partilhas externas, e-mail seguro, etiquetas de sensibilidade e DLP.',
            details: 'Impede saída acidental de dados confidenciais e RGPD.',
          },
          {
            name: 'Azure Security & Key Vault',
            role: 'Managed Identities, Private Endpoints, NSGs e Azure Firewall/WAF.',
            details: 'Elimina exposição pública de armazenamento e bases PaaS.',
          },
          {
            name: 'Microsoft Secure Score',
            role: 'Avaliação dinâmica de conformidade do tenant e prioridades de mitigação.',
            details: 'Regista histórico de evolução para comités de segurança.',
          },
        ],
      },
      usageExamples: [
        'Auditoria Exchange Online contra regras de reencaminhamento externo e verificação de segurança de Key Vault via Azure CLI.',
      ],
      codeExamples: [
        {
          title: 'Auditoria Exchange Online: Detetar Regras de Reencaminhamento Externo (PowerShell)',
          language: 'powershell',
          explanation:
            'Identifica caixas de correio com forwarding configurado (`ForwardingSmtpAddress`), um dos indicadores clássicos de compromisso BEC.',
          code: `# Requer ExchangeOnlineManagement
Get-Mailbox -ResultSize Unlimited |
  Where-Object { $_.ForwardingSmtpAddress -ne $null -or $_.ForwardingAddress -ne $null } |
  Select-Object UserPrincipalName, ForwardingSmtpAddress, DeliverToMailboxAndForward |
  Format-Table -AutoSize`,
        },
        {
          title: 'Verificar Soft Delete e Purge Protection em Azure Key Vaults (Bash / Azure CLI)',
          language: 'bash',
          explanation:
            'Confirma que todos os cofres de segredos Azure têm proteção contra eliminação permanente e RBAC ativo.',
          code: `#!/usr/bin/env bash
az keyvault list --query "[].{Name:name, SoftDelete:properties.enableSoftDelete, PurgeProt:properties.enablePurgeProtection, RBAC:properties.enableRbacAuthorization}" -o table`,
        },
      ],
      advantages: [
        'Reduz dramaticamente exposição de dados colaborativos e elimina segredos estáticos em arquiteturas Azure.',
      ],
      limitations: [
        'Configurações muito restritivas de partilha externa no SharePoint/Teams exigem comunicação clara às áreas comerciais sobre processos aprovados.',
      ],
      bestPractices: [
        'Ativar *Unified Audit Log* no Microsoft Purview para reter logs de atividade M365 durante pelo menos 180–365 dias.',
      ],
      enterpriseUseCases: [
        'Endurecimento inicial (*Tenant Hardening*) após migração para Microsoft 365 e Azure.',
      ],
      relatedTechnologies: [
        { name: 'Microsoft Purview / Azure Key Vault / Maester', relationship: 'Ferramentas de auditoria de dados, segredos e testes automatizados de tenant M365.' },
      ],
      summary: [
        'Segurança em M365 e Azure combina partilha controlada, proteção de segredos com Managed Identities/Key Vault e acompanhamento do Secure Score.',
      ],
    },
    {
      id: 'mod18-cap02',
      number: '02',
      title: 'Microsoft Defender XDR (MDE, MDO, MDI, MDA) em Profundidade',
      subtitle: 'Correlação unificada Endpoint, Office 365, Identity e Cloud Apps, Automatic Attack Disruption e Live Response.',
      definition: [
        'O Microsoft Defender XDR unifica quatro pilares defensivos num único portal de deteção e resposta: Defender for Endpoint (MDE), Defender for Office 365 (MDO), Defender for Identity (MDI) e Defender for Cloud Apps (MDA), correlacionando alertas numa cadeia de ataque completa e automatizando contenção.',
      ],
      theory: [
        'Em vez de investigar alertas isolados em quatro consolas separadas, o Defender XDR agrupa automaticamente eventos relacionados no mesmo incidente: se um utilizador recebe um e-mail phishing (MDO), executa um ficheiro suspeito no portátil (MDE), faz reconhecimento Kerberos no Active Directory (MDI) e descarrega ficheiros em massa do SharePoint (MDA), tudo aparece numa única história cronológica.',
        'A funcionalidade *Automatic Attack Disruption* atua em segundos perante ataques de alta confiança (ex.: ransomware operado por humanos ou AiTM), suspendendo a conta no Entra ID/AD e isolando os endpoints afetados mesmo fora de horas antes da intervenção manual do analista.',
      ],
      technicalDetails: [
        {
          id: 'mod18-cap02-sub01',
          title: 'MDE (Endpoint) & MDI (Active Directory Sensors)',
          content: [
            'MDE fornece EDR comportamental, regras ASR, controlo web e *Live Response* (shell remota auditada para recolher ficheiros ou parar processos). MDI instala sensores leves diretamente nos Domain Controllers detetando DCSync, Pass-the-Hash, Kerberoasting e recon LDAP.',
          ],
        },
        {
          id: 'mod18-cap02-sub02',
          title: 'MDO (Office 365) & MDA (Cloud Apps / SaaS)',
          content: [
            'MDO protege contra links maliciosos em tempo de clique (*Safe Links*), detona anexos em sandbox (*Safe Attachments*) e oferece *Attack Simulation Training*. MDA descobre Shadow IT pelos logs de firewall/proxy e aplica políticas de sessão em apps SaaS.',
          ],
        },
        {
          id: 'mod18-cap02-sub03',
          title: 'Threat Analytics & Custom Detections',
          content: [
            'O painel *Threat Analytics* publica relatórios atualizados de campanhas ativas mostrando imediatamente quantos dispositivos do tenant estão vulneráveis ou expostos a essa ameaça específica.',
          ],
        },
      ],
      architecture: {
        description: [
          'Correlação nativa entre sensores de Endpoint, Correio, Domain Controllers e SaaS dentro do motor Defender XDR.',
        ],
        components: [
          {
            name: 'MDE + MDI Sensors',
            role: 'Visibilidade de processo/rede no endpoint e autenticação Kerberos/NTLM no AD.',
            details: 'Cobre dispositivos geridos Windows/Linux/macOS e DCs.',
          },
          {
            name: 'MDO + MDA Connectors',
            role: 'Inspeção de e-mails, anexos e sessões em aplicações Cloud/SaaS.',
            details: 'Atua via ZAP (*Zero-hour Auto Purge*) removendo e-mails já entregues.',
          },
          {
            name: 'XDR Correlation & Attack Disruption',
            role: 'Agrupa alertas e aplica contenção automática de conta e dispositivo.',
            details: 'Preserva provas e envia eventos para o Microsoft Sentinel.',
          },
        ],
      },
      usageExamples: [
        'Queries KQL em Defender XDR Advanced Hunting para investigar ataques de correio e deteções de identidade MDI.',
      ],
      codeExamples: [
        {
          title: 'Advanced Hunting KQL: Correlação E-mail Entregue + Clique Malicioso (Text)',
          language: 'text',
          explanation:
            'Investiga que utilizadores clicaram em URLs posteriormente classificados como phishing no Microsoft Defender for Office 365.',
          code: `UrlClickEvents
| where Timestamp > ago(7d)
| where ActionType == "ClickAllowed" or IsClickedThrough == true
| join kind=inner (
    EmailEvents
    | where ThreatTypes has "Phish"
) on NetworkMessageId
| project Timestamp, AccountUpn, Url, ThreatTypes, Subject`,
        },
        {
          title: 'Verificação de Estado do Agente Microsoft Defender no Endpoint (PowerShell)',
          language: 'powershell',
          explanation:
            'Confirma localmente que proteção em tempo real, proteção cloud (MAPS), tamper protection e motor EDR estão ativos.',
          code: `Get-MpComputerStatus | Select-Object AMRunningMode, AntivirusEnabled, RealTimeProtectionEnabled, BehaviorMonitorEnabled, IsTamperProtected, AntispywareSignatureLastUpdated`,
        },
      ],
      advantages: [
        'Correlação nativa entre camadas reduz drasticamente o tempo de triagem e trava ataques multi-vetor automaticamente.',
      ],
      limitations: [
        'Requer licenciamento adequado (ex.: M365 E5 ou Defender Suite) e correta calibração de exclusões para evitar impacto em ferramentas de build/backup.',
      ],
      bestPractices: [
        'Ativar *Tamper Protection* no Defender para impedir que atacantes ou administradores locais comprometidos desativem o antivírus/EDR.',
        'Ativar *Zero-hour Auto Purge (ZAP)* no MDO para remover automaticamente e-mails maliciosos após entrega.',
      ],
      enterpriseUseCases: [
        'Operação diária de equipas SecOps protegendo ambientes híbridos 100% integrados no ecossistema Microsoft.',
      ],
      relatedTechnologies: [
        { name: 'Microsoft Defender for Cloud / Sentinel', relationship: 'Integração direta bidirecional de incidentes XDR e alertas cloud.' },
      ],
      summary: [
        'Defender XDR une MDE, MDO, MDI e MDA numa visão única com disrupção automática e Threat Analytics integrado.',
      ],
    },
    {
      id: 'mod18-cap03',
      number: '03',
      title: 'Microsoft Entra ID Avançado (Protection, PIM, Access Reviews & Apps)',
      subtitle: 'Entra ID Protection, deteção de risco de utilizador/sessão, PIM, revisões de acesso e governação de apps OAuth.',
      definition: [
        'O Microsoft Entra ID (anteriormente Azure AD) é o plano de controlo central de identidades cloud e híbridas. A sua operação avançada combina proteção dinâmica baseada em risco (*ID Protection*), elevação Just-in-Time (*PIM*), recertificação periódica (*Access Reviews*) e governação estrita de aplicações empresariais.',
      ],
      theory: [
        'Autenticação estática (só password + MFA simples) já não basta se um cookie de sessão for roubado via proxy AiTM ou infostealer. O *Entra ID Protection* analisa sinais em tempo real (viagens impossíveis, IPs anónimos Tor, credenciais vazadas na dark web, token anomalies) atribuindo um nível de *Sign-in Risk* e *User Risk* — permitindo políticas automáticas de Conditional Access que exigem troca imediata de password ou bloqueiam o acesso se o risco for Alto.',
        'Adicionalmente, muitas organizações sofrem fugas silenciosas através de *Enterprise Applications* (apps OAuth de terceiros autorizadas com permissões amplas como `Mail.ReadWrite` ou `Files.Read.All`). Limitar o consentimento apenas a administradores (*Admin Consent Workflow*) e auditar segredos de App Registrations fecha esta superfície.',
      ],
      technicalDetails: [
        {
          id: 'mod18-cap03-sub01',
          title: 'Políticas Baseadas em Risco (User Risk & Sign-in Risk)',
          content: [
            'Configurar duas políticas Conditional Access essenciais: 1) Se `Sign-in Risk == High`, exigir MFA resistente a phishing ou bloquear; 2) Se `User Risk == High`, exigir alteração segura de palavra-passe com MFA ou bloquear até remediação no SOC.',
          ],
        },
        {
          id: 'mod18-cap03-sub02',
          title: 'Entra ID Governance: PIM e Access Reviews Automáticos',
          content: [
            'PIM garante que nenhum administrador tem role *Global Admin*, *Security Admin* ou *Azure Owner* permanente (*Eligible* em vez de *Active*). *Access Reviews* enviam automaticamente notificações trimestrais aos gestores para confirmar quem deve manter acesso a grupos críticos e contas de convidados (B2B Guests).',
          ],
        },
        {
          id: 'mod18-cap03-sub03',
          title: 'Governação de Aplicações Empresariais e Workload Identities',
          content: [
            'Substituir segredos de clientes (*Client Secrets*) com validade longa por *Federated Identity Credentials* (OIDC em GitHub Actions / Azure DevOps) ou certificados monitorizados para expiração.',
          ],
        },
      ],
      architecture: {
        description: [
          'Motor de avaliação de risco em tempo real no Entra ID articulando sinais de sessão, elevação PIM e governação de aplicações externas.',
        ],
        components: [
          {
            name: 'Entra ID Protection',
            role: 'Calcula Sign-in Risk e User Risk usando inteligência global Microsoft.',
            details: 'Alimenta diretamente o Conditional Access e o Sentinel.',
          },
          {
            name: 'Privileged Identity Management (PIM)',
            role: 'Ativação temporária (1–8h) de roles Entra e Azure RBAC com MFA/aprovação.',
            details: 'Elimina privilégios permanentes no tenant.',
          },
          {
            name: 'Enterprise Apps & Access Reviews',
            role: 'Fluxo de aprovação administrativa de OAuth apps e revisão trimestral de convidados.',
            details: 'Evita persistência escondida via tokens de terceiros.',
          },
        ],
      },
      usageExamples: [
        'Auditoria de privilégios perigosos em Enterprise Applications e estado de risco no Entra ID via Microsoft Graph.',
      ],
      codeExamples: [
        {
          title: 'Auditoria de Aplicações OAuth com Permissões Críticas no Entra ID (PowerShell)',
          language: 'powershell',
          explanation:
            'Lista Service Principals que possuem permissões de alto impacto (ex.: leitura global de correio ou gestão de diretório) para revisão periódica.',
          code: `# Requer Microsoft.Graph.Applications
$DangerPerms = @("Mail.Read", "Mail.ReadWrite", "Directory.ReadWrite.All", "RoleManagement.ReadWrite.Directory")

Get-MgServicePrincipal -All | ForEach-Object {
    $sp = $_
    Get-MgServicePrincipalAppRoleAssignment -ServicePrincipalId $sp.Id -ErrorAction SilentlyContinue |
      Where-Object { $_.AppRoleId } |
      Select-Object @{N='AppName';E={$sp.DisplayName}}, ResourceDisplayName, CreatedDateTime
} | Select-Object -First 20`,
        },
        {
          title: 'Checklist de Configuração Zero-Trust no Entra ID (YAML)',
          language: 'yaml',
          explanation:
            'Conjunto mínimo recomendado de políticas de governação de identidades para auditorias ISO 27001 e redução de risco.',
          code: `entra_id_hardening:
  user_consent_to_apps: "Disabled_Require_Admin_Consent_Workflow"
  pim_standing_global_admins_max: 0   # apenas contas Break-Glass em cofre
  guest_access_review_cadence: "Quarterly"
  risk_policies:
    high_signin_risk: "Block_or_Require_PhishingResistant_MFA"
    high_user_risk: "Require_Password_Reset_and_MFA"
  token_protection: "Enabled_for_Supported_Desktop_Apps"`,
        },
      ],
      advantages: [
        'Automatiza bloqueio de logins suspeitos e impede acessos invisíveis via contas de convidados ou apps OAuth esquecidas.',
      ],
      limitations: [
        'ID Protection (User/Sign-in Risk policies) requer licenciamento Entra ID P2; Access Reviews requer P2 / Entra ID Governance.',
      ],
      bestPractices: [
        'Desativar criação livre de *App Registrations* por utilizadores comuns e exigir fluxo de aprovação para consentimento de apps.',
        'Configurar expiração automática e revisão trimestral para todas as contas B2B *Guest*.',
      ],
      enterpriseUseCases: [
        'Proteção contra ataques AiTM/token hijacking e cumprimento estrito de revisões de acesso ISO 27001.',
      ],
      relatedTechnologies: [
        { name: 'Microsoft Graph PowerShell / Conditional Access Templates', relationship: 'Automação e auditoria declarativa de políticas Entra ID.' },
      ],
      summary: [
        'Entra ID Protection, PIM, Access Reviews e controlo OAuth elevam a identidade de ponto fraco a barreira adaptativa contínua.',
      ],
    },
    {
      id: 'mod18-cap04',
      number: '04',
      title: 'Gestão e Segurança de Dispositivos e Endpoints (Microsoft Intune)',
      subtitle: 'MDM vs. MAM, políticas de conformidade, Security Baselines, Windows Autopilot e BitLocker/FileVault.',
      definition: [
        'A gestão unificada de endpoints (UEM / MDM) com Microsoft Intune assegura que todos os dispositivos corporativos (Windows, macOS, iOS, Android) estão inventariados, encriptados, atualizados e conformes antes de o Entra ID permitir o acesso aos dados da empresa.',
      ],
      theory: [
        'A ligação entre Intune e Conditional Access cria uma regra poderosa: "Mesmo com password e MFA corretos, só acedes ao M365/Azure se o teu dispositivo estiver marcado como *Compliant*". Para ser *Compliant*, o Intune verifica em tempo real se o disco está encriptado (BitLocker/FileVault), se o Defender EDR está ativo e com risco Baixo, se a firewall está ligada e se o SO cumpre a versão mínima exigida.',
        'Para dispositivos pessoais (BYOD — telemóveis de colaboradores sem gestão completa MDM), utilizam-se políticas MAM (*App Protection Policies*), criando um contentor cifrado nas apps Outlook/Teams/OneDrive que impede copiar texto ou guardar anexos empresariais para armazenamento pessoal sem controlar o resto do telemóvel.',
      ],
      technicalDetails: [
        {
          id: 'mod18-cap04-sub01',
          title: 'Políticas de Conformidade (Device Compliance) + Risk-Based Access',
          content: [
            'Definir período de graça curto (ex.: 24–72h) com notificação automática ao utilizador antes de marcar o dispositivo como *Non-Compliant* e bloquear o acesso corporativo via Conditional Access.',
          ],
        },
        {
          id: 'mod18-cap04-sub02',
          title: 'Intune Security Baselines, BitLocker & Cloud LAPS',
          content: [
            'Implantar perfis de configuração para encriptação silenciosa BitLocker (XTS-AES 256) com backup automático da chave de recuperação no Entra ID e ativar Windows LAPS gerido diretamente na cloud sem depender de GPOs locais.',
          ],
        },
        {
          id: 'mod18-cap04-sub03',
          title: 'App Protection Policies (MAM) para Cenários BYOD',
          content: [
            'Nos dispositivos móveis pessoais, MAM exige PIN biométrico na app Outlook/Teams, bloqueia capturas de ecrã/copy-paste para apps não geridas e permite *Selective Wipe* (apagar apenas dados da empresa quando o colaborador sai).',
          ],
        },
      ],
      architecture: {
        description: [
          'Integração contínua entre estado de saúde do dispositivo no Intune/Defender e decisão de acesso no Entra ID.',
        ],
        components: [
          {
            name: 'Windows Autopilot & Enrollment',
            role: 'Provisionamento zero-touch com conta padrão (sem privilégios Admin local).',
            details: 'Utilizador recebe portátil configurado automaticamente via cloud.',
          },
          {
            name: 'Endpoint Security & Compliance Policies',
            role: 'Avalia BitLocker, Firewall, OS Patch, Defender Risk Score e Jailbreak/Root.',
            details: 'Atualiza flag `isCompliant` no objeto dispositivo Entra ID.',
          },
          {
            name: 'MAM Container (iOS/Android)',
            role: 'Protege dados M365 ao nível aplicacional em equipamentos BYOD.',
            details: 'Equilibra privacidade pessoal com controlo DLP corporativo.',
          },
        ],
      },
      usageExamples: [
        'Especificação de política de conformidade Intune e comandos locais Windows para confirmar encriptação BitLocker e ligação MDM.',
      ],
      codeExamples: [
        {
          title: 'Verificação Local de Encriptação BitLocker e Estado MDM/Entra Join (PowerShell)',
          language: 'powershell',
          explanation:
            'Comandos de diagnóstico rápido para confirmar se um portátil Windows está corretamente ligado ao Entra ID/Intune e encriptado.',
          code: `# Verificar estado de Entra Join e MDM Enrollment
dsregcmd /status | Select-String -Pattern "AzureAdJoined|EnterpriseJoined|DomainJoined|MdmUrl"

# Confirmar encriptação BitLocker no volume do sistema (C:)
Get-BitLockerVolume -MountPoint C: | Select-Object MountPoint, VolumeStatus, EncryptionMethod, ProtectionStatus`,
        },
        {
          title: 'Baseline Declarativa de Device Compliance & MAM (YAML)',
          language: 'yaml',
          explanation:
            'Requisitos técnicos padrão aplicados via Microsoft Intune para dispositivos corporativos e móveis BYOD.',
          code: `intune_security_baseline:
  corporate_devices_mdm:
    require_bitlocker_or_filevault: true
    require_defender_healthy: true
    max_allowed_device_threat_level: "Low"
    standard_user_only: true   # remover direitos Local Admin via Autopilot
  byod_mobile_mam:
    require_app_pin_or_biometrics: true
    restrict_cut_copy_paste_to_managed_apps: true
    block_jailbroken_or_rooted_devices: true`,
        },
      ],
      advantages: [
        'Impede acessos a partir de equipamentos perdidos, sem encriptação ou infetados e elimina privilégios de administrador local nas estações.',
      ],
      limitations: [
        'Programadores ou equipas técnicas podem necessitar de fluxo temporário controlado (ex.: Endpoint Privilege Management - EPM) para instalar ferramentas específicas.',
      ],
      bestPractices: [
        'Remover direitos de Administrador Local aos utilizadores finais usando Autopilot + Microsoft Intune EPM (elevação pontual auditada de aplicações aprovadas).',
      ],
      enterpriseUseCases: [
        'Gestão moderna de frotas remotas/híbridas e programas de conformidade ISO 27001 A.8.1 (User endpoint devices).',
      ],
      relatedTechnologies: [
        { name: 'Windows Autopilot / Intune EPM / Jamf (macOS)', relationship: 'Provisionamento seguro e elevação controlada sem contas Admin permanentes.' },
      ],
      summary: [
        'Intune fecha o ciclo Zero Trust garantindo que apenas dispositivos saudáveis, encriptados e geridos acedem aos recursos empresariais.',
      ],
    },
    {
      id: 'mod18-cap05',
      number: '05',
      title: 'Ferramentas de Monitorização e Análise de Segurança',
      subtitle: 'Microsoft Sentinel, Log Analytics, Purview Audit Search, correlacionamento de telemetria e caça KQL.',
      definition: [
        'As ferramentas de monitorização e análise de segurança (Microsoft Sentinel, Defender Advanced Hunting, Log Analytics e Purview Audit) permitem transformar grandes volumes de eventos brutos em deteções acionáveis, investigações forenses rápidas e painéis operacionais de saúde.',
      ],
      theory: [
        'Uma operação madura distingue três camadas de análise: 1) Alertas em tempo real (Analytics Rules agendadas no Sentinel ou alertas nativos Defender XDR); 2) Investigação profunda / *Audit Log Search* no Purview para reconstruir exatamente que ficheiros foram descarregados ou lidos por uma conta comprometida (`FileAccessed`, `FileDownloaded`); e 3) *Workbooks* e métricas MTTD/MTTR para gerir eficácia do SOC.',
        'A criação de *Watchlists* no Sentinel (listas dinâmicas de utilizadores VIP, servidores Tier 0, intervalos IP de escritórios ou fornecedores) enriquece queries KQL reduzindo falsos positivos e elevando severidade quando um ativo crítico é visado.',
      ],
      technicalDetails: [
        {
          id: 'mod18-cap05-sub01',
          title: 'Conectores Microsoft Sentinel e Retenção Inteligente de Logs',
          content: [
            'Ligar gratuitamente logs base M365 Defender, Entra ID SigninLogs/AuditLogs e Azure Activity; usar níveis *Analytics* (90 dias hot search) para alertas ativos e *Auxiliary/Archive* (até 7 anos) para retenção legal económica.',
          ],
        },
        {
          id: 'mod18-cap05-sub02',
          title: 'Investigação Forense em Microsoft Purview Unified Audit Log',
          content: [
            'Após um incidente de phishing/BEC, o Audit Log permite responder com precisão ao DPO se houve acesso efetivo a pastas com dados pessoais (`MailItemsAccessed`, `FileDownloaded`, `SearchQueryInitiatedExchange`).',
          ],
        },
        {
          id: 'mod18-cap05-sub03',
          title: 'Automação de Enriquecimento e Watchlists no SIEM',
          content: [
            'Usar Logic Apps / Playbooks para enriquecer automaticamente alertas com reputação VirusTotal/AbuseIPDB, departamento do utilizador no Entra ID e criticidade do ativo antes de o analista abrir o incidente.',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo analítico integrando conectores SaaS/Cloud, tabelas Log Analytics, Watchlists e investigação Purview.',
        ],
        components: [
          {
            name: 'Log Analytics Workspace (Sentinel)',
            role: 'Armazenamento indexado de logs com retenção diferenciada Hot vs. Archive.',
            details: 'Suporta queries KQL sub-segundo sobre milhões de eventos.',
          },
          {
            name: 'Microsoft Purview Audit',
            role: 'Registo detalhado de acesso a emails, ficheiros SharePoint/OneDrive e alterações admin.',
            details: 'Essencial para avaliação de impacto RGPD pós-incidente.',
          },
          {
            name: 'Sentinel Workbooks & SOAR',
            role: 'Dashboards executivos MTTD/MTTR e enriquecimento automático de casos.',
            details: 'Reduz trabalho repetitivo na triagem diária.',
          },
        ],
      },
      usageExamples: [
        'Consultas KQL para auditoria de acessos anómalos a ficheiros SharePoint e pesquisa PowerShell no Purview Unified Audit Log.',
      ],
      codeExamples: [
        {
          title: 'KQL Sentinel: Download Massivo de Ficheiros no SharePoint / OneDrive (Text)',
          language: 'text',
          explanation:
            'Deteta possível exfiltração de dados quando um utilizador descarrega ou sincroniza um volume anómalo de documentos numa janela de 1 hora.',
          code: `OfficeActivity
| where TimeGenerated > ago(24h)
| where RecordType == "SharePointFileOperation"
| where Operation in ("FileDownloaded", "FileSyncDownloadedFull")
| summarize FileCount = count(), SampleFiles = make_set(SourceFileName, 5) by UserId, ClientIP, bin(TimeGenerated, 1h)
| where FileCount > 100
| sort by FileCount desc`,
        },
        {
          title: 'Pesquisa Forense no Unified Audit Log para Atividade de Correio (PowerShell)',
          language: 'powershell',
          explanation:
            'Consulta o Audit Log do Exchange Online para verificar que mensagens foram acedidas ou que regras de caixa de correio foram criadas por uma conta investigada.',
          code: `Search-UnifiedAuditLog -StartDate (Get-Date).AddDays(-7) -EndDate (Get-Date) \`
  -UserIds "conta.investigada@empresa.pt" \`
  -Operations "New-InboxRule","Set-InboxRule","MailItemsAccessed" \`
  -ResultSize 100 |
  Select-Object CreationDate, Operations, AuditData | Format-Table -AutoSize`,
        },
      ],
      advantages: [
        'Fornece respostas forenses rápidas sobre o âmbito exato de um incidente, fundamental para decisões legais e de negócio.',
      ],
      limitations: [
        'Sem planeamento de retenção e filtragem de tabelas verbosas (ex.: firewall allow logs), os custos de ingestão Log Analytics podem escalar rapidamente.',
      ],
      bestPractices: [
        'Definir *Content Hub Solutions* oficiais no Microsoft Sentinel e rever trimestralmente o consumo por tabela (`Usage` table em KQL).',
      ],
      enterpriseUseCases: [
        'Investigações de possível exfiltração por colaboradores cessantes ou contas M365 comprometidas.',
      ],
      relatedTechnologies: [
        { name: 'Microsoft Sentinel / KQL / Elastic / Splunk', relationship: 'Motores de correlação e análise forense em grande escala.' },
      ],
      summary: [
        'Monitorização avançada combina SIEM (KQL/Sentinel), Watchlists contextuais e auditoria forense detalhada em M365/Purview.',
      ],
    },
    {
      id: 'mod18-cap06',
      number: '06',
      title: 'Gestão de Vulnerabilidades e Testes de Segurança (TVM, Pentest & BAS)',
      subtitle: 'Defender TVM, preparação e execução de Penetration Tests, Breach & Attack Simulation e acompanhamento de retestes.',
      definition: [
        'A combinação entre gestão contínua de vulnerabilidades e testes ativos de segurança valida a resistência real de aplicações, APIs, redes e equipas defensivas através de simulações controladas de ataque (*Penetration Testing*, *Red/Purple Teaming* e *BAS*).',
      ],
      theory: [
        'Scans automáticos de vulnerabilidades encontram versões desatualizadas e CVEs conhecidos, mas não detetam falhas complexas de lógica de negócio, cadeias de escalada de privilégios (*BOLA/IDOR* em APIs) ou caminhos de ataque combinados no Active Directory. É aqui que entram os Testes de Penetração (Pentests) periódicos e exercícios *Purple Team* (onde atacantes éticos e defensores SOC colaboram para testar se cada técnica dispara alertas).',
        'Para ser eficaz, um Pentest exige preparação clara (definição de escopo *Black/Grey/White Box*, autorização formal *Rules of Engagement*, contas de teste), triagem técnica dos *findings* recebidos, atribuição de donos/SLAs e **reteste obrigatório** após a correção.',
      ],
      technicalDetails: [
        {
          id: 'mod18-cap06-sub01',
          title: 'Defender Vulnerability Management (TVM) e Security Recommendations',
          content: [
            'TVM calcula o *Exposure Score* contínuo cruzando vulnerabilidades de software, configurações inseguras e presença de exploits ativos, permitindo abrir tarefas diretas de remediação para o Microsoft Intune.',
          ],
        },
        {
          id: 'mod18-cap06-sub02',
          title: 'Ciclo de Penetration Testing: Escopo, Rules of Engagement e Reteste',
          content: [
            'Priorizar Pentests anuais ou pré-lançamento para portais públicos, APIs com dados sensíveis, infraestrutura externa e Active Directory interno. Exigir sempre cláusula contratual de reteste gratuito após correção dos desvios Críticos/Altos.',
          ],
        },
        {
          id: 'mod18-cap06-sub03',
          title: 'Breach & Attack Simulation (BAS) e Attack Simulation Training',
          content: [
            'Ferramentas BAS (como Atomic Red Team, Caldera ou plataformas comerciais) executam continuamente técnicas inofensivas MITRE ATT&CK para garantir que updates ao EDR ou alterações de políticas não quebraram deteções existentes.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo completo de validação ofensiva e mitigação ligando TVM, testes manuais (Pentest), simulações automatizadas (BAS) e reteste.',
        ],
        components: [
          {
            name: 'Continuous Vulnerability Exposure (TVM / Trivy)',
            role: 'Deteção diária em endpoints, servidores e imagens CI/CD.',
            details: 'Alimenta backlog contínuo de patching.',
          },
          {
            name: 'Pentesting & Purple Team Engagements',
            role: 'Testes aprofundados de lógica de negócio, APIs e AD interno.',
            details: 'Descobre cadeias de exploração fora do alcance de scanners.',
          },
          {
            name: 'Remediation Tracker & Mandatory Retest',
            role: 'Acompanha correções até prova técnica de mitigação (reteste).',
            details: 'Evidência essencial para clientes B2B e ISO 27001 A.8.8 / A.8.29.',
          },
        ],
      },
      usageExamples: [
        'Template de Rules of Engagement & tracker de findings de Pentest e comando seguro de verificação web/TLS.',
      ],
      codeExamples: [
        {
          title: 'Tracker Estruturado de Findings de Pentest e Reteste (YAML)',
          language: 'yaml',
          explanation:
            'Formato padronizado para acompanhar cada descoberta de teste de segurança desde a triagem até à validação final de correção.',
          code: `pentest_engagement: "Portal Clientes & API v2 - Q4 2026"
findings:
  - id: PT-01
    title: "Broken Object Level Authorization (BOLA) em GET /api/invoices/{id}"
    severity: HIGH
    cvss: 8.2
    owner: "Equipa Backend API"
    sla_days: 14
    remediation_summary: "Validar ownership do tenant no token JWT antes da query"
    retest_status: "PASS_VERIFIED_2026_12_10"

  - id: PT-02
    title: "Headers HTTP de Segurança em Falta (CSP e HSTS)"
    severity: MEDIUM
    owner: "Equipa Plataforma Web"
    sla_days: 30
    retest_status: "IN_PROGRESS"`,
        },
        {
          title: 'Teste Rápido de Segurança TLS e Headers HTTP de Aplicação Web (Bash)',
          language: 'bash',
          explanation:
            'Verifica rapidamente num endpoint HTTPS se versões obsoletas TLS estão bloqueadas e se headers defensivos (`HSTS`, `X-Content-Type-Options`, `CSP`) estão presentes.',
          code: `#!/usr/bin/env bash
URL="https://exemplo.pt"
echo "=== Headers de Segurança HTTP ==="
curl -fsSI "$URL" | grep -iE "strict-transport-security|content-security-policy|x-frame-options|x-content-type-options" || echo "Headers ausentes"`,
        },
      ],
      advantages: [
        'Descobre falhas reais exploráveis antes dos atacantes e comprova a eficácia das equipas de defesa e desenvolvimento.',
      ],
      limitations: [
        'Um pentest representa uma fotografia num momento específico; sem gestão contínua de vulnerabilidades e CI/CD scanning, novas falhas surgem na semana seguinte.',
      ],
      bestPractices: [
        'Realizar pentests em ambiente de Staging idêntico à produção sempre que possível, ou em janelas controladas com backups validados.',
      ],
      enterpriseUseCases: [
        'Cumprimento de requisitos de testes de segurança ISO 27001 A.8.29, PCI-DSS e exigências de clientes enterprise.',
      ],
      relatedTechnologies: [
        { name: 'Atomic Red Team / OWASP ZAP / Burp Suite / Nuclei', relationship: 'Ferramentas amplamente usadas em testes automatizados e validação de segurança.' },
      ],
      summary: [
        'Combinar monitorização contínua TVM com Pentests periódicos e retestes obrigatórios fecha tanto falhas conhecidas como falhas de lógica.',
      ],
    },
    {
      id: 'mod18-cap07',
      number: '07',
      title: 'Gestão de Segurança de Fornecedores e Serviços Externos',
      subtitle: 'Descoberta de Shadow IT (MDA), avaliação TPRM de SaaS/Parceiros, cláusulas contratuais e monitorização contínua.',
      definition: [
        'A gestão de segurança de fornecedores e serviços externos assegura que parceiros tecnológicos, plataformas SaaS e subcontratados com acesso a dados ou sistemas cumprem requisitos equivalentes aos controlos internos da organização ao longo de todo o contrato.',
      ],
      theory: [
        'Um problema recorrente em empresas com Microsoft 365 é a proliferação de aplicações SaaS contratadas diretamente por departamentos sem revisão de Segurança (*Shadow IT* / *Shadow AI*). Ferramentas como o *Microsoft Defender for Cloud Apps (MDA)* analisam logs de proxy/firewall para descobrir que serviços externos estão a ser usados e atribuem um score de risco (certificações, encriptação, país de residência de dados, histórico de brechas).',
        'Para fornecedores aprovados, o processo formal avalia: 1) Grau de criticidade e acesso a dados (PII/confidenciais); 2) Evidências independentes válidas (ISO/IEC 27001, SOC 2 Type II, relatórios de pentest); 3) Cláusulas contratuais (DPA RGPD, SLA de notificação de incidentes, sub-processadores, devolução/eliminação segura de dados na saída); e 4) Monitorização anual de renovação de certificações.',
      ],
      technicalDetails: [
        {
          id: 'mod18-cap07-sub01',
          title: 'Descoberta e Controlo de Shadow IT com Defender for Cloud Apps',
          content: [
            'Classificar aplicações descobertas como *Sanctioned* (aprovadas e integradas via SSO/Entra ID) ou *Unsanctioned* (bloqueadas automaticamente no proxy/firewall/MDE Network Protection).',
          ],
        },
        {
          id: 'mod18-cap07-sub02',
          title: 'Due Diligence Técnica e Evidências Aceites (ISO 27001 / SOC 2)',
          content: [
            'Nunca aceitar apenas "declaração de conformidade" sem ver o certificado válido (verificar âmbito exato, data de validade e entidade acreditada) ou o relatório SOC 2 Type II (verificando se existem exceções relevantes nos controlos).',
          ],
        },
        {
          id: 'mod18-cap07-sub03',
          title: 'Segurança de Acessos Externos e Contas de Parceiros (B2B)',
          content: [
            'Fornecedores que acedem remotamente a sistemas internos nunca devem usar contas partilhadas nem VPN permanente 24/7: exigir contas nominais com MFA, acesso restrito por Bastion/ZTNA e revisão trimestral do contrato ativo.',
          ],
        },
      ],
      architecture: {
        description: [
          'Ciclo completo de governação de terceiros desde a descoberta Shadow IT e avaliação pré-contratual até à monitorização de acessos externos.',
        ],
        components: [
          {
            name: 'Cloud Discovery (MDA / Proxy Logs)',
            role: 'Identifica serviços SaaS e ferramentas externas em uso real na rede.',
            details: 'Permite canalizar compras para o processo oficial TPRM.',
          },
          {
            name: 'TPRM Assessment & Legal Clauses',
            role: 'Avalia certificações, DPA RGPD, residência de dados e planos DR do fornecedor.',
            details: 'Emite condições de aprovação antes da assinatura.',
          },
          {
            name: 'External Access Control & Exit Plan',
            role: 'Restringe acessos B2B por tempo limitado e garante apagamento na rescisão.',
            details: 'Alinhado com ISO 27001 A.5.19–A.5.22.',
          },
        ],
      },
      usageExamples: [
        'Registo estruturado de avaliação de fornecedor SaaS e verificação automática de expiração de certificações anuais.',
      ],
      codeExamples: [
        {
          title: 'Ficha de Avaliação TPRM de Fornecedor / Serviço SaaS (YAML)',
          language: 'yaml',
          explanation:
            'Registo auditável usado para documentar a aprovação de um fornecedor externo e respetivos controlos contratuais.',
          code: `vendor_assessment:
  vendor_name: "Plataforma RH Cloud SA"
  tier: "Tier 1 - Crítico (Dados Pessoais & Salariais)"
  assurance_artifacts:
    iso27001_cert_valid_until: "2027-08-15"
    soc2_type2_period: "2025-10-01 a 2026-09-30 (Sem qualificações)"
    dpa_signed: true
  technical_controls:
    sso_entra_id_saml: true
    audit_logs_available: true
    data_residency: "UE (Irlanda / Países Baixos)"
  next_review_date: "2027-06-01"`,
        },
        {
          title: 'Monitorizador de Validade de Certificações de Fornecedores (Python)',
          language: 'python',
          explanation:
            'Verifica automaticamente um catálogo de fornecedores para alertar 60 dias antes de uma certificação ISO 27001 / SOC 2 expirar.',
          code: `from datetime import date

today = date(2026, 12, 16)
vendors = [
    {"name": "CloudBackup Corp", "cert_expiry": date(2027, 1, 20)},
    {"name": "Payroll SaaS SA",  "cert_expiry": date(2027, 9, 10)},
]

for v in vendors:
    days_left = (v["cert_expiry"] - today).days
    if days_left <= 60:
        print(f"[RENOVAÇÃO URGENTE] {v['name']}: certificação expira em {days_left} dias ({v['cert_expiry']})")
    else:
        print(f"[OK] {v['name']}: válida por mais {days_left} dias")`,
        },
      ],
      advantages: [
        'Reduz risco de ciberataques através da cadeia de fornecimento e previne violações de privacidade RGPD por terceiros.',
      ],
      limitations: [
        'Pequenos fornecedores de nicho frequentemente não possuem SOC 2/ISO 27001, exigindo avaliação alternativa baseada em questionário e controlos técnicos compensatórios.',
      ],
      bestPractices: [
        'Garantir integração SSO com Entra ID em todos os serviços SaaS contratados para que o offboarding de um colaborador remova imediatamente o acesso.',
      ],
      enterpriseUseCases: [
        'Controlos A.5.19–A.5.23 da ISO 27001:2022 e registo oficial de prestadores de serviços TIC sob DORA/NIS2.',
      ],
      relatedTechnologies: [
        { name: 'Defender for Cloud Apps / OneTrust / Vanta', relationship: 'Plataformas de descoberta Shadow IT e automação de revisões de fornecedores.' },
      ],
      summary: [
        'Gerir terceiros exige combinar descoberta de Shadow IT, exigência rigorosa de evidências contratuais e controlo de acessos externos via SSO.',
      ],
    },
    {
      id: 'mod18-cap08',
      number: '08',
      title: 'Participação Prática em Auditorias de Segurança e ISO/IEC 27001',
      subtitle: 'Auditorias internas e de certificação (Stage 1 & Stage 2), recolha de evidências Microsoft/Cloud e tratamento de não-conformidades.',
      definition: [
        'Participar ativamente em auditorias de segurança e ISO/IEC 27001 envolve preparar e validar evidências técnicas e documentais antes da auditoria, apresentar e demonstrar controlos ao auditor externo com transparência e rigor, e gerir a resolução de observações ou não-conformidades até ao seu encerramento definitivo.',
      ],
      theory: [
        'Numa auditoria de certificação ou vigilância ISO/IEC 27001:2022, o auditor avalia duas dimensões: 1) *Stage 1 (Documental)* — se o âmbito, políticas, metodologia de risco, SoA e objetivos do SGSI existem e cumprem as cláusulas 4–10; e 2) *Stage 2 / Vigilância (Operacional)* — amostragem real para comprovar se os controlos funcionam no dia a dia.',
        'Em ambientes Microsoft 365 e Azure, a preparação eficaz consiste em capturar evidências datadas e legíveis: capturas ou exports de políticas Conditional Access, listas de membros de Global Admins/PIM, relatórios de compliance Intune, registos de onboarding/offboarding de colaboradores selecionados aleatoriamente pelo auditor, tickets de patching de vulnerabilidades, testes de backup e atas de Revisão pela Gestão.',
        'Durante a entrevista com o auditor, responde-se de forma objetiva apenas ao que foi perguntado, mostrando o sistema ou registo em tempo real sem especular; caso exista uma falha pontual, assume-se com plano de ação corretiva estruturado (Causa Raiz -> Contenção -> Ação Corretiva -> Evidência de Verificação).',
      ],
      technicalDetails: [
        {
          id: 'mod18-cap08-sub01',
          title: 'Pacote de Evidências Técnicas em Ambientes Microsoft & SecOps',
          content: [
            'Organizar um índice numerado alinhado à SoA (ex.: pasta `A.5.15_Acessos`, `A.8.8_Vulnerabilidades`, `A.8.13_Backups`), garantindo que todos os ficheiros têm data de extração visível e correspondem exatamente ao período auditado.',
          ],
        },
        {
          id: 'mod18-cap08-sub02',
          title: 'Amostragem de Auditoria: Joiners/Leavers, Mudanças e Incidentes',
          content: [
            'O auditor pede frequentemente 3 a 5 exemplos aleatórios de colaboradores que entraram ou saíram no último ano, 3 pedidos de alteração em produção e 2 incidentes recentes. Ter os tickets correlacionados com logs Entra ID/AD prontos demonstra maturidade imediata.',
          ],
        },
        {
          id: 'mod18-cap08-sub03',
          title: 'Tratamento de Não-Conformidades (Menores/Maiores) e Oportunidades de Melhoria',
          content: [
            'Perante uma Não-Conformidade (NC), o auditor espera análise de causa raiz (não apenas "esquecimento"), correção da ocorrência imediata e alteração sistémica do processo para evitar recorrência — fechada com evidência objetiva dentro do prazo (tipicamente 30–90 dias).',
          ],
        },
      ],
      architecture: {
        description: [
          'Fluxo de preparação contínua e resposta estruturada durante auditorias internas e externas ISO/IEC 27001.',
        ],
        components: [
          {
            name: 'Audit Evidence Index (SoA-Mapped)',
            role: 'Estrutura organizada de provas técnicas M365, Azure, Intune, SIEM e Backup.',
            details: 'Reduz tempo de preparação de semanas para horas.',
          },
          {
            name: 'Walkthrough & Sampling Readiness',
            role: 'Demonstração ao vivo de consolas e rastreabilidade de tickets JML/Incidentes.',
            details: 'Demonstra transparência e controlo operacional real.',
          },
          {
            name: 'NC / OFI CAPA Tracker',
            role: 'Gestão formal de Não-Conformidades e Oportunidades de Melhoria pós-auditoria.',
            details: 'Alimenta o próximo ciclo de Revisão pela Gestão (Cláusula 9.3).',
          },
        ],
      },
      usageExamples: [
        'Script de recolha automática de evidências técnicas de auditoria e plano CAPA estruturado para fecho de não-conformidade.',
      ],
      codeExamples: [
        {
          title: 'Plano Estruturado de Resposta a Não-Conformidade ISO 27001 (YAML)',
          language: 'yaml',
          explanation:
            'Modelo completo aceite por auditores acreditados para encerramento formal de uma não-conformidade menor.',
          code: `non_conformity_capa:
  nc_id: "NC-2026-02"
  clause_or_control: "Anexo A.5.18 - Direitos de acesso (Revisão de contas externas)"
  finding_description: "2 contas B2B Guest permaneciam ativas após término de projeto há 75 dias"
  immediate_correction: "Contas desativadas em 2026-12-02 com evidência de Entra AuditLog"
  root_cause_analysis: "Falta de tarefa automática de Access Review trimestral para grupo B2B_Guests"
  systemic_corrective_action: "Ativada Entra ID Access Review trimestral automática com remoção automática de não aprovados"
  verification_evidence: "Screenshot configuração Access Review + export primeira revisão Q4"`,
        },
        {
          title: 'Verificador de Prontidão Pré-Auditoria para Pacote de Evidências (Python)',
          language: 'python',
          explanation:
            'Script simples para confirmar antes do arranque da auditoria se todas as evidências chave Microsoft & SGSI foram extraídas e datadas.',
          code: `audit_pack = [
    ("A.5.15 / A.8.5 - Export Conditional Access + MFA", True),
    ("A.6.3 - Registo de formação anual + Phishing Q3/Q4", True),
    ("A.8.7 / A.8.9 - Relatório Compliance Intune + Defender", True),
    ("A.8.8 - Evidência Scans + Reteste Pentest 2026", True),
    ("A.8.13 - Logs Backup Imutável + Ata Teste Restauro", True),
    ("Cláusula 9.3 - Ata assinada Revisão pela Gestão", False),
]

ready = sum(1 for _, ok in audit_pack if ok)
print(f"Pacote de Auditoria ISO 27001: {ready}/{len(audit_pack)} evidências prontas")
for item, ok in audit_pack:
    if not ok:
        print(" [PENDENTE ANTES DA AUDITORIA]", item)`,
        },
      ],
      advantages: [
        'Transforma auditorias externas de eventos stressantes num processo previsível que reforça a credibilidade perante clientes e direção.',
      ],
      limitations: [
        'Evidências recolhidas sem contexto ou sem correspondência com os registos reais do período auditado geram pedidos adicionais e atrasos.',
      ],
      bestPractices: [
        'Realizar uma auditoria interna simulada (*mock audit*) 4 a 6 semanas antes da auditoria externa de certificação.',
        'Exportar evidências diretamente com carimbos temporais do sistema (CSV/JSON/PDF com URL/data visível).',
      ],
      enterpriseUseCases: [
        'Certificação inicial, auditorias de vigilância anual e due diligence de grandes clientes empresariais.',
      ],
      relatedTechnologies: [
        { name: 'ISO/IEC 27001:2022 / ISO 19011 / Microsoft Purview', relationship: 'Norma certificável, guia de auditoria e ferramentas de prova documental.' },
      ],
      summary: [
        'O êxito em auditorias ISO 27001 depende de recolha contínua de evidências reais do ecossistema técnico e tratamento disciplinado de causas raiz.',
      ],
    },
  ],
};
