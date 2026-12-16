import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

interface ProxyRequestBody {
  gasUrl?: unknown;
  payload?: unknown;
}

function sendJson(res: ServerResponse, statusCode: number, data: Record<string, unknown>) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function readJsonBody(req: IncomingMessage): Promise<ProxyRequestBody> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const maxBytes = 2 * 1024 * 1024; // 2 MB limit

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        reject(new Error('El cuerpo de la petición supera el límite permitido (2 MB).'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? (JSON.parse(raw) as ProxyRequestBody) : {});
      } catch {
        reject(new Error('JSON inválido en la petición al proxy.'));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

function isAllowedGasUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'script.google.com' &&
      /^(\/a\/[^/]+)?\/macros\/s\/[^/]+\/exec$/.test(parsed.pathname)
    );
  } catch {
    return false;
  }
}

function attachGasProxyMiddleware(
  middlewares: { use: (route: string, handler: (req: IncomingMessage, res: ServerResponse) => void) => void },
) {
  middlewares.use('/api/gas-proxy', async (req, res) => {
    if (req.method !== 'POST') {
      sendJson(res, 405, { ok: false, error: 'Método no permitido. Usa POST.' });
      return;
    }

    try {
      const body = await readJsonBody(req);
      const gasUrl = typeof body.gasUrl === 'string' ? body.gasUrl.trim() : '';

      if (!gasUrl || !isAllowedGasUrl(gasUrl)) {
        sendJson(res, 400, {
          ok: false,
          error:
            'URL de Google Apps Script inválida. Debe ser https://script.google.com/macros/s/.../exec',
        });
        return;
      }

      const payload =
        body.payload && typeof body.payload === 'object' ? body.payload : {};

      const upstreamRes = await fetch(gasUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        redirect: 'follow',
        signal: AbortSignal.timeout(25000),
      });

      const responseText = await upstreamRes.text();
      const trimmed = responseText.trim();

      if (trimmed.startsWith('<')) {
        sendJson(res, 502, {
          ok: false,
          error:
            "Google Apps Script devolvió HTML en lugar de JSON. Verifica que la Web App esté desplegada con acceso 'Cualquier persona' (Anyone) y que la URL termine en /exec.",
        });
        return;
      }

      try {
        const parsedJson = JSON.parse(trimmed) as Record<string, unknown>;
        sendJson(res, upstreamRes.ok ? 200 : upstreamRes.status, parsedJson);
      } catch {
        sendJson(res, 502, {
          ok: false,
          error: `Respuesta inesperada de Google Apps Script (HTTP ${upstreamRes.status}).`,
        });
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.name === 'TimeoutError'
            ? 'Tiempo de espera agotado al conectar con Google Apps Script (25s).'
            : error.message
          : 'Error desconocido en el proxy hacia Google Apps Script.';
      sendJson(res, 502, { ok: false, error: message });
    }
  });
}

function gasProxyPlugin(): Plugin {
  return {
    name: 'gas-proxy-plugin',
    configureServer(server) {
      attachGasProxyMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachGasProxyMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), gasProxyPlugin()],
});
