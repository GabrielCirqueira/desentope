// O que as ferramentas têm em comum: alcance, potência e sequência.
import {
  GESTOS,
  type IdDaFerramentaDeGari,
  NIVEIS_DA_FERRAMENTA,
} from '#configuracao/ferramentas/comum/ferramentas';
import { TRANCO } from '#configuracao/ferramentas/gancho/tranco';
import { NIVEIS_DA_MARRETA } from '#configuracao/ferramentas/golpe/niveis-da-marreta';
import { NIVEIS_DO_MACHADO } from '#configuracao/ferramentas/golpe/niveis-do-machado';
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import { faixaDaPa, pecasDoGancho } from '#regras/ferramentas/comum/marcos-de-nivel';
import { criarGolpe, type EstadoDoGolpe } from '#regras/ferramentas/golpe/golpe';
import type { Potencia } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** O que cada gesto guarda entre um passo e outro. */
export interface EstadoDoGesto {
  /** Pá: de 0 (vazia) a 1 (cheia). */
  cargaDaPa: number;
  /** Pá: o alvo de onde veio a carga, ou -1. */
  alvoDaPa: number;
  /** Pegador: peças seguidas e o tempo desde a última. */
  combo: number;
  comboEmSegundos: number;
  /** Pegador 20: peças que o monte sozinho já pode soltar. */
  esvaziando: number;
  /** Machado e marreta: o golpe no ar. */
  swing: EstadoDoGolpe;
}

export function criarGesto(): EstadoDoGesto {
  return {
    cargaDaPa: 0,
    alvoDaPa: -1,
    combo: 0,
    comboEmSegundos: 0,
    esvaziando: 0,
    swing: criarGolpe(),
  };
}

/** A pessoa anda para trás em relação ao olhar neste passo? */
export function ehAndandoParaTras(estado: EstadoDoJogo): boolean {
  const { jogador, jogadorAnterior } = estado;
  const dx = jogador.x - jogadorAnterior.x;
  const dz = jogador.z - jogadorAnterior.z;
  const comprimento = Math.hypot(dx, dz);
  if (comprimento < 1e-6) return false;
  const produto = (dx * -Math.sin(jogador.giro) + dz * -Math.cos(jogador.giro)) / comprimento;
  return produto <= GESTOS.paraTrasProduto;
}

/** O alcance da mira com esta ferramenta, neste nível. */
export function alcanceEm(ferramenta: IdDaFerramentaDeGari | null, nivel: number): number {
  const extra =
    ferramenta && ferramenta in GESTOS.alcanceEmMetros
      ? GESTOS.alcanceEmMetros[ferramenta as keyof typeof GESTOS.alcanceEmMetros]
      : 0;
  const bonus = Math.max(0, nivel - 1) * NIVEIS_DA_FERRAMENTA.alcancePorNivelEmMetros;
  return Math.max(MIRA.alcanceEmMetros, extra) + (extra > 0 ? bonus : 0);
}

/** O alcance da mira com a ferramenta da mão. */
export const alcanceDe = (estado: EstadoDoJogo): number =>
  alcanceEm(estado.ferramentas.segurado, nivelDaFerramenta(estado));

/** Quantos marcos acima do 10 este nível já passou. */
function marcasAcima(nivel: number): number {
  let marcas = 0;
  for (const marca of NIVEIS_DA_FERRAMENTA.marcos) if (marca > 10 && nivel >= marca) marcas += 1;
  return marcas;
}

/** Os marcos acima do 10 que a ferramenta da mão já passou. */
export const marcasAltas = (estado: EstadoDoJogo): number => marcasAcima(nivelDaFerramenta(estado));

/** Quantas vezes a força da pessoa esta ferramenta rende neste nível, sem contar o gesto. */
export function potenciaDoNivel(ferramenta: IdDaFerramentaDeGari | null, nivel: number): number {
  const acima = Math.max(0, nivel - 1);
  if (ferramenta === 'sledgehammer') return NIVEIS_DA_MARRETA.crescimentoPorNivel ** acima;
  if (ferramenta === 'axe') return NIVEIS_DO_MACHADO.crescimentoPorNivel ** acima;
  const base = 1 + acima * NIVEIS_DA_FERRAMENTA.forcaPorNivel;
  if (ferramenta === 'grabber') return base * pecasEmUmaVez(nivel);
  if (ferramenta === 'hook') return base * pecasDoGancho(nivel);
  return base;
}

/** Quantas peças saem juntas com a ferramenta da mão. */
export function emUmaVezDe({ ferramentas }: EstadoDoJogo): number {
  if (ferramentas.segurado === 'grabber') return pecasEmUmaVez(ferramentas.niveis.grabber ?? 1);
  return ferramentas.segurado === 'hook' ? pecasDoGancho(ferramentas.niveis.hook ?? 1) : 1;
}

/** A força do gesto: o rastelo junta andando para trás, o gancho puxa mais assim. */
export function potenciaDoGesto(estado: EstadoDoJogo, base: Potencia): Potencia {
  const paraTras = ehAndandoParaTras(estado);
  let fator = 1;
  if (estado.ferramentas.segurado === 'rake') {
    fator = paraTras ? GESTOS.rake.paraTrasFator : GESTOS.rake.emPeFator;
  } else if (estado.ferramentas.segurado === 'hook') {
    const grande = estado.alvos[estado.hook.alvo]?.tipo === 'big';
    if (grande) fator = paraTras ? TRANCO.recuandoFator : 1;
    else fator = paraTras ? GESTOS.hook.paraTrasFator : GESTOS.hook.emPeFator;
  }
  fator *= potenciaDoNivel(estado.ferramentas.segurado, nivelDaFerramenta(estado));
  return { ...base, strength: base.strength * fator, emUmaVez: emUmaVezDe(estado) };
}

/** O nível da ferramenta na mão (1 se não tem nível, como as mãos). */
export function nivelDaFerramenta(estado: EstadoDoJogo): number {
  const segurado = estado.ferramentas.segurado;
  return segurado ? (estado.ferramentas.niveis[segurado] ?? 1) : 1;
}

/** Pegador: 1 peça por vez, 2 no nível 5, 3 no 10, 4 no 15 e 6 no 20. */
function pecasEmUmaVez(nivel: number): number {
  if (nivel >= NIVEIS_DA_FERRAMENTA.seisDoPegadorEm) return 6;
  if (nivel >= NIVEIS_DA_FERRAMENTA.pegadorQuadruploEm) return 4;
  if (nivel >= NIVEIS_DA_FERRAMENTA.pegadorTriploEm) return 3;
  return nivel >= NIVEIS_DA_FERRAMENTA.pegadorDobroEm ? 2 : 1;
}

/** Pegador: cada peça em sequência sobe uma nota; no décimo, um brinde. */
export function passoDoCombo(
  estado: EstadoDoJogo,
  tirou: boolean,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  const gesto = estado.gesto;
  gesto.comboEmSegundos += dtEmSegundos;
  if (!tirou) {
    if (gesto.comboEmSegundos > GESTOS.grabber.vaoDoComboEmSegundos) gesto.combo = 0;
    return;
  }
  gesto.combo = gesto.comboEmSegundos <= GESTOS.grabber.vaoDoComboEmSegundos ? gesto.combo + 1 : 1;
  gesto.comboEmSegundos = 0;
  eventos.push({ type: 'sequencia', passo: gesto.combo });
  if (gesto.combo >= GESTOS.grabber.comprimentoDoCombo) gesto.combo = 0;
}

/** Fator da pá ao soltar: faixa clara joga cheia (o dobro), antes ou depois joga metade. */
export function fatorDaPa(carga: number, nivel: number): number {
  const { fatorBom, fatorDoErro } = GESTOS.shovel;
  const { from, to: ate } = faixaDaPa(nivel);
  return carga >= from && carga <= ate ? fatorBom : fatorDoErro;
}
