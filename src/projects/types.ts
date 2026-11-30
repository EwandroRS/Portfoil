import type { LogoPartKey, ProjectId } from '../data/projectsManifest';

export interface ProjectPillar {
  code: string;
  title: string;
  detail: string;
  targetSectionIndex: number;
}

export interface ProjectPrint {
  src: string;
  label: string;
  width: number;
  height: number;
}

export interface ProjectItem {
  id: ProjectId;
  number: string;
  partKey: LogoPartKey;
  partLabel: string;
  title: string;
  subtitle: string;
  liveUrl?: string;
  statusBadge?: string;
  description: string;
  challenge: string;
  solution: string;
  pillars: ProjectPillar[];
  deliverables: string[];
  accentHex: string;
  previewPrints: ProjectPrint[];
}

export interface ProjectViewProps {
  reducedMotion: boolean;
}
