import type { ProjectItem } from '../types';

export const PROJETO_3_DATA: ProjectItem = {
  id: 'projeto-3',
  number: '03',
  partKey: 'right',
  partLabel: 'Lâmina Direita',
  title: 'T.U.P.J.A. — Plataforma Institucional & Gestão',
  subtitle: 'Terreiro Pai Joaquim de Angola · São Sebastião do Paraíso (MG)',
  liveUrl: 'https://github.com/EwandroRS/SiteTupja',
  description:
    'Sistema web completo desenvolvido em Python e Flask para a presença digital e gestão operacional do Terreiro de Umbanda Pai Joaquim de Angola (T.U.P.J.A.), reunindo agendamento de visitas com controle de lotação, notificações transacionais por e-mail, acervo doutrinário (Codex), agenda de giras, galeria e painel administrativo protegido.',
  challenge:
    'Organizar o atendimento aos consulentes com limite de vagas por gira, publicar ensinamentos e registros fotográficos com autonomia para a equipe da casa e blindar a aplicação contra ataques comuns em produção (CSRF, força bruta, uploads maliciosos e vazamento de stack traces).',
  solution:
    'Aplicação modular baseada no padrão Application Factory do Flask + SQLAlchemy ORM, equipada com proteção CSRF em todos os formulários, CSP e HSTS via Flask-Talisman, Rate Limiting em rotas críticas, envio automatizado de status de agendamento via API Resend e painel administrativo com autenticação segura.',
  pillars: [
    {
      code: '01',
      title: 'Página Inicial & Destaques',
      detail:
        'Apresentação institucional da casa, informações sobre as giras e carrossel dinâmico dos próximos eventos ativos.',
      targetSectionIndex: 0,
    },
    {
      code: '02',
      title: 'Agendamento com Controle de Vagas',
      detail:
        'Reserva online de presença em giras específicas com verificação automática de lotação máxima e envio de e-mail transacional via Resend.',
      targetSectionIndex: 1,
    },
    {
      code: '03',
      title: 'História & Sobre a Casa',
      detail:
        'Seção dedicada à linhagem, missão espiritual, orientações aos visitantes e identidade do Terreiro Pai Joaquim de Angola.',
      targetSectionIndex: 2,
    },
    {
      code: '04',
      title: 'Agenda de Eventos & Giras',
      detail:
        'Listagem dinâmica de giras, festas de Orixás, cursos e avisos atualizados diretamente pelo painel administrativo.',
      targetSectionIndex: 3,
    },
    {
      code: '05',
      title: 'Codex Umbandista',
      detail:
        'Acervo digital filtrável por categoria (Orixás, Guias, Banhos, Oferendas e Doutrina) com suporte a upload seguro de mídia.',
      targetSectionIndex: 4,
    },
    {
      code: '06',
      title: 'Galeria & Segurança em Produção',
      detail:
        'Registro visual das cerimônias aliado a Flask-Talisman (CSP/HSTS), CSRFProtect, Rate Limiting e cookies HttpOnly/SameSite.',
      targetSectionIndex: 5,
    },
  ],
  deliverables: [
    'Python & Flask (App Factory)',
    'SQLAlchemy & Migrations',
    'Agendamento & E-mail Resend',
    'Codex & Painel Admin',
    'CSP, HSTS, CSRF & Rate Limit',
  ],
  accentHex: '#9CA3AF',
  previewImage: '/media/tupja/sec-01-inicio.png',
  previewVideo: '/media/tupja-preview.webm',
  previewPrints: [
    {
      src: '/media/tupja/sec-01-inicio.png',
      label: '01 · Início',
      hash: '#inicio',
      width: 1280,
      height: 800,
    },
    {
      src: '/media/tupja/sec-02-agendamento.png',
      label: '02 · Agendamento',
      hash: '#agendamento',
      width: 1280,
      height: 800,
    },
    {
      src: '/media/tupja/sec-03-sobre.png',
      label: '03 · Sobre',
      hash: '#sobre',
      width: 1280,
      height: 800,
    },
    {
      src: '/media/tupja/sec-04-eventos.png',
      label: '04 · Eventos',
      hash: '#eventos',
      width: 1280,
      height: 800,
    },
    {
      src: '/media/tupja/sec-05-codex.png',
      label: '05 · Codex',
      hash: '#codex',
      width: 1280,
      height: 800,
    },
    {
      src: '/media/tupja/sec-06-galeria.png',
      label: '06 · Galeria',
      hash: '#galeria',
      width: 1280,
      height: 800,
    },
  ],
};
