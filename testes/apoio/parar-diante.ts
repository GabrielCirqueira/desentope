// Põe o robô de frente para um alvo, a caçamba, a barraca ou o tampão.

import { DESENHO_DO_FINAL } from '#configuracao/final/cena-final';
import { CAMERA } from '#configuracao/jogador/camera';
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import { pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { pegarEspacoLivre } from '#regras/lixo/mochila/mochila';
import { distanciaDaCabeca, pegarFerramentaDoChao } from '#regras/lodo/escovao/cabeca-do-escovao';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao, dadosDe, type Posto } from '#regras/regioes/dados-da-regiao';
import { passo } from './passo-vigiado';

const TERRENO = dadosDaRegiao('plaza').terreno;

const DISTANCIA_EM_METROS = 1.2;

/** Põe a pessoa a 1,2 m do alvo, olhando para o centro dele. */
export function ficarNoAlvo(estado: EstadoDoJogo, alvo: Alvo): void {
  const x = alvo.x;
  const z = alvo.z + DISTANCIA_EM_METROS;
  const y = TERRENO.alturaEm(x, z) ?? alvo.y;
  const olho = y + CAMERA.alturaDoOlhoEmMetros;
  const centro = alvo.y + MIRA.alturaDoCentroEmMetros[alvo.tipo];
  const inclinacao = Math.atan2(centro - olho, DISTANCIA_EM_METROS);
  Object.assign(estado.jogador, { x, y, z, giro: 0, inclinacao });
  Object.assign(estado.jogadorAnterior, estado.jogador);
}

/** Os alvos que o robô consegue usar agora: com peças e com lugar na mochila. */
export function alvosUtilizaveis(estado: EstadoDoJogo, pular: ReadonlySet<number>): Alvo[] {
  const { capacidade } = pegarNumeros(estado.niveis);
  const cheio = pegarEspacoLivre(estado, capacidade) === 0;
  return estado.alvos.filter((alvo) => {
    if (alvo.pecasRestantes === 0 || pular.has(alvo.indice)) return false;
    return !(cheio && REGRAS_DO_ALVO[alvo.tipo].mochilaDosUsos);
  });
}

/**
 * O próximo alvo do robô: o de menor área com Força suficiente, preferindo o que enche a mochila.
 * `skip` guarda os que não deram resultado. As outras rotas ficam em `testes/robo/rotas.ts`.
 */
export function proximoAlvo(estado: EstadoDoJogo, pular: ReadonlySet<number>): Alvo | null {
  let melhor: Alvo | null = null;
  for (const alvo of alvosUtilizaveis(estado, pular)) {
    const better =
      !melhor ||
      alvo.area < melhor.area ||
      (alvo.area === melhor.area &&
        REGRAS_DO_ALVO[alvo.tipo].mochilaDosUsos > REGRAS_DO_ALVO[melhor.tipo].mochilaDosUsos);
    if (better) melhor = alvo;
  }
  return melhor;
}

/** Põe a pessoa ao lado do tampão do bueiro grande, no meio da praça. */
export function ficarNoTampao(estado: EstadoDoJogo): void {
  const { x, z } = DESENHO_DO_FINAL.center;
  const y = TERRENO.alturaEm(x, z + 1) ?? 0;
  Object.assign(estado.jogador, { x, y, z: z + 1, giro: 0, inclinacao: 0 });
  Object.assign(estado.jogadorAnterior, estado.jogador);
}

/** Põe a pessoa diante da coleta. */
/** Põe a pessoa diante da barraca. */
/** A estação: a primeira da praça (a de sempre); nas outras regiões, a mais perto. */
function postoPara(estado: EstadoDoJogo, tipo: Posto['tipo']): Posto {
  const dados = dadosDe(estado);
  const lista = dados.postos.filter((posto) => posto.tipo === tipo);
  const longe = (s: Posto): number => Math.hypot(s.x - estado.jogador.x, s.z - estado.jogador.z);
  const perto = lista.reduce(
    (melhor, s) => (longe(s) < longe(melhor) ? s : melhor),
    lista[0] as Posto,
  );
  return dados.gate ? perto : (lista[0] as Posto);
}

export function ficarNaBarraca(estado: EstadoDoJogo): EstadoDoJogo {
  const { x, z } = postoPara(estado, 'shop');
  Object.assign(estado.jogador, { x, y: TERRENO.alturaEm(x, z) ?? 0, z, giro: 0, inclinacao: 0 });
  Object.assign(estado.jogadorAnterior, estado.jogador);
  return estado;
}

export function ficarNaCacamba(estado: EstadoDoJogo): EstadoDoJogo {
  const { x, z } = postoPara(estado, 'dumpster');
  Object.assign(estado.jogador, { x, y: TERRENO.alturaEm(x, z) ?? 0, z, giro: 0, inclinacao: 0 });
  Object.assign(estado.jogadorAnterior, estado.jogador);
  return estado;
}

/** Vai à coleta e vende, sem contar o tempo da viagem. */
export function venderEVolta(estado: EstadoDoJogo): void {
  passo(ficarNaCacamba(estado), [{ type: 'vender' }], 0);
}

const OLHAR_PARA_BAIXO = -1.2;

/** A cabeça da ferramenta em (x, z), andando no sentido de +x ou -x. */
export function colocarEm(estado: EstadoDoJogo, x: number, z: number, direcao: 1 | -1): void {
  const alcance = distanciaDaCabeca(OLHAR_PARA_BAIXO, pegarFerramentaDoChao(estado));
  Object.assign(estado.jogador, {
    x: x - direcao * alcance,
    z,
    giro: -direcao * (Math.PI / 2),
    inclinacao: OLHAR_PARA_BAIXO,
  });
  Object.assign(estado.jogadorAnterior, estado.jogador);
}
