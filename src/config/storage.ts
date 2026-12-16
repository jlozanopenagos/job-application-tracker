import type { JobApplication, SheetConfig } from '../types/application';

const CONFIG_KEY = 'job_tracker_config_v1';
const CACHE_KEY = 'job_tracker_cache_v1';
const DEMO_KEY = 'job_tracker_demo_v1';

export interface CachedApplications {
  items: JobApplication[];
  lastSyncedAt: string | null;
}

export function loadSheetConfig(): SheetConfig | null {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SheetConfig>;
    if (!parsed.gasUrl || !parsed.spreadsheetId) return null;
    return {
      gasUrl: parsed.gasUrl,
      sheetInput: parsed.sheetInput || parsed.spreadsheetId,
      spreadsheetId: parsed.spreadsheetId,
      sheetName: parsed.sheetName || 'Aplicaciones',
      apiToken: parsed.apiToken || '',
    };
  } catch {
    return null;
  }
}

export function saveSheetConfig(config: SheetConfig): void {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export function clearSheetConfig(): void {
  localStorage.removeItem(CONFIG_KEY);
}

export function loadCachedApplications(): CachedApplications {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return { items: [], lastSyncedAt: null };
    const parsed = JSON.parse(raw) as Partial<CachedApplications>;
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
    };
  } catch {
    return { items: [], lastSyncedAt: null };
  }
}

export function saveCachedApplications(items: JobApplication[], lastSyncedAt: string): void {
  localStorage.setItem(CACHE_KEY, JSON.stringify({ items, lastSyncedAt }));
}

export function clearCachedApplications(): void {
  localStorage.removeItem(CACHE_KEY);
}

export function loadDemoApplications(): JobApplication[] | null {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as JobApplication[]) : null;
  } catch {
    return null;
  }
}

export function saveDemoApplications(items: JobApplication[]): void {
  localStorage.setItem(DEMO_KEY, JSON.stringify(items));
}

export function clearDemoApplications(): void {
  localStorage.removeItem(DEMO_KEY);
}
