import { ArrowRight, ChevronLeft } from 'lucide-react';
import { STAR_METHODOLOGY } from '../data/competencies';
import { ArchitectureDiagram } from './ArchitectureDiagram';

interface StarMethodologyViewProps {
  onBackToDashboard: () => void;
  onBackToOverview: () => void;
  onSelectCompetency: (competencyId: string) => void;
  onSelectDifferentiation: () => void;
}

export function StarMethodologyView({
  onBackToDashboard,
  onBackToOverview,
  onSelectCompetency,
  onSelectDifferentiation,
}: StarMethodologyViewProps) {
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
            Metodologia STAR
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
            Metodologia de Preparação · Evidência Comportamental
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {STAR_METHODOLOGY.title}
          </h1>
          <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {STAR_METHODOLOGY.subtitle}
          </p>
        </header>

        {/* Enquadramento */}
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Fundamento e Propósito do Modelo STAR
          </h2>
          {STAR_METHODOLOGY.introduction.map((p, idx) => (
            <p
              key={idx}
              className="text-[15.5px] leading-7 text-slate-700 dark:text-slate-300"
            >
              {p}
            </p>
          ))}

          <div className="pt-3">
            <ArchitectureDiagram diagramId="star-methodology-flow" />
          </div>
        </section>

        {/* As 4 Componentes S-T-A-R */}
        <section className="space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Estrutura das Quatro Componentes (S · T · A · R)
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {STAR_METHODOLOGY.components.map((comp) => (
              <div
                key={comp.letter}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 font-mono text-base font-bold text-white dark:bg-blue-600">
                      {comp.letter}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {comp.name}
                      </h3>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {comp.subtitle}
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {comp.purpose}
                  </p>

                  <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {comp.guidingPrinciples.map((gp, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600"
                          aria-hidden="true"
                        />
                        <span>{gp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 text-xs font-medium text-blue-800 dark:border-slate-800 dark:text-blue-300">
                  {comp.structuralFocus}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Princípios de Estruturação */}
        <section className="space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Como Estruturar Relatos Claros e Objetivos
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {STAR_METHODOLOGY.structuringGuidelines.map((guide, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                  Critério 0{idx + 1}
                </div>
                <h3 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                  {guide.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {guide.description}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-5 dark:border-amber-900/50 dark:bg-amber-950/20">
            <h3 className="font-display text-sm font-semibold text-amber-900 dark:text-amber-300">
              Fragilidades Frequentes na Organização de Evidências
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {STAR_METHODOLOGY.pitfallsInAccounts.map((pitfall, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600"
                    aria-hidden="true"
                  />
                  <span>{pitfall}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Exemplos Ilustrativos por Competência */}
        <section className="space-y-5 border-t border-slate-100 pt-8 dark:border-slate-800/80">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Exemplos Ilustrativos Estruturados por Competência
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Demonstrações documentais impessoais da organização STAR aplicada a cada uma das
              quatro competências, ilustrando a articulação entre factos, comportamentos e resultados.
            </p>
          </div>

          <div className="space-y-6">
            {STAR_METHODOLOGY.examples.map((ex) => (
              <div
                key={ex.competencyId}
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <div className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                      Competência {ex.competencyNumber} · {ex.competencyTitle}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                      {ex.scenarioTitle}
                    </h3>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {ex.contextLabel}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectCompetency(ex.competencyId)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-600/50 hover:text-blue-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:text-blue-400"
                  >
                    Ver competência
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                    <div className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                      S · Situação
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {ex.situation}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                    <div className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                      T · Tarefa
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {ex.task}
                    </p>
                  </div>

                  <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4 md:col-span-2 dark:border-blue-900/60 dark:bg-blue-950/25">
                    <div className="font-mono text-xs font-bold text-blue-900 dark:text-blue-300">
                      A · Ação (Núcleo Comportamental)
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                      {ex.action}
                    </p>
                  </div>

                  <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-4 md:col-span-2 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                    <div className="font-mono text-xs font-bold text-emerald-900 dark:text-emerald-300">
                      R · Resultado
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                      {ex.result}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {ex.evidencedBehaviors.map((eb, idx) => (
                    <span
                      key={idx}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {eb}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Ligação final */}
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
            onClick={onSelectDifferentiation}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            Ver Diferenciação entre Competências
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </article>
    </div>
  );
}
