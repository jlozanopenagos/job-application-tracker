import { useCallback, useEffect, useRef, useState } from 'react';
import { buildDemoApplications } from '../config/constants';
import {
  clearCachedApplications,
  clearDemoApplications,
  clearSheetConfig,
  loadCachedApplications,
  loadDemoApplications,
  loadSheetConfig,
  saveCachedApplications,
  saveDemoApplications,
  saveSheetConfig,
} from '../config/storage';
import {
  createApplication,
  deleteApplication,
  listApplications,
  updateApplication,
} from '../services/sheetsApi';
import type {
  JobApplication,
  JobApplicationDraft,
  SheetConfig,
  SyncStatus,
  ToastMessage,
  ToastType,
} from '../types/application';
import { formatNowTimestamp } from '../utils/dates';

function nextDemoId(items: JobApplication[]): string {
  let maxNum = 0;
  for (const item of items) {
    const match = item.id.match(/^DEMO-(\d+)$/i);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `DEMO-${String(maxNum + 1).padStart(3, '0')}`;
}

export function useApplications() {
  const [config, setConfig] = useState<SheetConfig | null>(() => loadSheetConfig());
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    if (loadSheetConfig()) return false;
    return loadDemoApplications() !== null;
  });

  const [applications, setApplications] = useState<JobApplication[]>(() => {
    if (loadSheetConfig()) {
      return loadCachedApplications().items;
    }
    const demo = loadDemoApplications();
    return demo ?? [];
  });

  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() => {
    if (loadSheetConfig()) {
      return loadCachedApplications().lastSyncedAt;
    }
    return null;
  });

  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    loadSheetConfig() ? 'idle' : 'unconfigured',
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busyIds, setBusyIds] = useState<Record<string, boolean>>({});
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const applicationsRef = useRef<JobApplication[]>(applications);
  const initialSyncDoneRef = useRef(false);

  useEffect(() => {
    applicationsRef.current = applications;
  }, [applications]);

  useEffect(() => {
    if (config && lastSyncedAt) {
      saveCachedApplications(applications, lastSyncedAt);
    } else if (isDemoMode) {
      saveDemoApplications(applications);
    }
  }, [applications, config, isDemoMode, lastSyncedAt]);

  const pushToast = useCallback((type: ToastType, title: string, description?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, title, description }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const syncWithConfig = useCallback(
    async (targetConfig: SheetConfig, silent = false) => {
      setSyncStatus('syncing');
      setErrorMessage(null);
      try {
        const items = await listApplications(targetConfig);
        const now = formatNowTimestamp();
        setApplications(items);
        setLastSyncedAt(now);
        saveCachedApplications(items, now);
        setSyncStatus('idle');
        if (!silent) {
          pushToast(
            'success',
            'Sincronizado con Google Sheets',
            `${items.length} postulaciones cargadas.`,
          );
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Error al sincronizar con Google Sheets.';
        setSyncStatus('error');
        setErrorMessage(msg);
        pushToast('error', 'Error de sincronización', msg);
      }
    },
    [pushToast],
  );

  useEffect(() => {
    if (initialSyncDoneRef.current) return;
    initialSyncDoneRef.current = true;
    if (config) {
      void syncWithConfig(config, true);
    }
  }, [config, syncWithConfig]);

  const syncNow = useCallback(async () => {
    if (!config) return;
    await syncWithConfig(config, false);
  }, [config, syncWithConfig]);

  const saveConfigAndSync = useCallback(
    async (newConfig: SheetConfig) => {
      saveSheetConfig(newConfig);
      clearDemoApplications();
      setIsDemoMode(false);
      setConfig(newConfig);
      await syncWithConfig(newConfig, false);
    },
    [syncWithConfig],
  );

  const disconnectSheet = useCallback(() => {
    clearSheetConfig();
    clearCachedApplications();
    setConfig(null);
    setApplications([]);
    setLastSyncedAt(null);
    setErrorMessage(null);
    setSyncStatus('unconfigured');
    pushToast('info', 'Hoja desvinculada', 'Puedes conectar otro Google Sheet en cualquier momento.');
  }, [pushToast]);

  const enableDemoMode = useCallback(() => {
    const existing = loadDemoApplications();
    const demoItems = existing && existing.length > 0 ? existing : buildDemoApplications();
    saveDemoApplications(demoItems);
    setIsDemoMode(true);
    setApplications(demoItems);
    setSyncStatus('unconfigured');
    pushToast('info', 'Modo demo activado', 'Los cambios se guardan solo en tu navegador.');
  }, [pushToast]);

  const addApplication = useCallback(
    async (draft: JobApplicationDraft): Promise<JobApplication | null> => {
      if (isDemoMode || !config) {
        if (!isDemoMode) {
          pushToast('error', 'Sin conexión configurada', 'Conecta tu Google Sheet o activa el modo demo.');
          return null;
        }
        const created: JobApplication = {
          ...draft,
          id: nextDemoId(applicationsRef.current),
          comentariosMentor: '',
          ultimaActualizacion: formatNowTimestamp(),
        };
        setApplications((prev) => [created, ...prev]);
        pushToast('success', 'Postulación agregada (Demo)', `${created.empresa} — ${created.puesto}`);
        return created;
      }

      setSyncStatus('syncing');
      try {
        const created = await createApplication(config, draft);
        const now = formatNowTimestamp();
        setApplications((prev) => [created, ...prev]);
        setLastSyncedAt(now);
        setSyncStatus('idle');
        pushToast('success', 'Guardado en Google Sheets', `${created.empresa} — ${created.puesto}`);
        return created;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'No se pudo crear la postulación.';
        setSyncStatus('error');
        setErrorMessage(msg);
        pushToast('error', 'No se pudo guardar', msg);
        return null;
      }
    },
    [config, isDemoMode, pushToast],
  );

  const editApplication = useCallback(
    async (id: string, patch: Partial<JobApplicationDraft>): Promise<JobApplication | null> => {
      if (isDemoMode || !config) {
        if (!isDemoMode) return null;
        const target = applicationsRef.current.find((item) => item.id === id);
        if (!target) return null;
        const updatedItem: JobApplication = {
          ...target,
          ...patch,
          id: target.id,
          comentariosMentor: target.comentariosMentor,
          ultimaActualizacion: formatNowTimestamp(),
        };
        setApplications((prev) => prev.map((item) => (item.id === id ? updatedItem : item)));
        pushToast('success', 'Actualizado (Demo)', updatedItem.empresa);
        return updatedItem;
      }

      const previousItem = applicationsRef.current.find((item) => item.id === id) ?? null;
      setBusyIds((prev) => ({ ...prev, [id]: true }));
      setApplications((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                ...patch,
                id: item.id,
                comentariosMentor: item.comentariosMentor,
                ultimaActualizacion: formatNowTimestamp(),
              }
            : item,
        ),
      );

      try {
        const saved = await updateApplication(config, id, patch);
        const now = formatNowTimestamp();
        setApplications((prev) => prev.map((item) => (item.id === id ? saved : item)));
        setLastSyncedAt(now);
        setSyncStatus('idle');
        setErrorMessage(null);
        pushToast('success', 'Actualizado en Google Sheets', `${saved.empresa} — ${saved.estado}`);
        return saved;
      } catch (err) {
        if (previousItem) {
          setApplications((prev) => prev.map((item) => (item.id === id ? previousItem : item)));
        }
        const msg = err instanceof Error ? err.message : 'No se pudo actualizar la postulación.';
        setSyncStatus('error');
        setErrorMessage(msg);
        pushToast('error', 'Error al actualizar', msg);
        return null;
      } finally {
        setBusyIds((prev) => {
          const copy = { ...prev };
          delete copy[id];
          return copy;
        });
      }
    },
    [config, isDemoMode, pushToast],
  );

  const removeApplication = useCallback(
    async (id: string): Promise<boolean> => {
      if (isDemoMode || !config) {
        if (!isDemoMode) return false;
        setApplications((prev) => prev.filter((item) => item.id !== id));
        pushToast('info', 'Postulación eliminada (Demo)');
        return true;
      }

      const previousIndex = applicationsRef.current.findIndex((item) => item.id === id);
      const previousItem = previousIndex >= 0 ? applicationsRef.current[previousIndex] : null;
      setBusyIds((prev) => ({ ...prev, [id]: true }));
      setApplications((prev) => prev.filter((item) => item.id !== id));

      try {
        await deleteApplication(config, id);
        const now = formatNowTimestamp();
        setLastSyncedAt(now);
        setSyncStatus('idle');
        pushToast('info', 'Postulación eliminada de Google Sheets');
        return true;
      } catch (err) {
        if (previousItem) {
          setApplications((prev) => {
            if (prev.some((item) => item.id === id)) return prev;
            const copy = [...prev];
            const insertAt = Math.min(Math.max(previousIndex, 0), copy.length);
            copy.splice(insertAt, 0, previousItem);
            return copy;
          });
        }
        const msg = err instanceof Error ? err.message : 'No se pudo eliminar la fila.';
        setSyncStatus('error');
        setErrorMessage(msg);
        pushToast('error', 'Error al eliminar', msg);
        return false;
      } finally {
        setBusyIds((prev) => {
          const copy = { ...prev };
          delete copy[id];
          return copy;
        });
      }
    },
    [config, isDemoMode, pushToast],
  );

  return {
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
  };
}
