import { useEffect, useState } from 'react';
import { ChapterReaderView } from './components/ChapterReaderView';
import { DashboardView } from './components/DashboardView';
import { Header } from './components/Header';
import { ModuleOverviewView } from './components/ModuleOverviewView';
import { SearchView } from './components/SearchView';
import { Sidebar } from './components/Sidebar';
import { MODULE_MAP } from './data';
import { SearchResult } from './types/knowledge';

type ViewMode =
  | { type: 'dashboard' }
  | { type: 'module'; moduleId: string }
  | { type: 'chapter'; moduleId: string; chapterId: string; subtopicId?: string }
  | { type: 'search'; query: string };

function parseHash(): ViewMode {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { type: 'dashboard' };
  const [modId, chapId] = hash.split('/');
  const mod = MODULE_MAP[modId];
  if (!mod) return { type: 'dashboard' };
  if (chapId && mod.chapters.some((c) => c.id === chapId)) {
    return { type: 'chapter', moduleId: mod.id, chapterId: chapId };
  }
  return { type: 'module', moduleId: mod.id };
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

  useEffect(() => {
    if (view.type === 'chapter' && view.subtopicId) {
      const targetId = view.subtopicId;
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [view]);

  const navigateDashboard = () => {
    window.location.hash = '';
    setView({ type: 'dashboard' });
  };

  const navigateModule = (moduleId: string) => {
    window.location.hash = `#/${moduleId}`;
    setView({ type: 'module', moduleId });
  };

  const navigateChapter = (moduleId: string, chapterId: string, subtopicId?: string) => {
    window.location.hash = `#/${moduleId}/${chapterId}`;
    setView({ type: 'chapter', moduleId, chapterId, subtopicId });
  };

  const handleSelectSearchResult = (res: SearchResult) => {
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header
        activeModule={activeModule}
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
          activeChapterId={activeChapter?.id ?? null}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onSelectDashboard={navigateDashboard}
          onSelectModule={navigateModule}
          onSelectChapter={navigateChapter}
        />

        <main className="min-w-0 flex-1">
          {view.type === 'dashboard' && (
            <DashboardView onSelectModule={navigateModule} />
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
              module={activeModule}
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
            />
          )}
        </main>
      </div>
    </div>
  );
}
