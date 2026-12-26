// Põe a pessoa na frente de um alvo ou no meio de uma ação, para a foto da tela.

import type { Jogo } from '#aplicacao/ciclo/jogo';
import type { Contexto } from '#aplicacao/desenvolvimento/telas-prontas';
import { INTERACOES } from '#configuracao/jogador/pontos-de-uso';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';

export function colocar(
  estado: EstadoDoJogo,
  x: number,
  z: number,
  giro: number,
  inclinacao: number,
): void {
  Object.assign(estado.jogador, { x, z, giro, inclinacao });
  Object.assign(estado.jogadorAnterior, estado.jogador);
}

/** A `back` metros do primeiro alvo do tipo, olhando para ele. */
export function miraEm(
  estado: EstadoDoJogo,
  tipo: Alvo['tipo'],
  fundo: number,
  altura: number,
  desejado: (alvo: Alvo) => boolean = () => true,
): void {
  const alvo = estado.alvos.find((t) => t.tipo === tipo && t.pecasRestantes > 0 && desejado(t));
  if (!alvo) return;
  estado.jogador.y = alvo.y;
  colocar(estado, alvo.x, alvo.z + fundo, 0, Math.atan2(altura - 1.6, fundo));
}

/** Segura o botão em todo passo das regras, como quem não solta o clique. */
export function segurar(jogo: Jogo): void {
  const passo = jogo.passo;
  jogo.passo = (dt) => {
    jogo.enviar({ type: 'usar' });
    passo(dt);
  };
}

/** No meio da praça, olhando um pouco para o lado: a caçamba fica atrás. */
export const andando = (estado: EstadoDoJogo): void => {
  const { x, z } = INTERACOES.dumpster;
  colocar(estado, x + 3, z - 16, 0.7, -0.25);
};

export function tocar(
  { jogo }: Contexto,
  estado: EstadoDoJogo,
  ajustar: (s: EstadoDoJogo) => void = andando,
): void {
  ajustar(estado);
  jogo.carregar(estado);
}
