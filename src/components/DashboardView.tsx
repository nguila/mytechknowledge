import { useState } from 'react';
import { ArrowRight, Award, BrainCircuit, Compass, Layers, Terminal, Wrench } from 'lucide-react';
import { DOMAIN_FILTERS, MODULES } from '../data';
import { AI_CYBERSECURITY_MODULE } from '../data/aiCybersecurity';
import { COMPETENCIES } from '../data/competencies';
import { ModuleDomain, ModuleTab } from '../types/knowledge';
import { ModuleIcon } from './ModuleIcon';

interface DashboardViewProps {
  onSelectModule: (moduleId: string) => void;
  onSelectCompetenciesOverview?: () => void;
  onSelectCompetency?: (competencyId: string) => void;
  onSelectStarMethodology?: () => void;
  onSelectDifferentiation?: () => void;
  onSelectAiCyber?: (tab?: ModuleTab) => void;
  onSelectAiCyberChapter?: (chapterId: string) => void;
}

export function DashboardView({
  onSelectModule,
  onSelectCompetenciesOverview,
  onSelectCompetency,
  onSelectStarMethodology,
  onSelectDifferentiation,
  onSelectAiCyber,
  onSelectAiCyberChapter,
}: DashboardViewProps) {
  const [selectedDomain, setSelectedDomain] = useState<ModuleDomain>('all');

  const totalChapters = MODULES.reduce((acc, mod) => acc + mod.chapters.length, 0);
  const totalCodeExamples = MODULES.reduce(
    (acc, mod) => acc + mod.chapters.reduce((cAcc, ch) => cAcc + ch.codeExamples.length, 0),
    0
  );
  const totalProjects = MODULES.reduce((acc, mod) => acc + (mod.projects?.length ?? 0), 0);

  const visibleModules =
    selectedDomain === 'all'
      ? MODULES
      : MODULES.filter((m) => m.domain === selectedDomain);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
      {/* Hero / Header editorial */}
      <section className="border-b border-slate-200 pb-8 dark:border-slate-800">
        <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
          Biblioteca Técnica Digital · Referência Estruturada
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Centro de Conhecimento Técnico
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Plataforma prática e estruturada em Arquiteturas &amp; Engenharia de Dados, Streaming,
          Cloud/Kubernetes, Proteção &amp; Continuidade, Cibersegurança, Detection Engineering,
          Automação (n8n/SOAR), AI Engineering, MLOps e Agent SOC — com laboratórios locais,
          guias de ferramentas, projetos desde Primeiros Passos a Avançado e preparação STAR para
          Entrevista de Competências.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600 tabular-nums dark:text-slate-400">
          <span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {MODULES.length}
            </strong>{' '}
            módulos temáticos
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {totalChapters}
            </strong>{' '}
            capítulos técnicos
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {totalProjects}
            </strong>{' '}
            projetos práticos
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {totalCodeExamples}
            </strong>{' '}
            exemplos de código
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {COMPETENCIES.length}
            </strong>{' '}
            competências comportamentais
          </span>
        </div>
      </section>

      {/* Destaque Área 2: Entrevista de Avaliação de Competências */}
      {onSelectCompetenciesOverview && (
        <section className="mt-7 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center dark:border-slate-800">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-blue-600">
                <Award className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <div className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                  Área 2 · Desenvolvimento de Competências · Administração Pública
                </div>
                <h2 className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                  Entrevista de Avaliação de Competências
                </h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Documentação oficial das quatro competências comportamentais, análise detalhada dos
                  comportamentos observáveis, Metodologia STAR e diferenciação comparativa.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {onSelectStarMethodology && (
                <button
                  type="button"
                  onClick={onSelectStarMethodology}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-blue-600/50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  Modelo STAR
                </button>
              )}
              {onSelectDifferentiation && (
                <button
                  type="button"
                  onClick={onSelectDifferentiation}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-blue-600/50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  Diferenciação
                </button>
              )}
              <button
                type="button"
                onClick={onSelectCompetenciesOverview}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                Abrir separador
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {onSelectCompetency && (
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {COMPETENCIES.map((comp) => (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => onSelectCompetency(comp.id)}
                  className="group flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-left transition-colors hover:border-blue-600/50 hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-blue-500/60 dark:hover:bg-blue-950/20"
                >
                  <ModuleIcon
                    name={comp.iconName}
                    className="h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400"
                  />
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      Competência {comp.number}
                    </div>
                    <div className="truncate text-xs font-semibold text-slate-900 group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-300">
                      {comp.title}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Destaque Área 3: AI & Cibersegurança */}
      {onSelectAiCyber && (
        <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center dark:border-slate-800">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-blue-600">
                <BrainCircuit className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <div className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                  Separador Especializado · Segurança & Inteligência Artificial
                </div>
                <h2 className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {AI_CYBERSECURITY_MODULE.title}
                </h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  IA defensiva para SOC/UEBA e RAG, ameaças OWASP Top 10 for LLM &amp; MITRE ATLAS,
                  guardrails Zero-Trust, deepfakes, Shadow AI (RGPD/EU AI Act/NIS2) e Red Teaming contínuo.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onSelectAiCyber('setup')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-blue-600/50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
              >
                <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                Instalar e Testar
              </button>
              {AI_CYBERSECURITY_MODULE.toolsGuide && (
                <button
                  type="button"
                  onClick={() => onSelectAiCyber('tools')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs font-medium text-amber-900 transition-colors hover:border-amber-500 hover:bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300 dark:hover:border-amber-500"
                >
                  <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                  Ferramentas (ARTEX)
                </button>
              )}
              <button
                type="button"
                onClick={() => onSelectAiCyber('chapters')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                Abrir separador
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {onSelectAiCyberChapter && (
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {AI_CYBERSECURITY_MODULE.chapters.slice(0, 4).map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectAiCyberChapter(ch.id)}
                  className="group rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-left transition-colors hover:border-blue-600/50 hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-blue-500/60 dark:hover:bg-blue-950/20"
                >
                  <div className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    Capítulo {ch.number}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-xs font-semibold text-slate-900 group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-300">
                    {ch.title}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Área 1: Filtro funcional por domínio */}
      <section className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filtrar módulos por área técnica"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
        >
          {DOMAIN_FILTERS.map((filter) => {
            const active = selectedDomain === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedDomain(filter.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
          A apresentar {visibleModules.length} de {MODULES.length} módulos técnicos
        </div>
      </section>

      {/* Grelha dos Módulos Técnicos */}
      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleModules.map((mod) => (
          <button
            key={mod.id}
            type="button"
            onClick={() => onSelectModule(mod.id)}
            className="group flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-600/50 hover:bg-slate-50/40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/60 dark:hover:bg-slate-900/70"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                    Módulo {mod.number}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{mod.domainLabel}</span>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800 transition-colors group-hover:border-blue-200 group-hover:bg-blue-50 group-hover:text-blue-700 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200 dark:group-hover:border-blue-800 dark:group-hover:bg-blue-950 dark:group-hover:text-blue-400">
                  <ModuleIcon name={mod.iconName} className="h-4 w-4" />
                </span>
              </div>

              <h2 className="mt-3 font-display text-lg font-semibold leading-snug text-slate-900 group-hover:text-blue-800 dark:text-white dark:group-hover:text-blue-300">
                {mod.title}
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {mod.description}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
              <span className="font-medium text-slate-500 tabular-nums dark:text-slate-400">
                {mod.chapters.length} capítulos disponíveis
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-blue-700 group-hover:translate-x-0.5 transition-transform dark:text-blue-400">
                Consultar módulo
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </button>
        ))}
      </section>
    </div>
  );
}
