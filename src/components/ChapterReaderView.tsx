import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  FolderKanban,
  Info,
  Terminal,
  Wrench,
} from 'lucide-react';
import { ChapterContent, ModuleData, ModuleTab } from '../types/knowledge';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { CodeBlock } from './CodeBlock';

interface ChapterReaderViewProps {
  module: ModuleData;
  chapter: ChapterContent;
  onBackToDashboard: () => void;
  onBackToModule: () => void;
  onSelectChapter: (chapterId: string) => void;
  onOpenModuleTab?: (tab: ModuleTab) => void;
}

export function ChapterReaderView({
  module,
  chapter,
  onBackToDashboard,
  onBackToModule,
  onSelectChapter,
  onOpenModuleTab,
}: ChapterReaderViewProps) {
  const chapterIndex = module.chapters.findIndex((c) => c.id === chapter.id);
  const prevChapter = chapterIndex > 0 ? module.chapters[chapterIndex - 1] : null;
  const nextChapter =
    chapterIndex >= 0 && chapterIndex < module.chapters.length - 1
      ? module.chapters[chapterIndex + 1]
      : null;

  const tocItems = [
    { id: 'definicao', label: '1. Definição e Enquadramento' },
    { id: 'fundamentos', label: '2. Fundamentos Teóricos' },
    { id: 'detalhes-tecnicos', label: '3. Explicação Técnica Detalhada' },
    { id: 'arquitetura', label: '4. Funcionamento, Arquitetura e Componentes' },
    { id: 'exemplos-codigo', label: '5. Utilização, Exemplos e Configurações' },
    ...(chapter.comparisonTable
      ? [{ id: 'tabela-comparativa', label: '6. Comparação Técnica' }]
      : []),
    { id: 'vantagens-limitacoes', label: '7. Vantagens e Limitações' },
    { id: 'boas-praticas', label: '8. Boas Práticas e Casos Empresariais' },
    { id: 'relacoes', label: '9. Relação com Outras Tecnologias' },
    { id: 'sintese', label: '10. Síntese dos Conceitos Fundamentais' },
  ];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
      {/* Barra superior de localização e regresso */}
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
            onClick={onBackToModule}
            className="hover:text-blue-700 dark:hover:text-blue-400"
          >
            Módulo {module.number} · {module.shortTitle}
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-slate-900 dark:text-slate-100">
            Capítulo {chapter.number}
          </span>
        </nav>

        <button
          type="button"
          onClick={onBackToModule}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Regressar ao módulo
        </button>
      </div>

      {/* Área principal de leitura + Índice de conteúdos lateral */}
      <div className="mt-8 grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,1fr)_240px]">
        <article className="min-w-0 max-w-4xl space-y-10">
          {/* Cabeçalho do Capítulo */}
          <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="font-mono font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                Módulo {module.number} · Capítulo {chapter.number} de{' '}
                {String(module.chapters.length).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{module.title}</span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {chapter.title}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {chapter.subtitle}
            </p>
          </header>

          {/* 1. Definição e Enquadramento */}
          <section id="definicao" className="scroll-mt-24 space-y-3">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Definição e Enquadramento
            </h2>
            {chapter.definition.map((p, i) => (
              <p
                key={i}
                className="text-[15.5px] leading-7 text-slate-700 dark:text-slate-300"
              >
                {p}
              </p>
            ))}
          </section>

          {/* 2. Fundamentos Teóricos */}
          <section id="fundamentos" className="scroll-mt-24 space-y-3 border-t border-slate-100 pt-8 dark:border-slate-800/80">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Fundamentos Teóricos
            </h2>
            {chapter.theory.map((p, i) => (
              <p
                key={i}
                className="text-[15.5px] leading-7 text-slate-700 dark:text-slate-300"
              >
                {p}
              </p>
            ))}
          </section>

          {/* 3. Explicação Técnica Detalhada */}
          <section id="detalhes-tecnicos" className="scroll-mt-24 space-y-6 border-t border-slate-100 pt-8 dark:border-slate-800/80">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Explicação Técnica Detalhada
            </h2>
            {chapter.technicalDetails.map((sub) => (
              <div
                key={sub.id}
                id={sub.id}
                className="scroll-mt-24 space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {sub.title}
                </h3>
                {sub.content.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-[15px] leading-7 text-slate-700 dark:text-slate-300"
                  >
                    {p}
                  </p>
                ))}
              </div>
            ))}

            {chapter.callouts && chapter.callouts.length > 0 && (
              <div className="space-y-3 pt-1">
                {chapter.callouts.map((callout, idx) => {
                  const isWarning = callout.variant === 'warning';
                  const isBest = callout.variant === 'best-practice';
                  const containerClass = isWarning
                    ? 'border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/25'
                    : isBest
                    ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/25'
                    : 'border-blue-200 bg-blue-50/70 dark:border-blue-900/60 dark:bg-blue-950/25';
                  const titleClass = isWarning
                    ? 'text-amber-950 dark:text-amber-300'
                    : isBest
                    ? 'text-emerald-950 dark:text-emerald-300'
                    : 'text-blue-950 dark:text-blue-300';
                  const Icon = isWarning
                    ? AlertTriangle
                    : isBest
                    ? CheckCircle2
                    : Info;
                  const iconClass = isWarning
                    ? 'text-amber-600 dark:text-amber-400'
                    : isBest
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-blue-600 dark:text-blue-400';

                  return (
                    <div
                      key={idx}
                      className={`rounded-xl border p-4 ${containerClass}`}
                    >
                      <div className="flex items-start gap-3">
                        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconClass}`} aria-hidden="true" />
                        <div className="min-w-0">
                          <div className={`font-display text-sm font-semibold ${titleClass}`}>
                            {callout.title}
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                            {callout.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 4. Funcionamento, Arquitetura e Componentes */}
          <section id="arquitetura" className="scroll-mt-24 space-y-5 border-t border-slate-100 pt-8 dark:border-slate-800/80">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Funcionamento, Arquitetura e Componentes Principais
            </h2>
            {chapter.architecture.description.map((p, i) => (
              <p
                key={i}
                className="text-[15.5px] leading-7 text-slate-700 dark:text-slate-300"
              >
                {p}
              </p>
            ))}

            {chapter.architecture.diagramId && (
              <div className="pt-1">
                <ArchitectureDiagram diagramId={chapter.architecture.diagramId} />
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {chapter.architecture.components.map((comp, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {comp.name}
                  </div>
                  <p className="mt-1 text-sm font-medium text-blue-800 dark:text-blue-300">
                    {comp.role}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {comp.details}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Exemplos de Utilização, Código e Configurações */}
          <section id="exemplos-codigo" className="scroll-mt-24 space-y-5 border-t border-slate-100 pt-8 dark:border-slate-800/80">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Exemplos de Utilização e Configurações Técnicas
            </h2>

            <ul className="space-y-2 text-[15px] leading-7 text-slate-700 dark:text-slate-300">
              {chapter.usageExamples.map((ex, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" aria-hidden="true" />
                  <span>{ex}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-5">
              {chapter.codeExamples.map((codeEx, idx) => (
                <CodeBlock
                  key={idx}
                  title={codeEx.title}
                  language={codeEx.language}
                  code={codeEx.code}
                  explanation={codeEx.explanation}
                />
              ))}
            </div>
          </section>

          {/* 6. Tabela Comparativa (se aplicável) */}
          {chapter.comparisonTable && (
            <section id="tabela-comparativa" className="scroll-mt-24 space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {chapter.comparisonTable.title}
              </h2>
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/90">
                      {chapter.comparisonTable.headers.map((header, hIdx) => (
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
                    {chapter.comparisonTable.rows.map((row, rIdx) => (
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
          )}

          {/* 7. Vantagens e Limitações */}
          <section id="vantagens-limitacoes" className="scroll-mt-24 space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Vantagens e Limitações
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="font-display text-sm font-semibold text-emerald-800 dark:text-emerald-400">
                  Vantagens Técnicas
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {chapter.advantages.map((adv, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" aria-hidden="true" />
                      <span>{adv}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="font-display text-sm font-semibold text-amber-800 dark:text-amber-400">
                  Limitações e Compromissos
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {chapter.limitations.map((lim, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" aria-hidden="true" />
                      <span>{lim}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 8. Boas Práticas & Casos de Utilização Empresariais */}
          <section id="boas-praticas" className="scroll-mt-24 space-y-6 border-t border-slate-100 pt-8 dark:border-slate-800/80">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Boas Práticas e Casos de Utilização Empresariais
            </h2>

            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-5 dark:border-blue-900/60 dark:bg-blue-950/25">
              <h3 className="font-display text-sm font-semibold text-blue-950 dark:text-blue-300">
                Boas Práticas Recomendadas
              </h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {chapter.bestPractices.map((bp, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                      0{idx + 1}.
                    </span>
                    <span>{bp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Casos de Utilização em Contexto Empresarial
              </h3>
              <ul className="space-y-2 text-[15px] leading-7 text-slate-700 dark:text-slate-300">
                {chapter.enterpriseUseCases.map((uc, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                    <span>{uc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 9. Relação com Outras Tecnologias */}
          <section id="relacoes" className="scroll-mt-24 space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Relação com Outras Tecnologias
            </h2>
            <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {chapter.relatedTechnologies.map((rel, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:gap-4"
                >
                  <span className="shrink-0 font-display text-sm font-semibold text-slate-900 sm:w-56 dark:text-white">
                    {rel.name}
                  </span>
                  <span className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {rel.relationship}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 10. Síntese dos Conceitos Fundamentais */}
          <section id="sintese" className="scroll-mt-24 space-y-4 border-t border-slate-100 pt-8 dark:border-slate-800/80">
            <div className="rounded-xl border border-slate-200 bg-slate-900 p-6 text-white dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-lg font-bold text-white">
                Síntese dos Conceitos Fundamentais
              </h2>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-200">
                {chapter.summary.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Cartão: Praticar este tema agora (Ligação direta para Projetos Simples, Labs e Ferramentas) */}
          {onOpenModuleTab && (module.projects?.length || module.setupGuide || module.toolsGuide) && (
            <section className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <div className="text-xs font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                Aplicar na Prática · Módulo {module.number}
              </div>
              <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                Praticar este tema agora
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Passe da teoria à execução rápida com projetos de Primeiros Passos (15–30 min), guias passo a passo ou ferramentas profissionais do módulo.
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2.5">
                {module.projects && module.projects.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onOpenModuleTab('projects')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
                  >
                    <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
                    Projetos &amp; Primeiros Passos ({module.projects.length})
                  </button>
                )}
                {module.setupGuide && (
                  <button
                    type="button"
                    onClick={() => onOpenModuleTab('setup')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-50 dark:border-blue-800 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-blue-950/50"
                  >
                    <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                    Guia de Instalação &amp; Labs
                  </button>
                )}
                {module.toolsGuide && (
                  <button
                    type="button"
                    onClick={() => onOpenModuleTab('tools')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-3.5 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-50 dark:border-amber-800 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-amber-950/50"
                  >
                    <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                    Ferramentas ({module.toolsGuide.tools.map((t) => t.name).join(', ')})
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Navegação Anterior / Próximo Capítulo */}
          <nav
            aria-label="Navegação entre capítulos"
            className="flex flex-col gap-3 border-t border-slate-200 pt-8 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800"
          >
            {prevChapter ? (
              <button
                type="button"
                onClick={() => onSelectChapter(prevChapter.id)}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-blue-600/50 hover:bg-slate-50 sm:max-w-xs dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/50 dark:hover:bg-slate-800/70"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Capítulo anterior
                  </div>
                  <div className="truncate font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {prevChapter.number}. {prevChapter.title}
                  </div>
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextChapter ? (
              <button
                type="button"
                onClick={() => onSelectChapter(nextChapter.id)}
                className="flex items-center justify-end gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-right transition-colors hover:border-blue-600/50 hover:bg-slate-50 sm:max-w-xs dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/50 dark:hover:bg-slate-800/70"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Próximo capítulo
                  </div>
                  <div className="truncate font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {nextChapter.number}. {nextChapter.title}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onBackToModule}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-blue-400 dark:hover:bg-slate-800"
              >
                Concluir módulo · Voltar ao índice
              </button>
            )}
          </nav>
        </article>

        {/* Índice lateral direito (Table of Contents) */}
        <aside className="hidden xl:block">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Neste Capítulo
              </div>
              <ul className="mt-3 space-y-1.5">
                {tocItems.map((item) => (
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

            {onOpenModuleTab && (module.projects?.length || module.setupGuide || module.toolsGuide) && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Praticar este Módulo
                </div>
                <div className="mt-2.5 flex flex-col gap-1.5">
                  {module.projects && module.projects.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onOpenModuleTab('projects')}
                      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
                    >
                      <FolderKanban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Projetos ({module.projects.length})</span>
                    </button>
                  )}
                  {module.setupGuide && (
                    <button
                      type="button"
                      onClick={() => onOpenModuleTab('setup')}
                      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/30"
                    >
                      <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Instalar &amp; Labs</span>
                    </button>
                  )}
                  {module.toolsGuide && (
                    <button
                      type="button"
                      onClick={() => onOpenModuleTab('tools')}
                      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium text-amber-800 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/30"
                    >
                      <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Ferramentas</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
