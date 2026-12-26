// Como cada alvo e o carrinho ficam no arquivo salvo.
import type { EstadoDoCarrinho } from '#regras/feira/carga-do-carrinho';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { Retrato } from '#regras/partida/partida-salva';

/** O que falta de cada alvo: peças, o dano da peça da vez e, no monte lavado, o quanto. */
export type AlvoSalvo = [piecesLeft: number, damage: number, wash?: number];
/** Um solto que saiu do lugar (varrido): índice, x, y e z. */
export type AlvoDoMoveu = [index: number, x: number, y: number, z: number];

export const arredondar = (valor: number, lugares: number): number => {
  const escala = 10 ** lugares;
  return Math.round(valor * escala) / escala;
};

export function salvarAlvo({ pecasRestantes, dano, lavagem }: Alvo): AlvoSalvo {
  const mantido = arredondar(dano, 3);
  return lavagem > 0
    ? [pecasRestantes, mantido, arredondar(lavagem, 2)]
    : [pecasRestantes, mantido];
}

export const salvarCarrinho = ({
  x,
  z,
  giro,
  carga,
}: EstadoDoCarrinho): NonNullable<Retrato['carrinho']> => ({
  x: arredondar(x, 2),
  z: arredondar(z, 2),
  giro: arredondar(giro, 3),
  carga: [...carga],
});
