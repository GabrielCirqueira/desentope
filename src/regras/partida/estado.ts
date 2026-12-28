// O estado do jogo inteiro. Cada assunto declara a parte dele no próprio arquivo; aqui elas se juntam.
import type { ParteDoBolso } from '#regras/comercio/venda';
import type { NumerosDaCorrida } from '#regras/conquistas/resumo-da-partida';
import type { EstadoDoCarrinho } from '#regras/feira/carga-do-carrinho';
import type { ParteDaBarraca } from '#regras/ferramentas/comum/novidades-da-barraca';
import type { ParteDasFerramentas } from '#regras/ferramentas/comum/posse-e-troca';
import type { ParteDaSugestao } from '#regras/ferramentas/comum/sugestao';
import type { ParteDoFinal } from '#regras/final/final';
import type { ParteDoJogador } from '#regras/jogador/jogador';
import type { ParteDoLixo } from '#regras/lixo/alvos/alvo';
import type { ParteDaMira } from '#regras/lixo/alvos/mirar';
import type { ParteDoResto } from '#regras/lixo/areas/onde-esta-o-resto';
import type { ParteDoLodo } from '#regras/lodo/escovao/estado-do-escovao';
import type { ParteDasMissoes } from '#regras/missoes/estado-das-missoes';
import type { EstadoDosBichos } from '#regras/moradores/estado-dos-bichos';
import type { EstadoDosBrinquedos } from '#regras/parque/brinquedos';
import type { EstadoDaRega } from '#regras/parque/rega';
import type { ParteDasDicas } from '#regras/pedidos/dicas';
import type { ParteDosRaros } from '#regras/raros/raros';
import type { EstadoDaReabertura } from '#regras/reabertura/reabertura';
import type { ParteDasRegioes } from '#regras/regioes/guardar-regioes';

export interface EstadoDoJogo
  extends ParteDoBolso,
    ParteDoLixo,
    ParteDaMira,
    ParteDoResto,
    ParteDaSugestao,
    ParteDaBarraca,
    ParteDoLodo,
    ParteDasFerramentas,
    ParteDasRegioes,
    ParteDosRaros,
    ParteDasDicas,
    ParteDoFinal,
    ParteDasMissoes,
    ParteDoJogador {
  semente: number;
  /** Em que mapa a partida começou: decide as tabelas das áreas. */
  versaoDoMapa: number;
  numeros: NumerosDaCorrida;
  /** Tempo jogado, parado quando a partida acaba. */
  segundosJogados: number;
  /** Altura da água vista no jogo, que persegue a calculada. */
  aguaEmMetros: number;
  /** O carrinho da feira: o arquivo salvo guarda o lugar e o que ele leva. */
  carrinho: EstadoDoCarrinho;
  /** Consertos, lojas, chamados e moradores. */
  reabertura: EstadoDaReabertura;
  brinquedos: EstadoDosBrinquedos;
  bichos: EstadoDosBichos;
  rega: EstadoDaRega;
}
