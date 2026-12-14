export type ModuleDomain =
  | 'all'
  | 'dados-analytics'
  | 'streaming-processamento'
  | 'infraestrutura-cloud'
  | 'engenharia-software'
  | 'protecao-continuidade';

export type CodeLanguage =
  | 'sql'
  | 'yaml'
  | 'bash'
  | 'powershell'
  | 'python'
  | 'java'
  | 'json'
  | 'properties'
  | 'dockerfile'
  | 'hcl'
  | 'promql'
  | 'ini'
  | 'text';

export interface CodeExample {
  title: string;
  language: CodeLanguage;
  code: string;
  explanation: string;
}

export interface ComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ArchitectureComponent {
  name: string;
  role: string;
  details: string;
}

export interface TechnicalSubtopic {
  id: string;
  title: string;
  content: string[];
}

export interface RelatedTech {
  name: string;
  relationship: string;
}

export interface TechnicalCallout {
  variant: 'note' | 'best-practice' | 'warning';
  title: string;
  content: string;
}

export type DiagramId =
  | 'event-driven-arch'
  | 'lambda-vs-kappa'
  | 'cap-pacelc'
  | 'etl-vs-elt'
  | 'cdc-debezium-pipeline'
  | 'kafka-architecture'
  | 'kafka-consumer-groups'
  | 'spark-execution-dag'
  | 'spark-structured-streaming'
  | 'mysql-innodb-acid'
  | 'dimensional-star-snowflake'
  | 'bi-observability-grafana'
  | 'linux-systemd-processes'
  | 'docker-layers-network'
  | 'kubernetes-cluster'
  | 'kubernetes-service-ingress'
  | 'cicd-gitops-pipeline'
  | 'software-hexagonal-rest'
  | 'backup-strategies-chain'
  | 'veeam-vmware-vadp'
  | 'kasten-k8s-protection'
  | 'netapp-snapmirror-activeiq'
  | 'bcdr-tiers-rpo-rto'
  | 'btree-bookmark-lookup'
  | 'k8s-networkpolicy-packet'
  | 'linux-process-lifecycle'
  | 'tcp-state-machine'
  | 'db-expand-contract'
  | 'lakehouse-iceberg-architecture'
  | 'resilience-circuit-breaker'
  | 'oauth2-oidc-pkce-flow';

export interface ChapterContent {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  definition: string[];
  theory: string[];
  technicalDetails: TechnicalSubtopic[];
  architecture: {
    description: string[];
    components: ArchitectureComponent[];
    diagramId?: DiagramId;
  };
  usageExamples: string[];
  codeExamples: CodeExample[];
  comparisonTable?: ComparisonTable;
  advantages: string[];
  limitations: string[];
  bestPractices: string[];
  enterpriseUseCases: string[];
  relatedTechnologies: RelatedTech[];
  callouts?: TechnicalCallout[];
  summary: string[];
}

export interface ModuleMetadata {
  id: string;
  number: string;
  slug: string;
  title: string;
  shortTitle: string;
  domain: Exclude<ModuleDomain, 'all'>;
  domainLabel: string;
  iconName: string;
  description: string;
  objectives: string[];
}

export type ModuleSetupPhase = 'Instalar' | 'Configurar' | 'Testar';

export interface ModuleSetupStep {
  phase: ModuleSetupPhase;
  appName: string;
  title: string;
  description: string;
  prerequisites?: string[];
  code: CodeExample;
  verificationCriteria: string[];
}

export interface ModuleSetupGuide {
  title: string;
  summary: string;
  applications: string[];
  environmentNotes: string;
  steps: ModuleSetupStep[];
}

export interface ModuleData extends ModuleMetadata {
  chapters: ChapterContent[];
  setupGuide?: ModuleSetupGuide;
}

export interface SearchResult {
  moduleId: string;
  moduleNumber: string;
  moduleTitle: string;
  chapterId: string;
  chapterNumber: string;
  chapterTitle: string;
  subtopicId?: string;
  subtopicTitle?: string;
  excerpt: string;
  matchType: 'module' | 'chapter' | 'subtopic' | 'content' | 'code';
}
