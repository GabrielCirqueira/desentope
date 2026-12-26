// Os portões da praça: perto deles, o E abre a região (pagando) ou entra nela.
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

export const USO_DO_PORTAO = {
  alcanceEmMetros: 3,
  segurarPorSegundos: 1.2,
  /** Chegando a esta distância, a região começa a carregar. */
  carregarAntesEmMetros: 15,
} as const;

export interface PortaoDaPraca {
  destino: IdDaRegiao;
  x: number;
  z: number;
  /** Para onde a grade olha: para fora da praça. */
  giroY: number;
}

/** A feira fica a leste e o parque a oeste, no meio de cada calçada. */
export const PORTOES_DA_PRACA: readonly PortaoDaPraca[] = [
  { destino: 'market', x: 23.5, z: 0, giroY: Math.PI / 2 },
  { destino: 'park', x: -23.5, z: 0, giroY: -Math.PI / 2 },
];
