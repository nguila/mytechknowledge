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
      prerequisites: [
        'n8n + PostgreSQL a correr via Docker Compose (`http://localhost:5678`) — ver separador "Instalar, Configurar e Testar"',
        'Credencial `Header Auth` criada no n8n (`X-Webhook-Token`)',
        'Opcional: URL de Incoming Webhook de Slack, Microsoft Teams ou Discord (ou usar `https://httpbin.org/post` para testar o envio HTTP)',
      ],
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
req = _input.first().json.get("body", _input.first().json)
subject = str(req.get("subject", ""))
cat = "security" if "phishing" in subject.lower() else req.get("category", "hardware")
return [{"json": {**req, "category": cat, "sla": SLA_BY_CATEGORY.get(cat, "48h")}}]`,
        explanation:
          'Categoriza pedidos na entrada do n8n garantindo SLA consistente e encaminhamento sem erro humano.',
      },
      setupRunbook: [
        {
          stepNumber: '01',
          phase: 'Ambiente & Credenciais',
          title: 'Subir n8n, criar Error Workflow e registar credencial do Webhook',
          instructions: [
            'Na pasta `~/n8n-lab`, confirme que `docker compose ps` mostra `n8n-postgres` e `n8n-main` ativos em `http://localhost:5678`.',
            'Na UI do n8n aceda a **Credentials -> Add Credential -> Header Auth**, defina Name = `IT Portal Webhook Auth`, Header Name = `X-Webhook-Token` e Value = `token-it-2026`.',
            'Crie primeiro o workflow `Global - Error Alerting & DLQ` com nó **Error Trigger** ligado a um nó **Code** para capturar falhas globais.',
          ],
          expectedResult: 'Credencial encriptada guardada e Error Workflow pronto a associar.',
        },
        {
          stepNumber: '02',
          phase: 'Construção do Fluxo n8n',
          title: 'Montar os nós Webhook -> Code Node (Triagem) -> Switch -> HTTP Request',
          instructions: [
            'Crie um novo workflow chamado `IT Ops - Triagem & Onboarding JML`.',
            'Adicione nó 1 **Webhook**: Method = `POST`, Path = `it-requests`, Authentication = `Header Auth` (`IT Portal Webhook Auth`), Respond = `Using Respond to Webhook Node`.',
            'Adicione nó 2 **Code** (linguagem `Python` ou `JavaScript`), cole a lógica de classificação SLA (`security -> 4h`, `onboarding -> 24h`, `hardware -> 48h`) e devolva `priority_queue` e `entra_groups`.',
            'Adicione nó 3 **Switch** avaliando `{{ $json.category }}` para 3 saídas (`security`, `onboarding`, `hardware`).',
            'Ligue cada saída a um nó **HTTP Request** (POST para Jira/Slack/Teams ou `https://httpbin.org/post` em teste local) e finalize com nó **Respond to Webhook** devolvendo o ticket e SLA atribuído.',
          ],
          commandOrConfig: {
            title: 'node_code_triagem_jml.js — Código Alternativo JavaScript Pronto para o Nó Code',
            language: 'text',
            code: `const body = $input.first().json.body || $input.first().json;
const subject = String(body.subject || '').toLowerCase();
const category = subject.includes('phishing') || subject.includes('iban') ? 'security' : (body.category || 'hardware');
const slaMap = { security: { sla: '4h', queue: 'SEC-INCIDENTS' }, onboarding: { sla: '24h', queue: 'IT-IAM-JML' }, hardware: { sla: '48h', queue: 'IT-HELPDESK' } };
const meta = slaMap[category] || slaMap.hardware;
return [{ json: { request_id: body.request_id || 'REQ-AUTO', requester: body.requester, subject: body.subject, category, sla: meta.sla, queue: meta.queue } }];`,
            explanation: 'Executa nativamente no motor JS padrão do n8n sem exigir configurações extra de Python sandbox.',
          },
          expectedResult: 'Fluxo visual completo de 5 nós ligado e sem erros de expressão.',
        },
        {
          stepNumber: '03',
          phase: 'Definições & Ativação',
          title: 'Associar Error Workflow e ativar endpoint de produção',
          instructions: [
            'Abra **Settings (... -> Settings)** no workflow e defina **Error Workflow = Global - Error Alerting & DLQ** e **Timezone = Europe/Lisbon**.',
            'Clique **Save** e mude o switch superior direito para **Active**.',
          ],
          expectedResult: 'Endpoint `POST http://localhost:5678/webhook/it-requests` ativo.',
        },
        {
          stepNumber: '04',
          phase: 'Testes & GitOps',
          title: 'Testar as 3 categorias via cURL e exportar JSON para Git',
          instructions: [
            'Execute os 3 comandos `curl` abaixo (um `security`, um `onboarding`, um `hardware`) e confirme que cada um devolve o SLA exato.',
            'Abra a aba **Executions** no n8n para confirmar que o nó **Switch** encaminhou corretamente cada ramo.',
            'Exporte o workflow com `docker exec n8n-main n8n export:workflow --all --separate --output=/tmp/wf` para versionamento.',
          ],
          commandOrConfig: {
            title: 'test_it_triage.sh — Bateria de Testes das 3 Rotas',
            language: 'bash',
            code: `#!/usr/bin/env bash
for payload in \\
  '{"request_id":"REQ-1","requester":"ana@empresa.pt","subject":"Email suspeito de phishing na caixa financeira"}' \\
  '{"request_id":"REQ-2","requester":"rh@empresa.pt","category":"onboarding","subject":"Novo colaborador Engineering"}' \\
  '{"request_id":"REQ-3","requester":"pedro@empresa.pt","category":"hardware","subject":"Substituir carregador USB-C"}'; do
  curl -s -X POST "http://localhost:5678/webhook/it-requests" \\
    -H "Content-Type: application/json" \\
    -H "X-Webhook-Token: token-it-2026" \\
    -d "$payload"
  echo ""
done`,
            explanation: 'Valida ponta-a-ponta a classificação, cabeçalho secreto e devolução síncrona do JSON de SLA.',
          },
          expectedResult: 'REQ-1 recebe `sla: "4h"` (`SEC-INCIDENTS`), REQ-2 recebe `24h` (`IT-IAM-JML`) e REQ-3 recebe `48h`.',
        },
      ],
      finalValidationChecklist: [
        'Pedidos sem `X-Webhook-Token` devolvem HTTP 403.',
        'Os 3 tipos de pedidos seguem ramos diferentes no nó `Switch`.',
        'O ficheiro JSON do workflow foi exportado e guardado no Git.',
      ],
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
      prerequisites: [
        'Stack Docker Compose com **Redis** ativo (`docker-compose-queue-mode.yaml` ou serviço `redis:7-alpine` na mesma rede Docker)',
        'Chave API gratuita **VirusTotal** e **AbuseIPDB** (opcional: usar endpoint mock `https://httpbin.org/anything` em testes offline)',
        'Canal Slack/Teams com Incoming Webhook ou Webhook de teste local para receber os botões HITL',
      ],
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
      setupRunbook: [
        {
          stepNumber: '01',
          phase: 'Infraestrutura & Credenciais',
          title: 'Ligar Redis Cache e registar credenciais CTI no n8n',
          instructions: [
            'Suba a stack com Redis usando `docker compose -f docker-compose-queue-mode.yaml up -d`.',
            'Na UI do n8n em **Credentials**, crie: (1) **Redis** apontando para Host `redis`, Porta `6379`; (2) **Header Auth** `VirusTotal Key` com header `x-apikey`; (3) **Header Auth** `AbuseIPDB Key` com header `Key`.',
          ],
          expectedResult: 'Botão "Test connection" da credencial Redis fica verde (`Connection tested successfully`).',
        },
        {
          stepNumber: '02',
          phase: 'Sub-Workflow Parser & Cache',
          title: 'Configurar extração de IoCs, Defanging e consulta Cache Redis (TTL 12h)',
          instructions: [
            'Crie um workflow `SOAR - Phishing & IP Triage` com nó **Webhook** (`POST /soar-phish`) autenticado.',
            'Adicione nó **Code** para extrair IPs/URLs do corpo do alerta e gerar versões *defanged* (`hxxps://`, `[.]`) para nunca clicar acidentalmente.',
            'Adicione nó **Redis (Get)** usando chave `cti:{{ $json.ip }}`: se o IP existir em cache, salta diretamente as APIs externas poupando rate limit!',
          ],
          expectedResult: 'Segunda execução para o mesmo IP consome 0 chamadas VirusTotal/AbuseIPDB.',
        },
        {
          stepNumber: '03',
          phase: 'Enriquecimento Paralelo & Proteção Tier 0',
          title: 'Executar Fan-Out CTI + Merge + Trava de Segurança Allowlist/Tier 0',
          instructions: [
            'No ramo Cache Miss, divida o fluxo em 2 ramos paralelos: **HTTP Request (VirusTotal GET `/api/v3/ip_addresses/{{$json.ip}}`)** e **HTTP Request (AbuseIPDB GET `/api/v2/check`)**.',
            'Junte os dois resultados num nó **Merge (Combine -> Merge By Position)** e grave o score combinado no **Redis (Set, TTL = 43200s)**.',
            'Adicione um nó **IF** verificando `is_internal == false` e `asset_tier != "Tier0"` antes de permitir qualquer sugestão de bloqueio.',
          ],
          expectedResult: 'Dossiê consolidado com scores VT + AbuseIPDB pronto em < 4 segundos.',
        },
        {
          stepNumber: '04',
          phase: 'Pausa Humana HITL (Wait Node)',
          title: 'Configurar aprovação em 1 clique via Resume Webhook',
          instructions: [
            'Adicione nó **HTTP Request** enviando cartão para Slack/Teams contendo o IP defanged, scores CTI e dois links gerados dinamicamente com `{{ $execution.resumeUrl }}?decision=approve` e `?decision=ignore`.',
            'Imediatamente a seguir, insira o nó **Wait** configurado com **Resume = On Webhook Call** e Timeout = `2 hours`.',
            'Após o nó **Wait**, coloque um nó **IF (`$json.query.decision == "approve"`)**: o ramo True executa a API de bloqueio / revogação; o ramo False apenas fecha o ticket como falso positivo.',
          ],
          commandOrConfig: {
            title: 'test_hitl_phishing.sh — Simular Alerta & Aprovação Humana',
            language: 'bash',
            code: `# 1. Disparar incidente simulado (o workflow vai pausar no no Wait e imprimir/enviar o resumeUrl):
curl -s -X POST "http://localhost:5678/webhook/soar-phish" \\
  -H "Content-Type: application/json" \\
  -H "X-Webhook-Token: token-it-2026" \\
  -d '{"alert_id":"PHISH-77","source_ip":"185.220.101.9","asset_tier":"Tier2","body":"Verifique em https://login-verify.example.com/auth"}'

# 2. Na UI do n8n -> Executions -> abra a execucao "Waiting", copie o resumeUrl e clique ou execute:
# curl -s "http://localhost:5678/webhook-waiting/<EXEC_ID>?decision=approve"`,
            explanation: 'Demonstra o ciclo completo de pausa segura (HITL) e retoma instantânea após decisão do analista.',
          },
          expectedResult: 'Execução entra em estado `Waiting`, recebe o clique `?decision=approve` e conclui o bloqueio auditado.',
        },
      ],
      finalValidationChecklist: [
        'URLs e domínios nos tickets aparecem sempre *defanged* (`hxxps`, `[.]`).',
        'Consultas repetidas ao mesmo IP em < 12h usam cache Redis sem gastar quota CTI.',
        'Ativos `Tier0` nunca executam auto-bloqueio; pausa `Wait` funciona em 1 clique.',
      ],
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
      prerequisites: [
        'Infraestrutura **Queue Mode** (`docker-compose-queue-mode.yaml`) com PostgreSQL, Redis, `n8n-main`, 2+ `n8n-worker` e Prometheus',
        'Repositório Git privado para guardar os workflows JSON exportados (`backups/workflows/`)',
        'Cópia offline da `N8N_ENCRYPTION_KEY` em cofre de segredos',
      ],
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
      setupRunbook: [
        {
          stepNumber: '01',
          phase: 'Cluster Queue Mode & Observabilidade',
          title: 'Provisionar Main + Workers + Redis + Prometheus e validar métricas',
          instructions: [
            'Suba a topologia Queue Mode: `docker compose -f docker-compose-queue-mode.yaml up -d --scale n8n-worker=2`.',
            'Adicione ao `prometheus.yml` um job apontando para `n8n-main:5678` (`/metrics`) e crie alerta para `n8n_scaling_mode_queue_jobs_waiting > 50`.',
            'Confirme `N8N_BLOCK_ENV_ACCESS_IN_NODE=true` ativo em todos os contentores (`main` e `worker`).',
          ],
          expectedResult: 'Fila distribuída ativa em Redis e métricas em tempo real visíveis no Prometheus/Grafana.',
        },
        {
          stepNumber: '02',
          phase: 'Sub-Workflow de Contenção Segura',
          title: 'Criar Sub-Workflow reutilizável protegido por Do-Not-Block List e Break-Glass',
          instructions: [
            'Crie um workflow `SUB - Containment Engine` começando pelo nó **Execute Workflow Trigger** recebendo `{ action, target_user, target_ip, incident_id }`.',
            'Primeiro passo obrigatório: **Code Node Guard** verificando contra uma lista imutável de contas Break-Glass (`breakglass@empresa.pt`), Domain Controllers e IPs de saída corporativos — rejeitando imediatamente se houver match!',
            'Ramos autorizados executam `POST /users/{id}/revokeSignInSessions` (Graph) ou atualizam a External Dynamic List da firewall e devolvem estado auditado ao workflow pai.',
          ],
          expectedResult: 'Qualquer tentativa de conter conta Break-Glass ou IP interno aborta com log `BLOCKED_BY_SAFETY_GUARD`.',
        },
        {
          stepNumber: '03',
          phase: 'Automação Preventiva CISA KEV + ISO 27001',
          title: 'Configurar cron diário de CVEs KEV + recolha mensal de provas com hash SHA-256',
          instructions: [
            'Crie workflow `GOV - CISA KEV & ISO 27001` com **Schedule Trigger** diário às `07:30`.',
            'Ligue **HTTP Request** a `https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json`, cruze os `cveID` via **Code Node** com o inventário JSON local e abra 1 ticket consolidado por equipa para exposição externa (SLA 48h).',
            'Num segundo **Schedule Trigger** mensal (dia 1), extraia relatórios MFA/patching e calcule hash `sha256` em Node `Crypto` gravando evidência imutável.',
          ],
          expectedResult: 'Novas falhas KEV afetando ativos internos geram tarefa atribuída ao dono em < 15 minutos.',
        },
        {
          stepNumber: '04',
          phase: 'GitOps Backup & Teste de Disaster Recovery',
          title: 'Automatizar exportação Git e validar restauro completo num contentor limpo',
          instructions: [
            'Agende `gitops_n8n_sync.sh` via cron ou GitHub Actions runner para exportar todos os workflows para `./gitops/workflows/` e fazer commit automático.',
            'Teste o Disaster Recovery subindo uma instância temporária limpa com a mesma `N8N_ENCRYPTION_KEY` e importando com `n8n import:workflow --separate --input=...`.',
          ],
          expectedResult: 'Todos os 4 workflows restauram com ligações e credenciais funcionais em < 5 minutos.',
        },
      ],
      finalValidationChecklist: [
        'Múltiplos `n8n-worker` consomem jobs simultaneamente da fila Redis.',
        'Sub-Workflow de contenção bloqueia execução sobre contas Break-Glass / Tier 0.',
        'Cron CISA KEV cruza inventário sem criar tickets duplicados e evidências ISO possuem checksum SHA-256.',
        'Backup GitOps + `N8N_ENCRYPTION_KEY` testados em restauro real.',
      ],
      bonusChallenge:
        'Adicionar Dead-Letter Queue em PostgreSQL com botão de reprocessamento manual seguro (*Replay Execution*) para eventos falhados.',
    },
  ],
};
