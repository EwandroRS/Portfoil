import { ProjectShowcaseCard } from '../ProjectShowcaseCard';
import type { ProjectViewProps } from '../types';
import { PROJETO_2_DATA } from './data';

export default function Projeto2View(_props: ProjectViewProps) {
  return <ProjectShowcaseCard project={PROJETO_2_DATA} />;
}
