import { ChapterEnrichmentMap } from './types';

export const enrichModernCallouts: ChapterEnrichmentMap = {
  'mod01-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'best-practice',
        title: 'Dia a Dia Profissional: Table Formats Abertos (Iceberg / Delta)',
        content:
          'Em plataformas modernas, evite acoplar tabelas críticas ao formato proprietário de um único motor: usar Apache Iceberg ou Delta Lake sobre Object Storage garante transações ACID, Time Travel e leitura simultânea por Spark, Trino, DuckDB e Snowflake.',
      },
    ],
  },
  'mod02-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'warning',
        title: 'Armadilha Real: Pipelines Sem Idempotência',
        content:
          'Reexecutar um pipeline de ingestão após uma falha de rede nunca pode duplicar registos. Desenhe sempre cargas com `MERGE`/upsert ou substituição atómica por partição de data (`INSERT OVERWRITE` / `DELETE+INSERT`).',
      },
    ],
  },
  'mod03-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'note',
        title: 'Padrão Atual: Kafka em Modo KRaft sem ZooKeeper',
        content:
          'Desde o Kafka 3.3+ (e obrigatório no Kafka 4.0), novos clusters usam exclusivamente KRaft. Isto elimina a gestão de um cluster ZooKeeper separado, simplifica upgrades e acelera a recuperação de partições.',
      },
    ],
  },
  'mod04-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'best-practice',
        title: 'Antes de Subir um Cluster Spark: Avalie a Escala Real',
        content:
          'Se o dataset tem dezenas de GB e cabe num servidor único moderno, motores single-node vetorizados como DuckDB ou Polars executam muitas vezes em segundos e sem overhead de arranque de cluster.',
      },
    ],
  },
  'mod05-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'warning',
        title: 'Cuidado em Produção: Migrações e Índices Bloqueantes',
        content:
          'Nunca crie um índice padrão nem altere tipos de coluna numa tabela quente em horário laboral sem `CONCURRENTLY` (PostgreSQL) ou `ALGORITHM=INPLACE` (MySQL) — o lock de metadados pode bloquear toda a API.',
      },
    ],
  },
  'mod06-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'best-practice',
        title: 'Governança de Métricas com Camada Semântica',
        content:
          'Centralize definições de KPIs (ex.: Margem Líquida, Churn Mensal) na camada Gold / Semântica em vez de cada analista recriar fórmulas diferentes nos seus relatórios locais.',
      },
    ],
  },
  'mod07-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'warning',
        title: 'Explosão de Cardinalidade em Observabilidade',
        content:
          'Nunca coloque IDs de utilizador, URLs completas com query strings ou UUIDs de pedido como labels em métricas Prometheus — envie esses detalhes para logs estruturados e Traces OpenTelemetry ligados por Trace ID.',
      },
    ],
  },
  'mod08-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'best-practice',
        title: 'Diagnóstico Rápido em Incidentes Linux',
        content:
          'Antes de reiniciar um serviço que falhou, capture o estado real com `systemctl status`, `journalctl -u <servico> -n 100`, `ss -tulnp` e `df -h` — reiniciar primeiro destrói muitas vezes a pista da causa raiz.',
      },
    ],
  },
  'mod09-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'warning',
        title: 'Segurança Base em Contentores',
        content:
          'Contentores a correr como `root` ou com imagens `:latest` não verificadas são risco imediato em produção: utilize sempre multi-stage builds, `USER` não-privilegiado, digests/tags fixas e scan Trivy antes do push.',
      },
    ],
  },
  'mod10-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'best-practice',
        title: 'Checklist de Resiliência por Deployment Kubernetes',
        content:
          'Em produção, todo Deployment crítico deve definir `requests/limits` realistas, `readinessProbe`, `livenessProbe`, `PodDisruptionBudget` e `NetworkPolicy` restritiva por omissão.',
      },
    ],
  },
  'mod11-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'best-practice',
        title: 'Adeus Chaves Estáticas nos Pipelines CI/CD',
        content:
          'Configure federação OIDC entre GitHub Actions / GitLab CI e a Cloud (AWS/Azure/GCP) para emitir credenciais efémeras por execução em vez de guardar Access Keys permanentes em secrets de repositório.',
      },
    ],
  },
  'mod12-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'note',
        title: 'Testes Reais com Testcontainers e Contract Testing',
        content:
          'Em equipas de backend atuais, substituir bases de dados H2/SQLite em memória por contentores PostgreSQL/Kafka reais via Testcontainers no CI evita bugs subtis de dialeto SQL e serialização antes do deploy.',
      },
    ],
  },
  'mod14-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'warning',
        title: 'Isolamento de Consola de Gestão (Veeam / vCenter / ONTAP)',
        content:
          'Nunca junte o servidor de backup ou as interfaces de administração de storage ao domínio Active Directory corporativo nem partilhe passwords entre produção e plano de recuperação.',
      },
    ],
  },
  'mod15-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'best-practice',
        title: 'Replicação Não É Backup Imutável',
        content:
          'Storage snapshots replicados de forma contínua propagam também ficheiros encriptados ou apagados por um atacante; combine sempre replicação para RTO baixo com cópias imutáveis WORM fora de linha para recuperação limpa.',
      },
    ],
  },
  'ai-sec-cap01': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'best-practice',
        title: 'Human-in-the-Loop em Automação SOC Assistida por IA',
        content:
          'Use LLMs e agentes para resumir incidentes, gerar queries KQL e enriquecer alertas em segundos, mas exija aprovação humana determinística antes de executar ações destrutivas (desligar contas críticas ou alterar firewalls globais).',
      },
    ],
  },
  'ai-sec-cap07': {
    extraSubtopics: [],
    extraCodeExamples: [],
    callouts: [
      {
        variant: 'warning',
        title: 'Prazos e Obrigações Reais: EU AI Act + RGPD + NIS2',
        content:
          'Submeter dados de cidadãos, código proprietário ou documentos internos a APIs públicas de IA sem acordo Zero Data Retention (ZDR) e DPIA configura incidente de fuga de dados e risco regulatório direto.',
      },
    ],
  },
};
