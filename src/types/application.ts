export type ApplicationStatus =
  | 'Por aplicar'
  | 'Aplicado'
  | 'Screening / RRHH'
  | 'Prueba técnica'
  | 'Entrevista técnica'
  | 'Entrevista final'
  | 'Oferta'
  | 'Rechazado'
  | 'Sin respuesta'
  | 'Descartada por mí';

export type Priority = 'Alta' | 'Media' | 'Baja';

export type Channel =
  | 'LinkedIn'
  | 'Referido'
  | 'Web empresa'
  | 'Get on Board'
  | 'Indeed'
  | 'Contacto directo'
  | 'Otro';

export type Language = 'Español' | 'Inglés' | 'Portugués' | 'Otro';

export type ContractType =
  | 'Tiempo completo'
  | 'Contractor'
  | 'Freelance'
  | 'Pasantía';

export type Modality = 'Remoto' | 'Híbrido' | 'Presencial';

/**
 * Representación exacta de las 22 columnas del Google Sheet:
 * A: ID
 * B: Fecha Aplicación
 * C: Empresa
 * D: Puesto
 * E: Estado
 * F: Prioridad
 * G: Match / Ajuste
 * H: Canal
 * I: Versión CV
 * J: Idioma
 * K: Tipo de Contrato
 * L: Modalidad
 * M: Ubicación
 * N: Rango Salarial
 * O: Link Vacante
 * P: Contacto / Referido
 * Q: Último Contacto
 * R: Próximo Seguimiento
 * S: Vacante
 * T: Notas del Proceso
 * U: Comentarios Mentor
 * V: Última Actualización
 */
export interface JobApplication {
  id: string;
  fechaAplicacion: string;
  empresa: string;
  puesto: string;
  estado: ApplicationStatus | string;
  prioridad: Priority | string;
  matchAjuste: string;
  canal: Channel | string;
  versionCv: string;
  idioma: Language | string;
  tipoContrato: ContractType | string;
  modalidad: Modality | string;
  ubicacion: string;
  rangoSalarial: string;
  linkVacante: string;
  contactoReferido: string;
  ultimoContacto: string;
  proximoSeguimiento: string;
  vacante: string;
  notasProceso: string;
  comentariosMentor: string;
  ultimaActualizacion: string;
}

export type JobApplicationDraft = Omit<JobApplication, 'id' | 'ultimaActualizacion' | 'comentariosMentor'> & {
  id?: string;
};

export interface SheetConfig {
  gasUrl: string;
  sheetInput: string;
  spreadsheetId: string;
  sheetName: string;
  apiToken: string;
}

export interface PingResult {
  ok: boolean;
  spreadsheetName?: string;
  sheetName?: string;
  availableSheets?: string[];
  rowCount?: number;
  matchedColumns?: string[];
  missingColumns?: string[];
  tokenProtected?: boolean;
  error?: string;
  code?: string;
}

export type SyncStatus = 'unconfigured' | 'idle' | 'syncing' | 'error';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

export interface FilterState {
  search: string;
  estado: string;
  prioridad: string;
  canal: string;
  versionCv: string;
  idioma: string;
  modalidad: string;
  onlyMentorComments: boolean;
}
