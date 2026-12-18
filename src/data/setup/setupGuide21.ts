import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuide21: Record<string, ModuleSetupGuide> = {
  'automacao-n8n-soar-workflows': {
    title: 'Guia Completo de Instalação, Configuração & Operação: n8n Self-Hosted (Standard & Queue Mode) + SOAR',
    summary:
      'Manual passo a passo do zero até produção: preparar o servidor e chave criptográfica, instalar n8n em Docker Compose Standard ou Queue Mode (Main + Redis + Workers), configurar a UI, Credenciais e Error Workflow Global, construir/importar playbooks, validar segurança HTTP 403/200 e automatizar backups GitOps.',
    overviewExplanation:
      'Este guia foi desenhado para servir de referência completa de ponta a ponta. Primeiro instala o n8n com persistência segura em PostgreSQL; depois configura a interface web, cofres de credenciais e tratamento global de erros; e finalmente testa segurança de webhooks, inspeção de execuções e exportação GitOps — complementado por 3 laboratórios locais em Python puro offline.',
    applications: [
      'n8n Self-Hosted (Standard & Queue Mode)',
      'PostgreSQL 16 + Redis (BullMQ)',
      'n8n CLI (Export/Import GitOps)',
      'cURL / Python 3 Stdlib',
    ],
    environmentNotes:
      'As etapas 1–6 requerem Docker Engine 24+ e Docker Compose v2 (`docker compose version`) com porta 5678 livre (mínimo 2 GB RAM para Standard, 4 GB RAM para Queue Mode). Os 3 exemplos locais no fundo correm 100% offline apenas com Python 3.',
    steps: [
      {
        phase: 'Instalar',
        appName: 'n8n + PostgreSQL 16 (Modo Standard)',
        title: '01. Preparar Host, Gerar N8N_ENCRYPTION_KEY e Subir n8n Persistente',
        whatIsIt:
          'Instalação base recomendada para equipas iniciais ou laboratório local completo: separa a base de dados (PostgreSQL) do motor n8n e encripta todas as credenciais guardadas na UI com uma chave AES-256 gerada explicitamente.',
        description:
          'Cria a pasta isolada, gera a chave `N8N_ENCRYPTION_KEY` (obrigatória guardar em cofre externo!), configura `.env` com retenção de execuções e sobe os contentores.',
        prerequisites: [
          'Docker Engine e Docker Compose v2 instalados (`docker compose version`)',
          'OpenSSL disponível para gerar chave aleatória (`openssl rand -hex 32`)',
          'Porta `5678` disponível no host local',
        ],
        code: {
          title: 'install-n8n-standard.sh — Instalação Completa do Zero (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

mkdir -p ~/n8n-lab/backups && cd ~/n8n-lab

# 1. Gerar chave AES-256 de 64 chars hex (GUARDAR EM COFRE! Sem ela nao recupera credenciais)
N8N_KEY=$(openssl rand -hex 32)
cat <<EOF > .env
N8N_ENCRYPTION_KEY=\${N8N_KEY}
POSTGRES_PASSWORD=LabN8nPostgres_2026!
GENERIC_TIMEZONE=Europe/Lisbon
EOF
chmod 600 .env

# 2. Criar docker-compose.yaml (ou descarregar o ficheiro pronto acima)
cat <<'EOF' > docker-compose.yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: n8n-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: n8n
      POSTGRES_USER: n8n
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD}
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U n8n -d n8n"]
      interval: 5s
      timeout: 5s
      retries: 10
    volumes:
      - pg_data:/var/lib/postgresql/data

  n8n:
    image: docker.n8n.io/n8nio/n8n:latest
    container_name: n8n-main
    restart: unless-stopped
    ports: ["5678:5678"]
    environment:
      DB_TYPE: postgresdb
      DB_POSTGRESDB_HOST: postgres
      DB_POSTGRESDB_PORT: 5432
      DB_POSTGRESDB_DATABASE: n8n
      DB_POSTGRESDB_USER: n8n
      DB_POSTGRESDB_PASSWORD: \${POSTGRES_PASSWORD}
      N8N_ENCRYPTION_KEY: \${N8N_ENCRYPTION_KEY}
      GENERIC_TIMEZONE: \${GENERIC_TIMEZONE}
      N8N_BLOCK_ENV_ACCESS_IN_NODE: "true"
      EXECUTIONS_DATA_PRUNE: "true"
      EXECUTIONS_DATA_MAX_AGE: "168"
    depends_on:
      postgres:
        condition: service_healthy
    volumes:
      - n8n_data:/home/node/.n8n
volumes:
  pg_data:
  n8n_data:
EOF

docker compose up -d
docker compose ps`,
          explanation:
            'Usa healthcheck no PostgreSQL para garantir que o n8n só arranca quando a base de dados está pronta, ativa limpeza automática de logs após 168h (7 dias) e bloqueia leitura de env vars dentro de nós.',
        },
        commandDetails: [
          {
            command: 'openssl rand -hex 32 > .encryption.key && chmod 600 .env',
            executionMode: 'Terminal local Linux/macOS/WSL2 antes de arrancar o Docker',
            purpose: 'Gera uma chave criptográfica forte de 256 bits para `N8N_ENCRYPTION_KEY` e restringe leitura do `.env` apenas ao utilizador dono.',
            expectedResult: 'Chave única gravada no `.env`; sem esta chave, um restauro em outro servidor não consegue desencriptar tokens API.',
          },
          {
            command: 'docker compose up -d',
            executionMode: 'Dentro da pasta `~/n8n-lab` com Docker Compose v2',
            purpose: 'Descarrega as imagens `postgres:16-alpine` e `n8nio/n8n`, cria a rede interna, aguarda o healthcheck do Postgres e inicia o n8n na porta 5678.',
            expectedResult: 'Ambos os contentores (`n8n-postgres` e `n8n-main`) entram em estado `Up` / `healthy`.',
          },
          {
            command: 'docker compose logs -f n8n --tail 30',
            executionMode: 'Terminal local para acompanhar a inicialização e migrações SQL do n8n',
            purpose: 'Confirma que todas as tabelas foram criadas no PostgreSQL e que o servidor HTTP está pronto.',
            expectedResult: 'Imprime `Editor is now accessible via: http://localhost:5678`.',
          },
        ],
        howToRun: [
          'Verifique que o Docker está ativo executando `docker compose version`.',
          'Descarregue `docker-compose.yaml` e `.env.example` do kit acima (ou execute `install-n8n-standard.sh`).',
          'Guarde uma cópia da `N8N_ENCRYPTION_KEY` gerada no `.env` num gestor de passwords (Bitwarden/Vault).',
          'Corra `docker compose up -d` e acompanhe com `docker compose logs -f n8n` até surgir o URL `http://localhost:5678`.',
        ],
        expectedOutput: `[+] Running 2/2
 ✔ Container n8n-postgres  Healthy
 ✔ Container n8n-main      Started
NAME           STATUS
n8n-postgres   Up 12 seconds (healthy)
n8n-main       Up 6 seconds
Editor is now accessible via: http://localhost:5678`,
        verificationCriteria: [
          '`docker compose ps` mostra `n8n-postgres (healthy)` e `n8n-main (Up)`.',
          'A página inicial de configuração do n8n abre em `http://localhost:5678`.',
        ],
      },
      {
        phase: 'Instalar',
        appName: 'n8n Queue Mode (Main + Redis + Workers) / Produção',
        title: '02. Instalação Avançada Escalável: Queue Mode com Redis, Workers & Métricas',
        whatIsIt:
          'Arquitetura obrigatória quando o n8n processa dezenas de webhooks SIEM em simultâneo ou automatismos empresariais críticos: o processo Main só recebe triggers/UI e envia jobs para uma fila Redis consumida em paralelo por Workers.',
        description:
          'Adiciona Redis 7 Alpine e contentores `n8n-worker` ao mesmo PostgreSQL, expondo métricas `/metrics` para Prometheus.',
        prerequisites: [
          'Etapa 01 validada ou uso direto do ficheiro `docker-compose-queue-mode.yaml` descarregável acima',
          'Mesma `N8N_ENCRYPTION_KEY` partilhada entre `n8n-main` e todos os `n8n-worker`',
        ],
        code: {
          title: 'docker-compose-queue-mode.yaml — Alta Disponibilidade (Resumo)',
          language: 'yaml',
          code: `services:
  redis:
    image: redis:7-alpine
    container_name: n8n-redis
    command: ["redis-server", "--appendonly", "yes"]
  n8n-main:
    image: docker.n8n.io/n8nio/n8n:latest
    environment:
      EXECUTIONS_MODE: queue
      QUEUE_BULL_REDIS_HOST: redis
      N8N_METRICS: "true"
      N8N_ENCRYPTION_KEY: \${N8N_ENCRYPTION_KEY}
  n8n-worker:
    image: docker.n8n.io/n8nio/n8n:latest
    command: worker --concurrency=10
    environment:
      EXECUTIONS_MODE: queue
      QUEUE_BULL_REDIS_HOST: redis
      N8N_ENCRYPTION_KEY: \${N8N_ENCRYPTION_KEY}`,
          explanation:
            'Pode escalar horizontalmente executando `docker compose -f docker-compose-queue-mode.yaml up -d --scale n8n-worker=3` sem parar a UI.',
        },
        commandDetails: [
          {
            command: 'docker compose -f docker-compose-queue-mode.yaml up -d --scale n8n-worker=2',
            executionMode: 'Terminal local usando o ficheiro `docker-compose-queue-mode.yaml` do kit de downloads',
            purpose: 'Sobe Postgres + Redis (com persistência AOF) + n8n Main + 2 Workers paralelos (20 execuções simultâneas).',
            expectedResult: '2 réplicas `n8n-worker` ligam-se ao Redis (`Queue mode ready`) e ficam à escuta de jobs.',
          },
          {
            command: 'curl -s http://localhost:5678/metrics | grep n8n_scaling',
            executionMode: 'Terminal local verificando o endpoint de observabilidade Prometheus',
            purpose: 'Confirma que `N8N_METRICS=true` está ativo e expõe contadores de fila BullMQ.',
            expectedResult: 'Devolve métricas `n8n_scaling_mode_queue_jobs_waiting`, `active` e `completed`.',
          },
        ],
        howToRun: [
          'Caso esteja a migrar do modo Standard, pare primeiro com `docker compose down` (mantendo o volume `pg_data` intacto!).',
          'Descarregue `docker-compose-queue-mode.yaml` do painel acima para a mesma pasta que contém o seu `.env`.',
          'Arranque com `docker compose -f docker-compose-queue-mode.yaml up -d --scale n8n-worker=2`.',
          'Confirme nos logs dos workers (`docker compose -f docker-compose-queue-mode.yaml logs n8n-worker`) que ambos se conectaram ao Redis sem erro de chave.',
        ],
        expectedOutput: `n8n-redis-1     | Ready to accept connections tcp
n8n-worker-1    | n8n ready on worker mode (concurrency: 10)
n8n-worker-2    | n8n ready on worker mode (concurrency: 10)`,
        verificationCriteria: [
          'O endpoint `http://localhost:5678/metrics` responde HTTP 200 com métricas de fila.',
          'Ambos os workers aparecem ligados ao Redis sem erros de `N8N_ENCRYPTION_KEY mismatch`.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'n8n UI (Owner + Credentials + Global Error Workflow)',
        title: '03. Configuração Inicial na UI: Conta Admin, Cofre de Credenciais & Error Workflow',
        whatIsIt:
          'Antes de construir qualquer automatismo real, configura-se a conta proprietária, cria-se a credencial segura para Webhooks (`Header Auth`) e cria-se o **Global Error Workflow** para garantir que nenhum erro passa despercebido.',
        description:
          'Passo a passo clicável dentro da interface `http://localhost:5678` para deixar o n8n blindado para receber integrações de trabalho e SecOps.',
        prerequisites: ['Contentor `n8n-main` a correr em `http://localhost:5678`'],
        code: {
          title: 'checklist_config_ui_n8n.yaml — Parâmetros Exatos na Interface Web',
          language: 'yaml',
          code: `1_owner_setup:
  url: http://localhost:5678
  acao: Preencher Email, Nome e Password forte do Administrador Owner

2_credential_webhook_auth:
  menu: "Credentials -> Add Credential -> Header Auth"
  nome_credencial: "SOAR Webhook Secret"
  header_name: "X-Webhook-Token"
  header_value: "token-secreto-lab-alterar-2026"

3_global_error_workflow:
  menu: "Workflows -> Create Workflow"
  nome: "Global - Error Alerting & DLQ"
  no_1: "Error Trigger"
  no_2: "Code Node (JavaScript) -> Formatar alerta de erro:"
  codigo_no_2: |
    const err = $input.first().json;
    return [{ json: {
      failed_workflow: err.workflow?.name,
      execution_id: err.execution?.id,
      failed_node: err.execution?.lastNodeExecuted,
      error_message: err.execution?.error?.message
    }}];
  no_3: "Slack / Teams / Discord ou HTTP Request para registar falha"`,
          explanation:
            'Ter um único `Error Workflow` reutilizável evita configurar blocos `try/catch` em cada nó individual de todos os projetos.',
        },
        commandDetails: [
          {
            command: 'Abrir http://localhost:5678 -> Set up owner account',
            executionMode: 'Browser local no primeiro acesso ao n8n',
            purpose: 'Cria o utilizador administrador inicial guardado na tabela `user` do PostgreSQL.',
            expectedResult: 'Acesso ao painel principal (Overview / Workflows / Credentials / Executions).',
          },
          {
            command: 'Credentials -> Create Credential -> Header Auth (Name: X-Webhook-Token)',
            executionMode: 'Menu lateral esquerdo *Credentials* na UI do n8n',
            purpose: 'Guarda o token de autenticação dos webhooks encriptado em base de dados via `N8N_ENCRYPTION_KEY`, nunca em texto limpo dentro do JSON do workflow.',
            expectedResult: 'Credencial `"SOAR Webhook Secret"` disponível para selecionar em qualquer nó Webhook.',
          },
          {
            command: 'New Workflow -> Error Trigger -> Code -> Save (Sem precisar de ativar toggle Active)',
            executionMode: 'Editor visual do n8n',
            purpose: 'Cria o workflow global que o motor n8n invoca automaticamente sempre que qualquer outro workflow falhar.',
            expectedResult: 'Workflow `"Global - Error Alerting & DLQ"` gravado e pronto a ser associado nas definições dos workflows críticos.',
          },
        ],
        howToRun: [
          'Aceda a `http://localhost:5678` e crie a conta **Owner** (email, nome e password segura).',
          'No menu esquerdo clique em **Credentials -> Add Credential**, pesquise por **Header Auth**, dê o nome `SOAR Webhook Secret`, preencha Name = `X-Webhook-Token` e Value = `seu-token-secreto-lab` e clique **Save**.',
          'Clique **Create Workflow**, adicione o nó inicial **Error Trigger**, ligue-lhe um nó **Code** para extrair `workflow.name`, `lastNodeExecuted` e `error.message`, e grave como `Global - Error Alerting & DLQ`.',
          '(Opcional) Ligue o nó Code a um nó **Slack**, **Microsoft Teams** ou **HTTP Request** para enviar avisos quando um fluxo falhar.',
        ],
        expectedOutput: `Owner account created | Credential "SOAR Webhook Secret" encrypted & saved
Workflow "Global - Error Alerting & DLQ" saved successfully`,
        verificationCriteria: [
          'A credencial `SOAR Webhook Secret` aparece listada em *Credentials*.',
          'O workflow `Global - Error Alerting & DLQ` tem o nó `Error Trigger` na raiz e está guardado.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'Playbook Webhook + Code Node + Settings',
        title: '04. Construir ou Importar o Workflow Principal e Ligar ao Error Handler',
        whatIsIt:
          'Configuração completa do primeiro automatismo operacional passo a passo: recebe alertas/pedidos via Webhook autenticado, normaliza e classifica o JSON em Python/JS, ramifica por severidade e associa o Error Workflow global.',
        description:
          'Pode construir os 4 nós manualmente na UI ou importar diretamente o ficheiro `playbook-siem-triage.json` descarregável acima.',
        code: {
          title: 'wire_workflow_settings.yaml — Ligação dos Nós e Definições Obrigatórias',
          language: 'yaml',
          code: `workflow_name: "SOC Webhook Triage Starter"
nós_em_sequencia:
  1_Webhook:
    HTTP Method: POST
    Path: "soc-alert"
    Authentication: "Header Auth" -> selecionar "SOAR Webhook Secret"
    Respond: "Using 'Respond to Webhook' Node"
  2_Code_Node_Normalizer:
    Language: JavaScript (ou Python)
    Logica: Extrai alert_id, severity, src_ip e adiciona timestamp UTC + flag high_priority
  3_IF_Node:
    Condicao: "{{ $json.severity }} equals critical OR high"
  4_Respond_to_Webhook:
    Respond With: JSON
    Body: '{ "status": "accepted", "priority": "{{ $json.priority_lane }}" }'

definicoes_do_workflow_canto_superior_direito:
  Menu: "Settings (ícone ...) -> Settings"
  Error Workflow: Selecionar "Global - Error Alerting & DLQ"
  Timezone: "Europe/Lisbon"
  Save Executed Data on Error: "All"
  Timeout: "300 seconds"`,
          explanation:
            'Configurar `Respond: Using Respond to Webhook Node` permite devolver imediatamente HTTP 202/200 com metadados úteis para quem chamou a API.',
        },
        commandDetails: [
          {
            command: 'Workflow Menu (...) -> Import from File -> playbook-siem-triage.json',
            executionMode: 'Dentro de um novo workflow na UI do n8n (alternativa rápida à criação manual nó a nó)',
            purpose: 'Carrega instantaneamente a estrutura pronta dos nós `Webhook -> Code Normalizer -> IF -> Respond to Webhook`.',
            expectedResult: 'Diagrama visual de 4 nós aparece ligado no canvas pronto a selecionar a credencial `Header Auth`.',
          },
          {
            command: 'Workflow Settings -> Error Workflow -> "Global - Error Alerting & DLQ"',
            executionMode: 'Ícone `...` -> `Settings` no canto superior direito do editor do workflow',
            purpose: 'Garante que qualquer falha de API externa ou exceção no Code Node aciona o alerta automático.',
            expectedResult: 'Definição guardada no workflow.',
          },
          {
            command: 'Ativar toggle "Inactive -> Active" no topo direito',
            executionMode: 'Editor do workflow n8n (necessário para o endpoint `/webhook/soc-alert` ficar permanente)',
            purpose: 'Passa o webhook do modo temporário de debug (`/webhook-test/`) para o URL de produção permanente (`/webhook/`).',
            expectedResult: 'Badge verde `Active` exibido e endpoint `POST http://localhost:5678/webhook/soc-alert` à escuta 24/7.',
          },
        ],
        howToRun: [
          'Descarregue `playbook-siem-triage.json` acima e importe via **(...) -> Import from File** (ou crie os 4 nós manualmente seguindo o YAML).',
          'Abra o nó **Webhook**, confirme `Authentication = Header Auth` e selecione a credencial `SOAR Webhook Secret` criada no passo anterior.',
          'Abra **Settings** no workflow e selecione `Global - Error Alerting & DLQ` no campo **Error Workflow**.',
          'Clique **Save** e ative o switch superior direito para **Active**.',
        ],
        expectedOutput: `Workflow "SOC Webhook Triage Starter" is now ACTIVE
Production URL: http://localhost:5678/webhook/soc-alert
Test URL:       http://localhost:5678/webhook-test/soc-alert`,
        verificationCriteria: [
          'O switch superior direito do workflow está verde (`Active`).',
          'Nas definições do workflow, o `Error Workflow` aponta para `Global - Error Alerting & DLQ`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Validação de Segurança (403 vs 200) & Inspeção',
        title: '05. Testar Ponta-a-Ponta: Rejeição Não Autenticada (403) + Execução Válida (200)',
        whatIsIt:
          'Um automatismo só está pronto quando testamos tanto o caminho feliz como a rejeição de ataques sem autenticação e verificamos os dados transformados na aba *Executions*.',
        description:
          'Executa primeiro um `curl` sem token (deve falhar com HTTP 403!), depois envia um alerta real com `X-Webhook-Token` e confirma resposta JSON normalizada.',
        code: {
          title: 'test-webhook-e2e.sh — Teste de Segurança & Payload Válido (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail

echo "1) Teste negativo (SEM token - deve devolver HTTP 403 Forbidden):"
curl -s -o /dev/null -w "HTTP_STATUS=%{http_code}\\n" \\
  -X POST "http://localhost:5678/webhook/soc-alert" \\
  -H "Content-Type: application/json" \\
  -d '{"alert_id":"FAKE-01","severity":"critical"}'

echo "2) Teste positivo (COM X-Webhook-Token valido - deve devolver HTTP 200):"
curl -i -X POST "http://localhost:5678/webhook/soc-alert" \\
  -H "Content-Type: application/json" \\
  -H "X-Webhook-Token: seu-token-secreto-lab" \\
  -d '{"alert_id":"INC-2026-901","rule":"Password Spray Entra ID","severity":"high","source_ip":"185.220.101.9","user":"sofia.almeida@empresa.pt"}'`,
          explanation:
            'Valida em 5 segundos que pedidos anónimos são barrados antes de executar qualquer código e que alertas legítimos retornam o JSON processado.',
        },
        commandDetails: [
          {
            command: 'curl -s -o /dev/null -w "HTTP_STATUS=%{http_code}\\n" -X POST http://localhost:5678/webhook/soc-alert ...',
            executionMode: 'Terminal local sem passar cabeçalho `X-Webhook-Token`',
            purpose: 'Comprova que a porta de entrada Webhook não está aberta ao público/rede interna sem autenticação.',
            expectedResult: 'Imprime `HTTP_STATUS=403` (ou `401`), nunca `200`.',
          },
          {
            command: 'curl -i -X POST http://localhost:5678/webhook/soc-alert -H "X-Webhook-Token: seu-token-secreto-lab" -d \'...\'',
            executionMode: 'Terminal local enviando o cabeçalho configurado na credencial `SOAR Webhook Secret`',
            purpose: 'Dispara o workflow ativo em produção (`/webhook/`) e exibe cabeçalhos + corpo JSON devolvido pelo nó `Respond to Webhook`.',
            expectedResult: 'Devolve `HTTP/1.1 200 OK` com JSON contendo `status: "accepted"` e fila atribuída (`P1-SOC`).',
          },
        ],
        howToRun: [
          'Execute o bloco 1 (`curl` sem header) e confirme que recebeu `HTTP_STATUS=403`.',
          'Execute o bloco 2 substituindo `seu-token-secreto-lab` pelo valor exato guardado na credencial `Header Auth`.',
          'Na UI do n8n, abra o separador **Executions** no workflow e clique na execução verde mais recente para inspecionar o JSON de entrada e saída de cada nó.',
        ],
        expectedOutput: `1) Teste negativo (SEM token - deve devolver HTTP 403 Forbidden):
HTTP_STATUS=403

2) Teste positivo (COM X-Webhook-Token valido - deve devolver HTTP 200):
HTTP/1.1 200 OK
{"status":"accepted","alert_id":"INC-2026-901","priority_lane":"P1-SOC"}`,
        verificationCriteria: [
          'Pedido sem token devolve `403`; pedido com token válido devolve `200`.',
          'O histórico *Executions* na UI mostra todos os nós verdes sem avisos.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'n8n CLI GitOps Backup & Restore',
        title: '06. Exportar Workflows para Git, Validar Hardening & Testar Restauro CLI',
        whatIsIt:
          'Fecha o ciclo profissional de operação: garante que todos os workflows desenhados na interface visual ficam versionados em Git como ficheiros JSON reproduzíveis e auditáveis.',
        description:
          'Usa a CLI nativa dentro do contentor `n8n-main` para exportar todos os fluxos em ficheiros separados e verifica `N8N_BLOCK_ENV_ACCESS_IN_NODE`.',
        code: {
          title: 'backup-gitops-n8n.sh — Exportação GitOps e Verificação de Restauro (Bash)',
          language: 'bash',
          code: `#!/usr/bin/env bash
set -euo pipefail
mkdir -p ./backups/workflows

# Exportar todos os workflows em ficheiros individuais (sem segredos em claro!)
docker exec n8n-main rm -rf /tmp/wf_export && docker exec n8n-main mkdir -p /tmp/wf_export
docker exec n8n-main n8n export:workflow --all --separate --output=/tmp/wf_export
docker cp n8n-main:/tmp/wf_export/. ./backups/workflows/

ls -la ./backups/workflows/
# Nota: para restaurar num servidor limpo (usando a mesma N8N_ENCRYPTION_KEY):
# docker exec n8n-main n8n import:workflow --separate --input=/tmp/wf_export`,
          explanation:
            'Permite fazer code review (diff) de alterações a playbooks no GitHub/GitLab e restaurar tudo num contentor novo em menos de 1 minuto.',
        },
        commandDetails: [
          {
            command: 'docker exec n8n-main n8n export:workflow --all --separate --output=/tmp/wf_export',
            executionMode: 'Execução da CLI oficial do n8n dentro do contentor `n8n-main`',
            purpose: 'Serializa cada workflow para um ficheiro `.json` separado pelo respetivo ID (sem exportar segredos desencriptados).',
            expectedResult: 'Imprime lista de workflows exportados com sucesso.',
          },
          {
            command: 'docker cp n8n-main:/tmp/wf_export/. ./backups/workflows/',
            executionMode: 'Terminal local copiando artefactos do contentor para o repositório Git do host',
            purpose: 'Traz os JSONs gerados para a pasta versionável do projeto.',
            expectedResult: 'Cada workflow (`Global - Error Alerting & DLQ`, `SOC Webhook Triage Starter`) surge como ficheiro `.json` em `./backups/workflows/`.',
          },
        ],
        howToRun: [
          'Execute `verify-and-backup-n8n.sh` (ou os comandos acima) dentro da pasta `~/n8n-lab`.',
          'Confirme que a pasta `./backups/workflows/` recebeu 1 ficheiro `.json` por cada workflow criado na UI.',
          'Adicione `./backups/workflows/` ao seu repositório Git (nunca faça `git add .env`!).',
        ],
        expectedOutput: `Successfully exported 2 workflows.
total 16
-rw-r--r-- 1 user user 1420 Dec 18 10:15 global_error_alerting.json
-rw-r--r-- 1 user user 2680 Dec 18 10:15 soc_webhook_triage.json`,
        verificationCriteria: [
          'Todos os workflows criados aparecem exportados em `./backups/workflows/*.json`.',
          'O ficheiro `.env` está listado no `.gitignore` e a `N8N_ENCRYPTION_KEY` tem cópia de segurança segura.',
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
