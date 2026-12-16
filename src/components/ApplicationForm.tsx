import { useEffect, useState } from 'react';
import { Info, Loader2, Save, X } from 'lucide-react';
import {
  CHANNEL_OPTIONS,
  CONTRACT_TYPE_OPTIONS,
  LANGUAGE_OPTIONS,
  MATCH_OPTIONS,
  MODALITY_OPTIONS,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  createEmptyDraft,
} from '../config/constants';
import type { JobApplication, JobApplicationDraft } from '../types/application';
import { addDaysIso, getTodayIso } from '../utils/dates';

interface ApplicationFormProps {
  isOpen: boolean;
  initialApplication: JobApplication | null;
  knownCvVersions: string[];
  onClose: () => void;
  onSubmit: (draft: JobApplicationDraft) => Promise<void>;
}

export function ApplicationForm({
  isOpen,
  initialApplication,
  knownCvVersions,
  onClose,
  onSubmit,
}: ApplicationFormProps) {
  const [form, setForm] = useState<JobApplicationDraft>(() =>
    createEmptyDraft(getTodayIso()),
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialApplication) {
      setForm({
        fechaAplicacion: initialApplication.fechaAplicacion,
        empresa: initialApplication.empresa,
        puesto: initialApplication.puesto,
        estado: initialApplication.estado || 'Aplicado',
        prioridad: initialApplication.prioridad || 'Media',
        matchAjuste: initialApplication.matchAjuste || '4',
        canal: initialApplication.canal || 'LinkedIn',
        versionCv: initialApplication.versionCv,
        idioma: initialApplication.idioma || 'Español',
        tipoContrato: initialApplication.tipoContrato || 'Tiempo completo',
        modalidad: initialApplication.modalidad || 'Remoto',
        ubicacion: initialApplication.ubicacion,
        rangoSalarial: initialApplication.rangoSalarial,
        linkVacante: initialApplication.linkVacante,
        contactoReferido: initialApplication.contactoReferido,
        ultimoContacto: initialApplication.ultimoContacto,
        proximoSeguimiento: initialApplication.proximoSeguimiento,
        vacante: initialApplication.vacante,
        notasProceso: initialApplication.notasProceso,
      });
    } else {
      setForm(createEmptyDraft(getTodayIso()));
    }
  }, [isOpen, initialApplication]);

  if (!isOpen) return null;

  const updateField = <K extends keyof JobApplicationDraft>(
    key: K,
    value: JobApplicationDraft[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.empresa.trim() || !form.puesto.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit(form);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const isEditing = Boolean(initialApplication);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isEditing
                ? `Editar postulación · ${initialApplication?.empresa}`
                : 'Nueva postulación'}
            </h2>
            <p className="text-xs text-slate-500">
              Todos los campos se sincronizan con las 22 columnas de tu Google Sheet.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Cerrar formulario"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-6 overflow-y-auto p-6 custom-scrollbar">
          {isEditing && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Comentarios Mentor</strong> se protege automáticamente: al guardar cambios desde la app, nunca se sobrescribe lo que tu mentor haya escrito en Google Sheets.
              </span>
            </div>
          )}

          {/* Sección 1: Información Principal */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Información Principal
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Empresa *
                </label>
                <input
                  type="text"
                  required
                  value={form.empresa}
                  onChange={(e) => updateField('empresa', e.target.value)}
                  placeholder="Ej. Mercado Libre"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Puesto *
                </label>
                <input
                  type="text"
                  required
                  value={form.puesto}
                  onChange={(e) => updateField('puesto', e.target.value)}
                  placeholder="Ej. Frontend Engineer (React / TypeScript)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Estado
                </label>
                <select
                  value={form.estado}
                  onChange={(e) => updateField('estado', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Prioridad
                </label>
                <select
                  value={form.prioridad}
                  onChange={(e) => updateField('prioridad', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                >
                  {PRIORITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Match / Ajuste (1–5)
                </label>
                <div className="flex gap-1.5">
                  {[...MATCH_OPTIONS].reverse().map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => updateField('matchAjuste', val)}
                      className={`flex-1 rounded-xl border py-2 text-sm font-semibold transition ${
                        form.matchAjuste === val
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Sección 2: Detalles de la Vacante */}
          <section className="space-y-4 border-t border-slate-100 pt-5">
            <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Detalles de la Vacante y Postulación
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Canal
                </label>
                <select
                  value={form.canal}
                  onChange={(e) => updateField('canal', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                >
                  {CHANNEL_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Versión CV
                </label>
                <input
                  type="text"
                  list="cv-versions-datalist"
                  value={form.versionCv}
                  onChange={(e) => updateField('versionCv', e.target.value)}
                  placeholder="Ej. CV_Frontend_EN_v2"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
                <datalist id="cv-versions-datalist">
                  {knownCvVersions.map((cv) => (
                    <option key={cv} value={cv} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Idioma
                </label>
                <select
                  value={form.idioma}
                  onChange={(e) => updateField('idioma', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Tipo de Contrato
                </label>
                <select
                  value={form.tipoContrato}
                  onChange={(e) => updateField('tipoContrato', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                >
                  {CONTRACT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Modalidad
                </label>
                <select
                  value={form.modalidad}
                  onChange={(e) => updateField('modalidad', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                >
                  {MODALITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Ubicación
                </label>
                <input
                  type="text"
                  value={form.ubicacion}
                  onChange={(e) => updateField('ubicacion', e.target.value)}
                  placeholder="Ej. LATAM Remoto"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Rango Salarial
                </label>
                <input
                  type="text"
                  value={form.rangoSalarial}
                  onChange={(e) => updateField('rangoSalarial', e.target.value)}
                  placeholder="Ej. $2,500 - $3,000 USD"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Contacto / Referido
                </label>
                <input
                  type="text"
                  value={form.contactoReferido}
                  onChange={(e) => updateField('contactoReferido', e.target.value)}
                  placeholder="Nombre, LinkedIn o correo"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Link Vacante
                </label>
                <input
                  type="url"
                  value={form.linkVacante}
                  onChange={(e) => updateField('linkVacante', e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Sección 3: Fechas y Seguimiento */}
          <section className="space-y-4 border-t border-slate-100 pt-5">
            <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Fechas y Seguimiento
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-700">
                    Fecha Aplicación
                  </label>
                  <button
                    type="button"
                    onClick={() => updateField('fechaAplicacion', getTodayIso())}
                    className="text-[11px] font-medium text-indigo-600 hover:underline"
                  >
                    Hoy
                  </button>
                </div>
                <input
                  type="date"
                  value={form.fechaAplicacion}
                  onChange={(e) => updateField('fechaAplicacion', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-700">
                    Último Contacto
                  </label>
                  <button
                    type="button"
                    onClick={() => updateField('ultimoContacto', getTodayIso())}
                    className="text-[11px] font-medium text-indigo-600 hover:underline"
                  >
                    Hoy
                  </button>
                </div>
                <input
                  type="date"
                  value={form.ultimoContacto}
                  onChange={(e) => updateField('ultimoContacto', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-700">
                    Próximo Seguimiento
                  </label>
                  <div className="flex items-center gap-2 text-[11px] font-medium text-indigo-600">
                    <button
                      type="button"
                      onClick={() =>
                        updateField('proximoSeguimiento', addDaysIso(getTodayIso(), 3))
                      }
                      className="hover:underline"
                    >
                      +3d
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateField('proximoSeguimiento', addDaysIso(getTodayIso(), 7))
                      }
                      className="hover:underline"
                    >
                      +7d
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateField('proximoSeguimiento', addDaysIso(getTodayIso(), 14))
                      }
                      className="hover:underline"
                    >
                      +14d
                    </button>
                  </div>
                </div>
                <input
                  type="date"
                  value={form.proximoSeguimiento}
                  onChange={(e) => updateField('proximoSeguimiento', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Sección 4: Vacante completa y Notas */}
          <section className="space-y-4 border-t border-slate-100 pt-5">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700">
                  Vacante (Descripción completa de respaldo)
                </label>
                <span className="text-[11px] text-slate-400">
                  {form.vacante.length.toLocaleString('es-ES')} / 50,000 caracteres
                </span>
              </div>
              <textarea
                rows={7}
                maxLength={50000}
                value={form.vacante}
                onChange={(e) => updateField('vacante', e.target.value)}
                placeholder="Pega aquí el texto completo de la oferta laboral para conservar requisitos, stack y responsabilidades aunque borren el link original..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Notas del Proceso
              </label>
              <textarea
                rows={3}
                value={form.notasProceso}
                onChange={(e) => updateField('notasProceso', e.target.value)}
                placeholder="Preguntas de entrevista, impresiones, feedback recibido, motivo de rechazo..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>
          </section>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isEditing ? 'Guardar cambios' : 'Crear postulación'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
