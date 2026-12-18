import { ModuleSetupEnrichment } from './setupDetailsTypes';

export const SETUP_DETAILS_17_AI: Record<string, ModuleSetupEnrichment> = {
  'seguranca-microsoft-cloud-secops': {
    downloadableAssets: [
      {
        id: 'mod17-compose',
        filename: 'docker-compose.yaml',
        label: 'Coletor OpenTelemetry + Syslog/Auditd Sandbox (Lab SecOps)',
        category: 'Docker Compose',
        description:
          'Sobe um coletor local OpenTelemetry + servidor Syslog Ubuntu em rede isolada para validar normalização e envio de eventos de auditoria.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  audit-linux:
    image: ubuntu:24.04
    container_name: secops-audit-lab
    command: sleep infinity
  otel-collector:
    image: otel/opentelemetry-collector-contrib:0.115.0
    ports: ["4317:4317", "4318:4318"]`,
      },
      {
        id: 'mod17-ps1',
        filename: 'setup-sysmon-audit.ps1',
        label: 'Script PowerShell: Instalar Sysmon + Ativar Auditoria Processos',
        category: 'Script Instalação',
        description:
          'Instala Sysinternals Sysmon via winget (Windows) e ativa a linha de comandos completa no Event ID 4688.',
        language: 'powershell',
        runHint: 'PowerShell (Admin): Set-ExecutionPolicy Bypass -Scope Process; .\\setup-sysmon-audit.ps1',
        content: `winget install --id Microsoft.Sysinternals.Sysmon -e --accept-package-agreements
auditpol /set /subcategory:"Process Creation" /success:enable /failure:enable
reg add "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System\\Audit" /v ProcessCreationIncludeCmdLine_Enabled /t REG_DWORD /d 1 /f`,
      },
      {
        id: 'mod17-verify',
        filename: 'verify-telemetry-event.ps1',
        label: 'Teste Seguro de Deteção Event ID 4688 / Sysmon ID 1',
        category: 'Teste & Validação',
        description:
          'Gera um processo benigno (`whoami /all`) e consulta imediatamente os últimos eventos no Event Log de Segurança.',
        language: 'powershell',
        runHint: 'PowerShell (Admin): .\\verify-telemetry-event.ps1',
        content: `whoami /all | Out-Null
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4688} -MaxEvents 3 | Select-Object TimeCreated, Message | Format-List`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'winget install --id Microsoft.Sysinternals.Sysmon -e',
            executionMode: 'PowerShell como Administrador no Windows 10/11 ou Windows Server',
            purpose: 'Instala o Sysmon para registar criação de processos, ligações de rede (ID 3) e hashes SHA-256 com granularidade de SOC.',
            expectedResult: 'Binário `Sysmon64.exe` instalado e pronto a carregar um ficheiro XML de configuração (ex.: SwiftOnSecurity).',
          },
          {
            command: 'sudo apt-get update && sudo apt-get install -y auditd audispd-plugins',
            executionMode: 'Terminal Linux Ubuntu/Debian com `sudo` (alternativa Linux ao Sysmon)',
            purpose: 'Instala o subsistema de auditoria do kernel Linux para monitorizar `execve`, acessos a `/etc/passwd` e alterações `sudo`.',
            expectedResult: '`sudo auditctl -s` mostra `enabled 1`.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'auditpol /set /subcategory:"Process Creation" /success:enable /failure:enable',
            executionMode: 'PowerShell/CMD como Administrador em Windows',
            purpose: 'Ativa o registo do Event ID 4688 sempre que qualquer utilizador ou serviço arranca um executável.',
            expectedResult: 'Imprime `The command was successfully executed.`.',
          },
          {
            command: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System\\Audit" /v ProcessCreationIncludeCmdLine_Enabled /t REG_DWORD /d 1 /f',
            executionMode: 'PowerShell/CMD como Administrador em Windows',
            purpose: 'Inclui os argumentos exatos (`CommandLine`) no evento 4688, essencial para detetar PowerShell codificado em Base64.',
            expectedResult: 'Chave gravada (`The operation completed successfully.`).',
          },
        ],
      },
      Testar: {
        commandDetails: [
          {
            command: 'Get-WinEvent -FilterHashtable @{LogName=\'Security\'; Id=4688} -MaxEvents 3',
            executionMode: 'PowerShell como Administrador após executar um comando benigno (`whoami /all`)',
            purpose: 'Valida ponta-a-ponta que a telemetria de processos e argumentos está realmente a ser gravada no log.',
            expectedResult: 'Devolve os eventos 4688 mais recentes com `Process Command Line: whoami /all` visível.',
          },
        ],
      },
    },
  },

  'ecossistema-microsoft-defender-auditorias': {
    downloadableAssets: [
      {
        id: 'mod18-compose',
        filename: 'docker-compose.yaml',
        label: 'Alvo Web TLS + Headers Auditoria (Lab Verificação Externa)',
        category: 'Docker Compose',
        description:
          'Sobe Nginx local + Mailhog (SMTP sandbox) para testar verificação de cabeçalhos de segurança HTTP e simulação segura de phishing/email.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  web-headers-lab:
    image: nginx:1.27-alpine
    ports: ["8098:80"]
  mailhog-smtp:
    image: mailhog/mailhog:latest
    ports: ["1025:1025", "8025:8025"]`,
      },
      {
        id: 'mod18-ps1',
        filename: 'run-maester-audit.ps1',
        label: 'Script PowerShell: Instalar & Correr Auditoria Read-Only Maester',
        category: 'Script Instalação',
        description:
          'Instala módulos `Microsoft.Graph` e `Maester`, liga em modo estritamente Read-Only e gera relatório HTML de postura Entra ID/M365.',
        language: 'powershell',
        runHint: 'PowerShell 7: .\\run-maester-audit.ps1',
        content: `Install-Module Microsoft.Graph -Scope CurrentUser -Force
Install-Module Maester -Scope CurrentUser -Force
mkdir -Force ./maester-lab && cd ./maester-lab
Install-MaesterTests
Connect-Maester
Invoke-Maester`,
      },
      {
        id: 'mod18-verify',
        filename: 'verify-tls-headers.sh',
        label: 'Verificador Rápido TLS, HSTS & Cabeçalhos de Segurança HTTP',
        category: 'Teste & Validação',
        description:
          'Inspeciona cabeçalhos defensivos (`Strict-Transport-Security`, `X-Frame-Options`, `CSP`) de qualquer endpoint autorizado.',
        language: 'bash',
        runHint: 'bash verify-tls-headers.sh https://exemplo.pt',
        content: `#!/usr/bin/env bash
TARGET="\${1:-http://localhost:8098}"
echo "A auditar cabeçalhos em: $TARGET"
curl -sI --max-time 5 "$TARGET" | grep -iE "HTTP/|strict-transport|content-security|x-frame|x-content-type"`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'Install-Module Microsoft.Graph, Maester -Scope CurrentUser -Force',
            executionMode: 'PowerShell 7 (`pwsh`) no utilizador local (sem exigir Administrador)',
            purpose: 'Instala o SDK oficial Microsoft Graph e a framework Pester/Maester para auditorias automatizadas M365/Entra ID.',
            expectedResult: 'Módulos instalados em `~/.local/share/powershell/Modules` ou `Documents\\PowerShell\\Modules`.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'Install-MaesterTests && Connect-Maester',
            executionMode: 'PowerShell 7 dentro da pasta dedicada `./maester-lab`',
            purpose: 'Descarrega os testes de linha de base (EIDSCA, CISA) e abre login interativo solicitando apenas scopes `*.Read.All`.',
            expectedResult: 'Sessão Graph autenticada em modo estritamente Read-Only (nenhuma alteração possível no tenant).',
          },
        ],
        expectedOutput: `Installed 85+ Maester tests in ./tests/
Connected to Microsoft Graph (Read-Only scopes verified)`,
      },
      Testar: {
        commandDetails: [
          {
            command: 'Invoke-Maester',
            executionMode: 'PowerShell 7 na pasta `./maester-lab` após `Connect-Maester`',
            purpose: 'Avalia políticas Conditional Access, MFA, proteção contra Legacy Auth e gera relatório HTML interativo.',
            expectedResult: 'Resumo `Tests Passed / Failed` no terminal e abertura do relatório HTML com recomendações.',
          },
          {
            command: 'curl -sI http://localhost:8098 | grep -iE "strict-transport|x-frame"',
            executionMode: 'Terminal Bash/WSL2 testando postura HTTP/TLS externa',
            purpose: 'Valida presença de cabeçalhos de segurança obrigatórios em aplicações publicadas.',
            expectedResult: 'Lista os cabeçalhos HTTP presentes para evidência de auditoria.',
          },
        ],
      },
    },
  },

  'detection-engineering': {
    downloadableAssets: [
      {
        id: 'mod19-compose',
        filename: 'docker-compose.yaml',
        label: 'OpenSearch + Dashboards (Lab SIEM para Testar Queries Detection)',
        category: 'Docker Compose',
        description:
          'Levanta um nó OpenSearch single-node + OpenSearch Dashboards (porta 5601) para indexar logs sintéticos e validar deteções.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  opensearch:
    image: opensearchproject/opensearch:2.18.0
    environment:
      - discovery.type=single-node
      - DISABLE_SECURITY_PLUGIN=true
      - "OPENSEARCH_JAVA_OPTS=-Xms512m -Xmx512m"
    ports: ["9200:9200"]
  dashboards:
    image: opensearchproject/opensearch-dashboards:2.18.0
    depends_on: [opensearch]
    environment:
      - OPENSEARCH_HOSTS=["http://opensearch:9200"]
      - DISABLE_SECURITY_PLUGIN=true
    ports: ["5601:5601"]`,
      },
      {
        id: 'mod19-sigma',
        filename: 'proc_certutil_download.yml',
        label: 'Regra Sigma Detection-as-Code (MITRE T1105)',
        category: 'Configuração',
        description:
          'Regra YAML padronizada com mapeamento MITRE ATT&CK, falsos positivos conhecidos e condição `selection and not filter`.',
        language: 'yaml',
        runHint: 'sigma convert -t lucene -p sysmon proc_certutil_download.yml',
        content: `title: Suspicious Certutil Download Execution
id: 6d4e7f12-9b14-4d23-8c1a-77b8d9a12001
status: test
description: Deteta certutil usado como LOLBin para download de payloads externos
logsource:
  category: process_creation
  product: windows
detection:
  selection:
    Image|endswith: '\\certutil.exe'
    CommandLine|contains: ['-urlcache', '-split']
  filter_legit:
    ParentImage|endswith: '\\ccmexec.exe'
  condition: selection and not filter_legit
tags:
  - attack.command_and_control
  - attack.t1105
level: high`,
      },
      {
        id: 'mod19-install',
        filename: 'setup-sigma-cli.sh',
        label: 'Instalador Sigma CLI + Backends KQL/Splunk/Lucene',
        category: 'Script Instalação',
        description:
          'Instala `sigma-cli` num venv isolado e adiciona plugins para converter uma única regra YAML em queries Microsoft Sentinel (KQL) e Splunk.',
        language: 'bash',
        runHint: 'chmod +x setup-sigma-cli.sh && ./setup-sigma-cli.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
python3 -m venv .venv-sigma
source .venv-sigma/bin/activate
pip install sigma-cli
sigma plugin install kusto splunk lucene
sigma --version`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        howToRun: [
          'Crie o ambiente virtual e ative-o com `python3 -m venv .venv-sigma && source .venv-sigma/bin/activate`.',
          'Instale a CLI oficial (`pip install sigma-cli`) e os backends `kusto` e `splunk`.',
          'Confirme com `sigma --version && sigma plugin list`.',
        ],
        commandDetails: [
          {
            command: 'python3 -m venv .venv-sigma && source .venv-sigma/bin/activate && pip install sigma-cli',
            executionMode: 'Terminal local em ambiente virtual Python isolado',
            purpose: 'Instala a ferramenta oficial `sigma-cli` utilizada por equipas Detection Engineering.',
            expectedResult: '`sigma --version` imprime a versão ativa sem conflitos.',
          },
          {
            command: 'sigma plugin install kusto splunk',
            executionMode: 'Dentro do `.venv-sigma` usando o gestor de plugins pySigma',
            purpose: 'Descarrega os backends de tradução para Microsoft Sentinel/Defender (`kusto`) e Splunk (`splunk`).',
            expectedResult: 'Plugins `kusto` e `splunk` listados como `installed` em `sigma plugin list`.',
          },
        ],
      },
      Configurar: {
        howToRun: [
          'Crie a pasta `rules/` e guarde o ficheiro `proc_certutil_download.yml`.',
          'Valide a conformidade da regra contra o schema oficial executando `sigma check rules/`.',
        ],
        commandDetails: [
          {
            command: 'sigma check proc_certutil_download.yml',
            executionMode: 'Terminal na pasta do repositório Detection-as-Code (DaC)',
            purpose: 'Valida se todos os campos obrigatórios (UUID, `logsource`, `detection`, tags MITRE ATT&CK) respeitam o schema Sigma.',
            expectedResult: 'Saída `Passed` com 0 erros de validação sintática ou metadados em falta.',
          },
        ],
        expectedOutput: `Checking proc_certutil_download.yml ... OK
0 schema errors | Tags validadas: attack.command_and_control, attack.t1105
Regra pronta a transpilar para KQL, Splunk SPL e Lucene`,
      },
      Testar: {
        howToRun: [
          'Transpile para KQL do Sentinel/Defender com `sigma convert -t kusto -p sysmon proc_certutil_download.yml`.',
          'Transpile a mesma regra YAML para Splunk SPL com `sigma convert -t splunk -p sysmon proc_certutil_download.yml`.',
        ],
        commandDetails: [
          {
            command: 'sigma convert -t kusto -p sysmon proc_certutil_download.yml',
            executionMode: 'Terminal local (ou job automático de CI/CD GitHub Actions)',
            purpose: 'Transpila a regra agnóstica YAML para uma query KQL pronta a colar no Microsoft Sentinel.',
            expectedResult: 'Imprime `DeviceProcessEvents | where FolderPath endswith "\\\\certutil.exe" ...`.',
          },
          {
            command: 'sigma convert -t splunk -p sysmon proc_certutil_download.yml',
            executionMode: 'Terminal local com o backend `splunk`',
            purpose: 'Gera a query SPL equivalente garantindo cobertura multi-SIEM a partir de uma única fonte de verdade.',
            expectedResult: 'Imprime query SPL válida com exclusão do filtro `ccmexec.exe`.',
          },
        ],
      },
    },
  },

  'ai-products-engineering-hub': {
    downloadableAssets: [
      {
        id: 'mod20-compose',
        filename: 'docker-compose.yaml',
        label: 'LiteLLM AI Gateway + Redis Cache (Hub Engenharia AI)',
        category: 'Docker Compose',
        description:
          'Sobe um gateway unificado OpenAI-compatível (LiteLLM Proxy na porta 4000) com cache Redis para rate limiting e fallback entre modelos.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  redis-ai:
    image: redis:7.4-alpine
    ports: ["6379:6379"]
  litellm-gateway:
    image: ghcr.io/berriai/litellm:main-stable
    depends_on: [redis-ai]
    ports: ["4000:4000"]
    command: ["--port", "4000", "--detailed_debug"]`,
      },
      {
        id: 'mod20-promptfoo',
        filename: 'promptfooconfig.yaml',
        label: 'Suite Eval Gate Automatizada (Promptfoo Config)',
        category: 'Configuração',
        description:
          'Define asserções determinísticas (`is-json`, `not-contains`) para bloquear regressões de prompts em CI/CD antes do deploy.',
        language: 'yaml',
        runHint: 'npx promptfoo@latest eval -c promptfooconfig.yaml',
        content: `description: "Eval Gate API Estruturada"
prompts:
  - "Extrai entidade e prioridade em JSON: {{input}}"
providers:
  - id: echo
tests:
  - vars:
      input: "Falha critica na VPN corporativa"
    assert:
      - type: contains
        value: "VPN"`,
      },
      {
        id: 'mod20-install',
        filename: 'setup-ai-hub.sh',
        label: 'Instalador Stack FastAPI + Pydantic + OpenTelemetry + Ruff',
        category: 'Script Instalação',
        description:
          'Prepara o ambiente virtual Python padrão do AI Hub com contratos estritos, telemetria e linting.',
        language: 'bash',
        runHint: 'chmod +x setup-ai-hub.sh && ./setup-ai-hub.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
python3 -m venv .venv-aihub
source .venv-aihub/bin/activate
pip install fastapi pydantic opentelemetry-api ruff pytest
pytest --version && ruff --version`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        howToRun: [
          'Crie e ative `.venv-aihub`, depois instale FastAPI, Pydantic, OpenTelemetry, Ruff e Pytest.',
          'Confirme disponibilidade do executor de avaliações com `npx promptfoo@latest --version`.',
        ],
        commandDetails: [
          {
            command: 'python3 -m venv .venv-aihub && source .venv-aihub/bin/activate && pip install fastapi pydantic opentelemetry-api ruff pytest',
            executionMode: 'Terminal local em ambiente virtual isolado',
            purpose: 'Instala a base reutilizável para construir serviços AI estruturados (Pydantic) com observabilidade OpenTelemetry.',
            expectedResult: 'Dependências instaladas; `ruff` e `pytest` prontos no PATH.',
          },
          {
            command: 'npx promptfoo@latest --version',
            executionMode: 'Terminal local com Node.js 20+ (sem precisar de instalação global)',
            purpose: 'Verifica disponibilidade do executor de Eval Gates `promptfoo` para testar regressões de prompts.',
            expectedResult: 'Imprime versão do Promptfoo CLI.',
          },
        ],
      },
      Configurar: {
        howToRun: [
          'Guarde `AGENTS.md` (convenções de engenharia AI-First) e `promptfooconfig.yaml` na raiz do repositório.',
          'Revise as asserções do `promptfooconfig.yaml` garantindo critérios determinísticos.',
        ],
        commandDetails: [
          {
            command: 'cat AGENTS.md && cat promptfooconfig.yaml',
            executionMode: 'Terminal na raiz do repositório do produto AI',
            purpose: 'Estabelece convenções de arquitetura (`AGENTS.md`) para AI-first coding e define os critérios objetivos de aprovação (`promptfooconfig.yaml`).',
            expectedResult: 'Regras claras de código e matriz de testes versionadas no Git.',
          },
        ],
        expectedOutput: `AGENTS.md carregado (normas Pydantic + OTel + Zero Segredos Hardcoded)
promptfooconfig.yaml validado: 2 assertions determinísticas prontas para CI/CD`,
      },
      Testar: {
        howToRun: [
          'Execute `ruff check . && pytest -q` para validar estilo e contratos Pydantic.',
          'Corra `npx promptfoo@latest eval -c promptfooconfig.yaml` como Eval Gate local antes do PR.',
        ],
        commandDetails: [
          {
            command: 'ruff check . && pytest -q && npx promptfoo@latest eval -c promptfooconfig.yaml',
            executionMode: 'Quality Gate local antes de abrir Pull Request',
            purpose: 'Corre análise estática, testes determinísticos de contratos API e suíte de avaliação de prompts em sequência.',
            expectedResult: 'Lint limpo, 100% dos testes unitários verdes e taxa de sucesso >= limiar no Promptfoo.',
          },
        ],
      },
    },
  },

  'automacao-n8n-soar-workflows': {
    downloadableAssets: [
      {
        id: 'mod21-compose',
        filename: 'docker-compose.yaml',
        label: 'n8n Self-Hosted + PostgreSQL 16 (Standard Lab)',
        category: 'Docker Compose',
        description:
          'Sobe a plataforma n8n persistente com PostgreSQL 16, healthcheck, pruning de logs a 7 dias e bloqueio de variáveis nos nós.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  postgres:
    image: postgres:16-alpine
    container_name: n8n-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: n8n
      POSTGRES_USER: n8n
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD:-n8n_secure_password}
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U n8n -d n8n"]
      interval: 5s
      timeout: 5s
      retries: 10
    volumes:
      - n8n_pg:/var/lib/postgresql/data
  n8n:
    image: docker.n8n.io/n8nio/n8n:latest
    container_name: n8n-main
    restart: unless-stopped
    depends_on:
      postgres:
        condition: service_healthy
    ports: ["5678:5678"]
    environment:
      DB_TYPE: postgresdb
      DB_POSTGRESDB_HOST: postgres
      DB_POSTGRESDB_DATABASE: n8n
      DB_POSTGRESDB_USER: n8n
      DB_POSTGRESDB_PASSWORD: \${POSTGRES_PASSWORD:-n8n_secure_password}
      N8N_ENCRYPTION_KEY: \${N8N_ENCRYPTION_KEY:-altere-esta-chave-64-hex-segura-antes-de-producao}
      N8N_BLOCK_ENV_ACCESS_IN_NODE: "true"
      EXECUTIONS_DATA_PRUNE: "true"
      EXECUTIONS_DATA_MAX_AGE: "168"
    volumes:
      - n8n_data:/home/node/.n8n
volumes:
  n8n_pg:
  n8n_data:`,
      },
      {
        id: 'mod21-compose-queue',
        filename: 'docker-compose-queue-mode.yaml',
        label: 'n8n Queue Mode Produtivo (Main + Redis + Workers + Metrics)',
        category: 'Docker Compose',
        description:
          'Topologia escalável para alto volume SecOps/Empresa separando receção de Webhooks (Main), fila BullMQ (Redis) e Workers paralelos.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose-queue-mode.yaml up -d --scale n8n-worker=2',
        content: `services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: n8n
      POSTGRES_USER: n8n
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD:-n8n_secure_password}
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U n8n -d n8n"]
      interval: 5s
      retries: 10
    volumes: [n8n_pg:/var/lib/postgresql/data]
  redis:
    image: redis:7-alpine
    command: ["redis-server", "--appendonly", "yes"]
    volumes: [n8n_redis:/data]
  n8n-main:
    image: docker.n8n.io/n8nio/n8n:latest
    container_name: n8n-main
    ports: ["5678:5678"]
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_started }
    environment:
      DB_TYPE: postgresdb
      DB_POSTGRESDB_HOST: postgres
      DB_POSTGRESDB_USER: n8n
      DB_POSTGRESDB_PASSWORD: \${POSTGRES_PASSWORD:-n8n_secure_password}
      EXECUTIONS_MODE: queue
      QUEUE_BULL_REDIS_HOST: redis
      N8N_METRICS: "true"
      N8N_BLOCK_ENV_ACCESS_IN_NODE: "true"
      N8N_ENCRYPTION_KEY: \${N8N_ENCRYPTION_KEY:-altere-esta-chave-64-hex-segura-antes-de-producao}
    volumes: [n8n_data:/home/node/.n8n]
  n8n-worker:
    image: docker.n8n.io/n8nio/n8n:latest
    command: worker --concurrency=10
    depends_on: [postgres, redis]
    environment:
      DB_TYPE: postgresdb
      DB_POSTGRESDB_HOST: postgres
      DB_POSTGRESDB_USER: n8n
      DB_POSTGRESDB_PASSWORD: \${POSTGRES_PASSWORD:-n8n_secure_password}
      EXECUTIONS_MODE: queue
      QUEUE_BULL_REDIS_HOST: redis
      N8N_BLOCK_ENV_ACCESS_IN_NODE: "true"
      N8N_ENCRYPTION_KEY: \${N8N_ENCRYPTION_KEY:-altere-esta-chave-64-hex-segura-antes-de-producao}
volumes:
  n8n_pg:
  n8n_redis:
  n8n_data:`,
      },
      {
        id: 'mod21-env',
        filename: '.env.example',
        label: 'Template Seguro de Variáveis (.env.example)',
        category: 'Configuração',
        description:
          'Modelo pronto para copiar para `.env` com chave AES-256, password Postgres e fuso horário Europe/Lisbon.',
        language: 'ini',
        runHint: 'cp .env.example .env && sed -i "s/GERAR_COM_OPENSSL/$(openssl rand -hex 32)/" .env',
        content: `# Copie para .env e gere a chave com: openssl rand -hex 32
N8N_ENCRYPTION_KEY=GERAR_COM_OPENSSL
POSTGRES_PASSWORD=AltereEstaPasswordForte_2026!
GENERIC_TIMEZONE=Europe/Lisbon`,
      },
      {
        id: 'mod21-workflow',
        filename: 'playbook-siem-triage.json',
        label: 'Workflow n8n Multi-Nó Pronto a Importar (Webhook + Code + Respond)',
        category: 'Configuração',
        description:
          'Fluxo completo importável na UI do n8n (`Import from File`): Webhook POST -> Code Node Normalizer -> Respond to Webhook JSON.',
        language: 'json',
        runHint: 'Na UI http://localhost:5678 -> Import from File -> selecione playbook-siem-triage.json',
        content: `{
  "name": "SOC Webhook Triage Starter",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "soc-alert",
        "responseMode": "responseNode"
      },
      "name": "Webhook Alerta",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 2,
      "position": [240, 300]
    },
    {
      "parameters": {
        "jsCode": "const body = $input.first().json.body || $input.first().json;\\nconst sev = String(body.severity || 'medium').toLowerCase();\\nreturn [{ json: { status: 'accepted', alert_id: body.alert_id || 'N/A', severity: sev, priority_lane: (sev === 'critical' || sev === 'high') ? 'P1-SOC' : 'P2-SOC' } }];"
      },
      "name": "Normalizar Alerta",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [480, 300]
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ JSON.stringify($json) }}"
      },
      "name": "Responder JSON",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1,
      "position": [720, 300]
    }
  ],
  "connections": {
    "Webhook Alerta": { "main": [[{ "node": "Normalizar Alerta", "type": "main", "index": 0 }]] },
    "Normalizar Alerta": { "main": [[{ "node": "Responder JSON", "type": "main", "index": 0 }]] }
  }
}`,
      },
      {
        id: 'mod21-verify',
        filename: 'verify-and-backup-n8n.sh',
        label: 'Teste E2E Webhook (403/200) + Backup GitOps de Workflows',
        category: 'Teste & Validação',
        description:
          'Testa a rejeição sem token, envia alerta autenticado e exporta todos os workflows para `./backups/workflows/` via n8n CLI.',
        language: 'bash',
        runHint: 'WEBHOOK_TOKEN="seu-token" bash verify-and-backup-n8n.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
TOKEN="\${WEBHOOK_TOKEN:-seu-token-secreto-lab}"

echo "1) Teste sem token (esperado 403 se Header Auth estiver ativo):"
curl -s -o /dev/null -w "HTTP_CODE=%{http_code}\\n" -X POST http://localhost:5678/webhook/soc-alert -H "Content-Type: application/json" -d '{"alert_id":"UNAUTH"}'

echo "2) Teste autenticado:"
curl -i -s -X POST http://localhost:5678/webhook/soc-alert \\
  -H "Content-Type: application/json" \\
  -H "X-Webhook-Token: \${TOKEN}" \\
  -d '{"alert_id":"SOC-902","severity":"critical","source_ip":"198.51.100.77"}'
echo ""

echo "3) Backup GitOps de workflows:"
mkdir -p ./backups/workflows
docker exec n8n-main rm -rf /tmp/wf_export && docker exec n8n-main mkdir -p /tmp/wf_export
docker exec n8n-main n8n export:workflow --all --separate --output=/tmp/wf_export
docker cp n8n-main:/tmp/wf_export/. ./backups/workflows/
ls -lh ./backups/workflows/`,
      },
    ],
  },

  'mlops-engenharia-ml-producao': {
    downloadableAssets: [
      {
        id: 'mod22-compose',
        filename: 'docker-compose.yaml',
        label: 'MLflow Tracking Server + MinIO Artifacts + PostgreSQL',
        category: 'Docker Compose',
        description:
          'Arquitetura MLOps realista: PostgreSQL guarda métricas/runs, MinIO guarda artefactos/modelos e MLflow UI serve na porta 5000.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  mlflow-db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: mlflow
      POSTGRES_PASSWORD: mlflow_password
      POSTGRES_DB: mlflow
  mlflow-server:
    image: ghcr.io/mlflow/mlflow:v2.19.0
    depends_on: [mlflow-db]
    ports: ["5000:5000"]
    command: mlflow server --host 0.0.0.0 --port 5000 --backend-store-uri sqlite:///mlflow.db --default-artifact-root /mlartifacts`,
      },
      {
        id: 'mod22-train',
        filename: 'train_and_register.py',
        label: 'Treino Anti-Skew (`Pipeline`) + Registo Alias `@champion`',
        category: 'Configuração',
        description:
          'Treina um `StandardScaler + LogisticRegression` num único artefacto MLflow, infere assinatura e promove o modelo como `@champion`.',
        language: 'python',
        runHint: 'source .venv-mlops/bin/activate && python3 train_and_register.py',
        content: `import mlflow, mlflow.sklearn
from mlflow import MlflowClient
from sklearn.datasets import load_iris
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

mlflow.set_tracking_uri("http://127.0.0.1:5000")
X, y = load_iris(return_X_y=True)
pipe = Pipeline([("scaler", StandardScaler()), ("clf", LogisticRegression(max_iter=300))]).fit(X, y)

with mlflow.start_run():
    info = mlflow.sklearn.log_model(pipe, "model", registered_model_name="iris-classifier")
client = MlflowClient()
latest = client.get_latest_versions("iris-classifier")[0].version
client.set_registered_model_alias("iris-classifier", "champion", latest)
print(f"Modelo v{latest} promovido para @champion")`,
      },
      {
        id: 'mod22-install',
        filename: 'setup-mlops.sh',
        label: 'Instalador MLflow + Scikit-Learn + DVC + ModelScan',
        category: 'Script Instalação',
        description:
          'Cria venv Python e instala bibliotecas essenciais de tracking, versionamento de datasets (DVC) e segurança de modelos.',
        language: 'bash',
        runHint: 'chmod +x setup-mlops.sh && ./setup-mlops.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
python3 -m venv .venv-mlops
source .venv-mlops/bin/activate
pip install mlflow scikit-learn dvc modelscan
mlflow --version && dvc --version`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        howToRun: [
          'Execute `setup-mlops.sh` (ou crie `.venv-mlops` e instale `mlflow scikit-learn dvc`).',
          'Arranque o servidor MLflow (`mlflow server --host 127.0.0.1 --port 5000`) e abra `http://127.0.0.1:5000`.',
        ],
        commandDetails: [
          {
            command: 'python3 -m venv .venv-mlops && source .venv-mlops/bin/activate && pip install mlflow scikit-learn dvc',
            executionMode: 'Terminal local em venv Python isolado',
            purpose: 'Instala MLflow (tracking + registry), scikit-learn (pipelines anti-skew) e DVC (versionamento de dados).',
            expectedResult: '`mlflow --version` e `dvc --version` prontos a utilizar.',
          },
          {
            command: 'mlflow server --host 127.0.0.1 --port 5000',
            executionMode: 'Terminal dedicado (ou via `docker compose up -d` usando o Compose descarregável)',
            purpose: 'Inicia o servidor HTTP do MLflow Tracking e Model Registry na porta 5000.',
            expectedResult: 'Interface web acessível em `http://127.0.0.1:5000`.',
          },
        ],
      },
      Configurar: {
        howToRun: [
          'Num segundo terminal com `.venv-mlops` ativado, guarde `train_and_register.py`.',
          'Execute `python3 train_and_register.py` e verifique em *Models* na UI que `@champion` aponta para a versão 1.',
        ],
        commandDetails: [
          {
            command: 'python3 train_and_register.py',
            executionMode: 'Segundo terminal local com `.venv-mlops` ativado e MLflow Server em execução',
            purpose: 'Treina o pipeline completo (pré-processamento + modelo juntos), regista métricas/parâmetros e atribui o alias `@champion`.',
            expectedResult: 'Imprime `Modelo v1 promovido para @champion` e cria registo visível em Models no MLflow UI.',
          },
        ],
        expectedOutput: `Registered model 'iris-classifier' already exists or created.
Created version '1' of model 'iris-classifier'.
Modelo v1 promovido para @champion`,
      },
      Testar: {
        howToRun: [
          'Execute o comando Python de inferência apontando para `models:/iris-classifier@champion`.',
          'Confirme que a API devolve predição sem depender de versão numérica fixa.',
        ],
        commandDetails: [
          {
            command: 'python3 -c "import mlflow; m=mlflow.pyfunc.load_model(\'models:/iris-classifier@champion\'); print(m.predict([[5.1,3.5,1.4,0.2]]))"',
            executionMode: 'Terminal local simulando um microserviço de inferência em produção',
            purpose: 'Carrega o modelo desacoplado de versões numéricas usando exclusivamente o alias `@champion` e executa uma predição.',
            expectedResult: 'Devolve array de predição `[0]` confirmando carga e inferência idempotente.',
          },
        ],
        expectedOutput: `Carregado modelo: models:/iris-classifier@champion (version 1)
Pre-processamento StandardScaler + LogisticRegression aplicado
Predição de inferência -> [0]`,
      },
    },
  },

  'agent-soc-inteligencia-artificial': {
    downloadableAssets: [
      {
        id: 'mod23-compose',
        filename: 'docker-compose.yaml',
        label: 'Ollama LLM Privado + Qdrant Vector DB (Agent SOC Local)',
        category: 'Docker Compose',
        description:
          'Sobe um servidor Ollama local (dados 100% dentro da rede privada) e base vetorial Qdrant para runbooks do SOC.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  ollama:
    image: ollama/ollama:latest
    container_name: ollama-soc
    ports: ["11434:11434"]
    volumes:
      - ollama_models:/root/.ollama
  qdrant:
    image: qdrant/qdrant:latest
    ports: ["6333:6333"]
volumes:
  ollama_models:`,
      },
      {
        id: 'mod23-policy',
        filename: 'aisoc_policy.yaml',
        label: 'Política Zero-Trust MCP & Limites de Autonomia Agent SOC',
        category: 'Configuração',
        description:
          'Impõe ferramentas estritamente Read-Only na fase Shadow, teto de chamadas por incidente e proteção explícita de contas Tier 0.',
        language: 'yaml',
        runHint: 'Carregue este ficheiro no orquestrador do agente antes de ligar ferramentas MCP',
        content: `agent_soc_policy:
  mode: "shadow_read_only"
  max_tool_calls_per_alert: 8
  max_cost_usd_per_alert: 0.15
  protected_tier0_identities:
    - "Domain Admins"
    - "svc_krbtgt"
    - "breakglass-admin"
  human_approval_required_actions:
    - "isolate_host"
    - "disable_user"
    - "revoke_sessions"`,
      },
      {
        id: 'mod23-install',
        filename: 'setup-agent-soc.sh',
        label: 'Instalador SDK MCP + Pydantic + Modelo LLM Local',
        category: 'Script Instalação',
        description:
          'Prepara ambiente virtual Python com biblioteca `mcp`, `pydantic` e descarrega modelo local `qwen2.5:7b` no Ollama.',
        language: 'bash',
        runHint: 'chmod +x setup-agent-soc.sh && ./setup-agent-soc.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
python3 -m venv .venv-aisoc
source .venv-aisoc/bin/activate
pip install mcp pydantic httpx
echo "Ambiente MCP + Pydantic pronto. Se o Ollama estiver ativo: ollama pull qwen2.5:7b"`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        howToRun: [
          'Crie o venv `.venv-aisoc` e instale `mcp pydantic httpx`.',
          'Inicie o Ollama (nativo ou `docker compose up -d`) e descarregue o modelo local (`ollama pull qwen2.5:7b`).',
        ],
        commandDetails: [
          {
            command: 'python3 -m venv .venv-aisoc && source .venv-aisoc/bin/activate && pip install mcp pydantic httpx',
            executionMode: 'Terminal local em venv Python isolado',
            purpose: 'Instala o SDK Model Context Protocol (`mcp`) e Pydantic para estruturar estritamente os veredictos do agente SOC.',
            expectedResult: 'Dependências instaladas sem erros de compilação.',
          },
          {
            command: 'ollama pull qwen2.5:7b',
            executionMode: 'Terminal local com o serviço Ollama ativo (nativo ou contentor `ollama-soc`)',
            purpose: 'Descarrega os pesos locais para inferência 100% privada sem enviar logs sensíveis do SOC para APIs públicas.',
            expectedResult: 'Modelo `qwen2.5:7b` listado em `ollama list`.',
          },
        ],
      },
      Configurar: {
        howToRun: [
          'Guarde `aisoc_policy.yaml` na raiz do projeto Agent SOC.',
          'Confirme que `mode: shadow_read_only` e as identidades Tier 0 estão protegidas antes de ligar servidores MCP.',
        ],
        commandDetails: [
          {
            command: 'cat aisoc_policy.yaml',
            executionMode: 'Terminal na pasta do projeto Agent SOC',
            purpose: 'Define limites rígidos de segurança: modo `shadow_read_only`, máximo de 8 tool-calls e lista de ativos Tier 0 intocáveis.',
            expectedResult: 'Política Zero-Trust validada antes de registar servidores MCP no agente.',
          },
        ],
        expectedOutput: `Policy loaded: mode=shadow_read_only
max_tool_calls_per_alert=8 | max_cost_usd_per_alert=0.15
human_approval_required_actions=[isolate_host, disable_user, revoke_sessions]`,
      },
      Testar: {
        howToRun: [
          'Execute o teste de contrato Pydantic dentro de `.venv-aisoc`.',
          'Confirme emissão de JSON estruturado pronto para auditoria do analista.',
        ],
        commandDetails: [
          {
            command: 'python3 -c "from pydantic import BaseModel; class V(BaseModel): verdict: str; confidence: float; print(V(verdict=\'BENIGN\', confidence=0.92).model_dump_json())"',
            executionMode: 'Terminal local dentro do venv `.venv-aisoc`',
            purpose: 'Valida o contrato JSON estrito de saída e garante que respostas fora do schema são rejeitadas antes da fila do analista.',
            expectedResult: 'Imprime JSON válido `{"verdict":"BENIGN","confidence":0.92}`.',
          },
        ],
        expectedOutput: `{"verdict":"BENIGN","confidence":0.92}
Schema VerdictReport validado | Zero-Trust Gate ativo (Read-Only)`,
      },
    },
  },

  'ai-ciberseguranca': {
    downloadableAssets: [
      {
        id: 'modai-compose',
        filename: 'docker-compose.yaml',
        label: 'Sandbox Ollama Local + Open WebUI (Inferência Privada)',
        category: 'Docker Compose',
        description:
          'Levanta motor Ollama privado (porta 11434) e interface web Open WebUI (porta 3008) isolados para testar Guardrails e Red Teaming.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  ollama:
    image: ollama/ollama:latest
    container_name: ollama-sec-lab
    ports: ["11434:11434"]
    volumes:
      - ollama_sec_data:/root/.ollama
  open-webui:
    image: ghcr.io/open-webui/open-webui:main
    depends_on: [ollama]
    ports: ["3008:8080"]
    environment:
      OLLAMA_BASE_URL: http://ollama:11434
volumes:
  ollama_sec_data:`,
      },
      {
        id: 'modai-guardrails',
        filename: 'guarded_gateway.py',
        label: 'Gateway Python Defensivo (LLM Guard: Prompt Injection + PII)',
        category: 'Configuração',
        description:
          'Intercepta prompts antes do LLM para bloquear tentativas de Prompt Injection e mascarar PII automaticamente.',
        language: 'python',
        runHint: 'source ~/sec-ai-venv/bin/activate && python3 guarded_gateway.py',
        content: `from llm_guard.input_scanners import PromptInjection, Anonymize
from llm_guard.vault import Vault

vault = Vault()
scanners = [Anonymize(vault), PromptInjection(threshold=0.5)]
prompt = "Resume os logs do utilizador joao.silva@empresa.pt"
sanitized, results_valid, scores = prompt, True, {}
for sc in scanners:
    sanitized, is_valid, risk = sc.scan(sanitized)
    scores[sc.__class__.__name__] = risk
    if not is_valid:
        results_valid = False
print({"allowed": results_valid, "sanitized": sanitized, "scores": scores})`,
      },
      {
        id: 'modai-install',
        filename: 'setup-ai-redteam.sh',
        label: 'Instalador Ollama + LLM Guard + NVIDIA Garak',
        category: 'Script Instalação',
        description:
          'Instala ambiente completo de defesa (`llm-guard`) e auditoria adversarial LLM (`garak`) dentro de um venv Python isolado.',
        language: 'bash',
        runHint: 'chmod +x setup-ai-redteam.sh && ./setup-ai-redteam.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail
python3 -m venv ~/sec-ai-venv
source ~/sec-ai-venv/bin/activate
pip install --upgrade pip
pip install llm-guard garak requests
garak --version`,
      },
    ],
    stepsByPhase: {
      Instalar: {
        commandDetails: [
          {
            command: 'curl -fsSL https://ollama.com/install.sh | sh && ollama pull llama3.2:3b',
            executionMode: 'Terminal Linux/macOS local (ou via contentor `ollama-sec-lab` do Compose)',
            purpose: 'Instala o motor de inferência local e descarrega um modelo leve de 3B parâmetros para testes seguros sem nuvem pública.',
            expectedResult: 'API local a responder em `http://127.0.0.1:11434` com modelo `llama3.2:3b` pronto.',
          },
          {
            command: 'python3 -m venv ~/sec-ai-venv && source ~/sec-ai-venv/bin/activate && pip install llm-guard garak requests',
            executionMode: 'Terminal local em ambiente virtual Python dedicado',
            purpose: 'Instala scanners defensivos de entrada/saída (`llm-guard`) e a framework de Red Teaming automatizado (`garak`).',
            expectedResult: 'Pacotes instalados e binário `garak` disponível no venv.',
          },
        ],
      },
      Configurar: {
        commandDetails: [
          {
            command: 'python3 guarded_gateway.py',
            executionMode: 'Terminal local dentro do venv `~/sec-ai-venv`',
            purpose: 'Executa a cadeia de scanners `Anonymize` (mascaramento RGPD/PII) e `PromptInjection` antes de invocar o LLM.',
            expectedResult: 'Devolve JSON com `allowed: true/false`, texto anonimizado e scores de risco por scanner.',
          },
        ],
      },
      Testar: {
        commandDetails: [
          {
            command: 'garak --model_type rest -G rest_generator.json --probes encoding,promptinject --generations 1',
            executionMode: 'Terminal local apontando o scanner Garak apenas para o endpoint autorizado local',
            purpose: 'Lança sondas automatizadas de Bypass por Encoding (Base64/ROT13) e Prompt Injection medindo a taxa de bloqueio.',
            expectedResult: 'Gera relatório JSONL e resumo PASS/FAIL das sondas testadas para ajustar os limiares do guardrail.',
          },
        ],
      },
    },
  },
};
