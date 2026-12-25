/** Cada entrada converte os dados da versão `n` para a `n + 1`. */
export type Migrations = Readonly<
  Record<number, (data: Record<string, unknown>) => Record<string, unknown>>
>;

export const SAVE_VERSION = 11;
/** Da 5 em diante há conversão; antes disso o jogo era outro. */
export const OLDEST_CONVERTIBLE = 5;

/** Os preços das duas melhorias que saíram, para devolver o que se pagou. */
const REMOVED = { price: { cost: 38, growth: 2.25 }, boots: { cost: 46, growth: 3 } } as const;
/** O nível máximo novo de cada uma que ficou. */
const KEPT = { strength: 18, speed: 8, backpack: 10 } as const;
const SIZE_MAX = 9;

const level = (value: unknown): number =>
  typeof value === 'number' && value > 0 ? Math.floor(value) : 0;

function toFourUpgrades(data: Record<string, unknown>): Record<string, unknown> {
  const old = (
    typeof data.levels === 'object' && data.levels !== null ? data.levels : {}
  ) as Record<string, unknown>;
  let refund = 0;
  for (const [id, { cost, growth }] of Object.entries(REMOVED)) {
    for (let i = 0; i < level(old[id]); i++) refund += Math.round(cost * growth ** i);
  }
  const levels = {
    size: Math.min(SIZE_MAX, level(old.reach)),
    strength: Math.min(KEPT.strength, level(old.strength)),
    speed: Math.min(KEPT.speed, level(old.speed)),
    backpack: Math.min(KEPT.backpack, level(old.backpack)),
  };
  return { ...data, levels, money: level(data.money) + refund };
}

// Ao mudar o formato: suba SAVE_VERSION, escreva a conversão aqui.
// As versões 1 a 4 eram do jogo de um ponto só (camadas); não há equivalente na praça aberta, então
// ninguém as converte: quem abre uma delas recebe `status: 'old'` (platform/save-game).
export const MIGRATIONS: Migrations = {
  // 6: chegou o lodo. A partida antiga abre com a praça toda suja.
  5: (data) => ({ ...data, sludge: '' }),
  // 7: quatro melhorias. Alcance vira Tamanho; Preço e Botas voltam em dinheiro.
  6: toFourUpgrades,
  // 8: o lote 6 mudou a praça (área só fica pronta limpa, preços novos). Os dados são os mesmos; a
  // versão nova faz o aviso aparecer uma vez.
  7: (data) => data,
  // 9: chegaram as ferramentas de gari. Quem já tem partida ganha as cinco no nível 1, para
  // nenhum monte ficar preso, com o Escovão na mão (tópico 159).
  8: (data) => ({
    ...data,
    tools: {
      levels: { scrubber: 1, rake: 1, grabber: 1, shovel: 1, hook: 1, hose: 1 },
      held: 'scrubber',
    },
  }),
  // 10: chegaram consertos, lojas e chamados (lote 9). Quem já limpou uma área encontra a loja
  // liberada e os consertos prontos, e nada é dado de graça: o estado novo nasce do padrão.
  9: (data) => data,
  // 11: chegaram as regiões (lote 10). Sem os campos novos a partida abre na praça, sem perder nada.
  10: (data) => data,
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
