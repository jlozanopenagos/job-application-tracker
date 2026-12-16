import { useState } from 'react';
import {
  CalendarClock,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  MapPin,
  MessageSquareHeart,
  Pencil,
  Trash2,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import {
  PRIORITY_STYLES,
  STATUS_OPTIONS,
  STATUS_STYLES,
} from '../config/constants';
import type { JobApplication, JobApplicationDraft } from '../types/application';
import { addDaysIso, formatShortDateEs, getTodayIso } from '../utils/dates';
import { isSafeExternalUrl } from '../utils/sheetUrl';

interface ApplicationDetailProps {
  application: JobApplication | null;
  isBusy: boolean;
  onClose: () => void;
  onEdit: (app: JobApplication) => void;
  onDelete: (app: JobApplication) => void;
  onQuickPatch: (id: string, patch: Partial<JobApplicationDraft>) => void;
}

export function ApplicationDetail({
  application,
  isBusy,
  onClose,
  onEdit,
  onDelete,
  onQuickPatch,
}: ApplicationDetailProps) {
  const [copiedVacancy, setCopiedVacancy] = useState(false);

  if (!application) return null;

  const statusStyle = STATUS_STYLES[application.estado] || STATUS_STYLES['Por aplicar'];
  const priorityStyle = PRIORITY_STYLES[application.prioridad] || PRIORITY_STYLES.Media;
  const hasMentorComment = Boolean(application.comentariosMentor.trim());

  const handleCopyVacancy = async () => {
    if (!application.vacante) return;
    await navigator.clipboard.writeText(application.vacante);
    setCopiedVacancy(true);
    window.setTimeout(() => setCopiedVacancy(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        {/* Cabecera */}
        <div className="border-b border-slate-200 px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-medium text-slate-400">
                  {application.id}
                </span>
                {application.prioridad && (
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${priorityStyle}`}
                  >
                    Prioridad {application.prioridad}
                  </span>
                )}
                {application.matchAjuste && (
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                    Match {application.matchAjuste}/5
                  </span>
                )}
              </div>
              <h2 className="mt-1.5 text-xl font-bold text-slate-900">
                {application.puesto || 'Sin puesto'}
              </h2>
              <p className="text-sm font-medium text-indigo-700">
                {application.empresa || 'Sin empresa'}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Cerrar detalle"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Barra de acciones rápidas */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <select
              value={application.estado}
              disabled={isBusy}
              onChange={(e) => onQuickPatch(application.id, { estado: e.target.value })}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold focus:outline-none ${statusStyle.badge}`}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-white text-slate-900">
                  {opt}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={isBusy}
              onClick={() =>
                onQuickPatch(application.id, { ultimoContacto: getTodayIso() })
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              Contactado hoy
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() =>
                onQuickPatch(application.id, {
                  proximoSeguimiento: addDaysIso(getTodayIso(), 7),
                })
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              Seguimiento +7d
            </button>

            <div className="ml-auto flex items-center gap-1.5">
              {isSafeExternalUrl(application.linkVacante) && (
                <a
                  href={application.linkVacante.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Vacante
                </a>
              )}
              <button
                type="button"
                onClick={() => onEdit(application)}
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </button>
              <button
                type="button"
                onClick={() => onDelete(application)}
                className="rounded-xl border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                title="Eliminar postulación"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Contenido */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6 custom-scrollbar">
          {/* Bloque destacado de Comentarios Mentor */}
          <section
            className={`rounded-2xl border p-4 ${
              hasMentorComment
                ? 'border-amber-300 bg-amber-50/70'
                : 'border-dashed border-slate-200 bg-slate-50/60'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquareHeart
                  className={`h-4 w-4 ${
                    hasMentorComment ? 'text-amber-600' : 'text-slate-400'
                  }`}
                />
                <h3 className="text-xs font-semibold tracking-wide text-slate-800 uppercase">
                  Comentarios Mentor
                </h3>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200">
                Solo lectura desde Google Sheets
              </span>
            </div>
            {hasMentorComment ? (
              <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                {application.comentariosMentor}
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-500">
                Tu mentor aún no ha dejado comentarios en la columna U para esta postulación.
              </p>
            )}
          </section>

          {/* Ficha técnica */}
          <section className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-xs sm:grid-cols-3">
            <div>
              <span className="text-slate-500">Fecha Aplicación</span>
              <p className="mt-0.5 font-semibold text-slate-800">
                {formatShortDateEs(application.fechaAplicacion)}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Canal</span>
              <p className="mt-0.5 font-semibold text-slate-800">
                {application.canal || '—'}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Versión CV</span>
              <p className="mt-0.5 font-mono font-semibold text-slate-800">
                {application.versionCv || '—'}
              </p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Globe className="h-3 w-3" /> Idioma / Contrato
              </span>
              <p className="mt-0.5 font-semibold text-slate-800">
                {[application.idioma, application.tipoContrato].filter(Boolean).join(' · ') || '—'}
              </p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <MapPin className="h-3 w-3" /> Modalidad / Ubicación
              </span>
              <p className="mt-0.5 font-semibold text-slate-800">
                {[application.modalidad, application.ubicacion].filter(Boolean).join(' · ') || '—'}
              </p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Wallet className="h-3 w-3" /> Rango Salarial
              </span>
              <p className="mt-0.5 font-semibold text-slate-800">
                {application.rangoSalarial || '—'}
              </p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <UserCheck className="h-3 w-3" /> Contacto / Referido
              </span>
              <p className="mt-0.5 font-semibold text-slate-800">
                {application.contactoReferido || '—'}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Último Contacto</span>
              <p className="mt-0.5 font-semibold text-slate-800">
                {formatShortDateEs(application.ultimoContacto)}
              </p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <CalendarClock className="h-3 w-3" /> Próximo Seguimiento
              </span>
              <p className="mt-0.5 font-semibold text-slate-800">
                {formatShortDateEs(application.proximoSeguimiento)}
              </p>
            </div>
          </section>

          {/* Notas del proceso */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Notas del Proceso
            </h3>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700">
              {application.notasProceso.trim() ? (
                <p className="whitespace-pre-wrap">{application.notasProceso}</p>
              ) : (
                <p className="text-xs text-slate-400">Sin notas registradas todavía.</p>
              )}
            </div>
          </section>

          {/* Descripción completa de la Vacante */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-slate-500" />
                <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Vacante Guardada
                </h3>
                {application.vacante && (
                  <span className="text-[11px] text-slate-400">
                    ({application.vacante.length.toLocaleString('es-ES')} caracteres)
                  </span>
                )}
              </div>

              {application.vacante && (
                <button
                  type="button"
                  onClick={() => void handleCopyVacancy()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  {copiedVacancy ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copiar texto
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 custom-scrollbar">
              {application.vacante.trim() ? (
                <p className="whitespace-pre-wrap">{application.vacante}</p>
              ) : (
                <p className="text-xs text-slate-400">
                  No se guardó el texto completo de la vacante. Puedes pegarlo desde Editar.
                </p>
              )}
            </div>
          </section>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3 text-xs text-slate-500">
          <span>ID: {application.id}</span>
          <span>Última actualización: {application.ultimaActualizacion || '—'}</span>
        </div>
      </aside>
    </div>
  );
}
