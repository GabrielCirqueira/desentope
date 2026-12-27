// O robô limpa um alvo ou um círculo do chão, só com as ferramentas que a pessoa tem.

import { TIRADO_POR } from '#configuracao/ferramentas/comum/ferramentas';
import { CAMERA } from '#configuracao/jogador/camera';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import { estacionarCarrinhoNaPessoa, quantidadeDeCarrinhos } from '#regras/feira/carga-do-carrinho';
import { materialDe, possuiFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import {
  espacoDoRastelo,
  quantidadeDeRastelos,
} from '#regras/ferramentas/rastelo/carga-do-rastelo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { pegarEspacoLivre, pegarQuantidadeDeMochilas } from '#regras/lixo/mochila/mochila';
import { temLodoEm } from '#regras/lodo/grade-do-lodo';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { colocarEm, ficarNaCacamba, ficarNoAlvo } from '../../apoio/parar-diante';
import { passo } from '../../apoio/passo-vigiado';

const PASSO_EM_SEGUNDOS = 0.1;

const USO: readonly Acao[] = [{ type: 'usar' }];

const VENDA: readonly Acao[] = [{ type: 'segurarE' }];

/** Desiste de um alvo depois deste tempo. */
const SEGUNDOS_ATE_DESISTIR = 420;

const SEGUNDOS_ATE_DESISTIR_DO_PONTO = 20;

const POSICAO_DO_JATO_EM_METROS = 1.8;

/** Sem a mancha sair, tenta de outro lado. */
const MARCAS_DO_LADO = 100;

export const abrir = (estado: EstadoDoJogo): boolean =>
  estado.reabertura.pedido.etapa === 'accepted';

export function vender(estado: EstadoDoJogo): void {
  ficarNaCacamba(estado);
  // O carrinho, se a pessoa o encheu, vai junto até a caçamba.
  if (quantidadeDeCarrinhos(estado) > 0) estacionarCarrinhoNaPessoa(estado);
  passo(estado, [], PASSO_EM_SEGUNDOS);
  for (
    let t = 0;
    t < 15 && pegarQuantidadeDeMochilas(estado) + quantidadeDeCarrinhos(estado) > 0;
    t += PASSO_EM_SEGUNDOS
  )
    passo(estado, VENDA, PASSO_EM_SEGUNDOS);
  passo(estado, [], PASSO_EM_SEGUNDOS);
}

export const ehCheio = (estado: EstadoDoJogo): boolean =>
  pegarEspacoLivre(estado, pegarNumeros(estado.niveis).capacidade) === 0;

/** Pega uma ferramenta que a pessoa tem e que tira o alvo; o solto sai com o Escovão. */
function equipar(estado: EstadoDoJogo, alvo: Alvo): boolean {
  const opcoes = alvo.tipo === 'loose' ? (['scrubber'] as const) : TIRADO_POR[materialDe(alvo)];
  const ferramenta = opcoes.find((opcao) => possuiFerramenta(estado.ferramentas, opcao));
  if (!ferramenta) return false;
  passo(estado, [{ type: 'escolherFerramenta', ferramenta }], 0);
  passo(estado, [], 0.5);
  return true;
}

/** O jato lava onde a água bate: mira-se a mancha, de um dos quatro lados. */
function mirarJato(estado: EstadoDoJogo, alvo: Alvo, lado: number): void {
  const giro = (lado * Math.PI) / 2;
  const x = alvo.x + Math.sin(giro) * POSICAO_DO_JATO_EM_METROS;
  const z = alvo.z + Math.cos(giro) * POSICAO_DO_JATO_EM_METROS;
  const y = dadosDe(estado).terreno.alturaEm(x, z) ?? alvo.y;
  const inclinacao = Math.atan2(
    alvo.y - y - CAMERA.alturaDoOlhoEmMetros,
    POSICAO_DO_JATO_EM_METROS,
  );
  Object.assign(estado.jogador, { x, y, z, giro, inclinacao });
  Object.assign(estado.jogadorAnterior, estado.jogador);
}

/** O que sobra de um monte caído se cata passando o Escovão. */
const caido = (alvo: Alvo): boolean =>
  alvo.tipo === 'pile' && alvo.pecasRestantes <= alvo.pecas / 4;

function mirar(estado: EstadoDoJogo, alvo: Alvo, passo: number): void {
  if (alvo.tipo === 'dirt') mirarJato(estado, alvo, Math.floor(passo / MARCAS_DO_LADO) % 4);
  else if (alvo.tipo === 'loose' || caido(alvo)) colocarEm(estado, alvo.x, alvo.z, 1);
  else ficarNoAlvo(estado, alvo);
}

/** Usa a ferramenta no alvo até ele acabar ou o pedido se cumprir. */
export function limpar(estado: EstadoDoJogo, alvo: Alvo, continua = abrir): void {
  if (areasParaLiberar(estado, alvo) > 0 || !equipar(estado, alvo)) return;
  const passos = SEGUNDOS_ATE_DESISTIR / PASSO_EM_SEGUNDOS;
  for (let i = 0; i < passos && alvo.pecasRestantes > 0 && continua(estado); i++) {
    if (ehCheio(estado)) vender(estado);
    if (caido(alvo)) passo(estado, [{ type: 'escolherFerramenta', ferramenta: 'scrubber' }], 0);
    mirar(estado, alvo, i);
    // Solta quando o rastelo enche e quando a marreta chega ao alto: é soltando que ela bate.
    const erguido =
      estado.ferramentas.segurado === 'sledgehammer' && estado.gesto.swing.elevacao >= 1;
    const carga = quantidadeDeRastelos(estado);
    const livre = pegarEspacoLivre(estado, pegarNumeros(estado.niveis).capacidade);
    const soltura = erguido || (carga > 0 && (espacoDoRastelo(estado) === 0 || carga >= livre));
    passo(estado, soltura ? [] : USO, PASSO_EM_SEGUNDOS);
  }
}

/** Limpa um círculo: primeiro o que está em cima, depois o lodo, nos pontos em que o jogo olha. */
export function limparCirculo(
  estado: EstadoDoJogo,
  x: number,
  z: number,
  raio: number,
  continua = abrir,
  quantidades: (alvo: Alvo) => boolean = () => true,
  vaoEmMetros = raio / 2,
): void {
  limparEnquanto(
    estado,
    (t) =>
      t.tipo !== 'loose' &&
      t.tipo !== 'drain' &&
      quantidades(t) &&
      Math.hypot(t.x - x, t.z - z) <= raio + RAIO_DO_ALVO_EM_METROS.pile,
    continua,
  );
  passo(estado, [{ type: 'escolherFerramenta', ferramenta: 'scrubber' }], 0);
  passo(estado, [], 0.5);
  for (const ponto of pontosEm(x, z, raio, vaoEmMetros)) {
    for (
      let t = 0;
      t < SEGUNDOS_ATE_DESISTIR_DO_PONTO && continua(estado);
      t += PASSO_EM_SEGUNDOS
    ) {
      if (!temLodoEm(estado.lodo, ponto.x, ponto.z)) break;
      if (ehCheio(estado)) vender(estado);
      colocarEm(estado, ponto.x, ponto.z, 1);
      passo(estado, USO, PASSO_EM_SEGUNDOS);
    }
  }
}

/** Os pontos de um círculo, a cada vão. Os cantos ficam fora: o jogo não os olha. */
function pontosEm(x: number, z: number, raio: number, vao: number): { x: number; z: number }[] {
  const pontos: { x: number; z: number }[] = [];
  for (let dx = -raio; dx <= raio; dx += vao) {
    for (let dz = -raio; dz <= raio; dz += vao) {
      if (Math.hypot(dx, dz) <= raio) pontos.push({ x: x + dx, z: z + dz });
    }
  }
  return pontos;
}

/** Tira alvos, um a um, até o pedido se cumprir. */
export function limparEnquanto(
  estado: EstadoDoJogo,
  desejado: (alvo: Alvo) => boolean,
  continua = abrir,
): void {
  // Primeiro as áreas moles, como quem joga.
  const daMaisMole = [...estado.alvos].sort((a, b) => a.area - b.area);
  for (const alvo of daMaisMole) {
    if (!continua(estado)) return;
    if (alvo.pecasRestantes > 0 && desejado(alvo)) limpar(estado, alvo, continua);
  }
}
