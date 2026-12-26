// Com a mochila cheia, a ferramenta empurra os soltos para a frente, num rolo pequeno.
import { VARRIDA } from '#configuracao/lixo/soltos';
import { podeFicarEm } from '#regras/jogador/jogador';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { mudarDeLugar } from '#regras/lixo/alvos/grade-de-alvos';
import { blocosEm } from '#regras/objetos-grandes/grandes-no-caminho';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

// Altura que um solto pode subir ou descer de uma vez: a mesma de um degrau da pessoa.
const PASSO_EM_METROS = 0.25;

/** Leva o solto até o ponto, se houver chão livre lá; senão, ele fica onde está. */
export function empurrarSolto(estado: EstadoDoJogo, alvo: Alvo, x: number, z: number): void {
  const longe = Math.hypot(x - estado.jogador.x, z - estado.jogador.z);
  if (
    longe < VARRIDA.distanciaMinimaEmMetros ||
    !podeFicarEm(dadosDe(estado), x, z) ||
    blocosEm(estado)(x, z)
  )
    return;
  const terreno = dadosDe(estado).terreno.alturaEm(x, z);
  if (terreno === null || Math.abs(terreno - alvo.y) > PASSO_EM_METROS) return;
  const deX = alvo.x;
  const deZ = alvo.z;
  alvo.x = x;
  alvo.z = z;
  mudarDeLugar(estado.alvos, alvo, deX, deZ);
}
