// Os números da pessoa com as melhorias e as lojas somadas.
import {
  CAMINHADA_POR_NIVEL_DA_VELOCIDADE,
  type IdDaMelhoria,
  MELHORIAS,
  type NiveisDaMelhoria,
} from '#configuracao/comercio/melhorias';
import { FERRAMENTAS, type IdDaFerramenta } from '#configuracao/ferramentas/comum/ferramentas';
import { JOGADOR } from '#configuracao/jogador/corpo';
import { ALCANCE } from '#configuracao/lixo/soltos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import {
  type FatoresDaVantagem,
  fatoresDaVantagem,
  SEM_VANTAGENS,
} from '#regras/reabertura/vantagens-das-lojas';

export interface Numeros {
  strength: number;
  puxadasPorSegundo: number;
  capacidade: number;
  caminhadaEmMetrosPorSegundo: number;
  corridaEmMetrosPorSegundo: number;
  /** Raio de catar, em metros. */
  alcanceEmMetros: number;
}

/** Efeito composto: cada nível multiplica o anterior. */
export function pegarValorDaMelhoria(id: IdDaMelhoria, nivel: number): number {
  const { valorDaBase, efeitoPorNivel } = MELHORIAS[id];
  return valorDaBase * (1 + efeitoPorNivel) ** nivel;
}

export function pegarNumeros(
  niveis: NiveisDaMelhoria,
  vantagens: FatoresDaVantagem = SEM_VANTAGENS,
): Numeros {
  const ritmo = (1 + CAMINHADA_POR_NIVEL_DA_VELOCIDADE) ** niveis.speed * vantagens.ritmo;
  return {
    strength: pegarValorDaMelhoria('strength', niveis.strength) * vantagens.strength,
    puxadasPorSegundo: pegarValorDaMelhoria('speed', niveis.speed),
    capacidade: Math.floor(
      pegarValorDaMelhoria('backpack', niveis.backpack) * vantagens.capacidade + 1e-9,
    ),
    // Não há mais melhoria de preço; o campo some quando o ritmo for refeito.
    caminhadaEmMetrosPorSegundo: JOGADOR.caminhadaEmMetrosPorSegundo * ritmo,
    corridaEmMetrosPorSegundo: JOGADOR.corridaEmMetrosPorSegundo * ritmo,
    alcanceEmMetros: ALCANCE.baseEmMetros,
  };
}

export function pegarFerramenta(nivelDaForca: number): IdDaFerramenta {
  let ferramenta: IdDaFerramenta = FERRAMENTAS[0].id;
  for (const candidato of FERRAMENTAS) {
    if (nivelDaForca >= candidato.nivelDaForca) ferramenta = candidato.id;
  }
  return ferramenta;
}

/** Os números da pessoa agora: as melhorias mais o que as lojas abertas dão. */
export const pegarNumerosDe = (estado: EstadoDoJogo): Numeros =>
  pegarNumeros(estado.niveis, fatoresDaVantagem(estado));
