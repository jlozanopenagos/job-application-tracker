import {
  ACTIVE_STATUSES,
  INTERVIEW_STATUSES,
  RESPONSE_STATUSES,
  STATUS_OPTIONS,
} from '../config/constants';
import type { JobApplication } from '../types/application';

export interface GroupPerformance {
  label: string;
  totalApplied: number;
  responses: number;
  interviews: number;
  offers: number;
  responseRate: number;
}

export interface DashboardMetrics {
  total: number;
  appliedCount: number;
  activeCount: number;
  responsesCount: number;
  interviewsCount: number;
  offersCount: number;
  mentorReviewedCount: number;
  responseRate: number;
  interviewRate: number;
  averageMatch: number;
  funnel: { status: string; count: number; pct: number }[];
  byChannel: GroupPerformance[];
  byCvVersion: GroupPerformance[];
}

function buildGroupStats(
  items: JobApplication[],
  keyExtractor: (item: JobApplication) => string,
): GroupPerformance[] {
  const map = new Map<string, JobApplication[]>();

  for (const item of items) {
    if (item.estado === 'Por aplicar') continue;
    const label = keyExtractor(item).trim() || 'Sin especificar';
    const group = map.get(label) || [];
    group.push(item);
    map.set(label, group);
  }

  return Array.from(map.entries())
    .map(([label, group]) => {
      const totalApplied = group.length;
      const responses = group.filter((i) =>
        RESPONSE_STATUSES.includes(i.estado as (typeof RESPONSE_STATUSES)[number]),
      ).length;
      const interviews = group.filter((i) =>
        INTERVIEW_STATUSES.includes(i.estado as (typeof INTERVIEW_STATUSES)[number]),
      ).length;
      const offers = group.filter((i) => i.estado === 'Oferta').length;
      const responseRate = totalApplied > 0 ? Math.round((responses / totalApplied) * 100) : 0;

      return {
        label,
        totalApplied,
        responses,
        interviews,
        offers,
        responseRate,
      };
    })
    .sort((a, b) => b.totalApplied - a.totalApplied || b.responseRate - a.responseRate);
}

export function calculateMetrics(applications: JobApplication[]): DashboardMetrics {
  const total = applications.length;
  const applied = applications.filter((a) => a.estado !== 'Por aplicar');
  const appliedCount = applied.length;

  const activeCount = applications.filter((a) =>
    ACTIVE_STATUSES.includes(a.estado as (typeof ACTIVE_STATUSES)[number]),
  ).length;

  const responsesCount = applied.filter((a) =>
    RESPONSE_STATUSES.includes(a.estado as (typeof RESPONSE_STATUSES)[number]),
  ).length;

  const interviewsCount = applied.filter((a) =>
    INTERVIEW_STATUSES.includes(a.estado as (typeof INTERVIEW_STATUSES)[number]),
  ).length;

  const offersCount = applied.filter((a) => a.estado === 'Oferta').length;
  const mentorReviewedCount = applications.filter((a) =>
    Boolean(a.comentariosMentor.trim()),
  ).length;

  const responseRate = appliedCount > 0 ? Math.round((responsesCount / appliedCount) * 100) : 0;
  const interviewRate = appliedCount > 0 ? Math.round((interviewsCount / appliedCount) * 100) : 0;

  const matchValues = applications
    .map((a) => Number(a.matchAjuste))
    .filter((n) => !Number.isNaN(n) && n >= 1 && n <= 5);
  const averageMatch =
    matchValues.length > 0
      ? Number((matchValues.reduce((acc, n) => acc + n, 0) / matchValues.length).toFixed(1))
      : 0;

  const funnel = STATUS_OPTIONS.map((status) => {
    const count = applications.filter((a) => a.estado === status).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { status, count, pct };
  });

  return {
    total,
    appliedCount,
    activeCount,
    responsesCount,
    interviewsCount,
    offersCount,
    mentorReviewedCount,
    responseRate,
    interviewRate,
    averageMatch,
    funnel,
    byChannel: buildGroupStats(applications, (a) => a.canal),
    byCvVersion: buildGroupStats(applications, (a) => a.versionCv),
  };
}
