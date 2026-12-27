// O robô limpa uma área inteira: faixas de Escovão e montes, alternados.

import { LODO } from '#configuracao/lodo/lodo';
import { pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import { pegarFerramentaDoChao } from '#regras/lodo/escovao/cabeca-do-escovao';
import { parteDoPassoLimpando } from '#regras/lodo/escovao/passo-do-escovao';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { colocarEm } from '../apoio/parar-diante';
import { andar, ehCheio, equiparEscovao, segurar, vender } from './andar-e-vender';
import type { Sessao } from './corrida';
import {
  esfregaoParaCima,
  esperandoParaFerramenta,
  oQueSePuxa,
  puxar,
  recolherRaros,
} from './puxar-alvos';

/** Passo do robô: a ferramenta apaga em linha, então não precisa de 60 por segundo. */
const PASSO_EM_SEGUNDOS = 0.1;

/** Faixas entre um monte e outro: quem joga varia. */
const PISTAS_ENTRE_PUXADAS = 2;

const SOBREPOSICAO_DA_PISTA = 0.9;

const PARTE_PRONTA = 0.01;

export const LIMITE_EM_SEGUNDOS = 6 * 3600;

/** Uma faixa de um lado ao outro da área. */
function pista(sessao: Sessao, area: number, z: number, direcao: 1 | -1): void {
  const { estado } = sessao;
  const centro = dadosDe(sessao.estado).centrosDaArea[area]?.[0] ?? 0;
  const from = centro - direcao * dadosDe(sessao.estado).meiaAreaEmMetros;
  andar(sessao, from, z);
  equiparEscovao(sessao);
  estado.ferramentaDoChao.limpando = false;
  let pronto = 0;
  while (pronto <= 2 * dadosDe(sessao.estado).meiaAreaEmMetros) {
    if (ehCheio(estado)) vender(sessao);
    colocarEm(estado, from + direcao * pronto, z, direcao);
    segurar(sessao, estado.ferramentaDoChao.equipado ? 'clean' : 'pile');
    // Onde a força não vence a lama, quem limpa anda mais devagar.
    pronto +=
      pegarNumeros(estado.niveis).caminhadaEmMetrosPorSegundo *
      parteDoPassoLimpando(estado) *
      PASSO_EM_SEGUNDOS;
  }
}

/** Quanto de lodo falta na área, de 0 a 1. */
const lodoRestante = (estado: EstadoDoJogo, area: number): number =>
  (estado.lodo.restante[area] ?? 0) / Math.max(1, estado.lodo.total[area] ?? 1);

interface Varrida {
  area: number;
  /** A próxima faixa, a partir do centro da área. */
  z: number;
  direcao: 1 | -1;
  /** O lodo que faltava no começo da volta. */
  antes: number;
  sujo: boolean;
}

function proximaPista(sessao: Sessao, varrida: Varrida): void {
  const { estado } = sessao;
  const centro = dadosDe(sessao.estado).centrosDaArea[varrida.area]?.[1] ?? 0;
  pista(sessao, varrida.area, centro + varrida.z, varrida.direcao);
  varrida.direcao = varrida.direcao === 1 ? -1 : 1;
  varrida.z += pegarFerramentaDoChao(estado).larguraEmMetros * SOBREPOSICAO_DA_PISTA;
  if (varrida.z <= dadosDe(sessao.estado).meiaAreaEmMetros) return;
  // Fim de uma volta: se ela quase não tirou nada, o resto não sai por faixas.
  const resta = lodoRestante(estado, varrida.area);
  varrida.sujo = resta > PARTE_PRONTA && varrida.antes - resta > PARTE_PRONTA;
  varrida.antes = resta;
  varrida.z = -dadosDe(sessao.estado).meiaAreaEmMetros;
}

/** O que as faixas não alcançam: vai até uma casa suja e esfrega ali. */
function pontoLimpo(sessao: Sessao, area: number): void {
  const { estado } = sessao;
  const zonas = estado.lodo.zonas;
  const k = estado.lodo.casas.findIndex((valor, indice) => valor > 0 && zonas[indice] === area);
  if (k < 0) return;
  const x = xDaCelula(k % LODO.tamanhoDaGrade);
  const z = zDaCelula(Math.floor(k / LODO.tamanhoDaGrade));
  andar(sessao, x, z);
  equiparEscovao(sessao);
  estado.ferramentaDoChao.limpando = false;
  for (let t = 0; t < 3 && (estado.lodo.casas[k] ?? 0) > 0; t += PASSO_EM_SEGUNDOS) {
    if (ehCheio(estado)) vender(sessao);
    colocarEm(estado, x, z, 1);
    segurar(sessao, estado.ferramentaDoChao.equipado ? 'clean' : 'pile');
  }
}

/** Faixas e montes alternados, até a área ficar pronta: sem alvo, sem raro e sem lodo. */
export function jogarArea(sessao: Sessao, area: number): void {
  const { estado, corrida } = sessao;
  sessao.area = area;
  const varrida: Varrida = {
    area,
    z: -dadosDe(sessao.estado).meiaAreaEmMetros,
    direcao: 1,
    antes: lodoRestante(estado, area),
    sujo: true,
  };
  while (!estado.areas[area]?.done && corrida.totalEmSegundos < LIMITE_EM_SEGUNDOS) {
    for (let i = 0; i < PISTAS_ENTRE_PUXADAS && varrida.sujo; i++) proximaPista(sessao, varrida);
    const alvo = oQueSePuxa(sessao, area);
    if (alvo) puxar(sessao, alvo);
    recolherRaros(sessao, area);
    if (alvo || varrida.sujo) continue;
    esfregaoParaCima(sessao, area);
    pontoLimpo(sessao, area);
    if (esperandoParaFerramenta(sessao, area)) break;
  }
  vender(sessao);
}
