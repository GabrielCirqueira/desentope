// Como o jogo é servido em desenvolvimento, montado para distribuir e jogado pelo robô (Vitest).
import { defineConfig } from 'vitest/config';
import { PORTA_DA_PREVIA, PORTA_DO_JOGO } from './scripts/comum/porta.ts';
import { empacotarUsadoSo } from './scripts/montar/pacote-enxuto.ts';

export default defineConfig({
  // Caminhos relativos: o mesmo pacote abre no navegador, no Electron e no Capacitor.
  base: './',
  plugins: [empacotarUsadoSo()],
  // Fora da porta padrão do Vite (5173), que outros projetos usam.
  server: { port: PORTA_DO_JOGO, strictPort: true },
  preview: { port: PORTA_DA_PREVIA, strictPort: true },
  build: {
    target: 'es2022',
    sourcemap: true,
  },
  test: {
    include: ['testes/**/*.test.ts'],
    environment: 'node',
  },
});
