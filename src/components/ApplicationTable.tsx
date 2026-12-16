import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CalendarClock,
  ExternalLink,
  MessageSquareHeart,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  PRIORITY_STYLES,
  STATUS_OPTIONS,
  STATUS_STYLES,
} from '../config/constants';
import type { JobApplication } from '../types/application';
import { diffDaysFromToday, formatShortDateEs } from '../utils/dates';
import { isSafeExternalUrl } from '../utils/sheetUrl';

type SortField =
  | 'fechaAplicacion'
  | 'empresa'
  | 'puesto'
  | 'estado'
  | 'prioridad'
  | 'matchAjuste'
  | 'proximoSeguimiento';

interface ApplicationTableProps {
  applications: JobApplication[];
  busyIds: Record<string, boolean>;
  onSelect: (app: JobApplication) => void;
  onEdit: (app: JobApplication) => void;
  onDelete: (app: JobApplication) => void;
  onQuickStatusChange: (id: string, newStatus: string) => void;
}

const PRIORITY_RANK: Record<string, number> = {
  Alta: 3,
  Media: 2,
  Baja: 1,
};

export function ApplicationTable({
  applications,
  busyIds,
  onSelect,
  onEdit,
  onDelete,
  onQuickStatusChange,
}: ApplicationTableProps) {
  const [sortField, setSortField] = useState<SortField>('fechaAplicacion');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'empresa' || field === 'puesto' ? 'asc' : 'desc');
    }
  };

  const sorted = useMemo(() => {
    return [...applications].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'prioridad') {
        cmp = (PRIORITY_RANK[a.prioridad] ?? 0) - (PRIORITY_RANK[b.prioridad] ?? 0);
      } else if (sortField === 'matchAjuste') {
        cmp = (Number(a.matchAjuste) || 0) - (Number(b.matchAjuste) || 0);
      } else if (sortField === 'proximoSeguimiento') {
        const av = a.proximoSeguimiento || (sortDir === 'asc' ? '9999-12-31' : '');
        const bv = b.proximoSeguimiento || (sortDir === 'asc' ? '9999-12-31' : '');
        cmp = av.localeCompare(bv);
      } else {
        cmp = (a[sortField] || '').localeCompare(b[sortField] || '', 'es', {
          sensitivity: 'base',
        });
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [applications, sortField, sortDir]);

  const SortHeader = ({
    field,
    label,
  }: {
    field: SortField;
    label: string;
  }) => {
    const active = sortField === field;
    return (
      <button
        type="button"
        onClick={() => toggleSort(field)}
        className="inline-flex items-center gap-1 text-left text-xs font-semibold tracking-wide text-slate-600 uppercase hover:text-slate-900"
      >
        <span>{label}</span>
        {active ? (
          sortDir === 'asc' ? (
            <ArrowUp className="h-3.5 w-3.5 text-indigo-600" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5 text-indigo-600" />
          )
        ) : (
          <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
        )}
      </button>
    );
  };

  if (applications.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <p className="text-base font-medium text-slate-800">
          No hay postulaciones que coincidan con los filtros actuales.
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Prueba limpiando los filtros o agrega una nueva postulación.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full min-w-[980px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80">
              <th className="px-4 py-3.5">
                <SortHeader field="fechaAplicacion" label="Fecha" />
              </th>
              <th className="px-4 py-3.5">
                <SortHeader field="empresa" label="Empresa" />
              </th>
              <th className="px-4 py-3.5">
                <SortHeader field="puesto" label="Puesto" />
              </th>
              <th className="px-4 py-3.5">
                <SortHeader field="estado" label="Estado" />
              </th>
              <th className="px-4 py-3.5">
                <SortHeader field="prioridad" label="Prioridad" />
              </th>
              <th className="px-4 py-3.5">
                <SortHeader field="matchAjuste" label="Match" />
              </th>
              <th className="px-4 py-3.5 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                Canal / CV
              </th>
              <th className="px-4 py-3.5">
                <SortHeader field="proximoSeguimiento" label="Seguimiento" />
              </th>
              <th className="px-4 py-3.5 text-right text-xs font-semibold tracking-wide text-slate-600 uppercase">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.map((app) => {
              const statusStyle = STATUS_STYLES[app.estado] || STATUS_STYLES['Por aplicar'];
              const priorityStyle = PRIORITY_STYLES[app.prioridad] || PRIORITY_STYLES.Media;
              const followDiff = diffDaysFromToday(app.proximoSeguimiento);
              const isBusy = Boolean(busyIds[app.id]);
              const hasMentorComment = Boolean(app.comentariosMentor.trim());

              return (
                <tr
                  key={app.id}
                  onClick={() => onSelect(app)}
                  className={`group cursor-pointer transition hover:bg-slate-50/90 ${
                    isBusy ? 'opacity-60' : ''
                  }`}
                >
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                    {formatShortDateEs(app.fechaAplicacion)}
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{app.empresa || '—'}</span>
                      {hasMentorComment && (
                        <span
                          title="Tiene comentarios de tu mentor"
                          className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800"
                        >
                          <MessageSquareHeart className="h-3 w-3 text-amber-600" />
                          Mentor
                        </span>
                      )}
                    </div>
                    {app.ubicacion && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        {app.modalidad ? `${app.modalidad} · ` : ''}
                        {app.ubicacion}
                      </p>
                    )}
                  </td>

                  <td className="max-w-[240px] px-4 py-3.5">
                    <p className="truncate font-medium text-slate-800" title={app.puesto}>
                      {app.puesto || '—'}
                    </p>
                    {app.rangoSalarial && (
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {app.rangoSalarial}
                      </p>
                    )}
                  </td>

                  <td
                    className="whitespace-nowrap px-4 py-3.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <select
                      value={app.estado}
                      disabled={isBusy}
                      onChange={(e) => onQuickStatusChange(app.id, e.target.value)}
                      aria-label={`Cambiar estado de ${app.empresa}`}
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition focus:ring-2 focus:ring-indigo-500/30 focus:outline-none ${statusStyle.badge}`}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status} className="bg-white text-slate-900">
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    {app.prioridad ? (
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${priorityStyle}`}
                      >
                        {app.prioridad}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-slate-700">
                    {app.matchAjuste ? (
                      <span className="inline-flex items-center rounded-lg bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                        {app.matchAjuste}/5
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-xs">
                    <p className="font-medium text-slate-700">{app.canal || '—'}</p>
                    {app.versionCv && (
                      <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500">
                        {app.versionCv}
                      </p>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                    {app.proximoSeguimiento ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${
                          followDiff !== null && followDiff < 0
                            ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                            : followDiff !== null && followDiff <= 3
                              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <CalendarClock className="h-3 w-3" />
                        {formatShortDateEs(app.proximoSeguimiento)}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>

                  <td
                    className="whitespace-nowrap px-4 py-3.5 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1">
                      {isSafeExternalUrl(app.linkVacante) && (
                        <a
                          href={app.linkVacante.trim()}
                          target="_blank"
                          rel="noreferrer"
                          title="Abrir enlace de la vacante"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onEdit(app)}
                        title="Editar postulación"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(app)}
                        title="Eliminar postulación"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
