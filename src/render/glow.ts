// "Reduzir brilhos": a cena guarda quanto sobra de cada brilho, e quem pisca pergunta.
import type { Scene } from 'three';

export function setGlow(scene: Scene, scale: number): void {
  scene.userData.glow = scale;
}

/** 1 é o normal. */
export function getGlow(scene: Scene): number {
  const scale: unknown = scene.userData.glow;
  return typeof scale === 'number' ? scale : 1;
}
