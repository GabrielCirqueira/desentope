// As latinhas da máquina de bebida (F28): soltos guardados no fim da lista, já contados como
// catados, que voltam ao chão quando a máquina sai.
import { VENDING_CANS } from '../config/big-show';
import { TARGET_RULES } from '../config/targets';
import { regionData } from './region-data';
import type { GameState } from './state';
import { relocate } from './target-grid';
import type { Target } from './targets';

/** Na criação da região: cinco soltos dormindo dentro de cada máquina. */
export function addDormantCans(targets: Target[]): void {
  for (const machine of targets.filter((target) => target.model === VENDING_CANS.machine)) {
    for (let i = 0; i < VENDING_CANS.count; i++) {
      targets.push({
        ...machine,
        index: targets.length,
        kind: 'loose',
        model: VENDING_CANS.model,
        floats: true,
        piecesLeft: 0,
        pieces: 1,
        damage: 0,
      });
    }
  }
}

export function spillCans(state: GameState, machine: Target): void {
  const area = state.areas[machine.area];
  if (!area) return;
  const ground = regionData(state.region).ground;
  const sleeping = state.targets.filter(
    (t) => t.kind === 'loose' && t.piecesLeft === 0 && t.x === machine.x && t.z === machine.z,
  );
  for (const [i, can] of sleeping.entries()) {
    const angle = (i / sleeping.length) * Math.PI * 2;
    const x = machine.x + Math.cos(angle) * VENDING_CANS.ringMeters;
    const z = machine.z + Math.sin(angle) * VENDING_CANS.ringMeters;
    const y = ground.heightAt(x, z);
    const [fromX, fromZ] = [can.x, can.z];
    // Fora do chão (parede, borda), a latinha cai onde a máquina estava.
    can.x = y === null ? machine.x : x;
    can.z = y === null ? machine.z : z;
    can.y = y ?? machine.y;
    can.piecesLeft = 1;
    relocate(state.targets, can, fromX, fromZ);
    area.targetsLeft += 1;
    area.piecesLeft += TARGET_RULES.loose.weight;
  }
}
