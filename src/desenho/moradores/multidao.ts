// A gente da cidade desenhada por instâncias: cada parte de cada modelo sai numa chamada só (F17).
import {
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  type Mesh,
  type Object3D,
  Quaternion,
  Vector3,
} from 'three';
import type { ModelName } from '#configuracao/cena/modelos';
import { CROWD } from '#configuracao/moradores/moradores-na-tela';
import { DRAW } from '#configuracao/qualidade/distancia-de-desenho';
import type { ModelStore } from '#desenho/cena/modelos/carregador';

/** O corpo de uma pessoa neste quadro. Ângulos em radianos. */
export interface Body {
  model: ModelName;
  x: number;
  y: number;
  z: number;
  facing: number;
  /** Tamanho: 0,95 a 1,05, para não parecer cópia. */
  scale: number;
  /** Qual dos tons de roupa. */
  tone: number;
  breathe: number;
  head: number;
  armL: number;
  armR: number;
  legL: number;
  legR: number;
  /** Braços abertos para os lados, para aparecerem quando sobem. */
  splay: number;
}

export const restingBody = (model: ModelName, seat: number): Body => ({
  model,
  x: 0,
  y: 0,
  z: 0,
  facing: 0,
  scale: 0.95 + ((seat * 7) % 11) / 100,
  tone: seat % CROWD.tones.length,
  breathe: 1,
  head: 0,
  armL: 0,
  armR: 0,
  legL: 0,
  legR: 0,
  splay: 0,
});

interface Kind {
  template: Object3D;
  parts: { source: Mesh; mesh: InstancedMesh }[];
  count: number;
}

const matrix = new Matrix4();
const root = new Matrix4();
const turn = new Quaternion();
const up = new Vector3(0, 1, 0);
const at = new Vector3();
const size = new Vector3();
const tint = new Color();

function createKind(group: Group, models: ModelStore, name: ModelName): Kind {
  const template = models.getLightModel(name).clone();
  const parts: Kind['parts'] = [];
  template.traverse((node) => {
    const source = node as Mesh;
    if (!source.isMesh) return;
    const mesh = new InstancedMesh(source.geometry, source.material, CROWD.seats);
    mesh.frustumCulled = false;
    mesh.count = 0;
    // Gente não aparece na água suja: o reflexo dela custava uma chamada por parte (F43).
    mesh.layers.set(DRAW.unreflectedLayer);
    group.add(mesh);
    parts.push({ source, mesh });
  });
  return { template, parts, count: 0 };
}

function pose(kind: Kind, body: Body): void {
  const rotate = (name: string, angle: number): void => {
    const part = kind.template.getObjectByName(name);
    if (!part) return;
    if (name === 'head') part.rotation.y = angle;
    else part.rotation.x = angle;
  };
  rotate('head', body.head);
  rotate('arm-l', body.armL);
  rotate('arm-r', body.armR);
  rotate('leg-l', body.legL);
  rotate('leg-r', body.legR);
  const armL = kind.template.getObjectByName('arm-l');
  const armR = kind.template.getObjectByName('arm-r');
  if (armL) armL.rotation.z = -body.splay;
  if (armR) armR.rotation.z = body.splay;
  kind.template.updateMatrixWorld(true);
}

export function createCrowd(scene: Object3D, models: ModelStore, names: readonly ModelName[]) {
  const group = new Group();
  group.name = 'crowd';
  scene.add(group);
  const kinds = new Map(names.map((name) => [name, createKind(group, models, name)]));
  return {
    /** Começa um quadro: ninguém desenhado ainda. */
    clear(): void {
      for (const kind of kinds.values()) kind.count = 0;
    },
    add(body: Body): void {
      const kind = kinds.get(body.model);
      if (!kind || kind.count >= CROWD.seats) return;
      pose(kind, body);
      turn.setFromAxisAngle(up, body.facing);
      size.set(body.scale, body.scale * body.breathe, body.scale);
      root.compose(at.set(body.x, body.y, body.z), turn, size);
      tint.setHex(CROWD.tones[body.tone] ?? 0xffffff);
      for (const { source, mesh } of kind.parts) {
        mesh.setMatrixAt(kind.count, matrix.multiplyMatrices(root, source.matrixWorld));
        mesh.setColorAt(kind.count, tint);
      }
      kind.count++;
    },
    commit(): void {
      for (const kind of kinds.values()) {
        for (const { mesh } of kind.parts) {
          mesh.count = kind.count;
          mesh.visible = kind.count > 0;
          mesh.instanceMatrix.needsUpdate = true;
          if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        }
      }
    },
  };
}
