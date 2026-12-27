// O que a pessoa pode pedir ao jogo.
import type { IdDaMelhoria } from '#configuracao/comercio/melhorias';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

/** `use` presente num passo significa botão segurado. */
export type Acao =
  | { type: 'usar' }
  /** `x` para a direita, `y` para a frente, de -1 a 1. `run`: o Shift está segurado. */
  | { type: 'andar'; x: number; y: number; run?: boolean; agachamento?: boolean }
  /** Um pulo, no passo em que se aperta. */
  | { type: 'pular' }
  /** Pontos que o mouse andou. */
  | { type: 'olhar'; x: number; y: number }
  | { type: 'vender' }
  /** E segurado: vende diante da caçamba, aos poucos. */
  | { type: 'segurarE' }
  /** A opção "Cachorro acompanha" está desligada. */
  | { type: 'cachorroFica' }
  /** A tela de coleção foi aberta. */
  | { type: 'abrirColecao' }
  | { type: 'pularFinal' }
  /** Passa a ferramenta para a mão (ou nenhuma). */
  | { type: 'escolherFerramenta'; ferramenta: IdDaFerramentaDeGari | null }
  /** Passa pelo portão para outra região; só vale se ela estiver aberta. */
  | { type: 'entrarNaRegiao'; regiao: IdDaRegiao }
  /** Vai para diante do portão da praça e o vê abrir. */
  | { type: 'irAoPortao'; regiao: IdDaRegiao }
  /** Marca uma missão no caderno (ou desmarca, com nulo). */
  | { type: 'marcarMissao'; missao: string | null }
  /** O botão do caderno tira o pedido do cartão. */
  | { type: 'recusarPedido' }
  /** A cidade ficou limpa: a festa na fonte. */
  | { type: 'comemorar' }
  /** Compra a ferramenta ou o nível seguinte dela; só vale diante da barraca. */
  | { type: 'comprarFerramenta'; ferramenta: IdDaFerramentaDeGari }
  | { type: 'comprarMelhoria'; melhoria: IdDaMelhoria };
