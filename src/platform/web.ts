import type { Platform } from './platform';

const PREFIX = 'bueiro.';

export function createWebPlatform(): Platform {
  return {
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
