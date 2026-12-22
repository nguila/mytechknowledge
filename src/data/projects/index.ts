import { ModuleProject } from '../../types/knowledge';
import { projects01_06 } from './projects01_06';
import { projects07_12 } from './projects07_12';
import { projects13_18_ai } from './projects13_18_ai';
import { projects19 } from './projects19';
import { projects20 } from './projects20';
import { projects21 } from './projects21';
import { projects22 } from './projects22';
import { projects23 } from './projects23';
import { projects24 } from './projects24';
import { projects25 } from './projects25';
import { starterProjects01_08 } from './starterProjects01_08';
import { starterProjects09_16 } from './starterProjects09_16';
import { starterProjects17_23_ai } from './starterProjects17_23_ai';
import { enrichModuleProjects } from './enrichProjectRunbooks';

const BASE_MODULE_PROJECTS: Record<string, ModuleProject[]> = {
  ...projects01_06,
  ...projects07_12,
  ...projects13_18_ai,
  ...projects19,
  ...projects20,
  ...projects21,
  ...projects22,
  ...projects23,
  ...projects24,
  ...projects25,
};

const STARTER_MODULE_PROJECTS: Record<string, ModuleProject[]> = {
  ...starterProjects01_08,
  ...starterProjects09_16,
  ...starterProjects17_23_ai,
};

export const ALL_MODULE_PROJECTS: Record<string, ModuleProject[]> = Object.fromEntries(
  Object.entries(BASE_MODULE_PROJECTS).map(([modId, existing]) => [
    modId,
    enrichModuleProjects(modId, [...(STARTER_MODULE_PROJECTS[modId] ?? []), ...existing]),
  ])
);
