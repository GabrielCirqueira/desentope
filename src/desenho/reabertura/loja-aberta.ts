// A loja aberta (F15): a vitrine acesa, o morador na porta e o saquinho quando o aluguel está cheio.
import {
  AdditiveBlending,
  ConeGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Object3D,
  PlaneGeometry,
  SphereGeometry,
} from 'three';
import type { ModelName } from '#configuracao/cena/modelos';
import { SHOP } from '#configuracao/reabertura/lojas';
import { OPEN_SHOP as VIEW } from '#configuracao/regioes/portoes-na-tela';
import type { ModelStore } from '#desenho/cena/modelos/carregador';

/** O que todas as lojas dividem: cada forma e cada cor existe uma vez só. */
function createParts() {
  return {
    glow: new PlaneGeometry(VIEW.glow.widthMeters, VIEW.glow.heightMeters),
    glowPaint: new MeshBasicMaterial({
      color: VIEW.glow.color,
      transparent: true,
      opacity: VIEW.glow.opacity,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
    belly: new SphereGeometry(VIEW.bag.radiusMeters, 10, 8),
    neck: new CylinderGeometry(VIEW.bag.radiusMeters * 0.35, VIEW.bag.radiusMeters * 0.5, 0.14, 8),
    top: new ConeGeometry(VIEW.bag.radiusMeters * 0.5, 0.18, 8),
    cloth: new MeshLambertMaterial({ color: VIEW.bag.color, emissive: VIEW.bag.glowColor }),
    tie: new MeshLambertMaterial({ color: VIEW.bag.tieColor }),
  };
}
type Parts = ReturnType<typeof createParts>;

function bagOf(parts: Parts): Group {
  const bag = new Group();
  const radius = VIEW.bag.radiusMeters;
  const belly = new Mesh(parts.belly, parts.cloth);
  belly.scale.y = 0.85;
  const neck = new Mesh(parts.neck, parts.tie);
  neck.position.y = radius * 0.85;
  const top = new Mesh(parts.top, parts.cloth);
  top.position.y = radius * 0.85 + 0.14;
  top.rotation.x = Math.PI;
  bag.add(belly, neck, top);
  bag.position.set(0, VIEW.bag.heightMeters, VIEW.bag.outMeters);
  return bag;
}

export interface OpenShop {
  root: Group;
  bag: Group;
  person: Object3D;
}

export function createOpenShops(models: ModelStore) {
  const parts = createParts();
  let clock = 0;
  return {
    /** Os três enfeites da loja `index`, presos ao grupo dela. */
    build(group: Object3D, index: number): OpenShop {
      const root = new Group();
      const glow = new Mesh(parts.glow, parts.glowPaint);
      glow.position.set(0, VIEW.glow.centerMeters, VIEW.glow.outMeters);
      const name = VIEW.keepers[index % VIEW.keepers.length] as ModelName;
      const person = models.getLightModel(name).clone();
      person.position.set(...VIEW.keeperSpot);
      const bag = bagOf(parts);
      root.add(glow, person, bag);
      root.visible = false;
      group.add(root);
      return { root, bag, person };
    },
    update(shop: OpenShop, open: boolean, rentSeconds: number): void {
      shop.root.visible = open;
      if (!open) return;
      shop.bag.visible = rentSeconds >= SHOP.rentMaxMinutes * 60;
      shop.bag.position.y = VIEW.bag.heightMeters + Math.sin(clock * 3) * VIEW.bag.bobMeters;
      shop.person.position.y = VIEW.keeperSpot[1] + Math.sin(clock * 3) * VIEW.keeperBreathMeters;
    },
    tick(dtSeconds: number): void {
      clock += dtSeconds;
    },
  };
}
