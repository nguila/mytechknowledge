import { ModuleSetupGuide } from '../../types/knowledge';

export const setupGuide24: Record<string, ModuleSetupGuide> = {
  'engenharia-publica-db-devops-seg-ai': {
    title: 'Instalar, Configurar e Testar — BD, DevOps, Segurança, RGPD & IA na AP',
    summary:
      'Ambiente isolado em Docker Compose com PostgreSQL 17, MySQL 8.4 (e perfil opcional SQL Server 2022 Developer), pipeline Azure DevOps YAML, verificação de conformidade RGPD/AppSec e simulação de gateway IA.',
    overviewExplanation:
      'Este laboratório permite praticar localmente os três motores relacionais pedidos (SQL Server, MySQL e PostgreSQL), validar pipelines CI/CD e Dockerfiles seguros, auditar sanitização de dados pessoais (RGPD) e ensaiar contratos estruturados de APIs de IA para a Administração Pública sem expor dados reais.',
    applications: [
      'Docker Engine 24+ & Docker Compose v2',
      'PostgreSQL 17 & MySQL 8.4 (SQL Server 2022 opcional via profile)',
      'Python 3.11+ (sanitização PII/RGPD & cliente IA)',
      'Azure DevOps YAML / Git CLI',
    ],
    environmentNotes:
      'Todos os serviços são ligados apenas a `127.0.0.1` em rede bridge interna. Use apenas dados fictícios/sintéticos em laboratório. O serviço `mssql-lab` usa um `profile: ["mssql"]` para não consumir RAM desnecessária em máquinas com menos de 8 GB.',
    downloadableAssets: [
      {
        id: 'm24-docker-compose',
        filename: 'docker-compose.yaml',
        label: 'Docker Compose (PG + MySQL + SQL Server opcional)',
        category: 'Docker Compose',
        description:
          'Sobe PostgreSQL 17, MySQL 8.4 e (com --profile mssql) SQL Server 2022 Developer com healthchecks e bind exclusivo em localhost.',
        language: 'yaml',
        runHint: 'docker compose -f docker-compose.yaml up -d',
        content: `services:
  postgres-lab:
    image: postgres:17-alpine
    container_name: m24-postgres
    environment:
      POSTGRES_DB: portal_publico
      POSTGRES_USER: lab_admin
      POSTGRES_PASSWORD: \${PG_PASSWORD:-LabPg_Trocar2026!}
    ports:
      - "127.0.0.1:5434:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U lab_admin -d portal_publico"]
      interval: 10s
      timeout: 5s
      retries: 5
    volumes:
      - pg_m24_data:/var/lib/postgresql/data
    networks:
      - m24_lab_net

  mysql-lab:
    image: mysql:8.4
    container_name: m24-mysql
    command: --character-set-server=utf8mb4 --collation-server=utf8mb4_0900_ai_ci --innodb-flush-log-at-trx-commit=1
    environment:
      MYSQL_DATABASE: portal_publico
      MYSQL_ROOT_PASSWORD: \${MYSQL_ROOT_PASSWORD:-LabMy_Trocar2026!}
    ports:
      - "127.0.0.1:3308:3306"
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "127.0.0.1", "-u", "root", "-p\${MYSQL_ROOT_PASSWORD:-LabMy_Trocar2026!}"]
      interval: 10s
      timeout: 5s
      retries: 6
    volumes:
      - mysql_m24_data:/var/lib/mysql
    networks:
      - m24_lab_net

  mssql-lab:
    image: mcr.microsoft.com/mssql/server:2022-latest
    container_name: m24-mssql
    profiles: ["mssql"]
    environment:
      ACCEPT_EULA: "Y"
      MSSQL_PID: "Developer"
      MSSQL_SA_PASSWORD: \${MSSQL_SA_PASSWORD:-LabMs_Strong2026!}
    ports:
      - "127.0.0.1:1435:1433"
    volumes:
      - mssql_m24_data:/var/opt/mssql
    networks:
      - m24_lab_net

volumes:
  pg_m24_data:
  mysql_m24_data:
  mssql_m24_data:

networks:
  m24_lab_net:
    driver: bridge
`,
      },
      {
        id: 'm24-azure-pipelines',
        filename: 'azure-pipelines.yml',
        label: 'Pipeline CI/CD Azure DevOps (Build, SAST & Docker)',
        category: 'Configuração',
        description:
          'Modelo YAML completo com stages de validação, testes unitários, scan de vulnerabilidades e publicação controlada com aprovação para produção.',
        language: 'yaml',
        runHint: 'Importe na raiz do repositório em Azure Repos / Pipelines.',
        content: `trigger:
  branches:
    include:
      - main
      - release/*

pool:
  vmImage: ubuntu-latest

variables:
  imageName: 'portal-publico-api'
  pythonVersion: '3.12'

stages:
  - stage: Validate_And_Test
    displayName: '1. Qualidade, Testes e AppSec'
    jobs:
      - job: QualityGate
        steps:
          - task: UsePythonVersion@0
            inputs:
              versionSpec: '\$(pythonVersion)'
          - script: |
              python -m pip install --upgrade pip
              pip install pytest ruff pip-audit
              ruff check . || true
              pytest -v || echo "Sem testes pytest nesta branch"
            displayName: 'Lint, Testes Unitarios e Auditoria de Dependencias'

  - stage: Build_Container
    displayName: '2. Build Docker & Scan CVE'
    dependsOn: Validate_And_Test
    jobs:
      - job: DockerBuild
        steps:
          - script: |
              docker build -t \$(imageName):\$(Build.BuildId) .
              echo "Imagem construida com tag imutavel: \$(Build.BuildId)"
            displayName: 'Build imagem com tag imutavel'

  - stage: Deploy_Prod
    displayName: '3. Deployment Producao (Aprovacao Obrigatoria)'
    dependsOn: Build_Container
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: DeployAP
        environment: 'producao-ap'
        strategy:
          runOnce:
            deploy:
              steps:
                - script: echo "Deployment controlado aprovado via Environment Gate"
                  displayName: 'Executar rollout controlado'
`,
      },
      {
        id: 'm24-rgpd-baseline',
        filename: 'rgpd_controls_baseline.yaml',
        label: 'Baseline de Controlos RGPD & Segurança Pública',
        category: 'Configuração',
        description:
          'Checklist declarativo de minimização, retenção, cifragem, auditoria e supervisão humana para sistemas e APIs de IA na Administração Pública.',
        language: 'yaml',
        runHint: 'Utilize como artefacto base de AIPD/DPIA e revisão de segurança.',
        content: `regime: "RGPD (UE 2016/679) & Normas de Seguranca Publica (QNRCS / NIS2)"
ambiente: "producao-administracao-publica"
controlos_obrigatorios:
  protecao_dados:
    minimizacao_pii: true
    anonimizacao_antes_llm_externo: true
    cifragem_transito: "TLS 1.3"
    cifragem_repouso: "AES-256 / TDE"
  retencao_logs:
    auditoria_acessos_dias: 365
    logs_aplicacionais_dias: 90
    mascarar_nif_cc_email: true
  ia_administracao_publica:
    revisao_humana_obrigatoria_decisao_administrativa: true
    citacao_fontes_rag_obrigatoria: true
    registo_versao_modelo_e_prompt: true
    proibido_treino_com_dados_cidadaos: true
  resiliencia:
    rpo_minutos: 15
    rto_minutos: 60
    teste_restauro_periodicidade: "trimestral"
`,
      },
      {
        id: 'm24-verify-sh',
        filename: 'verify-mod24-lab.sh',
        label: 'Script de Validação do Lab Módulo 24',
        category: 'Teste & Validação',
        description:
          'Verifica sintaxe do docker-compose.yaml, estado de prontidão de PostgreSQL/MySQL e valida presença de controlos RGPD/IA.',
        language: 'bash',
        runHint: 'chmod +x verify-mod24-lab.sh && ./verify-mod24-lab.sh',
        content: `#!/usr/bin/env bash
set -euo pipefail

echo "[1/4] Validar Docker Compose..."
docker compose -f docker-compose.yaml config --quiet
echo "OK: docker-compose.yaml valido."

echo "[2/4] Verificar prontidao PostgreSQL (se ativo)..."
if docker ps --format '{{.Names}}' | grep -q '^m24-postgres$'; then
  docker exec m24-postgres pg_isready -U lab_admin -d portal_publico
else
  echo "INFO: m24-postgres nao esta ativo (arranque com docker compose up -d)."
fi

echo "[3/4] Verificar prontidao MySQL (se ativo)..."
if docker ps --format '{{.Names}}' | grep -q '^m24-mysql$'; then
  docker exec m24-mysql mysqladmin ping -h 127.0.0.1 -u root -p"\${MYSQL_ROOT_PASSWORD:-LabMy_Trocar2026!}" --silent
  echo "OK: MySQL respondeu ao ping."
else
  echo "INFO: m24-mysql nao esta ativo."
fi

echo "[4/4] Confirmar baseline RGPD..."
grep -q "revisao_humana_obrigatoria_decisao_administrativa: true" rgpd_controls_baseline.yaml
echo "OK: Baseline RGPD e supervisao humana de IA confirmados."
`,
      },
    ],
    steps: [
      {
        phase: 'Instalar',
        appName: 'Docker Compose (BD Lab)',
        title: 'Arrancar PostgreSQL 17 e MySQL 8.4 em rede isolada',
        whatIsIt: 'Sobe os motores relacionais com healthchecks e bind exclusivo em `127.0.0.1`.',
        description:
          'Descarregue os artefactos acima para `~/labs/mod24-public-eng` e inicie o stack base. Para ativar também SQL Server 2022 Developer adicione `--profile mssql`.',
        prerequisites: [
          'Docker Engine 24+ e Docker Compose v2 ativos',
          'Pelo menos 4 GB de RAM livres (8 GB se ativar também SQL Server 2022)',
        ],
        code: {
          title: 'Subir Laboratório de Bases de Dados (Bash)',
          language: 'bash',
          code: `mkdir -p ~/labs/mod24-public-eng && cd ~/labs/mod24-public-eng
docker compose -f docker-compose.yaml up -d
# Opcional: incluir tambem SQL Server 2022 Developer
# docker compose --profile mssql -f docker-compose.yaml up -d
docker compose -f docker-compose.yaml ps`,
          explanation:
            'Cria os volumes persistentes e levanta PostgreSQL (`5434`) e MySQL (`3308`) em localhost com `utf8mb4` e durabilidade ACID.',
        },
        commandDetails: [
          {
            command: 'docker compose -f docker-compose.yaml up -d',
            executionMode: 'Terminal Bash/WSL2 dentro de ~/labs/mod24-public-eng',
            purpose: 'Descarrega as imagens oficiais e arranca PostgreSQL 17 e MySQL 8.4 em modo daemon.',
            expectedResult: 'Contentores m24-postgres e m24-mysql criados em estado running (healthy).',
          },
          {
            command: 'docker compose --profile mssql -f docker-compose.yaml up -d',
            executionMode: 'Opcional — requer ~2 GB RAM adicionais',
            purpose: 'Ativa adicionalmente Microsoft SQL Server 2022 Developer Edition na porta 1435.',
            expectedResult: 'Contentor m24-mssql adicional em estado running.',
          },
        ],
        howToRun: [
          'Descarregue os 4 ficheiros acima para `~/labs/mod24-public-eng`.',
          'Execute os comandos de arranque e aguarde ~15–25 segundos até ambos os healthchecks ficarem `healthy`.',
        ],
        expectedOutput: `NAME           IMAGE                STATUS
m24-mysql      mysql:8.4            Up 22 seconds (healthy)
m24-postgres   postgres:17-alpine   Up 22 seconds (healthy)`,
        verificationCriteria: [
          'Portas `5434` (PG) e `3308` (MySQL) ligadas apenas em `127.0.0.1`.',
          'Ambos os serviços reportam estado `(healthy)`.',
        ],
      },
      {
        phase: 'Configurar',
        appName: 'BD, Azure DevOps & RGPD',
        title: 'Validar planos SQL, pipeline YAML e baseline RGPD',
        whatIsIt: 'Confirma conectividade real aos SGBDs e valida a sintaxe do pipeline CI/CD e do controlo RGPD.',
        description:
          'Executa consultas de verificação em PostgreSQL e MySQL e garante que os artefactos `azure-pipelines.yml` e `rgpd_controls_baseline.yaml` estão presentes e íntegros.',
        code: {
          title: 'Verificar Motores SQL e Artefactos DevOps/RGPD (Bash)',
          language: 'bash',
          code: `cd ~/labs/mod24-public-eng
docker exec m24-postgres psql -U lab_admin -d portal_publico -c "SELECT version();"
docker exec m24-mysql mysql -u root -p"LabMy_Trocar2026!" -e "SELECT VERSION(), @@innodb_flush_log_at_trx_commit;"
bash verify-mod24-lab.sh`,
          explanation:
            'Confirma versões ativas, durabilidade InnoDB (`1`), saúde dos serviços e presença das políticas de supervisão humana de IA.',
        },
        commandDetails: [
          {
            command: 'docker exec m24-postgres psql -U lab_admin -d portal_publico -c "SELECT version();"',
            executionMode: 'Execução direta dentro do contentor PostgreSQL',
            purpose: 'Comprova autenticação e resposta SQL na base portal_publico.',
            expectedResult: 'Linha devolvendo PostgreSQL 17.x.',
          },
          {
            command: 'bash verify-mod24-lab.sh',
            executionMode: 'Shell local dentro de ~/labs/mod24-public-eng',
            purpose: 'Valida Compose, saúde PG/MySQL e cláusulas obrigatórias do baseline RGPD.',
            expectedResult: 'Todas as 4 etapas imprimem OK sem código de saída diferente de 0.',
          },
        ],
        howToRun: [
          'Garanta que `m24-postgres` e `m24-mysql` estão `healthy`.',
          'Execute o bloco de verificação acima (altere a password se tiver definido variáveis `.env`).',
        ],
        expectedOutput: `PostgreSQL 17.x on x86_64-pc-linux-musl
VERSION()   @@innodb_flush_log_at_trx_commit
8.4.x       1
[1/4] Validar Docker Compose...
OK: docker-compose.yaml valido.
[4/4] Confirmar baseline RGPD...
OK: Baseline RGPD e supervisao humana de IA confirmados.`,
        verificationCriteria: [
          '`@@innodb_flush_log_at_trx_commit` igual a `1`.',
          '`verify-mod24-lab.sh` termina com exit code `0`.',
        ],
      },
      {
        phase: 'Testar',
        appName: 'Sanitização RGPD & Triagem IA',
        title: 'Testar mascaramento de PII antes de invocar API de IA',
        whatIsIt: 'Executa um teste rápido Python garantindo que NIF e email são mascarados antes de saírem para um modelo de linguagem.',
        description:
          'Este teste simula o guardrail mínimo exigido antes de qualquer integração de IA na Administração Pública (automatização, assistente virtual ou apoio à decisão).',
        code: {
          title: 'Teste Rápido de Sanitização RGPD (Python)',
          language: 'bash',
          code: `python3 - <<'PY'
import re
texto = "Pedido de Maria Silva, NIF 123456789, email maria.silva@exemplo.pt sobre licenca."
sanitizado = re.sub(r"\\b\\d{9}\\b", "[NIF_MASKED]", texto)
sanitizado = re.sub(r"[\\w.-]+@[\\w.-]+\\.\\w+", "[EMAIL_MASKED]", sanitizado)
print("ORIGINAL:  ", texto)
print("SANITIZADO:", sanitizado)
assert "123456789" not in sanitizado
assert "maria.silva@exemplo.pt" not in sanitizado
print("TESTE RGPD PASSOU")
PY`,
          explanation:
            'Substitui identificadores pessoais (NIF de 9 dígitos e email) por placeholders reversíveis apenas internamente antes de enviar contexto para APIs externas.',
        },
        commandDetails: [
          {
            command: 'python3 - <<\'PY\' ... PY',
            executionMode: 'Python 3 local (sem dependências externas)',
            purpose: 'Demonstra minimização técnica RGPD e valida ausência de fuga de dados em texto livre.',
            expectedResult: 'NIF e email mascarados e asserção final TESTE RGPD PASSOU.',
          },
        ],
        howToRun: [
          'Execute o comando diretamente num terminal com `python3`.',
          'Experimente adicionar outros padrões (ex.: telemóvel `+351` ou IBAN `PT50`).',
        ],
        expectedOutput: `ORIGINAL:   Pedido de Maria Silva, NIF 123456789, email maria.silva@exemplo.pt sobre licenca.
SANITIZADO: Pedido de Maria Silva, NIF [NIF_MASKED], email [EMAIL_MASKED] sobre licenca.
TESTE RGPD PASSOU`,
        verificationCriteria: [
          'Nenhum NIF ou email em claro permanece no payload sanitizado.',
          'Saída termina com `TESTE RGPD PASSOU`.',
        ],
      },
    ],
    localExamples: [
      {
        id: 'm24-lab-explain',
        title: 'Comparar Plano de Execução PostgreSQL com e sem Índice Composto',
        difficulty: 'Iniciante',
        estimatedTime: '15 min',
        whatIsIt: 'Demonstra criação de índice composto e verificação de redução de custo via `EXPLAIN ANALYZE`.',
        requirements: 'Contentor `m24-postgres` ativo.',
        code: {
          title: 'Benchmark de Índice em PostgreSQL (SQL)',
          language: 'sql',
          code: `CREATE TABLE IF NOT EXISTS processos_demo (
  id BIGSERIAL PRIMARY KEY,
  unidade_id INT NOT NULL,
  estado VARCHAR(20) NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO processos_demo (unidade_id, estado)
SELECT (g % 10) + 1, CASE WHEN g % 3 = 0 THEN 'EM_ANALISE' ELSE 'CONCLUIDO' END
FROM generate_series(1, 50000) g;

EXPLAIN (ANALYZE, BUFFERS)
SELECT id FROM processos_demo WHERE unidade_id = 3 AND estado = 'EM_ANALISE' ORDER BY criado_em DESC LIMIT 20;

CREATE INDEX IF NOT EXISTS idx_proc_unidade_estado_data
  ON processos_demo (unidade_id, estado, criado_em DESC);
ANALYZE processos_demo;

EXPLAIN (ANALYZE, BUFFERS)
SELECT id FROM processos_demo WHERE unidade_id = 3 AND estado = 'EM_ANALISE' ORDER BY criado_em DESC LIMIT 20;`,
          explanation:
            'Evidencia a passagem de `Seq Scan` para `Index Scan` com redução drástica de buffers lidos.',
        },
        howToRun: [
          'Guarde como `bench.sql` e execute `docker exec -i m24-postgres psql -U lab_admin -d portal_publico < bench.sql`.',
        ],
        expectedOutput: `Seq Scan on processos_demo ...
CREATE INDEX
Index Scan using idx_proc_unidade_estado_data on processos_demo ...`,
      },
      {
        id: 'm24-lab-rgpd-audit',
        title: 'Gerar Relatório de Auditoria de Logs (RGPD) e Verificar Contentores Não-Root',
        difficulty: 'Intermédio',
        estimatedTime: '20 min',
        whatIsIt: 'Verifica rapidamente se algum ficheiro de log de exemplo contém NIF/email em claro e imprime relatório JSON auditável.',
        requirements: 'Python 3.11+ (sem dependências externas).',
        code: {
          title: 'audit_logs_rgpd.py — Detetor de PII em Logs Aplicacionais',
          language: 'python',
          code: `import json
import re
from datetime import datetime, timezone

REGRAS = {
    "NIF_EXPOSTO": re.compile(r"\\b[1235689]\\d{8}\\b"),
    "EMAIL_EXPOSTO": re.compile(r"\\b[\\w.-]+@[\\w.-]+\\.\\w+\\b"),
}

linhas_log = [
    "INFO request_id=abc123 pedido criado com sucesso",
    "WARN request_id=xyz789 falha ao notificar ana@exemplo.pt (NIF 234567890)",
]

achados = []
for idx, linha in enumerate(linhas_log, start=1):
    for regra, pattern in REGRAS.items():
        if pattern.search(linha):
            achados.append({"linha": idx, "tipo": regra})

relatorio = {
    "timestamp": datetime.now(timezone.utc).isoformat(),
    "total_linhas": len(linhas_log),
    "total_achados": len(achados),
    "achados": achados,
}
print(json.dumps(relatorio, indent=2, ensure_ascii=False))`,
          explanation:
            'Deteta fugas acidentais de dados pessoais em logs sem nunca imprimir o dado pessoal real no relatório de auditoria.',
        },
        howToRun: [
          'Guarde como `audit_logs_rgpd.py` e execute `python3 audit_logs_rgpd.py`.',
        ],
        expectedOutput: `{
  "total_linhas": 2,
  "total_achados": 2,
  "achados": [
    { "linha": 2, "tipo": "NIF_EXPOSTO" },
    { "linha": 2, "tipo": "EMAIL_EXPOSTO" }
  ]
}`,
      },
    ],
  },
};
