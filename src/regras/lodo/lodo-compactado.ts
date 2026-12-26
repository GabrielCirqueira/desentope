// O lodo no arquivo: poucos níveis por casa, comprimidos por repetição.
import { LODO } from '#configuracao/lodo/lodo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { criarLodo } from '#regras/lodo/criar-lodo';
import { type Lodo, recontar } from '#regras/lodo/grade-do-lodo';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const RADIX = 36;
const paraNivel = (valor: number): number => Math.ceil((valor * LODO.niveisSalvos) / LODO.full);
/** Para baixo: arredondado para cima, o valor subiria um nível a cada vez que a partida é salva. */
const paraValor = (nivel: number): number => Math.floor((nivel * LODO.full) / LODO.niveisSalvos);

/** Trechos "nível + quantas casas" (em base 36), separados por ponto. */
export function codificarLodo(lodo: Lodo): string {
  const partes: string[] = [];
  let nivel = paraNivel(lodo.casas[0] ?? 0);
  let rodar = 0;
  for (const valor of lodo.casas) {
    const proximo = paraNivel(valor);
    if (proximo !== nivel) {
      partes.push(`${nivel}${rodar.toString(RADIX)}`);
      nivel = proximo;
      rodar = 0;
    }
    rodar += 1;
  }
  partes.push(`${nivel}${rodar.toString(RADIX)}`);
  return partes.join('.');
}

/** Um texto vazio ou que não fecha a grade deixa a praça toda suja. */
export function decodificarLodo(dados: DadosDaRegiao, texto: string, alvos: readonly Alvo[]): Lodo {
  const lodo = criarLodo(dados, alvos);
  const casas = new Uint8Array(lodo.casas.length);
  let lugar = 0;
  for (const parte of texto.split('.')) {
    const nivel = Number(parte[0]);
    const rodar = Number.parseInt(parte.slice(1), RADIX);
    if (!(nivel <= LODO.niveisSalvos) || !(rodar > 0) || lugar + rodar > casas.length) return lodo;
    casas.fill(paraValor(nivel), lugar, lugar + rodar);
    lugar += rodar;
  }
  if (lugar !== casas.length) return lodo;
  lodo.casas.set(casas);
  recontar(lodo);
  return lodo;
}
