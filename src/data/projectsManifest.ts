export type LogoPartKey = 'left' | 'center' | 'right';

export type ProjectId = 'projeto-1' | 'projeto-2' | 'projeto-3';

export interface LogoShardGeometry {
  key: LogoPartKey;
  color: string;
  points: ReadonlyArray<readonly [number, number]>;
  svgPoints: string;
}

/**
 * Geometria vetorial canônica (viewBox 200x200) dos shards da logo W.
 * Fonte única compartilhada pela intro 2D, Modo SVG interativo e extrusão 3D.
 */
export const LOGO_SHARD_GEOMETRY: readonly LogoShardGeometry[] = [
  {
    key: 'left',
    color: '#FAFAFA',
    points: [
      [31, 42],
      [74, 75],
      [97, 119],
      [86, 144],
    ],
    svgPoints: '31,42 74,75 97,119 86,144',
  },
  {
    key: 'center',
    color: '#52525B',
    points: [
      [100, 60],
      [113, 84],
      [100, 108],
      [87, 84],
    ],
    svgPoints: '100,60 113,84 100,108 87,84',
  },
  {
    key: 'right',
    color: '#9CA3AF',
    points: [
      [169, 42],
      [126, 75],
      [103, 119],
      [114, 144],
    ],
    svgPoints: '169,42 126,75 103,119 114,144',
  },
] as const;

export interface ProjectManifestItem {
  id: ProjectId;
  number: string;
  partKey: LogoPartKey;
  partLabel: string;
  title: string;
  accentHex: string;
}

/**
 * Manifesto leve carregado junto à logo (3D ou SVG).
 * Contém apenas os metadados mínimos para mapeamento shard → projeto,
 * rótulos de hover/foco e navegação acessível.
 * Os dados completos, componentes e mídias residem em módulos lazy em `src/projects/`.
 */
export const PROJECTS_MANIFEST: readonly ProjectManifestItem[] = [
  {
    id: 'projeto-2',
    number: '02',
    partKey: 'left',
    partLabel: 'Lâmina Esquerda',
    title: 'Sistema de Automação Fiscal — automatedECF',
    accentHex: '#FAFAFA',
  },
  {
    id: 'projeto-1',
    number: '01',
    partKey: 'center',
    partLabel: 'Losango Central',
    title: 'Site Oficial Paraíso do Encanador',
    accentHex: '#52525B',
  },
  {
    id: 'projeto-3',
    number: '03',
    partKey: 'right',
    partLabel: 'Lâmina Direita',
    title: 'T.U.P.J.A. — Plataforma Institucional & Gestão',
    accentHex: '#9CA3AF',
  },
] as const;

export const PROJECT_MANIFEST_BY_PART: Partial<
  Record<LogoPartKey, ProjectManifestItem>
> = Object.fromEntries(
  PROJECTS_MANIFEST.map((item) => [item.partKey, item])
) as Partial<Record<LogoPartKey, ProjectManifestItem>>;

export const PROJECT_MANIFEST_BY_ID: Record<ProjectId, ProjectManifestItem> =
  Object.fromEntries(
    PROJECTS_MANIFEST.map((item) => [item.id, item])
  ) as Record<ProjectId, ProjectManifestItem>;

export const MAPPED_PART_KEYS: readonly LogoPartKey[] = PROJECTS_MANIFEST.map(
  (item) => item.partKey
);

export function isValidProjectId(value: string): value is ProjectId {
  return Object.prototype.hasOwnProperty.call(PROJECT_MANIFEST_BY_ID, value);
}
