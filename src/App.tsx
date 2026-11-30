import { useCallback, useEffect, useState } from 'react';
import { HeroSection } from './components/HeroSection';
import { ProjectOverlay } from './components/ProjectOverlay';
import {
  PROJECT_MANIFEST_BY_ID,
  isValidProjectId,
  type LogoPartKey,
  type ProjectId,
} from './data/projectsManifest';

const SESSION_EXPLORED_KEY = 'ewandro_portfolio_shard_explored';

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getProjectIdFromLocation(): ProjectId | null {
  if (typeof window === 'undefined') return null;
  const rawHash = window.location.hash.replace(/^#/, '');
  return isValidProjectId(rawHash) ? rawHash : null;
}

function getInitialExploredFlag(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(SESSION_EXPLORED_KEY) === '1';
  } catch {
    return false;
  }
}

export function App() {
  const [reducedMotion, setReducedMotion] = useState<boolean>(
    getPrefersReducedMotion
  );
  const [activeProjectId, setActiveProjectId] = useState<ProjectId | null>(
    getProjectIdFromLocation
  );
  const [lastSelectedPart, setLastSelectedPart] = useState<LogoPartKey | null>(
    () => {
      const initialId = getProjectIdFromLocation();
      return initialId ? PROJECT_MANIFEST_BY_ID[initialId].partKey : null;
    }
  );
  const [hasExploredProject, setHasExploredProject] = useState<boolean>(
    () => getInitialExploredFlag() || getProjectIdFromLocation() !== null
  );

  // Escuta mudanças dinâmicas na preferência de movimento reduzido
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) =>
      setReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Sincroniza estado com o botão Voltar / Avançar do navegador
  useEffect(() => {
    const syncFromLocation = () => {
      const nextId = getProjectIdFromLocation();
      setActiveProjectId(nextId);
      if (nextId) {
        setLastSelectedPart(PROJECT_MANIFEST_BY_ID[nextId].partKey);
      }
    };

    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  const handleSelectProject = useCallback(
    (projectId: ProjectId, partKey: LogoPartKey) => {
      setLastSelectedPart(partKey);
      setActiveProjectId(projectId);
      setHasExploredProject(true);
      try {
        window.sessionStorage.setItem(SESSION_EXPLORED_KEY, '1');
      } catch {
        // Ignora indisponibilidade de sessionStorage em modo restrito
      }

      const targetHash = `#${projectId}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(
          { projectId, fromLogo: true },
          '',
          `${window.location.pathname}${window.location.search}${targetHash}`
        );
      }
    },
    []
  );

  const handleCloseProject = useCallback(() => {
    const historyState = window.history.state as
      | { projectId?: string; fromLogo?: boolean }
      | null;

    if (historyState?.fromLogo && historyState.projectId === activeProjectId) {
      window.history.back();
      return;
    }

    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}`
    );
    setActiveProjectId(null);
  }, [activeProjectId]);

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#09090B] text-[#FAFAFA]">
      <HeroSection
        reducedMotion={reducedMotion}
        isPaused={activeProjectId !== null}
        hasExploredProject={hasExploredProject}
        lastSelectedPart={lastSelectedPart}
        onSelectProject={handleSelectProject}
      />

      {activeProjectId !== null && (
        <ProjectOverlay
          projectId={activeProjectId}
          reducedMotion={reducedMotion}
          onClose={handleCloseProject}
        />
      )}
    </main>
  );
}

export default App;
