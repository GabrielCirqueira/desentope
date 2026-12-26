// O botão de usar no alvo mirado.
import { GESTOS, MAOS } from '#configuracao/ferramentas/comum/ferramentas';
import { MARCOS } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { TOTAIS_DA_AREA } from '#configuracao/lixo/areas-da-praca';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import { TEMPOS } from '#configuracao/partida/passo-fixo';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { passoDoCombo, potenciaDoGesto } from '#regras/ferramentas/comum/gestos';
import { nivelDe, noNivel } from '#regras/ferramentas/comum/marcos-de-nivel';
import {
  molharVizinhos,
  rodarRachadura,
  vazioAutomatico,
} from '#regras/ferramentas/comum/niveis-altos';
import {
  ferramentaNecessaria,
  podeBeLavado,
  tiraDaFerramenta,
} from '#regras/ferramentas/comum/posse-e-troca';
import { arrancado, atualizarGancho } from '#regras/ferramentas/gancho/gancho';
import { atualizarGolpe, ehFerramentaDoGolpe, zerarGolpe } from '#regras/ferramentas/golpe/golpe';
import { aplicarLavagem } from '#regras/ferramentas/mangueira/lavar';
import { atualizarPa } from '#regras/ferramentas/pa/pa';
import { agarrarSolto, usarMaos } from '#regras/ferramentas/pegador/catar';
import { finalOcupado } from '#regras/final/final-ocupado';
import { type Alvo, aplicarDano, type Potencia } from '#regras/lixo/alvos/alvos';
import { usarAlvo } from '#regras/lixo/alvos/regra-por-tipo';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { catar } from '#regras/lixo/mochila/recolher-punhado';
import { totalDoGrande } from '#regras/objetos-grandes/objetos-grandes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { pegarItensDoRaroVisivel, recolherRaroNoAlcance } from '#regras/raros/raros';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const tiradoPorArea: number[] = [];

/**
 * Ponte para o resto do jogo, que ainda fala em camadas: cada acontecimento dos alvos vira o
 * antigo da área correspondente (a área é a camada de mesmo número). Quem lê o evento antigo
 * (som, conquistas, tela de área limpa, dicas) segue funcionando. Um punhado catado de uma vez
 * vira um evento só por área, para a tela não tremer uma vez por peça.
 * TODO: cada um passa a ouvir os eventos novos, e a ponte sai.
 */
function ponte(
  estado: EstadoDoJogo,
  from: number,
  eventos: EventoDoJogo[],
  paraMochila: boolean,
): void {
  const fim = eventos.length;
  let batida = -1;
  tiradoPorArea.length = 0;
  for (let i = from; i < fim; i++) {
    const evento = eventos[i];
    if (evento?.type === 'pecaLevada') {
      tiradoPorArea[evento.area] = (tiradoPorArea[evento.area] ?? 0) + evento.quantidade;
    }
    if (evento?.type === 'alvoAtingido') batida = estado.alvos[evento.alvo]?.area ?? -1;
  }
  let tirou = false;
  for (const [area, quantidade] of tiradoPorArea.entries()) {
    if (!quantidade) continue;
    tirou = true;
    eventos.push({ type: 'pecaTirada', indiceDaArea: area, quantidade, paraMochila });
  }
  if (!tirou && batida >= 0) eventos.push({ type: 'pecaAtingida', indiceDaArea: batida });
}

/**
 * Os campos antigos seguem a área em que a pessoa mexeu por último. `piecesLeft` guarda a mesma
 * fração que falta da área, nas peças da camada de mesmo número, para a barra, os raros e a
 * música seguirem coerentes até os tópicos que os refazem.
 */
export function seguirFoco(estado: EstadoDoJogo, area: number, dano: number): void {
  const esquerda = estado.areas[area]?.pecasRestantes ?? 0;
  const pecasDaArea = MATERIAIS[area]?.pecas ?? 0;
  estado.indiceDaArea = area;
  estado.pecasRestantes =
    esquerda === 0 ? 0 : Math.ceil((esquerda / (TOTAIS_DA_AREA[area] ?? 1)) * pecasDaArea);
  estado.dano = dano;
}

/** Usa um alvo uma vez, como o botão faria: o deslize cata os soltos por onde passa. */
export function usarAlvoUmaVez(estado: EstadoDoJogo, alvo: Alvo, eventos: EventoDoJogo[]): void {
  usarUmaVez(estado, alvo, eventos);
}

const potenciaDe = (estado: EstadoDoJogo): Potencia => {
  const { strength: forca, capacidade, alcanceEmMetros } = pegarNumerosDe(estado);
  return potenciaDoGesto(estado, { strength: forca, capacidade, alcanceEmMetros });
};

/** A ferramenta de chão passou no alvo: o solto é catado, a mancha gasta o tempo deste passo. */
export function usarPorFerramenta(
  estado: EstadoDoJogo,
  alvo: Alvo,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  const potencia = potenciaDe(estado);
  const from = eventos.length;
  if (alvo.tipo === 'dirt') {
    const quantia = potencia.strength * pegarNumerosDe(estado).puxadasPorSegundo * dtEmSegundos;
    aplicarLavagem(estado, alvo.indice, potencia, eventos, quantia);
  } else if (alvo.tipo === 'pile') aplicarDano(estado, alvo.indice, potencia, eventos);
  else catar(estado, alvo.indice, potencia, eventos);
  if (eventos.length === from) return;
  ponte(estado, from, eventos, REGRAS_DO_ALVO[alvo.tipo].mochilaDosUsos);
  seguirFoco(estado, alvo.area, alvo.dano);
}

interface Puxada {
  /** Quantas vezes a força de uma puxada comum. */
  fator?: number;
  /** A força mínima, seja qual for a da pessoa. */
  menos?: number;
  /** As peças vão direto para a caçamba, vendidas. */
  paraCacamba?: boolean;
}
const SIMPLES: Puxada = {};

/** Uma puxada no alvo, com a ferramenta da mão. */
export function usarUmaVez(
  estado: EstadoDoJogo,
  alvo: Alvo | undefined,
  eventos: EventoDoJogo[],
  { fator = 1, menos = 0, paraCacamba = false }: Puxada = SIMPLES,
): void {
  const potencia = potenciaDe(estado);
  potencia.strength = Math.max(potencia.strength * fator, menos);
  potencia.paraCacamba = paraCacamba;
  const from = eventos.length;
  // Um raro à vista e ao alcance vem primeiro: o mesmo clique o recolhe, sem usar a mochila.
  if (recolherRaroNoAlcance(estado, eventos)) {
    ponte(estado, from, eventos, false);
    return;
  }
  // Ferramenta errada não tira nada: o jogo avisa, e a mira ensina qual pegar.
  if (alvo && !tiraDaFerramenta(estado.ferramentas.segurado, alvo)) {
    eventos.push({
      type: 'ferramentaErrada',
      precisar: ferramentaNecessaria(alvo, estado.ferramentas),
    });
    return;
  }
  if (alvo && areasParaLiberar(estado, alvo) > 0) {
    eventos.push({ type: 'alvoPreso', alvo: alvo.indice });
    return;
  }
  if (alvo) usarAlvo(estado, alvo, potencia, eventos);
  if (alvo) molharVizinhos(estado, alvo, potencia, eventos);
  const rastelando = estado.ferramentas.segurado === 'rake';
  const paraMochila =
    !rastelando && !paraCacamba && (!alvo || REGRAS_DO_ALVO[alvo.tipo].mochilaDosUsos);
  ponte(estado, from, eventos, paraMochila);
  seguirFoco(estado, alvo?.area ?? estado.indiceDaArea, alvo?.dano ?? 0);
}

/** A força que derruba a parte do monte de madeira que o nível do machado promete. */
function menosParaMadeira(estado: EstadoDoJogo, alvo: Alvo | undefined): number {
  const area = dadosDe(estado).areas[alvo?.area ?? -1];
  if (estado.ferramentas.segurado !== 'axe' || alvo?.tipo !== 'pile' || !area) return 0;
  const parte = noNivel(MARCOS.axe.parteDoMonte, nivelDe(estado, 'axe'));
  return Math.ceil(alvo.pecas * parte) * area.resistencia * REGRAS_DO_ALVO.pile.fatorDaResistencia;
}

/** Machado e marreta: o golpe sobe, desce e só tira quando encosta. */
function atualizarUsoDoGolpe(
  estado: EstadoDoJogo,
  segurado: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): void {
  const { segurado: ferramenta } = estado.ferramentas;
  const puxadas = atualizarGolpe(estado, segurado && !finalOcupado(estado), dt);
  if (puxadas === 0 || !ehFerramentaDoGolpe(ferramenta)) return;
  const alvo = estado.alvos[estado.alvoDaMira];
  const antes = alvo?.pecasRestantes ?? 0;
  usarUmaVez(estado, alvo, eventos, { fator: puxadas, menos: menosParaMadeira(estado, alvo) });
  if (!alvo || !tiraDaFerramenta(ferramenta, alvo) || areasParaLiberar(estado, alvo) > 0) return;
  const from = eventos.length;
  rodarRachadura(estado, alvo, eventos);
  ponte(estado, from, eventos, true);
  const pecas = antes - alvo.pecasRestantes;
  eventos.push({ type: 'golpeAcertou', ferramenta, alvo: alvo.indice, pecas });
}

/** Quantas puxadas por segundo: o pegador é mais rápido que a Velocidade. */
const puxarTaxa = (estado: EstadoDoJogo): number =>
  estado.ferramentas.segurado === 'grabber'
    ? Math.max(GESTOS.grabber.puxadasPorSegundo, pegarNumerosDe(estado).puxadasPorSegundo)
    : pegarNumerosDe(estado).puxadasPorSegundo;

/** O gancho só puxa depois de prender; as outras ferramentas puxam direto. */
function estaLigado(
  estado: EstadoDoJogo,
  segurado: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): boolean {
  const preso = atualizarGancho(estado, segurado && !finalOcupado(estado), dt, eventos);
  return preso || estado.ferramentas.segurado !== 'hook';
}

/** Pá, machado e marreta têm o próprio tempo. Devolve verdadeiro se é uma delas na mão. */
function usarComTemposProprios(
  estado: EstadoDoJogo,
  segurado: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): boolean {
  if (estado.ferramentas.segurado === 'shovel') {
    atualizarPa(estado, segurado, dt, eventos);
    return true;
  }
  estado.gesto.cargaDaPa = 0;
  if (ehFerramentaDoGolpe(estado.ferramentas.segurado)) {
    atualizarUsoDoGolpe(estado, segurado, dt, eventos);
    return true;
  }
  zerarGolpe(estado.gesto.swing);
  return false;
}

/** Gancho 20: o segundo objeto preso leva a mesma puxada, e sai junto com o primeiro. */
function puxarParceiro(estado: EstadoDoJogo, primeiro: Alvo, eventos: EventoDoJogo[]): void {
  const parceiro = estado.alvos[estado.hook.parceiro];
  if (!parceiro || parceiro.pecasRestantes === 0) return;
  const menos = primeiro.pecasRestantes === 0 ? totalDoGrande(dadosDe(estado), parceiro) : 0;
  usarUmaVez(estado, parceiro, eventos, { menos });
}

/** Pegador 20: o monte de garrafas sob a mira esvazia sem segurar. */
function esvaziarGarrafas(estado: EstadoDoJogo, dt: number, eventos: EventoDoJogo[]): void {
  if (finalOcupado(estado)) return;
  const from = eventos.length;
  const monte = vazioAutomatico(estado, dt, eventos);
  if (!monte) return;
  ponte(estado, from, eventos, true);
  seguirFoco(estado, monte.area, monte.dano);
}

/** O tranco do gancho no objeto grande: solta de uma vez. Verdadeiro se soltou. */
function arrancar(estado: EstadoDoJogo, dt: number, eventos: EventoDoJogo[]): boolean {
  const alvo = estado.alvos[estado.hook.alvo];
  if (!alvo || !arrancado(estado, dt)) return false;
  usarUmaVez(estado, alvo, eventos, { menos: totalDoGrande(dadosDe(estado), alvo) });
  puxarParceiro(estado, alvo, eventos);
  return true;
}

/** Lavar é com o jato (sim/jet), não com puxadas. */
const estaLavando = (estado: EstadoDoJogo, alvo: Alvo): boolean =>
  estado.ferramentas.segurado === 'hose' && podeBeLavado(alvo);

/** Mãos vazias e pegador catam o solto do chão. Verdadeiro se isso gastou a puxada. */
function escolherSolto(
  estado: EstadoDoJogo,
  alvo: Alvo | undefined,
  dt: number,
  eventos: EventoDoJogo[],
): boolean {
  const { segurado } = estado.ferramentas;
  // Mãos vazias sem alvo de puxar: catam o solto mais perto, 4 por segundo.
  if (!alvo && segurado === 'hands') {
    if (usarMaos(estado, dt, eventos)) estado.esperaDaPuxadaEmSegundos = 1 / MAOS.puxadasPorSegundo;
    return true;
  }
  // O pegador recolhe o solto sob a mira e, do nível 15 em diante, o que ficou para trás.
  if (segurado !== 'grabber' || !agarrarSolto(estado, !alvo, eventos)) return false;
  passoDoCombo(estado, true, 0, eventos);
  estado.esperaDaPuxadaEmSegundos = 1 / puxarTaxa(estado);
  return !alvo;
}

/** Segurar o botão puxa o alvo mirado, no ritmo da melhoria de Velocidade. */
export function atualizarUso(
  estado: EstadoDoJogo,
  segurado: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): void {
  estado.esperaDaPuxadaEmSegundos -= dt;
  if (usarComTemposProprios(estado, segurado, dt, eventos)) return;
  if (estado.ferramentas.segurado === 'grabber') passoDoCombo(estado, false, dt, eventos);
  const ligado = estaLigado(estado, segurado, dt, eventos);
  if (arrancar(estado, dt, eventos)) return;
  if (!segurado) {
    esvaziarGarrafas(estado, dt, eventos);
    estado.esperaDaPuxadaEmSegundos = Math.max(estado.esperaDaPuxadaEmSegundos, 0);
    return;
  }
  if (estado.esperaDaPuxadaEmSegundos > 1e-9) return;
  const alvo = estado.alvos[estado.alvoDaMira];
  const raro = pegarItensDoRaroVisivel(estado).length > 0;
  if (finalOcupado(estado)) return;
  if (!raro && escolherSolto(estado, alvo, dt, eventos)) return;
  if (!raro && (!alvo || !ligado || estaLavando(estado, alvo))) return;
  const antes = eventos.length;
  usarUmaVez(estado, alvo, eventos);
  if (alvo && estado.ferramentas.segurado === 'hook') puxarParceiro(estado, alvo, eventos);
  if (estado.ferramentas.segurado === 'grabber' && eventos.length > antes)
    passoDoCombo(estado, true, 0, eventos);
  // Guarda o atraso de até um passo, para o ritmo não cair por arredondamento.
  const resto = Math.max(estado.esperaDaPuxadaEmSegundos, -TEMPOS.passoEmSegundos);
  estado.esperaDaPuxadaEmSegundos = 1 / puxarTaxa(estado) + resto;
}
