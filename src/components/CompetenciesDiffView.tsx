import { ArrowRight, ChevronLeft } from 'lucide-react';
import { COMPETENCIES_DIFFERENTIATION } from '../data/competencies';
import { ArchitectureDiagram } from './ArchitectureDiagram';

interface CompetenciesDiffViewProps {
  onBackToDashboard: () => void;
  onBackToOverview: () => void;
  onSelectCompetency: (competencyId: string) => void;
  onSelectStarMethodology: () => void;
}

export function CompetenciesDiffView({
  onBackToDashboard,
  onBackToOverview,
  onSelectCompetency,
  onSelectStarMethodology,
}: CompetenciesDiffViewProps) {
  const { comparisonTable } = COMPETENCIES_DIFFERENTIATION;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <nav
          aria-label="Localização atual"
          className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
        >
          <button
            type="button"
            onClick={onBackToDashboard}
            className="hover:text-blue-700 dark:hover:text-blue-400"
          >
            Centro de Conhecimento
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={onBackToOverview}
            className="hover:text-blue-700 dark:hover:text-blue-400"
          >
            Entrevista de Avaliação de Competências
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-slate-900 dark:text-slate-100">
            Diferenciação entre Competências
          </span>
        </nav>

        <button
          type="button"
          onClick={onBackToOverview}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Regressar às competências
        </button>
      </div>

      <article className="mt-8 space-y-10">
        <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
            Análise Comparativa · Distinção Conceptual
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {COMPETENCIES_DIFFERENTIATION.title}
          </h1>
          <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {COMPETENCIES_DIFFERENTIATION.subtitle}
          </p>
        </header>

        {/* Introdução + Diagrama */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Distinção entre Foco Relacional, Evolutivo, Analítico e Preventivo
          </h2>
          {COMPETENCIES_DIFFERENTIATION.introduction.map((p, idx) => (
            <p
              key={idx}
              className="text-[15.5px] leading-7 text-slate-700 dark:text-slate-300"
            >
              {p}
            </p>
          ))}

          <div className="pt-2">
            <ArchitectureDiagram diagramId="competencies-differentiation" />
          </div>
        </section>

        {/* Cartões por Eixo Distintivo */}
        <section className="space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            O Que Distingue Cada Competência na Prática
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {COMPETENCIES_DIFFERENTIATION.axes.map((axis) => (
              <div
                key={axis.competencyId}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                    Competência {axis.competencyNumber}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {axis.title}
                  </h3>
                  <div className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Foco central:{' '}
                    <span className="text-slate-800 dark:text-slate-200">
                      {axis.primaryFocus}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      Ação nuclear:{' '}
                    </strong>
                    {axis.coreAction}
                  </p>

                  <p className="mt-2 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                    {axis.distinctionNote}
                  </p>
                </div>

                <div className="mt-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectCompetency(axis.competencyId)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
                  >
                    Explorar Competência {axis.competencyNumber}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tabela Comparativa */}
        <section className="space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {comparisonTable.title}
          </h2>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/90">
                  {comparisonTable.headers.map((header, hIdx) => (
                    <th
                      key={hIdx}
                      className="px-4 py-3 font-display text-xs font-semibold text-slate-900 dark:text-slate-100"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {comparisonTable.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-3 align-top leading-relaxed ${
                          cIdx === 0
                            ? 'font-medium text-slate-900 dark:text-slate-100'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Cenários de Sobreposição */}
        <section className="space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Leitura Multidimensional de Cenários Comuns
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Um mesmo projeto ou incidente na Administração Pública pode ilustrar qualquer uma das
            quatro competências consoante o ângulo comportamental evidenciado:
          </p>

          <div className="space-y-4">
            {COMPETENCIES_DIFFERENTIATION.overlapScenarios.map((scen, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {scen.scenarioTitle}
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {scen.description}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {scen.perspectives.map((persp, pIdx) => (
                    <div
                      key={pIdx}
                      className="rounded-lg border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <div className="font-display text-xs font-bold text-blue-800 dark:text-blue-300">
                        Ângulo · {persp.competencyTitle}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {persp.analyticalAngle}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Síntese */}
        <section className="rounded-xl border border-slate-200 bg-slate-900 p-6 text-white dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-white">
            Regra Prática de Distinção
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-200">
            {COMPETENCIES_DIFFERENTIATION.synthesisPoints.map((pt, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400"
                  aria-hidden="true"
                />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
          <button
            type="button"
            onClick={onBackToOverview}
            className="text-sm font-medium text-slate-600 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400"
          >
            Voltar à visão geral de competências
          </button>

          <button
            type="button"
            onClick={onSelectStarMethodology}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            Ver Metodologia STAR
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </article>
    </div>
  );
}
