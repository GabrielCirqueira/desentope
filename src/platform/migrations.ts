/** Cada entrada converte os dados da versão `n` para a `n + 1`. */
export type Migrations = Readonly<
  Record<number, (data: Record<string, unknown>) => Record<string, unknown>>
>;

export const SAVE_VERSION = 6;

// Ao mudar o formato: suba SAVE_VERSION, escreva a conversão aqui e um teste com um
// arquivo da versão anterior.
// As versões 1 a 4 eram do jogo de um ponto só (camadas); não há equivalente na praça aberta, então
// ninguém as converte: quem abre uma delas recebe `status: 'old'` (platform/save-game).
export const MIGRATIONS: Migrations = {
  // 6: chegou o lodo. A partida antiga abre com a praça toda suja.
  5: (data) => ({ ...data, sludge: '' }),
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
