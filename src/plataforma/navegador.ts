import type { Platform } from '#plataforma/plataforma';

const PREFIX = 'bueiro.';

/** `prefix`: outra gaveta, para uma partida de desenvolvimento não tocar na da pessoa. */
export function createWebPlatform(prefix = PREFIX): Platform {
  // O programa de PC é o Electron: fechar a janela encerra o jogo.
  const desktop = navigator.userAgent.includes('Electron');
  return {
    quit: desktop ? () => window.close() : null,
    async read(key) {
      return localStorage.getItem(prefix + key);
    },
    async write(key, value) {
      localStorage.setItem(prefix + key, value);
    },
    async unlockAchievement() {},
    async remove(key) {
      localStorage.removeItem(prefix + key);
    },
  };
}
