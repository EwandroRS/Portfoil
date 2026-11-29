export type LogoPartKey = 'left' | 'center' | 'right';

export interface ProjectPillar {
  code: string;
  title: string;
  detail: string;
  targetSectionIndex: number;
}

export interface ProjectPrint {
  src: string;
  label: string;
  hash: string;
}

export interface ProjectItem {
  id: 'projeto-1';
  number: '01';
  partKey: LogoPartKey;
  partLabel: string;
  title: string;
  subtitle: string;
  liveUrl: string;
  description: string;
  challenge: string;
  solution: string;
  pillars: ProjectPillar[];
  deliverables: string[];
  accentHex: string;
  previewImage?: string;
  previewVideo?: string;
  previewPrints?: ProjectPrint[];
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'projeto-1',
    number: '01',
    partKey: 'center',
    partLabel: 'Losango Central',
    title: 'Site Oficial Paraíso do Encanador',
    subtitle: 'Soluções em Hidráulica · São Sebastião do Paraíso (MG)',
    liveUrl: 'https://paraisodoencanador.vercel.app',
    description:
      'Plataforma digital desenvolvida sob medida para apresentar a autoridade da loja desde 2015, estruturar o catálogo por departamentos hidráulicos e conectar clientes diretamente ao atendimento técnico via WhatsApp.',
    challenge:
      'Traduzir a credibilidade de uma loja referência em tubos, conexões, metais sanitários e acabamentos para uma experiência web moderna, rápida e fácil de navegar em qualquer dispositivo.',
    solution:
      'Construção de uma vitrine com abertura guiada, elementos 3D interativos, organização clara por marcas e departamentos, e pontos estratégicos de contato direto com a equipe comercial.',
    pillars: [
      {
        code: '01',
        title: 'Hero & Logo 3D',
        detail:
          'Primeira dobra com identidade em 3D, barra de navegação fixa e chamadas diretas para produtos e endereço.',
        targetSectionIndex: 0,
      },
      {
        code: '02',
        title: 'Apresentação Hidráulica',
        detail:
          'Bloco introdutório destacando materiais hidráulicos e metais de acabamento com posicionamento técnico.',
        targetSectionIndex: 1,
      },
      {
        code: '03',
        title: 'Promoções em Estoque',
        detail:
          'Vitrine dinâmica de ofertas sazonais com foco em itens disponíveis para retirada imediata na loja.',
        targetSectionIndex: 2,
      },
      {
        code: '04',
        title: 'Fases da Obra',
        detail:
          'Seletor interativo que guia o cliente conforme a etapa da construção — da fundação ao acabamento.',
        targetSectionIndex: 3,
      },
      {
        code: '05',
        title: 'Quem Somos',
        detail:
          'História e autoridade da loja unindo hidráulica pesada e acabamento fino no mesmo endereço.',
        targetSectionIndex: 4,
      },
      {
        code: '06',
        title: '21 Marcas Parceiras',
        detail:
          'Grade filtrável por categoria com fabricantes líderes (Amanco, Deca, Docol, Fortlev, Lorenzetti e mais).',
        targetSectionIndex: 5,
      },
      {
        code: '07',
        title: 'Produtos por Marca',
        detail:
          'Catálogo visual organizado por fabricante para consulta rápida e solicitação de orçamento.',
        targetSectionIndex: 6,
      },
      {
        code: '08',
        title: 'Departamentos Completos',
        detail:
          'Divisão clara entre condução de água, esgoto, aquecimento, louças, metais e reparos.',
        targetSectionIndex: 7,
      },
      {
        code: '09',
        title: 'Contato & WhatsApp',
        detail:
          'Formulário de lista de orçamento integrado ao WhatsApp, mapa e horários de atendimento.',
        targetSectionIndex: 8,
      },
    ],
    deliverables: [
      'Arquitetura Web',
      'Experiência 3D & Motion',
      'Catálogo por Departamentos',
      'Conversão WhatsApp',
      'Performance & SEO',
    ],
    accentHex: '#52525B',
    previewImage: '/media/sections/sec-01-hero.png',
    previewVideo: '/media/paraiso-preview.webm',
    previewPrints: [
      {
        src: '/media/sections/sec-01-hero.png',
        label: '01 · Hero 3D',
        hash: '#hero-3d-stage',
      },
      {
        src: '/media/sections/sec-02-inicio.png',
        label: '02 · Início',
        hash: '#inicio',
      },
      {
        src: '/media/sections/sec-03-promocoes.png',
        label: '03 · Promoções',
        hash: '#promocoes-black-friday',
      },
      {
        src: '/media/sections/sec-04-fases.png',
        label: '04 · Fases da Obra',
        hash: '#panel-construcao',
      },
      {
        src: '/media/sections/sec-05-quem-somos.png',
        label: '05 · Quem Somos',
        hash: '#quem-somos',
      },
      {
        src: '/media/sections/sec-06-marcas.png',
        label: '06 · Marcas',
        hash: '#marcas',
      },
      {
        src: '/media/sections/sec-07-produtos.png',
        label: '07 · Produtos',
        hash: '#produtos',
      },
      {
        src: '/media/sections/sec-08-departamentos.png',
        label: '08 · Departamentos',
        hash: '#departamentos',
      },
      {
        src: '/media/sections/sec-09-contato.png',
        label: '09 · Contato',
        hash: '#contato',
      },
    ],
  },
];

export const PROJECT_BY_PART: Partial<Record<LogoPartKey, ProjectItem>> = {
  center: PROJECTS[0],
};
