// Uma barraca sendo montada: o corte horizontal que sobe, o esticão da lona e a mercadoria caindo.
// Cada barraca tem a sua cópia do material, com o plano de corte desde o começo: assim o programa
// compila na carga, e não no meio da partida.
import {
  Box3,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  Plane,
  SphereGeometry,
  Vector3,
} from 'three';
import { STALL_BUILD } from '#configuracao/feira/montagem-da-barraca';

const size = new Vector3();
const at = new Matrix4();

export interface StallBuild {
  /** `seconds` desde o começo da montagem; `seconds >= STALL_BUILD.seconds` é montada. */
  pose(seconds: number): void;
  dispose(): void;
}

function cutHeight(seconds: number): number {
  let from = 0;
  let base = 0;
  for (const { untilSeconds, cutMeters } of STALL_BUILD.steps) {
    if (seconds < untilSeconds) {
      return base + ((seconds - from) / (untilSeconds - from)) * (cutMeters - base);
    }
    from = untilSeconds;
    base = cutMeters;
  }
  return STALL_BUILD.openMeters;
}

export function clip(model: Object3D, plane: Plane): Material[] {
  const copies = new Map<Material, Material>();
  model.traverse((object) => {
    if (!(object instanceof Mesh) || Array.isArray(object.material)) return;
    const copy = copies.get(object.material) ?? object.material.clone();
    copy.clippingPlanes = [plane];
    copies.set(object.material, copy);
    object.material = copy;
  });
  return [...copies.values()];
}

/** A mercadoria de cada tipo de barraca, numa instância só, filha da barraca. */
function addGoods(model: Object3D, name: string): InstancedMesh | null {
  const { colors, count, radiusMeters, spreadMeters, topShare } = STALL_BUILD.goods;
  const color = (colors as Record<string, number | undefined>)[name];
  if (color === undefined) return null;
  new Box3().setFromObject(model).getSize(size);
  const goods = new InstancedMesh(
    new SphereGeometry(radiusMeters, 8, 6),
    new MeshBasicMaterial({ color }),
    count,
  );
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const ring = i % 2 === 0 ? 1 : 0.5;
    const x = Math.cos(angle) * spreadMeters * ring;
    const z = Math.sin(angle) * spreadMeters * ring;
    goods.setMatrixAt(i, at.makeTranslation(x, size.y * topShare, z));
  }
  model.add(goods);
  return goods;
}

export function createStallBuild(model: Object3D, name: string, groundY: number): StallBuild {
  // Guarda o que ficar abaixo da altura `constant` (no mundo).
  const plane = new Plane(new Vector3(0, -1, 0), groundY + STALL_BUILD.openMeters);
  const materials = clip(model, plane);
  const goods = addGoods(model, name);
  return {
    pose(seconds) {
      plane.constant = groundY + cutHeight(seconds);
      const { fromSeconds, toSeconds, share } = STALL_BUILD.stretch;
      const part = (seconds - fromSeconds) / (toSeconds - fromSeconds);
      model.scale.y = part > 0 && part < 1 ? 1 + Math.sin(part * Math.PI) * share : 1;
      if (!goods) return;
      const drop = STALL_BUILD.goods;
      const fall = (seconds - drop.fromSeconds) / (STALL_BUILD.seconds - drop.fromSeconds);
      goods.visible = fall > 0;
      goods.position.y = drop.dropMeters * Math.max(0, 1 - Math.min(1, fall)) ** 2;
    },
    dispose() {
      for (const material of materials) material.dispose();
      if (!goods) return;
      (goods.material as Material).dispose();
      goods.dispose();
    },
  };
}
