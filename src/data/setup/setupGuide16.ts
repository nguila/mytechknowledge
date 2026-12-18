import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuide16: Record<string, ModuleSetupGuide> = {
  'ciberseguranca-sgsi-iso27001': {
    title: 'Lab Prático: Auditoria de Hardening (Lynis), Análise de Logs e Controlo SGSI/ISO 27001',
    summary:
      'Instalação de ferramentas open-source de auditoria de segurança (`lynis` e `trivy`), criação de políticas de conformidade/risco estruturadas e execução de verificações práticas locais de hardening, vulnerabilidades e evidências ISO 27001.',
    overviewExplanation:
      'Este laboratório junta a vertente técnica operacional (Blue Team / Hardening / Vulnerabilidades) com a vertente de governação (SGSI / ISO 27001). Vai instalar o auditor de sistemas Linux Lynis, configurar uma verificação de linha de base e evidências de conformidade, e executar testes práticos locais para identificar riscos, analisar logs de incidentes e validar prontidão para auditoria.',
    applications: ['Lynis Security Auditing', 'OpenSCAP / Trivy', 'Python Risk & SoA Checks'],
    environmentNotes:
      'O Lynis corre nativamente em Linux/macOS/WSL2 sem impacto no sistema. Os exemplos práticos simples locais no fundo funcionam em qualquer computador apenas com Python 3.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'Lynis + Fail2ban + Audit Tools',
        title: 'Instalar Auditor de Hardening `lynis` e Utilitários de Inspeção',
        whatIsIt:
          'Instala o `lynis`, uma ferramenta leve usada em auditorias de segurança e conformidade ISO 27001 / CIS Benchmarks para avaliar dezenas de controlos num sistema Linux (SSH, firewall, kernel, permissões, serviços ativos) sem instalar agentes pesados.',
        description:
          'Instalar o auditor `lynis` e ferramentas padrão de inspeção de sockets e logs no sistema local.',
        prerequisites: ['Sistema Linux/Ubuntu/Debian ou macOS (`brew install lynis`)'],
        code: {
          title: 'Instalação do Auditor de Segurança Lynis (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Em Ubuntu/Debian:
sudo apt-get update && sudo apt-get install -y lynis iproute2

lynis --version`,
          explanation:
            'Disponibiliza o auditor Lynis para avaliação rápida de hardening de sistemas e recolha de evidências técnicas.',
        },
        howToRun: [
          'Execute o comando de instalação no terminal Linux/WSL2 (em macOS use `brew install lynis`).',
          'Confirme que `lynis --version` devolve a versão instalada.',
        ],
        expectedOutput: `Lynis 3.1.1
Program version: 3.1.1 | Database status: Up-to-date
Binário instalado em /usr/sbin/lynis (pronto para auditoria não-intrusiva)`,
        verificationCriteria: [
          '`lynis --version` executa sem erros e imprime a versão instalada.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Perfil de Auditoria & Políticas SGSI',
        title: 'Definir Perfil de Auditoria Customizado e Matriz de Riscos/Evidências',
        whatIsIt:
          'Cria um perfil de auditoria e um ficheiro YAML de controlos internos onde cada controlo técnico (SSH seguro, firewall ativa, patching, backup imutável) fica ligado ao respetivo controlo do Anexo A da ISO/IEC 27001:2022 e ao dono responsável.',
        description:
          'Estruturar mapeamento declarativo entre verificações técnicas locais e controlos ISO 27001:2022 para gerar evidências consistentes.',
        code: {
          title: 'sgsi_controls_baseline.yaml — Mapeamento Técnico para ISO 27001:2022',
          language: 'yaml',
          code: `isms_baseline:
  standard: "ISO/IEC 27001:2022"
  controls:
    - iso_id: "A.8.9"
      name: "Gestão de configuração (Hardening)"
      technical_check: "lynis audit system --quick"
      min_hardening_index: 70
      owner: "SecOps & Infra"
    - iso_id: "A.8.8"
      name: "Gestão de vulnerabilidades técnicas"
      technical_check: "trivy fs / --severity HIGH,CRITICAL"
      sla_critical_days: 7
      owner: "SecOps"
    - iso_id: "A.5.15"
      name: "Controlo de acessos e contas inativas"
      technical_check: "lastlog -b 45"
      owner: "IAM & Segurança"`,
          explanation:
            'Liga diretamente testes técnicos reproduzíveis aos requisitos formais de auditoria do SGSI.',
        },
        howToRun: [
          'Guarde o YAML acima num ficheiro `sgsi_controls_baseline.yaml` na sua pasta de trabalho.',
          'Utilize este mapeamento como guião para recolher as evidências do passo seguinte.',
        ],
        expectedOutput: `(Ficheiro sgsi_controls_baseline.yaml criado como referência estruturada do SGSI)`,
        verificationCriteria: [
          'Cada controlo crítico tem comando de verificação técnica e proprietário atribuído.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Lynis Audit',
        title: 'Executar Auditoria de Hardening e Analisar Sugestões de Melhoria',
        whatIsIt:
          'Executa uma inspeção completa ao sistema (`lynis audit system --quick`), calcula o *Hardening Index* (0–100) e lista recomendações concretas com código de referência para incluir diretamente no plano de mitigação de riscos.',
        description:
          'Correr auditoria rápida não-destrutiva e extrair o índice de hardening e lista de melhorias prioritárias.',
        code: {
          title: 'Execução de Auditoria Lynis e Extração de Evidência (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

# Executar auditoria rápida (modo não-interativo) e guardar resumo
sudo lynis audit system --quick --quiet
sudo grep -E "hardening_index|suggestion\\[" /var/log/lynis-report.dat | head -n 12`,
          explanation:
            'Gera pontuação objetiva de hardening e relatório datado pronto para anexar como evidência de auditoria (A.8.9).',
        },
        howToRun: [
          'Execute os dois comandos acima no terminal.',
          'Observe o valor de `hardening_index` e as sugestões (`suggestion[]`) prioritárias para reforço do servidor.',
        ],
        expectedOutput: `hardening_index=68
suggestion[]=SSH-7408|Consider hardening SSH configuration (PermitRootLogin)|-|
suggestion[]=FIRE-4512|Check iptables/nftables ruleset for default deny policy|-|
suggestion[]=AUTH-9262|Install a PAM module for password strength testing|-|`,
        verificationCriteria: [
          'O comando conclui sem erros e gera `/var/log/lynis-report.dat` com o `hardening_index` calculado.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'secgov-local-vuln-risk-triage',
        title: 'Priorizador Local de Vulnerabilidades & Risco Residual (Python Puro)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Simula na prática duas tarefas centrais do módulo: recebe uma lista de vulnerabilidades descobertas num scan, cruza com exposição à Internet e exploração ativa (CISA KEV) para definir o SLA correto, e calcula a redução de risco após aplicar medidas de mitigação.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'triagem_risco_vuln.py — Priorização KEV/CVSS & Risco Inerente vs. Residual',
          language: 'python',
          code: `vulnerabilities = [
    {"cve": "CVE-2026-1001", "asset": "VPN Gateway", "cvss": 8.1, "kev": True,  "internet": True},
    {"cve": "CVE-2026-2044", "asset": "Intranet Wiki", "cvss": 9.4, "kev": False, "internet": False},
    {"cve": "CVE-2026-3089", "asset": "Portal Clientes", "cvss": 7.5, "kev": False, "internet": True},
]

print("=== PLANO DE MITIGAÇÃO PRIORIZADO ===")
for v in vulnerabilities:
    if v["kev"] and v["internet"]:
        sla = "P0 - 48 HORAS (Exploração ativa exposta)"
    elif v["cvss"] >= 9.0 or v["kev"]:
        sla = "P1 - 7 DIAS"
    else:
        sla = "P2 - 30 DIAS"
    print(f"{v['cve']} | {v['asset']:16s} | CVSS {v['cvss']} -> {sla}")`,
          explanation:
            'Demonstra porque uma falha CVSS 8.1 em VPN exposta e na lista KEV ultrapassa em urgência um CVSS 9.4 interno.',
        },
        howToRun: [
          'Guarde como `triagem_risco_vuln.py`.',
          'Execute `python3 triagem_risco_vuln.py`.',
        ],
        expectedOutput: `=== PLANO DE MITIGAÇÃO PRIORIZADO ===
CVE-2026-1001 | VPN Gateway      | CVSS 8.1 -> P0 - 48 HORAS (Exploração ativa exposta)
CVE-2026-2044 | Intranet Wiki    | CVSS 9.4 -> P1 - 7 DIAS
CVE-2026-3089 | Portal Clientes  | CVSS 7.5 -> P2 - 30 DIAS`,
      },
      {
        id: 'secgov-local-iso27001-audit',
        title: 'Auditor Automático de Acessos IAM, Evidências ISO 27001 e Risco de Fornecedor',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Um exercício simples que junta 3 controlos reais do SGSI: deteta contas inativas há mais de 45 dias (A.5.15), sinaliza fornecedores críticos sem certificação válida ou DPA assinado (A.5.19) e verifica se o pacote de evidências para auditoria está completo.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'auditoria_sgsi_local.py — Verificação Rápida de Conformidade SGSI',
          language: 'python',
          code: `users = [
    {"user": "joao.ti", "days_inactive": 3, "mfa": True},
    {"user": "antigo.externo", "days_inactive": 68, "mfa": False},
]
vendors = [
    {"name": "CloudCRM SaaS", "critical": True, "iso27001": True, "dpa_signed": True},
    {"name": "Fornecedor Faturação X", "critical": True, "iso27001": False, "dpa_signed": False},
]

print("1) Controlo IAM (A.5.15 / A.8.5):")
for u in users:
    if u["days_inactive"] > 45 or not u["mfa"]:
        print(f"   [DESVIO] {u['user']}: inativo={u['days_inactive']}d, MFA={u['mfa']}")

print("2) Controlo Fornecedores (A.5.19):")
for v in vendors:
    if v["critical"] and (not v["iso27001"] or not v["dpa_signed"]):
        print(f"   [RISCO ALTO] {v['name']}: falta certificação ou DPA antes de aprovar!")`,
          explanation:
            'Exemplifica auditorias contínuas automatizáveis para sustentar controlos organizacionais e técnicos da ISO 27001.',
        },
        howToRun: [
          'Guarde como `auditoria_sgsi_local.py`.',
          'Execute `python3 auditoria_sgsi_local.py`.',
        ],
        expectedOutput: `1) Controlo IAM (A.5.15 / A.8.5):
   [DESVIO] antigo.externo: inativo=68d, MFA=False
2) Controlo Fornecedores (A.5.19):
   [RISCO ALTO] Fornecedor Faturação X: falta certificação ou DPA antes de aprovar!`,
      },
      {
        id: 'secgov-local-incident-timeline',
        title: 'Reconstrutor Local de Timeline de Incidente & SLA MTTD/MTTC (Python)',
        difficulty: 'Iniciante',
        estimatedTime: '~2 min',
        whatIsIt:
          'Permite praticar a consolidação cronológica de eventos durante um incidente de segurança: ordena carimbos temporais UTC de phishing, SIEM e contenção, calcula automaticamente o MTTD (tempo até deteção) e o MTTC (tempo até contenção) e valida o cumprimento do SLA.',
        requirements: 'Apenas Python 3 padrão.',
        code: {
          title: 'incident_timeline_sla.py — Métricas SOC & Evidência Pós-Incidente',
          language: 'python',
          code: `from datetime import datetime

events = [
    ("2026-12-16T09:00:00", "Abertura de anexo phishing no endpoint"),
    ("2026-12-16T09:06:00", "Alerta SIEM/EDR gerado (PowerShell ofuscado)"),
    ("2026-12-16T09:18:00", "Host isolado via EDR e sessões Entra ID revogadas"),
]

parsed = [(datetime.fromisoformat(t), desc) for t, desc in events]
mttd = int((parsed[1][0] - parsed[0][0]).total_seconds() // 60)
mttc = int((parsed[2][0] - parsed[1][0]).total_seconds() // 60)

print("=== TIMELINE CRONOLÓGICA (UTC) ===")
for dt, desc in parsed:
    print(f" {dt.strftime('%H:%M')} | {desc}")
print(f"MTTD: {mttd} min | MTTC: {mttc} min | SLA Contenção (<30m): {'CUMPRIDO' if mttc <= 30 else 'VIOLADO'}")`,
          explanation:
            'Exemplifica o cálculo objetivo de métricas SOC usadas em revisões de incidentes e auditorias ISO 27001 (A.5.26 / A.5.27).',
        },
        howToRun: [
          'Guarde como `incident_timeline_sla.py`.',
          'Execute `python3 incident_timeline_sla.py`.',
        ],
        expectedOutput: `=== TIMELINE CRONOLÓGICA (UTC) ===
 09:00 | Abertura de anexo phishing no endpoint
 09:06 | Alerta SIEM/EDR gerado (PowerShell ofuscado)
 09:18 | Host isolado via EDR e sessões Entra ID revogadas
MTTD: 6 min | MTTC: 12 min | SLA Contenção (<30m): CUMPRIDO`,
      },
    ],
  },
};
