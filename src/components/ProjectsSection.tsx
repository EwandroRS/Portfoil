import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS, type LogoPartKey, type ProjectItem } from '../data/projects';

gsap.registerPlugin(ScrollTrigger);

export interface ProjectsSectionProps {
  reducedMotion: boolean;
}

const PART_POLYGON_POINTS: Record<LogoPartKey, string> = {
  left: '31,42 74,75 97,119 86,144',
  center: '100,60 113,84 100,108 87,84',
  right: '169,42 126,75 103,119 114,144',
};

interface Hotspot {
  label: string;
  targetSectionIndex?: number;
  externalHref?: string;
  style: {
    left: string;
    top: string;
    width: string;
    height: string;
  };
}

// Áreas clicáveis sobre a primeira dobra do Mini-Site para navegar internamente
const HERO_HOTSPOTS: readonly Hotspot[] = [
  {
    label: 'Ir para Quem Somos',
    targetSectionIndex: 4,
    style: { left: '22.2%', top: '5.5%', width: '8.2%', height: '5%' },
  },
  {
    label: 'Ir para Marcas',
    targetSectionIndex: 5,
    style: { left: '31.2%', top: '5.5%', width: '5.5%', height: '5%' },
  },
  {
    label: 'Ir para Produtos',
    targetSectionIndex: 6,
    style: { left: '37.4%', top: '5.5%', width: '6.2%', height: '5%' },
  },
  {
    label: 'Ir para Departamentos',
    targetSectionIndex: 7,
    style: { left: '44.5%', top: '5.5%', width: '9.5%', height: '5%' },
  },
  {
    label: 'Ir para Contato',
    targetSectionIndex: 8,
    style: { left: '54.8%', top: '5.5%', width: '5.8%', height: '5%' },
  },
  {
    label: 'Falar no WhatsApp (site oficial)',
    externalHref: 'https://paraisodoencanador.vercel.app/#contato',
    style: { left: '77.5%', top: '5.2%', width: '13.5%', height: '5.8%' },
  },
  {
    label: 'Ver Produtos no Mini-Site',
    targetSectionIndex: 6,
    style: { left: '8.8%', top: '75%', width: '11.8%', height: '7%' },
  },
  {
    label: 'Ver Localização e Contato no Mini-Site',
    targetSectionIndex: 8,
    style: { left: '21.5%', top: '75%', width: '14.2%', height: '7%' },
  },
];

type MediaMode = 'video' | 'minisite';

/** Valida que URLs externas utilizem exclusivamente o protocolo HTTPS. */
function getSafeHttpsUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' ? parsed.toString() : '#';
  } catch {
    return '#';
  }
}

interface ProjectCardProps {
  project: ProjectItem;
  reducedMotion: boolean;
}

function ProjectCard({ project, reducedMotion }: ProjectCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const miniSiteScrollRef = useRef<HTMLDivElement>(null);
  const lightboxScrollRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const lightboxSectionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const quickRef = useRef<{
    rotateX: gsap.QuickToFunc;
    rotateY: gsap.QuickToFunc;
    spotX: gsap.QuickToFunc;
    spotY: gsap.QuickToFunc;
    spotOpacity: gsap.QuickToFunc;
  } | null>(null);

  const [mediaMode, setMediaMode] = useState<MediaMode>('minisite');
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const sections = project.previewPrints ?? [];
  const activeSection = sections[activeSectionIndex];
  const safeLiveUrl = getSafeHttpsUrl(project.liveUrl);
  const sectionLiveUrl = activeSection
    ? getSafeHttpsUrl(`${safeLiveUrl}/${activeSection.hash}`)
    : safeLiveUrl;

  const scrollMiniSiteTo = useCallback(
    (index: number) => {
      setMediaMode('minisite');
      setActiveSectionIndex(index);

      // Aguarda um frame caso tenha acabado de alternar do modo vídeo
      requestAnimationFrame(() => {
        const container = lightboxOpen
          ? lightboxScrollRef.current
          : miniSiteScrollRef.current;
        const targetEl = lightboxOpen
          ? lightboxSectionRefs.current[index]
          : sectionRefs.current[index];
        if (container && targetEl) {
          container.scrollTo({
            top: targetEl.offsetTop,
            behavior: reducedMotion ? 'auto' : 'smooth',
          });
        }
      });
    },
    [reducedMotion, lightboxOpen]
  );

  // Ao abrir o Lightbox no modo Mini-Site, posiciona na seção ativa atual
  useEffect(() => {
    if (!lightboxOpen || mediaMode !== 'minisite') return;
    requestAnimationFrame(() => {
      const container = lightboxScrollRef.current;
      const targetEl = lightboxSectionRefs.current[activeSectionIndex];
      if (container && targetEl) {
        container.scrollTo({ top: targetEl.offsetTop, behavior: 'auto' });
      }
    });
  }, [lightboxOpen, mediaMode]);

  // Sincroniza a seção ativa e a barra de progresso quando o usuário scrolla dentro do Mini-Site
  const handleMiniSiteScroll = useCallback(() => {
    const container = miniSiteScrollRef.current;
    if (!container) return;

    const maxScroll = Math.max(
      1,
      container.scrollHeight - container.clientHeight
    );
    setScrollProgress(Math.min(1, Math.max(0, container.scrollTop / maxScroll)));

    const scrollMid = container.scrollTop + container.clientHeight * 0.35;
    let currentIndex = 0;

    for (let i = 0; i < sectionRefs.current.length; i++) {
      const el = sectionRefs.current[i];
      if (el && el.offsetTop <= scrollMid) {
        currentIndex = i;
      }
    }

    setActiveSectionIndex((prev) =>
      prev === currentIndex ? prev : currentIndex
    );
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion || mediaMode !== 'video') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [reducedMotion, mediaMode]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      } else if (
        mediaMode === 'minisite' &&
        sections.length > 0 &&
        event.key === 'ArrowRight'
      ) {
        setActiveSectionIndex((prev) => (prev + 1) % sections.length);
      } else if (
        mediaMode === 'minisite' &&
        sections.length > 0 &&
        event.key === 'ArrowLeft'
      ) {
        setActiveSectionIndex(
          (prev) => (prev - 1 + sections.length) % sections.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, mediaMode, sections.length]);

  useLayoutEffect(() => {
    if (reducedMotion) return;
    const card = cardRef.current;
    const spotlight = spotlightRef.current;
    if (!card || !spotlight) return;

    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const ctx = gsap.context(() => {
      gsap.set(card, { transformPerspective: 1400 });

      quickRef.current = {
        rotateX: gsap.quickTo(card, 'rotateX', {
          duration: 0.45,
          ease: 'power3.out',
        }),
        rotateY: gsap.quickTo(card, 'rotateY', {
          duration: 0.45,
          ease: 'power3.out',
        }),
        spotX: gsap.quickTo(spotlight, 'x', {
          duration: 0.35,
          ease: 'power3.out',
        }),
        spotY: gsap.quickTo(spotlight, 'y', {
          duration: 0.35,
          ease: 'power3.out',
        }),
        spotOpacity: gsap.quickTo(spotlight, 'opacity', {
          duration: 0.3,
          ease: 'power2.out',
        }),
      };
    }, cardRef);

    return () => {
      quickRef.current = null;
      ctx.revert();
    };
  }, [reducedMotion]);

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (reducedMotion || lightboxOpen || !quickRef.current || !cardRef.current)
        return;
      const rect = cardRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const relX = event.clientX - rect.left;
      const relY = event.clientY - rect.top;
      const normX = (relX / rect.width) * 2 - 1;
      const normY = (relY / rect.height) * 2 - 1;

      quickRef.current.rotateX(-normY * 2);
      quickRef.current.rotateY(normX * 2);
      quickRef.current.spotX(relX - 200);
      quickRef.current.spotY(relY - 200);
      quickRef.current.spotOpacity(1);
    },
    [reducedMotion, lightboxOpen]
  );

  const handlePointerLeave = useCallback(() => {
    if (!quickRef.current) return;
    quickRef.current.rotateX(0);
    quickRef.current.rotateY(0);
    quickRef.current.spotOpacity(0);
  }, []);

  return (
    /* Wrapper externo sem transform para garantir enquadramento exato no scroll */
    <div id={project.id} className="scroll-mt-6">
      <article
        ref={cardRef}
        data-project-card
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ willChange: 'transform, opacity' }}
        className="group relative overflow-hidden rounded-2xl border border-[#27272A]/90 bg-[#18181B]/45 p-6 shadow-[inset_0_1px_0_0_rgba(250,250,250,0.08),0_24px_60px_-24px_rgba(0,0,0,0.75)] backdrop-blur-xl transition-colors duration-300 hover:border-[#52525B]/80 sm:p-8 lg:p-10"
      >
        {/* Reflexo especular reativo ao ponteiro (GPU transform + opacity) */}
        <div
          ref={spotlightRef}
          aria-hidden="true"
          style={{ willChange: 'transform, opacity', opacity: 0 }}
          className="pointer-events-none absolute left-0 top-0 h-[400px] w-[400px] rounded-full bg-[radial-gradient(circle,rgba(250,250,250,0.085)_0%,rgba(250,250,250,0.02)_40%,transparent_70%)]"
        />

        {/* Brilho translúcido interno superior */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FAFAFA]/20 to-transparent"
        />

        {/* 1. Cabeçalho do card */}
        <div
          data-card-header
          style={{ willChange: 'transform, opacity' }}
          className="relative flex flex-wrap items-center justify-between gap-4 pb-5"
        >
          <div className="flex items-center gap-3.5">
            <svg
              viewBox="0 0 200 200"
              fill="none"
              aria-hidden="true"
              className="h-7 w-7 shrink-0 opacity-85 transition-transform duration-300 group-hover:scale-110"
            >
              <polygon
                points={PART_POLYGON_POINTS[project.partKey]}
                fill={project.accentHex}
              />
            </svg>
            <span className="text-xs font-medium uppercase tracking-[0.22em] text-[#A1A1AA]">
              {project.number} · {project.partLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-[#27272A]/80 bg-[#09090B]/55 px-3.5 py-1 text-xs font-medium text-[#A1A1AA] backdrop-blur-md">
              {project.subtitle}
            </span>
            <a
              href={safeLiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#FAFAFA] px-4 py-1.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#E4E4E7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAFAFA]"
            >
              <span>Acessar site no ar</span>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path d="M5 11L11 5" />
                <path d="M6 5h5v5" />
              </svg>
            </a>
          </div>
        </div>

        {/* Linha divisória animada no eixo X */}
        <div
          data-card-line
          style={{ willChange: 'transform, opacity' }}
          className="h-px w-full origin-left bg-gradient-to-r from-[#3F3F46] via-[#27272A] to-transparent"
        />

        {/* 2. Bloco Principal: Mini-Site Scrollável / Vídeo à Esquerda + Explicações à Direita */}
        <div className="relative mt-7 grid gap-7 lg:grid-cols-[1.32fr_1fr] lg:items-stretch">
          {/* Esquerda: Palco Interativo (Mini-Site scrollável & clicável + Vídeo 60fps) */}
          <div
            data-card-media
            style={{ willChange: 'transform, opacity' }}
            className="flex flex-col overflow-hidden rounded-xl border border-[#27272A]/90 bg-[#09090B]/80 shadow-[inset_0_1px_0_0_rgba(250,250,250,0.06)]"
          >
            {/* Barra de navegador do Mini-Site + Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A]/80 bg-[#18181B]/80 px-3.5 py-2.5 backdrop-blur-md">
              <div className="inline-flex rounded-lg border border-[#27272A] bg-[#09090B]/70 p-0.5">
                <button
                  type="button"
                  onClick={() => setMediaMode('minisite')}
                  className={`rounded-md px-3 py-1 text-[11px] font-medium transition-colors ${
                    mediaMode === 'minisite'
                      ? 'bg-[#27272A] text-[#FAFAFA]'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  Mini-Site Interativo
                </button>
                <button
                  type="button"
                  onClick={() => setMediaMode('video')}
                  className={`rounded-md px-3 py-1 text-[11px] font-medium transition-colors ${
                    mediaMode === 'video'
                      ? 'bg-[#27272A] text-[#FAFAFA]'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  Vídeo 60fps
                </button>
              </div>

              <div className="flex items-center gap-2">
                {mediaMode === 'minisite' && activeSection && (
                  <a
                    href={sectionLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden items-center gap-1.5 rounded-md border border-[#27272A] bg-[#09090B]/70 px-2.5 py-1 text-[11px] text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-[#FAFAFA] sm:inline-flex"
                    title="Abrir esta seção no site oficial"
                  >
                    <span className="max-w-[190px] truncate">
                      paraisodoencanador.vercel.app/{activeSection.hash}
                    </span>
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3 w-3 shrink-0"
                      aria-hidden="true"
                    >
                      <path d="M5 11L11 5" />
                      <path d="M6 5h5v5" />
                    </svg>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#09090B]/60 px-2.5 py-1 text-[11px] font-medium text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-[#FAFAFA]"
                >
                  <span>Ampliar</span>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3 w-3"
                    aria-hidden="true"
                  >
                    <path d="M10 2h4v4" />
                    <path d="M6 14H2v-4" />
                    <path d="M14 2l-4.5 4.5" />
                    <path d="M2 14l4.5-4.5" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Barra de progresso do scroll do Mini-Site */}
            {mediaMode === 'minisite' && (
              <div className="h-[2px] w-full bg-[#18181B]">
                <div
                  className="h-full origin-left bg-gradient-to-r from-[#52525B] via-[#A1A1AA] to-[#FAFAFA] transition-transform duration-150"
                  style={{ transform: `scaleX(${scrollProgress})` }}
                />
              </div>
            )}

            {/* Viewport — Scrollável livremente até o final do site no modo Mini-Site */}
            {mediaMode === 'video' && project.previewVideo && !reducedMotion ? (
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#09090B]">
                <video
                  ref={videoRef}
                  src={project.previewVideo}
                  poster={project.previewImage}
                  muted
                  loop
                  playsInline
                  preload="auto"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            ) : (
              <div
                ref={miniSiteScrollRef}
                onScroll={handleMiniSiteScroll}
                aria-label="Mini-Site rolável e interativo"
                className="minisite-scroll relative h-[380px] w-full overflow-y-auto overscroll-contain scroll-smooth bg-[#09090B] sm:h-[440px] lg:h-[480px]"
              >
                {sections.map((sec, index) => (
                  <div
                    key={sec.src}
                    ref={(el) => {
                      sectionRefs.current[index] = el;
                    }}
                    className="relative w-full border-b border-[#27272A]/40 last:border-b-0"
                  >
                    <img
                      src={sec.src}
                      alt={sec.label}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      className="block w-full select-none"
                    />

                    {/* Hotspots clicáveis sobre a primeira seção (Navbar + CTAs da Hero) */}
                    {index === 0 &&
                      HERO_HOTSPOTS.map((spot) =>
                        spot.externalHref ? (
                          <a
                            key={spot.label}
                            href={getSafeHttpsUrl(spot.externalHref)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={spot.label}
                            title={spot.label}
                            style={spot.style}
                            className="absolute z-10 rounded-md transition-colors duration-150 hover:bg-[#FAFAFA]/10 hover:ring-1 hover:ring-[#FAFAFA]/35"
                          />
                        ) : (
                          <button
                            key={spot.label}
                            type="button"
                            onClick={() =>
                              scrollMiniSiteTo(spot.targetSectionIndex ?? 0)
                            }
                            aria-label={spot.label}
                            title={spot.label}
                            style={spot.style}
                            className="absolute z-10 cursor-pointer rounded-md transition-colors duration-150 hover:bg-[#FAFAFA]/10 hover:ring-1 hover:ring-[#FAFAFA]/35"
                          />
                        )
                      )}

                    {/* Botão sutil no canto de cada seção para abrir o site real naquela âncora */}
                    <a
                      href={getSafeHttpsUrl(`${safeLiveUrl}/${sec.hash}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Abrir "${sec.label}" no site oficial`}
                      className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#27272A]/90 bg-[#09090B]/80 px-2.5 py-1 text-[10px] font-medium text-[#FAFAFA] opacity-0 backdrop-blur-md transition-opacity duration-200 hover:border-[#FAFAFA]/60 group-hover:opacity-100"
                    >
                      <span>Abrir {sec.label}</span>
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-2.5 w-2.5"
                        aria-hidden="true"
                      >
                        <path d="M5 11L11 5" />
                        <path d="M6 5h5v5" />
                      </svg>
                    </a>
                  </div>
                ))}
              </div>
            )}

            {/* Barra de navegação rápida das 9 seções */}
            {mediaMode === 'minisite' && sections.length > 0 && (
              <div className="border-t border-[#27272A]/80 bg-[#18181B]/60 px-3 py-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {sections.map((sec, index) => {
                    const isSelected = index === activeSectionIndex;
                    return (
                      <button
                        key={sec.src}
                        type="button"
                        onClick={() => scrollMiniSiteTo(index)}
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          isSelected
                            ? 'border-[#FAFAFA]/60 bg-[#27272A] text-[#FAFAFA]'
                            : 'border-[#27272A] bg-[#09090B]/60 text-[#A1A1AA] hover:border-[#52525B] hover:text-[#FAFAFA]'
                        }`}
                      >
                        {sec.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Direita: Título, Visão Geral, Desafio & Solução */}
          <div className="flex flex-col justify-between gap-5">
            <div>
              <h2
                data-card-title
                style={{ willChange: 'transform, opacity' }}
                className="text-2xl font-semibold tracking-tight text-[#FAFAFA] sm:text-3xl"
              >
                {project.title}
              </h2>
              <p
                data-card-desc
                style={{ willChange: 'transform, opacity' }}
                className="mt-3 text-sm leading-relaxed text-[#A1A1AA]"
              >
                {project.description}
              </p>
            </div>

            <div
              data-card-section
              style={{ willChange: 'transform, opacity' }}
              className="flex flex-col gap-3"
            >
              <div className="rounded-xl border border-[#27272A]/80 bg-[#09090B]/45 p-4 backdrop-blur-md">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#71717A]">
                  O Desafio
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                  {project.challenge}
                </p>
              </div>

              <div className="rounded-xl border border-[#27272A]/80 bg-[#09090B]/45 p-4 backdrop-blur-md">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#71717A]">
                  A Solução
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                  {project.solution}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Abaixo dos dois: Todas as 9 Seções / Módulos do Site + Escopo */}
        <div className="relative mt-7 border-t border-[#27272A]/80 pt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#71717A]">
              Detalhes do Projeto · Arquitetura Completa ({project.pillars.length} Seções)
            </span>
            <span className="text-[11px] text-[#71717A]">
              Clique em qualquer módulo para navegar direto no Mini-Site acima
            </span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {project.pillars.map((pillar) => {
              const isSelected = activeSectionIndex === pillar.targetSectionIndex;
              return (
                <button
                  key={pillar.code}
                  type="button"
                  data-card-pillar
                  onClick={() => scrollMiniSiteTo(pillar.targetSectionIndex)}
                  style={{ willChange: 'transform, opacity' }}
                  className={`rounded-xl border p-4.5 text-left backdrop-blur-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAFAFA]/40 ${
                    isSelected
                      ? 'border-[#52525B] bg-[#18181B]/80 shadow-[inset_0_1px_0_0_rgba(250,250,250,0.08)]'
                      : 'border-[#27272A]/80 bg-[#09090B]/45 hover:border-[#3F3F46]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium tracking-[0.2em] text-[#71717A]">
                      {pillar.code}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full transition-colors ${
                        isSelected ? 'bg-[#FAFAFA]' : 'bg-[#3F3F46]'
                      }`}
                    />
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-[#FAFAFA]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                    {pillar.detail}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#27272A]/60 pt-5">
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#71717A]">
              Escopo Entregue
            </span>
            <div className="flex flex-wrap gap-2">
              {project.deliverables.map((item) => (
                <span
                  key={item}
                  data-card-tag
                  style={{ willChange: 'transform, opacity' }}
                  className="rounded-md border border-[#27272A]/90 bg-[#09090B]/55 px-3 py-1.5 text-xs font-medium text-[#A1A1AA] backdrop-blur-md transition-colors duration-200 group-hover:border-[#3F3F46] group-hover:text-[#FAFAFA]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </article>

      {/* Lightbox Modal para ampliar Mini-Site Interativo ou Vídeo */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Visualização ampliada — ${project.title}`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/92 p-4 backdrop-blur-xl sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#27272A] bg-[#18181B] shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27272A] px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-[#FAFAFA]">
                  {project.title}
                </span>
                {mediaMode === 'minisite' && activeSection && (
                  <span className="text-xs text-[#A1A1AA]">
                    — {activeSection.label}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {mediaMode === 'minisite' && sections.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        scrollMiniSiteTo(
                          (activeSectionIndex - 1 + sections.length) %
                            sections.length
                        )
                      }
                      className="rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-[#FAFAFA]"
                    >
                      Anterior
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        scrollMiniSiteTo(
                          (activeSectionIndex + 1) % sections.length
                        )
                      }
                      className="rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-[#FAFAFA]"
                    >
                      Próxima
                    </button>
                  </>
                )}

                <a
                  href={sectionLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-[#27272A] bg-[#09090B] px-3 py-1.5 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-[#52525B]"
                >
                  Abrir seção no ar
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  className="rounded-md border border-[#27272A] bg-[#09090B] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-[#FAFAFA]"
                >
                  Fechar
                </button>
              </div>
            </div>

            {mediaMode === 'video' && project.previewVideo && !reducedMotion ? (
              <div className="aspect-[16/10] w-full bg-[#09090B]">
                <video
                  src={project.previewVideo}
                  poster={project.previewImage}
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <>
                <div
                  ref={lightboxScrollRef}
                  onScroll={() => {
                    const container = lightboxScrollRef.current;
                    if (!container) return;
                    const scrollMid =
                      container.scrollTop + container.clientHeight * 0.35;
                    let idx = 0;
                    for (
                      let i = 0;
                      i < lightboxSectionRefs.current.length;
                      i++
                    ) {
                      const el = lightboxSectionRefs.current[i];
                      if (el && el.offsetTop <= scrollMid) idx = i;
                    }
                    setActiveSectionIndex((prev) =>
                      prev === idx ? prev : idx
                    );
                  }}
                  className="minisite-scroll h-[72vh] w-full overflow-y-auto overscroll-contain scroll-smooth bg-[#09090B]"
                >
                  {sections.map((sec, index) => (
                    <div
                      key={`lb-${sec.src}`}
                      ref={(el) => {
                        lightboxSectionRefs.current[index] = el;
                      }}
                      className="relative w-full border-b border-[#27272A]/40 last:border-b-0"
                    >
                      <img
                        src={sec.src}
                        alt={sec.label}
                        className="block w-full select-none"
                      />

                      {index === 0 &&
                        HERO_HOTSPOTS.map((spot) =>
                          spot.externalHref ? (
                            <a
                              key={`lb-${spot.label}`}
                              href={getSafeHttpsUrl(spot.externalHref)}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={spot.label}
                              title={spot.label}
                              style={spot.style}
                              className="absolute z-10 rounded-md transition-colors duration-150 hover:bg-[#FAFAFA]/10 hover:ring-1 hover:ring-[#FAFAFA]/35"
                            />
                          ) : (
                            <button
                              key={`lb-${spot.label}`}
                              type="button"
                              onClick={() =>
                                scrollMiniSiteTo(spot.targetSectionIndex ?? 0)
                              }
                              aria-label={spot.label}
                              title={spot.label}
                              style={spot.style}
                              className="absolute z-10 cursor-pointer rounded-md transition-colors duration-150 hover:bg-[#FAFAFA]/10 hover:ring-1 hover:ring-[#FAFAFA]/35"
                            />
                          )
                        )}
                    </div>
                  ))}
                </div>

                {sections.length > 0 && (
                  <div className="border-t border-[#27272A] bg-[#18181B] px-4 py-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {sections.map((sec, index) => {
                        const isSelected = index === activeSectionIndex;
                        return (
                          <button
                            key={`lb-pill-${sec.src}`}
                            type="button"
                            onClick={() => scrollMiniSiteTo(index)}
                            className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                              isSelected
                                ? 'border-[#FAFAFA]/60 bg-[#27272A] text-[#FAFAFA]'
                                : 'border-[#27272A] bg-[#09090B]/60 text-[#A1A1AA] hover:border-[#52525B] hover:text-[#FAFAFA]'
                            }`}
                          >
                            {sec.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function ProjectsSection({ reducedMotion }: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-project-card]');

      cards.forEach((card) => {
        const header = card.querySelector<HTMLElement>('[data-card-header]');
        const line = card.querySelector<HTMLElement>('[data-card-line]');
        const title = card.querySelector<HTMLElement>('[data-card-title]');
        const desc = card.querySelector<HTMLElement>('[data-card-desc]');
        const media = card.querySelector<HTMLElement>('[data-card-media]');
        const sectionBlock = card.querySelector<HTMLElement>('[data-card-section]');
        const pillars = card.querySelectorAll<HTMLElement>('[data-card-pillar]');
        const tags = card.querySelectorAll<HTMLElement>('[data-card-tag]');

        gsap.set(card, {
          y: 44,
          scale: 0.97,
          opacity: 0,
          transformPerspective: 1400,
          rotateX: 3,
        });

        if (header) gsap.set(header, { y: 16, opacity: 0 });
        if (line) gsap.set(line, { scaleX: 0, opacity: 0 });
        if (media) gsap.set(media, { y: 20, scale: 0.98, opacity: 0 });
        if (title) gsap.set(title, { y: 18, opacity: 0 });
        if (desc) gsap.set(desc, { y: 16, opacity: 0 });
        if (sectionBlock) gsap.set(sectionBlock, { y: 18, opacity: 0 });
        if (pillars.length > 0)
          gsap.set(pillars, { y: 16, scale: 0.97, opacity: 0 });
        if (tags.length > 0)
          gsap.set(tags, { y: 12, scale: 0.95, opacity: 0 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card.parentElement ?? card,
            start: 'top 92%',
            end: 'top 28%',
            scrub: 0.7,
          },
        });

        tl.to(card, {
          y: 0,
          scale: 1,
          rotateX: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
        });

        if (header) {
          tl.to(
            header,
            { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' },
            0.08
          );
        }

        if (line) {
          tl.to(
            line,
            { scaleX: 1, opacity: 1, duration: 0.5, ease: 'expo.out' },
            0.15
          );
        }

        if (media) {
          tl.to(
            media,
            { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'power3.out' },
            0.2
          );
        }

        if (title) {
          tl.to(
            title,
            { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' },
            0.24
          );
        }

        if (desc) {
          tl.to(
            desc,
            { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' },
            0.3
          );
        }

        if (sectionBlock) {
          tl.to(
            sectionBlock,
            { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' },
            0.36
          );
        }

        if (pillars.length > 0) {
          tl.to(
            pillars,
            {
              y: 0,
              scale: 1,
              opacity: 1,
              stagger: 0.04,
              duration: 0.45,
              ease: 'power2.out',
            },
            0.44
          );
        }

        if (tags.length > 0) {
          tl.to(
            tags,
            {
              y: 0,
              scale: 1,
              opacity: 1,
              stagger: 0.05,
              duration: 0.4,
              ease: 'power2.out',
            },
            0.58
          );
        }
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-label="Projetos selecionados"
      className="relative mx-auto min-h-screen w-full max-w-7xl px-4 pb-24 pt-12 sm:px-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-24 bottom-24 mx-auto max-w-4xl bg-[radial-gradient(ellipse_at_center,rgba(250,250,250,0.035)_0%,transparent_70%)]"
      />

      <div className="relative flex flex-col gap-12 sm:gap-16">
        {PROJECTS.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            reducedMotion={reducedMotion}
          />
        ))}
      </div>
    </section>
  );
}
