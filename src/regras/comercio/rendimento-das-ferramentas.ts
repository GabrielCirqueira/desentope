// Quanto cada ferramenta rende neste nível, para a barraca mostrar. É a mesma conta de quem puxa:
// `scripts/medir/rendimento.ts` compara os dois.

import { MELHORIAS } from '#configuracao/comercio/melhorias';
import {
  GESTOS,
  type IdDaFerramentaDeGari,
  type Material,
  NIVEIS_DA_FERRAMENTA,
  TIRADO_POR,
} from '#configuracao/ferramentas/comum/ferramentas';
import { NIVEIS_DO_MACHADO } from '#configuracao/ferramentas/golpe/niveis-do-machado';
import { NIVEIS_DA_PA } from '#configuracao/ferramentas/pa/niveis-da-pa';
import { LAVAGEM, REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import { LODO } from '#configuracao/lodo/lodo';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { potenciaDoNivel } from '#regras/ferramentas/comum/gestos';
import { faixaDaPa, noNivel } from '#regras/ferramentas/comum/marcos-de-nivel';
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

/** `naFaixa`: a pá solta na faixa clara. Sem isso, o botão fica segurado. */
function batidaDe(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
  nivel: number,
  naFaixa: boolean,
): Batida {
  const { puxadasPorSegundo: ritmo } = pegarNumerosDe(estado);
  const { shovel: pa, axe: machado, sledgehammer: marreta, grabber: pegador } = GESTOS;
  if (ferramenta === 'shovel')
    return {
      segundos: naFaixa
        ? pa.cargaEmSegundos * faixaDaPa(nivel).from + NIVEIS_DA_FERRAMENTA.soltarEmSegundos
        : pa.cargaEmSegundos,
      puxadas: (naFaixa ? pa.fatorBom : pa.fatorAutomatico) * (ritmo / MELHORIAS.speed.valorDaBase),
      parteDoMonte: naFaixa ? noNivel(NIVEIS_DA_PA.parteDoMonte, nivel) : 0,
    };
  if (ferramenta === 'axe') {
    const segundos = machado.golpeEmSegundos;
    const parteDoMonte = noNivel(NIVEIS_DO_MACHADO.parteDoMonte, nivel);
    return { segundos, puxadas: ritmo * segundos * machado.fatorDaPotencia, parteDoMonte };
  }
  if (ferramenta === 'sledgehammer') {
    const golpe = marreta.elevacaoEmSegundos + marreta.quedaEmSegundos;
    const segundos = golpe + NIVEIS_DA_FERRAMENTA.soltarEmSegundos;
    return { segundos, puxadas: ritmo * golpe * marreta.fatorDaPotencia, parteDoMonte: 0 };
  }
  const vezes = ferramenta === 'grabber' ? Math.max(pegador.puxadasPorSegundo, ritmo) : ritmo;
  return { segundos: 1 / vezes, puxadas: 1, parteDoMonte: 0 };
}

/** Peças por segundo neste monte. O gancho conta puxando para trás. */
export function pecasPorSegundo(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
  nivel: number,
  monte: Alvo,
  naFaixa = false,
): number {
  const area = dadosDe(estado).areas[monte.area];
  if (!area) return 0;
  const { strength: forca, capacidade } = pegarNumerosDe(estado);
  const batida = batidaDe(estado, ferramenta, nivel, naFaixa);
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

/** Quantas vezes o Escovão passa no mesmo lugar para limpar o lodo da área de agora. */
export function passadasDoLodo(estado: EstadoDoJogo): number {
  const { espessura } = estado.lodo;
  const grossura = espessura[estado.indiceDaArea] ?? espessura[espessura.length - 1] ?? 1;
  const parte = Math.max(
    LODO.fracaoDaPassadaMinima,
    Math.min(1, pegarNumerosDe(estado).strength / grossura),
  );
  return Math.ceil(1 / parte - 1e-9);
}

export interface Comparacao {
  material: Material;
  /** Na ordem de sempre: quem tira o material e quanto rende hoje. */
  ferramentas: { ferramenta: IdDaFerramentaDeGari; porSegundo: number }[];
  /** A pá, para quem solta na faixa clara. */
  naFaixa: number | null;
}

/** Duas ferramentas para o mesmo material: qual está rendendo mais hoje. */
export function compararFerramentas(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
): Comparacao | null {
  const monte = exemploDe(estado, (alvo) => {
    const quem = TIRADO_POR[materialDe(alvo)];
    return alvo.tipo === 'pile' && quem.length === 2 && quem.includes(ferramenta);
  });
  if (!monte) return null;
  const nivelHoje = (id: IdDaFerramentaDeGari): number => estado.ferramentas.niveis[id] ?? 0;
  const material = materialDe(monte);
  const ferramentas = TIRADO_POR[material].map((id) => ({
    ferramenta: id,
    porSegundo: pecasPorSegundo(estado, id, Math.max(1, nivelHoje(id)), monte),
  }));
  const temPa = TIRADO_POR[material].includes('shovel');
  const nivelDaPa = Math.max(1, nivelHoje('shovel'));
  return {
    material,
    ferramentas,
    naFaixa: temPa ? pecasPorSegundo(estado, 'shovel', nivelDaPa, monte, true) : null,
  };
}
