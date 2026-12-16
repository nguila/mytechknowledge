import { ModuleSetupGuide } from '../../types/knowledge';
import { setupGuides01_04 } from './setupGuides01_04';
import { setupGuides05_08 } from './setupGuides05_08';

export const setupGuides01_08: Record<string, ModuleSetupGuide> = {
  ...setupGuides01_04,
  ...setupGuides05_08,
};
