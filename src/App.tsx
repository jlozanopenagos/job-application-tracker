import { useMemo, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  Download,
  ExternalLink,
  Kanban,
  Link2,
  Plus,
  RefreshCw,
  Settings,
  Sparkles,
  Table2,
} from 'lucide-react';
import { ApplicationDetail } from './components/ApplicationDetail';
import { ApplicationForm } from './components/ApplicationForm';
import { ApplicationTable } from './components/ApplicationTable';
import { ConfirmDialog } from './components/ConfirmDialog';
import { FilterBar } from './components/FilterBar';
import { FollowUpAlerts } from './components/FollowUpAlerts';
import { KanbanBoard } from './components/KanbanBoard';
import { MetricsDashboard } from './components/MetricsDashboard';
import { SettingsModal } from './components/SettingsModal';
import { ToastContainer } from './components/ToastContainer';
import { DEFAULT_FILTERS } from './config/constants';
import { useApplications } from './hooks/useApplications';
import type {
  FilterState,
  JobApplication,
  JobApplicationDraft,
} from './types/application';
import { exportToCsv, exportToJson } from './utils/exportData';
import { buildSpreadsheetUrl } from './utils/sheetUrl';

type ActiveTab = 'applications' | 'metrics';
type ViewMode = 'table' | 'kanban';

export function App() {
  const {
    config,
    isDemoMode,
    applications,
    syncStatus,
    lastSyncedAt,
    errorMessage,
    busyIds,
    toasts,
    dismissToast,
    syncNow,
    saveConfigAndSync,
    disconnectSheet,
    enableDemoMode,
    addApplication,
    editApplication,
    removeApplication,
  } = useApplications();

  const [activeTab, setActiveTab] = useState<ActiveTab>('applications');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<JobApplication | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JobApplication | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const selectedApp = useMemo(
    () => applications.find((a) => a.id === selectedId) ?? null,
    [applications, selectedId],
  );

  const knownCvVersions = useMemo(() => {
    const set = new Set<string>();
    for (const app of applications) {
      if (app.versionCv.trim()) set.add(app.versionCv.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [applications]);

  const mentorCommentCount = useMemo(
    () => applications.filter((a) => Boolean(a.comentariosMentor.trim())).length,
    [applications],
  );

  const filteredApplications = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return applications.filter((app) => {
      if (filters.estado && app.estado !== filters.estado) return false;
      if (filters.prioridad && app.prioridad !== filters.prioridad) return false;
      if (filters.canal && app.canal !== filters.canal) return false;
      if (filters.versionCv && app.versionCv !== filters.versionCv) return false;
      if (filters.idioma && app.idioma !== filters.idioma) return false;
      if (filters.modalidad && app.modalidad !== filters.modalidad) return false;
      if (filters.onlyMentorComments && !app.comentariosMentor.trim()) return false;

      if (query) {
        const haystack = [
          app.empresa,
          app.puesto,
          app.vacante,
          app.notasProceso,
          app.comentariosMentor,
          app.contactoReferido,
          app.ubicacion,
          app.versionCv,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [applications, filters]);

  const isConfiguredOrDemo = Boolean(config) || isDemoMode;
  const sheetExternalUrl = config ? buildSpreadsheetUrl(config.spreadsheetId) : '';

  const handleOpenNew = () => {
    setEditingApp(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (app: JobApplication) => {
    setEditingApp(app);
    setFormOpen(true);
  };

  const handleFormSubmit = async (draft: JobApplicationDraft) => {
    if (editingApp) {
      await editApplication(editingApp.id, draft);
    } else {
      const created = await addApplication(draft);
      if (created) setSelectedId(created.id);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleteTarget(null);
    if (selectedId === id) setSelectedId(null);
    await removeApplication(id);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Barra superior */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                Job Application Tracker
              </h1>
              <div className="flex items-center gap-2 text-xs">
                {config ? (
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(true)}
                    className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800"
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        syncStatus === 'syncing'
                          ? 'animate-pulse bg-amber-500'
                          : syncStatus === 'error'
                            ? 'bg-rose-500'
                            : 'bg-emerald-500'
                      }`}
                    />
                    <span>
                      {syncStatus === 'syncing'
                        ? 'Sincronizando...'
                        : syncStatus === 'error'
                          ? 'Error de sincronización'
                          : `Sheet conectado${lastSyncedAt ? ` · ${lastSyncedAt}` : ''}`}
                    </span>
                  </button>
                ) : isDemoMode ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    Modo Demo Local
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <span className="h-2 w-2 rounded-full bg-slate-300" />
                    Sin hoja conectada
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Navegación principal */}
          {isConfiguredOrDemo && (
            <nav className="flex items-center rounded-xl border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('applications')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'applications'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                Postulaciones ({applications.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('metrics')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'metrics'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Métricas Mentoría
              </button>
            </nav>
          )}

          {/* Acciones globales */}
          <div className="flex flex-wrap items-center gap-2">
            {config && (
              <>
                <button
                  type="button"
                  onClick={() => void syncNow()}
                  disabled={syncStatus === 'syncing'}
                  title="Sincronizar con Google Sheets (trae comentarios del mentor)"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                  />
                  <span className="hidden sm:inline">Sincronizar</span>
                </button>

                {sheetExternalUrl && (
                  <a
                    href={sheetExternalUrl}
                    target="_blank"
                    rel="noreferrer"
                    title="Abrir Google Sheet"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">Abrir Sheet</span>
                  </a>
                )}
              </>
            )}

            {isConfiguredOrDemo && applications.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setExportMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Exportar</span>
                </button>

                {exportMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setExportMenuOpen(false)}
                    />
                    <div className="absolute right-0 z-20 mt-1.5 w-40 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                      <button
                        type="button"
                        onClick={() => {
                          exportToCsv(applications);
                          setExportMenuOpen(false);
                        }}
                        className="w-full rounded-lg px-3 py-1.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Descargar CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          exportToJson(applications);
                          setExportMenuOpen(false);
                        }}
                        className="w-full rounded-lg px-3 py-1.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Descargar JSON
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              title="Configurar Google Sheet"
            >
              <Settings className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Configuración</span>
            </button>

            {isConfiguredOrDemo && (
              <button
                type="button"
                onClick={handleOpenNew}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Nueva postulación
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
        {!isConfiguredOrDemo ? (
          <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Link2 className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-slate-900">
              Conecta tu Google Sheet para empezar
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Tu enlace del Sheet y el token de seguridad se configuran desde aquí sin quedar guardados en el código. Así puedes compartir tu hoja con tu mentor y sincronizar cada avance desde{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                localhost
              </code>
              .
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
              >
                <Link2 className="h-4 w-4" />
                Conectar Google Sheet
              </button>

              <button
                type="button"
                onClick={enableDemoMode}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Sparkles className="h-4 w-4 text-amber-500" />
                Probar con datos de ejemplo
              </button>
            </div>
          </div>
        ) : (
          <>
            {isDemoMode && !config && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-900">
                <span>
                  Estás en <strong>Modo Demo Local</strong> (datos de ejemplo guardados solo en tu navegador).
                </span>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700"
                >
                  Conectar mi Google Sheet real
                </button>
              </div>
            )}

            {errorMessage && syncStatus === 'error' && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                <span>
                  <strong>Error de sincronización:</strong> {errorMessage}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void syncNow()}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-700"
                  >
                    Reintentar
                  </button>
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(true)}
                    className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 font-medium text-rose-700 hover:bg-rose-100"
                  >
                    Revisar conexión
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'applications' ? (
              <>
                <FollowUpAlerts
                  applications={applications}
                  onSelect={(app) => setSelectedId(app.id)}
                  onMarkNoResponse={(id) =>
                    void editApplication(id, { estado: 'Sin respuesta' })
                  }
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setViewMode('table')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        viewMode === 'table'
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Table2 className="h-3.5 w-3.5" />
                      Tabla
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('kanban')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        viewMode === 'kanban'
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Kanban className="h-3.5 w-3.5" />
                      Kanban
                    </button>
                  </div>

                  <p className="text-xs text-slate-500">
                    Haz clic en cualquier postulación para leer la <strong>Vacante</strong> completa y los <strong>Comentarios del Mentor</strong>.
                  </p>
                </div>

                <FilterBar
                  filters={filters}
                  knownCvVersions={knownCvVersions}
                  mentorCommentCount={mentorCommentCount}
                  totalCount={applications.length}
                  filteredCount={filteredApplications.length}
                  onChange={setFilters}
                />

                {viewMode === 'table' ? (
                  <ApplicationTable
                    applications={filteredApplications}
                    busyIds={busyIds}
                    onSelect={(app) => setSelectedId(app.id)}
                    onEdit={handleOpenEdit}
                    onDelete={(app) => setDeleteTarget(app)}
                    onQuickStatusChange={(id, estado) =>
                      void editApplication(id, { estado })
                    }
                  />
                ) : (
                  <KanbanBoard
                    applications={filteredApplications}
                    busyIds={busyIds}
                    onSelect={(app) => setSelectedId(app.id)}
                    onQuickStatusChange={(id, estado) =>
                      void editApplication(id, { estado })
                    }
                  />
                )}
              </>
            ) : (
              <MetricsDashboard applications={applications} />
            )}
          </>
        )}
      </main>

      <SettingsModal
        isOpen={settingsOpen}
        currentConfig={config}
        onClose={() => setSettingsOpen(false)}
        onSave={saveConfigAndSync}
        onDisconnect={disconnectSheet}
      />

      <ApplicationForm
        isOpen={formOpen}
        initialApplication={editingApp}
        knownCvVersions={knownCvVersions}
        onClose={() => {
          setFormOpen(false);
          setEditingApp(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <ApplicationDetail
        application={selectedApp}
        isBusy={selectedApp ? Boolean(busyIds[selectedApp.id]) : false}
        onClose={() => setSelectedId(null)}
        onEdit={(app) => {
          setSelectedId(null);
          handleOpenEdit(app);
        }}
        onDelete={(app) => setDeleteTarget(app)}
        onQuickPatch={(id, patch) => void editApplication(id, patch)}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Eliminar postulación"
        description={
          deleteTarget
            ? `¿Seguro que deseas eliminar "${deleteTarget.empresa} — ${deleteTarget.puesto}"? Esta acción también eliminará la fila en tu Google Sheet.`
            : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
