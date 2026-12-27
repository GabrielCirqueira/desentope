// Fora da praça, a lama acaba na calçada: na rua, onde ninguém pisa, o piso aparece limpo.
import { LODO } from '#configuracao/lodo/lodo';
import { CANAIS } from '#configuracao/lodo/mascara-da-lama';
import type { MascaraDaLama } from '#desenho/lodo/mascara/mascara-da-lama';
import type { Terreno } from '#regras/jogador/chao';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';

const CASAS = LODO.tamanhoDaGrade;

export function criarLamaDaRua({ dados, lado }: MascaraDaLama) {
  const vezes = lado / CASAS;
  /** Por casa da grade: 255 onde a lama não aparece. */
  const semLama = new Uint8Array(CASAS * CASAS);
  const ler = (x: number, y: number): number =>
    semLama[Math.floor(y / vezes) * CASAS + Math.floor(x / vezes)] ?? 0;
  return {
    ler,
    /** Escreve a rua na máscara. Sem `terreno`, a lama fica em toda parte. */
    marcar(terreno: Terreno | null): void {
      for (let j = 0; j < CASAS; j++)
        for (let i = 0; i < CASAS; i++)
          semLama[j * CASAS + i] =
            terreno && terreno.alturaEm(xDaCelula(i), zDaCelula(j)) === null ? 255 : 0;
      for (let y = 0; y < lado; y++)
        for (let x = 0; x < lado; x++) dados[(y * lado + x) * CANAIS + 3] = ler(x, y);
    },
  };
}
