// Segurar e andar: a cabeça da ferramenta vai à frente da pessoa e apaga o lodo por onde passa.

import { SEQUENCIA } from '#configuracao/comercio/sem-parar';
import { MARCOS } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import {
  FERRAMENTA_DO_CHAO,
  FERRAMENTAS_DO_CHAO,
  type FerramentaDoChao,
} from '#configuracao/lodo/escovoes';
import { LODO } from '#configuracao/lodo/lodo';
import { VANTAGENS } from '#configuracao/reabertura/lojas';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { finalOcupado } from '#regras/final/final-ocupado';
import { PUXADO } from '#regras/lixo/alvos/alvo-na-mira';
import type { Lodo } from '#regras/lodo/lodo';
import { apagar, type Pincelada } from '#regras/lodo/lodo';
import { CELULA_EM_METROS } from '#regras/lodo/lodo-que-conta';
import { recolherComFerramenta } from '#regras/lodo/recolher-com-o-escovao';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { temVantagem } from '#regras/reabertura/vantagens-das-lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** O lodo do chão e a ferramenta que o limpa. Parte do estado do jogo. */
export interface ParteDoLodo {
  /** O lodo que cobre a praça. */
  lodo: Lodo;
  /** A ferramenta de chão. */
  ferramentaDoChao: EstadoDaFerramentaDoChao;
}

export interface EstadoDaFerramentaDoChao {
  /** Na mão: some quando a mira está num monte, objeto grande ou ralo. */
  equipado: boolean;
  /** Apagando neste passo. */
  limpando: boolean;
  /** Empurrando um rolo de lixo, com a mochila cheia. */
  empurrando: boolean;
  /** Onde a cabeça está. */
  x: number;
  y: number;
  z: number;
  /** Nível 15: o quanto a faixa já cresceu para os lados, de 0 a 1. */
  espalhamento: number;
  /** Quanto saiu neste passo, em unidades da grade. */
  tirado: number;
  esfregadaEmSegundos: number;
  /** "Sem parar": multiplicador do dinheiro do lodo e há quanto tempo limpa sem pausa. */
  sequencia: number;
  sequenciaEmSegundos: number;
  paradoEmSegundos: number;
  /** Centavos que ainda não viraram dinheiro inteiro. */
  restoDoDinheiro: number;
}

export function criarFerramentaDoChao(): EstadoDaFerramentaDoChao {
  return {
    equipado: false,
    limpando: false,
    empurrando: false,
    x: 0,
    y: 0,
    z: 0,
    espalhamento: 0,
    tirado: 0,
    esfregadaEmSegundos: 0,
    sequencia: 1,
    sequenciaEmSegundos: 0,
    paradoEmSegundos: 0,
    restoDoDinheiro: 0,
  };
}

export function pegarFerramentaDoChao(estado: EstadoDoJogo): FerramentaDoChao {
  const ultimo = FERRAMENTAS_DO_CHAO.length - 1;
  return FERRAMENTAS_DO_CHAO[Math.min(ultimo, estado.niveis.size)] as FerramentaDoChao;
}

/** Do nível 15 em diante a faixa cresce sozinha para os dois lados enquanto se limpa. */
function atualizarEspalhamento(
  estado: EstadoDoJogo,
  limpando: boolean,
  dtEmSegundos: number,
): void {
  const { espalhamentoEm, espalhamentoEmSegundos } = MARCOS.scrubber;
  const cabeca = estado.ferramentaDoChao;
  const cresce = limpando && estado.niveis.size + 1 >= espalhamentoEm;
  const mudanca = dtEmSegundos / espalhamentoEmSegundos;
  cabeca.espalhamento = Math.min(
    1,
    Math.max(0, cabeca.espalhamento + (cresce ? mudanca : -mudanca)),
  );
}

/** A largura que sai limpa agora: a da cabeça e, no nível 15, a espuma dos lados. */
export const esfregarLargura = (estado: EstadoDoJogo): number =>
  pegarFerramentaDoChao(estado).larguraEmMetros +
  2 * MARCOS.scrubber.espalhamentoEmMetros * estado.ferramentaDoChao.espalhamento;

/** Correndo, a passada é rasa; o Escovão 20 limpa igual andando ou correndo. */
function rodarParte(estado: EstadoDoJogo): number {
  const { corridaLivreEm, parteDaForcaDaCorrida } = MARCOS.scrubber;
  return estado.correndo && estado.niveis.size + 1 < corridaLivreEm ? parteDaForcaDaCorrida : 1;
}

/** A gigante chega mais perto quanto mais se olha para baixo, para nunca ficar na frente da mira. */
function distanciaGigante(paraBaixo: number): number {
  const {
    pertoEmMetros,
    longeEmMetros,
    elevacaoDoOlhoEmMetros,
    topoEmMetros,
    frenteEmMetros,
    limpoEmRadianos,
  } = FERRAMENTA_DO_CHAO.gigante;
  const acima = FERRAMENTA_DO_CHAO.alturaDoOlhoEmMetros + elevacaoDoOlhoEmMetros - topoEmMetros;
  const limpo = acima / Math.tan(paraBaixo + limpoEmRadianos) - frenteEmMetros;
  return Math.max(pertoEmMetros, Math.min(longeEmMetros, limpo));
}

/** Mirando baixo, a cabeça vem para perto; no horizonte, continua à frente. */
export function distanciaDaCabeca(inclinacao: number, ferramenta: FerramentaDoChao): number {
  const paraBaixo = Math.max(0.01, -inclinacao);
  if (ferramenta.tipo === 'machine') return distanciaGigante(paraBaixo);
  const { pertoEmMetros, longeEmMetros, alturaDoOlhoEmMetros } = FERRAMENTA_DO_CHAO;
  const olhou = Math.max(
    pertoEmMetros,
    Math.min(longeEmMetros, alturaDoOlhoEmMetros / Math.tan(paraBaixo)),
  );
  // Cabeça larga vai um pouco mais à frente.
  return olhou + ferramenta.larguraEmMetros * 0.12;
}

function colocarCabeca(
  estado: EstadoDoJogo,
  ferramenta: FerramentaDoChao,
  aguaEmMetros: number,
): void {
  const cabeca = estado.ferramentaDoChao;
  const { x, z, giro, inclinacao } = estado.jogador;
  const paraFrente = distanciaDaCabeca(inclinacao, ferramenta);
  const lado = ferramenta.esfregadas
    ? Math.sin(cabeca.esfregadaEmSegundos * FERRAMENTA_DO_CHAO.esfregadaEmRadianosPorSegundo) *
      FERRAMENTA_DO_CHAO.esfregadaEmMetros
    : 0;
  cabeca.x = x - Math.sin(giro) * paraFrente + Math.cos(giro) * lado;
  cabeca.z = z - Math.cos(giro) * paraFrente - Math.sin(giro) * lado;
  cabeca.y = Math.max(
    dadosDe(estado).terreno.alturaEm(cabeca.x, cabeca.z) ?? estado.jogador.y,
    aguaEmMetros,
  );
}

/** Lodo paga na hora, sem passar pela mochila. */
function pagar(estado: EstadoDoJogo, restanteAntes: readonly number[]): void {
  const areaDaCelula = CELULA_EM_METROS * CELULA_EM_METROS;
  let dinheiro = 0;
  const zonas = estado.lodo.esquerda.length;
  for (let zona = 0; zona < zonas; zona++) {
    const paraFora = (restanteAntes[zona] ?? 0) - (estado.lodo.esquerda[zona] ?? 0);
    if (paraFora <= 0) continue;
    const bonus = zona === zonas - 1 ? 1 : 1 + FERRAMENTA_DO_CHAO.areaBonus * zona;
    const resistencia = FERRAMENTA_DO_CHAO.resistenciaDaZona[zona] ?? 0;
    dinheiro += (paraFora / LODO.full) * areaDaCelula * resistencia * bonus;
  }
  const cabeca = estado.ferramentaDoChao;
  pagarCentavos(
    estado,
    dinheiro * FERRAMENTA_DO_CHAO.dinheiroPorMetroDaResistencia * cabeca.sequencia,
  );
}

/** Reaproveitada a cada quadro; ganha o tamanho das zonas da região de agora. */
const antes: number[] = [];

/** Apaga o lodo num trecho e paga por ele. Devolve quanto saiu. */
export function lavarLinha(estado: EstadoDoJogo, pincelada: Pincelada): number {
  antes.length = estado.lodo.esquerda.length;
  for (let zona = 0; zona < antes.length; zona++) antes[zona] = estado.lodo.esquerda[zona] ?? 0;
  const tirado = apagar(estado.lodo, estado.alvos, pincelada);
  if (tirado > 0) pagar(estado, antes);
  return tirado;
}

/** Junta centavos até virarem dinheiro inteiro. */
export function pagarCentavos(estado: EstadoDoJogo, dinheiro: number): void {
  const cabeca = estado.ferramentaDoChao;
  cabeca.restoDoDinheiro += dinheiro;
  const inteiro = Math.floor(cabeca.restoDoDinheiro);
  cabeca.restoDoDinheiro -= inteiro;
  estado.dinheiro += inteiro;
}

export function atualizarFerramentaDoChao(
  estado: EstadoDoJogo,
  segurado: boolean,
  dtEmSegundos: number,
  aguaEmMetros: number,
  eventos: EventoDoJogo[],
): void {
  const cabeca = estado.ferramentaDoChao;
  const mirado =
    estado.miraEmSegundos >= MIRA.permanenciaEmSegundos
      ? estado.alvos[estado.alvoDaMira]
      : undefined;
  cabeca.equipado =
    estado.ferramentas.segurado === 'scrubber' &&
    !finalOcupado(estado) &&
    !(mirado && PUXADO.includes(mirado.tipo));
  cabeca.tirado = 0;
  const limpando = segurado && cabeca.equipado;
  if (limpando) cabeca.esfregadaEmSegundos += dtEmSegundos;
  const ferramenta = pegarFerramentaDoChao(estado);
  const deX = cabeca.x;
  const deZ = cabeca.z;
  colocarCabeca(estado, ferramenta, aguaEmMetros);
  atualizarEspalhamento(estado, limpando, dtEmSegundos);
  const larguraEmMetros = esfregarLargura(estado);
  // O primeiro passo do traço não liga o ponto de antes: a pessoa pode ter andado longe.
  if (limpando) {
    cabeca.tirado = lavarLinha(estado, {
      deX: cabeca.limpando ? deX : cabeca.x,
      deZ: cabeca.limpando ? deZ : cabeca.z,
      paraX: cabeca.x,
      paraZ: cabeca.z,
      larguraEmMetros,
      strength: pegarNumerosDe(estado).strength * ferramenta.fatorDaForca * rodarParte(estado),
      dtEmSegundos,
    });
    recolherComFerramenta(estado, larguraEmMetros, dtEmSegundos * rodarParte(estado), eventos);
  }
  atualizarSequencia(cabeca, dtEmSegundos, folgaDaSequencia(estado));
  cabeca.limpando = limpando;
}

/** A Sorveteria aberta dá uns décimos a mais antes de a sequência cair. */
const folgaDaSequencia = (estado: EstadoDoJogo): number =>
  temVantagem(estado, 'streakHold') ? VANTAGENS.seguradaDaSequenciaEmSegundos : 0;

/** Sobe o multiplicador enquanto limpa sem pausa; a pausa longa o zera. */
function atualizarSequencia(
  cabeca: EstadoDaFerramentaDoChao,
  dtEmSegundos: number,
  vaoDaExtraEmSegundos: number,
): void {
  if (cabeca.tirado > 0) {
    cabeca.paradoEmSegundos = 0;
    cabeca.sequenciaEmSegundos += dtEmSegundos;
    const passos = Math.floor(cabeca.sequenciaEmSegundos / SEQUENCIA.segundosPorPasso);
    cabeca.sequencia = Math.min(
      SEQUENCIA.multiplicadorMaximo,
      1 + passos * SEQUENCIA.tamanhoDoPasso,
    );
    return;
  }
  cabeca.paradoEmSegundos += dtEmSegundos;
  if (cabeca.paradoEmSegundos > SEQUENCIA.vaoEmSegundos + vaoDaExtraEmSegundos) {
    cabeca.sequencia = 1;
    cabeca.sequenciaEmSegundos = 0;
  }
}
