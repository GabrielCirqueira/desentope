// A ferramenta que o jogo aconselha para o alvo da mira: a que tira mais por segundo na prática.
import { SUGESTAO } from '#configuracao/ferramentas/comum/barra';
import { type IdDaFerramentaDeGari, TIRADO_POR } from '#configuracao/ferramentas/comum/ferramentas';
import { pecasPorSegundo } from '#regras/comercio/rendimento-das-ferramentas';
import {
  ferramentaNecessaria,
  materialDe,
  possuiFerramenta,
  tiraDaFerramenta,
} from '#regras/ferramentas/comum/posse-e-troca';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import type { EstadoDoJogo } from '#regras/partida/estado';

export interface EstadoDaSugestao {
  /** A que o painel destaca, ou nenhuma. */
  ferramenta: IdDaFerramentaDeGari | null;
  /** Há quanto tempo ela está destacada. */
  segundos: number;
}

/** Parte do estado do jogo. Não vai para o arquivo. */
export interface ParteDaSugestao {
  sugestao: EstadoDaSugestao;
}

export const criarSugestao = (): EstadoDaSugestao => ({ ferramenta: null, segundos: 0 });

const rendimentoDe = (estado: EstadoDoJogo, alvo: Alvo, ferramenta: IdDaFerramentaDeGari): number =>
  pecasPorSegundo(estado, ferramenta, estado.ferramentas.niveis[ferramenta] ?? 1, alvo);

/** A melhor das que a pessoa tem; sem nenhuma, a que ela precisa comprar. */
export function melhorFerramenta(estado: EstadoDoJogo, alvo: Alvo): IdDaFerramentaDeGari {
  let melhor = ferramentaNecessaria(alvo, estado.ferramentas);
  // Só nos montes há duas que servem: nos outros alvos a certa é uma só.
  if (alvo.tipo !== 'pile' || !possuiFerramenta(estado.ferramentas, melhor)) return melhor;
  for (const outra of TIRADO_POR[materialDe(alvo)]) {
    if (!possuiFerramenta(estado.ferramentas, outra)) continue;
    if (rendimentoDe(estado, alvo, outra) > rendimentoDe(estado, alvo, melhor)) melhor = outra;
  }
  return melhor;
}

/** A que vale a pena pegar agora, ou nenhuma: a da mão que serve não é trocada por pouco. */
export function acharSugestao(estado: EstadoDoJogo): IdDaFerramentaDeGari | null {
  const alvo = estado.alvos[estado.alvoDaMira];
  if (!alvo || alvo.pecasRestantes === 0 || areasParaLiberar(estado, alvo) > 0) return null;
  const melhor = melhorFerramenta(estado, alvo);
  const { segurado } = estado.ferramentas;
  if (melhor === segurado || !possuiFerramenta(estado.ferramentas, melhor)) return null;
  if (!segurado || !tiraDaFerramenta(segurado, alvo)) return melhor;
  if (alvo.tipo !== 'pile') return null;
  const vantagem = rendimentoDe(estado, alvo, melhor) / rendimentoDe(estado, alvo, segurado);
  return vantagem >= SUGESTAO.vantagemMinima ? melhor : null;
}

/** O destaque dura um tempo e não muda enquanto a pessoa bate; pegar a sugerida o apaga. */
export function atualizarSugestao(
  estado: EstadoDoJogo,
  usando: boolean,
  dtEmSegundos: number,
): void {
  const { sugestao } = estado;
  sugestao.segundos += dtEmSegundos;
  if (sugestao.ferramenta === estado.ferramentas.segurado) sugestao.ferramenta = null;
  if (sugestao.ferramenta && (usando || sugestao.segundos < SUGESTAO.firmeEmSegundos)) return;
  // Batendo, nada novo aparece: o conselho espera a pessoa soltar.
  if (usando) return;
  const nova = acharSugestao(estado);
  if (nova === sugestao.ferramenta) return;
  sugestao.ferramenta = nova;
  sugestao.segundos = 0;
}
