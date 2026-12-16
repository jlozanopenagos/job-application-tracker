import { MessageSquareHeart, RotateCcw, Search } from 'lucide-react';
import {
  CHANNEL_OPTIONS,
  DEFAULT_FILTERS,
  LANGUAGE_OPTIONS,
  MODALITY_OPTIONS,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
} from '../config/constants';
import type { FilterState } from '../types/application';

interface FilterBarProps {
  filters: FilterState;
  knownCvVersions: string[];
  mentorCommentCount: number;
  totalCount: number;
  filteredCount: number;
  onChange: (next: FilterState) => void;
}

export function FilterBar({
  filters,
  knownCvVersions,
  mentorCommentCount,
  totalCount,
  filteredCount,
  onChange,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.estado !== '' ||
    filters.prioridad !== '' ||
    filters.canal !== '' ||
    filters.versionCv !== '' ||
    filters.idioma !== '' ||
    filters.modalidad !== '' ||
    filters.onlyMentorComments;

  const update = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => update('search', e.target.value)}
            placeholder="Buscar por empresa, puesto, stack en vacante, notas o contacto..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => update('onlyMentorComments', !filters.onlyMentorComments)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              filters.onlyMentorComments
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <MessageSquareHeart className="h-3.5 w-3.5 text-amber-600" />
            Comentarios Mentor ({mentorCommentCount})
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_FILTERS)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpiar
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <select
          value={filters.estado}
          onChange={(e) => update('estado', e.target.value)}
          aria-label="Filtrar por estado"
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">Estado: Todos</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <select
          value={filters.prioridad}
          onChange={(e) => update('prioridad', e.target.value)}
          aria-label="Filtrar por prioridad"
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">Prioridad: Todas</option>
          {PRIORITY_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <select
          value={filters.canal}
          onChange={(e) => update('canal', e.target.value)}
          aria-label="Filtrar por canal"
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">Canal: Todos</option>
          {CHANNEL_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <select
          value={filters.versionCv}
          onChange={(e) => update('versionCv', e.target.value)}
          aria-label="Filtrar por versión de CV"
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">Versión CV: Todas</option>
          {knownCvVersions.map((cv) => (
            <option key={cv} value={cv}>
              {cv}
            </option>
          ))}
        </select>

        <select
          value={filters.idioma}
          onChange={(e) => update('idioma', e.target.value)}
          aria-label="Filtrar por idioma"
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">Idioma: Todos</option>
          {LANGUAGE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <select
          value={filters.modalidad}
          onChange={(e) => update('modalidad', e.target.value)}
          aria-label="Filtrar por modalidad"
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">Modalidad: Todas</option>
          {MODALITY_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters && (
        <p className="text-xs text-slate-500">
          Mostrando <strong>{filteredCount}</strong> de <strong>{totalCount}</strong> postulaciones.
        </p>
      )}
    </div>
  );
}
