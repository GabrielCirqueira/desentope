// As ferramentas da pessoa: ter, comprar e trocar.
import {
  CUSTO_DAS_FERRAMENTAS_DE_GARI,
  FERRAMENTA_INICIAL,
  type IdDaFerramentaDeGari,
  LIMITES_DO_NIVEL_DA_FERRAMENTA,
  type Material,
} from '#configuracao/ferramentas/comum/ferramentas';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { EstadoDoGesto } from '#regras/ferramentas/comum/gestos';
import type { EstadoDoGancho } from '#regras/ferramentas/gancho/gancho';
import type { EstadoDoJato } from '#regras/ferramentas/mangueira/jato';
import type { CargaDoRastelo } from '#regras/ferramentas/rastelo/carga-do-rastelo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { areasProntas } from '#regras/regioes/portoes';

/** As ferramentas da pessoa e o que cada gesto guarda. Parte do estado do jogo. */
export interface ParteDasFerramentas {
  /** As ferramentas de gari: as compradas e a da mão. */
  ferramentas: EstadoDasFerramentas;
  /** O que cada gesto de ferramenta guarda (pá cheia, sequência do pegador). */
  gesto: EstadoDoGesto;
  /** O gancho no ar, preso ou voltando. */
  hook: EstadoDoGancho;
  /** O jato da mangueira. */
  jato: EstadoDoJato;
  /** As folhas presas no rastelo, até soltar o botão. */
  cargaDoRastelo: CargaDoRastelo;
}

/** As ferramentas que a pessoa tem e a que está na mão (ou nenhuma). */
export interface EstadoDasFerramentas {
  /** Nível de cada ferramenta comprada. As mãos não entram. */
  niveis: Partial<Record<IdDaFerramentaDeGari, number>>;
  segurado: IdDaFerramentaDeGari | null;
}

export function criarFerramentas(): EstadoDasFerramentas {
  return { niveis: { [FERRAMENTA_INICIAL]: 1 }, segurado: FERRAMENTA_INICIAL };
}

/** As mãos são de todo mundo; as outras, de quem comprou. */
export const possuiFerramenta = (
  ferramentas: EstadoDasFerramentas | undefined,
  ferramenta: IdDaFerramentaDeGari,
): boolean => ferramenta === 'hands' || (ferramentas?.niveis[ferramenta] ?? 0) > 0;

/** O material do alvo. O lodo não é alvo: ele tem o próprio material, `sludge`. */
export function materialDe(alvo: Alvo): Material {
  if (alvo.tipo === 'drain') return 'drain';
  if (alvo.tipo === 'big') return 'big';
  if (alvo.tipo === 'dirt') return 'stain';
  return alvo.material;
}

/** Um monte que a mangueira lava. O de lama é lama até o fim: não há o que mostrar embaixo. */
export const podeBeLavado = (alvo: Alvo): boolean =>
  alvo.tipo === 'pile' && alvo.pecasRestantes > 0 && materialDe(alvo) !== 'mud';

/** As ferramentas que tiram este alvo, no mapa desta partida. */
export const quemTira = (estado: EstadoDoJogo, alvo: Alvo): readonly IdDaFerramentaDeGari[] =>
  dadosDe(estado).tiradoPor[materialDe(alvo)];

/** O que falta para a ferramenta liberar. */
export interface Falta {
  regiao: IdDaRegiao;
  /** A região ainda não foi alcançada. */
  semRegiao: boolean;
  areas: number;
  faltam: number;
}

/** Nulo quando já dá para comprar; liberada, não fecha mais. */
export function faltaParaLiberar(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
): Falta | null {
  const pede = dadosDe(estado).liberacao[ferramenta];
  if (!pede || possuiFerramenta(estado.ferramentas, ferramenta)) return null;
  const { regiao, areas } = pede;
  const semRegiao =
    regiao !== 'plaza' && regiao !== estado.regiao && !estado.lugaresDaRegiao[regiao];
  const faltam = Math.max(0, areas - areasProntas(estado, regiao));
  return semRegiao || faltam > 0 ? { regiao, semRegiao, areas, faltam } : null;
}

export const estaLiberada = (estado: EstadoDoJogo, ferramenta: IdDaFerramentaDeGari): boolean =>
  faltaParaLiberar(estado, ferramenta) === null;

/**
 * Esta ferramenta tira este alvo? As mãos catam qualquer solto e nada além. Os outros alvos pedem
 * a ferramenta do material.
 */
export function tiraDaFerramenta(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari | null,
  alvo: Alvo,
): boolean {
  if (!ferramenta) return false;
  if (alvo.tipo === 'loose' && ferramenta === 'hands') return true;
  return quemTira(estado, alvo).includes(ferramenta);
}

/** Passa a ferramenta para a mão, se a pessoa a tem. As mãos são sempre dela. */
export function escolherFerramenta(
  ferramentas: EstadoDasFerramentas,
  ferramenta: IdDaFerramentaDeGari | null,
): void {
  if (ferramenta === null || ferramenta === 'hands' || (ferramentas.niveis[ferramenta] ?? 0) > 0)
    ferramentas.segurado = ferramenta;
}

/** A ferramenta que a mira manda pegar: a que a pessoa já tem, a que já dá para comprar ou a primeira. */
export function ferramentaNecessaria(estado: EstadoDoJogo, alvo: Alvo): IdDaFerramentaDeGari {
  const opcoes = quemTira(estado, alvo);
  const possuido = opcoes.find((ferramenta) => possuiFerramenta(estado.ferramentas, ferramenta));
  return possuido ?? opcoes.find((f) => estaLiberada(estado, f)) ?? opcoes[0] ?? 'hands';
}

/** O nível mais alto que a pessoa pode comprar agora: abrir a feira e o parque libera mais. */
export function limiteDoNivelDaFerramenta(estado: EstadoDoJogo): number {
  if (estado.regioesAbertas.includes('park')) return LIMITES_DO_NIVEL_DA_FERRAMENTA.park;
  return estado.regioesAbertas.includes('market')
    ? LIMITES_DO_NIVEL_DA_FERRAMENTA.market
    : LIMITES_DO_NIVEL_DA_FERRAMENTA.plaza;
}

/** Preço de comprar a ferramenta (nível 0) ou de subir para o nível seguinte. */
export function pegarCustoDaFerramenta(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
): number | null {
  const preco = CUSTO_DAS_FERRAMENTAS_DE_GARI[ferramenta];
  const nivel = estado.ferramentas.niveis[ferramenta] ?? 0;
  if (!preco || nivel >= limiteDoNivelDaFerramenta(estado)) return null;
  return Math.round(preco.custoDaBase * preco.crescimentoDoCusto ** nivel);
}

/** Compra a ferramenta, ou o nível seguinte dela. A primeira compra já a põe na mão. */
export function comprarFerramenta(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
  eventos: EventoDoJogo[],
): void {
  const custo = pegarCustoDaFerramenta(estado, ferramenta);
  if (custo === null || estado.dinheiro < custo || !estaLiberada(estado, ferramenta)) return;
  estado.dinheiro -= custo;
  const nivel = (estado.ferramentas.niveis[ferramenta] ?? 0) + 1;
  estado.ferramentas.niveis[ferramenta] = nivel;
  if (nivel === 1) estado.ferramentas.segurado = ferramenta;
  eventos.push({ type: 'ferramentaComprada', ferramenta, nivel });
}
