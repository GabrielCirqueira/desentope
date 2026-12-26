// O que o objeto grande faz no lugar antes de voar: a betoneira gira, o barco arrasta, a piscina
// murcha (F28 e F29).
import { ESPETACULO_DO_GRANDE } from '#configuracao/objetos-grandes/espetaculo';
import type { Voo } from '#desenho/objetos-grandes/objeto-grande';

/** `share` vai de 0 a 1 durante a espera. */
const ACT: Record<string, ((voo: Voo, parte: number) => void) | undefined> = {
  // O tambor não é peça separada: o objeto inteiro gira um pouco e volta.
  'concrete-mixer': ({ objeto, rotationY: yDoGiro }, parte) => {
    objeto.rotation.y =
      yDoGiro + Math.sin(parte * Math.PI) * ESPETACULO_DO_GRANDE.misturadorEmRadianos;
  },
  rowboat: ({ objeto, from, desligar, rotationY: yDoGiro }, parte) => {
    const { deslizeEmMetros, balancoEmRadianos, temposDoBalanco } = ESPETACULO_DO_GRANDE.barco;
    // De lado é o eixo z do modelo: o comprimento do barco é o x.
    desligar.set(
      from.x + Math.sin(yDoGiro) * deslizeEmMetros * parte,
      from.y,
      from.z + Math.cos(yDoGiro) * deslizeEmMetros * parte,
    );
    objeto.position.copy(desligar);
    objeto.rotation.z =
      Math.sin(parte * Math.PI * 2 * temposDoBalanco) * balancoEmRadianos * (1 - parte);
  },
  'kiddie-pool': ({ objeto }, parte) => {
    const { partePlana, parteDoEspalhamento } = ESPETACULO_DO_GRANDE.reserva;
    const largo = 1 + parteDoEspalhamento * parte;
    objeto.scale.set(largo, 1 - (1 - partePlana) * parte, largo);
  },
};

/** Verdadeiro enquanto o objeto ainda não saiu do lugar. */
export function esperando(voo: Voo): boolean {
  if (voo.segundos >= 0) return false;
  const parte = 1 + voo.segundos / (ESPETACULO_DO_GRANDE.seguradaEmSegundos[voo.model] ?? 1);
  ACT[voo.model]?.(voo, parte);
  return true;
}
