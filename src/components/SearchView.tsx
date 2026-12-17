import { ArrowRight, Search } from 'lucide-react';
import { MODULES } from '../data';
import { SearchResult } from '../types/knowledge';
import { searchKnowledge } from '../utils/search';

interface SearchViewProps {
  query: string;
  onSelectResult: (result: SearchResult) => void;
  onBackToDashboard: () => void;
}

const MATCH_TYPE_LABEL: Record<SearchResult['matchType'], string> = {
  module: 'Módulo',
  chapter: 'Capítulo',
  subtopic: 'Subcapítulo',
  content: 'Conteúdo técnico',
  code: 'Código e configuração',
  competency: 'Competência comportamental',
  methodology: 'Metodologia / Comparação',
  project: 'Projeto Prático',
  tool: 'Ferramenta IA & Segurança',
};

export function SearchView({ query, onSelectResult, onBackToDashboard }: SearchViewProps) {
  const results = searchKnowledge(query, 60);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Pesquisa Global na Biblioteca
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Resultados para “{query}”
          </h1>
          <p className="mt-1 text-sm text-slate-500 tabular-nums dark:text-slate-400">
            {results.length} {results.length === 1 ? 'correspondência encontrada' : 'correspondências encontradas'} nos {MODULES.length} módulos técnicos e competências
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToDashboard}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Regressar ao Dashboard
        </button>
      </div>

      {results.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <Search className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
            Sem resultados correspondentes
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Experimente pesquisar por termos como “Kafka”, “Kubernetes”, “Veeam”, “Prompt Injection”, “UEBA”, “Colaboração”, “STAR” ou “RGPD”.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {results.map((res, idx) => (
            <li key={`${res.chapterId}-${idx}`}>
              <button
                type="button"
                onClick={() => onSelectResult(res)}
                className="group w-full rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-600/50 hover:bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/50 dark:hover:bg-slate-900/80"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  {res.area === 'competencies' ? (
                    <span>
                      <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                        {res.targetType === 'competency'
                          ? `Competência ${res.chapterNumber}`
                          : 'Desenvolvimento de Competências'}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{res.moduleTitle}</span>
                    </span>
                  ) : res.area === 'ai-cyber' ? (
                    <span>
                      <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                        AI &amp; Cibersegurança
                      </span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>
                        {res.targetType === 'module-tools'
                          ? 'Ferramentas'
                          : res.targetType === 'module-projects'
                          ? 'Projetos Práticos'
                          : `Capítulo ${res.chapterNumber}`}
                      </span>
                    </span>
                  ) : (
                    <span>
                      <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                        Módulo {res.moduleNumber}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{res.moduleTitle}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>Capítulo {res.chapterNumber}</span>
                    </span>
                  )}
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {MATCH_TYPE_LABEL[res.matchType]}
                  </span>
                </div>

                <h2 className="mt-1.5 font-display text-base font-semibold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300">
                  {res.chapterTitle}
                  {res.subtopicTitle ? ` — ${res.subtopicTitle}` : ''}
                </h2>

                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {res.excerpt}
                </p>

                <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {res.area === 'competencies'
                    ? 'Abrir secção diretamente'
                    : res.targetType === 'module-tools'
                    ? 'Abrir separador Ferramentas'
                    : res.targetType === 'module-projects'
                    ? 'Abrir separador Projetos'
                    : 'Abrir capítulo diretamente'}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
