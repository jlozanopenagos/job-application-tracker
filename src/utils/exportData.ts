import { SHEET_COLUMN_HEADERS } from '../config/constants';
import type { JobApplication } from '../types/application';
import { getTodayIso } from './dates';

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function buildCsvContent(applications: JobApplication[]): string {
  const headerLine = SHEET_COLUMN_HEADERS.map((col) => escapeCsvCell(col.header)).join(',');
  const rows = applications.map((app) =>
    SHEET_COLUMN_HEADERS.map((col) => escapeCsvCell(String(app[col.key] ?? ''))).join(','),
  );
  // BOM UTF-8 para abrir correctamente en Excel / Sheets con tildes y eñes
  return `\uFEFF${[headerLine, ...rows].join('\r\n')}`;
}

function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToCsv(applications: JobApplication[]): void {
  const csv = buildCsvContent(applications);
  triggerDownload(`postulaciones-${getTodayIso()}.csv`, csv, 'text/csv;charset=utf-8;');
}

export function exportToJson(applications: JobApplication[]): void {
  const json = JSON.stringify(applications, null, 2);
  triggerDownload(`postulaciones-${getTodayIso()}.json`, json, 'application/json;charset=utf-8;');
}
