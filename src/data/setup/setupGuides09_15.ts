import { ModuleSetupGuide } from '../../types/knowledge';
import { setupGuides09_12 } from './setupGuides09_12';
import { setupGuides13_15 } from './setupGuides13_15';

export const setupGuides09_15: Record<string, ModuleSetupGuide> = {
  ...setupGuides09_12,
  ...setupGuides13_15,
};
