import { ArrowLeft, ArrowRight, ChevronLeft, Compass, Layers } from 'lucide-react';
import { COMPETENCIES } from '../data/competencies';
import { CompetencyData } from '../types/knowledge';
import { ModuleIcon } from './ModuleIcon';

interface CompetencyReaderViewProps {
  competency: CompetencyData;
  onBackToDashboard: () => void;
  onBackToOverview: () => void;
  onSelectCompetency: (competencyId: string) => void;
  onSelectStarMethodology: () => void;
  onSelectDifferentiation: () => void;
}

const TOC_ITEMS = [
  { id: 'definicao-enquadramento', label: '1. Definição e Enquadramento' },
  { id: 'interpretacao-detalhada', label: '2. Interpretação Detalhada' },
  { id: 'analise-comportamentos', label: '3. Análise dos Três Comportamentos' },
  { id: 'conhecimentos-atitudes', label: '4. Conhecimentos e Atitudes' },
  { id: 'exemplos-profissionais', label: '5. Aplicação em Contexto Profissional' },
  { id: 'exemplos-ap', label: '6. Aplicação na Administração Pública' },
  { id: 'situacoes-ilustrativas', label: '7. Situações Ilustrativas' },
  { id: 'boas-praticas', label: '8. Boas Práticas e Comportamentos Esperados' },
  { id: 'erros-evitar', label: '9. Erros de Comportamento a Evitar' },
  { id: 'sintese-competencia', label: '10. Síntese dos Aspetos Fundamentais' },
];

export function CompetencyReaderView({
  competency,
  onBackToDashboard,
  onBackToOverview,
  onSelectCompetency,
  onSelectStarMethodology,
  onSelectDifferentiation,
}: CompetencyReaderViewProps) {
  const currentIndex = COMPETENCIES.findIndex((c) => c.id === competency.id);
  const prevComp = currentIndex > 0 ? COMPETENCIES[currentIndex - 1] : null;
  const nextComp =
    currentIndex >= 0 && currentIndex < COMPETENCIES.length - 1
      ? COMPETENCIES[currentIndex + 1]
      : null;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
      {/* Barra superior de localização */}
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
            Competência {competency.number}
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

      {/* Área principal + Índice lateral */}
      <div className="mt-8 grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,1fr)_250px]">
        <article className="min-w-0 max-w-4xl space-y-10">
          {/* Cabeçalho da Competência */}
          <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="font-mono font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                Competência {competency.number} de 0{COMPETENCIES.length} · {competency.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>Administração Pública</span>
            </div>

            <div className="mt-3 flex items-start gap-4">
              <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 sm:flex dark:border-slate-800 dark:bg-slate-900 dark:text-blue-400">
                <ModuleIcon name={competency.iconName} className="h-6 w-6" />
              </span>
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  {competency.title}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  <strong className="font-semibold text-slate-800 dark:text-slate-200">
                    Eixo central:{' '}
                  </strong>
                  {competency.focusAxis}
                </p>
              </div>
            </div>
          </header>

          {/* 1. Definição e Enquadramento */}
          <section id="definicao-enquadramento" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              1. Definição e Enquadramento
            </h2>

            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-5 dark:border-blue-900/60 dark:bg-blue-950/30">
              <div className="font-mono text-xs font-semibold text-blue-800 dark:text-blue-300">
                Definição Oficial da Competência
              </div>
              <p className="mt-2 text-[15.5px] font-medium leading-7 text-slate-900 dark:text-slate-100">
                «{competency.officialDefinition}»
              </p>
            </div>

            <div className="space-y-3">
              {competency.framingAndContext.map((p, idx) => (
                <p
                  key={idx}
                  className="text-[15.5px] leading-7 text-slate-700 dark:text-slate-300"
                >
                  {p}
                </p>
              ))}
            </div>
          </section>

          {/* 2. Interpretação Detalhada da Competência */}
          <section
            id="interpretacao-detalhada"
            className="scroll-mt-24 space-y-5 border-t border-slate-100 pt-8 dark:border-slate-800/80"
          >
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              2. Interpretação Detalhada da Competência
            </h2>

            <div className="space-y-4">
              {competency.detailedInterpretation.map((block) => (
                <div
                  key={block.id}
                  id={block.id}
                  className="scroll-mt-24 space-y-2.5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {block.title}
                  </h3>
                  {block.paragraphs.map((p, idx) => (
                    <p
                      key={idx}
                      className="text-[15px] leading-7 text-slate-700 dark:text-slate-300"
                    >
                      {p}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </section>

          {/* 3. Análise Individual dos Três Comportamentos */}
          <section
            id="analise-comportamentos"
            className="scroll-mt-24 space-y-5 border-t border-slate-100 pt-8 dark:border-slate-800/80"
          >
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              3. Análise Individual dos Três Comportamentos
            </h2>

            <div className="space-y-6">
              {competency.behaviors.map((behavior) => (
                <div
                  key={behavior.number}
                  className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
                    <span>Comportamento {behavior.number}</span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {behavior.title}
                  </h3>

                  <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200">
                    «{behavior.officialText}»
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {behavior.detailedAnalysis.map((p, idx) => (
                      <p
                        key={idx}
                        className="text-[15px] leading-7 text-slate-700 dark:text-slate-300"
                      >
                        {p}
                      </p>
                    ))}
                  </div>

                  <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/30">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Indicadores Observáveis no Trabalho Diário
                    </div>
                    <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {behavior.observableIndicators.map((ind, iIdx) => (
                        <li key={iIdx} className="flex items-start gap-2">
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600"
                            aria-hidden="true"
                          />
                          <span>{ind}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-3 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
                    <strong className="font-semibold text-slate-800 dark:text-slate-200">
                      Expressão na Administração Pública:{' '}
                    </strong>
                    {behavior.publicAdminApplication}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Conhecimentos e Atitudes Associados */}
          <section
            id="conhecimentos-atitudes"
            className="scroll-mt-24 space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80"
          >
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              4. Conhecimentos e Atitudes Associados
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="font-display text-sm font-semibold text-blue-800 dark:text-blue-300">
                  Conhecimentos e Métodos de Suporte
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {competency.associatedKnowledge.map((k, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600"
                        aria-hidden="true"
                      />
                      <span>{k}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Atitudes e Posturas Profissionais
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {competency.associatedAttitudes.map((a, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500"
                        aria-hidden="true"
                      />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 5. Exemplos de Aplicação em Contexto Profissional */}
          <section
            id="exemplos-profissionais"
            className="scroll-mt-24 space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80"
          >
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              5. Exemplos de Aplicação em Contexto Profissional
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {competency.professionalExamples.map((ex) => (
                <div
                  key={ex.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {ex.title}
                  </h3>
                  <div className="mt-2.5 space-y-2">
                    {ex.paragraphs.map((p, idx) => (
                      <p
                        key={idx}
                        className="text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                      >
                        {p}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Exemplos de Aplicação na Administração Pública */}
          <section
            id="exemplos-ap"
            className="scroll-mt-24 space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80"
          >
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              6. Exemplos de Aplicação na Administração Pública
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {competency.publicAdminExamples.map((ex) => (
                <div
                  key={ex.id}
                  className="rounded-xl border border-blue-200/70 bg-blue-50/30 p-5 dark:border-blue-900/50 dark:bg-blue-950/20"
                >
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {ex.title}
                  </h3>
                  <div className="mt-2.5 space-y-2">
                    {ex.paragraphs.map((p, idx) => (
                      <p
                        key={idx}
                        className="text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                      >
                        {p}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 7. Situações Profissionais Ilustrativas */}
          <section
            id="situacoes-ilustrativas"
            className="scroll-mt-24 space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80"
          >
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              7. Situações Profissionais Ilustrativas
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Enquadramento objetivo de cenários reais de trabalho que ilustram como os
              comportamentos desta competência se manifestam na prática.
            </p>

            <div className="space-y-4">
              {competency.illustrativeSituations.map((sit, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {sit.title}
                  </h3>

                  <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Contexto da Situação
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {sit.context}
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Exigência / Desafio Central
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {sit.challenge}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                    <div className="text-xs font-semibold text-blue-800 dark:text-blue-300">
                      Abordagem Comportamental Evidenciada
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {sit.evidencedApproach}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {sit.behaviorsActivated.map((b, bIdx) => (
                        <span
                          key={bIdx}
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 8. Boas Práticas e Comportamentos Esperados */}
          <section
            id="boas-praticas"
            className="scroll-mt-24 space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80"
          >
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              8. Boas Práticas e Comportamentos Esperados
            </h2>

            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <ul className="space-y-2.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {competency.bestPractices.map((bp, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                      0{idx + 1}.
                    </span>
                    <span>{bp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 9. Erros de Comportamento a Evitar */}
          <section
            id="erros-evitar"
            className="scroll-mt-24 space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80"
          >
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              9. Erros de Comportamento a Evitar
            </h2>

            <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-5 dark:border-amber-900/50 dark:bg-amber-950/20">
              <ul className="space-y-2.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {competency.pitfallsToAvoid.map((pitfall, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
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

          {/* 10. Síntese dos Aspetos Fundamentais */}
          <section
            id="sintese-competencia"
            className="scroll-mt-24 space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80"
          >
            <div className="rounded-xl border border-slate-200 bg-slate-900 p-6 text-white dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-lg font-bold text-white">
                10. Síntese dos Aspetos Fundamentais
              </h2>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-200">
                {competency.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Navegação Anterior / Próxima Competência */}
          <nav
            aria-label="Navegação entre competências"
            className="flex flex-col gap-3 border-t border-slate-200 pt-8 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800"
          >
            {prevComp ? (
              <button
                type="button"
                onClick={() => onSelectCompetency(prevComp.id)}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-blue-600/50 hover:bg-slate-50 sm:max-w-xs dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/50 dark:hover:bg-slate-800/70"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Competência anterior
                  </div>
                  <div className="truncate font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {prevComp.number}. {prevComp.title}
                  </div>
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextComp ? (
              <button
                type="button"
                onClick={() => onSelectCompetency(nextComp.id)}
                className="flex items-center justify-end gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-right transition-colors hover:border-blue-600/50 hover:bg-slate-50 sm:max-w-xs dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/50 dark:hover:bg-slate-800/70"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Próxima competência
                  </div>
                  <div className="truncate font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {nextComp.number}. {nextComp.title}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSelectDifferentiation}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-blue-400 dark:hover:bg-slate-800"
              >
                Consultar Diferenciação entre Competências
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </nav>
        </article>

        {/* Índice Lateral Direito */}
        <aside className="hidden xl:block">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Nesta Competência
              </div>
              <ul className="mt-3 space-y-1.5">
                {TOC_ITEMS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className="w-full text-left text-xs leading-snug text-slate-600 transition-colors hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Guias Complementares
              </div>
              <div className="mt-2.5 space-y-2">
                <button
                  type="button"
                  onClick={onSelectStarMethodology}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                >
                  <Compass className="h-3.5 w-3.5 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <span>Metodologia STAR</span>
                </button>
                <button
                  type="button"
                  onClick={onSelectDifferentiation}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                >
                  <Layers className="h-3.5 w-3.5 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <span>Diferenciação Comparativa</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
