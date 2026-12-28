// A máscara borrada: dela sai a altura da lama. A beirada fina tem 5 cm, menos que um quadrado da
// malha, e cada ponto caía de uma vez; borrada, o barranco cobre vários pontos e fica liso.
import {
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  ShaderMaterial,
  type Texture,
  type WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { BARRANCO } from '#configuracao/lodo/aparencia-da-lama';
import { LODO } from '#configuracao/lodo/lodo';
import type { MascaraDaLama } from '#desenho/lodo/mascara/mascara-da-lama';

const VERTICE =
  'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

const emUv = (metros: number): string => (metros / LODO.metros).toFixed(6);

/**
 * O ponto, oito em volta a meio caminho e oito na distância cheia. No azul vai outra conta, num
 * disco maior: quanto em volta é lama, para saber o tamanho do pedaço.
 */
const FRAGMENTO = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uFina;
void main() {
  vec4 soma = texture2D(uFina, vUv) * 2.;
  float disco = texture2D(uFina, vUv).r;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * .785398;
    vec2 d = vec2(cos(a), sin(a));
    soma += texture2D(uFina, vUv + d * ${emUv(BARRANCO.metros / 2)}) + texture2D(uFina, vUv + d * ${emUv(BARRANCO.metros)});
    disco += texture2D(uFina, vUv + d * ${emUv(BARRANCO.raioDoTamanhoEmMetros * 0.6)}).r;
    disco += texture2D(uFina, vUv + d * ${emUv(BARRANCO.raioDoTamanhoEmMetros)}).r;
  }
  gl_FragColor = vec4(soma.r / 18., soma.g / 18., disco / 17., soma.a / 18.);
}`;

export function criarBorrador(desenhista: WebGLRenderer, { lado, mexido }: MascaraDaLama) {
  const pontos = BARRANCO.ladoEmPontos;
  const alvo = new WebGLRenderTarget(pontos, pontos, {
    magFilter: LinearFilter,
    minFilter: LinearFilter,
    generateMipmaps: false,
    depthBuffer: false,
  });
  alvo.scissorTest = true;
  const fina: { value: Texture | null } = { value: null };
  const material = new ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    uniforms: { uFina: fina },
    depthTest: false,
    toneMapped: false,
  });
  const folha = new Mesh(new PlaneGeometry(2, 2), material);
  folha.frustumCulled = false;
  const camera = new OrthographicCamera();
  const folga = Math.ceil((BARRANCO.raioDoTamanhoEmMetros * pontos) / LODO.metros) + 1;
  let mudou = false;
  return {
    textura: alvo.texture,
    /** Antes do envio, que esvazia o retângulo: guarda o pedaço a refazer. */
    anotar(): void {
      const { x0, y0, x1, y1 } = mexido;
      mudou = x1 >= x0;
      if (!mudou) return;
      const vezes = pontos / lado;
      const deX = Math.max(0, Math.floor(x0 * vezes) - folga);
      const deY = Math.max(0, Math.floor(y0 * vezes) - folga);
      const ateX = Math.min(pontos, Math.ceil((x1 + 1) * vezes) + folga);
      const ateY = Math.min(pontos, Math.ceil((y1 + 1) * vezes) + folga);
      alvo.scissor.set(deX, deY, ateX - deX, ateY - deY);
    },
    /** Depois do envio: borra só o pedaço anotado. */
    refazer(textura: Texture): void {
      if (!mudou) return;
      mudou = false;
      fina.value = textura;
      const anterior = desenhista.getRenderTarget();
      desenhista.setRenderTarget(alvo);
      desenhista.render(folha, camera);
      desenhista.setRenderTarget(anterior);
    },
  };
}
