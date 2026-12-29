import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ERP_DIR = path.join(__dirname, 'erp');
const ERP_HOST = '127.0.0.1';

function checkErpHttp(port) {
  return new Promise((resolve) => {
    const req = http.get(
      { host: ERP_HOST, port, path: '/api/dashboard', timeout: 500 },
      (res) => {
        const ct = res.headers['content-type'] || '';
        res.resume();
        resolve(res.statusCode === 200 && ct.includes('application/json'));
      }
    );
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    req.on('error', () => resolve(false));
  });
}

function canListen(port) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once('error', () => resolve(false));
    srv.listen(port, ERP_HOST, () => {
      srv.close(() => resolve(true));
    });
  });
}

async function pickErpPort(startPort = 3456) {
  for (let p = startPort; p < startPort + 20; p++) {
    if (await canListen(p)) return p;
  }
  return 0;
}

async function ensureErpServer() {
  if (await checkErpHttp(3456)) {
    return { port: 3456, child: null };
  }

  const port = await pickErpPort(3456);
  const child = spawn(process.execPath, ['--no-warnings', 'server.js'], {
    cwd: ERP_DIR,
    env: { ...process.env, PORT: String(port), HOST: ERP_HOST },
    stdio: 'inherit',
  });

  // Wait briefly until ERP HTTP endpoint is ready before Vite serves requests
  for (let i = 0; i < 20; i++) {
    if (await checkErpHttp(port)) break;
    await new Promise((r) => setTimeout(r, 150));
  }

  return { port, child };
}

export default defineConfig(async ({ command }) => {
  let erpTarget = `http://${ERP_HOST}:3456`;
  let erpChild = null;

  if (command === 'serve') {
    const erpInfo = await ensureErpServer();
    erpTarget = `http://${ERP_HOST}:${erpInfo.port}`;
    erpChild = erpInfo.child;
  }

  const erpLifecyclePlugin = {
    name: 'sva-erp-lifecycle',
    configureServer(server) {
      if (erpChild && server.httpServer) {
        server.httpServer.once('close', () => {
          if (erpChild && !erpChild.killed) {
            erpChild.kill();
            erpChild = null;
          }
        });
      }
    },
    configurePreviewServer(server) {
      if (erpChild && server.httpServer) {
        server.httpServer.once('close', () => {
          if (erpChild && !erpChild.killed) {
            erpChild.kill();
            erpChild = null;
          }
        });
      }
    },
  };

  return {
    plugins: [react(), erpLifecyclePlugin],
    server: {
      proxy: {
        '/api': {
          target: erpTarget,
          changeOrigin: true,
        },
        '/erp': {
          target: erpTarget,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/erp/, '') || '/',
        },
      },
    },
    preview: {
      proxy: {
        '/api': {
          target: erpTarget,
          changeOrigin: true,
        },
        '/erp': {
          target: erpTarget,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/erp/, '') || '/',
        },
      },
    },
  };
});
