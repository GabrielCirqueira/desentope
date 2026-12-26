// Regar a muda recém-plantada.
import { REGA } from '#configuracao/parque/rega';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export interface EstadoDaRega {
  /** Quando cada muda foi plantada (segundos de partida), pelo índice do conserto. */
  plantadoEm: Record<number, number>;
  /** As que já foram regadas. */
  regado: Record<number, boolean>;
}

export const criarRega = (): EstadoDaRega => ({ plantadoEm: {}, regado: {} });

/** A muda dentro do jato: perto o bastante (alcance da mangueira) e na frente da pessoa. */
function mudaNasGotas(estado: EstadoDoJogo, alcanceEmMetros: number): number {
  const { jogador } = estado;
  const { consertos } = dadosDe(estado);
  for (const [indice, regra] of consertos.entries()) {
    if (!regra.plant || estado.rega.regado[indice] || estado.rega.plantadoEm[indice] === undefined)
      continue;
    const dx = regra.x - jogador.x;
    const dz = regra.z - jogador.z;
    const distancia = Math.hypot(dx, dz);
    if (distancia > alcanceEmMetros) continue;
    // A frente da pessoa é (-sen yaw, -cos yaw): o ângulo até a muda segue a mesma conta.
    const vao = Math.atan2(-dx, -dz) - jogador.giro;
    const desligado = Math.abs(Math.atan2(Math.sin(vao), Math.cos(vao)));
    if (desligado <= REGA.coneEmRadianos) return indice;
  }
  return -1;
}

/** Anota o que acabou de ser plantado e rega quem está no jato da mangueira. */
export function atualizarRega(
  estado: EstadoDoJogo,
  molhando: boolean,
  alcanceEmMetros: number,
  eventos: EventoDoJogo[],
): void {
  for (const evento of eventos) {
    if (evento.type === 'consertoPronto' && dadosDe(estado).consertos[evento.indice]?.plant)
      estado.rega.plantadoEm[evento.indice] = estado.segundosJogados;
  }
  for (const [chave, lugar] of Object.entries(estado.rega.plantadoEm)) {
    if (estado.segundosJogados - lugar > REGA.janelaEmSegundos)
      delete estado.rega.plantadoEm[Number(chave)];
  }
  if (!molhando) return;
  const indice = mudaNasGotas(estado, alcanceEmMetros);
  if (indice < 0) return;
  estado.rega.regado[indice] = true;
  estado.dinheiro += REGA.premioEmDinheiro;
  eventos.push({ type: 'plantaRegada', indice, dinheiro: REGA.premioEmDinheiro });
}
