// O chão recém-limpo: fica molhado e seca. E o lodo que sai da tela aos poucos, sem salto.
import { DataTexture, LinearFilter, RedFormat, UnsignedByteType } from 'three';
import { MOLHADO } from '#configuracao/lixo/sensacao-da-puxada';
import { LODO } from '#configuracao/lodo/lodo';
import { CAMADAS_DO_LODO } from '#configuracao/lodo/sensacao-de-limpar';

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

/** O valor da casa na tela depois de um passo: só a descida é suave. */
const aproximar = (antes: number, alvo: number, passo: number): number =>
  antes > alvo ? Math.max(alvo, antes - passo) : alvo;

/**
 * A cópia da grade que a tela mostra. Ela corre atrás da grade das regras em 0,12 s, e avisa cada
 * casa que acabou de ficar limpa.
 */
export function criarGradeMostrada(textura: DataTexture, aoLimpar: (k: number) => void) {
  const casasDaGrade = LODO.tamanhoDaGrade * LODO.tamanhoDaGrade;
  const mostradas = new Uint8Array(casasDaGrade);
  /** As casas que ainda correm, sem repetir. */
  const correndo = new Int32Array(casasDaGrade);
  const naFila = new Uint8Array(casasDaGrade);
  let quantidade = 0;
  return {
    copiar(casas: Uint8Array): void {
      mostradas.set(casas);
      naFila.fill(0);
      quantidade = 0;
      trocarDados(textura, mostradas);
    },
    /** A grade das regras mudou: põe na fila o que está diferente. */
    comparar(casas: Uint8Array): void {
      for (let k = 0; k < casas.length; k++) {
        if (casas[k] === mostradas[k] || naFila[k]) continue;
        naFila[k] = 1;
        correndo[quantidade++] = k;
      }
    },
    correr(casas: Uint8Array, dtEmSegundos: number): void {
      if (quantidade === 0) return;
      const passo = Math.max(
        1,
        Math.round((LODO.full * dtEmSegundos) / CAMADAS_DO_LODO.trocaEmSegundos),
      );
      let ficam = 0;
      for (let n = 0; n < quantidade; n++) {
        const k = correndo[n] ?? 0;
        const alvo = casas[k] ?? 0;
        const antes = mostradas[k] ?? 0;
        const agora = aproximar(antes, alvo, passo);
        mostradas[k] = agora;
        if (agora < antes && agora < MOLHADO.limpoAbaixo) aoLimpar(k);
        if (agora === alvo) naFila[k] = 0;
        else correndo[ficam++] = k;
      }
      quantidade = ficam;
      textura.needsUpdate = true;
    },
  };
}
