// Qual passo soa debaixo do pé: água, lodo, terra, grama, madeira ou pedra.

import { BRINQUEDOS } from '#configuracao/parque/brinquedos';
import { BASE_DA_PRACA } from '#configuracao/regioes/mapa';
import type { NomeDoSom } from '#configuracao/som/sons';
import { AUDIO, VIDA_DO_SOM } from '#configuracao/som/volumes-e-canais';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import { temLodoEm } from '#regras/lodo/grade-do-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Barracas montadas e o coreto são de madeira. */
function aoPiso(estado: EstadoDoJogo): boolean {
  const { jogador } = estado;
  const perto = (x: number, z: number): boolean =>
    Math.hypot(jogador.x - x, jogador.z - z) <= VIDA_DO_SOM.pisoEmMetros;
  if (estado.regiao === 'park' && perto(BRINQUEDOS.gazebo.x, BRINQUEDOS.gazebo.z)) return true;
  return dadosDe(estado).consertos.some(
    (regra, indice) =>
      regra.montar === true &&
      regra.idDoLugar?.startsWith('stall') === true &&
      estado.reabertura.consertado[indice] === true &&
      perto(regra.x, regra.z),
  );
}

const pontos = (modelos: readonly string[]): readonly (readonly [number, number])[] =>
  BASE_DA_PRACA.items
    .filter((item) => modelos.includes(item.model))
    .map((item) => [item.position[0], item.position[2]] as const);

const GRAMA_DA_PRACA = pontos(VIDA_DO_SOM.gramaDaPraca.models);
const PISO_DA_PRACA = pontos(VIDA_DO_SOM.pisoDaPraca.models);

const aoAlgum = (
  estado: EstadoDoJogo,
  lugares: readonly (readonly [number, number])[],
  metros: number,
): boolean =>
  lugares.some(([x, z]) => Math.hypot(estado.jogador.x - x, estado.jogador.z - z) <= metros);

/** O piso da praça sem lodo, pelo que o mapa tem em volta. */
function passoDaPraca(estado: EstadoDoJogo): NomeDoSom {
  if (aoAlgum(estado, GRAMA_DA_PRACA, VIDA_DO_SOM.gramaDaPraca.metros)) return 'stepGrass';
  return aoAlgum(estado, PISO_DA_PRACA, VIDA_DO_SOM.pisoDaPraca.metros) ? 'stepDeck' : 'stepStone';
}

export function somDoPasso(estado: EstadoDoJogo): NomeDoSom {
  const { jogador } = estado;
  const terreno = dadosDe(estado).terreno.alturaEm(jogador.x, jogador.z) ?? 0;
  if (pegarAguaDaPracaEmMetros(estado) - terreno > AUDIO.aguaRasaEmMetros) return 'stepWater';
  const lodo = temLodoEm(estado.lodo, jogador.x, jogador.z);
  if (estado.regiao === 'park') {
    if (lodo) return 'stepDirt';
    return aoPiso(estado) ? 'stepDeck' : 'stepGrass';
  }
  if (lodo) return 'stepSludge';
  if (aoPiso(estado)) return 'stepDeck';
  return estado.regiao === 'plaza' ? passoDaPraca(estado) : 'stepStone';
}
