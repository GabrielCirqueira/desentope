import { parseSave, type SaveLimits, serializeSave } from '#plataforma/partida-salva/conferir';
import { OLDEST_CONVERTIBLE, SAVE_VERSION } from '#plataforma/partida-salva/conversoes';
import { type Platform, readSafely, removeSafely, writeSafely } from '#plataforma/plataforma';
import type { Snapshot } from '#regras/partida/partida-salva';

const SAVE_KEY = 'save';
const BROKEN_KEY = 'save.broken';

export type LoadedSave =
  | { status: 'empty' }
  /** `changed`: veio de uma versão anterior e foi convertida agora. */
  | { status: 'ok'; snapshot: Snapshot; changed: boolean }
  | { status: 'broken' }
  /** Partida de uma versão anterior: não tem equivalente; a cópia fica guardada. */
  | { status: 'old' };

/** O número de versão do arquivo, se der para ler; senão null. */
function readVersion(text: string): number | null {
  try {
    const raw: unknown = JSON.parse(text);
    const version =
      typeof raw === 'object' && raw !== null ? (raw as { version?: unknown }).version : null;
    return typeof version === 'number' && Number.isInteger(version) ? version : null;
  } catch {
    return null;
  }
}

export async function loadGame(platform: Platform, limits: SaveLimits): Promise<LoadedSave> {
  const text = await readSafely(platform, SAVE_KEY);
  if (text === null) return { status: 'empty' };
  const snapshot = parseSave(text, limits);
  const version = readVersion(text);
  if (snapshot) {
    const changed = version !== null && version < SAVE_VERSION;
    // Grava já na versão nova: o aviso de "mudou" aparece uma vez só.
    if (changed) await writeSafely(platform, SAVE_KEY, serializeSave(snapshot));
    return { status: 'ok', snapshot, changed };
  }
  if (version !== null && version < OLDEST_CONVERTIBLE) {
    // Guarda a cópia com o número da versão, para ninguém perder o que jogou.
    await platform.write(`${BROKEN_KEY}.v${version}`, text);
    await removeSafely(platform, SAVE_KEY);
    return { status: 'old' };
  }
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
