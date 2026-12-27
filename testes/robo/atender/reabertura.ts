// O robô que conserta o que está limpo, reabre as lojas liberadas e aceita os pedidos que
// aparecem, contando a ida, a volta e o tempo de segurar o E.
import { CONSERTO } from '#configuracao/reabertura/consertos';
import { LOJA } from '#configuracao/reabertura/lojas';
import { pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { etapaDoConserto, podePagar } from '#regras/reabertura/consertos';
import { etapaDaLoja, pontoDaPorta } from '#regras/reabertura/lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { colocarEm } from '../../apoio/parar-diante';
import { passo } from '../../apoio/passo-vigiado';

const SEGURADA: readonly { type: 'segurarE' }[] = [{ type: 'segurarE' }];
const PASSO_EM_SEGUNDOS = 0.1;
const MIRA_EM_SEGUNDOS = 0.4;
/** Segurar o E por tanto tempo e desistir. */
const SEGUNDOS_ATE_DESISTIR = 8;

export interface Spender {
  estado: EstadoDoJogo;
  /** Conta o tempo de uma atividade na partida do robô. */
  gastar(atividade: string, segundos: number): void;
  /** Dinheiro gasto em consertos e lojas. */
  reaberturaGasta: { valor: number };
}

/** Vai até o ponto, faz o que for, e volta ao lugar de antes, contando a ida e a volta. */
function visitar(spender: Spender, x: number, z: number, act: () => number): void {
  const { estado } = spender;
  const from = { x: estado.jogador.x, z: estado.jogador.z };
  const metros = 2 * Math.hypot(from.x - x, from.z - z);
  const andando = metros / pegarNumeros(estado.niveis).corridaEmMetrosPorSegundo + MIRA_EM_SEGUNDOS;
  passo(estado, [], andando);
  colocarEm(estado, x, z, 1);
  const segurado = act();
  Object.assign(estado.jogador, from);
  spender.gastar('walk', andando);
  spender.gastar('revival', segurado);
}

function segurarAte(estado: EstadoDoJogo, pronto: () => boolean): number {
  let segundos = 0;
  passo(estado, [], PASSO_EM_SEGUNDOS);
  while (!pronto() && segundos < SEGUNDOS_ATE_DESISTIR) {
    passo(estado, SEGURADA, PASSO_EM_SEGUNDOS);
    segundos += PASSO_EM_SEGUNDOS;
  }
  passo(estado, [], PASSO_EM_SEGUNDOS);
  return segundos;
}

/** Os quatro lados de um conserto, a meia distância do alcance. */
const LADOS: readonly (readonly [number, number])[] = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
];

/** Conserto que o robô tentou de todos os lados e não conseguiu: não repete na mesma volta. */
let desistiu = new WeakMap<EstadoDoJogo, Set<string>>();

/** Uma volta nova: o que atrapalhava (o carrinho parado ali) pode ter saído. */
export function tentarTudoDeNovo(): void {
  desistiu = new WeakMap();
}

function consertarUm(spender: Spender, indice: number): boolean {
  const { estado } = spender;
  const regras = dadosDe(estado).consertos[indice];
  if (!regras || etapaDoConserto(estado, indice) !== 'ready') return false;
  if (!podePagar(estado, indice)) return false;
  const chave = `${estado.regiao}:${indice}`;
  const failed = desistiu.get(estado) ?? new Set<string>();
  desistiu.set(estado, failed);
  if (failed.has(chave)) return false;
  const antes = estado.dinheiro;
  const pronto = (): boolean => estado.reabertura.consertado[indice] === true;
  // Perto da barraca ou da caçamba o E é delas: como uma pessoa, muda de lado.
  for (const [dx, dz] of LADOS) {
    if (pronto()) break;
    const alcance = CONSERTO.alcanceEmMetros / 2;
    visitar(spender, regras.x + dx * alcance, regras.z + dz * alcance, () => {
      // Montar pede a mira no lugar.
      const { x, z } = estado.jogador;
      estado.jogador.giro = Math.atan2(x - regras.x, z - regras.z);
      return segurarAte(estado, pronto);
    });
  }
  spender.reaberturaGasta.valor += antes - estado.dinheiro;
  if (!pronto()) failed.add(chave);
  return true;
}

function reabrirUm(spender: Spender, indice: number): boolean {
  const { estado } = spender;
  const regras = dadosDe(estado).lojas[indice];
  if (!regras || etapaDaLoja(estado, indice) !== 'freed') return false;
  const pago = estado.reabertura.lojaPaga[indice] === true;
  if (!pago && estado.dinheiro < regras.precoEmDinheiro) return false;
  const porta = pontoDaPorta(dadosDe(estado), indice);
  const antes = estado.dinheiro;
  visitar(spender, porta.x, porta.z, () =>
    segurarAte(estado, () => estado.reabertura.shopOpen[indice] === true),
  );
  spender.reaberturaGasta.valor += antes - estado.dinheiro;
  return true;
}

export function aceitarPedido(spender: Spender): boolean {
  const { estado } = spender;
  const { pedido } = estado.reabertura;
  if (pedido.etapa !== 'offered' || !pedido.mandante) return false;
  const pose = poseDoMorador(estado, pedido.mandante);
  if (!pose) return false;
  visitar(spender, pose.x, pose.z, () => {
    passo(estado, [], PASSO_EM_SEGUNDOS);
    passo(estado, SEGURADA, PASSO_EM_SEGUNDOS);
    passo(estado, [], PASSO_EM_SEGUNDOS);
    return 3 * PASSO_EM_SEGUNDOS;
  });
  return pedido.etapa !== 'offered';
}

/** Faz um conserto, loja ou pedido que esteja ao alcance; devolve se fez. */
export function reviverUmaVez(spender: Spender): boolean {
  if (aceitarPedido(spender)) return true;
  const dados = dadosDe(spender.estado);
  for (const [indice] of dados.lojas.entries()) if (reabrirUm(spender, indice)) return true;
  for (const [indice] of dados.consertos.entries()) if (consertarUm(spender, indice)) return true;
  return false;
}

/** Tudo que o robô consegue fazer agora, um depois do outro. */
export function reviverTudo(spender: Spender): void {
  const dados = dadosDe(spender.estado);
  for (let guard = 0; guard < dados.consertos.length + dados.lojas.length + 2; guard++) {
    if (!reviverUmaVez(spender)) return;
  }
}

export const TABUAS_DA_LOJA = LOJA.tabuas;
