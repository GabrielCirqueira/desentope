import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Caminhos relativos: o mesmo pacote abre no navegador, no Electron e no Capacitor.
  base: './',
  // Fora da porta padrão do Vite (5173), que outros projetos usam.
  server: { port: 5280, strictPort: true },
  preview: { port: 5281, strictPort: true },
  build: {
    target: 'es2022',
    sourcemap: true,
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
