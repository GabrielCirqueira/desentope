// Leva a máscara para a placa de vídeo: a imagem inteira uma vez, e depois só o pedaço mexido.
import {
  Box2,
  DataTexture,
  LinearFilter,
  RGBAFormat,
  UnsignedByteType,
  Vector2,
  type WebGLRenderer,
} from 'three';
import type { MascaraDaLama } from '#desenho/lodo/mascara/mascara-da-lama';

function criarImagem(dados: Uint8Array<ArrayBuffer>, lado: number): DataTexture {
  const textura = new DataTexture(dados, lado, lado, RGBAFormat, UnsignedByteType);
  textura.magFilter = LinearFilter;
  textura.minFilter = LinearFilter;
  return textura;
}

/** Antes de haver partida a praça aparece limpa: uma imagem de um ponto, zerada. */
export function criarMascaraLimpa(): DataTexture {
  const textura = criarImagem(new Uint8Array(4), 1);
  textura.needsUpdate = true;
  return textura;
}

export function criarEnvio(desenhista: WebGLRenderer, mascara: MascaraDaLama) {
  const textura = criarImagem(mascara.dados, mascara.lado);
  // A mesma memória, num objeto que nunca vai para a placa: só dele o Three.js lê um pedaço.
  const fonte = criarImagem(mascara.dados, mascara.lado);
  const pedaco = new Box2();
  const canto = new Vector2();
  let primeira = true;
  return {
    textura,
    enviar(): void {
      const { x0, y0, x1, y1 } = mascara.mexido;
      if (x1 < x0) return;
      const inteira = x1 - x0 + 1 === mascara.lado && y1 - y0 + 1 === mascara.lado;
      if (primeira || inteira) textura.needsUpdate = true;
      else {
        pedaco.min.set(x0, y0);
        pedaco.max.set(x1 + 1, y1 + 1);
        desenhista.copyTextureToTexture(fonte, textura, pedaco, canto.set(x0, y0));
      }
      primeira = false;
      mascara.enviado();
    },
  };
}
