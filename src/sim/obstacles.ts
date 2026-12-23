import { FOOTPRINTS } from '../config/footprints';
import { type Layout, PLAZA_BASE } from '../config/layout';
import { PLAYER } from '../config/player';

interface Circle {
  kind: 'circle';
  x: number;
  z: number;
  radius: number;
}

interface Box {
  kind: 'box';
  x: number;
  z: number;
  cos: number;
  sin: number;
  halfX: number;
  halfZ: number;
}

type Obstacle = Circle | Box;

export interface Obstacles {
  /** A pessoa, no ponto, encostaria em algum obstáculo? */
  hits(x: number, z: number): boolean;
}

const margin = PLAYER.radiusMeters;

function circleHits(circle: Circle, x: number, z: number): boolean {
  return Math.hypot(x - circle.x, z - circle.z) < circle.radius + margin;
}

function boxHits(box: Box, x: number, z: number): boolean {
  const dx = x - box.x;
  const dz = z - box.z;
  const across = Math.abs(box.cos * dx - box.sin * dz) - box.halfX;
  const along = Math.abs(box.sin * dx + box.cos * dz) - box.halfZ;
  // Os cantos são arredondados pela folga da pessoa.
  return Math.hypot(Math.max(across, 0), Math.max(along, 0)) < margin;
}

const hitsObstacle = (obstacle: Obstacle, x: number, z: number): boolean =>
  obstacle.kind === 'circle' ? circleHits(obstacle, x, z) : boxHits(obstacle, x, z);

/** Do centro do obstáculo, o quanto ele alcança, folga da pessoa incluída. */
const reachOf = (obstacle: Obstacle): number =>
  (obstacle.kind === 'circle' ? obstacle.radius : Math.hypot(obstacle.halfX, obstacle.halfZ)) +
  margin;

function buildObstacles(layout: Layout): Obstacle[] {
  return layout.items.flatMap((item): Obstacle[] => {
    const footprint = FOOTPRINTS[item.model];
    if (!footprint) return [];
    const [px, , pz] = item.position;
    const cos = Math.cos(item.rotationY);
    const sin = Math.sin(item.rotationY);
    // O centro da pegada, no eixo do modelo, vai para o mundo com o giro do mapa.
    const x = px + cos * footprint.x + sin * footprint.z;
    const z = pz - sin * footprint.x + cos * footprint.z;
    if (footprint.kind === 'circle') return [{ kind: 'circle', x, z, radius: footprint.radius }];
    return [{ kind: 'box', x, z, cos, sin, halfX: footprint.halfX, halfZ: footprint.halfZ }];
  });
}

export function createObstacles(layout: Layout): Obstacles {
  const grid = layout.gridMeters;
  const cells = new Map<string, Obstacle[]>();
  const key = (column: number, row: number) => `${column},${row}`;
  for (const obstacle of buildObstacles(layout)) {
    const reach = reachOf(obstacle);
    // Cada obstáculo entra em todas as casas da grade que ele alcança.
    for (
      let column = Math.floor((obstacle.x - reach) / grid);
      column <= Math.floor((obstacle.x + reach) / grid);
      column++
    ) {
      for (
        let row = Math.floor((obstacle.z - reach) / grid);
        row <= Math.floor((obstacle.z + reach) / grid);
        row++
      ) {
        const list = cells.get(key(column, row));
        if (list) list.push(obstacle);
        else cells.set(key(column, row), [obstacle]);
      }
    }
  }
  return {
    hits(x, z) {
      const list = cells.get(key(Math.floor(x / grid), Math.floor(z / grid)));
      return list?.some((obstacle) => hitsObstacle(obstacle, x, z)) ?? false;
    },
  };
}

export const OBSTACLES: Obstacles = createObstacles(PLAZA_BASE);
