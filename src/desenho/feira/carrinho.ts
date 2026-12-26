// O carrinho da feira (F26, tópico 187): `wheelbarrow` com as alças viradas para a pessoa,
// carga visível em 4 alturas distintas e caçamba que vira sobre a roda ao descarregar.
import { BoxGeometry, Group, Mesh, MeshLambertMaterial, type Scene } from 'three';
import { CART_LOAD_VIEW } from '#configuracao/feira/carrinho';
import { CART } from '#configuracao/jogador/pontos-de-uso';
import { CART_VIEW } from '#configuracao/regioes/portoes-na-tela';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { cartAvailable, cartCount, cartFill, cartNearPlayer } from '#regras/feira/carrinho';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export interface CartView {
  update(state: GameState, dtSeconds: number): void;
  dispose(): void;
}

function nextDumpState(state: GameState, active: boolean): boolean {
  const { selling } = state;
  if (selling.seconds === 0) return false;
  if (active) return true;
  return cartNearPlayer(state) && (cartCount(state) > 0 || selling.load === 'cart');
}

function advanceDump(dump: number, active: boolean, dt: number): number {
  const speed = active ? CART_LOAD_VIEW.dumpUpPerSecond : -CART_LOAD_VIEW.dumpDownPerSecond;
  return Math.min(1, Math.max(0, dump + dt * speed));
}

export function createCartView(scene: Scene, models: ModelStore): CartView {
  const group = new Group();
  const pivot = new Group();
  pivot.position.set(0, CART_LOAD_VIEW.wheelAxleY, CART_LOAD_VIEW.wheelAxleZ);
  group.add(pivot);

  const carrier = new Group();
  carrier.position.set(0, -CART_LOAD_VIEW.wheelAxleY, -CART_LOAD_VIEW.wheelAxleZ);
  pivot.add(carrier);

  const body = models.getLightModel('wheelbarrow').clone();
  // No .glb as alças apontam para -z e a roda para +z; girado meia volta, as alças ficam na mão (+z).
  body.rotation.y = Math.PI;
  carrier.add(body);

  const geometries: BoxGeometry[] = [];
  const materials: MeshLambertMaterial[] = [];
  const tiers = CART_LOAD_VIEW.tiers.map((tier, index) => {
    const geometry = new BoxGeometry(tier.w, tier.h, tier.d);
    const material = new MeshLambertMaterial({ color: tier.color });
    const mesh = new Mesh(geometry, material);
    mesh.position.set((index % 2 === 0 ? -1 : 1) * 0.02, tier.y, tier.z);
    mesh.rotation.y = (index % 2 === 0 ? 1 : -1) * 0.08;
    mesh.visible = false;
    carrier.add(mesh);
    geometries.push(geometry);
    materials.push(material);
    return mesh;
  });

  group.visible = false;
  scene.add(group);
  let time = 0;
  let dump = 0;
  let dumpingCart = false;
  return {
    update(state, dt) {
      const show = cartAvailable(state);
      group.visible = show;
      if (!show) return;
      time += dt;
      const { cart } = state;
      const fill = cartFill(state);
      const level = fill <= 0 ? 0 : Math.min(CART.loadLevels, Math.ceil(fill * CART.loadLevels));
      for (const [index, mesh] of tiers.entries()) mesh.visible = index < level;

      dumpingCart = nextDumpState(state, dumpingCart);
      dump = advanceDump(dump, dumpingCart, dt);
      pivot.rotation.x = -dump * CART_LOAD_VIEW.dumpRadians;

      const ground = dataOf(state).ground.heightAt(cart.x, cart.z) ?? 0;
      group.position.set(cart.x, ground, cart.z);
      group.rotation.y = cart.yaw;
      const moving = cart.held && fill > 0.75;
      group.rotation.z = moving
        ? Math.sin(time * CART_VIEW.wobbleHertz * Math.PI * 2) * CART_VIEW.wobbleRadians
        : 0;
    },
    dispose() {
      scene.remove(group);
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
    },
  };
}
