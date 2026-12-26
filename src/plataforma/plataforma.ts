/** O que toda plataforma oferece. Assíncrono mesmo no navegador, por causa do PC e do Android. */
export interface Platform {
  read(key: string): Promise<string | null>;
  write(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
  /** Avisa a loja (Steam); no navegador não há para quem avisar. */
  unlockAchievement(code: string): Promise<void>;
  /** Fecha o jogo; nulo onde não há o que fechar (no navegador). */
  quit: (() => void) | null;
}

const pending = (key: string) => `${key}.next`;

/** Grava numa segunda chave antes, para não perder tudo se o jogo fechar no meio. */
export async function writeSafely(platform: Platform, key: string, value: string): Promise<void> {
  await platform.write(pending(key), value);
  await platform.write(key, value);
  await platform.remove(pending(key));
}

export async function readSafely(platform: Platform, key: string): Promise<string | null> {
  return (await platform.read(key)) ?? platform.read(pending(key));
}

export async function removeSafely(platform: Platform, key: string): Promise<void> {
  await platform.remove(key);
  await platform.remove(pending(key));
}
