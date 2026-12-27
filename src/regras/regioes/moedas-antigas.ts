// Uma moeda antiga (`rares/old-coin`) escondida por área na feira e no parque.
// Paga 90 segundos de ganho na hora e não entra nos 24 raros da prateleira da praça.

import { MOEDA_DA_REGIAO } from '#configuracao/feira/areas-da-feira';
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import type { IdDoRaro } from '#configuracao/raros/raros';
import { valorDaMochilaCheia } from '#regras/comercio/mochila-cheia';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { sorteioEm } from '#regras/partida/sorteio';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export interface ItemDoRaroVisivel {
  chave: string;
  id: IdDoRaro;
  area: number;
  alvo: Alvo;
}

const esconderijosDaMoeda = new WeakMap<readonly Alvo[], Alvo[]>();

function esconderijosParaRegiao(estado: EstadoDoJogo): Alvo[] {
  const guardado = esconderijosDaMoeda.get(estado.alvos);
  if (guardado) return guardado;
  const lista: Alvo[] = [];
  const quantidade = dadosDe(estado).areas.length;
  for (let area = 0; area < quantidade; area++) {
    const montes = estado.alvos.filter((t) => t.area === area && t.tipo === 'pile');
    const reserva = montes.length > 0 ? montes : estado.alvos.filter((t) => t.area === area);
    const escolha = reserva[Math.floor(sorteioEm(estado.semente, 500 + area) * reserva.length)];
    if (escolha) lista[area] = escolha;
  }
  esconderijosDaMoeda.set(estado.alvos, lista);
  return lista;
}

const ehMoedaRevelada = (alvo: Alvo): boolean =>
  alvo.tipo === 'pile' ? alvo.pecasRestantes * 2 <= alvo.pecas : alvo.pecasRestantes === 0;

function garantirArrays(estado: EstadoDoJogo): { achado: boolean[]; anunciado: boolean[] } {
  const quantidade = dadosDe(estado).areas.length;
  if (!estado.reabertura.moedasAchadas || estado.reabertura.moedasAchadas.length < quantidade) {
    const anterior = estado.reabertura.moedasAchadas ?? [];
    estado.reabertura.moedasAchadas = Array.from(
      { length: quantidade },
      (_, i) => anterior[i] === true,
    );
  }
  if (
    !estado.reabertura.moedasAnunciadas ||
    estado.reabertura.moedasAnunciadas.length < quantidade
  ) {
    const anterior = estado.reabertura.moedasAnunciadas ?? [];
    estado.reabertura.moedasAnunciadas = Array.from(
      { length: quantidade },
      (_, i) => anterior[i] === true,
    );
  }
  return { achado: estado.reabertura.moedasAchadas, anunciado: estado.reabertura.moedasAnunciadas };
}

/** Ganho estimado por segundo quando a média recente ainda está zerada (ex.: abertura direta). */
function taxaDaReserva(estado: EstadoDoJogo, area: number): number {
  const regras = dadosDe(estado).areas[area];
  if (!regras) return 0;
  const { strength: forca, puxadasPorSegundo } = pegarNumerosDe(estado);
  const resistencia = Math.max(1, regras.resistencia * REGRAS_DO_ALVO.pile.fatorDaResistencia);
  const pecasPorSegundo = (forca * puxadasPorSegundo) / resistencia;
  return pecasPorSegundo * regras.dinheiroPorPeca;
}

/** Quanto paga a moeda antiga: 90 segundos do ganho da pessoa, até uma mochila cheia. */
export function pegarPremioDaMoedaDaRegiao(estado: EstadoDoJogo, area: number): number {
  const taxa =
    estado.reabertura.taxaDaRenda > 0 ? estado.reabertura.taxaDaRenda : taxaDaReserva(estado, area);
  const premio = Math.round(taxa * MOEDA_DA_REGIAO.rendaEmSegundos);
  return Math.max(MOEDA_DA_REGIAO.minimoEmDinheiro, Math.min(premio, valorDaMochilaCheia(estado)));
}

export function pegarMoedasDaRegiaoVisivel(estado: EstadoDoJogo): ItemDoRaroVisivel[] {
  if (estado.regiao === 'plaza') return [];
  const { achado } = garantirArrays(estado);
  const esconderijos = esconderijosParaRegiao(estado);
  const saida: ItemDoRaroVisivel[] = [];
  for (let area = 0; area < esconderijos.length; area++) {
    const alvo = esconderijos[area];
    if (!alvo || achado[area] || !ehMoedaRevelada(alvo)) continue;
    saida.push({ chave: `coin-${estado.regiao}-${area}`, id: 'old-coin', area, alvo });
  }
  return saida;
}

export function pegarMoedasDaRegiaoEscondida(
  estado: EstadoDoJogo,
): Array<{ area: number; alvo: Alvo }> {
  if (estado.regiao === 'plaza') return [];
  const { achado } = garantirArrays(estado);
  const esconderijos = esconderijosParaRegiao(estado);
  const saida: Array<{ area: number; alvo: Alvo }> = [];
  for (let area = 0; area < esconderijos.length; area++) {
    const alvo = esconderijos[area];
    if (!alvo || achado[area] || ehMoedaRevelada(alvo)) continue;
    saida.push({ area, alvo });
  }
  return saida;
}

export function moedasDaRegiaoPendenteEm(estado: EstadoDoJogo, area: number): number {
  return pegarMoedasDaRegiaoVisivel(estado).some((moeda) => moeda.area === area) ? 1 : 0;
}

export function anunciarMoedasDaRegiao(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  const { anunciado } = garantirArrays(estado);
  for (const moeda of pegarMoedasDaRegiaoVisivel(estado)) {
    if (anunciado[moeda.area]) continue;
    anunciado[moeda.area] = true;
    eventos.push({ type: 'raroRevelado', id: 'old-coin' });
  }
}

export function recolherMoedaDaRegiaoNoAlcance(
  estado: EstadoDoJogo,
  eventos: EventoDoJogo[],
): boolean {
  const { jogador } = estado;
  const xDoOlhar = -Math.sin(jogador.giro);
  const zDoOlhar = -Math.cos(jogador.giro);
  const cos = Math.cos((MIRA.coneEmGraus * 2 * Math.PI) / 180);
  const { achado } = garantirArrays(estado);
  for (const moeda of pegarMoedasDaRegiaoVisivel(estado)) {
    const dx = moeda.alvo.x - jogador.x;
    const dz = moeda.alvo.z - jogador.z;
    const distancia = Math.hypot(dx, dz);
    if (distancia > MIRA.alcanceEmMetros) continue;
    if (distancia >= 0.5 && (dx * xDoOlhar + dz * zDoOlhar) / distancia < cos) continue;
    const dinheiro = pegarPremioDaMoedaDaRegiao(estado, moeda.area);
    estado.dinheiro += dinheiro;
    achado[moeda.area] = true;
    eventos.push({ type: 'raroColetado', id: 'old-coin', dinheiro, chave: moeda.chave });
    return true;
  }
  return false;
}

/** Marca como recolhidas as moedas já reveladas (usado pelo palco ao abrir áreas já limpas). */
export function recolherMoedasDaTodaRegiaoVisivel(estado: EstadoDoJogo): void {
  if (estado.regiao === 'plaza') return;
  const { achado, anunciado } = garantirArrays(estado);
  for (const moeda of pegarMoedasDaRegiaoVisivel(estado)) {
    achado[moeda.area] = true;
    anunciado[moeda.area] = true;
  }
}
