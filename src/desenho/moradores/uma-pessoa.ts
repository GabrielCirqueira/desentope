// Uma pessoa da multidão: chegar, andar, entrar e sair.

import type { NomeDoModelo } from '#configuracao/cena/modelos';
import {
  type COMPANHIA,
  DESENHO_DOS_MORADORES as VIEW,
} from '#configuracao/moradores/moradores-na-tela';
import type { Clima } from '#desenho/moradores/movimentos';
import { type Corpo, corpoDescansando, type criarMultidao } from '#desenho/moradores/multidao';
import { temLodoEm } from '#regras/lodo/grade-do-lodo';
import type { PoseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export type Multidao = ReturnType<typeof criarMultidao>;

/** Onde a regra quer a pessoa, e se ela chama. */
export type Desejado = PoseDoMorador & { chamando?: boolean };

export interface Pessoa {
  corpo: Corpo;
  clima: Clima;
  mostrado: boolean;
  /** Ainda vem andando do canto da rua. */
  chegando: boolean;
}

export const pessoa = (modelo: NomeDoModelo, assento: number, tom: number): Pessoa => ({
  corpo: corpoDescansando(modelo, assento, tom),
  clima: { andando: false, sentando: false, acenando: 0, comemorando: 0 },
  mostrado: false,
  chegando: false,
});

export const terreno = (estado: EstadoDoJogo, x: number, z: number): number =>
  dadosDe(estado).terreno.alturaEm(x, z) ?? 0;

/** Um passo desde o canto até o lugar dele. */
function chegar(item: Pessoa, pose: PoseDoMorador, estado: EstadoDoJogo, segundos: number): void {
  const { corpo, clima } = item;
  const dx = pose.x - corpo.x;
  const dz = pose.z - corpo.z;
  const restante = Math.hypot(dx, dz);
  const velocidade = pose.correndo
    ? VIEW.chegada.corridaEmMetrosPorSegundo
    : VIEW.chegada.metrosPorSegundo;
  const passo = velocidade * segundos;
  if (restante <= passo) {
    item.chegando = false;
    return;
  }
  const x = corpo.x + (dx / restante) * passo;
  const z = corpo.z + (dz / restante) * passo;
  // Morador não pisa em lodo: espera antes de entrar nele. O canto de onde ele vem pode estar sujo,
  // e então ele sai de lá mesmo assim, senão nunca chegaria.
  const sujo = (emX: number, emZ: number) => temLodoEm(estado.lodo, emX, emZ);
  if (estado.regiao === 'plaza' && !sujo(corpo.x, corpo.z) && sujo(x, z)) {
    clima.andando = false;
    return;
  }
  corpo.x = x;
  corpo.z = z;
  corpo.virado = Math.atan2(dx, dz);
}

/** Leva a pessoa até onde a regra a quer; sem lugar (lodo no caminho), ela fica parada. */
export function seguir(item: Pessoa, pose: Desejado, estado: EstadoDoJogo, segundos: number): void {
  const { corpo, clima } = item;
  const pulo = Math.hypot(pose.x - corpo.x, pose.z - corpo.z);
  if (pose.party) item.chegando = false;
  else if (pulo > VIEW.chegada.puloEmMetros) item.chegando = true;
  clima.andando = pose.andando || item.chegando;
  if (item.chegando) chegar(item, pose, estado, segundos);
  else {
    corpo.x = pose.x;
    corpo.z = pose.z;
    corpo.virado = pose.virado;
  }
}

/** Quem aparece no meio da partida vem do canto; quem já estava na partida aberta, não. */
export function entrar(item: Pessoa, pose: PoseDoMorador, atrasado: boolean): void {
  item.mostrado = true;
  item.chegando = atrasado;
  item.corpo.x = atrasado ? Math.sign(pose.x || 1) * VIEW.chegada.xDoCanto : pose.x;
  item.corpo.z = atrasado ? Math.sign(pose.z || 1) * VIEW.chegada.zDoCanto : pose.z;
  item.corpo.virado = pose.virado;
}

/** Quem faz companhia fica parado ao lado do conserto. */
export function porNoLugar(
  corpo: Corpo,
  estado: EstadoDoJogo,
  ponto: { x: number; z: number },
  quem: (typeof COMPANHIA)[number],
): void {
  corpo.x = ponto.x + quem.dx;
  corpo.z = ponto.z + quem.dz;
  corpo.y = terreno(estado, corpo.x, corpo.z);
  corpo.virado = quem.virado;
}

/** Partida aberta agora: ninguém está no meio de um aceno nem de uma festa. */
export function sossegarPessoas(pessoas: readonly Pessoa[]): void {
  for (const item of pessoas) {
    item.mostrado = false;
    item.clima.acenando = item.clima.comemorando = 0;
  }
}
