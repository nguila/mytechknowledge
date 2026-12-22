import { ModuleToolsGuide } from '../../types/knowledge';

export const TOOLS_GUIDE_24: Record<string, ModuleToolsGuide> = {
  'engenharia-publica-db-devops-seg-ai': {
    title: 'Ferramentas Essenciais — BD, DevOps, Virtualização, Segurança & IA na AP',
    subtitle:
      'Referência prática das ferramentas utilizadas em engenharia, manutenção e modernização de sistemas na Administração Pública.',
    overviewExplanation:
      'Agrupa os utilitários chave para administrar SQL Server, MySQL e PostgreSQL, automatizar CI/CD em Azure DevOps, contentorizar com Docker, gerir VMs Hyper-V/Linux/Windows Server e auditar segurança/RGPD e APIs de IA.',
    tools: [
      {
        id: 'm24-db-engines',
        name: 'SQL Server, MySQL & PostgreSQL Admin Suite',
        tagline: 'Ferramentas nativas de administração, tuning de planos de execução e backups verificados.',
        category: 'Bases de Dados Relacionais',
        badge: 'SSMS · MySQL 8.4 · psql / pgBackRest',
        whatIsIt:
          'Cada motor possui ferramentas oficiais de observabilidade e manutenção: **Query Store / SQL Server Agent / SSMS** no SQL Server, **Performance Schema / XtraBackup** no MySQL e **pg_stat_statements / pgBackRest** no PostgreSQL.',
        overviewParagraphs: [
          'Em ambientes multi-motor, uniformize métricas críticas: latência P95 de queries, deadlocks, lag de replicação, uso de buffer pool e tempo real de restauro (RTO medido).',
        ],
        howItWorks: [
          {
            title: 'Inspeção de Planos & Query Store',
            role: 'Identifica regressions de planos, Table Scans e key lookups.',
            details: 'SQL Server: Query Store | MySQL: EXPLAIN ANALYZE | PG: EXPLAIN (ANALYZE, BUFFERS).',
          },
          {
            title: 'Migrações Versionadas (Expand/Contract)',
            role: 'Evolução rastreável de schemas sem downtime.',
            details: 'Flyway, Liquibase, DbUp ou EF Core Migrations integrados no pipeline CI/CD.',
          },
        ],
        comparisonTable: {
          title: 'Matriz de Manutenção: SQL Server vs. MySQL vs. PostgreSQL',
          headers: ['Aspeto', 'SQL Server', 'MySQL (InnoDB)', 'PostgreSQL'],
          rows: [
            ['Leitura sem bloquear escrita', 'RCSI', 'MVCC nativo', 'MVCC nativo'],
            ['Backup físico / PITR', 'FULL + DIFF + LOG', 'XtraBackup + Binlog', 'pgBackRest / WAL'],
            ['Top queries lentas', 'Query Store / DMVs', 'performance_schema', 'pg_stat_statements'],
            ['Integridade & manutenção', 'DBCC CHECKDB + Stats', 'mysqlcheck / OPTIMIZE', 'Autovacuum / ANALYZE'],
          ],
        },
        installAndUsageSteps: [
          {
            phase: 'Instalar',
            appName: 'Clientes SQL & Ferramentas CLI',
            title: 'Verificar clientes de linha de comandos (psql, mysql, sqlcmd)',
            whatIsIt: 'Confirma presença dos utilitários de administração local ou via contentor.',
            description: 'Pode executar via Docker sem instalar clientes pesados no anfitrião.',
            code: {
              title: 'Inspeção rápida de clientes (Bash)',
              language: 'bash',
              code: `command -v psql || echo "Use docker exec m24-postgres psql"
command -v mysql || echo "Use docker exec m24-mysql mysql"
docker --version`,
              explanation: 'Permite usar clientes locais ou encapsulados em contentores oficiais.',
            },
            howToRun: ['Execute no terminal Linux/WSL2/macOS.'],
            expectedOutput: `Docker version 27.x`,
            verificationCriteria: ['Acesso CLI funcional ao motor pretendido.'],
          },
        ],
        defensiveCountermeasures: [
          {
            title: 'Privilégio Mínimo por Aplicação',
            description:
              'Nunca ligue aplicações web com `sa`, `root` ou `postgres`. Separe conta de migração DDL da conta runtime CRUD.',
          },
          {
            title: 'Testes Trimestrais de Restauro',
            description:
              'Restaure backups em ambiente isolado e registe o hash e o tempo real medido (RTO).',
          },
        ],
      },
      {
        id: 'm24-devops-infra',
        name: 'Azure DevOps, Docker & Hyper-V / Server Ops',
        tagline: 'Orquestração de código, builds imutáveis, virtualização Hyper-V e hardening Linux/Windows Server.',
        category: 'DevOps & Infraestrutura',
        badge: 'Azure Pipelines · Docker · Hyper-V · systemd/IIS',
        whatIsIt:
          'Combina controlo de versões e CI/CD em **Azure DevOps** com contentorização **Docker**, gestão de máquinas virtuais **Hyper-V** e deployment previsível em **Linux (systemd/Nginx)** e **Windows Server (IIS/PowerShell)**.',
        overviewParagraphs: [
          'Padronize ambientes usando código declarativo (YAML, Dockerfiles multi-stage, scripts PowerShell/Bash idempotentes) para eliminar discrepâncias entre Desenvolvimento, Qualidade e Produção.',
        ],
        howItWorks: [
          {
            title: 'Azure Repos & Pipelines YAML',
            role: 'Branch policies, PR reviews, build, testes e deployment com aprovação.',
            details: 'Segredos mantidos em Variable Groups/Key Vault, nunca em texto claro.',
          },
          {
            title: 'Hyper-V & Gestão de VMs',
            role: 'Isolamento de workloads legados e novos servidores Linux/Windows.',
            details: 'VMs Gen 2, Dynamic Memory controlada, VLANs segregadas e snapshots curtos pré-patch.',
          },
        ],
        installAndUsageSteps: [
          {
            phase: 'Configurar',
            appName: 'Docker Hardening & Hyper-V Check',
            title: 'Validar imagem não-root e inventário Hyper-V',
            whatIsIt: 'Verifica boas práticas de execução segura em contentor e estado das VMs.',
            description: 'Execute os comandos respetivos em Linux (Docker) ou Windows Server (Hyper-V PowerShell).',
            code: {
              title: 'Auditoria Rápida Docker / Hyper-V',
              language: 'powershell',
              code: `# Windows Server / Hyper-V (executar como Administrador)
Get-VM | Select-Object Name, State, CPUUsage, MemoryAssigned, Uptime
Get-VMSwitch | Select-Object Name, SwitchType`,
              explanation: 'Mostra rapidamente estado, alocação de RAM e switches virtuais configurados no host Hyper-V.',
            },
            howToRun: ['Execute em PowerShell elevado num host Hyper-V.'],
            expectedOutput: `Name          State   CPUUsage MemoryAssigned Uptime
VM-API-PROD   Running 8        4294967296     14.03:12:41`,
            verificationCriteria: ['VMs críticas em estado Running e ligadas ao vSwitch correto.'],
          },
        ],
        defensiveCountermeasures: [
          {
            title: 'Evitar Checkpoints Permanentes em Produção',
            description:
              'Checkpoints/snapshots Hyper-V não substituem backups (Veeam/Windows Backup) e degradam I/O se ficarem abertos semanas.',
          },
          {
            title: 'Contentores Sem Privilégios',
            description:
              'Corra sempre serviços Docker com utilizador não-root, imagens pinadas por versão e scan Trivy antes do deploy.',
          },
        ],
      },
      {
        id: 'm24-rgpd-ai-governance',
        name: 'AppSec, RGPD & AI Gateway na Administração Pública',
        tagline: 'Mitigação OWASP, controlos RGPD/NIS2 e integração auditável de APIs de IA.',
        category: 'Segurança, Conformidade & IA',
        badge: 'OWASP · RGPD · RAG · Human-in-the-Loop',
        whatIsIt:
          'Garante que integrações de IA para **automatização de processos**, **assistentes virtuais**, **apoio à decisão** e **análise preditiva** cumprem requisitos legais e de cibersegurança do setor público.',
        overviewParagraphs: [
          'Toda a interação com APIs de IA deve passar por um gateway interno que aplique mascaramento PII, registo de auditoria imutável, controlo de custos/rate-limit e marcação clara de conteúdo gerado por IA.',
        ],
        howItWorks: [
          {
            title: 'Camada DLP / Sanitização RGPD',
            role: 'Deteta e mascara NIF, CC, NISS, IBAN e emails antes de enviar prompts.',
            details: 'Impede fuga acidental de dados pessoais para fornecedores externos.',
          },
          {
            title: 'Supervisão Humana & Citabilidade',
            role: 'RAG obrigatório com citação da norma/documento e revisão em decisões administrativas.',
            details: 'Garante fundamentação legal e combate alucinações.',
          },
        ],
        installAndUsageSteps: [
          {
            phase: 'Testar',
            appName: 'Auditoria Estática de Segredos e Dependências',
            title: 'Validar ausência de segredos e CVEs conhecidas',
            whatIsIt: 'Verifica dependências Python e procura padrões de risco antes de publicar.',
            description: 'Integre no pipeline Azure DevOps como quality gate bloqueante para severidade crítica.',
            code: {
              title: 'Scan Rápido de Dependências (Bash)',
              language: 'bash',
              code: `pip install --quiet pip-audit
pip-audit || echo "Verifique CVEs reportadas antes de promover para producao"`,
              explanation: 'Identifica pacotes Python com vulnerabilidades públicas conhecidas (OSV/CVE).',
            },
            howToRun: ['Execute dentro do ambiente virtual do projeto antes de criar Pull Request.'],
            expectedOutput: `No known vulnerabilities found`,
            verificationCriteria: ['Zero vulnerabilidades High/Critical sem plano de mitigação registado.'],
          },
        ],
        defensiveCountermeasures: [
          {
            title: 'Nunca Automatizar Decisões com Efeito Jurídico Sem Revisão Humana',
            description:
              'Art. 22.º do RGPD: decisões com impacto significativo sobre cidadãos exigem intervenção humana, explicabilidade e possibilidade de contestação.',
          },
        ],
      },
    ],
  },
};
