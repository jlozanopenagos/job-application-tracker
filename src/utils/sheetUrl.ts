/**
 * Extrae el spreadsheetId desde una URL completa de Google Sheets o valida un ID directo.
 */
export function parseSpreadsheetId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }

  // Si pegaron solo el ID del documento
  if (/^[a-zA-Z0-9-_]{15,}$/.test(trimmed)) {
    return trimmed;
  }

  return '';
}

export function buildSpreadsheetUrl(spreadsheetId: string): string {
  if (!spreadsheetId.trim()) return '';
  return `https://docs.google.com/spreadsheets/d/${spreadsheetId.trim()}/edit`;
}

export function isValidGasUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'script.google.com' &&
      /^(\/a\/[^/]+)?\/macros\/s\/[^/]+\/exec$/.test(parsed.pathname)
    );
  } catch {
    return false;
  }
}

export function isSafeExternalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
