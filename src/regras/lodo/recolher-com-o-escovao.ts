// O que a cabeça da ferramenta encontra no caminho: o solto vai para a mochila e a mancha sai.
import { CATAR } from '#configuracao/lixo/soltos';
import { MONTE } from '#configuracao/lixo/tipos-de-alvo';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { espacoDoCarrinho } from '#regras/feira/carga-do-carrinho';
import { type Alvo, ehDesabou } from '#regras/lixo/alvos/alvo';
import { recolherProximoDaqui } from '#regras/lixo/alvos/grade-de-alvos';
import { usarPorFerramenta } from '#regras/lixo/alvos/uma-puxada';
import { pegarEspacoLivre } from '#regras/lixo/mochila/mochila';
import { empurrarSolto } from '#regras/lodo/empurrar-soltos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

const proximoDaqui: number[] = [];

/** Solto ou mancha, ao alcance da cabeça. */
function ehSob(alvo: Alvo | undefined, x: number, z: number, raio: number): boolean {
  if (!alvo || alvo.pecasRestantes === 0) return false;
  const caido = ehDesabou(alvo);
  if (alvo.tipo !== 'loose' && alvo.tipo !== 'dirt' && !caido) return false;
  const alcance = raio + (caido ? MONTE.raioDoSoltoEmMetros : 0);
  return Math.hypot(alvo.x - x, alvo.z - z) <= alcance;
}

function empurrarAdiante(estado: EstadoDoJogo, alvo: Alvo, raio: number): void {
  const { x, z } = estado.ferramentaDoChao;
  const adiante = raio + CATAR.empurraoAdianteEmMetros;
  const { giro } = estado.jogador;
  empurrarSolto(estado, alvo, x - Math.sin(giro) * adiante, z - Math.cos(giro) * adiante);
}

export function recolherComFerramenta(
  estado: EstadoDoJogo,
  larguraEmMetros: number,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  const cabeca = estado.ferramentaDoChao;
  const { capacidade } = pegarNumerosDe(estado);
  const raio = larguraEmMetros / 2 + CATAR.margemDaFerramentaEmMetros;
  let empurrado = 0;
  recolherProximoDaqui(estado.alvos, cabeca.x, cabeca.z, proximoDaqui);
  for (const indice of proximoDaqui) {
    const alvo = estado.alvos[indice];
    if (!alvo || !ehSob(alvo, cabeca.x, cabeca.z, raio)) continue;
    if (
      alvo.tipo === 'dirt' ||
      pegarEspacoLivre(estado, capacidade) + espacoDoCarrinho(estado) > 0
    ) {
      usarPorFerramenta(estado, alvo, dtEmSegundos, eventos);
    } else if (alvo.tipo === 'loose' && empurrado < CATAR.pecasMaximasDoEmpurrao) {
      // Um aviso só, no começo do empurrão.
      if (!cabeca.empurrando && empurrado === 0) eventos.push({ type: 'mochilaCheia' });
      empurrado += 1;
      empurrarAdiante(estado, alvo, raio);
    }
  }
  cabeca.empurrando = empurrado > 0;
}
