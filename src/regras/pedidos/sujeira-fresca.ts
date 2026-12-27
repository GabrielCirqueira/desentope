// Pegadas de barro num lugar já limpo: o pedido de limpar sempre tem o que limpar.
import { PEGADAS, SUJEIRA_FRESCA } from '#configuracao/pedidos/sujeira-fresca';
import { podeFicarEm } from '#regras/jogador/jogador';
import { esfregarLargura } from '#regras/lodo/escovao/cabeca-do-escovao';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const ponto = { x: 0, z: 0 };

/** O pedido da vez é de pegadas? */
export const temPegadas = ({ reabertura: { pedido } }: EstadoDoJogo): boolean =>
  pedido.etapa !== 'none' && ((pedido.escolhido ?? 0) & SUJEIRA_FRESCA.marca) !== 0;

export const pegadaLimpa = (estado: EstadoDoJogo, indice: number): boolean =>
  ((estado.reabertura.pedido.escolhido ?? 0) & (1 << indice)) !== 0;

/** Onde a pegada fica. O mesmo objeto a cada chamada: leia antes de pedir outra. */
export function lugarDaPegada(estado: EstadoDoJogo, indice: number): { x: number; z: number } {
  const { xDoPonto, zDoPonto } = estado.reabertura.pedido;
  const [dx, dz] = PEGADAS[indice] ?? [0, 0];
  for (const parte of SUJEIRA_FRESCA.recuos) {
    ponto.x = xDoPonto + dx * parte;
    ponto.z = zDoPonto + dz * parte;
    if (podeFicarEm(dadosDe(estado), ponto.x, ponto.z)) return ponto;
  }
  return ponto;
}

export function sujarDeNovo(estado: EstadoDoJogo): void {
  estado.reabertura.pedido.escolhido = SUJEIRA_FRESCA.marca;
}

function limpando(estado: EstadoDoJogo, x: number, z: number): boolean {
  const { ferramentaDoChao: cabeca, jato } = estado;
  if (jato.em && Math.hypot(jato.x - x, jato.z - z) <= SUJEIRA_FRESCA.jatoEmMetros) return true;
  if (!cabeca.limpando) return false;
  const alcance = esfregarLargura(estado) / 2 + SUJEIRA_FRESCA.folgaEmMetros;
  return Math.hypot(cabeca.x - x, cabeca.z - z) <= alcance;
}

/** O Escovão ou o jato passando por cima limpa. Devolve quantas faltam. */
export function limparPegadas(estado: EstadoDoJogo, eventos: EventoDoJogo[]): number {
  const { pedido } = estado.reabertura;
  let faltam = 0;
  for (let indice = 0; indice < PEGADAS.length; indice++) {
    if (pegadaLimpa(estado, indice)) continue;
    const { x, z } = lugarDaPegada(estado, indice);
    if (limpando(estado, x, z)) {
      pedido.escolhido = (pedido.escolhido ?? 0) | (1 << indice);
      eventos.push({ type: 'blocoLimpo', x, z, nota: indice % 5 });
    } else faltam += 1;
  }
  return faltam;
}
