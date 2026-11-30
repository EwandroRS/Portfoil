import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import gsap from 'gsap';
import type { LogoPartKey } from '../../data/projectsManifest';
import type { ProjectViewProps } from '../types';
import { PROJETO_2_DATA, SIMULATOR_ITEMS } from './data';

const PART_POLYGON_POINTS: Record<LogoPartKey, string> = {
  left: '31,42 74,75 97,119 86,144',
  center: '100,60 113,84 100,108 87,84',
  right: '169,42 126,75 103,119 114,144',
};

type MediaMode = 'video' | 'minisite';

export default function Projeto2View({ reducedMotion }: ProjectViewProps) {
  const project = PROJETO_2_DATA;

  const cardRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lightboxVideoRef = useRef<HTMLVideoElement>(null);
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

  // Simulador interativo local do motor de regras fiscais (100% dados fictícios)
  const [selectedSimId, setSelectedSimId] = useState<string>(SIMULATOR_ITEMS[0].id);
  const [reajustePct, setReajustePct] = useState<number>(3.5);

  const sections = project.previewPrints ?? [];
  const activeSection = sections[activeSectionIndex];
  const simItem =
    SIMULATOR_ITEMS.find((item) => item.id === selectedSimId) ?? SIMULATOR_ITEMS[0];
  const valorAjustado = simItem.valorBase * (1 + reajustePct / 100);

  const scrollMiniSiteTo = useCallback(
    (index: number) => {
      setMediaMode('minisite');
      setActiveSectionIndex(index);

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

  useEffect(() => {
    if (!lightboxOpen || mediaMode !== 'minisite') return;
    requestAnimationFrame(() => {
      const container = lightboxScrollRef.current;
      const targetEl = lightboxSectionRefs.current[activeSectionIndex];
      if (container && targetEl) {
        container.scrollTo({ top: targetEl.offsetTop, behavior: 'auto' });
      }
    });
  }, [lightboxOpen, mediaMode, activeSectionIndex]);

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

  // Reproduz vídeo apenas quando ativo e visível; pausa e limpa buffer ao sair
  useEffect(() => {
    const video = videoRef.current;
    if (!video || mediaMode !== 'video') return;

    if (!reducedMotion) {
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

      return () => {
        observer.disconnect();
        video.pause();
        video.removeAttribute('src');
        video.load();
      };
    }

    return () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [reducedMotion, mediaMode]);

  useEffect(() => {
    if (!lightboxOpen || mediaMode !== 'video') return;
    const video = lightboxVideoRef.current;
    return () => {
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
    };
  }, [lightboxOpen, mediaMode]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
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
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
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
    <div id={project.id}>
      <article
        ref={cardRef}
        data-project-card
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="group relative overflow-hidden rounded-2xl border border-[#27272A]/90 bg-[#18181B]/45 p-5 shadow-[inset_0_1px_0_0_rgba(250,250,250,0.08),0_24px_60px_-24px_rgba(0,0,0,0.75)] backdrop-blur-xl transition-colors duration-300 hover:border-[#52525B]/80 sm:p-8 lg:p-10"
      >
        {/* Reflexo especular reativo ao ponteiro */}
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
        <div className="relative flex flex-wrap items-center justify-between gap-4 pb-5">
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
            <span className="inline-flex items-center gap-2 rounded-full border border-[#3F3F46] bg-[#09090B]/70 px-4 py-1.5 text-xs font-medium text-[#FAFAFA]">
              <span>Sistema Corporativo Privado</span>
            </span>
          </div>
        </div>

        {/* Linha divisória */}
        <div className="h-px w-full origin-left bg-gradient-to-r from-[#3F3F46] via-[#27272A] to-transparent" />

        {/* 2. Bloco Principal: Palco Interativo (6 Telas / Vídeo 60fps) + Explicações */}
        <div className="relative mt-7 grid gap-7 lg:grid-cols-[1.32fr_1fr] lg:items-stretch">
          <div className="flex flex-col overflow-hidden rounded-xl border border-[#27272A]/90 bg-[#09090B]/80 shadow-[inset_0_1px_0_0_rgba(250,250,250,0.06)]">
            {/* Barra do Preview + Switcher */}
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
                  Telas do Hub SaaS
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
                <span className="hidden rounded-md border border-[#27272A] bg-[#09090B]/70 px-2.5 py-1 text-[11px] text-[#A1A1AA] sm:inline-flex">
                  Dados fictícios sanitizados
                </span>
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

            {mediaMode === 'minisite' && (
              <div className="h-[2px] w-full bg-[#18181B]">
                <div
                  className="h-full origin-left bg-gradient-to-r from-[#52525B] via-[#A1A1AA] to-[#FAFAFA] transition-transform duration-150"
                  style={{ transform: `scaleX(${scrollProgress})` }}
                />
              </div>
            )}

            {mediaMode === 'video' && project.previewVideo ? (
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#09090B]">
                <video
                  ref={videoRef}
                  src={project.previewVideo}
                  poster={project.previewImage}
                  muted
                  loop
                  playsInline
                  controls={reducedMotion}
                  preload="none"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            ) : (
              <div
                ref={miniSiteScrollRef}
                onScroll={handleMiniSiteScroll}
                aria-label="Preview rolável das telas do Hub SaaS automatedECF"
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
                      width={sec.width}
                      height={sec.height}
                      loading="lazy"
                      decoding="async"
                      className="block h-auto w-full select-none"
                    />
                  </div>
                ))}
              </div>
            )}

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

          {/* Direita: Título, Descrição, Desafio & Solução */}
          <div className="flex flex-col justify-between gap-5">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#FAFAFA] sm:text-3xl">
                {project.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                {project.description}
              </p>
            </div>

            <div className="flex flex-col gap-3">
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

        {/* 3. Simulador Interativo do Motor de Regras & Pipeline Fiscal (Offline / Dados Fictícios) */}
        <div className="relative mt-7 rounded-xl border border-[#27272A]/90 bg-[#09090B]/60 p-5 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#27272A]/70">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#71717A]">
                Demonstração Interativa · Motor de Regras &amp; Pipeline Fiscal
              </span>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Teste o comportamento da blacklist fiscal, substituição automática e reajuste de margem (dados fictícios em sandbox local).
              </p>
            </div>
            <span className="rounded-full border border-[#3F3F46] bg-[#18181B] px-3 py-1 text-[11px] font-medium text-[#FAFAFA]">
              Firebird → Blacklist → Reajuste → SQLite WAL
            </span>
          </div>

          <div className="mt-4 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
            <div className="flex flex-col gap-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#71717A]">
                1. Selecione um item de entrada do pedido
              </p>
              <div className="flex flex-col gap-2">
                {SIMULATOR_ITEMS.map((item) => {
                  const active = item.id === simItem.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedSimId(item.id)}
                      className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                        active
                          ? 'border-[#FAFAFA]/60 bg-[#18181B] text-[#FAFAFA]'
                          : 'border-[#27272A] bg-[#09090B]/60 text-[#A1A1AA] hover:border-[#52525B] hover:text-[#FAFAFA]'
                      }`}
                    >
                      <div>
                        <span className="block text-xs font-medium">
                          {item.descricao}
                        </span>
                        <span className="text-[11px] text-[#71717A]">
                          SKU {item.codigo} · Base R$ {item.valorBase.toFixed(2)}
                        </span>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                          item.bloqueado
                            ? 'border-[#52525B] bg-[#27272A] text-[#FAFAFA]'
                            : 'border-[#27272A] bg-[#09090B] text-[#A1A1AA]'
                        }`}
                      >
                        {item.bloqueado ? 'Restrito' : 'Elegível'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-1">
                <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
                  <label htmlFor="ecf-reajuste-slider">
                    2. Faixa de reajuste configurado (1.5% – 6.0%)
                  </label>
                  <span className="font-mono text-[#FAFAFA]">
                    +{reajustePct.toFixed(1)}%
                  </span>
                </div>
                <input
                  id="ecf-reajuste-slider"
                  type="range"
                  min={1.5}
                  max={6.0}
                  step={0.5}
                  value={reajustePct}
                  onChange={(e) => setReajustePct(parseFloat(e.target.value))}
                  className="mt-2 w-full accent-[#FAFAFA]"
                />
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#27272A] bg-[#18181B]/60 p-4 font-mono text-xs">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#71717A]">
                  Saída do Pipeline de Auditoria
                </p>
                <div className="mt-3 space-y-2 text-[#D4D4D8]">
                  <p>
                    <span className="text-[#71717A]">[ERP]</span> SKU {simItem.codigo} · {simItem.descricao}
                  </p>
                  <p>
                    <span className="text-[#71717A]">[RULE]</span>{' '}
                    {simItem.bloqueado
                      ? `BLOQUEADO (${simItem.regra})`
                      : 'APROVADO · Sem restrições na blacklist'}
                  </p>
                  {simItem.substituto && (
                    <p>
                      <span className="text-[#71717A]">[SWAP]</span> SKU{' '}
                      {simItem.substituto.codigo} · {simItem.substituto.descricao}
                    </p>
                  )}
                  <p>
                    <span className="text-[#71717A]">[CALC]</span> R${' '}
                    {simItem.valorBase.toFixed(2)} → R$ {valorAjustado.toFixed(2)} (+
                    {reajustePct.toFixed(1)}%)
                  </p>
                  <p>
                    <span className="text-[#71717A]">[WAL]</span> Registro transacional pronto para fila RPA
                  </p>
                </div>
              </div>
              {simItem.substituto && (
                <p className="mt-4 border-t border-[#27272A] pt-3 font-sans text-[11px] text-[#A1A1AA]">
                  {simItem.substituto.motivo}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 4. Módulos da Arquitetura + Escopo */}
        <div className="relative mt-7 border-t border-[#27272A]/80 pt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#71717A]">
              Detalhes do Projeto · Arquitetura Completa ({project.pillars.length} Módulos)
            </span>
            <span className="text-[11px] text-[#71717A]">
              Clique em qualquer módulo para navegar direto nas telas acima
            </span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {project.pillars.map((pillar) => {
              const isSelected = activeSectionIndex === pillar.targetSectionIndex;
              return (
                <button
                  key={pillar.code}
                  type="button"
                  onClick={() => scrollMiniSiteTo(pillar.targetSectionIndex)}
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
                  <h2 className="mt-2 text-sm font-semibold text-[#FAFAFA]">
                    {pillar.title}
                  </h2>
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
                  className="rounded-md border border-[#27272A]/90 bg-[#09090B]/55 px-3 py-1.5 text-xs font-medium text-[#A1A1AA] backdrop-blur-md transition-colors duration-200 group-hover:border-[#3F3F46] group-hover:text-[#FAFAFA]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </article>

      {/* Lightbox Modal */}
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

                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  className="rounded-md border border-[#27272A] bg-[#09090B] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-[#FAFAFA]"
                >
                  Fechar
                </button>
              </div>
            </div>

            {mediaMode === 'video' && project.previewVideo ? (
              <div className="aspect-[16/10] w-full bg-[#09090B]">
                <video
                  ref={lightboxVideoRef}
                  src={project.previewVideo}
                  poster={project.previewImage}
                  autoPlay={!reducedMotion}
                  muted
                  loop
                  playsInline
                  controls
                  preload="none"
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
                        width={sec.width}
                        height={sec.height}
                        loading="lazy"
                        decoding="async"
                        className="block h-auto w-full select-none"
                      />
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
