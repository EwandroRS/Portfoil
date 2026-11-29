import {
  Suspense,
  lazy,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import {
  PROJECTS,
  PROJECT_BY_PART,
  type LogoPartKey,
} from '../data/projects';
import { LogoIntroSvg } from './LogoIntroSvg';

const Logo3DStage = lazy(() => import('./Logo3DStage'));

export interface HeroSectionProps {
  reducedMotion: boolean;
}

export function HeroSection({ reducedMotion }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const svgWrapperRef = useRef<HTMLDivElement>(null);
  const stageWrapperRef = useRef<HTMLDivElement>(null);

  const [is3DRevealed, setIs3DRevealed] = useState<boolean>(reducedMotion);
  const [introFinished, setIntroFinished] = useState<boolean>(reducedMotion);
  const [hoveredPart, setHoveredPart] = useState<LogoPartKey | null>(null);
  const [externalHoverPart, setExternalHoverPart] =
    useState<LogoPartKey | null>(null);

  const activePart = externalHoverPart ?? hoveredPart;
  const activeProject = activePart ? PROJECT_BY_PART[activePart] : null;

  const scrollToProject = useCallback((part: LogoPartKey) => {
    const project = PROJECT_BY_PART[part];
    if (!project) return;
    const target = document.getElementById(project.id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  useLayoutEffect(() => {
    if (reducedMotion) {
      setIs3DRevealed(true);
      setIntroFinished(true);
      return;
    }

    const section = sectionRef.current;
    const svgWrapper = svgWrapperRef.current;
    const stageWrapper = stageWrapperRef.current;
    if (!section || !svgWrapper || !stageWrapper) return;

    const ctx = gsap.context(() => {
      const centerPart = svgWrapper.querySelector('[data-logo-part="center"]');
      const leftPart = svgWrapper.querySelector('[data-logo-part="left"]');
      const rightPart = svgWrapper.querySelector('[data-logo-part="right"]');
      const revealItems = gsap.utils.toArray<HTMLElement>('[data-hero-reveal]');

      gsap.set(revealItems, {
        y: 16,
        opacity: 0,
        willChange: 'transform, opacity',
      });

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
        )
        // Stagger suave dos textos, indicadores e indicador de scroll
        .to(
          revealItems,
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power3.out',
          },
          '-=0.35'
        );
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#09090B] px-6 py-12"
    >
      {/* Brilho radial sutil de ambiente */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(250,250,250,0.045)_0%,transparent_55%)]"
      />

      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center text-center">
        {/* Palco compartilhado 1:1 entre SVG 2D e Canvas 3D */}
        <div className="relative h-64 w-64 sm:h-80 sm:w-80">
          {/* Canvas 3D pré-carregado silenciosamente por baixo */}
          <div
            ref={stageWrapperRef}
            className="absolute inset-0"
            style={{ opacity: reducedMotion ? 1 : 0 }}
          >
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <LogoIntroSvg className="h-full w-full opacity-40" />
                </div>
              }
            >
              <Logo3DStage
                isRevealed={is3DRevealed}
                reducedMotion={reducedMotion}
                externalHoverPart={externalHoverPart}
                onHoverPart={setHoveredPart}
                onSelectPart={scrollToProject}
              />
            </Suspense>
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

        {/* Nome e subtítulo */}
        <div data-hero-reveal className="mt-2">
          <h1 className="text-2xl font-semibold tracking-[0.34em] text-[#FAFAFA] sm:text-3xl">
            EWANDRO
          </h1>
          <p className="mt-2.5 text-sm font-normal tracking-wide text-[#A1A1AA] sm:text-base">
            Sites, automações e sistemas sob medida
          </p>
        </div>

        {/* Legenda dinâmica interativa das peças */}
        <div
          data-hero-reveal
          className="mt-6 flex min-h-7 items-center justify-center"
        >
          <p
            aria-live="polite"
            className="text-xs font-medium tracking-wider text-[#A1A1AA] transition-opacity duration-200 sm:text-sm"
          >
            {activeProject ? (
              <span className="text-[#FAFAFA]">
                {activeProject.number} — {activeProject.title} · Clique para ver
              </span>
            ) : (
              <span>
                Passe o mouse ou toque no núcleo da logo para navegar
              </span>
            )}
          </p>
        </div>

        {/* Indicadores minimalistas clicáveis (essenciais no mobile e acessíveis no desktop) */}
        <div
          data-hero-reveal
          className="mt-5 flex flex-wrap items-center justify-center gap-2.5"
        >
          {PROJECTS.map((project) => {
            const isActive = activePart === project.partKey;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => scrollToProject(project.partKey)}
                onMouseEnter={() => setExternalHoverPart(project.partKey)}
                onMouseLeave={() => setExternalHoverPart(null)}
                onFocus={() => setExternalHoverPart(project.partKey)}
                onBlur={() => setExternalHoverPart(null)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAFAFA]/50 ${
                  isActive
                    ? 'border-[#52525B] bg-[#27272A] text-[#FAFAFA]'
                    : 'border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#FAFAFA]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: project.accentHex }}
                />
                <span>
                  {project.number} · {project.partLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Indicador de scroll em cápsula minimalista */}
      <a
        href="#projeto-1"
        data-hero-reveal
        aria-label="Rolar para projetos"
        className="group absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
      >
        <span className="flex h-8 w-5 items-start justify-center rounded-full border border-[#3F3F46] bg-[#18181B]/60 p-1.5 backdrop-blur-sm transition-colors group-hover:border-[#A1A1AA]">
          <span className="animate-scroll-dot block h-1.5 w-1 rounded-full bg-[#FAFAFA]" />
        </span>
        <span className="text-[10px] font-medium uppercase tracking-[0.26em]">
          Scroll
        </span>
      </a>
    </section>
  );
}
