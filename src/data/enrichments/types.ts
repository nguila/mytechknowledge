import { CodeExample, DiagramId, TechnicalSubtopic } from '../../types/knowledge';

export interface ChapterEnrichment {
  extraSubtopics: TechnicalSubtopic[];
  extraCodeExamples: CodeExample[];
  diagramId?: DiagramId;
}

export type ChapterEnrichmentMap = Record<string, ChapterEnrichment>;
