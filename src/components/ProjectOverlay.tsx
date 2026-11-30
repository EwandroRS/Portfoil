import { Suspense, useEffect, useRef } from 'react';
import {
  PROJECT_MANIFEST_BY_ID,
  type ProjectId,
} from '../data/projectsManifest';
import { PROJECT_COMPONENTS } from '../projects/registry';

export interface ProjectOverlayProps {
  projectId: ProjectId;
  reducedMotion: boolean;
  onClose: () => void;
}

function ProjectLoadingFallback({ title }: { title: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 rounded-2xl border border-[#27272A]/80 bg-[#18181B]/35 p-8 text-center backdrop-blur-md"
    >
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-[#3F3F46] border-t-[#FAFAFA]"
      />
      <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#A1A1AA]">
        Carregando {title}
      </p>
    </div>
  );
}

export function ProjectOverlay({
  projectId,
  reducedMotion,
  onClose,
}: ProjectOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const manifestItem = PROJECT_MANIFEST_BY_ID[projectId];
  const ProjectComponent = PROJECT_COMPONENTS[projectId];

  // Move foco para o container do projeto ao abrir
  useEffect(() => {
    const el = containerRef.current;
    if (el) {
      el.focus({ preventScroll: true });
      el.scrollTop = 0;
    }
  }, [projectId]);

  // Fecha o projeto ao pressionar Escape (respeitando modais internos como o Lightbox)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={`Projeto: ${manifestItem.title}`}
      tabIndex={-1}
      className={`minisite-scroll fixed inset-0 z-30 overflow-y-auto overscroll-contain bg-[#09090B]/96 backdrop-blur-md focus:outline-none ${
        reducedMotion ? '' : 'animate-project-enter'
      }`}
    >
      {/* Barra fixa e discreta de retorno à logo */}
      <header className="sticky top-0 z-40 border-b border-[#27272A]/60 bg-[#09090B]/85 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-full border border-[#27272A] bg-[#18181B]/80 px-3.5 py-1.5 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-[#52525B] hover:bg-[#27272A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAFAFA]/60"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path d="M10 3.5L5.5 8 10 12.5" />
            </svg>
            <span>Voltar à logo</span>
          </button>

          <div className="flex items-center gap-3 text-xs text-[#71717A]">
            <span className="hidden tracking-[0.18em] uppercase sm:inline">
              {manifestItem.number} · {manifestItem.partLabel}
            </span>
            <kbd className="hidden rounded border border-[#27272A] bg-[#18181B] px-1.5 py-0.5 font-sans text-[10px] tracking-wider text-[#A1A1AA] sm:inline">
              ESC
            </kbd>
          </div>
        </div>
      </header>

      {/* Conteúdo exclusivo do projeto selecionado (carregado sob demanda) */}
      <div className="relative mx-auto w-full max-w-7xl px-4 pb-20 pt-8 sm:px-8 sm:pt-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-12 bottom-12 mx-auto max-w-4xl bg-[radial-gradient(ellipse_at_center,rgba(250,250,250,0.035)_0%,transparent_70%)]"
        />
        <div className="relative">
          <Suspense
            fallback={<ProjectLoadingFallback title={manifestItem.title} />}
          >
            <ProjectComponent reducedMotion={reducedMotion} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
