import { useEffect, useRef, useState } from 'react';
import { ChapterReaderView } from './components/ChapterReaderView';
import { CompetenciesDiffView } from './components/CompetenciesDiffView';
import { CompetenciesOverviewView } from './components/CompetenciesOverviewView';
import { CompetencyReaderView } from './components/CompetencyReaderView';
import { DashboardView } from './components/DashboardView';
import { Header } from './components/Header';
import { ModuleOverviewView } from './components/ModuleOverviewView';
import { SearchView } from './components/SearchView';
import { CompetencyNavSection, Sidebar } from './components/Sidebar';
import { StarMethodologyView } from './components/StarMethodologyView';
import { MODULE_MAP } from './data';
import { AI_CYBERSECURITY_MODULE } from './data/aiCybersecurity';
import { COMPETENCY_MAP } from './data/competencies';
import { ModuleTab, SearchResult } from './types/knowledge';

type ViewMode =
  | { type: 'dashboard' }
  | { type: 'module'; moduleId: string; tab?: ModuleTab }
  | { type: 'chapter'; moduleId: string; chapterId: string; subtopicId?: string }
  | { type: 'competencies-overview' }
  | { type: 'competency'; competencyId: string; sectionId?: string }
  | { type: 'competency-star' }
  | { type: 'competency-diff' }
  | { type: 'ai-cyber'; tab?: ModuleTab }
  | { type: 'ai-cyber-chapter'; chapterId: string; subtopicId?: string }
  | { type: 'search'; query: string };

function parseHash(): ViewMode {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { type: 'dashboard' };
  const [modId, subId] = hash.split('/');

  if (modId === 'competencias') {
    if (!subId) return { type: 'competencies-overview' };
    if (subId === 'metodologia-star') return { type: 'competency-star' };
    if (subId === 'diferenciacao') return { type: 'competency-diff' };
    if (COMPETENCY_MAP[subId]) {
      return { type: 'competency', competencyId: subId };
    }
    return { type: 'competencies-overview' };
  }

  if (modId === 'ai-ciberseguranca') {
    if (subId === 'setup') return { type: 'ai-cyber', tab: 'setup' };
    if (subId === 'projects') return { type: 'ai-cyber', tab: 'projects' };
    if (subId === 'tools') return { type: 'ai-cyber', tab: 'tools' };
    if (subId && AI_CYBERSECURITY_MODULE.chapters.some((c) => c.id === subId)) {
      return { type: 'ai-cyber-chapter', chapterId: subId };
    }
    return { type: 'ai-cyber', tab: 'chapters' };
  }

  const mod = MODULE_MAP[modId];
  if (!mod) return { type: 'dashboard' };
  if (subId === 'setup') {
    return { type: 'module', moduleId: mod.id, tab: 'setup' };
  }
  if (subId === 'projects') {
    return { type: 'module', moduleId: mod.id, tab: 'projects' };
  }
  if (subId === 'tools') {
    return { type: 'module', moduleId: mod.id, tab: 'tools' };
  }
  if (subId && mod.chapters.some((c) => c.id === subId)) {
    return { type: 'chapter', moduleId: mod.id, chapterId: subId };
  }
  return { type: 'module', moduleId: mod.id, tab: 'chapters' };
}

export default function App() {
  const [view, setView] = useState<ViewMode>(() => parseHash());
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('tech-knowledge-theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('tech-knowledge-theme', theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => {
      setView(parseHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const prevRouteRef = useRef<string>('');

  useEffect(() => {
    const routeKey =
      view.type === 'module'
        ? `module:${view.moduleId}`
        : view.type === 'chapter'
        ? `chapter:${view.moduleId}:${view.chapterId}:${view.subtopicId ?? ''}`
        : view.type === 'competencies-overview'
        ? 'competencies-overview'
        : view.type === 'competency'
        ? `competency:${view.competencyId}:${view.sectionId ?? ''}`
        : view.type === 'competency-star'
        ? 'competency-star'
        : view.type === 'competency-diff'
        ? 'competency-diff'
        : view.type === 'ai-cyber'
        ? 'ai-cyber'
        : view.type === 'ai-cyber-chapter'
        ? `ai-cyber-chapter:${view.chapterId}:${view.subtopicId ?? ''}`
        : view.type === 'search'
        ? `search:${view.query}`
        : 'dashboard';

    const scrollTargetId =
      view.type === 'chapter' || view.type === 'ai-cyber-chapter'
        ? view.subtopicId
        : view.type === 'competency'
        ? view.sectionId
        : undefined;

    if (scrollTargetId) {
      window.setTimeout(() => {
        const el = document.getElementById(scrollTargetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else if (routeKey !== prevRouteRef.current) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    prevRouteRef.current = routeKey;
  }, [view]);

  const navigateDashboard = () => {
    window.location.hash = '';
    setView({ type: 'dashboard' });
  };

  const navigateModule = (moduleId: string, tab: ModuleTab = 'chapters') => {
    window.location.hash =
      tab === 'setup'
        ? `#/${moduleId}/setup`
        : tab === 'projects'
        ? `#/${moduleId}/projects`
        : tab === 'tools'
        ? `#/${moduleId}/tools`
        : `#/${moduleId}`;
    setView({ type: 'module', moduleId, tab });
  };

  const navigateChapter = (moduleId: string, chapterId: string, subtopicId?: string) => {
    window.location.hash = `#/${moduleId}/${chapterId}`;
    setView({ type: 'chapter', moduleId, chapterId, subtopicId });
  };

  const navigateCompetenciesOverview = () => {
    window.location.hash = '#/competencias';
    setView({ type: 'competencies-overview' });
  };

  const navigateCompetency = (competencyId: string, sectionId?: string) => {
    window.location.hash = `#/competencias/${competencyId}`;
    setView({ type: 'competency', competencyId, sectionId });
  };

  const navigateStarMethodology = () => {
    window.location.hash = '#/competencias/metodologia-star';
    setView({ type: 'competency-star' });
  };

  const navigateDifferentiation = () => {
    window.location.hash = '#/competencias/diferenciacao';
    setView({ type: 'competency-diff' });
  };

  const navigateAiCyber = (tab: ModuleTab = 'chapters') => {
    window.location.hash =
      tab === 'setup'
        ? '#/ai-ciberseguranca/setup'
        : tab === 'projects'
        ? '#/ai-ciberseguranca/projects'
        : tab === 'tools'
        ? '#/ai-ciberseguranca/tools'
        : '#/ai-ciberseguranca';
    setView({ type: 'ai-cyber', tab });
  };

  const navigateAiCyberChapter = (chapterId: string, subtopicId?: string) => {
    window.location.hash = `#/ai-ciberseguranca/${chapterId}`;
    setView({ type: 'ai-cyber-chapter', chapterId, subtopicId });
  };

  const handleSelectSearchResult = (res: SearchResult) => {
    if (res.area === 'competencies') {
      if (res.targetType === 'competency-star') {
        navigateStarMethodology();
      } else if (res.targetType === 'competency-diff') {
        navigateDifferentiation();
      } else {
        navigateCompetency(res.chapterId, res.subtopicId);
      }
      return;
    }
    if (res.targetType === 'module-projects') {
      if (res.area === 'ai-cyber') {
        navigateAiCyber('projects');
      } else {
        navigateModule(res.moduleId, 'projects');
      }
      return;
    }
    if (res.targetType === 'module-tools') {
      if (res.area === 'ai-cyber') {
        navigateAiCyber('tools');
      } else {
        navigateModule(res.moduleId, 'tools');
      }
      return;
    }
    if (res.area === 'ai-cyber') {
      navigateAiCyberChapter(res.chapterId, res.subtopicId);
      return;
    }
    navigateChapter(res.moduleId, res.chapterId, res.subtopicId);
  };

  const handleShowAllSearchResults = () => {
    if (searchQuery.trim().length >= 2) {
      setView({ type: 'search', query: searchQuery.trim() });
    }
  };

  const activeModule =
    view.type === 'module' || view.type === 'chapter' ? MODULE_MAP[view.moduleId] ?? null : null;
  const activeChapter =
    view.type === 'chapter' && activeModule
      ? activeModule.chapters.find((c) => c.id === view.chapterId) ?? null
      : null;
  const activeCompetency =
    view.type === 'competency' ? COMPETENCY_MAP[view.competencyId] ?? null : null;
  const activeAiCyberChapter =
    view.type === 'ai-cyber-chapter'
      ? AI_CYBERSECURITY_MODULE.chapters.find((c) => c.id === view.chapterId) ?? null
      : null;

  const activeCompetencySection: CompetencyNavSection =
    view.type === 'competencies-overview'
      ? { kind: 'overview' }
      : view.type === 'competency'
      ? { kind: 'competency', competencyId: view.competencyId }
      : view.type === 'competency-star'
      ? { kind: 'star' }
      : view.type === 'competency-diff'
      ? { kind: 'diff' }
      : null;

  const isAiCyberActive = view.type === 'ai-cyber' || view.type === 'ai-cyber-chapter';

  const headerBreadcrumbLabel =
    view.type === 'competencies-overview'
      ? 'Entrevista de Avaliação de Competências'
      : view.type === 'competency' && activeCompetency
      ? `Comp. ${activeCompetency.number} · ${activeCompetency.shortTitle}`
      : view.type === 'competency-star'
      ? 'Metodologia STAR'
      : view.type === 'competency-diff'
      ? 'Diferenciação entre Competências'
      : view.type === 'ai-cyber'
      ? 'AI & Cibersegurança'
      : view.type === 'ai-cyber-chapter' && activeAiCyberChapter
      ? `AI & Cibersegurança · Cap. ${activeAiCyberChapter.number}`
      : undefined;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header
        activeModule={activeModule}
        breadcrumbLabel={headerBreadcrumbLabel}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onGoHome={navigateDashboard}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onSelectSearchResult={handleSelectSearchResult}
        onShowAllSearchResults={handleShowAllSearchResults}
      />

      <div className="flex min-h-[calc(100vh-4rem)]">
        <Sidebar
          activeModuleId={activeModule?.id ?? null}
          activeModuleTab={
            view.type === 'module' || view.type === 'ai-cyber'
              ? view.tab ?? 'chapters'
              : undefined
          }
          activeChapterId={activeChapter?.id ?? activeAiCyberChapter?.id ?? null}
          activeCompetencySection={activeCompetencySection}
          activeAiCyber={isAiCyberActive}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onSelectDashboard={navigateDashboard}
          onSelectModule={navigateModule}
          onSelectChapter={navigateChapter}
          onSelectCompetenciesOverview={navigateCompetenciesOverview}
          onSelectCompetency={(compId) => navigateCompetency(compId)}
          onSelectStarMethodology={navigateStarMethodology}
          onSelectDifferentiation={navigateDifferentiation}
          onSelectAiCyber={navigateAiCyber}
          onSelectAiCyberChapter={navigateAiCyberChapter}
        />

        <main className="min-w-0 flex-1">
          {view.type === 'dashboard' && (
            <DashboardView
              onSelectModule={navigateModule}
              onSelectCompetenciesOverview={navigateCompetenciesOverview}
              onSelectCompetency={(compId) => navigateCompetency(compId)}
              onSelectStarMethodology={navigateStarMethodology}
              onSelectDifferentiation={navigateDifferentiation}
              onSelectAiCyber={navigateAiCyber}
              onSelectAiCyberChapter={(chId) => navigateAiCyberChapter(chId)}
            />
          )}

          {view.type === 'search' && (
            <SearchView
              query={view.query}
              onSelectResult={handleSelectSearchResult}
              onBackToDashboard={navigateDashboard}
            />
          )}

          {view.type === 'module' && activeModule && (
            <ModuleOverviewView
              key={activeModule.id}
              module={activeModule}
              initialTab={view.tab ?? 'chapters'}
              onTabChange={(tab) => navigateModule(activeModule.id, tab)}
              onBackToDashboard={navigateDashboard}
              onSelectChapter={(chapterId, subtopicId) =>
                navigateChapter(activeModule.id, chapterId, subtopicId)
              }
            />
          )}

          {view.type === 'chapter' && activeModule && activeChapter && (
            <ChapterReaderView
              module={activeModule}
              chapter={activeChapter}
              onBackToDashboard={navigateDashboard}
              onBackToModule={() => navigateModule(activeModule.id)}
              onSelectChapter={(chapterId) => navigateChapter(activeModule.id, chapterId)}
              onOpenModuleTab={(tab) => navigateModule(activeModule.id, tab)}
            />
          )}

          {view.type === 'ai-cyber' && (
            <ModuleOverviewView
              key={AI_CYBERSECURITY_MODULE.id}
              module={AI_CYBERSECURITY_MODULE}
              initialTab={view.tab ?? 'chapters'}
              onTabChange={(tab) => navigateAiCyber(tab)}
              onBackToDashboard={navigateDashboard}
              onSelectChapter={(chapterId, subtopicId) =>
                navigateAiCyberChapter(chapterId, subtopicId)
              }
            />
          )}

          {view.type === 'ai-cyber-chapter' && activeAiCyberChapter && (
            <ChapterReaderView
              module={AI_CYBERSECURITY_MODULE}
              chapter={activeAiCyberChapter}
              onBackToDashboard={navigateDashboard}
              onBackToModule={() => navigateAiCyber('chapters')}
              onSelectChapter={(chapterId) => navigateAiCyberChapter(chapterId)}
              onOpenModuleTab={(tab) => navigateAiCyber(tab)}
            />
          )}

          {view.type === 'competencies-overview' && (
            <CompetenciesOverviewView
              onBackToDashboard={navigateDashboard}
              onSelectCompetency={(compId, sectionId) => navigateCompetency(compId, sectionId)}
              onSelectStarMethodology={navigateStarMethodology}
              onSelectDifferentiation={navigateDifferentiation}
            />
          )}

          {view.type === 'competency' && activeCompetency && (
            <CompetencyReaderView
              competency={activeCompetency}
              onBackToDashboard={navigateDashboard}
              onBackToOverview={navigateCompetenciesOverview}
              onSelectCompetency={(compId) => navigateCompetency(compId)}
              onSelectStarMethodology={navigateStarMethodology}
              onSelectDifferentiation={navigateDifferentiation}
            />
          )}

          {view.type === 'competency-star' && (
            <StarMethodologyView
              onBackToDashboard={navigateDashboard}
              onBackToOverview={navigateCompetenciesOverview}
              onSelectCompetency={(compId) => navigateCompetency(compId)}
              onSelectDifferentiation={navigateDifferentiation}
            />
          )}

          {view.type === 'competency-diff' && (
            <CompetenciesDiffView
              onBackToDashboard={navigateDashboard}
              onBackToOverview={navigateCompetenciesOverview}
              onSelectCompetency={(compId) => navigateCompetency(compId)}
              onSelectStarMethodology={navigateStarMethodology}
            />
          )}
        </main>
      </div>
    </div>
  );
}
