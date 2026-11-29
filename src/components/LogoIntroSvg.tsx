import { forwardRef, type SVGProps } from 'react';

export interface LogoIntroSvgProps extends SVGProps<SVGSVGElement> {
  className?: string;
}

/**
 * SVG modular da fase de entrada 2D (viewBox 200x200).
 * As coordenadas correspondem 1:1 com a geometria extrudada em Logo3DStage.
 */
export const LogoIntroSvg = forwardRef<SVGSVGElement, LogoIntroSvgProps>(
  ({ className = 'w-full h-full', ...props }, ref) => {
    return (
      <svg
        ref={ref}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Logo Ewandro"
        className={className}
        {...props}
      >
        {/* Lâmina Esquerda */}
        <polygon
          data-logo-part="left"
          points="31,42 74,75 97,119 86,144"
          fill="#FAFAFA"
        />
        {/* Losango Central */}
        <polygon
          data-logo-part="center"
          points="100,60 113,84 100,108 87,84"
          fill="#52525B"
        />
        {/* Lâmina Direita */}
        <polygon
          data-logo-part="right"
          points="169,42 126,75 103,119 114,144"
          fill="#9CA3AF"
        />
      </svg>
    );
  }
);

LogoIntroSvg.displayName = 'LogoIntroSvg';
