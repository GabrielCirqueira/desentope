// O que o pedido quer e com o que se faz, numa frase.
import type { RegrasDoPedido } from '#configuracao/pedidos/pedidos';
import type { JeitoDoPedido } from '#regras/pedidos/com-que-ferramenta';
import { type ChaveDoTexto, t } from '#textos/textos';

export function descreverPedido(regras: RegrasDoPedido, jeito: JeitoDoPedido): string {
  const oQue = t(`${regras.chaveDoTexto}.what` as ChaveDoTexto, { quantidade: regras.quantia });
  return `${oQue}, ${t(`request.with.${jeito}`)}`;
}
