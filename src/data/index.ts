import { ModuleData } from '../types/knowledge';
import { module01 } from './modules/module01';
import { module02 } from './modules/module02';
import { module03 } from './modules/module03';
import { module04 } from './modules/module04';
import { module05 } from './modules/module05';
import { module06 } from './modules/module06';
import { module07 } from './modules/module07';
import { module08 } from './modules/module08';
import { module09 } from './modules/module09';
import { module10 } from './modules/module10';
import { module11 } from './modules/module11';
import { module12 } from './modules/module12';
import { module13 } from './modules/module13';
import { module14 } from './modules/module14';
import { module15 } from './modules/module15';
import { module16 } from './modules/module16';
import { module17 } from './modules/module17';
import { module18 } from './modules/module18';
import { module19 } from './modules/module19';
import { module20 } from './modules/module20';
import { module21 } from './modules/module21';
import { module22 } from './modules/module22';
import { module23 } from './modules/module23';
import { module24 } from './modules/module24';
import { module25 } from './modules/module25';
import { ChapterEnrichmentMap } from './enrichments/types';
import { enrichM01_03 } from './enrichments/enrichM01_03';
import { enrichM04_06 } from './enrichments/enrichM04_06';
import { enrichM07_09 } from './enrichments/enrichM07_09';
import { enrichM10_12 } from './enrichments/enrichM10_12';
import { enrichM13_15 } from './enrichments/enrichM13_15';
import { enrichM16 } from './enrichments/enrichM16';
import { enrichM17 } from './enrichments/enrichM17';
import { enrichM18 } from './enrichments/enrichM18';
import { enrichModernCallouts } from './enrichments/enrichModernCallouts';
import { MODERN_PRACTICE_BY_MODULE } from './enrichments/modernPractice';
import { ALL_MODULE_PROJECTS } from './projects';
import { setupGuides01_08 } from './setup/setupGuides01_08';
import { setupGuides09_15 } from './setup/setupGuides09_15';
import { setupGuide24 } from './setup/setupGuide24';
import { setupGuide25 } from './setup/setupGuide25';
import { EXTRA_LABS_01_15 } from './setup/extraLabs01_15';
import { applySetupDetails } from './setup/setupDetailsIndex';
import { EXTRA_TABLES_CALLOUTS } from './enrichments/enrichTables01_15';
import { ALL_MODULE_TOOLS } from './tools';

const ALL_ENRICHMENTS: ChapterEnrichmentMap = {
  ...enrichM01_03,
  ...enrichM04_06,
  ...enrichM07_09,
  ...enrichM10_12,
  ...enrichM13_15,
  ...enrichM16,
  ...enrichM17,
  ...enrichM18,
};

const ALL_SETUP_GUIDES = {
  ...setupGuides01_08,
  ...setupGuides09_15,
  ...setupGuide24,
  ...setupGuide25,
};

function enrichModule(mod: ModuleData): ModuleData {
  const baseSetup = ALL_SETUP_GUIDES[mod.id] ?? mod.setupGuide;
  const extraLabs = EXTRA_LABS_01_15[mod.id];
  const mergedSetup = baseSetup
    ? {
        ...baseSetup,
        localExamples: extraLabs
          ? [...baseSetup.localExamples, ...extraLabs]
          : baseSetup.localExamples,
      }
    : undefined;

  return {
    ...mod,
    setupGuide: applySetupDetails(mod.id, mergedSetup),
    toolsGuide: ALL_MODULE_TOOLS[mod.id] ?? mod.toolsGuide,
    modernPractice: MODERN_PRACTICE_BY_MODULE[mod.id] ?? mod.modernPractice,
    projects: ALL_MODULE_PROJECTS[mod.id] ?? mod.projects,
    chapters: mod.chapters.map((ch) => {
      const extra = ALL_ENRICHMENTS[ch.id];
      const extraTableCallout = EXTRA_TABLES_CALLOUTS[ch.id];
      const modernCallouts = enrichModernCallouts[ch.id]?.callouts ?? [];
      const mergedCallouts = [
        ...(ch.callouts ?? []),
        ...(extra?.callouts ?? []),
        ...modernCallouts,
        ...(extraTableCallout?.callouts ?? []),
      ];

      if (!extra && modernCallouts.length === 0 && !extraTableCallout) return ch;
      return {
        ...ch,
        architecture: extra?.diagramId
          ? { ...ch.architecture, diagramId: extra.diagramId }
          : ch.architecture,
        technicalDetails: extra ? [...ch.technicalDetails, ...extra.extraSubtopics] : ch.technicalDetails,
        codeExamples: extra ? [...ch.codeExamples, ...extra.extraCodeExamples] : ch.codeExamples,
        comparisonTable: extra?.comparisonTable ?? extraTableCallout?.comparisonTable ?? ch.comparisonTable,
        callouts: mergedCallouts.length > 0 ? mergedCallouts : ch.callouts,
      };
    }),
  };
}

const RAW_MODULES: ModuleData[] = [
  module01,
  module02,
  module03,
  module04,
  module05,
  module06,
  module07,
  module08,
  module09,
  module10,
  module11,
  module12,
  module13,
  module14,
  module15,
  module16,
  module17,
  module18,
  module19,
  module20,
  module21,
  module22,
  module23,
  module24,
  module25,
];

export const MODULES: ModuleData[] = RAW_MODULES.map(enrichModule);

export const MODULE_MAP: Record<string, ModuleData> = Object.fromEntries(
  MODULES.map((m) => [m.id, m])
);

export const DOMAIN_FILTERS = [
  { id: 'all', label: 'Todos os Módulos' },
  { id: 'dados-analytics', label: 'Dados & Analytics' },
  { id: 'streaming-processamento', label: 'Streaming & Processamento' },
  { id: 'infraestrutura-cloud', label: 'Infraestrutura & Cloud' },
  { id: 'engenharia-software', label: 'Engenharia de Software' },
  { id: 'protecao-continuidade', label: 'Proteção & Continuidade' },
] as const;
