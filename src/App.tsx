import { useMemo } from 'react';
import { HeroSection } from './components/HeroSection';
import { ProjectsSection } from './components/ProjectsSection';

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function App() {
  const reducedMotion = useMemo(() => getPrefersReducedMotion(), []);

  return (
    <main className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <HeroSection reducedMotion={reducedMotion} />
      <ProjectsSection reducedMotion={reducedMotion} />
    </main>
  );
}

export default App;
