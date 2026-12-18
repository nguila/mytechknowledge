import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuide19: Record<string, ModuleSetupGuide> = {
  'detection-engineering': {
    title: 'Laboratório Prático: Detection-as-Code com Sigma CLI, Transpilação Multi-SIEM & Validação Local',
    summary:
      'Instale `sigma-cli` com backends multi-SIEM (KQL, Splunk SPL), crie um fluxo Detection-as-Code versionado em Git e execute localmente 3 laboratórios em Python puro (sem dependências externas) para linting DaC, KPIs/Cobertura MITRE e correlação comportamental AD/Entra/DNS.',
    overviewExplanation:
      'Uma equipa madura de Detection Engineering valida sintaxe, metadados, testes unitários e conversão multi-SIEM localmente e em CI antes de publicar qualquer regra em produção.',
    applications: [
      'Sigma CLI + pySigma Backends (KQL / Splunk)',
      'Git + GitHub Actions CI',
      'Python 3.10+ (Stdlib para simuladores locais)',
    ],
    environmentNotes:
      'Os passos de instalação utilizam `pip` (Python 3.10+) para o `sigma-cli`. Os 3 laboratórios práticos em baixo correm 100% offline apenas com a biblioteca padrão do Python 3.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Sigma CLI + pySigma Backends',
        title: 'Instalar ambiente local Detection-as-Code multi-SIEM',
        whatIsIt:
          'Ferramenta CLI oficial que valida ficheiros de regras Sigma (YAML) e transpila para KQL, Splunk SPL, QRadar AQL e outros SIEMs.',
        description:
          'Cria um ambiente virtual Python isolado e instala `sigma-cli` juntamente com os backends de Microsoft Sentinel/Defender e Splunk.',
        prerequisites: ['Python 3.10+ e pip instalados.'],
        code: {
          title: 'Instalação do Sigma CLI e Backends (Bash)',
          language: 'bash',
          code: `python3 -m venv .venv-dac
source .venv-dac/bin/activate
pip install --upgrade pip
pip install sigma-cli pySigma-backend-microsoft365defender pySigma-backend-splunk
sigma --version
sigma list targets`,
          explanation:
            'Mostra todos os alvos SIEM disponíveis após instalar os plugins pySigma.',
        },
        howToRun: [
          'Execute os comandos no terminal Linux/macOS (ou PowerShell adaptando `.venv-dac\\Scripts\\Activate.ps1`).',
        ],
        expectedOutput: `sigma-cli v1.x.x
+--------------------------+-------------------------------------------+
| Identifier               | Target                                    |
+--------------------------+-------------------------------------------+
| microsoft365defender     | Microsoft 365 Defender (KQL)              |
| splunk                   | Splunk (SPL)                              |
+--------------------------+-------------------------------------------+`,
        verificationCriteria: [
          '`sigma list targets` lista `microsoft365defender` e `splunk` sem erros.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Repositório DaC + Regra Sigma',
        title: 'Estruturar regra YAML padronizada com metadados MITRE e exclusões',
        whatIsIt:
          'Definição declarativa de uma deteção comportamental com tags ATT&CK, falsos positivos documentados e filtro administrativo.',
        description:
          'Cria a pasta `rules/` e guarda a regra de deteção de execução suspeita de `certutil.exe` para download (Ingress Tool Transfer - T1105).',
        code: {
          title: 'rules/proc_certutil_download.yml (YAML)',
          language: 'yaml',
          code: `mkdir -p rules
cat <<'EOF' > rules/proc_certutil_download.yml
title: Certutil Ingress Tool Transfer
id: c5e8f120-9a14-4d12-8b72-4c2d10a12345
status: production
description: Deteta uso de certutil.exe para descarregar ficheiros externos (T1105)
author: Detection Engineering Team
tags:
  - attack.command_and_control
  - attack.t1105
logsource:
  category: process_creation
  product: windows
detection:
  selection_img:
    Image|endswith: '\\certutil.exe'
  selection_flags:
    CommandLine|contains:
      - '-urlcache'
      - '-split'
      - 'http://'
      - 'https://'
  filter_pki:
    CommandLine|contains: '-verifyctl'
  condition: selection_img and selection_flags and not filter_pki
falsepositives:
  - Administracao legitima de CRL/PKI com -verifyctl
level: high
EOF`,
          explanation:
            'Regra portátil independente de fabricante pronta para validação e conversão.',
        },
        howToRun: ['Execute o bloco `cat <<EOF` para criar o ficheiro YAML de regra.'],
        expectedOutput: `Ficheiro rules/proc_certutil_download.yml criado com sucesso.`,
        verificationCriteria: ['Ficheiro `rules/proc_certutil_download.yml` existe e é YAML válido.'],
      },
      {
        phase: 'Testar',
        appName: 'Validação & Transpilação Multi-SIEM',
        title: 'Validar schema Sigma e gerar queries KQL e Splunk SPL',
        whatIsIt:
          'Verificação automática equivalente ao Quality Gate executado num pipeline CI/CD de Detection-as-Code.',
        description:
          'Executa `sigma check` para validar o esquema e `sigma convert` para gerar automaticamente as queries de produção para Sentinel/M365 e Splunk.',
        code: {
          title: 'Validar e Transpilar Regra Sigma para KQL e SPL (Bash)',
          language: 'bash',
          code: `sigma check rules/proc_certutil_download.yml
sigma convert -t microsoft365defender -p sysmon rules/proc_certutil_download.yml
sigma convert -t splunk -p splunk_windows rules/proc_certutil_download.yml`,
          explanation:
            'A mesma regra origina queries corretas em linguagens distintas sem reescrita manual.',
        },
        howToRun: ['Execute os comandos dentro do ambiente `.venv-dac` ativo.'],
        expectedOutput: `Checking Sigma rules... Passed (0 errors)
DeviceProcessEvents | where FolderPath endswith "\\certutil.exe" and (ProcessCommandLine contains "-urlcache" ...)
(Image="*\\certutil.exe") (CommandLine="*-urlcache*" ...) NOT (CommandLine="*-verifyctl*")`,
        verificationCriteria: [
          'Ambas as queries KQL e SPL são impressas sem erros de validação.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'mod19-local-dac-linter',
        title: 'Validador Detection-as-Code (Contrato MITRE, Runbook & Anti-Blindspot)',
        difficulty: 'Iniciante',
        estimatedTime: '15 min',
        whatIsIt:
          'Quality gate local em Python que audita definições de regras quanto a metadados MITRE ATT&CK válidos, presença de runbook operacional e deteção de exclusões inseguras.',
        requirements: 'Python 3.10+ (apenas biblioteca padrão).',
        code: {
          title: 'dac_linter.py',
          language: 'python',
          code: `import re

RULES = [
    {
        "id": "dac-001",
        "title": "Kerberoasting RC4 Request Spike",
        "level": "high",
        "tags": ["attack.credential_access", "attack.t1558.003"],
        "runbook": "https://wiki.internal/soc/runbooks/t1558-003",
        "exclusions": ["ParentImage='CcmExec.exe' AND User='NT AUTHORITY\\\\SYSTEM'"],
    },
    {
        "id": "dac-002",
        "title": "Suspicious PowerShell Encoded",
        "level": "critical",
        "tags": ["attack.execution"],
        "runbook": "",
        "exclusions": ["User='svc_deploy'"],
    },
]

mitre_re = re.compile(r"^attack\\.t\\d{4}(\\.\\d{3})?$")

for rule in RULES:
    issues = []
    if not any(mitre_re.match(t) for t in rule["tags"]):
        issues.append("Sem tecnica MITRE valida (ex: attack.t1558.003)")
    if rule["level"] in ("high", "critical") and not rule["runbook"].startswith("https://"):
        issues.append("Regra high/critical sem runbook URL")
    for exc in rule["exclusions"]:
        if "AND" not in exc and exc.startswith("User="):
            issues.append(f"Exclusao demasiado ampla (risco de blind spot): {exc}")
    status = "PASS" if not issues else "FAIL"
    print(f"[{status}] {rule['id']} - {rule['title']}")
    for err in issues:
        print(f"   -> {err}")`,
          explanation:
            'Impede que regras sem documentação de resposta ou com exclusões perigosas entrem em produção.',
        },
        howToRun: ['Guarde como `dac_linter.py` e execute `python3 dac_linter.py`.'],
        expectedOutput: `[PASS] dac-001 - Kerberoasting RC4 Request Spike
[FAIL] dac-002 - Suspicious PowerShell Encoded
   -> Sem tecnica MITRE valida (ex: attack.t1558.003)
   -> Regra high/critical sem runbook URL
   -> Exclusao demasiado ampla (risco de blind spot): User='svc_deploy'`,
      },
      {
        id: 'mod19-local-mitre-kpi',
        title: 'Calculador de Cobertura MITRE ATT&CK & KPIs de Qualidade (Precision / FPR / Noise)',
        difficulty: 'Iniciante',
        estimatedTime: '15 min',
        whatIsIt:
          'Script analítico que calcula Precision, False Positive Rate e risco de alert fatigue por regra, cruzando com lacunas MITRE onde falta telemetria ou deteção.',
        requirements: 'Python 3.10+ (apenas biblioteca padrão).',
        code: {
          title: 'detection_kpis_gap.py',
          language: 'python',
          code: `ALERT_STATS = [
    {"rule": "DCSync Non-DC (T1003.006)", "tp": 2, "fp": 0, "btp": 0},
    {"rule": "Entra AiTM Session Replay (T1528)", "tp": 5, "fp": 1, "btp": 1},
    {"rule": "Generic PowerShell Base64 (T1059.001)", "tp": 1, "fp": 42, "btp": 17},
]

print("=== KPIs DE QUALIDADE DE DETECAO ===")
for s in ALERT_STATS:
    total = s["tp"] + s["fp"] + s["btp"]
    precision = (s["tp"] / max(s["tp"] + s["fp"], 1)) * 100
    fp_rate = (s["fp"] / total) * 100
    verdict = "SAUDAVEL" if fp_rate < 25 else "TUNING URGENTE (ALERT FATIGUE)"
    print(f"{s['rule']}: total={total}, precision={precision:.1f}%, fp_rate={fp_rate:.1f}% -> {verdict}")

MITRE_REQUIREMENTS = {
    "T1558.003": {"log": "WinSec_4769", "has_rule": True},
    "T1003.001": {"log": "Sysmon_10_LSASS", "has_rule": False},
    "T1098.001": {"log": "Entra_AuditLogs", "has_rule": False},
}
AVAILABLE_LOGS = {"WinSec_4769", "Entra_AuditLogs"}

print("\\n=== ANALISE DE LACUNAS MITRE ATT&CK ===")
for tech, cfg in MITRE_REQUIREMENTS.items():
    if cfg["log"] not in AVAILABLE_LOGS:
        action = f"BLIND SPOT TELEMETRIA (ativar {cfg['log']})"
    elif not cfg["has_rule"]:
        action = "PRONTO PARA DESENVOLVER REGRA (telemetria disponivel)"
    else:
        action = "COBERTO"
    print(f"{tech}: {action}")`,
          explanation:
            'Combina métricas de saúde operacional do SOC com priorização objetiva de lacunas MITRE.',
        },
        howToRun: ['Guarde como `detection_kpis_gap.py` e execute `python3 detection_kpis_gap.py`.'],
        expectedOutput: `=== KPIs DE QUALIDADE DE DETECAO ===
DCSync Non-DC (T1003.006): total=2, precision=100.0%, fp_rate=0.0% -> SAUDAVEL
Entra AiTM Session Replay (T1528): total=7, precision=83.3%, fp_rate=14.3% -> SAUDAVEL
Generic PowerShell Base64 (T1059.001): total=60, precision=2.3%, fp_rate=70.0% -> TUNING URGENTE (ALERT FATIGUE)

=== ANALISE DE LACUNAS MITRE ATT&CK ===
T1558.003: COBERTO
T1003.001: BLIND SPOT TELEMETRIA (ativar Sysmon_10_LSASS)
T1098.001: PRONTO PARA DESENVOLVER REGRA (telemetria disponivel)`,
      },
      {
        id: 'mod19-local-auth-dns-correlator',
        title: 'Motor Local de Correlação Comportamental (Kerberoasting 4769 + Entra Spray + Entropia DNS)',
        difficulty: 'Intermédio',
        estimatedTime: '25 min',
        whatIsIt:
          'Simulador SIEM local que ingere eventos heterogéneos (AD Security, Entra ID, DNS) e executa 3 regras comportamentais multi-protocolo com cálculo de Entropia de Shannon.',
        requirements: 'Python 3.10+ (apenas biblioteca padrão).',
        code: {
          title: 'mini_siem_correlator.py',
          language: 'python',
          code: `import math
from collections import defaultdict

def shannon_entropy(text: str) -> float:
    freq = {ch: text.count(ch) / len(text) for ch in set(text)}
    return -sum(p * math.log2(p) for p in freq.values())

EVENTS = [
    {"src": "ad", "eid": 4769, "ip": "10.20.4.15", "svc": "MSSQL/db01", "enc": "0x17"},
    {"src": "ad", "eid": 4769, "ip": "10.20.4.15", "svc": "HTTP/erp01", "enc": "0x17"},
    {"src": "ad", "eid": 4769, "ip": "10.20.4.15", "svc": "CIFS/nas01", "enc": "0x17"},
    {"src": "entra", "ip": "185.220.101.9", "user": "ana@corp.pt", "ok": False},
    {"src": "entra", "ip": "185.220.101.9", "user": "rui@corp.pt", "ok": False},
    {"src": "entra", "ip": "185.220.101.9", "user": "joao@corp.pt", "ok": False},
    {"src": "entra", "ip": "185.220.101.9", "user": "sofia@corp.pt", "ok": True},
    {"src": "dns", "ip": "10.20.4.15", "qname": "a8f91c7d3b20e4918f0c2a7b4d9e1034.c2-tunnel.example"},
    {"src": "dns", "ip": "10.20.4.22", "qname": "portal.corp.pt"},
]

rc4_by_ip = defaultdict(set)
spray_fail = defaultdict(set)
spray_ok = defaultdict(set)

for ev in EVENTS:
    if ev["src"] == "ad" and ev["eid"] == 4769 and ev["enc"] == "0x17":
        rc4_by_ip[ev["ip"]].add(ev["svc"])
    elif ev["src"] == "entra":
        (spray_ok if ev["ok"] else spray_fail)[ev["ip"]].add(ev["user"])
    elif ev["src"] == "dns":
        label = ev["qname"].split(".")[0]
        ent = shannon_entropy(label)
        if len(label) >= 24 and ent >= 3.5:
            print(f"[ALERTA DNS T1071.004] Host={ev['ip']} len={len(label)} entropy={ent:.2f} qname={ev['qname']}")

for ip, svcs in rc4_by_ip.items():
    if len(svcs) >= 3:
        print(f"[ALERTA AD T1558.003] Kerberoasting RC4 de {ip} -> {len(svcs)} SPNs ({sorted(svcs)})")

for ip, fails in spray_fail.items():
    if len(fails) >= 3 and spray_ok[ip]:
        print(f"[ALERTA ENTRA T1110.003] Password Spray com Sucesso de {ip}: falhas={len(fails)} sucesso={sorted(spray_ok[ip])}")`,
          explanation:
            'Demonstra numa única execução a lógica exata usada em motores SIEM reais de identidade e protocolo DNS.',
        },
        howToRun: ['Guarde como `mini_siem_correlator.py` e execute `python3 mini_siem_correlator.py`.'],
        expectedOutput: `[ALERTA DNS T1071.004] Host=10.20.4.15 len=32 entropy=3.78 qname=a8f91c7d3b20e4918f0c2a7b4d9e1034.c2-tunnel.example
[ALERTA AD T1558.003] Kerberoasting RC4 de 10.20.4.15 -> 3 SPNs (['CIFS/nas01', 'HTTP/erp01', 'MSSQL/db01'])
[ALERTA ENTRA T1110.003] Password Spray com Sucesso de 185.220.101.9: falhas=3 sucesso=['sofia@corp.pt']`,
      },
    ],
  },
};
