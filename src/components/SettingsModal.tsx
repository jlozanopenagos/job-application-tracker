import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  ShieldCheck,
  ShieldOff,
  Unplug,
  X,
} from 'lucide-react';
import { pingSheet } from '../services/sheetsApi';
import type { PingResult, SheetConfig } from '../types/application';
import { isValidGasUrl, parseSpreadsheetId } from '../utils/sheetUrl';

interface SettingsModalProps {
  isOpen: boolean;
  currentConfig: SheetConfig | null;
  onClose: () => void;
  onSave: (config: SheetConfig) => Promise<void>;
  onDisconnect: () => void;
}

export function SettingsModal({
  isOpen,
  currentConfig,
  onClose,
  onSave,
  onDisconnect,
}: SettingsModalProps) {
  const [sheetInput, setSheetInput] = useState('');
  const [gasUrl, setGasUrl] = useState('');
  const [sheetName, setSheetName] = useState('Aplicaciones');
  const [apiToken, setApiToken] = useState('');
  const [showToken, setShowToken] = useState(false);

  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pingResult, setPingResult] = useState<PingResult | null>(null);
  const [testError, setTestError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSheetInput(currentConfig?.sheetInput || currentConfig?.spreadsheetId || '');
      setGasUrl(currentConfig?.gasUrl || '');
      setSheetName(currentConfig?.sheetName || 'Aplicaciones');
      setApiToken(currentConfig?.apiToken || '');
      setPingResult(null);
      setTestError(null);
    }
  }, [isOpen, currentConfig]);

  if (!isOpen) return null;

  const parsedId = parseSpreadsheetId(sheetInput);
  const gasValid = isValidGasUrl(gasUrl);
  const canRun = Boolean(parsedId && gasValid);

  const buildCandidateConfig = (): SheetConfig => ({
    sheetInput: sheetInput.trim(),
    spreadsheetId: parsedId,
    gasUrl: gasUrl.trim(),
    sheetName: sheetName.trim() || 'Aplicaciones',
    apiToken: apiToken.trim(),
  });

  const handleTest = async () => {
    if (!canRun) return;
    setTesting(true);
    setPingResult(null);
    setTestError(null);
    try {
      const result = await pingSheet(buildCandidateConfig());
      setPingResult(result);
    } catch (err) {
      setTestError(err instanceof Error ? err.message : 'No se pudo verificar la conexión.');
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canRun) return;
    setSaving(true);
    setTestError(null);
    try {
      await onSave(buildCandidateConfig());
      onClose();
    } catch (err) {
      setTestError(err instanceof Error ? err.message : 'Error al guardar la configuración.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Conectar Google Sheet
              </h2>
              <p className="text-xs text-slate-500">
                La hoja no se guarda en el código; solo se almacena localmente en tu navegador.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Cerrar configuración"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5 p-6">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              URL o ID del Google Sheet *
            </label>
            <input
              type="text"
              value={sheetInput}
              onChange={(e) => {
                setSheetInput(e.target.value);
                setPingResult(null);
              }}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              required
            />
            {sheetInput.trim() && (
              <p className="mt-1.5 text-xs">
                {parsedId ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    ID detectado: <code className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono">{parsedId}</code>
                  </span>
                ) : (
                  <span className="text-rose-600">
                    No se reconoce un enlace o ID válido de Google Sheets.
                  </span>
                )}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              URL del Web App (Google Apps Script) *
            </label>
            <input
              type="url"
              value={gasUrl}
              onChange={(e) => {
                setGasUrl(e.target.value);
                setPingResult(null);
              }}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              required
            />
            {gasUrl.trim() && !gasValid && (
              <p className="mt-1.5 text-xs text-rose-600">
                Debe ser una URL HTTPS de Apps Script terminada en <code className="font-mono">/exec</code>.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Nombre de la pestaña
              </label>
              <input
                type="text"
                value={sheetName}
                onChange={(e) => {
                  setSheetName(e.target.value);
                  setPingResult(null);
                }}
                placeholder="Aplicaciones"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Nombre de la pestaña inferior (ej. <code className="font-mono">Sheet1</code> o{' '}
                <code className="font-mono">Aplicaciones</code>), no el nombre del archivo.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Token de seguridad (<code className="font-mono text-xs">API_TOKEN</code>)
              </label>
              <div className="relative">
                <input
                  type={showToken ? 'text' : 'password'}
                  value={apiToken}
                  onChange={(e) => {
                    setApiToken(e.target.value);
                    setPingResult(null);
                  }}
                  placeholder="Opcional si activaste API_TOKEN"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowToken((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                  aria-label={showToken ? 'Ocultar token' : 'Mostrar token'}
                >
                  {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Diagnóstico de conexión */}
          {testError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div>
                  <p className="font-medium">No se pudo conectar</p>
                  <p className="mt-0.5 text-xs text-rose-700">{testError}</p>
                </div>
              </div>
            </div>
          )}

          {pingResult && (
            <div className="space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-medium text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>
                    Conectado a &ldquo;{pingResult.spreadsheetName}&rdquo; ({pingResult.rowCount ?? 0} filas)
                  </span>
                </div>
                {pingResult.tokenProtected ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Protegido con token
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                    <ShieldOff className="h-3.5 w-3.5" />
                    Sin API_TOKEN configurado
                  </span>
                )}
              </div>

              <div className="text-xs text-emerald-800">
                Columnas reconocidas:{' '}
                <strong>{pingResult.matchedColumns?.length ?? 0} / 22</strong>
              </div>

              {pingResult.missingColumns && pingResult.missingColumns.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
                  <strong>Columnas no encontradas en la fila 1:</strong>{' '}
                  {pingResult.missingColumns.join(', ')}
                </div>
              )}

              {pingResult.availableSheets && pingResult.availableSheets.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-slate-600">
                  <span>Pestañas detectadas:</span>
                  {pingResult.availableSheets.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setSheetName(tab)}
                      className={`rounded-md border px-2 py-0.5 transition ${
                        tab === sheetName
                          ? 'border-indigo-300 bg-indigo-50 font-medium text-indigo-700'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            ¿Aún no despliegas el script? Sigue los 4 pasos de{' '}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-slate-800">
              apps-script/SETUP.md
            </code>{' '}
            para publicar <code className="rounded bg-white px-1.5 py-0.5 font-mono text-slate-800">Code.gs</code>{' '}
            con tu <code className="rounded bg-white px-1.5 py-0.5 font-mono text-slate-800">API_TOKEN</code>.
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <div>
              {currentConfig && (
                <button
                  type="button"
                  onClick={() => {
                    onDisconnect();
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
                >
                  <Unplug className="h-4 w-4" />
                  Desvincular hoja
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={!canRun || testing}
                onClick={() => void handleTest()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {testing && <Loader2 className="h-4 w-4 animate-spin" />}
                Probar conexión
              </button>

              <button
                type="submit"
                disabled={!canRun || saving}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Guardar y sincronizar
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
