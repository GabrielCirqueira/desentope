// O peso da ferramenta: ela chega atrasada na curva, inclina e, no lodo grosso, se arrasta.
import type { Object3D } from 'three';
import { FLOOR_TOOL_VIEW as VIEW } from '#configuracao/lixo/sensacao-da-puxada';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { getThicknessAt } from '#regras/lodo/lodo';
import type { GameState } from '#regras/partida/estado';

const turn = (radians: number) => Math.atan2(Math.sin(radians), Math.cos(radians));

export function createToolLag() {
  let shownYaw: number | null = null;
  /** Põe a cabeça no lugar dela; `spin` é o giro da troca de ferramenta. */
  return (head: Object3D, state: GameState, spin: number, dtSeconds: number): void => {
    const { player, floorTool: tool } = state;
    const thick =
      tool.wiping && getThicknessAt(state.sludge, tool.x, tool.z) > getStatsOf(state).strength;
    const follow = VIEW.turnFollowPerSecond * (thick ? VIEW.thickFollowFactor : 1);
    shownYaw ??= player.yaw;
    shownYaw += turn(player.yaw - shownYaw) * Math.min(1, follow * dtSeconds);
    const lag = turn(shownYaw - player.yaw);
    const x = tool.x - player.x;
    const z = tool.z - player.z;
    const shake = thick ? (Math.random() - 0.5) * VIEW.thickShakeMeters : 0;
    head.position.x = player.x + x * Math.cos(lag) + z * Math.sin(lag) + shake;
    head.position.z = player.z - x * Math.sin(lag) + z * Math.cos(lag) + shake;
    const tilt = lag * VIEW.tiltPerRadian;
    const roll = Math.max(-VIEW.maxTiltRadians, Math.min(VIEW.maxTiltRadians, tilt));
    head.rotation.set(0, player.yaw + lag + spin, roll, 'YXZ');
  };
}
