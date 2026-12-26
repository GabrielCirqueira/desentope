// Reabrir as lojas e receber o aluguel delas.
import { FESTA } from '#configuracao/moradores/moradores';
import { LOJA } from '#configuracao/reabertura/lojas';
import { ehAreaLimpa } from '#regras/lixo/areas/areas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { type DadosDaRegiao, dadosDe } from '#regras/regioes/dados-da-regiao';

export type EtapaDaLoja = 'closed' | 'freed' | 'open';

export function etapaDaLoja(estado: EstadoDoJogo, indice: number): EtapaDaLoja {
  if (estado.reabertura.shopOpen[indice]) return 'open';
  return ehAreaLimpa(estado, indice) ? 'freed' : 'closed';
}

/** O ponto em frente à porta, do lado da praça. */
export function pontoDaPorta(dados: DadosDaRegiao, indice: number): { x: number; z: number } {
  const loja = dados.lojas[indice];
  if (!loja) return { x: 0, z: 0 };
  return {
    x: loja.x + Math.sin(loja.rotationY) * LOJA.desvioDaPortaEmMetros,
    z: loja.z + Math.cos(loja.rotationY) * LOJA.desvioDaPortaEmMetros,
  };
}

/** A loja fechada ao alcance da porta, ou -1. */
export function lojaProximoDaqui(estado: EstadoDoJogo): number {
  const { jogador } = estado;
  return dadosDe(estado).lojas.findIndex((_, indice) => {
    if (estado.reabertura.shopOpen[indice]) return false;
    const porta = pontoDaPorta(dadosDe(estado), indice);
    return Math.hypot(jogador.x - porta.x, jogador.z - porta.z) <= LOJA.alcanceEmMetros;
  });
}

/** Segurar E diante da porta: paga na primeira vez, solta as tábuas e levanta a porta. */
export function segurarLoja(
  estado: EstadoDoJogo,
  indice: number,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  const reabertura = estado.reabertura;
  const loja = dadosDe(estado).lojas[indice];
  if (!loja || etapaDaLoja(estado, indice) !== 'freed') return;
  if (!reabertura.lojaPaga[indice]) {
    if (estado.dinheiro < loja.precoEmDinheiro) return;
    estado.dinheiro -= loja.precoEmDinheiro;
    reabertura.lojaPaga[indice] = true;
  }
  const tabuas = reabertura.tabuasDaLoja[indice] ?? 0;
  // O esforço do pé de cabra, no começo de cada tábua.
  if (tabuas < LOJA.tabuas && reabertura.seguradaEmSegundos === 0)
    eventos.push({ type: 'lojaForcada', indice });
  reabertura.seguradaEmSegundos += dtEmSegundos;
  if (tabuas < LOJA.tabuas && reabertura.seguradaEmSegundos >= LOJA.tabuaEmSegundos) {
    reabertura.tabuasDaLoja[indice] = tabuas + 1;
    reabertura.seguradaEmSegundos = 0;
    eventos.push({ type: 'tabuaDaLoja', indice, tabua: tabuas + 1 });
    return;
  }
  if (tabuas >= LOJA.tabuas && reabertura.seguradaEmSegundos >= LOJA.portaDeEnrolarEmSegundos) {
    reabertura.shopOpen[indice] = true;
    reabertura.seguradaEmSegundos = 0;
    eventos.push({ type: 'lojaAberta', indice });
    // A festa é da última porta: cada porta abre uma vez só, e a festa também.
    if (dadosDe(estado).lojas.every((_, i) => reabertura.shopOpen[i])) {
      reabertura.festaEmSegundos = FESTA.segundosParaJuntar;
    }
  }
}

/** O aluguel junta até o limite e é pago a quem passa perto da porta. */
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
    const porta = pontoDaPorta(dadosDe(estado), indice);
    if (
      Math.hypot(estado.jogador.x - porta.x, estado.jogador.z - porta.z) >
      LOJA.passadaDoAluguelEmMetros
    )
      continue;
    const dinheiro = Math.floor((salvo / 60) * loja.precoEmDinheiro * LOJA.aluguelPorParteDoMinuto);
    if (dinheiro <= 0) continue;
    estado.dinheiro += dinheiro;
    reabertura.aluguelEmSegundos[indice] = 0;
    eventos.push({ type: 'aluguelPago', indice, dinheiro });
  }
}
