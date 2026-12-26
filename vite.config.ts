// Como o jogo é servido em desenvolvimento, montado para distribuir e jogado pelo robô (Vitest).
import { defineConfig } from 'vitest/config';
import { GAME_PORT, PREVIEW_PORT } from './scripts/comum/porta.ts';
import { packOnlyUsed } from './scripts/montar/pacote-enxuto.ts';

export default defineConfig({
  // Caminhos relativos: o mesmo pacote abre no navegador, no Electron e no Capacitor.
  base: './',
  plugins: [packOnlyUsed()],
  // Fora da porta padrão do Vite (5173), que outros projetos usam.
  server: { port: GAME_PORT, strictPort: true },
  preview: { port: PREVIEW_PORT, strictPort: true },
  build: {
    target: 'es2022',
    sourcemap: true,
  },
  test: {
    include: ['testes/**/*.test.ts'],
    environment: 'node',
  },
});
