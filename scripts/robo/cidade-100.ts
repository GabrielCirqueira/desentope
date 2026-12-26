// O robô joga a cidade inteira fazendo tudo, e diz o que ficou sem fazer e por quê (F39, tópico 197).

import { REPAIR } from '#configuracao/reabertura/consertos';
import { getNearbyInteraction } from '#regras/jogador/ponto-ao-alcance';
import type { GameState } from '#regras/partida/estado';
import { step } from '#regras/partida/passo';
import { canPay, repairStage } from '#regras/reabertura/consertos';
import { doorPoint, shopStage } from '#regras/reabertura/lojas';
import { regionData } from '#regras/regioes/dados-da-regiao';
import { enterRegion, nearbyPortal } from '#regras/regioes/regioes';
import { placeAt } from '../../testes/apoio/parar-diante.ts';
import { buyWell } from '../../testes/robo/estrategias.ts';
import { playCity } from '../../testes/robo/robo.ts';

/** Segura o E diante de cada um que falta e conta quem ficou com ele. */
function why(state: GameState): void {
  for (const region of ['plaza', 'market', 'park'] as const) {
    enterRegion(state, region);
    const data = regionData(region);
    const spots = [
      ...data.repairs.map((rule, index) => ({
        name: `conserto ${index}`,
        done: () => state.revival.repaired[index] === true,
        x: rule.x,
        z: rule.z - REPAIR.reachMeters / 2,
      })),
      ...data.shops.map((_, index) => ({
        name: `loja ${index}`,
        done: () => state.revival.shopOpen[index] === true,
        ...doorPoint(data, index),
      })),
    ];
    for (const spot of spots) {
      if (spot.done()) continue;
      placeAt(state, spot.x, spot.z, 1);
      step(state, [], 0.1);
      for (let i = 0; i < 80 && !spot.done(); i++) step(state, [{ type: 'sellHold' }], 0.1);
      console.log(
        `  ${region} ${spot.name}: ${spot.done() ? 'saiu' : 'não saiu'} | perto: ${getNearbyInteraction(state)} | portão: ${nearbyPortal(state)} | segurando: ${state.revival.holdKind} ${state.revival.holdIndex} | em ${state.player.x.toFixed(1)},${state.player.z.toFixed(1)}`,
      );
    }
  }
}

const seeds = process.argv.filter((arg) => /^\d+$/.test(arg)).map(Number);
let bad = 0;
const clock = (seconds: number): string =>
  `${Math.floor(seconds / 3600)}h${String(Math.floor(seconds / 60) % 60).padStart(2, '0')}`;

for (const seed of seeds.length ? seeds : [1, 2, 3]) {
  const run = playCity(buyWell, seed, true);
  const { state } = run;
  const marks = run.marks.map((mark) => mark.replace(/ (\d+)$/, (_, s) => ` ${clock(Number(s))}`));
  console.log(`\nsemente ${seed}: ${marks.join(' | ')}`);
  console.log(
    `tempo ${clock(run.totalSeconds)} | dinheiro $${Math.round(state.money)} | Cidade 100%: ${state.cityPerfect}`,
  );
  for (const region of ['plaza', 'market', 'park'] as const) {
    enterRegion(state, region);
    if (state.region !== region) continue;
    const data = regionData(region);
    const missing = data.repairs.flatMap((rule, index) =>
      state.revival.repaired[index]
        ? []
        : [
            `${index} ${rule.slotId ?? ''} (${repairStage(state, index)}${canPay(state, index) ? '' : ', sem dinheiro ou adubo'}, adubo ${state.revival.compost ?? 0})`,
          ],
    );
    const shops = data.shops.flatMap((_, index) =>
      state.revival.shopOpen[index] ? [] : [`${index} (${shopStage(state, index)})`],
    );
    const done = state.areas.filter((area) => area.done).length;
    console.log(
      `${region}: áreas ${done}/${state.areas.length} | consertos ${data.repairs.length - missing.length}/${data.repairs.length} | lojas ${data.shops.length - shops.length}/${data.shops.length}`,
    );
    if (missing.length) console.log(`  falta consertar: ${missing.join('; ')}`);
    if (shops.length) console.log(`  falta reabrir: ${shops.join('; ')}`);
  }
  if (process.argv.includes('porque')) why(state);
  if (!state.cityPerfect) bad++;
}
process.exit(bad ? 1 : 0);
