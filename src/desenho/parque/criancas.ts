// Uma criança em cada brinquedo montado, mexendo junto com ele, quando o parque está meio limpo.
import type { Group, Object3D } from 'three';
import { RESIDENTS_VIEW } from '#configuracao/moradores/moradores-na-tela';
import { TOY_MOTION } from '#configuracao/parque/movimento-dos-brinquedos';
import { KIDS_AT_PLAY } from '#configuracao/parque/vida-do-parque';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import {
  seesawLift,
  slidePath,
  swingAngle,
  toyRule,
  toyWorld,
} from '#regras/parque/movimento-dos-brinquedos';
import type { GameState } from '#regras/partida/estado';
import { regionData } from '#regras/regioes/dados-da-regiao';

const { swing, seesaw, slide } = TOY_MOTION;

interface Pose {
  x: number;
  y: number;
  z: number;
  lean: number;
  sitting: boolean;
}

/** Onde a criança está em cada brinquedo, nas medidas do modelo. */
const PLAY: Record<string, ((seconds: number) => Pose) | undefined> = {
  [swing.id]: (seconds) => {
    const angle = swingAngle(seconds);
    const seat = swing.pivotMeters - swing.ropeMeters * Math.cos(angle);
    const z = swing.ropeMeters * Math.sin(angle);
    return { x: -swing.seatX, y: seat - KIDS_AT_PLAY.hipMeters, z, lean: -angle, sitting: true };
  },
  [seesaw.id]: (seconds) => {
    const y = KIDS_AT_PLAY.seesawSeatMeters - KIDS_AT_PLAY.hipMeters - seesawLift(seconds);
    return { x: -seesaw.seatX, y, z: 0, lean: 0, sitting: true };
  },
  // Sobe a escada em pé e desce a rampa sentada.
  [slide.id]: (seconds) => {
    const at = seconds % KIDS_AT_PLAY.slideEverySeconds;
    const [z, eye] = slidePath(at);
    const sitting = at >= slide.climbSeconds;
    const drop = sitting ? KIDS_AT_PLAY.slideSitDropMeters : KIDS_AT_PLAY.slideFeetMeters;
    return { x: 0, y: Math.max(0, eye - drop), z, lean: 0, sitting };
  },
};

function sit(model: Object3D, sitting: boolean): void {
  for (const name of ['leg-l', 'leg-r']) {
    const leg = model.getObjectByName(name);
    if (leg) leg.rotation.x = sitting ? RESIDENTS_VIEW.sitLegRadians : 0;
  }
}

export function createParkKids(group: Group, models: ModelStore) {
  const kids: { index: number; id: string; model: Object3D }[] = [];
  for (const [index, rule] of regionData('park').repairs.entries()) {
    const id = rule.slotId ?? '';
    if (!PLAY[id]) continue;
    const model = models.getLightModel(KIDS_AT_PLAY.model).clone();
    model.rotation.order = 'YXZ';
    model.visible = false;
    group.add(model);
    kids.push({ index, id, model });
  }
  return (state: GameState, seconds: number): void => {
    const clean = state.areas.filter((area) => area.done).length;
    const crowded = clean >= state.areas.length * KIDS_AT_PLAY.fromCleanShare;
    for (const { index, id, model } of kids) {
      // A pessoa toma o lugar da criança; na gangorra com o Léo, também.
      model.visible =
        crowded && state.revival.repaired[index] === true && state.toys.ride?.id !== id;
      const pose = PLAY[id];
      if (!model.visible || !pose) continue;
      const spot = pose(seconds);
      sit(model, spot.sitting);
      const at = toyWorld(id, spot);
      model.position.set(at.x, at.y, at.z);
      const turn = toyRule(id)?.rotationY ?? 0;
      model.rotation.set(spot.lean, id === seesaw.id ? turn + Math.PI / 2 : turn, 0);
    }
  };
}
