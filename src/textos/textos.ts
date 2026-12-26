// Entrega os textos do jogo pela chave.
import { ptBR } from '#textos/pt-BR';

export type ChaveDoTexto = keyof typeof ptBR;

/** Troca cada `{nome}` do texto pelo valor correspondente. */
export function t(chave: ChaveDoTexto, parametros: Record<string, string | number> = {}): string {
  return ptBR[chave].replace(/\{(\w+)\}/g, (combinar, nome: string) =>
    String(parametros[nome] ?? combinar),
  );
}
