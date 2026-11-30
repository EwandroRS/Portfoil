import {
  Suspense,
  lazy,
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import {
  MAPPED_PART_KEYS,
  PROJECTS_MANIFEST,
  PROJECT_MANIFEST_BY_PART,
  type LogoPartKey,
  type ProjectId,
} from '../data/projectsManifest';
import { LogoIntroSvg } from './LogoIntroSvg';

const Logo3DStage = lazy(() => import('./Logo3DStage'));

export interface HeroSectionProps {
  reducedMotion: boolean;
  isPaused: boolean;
  hasExploredProject: boolean;
  lastSelectedPart: LogoPartKey | null;
  onSelectProject: (projectId: ProjectId, partKey: LogoPartKey) => void;
}

function useIsCoarsePointer(): boolean {
  const [isCoarse, setIsCoarse] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(pointer: coarse)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: coarse)');
    const onChange = (event: MediaQueryListEvent) => setIsCoarse(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isCoarse;
}

function HeroSectionComponent({
  reducedMotion,
  isPaused,
  hasExploredProject,
  lastSelectedPart,
  onSelectProject,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const svgWrapperRef = useRef<HTMLDivElement>(null);
  const stageWrapperRef = useRef<HTMLDivElement>(null);
  const shardButtonRefs = useRef<Partial<Record<LogoPartKey, HTMLButtonElement | null>>>({});
  const wasPausedRef = useRef<boolean>(isPaused);
  const introPlayedRef = useRef<boolean>(reducedMotion);

  const [shouldLoad3D, setShouldLoad3D] = useState<boolean>(false);
  const [is3DRevealed, setIs3DRevealed] = useState<boolean>(reducedMotion);
  const [introFinished, setIntroFinished] = useState<boolean>(reducedMotion);
  const [showGuidance, setShowGuidance] = useState<boolean>(false);
  const [hoveredPart, setHoveredPart] = useState<LogoPartKey | null>(null);
  const [externalHoverPart, setExternalHoverPart] =
    useState<LogoPartKey | null>(null);

  const isCoarsePointer = useIsCoarsePointer();

  const activePart = isPaused ? null : (externalHoverPart ?? hoveredPart);
  const activeProject = activePart ? PROJECT_MANIFEST_BY_PART[activePart] : null;

  const handleSelectPart = useCallback(
    (part: LogoPartKey) => {
      const project = PROJECT_MANIFEST_BY_PART[part];
      if (!project) return;
      introPlayedRef.current = true;
      setIs3DRevealed(true);
      setIntroFinished(true);
      setHoveredPart(null);
      setExternalHoverPart(null);
      onSelectProject(project.id, part);
    },
    [onSelectProject]
  );

  // Aparece com fade suave ~380ms APÓS a logo ficar pronta para interação
  useEffect(() => {
    if (!introFinished) {
      setShowGuidance(false);
      return;
    }
    const timer = window.setTimeout(
      () => setShowGuidance(true),
      reducedMotion ? 0 : 380
    );
    return () => window.clearTimeout(timer);
  }, [introFinished, reducedMotion]);

  // Restaura o foco de forma acessível ao retornar de um projeto para a logo
  useEffect(() => {
    const justResumed = wasPausedRef.current && !isPaused;
    wasPausedRef.current = isPaused;
    if (!justResumed) return;

    const targetButton = lastSelectedPart
      ? shardButtonRefs.current[lastSelectedPart]
      : null;

    if (targetButton) {
      targetButton.focus({ preventScroll: true });
    } else {
      sectionRef.current?.focus({ preventScroll: true });
    }
  }, [isPaused, lastSelectedPart]);

  // Carrega Logo3DStage sob demanda apenas quando a logo está visível (nunca durante abertura direta de projeto)
  useEffect(() => {
    if (isPaused || shouldLoad3D) return;
    if (reducedMotion || introPlayedRef.current) {
      const raf = window.requestAnimationFrame(() => {
        setShouldLoad3D(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [isPaused, reducedMotion, shouldLoad3D]);

  // Animação original de entrada 2D → transformação 3D preservada integralmente
  useLayoutEffect(() => {
    if (isPaused) {
      return;
    }

    const stageWrapper = stageWrapperRef.current;

    if (reducedMotion || introPlayedRef.current) {
      introPlayedRef.current = true;
      if (stageWrapper) {
        stageWrapper.style.opacity = '1';
      }
      setIs3DRevealed(true);
      setIntroFinished(true);
      setShouldLoad3D(true);
      return;
    }

    const section = sectionRef.current;
    const svgWrapper = svgWrapperRef.current;
    if (!section || !svgWrapper || !stageWrapper) return;

    const ctx = gsap.context(() => {
      const centerPart = svgWrapper.querySelector('[data-logo-part="center"]');
      const leftPart = svgWrapper.querySelector('[data-logo-part="left"]');
      const rightPart = svgWrapper.querySelector('[data-logo-part="right"]');

      gsap.set(stageWrapper, {
        opacity: 0,
        willChange: 'opacity',
      });

      gsap.set(svgWrapper, {
        y: -70,
        opacity: 1,
        willChange: 'transform, opacity',
      });

      gsap.set(centerPart, {
        y: -90,
        scale: 0.85,
        opacity: 0,
        transformOrigin: 'center center',
        willChange: 'transform, opacity',
      });

      gsap.set(leftPart, {
        x: -110,
        y: -40,
        opacity: 0,
        willChange: 'transform, opacity',
      });

      gsap.set(rightPart, {
        x: 110,
        y: -40,
        opacity: 0,
        willChange: 'transform, opacity',
      });

      const tl = gsap.timeline({
        onComplete: () => {
          introPlayedRef.current = true;
          stageWrapper.style.opacity = '1';
          stageWrapper.style.willChange = 'auto';
          setIntroFinished(true);
        },
      });

      // Fase 1 — Descida e Junção Fluida em 2D (~1.2s)
      tl.to(
        svgWrapper,
        {
          y: 0,
          duration: 1.05,
          ease: 'power3.out',
        },
        0
      )
        .to(
          centerPart,
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.9,
            ease: 'expo.out',
          },
          0
        )
        .to(
          [leftPart, rightPart],
          {
            x: 0,
            y: 0,
            opacity: 1,
            duration: 0.95,
            ease: 'expo.out',
          },
          '-=0.72'
        )
        // Dispara o carregamento sob demanda do chunk 3D após o primeiro paint/descida 2D
        .add(() => {
          setShouldLoad3D(true);
        }, 0.65)
        // Fase 2 — Transformação para 3D Translúcido (~0.75s)
        .add(() => {
          setIs3DRevealed(true);
        })
        .to(svgWrapper, {
          opacity: 0,
          duration: 0.75,
          ease: 'power2.inOut',
        })
        .to(
          stageWrapper,
          {
            opacity: 1,
            duration: 0.75,
            ease: 'power2.inOut',
          },
          '<'
        );
    }, sectionRef);

    return () => {
      ctx.revert();
      if (introPlayedRef.current && stageWrapper) {
        stageWrapper.style.opacity = '1';
      }
    };
  }, [isPaused, reducedMotion]);

  const guidanceText = isCoarsePointer
    ? 'Cada shard da logo é um projeto · Toque para explorar'
    : 'Cada shard da logo é um projeto · Clique para explorar';

  const showHoverLabel = Boolean(activeProject && !externalHoverPart);

  return (
    <section
      ref={sectionRef}
      id="logo-hub"
      tabIndex={-1}
      aria-hidden={isPaused || undefined}
      aria-label="Navegação principal pela logo 3D EWANDRO"
      className="relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#09090B] px-6 focus:outline-none"
    >
      <h1 className="sr-only">
        Ewandro (EwandroRS) — Desenvolvedor Web, Automações e Experiências 3D
      </h1>

      {/* Brilho radial sutil de ambiente */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(250,250,250,0.045)_0%,transparent_55%)]"
      />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        {/* Palco compartilhado 1:1 entre SVG 2D e Canvas 3D */}
        <div className="relative h-72 w-72 sm:h-96 sm:w-96">
          {/* Canvas 3D carregado sob demanda após o paint inicial da intro 2D */}
          <div
            ref={stageWrapperRef}
            className="absolute inset-0"
            style={{ opacity: reducedMotion || introFinished ? 1 : 0 }}
          >
            {shouldLoad3D ? (
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center">
                    <LogoIntroSvg className="h-full w-full opacity-90" />
                  </div>
                }
              >
                <Logo3DStage
                  isRevealed={is3DRevealed}
                  isPaused={isPaused}
                  reducedMotion={reducedMotion}
                  mappedParts={MAPPED_PART_KEYS}
                  externalHoverPart={externalHoverPart}
                  onHoverPart={setHoveredPart}
                  onSelectPart={handleSelectPart}
                />
              </Suspense>
            ) : null}
          </div>

          {/* SVG 2D da introdução */}
          {!introFinished && (
            <div
              ref={svgWrapperRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            >
              <LogoIntroSvg className="h-full w-full" />
            </div>
          )}
        </div>

        {/* Rótulo minimalista do projeto no hover (oculto quando foco de teclado já exibe o botão) */}
        <div
          aria-live="polite"
          className="pointer-events-none mt-2 flex h-7 items-center justify-center"
        >
          <p
            className={`text-xs font-medium tracking-[0.16em] text-[#FAFAFA] transition-opacity duration-200 sm:text-sm ${
              showHoverLabel ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {showHoverLabel && activeProject
              ? `${activeProject.number} — ${activeProject.title}`
              : '\u00A0'}
          </p>
        </div>

        {/* Camada semântica acessível por teclado e leitores de tela */}
        <nav
          aria-label="Projetos disponíveis na logo 3D"
          className="mt-1 flex flex-wrap items-center justify-center gap-2"
        >
          {PROJECTS_MANIFEST.map((project) => (
            <button
              key={project.id}
              ref={(el) => {
                shardButtonRefs.current[project.partKey] = el;
              }}
              type="button"
              tabIndex={isPaused ? -1 : 0}
              aria-label={`Explorar projeto: ${project.title}`}
              onClick={() => handleSelectPart(project.partKey)}
              onFocus={() => setExternalHoverPart(project.partKey)}
              onBlur={() => setExternalHoverPart(null)}
              className="sr-only focus-visible:not-sr-only focus-visible:inline-flex focus-visible:items-center focus-visible:gap-2 focus-visible:rounded-full focus-visible:border focus-visible:border-[#52525B] focus-visible:bg-[#18181B] focus-visible:px-3.5 focus-visible:py-1.5 focus-visible:text-xs focus-visible:font-medium focus-visible:text-[#FAFAFA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAFAFA]/60 active:scale-[0.98]"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: project.accentHex }}
              />
              <span>
                {project.number} · {project.title}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Orientação em pílula monocromática de alto contraste (visível mesmo após a primeira exploração) */}
      <footer
        aria-hidden={!showGuidance || isPaused}
        style={{
          bottom: 'max(1.75rem, env(safe-area-inset-bottom))',
        }}
        className={`pointer-events-none fixed inset-x-0 z-10 flex justify-center px-4 transition-opacity ${
          reducedMotion ? 'duration-0' : 'duration-500'
        } ${
          showGuidance && !isPaused
            ? hasExploredProject
              ? 'opacity-90'
              : 'opacity-100'
            : 'opacity-0'
        }`}
      >
        <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/25 bg-zinc-950/85 px-5 py-2.5 shadow-[0_0_25px_rgba(255,255,255,0.08)] backdrop-blur-md">
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full bg-white ${
              reducedMotion ? '' : 'animate-pulse'
            }`}
          />
          <p className="text-center text-xs font-medium tracking-[0.08em] text-zinc-100 sm:text-sm">
            {guidanceText}
          </p>
        </div>
      </footer>
    </section>
  );
}

export const HeroSection = memo(HeroSectionComponent);
