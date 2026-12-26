// O brinquedo ou o assento ao alcance da pessoa.

import { ASSENTOS, BANCO, BRINQUEDOS } from '#configuracao/parque/brinquedos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Um banco consertado ao alcance: E senta. */
function bancoProximoDaqui(estado: EstadoDoJogo): string | null {
  const { jogador } = estado;
  const { consertos } = dadosDe(estado);
  for (const [indice, regra] of consertos.entries()) {
    const assento = ASSENTOS.find((item) => item.model === regra.inteiro);
    if (!assento || !estado.reabertura.consertado[indice]) continue;
    // Os brinquedos do parque têm o seu próprio uso (e contam para a conquista).
    if (regra.idDoLugar && (BRINQUEDOS.idsDoLugar as readonly string[]).includes(regra.idDoLugar))
      continue;
    if (Math.hypot(jogador.x - regra.x, jogador.z - regra.z) <= BANCO.alcanceEmMetros)
      return assento.id;
  }
  return null;
}

/** Onde a câmera se senta: o assento consertado mais perto com este `id`. */
export function assentoDe(estado: EstadoDoJogo, id: string): { x: number; z: number } | null {
  const modelo = ASSENTOS.find((item) => item.id === id)?.model;
  if (!modelo) return null;
  const { jogador } = estado;
  const meu = dadosDe(estado).consertos.filter(
    (regra, indice) => regra.inteiro === modelo && estado.reabertura.consertado[indice],
  );
  const longe = (regra: { x: number; z: number }) =>
    Math.hypot(jogador.x - regra.x, jogador.z - regra.z);
  const maisPerto = [...meu].sort((a, b) => longe(a) - longe(b))[0];
  return maisPerto ? { x: maisPerto.x, z: maisPerto.z } : null;
}

/** O brinquedo ao alcance: um dos montados ou o coreto. Só no parque. */
export function brinquedoProximoDaqui(estado: EstadoDoJogo): string | null {
  // No brinquedo não há outro para oferecer (o coreto conta: já se está nele).
  if (estado.brinquedos.passeio) return null;
  const { jogador } = estado;
  const banco = bancoProximoDaqui(estado);
  if (banco) return banco;
  if (estado.regiao !== 'park') return null;
  const coreto = BRINQUEDOS.gazebo;
  if (Math.hypot(jogador.x - coreto.x, jogador.z - coreto.z) <= coreto.alcanceEmMetros)
    return coreto.id;
  const { consertos } = dadosDe(estado);
  for (const [indice, regra] of consertos.entries()) {
    if (!regra.idDoLugar || !(BRINQUEDOS.idsDoLugar as readonly string[]).includes(regra.idDoLugar))
      continue;
    if (!estado.reabertura.consertado[indice]) continue;
    if (Math.hypot(jogador.x - regra.x, jogador.z - regra.z) <= BRINQUEDOS.alcanceEmMetros)
      return regra.idDoLugar;
  }
  return null;
}
