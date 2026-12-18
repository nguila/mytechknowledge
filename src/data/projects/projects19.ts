import { ModuleProject } from '../../types/knowledge';

export const projects19: Record<string, ModuleProject[]> = {
  'detection-engineering': [
    {
      id: 'm19-proj-iniciante',
      level: 'Iniciante',
      title: 'Pipeline Detection-as-Code (DaC) Multi-SIEM com Sigma CLI, Git & Quality Gate',
      estimatedTime: '4–5 horas',
      problemStatement:
        'Eliminar regras escritas ad-hoc sem histórico criando um repositório Git padronizado onde cada regra Sigma é validada quanto a metadados MITRE ATT&CK, documentação de runbook e transpilada automaticamente para KQL (Sentinel) e SPL (Splunk).',
      architectureFlow: [
        'Organizar pasta `rules/` por tática MITRE (Execution, Credential Access, Persistence) + `runbooks/`.',
        'Implementar linter Python que bloqueia PRs sem tag `attack.tXXXX`, nível de severidade ou exclusões inseguras.',
        'Configurar GitHub Actions executando `sigma check`, `sigma convert` (KQL + SPL) e gerando `layer.json` do ATT&CK Navigator.',
      ],
      techStack: ['Sigma / pySigma', 'GitHub Actions', 'Python 3', 'MITRE ATT&CK Navigator'],
      deliverables: [
        'Repositório Git funcional com 10+ regras comportamentais (Windows, Entra ID, DNS) e respetivos runbooks.',
        'Artefactos compilados KQL/SPL e camada visual JSON pronta a importar no ATT&CK Navigator.',
      ],
      starterBlueprint: {
        title: 'build_dac_catalog.sh — Validação, Transpilação e Camada MITRE',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
sigma check rules/
mkdir -p dist/sentinel dist/splunk
sigma convert -t microsoft365defender -p sysmon -o dist/sentinel/all.kql rules/
sigma convert -t splunk -p splunk_windows -o dist/splunk/all.spl rules/
echo "Build Detection-as-Code concluido com sucesso!"`,
        explanation:
          'Automatiza num único comando a verificação de esquema e tradução portátil para múltiplos SIEMs.',
      },
      bonusChallenge:
        'Adicionar testes unitários com payloads JSON positivos/negativos usando `pytest` para impedir regressões ao afinar regras.',
    },
    {
      id: 'm19-proj-intermedio',
      level: 'Intermédio',
      title: 'Mini-Laboratório Purple Team: Atomic Red Team -> Sysmon/Zeek -> Deteção & Tuning RBA',
      estimatedTime: '8–10 horas',
      problemStatement:
        'Validar na prática que as deteções realmente disparam contra ataques simulados sem gerar falsos positivos administrativos, construindo um fluxo completo de Risk-Based Alerting (RBA).',
      architectureFlow: [
        'Executar 5 técnicas controladas (T1059.001 PowerShell, T1105 Certutil, T1558.003 Kerberoasting, T1071.004 DNS, T1003.001 LSASS) em VM de laboratório.',
        'Recolher logs Windows/Sysmon e DNS/Zeek no SIEM (ou motor local Elasticsearch/OpenSearch/LogScale).',
        'Escrever 5 regras comportamentais em modo Risk Signal somando risco por entidade e ajustar exclusões cirúrgicas contra tráfego normal.',
      ],
      techStack: ['Atomic Red Team', 'Sysmon Modular', 'Zeek / DNS Logs', 'KQL / SPL / Sigma'],
      deliverables: [
        'Matriz de resultados antes vs. depois do tuning mostrando Precision > 90% e 100% de deteção nos testes atómicos.',
        'Regra agregadora RBA que combina 2+ táticas em 24h num único incidente contextualizado.',
      ],
      starterBlueprint: {
        title: 'rba_risk_aggregation.kql — Correlação RBA Multi-Tática em 24h',
        language: 'text',
        code: `SecurityRiskEvents
| where TimeGenerated > ago(24h)
| summarize
    TotalRiskScore = sum(RiskPoints),
    DistinctTactics = dcount(MitreTactic),
    TacticsList = make_set(MitreTactic),
    Signals = make_set(RuleTitle)
    by CompromisedEntity
| where TotalRiskScore >= 100 and DistinctTactics >= 2
| order by TotalRiskScore desc`,
        explanation:
          'Converte sinais isolados de baixa/média severidade num incidente de alta fidelidade quando múltiplas táticas convergem na mesma entidade.',
      },
      bonusChallenge:
        'Gerar um dashboard de KPIs medindo Precision, FP Rate, Silent Rules e MTTD antes e após a adoção de RBA.',
    },
    {
      id: 'm19-proj-avancado',
      level: 'Avançado',
      title: 'Motor Unificado de Telemetria OCSF, Saúde de Ingestão & Correlação Multi-Domínio (AD + Entra + Rede)',
      estimatedTime: '14–18 horas',
      problemStatement:
        'Construir uma pipeline completa de Detection Engineering em escala empresarial normalizando eventos heterogéneos para OCSF, monitorizando fontes silenciosas/latência de ingestão e correlacionando ataques híbridos que saltam do endpoint/AD para a cloud Entra ID e rede.',
      architectureFlow: [
        'Configurar Vector/Cribl/Python normalizer transformando logs AD (4769/4662), Entra (`SigninLogs`/`AuditLogs`) e Firewall/DNS para schema OCSF comum.',
        'Implementar monitorização contínua de saúde de fontes (`Heartbeat` + desvio de EPS + latência `ingestion_time() - event_time`).',
        'Construir cenário de correlação cruzada end-to-end: Password Spray VPN/Entra -> AiTM Session Replay -> Movimentação Lateral -> Exfiltração DNS/HTTPS.',
      ],
      techStack: ['Vector.dev / Cribl', 'OCSF Schema', 'Python / FastAPI', 'Microsoft Sentinel / LogScale', 'Sigma'],
      deliverables: [
        'Normalizador OCSF testado com cobertura para Autenticação, Processos e DNS/Rede.',
        'Detector de fontes silenciosas + Suite automática de replay de ataque híbrido multi-estágio com relatório de cobertura MITRE ATT&CK.',
      ],
      starterBlueprint: {
        title: 'ocsf_normalizer.py — Mapeamento Unificado de Autenticação (AD + Entra)',
        language: 'python',
        code: `def to_ocsf_authentication(raw: dict) -> dict:
    is_entra = raw.get("source") == "entra_id"
    return {
        "class_uid": 3002,
        "category_name": "Identity & Access Management",
        "activity_name": "Logon",
        "time": raw["timestamp"],
        "actor": {"user": {"name": raw.get("upn") if is_entra else raw.get("TargetUserName")}},
        "src_endpoint": {"ip": raw.get("ip_address") or raw.get("IpAddress")},
        "status_id": 1 if raw.get("success") else 2,
        "metadata": {"product": "Entra ID" if is_entra else "Windows AD"},
    }`,
        explanation:
          'Permite escrever uma única deteção de Password Spray ou Impossible Travel sobre o schema OCSF independentemente da origem.',
      },
      bonusChallenge:
        'Integrar exportação automática de cobertura MITRE para um portal interno com score ponderado por qualidade real de telemetria (modelo DeTT&CT).',
    },
  ],
};
