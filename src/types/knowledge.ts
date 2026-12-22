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
  | 'oauth2-oidc-pkce-flow'
  | 'star-methodology-flow'
  | 'competencies-differentiation'
  | 'ai-secops-pipeline'
  | 'llm-owasp-guardrails'
  | 'ai-threat-defense-overview'
  | 'soc-incident-lifecycle'
  | 'isms-iso27001-pdca'
  | 'microsoft-hybrid-sec-arch'
  | 'm365-defender-entra-intune'
  | 'entra-zero-trust-pim'
  | 'vuln-tvm-pentest-cycle'
  | 'bcdr-clean-room-recovery'
  | 'ai-agentic-mcp-threats'
  | 'artex-agentic-pentest'
  | 'detection-lifecycle-dac'
  | 'mitre-siem-telemetry'
  | 'ai-product-hub-platform'
  | 'ai-first-engineering-loop'
  | 'n8n-automation-architecture'
  | 'soar-cyber-automation-flow'
  | 'mlops-lifecycle-pipeline'
  | 'mlops-feature-serving-drift'
  | 'agent-soc-multiagent-arch'
  | 'agent-soc-security-eval';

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

export interface SetupCommandDetail {
  command: string;
  executionMode: string;
  purpose: string;
  expectedResult: string;
}

export interface DownloadableLabAsset {
  id: string;
  filename: string;
  label: string;
  category:
    | 'Docker Compose'
    | 'Script Instalação'
    | 'Configuração'
    | 'Teste & Validação'
    | 'Ferramenta / CLI';
  description: string;
  language: CodeLanguage;
  content: string;
  runHint: string;
}

export interface ModuleSetupStep {
  phase: ModuleSetupPhase;
  appName: string;
  title: string;
  whatIsIt: string;
  description: string;
  prerequisites?: string[];
  code: CodeExample;
  commandDetails?: SetupCommandDetail[];
  howToRun: string[];
  expectedOutput: string;
  verificationCriteria: string[];
}

export interface LocalPracticeExample {
  id: string;
  title: string;
  difficulty: 'Iniciante' | 'Intermédio';
  estimatedTime: string;
  whatIsIt: string;
  requirements: string;
  code: CodeExample;
  howToRun: string[];
  expectedOutput: string;
}

export interface ModuleSetupGuide {
  title: string;
  summary: string;
  overviewExplanation: string;
  applications: string[];
  environmentNotes: string;
  downloadableAssets?: DownloadableLabAsset[];
  steps: ModuleSetupStep[];
  localExamples: LocalPracticeExample[];
}

export type ModuleTab = 'chapters' | 'setup' | 'projects' | 'tools';

export interface ModuleToolComponent {
  title: string;
  role: string;
  details: string;
}

export interface ModuleToolCountermeasure {
  title: string;
  description: string;
}

export interface ModuleToolLabProfile {
  name: string;
  specs: string;
  networkIsolation: string;
}

export interface ModuleToolLabRequirements {
  title: string;
  summary: string;
  profiles: ModuleToolLabProfile[];
  checklist: string[];
}

export interface ModuleToolUpdateItem {
  badge: string;
  title: string;
  summary: string;
  technicalDetail: string;
}

export interface ModuleToolRecentUpdates {
  title: string;
  subtitle: string;
  items: ModuleToolUpdateItem[];
}

export interface ModuleToolUsageCategory {
  mode: 'defensive' | 'threat';
  badge: string;
  title: string;
  description: string;
  scenarios: string[];
}

export interface ModuleToolRealWorldUsage {
  title: string;
  subtitle: string;
  categories: ModuleToolUsageCategory[];
}

export interface ModuleToolDockerServiceItem {
  service: string;
  image: string;
  network: string;
  ports: string;
  role: string;
  isolationNote: string;
}

export interface ModuleToolDockerOrchestration {
  title: string;
  subtitle: string;
  summary: string;
  networks: { name: string; mode: string; purpose: string }[];
  services: ModuleToolDockerServiceItem[];
  composeAssets: DownloadableLabAsset[];
  dockerCommands: SetupCommandDetail[];
  hardeningChecklist: string[];
}

export interface ModuleToolDoc {
  id: string;
  name: string;
  tagline: string;
  category: string;
  badge?: string;
  whatIsIt: string;
  overviewParagraphs: string[];
  recentUpdates?: ModuleToolRecentUpdates;
  realWorldUsage?: ModuleToolRealWorldUsage;
  labRequirements?: ModuleToolLabRequirements;
  dockerOrchestration?: ModuleToolDockerOrchestration;
  architectureDiagramId?: DiagramId;
  howItWorks: ModuleToolComponent[];
  comparisonTable?: ComparisonTable;
  installAndUsageSteps: ModuleSetupStep[];
  defensiveCountermeasures: ModuleToolCountermeasure[];
  localExamples?: LocalPracticeExample[];
  warningCallout?: TechnicalCallout;
}

export interface ModuleToolsGuide {
  title: string;
  subtitle: string;
  overviewExplanation: string;
  tools: ModuleToolDoc[];
}

export type ProjectLevel = 'Primeiros Passos' | 'Iniciante' | 'Intermédio' | 'Avançado';

export interface ProjectImplementationStep {
  stepNumber: string;
  phase: string;
  title: string;
  instructions: string[];
  commandOrConfig?: CodeExample;
  expectedResult: string;
}

export interface ModuleProject {
  id: string;
  level: ProjectLevel;
  title: string;
  estimatedTime: string;
  problemStatement: string;
  prerequisites?: string[];
  architectureFlow: string[];
  techStack: string[];
  deliverables: string[];
  starterBlueprint: CodeExample;
  setupRunbook?: ProjectImplementationStep[];
  finalValidationChecklist?: string[];
  bonusChallenge: string;
}

export interface ModernPracticeSummary {
  dayToDayContext: string;
  modernTrends: string[];
  commonPitfalls: string[];
}

export interface ModuleData extends ModuleMetadata {
  chapters: ChapterContent[];
  setupGuide?: ModuleSetupGuide;
  toolsGuide?: ModuleToolsGuide;
  modernPractice?: ModernPracticeSummary;
  projects?: ModuleProject[];
}

export interface CompetencyBehavior {
  number: string;
  title: string;
  officialText: string;
  detailedAnalysis: string[];
  observableIndicators: string[];
  publicAdminApplication: string;
}

export interface CompetencyTopicBlock {
  id: string;
  title: string;
  paragraphs: string[];
}

export interface CompetencySituation {
  title: string;
  context: string;
  challenge: string;
  evidencedApproach: string;
  behaviorsActivated: string[];
}

export interface CompetencyData {
  id: string;
  number: string;
  code: string;
  title: string;
  shortTitle: string;
  iconName: string;
  focusAxis: string;
  officialDefinition: string;
  framingAndContext: string[];
  detailedInterpretation: CompetencyTopicBlock[];
  behaviors: CompetencyBehavior[];
  associatedKnowledge: string[];
  associatedAttitudes: string[];
  professionalExamples: CompetencyTopicBlock[];
  publicAdminExamples: CompetencyTopicBlock[];
  illustrativeSituations: CompetencySituation[];
  bestPractices: string[];
  pitfallsToAvoid: string[];
  keyTakeaways: string[];
}

export interface StarComponentDoc {
  letter: 'S' | 'T' | 'A' | 'R';
  name: string;
  subtitle: string;
  purpose: string;
  guidingPrinciples: string[];
  structuralFocus: string;
}

export interface StarIllustrativeExample {
  competencyId: string;
  competencyNumber: string;
  competencyTitle: string;
  scenarioTitle: string;
  contextLabel: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  evidencedBehaviors: string[];
}

export interface StarMethodologyData {
  title: string;
  subtitle: string;
  introduction: string[];
  components: StarComponentDoc[];
  structuringGuidelines: {
    title: string;
    description: string;
  }[];
  pitfallsInAccounts: string[];
  examples: StarIllustrativeExample[];
}

export interface CompetencyDiffAxis {
  competencyId: string;
  competencyNumber: string;
  title: string;
  primaryFocus: string;
  triggerQuestion: string;
  coreAction: string;
  distinctionNote: string;
}

export interface CompetencyOverlapScenario {
  scenarioTitle: string;
  description: string;
  perspectives: {
    competencyTitle: string;
    analyticalAngle: string;
  }[];
}

export interface CompetencyDifferentiationData {
  title: string;
  subtitle: string;
  introduction: string[];
  axes: CompetencyDiffAxis[];
  comparisonTable: ComparisonTable;
  overlapScenarios: CompetencyOverlapScenario[];
  synthesisPoints: string[];
}

export interface SearchResult {
  area?: 'tech' | 'competencies' | 'ai-cyber';
  targetType?:
    | 'chapter'
    | 'competency'
    | 'competency-star'
    | 'competency-diff'
    | 'ai-chapter'
    | 'module-projects'
    | 'module-tools';
  moduleId: string;
  moduleNumber: string;
  moduleTitle: string;
  chapterId: string;
  chapterNumber: string;
  chapterTitle: string;
  subtopicId?: string;
  subtopicTitle?: string;
  excerpt: string;
  matchType:
    | 'module'
    | 'chapter'
    | 'subtopic'
    | 'content'
    | 'code'
    | 'competency'
    | 'methodology'
    | 'project'
    | 'tool';
}
