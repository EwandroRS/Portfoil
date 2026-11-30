import { forwardRef, type SVGProps } from 'react';
import { LOGO_SHARD_GEOMETRY } from '../data/projectsManifest';

export interface LogoIntroSvgProps extends SVGProps<SVGSVGElement> {
  className?: string;
}

/**
 * SVG modular da fase de entrada 2D (viewBox 200x200).
 * Compartilha a mesma geometria canônica do Modo SVG interativo e da extrusão em Logo3DStage.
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
        {LOGO_SHARD_GEOMETRY.map((shard) => (
          <polygon
            key={shard.key}
            data-logo-part={shard.key}
            points={shard.svgPoints}
            fill={shard.color}
          />
        ))}
      </svg>
    );
  }
);

LogoIntroSvg.displayName = 'LogoIntroSvg';
