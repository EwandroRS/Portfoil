import type { ProjectItem } from '../types';

export interface SimulatedItemCase {
  id: string;
  codigo: string;
  descricao: string;
  valorBase: number;
  bloqueado: boolean;
  regra?: string;
  substituto?: {
    codigo: string;
    descricao: string;
    motivo: string;
  };
}

export const SIMULATOR_ITEMS: readonly SimulatedItemCase[] = [
  {
    id: 'galv',
    codigo: '10842',
    descricao: 'JOELHO 90 GALVANIZADO 3/4"',
    valorBase: 148.5,
    bloqueado: true,
    regra: 'BLK-01 · Restrição Fiscal (GALVANIZADO)',
    substituto: {
      codigo: '20815',
      descricao: 'REGISTRO GAVETA BRONZE 25MM (ELEGÍVEL)',
      motivo: 'Substituição automática por item fiscalmente elegível com equilíbrio de valor',
    },
  },
  {
    id: 'agrojet',
    codigo: '15904',
    descricao: 'BICO ASPERSOR AGROJET 1/2"',
    valorBase: 92.0,
    bloqueado: true,
    regra: 'BLK-02 · Marca Restrita (AGROJET)',
    substituto: {
      codigo: '30412',
      descricao: 'CONEXÃO PVC SOLDÁVEL 50MM (ELEGÍVEL)',
      motivo: 'Linha bloqueada na blacklist fiscal substituída antes do envio ao ERP',
    },
  },
  {
    id: 'pvc',
    codigo: '10421',
    descricao: 'TUBO PVC SOLDÁVEL 50MM 6M',
    valorBase: 82.0,
    bloqueado: false,
  },
];

export const PROJETO_2_DATA: ProjectItem = {
  id: 'projeto-2',
  number: '02',
  partKey: 'left',
  partLabel: 'Lâmina Esquerda',
  title: 'Sistema de Automação Fiscal — automatedECF',
  subtitle: 'Hub SaaS RPA, Motor Fiscal & Data Science · Python / React',
  liveUrl: 'https://github.com/EwandroRS/automatedECF',
  description:
    'Plataforma corporativa de automação fiscal e hub web em tempo real que integra o ERP Firebird a uma interface SaaS multi-operador (FastAPI + React 19 + WebSockets), orquestrando emissão de cupons em lote, consolidação de notas fiscais, auditoria transacional em SQLite WAL e análise executiva de estoque.',
  challenge:
    'Eliminar digitação manual repetitiva e erros fiscais em alto volume no ERP desktop, garantindo isolamento multi-operador, conformidade rigorosa com listas de bloqueio (itens galvanizados, marcas restritas), proteção contra SQL injection e controle de execução em tempo real com parada de emergência.',
  solution:
    'Arquitetura desacoplada com API FastAPI + WebSockets, workers RPA dedicados com calibração de coordenadas e presets de velocidade, motor determinístico de regras fiscais e substituição automática, controle de acesso RBAC, 13 suítes de testes automatizados e módulo de Data Science com gráficos ECharts e exportação PDF.',
  pillars: [
    {
      code: '01',
      title: 'Hub Executivo & Telemetria',
      detail:
        'Painel central com status do Firebird, KPIs diários de cupons e NFs, presença multi-operador em LAN e gráficos de tendência em tempo real.',
      targetSectionIndex: 0,
    },
    {
      code: '02',
      title: 'Cupons em Lote & Parser',
      detail:
        'Leitura e normalização de múltiplos pedidos, fila ordenada com edição inline, fila de reemissão para erros e logs ao vivo via WebSocket.',
      targetSectionIndex: 1,
    },
    {
      code: '03',
      title: 'Notas Fiscais & Motor de Regras',
      detail:
        'Consolidação de pedidos e abatimento de devoluções no Firebird com blacklist fiscal, substituição automática e notas curingas de despesa.',
      targetSectionIndex: 2,
    },
    {
      code: '04',
      title: 'Data Science & Quadrantes',
      detail:
        'Análise de curva ABC, estoque parado, ruptura iminente, giro físico sem saldo digital e oportunidades de compra casada com ECharts e PDF.',
      targetSectionIndex: 0,
    },
    {
      code: '05',
      title: 'Histórico & Auditoria SQLite WAL',
      detail:
        'Persistência transacional em modo WAL com trilha completa de auditoria, exportação de comprovantes PDF via ReportLab e gestão de registros.',
      targetSectionIndex: 1,
    },
    {
      code: '06',
      title: 'Calibração RPA & Segurança RBAC',
      detail:
        'Captura de coordenadas por atalho global, perfis Seguro/Padrão/Rápido, kill switch por ESC, elevação UAC controlada e 13 suítes de testes.',
      targetSectionIndex: 2,
    },
  ],
  deliverables: [
    'Python 3.12 & FastAPI',
    'React 19 & ECharts',
    'Firebird SQL & SQLite WAL',
    'RPA Multi-Thread & WebSockets',
    'RBAC & 13 Suítes de Testes',
  ],
  accentHex: '#FAFAFA',
  previewImage: '/media/automatedecf/sec-01-hub.png',
  previewVideo: '/media/automatedecf-preview.webm',
  previewPrints: [
    {
      src: '/media/automatedecf/sec-01-hub.png',
      label: '01 · Hub Executivo',
      hash: '#hub',
      width: 1280,
      height: 800,
    },
    {
      src: '/media/automatedecf/sec-02-cupons.png',
      label: '02 · Cupons em Lote',
      hash: '#cupons',
      width: 1280,
      height: 800,
    },
    {
      src: '/media/automatedecf/sec-03-nf.png',
      label: '03 · Notas Fiscais',
      hash: '#nf',
      width: 1280,
      height: 800,
    },
  ],
};
