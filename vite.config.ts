import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

interface DevHttpReq {
  method?: string;
  url?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: unknown;
  on: (event: string, listener: (chunk?: unknown) => void) => void;
}

function readRequestBody(req: DevHttpReq): Promise<string> {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => {
      body += typeof chunk === 'string' ? chunk : String(chunk ?? '');
    });
    req.on('end', () => resolve(body));
  });
}

function localTtsDevPlugin(): Plugin {
  return {
    name: 'local-tts-dev-middleware',
    configureServer(server) {
      server.middlewares.use('/api/tts', async (rawReq, res) => {
        const req = rawReq as unknown as DevHttpReq;
        const mod = await import('./api/tts.js');
        const handler = mod.default;

        if (req.method === 'POST') {
          const raw = await readRequestBody(req);
          try {
            req.body = raw ? JSON.parse(raw) : {};
          } catch {
            req.body = {};
          }
        }
        await handler(req, res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localTtsDevPlugin()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});
