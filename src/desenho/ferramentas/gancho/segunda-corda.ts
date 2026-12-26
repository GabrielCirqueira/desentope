// Gancho 20: a segunda corda, até o outro objeto grande preso, com a garra dela.
import { type Object3D, type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { HOOK_VIEW } from '#configuracao/ferramentas/gancho/gancho-na-tela';
import { createRope } from '#desenho/ferramentas/gancho/corda';
import { anchorOf } from '#desenho/ferramentas/gancho/gancho-lancado';
import type { GameState } from '#regras/partida/estado';

const UP = new Vector3(0, 1, 0);
const back = new Vector3();

export function createHookPair(scene: Scene, camera: PerspectiveCamera, source: Object3D) {
  const rope = createRope(scene);
  const claw = source.clone();
  claw.scale.setScalar(HOOK_VIEW.clawScale);
  claw.visible = false;
  scene.add(claw);

  const hide = (): void => {
    rope.setVisible(false);
    claw.visible = false;
  };

  return {
    hide,
    update(state: GameState, from: Vector3): void {
      const index = state.hook.stage === 'stuck' ? state.hook.partner : -1;
      if ((state.targets[index]?.piecesLeft ?? 0) <= 0) {
        hide();
        return;
      }
      rope.setVisible(true);
      claw.visible = true;
      anchorOf(state, camera, claw.position, index);
      for (const [i, point] of rope.points.entries()) {
        point.lerpVectors(from, claw.position, i / (rope.points.length - 1));
      }
      back.subVectors(from, claw.position).normalize();
      claw.quaternion.setFromUnitVectors(UP, back);
      rope.refresh();
    },
  };
}
