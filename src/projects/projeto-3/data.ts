import type { ProjectItem } from '../types';

export const PROJETO_3_DATA: ProjectItem = {
  id: 'projeto-3',
  number: '03',
  partKey: 'right',
  partLabel: 'Lâmina Direita',
  title: 'T.U.P.J.A. — Plataforma Institucional & Gestão',
  subtitle: 'Full-Stack TypeScript · React 19, Three.js 3D & Express',
  statusBadge: 'Full-Stack TypeScript & 3D',
  description:
    'Aplicação web full-stack em TypeScript desenvolvida para o Terreiro de Umbanda Pai Joaquim de Angola (T.U.P.J.A.), combinando scrollytelling editorial com palco WebGL 3D persistente sincronizado via GSAP ScrollTrigger, agendamento online de giras com controle de vagas, Codex Umbandista, galeria e painel administrativo em Express + SQLite.',
  challenge:
    'Elevar a presença digital da casa para uma narrativa editorial imersiva em 3D sem comprometer a fluidez no mobile, mantendo gestão autônoma de giras, controle de lotação, envio de e-mails transacionais, acervo doutrinário e integração oficial via WhatsApp.',
  solution:
    'Migração completa para arquitetura full-stack TypeScript (React 19, Tailwind CSS v4, Three.js, GSAP ScrollTrigger/ScrollTo e Motion) com DPR adaptativo no palco 3D, safe-areas e snap horizontal no mobile, API Express com Rate Limit e Resend, além de fallback offline e painel administrativo protegido.',
  pillars: [
    {
      code: '01',
      title: 'Abertura Editorial & Palco 3D',
      detail:
        'Hero com palco WebGL 3D persistente apresentando a logo oficial da casa, DPR adaptativo por dispositivo e destaque imediato para a próxima gira.',
      targetSectionIndex: 0,
    },
    {
      code: '02',
      title: 'Jornada Narrativa Horizontal',
      detail:
        'Scrollytelling editorial sem cards que conduz a história e a linhagem do terreiro com transições suaves e suporte a snap horizontal no mobile.',
      targetSectionIndex: 1,
    },
    {
      code: '03',
      title: 'Fundamentos & Cenas Sincronizadas',
      detail:
        'Capítulos doutrinários sincronizados diretamente à câmera e iluminação do palco 3D via GSAP ScrollTrigger sem re-renderizações React no scroll.',
      targetSectionIndex: 2,
    },
    {
      code: '04',
      title: 'Calendário & Agendamento Online',
      detail:
        'Agenda dinâmica de giras e festas com reserva de presença, controle de limite de vagas, confirmação por e-mail via Resend e WhatsApp oficial.',
      targetSectionIndex: 3,
    },
    {
      code: '05',
      title: 'Codex Umbandista',
      detail:
        'Acervo digital organizado por categorias de estudo (Orixás, Guias, Banhos, Oferendas e Doutrina) com upload gerenciado pelo painel admin.',
      targetSectionIndex: 4,
    },
    {
      code: '06',
      title: 'Galeria & API Express Segura',
      detail:
        'Registro fotográfico das cerimônias apoiado por backend Express + SQLite com autenticação por cookie, Rate Limit, Multer e painel administrativo.',
      targetSectionIndex: 5,
    },
  ],
  deliverables: [
    'React 19 & TypeScript Full-Stack',
    'Palco WebGL 3D & GSAP ScrollTrigger',
    'Scrollytelling Editorial & Mobile UX',
    'Express, SQLite & Resend API',
    'Codex, Galeria & Painel Admin',
  ],
  accentHex: '#9CA3AF',
  previewPrints: [
    { src: '/media/tupja/sec-01-inicio.webp', label: '01 · Início 3D', width: 1280, height: 800 },
    { src: '/media/tupja/sec-02-jornada.webp', label: '02 · Jornada', width: 1280, height: 800 },
    { src: '/media/tupja/sec-03-fundamentos.webp', label: '03 · Fundamentos', width: 1280, height: 800 },
    { src: '/media/tupja/sec-04-calendario.webp', label: '04 · Calendário', width: 1280, height: 800 },
    { src: '/media/tupja/sec-05-codex.webp', label: '05 · Codex', width: 1280, height: 800 },
    { src: '/media/tupja/sec-06-galeria.webp', label: '06 · Galeria', width: 1280, height: 800 },
  ],
};
