// O formato do mapa de uma região: o mesmo da praça, mais o portão, os lugares vazios e as áreas.

import type { Mapa } from '#configuracao/regioes/mapa';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

export type Posicao = readonly [x: number, y: number, z: number];

export interface PortaoDeVolta {
  destino: IdDaRegiao;
  posicao: Posicao;
  giroY: number;
}

/** Um lugar que nasce vazio: barraca, árvore, canteiro ou brinquedo. */
export interface LugarVazio {
  id: string;
  /** O modelo que aparece quando a pessoa monta ou planta ali. */
  modelo: string;
  posicao: Posicao;
  giroY: number;
}

/** O quadrado em volta do centro e os materiais que cobrem o chão dele. */
export interface AreaDaRegiao {
  id: string;
  centro: readonly [x: number, z: number];
  tamanhoEmMetros: number;
  material: string;
  segundoMaterial: string;
}

export interface MapaDaRegiao extends Mapa {
  portao: PortaoDeVolta;
  lugaresVazios: readonly LugarVazio[];
  areas: readonly AreaDaRegiao[];
}
