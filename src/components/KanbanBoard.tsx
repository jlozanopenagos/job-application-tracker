import { useState } from 'react';
import { CalendarClock, Eye, EyeOff, MessageSquareHeart } from 'lucide-react';
import {
  CLOSED_STATUSES,
  PRIORITY_STYLES,
  STATUS_OPTIONS,
  STATUS_STYLES,
} from '../config/constants';
import type { JobApplication } from '../types/application';
import { diffDaysFromToday, formatShortDateEs } from '../utils/dates';

interface KanbanBoardProps {
  applications: JobApplication[];
  busyIds: Record<string, boolean>;
  onSelect: (app: JobApplication) => void;
  onQuickStatusChange: (id: string, newStatus: string) => void;
}

export function KanbanBoard({
  applications,
  busyIds,
  onSelect,
  onQuickStatusChange,
}: KanbanBoardProps) {
  const [showClosed, setShowClosed] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<string | null>(null);

  const closedCount = applications.filter((a) =>
    CLOSED_STATUSES.includes(a.estado as (typeof CLOSED_STATUSES)[number]),
  ).length;

  const visibleStatuses = showClosed
    ? STATUS_OPTIONS
    : STATUS_OPTIONS.filter(
        (s) => !CLOSED_STATUSES.includes(s as (typeof CLOSED_STATUSES)[number]),
      );

  const handleDrop = (targetStatus: string) => {
    setDragOverStatus(null);
    if (!draggedId) return;
    const item = applications.find((a) => a.id === draggedId);
    setDraggedId(null);
    if (item && item.estado !== targetStatus) {
      onQuickStatusChange(item.id, targetStatus);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
        <span>
          Arrastra una tarjeta entre columnas o usa el selector rápido para cambiar su etapa.
        </span>
        <button
          type="button"
          onClick={() => setShowClosed((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
        >
          {showClosed ? (
            <>
              <EyeOff className="h-3.5 w-3.5" />
              Ocultar cerradas ({closedCount})
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              Mostrar cerradas ({closedCount})
            </>
          )}
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
        {visibleStatuses.map((status) => {
          const columnItems = applications.filter((a) => a.estado === status);
          const style = STATUS_STYLES[status] || STATUS_STYLES['Por aplicar'];
          const isDropTarget = dragOverStatus === status;

          return (
            <div
              key={status}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverStatus !== status) setDragOverStatus(status);
              }}
              onDragLeave={() => {
                if (dragOverStatus === status) setDragOverStatus(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                handleDrop(status);
              }}
              className={`flex w-72 shrink-0 flex-col rounded-2xl border border-t-4 bg-slate-100/80 transition ${style.border} ${
                isDropTarget
                  ? 'border-indigo-400 bg-indigo-50/70 ring-2 ring-indigo-300/60'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between px-3.5 py-3">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                  <h3 className="text-xs font-semibold tracking-wide text-slate-800 uppercase">
                    {status}
                  </h3>
                </div>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 shadow-2xs">
                  {columnItems.length}
                </span>
              </div>

              <div className="flex max-h-[65vh] flex-1 flex-col gap-2.5 overflow-y-auto px-2.5 pb-3 custom-scrollbar">
                {columnItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300/80 bg-white/40 px-3 py-6 text-center text-xs text-slate-400">
                    Sin postulaciones
                  </div>
                ) : (
                  columnItems.map((app) => {
                    const isBusy = Boolean(busyIds[app.id]);
                    const followDiff = diffDaysFromToday(app.proximoSeguimiento);
                    const hasMentor = Boolean(app.comentariosMentor.trim());
                    const priorityBadge =
                      PRIORITY_STYLES[app.prioridad] || PRIORITY_STYLES.Media;

                    return (
                      <div
                        key={app.id}
                        draggable={!isBusy}
                        onDragStart={() => setDraggedId(app.id)}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverStatus(null);
                        }}
                        onClick={() => onSelect(app)}
                        className={`cursor-pointer rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs transition hover:border-indigo-300 hover:shadow-sm ${
                          draggedId === app.id ? 'opacity-40' : ''
                        } ${isBusy ? 'opacity-60' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold text-indigo-700">
                            {app.empresa || 'Sin empresa'}
                          </span>
                          {app.prioridad && (
                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${priorityBadge}`}
                            >
                              {app.prioridad}
                            </span>
                          )}
                        </div>

                        <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900">
                          {app.puesto || 'Sin puesto'}
                        </p>

                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                          {app.matchAjuste && (
                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-700">
                              Match {app.matchAjuste}/5
                            </span>
                          )}
                          {app.canal && (
                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5">
                              {app.canal}
                            </span>
                          )}
                          {app.versionCv && (
                            <span className="max-w-[130px] truncate rounded-md bg-slate-100 px-1.5 py-0.5 font-mono">
                              {app.versionCv}
                            </span>
                          )}
                        </div>

                        {(app.proximoSeguimiento || hasMentor) && (
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2">
                            {app.proximoSeguimiento ? (
                              <span
                                className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
                                  followDiff !== null && followDiff < 0
                                    ? 'bg-rose-50 text-rose-700'
                                    : followDiff !== null && followDiff <= 3
                                      ? 'bg-amber-50 text-amber-800'
                                      : 'bg-slate-50 text-slate-600'
                                }`}
                              >
                                <CalendarClock className="h-3 w-3" />
                                {formatShortDateEs(app.proximoSeguimiento)}
                              </span>
                            ) : (
                              <span />
                            )}

                            {hasMentor && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">
                                <MessageSquareHeart className="h-3 w-3 text-amber-600" />
                                Mentor
                              </span>
                            )}
                          </div>
                        )}

                        <div
                          className="mt-2.5 border-t border-slate-100 pt-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            value={app.estado}
                            disabled={isBusy}
                            onChange={(e) => onQuickStatusChange(app.id, e.target.value)}
                            aria-label={`Mover ${app.empresa} a otra columna`}
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 focus:border-indigo-400 focus:outline-none"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                Mover a: {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
