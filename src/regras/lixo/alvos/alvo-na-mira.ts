// Qual alvo está na mira e o que dizer dele.
import { GESTOS, type IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { CAMERA } from '#configuracao/jogador/camera';
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import { REGRAS_DO_ALVO, type TipoDoAlvo } from '#configuracao/lixo/tipos-de-alvo';
import { parteLimpaParaRalo, raloRestanteParaLimpo } from '#regras/agua/ralos';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { alcanceDe } from '#regras/ferramentas/comum/gestos';
import {
  podeBeLavado,
  possuiFerramenta,
  tiraDaFerramenta,
} from '#regras/ferramentas/comum/posse-e-troca';
import { melhorFerramenta } from '#regras/ferramentas/comum/sugestao';
import { quantidadeDeRastelos } from '#regras/ferramentas/rastelo/carga-do-rastelo';
import { finalOcupado } from '#regras/final/final-ocupado';
import { type Alvo, ehDesabou } from '#regras/lixo/alvos/alvo';
import { recolherProximoDaqui } from '#regras/lixo/alvos/grade-de-alvos';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { pegarEspacoLivre } from '#regras/lixo/mochila/mochila';
import type { EstadoDoJogo } from '#regras/partida/estado';

export interface Ponto {
  x: number;
  y: number;
  z: number;
}

/** Os alvos que se miram e puxam. */
export const PUXADO: readonly TipoDoAlvo[] = ['pile', 'big', 'drain'];
export type TipoPuxado = 'pile' | 'big' | 'drain';

const RADIANOS = Math.PI / 180;
const candidatos: number[] = [];
const olho: Ponto = { x: 0, y: 0, z: 0 };
const olhar: Ponto = { x: 0, y: 0, z: 0 };
export function lerOlho({ jogador }: EstadoDoJogo): void {
  olho.x = jogador.x;
  olho.y = jogador.y + CAMERA.alturaDoOlhoEmMetros;
  olho.z = jogador.z;
  olhar.x = -Math.sin(jogador.giro) * Math.cos(jogador.inclinacao);
  olhar.y = Math.sin(jogador.inclinacao);
  olhar.z = -Math.cos(jogador.giro) * Math.cos(jogador.inclinacao);
}

/** O ponto que se mira no alvo, um pouco acima do chão dele. */
export function pegarCentroDoAlvo(alvo: Alvo, saida: Ponto): Ponto {
  saida.x = alvo.x;
  saida.y = alvo.y + MIRA.alturaDoCentroEmMetros[alvo.tipo];
  saida.z = alvo.z;
  return saida;
}

/** Ângulo, em radianos, entre o olhar e o alvo; infinito se está além do alcance. */
export function anguloPara(alvo: Alvo, alcance: number): number {
  const dx = alvo.x - olho.x;
  const dy = alvo.y + MIRA.alturaDoCentroEmMetros[alvo.tipo] - olho.y;
  const dz = alvo.z - olho.z;
  // O alcance conta no chão, a partir da pessoa: a altura dos olhos não encurta o braço.
  if (Math.hypot(dx, dz) > alcance) return Number.POSITIVE_INFINITY;
  const comprimento = Math.hypot(dx, dy, dz);
  if (comprimento < 1e-6) return 0;
  const cos = (dx * olhar.x + dy * olhar.y + dz * olhar.z) / comprimento;
  return Math.acos(Math.max(-1, Math.min(1, cos)));
}

/** Cravado, o rastelo e o gancho seguem presos ao alvo enquanto a pessoa recua. */
function arrastoDe(estado: EstadoDoJogo): number {
  if (estado.ferramentas.segurado === 'rake') return GESTOS.rake.arrastoEmMetros;
  return estado.ferramentas.segurado === 'hook' && estado.hook.etapa === 'stuck'
    ? GESTOS.hook.arrastoEmMetros
    : 0;
}

/** Segurando o botão, o alvo continua o mesmo até acabar, sair do alcance ou a mira virar. */
function aindaPreso(atual: Alvo | undefined, alcance: number): boolean {
  if (!atual || atual.pecasRestantes === 0 || ehDesabou(atual)) return false;
  return anguloPara(atual, alcance) <= MIRA.travaEmGraus * RADIANOS;
}

/** Entre um tranco e outro o botão está solto, mas o gancho continua no objeto grande. */
const entreTrancos = (estado: EstadoDoJogo, atual: Alvo | undefined): boolean =>
  estado.hook.etapa === 'stuck' && atual?.tipo === 'big';

/**
 * O alvo que a pessoa quer usar, ou -1. Nota = ângulo e distância, com vantagem para o atual.
 * `held`: o botão está segurado, e então o alvo fica preso.
 */
export function escolherAlvo(estado: EstadoDoJogo, segurado: boolean): number {
  if (estado.terminado || finalOcupado(estado)) return -1;
  lerOlho(estado);
  const atual = estado.alvos[estado.alvoDaMira];
  const alcance = alcanceDe(estado);
  if ((segurado || entreTrancos(estado, atual)) && aindaPreso(atual, alcance + arrastoDe(estado)))
    return estado.alvoDaMira;
  recolherProximoDaqui(estado.alvos, estado.jogador.x, estado.jogador.z, candidatos, alcance);
  let melhor = -1;
  let melhorPlacar = Number.POSITIVE_INFINITY;
  for (const indice of candidatos) {
    const alvo = estado.alvos[indice];
    // Solto e mancha não se miram: a ferramenta de chão pega ao passar.
    if (!alvo || alvo.pecasRestantes === 0 || !PUXADO.includes(alvo.tipo) || ehDesabou(alvo))
      continue;
    const angulo = anguloPara(alvo, alcance);
    const cone = MIRA.coneEmGraus * RADIANOS;
    if (angulo > cone) continue;
    const distancia = Math.hypot(alvo.x - olho.x, alvo.z - olho.z) / alcance;
    let placar = angulo / cone + MIRA.pesoDaDistancia * distancia;
    if (indice === estado.alvoDaMira) placar -= MIRA.bonusAtual;
    if (placar < melhorPlacar) {
      melhorPlacar = placar;
      melhor = indice;
    }
  }
  return melhor;
}

/**
 * Sem nada ao alcance: um monte ou objeto grande bem no meio da mira, um pouco mais longe, que a
 * ferramenta da mão tiraria. A mira diz para chegar perto.
 */
export function escolherAlvoLonge(estado: EstadoDoJogo): number {
  if (estado.alvoDaMira >= 0 || estado.terminado || finalOcupado(estado)) return -1;
  lerOlho(estado);
  const alcance = alcanceDe(estado) * MIRA.parteDoAlcanceDaDica;
  recolherProximoDaqui(estado.alvos, estado.jogador.x, estado.jogador.z, candidatos, alcance);
  let melhor = -1;
  let melhorAngulo = MIRA.coneLongeEmGraus * RADIANOS;
  for (const indice of candidatos) {
    const alvo = estado.alvos[indice];
    if (!alvo || alvo.pecasRestantes === 0 || ehDesabou(alvo)) continue;
    if (alvo.tipo !== 'pile' && alvo.tipo !== 'big') continue;
    const angulo = anguloPara(alvo, alcance);
    if (angulo > melhorAngulo || !tiraDaFerramenta(estado, estado.ferramentas.segurado, alvo))
      continue;
    melhorAngulo = angulo;
    melhor = indice;
  }
  return melhor;
}

/** O ponto mirado, para os efeitos e o realce. Falso se não há alvo. */
export function pegarPontoDaMira(estado: EstadoDoJogo, saida: Ponto): boolean {
  const alvo = estado.alvos[estado.alvoDaMira];
  if (!alvo || alvo.pecasRestantes === 0) return false;
  pegarCentroDoAlvo(alvo, saida);
  return true;
}

export type DicaDoAlvo =
  | { tipo: 'none' | 'full' }
  | { tipo: 'use'; alvo: TipoPuxado; lavado: boolean }
  /** A mangueira num monte ainda sujo, ou já lavado. */
  | { tipo: 'wash'; done: boolean }
  /** O ralo ainda não liberou: quanto da área em volta já foi limpo, de 0 a 1. */
  | { tipo: 'locked'; parteLimpa: number }
  /** O concreto espera: faltam estas áreas limpas. */
  | { tipo: 'areaLocked'; faltando: number }
  /** Há um alvo na mira, mas longe demais. */
  | { tipo: 'far' }
  /** A ferramenta da mão não tira este alvo: `need` é a certa e `owned`, se já é da pessoa. */
  | { tipo: 'wrong'; precisar: IdDaFerramentaDeGari; possuido: boolean };

/** O que dizer sobre o alvo mirado: o verbo do tipo ou mochila cheia. */
export function pegarDicaDoAlvo(estado: EstadoDoJogo): DicaDoAlvo {
  const alvo = estado.alvos[estado.alvoDaMira];
  if (!alvo || alvo.pecasRestantes === 0) return { tipo: estado.alvoLonge >= 0 ? 'far' : 'none' };
  const faltando = areasParaLiberar(estado, alvo);
  if (faltando > 0) return { tipo: 'areaLocked', faltando };
  const regras = REGRAS_DO_ALVO[alvo.tipo];
  const numeros = pegarNumerosDe(estado);
  const restante = alvo.tipo === 'drain' ? raloRestanteParaLimpo(estado, alvo.area) : 0;
  if (restante > 0) return { tipo: 'locked', parteLimpa: parteLimpaParaRalo(estado, alvo.area) };
  if (estado.ferramentas.segurado === 'hose' && podeBeLavado(alvo))
    return { tipo: 'wash', done: alvo.lavagem >= 1 };
  const rastelando = estado.ferramentas.segurado === 'rake' && quantidadeDeRastelos(estado) > 0;
  if (regras.mochilaDosUsos && !rastelando && pegarEspacoLivre(estado, numeros.capacidade) === 0)
    return { tipo: 'full' };
  if (!tiraDaFerramenta(estado, estado.ferramentas.segurado, alvo)) {
    const precisar = melhorFerramenta(estado, alvo);
    return { tipo: 'wrong', precisar, possuido: possuiFerramenta(estado.ferramentas, precisar) };
  }
  // A mira só escolhe alvos que se puxam.
  return { tipo: 'use', alvo: alvo.tipo as TipoPuxado, lavado: alvo.lavagem >= 1 };
}
