import { ModuleProject } from '../../types/knowledge';
import { projects01_06 } from './projects01_06';
import { projects07_12 } from './projects07_12';
import { projects13_18_ai } from './projects13_18_ai';

export const ALL_MODULE_PROJECTS: Record<string, ModuleProject[]> = {
  ...projects01_06,
  ...projects07_12,
  ...projects13_18_ai,
};
