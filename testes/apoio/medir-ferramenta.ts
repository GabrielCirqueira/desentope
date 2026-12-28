// Um robô usa a ferramenta com o botão segurado e conta o que ela tira de verdade.
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { TEMPOS } from '#configuracao/partida/passo-fixo';
import { monteDeExemplo, pecasPorSegundo } from '#regras/comercio/rendimento-das-ferramentas';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { passo } from '#regras/partida/passo';
import { ficarNoAlvo } from './parar-diante';

const PASSO = TEMPOS.passoEmSegundos;

/** As de peças por segundo: em que ponto da praça cada uma é medida, e com que Força. */
export const POR_PECA = [
  ['shovel', 3, 6],
  ['shovel', 7, 11],
  ['axe', 4, 8],
  ['sledgehammer', 7, 11],
  ['grabber', 2, 5],
  ['hook', 4, 8],
] as const;

export function prepararMedida(
  ferramenta: IdDaFerramentaDeGari,
  nivel: number,
  areas: number,
  forca: number,
): EstadoDoJogo {
  // No mapa antigo a praça tem todo material, e cada ferramenta acha o que medir.
  const estado = montarEstado({
    versaoDoMapa: 1,
    areas,
    niveis: { size: 8, strength: forca, speed: 5, backpack: 12 },
    ferramentas: { scrubber: 1, [ferramenta]: nivel },
    mao: ferramenta,
  });
  estado.travaErguida = true;
  return estado;
}

/** Um passo com o botão segurado diante do alvo. */
export function segurarDiante(estado: EstadoDoJogo, alvo: Alvo, recuando = false): void {
  ficarNoAlvo(estado, alvo);
  const acoes: Acao[] = [{ type: 'usar' }];
  if (recuando) acoes.push({ type: 'andar', x: 0, y: -1 });
  passo(estado, acoes, PASSO);
}

/** Bate no mesmo monte, que nunca acaba, e devolve o que a loja diz e o que saiu, por segundo. */
export function medirPecas(
  ferramenta: IdDaFerramentaDeGari,
  nivel: number,
  areas: number,
  forca: number,
  segundos = 20,
): { mostrado: number; medido: number } {
  const estado = prepararMedida(ferramenta, nivel, areas, forca);
  const alvo = monteDeExemplo(estado, ferramenta);
  if (!alvo) throw new Error(`sem monte para ${ferramenta}`);
  const cheio = alvo.pecas;
  alvo.pecasRestantes = cheio;
  const mostrado = pecasPorSegundo(estado, ferramenta, nivel, alvo);
  let pecas = 0;
  for (let t = 0; t < segundos; t += PASSO) {
    segurarDiante(estado, alvo, ferramenta === 'hook');
    pecas += cheio - alvo.pecasRestantes;
    alvo.pecasRestantes = cheio;
    estado.backpack.fill(0);
  }
  return { mostrado, medido: pecas / segundos };
}
