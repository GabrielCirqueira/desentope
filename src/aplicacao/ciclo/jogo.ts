// A partida aberta: guarda o estado, junta as ações e dá os passos.

import { type CanalDoEvento, criarCanalDoEvento } from '#aplicacao/ciclo/canal-de-eventos';
import { criarEstadoDaEntrada, type EstadoDaEntrada } from '#entrada/intencao';
import { podePularFinal } from '#regras/final/final';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { passo } from '#regras/partida/passo';

export interface Jogo {
  readonly estado: EstadoDoJogo;
  readonly canal: CanalDoEvento;
  /** Última leitura da entrada. */
  readonly entrada: EstadoDaEntrada;
  /** A ação vale no próximo passo. */
  enviar(acao: Acao): void;
  /** Executa na hora, sem o tempo andar: compra feita com o jogo pausado. */
  fazer(acao: Acao): void;
  /** Troca a partida no mesmo objeto, para quem já olha o estado continuar olhando. */
  carregar(estado: EstadoDoJogo): void;
  passo(dtEmSegundos: number): void;
  /** Um clique liga a limpeza e outro desliga, em vez de segurar. */
  definirCompanhiaDoCachorro(em: boolean): void;
  definirAlternarLimpo(em: boolean): void;
}

function empurrarEntrada(
  { mover, olhar, pull: puxada, run: rodar, agachamento, pulo, interagirSegurado }: EstadoDaEntrada,
  acoes: Acao[],
): void {
  if (olhar.x !== 0 || olhar.y !== 0) acoes.push({ type: 'olhar', x: olhar.x, y: olhar.y });
  if (mover.x !== 0 || mover.y !== 0) {
    acoes.push({ type: 'andar', x: mover.x, y: mover.y, run: rodar, agachamento });
  } else if (agachamento) {
    acoes.push({ type: 'andar', x: 0, y: 0, run: false, agachamento });
  }
  if (pulo) acoes.push({ type: 'pular' });
  if (puxada) acoes.push({ type: 'usar' });
  if (interagirSegurado) acoes.push({ type: 'segurarE' });
}

const CACHORRO_FICA: Acao = { type: 'cachorroFica' };

export function criarJogo(
  semente: number,
  entradaDaLeitura?: (saida: EstadoDaEntrada) => void,
): Jogo {
  const entrada = criarEstadoDaEntrada();
  const estado = criarEstadoInicial(semente);
  const canal = criarCanalDoEvento();
  const acoes: Acao[] = [];
  const eventos: EventoDoJogo[] = [];
  let alternarLimpo = false;
  let paradasDoCachorro = false;
  let preso = false;
  let estavaPuxando = false;
  /** No modo de ligar e desligar, o botão vale pelo clique, não por ficar segurado. */
  const aplicarAlternar = (): void => {
    const apertado = entrada.pull && !estavaPuxando;
    estavaPuxando = entrada.pull;
    if (!alternarLimpo) return;
    if (apertado) preso = !preso;
    entrada.pull = preso;
  };

  return {
    estado,
    canal,
    entrada,
    enviar(acao) {
      acoes.push(acao);
    },
    fazer(acao) {
      passo(estado, [acao], 0, eventos);
      canal.publicar(eventos);
    },
    carregar(proximo) {
      acoes.length = 0;
      Object.assign(estado, proximo);
    },
    definirCompanhiaDoCachorro(em) {
      paradasDoCachorro = !em;
    },
    definirAlternarLimpo(em) {
      alternarLimpo = em;
      preso = false;
    },
    passo(dtEmSegundos) {
      entradaDaLeitura?.(entrada);
      aplicarAlternar();
      empurrarEntrada(entrada, acoes);
      if (paradasDoCachorro) acoes.push(CACHORRO_FICA);
      if (entrada.interagir && podePularFinal(estado)) acoes.push({ type: 'pularFinal' });
      passo(estado, acoes, dtEmSegundos, eventos);
      acoes.length = 0;
      canal.publicar(eventos);
    },
  };
}
