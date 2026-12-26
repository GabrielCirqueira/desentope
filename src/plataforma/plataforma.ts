/** O que toda plataforma oferece. Assíncrono mesmo no navegador, por causa do PC e do Android. */
export interface Plataforma {
  ler(chave: string): Promise<string | null>;
  escrever(chave: string, valor: string): Promise<void>;
  tirar(chave: string): Promise<void>;
  /** Avisa a loja (Steam); no navegador não há para quem avisar. */
  liberarConquista(codigo: string): Promise<void>;
  /** Fecha o jogo; nulo onde não há o que fechar (no navegador). */
  sair: (() => void) | null;
}

const pendente = (chave: string) => `${chave}.next`;

/** Grava numa segunda chave antes, para não perder tudo se o jogo fechar no meio. */
export async function escreverComSeguranca(
  plataforma: Plataforma,
  chave: string,
  valor: string,
): Promise<void> {
  await plataforma.escrever(pendente(chave), valor);
  await plataforma.escrever(chave, valor);
  await plataforma.tirar(pendente(chave));
}

export async function lerComSeguranca(
  plataforma: Plataforma,
  chave: string,
): Promise<string | null> {
  return (await plataforma.ler(chave)) ?? plataforma.ler(pendente(chave));
}

export async function tirarComSeguranca(plataforma: Plataforma, chave: string): Promise<void> {
  await plataforma.tirar(chave);
  await plataforma.tirar(pendente(chave));
}
