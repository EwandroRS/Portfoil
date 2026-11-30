import type { ProjectItem } from '../types';

export const PROJETO_2_DATA: ProjectItem = {
  id: 'projeto-2',
  number: '02',
  partKey: 'left',
  partLabel: 'Lâmina Esquerda',
  title: 'Sistema de Automação Fiscal — automatedECF',
  subtitle: 'Hub SaaS RPA & Engenharia de Dados · Python / React',
  statusBadge: 'Sistema Corporativo Privado',
  description:
    'Plataforma corporativa de automação operacional e hub web multi-operador que integra o banco Firebird do ERP a uma interface SaaS (FastAPI + React 19 + ECharts), orquestrando filas de emissão em lote, consolidação de pedidos, auditoria transacional em SQLite WAL e relatórios gerenciais em PDF.',
  challenge:
    'Eliminar digitação manual repetitiva em alto volume no ERP desktop, garantindo isolamento entre múltiplos operadores em rede local, proteção contra falhas de execução, trilha de auditoria confiável e controle seguro de paradas de emergência.',
  solution:
    'Arquitetura desacoplada com API FastAPI + WebSockets, workers RPA dedicados com calibração de coordenadas e presets de velocidade, controle de acesso RBAC, 13 suítes de testes automatizados e painel analítico com gráficos ECharts e exportação PDF via ReportLab.',
  pillars: [
    {
      code: '01',
      title: 'Hub Executivo & Telemetria',
      detail:
        'Painel central com status do banco Firebird, indicadores diários de operação, presença multi-operador em rede local e gráficos de tendência.',
      targetSectionIndex: 0,
    },
    {
      code: '02',
      title: 'Processamento de Cupons em Lote',
      detail:
        'Leitura e normalização de múltiplos pedidos, fila ordenada com acompanhamento item a item, fila de reemissão para erros e terminal de logs.',
      targetSectionIndex: 1,
    },
    {
      code: '03',
      title: 'Consolidação de Notas Fiscais',
      detail:
        'Consulta direta no Firebird, unificação de pedidos na grade de conferência e digitação automatizada no ERP com delay configurável.',
      targetSectionIndex: 2,
    },
    {
      code: '04',
      title: 'Data Science & Indicadores',
      detail:
        'Análise de curva ABC, giro de estoque, ruptura e oportunidades de venda com visualizações ECharts e geração automatizada de relatórios PDF.',
      targetSectionIndex: 0,
    },
    {
      code: '05',
      title: 'Histórico & Auditoria SQLite WAL',
      detail:
        'Persistência local transacional em modo WAL com registro completo de execuções, busca unificada e exportação de comprovantes em PDF.',
      targetSectionIndex: 1,
    },
    {
      code: '06',
      title: 'Calibração RPA & Segurança RBAC',
      detail:
        'Mapeamento de coordenadas por atalho global, perfis Seguro/Padrão/Rápido, parada imediata por ESC, controle RBAC e 13 suítes de testes.',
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
  previewPrints: [
    { src: '/media/automatedecf/sec-01-hub.webp', label: '01 · Hub Executivo', width: 1280, height: 800 },
    { src: '/media/automatedecf/sec-02-cupons.webp', label: '02 · Cupons em Lote', width: 1280, height: 800 },
    { src: '/media/automatedecf/sec-03-nf.webp', label: '03 · Notas Fiscais', width: 1280, height: 800 },
  ],
};
