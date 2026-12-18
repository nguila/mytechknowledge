import { ModuleProject } from '../../types/knowledge';

export const projects21: Record<string, ModuleProject[]> = {
  'automacao-n8n-soar-workflows': [
    {
      id: 'm21-proj-iniciante',
      level: 'Iniciante',
      title: 'Automatismo de Trabalho: Triagem Inteligente de Pedidos IT & Onboarding JML em n8n',
      estimatedTime: '4–5 horas',
      problemStatement:
        'Eliminar encaminhamento manual de pedidos corporativos construindo em n8n um fluxo único que recebe pedidos via Webhook/Formulário, classifica por urgência e departamento, cria tickets estruturados (Jira/GitHub Issues/Notion) e notifica o canal Slack/Teams correspondente.',
      architectureFlow: [
        'Subir n8n local via Docker Compose e configurar Webhook Trigger autenticado por Header Auth.',
        'Criar Code Node que normaliza o pedido, valida campos obrigatórios e aplica regras de SLA (`P1`–`P3`).',
        'Integrar envio formatado para Slack/Teams + criação idempotente de tarefa e `Error Workflow` global para falhas.',
      ],
      techStack: ['n8n Self-Hosted', 'Docker Compose', 'JavaScript / Python Code Node', 'Webhook + Slack/Teams'],
      deliverables: [
        'Ficheiro JSON exportado do workflow + Error Workflow versionados em Git.',
        'Coleção de payloads de teste (`curl`) comprovando classificação correta e tratamento de payload inválido.',
      ],
      starterBlueprint: {
        title: 'route_it_request.py — Code Node de Triagem & SLA Corporativo',
        language: 'python',
        code: `SLA_BY_CATEGORY = {"security": "4h", "onboarding": "24h", "hardware": "48h"}
req = _input.first().json
cat = "security" if "phishing" in req.get("subject", "").lower() else req.get("category", "hardware")
return [{"json": {**req, "category": cat, "sla": SLA_BY_CATEGORY.get(cat, "48h")}}]`,
        explanation:
          'Categoriza pedidos na entrada do n8n garantindo SLA consistente e encaminhamento sem erro humano.',
      },
      bonusChallenge:
        'Adicionar um nó de LLM com Structured Output para resumir descrições longas de utilizadores em 3 pontos antes de criar o ticket.',
    },
    {
      id: 'm21-proj-intermedio',
      level: 'Intermédio',
      title: 'Mini-SOAR em n8n: Triagem Automática de Phishing & Enriquecimento Multi-CTI com Aprovação HITL',
      estimatedTime: '8–12 horas',
      problemStatement:
        'Automatizar a investigação de emails suspeitos e alertas de IPs maliciosos: extrair IoCs (URLs, domínios, IPs, hashes), enriquecer em paralelo com VirusTotal e AbuseIPDB usando cache em Redis, abrir caso detalhado e pausar para aprovação humana em 1 clique antes de bloquear.',
      architectureFlow: [
        'Configurar Webhook HMAC-SHA256 + Redis cache (TTL 12h) para poupar quotas das APIs Threat Intel.',
        'Implementar Code Node parser de cabeçalhos email (`SPF/DKIM/DMARC`, URLs) e chamadas paralelas VirusTotal/AbuseIPDB.',
        'Usar nó `Wait` (`Resume Webhook`) enviando botões Aprovar/Ignorar no Teams/Slack com proteção anti-Tier 0.',
      ],
      techStack: ['n8n', 'Redis Cache', 'VirusTotal & AbuseIPDB API', 'TheHive / Jira', 'Teams/Slack HITL'],
      deliverables: [
        'Playbook n8n completo exportado em JSON com separação de credenciais por variáveis de ambiente.',
        'Prova de execução end-to-end mostrando redução do tempo de enriquecimento para < 5 segundos e pausa HITL funcional.',
      ],
      starterBlueprint: {
        title: 'extract_iocs_safe.py — Extração Segura & Defanging de IoCs para Tickets',
        language: 'python',
        code: `import re

def defang(indicator: str) -> str:
    return indicator.replace("http://", "hxxp://").replace("https://", "hxxps://").replace(".", "[.]")

text = "Ligacao suspeita para https://login-verify.example.com/auth de 185.220.101.9"
ips = re.findall(r"\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b", text)
urls = re.findall(r"https?://[^\\s]+", text)
print({"raw_ips": ips, "defanged_urls": [defang(u) for u in urls]})`,
        explanation:
          'Extrai indicadores e aplica *defanging* (`hxxps`, `[.]`) antes de colar links perigosos nos tickets ou canais Slack dos analistas.',
      },
      bonusChallenge:
        'Implementar proteção anti-SSRF rigorosa validando qualquer URL antes de enviar pedidos HTTP de pré-visualização.',
    },
    {
      id: 'm21-proj-avancado',
      level: 'Avançado',
      title: 'Plataforma Enterprise de Automação & SecOps: n8n Queue Mode + GitOps + Auto-Contenção + CISA KEV Compliance',
      estimatedTime: '14–20 horas',
      problemStatement:
        'Construir uma plataforma resiliente de automatismos em escala empresarial rodando n8n em Queue Mode (Main + Redis + Workers + PostgreSQL) com observabilidade Prometheus, backup GitOps diário e dois fluxos críticos: contenção coordenada de identidade/rede e sincronização diária CISA KEV -> Jira com recolha de evidências ISO 27001.',
      architectureFlow: [
        'Implantar stack Docker Compose completa em Queue Mode com 2+ Workers, métricas `N8N_METRICS=true` e backup Git automatizado.',
        'Construir Sub-Workflow reutilizável de contenção (revogação Entra ID Graph + atualização Firewall EDL) protegido por Allowlist + verificação Break-Glass.',
        'Implementar cron diário de vulnerabilidades CISA KEV cruzado com inventário JSON + exportação mensal de provas ISO 27001 assinadas em SHA-256.',
      ],
      techStack: ['n8n Queue Mode', 'PostgreSQL + Redis', 'Prometheus', 'Microsoft Graph / EDL', 'GitOps CI'],
      deliverables: [
        'Infraestrutura Docker Compose produtiva + dashboard Grafana de fila de workers e falhas.',
        'Suite de 4 workflows modulares (Normalizer, CTI Sub-Workflow, Containment HITL, CISA KEV + ISO Evidence) versionados em Git.',
      ],
      starterBlueprint: {
        title: 'gitops_n8n_sync.sh — Backup & Auditoria Contínua de Workflows n8n',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
EXPORT_DIR="./gitops/workflows"
mkdir -p "$EXPORT_DIR"
docker exec n8n-main n8n export:workflow --all --separate --output=/tmp/n8n_wf
docker cp n8n-main:/tmp/n8n_wf/. "$EXPORT_DIR/"
echo "Workflows exportados: $(ls -1 "$EXPORT_DIR" | wc -l)"`,
        explanation:
          'Garante rastreabilidade total e capacidade de recuperação rápida de todo o catálogo de automatismos empresariais.',
      },
      bonusChallenge:
        'Adicionar Dead-Letter Queue em PostgreSQL com botão de reprocessamento manual seguro (*Replay Execution*) para eventos falhados.',
    },
  ],
};
