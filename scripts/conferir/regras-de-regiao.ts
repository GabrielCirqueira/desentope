// Confere as regras de região sem abrir o jogo (tópico 184): ida e volta, salvamento, partida antiga e
// andar nas três regiões. Uso: npx vite-node scripts/conferir/regras-de-regiao.ts

import { LIMITS } from '#aplicacao/partida/armazenamento';
import { parseSave, serializeSave } from '#plataforma/partida-salva/conferir';
import { createInitialState, type GameState } from '#regras/partida/estado';
import { restoreState, takeSnapshot } from '#regras/partida/partida-salva';
import { step } from '#regras/partida/passo';
import { regionData } from '#regras/regioes/dados-da-regiao';
import { enterRegion } from '#regras/regioes/regioes';

const SEED = 1;
const WALK_STEPS = 6000;
const DT = 1 / 60;
const fail: string[] = [];
const check = (ok: boolean, text: string): void => {
  console.log(`${ok ? 'ok   ' : 'FALHA'} ${text}`);
  if (!ok) fail.push(text);
};
const key = (s: GameState): string =>
  JSON.stringify([s.areas, s.targets, [...s.sludge.left], s.revival]);
// O que o arquivo salvo guarda de verdade: o `done` das áreas é recalculado ao abrir.
const kept = (s: GameState): string =>
  JSON.stringify([
    s.targets.map((t) => [t.piecesLeft, t.damage]),
    [...s.sludge.left],
    s.revival.repaired,
    s.revival.shopOpen,
  ]);

const open = (state: GameState): void => {
  state.money = 1e6;
  state.regionsOpen = ['market', 'park'];
  for (const area of state.areas) area.done = true;
};

// 1. praça → feira → praça devolve tudo igual
const a = createInitialState(SEED);
// Um pouco de lixo já saiu, para a conferência não ser sobre um estado intocado.
for (const target of a.targets.slice(0, 5)) target.piecesLeft = Math.max(0, target.piecesLeft - 2);
open(a);
const before = key(a);
const savedKept = kept(a);
check(enterRegion(a, 'market'), 'entra na feira');
check(a.areas.length === 6, 'a feira nasce com as 6 áreas');
check(enterRegion(a, 'plaza'), 'volta para a praça');
check(key(a) === before, 'areas, targets, sludge e revival voltam idênticos');

// 2. salvar na feira e reabrir volta na feira
enterRegion(a, 'market');
const saved = parseSave(serializeSave(takeSnapshot(a)), LIMITS);
check(saved !== null, 'o arquivo salvo na feira passa na validação');
if (saved) {
  const b = restoreState(saved);
  check(b.region === 'market', 'reabrir volta na feira');
  check(
    Math.abs(b.player.x - a.player.x) < 0.01 && Math.abs(b.player.z - a.player.z) < 0.01,
    'a pessoa fica onde estava',
  );
  enterRegion(b, 'plaza');
  check(kept(b) === savedKept, 'a praça guardada no arquivo volta idêntica');
}

// 3. partida antiga (sem os campos novos) abre na praça
const old = JSON.parse(serializeSave(takeSnapshot(createInitialState(SEED)))) as Record<
  string,
  unknown
>;
old.region = undefined;
old.regionProgress = undefined;
old.regions = undefined;
const oldSave = parseSave(JSON.stringify({ ...old, version: 10 }), LIMITS);
check(oldSave !== null && restoreState(oldSave).region === 'plaza', 'partida antiga abre na praça');

// 4. andar em cada região sem atravessar parede nem cair
for (const id of ['plaza', 'market', 'park'] as const) {
  const s = createInitialState(SEED);
  open(s);
  if (id !== 'plaza') {
    s.regionProgress.market = 9;
    enterRegion(s, 'market');
    if (id === 'park') {
      s.areas = Array.from({ length: 3 }, () => ({ done: true }) as never);
      s.money = 1e6;
      check(enterRegion(s, 'park'), 'entra no parque');
    }
  }
  const data = regionData(id);
  let bad = 0;
  let travelled = 0;
  for (let i = 0; i < WALK_STEPS; i++) {
    const from = { x: s.player.x, z: s.player.z };
    const yaw = Math.sin(i / 90) * 3 + (i % 400 < 200 ? 0 : Math.PI);
    s.player.yaw = yaw;
    step(s, [{ type: 'move', x: 0, y: 1, run: true }], DT);
    if (
      !data.ground.heightAt(s.player.x, s.player.z) &&
      data.ground.heightAt(s.player.x, s.player.z) !== 0
    )
      bad++;
    travelled += Math.hypot(s.player.x - from.x, s.player.z - from.z);
  }
  check(bad === 0, `${id}: ${WALK_STEPS} passos sem cair (andou ${travelled.toFixed(0)} m)`);
}
console.log(fail.length === 0 ? 'TUDO OK' : `FALHAS: ${fail.length}`);
process.exit(fail.length === 0 ? 0 : 1);
