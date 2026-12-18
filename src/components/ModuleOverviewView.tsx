import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Cpu,
  FolderKanban,
  Info,
  Laptop,
  Layers,
  Play,
  ShieldAlert,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import { ModuleData, ModuleSetupPhase, ModuleTab, ProjectLevel } from '../types/knowledge';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { CodeBlock } from './CodeBlock';
import { ModuleIcon } from './ModuleIcon';

interface ModuleOverviewViewProps {
  module: ModuleData;
  initialTab?: ModuleTab;
  onTabChange?: (tab: ModuleTab) => void;
  onBackToDashboard: () => void;
  onSelectChapter: (chapterId: string, subtopicId?: string) => void;
}

const PHASE_STYLES: Record<ModuleSetupPhase, { num: string; badge: string }> = {
  Instalar: {
    num: '01',
    badge:
      'border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
  },
  Configurar: {
    num: '02',
    badge:
      'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900/70 dark:bg-blue-950/60 dark:text-blue-300',
  },
  Testar: {
    num: '03',
    badge:
      'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/50 dark:text-emerald-300',
  },
};

const LEVEL_STYLES: Record<ProjectLevel, string> = {
  'Primeiros Passos':
    'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-900/60 dark:bg-teal-950/50 dark:text-teal-300',
  Iniciante:
    'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300',
  Intermédio:
    'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300',
  Avançado:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300',
};

export function ModuleOverviewView({
  module,
  initialTab = 'chapters',
  onTabChange,
  onBackToDashboard,
  onSelectChapter,
}: ModuleOverviewViewProps) {
  const [activeTab, setActiveTab] = useState<ModuleTab>(initialTab);
  const [projectLevelFilter, setProjectLevelFilter] = useState<'Todos' | ProjectLevel>('Todos');
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(module.chapters.map((c) => [c.id, true]))
  );

  useEffect(() => {
    setActiveTab(initialTab);
    setProjectLevelFilter('Todos');
  }, [initialTab, module.id]);

  const selectTab = (tab: ModuleTab) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const expandAll = () => {
    setExpandedChapters(Object.fromEntries(module.chapters.map((c) => [c.id, true])));
  };

  const collapseAll = () => {
    setExpandedChapters({});
  };

  const setupGuide = module.setupGuide;
  const toolsGuide = module.toolsGuide;
  const projects = module.projects ?? [];
  const filteredProjects =
    projectLevelFilter === 'Todos'
      ? projects
      : projects.filter((p) => p.level === projectLevelFilter);
  const modernPractice = module.modernPractice;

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
      <header className="mt-5 pb-6">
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

        {/* Prática Profissional Atual (Dia a Dia) */}
        {modernPractice && (
          <div className="mt-4 rounded-xl border border-blue-200/80 bg-blue-50/40 p-5 dark:border-blue-900/50 dark:bg-blue-950/20">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Prática Profissional Atual (Dia a Dia · 2025–2026)
              </h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {modernPractice.dayToDayContext}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="text-xs font-semibold text-blue-900 dark:text-blue-300">
                  O que as equipas aplicam hoje em produção
                </div>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {modernPractice.modernTrends.map((trend, tIdx) => (
                    <li key={tIdx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      <span>{trend}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs font-semibold text-amber-900 dark:text-amber-300">
                  Armadilhas comuns no dia a dia a evitar
                </div>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {modernPractice.commonPitfalls.map((pitfall, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      <span>{pitfall}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {module.chapters.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectChapter(module.chapters[0].id)}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              Iniciar leitura pelo Capítulo 01
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            {setupGuide && activeTab !== 'setup' && (
              <button
                type="button"
                onClick={() => selectTab('setup')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-blue-600/50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
              >
                <Terminal className="h-4 w-4" aria-hidden="true" />
                Instalar, Configurar e Testar
              </button>
            )}

            {projects.length > 0 && activeTab !== 'projects' && (
              <button
                type="button"
                onClick={() => selectTab('projects')}
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-sm font-medium text-emerald-800 transition-colors hover:border-emerald-500 hover:bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:border-emerald-500"
              >
                <FolderKanban className="h-4 w-4" aria-hidden="true" />
                Explorar Projetos ({projects.length})
              </button>
            )}

            {toolsGuide && activeTab !== 'tools' && (
              <button
                type="button"
                onClick={() => selectTab('tools')}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-sm font-medium text-amber-900 transition-colors hover:border-amber-500 hover:bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300 dark:hover:border-amber-500"
              >
                <Wrench className="h-4 w-4" aria-hidden="true" />
                Ferramentas ({toolsGuide.tools.map((t) => t.name).join(', ')})
              </button>
            )}
          </div>
        )}
      </header>

      {/* Separadores de Navegação do Módulo */}
      <div
        role="tablist"
        aria-label="Vista do módulo"
        className="flex flex-wrap gap-1 border-b border-slate-200 dark:border-slate-800"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'chapters'}
          onClick={() => selectTab('chapters')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
            activeTab === 'chapters'
              ? 'border-blue-700 text-blue-700 dark:border-blue-400 dark:text-blue-400'
              : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Capítulos e Documentação</span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
            {module.chapters.length}
          </span>
        </button>

        {setupGuide && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'setup'}
            onClick={() => selectTab('setup')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === 'setup'
                ? 'border-blue-700 text-blue-700 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Terminal className="h-4 w-4" aria-hidden="true" />
            <span>Instalar, Configurar e Testar</span>
            <span className="rounded bg-blue-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
              Guia Prático
            </span>
          </button>
        )}

        {projects.length > 0 && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'projects'}
            onClick={() => selectTab('projects')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === 'projects'
                ? 'border-emerald-700 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
                : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <FolderKanban className="h-4 w-4" aria-hidden="true" />
            <span>Projetos Práticos</span>
            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 tabular-nums dark:bg-emerald-950/70 dark:text-emerald-300">
              {projects.length} Projetos
            </span>
          </button>
        )}

        {toolsGuide && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tools'}
            onClick={() => selectTab('tools')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === 'tools'
                ? 'border-amber-600 text-amber-800 dark:border-amber-400 dark:text-amber-300'
                : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Wrench className="h-4 w-4" aria-hidden="true" />
            <span>Ferramentas</span>
            <span className="rounded bg-amber-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
              {toolsGuide.tools.map((t) => t.name).join(' · ')}
            </span>
          </button>
        )}
      </div>

      {/* Conteúdo do Separador 1: Capítulos */}
      {activeTab === 'chapters' && (
        <section role="tabpanel" className="mt-7">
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
                          className="text-left font-display text-base font-semibold text-slate-900 hover:text-blue-700 dark:text-white dark:hover:text-blue-400"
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
      )}

      {/* Conteúdo do Separador 2: Instalação, Configuração e Testes */}
      {activeTab === 'setup' && setupGuide && (
        <section role="tabpanel" className="mt-7 space-y-8">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                  Manual Operacional · Instalar → Configurar → Testar
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                  {setupGuide.title}
                </h2>
              </div>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {setupGuide.summary}
            </p>

            {/* Explicação: Do que se trata */}
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/80 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                <BookOpen className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <span>Do que se trata este laboratório</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {setupGuide.overviewExplanation}
              </p>
            </div>

            {/* Aplicações abrangidas */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Aplicações abrangidas:
              </span>
              {setupGuide.applications.map((app) => (
                <span
                  key={app}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
                >
                  {app}
                </span>
              ))}
            </div>

            {/* Nota de ambiente */}
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-blue-200/80 bg-blue-50/50 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-blue-900/50 dark:bg-blue-950/25 dark:text-slate-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-slate-900 dark:text-white">Requisitos de ambiente: </strong>
                {setupGuide.environmentNotes}
              </span>
            </div>
          </div>

          {/* Parte 1: Etapas Sequenciais (Instalar -> Configurar -> Testar) */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Guia Passo a Passo: Instalar, Configurar e Testar
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {setupGuide.steps.length} etapas com execução e saída esperada
              </span>
            </div>

            {setupGuide.steps.map((step, idx) => {
              const pStyle = PHASE_STYLES[step.phase];
              return (
                <article
                  key={`${step.phase}-${idx}`}
                  className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${pStyle.badge}`}
                    >
                      <span>{pStyle.num}</span>
                      <span>·</span>
                      <span>{step.phase}</span>
                    </span>
                    <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                      {step.appName}
                    </span>
                  </div>

                  <h4 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {step.title}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {step.description}
                  </p>

                  {/* Do que se trata */}
                  <div className="mt-4 rounded-lg border border-slate-200/90 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/35">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Do que se trata esta etapa
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {step.whatIsIt}
                    </p>
                  </div>

                  {step.prerequisites && step.prerequisites.length > 0 && (
                    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Pré-requisitos
                      </div>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                        {step.prerequisites.map((req, rIdx) => (
                          <li key={rIdx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-4">
                    <CodeBlock
                      title={step.code.title}
                      language={step.code.language}
                      code={step.code.code}
                      explanation={step.code.explanation}
                    />
                  </div>

                  {/* Como executar os comandos */}
                  <div className="mt-4 rounded-lg border border-blue-200/80 bg-blue-50/40 px-4 py-3 dark:border-blue-900/50 dark:bg-blue-950/20">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900 dark:text-blue-300">
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Como executar os comandos</span>
                    </div>
                    <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {step.howToRun.map((cmdStep, hIdx) => (
                        <li key={hIdx} className="flex items-start gap-2">
                          <span className="font-mono text-[11px] font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                            {hIdx + 1}.
                          </span>
                          <span>{cmdStep}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Resultado esperado */}
                  <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-100/80 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                      <Terminal className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <span>Resultado esperado no terminal</span>
                    </div>
                    <pre className="overflow-x-auto bg-slate-950 px-4 py-3 font-mono text-xs leading-relaxed text-emerald-300">
                      <code>{step.expectedOutput}</code>
                    </pre>
                  </div>

                  <div className="mt-4 rounded-lg border border-emerald-200/80 bg-emerald-50/40 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                    <div className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                      Critérios de Validação
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {step.verificationCriteria.map((crit, cIdx) => (
                        <li key={cIdx} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                            aria-hidden="true"
                          />
                          <span>{crit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Parte 2: Exemplos Práticos Simples para Executar Localmente */}
          {setupGuide.localExamples.length > 0 && (
            <div className="space-y-5 border-t border-slate-200 pt-8 dark:border-slate-800">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Laptop className="h-5 w-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Exemplos Práticos Simples para Executar Localmente
                  </h3>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Exercícios autónomos e rápidos no seu computador
                </span>
              </div>

              <div className="space-y-6">
                {setupGuide.localExamples.map((ex, eIdx) => (
                  <article
                    key={ex.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                      <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 font-mono font-semibold text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-300">
                        Exemplo Local 0{eIdx + 1}
                      </span>
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {ex.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {ex.estimatedTime}
                      </span>
                    </div>

                    <h4 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                      {ex.title}
                    </h4>

                    <div className="mt-3 rounded-lg border border-slate-200/90 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/35">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Do que se trata este exemplo
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {ex.whatIsIt}
                      </p>
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        <strong className="font-semibold text-slate-700 dark:text-slate-200">
                          Precisa apenas de:{' '}
                        </strong>
                        {ex.requirements}
                      </p>
                    </div>

                    <div className="mt-4">
                      <CodeBlock
                        title={ex.code.title}
                        language={ex.code.language}
                        code={ex.code.code}
                        explanation={ex.code.explanation}
                      />
                    </div>

                    <div className="mt-4 rounded-lg border border-blue-200/80 bg-blue-50/40 px-4 py-3 dark:border-blue-900/50 dark:bg-blue-950/20">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900 dark:text-blue-300">
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Como executar passo a passo</span>
                      </div>
                      <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {ex.howToRun.map((cmdStep, hIdx) => (
                          <li key={hIdx} className="flex items-start gap-2">
                            <span className="font-mono text-[11px] font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                              {hIdx + 1}.
                            </span>
                            <span>{cmdStep}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-100/80 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                        <Terminal className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span>Resultado esperado</span>
                      </div>
                      <pre className="overflow-x-auto bg-slate-950 px-4 py-3 font-mono text-xs leading-relaxed text-emerald-300">
                        <code>{ex.expectedOutput}</code>
                      </pre>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Conteúdo do Separador 3: Projetos Práticos (Iniciante -> Avançado) */}
      {activeTab === 'projects' && projects.length > 0 && (
        <section role="tabpanel" className="mt-7 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Projetos Práticos para Construção de Portefólio e Domínio Real
                </h2>
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Progressão estruturada desde versões simples de Primeiros Passos (15–35 min para testar rapidamente) até projetos de portefólio e arquiteturas resilientes de produção, com ficheiro base pronto a executar.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(['Todos', 'Primeiros Passos', 'Iniciante', 'Intermédio', 'Avançado'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setProjectLevelFilter(lvl)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      projectLevelFilter === lvl
                        ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {filteredProjects.map((project, idx) => (
              <article
                key={project.id}
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="font-mono font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                    Projeto {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`rounded-md border px-2.5 py-0.5 font-semibold ${LEVEL_STYLES[project.level]}`}
                  >
                    {project.level}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {project.estimatedTime}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {project.problemStatement}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-lg border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/35">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                      <Layers className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      <span>Arquitetura e Etapas de Construção</span>
                    </div>
                    <ol className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {project.architectureFlow.map((step, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2">
                          <span className="font-mono text-[11px] font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                            {sIdx + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Entregáveis Esperados</span>
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {project.deliverables.map((deliv, dIdx) => (
                        <li key={dIdx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" aria-hidden="true" />
                          <span>{deliv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4">
                  <CodeBlock
                    title={project.starterBlueprint.title}
                    language={project.starterBlueprint.language}
                    code={project.starterBlueprint.code}
                    explanation={project.starterBlueprint.explanation}
                  />
                </div>

                <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200/80 bg-amber-50/50 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-amber-900/50 dark:bg-amber-950/25 dark:text-slate-300">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold text-amber-950 dark:text-amber-300">
                      Desafio Extra de Produção:{' '}
                    </strong>
                    {project.bonusChallenge}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Conteúdo do Separador 4: Ferramentas (ex.: ARTEX) */}
      {activeTab === 'tools' && toolsGuide && (
        <section role="tabpanel" className="mt-7 space-y-8">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
              Ecossistema &amp; Análise Técnica · Ferramentas Práticas
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
              {toolsGuide.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {toolsGuide.subtitle}
            </p>
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/80 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                <Wrench className="h-4 w-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                <span>Enquadramento desta secção</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {toolsGuide.overviewExplanation}
              </p>
            </div>
          </div>

          {toolsGuide.tools.map((tool) => (
            <div key={tool.id} className="space-y-8">
              {/* Visão Geral da Ferramenta */}
              <article className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono font-semibold text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/60 dark:text-amber-300">
                    {tool.name}
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                    {tool.category}
                  </span>
                  {tool.badge && (
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {tool.badge}
                    </span>
                  )}
                </div>

                <h3 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {tool.name} — {tool.tagline}
                </h3>

                <div className="mt-4 rounded-lg border border-slate-200/90 bg-slate-50/70 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-800/35">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                    <BookOpen className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                    <span>O que é o {tool.name}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {tool.whatIsIt}
                  </p>
                </div>

                <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {tool.overviewParagraphs.map((para, pIdx) => (
                    <p key={pIdx}>{para}</p>
                  ))}
                </div>

                {tool.warningCallout && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-amber-200/90 bg-amber-50/60 px-4 py-3.5 text-xs leading-relaxed text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    <div>
                      <div className="font-semibold">{tool.warningCallout.title}</div>
                      <p className="mt-1">{tool.warningCallout.content}</p>
                    </div>
                  </div>
                )}
              </article>

              {/* Arquitetura & Diagrama */}
              {tool.architectureDiagramId && (
                <ArchitectureDiagram diagramId={tool.architectureDiagramId} />
              )}

              {/* Configuração e Requisitos do Laboratório */}
              {tool.labRequirements && (
                <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-2">
                    <Laptop className="h-5 w-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                    <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {tool.labRequirements.title}
                    </h4>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {tool.labRequirements.summary}
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                    {tool.labRequirements.profiles.map((prof) => (
                      <div
                        key={prof.name}
                        className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                      >
                        <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
                          {prof.name}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                          <strong className="font-semibold text-slate-900 dark:text-white">Hardware / Stack: </strong>
                          {prof.specs}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-blue-800 dark:text-blue-300">
                          <strong className="font-semibold">Rede &amp; Isolamento: </strong>
                          {prof.networkIsolation}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 rounded-lg border border-blue-200/80 bg-blue-50/40 px-4 py-3 dark:border-blue-900/50 dark:bg-blue-950/20">
                    <div className="text-xs font-semibold text-blue-900 dark:text-blue-300">
                      Checklist Obrigatória de Segurança do Laboratório
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {tool.labRequirements.checklist.map((item, cIdx) => (
                        <li key={cIdx} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Como Funciona (Mecanismos Internos) */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-2">
                  <Cpu className="h-5 w-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Como Funciona Internamente o {tool.name}
                  </h4>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {tool.howItWorks.map((comp) => (
                    <div
                      key={comp.title}
                      className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {comp.title}
                      </div>
                      <div className="mt-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
                        {comp.role}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {comp.details}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tabela Comparativa */}
              {tool.comparisonTable && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                  <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/80">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      {tool.comparisonTable.title}
                    </h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/40">
                          {tool.comparisonTable.headers.map((h) => (
                            <th key={h} className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {tool.comparisonTable.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 leading-relaxed ${
                                  cIdx === 0
                                    ? 'font-semibold text-slate-900 dark:text-white'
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
                </div>
              )}

              {/* Guia Passo a Passo: Instalar, Configurar e Testar */}
              <div className="space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {tool.id === 'artex'
                      ? `Instalação, Configuração e Teste Autorizado (${tool.name})`
                      : `Instalação, Configuração e Utilização (${tool.name})`}
                  </h4>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {tool.installAndUsageSteps.length} etapas práticas passo a passo
                  </span>
                </div>

                {tool.installAndUsageSteps.map((step, idx) => {
                  const pStyle = PHASE_STYLES[step.phase];
                  return (
                    <article
                      key={`${tool.id}-${step.phase}-${idx}`}
                      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${pStyle.badge}`}
                        >
                          <span>{pStyle.num}</span>
                          <span>·</span>
                          <span>{step.phase}</span>
                        </span>
                        <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                          {step.appName}
                        </span>
                      </div>

                      <h5 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                        {step.title}
                      </h5>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {step.description}
                      </p>

                      <div className="mt-4 rounded-lg border border-slate-200/90 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/35">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          Do que se trata esta etapa
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {step.whatIsIt}
                        </p>
                      </div>

                      {step.prerequisites && step.prerequisites.length > 0 && (
                        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Pré-requisitos
                          </div>
                          <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                            {step.prerequisites.map((req, rIdx) => (
                              <li key={rIdx} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="mt-4">
                        <CodeBlock
                          title={step.code.title}
                          language={step.code.language}
                          code={step.code.code}
                          explanation={step.code.explanation}
                        />
                      </div>

                      <div className="mt-4 rounded-lg border border-blue-200/80 bg-blue-50/40 px-4 py-3 dark:border-blue-900/50 dark:bg-blue-950/20">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900 dark:text-blue-300">
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Como executar os comandos</span>
                        </div>
                        <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                          {step.howToRun.map((cmdStep, hIdx) => (
                            <li key={hIdx} className="flex items-start gap-2">
                              <span className="font-mono text-[11px] font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                                {hIdx + 1}.
                              </span>
                              <span>{cmdStep}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-100/80 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                          <Terminal className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                          <span>Resultado esperado no terminal</span>
                        </div>
                        <pre className="overflow-x-auto bg-slate-950 px-4 py-3 font-mono text-xs leading-relaxed text-emerald-300">
                          <code>{step.expectedOutput}</code>
                        </pre>
                      </div>

                      <div className="mt-4 rounded-lg border border-emerald-200/80 bg-emerald-50/40 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                        <div className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                          Critérios de Validação
                        </div>
                        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                          {step.verificationCriteria.map((crit, cIdx) => (
                            <li key={cIdx} className="flex items-start gap-2">
                              <CheckCircle2
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                                aria-hidden="true"
                              />
                              <span>{crit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Contramedidas / Hardening & Operação Segura */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {tool.id === 'artex'
                      ? 'Como Defender: Contramedidas Blue Team & ArtexPot'
                      : `Boas Práticas de Segurança, Hardening & Operação (${tool.name})`}
                  </h4>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {tool.defensiveCountermeasures.map((cm) => (
                    <div
                      key={cm.title}
                      className="rounded-lg border border-emerald-200/80 bg-emerald-50/35 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                    >
                      <div className="text-sm font-bold text-emerald-950 dark:text-emerald-300">
                        {cm.title}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {cm.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Exemplos Locais Executáveis */}
              {tool.localExamples && tool.localExamples.length > 0 && (
                <div className="space-y-5 border-t border-slate-200 pt-8 dark:border-slate-800">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Laptop className="h-5 w-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                      <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        {tool.id === 'artex'
                          ? 'Exemplo Prático Local: Deteção & Resposta Blue Team'
                          : `Exemplo Prático Local: Execução & Diagnóstico (${tool.name})`}
                      </h4>
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Execução imediata apenas com Python 3 padrão
                    </span>
                  </div>

                  {tool.localExamples.map((ex, eIdx) => (
                    <article
                      key={ex.id}
                      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        <span className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono font-semibold text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/60 dark:text-amber-300">
                          Lab Local 0{eIdx + 1}
                        </span>
                        <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {ex.difficulty}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {ex.estimatedTime}
                        </span>
                      </div>

                      <h5 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                        {ex.title}
                      </h5>

                      <div className="mt-3 rounded-lg border border-slate-200/90 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/35">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          Do que se trata este exemplo
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {ex.whatIsIt}
                        </p>
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          <strong className="font-semibold text-slate-700 dark:text-slate-200">
                            Precisa apenas de:{' '}
                          </strong>
                          {ex.requirements}
                        </p>
                      </div>

                      <div className="mt-4">
                        <CodeBlock
                          title={ex.code.title}
                          language={ex.code.language}
                          code={ex.code.code}
                          explanation={ex.code.explanation}
                        />
                      </div>

                      <div className="mt-4 rounded-lg border border-blue-200/80 bg-blue-50/40 px-4 py-3 dark:border-blue-900/50 dark:bg-blue-950/20">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900 dark:text-blue-300">
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Como executar passo a passo</span>
                        </div>
                        <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                          {ex.howToRun.map((cmdStep, hIdx) => (
                            <li key={hIdx} className="flex items-start gap-2">
                              <span className="font-mono text-[11px] font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                                {hIdx + 1}.
                              </span>
                              <span>{cmdStep}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-100/80 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                          <Terminal className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                          <span>Resultado esperado</span>
                        </div>
                        <pre className="overflow-x-auto bg-slate-950 px-4 py-3 font-mono text-xs leading-relaxed text-emerald-300">
                          <code>{ex.expectedOutput}</code>
                        </pre>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
