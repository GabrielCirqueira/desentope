// O formato do mapa de uma região.

import type { Mapa } from '#configuracao/regioes/mapa';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

export interface Portao {
  to: IdDaRegiao;
  position: readonly [number, number, number];
  rotationY: number;
}

/** Um lugar que nasce vazio (barraca, árvore, canteiro, balanço). */
export interface Lugar {
  id: string;
  /** O modelo que aparece quando a pessoa monta ou planta ali. */
  model: string;
  position: readonly [number, number, number];
  rotationY: number;
}

/** Uma área da região: o quadrado em volta do centro e o material que cobre o chão. */
export interface AreaDaRegiao {
  id: string;
  center: readonly [number, number];
  sizeMeters: number;
  material: string;
  second: string;
}

export interface MapaDaRegiao extends Mapa {
  gate: Portao;
  slots: readonly Lugar[];
  areas: readonly AreaDaRegiao[];
}
