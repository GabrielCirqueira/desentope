// Onde está quem senta ou corre no parque.

import { MOVIMENTO_DO_BRINQUEDO } from '#configuracao/parque/movimento-dos-brinquedos';
import {
  ASSENTOS_DO_PARQUE,
  type Assento,
  VIDA_DO_PARQUE,
  VISITANTES,
} from '#configuracao/parque/visitantes';
import type { PoseDoMorador } from '#regras/moradores/moradores';
import {
  elevacaoDaGangorra,
  mundoDoBrinquedo,
  regraDoBrinquedo,
} from '#regras/parque/movimento-dos-brinquedos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { ehLimpoEmVolta } from '#regras/reabertura/limpo-em-volta';

function sentado(estado: EstadoDoJogo, assento: Assento): PoseDoMorador | null {
  if (!ehLimpoEmVolta(estado, assento.tabela[0], assento.tabela[1], VIDA_DO_PARQUE.limpoEmMetros))
    return null;
  const { x, z, virado, elevacaoEmMetros } = assento;
  return { x, z, virado, andando: false, sentando: true, elevacaoDoAssento: elevacaoEmMetros };
}

/** O Seu Jorge no xadrez e a Dona Cida no piquenique, quando a mesa está limpa. */
export function moradorSentado(estado: EstadoDoJogo, id: string): PoseDoMorador | null {
  if (id === 'jorge') return sentado(estado, ASSENTOS_DO_PARQUE.jorge);
  return id === 'cida' ? sentado(estado, ASSENTOS_DO_PARQUE.cida) : null;
}

/** Quem veio passear no parque: vem quando a primeira árvore ou canteiro está plantado. */
export function poseDoVisitante(estado: EstadoDoJogo, indice: number): PoseDoMorador | null {
  const visitante = VISITANTES[indice];
  if (!visitante || estado.regiao !== 'park' || !estado.reabertura.consertado.some(Boolean))
    return null;
  return sentado(estado, visitante.assento);
}

/** Com a pessoa na gangorra, o Léo senta na outra ponta e sobe quando ela desce. */
export function parceiroDaGangorra(estado: EstadoDoJogo): PoseDoMorador | null {
  const { passeio } = estado.brinquedos;
  if (passeio?.id !== MOVIMENTO_DO_BRINQUEDO.seesaw.id || !passeio.parceiro) return null;
  const { id, xDoAssento, assentoDoParceiroEmMetros } = MOVIMENTO_DO_BRINQUEDO.seesaw;
  const assento = mundoDoBrinquedo(id, { x: -xDoAssento, y: 0, z: 0 });
  return {
    x: assento.x,
    z: assento.z,
    andando: false,
    sentando: true,
    elevacaoDoAssento: assentoDoParceiroEmMetros - elevacaoDaGangorra(passeio.segundos),
    virado: (regraDoBrinquedo(id)?.rotationY ?? 0) + Math.PI / 2,
  };
}

/** O Léo dá voltas correndo no coreto. */
export function poseRodeando(segundos: number): PoseDoMorador {
  const { raioEmMetros, metrosPorSegundo } = VIDA_DO_PARQUE.corredor;
  const angulo = (segundos * metrosPorSegundo) / raioEmMetros;
  return {
    x: Math.sin(angulo) * raioEmMetros,
    z: Math.cos(angulo) * raioEmMetros,
    andando: true,
    correndo: true,
    virado: angulo + Math.PI / 2,
  };
}
