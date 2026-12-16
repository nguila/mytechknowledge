import { ChapterEnrichmentMap } from './types';

export const enrichM18: ChapterEnrichmentMap = {
  'mod18-cap01': {
    extraSubtopics: [
      {
        id: 'mod18-cap01-ext01',
        title: 'Proteção Anti-Spoofing e Autenticação de Correio (SPF, DKIM e DMARC)',
        content: [
          'Em Microsoft 365 Exchange Online, garantir que todos os domínios da empresa publicam registos **SPF** restritivos, assinatura **DKIM** de 2048 bits ativa e política **DMARC** em modo `p=quarantine` ou `p=reject` impede que terceiros enviem e-mails fraudulentos em nome da organização.',
          'Além disso, configurar *DKIM* e *DMARC* em domínios estacionados (*parked domains*) que não enviam e-mail (`v=spf1 -all` e `v=DMARC1; p=reject;`) fecha um vetor frequente de abuso de marca.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Verificação Rápida de Registos SPF e DMARC de Qualquer Domínio (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
DOMAIN="\${1:-microsoft.com}"
echo "=== SPF ===" && dig +short TXT "$DOMAIN" | grep -i "v=spf1"
echo "=== DMARC ===" && dig +short TXT "_dmarc.$DOMAIN" | grep -i "DMARC1"`,
        explanation:
          'Permite auditar instantaneamente se domínios corporativos e de fornecedores críticos têm proteção DMARC ativa contra falsificação.',
      },
    ],
    comparisonTable: {
      title: 'Controlos Chave de Segurança Microsoft 365 vs. Azure',
      headers: ['Camada', 'Controlo Padrão (Fraco)', 'Configuração Endurecida Recomendada'],
      rows: [
        ['SharePoint / OneDrive', 'Links anónimos ("Anyone") sem expiração', 'Partilha apenas com utilizadores autenticados + expiração 30d'],
        ['Exchange Online', 'Auto-forwarding externo permitido e sem DMARC p=reject', 'Auto-forwarding bloqueado + SPF/DKIM/DMARC p=reject'],
        ['Azure Resources', 'Connection strings em env vars e acesso público ativo', 'Managed Identities + Azure Key Vault (RBAC) + Private Endpoints'],
      ],
    },
    callouts: [
      {
        variant: 'best-practice',
        title: 'Microsoft Secure Score Semanal',
        content:
          'Exporte o histórico do Secure Score mensalmente e integre as ações pendentes de maior impacto (Identidade e Dispositivos) no backlog trimestral de SecOps e IT.',
      },
    ],
  },

  'mod18-cap02': {
    extraSubtopics: [
      {
        id: 'mod18-cap02-ext01',
        title: 'Gestão Segura de OAuth Apps e Shadow IT no Defender for Cloud Apps (MDA)',
        content: [
          'Mesmo sem malware no dispositivo, atacantes usam *Illicit Consent Grant* (aplicações OAuth enganadoras) para obter acesso permanente a e-mails e ficheiros no Microsoft 365 sem precisar da password ou MFA após a autorização.',
          'Bloquear o consentimento livre de utilizadores no Entra ID (exigindo *Admin Consent Workflow*) e configurar políticas no MDA para revogar apps não verificadas com permissões `Mail.ReadWrite` ou `Files.Read.All` elimina esta via silenciosa.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Advanced Hunting KQL: Detetar Execução Suspeita de Ferramentas de Reconhecimento AD (Text)',
        language: 'text',
        code: `DeviceProcessEvents
| where Timestamp > ago(7d)
| where FileName in~ ("nltest.exe", "dsquery.exe", "adfind.exe", "bloodhound.exe", "sharphound.exe")
   or ProcessCommandLine has_any ("whoami /all", "net group \"Domain Admins\"")
| project Timestamp, DeviceName, AccountName, FileName, ProcessCommandLine, InitiatingProcessFileName`,
        explanation:
          'Identifica enumeração de domínio típica pós-compromisso diretamente nos logs MDE do Defender XDR.',
      },
    ],
    comparisonTable: {
      title: 'Os Quatro Pilares do Microsoft Defender XDR',
      headers: ['Produto', 'Superfície Protegida', 'Capacidade Distintiva'],
      rows: [
        ['Defender for Endpoint (MDE)', 'Windows, macOS, Linux, iOS/Android', 'EDR comportamental, regras ASR, TVM e Live Response'],
        ['Defender for Office 365 (MDO)', 'Exchange Online, Teams, SharePoint', 'Safe Links, Safe Attachments, ZAP e simulações phishing'],
        ['Defender for Identity (MDI)', 'Active Directory On-Premises & ADFS', 'Deteção de Kerberoasting, DCSync, Pass-the-Hash nos DCs'],
        ['Defender for Cloud Apps (MDA)', 'SaaS Corporativas e Shadow IT', 'Descoberta via firewall logs, governação OAuth e controlo sessão'],
      ],
    },
  },

  'mod18-cap03': {
    extraSubtopics: [
      {
        id: 'mod18-cap03-ext01',
        title: 'Continuous Access Evaluation (CAE) e Contas de Emergência (Break-Glass)',
        content: [
          'Tokens OAuth tradicionais permanecem válidos até expirar (~1 hora), permitindo que um atacante continue a usar um token roubado mesmo depois de a conta ser desativada. Com **CAE**, eventos críticos (utilizador bloqueado, risco elevado ou alteração de password) revogam o acesso em minutos.',
          'Em paralelo, toda a arquitetura Conditional Access deve manter exatamente duas contas **Break-Glass** excluídas das políticas de CA, com nomes não óbvios, passwords longas em cofre físico/FIDO2 dedicado e alertas SIEM instantâneos caso alguma vez iniciem sessão.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria Entra ID: Listar Atribuições Permanentes a Papéis Privilegiados (PowerShell)',
        language: 'powershell',
        code: `# Verificar papéis administrativos com atribuição permanente (deveriam estar no PIM como Eligible)
Get-MgRoleManagementDirectoryRoleAssignment -All |
  ForEach-Object {
    $role = Get-MgRoleManagementDirectoryRoleDefinition -UnifiedRoleDefinitionId $_.RoleDefinitionId
    [PSCustomObject]@{ Role = $role.DisplayName; PrincipalId = $_.PrincipalId; AssignmentId = $_.Id }
  } | Format-Table -AutoSize`,
        explanation:
          'Permite identificar rapidamente contas com privilégios permanentes fora do modelo Just-In-Time (PIM) antes de auditorias ISO 27001.',
      },
    ],
    diagramId: 'entra-zero-trust-pim',
    comparisonTable: {
      title: 'Proteção de Identidades no Entra ID: Padrão vs. Zero Trust Avançado',
      headers: ['Capacidade', 'Configuração Básica', 'Configuração Avançada Zero Trust'],
      rows: [
        ['Autenticação Forte', 'MFA por SMS ou chamada telefónica', 'Authentication Strengths: FIDO2 / Passkeys / Number Matching'],
        ['Papéis Administrativos', 'Global Admin atribuído permanentemente', 'PIM Eligible com aprovação, justificação e duração <= 4h'],
        ['Avaliação de Risco', 'Sem políticas de risco automáticas', 'Entra ID Protection: bloquear High Sign-in/User Risk'],
      ],
    },
    callouts: [
      {
        variant: 'warning',
        title: 'Cuidado ao Ativar Políticas Conditional Access Globais',
        content:
          'Nunca ative uma nova política de Conditional Access em modo `On` sem primeiro testar em `Report-only` e confirmar que as duas contas Break-Glass estão explicitamente excluídas — caso contrário pode bloquear o acesso administrativo de toda a empresa.',
      },
    ],
  },

  'mod18-cap04': {
    extraSubtopics: [
      {
        id: 'mod18-cap04-ext01',
        title: 'Integração Intune + Defender MDE Risk Level e Wipe Seletivo vs. Completo',
        content: [
          'Uma das integrações mais poderosas do ecossistema Microsoft é ligar o *Machine Risk Score* do Defender for Endpoint às políticas de conformidade do Intune: se um portátil detetar malware ativo (risco *High*), o Intune marca o dispositivo como *Non-compliant* em minutos e o Conditional Access corta imediatamente o acesso ao M365 e VPN.',
          'Em dispositivos pessoais (BYOD), políticas MAM (*App Protection Policies*) permitem fazer *Selective Wipe* apenas dos dados e perfil corporativos dentro de Outlook/Teams/OneDrive sem apagar fotografias ou aplicações pessoais do colaborador.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Consultar Dispositivos Não-Conformes no Microsoft Intune via Graph API (PowerShell)',
        language: 'powershell',
        code: `# Lista rápida de dispositivos geridos em estado noncompliant para ação corretiva e evidência
Get-MgDeviceManagementManagedDevice -Filter "complianceState eq 'noncompliant'" |
  Select-Object DeviceName, OperatingSystem, UserPrincipalName, LastSyncDateTime |
  Format-Table -AutoSize`,
        explanation:
          'Extrai a lista exata de endpoints fora de conformidade (ex.: sem BitLocker ou sem firewall) para acompanhamento semanal.',
      },
    ],
    comparisonTable: {
      title: 'Gestão de Dispositivos no Intune: MDM vs. MAM',
      headers: ['Abordagem', 'Cenário Ideal', 'Controlos Típicos'],
      rows: [
        ['MDM (Mobile Device Management)', 'Equipamentos corporativos (Windows, macOS, iOS/Android)', 'Autopilot, BitLocker/FileVault, Security Baselines, Remote Wipe total'],
        ['MAM (App Protection Policies)', 'Dispositivos pessoais (BYOD) sem inscrição completa', 'PIN na app, bloqueio Copy/Paste para apps pessoais, Wipe seletivo'],
      ],
    },
  },

  'mod18-cap05': {
    extraSubtopics: [
      {
        id: 'mod18-cap05-ext01',
        title: 'Auditoria de Atividade de Utilizadores e Purview Unified Audit Log',
        content: [
          'Durante uma investigação de acesso indevido no Microsoft 365 (ex.: suspeita de exfiltração por colaborador de saída ou conta comprometida), a telemetria do Entra ID não chega porque mostra apenas quem entrou — não o que foi lido ou descarregado.',
          'Consultar o *Microsoft Purview Unified Audit Log* (`Search-UnifiedAuditLog`) ou a tabela `CloudAppEvents` no Sentinel revela exatamente quais ficheiros SharePoint foram descarregados (`FileDownloaded`), que mensagens foram lidas (`MailItemsAccessed`) e que regras de caixa foram alteradas.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Downloads em Massa SharePoint/OneDrive via Purview (PowerShell)',
        language: 'powershell',
        code: `# Requer ExchangeOnlineManagement ligado ao tenant
Search-UnifiedAuditLog -StartDate (Get-Date).AddDays(-7) -EndDate (Get-Date) -Operations FileDownloaded -ResultSize 100 |
  Group-Object UserIds |
  Select-Object Name, Count |
  Sort-Object Count -Descending`,
        explanation:
          'Identifica picos anómalos de descarga de documentos corporativos em investigações de exfiltração ou insider risk.',
      },
    ],
    comparisonTable: {
      title: 'Ferramentas de Monitorização e Análise no Ecossistema Microsoft',
      headers: ['Ferramenta', 'Finalidade Principal', 'Linguagem / Fonte'],
      rows: [
        ['Microsoft Sentinel', 'SIEM/SOAR cloud centralizando múltiplas fontes', 'KQL sobre Log Analytics'],
        ['Defender XDR Hunting', 'Pesquisa proativa 30 dias em telemetria detalhada MDE/MDO', 'KQL (Device*, Email*, Identity*)'],
        ['Purview Audit / Monitor', 'Rastreio detalhado de ações em ficheiros, e-mail e compliance', 'Unified Audit Log / PowerShell'],
      ],
    },
  },

  'mod18-cap06': {
    extraSubtopics: [
      {
        id: 'mod18-cap06-ext01',
        title: 'Validação Contínua de Controlos com Purple Teaming e Breach & Attack Simulation (BAS)',
        content: [
          'Um pentest anual oferece uma fotografia estática de uma semana; se na semana seguinte um administrador abrir uma regra de firewall ou desativar uma regra ASR, a postura muda sem aviso.',
          'Exercícios de *Purple Teaming* (equipa ofensiva executa uma técnica MITRE ATT&CK específica lado a lado com o analista SOC) e ferramentas *BAS* testam continuamente se o alerta esperado dispara realmente no Sentinel/Defender dentro do tempo previsto.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Checklist Declarativa de Pré-Requisitos e Âmbito para Pentest Externo/Web (YAML)',
        language: 'yaml',
        code: `pentest_engagement:
  scope_urls: ["https://portal.empresa.pt", "https://api.empresa.pt"]
  test_type: "Grey-box (com 2 perfis de utilizador para testar IDOR/RBAC)"
  out_of_scope: ["DDoS volumétrico", "Engenharia social não autorizada"]
  deliverables_required:
    - "Relatório Executivo + Técnico com PoC reproduzível"
    - "Mapeamento OWASP ASVS / CVSS"
    - "Sessão de Reteste incluída até 45 dias após remediação"`,
        explanation:
          'Garante que testes contratados validam falhas lógicas críticas (como quebra de isolamento entre utilizadores) e incluem reteste para fechar auditorias.',
      },
    ],
    diagramId: 'vuln-tvm-pentest-cycle',
    comparisonTable: {
      title: 'Scanner Automático vs. Pentest Manual vs. BAS (Breach & Attack Simulation)',
      headers: ['Método', 'O que Descobre Melhor', 'Frequência Recomendada'],
      rows: [
        ['Scanner TVM / Vulnerabilidades', 'CVEs conhecidas, software desatualizado e TLS fraco', 'Contínua / Diária'],
        ['Pentest Manual (Grey-box)', 'Falhas lógicas de negócio, IDOR, encadeamento de falhas', 'Anual + antes de lançamentos críticos'],
        ['BAS / Purple Team', 'Falhas na deteção SIEM/XDR e eficácia real dos bloqueios', 'Mensal / Trimestral'],
      ],
    },
  },

  'mod18-cap07': {
    extraSubtopics: [
      {
        id: 'mod18-cap07-ext01',
        title: 'Controlo Técnico de Acessos Externos: Entra B2B Cross-Tenant e Contas Temporárias',
        content: [
          'Quando fornecedores precisam de colaborar em Teams/SharePoint ou aceder a ambientes de suporte, evitar criar contas internas normais reduz drasticamente a dívida de identidade. O *Entra B2B Cross-Tenant Access* permite exigir que o fornecedor passe MFA e use um dispositivo gerido antes de aceder.',
          'Todo acesso técnico remoto de fornecedor (VPN/Bastion) deve ser *time-bound* (com data de expiração automática), auditado por sessão e restrito apenas aos servidores estritamente necessários.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Auditoria de Utilizadores Convidados (B2B Guests) Inativos no Entra ID (PowerShell)',
        language: 'powershell',
        code: `Get-MgUser -Filter "userType eq 'Guest'" -Property DisplayName, Mail, CreatedDateTime, SignInActivity |
  Select-Object DisplayName, Mail, CreatedDateTime, @{N='LastSignIn';E={$_.SignInActivity.LastSignInDateTime}} |
  Sort-Object LastSignIn`,
        explanation:
          'Identifica acessos externos antigos de parceiros e fornecedores que já não precisam de aceder ao tenant Microsoft 365.',
      },
    ],
    comparisonTable: {
      title: 'Evidências de Segurança Aceites em Due Diligence de Fornecedores',
      headers: ['Artefacto do Fornecedor', 'O que Valida', 'Ponto de Atenção na Revisão'],
      rows: [
        ['Certificado ISO/IEC 27001', 'Existência de SGSI auditado por entidade acreditada', 'Confirmar se o âmbito (*Scope*) cobre o serviço contratado'],
        ['Relatório SOC 2 Type II', 'Eficácia operacional dos controlos ao longo de 6–12 meses', 'Ler a secção de *Exceptions* e os *Complementary User Entity Controls*'],
        ['Resumo Executivo de Pentest', 'Testes aplicacionais independentes recentes (<12 meses)', 'Verificar se falhas High/Critical reportadas foram corrigidas'],
      ],
    },
  },

  'mod18-cap08': {
    extraSubtopics: [
      {
        id: 'mod18-cap08-ext01',
        title: 'Gestão de Não-Conformidades, Análise de Causa Raiz (5 Porquês) e Acompanhamento',
        content: [
          'Quando um auditor externo identifica uma *Não-Conformidade Menor* (ex.: 4 contas de antigos colaboradores demoraram 10 dias a ser revogadas em vez de 24h), a resposta eficaz nunca é apenas "desativámos as 4 contas".',
          'A Cláusula 10.2 da ISO 27001 exige demonstrar: 1) Correção imediata; 2) Análise de Causa Raiz (ex.: falha na integração automática RH -> Entra ID); 3) Ação corretiva sistémica; e 4) Evidência posterior de que a nova automação funcionou sem erros durante os meses seguintes.',
        ],
      },
    ],
    extraCodeExamples: [
      {
        title: 'Pacote Automático de Recolha de Evidências M365/Entra para Auditoria ISO 27001 (PowerShell)',
        language: 'powershell',
        code: `$outDir = "./ISO27001_Evidence_$(Get-Date -Format 'yyyy-MM')"
New-Item -ItemType Directory -Path $outDir -Force | Out-Null

# A.5.15 / A.8.5 - Políticas Conditional Access
Get-MgIdentityConditionalAccessPolicy | ConvertTo-Json -Depth 6 | Out-File "$outDir/A5_15_ConditionalAccess.json"
# A.8.2 - Roles Privilegiados
Get-MgRoleManagementDirectoryRoleAssignment -All | Export-Csv "$outDir/A8_2_AdminRoles.csv" -NoTypeInformation
# A.8.9 - Dispositivos Intune Compliance
Get-MgDeviceManagementManagedDevice -All | Select-Object DeviceName, ComplianceState, OSVersion |
  Export-Csv "$outDir/A8_9_IntuneCompliance.csv" -NoTypeInformation`,
        explanation:
          'Gera num único script um pacote datado e verificável de evidências diretamente extraídas das APIs Microsoft Graph para entregar ao auditor.',
      },
    ],
    diagramId: 'isms-iso27001-pdca',
    comparisonTable: {
      title: 'Tipos de Constatações em Auditorias ISO/IEC 27001 e Resposta Esperada',
      headers: ['Classificação', 'Significado', 'Ação Obrigatória'],
      rows: [
        ['Oportunidade de Melhoria (OFI)', 'Conformidade cumprida, mas existe margem de robustez', 'Registar e avaliar no plano de melhoria contínua'],
        ['Não-Conformidade Menor', 'Desvio pontual ou falha isolada sem colapso sistémico', 'Plano de ação corretiva com causa raiz (normalmente 30–90 dias)'],
        ['Não-Conformidade Maior', 'Ausência total de requisito obrigatório ou falha sistemática', 'Bloqueia emissão/renovação até prova robusta de correção'],
      ],
    },
    callouts: [
      {
        variant: 'best-practice',
        title: 'Postura em Entrevista com Auditores Externos',
        content:
          'Responda de forma objetiva e apenas ao que foi perguntado, mostrando evidências reais em ecrã (registos datados, tickets, logs, atas) em vez de explicações genéricas de memória.',
      },
    ],
  },
};
