import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { ProjectId } from '../data/projectsManifest';
import type { ProjectViewProps } from './types';

/**
 * Registro de módulos de projeto carregados sob demanda via dynamic import().
 * Cada entrada gera um chunk JS isolado no build de produção, garantindo que
 * nenhum código, dado detalhado ou mídia de projeto seja baixado no load inicial.
 */
export const PROJECT_COMPONENTS: Record<
  ProjectId,
  LazyExoticComponent<ComponentType<ProjectViewProps>>
> = {
  'projeto-1': lazy(() => import('./projeto-1/Projeto1View')),
  'projeto-2': lazy(() => import('./projeto-2/Projeto2View')),
  'projeto-3': lazy(() => import('./projeto-3/Projeto3View')),
};
