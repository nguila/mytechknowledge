import { ModuleSetupGuide } from '../../types/knowledge';
import { setupGuides09_12 } from './setupGuides09_12';
import { setupGuides13_15 } from './setupGuides13_15';
import { setupGuide16 } from './setupGuide16';
import { setupGuide17 } from './setupGuide17';
import { setupGuide18 } from './setupGuide18';

export const setupGuides09_15: Record<string, ModuleSetupGuide> = {
  ...setupGuides09_12,
  ...setupGuides13_15,
  ...setupGuide16,
  ...setupGuide17,
  ...setupGuide18,
};
