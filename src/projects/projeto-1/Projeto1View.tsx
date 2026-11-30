import { ProjectShowcaseCard } from '../ProjectShowcaseCard';
import type { ProjectViewProps } from '../types';
import { PROJETO_1_DATA } from './data';

export default function Projeto1View(_props: ProjectViewProps) {
  return <ProjectShowcaseCard project={PROJETO_1_DATA} />;
}
