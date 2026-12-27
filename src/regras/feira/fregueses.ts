// Onde está quem faz compras, atende ou corre na feira. Só depende do relógio e das barracas.
import { COMPRAS } from '#configuracao/feira/fregueses';
import type { PoseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

interface Parada {
  x: number;
  z: number;
  /** Para onde olha quando para: a barraca. */
  virado: number;
}

/** O ponto na frente de cada barraca montada, na ordem da volta. */
function paradas(estado: EstadoDoJogo, ordem: readonly number[]): Parada[] {
  const lista: Parada[] = [];
  for (const indice of ordem) {
    const barraca = dadosDe(estado).consertos[indice];
    if (!barraca || estado.reabertura.consertado[indice] !== true) continue;
    const dx = Math.sin(barraca.rotationY) * COMPRAS.posicaoEmMetros;
    const dz = Math.cos(barraca.rotationY) * COMPRAS.posicaoEmMetros;
    lista.push({ x: barraca.x + dx, z: barraca.z + dz, virado: Math.atan2(-dx, -dz) });
  }
  return lista;
}

function entre(from: Parada, ate: Parada, parte: number): PoseDoMorador {
  return {
    x: from.x + (ate.x - from.x) * parte,
    z: from.z + (ate.z - from.z) * parte,
    andando: true,
    virado: Math.atan2(ate.x - from.x, ate.z - from.z),
  };
}

const andarSegundos = (from: Parada, ate: Parada): number =>
  Math.hypot(ate.x - from.x, ate.z - from.z) / COMPRAS.caminhadaEmMetrosPorSegundo;

/** Para 8 s de frente para a barraca e segue para a próxima. */
export function poseDasCompras(
  estado: EstadoDoJogo,
  quem: { ordem: readonly number[]; barracaDoComeco: number; atrasoEmSegundos: number },
  segundos = estado.segundosJogados,
): PoseDoMorador | null {
  const lista = paradas(estado, quem.ordem);
  if (lista.length < COMPRAS.barracasMinimas) return null;
  const pernas = lista.map((_, i) => {
    const from = lista[(i + quem.barracaDoComeco) % lista.length] as Parada;
    const ate = lista[(i + quem.barracaDoComeco + 1) % lista.length] as Parada;
    return { from, to: ate, caminhada: andarSegundos(from, ate) };
  });
  const volta = pernas.reduce((soma, perna) => soma + COMPRAS.pausaEmSegundos + perna.caminhada, 0);
  let restante = (segundos + quem.atrasoEmSegundos) % volta;
  for (const { from, to: ate, caminhada } of pernas) {
    if (restante < COMPRAS.pausaEmSegundos) return { ...from, andando: false };
    restante -= COMPRAS.pausaEmSegundos;
    if (restante < caminhada) return entre(from, ate, restante / caminhada);
    restante -= caminhada;
  }
  return null;
}

/** O Seu Jorge ao lado da barraca de peixe, quando ela está montada. */
export function poseDoVendedorDoPeixe(estado: EstadoDoJogo): PoseDoMorador | null {
  const { barraca: indice, ladoEmMetros, frenteEmMetros } = COMPRAS.peixe;
  const barraca = dadosDe(estado).consertos[indice];
  if (!barraca || estado.reabertura.consertado[indice] !== true) return null;
  const sin = Math.sin(barraca.rotationY);
  const cos = Math.cos(barraca.rotationY);
  return {
    x: barraca.x + cos * ladoEmMetros + sin * frenteEmMetros,
    z: barraca.z - sin * ladoEmMetros + cos * frenteEmMetros,
    andando: false,
    virado: barraca.rotationY,
  };
}

/** O Léo vai e volta correndo, sem parar. */
export function poseDoCorredor(segundos: number): PoseDoMorador {
  const { deX, paraX, z, metrosPorSegundo } = COMPRAS.corredor;
  const comprimento = paraX - deX;
  const rodar = (segundos * metrosPorSegundo) % (2 * comprimento);
  const fundo = rodar >= comprimento;
  return {
    x: fundo ? paraX - (rodar - comprimento) : deX + rodar,
    z,
    andando: true,
    correndo: true,
    virado: fundo ? -Math.PI / 2 : Math.PI / 2,
  };
}
