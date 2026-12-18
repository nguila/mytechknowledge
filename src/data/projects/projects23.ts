import { ModuleProject } from '../../types/knowledge';

export const projects23: Record<string, ModuleProject[]> = {
  'agent-soc-inteligencia-artificial': [
    {
      id: 'm23-proj-iniciante',
      level: 'Iniciante',
      title: 'AI SOC Triage Assistant com Text-to-KQL Guardrail & Incident Timeline Estruturada',
      estimatedTime: '4–6 horas',
      problemStatement:
        'Construir um assistente investigativo local que recebe alertas JSON (Sentinel/Wazuh), traduz perguntas em queries KQL protegidas por guardrail de janela temporal/Read-Only e devolve uma timeline estruturada em Pydantic citando IDs reais de eventos.',
      architectureFlow: [
        'Criar schema Pydantic `SocAgentVerdict` exigindo `classification`, `confidence`, `mitre_techniques` e `evidence_log_ids`.',
        'Implementar `validate_kql_query()` bloqueando operadores proibidos e exigindo `ago(<=7d)` + `| take N`.',
        'Integrar modelo LLM local (Ollama) ou API estruturada com Few-Shot Schema Grounding ASIM e gerar dossiê Markdown para o analista.',
      ],
      techStack: ['Python 3.11+', 'Pydantic v2', 'Ollama / LLM API', 'KQL / ASIM Schema'],
      deliverables: [
        'CLI ou API FastAPI aceitando alerta JSON e devolvendo veredicto auditável com timeline citada.',
        'Suite de testes Pytest comprovando bloqueio de queries inseguras e rejeição de veredictos sem `evidence_log_ids`.',
      ],
      starterBlueprint: {
        title: 'triage_cli.py — Contrato & Guardrail Inicial',
        language: 'python',
        code: `def build_triage_prompt(alert: dict, schema_hint: str) -> str:
    return (
        "Investiga o alerta apenas com dados observados e cita os LogIDs.\\n"
        f"Schema permitido: {schema_hint}\\n"
        f"<untrusted_alert>{alert}</untrusted_alert>"
    )`,
        explanation:
          'Ancora o raciocínio do assistente no schema real e delimita os dados não confiáveis do alerta.',
      },
      bonusChallenge:
        'Adicionar descodificador estático Base64 UTF-16LE para comandos PowerShell suspeitos antes da síntese.',
    },
    {
      id: 'm23-proj-intermedio',
      level: 'Intermédio',
      title: 'Multi-Agent SOC Investigator via MCP Read-Only (SIEM + CTI + Entra ID) com Anti-Log Poisoning',
      estimatedTime: '10–14 horas',
      problemStatement:
        'Implementar uma arquitetura Multi-Agente (Supervisor + Query Pivot + Identity/CTI + Verifier Critic) comunicando via MCP Servers exclusivamente Read-Only com cache CTI em Redis e defesa ativa contra Adversarial Log Poisoning.',
      architectureFlow: [
        'Expor 3 ferramentas via `FastMCP` (`query_siem_scoped`, `get_entra_user_history`, `enrich_ioc_cached`) usando tokens Read-Only e teto de 100 linhas.',
        'Implementar grafo Supervisor -> Investigadores Paralelos -> Critic Verifier com `max_steps = 8` e compressão determinística de logs.',
        'Adicionar `scan_telemetry_for_poisoning()` garantindo que qualquer payload com Indirect Prompt Injection escala obrigatoriamente para humano.',
      ],
      techStack: ['LangGraph / Python', 'FastMCP', 'Redis Cache', 'Ollama / OpenAI-compatible', 'Pytest'],
      deliverables: [
        'Servidores MCP Read-Only documentados e auditáveis com logs estruturados por invocação.',
        'Demonstração de ataque simulado de Log Poisoning no `User-Agent` neutralizado e escalado automaticamente.',
      ],
      starterBlueprint: {
        title: 'mcp_secops_guard.py — Gateway Read-Only com Limite de Linhas',
        language: 'python',
        code: `MAX_ROWS = 100

def enforce_mcp_limits(rows: list[dict], tool_name: str) -> dict:
    truncated = len(rows) > MAX_ROWS
    return {
        "tool": tool_name,
        "count": min(len(rows), MAX_ROWS),
        "truncated": truncated,
        "rows": rows[:MAX_ROWS],
    }`,
        explanation:
          'Impede que consultas amplas estourem a janela de contexto do LLM ou consumam tokens excessivos.',
      },
      bonusChallenge:
        'Persistir checkpoints da investigação em PostgreSQL/SQLite permitindo pausar e retomar após aprovação HITL.',
    },
    {
      id: 'm23-proj-avancado',
      level: 'Avançado',
      title: 'AI SOC Tier-1 Autónomo com Golden Incident Replay (FNR=0%), Shadow Mode & Integração SOAR HITL',
      estimatedTime: '16–22 horas',
      problemStatement:
        'Construir um sistema AI SOC pronto para ambiente empresarial: dataset congelado de Golden Incidents em replay isolado, Eval Gate exigindo 0% Falsos Negativos, feature flags Shadow -> Co-Pilot -> Autónomo Baixo Risco e bridge HITL com n8n/TheHive para contenção aprovada em 1 clique.',
      architectureFlow: [
        'Criar sandbox de replay com 30+ incidentes históricos (AiTM, Kerberoasting, BEC, LOLBAS e falsos positivos Intune/Tenable).',
        'Implementar pipeline CI `ai_soc_eval_gate.py` medindo `FNR == 0%`, `Groundedness >= 98%`, `Deflection Rate` e `Cost/Alert`.',
        'Integrar webhook de saída para n8n/TheHive enviando cartão interativo Teams/Slack para aprovação humana de revogação Entra ID ou isolamento EDR.',
      ],
      techStack: ['LangGraph + FastMCP', 'Golden Replay Dataset', 'n8n / TheHive SOAR', 'OpenTelemetry', 'GitHub Actions'],
      deliverables: [
        'Relatório automatizado de avaliação comparando modo Shadow vs. Co-Pilot com 0 Falsos Negativos.',
        'Fluxo completo E2E desde receção do alerta até aprovação HITL de contenção + registo de auditoria ISO 27001/42001.',
      ],
      starterBlueprint: {
        title: 'hitl_soar_bridge.py — Disparo Seguro para SOAR Apenas Pós-Aprovação',
        language: 'python',
        code: `def dispatch_containment_if_approved(verdict: dict, hitl_approved: bool, soar_client) -> str:
    if verdict["classification"] != "True Positive":
        return "NO_CONTAINMENT_NEEDED"
    if not hitl_approved:
        return "QUEUED_AWAITING_ANALYST_APPROVAL"
    soar_client.trigger_containment(verdict["alert_id"], verdict["recommended_action"])
    return "CONTAINMENT_EXECUTED_AND_LOGGED"`,
        explanation:
          'Garante invariante arquitetural: o AI SOC investiga e recomenda, mas nenhuma contenção ocorre sem confirmação humana explícita ou política pré-autorizada.',
      },
      bonusChallenge:
        'Adicionar painel semanal automático enviando para Detection Engineering as Top-5 regras SIEM com maior taxa de FPs triados pelo AI SOC.',
    },
  ],
};
