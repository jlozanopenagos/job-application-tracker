import {
  Award,
  BarChart3,
  Briefcase,
  MessageSquareHeart,
  TrendingUp,
} from 'lucide-react';
import { STATUS_STYLES } from '../config/constants';
import type { JobApplication } from '../types/application';
import { calculateMetrics, type GroupPerformance } from '../utils/metrics';

interface MetricsDashboardProps {
  applications: JobApplication[];
}

function PerformanceTable({
  title,
  subtitle,
  rows,
}: {
  title: string;
  subtitle: string;
  rows: GroupPerformance[];
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>

      {rows.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-400">
          Aún no hay postulaciones enviadas para calcular conversión.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800">{row.label}</span>
                <div className="flex items-center gap-3 text-slate-600">
                  <span>{row.totalApplied} env.</span>
                  <span>{row.interviews} entr.</span>
                  <span className="font-semibold text-indigo-700">
                    {row.responseRate}% resp.
                  </span>
                </div>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all"
                  style={{ width: `${Math.max(row.responseRate, row.responses > 0 ? 6 : 0)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MetricsDashboard({ applications }: MetricsDashboardProps) {
  const metrics = calculateMetrics(applications);

  return (
    <div className="space-y-6">
      {/* KPIs principales */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Postulaciones</span>
            <Briefcase className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{metrics.appliedCount}</p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.total} registradas ({metrics.activeCount} activas)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Tasa de respuesta</span>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{metrics.responseRate}%</p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.responsesCount} pasaron de Aplicado
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Pruebas / Entrevistas</span>
            <BarChart3 className="h-4 w-4 text-violet-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{metrics.interviewsCount}</p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.interviewRate}% de las aplicadas
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Ofertas</span>
            <Award className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">{metrics.offersCount}</p>
          <p className="mt-1 text-xs text-slate-500">
            Match promedio: {metrics.averageMatch ? `${metrics.averageMatch}/5` : '—'}
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-2xs lg:col-span-1">
          <div className="flex items-center justify-between text-xs font-medium text-amber-800">
            <span>Feedback Mentor</span>
            <MessageSquareHeart className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-900">
            {metrics.mentorReviewedCount}
          </p>
          <p className="mt-1 text-xs text-amber-800/80">
            Vacantes con comentarios
          </p>
        </div>
      </div>

      {/* Embudo completo */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Embudo de Selección por Etapa
          </h3>
          <p className="text-xs text-slate-500">
            Distribución actual de todas las postulaciones registradas.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {metrics.funnel.map((step) => {
            const style = STATUS_STYLES[step.status] || STATUS_STYLES['Por aplicar'];
            return (
              <div key={step.status} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                    <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                    {step.status}
                  </span>
                  <span className="font-semibold text-slate-800">
                    {step.count}{' '}
                    <span className="font-normal text-slate-400">({step.pct}%)</span>
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${style.bar}`}
                    style={{ width: `${Math.max(step.pct, step.count > 0 ? 4 : 0)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Comparativa Canal vs Versión CV */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <PerformanceTable
          title="Efectividad por Canal"
          subtitle="Qué fuente te está generando mayor tasa de respuesta y entrevistas."
          rows={metrics.byChannel}
        />
        <PerformanceTable
          title="Efectividad por Versión de CV"
          subtitle="Compara qué versión de CV convierte mejor para revisarlo con tu mentor."
          rows={metrics.byCvVersion}
        />
      </div>
    </div>
  );
}
