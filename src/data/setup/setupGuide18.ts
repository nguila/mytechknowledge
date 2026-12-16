import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuide18: Record<string, ModuleSetupGuide> = {
  'ecossistema-microsoft-defender-auditorias': {
    title: 'Lab Prático: Auditoria M365/Entra ID (Maester & Graph), Testes HTTP/TLS e Evidências ISO 27001',
    summary:
      'Instalação do SDK Microsoft Graph PowerShell e Maester (testes automatizados de postura M365/Entra/Defender/Intune), configuração de políticas de auditoria read-only e execução de testes locais de segurança, fornecedores e prontidão ISO 27001.',
    overviewExplanation:
      'Este laboratório mostra como auditar tecnicamente um ambiente Microsoft 365, Entra ID e Azure de forma automatizada e reproduzível — gerando evidências objetivas para revisão de segurança contínua, testes de vulnerabilidades web/TLS e preparação de auditorias ISO/IEC 27001. No final, dois scripts Python correm 100% localmente sem necessidade de tenant pago.',
    applications: ['Microsoft.Graph PowerShell', 'Maester (Pester M365)', 'Azure CLI (`az`)', 'Python 3 Local Audit'],
    environmentNotes:
      'Os comandos `Microsoft.Graph`, `Maester` e `az` executam em PowerShell 7+ (Windows, macOS ou Linux) para tenants reais com conta *Security Reader* / *Global Reader*. Os 2 exemplos práticos locais no final funcionam em qualquer máquina com Python 3 padrão.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Microsoft Graph & Maester',
        title: 'Instalar SDK Microsoft Graph PowerShell e Framework Maester de Auditoria M365',
        whatIsIt:
          'O módulo oficial `Microsoft.Graph` permite ler configurações de Conditional Access, Entra ID, Intune e Defender por API. O `Maester` (baseado em Pester) executa dezenas de testes CISA SCuBA e Microsoft Best Practices automaticamente e gera relatórios HTML prontos para auditoria.',
        description:
          'Instalar os módulos `Microsoft.Graph.Authentication` e `Maester` no PowerShell 7 com escopo de utilizador corrente (sem precisar de direitos de administrador local).',
        prerequisites: ['PowerShell 7+ (`pwsh`) instalado em Windows, macOS ou Linux'],
        code: {
          title: 'Instalação de Módulos de Auditoria M365/Entra ID (PowerShell)',
          language: 'powershell',
          code: `# Instalar módulos no perfil do utilizador (não requer Admin)
Install-Module Microsoft.Graph.Authentication -Scope CurrentUser -Force
Install-Module Maester -Scope CurrentUser -Force

# Confirmar versões instaladas
Get-Module -ListAvailable Microsoft.Graph.Authentication, Maester |
  Select-Object Name, Version`,
          explanation:
            'Prepara a estação de trabalho do analista com cmdlets oficiais read-only e testes automatizados compatíveis com evidência ISO 27001.',
        },
        howToRun: [
          'Abra um terminal PowerShell (`pwsh`).',
          'Execute os dois comandos `Install-Module` e confirme `Get-Module`.',
        ],
        expectedOutput: `Name                                Version
----                                -------
Maester                             1.0.x
Microsoft.Graph.Authentication      2.x.x`,
        verificationCriteria: [
          'Ambos os módulos `Maester` e `Microsoft.Graph.Authentication` surgem listados com versão válida.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Perfil Read-Only & Testes Base',
        title: 'Inicializar Estrutura de Testes Maester com Permissões Mínimas (Least Privilege)',
        whatIsIt:
          'Cria a pasta local com os testes padrão CISA/Entra/M365 (`maester-tests`) e prepara uma sessão Microsoft Graph exclusivamente com permissões de leitura (`Policy.Read.All`, `Directory.Read.All`, `SecurityEvents.Read.All`), respeitando o princípio de privilégio mínimo durante auditorias.',
        description:
          'Criar diretório de auditoria e descarregar os testes de baseline oficiais do Maester.',
        code: {
          title: 'Inicialização Segura de Workspace Maester (PowerShell)',
          language: 'powershell',
          code: `mkdir -Path ./auditoria-m365 -Force | Out-Null
Set-Location ./auditoria-m365

# Instalar testes padrão CISA / Entra / EIDSCA (apenas leitura)
Install-MaesterTests

# Ligar em modo Read-Only (Global Reader / Security Reader)
# Connect-Maester -Service All`,
          explanation:
            'Mantém separação clara entre leitura de auditoria e alteração de configuração em produção.',
        },
        howToRun: [
          'Crie a pasta `./auditoria-m365` e execute `Install-MaesterTests`.',
          'Se tiver um tenant de laboratório/trabalho com perfil *Security Reader*, descomente `Connect-Maester -Service All`.',
        ],
        expectedOutput: `Installed Maester tests into ./auditoria-m365/tests
Ready to run Invoke-Maester.`,
        verificationCriteria: [
          'A pasta `./auditoria-m365/tests` contém os ficheiros `.Tests.ps1` de Entra ID e M365.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Relatório de Conformidade & TLS Check',
        title: 'Executar Auditoria de Postura / Verificar Cabeçalhos HTTP e TLS Públicos',
        whatIsIt:
          'Executa a bateria de verificações automatizadas contra o tenant (produzindo relatório HTML de *Pass/Fail* para anexar ao dossiê ISO 27001) ou testa localmente com `curl` os cabeçalhos de segurança HTTP e versão TLS de qualquer serviço externo ou portal da organização.',
        description:
          'Validar conformidade com relatório HTML no Maester e inspecionar postura HTTP/TLS via linha de comandos.',
        code: {
          title: 'Execução de Auditoria Maester + Verificação Rápida TLS/Headers (PowerShell / Bash)',
          language: 'bash',
          code: `# 1) Num tenant ligado ao Maester (PowerShell):
# Invoke-Maester -OutputHtmlFile ./relatorio-iso27001.html

# 2) Teste rápido multiplataforma de headers de segurança e TLS numa URL pública:
curl -sIL --tlsv1.2 https://www.microsoft.com | grep -iE "^HTTP/|strict-transport|x-frame|content-security|x-content-type"`,
          explanation:
            'Verifica num segundo se portais internos/fornecedores expõem HSTS (`strict-transport-security`) e proteções anti-clickjacking/MIME sniffing.',
        },
        howToRun: [
          'Execute o comando `curl` num terminal Bash/WSL/PowerShell com acesso à internet.',
          'Se estiver ligado ao seu tenant com Maester, execute `Invoke-Maester` para gerar o HTML.',
        ],
        expectedOutput: `HTTP/2 200
strict-transport-security: max-age=31536000; includeSubDomains
x-frame-options: SAMEORIGIN
x-content-type-options: nosniff`,
        verificationCriteria: [
          'Resposta apresenta `HTTP/2 200` com `strict-transport-security` ativo.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'm365-entra-intune-audit-sim',
        title: 'Auditoria Local de Postura M365, Entra ID, Defender & Intune (Python)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Simula uma auditoria automatizada estilo Maester/Secure Score diretamente no seu computador: avalia um snapshot JSON de configuração de tenant (Entra ID, Conditional Access, Defender MDE/MDO e Intune Compliance) e lista exatamente o que passa e o que precisa de remediação antes de uma auditoria ISO 27001.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'm365_entra_audit_local.py — Auditoria Local de Postura Microsoft',
          language: 'python',
          code: `tenant_snapshot = {
    "entra_legacy_auth_blocked": True,
    "entra_permanent_global_admins": 2,   # Esperado: 0 (usar PIM Eligible)
    "entra_mfa_enforced_all_users": True,
    "defender_mde_tamper_protection": True,
    "defender_mdo_safelinks_active": True,
    "intune_bitlocker_compliance_pct": 94.5,
}

findings = []
if not tenant_snapshot["entra_legacy_auth_blocked"]:
    findings.append("CRITICO [A.8.5]: Bloquear Legacy Auth (POP/IMAP/SMTP AUTH) via Conditional Access.")
if tenant_snapshot["entra_permanent_global_admins"] > 0:
    findings.append(f"ALTO [A.8.2]: {tenant_snapshot['entra_permanent_global_admins']} Global Admins permanentes — migrar para PIM Eligible.")
if tenant_snapshot["intune_bitlocker_compliance_pct"] < 98.0:
    findings.append(f"MEDIO [A.8.24]: Intune BitLocker em {tenant_snapshot['intune_bitlocker_compliance_pct']}% (meta >= 98%).")

print("=== RELATORIO DE AUDITORIA MICROSOFT 365 / ENTRA / INTUNE ===")
print(f"Controlos validados: {len(tenant_snapshot)} | Desvios detetados: {len(findings)}")
for f in findings:
    print(f" - {f}")`,
          explanation:
            'Reproduz localmente os critérios reais verificados por um auditor de segurança Microsoft e ISO 27001.',
        },
        howToRun: [
          'Guarde o script como `m365_entra_audit_local.py`.',
          'Execute `python3 m365_entra_audit_local.py`.',
        ],
        expectedOutput: `=== RELATORIO DE AUDITORIA MICROSOFT 365 / ENTRA / INTUNE ===
Controlos validados: 6 | Desvios detetados: 2
 - ALTO [A.8.2]: 2 Global Admins permanentes — migrar para PIM Eligible.
 - MEDIO [A.8.24]: Intune BitLocker em 94.5% (meta >= 98%).`,
      },
      {
        id: 'tprm-tls-iso27001-readiness',
        title: 'Avaliador Local de Segurança de Fornecedores (TPRM) & Evidências ISO 27001 (Python)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Executa uma verificação de risco de fornecedores externos (TPRM — ISO 27001 A.5.19-A.5.22) e prontidão de pacote de evidências de auditoria: identifica fornecedores com certificação SOC 2/ISO 27001 prestes a caducar ou sem SSO/MFA e calcula a percentagem de evidências recolhidas.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'tprm_iso_audit_pack.py — Matriz de Risco de Fornecedores & Auditoria ISO 27001',
          language: 'python',
          code: `vendors = [
    {"name": "CloudCRM SaaS", "criticality": "Alta", "iso27001_valid_days": 180, "sso_entra": True,  "dpa_signed": True},
    {"name": "HRPay Externo", "criticality": "Alta", "iso27001_valid_days": 15,  "sso_entra": False, "dpa_signed": True},
    {"name": "DesignTool",    "criticality": "Baixa","iso27001_valid_days": 90,  "sso_entra": True,  "dpa_signed": True},
]

print("=== REVISAO TPRM & PRONTIDAO AUDITORIA ISO 27001 (A.5.19 - A.5.22) ===")
for v in vendors:
    alerts = []
    if v["criticality"] == "Alta" and not v["sso_entra"]:
        alerts.append("Sem SSO/MFA Entra ID")
    if v["iso27001_valid_days"] < 30:
        alerts.append(f"Certificado expira em {v['iso27001_valid_days']} dias")
    status = "NAO CONFORME / ACAO" if alerts else "CONFORME"
    print(f"[{status}] {v['name']} ({v['criticality']}): {', '.join(alerts) if alerts else 'Controlos OK'}")`,
          explanation:
            'Exemplifica o acompanhamento periódico exigido em auditorias externas para serviços cloud e subcontratantes críticos.',
        },
        howToRun: [
          'Guarde como `tprm_iso_audit_pack.py`.',
          'Execute `python3 tprm_iso_audit_pack.py`.',
        ],
        expectedOutput: `=== REVISAO TPRM & PRONTIDAO AUDITORIA ISO 27001 (A.5.19 - A.5.22) ===
[CONFORME] CloudCRM SaaS (Alta): Controlos OK
[NAO CONFORME / ACAO] HRPay Externo (Alta): Sem SSO/MFA Entra ID, Certificado expira em 15 dias
[CONFORME] DesignTool (Baixa): Controlos OK`,
      },
      {
        id: 'm365-local-ca-intune-policy-sim',
        title: 'Simulador Local de Motor Conditional Access + Intune Compliance (Python)',
        difficulty: 'Intermédio',
        estimatedTime: '~3 min',
        whatIsIt:
          'Permite testar localmente como o motor Zero Trust do Microsoft Entra ID avalia pedidos de acesso cruzando sinais do utilizador, risco de sessão, conformidade Intune do dispositivo e proteção de contas Break-Glass.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'ca_policy_engine_sim.py — Avaliação Zero Trust Entra ID & Intune',
          language: 'python',
          code: `requests = [
    {"user": "admin@empresa.pt",       "role": "GlobalAdmin", "signin_risk": "low",  "intune_compliant": True,  "mfa": "FIDO2"},
    {"user": "joao@empresa.pt",        "role": "User",        "signin_risk": "high", "intune_compliant": True,  "mfa": "Push"},
    {"user": "maria@empresa.pt",       "role": "User",        "signin_risk": "low",  "intune_compliant": False, "mfa": "Push"},
    {"user": "breakglass01@empresa.pt","role": "BreakGlass",  "signin_risk": "low",  "intune_compliant": False, "mfa": "FIDO2"},
]

for r in requests:
    if r["role"] == "BreakGlass":
        decision = "ALLOW (Excluida CA + Alerta SIEM Critico)"
    elif r["signin_risk"] == "high":
        decision = "BLOCK (Entra ID Protection: High Sign-in Risk)"
    elif not r["intune_compliant"]:
        decision = "BLOCK (Intune Device Non-Compliant)"
    elif r["role"] == "GlobalAdmin" and r["mfa"] != "FIDO2":
        decision = "BLOCK (Exige Phishing-Resistant MFA para Admin)"
    else:
        decision = "GRANT (Zero Trust Verificado)"
    print(f"{r['user']:26s} -> {decision}")`,
          explanation:
            'Ilustra de forma transparente a interação entre Entra ID Protection, Authentication Strengths (FIDO2), Intune Compliance e exclusão Break-Glass.',
        },
        howToRun: [
          'Guarde como `ca_policy_engine_sim.py`.',
          'Execute `python3 ca_policy_engine_sim.py`.',
        ],
        expectedOutput: `admin@empresa.pt           -> GRANT (Zero Trust Verificado)
joao@empresa.pt            -> BLOCK (Entra ID Protection: High Sign-in Risk)
maria@empresa.pt           -> BLOCK (Intune Device Non-Compliant)
breakglass01@empresa.pt    -> ALLOW (Excluida CA + Alerta SIEM Critico)`,
      },
    ],
  },
};
