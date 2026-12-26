import { type Object3D, Vector3 } from 'three';
import { SALE_VIEW } from '#configuracao/jogador/pontos-de-uso';
import { createLid } from '#desenho/comercio/tampa-da-cacamba';
import { createSaleDisplay } from '#desenho/comercio/visor-da-venda';
import type { SellingState } from '#regras/comercio/venda';

function getPart(dumpster: Object3D, name: string): Object3D {
  const part = dumpster.getObjectByName(name);
  if (!part) throw new Error(`A coleta não tem a parte ${name}`);
  // A praça congela o que é parado; estas partes se mexem.
  part.matrixAutoUpdate = true;
  return part;
}

/** Uma caçamba: treme com o que cai, o visor conta o dinheiro da venda e a tampa bate no fim. */
export function createDumpsterView(dumpster: Object3D) {
  const bin = getPart(dumpster, 'bin');
  const needle = getPart(dumpster, 'needle');
  const anchor = getPart(dumpster, 'display');
  const display = createSaleDisplay(anchor);
  const lid = createLid(dumpster, bin);
  anchor.updateMatrixWorld(true);
  display.show(0);
  let shaking = 0;
  let phase = 0;
  let fill = 0;
  let sinceDisplay = 0;

  const shake = (dtSeconds: number): void => {
    if (shaking <= 0) return;
    shaking = Math.max(0, shaking - dtSeconds);
    phase += dtSeconds * SALE_VIEW.wobblesPerSecond;
    bin.rotation.z =
      Math.sin(phase * Math.PI * 2) * SALE_VIEW.wobbleRadians * (shaking / SALE_VIEW.settleSeconds);
    needle.rotation.z = SALE_VIEW.needleRadians * (1 - 2 * fill);
    // O pai é uma parte congelada: a matriz de cada parte que se mexe é atualizada aqui.
    bin.updateMatrixWorld(true);
    needle.updateMatrixWorld(true);
  };

  return {
    at: dumpster.getWorldPosition(new Vector3()),
    dropPoint: getPart(dumpster, 'drop-point').getWorldPosition(new Vector3()),
    slam: lid.slam,
    /** Caíram peças: treme e o ponteiro sobe. */
    land(share: number): void {
      shaking = SALE_VIEW.settleSeconds;
      fill = share;
    },
    /** `sale`: a venda em curso nesta caçamba, se for a dela. */
    update(sale: SellingState | null, dtSeconds: number): void {
      shake(dtSeconds);
      lid.update(dtSeconds);
      if (!sale) return;
      lid.open();
      sinceDisplay += dtSeconds;
      if (sinceDisplay < SALE_VIEW.displayUpdateSeconds) return;
      sinceDisplay = 0;
      display.show(Math.round(sale.money));
    },
    total: display.show,
    dispose: display.dispose,
  };
}
