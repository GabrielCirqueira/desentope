import {
  BufferGeometry,
  Color,
  ConeGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  type Scene,
  SphereGeometry,
} from 'three';
import { PLAZA_LIFE as LIFE } from '#configuracao/praca/praca-viva';
import { REPAIRS } from '#configuracao/reabertura/consertos';
import { SHOPS } from '#configuracao/reabertura/lojas';
import { PLAZA_PORTALS } from '#configuracao/regioes/regioes';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { createPlazaScenery } from '#desenho/praca/cenas-da-praca';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { regionData } from '#regras/regioes/dados-da-regiao';

/** Estas peças só existem na praça. */
const GROUND = regionData('plaza').ground;

const FOUNTAIN = 7;
const POPCORN = 2;
const LAMP = 6;
const dummy = new Object3D();
const tint = new Color();

const basic = (hex: number, opacity = 1): MeshBasicMaterial =>
  new MeshBasicMaterial({
    color: hex,
    transparent: opacity < 1,
    opacity,
    side: DoubleSide,
    // Só o transparente deixa de gravar profundidade; senão o prédio de trás pinta por cima.
    depthWrite: opacity >= 1,
  });

const groundY = (x: number, z: number): number => GROUND.heightAt(x, z) ?? 0;
const at = (index: number): { x: number; z: number } => ({
  x: REPAIRS[index]?.x ?? 0,
  z: REPAIRS[index]?.z ?? 0,
});

interface Effect {
  update(state: GameState, seconds: number): void;
}

function fountainJet(scene: Scene): Effect {
  const { x, z } = at(FOUNTAIN);
  const F = LIFE.fountain;
  const base = groundY(x, z) + F.baseHeightMeters;
  const jet = new Mesh(
    new ConeGeometry(F.jetRadiusMeters, F.jetHeightMeters, 8, 1, true),
    basic(F.color, 0.45),
  );
  jet.position.set(x, base + F.jetHeightMeters / 2, z);
  const drops = new InstancedMesh(
    new SphereGeometry(F.dropRadiusMeters, 6, 4),
    basic(F.color),
    F.drops,
  );
  drops.frustumCulled = false;
  jet.visible = false;
  drops.visible = false;
  scene.add(jet, drops);
  let clock = 0;
  return {
    update(state, seconds) {
      const on = state.revival.repaired[FOUNTAIN] === true;
      jet.visible = on;
      drops.visible = on;
      if (!on) return;
      clock += seconds;
      const wobble = 1 + 0.08 * Math.sin(clock * 9);
      jet.scale.set(wobble, 1, wobble);
      for (let i = 0; i < F.drops; i++) {
        const t = (clock / F.dropSeconds + i / F.drops) % 1;
        const radius = F.dropSpreadMeters * t;
        const y = base + F.jetHeightMeters * 4 * t * (1 - t) + 0.2;
        dummy.position.set(x + Math.cos(i * 2.4) * radius, y, z + Math.sin(i * 2.4) * radius);
        dummy.updateMatrix();
        drops.setMatrixAt(i, dummy.matrix);
      }
      drops.instanceMatrix.needsUpdate = true;
    },
  };
}

function popcornCart(scene: Scene): Effect {
  const { x, z } = at(POPCORN);
  const P = LIFE.popcorn;
  const pieces = new InstancedMesh(
    new SphereGeometry(P.sizeMeters, 5, 4),
    basic(P.color),
    P.pieces,
  );
  pieces.frustumCulled = false;
  pieces.visible = false;
  scene.add(pieces);
  let clock = 0;
  return {
    update(state, seconds) {
      const on = state.revival.repaired[POPCORN] === true;
      pieces.visible = on;
      if (!on) return;
      clock += seconds;
      const top = groundY(x, z) + P.heightMeters;
      for (let i = 0; i < P.pieces; i++) {
        const t = (clock / P.hopSeconds + i * 0.37) % 1;
        dummy.position.set(
          x + Math.sin(i * 1.7) * 0.25,
          top + P.hopMeters * 4 * t * (1 - t),
          z + Math.cos(i * 1.7) * 0.25,
        );
        dummy.updateMatrix();
        pieces.setMatrixAt(i, dummy.matrix);
      }
      pieces.instanceMatrix.needsUpdate = true;
    },
  };
}

function lampGlow(scene: Scene): Effect {
  const { x, z } = at(LAMP);
  const glow = new Mesh(
    new SphereGeometry(LIFE.lamp.glowRadiusMeters, 10, 8),
    basic(LIFE.lamp.color, 0.7),
  );
  glow.position.set(x, groundY(x, z) + LIFE.lamp.glowHeightMeters, z);
  glow.visible = false;
  scene.add(glow);
  return {
    update(state) {
      glow.visible = state.revival.repaired[LAMP] === true;
    },
  };
}

function shopWindows(scene: Scene): Effect {
  const W = LIFE.window;
  const panes = SHOPS.map((shop) => {
    const pane = new Mesh(
      new PlaneGeometry(W.widthMeters, W.heightMeters),
      basic(W.color, W.opacity),
    );
    const forward = SHOPS.length > 0 ? W.forwardMeters : 0;
    pane.position.set(
      shop.x + Math.sin(shop.rotationY) * forward,
      shop.y + W.centerHeightMeters,
      shop.z + Math.cos(shop.rotationY) * forward,
    );
    pane.rotation.y = shop.rotationY;
    pane.visible = false;
    scene.add(pane);
    return pane;
  });
  return {
    update(state) {
      for (const [index, pane] of panes.entries())
        pane.visible = state.finished || state.revival.shopOpen[index] === true;
    },
  };
}

interface Burst {
  x: number;
  y: number;
  z: number;
  left: number;
  seconds: number;
  pieces: number;
}

function confetti(
  scene: Scene,
): Effect & { burst(x: number, y: number, z: number, party: boolean): void } {
  const C = LIFE.confetti;
  const max = C.partyPieces;
  const mesh = new InstancedMesh(
    new PlaneGeometry(C.sizeMeters, C.sizeMeters),
    basic(0xffffff),
    max,
  );
  mesh.frustumCulled = false;
  mesh.visible = false;
  for (let i = 0; i < max; i++)
    mesh.setColorAt(i, tint.setHex(C.colors[i % C.colors.length] ?? 0xffffff));
  scene.add(mesh);
  const bursts: Burst[] = [];
  return {
    burst(x, y, z, party) {
      bursts.push({
        x,
        y,
        z,
        left: party ? C.partySeconds : C.seconds,
        seconds: party ? C.partySeconds : C.seconds,
        pieces: party ? C.partyPieces : C.pieces,
      });
    },
    update(_state, seconds) {
      for (const burst of bursts) burst.left -= seconds;
      while (bursts[0] && bursts[0].left <= 0) bursts.shift();
      mesh.visible = bursts.length > 0;
      const burst = bursts[bursts.length - 1];
      if (!burst) return;
      const t = 1 - burst.left / burst.seconds;
      mesh.count = burst.pieces;
      for (let i = 0; i < burst.pieces; i++) {
        const lap = (t * 2 + i / burst.pieces) % 1;
        dummy.position.set(
          burst.x + Math.sin(i * 1.3) * C.spreadMeters,
          burst.y + C.fallMeters * (1 - lap),
          burst.z + Math.cos(i * 2.1) * C.spreadMeters,
        );
        dummy.rotation.set(lap * 8 + i, lap * 6, i);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

function bunting(scene: Scene): Effect {
  const B = LIFE.bunting;
  const geometry = new BufferGeometry();
  const half = B.flagMeters / 2;
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute([-half, 0, 0, half, 0, 0, 0, -B.flagMeters, 0], 3),
  );
  const total = B.flags * B.lines.length;
  const mesh = new InstancedMesh(geometry, basic(0xffffff), total);
  mesh.frustumCulled = false;
  const strings: number[] = [];
  const heightAt = (share: number): number =>
    B.heightMeters - B.sagMeters * 4 * share * (1 - share);
  for (let i = 0; i < total; i++) {
    const line = B.lines[Math.floor(i / B.flags)] ?? B.lines[0];
    const share = (i % B.flags) / (B.flags - 1);
    const x = line.x + (share - 0.5) * line.spanMeters;
    mesh.setColorAt(i, tint.setHex(B.colors[i % B.colors.length] ?? 0xffffff));
    dummy.position.set(x, heightAt(share), line.z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    // O fio liga cada bandeirinha à seguinte.
    const next = (i % B.flags) + 1;
    if (next >= B.flags) continue;
    const nextShare = next / (B.flags - 1);
    strings.push(x, heightAt(share), line.z);
    strings.push(line.x + (nextShare - 0.5) * line.spanMeters, heightAt(nextShare), line.z);
  }
  const wire = new BufferGeometry();
  wire.setAttribute('position', new Float32BufferAttribute(strings, 3));
  const wires = new LineSegments(wire, new LineBasicMaterial({ color: B.stringColor }));
  const all = new Group();
  all.add(mesh, wires);
  all.visible = false;
  scene.add(all);
  return {
    update(state) {
      all.visible = state.finished || state.revival.shopOpen.every(Boolean);
    },
  };
}

export interface PlazaLife {
  update(state: GameState, seconds: number): void;
  react(event: GameEvent, state: GameState): void;
}

/** O que dá vida à praça depois de cada conserto e de cada loja aberta. */
export function createPlazaLife(scene: Scene, models: ModelStore): PlazaLife {
  const paper = confetti(scene);
  const effects: Effect[] = [
    fountainJet(scene),
    popcornCart(scene),
    lampGlow(scene),
    shopWindows(scene),
    bunting(scene),
    ...createPlazaScenery(scene, models),
    paper,
  ];
  return {
    update(state, seconds) {
      for (const effect of effects) effect.update(state, seconds);
    },
    react(event, state) {
      if (event.type === 'regionOpened') {
        // Papel colorido no portão que acabou de abrir (tópico 185).
        const portal = PLAZA_PORTALS.find((item) => item.to === event.region);
        if (portal) paper.burst(portal.x, 2.5, portal.z, true);
        return;
      }
      if (event.type !== 'shopOpened') return;
      const shop = SHOPS[event.index];
      if (!shop) return;
      paper.burst(shop.x, shop.y + 2.5, shop.z + 1, false);
      if (state.revival.shopOpen.every(Boolean)) {
        const fountain = at(FOUNTAIN);
        // Cai do alto até a altura da borda da fonte.
        paper.burst(fountain.x, 1.2, fountain.z, true);
      }
    },
  };
}
