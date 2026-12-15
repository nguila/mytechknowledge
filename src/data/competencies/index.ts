import { CompetencyData } from '../../types/knowledge';
import { COMP_01_COLABORACAO } from './comp01Colaboracao';
import { COMP_02_INOVACAO } from './comp02Inovacao';
import { COMP_03_ANALISE_CRITICA } from './comp03AnaliseCritica';
import { COMP_04_SEGURANCA } from './comp04Seguranca';
import {
  COMPETENCIES_DIFFERENTIATION,
  STAR_METHODOLOGY,
} from './methodologyAndDiff';

export const COMPETENCIES: CompetencyData[] = [
  COMP_01_COLABORACAO,
  COMP_02_INOVACAO,
  COMP_03_ANALISE_CRITICA,
  COMP_04_SEGURANCA,
];

export const COMPETENCY_MAP: Record<string, CompetencyData> = Object.fromEntries(
  COMPETENCIES.map((c) => [c.id, c])
);

export { STAR_METHODOLOGY, COMPETENCIES_DIFFERENTIATION };
