import {
  CodeExample,
  ComparisonTable,
  DiagramId,
  TechnicalCallout,
  TechnicalSubtopic,
} from '../../types/knowledge';

export interface ChapterEnrichment {
  extraSubtopics: TechnicalSubtopic[];
  extraCodeExamples: CodeExample[];
  diagramId?: DiagramId;
  comparisonTable?: ComparisonTable;
  callouts?: TechnicalCallout[];
}

export type ChapterEnrichmentMap = Record<string, ChapterEnrichment>;
