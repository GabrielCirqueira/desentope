// O que falta limpar num pedido, em quadrados: a mesma conta decide o fim e desenha o contorno.
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { LODO } from '#configuracao/lodo/lodo';
import type { RegrasDoPedido } from '#configuracao/pedidos/pedidos';
import { CONTORNO, PEGADAS } from '#configuracao/pedidos/sujeira-fresca';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { limites } from '#regras/lodo/grade-do-lodo';
import { SEM_ZONA } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { lugarDaPegada, pegadaLimpa, temPegadas } from '#regras/pedidos/sujeira-fresca';

/** Quadrados por lado da grade do contorno. */
export const LADO = 2 * CONTORNO.alcance + 1;

/** Pedidos que acabam quando um círculo no chão fica limpo. */
export const ehDeLimparLugar = ({ meta }: RegrasDoPedido): boolean =>
  meta === 'cleanDoor' || meta === 'cleanZone' || meta === 'cleanPlaces';

/** Lama a que a pessoa chega: a que ficou atrás da fachada não se vê nem se limpa. */
export function temLamaAoAlcance({ lodo }: EstadoDoJogo, x: number, z: number): boolean {
  const [i, , j] = limites(x, x, z, z);
  const k = j * LODO.tamanhoDaGrade + i;
  return (lodo.casas[k] ?? 0) > 0 && lodo.zonas[k] !== SEM_ZONA;
}

/** O primeiro monte, objeto ou mancha dentro do círculo; solto não conta. */
export function alvoDoCirculo(
  estado: EstadoDoJogo,
  x: number,
  z: number,
  raio: number,
): Alvo | undefined {
  return estado.alvos.find(
    (alvo) =>
      alvo.pecasRestantes > 0 &&
      alvo.tipo !== 'loose' &&
      Math.hypot(alvo.x - x, alvo.z - z) <= raio + RAIO_DO_ALVO_EM_METROS.pile,
  );
}

/** Que parte do círculo ainda tem lama, de 0 a 1. */
export function parteComLama(estado: EstadoDoJogo, x: number, z: number, raio: number): number {
  const passo = CONTORNO.ladoEmMetros;
  const alcance = Math.floor(raio / passo);
  let suja = 0;
  let todas = 0;
  for (let j = -alcance; j <= alcance; j++) {
    for (let i = -alcance; i <= alcance; i++) {
      if (Math.hypot(i, j) * passo > raio) continue;
      todas += 1;
      if (temLamaAoAlcance(estado, x + i * passo, z + j * passo)) suja += 1;
    }
  }
  return suja / todas;
}

export const ehLugarLimpo = (estado: EstadoDoJogo, x: number, z: number, raio: number): boolean =>
  alvoDoCirculo(estado, x, z, raio) === undefined &&
  parteComLama(estado, x, z, raio) <= CONTORNO.parteQueSobra;

function marcarPegadas(estado: EstadoDoJogo, sujas: Uint8Array): void {
  const { xDoPonto, zDoPonto } = estado.reabertura.pedido;
  for (let indice = 0; indice < PEGADAS.length; indice++) {
    if (pegadaLimpa(estado, indice)) continue;
    const { x, z } = lugarDaPegada(estado, indice);
    const i = Math.round((x - xDoPonto) / CONTORNO.ladoEmMetros) + CONTORNO.alcance;
    const j = Math.round((z - zDoPonto) / CONTORNO.ladoEmMetros) + CONTORNO.alcance;
    sujas[j * LADO + i] = 1;
  }
}

/** Marca com 1 cada quadrado que falta em volta do ponto do pedido. */
export function marcarOQueFalta(estado: EstadoDoJogo, raio: number, sujas: Uint8Array): void {
  sujas.fill(0);
  if (temPegadas(estado)) {
    marcarPegadas(estado, sujas);
    return;
  }
  const { xDoPonto, zDoPonto } = estado.reabertura.pedido;
  const { alcance, ladoEmMetros } = CONTORNO;
  for (let j = -alcance; j <= alcance; j++) {
    for (let i = -alcance; i <= alcance; i++) {
      if (Math.hypot(i, j) * ladoEmMetros > raio) continue;
      const x = xDoPonto + i * ladoEmMetros;
      const z = zDoPonto + j * ladoEmMetros;
      if (temLamaAoAlcance(estado, x, z)) sujas[(j + alcance) * LADO + i + alcance] = 1;
    }
  }
}
