import type { Platform } from './platform';

const PREFIX = 'bueiro.';

export function createWebPlatform(): Platform {
  // O programa de PC é o Electron: fechar a janela encerra o jogo.
  const desktop = navigator.userAgent.includes('Electron');
  return {
    quit: desktop ? () => window.close() : null,
    async read(key) {
      return localStorage.getItem(PREFIX + key);
    },
    async write(key, value) {
      localStorage.setItem(PREFIX + key, value);
    },
    async unlockAchievement() {},
    async remove(key) {
      localStorage.removeItem(PREFIX + key);
    },
  };
}
