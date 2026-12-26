// Como o machado e a marreta sobem e descem.

import { GESTOS } from '#configuracao/ferramentas/comum/ferramentas';
import { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import type { DesvioDaPose } from '#configuracao/ferramentas/pa/pa-na-tela';
import type { DesvioDaMao } from '#desenho/ferramentas/comum/comportamento';
import { misturarPose } from '#desenho/ferramentas/pa/pa';

const DESCANSO: DesvioDaPose = { mover: [0, 0, 0], inclinacao: [0, 0, 0] };

const suave = (t: number): number => t * t * (3 - 2 * t);

/** Machado: sobe devagar, desce rápido até encostar e volta. */
export function machadoDaPose(segundos: number, paraFora: DesvioDaMao): void {
  const { erguido, batido } = DESENHO_DO_GOLPE.poses.axe;
  const t = Math.max(0, segundos) / GESTOS.axe.golpeEmSegundos;
  const { parteDaSubida } = DESENHO_DO_GOLPE;
  const { parteDaBatida } = GESTOS.axe;
  if (t < parteDaSubida) misturarPose(DESCANSO, erguido, suave(t / parteDaSubida), paraFora);
  else if (t < parteDaBatida) {
    const queda = (t - parteDaSubida) / (parteDaBatida - parteDaSubida);
    misturarPose(erguido, batido, queda * queda, paraFora);
  } else misturarPose(batido, DESCANSO, suave((t - parteDaBatida) / (1 - parteDaBatida)), paraFora);
}

export function marretaDaPose(
  elevacao: number,
  queda: number,
  recuperacao: number,
  paraFora: DesvioDaMao,
): void {
  const { erguido, batido } = DESENHO_DO_GOLPE.poses.sledgehammer;
  if (queda >= 0) {
    const t = Math.min(1, queda / GESTOS.sledgehammer.quedaEmSegundos);
    misturarPose(erguido, batido, t * t, paraFora);
  } else if (elevacao > 0) misturarPose(DESCANSO, erguido, suave(elevacao), paraFora);
  else
    misturarPose(
      batido,
      DESCANSO,
      suave(Math.min(1, recuperacao / DESENHO_DO_GOLPE.recuperacaoEmSegundos)),
      paraFora,
    );
}
