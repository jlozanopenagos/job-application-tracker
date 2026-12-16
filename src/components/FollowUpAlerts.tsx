import { useState } from 'react';
import { BellRing, ChevronDown, ChevronUp, Ghost } from 'lucide-react';
import { ACTIVE_STATUSES } from '../config/constants';
import type { JobApplication } from '../types/application';
import { diffDaysFromToday, formatShortDateEs } from '../utils/dates';

interface FollowUpAlertsProps {
  applications: JobApplication[];
  onSelect: (app: JobApplication) => void;
  onMarkNoResponse: (id: string) => void;
}

export function FollowUpAlerts({
  applications,
  onSelect,
  onMarkNoResponse,
}: FollowUpAlertsProps) {
  const [collapsed, setCollapsed] = useState(false);

  const dueFollowUps = applications
    .filter((app) => {
      if (!ACTIVE_STATUSES.includes(app.estado as (typeof ACTIVE_STATUSES)[number])) {
        return false;
      }
      const diff = diffDaysFromToday(app.proximoSeguimiento);
      return diff !== null && diff <= 3;
    })
    .sort((a, b) => a.proximoSeguimiento.localeCompare(b.proximoSeguimiento));

  const possibleGhosting = applications.filter((app) => {
    if (app.estado !== 'Aplicado') return false;
    const referenceDate = app.ultimoContacto || app.fechaAplicacion;
    const diff = diffDaysFromToday(referenceDate);
    return diff !== null && diff <= -14;
  });

  if (dueFollowUps.length === 0 && possibleGhosting.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-amber-900">
          <span className="inline-flex items-center gap-1.5">
            <BellRing className="h-4 w-4 text-amber-600" />
            Recordatorios de seguimiento ({dueFollowUps.length})
          </span>
          {possibleGhosting.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <Ghost className="h-3.5 w-3.5 text-slate-500" />
              Posible ghosting &gt;14 días ({possibleGhosting.length})
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100/80"
        >
          {collapsed ? (
            <>
              Ver detalles <ChevronDown className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Ocultar <ChevronUp className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      {!collapsed && (
        <div className="mt-3 space-y-2">
          {dueFollowUps.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {dueFollowUps.map((app) => {
                const diff = diffDaysFromToday(app.proximoSeguimiento) ?? 0;
                const badgeText =
                  diff < 0
                    ? `Vencido (${Math.abs(diff)}d)`
                    : diff === 0
                      ? 'Hoy'
                      : `En ${diff}d`;

                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => onSelect(app)}
                    className={`inline-flex items-center gap-2 rounded-xl border bg-white px-3 py-1.5 text-xs shadow-2xs transition hover:border-indigo-300 ${
                      diff < 0
                        ? 'border-rose-200 text-rose-800'
                        : 'border-amber-200 text-slate-800'
                    }`}
                  >
                    <span className="font-semibold">{app.empresa}</span>
                    <span className="text-slate-400">·</span>
                    <span className="max-w-[140px] truncate text-slate-600">{app.puesto}</span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                        diff < 0
                          ? 'bg-rose-100 text-rose-700'
                          : diff === 0
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {badgeText} · {formatShortDateEs(app.proximoSeguimiento)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {possibleGhosting.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-amber-200/70 pt-2">
              <span className="text-[11px] font-medium text-slate-600">
                Sin respuesta hace +14 días:
              </span>
              {possibleGhosting.map((app) => (
                <div
                  key={app.id}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white py-1 pr-1.5 pl-2.5 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => onSelect(app)}
                    className="font-medium text-slate-800 hover:text-indigo-600"
                  >
                    {app.empresa}
                  </button>
                  <button
                    type="button"
                    onClick={() => onMarkNoResponse(app.id)}
                    className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-200"
                  >
                    Marcar Sin respuesta
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
