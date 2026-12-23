import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Caminhos relativos: o mesmo pacote abre no navegador, no Electron e no Capacitor.
  base: './',
  build: {
    target: 'es2022',
    sourcemap: true,
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    // Sai no tópico 1, quando existir o primeiro teste.
    passWithNoTests: true,
  },
});
