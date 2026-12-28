// Os raros: onde se escondem e quando aparecem.
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { type IdDoRaro, RARO, RAROS } from '#configuracao/raros/raros';
import { valorDaMochilaCheia } from '#regras/comercio/mochila-cheia';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { sorteioEm } from '#regras/partida/sorteio';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import {
  anunciarMoedasDaRegiao,
  type ItemDoRaroVisivel,
  moedasDaRegiaoPendenteEm,
  pegarMoedasDaRegiaoVisivel,
  recolherMoedaDaRegiaoNoAlcance,
} from '#regras/regioes/moedas-antigas';

/** Os raros já achados e os já anunciados. Parte do estado do jogo. */
export interface ParteDosRaros {
  /** Raros já coletados. Os que esperam coleta saem da semente e das peças tiradas. */
  rarosAchados: IdDoRaro[];
  /** Raros que já foram avisados como aparecidos. Não vai para o arquivo: ao abrir, avisa de novo. */
  rarosAnunciados: IdDoRaro[];
}

/** Os raros de uma área, na ordem da prateleira. */
export function pegarRarosDaArea(indiceDaArea: number): IdDoRaro[] {
  const area = MATERIAIS[indiceDaArea]?.id;
  return RAROS.filter((raro) => raro.area === area).map((raro) => raro.id);
}

interface Esconderijo {
  indice: number;
  /** Peças que o esconderijo tinha no começo: o monte entrega o raro na metade. */
  pecas: number;
}

const esconderijos = new WeakMap<readonly Alvo[], Map<IdDoRaro, Esconderijo>>();

/** Sorteia, entre os alvos de um tipo da área, o que esconde o raro. */
function desenhoDe(
  estado: EstadoDoJogo,
  tipos: Alvo['tipo'][],
  area: number,
  salt: number,
  fora?: Alvo,
): Alvo | undefined {
  const reserva = estado.alvos.filter(
    (t) => t.area === area && tipos.includes(t.tipo) && t !== fora,
  );
  return reserva[Math.floor(sorteioEm(estado.semente, salt) * reserva.length)];
}

/**
 * Cada área esconde 3 raros: dentro de um monte, embaixo de um objeto grande (ou de uma sujeira,
 * onde não há grande) e dentro do ralo. Os pontos saem da semente.
 */
function esconderijosDe(estado: EstadoDoJogo): Map<IdDoRaro, Esconderijo> {
  const guardado = esconderijos.get(estado.alvos);
  if (guardado) return guardado;
  const mapa = new Map<IdDoRaro, Esconderijo>();
  for (const [area, regras] of dadosDe(estado).areas.entries()) {
    const ids = pegarRarosDaArea(area);
    const monte = desenhoDe(estado, ['pile'], area, area * RARO.porArea);
    const tipo = regras.quantidadeDeGrandes > 0 ? 'big' : 'dirt';
    const lugares: Array<Alvo | undefined> = [
      monte,
      // Sem objeto grande nem sujeira, o segundo raro vai para outro monte.
      desenhoDe(estado, [tipo], area, area * RARO.porArea + 1) ??
        desenhoDe(estado, ['pile'], area, area * RARO.porArea + 1, monte),
      desenhoDe(estado, ['drain'], area, area * RARO.porArea + 2),
    ];
    for (const [lugar, alvo] of lugares.entries()) {
      const id = ids[lugar];
      if (id && alvo) mapa.set(id, { indice: alvo.indice, pecas: alvo.pecasRestantes });
    }
  }
  esconderijos.set(estado.alvos, mapa);
  return mapa;
}

/** Em que alvo o raro está escondido. */
export function pegarEsconderijoDoRaro(estado: EstadoDoJogo, id: IdDoRaro): Alvo | undefined {
  const esconderijo = esconderijosDe(estado).get(id);
  return esconderijo ? estado.alvos[esconderijo.indice] : undefined;
}

/** O raro já apareceu? O monte entrega na metade; os outros, quando acabam. */
function estaRevelado(estado: EstadoDoJogo, id: IdDoRaro): boolean {
  const esconderijo = esconderijosDe(estado).get(id);
  const alvo = esconderijo ? estado.alvos[esconderijo.indice] : undefined;
  if (!esconderijo || !alvo) return false;
  if (alvo.tipo === 'pile') return alvo.pecasRestantes * 2 <= esconderijo.pecas;
  return alvo.pecasRestantes === 0;
}

/** Os que já apareceram e esperam a coleta (os 24 raros existem só na praça). */
export function pegarRarosVisiveis(estado: EstadoDoJogo): IdDoRaro[] {
  if (estado.regiao !== 'plaza') return [];
  return RAROS.filter(
    ({ id }) => !estado.rarosAchados.includes(id) && estaRevelado(estado, id),
  ).map(({ id }) => id);
}

/** Raros da praça ou moedas antigas da região que já apareceram e esperam a coleta. */
export function pegarItensDoRaroVisivel(estado: EstadoDoJogo): ItemDoRaroVisivel[] {
  if (estado.regiao !== 'plaza') return pegarMoedasDaRegiaoVisivel(estado);
  const saida: ItemDoRaroVisivel[] = [];
  for (const id of pegarRarosVisiveis(estado)) {
    const alvo = pegarEsconderijoDoRaro(estado, id);
    if (alvo) saida.push({ chave: id, id, area: alvo.area, alvo });
  }
  return saida;
}

/** Quantos raros visíveis esperam na área. Enquanto houver, a área não termina. */
export function rarosPendentesEm(estado: EstadoDoJogo, area: number): number {
  if (estado.regiao !== 'plaza') return moedasDaRegiaoPendenteEm(estado, area);
  return pegarRarosDaArea(area).filter((id) => pegarRarosVisiveis(estado).includes(id)).length;
}

/** Uma parte do que a área rende, até uma mochila cheia do material da vez. */
export function pegarPremioDoRaro(estado: EstadoDoJogo, indiceDaArea: number): number {
  const area = MATERIAIS[indiceDaArea];
  if (!area) return 0;
  const valorDaArea = area.pecas * area.dinheiroPorPeca;
  const premio = Math.round(valorDaArea * RARO.parteDoValor);
  return Math.max(1, Math.min(premio, valorDaMochilaCheia(estado)));
}

/** Avisa os que acabaram de aparecer, uma vez cada. */
export function anunciarRaros(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  if (estado.regiao !== 'plaza') {
    anunciarMoedasDaRegiao(estado, eventos);
    return;
  }
  for (const id of pegarRarosVisiveis(estado)) {
    if (estado.rarosAnunciados.includes(id)) continue;
    estado.rarosAnunciados.push(id);
    eventos.push({ type: 'raroRevelado', id });
  }
}

/** O raro visível que a pessoa olha, ao alcance do braço; ou undefined. */
function raroNoAlcance(estado: EstadoDoJogo): IdDoRaro | undefined {
  const { jogador } = estado;
  const xDoOlhar = -Math.sin(jogador.giro);
  const zDoOlhar = -Math.cos(jogador.giro);
  const cos = Math.cos((MIRA.coneEmGraus * 2 * Math.PI) / 180);
  for (const id of pegarRarosVisiveis(estado)) {
    const alvo = pegarEsconderijoDoRaro(estado, id);
    if (!alvo) continue;
    const dx = alvo.x - jogador.x;
    const dz = alvo.z - jogador.z;
    const distancia = Math.hypot(dx, dz);
    if (distancia > MIRA.alcanceEmMetros) continue;
    if (distancia < 0.5 || (dx * xDoOlhar + dz * zDoOlhar) / distancia >= cos) return id;
  }
  return undefined;
}

/** Paga na hora, sem ocupar a mochila, o raro que a pessoa olha. Verdadeiro se pegou um. */
export function recolherRaroNoAlcance(estado: EstadoDoJogo, eventos: EventoDoJogo[]): boolean {
  if (estado.regiao !== 'plaza') return recolherMoedaDaRegiaoNoAlcance(estado, eventos);
  const id = raroNoAlcance(estado);
  const alvo = id ? pegarEsconderijoDoRaro(estado, id) : undefined;
  if (!id || !alvo) return false;
  const dinheiro = pegarPremioDoRaro(estado, alvo.area);
  estado.dinheiro += dinheiro;
  estado.rarosAchados.push(id);
  eventos.push({ type: 'raroColetado', id, dinheiro });
  return true;
}
