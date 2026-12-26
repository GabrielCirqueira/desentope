// O raro escondido que está por perto.
import { type IdDoRaro, RAROS } from '#configuracao/raros/raros';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarEsconderijoDoRaro, pegarRarosVisiveis } from '#regras/raros/raros';
import { pegarMoedasDaRegiaoEscondida } from '#regras/regioes/moedas-antigas';

export interface RaroEscondido {
  id: IdDoRaro;
  x: number;
  y: number;
  z: number;
  distancia: number;
  /** De -1 (à esquerda) a 1 (à direita) de quem olha. */
  lado: number;
}

function listarRarosEscondidos(
  estado: EstadoDoJogo,
): Array<{ id: IdDoRaro; x: number; y: number; z: number }> {
  if (estado.regiao !== 'plaza') {
    return pegarMoedasDaRegiaoEscondida(estado).map(({ alvo }) => ({
      id: 'old-coin',
      x: alvo.x,
      y: alvo.y,
      z: alvo.z,
    }));
  }
  const visivel = pegarRarosVisiveis(estado);
  const paraFora: Array<{ id: IdDoRaro; x: number; y: number; z: number }> = [];
  for (const { id } of RAROS) {
    if (estado.rarosAchados.includes(id) || visivel.includes(id)) continue;
    const alvo = pegarEsconderijoDoRaro(estado, id);
    if (alvo) paraFora.push({ id, x: alvo.x, y: alvo.y, z: alvo.z });
  }
  return paraFora;
}

/** O raro ainda escondido mais perto, até `metros` de distância; ou null. */
export function pegarRaroEscondidoPerto(
  estado: EstadoDoJogo,
  metros: number,
  from: { x: number; z: number } = estado.jogador,
): RaroEscondido | null {
  const { jogador } = estado;
  let melhor: RaroEscondido | null = null;
  for (const alvo of listarRarosEscondidos(estado)) {
    const dx = alvo.x - from.x;
    const dz = alvo.z - from.z;
    const distancia = Math.hypot(dx, dz);
    if (distancia > (melhor?.distancia ?? metros)) continue;
    const comprimento = distancia || 1;
    const lado = (dx * Math.cos(jogador.giro) - dz * Math.sin(jogador.giro)) / comprimento;
    melhor = { id: alvo.id, x: alvo.x, y: alvo.y, z: alvo.z, distancia, lado };
  }
  return melhor;
}
