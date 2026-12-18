import {
  DownloadableLabAsset,
  ModuleSetupPhase,
  SetupCommandDetail,
} from '../../types/knowledge';

export interface SetupStepEnrichment {
  commandDetails: SetupCommandDetail[];
  howToRun?: string[];
  expectedOutput?: string;
}

export interface ModuleSetupEnrichment {
  downloadableAssets: DownloadableLabAsset[];
  stepsByPhase?: Partial<Record<ModuleSetupPhase, SetupStepEnrichment>>;
}
