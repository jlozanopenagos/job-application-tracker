import type {
  ApplicationStatus,
  Channel,
  ContractType,
  FilterState,
  JobApplication,
  JobApplicationDraft,
  Language,
  Modality,
  Priority,
} from '../types/application';

export const STATUS_OPTIONS: readonly ApplicationStatus[] = [
  'Por aplicar',
  'Aplicado',
  'Screening / RRHH',
  'Prueba técnica',
  'Entrevista técnica',
  'Entrevista final',
  'Oferta',
  'Rechazado',
  'Sin respuesta',
  'Descartada por mí',
];

export const ACTIVE_STATUSES: readonly ApplicationStatus[] = [
  'Por aplicar',
  'Aplicado',
  'Screening / RRHH',
  'Prueba técnica',
  'Entrevista técnica',
  'Entrevista final',
];

export const RESPONSE_STATUSES: readonly ApplicationStatus[] = [
  'Screening / RRHH',
  'Prueba técnica',
  'Entrevista técnica',
  'Entrevista final',
  'Oferta',
];

export const INTERVIEW_STATUSES: readonly ApplicationStatus[] = [
  'Prueba técnica',
  'Entrevista técnica',
  'Entrevista final',
  'Oferta',
];

export const CLOSED_STATUSES: readonly ApplicationStatus[] = [
  'Rechazado',
  'Sin respuesta',
  'Descartada por mí',
];

export const PRIORITY_OPTIONS: readonly Priority[] = ['Alta', 'Media', 'Baja'];

export const MATCH_OPTIONS: readonly string[] = ['5', '4', '3', '2', '1'];

export const CHANNEL_OPTIONS: readonly Channel[] = [
  'LinkedIn',
  'Referido',
  'Web empresa',
  'Get on Board',
  'Indeed',
  'Contacto directo',
  'Otro',
];

export const LANGUAGE_OPTIONS: readonly Language[] = [
  'Español',
  'Inglés',
  'Portugués',
  'Otro',
];

export const CONTRACT_TYPE_OPTIONS: readonly ContractType[] = [
  'Tiempo completo',
  'Contractor',
  'Freelance',
  'Pasantía',
];

export const MODALITY_OPTIONS: readonly Modality[] = [
  'Remoto',
  'Híbrido',
  'Presencial',
];

export const STATUS_STYLES: Record<
  string,
  { badge: string; dot: string; bar: string; border: string }
> = {
  'Por aplicar': {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
    bar: 'bg-slate-400',
    border: 'border-t-slate-400',
  },
  Aplicado: {
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
    bar: 'bg-blue-500',
    border: 'border-t-blue-500',
  },
  'Screening / RRHH': {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    bar: 'bg-amber-500',
    border: 'border-t-amber-500',
  },
  'Prueba técnica': {
    badge: 'bg-orange-50 text-orange-800 border-orange-200',
    dot: 'bg-orange-500',
    bar: 'bg-orange-500',
    border: 'border-t-orange-500',
  },
  'Entrevista técnica': {
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
    dot: 'bg-violet-500',
    bar: 'bg-violet-500',
    border: 'border-t-violet-500',
  },
  'Entrevista final': {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dot: 'bg-indigo-500',
    bar: 'bg-indigo-500',
    border: 'border-t-indigo-500',
  },
  Oferta: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-500',
    border: 'border-t-emerald-500',
  },
  Rechazado: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
    bar: 'bg-rose-500',
    border: 'border-t-rose-500',
  },
  'Sin respuesta': {
    badge: 'bg-zinc-100 text-zinc-700 border-zinc-300',
    dot: 'bg-zinc-500',
    bar: 'bg-zinc-500',
    border: 'border-t-zinc-500',
  },
  'Descartada por mí': {
    badge: 'bg-stone-100 text-stone-600 border-stone-300',
    dot: 'bg-stone-400',
    bar: 'bg-stone-400',
    border: 'border-t-stone-400',
  },
};

export const PRIORITY_STYLES: Record<string, string> = {
  Alta: 'bg-rose-50 text-rose-700 border-rose-200',
  Media: 'bg-amber-50 text-amber-700 border-amber-200',
  Baja: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const SHEET_COLUMN_HEADERS: readonly {
  key: keyof JobApplication;
  header: string;
}[] = [
  { key: 'id', header: 'ID' },
  { key: 'fechaAplicacion', header: 'Fecha Aplicación' },
  { key: 'empresa', header: 'Empresa' },
  { key: 'puesto', header: 'Puesto' },
  { key: 'estado', header: 'Estado' },
  { key: 'prioridad', header: 'Prioridad' },
  { key: 'matchAjuste', header: 'Match / Ajuste' },
  { key: 'canal', header: 'Canal' },
  { key: 'versionCv', header: 'Versión CV' },
  { key: 'idioma', header: 'Idioma' },
  { key: 'tipoContrato', header: 'Tipo de Contrato' },
  { key: 'modalidad', header: 'Modalidad' },
  { key: 'ubicacion', header: 'Ubicación' },
  { key: 'rangoSalarial', header: 'Rango Salarial' },
  { key: 'linkVacante', header: 'Link Vacante' },
  { key: 'contactoReferido', header: 'Contacto / Referido' },
  { key: 'ultimoContacto', header: 'Último Contacto' },
  { key: 'proximoSeguimiento', header: 'Próximo Seguimiento' },
  { key: 'vacante', header: 'Vacante' },
  { key: 'notasProceso', header: 'Notas del Proceso' },
  { key: 'comentariosMentor', header: 'Comentarios Mentor' },
  { key: 'ultimaActualizacion', header: 'Última Actualización' },
];

export const DEFAULT_FILTERS: FilterState = {
  search: '',
  estado: '',
  prioridad: '',
  canal: '',
  versionCv: '',
  idioma: '',
  modalidad: '',
  onlyMentorComments: false,
};

export function createEmptyDraft(todayIso: string): JobApplicationDraft {
  return {
    fechaAplicacion: todayIso,
    empresa: '',
    puesto: '',
    estado: 'Aplicado',
    prioridad: 'Media',
    matchAjuste: '4',
    canal: 'LinkedIn',
    versionCv: '',
    idioma: 'Español',
    tipoContrato: 'Tiempo completo',
    modalidad: 'Remoto',
    ubicacion: '',
    rangoSalarial: '',
    linkVacante: '',
    contactoReferido: '',
    ultimoContacto: todayIso,
    proximoSeguimiento: '',
    vacante: '',
    notasProceso: '',
  };
}

function offsetDaysIso(baseDate: Date, deltaDays: number): string {
  const copy = new Date(baseDate);
  copy.setDate(copy.getDate() + deltaDays);
  return copy.toISOString().slice(0, 10);
}

export function buildDemoApplications(now = new Date()): JobApplication[] {
  return [
    {
      id: 'DEMO-001',
      fechaAplicacion: offsetDaysIso(now, -9),
      empresa: 'Nubank LATAM',
      puesto: 'Frontend Engineer (React / TypeScript)',
      estado: 'Entrevista técnica',
      prioridad: 'Alta',
      matchAjuste: '5',
      canal: 'Referido',
      versionCv: 'CV_Frontend_EN_v3',
      idioma: 'Inglés',
      tipoContrato: 'Tiempo completo',
      modalidad: 'Remoto',
      ubicacion: 'LATAM Remoto',
      rangoSalarial: '$3,500 - $4,200 USD',
      linkVacante: 'https://example.com/vacante-nubank',
      contactoReferido: 'Camila Rojas (Senior SWE)',
      ultimoContacto: offsetDaysIso(now, -2),
      proximoSeguimiento: offsetDaysIso(now, 1),
      vacante:
        'Buscamos Frontend Engineer con sólida experiencia en React 18+, TypeScript, arquitectura modular, pruebas unitarias (Vitest/RTL) y optimización de rendimiento.\n\nResponsabilidades:\n- Diseñar flujos de producto críticos en equipo multidisciplinario.\n- Colaborar con Diseño y Backend para entregar APIs confiables.\n- Mantener estándares de accesibilidad y observabilidad.',
      notasProceso:
        'Pasé el screening con RRHH (30 min en inglés). La entrevista técnica será sobre arquitectura de estado y live coding en React.',
      comentariosMentor:
        'Muy buen match y excelente que entraste por referido. Prepara 2 historias usando método STAR sobre optimización de performance antes de la técnica.',
      ultimaActualizacion: `${offsetDaysIso(now, -2)} 15:20`,
    },
    {
      id: 'DEMO-002',
      fechaAplicacion: offsetDaysIso(now, -5),
      empresa: 'Mercado Libre',
      puesto: 'Software Developer Frontend Ssr',
      estado: 'Prueba técnica',
      prioridad: 'Alta',
      matchAjuste: '4',
      canal: 'Get on Board',
      versionCv: 'CV_Frontend_ES_v2',
      idioma: 'Español',
      tipoContrato: 'Tiempo completo',
      modalidad: 'Híbrido',
      ubicacion: 'Bogotá / Remoto parcial',
      rangoSalarial: '$2,800 - $3,400 USD',
      linkVacante: 'https://example.com/vacante-meli',
      contactoReferido: 'Talent Acquisition Tech',
      ultimoContacto: offsetDaysIso(now, -1),
      proximoSeguimiento: offsetDaysIso(now, 2),
      vacante:
        'Desarrollo de microfrontends con React, Node.js BFF, testing automatizado e integración continua en equipos de alta concurrencia.',
      notasProceso:
        'Enviaron challenge técnico para entregar en 5 días: buscador + detalle de producto con manejo de caché y tests.',
      comentariosMentor:
        'En el challenge prioriza código limpio, manejo de estados de error/carga y un README claro explicando decisiones técnicas.',
      ultimaActualizacion: `${offsetDaysIso(now, -1)} 10:45`,
    },
    {
      id: 'DEMO-003',
      fechaAplicacion: offsetDaysIso(now, -18),
      empresa: 'CloudScale Studio',
      puesto: 'Full Stack Developer (Node + React)',
      estado: 'Aplicado',
      prioridad: 'Media',
      matchAjuste: '4',
      canal: 'LinkedIn',
      versionCv: 'CV_Fullstack_EN_v1',
      idioma: 'Inglés',
      tipoContrato: 'Contractor',
      modalidad: 'Remoto',
      ubicacion: 'US Timezone',
      rangoSalarial: '$3,000 USD',
      linkVacante: 'https://example.com/vacante-cloudscale',
      contactoReferido: '',
      ultimoContacto: offsetDaysIso(now, -18),
      proximoSeguimiento: offsetDaysIso(now, -2),
      vacante:
        'Full Stack Engineer building B2B SaaS dashboards with React, TypeScript, Postgres and REST/GraphQL APIs.',
      notasProceso: 'Aplicación enviada por Easy Apply. Pendiente buscar al hiring manager.',
      comentariosMentor: '',
      ultimaActualizacion: `${offsetDaysIso(now, -18)} 09:10`,
    },
    {
      id: 'DEMO-004',
      fechaAplicacion: offsetDaysIso(now, -3),
      empresa: 'FinTech Andina',
      puesto: 'React Developer',
      estado: 'Screening / RRHH',
      prioridad: 'Media',
      matchAjuste: '5',
      canal: 'Web empresa',
      versionCv: 'CV_Frontend_ES_v2',
      idioma: 'Español',
      tipoContrato: 'Tiempo completo',
      modalidad: 'Remoto',
      ubicacion: 'LATAM',
      rangoSalarial: '$2,400 - $2,900 USD',
      linkVacante: 'https://example.com/vacante-fintech',
      contactoReferido: 'Laura Méndez (People)',
      ultimoContacto: offsetDaysIso(now, 0),
      proximoSeguimiento: offsetDaysIso(now, 4),
      vacante:
        'Equipo de pagos digitales buscando desarrollador React con experiencia en formularios complejos, validación y Tailwind CSS.',
      notasProceso: 'Llamada inicial agendada. Preguntar por tamaño del equipo frontend.',
      comentariosMentor: '',
      ultimaActualizacion: `${offsetDaysIso(now, 0)} 11:00`,
    },
    {
      id: 'DEMO-005',
      fechaAplicacion: offsetDaysIso(now, -22),
      empresa: 'RetailTech Global',
      puesto: 'UI Engineer',
      estado: 'Rechazado',
      prioridad: 'Baja',
      matchAjuste: '3',
      canal: 'LinkedIn',
      versionCv: 'CV_Fullstack_EN_v1',
      idioma: 'Inglés',
      tipoContrato: 'Tiempo completo',
      modalidad: 'Remoto',
      ubicacion: 'Europa / USOverlap',
      rangoSalarial: '$2,600 USD',
      linkVacante: 'https://example.com/vacante-retail',
      contactoReferido: '',
      ultimoContacto: offsetDaysIso(now, -10),
      proximoSeguimiento: '',
      vacante: 'Design systems & UI engineering role using Storybook, React and CSS architecture.',
      notasProceso: 'Rechazo tras screening: buscaban mayor experiencia previa manteniendo design systems multi-marca.',
      comentariosMentor:
        'Notamos que CV_Fullstack_EN_v1 tiene menor tasa de respuesta en roles puros de UI. Usa CV_Frontend_EN_v3 para estos perfiles.',
      ultimaActualizacion: `${offsetDaysIso(now, -10)} 18:05`,
    },
    {
      id: 'DEMO-006',
      fechaAplicacion: offsetDaysIso(now, 0),
      empresa: 'DataFlow Labs',
      puesto: 'Frontend Product Engineer',
      estado: 'Por aplicar',
      prioridad: 'Alta',
      matchAjuste: '5',
      canal: 'Contacto directo',
      versionCv: 'CV_Frontend_EN_v3',
      idioma: 'Inglés',
      tipoContrato: 'Contractor',
      modalidad: 'Remoto',
      ubicacion: 'Remoto Global',
      rangoSalarial: '$3,800 - $4,500 USD',
      linkVacante: 'https://example.com/vacante-dataflow',
      contactoReferido: 'CTO en LinkedIn',
      ultimoContacto: '',
      proximoSeguimiento: offsetDaysIso(now, 1),
      vacante:
        'Product-minded Frontend Engineer to build interactive analytics workflows, tables and charts in TypeScript and React.',
      notasProceso: 'Adaptar mensaje directo mencionando proyecto de dashboard en tiempo real.',
      comentariosMentor: '',
      ultimaActualizacion: `${offsetDaysIso(now, 0)} 14:30`,
    },
  ];
}
