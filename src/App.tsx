import { useCallback, useEffect, useMemo, useState } from 'react';
import { problems } from './data';
import { isReviewDue, useStore } from './state/useStore';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { TopicLibrary } from './components/TopicLibrary';
import { TopicPage } from './components/TopicPage';
import { CheatSheet } from './components/CheatSheet';
import { QuickSearch } from './components/QuickSearch';
import { SettingsModal } from './components/SettingsModal';
import type { AppRoute, TopicCategory } from './types/dsa';

const VALID_CATEGORIES = new Set<TopicCategory>(['data-structures', 'algorithms', 'patterns']);

function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'dashboard':
      return '#/';
    case 'library':
      return route.category ? `#/library/${encodeURIComponent(route.category)}` : '#/library';
    case 'topic':
      return `#/topic/${encodeURIComponent(route.topicId)}`;
    case 'cheatsheet':
      return '#/cheatsheet';
  }
}

function hashToRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '').split('?')[0];
  if (!cleaned) return { page: 'dashboard' };

  const parts = cleaned.split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'cheatsheet') {
    return { page: 'cheatsheet' };
  }
  if (parts[0] === 'library') {
    const cat = parts[1] as TopicCategory | undefined;
    if (cat && VALID_CATEGORIES.has(cat)) {
      return { page: 'library', category: cat };
    }
    return { page: 'library' };
  }
  if (parts[0] === 'topic' && parts[1]) {
    return { page: 'topic', topicId: parts[1] };
  }
  return { page: 'dashboard' };
}

export default function App() {
  const {
    state,
    setActiveTrack,
    setStudyMode,
    toggleTheme,
    setTheme,
    toggleBookmark,
    setLastVisitedTopic,
    setProblemStatus,
    setProblemNotes,
    exportStateJson,
    importStateJson,
    resetAllProgress,
  } = useStore();

  const [route, setRoute] = useState<AppRoute>(() => hashToRoute(window.location.hash));
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Sync URL hash and listen to browser back/forward navigation
  useEffect(() => {
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/');
    }

    const syncFromHash = () => {
      setRoute(hashToRoute(window.location.hash));
      setSearchOpen(false);
      setMobileOpen(false);
    };

    window.addEventListener('popstate', syncFromHash);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.removeEventListener('popstate', syncFromHash);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    const nextHash = routeToHash(next);
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const reviewDueCount = useMemo(
    () => problems.filter((p) => isReviewDue(state.problemProgress[p.id])).length,
    [state.problemProgress],
  );

  return (
    <Layout
      route={route}
      onNavigate={navigate}
      activeTrack={state.activeTrack}
      bookmarkedTopicIds={state.bookmarkedTopicIds}
      reviewDueCount={reviewDueCount}
      theme={state.theme}
      onToggleTheme={toggleTheme}
      onOpenSearch={() => setSearchOpen(true)}
      onOpenSettings={() => setSettingsOpen(true)}
      mobileOpen={mobileOpen}
      setMobileOpen={setMobileOpen}
    >
      {route.page === 'dashboard' && (
        <Dashboard
          activeTrack={state.activeTrack}
          onChangeTrack={setActiveTrack}
          problemProgress={state.problemProgress}
          bookmarkedTopicIds={state.bookmarkedTopicIds}
          lastVisitedTopicId={state.lastVisitedTopicId}
          onNavigate={navigate}
          onSetProblemStatus={setProblemStatus}
        />
      )}

      {route.page === 'library' && (
        <TopicLibrary
          initialCategory={route.category}
          bookmarkedTopicIds={state.bookmarkedTopicIds}
          problemProgress={state.problemProgress}
          onToggleBookmark={toggleBookmark}
          onNavigate={navigate}
        />
      )}

      {route.page === 'topic' && (
        <TopicPage
          topicId={route.topicId}
          studyMode={state.studyMode}
          onChangeStudyMode={setStudyMode}
          bookmarkedTopicIds={state.bookmarkedTopicIds}
          onToggleBookmark={toggleBookmark}
          problemProgress={state.problemProgress}
          onSetProblemStatus={setProblemStatus}
          onSetProblemNotes={setProblemNotes}
          onVisited={setLastVisitedTopic}
          onNavigate={navigate}
        />
      )}

      {route.page === 'cheatsheet' && <CheatSheet onNavigate={navigate} />}

      <QuickSearch
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        theme={state.theme}
        onSetTheme={setTheme}
        onExportJson={exportStateJson}
        onImportJson={importStateJson}
        onResetAll={resetAllProgress}
      />
    </Layout>
  );
}
