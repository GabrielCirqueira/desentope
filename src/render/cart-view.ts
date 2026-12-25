// O carrinho da feira (tópico 187): o modelo `wheelbarrow` e o lixo dentro, subindo em 4 alturas.
import { Box3, BoxGeometry, Group, Mesh, MeshLambertMaterial, type Scene, Vector3 } from 'three';
import { CART } from '../config/interactions';
import { CART_VIEW } from '../config/reopening-view';
import { cartAvailable, cartFill } from '../sim/cart';
import { dataOf } from '../sim/region-data';
import type { GameState } from '../sim/state';
import type { ModelStore } from './model-loader';

const size = new Vector3();

export interface CartView {
  update(state: GameState, dtSeconds: number): void;
  dispose(): void;
}

export function createCartView(scene: Scene, models: ModelStore): CartView {
  const group = new Group();
  const body = models.getLightModel('wheelbarrow').clone();
  group.add(body);
  const box = new Box3().setFromObject(body);
  box.getSize(size);
  const geometry = new BoxGeometry(1, 1, 1);
  const material = new MeshLambertMaterial({ color: CART_VIEW.loadColor });
  const load = new Mesh(geometry, material);
  const width = size.x * CART_VIEW.bedWidthShare;
  const length = size.z * CART_VIEW.bedLengthShare;
  const rise = size.y * CART_VIEW.levelRiseShare;
  group.add(load);
  group.visible = false;
  scene.add(group);
  let time = 0;
  return {
    update(state, dt) {
      const show = cartAvailable(state);
      group.visible = show;
      if (!show) return;
      time += dt;
      const { cart } = state;
      const fill = cartFill(state);
      // Quatro alturas: o lixo sobe aos saltos, não de pouco em pouco.
      const level = Math.ceil(fill * CART.loadLevels - 1e-6);
      load.visible = level > 0;
      load.scale.set(width, rise * level, length);
      load.position.set(0, size.y * CART_VIEW.bedBaseShare + (rise * level) / 2, 0);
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
      geometry.dispose();
      material.dispose();
    },
  };
}
