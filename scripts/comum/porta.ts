// Duas cópias do projeto na mesma máquina não podem dividir porta: uma fotografaria o jogo da outra.
// O arquivo `.local/porta` (fora do git) tem um número que desloca as portas; sem ele, nada muda.
import { existsSync, readFileSync } from 'node:fs';

const ARQUIVO = '.local/porta';
const local = existsSync(ARQUIVO) ? Number(readFileSync(ARQUIVO, 'utf8').trim()) : 0;
/** `DESLOCAR_PORTAS=300`: um roteiro que quer o jogo só para ele, com outro já aberto. */
const shift = local + Number(process.env.DESLOCAR_PORTAS ?? 0);
if (!Number.isInteger(shift)) throw new Error('.local/porta deve ter só um número inteiro');

export const GAME_PORT = 5280 + shift;
export const PREVIEW_PORT = 5281 + shift;
export const BROWSER_PORT = 9334 + shift;
