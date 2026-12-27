// O prêmio do capítulo, dividido pelos objetivos: cada um paga a sua parte na hora em que acaba.
import { CAPITULO } from '#configuracao/missoes/capitulos';
import type { Missao } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { ganhoPeloRitmo } from '#regras/pedidos/pedidos';

/** O capítulo inteiro, no ritmo que a pessoa tem agora. */
const premioInteiro = (estado: EstadoDoJogo): number =>
  Math.max(CAPITULO.premioMinimoEmDinheiro, ganhoPeloRitmo(estado, CAPITULO.premioEmSegundos));

/** Quanto paga um objetivo, sendo `faltam` os que ainda ficam abertos depois dele. */
export function valorDoObjetivo(
  inteiro: number,
  pago: number,
  objetivos: number,
  faltam: number,
): number {
  const doUltimo = Math.min(CAPITULO.maximoDoUltimo, 1 / objetivos);
  if (faltam > 0) return Math.round((inteiro * (1 - doUltimo)) / (objetivos - 1));
  // O último acerta a conta do capítulo, até o limite dele.
  const limite = Math.floor(inteiro * CAPITULO.maximoDoUltimo);
  return Math.max(0, Math.min(limite, inteiro - pago));
}

function pagarObjetivos(estado: EstadoDoJogo, capitulo: Missao, eventos: EventoDoJogo[]): void {
  const { objetivos } = estado.missoes;
  const { id, passos, regiao, indice } = capitulo;
  const prontos = passos.flatMap((passo, n) => (passo.situacao === 'feita' ? [n] : []));
  const registro = objetivos[id];
  if (!registro) {
    // Visto pela primeira vez já pela metade (partida antiga): só o que falta paga.
    objetivos[id] = { prontos, pago: 0 };
    return;
  }
  for (const n of prontos) {
    if (registro.prontos.includes(n)) continue;
    registro.prontos.push(n);
    const faltam = passos.length - registro.prontos.length;
    const dinheiro = valorDoObjetivo(premioInteiro(estado), registro.pago, passos.length, faltam);
    registro.pago += dinheiro;
    estado.dinheiro += dinheiro;
    if (faltam > 0) eventos.push({ type: 'objetivoPago', regiao, area: indice, dinheiro });
  }
}

/** Paga o objetivo e o capítulo que acabaram, uma vez só. */
export function pagarCapitulos(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  const { lista, capitulosPagos, objetivos } = estado.missoes;
  for (const capitulo of lista) {
    const { id, tipo, situacao, regiao, indice } = capitulo;
    if (tipo !== 'chapter' || capitulosPagos.includes(id)) continue;
    const novoEmFolha = objetivos[id] === undefined;
    pagarObjetivos(estado, capitulo, eventos);
    if (situacao !== 'feita') continue;
    let dinheiro = objetivos[id]?.pago ?? 0;
    // Acabou sem ter sido visto antes: paga de uma vez.
    if (novoEmFolha) {
      dinheiro = premioInteiro(estado);
      estado.dinheiro += dinheiro;
    }
    capitulosPagos.push(id);
    delete objetivos[id];
    eventos.push({ type: 'capituloPronto', regiao, area: indice, dinheiro });
  }
}
