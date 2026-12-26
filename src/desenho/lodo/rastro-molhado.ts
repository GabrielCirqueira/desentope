// O chão recém-limpo: fica molhado e seca.
import { DataTexture, LinearFilter, RedFormat, UnsignedByteType } from 'three';
import { MOLHADO } from '#configuracao/lixo/sensacao-da-puxada';
import { LODO } from '#configuracao/lodo/lodo';

/** Uma imagem de um canal só, do tamanho que os dados tiverem. */
export function criarImagemDaGrade(): DataTexture {
  const textura = new DataTexture(new Uint8Array(1), 1, 1, RedFormat, UnsignedByteType);
  textura.magFilter = LinearFilter;
  textura.minFilter = LinearFilter;
  textura.unpackAlignment = 1;
  textura.needsUpdate = true;
  return textura;
}

function trocarDados(textura: DataTexture, dados: Uint8Array): void {
  textura.dispose();
  textura.image = { data: dados, width: LODO.tamanhoDaGrade, height: LODO.tamanhoDaGrade };
  textura.needsUpdate = true;
}

/** Quanto de brilho molhado resta em cada casa: acende onde o lodo saiu e apaga sozinho. */
export function criarUmidade(textura: DataTexture) {
  const casasDaGrade = LODO.tamanhoDaGrade * LODO.tamanhoDaGrade;
  const molhado = new Uint8Array(casasDaGrade);
  let secando = 0;
  let quadros = 0;
  let devido = 0;
  trocarDados(textura, molhado);
  return {
    zerar(): void {
      molhado.fill(0);
      secando = 0;
      textura.needsUpdate = true;
    },
    molhar(k: number): void {
      molhado[k] = 255;
      secando = MOLHADO.secoEmSegundos;
    },
    secar(dtEmSegundos: number): void {
      if (secando <= 0) return;
      devido += (255 * dtEmSegundos) / MOLHADO.secoEmSegundos;
      if (++quadros % MOLHADO.quadrosDoIntervalo !== 0) return;
      const passo = Math.floor(devido);
      devido -= passo;
      secando -= (passo / 255) * MOLHADO.secoEmSegundos;
      for (let k = 0; k < molhado.length; k++)
        if (molhado[k]) molhado[k] = Math.max(0, (molhado[k] ?? 0) - passo);
      textura.needsUpdate = true;
    },
  };
}
