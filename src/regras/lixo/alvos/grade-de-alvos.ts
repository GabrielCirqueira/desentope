import type { Target } from '#regras/lixo/alvos/alvos';

// Os alvos por casa de 4 m, para a mira olhar só os vizinhos em vez da lista inteira.
const CELL_METERS = 4;
const grids = new WeakMap<readonly Target[], Map<number, number[]>>();

const cellKey = (column: number, row: number): number => (column + 1024) * 4096 + (row + 1024);

function build(targets: readonly Target[]): Map<number, number[]> {
  const grid = new Map<number, number[]>();
  for (const target of targets) {
    const key = cellKey(Math.floor(target.x / CELL_METERS), Math.floor(target.z / CELL_METERS));
    const cell = grid.get(key);
    if (cell) cell.push(target.index);
    else grid.set(key, [target.index]);
  }
  return grid;
}

/**
 * Junta em `out` os alvos das casas em volta do ponto, até onde o alcance pedir. Enquanto os alvos não mudam de lugar a grade vale; quem os mover refaz com `invalidate`.
 */
export function collectNearby(
  targets: readonly Target[],
  x: number,
  z: number,
  out: number[],
  reachMeters: number = CELL_METERS,
): void {
  let grid = grids.get(targets);
  if (!grid) {
    grid = build(targets);
    grids.set(targets, grid);
  }
  out.length = 0;
  const column = Math.floor(x / CELL_METERS);
  const row = Math.floor(z / CELL_METERS);
  const cells = Math.ceil(reachMeters / CELL_METERS);
  for (let dc = -cells; dc <= cells; dc++) {
    for (let dr = -cells; dr <= cells; dr++) {
      const cell = grid.get(cellKey(column + dc, row + dr));
      if (cell) for (const index of cell) out.push(index);
    }
  }
}

/** Um solto andou: se mudou de casa, troca de lista. `fromX`/`fromZ` são a posição de antes. */
export function relocate(
  targets: readonly Target[],
  target: Target,
  fromX: number,
  fromZ: number,
): void {
  const grid = grids.get(targets);
  if (!grid) return;
  const before = cellKey(Math.floor(fromX / CELL_METERS), Math.floor(fromZ / CELL_METERS));
  const after = cellKey(Math.floor(target.x / CELL_METERS), Math.floor(target.z / CELL_METERS));
  if (before === after) return;
  const from = grid.get(before);
  const at = from?.indexOf(target.index) ?? -1;
  if (from && at >= 0) from.splice(at, 1);
  const into = grid.get(after);
  if (into) into.push(target.index);
  else grid.set(after, [target.index]);
}

export function invalidate(targets: readonly Target[]): void {
  grids.delete(targets);
}
