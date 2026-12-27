// Quanto cada ferramenta rende neste nível, para a barraca mostrar. É a mesma conta de quem puxa:
// `scripts/medir/rendimento.ts` compara os dois.

import { MELHORIAS } from '#configuracao/comercio/melhorias';
import {
  GESTOS,
  type IdDaFerramentaDeGari,
  NIVEIS_DA_FERRAMENTA,
  TIRADO_POR,
} from '#configuracao/ferramentas/comum/ferramentas';
import { NIVEIS_DA_MARRETA } from '#configuracao/ferramentas/golpe/niveis-da-marreta';
import { NIVEIS_DO_MACHADO } from '#configuracao/ferramentas/golpe/niveis-do-machado';
import { LAVAGEM, REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import { TEMPOS } from '#configuracao/partida/passo-fixo';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { potenciaDoNivel } from '#regras/ferramentas/comum/gestos';
import { noNivel } from '#regras/ferramentas/comum/marcos-de-nivel';
import { materialDe } from '#regras/ferramentas/comum/posse-e-troca';
import { lavarTotal } from '#regras/ferramentas/mangueira/lavar';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** O alvo que serve de exemplo: o da área de agora, senão um que ainda falte, senão qualquer um. */
function exemploDe(estado: EstadoDoJogo, serve: (alvo: Alvo) => boolean): Alvo | undefined {
  const servem = estado.alvos.filter(serve);
  const faltam = servem.filter((alvo) => alvo.pecasRestantes > 0);
  return faltam.find((alvo) => alvo.area === estado.indiceDaArea) ?? faltam[0] ?? servem[0];
}

/** O monte com que a barraca faz a conta desta ferramenta. */
export const monteDeExemplo = (
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
): Alvo | undefined =>
  exemploDe(
    estado,
    (alvo) => alvo.tipo === 'pile' && TIRADO_POR[materialDe(alvo)].includes(ferramenta),
  );

/** Uma batida: quanto demora, quantas puxadas vale e que parte do monte leva no mínimo. */
interface Batida {
  segundos: number;
  puxadas: number;
  parteDoMonte: number;
}

/** Com o botão segurado, como quase todo mundo joga. */
function batidaDe(estado: EstadoDoJogo, ferramenta: IdDaFerramentaDeGari, nivel: number): Batida {
  const { puxadasPorSegundo: ritmo } = pegarNumerosDe(estado);
  const { shovel: pa, axe: machado, sledgehammer: marreta, grabber: pegador } = GESTOS;
  if (ferramenta === 'shovel')
    return {
      segundos: pa.cargaEmSegundos,
      puxadas: pa.fatorAutomatico * (ritmo / MELHORIAS.speed.valorDaBase),
      parteDoMonte: 0,
    };
  if (ferramenta === 'axe') {
    const segundos = machado.golpeEmSegundos;
    const parteDoMonte = noNivel(NIVEIS_DO_MACHADO.parteDoMonte, nivel);
    return { segundos, puxadas: ritmo * segundos * machado.fatorDaPotencia, parteDoMonte };
  }
  if (ferramenta === 'sledgehammer') {
    const golpe = marreta.elevacaoEmSegundos + marreta.quedaEmSegundos;
    // A queda já vale para a subida seguinte: segurando, um golpe emenda no outro.
    const segundos = marreta.elevacaoEmSegundos + TEMPOS.passoEmSegundos;
    // A rachadura do nível mais alto leva o monte inteiro.
    const parteDoMonte = nivel >= NIVEIS_DA_MARRETA.rachaduraEm ? 1 : 0;
    return { segundos, puxadas: ritmo * golpe * marreta.fatorDaPotencia, parteDoMonte };
  }
  const vezes = ferramenta === 'grabber' ? Math.max(pegador.puxadasPorSegundo, ritmo) : ritmo;
  return { segundos: 1 / vezes, puxadas: 1, parteDoMonte: 0 };
}

/** Peças por segundo neste monte. O gancho conta puxando para trás. `testes/regras/loja` confere com o medido. */
export function pecasPorSegundo(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
  nivel: number,
  monte: Alvo,
): number {
  const area = dadosDe(estado).areas[monte.area];
  if (!area) return 0;
  const { strength: forca, capacidade } = pegarNumerosDe(estado);
  const batida = batidaDe(estado, ferramenta, nivel);
  const resistencia = area.resistencia * REGRAS_DO_ALVO.pile.fatorDaResistencia;
  const pecas = Math.max(
    (forca * potenciaDoNivel(ferramenta, nivel) * batida.puxadas) / resistencia,
    Math.ceil(monte.pecas * batida.parteDoMonte),
  );
  return Math.min(pecas, monte.pecas, capacidade) / batida.segundos;
}

/** Quanto cada nível soma à força do puxão, sem contar as peças a mais que o gancho prende. */
export const forcaDoPuxao = (nivel: number): number =>
  1 + Math.max(0, nivel - 1) * NIVEIS_DA_FERRAMENTA.forcaPorNivel;

/** Segundos de jato até a mancha sumir; nulo onde não há mancha. */
export function segundosPorMancha(estado: EstadoDoJogo, nivel: number): number | null {
  const mancha = exemploDe(estado, (alvo) => alvo.tipo === 'dirt');
  if (!mancha) return null;
  const { strength: forca, puxadasPorSegundo } = pegarNumerosDe(estado);
  const total = lavarTotal(dadosDe(estado), mancha);
  const porSegundo = forca * potenciaDoNivel('hose', nivel) * puxadasPorSegundo;
  return Math.min(LAVAGEM.mangueiraEmSegundos, total / porSegundo);
}
