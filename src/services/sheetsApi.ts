import type {
  JobApplication,
  JobApplicationDraft,
  PingResult,
  SheetConfig,
} from '../types/application';

interface GasBaseResponse {
  ok: boolean;
  error?: string;
  code?: string;
}

interface ListResponse extends GasBaseResponse {
  data?: JobApplication[];
  serverTime?: string;
}

interface MutationResponse extends GasBaseResponse {
  data?: JobApplication;
}

interface DeleteResponse extends GasBaseResponse {
  deletedId?: string;
}

async function callGas<T extends GasBaseResponse>(
  config: SheetConfig,
  action: string,
  extra: Record<string, unknown> = {},
): Promise<T> {
  const response = await fetch('/api/gas-proxy', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      gasUrl: config.gasUrl.trim(),
      payload: {
        action,
        spreadsheetId: config.spreadsheetId.trim(),
        sheetName: config.sheetName.trim() || 'Aplicaciones',
        apiToken: config.apiToken.trim(),
        ...extra,
      },
    }),
  });

  const data = (await response.json()) as T;
  if (!response.ok || !data.ok) {
    throw new Error(data.error || `Error de comunicación con Google Sheets (HTTP ${response.status}).`);
  }
  return data;
}

export async function pingSheet(config: SheetConfig): Promise<PingResult> {
  return callGas<PingResult>(config, 'ping');
}

export async function listApplications(config: SheetConfig): Promise<JobApplication[]> {
  const res = await callGas<ListResponse>(config, 'list');
  return Array.isArray(res.data) ? res.data : [];
}

export async function createApplication(
  config: SheetConfig,
  data: JobApplicationDraft,
): Promise<JobApplication> {
  const res = await callGas<MutationResponse>(config, 'create', { data });
  if (!res.data) {
    throw new Error('Apps Script no devolvió la postulación creada.');
  }
  return res.data;
}

export async function updateApplication(
  config: SheetConfig,
  id: string,
  data: Partial<JobApplicationDraft>,
): Promise<JobApplication> {
  const res = await callGas<MutationResponse>(config, 'update', { id, data });
  if (!res.data) {
    throw new Error('Apps Script no devolvió la postulación actualizada.');
  }
  return res.data;
}

export async function deleteApplication(config: SheetConfig, id: string): Promise<string> {
  const res = await callGas<DeleteResponse>(config, 'delete', { id });
  return res.deletedId || id;
}
