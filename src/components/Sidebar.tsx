import { useEffect, useState } from 'react';
import { Award, BrainCircuit, ChevronDown, ChevronRight, Compass, FolderKanban, Layers, LayoutDashboard, Terminal, Wrench, X } from 'lucide-react';
import { MODULES } from '../data';
import { AI_CYBERSECURITY_MODULE } from '../data/aiCybersecurity';
import { COMPETENCIES } from '../data/competencies';
import { ModuleTab } from '../types/knowledge';
import { ModuleIcon } from './ModuleIcon';

export type CompetencyNavSection =
  | { kind: 'overview' }
  | { kind: 'competency'; competencyId: string }
  | { kind: 'star' }
  | { kind: 'diff' }
  | null;

interface SidebarProps {
  activeModuleId: string | null;
  activeModuleTab?: ModuleTab;
  activeChapterId: string | null;
  activeCompetencySection?: CompetencyNavSection;
  activeAiCyber?: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectDashboard: () => void;
  onSelectModule: (moduleId: string, tab?: ModuleTab) => void;
  onSelectChapter: (moduleId: string, chapterId: string, subtopicId?: string) => void;
  onSelectCompetenciesOverview: () => void;
  onSelectCompetency: (competencyId: string) => void;
  onSelectStarMethodology: () => void;
  onSelectDifferentiation: () => void;
  onSelectAiCyber: (tab?: ModuleTab) => void;
  onSelectAiCyberChapter: (chapterId: string, subtopicId?: string) => void;
}

export function Sidebar({
  activeModuleId,
  activeModuleTab,
  activeChapterId,
  activeCompetencySection = null,
  activeAiCyber = false,
  mobileOpen,
  onCloseMobile,
  onSelectDashboard,
  onSelectModule,
  onSelectChapter,
  onSelectCompetenciesOverview,
  onSelectCompetency,
  onSelectStarMethodology,
  onSelectDifferentiation,
  onSelectAiCyber,
  onSelectAiCyberChapter,
}: SidebarProps) {
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({});
  const [competenciesExpanded, setCompetenciesExpanded] = useState<boolean>(true);
  const [aiCyberExpanded, setAiCyberExpanded] = useState<boolean>(false);

  useEffect(() => {
    if (activeModuleId) {
      setExpandedModules((prev) => ({ ...prev, [activeModuleId]: true }));
    }
  }, [activeModuleId]);

  useEffect(() => {
    if (activeChapterId) {
      setExpandedChapters((prev) => ({ ...prev, [activeChapterId]: true }));
    }
  }, [activeChapterId]);

  useEffect(() => {
    if (activeCompetencySection) {
      setCompetenciesExpanded(true);
    }
  }, [activeCompetencySection]);

  useEffect(() => {
    if (activeAiCyber) {
      setAiCyberExpanded(true);
    }
  }, [activeAiCyber]);

  const toggleModuleExpand = (modId: string) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const toggleChapterExpand = (chId: string) => {
    setExpandedChapters((prev) => ({ ...prev, [chId]: !prev[chId] }));
  };

  const isDashboardActive =
    activeModuleId === null && activeCompetencySection === null && !activeAiCyber;

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 lg:hidden dark:border-slate-800">
        <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
          Navegação Geral
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label="Fechar menu"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav
        aria-label="Navegação principal de módulos e competências"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <div className="mb-3">
          <button
            type="button"
            onClick={() => {
              onSelectDashboard();
              onCloseMobile();
            }}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isDashboardActive
                ? 'bg-slate-900 text-white dark:bg-blue-600 dark:text-white'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Dashboard</span>
          </button>
        </div>

        <div className="mb-2 px-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
          Conhecimento Técnico · Módulos
        </div>

        <ul className="space-y-1">
          {MODULES.map((mod) => {
            const isModuleActive = activeModuleId === mod.id;
            const isExpanded = Boolean(expandedModules[mod.id]);

            return (
              <li key={mod.id}>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => toggleModuleExpand(mod.id)}
                    className="flex h-8 w-6 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    aria-label={isExpanded ? `Recolher ${mod.shortTitle}` : `Expandir ${mod.shortTitle}`}
                    aria-expanded={isExpanded}
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectModule(mod.id);
                      onCloseMobile();
                    }}
                    className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] font-medium transition-colors ${
                      isModuleActive && !activeChapterId
                        ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                        : isModuleActive
                        ? 'text-blue-700 dark:text-blue-400'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <ModuleIcon name={mod.iconName} className="h-4 w-4 shrink-0 opacity-80" />
                    <span className="truncate">
                      <span className="mr-1 font-mono text-[11px] opacity-70 tabular-nums">
                        {mod.number}.
                      </span>
                      {mod.shortTitle}
                    </span>
                  </button>
                </div>

                {isExpanded && (
                  <ul className="mt-1 ml-6 space-y-0.5 border-l border-slate-200 pl-2 dark:border-slate-800">
                    {mod.setupGuide && (
                      <li>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectModule(mod.id, 'setup');
                            onCloseMobile();
                          }}
                          className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium transition-colors ${
                            isModuleActive && activeModuleTab === 'setup'
                              ? 'bg-blue-50 font-semibold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                              : 'text-blue-700 hover:bg-blue-50/70 dark:text-blue-400 dark:hover:bg-blue-950/30'
                          }`}
                        >
                          <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Instalar, Configurar e Testar</span>
                        </button>
                      </li>
                    )}
                    {mod.projects && mod.projects.length > 0 && (
                      <li>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectModule(mod.id, 'projects');
                            onCloseMobile();
                          }}
                          className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium transition-colors ${
                            isModuleActive && activeModuleTab === 'projects'
                              ? 'bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'text-emerald-700 hover:bg-emerald-50/70 dark:text-emerald-400 dark:hover:bg-emerald-950/30'
                          }`}
                        >
                          <FolderKanban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Projetos Práticos</span>
                        </button>
                      </li>
                    )}
                    {mod.toolsGuide && (
                      <li>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectModule(mod.id, 'tools');
                            onCloseMobile();
                          }}
                          className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium transition-colors ${
                            isModuleActive && activeModuleTab === 'tools'
                              ? 'bg-amber-50 font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'text-amber-800 hover:bg-amber-50/70 dark:text-amber-400 dark:hover:bg-amber-950/30'
                          }`}
                        >
                          <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            Ferramentas ({mod.toolsGuide.tools.map((t) => t.name).join(' · ')})
                          </span>
                        </button>
                      </li>
                    )}
                    {mod.chapters.map((ch) => {
                      const isChapterActive = activeChapterId === ch.id;
                      const isChapterExpanded = Boolean(expandedChapters[ch.id]);
                      const hasSubtopics = ch.technicalDetails.length > 0;

                      return (
                        <li key={ch.id}>
                          <div className="flex items-start gap-1">
                            {hasSubtopics && (
                              <button
                                type="button"
                                onClick={() => toggleChapterExpand(ch.id)}
                                className="mt-1 flex h-5 w-4 shrink-0 items-center justify-center rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                                aria-label={isChapterExpanded ? 'Recolher subcapítulos' : 'Expandir subcapítulos'}
                                aria-expanded={isChapterExpanded}
                              >
                                {isChapterExpanded ? (
                                  <ChevronDown className="h-3 w-3" aria-hidden="true" />
                                ) : (
                                  <ChevronRight className="h-3 w-3" aria-hidden="true" />
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                onSelectChapter(mod.id, ch.id);
                                onCloseMobile();
                              }}
                              className={`flex-1 rounded-md px-2 py-1 text-left text-xs leading-snug transition-colors ${
                                isChapterActive
                                  ? 'bg-blue-50 font-semibold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
                              }`}
                            >
                              <span className="mr-1 font-mono text-[10px] opacity-70 tabular-nums">
                                {ch.number}.
                              </span>
                              {ch.title}
                            </button>
                          </div>

                          {hasSubtopics && isChapterExpanded && (
                            <ul className="mt-0.5 ml-5 space-y-0.5 border-l border-slate-200 pl-2 dark:border-slate-800">
                              {ch.technicalDetails.map((sub) => (
                                <li key={sub.id}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onSelectChapter(mod.id, ch.id, sub.id);
                                      onCloseMobile();
                                    }}
                                    className="w-full rounded px-1.5 py-1 text-left text-[11px] leading-snug text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200"
                                  >
                                    {sub.title}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>

        {/* Área 2: Desenvolvimento de Competências */}
        <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="mb-2 px-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Desenvolvimento de Competências
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCompetenciesExpanded((prev) => !prev)}
              className="flex h-8 w-6 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label={
                competenciesExpanded
                  ? 'Recolher Entrevista de Avaliação de Competências'
                  : 'Expandir Entrevista de Avaliação de Competências'
              }
              aria-expanded={competenciesExpanded}
            >
              {competenciesExpanded ? (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectCompetenciesOverview();
                onCloseMobile();
              }}
              className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] font-medium transition-colors ${
                activeCompetencySection?.kind === 'overview'
                  ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                  : activeCompetencySection !== null
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
              }`}
            >
              <Award className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
              <span className="leading-snug">Entrevista de Avaliação de Competências</span>
            </button>
          </div>

          {competenciesExpanded && (
            <ul className="mt-1 ml-6 space-y-0.5 border-l border-slate-200 pl-2 dark:border-slate-800">
              {COMPETENCIES.map((comp) => {
                const isActive =
                  activeCompetencySection?.kind === 'competency' &&
                  activeCompetencySection.competencyId === comp.id;
                return (
                  <li key={comp.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCompetency(comp.id);
                        onCloseMobile();
                      }}
                      className={`flex w-full items-start gap-1.5 rounded-md px-2 py-1.5 text-left text-xs leading-snug transition-colors ${
                        isActive
                          ? 'bg-blue-50 font-semibold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
                      }`}
                    >
                      <span className="mt-0.5 font-mono text-[10px] opacity-70 tabular-nums">
                        {comp.number}.
                      </span>
                      <span>{comp.title}</span>
                    </button>
                  </li>
                );
              })}

              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onSelectStarMethodology();
                    onCloseMobile();
                  }}
                  className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium transition-colors ${
                    activeCompetencySection?.kind === 'star'
                      ? 'bg-blue-50 font-semibold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'text-blue-700 hover:bg-blue-50/70 dark:text-blue-400 dark:hover:bg-blue-950/30'
                  }`}
                >
                  <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Metodologia STAR</span>
                </button>
              </li>

              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectDifferentiation();
                    onCloseMobile();
                  }}
                  className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium transition-colors ${
                    activeCompetencySection?.kind === 'diff'
                      ? 'bg-blue-50 font-semibold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'text-blue-700 hover:bg-blue-50/70 dark:text-blue-400 dark:hover:bg-blue-950/30'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Diferenciação Comparativa</span>
                </button>
              </li>
            </ul>
          )}
        </div>
        {/* Área 3: Especialização AI & Cibersegurança */}
        <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="mb-2 px-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Segurança & Inteligência Artificial
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setAiCyberExpanded((prev) => !prev)}
              className="flex h-8 w-6 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label={
                aiCyberExpanded
                  ? 'Recolher AI & Cibersegurança'
                  : 'Expandir AI & Cibersegurança'
              }
              aria-expanded={aiCyberExpanded}
            >
              {aiCyberExpanded ? (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectAiCyber('chapters');
                onCloseMobile();
              }}
              className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] font-medium transition-colors ${
                activeAiCyber &&
                !activeChapterId &&
                activeModuleTab !== 'setup' &&
                activeModuleTab !== 'projects' &&
                activeModuleTab !== 'tools'
                  ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                  : activeAiCyber
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
              }`}
            >
              <BrainCircuit className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
              <span className="truncate">AI & Cibersegurança</span>
            </button>
          </div>

          {aiCyberExpanded && (
            <ul className="mt-1 ml-6 space-y-0.5 border-l border-slate-200 pl-2 dark:border-slate-800">
              {AI_CYBERSECURITY_MODULE.setupGuide && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectAiCyber('setup');
                      onCloseMobile();
                    }}
                    className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium transition-colors ${
                      activeAiCyber && activeModuleTab === 'setup'
                        ? 'bg-blue-50 font-semibold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                        : 'text-blue-700 hover:bg-blue-50/70 dark:text-blue-400 dark:hover:bg-blue-950/30'
                    }`}
                  >
                    <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Instalar, Configurar e Testar</span>
                  </button>
                </li>
              )}
              {AI_CYBERSECURITY_MODULE.projects && AI_CYBERSECURITY_MODULE.projects.length > 0 && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectAiCyber('projects');
                      onCloseMobile();
                    }}
                    className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium transition-colors ${
                      activeAiCyber && activeModuleTab === 'projects'
                        ? 'bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'text-emerald-700 hover:bg-emerald-50/70 dark:text-emerald-400 dark:hover:bg-emerald-950/30'
                    }`}
                  >
                    <FolderKanban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Projetos Práticos</span>
                  </button>
                </li>
              )}
              {AI_CYBERSECURITY_MODULE.toolsGuide && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectAiCyber('tools');
                      onCloseMobile();
                    }}
                    className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium transition-colors ${
                      activeAiCyber && activeModuleTab === 'tools'
                        ? 'bg-amber-50 font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'text-amber-800 hover:bg-amber-50/70 dark:text-amber-400 dark:hover:bg-amber-950/30'
                    }`}
                  >
                    <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Ferramentas (ARTEX)</span>
                  </button>
                </li>
              )}

              {AI_CYBERSECURITY_MODULE.chapters.map((ch) => {
                const isChActive = activeAiCyber && activeChapterId === ch.id;
                return (
                  <li key={ch.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectAiCyberChapter(ch.id);
                        onCloseMobile();
                      }}
                      className={`flex w-full items-start gap-1.5 rounded-md px-2 py-1 text-left text-xs leading-snug transition-colors ${
                        isChActive
                          ? 'bg-blue-50 font-semibold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
                      }`}
                    >
                      <span className="mt-0.5 font-mono text-[10px] opacity-70 tabular-nums">
                        {ch.number}.
                      </span>
                      <span>{ch.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white lg:block dark:border-slate-800 dark:bg-slate-950">
        <div className="sticky top-16 h-[calc(100vh-4rem)]">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-80 max-w-[85vw] border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
