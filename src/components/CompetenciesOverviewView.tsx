import { ArrowLeft, ArrowRight, Compass, Layers } from 'lucide-react';
import { COMPETENCIES } from '../data/competencies';
import { ModuleIcon } from './ModuleIcon';

interface CompetenciesOverviewViewProps {
  onBackToDashboard: () => void;
  onSelectCompetency: (competencyId: string, sectionId?: string) => void;
  onSelectStarMethodology: () => void;
  onSelectDifferentiation: () => void;
}

export function CompetenciesOverviewView({
  onBackToDashboard,
  onSelectCompetency,
  onSelectStarMethodology,
  onSelectDifferentiation,
}: CompetenciesOverviewViewProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
      >
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Centro de Conhecimento
        </button>
        <span aria-hidden="true">/</span>
        <span>Desenvolvimento de Competências</span>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-slate-900 dark:text-slate-100">
          Entrevista de Avaliação de Competências
        </span>
      </nav>

      {/* Hero Editorial */}
      <section className="mt-5 border-b border-slate-200 pb-8 dark:border-slate-800">
        <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
          Área 2 · Desenvolvimento de Competências · Administração Pública
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Entrevista de Avaliação de Competências
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Documentação estruturada de referência para preparação conceptual e comportamental no
          âmbito de procedimentos concursais de recrutamento da Administração Pública. Reúne a
          interpretação aprofundada das quatro competências oficiais, análise dos respetivos
          comportamentos observáveis, metodologia STAR e quadro de diferenciação comparativa.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600 tabular-nums dark:text-slate-400">
          <span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {COMPETENCIES.length}
            </strong>{' '}
            competências comportamentais
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              12
            </strong>{' '}
            comportamentos oficiais analisados
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              10
            </strong>{' '}
            secções de enquadramento por competência
          </span>
        </div>
      </section>

      {/* Guias Transversais: Metodologia STAR e Diferenciação */}
      <section className="mt-7">
        <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
          Enquadramento Metodológico e Comparativo
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
          <button
            type="button"
            onClick={onSelectStarMethodology}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-600/50 hover:bg-slate-50/40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/60 dark:hover:bg-slate-900/70"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                  Guia Metodológico · Modelo STAR
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800 group-hover:border-blue-200 group-hover:bg-blue-50 group-hover:text-blue-700 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200 dark:group-hover:border-blue-800 dark:group-hover:bg-blue-950 dark:group-hover:text-blue-400">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 group-hover:text-blue-800 dark:text-white dark:group-hover:text-blue-300">
                Metodologia de Preparação — Modelo STAR
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Como estruturar evidências profissionais reais e verificáveis através de Situação,
                Tarefa, Ação e Resultado, com exemplos estruturais para cada competência.
              </p>
            </div>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 group-hover:translate-x-0.5 transition-transform dark:text-blue-400">
              Consultar metodologia STAR
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
          </button>

          <button
            type="button"
            onClick={onSelectDifferentiation}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-600/50 hover:bg-slate-50/40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/60 dark:hover:bg-slate-900/70"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                  Análise Comparativa · Fronteiras Conceptuais
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800 group-hover:border-blue-200 group-hover:bg-blue-50 group-hover:text-blue-700 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200 dark:group-hover:border-blue-800 dark:group-hover:bg-blue-950 dark:group-hover:text-blue-400">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 group-hover:text-blue-800 dark:text-white dark:group-hover:text-blue-300">
                Diferenciação entre Competências
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Clarificação das diferenças entre Colaboração, Mudança e Inovação, Análise Crítica e
                Segurança, incluindo quadro comparativo e cenários de sobreposição.
              </p>
            </div>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 group-hover:translate-x-0.5 transition-transform dark:text-blue-400">
              Consultar análise comparativa
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
          </button>
        </div>
      </section>

      {/* Grelha das Quatro Competências */}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Competências em Avaliação
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Documentação completa com definição oficial, 3 comportamentos e 10 secções temáticas
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
          {COMPETENCIES.map((comp) => (
            <button
              key={comp.id}
              type="button"
              onClick={() => onSelectCompetency(comp.id)}
              className="group flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 text-left transition-colors hover:border-blue-600/50 hover:bg-slate-50/40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/60 dark:hover:bg-slate-900/70"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                      Competência {comp.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{comp.code}</span>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800 transition-colors group-hover:border-blue-200 group-hover:bg-blue-50 group-hover:text-blue-700 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200 dark:group-hover:border-blue-800 dark:group-hover:bg-blue-950 dark:group-hover:text-blue-400">
                    <ModuleIcon name={comp.iconName} className="h-5 w-5" />
                  </span>
                </div>

                <h3 className="mt-3 font-display text-xl font-bold leading-snug text-slate-900 group-hover:text-blue-800 dark:text-white dark:group-hover:text-blue-300">
                  {comp.title}
                </h3>

                <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50/80 p-3.5 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                  {comp.officialDefinition}
                </div>

                <div className="mt-4 space-y-1.5">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Comportamentos oficiais associados:
                  </div>
                  <ul className="space-y-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {comp.behaviors.map((b) => (
                      <li key={b.number} className="flex items-start gap-2">
                        <span className="font-mono font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                          {b.number}.
                        </span>
                        <span className="line-clamp-2">{b.officialText}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                <span className="font-medium text-slate-500 dark:text-slate-400">
                  10 secções temáticas · 3 comportamentos
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-blue-700 group-hover:translate-x-0.5 transition-transform dark:text-blue-400">
                  Aceder à documentação
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
