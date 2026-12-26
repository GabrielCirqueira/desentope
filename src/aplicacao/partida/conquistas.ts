// Dá as conquistas e as guarda fora da partida.
import type { Jogo } from '#aplicacao/ciclo/jogo';
import { CONQUISTAS, type CodigoDaConquista } from '#configuracao/conquistas/conquistas';
import { escreverComSeguranca, type Plataforma } from '#plataforma/plataforma';
import { acharConquistas, pegarParteDaConquista } from '#regras/conquistas/conquistas';

export const CHAVE_DAS_CONQUISTAS = 'achievements';

/** Guarda as conquistas fora da partida e avisa quando sai uma nova. */
export function manterConquistas(
  jogo: Jogo,
  plataforma: Plataforma,
  salvo: readonly string[],
  anunciar: (codigo: CodigoDaConquista, pronto: number) => void,
) {
  // Um código que saiu do jogo não pode contar no "5 de 19".
  const conhecido = new Set<string>(CONQUISTAS.map(({ codigo }) => codigo));
  const liberado = new Set<string>(salvo.filter((codigo) => conhecido.has(codigo)));

  const liberar = (codigos: CodigoDaConquista[]): void => {
    if (codigos.length === 0) return;
    for (const codigo of codigos) {
      liberado.add(codigo);
      anunciar(codigo, liberado.size);
      plataforma.liberarConquista(codigo).catch((erro: unknown) => console.warn(erro));
    }
    escreverComSeguranca(plataforma, CHAVE_DAS_CONQUISTAS, JSON.stringify([...liberado])).catch(
      (erro: unknown) => console.warn(erro),
    );
  };

  // O que uma partida antiga já cumpriu, antes de haver conquistas.
  liberar(acharConquistas(jogo.estado, liberado));
  jogo.canal.escutar((evento) => liberar(acharConquistas(jogo.estado, liberado, [evento])));
  return {
    listar: () =>
      CONQUISTAS.map(({ codigo, condicao }) => {
        const pronto = liberado.has(codigo);
        return {
          codigo,
          done: pronto,
          parte: pronto ? 1 : pegarParteDaConquista(condicao, jogo.estado),
        };
      }),
  };
}

export type ListaDaConquista = ReturnType<ReturnType<typeof manterConquistas>['listar']>;
