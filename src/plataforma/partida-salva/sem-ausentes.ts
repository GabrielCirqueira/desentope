// Partida antiga não tem os campos que nasceram depois. Ausente tem de continuar ausente: um campo
// presente e vazio apagaria o valor padrão do jogo ao abrir.

/** Pede todos os campos do tipo, para a tradução não esquecer nenhum, e tira os que não vieram. */
export function semAusentes<T extends object>(campos: { [K in keyof T]-?: T[K] | undefined }): T {
  const saida: Partial<T> = {};
  for (const campo of Object.keys(campos) as (keyof T)[]) {
    const valor = campos[campo];
    if (valor !== undefined) saida[campo] = valor;
  }
  return saida as T;
}
