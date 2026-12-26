import type { Game } from '#aplicacao/ciclo/jogo';
import { ACHIEVEMENTS, type AchievementCode } from '#configuracao/conquistas/conquistas';
import { type Platform, writeSafely } from '#plataforma/plataforma';
import { findAchievements, getAchievementShare } from '#regras/conquistas/conquistas';

export const ACHIEVEMENTS_KEY = 'achievements';

/** Guarda as conquistas fora da partida e avisa quando sai uma nova. */
export function keepAchievements(
  game: Game,
  platform: Platform,
  saved: readonly string[],
  announce: (code: AchievementCode, done: number) => void,
) {
  // Um código que saiu do jogo não pode contar no "5 de 19".
  const known = new Set<string>(ACHIEVEMENTS.map(({ code }) => code));
  const unlocked = new Set<string>(saved.filter((code) => known.has(code)));

  const unlock = (codes: AchievementCode[]): void => {
    if (codes.length === 0) return;
    for (const code of codes) {
      unlocked.add(code);
      announce(code, unlocked.size);
      platform.unlockAchievement(code).catch((error: unknown) => console.warn(error));
    }
    writeSafely(platform, ACHIEVEMENTS_KEY, JSON.stringify([...unlocked])).catch((error: unknown) =>
      console.warn(error),
    );
  };

  // O que uma partida antiga já cumpriu, antes de haver conquistas.
  unlock(findAchievements(game.state, unlocked));
  game.bus.subscribe((event) => unlock(findAchievements(game.state, unlocked, [event])));
  return {
    list: () =>
      ACHIEVEMENTS.map(({ code, condition }) => {
        const done = unlocked.has(code);
        return { code, done, share: done ? 1 : getAchievementShare(condition, game.state) };
      }),
  };
}

export type AchievementList = ReturnType<ReturnType<typeof keepAchievements>['list']>;
