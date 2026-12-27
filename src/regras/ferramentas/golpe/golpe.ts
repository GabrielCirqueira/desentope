// Machado e marreta: o golpe tem tempo de subir e de descer, e só tira quando encosta.
import { GESTOS, type IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import type { EstadoDoJogo } from '#regras/partida/estado';

export type FerramentaDoGolpe = 'axe' | 'sledgehammer';

export interface EstadoDoGolpe {
  /** Machado: segundos desde o começo da machadada; -1 parado. */
  machadadaEmSegundos: number;
  /** Marreta: o quanto já subiu, de 0 a 1. */
  elevacao: number;
  /** Marreta: segundos de queda; -1 quando não está caindo. */
  quedaEmSegundos: number;
  /** Machado: já clicou pedindo a próxima, no fim desta. */
  pedido: boolean;
  /** Marreta: quanto se segurou o botão enquanto ela caía. */
  adiantadoEmSegundos: number;
}

export const criarGolpe = (): EstadoDoGolpe => ({
  machadadaEmSegundos: -1,
  elevacao: 0,
  quedaEmSegundos: -1,
  pedido: false,
  adiantadoEmSegundos: 0,
});

export const ehFerramentaDoGolpe = (
  ferramenta: IdDaFerramentaDeGari | null,
): ferramenta is FerramentaDoGolpe => ferramenta === 'axe' || ferramenta === 'sledgehammer';

export function zerarGolpe(golpe: EstadoDoGolpe): void {
  golpe.machadadaEmSegundos = -1;
  golpe.elevacao = 0;
  golpe.quedaEmSegundos = -1;
  golpe.pedido = false;
  golpe.adiantadoEmSegundos = 0;
}

/**
 * A força de um golpe em puxadas comuns: tantas quantas caberiam no tempo dele, e mais um pouco,
 * porque a ferramenta é a própria do material. Assim a Velocidade continua valendo.
 */
const puxadasEm = (estado: EstadoDoJogo, segundos: number, fator: number): number =>
  pegarNumerosDe(estado).puxadasPorSegundo * segundos * fator;

/** Um clique, uma machadada inteira; segurando, vem outra em seguida. */
function atualizarMachado(estado: EstadoDoJogo, segurado: boolean, dt: number): number {
  const { swing: golpe } = estado.gesto;
  const { golpeEmSegundos, parteDaBatida, fatorDaPotencia, pedidoAntesEmSegundos } = GESTOS.axe;
  if (golpe.machadadaEmSegundos < 0) {
    if (segurado) golpe.machadadaEmSegundos = 0;
    return 0;
  }
  const antes = golpe.machadadaEmSegundos;
  golpe.machadadaEmSegundos += dt;
  const pontoDaBatida = golpeEmSegundos * parteDaBatida;
  const batidas = antes < pontoDaBatida && golpe.machadadaEmSegundos >= pontoDaBatida;
  if (segurado && golpe.machadadaEmSegundos >= golpeEmSegundos - pedidoAntesEmSegundos)
    golpe.pedido = true;
  if (golpe.machadadaEmSegundos >= golpeEmSegundos) {
    golpe.machadadaEmSegundos = golpe.pedido ? 0 : -1;
    golpe.pedido = false;
  }
  return batidas ? puxadasEm(estado, golpeEmSegundos, fatorDaPotencia) : 0;
}

/** Segurar levanta e, no alto, bate sozinha; soltar antes derruba com a força do quanto subiu. */
function atualizarMarreta(estado: EstadoDoJogo, segurado: boolean, dt: number): number {
  const { swing: golpe } = estado.gesto;
  const { elevacaoEmSegundos, quedaEmSegundos, fatorDaPotencia } = GESTOS.sledgehammer;
  if (golpe.quedaEmSegundos < 0) {
    const chegouAoAlto = golpe.elevacao >= 1;
    if (segurado && !chegouAoAlto)
      golpe.elevacao = Math.min(1, golpe.elevacao + dt / elevacaoEmSegundos);
    else if (golpe.elevacao > 0) golpe.quedaEmSegundos = 0;
    return 0;
  }
  golpe.quedaEmSegundos += dt;
  golpe.adiantadoEmSegundos = segurado ? golpe.adiantadoEmSegundos + dt : 0;
  if (golpe.quedaEmSegundos < quedaEmSegundos) return 0;
  const puxadas =
    puxadasEm(estado, elevacaoEmSegundos + quedaEmSegundos, fatorDaPotencia) * golpe.elevacao;
  const adiantado = golpe.adiantadoEmSegundos;
  zerarGolpe(golpe);
  golpe.elevacao = adiantado / elevacaoEmSegundos;
  return puxadas;
}

/** Anda um passo. Devolve a força da batida que encostou agora, em puxadas, ou 0. */
export function atualizarGolpe(estado: EstadoDoJogo, segurado: boolean, dt: number): number {
  return estado.ferramentas.segurado === 'axe'
    ? atualizarMachado(estado, segurado, dt)
    : atualizarMarreta(estado, segurado, dt);
}
