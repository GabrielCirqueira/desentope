// A espuma nas bordas da faixa do Escovão, do nível 15 em diante: ela é o quanto a faixa cresceu.
import {
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { MILESTONES } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { FLOOR_TOOL_VIEW } from '#configuracao/lixo/sensacao-da-puxada';
import { getFloorTool } from '#regras/lodo/escovao';
import type { GameState } from '#regras/partida/estado';

const FOAM = FLOOR_TOOL_VIEW.foam;
const matrix = new Matrix4();
const position = new Vector3();
const size = new Vector3();
const upright = new Quaternion();

/** Um número fixo entre 0 e 1 para cada bolha, sem sorteio a cada quadro. */
const noise = (index: number): number => {
  const value = Math.sin(index * 127.1) * 43758.5453;
  return value - Math.floor(value);
};

export function createEdgeFoam(scene: Scene) {
  const count = FOAM.perSide * 2;
  const material = new MeshLambertMaterial({ color: FOAM.color });
  const mesh = new InstancedMesh(new IcosahedronGeometry(1, 1), material, count);
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  let time = 0;

  return {
    hide(): void {
      mesh.visible = false;
    },
    update(state: GameState, dtSeconds: number): void {
      const { spread, x, y, z } = state.floorTool;
      mesh.visible = spread > 0;
      if (spread <= 0) return;
      time += dtSeconds;
      const { yaw } = state.player;
      const half = getFloorTool(state).widthMeters / 2;
      const band = MILESTONES.scrubber.spreadMeters * spread;
      for (let i = 0; i < count; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const across = side * (half + noise(i) * band);
        const along = (noise(i + count) - 0.5) * FOAM.lengthMeters;
        position.set(
          x + Math.cos(yaw) * across + Math.sin(yaw) * along,
          y + FOAM.bubbleMeters * 0.3,
          z - Math.sin(yaw) * across + Math.cos(yaw) * along,
        );
        const boil = 0.65 + 0.35 * Math.sin(time * FOAM.boilRadiansPerSecond + i * 1.9);
        size.setScalar(FOAM.bubbleMeters * boil * spread * (0.5 + noise(i + 7) * 0.5));
        mesh.setMatrixAt(i, matrix.compose(position, upright, size));
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
