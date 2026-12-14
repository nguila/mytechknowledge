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

export const MODULES: ModuleData[] = [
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
];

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
