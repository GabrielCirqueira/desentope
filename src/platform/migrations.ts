/** Cada entrada converte os dados da versão `n` para a `n + 1`. */
export type Migrations = Readonly<
  Record<number, (data: Record<string, unknown>) => Record<string, unknown>>
>;

export const SAVE_VERSION = 4;

// Ao mudar o formato: suba SAVE_VERSION, escreva a conversão aqui e um teste com um
// arquivo da versão anterior.
export const MIGRATIONS: Migrations = {
  // Os raros das camadas já passadas são devolvidos ao abrir a partida (sim/snapshot).
  1: (data) => ({
    ...data,
    raresFound: [],
    done: { ...(data.done as object), collection: false },
  }),
  2: (data) => ({ ...data, finaleStage: 'none' }),
  3: (data) => ({ ...data, stats: { sales: 0, layerEndSeconds: [] } }),
};

/** Leva os dados até a versão atual, ou null se não houver caminho. */
export function migrate(
  data: Record<string, unknown>,
  target: number = SAVE_VERSION,
  migrations: Migrations = MIGRATIONS,
): Record<string, unknown> | null {
  let version = data.version;
  let current = data;
  if (typeof version !== 'number' || !Number.isInteger(version) || version > target) return null;
  while (typeof version === 'number' && version < target) {
    const step = migrations[version];
    if (!step) return null;
    current = step(current);
    version += 1;
  }
  return { ...current, version: target };
}
