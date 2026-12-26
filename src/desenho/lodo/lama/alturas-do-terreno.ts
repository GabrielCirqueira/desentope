// A altura do chão de cada casa numa imagem, para a malha da lama acompanhar degraus e rampas.
import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RedFormat } from 'three';
import { LODO } from '#configuracao/lodo/lodo';
import type { Terreno } from '#regras/jogador/chao';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';

/** Onde não se pisa: bem abaixo de tudo, para a malha sumir ali. */
const SEM_CHAO = -9;

export function criarAlturasDoTerreno() {
  const lado = LODO.tamanhoDaGrade;
  const dados = new Uint16Array(lado * lado);
  const textura = new DataTexture(dados, lado, lado, RedFormat, HalfFloatType);
  textura.magFilter = LinearFilter;
  textura.minFilter = LinearFilter;
  let mostrado: Terreno | null = null;
  return {
    textura,
    mostrar(terreno: Terreno): void {
      if (terreno === mostrado) return;
      mostrado = terreno;
      for (let j = 0; j < lado; j++)
        for (let i = 0; i < lado; i++)
          dados[j * lado + i] = DataUtils.toHalfFloat(
            terreno.alturaEm(xDaCelula(i), zDaCelula(j)) ?? SEM_CHAO,
          );
      textura.needsUpdate = true;
    },
  };
}
