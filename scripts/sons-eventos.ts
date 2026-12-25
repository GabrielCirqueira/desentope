// Dispara cada acontecimento dos lotes 9 e 10 e confere qual som tocou (lote 10, tópico 198).

import type { AudioEngine } from '../src/audio/audio-engine.ts';
import { createSoundReactions } from '../src/audio/sound-reactions.ts';
import type { GameEvent } from '../src/sim/events.ts';

const heard: string[] = [];
const audio = {
  play: (name: string) => heard.push(name),
  music: { duck: () => undefined },
} as unknown as AudioEngine;
const react = createSoundReactions(audio, () => ({
  damage: 0,
  tool: 'hand',
  describe: () => null,
}));

const CASES: readonly [GameEvent, readonly string[]][] = [
  [{ type: 'regionEnter', region: 'market' }, ['curtainDown']],
  [{ type: 'regionEntered', region: 'market' }, ['curtainUp']],
  [{ type: 'regionCleaned', region: 'market' }, ['regionClean']],
  [{ type: 'cityCleaned', perfect: false }, ['cityClean']],
  [{ type: 'cityCleaned', perfect: true }, ['cityClean', 'fireworks']],
  [{ type: 'repairDone', index: 0, tip: 0, kind: 'repair' }, ['hammer']],
  [{ type: 'repairDone', index: 0, tip: 0, kind: 'stall' }, ['stallBuild']],
  [{ type: 'repairDone', index: 0, tip: 0, kind: 'plant' }, ['plant']],
  [{ type: 'repairDone', index: 0, tip: 0, kind: 'toy' }, ['hammer', 'kidLaugh']],
  [{ type: 'shopPlank', index: 0, plank: 1 }, ['plank']],
  [{ type: 'shopOpened', index: 0 }, ['steelDoor']],
  [{ type: 'regionOpened', region: 'market' }, ['steelDoor']],
  [{ type: 'bigBonus', money: 5, x: 0, z: 0 }, ['coinsBounce']],
  [{ type: 'stallRent', money: 5 }, ['rent']],
  [{ type: 'rentPaid', index: 0, money: 5 }, ['rent']],
  [{ type: 'plantWatered', index: 0, money: 5 }, ['water']],
  [{ type: 'toyUsed', id: 'swing-1' }, ['swing', 'kidLaugh']],
  [{ type: 'toyUsed', id: 'seesaw-1' }, ['seesaw', 'kidLaugh']],
  [{ type: 'toyUsed', id: 'slide-1' }, ['slide', 'kidLaugh']],
  [{ type: 'toyUsed', id: 'gazebo' }, ['gazebo']],
  [{ type: 'requestOffered', rule: 0 }, ['requestOffer']],
  [{ type: 'requestAccepted', rule: 0 }, ['requestAccept']],
  [{ type: 'requestDone', rule: 0, money: 5 }, ['requestDone']],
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
process.exit(bad ? 1 : 0);
