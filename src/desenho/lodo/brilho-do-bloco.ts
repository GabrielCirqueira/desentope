// O brilho que corre pelo piso quando um bloco de 1 m termina.
import {
  AdditiveBlending,
  Color,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  PlaneGeometry,
  type Scene,
  ShaderMaterial,
} from 'three';
import { BLOCO_LIMPO } from '#configuracao/lodo/sensacao-de-limpar';
import { pegarBrilho } from '#desenho/qualidade/reduzir-brilhos';
import { CELULA_EM_METROS } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const { brilho: BRILHO } = BLOCO_LIMPO;
const matriz = new Matrix4();

const VERTICE = `
attribute float inicio;
uniform float uTempo;
varying vec2 vUv;
varying float vParte;
void main() {
  vUv = uv;
  vParte = (uTempo - inicio) / ${BRILHO.segundos.toFixed(2)};
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
}`;

/** Uma faixa clara atravessa o bloco na diagonal, e a borda dele acende e apaga junto. */
const FRAGMENTO = `
uniform vec3 uCor;
uniform float uForca;
varying vec2 vUv;
varying float vParte;
void main() {
  if (vParte < 0. || vParte > 1.) discard;
  float faixa = 1. - smoothstep(0., .32, abs((vUv.x + vUv.y) * .5 - mix(-.2, 1.2, vParte)));
  vec2 b = min(vUv, 1. - vUv);
  float borda = 1. - smoothstep(0., .07, min(b.x, b.y));
  gl_FragColor = vec4(uCor, (faixa + borda * .5 * (1. - vParte)) * uForca);
}`;

export function criarBrilhoDoBloco(cena: Scene) {
  const lado = BLOCO_LIMPO.casasPorLado * CELULA_EM_METROS;
  const geometria = new PlaneGeometry(lado, lado).rotateX(-Math.PI / 2);
  const inicio = new InstancedBufferAttribute(new Float32Array(BRILHO.reserva).fill(-9), 1);
  geometria.setAttribute('inicio', inicio);
  const uniformes = {
    uTempo: { value: 0 },
    uCor: { value: new Color(BRILHO.cor) },
    uForca: { value: 0 },
  };
  const material = new ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    uniforms: uniformes,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const malha = new InstancedMesh(geometria, material, BRILHO.reserva);
  malha.frustumCulled = false;
  malha.visible = false;
  cena.add(malha);
  let proximo = 0;
  let resta = 0;
  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type !== 'blocoLimpo') return;
      const cabeca = estado.ferramentaDoChao;
      const chao = dadosDe(estado).terreno.alturaEm(evento.x, evento.z) ?? cabeca.y;
      // Alagado, o brilho corre por cima da água, como a cabeça.
      const altura = Math.abs(cabeca.y - chao) < 1 ? Math.max(chao, cabeca.y) : chao;
      const indice = proximo++ % BRILHO.reserva;
      malha.setMatrixAt(
        indice,
        matriz.makeTranslation(evento.x, altura + BRILHO.elevacaoEmMetros, evento.z),
      );
      malha.instanceMatrix.needsUpdate = true;
      inicio.setX(indice, uniformes.uTempo.value);
      inicio.needsUpdate = true;
      resta = BRILHO.segundos;
    },
    atualizar(dtEmSegundos: number): void {
      uniformes.uTempo.value += dtEmSegundos;
      uniformes.uForca.value = BRILHO.forca * pegarBrilho(cena);
      malha.visible = resta > 0;
      resta -= dtEmSegundos;
    },
  };
}
