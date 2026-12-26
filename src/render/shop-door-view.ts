// A porta fechada de uma loja (F14): as tábuas que soltam, giram e caem, o cartaz que voa, a lama
// que escorre e a porta de aço que sobe.
import { Box3, type Mesh, type Object3D, Vector3 } from 'three';
import { SHOP } from '#configuracao/reabertura/lojas';
import { REOPENING_VIEW as VIEW } from '#configuracao/regioes/portoes-na-tela';

interface Loose {
  mesh: Object3D;
  home: Vector3;
  /** Segundos desde que se soltou, ou -1. */
  seconds: number;
}

export interface ShopDoor {
  closed: Object3D;
  planks: (Loose | null)[];
  poster: Loose | null;
  mud: Loose | null;
  shutter: Loose | null;
  /** A altura do alto da porta de aço, para ela encolher para cima. */
  shutterTop: number;
}

/** Põe o meio da peça na origem dela, para ela girar sobre si mesma. */
function loosen(closed: Object3D, name: string, centered: boolean): Loose | null {
  const mesh = closed.getObjectByName(name) as Mesh | undefined;
  if (!mesh?.geometry) return null;
  if (centered) {
    mesh.geometry = mesh.geometry.clone();
    mesh.geometry.computeBoundingBox();
    const middle = (mesh.geometry.boundingBox as Box3).getCenter(new Vector3());
    mesh.geometry.translate(-middle.x, -middle.y, -middle.z);
    mesh.position.add(middle);
  }
  return { mesh, home: mesh.position.clone(), seconds: -1 };
}

export function createShopDoor(closed: Object3D): ShopDoor {
  const shutter = loosen(closed, 'shutter', false);
  const top = shutter ? new Box3().setFromObject(shutter.mesh).max.y - closed.position.y : 0;
  return {
    closed,
    planks: Array.from({ length: SHOP.planks }, (_, k) => loosen(closed, `plank-${k + 1}`, true)),
    poster: loosen(closed, 'poster', true),
    mud: loosen(closed, 'mud', false),
    shutter,
    shutterTop: top,
  };
}

/** Anda o relógio de uma peça solta; `settled` é a partida que já abriu com ela fora. */
function tick(part: Loose, gone: boolean, settled: boolean, dt: number): number {
  if (!gone) part.seconds = -1;
  else if (part.seconds < 0) part.seconds = settled ? Number.POSITIVE_INFINITY : 0;
  else part.seconds += dt;
  return part.seconds;
}

/** Solta, a tábua gira, cai no chão, fica um tempo e some. */
function fallPlank(part: Loose, k: number, seconds: number): void {
  const { mesh, home } = part;
  const t = Math.min(1, Math.max(0, seconds) / VIEW.plankFallSeconds);
  const drop = t * t;
  mesh.visible = seconds < VIEW.plankFallSeconds + VIEW.plankStaySeconds;
  const floor = VIEW.plankFloorMeters;
  mesh.position.set(home.x, home.y + (floor - home.y) * drop, home.z + VIEW.plankOutMeters * t);
  const side = k % 2 === 0 ? 1 : -1;
  mesh.rotation.set((-Math.PI / 2) * drop, 0, side * VIEW.plankSpinRadians * t);
}

/** O cartaz sai voando da porta. */
function flyPoster(part: Loose, seconds: number): void {
  const { mesh, home } = part;
  const t = Math.min(1, Math.max(0, seconds) / VIEW.posterFallSeconds);
  mesh.visible = t < 1;
  const [x, y, z] = VIEW.posterFlight;
  mesh.position.set(home.x + x * t, home.y + y * Math.sin(Math.PI * t * 0.8), home.z + z * t);
  mesh.rotation.set(t * VIEW.posterSpinRadians, t * VIEW.posterSpinRadians * 0.6, 0);
}

/** A lama escorre devagar para o chão. */
function slideMud(part: Loose, seconds: number): void {
  const t = Math.min(1, Math.max(0, seconds) / VIEW.mudSlideSeconds);
  part.mesh.position.y = part.home.y - VIEW.mudSinkMeters * t * t;
  part.mesh.scale.set(1 + VIEW.mudSpreadShare * t, 1, 1);
}

/** `planks` já soltas; `rise` de 0 a 1 é o quanto a porta subiu. */
export function updateShopDoor(
  door: ShopDoor,
  planks: number,
  rise: number,
  settled: boolean,
  dt: number,
): void {
  for (const [k, part] of door.planks.entries()) {
    if (part) fallPlank(part, k, tick(part, planks > k, settled, dt));
  }
  const all = planks >= SHOP.planks;
  if (door.poster) flyPoster(door.poster, tick(door.poster, all, settled, dt));
  if (door.mud) slideMud(door.mud, tick(door.mud, all, settled, dt));
  if (!door.shutter) return;
  const open = tick(door.shutter, rise >= 1, settled, dt);
  const rolled = Math.max(0, Math.min(1, open / VIEW.shutterOpenSeconds));
  const held = Math.min(1, rise) * VIEW.shutterHoldShare;
  // Aberta, continua de onde a força a deixou até enrolar de todo.
  const share = open < 0 ? held : VIEW.shutterHoldShare + (1 - VIEW.shutterHoldShare) * rolled;
  const { mesh, home } = door.shutter;
  // Enrolada de todo, some; as tábuas no chão ficam mais um pouco.
  mesh.visible = open < VIEW.shutterOpenSeconds;
  const scale = Math.max(VIEW.shutterRolledShare, 1 - share);
  mesh.scale.y = scale;
  // Enrola no alto: encolhe e sobe junto, para o vão abrir de baixo para cima.
  mesh.position.y = home.y + (door.shutterTop - home.y) * (1 - scale);
}
