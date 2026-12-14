import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DOMAIN_FILTERS, MODULES } from '../data';
import { ModuleDomain } from '../types/knowledge';
import { ModuleIcon } from './ModuleIcon';

interface DashboardViewProps {
  onSelectModule: (moduleId: string) => void;
}

export function DashboardView({ onSelectModule }: DashboardViewProps) {
  const [selectedDomain, setSelectedDomain] = useState<ModuleDomain>('all');

  const totalChapters = MODULES.reduce((acc, mod) => acc + mod.chapters.length, 0);
  const totalCodeExamples = MODULES.reduce(
    (acc, mod) => acc + mod.chapters.reduce((cAcc, ch) => cAcc + ch.codeExamples.length, 0),
    0
  );

  const visibleModules =
    selectedDomain === 'all'
      ? MODULES
      : MODULES.filter((m) => m.domain === selectedDomain);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
      {/* Hero / Header editorial */}
      <section className="border-b border-slate-200 pb-8 dark:border-slate-800">
        <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
          Biblioteca Técnica Digital · Referência Estruturada
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Centro de Conhecimento Técnico
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Plataforma de consulta e estudo aprofundado concebida para preparação de provas de
          conhecimentos técnicos em Arquiteturas de Dados, Engenharia de Dados, Sistemas
          Distribuídos, Infraestrutura, Proteção de Dados, Continuidade de Negócio e
          Desenvolvimento de Software. Todo o conteúdo está organizado por módulos, capítulos,
          diagramas de arquitetura, tabelas comparativas e exemplos técnicos comentados.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600 tabular-nums dark:text-slate-400">
          <span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {MODULES.length}
            </strong>{' '}
            módulos temáticos
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {totalChapters}
            </strong>{' '}
            capítulos técnicos aprofundados
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {totalCodeExamples}
            </strong>{' '}
            exemplos de configuração e código
          </span>
        </div>
      </section>

      {/* Filtro funcional por domínio */}
      <section className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filtrar módulos por área técnica"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
        >
          {DOMAIN_FILTERS.map((filter) => {
            const active = selectedDomain === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedDomain(filter.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
          A apresentar {visibleModules.length} de {MODULES.length} módulos
        </div>
      </section>

      {/* Grelha dos 12 Módulos */}
      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleModules.map((mod) => (
          <button
            key={mod.id}
            type="button"
            onClick={() => onSelectModule(mod.id)}
            className="group flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-600/50 hover:bg-slate-50/40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/60 dark:hover:bg-slate-900/70"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                    Módulo {mod.number}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{mod.domainLabel}</span>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800 transition-colors group-hover:border-blue-200 group-hover:bg-blue-50 group-hover:text-blue-700 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200 dark:group-hover:border-blue-800 dark:group-hover:bg-blue-950 dark:group-hover:text-blue-400">
                  <ModuleIcon name={mod.iconName} className="h-4 w-4" />
                </span>
              </div>

              <h2 className="mt-3 font-display text-lg font-semibold leading-snug text-slate-900 group-hover:text-blue-800 dark:text-white dark:group-hover:text-blue-300">
                {mod.title}
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {mod.description}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
              <span className="font-medium text-slate-500 tabular-nums dark:text-slate-400">
                {mod.chapters.length} capítulos disponíveis
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-blue-700 group-hover:translate-x-0.5 transition-transform dark:text-blue-400">
                Consultar módulo
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </button>
        ))}
      </section>
    </div>
  );
}
