// A faixa de luz que corre pelo piso quando um bloco de 1 m termina, e pela área inteira no fim dela.
import {
  AddEquation,
  Color,
  CustomBlending,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  OneFactor,
  OneMinusDstColorFactor,
  PlaneGeometry,
  type Scene,
  ShaderMaterial,
} from 'three';
import { LODO } from '#configuracao/lodo/lodo';
import { BLOCO_LIMPO } from '#configuracao/lodo/sensacao-de-limpar';
import { pegarBrilho } from '#desenho/qualidade/reduzir-brilhos';
import { CELULA_EM_METROS, xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const { brilho: BRILHO, area: AREA, casasPorLado: CASAS } = BLOCO_LIMPO;
const matriz = new Matrix4();
/** A faixa entra e sai do bloco com esta folga, em parte dele. */
const FOLGA = 0.2;

const VERTICE = `
attribute vec2 inicio;
uniform float uTempo;
varying vec2 vUv;
varying float vParte;
void main() {
  vUv = uv;
  vParte = (uTempo - inicio.x) / inicio.y;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
}`;

const FRAGMENTO = `
uniform vec3 uCor;
uniform float uForca, uBeira;
varying vec2 vUv;
varying float vParte;
void main() {
  if (vParte < 0. || vParte > 1.) discard;
  float longe = (vUv.x + 1. - vUv.y) * .5 - mix(${-FOLGA}, ${1 + FOLGA}, vParte);
  float faixa = 1. - smoothstep(${BRILHO.meio}, ${BRILHO.meio + BRILHO.borda}, abs(longe));
  float rastro = step(longe, 0.) * smoothstep(${-BRILHO.rastro.largura}, 0., longe) * ${BRILHO.rastro.forca};
  vec2 beira = min(vUv, 1. - vUv);
  float dentro = uBeira > 0. ? smoothstep(0., uBeira, min(beira.x, beira.y)) : 1.;
  gl_FragColor = vec4(uCor * (max(faixa, rastro) * dentro * uForca), 1.);
}`;

/** Uma reserva de blocos com a faixa, cada um com a hora de começar. `beiraEmMetros` zero emenda
 * um bloco no outro. */
function criarFaixas(cena: Scene, reserva: number, beiraEmMetros: number) {
  const lado = CASAS * CELULA_EM_METROS;
  const geometria = new PlaneGeometry(lado, lado).rotateX(-Math.PI / 2);
  const inicio = new InstancedBufferAttribute(new Float32Array(reserva * 2).fill(-99), 2);
  geometria.setAttribute('inicio', inicio);
  const uniformes = {
    uTempo: { value: 0 },
    uCor: { value: new Color(BRILHO.cor) },
    uForca: { value: 0 },
    uBeira: { value: beiraEmMetros / lado },
  };
  const material = new ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    uniforms: uniformes,
    transparent: true,
    depthWrite: false,
    // Soma cada vez menos em piso claro: a textura continua por baixo e nada fica branco puro.
    blending: CustomBlending,
    blendEquation: AddEquation,
    blendSrc: OneMinusDstColorFactor,
    blendDst: OneFactor,
  });
  const malha = new InstancedMesh(geometria, material, reserva);
  malha.frustumCulled = false;
  malha.visible = false;
  // Depois da água: a faixa corre por cima dela.
  malha.renderOrder = 3;
  cena.add(malha);
  let proximo = 0;
  let fim = 0;
  return {
    /** Ainda cabe mais um aceso? A reserva gira: o próximo é sempre o mais antigo. */
    temVaga(): boolean {
      const indice = proximo % reserva;
      return inicio.getX(indice) + inicio.getY(indice) <= uniformes.uTempo.value;
    },
    acender(x: number, altura: number, z: number, espera: number, segundos: number): void {
      const indice = proximo++ % reserva;
      malha.setMatrixAt(indice, matriz.makeTranslation(x, altura + BRILHO.elevacaoEmMetros, z));
      malha.instanceMatrix.needsUpdate = true;
      const comeco = uniformes.uTempo.value + espera;
      inicio.setXY(indice, comeco, segundos);
      inicio.needsUpdate = true;
      fim = Math.max(fim, comeco + segundos);
    },
    atualizar(dtEmSegundos: number): void {
      uniformes.uTempo.value += dtEmSegundos;
      uniformes.uForca.value = BRILHO.forca * pegarBrilho(cena);
      malha.visible = uniformes.uTempo.value < fim;
    },
  };
}

/** O chão ali ou, alagado, a água por cima dele, em que a cabeça anda. */
function alturaDoBrilho(estado: EstadoDoJogo, x: number, z: number): number {
  const cabeca = estado.ferramentaDoChao;
  const chao = dadosDe(estado).terreno.alturaEm(x, z) ?? cabeca.y;
  return Math.abs(cabeca.y - chao) < 1 ? Math.max(chao, cabeca.y) : chao;
}

export function criarBrilhoDoBloco(cena: Scene) {
  const blocos = criarFaixas(cena, BRILHO.reserva, BRILHO.beiraDoBlocoEmMetros);
  const daArea = criarFaixas(cena, AREA.reserva, 0);

  /** Cada bloco da área começa quando a faixa do vizinho chega nele: parece uma faixa só. */
  const percorrerArea = (estado: EstadoDoJogo, area: number): void => {
    const { zonas } = estado.lodo;
    const lado = LODO.tamanhoDaGrade;
    const meio = CASAS / 2;
    const achados: [number, number][] = [];
    for (let j = meio; j < lado; j += CASAS)
      for (let i = meio; i < lado; i += CASAS)
        if (zonas[j * lado + i] === area && achados.length < AREA.reserva)
          achados.push([xDaCelula(i) - CELULA_EM_METROS / 2, zDaCelula(j) - CELULA_EM_METROS / 2]);
    let perto = Number.POSITIVE_INFINITY;
    for (const [x, z] of achados) perto = Math.min(perto, x + z);
    const segundos = AREA.segundosPorBloco * (1 + 2 * FOLGA);
    for (const [x, z] of achados) {
      const espera = ((x + z - perto) / (CASAS * CELULA_EM_METROS) / 2) * AREA.segundosPorBloco;
      daArea.acender(x, alturaDoBrilho(estado, x, z), z, espera, segundos);
    }
  };

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type === 'areaLimpa') percorrerArea(estado, evento.area);
      if (evento.type !== 'blocoLimpo' || !blocos.temVaga()) return;
      const altura = alturaDoBrilho(estado, evento.x, evento.z);
      blocos.acender(evento.x, altura, evento.z, 0, BRILHO.segundos);
    },
    atualizar(dtEmSegundos: number): void {
      blocos.atualizar(dtEmSegundos);
      daArea.atualizar(dtEmSegundos);
    },
  };
}
