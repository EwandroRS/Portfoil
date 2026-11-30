import { ProjectShowcaseCard } from '../ProjectShowcaseCard';
import type { ProjectViewProps } from '../types';
import { PROJETO_3_DATA } from './data';

export default function Projeto3View(_props: ProjectViewProps) {
  return <ProjectShowcaseCard project={PROJETO_3_DATA} />;
}
