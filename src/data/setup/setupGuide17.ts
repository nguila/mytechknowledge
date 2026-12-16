import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuide17: Record<string, ModuleSetupGuide> = {
  'seguranca-microsoft-cloud-secops': {
    title: 'Lab Prático: Hardening Windows/Linux, Análise de Event IDs, KQL e Conformidade Híbrida',
    summary:
      'Instalação de ferramentas de auditoria e telemetria híbrida (Sysmon / Wazuh Agent / PowerShell), configuração de regras de recolha de eventos de segurança e testes práticos locais de deteção de ataques, hardening e recuperação.',
    overviewExplanation:
      'Este laboratório mostra na prática como operar os controlos técnicos deste módulo: configurar recolha detalhada de processos e eventos de autenticação (Sysmon / Event IDs Windows e auditd Linux), validar políticas de hardening em sistemas e equipamentos de rede e testar consultas estilo SIEM/KQL e verificações de prontidão de backup e AD.',
    applications: ['Sysmon + Windows Event Log', 'PowerShell Security Audit', 'KQL / SIEM Queries', 'Wazuh / Lynis'],
    environmentNotes:
      'Os comandos PowerShell funcionam em Windows 10/11/Server; os comandos Linux funcionam em Ubuntu/Debian/WSL2. Os exemplos práticos simples no final correm em qualquer computador apenas com Python 3.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Sysinternals Sysmon / Audit Tools',
        title: 'Instalar Sysmon (Windows) ou `auditd` (Linux) para Telemetria Granular',
        whatIsIt:
          'Os logs padrão do sistema operativo não registam argumentos de linha de comandos nem ligações de rede por processo. Instalar o Sysmon (em Windows) ou ativar `auditd` (em Linux) dá ao SIEM a visibilidade exata necessária para detetar Living-off-the-Land e movimento lateral.',
        description:
          'Instalar o Sysmon oficial da Microsoft Sysinternals com uma configuração comunitária filtrada ou ativar o daemon `auditd` em Linux.',
        prerequisites: ['Windows 10/11/Server com PowerShell Admin ou Linux Ubuntu/Debian com `sudo`'],
        code: {
          title: 'Instalação Rápida Sysmon (Windows PowerShell) ou auditd (Linux Bash)',
          language: 'powershell',
          code: `# --- Opção Windows (PowerShell como Administrador) ---
winget install --id Microsoft.Sysinternals.Sysmon -e --accept-source-agreements --accept-package-agreements
sysmon64 -accepteula -i

# --- Opção Linux (Ubuntu/Debian) ---
# sudo apt-get update && sudo apt-get install -y auditd audispd-plugins
# sudo systemctl enable --now auditd`,
          explanation:
            'Ativa registo avançado de criação de processos (Event ID 1), ligações de rede (Event ID 3) e consultas DNS (Event ID 22).',
        },
        howToRun: [
          'Em Windows, abra o PowerShell como Administrador e execute os dois comandos `winget` e `sysmon64`.',
          'Em Linux, descomente e execute os comandos `apt-get` e `systemctl`.',
          'Confirme que o serviço está em execução (`Get-Service Sysmon64` ou `systemctl is-active auditd`).',
        ],
        expectedOutput: `Sysmon64 installed.
Sysmon64 started.

Status   Name               DisplayName
------   ----               -----------
Running  Sysmon64           Sysmon64`,
        verificationCriteria: [
          'Serviço `Sysmon64` (Windows) ou `auditd` (Linux) apresenta estado `Running` / `active`.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Política de Auditoria & Hardening',
        title: 'Configurar Auditoria Avançada de Processos e Verificar Baselines',
        whatIsIt:
          'Ativa o registo da linha de comandos completa nos eventos `4688` (Windows) ou regras de monitorização de alterações críticas em `/etc/passwd` e `/etc/ssh/sshd_config` (Linux) para detetar criação de contas, scripts ofuscados e alterações de configuração.',
        description:
          'Aplicar regra de auditoria de criação de processos com linha de comandos e verificar políticas de hardening essenciais.',
        code: {
          title: 'Ativação de Auditoria Avançada e Verificação Hardening (PowerShell / Bash)',
          language: 'powershell',
          code: `# Windows: Ativar criação de processos (4688) com linha de comandos completa
auditpol /set /subcategory:"Process Creation" /success:enable /failure:enable
reg add "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System\\Audit" /v ProcessCreationIncludeCmdLine_Enabled /t REG_DWORD /d 1 /f

# Linux equivalente (monitorizar alterações em sshd_config e utilizadores):
# echo "-w /etc/ssh/sshd_config -p wa -k sshd_changes" | sudo tee /etc/audit/rules.d/secops.rules
# sudo augenrules --load`,
          explanation:
            'Sem `ProcessCreationIncludeCmdLine_Enabled`, o Event ID 4688 apenas mostra `powershell.exe` sem mostrar o comando executado.',
        },
        howToRun: [
          'Execute o bloco correspondente ao seu sistema operativo com privilégios administrativos.',
          'Confirme a política ativa com `auditpol /get /subcategory:"Process Creation"` (Windows) ou `sudo auditctl -l` (Linux).',
        ],
        expectedOutput: `The command was successfully executed.
Process Creation                          Success and Failure`,
        verificationCriteria: [
          '`auditpol /get` mostra `Success and Failure` para `Process Creation`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Simulação Segura de Deteção',
        title: 'Gerar Evento de Teste Seguro e Confirmar Captura no Log de Segurança',
        whatIsIt:
          'Executa um comando inofensivo simulando um padrão de descoberta típico (`whoami /all` ou consulta em `auditd`) e confirma imediatamente nos logs locais que o evento foi registado com carimbo temporal, utilizador e linha de comandos completa.',
        description:
          'Validar a cadeia de recolha de eventos executando um comando benigno de teste e inspecionando o registo gerado.',
        code: {
          title: 'Teste de Deteção de Linha de Comandos em Tempo Real (PowerShell)',
          language: 'powershell',
          code: `# Executar comando inofensivo de teste
whoami /groups | Out-Null

# Confirmar captura imediata no log Sysmon (Event ID 1) ou Security (4688)
Get-WinEvent -LogName "Microsoft-Windows-Sysmon/Operational" -MaxEvents 5 |
  Where-Object { $_.Id -eq 1 } |
  Select-Object TimeCreated, Id, @{N='Msg';E={($_.Message -split "\`n")[0..4] -join " | "}}`,
          explanation:
            'Comprova de ponta a ponta que a telemetria está a ser gravada antes de a encaminhar para o Microsoft Sentinel ou Wazuh.',
        },
        howToRun: [
          'Execute os comandos acima no PowerShell Admin.',
          'Verifique nos eventos listados o comando `whoami /groups` capturado com sucesso.',
        ],
        expectedOutput: `TimeCreated           Id Msg
-----------           -- ---
16/12/2026 03:45:12    1 Process Create: | Image: C:\\Windows\\System32\\whoami.exe | CommandLine: whoami /groups`,
        verificationCriteria: [
          'O Event ID `1` (Sysmon) ou `4688` (Security) surge imediatamente com o campo `CommandLine` preenchido.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'mssec-local-kql-simulator',
        title: 'Simulador Local de Deteção Estilo KQL sobre Logs de Autenticação & Processos (Python)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Permite praticar a lógica exata de regras de deteção do Microsoft Sentinel / Defender XDR diretamente no seu computador sem precisar de tenant Azure: lê eventos simulados de `SigninLogs` e `DeviceProcessEvents`, correlaciona falhas + logon + execução PowerShell suspeita e gera um incidente priorizado.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'sentinel_kql_sim_local.py — Correlação Híbrida Identidade + Endpoint',
          language: 'python',
          code: `signin_logs = [
    {"user": "bruno@empresa.pt", "ip": "185.220.101.4", "result": "FAIL", "app": "Microsoft 365"},
    {"user": "bruno@empresa.pt", "ip": "185.220.101.4", "result": "FAIL", "app": "Microsoft 365"},
    {"user": "bruno@empresa.pt", "ip": "185.220.101.4", "result": "OK",   "app": "Microsoft 365"},
]
device_events = [
    {"device": "LAPTOP-FIN-04", "user": "bruno@empresa.pt", "parent": "winword.exe", "cmd": "powershell.exe -enc SQBFAFgA..."},
]

suspicious_users = {e["user"] for e in signin_logs if e["result"] == "OK" and any(f["ip"] == e["ip"] and f["result"] == "FAIL" for f in signin_logs)}

for ev in device_events:
    if ev["user"] in suspicious_users and ev["parent"] == "winword.exe" and "-enc" in ev["cmd"]:
        print(f"[INCIDENTE P1 - XDR CORRELATION] Utilizador: {ev['user']} | Host: {ev['device']}")
        print(f" -> Cadeia: Brute-force seguido de logon + {ev['parent']} lançou {ev['cmd']}")
        print(" -> Playbook SOAR: Isolate Device + Revoke-MgUserSignInSession")`,
          explanation:
            'Exemplifica correlação cruzada (*Automatic Attack Disruption*) entre sinal de identidade Entra ID e processo no endpoint.',
        },
        howToRun: [
          'Guarde como `sentinel_kql_sim_local.py`.',
          'Execute `python3 sentinel_kql_sim_local.py`.',
        ],
        expectedOutput: `[INCIDENTE P1 - XDR CORRELATION] Utilizador: bruno@empresa.pt | Host: LAPTOP-FIN-04
 -> Cadeia: Brute-force seguido de logon + winword.exe lançou powershell.exe -enc SQBFAFgA...
 -> Playbook SOAR: Isolate Device + Revoke-MgUserSignInSession`,
      },
      {
        id: 'mssec-local-hardening-audit',
        title: 'Verificador Local de Hardening de Equipamento & Regras ISO 27001 (Python)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Avalia um ficheiro de configuração simulado de servidor e switch de rede verificando 5 regras obrigatórias (SSHv2, SNMPv3, SMBv1 off, MFA Admin, Backup Imutável) e calcula o *Hardening Score* com mapeamento para ISO 27001.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'hardening_score_local.py — Auditoria Automatizada de Baselines',
          language: 'python',
          code: `config = {
    "ssh_version_2_only": True,
    "snmp_v3_authpriv": True,
    "smbv1_disabled": True,
    "tier0_admin_mfa_fido2": True,
    "telnet_disabled": False,  # desvio propositado para teste!
}

passed = sum(1 for v in config.values() if v)
score = round((passed / len(config)) * 100)
print(f"Hardening & Baseline Score: {score}% ({passed}/{len(config)} controlos conformes)")
for rule, ok in config.items():
    if not ok:
        print(f" [FALHA A.8.9] Corrigir configuração insegura: {rule}")`,
          explanation:
            'Mostra o princípio por trás de ferramentas Secure Score e CIS Compliance Scanners.',
        },
        howToRun: [
          'Guarde como `hardening_score_local.py`.',
          'Execute `python3 hardening_score_local.py`.',
        ],
        expectedOutput: `Hardening & Baseline Score: 80% (4/5 controlos conformes)
 [FALHA A.8.9] Corrigir configuração insegura: telnet_disabled`,
      },
    ],
  },
};
