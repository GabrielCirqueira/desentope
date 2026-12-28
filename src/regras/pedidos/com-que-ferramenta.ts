// Com o que se cumpre o pedido da vez: o cartão diz, para ninguém tentar a mangueira na poeira.

import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { ferramentaNecessaria } from '#regras/ferramentas/comum/posse-e-troca';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { regrasDoPedido } from '#regras/pedidos/andamento-do-pedido';
import { alvoDoCirculo, ehDeLimparLugar } from '#regras/pedidos/falta-no-pedido';
import { temPegadas } from '#regras/pedidos/sujeira-fresca';

/** Uma ferramenta, ou o jeito de fazer quando nenhuma é precisa. */
export type JeitoDoPedido = IdDaFerramentaDeGari | 'arrow' | 'dumpster' | 'hold' | 'walk';

export function comQueFerramenta(estado: EstadoDoJogo): JeitoDoPedido {
  const { pedido } = estado.reabertura;
  const regras = regrasDoPedido(estado, pedido.regra);
  if (!regras || temPegadas(estado)) return 'scrubber';
  if (ehDeLimparLugar(regras)) {
    const alvo = alvoDoCirculo(estado, pedido.xDoPonto, pedido.zDoPonto, regras.quantia);
    return alvo ? ferramentaNecessaria(estado, alvo) : 'scrubber';
  }
  switch (regras.meta) {
    case 'bigPull':
    case 'pileClear': {
      const alvo = estado.alvos[pedido.indiceDoAlvo];
      return alvo ? ferramentaNecessaria(estado, alvo) : 'scrubber';
    }
    case 'washStains':
      return 'hose';
    case 'findSpot':
      return 'arrow';
    case 'sellFull':
      return 'dumpster';
    case 'tomatoes':
      return 'walk';
    case 'material':
      return 'scrubber';
    default:
      return 'hold';
  }
}
