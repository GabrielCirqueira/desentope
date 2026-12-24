import { HUD } from '../../config/hud';
import { INTERACTIONS } from '../../config/interactions';
import { getFreeSpace } from '../../sim/backpack';
import type { GameState } from '../../sim/state';
import { getStats } from '../../sim/stats';
import { createElement } from './dom';

const DEGREES = 180 / Math.PI;

/** Com a mochila cheia há um tempo e a caçamba fora da frente, uma seta aponta a mais perto. */
export function createCompassArrow(parent: HTMLElement) {
  const arrow = createElement(parent, 'hud-arrow');
  arrow.hidden = true;
  let last = Number.NaN;
  let fullSince = -1;
  return {
    update(state: GameState): void {
      const full = getFreeSpace(state, getStats(state.levels).capacity) === 0;
      const { player } = state;
      if (!full) fullSince = -1;
      else if (fullSince < 0) fullSince = state.playSeconds;
      const away = (spot: { x: number; z: number }) =>
        Math.hypot(spot.x - player.x, spot.z - player.z);
      const { dumpster, dumpsterNorth } = INTERACTIONS;
      const spot = away(dumpster) < away(dumpsterNorth) ? dumpster : dumpsterNorth;
      const dx = spot.x - player.x;
      const dz = spot.z - player.z;
      // O yaw 0 olha para -Z; a seta gira para a direita (positivo) ou para a esquerda.
      const toward = Math.atan2(-dx, -dz);
      let relative = (toward - player.yaw) * DEGREES;
      relative = ((((relative + 180) % 360) + 360) % 360) - 180;
      const late = full && state.playSeconds - fullSince >= HUD.arrowDelaySeconds;
      const show = late && Math.abs(relative) > HUD.arrowOffscreenDegrees;
      arrow.hidden = !show;
      if (!show || Math.abs(relative - last) < 1) return;
      last = relative;
      // Positivo: a caçamba está à esquerda de quem olha.
      arrow.style.transform = `translateX(-50%) rotate(${-relative}deg)`;
    },
  };
}
