import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The whole app lives under /lilyheaven (customer) and /lilyheaven/admin (admin).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const port = Number(env.VITE_DEV_PORT) || 5173;
  return {
    base: '/lilyheaven/',
    plugins: [react()],
    server: { port, host: true },
    preview: { port },
  };
});
