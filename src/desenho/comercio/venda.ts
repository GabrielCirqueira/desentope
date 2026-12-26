// A venda que se vê (F08): a caçamba mais próxima recebe o lixo que sai da mochila.
import type { Object3D, PerspectiveCamera, Scene } from 'three';
import { LAYERS } from '#configuracao/lixo/resistencia';
import type { RegionId } from '#configuracao/regioes/regioes';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { createDumpsterView } from '#desenho/comercio/cacamba';
import { createSaleFlight } from '#desenho/comercio/lixo-caindo-na-cacamba';
import { areaInLine, piecesOut } from '#regras/comercio/venda';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf } from '#regras/regioes/dados-da-regiao';

type Dumpster = ReturnType<typeof createDumpsterView>;

export function createSalesView(scene: Scene, camera: PerspectiveCamera, models: ModelStore) {
  const flight = createSaleFlight(scene, camera, models);
  let region: RegionId | null = null;
  let dumpsters: Dumpster[] = [];
  let plaza: Dumpster[] | null = null;
  let launched = 0;

  /** A praça fica montada; a região de fora se monta a cada entrada, com caçambas novas. */
  const enter = (id: RegionId): void => {
    if (dumpsters !== plaza) for (const dumpster of dumpsters) dumpster.dispose();
    region = id;
    if (id === 'plaza' && plaza) {
      dumpsters = plaza;
      return;
    }
    const root = scene.getObjectByName(id === 'plaza' ? 'praca' : `regiao-${id}`);
    // Só o objeto de fora: a malha dentro do modelo tem o mesmo nome.
    const models: Object3D[] = [];
    root?.traverse((child) => {
      if (child.name === 'dumpster' && child.parent?.name !== 'dumpster') models.push(child);
    });
    const found = models.map(createDumpsterView);
    if (found.length === 0) throw new Error(`A região ${id} não tem caçamba`);
    dumpsters = found;
    if (id === 'plaza') plaza = found;
  };

  const nearest = ({ player }: GameState): Dumpster | undefined => {
    let best: Dumpster | undefined;
    let least = Number.POSITIVE_INFINITY;
    for (const dumpster of dumpsters) {
      const meters = Math.hypot(dumpster.at.x - player.x, dumpster.at.z - player.z);
      if (meters >= least) continue;
      least = meters;
      best = dumpster;
    }
    return best;
  };

  /** Lança agora as peças que vão cair daqui a um voo. */
  const launchDue = (state: GameState, to: Dumpster): void => {
    const sale = state.selling;
    const due = Math.min(sale.total, Math.floor(piecesOut(sale, sale.seconds)));
    for (; launched < due; launched++) {
      const area = areaInLine(state, Math.max(0, launched - sale.pieces));
      const id = dataOf(state).areas[area]?.id;
      flight.launch(
        LAYERS.findIndex((layer) => layer.id === id),
        to.dropPoint,
      );
    }
  };

  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type === 'saleLanded') nearest(state)?.land(event.share);
      if (event.type !== 'sold') return;
      const dumpster = nearest(state);
      dumpster?.total(event.money);
      dumpster?.slam();
    },
    update(state: GameState, dtSeconds: number): void {
      if (state.region !== region) enter(state.region);
      const selling = state.selling.seconds > 0;
      const target = selling ? nearest(state) : undefined;
      if (target) launchDue(state, target);
      else launched = 0;
      flight.update(dtSeconds, !selling);
      for (const dumpster of dumpsters)
        dumpster.update(dumpster === target ? state.selling : null, dtSeconds);
    },
  };
}
