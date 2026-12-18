import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuide21: Record<string, ModuleSetupGuide> = {
  'automacao-n8n-soar-workflows': {
    title: 'Laboratório Prático: n8n Self-Hosted (Docker) + Playbook SOAR & Automatismos de Trabalho',
    summary:
      'Suba uma instância segura do n8n em Docker Compose com PostgreSQL, configure autenticação de Webhook e Error Workflow global, teste um disparo simulado de alerta SIEM/phishing e execute localmente 3 laboratórios em Python puro (validação HMAC-SHA256 anti-replay, motor de decisão SOAR e router de pedidos corporativos).',
    overviewExplanation:
      'Testar automatismos localmente antes de ligar credenciais corporativas reais permite validar normalização de JSON, segurança de webhooks e lógica HITL sem risco operacional.',
    applications: [
      'n8n Self-Hosted (Docker + PostgreSQL)',
      'cURL / HTTPie (Simulação de Webhooks SIEM/IT)',
      'Python 3 Stdlib (3 Laboratórios Locais Offline)',
    ],
    environmentNotes:
      'Os passos 1–3 requerem Docker Engine + Docker Compose v2. Os 3 laboratórios práticos (`localExamples`) funcionam 100% offline apenas com Python 3.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'n8n + PostgreSQL (Docker Compose)',
        title: 'Subir n8n self-hosted com base de dados persistente e chave de encriptação',
        whatIsIt:
          'Ambiente local persistente de automação com encriptação AES-256 para credenciais e isolamento de variáveis de ambiente.',
        description:
          'Gera uma chave segura `N8N_ENCRYPTION_KEY`, cria o `docker-compose.yml` e arranca o n8n na porta 5678.',
        prerequisites: ['Docker e Docker Compose v2 instalados.'],
        code: {
          title: 'Setup n8n Self-Hosted Seguro (Bash + YAML)',
          language: 'bash',
          code: `mkdir -p n8n-lab && cd n8n-lab
export N8N_KEY=$(openssl rand -hex 32)
cat <<EOF > .env
N8N_ENCRYPTION_KEY=\${N8N_KEY}
POSTGRES_PASSWORD=lab_n8n_secret_2026
EOF

cat <<'EOF' > docker-compose.yml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: n8n
      POSTGRES_USER: n8n
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD}
    volumes: [pg_data:/var/lib/postgresql/data]
  n8n:
    image: docker.n8n.io/n8nio/n8n:latest
    ports: ["5678:5678"]
    environment:
      DB_TYPE: postgresdb
      DB_POSTGRESDB_HOST: postgres
      DB_POSTGRESDB_USER: n8n
      DB_POSTGRESDB_PASSWORD: \${POSTGRES_PASSWORD}
      N8N_ENCRYPTION_KEY: \${N8N_ENCRYPTION_KEY}
      N8N_BLOCK_ENV_ACCESS_IN_NODE: "true"
      EXECUTIONS_DATA_PRUNE: "true"
      EXECUTIONS_DATA_MAX_AGE: "168"
    depends_on: [postgres]
volumes:
  pg_data:
EOF
docker compose up -d`,
          explanation:
            'Inicia o servidor n8n com persistência PostgreSQL e limpeza automática de execuções com mais de 7 dias.',
        },
        howToRun: ['Execute os comandos no terminal e abra `http://localhost:5678` no browser.'],
        expectedOutput: `Container n8n-lab-postgres-1  Started
Container n8n-lab-n8n-1       Started`,
        verificationCriteria: [
          '`docker compose ps` mostra `postgres` e `n8n` em estado Running / Up.',
          'A interface web responde em `http://localhost:5678`.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Playbook Webhook HMAC + Error Handler',
        title: 'Configurar workflow receptor de alertas e tratamento global de erros',
        whatIsIt:
          'Estrutura padrão de produção com verificação de cabeçalho secreto, normalização JSON e workflow dedicado para capturar falhas.',
        description:
          'Na UI do n8n, crie um **Error Workflow** (`Error Trigger -> Slack/Log`) e no workflow principal adicione um nó **Webhook** (`POST /siem-soar`) com Header Auth + Code Node de normalização.',
        code: {
          title: 'Configuração de Cabeçalho & Regras de Roteamento n8n (YAML)',
          language: 'yaml',
          code: `workflow_name: "SOAR - Triagem Alerta SIEM"
trigger:
  type: Webhook
  method: POST
  path: siem-soar
  authentication: Header Auth (X-Webhook-Token)
error_workflow: "Global - Error Alerting & DLQ"
retry_policy:
  max_tries: 3
  wait_between_tries_ms: 2000`,
          explanation:
            'Assegura que pedidos não autenticados são rejeitados (HTTP 403) e erros de APIs externas fazem retry antes de acionar o Error Workflow.',
        },
        howToRun: [
          'Ative o workflow no toggle superior direito do n8n (`Active`) para expor o endpoint `/webhook/siem-soar`.',
        ],
        expectedOutput: `Workflow activated. Listening on POST http://localhost:5678/webhook/siem-soar`,
        verificationCriteria: [
          'Envios sem cabeçalho `X-Webhook-Token` devolvem erro de autenticação.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Simulação E2E Webhook SIEM -> n8n',
        title: 'Disparar alerta simulado e validar resposta normalizada',
        whatIsIt:
          'Teste ponta-a-ponta simulando um SIEM (Microsoft Sentinel/Wazuh) enviando um evento de login suspeito ao n8n.',
        description:
          'Envia payload JSON autenticado para o webhook e verifica na aba *Executions* do n8n o processamento passo-a-passo.',
        code: {
          title: 'Disparar Alerta Simulado para Webhook n8n (Bash)',
          language: 'bash',
          code: `curl -i -X POST "http://localhost:5678/webhook/siem-soar" \
  -H "Content-Type: application/json" \
  -H "X-Webhook-Token: seu-token-secreto-lab" \
  -d '{
    "alert_id": "INC-2026-901",
    "rule": "Entra ID Password Spray Followed by Success",
    "severity": "high",
    "source_ip": "185.220.101.9",
    "user": "sofia.almeida@empresa.pt"
  }'`,
          explanation:
            'Confirma receção, extração de observables e execução sem erros.',
        },
        howToRun: ['Execute o comando `curl` ajustando o token definido no nó Webhook.'],
        expectedOutput: `HTTP/1.1 200 OK
{"message":"Workflow was started"}`,
        verificationCriteria: [
          'Resposta HTTP 200 e execução registada com estado `Succeeded` no histórico do n8n.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'mod21-local-webhook-hmac',
        title: 'Segurança de Webhooks: Assinatura HMAC-SHA256, Anti-Replay & Idempotência',
        difficulty: 'Iniciante',
        estimatedTime: '15 min',
        whatIsIt:
          'Simula a porta de entrada segura de um workflow n8n/SOAR validando assinatura HMAC, janela temporal de 300s (anti-replay) e proteção contra eventos duplicados.',
        requirements: 'Python 3.10+ (apenas biblioteca padrão).',
        code: {
          title: 'webhook_security_gate.py',
          language: 'python',
          code: `import hashlib
import hmac

SECRET = "n8n-soar-hmac-key"
PROCESSED_EVENTS = set()

def sign(ts: int, payload: bytes) -> str:
    return hmac.new(SECRET.encode(), f"{ts}.".encode() + payload, hashlib.sha256).hexdigest()

def handle_webhook(event_id: str, ts: int, now: int, payload: bytes, sig: str) -> str:
    if abs(now - ts) > 300:
        return "REJECT_401: Timestamp expirado (possivel replay)"
    expected = sign(ts, payload)
    if not hmac.compare_digest(expected, sig):
        return "REJECT_403: Assinatura HMAC invalida"
    if event_id in PROCESSED_EVENTS:
        return "SKIP_200: Evento duplicado (idempotente)"
    PROCESSED_EVENTS.add(event_id)
    return f"ACCEPT_202: Playbook iniciado para {event_id}"

body = b'{"alert":"kerberoasting","ip":"10.10.1.50"}'
now = 1700000500
valid_sig = sign(1700000450, body)

print("1.", handle_webhook("evt-100", 1700000450, now, body, valid_sig))
print("2.", handle_webhook("evt-100", 1700000450, now, body, valid_sig))
print("3.", handle_webhook("evt-101", 1700000450, now, body, "assinatura-forjada"))
print("4.", handle_webhook("evt-102", 1699990000, now, body, sign(1699990000, body)))`,
          explanation:
            'Garante que apenas fontes autorizadas disparam automatismos e que reenvios de rede não executam ações duas vezes.',
        },
        howToRun: ['Guarde como `webhook_security_gate.py` e execute `python3 webhook_security_gate.py`.'],
        expectedOutput: `1. ACCEPT_202: Playbook iniciado para evt-100
2. SKIP_200: Evento duplicado (idempotente)
3. REJECT_403: Assinatura HMAC invalida
4. REJECT_401: Timestamp expirado (possivel replay)`,
      },
      {
        id: 'mod21-local-soar-triage',
        title: 'Motor Local de Playbook SOAR: Enriquecimento CTI, Proteção Tier 0 & Decisão HITL',
        difficulty: 'Intermédio',
        estimatedTime: '20 min',
        whatIsIt:
          'Executa a lógica de decisão de um playbook n8n SecOps: agrega scores AbuseIPDB + VirusTotal, protege ativos críticos/Break-Glass e decide entre Auto-Contenção ou Aprovação HITL.',
        requirements: 'Python 3.10+ (apenas biblioteca padrão).',
        code: {
          title: 'soar_playbook_engine.py',
          language: 'python',
          code: `ALLOWLIST_IPS = {"10.0.0.10", "194.65.10.2"}

ALERTS = [
    {"id": "AL-01", "ip": "185.220.101.9", "abuse": 96, "vt": 8, "asset_tier": "Tier2", "breakglass": False},
    {"id": "AL-02", "ip": "45.83.220.14", "abuse": 88, "vt": 6, "asset_tier": "Tier0", "breakglass": False},
    {"id": "AL-03", "ip": "194.65.10.2", "abuse": 99, "vt": 9, "asset_tier": "Tier2", "breakglass": False},
    {"id": "AL-04", "ip": "91.12.44.8", "abuse": 35, "vt": 0, "asset_tier": "Tier2", "breakglass": False},
]

for a in ALERTS:
    if a["ip"] in ALLOWLIST_IPS:
        decision = "IGNORE_ALLOWLIST (IP corporativo protegido)"
    elif a["breakglass"] or a["asset_tier"] == "Tier0":
        decision = "WAIT_HITL_TEAMS (Ativo critico Tier 0 - exige aprovacao humana)"
    elif a["abuse"] >= 90 and a["vt"] >= 5:
        decision = "AUTO_CONTAIN (Bloquear IP EDL + Revogar Sessoes + Ticket Jira)"
    else:
        decision = "ENRICH_AND_QUEUE (Anexar contexto CTI e enviar para triagem N1)"
    print(f"{a['id']} [{a['ip']} | {a['asset_tier']}]: {decision}")`,
          explanation:
            'Demonstra exatamente como proteger infraestruturas críticas contra bloqueios automáticos perigosos mantendo agilidade máxima em ameaças claras.',
        },
        howToRun: ['Guarde como `soar_playbook_engine.py` e execute `python3 soar_playbook_engine.py`.'],
        expectedOutput: `AL-01 [185.220.101.9 | Tier2]: AUTO_CONTAIN (Bloquear IP EDL + Revogar Sessoes + Ticket Jira)
AL-02 [45.83.220.14 | Tier0]: WAIT_HITL_TEAMS (Ativo critico Tier 0 - exige aprovacao humana)
AL-03 [194.65.10.2 | Tier2]: IGNORE_ALLOWLIST (IP corporativo protegido)
AL-04 [91.12.44.8 | Tier2]: ENRICH_AND_QUEUE (Anexar contexto CTI e enviar para triagem N1)`,
      },
      {
        id: 'mod21-local-workplace-triage',
        title: 'Automatismo de Trabalho: Router Inteligente de Pedidos IT & Segurança com SLA',
        difficulty: 'Iniciante',
        estimatedTime: '15 min',
        whatIsIt:
          'Simula um workflow corporativo de entrada única (email/Teams/formulário) que classifica pedidos, atribui grupos Entra ID corretos ou deteta sinais de fraude/segurança.',
        requirements: 'Python 3.10+ (apenas biblioteca padrão).',
        code: {
          title: 'workplace_router.py',
          language: 'python',
          code: `REQUESTS = [
    {"id": "REQ-1", "dept": "Finance", "text": "Fornecedor pede alteracao urgente de IBAN na fatura #402"},
    {"id": "REQ-2", "dept": "Engineering", "text": "Novo colaborador Joao precisa acesso GitHub e Jira"},
    {"id": "REQ-3", "dept": "Sales", "text": "Portatil lento a sincronizar OneDrive"},
]

for r in REQUESTS:
    txt = r["text"].lower()
    if "iban" in txt or "alteracao" in txt:
        route = ("SEC-FRAUD-CHECK", "P1-4h", "Pausar pagamento e exigir confirmacao telefonica anti-BEC")
    elif "novo colaborador" in txt or "onboarding" in txt:
        route = ("IT-IAM-JML", "P2-24h", f"Criar conta Entra + grupos {r['dept']} + ticket hardware")
    else:
        route = ("IT-HELPDESK", "P3-48h", "Criar ticket N1 com diagnostico basico Intune")
    print(f"{r['id']} -> fila={route[0]} sla={route[1]} | acao={route[2]}")`,
          explanation:
            'Exemplifica como um único workflow empresarial acelera IT Operations e trava fraudes financeiras (BEC) automaticamente.',
        },
        howToRun: ['Guarde como `workplace_router.py` e execute `python3 workplace_router.py`.'],
        expectedOutput: `REQ-1 -> fila=SEC-FRAUD-CHECK sla=P1-4h | acao=Pausar pagamento e exigir confirmacao telefonica anti-BEC
REQ-2 -> fila=IT-IAM-JML sla=P2-24h | acao=Criar conta Entra + grupos Engineering + ticket hardware
REQ-3 -> fila=IT-HELPDESK sla=P3-48h | acao=Criar ticket N1 com diagnostico basico Intune`,
      },
    ],
  },
};
