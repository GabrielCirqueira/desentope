import { ptBR } from '#textos/pt-BR';

export type TextKey = keyof typeof ptBR;

/** Troca cada `{nome}` do texto pelo valor correspondente. */
export function t(key: TextKey, params: Record<string, string | number> = {}): string {
  return ptBR[key].replace(/\{(\w+)\}/g, (match, name: string) => String(params[name] ?? match));
}
