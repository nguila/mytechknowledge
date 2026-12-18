import { ModuleSetupGuide } from '../../types/knowledge';
import { SETUP_DETAILS_01_08 } from './setupDetails01_08';
import { SETUP_DETAILS_09_16 } from './setupDetails09_16';
import { SETUP_DETAILS_17_AI } from './setupDetails17_ai';
import { ModuleSetupEnrichment } from './setupDetailsTypes';

export const ALL_SETUP_DETAILS: Record<string, ModuleSetupEnrichment> = {
  ...SETUP_DETAILS_01_08,
  ...SETUP_DETAILS_09_16,
  ...SETUP_DETAILS_17_AI,
};

export function applySetupDetails(
  moduleId: string,
  guide: ModuleSetupGuide | undefined
): ModuleSetupGuide | undefined {
  if (!guide) return undefined;
  const details = ALL_SETUP_DETAILS[moduleId];
  if (!details) return guide;

  return {
    ...guide,
    downloadableAssets: details.downloadableAssets,
    steps: guide.steps.map((step) => {
      const stepExtra = details.stepsByPhase?.[step.phase];
      if (!stepExtra) return step;
      return {
        ...step,
        commandDetails: step.commandDetails ?? stepExtra.commandDetails,
        howToRun: step.howToRun.length > 1 ? step.howToRun : (stepExtra.howToRun ?? step.howToRun),
        expectedOutput: step.commandDetails ? step.expectedOutput : (stepExtra.expectedOutput ?? step.expectedOutput),
      };
    }),
  };
}
