// "Reduzir brilhos": a cena guarda quanto sobra de cada brilho, e quem pisca pergunta.
import type { Scene } from 'three';

export function definirBrilho(cena: Scene, escala: number): void {
  cena.userData.glow = escala;
}

/** 1 é o normal. */
export function pegarBrilho(cena: Scene): number {
  const escala: unknown = cena.userData.glow;
  return typeof escala === 'number' ? escala : 1;
}
