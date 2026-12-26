// Dispara cada acontecimento dos lotes 9 e 10 e confere qual som tocou (lote 10, tópico 198).

import { execFileSync } from 'node:child_process';
import { STALL_BUILD } from '#configuracao/feira/montagem-da-barraca';
import { FINALE, FINALE_VIEW } from '#configuracao/final/cena-final';
import { TOY_MOTION } from '#configuracao/parque/movimento-dos-brinquedos';
import { REPAIR } from '#configuracao/reabertura/consertos';
import { REOPENING_VIEW } from '#configuracao/regioes/portoes-na-tela';
import { SOUNDS, type SoundName } from '#configuracao/som/sons';
import type { GameEvent } from '#regras/partida/eventos';
import type { AudioEngine } from '../src/audio/audio-engine.ts';
import { EVENT_SOUNDS } from '../src/audio/reaction-map.ts';
import { createSoundReactions } from '../src/audio/sound-reactions.ts';

const heard: string[] = [];
const audio = {
  play: (name: string) => heard.push(name),
  music: { duck: () => undefined },
} as unknown as AudioEngine;
const react = createSoundReactions(audio, () => ({
  damage: 0,
  tool: 'hand',
  // Alvo 0 é solto, 1 o piano, 2 um ralo.
  describe: (target) =>
    target === 1
      ? { kind: 'big', model: 'piano' }
      : { kind: target === 2 ? 'drain' : 'loose', model: null },
}));

type Sample = [GameEvent, readonly string[]];
const at = { x: 0, z: 0 };
/** Um exemplo de cada acontecimento e o que precisa tocar; lista vazia: não toca nada próprio. */
const CASES: readonly Sample[] = [
  [{ type: 'pieceRemoved', layerIndex: 0, count: 1 }, ['pullLeaves', 'hand']],
  [{ type: 'pieceHit', layerIndex: 0 }, []],
  [{ type: 'targetHit', target: 1 }, []],
  [{ type: 'pieceTaken', target: 0, area: 0, count: 1 }, ['pick', 'backpackIn']],
  [{ type: 'targetCleared', target: 2 }, ['drainOpen', 'drainWhirl']],
  [{ type: 'bigReleased', target: 1 }, ['bigRelease', 'truck', 'piano']],
  [{ type: 'areaCleared', area: 0 }, []],
  [{ type: 'pileFell', target: 0, collapsed: true }, ['bigRelease']],
  [{ type: 'layerCleared', layerIndex: 0 }, ['areaClean']],
  [{ type: 'backpackFull' }, ['backpackFull']],
  [{ type: 'plugPulled' }, ['bigRelease']],
  [{ type: 'finaleEnded' }, ['prizeCount']],
  [{ type: 'stallRent', money: 5 }, ['rent']],
  [{ type: 'regionCleaned', region: 'market' }, ['regionClean']],
  [{ type: 'plantStrike' }, ['spade']],
  [{ type: 'plantWatered', index: 0, money: 5 }, ['water']],
  [{ type: 'bigBonus', money: 5, ...at }, ['coinsBounce']],
  [{ type: 'toyUsed', id: 'swing-1' }, ['swing', 'kidLaugh']],
  [{ type: 'toyUsed', id: 'seesaw-1' }, ['seesaw', 'kidLaugh']],
  [{ type: 'toyUsed', id: 'slide-1' }, ['slide', 'kidLaugh']],
  [{ type: 'toyUsed', id: 'gazebo' }, ['gazebo']],
  [{ type: 'cityCleaned', perfect: true }, ['cityClean']],
  [{ type: 'cityParty', perfect: true }, ['fireworks']],
  [{ type: 'rareRevealed', id: 'watch' }, ['prizeRare']],
  [{ type: 'rareCollected', id: 'watch', money: 5 }, ['coin']],
  [{ type: 'sold', money: 5, pieces: 5, bonus: 0, load: 'part' }, ['sell', 'truck']],
  [{ type: 'saleLanded', pieces: 1, share: 0.5 }, ['coin']],
  [{ type: 'upgradeBought', upgrade: 'strength', level: 1 }, ['buy']],
  [{ type: 'toolChanged', tool: 'shovel' }, ['prizeTool']],
  [{ type: 'regionEntered', region: 'market' }, ['curtainUp']],
  [{ type: 'toolBought', tool: 'rake', level: 1 }, ['buy']],
  [{ type: 'wrongTool', need: 'rake' }, ['backpackFull']],
  [{ type: 'targetLocked', target: 0 }, ['backpackFull']],
  [{ type: 'hookThrown', target: 0 }, ['hook']],
  [{ type: 'hookStuck', target: 0 }, ['hook']],
  [
    { type: 'shovelThrown', quality: 'good', charge: 1, pieces: 1, dumpster: null },
    ['shovel', 'cleanStep'],
  ],
  [{ type: 'swingStruck', tool: 'axe', target: 0, pieces: 1 }, ['pullWood']],
  [{ type: 'crackRan', x: 0, y: 0, z: 0, yaw: 0 }, ['bigRelease']],
  [{ type: 'pileWashed', target: 0 }, ['cleanStep']],
  [{ type: 'rakeReleased', stored: 1, spilled: 0, money: 1 }, ['pullLeaves', 'backpackIn', 'coin']],
  [{ type: 'combo', step: 1 }, ['pick']],
  [{ type: 'repairDone', index: 0, tip: 0, kind: 'repair' }, ['hammer']],
  [{ type: 'repairDone', index: 0, tip: 0, kind: 'stall' }, ['stallBuild', 'hammer']],
  [{ type: 'repairDone', index: 0, tip: 0, kind: 'plant' }, ['plant']],
  [{ type: 'repairDone', index: 0, tip: 0, kind: 'toy' }, ['hammer', 'kidLaugh']],
  [{ type: 'shopStrain', index: 0 }, ['pry']],
  [{ type: 'shopPlank', index: 0, plank: 1 }, ['plank']],
  [{ type: 'shopOpened', index: 0 }, ['steelDoor']],
  [{ type: 'regionOpened', region: 'market' }, ['steelDoor']],
  [{ type: 'regionEnter', region: 'market' }, ['curtainDown']],
  [{ type: 'rentPaid', index: 0, money: 5 }, ['rent']],
  [{ type: 'requestOffered', rule: 0 }, ['requestOffer']],
  [{ type: 'requestAccepted', rule: 0 }, ['requestAccept']],
  [{ type: 'tomatoPicked' }, ['coin']],
  [{ type: 'requestDone', rule: 0, money: 5 }, ['requestDone']],
  [{ type: 'dogFound' }, ['dog']],
  [{ type: 'dogBarked' }, ['dog']],
  [{ type: 'petted', pet: 'dog' }, []],
];

let bad = 0;
for (const [event, expected] of CASES) {
  heard.length = 0;
  react(event);
  const ok = expected.every((name) => heard.includes(name));
  if (!ok) bad++;
  console.log(
    `${ok ? 'ok ' : 'ERRO'} ${event.type}${'id' in event ? ` ${event.id}` : ''}: ${heard.join(', ')}`,
  );
}
const missing = Object.keys(EVENT_SOUNDS).filter(
  (type) => !CASES.some(([event]) => event.type === type),
);
console.log(`Acontecimentos sem exemplo: ${missing.join(', ') || 'nenhum'}`);

const seconds = (name: SoundName): number =>
  Math.max(
    ...SOUNDS[name].files.map((file) =>
      Number(
        execFileSync('ffprobe', [
          '-v',
          'error',
          '-show_entries',
          'format=duration',
          '-of',
          'csv=p=0',
          `public/${file}`,
        ]),
      ),
    ),
  );

/** O tempo de cada som contra o da animação que ele acompanha. */
const TIMING: readonly [SoundName, string, number][] = [
  ['steelDoor', 'a porta de aço enrolando', REOPENING_VIEW.shutterOpenSeconds],
  ['stallBuild', 'a barraca montando', STALL_BUILD.seconds],
  ['plank', 'a tábua caindo', REOPENING_VIEW.plankFallSeconds],
  ['hammer', 'a troca do conserto', REPAIR.swapSeconds],
  ['fireworks', 'os fogos no céu', FINALE_VIEW.fireworksSeconds],
  ['slide', 'subir e escorregar', TOY_MOTION.slide.climbSeconds + TOY_MOTION.slide.downSeconds],
  ['swing', 'uma ida e volta do balanço', TOY_MOTION.swing.periodSeconds],
  ['seesaw', 'um sobe e desce', TOY_MOTION.seesaw.periodSeconds],
  ['regionClean', 'a foto da região', FINALE.photoSeconds],
  ['cityClean', 'a festa na fonte', FINALE.celebrateSeconds],
];
console.log('\nsom | toca | animação | dura');
for (const [name, what, animation] of TIMING) {
  console.log(`${name} | ${seconds(name).toFixed(2)} s | ${what} | ${animation.toFixed(2)} s`);
}
console.log(
  `marteladas da barraca em ${STALL_BUILD.hammerSeconds.join(', ')} s; etapas em ${STALL_BUILD.steps.map((step) => step.untilSeconds).join(', ')} s`,
);
process.exit(bad || missing.length ? 1 : 0);
