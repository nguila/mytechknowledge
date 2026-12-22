import { ModuleToolsGuide } from '../../types/knowledge';
import { TOOLS_GUIDES_01_08 } from './tools01_08';
import { TOOLS_GUIDES_09_16 } from './tools09_16';
import { TOOLS_GUIDES_17_23 } from './tools17_23';
import { TOOLS_GUIDE_24 } from './tools24';
import { TOOLS_GUIDE_25 } from './tools25';

export const ALL_MODULE_TOOLS: Record<string, ModuleToolsGuide> = {
  ...TOOLS_GUIDES_01_08,
  ...TOOLS_GUIDES_09_16,
  ...TOOLS_GUIDES_17_23,
  ...TOOLS_GUIDE_24,
  ...TOOLS_GUIDE_25,
};
