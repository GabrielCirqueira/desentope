// Testa combinações de números e lista as que cumprem as metas, da melhor para a pior.
// Rodar: npx vitest run tests/bot --mode tune --disableConsoleIntercept
import { BALANCE_GOALS } from '../../src/config/balance-goals';
import { LAYERS } from '../../src/config/layers';
import { UPGRADE_IDS, UPGRADES, type Upgrade } from '../../src/config/upgrades';
import { getLongestWait, playGame } from './bot';
import { formatTime } from './report';
import { buyAtRandom, buyWell } from './strategies';

/** Multiplicadores sobre os números atuais. */
interface Variant {
  growth: number;
  lateMoney: number;
  cost: number;
}

const GROWTH = [0.92, 0.94, 0.96, 0.98, 1, 1.02, 1.04, 1.06];
const LATE_MONEY = [1, 1.15, 1.3, 1.5];
const COST = [0.8, 1, 1.25, 1.5];
const LATE_LAYERS = 2;

/** Aplica a variação, mede e devolve tudo ao que era. */
function withVariant<T>({ growth, lateMoney, cost }: Variant, measure: () => T): T {
  const upgrades = UPGRADE_IDS.map((id) => UPGRADES[id] as Upgrade);
  const layers = LAYERS.slice(-LATE_LAYERS) as unknown as { moneyPerPiece: number }[];
  const before = {
    upgrades: upgrades.map((upgrade) => ({ ...upgrade })),
    money: layers.map((layer) => layer.moneyPerPiece),
  };
  for (const upgrade of upgrades) {
    upgrade.costGrowth *= growth;
    upgrade.baseCost *= cost;
  }
  for (const layer of layers) layer.moneyPerPiece *= lateMoney;
  try {
    return measure();
  } finally {
    for (const [i, upgrade] of upgrades.entries()) Object.assign(upgrade, before.upgrades[i]);
    for (const [i, layer] of layers.entries()) {
      Object.assign(layer, { moneyPerPiece: before.money[i] });
    }
  }
}

function measure() {
  const runs = [playGame(buyWell), playGame(buyAtRandom(1))];
  const late = runs.map(
    (run) => run.purchaseSeconds.filter((time) => time >= run.totalSeconds - 30 * 60).length,
  );
  const totals = runs.map((run) => run.totalSeconds);
  const wait = getLongestWait(runs[0] as (typeof runs)[number]);
  const first = Math.max(...runs.map((run) => run.purchaseSeconds[0] ?? Number.POSITIVE_INFINITY));
  return { late: Math.min(...late), totals, wait, first };
}

export function tune(): string {
  const rows: { score: number; text: string }[] = [];
  for (const growth of GROWTH) {
    for (const lateMoney of LATE_MONEY) {
      for (const cost of COST) {
        const m = withVariant({ growth, lateMoney, cost }, measure);
        const fits =
          m.totals.every(
            (t) => t >= BALANCE_GOALS.minTotalSeconds && t <= BALANCE_GOALS.maxTotalSeconds,
          ) &&
          m.wait <= BALANCE_GOALS.maxWaitSeconds &&
          m.first <= BALANCE_GOALS.maxFirstPurchaseSeconds;
        if (!fits) continue;
        // Quanto menos se mexe nos números, melhor, entre as que empatam.
        const change = Math.abs(growth - 1) * 10 + (lateMoney - 1) + Math.abs(cost - 1);
        rows.push({
          score: Math.min(m.late, 12) * 10 - change,
          text: `preço×${cost} aumento×${growth} valor 7-8×${lateMoney}: últimas ${m.late}, total ${m.totals.map(formatTime).join(' / ')}, espera ${formatTime(m.wait)}`,
        });
      }
    }
  }
  return rows
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((row) => row.text)
    .join('\n');
}
