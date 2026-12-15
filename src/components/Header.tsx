import { useEffect, useRef, useState } from 'react';
import { BookOpen, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { ModuleData, SearchResult } from '../types/knowledge';
import { searchKnowledge } from '../utils/search';

interface HeaderProps {
  activeModule: ModuleData | null;
  breadcrumbLabel?: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onGoHome: () => void;
  onOpenMobileMenu: () => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  onSelectSearchResult: (result: SearchResult) => void;
  onShowAllSearchResults: () => void;
}

export function Header({
  activeModule,
  breadcrumbLabel,
  theme,
  onToggleTheme,
  onGoHome,
  onOpenMobileMenu,
  searchQuery,
  onSearchQueryChange,
  onSelectSearchResult,
  onShowAllSearchResults,
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const quickResults = searchQuery.trim().length >= 2 ? searchKnowledge(searchQuery, 8) : [];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setDropdownOpen(true);
      } else if (e.key === 'Escape') {
        setDropdownOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length >= 2) {
      setDropdownOpen(false);
      onShowAllSearchResults();
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        {/* Zona 1: Menu mobile + Logótipo + Indicador do módulo selecionado */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 lg:hidden dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
            aria-label="Abrir navegação"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="flex shrink-0 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-blue-600">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-white">
              TECH KNOWLEDGE
            </span>
          </button>

          <div className="hidden items-center gap-2 text-sm text-slate-500 xl:flex dark:text-slate-400">
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              /
            </span>
            <span className="max-w-[280px] truncate font-medium text-slate-700 dark:text-slate-200">
              {breadcrumbLabel
                ? breadcrumbLabel
                : activeModule
                ? `${activeModule.number}. ${activeModule.shortTitle}`
                : 'Centro de Conhecimento Técnico'}
            </span>
          </div>
        </div>

        {/* Zona 2: Pesquisa global */}
        <div ref={containerRef} className="relative w-full max-w-md">
          <form onSubmit={handleSubmit} role="search">
            <label htmlFor="global-search" className="sr-only">
              Pesquisar conceitos, tecnologias e capítulos
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                id="global-search"
                type="search"
                value={searchQuery}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  onSearchQueryChange(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder="Pesquisar Kafka, Veeam, AI Security, OWASP LLM, STAR..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-16 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-950"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    onSearchQueryChange('');
                    inputRef.current?.focus();
                  }}
                  className="absolute right-2.5 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  aria-label="Limpar pesquisa"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : (
                <span className="pointer-events-none absolute right-2.5 hidden font-mono text-[11px] text-slate-400 sm:inline">
                  Ctrl+K
                </span>
              )}
            </div>
          </form>

          {dropdownOpen && searchQuery.trim().length >= 2 && (
            <div className="absolute right-0 left-0 top-12 z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900">
              {quickResults.length === 0 ? (
                <div className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  Nenhum conceito encontrado para “{searchQuery}”.
                </div>
              ) : (
                <>
                  <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                    {quickResults.map((res, idx) => (
                      <li key={`${res.chapterId}-${idx}`}>
                        <button
                          type="button"
                          onClick={() => {
                            setDropdownOpen(false);
                            onSelectSearchResult(res);
                          }}
                          className="w-full px-4 py-3 text-left transition-colors hover:bg-slate-50 focus:bg-slate-50 focus:outline-none dark:hover:bg-slate-800/70 dark:focus:bg-slate-800/70"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {res.chapterTitle}
                            </span>
                            <span className="shrink-0 font-mono text-[11px] text-blue-700 dark:text-blue-400">
                              {res.area === 'competencies'
                                ? res.targetType === 'competency'
                                  ? `Comp. ${res.chapterNumber}`
                                  : 'Competências'
                                : res.area === 'ai-cyber'
                                ? `AI Sec · ${res.chapterNumber}`
                                : `Mód. ${res.moduleNumber}`}
                            </span>
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {res.moduleTitle}
                            {res.subtopicTitle ? ` · ${res.subtopicTitle}` : ''}
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                            {res.excerpt}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-slate-200 bg-slate-50 px-4 py-2 dark:border-slate-800 dark:bg-slate-900/90">
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onShowAllSearchResults();
                      }}
                      className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
                    >
                      Ver todos os resultados para “{searchQuery}”
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Zona 3: Alternância entre modo claro e escuro */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label={theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span className="hidden sm:inline">Modo Claro</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-slate-600" aria-hidden="true" />
                <span className="hidden sm:inline">Modo Escuro</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
