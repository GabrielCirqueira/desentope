// O aluguel das lojas abertas, recebido ao passar perto da porta.
import { LOJA, type RegrasDaLoja } from '#configuracao/reabertura/lojas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { pontoDaPorta } from '#regras/reabertura/lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export const aluguelPorMinuto = (loja: RegrasDaLoja): number =>
  loja.precoEmDinheiro * LOJA.aluguelPorParteDoMinuto;

/** O aluguel junta até o limite e é pago a quem passa perto da porta, com um minuto juntado. */
export function atualizarAluguel(
  estado: EstadoDoJogo,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  const reabertura = estado.reabertura;
  const limite = LOJA.aluguelMaximoEmMinutos * 60;
  for (const [indice, loja] of dadosDe(estado).lojas.entries()) {
    if (!reabertura.shopOpen[indice]) continue;
    const salvo = Math.min(limite, (reabertura.aluguelEmSegundos[indice] ?? 0) + dtEmSegundos);
    reabertura.aluguelEmSegundos[indice] = salvo;
    if (salvo < LOJA.aluguelMinimoEmMinutos * 60) continue;
    const porta = pontoDaPorta(dadosDe(estado), indice);
    if (
      Math.hypot(estado.jogador.x - porta.x, estado.jogador.z - porta.z) >
      LOJA.passadaDoAluguelEmMetros
    )
      continue;
    const porSegundo = aluguelPorMinuto(loja) / 60;
    const dinheiro = Math.floor(salvo * porSegundo);
    if (dinheiro < LOJA.aluguelMinimoEmDinheiro) continue;
    estado.dinheiro += dinheiro;
    // Os centavos que não couberam continuam juntando.
    reabertura.aluguelEmSegundos[indice] = salvo - dinheiro / porSegundo;
    eventos.push({ type: 'aluguelPago', indice, dinheiro });
  }
}
