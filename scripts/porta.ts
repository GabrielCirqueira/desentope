// Duas cópias do projeto na mesma máquina não podem dividir porta: uma fotografaria o jogo da outra.
// O arquivo `porta.local` (fora do git) tem um número que desloca as portas; sem ele, nada muda.
import { existsSync, readFileSync } from 'node:fs';

const shift = existsSync('porta.local') ? Number(readFileSync('porta.local', 'utf8').trim()) : 0;
if (!Number.isInteger(shift)) throw new Error('porta.local deve ter só um número inteiro');

export const GAME_PORT = 5280 + shift;
export const PREVIEW_PORT = 5281 + shift;
export const BROWSER_PORT = 9334 + shift;
