import type { IdDaMelhoria } from '#configuracao/comercio/melhorias';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

/** `use` presente num passo significa botão segurado. */
export type Acao =
  | { type: 'use' }
  /** `x` para a direita, `y` para a frente, de -1 a 1. `run`: o Shift está segurado. */
  | { type: 'move'; x: number; y: number; run?: boolean; agachamento?: boolean }
  /** Um pulo, no passo em que se aperta. */
  | { type: 'jump' }
  /** Pontos que o mouse andou. */
  | { type: 'look'; x: number; y: number }
  | { type: 'sell' }
  /** E segurado: vende diante da caçamba, aos poucos. */
  | { type: 'sellHold' }
  /** A opção "Cachorro acompanha" está desligada. */
  | { type: 'dogStays' }
  /** A tela de coleção foi aberta. */
  | { type: 'openCollection' }
  | { type: 'skipFinale' }
  /** Passa a ferramenta para a mão (ou nenhuma). */
  | { type: 'selectTool'; ferramenta: IdDaFerramentaDeGari | null }
  /** Passa pelo portão para outra região (lote 10); só vale se ela estiver aberta. */
  | { type: 'enterRegion'; regiao: IdDaRegiao }
  /** A cidade ficou limpa: a festa na fonte. */
  | { type: 'celebrate' }
  /** Compra a ferramenta ou o nível seguinte dela; só vale diante da barraca. */
  | { type: 'buyTool'; ferramenta: IdDaFerramentaDeGari }
  | { type: 'buyUpgrade'; melhoria: IdDaMelhoria };
