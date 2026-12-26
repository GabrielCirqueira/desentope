// Duas cópias do projeto na mesma máquina não podem dividir porta: uma fotografaria o jogo da outra.
// O arquivo `.local/porta` (fora do git) tem um número que desloca as portas; sem ele, nada muda.
import { existsSync, readFileSync } from 'node:fs';

const ARQUIVO = '.local/porta';
const local = existsSync(ARQUIVO) ? Number(readFileSync(ARQUIVO, 'utf8').trim()) : 0;
/** `DESLOCAR_PORTAS=300`: um roteiro que quer o jogo só para ele, com outro já aberto. */
const desvio = local + Number(process.env.DESLOCAR_PORTAS ?? 0);
if (!Number.isInteger(desvio)) throw new Error('.local/porta deve ter só um número inteiro');

export const PORTA_DO_JOGO = 5280 + desvio;
export const PORTA_DA_PREVIA = 5281 + desvio;
export const PORTA_DO_CHROME = 9334 + desvio;
