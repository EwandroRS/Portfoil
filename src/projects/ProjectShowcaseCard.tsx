import { useEffect, useState } from 'react';
import type { LogoPartKey } from '../data/projectsManifest';
import type { ProjectItem } from './types';

const PART_POLYGON_POINTS: Record<LogoPartKey, string> = {
  left: '31,42 74,75 97,119 86,144',
  center: '100,60 113,84 100,108 87,84',
  right: '169,42 126,75 103,119 114,144',
};

function getSafeHttpsUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' ? parsed.toString() : '#';
  } catch {
    return '#';
  }
}

export interface ProjectShowcaseCardProps {
  project: ProjectItem;
}

/**
 * Card leve e estático de apresentação de projeto:
 * exibe exclusivamente os prints otimizados (WebP) com seletor de telas,
 * ampliação em Lightbox e explicações técnicas — sem vídeos 60fps, sem
 * animações por mouse (tilt/spotlight) e sem backdrop-blur pesado na GPU.
 */
export function ProjectShowcaseCard({ project }: ProjectShowcaseCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const prints = project.previewPrints;
  const activePrint = prints[activeIndex] ?? prints[0];
  const safeLiveUrl = project.liveUrl ? getSafeHttpsUrl(project.liveUrl) : null;

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setLightboxOpen(false);
      } else if (prints.length > 1 && event.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % prints.length);
      } else if (prints.length > 1 && event.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + prints.length) % prints.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [lightboxOpen, prints.length]);

  return (
    <div id={project.id}>
      <article
        data-project-card
        className="relative overflow-hidden rounded-2xl border border-[#27272A] bg-[#111113] p-5 sm:p-8 lg:p-10"
      >
        {/* Linha especular superior estática */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FAFAFA]/20 to-transparent"
        />

        {/* 1. Cabeçalho do card */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
          <div className="flex items-center gap-3.5">
            <svg
              viewBox="0 0 200 200"
              fill="none"
              aria-hidden="true"
              className="h-7 w-7 shrink-0 opacity-90"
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
            <span className="rounded-full border border-[#27272A] bg-[#09090B] px-3.5 py-1 text-xs font-medium text-[#A1A1AA]">
              {project.subtitle}
            </span>
            {safeLiveUrl ? (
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
            ) : project.statusBadge ? (
              <span className="inline-flex items-center rounded-full border border-[#3F3F46] bg-[#09090B] px-4 py-1.5 text-xs font-medium text-[#FAFAFA]">
                {project.statusBadge}
              </span>
            ) : null}
          </div>
        </div>

        <div className="h-px w-full bg-gradient-to-r from-[#3F3F46] via-[#27272A] to-transparent" />

        {/* 2. Bloco Principal: Prints Estáticos à Esquerda + Explicações à Direita */}
        <div className="mt-7 grid gap-7 lg:grid-cols-[1.32fr_1fr] lg:items-start">
          {/* Galeria leve de prints (renderiza 1 imagem ativa por vez) */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-[#27272A] bg-[#09090B]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] bg-[#18181B] px-3.5 py-2.5">
              <span className="text-[11px] font-medium text-[#FAFAFA]">
                {activePrint ? activePrint.label : 'Capturas de Tela'}
              </span>

              <div className="flex items-center gap-2">
                {prints.length > 1 && (
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex(
                          (prev) => (prev - 1 + prints.length) % prints.length
                        )
                      }
                      aria-label="Captura anterior"
                      className="rounded-md border border-[#27272A] bg-[#09090B] px-2 py-1 text-[11px] font-medium text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-[#FAFAFA]"
                    >
                      Anterior
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) => (prev + 1) % prints.length)
                      }
                      aria-label="Próxima captura"
                      className="rounded-md border border-[#27272A] bg-[#09090B] px-2 py-1 text-[11px] font-medium text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-[#FAFAFA]"
                    >
                      Próxima
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1 text-[11px] font-medium text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-[#FAFAFA]"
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

            {activePrint && (
              <div className="relative w-full bg-[#09090B]">
                <img
                  key={activePrint.src}
                  src={activePrint.src}
                  alt={`${project.title} — ${activePrint.label}`}
                  width={activePrint.width}
                  height={activePrint.height}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full select-none"
                />
              </div>
            )}

            {prints.length > 1 && (
              <div className="border-t border-[#27272A] bg-[#18181B] px-3 py-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {prints.map((print, index) => {
                    const isSelected = index === activeIndex;
                    return (
                      <button
                        key={print.src}
                        type="button"
                        onClick={() => setActiveIndex(index)}
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          isSelected
                            ? 'border-[#FAFAFA]/60 bg-[#27272A] text-[#FAFAFA]'
                            : 'border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:border-[#52525B] hover:text-[#FAFAFA]'
                        }`}
                      >
                        {print.label}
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
              <h1 className="text-2xl font-semibold tracking-tight text-[#FAFAFA] sm:text-3xl">
                {project.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                {project.description}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#71717A]">
                  O Desafio
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                  {project.challenge}
                </p>
              </div>

              <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-4">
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

        {/* 3. Módulos da Arquitetura + Escopo */}
        <div className="mt-7 border-t border-[#27272A] pt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#71717A]">
              Detalhes do Projeto · Arquitetura ({project.pillars.length} Módulos)
            </span>
            <span className="text-[11px] text-[#71717A]">
              Clique em qualquer módulo para visualizar o print correspondente
            </span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {project.pillars.map((pillar) => {
              const isSelected = activeIndex === pillar.targetSectionIndex;
              return (
                <button
                  key={pillar.code}
                  type="button"
                  onClick={() => setActiveIndex(pillar.targetSectionIndex)}
                  className={`rounded-xl border p-4.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAFAFA]/40 ${
                    isSelected
                      ? 'border-[#52525B] bg-[#18181B]'
                      : 'border-[#27272A] bg-[#09090B] hover:border-[#3F3F46]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium tracking-[0.2em] text-[#71717A]">
                      {pillar.code}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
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

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#27272A] pt-5">
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#71717A]">
              Escopo Entregue
            </span>
            <div className="flex flex-wrap gap-2">
              {project.deliverables.map((item) => (
                <span
                  key={item}
                  className="rounded-md border border-[#27272A] bg-[#09090B] px-3 py-1.5 text-xs font-medium text-[#A1A1AA]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </article>

      {/* Lightbox leve para ampliar o print ativo */}
      {lightboxOpen && activePrint && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Visualização ampliada — ${project.title}`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/95 p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#27272A] bg-[#18181B]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27272A] px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-[#FAFAFA]">
                  {project.title}
                </span>
                <span className="text-xs text-[#A1A1AA]">
                  — {activePrint.label}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {prints.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex(
                          (prev) => (prev - 1 + prints.length) % prints.length
                        )
                      }
                      className="rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-[#FAFAFA]"
                    >
                      Anterior
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) => (prev + 1) % prints.length)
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

            <div className="max-h-[78vh] w-full overflow-y-auto bg-[#09090B]">
              <img
                src={activePrint.src}
                alt={`${project.title} — ${activePrint.label}`}
                width={activePrint.width}
                height={activePrint.height}
                decoding="async"
                className="block h-auto w-full select-none"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
