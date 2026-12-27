// O que cada ferramenta rende, em palavras. A conta é das regras; aqui ela só vira texto.

import {
  GESTOS,
  type IdDaFerramentaDeGari,
  type Material,
} from '#configuracao/ferramentas/comum/ferramentas';
import { FERRAMENTAS_DO_CHAO } from '#configuracao/lodo/escovoes';
import {
  compararFerramentas,
  forcaDoPuxao,
  monteDeExemplo,
  passoNaLamaDaArea,
  pecasPorSegundo,
  segundosPorMancha,
} from '#regras/comercio/rendimento-das-ferramentas';
import { alcanceEm } from '#regras/ferramentas/comum/gestos';
import { limiteDoRasteloEm } from '#regras/ferramentas/rastelo/carga-do-rastelo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { type ChaveDoTexto, t } from '#textos/textos';

export const decimal = (valor: number, lugares: number): string =>
  valor.toLocaleString('pt-BR', { maximumFractionDigits: lugares });

const metros = (valor: number): string => t('card.meters', { valor: decimal(valor, 2) });

/** De 100 para cima, sem casas. */
const ritmo = (valor: number): string => decimal(valor, valor < 100 ? 1 : 0);

function ritmoDoMonte(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
  nivel: number,
): string {
  const monte = monteDeExemplo(estado, ferramenta);
  return monte ? ritmo(pecasPorSegundo(estado, ferramenta, nivel, monte)) : '—';
}

function segundosDaMancha(estado: EstadoDoJogo, nivel: number): string {
  const segundos = segundosPorMancha(estado, nivel);
  return segundos === null ? '—' : t('stall.seconds', { valor: decimal(segundos, 2) });
}

/** O número principal de cada ferramenta neste nível: o que mais se sente. */
export function valorDaFerramenta(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
  nivel: number,
): string {
  switch (ferramenta) {
    case 'scrubber':
      return metros(FERRAMENTAS_DO_CHAO[nivel - 1]?.larguraEmMetros ?? 0);
    case 'rake':
      return t('stall.leaves', { valor: limiteDoRasteloEm(nivel) });
    case 'hook':
      return t('stall.percent', { valor: Math.round(forcaDoPuxao(nivel) * 100) });
    case 'hose':
      return segundosDaMancha(estado, nivel);
    default:
      return ritmoDoMonte(estado, ferramenta, nivel);
  }
}

/** "Alcance: 7,5 m → 7,75 m", nas ferramentas que alcançam mais longe a cada nível. */
export function textoDoAlcance(
  ferramenta: IdDaFerramentaDeGari,
  nivel: number,
  sobe: boolean,
): string | null {
  if (!(ferramenta in GESTOS.alcanceEmMetros)) return null;
  const agora = metros(alcanceEm(ferramenta, nivel));
  const depois = sobe ? ` → ${metros(alcanceEm(ferramenta, nivel + 1))}` : '';
  return `${t('stall.reach')}: ${agora}${depois}`;
}

export function textoDasPassadas(estado: EstadoDoJogo): string {
  const parte = Math.round(passoNaLamaDaArea(estado) * 100);
  return parte >= 100 ? t('stall.passesOne') : t('stall.passes', { agora: parte });
}

const nomeDoMaterial = (material: Material): string => t(`layer.${material}` as ChaveDoTexto);

/** "Concreto, hoje: pá 2,4/s (4,8 na faixa clara), marreta 3/s". */
export function textoDaComparacao(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
): string | null {
  const comparacao = compararFerramentas(estado, ferramenta);
  if (!comparacao) return null;
  const partes = comparacao.ferramentas.map(({ ferramenta: id, porSegundo }) => {
    const texto = t('stall.comparePart', {
      ferramenta: t(`tool.${id}` as ChaveDoTexto).toLowerCase(),
      valor: ritmo(porSegundo),
    });
    if (id !== 'shovel' || comparacao.naFaixa === null) return texto;
    return `${texto} (${t('stall.compareBand', { valor: ritmo(comparacao.naFaixa) })})`;
  });
  const material = nomeDoMaterial(comparacao.material);
  return t('stall.compare', { material, ferramentas: partes.join(', ') });
}
