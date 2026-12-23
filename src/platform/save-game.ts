import type { Snapshot } from '../sim/snapshot';
import { type Platform, readSafely, removeSafely, writeSafely } from './platform';
import { parseSave, type SaveLimits, serializeSave } from './save-schema';

const SAVE_KEY = 'save';
const BROKEN_KEY = 'save.broken';

export type LoadedSave =
  { status: 'empty' } | { status: 'ok'; snapshot: Snapshot } | { status: 'broken' };

export async function loadGame(platform: Platform, limits: SaveLimits): Promise<LoadedSave> {
  const text = await readSafely(platform, SAVE_KEY);
  if (text === null) return { status: 'empty' };
  const snapshot = parseSave(text, limits);
  if (snapshot) return { status: 'ok', snapshot };
  // Arquivo quebrado nunca derruba o jogo: guarda uma cópia e começa novo.
  await platform.write(BROKEN_KEY, text);
  await removeSafely(platform, SAVE_KEY);
  return { status: 'broken' };
}

export function saveGame(platform: Platform, snapshot: Snapshot): Promise<void> {
  return writeSafely(platform, SAVE_KEY, serializeSave(snapshot));
}

export function deleteGame(platform: Platform): Promise<void> {
  return removeSafely(platform, SAVE_KEY);
}
