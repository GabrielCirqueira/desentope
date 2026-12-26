// O raro que aparece no chão, girando e brilhando.
import {
  AdditiveBlending,
  Box3,
  Color,
  Group,
  Mesh,
  type PerspectiveCamera,
  PlaneGeometry,
  type Scene,
  ShaderMaterial,
  Vector3,
} from 'three';
import { DESENHO_DO_RARO, DICA_DO_RARO, type IdDoRaro } from '#configuracao/raros/raros';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { pegarBrilho } from '#desenho/qualidade/reduzir-brilhos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { pegarRaroEscondidoPerto } from '#regras/raros/pista-de-raro';
import { pegarItensDoRaroVisivel } from '#regras/raros/raros';
import type { ItemDoRaroVisivel } from '#regras/regioes/moedas-antigas';

// Disco que soma luz por cima: brilho sem luz de verdade.
const VERTICE = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv - 0.5;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENTO = /* glsl */ `
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  float glow = max(0.0, 1.0 - length(vUv) * 2.0);
  gl_FragColor = vec4(uColor * glow * glow, 1.0);
  #include <colorspace_fragment>
}`;

interface Mostrado {
  raiz: Group;
  halo: Mesh;
  model: Group;
  idade: number;
  /** Segundos de voo, ou null enquanto espera na pilha. */
  voo: number | null;
  from: Vector3;
  /** Altura em que ele flutua. */
  base: number;
}

export interface DesenhoDoRaro {
  atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void;
  /** `burst` solta as faíscas de onde o raro estava. */
  reagir(evento: EventoDoJogo, estouro: (lugar: Vector3) => void): void;
}

/** O modelo centrado e no tamanho combinado, qualquer que seja o original. */
function modeloDimensionado(modelos: AcervoDeModelos, id: IdDoRaro): Group {
  const modelo = modelos.pegarModelo(id).clone();
  const caixa = new Box3().setFromObject(modelo);
  const tamanho = caixa.getSize(new Vector3());
  const escala = DESENHO_DO_RARO.sizeMeters / Math.max(tamanho.x, tamanho.y, tamanho.z);
  modelo.scale.setScalar(escala);
  modelo.position.copy(caixa.getCenter(new Vector3())).multiplyScalar(-escala);
  return new Group().add(modelo);
}

function criarHalo(): Mesh {
  const material = new ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    uniforms: {
      uColor: {
        value: new Color(DESENHO_DO_RARO.corDoBrilho).multiplyScalar(DESENHO_DO_RARO.forcaDoBrilho),
      },
    },
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const halo = new Mesh(
    new PlaneGeometry(DESENHO_DO_RARO.brilhoEmMetros, DESENHO_DO_RARO.brilhoEmMetros),
    material,
  );
  halo.renderOrder = 1;
  return halo;
}

/** Um quadro de um raro à vista: gira, balança e, colhido, voa até a pessoa. */
function animar(
  camera: PerspectiveCamera,
  tempo: number,
  tirar: (chave: string, raro: Mostrado) => void,
  chave: string,
  raro: Mostrado,
  dt: number,
): void {
  raro.idade += dt;
  raro.model.rotation.y += dt * DESENHO_DO_RARO.rodopioEmRadianosPorSegundo;
  raro.halo.quaternion.copy(camera.quaternion);
  if (raro.voo === null) {
    const balanco = Math.sin(tempo * 3) * DESENHO_DO_RARO.balancoEmMetros;
    raro.raiz.position.y = raro.base + balanco;
    raro.raiz.scale.setScalar(Math.min(1, raro.idade / DESENHO_DO_RARO.crescimentoEmSegundos));
    return;
  }
  raro.voo += dt;
  const progresso = Math.min(1, raro.voo / DESENHO_DO_RARO.vooEmSegundos);
  raro.raiz.position.lerpVectors(raro.from, camera.position, progresso * progresso);
  raro.raiz.scale.setScalar(1 - progresso);
  if (progresso === 1) tirar(chave, raro);
}

/** O brilho rápido no esconderijo de um raro que ainda não apareceu. */
function sugerir(
  cena: Scene,
  camera: PerspectiveCamera,
  clarao: Mesh,
  tempo: number,
  estado: EstadoDoJogo,
): void {
  const fase = tempo % DICA_DO_RARO.intervaloEmSegundos;
  const em = fase < DICA_DO_RARO.claraoEmSegundos;
  const raro = em ? pegarRaroEscondidoPerto(estado, DICA_DO_RARO.metros) : null;
  clarao.visible = raro !== null;
  if (!raro) return;
  clarao.position.set(raro.x, raro.y + DICA_DO_RARO.claraoEmMetros, raro.z);
  clarao.scale.setScalar(
    Math.sin((fase / DICA_DO_RARO.claraoEmSegundos) * Math.PI) * pegarBrilho(cena),
  );
  clarao.quaternion.copy(camera.quaternion);
}

export function criarDesenhoDoRaro(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
): DesenhoDoRaro {
  const mostrado = new Map<string, Mostrado>();
  let tempo = 0;

  const acrescentar = (item: ItemDoRaroVisivel): void => {
    const { chave, id, alvo: esconderijo } = item;
    const raiz = new Group();
    const modelo = modeloDimensionado(modelos, id);
    const halo = criarHalo();
    raiz.add(modelo, halo);
    // Aparece onde estava escondido, e gira esperando.
    raiz.position.set(esconderijo.x, esconderijo.y, esconderijo.z);
    cena.add(raiz);
    const base = esconderijo.y + DESENHO_DO_RARO.acimaTerrenoEmMetros;
    mostrado.set(chave, {
      raiz,
      halo,
      model: modelo,
      idade: 0,
      voo: null,
      from: new Vector3(),
      base,
    });
  };

  const tirar = (chave: string, raro: Mostrado): void => {
    cena.remove(raro.raiz);
    raro.halo.geometry.dispose();
    (raro.halo.material as ShaderMaterial).dispose();
    mostrado.delete(chave);
  };

  const clarao = criarHalo();
  clarao.visible = false;
  cena.add(clarao);

  return {
    atualizar(estado, dtEmSegundos) {
      tempo += dtEmSegundos;
      sugerir(cena, camera, clarao, tempo, estado);
      const pendente = pegarItensDoRaroVisivel(estado);
      const chaves = new Set(pendente.map((item) => item.chave));
      for (const item of pendente) if (!mostrado.has(item.chave)) acrescentar(item);
      for (const [chave, raro] of mostrado) {
        // Partida trocada: o que não espera mais nem está voando sai.
        if (raro.voo === null && !chaves.has(chave)) tirar(chave, raro);
        else animar(camera, tempo, tirar, chave, raro, dtEmSegundos);
      }
    },
    reagir(evento, estouro) {
      if (evento.type !== 'raroColetado') return;
      const raro = mostrado.get(evento.chave ?? evento.id);
      if (!raro) return;
      raro.voo = 0;
      raro.from.copy(raro.raiz.position);
      estouro(raro.from);
    },
  };
}
