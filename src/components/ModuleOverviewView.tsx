import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';
import { ModuleData } from '../types/knowledge';
import { ModuleIcon } from './ModuleIcon';

interface ModuleOverviewViewProps {
  module: ModuleData;
  onBackToDashboard: () => void;
  onSelectChapter: (chapterId: string, subtopicId?: string) => void;
}

export function ModuleOverviewView({
  module,
  onBackToDashboard,
  onSelectChapter,
}: ModuleOverviewViewProps) {
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(module.chapters.map((c) => [c.id, true]))
  );

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const expandAll = () => {
    setExpandedChapters(Object.fromEntries(module.chapters.map((c) => [c.id, true])));
  };

  const collapseAll = () => {
    setExpandedChapters({});
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
      {/* Breadcrumb + Voltar */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Centro de Conhecimento
        </button>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-slate-900 dark:text-slate-100">
          Módulo {module.number} · {module.shortTitle}
        </span>
      </nav>

      {/* Cabeçalho do Módulo */}
      <header className="mt-5 border-b border-slate-200 pb-8 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
            Módulo {module.number}
          </span>
          <span aria-hidden="true">·</span>
          <span>{module.domainLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{module.chapters.length} capítulos</span>
        </div>

        <div className="mt-3 flex items-start gap-4">
          <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 sm:flex dark:border-slate-800 dark:bg-slate-900 dark:text-blue-400">
            <ModuleIcon name={module.iconName} className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {module.title}
            </h1>
            <p className="mt-2.5 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {module.description}
            </p>
          </div>
        </div>

        {/* Objetivos de Estudo */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Competências e Domínios Abordados
          </h2>
          <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {module.objectives.map((obj, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
              >
                <span className="mt-0.5 font-mono text-xs font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                  0{idx + 1}.
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

        {module.chapters.length > 0 && (
          <div className="mt-6">
            <button
              type="button"
              onClick={() => onSelectChapter(module.chapters[0].id)}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              Iniciar leitura pelo Capítulo 01
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </header>

      {/* Índice Expansível de Capítulos e Subcapítulos */}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Estrutura e Capítulos do Módulo
          </h2>
          <div className="flex items-center gap-3 text-xs font-medium">
            <button
              type="button"
              onClick={expandAll}
              className="text-slate-600 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400"
            >
              Expandir tudo
            </button>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={collapseAll}
              className="text-slate-600 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400"
            >
              Recolher tudo
            </button>
          </div>
        </div>

        <div className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {module.chapters.map((chapter) => {
            const isExpanded = Boolean(expandedChapters[chapter.id]);
            return (
              <div key={chapter.id} className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleChapter(chapter.id)}
                      className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                      aria-label={isExpanded ? 'Recolher subsecções' : 'Expandir subsecções'}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelectChapter(chapter.id)}
                        className="text-left font-display text-base font-semibold text-slate-900 hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300 dark:hover:text-blue-400"
                      >
                        <span className="mr-2 font-mono text-sm text-blue-700 tabular-nums dark:text-blue-400">
                          {chapter.number}.
                        </span>
                        {chapter.title}
                      </button>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                        {chapter.subtitle}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectChapter(chapter.id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-600/50 hover:text-blue-700 whitespace-nowrap dark:border-slate-700 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
                  >
                    Ler capítulo
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                {isExpanded && (
                  <div className="mt-3 ml-10 space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800/80">
                    {chapter.technicalDetails.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => onSelectChapter(chapter.id, sub.id)}
                        className="block w-full rounded-md px-2.5 py-1 text-left text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-blue-700 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-blue-400"
                      >
                        {sub.title}
                      </button>
                    ))}
                    <div className="flex flex-wrap gap-x-3 gap-y-1 px-2.5 pt-1 text-[11px] text-slate-400 dark:text-slate-500">
                      <span>Definição e Teoria</span>
                      <span aria-hidden="true">·</span>
                      <span>Arquitetura e Componentes</span>
                      {chapter.codeExamples.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{chapter.codeExamples.length} exemplo(s) técnico(s)</span>
                        </>
                      )}
                      {chapter.architecture.diagramId && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Diagrama incluído</span>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
