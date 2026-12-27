// Os portões da praça que levam à feira e ao parque.
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

/** O portão da praça para cada região: perto dele, o E abre (paga) ou entra. */
export const PORTAL = {
  alcanceEmMetros: 3,
  /** Dentro da região, a volta só aparece bem perto e olhando para a grade. */
  voltaEmMetros: 2,
  /** Cosseno do maior desvio do olhar que ainda conta como olhar para a grade. */
  olharParaGrade: 0.6,
  /** "Ir para a Feira" põe a pessoa a esta distância da grade, de frente. */
  verAbrirEmMetros: 4.5,
  seguradaEmSegundos: 1.2,
  metrosParaCarregarAntes: 15,
} as const;

export interface Portal {
  to: IdDaRegiao;
  x: number;
  z: number;
  /** Para onde a grade olha: para fora da praça. */
  rotationY: number;
}

/** A feira fica a leste e o parque a oeste, no meio de cada calçada. */
export const PORTAIS_DA_PRACA: readonly Portal[] = [
  { to: 'market', x: 23.5, z: 0, rotationY: Math.PI / 2 },
  { to: 'park', x: -23.5, z: 0, rotationY: -Math.PI / 2 },
];
