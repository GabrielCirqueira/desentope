// O robô cumprindo um pedido aceito, só com as ferramentas que a pessoa tem.

import {
  CACA_DO_TOMATE,
  type RegrasDoPedido,
  type TipoDaMeta,
} from '#configuracao/pedidos/pedidos';
import { CONTORNO, PEGADAS } from '#configuracao/pedidos/sujeira-fresca';
import { CONSERTO } from '#configuracao/reabertura/consertos';
import {
  capacidadeDoCarrinho,
  estacionarCarrinhoNaPessoa,
  quantidadeDeCarrinhos,
} from '#regras/feira/carga-do-carrinho';
import { materialDe } from '#regras/ferramentas/comum/posse-e-troca';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { regrasDoPedido } from '#regras/pedidos/andamento-do-pedido';
import { lugarDaPegada, temPegadas } from '#regras/pedidos/sujeira-fresca';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { colocarEm } from '../../apoio/parar-diante';
import { passo } from '../../apoio/passo-vigiado';
import {
  abrir,
  ehCheio,
  limpar,
  limparCirculo,
  limparEnquanto,
  vender,
} from './limpar-para-o-pedido';
import { reviverUmaVez } from './reabertura';

const PASSO_EM_SEGUNDOS = 0.1;

function encherEVender(estado: EstadoDoJogo): void {
  for (const alvo of estado.alvos) {
    if (!abrir(estado)) return;
    if (alvo.tipo !== 'drain' && alvo.tipo !== 'big') limpar(estado, alvo);
    if (ehCheio(estado)) vender(estado);
  }
}

/** Enche o carrinho, que fica sempre ao lado para puxar o lixo, e vende. */
function encherCarrinho(estado: EstadoDoJogo): void {
  const cheio = () => quantidadeDeCarrinhos(estado) >= capacidadeDoCarrinho(estado);
  const continua = (agora: EstadoDoJogo) => {
    estacionarCarrinhoNaPessoa(agora);
    return !cheio() && abrir(agora);
  };
  for (const alvo of estado.alvos) {
    if (!abrir(estado) || cheio()) break;
    if (alvo.tipo !== 'drain' && alvo.tipo !== 'big') limpar(estado, alvo, continua);
  }
  vender(estado);
}

/** Passa por cima de cada tomate. */
function escolherTudo(estado: EstadoDoJogo): void {
  for (const [x, z] of CACA_DO_TOMATE.pontos) {
    Object.assign(estado.jogador, { x, z });
    Object.assign(estado.jogadorAnterior, estado.jogador);
    passo(estado, [], PASSO_EM_SEGUNDOS);
  }
}

function limparLugares(estado: EstadoDoJogo, regras: RegrasDoPedido): void {
  for (const [x, z] of regras.lugares ?? [])
    limparCirculo(estado, x, z, regras.quantia, abrir, undefined, CONTORNO.ladoEmMetros);
}

/** Lava o lugar, monta o escorregador e desce. */
function brincarDeslize(estado: EstadoDoJogo): void {
  const { xDoPonto, zDoPonto } = estado.reabertura.pedido;
  limparCirculo(estado, xDoPonto, zDoPonto, CONSERTO.raioLimpoEmMetros);
  consertar(estado);
  Object.assign(estado.jogador, { x: xDoPonto, z: zDoPonto });
  Object.assign(estado.jogadorAnterior, estado.jogador);
  passo(estado, [], PASSO_EM_SEGUNDOS);
  passo(estado, [{ type: 'segurarE' }], PASSO_EM_SEGUNDOS);
  passo(estado, [], PASSO_EM_SEGUNDOS);
}

/** Reabre e conserta o que estiver liberado, até o conserto do pedido acontecer. */
function consertar(estado: EstadoDoJogo): void {
  const limite = dadosDe(estado).consertos.length + dadosDe(estado).lojas.length;
  const pagador = { estado, gastar: () => {}, reaberturaGasta: { valor: 0 } };
  for (let i = 0; i < limite && abrir(estado); i++) {
    if (!reviverUmaVez(pagador)) return;
  }
}

/** Limpa o lugar da barraca pedida, se preciso, e conserta. */
function montar(estado: EstadoDoJogo, regras: RegrasDoPedido): void {
  const { xDoPonto, zDoPonto } = estado.reabertura.pedido;
  if (regras.primeiroLimpo) limparCirculo(estado, xDoPonto, zDoPonto, CONSERTO.raioLimpoEmMetros);
  consertar(estado);
}

type Tarefa = (estado: EstadoDoJogo, regras: RegrasDoPedido) => void;

const marcadoLimpo: Tarefa = (estado) => {
  const alvo = estado.alvos[estado.reabertura.pedido.indiceDoAlvo];
  if (alvo) limpar(estado, alvo);
};

/** Passa o Escovão em cima de cada pegada de barro. */
function limparPegadas(estado: EstadoDoJogo): void {
  passo(estado, [{ type: 'escolherFerramenta', ferramenta: 'scrubber' }], 0);
  passo(estado, [], 0.5);
  for (let indice = 0; indice < PEGADAS.length && abrir(estado); indice++) {
    const { x, z } = lugarDaPegada(estado, indice);
    colocarEm(estado, x, z, 1);
    passo(estado, [{ type: 'usar' }], PASSO_EM_SEGUNDOS);
  }
}

const pontoLimpo: Tarefa = (estado, regras) => {
  if (temPegadas(estado)) limparPegadas(estado);
  else lugarLimpo(estado, regras);
};

const lugarLimpo: Tarefa = (estado, regras) =>
  limparCirculo(
    estado,
    estado.reabertura.pedido.xDoPonto,
    estado.reabertura.pedido.zDoPonto,
    regras.quantia,
    abrir,
    undefined,
    CONTORNO.ladoEmMetros,
  );

/** O que o robô faz para cada tipo de pedido. */
const TAREFAS: Record<TipoDaMeta, Tarefa> = {
  findSpot: (estado) =>
    colocarEm(estado, estado.reabertura.pedido.xDoPonto, estado.reabertura.pedido.zDoPonto, 1),
  cleanDoor: pontoLimpo,
  cleanZone: pontoLimpo,
  bigPull: marcadoLimpo,
  pileClear: marcadoLimpo,
  material: (estado) => limparEnquanto(estado, (t) => t.tipo !== 'drain' && t.tipo !== 'big'),
  washStains: (estado) => limparEnquanto(estado, (t) => materialDe(t) === 'stain'),
  sellFull: (estado, regras) =>
    (regras.id === 'jorge-cart' ? encherCarrinho : encherEVender)(estado),
  repairAny: montar,
  tomatoes: escolherTudo,
  plantTree: (estado, regras) => montar(estado, { ...regras, primeiroLimpo: true }),
  cleanPlaces: limparLugares,
  slide: brincarDeslize,
};

/** Faz o que o pedido aceito pede. Devolve se ele foi cumprido. */
export function cumprir(estado: EstadoDoJogo): boolean {
  const regras = regrasDoPedido(estado, estado.reabertura.pedido.regra);
  if (!regras || !abrir(estado)) return false;
  const antes = estado.reabertura.pedidosProntos;
  TAREFAS[regras.meta](estado, regras);
  passo(estado, [], PASSO_EM_SEGUNDOS);
  return estado.reabertura.pedidosProntos > antes;
}
