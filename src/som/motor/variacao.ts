/** Sorteia uma variação sem repetir a anterior. `roll` vai de 0 a 1. */
export function escolherVariacao(quantidade: number, ultimo: number, rolagem: number): number {
  if (quantidade <= 1) return 0;
  if (ultimo < 0) return Math.floor(rolagem * quantidade) % quantidade;
  const escolha = Math.floor(rolagem * (quantidade - 1)) % (quantidade - 1);
  return escolha >= ultimo ? escolha + 1 : escolha;
}
